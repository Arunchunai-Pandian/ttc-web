// The tree the journey comes down through: a trunk that forks into limbs, branches and twigs,
// carrying some forty thousand separate leaves. Every leaf is a drawn leaf bent in three dimensions.
import * as THREE from 'three';
import { scene, mat, inst } from './world.js';
import { bed, smooth, fromPath, TREE, NEST, H } from './land.js';
const V3=THREE.Vector3,UP=new V3(0,1,0);
let seed=4242;const rnd=()=>(seed=(seed*48271)%2147483647)/2147483647,rr=(a,b)=>a+rnd()*(b-a);

// ---------- wood
export const wood=()=>({v:[],n:[],uv:[],id:[]});
export function tube(G,pts,rad,sides,reps,flare){ // a branch, as a smooth skin along its path
  const m=pts.length,N=new V3(),B=new V3(),T=new V3(),o=G.v.length/3;let len=0;const av=rad.reduce((a,b)=>a+b)/m,vk=Math.min(3.2,reps/(6.283*av));T.subVectors(pts[1],pts[0]).normalize();N.set(1,0,0).addScaledVector(T,-T.x);if(N.length()<.1)N.set(0,0,1).addScaledVector(T,-T.z);N.normalize();
  for(let i=0;i<m;i++){T.subVectors(pts[Math.min(i+1,m-1)],pts[Math.max(i-1,0)]).normalize();N.addScaledVector(T,-N.dot(T)).normalize();B.crossVectors(T,N);if(i)len+=pts[i].distanceTo(pts[i-1]);
    for(let j=0;j<=sides;j++){const a=j/sides*6.28318,c=Math.cos(a),s=Math.sin(a),r=rad[i]*(flare?flare(a,i,pts[i]):1),x=N.x*c+B.x*s,y=N.y*c+B.y*s,z=N.z*c+B.z*s;G.v.push(pts[i].x+x*r,pts[i].y+y*r,pts[i].z+z*r);G.n.push(x,y,z);G.uv.push(j/sides*reps,len*vk)}}
  for(let i=0;i<m-1;i++)for(let j=0;j<sides;j++){const a=o+i*(sides+1)+j,b=a+sides+1;G.id.push(a,a+1,b,a+1,b+1,b)}}
