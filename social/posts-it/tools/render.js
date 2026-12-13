const {chromium}=require('playwright');const fs=require('fs');const SPECS=require('./specs.js');
(async()=>{const b=await chromium.launch();const pg=await b.newPage({viewport:{width:1080,height:1350}});
for(const id of (process.argv[2]?[process.argv[2]]:Object.keys(SPECS))){const dir=__dirname+'/../'+id;fs.mkdirSync(dir,{recursive:true});
 for(let n=0;n<SPECS[id].slides.length;n++){await pg.goto('file://'+__dirname+'/slide.html?id='+id+'&n='+n);await pg.evaluate(()=>document.fonts.ready);await pg.waitForTimeout(250);
  await pg.screenshot({path:dir+'/'+String(n+1).padStart(2,'0')+'.jpg',type:'jpeg',quality:90});}}
await b.close();})();
