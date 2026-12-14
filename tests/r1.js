const U='file://'+require('path').resolve(__dirname,'../dist/test.html');
const {chromium}=require('playwright-core');
(async()=>{const b=await chromium.launch({executablePath:(process.env.CHROME||'/usr/bin/google-chrome'),args:['--no-sandbox']});const p=await b.newPage({viewport:{width:1300,height:900}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(U+'#discover');await p.waitForTimeout(2500);
for(const i of [2,3,4,2]){await p.locator('.split .seg button').nth(i).click();await p.waitForTimeout(600);console.log('view',i,await p.evaluate(()=>{const s=document.querySelector('.split .card svg');return ['rect','circle','line'].map(t=>t+':'+s.querySelectorAll(t).length).join(' ')}))}
await p.locator('.split .seg button').nth(0).click();await p.waitForTimeout(1200);
const labels=await p.locator('svg g.lbls text').allTextContents();let ok=0;for(let i=0;i<labels.length;i++){await p.locator('svg g.lbls text').nth(i).click({force:true});await p.waitForTimeout(250);const s=await p.locator('.side h2').first().innerText();if(s.split(/\s/)[0]===labels[i])ok++;else console.log('label',labels[i],'->',s.split(/\s/)[0])}console.log('labels ok',ok,'/',labels.length);
await p.goto(U+'#asset-NVDA');await p.waitForTimeout(2500);
for(const r of [3,6]){await p.locator('.seg[aria-label=Range] button').nth(r>=await p.locator('.seg[aria-label=Range] button').count()?0:r).click();await p.waitForTimeout(800);
 const n=await p.locator('.chartbox g.ev.hot').count();let good=0;for(let i=0;i<n;i++){const bb=await p.locator('.chartbox g.ev.hot circle').nth(i*2).boundingBox();await p.mouse.click(bb.x+bb.width/2,bb.y+bb.height/2);await p.waitForTimeout(300);const t=await p.locator('.modal h2, [role=dialog] h2').first().innerText().catch(()=>null);if(t&&/→/.test(t))good++;await p.keyboard.press('Escape');await p.waitForTimeout(200)}console.log('range',r,'hotspots',good,'/',n)}
console.log('ERR',errs);await b.close()})();
