// Everything that stands, lies, grows or swims in the valley.
import * as THREE from 'three';
import { COMMON, LIT } from './glsl.js';
import { rnd, cx, bed, nearPath, water, H, lipE, KNOBS, hidesWeb } from './land.js';
const V3=THREE.Vector3;
export const scene=new THREE.Scene();
let stage=scene; export const setStage=s=>{stage=s}; // which place new things are put into

// ---------- water pattern, and real caustics traced once from that same pattern
export let swell; // water height at a point, so the camera can ride it
function waveTextures(){
  const N=512,h=new Float32Array(N*N),W=[];
  for(let i=0;i<46;i++){const a=rnd()*6.283,k=1+Math.floor(Math.pow(rnd(),1.6)*15),kx=Math.round(Math.cos(a)*k),ky=Math.round(Math.sin(a)*k),m=Math.hypot(kx,ky)||1;W.push([kx,ky,rnd()*6.283,Math.pow(m,-1.35)])}
  let mx=0;for(let y=0;y<N;y++)for(let x=0;x<N;x++){let s=0;for(const[a,b,p,A]of W)s+=A*Math.sin(6.2832*(a*x+b*y)/N+p);h[y*N+x]=s;mx=Math.max(mx,Math.abs(s))}
  const at=(x,y)=>h[((y+N)%N)*N+(x+N)%N]/mx,d=new Float32Array(N*N*4),c=new Float32Array(N*N);
  for(let y=0;y<N;y++)for(let x=0;x<N;x++){const i=(y*N+x)*4;d[i]=(at(x+1,y)-at(x-1,y))*N/4;d[i+1]=(at(x,y+1)-at(x,y-1))*N/4;d[i+2]=at(x,y)*.5+.5;d[i+3]=1}
  const g=(x,y,o)=>{const X=Math.floor(x),Y=Math.floor(y),u=x-X,v=y-Y,q=(a,b)=>d[(((b+N)%N)*N+(a+N)%N)*4+o];return(q(X,Y)*(1-u)+q(X+1,Y)*u)*(1-v)+(q(X,Y+1)*(1-u)+q(X+1,Y+1)*u)*v};
  for(let y=0;y<N;y+=1/3)for(let x=0;x<N;x+=1/3){const a=x+g(x,y,0)*7.5+N*4,b=y+g(x,y,1)*7.5+N*4,X=Math.floor(a),Y=Math.floor(b),u=a-X,v=b-Y;
    c[(Y%N)*N+X%N]+=(1-u)*(1-v)/9;c[(Y%N)*N+(X+1)%N]+=u*(1-v)/9;c[((Y+1)%N)*N+X%N]+=(1-u)*v/9;c[((Y+1)%N)*N+(X+1)%N]+=u*v/9}
  const cb=new Uint8Array(N*N*4);for(let i=0;i<N*N;i++){cb[i*4]=Math.min(255,c[i]*58);cb[i*4+3]=255}
  const mk=(a,t)=>{const T=new THREE.DataTexture(a,N,N,THREE.RGBAFormat,t);T.wrapS=T.wrapT=THREE.RepeatWrapping;T.magFilter=THREE.LinearFilter;T.minFilter=THREE.LinearMipmapLinearFilter;T.generateMipmaps=true;T.needsUpdate=true;return T};
  const hf=new Uint16Array(d.length);for(let i=0;i<d.length;i++)hf[i]=THREE.DataUtils.toHalfFloat(d[i]);
  swell=(x,z,t)=>{const s=(u,v)=>{u=(u-Math.floor(u))*N;v=(v-Math.floor(v))*N;const X=Math.floor(u),Y=Math.floor(v),a=u-X,b=v-Y;return((at(X,Y)*(1-a)+at(X+1,Y)*a)*(1-b)+(at(X,Y+1)*(1-a)+at(X+1,Y+1)*a)*b)*.5},a=x-.05*t,b=z-.30*t;return s(a*.11,b*.11)*.11+s(a*.27+.036*t,b*.27+.0024*t)*.045};
  return[mk(hf,THREE.HalfFloatType),mk(cb,THREE.UnsignedByteType)];
}
const[tWave,tCaus]=waveTextures();
// rough noise for white water: soft cloud (r), bubbles (g), a second cloud (b), fine grain (a)
function noiseTexture(){let z=5;const rnd=()=>(z=(z*48271)%2147483647)/2147483647,N=512,d=new Uint8Array(N*N*4),L=n=>Float32Array.from({length:n*n},rnd),oct=[8,16,32,64,128].map((n,i)=>[n,L(n),L(n),.5**i]),B=40,pt=L(B),pu=L(B);let m=0;
  const v=(A,n,x,y)=>{const X=Math.floor(x),Y=Math.floor(y);let a=x-X,b=y-Y;a=a*a*(3-2*a);b=b*b*(3-2*b);const q=(i,j)=>A[((j+n)%n)*n+(i+n)%n];return(q(X,Y)*(1-a)+q(X+1,Y)*a)*(1-b)+(q(X,Y+1)*(1-a)+q(X+1,Y+1)*a)*b};
  for(let y=0;y<N;y++)for(let x=0;x<N;x++){let a=0,b=0,w=0;for(const[n,A,C,k]of oct){a+=k*v(A,n,x/N*n,y/N*n);b+=k*v(C,n,x/N*n,y/N*n);w+=k}
    const X=x/N*B,Y=y/N*B,i=Math.floor(X),j=Math.floor(Y);let f=9;for(let p=-1;p<2;p++)for(let q=-1;q<2;q++){const c=((j+q+B)%B)*B+(i+p+B)%B;f=Math.min(f,Math.hypot(i+p+pt[c]-X,j+q+pu[c]-Y))}
    const o=(y*N+x)*4;d[o]=Math.min(255,Math.max(0,((a/w-.5)*1.9+.5)*255));d[o+1]=Math.min(255,f*230);d[o+2]=Math.min(255,Math.max(0,((b/w-.5)*1.9+.5)*255));d[o+3]=rnd()*255}
  const T=new THREE.DataTexture(d,N,N,THREE.RGBAFormat);T.wrapS=T.wrapT=THREE.RepeatWrapping;T.magFilter=THREE.LinearFilter;T.minFilter=THREE.LinearMipmapLinearFilter;T.generateMipmaps=true;T.anisotropy=4;T.needsUpdate=true;return T}
const tNoise=noiseTexture();
export const sun=new V3(.42,.80,-.43).normalize();
const uSun=sun.clone();
export const U={uT:{value:0},uCam:{value:new V3()},uSun:{value:uSun},uHigh:{value:1},tSky:{value:null},uPx:{value:1},uRes:{value:new THREE.Vector2()},tNoise:{value:tNoise},tForest:{value:null},tCaus:{value:tCaus},tGobo:{value:null},tWave:{value:tWave},tShadow:{value:null},uSM:{value:new THREE.Matrix4()},tShadow2:{value:null},uSM2:{value:new THREE.Matrix4()},tShadow3:{value:null},uSM3:{value:new THREE.Matrix4()},uMode:{value:0}};

// ---------- one material recipe for everything
const VERT=(head='',body='')=>/* glsl */`
precision highp float; uniform float uT; attribute vec4 aI; varying vec3 vP,vN,vL,vS; varying vec2 vUv; varying vec4 vI; ${head}
void main(){ vec3 p=position,n=normal; vUv=uv; vI=aI; vL=position; mat4 M=modelMatrix;
#ifdef USE_INSTANCING
 M=modelMatrix*instanceMatrix;
#endif
 vS=vec3(length(M[0].xyz),length(M[1].xyz),length(M[2].xyz)); vec4 w=M*vec4(p,1.); n=normalize(mat3(M)*(n/(vS*vS))*vS.x);
 ${body}
 vP=w.xyz; vN=n; gl_Position=projectionMatrix*viewMatrix*w; }`;
