const U='file://'+require('path').resolve(__dirname,'../dist/test.html');
const {chromium}=require('playwright-core');
(async()=>{const b=await chromium.launch({executablePath:(process.env.CHROME||'/usr/bin/google-chrome')});const p=await b.newPage({viewport:{width:+(process.env.W||1400),height:900}});
await p.goto(U);await p.waitForTimeout(2500);
const sp=p.locator('.mood-spark').first();let box=await sp.boundingBox();const pg0=await p.evaluate(()=>document.body.scrollHeight);
let shifts=0,heights=new Set();for(let i=0;i<=60;i++){const x=box.x+box.width*i/60,y=box.y+box.height/2;await p.mouse.move(x,y);await p.waitForTimeout(30);const nb=await sp.boundingBox();heights.add(Math.round(nb.y)+'/'+Math.round(nb.width)+'/'+await p.evaluate(()=>document.body.scrollHeight));if(Math.abs(nb.y-box.y)>0.5||Math.abs(nb.width-box.width)>0.5)shifts++;}
console.log('W',process.env.W||1400,'shifts',shifts,'states',[...heights].slice(0,6));await b.close()})();
