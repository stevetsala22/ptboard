# Google Ads – campagne « PT Board – Ricerca – IT »

Tout est prêt dans `campagna-google-ads-editor.csv`. La campagne s'importe **en pause** : rien n'est dépensé tant que vous ne l'activez pas.

## Réglages
- Réseau : Recherche Google uniquement (sans partenaires du Réseau de Recherche, sans Display)
- Italie, langue italienne
- Budget : 10 €/jour, stratégie « Maximiser les clics », CPC maximum 1,00 €
- Lien : https://personaltrainerboard.com/landing.html
- Suffixe de l'URL finale : `utm_source=google&utm_medium=cpc&utm_campaign=search1&utm_content={keyword}`
  (dans le pannello admin, chaque inscription montre la recherche qui l'a amenée)

## 3 groupes d'annonces, 42 mots-clés (expression exacte + mot-clé exact)
- **Software PT** : software / app / gestionale / programma per personal trainer…
- **Schede allenamento** : app schede allenamento, programma schede palestra…
- **Valutazione** : valutazione funzionale personal trainer, anamnesi personal trainer…

29 mots exclus (corso, lavoro, dimagrire, a casa, principianti, esercizi, video…) pour ne pas payer
les clics des sportifs qui cherchent une scheda pour eux-mêmes ou des personnes qui veulent devenir PT.

## Annonce (une par groupe, 15 titres + 4 descriptions)
Titres : App per Personal Trainer · Gestionale Personal Trainer · Crea Schede da Professionista ·
Valutazione e Scheda Insieme · PDF con il Tuo Logo · Link Scheda per il Cliente · Inizia Gratis ·
Nessuna Carta Richiesta · Piramidale, Drop Set, EMOM · Test Funzionali Guidati ·
Basta Excel e Fogli di Carta · PT Board · L'App Gratuita per i PT · Timer EMOM e AMRAP Inclusi ·
Funziona su PC e Telefono

Descriptions :
1. Valuti il cliente, crei la scheda e la invii in PDF o con un link. Tutto in un'unica app.
2. Test guidati, punteggio di forma e schede con piramidale, drop set, superset ed EMOM.
3. Il cliente segue la scheda sul telefono, con timer e carichi dell'ultima volta. Gratis.
4. Iscrizione gratuita, nessuna carta di credito. Su computer, tablet e telefono.

## Ce que Steve doit faire (une seule fois, environ 15 minutes)
1. **Créer le compte** sur ads.google.com avec le compte Google de PT Board.
   Quand Google propose de créer une campagne guidée, choisir **« Passer en mode Expert »**, puis
   **« Créer un compte sans campagne »**. Pays Italie, fuseau Rome, devise EUR.
2. **Ajouter le moyen de paiement** (Facturation).
3. **Importer la campagne** : installer **Google Ads Editor** (gratuit, Windows/Mac), se connecter,
   télécharger le compte, puis *Compte → Importer → Depuis un fichier* → `campagna-google-ads-editor.csv`
   → *Publier*.
4. Envoyer à Claude l'**ID client** du compte (format 123-456-7890) et dire « lance » pour démarrer.

Si l'import ne passe pas, Claude dicte la création étape par étape dans l'interface web.

## Règles de suivi
- Jours 1–3 : ne rien toucher.
- Chaque jour : regarder les **termes de recherche** et exclure ceux qui ne sont pas des PT.
- Après 7 jours : compter les inscriptions « google » dans le pannello admin.
  Moins de 15 € par inscription : on continue. Plus de 25 € : on arrête.
