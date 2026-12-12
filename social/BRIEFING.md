# BRIEFING — PT Board · Social Meta + Pubblicità (stato al 9 dicembre 2026)

> Da incollare all'inizio di una nuova chat. Leggi anche `CLAUDE.md` (branch `main`).
> Repo: `stevetsala22/ptboard`. Questo file e tutti i materiali social stanno nel branch **`social/instagram`** (NON su `main`).

## 0. Regole (valgono sempre)
- **Niente pubblicazione** su Facebook/Instagram senza un **"ok" esplicito di Steve per QUEL singolo post**. Lo stesso vale per pubblicità: niente creare/lanciare/modificare/spendere senza ok.
- **Mai merge su `main`** senza che Steve dica "merge".
- **Mai scrivere token o chiavi in chat.** Le credenziali si chiedono solo con il modulo sicuro (`request_credential`).
- Niente statistiche, testimonianze o risultati inventati; niente promesse di risultati fisici per i clienti finali.
- Steve scrive in italiano o in francese: rispondere nella lingua del suo ultimo messaggio, in modo semplice.

## 1. Accessi Meta (funzionano al 9/12/2026)
- **Credenziale**: token dell'utente di sistema `ptboard-pubblicazione`, salvato come segreto di rete dell'**ambiente** della sessione cloud per l'host `graph.facebook.com` (header `Authorization: Bearer`, iniettato dal proxy). Una nuova sessione nello **stesso ambiente** lo ha già: basta chiamare `https://graph.facebook.com/v21.0/...` senza header. Se manca → `request_credential` (host `graph.facebook.com`, prefisso Bearer, nome "Meta token ptboard-pubblicazione").
- **Permessi del token (34)**: pagine (`pages_manage_posts`, `pages_read_engagement`, …), Instagram (`instagram_content_publish`, `instagram_basic`, insights, commenti, messaggi…), `business_management`, `read_insights`, **`ads_read`, `ads_management`**.
- Portfolio business **marvin_deb**: `business_id=1467839538061809`
- App Meta **PT Board Social**: ID `2085024842151602` (con caso d'uso Marketing API aggiunto il 9/12)
- Pagina Facebook **PT Board**: `1032893199913222`
- Instagram **@ptboard_** (business): `17841480648270922` (23 follower, limite API 100 post/24h)
- Account pubblicitario **"ptboard pub"**: `act_2210319266248589` — EUR, Europe/Rome, attivo, pagamento PayPal, 0 € spesi, nessuna campagna, nessuna audience personalizzata.
- Pixel/Dataset **PTBoard**: `1671690820676185` — **collegato** all'account pubblicitario (9/12).
- Storico: l'8-9/12 ogni chiamata dava `API access blocked` (code 200, subcode 5258005); risolto da Steve nella dashboard dell'app, poi nuovo token con `ads_*`. Se ricapita: controllare https://developers.facebook.com/apps/2085024842151602/dashboard/ (avvisi, modalità Live/Sviluppo, Impostazioni di base con privacy policy).

## 2. Come si pubblica (tecnico)
- **Facebook (post Pagina)**: serve il token **della Pagina**: `GET /1032893199913222?fields=access_token` → metterlo in una variabile di shell SENZA stamparlo → `POST /1032893199913222/feed` con `message`, `link`, `access_token`. Programmazione nativa: `published=false` + `scheduled_publish_time` (da 10 min a 30 giorni).
- **Instagram**: l'immagine/video deve essere su un URL pubblico. Usiamo `https://raw.githubusercontent.com/stevetsala22/ptboard/social/instagram/social/<file>` (repo pubblico, branch `social/instagram`, nessun merge). Flusso: `POST /17841480648270922/media` (`image_url` + `caption`; per i Reel `media_type=REELS` + `video_url`) → attendere `status_code=FINISHED` → `POST /17841480648270922/media_publish` con `creation_id`. Instagram NON ha programmazione via API: si usa un'attività programmata della sessione (`send_later`/`create_trigger`) che pubblica il post già approvato.
- Per i video via raw.githubusercontent: **da verificare** che Meta li accetti (content-type); in alternativa servirebbe metterli sul sito (= merge).
- Dalla sessione cloud: `connect.facebook.net`, `unpkg.com`, `cdn.jsdelivr.net` sono **bloccati** dalla rete; `graph.facebook.com` e il registro npm funzionano.

## 3. Già pubblicato (1 dicembre 2026, con ok di Steve)
- **Facebook**, post di testo + link: id `1032893199913222_122136751958917428` — https://www.facebook.com/1032893199913222/posts/122136751958917428 — testo "Il tuo lavoro di personal trainer merita uno strumento all'altezza. …" (4 funzioni, "Provalo gratuitamente: https://personaltrainerboard.com").
- **Instagram**, immagine 1080×1350 `social/ig-2026-12-01.jpg` (sorgente `social/tools/ig-post-2026-12-01.html`) + stesso testo con "link in bio" e hashtag: https://www.instagram.com/p/Dga7vVYlL4w/ (media id `18357699130283466`).

## 4. Materiali pronti NON pubblicati (branch `social/instagram`)
- `social/reels/reel-demo-2026-12-01.mp4` — 23 s, 1080×1920, IT: gancio "Ancora schede su Excel?", PDF, link cliente, timer EMOM, CTA. Musica generata da noi.
- `social/reels/reel-funzionalita-2026-12-01.mp4` — 33 s, 1080×1920, IT, schermate VERE dell'app (demo con dati finti): 1 Valutazione (test guidati → "Buona Forma 78/100" → programma 4 settimane), 2 Scheda (attrezzatura/durata → "Genera scheda" → scheda → libreria 305 esercizi / Superset, EMOM, AMRAP, Hyrox), 3 Cliente (link sul telefono con timer), 4 PDF, 5 Dashboard (appuntamenti, grafici peso), CTA "Provalo gratis · link in bio". Steve non ha ancora detto "ok Reel": chiedere dove (IG/FB/entrambi) e quando.
- Nessuno dei due video è stato visto per intero da Claude né la musica ascoltata (controllati solo fotogrammi).

## 5. Strumenti per creare contenuti (in `social/tools/`)
- **App demo offline** (`social/tools/demo-app/`): fa girare il VERO `index.html` in Playwright con un **Firebase finto** (`fakefb.js`, archivio in memoria, utente "Marco Bianchi", piano Pro) e **6 clienti finti** (`seed.js`: Giulia Rossi, Luca Ferrari, Sara Conti, Antonio Greco, Elena Marino, Davide Russo, con pesi e appuntamenti). Niente accesso a Firebase reale.
  - Avvio: `cd <repo main> && python3 -m http.server 8765` ; poi `node ex.js <dir> <steps.js>` (variabili `VW`/`VH` per la finestra, es. 1280×800 desktop; screenshot a 2×).
  - I CDN sono bloccati: in `<dir>/lib/` servono `npm pack react@18 react-dom@18 @babel/standalone@7.23.9 chart.js@4.4.0 @fontsource-variable/dm-sans@5.0.3` (estrarre ogni tgz in una cartella col suo nome, `dmsans/` per il font). `shot.js` reindirizza i CDN su questi file.
  - Trappole: in Playwright le route registrate DOPO hanno la precedenza (prima quella generica gstatic, poi quella app-compat); il mouse sopra la barra laterale fa scorrere la barra, non la pagina; le notifiche toast spariscono dopo ~6 s.
  - Script d'esempio: `final.js` (valutazione completa, generazione scheda, libreria), `ds.js` (scheda generata, finestra alta 1600), `dd.js` (dashboard).
- **Montaggio Reel**: `social/tools/reel2/reel.html` (timeline in JS, `render(t)`) + `render2.js` (`node render2.js <dir> full 33` → fotogrammi in `<dir>/frames/`), poi `ffmpeg -framerate 30 -i frames/f%04d.jpg -i music.wav -c:v libx264 -crf 19 -pix_fmt yuv420p -c:a aac -shortest -movflags +faststart out.mp4`. Musica: `python3 social/tools/music.py <durata> <intro> music.wav`.
- Licenza RepDB: NON usare le immagini degli esercizi (`img/esercizi/`) in pubblicità/video senza il credito obbligatorio; finora non usate.

## 6. Campagna pubblicitaria Meta "palier 1" (200 €) — IN PREPARAZIONE, niente creato
Briefing di Steve (in francese): target coach sportivi in **Francia**, annunci in **francese**, obiettivo iscrizioni alla prova gratuita (15 giorni, senza carta). Prezzi: Pro 9,99 €/mese (7,99 € annuale), Team 19,99 €/mese (fino a 3 coach).
- Impostazioni: 1 campagna **Prospects (Lead)**, conversione Sito web, evento **CompleteRegistration**; **14 €/giorno × 14 giorni**; Francia, francese, 22-55 anni; pubblico Advantage+ (suggerimenti: personal trainer, coaching sportif, musculation); **escludere** audience personalizzata "Pixel – CompleteRegistration – 180 jours" (da creare); posizionamenti Advantage+; link `https://personaltrainerboard.com/landing.html?utm_source=meta&utm_medium=paid&utm_campaign=palier1&utm_content={{ad.name}}`; pulsante "S'inscrire".
- 3 annunci: **A "Fini Excel"** (titolo "Ton bilan et ton programme, au même endroit", descr. "Essai gratuit 15 jours", video 15-20 s bilan → Générer → programme); **B "Crédibilité"** (titolo "Des bilans qui font pro", descr. "PDF à ton logo inclus", foto del PDF di valutazione col logo di Steve su tavolo/tablet); **C "Expérience client"** (titolo "Le programme dans sa poche", descr. "Sans app à installer", link cliente su telefono con timer). Testi completi: nel briefing originale di Steve (chiedere se serve).
- **Correzioni proposte, da far approvare**: C "plus de 230 avec images" → **"plus de 220 avec images"** (sono 224 su 305); A togliere "1 h de plus par client" (non misurato) → es. "…et des heures perdues chaque semaine".
- Regole dei 14 giorni: giorni 1-3 non toccare; giorno 4 (~55 €) spegnere un annuncio con CTR < 0,5 % E 0 iscrizioni; giorno 7 (~100 €) costo/iscrizione < 20 € continua, > 30 € o 0 iscrizioni sostituire il perdente; giorni 8-14 non toccare il migliore, aggiungere 1 variante; giorno 14: ≥ 8 iscrizioni e un angolo < 20 € → palier 2 (400 €), altrimenti fermare e cambiare messaggio. Ogni giorno riportare: spesa, impression, clic, CTR, iscrizioni, costo per iscrizione. I pagamenti Stripe NON sono tracciati dal Pixel (contarli in Stripe).

### Stato verifiche
- ✅ Token con accesso pubblicità; ✅ account pub attivo; ✅ Pixel collegato all'account pub.
- ✅ Codice: `fbq('track','CompleteRegistration')` alla registrazione (email e Google, `index.html`), `fbq('track','Lead')` al clic sui link `/?login=1` della landing; in produzione dal 6/11. Pixel caricato solo dopo "Accetta" i cookie (`cookie-consent.js`); il banner funziona (verificato su browser nuovo FR e IT). Se non compare, il browser ha già una scelta: footer "Préférences cookie".
- ⚠️ Negli ultimi 30 giorni il Pixel ha ricevuto solo `PageView` (125), **zero Lead e zero CompleteRegistration**.
- ✅ Test eventi del 9/12: `PageView` e **`Lead` ("Acquisizione contatto") ricevuti**; le righe "Su… / Registrazione…" erano eventi AUTOMATICI di Meta, non il nostro evento.
- ⏳ **Da fare**: Steve completa una registrazione di prova con email nuova (es. alias `+test1`) e verifica che compaia **"Registrazione completata"** (= CompleteRegistration). Poi cancellare l'account di prova dal pannello admin.
- Diagnostica Pixel: "Conferma il dominio" → Steve ha aperto "Gestisci autorizzazioni del traffico" (personaltrainerboard.com, 112 eventi, "Consentito"); doveva cliccare "Aggiungi alla lista di elementi consentiti" — confermare. Consigliata anche la verifica del dominio nel portfolio (Sicurezza del brand → Domini, metodo meta-tag: Steve incolla il tag, Claude lo aggiunge a `landing.html` su un branch, poi "merge").
- Suggerito: attivare la "Corrispondenza avanzata automatica" del Pixel (oggi disattivata).

### Decisioni in sospeso (chiedere a Steve)
1. Faccio i **3 visuali in francese** con l'app demo (A video, B PDF valutazione col suo logo su tablet → serve il **file del logo**, C link cliente con timer)?
2. Approva le **2 correzioni dei testi**?
3. Faccio la **modifica `utm_`** su un branch? Oggi i parametri `utm_` si perdono tra landing e app (non sono salvati da nessuna parte), quindi le iscrizioni da pubblicità non si distinguono, e chi rifiuta i cookie non è contato dal Pixel. Proposta: salvarli in `localStorage` sulla landing e scriverli nel profilo alla registrazione (come `?ref` → `invitatoDa`), poi contarli nel pannello admin.
4. Dopo l'ok: creare l'audience di esclusione e **preparare la campagna completa in PAUSA** via API (niente spesa finché Steve non dice di lanciare).

## 7. Altro
- **TikTok**: messo da parte su richiesta di Steve (servirebbe app TikTok + audit; token che scade ogni 24 h da rinnovare nel Cloudflare Worker).
- **Bug trovato nell'app** (non corretto): su telefono (larghezza 390-540 px) la scheda espansa (PatientDetail → Programma → Schede allenamento → apri scheda) è più larga dello schermo: tendina "Rip", bottone "×lato" e recupero tagliati a destra. Correzione proposta su branch `fix/scheda-mobile-overflow`, solo se Steve lo chiede.
- Programmazione post: Facebook nativa via API; Instagram con attività programmata della sessione; proposta a Steve una serie di 4-8 post da approvare in blocco (non ancora fatta).
