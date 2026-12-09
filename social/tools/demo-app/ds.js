module.exports=async(p,shot)=>{
await p.locator('button:visible:has-text("Clienti")').first().click();await p.waitForTimeout(500);
await p.locator('text=Giulia Rossi').first().click();await p.waitForTimeout(800);
await p.locator('button:has-text("Programma")').first().click();await p.locator('text=Schede allenamento').first().click();await p.waitForTimeout(400);
await p.locator('button:has-text("Genera scheda allenamento")').click();await p.waitForTimeout(600);
await p.locator('button:has-text("Classica (serie)")').click();await p.locator('button:has-text("Genera scheda")').last().click();await p.waitForTimeout(4500);
await p.locator('text=Full Body — Tonificare').first().click();await p.waitForTimeout(800);
await p.locator('text=Durata stimata').first().scrollIntoViewIfNeeded();await p.mouse.move(800,450);await p.mouse.wheel(0,300);await p.waitForTimeout(800);
await p.mouse.move(1275,1595);await p.waitForTimeout(300);await shot('F-sch3');};