export const geo=G=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(G.v,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(G.n,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(G.uv,2));if(G.f)g.setAttribute('aF',new THREE.Float32BufferAttribute(G.f,3));g.setIndex(G.id);return g};
// a branch grows from a point in a direction, wandering, reaching for light
function grow(p,d,len,n,up,wob){const o=[p.clone()],e=d.clone().normalize(),q=p.clone();for(let i=0;i<n;i++){e.x+=rr(-wob,wob);e.y+=rr(-wob,wob)+up;e.z+=rr(-wob,wob);e.normalize();q.addScaledVector(e,len/n);o.push(q.clone())}return o}
const point=(pts,t)=>{const u=Math.min(.9999,t)*(pts.length-1),i=Math.floor(u);return[pts[i].clone().lerp(pts[i+1],u-i),pts[i+1].clone().sub(pts[i]).normalize()]};
const turned=(d,a)=>{const s=new V3(rr(-1,1),rr(-1,1),rr(-1,1)).cross(d).normalize();return d.clone().multiplyScalar(Math.cos(a)).addScaledVector(s,Math.sin(a))};
export const trunkAt=(base,h,y)=>[new V3(base.x+.34*(Math.sin(y*.30+.7)-Math.sin(.7))*smooth(0,3,y),base.y+y,base.z+.30*(Math.sin(y*.27+2)-Math.sin(2))*smooth(0,3,y)),(.43*Math.pow(1-Math.max(0,y)/h*.93,.85)+.015)*(1+Math.exp(-Math.max(0,y)*2.2)*.75)];
// the leaning pole the web is slung from
export const POLE=new THREE.CatmullRomCurve3([new V3(5.12,bed(5.12,-61.75)-.1,-61.8),new V3(5.40,H+1.0,-61.72),new V3(5.66,H+1.85,-61.70),new V3(6.15,H+2.95,-61.78),new V3(6.95,H+4.3,-61.95)]);
export function skeleton({base,h,limbs,sec,ter,twigs,open,nest,seed:s0,low=.36,reach=1,thick=1}){if(s0)seed=s0;
  const G=wood(),tw=[],free=(p,r)=>!open||fromPath(p.x,p.y,p.z)>r;
  const tr=[],tR=[];for(let i=0;i<=34;i++){const t=i/34,y=-.6+t*(h+.6),[c,q]=trunkAt(base,h,y);tr.push(c);tR.push(q*thick)}
  tube(G,tr,tR,open?28:12,3,(a,i,p)=>{const y=p.y-base.y;return 1+Math.exp(-Math.max(0,y)*1.7)*.42*thick*Math.max(-.3,Math.sin(a*4+1.3))+.05*Math.sin(a*3+y*.9)+.03*Math.sin(a*7-y*1.7)});
  const leafy=(pts,r0,k)=>{for(let i=0;i<k;i++){const t=.30+.70*(i+rr(0,.9))/k,[p,d]=point(pts,t),q=turned(d,t>.97?.15:rr(.5,1.05));q.y+=.22;q.normalize();const m=p.clone().addScaledVector(q,.22);if(!free(m,.40))continue;tw.push([p,q])}};
  const branch=(pts,r,n)=>{for(let i=0;i<n;i++){const t=.22+.78*(i+rr(.1,.9))/n,[p,d]=point(pts,t),q=turned(d,rr(.55,1.0));q.y=q.y*.7+.18;const len=rr(1.3,2.1)*(1-.35*t),s=grow(p,q,len,6,.035,.13);if(!s.every(x=>free(x,.42)))continue;const r1=r*(1-.7*t)*.42+.006;tube(G,s,s.map((_,j)=>r1*(1-j/6*.75)),open?6:4,1);
      for(let k=0;k<ter;k++){const u=.2+.8*(k+rr(.1,.9))/ter,[a,b]=point(s,u),c=turned(b,rr(.5,1.0));c.y+=.12;const l=rr(.45,.85),f=grow(a,c,l,4,.02,.12);if(!f.every(x=>free(x,.36)))continue;const r2=Math.max(.0045,r1*.42);tube(G,f,f.map((_,j)=>r2*(1-j/4*.7)),open?4:3,1);leafy(f,r2,twigs)}
      leafy(s,r1,2)}};
  for(let i=0;i<limbs;i++){const t=(i+.5)/limbs,y=h*(low+(.82-low)*t),az=i*2.4+.5,el=.35+.55*t,[p]=point(tr,(y+.6)/(h+.6)),L=(1-.5*t)*4.9*h/16*reach*rr(.9,1.1);const s=grow(p,new V3(Math.cos(az)*Math.cos(el),Math.sin(el),Math.sin(az)*Math.cos(el)),L,12,.02,.11);if(!s.every(x=>free(x,.55)))continue;const r=.155*(1-.45*t)*h/16;tube(G,s,s.map((_,j)=>r*Math.pow(1-j/12*.93,.9)+.006),open?12:6,2);branch(s,r,sec)}
  branch(tr.slice(22),.11,sec+3);
  if(nest){const[p]=point(tr,(7.5+.6)/(h+.6)),N=new V3(...NEST),c=new THREE.CatmullRomCurve3([p,new V3(6.86,H+8.95,-62.02),new V3(6.32,H+9.42,-62.12),new V3(5.82,H+9.86,-62.52),new V3(5.25,H+10.16,-62.92),new V3(4.3,H+10.75,-62.75),new V3(3.2,H+11.6,-62.4),new V3(2.2,H+12.2,-62.2)]),s=c.getPoints(34);tube(G,s,s.map((_,j)=>.092*Math.pow(1-j/34*.9,.8)+.006+.07*Math.exp(-j/2.2)),14,1); /* it leaves the trunk sideways across the way the eye comes down, so its join is seen side-on, then bows round to the nest */
    const E0=new V3(5.55,H+10.1,-62.83),k0=s.reduce((b,v,i)=>v.distanceTo(E0)<s[b].distanceTo(E0)?i:b,0)/* the side shoot grows from the limb's own heart, wherever the limb now runs */,e=new THREE.CatmullRomCurve3([s[k0].clone(),new V3(5.25,H+10.35,-62.62),new V3(5.0,H+10.8,-62.1),new V3(4.8,H+11.4,-61.4)]).getPoints(14);tube(G,e,e.map((_,j)=>.045*(1-j/14*.8)+.004),8,1);branch(s.slice(15),.075,8);branch(e.slice(4),.04,4)}
  const C=new V3(base.x,base.y+h*.72,base.z);return{wood:geo(G),twigs:tw.map(([p,d])=>{const e=p.clone().sub(C);e.y*=.75;const k=Math.min(1,e.length()/(h*.30));return[p,d,Math.min(1,.30+.70*k*k*(.75+.25*Math.max(-1,Math.min(1,e.y/3))))]})};
}

