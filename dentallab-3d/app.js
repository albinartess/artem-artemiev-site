import * as THREE from 'three';
import {OrbitControls} from './vendor/controls/OrbitControls.js';
import {SoftwareRenderer} from './software-renderer.js';
const $=s=>document.querySelector(s), V=(x,y,z)=>new THREE.Vector3(x,y,z);
const PI=Math.PI, TAU=2*PI, clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const materials={
 enamel:new THREE.MeshPhysicalMaterial({color:0xfaf4e5,roughness:.27,metalness:0,clearcoat:.65,clearcoatRoughness:.22}),
 root:new THREE.MeshPhysicalMaterial({color:0xe9d9b8,roughness:.49}),
 dentin:new THREE.MeshStandardMaterial({color:0xf4c888,roughness:.72}),
 pulp:new THREE.MeshStandardMaterial({color:0xcb5a62,roughness:.55}),
 gum:new THREE.MeshPhysicalMaterial({color:0xd98688,roughness:.62,clearcoat:.13}),
 bone:new THREE.MeshStandardMaterial({color:0xe8cda7,roughness:.9}),
 metal:new THREE.MeshStandardMaterial({color:0xaebec3,metalness:.8,roughness:.28}),
 darkMetal:new THREE.MeshStandardMaterial({color:0x758d96,metalness:.65,roughness:.37}),
 inner:new THREE.MeshStandardMaterial({color:0xc2a88f,roughness:.5}),
 accent:new THREE.MeshStandardMaterial({color:0x009d9b,metalness:.25,roughness:.35})
};
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
function mesh(geo,mat,parent,part){const m=new THREE.Mesh(geo,mat);m.castShadow=true;m.receiveShadow=true;if(part)m.userData.part=part;if(parent)parent.add(m);return m}
function group(parent){const g=new THREE.Group();if(parent)parent.add(g);return g}
function smoothProfile(p){
 const result=[];const cat=(a,b,c,d,t)=>.5*((2*b)+(-a+c)*t+(2*a-5*b+4*c-d)*t*t+(-a+3*b-3*c+d)*t*t*t);
 for(let i=0;i<p.length-1;i++)for(let j=0;j<3;j++){const t=j/3,row=[];for(let k=0;k<4;k++){const a=p[Math.max(0,i-1)][k]||0,b=p[i][k]||0,c=p[i+1][k]||0,d=p[Math.min(p.length-1,i+2)][k]||0;row.push(k===0?b+(c-b)*t:Math.max(0,cat(a,b,c,d,t)))}result.push(row)}
 result.push(p[p.length-1]);return result
}
function profileMesh(profile,mat,parent,part,{square=0,cusps=0,half=false,cap=true}={}){
 profile=smoothProfile(profile);const seg=48, verts=[],idx=[], start=half?0:0, span=half?PI:TAU;
 for(let j=0;j<profile.length;j++){
  const [y,rx,rz,ripple=0]=profile[j];
  for(let i=0;i<=seg;i++){
   const theta=start+span*i/seg, c=Math.cos(theta),s=Math.sin(theta);
   const squ=v=>Math.sign(v)*Math.pow(Math.abs(v),1-square);
   const warp=1+.035*Math.cos(4*theta)+.018*Math.cos(3*theta+.6);
   verts.push(rx*squ(c)*warp,y+ripple*cusps*(.6*Math.cos(4*theta+.2)+.4*Math.cos(2*theta)),rz*squ(s)*warp);
  }
 }
 for(let j=0;j<profile.length-1;j++)for(let i=0;i<seg;i++){let a=j*(seg+1)+i,b=a+seg+1;idx.push(a,b,a+1,b,b+1,a+1)}
 // Cap the exposed sagittal face for the illustrative cross-section.
 if(half&&cap){
   for(const i of [0,seg])for(let j=0;j<profile.length-1;j++){
    const a=verts.slice((j*(seg+1)+i)*3,(j*(seg+1)+i)*3+3),b=verts.slice(((j+1)*(seg+1)+i)*3,((j+1)*(seg+1)+i)*3+3);
    const v=verts.length/3;verts.push(0,a[1],0,...a,...b,0,b[1],0);idx.push(v,v+1,v+2,v,v+2,v+3,v+2,v+1,v,v+3,v+2,v)
   }
 }
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(verts,3));g.setIndex(idx);g.computeVertexNormals();return mesh(g,mat,parent,part)
}
const molarProfile=[[0,.10,.10],[.04,.39,.39],[.17,.54,.49],[.43,.68,.59],[.83,.72,.61],[1.14,.67,.59],[1.38,.55,.49,.25],[1.43,.35,.32,.7],[1.38,.15,.13,.5],[1.31,0,0]];
function crown(parent,part='crown',scale=1){let g=group(parent);profileMesh(molarProfile,materials.enamel,g,part,{square:.28,cusps:.16});g.scale.setScalar(scale);return g}
function root(parent,x,z=0,part='root'){const g=group(parent);g.position.set(x,0,z);profileMesh([[-1.42,0,0],[-1.31,.10,.09],[-1.01,.16,.15],[-.64,.23,.21],[-.23,.29,.26],[.01,.32,.29],[.08,.04,.04]],materials.root,g,part);return g}
function tooth(parent,scale=1){const g=group(parent);crown(g,'enamel');root(g,-.24);root(g,.25,.02);g.scale.setScalar(scale);return g}
function cylinder(parent,r1,r2,h,y,mat,part){let m=mesh(new THREE.CylinderGeometry(r1,r2,h,40,1,false),mat,parent,part);m.position.y=y;return m}
function implantHardware(parent){
 let g=group(parent); // top is local y=0
 cylinder(g,.30,.21,1.64,-.83,materials.metal,'implant');
 cylinder(g,.35,.35,.14,-.035,materials.darkMetal,'implant');
 const pts=[];const turns=8.2;
 for(let i=0;i<=420;i++){const t=i/420,r=.32-.085*t;const a=t*TAU*turns;pts.push(V(r*Math.cos(a),-.13-t*1.41,r*Math.sin(a)))}
 mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),180,.055,8,false),materials.metal,g,'implant');
 cylinder(g,.16,.15,.025,.048,materials.inner,'implant');return g
}
function abutment(parent){const g=group(parent);cylinder(g,.23,.31,.16,.08,materials.darkMetal,'abutment');cylinder(g,.24,.31,.37,.325,materials.metal,'abutment');cylinder(g,.18,.24,.22,.62,materials.metal,'abutment');cylinder(g,.15,.18,.03,.745,materials.darkMetal,'abutment');return g}
function slab(w,h,d,r,mat,parent,part){
 const x=-w/2,y=-h/2,sh=new THREE.Shape();sh.moveTo(x+r,y);sh.lineTo(x+w-r,y);sh.quadraticCurveTo(x+w,y,x+w,y+r);sh.lineTo(x+w,y+h-r);sh.quadraticCurveTo(x+w,y+h,x+w-r,y+h);sh.lineTo(x+r,y+h);sh.quadraticCurveTo(x,y+h,x,y+h-r);sh.lineTo(x,y+r);sh.quadraticCurveTo(x,y,x+r,y);
 const bt=Math.min(.09,d*.25),bs=Math.min(.09,r*.8,h*.18,d*.24);const geo=new THREE.ExtrudeGeometry(sh,{depth:d-2*bt,bevelEnabled:true,bevelThickness:bt,bevelSize:bs,bevelSegments:4,curveSegments:10,steps:1});geo.translate(0,0,-(d-2*bt)/2);
 return mesh(geo,mat,parent,part)
}
function jaw(parent){
 const g=group(parent);const boneMat=materials.bone.clone(),gumMat=materials.gum.clone();
 // Rear section only, allowing the component relationships to remain visible.
 const b=slab(4.5,1.28,1.24,.23,boneMat,g,'bone');b.position.set(0,-.96,-.41);
 const gum=slab(4.55,.37,1.42,.15,gumMat,g,'gum');gum.position.set(0,-.19,-.32);
 // The front is deliberately open so the implant and roots remain visible.
 for(const x of [-1.46,1.46]){const cheek=slab(1.33,.18,.62,.08,gumMat,g,'gum');cheek.position.set(x,-.3,.57)}
 // A few restrained surface pores make the bone visibly different from the smooth gum.
 const dots=new THREE.Group();g.add(dots);const dotMat=new THREE.MeshStandardMaterial({color:0xc4a57f,roughness:1});let seed=413;const rand=()=>{seed=(1664525*seed+1013904223)>>>0;return seed/4294967296};
 for(let i=0;i<26;i++){let x=(rand()-.5)*4.15,y=-1.42+rand()*.84,z=.23;let m=mesh(new THREE.SphereGeometry(.018+rand()*.018,7,5),dotMat,dots,'bone');m.position.set(x,y,z);m.scale.z=.35}
 return g;
}
function makeImplant(parent,hero=false){
 const model=group(parent);const base=jaw(model),left=tooth(model,.94),right=tooth(model,.94);left.position.x=-1.43;right.position.x=1.43;left.rotation.z=.05;right.rotation.z=-.055;
 const i=implantHardware(model),a=abutment(model),c=crown(model);
 i.position.y=hero?.78:0;a.position.y=hero?1.38:.02;c.position.y=hero?2.36:.16;
 if(hero){base.position.y=-.18;left.position.set(-1.43,-.18,0);right.position.set(1.43,-.18,0)}
 const parts={implant:i,abutment:a,crown:c,bone:base,gum:base};return {model,parts,base,left,right};
}
function outline(profile){
 const p=smoothProfile(profile),shape=new THREE.Shape();shape.moveTo(p[0][1],p[0][0]);
 for(const [y,rx] of p)shape.lineTo(rx,y);
 for(let j=p.length-1;j>=0;j--)shape.lineTo(-p[j][1],p[j][0]);shape.closePath();return shape;
}
function holeFrom(shape){return new THREE.Path(shape.getPoints(8))}
function face(shape,mat,parent,part,z=-.025){const material=mat.clone();material.side=THREE.DoubleSide;const m=mesh(new THREE.ShapeGeometry(shape,32),material,parent,part);m.position.z=z;return m}
function anatomy(parent){
 const model=group(parent);const full=tooth(model,1.5);full.position.y=.12;
 const cut=group(model);cut.position.y=.12;cut.scale.setScalar(1.5);
 const halfMat=materials.enamel.clone();halfMat.side=THREE.DoubleSide;
 profileMesh(molarProfile,halfMat,cut,'enamel',{square:.28,cusps:.16,half:true,cap:false});
 const dentinProfile=molarProfile.map(([y,rx,rz,r])=>[.13+(y-.07)*.79,rx*.83,rz*.83,r]);
 const outside=outline(molarProfile),inside=outline(dentinProfile);outside.holes.push(holeFrom(inside));
 const pulpShape=new THREE.Shape();pulpShape.absellipse(0,.64,.19,.38,0,TAU,false,0);
 inside.holes.push(holeFrom(pulpShape));
 face(outside,materials.enamel,cut,'enamel');face(inside,materials.dentin,cut,'dentin');const pulps=group(cut);face(pulpShape,materials.pulp,pulps,'pulp',-.031);
 for(const x of [-.24,.25]){root(cut,x,0,'root');const r=mesh(new THREE.CylinderGeometry(.040,.024,1.15,16),materials.pulp,cut,'pulp');r.position.set(x,-.62,-.23);r.rotation.z=x*.12;}
 cut.rotation.y=PI;cut.visible=false;
 return {model,full,cut,parts:{enamel:full,dentin:cut,pulp:pulps,root:full}};
}
function makeCrown(parent){
 const model=group(parent);let b=jaw(model);b.scale.set(.62,.85,.85);const post=group(model);post.position.y=-.02;
 root(post,-.13);root(post,.13);cylinder(post,.33,.41,.82,.39,materials.root,'prepared');const c=crown(model);c.position.y=1.55;return {model,post,crown:c,parts:{crown:c,prepared:post,gum:b}}
}
function makeBraces(parent){
 const model=group(parent),row=group(model),hardware=group(model);
 const gumCurve=new THREE.CatmullRomCurve3(Array.from({length:29},(_,i)=>{const a=-1.05+i*2.1/28;return V(3.75*Math.sin(a),-.13,2.4*Math.cos(a)-1.5)}));
 const gum=mesh(new THREE.TubeGeometry(gumCurve,56,.41,18,false),materials.gum,model,'gum');
 // Gingival arch is a single smooth, intentionally simplified volume.
 const incisor=[[0,.10,.08],[.04,.34,.25],[.18,.43,.33],[.65,.46,.34],[1.13,.45,.31],[1.27,.41,.26],[1.34,.32,.20],[1.36,0,0]];
 const canine=[[0,.07,.07],[.08,.38,.31],[.33,.47,.42],[.83,.47,.4],[1.18,.40,.32],[1.48,.13,.12],[1.55,0,0]];
 const teeth=[];const offsets=[-.08,.09,-.22,.12,-.14,.18,-.07,.08],angles=[-.08,.09,-.16,.22,-.19,.13,-.09,.04],ys=[.02,.08,-.09,.12,-.07,.06,-.04,.01];
 const bracketMat=materials.metal,ligatureMat=new THREE.MeshPhysicalMaterial({color:0x159da1,roughness:.36,clearcoat:.4});
 for(let i=0;i<8;i++){
   const a=-.91+i*1.82/7,g=group(row),toothType=(i===1||i===6)?'canine':(i===0||i===7)?'premolar':'incisor';
   const f=toothType==='incisor'?incisor:toothType==='canine'?canine:molarProfile;
   const obj=profileMesh(f,materials.enamel,g,'tooth',{square:.18,cusps:toothType==='premolar'?.10:.015});
   const toothScale=toothType==='incisor'?1.03:toothType==='canine'?.93:.76;obj.scale.set(toothScale,1,toothScale);
   const bracket=group(g);bracket.position.set(0,.66,toothType==='premolar'?.45:.31);bracket.userData.part='bracket';
   const plate=slab(.34,.32,.09,.055,bracketMat,bracket,'bracket');plate.position.z=.04;
   const spine=slab(.34,.105,.10,.022,materials.darkMetal,bracket,'bracket');spine.position.z=.105;
   for(const x of [-.11,.11])for(const y of [-.115,.115]){const tab=slab(.115,.115,.11,.022,bracketMat,bracket,'bracket');tab.position.set(x,y,.10)}
   const ring=mesh(new THREE.TorusGeometry(.144,.024,8,28),ligatureMat,bracket,'ligature');ring.scale.set(1,1.08,1);ring.position.z=.166;
   bracket.visible=false;
   teeth.push({g,bracket,a,baseX:3.75*Math.sin(a),baseZ:2.4*Math.cos(a)-1.5,offset:offsets[i],angle:angles[i],rise:ys[i]});
 }
 const wire=[];for(let i=0;i<7;i++){const m=mesh(new THREE.CylinderGeometry(.026,.026,1,14),materials.metal,hardware,'wire');wire.push(m)}hardware.visible=false;
 return {model,teeth,wire,hardware,progress:0,targetProgress:0,showHardware:false,parts:{bracket:teeth[4].bracket,ligature:teeth[3].bracket,tooth:teeth[2].g,gum}};
}
function updateBraces(data,dt,instant=false){
 const target=data.targetProgress;data.progress=instant||reduced?target:THREE.MathUtils.lerp(data.progress,target,1-Math.exp(-dt*3.8));
 if(Math.abs(data.progress-target)<.0008)data.progress=target;
 const t=data.progress;
 for(const p of data.teeth){const crooked=1-t;p.g.position.set(p.baseX+crooked*p.offset,.03+crooked*p.rise,p.baseZ+crooked*(p.offset*1.12));p.g.rotation.set(crooked*p.angle*.30,p.a+crooked*p.angle,crooked*p.angle*.85);p.bracket.visible=data.showHardware}
 data.hardware.visible=data.showHardware;
 data.model.updateMatrixWorld(true);
 if(data.showHardware){for(let i=0;i<data.wire.length;i++){const a=data.teeth[i].bracket.localToWorld(V(0,0,.19)),b=data.teeth[i+1].bracket.localToWorld(V(0,0,.19)),m=data.wire[i],diff=b.clone().sub(a);m.position.copy(a).add(b).multiplyScalar(.5);m.quaternion.setFromUnitVectors(V(0,1,0),diff.clone().normalize());m.scale.y=diff.length()+.018;}}
}
function renderSystem(host,hero=false){
 let renderer;
 try{const test=document.createElement('canvas');const gl=test.getContext('webgl2',{alpha:true,antialias:true,powerPreference:'high-performance'});renderer=gl?new THREE.WebGLRenderer({antialias:true,alpha:true,canvas:test,context:gl}):new SoftwareRenderer()}catch(e){renderer=new SoftwareRenderer()}
 renderer.setPixelRatio(Math.min(window.devicePixelRatio,1.75));renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=hero?1.19:1.12;renderer.setClearColor(0x000000,0);host.prepend(renderer.domElement);
 const scene=new THREE.Scene();const cam=new THREE.PerspectiveCamera(36,1,.1,80);cam.position.set(6,3.8,9.3);
 const controls=new OrbitControls(cam,renderer.domElement);controls.target.set(0,hero?.45:.1,0);controls.enableDamping=true;controls.dampingFactor=.085;controls.minDistance=5;controls.maxDistance=18;controls.enablePan=false;controls.autoRotate=hero&&!reduced&&!renderer.isSoftware;controls.autoRotateSpeed=.52;controls.maxPolarAngle=PI*.84;
 scene.add(new THREE.HemisphereLight(0xebffff,0x748892,2.4));
 const key=new THREE.DirectionalLight(0xfffaf0,3.5);key.position.set(4,8,6);scene.add(key);
 const fill=new THREE.DirectionalLight(0xc9f6ff,2.1);fill.position.set(-7,4,0);scene.add(fill);
 const back=new THREE.DirectionalLight(0xffffff,2.4);back.position.set(2,2,-7);scene.add(back);
 // Directional highlights are reflected on the metal via a compact procedural environment.
 const envCanvas=document.createElement('canvas');envCanvas.width=256;envCanvas.height=128;
 const ctx=envCanvas.getContext('2d');const grad=ctx.createLinearGradient(0,0,0,128);grad.addColorStop(0,'#e9ffff');grad.addColorStop(.44,'#99b7bd');grad.addColorStop(.57,'#344e5b');grad.addColorStop(1,'#93b7b7');ctx.fillStyle=grad;ctx.fillRect(0,0,256,128);ctx.fillStyle='#ffffff';ctx.fillRect(35,12,43,51);ctx.fillRect(179,22,17,64);
 const equirect=new THREE.CanvasTexture(envCanvas);equirect.mapping=THREE.EquirectangularReflectionMapping;equirect.colorSpace=THREE.SRGBColorSpace;scene.environment=equirect;
 const shadowCanvas=document.createElement('canvas');shadowCanvas.width=128;shadowCanvas.height=128;const sc=shadowCanvas.getContext('2d');const sg=sc.createRadialGradient(64,64,4,64,64,63);sg.addColorStop(0,'rgba(9,53,60,.30)');sg.addColorStop(.5,'rgba(9,53,60,.15)');sg.addColorStop(1,'rgba(9,53,60,0)');sc.fillStyle=sg;sc.fillRect(0,0,128,128);
 const shadow=new THREE.Mesh(new THREE.PlaneGeometry(7,4),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(shadowCanvas),transparent:true,depthWrite:false,opacity:hero?.85:.6}));shadow.rotation.x=-PI/2;shadow.position.y=-1.83;scene.add(shadow);
 let layers=group(scene),modelData;let markers=[];
 function resize(){const w=Math.max(1,host.clientWidth),h=Math.max(1,host.clientHeight);renderer.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();if(hero)cam.zoom=w<400?.84:1;else cam.zoom=w<420?.88:1;cam.updateProjectionMatrix();}
 new ResizeObserver(resize).observe(host);resize();
 return {renderer,scene,cam,controls,layers,set data(x){modelData=x},get data(){return modelData},set markers(m){markers=m},get markers(){return markers},resize,host};
}
const heroSys=renderSystem($('#hero-canvas'),true);if(heroSys){heroSys.data=makeImplant(heroSys.layers,true);heroSys.data.model.rotation.y=-.13;heroSys.cam.position.set(5.5,3.7,10.6);heroSys.controls.target.set(0,.62,0);heroSys.controls.update()}
const main=renderSystem($('#viewer'));
const topics={
 implant:{title:'Система имплантации',heading:'Как устроена система?',desc:'Имплант заменяет корень отсутствующего зуба. На нём закрепляют соединительную деталь и искусственную коронку.',kicker:'ИМПЛАНТАЦИЯ',steps:[
 {name:'Имплант',hint:'Опора в кости',part:'implant',text:'Искусственная опора располагается в челюстной кости вместо утраченного корня.'},
 {name:'Абатмент',hint:'Соединительная деталь',part:'abutment',text:'Абатмент соединяет имплант с будущей ортопедической конструкцией.'},
 {name:'Коронка',hint:'Видимая часть',part:'crown',text:'Искусственная коронка восстанавливает видимую часть зуба и его функцию.'},
 {name:'Собранная система',hint:'Общий вид',part:'assembled',text:'На финальном изображении три элемента образуют единую конструкцию. Это схема, а не клиническая последовательность.'}
 ],parts:{bone:['Костная ткань','Обеспечивает опору импланту. Её состояние оценивает врач.'],gum:['Десна','Мягкая ткань вокруг зубов и импланта.'],root:['Естественный корень','Удерживает соседний зуб в челюсти.'],enamel:['Соседний зуб','Естественные зубы показаны для пространственного контекста.']},markers:[['implant','Имплант',V(-.34,-.78,.44)],['abutment','Абатмент',V(.36,.44,.28)],['crown','Коронка',V(.40,.85,.40)]]},
 tooth:{title:'Строение зуба',heading:'Что находится внутри?',desc:'Зуб состоит из нескольких тканей. В режиме разреза можно рассмотреть их взаимное расположение.',kicker:'АНАТОМИЯ',steps:[
 {name:'Эмаль',hint:'Внешний слой коронки',part:'enamel',text:'Твёрдая наружная ткань коронки зуба.'},
 {name:'Дентин',hint:'Под эмалью',part:'dentin',text:'Основная ткань зуба, расположенная под эмалью и вокруг пульпы.'},
 {name:'Пульпа',hint:'Внутренние ткани',part:'pulp',text:'Внутри находятся мягкие ткани, в том числе сосуды и нервы.'},
 {name:'Корень',hint:'Опора зуба',part:'root',text:'Часть зуба, расположенная в челюстной кости. На схеме показан условный двухкорневой зуб.'}
 ],parts:{},markers:[['enamel','Эмаль',V(.77,1.5,.2)],['dentin','Дентин',V(-.55,1.05,.08)],['pulp','Пульпа',V(.12,.6,.18)],['root','Корень',V(.68,-1.25,0)]]},
 crown:{title:'Зубная коронка',heading:'Как выглядит коронка?',desc:'Коронка покрывает подготовленную часть зуба. На схеме показано, как она соотносится с опорой.',kicker:'ПРОТЕЗИРОВАНИЕ',steps:[
 {name:'Опора',hint:'Подготовленная часть зуба',part:'prepared',text:'Сохраняемая часть зуба может служить опорой для коронки; пригодность определяет стоматолог.'},
 {name:'Коронка',hint:'Внешняя форма',part:'crown',text:'Коронка восстанавливает форму видимой части зуба. Материалы и метод выбирает врач.'},
 {name:'Общий вид',hint:'Коронка на опоре',part:'assembled',text:'Условная модель собранной конструкции. Она не демонстрирует методику препарирования или фиксации.'}
 ],parts:{gum:['Десна','В модели обозначена граница мягких тканей.']},markers:[['prepared','Опора',V(-.38,.48,.36)],['crown','Коронка',V(.42,.85,.3)]]}
,
 braces:{title:'Брекет-система',heading:'Как выравниваются зубы?',desc:'Брекеты соединены ортодонтической дугой, которая помогает постепенно направлять зубы. Демонстрация условная, не прогноз лечения.',kicker:'ОРТОДОНТИЯ',steps:[
 {name:'До начала',hint:'Условное положение зубов',part:'tooth',text:'Исходный зубной ряд показан схематично. Реальные различия индивидуальны.'},
 {name:'Брекет-система',hint:'Брекеты и дуга',part:'bracket',text:'Небольшие брекеты закрепляются на зубах; металлическая дуга соединяет их.'},
 {name:'Выравнивание',hint:'Условное перемещение',part:'wire',text:'Дуга помогает направлять зубы в течение лечения. Анимация лишь иллюстрирует принцип.'},
 {name:'Результат',hint:'Сравнение с исходным видом',part:'aligned',text:'Наглядное сравнение с исходным рядом. Длительность и возможный результат определяет ортодонт.'}
 ],parts:{ligature:['Лигатура','Небольшой эластичный элемент может удерживать дугу в пазе брекета. Показан один из вариантов конструкции.'],gum:['Десна','Мягкая ткань вокруг зубов.']},markers:[['tooth','Зуб',V(.12,1.20,.12)],['bracket','Брекет',V(.05,.20,.21)],['wire','Дуга',V(0,.02,0)]]}
};
let topic='implant',stage=0,exploded=false,playing=false,deadline=0,targetPositions=new Map(),selected='implant',animStart=performance.now();
const stepList=$('#step-list'),slider=$('#slider'),markerLayer=$('#marker-layer');
function setInfo(part){selected=part;const meta=topics[topic];const step=meta.steps.find(s=>s.part===part);const data=step?[step.name,step.text]:meta.parts[part]||['Элемент модели','Выберите деталь или этап в списке.'];$('#part-info').innerHTML='<div class="part-icon">i</div><div><b>'+data[0]+'</b><p>'+data[1]+'</p></div>';main?.markers.forEach(m=>m.el.classList.toggle('selected',m.part===part))}
function clearModel(){if(!main)return;while(main.layers.children.length){const c=main.layers.children[0];c.traverse(o=>{if(o.isMesh)o.geometry.dispose()});main.layers.remove(c)}}
function changeTopic(id){
 if(!main)return;topic=id;stage=0;exploded=false;playing=false;targetPositions.clear();updatePlay();clearModel();
 main.data=id==='implant'?makeImplant(main.layers):id==='tooth'?anatomy(main.layers):id==='braces'?makeBraces(main.layers):makeCrown(main.layers);
 main.cam.position.set(id==='braces'?1.5:id==='tooth'?3.8:5.8,id==='braces'?2.8:id==='tooth'?2.6:3.3,id==='braces'?10.8:id==='tooth'?8:9.1);main.controls.target.set(0,.1,0);main.controls.update();
 document.querySelectorAll('[data-topic]').forEach(x=>x.setAttribute('aria-selected',String(x.dataset.topic===topic)));
 const m=topics[id];$('#model-title').textContent=m.title;$('#details-title').textContent=m.heading;$('#details-description').textContent=m.desc;$('#details-kicker').textContent=m.kicker;slider.max=m.steps.length-1;
 stepList.innerHTML='';m.steps.forEach((s,i)=>{const b=document.createElement('button');b.className='step';b.type='button';b.innerHTML='<span class="step-number">'+(i+1)+'</span><span><strong>'+s.name+'</strong><small>'+s.hint+'</small></span><span class="step-icon">+</span>';b.addEventListener('click',()=>{playing=false;updatePlay();setStage(i)});stepList.append(b)});
 markerLayer.innerHTML='';main.markers=m.markers.map(([part,label,point])=>{const el=document.createElement('button');el.className='marker';el.textContent=label;el.addEventListener('click',()=>{const i=m.steps.findIndex(s=>s.part===part);if(i>=0){playing=false;updatePlay();setStage(i)}else setInfo(part)});markerLayer.append(el);return{part,point,el}});
 $('#explode').textContent=id==='tooth'?'Разрез':id==='braces'?'Скрыть брекеты':'Разобрать';$('#viewer-fallback').style.display='none';setStage(0,true);
}
function setTarget(obj,y){if(obj)targetPositions.set(obj,y)}
function setStage(n,instant=false){
 if(!main)return;stage=clamp(Number(n)||0,0,topics[topic].steps.length-1);const data=main.data;const s=topics[topic].steps[stage];slider.value=stage;$('#stage-count').textContent=(stage+1)+' / '+topics[topic].steps.length;
 [...stepList.children].forEach((el,i)=>el.setAttribute('aria-pressed',String(i===stage)));
 if(topic==='implant'){
  const pos=exploded?[1.02,1.50,2.42]:[[.85,1.48,2.40],[.05,.90,1.90],[.02,.04,1.26],[.02,.02,.23]][stage];
  [data.parts.implant,data.parts.abutment,data.parts.crown].forEach((o,i)=>setTarget(o,pos[i]));
 }else if(topic==='tooth'){
  const cut=exploded||stage===1||stage===2;data.cut.visible=cut;data.full.visible=!cut;
 }else if(topic==='braces'){data.targetProgress=[0,0,.53,1][stage];data.showHardware=stage>0&&!exploded;updateBraces(data,.016,instant)}else{setTarget(data.crown,exploded?1.85:[1.55,1.22,.13][stage])}
 if(instant)for(const [o,y] of targetPositions)o.position.y=y;
 $('#explode').setAttribute('aria-pressed',String(exploded));if(topic==='braces')$('#explode').textContent=stage===0||exploded?'Показать брекеты':'Скрыть брекеты';setInfo(s.part);animStart=performance.now()
}
function updatePlay(){const b=$('#play');b.querySelector('span').textContent=playing?'Пауза':'Анимация';b.querySelector('svg').innerHTML=playing?'<path d="M8 5h3v14H8zm5 0h3v14h-3z" fill="currentColor"/>':'<path d="m9 6 10 6-10 6z" fill="currentColor"/>'}
if(main){
 document.querySelectorAll('[data-topic]').forEach(b=>b.addEventListener('click',()=>changeTopic(b.dataset.topic)));
 slider.addEventListener('input',()=>{playing=false;updatePlay();setStage(slider.value)});
 $('#explode').addEventListener('click',()=>{playing=false;updatePlay();if(topic==='braces'&&stage===0){exploded=false;setStage(1);return}exploded=!exploded;setStage(stage)});
 $('#play').addEventListener('click',()=>{playing=!playing;if(playing){exploded=false;setStage(0);deadline=performance.now()+2200}updatePlay()});
 $('#rotate').addEventListener('click',()=>{main.controls.autoRotate=!main.controls.autoRotate;$('#rotate').setAttribute('aria-pressed',String(main.controls.autoRotate))});
 $('#reset').addEventListener('click',()=>{main.cam.position.set(topic==='braces'?1.5:topic==='tooth'?3.8:5.8,topic==='braces'?2.8:topic==='tooth'?2.6:3.3,topic==='braces'?10.8:topic==='tooth'?8:9.1);main.controls.target.set(0,.1,0);main.controls.autoRotate=false;$('#rotate').setAttribute('aria-pressed','false');main.controls.update()});
 const ray=new THREE.Raycaster(),pointer=new THREE.Vector2();let down;
 main.renderer.domElement.addEventListener('pointerdown',e=>{down=[e.clientX,e.clientY]});
 main.renderer.domElement.addEventListener('pointerup',e=>{if(!down||Math.hypot(e.clientX-down[0],e.clientY-down[1])>5)return;const rect=main.renderer.domElement.getBoundingClientRect();pointer.set((e.clientX-rect.left)/rect.width*2-1,-((e.clientY-rect.top)/rect.height)*2+1);ray.setFromCamera(pointer,main.cam);const hits=ray.intersectObjects(main.layers.children,true).filter(h=>{let o=h.object;while(o){if(!o.visible)return false;o=o.parent}return true});let hit=hits.find(h=>h.object.userData.part);if(hit)setInfo(hit.object.userData.part);});
 changeTopic(new URLSearchParams(location.search).get('mode')==='braces'?'braces':'implant');
}
function updateMarkers(){
 if(!main)return;const data=main.data;
 for(const m of main.markers){let point;
  if(topic==='implant'&&data.parts[m.part]){point=m.point.clone();data.parts[m.part].localToWorld(point)}
  else if(topic==='braces'){if(m.part==='wire'){point=data.wire[5].position.clone();point.y-=.20}else{point=m.point.clone();data.parts[m.part].localToWorld(point)}}
  else if(topic==='crown'&&m.part==='crown'){point=m.point.clone();data.crown.localToWorld(point)}
  else point=m.point.clone();
  const p=point.project(main.cam);const x=(p.x*.5+.5)*main.host.clientWidth,y=(-p.y*.5+.5)*main.host.clientHeight;
  const hide=p.z>1||x<35||x>main.host.clientWidth-35||y<30||y>main.host.clientHeight-35||(topic==='tooth'&&!data.cut.visible&&(m.part==='dentin'||m.part==='pulp'))||(topic==='braces'&&!data.showHardware&&m.part!=='tooth');
  m.el.hidden=hide;if(!hide){m.el.style.left=x+'px';m.el.style.top=y+'px'}
 }
}
let previous=performance.now();
function frame(now){
 const dt=Math.min(.05,(now-previous)/1000);previous=now;
 if(main){if(playing&&now>=deadline){if(stage>=topics[topic].steps.length-1){playing=false;updatePlay()}else{setStage(stage+1);deadline=now+2200}}for(const [obj,y] of targetPositions){obj.position.y=reduced?y:THREE.MathUtils.lerp(obj.position.y,y,1-Math.exp(-dt*7))}if(topic==='braces')updateBraces(main.data,dt);main.controls.update();main.renderer.render(main.scene,main.cam);updateMarkers()}
 if(heroSys){if(!reduced&&!heroSys.renderer.isSoftware){const data=heroSys.data;data.parts.crown.position.y=2.36+.07*Math.sin(now/1250);data.parts.abutment.position.y=1.38+.04*Math.sin(now/1250+.5)}heroSys.controls.update();heroSys.renderer.render(heroSys.scene,heroSys.cam)}
 requestAnimationFrame(frame)
}
requestAnimationFrame(frame);
