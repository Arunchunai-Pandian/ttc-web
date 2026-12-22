// The first thing seen, so the first thing made: the sky is sent to be prepared before anything else in the world is even worked out.
import * as THREE from 'three';
import * as Gen from './gen.js';
export const canvas=document.getElementById('gl');
export const R=new THREE.WebGLRenderer({canvas,antialias:false,alpha:false,powerPreference:'high-performance',stencil:false});
R.autoClear=false;R.info.autoReset=false;R.outputColorSpace=THREE.LinearSRGBColorSpace;R.toneMapping=THREE.NoToneMapping;
Gen.setup(R,Math.min(8,R.capabilities.getMaxAnisotropy()));
// ---------- two tiling volumes of noise, made once on the graphics card: the large rounded billows of a cumulus, and the fine erosion at its edges
const VOLV='varying vec2 vU; void main(){ vU=uv; gl_Position=vec4(position.xy,0.,1.); }';
const VOLF=/* glsl */`precision highp float; varying vec2 vU; uniform float uZ3; uniform int uMode;
uvec3 pcg(uvec3 v){ v=v*1664525u+1013904223u; v.x+=v.y*v.z; v.y+=v.z*v.x; v.z+=v.x*v.y; v^=v>>16u; v.x+=v.y*v.z; v.y+=v.z*v.x; v.z+=v.x*v.y; return v; }
vec3 rnd(ivec3 c,int P){ return vec3(pcg(uvec3((c%P+P)%P)+uvec3(17u,59u,113u)*uint(P)))/4294967295.; }
float wor(vec3 p,int P){ vec3 q=p*float(P); ivec3 i=ivec3(floor(q)); vec3 f=fract(q); float d=9.; for(int z=-1;z<2;z++)for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){ ivec3 o=ivec3(x,y,z); vec3 r=vec3(o)+rnd(i+o,P)-f; d=min(d,dot(r,r)); } return 1.-clamp(sqrt(d),0.,1.); }
float per(vec3 p,int P){ vec3 q=p*float(P); ivec3 i=ivec3(floor(q)); vec3 f=fract(q),w=f*f*f*(f*(f*6.-15.)+10.); float r[8]; for(int k=0;k<8;k++){ ivec3 o=ivec3(k&1,(k>>1)&1,k>>2); vec3 g=normalize(rnd(i+o,P)*2.-1.); r[k]=dot(g,f-vec3(o)); }
  return mix(mix(mix(r[0],r[1],w.x),mix(r[2],r[3],w.x),w.y),mix(mix(r[4],r[5],w.x),mix(r[6],r[7],w.x),w.y),w.z); }
float wfb(vec3 p,int P){ return wor(p,P)*.625+wor(p,P*2)*.25+wor(p,P*4)*.125; }
void main(){ vec3 p=vec3(vU,uZ3);
  if(uMode==0){ float pf=0.,a=1.,n=0.; for(int k=0;k<4;k++){ pf+=a*per(p,4<<k); n+=a; a*=.5; } pf=pf/n*.5+.5; float w=wfb(p,4); float pw=clamp(w+(pf-0.)*(1.-w)/1.,0.,1.); pw=clamp((pf-(w-1.))/(1.-(w-1.)),0.,1.);
    gl_FragColor=vec4(pw,wfb(p,4),wfb(p,8),wfb(p,16)); }
  else gl_FragColor=vec4(wfb(p,2),wfb(p,4),wfb(p,8),1.); }`;
const volMat=new THREE.ShaderMaterial({vertexShader:VOLV,fragmentShader:VOLF,uniforms:{uZ3:{value:0},uMode:{value:0}},depthTest:false,depthWrite:false});
const volQ=new THREE.Mesh(new THREE.PlaneGeometry(2,2),volMat),volS=new THREE.Scene(),volC=new THREE.Camera();volQ.frustumCulled=false;volS.add(volQ);
function vol(n,mode){const t=new THREE.WebGL3DRenderTarget(n,n,n,{depthBuffer:false});const x=t.texture;x.wrapS=x.wrapT=x.wrapR=THREE.RepeatWrapping;x.minFilter=x.magFilter=THREE.LinearFilter;x.generateMipmaps=false;
  volMat.uniforms.uMode.value=mode;for(let z=0;z<n;z++){volMat.uniforms.uZ3.value=(z+.5)/n;R.setRenderTarget(t,z);R.render(volS,volC)}R.setRenderTarget(null);x.userData.rt=t;return x}
