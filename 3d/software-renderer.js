import * as THREE from 'three';
// Canvas2D fallback: draws the very same GLB mesh, with orthographic projection and depth sorting.
export class SoftwareRenderer{
 constructor(){this.domElement=document.createElement('canvas');this.ctx=this.domElement.getContext('2d');if(!this.ctx)throw Error('Canvas2D unavailable');this.dpr=1;this.width=1;this.height=1;this.lastKey='';this.frames=0;}
 setPixelRatio(d){this.dpr=Math.min(d,1.5);}
 setSize(w,h){this.width=w;this.height=h;this.domElement.width=Math.round(w*this.dpr);this.domElement.height=Math.round(h*this.dpr);this.lastKey='';}
 setAnimationLoop(fn){const loop=()=>{requestAnimationFrame(loop);fn();};requestAnimationFrame(loop);}
 render(scene,camera){
  const key=camera.matrixWorld.elements.map(x=>x.toFixed(5)).join(',')+camera.projectionMatrix.elements.map(x=>x.toFixed(4)).join(',')+scene.children.map(x=>x.uuid).join(',')+scene.children.map(x=>x.children.map(y=>[y.position.x,y.position.y,y.position.z].map(v=>v.toFixed(4)).join('/')+'/'+y.visible).join(',')).join('')+this.revision;
  if(key===this.lastKey)return;this.lastKey=key;
  camera.updateMatrixWorld();scene.updateMatrixWorld(true);
  const W=this.width,H=this.height,ctx=this.ctx;ctx.setTransform(this.dpr,0,0,this.dpr,0,0);ctx.clearRect(0,0,W,H);
  const vp=new THREE.Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse),v=new THREE.Vector3(),w=new THREE.Vector3();
  // Floor grid.
  ctx.strokeStyle='rgba(113,169,193,.16)';ctx.lineWidth=.6;ctx.beginPath();
  const project=(x,y,z)=>{v.set(x,y,z).applyMatrix4(vp);return[(v.x+1)*W/2,(1-v.y)*H/2];};
  for(let i=-16;i<=16;i++){const t=i*.2;let a=project(-3.2,this.floor??-.23,t),b=project(3.2,this.floor??-.23,t);ctx.moveTo(...a);ctx.lineTo(...b);a=project(t,this.floor??-.23,-3.2);b=project(t,this.floor??-.23,3.2);ctx.moveTo(...a);ctx.lineTo(...b);}
  ctx.stroke();const tris=[],light=new THREE.Vector3(-.25,.85,.58).normalize(),eye=new THREE.Vector3();camera.getWorldDirection(eye).negate();
  const mvp=new THREE.Matrix4();const worldM=new THREE.Matrix4();const A=new THREE.Vector3(),B=new THREE.Vector3(),C=new THREE.Vector3(),U=new THREE.Vector3(),V=new THREE.Vector3(),N=new THREE.Vector3();
  scene.traverseVisible(mesh=>{
   if(!mesh.isMesh||!mesh.geometry.attributes.position)return;
   const geom=mesh.geometry, pos=geom.attributes.position, nd=geom.index, mat=Array.isArray(mesh.material)?mesh.material[0]:mesh.material;
   if(!mat||!mat.color)return;const color=mat.color.clone();if(mat.emissiveIntensity)color.lerp(new THREE.Color(0x55f2d0),.55);
   worldM.copy(mesh.matrixWorld);mvp.multiplyMatrices(vp,worldM);
   const coords=new Float32Array(pos.count*3),world=new Float32Array(pos.count*3);
   for(let i=0;i<pos.count;i++){v.fromBufferAttribute(pos,i).applyMatrix4(mvp);coords[i*3]=(v.x+1)*W/2;coords[i*3+1]=(1-v.y)*H/2;coords[i*3+2]=v.z;w.fromBufferAttribute(pos,i).applyMatrix4(worldM);world[i*3]=w.x;world[i*3+1]=w.y;world[i*3+2]=w.z;}
   const count=nd?nd.count:pos.count;
   for(let i=0;i<count;i+=3){const ia=(nd?nd.getX(i):i)*3,ib=(nd?nd.getX(i+1):i+1)*3,ic=(nd?nd.getX(i+2):i+2)*3;
   const ax=coords[ia],ay=coords[ia+1],bx=coords[ib],by=coords[ib+1],cx=coords[ic],cy=coords[ic+1];
   // Cull faces pointing away from camera.
   if((bx-ax)*(cy-ay)-(by-ay)*(cx-ax)>=0)continue;
   A.fromArray(world,ia);B.fromArray(world,ib);C.fromArray(world,ic);N.crossVectors(U.subVectors(B,A),V.subVectors(C,A)).normalize();
   let shade=.42+.68*Math.max(0,N.dot(light))+.14*Math.max(0,N.dot(eye));
   const col=color.clone().multiplyScalar(shade).convertLinearToSRGB();const rgb=[col.r,col.g,col.b].map(x=>Math.max(0,Math.min(255,Math.round(255*x))));tris.push({ax,ay,bx,by,cx,cy,z:(coords[ia+2]+coords[ib+2]+coords[ic+2])/3,fill:'rgb('+rgb.join(',')+')'});
   }
  });
  tris.sort((a,b)=>b.z-a.z);
  ctx.lineWidth=.45;for(const t of tris){ctx.fillStyle=t.fill;ctx.strokeStyle=t.fill;ctx.beginPath();ctx.moveTo(t.ax,t.ay);ctx.lineTo(t.bx,t.by);ctx.lineTo(t.cx,t.cy);ctx.closePath();ctx.fill();ctx.stroke();}
 }
}
