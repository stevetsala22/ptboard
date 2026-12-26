const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();
const p=await b.newPage({viewport:{width:430,height:932},deviceScaleFactor:2,locale:'it-IT'});p.on('console',m=>console.log('C:',m.text()));p.on('pageerror',e=>console.log('E:',e.message));
await p.route(/gstatic\.com\/firebasejs\/.*/,r=>r.fulfill({contentType:'text/javascript',body:''}));
await p.route(/gstatic\.com\/firebasejs\/.*app-compat\.js/,r=>r.fulfill({contentType:'text/javascript',path:__dirname+'/fbstub.js'}));
await p.route(/(googletagmanager|sentry|crisp|facebook)/,r=>r.abort());
await p.goto('file:///home/user/ptboard/share.html?id=demo');await p.waitForTimeout(2500);
await p.screenshot({path:__dirname+'/c-top.png'});
const el=await p.$('.st-last');if(el){await el.scrollIntoViewIfNeeded();await p.evaluate(()=>window.scrollBy(0,-260));}
await p.waitForTimeout(400);await p.screenshot({path:__dirname+'/c-ultima.png'});
await p.evaluate(()=>{const s=document.getElementById('btnSave');s&&s.scrollIntoView({block:'center'});});await p.waitForTimeout(400);
await p.screenshot({path:__dirname+'/c-salva.png'});
await p.evaluate(()=>window.scrollTo(0,0));
const kg=await p.$$('input[placeholder="kg"], input.kg, .set-row input');
console.log('inputs',kg.length);
if(kg[0]){await kg[0].fill('18');await kg[1].fill('10');}
const chk=await p.$$('button.set-check, .set-row button, button.chk');console.log('chk',chk.length);
if(chk[0]){await chk[0].click();}
await p.evaluate(()=>{var r=document.getElementById('restTimer');r.classList.add('show');document.getElementById('restTimerValue').textContent='1:24';});await p.waitForTimeout(600);await p.screenshot({path:__dirname+'/c-timer.png'});
await b.close();})();
