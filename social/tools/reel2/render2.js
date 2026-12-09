const {chromium}=require('playwright');
const [dir,mode,T]=process.argv.slice(2);const DUR=+T||33;
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1080,height:1920}});
await p.goto('file://'+dir+'/reel.html');await p.evaluate(()=>document.fonts.ready);
for(let t=0;t<DUR;t+=0.5){await p.evaluate(t=>render(t),t);await p.waitForTimeout(60);}
await p.evaluate(()=>Promise.all([...document.images].map(i=>i.decode().catch(()=>{}))));await p.waitForTimeout(500);
const settle=async()=>{await p.evaluate(()=>Promise.all([...document.images].filter(i=>i.src).map(i=>i.complete?0:i.decode().catch(()=>{}))));};
if(mode==='preview'){const ts=process.argv[5].split(',').map(Number);for(const t of ts){await p.evaluate(t=>render(t),t);await settle();await p.screenshot({path:`${dir}/prev-${t}.jpg`,type:'jpeg',quality:70});}}
else{const fps=30,N=Math.round(DUR*fps);for(let i=0;i<N;i++){await p.evaluate(t=>render(t),i/fps);await settle();await p.screenshot({path:`${dir}/frames/f${String(i).padStart(4,'0')}.jpg`,type:'jpeg',quality:92});}}
await b.close()})();
