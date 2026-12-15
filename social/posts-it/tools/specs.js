// Contenuti dei caroselli e dei post singoli (dicembre 2026 – gennaio 2027).
// Ogni voce: slides = elenco di slide; k = tipo (cover, point, cols, shot).
var SPECS={
'c1-doppia-progressione':{slides:[
 {k:'cover',tag:'Programmazione',title:'Doppia progressione, <b>spiegata in 5 slide</b>.',sub:'Un modo semplice da spiegare al cliente per far salire ripetizioni e carichi, senza tabelle complicate.'},
 {k:'point',n:'1',title:'Scegli un <b>range</b>',text:'Per ogni esercizio fissi un intervallo di ripetizioni. Per esempio <b>8-12</b>.',box:'Range più bassi per la forza, più alti per tonificare e per gli esercizi di isolamento.'},
 {k:'point',n:'2',title:'Parti dal <b>basso</b>',text:'Scegli un carico con cui il cliente fa <b>8 ripetizioni</b> pulite, lasciandone <b>2-3 in riserva</b>.'},
 {k:'point',n:'3',title:'Aggiungi <b>ripetizioni</b>',text:'Seduta dopo seduta, <b>stesso carico</b>: una o due ripetizioni in più, finché la tecnica regge.'},
 {k:'point',n:'4',title:'Poi aumenta il <b>carico</b>',text:'Quando <b>tutte le serie</b> arrivano a 12, aumenti il carico e riparti da 8.',box:'Indicativo: +2,5 kg per la parte alta, +5 kg per le gambe.'},
 {k:'shot',title:'In PT Board il programma è <b>già scritto così</b>.',text:'Settimana per settimana, con le ripetizioni di riserva.',img:{src:'bilan.png',x:60,y:470,w:960,h:500,top:-1193},cta:1}
]},
'c2-blocchi':{slides:[
 {k:'cover',tag:'Organizzare la seduta',title:'Superset, circuito, EMOM, AMRAP, Hyrox, finisher: <b>6 blocchi</b> e quando usarli.',fs:92},
 {k:'point',n:'1',title:'<b>Superset</b>',text:'2 esercizi uno dopo l\'altro senza pausa, poi recupero.',box:'Fa risparmiare tempo e alza l\'intensità. Classico: spinta + tirata, o due muscoli opposti.'},
 {k:'point',n:'2',title:'<b>Circuito</b>',text:'Più stazioni in sequenza, per un certo numero di giri.',box:'Ideale per lavorare tutto il corpo con un ritmo costante.'},
 {k:'point',n:'3',title:'<b>EMOM</b> e <b>AMRAP</b>',list:[['EMOM · ogni minuto','A ogni minuto parte una stazione, il tempo che resta è recupero.'],['AMRAP · più giri possibili','In un tempo fisso, al proprio ritmo. Il cliente conta i giri e vede i progressi.']],mark:'⏱'},
 {k:'point',n:'4',title:'<b>Hyrox</b> e <b>finisher</b>',list:[['Hyrox','Stazioni in sequenza senza pause programmate. Si segna il tempo totale.'],['Finisher','Breve blocco finale ad alta intensità per chiudere la seduta (es. slitta, farmer\'s walk).']],mark:'🏁'},
 {k:'shot',title:'In PT Board crei un blocco <b>con un tocco</b>.',text:'Giri e recuperi compresi. Il cliente trova timer e spiegazione nel link.',img:{src:'editor.png',x:60,y:440,w:960,h:600,top:-60},cta:1}
]},
'c3-gennaio':{slides:[
 {k:'cover',tag:'Gennaio',title:'Gennaio sta arrivando: <b>4 cose da preparare adesso</b>.',sub:'A inizio anno arrivano tanti nuovi clienti. Meglio arrivarci pronti.'},
 {k:'point',n:'1',title:'Le <b>schede base</b>',text:'Prepara una scheda di partenza per gli obiettivi più frequenti: tonificare, massa, dimagrimento, salute.',box:'Poi la adatti a ogni cliente, senza ripartire da zero.'},
 {k:'point',n:'2',title:'Un <b>primo incontro</b> uguale per tutti',text:'Stesse domande, stesse misure, stessi test.',box:'Così puoi confrontare i risultati dopo qualche settimana, e il cliente vede da dove è partito.'},
 {k:'point',n:'3',title:'Quanti clienti <b>puoi seguire</b>',text:'Decidi prima quanti nuovi clienti puoi prendere e in quali fasce orarie.',box:'Meglio dire "da febbraio" che seguire male tutti.'},
 {k:'point',n:'4',title:'Come <b>consegni</b> la scheda',text:'Foto del foglio, PDF, link sul telefono? Scegli un modo chiaro e usalo con tutti.'},
 {k:'shot',title:'Con PT Board è <b>tutto in un posto</b>.',text:'Modelli di scheda, valutazione guidata, calendario, PDF col tuo logo e link per il cliente.',img:{phone:1,src:'s2.png',x:300,y:450,w:480,h:610,top:-60},cta:1}
]},
'c4-primo-incontro':{slides:[
 {k:'cover',tag:'Checklist',title:'Il primo incontro con un nuovo cliente: <b>la checklist</b>.',sub:'Salvala per il prossimo cliente che arriva a gennaio.'},
 {k:'point',n:'1',title:'<b>Anamnesi</b>',list:[['Patologie e farmaci',''],['Infortuni e dolori',''],['Attività attuale e lavoro','']],mark:'✓'},
 {k:'point',n:'2',title:'<b>Obiettivo</b> e tempo',list:[['Cosa vuole ottenere, in parole sue',''],['Quanti giorni a settimana',''],['Quanto dura una seduta','']],mark:'✓'},
 {k:'point',n:'3',title:'<b>Misure</b>',list:[['Peso e altezza',''],['Circonferenze',''],['Composizione corporea, se hai lo strumento','']],mark:'✓'},
 {k:'shot',title:'4 · <b>Test funzionali</b>',text:'Cammino 6 minuti, sit-to-stand, push-up, plank, handgrip.',img:{phone:1,src:'s1.png',x:300,y:420,w:480,h:820,top:-60}},
 {k:'point',n:'5',title:'<b>Privacy</b> e programma',list:[['Consenso al trattamento dei dati',''],['Spiega il programma delle prime settimane',''],['Fissa la data della prossima valutazione','']],mark:'✓'},
 {k:'shot',title:'PT Board ti guida <b>passo per passo</b>.',text:'E alla fine il cliente riceve un PDF col tuo logo.',img:{phone:1,src:'s2.png',x:300,y:420,w:480,h:640,top:-60},cta:1}
]},
'c5-rpe':{slides:[
 {k:'cover',tag:'Carichi',title:'RPE e ripetizioni di riserva: <b>come spiegarle al cliente</b>.'},
 {k:'point',n:'1',title:'Cosa vuol dire',text:'L\'RPE misura quanto è stata dura una serie, da 1 a 10. Più semplice ancora: <b>quante ripetizioni avresti potuto fare in più?</b>'},
 {k:'point',n:'2',title:'La <b>tabella</b>',rpe:[['RPE 10','nessuna in più'],['RPE 9','1 in riserva'],['RPE 8','2 in riserva'],['RPE 7','3 in riserva']]},
 {k:'point',n:'3',title:'La frase da <b>dire al cliente</b>',box:'<b>“Fermati quando ne avresti ancora 2 pulite.”</b><br><br>Chiara, facile da ricordare, e funziona anche senza sapere cos\'è l\'RPE.'},
 {k:'point',n:'4',title:'Perché <b>funziona</b>',text:'Il carico si adatta alla giornata: se il cliente ha dormito poco o è stanco, il carico scende da solo. Niente percentuali fisse da calcolare.'},
 {k:'shot',title:'In PT Board il carico è <b>scritto così</b>.',text:'Esempio: "lascia 3 ripetizioni di riserva (RPE 7)".',img:{src:'bilan.png',x:60,y:470,w:960,h:500,top:-1193},cta:1}
]},
's4-scarico':{slides:[
 {k:'cols',title:'La settimana di <b>scarico</b>: quando e come.',fs:72,top:450,cols:[['?','Quando','Ogni 4-6 settimane di lavoro, o prima se calano prestazioni, sonno o voglia.'],['−','Come','Meno serie, circa la metà. Carichi simili o un po\' più bassi.'],['↻','Perché','Si recupera la fatica accumulata e si riparte con il blocco successivo.']],note:'In PT Board la 4ª settimana del programma è già prevista come scarico (o come verifica con i test, per chi inizia).'}
]},
's5-split':{slides:[
 {k:'cols',title:'Full Body, Upper/Lower o PPL? <b>Dipende dai giorni.</b>',fs:68,top:450,cols:[['2-3','Full Body','Tutto il corpo in ogni seduta. Ideale per chi inizia o ha poco tempo.'],['4','Upper / Lower','Parte alta e parte bassa a giorni alterni. Più volume per muscolo.'],['5-6','Push / Pull / Legs','Spinta, tirata, gambe. Per chi si allena spesso e recupera bene.']],note:'Il numero in alto = giorni a settimana. Contano anche esperienza, recupero e tempo per seduta.'}
]},
's6-link':{slides:[
 {k:'shot',title:'Basta schede perse <b>nelle chat</b>.',fs:68,text:'Con PT Board il cliente apre la scheda da un link sul telefono: sempre aggiornata, con timer, carichi e note. Nessuna app da installare.',img:{phone:1,src:'share-it-emom.png',x:300,y:520,w:480,h:700,top:-90}}
]},
's7-modelli':{slides:[
 {k:'point',top:200,title:'Non riscrivere <b>la stessa scheda</b> ogni volta.',text:'In PT Board salvi una scheda come <b>modello</b> e la riusi per il prossimo cliente, adattandola.',list:[['Solo io','I tuoi modelli personali'],['I PT della mia palestra','Condivisi con i colleghi'],['Tutti i PT','Condivisi con la community di PT Board']],mark:'★'}
]},
// ── PALESTRE (Spazio Palestra) ── CTA: scrivere in DM (piano Palestra non ancora in vendita online)
'g1-palestra':{foot:'Scrivici in DM',slides:[
 {k:'cover',tag:'Per le palestre',title:'Una palestra, tanti PT: <b>un\'unica app</b> per clienti e schede.',fs:96,sub:'Come lavorano insieme i PT con lo Spazio Palestra di PT Board.'},
 {k:'point',n:'1',title:'Il <b>problema</b>',list:[['Ogni PT ha il suo Excel',''],['Il cliente cambia PT e la sua storia si perde',''],['Schede diverse per lo stesso obiettivo','']],mark:'✕'},
 {k:'point',n:'2',title:'<b>Clienti condivisi</b>',text:'Tutti i PT della palestra vedono e aggiornano gli stessi clienti: anamnesi, test, schede.',box:'Se un collega è in ferie, il cliente trova comunque la sua scheda aggiornata.'},
 {k:'point',n:'3',title:'<b>Modelli</b> ed <b>esercizi</b> in comune',list:[['Modelli di scheda della palestra','Uno li crea, tutti li usano'],['Libreria esercizi della palestra','Aggiungi le vostre macchine e i vostri esercizi']],mark:'★'},
 {k:'point',n:'4',title:'Entrare è <b>semplice</b>',text:'Il titolare invita i PT con un <b>codice</b> o un <b>link</b>. Ogni PT tiene anche il suo spazio personale, separato.',box:'Dallo spazio palestra al tuo spazio personale con un tocco.'},
 {k:'point',title:'Vuoi provarlo nella <b>tua palestra</b>?',text:'Scrivici in DM: attiviamo lo Spazio Palestra e ti aiutiamo a partire.',cta:{l:'Spazio Palestra',s:'Per titolari e PT',r:'Scrivici in DM'}}
]},
'g2-cambio-pt':{foot:'Scrivici in DM',slides:[
 {k:'cover',tag:'Per le palestre',title:'Il cliente cambia PT. <b>Cosa resta del suo percorso?</b>',sub:'Turni, ferie, un collega che va via: succede in ogni palestra.'},
 {k:'point',n:'1',title:'Senza un <b>sistema unico</b>',list:[['La scheda è sul telefono del vecchio PT',''],['I test iniziali non si trovano più',''],['Il nuovo PT riparte da zero','']],mark:'✕'},
 {k:'point',n:'2',title:'Con lo <b>Spazio Palestra</b>',list:[['Anamnesi, patologie e farmaci già compilati',''],['Test e valutazioni con la data',''],['Tutte le schede, anche le precedenti','']],mark:'✓'},
 {k:'point',n:'3',title:'Il cliente <b>se ne accorge</b>',text:'Non deve rispiegare tutto da capo. Si sente seguito dalla palestra, non solo da una persona.'},
 {k:'point',title:'Vuoi provarlo nella <b>tua palestra</b>?',text:'Scrivici in DM: attiviamo lo Spazio Palestra e ti aiutiamo a partire.',cta:{l:'Spazio Palestra',s:'Per titolari e PT',r:'Scrivici in DM'}}
]},
'g3-come-funziona':{foot:'Scrivici in DM',slides:[
 {k:'cols',title:'Spazio Palestra: <b>come funziona</b>.',fs:76,top:430,cols:[['1','Il titolare','Crea la palestra e invita i PT con un codice.'],['2','I PT','Lavorano sugli stessi clienti, modelli ed esercizi.'],['3','Il cliente','Riceve la scheda sul telefono con un link.']],note:'Ogni PT tiene anche il suo spazio personale, separato. Per attivarlo nella tua palestra, scrivici in DM.'}
]},
'g4-libreria':{foot:'Scrivici in DM',slides:[
 {k:'point',top:200,title:'Le macchine della <b>tua palestra</b>, nella libreria.',text:'Nello Spazio Palestra aggiungi i vostri esercizi e modifichi quelli della libreria. Tutti i PT li ritrovano quando creano una scheda.',list:[['Più di 300 esercizi di partenza','Corpo libero, pesi, macchine, cavi, cardio'],['Esercizi della palestra','Con il badge "Palestra"'],['Esercizi modificati','Con il badge "Modificato"']],mark:'✓'}
]},
// ── CASI CLINICI ── contenuto informativo per PT, sempre con il via libera del medico
'm1-ipertensione':{slides:[
 {k:'cover',tag:'Caso clinico',title:'Cliente con <b>ipertensione</b>: come impostare l\'allenamento.',sub:'Esempio: uomo, 52 anni, prende un betabloccante. Il medico ha dato il via libera.'},
 {k:'point',n:'1',title:'Il <b>respiro</b>',text:'Mai trattenere il fiato sotto sforzo: si <b>espira nella fase di spinta</b>.',box:'L\'apnea sotto carico fa salire molto la pressione. Attenzione anche alle tenute isometriche lunghe.'},
 {k:'point',n:'2',title:'L\'<b>intensità</b>',text:'Carichi moderati, ripetizioni medie, <b>nessuno sforzo massimale</b>.',box:'Lavoro aerobico e circuiti a bassa intensità sono ottimi alleati.'},
 {k:'point',n:'3',title:'Il <b>betabloccante</b>',text:'Tiene bassa la frequenza cardiaca: i battiti non dicono quanto sta faticando.',box:'Usa la <b>scala RPE</b> o il test del parlato: deve riuscire a parlare a frasi brevi.'},
 {k:'point',n:'4',title:'<b>Prima</b> e <b>dopo</b>',list:[['Misura la pressione prima e dopo la seduta',''],['Defaticamento graduale, niente stop di colpo',''],['Attenzione quando si rialza da terra','Può girare la testa']],mark:'✓'},
 {k:'point',title:'In PT Board le <b>precauzioni</b> sono nel programma.',text:'Segni ipertensione e farmaci nell\'anamnesi: il programma riporta le precauzioni da seguire.',box:'Contenuto informativo per professionisti. Con una patologia serve sempre il via libera del medico.',cta:1}
]},
'm2-diabete':{slides:[
 {k:'cover',tag:'Caso clinico',title:'Cliente con <b>diabete di tipo 2</b>: cosa sapere prima di allenarlo.',fs:96,sub:'Esempio: donna, 58 anni, prende un antidiabetico orale. Il medico ha dato il via libera.'},
 {k:'point',n:'1',title:'<b>Forza</b> e <b>aerobico</b>',text:'Servono entrambi, nella stessa settimana.',box:'Meglio non lasciare più di 2 giorni di fila senza attività.'},
 {k:'point',n:'2',title:'Quando <b>allenarsi</b>',text:'Mai a digiuno. Di solito <b>1-3 ore dopo un pasto</b>.',box:'Con insulina o alcuni antidiabetici orali c\'è il rischio di ipoglicemia: tieni sempre a portata di mano zuccheri semplici.'},
 {k:'point',n:'3',title:'I segnali dell\'<b>ipoglicemia</b>',list:[['Tremore e sudore freddo',''],['Fame improvvisa, debolezza',''],['Confusione, difficoltà a concentrarsi','']],mark:'!',box:'Stop alla seduta, zuccheri subito, e avvisa il medico se succede spesso.'},
 {k:'point',n:'4',title:'I <b>piedi</b>',text:'Scarpe comode e calze asciutte. Se c\'è neuropatia, controlla che non ci siano vesciche o ferite.'},
 {k:'point',title:'In PT Board le <b>precauzioni</b> sono nel programma.',text:'Segni diabete e farmaci nell\'anamnesi: il programma riporta le precauzioni da seguire.',box:'Contenuto informativo per professionisti. Con una patologia serve sempre il via libera del medico.',cta:1}
]},
'm3-schiena':{slides:[
 {k:'cover',tag:'Caso clinico',title:'Cliente con <b>ernia lombare</b>: come allenarlo in sicurezza.',sub:'Esempio: uomo, 41 anni, lavoro d\'ufficio. Diagnosi del medico, fase senza dolore acuto.'},
 {k:'point',n:'1',title:'Cosa <b>evitare</b>',list:[['Flessione della schiena sotto carico','Sit-up, stacchi a schiena tonda'],['Carichi pesanti sulla colonna','Squat pesante con bilanciere'],['Movimenti bruschi','']],mark:'✕'},
 {k:'point',n:'2',title:'Il <b>core</b> giusto',text:'Più <b>resistenza</b> che forza massima: tenute brevi e ripetute.',list:[['Bird dog',''],['Plank laterale',''],['Dead bug','']],mark:'✓'},
 {k:'point',n:'3',title:'Insegna la <b>cerniera d\'anca</b>',text:'Piegarsi dalle anche con la schiena neutra. Prima a corpo libero, poi con carichi leggeri.',box:'Serve in palestra e nella vita di tutti i giorni: raccogliere qualcosa da terra, sollevare una borsa.'},
 {k:'point',n:'4',title:'Quando <b>fermarsi</b>',list:[['Dolore che scende lungo la gamba',''],['Formicolii o intorpidimento',''],['Perdita di forza in una gamba','']],mark:'!',box:'Stop e invia il cliente dal medico.'},
 {k:'point',title:'In PT Board le <b>precauzioni</b> sono nel programma.',text:'Segni l\'ernia nell\'anamnesi: il programma riporta cosa evitare e cosa preferire.',box:'Contenuto informativo per professionisti. Lavora sempre in accordo con medico e fisioterapista.',cta:1}
]},
'm4-osteoporosi':{slides:[
 {k:'cover',tag:'Caso clinico',title:'Cliente con <b>osteoporosi</b>: forza sì, ma con le giuste attenzioni.',fs:96,sub:'Esempio: donna, 64 anni, in menopausa. Il medico ha dato il via libera.'},
 {k:'point',n:'1',title:'Il <b>carico</b> serve',text:'Le ossa rispondono al carico: <b>esercizi in piedi</b> e forza progressiva.',list:[['Camminata, step',''],['Squat e affondi assistiti',''],['Rematori e lavoro per la schiena','']],mark:'✓'},
 {k:'point',n:'2',title:'Cosa <b>evitare</b>',list:[['Flessione della schiena con carico','Crunch, sit-up, toccare le punte'],['Torsioni forzate del busto',''],['Salti, se non autorizzati','']],mark:'✕'},
 {k:'point',n:'3',title:'<b>Equilibrio</b>',text:'Una caduta è il rischio più grande. Lavora l\'equilibrio <b>ogni settimana</b>.',box:'Appoggio su una gamba, camminata tacco-punta, sempre vicino a un sostegno.'},
 {k:'point',n:'4',title:'La <b>postura</b>',text:'Rinforza i muscoli che tengono dritta la schiena. Aiuta nella vita di tutti i giorni.'},
 {k:'point',title:'In PT Board le <b>precauzioni</b> sono nel programma.',text:'Segni l\'osteoporosi nell\'anamnesi: il programma riporta cosa includere e cosa evitare.',box:'Contenuto informativo per professionisti. Con una patologia serve sempre il via libera del medico.',cta:1}
]},
'm5-artrosi':{slides:[
 {k:'cover',tag:'Caso clinico',title:'Cliente con <b>artrosi al ginocchio</b>: muoversi fa parte della cura.',fs:96,sub:'Esempio: uomo, 67 anni, ex calciatore amatoriale. Il medico ha dato il via libera.'},
 {k:'point',n:'1',title:'<b>Rinforzo</b> mirato',text:'Quadricipiti e glutei forti aiutano a scaricare il ginocchio.',list:[['Alzarsi dalla sedia (sit-to-stand)',''],['Step basso',''],['Ponte per i glutei','']],mark:'✓'},
 {k:'point',n:'2',title:'<b>Basso impatto</b>',text:'Per la parte aerobica: <b>cyclette, nuoto, camminata</b>.',box:'Meglio evitare corsa e salti finché il ginocchio non li tollera.'},
 {k:'point',n:'3',title:'La regola del <b>dolore</b>',text:'Un fastidio lieve durante l\'esercizio può andare bene.',box:'Se il <b>giorno dopo</b> il dolore è peggiorato o il ginocchio è gonfio, riduci carico o volume.'},
 {k:'point',n:'4',title:'<b>Riscaldamento</b> lungo',text:'10 minuti di mobilità e cyclette prima di caricare. Le articolazioni rigide hanno bisogno di più tempo.'},
 {k:'point',title:'In PT Board le <b>precauzioni</b> sono nel programma.',text:'Segni l\'artrosi nell\'anamnesi: il programma riporta cosa preferire ed evitare.',box:'Contenuto informativo per professionisti. Con una patologia serve sempre il via libera del medico.',cta:1}
]},
'm6-fermarsi':{slides:[
 {k:'point',top:170,title:'4 segnali per <b>fermare subito</b> la seduta.',list:[['Dolore o peso al petto',''],['Vertigini o sensazione di svenimento',''],['Fiato corto fuori misura per lo sforzo',''],['Battito irregolare o molto accelerato','']],mark:'!',box:'Stop, fai sedere il cliente e invitalo a sentire il medico. Se il dolore al petto è forte o non passa: <b>112</b>.'}
]}
};
if(typeof module!=='undefined')module.exports=SPECS;
