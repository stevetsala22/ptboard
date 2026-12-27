const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();
const ctx=await b.newContext({viewport:{width:430,height:932},deviceScaleFactor:2,locale:'it-IT',recordVideo:{dir:__dirname+'/vid',size:{width:860,height:1864}}});
const p=await ctx.newPage();p.on('pageerror',e=>console.log('E:',e.message));
await p.clock.install();
await p.route(/gstatic\.com\/firebasejs\/.*/,r=>r.fulfill({contentType:'text/javascript',body:''}));
await p.route(/gstatic\.com\/firebasejs\/.*app-compat\.js/,r=>r.fulfill({contentType:'text/javascript',path:__dirname+'/fbstub.js'}));
await p.route(/(googletagmanager|sentry|crisp|facebook)/,r=>r.abort());
await p.goto('file:///home/user/ptboard/share.html?id=demo');await p.waitForTimeout(2500);
const t=await p.$('.blk-timer');if(!t){console.log('no timer');}else{await t.scrollIntoViewIfNeeded();await p.evaluate(()=>window.scrollBy(0,-330));}
await p.screenshot({path:__dirname+'/emom-0.png'});
await p.waitForTimeout(800);
await p.click('.bt-go');await p.waitForTimeout(2500);
await p.clock.fastForward(54000);await p.waitForTimeout(5000);
await p.screenshot({path:__dirname+'/emom-1.png'});
await ctx.close();await b.close();})();
