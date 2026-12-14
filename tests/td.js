const U='file://'+require('path').resolve(__dirname,'../dist/test.html');
const {chromium}=require('playwright-core');
const mode=process.argv[2]||'batch';
(async()=>{const b=await chromium.launch({executablePath:(process.env.CHROME||'/usr/bin/google-chrome'),args:['--no-sandbox']});const p=await b.newPage({viewport:{width:1300,height:900}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.addInitScript(mode=>{localStorage.setItem('ml.portfolio',JSON.stringify({start:100000,trades:[{id:'NVDA',side:'buy',qty:10,px:127.53,date:'2026-12-11',ts:Date.now()}]}));
 let calls=0;window.__calls=[];
 const mcp={describeTool:async(s,t)=>({name:t,inputSchema:{type:'object',properties:{symbol:{type:'string'},outputsize:{type:'number'}},required:['symbol']}}),
  callTool:async(s,t,input)=>{window.__calls.push(t+':'+JSON.stringify(input));if(mode==='noconn')throw {code:'server_not_connected',message:'not connected'};
   if(t==='get_api_usage')return{content:[{type:'text',text:'{"current_usage":1,"plan_limit":8}'}],payload:{}};
   if(t==='get_quote'){calls++;if(calls>3)throw {code:'tool_error',message:'You have run out of API credits for the current minute.'};const syms=input.symbol.split(',');const mk=s=>({symbol:s,name:s,datetime:'2026-12-14',close:(s==='NVDA'?'140.10':s==='BTC/USD'?'51000':'100.5'),previous_close:(s==='NVDA'?'138.00':'99.0'),percent_change:'1.5'});
    if(mode==='single'){const q=mk(syms[0]);return{content:[{type:'text',text:JSON.stringify(q)}],payload:q}}
    const o={};syms.forEach(s=>o[s]=mk(s));return{content:[{type:'text',text:JSON.stringify(o)}],payload:o}}
   if(t==='get_company_news')return{content:[{type:'text',text:JSON.stringify({data:[{title:'Nvidia misses revenue estimates as data center sales slow',source:'Reuters',datetime:'2026-12-14 08:00:00',url:'https://example.com/a'}]})}]};
   throw {code:'tool_error',message:'unknown'}}};
 window.claude={use:async n=>n==='mcp'?mcp:null};},mode);
await p.goto(U+'#asset-NVDA');await p.waitForTimeout(5000);
console.log('status:',await p.locator('.status').innerText());
console.log('calls:',(await p.evaluate(()=>window.__calls)).map(s=>s.slice(0,80)).join(' | '));
console.log('asset:',(await p.locator('.wrap').nth(1).innerText()).slice(0,220).replace(/\n/g,' | '));
const D=await p.evaluate(()=>{const a=window.__D.BY_ID.NVDA;const c=window.__D.closesOf(a);return {last:c[c.length-1],prev:c[c.length-2],cache:Object.keys(JSON.parse(localStorage.getItem('ml.quotes')||'{}')).length}});console.log(JSON.stringify(D));
await p.reload();await p.waitForTimeout(800);console.log('after reload (cached, before network):',(await p.locator('.wrap').nth(1).innerText()).slice(0,120).replace(/\n/g,' | '));
if(mode==='noconn'){await p.locator('button[aria-label="Refresh data"]').click();await p.waitForTimeout(1500);console.log('modal:',(await p.locator('.modal').innerText().catch(()=>'none')).slice(0,200))}
console.log('ERR',errs);await b.close()})();
