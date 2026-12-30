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
for(let k=0;k<12;k++){
  await p.screenshot({path:__dirname+'/w'+k+'.png',fullPage:false});
  const info=await p.evaluate(()=>{const m=document.querySelector('[role=dialog]')||document.body;
    return {h:[...document.querySelectorAll('h2,h3')].map(x=>x.innerText).slice(0,6),ins:[...document.querySelectorAll('input,select,textarea')].filter(x=>x.offsetParent).map(x=>(x.placeholder||x.name||x.type)+'='+x.value).slice(0,30)};});
  console.log('STEP',k,JSON.stringify(info));
  if(k===0){const ins=await p.$$('input[type=text],input:not([type])');}
  const nx=p.getByRole('button',{name:/Avanti|Continua|Successivo/});if(await nx.count()===0)break;
  if(k===0){const v=await p.$$('input:visible,select:visible');await v[1].fill('Luca');await v[2].fill('Bianchi');await v[3].fill('12/04/1981');await v[4].selectOption({index:1}).catch(()=>{});}
  await nx.first().click().catch(e=>console.log('click',e.message.slice(0,80)));await p.waitForTimeout(900);
}
await b.close();})();