// ---------- the sky: a layer of fair-weather cumulus, marched through once from the ground, lit by the one sun as light really passes through cloud
const SKY=/* glsl */`precision highp sampler3D; uniform vec3 uSun; uniform sampler3D tA,tB; uniform vec4 uK,uH,uL; uniform vec2 uO; uniform float uE;
float rm(float v,float a,float b,float c,float d){ return c+(v-a)/(b-a)*(d-c); }
float cov(vec2 x){ x+=vec2(4.2,1.3)+uO; float a=.5,r=0.; for(int i=0;i<3+uZ;i++){ r+=a*gn(x*uK.y,ivec2(99999),5+i); x=mat2(1.6,1.2,-1.2,1.6)*x+3.1; a*=.5; } return clamp(r*1.8+uK.x,0.,1.); }
/* textureLod, not texture: sampled inside a loop that can stop early, plain texture() is miscompiled on Windows */
float den(vec3 p,bool fine){ float h=(p.y-1.)/uL.w; if(h<0.||h>1.)return 0.; float c=cov(p.xz); if(c<=0.)return 0.;
  float top=.30+.70*c; float hp=smoothstep(0.,.07,h)*(1.-smoothstep(top*.55,top,h));
  vec4 n=textureLod(tA,p*uL.x,0.); float w=n.g*.625+n.b*.25+n.a*.125; float s=rm(n.r,w-1.,1.,0.,1.);
  float b=clamp(rm(s*hp,1.-c,1.,0.,1.),0.,1.)*c; if(!fine||b<=0.)return b;
  vec3 e=textureLod(tB,p*uL.y,0.).rgb; float f=e.r*.625+e.g*.25+e.b*.125; f=mix(f,1.-f,clamp(h*5.,0.,1.));
  return clamp(rm(b,f*uK.z,1.,0.,1.),0.,1.); }
float hg(float m,float g){ float q=1.+g*g-2.*g*m; return (1.-g*g)/(12.566*q*sqrt(q)); }
void main(){ vec2 u=gl_FragCoord.xy/uR; float az=(u.x-.64)*3.14159,el=u.y*uE*3.14159; vec3 d=vec3(-sin(az)*cos(el),sin(el),cos(az)*cos(el));
  vec3 c=mix(vec3(.165,.195,.34),vec3(.045,.085,.275),smoothstep(.0,.62,d.y)); c=mix(c,vec3(.37,.355,.40),exp(-d.y*13.)*.85);
  float dy=max(d.y,.012),t0=1./dy,t1=min((1.+uL.w)/dy,t0+uL.z); const int N=72; float st=(t1-t0)/float(N),t=t0+st*h1(ivec3(gl_FragCoord.xy,1)); float T=1.; vec3 L=vec3(0.);
  float mu=dot(d,uSun),ph=mix(hg(mu,.75),hg(mu,-.15),.55)*12.566; vec3 sunC=vec3(1.,.96,.90)*uH.w; float sg=uK.w;
  for(int i=0;i<N+uZ;i++){ vec3 p=d*t; float q=den(p,true); if(q>.002){
      float od=0.,ls=.035; vec3 lp=p; for(int k=0;k<6+uZ;k++){ lp+=uSun*ls; od+=den(lp,false)*ls; ls*=1.45; }
      float h=clamp((p.y-1.)/uL.w,0.,1.); float ms=0.,a=1.,b=1.,g=1.; for(int o=0;o<3+uZ;o++){ ms+=a*exp(-od*sg*b)*mix(hg(mu,.75*g),hg(mu,-.15*g),.55)*12.566; a*=.5; b*=.4; g*=.5; }
      float pw=1.-exp(-q*sg*.12*2.); vec3 amb=mix(vec3(.20,.23,.30),vec3(.46,.50,.60),h)*uH.z;
      vec3 S=(sunC*ms*mix(.6,1.,pw)+amb);
      float ex=q*sg,tr=exp(-ex*st); float f=1.-exp(-t*uH.x); vec3 Si=mix(S,c,f)*(1.-tr); L+=T*Si; T*=tr; if(T<.01)break; }
    t+=st; }
  c=c*T+L; gl_FragColor=vec4(c,1.); }`;
let A,B;
export const skyReady=(async()=>{await Promise.all([Gen.warm(SKY),R.compileAsync(volS,volC)]);A=vol(128,0);B=vol(32,1)})();
// tuned against the treetop sky approved in the photo version: cover by height and cloud brightness measured against it
export const sky=sun=>{const t=Gen.draw(SKY,Gen.rt(2048,1728,{srgb:true,clamp:true}),{uSun:sun,tA:A,tB:B,uO:new THREE.Vector2(-.75,.3)/* placed so a cloud drifts through the opening view, on phones too */,uE:.5,uK:new THREE.Vector4(.12,.50,.40,65.),uH:new THREE.Vector4(.07,0.,.75,.9),uL:new THREE.Vector4(.85,4.,16.,.9)},36);A.userData.rt.dispose();B.userData.rt.dispose();return t}; /* the noise is needed for this one draw only */
