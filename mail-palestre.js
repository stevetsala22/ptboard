// Email alle palestre (solo admin, sezione "Email alle palestre" del pannello): testi di partenza per lingua.
// Il file e' pubblico come tutto il sito: MAI metterci indirizzi email. Tutto a nome di PT Board, mai di una persona.
// {nome} = nome della palestra (se manca, il saluto resta senza nome).
window.MAIL_PALESTRE={
  "it": {
    "ogg": "Il cliente che non vi dirà che se ne va",
    "testo": "Buongiorno {nome},\n\nin questo momento uno dei vostri clienti si sta allenando da solo. Esita tra due esercizi. Non ricorda il peso dell'ultima volta. Non osa chiedere.\n\nNon si lamenterà. Verrà un po' meno. Poi smetterà.\n\nDieci clienti così, a 40 € al mese, sono 4.800 € all'anno. Persi in silenzio.\n\nOra immaginate lo stesso cliente con questo sul telefono:\nhttps://personaltrainerboard.com/img/esempio/scheda-it.jpg\n\nApre un link e trova la sua seduta: esercizi con immagini, recuperi, carichi. Vede quanto ha sollevato l'ultima volta. E vuole fare meglio.\n\nQuella scheda porta il vostro logo. È il vostro lavoro, sempre in tasca con lui.\n\nQuesto è PT Board. Indicate l'obiettivo e il livello, la scheda si crea e voi la ritoccate come volete. Il cliente non installa niente.\n\nProvatelo oggi con un solo cliente, quello che avete paura di perdere:\nhttps://personaltrainerboard.com/landing.html?utm_source=palestre\n\nGratis fino a 3 clienti. Senza carta, senza scadenza.\n\nIl team PT Board\n\nP.S. Avete già in mente un nome? Cominciate da lì.\n\nUna domanda? Rispondete a questa email. Se non volete più riceverne, scrivete \"stop\".",
    "ogg2": "Avete pensato a quel cliente?",
    "testo2": "Buongiorno {nome},\n\nil cliente che rischiate di perdere si allenerà anche questa settimana. Con una scheda sul telefono, oppure andando a memoria.\n\nPotete deciderlo oggi, partendo da uno solo:\nhttps://personaltrainerboard.com/landing.html?utm_source=palestre\n\nCreate la sua scheda, mandategli il link e guardate come reagisce. Se non vi convince, non avete speso niente.\n\nIl team PT Board\n\nUna domanda? Rispondete a questa email. Se non volete più riceverne, scrivete \"stop\"."
  },
  "en": {
    "ogg": "The client who won't tell you they're leaving",
    "testo": "Hello {nome},\n\nRight now, one of your clients is training alone. They're hesitating between two exercises. They can't remember the weight they used last time. They don't dare ask.\n\nThey won't complain. They'll come a little less. Then they'll stop.\n\nTen clients like that, at 40 a month, is 4,800 a year. Gone without a word.\n\nNow picture the same client with this on their phone:\nhttps://personaltrainerboard.com/img/esempio/scheda-en.jpg\n\nThey open a link and their session is there: exercises with pictures, rest times, weights. They see what they lifted last time. And they want to beat it.\n\nThat program carries your logo. It's your work, always in their pocket.\n\nThis is PT Board. Choose the goal and level, the program is built, and you adjust it however you like. Your client installs nothing.\n\nTry it today with just one client, the one you're afraid of losing:\nhttps://personaltrainerboard.com/landing.html?utm_source=palestre\n\nFree for up to 3 clients. No card, no time limit.\n\nThe PT Board team\n\nP.S. Already have a name in mind? Start there.\n\nAny questions? Just reply to this email. If you'd rather not hear from us, reply \"stop\".",
    "ogg2": "Did you think of that client?",
    "testo2": "Hello {nome},\n\nThe client you might lose will train again this week. Either with a program on their phone, or from memory.\n\nYou can decide which today, starting with just one:\nhttps://personaltrainerboard.com/landing.html?utm_source=palestre\n\nBuild their program, send them the link and watch how they react. If it doesn't win you over, you haven't spent a thing.\n\nThe PT Board team\n\nAny questions? Just reply to this email. If you'd rather not hear from us, reply \"stop\"."
  },
  "fr": {
    "ogg": "Le client qui ne vous dira pas qu'il part",
    "testo": "Bonjour {nome},\n\nEn ce moment, un de vos clients s'entraîne seul. Il hésite entre deux exercices. Il ne sait plus quelle charge il avait mise la dernière fois. Il n'ose pas demander.\n\nIl ne se plaindra pas. Il viendra un peu moins. Puis il arrêtera.\n\nDix clients comme lui, à 40 € par mois, ce sont 4 800 € par an. Perdus en silence.\n\nMaintenant, imaginez ce même client avec ceci sur son téléphone :\nhttps://personaltrainerboard.com/img/esempio/scheda-fr.jpg\n\nIl ouvre un lien et sa séance est là : exercices en images, temps de repos, charges. Il voit ce qu'il a soulevé la dernière fois. Et il a envie de faire mieux.\n\nCe programme porte votre logo. C'est votre travail, toujours dans sa poche.\n\nC'est PT Board. Vous indiquez l'objectif et le niveau, le programme se crée, et vous l'ajustez comme vous voulez. Votre client n'installe rien.\n\nEssayez aujourd'hui avec un seul client, celui que vous avez peur de perdre :\nhttps://personaltrainerboard.com/landing.html?utm_source=palestre\n\nGratuit jusqu'à 3 clients. Sans carte bancaire, sans limite de durée.\n\nL'équipe PT Board\n\nP.-S. Vous avez déjà un nom en tête ? Commencez par lui.\n\nUne question ? Répondez à cet e-mail. Si vous ne voulez plus en recevoir, écrivez « stop ».",
    "ogg2": "Vous avez pensé à ce client ?",
    "testo2": "Bonjour {nome},\n\nLe client que vous risquez de perdre va encore s'entraîner cette semaine. Avec un programme sur son téléphone, ou de mémoire.\n\nVous pouvez en décider aujourd'hui, en commençant par un seul :\nhttps://personaltrainerboard.com/landing.html?utm_source=palestre\n\nCréez son programme, envoyez-lui le lien et regardez sa réaction. Si vous n'êtes pas convaincu, vous n'aurez rien dépensé.\n\nL'équipe PT Board\n\nUne question ? Répondez à cet e-mail. Si vous ne voulez plus en recevoir, écrivez « stop »."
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
