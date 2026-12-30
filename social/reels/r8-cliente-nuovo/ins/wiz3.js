const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();
const p=await b.newPage({viewport:{width:430,height:932},deviceScaleFactor:2,locale:'it-IT'});
p.on('pageerror',e=>console.log('E:',e.message.slice(0,200)));
await p.route(/gstatic\.com\/firebasejs\/.*/,r=>r.fulfill({contentType:'text/javascript',body:''}));
await p.route(/gstatic\.com\/firebasejs\/.*app-compat\.js/,r=>r.fulfill({contentType:'text/javascript',path:__dirname+'/appstub.js'}));
await p.route(/(googletagmanager|sentry|crisp|facebook\.net|emailjs|ptboard-webhook)/,r=>r.fulfill({body:''}));
await p.route(/unpkg\.com\/react@18/,r=>r.fulfill({contentType:'text/javascript',path:'/tmp/claude-0/s/985372562239/scratchpad/libs/react-18.3.1/package/umd/react.production.min.js'}));
await p.route(/unpkg\.com\/react-dom@18/,r=>r.fulfill({contentType:'text/javascript',path:'/tmp/claude-0/s/985372562239/scratchpad/libs/react-dom-18.3.1/package/umd/react-dom.production.min.js'}));
await p.route(/unpkg\.com\/@babel/,r=>r.fulfill({contentType:'text/javascript',path:'/tmp/claude-0/s/985372562239/scratchpad/libs/babel-standalone-7.23.9/package/babel.min.js'}));
await p.route(/jsdelivr\.net\/npm\/chart/,r=>r.fulfill({contentType:'text/javascript',path:'/tmp/claude-0/s/985372562239/scratchpad/libs/chart.js-4.4.0/package/dist/chart.umd.js'}));
await p.route('http://pt.local/**',r=>{const u=new URL(r.request().url());const f='/home/user/ptboard'+(u.pathname==='/'?'/index.html':u.pathname);r.fulfill({path:f}).catch(()=>r.fulfill({status:404,body:''}));});
await p.addInitScript(()=>{localStorage.setItem('ptboard_uid','demo-pt');localStorage.setItem('ptboard_cookies_consent','necessary');localStorage.setItem('ptb_tema','light');localStorage.setItem('ptb_lang','it');});
await p.goto('http://pt.local/?login=1');await p.waitForTimeout(9000);
await p.getByText('Crea un nuovo cliente con il wizard guidato').click();await p.waitForTimeout(1500);
const dump=async(k)=>{await p.mouse.move(5,500);await p.waitForTimeout(300);await p.screenshot({path:__dirname+'/s'+k+'.png'});
 const info=await p.evaluate(()=>[...document.querySelectorAll('input,select,textarea')].filter(x=>x.offsetParent).map((x,i)=>{let l=x.closest('div')&&x.closest('div').parentElement?x.closest('div').parentElement.innerText.split('\n')[0].slice(0,40):'';return i+':'+x.tagName+':'+(x.type||'')+':'+(x.placeholder||'')+':'+l+'='+x.value}));console.log('STEP',k,JSON.stringify(info));};
const next=async()=>{await p.getByRole('button',{name:/Avanti/}).first().click();await p.waitForTimeout(1000);};
const shot=async(n)=>{await p.mouse.move(5,500);await p.waitForTimeout(400);await p.screenshot({path:__dirname+'/'+n+'.png'});};
const fillN=async(map)=>{const v=await p.$$('input:visible,select:visible,textarea:visible');for(const [k,val] of Object.entries(map)){await v[+k].fill(String(val));}};
let v=await p.$$('input:visible,select:visible');await v[1].fill('Bianchi');await v[2].fill('Luca');await v[3].fill('12/04/1981');await v[4].selectOption({index:2});
// obiettivo, peso, altezza se presenti
for(const sel of await p.$$('select:visible')){const o=await sel.$$eval('option',os=>os.map(o=>o.value));if(o.includes('Perdere peso')){await sel.selectOption('Perdere peso');}}
await p.evaluate(()=>{});
await next();
await p.getByText('Smart',{exact:true}).click();await p.waitForTimeout(500);await shot('k1-modalita');
await next();                       // antropometria
await next();                       // 6MWT
await fillN({1:540,2:5});await shot('k2-6mwt');
await next();await fillN({1:14});await shot('k3-sts');
await next();await fillN({1:12,3:45,4:18});await shot('k4-forza');
for(let k=0;k<6;k++){const h=await p.innerText('body');if(h.includes('Classificazione')&&h.includes('BREAKDOWN'))break;await next();}
await shot('k5-score');
await p.evaluate(()=>{const e=[...document.querySelectorAll('*')].find(x=>x.innerText&&x.innerText.trim().startsWith('BREAKDOWN'));if(e)e.scrollIntoView({block:'start'});});await p.evaluate(()=>{const sc=[...document.querySelectorAll('div')].filter(d=>d.scrollHeight>d.clientHeight+20&&getComputedStyle(d).overflowY!='visible');sc.forEach(d=>d.scrollTop-=60)});await shot('k6-breakdown');
await next();await shot('k7-programma');
await p.getByRole('button',{name:/Salva & apri scheda/}).click();await p.waitForTimeout(2500);await shot('k8-cliente');
console.log((await p.innerText('body')).slice(0,1500));
await b.close();})();
