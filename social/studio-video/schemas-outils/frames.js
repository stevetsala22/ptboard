const { chromium } = require('playwright');
const DUR = +process.argv[3] || 4.5, FPS = 30, k = process.argv[2];
(async () => { const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
 await p.goto('file://' + __dirname + '/scenes.html?k=' + k); await p.waitForLoadState('networkidle'); await p.evaluate(() => document.fonts.ready);
 await p.evaluate(() => document.getAnimations().forEach(a => a.pause()));
 require('fs').mkdirSync(__dirname + '/fr/' + k, { recursive: true });
 for (let i = 0; i < DUR * FPS; i++) {
   await p.evaluate(t => document.getAnimations().forEach(a => { a.currentTime = t; }), i * 1000 / FPS);
   await p.screenshot({ path: `${__dirname}/fr/${k}/${String(i).padStart(4, '0')}.jpg`, type: 'jpeg', quality: 92 });
 }
 await b.close(); })();
