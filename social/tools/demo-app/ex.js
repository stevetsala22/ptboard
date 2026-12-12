// usage: node ex.js DIR steps.js  -> steps file exports async (p,shot)=>{}
const {open}=require('./shot.js');const D=process.argv[2];
const seed=require(D+'/seed.js');
(async()=>{const {b,p}=await open(seed,{w:+(process.env.VW||430),h:+(process.env.VH||932)});await p.waitForSelector('text=Benvenuto',{timeout:20000}).catch(()=>{});await p.waitForTimeout(6000);
let n=0;const shot=async(name)=>{await p.waitForTimeout(400);await p.screenshot({path:`${D}/x-${name||(++n)}.png`});};
try{await require(process.argv[3])(p,shot);}catch(e){console.log('STEPERR',e.message.slice(0,300));await shot('err');}
await b.close()})();
