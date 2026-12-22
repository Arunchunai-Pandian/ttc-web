// The bird at the nest: a Nilgiri laughingthrush (Montecincla cachinnans), a bird of the high Western Ghats whose eggs are pale blue, finely marked.
// No bought or scanned model: a body, then some four thousand separate feathers laid over it from tail to bill, each one following the body's curve.
import * as THREE from 'three';
import { mat, inst } from './world.js';
import { NEST } from './land.js';
const V3=THREE.Vector3;let seed=1931;const rnd=()=>(seed=(seed*48271)%2147483647)/2147483647,rr=(a,b)=>a+rnd()*(b-a);
// spine from tail to bill: [y, z, radius] in metres, the bird facing +z
const S=[[-.005,-.054,.0075],[.000,-.037,.0155],[.001,-.012,.0232],[.005,.014,.0255],[.018,.034,.0205],[.033,.045,.0168],[.0465,.0535,.0162],[.0455,.0650,.0098]].map(([y,z,r])=>({p:new V3(0,y,z),r}));
const HC=S[6].p,HR=S[6].r,PV=new V3(0,.030,.043);
const ab=new V3(),ap=new V3();
function sdf(p,o){let d=1,best=9,k=.007;for(let i=0;i<S.length-1;i++){const a=S[i],b=S[i+1];ab.subVectors(b.p,a.p);ap.subVectors(p,a.p);const t=Math.min(1,Math.max(0,ap.dot(ab)/ab.lengthSq())),q=ap.addScaledVector(ab,-t).length()-(a.r+(b.r-a.r)*t);if(o&&q<best){best=q;o.copy(ab).normalize()}const h=Math.max(k-Math.abs(d-q),0)/k;d=Math.min(d,q)-h*h*k*.25}return d}
const g1=new V3();const grad=(p,o)=>{const e=.0004,f=(x,y,z)=>sdf(g1.set(p.x+x,p.y+y,p.z+z));return o.set(f(e,0,0)-f(-e,0,0),f(0,e,0)-f(0,-e,0),f(0,0,e)-f(0,0,-e)).normalize()};
const onto=(p,level,n)=>{for(let i=0;i<3;i++){grad(p,n);p.addScaledVector(n,level-sdf(p))}return p};

// smooth solids with a colour and a kind at every point, gathered into one mesh
export function solid(){
  const B={v:[],n:[],uv:[],c:[],d:[],id:[]};
  const ball=(c,r,col,kind,a=14,sq=[1,1,1])=>{const o=B.v.length/3;for(let i=0;i<=a;i++)for(let j=0;j<=a;j++){const t=i/a*Math.PI,f=j/a*6.28319,x=Math.sin(t)*Math.cos(f),y=Math.cos(t),z=Math.sin(t)*Math.sin(f);B.v.push(c.x+x*r*sq[0],c.y+y*r*sq[1],c.z+z*r*sq[2]);B.n.push(x,y,z);B.uv.push(0,0);B.c.push(...col);B.d.push(kind,0)}for(let i=0;i<a;i++)for(let j=0;j<a;j++){const q=o+i*(a+1)+j;B.id.push(q,q+1,q+a+1,q+1,q+a+2,q+a+1)}};
  const pipe=(pts,rad,col,kind,flat=1,m=10)=>{const o=B.v.length/3,T=new V3(),X=new V3(),Yv=new V3();pts.forEach((q,i)=>{T.subVectors(pts[Math.min(i+1,pts.length-1)],pts[Math.max(i-1,0)]).normalize();X.set(1,0,0).addScaledVector(T,-T.x).normalize();Yv.crossVectors(T,X);for(let j=0;j<=m;j++){const a=j/m*6.28319,c=Math.cos(a),s=Math.sin(a);B.v.push(q.x+(X.x*c+Yv.x*s*flat)*rad[i],q.y+(X.y*c+Yv.y*s*flat)*rad[i],q.z+(X.z*c+Yv.z*s*flat)*rad[i]);B.n.push(X.x*c+Yv.x*s,X.y*c+Yv.y*s,X.z*c+Yv.z*s);B.uv.push(j/m,i);B.c.push(...col);B.d.push(kind,0)}});for(let i=0;i<pts.length-1;i++)for(let j=0;j<m;j++){const q=o+i*(m+1)+j;B.id.push(q,q+1,q+m+1,q+1,q+m+2,q+m+1)}};
  return{B,ball,pipe}}
