const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();
const p=await b.newPage({viewport:{width:430,height:932},deviceScaleFactor:2,locale:'it-IT'});
p.on('pageerror',e=>console.log('E:',e.message));
await p.clock.install();
await p.route(/gstatic\.com\/firebasejs\/.*/,r=>r.fulfill({contentType:'text/javascript',body:''}));
await p.route(/gstatic\.com\/firebasejs\/.*app-compat\.js/,r=>r.fulfill({contentType:'text/javascript',path:__dirname+'/fbstub.js'}));
await p.route(/(googletagmanager|sentry|crisp|facebook)/,r=>r.abort());
await p.goto('file:///home/user/ptboard/share.html?id=demo');await p.waitForTimeout(2500);
const t=await p.$('.blk-timer');await t.scrollIntoViewIfNeeded();await p.evaluate(()=>window.scrollBy(0,-330));
const now=await p.evaluate(()=>Date.now());await p.clock.pauseAt(now+50);
const out=__dirname+'/fr';require('fs').mkdirSync(out,{recursive:true});let f=0;
const shot=async(n)=>{for(let i=0;i<n;i++){await p.screenshot({path:`${out}/${String(f++).padStart(3,'0')}.png`});await p.clock.runFor(1000/30);}};
await shot(15);                       // 0.5 s fermo su 01:00
await p.click('.bt-go');await shot(45); // 1.5 s di conto alla rovescia
await p.clock.runFor(55500);          // salto fino a 3 s prima del minuto 2
await shot(105);                      // 3.5 s: passaggio al minuto 2 (Thruster)
await b.close();console.log('frames',f);})();
