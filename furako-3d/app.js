import * as T from 'three';
import {CPU} from './cpu.js';
import {PRODUCTS,byId,comparisonRows} from './catalog-data.js';
import {OrbitControls} from './vendor/controls/OrbitControls.js';
import {RoomEnvironment} from './vendor/environments/RoomEnvironment.js';
import {GLTFExporter} from './vendor/exporters/GLTFExporter.js';
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const el=$('#canvas'), loading=$('#loading');
const S={mode:'assembled',wood:'natural',stairs:true,cover:false,water:false,hatch:false,light:'off',dim:true,rotate:false};
const WOOD={natural:{name:'Натуральная',color:0xc49159},honey:{name:'Медовая',color:0xa9632e},dark:{name:'Тёмная',color:0x62402d},ash:{name:'Серая',color:0xb4a58c}};
const LIGHT={off:{name:'Выключена',color:0},warm:{name:'Тёплый белый',color:0xffd5a1},blue:{name:'Синий',color:0x699dff},teal:{name:'Бирюзовый',color:0x47d5c7},violet:{name:'Фиолетовый',color:0xb48cff},red:{name:'Красный',color:0xff7169}};
const scene=new T.Scene(),camera=new T.PerspectiveCamera(36,1,.05,30);
let renderer;
try{renderer=new T.WebGLRenderer({antialias:true,alpha:true,powerPreference:'high-performance'});}catch(e){renderer=new CPU();}
renderer.setPixelRatio(Math.min(window.devicePixelRatio,1.8));renderer.setClearColor(0x000000,0);renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.1;renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;el.append(renderer.domElement);
const controls=new OrbitControls(camera,renderer.domElement);controls.enableDamping=true;controls.dampingFactor=.075;controls.minDistance=1.4;controls.maxDistance=8;controls.maxPolarAngle=Math.PI*.49;controls.autoRotateSpeed=.9;controls.target.set(0,.61,0);
if(!renderer.isCPU){const room=new RoomEnvironment(),pmrem=new T.PMREMGenerator(renderer);scene.environment=pmrem.fromScene(room,.05).texture;room.dispose();pmrem.dispose();scene.environmentIntensity=.85;} else {document.querySelector('.live-badge').title='Программный 3D-рендер; на WebGL доступны текстуры и отражения'}
scene.add(new T.HemisphereLight(0xffe6cc,0x423e38,2.1));
const key=new T.DirectionalLight(0xffe0bc,3.8);key.position.set(-3.1,5,4.2);key.castShadow=true;key.shadow.mapSize.set(1024,1024);key.shadow.camera.left=-2.6;key.shadow.camera.right=2.6;key.shadow.camera.top=2.8;key.shadow.camera.bottom=-2.8;key.shadow.normalBias=.018;scene.add(key);
const fill=new T.DirectionalLight(0xdce9f8,2.4);fill.position.set(3.1,2.8,-3.2);scene.add(fill);const rimLight=new T.DirectionalLight(0xffc393,1.1);rimLight.position.set(-2.2,1.6,-2.8);scene.add(rimLight);
const root=new T.Group();root.name='Furako_Custom_900';scene.add(root);
const group=(name,parent=root)=>{let g=new T.Group();g.name=name;parent.add(g);return g};
const frame=group('Опорная рама'),liner=group('Стальная чаша'),foam=group('Теплоизоляция'),skin=group('Деревянная обшивка'),rim=group('Борт'),stairs=group('Приступок'),plumbing=group('Пять подключений'),cover=group('Термокрышка'),water=group('Вода'),inside=group('Донный трап');
const frontA=Math.PI/2, R=.886, yTop=1.165, topA=.6905, seatA=.519, openingA=.25575, bottomA=.37;
const TAU=Math.PI*2,N=72, V=(x,y,z)=>new T.Vector3(x,y,z), radial=(r,y,t)=>V(r*Math.cos(t),y,r*Math.sin(t)), angleDiff=(a,b)=>Math.atan2(Math.sin(a-b),Math.cos(a-b));
let seed=2026;const rand=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296};
function canvasTex(w,h,draw,isColor=true){let c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);let t=new T.CanvasTexture(c);t.colorSpace=isColor?T.SRGBColorSpace:T.NoColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());return t}
const woodTex=canvasTex(512,1024,(ctx,w,h)=>{
 ctx.fillStyle='#bba688';ctx.fillRect(0,0,w,h);
 for(let i=0;i<470;i++){let x=rand()*w,amp=rand()*12+.6,phase=rand()*TAU,f=.003+rand()*.010;const g=Math.floor(105+rand()*105);ctx.strokeStyle='rgba('+g+','+Math.floor(g*.9)+','+Math.floor(g*.77)+','+(.07+rand()*.27)+')';ctx.lineWidth=.25+rand()*1.7;ctx.beginPath();for(let y=0;y<=h;y+=9){let xx=x+Math.sin(y*f+phase)*amp+Math.sin(y*.0017+phase)*18;if(y===0)ctx.moveTo(xx,y);else ctx.lineTo(xx,y)}ctx.stroke()}
 for(let i=0;i<6;i++){let x=35+rand()*(w-70),y=80+rand()*(h-160);ctx.save();ctx.translate(x,y);ctx.rotate((rand()-.5)*.24);for(let r=1;r<10;r++){ctx.strokeStyle='rgba(77,49,26,'+(0.19-r*.012)+')';ctx.lineWidth=1.2;ctx.beginPath();ctx.ellipse(0,0,r*2.7,r*8,0,0,TAU);ctx.stroke()}ctx.restore()}
});
const woodBump=canvasTex(256,512,(ctx,w,h)=>{ctx.fillStyle='#888';ctx.fillRect(0,0,w,h);for(let i=0;i<350;i++){let x=rand()*w;ctx.strokeStyle='rgba('+(rand()<.5?'25,25,25':'228,228,228')+',.16)';ctx.lineWidth=.5+rand();ctx.beginPath();ctx.moveTo(x,0);ctx.bezierCurveTo(x+2,h*.2,x-3,h*.75,x+1,h);ctx.stroke()}},false);
const metalTex=canvasTex(512,512,(ctx,w,h)=>{ctx.fillStyle='#c9c8c4';ctx.fillRect(0,0,w,h);for(let i=0;i<630;i++){let y=rand()*h;ctx.strokeStyle=rand()<.5?'rgba(75,77,80,.075)':'rgba(255,255,255,.13)';ctx.lineWidth=.3+rand();ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(w,y+(rand()-.5)*.8);ctx.stroke()}});
const coverTex=canvasTex(256,256,(ctx,w,h)=>{ctx.fillStyle='#a5a09a';ctx.fillRect(0,0,w,h);for(let x=0;x<w;x+=4){ctx.fillStyle=x%8?'#8f8983':'#b8b2ad';ctx.fillRect(x,0,1,h)}for(let y=0;y<h;y+=4){ctx.fillStyle=y%8?'#817a73':'#c3b9ad';ctx.globalAlpha=.55;ctx.fillRect(0,y,w,1)}ctx.globalAlpha=1});
const woodMats=Array.from({length:10},(_,i)=>new T.MeshStandardMaterial({name:'Лиственница '+(i+1),map:woodTex,bumpMap:woodBump,bumpScale:.0018,roughness:.65,metalness:0,color:WOOD.natural.color}));
const wood=()=>woodMats[Math.floor(rand()*woodMats.length)];
const steel=new T.MeshStandardMaterial({name:'Сатинированная AISI 304',color:0xd9d8d1,map:metalTex,metalness:.91,roughness:.46,side:T.DoubleSide});
const polished=new T.MeshStandardMaterial({name:'Нержавеющая сталь',color:0xe2dfd8,metalness:.93,roughness:.27,side:T.DoubleSide});
const edgeMetal=new T.MeshStandardMaterial({color:0x626568,metalness:.8,roughness:.5});
const baseMetal=new T.MeshStandardMaterial({name:'Стальной профиль 40×40',color:0x3e4140,metalness:.78,roughness:.48});
const foamMat=new T.MeshStandardMaterial({name:'ППУ теплоизоляция',color:0xd7b982,roughness:.93,side:T.DoubleSide});
const brass=new T.MeshStandardMaterial({name:'Латунная арматура',color:0xbca16c,metalness:.8,roughness:.3});
const darkMat=new T.MeshStandardMaterial({color:0x212424,roughness:.49,metalness:.4});
const handleMat=new T.MeshStandardMaterial({color:0x9c463d,roughness:.6});
const fabric=new T.MeshStandardMaterial({name:'Термокрышка Oxford',color:0x65432e,map:coverTex,roughness:.99});
const piping=new T.MeshStandardMaterial({name:'Шов и кант',color:0x402c20,roughness:1});
let lightLens=new T.MeshStandardMaterial({name:'Линза RGB',color:0xd2d4d7,roughness:.22,metalness:.26,emissive:0x000000,emissiveIntensity:0});
function addMesh(parent,geometry,material,name=''){let m=new T.Mesh(geometry,material);m.name=name;m.castShadow=true;m.receiveShadow=true;parent.add(m);return m}
function box(parent,w,h,d,x,y,z,mat,name=''){let m=addMesh(parent,new T.BoxGeometry(w,h,d),mat,name);m.position.set(x,y,z);return m}
function cyl(parent,r1,r2,h,x,y,z,mat,segments=40,name=''){let m=addMesh(parent,new T.CylinderGeometry(r1,r2,h,segments,1),mat,name);m.position.set(x,y,z);return m}
function rod(parent,a,b,w,mat,circular=false,name=''){let delta=b.clone().sub(a);let m=addMesh(parent,circular?new T.CylinderGeometry(w,w,delta.length(),24):new T.BoxGeometry(w,delta.length(),w),mat,name);m.position.copy(a).add(b).multiplyScalar(.5);m.quaternion.setFromUnitVectors(V(0,1,0),delta.normalize());return m}
function quad(parent,a,b,c,d,mat,name='',cut=false){let g=new T.BufferGeometry(),pos=[...a.toArray(),...b.toArray(),...c.toArray(),...a.toArray(),...c.toArray(),...d.toArray()];g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute([0,0,1,0,1,1,0,0,1,1,0,1],2));g.computeVertexNormals();let m=addMesh(parent,g,mat,name);m.userData.cut=cut;return m}
function poly(parent,points,y,t,mat,name='',bevel=0,cut=false){let s=new T.Shape();points.forEach((p,i)=>i?s.lineTo(p[0],-p[1]):s.moveTo(p[0],-p[1]));s.closePath();let g=new T.ExtrudeGeometry(s,{depth:t,steps:1,bevelEnabled:bevel>0,bevelThickness:bevel,bevelSize:bevel,bevelSegments:1,curveSegments:2});let m=addMesh(parent,g,mat,name);m.rotation.x=-Math.PI/2;m.position.y=y;m.userData.cut=cut;return m}
const hexR=a=>a/Math.cos(Math.PI/6), hexV=(a,y,i)=>radial(hexR(a),y,i*Math.PI/3);
function hexRad(a,theta){const shift=((theta+Math.PI/6)%(Math.PI/3)+Math.PI/3)%(Math.PI/3)-Math.PI/6;return a/Math.cos(Math.PI/6-Math.abs(shift));}
// Outer rim sectors match the circular envelope and the six straight internal edges.
function annularSector(parent,rOut,rIn,y,t,start,end,mat,name,innerHex=null,outerHex=null,bevel=0){
 const steps=Math.max(3,Math.ceil((end-start)*30));let p=[];for(let i=0;i<=steps;i++){let a=start+(end-start)*i/steps;let r=outerHex!==null?hexRad(outerHex,a):rOut;p.push([Math.cos(a)*r,Math.sin(a)*r])}
 for(let i=steps;i>=0;i--){let a=start+(end-start)*i/steps;let r=innerHex!==null?hexRad(innerHex,a):rIn;p.push([Math.cos(a)*r,Math.sin(a)*r])}
 return poly(parent,p,y,t,mat,name,bevel,Math.sin((start+end)/2)>.35);
}
function faceStrip(parent,a0,y0,a1,y1,mat,label){
 for(let i=0;i<6;i++){let j=(i+1)%6;quad(parent,hexV(a0,y0,i),hexV(a0,y0,j),hexV(a1,y1,j),hexV(a1,y1,i),mat,label+' '+(i+1),Math.sin((i+.5)*Math.PI/3)>.32)}
}
// Segmented steel upper bowl, seating ring and the deeper foot-well.
faceStrip(liner,topA,1.145,seatA,.527,steel,'Наклонная стенка');
faceStrip(liner,seatA,.527,seatA-.037,.511,steel,'Фаска сиденья');
for(let i=0;i<6;i++){let j=(i+1)%6,cut=Math.sin((i+.5)*Math.PI/3)>.32;quad(liner,hexV(seatA-.037,.511,i),hexV(seatA-.037,.511,j),hexV(openingA,.511,j),hexV(openingA,.511,i),steel,'Стальное сиденье '+(i+1),cut)}
faceStrip(liner,openingA,.511,bottomA,.108,steel,'Нижняя чаша');
const floorPts=Array.from({length:6},(_,i)=>{let v=hexV(bottomA,.1,i);return [v.x,v.z]});
poly(liner,floorPts,.103,.005,steel,'Днище');
for(let i=0;i<6;i++){
 let cut=Math.sin(i*Math.PI/3)>.32;
 let seam=rod(liner,hexV(topA,1.144,i),hexV(seatA,.527,i),.0014,edgeMetal,true,'Сварной шов');seam.userData.cut=cut;
 let seam2=rod(liner,hexV(openingA,.511,i),hexV(bottomA,.108,i),.0013,edgeMetal,true,'Шов нижней чаши');seam2.userData.cut=cut;
 let edge=rod(liner,hexV(topA,1.145,i),hexV(topA,1.145,(i+1)%6),.0025,polished,true,'Кромка чаши');edge.userData.cut=Math.sin((i+.5)*Math.PI/3)>.32;
}
// Larch rim, 20 mm nominal thickness with six separate sectors.
for(let i=0;i<6;i++)annularSector(rim,R-.003,0,1.145,.019,i*Math.PI/3+.0015,(i+1)*Math.PI/3-.0015,wood(),'Борт лиственница '+(i+1),topA,null,.001);
// Circular outer wall with 72 individual oil-finished vertical staves. Two
// cutouts have separate removable magnetic access panels.
const hatch1=group('Сервисный люк 357×430',skin),hatch2=group('Люк RGB 200×200',skin);const hatchAngle=.95,hatch2Angle=.30;
const hatchData=[{g:hatch1,a:hatchAngle,width:.357,height:.430},{g:hatch2,a:hatch2Angle,width:.200,height:.200}];
function stave(parent,ang,y0,y1,mat,cut){let w=TAU*(R-.012)/N*.971;let m=box(parent,w,y1-y0,.023,(R-.0115)*Math.cos(ang),(y0+y1)/2,(R-.0115)*Math.sin(ang),mat,'Вертикальная доска');m.rotation.y=Math.PI/2-ang;m.userData.cut=cut;return m}
function bandSegment(parent,ang,y,w,cut){
 let x=annularSector(parent,R+.003,R-.002,y,w,ang-Math.PI/N+.0008,ang+Math.PI/N-.0008,polished,'Декоративная лента',null,null,0);
 x.userData.cut=cut;return x
}
for(let i=0;i<N;i++){const ang=i*TAU/N,cut=Math.sin(ang)>.35;let hit=hatchData.find(h=>Math.abs(angleDiff(ang,h.a))<h.width/(2*R));
 if(hit){let ht=.320+hit.height;stave(skin,ang,ht+.002,1.145,wood(),cut);stave(hit.g,ang,.322,ht-.002,wood(),cut);for(let y of [.420,1.007])bandSegment(y<ht?hit.g:skin,ang,y,.045,cut)}
 else{stave(skin,ang,.320,1.145,wood(),cut);for(let y of [.420,1.007])bandSegment(skin,ang,y,.045,cut)}
}
// Slim dark lines emphasize removable panel seams and magnetic fasteners.
for(const h of hatchData){let at=radial(R+.003,.32+h.height*.55,h.a),m=box(h.g,.042,.009,.006,at.x,at.y,at.z,baseMetal,'Захват люка');m.rotation.y=Math.PI/2-h.a}
// PPU insulation behind cladding; shown only in exploded mode.
faceStrip(foam,topA+.025,1.12,seatA+.032,.527,foamMat,'Утепление стенок');
faceStrip(foam,openingA+.023,.507,bottomA+.030,.085,foamMat,'Утепление дна');
poly(foam,floorPts,.080,.019,foamMat,'Утепление днища');
// Hexagonal underframe: 1726 mm across vertices / 1495 mm across flats.
for(let i=0;i<6;i++){const a=i*Math.PI/3,b=(i+1)*Math.PI/3,p=radial(.863,.020,a),q=radial(.863,.020,b);
 rod(frame,p,q,.040,baseMetal,false,'Периметр подставки 40×40');
 let mid=(a+b)/2;rod(frame,radial(.80,.042,mid),radial(.56,.505,mid),.040,baseMetal,false,'Наклонное опорное ребро');
 rod(frame,radial(.80,.045,mid),radial(.80,.320,mid),.036,baseMetal,false,'Вертикальная опора обшивки');
 rod(frame,radial(.57,.51,mid),radial(.66,.93,mid),.020,edgeMetal,false,'Ребро жёсткости стенки');
}
for(let offset of [-.08,.08])rod(frame,V(-.76,.045,offset),V(.76,.045,offset),.040,baseMetal,false,'Опорное ребро дна');
for(let i of [1,3,5]){const a=i*Math.PI/3;rod(frame,radial(.43,.045,a),radial(.78,.045,a),.040,baseMetal,false,'Поперечина')}
for(let i=0;i<6;i++){let a=i*Math.PI/3;rod(frame,radial(.81,.298,a),radial(.81,.298,a+Math.PI/3),.028,baseMetal,false,'Крепление обшивки')}
// Separate, removable larch floor grate.
for(let k=-4;k<=4;k++){let z=k*.071;let w=2*(hexR(bottomA)-Math.abs(z)/Math.sqrt(3))-.018;if(w>.06){let a=box(inside,w,.020,.059,0,.120,z,wood(),'Съёмный донный трап');a.userData.cut=false}}
let dgr=cyl(inside,.064,.064,.004,0,.133,0,polished,40,'Сливная решётка');for(let i=-3;i<=3;i++)box(inside,.090,.002,.003,0,.136,i*.012,darkMat,'Прорезь трапа');
for(let x of [-.14,.14])for(let z of [-.16,.16])cyl(inside,.009,.009,.002,x,.132,z,polished,16,'Крепёж трапа');
// Two curved treads, 250 / 516 mm elevation; their outline follows sheet 6.
const stairCenter=1.90,half=.51;
annularSector(stairs,1.163,.910,.230,.020,stairCenter-half,stairCenter+half,wood(),'Нижняя ступень',null,null,.003);
annularSector(stairs,1.055,.883,.496,.020,stairCenter-half,stairCenter+half,wood(),'Верхняя ступень',null,null,.003);
for(let da of [-.33,.33]){let a=stairCenter+da;rod(stairs,radial(1.13,.027,a),radial(.91,.495,a),.042,wood(),false,'Деревянная тетива');rod(stairs,radial(.90,.026,a),radial(.90,.495,a),.04,wood(),false,'Вертикальная стойка');rod(stairs,radial(.92,.241,a),radial(1.16,.241,a),.025,polished,false,'Усиление AISI 304');rod(stairs,radial(.89,.49,a),radial(1.055,.49,a),.025,polished,false,'Уголок AISI 304');}
// Service manifold: five labelled G1" valves, illustrating the drawing.
const portAnchors=[], portNames=['Забор на циркуляцию','Возврат циркуляции','Холодная вода','Слив донного трапа','Горячая вода'];
const pa=hatchAngle;
for(let i=0;i<5;i++){
 let a=pa+(i-2)*.061,r=.605+(i%2)*.035,y=[.25,.17,.12,.075,.29][i],end=radial(.895,y,a),from=radial(r,y,a),v=radial(.77,y,a);
 rod(plumbing,from,end,.0167,polished,true,'Патрубок G 1″ · '+portNames[i]);
 const vv=end.clone().sub(from).normalize();
 let valve=addMesh(plumbing,new T.CylinderGeometry(.026,.026,.067,6),brass,'Запорный вентиль · '+portNames[i]);valve.position.copy(v);valve.quaternion.setFromUnitVectors(V(0,1,0),vv);
 for(let dx of [-.048,.038]){let fit=addMesh(plumbing,new T.CylinderGeometry(.021,.021,.022,6),polished,'Фитинг');fit.position.copy(v).addScaledVector(vv,dx);fit.quaternion.copy(valve.quaternion)}
 let thread=addMesh(plumbing,new T.CylinderGeometry(.0167,.0167,.030,32),polished,'Наружная резьба G1″');thread.position.copy(end).addScaledVector(vv,.006);thread.quaternion.copy(valve.quaternion);
 for(let j=0;j<5;j++){let rr=addMesh(plumbing,new T.TorusGeometry(.0169,.00065,5,24),edgeMetal,'Виток резьбы');rr.position.copy(end).addScaledVector(vv,(j-2)*.004);rr.quaternion.setFromUnitVectors(V(0,0,1),vv)}
 let nut=cyl(plumbing,.010,.010,.018,v.x,v.y+.027,v.z,brass,12,'Шток');let h=box(plumbing,.060,.009,.014,v.x,v.y+.04,v.z,i===3?handleMat:darkMat,'Рукоятка');h.rotation.y= -a;
 portAnchors.push({point:end.clone().addScaledVector(vv,.035),label:String(i+1),kind:'port'});
}
let jp=radial(.79,.315,pa+.24);let jb=box(plumbing,.105,.116,.045,jp.x,jp.y,jp.z,darkMat,'Клеммная коробка');jb.rotation.y=Math.PI/2-pa-.24;
// RGB projector in the lower wall, directed into the water.
const lp=radial(.32,.273,.06);const rgbCase=addMesh(liner,new T.CylinderGeometry(.051,.051,.035,40),polished,'Корпус прожектора');rgbCase.position.copy(lp);rgbCase.rotation.z=Math.PI/2;
let lens=addMesh(liner,new T.CylinderGeometry(.038,.038,.006,40),lightLens,'RGB прожектор');lens.position.copy(lp).add(V(-.022,0,0));lens.rotation.z=Math.PI/2;
const rgbLight=new T.PointLight(0x82b9ff,0,1.5,2);rgbLight.position.set(.24,.30,.015);root.add(rgbLight);
// Soft thermocover with stitched Oxford shell, centre seam and lifting tabs.
let c=cyl(cover,R,R-.004,.048,0,yTop+.023,0,fabric,96,'Термокрышка Oxford');
let edging=addMesh(cover,new T.TorusGeometry(R-.009,.008,8,90),piping,'Кант');edging.rotation.x=Math.PI/2;edging.position.y=yTop+.044;
rod(cover,V(-R+.025,yTop+.049,0),V(R-.025,yTop+.049,0),.005,piping,true,'Шов пополам');
for(let x of [-.23,.23]){let hh=addMesh(cover,new T.TorusGeometry(.045,.009,8,22,Math.PI),piping,'Ручка крышки');hh.rotation.y=Math.PI/2;hh.position.set(x,yTop+.048,.09)}
// Water surface: shallow animated reflections with an actual hexagonal boundary.
const ripple=canvasTex(256,256,(ctx,w,h)=>{let im=ctx.createImageData(w,h);for(let y=0;y<h;y++)for(let x=0;x<w;x++){let k=(y*w+x)*4,v=.5+.20*Math.sin(x*.15+y*.08)+.15*Math.sin(x*.09-y*.17)+.06*Math.sin((x+y)*.45);im.data[k]=im.data[k+1]=im.data[k+2]=Math.round(v*255);im.data[k+3]=255}ctx.putImageData(im,0,0)},false);ripple.repeat.set(2.4,2.4);
const waterMat=new T.MeshPhysicalMaterial({name:'Водная поверхность',color:0x4c9a9f,roughness:.14,metalness:.12,transparent:true,opacity:.67,bumpMap:ripple,bumpScale:.003,clearcoat:1,clearcoatRoughness:.10,side:T.DoubleSide,depthWrite:false});
let wa=seatA+(topA-seatA)*(.99-.527)/(1.145-.527);
const waterPts=Array.from({length:6},(_,i)=>{let q=hexV(wa,.99,i);return [q.x,q.z]});
let wm=poly(water,waterPts,.99,.001,waterMat,'Поверхность воды');wm.castShadow=false;wm.renderOrder=5;
// Studio contact shadow; outside downloaded product.
const shadowTex=canvasTex(256,256,(ctx,w,h)=>{let grad=ctx.createRadialGradient(w/2,h/2,10,w/2,h/2,w/2);grad.addColorStop(0,'rgba(0,0,0,.84)');grad.addColorStop(.48,'rgba(0,0,0,.46)');grad.addColorStop(1,'rgba(0,0,0,0)');ctx.fillStyle=grad;ctx.fillRect(0,0,w,h)});
let shadow=new T.Mesh(new T.PlaneGeometry(3.5,3.5),new T.MeshBasicMaterial({map:shadowTex,transparent:true,depthWrite:false}));shadow.rotation.x=-Math.PI/2;shadow.position.y=-.008;scene.add(shadow);
const guide=new T.Group();scene.add(guide);const guideMat=new T.LineBasicMaterial({color:0xd8b38f,transparent:true,opacity:.82});
function line(a,b){guide.add(new T.Line(new T.BufferGeometry().setFromPoints([a,b]),guideMat))}
const dwA=V(-R,.045,1.29),dwB=V(R,.045,1.29),dhA=V(1.12,0,-.10),dhB=V(1.12,1.165,-.10);line(dwA,dwB);line(V(-R,.02,1.22),V(-R,.08,1.36));line(V(R,.02,1.22),V(R,.08,1.36));line(dhA,dhB);line(V(1.08,0,-.10),V(1.16,0,-.10));line(V(1.08,1.165,-.10),V(1.16,1.165,-.10));
const dimAnchors=[{point:V(0,.07,1.36),label:'Ø 1772 мм'},{point:V(1.25,.60,-.1),label:'1165 мм'}];
const expAnchors=[{point:V(.48,2.81,0),label:'Борт · лиственница'},{point:V(-.7,1.98,.25),label:'Обшивка'},{point:V(.60,1.20,.52),label:'Чаша · AISI 304'},{point:V(-1.22,.81,-.32),label:'Теплоизоляция'},{point:V(.60,.17,-.55),label:'Рама · 40×40'}];
let markerEls=[];function setupMarkers(items){$('#markers').replaceChildren();markerEls=items.map(x=>{const e=document.createElement('div');e.className='marker'+(x.kind?' '+x.kind:'');e.textContent=x.label;$('#markers').append(e);return {...x,e}})}
const viewNames={assembled:'Готовое изделие',cut:'Разрез конструкции',exploded:'Разнесённый вид',ports:'Инженерные подключения'};
const positions=new Map([[frame,V(0,0,0)],[liner,V(0,0,0)],[skin,V(0,0,0)],[rim,V(0,0,0)],[foam,V(0,0,0)],[inside,V(0,0,0)],[stairs,V(0,0,0)],[plumbing,V(0,0,0)],[cover,V(0,0,0)],[water,V(0,0,0)]]);
// Catalog shapes are independently generated, not rescaled copies of IPF.
let selected=PRODUCTS[0],activeCat=null;
const catalogModels=new Map();
const catalogGuide=new T.Group();scene.add(catalogGuide);
const originalContent={spec:$('#specTable').innerHTML,construction:$('#constructionGrid').innerHTML};
function createCatalogModel(p){
 const model=new T.Group();model.name=p.name+' · концептуальная визуализация';scene.add(model);model.visible=false;
 const f=group('Условная опорная рама',model),l=group('Стальная чаша',model),s=group('Обшивка лиственницей',model),r=group('Борт',model),st=group('Приступок',model),cv=group('Термокрышка',model),wt=group('Вода',model),heater=group('Дровяная печь · условное расположение',model),chim=group('Дымоход · условно',heater),projector=group('Подсветка · демонстрация',l);
 const n=p.n,h=p.h,w=p.width,d=p.depth, oval=p.id==='oval';
 // For the elongated plunge pool approximate a polygonal stadium rather than stretching a round tub.
 const outline=(inset,y)=>{
  const a=w/2-inset,b=d/2-inset;
  if(oval){const q=[];for(let i=0;i<7;i++){let t=-Math.PI/2+i*Math.PI/6;q.push(V(a-b+b*Math.cos(t),y,b*Math.sin(t)))}for(let i=0;i<7;i++){let t=Math.PI/2+i*Math.PI/6;q.push(V(-a+b+b*Math.cos(t),y,b*Math.sin(t)))}return q}
  return Array.from({length:n},(_,i)=>V(a*Math.cos(i*TAU/n),y,b*Math.sin(i*TAU/n)));
 };
 const outer=outline(.005,h-.025),top=outline(.065,h-.031),middle=outline(oval?.085:.19,oval?.18:.50),inner=outline(oval?.085:.29,oval?.18:.50),bottom=outline(oval?.10:.27,.12);
 const cutSide=(a,b)=>a.z+b.z>.025;
 const bottomPoly=bottom.map(v=>[v.x,v.z]);poly(l,bottomPoly,.115,.008,steel,'Стальное днище');
 for(let i=0;i<n;i++){
  const j=(i+1)%n, cut=cutSide(top[i],top[j]);
  quad(l,top[i],top[j],middle[j],middle[i],steel,'Стальная стенка '+(i+1),cut);
  if(!oval)quad(l,middle[i],middle[j],inner[j],inner[i],steel,'Стальное сиденье '+(i+1),cut);
  quad(l,inner[i],inner[j],bottom[j],bottom[i],steel,'Нижняя стенка '+(i+1),cut);
  const a=outer[i],b=outer[j],mid=a.clone().add(b).multiplyScalar(.5);
  poly(r,[[a.x,a.z],[b.x,b.z],[top[j].x,top[j].z],[top[i].x,top[i].z]],h-.025,.025,wood(),'Деревянный борт',.001,cut);
  let edge=rod(l,top[i],top[j],.004,polished,true,'Кромка чаши');edge.userData.cut=cut;
  let seam=rod(l,top[i],middle[i],.0012,edgeMetal,true,'Шов чаши');seam.userData.cut=cut;
  const span=a.distanceTo(b),count=Math.max(2,Math.round(span/.067));let dir=b.clone().sub(a).normalize(),angle=-Math.atan2(dir.z,dir.x);const normal=V(dir.z,0,-dir.x);if(normal.dot(mid)<0)normal.negate();
  for(let k=0;k<count;k++){let pos=a.clone().lerp(b,(k+.5)/count);
    let stave=box(s,span/count*.975,h-.19,.028,pos.x,(h-.025+.165)/2,pos.z,wood(),'Доска лиственницы');stave.rotation.y=angle;stave.userData.cut=cutSide(pos,pos);
  }
  for(const yy of [.27,h-.145]){let band=box(s,span*.999,.037,.006,mid.x+normal.x*.018,yy,mid.z+normal.z*.018,polished,'Стальная лента');band.rotation.y=angle;band.userData.cut=cut}
  const low=a.clone();low.y=.045;const low2=b.clone();low2.y=.045;rod(f,low,low2,.045,baseMetal,false,'Условный опорный периметр');
  rod(f,V(mid.x,.04,mid.z),V(mid.x,.2,mid.z),.045,baseMetal,false,'Условная стойка');
 }
 // The oval pool uses a removable two-level external access stair.
 const z=d/2, stepW=oval?.68:.82;
 for(const [yy,zz,dep] of [[.23,z+.335,.32],[.46,z+.105,.26]]){
  for(let k=0;k<8;k++)box(st,stepW/8-.004,.038,dep,-stepW/2+(k+.5)*stepW/8,yy,zz,wood(),'Доска приступка');
  for(const xx of [-stepW*.4,stepW*.4]){box(st,.045,yy,.045,xx,yy/2,zz+.07,wood(),'Стойка приступка');box(st,.045,yy,.045,xx,yy/2,zz-.07,wood(),'Стойка приступка')}
 }
 let drain=cyl(l,.035,.035,.005,0,.127,0,polished,24,'Слив · положение условно');for(let i=-2;i<=2;i++)box(l,.05,.002,.003,0,.13,i*.012,darkMat,'Прорези слива');
 const lensLocal=addMesh(projector,new T.CylinderGeometry(.035,.035,.012,24),lightLens,'Условная RGB-подсветка');lensLocal.rotation.x=Math.PI/2;lensLocal.position.set(0,.35,-d/2+.102);
 const lamp=new T.PointLight(0xffffff,0,1.35,2);lamp.position.set(0,.40,-d/2+.17);model.add(lamp);
 if(p.hot){
   // A clearly schematic built-in stove and guard; no fabrication layout.
   const x=-w*.19,z=-d*.20,sw=w*.23,sd=d*.27;
   box(heater,sw,.64,sd,x,.48,z,steel,'Условный корпус печи');
   box(heater,sw+.025,.02,sd+.025,x,.812,z,polished,'Крышка печи');
   for(let i=0;i<7;i++)box(heater,.027,.69,.037,x-sw*.53+(i+.5)*sw/7,.49,z+sd*.57,wood(),'Защитный деревянный экран');
   rod(heater,V(x-sw*.53,.83,z+sd*.57),V(x+sw*.53,.83,z+sd*.57),.04,wood(),false,'Верхняя планка экрана');
   cyl(chim,.056,.056,.91,x,.812+.455,z,polished,28,'Условный дымоход');
   cyl(chim,.071,.061,.035,x,1.72,z,edgeMetal,28,'Оголовок');
   cyl(chim,.093,.069,.056,x,1.77,z,polished,28,'Зонт дымохода');
 }
 const coverPts=outline(0,h).map(v=>[v.x,v.z]);poly(cv,coverPts,h+.004,.046,fabric,'Термокрышка · визуальная опция',.007);
 rod(cv,V(-w*.42,h+.054,0),V(w*.42,h+.054,0),.005,piping,true,'Шов крышки');
 for(let x of [-w*.16,w*.16]){let hd=addMesh(cv,new T.TorusGeometry(.045,.009,8,22,Math.PI),piping,'Ручка крышки');hd.rotation.y=Math.PI/2;hd.position.set(x,h+.056,.07)}
 const waterY=h-.14, waterOutline=outline(oval?.072:.085,waterY);
 const wm=poly(wt,waterOutline.map(v=>[v.x,v.z]),waterY,.001,waterMat,'Водная поверхность');wm.castShadow=false;wm.renderOrder=5;
 const cp=new Map([f,l,s,r,st,cv,wt,heater].map(g=>[g,V(0,0,0)]));
 return {root:model,frame:f,liner:l,skin:s,rim:r,stairs:st,cover:cv,water:wt,heater,chim,lamp,positions:cp,product:p};
}
function catalogDimensions(p){
 for(const line of [...catalogGuide.children]){line.geometry.dispose();catalogGuide.remove(line)}
 const w=p.width/2,d=p.depth/2,h=p.h,anchors=[];
 const seg=(a,b)=>catalogGuide.add(new T.Line(new T.BufferGeometry().setFromPoints([a,b]),guideMat));
 const z=d+.49;seg(V(-w,.03,z),V(w,.03,z));for(const x of [-w,w])seg(V(x,.03,z-.07),V(x,.03,z+.07));
 anchors.push({point:V(0,.06,z+.04),label:p.id==='oval'?'1550 мм':p.size});
 if(p.id==='oval'){const x=w+.22;seg(V(x,0,-d),V(x,0,d));for(const z1 of [-d,d])seg(V(x-.06,0,z1),V(x+.06,0,z1));anchors.push({point:V(x+.06,.05,0),label:'750 мм'});seg(V(x,0,-d),V(x,h,-d));seg(V(x-.06,h,-d),V(x+.06,h,-d));anchors.push({point:V(x+.12,h/2,-d),label:'1200 мм'})}
 return anchors;
}
let catDimAnchors=[];
function refreshCatalog(){
 const c=activeCat,p=selected,expl=S.mode==='exploded',cut=S.mode==='cut';
 root.visible=false;guide.visible=false;c.root.visible=true;catalogGuide.visible=S.dim&&!expl;
 for(const [g,v] of c.positions)v.set(0,0,0);
 if(expl){c.positions.get(c.rim).y=2.40;c.positions.get(c.skin).y=1.34;c.positions.get(c.liner).y=.10;c.positions.get(c.heater).set(-.92,0,-.18);c.positions.get(c.stairs).z=.15}
 for(const g of [c.liner,c.rim,c.skin])g.traverse(o=>{if(o.isMesh)o.visible=!(cut&&o.userData.cut)});
 c.stairs.visible=S.stairs;c.cover.visible=S.cover&&!cut&&!expl;c.water.visible=S.water&&!cut&&!expl&&!S.cover;c.heater.visible=!!p.hot;c.chim.visible=!c.cover.visible&&!expl;
 const on=c.water.visible&&S.light!=='off';c.lamp.color.set(on?LIGHT[S.light].color:0xffffff);c.lamp.intensity=on?3.5:0;lightLens.emissive.set(on?LIGHT[S.light].color:0x000000);lightLens.emissiveIntensity=on?3:0;waterMat.color.set(on?new T.Color(LIGHT[S.light].color).lerp(new T.Color(0x337f88),.35):0x4c9a9f);
 $('#lightState').textContent=!S.water?'Заполните чашу':LIGHT[S.light].name;
 $$('[data-light]').forEach(b=>{b.disabled=!S.water&&b.dataset.light!=='off';b.classList.toggle('active',b.dataset.light===S.light);b.setAttribute('aria-pressed',String(b.dataset.light===S.light))});
 $('#dimensions').classList.toggle('active',S.dim);$('#dimensions').setAttribute('aria-pressed',String(S.dim));$('#portLegend').hidden=true;
 setupMarkers(expl?[{point:V(.3,p.h+2.42,0),label:'Борт'},{point:V(-.5,p.h+.92,.25),label:'Обшивка'},{point:V(.5,p.h*.7+.10,.1),label:'Стальная чаша'},{point:V(.45,.1,-.4),label:'Опорная рама'}]:S.dim?catDimAnchors:[]);
 paintWood();for(const k of ['stairs','cover','water','hatch'])$('#'+k).checked=S[k];
}