export const geo=g=>{const q=new THREE.BufferGeometry();for(const[a,b,c]of[['position','v',3],['normal','n',3],['uv','uv',2],['aC','c',3],['aD','d',2]])q.setAttribute(a,new THREE.Float32BufferAttribute(g[b],c));q.setIndex(g.id);return q};

// ---------- plumage
const OLIVE=[.112,.086,.046],RUFOUS=[.33,.125,.040],CROWN=[.090,.082,.072],WHITE=[.80,.77,.70],BLACK=[.016,.014,.013],WING=[.092,.070,.036];
const mixc=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*Math.min(1,Math.max(0,t))),st=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)};
function coat(p,n){const x=(p.x-HC.x)/HR,y=(p.y-HC.y)/HR,z=(p.z-HC.z)/HR,head=st(-1.35,-.75,y*.75+z*.5);
  let c=mixc(RUFOUS,OLIVE,st(-.10,.30,n.y+Math.max(0,-p.z)*3));c=mixc(c,mixc(RUFOUS,[.30,.19,.10],.5),st(-.02,-.05,p.z)*st(.1,-.4,n.y)); // warm below, olive above, duller under the tail
  let h=mixc(RUFOUS,CROWN,st(.34,.56,y+Math.max(0,-z)*.5));h=mixc(h,OLIVE,st(-.5,-1.1,z)*st(-.4,.2,y));
  const brow=st(.40,.46,y)*st(.70,.62,y)*st(-.80,-.45,z)*st(.12,.35,Math.abs(x)+z*.2);h=mixc(h,WHITE,brow);
  const line=st(.45,.38,y+Math.max(0,-z)*.25)*st(-.22,-.08,y)*st(-.50,-.10,z);h=mixc(h,BLACK,line);h=mixc(h,BLACK,st(-.10,-.2,y)*st(.62,.80,z));h=mixc(h,[.46,.36,.28],st(-.16,-.26,y)*st(-.70,-.45,y)*st(.1,.35,z)*st(.75,.55,z)*.5);
  return mixc(c,h,head)}
