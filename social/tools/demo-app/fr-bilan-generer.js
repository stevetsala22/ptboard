const inp=(p,lbl,i=0)=>p.locator(`xpath=//*[starts-with(normalize-space(text()),"${lbl}")]/following::input[1]`).nth(i);
const next=async p=>{await p.getByRole('button',{name:'Suivant →'}).click();await p.waitForTimeout(700);await p.mouse.move(5,5);};
module.exports=async(p,shot)=>{
const pop=async(btn,name)=>{const [w]=await Promise.all([p.context().waitForEvent('page'),btn.click()]);await w.waitForLoadState();await w.waitForTimeout(1500);await w.addStyleTag({content:'.no-print{display:none!important}'});await w.setViewportSize({width:820,height:1100});await w.waitForTimeout(500);await w.screenshot({path:process.argv[2]+'/pdf-'+name+'.png',fullPage:true});console.log('POP',name,(await w.locator('body').innerText()).slice(0,1500).replace(/\n+/g,' | '));await w.close();};
await p.locator("text=Créer un nouveau client avec le wizard guidé").first().click();await p.waitForTimeout(800);
await inp(p,'Nom').fill('Durand');await inp(p,'Prénom').fill('Chloé');await inp(p,'Date de naissance').pressSequentially('14051992');
await p.locator('xpath=//*[starts-with(normalize-space(text()),"Sexe")]/following::select[1]').first().selectOption({index:1});await p.mouse.move(5,5);await shot('a01');
await p.locator('text=Mesures corporelles').first().click();await p.waitForTimeout(300);await inp(p,'Taille').fill('166');await inp(p,'Poids').fill('63');
await p.locator('text=Style de vie').first().click();await p.waitForTimeout(300);
{const sa=p.locator('xpath=//*[starts-with(normalize-space(text()),"Activité actuelle")]/following::select[1]').first();if(await sa.count()){console.log('ACT',await sa.locator('option').allInnerTexts());await sa.selectOption({index:4});}}
await p.locator('text=Objectif et planification').first().click();await p.waitForTimeout(400);
const sl=p.locator('xpath=//*[starts-with(normalize-space(text()),"Objectif principal")]/following::select[1]').first();await sl.selectOption({label:'Tonifier'});await sl.scrollIntoViewIfNeeded();await p.mouse.move(5,5);await shot('aobj');
await next(p);await p.locator('text=Intermédiaire').first().click();await p.waitForTimeout(300);await shot('a02');await next(p);await next(p);
await inp(p,'Distance parcourue').fill('640');await inp(p,'RPE à la fin').fill('4');await p.mouse.move(5,5);await shot('a04');await next(p);
await inp(p,'Répétitions complétées').fill('19');await shot('a05');await next(p);
await inp(p,'Répétitions').fill('16');await inp(p,'Secondes maintenues').fill('65');await inp(p,'Handgrip').fill('31');await p.mouse.move(5,5);await shot('a06');
await next(p);await next(p);await next(p);await shot('a09');await next(p);await shot('a10');await pop(p.locator('button:has-text("Exporter PDF")').last(),'eval');
await p.getByRole('button',{name:/Sauvegarder & ouvrir fiche/}).click();await p.waitForTimeout(2500);await p.mouse.move(5,5);await shot('a11');await p.waitForTimeout(7000);
await p.locator('button:has-text("Programme")').first().click();await p.waitForTimeout(500);await p.locator("text=Plans d'entraînement").first().click();await p.waitForTimeout(500);
const g=p.locator('button:has-text("Générer fiche")').first();await g.scrollIntoViewIfNeeded();await p.mouse.move(5,5);await shot('a12');
await g.click();await p.waitForTimeout(800);await p.mouse.move(5,5);await shot('a13');
await p.locator('button:has-text("Classique (séries)")').first().click();await p.waitForTimeout(300);await p.mouse.move(5,5);await shot('a13b');await p.locator('button:has-text("Générer la fiche")').last().click();await p.waitForTimeout(4500);await p.mouse.move(5,5);await shot('a14');
const t=await p.locator('body').innerText();const k=t.indexOf("Plans d'entraînement");console.log(t.slice(k,k+300).replace(/\n+/g,' | '));
const tit=p.locator('text=/ — Ton/').first();const nm=await tit.innerText();console.log('PLAN',nm);await tit.click();await p.waitForTimeout(1000);
const t2=await p.locator('body').innerText();console.log([...t2.matchAll(/\n(\d)\n([^\n]+)\n▶?\n?(avanzato|intermedio|principiante|[a-zé]+)\n/g)].map(m=>m[2]+' ['+m[3]+']').join(' ; '));
const pb=await p.locator('button:visible').allInnerTexts();console.log('BTNS',JSON.stringify(pb.filter(x=>/PDF|📄/.test(x))));
await pop(p.locator('button:visible:has-text("PDF")').last(),'plan');
};
