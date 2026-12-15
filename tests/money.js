const U='file://'+require('path').resolve(__dirname,'../dist/test.html');
const {chromium}=require('playwright-core');
(async()=>{const b=await chromium.launch({executablePath:(process.env.CHROME||'/usr/bin/google-chrome'),args:['--no-sandbox']});const p=await b.newPage({viewport:{width:1300,height:900}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.addInitScript(()=>{if(sessionStorage.x)return;sessionStorage.x=1;localStorage.clear()});
await p.goto(U+'#asset-NVDA');await p.waitForTimeout(1800);
const r=await p.evaluate(()=>{const F=__PF,B=__D.BY_ID,out={};let pf={start:100000,trades:[]};
 // 1 cent rounding cannot be gamed
 let q=pf;for(let i=0;i<10;i++){const t=F.makeTrade(q,B.BTC,'buy',{qty:0.000000316679,px:47335});q=F.addTrade(q,t)}
 const held=F.ledger(q).P.BTC.qty;const s=F.makeTrade(q,B.BTC,'sell',{qty:held,px:47335,held});q=F.addTrade(q,s);out.roundtrip_cash=F.ledger(q).cash;
 // 2 competition ignores backdated buys and the sells of those units
 let c={start:100000,trades:[]};const bt=F.makeTrade(c,B.NVDA,'buy',{usd:50000,px:180,date:'2025-12-12'});c=F.addTrade(c,bt);const live=F.makeTrade(c,B.NVDA,'sell',{qty:F.ledger(c).P.NVDA.qty,px:127.53,held:F.ledger(c).P.NVDA.qty});c=F.addTrade(c,live);
 out.real_equity=F.pfStats(c).eq;out.comp_equity=F.pfStats(F.liveTrades(c)).eq;
 // 3 bad import refused
 const bad=JSON.stringify({app:'MarketLens',pf:{start:100000,trades:[{id:'NVDA',side:'sell',qty:5000,px:127.53,date:'2026-12-11',ts:5}]}});try{F.parseImport(bad);out.import='ACCEPTED'}catch(e){out.import=e.message}
 const big=JSON.stringify({app:'MarketLens',pf:{start:1e12,trades:[]}});try{F.parseImport(big);out.import_big='ACCEPTED'}catch(e){out.import_big=e.message}
 // 4 spendable on a backdated date after a live round trip
 let d={start:100000,trades:[]};const b1=F.makeTrade(d,B.NVDA,'buy',{usd:90000,px:127.53});d=F.addTrade(d,b1);const s1=F.makeTrade(d,B.NVDA,'sell',{qty:F.ledger(d).P.NVDA.qty,px:127.53,held:F.ledger(d).P.NVDA.qty});d=F.addTrade(d,s1);
 out.cash_now=F.ledger(d).cash;out.spendable_1M_ago=F.spendable(d,'2026-11-12');const tb=F.makeTrade(d,B.AAPL,'buy',{usd:out.spendable_1M_ago,px:300,date:'2026-11-12'});out.max_backdated_ok=F.checkTrade(d,tb)||'ok';
 const tb2=F.makeTrade(d,B.AAPL,'buy',{usd:out.spendable_1M_ago+0.01,px:300,date:'2026-11-12'});out.over_by_cent=F.checkTrade(d,tb2);
 // 5 oversell refused, not clamped
 let e={start:100000,trades:[]};e=F.addTrade(e,F.makeTrade(e,B.NVDA,'buy',{usd:1000,px:127.53}));const h=F.ledger(e).P.NVDA.qty;const o=F.makeTrade(e,B.NVDA,'sell',{qty:1000,px:127.53,held:h});out.oversell=F.checkTrade(e,o);
 return out});
console.log(JSON.stringify(r,null,1));
// 6 UI: typed amounts
await p.click('text=Buy (play money)');await p.waitForTimeout(300);const inp=p.locator('.modal input[inputmode=decimal]');
for(const v of ['-5','1e3','abc','0','250.50']){await inp.fill(v);await p.waitForTimeout(120);console.log('typed',JSON.stringify(v),'->',(await p.locator('.modal p.dn').innerText().catch(()=>'(no error)')),'| confirm disabled:',await p.locator('.modal button:has-text("Confirm buy")').isDisabled())}
console.log('ERR',errs);await b.close()})();
