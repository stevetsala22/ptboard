# Worker `ptboard-webhook` (attivazione piani + email Brevo)

Sostituisce il vecchio codice, che entrava in Firebase con la password dell'admin (« Auth failed »),
scriveva campi che l'app non legge (`plan: "proMonthly"`, `planExpiry`), non gestiva i rinnovi
e non aveva il percorso `/send-email` (email automatiche rifiutate con « Invalid signature »).

## Cosa fa
- **Pagamenti** (`POST /`, firma Stripe verificata): `checkout.session.completed` → `users/{uid}`:
  `plan` `pro`/`team`, `planType`, `planExpiresAt` (33 o 370 giorni), `stripeCustomerId`, `stripeSubscriptionId`.
  L'account arriva da `client_reference_id = uid|piano` (link) o da `metadata.uid/plan` (pagamento integrato).
- **Rinnovi**: `invoice.paid` → `planExpiresAt` = fine del nuovo periodo + 3 giorni.
- **Email** (`POST /send-email`): solo utenti collegati (ID token Firebase), verso la propria email;
  l'admin anche verso gli altri (email novità). Solo da personaltrainerboard.com.

## Segreti in Cloudflare (Settings › Variables and Secrets, tipo Secret)
| Nome | Valore |
|---|---|
| `STRIPE_WEBHOOK_SECRET` | `whsec_…` del webhook (Stripe › Webhook › ptboard-webhook › Chiave privata della firma) |
| `GOOGLE_SERVICE_ACCOUNT` | il **contenuto intero** del file JSON dell'account di servizio Firebase |
| `BREVO_API_KEY` | chiave API Brevo (`xkeysib-…`), Brevo › SMTP & API › Chiavi API |

`ADMIN_PASSWORD` non serve più: va **cancellato**.

## Installazione
1. **Account di servizio**: Firebase › ⚙️ Impostazioni progetto › **Account di servizio** ›
   « Genera nuova chiave privata » › scarica il file JSON (gratis, nessuna carta). Aprilo con il Blocco note,
   copia tutto e incollalo nel segreto `GOOGLE_SERVICE_ACCOUNT`. Poi cancella il file dal PC.
2. **Codice**: Cloudflare › Workers › `ptboard-webhook` › Edit code › sostituisci tutto con `worker.js` › Deploy.
3. **Eventi**: Stripe › Webhook › ptboard-webhook › Modifica destinazione › eventi:
   `checkout.session.completed` e **`invoice.paid`**.
4. **Avvisi falliti**: Stripe › Webhook › Consegne di eventi › « Invia di nuovo » → devono diventare 200 OK.

## Test
`cd webhook-worker && node --test test.mjs` (firma Stripe, accesso Google con chiave generata, campi scritti,
rinnovi, regole delle email).
