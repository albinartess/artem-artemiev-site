import * as THREE from 'three';
import {OrbitControls} from './vendor/controls/OrbitControls.js';
import {SoftwareRenderer} from './software-renderer.js';
const $=s=>document.querySelector(s), V=(x,y,z)=>new THREE.Vector3(x,y,z), PI=Math.PI, clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const mat=(color,roughness=.8,metalness=0)=>new THREE.MeshStandardMaterial({color,roughness,metalness});
const M={earth:mat(0x9b8060),grass:mat(0xa6b58c),gravel:mat(0xc9bdab),concrete:mat(0xb7b9b1),foundation:mat(0xaaa99e),insulation:mat(0xcfa26e),block:mat(0xe4ddca),joints:mat(0xc9c0ad),wood:mat(0xb78256),woodDark:mat(0x805536),ceiling:mat(0xf0e9d8),roof:mat(0x3c504c,.57),roofTrim:mat(0x263e34,.5),glass:mat(0x9fc3c0,.23,.15),window:mat(0x3e5e56,.6),white:mat(0xf3f2e7,.3),tile:mat(0x9cbbb2),floor:mat(0xcdad83),green:mat(0x718b60),greenLight:mat(0x96a96b),trunk:mat(0x86614a),cold:mat(0x358dc5,.42),hot:mat(0xd46e47,.43),sewer:mat(0x70564b),electric:mat(0xe0ad49),metal:mat(0x889a97,.45,.2),black:mat(0x34433d),cream:mat(0xf4ead5)};
Object.assign(M,{facade:mat(0x36413e),facadeTrim:mat(0x24322f),oak:mat(0xbb8857),fabric:mat(0xb7b9ac),fabricDark:mat(0x747e76),rug:mat(0xd0c3a9),warm:mat(0xe4b67e),stainless:mat(0xb7c1bd,.24,.55),showerGlass:new THREE.MeshStandardMaterial({color:0xb7d2ca,transparent:true,opacity:.26,roughness:.2,depthWrite:false})});
const scene=new THREE.Scene(), host=$('#viewer');let renderer;
try{const canvas=document.createElement('canvas'),gl=canvas.getContext('webgl2',{alpha:true,antialias:true,powerPreference:'high-performance'});renderer=gl?new THREE.WebGLRenderer({canvas,context:gl,alpha:true,antialias:true}):new SoftwareRenderer()}catch(e){renderer=new SoftwareRenderer()}
renderer.setPixelRatio(Math.min(window.devicePixelRatio,1.7));renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.25;renderer.setClearColor(0,0);host.prepend(renderer.domElement);
const camera=new THREE.PerspectiveCamera(36,1,.1,90);camera.position.set(13.6,11.3,15.8);
const orbit=new OrbitControls(camera,renderer.domElement);orbit.target.set(0,1.35,0);orbit.enableDamping=true;orbit.dampingFactor=.075;orbit.enablePan=false;orbit.autoRotateSpeed=.65;orbit.minDistance=10;orbit.maxDistance=43;orbit.maxPolarAngle=PI*.83;
scene.add(new THREE.HemisphereLight(0xfffcf0,0x596c51,2.1));const sun=new THREE.DirectionalLight(0xfff1d8,3.8);sun.position.set(7,13,9);scene.add(sun);const fill=new THREE.DirectionalLight(0xe6f8ff,1.35);fill.position.set(-7,6,-6);scene.add(fill);
function group(parent,name){const g=new THREE.Group();if(name)g.name=name;parent.add(g);return g}
function mesh(g,geometry,material,x,y,z,label){const o=new THREE.Mesh(geometry,material);o.position.set(x,y,z);o.userData.label=label||'';o.castShadow=true;o.receiveShadow=true;g.add(o);return o}
function box(g,w,h,d,x,y,z,m,label){const segments=n=>Math.min(26,Math.max(1,Math.ceil(n/.48)));return mesh(g,new THREE.BoxGeometry(w,h,d,segments(w),segments(h),segments(d)),m,x,y,z,label)}
function sphere(g,r,x,y,z,m,label){return mesh(g,new THREE.SphereGeometry(r,16,12),m,x,y,z,label)}
function cyl(g,r1,r2,h,x,y,z,m,label){return mesh(g,new THREE.CylinderGeometry(r1,r2,h,20),m,x,y,z,label)}
function rod(g,a,b,r,m,label,radial=10){let delta=b.clone().sub(a);if(delta.length()<.001)return;const o=mesh(g,new THREE.CylinderGeometry(r,r,delta.length()+.01,radial),m,0,0,0,label);o.position.copy(a).add(b).multiplyScalar(.5);o.quaternion.setFromUnitVectors(V(0,1,0),delta.normalize());return o}
function path(g,points,r,m,label){for(let i=1;i<points.length;i++){rod(g,V(...points[i-1]),V(...points[i]),r,m,label);if(i<points.length-1)sphere(g,r,...points[i],m,label)}}
function plank(g,a,b,w,d,m,label){const delta=b.clone().sub(a),o=box(g,w,delta.length(),d,0,0,0,m,label);o.position.copy(a).add(b).multiplyScalar(.5);o.quaternion.setFromUnitVectors(V(0,1,0),delta.normalize());return o}
const world=group(scene,'дом');
const land=group(world,'Участок'),foundation=group(world,'Фундамент'),walls=group(world,'Стены'),ceiling=group(world,'Перекрытие'),roof=group(world,'Кровля'),systems=group(world,'Сети'),finish=group(world,'Благоустройство');
const layers=[land,foundation,walls,ceiling,roof,systems,finish];
const front=group(walls,'Передняя стена'),right=group(walls,'Правая стена'),rear=group(walls,'Задняя стена'),left=group(walls,'Левая стена'),inside=group(walls,'Перегородки');
const roofFrame=group(roof,'Стропила'),roofSkin=group(roof,'Кровельное покрытие'),roofGables=group(roof,'Фронтоны');
const networks={water:group(systems,'Водоснабжение'),sewer:group(systems,'Канализация'),heat:group(systems,'Отопление'),electric:group(systems,'Электроснабжение')};
const furnishings=group(world,'Обстановка'),facades=[],masonry=[],jointLines=[];const hinges=[];
function moving(parent,kind,targetAngle,label){const g=group(parent,label);const h={g,kind,closed:0,open:targetAngle,target:0,label};g.userData.hinge=h;hinges.push(h);return g}
function openingFrame(g,w,h,depth,label){const f=.065;for(const yy of [-h/2+f/2,h/2-f/2])box(g,w,f,depth,0,yy,0,M.window,label);for(const xx of [-w/2+f/2,w/2-f/2])box(g,f,h,depth,xx,0,0,M.window,label)}
// Участок: изолированная демонстрационная площадка.
box(land,11.8,.58,9.7,0,-.63,0,M.earth,'Условный слой грунта');box(land,11.82,.095,9.72,0,-.29,0,M.grass,'Поверхность участка');box(land,8.6,.03,6.6,0,-.222,0,M.gravel,'Пятно застройки');
// Условное основание в несколько различимых слоёв.
box(foundation,8.5,.18,6.5,0,-.12,0,M.gravel,'Подготовка под основание');
box(foundation,8.35,.105,6.35,0,.022,0,M.insulation,'Условный разделительный слой');
box(foundation,8.25,.27,6.25,0,.215,0,M.concrete,'Монолитная фундаментная плита');
box(foundation,7.86,.13,5.86,0,.425,0,M.floor,'Пол по основанию');
for(const [x,z] of [[-4.1,-3.1],[-4.1,3.1],[4.1,-3.1],[4.1,3.1]])box(foundation,.20,.21,.20,x,.19,z,M.foundation,'Край плиты');
// Стены с геометрически сформированными проёмами.
const y0=.40,y1=3.0,th=.25;
function wall(axis,g,fixed,start,end,opens){const spans=[start,end,...opens.flatMap(o=>[o[0],o[1]])].sort((a,b)=>a-b);
 function solid(a,b,low,high){if(b-a<.025||high-low<.025)return;let mid=(a+b)/2,y=(low+high)/2;const o=axis==='x'?box(g,b-a,high-low,th,mid,y,fixed,M.block,'Наружная стена'):box(g,th,high-low,b-a,fixed,y,mid,M.block,'Наружная стена');masonry.push(o);
  // Тонкие горизонтальные ряды показывают характер кладки, а не задают размеры блоков.
  for(let yy=y0+.36;yy<high-.06;yy+=.36)if(yy>low+.06){if(axis==='x')jointLines.push(box(g,b-a,.017,th+.009,mid,yy,fixed,M.joints,'Условные швы кладки'));else jointLines.push(box(g,th+.009,.017,b-a,fixed,yy,mid,M.joints,'Условные швы кладки'))}
  const fg=group(g,'Облицовка фасада');facades.push(fg);const sign=Math.sign(fixed),accent=axis==='x'&&fixed>0&&Math.abs(mid)<1.32,Mface=accent?M.oak:M.facade,Mtrim=accent?M.woodDark:M.facadeTrim;
  const outer=fixed+sign*(th/2+.033);if(axis==='x')box(fg,b-a,high-low,.063,mid,y,outer,Mface,'Фасадная облицовка');else box(fg,.063,high-low,b-a,outer,y,mid,Mface,'Фасадная облицовка');
  for(let t=a+.14;t<b-.03;t+=.23){if(axis==='x')box(fg,.025,high-low,.014,t,y,outer+sign*.036,Mtrim,'Фасадная рейка');else box(fg,.014,high-low,.025,outer+sign*.036,y,t,Mtrim,'Фасадная рейка')}

 }
 for(let i=1;i<spans.length;i++){const a=spans[i-1],b=spans[i],mid=(a+b)/2,o=opens.find(o=>mid>o[0]&&mid<o[1]);if(o){solid(a,b,y0,o[2]);solid(a,b,o[3],y1)}else solid(a,b,y0,y1)}

 for(const o of opens){const [lo,hi,bot,top,type]=o;const w=hi-lo,h=top-bot,mid=(lo+hi)/2,y=(bot+top)/2,oG=group(g,type==='door'?'Входная дверь':'Окно');
  if(axis==='x'){oG.position.set(mid,y,fixed);oG.rotation.y=fixed>0?0:PI;}else{oG.position.set(fixed,y,mid);oG.rotation.y=fixed>0?PI/2:-PI/2;}
  openingFrame(oG,w,h,.28,type==='door'?'Дверная рама':'Оконная рама');
  if(type==='door'){
   const leaf=moving(oG,'door',-1.42,'Входная дверь'),lw=w-.14;leaf.position.set(-w/2+.071,0,.065);box(leaf,lw,h-.13,.12,lw/2,0,0,M.oak,'Дверное полотно');for(let x=.09;x<lw-.04;x+=.19)box(leaf,.018,h-.16,.015,x,0,.069,M.woodDark,'Рейки входной двери');box(leaf,.09,.43,.045,lw-.12,.04,.087,M.black,'Дверная ручка');box(leaf,.09,.43,.045,lw-.12,.04,-.087,M.black,'Дверная ручка');
  }else{
   const lw=w/2-.085,lh=h-.14;
   for(const side of [-1,1]){
    const leaf=moving(oG,'window',side*1.12,'Оконная створка');leaf.position.set(side*(w/2-.065),0,.085);
    const x=-side*lw/2,sg=group(leaf,'Створка');sg.position.x=x;
    const glass=box(sg,lw-.085,lh-.085,.045,0,0,0,M.glass,'Открывающаяся створка');openingFrame(sg,lw,lh,.09,'Рама створки');box(sg,.07,.07,.045,-side*(lw/2-.08),-.12,.065,M.metal,'Оконная ручка');
   }
   box(oG,w+.12,.06,.40,0,-h/2-.025,.02,M.cream,'Подоконник');
  }
 }

}
wall('x',front,3,-4,4,[[-3.4,-1.34,1.04,2.33,'window'],[-.61,.62,.40,2.44,'door'],[1.34,3.35,1.04,2.33,'window']]);
wall('x',rear,-3,-4,4,[[-3.42,-1.6,1.06,2.33,'window'],[1.6,3.42,1.06,2.33,'window']]);
wall('z',left,-4,-2.88,2.88,[[-1.28,.6,1.11,2.28,'window']]);
wall('z',right,4,-2.88,2.88,[[-1.75,-.10,1.1,2.27,'window']]);
function partitionX(x1,x2,z,y=.4,h=2.57){box(inside,x2-x1,h,.13,(x1+x2)/2,y+h/2,z,M.block,'Внутренняя перегородка')}
function partitionZ(z1,z2,x,y=.4,h=2.57){box(inside,.13,h,z2-z1,x,y+h/2,(z1+z2)/2,M.block,'Внутренняя перегородка')}
partitionX(-3.85,-1.0,0);partitionX(.3,1.15,0);partitionZ(-2.87,-1.62,1.15);partitionZ(-.62,2.87,1.15);partitionX(1.15,3.86,-.72);
function internalDoor(x,z,w,rot=0){const d=group(inside,'Межкомнатная дверь');d.position.set(x,1.45,z);d.rotation.y=rot;openingFrame(d,w,2.10,.14,'Дверная коробка');const l=moving(d,'door',-1.42,'Межкомнатная дверь');l.position.set(-w/2+.064,0,.04);box(l,w-.135,1.965,.065,(w-.135)/2,0,0,M.cream,'Межкомнатное полотно');box(l,.12,.038,.045,w-.24,.03,.045,M.metal,'Дверная ручка');box(l,.12,.038,.045,w-.24,.03,-.045,M.metal,'Дверная ручка');box(d,w,.48,.13,0,1.285,0,M.block,'Перемычка над дверью')}
internalDoor(-.35,0,1.30,0);internalDoor(1.15,-1.12,1.00,PI/2);

