window.firebase={initializeApp:function(){},firestore:Object.assign(function(){return {collection:function(){return {doc:function(){return {
 get:function(){var d=Date.now();return Promise.resolve({exists:true,data:function(){return {
  cliente:'Giulia',ptNome:'Marco',attivo:true,
  schedaAttuale:{programma:'Tonificazione',lingua:'it',formato:2,giorni:[{nome:'Giorno A',scheda:{i:0,nome:'Scheda gennaio',data:'',ts:d,attuale:true},esercizi:[
   {nome:'Goblet squat',muscoli:'Quadricipiti, Glutei',serie:3,reps:'10',carico:'18 kg',rec:'90s'},
   {nome:'Rematore con manubrio',muscoli:'Dorsali',serie:3,reps:'10',carico:'14 kg',rec:'90s',lato:true},
   {nome:'Hip thrust',muscoli:'Glutei',serie:3,reps:'12',carico:'40 kg',rec:'90s'},
   {nome:'Plank',muscoli:'Addome',serie:3,reps:'40s',rec:'45s'}]}]},
  log:[{ts:d-6*864e5,giorno:'Giorno A',esercizi:[{nome:'Goblet squat',sets:[{reps:10,kg:16},{reps:10,kg:16},{reps:10,kg:16}]},{nome:'Rematore con manubrio',sets:[{reps:10,kg:12},{reps:10,kg:12},{reps:9,kg:12}]},{nome:'Hip thrust',sets:[{reps:12,kg:35},{reps:12,kg:35},{reps:12,kg:35}]}]}]
 };}});},
 update:function(){return Promise.resolve();},set:function(){return Promise.resolve();}};}};}};},{FieldValue:{arrayUnion:function(x){return x;},serverTimestamp:function(){return null;}}})};
