const U='file://'+require('path').resolve(__dirname,'../dist/test.html');
const {chromium}=require('playwright-core');const mode=process.argv[2]||'mock';
(async()=>{const b=await chromium.launch({executablePath:(process.env.CHROME||'/usr/bin/google-chrome'),args:['--no-sandbox']});const p=await b.newPage({viewport:{width:1400,height:900}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.addInitScript(mode=>{if(sessionStorage.x)return;sessionStorage.x=1;localStorage.clear();localStorage.setItem('ml.portfolio',JSON.stringify({start:100000,trades:[{id:'NVDA',side:'buy',qty:10,px:127.53,date:'2026-12-11',ts:Date.now()},{id:'AAPL',side:'buy',qty:5,px:200,date:'2026-12-11',ts:Date.now()},{id:'BTC',side:'buy',qty:0.1,px:90000,date:'2026-12-11',ts:Date.now()}]}));
 if(mode!=='mock')return;window.__calls=[];
 const mcp={describeTool:async(s,t)=>({name:t,inputSchema:{type:'object',properties:{symbol:{type:'string'}},required:['symbol']}}),
  callTool:async(s,t,input)=>{window.__calls.push(t+':'+JSON.stringify(input));
   if(t==='get_api_usage')return{content:[{type:'text',text:'{"current_usage":1}'}]};
   if(t==='get_quote'){const o={};input.symbol.split(',').forEach(s=>o[s]={symbol:s,datetime:'2026-12-14',close:(s==='NVDA'?'128':s==='AAPL'?'201':'100'),previous_close:'99'});return{content:[{type:'text',text:JSON.stringify(o)}]}}
   if(t==='get_company_news')return{content:[{type:'text',text:JSON.stringify({data:input.symbol==='NVDA'?[{title:'Nvidia misses revenue estimates as data center sales slow',source:'Reuters',datetime:'2026-12-14',url:'https://example.com/a'},{title:'Nvidia shares tumble after downgrade on China export curbs',source:'Bloomberg',datetime:'2026-12-13',url:'https://example.com/b'}]:[]})}]};
   if(t==='get_earnings')return{content:[{type:'text',text:JSON.stringify({meta:{symbol:input.symbol},earnings:[{date:input.symbol==='AAPL'?'2026-12-29':'2027-02-25',time:'After Hours',eps_estimate:input.symbol==='AAPL'?2.41:0.92,eps_actual:null},{date:'2026-10-30',time:'After Hours',eps_estimate:1.7,eps_actual:1.85}]})}]};
   throw {code:'tool_error',message:'unknown'}}};
 window.claude={use:async n=>n==='mcp'?mcp:null};},mode);
await p.goto(U+'#portfolio');await p.waitForTimeout(6000);
if(mode==='mock')console.log('calls',(await p.evaluate(()=>window.__calls)).join(' | ').slice(0,400));
console.log('earn store',await p.evaluate(()=>localStorage.getItem('ml.earn')));
const rows=await p.locator('tr:has(.pfi)').evaluateAll(rs=>rs.map(r=>r.querySelector('td').textContent.trim()+' :: '+[...r.querySelectorAll('.pfi')].map(x=>x.getAttribute('title')).join(' / ')));console.log(rows.join('\n'));
await p.locator('table').first().screenshot({path:'/tmp/pfi_t.png'});
const w=p.locator('.pfi.warn').first();if(await w.count()){await w.click();await p.waitForTimeout(400);console.log('SENT MODAL:',(await p.locator('.modal').innerText()).replace(/\n+/g,' | ').slice(0,700));await p.locator('.modal .box').screenshot({path:'/tmp/pfi_s.png'});await p.keyboard.press('Escape');await p.waitForTimeout(300)}
const e=p.locator('.pfi.info').first();if(await e.count()){await e.click();await p.waitForTimeout(400);console.log('EARN MODAL:',(await p.locator('.modal').innerText()).replace(/\n+/g,' | ').slice(0,700));await p.locator('.modal .box').screenshot({path:'/tmp/pfi_e.png'})}
console.log('ERR',errs);await b.close()})();
