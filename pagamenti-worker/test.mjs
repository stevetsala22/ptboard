// Test del Worker con chiavi RSA generate qui (finto Google) e un finto Stripe. Nessuna rete.
import test from 'node:test';
import assert from 'node:assert';
import { gestisci, verificaToken, variantiPrezzo } from './worker.js';

const { publicKey, privateKey } = await crypto.subtle.generateKey({ name: 'RSASSA-PKCS1-v1_5', modulusLength: 2048, publicExponent: new Uint8Array([1, 0, 1]), hash: 'SHA-256' }, true, ['sign', 'verify']);
const jwk = { ...(await crypto.subtle.exportKey('jwk', publicKey)), kid: 'k1', alg: 'RS256', use: 'sig' };
const b64 = o => Buffer.from(typeof o === 'string' ? o : JSON.stringify(o)).toString('base64url');
async function token(claims = {}, key = privateKey) {
  const t = Math.floor(Date.now() / 1000);
  const body = { iss: 'https://securetoken.google.com/ptboard-1', aud: 'ptboard-1', sub: 'UID123', email: 'pt@example.com', iat: t, exp: t + 3600, ...claims };
  const data = b64({ alg: 'RS256', kid: 'k1' }) + '.' + b64(body);
  const sig = await crypto.subtle.sign('RSASSA-PKCS1-v1_5', key, new TextEncoder().encode(data));
  return data + '.' + Buffer.from(sig).toString('base64url');
}
const stripeCalls = [];
const fakeFetch = async (url, init = {}) => {
  if (url.startsWith('https://www.googleapis.com/')) return new Response(JSON.stringify({ keys: [jwk] }), { headers: { 'cache-control': 'max-age=3600' } });
  if (url.startsWith('https://api.stripe.com/v1/checkout/sessions')) {
    stripeCalls.push({ url, init });
    if (init.method === 'POST') {
      const pr = new URLSearchParams(init.body).get('line_items[0][price]');
      if (new URLSearchParams(init.body).get('ui_mode') === 'embedded_page' && globalThis.__vecchioAccount) return new Response(JSON.stringify({ error: { message: 'Invalid ui_mode: must be one of hosted, embedded or custom' } }), { status: 400 });
      if (pr === 'price_1TF7Bz2fDzV5hRS03Cl2tPKv') return new Response(JSON.stringify({ error: { message: "No such price: '" + pr + "'" } }), { status: 400 });
      return new Response(JSON.stringify({ id: 'cs_test_1', client_secret: 'cs_test_1_secret_x' }));
    }
    return new Response(JSON.stringify({ id: 'cs_test_1', status: 'complete', payment_status: 'paid', client_reference_id: url.includes('cs_altro') ? 'ALTRO|proMonthly' : 'UID123|proMonthly' }));
  }
  throw new Error('rete non prevista ' + url);
};
const env = { STRIPE_SECRET_KEY: 'sk_test_x', PRICE_PRO_MONTHLY: 'price_pm', PRICE_PRO_YEARLY: 'price_py', PRICE_TEAM_MONTHLY: 'price_tm', PRICE_TEAM_YEARLY: 'price_ty' };
const O = 'https://personaltrainerboard.com';
const req = (method, path, { tok, body, origin = O } = {}) => new Request('https://pay.example' + path, { method, headers: { Origin: origin, ...(tok ? { Authorization: 'Bearer ' + tok } : {}), ...(body ? { 'Content-Type': 'application/json' } : {}) }, body: body ? JSON.stringify(body) : undefined });

