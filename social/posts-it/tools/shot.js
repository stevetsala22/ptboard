const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();
for(const p of ['1','2','3']){const pg=await b.newPage({viewport:{width:1080,height:1350}});
await pg.goto('file://'+__dirname+'/post.html?p='+p);await pg.evaluate(()=>document.fonts.ready);await pg.waitForTimeout(500);
await pg.screenshot({path:__dirname+'/../post-'+p+'.jpg',type:'jpeg',quality:92});await pg.close();}
await b.close();})();
