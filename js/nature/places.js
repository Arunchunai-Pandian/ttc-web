// The places around the river: forest floor with its web, the waterfall, the nest, and the sky above it all.
import * as THREE from 'three';
import { COMMON } from './glsl.js';
import { scene, mat, inst, mtx, at, parts, recentre, leafMat, scanMat, setStage, U, tx, crowns, TRI } from './world.js';
import { bed, cx, smooth, H, WEB as W0, NEST as N0, TREE, lipE, KNOBS } from './land.js';
import { trunkAt, POLE } from './tree.js';
import { solid, geo } from './bird.js';
const V3=THREE.Vector3,W1=[1,1,1,0];
let seed=77;const rnd=()=>(seed=(seed*48271)%2147483647)/2147483647,rr=(a,b)=>a+rnd()*(b-a);

// ---------- forest floor
export const WEB=new V3(...W0);
export const fallScene=new THREE.Scene(),fallOver={value:0},webScene=new THREE.Scene(),webDepth={value:null};
export function floor(G,T){
  // fallen leaves: each one curled its own way
  const L=Array.from({length:8},()=>[]);
  for(let i=0;i<2600;i++){const a=rnd()*6.28,d=Math.pow(rnd(),.6)*7,x=6.3+Math.cos(a)*d,z=-61+Math.sin(a)*d;if(bed(x,z)<H+.12)continue;const s=rr(.11,.19),t=rr(.45,1.1);L[i%8].push([mtx(x,bed(x,z)+rr(.01,.05),z,rnd()*6.28,s,s,s,rr(-.4,.4),rr(-.4,.4)),[t,rnd(),rnd(),0]])}
  const wr=[.504,.336,.359,.382,.435,.33,.377,.48],m=mat('uniform sampler2D tC,tN;',/* glsl */`vec4 t=texture(tC,vUv); float al=(t.a-.5)/max(fwidth(t.a),.001)+.5; if(al<.05)discard; float l=dot(t.rgb,vec3(.3,.6,.1)); vec3 a=mix(vec3(.55,.27,.11),vec3(.75,.46,.17),vI.g)*(.25+l*3.4); a=mix(a,a*vec3(.42,.36,.32),step(.6,vI.b)); a=mix(a,t.rgb*vec3(.9,.85,.6),step(.90,vI.g)); a*=vI.r*(.6+.7*texture(tNoise,vP.xz*2.3+vI.g).r); float fr=gl_FrontFacing?1.:-1.;
    vec3 N=bumpN(normalize(vN)*fr,vP,vUv,texture(tN,vUv).rgb*2.-1.,1.5); gl_FragColor=vec4(lit(vP,N,a*.62,.72,.8,.25),clamp(al,0.,1.));`,{tC:T.leaves_c,tN:T.leaves_n},{side:THREE.DoubleSide,a2c:true,vert:`float u2=position.x*2.,u1=position.z; w.y+=vS.y*((.06+.16*aI.b)*u2*u2+(.35*aI.g-.05)*u1*u1-.02);`});
  for(let c=0;c<8;c++){const g=new THREE.PlaneGeometry(wr[c],1,4,6);g.rotateX(-Math.PI/2);const u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,((c%4)+.01+u.getX(i)*.98)/4,(c<4?.5:0)+(.03+u.getY(i)*.96)*.5);inst(g,m,L[c],{far:45})}
  // ferns close on either hand, as if pushed aside
  const p=parts(G.fern_02);p.forEach(q=>recentre([q.g]));const fm=leafMat(p[0].m,[.46,.60,.36]),F=(x,z,s,y,t=.1,r=0)=>[mtx(x,bed(x,z)-.03,z,y,s,s,s,t,r),[.85,.9,.8,0]];
  const near=[F(7.0,-60.3,1.6,.4),F(7.9,-60.0,2.1,3.9,.1),F(5.0,-60.2,1.2,5.0),F(6.3,-59.2,1.6,1.2),F(7.2,-58.4,2.0,.2),F(8.6,-61.0,2.0,2.8),F(8.5,-63.4,1.9,1.0),F(6.9,-64.6,1.5,2)];p.forEach((q,i)=>inst(q.g.clone(),fm,near.filter((_,j)=>j%p.length==i)));
  web();
}
// An orb web of the giant wood spider (Nephila pilipes): golden silk, slung between the trunk and a fallen pole.
// Bridge and frame threads run to points on the bark itself; the spokes end on the frame; the spiral is laid on the spokes.
function web(){
  const C=WEB,n=34,R=.385,yaw=.171,q0=new THREE.Quaternion().setFromAxisAngle(new V3(0,1,0),yaw),qi=q0.clone().invert(),loc=p=>p.clone().sub(C).applyQuaternion(qi),pt=[],dew=[];
  const seg=(a,b,w,k=0)=>pt.push([a,b,w,k]),lerp=(a,b,t)=>a.clone().lerp(b,t);
  const b0=new V3(TREE[0],bed(...TREE),TREE[1]),trunk=dy=>{const[c,r]=trunkAt(b0,16.6,C.y+dy-b0.y),d=new V3(C.x-c.x,0,C.z-c.z-.16).normalize();return loc(c.addScaledVector(d,r*.985))};
  const pole=dy=>{let lo=0,hi=1;for(let i=0;i<30;i++){const m=(lo+hi)/2;POLE.getPoint(m).y<C.y+dy?lo=m:hi=m}return loc(POLE.getPoint(lo)).add(new V3(.012,0,.012))};
  const A=[trunk(.50),trunk(.02),trunk(-.46),pole(-.62),pole(-.10),pole(.47)]; // where it is tied, in order round the web
  const hub=new V3(),fr=[];A.forEach((a,i)=>{const b=A[(i+1)%A.length],near=(i==0||i==1||i==3||i==4),m=14,g=near?.34:.10,row=[];for(let k=0;k<=m;k++){const t=k/m,p=lerp(a,b,t);p.addScaledVector(hub.clone().sub(p),g*Math.sin(t*Math.PI)**.8*(near?.62:1));row.push(p)}for(let k=0;k<m;k++){seg(row[k],row[k+1],1.5);fr.push([row[k],row[k+1]])}
    for(let k=0;k<5;k++){const up=(k-2)*.013,e=a.clone().multiplyScalar(1.004).add(new V3(0,up,0));seg(lerp(a,hub,.055),e,1.0)}}); // a small fan of threads grips the bark
  const hit=a=>{const c=Math.cos(a),s=Math.sin(a);let best=null,bd=9;for(const[p,q]of fr){const ex=q.x-p.x,ey=q.y-p.y,d=c*ey-s*ex;if(Math.abs(d)<1e-7)continue;const t=(p.x*ey-p.y*ex)/d,u=(p.x*s-p.y*c)/d;if(t>0&&u>=-.001&&u<=1.001&&t<bd){bd=t;best=lerp(p,q,u)}}return best||new V3(c*.6,s*.6,0)};
  const ang=[],end=[],len=[];for(let i=0;i<n;i++){const a=(i+rr(-.20,.20))/n*6.2832,e=hit(a);ang.push(a);end.push(e);len.push(Math.min(Math.hypot(e.x,e.y)*.90,R*rr(.97,1.05)))}
  const on=(i,r)=>{const e=end[i],L=Math.hypot(e.x,e.y);return new V3(e.x*r/L,e.y*r/L-.010*Math.sin(Math.min(1,r/R)*3.14),e.z*r/L)};
  for(let i=0;i<n;i++){const L=Math.hypot(end[i].x,end[i].y),m=8;for(let k=0;k<m;k++)seg(on(i,L*k/m),on(i,L*(k+1)/m),.62)}
  const gone=[[7,9,24,40],[21,23,30,44]],T=44; // forty-four turns, laid close, and torn in two places as a working web is
  for(let k=0;k<T;k++)for(let i=0;i<n;i++){if(gone.some(([a,b,c,d])=>i>=a&&i<b&&k>=c&&k<d&&rnd()<.9))continue;const j=(i+1)%n,f=q=>.10+(k+q)/T*.89,a=on(i,f(i/n)*len[i]),b=on(j,f((i+1)/n)*len[j]),m=lerp(a,b,.5).multiplyScalar(.995);m.y-=.0007;
    seg(a,m,.55,1);seg(m,b,.55,1);for(const[u,v]of[[a,m],[m,b]])for(let t=rnd()*.8;t<1;t+=rr(.35,1.0))if(rnd()<.55)dew.push([lerp(u,v,t),rr(.0005,.0012)])}
  for(let k=0;k<7;k++)for(let i=0;i<n;i++)if(rnd()<.8)seg(on(i,.006+.0038*k),on((i+1)%n,.006+.0038*(k+i/n)),.5);
  for(const[a,b]of fr)for(let t=rnd()*.2;t<1;t+=rr(.12,.5))dew.push([lerp(a,b,t),rr(.0006,.0017)]);
  const p=[],q=[],s=[],id=[];for(const[a,b,w,k]of pt){const o=p.length/3,e2=b.clone().multiplyScalar(2).sub(a);for(const e of[-1,1]){p.push(a.x,a.y,a.z);q.push(b.x,b.y,b.z);s.push(e,w,k);p.push(b.x,b.y,b.z);q.push(e2.x,e2.y,e2.z);s.push(e,w,k)}id.push(o,o+1,o+2,o+2,o+1,o+3)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('aB',new THREE.Float32BufferAttribute(q,3));g.setAttribute('aS',new THREE.Float32BufferAttribute(s,3));g.setIndex(id);
  const ca=Math.cos(yaw).toFixed(5),sa=Math.sin(yaw).toFixed(5),Y=`mat3 Y=mat3(${ca},0.,-${sa},0.,1.,0.,${sa},0.,${ca});`,sw='vec3 sway(vec2 a){ float k=1.-smoothstep(0.,.45,length(a)); return vec3(0.,0.,.0035*k*sin(uT*1.1)+.0012*k*sin(uT*2.7)); }';
  const FIN=/* glsl */`vec3 fin(vec3 x){ x*=1.05; x=clamp(x*(x*2.51+.03)/(x*(x*2.43+.59)+.14),0.,1.); x=pow(x,vec3(1./2.2)); return mix(x,x*x*(3.-2.*x),.4); }`;
  // a thread is a mirror drawn out thin: it flashes where its direction squares up to the sun and the eye, and splits that light into faint colour
  const gm=new THREE.ShaderMaterial({uniforms:{...U,C:{value:C},tD:webDepth},transparent:true,depthWrite:false,side:THREE.DoubleSide,vertexShader:`uniform float uT,uPx; uniform vec2 uRes; uniform vec3 C,uCam,uSun; attribute vec3 aB,aS; varying float vA,vE,vK; varying vec2 vQ; varying float vH; ${sw} void main(){ ${Y} vec3 a=C+Y*(position+sway(position.xy)),b=C+Y*(aB+sway(aB.xy)); vec4 p=projectionMatrix*viewMatrix*vec4(a,1.),q=projectionMatrix*viewMatrix*vec4(b,1.);
    vec2 t=normalize((q.xy/q.w-p.xy/p.w)*uRes+1e-5); vec2 k=vec2(-t.y,t.x); float px=.00020*aS.y*uPx/p.w; float w=max(px,.60); vA=min(px/w,1.); vA=pow(vA,.34)*smoothstep(4.2,2.6,p.w); vE=aS.x; vK=aS.z; p.xy+=k*aS.x*w*p.w*2./uRes; vQ=position.xy; vec3 h=normalize(uSun+normalize(uCam-a)); vH=dot(normalize(b-a),h); gl_Position=p; }`,
    fragmentShader:`precision highp float; varying float vA,vE,vK,vH; varying vec2 vQ; uniform sampler2D tD,tNoise; uniform vec2 uRes; uniform float uT; ${FIN} void main(){ if(texture(tD,gl_FragCoord.xy/uRes).r<gl_FragCoord.z-2e-5)discard; float s=1.-vH*vH; float nz=texture(tNoise,vQ*9.).r,fine=texture(tNoise,vQ*61.).b;
      float gl=pow(s,60.)*(.45+1.1*nz)+pow(s,8.)*.34; gl*=.55+.75*smoothstep(.35,.7,texture(tNoise,vQ*1.3+vec2(.004,.002)*uT+.2).r); vec3 ir=.5+.5*cos(6.283*(vH*5.+vQ.x*3.+vQ.y*2.+vec3(0.,.33,.67)));
      vec3 c=vec3(.20,.21,.16)+mix(vec3(1.0,.86,.52),ir*vec3(1.1,1.,.9),.22*(1.-vK*.3))*gl*(2.9+3.5*step(.74,fine)*nz); gl_FragColor=vec4(fin(c),clamp(vA*(1.-vE*vE*.7)*(.20+gl*1.15),0.,1.)); }`});
  const m=new THREE.Mesh(g,gm);m.frustumCulled=false;m.renderOrder=6;webScene.add(m);
  const dg=new THREE.BufferGeometry();dg.setAttribute('position',new THREE.Float32BufferAttribute(dew.flatMap(([v])=>[v.x,v.y,v.z]),3));dg.setAttribute('aR',new THREE.Float32BufferAttribute(dew.map(e=>e[1]),1));
  const d=new THREE.Points(dg,new THREE.ShaderMaterial({uniforms:{...U,C:{value:C},tD:webDepth},transparent:true,depthWrite:false,vertexShader:`uniform float uT,uPx; uniform vec3 C; attribute float aR; varying float vA,vS; ${sw} void main(){ ${Y} vec4 v=viewMatrix*vec4(C+Y*(position+sway(position.xy)+vec3(0.,-.0005,0.)),1.); gl_Position=projectionMatrix*v; vS=fract(position.x*913.+position.y*377.); float s=aR*uPx/-v.z; gl_PointSize=max(s,1.4)*(vS>.93?2.6:1.); vA=min(1.,s*s/2.)*smoothstep(4.2,2.6,-v.z); }`,
    fragmentShader:`precision highp float; varying float vA,vS; uniform sampler2D tD; uniform vec2 uRes; uniform float uT; ${FIN} void main(){ if(texture(tD,gl_FragCoord.xy/uRes).r<gl_FragCoord.z-2e-5)discard; vec2 c=gl_PointCoord*2.-1.; float r=length(c); if(r>1.)discard;
      if(vS>.93){ float tw=.55+.45*sin(uT*(.6+vS*2.)+vS*900.); float f=exp(-r*r*9.)+.35*exp(-abs(c.x)*16.-abs(c.y)*3.)+.35*exp(-abs(c.y)*16.-abs(c.x)*3.); gl_FragColor=vec4(fin(vec3(3.4,2.9,2.0)),clamp(f*tw*(1.-r),0.,1.)*max(vA,.7)); return; } // a drop that has the sun in it
      float h=smoothstep(.5,.0,length(c-vec2(-.3,-.35))); vec3 k=mix(vec3(.10,.13,.08),vec3(.62,.66,.52),smoothstep(-.4,.9,c.y)); gl_FragColor=vec4(fin(k*.8+h*vec3(2.4,2.1,1.5)),vA*(1.-r*r*r*.6)*.8); }`}));d.frustumCulled=false;d.renderOrder=7;webScene.add(d);
  spider(C,yaw);
}
// Its maker waits at the hub, head down: long abdomen, silvered carapace, eight jointed legs each resting on a thread.
function spider(C,yaw){const{B,ball,pipe}=solid(),k=1.5,P=(x,y,z)=>new V3(x*k,y*k,z*k);
  const loft=(pts,kind,col)=>pipe(pts.map(([y,z])=>P(0,y,z)),pts.map(a=>a[2]*k),col,kind,.82,22);
  loft([[.0445,.0105,.0002],[.0440,.0105,.0020],[.0415,.0112,.0042],[.0360,.0122,.0060],[.0280,.0130,.0072],[.0190,.0132,.0076],[.0110,.0126,.0070],[.0055,.0112,.0052],[.0025,.0098,.0026],[.0015,.0094,.0004]],1,[.05,.05,.03]);
  loft([[.0020,.0094,.0012],[.0000,.0098,.0034],[-.0040,.0104,.0053],[-.0085,.0106,.0056],[-.0120,.0104,.0046],[-.0145,.0100,.0034],[-.0160,.0094,.0016],[-.0163,.0092,.0002]],2,[.16,.155,.14]);
  for(const s of[1,-1]){for(const[x,y,r]of[[.0011,-.0150,.00062],[.0030,-.0143,.0006],[.0010,-.0136,.0006]])ball(P(s*x,y,.0136),r*k,[.004,.004,.004],4,8);pipe([P(s*.0020,-.0150,.0090),P(s*.0026,-.0180,.0082),P(s*.0018,-.0200,.0066)],[.0019*k,.0015*k,.0004*k],[.02,.016,.014],3,1,8);
    pipe([P(s*.0032,-.0140,.0088),P(s*.0060,-.0190,.0110),P(s*.0052,-.0235,.0080)],[.0009*k,.0008*k,.0010*k],[.03,.025,.02],3,1,7);
    // front pairs reach down and ahead, the third is short, the last reaches back up
    for(const[a,L,hy,w]of[[.20,.083,-.0115,.16],[.46,.074,-.0090,.12],[1.32,.040,-.0060,.0],[2.72,.072,-.0030,-.10]]){const f=s>0?1:.96,dir=(t,o)=>{const q=a+o*Math.sin(Math.min(1,t)*3.14);return[Math.sin(q)*s,-Math.cos(q)]},J=[[0,.0095,.0017],[.10,.0135,.0021],[.28,.0215,.0019],[.44,.0245,.0017],[.50,.0238,.0018],[.64,.0165,.00135],[.78,.0095,.0013],[.90,.0042,.00085],[1,.0004,.00045]];
      const o=P(s*.0042,hy,0),pts=J.map(([t,z])=>{const[x,y]=dir(t,w+.10);return new V3(o.x+x*L*f*t*k,o.y+y*L*f*t*k,z*k*(L>.05?1:.75))}),sm=new THREE.CatmullRomCurve3(pts).getPoints(32),rad=sm.map((_,i)=>{const u=i/32*(J.length-1),e=Math.min(J.length-2,Math.floor(u));return(J[e][2]+(J[e+1][2]-J[e][2])*(u-e))*.80*k});pipe(sm,rad,[.028,.022,.016],3,1,9);
      for(let i=0;i<70;i++){const u=.2+.75*rnd(),e=Math.floor(u*32),c=sm[e],t=sm[e+1].clone().sub(c).normalize(),v=new V3(rr(-1,1),rr(-1,1),rr(-1,1)).cross(t).normalize(),r=rad[e];pipe([c.clone().addScaledVector(v,r*.8),c.clone().addScaledVector(v,r+rr(.0008,.0019)).addScaledVector(t,.0010)],[.00011,.00003],[.10,.085,.06],5,1,3)}}}
  const sm=mat('varying vec3 vC; varying vec2 vD;',/* glsl */`vec3 N=normalize(vN),a=vC; float kd=vD.x,ro=.55,y=vUv.y,x=vL.x;
    if(kd<1.5){ float t=(vL.y/1.5-.0015)/.043,ax=abs(x/1.5)/(.0078*sqrt(max(1.-pow(abs(t*2.-.9),2.2),.05))); float nz=texture(tNoise,vL.xy*38.).r; a=mix(vec3(.050,.052,.030),vec3(.115,.105,.052),nz); float ln=smoothstep(.10,.02,abs(ax-.36-.05*sin(t*22.)))+smoothstep(.07,.01,abs(ax-.74)); float br=smoothstep(.25,.5,sin(t*46.)*.5+.5+nz*.3); a=mix(a,vec3(.86,.66,.12),clamp(ln*br,0.,1.)*.95); a=mix(a,vec3(.80,.66,.20),smoothstep(.09,.05,abs(t-.06))*.8); float dt=length(vec2(fract(t*6.)-.5,(ax-.18)*2.2)); a=mix(a,vec3(.80,.62,.16),smoothstep(.20,.12,dt)*.85); ro=.36; }
    else if(kd<2.5){ float nz=texture(tNoise,vL.xy*70.).b; a=mix(vec3(.06,.055,.045),vec3(.34,.33,.28),smoothstep(.35,.65,nz)); a*=1.-.6*smoothstep(.0018,.0,abs(x))*step(-.0165,vL.y); ro=.6; }
    else if(kd<3.5){ float b=smoothstep(.06,.02,abs(y/32.-.155))+smoothstep(.05,.015,abs(y/32.-.50))+smoothstep(.04,.015,abs(y/32.-.76)); a=mix(a,vec3(.74,.52,.10),clamp(b,0.,1.)*.9*step(8.5,y+vD.y+3.)); ro=.30; } else if(kd<4.5)ro=.1;
    vec3 c=lit(vP,N,a,ro,1.,.1); vec3 V=normalize(uCam-vP); c+=a*vec3(1.2,1.1,.8)*pow(1.-max(dot(N,V),0.),3.)*.6; gl_FragColor=vec4(c,1.);`,{},{side:THREE.DoubleSide,vh:'attribute vec3 aC; attribute vec2 aD; varying vec3 vC; varying vec2 vD;',vert:'vC=aC; vD=aD; w.z+=.0035*sin(uT*1.1)+.0012*sin(uT*2.7);'});
  const M=new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(0,yaw+Math.PI,.10,'YXZ')).scale(new V3(1.4,1.4,1.4)).setPosition(C); /* a big female, as Nephila are */inst(geo(B),sm,[[M,W1]],{one:true,far:7})}

