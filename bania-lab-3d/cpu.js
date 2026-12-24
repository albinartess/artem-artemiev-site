import * as T from 'three';
// Software renderer for browsers without WebGL: the same true 3D geometry,
// depth-tested pixels, surface textures, transparency, camera and orbit.
export class CPU {
 constructor(){this.domElement=document.createElement('canvas');this.ctx=this.domElement.getContext('2d',{willReadFrequently:true});this.isCPU=true;this.shadowMap={};this.capabilities={getMaxAnisotropy:()=>1};this.last=0;this.key='';this.texCache=new WeakMap()}
 setPixelRatio(){}setClearColor(){}setSize(w,h){let sc=Math.min(1,Math.sqrt(770000/Math.max(1,w*h)));this.w=Math.max(1,(w*sc)|0);this.h=Math.max(1,(h*sc)|0);this.domElement.width=this.w;this.domElement.height=this.h;this.key=''}
 texture(mat){const tex=mat.map;if(!tex?.image?.getContext)return null;if(this.texCache.has(tex))return this.texCache.get(tex);let im=tex.image,ctx=im.getContext('2d'),d={w:im.width,h:im.height,data:ctx.getImageData(0,0,im.width,im.height).data};this.texCache.set(tex,d);return d}
 render(scene,camera){
 let now=performance.now();if(now-this.last<52)return;this.last=now;scene.updateMatrixWorld(true);camera.updateMatrixWorld(true);
 let key=camera.matrixWorld.elements.map(x=>x.toFixed(3)).join(',')+this.w+this.h;
 scene.traverseVisible(o=>{if(o.isMesh||o.isLine){key+=o.id+o.matrixWorld.elements.map(x=>x.toFixed(3)).join(',')+(o.material?.color?.getHex()??'')}});
 if(key===this.key)return;this.key=key;
 const ctx=this.ctx,W=this.w,H=this.h;ctx.clearRect(0,0,W,H);
 const vp=new T.Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse),mvp=new T.Matrix4(),v=new T.Vector3(),world=new T.Vector3(),a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3(),u=new T.Vector3(),z=new T.Vector3(),n=new T.Vector3(),eye=new T.Vector3(),refl=new T.Vector3(),light=new T.Vector3(-.6,.9,.48).normalize(),light2=new T.Vector3(.6,.65,-.45).normalize(),col=new T.Color(),transparent=[],guide=[];
 const center=new T.Vector3(0,0,0).project(camera);let shadowX=(center.x+1)*W/2,shadowY=(1-center.y)*H/2,radius=Math.min(W*.25,H*.27);
 ctx.save();ctx.translate(shadowX,shadowY);ctx.scale(1,.35);let grad=ctx.createRadialGradient(0,0,radius*.14,0,0,radius);grad.addColorStop(0,'rgba(0,0,0,.68)');grad.addColorStop(.6,'rgba(0,0,0,.34)');grad.addColorStop(1,'rgba(0,0,0,0)');ctx.fillStyle=grad;ctx.beginPath();ctx.arc(0,0,radius,0,Math.PI*2);ctx.fill();ctx.restore();
 const img=ctx.getImageData(0,0,W,H),buf=img.data,depth=new Float32Array(W*H);depth.fill(1);
 const raster=f=>{
  const [ax,ay,az,bx,by,bz,cx,cy,cz]=f.p,det=(by-cy)*(ax-cx)+(cx-bx)*(ay-cy);
  if(Math.abs(det)<.01)return;
  const minx=Math.max(0,Math.floor(Math.min(ax,bx,cx))),maxx=Math.min(W-1,Math.ceil(Math.max(ax,bx,cx))),miny=Math.max(0,Math.floor(Math.min(ay,by,cy))),maxy=Math.min(H-1,Math.ceil(Math.max(ay,by,cy))),iv=1/det;
  const ddx=(by-cy)*iv,ddy=(cx-bx)*iv,edx=(cy-ay)*iv,edy=(ax-cx)*iv,uv=f.uv,tex=f.tex,alpha=f.alpha;
  const texData=tex?.data,tw=tex?.w,th=tex?.h;
  for(let yy=miny;yy<=maxy;yy++){let wa=ddx*(minx+.5-cx)+ddy*(yy+.5-cy),wb=edx*(minx+.5-cx)+edy*(yy+.5-cy);
   for(let xx=minx;xx<=maxx;xx++,wa+=ddx,wb+=edx){let wc=1-wa-wb;if(wa<-.001||wb<-.001||wc<-.001)continue;let zz=wa*az+wb*bz+wc*cz,pi=yy*W+xx;if(zz>=depth[pi]||zz>1||zz<-1)continue;
    let r=f.rgb[0],g=f.rgb[1],b=f.rgb[2];if(tex&&uv){let tu=wa*uv[0]+wb*uv[2]+wc*uv[4],tv=wa*uv[1]+wb*uv[3]+wc*uv[5];tu-=Math.floor(tu);tv-=Math.floor(tv);let s=((Math.min(th-1,Math.floor((1-tv)*th))*tw+Math.min(tw-1,Math.floor(tu*tw)))*4);let luminance=(texData[s]*.30+texData[s+1]*.59+texData[s+2]*.11);let k=.80+luminance/255*.27;r*=k;g*=k;b*=k}
    let k=pi*4;if(alpha>=.999){buf[k]=r;buf[k+1]=g;buf[k+2]=b;buf[k+3]=255;depth[pi]=zz}else{const ia=1-alpha;buf[k]=r*alpha+buf[k]*ia;buf[k+1]=g*alpha+buf[k+1]*ia;buf[k+2]=b*alpha+buf[k+2]*ia;buf[k+3]=255}
   }
  }
 };
 scene.traverseVisible(o=>{
  if(o.isLine){const pts=o.geometry.attributes.position,arr=[];for(let i=0;i<pts.count;i++){v.fromBufferAttribute(pts,i).applyMatrix4(o.matrixWorld).applyMatrix4(vp);arr.push([(v.x+1)*W/2,(1-v.y)*H/2,v.z])}if(arr.length>=2)guide.push(arr);return}
  if(!o.isMesh||!o.geometry.attributes.position||o.material?.isMeshBasicMaterial||Array.isArray(o.material))return;
  const g=o.geometry,p=g.attributes.position,uv=g.attributes.uv,idx=g.index,mat=o.material;if(!mat?.color)return;mvp.multiplyMatrices(vp,o.matrixWorld);
  const pts=new Float32Array(p.count*3),ws=new Float32Array(p.count*3);
  for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);world.copy(v).applyMatrix4(o.matrixWorld);ws.set(world.toArray(),i*3);v.applyMatrix4(mvp);pts.set([(v.x+1)*W/2,(1-v.y)*H/2,v.z],i*3)}
  const m=idx?idx.count:p.count,base=mat.color.getRGB(col,T.SRGBColorSpace),rgb=[base.r*255,base.g*255,base.b*255],metallic=mat.metalness??0,tex=this.texture(mat),alpha=mat.transparent?mat.opacity:1;
  for(let i=0;i<m;i+=3){let i0=idx?idx.getX(i):i,i1=idx?idx.getX(i+1):i+1,i2=idx?idx.getX(i+2):i+2,ia=i0*3,ib=i1*3,ic=i2*3;
   const ax=pts[ia],ay=pts[ia+1],bx=pts[ib],by=pts[ib+1],cx=pts[ic],cy=pts[ic+1],cross=(bx-ax)*(cy-ay)-(by-ay)*(cx-ax);
   if(Math.abs(cross)<.06||cross>=0&&mat.side!==T.DoubleSide||Math.max(ax,bx,cx)<0||Math.min(ax,bx,cx)>W||Math.max(ay,by,cy)<0||Math.min(ay,by,cy)>H)continue;
   a.fromArray(ws,ia);b.fromArray(ws,ib);c.fromArray(ws,ic);n.crossVectors(u.subVectors(b,a),z.subVectors(c,a)).normalize();if(cross>0)n.negate();
   eye.copy(camera.position).sub(a).normalize();refl.copy(light).negate().addScaledVector(n,2*light.dot(n));let spec=Math.pow(Math.max(0,eye.dot(refl)),12)*metallic*.42;
   let shade=.57+.38*Math.max(0,n.dot(light))+.18*Math.max(0,n.dot(light2));let color=rgb.map(t=>Math.max(0,Math.min(255,Math.round(t*shade+spec*110+metallic*18))));
   const f={p:[ax,ay,pts[ia+2],bx,by,pts[ib+2],cx,cy,pts[ic+2]],rgb:color,alpha,tex,uv:tex&&uv?[uv.getX(i0),uv.getY(i0),uv.getX(i1),uv.getY(i1),uv.getX(i2),uv.getY(i2)]:null};
   if(alpha<1)transparent.push(f);else raster(f);
  }
 });
 transparent.sort((a,b)=>(b.p[2]+b.p[5]+b.p[8])-(a.p[2]+a.p[5]+a.p[8])).forEach(raster);
 ctx.putImageData(img,0,0);ctx.lineWidth=1;ctx.strokeStyle='#cfae88';for(const line of guide){ctx.beginPath();ctx.moveTo(line[0][0],line[0][1]);for(let p of line.slice(1))ctx.lineTo(p[0],p[1]);ctx.stroke()}
 }
}
