import * as T from 'three';
const {sin,cos,sqrt,PI,pow}=Math;
function fishShape(){
 const xyz=[],uv=[],region=[],idx=[];
 function grids(m,n,kind,fn){
   let offset=region.length;
   for(let j=0;j<=n;j++)for(let i=0;i<=m;i++){
     const u=i/m,v=j/n;
     xyz.push(...fn(u,v));uv.push(u,v);region.push(kind);
     const k=offset+j*(m+1)+i;
     if(i*j)idx.push(k-m-2,k-1,k,k-m-2,k,k-m-1);
   }
 }
 function radius(u){return .145*pow(Math.max(0,sin(u*PI)),.76)*(1.25-.75*u)+.032*pow(u,6)+.009*(1-u)}
 function mid(u){return .018*sin(PI*u*1.8)}
 grids(40,24,0,(u,v)=>{
   const a=v*PI*2,b=radius(u);
   return [.44-.78*u,mid(u)+b*sin(a),b*.53*cos(a)];
 });
 // Crescent caudal fin and paired membranes with divergent fin rays.
 grids(15,18,1,(u,v)=>{
   let y=v*2-1;
   return [-.309-u*(.117+.138*pow(Math.abs(y),1.58)),mid(1)+y*(.032+.125*pow(u,.87)),.009*y*y*u];
 });
 for(let side of [-1,1]){
   grids(22,6,2,(u,v)=>{
     const q=(side>0?.238:.52)+u*(side>0?.57:.32);
     let l=pow(sin(PI*u),.68)*v;
     return [.44-.78*q-l*.086,mid(q)+side*(radius(q)*.905+l*(side>0?.089:.063)),.002*sin(9*u)*v]});
   grids(10,6,3,(u,v)=>[.182-.21*u,-.002-u*(.053+.044*(v-.5))+.055*sin(PI*u)*(v-.5),side*(.052+.083*u)]);
   grids(10,6,3,(u,v)=>[.095-.119*u,-.099-.104*u+.051*u*v,side*(.02+.041*u)]);
 }
 const g=new T.BufferGeometry();
 for(let [name,data,n] of [['position',xyz,3],['uv',uv,2],['kind',region,1]])g.setAttribute(name,new T.Float32BufferAttribute(data,n));
 g.setIndex(idx);g.computeVertexNormals();
 return g;
}
const vert=`
attribute float kind;
attribute vec3 traits;
uniform float time;
varying vec3 N,P,local,prop;
varying float fin;
varying vec2 st;
void main(){
 vec3 p=position;
 float u=(1.-smoothstep(-.6,.25,p.x));
 float a=traits.y+time*traits.x+6.*p.x;
 // A travelling bend develops behind the gill plate. The head stays almost steady.
 float envelope=u*u;
 p.z+=sin(a)*(.004+.119*envelope);
 p.x+=.022*envelope*cos(a)*cos(a);
 p.y+=.013*u*cos(a*.5);
 if(kind>2.5){
  float stroke=sin(a*1.18+sign(position.z)*.46);
  p.z+=sign(position.z)*stroke*.04*uv.x;
  p.y+=.026*uv.x*cos(a*1.18);
 }
 if(kind>1.5&&kind<2.5)p.z+=.011*uv.y*sin(a+uv.x*3.);
 if(kind>.5&&kind<1.5)p.z+=.017*uv.x*sin(a+uv.y*2.);
 vec3 norm=normal;
 norm.x+=norm.z*u*(.4*sin(a)-.52*u*cos(a));
 N=normalize(mat3(instanceMatrix)*norm);
 vec4 world=instanceMatrix*vec4(p,1.);
 P=world.xyz;local=position;prop=traits;fin=kind;st=uv;
 gl_Position=projectionMatrix*viewMatrix*world;
}`;
const frag=`
uniform float sun;
uniform float time;
varying vec3 N,P,local,prop;
varying float fin;
varying vec2 st;
void main(){
 vec3 V=normalize(cameraPosition-P),n=normalize(N);if(dot(n,V)<0.)n=-n;
 float side=dot(n,V);
 float x=P.x+.106*(3.17-P.y);
 float beam=exp(-.24*x*x-.16*P.z*P.z);
 float shade=.68+.22*sin(7.*x+sin(4.*P.z+time))+.1*cos(17.*x-1.5*time);
 float atten=smoothstep(-3.5,.55,P.z)*.67+.33;
 float z=prop.z;
 vec3 red=mix(vec3(.95,.109,.017),vec3(1.,.43,.034),z);
 vec3 belly=vec3(1.,.61,.31);
 vec3 gleam=vec3(1.,.73,.24);
 if(z>.71){red=vec3(.72,.34,.22);belly=vec3(.92,.88,.76);gleam=vec3(1.,.91,.71);}
 if(z>.85){red=vec3(.016,.41,.51);belly=vec3(.66,.88,.96);gleam=vec3(.47,.96,1.);}
 vec3 color;
 if(fin<.5){
   vec3 L=normalize(vec3(-.22,1.,-.12));
   float lam=dot(n,L);
   // Staggered scale rows fade out when each scale covers less than a pixel.
   float flank=1.-smoothstep(.15,.22,local.x);
   float line=.014+.017*sin(6.*local.x);
   vec2 q=vec2(local.x,local.y-line)*vec2(29.,37.);
   float detail=1.-smoothstep(.48,1.24,length(fwidth(q)));
   q.x+=.5*mod(floor(q.y),2.);
   vec2 tile=fract(q)-.5;
   float seam=tile.x+.78*tile.y*tile.y;
   float scales=(smoothstep(.21,.43,seam)-.29)*detail*flank;
   float bar=exp(-abs(local.y-line)*93.)*flank;
   float glint=pow(max(0.,dot(normalize(L+V),n)),26.);
   float edge=pow(max(0.,1.-side),2.);
   color=mix(red,belly,(1.-smoothstep(-.151,.015,local.y)));
   color*=.79+.37*lam+.133*scales+.105*cos(32.*local.y);
   color*=1.-.23*smoothstep(.028,.137,local.y);
   color+=mix(gleam,vec3(.61,.93,1.),.48)*(.18*bar+.085*scales);
   color+=vec3(.031,.085,.11)*max(lam,0.);
   color+=gleam*(.85*smoothstep(.21,.95,lam)+.39*edge);
   color+=vec3(1.,.94,.78)*(glint*.98+smoothstep(.73,1.,lam)*.82);
   color+=belly*(.32*max(-lam,0.));
   float gill=length((local.xy-vec2(.337,.02))*vec2(1.23,1.));
   float plate=1.-smoothstep(.135,.154,gill);
   color+=gleam*plate*(.025+.13*glint);
   float lip=local.y+.003+.24*(local.x-.435);
   color*=1.-.64*(1.-smoothstep(.001,.008,abs(lip)))*smoothstep(.355,.39,local.x);
   color*=1.-.39*(1.-smoothstep(.0,.012,abs(gill-.143)))*smoothstep(.13,.23,local.x);
   vec2 e=local.xy-vec2(.323,.033);
   float eye=length(e);
   color=mix(color,vec3(.047,.031,.026),1.-smoothstep(.028,.034,eye));
   color=mix(color,gleam*(.82+.17*sin(atan(e.y,e.x)*12.)),1.-smoothstep(.023,.028,eye));
   color=mix(color,vec3(.032,.016,.014),1.-smoothstep(.015,.021,eye));
   color+=vec3(.9)*(1.-smoothstep(.002,.01,length(e-vec2(.006,.009))));
 }else{
   float line=fin<1.5?st.y:st.x;
   float f=fin<1.5?st.x:st.y;
   float ray=sin(line*89.+f*1.3);
   float rays=ray*(1.-smoothstep(.03,.12,fwidth(line)));
   color=mix(red,gleam,.27+.47*f)*(.79+.245*rays+.29*f);
   color=mix(color,vec3(.11,.39,.48),.21*f*f);
   color+=gleam*.16*smoothstep(.92,1.,f);
   if(fin>2.5)color*=.83;
 }
 color*=.59+beam*(.38+shade*.44);
 color*=vec3(.87,.96,1.);
 color+=vec3(.01,.065,.105)*(.44+.56*beam);
 color=mix(vec3(.015,.136,.20),color,atten*(.82+.18*beam));
 vec3 moon=color*vec3(.105,.125,.145)+vec3(.003,.026,.048)*(.25+max(n.y,0.));
 moon+=vec3(.008,.029,.05)*pow(1.-clamp(side,0.,1.),3.);
 color=mix(moon,color,sun);
 gl_FragColor=vec4(color,1.);
}`;
// Positions and velocity are world-space, never tied to the screen-space path of a scroll tween.
const V=T.Vector3,clamp=T.MathUtils.clamp,lerp=T.MathUtils.lerp;
const ease=x=>{x=clamp(x,0,1);return x*x*(3-2*x)};
export function shoal(scene,U,random){
 const g=fishShape(),N=39,fish=[],marks=[];
 const mesh=new T.InstancedMesh(g,new T.ShaderMaterial({uniforms:U,vertexShader:vert,fragmentShader:frag,side:T.DoubleSide}),N);
 const dummy=new T.Object3D(),matrix=new T.Matrix4();
 for(let i=0;i<N;i++){
   const a=random()*6.283,depth=(random()-.62)*4.5;
   const size=(i%12===2?.94:.44+.32*random())*(i>28?.69:1);
   const tint=i%7===0?.98:i%6===1?.78:random()*.61;
   const cadence=7.3+random()*3;
   const yaw=random()<.46?.25:PI-.25;
   fish.push({i,a,size,tint,cadence,p:new V(),v:new V(cos(yaw),.08*sin(a),-sin(yaw)),force:new V(),yaw,pitch:0,
     cruise:.61+.5*random(),depth,home:random(),lane:random(),orbit:i%8===0?-1:1,radius:.62+.47*random(),
     focus:0,far:0,beat:a,roll:0,speed:1});
   marks.push(0,a,tint);
 }
 const attr=new T.InstancedBufferAttribute(new Float32Array(marks),3);
 g.setAttribute('traits',attr);mesh.frustumCulled=false;scene.add(mesh);
 let old=null,clock=0;
 function adapt(L){
  const {W,H,ax,ay}=L;
  for(const d of fish){
   if(!old){
    d.p.set((.075+d.home*.85-ax)*W,(ay-.19-.56*d.lane)*H*(1-d.depth/13),d.depth);
    d.v.multiplyScalar(d.cruise);
   }else{
    d.p.x*=W/old.W;d.p.y*=H/old.H;
   }
  }
  old={W,H};
 }
 const sep=new V(),ali=new V(),com=new V(),delta=new V(),des=new V(),cur=new V();
 function step(dt,L,light,input){
  clock+=dt;
  const {W,H,ax,ay,phone}=L;
  const R=Math.min(2.18,W*(phone?.302:.112)),ry=phone?1.57:1.64;
  for(const d of fish){
   const p=d.p,v=d.v,A=d.a,t=clock,join=ease((light-.055-.095*d.home)/.62);
   const force=d.force.set(0,0,0);
   sep.set(0,0,0);ali.set(0,0,0);com.set(0,0,0);
   let total=0;
   for(const b of fish){
     if(b===d)continue;
     delta.subVectors(p,b.p);
     const q=delta.lengthSq();
     if(q>4.84)continue;
     const dist=sqrt(q)+.00001;
     const r=(d.size+b.size)*.45+.14;
     if(dist<r)sep.addScaledVector(delta,(r-dist)/(r*dist));
     const weight=1-dist/2.2;
     ali.addScaledVector(b.v,weight);com.addScaledVector(b.p,weight);total+=weight;
   }
   if(total>.001){
     ali.multiplyScalar(1/total).sub(v);com.multiplyScalar(1/total).sub(p);
     force.addScaledVector(ali,.39).addScaledVector(com,.17);
   }
   const xpos=p.x/R,zpos=p.z/1.64,rho=Math.hypot(xpos,zpos)+.001;
   const wandering=.16*sin(.73*t+A)+.1*sin(t*.39+d.i);
   const layer=(.5-d.lane)*ry*1.75+.34*sin(t*.57+A)+.15*sin(1.1*t+d.i);
   const driftX=.215*sin(t*.51)+.16*sin(t*.85+A);
   const outside=Math.max(0,Math.hypot(p.x-driftX,p.z)-R);
   const chase=Math.min(1,outside/2.65);
   const cruise=d.cruise*(.94+.13*sin(.71*t+A));
   // A broad circulating current curves back toward the light. Each swimmer keeps its own speed.
   const radial=clamp((d.radius-rho)*1.22,-1.43,1.35);
   const pull=clamp((outside-.32)*.96,0,Math.max(2.5,W*.21));
   const tangent=d.orbit*cruise*(1-.65*chase);
   des.set((zpos*tangent+xpos*radial)/rho+driftX*.6,
    (layer-p.y)*.96+.12*cos(.54*t+A),
    (-xpos*tangent+zpos*radial)/rho+wandering);
   if(outside>.12){
     cur.set(driftX-p.x,(layer-p.y)*.21,-p.z).normalize();
     des.addScaledVector(cur,pull);
   }
   // Free swim before the reveal, with smooth boundary steering at the camera frustum.
   const limit=(1-p.z/13),left=(-ax+.065)*W*limit,right=(.935-ax)*W*limit;
   const upper=(ay-.16)*H*limit,lower=(ay-.77)*H*limit;
   const dir=d.v.x>=0?1:-1;
   cur.set(dir*cruise+.23*sin(.31*t+A),.26*cos(.54*t+A)+.096*((ay-.445+.52*(.5-d.lane))*H-p.y),.43*sin(.54*t+A)-p.z*.29);
   if(p.x<left+1.25)cur.x+=1.85*(left+1.25-p.x);
   if(p.x>right-1.25)cur.x-=1.85*(p.x-right+1.25);
   if(p.y<lower+.51)cur.y+=lower+.51-p.y;
   if(p.y>upper-.51)cur.y-=p.y-upper+.51;
   des.lerp(cur,1-join);
   if(input.follow>0){
     const angle=t*(.64+.19*d.home)+A;
     const radius=.38+1.13*d.home;
     cur.set(input.target.x+radius*cos(angle)-p.x,input.target.y+.71*layer-p.y, .4+radius*sin(angle)-p.z);
     cur.multiplyScalar(2.8).clampLength(0,3.7+d.home);
     des.lerp(cur,input.follow);
     d.focus=0;
   }
   if(d.focus>0){
    if(!input.active||input.burst>0)d.focus=Math.min(.25,d.focus);
    d.focus-=dt;
    const focus=input.target;
    const theta=t*1.18+A;
    cur.set(focus.x+.45*cos(theta)-p.x,focus.y+.24*sin(theta)-p.y,1.32+.49*sin(theta)-p.z);
    cur.multiplyScalar(2.22).clampLength(0,2.45);
    des.lerp(cur,ease(d.focus/.75));
   }
   if(input.burst>0&&!input.follow){
     delta.subVectors(p,input.target);delta.z*=.54;
     const repel=ease(1-delta.length()/2.25);
     des.addScaledVector(delta.normalize(),repel*3.9*input.burst);
   }
   // A soft edge, independent of the fish heading, preserves clear water behind the type.
   if(join>.2&&outside<1.8){
    if(phone)des.y+=join*Math.max(0,-H*.122-p.y)*1.24;
    else des.x+=join*Math.max(0,-W*.108*limit-p.x)*1.24;
   }
   force.addScaledVector(des.sub(v),join>0?3.8:1.9).addScaledVector(sep,5.6);
   force.clampLength(0,3.9+chase*join*7.1);
  }
  for(const d of fish){
   d.v.addScaledVector(d.force,dt);
   // Integrate the steering in yaw and pitch, preventing instantaneous reversals.
   const yaw=Math.atan2(-d.v.z,d.v.x);
   let turn=Math.atan2(sin(yaw-d.yaw),cos(yaw-d.yaw));
   let speed=d.v.length();
   if(speed<.13){d.v.z+=.12*dt;turn=.12}
   d.yaw+=clamp(turn,-2.95*dt,2.95*dt);
   d.pitch+=clamp(Math.atan2(d.v.y,Math.hypot(d.v.x,d.v.z))-d.pitch,-1.54*dt,1.54*dt);
   d.pitch=clamp(d.pitch,-.68,.68);
   d.roll=lerp(d.roll,clamp(turn*1.7,-.39,.39),1-Math.exp(-5*dt));
   d.speed=lerp(d.speed,Math.max(.27,speed),1-Math.exp(-9*dt));
   const move=dt*d.speed;
   d.p.x+=move*cos(d.yaw)*cos(d.pitch);d.p.z-=move*sin(d.yaw)*cos(d.pitch);d.p.y+=move*sin(d.pitch);
   d.beat+=dt*(d.cadence+Math.min(6,2.3*d.speed));
  }
 }
 const projected=new V();
 function update(t,dt,L,light,input,camera){
  if(!old||L.W!==old.W||L.H!==old.H)adapt(L);
  let near=false;
  if(input.active&&!input.burst&&input.moved){
   let closest=1e9,which=null;
   for(const d of fish){
    const dist=Math.hypot(input.x-d.sx,input.y-d.sy);
    if(dist<Math.max(31,d.size*L.k*.68)&&dist<closest){which=d;closest=dist}
   }
   if(which){
    near=true;
    if(which.focus>0||fish.filter(d=>d.focus>.2).length<3)which.focus=2.1;
   }
  }
  if(dt>0){
   dt*=.86;
   const steps=Math.ceil(dt*60);
   for(let i=0;i<steps;i++)step(dt/steps,L,light,input);
  }
  let gathered=0;
  for(const d of fish){
    dummy.position.copy(d.p);dummy.rotation.set(0,d.yaw,d.pitch,'YZX');dummy.rotateX(d.roll+.048*sin(t*1.7+d.a));
    dummy.scale.setScalar(d.size);dummy.updateMatrix();mesh.setMatrixAt(d.i,dummy.matrix);attr.setY(d.i,d.beat);
    projected.copy(d.p).project(camera);d.sx=(projected.x+1)*.5*L.w;d.sy=(1-projected.y)*.5*L.h;
    if(L.phone?d.sy<L.h*.55:d.sx>L.w*.58)gathered++;
  }
  mesh.instanceMatrix.needsUpdate=true;attr.needsUpdate=true;
  return {near,ratio:gathered/N};
 }
 return {fish,mesh,update,adapt};
}
