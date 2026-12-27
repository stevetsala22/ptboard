const {chromium}=require('playwright');const fs=require('fs');
const sc=JSON.parse(fs.readFileSync(__dirname+'/scenes.json'));
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1080,height:1920}});
for(const s of sc){const dir=`${__dirname}/fr/${s.k}`;fs.mkdirSync(dir,{recursive:true});
 await p.goto(`file://${__dirname}/scene.html?k=${s.k}&n=${s.n}`);await p.waitForLoadState('load');await p.evaluate(()=>document.fonts.ready);
 await p.evaluate(()=>Promise.all([...document.images].map(i=>i.decode())));
 await p.evaluate(()=>document.getAnimations().forEach(a=>a.pause()));
 const N=Math.ceil(s.d*30)+2;
 for(let i=0;i<N;i++){await p.evaluate(t=>document.getAnimations().forEach(a=>{a.currentTime=t}),i*1000/30);
  await p.screenshot({path:`${dir}/${String(i).padStart(4,'0')}.jpg`,type:'jpeg',quality:90});}
 console.log(s.k,N);}
await b.close();})();