// ---------- the waterfall
export function falls(G,T){
  const LZ=-35.2,TOP=8.7;
  const face=(n,o)=>{const p=parts(G[n]);recentre([p[0].g],false);const b=p[0].g.boundingBox;return[p[0],b]};
  const rm=m=>mat('uniform sampler2D tC,tN,tM; uniform vec3 uk;'+TRI,/* glsl */`vec3 g=tw(normalize(vN)); vec3 a=triC(tC,vP*.40,g)*uk; a=mix(vec3(dot(a,vec3(.33))),a,.45)*vI.rgb; vec3 N=triN(tN,vP*.40,g,normalize(vN),1.3); float nz=texture(tNoise,vP.xy*.06+vP.z*.05).r; float side=smoothstep(3.6,7.5,abs(vP.x-.3)+nz*2.);
    float mo=smoothstep(.44,.95,N.y*.55+nz*.6+side*.35); a=mix(a,texture(tM,vP.xz*.7+vP.y*.3).rgb*vec3(.50,.80,.24),mo*.9); float ao=smoothstep(-.3,.25,N.y+.45+nz*.3); gl_FragColor=vec4(lit(vP,N,a,mix(.30,.85,max(mo,side*.6)),mix(.35,1.,ao),0.),1.);`,{tC:m.map,tN:m.normalMap,tM:T.moss_c,uk:new V3(...m.k)});
  const D=[.20,.21,.21,0];
  // solid rock behind everything, broken into ledges
  const g=new THREE.PlaneGeometry(40,15,200,90),q=g.attributes.position,h=(x,y)=>{const l=y*2.3+Math.sin(x*.5)*.5+Math.sin(x*1.7+y)*.12,f=l-Math.floor(l),c=Math.floor(l);const b=Math.sin(c*12.9+Math.floor(x*.8+c*.37)*4.1);return .55*b*.5+.35*Math.pow(1-f,4)+.25*Math.sin(x*.9+c)+Math.pow(Math.max(Math.abs(x-.3)-5.2,0)*.36,1.5)-y*.07};
  const swell=(x,y)=>{let m=0;for(const[a,b,r]of KNOBS){const d=(y-b)/r;m=Math.max(m,.95*r*Math.exp(-Math.pow((x-a)/(r*1.15),2)-(d>0?d*d*2.4:d*d*.16)))}return m}; // the cliff swells out under each of its knobs and carries it
  for(let i=0;i<q.count;i++){const x=q.getX(i)+.3,y=q.getY(i)+6;const o=Math.max(0,y-8.9);const e=bed(x,LZ-.9)-.12;q.setXYZ(i,x,Math.min(y-o*.8,e),y>e?LZ-.85:LZ-.7+Math.max(h(x,y),-.15)+swell(x,y))}g.computeVertexNormals();
  const back=mat('uniform sampler2D tC,tN,tM;',/* glsl */`vec3 N=normalize(vN); vec3 a=texture(tC,vP.xy*.22).rgb; vec3 m=texture(tN,vP.xy*.22).rgb*2.-1.; N=normalize(N+vec3(m.x,m.y,0.)*1.1); float nz=texture(tNoise,vP.xy*.06).r; float side=smoothstep(3.6,7.5,abs(vP.x-.3)+nz*2.); a=a*vec3(.40,.41,.39)*(.4+nz); float mo=smoothstep(.55,.95,N.y*.5+nz*.65+side*.4); a=mix(a,texture(tM,vP.xy*.6).rgb*vec3(.50,.80,.24),mo*.9);
    gl_FragColor=vec4(lit(vP,N,a,mix(.28,.85,max(mo,side*.6)),.35+.5*nz,0.),1.);`,{tC:T.rock_c,tN:T.rock_n,tM:T.moss_c});const bm=new THREE.Mesh(g,back);bm.frustumCulled=false;scene.add(bm);
  let [a1]=face('rock_face_01'),[a2]=face('rock_face_02');const m1=rm(a1.m),m2=rm(a2.m);
  const R=(x,y,z,yaw,s,f=1,t=0)=>[mtx(x,y,z,yaw,s*f,s,s,t),D];
  inst(a1.g,m1,[R(-7.6,3.6,LZ+1.6,.35,2.5),R(9.4,3.3,LZ+1.7,-.4,2.5,1),R(-9.4,7.6,LZ+2.2,.5,1.7)]);inst(a2.g,m2,[R(5.75,6.7,LZ+.15,-.12,1.5),R(-5.8,6.9,LZ+.15,.2,1.45),R(6.9,6.0,LZ+.7,-.35,2.2),R(-7.6,6.4,LZ+.6,.45,2.0)]);
  // The water. Everything falls at 9.8 m/s², so patterns stretch and quicken on the way down as real water does.
  const BL={transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.CustomBlending,blendSrc:THREE.SrcAlphaFactor,blendDst:THREE.OneMinusSrcAlphaFactor,blendSrcAlpha:THREE.ZeroFactor,blendDstAlpha:THREE.OneFactor},
    HIDE=/* glsl */`if(uMode>.5||(uOver>.5&&gl_FragCoord.z>textureLod(tD,gl_FragCoord.xy/uRes,0.).r+1e-6))discard;
     if(uOver>.5){ vec3 D=vP-uCam; float a0=uCam.z+37.3-(.22+.20*sin(vP.x*1.1+.6)+.12*sin(vP.x*2.7+1.9)+.05*sin(vP.x*6.1)); if(D.z>0.){ float a=clamp(-D.y/(.4*D.z),0.,1.35),s=(a-a0)/D.z; if(s>0.&&s<.995&&uCam.y+D.y*s-H+.2*a*a<-.03)discard; } } /* the river's own curve hides what falls beyond it */`;
  const wm=new THREE.ShaderMaterial({uniforms:{...U,tD:webDepth,uOver:fallOver},...BL,vertexShader:`attribute vec4 aW; varying vec2 vUv; varying vec4 vW; varying vec3 vP; void main(){ vUv=uv; vW=aW; vP=position; gl_Position=projectionMatrix*viewMatrix*vec4(position,1.); }`,
   fragmentShader:`varying vec2 vUv; varying vec4 vW; varying vec3 vP; uniform float uMode,uOver; uniform sampler2D tD; uniform vec2 uRes;\n`+COMMON+/* glsl */`
    float str(float x,float v,float sd){ return texture(tNoise,vec2(x*.24+sd,v*.34)).r*.36+texture(tNoise,vec2(x*.85+sd*2.,v*.40)).b*.28+texture(tNoise,vec2(x*2.4+sd,v*.62)).r*.22+texture(tNoise,vec2(x*5.6+sd*3.,v*1.15)).b*.14; }
    void main(){ ${HIDE} float x=vUv.x*vW.x,T=vUv.y,sd=vW.y,body=vW.z; float v=(T>0.?sqrt(T+.003):.055+T*.6)-uT*.75;
     x+=.10*(texture(tNoise,vec2(sd,v*.35)).r-.5)*smoothstep(0.,.5,T)+(texture(tNoise,vec2(x*.55+sd,v*.8)).r-.5)*.30*T; float n=str(x,v,sd),m=str(x+.030,v+.010,sd),B0=texture(tNoise,vec2(x*.17+sd*1.3,v*.52)).b,B1=texture(tNoise,vec2(x*.17+sd*1.3+.013,v*.52+.022)).b,surge=texture(tNoise,vec2(sd*.7,v*.16)).r-.5; /* the river does not arrive evenly: it comes over in pulses that billow as they fall */
     float e=min(vUv.x,1.-vUv.x)*2.,tear=texture(tNoise,vec2(vUv.x*1.7+sd,v*.7)).b; float edge=smoothstep(.08,.62,e+(tear-.5)*(.7+1.3*T)+(n-.5)*.7+surge*.5*T);
     float d0=body+(n-.5)*(2.5+1.9*T)+surge*.75+(B0-.5)*.9*T-.10,d=d0+.70*smoothstep(.24,.0,T); /* whole over the brink: it only tears once it is falling */ float al=smoothstep(.0,.62,d)*edge; float on=smoothstep(.52,1.,vW.w+(n-.5)*.9); al*=on*mix(.35,1.,smoothstep(-.03,.10,T+(n-.5)*.10));
     float relief=clamp((n-m)*4.2+(B0-B1)*7.*smoothstep(.02,.35,T),-1.,1.); /* water is clear until it has taken in air: dark and see-through where it is still whole, white only where it has torn, and it tears more the further it falls */ float aer=clamp(smoothstep(.16,.95,T*.66+(d0-.55)*.30+(n-.5)*.70+(B0-.5)*.35*T),0.,1.)*smoothstep(.03,.34,T+(n-.5)*.12); vec3 c=mix(vec3(.065,.10,.095)*(.75+.7*n),vec3(.29,.325,.335)*(.70+.48*smoothstep(.08,1.10,d+relief*.38)),aer); c*=1.+.40*relief; al*=mix(mix(.55,1.,aer),1.,smoothstep(.22,.0,T)); c=mix(c,mix(vec3(.075,.12,.115),vec3(.30,.35,.355),smoothstep(.35,.95,n+.30*relief+.25*(m-.5)*4.)),smoothstep(.26,.0,T)); /* still whole and glassy as it turns over the edge: dark body, long sky sheen drawn out along the flow */ c+=vec3(.14,.13,.095)*smoothstep(.25,.0,T)*smoothstep(.3,.8,d0); // the sun stands behind the crest and lights the first of it through
     c*=mix(1.,.86,T); gl_FragColor=vec4(airFog(c,vP),clamp(al,0.,1.)*.95); }`});
  const Z0=-37.3,Z1=-35.95,LIP=.20,y1=TOP-LIP*(Z1-Z0)**2,sl=2*LIP*(Z1-Z0);
  const strip=(w,sd,body,n,f)=>{const g=new THREE.PlaneGeometry(1,1,18,n),p=g.attributes.position,u=g.attributes.uv,a=new Float32Array(p.count*4);for(let i=0;i<p.count;i++){const U0=p.getX(i),[x,y,z,T,l]=f(U0,.5-p.getY(i));p.setXYZ(i,x,y,z);u.setXY(i,U0+.5,T);a.set([w,sd,body,l],i*4)}g.setAttribute('aW',new THREE.BufferAttribute(a,4));const m=new THREE.Mesh(g,wm);m.frustumCulled=false;m.renderOrder=5;fallScene.add(m)};
  // from the river's surface, over the ledge, then free
  const over=(x,w,out,body,sd,foot)=>strip(w,sd,body,64,(U0,t)=>{const l=Math.min(1,t/.2),k=Math.max(0,(t-.2)/.8),wd=w*(1+.20*k),X=x+U0*wd+.09*Math.sin(U0*9+sd)*l,e=lipE(x+U0*w),zl=Z0+(Z1-Z0)*l+e,hi=.012+sd%.013,o=out*(1+.18*Math.sin(U0*6+sd*2));
    return[X,k?y1+hi-sl*o*k+(foot-y1+sl*o)*k*k:TOP-LIP*(zl-e-Z0)**2+hi,k?Z1+e+o*k+.16*Math.sin(U0*7+sd*3)*Math.min(1,k*3):zl,k-.15*(1-l),l-(foot>0?Math.max(0,k-.86)*3.6:0)]});
  // from a rock in the cliff: thrown up a little, then down again, wider
  const again=(x,w,y,z,out,body,sd,foot)=>strip(w,sd,body,36,(U0,t)=>{const wd=w*(.55+.75*Math.sqrt(t)),o=out*(1-.5*U0*U0*4*.5);return[x+U0*wd,y-.16*(U0*U0*4)+.18*Math.sin(U0*8+sd*3)*(1-t)*.5+.12*t-(y+.12-foot)*t*t,z+o*Math.sqrt(t)*.8+o*.3*t,t,Math.min(1,.02+t*3.2+.25*Math.sin(U0*7+sd*5)*(1-t))-(foot>0?Math.max(0,t-.84)*3.4:0)]});
  const MAIN=[.55,2.85,1.75,.46],SIDE=[[-1.95,1.55,1.05,.20,2.9],[-3.75,.95,.85,.10,4.6],[3.30,1.25,.95,.16,4.3],[-3.0,.6,.7,.02,7.1],[2.35,.5,.7,.0,6.5]];
  for(let k=0;k<4;k++)over(MAIN[0]+(k-1.5)*.10,MAIN[1]*(1-.08*k),MAIN[2]-.35+k*.22,MAIN[3]-.12*k,.94+k*3.1,-.1);
  for(const[x,w,o,b,f]of SIDE)for(let k=0;k<2;k++)over(x+(k-.5)*.08,w*(1-.1*k),o+k*.15,b-.08*k,x*1.7+k*3.1,f);
  const STEP=[[-2.3,2.0,3.1,-34.75,.9,.16,-.1],[-4.2,1.5,4.6,-34.6,.7,.06,-.1],[3.75,2.0,4.3,-34.6,.9,.12,-.1],[-3.0,1.1,7.2,-34.9,.6,.02,4.0],[2.4,1.1,6.6,-34.9,.6,.02,2.2],[2.2,1.3,2.35,-34.6,.7,.04,-.1],[-1.08,.75,5.75,-34.95,.55,.06,-.1]];
  for(const[x,w,y,z,o,b,f]of STEP)for(let k=0;k<2;k++)again(x+k*.1,w*(1-.12*k),y,z+k*.08,o,b+.04,x*2.3+k*1.7,f);
  // torn water: lumps that leave the sheet and fall in front of it, and what is thrown back up where they land
  const a=[],b=[],c=[],push=(x,y,z,vx,vy,vz,life,ph,size,kind,rnd1,foot)=>{a.push(x,y,z,ph);b.push(vx,vy,vz,life);c.push(size,kind,rnd1,foot)};
  const drop=(n,x,w,out,foot,s)=>{const y0=y1,L=Math.sqrt(2*(y0-foot)/9.8);for(let i=0;i<n;i++){const u=(rnd()+rnd()+rnd())/1.5-1,X=x+u*w*.56;push(X,y0+rr(-.05,.08),Z1+lipE(X)+rr(0,.1),u*.28+rr(-.1,.1),-.45,out/L*rr(.75,1.25),L*.97,rnd(),s*rr(.5,1.3),0,rnd(),foot)}};
  drop(240,MAIN[0],MAIN[1],MAIN[2],-.1,.30);for(const[x,w,o,,f]of SIDE)drop(Math.round(40*w),x,w,o,f,.20);
  for(const[x,w,y,z,o,,f]of STEP){const L=Math.sqrt(2*(y-f)/9.8);for(let i=0;i<70*w;i++){const u=rr(-1,1);push(x+u*w*.3,y,z+rr(-.1,.1),u*.55,rr(-.2,.9),o/L*rr(.6,1.5),L,rnd(),.2*rr(.5,1.3),0,rnd(),f)}
    for(let i=0;i<40;i++){const q=rr(-1,1);push(x+q*w*.3,y+.05,z+rr(-.15,.15),q*1.1,rr(.6,2.0),rr(.2,1.2),rr(.35,.6),rnd(),.10*rr(.6,1.5),1,rnd(),y)}}
  for(const[x0,x1,y,n]of[[-5.1,-1.6,2.25,260],[1.9,5.2,.75,260],[-1.9,-.6,.5,60]])for(let i=0;i<n;i++)push(rr(x0,x1),y+rr(-.35,.1),-33.45+rr(-.35,.35),rr(-.7,.7),rr(.6,2.2),rr(.1,1.2),rr(.45,.85),rnd(),rr(.35,.85),1,rnd(),y); // broken white where the thin falls land on rock
  for(let i=0;i<520;i++){const u=rr(-1,1),m=i<340;push(m?MAIN[0]+u*1.6:rr(-4.8,4.6),.02,m?-33.9+rr(-.4,.5):-34.1+rr(-.3,.4),u*1.1,rr(1.2,m?4.4:2.6),rr(-.3,2.0),rr(.5,.95),rnd(),rr(.22,.62),1,rnd(),0)}
  // the cloud the fall keeps making: slow, wide breaths of spray rolling out along the pool
  for(let i=0;i<84;i++){const u=rr(-1,1);push(.1+u*3.0,rr(.0,.4),-33.4+rr(-.4,.8),u*.75+rr(-.3,.3),rr(.5,1.4),rr(.6,1.9),rr(1.0,1.6),rnd(),rr(.9,1.7),1,rnd(),0)}
  drop(90,MAIN[0],MAIN[1]*1.25,MAIN[2]+.3,-.1,.40);
  const pg=new THREE.InstancedBufferGeometry(),pb=new THREE.PlaneGeometry(1,1);pg.index=pb.index;pg.setAttribute('position',pb.attributes.position);pg.setAttribute('uv',pb.attributes.uv);for(const[n,q]of[['aA',a],['aB',b],['aC',c]])pg.setAttribute(n,new THREE.InstancedBufferAttribute(new Float32Array(q),4));
  const pm=new THREE.ShaderMaterial({uniforms:{...U,tD:webDepth,uOver:fallOver},...BL,vertexShader:/* glsl */`attribute vec4 aA,aB,aC; uniform float uT; uniform vec3 uCam; varying vec2 vUv; varying vec3 vP; varying vec4 vK; void main(){ vUv=uv; float q=uT/aB.w+aA.w,u=fract(q),t=u*aB.w,id=fract(aC.z+floor(q)*.618); vec3 vel=aB.xyz-vec3(0.,9.8*t,0.); vec3 P=aA.xyz+aB.xyz*t-vec3(0.,4.9*t*t,0.); P.x+=(id-.5)*.25;
     vec3 V=normalize(uCam-P),D=normalize(mix(vec3(0.,1.,0.),vel,aC.y<.5?1.:.35)+1e-4),X=normalize(cross(D,V)),Yy=normalize(cross(V,X)); float s=aC.x*(aC.y<.5?.38+.30*u:.5+1.5*u),l=s*(aC.y<.5?1.8+.62*length(vel):1.1); /* a falling lump is a streak, not a blob: the faster it goes the longer it reads */ P+=X*position.x*s+Yy*position.y*l; vP=P; vK=vec4(id,u,aC.y,aC.z); gl_Position=projectionMatrix*viewMatrix*vec4(P,1.); }`,
   fragmentShader:`varying vec2 vUv; varying vec3 vP; varying vec4 vK; uniform float uMode,uOver; uniform sampler2D tD; uniform vec2 uRes;\n`+COMMON+/* glsl */`void main(){ ${HIDE} vec2 p=vUv*2.-1.; float r=dot(p,p); if(r>1.)discard; vec2 k=vec2(vK.x*7.,vK.x*13.); float n=texture(tNoise,vUv*vec2(.13,.10)+k).r*.55+texture(tNoise,vUv*vec2(.42,.26)+k*1.7).b*.30+texture(tNoise,vUv*vec2(1.1,.6)+k).r*.15;
     float sp=step(.5,vK.z),a=smoothstep(.40,.72,n+.26*(1.-r)-.10)*(1.-r); a*=mix(smoothstep(.16,.55,vK.y)*smoothstep(1.,.93,vK.y)*.34,smoothstep(.0,.12,vK.y)*pow(1.-vK.y,1.3)*.40,sp); float up=clamp(.5+p.y*.35+(n-.5)*1.6,0.,1.);
     vec3 c=mix(vec3(.17,.205,.205),vec3(.44,.475,.47),up); /* white water in a shaded gorge is grey-blue; only the sun makes it white */ gl_FragColor=vec4(airFog(c,vP),a); }`});
  pg.instanceCount=a.length/4;const pmh=new THREE.Mesh(pg,pm);pmh.frustumCulled=false;pmh.renderOrder=6;fallScene.add(pmh);falls.lumps=a.length/4;
}