test('token valido -> uid ed email', async () => {
  assert.deepEqual(await verificaToken(await token(), { fetchFn: fakeFetch }), { uid: 'UID123', email: 'pt@example.com' });
});
test('token falsificato, scaduto, altro progetto -> rifiutati', async () => {
  const altra = (await crypto.subtle.generateKey({ name: 'RSASSA-PKCS1-v1_5', modulusLength: 2048, publicExponent: new Uint8Array([1, 0, 1]), hash: 'SHA-256' }, true, ['sign'])).privateKey;
  await assert.rejects(verificaToken(await token({}, altra), { fetchFn: fakeFetch }), /firma/);
  await assert.rejects(verificaToken(await token({ exp: Math.floor(Date.now() / 1000) - 10 }), { fetchFn: fakeFetch }), /scaduto/);
  await assert.rejects(verificaToken(await token({ aud: 'altro-progetto' }), { fetchFn: fakeFetch }), /progetto/);
  const t = await token(); const [h, b, s] = t.split('.');
  const b2 = b64({ ...JSON.parse(Buffer.from(b, 'base64url')), sub: 'PIRATA' });
  await assert.rejects(verificaToken([h, b2, s].join('.'), { fetchFn: fakeFetch }), /firma/);
});
test('checkout: sessione Stripe con identificativo, prezzo giusto, segreto solo verso Stripe', async () => {
  const r = await gestisci(req('POST', '/checkout', { tok: await token(), body: { plan: 'proMonthly' } }), env, fakeFetch);
  assert.equal(r.status, 200); assert.equal((await r.json()).clientSecret, 'cs_test_1_secret_x');
  assert.equal(r.headers.get('access-control-allow-origin'), O);
  const p = new URLSearchParams(stripeCalls.at(-1).init.body);
  assert.equal(p.get('client_reference_id'), 'UID123|proMonthly'); assert.equal(p.get('line_items[0][price]'), 'price_pm');
  assert.equal(p.get('ui_mode'), 'embedded_page'); assert.equal(p.get('mode'), 'subscription'); assert.equal(p.get('customer_email'), 'pt@example.com');
  assert.equal(stripeCalls.at(-1).init.headers.Authorization, 'Bearer sk_test_x');
});
test('rifiuti: senza token, piano inventato, altra origine, non configurato', async () => {
  assert.equal((await gestisci(req('POST', '/checkout', { body: { plan: 'proMonthly' } }), env, fakeFetch)).status, 401);
  assert.equal((await gestisci(req('POST', '/checkout', { tok: await token(), body: { plan: 'gratis' } }), env, fakeFetch)).status, 400);
  assert.equal((await gestisci(req('POST', '/checkout', { tok: await token(), body: { plan: 'proMonthly' }, origin: 'https://evil.example' }), env, fakeFetch)).status, 403);
  assert.equal((await gestisci(req('POST', '/checkout', { tok: await token(), body: { plan: 'proMonthly' } }), { ...env, STRIPE_SECRET_KEY: '' }, fakeFetch)).status, 503);
});
test('stato: solo per le proprie sessioni', async () => {
  const ok = await gestisci(req('GET', '/stato?session_id=cs_test_1', { tok: await token() }), env, fakeFetch);
  assert.deepEqual(await ok.json(), { status: 'complete', paymentStatus: 'paid' });
  assert.equal((await gestisci(req('GET', '/stato?session_id=cs_altro', { tok: await token() }), env, fakeFetch)).status, 404);
});
test('preflight CORS', async () => {
  const r = await gestisci(new Request('https://pay.example/checkout', { method: 'OPTIONS', headers: { Origin: O } }), env, fakeFetch);
  assert.equal(r.status, 204); assert.match(r.headers.get('access-control-allow-headers'), /Authorization/);
});

test('prezzi nel codice e prova automatica l/I se Stripe non trova il prezzo', async () => {
  assert.deepEqual(variantiPrezzo('price_1TF7Bz2fDzV5hRS03Cl2tPKv'), ['price_1TF7Bz2fDzV5hRS03Cl2tPKv', 'price_1TF7Bz2fDzV5hRS03CI2tPKv']);
  const envSenza = { STRIPE_SECRET_KEY: 'sk_test_x' };
  const r = await gestisci(req('POST', '/checkout', { tok: await token(), body: { plan: 'teamYearly' } }), envSenza, fakeFetch);
  assert.equal(r.status, 200);
  assert.equal(new URLSearchParams(stripeCalls.at(-1).init.body).get('line_items[0][price]'), 'price_1TF7Bz2fDzV5hRS03CI2tPKv');
  const r2 = await gestisci(req('POST', '/checkout', { tok: await token(), body: { plan: 'proMonthly' } }), envSenza, fakeFetch);
  assert.equal(new URLSearchParams(stripeCalls.at(-1).init.body).get('line_items[0][price]'), 'price_1TF6st2fDzV5hRS0jJiRtJ5A');
  assert.equal(r2.status, 200);
});

test('account Stripe vecchio: ripiega su ui_mode embedded', async () => {
  globalThis.__vecchioAccount = true;
  try {
    const r = await gestisci(req('POST', '/checkout', { tok: await token(), body: { plan: 'proMonthly' } }), env, fakeFetch);
    assert.equal(r.status, 200); assert.equal((await r.json()).uiMode, 'embedded');
  } finally { globalThis.__vecchioAccount = false; }
  const r2 = await gestisci(req('POST', '/checkout', { tok: await token(), body: { plan: 'proMonthly' } }), env, fakeFetch);
  assert.equal((await r2.json()).uiMode, 'embedded_page');
});

test('portale clienti: solo per il proprio cliente Stripe', async () => {
  const f = async (url, init = {}) => {
    if (url.includes('/v1/checkout/sessions?')) return new Response(JSON.stringify({ data: url.includes('cus_MIO') ? [{ client_reference_id: 'UID123|proMonthly' }] : [{ client_reference_id: 'ALTRO|proMonthly' }] }));
    if (url.endsWith('/v1/billing_portal/sessions')) { assert.match(init.body, /customer=cus_MIO/); assert.match(init.body, /return_url=https%3A%2F%2Fpersonaltrainerboard.com%2F/); return new Response(JSON.stringify({ url: 'https://billing.stripe.com/p/session/x' })); }
    return fakeFetch(url, init);
  };
  const r = await gestisci(req('POST', '/portale', { tok: await token(), body: { customer: 'cus_MIO' } }), env, f);
  assert.equal(r.status, 200); assert.equal((await r.json()).url, 'https://billing.stripe.com/p/session/x');
  assert.equal((await gestisci(req('POST', '/portale', { tok: await token(), body: { customer: 'cus_ALTRUI' } }), env, f)).status, 404);
  assert.equal((await gestisci(req('POST', '/portale', { tok: await token(), body: { customer: 'x' } }), env, f)).status, 400);
  assert.equal((await gestisci(req('POST', '/portale', { body: { customer: 'cus_MIO' } }), env, f)).status, 401);
});
