const U0='file://'+require('path').resolve(__dirname,'../dist/test.html');
const {chromium}=require('playwright-core');
(async()=>{const b=await chromium.launch({executablePath:(process.env.CHROME||'/usr/bin/google-chrome'),args:['--no-sandbox']});const p=await b.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(U0+'#discover');await p.waitForTimeout(2000);
const r=await p.evaluate(()=>{const D=__D;const out={};for(const h of [1,5,21,63,252,1260]){const F=D.UNIVERSE.map(a=>D.forecast(a,h));const pu=F.map(f=>f.pUp).sort((x,y)=>x-y),rr=F.map(f=>f.rr).sort((x,y)=>x-y);const q=(A,f)=>+A[Math.floor(f*(A.length-1))].toFixed(2);
 const eg={};F.forEach(f=>{eg[f.edge.g]=f.edge.label+' '+(f.edge.hit!=null?Math.round(f.edge.hit*100)+'/'+Math.round(f.edge.bar*100)+' n'+f.edge.n:'')});out[h]={pUp:[q(pu,0),q(pu,.5),q(pu,1)],rr:[q(rr,0),q(rr,.5),q(rr,1)],edge:eg}}
 const N=D.forecast(D.BY_ID.NVDA,21),K=D.forecast(D.BY_ID.KO,1260),T=D.forecast(D.BY_ID.BTC,21);out.NVDA1M={er:N.er,pUp:N.pUp,p10:N.p10,p50:N.p50,p90:N.p90,stop:N.stop,target:N.target,rr:N.rr,px:N.px};out.KO5Y={er:K.er,pUp:K.pUp};out.BTC1M={er:T.er,pUp:T.pUp,p10:T.p10,p90:T.p90,px:T.px};
 return out});console.log(JSON.stringify(r,null,0).replace(/\},"/g,'},\n"'));console.log('ERR',errs);await b.close()})();
