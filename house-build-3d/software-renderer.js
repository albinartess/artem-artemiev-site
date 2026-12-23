import * as THREE from 'three';
// CPU projection of the same three-dimensional geometry for devices without WebGL.
export class SoftwareRenderer{
 constructor(){this.domElement=document.createElement('canvas');this.ctx=this.domElement.getContext('2d');if(!this.ctx)throw Error('Canvas2D unavailable');this.dpr=1;this.width=1;this.height=1;this.lastKey='';this.last=0;this.isSoftware=true;}
 setPixelRatio(d){this.dpr=Math.min(d,1.35)}
 setClearColor(){}
 setSize(w,h){this.width=w;this.height=h;this.domElement.width=Math.round(w*this.dpr);this.domElement.height=Math.round(h*this.dpr);this.lastKey=''}
 render(scene,camera){
  const now=performance.now();if(now-this.last<52)return;this.last=now;
  camera.updateMatrixWorld();scene.updateMatrixWorld(true);
  let key=camera.matrixWorld.elements.map(x=>x.toFixed(4)).join(',')+camera.projectionMatrix.elements.map(x=>x.toFixed(4)).join(',');
  scene.traverseVisible(o=>{if(o.isMesh)key+=o.uuid+o.matrixWorld.elements.map(v=>v.toFixed(3)).join(',')});if(key===this.lastKey)return;this.lastKey=key;
  const W=this.width,H=this.height,ctx=this.ctx;ctx.setTransform(this.dpr,0,0,this.dpr,0,0);ctx.clearRect(0,0,W,H);
  const vp=new THREE.Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse),v=new THREE.Vector3(),w=new THREE.Vector3(),tris=[];
  const light=new THREE.Vector3(-.25,.84,.59).normalize(),eye=new THREE.Vector3();camera.getWorldDirection(eye).negate();
  const halfVector=light.clone().add(eye).normalize(),mvp=new THREE.Matrix4(),A=new THREE.Vector3(),B=new THREE.Vector3(),C=new THREE.Vector3(),U=new THREE.Vector3(),V=new THREE.Vector3(),N=new THREE.Vector3();
  const project=(x,y,z)=>{v.set(x,y,z).applyMatrix4(vp);return[(v.x+1)*W/2,(1-v.y)*H/2]};
  const f=project(0,-.55,0),e=project(5.5,-.55,0);
  ctx.save();ctx.translate(f[0],f[1]);ctx.scale(1,.30);const r=Math.max(32,Math.abs(e[0]-f[0])*1.15);const grad=ctx.createRadialGradient(0,0,0,0,0,r);grad.addColorStop(0,'rgba(9,53,60,.25)');grad.addColorStop(1,'rgba(9,53,60,0)');ctx.fillStyle=grad;ctx.fillRect(-r,-r,r*2,r*2);ctx.restore();
  scene.traverseVisible(o=>{
   if(!o.isMesh||!o.geometry.attributes.position||o.material.map)return;
   const geom=o.geometry,pos=geom.attributes.position,nd=geom.index,mat=Array.isArray(o.material)?o.material[0]:o.material;
   if(!mat||!mat.color)return;const color=mat.color,metal=mat.metalness||0,rough=mat.roughness??.5,opacity=mat.opacity??1;
   mvp.multiplyMatrices(vp,o.matrixWorld);
   const coords=new Float32Array(pos.count*3),world=new Float32Array(pos.count*3),normals=new Float32Array(pos.count*3);const na=geom.attributes.normal,nmat=new THREE.Matrix3().getNormalMatrix(o.matrixWorld);
   for(let i=0;i<pos.count;i++){v.fromBufferAttribute(pos,i).applyMatrix4(mvp);coords[i*3]=(v.x+1)*W/2;coords[i*3+1]=(1-v.y)*H/2;coords[i*3+2]=v.z;w.fromBufferAttribute(pos,i).applyMatrix4(o.matrixWorld);world[i*3]=w.x;world[i*3+1]=w.y;world[i*3+2]=w.z;if(na){w.fromBufferAttribute(na,i).applyMatrix3(nmat).normalize();normals[i*3]=w.x;normals[i*3+1]=w.y;normals[i*3+2]=w.z}}
   const count=nd?nd.count:pos.count;
   for(let i=0;i<count;i+=3){const ia=(nd?nd.getX(i):i)*3,ib=(nd?nd.getX(i+1):i+1)*3,ic=(nd?nd.getX(i+2):i+2)*3;
    const ax=coords[ia],ay=coords[ia+1],bx=coords[ib],by=coords[ib+1],cx=coords[ic],cy=coords[ic+1];
    const backface=(bx-ax)*(cy-ay)-(by-ay)*(cx-ax)>=0;if(backface&&mat.side!==THREE.DoubleSide)continue;
    A.fromArray(world,ia);B.fromArray(world,ib);C.fromArray(world,ic);N.crossVectors(U.subVectors(B,A),V.subVectors(C,A)).normalize();if(na){const sn=V.set(normals[ia]+normals[ib]+normals[ic],normals[ia+1]+normals[ib+1]+normals[ic+1],normals[ia+2]+normals[ib+2]+normals[ic+2]).normalize();if(sn.dot(N)>.05)N.copy(sn)}if(backface)N.negate();
    const diffuse=Math.max(0,N.dot(light)), rim=Math.pow(1-Math.max(0,N.dot(eye)),2)*.08,spec=Math.pow(Math.max(0,N.dot(halfVector)),Math.max(3,24*(1-rough)))*(.12+metal*.33);
    const shade=(.48+diffuse*.57+rim)*(1-metal*.21);
    const r=THREE.MathUtils.clamp((color.r*shade+spec),0,1),g=THREE.MathUtils.clamp((color.g*shade+spec),0,1),b=THREE.MathUtils.clamp((color.b*shade+spec),0,1);
    const cv=v=>Math.round(255*(v<=.0031308?v*12.92:1.055*Math.pow(v,1/2.4)-.055));
    tris.push({ax,ay,bx,by,cx,cy,z:(coords[ia+2]+coords[ib+2]+coords[ic+2])/3,fill:'rgba('+cv(r)+','+cv(g)+','+cv(b)+','+opacity+')'});
   }
  });
  tris.sort((a,b)=>b.z-a.z);ctx.lineWidth=.5;
  for(const t of tris){ctx.fillStyle=t.fill;ctx.strokeStyle=t.fill;ctx.beginPath();ctx.moveTo(t.ax,t.ay);ctx.lineTo(t.bx,t.by);ctx.lineTo(t.cx,t.cy);ctx.closePath();ctx.fill();ctx.stroke()}
 }
}
