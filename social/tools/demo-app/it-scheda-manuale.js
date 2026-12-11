module.exports=async(p,shot)=>{
await p.locator('text=Vedi la lista completa').first().click();await p.waitForTimeout(600);
await p.locator('text=Luca Ferrari >> visible=true').first().evaluate(e=>e.click());await p.waitForTimeout(900);
await p.locator('button:has-text("Programma")').first().click();await p.waitForTimeout(400);await p.locator('text=Schede allenamento').first().click();await p.waitForTimeout(400);
await p.locator('text=Upper — Ipertrofia').first().click();await p.waitForTimeout(1200);
const top=async(txt,off)=>{await p.locator('text='+txt).first().evaluate((e,o)=>{let s=e.parentElement;while(s&&!(s.scrollHeight>s.clientHeight+10&&['auto','scroll'].includes(getComputedStyle(s).overflowY)))s=s.parentElement;const r=e.getBoundingClientRect();(s||document.scrollingElement).scrollTop+=r.top-o;},off);await p.waitForTimeout(500);};
await p.mouse.move(5,5);
await top('Regole',110);await shot('m1');
await top('Panca Bilanciere',150);await shot('m2');
await top('Alzate Laterali',150);await shot('m3');
};