// ---------- the nest: woven at ten times the size, then set on its branch at a bird's scale
const NEST=new V3(0,20,0),NS=.27;
export function nest(G,T){const box=new THREE.Group(),N=NEST;box.matrixAutoUpdate=false;box.matrix.makeTranslation(...N0).scale(new V3(NS,NS,NS)).multiply(new THREE.Matrix4().makeTranslation(0,-20,0));scene.add(box);setStage(box);
  const straw=mat('',/* glsl */`float n=texture(tNoise,vec2(vL.x*.9+vI.g,vL.z*.9)).r; vec3 a=mix(vec3(.070,.040,.018),vec3(.25,.165,.080),vI.r*vI.r)*(.40+1.0*n)*(.72+.45*smoothstep(.2,.5,abs(fract(vUv.y*3.)-.5))+.25*sin(vL.x*60.+vI.g*40.)); a=mix(a,vec3(.045,.026,.014),step(.70,vI.g)); float ao=mix(.16,1.,smoothstep(-.1,.9,vI.b)); gl_FragColor=vec4(lit(vP,normalize(vN),a,.62,ao,.10),1.);`,{},{fine:true}),L=[];
  const arc=new THREE.TorusGeometry(1,.0080,4,16,1.35);arc.rotateX(Math.PI/2);
  for(let i=0;i<4200;i++){const h=rnd(),inn=rnd()<.42,r=inn?.30+.11*h:(.25+.25*Math.sqrt(h))*(1+rr(-.07,.09)),y=N.y+(inn?.06:-.02)+h*.30+rr(-.015,.015),s=r*rr(.9,1.12),th=rr(.5,1.2);const M=new THREE.Matrix4().compose(new V3(N.x+rr(-.02,.02),y,N.z+rr(-.02,.02)),new THREE.Quaternion().setFromEuler(new THREE.Euler(rr(-.30,.30),rnd()*6.283,rr(-.30,.30))),new V3(s,s*th,s));L.push([M,[rnd(),rnd(),inn?h*.75:.35+h*.65,0]])}
  for(let i=0;i<260;i++){const a=rnd()*6.283,h=rr(.5,1),r=.46;const M=new THREE.Matrix4().compose(new V3(Math.cos(a)*r*.55,N.y+.02+h*.28,Math.sin(a)*r*.55),new THREE.Quaternion().setFromEuler(new THREE.Euler(rr(-.8,.8),rnd()*6.283,rr(-.8,.8))),new V3(.36,.26,.36));L.push([M,[rnd(),rnd(),1,0]])}
  const ap=arc.attributes.position,pv=new V3(),over=M=>{for(let i=0;i<ap.count;i+=5){pv.fromBufferAttribute(ap,i).applyMatrix4(M);if(Math.hypot(pv.x,pv.z)<.275&&pv.y>N.y+.17||pv.z<-.16&&Math.abs(pv.x)<.30&&pv.y>N.y+.265)return true}return false};
  inst(arc,straw,L.filter(e=>!over(e[0])),{whole:true});
  // a floor of finer fibre, and what it was all for
  const bowl=new THREE.SphereGeometry(.335,32,16,0,6.2832,Math.PI*.55,Math.PI*.45);bowl.scale(1,.62,1);inst(bowl,mat('',`float n=texture(tNoise,vP.xz*8.2).r*texture(tNoise,vP.xz*vec2(22.,5.5)).b; gl_FragColor=vec4(lit(vP,vec3(0.,1.,0.),vec3(.15,.085,.04)*(.3+2.*n),.9,.4,0.),1.);`,{},{side:THREE.DoubleSide,fine:true}),[[mtx(0,N.y+.27,0,0,1),W1]]);
  const egg=new THREE.SphereGeometry(1,40,28);{const p=egg.attributes.position;for(let i=0;i<p.count;i++){const y=p.getY(i),k=1-.16*y;p.setX(i,p.getX(i)*k);p.setZ(i,p.getZ(i)*k)}egg.computeVertexNormals()}
  inst(egg,mat('',/* glsl */`vec3 k=vL*1.6+vI.g*3.; float n=texture(tNoise,k.xy*.6+k.z*.3).r; vec3 a=mix(vec3(.22,.40,.43),vec3(.26,.43,.46),n); /* pale, plain blue-green shell: only a faint unevenness of tone */ float ao=mix(.40,1.,smoothstep(-.8,.3,vN.y)); gl_FragColor=vec4(lit(vP,normalize(vN),a,.36,ao,.05),1.);`,{},{fine:true}),[[mtx(-.115,N.y+.285,.06,.4,.118,.156,.118,1.25,.3),[1,.1,0,0]],[mtx(.122,N.y+.285,.035,2,.115,.153,.115,1.3,-.5),[1,.5,0,0]],[mtx(.0,N.y+.295,-.14,1.2,.116,.154,.116,1.2,.9),[1,.8,0,0]]]);
  // moss packed round the outside
  const mp=parts(G.moss_01);const mm=leafMat(mp[0].m,[.62,.80,.40]);mm.defines={FINE:1};mm.vertexShader=mm.vertexShader.replace('float hh=max(p.y,0.)*vS.y;','float hh=0.;');mm.fragmentShader=mm.fragmentShader.replace('mix(.30,1.,smoothstep(0.,.30,vL.y))','vI.a');mp.forEach(q=>recentre([q.g]));
  const up=new V3(0,1,0),ms=mp.map(()=>[]);const tuft=(x,y,z,d,s,ao)=>{const Q=new THREE.Quaternion().setFromUnitVectors(up,d.normalize()).multiply(new THREE.Quaternion().setFromAxisAngle(up,rnd()*6.28));ms[Math.floor(rnd()*mp.length)].push([new THREE.Matrix4().compose(new V3(x,y,z),Q,new V3(s,s,s)),[rr(.7,1.1),rr(.8,1.15),rr(.5,.8),ao]])};
  for(let i=0;i<1900;i++){const a=rnd()*6.283,h=Math.pow(rnd(),1.9),r=.20+.27*Math.sqrt(h);tuft(Math.cos(a)*r,N.y-.13+h*.30,Math.sin(a)*r,new V3(Math.cos(a)+rr(-.5,.5),rr(-.5,.7),Math.sin(a)+rr(-.5,.5)),rr(3.6,6.2),rr(.40,1))}
  mp.forEach((q,i)=>inst(q.g,mm,ms[i]));
  setStage(scene);
}

