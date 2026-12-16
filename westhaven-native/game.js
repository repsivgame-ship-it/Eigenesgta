import * as T from 'three';
const $=id=>document.getElementById(id);
const scene=new T.Scene();scene.background=new T.Color(0x9ebdce);scene.fog=new T.Fog(0x9ebdce,130,650);
const camera=new T.PerspectiveCamera(65,innerWidth/innerHeight,.15,800);
const renderer=new T.WebGLRenderer({antialias:false,powerPreference:'high-performance'});renderer.setPixelRatio(Math.min(devicePixelRatio,1.25));renderer.setSize(innerWidth,innerHeight);renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.1;document.body.prepend(renderer.domElement);
const hemi=new T.HemisphereLight(0xd1e8ff,0x89796a,2.1),sun=new T.DirectionalLight(0xffe6c6,2.4);sun.position.set(-100,150,80);scene.add(hemi,sun);
let seed=39127;function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}const rr=(a,b)=>a+(b-a)*rand();
const clamp=T.MathUtils.clamp;const box=new T.BoxGeometry(1,1,1),cyl=new T.CylinderGeometry(1,1,1,10);
function mat(c,roughness=.85,metalness=0){return new T.MeshStandardMaterial({color:c,roughness,metalness})}
function texture(draw,w=256,h=256){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy());return t}
function noise(c,w,h,n,alpha){for(let i=0;i<n;i++){c.fillStyle=rand()<.5?'rgba(0,0,0,'+alpha+')':'rgba(255,255,255,'+alpha+')';c.fillRect(rr(0,w),rr(0,h),rr(1,4),rr(1,3))}}
const asphaltTex=texture((c,w,h)=>{c.fillStyle='#41454a';c.fillRect(0,0,w,h);noise(c,w,h,10000,.09);for(let i=0;i<32;i++){c.strokeStyle='#34383b45';c.beginPath();c.moveTo(rr(0,w),rr(0,h));c.lineTo(rr(0,w),rr(0,h));c.stroke()}});
asphaltTex.wrapS=asphaltTex.wrapT=T.RepeatWrapping;asphaltTex.repeat.set(28,28);
const ground=new T.Mesh(new T.PlaneGeometry(1600,1600),new T.MeshStandardMaterial({map:asphaltTex,roughness:1}));ground.rotation.x=-Math.PI/2;scene.add(ground);
const sidewalk=mat(0xb5b3aa),grass=mat(0x6a885b),line=mat(0xc9c5b5),yellow=mat(0xd5a657),roof=mat(0x686b68),dark=mat(0x282f34),treeMat=mat(0x527844),trunk=mat(0x6d5542),metal=mat(0x51585a);
const palette=['#b5aea1','#9d8e80','#b8b8b0','#8c9ca3','#c1bbb1','#9b7867'];
const facadeMats=palette.map((color,i)=>new T.MeshStandardMaterial({map:texture((c,w,h)=>{c.fillStyle=color;c.fillRect(0,0,w,h);noise(c,w,h,3200,.08);
 for(let y=0;y<8;y++){const yy=y*32;c.fillStyle='#24282b20';c.fillRect(0,yy+29,w,3);for(let x=0;x<8;x++){const xx=x*32; c.fillStyle='#464945';c.fillRect(xx+5,yy+5,22,23);const g=c.createLinearGradient(xx,yy,xx+28,yy+28);g.addColorStop(0,i===3?'#829ba8':'#657884');g.addColorStop(1,'#243b4b');c.fillStyle=g;c.fillRect(xx+7,yy+7,18,19);c.fillStyle='#c9d2cd50';c.fillRect(xx+15,yy+7,1,19);if(rand()<.13){c.fillStyle='#b9ac7955';c.fillRect(xx+7,yy+7,18,19)}}} 
 },256,256),roughness:.72,metalness:i===3?.16:0}));
