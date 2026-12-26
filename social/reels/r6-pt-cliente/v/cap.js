const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:430,height:400},deviceScaleFactor:2});
await p.goto('file://'+__dirname+'/ptlog.html');await p.waitForTimeout(300);const h=await p.evaluate(()=>document.body.scrollHeight);
await p.setViewportSize({width:430,height:h});await p.screenshot({path:__dirname+'/ptlog.png'});await b.close();})();
