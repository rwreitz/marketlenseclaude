const U='file://'+require('path').resolve(__dirname,'../dist/test.html');
const {chromium}=require('playwright-core');
(async()=>{const b=await chromium.launch({executablePath:(process.env.CHROME||'/usr/bin/google-chrome'),args:['--no-sandbox']});const p=await b.newPage({viewport:{width:1300,height:900}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(U+'#asset-NVDA');await p.waitForTimeout(2200);
await p.click('text=Buy (play money)');await p.waitForTimeout(400);await p.click('text=Confirm buy');await p.waitForTimeout(600);
await p.click('text=Buy (play money)');await p.waitForTimeout(400);await p.locator('.modal button:has-text("3M ago")').click();await p.waitForTimeout(300);await p.click('text=Confirm buy');await p.waitForTimeout(600);
await p.evaluate(()=>location.hash='compete');await p.waitForTimeout(1200);console.log('COMPETE:',(await p.locator('.wrap').nth(1).innerText()).replace(/\n/g,' | ').slice(0,700));
await p.evaluate(()=>location.hash='portfolio');await p.waitForTimeout(1200);
const pf=JSON.parse(await p.evaluate(()=>localStorage.getItem('ml.portfolio')));console.log('trades',JSON.stringify(pf.trades.map(t=>[t.date,t.bt||false,t.px.toFixed(2)])));
// import with a faked price
const fake={app:'MarketLens',kind:'portfolio',v:1,name:'Cheater',pf:{start:100000,trades:[{id:'AAPL',side:'buy',qty:100,px:250,date:'2026-10-01',ts:1}]}};
await p.click("text=Import a friend's file");await p.waitForTimeout(400);await p.locator('.modal textarea').fill(JSON.stringify(fake));await p.locator('.modal button.pri').last().click();await p.waitForTimeout(500);
console.log('IMPORT:',(await p.locator('.modal').innerText().catch(()=>'closed')).replace(/\n/g,' | ').slice(0,400));
console.log('ERR',errs);await b.close()})();
