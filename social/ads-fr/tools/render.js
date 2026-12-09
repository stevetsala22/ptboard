const {chromium}=require('playwright');const fmt=process.argv[2],DUR=+process.argv[3]||19;const fs=require('fs');
(async()=>{const b=await chromium.launch();const H=fmt==='916'?1920:1350;const p=await b.newPage({viewport:{width:1080,height:H}});
await p.goto('file://'+__dirname+'/ads.html?ad=A&fmt='+fmt);await p.evaluate(()=>document.fonts.ready);
for(const s of ['img/s1.png','img/s2.png','img/s3.png']){await p.evaluate(s=>{const i=document.querySelector('.phone img');i.src=s;return i.decode();},s);}
const dir=__dirname+'/frames'+fmt;fs.mkdirSync(dir,{recursive:true});const fps=30,N=Math.round(DUR*fps);
for(let i=0;i<N;i++){await p.evaluate(t=>render(t),i/fps);await p.evaluate(()=>Promise.all([...document.images].map(i=>i.complete?0:i.decode().catch(()=>{}))));await p.screenshot({path:`${dir}/f${String(i).padStart(4,'0')}.jpg`,type:'jpeg',quality:92});}
await b.close();})();
