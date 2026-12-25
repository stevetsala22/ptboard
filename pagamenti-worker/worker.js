// Worker Cloudflare "ptboard-pagamenti": pagamento integrato nel sito (Stripe Embedded Checkout).
// - POST /checkout {plan}  con "Authorization: Bearer <ID token Firebase>"
//   -> verifica il token (chiavi pubbliche Google, nessun account di servizio), crea la sessione Stripe
//      con client_reference_id = uid|piano e metadata uid/plan, risponde {clientSecret}.
// - GET /stato?session_id=cs_...  (stesso token) -> {status, paymentStatus} solo per le sessioni dell'utente.
// L'attivazione del piano resta al Worker esistente "ptboard-webhook" (evento checkout.session.completed,
// stesso client_reference_id dei Payment Links). Nessun segreto qui dentro: STRIPE_SECRET_KEY e' un
// segreto Cloudflare, i prezzi sono variabili (PRICE_PRO_MONTHLY, ...).

const PROJECT_ID = 'ptboard-1';
const JWKS_URL = 'https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com';
const PIANI = { proMonthly: 'PRICE_PRO_MONTHLY', proYearly: 'PRICE_PRO_YEARLY', teamMonthly: 'PRICE_TEAM_MONTHLY', teamYearly: 'PRICE_TEAM_YEARLY' };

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
    const varName = PIANI[b.plan]; const price = varName && env[varName];
    if (!price) return json({ error: 'piano' }, 400, h);
    try {
      const s = await stripe(env, fetchFn, 'POST', 'checkout/sessions', {
        mode: 'subscription', ui_mode: 'embedded', redirect_on_completion: 'never',
        'line_items[0][price]': price, 'line_items[0][quantity]': '1',
        client_reference_id: utente.uid + '|' + b.plan,
        ...(utente.email ? { customer_email: utente.email } : {}),
        'metadata[uid]': utente.uid, 'metadata[plan]': b.plan,
        'subscription_data[metadata][uid]': utente.uid, 'subscription_data[metadata][plan]': b.plan,
      });
      return json({ clientSecret: s.client_secret }, 200, h);
    } catch (e) { return json({ error: 'stripe', detail: e.detail || '' }, 502, h); }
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
  return json({ error: 'non_trovato' }, 404, h);
}

export default { fetch: (req, env) => gestisci(req, env) };
