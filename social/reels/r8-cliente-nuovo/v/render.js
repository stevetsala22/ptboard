// node render.js scene seconds outdir
const {chromium}=require('playwright');const [sc,sec,out]=process.argv.slice(2);const n=Math.round(sec*30);
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1080,height:1920}});
await p.goto('file://'+__dirname+'/scene.html?s='+sc+(process.argv[5]?'&w='+process.argv[5]:''));await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(500);
require('fs').mkdirSync(out,{recursive:true});
for(let f=0;f<n;f++){await p.evaluate(([t,T])=>setT(t,T),[f/(n-1),f/30]);
 await p.screenshot({path:`${out}/${String(f).padStart(3,'0')}.png`,omitBackground:true});}
await b.close();})();
