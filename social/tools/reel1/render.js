const {chromium}=require('playwright');
const [dir,mode]=process.argv.slice(2);
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1080,height:1920}});
await p.goto('file://'+dir+'/reel.html');await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(800);
const times= mode==='preview'?[1.0,2.8,4.5,7.5,10,12.5,15,17.5,19.5,22]:null;
if(times){for(const t of times){await p.evaluate(t=>render(t),t);await p.screenshot({path:`${dir}/prev-${t}.jpg`,type:'jpeg',quality:70});}}
else{const fps=30,N=23*fps;for(let i=0;i<N;i++){await p.evaluate(t=>render(t),i/fps);await p.screenshot({path:`${dir}/frames/f${String(i).padStart(4,'0')}.jpg`,type:'jpeg',quality:92});}}
await b.close()})();
