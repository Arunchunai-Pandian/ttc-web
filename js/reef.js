import * as T from 'three';
const {sin,cos,pow,PI}=Math;
const V=T.Vector3;
const vs=`
uniform float time;
attribute vec3 biology;
varying vec3 bio,pos,norm;
void main(){
 vec3 p=position;
 float w=biology.x;
 if(w>0.){
  float swell=time*.5;
  p.x+=w*(.065*sin(swell*1.27+position.x*.66+position.z)+.037*sin(swell*1.79+biology.z*4.));
  p.z+=.067*w*cos(swell*.88+position.z+position.y*.53);
  p.y+=.021*w*sin(swell*.91+position.x*2.);
 }
 pos=p;bio=biology;norm=normal;
 gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
}`;
const fs=`
uniform float time,sun;
varying vec3 bio,pos,norm;
float hash(vec3 p){return fract(sin(dot(floor(p),vec3(3.17,2.21,1.73)))*618.93);}
void main(){
 vec3 n=normalize(norm);
 float light=clamp(.45+n.y*.55,0.,1.);
 float x=pos.x*.79+pos.z*.49;
 float caustic=.63+.37*sin(x*5.+time*1.4+1.73*sin(pos.z*3.+time));
 float pool=exp(-.09*pos.x*pos.x);
 vec3 c;
 if(bio.x<0.){
  float grit=.68+.22*hash(pos*59.)+.1*hash(pos*18.);
  c=vec3(.004,.012,.03)+vec3(.041,.158,.207)*grit*light*light*(.25+.39*pool+sun*caustic*.53);
 }else{
  float tips=pow(bio.y,3.);
  float pulse=.82+.18*sin(time*.84+bio.z*4.+pos.y*3.);
  vec3 hue=mix(vec3(.002,.47,.65),vec3(.018,.26,.53),.5+.5*sin(bio.z*10.));
  c=vec3(.006,.055,.086)+hue*(.14+.41*bio.y+tips*.65)*(.36+.65*light+.14*sun*caustic)*pulse;
  c+=vec3(.38,.87,.93)*tips*tips*light*.71;
 }
 gl_FragColor=vec4(c*(.093+.907*sun),1.);
}`;
export function habitat(scene,U,L){
 const {W,H,ax,ay,phone}=L;
 let seed=517;const rnd=()=>(seed=Math.imul(seed,16807)>>>0)/4294967296;
 const vertices=[],normals=[],channels=[],indices=[],rocks=[],strands=[],base=new V();
 const pt=(a,b,c)=>new V(a,b,c);
 function add(p,n,a,b,c){vertices.push(p.x,p.y,p.z);normals.push(n.x,n.y,n.z);channels.push(a,b,c)}
 function world(u,v,z){return pt((u-ax)*W*(1-z/13),(ay-v)*H*(1-z/13),z)}
 const stone=new T.SphereGeometry(1,21,13);
 function rock(p,w,h,d){
  const offset=vertices.length/3,phase=rnd()*6;
  for(let i=0;i<stone.attributes.position.count;i++){
   const n=new V().fromBufferAttribute(stone.attributes.position,i);
   const scale=1+.092*sin(4*n.x+phase)*cos(n.y*7+2*n.z)+.04*cos(n.z*11+phase)*sin(n.x*12);
   const v=pt(n.x*w,n.y*h,n.z*d).multiplyScalar(scale).add(p);
   const normal=pt(n.x/w+.16*sin(v.y*12),n.y/h+.18*sin(v.x*8),n.z/d+.15*cos(v.y*5)).normalize();
   add(v,normal,-1,0,0)
  }
  for(const i of stone.index.array)indices.push(offset+i);
  rocks.push({p,w,h,d,phase});
 }
 function shoot(start,dir,len,r,level,max,phase,root){
   const end=start.clone().addScaledVector(dir,len);
   const n=pt(dir.y,-dir.x,.05).normalize(),b=new V().crossVectors(dir,n).normalize();
   const leaf=level===max,offset=vertices.length/3;
   const pts=[];
   for(let j=0;j<3;j++){
     const u=j*.5,p=start.clone().lerp(end,u);
     if(j===1)p.addScaledVector(n,len*.105*sin(phase+level));
     const weight=Math.min(2,Math.max(0,p.y-root.y)**1.54),stage=(level+u)/ (max+1);
     pts.push({p,weight,phase});
     for(let i=0;i<5;i++){
       const rad=i*2*PI/5,N=n.clone().multiplyScalar(cos(rad)).addScaledVector(b,sin(rad));
       const radius=r*(1-.34*u)*(j===2&&leaf?.15:1);
       add(p.clone().addScaledVector(N,radius),N,weight,stage,phase);
       const k=offset+j*5+i,l=offset+j*5+(i+1)%5;
       if(j>0)indices.push(k-5,l-5,k,l-5,l,k);
     }
   }
   strands.push({pts,r,stage:(level+.85)/(max+1),phase,leaf});
   if(leaf)return;
   const m=level===1&&rnd()>.52?3:2;
   for(let j=0;j<m;j++){
     const q=dir.clone().multiplyScalar(.75).add(pt((j/(m-1)-.5)*(.45+rnd()*.84),.22+rnd()*.22,(rnd()-.5)*.72)).normalize();
     shoot(end,q,len*(.66+.22*rnd()),r*.72,level+1,max,phase+.035*(rnd()-.5),root);
   }
 }
 function fan(u,v,z,size,stems){
   const p=world(u,v,z);
   const s=size*Math.min(1.18,H/10)* (phone?.75:1);
   rock(p.clone().add(pt(0,-.3*s,-.067)),.86*s,.38*s,.56*s);
   for(let i=0;i<stems;i++){
     const a=i/(stems-1)*2-1,f=.8+.5*rnd();
     let src=p.clone().add(pt(a*s*.27,.018,(rnd()-.5)*.45*s));
     const dir=pt(a*.88,.64+.5*rnd(),rnd()-.5).normalize();
     shoot(src,dir,(.22+.12*rnd())*s*f,.029*s,0,5,rnd()*1.8,src);
   }
 }
 for(let side of [-1,1])for(let i=0;i<18;i++){
   const a=rnd(),z=rnd()*4-2;
   const p=world(side===1?1.025-a*.265:a*.238-.025,.918+a*.135+(rnd()-.45)*.078,z);
   let w=(.37+rnd()*.93)*(phone?.63:1);
   rock(p,w,w*(.35+rnd()*.62),w*.79);
 }
 if(phone){fan(.936,.95,1.15,1.26,7);fan(.805,.962,.6,.61,5)}
 else{
  fan(.948,.874,.75,1.27,8);fan(.85,.938,.16,.74,5);fan(.99,.932,1.52,.91,6);
 }
 stone.dispose();
 const geometry=new T.BufferGeometry();
 for(const [key,buf] of [['position',vertices],['normal',normals],['biology',channels]])geometry.setAttribute(key,new T.Float32BufferAttribute(buf,3));
 geometry.setIndex(indices);
 const mesh=new T.Mesh(geometry,new T.ShaderMaterial({uniforms:U,vertexShader:vs,fragmentShader:fs,side:T.DoubleSide}));
 mesh.frustumCulled=false;scene.add(mesh);
 return {mesh,rocks,strands,dispose(){scene.remove(mesh);mesh.geometry.dispose();mesh.material.dispose()}};
}
