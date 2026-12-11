const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();
for(const [ad,fmt,t] of JSON.parse(process.argv[2])){const H=fmt==='916'?1920:1350;const p=await b.newPage({viewport:{width:1080,height:H}});
await p.goto('file://'+__dirname+'/ads.html?ad='+ad+'&fmt='+fmt+(t!=null?'&t='+t:''));await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(600);
await p.screenshot({path:__dirname+'/out/'+ad+'-'+fmt+(t!=null?'-t'+t:'')+'.jpg',type:'jpeg',quality:92});await p.close();}
await b.close();})();
