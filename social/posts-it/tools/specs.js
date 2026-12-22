// Contenuti dei caroselli e dei post singoli (dicembre 2026 – gennaio 2027).
// Ogni voce: slides = elenco di slide; k = tipo (cover, point, cols, shot).
var SPECS={
'c1-doppia-progressione':{light:1,slides:[
 {k:'cover',tag:'Programmazione',title:'Doppia progressione, <b>spiegata in 5 slide</b>.',sub:'Un modo semplice da spiegare al cliente per far salire ripetizioni e carichi, senza tabelle complicate.'},
 {k:'point',n:'1',title:'Scegli un <b>range</b>',text:'Per ogni esercizio fissi un intervallo di ripetizioni. Per esempio <b>8-12</b>.',box:'Range più bassi per la forza, più alti per tonificare e per gli esercizi di isolamento.'},
 {k:'point',n:'2',title:'Parti dal <b>basso</b>',text:'Scegli un carico con cui il cliente fa <b>8 ripetizioni</b> pulite, lasciandone <b>2-3 in riserva</b>.'},
 {k:'point',n:'3',title:'Prima <b>ripetizioni</b>, poi <b>carico</b>',list:[['Stesso carico, 1-2 ripetizioni in più','Seduta dopo seduta, finché la tecnica regge'],['Tutte le serie arrivano a 12?','Aumenti il carico e riparti da 8']],mark:'✓',box:'Indicativo: +2,5 kg per la parte alta, +5 kg per le gambe.'},
 {k:'shot',title:'In PT Board il programma è <b>già scritto così</b>.',text:'Settimana per settimana, con le ripetizioni di riserva.',img:{src:'bilan.png',x:60,y:470,w:960,h:500,top:-1193},cta:1}
]},
'c2-blocchi':{light:1,slides:[
 {k:'cover',tag:'Organizzare la seduta',title:'Superset, circuito, EMOM, AMRAP, Hyrox, finisher: <b>6 blocchi</b> e quando usarli.',fs:92},
 {k:'point',n:'1',title:'<b>Superset</b> e <b>circuito</b>',list:[['Superset','2 esercizi senza pausa, poi recupero. Classico: spinta + tirata'],['Circuito','Più stazioni in sequenza, per un certo numero di giri. Tutto il corpo, ritmo costante']],mark:'↻'},
 {k:'point',n:'2',title:'<b>EMOM</b> e <b>AMRAP</b>',list:[['EMOM · ogni minuto','A ogni minuto parte una stazione, il tempo che resta è recupero.'],['AMRAP · più giri possibili','In un tempo fisso, al proprio ritmo. Il cliente conta i giri e vede i progressi.']],mark:'⏱'},
 {k:'point',n:'3',title:'<b>Hyrox</b> e <b>finisher</b>',list:[['Hyrox','Stazioni in sequenza senza pause programmate. Si segna il tempo totale.'],['Finisher','Breve blocco finale ad alta intensità per chiudere la seduta (es. slitta, farmer\'s walk).']],mark:'🏁'},
 {k:'shot',title:'In PT Board crei un blocco <b>con un tocco</b>.',text:'Giri e recuperi compresi. Il cliente trova timer e spiegazione nel link.',img:{src:'editor.png',x:60,y:440,w:960,h:600,top:-60},cta:1}
]},
'c3-gennaio':{light:1,slides:[
 {k:'cover',tag:'Gennaio',title:'Gennaio sta arrivando: <b>4 cose da preparare adesso</b>.',sub:'A inizio anno arrivano tanti nuovi clienti. Meglio arrivarci pronti.'},
 {k:'point',n:'1',title:'Le <b>schede base</b>',text:'Prepara una scheda di partenza per gli obiettivi più frequenti: tonificare, massa, dimagrimento, salute.',box:'Poi la adatti a ogni cliente, senza ripartire da zero.'},
 {k:'point',n:'2',title:'Un <b>primo incontro</b> uguale per tutti',text:'Stesse domande, stesse misure, stessi test.',box:'Così puoi confrontare i risultati dopo qualche settimana, e il cliente vede da dove è partito.'},
 {k:'point',n:'3',title:'<b>Quanti</b> clienti e <b>come</b> consegni',list:[['Quanti nuovi clienti puoi seguire','E in quali fasce orarie. Meglio dire "da febbraio" che seguire male tutti'],['Come consegni la scheda','Foto, PDF, link sul telefono? Scegli un modo chiaro e usalo con tutti']],mark:'✓'},
 {k:'shot',title:'Con PT Board è <b>tutto in un posto</b>.',text:'Modelli di scheda, valutazione guidata, calendario, PDF col tuo logo e link per il cliente.',img:{phone:1,src:'s2.png',x:300,y:450,w:480,h:610,top:-60},cta:1}
]},
'c4-primo-incontro':{light:1,slides:[
 {k:'cover',tag:'Checklist',title:'Il primo incontro con un nuovo cliente: <b>la checklist</b>.',sub:'Salvala per il prossimo cliente che arriva a gennaio.'},
 {k:'point',n:'1',title:'<b>Anamnesi</b> e <b>obiettivo</b>',list:[['Patologie, farmaci, infortuni',''],['Attività attuale e lavoro',''],['Cosa vuole ottenere, in parole sue',''],['Quanti giorni a settimana e quanto dura la seduta','']],mark:'✓'},
 {k:'point',n:'2',title:'<b>Misure</b> e <b>privacy</b>',list:[['Peso, altezza, circonferenze',''],['Composizione corporea, se hai lo strumento',''],['Consenso al trattamento dei dati',''],['Data della prossima valutazione','']],mark:'✓'},
 {k:'shot',title:'3 · <b>Test funzionali</b>',text:'Cammino 6 minuti, sit-to-stand, push-up, plank, handgrip.',img:{phone:1,src:'s1.png',x:300,y:420,w:480,h:820,top:-60}},
 {k:'shot',title:'PT Board ti guida <b>passo per passo</b>.',text:'E alla fine il cliente riceve un PDF col tuo logo e il programma delle prime settimane.',img:{phone:1,src:'s2.png',x:300,y:420,w:480,h:640,top:-60},cta:1}
]},
'c5-rpe':{light:1,slides:[
 {k:'cover',tag:'Carichi',title:'RPE e ripetizioni di riserva: <b>come spiegarle al cliente</b>.'},
 {k:'point',n:'1',title:'Cosa vuol dire',text:'L\'RPE misura quanto è stata dura una serie, da 1 a 10. Più semplice ancora: <b>quante ripetizioni avresti potuto fare in più?</b>'},
 {k:'point',n:'2',title:'La <b>tabella</b>',rpe:[['RPE 10','nessuna in più'],['RPE 9','1 in riserva'],['RPE 8','2 in riserva'],['RPE 7','3 in riserva']]},
 {k:'point',n:'3',title:'La frase da <b>dire al cliente</b>',box:'<b>“Fermati quando ne avresti ancora 2 pulite.”</b>',text:'Funziona anche senza sapere cos\'è l\'RPE. E il carico si adatta alla giornata: se il cliente è stanco, scende da solo.'},
 {k:'shot',title:'In PT Board il carico è <b>scritto così</b>.',text:'Esempio: "lascia 3 ripetizioni di riserva (RPE 7)".',img:{src:'bilan.png',x:60,y:470,w:960,h:500,top:-1193},cta:1}
]},
's4-scarico':{light:1,slides:[
 {k:'cols',title:'La settimana di <b>scarico</b>: quando e come.',fs:72,top:450,cols:[['?','Quando','Ogni 4-6 settimane di lavoro, o prima se calano prestazioni, sonno o voglia.'],['−','Come','Meno serie, circa la metà. Carichi simili o un po\' più bassi.'],['↻','Perché','Si recupera la fatica accumulata e si riparte con il blocco successivo.']],note:'In PT Board la 4ª settimana del programma è già prevista come scarico (o come verifica con i test, per chi inizia).'}
]},
's5-split':{light:1,slides:[
 {k:'cols',title:'Full Body, Upper/Lower o PPL? <b>Dipende dai giorni.</b>',fs:68,top:450,cols:[['2-3','Full Body','Tutto il corpo in ogni seduta. Ideale per chi inizia o ha poco tempo.'],['4','Upper / Lower','Parte alta e parte bassa a giorni alterni. Più volume per muscolo.'],['5-6','Push / Pull / Legs','Spinta, tirata, gambe. Per chi si allena spesso e recupera bene.']],note:'Il numero in alto = giorni a settimana. Contano anche esperienza, recupero e tempo per seduta.'}
]},
's6-link':{light:1,slides:[
 {k:'shot',title:'Basta schede perse <b>nelle chat</b>.',fs:68,text:'Con PT Board il cliente apre la scheda da un link sul telefono: sempre aggiornata, con timer, carichi e note. Nessuna app da installare.',img:{phone:1,src:'share-it-emom.png',x:300,y:520,w:480,h:700,top:-90}}
]},
's7-modelli':{light:1,slides:[
 {k:'point',top:200,title:'Non riscrivere <b>la stessa scheda</b> ogni volta.',text:'In PT Board salvi una scheda come <b>modello</b> e la riusi per il prossimo cliente, adattandola.',list:[['Solo io','I tuoi modelli personali'],['I PT della mia palestra','Condivisi con i colleghi'],['Tutti i PT','Condivisi con la community di PT Board']],mark:'★'}
]},
// ── GUIDA ── installare l'app (PWA) su telefono e computer
'i1-installa':{light:1,slides:[
 {k:'cover',tag:'Guida rapida',title:'PT Board come <b>un\'app vera</b>, su telefono e computer.',fs:90,sub:'Niente store, niente download: si installa dal browser in 3 tocchi. Ecco come.'},
 {k:'point',n:'1',title:'Su <b>iPhone</b> e iPad',text:'Apri <b>personaltrainerboard.com</b> con <b>Safari</b> e accedi.',list:[['Tocca Condividi','Il quadrato con la freccia in su (a volte dentro il menu ···)'],['Scegli "Aggiungi alla schermata Home"','Scorri il menu se non lo vedi subito'],['Tocca "Aggiungi"','L\'icona PT Board compare sulla Home']],mark:'→'},
 {k:'point',n:'2',title:'Su <b>Android</b>',text:'Apri <b>personaltrainerboard.com</b> con <b>Chrome</b> e accedi.',list:[['Tocca il menu ⋮','In alto a destra'],['Scegli "Installa app"','Oppure "Aggiungi a schermata Home"'],['Conferma con "Installa"','L\'app compare tra le tue app']],mark:'→'},
 {k:'point',n:'3',title:'Su <b>computer</b>',text:'Apri <b>personaltrainerboard.com</b> e accedi.',list:[['Chrome','Icona "Installa" a destra nella barra degli indirizzi'],['Edge','Menu ··· → App → "Installa questo sito come app"'],['Mac con Safari','Menu File → "Aggiungi al Dock"']],mark:'→',box:'PT Board si apre nella sua finestra, come un programma. I dati sono sempre gli stessi su telefono e computer.'}
]},
// ── PALESTRE (Spazio Palestra) ── sfondo chiaro, max 5 slide. CTA: DM (piano Palestra non ancora in vendita online)
'g1-palestra':{light:1,foot:'Scrivici in DM',slides:[
 {k:'cover',tag:'Per le palestre',title:'Una palestra, tanti PT: <b>un\'unica app</b> per clienti e schede.',fs:96,sub:'Come lavorano insieme i PT con lo Spazio Palestra di PT Board.'},
 {k:'point',n:'1',title:'Il <b>problema</b>',list:[['Ogni PT ha il suo Excel',''],['Il cliente cambia PT e la sua storia si perde',''],['Schede diverse per lo stesso obiettivo','']],mark:'✕'},
 {k:'point',n:'2',title:'<b>Clienti condivisi</b>',text:'Tutti i PT della palestra vedono e aggiornano gli stessi clienti: anamnesi, test, schede.',box:'Se un collega è in ferie, il cliente trova comunque la sua scheda aggiornata.'},
 {k:'point',n:'3',title:'Tutto <b>in comune</b>',list:[['Modelli di scheda della palestra','Uno li crea, tutti li usano'],['Libreria esercizi della palestra','Le vostre macchine e i vostri esercizi'],['Inviti con un codice o un link','Ogni PT tiene anche il suo spazio personale']],mark:'★'},
 {k:'point',title:'Vuoi provarlo nella <b>tua palestra</b>?',text:'Scrivici in DM: attiviamo lo Spazio Palestra e ti aiutiamo a partire.',cta:{l:'Spazio Palestra',s:'Per titolari e PT',r:'Scrivici in DM'}}
]},
'g2-cambio-pt':{light:1,foot:'Scrivici in DM',slides:[
 {k:'cover',tag:'Per le palestre',title:'Il cliente cambia PT. <b>Cosa resta del suo percorso?</b>',sub:'Turni, ferie, un collega che va via: succede in ogni palestra.'},
 {k:'point',n:'1',title:'Senza un <b>sistema unico</b>',list:[['La scheda è sul telefono del vecchio PT',''],['I test iniziali non si trovano più',''],['Il nuovo PT riparte da zero','']],mark:'✕'},
 {k:'point',n:'2',title:'Con lo <b>Spazio Palestra</b>',list:[['Anamnesi, patologie e farmaci già compilati',''],['Test e valutazioni con la data',''],['Tutte le schede, anche le precedenti','']],mark:'✓'},
 {k:'point',n:'3',title:'Il cliente <b>se ne accorge</b>',text:'Non deve rispiegare tutto da capo. Si sente seguito dalla palestra, non solo da una persona.'},
 {k:'point',title:'Vuoi provarlo nella <b>tua palestra</b>?',text:'Scrivici in DM: attiviamo lo Spazio Palestra e ti aiutiamo a partire.',cta:{l:'Spazio Palestra',s:'Per titolari e PT',r:'Scrivici in DM'}}
]},
'g3-come-funziona':{light:1,foot:'Scrivici in DM',slides:[
 {k:'cols',title:'Spazio Palestra: <b>come funziona</b>.',fs:76,top:430,cols:[['1','Il titolare','Crea la palestra e invita i PT con un codice.'],['2','I PT','Lavorano sugli stessi clienti, modelli ed esercizi.'],['3','Il cliente','Riceve la scheda sul telefono con un link.']],note:'Ogni PT tiene anche il suo spazio personale, separato. Per attivarlo nella tua palestra, scrivici in DM.'}
]},
'g4-libreria':{light:1,foot:'Scrivici in DM',slides:[
 {k:'point',top:200,title:'Le macchine della <b>tua palestra</b>, nella libreria.',text:'Nello Spazio Palestra aggiungi i vostri esercizi e modifichi quelli della libreria. Tutti i PT li ritrovano quando creano una scheda.',list:[['Più di 300 esercizi di partenza','Corpo libero, pesi, macchine, cavi, cardio'],['Esercizi della palestra','Con il badge "Palestra"'],['Esercizi modificati','Con il badge "Modificato"']],mark:'✓'}
]},
// ── CASI CLINICI ── sfondo chiaro, max 5 slide. Contenuto informativo per PT, sempre con il via libera del medico
'm1-ipertensione':{light:1,slides:[
 {k:'cover',tag:'Caso clinico',title:'Cliente con <b>ipertensione</b>: come impostare l\'allenamento.',sub:'Esempio: uomo, 52 anni, prende un betabloccante. Il medico ha dato il via libera.'},
 {k:'point',n:'1',title:'Respiro e <b>intensità</b>',list:[['Mai trattenere il fiato sotto sforzo','Si espira nella fase di spinta'],['Carichi moderati, nessuno sforzo massimale',''],['Attenzione alle tenute isometriche lunghe','']],mark:'✓'},
 {k:'point',n:'2',title:'Il <b>betabloccante</b>',text:'Tiene bassa la frequenza cardiaca: i battiti non dicono quanto sta faticando.',box:'Usa la <b>scala RPE</b> o il test del parlato: deve riuscire a parlare a frasi brevi.'},
 {k:'point',n:'3',title:'<b>Prima</b> e <b>dopo</b>',list:[['Misura la pressione prima e dopo la seduta',''],['Defaticamento graduale, niente stop di colpo',''],['Attenzione quando si rialza da terra','Può girare la testa']],mark:'✓'},
 {k:'point',title:'In PT Board le <b>precauzioni</b> sono nel programma.',text:'Segni ipertensione e farmaci nell\'anamnesi: il programma riporta le precauzioni da seguire.',box:'Contenuto informativo per professionisti. Con una patologia serve sempre il via libera del medico.',cta:1}
]},
'm2-diabete':{light:1,slides:[
 {k:'cover',tag:'Caso clinico',title:'Cliente con <b>diabete di tipo 2</b>: cosa sapere prima di allenarlo.',fs:96,sub:'Esempio: donna, 58 anni, prende un antidiabetico orale. Il medico ha dato il via libera.'},
 {k:'point',n:'1',title:'Cosa e <b>quando</b>',list:[['Forza e aerobico, nella stessa settimana','Non più di 2 giorni di fila senza attività'],['Mai a digiuno','Di solito 1-3 ore dopo un pasto'],['Zuccheri semplici sempre a portata di mano','Con insulina o alcuni antidiabetici orali']],mark:'✓'},
 {k:'point',n:'2',title:'I segnali dell\'<b>ipoglicemia</b>',list:[['Tremore e sudore freddo',''],['Fame improvvisa, debolezza',''],['Confusione, difficoltà a concentrarsi','']],mark:'!',box:'Stop alla seduta, zuccheri subito, e avvisa il medico se succede spesso.'},
 {k:'point',n:'3',title:'I <b>piedi</b>',text:'Scarpe comode e calze asciutte. Se c\'è neuropatia, controlla che non ci siano vesciche o ferite.'},
 {k:'point',title:'In PT Board le <b>precauzioni</b> sono nel programma.',text:'Segni diabete e farmaci nell\'anamnesi: il programma riporta le precauzioni da seguire.',box:'Contenuto informativo per professionisti. Con una patologia serve sempre il via libera del medico.',cta:1}
]},
'm3-schiena':{light:1,slides:[
 {k:'cover',tag:'Caso clinico',title:'Cliente con <b>ernia lombare</b>: come allenarlo in sicurezza.',sub:'Esempio: uomo, 41 anni, lavoro d\'ufficio. Diagnosi del medico, fase senza dolore acuto.'},
 {k:'point',n:'1',title:'Cosa <b>evitare</b>',list:[['Flessione della schiena sotto carico','Sit-up, stacchi a schiena tonda'],['Carichi pesanti sulla colonna','Squat pesante con bilanciere'],['Movimenti bruschi','']],mark:'✕'},
 {k:'point',n:'2',title:'Cosa <b>preferire</b>',list:[['Core di resistenza','Bird dog, plank laterale, dead bug'],['Cerniera d\'anca','Piegarsi dalle anche con la schiena neutra, prima a corpo libero'],['Carichi leggeri e progressivi','']],mark:'✓'},
 {k:'point',n:'3',title:'Quando <b>fermarsi</b>',list:[['Dolore che scende lungo la gamba',''],['Formicolii o intorpidimento',''],['Perdita di forza in una gamba','']],mark:'!',box:'Stop e invia il cliente dal medico.'},
 {k:'point',title:'In PT Board le <b>precauzioni</b> sono nel programma.',text:'Segni l\'ernia nell\'anamnesi: il programma riporta le precauzioni da seguire.',box:'Contenuto informativo per professionisti. Lavora sempre in accordo con medico e fisioterapista.',cta:1}
]},
'm4-osteoporosi':{light:1,slides:[
 {k:'cover',tag:'Caso clinico',title:'Cliente con <b>osteoporosi</b>: forza sì, ma con le giuste attenzioni.',fs:96,sub:'Esempio: donna, 64 anni, in menopausa. Il medico ha dato il via libera.'},
 {k:'point',n:'1',title:'Il <b>carico</b> serve',text:'Le ossa rispondono al carico: <b>esercizi in piedi</b> e forza progressiva.',list:[['Camminata, step',''],['Squat e affondi assistiti',''],['Rematori e lavoro per la schiena','']],mark:'✓'},
 {k:'point',n:'2',title:'Cosa <b>evitare</b>',list:[['Flessione della schiena con carico','Crunch, sit-up, toccare le punte'],['Torsioni forzate del busto',''],['Salti, se non autorizzati','']],mark:'✕'},
 {k:'point',n:'3',title:'<b>Equilibrio</b> e postura',text:'Una caduta è il rischio più grande: lavora l\'equilibrio <b>ogni settimana</b>.',box:'Appoggio su una gamba, camminata tacco-punta, sempre vicino a un sostegno. E rinforza i muscoli che tengono dritta la schiena.'},
 {k:'point',title:'In PT Board le <b>precauzioni</b> sono nel programma.',text:'Segni l\'osteoporosi nell\'anamnesi: il programma riporta le precauzioni da seguire.',box:'Contenuto informativo per professionisti. Con una patologia serve sempre il via libera del medico.',cta:1}
]},
'm5-artrosi':{light:1,slides:[
 {k:'cover',tag:'Caso clinico',title:'Cliente con <b>artrosi al ginocchio</b>: muoversi fa parte della cura.',fs:96,sub:'Esempio: uomo, 67 anni, ex calciatore amatoriale. Il medico ha dato il via libera.'},
 {k:'point',n:'1',title:'<b>Rinforzo</b> mirato',text:'Quadricipiti e glutei forti aiutano a scaricare il ginocchio.',list:[['Alzarsi dalla sedia (sit-to-stand)',''],['Step basso',''],['Ponte per i glutei','']],mark:'✓'},
 {k:'point',n:'2',title:'<b>Basso impatto</b>',list:[['Cyclette, nuoto, camminata','Per la parte aerobica'],['Niente corsa e salti','Finché il ginocchio non li tollera'],['Riscaldamento lungo','10 minuti di mobilità e cyclette prima di caricare']],mark:'✓'},
 {k:'point',n:'3',title:'La regola del <b>dolore</b>',text:'Un fastidio lieve durante l\'esercizio può andare bene.',box:'Se il <b>giorno dopo</b> il dolore è peggiorato o il ginocchio è gonfio, riduci carico o volume.'},
 {k:'point',title:'In PT Board le <b>precauzioni</b> sono nel programma.',text:'Segni l\'artrosi nell\'anamnesi: il programma riporta le precauzioni da seguire.',box:'Contenuto informativo per professionisti. Con una patologia serve sempre il via libera del medico.',cta:1}
]},
'm6-fermarsi':{light:1,slides:[
 {k:'point',top:170,title:'4 segnali per <b>fermare subito</b> la seduta.',list:[['Dolore o peso al petto',''],['Vertigini o sensazione di svenimento',''],['Fiato corto fuori misura per lo sforzo',''],['Battito irregolare o molto accelerato','']],mark:'!',box:'Stop, fai sedere il cliente e invitalo a sentire il medico. Se il dolore al petto è forte o non passa: <b>112</b>.'}
]}
};
if(typeof module!=='undefined')module.exports=SPECS;
