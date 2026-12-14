import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {clone as skinClone} from 'three/addons/utils/SkeletonUtils.js';
const $=id=>document.getElementById(id);const captureMode=new URLSearchParams(location.search).has('capture');
const scene=new T.Scene();const sky=document.createElement('canvas');sky.width=1024;sky.height=512;const sk=sky.getContext('2d');const grad=sk.createLinearGradient(0,0,180,512);grad.addColorStop(0,'#ba8fac');grad.addColorStop(.52,'#eab3ab');grad.addColorStop(1,'#ffdea7');sk.fillStyle=grad;sk.fillRect(0,0,1024,512);
// Painterly sky texture, not geometry: a warm horizon and softly faceted clouds.
const glow=sk.createRadialGradient(960,185,0,960,185,420);glow.addColorStop(0,'#ffe7b9b8');glow.addColorStop(1,'#ffd9a500');sk.fillStyle=glow;sk.fillRect(0,0,1024,512);
function cloud(x,y,w,h){const pts=[[0,.72],[.12,.52],[.26,.45],[.36,.08],[.51,.02],[.64,.25],[.75,.38],[.9,.45],[1,.75],[.79,.93],[.44,1],[.18,.87]];
sk.save();sk.translate(x,y);sk.scale(w,h);sk.beginPath();for(let j=0;j<pts.length;j++){let p=pts[j];j?sk.lineTo(...p):sk.moveTo(...p);}sk.closePath();sk.fillStyle='#edb8b2';sk.fill();sk.clip();let colors=['#f9d3bb','#ffd9be','#edb1ae','#f3c1b4','#dca2b0'];const p=[.47,.56];for(let j=0;j<pts.length;j++){sk.beginPath();sk.moveTo(...p);sk.lineTo(...pts[j]);sk.lineTo(...pts[(j+1)%pts.length]);sk.closePath();sk.fillStyle=colors[j%colors.length];sk.fill();}sk.restore();}
cloud(40,28,210,47);cloud(370,14,265,54);cloud(755,61,169,36);cloud(224,90,120,23);cloud(678,18,73,18);cloud(880,110,120,24);
scene.background=new T.Color('#f0b5a5');scene.fog=new T.FogExp2('#eac0b4',0.0015);
const sunDir=new T.Vector3(.73,.32,-.61).normalize();
const skyTexture=new T.CanvasTexture(sky);skyTexture.colorSpace=T.SRGBColorSpace;skyTexture.wrapS=T.RepeatWrapping;
const skyMat=new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:{sunDir:{value:sunDir},clouds:{value:skyTexture}},vertexShader:`varying vec3 vDir;void main(){vDir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:`varying vec3 vDir;uniform vec3 sunDir;uniform sampler2D clouds;void main(){vec3 d=normalize(vDir);float y=max(d.y,0.);vec3 c=mix(vec3(.94,.54,.33),vec3(.46,.22,.46),smoothstep(0.,.85,y));c=mix(c,vec3(.95,.63,.52),exp(-abs(d.y)*12.)*.65);float sunDot=max(0.,dot(d,sunDir));c+=vec3(.85,.34,.12)*pow(sunDot,35.)+vec3(3.,1.65,.55)*smoothstep(.9989,.9995,sunDot);float u=fract(atan(d.x,-d.z)/6.2831853+.5);float v=clamp(1.-y*1.9,0.,1.);vec3 cloud=texture2D(clouds,vec2(u,v)).rgb;float cover=smoothstep(.72,.93,cloud.r)*smoothstep(.14,.28,y)*(1.-smoothstep(.55,.78,y));c=mix(c,cloud*vec3(1.05,.82,.74),cover*.64);gl_FragColor=vec4(c,1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`});const skyDome=new T.Mesh(new T.SphereGeometry(1600,24,16),skyMat);skyDome.frustumCulled=false;scene.add(skyDome);
const renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});renderer.setSize(innerWidth,innerHeight);renderer.setPixelRatio(Math.min(devicePixelRatio,1.3));renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.13;document.body.prepend(renderer.domElement);
const envCanvas=document.createElement('canvas');envCanvas.width=1024;envCanvas.height=512;const ec=envCanvas.getContext('2d');const eg=ec.createLinearGradient(0,0,0,512);eg.addColorStop(0,'#a2a3cb');eg.addColorStop(.35,'#f3bdd0');eg.addColorStop(.49,'#ffd7aa');eg.addColorStop(.52,'#d7c7bc');eg.addColorStop(1,'#686d82');ec.fillStyle=eg;ec.fillRect(0,0,1024,512);const es=ec.createRadialGradient(690,202,0,690,202,145);es.addColorStop(0,'#fff9d8');es.addColorStop(.2,'#ffd9a8');es.addColorStop(1,'#ffb57d00');ec.fillStyle=es;ec.fillRect(0,0,1024,512);const et=new T.CanvasTexture(envCanvas);et.colorSpace=T.SRGBColorSpace;et.mapping=T.EquirectangularReflectionMapping;const pmrem=new T.PMREMGenerator(renderer);const reflectionTexture=pmrem.fromEquirectangular(et).texture;et.dispose();pmrem.dispose();
const camera=new T.PerspectiveCamera(61,innerWidth/innerHeight,.1,3500);
const sun=new T.DirectionalLight('#ffd1a0',3.15);sun.position.set(72,34,-55);sun.castShadow=true;sun.shadow.mapSize.set(captureMode?1024:2048,captureMode?1024:2048);renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=true;Object.assign(sun.shadow.camera,{left:-74,right:74,top:74,bottom:-74,near:1,far:235});sun.shadow.bias=-.00012;sun.shadow.normalBias=.035;sun.shadow.radius=3;scene.add(sun,sun.target,new T.HemisphereLight('#ffe9e8','#877e9f',1.6));
const loader=new GLTFLoader(), assets={}, mixers=[], people=[], traffic=[], colliders=[], buildings=[];
const palette=['#e8a9b5','#f2d2a4','#a8d7ce','#d6b7df','#f3e5cd','#b9cddd','#f1c0ae','#d8ddd0'];
const WORLD={minX:-1450,maxX:580,minZ:-1830,maxZ:310};const chunks=new Map(),CHUNK=110;let lastCull=-10;function attachStatic(root,x,z){const ix=Math.floor(x/CHUNK),iz=Math.floor(z/CHUNK),k=ix+','+iz;let c=chunks.get(k);if(!c){c=new T.Group();c.userData={x:(ix+.5)*CHUNK,z:(iz+.5)*CHUNK};chunks.set(k,c);scene.add(c);}c.add(root);}function cull(x,z){for(const c of chunks.values()){const dist=Math.hypot(c.userData.x-x,c.userData.z-z);c.visible=dist<(overview?470:245);}}
let seed=23;const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296), choose=a=>a[Math.floor(rand()*a.length)];
const load=async(name)=>{assets[name]=await loader.loadAsync('./assets/'+name+'.glb');};
const names=['building-a','building-b','building-d','building-f','tower-a','tower-c','road','crossing','palm','palm2','parasol','male','female','car1','car2','car3','male2','female2','beach','lamp','dock','chair','bench','building-c','building-e','building-g','building-h','building-i','building-j','building-k','building-l','building-m','building-n','tower-b','tower-d','tower-e','house-a','house-c','house-e','house-h','house-j','house-m','house-q','house-s','planter','awning','parasol2','trafficlight','ac','palm3','palm4','car4','car5','facade-0','facade-1','facade-2','facade-3','facade-4','facade-5','facade-6','facade-7','facade-8','facade-9','facade-10','facade-11','facade-12','facade-13','facade-14','bush','flower','grass','table','seat','towerwatch','dockwide','stairs','potted','factory1','factory2','factory3','factory4','factory5','container1','container2','watertower','tree','tree2','pine','rock','rock2','reeds','boat','boat2','boat3','airboat','cargo','tug','houseboat','bridge','villa-b','villa-d','villa-f','villa-g','villa-i','villa-k','villa-l','villa-n','villa-o','villa-p','villa-r','villa-t','villa-u','deco-0','deco-1','deco-2','deco-3','deco-4','deco-5','deco-6','deco-7','deco-8','deco-9','deco-10','city2-0','city2-1','city2-2','city2-3','city2-4','city2-5','city2-6','city2-7','city2-8','v-coupe','v-hatch','v-sedan','v-suv','v-luxury','v-van','v-delivery','v-flatbed','v-truck','v-taxi2','v-ambulance','v-garbage','v-firetruck','v-police','v-race','qSUV','market','drinks','flower2','flower3','hedge','tent','signstreet','roadlamp','statue'];
function instantiate(source,x,z,height,{rotation=0,tint=null,width=null,animate=false,staticObject=false}={}){
 const obj=skinClone(source.scene||source);
const curated=[assets.pinkHotel,assets.aquaHotel,assets.yellowHotel,assets.lifeGuard,assets.beachSet,assets.cafeSet].includes(source);
if(curated){const remove=[];obj.traverse(o=>{if(o.isMesh&&!Array.isArray(o.material)&&/^(Base_Earth|Sand|Sidewalk|Terrazzo)$/i.test(o.material.name))remove.push(o);});for(const o of remove)o.removeFromParent();}
obj.updateMatrixWorld(true);
 const b=new T.Box3().setFromObject(obj),s=b.getSize(new T.Vector3()),c=b.getCenter(new T.Vector3()); const scale=height/Math.max(s.y,.001);
 const root=new T.Group();root.add(obj);obj.position.sub(c);obj.position.y+=s.y/2;
 const horizontal=width?width/(curated&&[assets.pinkHotel,assets.aquaHotel,assets.yellowHotel].includes(source)?Math.max(s.x,.001):Math.max(s.x,s.z,.001)):scale;root.scale.set(horizontal,scale,horizontal);
 root.position.set(x,elevation(x,z),z);root.rotation.y=rotation;root.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;if(tint&&!curated){const m=o.material;const color=(mat)=>{let a=mat.clone();if(a.color){const lum=a.color.r*.3+a.color.g*.6+a.color.b*.1;if(a.map){a.color.lerp(new T.Color(tint),.13);}else if(/^(main|bricks|wall|walls|concrete|plaster|facade)$/i.test(a.name)){a.color.set(tint);}else if(/^(white|light)$/i.test(a.name)){a.color.lerp(new T.Color('#f6e1ca'),.55);}else if(lum>.18&&!/skin|hair|face|glass/i.test(a.name))a.color.lerp(new T.Color(tint),.38);}return a};o.material=Array.isArray(m)?m.map(color):color(m);}}});
 const isPalm=[assets.palm,assets.palm2,assets.palm3,assets.palm4].includes(source),isCar=[assets.car1,assets.car2,assets.car3,assets.car4,assets.car5,assets.qSUV,assets.retroWedge,assets.retroClassic,assets.retroMuscle,assets.retroConvertible,assets.classicOpen,...Object.keys(assets).filter(k=>k.startsWith('v-')).map(k=>assets[k])].includes(source),isPerson=[assets.male,assets.male2,assets.female,assets.female2,assets.beach].includes(source);
 root.traverse(o=>{if(!o.isMesh)return;const fix=m=>{const a=m.clone();if('metalness' in a){const n=a.name||'';if(/neon|warmglass|lit.window/i.test(n)){a.emissive.copy(a.color);a.emissiveIntensity=/neon/i.test(n)?1.65:.85;a.roughness=.38;a.metalness=0;}else if(/glass|window|chrome|metallic/i.test(n)){a.roughness=.24;a.metalness=/chrome/i.test(n)?.76:.18;a.envMap=reflectionTexture;a.envMapIntensity=.65;}else if(isCar){a.roughness=a.map?.48:/tyre|tire|rubber/i.test(n)?.9:.34;a.metalness=/tyre|tire|rubber/i.test(n)?0:.12;a.envMap=reflectionTexture;a.envMapIntensity=.65;}else{a.metalness=Math.min(a.metalness||0,.25);a.roughness=Math.max(.56,Math.min(.92,a.roughness||.8));}}if(a.color&&isPalm){const c=a.color;a.color.set(c.g>c.r?'#78963c':'#a47854');}if(a.color&&isCar&&!a.map&&tint&&!/glass|window|tire|tyre|wheel|light|black|chrome/i.test(a.name)){const c=a.color;if(/body|paint|car|color|colour/i.test(a.name)||Math.max(c.r,c.g,c.b)-Math.min(c.r,c.g,c.b)>.16)a.color.set(tint);}if(a.color&&isPerson&&/skin/i.test(a.name)&&a.color.r<.03){a.color.set('#aa7652');}return a;};o.material=Array.isArray(o.material)?o.material.map(fix):fix(o.material);});
 if(staticObject)attachStatic(root,x,z);else scene.add(root);
 if(animate&&source.animations?.length){const mix=new T.AnimationMixer(obj);mixers.push(mix);root.anim={mix,clips:source.animations,active:null};}
 return root;
}
function action(o,type){if(!o.anim)return;const {mix,clips}=o.anim;let clip=clips.find(a=>a.name.toLowerCase()===type)||clips.find(a=>new RegExp(type==='walk'?'walk|run':type==='idle'?'idle|stand':'run','i').test(a.name))||clips[0];if(o.anim.active===clip)return;mix.stopAllAction();mix.clipAction(clip).reset().play();o.anim.active=clip;}
function floor(x,z,w,h,color,y=-.04){const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshStandardMaterial({color,roughness:.9}));m.rotation.x=-Math.PI/2;m.position.set(x,y,z);m.receiveShadow=true;scene.add(m);return m;}
const seaMat=new T.ShaderMaterial({uniforms:{time:{value:0},sunDir:{value:sunDir}},vertexShader:`varying vec3 p;void main(){p=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,fragmentShader:`varying vec3 p;uniform float time;uniform vec3 sunDir;float hash(vec2 v){return fract(sin(dot(v,vec2(127.1,311.7)))*43758.5453);}void main(){float shore=82.+5.*sin(p.z*.016)+2.5*sin(p.z*.051);float d=p.x-shore;float wave=sin(p.z*.22-time*.8)*.8+sin(p.z*.061+time*.6)*1.3;if(d<wave)discard;vec2 q=p.xz*vec2(.55,.41);vec2 i=floor(q);vec2 f=fract(q);float k=hash(i+vec2(step(1.,f.x+f.y)*7.));vec3 c=mix(vec3(.19,.62,.56),vec3(.035,.22,.38),smoothstep(0.,100.,d));c+=.07*(k-.5);float a=sin(p.x*.75+p.z*.29-time*1.4);float b=sin(p.x*.21-p.z*.47+time*.8);vec3 n=normalize(vec3(a*.13,1.,b*.12));vec3 v=normalize(cameraPosition-p);float sp=pow(max(0.,dot(n,normalize(sunDir+v))),42.);float fres=pow(1.-max(0.,dot(n,v)),4.);c=mix(c,vec3(.87,.41,.26),fres*.44);c+=vec3(1.5,.72,.24)*sp*(.3+.7*k);float foam=1.-smoothstep(.15,1.65,abs(d-wave-1.));foam+=.4*(1.-smoothstep(.12,1.4,abs(d-wave-7.-sin(p.z*.19+time)*1.4)));foam*=.65+.35*k;c=mix(c,vec3(.96,.88,.72),clamp(foam,0.,1.));float fog=1.-exp(-pow(length(cameraPosition-p)*.0015,2.));c=mix(c,vec3(.86,.56,.47),fog*.88);gl_FragColor=vec4(c,1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`});
const water=new T.Mesh(new T.PlaneGeometry(2000,3100),seaMat);water.rotation.x=-Math.PI/2;water.position.set(1050,.015,-750);scene.add(water);
const canvasTex=(w,h,draw)=>{const a=document.createElement('canvas');a.width=w;a.height=h;draw(a.getContext('2d'));const t=new T.CanvasTexture(a);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4;return t;};
const sand=canvasTex(512,512,c=>{c.fillStyle='#e7c9a0';c.fillRect(0,0,512,512);for(let n=0;n<5500;n++){const x=rand()*512,y=rand()*512;c.fillStyle=rand()<.5?'#b98c6020':'#fff3d436';c.fillRect(x,y,1+rand()*2,1+rand()*2);}for(let n=0;n<80;n++){c.fillStyle='#d5b68c25';c.fillRect(rand()*512,rand()*512,10+rand()*35,1+rand()*3);}});
sand.repeat.set(10,160);
const mapShapes=[],mapRoads=[],mapBuildings=[],landIslands=[{x:210,z:-535,rx:86,rz:118},{x:375,z:-780,rx:112,rz:137},{x:460,z:-1065,rx:100,rz:148}];
const bridges=[[[62,-535],[210,-535]],[[210,-535],[375,-780]],[[375,-780],[460,-1065]]];
const ponds=[[-785,-1450,71,52],[-610,-1600,66,100],[-905,-1730,90,54],[-1010,-1530,86,100]];
const zones=[{name:'Ocean Drive',x:0,z:-700},{name:'Downtown',x:-255,z:-680},{name:'Coral Heights',x:-610,z:-700},{name:'Harbor Point',x:-720,z:70},{name:'Mangrove Marsh',x:-790,z:-1550},{name:'Pine Ridge',x:-1220,z:-670},{name:'Coral Keys',x:375,z:-780}];
function zone(x,z){return x>95?'Coral Keys':x<-980?'Pine Ridge':x<-480&&z<-1260?'Mangrove Marsh':x<-550&&z> -230?'Harbor Point':x>-45?'Ocean Drive':x>-480?'Downtown':'Coral Heights';}
function inEllipse(x,z,e){return ((x-e.x)/e.rx)**2+((z-e.z)/e.rz)**2<=1;}
function onBridge(x,z){return bridges.some(([a,b])=>{let dx=b[0]-a[0],dz=b[1]-a[1],t=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz)));return Math.hypot(x-a[0]-t*dx,z-a[1]-t*dz)<8;});}
function landAt(x,z){return x<=80+5*Math.sin(z*.016)+2.5*Math.sin(z*.051)||landIslands.some(e=>inEllipse(x,z,e))||onBridge(x,z);}
function elevation(x,z){if(x>=-980||z<-1260)return 0;const k=Math.min(1,(-980-x)/130);return k*(9+14*Math.sin(z*.006+.7)**2+12*Math.sin(x*.012+z*.004)**2);}
function ellipse(x,z,rx,rz,color,y=.06){const m=new T.Mesh(new T.CircleGeometry(1,42),new T.MeshStandardMaterial({color,roughness:.92}));m.rotation.x=-Math.PI/2;m.scale.set(rx,rz,1);m.position.set(x,y,z);m.receiveShadow=true;scene.add(m);mapShapes.push({kind:'ellipse',x,z,rx,rz,color});return m;}
function regionFloor(x,z,width,height,color,y=.002){mapShapes.push({kind:'rect',x,z,w:width,h:height,color});return floor(x,z,width,height,color,y);}
regionFloor(-465,-760,1090,2200,'#c7bea9',-.04);
regionFloor(-1230,-760,500,2200,'#83936b',-.035);
regionFloor(-742,-1490,505,530,'#7f956b',.004);
regionFloor(-760,40,430,480,'#a4a5a3',.005);regionFloor(-954,55,47,520,'#527f87',.018);
for(const [x,z,rx,rz] of ponds)ellipse(x,z,rx,rz,'#698e81',.012);
for(const e of landIslands){ellipse(e.x,e.z,e.rx,e.rz,'#dfc79d',.045);ellipse(e.x,e.z,e.rx*.87,e.rz*.87,'#a2b17b',.048);}
const hillGeo=new T.PlaneGeometry(500,2200,40,110);hillGeo.rotateX(-Math.PI/2);const hp=hillGeo.attributes.position;for(let n=0;n<hp.count;n++)hp.setY(n,elevation(hp.getX(n)-1230,hp.getZ(n)-760)-.012);hillGeo.computeVertexNormals();const hills=new T.Mesh(hillGeo,new T.MeshStandardMaterial({color:'#899b70',flatShading:true,roughness:1}));hills.position.set(-1230,0,-760);hills.receiveShadow=true;scene.add(hills);

