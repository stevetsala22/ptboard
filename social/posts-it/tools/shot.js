const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();
for(const p of (process.argv[2]?process.argv.slice(2):['2','3'])){const pg=await b.newPage({viewport:{width:1080,height:1350}});
await pg.goto('file://'+__dirname+'/post.html?light=1&p='+p);await pg.evaluate(()=>document.fonts.ready);await pg.waitForTimeout(500);
await pg.screenshot({path:__dirname+'/../post-'+p+'.jpg',type:'jpeg',quality:92});await pg.close();}
await b.close();})();
