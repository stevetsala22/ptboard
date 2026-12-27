const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();
for(const [f,h] of [['45',1350],['916',1920]]){const p=await b.newPage({viewport:{width:1080,height:h},deviceScaleFactor:1});
await p.addInitScript(()=>localStorage.setItem('x','1'));
await p.goto('file://'+__dirname+'/hero.html?fmt='+f);await p.waitForTimeout(1500);
await p.screenshot({path:__dirname+'/../H-'+f+'.jpg',type:'jpeg',quality:92});}
await b.close();})();
