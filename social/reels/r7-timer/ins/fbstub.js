window.firebase={initializeApp:function(){},firestore:Object.assign(function(){return {collection:function(){return {doc:function(){return {
 get:function(){var d=Date.now();return Promise.resolve({exists:true,data:function(){return {
  cliente:'Giulia',ptNome:'Marco',attivo:true,
  schedaAttuale:{programma:'Condizionamento',lingua:'it',formato:2,giorni:[{nome:'Giorno A',scheda:{i:0,nome:'Scheda gennaio',data:'',ts:d,attuale:true},esercizi:[
   {nome:'Kettlebell swing',muscoli:'Glutei, Femorali',serie:1,reps:'15',carico:'16 kg',rec:'',blocco:{id:'b1',label:'A',tipo:'emom',giri:1,durata:12}},
   {nome:'Thruster con manubri',muscoli:'Gambe, Spalle',serie:1,reps:'10',carico:'8 kg',rec:'',blocco:{id:'b1',label:'A',tipo:'emom',giri:1,durata:12}},
   {nome:'Push-up',muscoli:'Petto, Tricipiti',serie:1,reps:'12',rec:'',blocco:{id:'b1',label:'A',tipo:'emom',giri:1,durata:12}}]}]},
  log:[],_old:[{ts:d-6*864e5,giorno:'Giorno A',esercizi:[{nome:'Goblet squat',sets:[{reps:10,kg:16},{reps:10,kg:16},{reps:10,kg:16}]},{nome:'Rematore con manubrio',sets:[{reps:10,kg:12},{reps:10,kg:12},{reps:9,kg:12}]},{nome:'Hip thrust',sets:[{reps:12,kg:35},{reps:12,kg:35},{reps:12,kg:35}]}]}]
 };}});},
 update:function(){return Promise.resolve();},set:function(){return Promise.resolve();}};}};}};},{FieldValue:{arrayUnion:function(x){return x;},serverTimestamp:function(){return null;}}})};