const facadeGeo=box.clone();const uv=facadeGeo.attributes.uv;
// Each block has sidewalks; static buildings use instance batches, no per-building draw calls.
const B=96,N=7,L=B*N+48;const obstacles=[],blocks=[],batches=new Map(),tmp=new T.Object3D();
function batch(key,geometry,material,x,y,z,sx,sy,sz,rot=0){let a=batches.get(key);if(!a){a={geometry,material,items:[]};batches.set(key,a)}a.items.push([x,y,z,sx,sy,sz,rot]);}
function staticBox(key,material,x,y,z,sx,sy,sz,rot=0){batch(key,box,material,x,y,z,sx,sy,sz,rot)}
function tree(x,z){batch('trunks',cyl,trunk,x,1.5,z,.24,3,.24);batch('leaf',new T.IcosahedronGeometry(1,1),treeMat,x,4.1,z,2.5,3.1,2.5)}
for(let i=-N;i<=N;i++)for(let j=-N;j<=N;j++){
 const x=i*B,z=j*B;
 if(i<N&&j<N){
  const cx=x+B/2,cz=z+B/2,park=(i===0&&j===0)||(i===-3&&j===2)||(i===4&&j===-4);
  staticBox('walk',sidewalk,cx,.12,cz,73,.24,73);blocks.push({x:cx,z:cz,park});
  if(park){staticBox('parks',grass,cx,.26,cz,64,.1,64);staticBox('parkpath',sidewalk,cx,.33,cz,4,.06,64);staticBox('parkpath',sidewalk,cx,.33,cz,64,.06,4);for(let k=0;k<14;k++)tree(cx+rr(-28,28),cz+rr(-28,28));}
  else{
   for(let a=0;a<2;a++)for(let b=0;b<2;b++){
    const bx=cx+(a-.5)*35,bz=cz+(b-.5)*35,w=rr(24,30),d=rr(24,30),center=Math.hypot(i+.5,j+.5),h=center<3?rr(28,105):center<5?rr(12,48):rr(6,23);
    const k=Math.floor(rand()*facadeMats.length),m=facadeMats[k];batch('building'+k,facadeGeo,[m,m,roof,roof,m,m],bx,h/2+.24,bz,w,h,d);
    staticBox('rooftop',roof,bx,h+.55,bz,w+.5,.6,d+.5);
    if(h>30)staticBox('roofunit',dark,bx+4,h+1.6,bz-3,5,2,6);
    obstacles.push({x:bx,z:bz,hx:w/2,hz:d/2});
   }
   for(let k=0;k<3;k++){tree(cx-34,cz-25+k*24)}
  }
  for(const a of [-1,1]){batch('poles',cyl,metal,cx+a*35,3.4,cz+34,.09,6.8,.09);staticBox('lamps',metal,cx+a*35,6.8,cz+32,.16,.15,4);}
 }
 for(let k=0;k<5;k++){staticBox('yellow',yellow,x,.018,z+11+k*15,.12,.02,5);staticBox('yellow',yellow,x+11+k*15,.018,z,5,.02,.12)}
 if(i<N&&j<N){for(let k=0;k<6;k++){staticBox('cross',line,x-6+k*2.4,.022,z+9,1.1,.02,4);staticBox('cross',line,x+9,.022,z-6+k*2.4,4,.02,1.1)}}
}
for(const {geometry,material,items} of batches.values()){const mesh=new T.InstancedMesh(geometry,material,items.length);for(let i=0;i<items.length;i++){const [x,y,z,sx,sy,sz,r]=items[i];tmp.position.set(x,y,z);tmp.scale.set(sx,sy,sz);tmp.rotation.set(0,r,0);tmp.updateMatrix();mesh.setMatrixAt(i,tmp.matrix)}mesh.computeBoundingSphere();scene.add(mesh)}
function mesh(g,m,x,y,z,sx,sy,sz,parent){let o=new T.Mesh(g,m);o.position.set(x,y,z);o.scale.set(sx,sy,sz);parent.add(o);return o}
const wheels=mat(0x1e2224),glass=mat(0x283e4a,.18,.35),chrome=mat(0xb7bdbe,.26,.65),red=mat(0x9e2525),white=mat(0xe6e1d3),skin=mat(0xa57452),jeans=mat(0x25364b);
const cars=[];function makeCar(x,z,col,yaw=0,traffic=false){const g=new T.Group();scene.add(g);let body=mat(col,.34,.22);mesh(box,body,0,.62,0,1.9,.65,4.35,g);mesh(box,body,0,1.02,-.05,1.65,.32,2.25,g);mesh(box,glass,0,1.28,-.05,1.52,.47,1.85,g);mesh(box,body,0,1.53,-.05,1.57,.12,1.7,g);mesh(box,chrome,0,.43,2.17,1.75,.16,.08,g);mesh(box,chrome,0,.43,-2.17,1.75,.16,.08,g);for(const xx of [-.68,.68]){mesh(box,white,xx,.75,2.18,.38,.16,.06,g);mesh(box,red,xx,.75,-2.18,.38,.15,.06,g)}
 const ws=[];for(const xx of [-.96,.96])for(const zz of [-1.4,1.4]){let w=mesh(cyl,wheels,xx,.39,zz,.42,.25,.42,g);w.rotation.z=Math.PI/2;ws.push(w)}
 let o={g,x,z,yaw,speed:0,traffic,ws};cars.push(o);g.position.set(x,0,z);g.rotation.y=yaw;return o}
