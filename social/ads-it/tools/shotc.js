const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const fs=require('fs');fs.mkdirSync(__dirname+'/out',{recursive:true});
for(const [id,fmt] of JSON.parse(process.argv[2])){const H=fmt==='916'?1920:fmt==='45'?1350:1080;const p=await b.newPage({viewport:{width:1080,height:H}});
await p.goto('file://'+__dirname+'/carousel.html?id='+id+'&fmt='+fmt);await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(500);
await p.screenshot({path:__dirname+'/out/'+id+'-'+fmt+'.jpg',type:'jpeg',quality:92});await p.close();}
await b.close();})();
