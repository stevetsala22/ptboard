// Worker Cloudflare "ptboard-webhook": attiva i piani dopo i pagamenti Stripe e invia le email Brevo.
//
// POST /            avvisi Stripe (firma verificata con STRIPE_WEBHOOK_SECRET)
//   - checkout.session.completed: client_reference_id "uid|piano" (Payment Links) o metadata uid/plan
//     (pagamento integrato) -> users/{uid}: plan 'pro'|'team', planType, planExpiresAt, id Stripe.
//   - invoice.paid (rinnovo): proroga planExpiresAt fino alla fine del nuovo periodo (+3 giorni).
// POST /send-email  {toEmail, toName, templateId} con "Authorization: Bearer <ID token Firebase>":
//   solo verso la propria email (l'admin anche verso altri), modelli Brevo 1-50.
// GET  /            "PT Board Webhook attivo"
//
// Segreti Cloudflare (mai nel codice): STRIPE_WEBHOOK_SECRET (whsec_...), GOOGLE_SERVICE_ACCOUNT (il file JSON
// dell'account di servizio Firebase, intero), BREVO_API_KEY. Niente password dell'admin.

const PROJECT_ID = 'ptboard-1';
const ADMIN_EMAIL = 'stevetsala22@gmail.com';
const ORIGINI = ['https://personaltrainerboard.com'];
const DURATE = { proMonthly: 33, proYearly: 370, teamMonthly: 33, teamYearly: 370 };
const FS = 'https://firestore.googleapis.com/v1/projects/' + PROJECT_ID + '/databases/(default)/documents';
const JWKS_URL = 'https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com';

const enc = new TextEncoder();
const txt = (s, status, extra) => new Response(s, { status, headers: { 'Content-Type': 'text/plain; charset=utf-8', ...(extra || {}) } });

// ---------- Utilita' ----------
function b64url(bytes) {
  let s = ''; const b = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
  for (let i = 0; i < b.length; i++) s += String.fromCharCode(b[i]);
  return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}
function b64urlToBytes(s) {
  s = s.replace(/-/g, '+').replace(/_/g, '/'); while (s.length % 4) s += '=';
  const bin = atob(s); const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}
function uguali(a, b) { // confronto a tempo costante
  if (typeof a !== 'string' || typeof b !== 'string' || a.length !== b.length) return false;
  let d = 0; for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return d === 0;
}

