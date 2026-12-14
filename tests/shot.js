const U='file://'+require('path').resolve(__dirname,'../dist/test.html');
const {chromium}=require('./t/node_modules/playwright-core');
(async()=>{const b=await chromium.launch({executablePath:(process.env.CHROME||'/usr/bin/google-chrome'),args:['--no-sandbox']});
const p=await b.newPage({viewport:{width:+(process.env.W||1300),height:900}});const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
const steps=process.argv.slice(2);if(process.env.SEED)await p.addInitScript(s=>{const o=JSON.parse(s);for(const k in o)localStorage.setItem('ml.'+k,JSON.stringify(o[k]))},require('fs').readFileSync(process.env.SEED,'utf8'));
await p.goto(U+(steps[0]||''));await p.waitForTimeout(2500);
for(const s of steps.slice(1)){ if(s.startsWith('fill:')){const i=s.lastIndexOf('=');const sel=s.slice(5,i),v=s.slice(i+1);await p.fill(sel,v).catch(e=>errs.push('fill '+e.message))} else if(s.startsWith('click:'))await p.click(s.slice(6)).catch(e=>errs.push('click '+e.message)); else if(s.startsWith('hash:'))await p.evaluate(h=>location.hash=h,s.slice(5)); await p.waitForTimeout(1200)}
await p.screenshot({path:process.env.OUT||'/tmp/ml/shot.png',fullPage:!!process.env.FULL});console.log('ERR',errs.slice(0,8).join('\n'));await b.close()})();
