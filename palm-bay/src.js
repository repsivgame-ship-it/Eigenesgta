import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {clone as skinClone} from 'three/addons/utils/SkeletonUtils.js';
const $=id=>document.getElementById(id);
const scene=new T.Scene();const sky=document.createElement('canvas');sky.width=1024;sky.height=512;const sk=sky.getContext('2d');const grad=sk.createLinearGradient(0,0,180,512);grad.addColorStop(0,'#ba8fac');grad.addColorStop(.52,'#eab3ab');grad.addColorStop(1,'#ffdea7');sk.fillStyle=grad;sk.fillRect(0,0,1024,512);
// Painterly sky texture, not geometry: a warm horizon and softly faceted clouds.
const glow=sk.createRadialGradient(960,185,0,960,185,420);glow.addColorStop(0,'#ffe7b9b8');glow.addColorStop(1,'#ffd9a500');sk.fillStyle=glow;sk.fillRect(0,0,1024,512);
function cloud(x,y,w,h){const pts=[[0,.72],[.12,.52],[.26,.45],[.36,.08],[.51,.02],[.64,.25],[.75,.38],[.9,.45],[1,.75],[.79,.93],[.44,1],[.18,.87]];
sk.save();sk.translate(x,y);sk.scale(w,h);sk.beginPath();for(let j=0;j<pts.length;j++){let p=pts[j];j?sk.lineTo(...p):sk.moveTo(...p);}sk.closePath();sk.fillStyle='#edb8b2';sk.fill();sk.clip();let colors=['#f9d3bb','#ffd9be','#edb1ae','#f3c1b4','#dca2b0'];const p=[.47,.56];for(let j=0;j<pts.length;j++){sk.beginPath();sk.moveTo(...p);sk.lineTo(...pts[j]);sk.lineTo(...pts[(j+1)%pts.length]);sk.closePath();sk.fillStyle=colors[j%colors.length];sk.fill();}sk.restore();}
cloud(40,28,210,47);cloud(370,14,265,54);cloud(755,61,169,36);cloud(224,90,120,23);cloud(678,18,73,18);cloud(880,110,120,24);
scene.background=new T.CanvasTexture(sky);scene.background.colorSpace=T.SRGBColorSpace;scene.fog=new T.FogExp2('#efc7b3',0.00165);
const renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});renderer.setSize(innerWidth,innerHeight);renderer.setPixelRatio(Math.min(devicePixelRatio,1.3));renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.08;document.body.prepend(renderer.domElement);
const camera=new T.PerspectiveCamera(61,innerWidth/innerHeight,.1,3500);
const sun=new T.DirectionalLight('#ffcf9c',2.7);sun.position.set(72,34,-55);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=true;Object.assign(sun.shadow.camera,{left:-45,right:45,top:45,bottom:-45,near:1,far:180});sun.shadow.bias=-.0002;scene.add(sun,sun.target,new T.HemisphereLight('#fff0dd','#a6a4b9',2.4));
const loader=new GLTFLoader(), assets={}, mixers=[], people=[], traffic=[], colliders=[], buildings=[];
const palette=['#e8a9b5','#f2d2a4','#a8d7ce','#d6b7df','#f3e5cd','#b9cddd','#f1c0ae','#d8ddd0'];
const WORLD={minX:-980,maxX:88,minZ:-1830,maxZ:310};const chunks=new Map(),CHUNK=110;let lastCull=-10;function attachStatic(root,x,z){const ix=Math.floor(x/CHUNK),iz=Math.floor(z/CHUNK),k=ix+','+iz;let c=chunks.get(k);if(!c){c=new T.Group();c.userData={x:(ix+.5)*CHUNK,z:(iz+.5)*CHUNK};chunks.set(k,c);scene.add(c);}c.add(root);}function cull(x,z){for(const c of chunks.values()){const dist=Math.hypot(c.userData.x-x,c.userData.z-z);c.visible=dist<(overview?550:330);}}
let seed=23;const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296), choose=a=>a[Math.floor(rand()*a.length)];
const load=async(name)=>{assets[name]=await loader.loadAsync('./assets/'+name+'.glb');};
const names=['building-a','building-b','building-d','building-f','tower-a','tower-c','road','crossing','palm','palm2','parasol','male','female','car1','car2','car3','male2','female2','beach','lamp','dock','chair','bench','building-c','building-e','building-g','building-h','building-i','building-j','building-k','building-l','building-m','building-n','tower-b','tower-d','tower-e','house-a','house-c','house-e','house-h','house-j','house-m','house-q','house-s','planter','awning','parasol2','trafficlight','ac','palm3','palm4','car4','car5','facade-0','facade-1','facade-2','facade-3','facade-4','facade-5','facade-6','facade-7','facade-8','facade-9','facade-10','facade-11','facade-12','facade-13','facade-14','bush','flower','grass','table','seat','towerwatch','dockwide','stairs','potted'];
function instantiate(source,x,z,height,{rotation=0,tint=null,width=null,animate=false,staticObject=false}={}){
 const obj=skinClone(source.scene||source);obj.updateMatrixWorld(true);
 const b=new T.Box3().setFromObject(obj),s=b.getSize(new T.Vector3()),c=b.getCenter(new T.Vector3()); const scale=height/Math.max(s.y,.001);
 const root=new T.Group();root.add(obj);obj.position.sub(c);obj.position.y+=s.y/2;
 root.scale.set(width?width/Math.max(s.x,s.z):scale,scale,width?width/Math.max(s.x,s.z):scale);
 root.position.set(x,0,z);root.rotation.y=rotation;root.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;if(tint){const m=o.material;const color=(mat)=>{let a=mat.clone();if(a.color){const lum=a.color.r*.3+a.color.g*.6+a.color.b*.1;if(a.map){a.color.lerp(new T.Color(tint),.28);}else if(/^(main|bricks)$/i.test(a.name)){a.color.set(tint);}else if(/^(white|light)$/i.test(a.name)){a.color.lerp(new T.Color('#f6e1ca'),.55);}else if(lum>.18&&!/skin|hair|face|glass/i.test(a.name))a.color.lerp(new T.Color(tint),.38);}return a};o.material=Array.isArray(m)?m.map(color):color(m);}}});
 const isPalm=[assets.palm,assets.palm2,assets.palm3,assets.palm4].includes(source),isCar=[assets.car1,assets.car2,assets.car3,assets.car4,assets.car5].includes(source),isPerson=[assets.male,assets.male2,assets.female,assets.female2,assets.beach].includes(source);
 root.traverse(o=>{if(!o.isMesh)return;const fix=m=>{const a=m.clone();if('metalness' in a){a.metalness=0;a.roughness=.82;}if(a.color&&isPalm){const c=a.color;a.color.set(c.g>c.r?'#6d8d36':'#966a49');}if(a.color&&isCar&&!a.map&&a.color.r>.22&&a.color.r>a.color.g*1.1){a.color.set(tint||'#e4b7c8');}if(a.color&&isPerson&&/skin/i.test(a.name)&&a.color.r<.03){a.color.set('#aa7652');}return a;};o.material=Array.isArray(o.material)?o.material.map(fix):fix(o.material);});
 if(staticObject)attachStatic(root,x,z);else scene.add(root);
 if(animate&&source.animations?.length){const mix=new T.AnimationMixer(obj);mixers.push(mix);root.anim={mix,clips:source.animations,active:null};}
 return root;
}
function action(o,type){if(!o.anim)return;const {mix,clips}=o.anim;let clip=clips.find(a=>a.name.toLowerCase()===type)||clips.find(a=>new RegExp(type==='walk'?'walk|run':type==='idle'?'idle|stand':'run','i').test(a.name))||clips[0];if(o.anim.active===clip)return;mix.stopAllAction();mix.clipAction(clip).reset().play();o.anim.active=clip;}
function floor(x,z,w,h,color,y=-.04){const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshStandardMaterial({color,roughness:.9}));m.rotation.x=-Math.PI/2;m.position.set(x,y,z);m.receiveShadow=true;scene.add(m);return m;}
const seaMat=new T.ShaderMaterial({uniforms:{time:{value:0}},vertexShader:`varying vec3 p;void main(){p=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,fragmentShader:`varying vec3 p;uniform float time;float h(vec2 v){return fract(sin(dot(v,vec2(127.1,311.7)))*43758.5453);}void main(){float shore=82.+5.*sin(p.z*.016)+2.5*sin(p.z*.051);float d=p.x-shore;float wave=sin(p.z*.22-time*.8)*.8+sin(p.z*.061+time*.6)*1.3;if(d<wave)discard;vec2 q=p.xz*vec2(.55,.41);vec2 i=floor(q);vec2 f=fract(q);float k=h(i+vec2(step(1.,f.x+f.y)*7.));vec3 c=mix(vec3(.39,.75,.73),vec3(.11,.42,.59),smoothstep(0.,100.,d));c+=.07*(k-.5)+.02*sin(p.x*.4+p.z*.12-time*.8);float foam=1.-smoothstep(.15,1.4,abs(d-wave-1.));foam+=.28*(1.-smoothstep(.15,1.,abs(d-wave-8.)));c=mix(c,vec3(.94,.93,.82),clamp(foam,0.,1.));gl_FragColor=vec4(c,1.);}`});
const water=new T.Mesh(new T.PlaneGeometry(2000,3100),seaMat);water.rotation.x=-Math.PI/2;water.position.set(1050,.015,-750);scene.add(water);
const canvasTex=(w,h,draw)=>{const a=document.createElement('canvas');a.width=w;a.height=h;draw(a.getContext('2d'));const t=new T.CanvasTexture(a);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4;return t;};
const sand=canvasTex(512,512,c=>{c.fillStyle='#e7c9a0';c.fillRect(0,0,512,512);for(let n=0;n<5500;n++){const x=rand()*512,y=rand()*512;c.fillStyle=rand()<.5?'#b98c6020':'#fff3d436';c.fillRect(x,y,1+rand()*2,1+rand()*2);}for(let n=0;n<80;n++){c.fillStyle='#d5b68c25';c.fillRect(rand()*512,rand()*512,10+rand()*35,1+rand()*3);}});
sand.repeat.set(10,160);
floor(-465,-760,1090,2200,'#c7bea9',-.04);
const beachFloor=floor(64,-760,91,2200,'#ffffff',-.025);beachFloor.material.map=sand;
const tile=canvasTex(256,256,c=>{c.fillStyle='#d6b8ad';c.fillRect(0,0,256,256);for(let y=0;y<256;y+=64)for(let x=0;x<256;x+=64){c.fillStyle=['#d7bcb0','#dfc5b8','#d1b3a5','#e3c9b8'][Math.floor(rand()*4)];c.fillRect(x+1,y+1,62,62);}});
function paving(x,z,w,h){const m=floor(x,z,w,h,'#fff',.025),t=tile.clone();t.repeat.set(w/5,h/5);t.needsUpdate=true;m.material.map=t;return m;}
paving(21,-760,13,2200);paving(-15,-760,9,2200);
const asphalt=canvasTex(512,1024,c=>{c.fillStyle='#777079';c.fillRect(0,0,512,1024);c.fillStyle='#f0e2d0';c.fillRect(28,0,3,1024);c.fillRect(480,0,3,1024);c.fillStyle='#e6c46b';for(let j=25;j<1024;j+=180){c.fillRect(250,j,5,85);c.fillRect(260,j,5,85);}c.fillStyle='#eee3d7';for(let j=40;j<1024;j+=180){c.fillRect(137,j,4,85);c.fillRect(373,j,4,85);}for(let j=43;j<480;j+=51)c.fillRect(j,35,29,75);});
function road(x,z,w,h,horizontal=false){const m=floor(x,z,w,h,'#fff',.045),t=asphalt.clone();t.repeat.set(horizontal?w/95:1,horizontal?1:h/95);if(horizontal){t.center.set(.5,.5);t.rotation=Math.PI/2;}t.needsUpdate=true;m.material.map=t;}
road(3,-760,28,2200);for(let x=-100;x>=-900;x-=100){road(x,-760,15,2200);paving(x-10,-760,4,2200);paving(x+10,-760,4,2200);}
for(let z=270;z>-1810;z-=105){road(-490,z,970,15,true);paving(-490,z+10,970,4);paving(-490,z-10,970,4);}
let player,car=null,mode='walk',yaw=0,pitch=.12,keys={},joy={x:0,y:0},mission=false,cash=0,vel=0,overview=false;
async function setup(){
 await Promise.all(names.map(load));
 let miami=null;try{miami=await loader.loadAsync('./assets/miami.glb')}catch{}
 let front=[];
 if(miami){for(const key of ['deco_hotel_3f','deco_apartments_4f','corner_bodega_2f','cafe_cuban_2f','modern_condo_8f']){const o=miami.scene.getObjectByName(key)||miami.scene.children.find(n=>n.name.toLowerCase().includes(key));if(o)front.push({scene:o});}}
 const facades=Array.from({length:15},(_,n)=>assets['facade-'+n]);
 const shops='abcdefghijklmn'.split('').map(k=>assets['building-'+k]).filter(Boolean);
 const towers='abcde'.split('').map(k=>assets['tower-'+k]).filter(Boolean);
 const houses='acehjmqs'.split('').map(k=>assets['house-'+k]).filter(Boolean);
 if(front.length<2)front=facades.slice(0,5);
 const stat=(source,x,z,h,opt={})=>instantiate(source,x,z,h,{...opt,staticObject:true});
 const placed=new Map();
 function build(source,x,z,h,w,rot,tint){const b=stat(source,x,z,h,{rotation:rot,width:w,tint});buildings.push(b);colliders.push(new T.Box3().setFromObject(b));placed.set(Math.round(x)+','+Math.round(z),b);return b;}
 // Ocean Drive: individual building footprints, alternating detailed hotels and distinct shop models.
 for(let block=0;block<20;block++){const center=217.5-block*105;let z=center+32;const list=[...front,...front,...facades.slice(1,13),...shops.slice(0,7)];let last=-1;while(z>center-34){let id=Math.floor(rand()*list.length);if(id===last)id=(id+1)%list.length;last=id;let src=block===2&&z>center-8?front[(Math.floor((center+32-z)/19)+1)%front.length]:list[id],w=14+rand()*7,h=src===front[4]?23:src===front[0]?14:8+rand()*9;build(src,-28-rand()*3,z,h,w,Math.PI/2,choose(palette));z-=w+3+rand()*5;}}
 // Interconnected inland blocks: beach apartments, central high-rise district, residential neighborhoods.
 for(let row=0;row<9;row++){const x=-53-row*100;for(let block=0;block<20;block++){const z=217.5-block*105;const downtown=(row>=1&&row<=4&&block>=3&&block<=12),residential=row>=5||block<2||block>16;const park=(row+block*3)%17===0;
 if(park){for(let j=0;j<10;j++){stat(choose([assets.palm,assets.palm2,assets.palm3,assets.palm4]),x-24+rand()*48,z-32+rand()*64,5+rand()*4,{rotation:rand()*6.28});}continue;}
 const n=residential?3:2;
 for(let a=0;a<(row===0?1:2);a++)for(let b=0;b<n;b++){const bx=x-18+a*35+(rand()-.5)*5,bz=z-30+b*(60/(n-1))+(rand()-.5)*5;
 let src=residential?choose([...houses,...facades.slice(0,7)]):downtown&&rand()<.60?choose(towers):choose([...facades,...shops]);
 let h=residential?5+rand()*5:downtown?24+Math.pow(rand(),1.7)*63:12+rand()*22;let w=residential?14+rand()*7:19+rand()*8;
 build(src,bx,bz,h,w,rand()<.5?Math.PI/2:Math.PI*1.5,choose(palette));}}
 }
 const palms=[assets.palm,assets.palm2,assets.palm3,assets.palm4];
 for(let z=292,i=0;z>-1820;z-=17,i++){stat(choose(palms),22.5,z,6.7+rand()*3.5,{rotation:rand()*6.28});stat(choose(palms),-15,z-8,6+rand()*3,{rotation:rand()*6.28});
 if(i%2===0){stat(assets.lamp,17.4,z+4,5.3,{rotation:Math.PI/2});stat(assets.bench,24,z-5,.85,{rotation:Math.PI/2,tint:'#b89b81'});}
 if(i%3===0){stat(assets.planter,-12,z+3,.8,{rotation:rand()*6.28});stat(assets.bush,-12,z+3,1.1,{tint:'#729150'});stat(assets.flower,-12.1,z+2.6,.55,{rotation:rand()*6.28});stat(assets.potted,-17,z-3,1.25,{rotation:rand()*6.28});}
 if(i%5===0){stat(assets.trafficlight,15.2,z,4.2,{rotation:Math.PI/2});}
 // Street cafes as clusters of imported tables, chairs and umbrellas.
 if(i%2===0){for(let j=0;j<2;j++){const zz=z+j*3.1;stat(choose([assets.parasol,assets.parasol2]),-18,zz,2.4,{tint:choose(palette)});stat(assets.table,-18,zz,.78,{rotation:rand()*6.28});stat(assets.seat,-17.1,zz,.84,{rotation:Math.PI/2});stat(assets.seat,-18.9,zz,.84,{rotation:-Math.PI/2});}}
 // Beach clusters separated by open sand, with loungers and shaded areas.
 if(i%2===0){for(let j=0;j<3;j++){const bx=33+j*13+rand()*5,bz=z-7+rand()*13;const col=choose(palette);stat(choose([assets.parasol,assets.parasol2]),bx,bz,2.4,{tint:col,rotation:rand()*6.28});stat(assets.chair,bx+1.5,bz-1,.85,{rotation:Math.PI/2,tint:'#f8e9d8'});stat(assets.chair,bx-1.5,bz+1,.85,{rotation:Math.PI/2,tint:col});}}
 if(i%4===0){for(let j=0;j<3;j++)stat(assets.grass,29+rand()*6,z+rand()*6,.55+rand()*.45,{rotation:rand()*6.28,tint:'#a7a05f'});}
 if(i%8===0){stat(assets.towerwatch,60,z+7,5.0,{rotation:Math.PI/2,tint:'#93c9c4'});stat(assets.stairs,27,z+4,1.0,{rotation:Math.PI/2});}
 if(i%12===0){for(let j=0;j<5;j++){const dock=stat(assets.dock,85+j*10,z-3,2.6,{rotation:Math.PI/2,width:11});dock.position.y=-1.1;}}
 }
 const charModels=[assets.female,assets.female2,assets.male,assets.male2,assets.beach];
 for(let i=0;i<78;i++){const side=i%4;const x=side===0?-12.5:side===1?21:side===2?39+rand()*30:25;const z=i<34?100-rand()*240:280-rand()*2050;const p=instantiate(choose(charModels),x,z,1.55+rand()*.28,{animate:true});p.userData.dir=i%4<2?1:-1;p.rotation.y=p.userData.dir>0?0:Math.PI;action(p,'walk');people.push(p);}
 for(let i=0;i<64;i++){const p=instantiate(choose([assets.car1,assets.car2,assets.car3,assets.car4,assets.car5]),i%2?7:-1,i<16?70-i*13:285-(i-16)*43,1.45,{tint:choose(palette),rotation:i%2?Math.PI:0});p.userData.dir=i%2?-1:1;p.userData.speed=5+rand()*5;traffic.push(p);}
 window.assetReport={loaded:names.length,miami:front.length,externalOnly:true,characterAnimations:assets.male.animations.map(a=>a.name),worldLength:2140,worldWidth:1068,buildingTypes:front.length+facades.length+shops.length+towers.length+houses.length,staticChunks:chunks.size};
 // Batch imported static meshes in spatial chunks, preserving their source geometry and texture maps.
 let batches=0;for(const chunk of chunks.values()){chunk.updateMatrixWorld(true);const groups=new Map();
 chunk.traverse(o=>{if(!o.isMesh||o.isSkinnedMesh)return;const ms=Array.isArray(o.material)?o.material:[o.material],single=ms.length===1;
 const sig=ms.map(m=>[m.type,m.map?.uuid,m.normalMap?.uuid,m.roughnessMap?.uuid,m.metalnessMap?.uuid,m.alphaMap?.uuid,m.emissiveMap?.uuid,m.emissive?.getHex(),m.emissiveIntensity,m.transparent,m.opacity,m.alphaTest,m.side,m.roughness,m.metalness,m.vertexColors,single?'instance':m.color?.getHex()].join(':')).join('|');
 const key=o.geometry.uuid+'|'+sig;let g=groups.get(key);if(!g){g={geometry:o.geometry,materials:ms,single,items:[]};groups.set(key,g);}g.items.push({matrix:o.matrixWorld.clone(),color:single&&ms[0].color?ms[0].color.clone():new T.Color(0xffffff)});
 });
 chunk.clear();for(const g of groups.values()){const mat=g.single?g.materials[0].clone():g.materials;if(g.single&&mat.color)mat.color.set(0xffffff);const o=new T.InstancedMesh(g.geometry,mat,g.items.length);g.items.forEach((v,n)=>{o.setMatrixAt(n,v.matrix);if(g.single&&mat.color)o.setColorAt(n,v.color);});o.instanceMatrix.needsUpdate=true;if(o.instanceColor)o.instanceColor.needsUpdate=true;o.computeBoundingSphere();o.castShadow=true;o.receiveShadow=true;chunk.add(o);batches++;}}
 window.assetReport.staticBatches=batches;window.assetReport.embeddedTextures=true;
 cull(10,13);
 player=instantiate(assets.male,10,13,1.78,{animate:true});action(player,'idle');player.rotation.y=Math.PI;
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
const clock=new T.Clock(),target=new T.Vector3(),desired=new T.Vector3(),forward=new T.Vector3(),right=new T.Vector3(),move=new T.Vector3();let lastMap=0,lastShadow=-5;
function blocked(x,z){return x>WORLD.maxX||x<WORLD.minX||z<WORLD.minZ||z>WORLD.maxZ||colliders.some(b=>x>b.min.x-.4&&x<b.max.x+.4&&z>b.min.z-.4&&z<b.max.z+.4);}
function tick(){requestAnimationFrame(tick);const dt=Math.min(.35,clock.getDelta()),time=clock.elapsedTime;seaMat.uniforms.time.value=time;if(!player)return;
 for(const p of people){const near=p.position.distanceToSquared(player.position)<260*260;p.visible=near;if(near&&p.anim)p.anim.mix.update(dt);}if(player.anim)player.anim.mix.update(dt);
 for(const p of people){p.position.z+=p.userData.dir*dt*1.05;if(p.position.z>WORLD.maxZ)p.position.z=WORLD.minZ+5;if(p.position.z<WORLD.minZ)p.position.z=WORLD.maxZ-5;}
 for(const p of traffic){if(p===car)continue;p.position.z+=p.userData.dir*dt*p.userData.speed;if(p.position.z>WORLD.maxZ)p.position.z=WORLD.minZ+5;if(p.position.z<WORLD.minZ)p.position.z=WORLD.maxZ-5;}
 let fb=(keys.KeyW||keys.ArrowUp?1:0)-(keys.KeyS||keys.ArrowDown?1:0)-joy.y,lr=(keys.KeyD||keys.ArrowRight?1:0)-(keys.KeyA||keys.ArrowLeft?1:0)+joy.x;
 forward.set(-Math.sin(yaw),0,-Math.cos(yaw));right.set(Math.cos(yaw),0,-Math.sin(yaw));
 if(car){yaw-=lr*dt*1.5;vel=T.MathUtils.lerp(vel,fb*19,dt*2);car.rotation.y=yaw+Math.PI;let x=car.position.x+forward.x*vel*dt,z=car.position.z+forward.z*vel*dt;if(!blocked(x,z)){car.position.x=x;car.position.z=z;}else vel=0;}
 else{move.copy(forward).multiplyScalar(fb).addScaledVector(right,lr);const moving=move.lengthSq()>.02;if(moving){move.normalize();const speed=keys.ShiftLeft?6:3.4;const x=player.position.x+move.x*speed*dt,z=player.position.z+move.z*speed*dt;if(!blocked(x,player.position.z))player.position.x=x;if(!blocked(player.position.x,z))player.position.z=z;player.rotation.y=Math.atan2(move.x,move.z);}action(player,moving?'walk':'idle');}
 const actor=car||player;target.copy(actor.position);target.y+=car?1.1:1.55;if(overview){desired.set(actor.position.x+28,24,actor.position.z+34);target.set(actor.position.x-8,5,actor.position.z-42);}else{let d=car?8:5.5;desired.copy(target).add(new T.Vector3(Math.sin(yaw)*d,2.2+pitch*5,Math.cos(yaw)*d));}camera.position.lerp(desired,1-Math.exp(-dt*5));camera.lookAt(target);if(time-lastCull>.5){lastCull=time;cull(actor.position.x,actor.position.z);}if(time-lastShadow>.7){lastShadow=time;sun.target.position.copy(actor.position);sun.position.copy(actor.position).add(new T.Vector3(72,34,-55));renderer.shadowMap.needsUpdate=true;}if(mission&&actor.position.z< -65){mission=false;cash+=150;$('mission').textContent='Lieferung erledigt • $'+cash;}$('mode').textContent=(actor.position.x>-40?'Ocean Drive':actor.position.x>-490?'Downtown':'Palm Heights')+' • '+(car?'Auto '+Math.round(Math.abs(vel)*3.6)+' km/h':'Zu Fuß')+(overview?' • Aussicht':'');
 if(time-lastMap>.15){lastMap=time;const c=$('mini').getContext('2d');c.fillStyle='#c9b394';c.fillRect(0,0,116,116);c.fillStyle='#69aeb6';c.fillRect(100,0,16,116);c.fillStyle='#746f76';for(let j=0;j<5;j++)c.fillRect(9+j*19,0,4,116);for(let j=0;j<5;j++)c.fillRect(0,j*26+((actor.position.z%26+26)%26),100,3);c.fillStyle='#dfd1c5';for(let i=0;i<5;i++)c.fillRect(4,i*26+((actor.position.z%26+26)%26),23,18);c.fillStyle='#fff';c.beginPath();c.arc(T.MathUtils.clamp(94+actor.position.x/10,5,109),58,4,0,6.3);c.fill();}
 renderer.render(scene,camera);
}
setup().then(tick).catch(e=>{console.error(e);$('loading').textContent='Asset-Fehler: '+e.message;window.assetError=String(e);});
