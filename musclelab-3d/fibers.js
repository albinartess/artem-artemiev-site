import * as T from 'three';
// Educational surface treatment: anatomical bundle direction estimated
// from documented attachments. The skinned surface and cell IDs are preserved.
const V=(a=[0,0,0])=>new T.Vector3(a[0],a[1],a[2]);
const cellOf=(uv,i)=>Math.min(511,Math.floor(uv.getX(i)*512));
export function naturalColor(s,cell,exercise){
  const n=s?.base||String(cell);let h=0;
  for(let i=0;i<n.length;i++)h=(h*31+n.charCodeAt(i))|0;
  const k=((h>>>0)%17)-8;
  return exercise?[113+k,82+Math.round(k*.42),76+Math.round(k*.32)]:
    [167+k*2,76+k,66+Math.round(k*.70)];
}
export function prepareFibers(mesh,structures,joints){
  const g=mesh.geometry,p=g.attributes.position,uv=g.attributes.uv;
  if(!p||!uv)return;
  const a=new Float32Array(p.count*4);
  const stats=new Map(), jointMap=new Map(joints.map(j=>[j.name,V(j.position)]));
  for(let i=0;i<p.count;i++){
    const c=cellOf(uv,i);
    if(c<128||c>=384)continue;
    const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
    let st=stats.get(c);
    if(!st)stats.set(c,st={n:0,sum:new T.Vector3(),m:[0,0,0,0,0,0]});
    st.n++;st.sum.x+=x;st.sum.y+=y;st.sum.z+=z;
    st.m[0]+=x*x;st.m[1]+=x*y;st.m[2]+=x*z;st.m[3]+=y*y;st.m[4]+=y*z;st.m[5]+=z*z;
  }
  for(const [cell,st] of stats){
    const c=st.sum.multiplyScalar(1/st.n),M=st.m.map(v=>v/st.n);
    M[0]-=c.x*c.x;M[1]-=c.x*c.y;M[2]-=c.x*c.z;M[3]-=c.y*c.y;M[4]-=c.y*c.z;M[5]-=c.z*c.z;
    let axis=new T.Vector3(.29,1,.17).normalize();
    for(let i=0;i<8;i++){const {x,y,z}=axis;const next=new T.Vector3(M[0]*x+M[1]*y+M[2]*z,M[1]*x+M[3]*y+M[4]*z,M[2]*x+M[4]*y+M[5]*z);if(next.lengthSq()<1e-14)break;axis.copy(next).normalize();}
    const at=(structures[cell]?.attachments||[]).map(q=>jointMap.get(q.joint)?.clone().add(V(q.offset))).filter(Boolean);
    if(at.length>=2){const d=at.at(-1).clone().sub(at[0]);if(d.length()>.012)axis.copy(d.normalize());}
    const ref=Math.abs(axis.z)<.88?new T.Vector3(0,0,1):new T.Vector3(1,0,0);
    st.u=ref.cross(axis).normalize();st.v=axis.clone().cross(st.u).normalize();st.axis=axis;st.center=c;
  }
  const v=new T.Vector3();
  for(let i=0;i<p.count;i++){const st=stats.get(cellOf(uv,i));if(!st)continue;
    v.fromBufferAttribute(p,i).sub(st.center);
    a[i*4]=v.dot(st.u);a[i*4+1]=v.dot(st.v);a[i*4+2]=v.dot(st.axis);a[i*4+3]=1;
  }
  g.setAttribute('muscleFiber',new T.BufferAttribute(a,4));
}
export function muscleMaterial(palette){
  const mat=new T.MeshStandardMaterial({map:palette,color:0xffffff,
    roughness:.74,metalness:0,alphaTest:.5,side:T.DoubleSide});
  mat.onBeforeCompile=shader=>{
    shader.vertexShader=shader.vertexShader.replace('#include <common>',
      '#include <common>\nattribute vec4 muscleFiber;\nvarying vec4 vMuscleFiber;')
      .replace('#include <begin_vertex>','#include <begin_vertex>\nvMuscleFiber = muscleFiber;');
    shader.fragmentShader=shader.fragmentShader.replace('#include <common>',`#include <common>
varying vec4 vMuscleFiber;
float mlBand(float phase){
  float fade=1.0-smoothstep(1.3,5.5,fwidth(phase));
  return .5+(cos(phase)*.5)*fade;
}
float mlTexture(vec3 p){
  float a=p.x*1118.0 + .48*sin(p.z*58.0+p.y*44.0)+.16*sin(p.z*173.0);
  float b=p.y*1257.0 + .39*sin(p.z*47.0+p.x*51.0)+.18*cos(p.z*151.0);
  float wa=clamp(length(vec2(dFdx(a),dFdy(a))),.02,6.0);
  float wb=clamp(length(vec2(dFdx(b),dFdy(b))),.02,6.0);
  float band=mix(mlBand(a),mlBand(b),wb/(wa+wb));
  float fine=mlBand(a*2.7+.3*sin(b*.3));
  float bundles=.5+.5*sin(p.x*155.0+p.y*92.0+.45*sin(p.z*43.0));
  return clamp(band*.72+fine*.12+bundles*.16,0.0,1.0);
}
vec3 mlBump(vec3 n,float h){
  vec3 dx=dFdx(-vViewPosition),dy=dFdy(-vViewPosition);
  vec3 r1=cross(dy,n),r2=cross(n,dx);
  float det=dot(dx,r1);
  vec3 grad=sign(det)*(dFdx(h)*r1+dFdy(h)*r2);
  return normalize(max(abs(det),1e-10)*n-grad*.00082);
}`)
    .replace('#include <map_fragment>',`#include <map_fragment>
      float mlHeight=.5;
      if(vMuscleFiber.w>.5){
        mlHeight=mlTexture(vMuscleFiber.xyz);
        diffuseColor.rgb *= mix(.64,1.24,mlHeight);
        diffuseColor.rgb *= vec3(1.0,.95+.05*mlHeight,.94+.06*mlHeight);
      }`)
    .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
      if(vMuscleFiber.w>.5) normal=mlBump(normal,mlHeight);`);
  };
  mat.customProgramCacheKey=()=> 'musclelab-fibers-v2';
  return mat;
}