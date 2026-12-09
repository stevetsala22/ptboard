const fs=require('fs');
const inp=(p,lbl,i=0)=>p.locator(`xpath=//*[starts-with(normalize-space(text()),"${lbl}")]/following::input[1]`).nth(i);
const next=async p=>{await p.getByRole('button',{name:'Avanti →'}).click();await p.waitForTimeout(700);await p.mouse.move(5,790);await p.waitForTimeout(300);};
module.exports=async(p,shot)=>{const B={};const box=async(k,loc)=>{B[k]=await loc.boundingBox();};
// dashboard
await p.locator('button:visible:has-text("Dashboard")').first().click();await p.waitForTimeout(2000);await p.mouse.move(640,790);await shot('F-dash');
// wizard
await p.locator('button:visible:has-text("Valutazione 20 min")').first().click();await p.waitForTimeout(800);
await inp(p,'Cognome').fill('Bianchi');await inp(p,'Nome').fill('Chiara');await inp(p,'Data nascita').pressSequentially('14051992');
const sel=p.locator('xpath=//*[starts-with(normalize-space(text()),"Sesso")]/following::select[1]').first();
const opts=await sel.locator('option').allInnerTexts();console.log(opts);const fi=opts.findIndex(o=>/^F|Donna|Femmina/i.test(o.trim()));await sel.selectOption({index:fi>0?fi:1});
await inp(p,'Altezza').fill('166');await inp(p,'Peso').fill('64');await p.mouse.move(5,790);await shot('F-w1');
await next(p);await p.locator('text=Smart').first().click();await next(p);await next(p);
await inp(p,'Distanza percorsa').fill('640');await inp(p,'RPE al termine').fill('4');await shot('F-w4');
await next(p);await inp(p,'Ripetizioni completate').fill('19');await next(p);
await inp(p,'Ripetizioni').fill('16');await inp(p,'Secondi mantenuti').fill('65');await inp(p,'Handgrip').fill('31');await shot('F-w6');
await next(p);await next(p);await next(p);await shot('F-w9');await next(p);await shot('F-w10');
await box('salva',p.getByRole('button',{name:/Salva & apri scheda/}));
await p.getByRole('button',{name:/Salva & apri scheda/}).click();await p.waitForTimeout(2500);await p.mouse.move(5,790);await shot('F-new');
// generator on Giulia
await p.locator('button:visible:has-text("Clienti")').first().click();await p.waitForTimeout(500);
await p.locator('text=Giulia Rossi').first().click();await p.waitForTimeout(800);
await p.locator('button:has-text("Programma")').first().click();await p.locator('text=Schede allenamento').first().click();await p.waitForTimeout(400);
await p.locator('button:has-text("Genera scheda allenamento")').first().scrollIntoViewIfNeeded();await p.mouse.move(5,790);await shot('F-gbtn');
await box('gbtn',p.locator('button:has-text("Genera scheda allenamento")').first());
await p.locator('button:has-text("Genera scheda allenamento")').click();await p.waitForTimeout(600);await p.mouse.move(5,790);await shot('F-gmod');
await box('gen',p.locator('button:has-text("Genera scheda")').last());
await p.locator('button:has-text("Classica (serie)")').click();await p.waitForTimeout(200);await p.mouse.move(5,790);await shot('F-gmod2');
await p.locator('button:has-text("Genera scheda")').last().click();await p.waitForTimeout(4500);
await p.locator('text=Full Body — Tonificare').first().click();await p.waitForTimeout(800);
await p.locator('text=Durata stimata').first().scrollIntoViewIfNeeded();await p.mouse.wheel(0,250);await p.waitForTimeout(500);await p.mouse.move(5,790);await shot('F-sch1');
await p.mouse.wheel(0,500);await p.waitForTimeout(500);await shot('F-sch2');
await box('emom',p.locator('button:has-text("+ EMOM")').first());
await p.locator('button:has-text("+ EMOM")').first().click();await p.waitForTimeout(800);await p.mouse.move(5,790);await shot('F-pick');
fs.writeFileSync(process.argv[2]+'/boxes.json',JSON.stringify(B));
};