const HEAD='varying vec3 vP,vN,vL,vS; varying vec2 vUv; varying vec4 vI;\n'+COMMON+LIT;
export const tx=o=>Object.fromEntries(Object.entries(o).map(([k,v])=>[k,{value:v}]));
export const mat=(head,frag,u={},o={})=>new THREE.ShaderMaterial({uniforms:{...U,...tx(u)},vertexShader:VERT(o.vh,o.vert),fragmentShader:HEAD+head+`\nvoid main(){${frag}}`,side:o.side??THREE.FrontSide,alphaToCoverage:!!o.a2c,defines:o.fine?{FINE:1}:{}});
// Everything repeated is drawn as instances, cut into 6 m lengths of river so what is out of view costs nothing.
// a lighter copy of a mesh for the distance: vertices that share a small cell (and the same patch of the picture) become one
const light=new WeakMap();function lighter(g){if(light.has(g.attributes.position))return light.get(g.attributes.position);const P=g.attributes.position,V=g.attributes.uv,n=P.count,ix=g.index.array;g.computeBoundingBox();const z=g.boundingBox.getSize(new V3()),c=Math.max(z.x,z.y,z.z)*.020,M=new Map(),to=new Uint32Array(n),id=[],seen=new Set();
  for(let i=0;i<n;i++){const k=Math.floor(P.getX(i)/c)+','+Math.floor(P.getY(i)/c)+','+Math.floor(P.getZ(i)/c)+','+Math.floor(V.getX(i)*14)+','+Math.floor(V.getY(i)*14);if(!M.has(k))M.set(k,i);to[i]=M.get(k)}
  for(let i=0;i<ix.length;i+=3){const a=to[ix[i]],b=to[ix[i+1]],d=to[ix[i+2]];if(a==b||b==d||a==d)continue;const k=[a,b,d].sort((x,y)=>x-y).join();if(seen.has(k))continue;seen.add(k);id.push(a,b,d)}
  const q=new THREE.BufferGeometry();for(const k in g.attributes)if(k!='aI')q.setAttribute(k,g.attributes[k]);q.setIndex(id);const r=id.length<ix.length*.7?q:null;light.set(P,r);return r}
export function inst(g,m,L,o={}){if(!L.length)return;
  if(stage===scene&&!o.whole&&!o.one&&o.from==null&&g.index&&g.index.count>6000){const q=lighter(g),D=11;if(q){if(!(o.far<=D)){inst(q,m,L,{...o,from:D});o={...o,far:D}}}}
  const B=new Map();L.forEach(l=>{const k=stage===scene&&!o.whole&&!o.one?Math.floor(l[0].elements[14]/6):0;B.has(k)?B.get(k).push(l):B.set(k,[l])});let I;
  for(const[,l]of B){const q=new THREE.BufferGeometry();for(const k in g.attributes)if(k!='aI')q.setAttribute(k,g.attributes[k]);q.setIndex(g.index);const a=new Float32Array(l.length*4);I=new THREE.InstancedMesh(q,m,l.length);l.forEach((e,i)=>{I.setMatrixAt(i,e[0]);a.set(e[1],i*4)});q.setAttribute('aI',new THREE.InstancedBufferAttribute(a,4));
    if(o.whole)I.frustumCulled=false;else{I.computeBoundingSphere();I.boundingSphere.radius=I.boundingSphere.radius*1.05+.5}if(o.far)I.userData.far=o.far;if(o.from!=null)I.userData.from=o.from;if(!o.whole&&stage===scene)all.push(I);if(o.order)I.renderOrder=o.order;stage.add(I)}return I}
export const all=[];export const cull=c=>{const deep=c.y<.15&&c.z>-6,low=c.y<6;for(const I of all){const b=I.boundingSphere,d=b.center.distanceTo(c)-b.radius;const f=I.userData.far||999;I.visible=d<(deep&&f>=45&&f<999?24:deep&&f==16?9:f)&&d>=(I.userData.from??-999)&&!(deep&&b.center.z<-38)&&!(low&&f>=45&&f<999&&b.center.z<-42)}}; // leave out only what the murk or the cliff already hides
export const mtx=(x,y,z,yaw,sx,sy=sx,sz=sx,tilt=0,roll=0)=>new THREE.Matrix4().compose(new V3(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(tilt,yaw,roll)),new V3(sx,sy,sz));
const SWAY=/* glsl */`float hh=max(p.y,0.)*vS.y; float uw=smoothstep(.0,-.25,w.y); float ph=w.x*1.3+w.z*.9; float k=(hh*hh*.42+hh*.02)*uw; // under water the current combs them; in the air only a breath
 w.xz+=k*vec2(sin(uT*.9+ph)+.4*sin(uT*2.7+ph*3.1),1.6+.6*sin(uT*.8+ph*1.7));
 float air=smoothstep(.05,.5,w.y)*min(hh*hh*.08+hh*.016,.13),gu=.55+.45*sin(uT*.37-w.x*.22+w.z*.10); w.xz+=air*gu*(vec2(.9,.35)*(.5+.5*sin(uT*1.15+ph*.7))+vec2(.16,-.10)*sin(uT*3.1+ph*2.3+p.x*9.));
 float fl=smoothstep(.05,.5,w.y)*min(hh,1.6)*.011*(.4+.6*gu); w.xyz+=fl*vec3(sin(uT*4.3+ph*3.+(p.x-p.z)*31.),.6*sin(uT*5.1+ph*2.+p.y*27.),sin(uT*3.7+ph*4.+(p.x+p.z)*23.)); /* and each leaf flutters on its own */`;

// ---------- ground
export function ground(T,blob){for(const[X1,Z0,Z1,nx,nz]of[[22,-36.9,15,230,290],[46,-100,-36.6,230,260]]){
  const g=new THREE.PlaneGeometry(1,1,nx,nz),p=g.attributes.position;
  for(let j=0,i=0;j<=nz;j++)for(let k=0;k<=nx;k++,i++){let x=k/nx*2-1;x=(x*.45+x*x*x*.55)*X1;let z=j/nz;z=Z1-(Z1>0?z*.6+z*z*.4:z)*(Z1-Z0);p.setXYZ(i,x,bed(x,z),z)}
  g.computeVertexNormals();if(g.attributes.normal.getY(nx*20)<0){const ix=g.index.array;for(let i=0;i<ix.length;i+=3){const t=ix[i];ix[i]=ix[i+1];ix[i+1]=t}g.computeVertexNormals()}
  const m=mat('uniform sampler2D tBed,tBedN,tLeaf,tLeafN,tMoss,tBlob,tR,tRN;',/* glsl */`
   vec2 q=vP.xz; float hy=vP.y-wl(vP); vec2 r=mat2(.8,-.6,.6,.8)*q; float n1=texture(tWave,q*.05).b; float n2=texture(tWave,q*.21).b;
   float lf=smoothstep(.02,.40,hy+(n2-.5)*.5); vec3 N=normalize(vN); float w1=smoothstep(.40,.60,n1);
   vec3 b=mix(texture(tBed,q*.95).rgb,texture(tBed,r*.70+.3).rgb,w1); vec3 bn=mix(texture(tBedN,q*.95).rgb,texture(tBedN,r*.70+.3).rgb,w1)*2.-1.;
   vec3 l=texture(tLeaf,q*.55).rgb,ln=texture(tLeafN,q*.55).rgb*2.-1.; float mo=smoothstep(.56,.74,n1+(n2-.5)*.35)*lf; vec3 ms=texture(tMoss,r*.7).rgb*vec3(.72,.95,.42);
   l=mix(mix(l,vec3(dot(l,vec3(.33))),.35)*vec3(.36,.335,.29),mix(ms,vec3(dot(ms,vec3(.33))),.25)*.62,mo*.75); vec3 a=mix(b*vec3(.62,.57,.50),l,lf); vec3 m=mix(bn,ln,lf); float st=smoothstep(.90,.70,N.y+(n2-.5)*.25)*lf; if(st>0.){ vec2 k=abs(N.x)>abs(N.z)?vP.zy:vP.xy; vec3 rk=texture(tR,k*.45).rgb*vec3(.30,.31,.28)*(.5+n1); m=mix(m,texture(tRN,k*.45).rgb*2.-1.,st); a=mix(a,mix(rk,texture(tMoss,k*.8).rgb*vec3(.34,.50,.17),smoothstep(.45,.62,texture(tNoise,k*.12).r)*.85),st); } a*=mix(1.,.62,smoothstep(1.5,3.5,hy)); N=normalize(N+vec3(m.x,0.,m.y)*1.1);
   vec2 bu=(vP.xz-vec2(-9.,-87.))/vec2(18.,96.); float ao=1.; if(all(greaterThan(bu,vec2(0.)))&&all(lessThan(bu,vec2(1.)))) ao=1.-.82*texture(tBlob,bu).r;
   a=mix(a,a*vec3(.86,.92,.70),.4*(1.-lf)); float wt=smoothstep(.35,-.02,hy); a*=mix(1.,.62,wt*step(0.,hy));
   gl_FragColor=vec4(lit(vP,N,a,mix(.82,.42,wt),ao*ao,0.),1.);`,{tBed:T.bed_c,tBedN:T.bed_n,tLeaf:T.leaf_c,tLeafN:T.leaf_n,tMoss:T.moss_c,tBlob:blob,tR:T.rock_c,tRN:T.rock_n});
  const M=new THREE.Mesh(g,m);g.computeBoundingSphere();scene.add(M)}
}

