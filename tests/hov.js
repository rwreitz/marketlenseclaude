const U='file://'+require('path').resolve(__dirname,'../dist/test.html');
const {chromium}=require('playwright-core');
(async()=>{const b=await chromium.launch({executablePath:(process.env.CHROME||'/usr/bin/google-chrome')});const p=await b.newPage({viewport:{width:1400,height:1000}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(U+'#asset-'+(process.argv[2]||'NVDA'));await p.waitForTimeout(2500);
const svg=p.locator('.chartbox svg').first();const bx=await svg.boundingBox();let shown=0,last='',shotDone=false;
for(let i=2;i<=98;i+=1){await p.mouse.move(bx.x+bx.width*i/100,bx.y+200);await p.waitForTimeout(25);const t=await p.locator('.ntip').first().evaluate(e=>e.style.display!=='none'?e.innerText:'');if(t){shown++;if(t!==last){last=t;console.log('@'+i+'%:',t.replace(/\n/g,' | ').slice(0,260));if(!shotDone){await p.locator('.chartbox').first().screenshot({path:'/tmp/hov.png'});shotDone=true;await p.mouse.click(bx.x+bx.width*i/100,bx.y+200);await p.waitForTimeout(500);console.log('CLICK ->',(await p.locator('.modal').innerText().catch(()=>'no modal')).replace(/\n/g,' | ').slice(0,160));await p.keyboard.press('Escape');await p.waitForTimeout(300)}}}}
console.log('positions with card',shown);const hs=p.locator('.ev.hot');console.log('hotspots',await hs.count());if(await hs.count()){await hs.first().hover();await p.waitForTimeout(200);console.log('marker hover card:',await p.locator('.ntip').first().evaluate(e=>e.style.display))}
console.log('ERR',errs);await b.close()})();
