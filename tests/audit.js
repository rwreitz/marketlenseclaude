const U='file://'+require('path').resolve(__dirname,'../dist/test.html');
const {chromium}=require('playwright-core');
(async()=>{const b=await chromium.launch({executablePath:(process.env.CHROME||'/usr/bin/google-chrome'),args:['--no-sandbox']});
const p=await b.newPage({viewport:{width:1300,height:900}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
const sig=async(sel)=>p.evaluate(s=>{const r=document.querySelector(s)||document.body;let t=r.innerText;r.querySelectorAll('svg path,svg circle,svg rect').forEach((e,i)=>{if(i<4000)t+=(e.getAttribute('d')||'').length+','+(e.getAttribute('cx')||'')+(e.getAttribute('width')||'')});return t},sel);
const res=[];
async function test(name,hash,area,actions){await p.goto(U+'#'+hash);await p.waitForTimeout(1800);let prev=await sig(area);
 for(const [label,fn] of actions){try{await fn();}catch(e){res.push(name+' | '+label+' | ACTION FAIL '+e.message.split('\n')[0]);continue}await p.waitForTimeout(700);const s=await sig(area);res.push(name+' | '+label+' | '+(s===prev?'NO CHANGE':'changed'));prev=s}}
const clickN=(sel,n)=>()=>p.locator(sel).nth(n).click();
const selN=(sel,n,v)=>()=>p.locator(sel).nth(n).selectOption(String(v));
// Discover
const P=['1D','1W','1M','3M','6M','1Y','2Y','3Y','4Y','5Y'];
await test('Discover horizon','discover','body',P.map((k,i)=>[k,clickN('.hz .ticks button',i)]));
await test('Discover side panel horizon','discover','.side',P.map((k,i)=>[k,clickN('.hz .ticks button',i)]));
await test('Discover topN','discover','.split',[[25,selN('.pageh select',0,25)],[50,selN('.pageh select',0,50)],[10,selN('.pageh select',0,10)]]);
await test('Discover risk','discover','.split',[['cons',selN('.pageh select',1,'conservative')],['aggr',selN('.pageh select',1,'aggressive')]]);
await test('Discover minRR','discover','.split',[['1.5',selN('.pageh select',2,'1.5')],['any',selN('.pageh select',2,'0')]]);
await test('Discover chips','discover','.split',[0,1,2,3,4,5].map(i=>['chip'+i,clickN('.hz .chip',i)]));
for(const [v,vi] of [['list',1],['bars',2],['tree',3],['scatter',4]]){
 await test('Discover view '+v+' horizon','discover','.split',[['view',clickN('.split .seg button',vi)],...['1D','1Y','5Y'].map(k=>[k,clickN('.hz .ticks button',P.indexOf(k))])]);}
await test('Discover list sort','discover','.split',[['list',clickN('.split .seg button',1)],...['er','rr','pUp','day','score'].map(v=>[v,selN('.split select',0,v)])]);
await test('Stocks tab horizon','stocks','body',['1D','6M','5Y'].map(k=>[k,clickN('.hz .ticks button',P.indexOf(k))]));
await test('Crypto tab horizon','crypto','body',['1D','6M','5Y'].map(k=>[k,clickN('.hz .ticks button',P.indexOf(k))]));
await test('Futures tab horizon','futures','body',['1D','6M','5Y'].map(k=>[k,clickN('.hz .ticks button',P.indexOf(k))]));
await test('Metals tab horizon','metals','body',['1D','6M','5Y'].map(k=>[k,clickN('.hz .ticks button',P.indexOf(k))]));
await test('Mood back','discover','.mood',[0,1,2,3,4,5].map(i=>['b'+i,clickN('.mood-back button',(i+1)%6)]));
// Asset
const R=['1M','3M','6M','1Y','2Y','5Y','Max'];
await test('Asset range','asset-NVDA','.chartbox',R.map((k,i)=>[k,clickN('.seg[aria-label=Range] button',i)]));
await test('Asset chart type','asset-NVDA','.chartbox',['candle','ohlc','heikin','line','baseline','area'].map(v=>[v,()=>p.locator('select[aria-label="Chart type"]').selectOption(v)]));
await test('Asset horizon','asset-NVDA','body',P.map(k=>[k,()=>p.locator('.wrap select').nth(1).selectOption(k)]));
await test('Asset indicators','asset-NVDA','.chartbox',[0,1,2,3,4,5,6,7].map(i=>['ind'+i,clickN('.seg[aria-label=Indicators] button',i)]));
await test('Asset IPO ANT','asset-ANT','.chartbox',R.map((k,i)=>[k,clickN('.seg[aria-label=Range] button',i)]));
// Investors
await test('Investors tabs','investors','body',[0,1,2,3,4].map(i=>['tab'+i,clickN('.seg[role=tablist] button',i)]));
for(let t=0;t<5;t++)await test('Investors tab'+t+' period/top','investors','.split',[['tab',clickN('.seg[role=tablist] button',t)],...['1M','3M','YTD','3Y','1Y'].map(v=>[v,selN('.wrap select',1,v)]),...[5,15,25].map(n=>['top'+n,selN('.wrap select',0,n)])]);
await test('IPOs horizon','ipos','body',['1D','6M','5Y'].map(k=>[k,clickN('.hz .ticks button, .ticks button, select',P.indexOf(k))]));
console.log(res.join('\n'));console.log('ERRORS',errs.slice(0,10).join('\n'));await b.close()})();
