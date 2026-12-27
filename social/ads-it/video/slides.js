const { chromium } = require('playwright');
const R='/home/user/ptboard/';
const S=[
 ['s2',R+'social/ads-it/tools/img/s2.png','phone'],
 ['s3',R+'social/ads-it/tools/img/s3.png','phone'],
 ['top',R+'img/landing/cliente-top.jpg','phone'],
 ['emom',R+'img/landing/cliente-emom.jpg','phone'],
 ['pdf',R+'social/ads-it/tools/img/plan.png','paper'],
];
const show=async(p,h)=>{require('fs').writeFileSync(__dirname+'/t.html',h);await p.goto('file://'+__dirname+'/t.html');};
(async()=>{
 const b=await chromium.launch(); const p=await b.newPage({viewport:{width:1080,height:1920}});
 for(const [n,f,k] of S){
  const img = k==='phone'
   ? `<div style="position:absolute;left:50%;top:110px;transform:translateX(-50%);width:600px;height:1260px;border-radius:56px;background:#0f172a;padding:14px;box-shadow:0 30px 80px rgba(15,23,42,.25)"><div style="width:100%;height:100%;border-radius:44px;overflow:hidden;background:#fff"><img src="file://${f}" style="width:100%;display:block"></div></div>`
   : `<div style="position:absolute;left:50%;top:110px;transform:translateX(-50%) rotate(-1.5deg);width:880px;height:1190px;border-radius:14px;overflow:hidden;box-shadow:0 30px 80px rgba(15,23,42,.25);background:#fff"><img src="file://${f}" style="width:100%;display:block"></div>`;
  require("fs").writeFileSync("/tmp/claude-0/s/495340097513/scratchpad/vid/t.html",`<html><body style="margin:0;width:1080px;height:1920px;background:linear-gradient(180deg,#eef3fb,#f6f8fc);position:relative;overflow:hidden">${img}</body></html>`); await p.goto("file:///tmp/claude-0/s/495340097513/scratchpad/vid/t.html");
  await p.waitForTimeout(300);
  await p.screenshot({path:`sl/${n}.png`});
 }
 // end card
 await show(p,`<html><body style="margin:0;width:1080px;height:1920px;background:#f6f8fc;font-family:Inter;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center">
  <img src="file://${R}social/brand/ptboard-icon-1024.png" style="width:220px;height:220px;border-radius:48px;box-shadow:0 20px 50px rgba(37,99,235,.25)">
  <div style="font-size:92px;font-weight:800;color:#0f172a;margin-top:50px;letter-spacing:-2px">PT Board</div>
  <div style="font-size:46px;color:#334155;margin-top:24px;line-height:1.35;font-weight:500">Valutazione, scheda e PDF<br>in un'unica app</div>
  <div style="margin-top:60px;background:#2563eb;color:#fff;font-size:52px;font-weight:700;padding:30px 70px;border-radius:999px">Inizia gratis</div>
  <div style="font-size:36px;color:#475569;margin-top:30px">Nessuna carta di credito richiesta</div>
  <div style="font-size:34px;color:#2563eb;margin-top:70px;font-weight:600">personaltrainerboard.com</div>
  <div style="height:260px"></div></body></html>`);
 await p.waitForTimeout(400); await p.screenshot({path:'sl/end.png'});
 await b.close();
})();
