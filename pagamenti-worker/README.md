# Pagamento integrato nel sito (Stripe Embedded Checkout)

Il PT paga in una finestra **dentro personaltrainerboard.com**, senza lasciare l'app. Il piano si attiva
appena il pagamento è confermato, e l'app si aggiorna da sola.

Come funziona:
1. In app, « Passa a Pro » apre la finestra di pagamento (`apriPagamentoIntegrato` in `index.html`).
2. La finestra chiede la sessione a questo Worker (`POST /checkout`) con il token dell'account collegato.
3. Il Worker verifica il token (chiavi pubbliche di Google) e crea la sessione Stripe con
   `client_reference_id = uid|piano` e `metadata.uid/plan`. **L'identificativo lo mette il server**:
   niente più pagamenti senza account.
4. Il Worker esistente `ptboard-webhook` riceve `checkout.session.completed` e attiva il piano, come oggi.
5. La finestra resta in ascolto del profilo: appena diventa Pro, l'app si ricarica.

Se il Worker non risponde o non è configurato, l'app apre il link Stripe di sempre, con l'identificativo.
Finché `STRIPE_PK` e `PAY_WORKER_URL` in `index.html` sono vuote, l'app usa solo i link.

Nessun segreto in questo file né nel repository: la chiave segreta Stripe è un **segreto di Cloudflare**.

## Configurazione (una volta, circa 10 minuti)

### 1. Stripe: tre cose da copiare
- **Chiave pubblicabile** (`pk_live_…`): Stripe › Sviluppatori › Chiavi API. È pubblica per natura.
- **Chiave segreta limitata** (consigliata al posto della chiave segreta completa): Stripe › Sviluppatori ›
  Chiavi API › « Crea chiave limitata » › nome `ptboard-pagamenti` › permesso **Checkout Sessions: Scrittura**
  (il resto: Nessuno). Copia `rk_live_…`. **Non incollarla mai in una chat.**
- **ID dei 4 prezzi**: gia' inseriti in `worker.js` (dic 2026). Da aggiornare solo se crei nuovi prezzi in Stripe.

### 2. Cloudflare: il Worker
1. Cloudflare › Workers e Pages › **Crea** › « Inizia con Hello World » › nome **`ptboard-pagamenti`** › Distribuisci.
2. **Modifica codice** › cancella tutto › incolla il contenuto di `worker.js` › **Distribuisci**.
3. Impostazioni › **Variabili e segreti**:
   - Segreto `STRIPE_SECRET_KEY` = la chiave `rk_live_…`
   - (Facoltativo) `PRICE_PRO_MONTHLY`, `PRICE_PRO_YEARLY`, `PRICE_TEAM_MONTHLY`, `PRICE_TEAM_YEARLY`: i 4 prezzi
     sono gia' scritti in `worker.js` (`PREZZI`); servono solo se un giorno cambi i prezzi in Stripe.
4. Copia l'indirizzo del Worker (`https://ptboard-pagamenti.<account>.workers.dev`).

### 3. Il webhook esistente
Stripe › Sviluppatori › Webhook › l'endpoint di `ptboard-webhook`: deve ricevere l'evento
**`checkout.session.completed`** (lo riceve già per i Payment Links). Se il suo codice attiva il piano
solo per i Payment Links, va adattato: le sessioni del pagamento integrato portano lo stesso
`client_reference_id = uid|piano`.

### 4. Attivare nell'app
Mandare a Claude l'indirizzo del Worker e la chiave pubblicabile `pk_live_…`: vengono inserite in
`index.html` (`PAY_WORKER_URL`, `STRIPE_PK`).

## Test
```bash
cd pagamenti-worker && node --test test.mjs
```
Token Firebase falso/scaduto/di un altro progetto rifiutato, sessione con l'identificativo e il prezzo giusti,
origine diversa rifiutata, stato visibile solo per le proprie sessioni.

## Gestisci abbonamento (portale clienti Stripe)
Il pulsante « ⚙️ Gestisci abbonamento » (barra laterale › Parametri › Il mio piano, solo per chi ha pagato con Stripe)
chiama `POST /portale {customer}`: il Worker controlla che il cliente Stripe abbia una sessione di pagamento con
`client_reference_id = uid|piano` dell'utente collegato, poi apre il portale clienti Stripe (annulla, cambia carta,
fatture) con ritorno su personaltrainerboard.com.

Da fare una volta in Stripe:
1. **Attiva il portale**: Impostazioni › Fatturazione › **Portale clienti** › attiva il link, consenti
   « Annulla abbonamenti » (a fine periodo), « Aggiorna metodo di pagamento » e « Cronologia fatture » › Salva.
2. **Permesso della chiave limitata** `rk_live_…` (Sviluppatori › Chiavi API › modifica): aggiungi
   **Customer portal: Scrittura** (oltre a Checkout Sessions: Scrittura). La chiave non cambia.
3. Reincolla `worker.js` in Cloudflare (`ptboard-pagamenti`) › Deploy.
