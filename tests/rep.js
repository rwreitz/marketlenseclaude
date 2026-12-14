const U='file://'+require('path').resolve(__dirname,'../dist/test.html');
const {chromium}=require('playwright-core');const seed=require('./seed.json');
(async()=>{const b=await chromium.launch({executablePath:(process.env.CHROME||'/usr/bin/google-chrome')});const p=await b.newPage({viewport:{width:+(process.env.W||1400),height:1000}});const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>m.type()==='error'&&errs.push('console: '+m.text().slice(0,200)));
await p.addInitScript(s=>{if(!sessionStorage.x){localStorage.clear();for(const k in s)localStorage.setItem('ml.'+k,JSON.stringify(s[k]));sessionStorage.x=1}},seed);
await p.goto(U+'#portfolio');await p.waitForTimeout(2000);
await p.locator('.menu-btn').click();await p.waitForTimeout(200);await p.locator('.menu-pop a:has-text("How I")').click();await p.waitForTimeout(1500);
console.log('url',p.url().split('#')[1]);console.log((await p.locator('.wrap').nth(1).innerText()).slice(0,3500));
await p.screenshot({path:'/tmp/rep.png',fullPage:true});
const sw=p.locator('.rpt-sw').first();if(await sw.count()){await sw.click();await p.waitForTimeout(400);console.log('SWING CLICK ->',(await p.locator('.modal').innerText().catch(()=>'none')).slice(0,100).replace(/\n/g,' | '));await p.keyboard.press('Escape');await p.waitForTimeout(200)}
const sell=p.locator('.rpt-v button:has-text("Sell")').first();if(await sell.count()){await sell.click();await p.waitForTimeout(400);console.log('SELL ->',(await p.locator('.modal').innerText().catch(()=>'none')).slice(0,80).replace(/\n/g,' | '))}
console.log('ERR',errs.filter(e=>!/coingecko|ERR_TUNNEL|403/.test(e)));await b.close()})();
