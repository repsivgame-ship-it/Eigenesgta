import {chromium} from 'playwright';
import fs from 'node:fs/promises';
const out='capture';await fs.mkdir(out,{recursive:true});
const browser=await chromium.launch({headless:true,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-dev-shm-usage']});
const ctx=await browser.newContext({viewport:{width:960,height:540},recordVideo:{dir:out,size:{width:960,height:540}}});
const p=await ctx.newPage();const errors=[];p.on('pageerror',e=>errors.push(String(e)));p.on('console',m=>{if(m.type()==='error'&&/texture|image|GLTFLoader/i.test(m.text()))errors.push(m.text());});
try{
 await p.goto('http://127.0.0.1:4173',{waitUntil:'domcontentloaded'});
 await p.waitForFunction(()=>window.gameReady||window.assetError,{},{timeout:120000});
 if(!await p.evaluate(()=>window.gameReady))throw Error(await p.evaluate(()=>window.assetError));
 const report=await p.evaluate(()=>({...window.assetReport,buildings:window.palmBay.buildings.length,people:window.palmBay.people.length,traffic:window.palmBay.traffic.length}));
 console.log('ASSETS',JSON.stringify(report));await p.waitForTimeout(1400);
 await p.screenshot({path:out+'/street.png'});
 await p.keyboard.press('KeyC');await p.waitForTimeout(3400);await p.screenshot({path:out+'/overview.png'});await p.evaluate(()=>{window.palmBay.player.position.set(-110,0,-410)});await p.waitForTimeout(1700);await p.screenshot({path:out+'/downtown.png'});await p.evaluate(()=>{window.palmBay.player.position.set(55,0,5)});await p.waitForTimeout(1700);await p.screenshot({path:out+'/beach.png'});await p.evaluate(()=>{window.palmBay.player.position.set(10,0,13)});
 await p.keyboard.press('KeyC');await p.waitForTimeout(1000);
 const start=await p.evaluate(()=>window.palmBay.player.position.z);
 await p.keyboard.down('KeyW');await p.waitForFunction(s=>window.palmBay.player.position.z<s-1.0,start,{timeout:35000});await p.keyboard.up('KeyW');
 const walked=await p.evaluate(s=>window.palmBay.player.position.z<s-.5,start);if(!walked)throw Error('Walking did not move');
 await p.keyboard.press('KeyE');await p.waitForTimeout(400);const entered=await p.evaluate(()=>window.palmBay.mode==='drive');if(!entered)throw Error('Entering car failed');
 await p.keyboard.press('KeyM');await p.keyboard.down('KeyW');await p.waitForTimeout(6500);await p.keyboard.up('KeyW');await p.waitForTimeout(500);
 await p.screenshot({path:out+'/drive.png'});
 await p.keyboard.press('KeyE');await p.waitForTimeout(600);const exited=await p.evaluate(()=>window.palmBay.mode==='walk');if(!exited)throw Error('Exiting car failed');
 await fs.writeFile(out+'/test.json',JSON.stringify({...report,walked,entered,exited,errors},null,2));
 if(errors.length)throw Error(errors.join('\n'));
}finally{const video=p.video();await ctx.close();await video.saveAs(out+'/gameplay.webm');await browser.close();}