const beachFloor=floor(64,-760,91,2200,'#ffffff',-.025);beachFloor.material.map=sand;
const tile=canvasTex(256,256,c=>{c.fillStyle='#d6b8ad';c.fillRect(0,0,256,256);for(let y=0;y<256;y+=64)for(let x=0;x<256;x+=64){c.fillStyle=['#d7bcb0','#dfc5b8','#d1b3a5','#e3c9b8'][Math.floor(rand()*4)];c.fillRect(x+1,y+1,62,62);}});
function paving(x,z,w,h){const m=floor(x,z,w,h,'#fff',.025),t=tile.clone();t.repeat.set(w/5,h/5);t.needsUpdate=true;m.material.map=t;return m;}
paving(21,-760,13,2200);paving(-15,-760,9,2200);
const asphalt=canvasTex(512,1024,c=>{c.fillStyle='#777079';c.fillRect(0,0,512,1024);c.fillStyle='#f0e2d0';c.fillRect(28,0,3,1024);c.fillRect(480,0,3,1024);c.fillStyle='#e6c46b';for(let j=25;j<1024;j+=180){c.fillRect(250,j,5,85);c.fillRect(260,j,5,85);}c.fillStyle='#eee3d7';for(let j=40;j<1024;j+=180){c.fillRect(137,j,4,85);c.fillRect(373,j,4,85);}for(let j=43;j<480;j+=51)c.fillRect(j,35,29,75);});
function road(x,z,w,h,horizontal=false){mapRoads.push({x,z,w,h});const m=floor(x,z,w,h,'#fff',.045),t=asphalt.clone();t.repeat.set(horizontal?w/95:1,horizontal?1:h/95);if(horizontal){t.center.set(.5,.5);t.rotation=Math.PI/2;}t.needsUpdate=true;m.material.map=t;}
road(3,-760,28,2200);
for(let x=-100;x>=-900;x-=100){const end=x<-480?-1240:-1860;road(x,(340+end)/2,15,340-end);paving(x-10,(340+end)/2,4,340-end);paving(x+10,(340+end)/2,4,340-end);}
for(let z=270;z>-1810;z-=105){const width=z<-1240?490:970;road(-width/2,z,width,15,true);paving(-width/2,z+10,width,4);paving(-width/2,z-10,width,4);}
function linkRoad(a,b,width=14){const dx=b[0]-a[0],dz=b[1]-a[1],len=Math.hypot(dx,dz);const m=floor((a[0]+b[0])/2,(a[1]+b[1])/2,width,len,'#77777a',.083);m.rotation.z=Math.atan2(dx,dz);mapRoads.push({line:[a,b],width});return m;}
for(const [a,b] of bridges)linkRoad(a,b,13);
linkRoad([3,-535],[62,-535],14);
for(const e of landIslands){linkRoad([e.x,e.z-e.rz*.72],[e.x,e.z+e.rz*.72],10);linkRoad([e.x-e.rx*.68,e.z],[e.x+e.rx*.68,e.z],9);}
linkRoad([-500,-1240],[-900,-1240],12);
linkRoad([-500,-1700],[-760,-1780],10);
let player,car=null,mode='walk',yaw=0,pitch=.12,keys={},joy={x:0,y:0},mission=false,cash=0,vel=0,overview=false;
async function setup(){
 await Promise.all(names.map(load));let optionalNames=[];try{optionalNames=await fetch('./assets/optional.json').then(r=>r.json());}catch{}await Promise.allSettled(optionalNames.map(load));optionalNames=optionalNames.filter(k=>assets[k]);
 let miami=null;try{miami=await loader.loadAsync('./assets/miami.glb')}catch{}
 let front=[];
 if(miami){for(const key of ['deco_hotel_3f','deco_apartments_4f','corner_bodega_2f','cafe_cuban_2f','modern_condo_8f']){const o=miami.scene.getObjectByName(key)||miami.scene.children.find(n=>n.name.toLowerCase().includes(key));if(o)front.push({scene:o});}}
 const facades=[...Array.from({length:15},(_,n)=>assets['facade-'+n]),...Array.from({length:11},(_,n)=>assets['deco-'+n])];const special=Array.from({length:9},(_,n)=>assets['city2-'+n]);
 const shops='abcdefghijklmn'.split('').map(k=>assets['building-'+k]).filter(Boolean);
 const towers='abcde'.split('').map(k=>assets['tower-'+k]).filter(Boolean);
 const houses=[...'acehjmqs'.split('').map(k=>assets['house-'+k]),...'bdfgiklnoprtu'.split('').map(k=>assets['villa-'+k]),special[7],special[8]].filter(Boolean);
 if(front.length<2)front=facades.slice(0,5);
 const stat=(source,x,z,h,opt={})=>instantiate(source,x,z,h,{...opt,staticObject:true});
 const placed=new Map(),usedTypes=new Set();
 function build(source,x,z,h,w,rot,tint){usedTypes.add(source);const b=stat(source,x,z,h,{rotation:rot,width:w,tint});buildings.push(b);const bb=new T.Box3().setFromObject(b);colliders.push(bb);mapBuildings.push({x:bb.min.x,z:bb.min.z,w:bb.max.x-bb.min.x,h:bb.max.z-bb.min.z});placed.set(Math.round(x)+','+Math.round(z),b);return b;}
 // Each stretch has a curated architectural identity and a shuffled, non-repeating model deck.
 const curatedHotels=['pinkHotel','aquaHotel','yellowHotel','decoApartment','decoHouse'].map(k=>assets[k]).filter(Boolean);const coastalColors=['#f5d6be','#e9a6b8','#a7d8d1','#f6e5cc','#e2c5e7','#f2ca8b','#c4d4e5','#f2b8a5'];
 const designDeck=[...curatedHotels,...front,...facades,...special.slice(0,7),...shops];let deck=[],previous=null;
 function nextDesign(pool){if(!deck.length){deck=[...new Set(pool)];for(let n=deck.length-1;n>0;n--){const j=Math.floor(rand()*(n+1));[deck[n],deck[j]]=[deck[j],deck[n]];}}let src=deck.pop();if(src===previous&&deck.length){deck.unshift(src);src=deck.pop();}previous=src;return src;}
 const landmarkSites=[];
 for(let block=0;block<20;block++){const center=217.5-block*105;
 const historic=block>=1&&block<=5,modern=block>=6&&block<=11;
 const pool=historic?[...curatedHotels,...front,...facades,...special.slice(1,7)]:modern?[...front.slice(3),...shops,...facades.slice(8),...special.slice(0,7)]:designDeck;
 deck=[];
 // Four designed parcels per block: frontage is tightly knit, rooflines and heights deliberately alternate.
 const slots=[{z:29,w:19},{z:8,w:20},{z:-13,w:19},{z:-34,w:17}];
 for(let k=0;k<slots.length;k++){const slot=slots[k];
 if((block===4&&k===1)||(block===10&&k===2)||(block===15&&k===0)){landmarkSites.push({x:-26,z:center+slot.z});continue;}
 const hero=[assets.aquaHotel||front[0],assets.pinkHotel||front[1],assets.yellowHotel||front[2],front[3]];
 const src=block===2?hero[k]:block===3?[front[0],front[1],front[2],front[4]][k]:nextDesign(pool);
 const isHotel=front.includes(src)||curatedHotels.includes(src);
 const h=block===2?[15.5,13,11.5,14.5][k]:isHotel?(src===front[4]?23:9+rand()*7):modern?10+rand()*17:7+rand()*10;
 const x=(block===2?-31:-27)-(k%2?1.5:0)-rand()*1.8,z=center+slot.z;
 const col=coastalColors[(block*3+k*2)%coastalColors.length];
 const bb=build(src,x,z,h,slot.w,Math.PI/2,col);
 // Imported rooftop ventilation and balcony-side planters add readable differences without inventing meshes.
 if(!isHotel&&k%2===0&&h>10){const ac=stat(assets.ac,x-1,z+2,1.05);ac.position.y=h+.15;}
 if(k%2===0){stat(assets.potted,-18.9,z-6,1.1,{rotation:rand()*6.28});stat(choose([assets.flower,assets.flower2,assets.flower3]),-18.7,z-6,.58);}
 }}
 // Inland blocks: vary density, use architecture selected for the actual district, add courtyards, pocket parks and irregular setbacks.
 for(let row=0;row<9;row++){const x=-53-row*100;for(let block=0;block<20;block++){const z=217.5-block*105;const downtown=(row>=1&&row<=4&&block>=3&&block<=12),residential=row>=5||block<2||block>16;const park=(row+block*3)%17===0;
 if(zone(x,z)==='Mangrove Marsh'||zone(x,z)==='Harbor Point')continue;
 if(park){ellipse(x,z,27,34,'#a8b789',.01);for(let j=0;j<20;j++){stat(choose([assets.palm,assets.palm2,assets.palm3,assets.palm4,assets.tree,assets.tree2]),x-24+rand()*48,z-32+rand()*64,4+rand()*6,{rotation:rand()*6.28});}stat(assets.statue,x,z,5.3);continue;}
 let pool=residential?[...houses,...[assets.medVilla,assets.decoHouse].filter(Boolean),...facades.slice(0,8)]:downtown?[...towers,...towers,...[assets.decoTower,assets.decoApartment].filter(Boolean),...special.slice(0,7),...shops]:[...facades,...shops,...special.slice(1,7)];
 deck=[];const n=residential?3:2;
 for(let a=0;a<(row===0?1:2);a++)for(let b=0;b<n;b++){const bx=x-18+a*35+(rand()-.5)*8,bz=z-30+b*(60/(n-1))+(rand()-.5)*8;
 let src=nextDesign(pool),isTower=towers.includes(src);let h=residential?4.8+rand()*6:downtown?(isTower?29+Math.pow(rand(),1.4)*61:12+rand()*23):9+rand()*20;let w=residential?13+rand()*10:20+rand()*10;
 build(src,bx,bz,h,w,rand()<.5?Math.PI/2:Math.PI*1.5,choose(coastalColors));
 if(residential){stat(choose([assets.tree,assets.tree2,assets.palm]),bx-9,bz+7,4+rand()*3,{rotation:rand()*6.28});stat(assets.bush,bx+9,bz-6,1.15,{rotation:rand()*6.28});}
 }
 // Backstreet infill near the beachfront instead of an empty parking-lot-like gap.
 if(row===0&&block%3!==0){let src=nextDesign([...facades,...special.slice(1,7)]);build(src,x+9,z,10+rand()*11,19,Math.PI/2,choose(coastalColors));}
 if(downtown&&block%3===0){stat(assets.statue,x,z,5);stat(assets.planter,x+5,z+5,1.1);}
 }}
 for(const p of landmarkSites){ellipse(p.x,p.z,9,10,'#c7c5a0',.035);stat(assets.statue,p.x,p.z,4.8);for(let j=0;j<5;j++){let t=j/5*6.28;stat(choose([assets.bush,assets.flower2,assets.flower3]),p.x+Math.cos(t)*6,p.z+Math.sin(t)*6,.8);}}
 const palms=[assets.palm,assets.palm2,assets.palm3,assets.palm4];
 // Port: warehouses, yard equipment, container rows, concrete loading areas.
 for(let x=-925;x<-590;x+=66){for(let z=-170;z<250;z+=105){build(choose([assets.factory1,assets.factory2,assets.factory3,assets.factory4,assets.factory5]),x,z,9+rand()*12,38,Math.PI/2,choose(['#b9b1a3','#e0c1a8','#a8b8b8']));for(let j=0;j<4;j++)stat(choose([assets.container1,assets.container2]),x+18+j*4.5,z+29,2.7,{tint:choose(['#ab6454','#508997','#bfa261']),rotation:Math.PI/2});}}
 stat(assets.watertower,-820,240,23);for(let z=-170;z<270;z+=60){stat(assets.dock,-933,z,2.1,{rotation:Math.PI/2,width:15});stat(choose([assets.tug,assets.boat2,assets.houseboat]),-953,z+9,3+rand()*2,{rotation:Math.PI});}stat(assets.cargo,-953,248,9,{width:47,rotation:0});
 // Wetlands and pine ridge: distinct vegetation, rocky uplands and ponds.
 const trails=[];for(let j=0;j<20;j++){const z=270-j*105,x=-1200+65*Math.sin(j*.52);trails.push([x,z]);}for(let j=1;j<trails.length;j++){const a=trails[j-1],b=trails[j];mapRoads.push({line:[a,b],width:6});const pts=[],inds=[];for(let t=0;t<=20;t++){let x=T.MathUtils.lerp(a[0],b[0],t/20),z=T.MathUtils.lerp(a[1],b[1],t/20);for(const off of [-3,3])pts.push(x+off,elevation(x+off,z)+.08,z);if(t){let n=t*2;inds.push(n-2,n-1,n,n-1,n+1,n);}}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pts,3));g.setIndex(inds);g.computeVertexNormals();const m=new T.Mesh(g,new T.MeshStandardMaterial({color:'#b8a784',side:T.DoubleSide}));m.receiveShadow=true;scene.add(m);}
 for(let n=0;n<460;n++){let x=-1000-rand()*440,z=300-rand()*2090;if(Math.abs(x-(-1200+65*Math.sin((270-z)/105*.52)))<11)continue;stat(choose([assets.pine,assets.tree,assets.tree2,assets.rock,assets.rock2]),x,z,4+rand()*8,{rotation:rand()*6.28});}
 for(let n=0;n<330;n++){let x=-505-rand()*470,z=-1275-rand()*520;if(ponds.some(([px,pz,rx,rz])=>inEllipse(x,z,{x:px,z:pz,rx,rz})))continue;stat(choose([assets.reeds,assets.grass,assets.bush,assets.tree2]),x,z,.7+rand()*3.8,{rotation:rand()*6.28});}
 for(const [x,z,rx,rz] of ponds){stat(assets.airboat,x,z,1.8,{rotation:rand()*6.28});for(let j=0;j<25;j++){let t=rand()*6.28;stat(assets.reeds,x+Math.cos(t)*rx,z+Math.sin(t)*rz,1.2+rand(),{rotation:t});}}
 // Keys: waterfront villas, marinas, palms and boats on distinct linked islands.
 for(const e of landIslands){for(let j=0;j<12;j++){let t=j/12*6.28,x=e.x+Math.cos(t)*e.rx*.56,z=e.z+Math.sin(t)*e.rz*.65;build(choose([...houses,...facades.slice(0,7)]),x,z,5+rand()*5,11+rand()*4,t,choose(palette));stat(choose(palms),e.x+Math.cos(t)*e.rx*.8,e.z+Math.sin(t)*e.rz*.81,5+rand()*5,{rotation:t});}for(let j=0;j<7;j++){let t=j/7*6.28;const x=e.x+Math.cos(t)*(e.rx+9),z=e.z+Math.sin(t)*(e.rz+9);stat(choose([assets.boat,assets.boat2,assets.boat3,assets.houseboat]),x,z,2+rand()*3,{rotation:t});}}
 for(let j=0;j<8;j++){stat(choose([assets.boat,assets.boat2,assets.boat3]),105+rand()*35,-80-j*35,2+rand()*2,{rotation:rand()*6.28});}
 stat(assets.cargo,150,-1500,12,{rotation:Math.PI/2,width:65});stat(assets.tug,125,-1535,5,{rotation:Math.PI/2});
 for(let z=292,i=0;z>-1820;z-=15,i++){if(z<110&&z>-470&&i%7!==0){const mz=z+4;floor(3,mz,1.7,7.8,'#c7bcb1',.065);floor(3,mz,1.35,7.3,'#85965e',.071);for(let j=0;j<3;j++){stat(assets.bush,3,mz-2.6+j*2.6,.6+rand()*.23);stat(choose([assets.flower2,assets.flower3,assets.flower]),3.3,mz-2.3+j*2.6,.5);}}stat(choose(palms),22.5,z,6.7+rand()*3.5,{rotation:rand()*6.28});stat(choose(palms),-15,z-8,6+rand()*3,{rotation:rand()*6.28});
 if(i%2===0){stat(i%4===0?(assets.decoLamp||assets.roadlamp):assets.lamp,17.4,z+4,5.3,{rotation:Math.PI/2});stat(assets.bench,24,z-5,.85,{rotation:Math.PI/2,tint:'#b89b81'});}
 if(i%3===0){stat(assets.planter,-12,z+3,.8,{rotation:rand()*6.28});stat(assets.bush,-12,z+3,1.1,{tint:'#729150'});stat(assets.flower,-12.1,z+2.6,.55,{rotation:rand()*6.28});stat(assets.potted,-17,z-3,1.25,{rotation:rand()*6.28});}
 if(i%5===0){stat(assets.trafficlight,15.2,z,4.2,{rotation:Math.PI/2});}
 // Street cafes as clusters of imported tables, chairs and umbrellas.
 if(i%4!==1){for(let j=0;j<(i%3===0?3:2);j++){const zz=z+j*3.1;if(assets.cafeSet&&i%3===0){stat(assets.cafeSet,-18,zz,2.65,{rotation:rand()*6.28});continue;}stat(choose([assets.parasol,assets.parasol2]),-18,zz,2.4,{tint:choose(palette)});stat(assets.table,-18,zz,.78,{rotation:rand()*6.28});stat(assets.seat,-17.1,zz,.84,{rotation:Math.PI/2});stat(assets.seat,-18.9,zz,.84,{rotation:-Math.PI/2});}}
 // Beach clusters separated by open sand, with loungers and shaded areas.
 if(i%5!==3){for(let j=0;j<(i%3===0?4:3);j++){const bx=32+j*10+rand()*7,bz=z-7+rand()*13;const col=choose(palette);if(assets.beachSet&&i%5===1){stat(assets.beachSet,bx,bz,2.35,{rotation:rand()*6.28});continue;}stat(choose([assets.parasol,assets.parasol2]),bx,bz,2.4,{tint:col,rotation:rand()*6.28});stat(assets.chair,bx+1.5,bz-1,.85,{rotation:Math.PI/2,tint:'#f8e9d8'});stat(assets.chair,bx-1.5,bz+1,.85,{rotation:Math.PI/2,tint:col});}}
 if(i%3===0){for(let j=0;j<5;j++){stat(assets.grass,29+rand()*8,z+rand()*9,.55+rand()*.65,{rotation:rand()*6.28,tint:'#a7a05f'});if(j%2===0)stat(choose([assets.bush,assets.flower2,assets.flower3]),24+rand()*3,z+rand()*8,.6+rand()*.5);}}if(i%11===1){stat(assets.market,29,z,2.7,{rotation:Math.PI/2,tint:'#ecc3a0'});stat(assets.drinks,29,z+4,2.6,{rotation:Math.PI/2,tint:'#a8d7ce'});}if(i%5===1)stat(assets.signstreet,-11,z,2.6,{rotation:Math.PI/2});
 if(i%8===0){stat(assets.lifeGuard||assets.towerwatch,60,z+7,5.0,{rotation:Math.PI/2,tint:'#93c9c4'});stat(assets.stairs,27,z+4,1.0,{rotation:Math.PI/2});}
 if(i%12===0){for(let j=0;j<5;j++){const dock=stat(assets.dock,85+j*10,z-3,2.6,{rotation:Math.PI/2,width:11});dock.position.y=-1.1;}}
 }
 const charModels=[assets.female,assets.female2,assets.male,assets.male2,assets.beach];
 for(let i=0;i<105;i++){const side=i%4;const x=side===0?-12.5:side===1?21:side===2?39+rand()*30:25;const z=i<56?100-rand()*220:280-rand()*2050;const p=instantiate(choose(charModels),x,z,1.55+rand()*.28,{animate:true});p.userData.dir=i%4<2?1:-1;p.rotation.y=p.userData.dir>0?0:Math.PI;action(p,'walk');people.push(p);}
 // A real vehicle roster: each model has its own body style, proportions, paint and role.
 const roster=[
 ['car1',1.36],['car2',1.17],['car3',1.22],['car4',1.42],['car5',1.47],['qSUV',1.95],
 ['v-coupe',1.36],['v-hatch',1.49],['v-sedan',1.48],['v-suv',1.9],['v-luxury',1.85],
 ['v-van',2.18],['v-delivery',2.8],['v-flatbed',2.6],['v-truck',3.0],['v-taxi2',1.55],
 ['v-ambulance',2.55],['v-garbage',3.2],['v-firetruck',3.0],['v-police',1.55],['v-race',1.15],...([['retroConvertible',1.35],['retroMuscle',1.38],['retroWedge',1.21],['retroClassic',1.38],['classicOpen',1.34]].filter(([k])=>assets[k]))];
 const paint=['#d97691','#52aaad','#efad54','#b58dd9','#f3e8d2','#4e6376','#de7562','#8aa59b','#c6bdad','#385e80','#b7c971','#d7dbe6'];
 const common=roster.filter(([key])=>!['v-firetruck','v-garbage','v-race','v-ambulance','v-flatbed','v-truck'].includes(key));
 const seenVehicles=new Set();
 function addCar(spec,x,z,dir,speed){let [key,h]=spec;const color=/taxi/i.test(key)?'#eab64c':choose(paint);const p=instantiate(assets[key],x,z,h,{tint:color,rotation:dir===-1?Math.PI:0});p.userData.dir=dir;p.userData.speed=speed;p.userData.model=key;traffic.push(p);seenVehicles.add(key);return p;}
 // The camera's first street view gets every silhouette in a deliberate, believable order.
 const showcase=[assets.retroWedge?'retroWedge':'car2','v-suv',assets.retroClassic?'retroClassic':'v-sedan',assets.retroMuscle?'retroMuscle':'car3','v-van','qSUV',assets.retroConvertible?'retroConvertible':'v-coupe','v-taxi2','v-hatch','v-luxury','v-delivery',assets.classicOpen?'classicOpen':'car4','v-police','v-race','car1','v-ambulance'];
 for(let j=0;j<showcase.length;j++){let key=showcase[j],spec=roster.find(a=>a[0]===key);addCar(spec,j%2?7:-1,65-j*10,j%2?-1:1,4+rand()*4);}
 for(let j=0;j<80;j++){const spec=j<roster.length?roster[j]:choose(common);addCar(spec,j%2?7:-1,-120-(j%40)*41,j%2?-1:1,4+rand()*6);}
 // Parked vehicles at different districts, not only along the main avenue.
 for(let j=0;j<24;j++){const x=j<12?-91:-191,z=42-(j%12)*33;addCar(choose(common),x,z,-1,0);}
 for(let j=0;j<9;j++){addCar(choose(roster.filter(a=>/delivery|flatbed|truck|garbage|van/.test(a[0]))),-690-j*13,12+(j%3)*16,1,0);}
 window.assetReport={loaded:names.length+optionalNames.length,curatedModels:optionalNames,miami:front.length,externalOnly:true,characterAnimations:assets.male.animations.map(a=>a.name),worldLength:2140,worldWidth:2030,regions:zones.length,roadSegments:mapRoads.length,buildingTypes:usedTypes.size,vehicleTypes:seenVehicles.size,staticChunks:chunks.size};
 // Batch imported static meshes in spatial chunks, preserving their source geometry and texture maps.
 let batches=0;for(const chunk of chunks.values()){chunk.updateMatrixWorld(true);const groups=new Map();
 chunk.traverse(o=>{if(!o.isMesh||o.isSkinnedMesh)return;const ms=Array.isArray(o.material)?o.material:[o.material],single=ms.length===1;
 const sig=ms.map(m=>[m.type,m.map?.uuid,m.normalMap?.uuid,m.roughnessMap?.uuid,m.metalnessMap?.uuid,m.alphaMap?.uuid,m.emissiveMap?.uuid,m.emissive?.getHex(),m.emissiveIntensity,m.envMap?.uuid,m.envMapIntensity,m.transparent,m.opacity,m.alphaTest,m.side,m.roughness,m.metalness,m.vertexColors,single?'instance':m.color?.getHex()].join(':')).join('|');
 const key=o.geometry.uuid+'|'+sig;let g=groups.get(key);if(!g){g={geometry:o.geometry,materials:ms,single,items:[]};groups.set(key,g);}g.items.push({matrix:o.matrixWorld.clone(),color:single&&ms[0].color?ms[0].color.clone():new T.Color(0xffffff)});
 });
 chunk.clear();for(const g of groups.values()){const mat=g.single?g.materials[0].clone():g.materials;if(g.single&&mat.color)mat.color.set(0xffffff);const o=new T.InstancedMesh(g.geometry,mat,g.items.length);g.items.forEach((v,n)=>{o.setMatrixAt(n,v.matrix);if(g.single&&mat.color)o.setColorAt(n,v.color);});o.instanceMatrix.needsUpdate=true;if(o.instanceColor)o.instanceColor.needsUpdate=true;o.computeBoundingSphere();o.castShadow=true;o.receiveShadow=true;chunk.add(o);batches++;}}
 window.assetReport.staticBatches=batches;window.assetReport.embeddedTextures=true;
 buildMap();cull(10,13);
 player=instantiate(assets.male,10,13,1.78,{animate:true});action(player,'idle');player.rotation.y=Math.PI;
 const parked=instantiate(assets.retroWedge||assets.car2,12,8,1.22,{tint:'#ed9aba',rotation:Math.PI});parked.userData.speed=0;parked.userData.dir=-1;traffic.push(parked);
 camera.position.set(10,4.2,22);$('loading').remove();window.gameReady=true;window.palmBay={player,traffic,people,buildings,enter,toggleView,toggleMap,keys,zone,viewAt:(x,z,y=22,dx=27,dz=31)=>{player.position.set(x,0,z);overview=true;camera.position.set(x+dx,y+elevation(x,z),z+dz);lastCull=-10;lastShadow=-5;},get mode(){return mode;}};
}
function enter(){if(car){player.position.copy(car.position).add(new T.Vector3(2.5,0,0));player.visible=true;car.userData.speed=0;car=null;mode='walk';return;}let n=traffic.filter(p=>p.position.distanceTo(player.position)<7).sort((a,b)=>a.position.distanceTo(player.position)-b.position.distanceTo(player.position))[0];if(n){car=n;player.visible=false;yaw=car.rotation.y===Math.PI?0:Math.PI;mode='drive';vel=0;}}
function toggleView(){overview=!overview;}
function startMission(){mission=true;$('mission').textContent='Lieferung: fahre 80 m Richtung Süden';}
addEventListener('keydown',e=>{keys[e.code]=true;if(e.repeat)return;if(e.code==='KeyE')enter();if(e.code==='KeyC')toggleView();if(e.code==='KeyM')startMission();});addEventListener('keyup',e=>keys[e.code]=false);addEventListener('blur',()=>keys={});$('enter').onclick=enter;$('cam').onclick=toggleView;$('job').onclick=startMission;
let drag=null;renderer.domElement.addEventListener('pointerdown',e=>{drag={x:e.clientX,y:e.clientY};renderer.domElement.setPointerCapture(e.pointerId)});renderer.domElement.addEventListener('pointermove',e=>{if(!drag)return;yaw-=(e.clientX-drag.x)*.006;pitch=T.MathUtils.clamp(pitch+(e.clientY-drag.y)*.004,-.18,.75);drag={x:e.clientX,y:e.clientY};});renderer.domElement.addEventListener('pointerup',()=>drag=null);
const stick=$('stick'),knob=$('knob');function jmove(e){const r=stick.getBoundingClientRect(),x=e.clientX-r.left-r.width/2,y=e.clientY-r.top-r.height/2,l=Math.max(1,Math.hypot(x,y)/43);joy={x:x/l/43,y:y/l/43};knob.style.transform='translate('+x/l+'px,'+y/l+'px)';}stick.onpointerdown=e=>{stick.setPointerCapture(e.pointerId);jmove(e)};stick.onpointermove=e=>{if(stick.hasPointerCapture(e.pointerId))jmove(e)};stick.onpointerup=stick.onpointercancel=()=>{joy={x:0,y:0};knob.style.transform='none'};
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);});
const MAP={x:-1500,z:-1900,w:2200,h:2300},mapScale=1.5,mapTexture=document.createElement('canvas');mapTexture.width=MAP.w*mapScale;mapTexture.height=MAP.h*mapScale;let mapOpen=false,waypoint=null;
function buildMap(){const c=mapTexture.getContext('2d');c.setTransform(mapScale,0,0,mapScale,-MAP.x*mapScale,-MAP.z*mapScale);c.fillStyle='#457f93';c.fillRect(MAP.x,MAP.z,MAP.w,MAP.h);for(const q of mapShapes){c.fillStyle=q.color;c.beginPath();if(q.kind==='ellipse')c.ellipse(q.x,q.z,q.rx,q.rz,0,0,Math.PI*2);else c.rect(q.x-q.w/2,q.z-q.h/2,q.w,q.h);c.fill();}c.fillStyle='#ead4ad';c.beginPath();c.moveTo(20,WORLD.minZ);for(let z=WORLD.minZ;z<=WORLD.maxZ;z+=12)c.lineTo(82+5*Math.sin(z*.016)+2.5*Math.sin(z*.051),z);c.lineTo(20,WORLD.maxZ);c.closePath();c.fill();
for(const q of mapBuildings){c.fillStyle='#8c8a83';c.fillRect(q.x,q.z,q.w,q.h);}for(const q of mapRoads){c.fillStyle='#f6f2e7';c.strokeStyle='#f6f2e7';if(q.line){c.lineWidth=q.width;c.beginPath();c.moveTo(...q.line[0]);c.lineTo(...q.line[1]);c.stroke();}else c.fillRect(q.x-q.w/2,q.z-q.h/2,q.w,q.h);}}
function marker(c,x,z,r=6){c.save();c.translate(x,z);c.rotate(-yaw);c.fillStyle='#fff';c.strokeStyle='#273641';c.lineWidth=2;c.beginPath();c.moveTo(0,-r*1.6);c.lineTo(r,r);c.lineTo(0,r*.5);c.lineTo(-r,r);c.closePath();c.fill();c.stroke();c.restore();}
function drawMap(actor){const c=$('mini').getContext('2d'),n=$('mini').width;const zoom=.85;c.fillStyle='#457f93';c.fillRect(0,0,n,n);c.save();c.translate(n/2,n/2);c.rotate(yaw);c.scale(zoom,zoom);c.translate(-actor.position.x,-actor.position.z);c.drawImage(mapTexture,MAP.x,MAP.z,MAP.w,MAP.h);if(waypoint){c.strokeStyle='#c588ee';c.lineWidth=4;c.setLineDash([6,5]);c.beginPath();c.moveTo(actor.position.x,actor.position.z);c.lineTo(waypoint.x,waypoint.z);c.stroke();c.setLineDash([]);c.fillStyle='#c588ee';c.beginPath();c.arc(waypoint.x,waypoint.z,6,0,6.3);c.fill();}c.restore();c.save();c.translate(n/2,n/2);c.fillStyle='#fff';c.strokeStyle='#23343c';c.lineWidth=2;c.beginPath();c.moveTo(0,-12);c.lineTo(7,8);c.lineTo(0,4);c.lineTo(-7,8);c.closePath();c.fill();c.stroke();c.restore();c.fillStyle='white';c.font='bold 11px Arial';c.fillText('N',n/2+Math.sin(yaw)*(n/2-14)-4,n/2-Math.cos(yaw)*(n/2-14)+4);if(mapOpen)drawFull(actor);}
const full=$('fullmap'),fullC=full.getContext('2d');function drawFull(actor){const k=Math.min(full.width/MAP.w,full.height/MAP.h),ox=(full.width-MAP.w*k)/2,oy=(full.height-MAP.h*k)/2;fullC.fillStyle='#284d5d';fullC.fillRect(0,0,full.width,full.height);fullC.drawImage(mapTexture,ox,oy,MAP.w*k,MAP.h*k);fullC.font='bold 12px Arial';fullC.textAlign='center';for(const p of zones){const x=ox+(p.x-MAP.x)*k,z=oy+(p.z-MAP.z)*k;fullC.lineWidth=3;fullC.strokeStyle='#293c42';fullC.strokeText(p.name,x,z);fullC.fillStyle='#fff';fullC.fillText(p.name,x,z);}marker(fullC,ox+(actor.position.x-MAP.x)*k,oy+(actor.position.z-MAP.z)*k,6);if(waypoint){fullC.fillStyle='#bd75ef';fullC.beginPath();fullC.arc(ox+(waypoint.x-MAP.x)*k,oy+(waypoint.z-MAP.z)*k,5,0,6.3);fullC.fill();}}
function toggleMap(){mapOpen=!mapOpen;$('mapPanel').hidden=!mapOpen;if(mapOpen&&player)drawFull(car||player);}
$('mini').onclick=toggleMap;$('mapClose').onclick=toggleMap;full.onclick=e=>{const r=full.getBoundingClientRect(),k=Math.min(full.width/MAP.w,full.height/MAP.h),ox=(full.width-MAP.w*k)/2,oy=(full.height-MAP.h*k)/2;waypoint={x:MAP.x+((e.clientX-r.left)*full.width/r.width-ox)/k,z:MAP.z+((e.clientY-r.top)*full.height/r.height-oy)/k};if(player)drawFull(car||player);};
addEventListener('keydown',e=>{if(e.code==='Tab'){e.preventDefault();if(!e.repeat)toggleMap();}});
const clock=new T.Clock(),target=new T.Vector3(),desired=new T.Vector3(),forward=new T.Vector3(),right=new T.Vector3(),move=new T.Vector3();let lastMap=0,lastShadow=-5;
function blocked(x,z){return x>WORLD.maxX||x<WORLD.minX||z<WORLD.minZ||z>WORLD.maxZ||!landAt(x,z)||(Math.abs(x+954)<23.5&&Math.abs(z-55)<260)||ponds.some(([px,pz,rx,rz])=>inEllipse(x,z,{x:px,z:pz,rx,rz}))||colliders.some(b=>x>b.min.x-.4&&x<b.max.x+.4&&z>b.min.z-.4&&z<b.max.z+.4);}
function tick(){if(!captureMode)requestAnimationFrame(tick);const dt=Math.min(.35,clock.getDelta()),time=clock.elapsedTime;seaMat.uniforms.time.value=time;if(!player)return;
 for(const p of people){const near=p.position.distanceToSquared(player.position)<260*260;p.visible=near;if(near&&p.anim)p.anim.mix.update(dt);}if(player.anim)player.anim.mix.update(dt);
 for(const p of people){p.position.z+=p.userData.dir*dt*1.05;if(p.position.z>WORLD.maxZ)p.position.z=WORLD.minZ+5;if(p.position.z<WORLD.minZ)p.position.z=WORLD.maxZ-5;}
 for(const p of traffic){if(p===car)continue;p.position.z+=p.userData.dir*dt*p.userData.speed;if(p.position.z>WORLD.maxZ)p.position.z=WORLD.minZ+5;if(p.position.z<WORLD.minZ)p.position.z=WORLD.maxZ-5;}
 let fb=(keys.KeyW||keys.ArrowUp?1:0)-(keys.KeyS||keys.ArrowDown?1:0)-joy.y,lr=(keys.KeyD||keys.ArrowRight?1:0)-(keys.KeyA||keys.ArrowLeft?1:0)+joy.x;
 forward.set(-Math.sin(yaw),0,-Math.cos(yaw));right.set(Math.cos(yaw),0,-Math.sin(yaw));
 if(car){yaw-=lr*dt*1.5;vel=T.MathUtils.lerp(vel,fb*19,dt*2);car.rotation.y=yaw+Math.PI;let x=car.position.x+forward.x*vel*dt,z=car.position.z+forward.z*vel*dt;if(!blocked(x,z)){car.position.x=x;car.position.z=z;}else vel=0;}
 else{move.copy(forward).multiplyScalar(fb).addScaledVector(right,lr);const moving=move.lengthSq()>.02;if(moving){move.normalize();const speed=keys.ShiftLeft?6:3.4;const x=player.position.x+move.x*speed*dt,z=player.position.z+move.z*speed*dt;if(!blocked(x,player.position.z))player.position.x=x;if(!blocked(player.position.x,z))player.position.z=z;player.rotation.y=Math.atan2(move.x,move.z);}action(player,moving?'walk':'idle');}
 const actor=car||player;actor.position.y=elevation(actor.position.x,actor.position.z);target.copy(actor.position);target.y+=car?1.1:1.55;if(overview){desired.set(actor.position.x+19,actor.position.y+13,actor.position.z+24);target.set(actor.position.x-13,actor.position.y+4,actor.position.z-43);}else{let d=car?8:5.5;desired.copy(target).add(new T.Vector3(Math.sin(yaw)*d,2.2+pitch*5,Math.cos(yaw)*d));}camera.position.lerp(desired,captureMode?1:1-Math.exp(-dt*5));camera.lookAt(target);if(time-lastCull>.5){lastCull=time;cull(actor.position.x,actor.position.z);}if(time-lastShadow>.7){lastShadow=time;sun.target.position.copy(actor.position);sun.position.copy(actor.position).add(new T.Vector3(72,34,-55));renderer.shadowMap.needsUpdate=true;}if(mission&&actor.position.z< -65){mission=false;cash+=150;$('mission').textContent='Lieferung erledigt • $'+cash;}$('mode').textContent=zone(actor.position.x,actor.position.z)+' • '+(car?'Auto '+Math.round(Math.abs(vel)*3.6)+' km/h':'Zu Fuß')+(overview?' • Aussicht':'');
 if(captureMode||time-lastMap>.15){lastMap=time;drawMap(actor);}
 skyDome.position.copy(camera.position);renderer.render(scene,camera);
}
window.captureFrame=()=>{tick();renderer.getContext().finish();return {calls:renderer.info.render.calls,triangles:renderer.info.render.triangles}};setup().then(tick).catch(e=>{console.error(e);$('loading').textContent='Asset-Fehler: '+e.message;window.assetError=String(e);});
