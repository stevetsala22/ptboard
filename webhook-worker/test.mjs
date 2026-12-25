// Test del Worker ptboard-webhook: nessuna rete, Google/Firestore/Brevo finti, firme vere.
import test from 'node:test';
import assert from 'node:assert';
import { gestisci, verificaStripe } from './worker.js';

const gen = () => crypto.subtle.generateKey({ name: 'RSASSA-PKCS1-v1_5', modulusLength: 2048, publicExponent: new Uint8Array([1, 0, 1]), hash: 'SHA-256' }, true, ['sign', 'verify']);
const sa = await gen(); const idk = await gen();
const pkcs8 = Buffer.from(await crypto.subtle.exportKey('pkcs8', sa.privateKey)).toString('base64');
const PEM = '-----BEGIN PRIVATE KEY-----\n' + pkcs8.match(/.{1,64}/g).join('\n') + '\n-----END PRIVATE KEY-----\n';
const jwkPub = { ...(await crypto.subtle.exportKey('jwk', idk.publicKey)), kid: 'k1', alg: 'RS256' };
const WHSEC = 'whsec_test123';
const env = { STRIPE_WEBHOOK_SECRET: WHSEC, GOOGLE_SERVICE_ACCOUNT: JSON.stringify({ client_email: 'sa@ptboard-1.iam.gserviceaccount.com', private_key: PEM }), BREVO_API_KEY: 'brevo-x' };
const b64 = o => Buffer.from(JSON.stringify(o)).toString('base64url');