// ---------- Firma Stripe ----------
export async function verificaStripe(payload, header, secret, now = Date.now()) {
  if (!header || !secret) return false;
  let t = null; const firme = [];
  for (const part of header.split(',')) {
    const i = part.indexOf('='); if (i < 0) continue;
    const k = part.slice(0, i).trim(), v = part.slice(i + 1).trim();
    if (k === 't') t = v; else if (k === 'v1') firme.push(v);
  }
  if (!t || !firme.length || Math.abs(Math.floor(now / 1000) - parseInt(t, 10)) > 300) return false;
  const key = await crypto.subtle.importKey('raw', enc.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const sig = new Uint8Array(await crypto.subtle.sign('HMAC', key, enc.encode(t + '.' + payload)));
  const hex = Array.from(sig, b => b.toString(16).padStart(2, '0')).join('');
  return firme.some(f => uguali(f, hex));
}

// ---------- Accesso Google (account di servizio) ----------
let tokenCache = { value: null, until: 0 };
export async function tokenGoogle(env, fetchFn = fetch, now = Date.now()) {
  if (tokenCache.value && now < tokenCache.until) return tokenCache.value;
  let sa; try { sa = JSON.parse(env.GOOGLE_SERVICE_ACCOUNT || ''); } catch { throw new Error('account di servizio mancante'); }
  if (!sa.client_email || !sa.private_key) throw new Error('account di servizio incompleto');
  const pem = sa.private_key.replace(/-----[^-]+-----/g, '').replace(/\s+/g, '');
  const key = await crypto.subtle.importKey('pkcs8', b64urlToBytes(pem.replace(/\+/g, '-').replace(/\//g, '_')), { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['sign']);
  const iat = Math.floor(now / 1000);
  const head = b64url(enc.encode(JSON.stringify({ alg: 'RS256', typ: 'JWT' })));
  const body = b64url(enc.encode(JSON.stringify({ iss: sa.client_email, scope: 'https://www.googleapis.com/auth/datastore', aud: 'https://oauth2.googleapis.com/token', iat, exp: iat + 3600 })));
  const sig = b64url(await crypto.subtle.sign('RSASSA-PKCS1-v1_5', key, enc.encode(head + '.' + body)));
  const r = await fetchFn('https://oauth2.googleapis.com/token', {
    method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer', assertion: head + '.' + body + '.' + sig }).toString(),
  });
  const d = await r.json();
  if (!r.ok || !d.access_token) throw new Error('accesso Google rifiutato');
  tokenCache = { value: d.access_token, until: now + Math.max(60, (d.expires_in || 3600) - 120) * 1000 };
  return d.access_token;
}

// ---------- Firestore ----------
const fsValue = v => (v === null ? { nullValue: null } : typeof v === 'number' ? { integerValue: String(v) } : { stringValue: String(v) });
async function aggiornaUtente(env, fetchFn, uid, campi, daCancellare = []) {
  if (!/^[A-Za-z0-9]{6,128}$/.test(uid)) throw new Error('uid non valido');
  const token = await tokenGoogle(env, fetchFn);
  const mask = [...Object.keys(campi), ...daCancellare].map(f => 'updateMask.fieldPaths=' + encodeURIComponent(f)).join('&');
  const fields = {}; for (const [k, v] of Object.entries(campi)) fields[k] = fsValue(v);
  const r = await fetchFn(FS + '/users/' + uid + '?' + mask + '&currentDocument.exists=true', {
    method: 'PATCH', headers: { Authorization: 'Bearer ' + token, 'Content-Type': 'application/json' }, body: JSON.stringify({ fields }),
  });
  if (!r.ok) throw new Error('aggiornamento profilo non riuscito (' + r.status + ')');
}
async function leggiUtente(env, fetchFn, uid) {
  const token = await tokenGoogle(env, fetchFn);
  const r = await fetchFn(FS + '/users/' + uid, { headers: { Authorization: 'Bearer ' + token } });
  if (!r.ok) return null;
  const d = await r.json(); const f = d.fields || {}; const out = {};
  for (const [k, v] of Object.entries(f)) out[k] = v.stringValue ?? v.integerValue ?? null;
  return out;
}
async function uidDaAbbonamento(env, fetchFn, subId) {
  const token = await tokenGoogle(env, fetchFn);
  const r = await fetchFn(FS + ':runQuery', {
    method: 'POST', headers: { Authorization: 'Bearer ' + token, 'Content-Type': 'application/json' },
    body: JSON.stringify({ structuredQuery: { from: [{ collectionId: 'users' }], where: { fieldFilter: { field: { fieldPath: 'stripeSubscriptionId' }, op: 'EQUAL', value: { stringValue: subId } } }, limit: 1 } }),
  });
  if (!r.ok) return null;
  const rows = await r.json();
  const name = rows && rows[0] && rows[0].document && rows[0].document.name;
  return name ? name.split('/').pop() : null;
}

// ---------- Eventi Stripe ----------
function pianoBase(planType) { return String(planType || '').startsWith('team') ? 'team' : 'pro'; }

async function pagamentoCompletato(env, fetchFn, s) {
  let uid = null, planType = null;
  if (s.client_reference_id && s.client_reference_id.includes('|')) [uid, planType] = s.client_reference_id.split('|');
  uid = uid || (s.metadata && s.metadata.uid); planType = planType || (s.metadata && s.metadata.plan);
  if (!uid || !DURATE[planType]) return 'OK - senza account (evento di prova o link senza identificativo)';
  if (s.payment_status && s.payment_status !== 'paid' && s.payment_status !== 'no_payment_required') return 'OK - pagamento non ancora confermato';
  const scade = new Date(Date.now() + DURATE[planType] * 86400000).toISOString();
  const campi = { plan: pianoBase(planType), planType, planExpiresAt: scade, planActivatedAt: new Date().toISOString() };
  if (typeof s.customer === 'string') campi.stripeCustomerId = s.customer;
  if (typeof s.subscription === 'string') campi.stripeSubscriptionId = s.subscription;
  await aggiornaUtente(env, fetchFn, uid, campi, ['planExpiredAt', 'planExpiry']);
  return 'OK - piano ' + planType + ' attivato';
}

async function fatturaPagata(env, fetchFn, inv) {
  if (inv.billing_reason === 'subscription_create') return 'OK - primo pagamento gia\' gestito dal checkout';
  const det = (inv.parent && inv.parent.subscription_details) || inv.subscription_details || {};
  const subId = det.subscription || inv.subscription;
  let uid = det.metadata && det.metadata.uid; let planType = det.metadata && det.metadata.plan;
  if (!uid && typeof subId === 'string') uid = await uidDaAbbonamento(env, fetchFn, subId);
  if (!uid) return 'OK - abbonamento non collegato a un account';
  if (!DURATE[planType]) { const u = await leggiUtente(env, fetchFn, uid); planType = u && DURATE[u.planType] ? u.planType : null; }
  if (!planType) return 'OK - piano sconosciuto';
  const fine = (inv.lines && inv.lines.data && inv.lines.data[0] && inv.lines.data[0].period && inv.lines.data[0].period.end) || inv.period_end;
  const scade = new Date(((fine || Math.floor(Date.now() / 1000) + DURATE[planType] * 86400) + 3 * 86400) * 1000).toISOString();
  await aggiornaUtente(env, fetchFn, uid, { plan: pianoBase(planType), planType, planExpiresAt: scade }, ['planExpiredAt']);
  return 'OK - rinnovo registrato';
}

// ---------- Email Brevo ----------
let jwks = { keys: null, until: 0 };
async function verificaIdToken(token, fetchFn, now = Date.now()) {
  const p = String(token || '').split('.'); if (p.length !== 3) throw new Error('token');
  const head = JSON.parse(new TextDecoder().decode(b64urlToBytes(p[0]))), body = JSON.parse(new TextDecoder().decode(b64urlToBytes(p[1])));
  if (!jwks.keys || now > jwks.until) { const r = await fetchFn(JWKS_URL); jwks = { keys: (await r.json()).keys || [], until: now + 3600000 }; }
  const jwk = jwks.keys.find(k => k.kid === head.kid); if (!jwk || head.alg !== 'RS256') throw new Error('kid');
  const key = await crypto.subtle.importKey('jwk', jwk, { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['verify']);
  if (!(await crypto.subtle.verify('RSASSA-PKCS1-v1_5', key, b64urlToBytes(p[2]), enc.encode(p[0] + '.' + p[1])))) throw new Error('firma');
  const t = Math.floor(now / 1000);
  if (body.iss !== 'https://securetoken.google.com/' + PROJECT_ID || body.aud !== PROJECT_ID || !(body.exp > t) || !body.sub) throw new Error('scaduto');
  return { uid: body.sub, email: String(body.email || '').toLowerCase(), verificata: body.email_verified === true };
}

async function inviaEmail(req, env, fetchFn) {
  const o = req.headers.get('Origin') || '';
  const cors = ORIGINI.includes(o) ? { 'Access-Control-Allow-Origin': o, Vary: 'Origin' } : {};
  const json = (d, s) => new Response(JSON.stringify(d), { status: s, headers: { 'Content-Type': 'application/json', ...cors } });
  if (!ORIGINI.includes(o)) return json({ error: 'origine' }, 403);
  let u; try { u = await verificaIdToken((req.headers.get('Authorization') || '').replace(/^Bearer /, ''), fetchFn); }
  catch { return json({ error: 'non_connesso' }, 401); }
  let b = {}; try { b = await req.json(); } catch {}
  const to = String(b.toEmail || '').trim().toLowerCase(); const tpl = parseInt(b.templateId, 10);
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(to) || !(tpl >= 1 && tpl <= 50)) return json({ error: 'richiesta' }, 400);
  const admin = u.email === ADMIN_EMAIL && u.verificata;
  if (!admin && to !== u.email) return json({ error: 'destinatario' }, 403);
  if (!env.BREVO_API_KEY) return json({ error: 'non_configurato' }, 503);
  const r = await fetchFn('https://api.brevo.com/v3/smtp/email', {
    method: 'POST', headers: { 'api-key': env.BREVO_API_KEY, 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({ templateId: tpl, to: [{ email: to, name: String(b.toName || '').slice(0, 80) || undefined }] }),
  });
  return json({ ok: r.ok }, r.ok ? 200 : 502);
}

// ---------- Ingresso ----------
export async function gestisci(req, env, fetchFn = fetch) {
  const url = new URL(req.url);
  if (req.method === 'OPTIONS') {
    const o = req.headers.get('Origin') || '';
    return new Response(null, { status: 204, headers: ORIGINI.includes(o) ? { 'Access-Control-Allow-Origin': o, 'Access-Control-Allow-Headers': 'Authorization, Content-Type', 'Access-Control-Allow-Methods': 'POST, OPTIONS', Vary: 'Origin' } : {} });
  }
  if (url.pathname === '/send-email' && req.method === 'POST') return inviaEmail(req, env, fetchFn);
  if (req.method === 'GET') return txt('PT Board Webhook attivo', 200);
  if (req.method !== 'POST' || url.pathname !== '/') return txt('Non trovato', 404);

  const body = await req.text();
  if (!(await verificaStripe(body, req.headers.get('stripe-signature'), env.STRIPE_WEBHOOK_SECRET))) return txt('Invalid signature', 400);
  let event; try { event = JSON.parse(body); } catch { return txt('JSON non valido', 400); }
  try {
    if (event.type === 'checkout.session.completed' || event.type === 'checkout.session.async_payment_succeeded') return txt(await pagamentoCompletato(env, fetchFn, event.data.object), 200);
    if (event.type === 'invoice.paid') return txt(await fatturaPagata(env, fetchFn, event.data.object), 200);
    return txt('OK - evento ignorato', 200);
  } catch (e) {
    return txt('Error: ' + e.message, 500); // Stripe riprova da solo
  }
}

export default { fetch: (req, env) => gestisci(req, env) };
