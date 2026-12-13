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
]}
};
if(typeof module!=='undefined')module.exports=SPECS;