// ---------- the open country downstream, seen from the top of the tree
export const country=new THREE.Group();
// below the pool the river runs on through its own valley and swings away round a bend, out of sight
const turn=z=>{const u=Math.max(z-18,0);return u<75?.009*u*u:50.6+1.35*(u-75)},slope=z=>Math.max(z-18,0)<75?.018*Math.max(z-18,0):1.35;
const bend=z=>z<14?cx(z):cx(14)+turn(z),rdist=(x,z)=>Math.abs(x-bend(z))/Math.hypot(1,slope(z));
const hill=(x,z)=>{const a=smooth(-40,70,z),k=smooth(8,60,rdist(x,z));return (1-a)*(H+1.5)*smooth(6,26,Math.abs(x-bend(z)))+a*(1-z*.055)+k*(5*Math.sin(x*.013+1)*Math.cos(z*.011)+3*Math.sin(x*.031+z*.02))*(.35+.65*a)};
// the land always stands clear of the water: only the river's own bed lies below it, so the trees stand on banks, not in a lake
const vale=(x,z)=>{const d=rdist(x,z),h=Math.max(hill(x,z),.55+Math.min(.06*Math.max(d-9,0),1.6));return h+(-1.2-h)*(1-smooth(5.5,9.5,d))};
const landS=(x,z)=>z<32?bed(x,z)+(vale(x,z)-bed(x,z))*smooth(15,32,z):vale(x,z),land=(x,z)=>z<15?hill(x,z):landS(x,z);
const FAR=/* glsl */`vec3 far(vec3 c,vec3 P){ vec3 d=P-uCam; float L=length(d); d/=L; float n=texture(tNoise,P.xz*.0011+vec2(.004,0.)*uT).r; float low=smoothstep(16.,-6.,P.y+max(P.z,0.)*.055)*smoothstep(60.,260.,L)*(.15+.75*smoothstep(.42,.72,n)); float f=1.-exp(-L*.00075); return mix(airFog(c,P),mix(mix(c,hz(d)*vec3(.80,.90,1.),f),hz(d),low*.30),uHigh); }`; /* only a thin breath of mist lies in the valley: more and the river bend goes grey */
export function sky(G,T){setStage(country);scene.add(country);
  // ridges, one behind another
  [[620,34,.0052,0],[1150,72,.0031,2],[2100,150,.0017,4.4],[3600,330,.0010,1.1]].forEach(([d,h,f,s],k)=>{const n=260,w=d*3.4,v=[],id=[];for(let i=0;i<=n;i++){const x=(i/n-.5)*w,a=x*f+s,y=h*(.42+.34*Math.sin(a)+.20*Math.sin(a*2.3+1)+.09*Math.sin(a*5.1)+.03*Math.sin(a*17)+.012*Math.sin(a*53))-22;v.push(x,y,d,x,-90,d);if(i<n)id.push(i*2,i*2+1,i*2+2,i*2+2,i*2+1,i*2+3)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(v,3));g.setIndex(id);g.computeVertexNormals();const m=new THREE.Mesh(g,mat(FAR,`if(uMode>.5)discard; float n=texture(tNoise,vP.xy*.004).r*.5+texture(tNoise,vP.xy*.013).b*.5; vec3 c=vec3(.050,.085,.058)*(.5+n*1.1); vec3 d=normalize(vP-uCam); c=mix(far(c,vP),hz(d)*vec3(.82,.95,1.08),${(.04+k*.13).toFixed(2)}*smoothstep(${h.toFixed(1)},0.,vP.y*.6)+.06); gl_FragColor=vec4(c,1.);`,{},{side:THREE.DoubleSide}));m.frustumCulled=false;country.add(m)});
  // the ground under the canopy, with the river winding on where the trees part
  const g=new THREE.PlaneGeometry(1600,1000,200,160);g.rotateX(-Math.PI/2);g.translate(0,0,404);{const p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i);p.setY(i,z<24&&Math.abs(x)<19||z>=14&&z<=416&&Math.abs(x-bend(z))<24?land(x,z)-14:Math.max(land(x,z)-(z<60?1.2:3),.35))}g.computeVertexNormals()}
  const gm=new THREE.Mesh(g,mat(FAR,`if(uMode>.5)discard; float d=rd(vP); vec3 c=vec3(.018,.030,.012); c=mix(c,mix(vec3(.07,.10,.085),vec3(.27,.32,.33),smoothstep(6.,3.,d)*(.5+.7*texture(tNoise,vP.xz*vec2(.02,.005)).r)),smoothstep(7.,5.5,d)); gl_FragColor=vec4(far(c,vP),1.);`));gm.frustumCulled=false;country.add(gm);
  {const v=new THREE.PlaneGeometry(88,402,44,201);v.rotateX(-Math.PI/2);const p=v.attributes.position;for(let i=0;i<p.count;i++){const u=p.getX(i),z=p.getZ(i)+201+14.5,x=bend(z)+u;p.setXYZ(i,x,landS(x,z)-(z<60?1.2:3)*smooth(30,44,Math.abs(u)),z)}v.computeVertexNormals();
   const vm=new THREE.Mesh(v,mat(FAR,`if(uMode>.5)discard; float d=rd(vP),n=texture(tNoise,vP.xz*.05).r; float m=texture(tNoise,vP.xz*.21).g; vec3 c=mix(vec3(.016,.026,.010),vec3(.030,.040,.016),n)*(.75+.5*m); c=mix(c,mix(vec3(.040,.034,.022),vec3(.026,.036,.014),m)*(.6+.8*n),smoothstep(10.5,8.,d)); c*=mix(.6,1.,smoothstep(-.3,.4,vP.y)); /* leaf litter and grass down to a wet, dark margin */ gl_FragColor=vec4(far(c,vP),1.);`));vm.frustumCulled=false;country.add(vm)} // the valley floor by the river, finer than the country round it
  const C=[];for(let t=0;C.length<5400&&t<40000;t++){const z=-88+Math.pow(rnd(),1.7)*720,x=(rnd()-.5)*2*(60+(z+88)*.85),s=rr(10,17);if((z<16?Math.abs(x-bend(z)):rdist(x,z))<(z<16?Math.max(11+s*.42,z<-36?19:15):12+s*.45))continue;const y=land(x,z)+s*.34+rr(-1.5,2.5),k=rr(.62,1.2);C.push([mtx(x,y,z,0,s*(rnd()<.5?-1:1),s*rr(.85,1.1),1),[k*rr(.9,1.2),k,k*rr(.7,1),Math.floor(rnd()*4)]])}C.sort((a,b)=>a[0].elements[14]-b[0].elements[14]);
  inst(new THREE.PlaneGeometry(1,1),mat('uniform sampler2D tC;\n'+FAR,/* glsl */`if(uMode>.5)discard; vec2 q=vec2((vUv.x+floor(vI.a+.5))/4.,vUv.y); if(vUv.x<.004||vUv.x>.996)discard; vec4 t=texture(tC,q,-.7); float al=(t.a-.4)/max(fwidth(t.a),.001)+.5; float en=texture(tNoise,vUv*1.3+vI.r*.37).r-.5; al=min(al,1.)-3.*smoothstep(.13,.03,min(vUv.x,1.-vUv.x)+en*.22)+3.*smoothstep(.09,.02,vUv.y+en*.08); /* no card shows its straight edges: the sides fray and the foot sinks into the undergrowth */ if(al<.05)discard; float l=dot(t.rgb,vec3(.3,.6,.1)); vec3 c=mix(vec3(l),t.rgb,.82)*vI.rgb*vec3(1.0,1.10,.66); c*=mix(mix(.45,.07,top()),1.0,smoothstep(.25,.85,vUv.y)); c+=t.rgb*vec3(.8,.62,.28)*smoothstep(.55,.95,vUv.y)*.35; gl_FragColor=vec4(far(c,vP),clamp(al,0.,1.));`,{tC:T.crowns},{a2c:true,side:THREE.DoubleSide,
    vert:`vec3 c0=M[3].xyz; vec3 f=normalize(vec3(cameraPosition.x-c0.x,0.,cameraPosition.z-c0.z)); vec3 r=vec3(f.z,0.,-f.x)*sign(M[0][0]); w=vec4(c0+r*p.x*abs(M[0][0])+vec3(0.,1.,0.)*p.y*M[1][1]+f*p.y*2.,1.);`}),C,{whole:true});
  inst(new THREE.PlaneGeometry(1,1),crowns.m,crowns.L,{whole:true});birds();setStage(scene);
}
export const flock=U.uFlock={value:0}; // 0 while the camera waits among the clouds, 1 once the birds have come
function birds(){const v=[],id=[],w=[];const q=(a,b,c,d,f)=>{const o=v.length/3;v.push(...a,...b,...c,...d);w.push(...f);id.push(o,o+1,o+2,o,o+2,o+3)};
  // body, fanned tail, and wings with a rounded hand and a trailing edge; uv.x: 0 body, 1 wing
  const R=[[.50,.0],[.44,.035],[.34,.05],[.15,.075],[-.10,.065],[-.30,.035],[-.36,.03]];for(let i=0;i<R.length-1;i++){const[a,r]=R[i],[c,t]=R[i+1];q([-r,0,a],[r,0,a],[t,0,c],[-t,0,c],[0,0,0,0]);q([0,-r,a],[0,r,a],[0,t,c],[0,-t,c],[0,0,0,0])}
  q([-.03,0,-.34],[.03,0,-.34],[.13,0,-.60],[-.13,0,-.60],[0,0,0,0]);
  const WG=[[.04,.20,-.13],[.20,.25,-.10],[.40,.27,-.06],[.58,.22,-.06],[.76,.13,-.09],[.90,.02,-.13],[1.0,-.13,-.17]];for(const e of[-1,1])for(let i=0;i<WG.length-1;i++){const[x,f,k]=WG[i],[y,h,m]=WG[i+1];q([x*e,0,f],[y*e,0,h],[y*e,0,m],[x*e,0,k],[1,1,1,1])}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(v,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(v.map((_,i)=>i%3==1?1:0),3));g.setAttribute('uv',new THREE.Float32BufferAttribute(w.flatMap(a=>[a,0]),2));g.setIndex(id);
  const L=[];const keep=(k,b)=>{if(k)L.push(b)}; // all are worked out, so the random numbers everything else is placed with do not shift, but only 18 of the 46 fly
  for(let i=0;i<16;i++){const a=i<8;keep(i%8<3,[mtx(a?rr(-14,10):rr(-30,40),a?rr(37,50):rr(46,74),a?rr(-58,-44):rr(-40,0),0,rr(.72,.98)),[rnd()*6.28,rr(6.5,9.5),rr(.8,1.2),0]])}
  // three loose companies that keep crossing the opening sky, one after another: [how far off, how high, how many, when]
  for(const[D,e,n,t]of[[33,.58,8,0],[47,.40,10,45],[66,.62,12,88]])for(let i=0;i<n;i++){const al=rr(-9,9)*D/40,cr=rr(-6,6)*D/40;keep(i<Math.round(n*.4),[mtx(2.9+.674*D+.94*cr,23.8+D*e+rr(-2.5,2.5),-69.6+.739*D+.34*cr,0,rr(.74,.96)),[rnd()*6.28,rr(6.5,9.5),2,t+al]])}
  inst(g,mat('',`gl_FragColor=vec4(mix(vec3(.02,.022,.02),vec3(.5,.56,.6),.06),1.);`,{},{side:THREE.DoubleSide,vh:'uniform float uFlock;',vert:/* glsl */`float gl=smoothstep(-.2,.5,sin(uT*.55+aI.x*3.)); float f=sin(uT*aI.y+aI.x)*gl+.12; float k=uv.x; vec3 q=position; float A=.42*f,Bq=.34*sin(uT*aI.y+aI.x-.9)*gl-.10; if(k>.5){ float e=sign(q.x),x=abs(q.x); float i=min(x,.42),o=max(x-.42,0.); q.x=e*(i*cos(A)+o*cos(A+Bq)); q.y+=i*sin(A)+o*sin(A+Bq); } q.y+=.05*f;
    float yaw=aI.z>1.5?-.35+.05*sin(uT*.4+aI.x):.30+.16*sin(aI.x*5.); mat2 R=mat2(cos(yaw),-sin(yaw),sin(yaw),cos(yaw)); q.xz=R*q.xz; w=vec4(M[3].xyz+q*vS.x,1.); float s=mod(uT*3.4*aI.z+aI.x*19.1,120.)-40.,sh=smoothstep(80.,66.,s); if(aI.z>1.5){ s=mod(uT*6.2+aI.w,132.)-66.; sh=smoothstep(66.,58.,abs(s)); } w.xyz+=q*vS.x*(sh*uFlock-1.); w.xz+=s*vec2(sin(yaw),cos(yaw)); w.y+=1.4*sin(uT*.3+aI.x*2.); w.z+=3.*sin(uT*.21+aI.x);`}),L,{whole:true});
}