function modelIcon(p){
 const n=p.drawn?24:p.n,rx=p.id==='oval'?24:21,ry=p.id==='oval'?12:21;
 const ring=(r)=>Array.from({length:n},(_,i)=>{let a=i*TAU/n;return (30+rx*r*Math.cos(a)).toFixed(2)+','+(30+ry*r*Math.sin(a)).toFixed(2)}).join(' ');
 return '<svg viewBox="0 0 60 60" aria-hidden="true"><polygon points="'+ring(1)+'" fill="#62442f" stroke="currentColor" stroke-width="1.6"/><polygon points="'+ring(.8)+'" fill="#b0a090" stroke="#e0c3a9" stroke-width="1"/><polygon points="'+ring(.56)+'" fill="#574b40" stroke="#e5c4a0" stroke-width=".8"/>'+(p.hot?'<rect x="17" y="12" width="12" height="13" rx="2" fill="#77716b" stroke="#d4c3b4"/>':'')+'</svg>';
}
function initCatalogUI(){
 $('#modelGrid').innerHTML=PRODUCTS.map(p=>'<button class="model-card" data-product="'+p.id+'" aria-pressed="false">'+modelIcon(p)+'<span><strong>'+p.short+'</strong><small>'+p.kind+'</small><span class="model-meta">'+(p.drawn?'900 л · Ø1772':p.id==='oval'?'1–2 чел. · 1550×750':p.capacity+' · '+p.volume)+'</span></span></button>').join('');
 $('#compareTable').innerHTML='<thead><tr><th scope="col">Параметр</th>'+PRODUCTS.map(p=>'<th scope="col" data-col="'+p.id+'"><button data-compare="'+p.id+'">'+p.short+'</button><small>'+p.kind+'</small></th>').join('')+'</tr></thead><tbody>'+comparisonRows.map(([name,key])=>'<tr><td>'+name+'</td>'+PRODUCTS.map(p=>'<td data-col="'+p.id+'">'+p[key]+'</td>').join('')+'</tr>').join('')+'</tbody>';
 $$('[data-product]').forEach(b=>b.onclick=()=>{selectProduct(b.dataset.product);if(innerWidth<=760)$('#configurator').scrollIntoView({behavior:'smooth'})});
 $$('[data-compare]').forEach(b=>b.onclick=()=>{selectProduct(b.dataset.compare);$('#configurator').scrollIntoView({behavior:'smooth'})});
}
function focusCards(){
 $$('[data-focus]').forEach(b=>b.onclick=()=>{let kind=b.dataset.focus;setMode(kind==='ports'&&selected.drawn?'ports':kind==='frame'||kind==='bowl'?'cut':kind==='heater'?'cut':'assembled');if(kind==='bowl'){tarGoal=V(0,.74,0);camGoal=V(1.7,2.5,1.9)}if(kind==='frame'){tarGoal=V(0,.26,.02);camGoal=V(1.95,1.27,2.3)}if(kind==='cladding'){tarGoal=V(0,.72,.11);camGoal=V(1.7,1.5,2.4)}if(kind==='heater'){tarGoal=V(-selected.width*.19,.68,-selected.depth*.2);camGoal=V(1.35,2.16,2.15)}$('#configurator').scrollIntoView({behavior:'smooth'})});
}
function selectProduct(id,move=true){
 const p=byId(id);const changed=p.id!==selected.id;if(activeCat){activeCat.root.visible=false;activeCat.lamp.intensity=0}selected=p;activeCat=null;
 if(!p.drawn){if(!catalogModels.has(p.id))catalogModels.set(p.id,createCatalogModel(p));activeCat=catalogModels.get(p.id);catDimAnchors=catalogDimensions(p)}else{catalogGuide.visible=false;root.visible=true}
 root.visible=p.drawn;if(!p.drawn)rgbLight.intensity=0;
 if(changed)S.hatch=false;if(S.mode==='ports'&&!p.drawn)S.mode='assembled';
 $('#modelLabel').textContent='МОДЕЛЬ · '+p.short;
 $('#panelDescription').textContent=p.drawn?'Базовая модель по сборочным чертежам.':p.name+' · '+p.detail+' Контуры и скрытые детали условны.';
 $('#hatchRow').hidden=!p.drawn;$('[data-mode="ports"]').hidden=!p.drawn;
 $('#stairsTitle').textContent=p.drawn?'Двухуровневый приступок':'Приступок';
 $('#stairsDescription').textContent=p.drawn?'Лиственница, 1133 × 516 мм':'Демонстрационная конфигурация';
 $('#coverDescription').textContent=p.drawn?'Ткань Oxford, коричневая':'Визуальная опция';
 $('#miniSpecs').innerHTML='<span><strong>'+(p.volume==='Не указан'?'—':p.volume.split(' ')[0])+'</strong>'+(p.volume==='Не указан'?' объём':' л')+'</span><span><strong>'+(p.drawn?'1772':p.id==='oval'?'1550':p.size.replace(/[^0-9]/g,''))+'</strong> мм</span><span><strong>'+(p.drawn?'AISI':p.capacity.split(' ')[0])+'</strong> '+(p.drawn?'304':'чел.')+'</span>';
 $('#specOrigin').textContent=p.drawn?'ИНДИВИДУАЛЬНЫЙ ПРОЕКТ':'ДАННЫЕ КАТАЛОГА';
 if(p.drawn)$('#specTitle').innerHTML='ТОЧНЫЕ РАЗМЕРЫ.<br>НАСТОЯЩИЕ МАТЕРИАЛЫ.';else $('#specTitle').textContent=p.name.toUpperCase();
 $('#specDescription').textContent=p.drawn?'Габариты взяты из сборочного чертежа индивидуальной купели. Модель создана для предварительного просмотра, не заменяет утверждённую рабочую документацию.':'Характеристики взяты с сайта Сибирского завода. Индивидуальные размеры, расположение печи, рамы и аксессуаров требуют согласования. 3D-модель демонстрационная.';
 $('#productSource').href=p.source;$('#productSource').textContent=p.drawn?'Каталог производителя':'Характеристики у производителя';
 $('#specTable').innerHTML=p.drawn?originalContent.spec:comparisonRows.map(([k,v])=>'<div><span>'+k+'</span><b>'+p[v]+'</b></div>').join('');
 $('#constructionGrid').innerHTML=p.drawn?originalContent.construction:[
  ['bowl','◈','Стальная чаша',p.shape+'; нержавеющая сталь, сатинированная поверхность.'],
  ['cladding','▥','Обшивка','Лиственница, визуальные оттенки и текстура древесины.'],
  ['frame','⬡','Нижняя часть','Условная рама и демонстрационный разрез.'],
  p.hot?['heater','♨','Дровяная печь','Встроенный нагрев; расположение и конструкция условны.']:['bowl','◉','Глубокая чаша','Погружение в холодную воду; форма по каталогу.']
 ].map(([kind,icon,title,desc])=>'<button class="detail-card" data-focus="'+kind+'"><span class="detail-icon">'+icon+'</span><h3>'+title+'</h3><p>'+desc+'</p><span>Рассмотреть</span></button>').join('');
 focusCards();$$('[data-product]').forEach(b=>{b.classList.toggle('active',b.dataset.product===p.id);b.setAttribute('aria-pressed',String(b.dataset.product===p.id))});$$('[data-col]').forEach(b=>b.classList.toggle('selected',b.dataset.col===p.id));
 $('#feedback').textContent=p.drawn?'Стоимость и изготовление — по согласованию с производителем.':'Каталожная визуализация; точное исполнение уточняется у производителя.';
 setMode(S.mode,move);
}

