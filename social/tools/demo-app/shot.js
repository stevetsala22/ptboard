const {chromium}=require('playwright');const fs=require('fs');
const D=process.argv[2];
module.exports.open=async function(seed,{w=430,h=932,dsf=2}={}){
  const b=await chromium.launch();
  const ctx=await b.newContext({viewport:{width:w,height:h},deviceScaleFactor:dsf,locale:(process.env.DLANG==='fr'?'fr-FR':'it-IT')});
  await ctx.addInitScript(s=>{window.__DEMO_STORE=s;try{localStorage.setItem('ptboard_uid','demoUid');localStorage.setItem('ptboard_cookies_consent','necessary');localStorage.setItem('ptb_tema','light');localStorage.setItem('ptboard_lang',s.__lang||'it');}catch(e){}
    navigator.serviceWorker&&(navigator.serviceWorker.register=()=>Promise.resolve({}));},seed);
  const fake=fs.readFileSync(D+'/fakefb.js','utf8');
  await ctx.route(/gstatic\.com\/firebasejs/,r=>r.fulfill({contentType:'text/javascript',body:''}));
  await ctx.route(/gstatic\.com\/firebasejs\/.*app-compat/,r=>r.fulfill({contentType:'text/javascript',body:fake}));
  await ctx.route(/googletagmanager|google-analytics|facebook|sentry|crisp|emailjs|workers\.dev/,r=>r.fulfill({contentType:'text/javascript',body:''}));
  const L=D+'/lib/';const js=f=>({contentType:'text/javascript',body:fs.readFileSync(L+f)});
  await ctx.route(/unpkg\.com\/react@18/,r=>r.fulfill(js('react-18.3.1/umd/react.production.min.js')));
  await ctx.route(/unpkg\.com\/react-dom@18/,r=>r.fulfill(js('react-dom-18.3.1/umd/react-dom.production.min.js')));
  await ctx.route(/babel\/standalone/,r=>r.fulfill(js('babel-standalone-7.23.9/babel.min.js')));
  await ctx.route(/chart\.js@/,r=>r.fulfill(js('chart.js-4.4.0/dist/chart.umd.js')));
  await ctx.route(/fonts\.googleapis\.com/,r=>r.fulfill({contentType:'text/css',body:"@font-face{font-family:'DM Sans';font-style:normal;font-weight:100 1000;src:url(http://localhost:8765/__font.woff2) format('woff2')}"}));
  await ctx.route(/__font\.woff2/,r=>r.fulfill({contentType:'font/woff2',body:fs.readFileSync(L+'dmsans/package/files/dm-sans-latin-wght-normal.woff2')}));
  const p=await ctx.newPage();p.on('requestfailed',r=>console.log('FAIL',r.url().slice(0,120)));p.on('console',m=>{if(m.type()!=='log')console.log('C',m.type(),m.text().slice(0,200))});p.on('pageerror',e=>console.log('ERR',e.message.slice(0,200)));
  await p.goto('http://localhost:8765/?login=1');
  return {b,p};
};
