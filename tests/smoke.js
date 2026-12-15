const U0='file://'+require('path').resolve(__dirname,'../dist/test.html');
const {chromium}=require('playwright-core');
(async()=>{const b=await chromium.launch({executablePath:(process.env.CHROME||'/usr/bin/google-chrome'),args:['--no-sandbox']});const p=await b.newPage({viewport:{width:1300,height:900}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
const F=process.argv[2]||U0;
for(const r of ['','#discover','#stocks','#crypto','#futures','#metals','#ipos','#investors','#asset-NVDA','#asset-BTC','#portfolio','#report','#compete','#favorites','#recent']){await p.goto('about:blank');await p.goto(F+r);await p.waitForTimeout(1800);const t=await p.locator('body').innerText();console.log((r||'home').padEnd(12),/Error:/.test(t)?'ERROR '+t.match(/Error:.{0,80}/)[0]:'ok '+t.length)}
console.log('ERR',errs);await b.close()})();
