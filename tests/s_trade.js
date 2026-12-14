const U='file://'+require('path').resolve(__dirname,'../dist/test.html');
module.exports=async(fr,page,out)=>{
 await fr.evaluate(()=>location.hash='asset-NVDA');await page.waitForTimeout(2500);
 await fr.locator('text=Buy (play money)').first().click();await page.waitForTimeout(800);await page.screenshot({path:out+'/1.png'});
 await fr.locator('text=Confirm buy').first().click();await page.waitForTimeout(1500);await page.screenshot({path:out+'/2.png'});
 await fr.evaluate(()=>location.hash='portfolio');await page.waitForTimeout(2500);
 console.log('PF:',(await fr.locator('body').innerText()).slice(500,1100).replace(/\n/g,' | '));await page.screenshot({path:out+'/3.png'});
 await page.reload();await page.waitForTimeout(9000);const f2=page.frames().find(f=>f.url().includes('/_f/'));await f2.evaluate(()=>location.hash='portfolio');await page.waitForTimeout(3000);
 console.log('AFTER RELOAD:',(await f2.locator('body').innerText()).slice(500,900).replace(/\n/g,' | '));}