let camGoal=null,tarGoal=null;
function resize(){let {width:w,height:h}=el.getBoundingClientRect();camera.aspect=w/Math.max(h,1);camera.updateProjectionMatrix();renderer.setSize(w,h,false)}new ResizeObserver(resize).observe(el);resize();
function fit(mode=S.mode,instant=false){let t=mode==='exploded'?V(-.18,1.37,0):mode==='ports'?V(.39,.42,.49):V(0,.64,.04);let dir=mode==='ports'?V(1.74,.65,2.45):V(2.8,2.18,3.7);let dist=mode==='exploded'?6.95:mode==='ports'?3.45:4.42;if(activeCat){t=mode==='exploded'?V(-.12,1.77,0):V(0,selected.hot?.92:.64,.02);dist=mode==='exploded'?7.55:selected.hot?4.95:4.15;}if(camera.aspect<.87)dist*=1.24;let p=t.clone().addScaledVector(dir.normalize(),dist);if(instant){camera.position.copy(p);controls.target.copy(t);controls.update()}else{camGoal=p;tarGoal=t}}
fit('assembled',true);
function setMode(m,move=true){if(!viewNames[m]||m==='ports'&&!selected.drawn)return;S.mode=m;$('#viewTitle').textContent=viewNames[m];$$('[data-mode]').forEach(b=>{b.classList.toggle('active',b.dataset.mode===m);b.setAttribute('aria-pressed',String(b.dataset.mode===m))});if(move)fit(m);refresh();}
function paintWood(){
 const col=new T.Color(WOOD[S.wood].color);woodMats.forEach((m,i)=>{m.color.copy(col).multiplyScalar(.84+i*.033);m.needsUpdate=true});$('#woodName').textContent=WOOD[S.wood].name;$$('[data-wood]').forEach(b=>{b.classList.toggle('active',b.dataset.wood===S.wood);b.setAttribute('aria-pressed',String(b.dataset.wood===S.wood))})
}
function refresh(){
 if(activeCat){refreshCatalog();return;}
 root.visible=true;catalogGuide.visible=false;
 let expl=S.mode==='exploded',cut=S.mode==='cut',port=S.mode==='ports';
 for(let [g,p] of positions){p.set(0,0,0)}
 if(expl){positions.get(rim).y=1.65;positions.get(skin).y=1.25;positions.get(liner).y=.31;positions.get(foam).set(-1.1,.10,-.08);positions.get(inside).y=.31;positions.get(plumbing).set(.14,0,.12);positions.get(stairs).set(-.12,0,.18)}
 const open=S.hatch||port;
 hatch1.position.copy(open?radial(.19,.10,hatchAngle).add(radial(.43,0,hatchAngle-Math.PI/2)):V(0,0,0));hatch2.position.copy(open?radial(.15,.09,hatch2Angle).add(radial(.25,0,hatch2Angle-Math.PI/2)):V(0,0,0));hatch1.visible=!port;hatch2.visible=!port;
 for(const g of [liner,rim,skin])g.traverse(o=>{if(o.isMesh)o.visible=!(cut&&o.userData.cut)})
 foam.visible=expl;stairs.visible=S.stairs&&!port;cover.visible=S.cover&&!cut&&!expl&&!port;water.visible=S.water&&!cut&&!expl&&!port&&!S.cover;inside.visible=true;
 const on=water.visible&&S.light!=='off';
 lightLens.emissive.set(on?LIGHT[S.light].color:0x000000);lightLens.emissiveIntensity=on?3:0;rgbLight.color.set(on?LIGHT[S.light].color:0xffffff);rgbLight.intensity=on?3.5:0;
 waterMat.color.set(on?new T.Color(LIGHT[S.light].color).lerp(new T.Color(0x337f88),.35):0x4c9a9f);
 $('#lightState').textContent=!S.water?'Заполните чашу':LIGHT[S.light].name;
 $$('[data-light]').forEach(b=>{b.disabled=!S.water&&b.dataset.light!=='off';b.classList.toggle('active',b.dataset.light===S.light);b.setAttribute('aria-pressed',String(b.dataset.light===S.light))});
 guide.visible=S.dim&&!expl&&!port;
 $('#dimensions').classList.toggle('active',S.dim);$('#dimensions').setAttribute('aria-pressed',String(S.dim));
 $('#portLegend').hidden=!port;setupMarkers(port?portAnchors:expl?expAnchors:S.dim?dimAnchors:[]);paintWood();
 for(const k of ['stairs','cover','water','hatch'])$('#'+k).checked=S[k];
}
function download(blob,name){let href=URL.createObjectURL(blob),a=document.createElement('a');a.href=href;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(href),3000)}
function configText(){if(!selected.drawn)return ['FURAKO 3D — Предварительная комплектация',selected.name, ...comparisonRows.map(([label,key])=>label+': '+selected[key]),'Отделка: '+WOOD[S.wood].name,'Приступок: '+(S.stairs?'показан':'скрыт'),'Термокрышка: '+(S.cover?'показана':'скрыта'),'RGB-подсветка: '+LIGHT[S.light].name,'Модель по открытым данным, не рабочая документация. Цена и детали по согласованию.','Источник: '+selected.source].join('\n');return ['FURAKO 3D — Предварительная комплектация','Модель CUSTOM 900: Ø1772 × 1165 мм, 900 л, AISI 304 2 мм','Обшивка: лиственница, визуальный оттенок: '+WOOD[S.wood].name,'Приступок: '+(S.stairs?'показан':'скрыт'),'Термокрышка: '+(S.cover?'показана':'скрыта'),'RGB-подсветка: '+LIGHT[S.light].name,'5 подключений G 1″, утепление, съёмный трап','Визуальные параметры предварительные. Стоимость и изготовление согласовываются с производителем.','Каталог: https://sibirzavod.ru/catalog'].join('\n')}
$$('[data-mode]').forEach(b=>b.onclick=()=>setMode(b.dataset.mode));$$('[data-wood]').forEach(b=>b.onclick=()=>{S.wood=b.dataset.wood;paintWood()});for(const k of ['stairs','cover','water','hatch'])$('#'+k).onchange=e=>{S[k]=e.target.checked;if(k==='water'&&!S.water)S.light='off';if(k==='cover'&&S.cover){S.mode='assembled';setMode('assembled',false)}refresh()};
$$('[data-light]').forEach(b=>b.onclick=()=>{if(!S.water&&b.dataset.light!=='off')return;S.light=b.dataset.light;refresh()});
$('#rotate').onclick=()=>{$('#rotate').classList.toggle('active',S.rotate=!S.rotate);$('#rotate').setAttribute('aria-pressed',String(S.rotate));controls.autoRotate=S.rotate};
function zoom(f){camGoal=tarGoal=null;camera.position.sub(controls.target).multiplyScalar(f).add(controls.target);controls.update()}
$('#zoomIn').onclick=()=>zoom(.82);$('#zoomOut').onclick=()=>zoom(1.20);$('#resetView').onclick=()=>fit();$('#dimensions').onclick=()=>{S.dim=!S.dim;refresh()};
$('#topView').onclick=()=>{camGoal=V(0.01,S.mode==='exploded'?5.9:4.3,.01);tarGoal=V(0,S.mode==='exploded'?1.18:.54,0)};
$('#resetConfig').onclick=()=>{Object.assign(S,{mode:'assembled',wood:'natural',stairs:true,cover:false,water:false,hatch:false,light:'off',dim:true});setMode('assembled');$('#feedback').textContent='Возвращена базовая комплектация.'};
$('#saveConfig').onclick=()=>{download(new Blob([configText()],{type:'text/plain;charset=utf-8'}),'Furako-'+selected.id+'-Комплектация.txt');$('#feedback').textContent='Комплектация сохранена в текстовый файл.'};
$('#download3d').onclick=async()=>{const btn=$('#download3d');btn.disabled=true;btn.textContent='Подготовка…';try{let ex=new GLTFExporter();const exportRoot=activeCat?.root||root;exportRoot.updateMatrixWorld(true);let data=await ex.parseAsync(exportRoot,{binary:true,onlyVisible:true,maxTextureSize:1024});download(new Blob([data],{type:'model/gltf-binary'}),(selected.drawn?'Furako-Custom-900.glb':'Furako-'+selected.id+'.glb'));$('#feedback').textContent='3D-модель сохранена для просмотра.'}catch(e){console.error(e);$('#feedback').textContent='Не удалось экспортировать 3D-модель. Попробуйте ещё раз.'}finally{btn.disabled=false;btn.textContent='Скачать 3D (.glb)'}};
controls.addEventListener('start',()=>{camGoal=tarGoal=null});
const projected=new T.Vector3();
function placeMarkers(){for(let m of markerEls){projected.copy(m.point).project(camera);let x=(projected.x+1)*el.clientWidth/2,y=(1-projected.y)*el.clientHeight/2;m.e.style.left=x+'px';m.e.style.top=y+'px';m.e.style.visibility=(projected.z<1&&x>25&&x<el.clientWidth-25&&y>110&&y<el.clientHeight-55)?'visible':'hidden'}}
let last=performance.now();function animate(now){requestAnimationFrame(animate);const dt=Math.min(.05,(now-last)/1000);last=now;
 for(let [g,p] of (activeCat?.positions||positions))g.position.lerp(p,Math.min(1,dt*7));
 if(camGoal&&tarGoal){camera.position.lerp(camGoal,Math.min(1,dt*6));controls.target.lerp(tarGoal,Math.min(1,dt*6));if(camera.position.distanceTo(camGoal)<.01){camera.position.copy(camGoal);controls.target.copy(tarGoal);camGoal=tarGoal=null}}
 if((activeCat?.water||water).visible){ripple.offset.x=(now*.000025)%1;ripple.offset.y=(now*.000014)%1}
 controls.update();renderer.render(scene,camera);placeMarkers();
}
initCatalogUI();selectProduct('ipf',false);loading.hidden=true;requestAnimationFrame(animate);
