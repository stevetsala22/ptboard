# Plan d'acquisition PT Board, budget restant (décembre 2026)

Rédigé le 20/12/2026. Valeurs validées par Steve : budget 200 € déjà dépensés compris, coût par inscription max 15 €,
objectif 5 coachs actifs, page dédiée aux pubs en italien, bilan Palier 2 le 23/12.
Règles d'écriture : `REGOLE-MEDIA-BUYER.md`. Rien n'est lancé sans validation de Steve, annonce par annonce.

## 0. Faits vérifiés et hypothèses

| Fait vérifié (API Meta + pannello admin, 20/12) | Valeur |
|---|---|
| Dépensé depuis le 9/12 | 72,42 € |
| Clics sur le lien / visites de la page (landing_page_view) | 140 / 51 |
| Inscriptions réelles (pannello admin, depuis les pubs) | 2 |
| Coût par inscription constaté | ≈ 36 € |
| CPC constaté | ≈ 0,52 € |
| Taux visite → inscription | ≈ 4 % |
| Pixel, 14 derniers jours | PageView 176 · Lead 8 · CompleteRegistration 1 |
| En cours | Palier 2, 10 €/jour, optimisé « visites », 4 pubs (F, G9, G6, E) |

| Hypothèse (à vérifier) | Pourquoi |
|---|---|
| Le Pixel voit une petite partie des inscriptions | Il ne charge qu'après acceptation des cookies : 1 CompleteRegistration vu contre 2 inscriptions réelles |
| La page d'arrivée freine | 51 visites → 2 inscriptions. `landing.html` est une page longue, pensée pour le référencement, pas pour un visiteur venu d'une pub |
| Une audience « coachs déjà inscrits » n'existe pas encore dans Meta | à vérifier dans Audiences |

**Budget restant** : 127,58 €. Si Palier 2 s'arrête le 23/12 au soir (≈ 33 € dépensés), il reste **≈ 95 €** pour ce plan.
S'il va jusqu'au 26/12, il reste **≈ 63 €** : le plan passe alors à 10 jours (voir §8).

## 1. Stratégie

**Plateforme : Meta seulement (Instagram + Facebook).**
1. Les coachs italiens sont présents sur Instagram, et le ciblage par métier (Personal Trainer, Fitness Instructor…) existe sur Meta.
2. Le Pixel est installé et envoie déjà Lead et CompleteRegistration.
3. Les visuels et la page Meta sont prêts : pas de coût de démarrage.
4. Avec ≈ 95 €, tester une 2ᵉ plateforme diviserait le budget sous le minimum utile.
5. Google Ads demande un compte, une carte et un jeton : à garder pour après (scénario C).

**Objectif publicitaire** : Ventes/Conversions sur le site, événement **CompleteRegistration**.
**Repli** : si Meta indique « trop peu d'événements » (1 seul en 14 jours, très probable), optimiser sur **Lead** (clic vers l'app depuis la page, 8 en 14 jours).
**Pourquoi l'inscription et pas l'achat** : l'app est gratuite, il n'y a pas d'achat à mesurer. Optimiser sur les visites (Palier 2) attire des curieux qui cliquent mais ne s'inscrivent pas.

**Résultat réaliste avec ≈ 95 €** (hypothèses, pas une promesse) :

