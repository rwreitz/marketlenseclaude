const U='file://'+require('path').resolve(__dirname,'../dist/test.html');
const {chromium}=require('playwright-core');
(async()=>{const b=await chromium.launch({executablePath:(process.env.CHROME||'/usr/bin/google-chrome'),args:['--no-sandbox']});const p=await b.newPage();const errs=[];p.on('pageerror',e=>errs.push(String(e)));
await p.goto(U);await p.waitForTimeout(2500);
const r=await p.evaluate(()=>{const out={};
 for(const id of ['SPY','NVDA','BTC','GC=F','ZC=F','ANT','BRK.B','HG','DX=F']){const a=__D.BY_ID[id];if(!a){out[id]='missing';continue}const c=__D.closesOf(a);const n=c.length;const F=__D.forecast(a,21);
  out[id]={n,px:c[n-1],d1:(c[n-1]/c[n-2]-1).toFixed(4),m1:(c[n-1]/c[n-22]-1).toFixed(3),y1:(c[n-1]/c[n-253]-1).toFixed(3),first:c[0],src:__D.srcOf(a).tag,er:F.er.toFixed(3),rr:F.rr.toFixed(2),score:F.score,nan:Array.from(c).some(x=>!isFinite(x))}}
 return out});
console.log(JSON.stringify(r,null,1));console.log('errs',errs);await b.close()})();
