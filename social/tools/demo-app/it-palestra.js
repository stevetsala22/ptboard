module.exports=async(p,shot)=>{await p.waitForTimeout(1000);await shot('g1');
for(const n of ['Team','Branding','Abbonamento']){await p.locator('button:visible:has-text("'+n+'")').first().click();await p.waitForTimeout(1200);await p.mouse.move(5,5);await shot('g-'+n);const t=await p.locator('main').innerText();console.log('##',n,t.slice(0,900).replace(/\n+/g,' | '));}
};
