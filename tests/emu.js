const U='file://'+require('path').resolve(__dirname,'../dist/test.html');
const {spawn}=require('node:child_process');const readline=require('node:readline');const fs=require('fs');
const {chromium}=require('/opt/node-tools/node_modules/playwright-core');
const S="/opt/frame-emulator/sets/83b8dde791e7d89f74eb5e8d216844c84d0d671ed087bf2d0335a03ff98be9fb/";
const out=fs.mkdtempSync('/opt/frame-emulator/run/look-');
const srv=spawn('/usr/local/bin/frame-emulator',['serve','/tmp/ml/emu/index.html','--shell-dir',S+'shell','--runtime-dir',S+'runtime','--caps',process.env.CAPS||'sample,db,user,downloads','--contract','0.2.110'],{stdio:['ignore','pipe','inherit']});
const rl=readline.createInterface({input:srv.stdout});
rl.once('line',async line=>{const ready=JSON.parse(line);const errs=[];try{
 const b=await chromium.connectOverCDP(ready.cdp);const page=await b.contexts()[0].newPage();
 page.on('console',m=>m.type()==='error'&&errs.push(m.text().slice(0,200)));page.on('pageerror',e=>errs.push('uncaught '+String(e).slice(0,300)));
 await page.goto(ready.shellUrl);await page.waitForTimeout(9000);
 const fr=page.frames().find(f=>f.url().startsWith(ready.contentOrigin+'/_f/'));
 const steps=require(process.argv[2]);await steps(fr,page,out);
 console.log(JSON.stringify({out,errs:errs.slice(0,15)}));}catch(e){console.log('FAIL',e.message.split('\n')[0],errs)}finally{srv.kill('SIGTERM');process.exit(0)}});
