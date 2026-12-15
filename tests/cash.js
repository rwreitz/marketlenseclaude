const U='file://'+require('path').resolve(__dirname,'../dist/test.html');
const {chromium}=require('playwright-core');
(async()=>{const b=await chromium.launch({executablePath:(process.env.CHROME||'/usr/bin/google-chrome'),args:['--no-sandbox']});
const p=await b.newPage({viewport:{width:1300,height:900}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.addInitScript(()=>{if(sessionStorage.x)return;sessionStorage.x=1;localStorage.clear();
 // old-style data: odd fractional sell proceeds, and a sell dated after the snapshot date (from an earlier live refresh)
 localStorage.setItem('ml.portfolio',JSON.stringify({start:100000,trades:[{id:'BTC',side:'buy',qty:0.7,px:90000,date:'2026-12-11',ts:1},{id:'BTC',side:'buy',qty:0.3333333,px:47335.123,date:'2026-12-11',ts:2},{id:'BTC',side:'sell',qty:0.4567891,px:47335.123,date:'2026-12-14',ts:3}]}))});
await p.goto(U+'#asset-AAPL');await p.waitForTimeout(2000);
const L=await p.evaluate(()=>{const s=JSON.parse(localStorage.getItem('ml.portfolio'));return JSON.stringify(__LG(s))});console.log('ledger',L);
await p.click('text=Buy (play money)');await p.waitForTimeout(400);
console.log('modal:',(await p.locator('.modal').innerText()).replace(/\n/g,' | ').slice(0,260));
await p.click('.modal button:has-text("All cash")');await p.waitForTimeout(200);
console.log('after all cash:',(await p.locator('.modal').innerText()).replace(/\n/g,' | ').slice(250,520));
console.log('confirm disabled?',await p.locator('.modal button:has-text("Confirm buy")').isDisabled());
await p.click('.modal button:has-text("Confirm buy")');await p.waitForTimeout(500);
const L2=await p.evaluate(()=>{const s=JSON.parse(localStorage.getItem('ml.portfolio'));return JSON.stringify(__LG(s))});console.log("ledger after",L2);console.log(await p.evaluate(()=>localStorage.getItem("ml.portfolio")));
console.log('ERR',errs);await b.close()})();