// ---------- river stones
const place=[]; // stones big enough to matter to anything else
export function stones(D,T){
  const N=D.n,C=D.face+2*D.pad,list=Array.from({length:N},()=>({hi:[],lo:[],peb:[]}));
  const build=(i,k,key)=>{const g=new THREE.BufferGeometry(),v=new Float32Array(D.shapes[i][key]),uv=[],id=[];
    for(let f=0;f<6;f++){const o=f*(k+1)*(k+1);for(let y=0;y<=k;y++)for(let x=0;x<=k;x++)uv.push((f*C+D.pad+x/k*D.face)/(6*C),1-(i*C+D.pad+y/k*D.face)/(N*C));
      for(let y=0;y<k;y++)for(let x=0;x<k;x++){const a=o+y*(k+1)+x,b=a+1,c=a+k+1,d=c+1;id.push(a,c,b,b,c,d)}}
    const nn=new Float32Array(v.length);for(let q=0;q<v.length;q+=3){const l=Math.hypot(v[q],v[q+1],v[q+2]);nn[q]=v[q]/l;nn[q+1]=v[q+1]/l;nn[q+2]=v[q+2]/l}
    g.setAttribute('position',new THREE.BufferAttribute(v,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setAttribute('normal',new THREE.BufferAttribute(nn,3));g.setIndex(id);return g};
  const low=(x,z,r)=>{let m=bed(x,z);for(let i=0;i<8;i++)m=Math.min(m,bed(x+Math.cos(i*.785)*r,z+Math.sin(i*.785)*r));return m}; // a boulder sits in the lowest ground under it
  const add=(x,z,r,sink,moss,tint=1,yy)=>{const i=Math.floor(rnd()*N),near=(r>.16&&z>-8)||r>.3||(r>.075&&Math.hypot(x-.8,z-2.5)<4.2),y=yy??(r>.3&&z<-8&&z>-34?low(x,z,r*.75)+r*Math.min(sink,.30):bed(x,z)+r*sink),t=tint*(.65+rnd()*.6),w=(rnd()-.5)*.22;
    list[i][near?'hi':r>.07?'lo':'peb'].push([mtx(x,y,z,rnd()*6.28,r,r*(.85+rnd()*.3),r,(rnd()-.5)*.5,(rnd()-.5)*.5),[t*(1+w),t,t*(1-w),moss]]);if(r>.07)place.push({x,y,z,r})};
  const free=(x,z,r,k)=>place.every(p=>Math.hypot(p.x-x,p.z-z)>(p.r+r)*k);
  // boulders that frame the view, then the riffle, then the graded bed
  for(const[x,z,r,s,m]of[[-3.7,-1.2,1.25,.30,.95],[4.35,-2.6,1.15,.32,.8],[3.5,1.35,.72,.30,.45],[-4.6,2.8,.95,.3,.8],[-2.9,-5.2,.75,.35,.6],[2.5,-6.2,.62,.42,.5],[5.5,.6,.8,.35,.9],[-1.75,-3.3,.5,.25,.5],[1.75,-1.9,.42,.2,.35],[-.9,-6.4,1.0,.55,.35],[.9,-8.2,.9,.5,.3],[-2.0,-8.6,.8,.5,.5],[2.9,-9.4,.95,.5,.6],[.1,-10.6,.7,.5,.2],[-3.3,-10.8,1.0,.45,.8],[-2.5,.5,1.0,.2,.25],[1.7,-4.4,.95,.2,.15],[-3.2,4.4,.85,.2,.4]])add(x,z,r,s,m,.72);
  for(let k=0,t=0;k<70&&t<4000;t++){const z=-8-rnd()*26,x=cx(z)+(rnd()-.5)*12,r=.22+Math.pow(rnd(),2.4)*.95;if(free(x,z,r,.8)){add(x,z,r,.35,rnd()*.9,.7);k++}}
  for(let k=0,t=0;k<130&&t<6000;t++){const z=-9+rnd()*18,s=rnd()<.5?-1:1,x=cx(z)+s*(3.1+rnd()*2.1),r=.12+Math.pow(rnd(),2)*.42;if(free(x,z,r,.85)){add(x,z,r,.35,rnd()*.75,.78);k++}}
  for(let k=0,t=0;k<900&&t<20000;t++){const z=-10+rnd()*17,x=cx(z)+(rnd()-.5)*9.4,r=.07+Math.pow(rnd(),2.6)*.21;if(free(x,z,r,.86)){add(x,z,r,.32,rnd()*rnd()*.5);k++}}
  for(let k=0;k<7000;k++){const z=-8+rnd()*15,x=cx(z)+(rnd()-.5)*9.6;add(x,z,.018+Math.pow(rnd(),1.8)*.048,.35,0)}
  for(let k=0;k<4200;k++){const z=1.2-Math.pow(rnd(),1.4)*5.5,x=cx(z)+(rnd()-.5)*5.4;add(x,z,.014+Math.pow(rnd(),1.6)*.042,.35,0)}
  // the rapids: dark wet boulders the river has to find its way around
  for(const[x,z,r,s,m]of[[4.0,-9.0,1.0,.45,.5],[-1.0,-12.6,.95,.55,.12],[1.9,-13.2,.8,.6,.05],[-2.9,-13.8,1.2,.45,.5],[3.4,-15.4,1.25,.4,.3],[-1.5,-16.8,.7,.6,.0],[1.6,-18.2,.9,.5,.1],[-3.4,-18.4,1.3,.45,.6],[4.2,-19.6,1.2,.4,.55],[-1.6,-21.4,.95,.5,.15],[2.3,-22.6,.8,.5,.1],[-3.2,-24.2,1.35,.4,.6],[4.3,-25.0,1.5,.4,.5],[-3.3,-28.6,.85,.5,.35],[3.3,-29.4,1.1,.5,.3],[-5.0,-31.5,1.9,.35,.6],[5.8,-31.8,2.0,.35,.6],[-1.85,-31.9,.95,.3,.1],[2.65,-31.5,.95,.3,.1]])add(x,z,r,s,m,.50,Math.max(low(x,z,r*.75)+r*Math.min(s,.30),z<-31?r*.12:-r*.22));
  // the crest: boulders lodged in the bed just behind the edge, the river squeezing between them
  for(const[x,r,d]of[[-5.3,1.05,.75],[-4.85,.5,.35],[-3.05,.62,.55],[-2.75,.34,.2],[-.98,.50,.45],[-1.3,.28,.2],[2.28,.60,.5],[2.75,.32,.22],[4.55,.85,.7],[5.5,1.1,.9],[-6.8,1.2,.9],[6.9,1.2,1.]])add(x,-35.95+lipE(x)-d,r,.42,.5,.55);
  for(let k=0;k<26;k++){const x=-4.4+rnd()*8.8;if(Math.abs(x-.5)<.9)continue;add(x,-36.0+lipE(x)-rnd()*.7,.07+rnd()*.13,.3,.1,.6)}
  // and rock standing out of the cliff below, where the thinner falls strike and spread
  for(const[x,y,r]of KNOBS)add(x,-35.62,r,0,.25,.42,y);
  // the upper river: stones along its edges, a few midstream, more as it nears the edge
  for(const[x,z,r,s,m]of[[-3.9,-58.5,.95,.35,.8],[3.6,-55.2,.8,.35,.7],[-2.6,-53.2,.6,.45,.3],[4.3,-49.8,1.1,.35,.8],[-4.4,-48.4,1.2,.35,.8],[1.9,-46.8,.55,.5,.1],[-2.2,-44.6,.75,.45,.2],[3.6,-43.6,.95,.4,.5],[-4.3,-41.5,1.1,.35,.6],[2.4,-40.4,.6,.5,.1],[-1.6,-39.6,.5,.5,0],[4.6,-39.0,1.0,.4,.6]])add(x,z,r,s,m,.6);
  for(let k=0,t=0;k<120&&t<6000;t++){const z=-37.5-rnd()*34,s=rnd()<.5?-1:1,x=cx(z)+s*(3.3+rnd()*2),r=.12+Math.pow(rnd(),2)*.45;if(free(x,z,r,.85)){add(x,z,r,.35,rnd()*.8,.65);k++}}
  for(let k=0,t=0;k<420&&t<9000;t++){const z=-37-rnd()*30,x=cx(z)+(rnd()-.5)*9,r=.07+Math.pow(rnd(),2.6)*.22;if(free(x,z,r,.86)){add(x,z,r,.32,rnd()*rnd()*.5,.75);k++}}
  for(let k=0;k<5200;k++){const z=-37-rnd()*29,x=cx(z)+(rnd()-.5)*9.6;add(x,z,.022+Math.pow(rnd(),1.8)*.07,.35,0,.85)}
  for(let k=0,t=0;k<120&&t<6000;t++){const z=-9-rnd()*22,x=cx(z)+(rnd()-.5)*8.6,r=.16+Math.pow(rnd(),2)*.42;if(free(x,z,r,.95)&&!nearPath(x,z,r+.35)){add(x,z,r,.55,rnd()*rnd()*.4,.52);k++}}
  for(let k=0;k<5200;k++){const z=-8-rnd()*19,x=cx(z)+(rnd()-.5)*9.4;add(x,z,.025+Math.pow(rnd(),1.8)*.085,.35,0,.8)}
  const m=mat('uniform sampler2D tC,tN,tR,tRN,tM; varying mat3 vR;',/* glsl */`
   vec3 a=texture(tC,vUv).rgb; vec3 n=normalize(texture(tN,vUv).rgb*2.-1.); vec3 N=normalize(vR*n); float s=vS.x;
   vec3 g=normalize(abs(N))+1e-3; g=g*g*g*g; g/=g.x+g.y+g.z; float big=smoothstep(.18,.5,s);
   if(big>.0){ vec3 d=texture(tR,vP.zy*.9).rgb*g.x+texture(tR,vP.xz*.9).rgb*g.y+texture(tR,vP.xy*.9).rgb*g.z; a=mix(a,a*(.35+d*3.2),big*.8);
     vec3 q=(texture(tRN,vP.zy*.9).rgb*2.-1.)*g.x+(texture(tRN,vP.xy*.9).rgb*2.-1.)*g.z; vec3 y=texture(tRN,vP.xz*.9).rgb*2.-1.; N=normalize(N+big*.55*(vec3(y.x,0.,y.y)*g.y+vec3(0.,q.y,q.x)*(1.-g.y))); }
   float nz=texture(tWave,vP.xz*.35+vP.y*.2).b; float mo=smoothstep(.62,1.05,N.y*.62+nz*.75+vI.a*.62-.38)*step(.01,vI.a)*smoothstep(-.1,.25,vP.y-wl(vP)+nz*.2-.05);
   vec3 ms=texture(tM,vP.xz*1.3).rgb; ms=mix(ms,vec3(dot(ms,vec3(.4))),.3)*vec3(.62,.95,.28)*1.05; a=mix(a*vI.rgb,ms,mo*.92);
   a=mix(a,a*vec3(.80,.92,.52),smoothstep(0.,-.3,vP.y-wl(vP))*(.15+.6*nz)*smoothstep(-.2,.7,N.y));
   float ao=mix(.16,1.,smoothstep(-.42,.42,vL.y+.1)); float wet=max(smoothstep(.55+nz*.5,.02,vP.y-wl(vP)),smoothstep(-6.5,-9.,vP.z)*smoothstep(4.6,3.6,abs(vP.x))*.9); a*=mix(1.,.60,wet*step(-.02,vP.y-wl(vP)));
   gl_FragColor=vec4(lit(vP,N,a,mix(mix(.75,.22,wet),.95,mo),ao,0.),1.);`,{tC:T.stones_c,tN:T.stones_n,tR:T.rock_c,tRN:T.rock_n,tM:T.moss_c},
   {vh:'varying mat3 vR;',vert:'vR=mat3(M[0].xyz/vS.x,M[1].xyz/vS.y,M[2].xyz/vS.z); if(vS.x<.0701) w.xyz=mix(w.xyz,M[3].xyz,smoothstep(cameraPosition.y<.15?6.:10.5,cameraPosition.y<.15?9.:16.,distance(M[3].xyz,cameraPosition)));'});
  for(let i=0;i<N;i++)for(const k of['hi','lo','peb'])if(list[i][k].length)inst(build(i,k=='hi'?9:3,k=='hi'?'hi':'lo'),m,list[i][k],k=='lo'?{far:99}:k=='peb'?{far:16}:{});
}
// soft contact shadow under every stone, plus where rocks break the surface (for foam)
export function contactMap(){
  const c=document.createElement('canvas');c.width=1024;c.height=4096;const g=c.getContext('2d');g.fillStyle='#000';g.fillRect(0,0,1024,4096);g.globalCompositeOperation='lighter';g.setTransform(1024/18,0,0,4096/96,512,87*4096/96);
  const X=x=>x,Z=z=>z,s=1,spot=(p,R,a,stops)=>{const G=g.createRadialGradient(X(p.x),Z(p.z),R*a,X(p.x),Z(p.z),R);stops.forEach(([o,k])=>G.addColorStop(o,`rgb(${k})`));g.fillStyle=G;g.fillRect(X(p.x)-R,Z(p.z)-R,2*R,2*R)};
  for(const p of place){spot(p,p.r*1.5*s,.3,[[0,'190,0,0'],[.5,'95,0,0'],[1,'0,0,0']]);const h=p.y-water(p.x,p.z);if(h+p.r*.5>0&&h-p.r*.6<0){spot(p,(p.r*1.25+.1)*s,.4,[[0,'0,200,0'],[1,'0,0,0']]);if(p.z<-6&&(p.z>-36||p.z<-37.5))for(let k=1;k<5;k++)spot({x:p.x+Math.sin(p.x*9+k)*.12*k,z:p.z+p.r*(.6+k*.75)},p.r*(1.0-.1*k)*s,0,[[0,`0,${120-k*22},0`],[1,'0,0,0']])}}
  const t=new THREE.CanvasTexture(c);t.flipY=false;t.anisotropy=4;return t;
}

// ---------- plants, rocks, wood
export const parts=g=>g.map(q=>{const c=q.g.clone();c.computeBoundingBox();return{g:c,m:q.m,name:q.name}});
export function recentre(gs,base=true){const b=new THREE.Box3();gs.forEach(g=>b.union(g.boundingBox));const c=b.getCenter(new V3());gs.forEach(g=>g.translate(-c.x,base?-b.min.y:-c.y,-c.z))}
export const leafMat=(m,tint=[1,1,1],lo=.30,sky=1)=>mat('uniform sampler2D tC,tN; uniform vec3 tint; uniform float uLo,uSkyF;',/* glsl */`
  vec4 t=texture(tC,vUv); float al=(t.a-.42)/max(fwidth(t.a),.001)+.5; if(uMode>.5)al=t.a-.4; if(al<.05)discard; float bk=gl_FrontFacing?1.:-1.; vec3 N=bumpN(normalize(vN)*bk,vP,vUv,texture(tN,vUv).rgb*2.-1.,1.);
  vec3 a=t.rgb*tint*vI.rgb; float ao=mix(uLo,1.,smoothstep(0.,.30,vL.y))*uSkyF;
  gl_FragColor=vec4(lit(vP,N,a,.58,ao,.85),clamp(al,0.,1.));`,{tC:m.map,tN:m.normalMap,tint:new V3(...tint),uLo:lo,uSkyF:sky},{side:THREE.DoubleSide,a2c:true,vert:SWAY});
// rock and wood. Rock has no seams to hide: its surface is laid on from three sides at once, fixed to the stone itself
export const TRI=/* glsl */`vec3 tw(vec3 n){ vec3 g=abs(n); g=g*g*g*g; return g/(g.x+g.y+g.z+1e-4); } vec3 triC(sampler2D t,vec3 p,vec3 g){ return texture(t,p.zy).rgb*g.x+texture(t,p.xz).rgb*g.y+texture(t,p.xy).rgb*g.z; }
 vec3 triN(sampler2D t,vec3 p,vec3 g,vec3 N,float k){ vec3 x=texture(t,p.zy).rgb*2.-1.,y=texture(t,p.xz).rgb*2.-1.,z=texture(t,p.xy).rgb*2.-1.; return normalize(N+k*(vec3(0.,x.y,x.x)*g.x+vec3(y.x,0.,y.y)*g.y+vec3(z.x,z.y,0.)*g.z)); }`;
export const scanMat=(m,T,moss=0,tint=[1,1,1])=>mat('uniform sampler2D tC,tN,tM,tMN; uniform vec3 tint; uniform float moss;'+(m.tri?TRI+'varying vec3 vK;':''),/* glsl */`
  ${m.tri?`vec3 g=tw(normalize(vK)),q=vL*vS.x*.62+vI.r*7.; vec3 a=triC(tC,q,g)*tint*vI.rgb*(.75+.6*texture(tNoise,q.xz*.31+q.y*.2).r); vec3 N=triN(tN,vP*.62,tw(normalize(vN)),normalize(vN),.9);`:`vec3 a=texture(tC,vUv).rgb*tint*vI.rgb; vec3 N=bumpN(normalize(vN),vP,vUv,texture(tN,vUv).rgb*2.-1.,1.);`} float nz=texture(tWave,vP.xz*.5+vP.y*.3).b;
  float mo=moss*smoothstep(.55,1.,N.y*.6+nz*.8); vec3 ms=texture(tM,vP.xz*1.6).rgb*vec3(.66,.90,.42)*1.1; a=mix(a,ms,mo); float wet=smoothstep(.5,.02,vP.y-wl(vP)); a*=mix(1.,.62,wet*step(-.02,vP.y-wl(vP)));
  if(mo>.02){ vec3 f=texture(tMN,vP.xz*1.6).rgb*2.-1.; N=normalize(N+mo*vec3(f.x,0.,f.y)*1.2); }
  gl_FragColor=vec4(lit(vP,N,a,mix(mix(.78,.34,wet),.95,mo),mix(.35,1.,smoothstep(-.45,.2,vL.y)),0.),1.);`,{tC:m.map,tN:m.normalMap,tM:T.moss_c,tMN:T.moss_n,tint:new V3(...tint.map((v,i)=>v*(m.k?m.k[i]:1))),moss},m.tri?{vh:'varying vec3 vK;',vert:'vK=normal;'}:{});
export const at=(x,z,s,dy=0)=>{const t=.8+rnd()*.35;return[mtx(x,bed(x,z)+dy-.02,z,rnd()*6.28,s,s,s,(rnd()-.5)*.25,(rnd()-.5)*.25),[t,t*(.95+rnd()*.1),t,0]]};
const clear=(x,z)=>place.every(p=>Math.hypot(p.x-x,p.z-z)>p.r*.8+.1);
function bank(n,z0,z1,d0,d1,s0,s1,dy){const L=[];for(let t=0;L.length<n&&t<n*30;t++){const z=z0+rnd()*(z1-z0),s=rnd()<.5?-1:1,x=cx(z)+s*(d0+Math.pow(rnd(),1.3)*(d1-d0));if(nearPath(x,z,1.15)||!clear(x,z))continue;L.push(at(x,z,s0+rnd()*(s1-s0),dy))}return L}
function drowned(n,s0,s1){const L=[];for(let t=0;L.length<n&&t<900;t++){const z=-8+rnd()*10.5,s=rnd()<.62?-1:1,x=cx(z)+s*(2.05+rnd()*1.75);if(bed(x,z)<-.45)L.push(at(x,z,s0+rnd()*(s1-s0),.02))}return L}
export function plants(G,T){
  const load=n=>{const p=parts(G[n]);p.forEach(q=>recentre([q.g]));return p};
  let p=load('fern_02');const fm=leafMat(p[0].m,[.95,1.05,.8]),near=[[5.9,6.6,1.7],[3.3,7.6,1.2],[6.3,4.6,1.9],[4.9,3.6,1.4],[-4.9,4.6,1.7],[-5.2,.9,1.9]].map(a=>at(...a));
  p.forEach((q,i)=>inst(q.g.clone(),fm,[...bank(i%3?44:60,-18,12,4.6,11,1.0,2.2),...(i==1||i==2?near.filter((_,j)=>j%2==i-1):[])]));
  // the gorge, planted up its sides
  const steep=(n,s0,s1)=>{const L=[];for(let t=0;L.length<n&&t<n*20;t++){const z=-9-rnd()*25,s=rnd()<.5?-1:1,x=cx(z)+s*(4.9+rnd()*8);if(!nearPath(x,z,1.2)&&clear(x,z))L.push(at(x,z,s0+rnd()*(s1-s0)))}return L};
  p.forEach(q=>inst(q.g.clone(),fm,steep(48,1.3,3.0),{far:45}));
  p.forEach(q=>inst(q.g.clone(),fm,bank(62,-84,-37,4.7,13,1.0,2.4),{far:60}));
  // the drowned garden: the same leaves, under water, leaning with the current
  const uf=leafMat(p[0].m,[.70,.82,.36]);p.forEach(q=>inst(q.g,uf,drowned(15,.7,1.4)));
  p=load('anthurium_botany_01');const am=leafMat(p[0].m,[.70,.80,.60]),um=leafMat(p[0].m,[.74,.80,.42]);p.slice(0,4).forEach(q=>inst(q.g.clone(),am,[...bank(11,-12,11,4.9,9,.9,1.6),...bank(16,-74,-38,4.8,9,1,1.9)]));p.forEach(q=>inst(q.g,um,drowned(15,.8,1.6)));
  p=load('calathea_orbifolia_01');const cm=leafMat(p[0].m,[.8,.95,.75]);p.slice(0,3).forEach(q=>inst(q.g,cm,[...bank(12,-8,11,4.7,8,1,1.7),...bank(14,-70,-40,4.8,8,1,1.8)]));
  p=load('weed_plant_02');const wm=leafMat(p[0].m);p.forEach(q=>inst(q.g,wm,[...bank(34,-6,11,4.3,7,1.1,2.4),...bank(60,-72,-37,4.3,7.5,1.1,2.4)]));
  p=parts(G.pachira_aquatica_01);const bark=p.filter(q=>/bark/.test(q.name)),lv=p.filter(q=>/leaves/.test(q.name)),lm=leafMat(lv[0].m,[.88,.98,.60],.55,2.0)/* bank shrubs face the open river: more sky reaches them than the forest floor */,bm=scanMat(bark[0].m,T,.2);
  for(let i=0;i<Math.min(lv.length,bark.length);i++){recentre([bark[i].g,lv[i].g]);const L=[...bank(i>1?13:9,-20,9,5.4,11,1.6,3.0),...steep(9,1.8,3.4),...bank(26,-80,-38,5.6,14,1.8,3.8).filter(([M])=>{const e=M.elements;return!hidesWeb(e[12],e[14],.3+.55*Math.hypot(e[0],e[1],e[2]))})];inst(lv[i].g,lm,L);inst(bark[i].g,bm,L)}
}
export function rocksAndWood(G,T){const w=[1,1,1,0];
  for(const[n,c]of[['rock_moss_set_02',3],['rock_moss_set_01',2]]){const p=parts(G[n]),m=scanMat(p[0].m,T,.75,[.60,.60,.56]);p.forEach(q=>{recentre([q.g],false);inst(q.g,m,bank(c,-20,8,4.6,9,.35,.8,.12))})}
  let p=parts(G.dead_tree_trunk_02),m=scanMat(p[0].m,T,.9,[.50,.46,.36]);recentre([p[0].g],false);
  inst(p[0].g,m,[[mtx(2.95,-1.12,-2.3,2.5,1.05,.62,.62,0,.30),w],[mtx(-6.6,.95,2.4,1.1,1.05),w],[mtx(-3.2,.2,-12,.5,1.2,1.2,1.2,0,-.1),w]]);
  p=parts(G.root_cluster_01);m=scanMat(p[0].m,T,.6,[.55,.5,.42]);recentre([p[0].g],false);inst(p[0].g,m,[[mtx(6.5,.75,-.6,4.4,.95),w],[mtx(-6.2,.8,-3.2,1.5,1.05),w]]);
}
export const crowns={L:[]}; // for trunks by the pool, only ever seen from above
export function trees(T){
  const P=[[7.6,3.4,.36],[6.9,-4.3,.42],[-6.9,-.6,.46],[-7.8,5.2,.34]];
  for(let t=0;P.length<34&&t<900;t++){const z=-40+rnd()*50,s=rnd()<.5?-1:1,x=cx(z)+s*(6.6+rnd()*10),r=.17+Math.pow(rnd(),2)*.30;if(!nearPath(x,z,1.6)&&z>-34&&(z>-12||Math.abs(x-cx(z))>12.5)&&P.every(p=>Math.hypot(p[0]-x,p[1]-z)>1.7))P.push([x,z,r])}
  const bm=mat('uniform sampler2D tC,tN,tM;',/* glsl */`vec2 q=vec2(vUv.x*3.,vUv.y); vec3 a=pow(texture(tC,q).rgb,vec3(1.5))*vec3(.78,.80,.66)*vI.r; vec3 N=bumpN(normalize(vN),vP,q,texture(tN,q).rgb*2.-1.,1.3); float nz=texture(tWave,vec2(vUv.x,vUv.y*.4)+vI.g).b;
   float mo=smoothstep(.55,.85,nz+.28*exp(-vL.y*.5)-.22*N.z); a=mix(a,texture(tM,q*1.4).rgb*vec3(.55,.85,.28),mo*.8); gl_FragColor=vec4(lit(vP,N,a,.8,mix(.35,1.,smoothstep(0.,.7,vL.y)),0.),1.);`,{tC:T.bark_c,tN:T.bark_n,tM:T.moss_c});
  for(let k=0;k<6;k++){const h=13,g=new THREE.CylinderGeometry(1,1,h,16,22,true),p=g.attributes.position,u=g.attributes.uv,w=[rnd()*6,rnd()*6],f=3+Math.floor(rnd()*3);
    for(let i=0;i<p.count;i++){const y=p.getY(i)+h/2,a=Math.atan2(p.getZ(i),p.getX(i)),fl=Math.exp(-y*2.4),b=Math.min(y/4,1),r=(1-y/h*.45)*(1+fl*1.1*(.45+.55*Math.max(0,Math.cos(a*f+w[0])))+.06*Math.sin(a*3+y*1.2));
      p.setXYZ(i,Math.cos(a)*r+Math.sin(y*.5+w[0])*.5*b,y-.25,Math.sin(a)*r+Math.sin(y*.37+w[1])*.5*b);u.setY(i,y*.42)}
    g.computeVertexNormals();inst(g,bm,P.filter((_,i)=>i%6==k).map(([x,z,r])=>[mtx(x,bed(x,z),z,rnd()*6,r,z<-6?.92:1,r,(rnd()-.5)*.14,(rnd()-.5)*.14),[.75+rnd()*.4,rnd(),1,0]]))}
  const card=t=>mat('uniform sampler2D tC;',/* glsl */`vec4 t=texture(tC,vUv,-.6); float al=min((t.a-.45)/max(fwidth(t.a),.001)+.5,1.); /* held to 1 first, or the frayed edges below never take */ al-=3.*smoothstep(.13,.03,min(vUv.x,1.-vUv.x)+(texture(tNoise,vUv*1.3+vI.r).r-.5)*.22); if(vI.a>.5){ al-=3.*smoothstep(.40,.30,vUv.y+(texture(tNoise,vUv*2.).r-.5)*.12); al-=3.*smoothstep(.64,.50,vUv.y)*step(t.g,t.r*1.08+.01); } /* the card's own trunk and limbs go: the real trunk below carries the crown */ if(al<.05||uMode>.5)discard; vec3 c=t.rgb*vI.rgb*vec3(1.5,1.62,1.15); if(vI.a<.5)c*=mix(.72,1.,smoothstep(.15,.42,vUv.y)); /* under its own crown a trunk stands in shade */ float g=max(dot(normalize(vP-uCam),normalize(vec3(.42,.5,-.8))),0.); c+=t.rgb*vec3(1.1,1.2,.4)*g*g*1.3;
    vec3 dd=vP-uCam; float L=length(dd); vec3 hz2=mix(c,hz(dd/L)*vec3(.80,.90,1.),1.-exp(-L*.0012)); /* on the plateau: haze grows with distance and never more than the far forest gets */
    gl_FragColor=vec4(mix(airFog(c,vP),hz2,uHigh),clamp(al,0.,1.));`,{tC:t},{side:THREE.DoubleSide,a2c:true,
    vert:'float hy=p.y+.5,gu=.55+.45*sin(uT*.37-M[3].x*.22+M[3].z*.10); w.xz+=vec2(.9,.35)*hy*hy*M[1][1]*.010*gu*(.6+.4*sin(uT*1.1+M[3].x*.7+M[3].z*.5)); /* the crowns lean a little with the gusts */'});
  const A=[],B=[],C=[];for(let i=0;i<46;i++){const z=-6-i*.95+rnd()*2,s=i%2?-1:1,d=(z<-13&&z>-36?12.5:8.2)+rnd()*9+(i%5==0?4:0),x=cx(z)+s*d,h=13+rnd()*8,t=.7+rnd()*.5;(rnd()<.5?A:B).push([mtx(x,bed(x,z)+h*.45,z,-s*.35+(rnd()-.5)*.5,h*1.15*(rnd()<.5?-1:1),h*1.15,1),[t,t*1.02,t*.9,0]])}
  for(const[x,z]of P){const h=10+rnd()*3,t=.7+rnd()*.4;for(const s of[1,-1])(z<-6?(rnd()<.5?A:B):crowns.L).push([mtx(x+(rnd()-.5),bed(x,z)+5+h*.42,z+s*.45,(rnd()-.5)*.8,h*(rnd()<.5?-1:1),h,1),[t,t*1.02,t*.9,1]])} // every trunk carries its own crown
  for(const[x,y,z,s,r,f]of[[6.6,5.2,-3.5,7,-.3,1],[-6.6,5.4,-5,7.5,.3,-1],[7.6,4.2,-9,8,-.2,1],[-7.8,5.0,-11,9,.2,-1],[4.4,6.3,-1.5,5,-.15,1]])C.push([mtx(x,y,z,r,s*f,s,1),[.85,.9,.75,0]]);
  {let k=9091;const q=()=>(k=(k*48271)%2147483647)/2147483647;/* leafy boughs low along both banks, so the forest reads full down to the ground */for(let i=0;i<26;i++){const z=-8-q()*26,sd=i%2?-1:1,x=cx(z)+sd*(9.5+q()*8),s=4+q()*2.5;C.push([mtx(x,bed(x,z)+s*.42+q()*1.5,z,-sd*.4+(q()-.5)*.6,s*(q()<.5?-1:1),s,1),[.62+q()*.25,.66+q()*.25,.52,0]])}} /* own numbers, so nothing else in the world moves */
  crowns.m=card(T.tree_a);inst(new THREE.PlaneGeometry(1,1),crowns.m,A);inst(new THREE.PlaneGeometry(1,1),card(T.tree_b),B);inst(new THREE.PlaneGeometry(1,1),card(T.bough),C);
  scene.add(dome());
}
export function dome(){const sky=new THREE.Mesh(new THREE.SphereGeometry(7000,48,24),mat('','if(uMode>.5)discard; gl_FragColor=vec4(backdrop(normalize(vP-uCam),0.),1.);',{},{side:THREE.BackSide,vert:'w.xyz+=cameraPosition;'}));sky.frustumCulled=false;sky.renderOrder=4;return sky
}

// ---------- ribbon grass
export function ribbons(){
  const g=new THREE.PlaneGeometry(1,1,2,12),L=[];g.translate(0,.5,0);
  for(let c=0;c<26;c++){const z=-7+rnd()*9.5,s=rnd()<.6?-1:1,x0=cx(z)+s*(1.7+rnd()*1.7);for(let i=0;i<20;i++){const x=x0+(rnd()-.5)*.5,zz=z+(rnd()-.5)*.5,h=.35+rnd()*.75,b=bed(x,zz);if(b>-.6)continue;L.push([mtx(x,b-.03,zz,rnd()*6.28,.012+rnd()*.012,Math.min(h,-b*.8),.02),[.7+rnd()*.5,.75+rnd()*.5,.6+rnd()*.5,rnd()]])}}
  inst(g,mat('',/* glsl */`float e=abs(vUv.x-.5)*2.; vec3 a=mix(vec3(.055,.075,.018),vec3(.19,.22,.050),vUv.y)*vI.rgb*(.8+.35*step(e,.16)+.15*sin(vUv.x*40.)); a=mix(a,vec3(.16,.11,.04),smoothstep(.8,1.,vUv.y)*vI.a); if(e>1.-pow(vUv.y,7.))discard;
    vec3 N=normalize(vN*(gl_FrontFacing?1.:-1.)+vec3(0,.5,0)); gl_FragColor=vec4(lit(vP,N,a,.4,mix(.3,1.,smoothstep(0.,.35,vUv.y)),1.),1.);`,{},{side:THREE.DoubleSide,
    vert:/* glsl */`float y=uv.y; float ph=aI.a*6.28+w.x*2.+w.z; w.z+=y*y*vS.y*(.55+.18*sin(uT*.9+ph-y*2.)); w.x+=y*y*vS.y*(.28*(aI.a-.5)+.14*sin(uT*1.2+ph-y*3.)); w.y-=y*y*y*vS.y*.22;`}),L);
}

// ---------- fish of Western Ghats streams. Three kinds, each with its own build, coat, size and way of going about:
// the red-line torpedo barb (Sahyadria denisonii), the Deccan mahseer (Tor khudree) and the Malabar danio (Devario malabaricus)
const shoal=[],fishI=[];
const KIND=[
 {n:34,k:1,eye:1,grid:'t*34.,y*11.',fin:/* glsl */`vec3 a=mix(vec3(.13,.13,.085),vec3(.20,.19,.13),ray); float al=mix(.55,.20,s)+.18*ray;
      if(k<2.5){ float b=smoothstep(.36,.52,s)*smoothstep(.92,.76,s)*smoothstep(.25,.6,u); a=mix(a,vec3(.012),b); float y=smoothstep(.76,.90,s)*smoothstep(.3,.7,u); a=mix(a,vec3(.62,.50,.08),y); al=max(al,max(b,y)*.9); }
      else if(k<4.5){ float r=smoothstep(.42,.12,u); a=mix(a,vec3(.60,.055,.025),r); al=max(al,r*.85); }`,
  coat:/* glsl */`vec3 back=vec3(.105,.115,.052),side=vec3(.50,.50,.43),a=mix(side,back,smoothstep(.030,.058,line)); a=mix(a,vec3(.66,.66,.60),smoothstep(-.03,-.07,line)); a*=1.-sc*.34*smoothstep(.40,.62,edge);
    float red=smoothstep(.004,.009,line)*smoothstep(.025,.019,line)*smoothstep(.56,.44,t); a=mix(a,vec3(.62,.045,.018),red*.95);
    float bl=smoothstep(-.016,-.011,line)*smoothstep(.006,.002,line); a=mix(a,vec3(.010,.012,.012),bl*.96);`,
  put:i=>{const far=i>=21?1:0;return{g:far,lag:Math.pow(rnd(),.8)*(far?.75:.85),dx:(rnd()-.5)*.34,dy:(rnd()-.5)*.36,dz:(rnd()-.5)*.62,s:.14+rnd()*.045}},beat:()=>9+rnd()*5},
 {n:5,k:1.10,eye:.62,barbel:true,grid:'t*25.,y*6.5',fin:/* glsl */`vec3 a=mix(vec3(.15,.085,.040),vec3(.34,.17,.075),ray); a=mix(a,vec3(.10,.085,.065),smoothstep(.55,1.,s)*.6); float al=mix(.85,.45,s)+.12*ray;`,
  coat:/* glsl */`vec3 back=vec3(.060,.056,.026),side=vec3(.42,.31,.115),a=mix(side,back,smoothstep(.004,.060,line)); a=mix(a,vec3(.60,.53,.38),smoothstep(-.02,-.065,line)); a*=.80+.40*rn*sc; a=mix(a,a*vec3(.20,.19,.17),sc*smoothstep(.36,.60,edge)*.80); a*=1.-.35*smoothstep(.28,.0,t); float red=0.,bl=0.;`,
  put:i=>({g:2,lag:[0,.34,.62,1.35,1.72][i],dx:[0,.26,-.20,.12,-.24][i],dy:[0,.10,-.08,.12,-.02][i],dz:[0,.22,.30,-.2,.12][i],s:[.62,.50,.56,.44,.52][i]}),beat:()=>3.6+rnd()*1.0},
 {n:26,k:1.22,eye:1.05,grid:'t*36.,y*12.',fin:/* glsl */`vec3 a=mix(vec3(.17,.16,.12),vec3(.34,.24,.12),ray); float al=mix(.42,.14,s)+.14*ray;`,
  coat:/* glsl */`vec3 back=vec3(.050,.085,.085),side=vec3(.20,.40,.54),a=mix(side,back,smoothstep(.030,.066,line)); a=mix(a,vec3(.70,.68,.62),smoothstep(-.030,-.060,line)); a*=1.-sc*.22*smoothstep(.40,.62,edge);
    float wob=.004*sin(z*31.+vI.x),tq=smoothstep(.20,.36,t),s1=smoothstep(.0045,.002,abs(line-.026+wob)),s2=smoothstep(.0055,.0025,abs(line-.006-wob)),s3=smoothstep(.0045,.002,abs(line+.014+wob)); float ye=max(max(s1,s2),s3)*tq; a=mix(a,vec3(.66,.50,.10),ye*.9); float red=ye*.6,bl=0.;`,
  put:i=>({g:3,lag:Math.pow(rnd(),.8)*1.0,dx:(rnd()-.5)*.42,dy:(rnd()-.5)*.20,dz:(rnd()-.5)*.5,s:.078+rnd()*.026}),beat:()=>14+rnd()*6}];
export const fish=()=>breed(KIND[0]),moreFish=()=>KIND.slice(1).forEach(breed);
function breed(sp){
  const L=44,A=18,v=[],uv=[],id=[]; // one body length from the nose (z .5) to the tail tips (z -.5)
  const K=[[0,.004,-.006],[.02,.022,-.026],[.06,.043,-.045],[.12,.063,-.062],[.2,.082,-.080],[.32,.096,-.098],[.45,.094,-.096],[.58,.075,-.074],[.70,.052,-.050],[.82,.034,-.033],[.92,.030,-.030],[1,.033,-.033]].map(([t,a,b])=>[t,a*sp.k,b*sp.k]);
  const prof=(t,c)=>{let i=0;while(i<K.length-2&&t>K[i+1][0])i++;const s=j=>{const a=K[Math.max(0,j-1)],b=K[Math.min(K.length-1,j+1)];return(b[c]-a[c])/(b[0]-a[0])},h=K[i+1][0]-K[i][0],u=(t-K[i][0])/h,w=u*u,q=w*u;return(2*q-3*w+1)*K[i][c]+(q-2*w+u)*h*s(i)+(3*w-2*q)*K[i+1][c]+(q-w)*h*s(i+1)};
  for(let i=0;i<=L;i++){const t=Math.pow(i/L,1.25),up=prof(t,1),lo=prof(t,2),m=(up+lo)/2,h=(up-lo)/2,w=h*(t<.2?.66:.66-.5*Math.min(1,(t-.2)/.75)*.9);for(let j=0;j<=A;j++){const a=j/A*6.2832;v.push(Math.sin(a)*w,m+Math.cos(a)*h,.5-t*.79);uv.push(t,Math.cos(a)*.5+.5)}}
  for(let i=0;i<L;i++)for(let j=0;j<A;j++){const a=i*(A+1)+j,b=a+A+1;id.push(a,b,a+1,a+1,b,b+1)}
  // a fin is a fan of rays from its root to its tip; uv = kind + across, along
  const fin=(kind,root,tip,bow=0,n=8,m=5)=>{[root,tip]=[root,tip].map(P=>P.map(p=>[p[0],p[1]*(kind===2?1:sp.k),p[2]]));const o=v.length/3,at=(P,u)=>{const f=u*(P.length-1),i=Math.min(P.length-2,Math.floor(f)),k=f-i;return P[i].map((c,j)=>c+(P[i+1][j]-c)*k)};
    for(let i=0;i<=n;i++){const a=at(root,i/n),b=at(tip,i/n);for(let j=0;j<=m;j++){const s=j/m;v.push(a[0]+(b[0]-a[0])*s+bow*s*s,a[1]+(b[1]-a[1])*s,a[2]+(b[2]-a[2])*s);uv.push(kind+.02+i/n*.96,s)}}
    for(let i=0;i<n;i++)for(let j=0;j<m;j++){const a=o+i*(m+1)+j,b=a+m+1;id.push(a,b,a+1,a+1,b,b+1)}};
  fin(2,[[0,0,-.275],[0,.029,-.285],[0,.029,-.285]],[[0,.030,-.395],[0,.085,-.47],[0,.128,-.50]]);fin(2,[[0,0,-.275],[0,-.029,-.285],[0,-.029,-.285]],[[0,-.030,-.395],[0,-.085,-.47],[0,-.128,-.50]]);
  fin(4,[[0,.086,.055],[0,.082,.02],[0,.062,-.065]],[[0,.182,-.005],[0,.150,-.045],[0,.090,-.105]]);
  fin(6,[[0,-.052,-.10],[0,-.040,-.155]],[[0,-.108,-.165],[0,-.060,-.205]]);
  for(const s of[1,-1]){fin(6,[[s*.044,-.030,.295],[s*.046,-.046,.285]],[[s*.085,-.050,.175],[s*.062,-.082,.190]],s*.02);fin(6,[[s*.020,-.088,.085],[s*.016,-.088,.060]],[[s*.045,-.135,.005],[s*.022,-.118,-.015]],s*.01);
    if(sp.barbel)fin(6,[[s*.016,-.020,.480],[s*.017,-.024,.474]],[[s*.030,-.062,.452],[s*.030,-.062,.450]],s*.006,1,5)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(v,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(id);g.computeVertexNormals();
  const m=mat('',/* glsl */`vec3 N=normalize(vN),V=normalize(uCam-vP); if(dot(N,V)<0.)N=-N; float dp=exp(-.5*max(-vP.y,0.));
    if(vUv.x>1.5){ float k=floor(vUv.x),u=fract(vUv.x),s=vUv.y; float ray=.5+.5*sin(u*(k<2.5?75.:60.)); ${sp.fin}
      gl_FragColor=vec4(lit(vP,N,a,.6,1.,1.)+a*.30*dp,al); return; }
    float t=vUv.x,y=vUv.y,z=.5-vL.z,h=vL.y; bool body=t>.235;
    vec2 q=vec2(${sp.grid}); q.x+=.5*mod(floor(q.y),2.); vec2 c=floor(q),f=fract(q)-.5; float rn=fract(sin(dot(c,vec2(12.98,78.2))+vI.x)*43758.5),edge=length(f*vec2(1.,.95)+vec2(.24,0.)),sc=body?smoothstep(.235,.30,t):0.;
    N=normalize(N+sc*.10*vec3(rn-.5,fract(rn*7.)-.5,fract(rn*13.)-.5)); // every scale sits at its own small angle, so the side glitters
    float line=h-(.012-.020*smoothstep(.05,.6,z)*.6);
    ${sp.coat}
    float gill=abs(z-(.175-.9*(h+.004)*(h+.004)*10.)); if(t<.3)a*=1.-.45*smoothstep(.006,.0,gill); a*=1.-.6*smoothstep(.0035,.001,abs(h+.010+z*.22))*step(z,.028);
    float ed=length(vec2(z-.072,h-.010))/${sp.eye.toFixed(2)},eye=smoothstep(.0235,.0215,ed); a=mix(a,vec3(.60,.52,.30)*(.6+.4*smoothstep(.012,.02,ed)),eye); a=mix(a,vec3(.004),smoothstep(.0135,.0120,ed));
    vec3 o=lit(vP,N,a,.34,mix(.65,1.,y),0.); vec3 R=reflect(-V,N); float silver=(1.-smoothstep(.02,.05,line))*(1.-bl)*(1.-red)*(1.-eye);
    o+=mix(vec3(.045,.060,.045),vec3(.42,.60,.50),smoothstep(-.35,.75,R.y))*(.10+.42*silver)*a*1.9*dp; // a silver side is a mirror: it shows the water around it
    o+=vec3(2.6,2.5,1.9)*a*silver*pow(max(dot(R,normalize(vec3(.28,.92,-.20))),0.),14.)*dp*(.5+rn); o+=.9*smoothstep(.0045,.002,length(vec2(z-.067,h-.017)))*dp; gl_FragColor=vec4(o,1.);`,{},
   {side:THREE.DoubleSide,a2c:true,vert:/* glsl */`float b=.5-position.z; vec3 q=position; float go=.55+.45*sin(uT*.9+aI.x*3.); q.x+=(.003+b*b*(uv.x>1.5&&uv.x<3.?.105:.088))*go*sin(uT*aI.y-b*5.6+aI.x); w=M*vec4(q,1.);`});
  const I=[],b=fishI.length;for(let i=0;i<sp.n;i++){shoal.push({...sp.put(i),b,i,o:rnd()*9});I.push([new THREE.Matrix4(),[rnd()*6,sp.beat(),0,0]])}
  fishI.push(inst(g,m,I,{whole:true}));
}
const fM=new THREE.Matrix4(),fL=new THREE.Matrix4(),fQ=new THREE.Quaternion(),fa=new V3(),fb=new V3(),fs=new V3(),Y=new V3(0,1,0);
// each company follows its own slow loop through the pool; each fish keeps its own place in it and drifts a little
const LOOP=[[-.12,-.84,-.95,.90,.62,.20,0],[.25,-.96,-3.3,1.25,.8,-.13,2.6],[.10,-1.10,-1.75,1.25,.95,.085,1.2],[.0,-.50,-1.7,.85,.75,-.21,.5]];
const where=(f,T,o)=>{const[x,y,z,rx,rz,v,a0]=LOOP[f.g],a=a0+T*v-Math.sign(v)*f.lag+.10*Math.sin(T*.37+f.o);return o.set(x+Math.sin(a)*rx+f.dx+.05*Math.sin(T*.41+f.o*3),y+.10*Math.sin(a*2+1)+f.dy+.03*Math.sin(T*.53+f.o*2),z+Math.cos(a)*rz+f.dz+.06*Math.sin(T*.29+f.o*5))};
export const fishes=()=>fishI;
export function swim(t){shoal.forEach(f=>{where(f,t,fa);where(f,t+.15,fb);fb.y=fa.y+(fb.y-fa.y)*.6;fL.lookAt(fb,fa,Y);fQ.setFromRotationMatrix(fL);fM.compose(fa,fQ,fs.setScalar(f.s));fishI[f.b].setMatrixAt(f.i,fM)});for(const m of fishI)m.instanceMatrix.needsUpdate=true}

// ---------- drifting specks, and the air the lens drags under: it rises for two seconds and is gone. Still water makes no other bubbles.
export let specks;
let wasY=1;export function dip(c,t){const u=specks.material.uniforms;if(wasY>=0&&c.y<0){u.uB.value=t;u.uO.value.copy(c)}if(c.y>0)u.uB.value=-99;wasY=c.y}
export function drift(){
  const n=900,p=new Float32Array(n*3),q=new Float32Array(n*2);for(let i=0;i<n;i++){const b=i<60;p.set(b?[(rnd()-.5)*.8,-rnd()*.22,-.25-rnd()*.7]:[(rnd()-.5)*5,rnd(),4-rnd()*8],i*3);q.set([b?1:0,rnd()],i*2)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(p,3));g.setAttribute('aQ',new THREE.BufferAttribute(q,2));
  specks=new THREE.Points(g,new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{...U,uB:{value:-99},uO:{value:new V3()}},vertexShader:/* glsl */`uniform float uT,uPx,uB; uniform vec3 uO; attribute vec2 aQ; varying vec2 vQ; varying float vA; void main(){ vQ=aQ; vec3 p=position; float s;
    if(aQ.x>.5){ float a=uT-uB; s=.0008+.0024*aQ.y*aQ.y*aQ.y; p.y+=uO.y-.03+a*(.07+.12*aQ.y); p.xz+=uO.xz+.012*vec2(sin(uT*9.+aQ.y*40.),cos(uT*7.+aQ.y*90.)); vA=step(p.y,-.012)*smoothstep(2.2,1.2,a)*step(0.,a); }
    else { p.y=-.08-p.y*1.7; p.z+=mod(uT*.05+aQ.y*8.,8.)-4.; p.x+=.1*sin(uT*.3+aQ.y*30.); s=.0016+.0022*aQ.y; vA=.5; }
    vec4 v=viewMatrix*vec4(p,1.); gl_Position=projectionMatrix*v; float z=-v.z; gl_PointSize=clamp(s*uPx/max(z,.1),1.,46.); vA*=smoothstep(.12,.35,z)*smoothstep(6.,2.,z); }`,
   fragmentShader:/* glsl */`precision highp float; varying vec2 vQ; varying float vA; uniform float uMode; void main(){ if(uMode>.5)discard; vec2 c=gl_PointCoord*2.-1.; float r=length(c); if(r>1.)discard;
    if(vQ.x>.5){ float e=smoothstep(.55,.97,r)*smoothstep(1.,.93,r); float h=smoothstep(.3,.0,length(c-vec2(-.35,-.4))); gl_FragColor=vec4(vec3(.65,.85,.75),vA*(e*.30+h*.8+.04)); } else gl_FragColor=vec4(vec3(.5,.6,.42),vA*.45*(1.-r*r)); }`}));
  specks.frustumCulled=false;specks.renderOrder=5;scene.add(specks);
}
