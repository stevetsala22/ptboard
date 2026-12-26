// node render.js out_dir bg img1 img2 title sub frames [scroll2]
const {chromium}=require('playwright');
const [out,bg,i1,i2,t1,t2,N,sc2]=process.argv.slice(2);const n=+N;
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1080,height:1920}});
await p.goto('file://'+__dirname+'/phone.html?bg='+bg+'&img='+i1+'&t1='+encodeURIComponent(t1)+'&t2='+encodeURIComponent(t2));
await p.evaluate(s=>{if(s)document.getElementById('im2').src=s},i2||'');await p.waitForTimeout(600);
require('fs').mkdirSync(out,{recursive:true});
const ease=x=>x<0?0:x>1?1:x*x*(3-2*x);
for(let f=0;f<n;f++){const t=f/(n-1);
 const vin=ease(f/12), x=i2?ease((t-0.45)/0.12):0, s=i2&&sc2?ease((t-0.6)/0.4)*(+sc2):0;
 await p.evaluate(([t,vin,x,s])=>{const st=document.body.style;st.setProperty('--t',t);st.setProperty('--in',vin);st.setProperty('--x',x);
   document.getElementById('im2').style.transform=`translateY(${-s}px)`},[t,vin,x,s]);
 await p.screenshot({path:`${out}/${String(f).padStart(3,'0')}.jpg`,type:'jpeg',quality:92});}
await b.close();})();