const car0=makeCar(3,6,0x287994,0);const car1=makeCar(-4,-15,0xb14b35,Math.PI);
const traffic=[];for(let i=0;i<14;i++){const horizontal=i%2===0,road=(i%9-4)*B;const c=makeCar(horizontal?rr(-L+20,L-20):road+3,horizontal?road+3:rr(-L+20,L-20),[0xa6a6a0,0x8e3031,0x3e596c,0x282f38][i%4],horizontal?Math.PI/2:0,true);c.speed=rr(7,13);traffic.push(c)}
function human(color){const g=new T.Group(),shirt=mat(color),legs=[];mesh(box,shirt,0,1.15,0,.46,.61,.27,g);mesh(new T.SphereGeometry(.16,12,8),skin,0,1.63,0,1,1,1,g);for(const side of [-1,1]){const l=new T.Group();l.position.set(side*.13,.84,0);g.add(l);mesh(box,jeans,0,-.35,0,.18,.69,.19,l);mesh(box,dark,0,-.71,.06,.21,.14,.31,l);legs.push(l);const a=new T.Group();a.position.set(side*.31,1.42,0);g.add(a);mesh(box,shirt,0,-.24,0,.15,.48,.16,a);mesh(box,skin,0,-.49,0,.14,.15,.14,a)}scene.add(g);return {g,legs}}
const player=human(0x264f66);let px=0,pz=3,py=0,vy=0,yaw=0,viewYaw=0,pitch=.22,activeCar=null,mode='foot',playing=false,paused=false,night=false,quality=1,camMode=0;
const npcs=[];for(let i=0;i<22;i++){let p=human([0x8d665a,0x3c596a,0xb0a38b,0x555a46][i%4]);p.x=(i%7-3)*B+9;p.z=rr(-180,180);p.dir=i%2?1:-1;p.phase=rr(0,6);npcs.push(p)}
const keys=new Set(),stick={x:0,y:0,id:null},held={gas:false,brake:false,sprint:false};let jump=false;const note=$('message');let msgUntil=0;function say(s){note.textContent=s;msgUntil=performance.now()+3600}
function hit(x,z,r=.5){if(Math.abs(x)>L-r||Math.abs(z)>L-r)return true;for(const b of obstacles)if(Math.abs(x-b.x)<b.hx+r&&Math.abs(z-b.z)<b.hz+r)return true;return false}
function nearest(){let a=null,d=5;for(const c of cars){const m=Math.hypot(c.x-px,c.z-pz);if(m<d&&Math.abs(c.speed)<2){a=c;d=m}}return a}
function toggleCar(){if(activeCar){if(Math.abs(activeCar.speed)>3){say('Zum Aussteigen anhalten.');return}const c=activeCar;px=c.x+Math.cos(c.yaw)*2;pz=c.z-Math.sin(c.yaw)*2;if(hit(px,pz)){px=c.x-Math.cos(c.yaw)*2;pz=c.z+Math.sin(c.yaw)*2}viewYaw=c.yaw;activeCar=null;mode='foot';player.g.visible=true;say('Zu Fuß');}else{const c=nearest();if(!c){say('Gehe zu einem geparkten Auto.');return}activeCar=c;c.traffic=false;mode='car';player.g.visible=false;viewYaw=c.yaw;say('Freie Fahrt');} $('foot').hidden=mode==='car';$('drive').hidden=mode==='foot';$('enter').textContent=activeCar?'AUSSTEIGEN':'EINSTEIGEN'}
function release(){keys.clear();for(const k in held)held[k]=false;stick.x=stick.y=0;stick.id=null;$('knob').style.transform='none'}
function pause(v){paused=v;$('pause').style.display=v?'grid':'none';if(v)release();$('hud').hidden=v||!playing}
function start(){playing=true;$('start').hidden=true;$('hud').hidden=false;say('Willkommen in Westhaven. Auto in der Nähe.');audioStart()}
$('play').onclick=start;$('resume').onclick=()=>pause(false);$('menu').onclick=()=>pause(true);$('enter').onclick=toggleCar;$('cam').onclick=()=>camMode=(camMode+1)%3;$('jump').onclick=()=>jump=true;
$('reset').onclick=()=>{if(activeCar){activeCar.x=3;activeCar.z=8;activeCar.speed=0;activeCar.yaw=0}else{px=0;pz=3;py=vy=0}viewYaw=0;pause(false)};
$('day').onclick=()=>{night=!night;scene.background.set(night?0x202c44:0x9ebdce);scene.fog.color.copy(scene.background);hemi.intensity=night ? .65 : 2.1;sun.intensity=night ? .2 : 2.4;$('clock').textContent=night?'22:00':'16:00'};
$('quality').onclick=()=>{quality=quality===1 ? .7 : 1;renderer.setPixelRatio(Math.min(devicePixelRatio,1.25)*quality);renderer.setSize(innerWidth,innerHeight);$('quality').textContent=quality===1?'GRAFIK: NORMAL':'GRAFIK: SPARSAM'};
for(const k of Object.keys(held)){let b=$(k);b.onpointerdown=e=>{e.preventDefault();b.setPointerCapture(e.pointerId);held[k]=true};for(const ev of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(ev,()=>held[k]=false)}
const st=$('stick');function stickMove(e){let r=st.getBoundingClientRect(),x=(e.clientX-r.left-r.width/2)/(r.width*.34),y=(e.clientY-r.top-r.height/2)/(r.height*.34),d=Math.max(1,Math.hypot(x,y));stick.x=x/d;stick.y=-y/d;$('knob').style.transform='translate('+stick.x*r.width*.29+'px,'+(-stick.y*r.height*.29)+'px)'}
st.onpointerdown=e=>{if(stick.id!==null)return;stick.id=e.pointerId;st.setPointerCapture(e.pointerId);stickMove(e)};st.onpointermove=e=>{if(e.pointerId===stick.id)stickMove(e)};for(const ev of ['pointerup','pointercancel','lostpointercapture'])st.addEventListener(ev,e=>{if(e.pointerId===stick.id){stick.id=null;stick.x=stick.y=0;$('knob').style.transform='none'}});
let look=null;renderer.domElement.onpointerdown=e=>{if(!playing||paused)return;look={id:e.pointerId,x:e.clientX,y:e.clientY};renderer.domElement.setPointerCapture(e.pointerId)};renderer.domElement.onpointermove=e=>{if(look?.id===e.pointerId){viewYaw-=(e.clientX-look.x)*.006;pitch=clamp(pitch+(e.clientY-look.y)*.003,-.2,.7);look.x=e.clientX;look.y=e.clientY}};for(const ev of ['pointerup','pointercancel','lostpointercapture'])renderer.domElement.addEventListener(ev,e=>{if(look?.id===e.pointerId)look=null});
addEventListener('keydown',e=>{keys.add(e.code);if(!e.repeat){if(e.code==='KeyF')toggleCar();if(e.code==='Space')jump=true;if(e.code==='Escape'&&playing)pause(!paused);if(e.code==='KeyC')camMode=(camMode+1)%3;if(e.code==='Enter'&&!playing)start()}if(['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code))e.preventDefault()});addEventListener('keyup',e=>keys.delete(e.code));addEventListener('blur',release);document.addEventListener('visibilitychange',()=>{if(document.hidden)release()});addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight)});
let ac,osc,gain;function audioStart(){try{ac=new (window.AudioContext||window.webkitAudioContext)();osc=ac.createOscillator();gain=ac.createGain();osc.type='triangle';osc.frequency.value=45;gain.gain.value=0;osc.connect(gain);gain.connect(ac.destination);osc.start();ac.resume()}catch{}}
const mctx=$('map').getContext('2d');function map(){const s=160,scale=.35,x=activeCar?.x??px,z=activeCar?.z??pz;mctx.fillStyle='#29383b';mctx.fillRect(0,0,s,s);mctx.save();mctx.translate(80,80);mctx.scale(scale,scale);mctx.translate(-x,-z);mctx.fillStyle='#778080';for(let i=-N;i<=N;i++){mctx.fillRect(i*B-8,-L,16,2*L);mctx.fillRect(-L,i*B-8,2*L,16)}for(const b of blocks){mctx.fillStyle=b.park?'#71946b':'#9a9d97';mctx.fillRect(b.x-34,b.z-34,68,68)}mctx.fillStyle='#d5cc9b';for(const c of cars)mctx.fillRect(c.x-3,c.z-3,6,6);mctx.restore();mctx.fillStyle='#fff';mctx.beginPath();mctx.moveTo(80,72);mctx.lineTo(75,86);mctx.lineTo(85,86);mctx.closePath();mctx.fill()}
let t0=performance.now(),time=0,lastMap=0,frames=0;const lookAt=new T.Vector3(),camPos=new T.Vector3();function step(dt){
 if(!playing||paused)return;time+=dt;
 let sx=stick.x+(keys.has('KeyD')||keys.has('ArrowRight')?1:0)-(keys.has('KeyA')||keys.has('ArrowLeft')?1:0),sy=stick.y+(keys.has('KeyW')||keys.has('ArrowUp')?1:0)-(keys.has('KeyS')||keys.has('ArrowDown')?1:0);sx=clamp(sx,-1,1);sy=clamp(sy,-1,1);
 if(activeCar){const c=activeCar,g=held.gas||keys.has('KeyW')||keys.has('ArrowUp'),b=held.brake||keys.has('KeyS')||keys.has('ArrowDown');c.speed+=((g?10:0)-(b?15:0))*dt;c.speed*=Math.exp(-dt*((g||b) ? .25 : .9));c.speed=clamp(c.speed,-9,34);c.yaw+=sx*dt*clamp(c.speed/4,-1.2,1.35);let nx=c.x+Math.sin(c.yaw)*c.speed*dt,nz=c.z+Math.cos(c.yaw)*c.speed*dt;const other=cars.some(o=>o!==c&&Math.hypot(nx-o.x,nz-o.z)<2.4);if(hit(nx,nz,1.8)||other){c.speed*=-.22;}else{c.x=nx;c.z=nz}if(!look){let diff=Math.atan2(Math.sin(c.yaw-viewYaw),Math.cos(c.yaw-viewYaw));viewYaw+=diff*Math.min(1,dt*2.8)}px=c.x;pz=c.z;py=0;
 }else{const speed=held.sprint||keys.has('ShiftLeft')?7:4.2;let d=Math.max(1,Math.hypot(sx,sy)),dx=(Math.sin(viewYaw)*sy+Math.cos(viewYaw)*sx)/d,dz=(Math.cos(viewYaw)*sy-Math.sin(viewYaw)*sx)/d;if(Math.hypot(dx,dz)>.02){yaw=Math.atan2(dx,dz);if(!hit(px+dx*speed*dt,pz))px+=dx*speed*dt;if(!hit(px,pz+dz*speed*dt))pz+=dz*speed*dt}if(jump&&py<.01)vy=4.8;vy-=12*dt;py=Math.max(0,py+vy*dt);if(py===0)vy=0;player.g.position.set(px,py,pz);player.g.rotation.y=yaw;for(let i=0;i<2;i++)player.legs[i].rotation.x=Math.sin(time*10+i*Math.PI)*Math.min(.6,Math.hypot(dx,dz)*.6);if(nearest()&&performance.now()>msgUntil)note.textContent='AUTO in der Nähe';}
 jump=false;
 for(const c of traffic){if(!c.traffic)continue;let nx=c.x+Math.sin(c.yaw)*c.speed*dt,nz=c.z+Math.cos(c.yaw)*c.speed*dt;if(Math.abs(nx)>L-3||Math.abs(nz)>L-3){c.yaw+=Math.PI;}else if(!cars.some(o=>o!==c&&Math.hypot(nx-o.x,nz-o.z)<3)){c.x=nx;c.z=nz}}
 for(const c of cars){c.g.position.set(c.x,0,c.z);c.g.rotation.y=c.yaw}
 for(const p of npcs){p.z+=p.dir*1.35*dt;if(Math.abs(p.z)>210)p.dir*=-1;p.g.position.set(p.x,.25,p.z);p.g.rotation.y=p.dir>0?0:Math.PI;for(let i=0;i<2;i++)p.legs[i].rotation.x=Math.sin(time*7+p.phase+i*Math.PI)*.45}
 if(gain){gain.gain.setTargetAtTime(activeCar ? .035 : 0,ac.currentTime,.08);osc.frequency.setTargetAtTime(38+Math.abs(activeCar?.speed||0)*4,ac.currentTime,.08)}
 $('speed').textContent=activeCar?Math.round(Math.abs(activeCar.speed)*3.6)+' km/h':'ZU FUSS';$('zone').textContent=Math.hypot(px,pz)<260?'DOWNTOWN':Math.abs(px)>390?'WEST DISTRICT':'WESTHAVEN';if(performance.now()>msgUntil&&(activeCar||!nearest()))note.textContent='';if(time-lastMap>.15){lastMap=time;map()}
}
function frame(now){requestAnimationFrame(frame);const dt=Math.min(.05,(now-t0)/1000);t0=now;step(dt);let x=activeCar?.x??px,z=activeCar?.z??pz,angle=playing?viewYaw:now*.00016,dist=camMode===1?10:camMode===2?2.8:activeCar?7.4:5.5,height=camMode===1?7:activeCar?3.5:2.9;if(!playing){x=25;z=25;dist=54;height=27}camPos.set(x-Math.sin(angle)*dist,Math.max(1.5,height+pitch*dist)+py,z-Math.cos(angle)*dist);camera.position.lerp(camPos,playing ? .18 : .06);lookAt.set(x+Math.sin(angle)*2,1.2+py,z+Math.cos(angle)*2);camera.lookAt(lookAt);renderer.render(scene,camera);frames++}
camera.position.set(-30,20,-30);map();requestAnimationFrame(frame);
window.__westhaven={get state(){return {x:px,z:pz,mode,playing,frames,cars:cars.length,buildings:obstacles.length,cityWidth:L*2}},start,toggleCar,keys,renderer,car0};
renderer.domElement.addEventListener('webglcontextlost',e=>{e.preventDefault();$('error').style.display='block';$('error').textContent='Grafikspeicher verloren. Bitte App neu starten.'});