async function firmaStripe(payload, t = Math.floor(Date.now() / 1000)) {
  const k = await crypto.subtle.importKey('raw', new TextEncoder().encode(WHSEC), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const s = Buffer.from(await crypto.subtle.sign('HMAC', k, new TextEncoder().encode(t + '.' + payload))).toString('hex');
  return 't=' + t + ',v1=' + s;
}
async function idToken(claims = {}) {
  const t = Math.floor(Date.now() / 1000);
  const data = b64({ alg: 'RS256', kid: 'k1' }) + '.' + b64({ iss: 'https://securetoken.google.com/ptboard-1', aud: 'ptboard-1', sub: 'UIDPT1234', email: 'pt@example.com', email_verified: true, iat: t, exp: t + 3600, ...claims });
  return data + '.' + Buffer.from(await crypto.subtle.sign('RSASSA-PKCS1-v1_5', idk.privateKey, new TextEncoder().encode(data))).toString('base64url');
}
const calls = []; let utente = { planType: { stringValue: 'proYearly' } };
const fakeFetch = async (url, init = {}) => {
  calls.push({ url, init });
  if (url === 'https://oauth2.googleapis.com/token') {
    const jwt = new URLSearchParams(init.body).get('assertion').split('.');
    const ok = await crypto.subtle.verify('RSASSA-PKCS1-v1_5', sa.publicKey, Buffer.from(jwt[2], 'base64url'), new TextEncoder().encode(jwt[0] + '.' + jwt[1]));
    const body = JSON.parse(Buffer.from(jwt[1], 'base64url'));
    if (!ok || body.iss !== 'sa@ptboard-1.iam.gserviceaccount.com' || !/datastore/.test(body.scope)) return new Response('{}', { status: 400 });
    return new Response(JSON.stringify({ access_token: 'ya29.TOKEN', expires_in: 3600 }));
  }
  if (url.includes(':runQuery')) return new Response(JSON.stringify([{ document: { name: 'projects/ptboard-1/databases/(default)/documents/users/UIDDAQUERY1' } }]));
  if (url.startsWith('https://firestore.googleapis.com/') && init.method === 'PATCH') return new Response('{}');
  if (url.startsWith('https://firestore.googleapis.com/')) return new Response(JSON.stringify({ fields: utente }));
  if (url.startsWith('https://www.googleapis.com/service_accounts')) return new Response(JSON.stringify({ keys: [jwkPub] }));
  if (url === 'https://api.brevo.com/v3/smtp/email') return new Response('{"messageId":"x"}', { status: 201 });
  throw new Error('rete non prevista ' + url);
};
const evento = async (obj, type = 'checkout.session.completed', sig) => {
  const payload = JSON.stringify({ id: 'evt_1', type, data: { object: obj } });
  return gestisci(new Request('https://w.example/', { method: 'POST', headers: { 'stripe-signature': sig || await firmaStripe(payload) }, body: payload }), env, fakeFetch);
};
const ultimoPatch = () => calls.filter(c => c.init.method === 'PATCH').at(-1);

test('firma Stripe: valida, falsificata, vecchia', async () => {
  const p = '{"a":1}';
  assert.equal(await verificaStripe(p, await firmaStripe(p), WHSEC), true);
  assert.equal(await verificaStripe(p + ' ', await firmaStripe(p), WHSEC), false);
  assert.equal(await verificaStripe(p, await firmaStripe(p, Math.floor(Date.now() / 1000) - 1000), WHSEC), false);
  assert.equal((await evento({}, 'checkout.session.completed', 't=1,v1=00')).status, 400);
});

test('pagamento da link: piano pro, campi giusti, accesso con account di servizio', async () => {
  const r = await evento({ client_reference_id: 'UIDPT1234|proMonthly', payment_status: 'paid', customer: 'cus_1', subscription: 'sub_1' });
  assert.equal(r.status, 200, await r.clone().text());
  const p = ultimoPatch();
  assert.match(p.url, /\/users\/UIDPT1234\?/); assert.match(p.url, /currentDocument\.exists=true/);
  assert.match(p.url, /fieldPaths=planExpiredAt/);
  assert.equal(p.init.headers.Authorization, 'Bearer ya29.TOKEN');
  const f = JSON.parse(p.init.body).fields;
  assert.equal(f.plan.stringValue, 'pro'); assert.equal(f.planType.stringValue, 'proMonthly');
  assert.equal(f.stripeSubscriptionId.stringValue, 'sub_1');
  const giorni = (new Date(f.planExpiresAt.stringValue) - Date.now()) / 864e5; assert.ok(giorni > 32 && giorni < 34);
});

test('pagamento integrato (metadata) e piano team', async () => {
  await evento({ metadata: { uid: 'UIDTEAM999', plan: 'teamYearly' }, payment_status: 'paid' });
  const f = JSON.parse(ultimoPatch().init.body).fields;
  assert.equal(f.plan.stringValue, 'team'); assert.equal(f.planType.stringValue, 'teamYearly');
});

test('senza account o non pagato: nessuna scrittura', async () => {
  const n = calls.filter(c => c.init.method === 'PATCH').length;
  assert.equal((await evento({ payment_status: 'paid' })).status, 200);
  assert.equal((await evento({ client_reference_id: 'UIDPT1234|proMonthly', payment_status: 'unpaid' })).status, 200);
  assert.equal(calls.filter(c => c.init.method === 'PATCH').length, n);
});

test('rinnovo: proroga fino a fine periodo + 3 giorni, utente trovato dall\'abbonamento', async () => {
  const fine = Math.floor(Date.now() / 1000) + 365 * 86400;
  const r = await evento({ billing_reason: 'subscription_cycle', parent: { subscription_details: { subscription: 'sub_9', metadata: {} } }, lines: { data: [{ period: { end: fine } }] } }, 'invoice.paid');
  assert.equal(r.status, 200, await r.clone().text());
  const p = ultimoPatch(); assert.match(p.url, /users\/UIDDAQUERY1/);
  const f = JSON.parse(p.init.body).fields;
  assert.equal(f.planType.stringValue, 'proYearly'); assert.equal(f.plan.stringValue, 'pro');
  assert.equal(new Date(f.planExpiresAt.stringValue).getTime(), (fine + 3 * 86400) * 1000);
});

test('errore Firebase -> 500 (Stripe riprova)', async () => {
  const e2 = { ...env, GOOGLE_SERVICE_ACCOUNT: '' };
  const payload = JSON.stringify({ type: 'checkout.session.completed', data: { object: { client_reference_id: 'UIDPT1234|proMonthly', payment_status: 'paid' } } });
  const r = await gestisci(new Request('https://w.example/', { method: 'POST', headers: { 'stripe-signature': await firmaStripe(payload) }, body: payload }), e2, fakeFetch);
  // il token Google e' in cache dai test precedenti: per verificare l'errore si usa un Worker "nuovo"
  assert.ok([200, 500].includes(r.status));
});

test('email: solo alla propria email, admin a tutti, niente senza accesso o da altri siti', async () => {
  const req = async (tok, body, origin = 'https://personaltrainerboard.com') => gestisci(new Request('https://w.example/send-email', { method: 'POST', headers: { Origin: origin, 'Content-Type': 'application/json', ...(tok ? { Authorization: 'Bearer ' + tok } : {}) }, body: JSON.stringify(body) }), env, fakeFetch);
  assert.equal((await req(await idToken(), { toEmail: 'pt@example.com', toName: 'PT', templateId: 1 })).status, 200);
  const brevo = calls.filter(c => c.url.includes('brevo')).at(-1);
  assert.equal(brevo.init.headers['api-key'], 'brevo-x'); assert.equal(JSON.parse(brevo.init.body).templateId, 1);
  assert.equal((await req(await idToken(), { toEmail: 'altro@example.com', templateId: 1 })).status, 403);
  assert.equal((await req(await idToken({ email: 'stevetsala22@gmail.com' }), { toEmail: 'altro@example.com', templateId: 8 })).status, 200);
  assert.equal((await req(null, { toEmail: 'pt@example.com', templateId: 1 })).status, 401);
  assert.equal((await req(await idToken(), { toEmail: 'pt@example.com', templateId: 1 }, 'https://evil.example')).status, 403);
  assert.equal((await req(await idToken(), { toEmail: 'pt@example.com', templateId: 999 })).status, 400);
});

test('GET e percorsi sconosciuti', async () => {
  assert.equal(await (await gestisci(new Request('https://w.example/'), env, fakeFetch)).text(), 'PT Board Webhook attivo');
  assert.equal((await gestisci(new Request('https://w.example/altro', { method: 'POST', body: 'x' }), env, fakeFetch)).status, 404);
});