| Scénario | Coût par inscription | Inscriptions | Coachs actifs (40 % d'activation) |
|---|---|---|---|
| Comme aujourd'hui | ≈ 36 € | 2-3 | 1 |
| Avec page dédiée + optimisation inscription | 15-20 € | 5-6 | 2-3 |
| Très bon cas | ≈ 10 € | 9 | 3-4 |

L'objectif de 5 coachs actifs est donc **ambitieux** pour ce budget : il faut à la fois de meilleures pubs ET une meilleure page.

## 2. Structure de campagne

| Élément | Choix |
|---|---|
| Campagnes | **1** : « Palier 3 – Iscrizioni – IT » |
| Ensembles | **1** : coachs (métiers), pour que tout le budget apprenne au même endroit |
| Budget | **6 €/jour**, 14 jours = 84 € + ≈ 10 € de réserve |
| Durée | 14 jours, à partir du lendemain de l'arrêt de Palier 2 |
| Ciblage | Italie, 22-55 ans, métiers : Certified Personal Trainer, Fitness Instructor and Personal Trainer, Health and Fitness Coach, Athletic Trainer, Kinesiologist ; employeur « Fitness professional ». Advantage+ audience **coupé** (le large a donné ≈ 32 €/inscription). Pas de Gym Manager (public titolari = autre offre). |
| Exclusions | Coachs déjà inscrits (audience à créer : visiteurs de `/?login=1` sur 180 jours, à vérifier), employés et amis de Steve si possible |
| Placements | Instagram fil, Stories, Reels ; Facebook fil. **Sans** Audience Network ni Messenger (clics de mauvaise qualité). |
| Pubs | 3 au départ (une par angle A, B, C) |
| Règles | Voir §9. Ne rien juger avant 3 jours **ou** 10 € dépensés par pub. |

DSA : `dsa_beneficiary` et `dsa_payor` = « PT Board ».

## 3. Les 3 angles

| | A. Temps perdu | B. Crédibilité | C. Expérience client |
|---|---|---|---|
| Problème du coach | Le soir passe sur Excel, le papier et les PDF faits à la main | Difficile de montrer son professionnalisme dès le 1er rendez-vous | Le client perd la fiche, ne sait pas quelle charge mettre, ne revient pas |
| Promesse | Évaluation, fiche et programme dans la même app | Une évaluation guidée avec des tests et des références reconnues | Une fiche claire sur son téléphone, et un PDF avec ton logo |
| Preuve montrée | Évaluation guidée (≈ 20 min) → fiche générée → PDF | Tests 6MWT, sit-to-stand, handgrip, plank ; normes ACSM, NSCA, Rikli & Jones | Lien client : jours en boutons, timer, images des exercices, charges et historique |
| CTA | Iscriviti | Iscriviti | Iscriviti |
| KPI principal | Coût par inscription | Coût par inscription + taux d'activation | Coût par inscription + CTR |
| utm_content | `A-v1` | `B-v1` | `C-v1` |

## 4. Annonces Meta (italien)

Bouton : **Iscriviti** (SIGN_UP). Lien : page dédiée (§6) + `?utm_source=meta&utm_medium=paid&utm_campaign=palier3&utm_content=<angle>-<variante>`.

### Angle A, Tempo perso su Excel e carta

**Textes principaux**
1. « Valutazione su carta, scheda su Excel, PDF sistemato a mano alle undici di sera. Con PT Board fai tutto nella stessa app: valutazione guidata in circa 20 minuti, scheda e programma di 4 settimane generati dalla valutazione, PDF con il tuo logo da mandare su WhatsApp. È gratis, nessuna carta di credito richiesta. »
2. « Quante ore passi ogni settimana a impaginare schede? PT Board parte dalla valutazione del cliente e ti propone la scheda: tu la modifichi come vuoi (superset, circuiti, EMOM, piramidali, drop set) e la invii in un minuto. Gratis, senza carta di credito. »
3. « Il tuo lavoro è allenare, non compilare fogli. Anamnesi, PAR-Q, test, scheda, programma, PDF: in PT Board è tutto collegato, dal telefono o dal computer. Inizi subito, è gratis. »

**Titres (≤ 40 car.)** : « Basta schede su Excel » · « Valutazione e scheda in un'unica app » · « Dalla valutazione alla scheda »
**Descriptions (≤ 30 car.)** : « Gratis, senza carta » · « PDF con il tuo logo » · « Programma di 4 settimane »

### Angle B, Credibilità professionale

**Textes principaux**
1. « Il primo incontro decide se il cliente resta. Con PT Board fai una valutazione guidata: anamnesi, PAR-Q, composizione corporea, test funzionali (6 minuti di cammino, sit-to-stand, handgrip, plank). L'app confronta i risultati con norme ACSM, NSCA e Rikli & Jones e ti propone la scheda. Gratis, nessuna carta di credito. »
2. « Numeri, non impressioni. Misuri il punto di partenza del cliente con test standard, gli consegni un PDF con il tuo logo e rifai i test alla fine del ciclo per mostrargli i progressi. PT Board è gratis: ti iscrivi e fai la prima valutazione oggi. »
3. « I tuoi clienti vedono un professionista quando ricevono una valutazione chiara, con test e riferimenti riconosciuti, e un programma di 4 settimane costruito su quei dati. È quello che fa PT Board. Gratis, senza carta di credito. »

**Titres** : « Valutazioni da professionista » · « Test, dati e una scheda su misura » · « Il primo incontro che convince »
**Descriptions** : « Norme ACSM e NSCA » · « Gratis, senza carta » · « PDF con il tuo logo »

### Angle C, Esperienza del cliente

**Textes principaux**
1. « Il tuo cliente apre un link sul telefono e trova la scheda del giorno: esercizi con le immagini, timer per EMOM e AMRAP, carichi e ripetizioni da segnare, lo storico delle sedute. Nessuna app da installare. Tu la prepari in PT Board, gratis. »
2. « Basta schede in foto su WhatsApp. Con PT Board mandi al cliente un link con la sua scheda sempre aggiornata, oppure un PDF con il tuo logo. Lui segna quello che fa, tu vedi le sue sedute. Gratis, nessuna carta di credito. »
3. « 305 esercizi, 224 con le immagini di esecuzione. Il cliente vede come si fa ogni esercizio e segna carichi e ripetizioni dal telefono, senza installare niente. Prepari tutto in PT Board, gratis. »

**Titres** : « La scheda sul telefono del cliente » · « Un link, niente app da installare » · « Il cliente sa sempre cosa fare »
**Descriptions** : « Gratis, senza carta » · « Timer e storico inclusi » · « Con il tuo logo »

### Script vidéo verticale, 25 s (une par angle, captures d'écran de l'app, voix ou texte à l'écran)

| Temps | A | B | C |
|---|---|---|---|
| 0-3 s (hook) | « Ancora schede su Excel alle 23? » + écran Excel | « Il primo incontro decide tutto. » + écran valutazione | « Il tuo cliente sa cosa fare oggi? » + téléphone avec lien |
| 3-10 s | Valutazione guidata qui défile (anamnesi, test) | Tests 6MWT, sit-to-stand, handgrip, avec résultats | Lien client : jours en boutons, image d'exercice |
| 10-18 s | « Genera scheda » → scheda + programma 4 settimane | Résultat comparé aux normes → scheda proposée | Timer EMOM qui tourne, saisie charge et reps |
| 18-22 s | PDF avec logo → envoi WhatsApp | PDF valutazione avec logo | Storico delle sedute |
| 22-25 s | Logo + « Gratis. Iscriviti. » | idem | idem |

Client de démonstration uniquement (ex. « Mario Rossi demo »). Sous-titres toujours affichés.

### Visuel statique et carrousel
- **Statique (4:5 et 9:16)** : A = visuel G6 existant (« Basta Excel e fogli di carta »), B = visuel B existant (« Valutazioni da professionista »), C = nouveau visuel « La scheda sul telefono del cliente » avec une capture du lien client (à produire avec `tools/ads.html` + `shot.js`).
- **Carrousel (5 cartes, 1:1)** pour chaque angle : 1. le problème (titre) · 2. valutazione · 3. scheda generata · 4. lien client / PDF · 5. « Gratis, nessuna carta di credito » + Iscriviti.

## 5. TikTok
Non recommandé avec ≈ 95 € (voir §1). Les scripts vidéo ci-dessus pourront servir plus tard.

## 6. Page dédiée aux pubs (italien, mobile d'abord)
Adresse proposée : `personaltrainerboard.com/inizia.html` (à créer sur la branche, mise en ligne seulement après « merge » de Steve).

- **Titre** : « Valutazione, scheda e PDF in un'unica app. Gratis. »
- **Sous-titre** : « PT Board è l'app per personal trainer: valuti il cliente, generi la scheda e gliela mandi sul telefono o in PDF con il tuo logo. »
- **Hero** : capture réelle de l'app (valutazione → scheda → lien client) + bouton « Inizia gratis » + « Nessuna carta di credito richiesta ».
- **3 bénéfices** : 1. « Valutazione guidata in circa 20 minuti » · 2. « Scheda e programma di 4 settimane dalla valutazione, da modificare come vuoi » · 3. « Il cliente riceve un link o un PDF con il tuo logo ».
- **Comment ça marche** : 1. Ti iscrivi gratis (email o Google) · 2. Fai la prima valutazione · 3. Invii la scheda al cliente.
- **FAQ (8)** :
  1. È davvero gratis? → Sì, senza carta di credito e senza scadenza.
  2. Serve installare un'app? → No, funziona dal browser su telefono, tablet e computer; puoi aggiungerla alla schermata home.
  3. Il cliente deve installare qualcosa? → No, riceve un link o un PDF.
  4. Funziona senza internet? → No, serve una connessione.
  5. Dove sono i miei dati? → Salvati nel tuo account; puoi scaricarne una copia (JSON) quando vuoi.
  6. In che lingue è? → Italiano, inglese e francese.
  7. Posso modificare la scheda generata? → Sì, esercizi, serie, ripetizioni, superset, circuiti, EMOM, AMRAP…
  8. Su quali basi propone la scheda? → Sui dati della valutazione e su riferimenti come ACSM e NSCA.
- **Preuve sociale** : aucune pour l'instant → ne rien mettre.
- **CTA répété** après le hero, après les bénéfices, après la FAQ, et barre fixe en bas sur mobile.
- **À retirer par rapport à `landing.html`** : menu, blog, prix, liens vers les autres langues, sections Spazio Palestra, pied de page long. Un seul objectif : « Inizia gratis » → `/?login=1` avec les UTM conservés.
- Bandeau cookies obligatoire conservé (RGPD).

## 7. Tracking

| Étape | Événement | Où le voir |
|---|---|---|
| Page vue | Pixel PageView, GA4 page_view | Meta, GA4 (après consentement) |
| Clic CTA | Pixel Lead, GA4 cta_click | Meta, GA4 |
| Inscription | Pixel CompleteRegistration, GA4 sign_up | Meta, GA4, **pannello admin (référence)** |
| Évaluation terminée | GA4 wizard_complete | GA4 |
| Client créé | GA4 patient_created | GA4 |
| PDF exporté | GA4 export_pdf | GA4 |
| Lien envoyé au client | aucun événement : à ajouter (`share_link_created`) | à développer, avec accord de Steve |

**Prérequis avant lancement (bloquant)** : confirmer Lead et CompleteRegistration avec « Tester les événements » dans Events Manager, sur la page dédiée.
**Cookies** : le Pixel et GA4 ne voient que les visiteurs qui acceptent. Chiffre de référence = **pannello admin** (« Da pubblicità (7 giorni) », par utm_campaign / utm_content).
**UTM** : `utm_source=meta` · `utm_medium=paid` · `utm_campaign=palier3` · `utm_content=A-v1` (angle-variante).

**Tableau de suivi quotidien** (rempli par le rapport du matin + le chiffre de Steve) :

| Date | Pub | Dépense | Impr. | Clics lien | CTR | CPC | Visites | Inscriptions (admin) | Coût/inscr. | Actifs J+7 |
|---|---|---|---|---|---|---|---|---|---|---|

**Seuils** : CTR lien ≥ 1 % · CPC ≤ 0,80 € · coût par inscription ≤ 15 € (arrêt > 25 €) · activation ≥ 40 % · coût par coach actif ≤ 40 €.
**Ne pas juger une créa avant 3 jours ou 10 € dépensés.**

## 8. Plan sur 14 jours (budget 6 €/jour, 3 pubs)

| Jours | Action | Budget | À regarder | Si bon | Si mauvais |
|---|---|---|---|---|---|
| Avant J1 | Page dédiée en ligne (merge), test des événements, audience d'exclusion, validation des 3 pubs | 0 € | Événements reçus | Lancer | Corriger, ne pas lancer |
| J1 | Lancement « Palier 3 », 3 pubs | 6 € | Diffusion, refus éventuels | — | Corriger la pub refusée |
| J2-J3 | Observation, aucun changement | 12 € | CTR, CPC | — | — |
| J4 | 1ʳᵉ décision (≈ 8 € par pub) | 6 € | CTR, CPC, inscriptions admin | Continuer | Pause d'une pub si CTR < 0,6 % ou CPC > 1 € |
| J5-J7 | Observation | 18 € | Coût par inscription | — | — |
| J8 | Bilan semaine 1 (≈ 42 €) | 6 € | Coût/inscr., activation J+7 | Garder les 1-2 meilleures | Pause des pubs > 25 €/inscr. ou 0 inscription après 15 € |
| J9-J10 | Renfort de la gagnante (+20 % max, 7,20 €/jour) | ≈ 14 € | Stabilité du coût | Garder | Revenir à 6 € |
| J11 | Variante proche de la gagnante (nouveau hook, même texte) | ≈ 7 € | CTR de la variante | Garder les deux | Pause variante |
| J12-J14 | Fin du test, budget sur ce qui marche | ≈ 21 € | Coût par coach actif | Scénario C (§10) | Scénario A ou B |

Total ≈ 92 €. Si Palier 2 va jusqu'au 26/12 (≈ 63 € restants) : même plan sur 10 jours à 6 €/jour, décision J4 et J7.

## 9. Règles de décision

| Situation | Décision |
|---|---|
| CPC > 1 € après 10 € dépensés sur une pub | Pause de la pub |
| Coût par inscription > 25 € après 25 € dépensés sur une pub | Pause de la pub |
| Aucune inscription après 20 € sur un angle | Changer d'angle |
| Taux d'activation < 40 % (évaluation terminée en 7 jours) | Problème de page ou d'onboarding, pas de pub : corriger l'app avant de dépenser plus |
| Une pub ≤ 15 €/inscription | Ne pas la toucher ; variante proche ; budget +20 % max par palier, tous les 3 jours |
| Fréquence > 4 | Nouveau visuel ou budget en baisse |

Chaque décision est proposée à Steve et appliquée seulement après son accord.

## 10. Après les 200 €

| Scénario | Signe | Arrêter | Corriger | Réinvestir |
|---|---|---|---|---|
| A. Peu d'inscriptions (≤ 3) | Coût/inscr. > 25 € | Les pubs payantes | Page dédiée, message, offre visible dès le hero | Organique (posts, reels), groupes et associations de PT, partenariats écoles de formation, programme « Invita un collega » |
| B. Inscriptions, peu d'actifs | ≥ 5 inscrits, activation < 40 % | Augmenter le budget | Onboarding : 1ʳᵉ évaluation guidée dès l'inscription, emails Brevo J0-J3 axés sur « fai la prima valutazione » | Seulement après correction, petit budget de re-test |
| C. Inscriptions et actifs | ≤ 15 €/inscr., ≥ 40 % actifs | Les pubs perdantes | Rien sur la gagnante | +20 % par palier sur Meta, puis test Google Ads (recherche « app per personal trainer ») |

## Checklist du jour

| Action | Qui | Validation Steve |
|---|---|---|
| Lire ce plan et valider (ou corriger) les 3 angles et les textes | Steve | **Oui** |
| Décider de la date d'arrêt de Palier 2 (23/12 ou 26/12) | Steve | **Oui** |
| Tester Lead et CompleteRegistration dans Events Manager | Steve (guidé) | — |
| Créer la page dédiée `inizia.html` sur la branche | Claude | **Oui** (merge) |
| Produire le visuel C (lien client) et les 3 carrousels | Claude | **Oui** avant envoi à Meta |
| Créer l'audience d'exclusion « coachs inscrits » | Claude (API) | **Oui** |
| Préparer « Palier 3 » en pause avec les 3 pubs | Claude | **Oui** avant lancement |