// ---------- leaves
const WR=[.504,.336,.359,.382,.435,.33,.377,.48],PICK=[0,2,0,2,7,4,5,2,0,7,4,6,1,0,2,3];
function leaf(G,p,d,up,L,seg,wide,cell,ph,droop,fold){
  const S=new V3().crossVectors(d,up).normalize(),N=new V3().crossVectors(S,d).normalize(),o=G.v.length/3,w=L*WR[cell]*.5*wide,js=seg>1?[-1,0,1]:[-1,1],c=js.length;
  for(let i=0;i<=seg;i++){const t=i/seg;for(const j of js){const a=L*t*(1-.10*droop*t),b=-droop*L*t*t+fold*Math.abs(j)*w*(seg>1?1:.6);G.v.push(p.x+d.x*a+N.x*b+S.x*j*w,p.y+d.y*a+N.y*b+S.y*j*w,p.z+d.z*a+N.z*b+S.z*j*w);
      const s=2*droop*t,n=N.clone().addScaledVector(d,s).addScaledVector(S,seg>1?-j*fold*.8:0).normalize();G.n.push(n.x,n.y,n.z);G.uv.push(((cell%4)+.5+j*.49)/4,(cell<4?.5:0)+(.035+.96*t)*.5);G.f.push(t,ph,0)}}
  for(let i=0;i<seg;i++)for(let j=0;j<c-1;j++){const a=o+i*c+j,b=a+1,e=a+c,f=e+1;G.id.push(a,b,e,b,f,e)}}
export function twig(near,s0,size){seed=s0;const G={...wood(),f:[]},D=new V3(),U=new V3(),n=13,st=grow(new V3(),new V3(rr(-.1,.1),1,rr(-.1,.1)),.40,5,0,.10);
  if(near){const b=G.v.length/3;tube(G,st,st.map((_,i)=>.0034*(1-i/5*.6)),4,1);for(let i=b;i<G.v.length/3;i++)G.f.push(0,0,1)}
  for(let i=0;i<n;i++){const end=i>n-4,t=end?1:.14+.80*i/(n-3),[p]=point(st,t),sd=i%2?1:-1,c=end?[.95,.5,.5][i-n+3]:.50;D.set(end?[-.05,.8,-.8][i-n+3]:sd*.85,c,rr(-.35,.22)).normalize();U.set(rr(-.28,.28),rr(-.1,.25),1).normalize();const L=size*rr(.115,.175)*(end?.82:1),cell=PICK[Math.floor(rnd()*PICK.length)],q=p.clone().addScaledVector(D,near?.012:0);const ph=rnd(),dr=rr(.08,.42),fo=rr(.12,.42);
    if(near)tube(G,[p,q],[.0016,.0014],3,1),G.f.push(...Array(8).fill([0,0,1]).flat());if(!near&&i%4==3)continue;leaf(G,q,D,U,L*(near?1:1.14),near?4:1,1,cell,ph,dr,fo)}
  return geo(G)}
