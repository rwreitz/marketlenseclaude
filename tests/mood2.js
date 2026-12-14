const U='file://'+require('path').resolve(__dirname,'../dist/test.html');
const {chromium}=require('playwright-core');
(async()=>{const b=await chromium.launch({executablePath:(process.env.CHROME||'/usr/bin/google-chrome')});const p=await b.newPage({viewport:{width:1400,height:900}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(U);await p.waitForTimeout(2500);const sp=p.locator('.mood-spark').first();const box=await sp.boundingBox();
const t=async()=>p.evaluate(()=>document.querySelector('.moodw .eyebrow').textContent+' | '+document.querySelector('.moodw svg[role=img]').getAttribute('aria-label'));
console.log('start',await t());await p.mouse.move(box.x+box.width*0.3,box.y+20);await p.waitForTimeout(200);console.log('hover',await t());
await p.screenshot({path:'/tmp/moodhov.png',clip:{x:box.x-20,y:box.y-140,width:box.width+40,height:200}});await p.mouse.move(5,5);await p.waitForTimeout(200);console.log('leave',await t());console.log('ERR',errs);await b.close()})();
