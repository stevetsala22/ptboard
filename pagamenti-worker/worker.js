// Worker Cloudflare "ptboard-pagamenti": pagamento integrato nel sito (Stripe Embedded Checkout).
// - POST /checkout {plan}  con "Authorization: Bearer <ID token Firebase>"
//   -> verifica il token (chiavi pubbliche Google, nessun account di servizio), crea la sessione Stripe
//      con client_reference_id = uid|piano e metadata uid/plan, risponde {clientSecret}.
// - GET /stato?session_id=cs_...  (stesso token) -> {status, paymentStatus} solo per le sessioni dell'utente.
// - POST /portale {customer}  (stesso token) -> {url} del portale clienti Stripe, solo per il proprio cliente.
// L'attivazione del piano resta al Worker esistente "ptboard-webhook" (evento checkout.session.completed,
// stesso client_reference_id dei Payment Links). Nessun segreto qui dentro: STRIPE_SECRET_KEY e' un
// segreto Cloudflare; i prezzi sono qui sotto (PREZZI), sostituibili con variabili PRICE_PRO_MONTHLY, ...

const PROJECT_ID = 'ptboard-1';
const JWKS_URL = 'https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com';
const PIANI = { proMonthly: 'PRICE_PRO_MONTHLY', proYearly: 'PRICE_PRO_YEARLY', teamMonthly: 'PRICE_TEAM_MONTHLY', teamYearly: 'PRICE_TEAM_YEARLY' };
// Prezzi di PT Board (letti dal pannello Stripe, non segreti). Una variabile PRICE_... in Cloudflare li sostituisce.
const PREZZI = {
  proMonthly: 'price_1TF6st2fDzV5hRS0jJiRtJ5A',
  proYearly: 'price_1TF76b2fDzV5hRS0eELKNW1Y',
  teamMonthly: 'price_1TF78w2fDzV5hRS0jsMkueWN',
  teamYearly: 'price_1TF7Bz2fDzV5hRS03Cl2tPKv',
};
// Gli ID sono stati letti da screenshot: se Stripe non trova il prezzo, si prova scambiando l <-> I
// nella parte finale (dopo il codice dell'account, uguale per tutti).
export function variantiPrezzo(id) {
  const k = id.indexOf('hRS0'); if (k < 0) return [id];
  const head = id.slice(0, k + 4), tail = id.slice(k + 4);
  const pos = [...tail].map((c, i) => (c === 'l' || c === 'I' ? i : -1)).filter(i => i >= 0).slice(0, 3);
  const out = [];
  for (let m = 0; m < (1 << pos.length); m++) {
    const t = [...tail]; pos.forEach((p, j) => { if (m & (1 << j)) t[p] = t[p] === 'l' ? 'I' : 'l'; });
    out.push(head + t.join(''));
  }
  return out;
}

let jwksCache = { keys: null, until: 0 };

function b64urlToBytes(s) {
  s = s.replace(/-/g, '+').replace(/_/g, '/');
  while (s.length % 4) s += '=';
  const bin = atob(s); const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}
function b64urlJson(s) { return JSON.parse(new TextDecoder().decode(b64urlToBytes(s))); }

async function chiaviGoogle(fetchFn) {
  if (jwksCache.keys && Date.now() < jwksCache.until) return jwksCache.keys;
  const r = await fetchFn(JWKS_URL);
  if (!r.ok) throw new Error('jwks');
  const maxAge = Number((/max-age=(\d+)/.exec(r.headers.get('cache-control') || '') || [])[1]) || 3600;
  const j = await r.json();
  jwksCache = { keys: j.keys || [], until: Date.now() + Math.min(maxAge, 6 * 3600) * 1000 };
  return jwksCache.keys;
}