// Перекрытие: пояс и балки образуют отдельный интерактивный слой.
for(const z of [-3,3])box(ceiling,8.2,.19,.23,0,3.04,z,M.concrete,'Опорный пояс');
for(const x of [-4,4])box(ceiling,.23,.19,5.8,x,3.04,0,M.concrete,'Опорный пояс');
for(let x=-3.65;x<=3.7;x+=.71)box(ceiling,.13,.20,5.98,x,3.11,0,M.wood,'Условная балка перекрытия');
box(ceiling,7.98,.075,5.98,0,3.245,0,M.ceiling,'Плоскость потолка');
// Двускатная крыша. Несущая часть и покрытие — отдельные подгруппы.
const eaveY=3.25,ridge=4.83,edge=3.43,slope=Math.atan2(ridge-eaveY,edge),sl=Math.hypot(ridge-eaveY,edge);
for(let x=-4.15;x<4.2;x+=.69){for(const sign of [-1,1])plank(roofFrame,V(x,eaveY,sign*edge),V(x,ridge,0),.10,.14,M.wood,'Стропильная система');box(roofFrame,.10,.12,6.75,x,eaveY+.02,0,M.wood,'Балка стропильной рамы')}
box(roofFrame,8.85,.16,.15,0,ridge,0,M.woodDark,'Коньковый элемент');
function gable(x){let g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute([x,eaveY,-3,x,eaveY,3,x,ridge-.13,0],3));g.computeVertexNormals();let matG=M.block.clone();matG.side=THREE.DoubleSide;mesh(roofGables,g,matG,0,0,0,'Фронтон')}
gable(-4.01);gable(4.01);
for(const sign of [-1,1]){const panel=box(roofSkin,8.9,.13,sl+.13,0,(ridge+eaveY)/2+.06,sign*edge/2,M.roof,'Кровельное покрытие');panel.rotation.x=sign*slope;
  for(let x=-4.28;x<4.4;x+=.56){let seam=box(roofSkin,.023,.032,sl, x,(ridge+eaveY)/2+.145,sign*edge/2,M.roofTrim,'Кровельный фальц');seam.rotation.x=sign*slope}
  box(roofSkin,8.96,.14,.12,0,eaveY+.005,sign*(edge+.05),M.roofTrim,'Карнизная планка');
  const gutter=rod(roofSkin,V(-4.45,eaveY-.11,sign*(edge+.13)),V(4.45,eaveY-.11,sign*(edge+.13)),.078,M.roofTrim,'Водосточный жёлоб');
}
rod(roofSkin,V(-4.5,ridge+.13,0),V(4.5,ridge+.13,0),.095,M.roofTrim,'Конёк');
path(roofSkin,[[4.41,eaveY-.11,3.56],[4.18,eaveY-.38,3.18],[4.18,.38,3.18]],.064,M.roofTrim,'Водосток');
// Детализированный интерьер: кухня, гостиная, спальня, санузел.
function rounded(g,w,h,d,x,y,z,m,label,r=.06){const xx=-w/2,yy=-h/2,rr=Math.min(r,w/3,h/3,d/3),sh=new THREE.Shape();sh.moveTo(xx+rr,yy);sh.lineTo(xx+w-rr,yy);sh.quadraticCurveTo(xx+w,yy,xx+w,yy+rr);sh.lineTo(xx+w,yy+h-rr);sh.quadraticCurveTo(xx+w,yy+h,xx+w-rr,yy+h);sh.lineTo(xx+rr,yy+h);sh.quadraticCurveTo(xx,yy+h,xx,yy+h-rr);sh.lineTo(xx,yy+rr);sh.quadraticCurveTo(xx,yy,xx+rr,yy);const bt=Math.min(rr*.6,d*.2);const geo=new THREE.ExtrudeGeometry(sh,{depth:d-bt*2,bevelEnabled:true,bevelThickness:bt,bevelSize:bt,bevelSegments:2,curveSegments:5,steps:1});geo.translate(0,0,-(d-2*bt)/2);return mesh(g,geo,m,x,y,z,label)}
function faucet(g,x,y,z,rot=0){const fg=group(g,'Смеситель');fg.position.set(x,y,z);fg.rotation.y=rot;const curve=new THREE.CatmullRomCurve3([V(0,0,0),V(0,.15,0),V(0,.26,.04),V(0,.30,.15),V(0,.26,.24)]);mesh(fg,new THREE.TubeGeometry(curve,24,.025,8,false),M.stainless,0,0,0,'Смеситель');cyl(fg,.045,.045,.055,0,.026,0,M.stainless,'Смеситель')}
function ringY(g,r,t,x,y,z,m,label,scaleX=1,scaleZ=1){let o=mesh(g,new THREE.TorusGeometry(r,t,12,32),m,x,y,z,label);o.rotation.x=-PI/2;o.scale.set(scaleX,scaleZ,1);return o}
function cabinet(x,z,w,d,rot=0){const g=group(furnishings,'Кухонный гарнитур');g.position.set(x,0,z);g.rotation.y=rot;
 box(g,w,.73,d,0,.815,0,M.wood,'Кухонный шкаф');box(g,w+.045,.07,d+.045,0,1.215,0,M.cream,'Столешница');
 for(let pos=-w/2;pos<w/2-.05;pos+=w/2){const ww=w/2-.03;const l=moving(g,'cabinet',-1.20,'Дверца кухонного шкафа');l.position.set(pos+.012,.82,d/2+.028);box(l,ww,.66,.045,ww/2,0,0,M.oak,'Дверца шкафа');box(l,.09,.028,.05,ww-.08,.21,.04,M.black,'Мебельная ручка')}
 for(const xx of [-w/2+.10,w/2-.10])box(g,.07,.08,.07,xx,.43,d/2-.04,M.black,'Опора шкафа');return g;
}
cabinet(2.98,-2.53,1.72,.66);cabinet(3.55,-1.47,1.33,.65,-PI/2);
// Мойка: объёмный бортик, чаша и высокая изогнутая арматура.
rounded(furnishings,.69,.045,.49,2.52,1.27,-2.53,M.stainless,'Мойка');const sink=mesh(furnishings,new THREE.SphereGeometry(.31,24,16),M.black,2.52,1.265,-2.53,'Чаша мойки');sink.scale.set(1,.11,.62);ringY(furnishings,.30,.025,2.52,1.274,-2.53,M.stainless,'Бортик мойки',1,.67);faucet(furnishings,2.52,1.29,-2.75,0);
// Варочная поверхность: четыре конфорки, духовка и ручка.
box(furnishings,.57,.035,.53,3.54,1.27,-1.54,M.black,'Варочная поверхность');for(const dx of [-.135,.135])for(const dz of [-.135,.135])ringY(furnishings,.105,.012,3.54+dx,1.30,-1.54+dz,M.stainless,'Конфорка');
box(furnishings,.08,.48,.54,3.19,.88,-1.54,M.black,'Духовой шкаф');box(furnishings,.09,.28,.42,3.14,.90,-1.54,M.glass,'Стекло духовки');box(furnishings,.065,.037,.39,3.10,1.10,-1.54,M.stainless,'Ручка духовки');
rounded(furnishings,.68,1.72,.68,1.66,1.31,-1.34,M.white,'Холодильник');box(furnishings,.69,.018,.7,1.66,1.15,-1.34,M.black,'Разделение дверей холодильника');box(furnishings,.045,.34,.035,1.88,1.65,-.985,M.stainless,'Ручка холодильника');box(furnishings,.045,.21,.035,1.88,.95,-.985,M.stainless,'Ручка морозильной камеры');
box(furnishings,1.57,.54,.31,2.95,2.20,-2.75,M.oak,'Навесные шкафы');for(let x of [2.4,2.95,3.5])box(furnishings,.024,.44,.03,x,2.20,-2.58,M.woodDark,'Стыки фасада');
// Санузел. Плитка, тумба, умывальник, зеркало, унитаз и душевая кабина.
box(furnishings,2.63,.085,3.38,2.58,.536,1.11,M.tile,'Плитка санузла');for(let x=1.34;x<3.86;x+=.40)box(furnishings,.014,.006,3.31,x,.583,1.11,M.cream,'Шов плитки');for(let z=-.45;z<2.8;z+=.40)box(furnishings,2.63,.006,.014,2.58,.583,z,M.cream,'Шов плитки');
rounded(furnishings,.69,.53,.45,3.09,.79,.24,M.oak,'Тумба под раковиной');rounded(furnishings,.78,.13,.56,3.09,1.10,.24,M.white,'Раковина');const basin=mesh(furnishings,new THREE.SphereGeometry(.28,24,16),M.stainless,3.09,1.17,.23,'Чаша раковины');basin.scale.set(1,.10,.65);ringY(furnishings,.29,.027,3.09,1.17,.23,M.white,'Кромка раковины',1,.67);faucet(furnishings,3.09,1.21,.02);
rounded(furnishings,.07,.65,.56,3.72,1.80,.24,M.stainless,'Зеркало');box(furnishings,.10,.045,.58,3.67,2.17,.24,M.warm,'Подсветка зеркала');
rounded(furnishings,.44,.29,.50,2.02,.64,1.95,M.white,'Основание унитаза');const bowl=mesh(furnishings,new THREE.SphereGeometry(.32,24,18),M.white,2.02,.85,1.93,'Чаша унитаза');bowl.scale.set(.85,.55,1.10);const wcInner=mesh(furnishings,new THREE.SphereGeometry(.23,24,14),M.tile,2.02,.97,1.91,'Внутренняя чаша');wcInner.scale.set(.80,.12,1.05);ringY(furnishings,.25,.045,2.02,.975,1.91,M.white,'Сиденье унитаза',.86,1.12);rounded(furnishings,.52,.57,.22,2.02,1.02,2.32,M.white,'Смывной бачок');box(furnishings,.12,.028,.07,2.02,1.315,2.30,M.stainless,'Кнопка смыва');
// Душевой поддон, стекло и стойка, душевая дверь открывается.
rounded(furnishings,1.04,.16,1.05,3.28,.57,2.06,M.white,'Душевой поддон');ringY(furnishings,.055,.013,3.28,.67,2.06,M.stainless,'Трап душа');
for(let z of [1.55,2.56])box(furnishings,.035,1.95,.035,3.78,1.65,z,M.stainless,'Стойка душевой');
box(furnishings,.028,1.9,1.0,3.78,1.64,2.06,M.showerGlass,'Душевое стекло');
let showerDoor=moving(furnishings,'door',-1.2,'Дверь душевой');showerDoor.position.set(2.77,1.65,1.55);box(showerDoor,1.01,1.86,.023,.505,0,0,M.showerGlass,'Стеклянная душевая дверь');box(showerDoor,.028,1.90,.032,.02,0,0,M.stainless,'Профиль душевой двери');box(showerDoor,.028,1.90,.032,.99,0,0,M.stainless,'Профиль душевой двери');box(showerDoor,.035,.21,.045,.86,0,.042,M.stainless,'Ручка душевой двери');
path(furnishings,[[3.73,.98,2.43],[3.73,2.38,2.43],[3.47,2.38,2.43]],.024,M.stainless,'Душевая стойка');cyl(furnishings,.14,.15,.043,3.47,2.34,2.43,M.stainless,'Верхний душ');
// Спальня: кровать, мягкое изголовье, одеяло и две подушки, тумба с лампой.
rounded(furnishings,1.52,.35,2.06,-2.68,.69,-1.68,M.wood,'Кровать');rounded(furnishings,1.57,.83,.16,-2.68,.98,-2.66,M.fabricDark,'Изголовье кровати');rounded(furnishings,1.44,.22,1.94,-2.68,.99,-1.68,M.white,'Матрас');rounded(furnishings,1.46,.11,1.35,-2.68,1.15,-1.47,M.fabricDark,'Покрывало');for(let x of [-3.02,-2.35])rounded(furnishings,.59,.13,.43,x,1.17,-2.39,M.cream,'Подушка');box(furnishings,.12,.05,1.15,-2.09,1.23,-1.47,M.oak,'Декоративная полоса покрывала');
rounded(furnishings,.50,.52,.48,-1.52,.73,-2.58,M.oak,'Прикроватная тумба');box(furnishings,.34,.035,.04,-1.52,.82,-2.31,M.black,'Ручка тумбы');cyl(furnishings,.065,.085,.24,-1.52,1.10,-2.58,M.stainless,'Ножка светильника');cyl(furnishings,.13,.22,.21,-1.52,1.32,-2.58,M.warm,'Абажур');
box(furnishings,.63,1.96,1.11,-3.51,1.47,-.79,M.oak,'Шкаф спальни');for(const z of [-1.04,-.52]){let l=moving(furnishings,'cabinet',-1.05,'Дверца шкафа');l.position.set(-3.17,1.47,z-.24);l.rotation.y=-PI/2;l.userData.hinge.closed=-PI/2;l.userData.hinge.open=-PI/2-1.05;l.userData.hinge.target=-PI/2;box(l,.49,1.90,.045,.24,0,0,M.cream,'Дверца шкафа');box(l,.035,.30,.047,.43,0,.04,M.black,'Ручка шкафа')}
// Гостиная: диван с подушками, ковёр, столик, книги, телевизор и растение.
box(furnishings,2.28,.027,1.83,-2.37,.517,.88,M.rug,'Ковёр');rounded(furnishings,1.96,.28,.86,-2.35,.72,1.75,M.fabricDark,'Диван');rounded(furnishings,1.88,.43,.24,-2.35,.98,2.12,M.fabric,'Спинка дивана');for(const x of [-3.22,-1.48])rounded(furnishings,.22,.48,.88,x,.95,1.75,M.fabric,'Подлокотник');for(const x of [-2.8,-1.9]){rounded(furnishings,.81,.19,.61,x,.93,1.64,M.fabric,'Подушка сиденья');let k=rounded(furnishings,.38,.35,.15,x,1.23,1.98,M.warm,'Декоративная подушка');k.rotation.z=x<-2.3?.14:-.17}
rounded(furnishings,1.06,.08,.62,-2.31,.84,.60,M.oak,'Журнальный столик');for(const x of [-2.7,-1.92])for(const z of [.38,.82])box(furnishings,.065,.33,.065,x,.665,z,M.black,'Ножка столика');box(furnishings,.24,.055,.18,-2.46,.91,.60,M.fabricDark,'Книга');box(furnishings,.19,.04,.16,-2.43,.95,.60,M.cream,'Книга');
rounded(furnishings,1.55,.47,.29,-2.45,.75,.19,M.oak,'ТВ-тумба');box(furnishings,1.35,.75,.065,-2.45,1.39,.12,M.black,'Телевизор');box(furnishings,1.29,.69,.025,-2.45,1.39,.164,M.facade,'Экран телевизора');
cyl(furnishings,.23,.17,.34,-3.45,.67,2.46,M.cream,'Кашпо');for(const [dx,dz,hy] of [[-.12,.04,.42],[.12,.03,.55],[0,-.10,.67],[.06,.12,.34]]){rod(furnishings,V(-3.45,.82,2.46),V(-3.45+dx,1.0+hy,2.46+dz),.017,M.trunk,'Комнатное растение');const l=sphere(furnishings,.14,-3.45+dx,1.0+hy,2.46+dz,M.greenLight,'Лист растения');l.scale.set(.7,1.4,.55)}
// Обеденная группа.
rounded(furnishings,.97,.075,.76,.32,1.04,1.38,M.oak,'Обеденный стол');for(const x of [-.06,.70])for(const z of [1.10,1.67])box(furnishings,.045,.52,.045,x,.75,z,M.black,'Ножка стола');for(const z of [.71,2.05]){rounded(furnishings,.42,.12,.41,.32,.72,z,M.cream,'Стул');box(furnishings,.42,.45,.06,.32,.98,z+(z<1.38?-.18:.18),M.fabric,'Спинка стула');for(const x of [.16,.48])for(const zz of [z-.15,z+.15])box(furnishings,.035,.27,.035,x,.59,zz,M.black,'Ножка стула')}

