import {chromium} from 'playwright';import fs from 'node:fs/promises';
const b=await chromium.launch({headless:true,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-dev-shm-usage']});
const p=await b.newPage({viewport:{width:960,height:540},deviceScaleFactor:1});
p.setDefaultTimeout(180000);let errors=[];p.on('pageerror',e=>errors.push(String(e)));
const fps=12;let count=0,time=0;
await fs.mkdir('trailer-frames',{recursive:true});
try{
await p.goto('http://127.0.0.1:4173/?capture=1&quality=low',{waitUntil:'domcontentloaded'});
await p.waitForFunction(()=>window.gameReady||window.assetError,{},{timeout:180000});
if(!await p.evaluate(()=>window.gameReady))throw Error(await p.evaluate(()=>window.assetError));
await p.evaluate(()=>{window.trailerTime=0;window.trailerStep=0;for(const id of ['hud','mini','help','touch'])document.getElementById(id).style.visibility='hidden';});
async function scene(name,seconds,setup,shot){
 if(setup)await p.evaluate(setup);
 for(let i=0;i<Math.round(seconds*fps);i++){
 const t=i/fps;time+=1/fps;
 const data=await p.evaluate(({t,time,shot,fps})=>{window.trailerStep=1/fps;window.trailerTime=time;const fn=eval('('+shot+')');window.trailerCamera=fn(t);window.captureFrame();return window.trailerAPI.renderer.domElement.toDataURL('image/jpeg',.91).split(',')[1]},{t,time,shot:shot.toString(),fps});
 await fs.writeFile('trailer-frames/'+String(count++).padStart(5,'0')+'.jpg',Buffer.from(data,'base64'));
 }
 console.log('SHOT',name,count);
}
await scene('coast',4,()=>{palmBay.player.position.set(12,0,15);},t=>({pos:[35-t*2,22-t*.8,55-t*5],target:[-5,4,-35-t*4]}));
await scene('street',3,()=>{palmBay.player.position.set(-11,0,10)},t=>({pos:[-5,2.4,22-t*4],target:[-21,3,-14-t*4]}));
await scene('beach',3,()=>{palmBay.player.position.set(35,0,-18)},t=>({pos:[42+t*2,5.5,-8-t*4],target:[29,2.5,-44-t*4]}));
await scene('keys',3,()=>{palmBay.player.position.set(210,0,-535)},t=>({pos:[243-t*5,26, -490-t*4],target:[202,3,-565]}));
await scene('downtown',3,()=>{palmBay.player.position.set(-110,0,-410)},t=>({pos:[-77-t*4,25,-368-t*6],target:[-170,13,-480]}));
await scene('walk to car',3,()=>{palmBay.player.position.set(10.2,0,13);trailerAPI.setYaw(0);palmBay.keys.KeyW=true;},t=>{const a=palmBay.player.position;return {pos:[a.x+3,2.6,a.z+5],target:[a.x,1.15,a.z-2]};});
await p.evaluate(()=>{palmBay.keys.KeyW=false;palmBay.enter();if(palmBay.mode!=='drive')throw Error('Car entry failed');trailerAPI.setYaw(0);trailerAPI.mission();palmBay.keys.KeyW=true;});
await scene('delivery',6,null,t=>{const a=trailerAPI.car.position;return {pos:[a.x+5,3.8,a.z+9],target:[a.x,1.5,a.z-5]};});
await scene('delivery front',2,null,t=>{const a=trailerAPI.car.position;return {pos:[a.x-4,2.2,a.z-9],target:[a.x,1.1,a.z]};});
const report=await p.evaluate(()=>({mode:palmBay.mode,cash:trailerAPI.cash,mission:document.getElementById('mission').textContent}));
await fs.writeFile('mission.json',JSON.stringify({...report,errors,frames:count,fps},null,2));
console.log('MISSION',JSON.stringify(report));if(report.cash<150)throw Error('Mission not completed');
await p.evaluate(()=>{palmBay.keys.KeyW=false;});
await scene('closing',4,null,t=>{const a=trailerAPI.car.position;return {pos:[a.x+20+t*4,12+t*2,a.z+24+t*2],target:[a.x-12,5,a.z-45]};});
await fs.writeFile('mission.json',JSON.stringify({...report,errors,frames:count,fps},null,2));if(errors.length)throw Error(errors.join('\n'));
}finally{await b.close()}