// Verifica un ID token Firebase (RS256). Ritorna {uid, email} o lancia un errore.
export async function verificaToken(token, { fetchFn = fetch, now = Date.now() } = {}) {
  const parts = String(token || '').split('.');
  if (parts.length !== 3) throw new Error('token');
  const head = b64urlJson(parts[0]), body = b64urlJson(parts[1]);
  if (head.alg !== 'RS256' || !head.kid) throw new Error('alg');
  const jwk = (await chiaviGoogle(fetchFn)).find(k => k.kid === head.kid);
  if (!jwk) throw new Error('kid');
  const key = await crypto.subtle.importKey('jwk', jwk, { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['verify']);
  const ok = await crypto.subtle.verify('RSASSA-PKCS1-v1_5', key, b64urlToBytes(parts[2]), new TextEncoder().encode(parts[0] + '.' + parts[1]));
  if (!ok) throw new Error('firma');
  const t = Math.floor(now / 1000);
  if (body.iss !== 'https://securetoken.google.com/' + PROJECT_ID || body.aud !== PROJECT_ID) throw new Error('progetto');
  if (!(body.exp > t) || !(body.iat <= t + 300) || !body.sub) throw new Error('scaduto');
  return { uid: body.sub, email: body.email || '' };
}

function origini(env) { return String(env.ALLOWED_ORIGINS || 'https://personaltrainerboard.com').split(',').map(s => s.trim()).filter(Boolean); }
function cors(req, env) {
  const o = req.headers.get('Origin') || '';
  const h = { 'Vary': 'Origin', 'Content-Type': 'application/json', 'Cache-Control': 'no-store' };
  if (origini(env).includes(o)) Object.assign(h, { 'Access-Control-Allow-Origin': o, 'Access-Control-Allow-Headers': 'Authorization, Content-Type', 'Access-Control-Allow-Methods': 'GET, POST, OPTIONS' });
  return h;
}
const json = (data, status, headers) => new Response(JSON.stringify(data), { status, headers });

async function stripe(env, fetchFn, method, path, params) {
  const init = { method, headers: { Authorization: 'Bearer ' + env.STRIPE_SECRET_KEY } };
  if (params) { init.body = new URLSearchParams(params).toString(); init.headers['Content-Type'] = 'application/x-www-form-urlencoded'; }
  const r = await fetchFn('https://api.stripe.com/v1/' + path, init);
  const d = await r.json();
  if (!r.ok) throw Object.assign(new Error('stripe'), { detail: d && d.error && d.error.message });
  return d;
}

export async function gestisci(req, env, fetchFn = fetch) {
  const h = cors(req, env);
  if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: h });
  const url = new URL(req.url);
  if (!origini(env).includes(req.headers.get('Origin') || '')) return json({ error: 'origine' }, 403, h);
  if (!env.STRIPE_SECRET_KEY) return json({ error: 'non_configurato' }, 503, h);
  let utente;
  try { utente = await verificaToken((req.headers.get('Authorization') || '').replace(/^Bearer /, ''), { fetchFn }); }
  catch { return json({ error: 'non_connesso' }, 401, h); }

  if (req.method === 'POST' && url.pathname === '/checkout') {
    let b = {}; try { b = await req.json(); } catch {}
    const varName = PIANI[b.plan]; const price = varName && (env[varName] || PREZZI[b.plan]);
    if (!price) return json({ error: 'piano' }, 400, h);
    // Versioni Stripe dal 2026-03-25 (dahlia): ui_mode 'embedded_page'; account piu' vecchi: 'embedded'.
    const crea = (p, ui) => stripe(env, fetchFn, 'POST', 'checkout/sessions', {
        mode: 'subscription', ui_mode: ui, redirect_on_completion: 'never',
        'line_items[0][price]': p, 'line_items[0][quantity]': '1',
        client_reference_id: utente.uid + '|' + b.plan,
        ...(utente.email ? { customer_email: utente.email } : {}),
        'metadata[uid]': utente.uid, 'metadata[plan]': b.plan,
        'subscription_data[metadata][uid]': utente.uid, 'subscription_data[metadata][plan]': b.plan,
    });
    let ultimo = null, ui = 'embedded_page';
    for (const p of variantiPrezzo(price)) {
      try { const s = await crea(p, ui); return json({ clientSecret: s.client_secret, uiMode: ui }, 200, h); }
      catch (e) {
        ultimo = e;
        if (ui === 'embedded_page' && /ui_mode/i.test(e.detail || '')) {
          ui = 'embedded';
          try { const s = await crea(p, ui); return json({ clientSecret: s.client_secret, uiMode: ui }, 200, h); } catch (e2) { ultimo = e2; }
        }
        if (!/no such price/i.test((ultimo && ultimo.detail) || '')) break;
      }
    }
    return json({ error: 'stripe', detail: (ultimo && ultimo.detail) || '' }, 502, h);
  }

  if (req.method === 'GET' && url.pathname === '/stato') {
    const id = url.searchParams.get('session_id') || '';
    if (!/^cs_[A-Za-z0-9_]+$/.test(id)) return json({ error: 'sessione' }, 400, h);
    try {
      const s = await stripe(env, fetchFn, 'GET', 'checkout/sessions/' + id);
      if (String(s.client_reference_id || '').split('|')[0] !== utente.uid) return json({ error: 'sessione' }, 404, h);
      return json({ status: s.status, paymentStatus: s.payment_status }, 200, h);
    } catch { return json({ error: 'stripe' }, 502, h); }
  }
  // Portale clienti Stripe (annulla, cambia carta, fatture). Il cliente Stripe deve appartenere all'utente:
  // almeno una sua sessione di pagamento porta client_reference_id = uid|piano.
  if (req.method === 'POST' && url.pathname === '/portale') {
    let b = {}; try { b = await req.json(); } catch {}
    const cus = String(b.customer || '');
    if (!/^cus_[A-Za-z0-9]+$/.test(cus)) return json({ error: 'cliente' }, 400, h);
    try {
      const l = await stripe(env, fetchFn, 'GET', 'checkout/sessions?limit=20&customer=' + cus);
      const mio = (l.data || []).some(s => String(s.client_reference_id || '').split('|')[0] === utente.uid);
      if (!mio) return json({ error: 'cliente' }, 404, h);
      const ritorno = origini(env)[0] + '/';
      const p = await stripe(env, fetchFn, 'POST', 'billing_portal/sessions', { customer: cus, return_url: ritorno });
      return json({ url: p.url }, 200, h);
    } catch (e) { return json({ error: 'stripe', detail: e.detail || '' }, 502, h); }
  }
  return json({ error: 'non_trovato' }, 404, h);
}

export default { fetch: (req, env) => gestisci(req, env) };
