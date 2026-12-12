// Uso: node it-mkseed.js <dir-it> <dir-palestra>  (legge <dir-it>/seed.js: aggiunge la scheda manuale a Luca Ferrari e crea lo Spazio Palestra demo in <dir-palestra>)
const fs=require('fs');const base=require(process.argv[2]+'/seed.js');
const S=JSON.parse(JSON.stringify(base));
const ex=(eId,serie,reps,rec,o)=>Object.assign({eId,serie,reps,rec,peso:'',note:'',sezione:'Upper'},o||{});
const scheda={codice:'SCH-M01',nome:'Upper — Ipertrofia',data:'10/12/2026',split:'Upper / Lower',
 esercizi:[
  ex('E20',4,'12',120,{tipoSerie:'piramide',schemaRip:'12-10-8-6',peso:'60 kg'}),
  ex('E28',4,'8',90,{peso:'55 kg',nota:'Schiena neutra, tira al bacino'}),
  ex('E67',3,'10',0,{blocco:'s1',peso:'22 kg'}),
  ex('E24',3,'10',0,{blocco:'s1',peso:'50 kg'}),
  ex('E30',3,'12',60,{tipoSerie:'drop',peso:'8 kg'}),
  ex('E35',3,'21',60,{tipoSerie:'v21',peso:'20 kg'}),
  ex('E39',3,'12',60,{tipoSerie:'restpause',nota:'Gomiti fermi'})],
 blocchi:{s1:{tipo:'superset',giri:3,recEx:0,recGiri:90}},
 regole:'Ultima serie a 1-2 ripetizioni dal cedimento\nAnnota i carichi a ogni seduta',
 progressione:'Quando chiudi tutte le serie al massimo delle ripetizioni, aumenta il carico di 2,5 kg',
 parti:{Upper:{risc:{testo:'Vogatore 5 min + mobilità spalle',min:8}}},
 config:{equip:'gym',manuale:true}};
const main=S['users/demoUid/appdata/main'];const luca=main.patients.find(p=>p.id==='P002');luca.schede=[scheda];luca.livello='intermedio';
fs.writeFileSync(process.argv[2]+'/seed.js','module.exports='+JSON.stringify(S)+';');
// palestra
const G=JSON.parse(JSON.stringify(S));const u=G['users/demoUid'];
Object.assign(u,{spaces:['pt','gym'],gymId:'gymDemo',gymRole:'owner',lastSpace:'gym',gyms:[{id:'gymDemo',nome:'Palestra Aurora',ruolo:'owner'}]});
G['gyms/gymDemo']={gymId:'gymDemo',nome:'Palestra Aurora',ownerUid:'demoUid',members:['demoUid','t2','t3'],memberRoles:{demoUid:'owner',t2:'trainer',t3:'trainer'},
 memberInfo:{demoUid:{nome:'Marco Bianchi',email:'marco.demo@example.com'},t2:{nome:'Laura Neri',email:'laura.demo@example.com'},t3:{nome:'Paolo Gallo',email:'paolo.demo@example.com'}},
 activeInvites:[],active:true,plan:'gym',logo:fs.readFileSync(__dirname+'/pa.b64','utf8')};
main.patients.forEach((p,i)=>{const c=JSON.parse(JSON.stringify(p));delete c.schede;c.createdByUid=['demoUid','t2','t3'][i%3];G['gyms/gymDemo/clients/'+p.id]=c;
 if(p.id==='P002')G['gyms/gymDemo/clients/P002/schede/s1']=Object.assign({},scheda,{createdByUid:'t2'});});
const extra=[['Martina','Costa','F','Tonificare'],['Federico','Gatti','M','Forza'],['Alessia','Fontana','F','Perdere peso'],['Matteo','Leone','M','Aumentare massa']];
extra.forEach((e,i)=>{const c=JSON.parse(JSON.stringify(main.patients[0]));Object.assign(c,{id:'G'+i,nome:e[0],cognome:e[1],sesso:e[2],obiettivo:e[3],obiettivi:[e[3]],createdByUid:['t2','t3','demoUid','t2'][i]});delete c.schede;G['gyms/gymDemo/clients/G'+i]=c;});
delete G['users/demoUid/appdata/main'];
fs.writeFileSync(process.argv[3]+'/seed.js','module.exports='+JSON.stringify(G)+';');