export const seat=(p,d,s)=>{const y=d.clone().normalize(),z=UP.clone().addScaledVector(y,-y.y);if(z.length()<.15)z.set(rr(-1,1),.2,rr(-1,1)).addScaledVector(y,-y.dot(z));z.normalize();const x=new V3().crossVectors(y,z);return new THREE.Matrix4().makeBasis(x.multiplyScalar(s),y.multiplyScalar(s),z.multiplyScalar(s)).setPosition(p)};
export let leafM,barkM;
export function tree(T){
  barkM=mat('uniform sampler2D tC,tN,tM;',/* glsl */`vec2 q=vUv; float th=vI.a*smoothstep(.45,1.3,length(vP.xz-vec2(${TREE[0].toFixed(2)},${TREE[1].toFixed(2)}))); vec3 a=pow(mix(texture(tC,q).rgb,textureLod(tC,q,6.).rgb*(.80+.4*texture(tNoise,q*vec2(2.,.5)).r),th*.62),vec3(1.35)); a=mix(vec3(dot(a,vec3(.33))),a,.62)*vec3(.80,.80,.70)*vI.r; vec3 N=bumpN(normalize(vN),vP,q,texture(tN,q).rgb*2.-1.,mix(1.05,.42,th)); float nz=texture(tNoise,vP.xz*.33+vP.y*vec2(.11,.07)).r,y=vP.y-H;
    float mo=smoothstep(.62,.86,nz*.8+.30*exp(-max(y,0.)*.4)+.22*N.y-.16*N.z); a=mix(a,texture(tM,q*1.5+vP.xz*.3).rgb*vec3(.60,.78,.40),mo*.85); a=mix(a,vec3(.34,.36,.29),smoothstep(.66,.74,texture(tNoise,vUv*vec2(1.,.55)+vI.g).b)*.28*(1.-mo)); gl_FragColor=vec4(lit(vP,N,a,.85,mix(.45,1.,smoothstep(0.,.8,y-.6)),0.),1.);`,{tC:T.bark_c,tN:T.bark_n,tM:T.moss_c});
  leafM=mat('uniform sampler2D tC,tN; varying vec3 vF;',/* glsl */`float fr=gl_FrontFacing?1.:-1.; vec3 N=normalize(vN)*fr; if(vF.z>.5){ gl_FragColor=vec4(lit(vP,N,vec3(.115,.105,.045)*vI.r,.7,vI.a,0.),1.); return; }
    vec4 t=texture(tC,vUv); float al=(t.a-.5)/max(fwidth(t.a),.001)+.5; if(uMode>.5)al=t.a-.4; if(al<.05)discard; N=bumpN(N,vP,vUv,texture(tN,vUv).rgb*2.-1.,fr*1.2); float l=dot(t.rgb,vec3(.3,.6,.1));
    vec3 a=mix(vec3(l),t.rgb,.80)*vI.rgb; a=mix(a,vec3(l)*vec3(1.30,1.42,1.02),fr<0.?.55:0.); // the underside is paler and duller
    if(dot(N,uSun)<0.) a*=vec3(1.18,1.22,.50); // light that has come through the leaf
    gl_FragColor=vec4(lit(vP,N,a,.66,vI.a*mix(.62,1.,smoothstep(0.,.5,vF.x)),.80),clamp(al,0.,1.));`,{tC:T.leaves_c,tN:T.leaves_n},{side:THREE.DoubleSide,a2c:true,vh:'attribute vec3 aF; varying vec3 vF;',
    vert:'vF=aF; float bz=.55+.45*sin(uT*.37-M[3].x*.22+M[3].z*.10),ba=uT*1.15+M[3].x*.9+M[3].z*.6; w.xz+=bz*vec2(.9,.35)*p.y*.030*(.5+.5*sin(ba)); w.xyz+=n*bz*aF.x*.0045*sin(uT*2.6+aF.y*6.28+M[3].y*3.);'});
  const[x,z]=TREE,nearG=[11,222,3333].map(s=>twig(true,s,1)),farG=[11,222,3333].map(s=>twig(false,s,1)),bigG=[11,222,3333].map(s=>twig(false,s,1.75));seed=90210;
  const me=skeleton({base:new V3(x,bed(x,z),z),h:16.6,limbs:13,sec:8,ter:5,twigs:4,open:true,nest:true}),I=new THREE.Matrix4();
  inst(me.wood,barkM,[[I,[1,1,1,1]]],{one:true});
  const cells=new Map();for(const[p,d,ao]of me.twigs){const k=[p.x,p.y,p.z].map(v=>Math.floor(v/2.6)).join(),g=rr(.78,1.12);if(!cells.has(k))cells.set(k,[[],[],[]]);cells.get(k)[Math.floor(rnd()*3)].push([seat(p,d,rr(.85,1.15)),[g*rr(.92,1.1),g,g*rr(.85,1.05),ao]])}
  const NEAR=5.5;for(const c of cells.values())c.forEach((L,i)=>{inst(nearG[i],leafM,L,{one:true,far:NEAR});inst(farG[i],leafM,L,{one:true,from:NEAR})});
  // its neighbours along the banks: the same kind, seen from further off
  const W=[[-10.8,-57.5,.82,1],[-9.6,-47.5,.74,2.2],[10.2,-50.5,.56,4],[9.4,-41.5,.70,.4],[-9.5,-67,.9,3],[13.2,-58,.86,5.2],[-12.5,-53,.88,.9],[14,-47,.8,1.7],[-9.2,-40.2,.66,4.6],[-14,-43,.8,2.9],[13.5,-76,.95,.1],[18,-53,.85,3.6],[-18,-59,.9,5.5]],kin=skeleton({base:new V3(),h:16,limbs:10,sec:6,ter:3,twigs:3});
  const M=W.map(([x,z,s,a])=>new THREE.Matrix4().compose(new V3(x,bed(x,z)-.1,z),new THREE.Quaternion().setFromAxisAngle(UP,a),new V3(s,s,s)));
  M.forEach((m,k)=>{const t=.8+.35*((k*.37)%1);inst(kin.wood,barkM,[[m,[t,t,t,0]]],{one:true});const B=[[],[],[]];kin.twigs.forEach(([p,d,ao],i)=>{const g=rr(.72,1.08)*t;B[i%3].push([seat(p,d,rr(.85,1.2)).premultiply(m),[g*.98,g,g*.9,ao]])});B.forEach((L,i)=>inst(bigG[i],leafM,L,{one:true}))});
  // a fallen pole leaning on the trunk, which is what the web hangs from
  const G=wood(),s=POLE.getPoints(20);tube(G,s,s.map((_,i)=>.034*(1-i/20*.5)),9,1);inst(geo(G),barkM,[[I,[.8,.8,.8,0]]],{one:true});
  return{twigs:me.twigs.length,kin:kin.twigs.length,tris:me.wood.index.count/3,near:nearG[0].index.count/3,far:farG[0].index.count/3};
}
