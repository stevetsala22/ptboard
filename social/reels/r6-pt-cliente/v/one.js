const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1080,height:1920}});
for(const [sc,t,T] of [['link',1,1.5],['ultima',.8,2],['kg',.8,1.6],['salva',.6,1.2],['d4',.5,1.2],['fine',1,2.6]]){
await p.goto('file://'+__dirname+'/scene.html?s='+sc);await p.waitForTimeout(300);await p.evaluate(([t,T])=>setT(t,T),[t,T]);
await p.screenshot({path:'/tmp/claude-0/s/985372562239/scratchpad/r6_'+sc+'.png'});}await b.close();})();
