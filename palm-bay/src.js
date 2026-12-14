import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {clone as skinClone} from 'three/addons/utils/SkeletonUtils.js';
const $=id=>document.getElementById(id);
const scene=new T.Scene();scene.background=new T.Color('#e6b7b2');scene.fog=new T.FogExp2('#eac5b9',0.0028);
const renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});renderer.setSize(innerWidth,innerHeight);renderer.setPixelRatio(Math.min(devicePixelRatio,1.6));renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.28;document.body.prepend(renderer.domElement);
const camera=new T.PerspectiveCamera(61,innerWidth/innerHeight,.1,1400);
const sun=new T.DirectionalLight('#ffd3a0',3.3);sun.position.set(65,48,-48);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-45,right:45,top:45,bottom:-45,near:1,far:180});sun.shadow.bias=-.0002;scene.add(sun,sun.target,new T.HemisphereLight('#ffe9da','#777b8f',2.2));
const loader=new GLTFLoader(), assets={}, mixers=[], people=[], traffic=[], colliders=[], buildings=[];
const palette=['#eeb6bd','#f2d8af','#c5e0dc','#dfc8e8','#f1e4ce','#d7dbe6'];
let seed=23;const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296), choose=a=>a[Math.floor(rand()*a.length)];
const load=async(name)=>{assets[name]=await loader.loadAsync('./assets/'+name+'.glb');};
const names=['building-a','building-b','building-d','building-f','tower-a','tower-c','road','crossing','palm','palm2','parasol','male','female','car1','car2','car3'];
function instantiate(source,x,z,height,{rotation=0,tint=null,width=null,animate=false}={}){
 const obj=skinClone(source.scene||source);obj.updateMatrixWorld(true);
 const b=new T.Box3().setFromObject(obj),s=b.getSize(new T.Vector3()),c=b.getCenter(new T.Vector3()); const scale=height/Math.max(s.y,.001);
 const root=new T.Group();root.add(obj);obj.position.sub(c);obj.position.y+=s.y/2;
 root.scale.set(width?width/Math.max(s.x,s.z):scale,scale,width?width/Math.max(s.x,s.z):scale);
 root.position.set(x,0,z);root.rotation.y=rotation;root.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;if(tint){const m=o.material;const color=(mat)=>{let a=mat.clone();if(a.color){const lum=a.color.r*.3+a.color.g*.6+a.color.b*.1;if(lum>.28)a.color.lerp(new T.Color(tint),.42);else a.color.multiplyScalar(1.15);}return a};o.material=Array.isArray(m)?m.map(color):color(m);}}});scene.add(root);
 if(animate&&source.animations?.length){const mix=new T.AnimationMixer(obj);mixers.push(mix);root.anim={mix,clips:source.animations,active:null};}
 return root;
}
function action(o,type){if(!o.anim)return;const {mix,clips}=o.anim;let clip=clips.find(a=>new RegExp(type==='walk'?'walk|run':type==='idle'?'idle|stand':'run','i').test(a.name))||clips[0];if(o.anim.active===clip)return;mix.stopAllAction();mix.clipAction(clip).reset().play();o.anim.active=clip;}
function floor(x,z,w,h,color,y=-.04){const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshStandardMaterial({color,roughness:.9}));m.rotation.x=-Math.PI/2;m.position.set(x,y,z);m.receiveShadow=true;scene.add(m);return m;}
const seaMat=new T.ShaderMaterial({uniforms:{time:{value:0}},vertexShader:`varying vec3 p; void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:`varying vec3 p;uniform float time;void main(){vec2 q=p.xy;float a=sin(q.x*.62+sin(q.y*.31+time*.6)+time*.8);float b=sin(q.y*.8+q.x*.3+time*.7);float f=floor((a+b+2.)*1.6)/6.;vec3 c=mix(vec3(.16,.50,.61),vec3(.48,.79,.78),f);gl_FragColor=vec4(c,1.);}`});
const water=new T.Mesh(new T.PlaneGeometry(900,1300),seaMat);water.rotation.x=-Math.PI/2;water.position.set(495,-.16,-160);scene.add(water);
floor(-105,-160,300,1200,'#e3c79c');floor(34,-160,22,1200,'#e8cfa1',-.025);floor(23,-160,7,1200,'#d7c4b8',.008);floor(-12,-160,6,1200,'#c7b9b2',.01);floor(3,-160,25,1200,'#79747a',-.01);floor(44,-160,2,1200,'#f9e5c4',-.08);
let player,car=null,mode='walk',yaw=0,pitch=.12,keys={},joy={x:0,y:0},mission=false,cash=0,vel=0,overview=false;
async function setup(){
 await Promise.all(names.map(load));
 let miami=null;try{miami=await loader.loadAsync('./assets/miami.glb')}catch{}
 let front=[];
 if(miami){for(const key of ['deco_hotel_3f','deco_apartments_4f','corner_bodega_2f','cafe_cuban_2f','modern_condo_8f']){const o=miami.scene.getObjectByName(key)||miami.scene.children.find(n=>n.name.toLowerCase().includes(key));if(o)front.push({scene:o});}}
 window.assetReport={loaded:names.length,miami:front.length,externalOnly:true,characterAnimations:assets.male.animations.map(a=>a.name)};
 if(front.length<2)front=['building-a','building-b','building-d','building-f'].map(k=>assets[k]);
 for(let z=48,i=0;z>-470;z-=22,i++){let a=front[i%front.length],h=10+(i%4)*2;const b=instantiate(a,-25,z,h,{rotation:Math.PI/2,tint:palette[i%6],width:18});buildings.push(b);colliders.push(new T.Box3().setFromObject(b));}
 for(let row=0;row<3;row++)for(let z=48,i=0;z>-470;z-=30,i++){const b=instantiate(assets[choose(['tower-a','tower-c','building-d','building-f'])],-49-row*29,z,15+rand()*22,{rotation:Math.PI/2,tint:choose(palette),width:23});buildings.push(b);colliders.push(new T.Box3().setFromObject(b));}
 // Imported street models supply markings and geometry.
 for(let z=60,i=0;z>-510;z-=24,i++){const name=i%4===0?'crossing':'road';const road=instantiate(assets[name],3,z,.15,{width:24});road.position.y=-.09;}
 for(let z=58,i=0;z>-490;z-=16,i++){instantiate(assets[i%2?'palm':'palm2'],19.5,z,6.8+rand()*2,{rotation:rand()*6.28});instantiate(assets[i%2?'palm2':'palm'],-10,z-8,6+rand()*2,{rotation:rand()*6.28});if(i%2===0)instantiate(assets.parasol,30+rand()*9,z-2,2.1,{tint:choose(palette),rotation:rand()*6.28});}
 for(let i=0;i<38;i++){const side=i%2;const p=instantiate(assets[i%3===0?'female':'male'],side?20.5:-10.5,50-rand()*500,1.55+rand()*.28,{animate:true,tint:choose(palette)});p.userData.dir=i%4<2?1:-1;p.rotation.y=p.userData.dir>0?0:Math.PI;action(p,'walk');people.push(p);}
 for(let i=0;i<20;i++){const p=instantiate(assets[choose(['car1','car2','car3'])],i%2?7:-1,35-i*23,1.45,{tint:choose(palette),rotation:i%2?Math.PI:0});p.userData.dir=i%2?-1:1;p.userData.speed=5+rand()*3;traffic.push(p);}
 player=instantiate(assets.male,10,15,1.78,{animate:true});action(player,'idle');player.rotation.y=Math.PI;
 const parked=instantiate(assets.car2,12,8,1.45,{tint:'#ed9aba',rotation:Math.PI});parked.userData.speed=0;parked.userData.dir=-1;traffic.push(parked);
 camera.position.set(10,4.2,22);$('loading').remove();window.gameReady=true;window.palmBay={player,traffic,people,buildings,enter,toggleView,keys,get mode(){return mode;}};
}
function enter(){if(car){player.position.copy(car.position).add(new T.Vector3(2.5,0,0));player.visible=true;car.userData.speed=0;car=null;mode='walk';return;}let n=traffic.filter(p=>p.position.distanceTo(player.position)<7).sort((a,b)=>a.position.distanceTo(player.position)-b.position.distanceTo(player.position))[0];if(n){car=n;player.visible=false;yaw=car.rotation.y===Math.PI?0:Math.PI;mode='drive';vel=0;}}
function toggleView(){overview=!overview;}
function startMission(){mission=true;$('mission').textContent='Lieferung: fahre 80 m Richtung Süden';}
addEventListener('keydown',e=>{keys[e.code]=true;if(e.repeat)return;if(e.code==='KeyE')enter();if(e.code==='KeyC')toggleView();if(e.code==='KeyM')startMission();});addEventListener('keyup',e=>keys[e.code]=false);addEventListener('blur',()=>keys={});$('enter').onclick=enter;$('cam').onclick=toggleView;$('job').onclick=startMission;
let drag=null;renderer.domElement.addEventListener('pointerdown',e=>{drag={x:e.clientX,y:e.clientY};renderer.domElement.setPointerCapture(e.pointerId)});renderer.domElement.addEventListener('pointermove',e=>{if(!drag)return;yaw-=(e.clientX-drag.x)*.006;pitch=T.MathUtils.clamp(pitch+(e.clientY-drag.y)*.004,-.18,.75);drag={x:e.clientX,y:e.clientY};});renderer.domElement.addEventListener('pointerup',()=>drag=null);
const stick=$('stick'),knob=$('knob');function jmove(e){const r=stick.getBoundingClientRect(),x=e.clientX-r.left-r.width/2,y=e.clientY-r.top-r.height/2,l=Math.max(1,Math.hypot(x,y)/43);joy={x:x/l/43,y:y/l/43};knob.style.transform='translate('+x/l+'px,'+y/l+'px)';}stick.onpointerdown=e=>{stick.setPointerCapture(e.pointerId);jmove(e)};stick.onpointermove=e=>{if(stick.hasPointerCapture(e.pointerId))jmove(e)};stick.onpointerup=stick.onpointercancel=()=>{joy={x:0,y:0};knob.style.transform='none'};
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);});
const clock=new T.Clock(),target=new T.Vector3(),desired=new T.Vector3(),forward=new T.Vector3(),right=new T.Vector3(),move=new T.Vector3();let lastMap=0;
function blocked(x,z){return x>43||x< -135||z< -485||z>65||colliders.some(b=>x>b.min.x-.4&&x<b.max.x+.4&&z>b.min.z-.4&&z<b.max.z+.4);}
function tick(){requestAnimationFrame(tick);const dt=Math.min(.04,clock.getDelta()),time=clock.elapsedTime;seaMat.uniforms.time.value=time;if(!player)return;
 for(const m of mixers)m.update(dt);
 for(const p of people){p.position.z+=p.userData.dir*dt*1.05;if(p.position.z>60)p.position.z=-475;if(p.position.z< -480)p.position.z=60;}
 for(const p of traffic){if(p===car)continue;p.position.z+=p.userData.dir*dt*p.userData.speed;if(p.position.z>60)p.position.z=-475;if(p.position.z< -480)p.position.z=60;}
 let fb=(keys.KeyW||keys.ArrowUp?1:0)-(keys.KeyS||keys.ArrowDown?1:0)-joy.y,lr=(keys.KeyD||keys.ArrowRight?1:0)-(keys.KeyA||keys.ArrowLeft?1:0)+joy.x;
 forward.set(-Math.sin(yaw),0,-Math.cos(yaw));right.set(Math.cos(yaw),0,-Math.sin(yaw));
 if(car){yaw-=lr*dt*1.5;vel=T.MathUtils.lerp(vel,fb*19,dt*2);car.rotation.y=yaw+Math.PI;let x=car.position.x+forward.x*vel*dt,z=car.position.z+forward.z*vel*dt;if(!blocked(x,z)){car.position.x=x;car.position.z=z;}else vel=0;}
 else{move.copy(forward).multiplyScalar(fb).addScaledVector(right,lr);const moving=move.lengthSq()>.02;if(moving){move.normalize();const speed=keys.ShiftLeft?6:3.4;const x=player.position.x+move.x*speed*dt,z=player.position.z+move.z*speed*dt;if(!blocked(x,player.position.z))player.position.x=x;if(!blocked(player.position.x,z))player.position.z=z;player.rotation.y=Math.atan2(move.x,move.z);}action(player,moving?'walk':'idle');}
 const actor=car||player;target.copy(actor.position);target.y+=car?1.1:1.55;if(overview){desired.set(actor.position.x+29,31,actor.position.z+42);target.set(actor.position.x-8,4,actor.position.z-23);}else{let d=car?8:5.5;desired.copy(target).add(new T.Vector3(Math.sin(yaw)*d,2.2+pitch*5,Math.cos(yaw)*d));}camera.position.lerp(desired,1-Math.exp(-dt*5));camera.lookAt(target);sun.target.position.copy(actor.position);sun.position.copy(actor.position).add(new T.Vector3(65,48,-48));if(mission&&actor.position.z< -65){mission=false;cash+=150;$('mission').textContent='Lieferung erledigt • $'+cash;}$('mode').textContent='Ocean Drive • '+(car?'Auto '+Math.round(Math.abs(vel)*3.6)+' km/h':'Zu Fuß')+(overview?' • Aussicht':'');
 if(time-lastMap>.15){lastMap=time;const c=$('mini').getContext('2d');c.fillStyle='#c9b394';c.fillRect(0,0,116,116);c.fillStyle='#69aeb6';c.fillRect(90,0,26,116);c.fillStyle='#746f76';c.fillRect(35,0,38,116);c.fillStyle='#dfd1c5';for(let i=0;i<5;i++)c.fillRect(4,i*26+((actor.position.z%26+26)%26),23,18);c.fillStyle='#fff';c.beginPath();c.arc(T.MathUtils.clamp(49+actor.position.x,5,109),58,4,0,6.3);c.fill();}
 renderer.render(scene,camera);
}
setup().then(tick).catch(e=>{console.error(e);$('loading').textContent='Asset-Fehler: '+e.message;window.assetError=String(e);});
