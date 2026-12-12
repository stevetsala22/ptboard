const {chromium}=require('playwright');const fs=require('fs');
const OUT=process.argv[2]||'.';const LG=process.argv[3]||'fr';const NAV=process.argv[4]||'fr-FR';
const ex=(nome,muscoli,serie,reps,rec,extra)=>Object.assign({nome,muscoli,serie,reps,rec,carico:'',nota:''},extra||{});
const blk={id:'b1',label:'B',tipo:'emom',giri:1,recEx:0,recGiri:0,durata:12};
const sa={programma:'Full Body — Tonifier',formato:2,lingua:LG==='none'?undefined:LG,giorni:[{nome:'Full Body',scheda:{i:0,nome:'Full Body — Tonifier',data:'09/12/2026',ts:Date.now(),attuale:true},
 riscaldamento:{testo:'Vélo facile 5 min',min:8},esercizi:[
 ex('Squat à la Smith machine','Quadriceps, Fessiers',3,'12','90s',{carico:'40 kg'}),
 ex('Rowing barre','Dorsaux, Biceps',3,'12','90s',{tipoSerie:'piramide',schemaRip:'12-10-8'}),
 ex('Goblet squat','Quadriceps, Fessiers',1,'12','',{blocco:blk}),
 ex('Ski erg','Corps entier',1,'12 cal','',{blocco:blk}),
 ex('Gainage','Sangle abdominale',1,'40s','',{blocco:blk}),
]}]};
if(LG==='none')delete sa.lingua;
const store={'sharedClients/demo-x':{ownerUid:'demoUid',cliente:'Chloé Durand',ptNome:'Mathieu Blanc',attivo:true,schedaAttuale:sa,log:[],createdAt:1,updatedAt:1}};
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:430,height:932},deviceScaleFactor:2,locale:NAV});
await ctx.addInitScript(s=>{window.__DEMO_STORE=s;},store);
const fake=fs.readFileSync(__dirname+'/fakefb.js','utf8');
await ctx.route(/gstatic\.com\/firebasejs/,r=>r.fulfill({contentType:'text/javascript',body:''}));
await ctx.route(/gstatic\.com\/firebasejs\/.*app-compat/,r=>r.fulfill({contentType:'text/javascript',body:fake}));
const p=await ctx.newPage();p.on('pageerror',e=>console.log('ERR',e.message));
await p.goto('http://localhost:8765/share.html?id=demo-x');await p.waitForTimeout(2500);
await p.screenshot({path:OUT+'/share-'+LG+'-top.png'});
const go=p.locator('.bt-go').first();await go.click();await p.waitForTimeout(17500);
await p.evaluate(()=>{const b=document.querySelector('.blk-banner');window.scrollTo(0,b.getBoundingClientRect().top+window.scrollY-150);});await p.waitForTimeout(400);
await p.screenshot({path:OUT+'/share-'+LG+'-emom.png'});
console.log((await p.locator('body').innerText()).replace(/\n+/g,' | ').slice(0,1600));await b.close();})();
