const U='file://'+require('path').resolve(__dirname,'../dist/test.html');
const {chromium}=require('playwright-core');const seed=require('./seed.json');
(async()=>{const b=await chromium.launch({executablePath:(process.env.CHROME||'/usr/bin/google-chrome')});const p=await b.newPage({viewport:{width:+(process.env.W||1400),height:900}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.addInitScript(s=>{if(!sessionStorage.x){for(const k in s)localStorage.setItem('ml.'+k,JSON.stringify(s[k]));sessionStorage.x=1}},seed);
await p.goto(U+'#portfolio');await p.waitForTimeout(2500);
const d=p.locator('details:has(summary:has-text("Trade log"))');await d.locator('summary').click();await p.waitForTimeout(400);
const rows=await d.locator('tr').evaluateAll(rs=>rs.map(r=>[...r.children].map(c=>c.textContent.trim()).join(' | ')));console.log(rows.join('\n'));
const cols=await d.locator('tr').evaluateAll(rs=>rs.map(r=>r.children.length));console.log('cells per row',cols.join(','));
await d.scrollIntoViewIfNeeded();await d.screenshot({path:'/tmp/tlog.png'});console.log('ERR',errs);await b.close()})();
