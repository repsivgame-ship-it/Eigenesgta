import {chromium} from 'playwright';
import fs from 'node:fs/promises';
const part=Number(process.argv[2]||0),fps=6,seconds=30;
const b=await chromium.launch({headless:true,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-dev-shm-usage']});
const p=await b.newPage({viewport:{width:640,height:360},deviceScaleFactor:1});
let errors=[];p.on('pageerror',e=>errors.push(String(e)));p.setDefaultTimeout(180000);await fs.mkdir('frames',{recursive:true});
try{
 await p.goto('http://127.0.0.1:4173/?capture=1&quality=low',{waitUntil:'domcontentloaded'});
 await p.waitForFunction(()=>window.gameReady||window.assetError,{},{timeout:180000});
 if(!await p.evaluate(()=>window.gameReady))throw Error(await p.evaluate(()=>window.assetError));
 await p.evaluate(part=>{window.gameplayTime=0;window.gameplayStep=1/12;const a=gameplayCapture;const P=palmBay;P.keys.KeyW=false;document.getElementById('help').style.visibility='hidden';
 if(part===0){a.walk(10,13,0);P.keys.KeyW=true;}
 if(part===1){a.prepare(7,12,0,1);a.mission();P.keys.KeyW=true;}
 if(part===2){a.prepare(6,16,0,0);a.crossings();P.keys.KeyW=true;}
 if(part===3){a.prepare(6,-420,0,8);P.keys.KeyW=true;}
 if(part===4){a.prepare(-100,-480,0,12);P.keys.KeyW=true;}
 if(part===5){a.prepare(6,-1020,0,3);P.keys.KeyW=true;}
 },part);
 for(let i=0;i<seconds*fps;i++){
  const t=i/fps;
  const data=await p.evaluate(({part,t})=>{const a=gameplayCapture,P=palmBay,K=P.keys;
   if(part===0&&t>=2&&t<2.17){K.KeyW=false;P.enter();K.KeyW=true;}
   if(part===0&&t>=18&&t<18.17){K.KeyW=false;P.enter();K.KeyW=true;}
   if(part===3&&t>=10&&t<10.17)P.toggleView();if(part===3&&t>=19&&t<19.17)P.toggleView();
   if(part===4&&t>=14&&t<14.17){K.KeyW=false;P.enter();K.KeyW=true;}
   if(part===5&&t>=12&&t<12.17)window.gameplayCamera='side';if(part===5&&t>=20&&t<20.17)window.gameplayCamera=null;
   // Fixed simulation steps independent of how fast the CPU renders.
   window.gameplayStep=1/12;window.skipGameplayRender=true;window.gameplayTime=t; a.step();
   window.skipGameplayRender=false;window.gameplayTime=t+1/12;a.step();const src=a.renderer.domElement;
   let c=window.outputCanvas;if(!c){c=document.createElement('canvas');c.width=640;c.height=360;window.outputCanvas=c;}const g=c.getContext('2d');g.drawImage(src,0,0,640,360);
   g.fillStyle='rgba(20,25,32,.65)';g.fillRect(10,10,205,50);g.fillStyle='white';g.font='bold 17px Arial';g.fillText('PALM BAY',18,29);g.font='12px Arial';g.fillText(document.getElementById('mode').textContent,18,44);g.fillStyle='white';g.font='11px Arial';g.fillText(document.getElementById('mission').textContent,18,57);
   g.save();g.beginPath();g.arc(57,306,45,0,Math.PI*2);g.clip();g.drawImage(document.getElementById('mini'),12,261,90,90);g.restore();g.strokeStyle='white';g.lineWidth=2;g.beginPath();g.arc(57,306,45,0,Math.PI*2);g.stroke();
   return c.toDataURL('image/jpeg',.84).split(',')[1];
  },{part,t});
  await fs.writeFile('frames/'+String(i).padStart(5,'0')+'.jpg',Buffer.from(data,'base64'));
  if(i%30===0)console.log('FRAME',part,i);
 }
 const report=await p.evaluate(()=>({mode:palmBay.mode,cash:gameplayCapture.cash,hits:gameplayCapture.hits,mission:document.getElementById('mission').textContent}));
 await fs.writeFile('report.json',JSON.stringify({...report,part,errors,frames:seconds*fps,fps},null,2));console.log('REPORT',JSON.stringify(report));if(errors.length)throw Error(errors.join('\n'));
}finally{await b.close()}
