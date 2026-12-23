import * as THREE from 'three';
import {OrbitControls} from './vendor/controls/OrbitControls.js';
import {SoftwareRenderer} from './software-renderer.js';
import {GLTFLoader} from './vendor/loaders/GLTFLoader.js';
const items=[
 {id:'01_inlet',name:'Входной патрубок',short:'ВХОД',desc:'Подводит воду к узлу. Присоединительные размеры и тип трубы определяются проектом.',meta:'Условный наружный Ø90 мм',n:1},
 {id:'02_valve',name:'Входная задвижка',short:'ЗАДВИЖКА',desc:'Позволяет отключить водомерный узел со стороны ввода для обслуживания.',meta:'Условный DN80 · фланцевое соединение',n:2},
 {id:'03_filter',name:'Косой фильтр',short:'ФИЛЬТР',desc:'Задерживает механические примеси перед счётчиком. Съёмная крышка позволяет обслуживать фильтрующий элемент.',meta:'Условный DN80 · корпус с отводом',n:3},
 {id:'04_meter',name:'Водомер',short:'СЧЁТЧИК',desc:'Учитывает объём воды, прошедшей через трубопровод. Тип счётчика и прямые участки выбираются по данным изготовителя.',meta:'Условный DN80 · циферблат',n:4},
 {id:'05_check',name:'Обратный клапан',short:'КЛАПАН',desc:'Предотвращает обратное течение воды. Конструкция внутренних деталей в модели условна.',meta:'Условный DN80 · фланцевое соединение',n:5},
 {id:'06_valve',name:'Выходная задвижка',short:'ЗАДВИЖКА',desc:'Позволяет изолировать узел со стороны внутренней сети для обслуживания.',meta:'Условный DN80 · фланцевое соединение',n:6},
 {id:'07_outlet',name:'Выходной патрубок',short:'ВЫХОД',desc:'Соединяет узел с дальнейшей сетью. Длина и положение уточняются при проектировании.',meta:'Условный наружный Ø90 мм',n:7},
 {id:'08_fasteners',name:'Фланцевый крепёж',short:'КРЕПЁЖ',desc:'Условные болты и гайки связывают пары фланцев. Типоразмер, прочность, затяжку и прокладки выбирают по проекту.',meta:'6 соединений · по 8 болтов',n:8}
];
const $=id=>document.getElementById(id);
let selected=null, groups=new Map(), ready=false, exploded=false, labelOn=true, spinning=false, view='iso', renderer, scene,camera, controls;
const partRoot=$('parts'), hotRoot=$('hotspots'), stage=$('stage'), reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
let model=null, bounds=null, size=null, radius=1.1, width=1,height=1;
function select(id){
 selected=id;
 for(const el of partRoot.children){let active=el.dataset.id===id;el.classList.toggle('active',active);el.setAttribute('aria-pressed',String(active));}
 for(const el of hotRoot.children){el.classList.toggle('active',el.dataset.id===id);}
 const item=items.find(a=>a.id===id);
 $('detailnum').textContent=item?String(item.n).padStart(2,'0')+' / '+item.short:'ОБЗОР / СИСТЕМА';
 $('detailtitle').textContent=item?item.name:'Водомерный узел';
 $('detaildesc').textContent=item?item.desc:'Выберите один из элементов в списке или нажмите на модель.';
 $('detailmeta').textContent=item?item.meta:'Учебный пример · не для монтажа';
 if(renderer instanceof SoftwareRenderer)renderer.revision=(renderer.revision||0)+1;
 for(const [key,g] of groups){g.traverse(obj=>{if(obj.isMesh){for(const m of (Array.isArray(obj.material)?obj.material:[obj.material])){if(m.emissive){m.emissive.setHex(key===id?0x1b8c81:0x000000);m.emissiveIntensity=key===id?.55:0;}}}});}
}
for(const a of items){
 const b=document.createElement('button');b.type='button';b.className='part';b.dataset.id=a.id;b.innerHTML='<span class="index">'+String(a.n).padStart(2,'0')+'</span><span>'+a.name+'</span><span class="itemdot"></span>';b.addEventListener('click',()=>select(selected===a.id?null:a.id));partRoot.append(b);
 if(a.n<8){const h=document.createElement('button');h.className='hot';h.dataset.id=a.id;h.textContent=a.n;h.title=a.name;h.setAttribute('aria-label',a.name);h.addEventListener('click',()=>select(selected===a.id?null:a.id));hotRoot.append(h);}
}
$('clear').onclick=()=>select(null);select(null);
function fallback(e){console.error(e);$('loading').hidden=true;$('fallback').hidden=false;hotRoot.hidden=true;for(const b of document.querySelectorAll('.view-controls button,.toggle button'))b.disabled=true;}
function fit(){
 if(!camera)return;
 width=stage.clientWidth;height=stage.clientHeight;const asp=width/height;
 const horiz=exploded?3.15:2.28;
 const vert=Math.max(horiz/asp,0.95);
 camera.left=-vert*asp/2;camera.right=vert*asp/2;camera.top=vert/2;camera.bottom=-vert/2;camera.updateProjectionMatrix();renderer.setSize(width,height);
}
function setView(v,resetZoom=false){
 if(!ready)return;view=v;
 const dir=v==='front'?new THREE.Vector3(0,0.05,3):v==='top'?new THREE.Vector3(0,3,0.001):new THREE.Vector3(1.0,1.34,2.4);
 controls.target.set(0,.00,0);camera.position.copy(dir.normalize().multiplyScalar(5));if(resetZoom){camera.zoom=1;camera.updateProjectionMatrix();}controls.update();
 for(const x of ['iso','top','front'])$(x).classList.toggle('selected',x===v);
}
function setExplosion(flag){if(!ready)return;exploded=flag;$('assemble').classList.toggle('selected',!flag);$('explode').classList.toggle('selected',flag);groups.get('08_fasteners').visible=!flag; if(flag&&selected==='08_fasteners')select(null);fit();}
function toggleSpin(flag){spinning=flag;if(controls)controls.autoRotate=flag;$('spin').setAttribute('aria-pressed',String(flag));}
$('assemble').onclick=()=>setExplosion(false);$('explode').onclick=()=>setExplosion(true);
$('reset').onclick=()=>{setExplosion(false);toggleSpin(false);setView('iso',true);select(null)};
$('front').onclick=()=>setView('front',true);$('top').onclick=()=>setView('top',true);$('iso').onclick=()=>setView('iso',true);$('spin').onclick=()=>toggleSpin(!spinning);
$('labels').onclick=()=>{labelOn=!labelOn;$('labels').setAttribute('aria-pressed',String(labelOn));hotRoot.hidden=!labelOn;};
try{
 const test=document.createElement('canvas');const gl=test.getContext('webgl2');
 if(gl){renderer=new THREE.WebGLRenderer({antialias:true,alpha:true,canvas:test,context:gl});}else{renderer=new SoftwareRenderer();}renderer.setPixelRatio(Math.min(window.devicePixelRatio,2));renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.25;
 $('canvas-host').append(renderer.domElement);
 scene=new THREE.Scene();
 camera=new THREE.OrthographicCamera(-1,1,1,-1,.05,30);camera.position.set(1,1.34,2.4);
 controls=new OrbitControls(camera,renderer.domElement);controls.enableDamping=!reduced;controls.dampingFactor=.075;controls.minZoom=.65;controls.maxZoom=3.5;controls.enablePan=true;controls.autoRotateSpeed=.65;controls.maxPolarAngle=Math.PI*.92;controls.minPolarAngle=.01;
 scene.add(new THREE.HemisphereLight(0xcde6ff,0x405365,3.8));
 let key=new THREE.DirectionalLight(0xfaf4e9,3.4);key.position.set(-2,4,3);scene.add(key);
 let rim=new THREE.DirectionalLight(0x64cbe4,1.8);rim.position.set(2,2,-3);scene.add(rim);
 let fill=new THREE.DirectionalLight(0xffffff,.8);fill.position.set(-3,.5,-2);scene.add(fill);
 const grid=new THREE.GridHelper(8,40,0x436278,0x233d50);grid.position.y=-.23;grid.material.transparent=true;grid.material.opacity=.32;scene.add(grid);
 const loader=new GLTFLoader();
 loader.load('./water-meter.glb',gltf=>{
  model=gltf.scene;bounds=new THREE.Box3().setFromObject(model);size=bounds.getSize(new THREE.Vector3());const center=bounds.getCenter(new THREE.Vector3());model.position.sub(center);scene.add(model);scene.updateMatrixWorld(true);
  for(const a of items){const g=model.getObjectByName(a.id);if(!g)throw new Error('Missing group '+a.id);groups.set(a.id,g);g.userData.original=g.position.clone();g.traverse(o=>{if(o.isMesh){o.userData.partId=a.id;o.material=Array.isArray(o.material)?o.material.map(m=>m.clone()):o.material.clone();}});g.userData.labelCenter=g.worldToLocal(new THREE.Box3().setFromObject(g).getCenter(new THREE.Vector3()));g.userData.labelCenter.y+=a.n===2||a.n===6?.15:.12;}
  ready=true;$('loading').hidden=true;fit();setView('iso',true);select(null);
 },undefined,fallback);
 const ray=new THREE.Raycaster(),p=new THREE.Vector2();let down=null;
 renderer.domElement.addEventListener('pointerdown',e=>{down=[e.clientX,e.clientY]});
 renderer.domElement.addEventListener('pointerup',e=>{if(!ready||!down||Math.hypot(e.clientX-down[0],e.clientY-down[1])>5)return;const rect=renderer.domElement.getBoundingClientRect();p.set((e.clientX-rect.left)/rect.width*2-1,-((e.clientY-rect.top)/rect.height)*2+1);ray.setFromCamera(p,camera);const hit=ray.intersectObject(model,true).find(h=>h.object.userData.partId&&groups.get(h.object.userData.partId).visible);select(hit?(selected===hit.object.userData.partId?null:hit.object.userData.partId):null)});
 new ResizeObserver(fit).observe(stage);fit();
 const world=new THREE.Vector3();
 renderer.setAnimationLoop(()=>{
  if(ready){for(const a of items){const g=groups.get(a.id);if(!g||a.n===8)continue;const target=g.userData.original.x+(exploded?(a.n-4)*.105:0);g.position.x= reduced?target:THREE.MathUtils.lerp(g.position.x,target,.11);}
  controls.update();scene.updateMatrixWorld(true);
  if(labelOn)for(const el of hotRoot.children){const g=groups.get(el.dataset.id);if(!g)continue;world.copy(g.userData.labelCenter);g.localToWorld(world);world.project(camera);el.style.left=((world.x+1)*width/2)+'px';el.style.top=((1-world.y)*height/2)+'px';el.hidden=world.x<-1||world.x>1||world.y<-1||world.y>1||world.z<-1||world.z>1;}}
  renderer.render(scene,camera);
 });
}catch(e){fallback(e);}