// Сети рисуются разноцветными маршрутами, не трассировочными чертежами.
const n=networks;
path(n.water,[[4.75,.48,-2.2],[3.32,.48,-2.2],[3.32,.48,-2.5],[2.6,.48,-2.5],[2.6,1.17,-2.5]],.055,M.cold,'Холодное водоснабжение');
path(n.water,[[3.32,.48,-2.2],[3.32,.48,.28],[3.1,.48,.28],[3.1,.98,.28]],.055,M.cold,'Холодное водоснабжение');
path(n.water,[[3.32,.48,.28],[3.32,.48,1.85],[2.08,.48,1.85],[2.08,.92,1.85]],.055,M.cold,'Подвод воды');
path(n.water,[[3.8,.55,-1.7],[3.5,.55,-2.63],[2.77,.55,-2.63],[2.77,1.17,-2.63]],.055,M.hot,'Горячее водоснабжение');
path(n.water,[[3.8,.55,-1.7],[3.48,.55,.42],[3.25,.55,.42],[3.25,.98,.42]],.055,M.hot,'Горячее водоснабжение');
box(n.water,.30,.40,.25,3.8,1.13,-1.7,M.white,'Условный водонагреватель');
path(n.sewer,[[2.6,.98,-2.52],[2.6,.30,-2.52],[2.6,.30,-.45],[2.08,.30,-.45],[2.08,.30,1.95],[2.08,.68,1.95]],.093,M.sewer,'Отвод стоков');
path(n.sewer,[[3.1,.86,.24],[3.1,.30,.24],[2.08,.30,.24]],.075,M.sewer,'Отвод стоков');
path(n.sewer,[[2.08,.30,1.95],[2.08,.24,2.75],[4.80,.24,2.75]],.105,M.sewer,'Выпуск канализации');
for(const z of [-2.78,2.66]){box(n.heat,1.13,.53,.14,-2.2,.82,z,M.cream,'Отопительный прибор');for(let x=-2.7;x<-1.7;x+=.14)box(n.heat,.04,.48,.19,x,.82,z,M.metal,'Секция отопительного прибора')}
path(n.heat,[[3.7,.45,-2.74],[-2.2,.45,-2.74],[-2.2,.62,-2.74]],.063,M.hot,'Условный подающий трубопровод');
path(n.heat,[[-2.2,.45,-2.74],[-3.7,.45,-2.74],[-3.7,.45,2.65],[-2.2,.45,2.65],[-2.2,.62,2.65]],.063,M.hot,'Условный подающий трубопровод');
path(n.heat,[[-2.1,.39,2.6],[-3.6,.39,2.6],[-3.6,.39,-2.6],[3.7,.39,-2.6]],.052,M.cold,'Условный обратный трубопровод');
box(n.heat,.50,.66,.28,3.65,1.4,-2.7,M.white,'Условный источник тепла');
box(n.electric,.38,.46,.12,-.83,1.7,2.80,M.metal,'Распределительный щит');
path(n.electric,[[-.83,1.7,2.7],[-.83,2.68,2.7],[-3.65,2.68,2.7],[-3.65,2.68,-2.65],[-2.2,2.68,-2.65],[-2.2,2.68,-1.3]],.038,M.electric,'Электрическая трасса');
path(n.electric,[[-.83,2.68,2.7],[3.67,2.68,2.7],[3.67,2.68,-2.65],[2.4,2.68,-2.65],[2.4,2.68,-1.3]],.038,M.electric,'Электрическая трасса');
for(const [x,z] of [[-2.2,-1.3],[2.4,-1.3],[-1.6,1.3],[2.75,1.3]]){path(n.electric,[[x,2.68,z],[x,2.57,z]],.035,M.electric,'Точка освещения');cyl(n.electric,.15,.22,.07,x,2.54,z,M.cream,'Светильник')}
for(const [x,z] of [[-3.65,1.52],[3.65,-2.1],[-3.65,-1.44]]){const dir=x<0?-1:1;path(n.electric,[[x,2.68,z],[x,.76,z]],.035,M.electric,'Подвод к розетке');box(n.electric,.11,.13,.15,x-dir*.06,.76,z,M.cream,'Розетка')}
// Терраса и благоустройство появляются в финале.
box(finish,2.65,.21,1.42,0,.06,3.76,M.wood,'Крыльцо');for(let x=-1.24;x<1.32;x+=.13)box(finish,.014,.025,1.4,x,.178,3.76,M.woodDark,'Настил крыльца');
for(let z=4.48;z<4.85;z+=.23)box(finish,1.8,.06,.21,0,-.21,z,M.gravel,'Садовая дорожка');
for(let x of [-5.0,5.0])for(let z of [-3.6,3.6]){let h=(x<0?1.17:.96);cyl(finish,.08,.10,h,x,-.22+h/2,z,M.trunk,'Дерево');let crown=sphere(finish,.47,x,h-.14,z,M.green,'Дерево');crown.scale.set(.83,1.27,.83);let c=sphere(finish,.34,x+.18,h-.04,z-.12,M.greenLight,'Дерево');c.scale.y=1.25}
for(let x of [-2.8,-1.55,1.55,2.8]){let bush=sphere(finish,.24,x,-.03,3.75,M.greenLight,'Кустарник');bush.scale.y=.7}
const stages=[
 {name:'Участок',sub:'Подготовка территории',head:'С чего всё начинается',label:'ПОДГОТОВКА',text:'На схеме обозначена площадка и пятно застройки. В реальности сначала изучают участок, исходные данные и проект.'},
 {name:'Фундамент',sub:'Основание и плита',head:'Опора для всего дома',label:'ОСНОВАНИЕ',text:'Показаны условные слои подготовки и монолитная плита. Тип фундамента и его расчёт определяет проект.'},
 {name:'Стены',sub:'Кладка и проёмы',head:'Формируется объём',label:'СТЕНЫ',text:'Наружные стены, внутренние перегородки, оконные и дверные проёмы задают планировку дома.'},
 {name:'Перекрытие',sub:'Пояс и балки',head:'Связь конструкций',label:'ПЕРЕКРЫТИЕ',text:'Верхний пояс и условная система балок ограничивают внутреннее пространство. Конкретное решение выбирают при проектировании.'},
 {name:'Кровля',sub:'Каркас и покрытие',head:'Дом под крышей',label:'КРОВЛЯ',text:'Стропильный каркас, двускатное покрытие и водостоки показаны как отдельная часть конструкции.'},
 {name:'Инженерные сети',sub:'Водоснабжение, отопление, электрика',head:'Что находится внутри',label:'ИНЖЕНЕРИЯ',text:'Откройте дом в разрезе и выберите нужную систему. Трассы здесь условные: их реальная прокладка согласуется ещё на стадии проекта.'},
 {name:'Готовый дом',sub:'Собранная архитектура',head:'Архитектура и инженерия вместе',label:'ГОТОВЫЙ ДОМ',text:'Все элементы собраны в единую модель. Изучите дом снаружи, затем включите разрез или разберите конструкцию по слоям.'}
];
let stage=6,cut=false,explode=false,frameOnly=false,interiorMode=false,nightMode=false,playing=false,deadline=0,netActive={water:true,sewer:true,heat:true,electric:true},netMode=false;
let targets=layers.map(()=>0),prev=performance.now();const btns=[];
stages.forEach((s,i)=>{const b=document.createElement('button');b.type='button';b.className='phase';b.innerHTML='<span class="phase-number">'+String(i+1).padStart(2,'0')+'</span><span><strong>'+s.name+'</strong><small>'+s.sub+'</small></span><span class="phase-icon">+</span>';b.addEventListener('click',()=>{playing=false;updatePlay();setStage(i)});$('#phase-list').append(b);btns.push(b)});
function setStage(n,{instant=false,preserveView=false}={}){const prevStage=stage;stage=clamp(Number(n)||0,0,6);if(!preserveView){if(explode||interiorMode)resetCamera();cut=stage===5;explode=false;frameOnly=stage===4;interiorMode=false}
 layers.forEach((o,i)=>{const should=i<=stage;
  if(should&&!o.visible&&i>0&&!instant)o.position.y=.9;
  o.visible=should;targets[i]=explode?[0,.25,1.1,2.0,3.4,.75,0][i]:0;
  if(instant)o.position.y=targets[i];
 });
 // Any section view opens the front/right walls and reveals interior layout.
 front.visible=!cut;right.visible=!cut;rear.visible=true;left.visible=true;inside.visible=true;for(const f of facades)f.visible=stage===6&&!cut;for(const m of masonry)m.material=stage===6&&!cut?M.facade:M.block;for(const m of jointLines)m.visible=stage!==6||cut;
 ceiling.visible=stage>=3&&!cut;roof.visible=stage>=4&&!cut;roofFrame.visible=frameOnly||explode;roofSkin.visible=!frameOnly;roofSkin.position.y=explode?.65:0;roofGables.visible=true;finish.visible=stage===6&&!explode;
 systems.visible=(stage>=5)&&(cut||explode||stage===5)&&!interiorMode;
 for(const [k,g] of Object.entries(networks))g.visible=netActive[k];furnishings.visible=stage>=5&&(cut||explode||interiorMode||hinges.some(h=>h.target===h.open));
 btns.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===stage)));
 $('#scene-title').textContent=stages[stage].name;$('#scene-tag').textContent='ЭТАП '+String(stage+1).padStart(2,'0')+' / 07';$('#slider').value=stage;$('#stage-count').textContent=(stage+1)+' / 7';$('#phase-meter').style.width=((stage+1)/7*100)+'%';
 $('#detail-note').innerHTML='<span>'+stages[stage].label+'</span><h3>'+stages[stage].head+'</h3><p>'+stages[stage].text+'</p>';
 $('#interior').setAttribute('aria-pressed',String(interiorMode));$('#room-controls').hidden=!interiorMode;if(!interiorMode){orbit.minDistance=10;document.querySelectorAll('[data-room]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.room==='all')))}$('#cut').setAttribute('aria-pressed',String(cut));$('#explode').setAttribute('aria-pressed',String(explode));$('#frame').hidden=stage!==4;$('#frame').textContent=frameOnly?'Покрытие':'Каркас';$('#frame').setAttribute('aria-pressed',String(frameOnly));$('#callout').classList.remove('visible');
}
function updatePlay(){$('#play span').textContent=playing?'Пауза':'Смотреть сборку';$('#play svg').innerHTML=playing?'<path d="M8 5h3v14H8zm5 0h3v14h-3z" fill="currentColor"/>':'<path d="m9 6 10 6-10 6z" fill="currentColor"/>'}
$('#play').addEventListener('click',()=>{playing=!playing;if(playing){netMode=false;Object.keys(netActive).forEach(k=>netActive[k]=true);syncNet();setStage(0,{instant:true});deadline=performance.now()+1650}updatePlay()});
$('#slider').addEventListener('input',()=>{playing=false;updatePlay();setStage($('#slider').value)});
$('#cut').addEventListener('click',()=>{playing=false;updatePlay();if(interiorMode)resetCamera();interiorMode=false;cut=!cut;explode=false;if(cut&&stage<2)stage=2;setStage(stage,{preserveView:true})});
$('#frame').addEventListener('click',()=>{playing=false;updatePlay();frameOnly=!frameOnly;setStage(stage,{preserveView:true})});
$('#explode').addEventListener('click',()=>{playing=false;updatePlay();explode=!explode;cut=false;frameOnly=false;interiorMode=false;if(explode)stage=6;setStage(stage,{preserveView:true});if(explode){camera.position.set(16.6,13.3,18.3);orbit.target.set(0,3.55,0);orbit.update()}else resetCamera()});
function resetCamera(){orbit.minDistance=10;camera.position.set(13.6,11.3,15.8);orbit.target.set(0,1.35,0);orbit.update()}
$('#reset').addEventListener('click',()=>{orbit.autoRotate=false;$('#autospin').setAttribute('aria-pressed','false');resetCamera()});
$('#autospin').addEventListener('click',()=>{orbit.autoRotate=!orbit.autoRotate;$('#autospin').setAttribute('aria-pressed',String(orbit.autoRotate))});
function syncNet(){document.querySelectorAll('[data-net]').forEach(b=>b.setAttribute('aria-pressed',String(netActive[b.dataset.net])))}
document.querySelectorAll('[data-net]').forEach(b=>b.addEventListener('click',()=>{playing=false;updatePlay();let k=b.dataset.net;if(!netMode){for(let key in netActive)netActive[key]=key===k;netMode=true}else{netActive[k]=!netActive[k];if(!Object.values(netActive).some(Boolean))netActive[k]=true}syncNet();if(interiorMode)resetCamera();cut=true;explode=false;interiorMode=false;setStage(5,{preserveView:true});$('#model').scrollIntoView({behavior:reduced?'instant':'smooth',block:'start'})}));
function syncHinges(){for(const [kind,id] of [['door','#doors'],['window','#windows']]){const group=hinges.filter(h=>h.kind===kind);$(id).setAttribute('aria-pressed',String(group.some(h=>h.target===h.open)));}}
function enableFurnishedView(){if(stage<5){cut=false;explode=false;frameOnly=false;interiorMode=false;setStage(6,{preserveView:true})}furnishings.visible=true;}
function toggleHinge(h){if(!h)return;h.target=h.target===h.open?h.closed:h.open;enableFurnishedView();syncHinges();$('#callout').textContent=h.label+(h.target===h.open?' · открыто':' · закрыто');$('#callout').classList.add('visible')}
function toggleKind(kind){playing=false;updatePlay();enableFurnishedView();const group=hinges.filter(h=>h.kind===kind);const opening=!group.some(h=>h.target===h.open);for(const h of group)h.target=opening?h.open:h.closed;syncHinges();$('#callout').textContent=kind==='door'?(opening?'Двери открыты':'Двери закрыты'):(opening?'Окна открыты':'Окна закрыты');$('#callout').classList.add('visible')}
$('#doors').addEventListener('click',()=>toggleKind('door'));$('#windows').addEventListener('click',()=>toggleKind('window'));
function setInterior(force){playing=false;updatePlay();const open=force??!interiorMode;interiorMode=open;cut=open;explode=false;frameOnly=false;setStage(6,{preserveView:true});if(open){focusRoom('all');$('#callout').textContent='Интерьер · нажимайте на мебель и сантехнику';$('#callout').classList.add('visible')}else resetCamera()}
const roomViews={all:[0,.9,0,12.6,13.3,14.4],living:[-2.25,.84,1.27,2.1,5.9,5.3],kitchen:[2.9,1.1,-1.85,7.2,5.0,2.2],bath:[2.75,.95,1.25,6.7,5.7,5.3],bed:[-2.5,.9,-1.5,1.1,5.8,2.8]};
function focusRoom(k){if(!interiorMode)setInterior(true);const v=roomViews[k];if(!v)return;orbit.minDistance=4;orbit.target.set(v[0],v[1],v[2]);camera.position.set(v[3],v[4],v[5]);orbit.update();document.querySelectorAll('[data-room]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.room===k)));if(k!=='all')$('#model').scrollIntoView({behavior:reduced?'instant':'smooth',block:'start'});}
document.querySelectorAll('[data-room]').forEach(b=>b.addEventListener('click',()=>focusRoom(b.dataset.room)));
$('#interior').addEventListener('click',()=>setInterior());document.querySelector('[data-hero-mode="interior"]').addEventListener('click',()=>setInterior(true));
$('#night').addEventListener('click',()=>{nightMode=!nightMode;$('#night').setAttribute('aria-pressed',String(nightMode));host.classList.toggle('night',nightMode);M.glass.color.set(nightMode?0xf8c17b:0x9fc3c0);M.glass.emissive.set(nightMode?0x9c5e1e:0x000000);M.glass.emissiveIntensity=nightMode?.32:0;M.facade.color.set(nightMode?0x263336:0x36413e);M.grass.color.set(nightMode?0x637563:0xa6b58c);sun.intensity=nightMode?.85:3.8;fill.intensity=nightMode?.9:1.35;renderer.lastKey='';});
syncHinges();
let pointerDown;const ray=new THREE.Raycaster(),p2=new THREE.Vector2();
renderer.domElement.addEventListener('pointerdown',e=>pointerDown=[e.clientX,e.clientY]);renderer.domElement.addEventListener('pointerup',e=>{if(!pointerDown||Math.hypot(e.clientX-pointerDown[0],e.clientY-pointerDown[1])>5)return;const rect=renderer.domElement.getBoundingClientRect();p2.set((e.clientX-rect.left)/rect.width*2-1,-((e.clientY-rect.top)/rect.height)*2+1);ray.setFromCamera(p2,camera);const hits=ray.intersectObjects(world.children,true).filter(h=>{let o=h.object;while(o){if(!o.visible)return false;o=o.parent}return true});const first=hits.find(x=>x.object.userData.label);if(first){let o=first.object;while(o&&!o.userData.hinge)o=o.parent;if(o&&o.userData.hinge){toggleHinge(o.userData.hinge)}else{$('#callout').textContent=first.object.userData.label;$('#callout').classList.add('visible')}}});
function resize(){const w=Math.max(1,host.clientWidth),h=Math.max(1,host.clientHeight);renderer.setSize(w,h,false);camera.aspect=w/h;camera.zoom=w<470?.83:1;camera.updateProjectionMatrix()}
new ResizeObserver(resize).observe(host);resize();setStage(6,{instant:true});$('#fallback').style.display='none';
function animate(now){const dt=Math.min(.05,(now-prev)/1000);prev=now;if(playing&&stage===4&&frameOnly&&deadline-now<800){frameOnly=false;setStage(stage,{preserveView:true})}if(playing&&now>=deadline){if(stage===6){playing=false;updatePlay()}else{setStage(stage+1);deadline=now+1650}}
 for(let i=0;i<layers.length;i++){if(layers[i].visible){let v=layers[i].position.y;layers[i].position.y=reduced?targets[i]:THREE.MathUtils.lerp(v,targets[i],1-Math.exp(-dt*5.6));if(Math.abs(layers[i].position.y-targets[i])<.001)layers[i].position.y=targets[i]}}
 for(const h of hinges){let r=h.g.rotation.y;h.g.rotation.y=reduced?h.target:THREE.MathUtils.lerp(r,h.target,1-Math.exp(-dt*5.7));if(Math.abs(h.g.rotation.y-h.target)<.001)h.g.rotation.y=h.target}orbit.update();renderer.render(scene,camera);requestAnimationFrame(animate)}
requestAnimationFrame(animate);