export function bird(){
  const G={v:[],n:[],uv:[],c:[],d:[],id:[]},tan=new V3(),N=new V3(),D=new V3(),Q=new V3(),W=new V3();
  // one feather, root to tip, held at its own height above the body
  const feather=(p,dir,len,wid,seg,col,kind,lift,out,bow=.18)=>{const o=G.v.length/3,r=rnd(),pts=[];D.copy(dir);Q.copy(p);
    for(let i=0;i<=seg;i++){const s=i/seg;if(i)Q.addScaledVector(D,len/seg);const L=lift+out*s*s;grad(Q,N);const h=sdf(Q);if(kind==0||h<L)Q.addScaledVector(N,(L-h));D.addScaledVector(N,-D.dot(N)*(kind==0?1:.0)).normalize();
      W.crossVectors(D,N).normalize();for(const j of[-1,0,1]){G.v.push(Q.x+W.x*j*wid-N.x*bow*wid*j*j,Q.y+W.y*j*wid-N.y*bow*wid*j*j,Q.z+W.z*j*wid-N.z*bow*wid*j*j);g1.copy(N).addScaledVector(W,j*.42).addScaledVector(D,.10).normalize();G.n.push(g1.x,g1.y,g1.z);G.uv.push(j,s);G.c.push(...col);G.d.push(kind,r)}}
    for(let i=0;i<seg;i++)for(let j=0;j<2;j++){const a=o+i*3+j;G.id.push(a,a+1,a+3,a+1,a+4,a+3)}};
  const p=new V3(),n=new V3();let k=0;
  for(let t=0;k<9800&&t<900000;t++){p.set(rr(-.032,.032),rr(-.032,.064),rr(-.068,.078));if(Math.abs(sdf(p))>.004)continue;onto(p,.0002,n);const hz=(p.z-HC.z)/HR,hy=(p.y-HC.y)/HR,hd=st(-1.5,-.7,hy*.75+hz*.5);if(hd<.4&&rnd()<.45)continue;if(p.z>HC.z+HR*1.28)continue;
    if(Math.hypot((Math.abs(p.x)/HR-.80)*.6,hy-.20,hz-.40)<.25)continue; // leave room for the eye
    sdf(p,tan);D.copy(tan).negate();D.y-=.15*(1-hd);D.addScaledVector(n,-D.dot(n)).normalize();D.x+=rr(-.16,.16);D.y+=rr(-.12,.12);D.normalize();
    const face=st(.0,.9,hz)*hd,len=(.0132*(1-hd)+.0052*hd)*(1-.5*face)*rr(.8,1.2),c=coat(p,n),v=rr(.82,1.16);
    feather(p,D.clone(),len,len*rr(.30,.40),3,c.map(q=>q*v*rr(.95,1.05)),0,.0003+rnd()*.0007,rr(.0004,.0017)*(1-.5*hd));k++}
  // the folded wing, in its three tiers, and the tail
  const row=(a,b,ta,tb,m,wid,col,lift,kind=1)=>{for(const s of[1,-1])for(let i=0;i<m;i++){const u=i/(m-1),A=new V3(...a).lerp(new V3(...b),u),B=new V3(...ta).lerp(new V3(...tb),u);A.x*=s;B.x*=s;A.y+=rr(-.0006,.0006);onto(A,lift,n);const d=B.clone().sub(A),L=d.length();feather(A,d.normalize(),L*rr(.96,1.03),wid*rr(.92,1.05),9,col.map(q=>q*rr(.88,1.1)),kind,lift+.00035*(m-i),.0006,.10)}};
  row([.022,-.006,-.008],[.016,.016,-.020],[.0075,-.002,-.092],[.010,.010,-.070],7,.0052,WING.map(q=>q*.78),.0012);
  row([.026,-.005,.014],[.018,.022,-.004],[.0150,-.006,-.052],[.0105,.018,-.046],9,.0058,WING,.0026);
  row([.0255,.000,.028],[.017,.027,.012],[.0245,-.004,-.010],[.0165,.025,-.018],10,.0052,mixc(WING,OLIVE,.5),.0040);
  row([.0235,.006,.034],[.015,.028,.022],[.0260,.001,.010],[.0180,.028,.000],10,.0046,OLIVE.map(q=>q*1.05),.0052);
  for(let i=0;i<10;i++){const u=i/9*2-1,A=new V3(u*.0045,-.001-Math.abs(u)*.002,-.050),B=new V3(u*.0165,-.026-.0035*Math.abs(u),-.148+.010*Math.abs(u)),d=B.sub(A),L=d.length();feather(A,d.normalize(),L,.0068,10,WING.map(q=>q*rr(.85,1.0)),1,.0005+(1-Math.abs(u))*.0012,.0,.10)}
  // ---------- bare parts: eye, bill, legs and the skin beneath
  const{B,ball,pipe}=solid();
  for(let i=0;i<S.length-1;i++)for(let j=0;j<4;j++){const u=j/4,a=S[i],b=S[i+1];ball(a.p.clone().lerp(b.p,u),(a.r+(b.r-a.r)*u)*.965,coat(a.p.clone().lerp(b.p,u),new V3(0,0,0)).map(q=>q*.35),0,10)}
  for(const s of[1,-1]){const e=new V3(s*HR*.80,HC.y+HR*.20,HC.z+HR*.40);onto(e,-.0017,n);ball(e,.0040,[.10,.028,.012],2,18);const r=[];for(let i=0;i<=20;i++){const a=i/20*6.28319,o=n,u=new V3(0,1,0).addScaledVector(o,-o.y).normalize(),w=new V3().crossVectors(o,u);r.push(e.clone().addScaledVector(o,.0019).addScaledVector(u,Math.cos(a)*.00355).addScaledVector(w,Math.sin(a)*.00385))}pipe(r,r.map(()=>.00042),[.030,.026,.024],1,1,6)}
  const bb=[HC.y-HR*.06,HC.z+HR*1.08],bx=[];for(let i=0;i<=8;i++){const t=i/8;bx.push(new V3(0,bb[0]+.0010-.0046*t*t,bb[1]+.0185*t))}pipe(bx,[.0036,.0034,.0031,.0028,.0024,.0020,.0015,.0009,.0002],[.020,.018,.017],1,.95,14);
  pipe(bx.slice(0,8).map((q,i)=>new V3(0,q.y-.0022+.0002*i,q.z-.0004)),[.0030,.0028,.0025,.0021,.0017,.0013,.0008,.0002],[.024,.021,.019],1,.75,12);
  for(const s of[1,-1])for(const y of[0])pipe([new V3(s*.0012,bb[0]+.0035,bb[1]+.0032),new V3(s*.0022,bb[0]+.0030,bb[1]+.0048)],[.0005,.0003],[.004,.004,.004],1,1,5);
  // legs: feathered thigh, scaled shank, three toes forward and one behind
  const FT=-.0385;for(const s of[1,-1]){const hip=new V3(s*.0115,-.014,-.004),kn=new V3(s*.0145,-.0245,-.0145),an=new V3(s*.0140,FT+.003,.004);
    for(let i=0;i<260;i++){const a=rnd()*6.28,u=rnd(),q=hip.clone().lerp(kn,u).add(new V3(Math.cos(a),0,Math.sin(a)).multiplyScalar(.0052*(1-.62*u))),o=G.v.length/3,d=new V3(Math.cos(a)*.15,-1,-.35+Math.sin(a)*.15).normalize(),w=new V3(-Math.sin(a),0,Math.cos(a)),L=.0085;for(let k=0;k<=2;k++)for(const j of[-1,0,1]){const v=q.clone().addScaledVector(d,L*k/2).addScaledVector(w,j*.0026);G.v.push(v.x,v.y,v.z);G.n.push(Math.cos(a),.1,Math.sin(a));G.uv.push(j,k/2);G.c.push(...RUFOUS.map(c=>c*rr(.6,.85)));G.d.push(0,rnd())}for(let k=0;k<2;k++)for(let j=0;j<2;j++){const a=o+k*3+j;G.id.push(a,a+1,a+3,a+1,a+4,a+3)}}
    pipe([kn.clone().lerp(hip,.2),kn,kn.clone().lerp(an,.3),kn.clone().lerp(an,.7),an],[.0020,.0015,.00115,.0010,.0013],[.085,.066,.045],3,1,10);
    for(const[a,l]of[[-.42,.0135],[.0,.0165],[.42,.0135],[3.14,.0120]]){const d=new V3(Math.sin(a*s),0,Math.cos(a)),t=[];for(let i=0;i<=7;i++){const u=i/7;t.push(an.clone().addScaledVector(d,l*u).add(new V3(0,-.0010*u-.0088*u*u*u,0)))}pipe(t,[.0012,.00115,.0009,.00105,.0008,.0009,.0006,.0001],[.080,.062,.043],3,1,8)}}
  // a small bird is never quite still: it breathes, and its head moves in quick turns with long looks between
  const vh=/* glsl */`attribute vec3 aC; attribute vec2 aD; varying vec3 vC; varying vec2 vD; float hs(float x){ return fract(sin(x*91.7)*4375.5); } float look(float t,float s){ float i=floor(t),f=fract(t); return mix(hs(i+s),hs(i+1.+s),smoothstep(.86,.97,f))*2.-1.; }
   void turn(inout vec3 p,inout vec3 m){ vec3 c=vec3(0.,${PV.y},${PV.z}); float k=smoothstep(-.010,.010,dot(p-c,vec3(0.,.7,.7))); float a=k*(.34*look(uT*.62,3.)+.16),b=k*(.02+.16*look(uT*.62+.3,17.)),r=k*(.16+.14*look(uT*.41,31.));
    mat3 Y=mat3(cos(a),0.,-sin(a),0.,1.,0.,sin(a),0.,cos(a)),X=mat3(1.,0.,0.,0.,cos(b),sin(b),0.,-sin(b),cos(b)),Z=mat3(cos(r),sin(r),0.,-sin(r),cos(r),0.,0.,0.,1.); mat3 R=Y*X*Z; p=c+R*(p-c); m=R*m;
    float br=exp(-dot(p-vec3(0.,.002,.016),p-vec3(0.,.002,.016))*1600.)*step(-.03,p.y); p+=m*br*.0006*sin(uT*4.6); }`;
  const vert='vC=aC; vD=aD; p=position; n=normal; turn(p,n); w=M*vec4(p,1.); n=normalize(mat3(M)*n);';
  const fm=mat('varying vec3 vC; varying vec2 vD;',/* glsl */`float x=vUv.x,y=vUv.y,big=step(.5,vD.x),ax=abs(x); float r=vD.y;
    float bn=y*mix(16.,46.,big)-ax*mix(5.,6.,big)+r*9.; float bi=floor(bn),h=fract(sin(bi*12.9+sign(x)*3.1+r*77.)*43758.5);
    float wd=mix(sqrt(clamp(1.-pow(max(y-.45,0.)/.55,2.),0.,1.))*smoothstep(-.25,.35,y),min(1.,smoothstep(-.06,.14,y))*sqrt(clamp(1.-pow(max(y-.84,0.)/.16,2.),0.,1.)),big); float e=wd-h*mix(.30,.05,big)-ax; float al=clamp(e/max(fwidth(ax)*1.2,.02)+.5,0.,1.); if(uMode>.5)al=step(0.,e); if(al<.06)discard;
    vec3 N=normalize(vN)*(gl_FrontFacing?1.:-1.); if(!gl_FrontFacing)N=normalize(N+vec3(0.,1.3,0.)); vec3 tx=normalize(dFdx(vP)*dFdy(y)-dFdy(vP)*dFdx(y)+1e-9); float f=fract(bn); N=normalize(N+tx*sign(x)*(f-.5)*mix(.35,.22,big));
    vec3 a=vC*mix(mix(.50,.72,big),1.,smoothstep(.0,.55,y))*(.82+.36*smoothstep(.1,.6,f)*smoothstep(1.,.7,f)); a=mix(a,vC*1.7+.012,big*smoothstep(.16,.02,wd-ax)*.55*step(0.,x)); a*=1.-.45*big*smoothstep(.07,.02,ax); a=mix(a,a*1.5+.006,(1.-big)*smoothstep(.09,.02,ax)*smoothstep(.95,.4,y)*.7);
    a=mix(a,a*1.75+vec3(.022,.017,.010),(1.-big)*smoothstep(.20,.04,wd-ax)*smoothstep(.45,.85,y)*.62); a*=1.-.42*(1.-big)*smoothstep(.34,.16,abs(wd-ax-.28))*smoothstep(.4,.8,y); // a pale fringe with a darker band inside it
    a*=1.-.16*big*smoothstep(.35,.65,sin(y*62.+r*9.))*step(.2,y); a*=.90+.22*texture(tNoise,vL.zy*26.+vL.x*17.).r;
    gl_FragColor=vec4(lit(vP,N,a,mix(.72,.52,big),mix(.34,1.,smoothstep(.0,.75,y)),mix(.30,.12,big)),al);`,{},{side:THREE.DoubleSide,a2c:true,fine:true,vh,vert});
  const bm=mat('varying vec3 vC; varying vec2 vD;',/* glsl */`vec3 N=normalize(vN),a=vC; float k=vD.x,ro=.8; if(k>2.5){ float s=abs(fract(vUv.y*2.3)-.5); a*=.75+.6*smoothstep(.02,.2,s); ro=.45; } else if(k>1.5)ro=.12; else if(k>.5)ro=.34;
    if(k>1.5&&k<2.5){ vec3 V=normalize(uCam-vP); float f=dot(N,V); a=mix(vec3(.15,.040,.016),vec3(.002),smoothstep(.70,.78,f)); if(fract(uT*.19+.3)>.978)a=vec3(.10,.085,.07); }
    vec3 c=lit(vP,N,a,ro,1.,0.); if(k>1.5&&k<2.5){ vec3 V=normalize(uCam-vP),R=reflect(-V,N); c+=backdrop(R,4.)*.05+vec3(3.,2.7,2.1)*smoothstep(.975,.990,dot(R,normalize(uSun+vec3(0.,.15,0.)))); } gl_FragColor=vec4(c,1.);`,{},{vh,vert,fine:true,side:THREE.DoubleSide});
  // on the far rim, side-on to us, looking in at what it is keeping
  const pose=new THREE.Matrix4().compose(new V3(NEST[0]-.088,NEST[1]+.086+.0385*1.36,NEST[2]+.070),new THREE.Quaternion().setFromEuler(new THREE.Euler(-.10,2.02,0,'YXZ')),new V3(1.36,1.36,1.36));
  const I=[inst(geo(G),fm,[[pose,[1,1,1,1]]],{whole:true}),inst(geo(B),bm,[[pose,[1,1,1,1]]],{whole:true})];bird.show=v=>I.forEach(i=>i.visible=v);bird.size=[G.id.length/3,B.id.length/3,k];
}
