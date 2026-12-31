// Email alle palestre (solo admin, sezione "Email alle palestre" del pannello): testi di partenza per lingua.
// Il file e' pubblico come tutto il sito: MAI metterci indirizzi email. Tutto a nome di PT Board, mai di una persona.
// {nome} = nome della palestra (se manca, il saluto resta senza nome).
window.MAIL_PALESTRE={
  it:{
    ogg:'Si iscrivono a gennaio. E ad aprile?',
    testo:'Buongiorno {nome},\n\ndieci iscritti che lasciano ad aprile, a 40 € al mese, sono 3.600 € persi entro fine anno. Spesso non se ne vanno per colpa della palestra, ma perché non sanno cosa fare e non vedono i propri progressi.\n\nPT Board dà a ogni iscritto un motivo per tornare.\n\n✔ Una scheda personalizzata, creata in fretta. Il trainer valuta il cliente e PT Board prepara un allenamento adatto al suo obiettivo e al suo livello.\n\n✔ Un coach in tasca. Il cliente apre un semplice link sul telefono: esercizi con immagini, recuperi, carichi. Niente da installare.\n\n✔ Progressi visibili. Ritrova gli ultimi carichi e vede i miglioramenti, seduta dopo seduta.\n\n✔ La vostra palestra in primo piano. I trainer condividono gli stessi clienti e le stesse schede, con i vostri colori.\n\nEcco una scheda creata con PT Board:\nhttps://personaltrainerboard.com/img/esempio/scheda-it.jpg\n\nProvatelo sulla vostra palestra: in 15 minuti creiamo davanti a voi la scheda di un vostro iscritto e la ricevete sul telefono. Gratis e senza impegno.\n\nRispondete semplicemente "demo" e vi proponiamo un orario questa settimana.\n\nIl team PT Board\npersonaltrainerboard.com\n\nNon vi interessa? Rispondete "stop" e non vi scriveremo più.',
    ogg2:'15 minuti per i vostri iscritti di gennaio',
    testo2:'Buongiorno {nome},\n\nle prime settimane contano molto per tenere un nuovo iscritto. È adesso che PT Board può esservi più utile.\n\nDiteci l\'obiettivo di un vostro iscritto e prepariamo la sua scheda davanti a voi. Giudicherete dal risultato.\n\nMartedì o giovedì, cosa preferite?\n\nIl team PT Board\npersonaltrainerboard.com\n\nNon vi interessa? Rispondete "stop" e non vi scriveremo più.'
  },
  en:{
    ogg:'They join in January. What about April?',
    testo:'Hello {nome},\n\nTen members who leave in April, at 40 a month each, add up to 3,600 in lost income by the end of the year. Often it isn\'t the gym\'s fault: they don\'t know what to do and can\'t see their progress.\n\nPT Board gives every member a reason to come back.\n\n✔ A personal program, built fast. Your trainer assesses the member and PT Board prepares a workout that fits their goal and level.\n\n✔ A coach in their pocket. The member opens a simple link on their phone: exercises with pictures, rest times, weights. Nothing to install.\n\n✔ Progress they can see. They find their last weights and watch themselves improve, session after session.\n\n✔ Your gym front and center. Your trainers share the same clients and programs, in your gym\'s colors.\n\nHere is a program created with PT Board:\nhttps://personaltrainerboard.com/img/esempio/scheda-en.jpg\n\nSee it on your own gym: in 15 minutes we build a program for one of your members in front of you, and you get it on your phone. Free, no strings attached.\n\nJust reply "demo" and we\'ll suggest a time this week.\n\nThe PT Board team\npersonaltrainerboard.com\n\nNot interested? Reply "stop" and we won\'t write again.',
    ogg2:'15 minutes for your January members',
    testo2:'Hello {nome},\n\nThe first few weeks matter a lot when it comes to keeping a new member. That makes now the time when PT Board can help you most.\n\nTell us the goal of one of your members and we\'ll build their program in front of you. Judge us on the result.\n\nTuesday or Thursday, which suits you?\n\nThe PT Board team\npersonaltrainerboard.com\n\nNot interested? Reply "stop" and we won\'t write again.'
  },
  fr:{
    ogg:'Ils s\'inscrivent en janvier. Et en avril ?',
    testo:'Bonjour {nome},\n\nDix inscrits qui partent en avril, à 40 € par mois, ce sont 3 600 € perdus d\'ici la fin de l\'année. Souvent, ils ne partent pas à cause de la salle, mais parce qu\'ils ne savent pas quoi faire et ne voient pas leurs progrès.\n\nPT Board donne à chaque membre une raison de revenir.\n\n✔ Un programme personnalisé, créé rapidement. Votre coach évalue le membre et PT Board prépare une séance adaptée à son objectif et à son niveau.\n\n✔ Un coach dans la poche. Le membre ouvre un simple lien sur son téléphone : exercices en images, temps de repos, charges. Rien à installer.\n\n✔ Des progrès visibles. Il retrouve ses dernières charges et voit son évolution, séance après séance.\n\n✔ Votre salle mise en valeur. Vos coachs partagent les mêmes clients et les mêmes programmes, aux couleurs de votre salle.\n\nVoici un programme créé avec PT Board :\nhttps://personaltrainerboard.com/img/esempio/scheda-fr.jpg\n\nVoyez-le sur votre propre salle : en 15 minutes, nous créons devant vous le programme d\'un de vos membres, et vous le recevez sur votre téléphone. C\'est gratuit et sans engagement.\n\nRépondez simplement « démo » et nous vous proposons un créneau cette semaine.\n\nL\'équipe PT Board\npersonaltrainerboard.com\n\nPas intéressé ? Répondez « stop » et nous ne vous écrirons plus.',
    ogg2:'15 minutes pour vos inscrits de janvier',
    testo2:'Bonjour {nome},\n\nLes premières semaines comptent beaucoup pour garder un nouveau membre. C\'est donc maintenant que PT Board peut vous être le plus utile.\n\nDonnez-nous l\'objectif d\'un de vos membres, et nous préparons son programme devant vous. Vous jugerez sur pièce.\n\nMardi ou jeudi, qu\'est-ce qui vous arrange ?\n\nL\'équipe PT Board\npersonaltrainerboard.com\n\nPas intéressé ? Répondez « stop » et nous ne vous écrirons plus.'
  }
};
// Testo incollato -> contatti. Una riga per palestra: "email; nome; lingua" (nome e lingua facoltativi) oppure solo email in qualsiasi formato.
window.leggiContatti=function(testo,linguaDefault){
  var out=[],visti={};
  String(testo||'').split(/\r?\n/).forEach(function(riga){
    var mails=riga.match(/[a-z0-9._%+\-]+@[a-z0-9\-]+(?:\.[a-z0-9\-]+)*\.[a-z]{2,}/gi)||[];
    var pezzi=riga.split(/[;\t|]/).map(function(x){return x.trim();}).filter(Boolean);
    var lingua='',nome='';
    if(mails.length===1&&pezzi.length>1) pezzi.forEach(function(x){
      if(/^(it|en|fr)$/i.test(x)) lingua=x.toLowerCase();
      else if(x.indexOf('@')===-1&&!nome) nome=x.slice(0,80);
    });
    mails.forEach(function(m){m=m.toLowerCase();if(visti[m])return;visti[m]=1;out.push({email:m,nome:nome,lingua:lingua||linguaDefault||'it',stato:'nuovo'});});
  });
  return out;
};
window.testoMail=function(tpl,nome){return String(tpl||'').replace(/ ?\{nome\}/g,nome?' '+nome:'');};
