import * as T from 'three';
// Software rendering of actual skinned meshes; used only without WebGL.
export class CPU {
 constructor(){this.domElement=document.createElement('canvas');this.ctx=this.domElement.getContext('2d');this.isCPU=true;this.last=0;this.lastKey='';}
 setPixelRatio(){ } setSize(w,h){this.w=w;this.h=h;this.domElement.width=w;this.domElement.height=h;this.lastKey=''} render(scene,cam){
 const now=performance.now();if(now-this.last<120)return;this.last=now;scene.updateMatrixWorld(true);cam.updateMatrixWorld();let key=cam.matrixWorld.elements.map(x=>x.toFixed(3)).join(',')+this.revision;scene.traverseVisible(o=>{if(o.isBone)key+=o.quaternion.toArray().map(x=>x.toFixed(2)).join(',')+o.position.toArray().map(x=>x.toFixed(2)).join(',');if(o.isMesh)key+=o.position.toArray()});if(key===this.lastKey)return;this.lastKey=key;
 const W=this.w,H=this.h,ctx=this.ctx;ctx.clearRect(0,0,W,H);const vp=new T.Matrix4().multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse),v=new T.Vector3(),world=new T.Vector3(),mvp=new T.Matrix4(),A=new T.Vector3(),B=new T.Vector3(),C=new T.Vector3(),N=new T.Vector3(),U=new T.Vector3(),V=new T.Vector3(),eye=new T.Vector3();cam.getWorldDirection(eye).negate();let light=eye.clone().add(new T.Vector3(-.4,.8,0)).normalize(),tri=[];
 scene.traverseVisible(o=>{if(!o.isMesh||!o.geometry.attributes.position||o.userData.skipCPU)return;const g=o.geometry,p=g.attributes.position,uv=g.attributes.uv,fib=g.attributes.muscleFiber,idx=g.index,mat=o.material;if(!mat||!mat.color||Array.isArray(mat))return; mvp.multiplyMatrices(vp,o.matrixWorld);
 const pts=new Float32Array(p.count*3),ws=new Float32Array(p.count*3);for(let i=0;i<p.count;i++){if(o.isSkinnedMesh)o.getVertexPosition(i,v);else v.fromBufferAttribute(p,i);world.copy(v).applyMatrix4(o.matrixWorld);ws.set(world.toArray(),i*3);v.applyMatrix4(mvp);pts.set([(v.x+1)*W/2,(1-v.y)*H/2,v.z],i*3);}
 const count=idx?idx.count:p.count;for(let i=0;i<count;i+=3){const ia=idx?idx.getX(i):i,ib=idx?idx.getX(i+1):i+1,ic=idx?idx.getX(i+2):i+2,a=ia*3,b=ib*3,c=ic*3;
 const ax=pts[a],ay=pts[a+1],bx=pts[b],by=pts[b+1],cx=pts[c],cy=pts[c+1];if((bx-ax)*(cy-ay)-(by-ay)*(cx-ax)>=0)continue;if(Math.max(ax,bx,cx)<0||Math.min(ax,bx,cx)>W||Math.max(ay,by,cy)<0||Math.min(ay,by,cy)>H)continue;
 let col,shade=1;if(o.isSkinnedMesh&&uv&&this.colorCell){let cell=Math.min(511,Math.floor(uv.getX(ia)*512));col=this.colorCell(cell);if(col[3]===0)continue;shade=.5+.5*(uv.getY(ia)+uv.getY(ib)+uv.getY(ic))/3;}else col=[mat.color.r*255,mat.color.g*255,mat.color.b*255,255];
 A.fromArray(ws,a);B.fromArray(ws,b);C.fromArray(ws,c);N.crossVectors(U.subVectors(B,A),V.subVectors(C,A)).normalize();const d=.66+.38*Math.max(0,N.dot(light));const rgb=col.slice(0,3).map(x=>Math.max(0,Math.min(255,Math.round(x*d*shade))));let lines=null;
 if(fib&&fib.getW(ia)>.5&&Math.abs((bx-ax)*(cy-ay)-(by-ay)*(cx-ax))>4){
   let u=[fib.getX(ia),fib.getX(ib),fib.getX(ic)],v=[fib.getY(ia),fib.getY(ib),fib.getY(ic)];
   const range=q=>Math.max(...q)-Math.min(...q);
   let q=(range(u)>range(v)?u:v).map(z=>z*138),mi=Math.ceil(Math.min(...q)),ma=Math.floor(Math.max(...q));
   if(ma-mi<7){let pts2=[[ax,ay],[bx,by],[cx,cy]];lines=[];
     for(let k=mi;k<=ma;k++){let xs=[];for(let e=0;e<3;e++){let j=(e+1)%3;if((q[e]<=k&&q[j]>k)||(q[j]<=k&&q[e]>k)){let t=(k-q[e])/(q[j]-q[e]);xs.push([pts2[e][0]+t*(pts2[j][0]-pts2[e][0]),pts2[e][1]+t*(pts2[j][1]-pts2[e][1])]);}}
       if(xs.length===2&&Math.hypot(xs[0][0]-xs[1][0],xs[0][1]-xs[1][1])>1.3)lines.push(xs);
     }
   }
 }
 tri.push([ax,ay,bx,by,cx,cy,(pts[a+2]+pts[b+2]+pts[c+2])/3,'rgb('+rgb.join(',')+')',lines]);}
 });tri.sort((a,b)=>b[6]-a[6]);ctx.lineWidth=.25;for(const t of tri){ctx.fillStyle=t[7];ctx.strokeStyle=t[7];ctx.beginPath();ctx.moveTo(t[0],t[1]);ctx.lineTo(t[2],t[3]);ctx.lineTo(t[4],t[5]);ctx.closePath();ctx.fill();ctx.stroke();if(t[8]?.length){ctx.strokeStyle='rgba(48,12,10,.34)';ctx.lineWidth=.55;ctx.beginPath();for(const line of t[8]){ctx.moveTo(...line[0]);ctx.lineTo(...line[1]);}ctx.stroke();ctx.lineWidth=.25;}}
 }
}
