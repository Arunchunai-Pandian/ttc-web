// Plants, boulders and dead wood, each grown or weathered from a seed. Sizes are in metres.
import * as THREE from 'three';
import { wood, tube, geo } from './tree.js';
const V3=THREE.Vector3;
let z=1;const seed=s=>{z=s},rnd=()=>(z=(z*48271)%2147483647)/2147483647,rr=(a,b)=>a+rnd()*(b-a);

// ---------- leaves
// one blade: runs from p along d, its face towards up; bends down along its length, folds up from the midrib, ripples at the edge
const ROW=k=>[(k%4+.5)/4,Math.floor(k/4)];
function blade(G,p,d,up,L,W,cell,seg,droop,fold,o={}){
  const S=new V3().crossVectors(d,up).normalize(),N=new V3().crossVectors(S,d).normalize(),a0=G.v.length/3,js=o.flat?[-1,1]:o.wide?[-1,-.5,0,.5,1]:[-1,0,1],c=js.length,[u,v]=ROW(cell),q=p.clone(),e=d.clone(),n=new V3(),step=L/seg,ph=rnd()*6;
  for(let i=0;i<=seg;i++){const t=i/seg;if(i){e.addScaledVector(N,-droop/seg*(o.late?2*t:1)).normalize();q.addScaledVector(e,step)}n.crossVectors(S,e).normalize();
    for(const j of js){const f=fold*Math.abs(j)-(o.cup||0)*j*j,w=W*.5,r=(o.rip||0)*Math.sin(t*9+ph+(j>0?2:0))*Math.abs(j)*w,x=j*w*(1-.25*fold*fold),y=f*w+r;G.v.push(q.x+S.x*x+n.x*y,q.y+S.y*x+n.y*y,q.z+S.z*x+n.z*y);const m=n.clone().addScaledVector(S,-Math.sign(j)*(fold-(o.cup||0)*2*Math.abs(j))*.8).normalize();G.n.push(m.x,m.y,m.z);G.uv.push(u+j*.49/4,(v+.02+.96*t)/2)}}
  for(let i=0;i<seg;i++)for(let j=0;j<c-1;j++){const a=a0+i*c+j,b=a+1,f=a+c,g=f+1;G.id.push(a,b,f,b,g,f)}return q}
// a stalk, coloured from the stem patch of the leaf picture
function stalk(G,pts,r0,r1,sides=4){const a=G.uv.length;tube(G,pts,pts.map((_,i)=>r0+(r1-r0)*i/(pts.length-1)),sides,1);for(let i=a;i<G.uv.length;i+=2){G.uv[i]=(1.1+.8*(G.uv[i]%1))/4;G.uv[i+1]=(1.1+.8*Math.abs(Math.sin(G.uv[i+1]*3)))/2}}
// an arching line: leaves the ground steeply and bends over
function arch(p,az,e0,e1,L,n,wob=.04){const o=[p.clone()],q=p.clone();let a=az;for(let i=0;i<n;i++){const t=(i+.5)/n,e=e0+(e1-e0)*Math.pow(t,1.3);a+=rr(-wob,wob);q.add(new V3(Math.cos(a)*Math.cos(e),Math.sin(e),Math.sin(a)*Math.cos(e)).multiplyScalar(L/n));o.push(q.clone())}return o}
const UP=new V3(0,1,0),dirAt=(s,i)=>s[Math.min(i+1,s.length-1)].clone().sub(s[Math.max(i-1,0)]).normalize();

function fern(sd,n,L0,pairs){seed(sd);const G=wood();
  for(let f=0;f<n;f++){const young=f/n>.78,L=L0*(young?rr(.45,.7):rr(.8,1.1)),az=f*2.4+rr(-.25,.25),m=pairs,s=arch(new V3(rr(-.02,.02),0,rr(-.02,.02)),az,young?1.45:rr(1.0,1.3),young?.5:rr(-.75,-.25),L,m+3,.02);stalk(G,s.filter((_,i)=>i%3==0||i==s.length-1),.0042,.0012,3);
    for(let i=3;i<s.length;i++){const t=(i-3)/(m-1),d=dirAt(s,i),side=new V3().crossVectors(d,UP).normalize(),nn=new V3().crossVectors(side,d).normalize(),len=L*.27*Math.pow(Math.sin(3.14159*Math.pow(.10+.89*Math.min(t,1),.72)),.8)+.008;
      for(const e of[-1,1]){const D=side.clone().multiplyScalar(e).addScaledVector(d,.30+.45*t).addScaledVector(nn,.10+rr(-.08,.08)).normalize(),l=len*rr(.9,1.06);blade(G,s[i],D,nn.clone().addScaledVector(d,rr(-.12,.12)),l,Math.min(l*.30,L/m*1.5),young?7:0,2,rr(.25,.6),.18,{flat:true})}}
    blade(G,s[s.length-1],dirAt(s,s.length-1),UP,.05,.02,7,1,.2,.1,{flat:true})}
  return geo(G)}
// long-stalked leaves from one crown: an arum, a calathea
function rosette(sd,n,h,L,asp,cell,o){seed(sd);const G=wood();
  for(let f=0;f<n;f++){const k=f/n,H=h*(1-.65*k)*rr(.85,1.1),az=f*2.4+rr(-.3,.3),s=arch(new V3(rr(-.015,.015),0,rr(-.015,.015)),az,rr(1.15,1.45),rr(o.lean-.25,o.lean+.2),H,6);stalk(G,s,o.r,o.r*.6,5);const d=dirAt(s,6),l=L*(1-.35*k)*rr(.8,1.15),out=new V3(Math.cos(az),0,Math.sin(az)),D=out.clone().multiplyScalar(Math.cos(o.tip)).addScaledVector(UP,Math.sin(o.tip)+rr(-.25,.2)).addScaledVector(d,.25).normalize();
    blade(G,s[6],D,UP.clone().add(new V3(rr(-.35,.35),0,rr(-.35,.35))),l,l*asp*2,cell,7,o.droop*rr(.7,1.3),o.fold,{wide:true,late:true,rip:o.rip})}
  return geo(G)}
function herb(sd,n,h){seed(sd);const G=wood();for(let c=0;c<n;c++){const az=c*2.4,s=arch(new V3(rr(-.03,.03),0,rr(-.03,.03)),az,1.4,rr(.4,1.1),h*rr(.6,1.1),7);stalk(G,s,.0022,.0010,3);for(let i=1;i<8;i++)for(const e of[0,1]){const d=dirAt(s,i),a=i*1.57+e*3.14+rr(-.3,.3),sd2=new V3(Math.cos(a),rr(.15,.6),Math.sin(a)).normalize(),l=h*rr(.30,.46)*(1-.45*i/8)+.008;blade(G,s[i],sd2,d.clone().add(UP),l,l*.56,3,3,rr(.4,.9),.28,{rip:.10})}}return geo(G)}
// a money-tree sapling: stems that fork, each ending in hands of seven leaflets on long stalks
function sapling(sd,h,forks,hands,L){seed(sd);const B=wood(),G=wood(),tips=[];
  const st=arch(new V3(),rr(0,6),1.5,1.35,h*.62,8,.12);tube(B,st,st.map((_,i)=>h*.020*(1-i/8*.45)+.004),9,1,(a,i)=>1+.10*Math.sin(a*3+i)+(i==0?.35:0));
  for(let f=0;f<forks;f++){const i=Math.min(8,4+Math.floor(f*4.9/forks)),b=arch(st[i],f*2.4+rr(-.4,.4),rr(.75,1.15),rr(.9,1.3),h*rr(.22,.40),5,.12);tube(B,b,b.map((_,j)=>h*.010*(1-j/5*.5)+.002),6,1);tips.push(b)}if(!forks)tips.push(st);
  for(const b of tips)for(let k=0;k<hands;k++){const i=b.length-1-Math.floor(k*.7)%3,az=k*2.4+rr(-.4,.4),s=arch(b[i],az,rr(.35,1.2),rr(-.3,.4),L*rr(.7,1.25),4);stalk(G,s,.0030,.0020,4);const c=s[4],ax=dirAt(s,4).multiplyScalar(.35).add(UP).normalize(),n=6+Math.floor(rnd()*2),x0=new V3().crossVectors(ax,new V3(Math.cos(az),0,Math.sin(az))).normalize(),y0=new V3().crossVectors(ax,x0),ph=rnd()*6,sc=rr(.75,1.15);
    for(let j=0;j<n;j++){const a=ph+j/n*6.283,D=x0.clone().multiplyScalar(Math.cos(a)).addScaledVector(y0,Math.sin(a)).addScaledVector(ax,rr(-.05,.25)).normalize(),l=L*rr(.8,1.1)*sc;blade(G,c,D,ax,l,l*.34,4,5,rr(.5,1.1),.30,{rip:.06})}}
  return[geo(B),geo(G)]}

// a leafy shrub: many stems from the ground, single leaves set alternately along every shoot
const SIDES=7,TW=2,STX=2;/* a shrub is full from low down: side shoots from the second node, twigs off those */
function shrub(sd,h,stems,L){seed(sd);const B=wood(),G=wood();const shoot=(p,az,e,l,r,lv)=>{const n=9,s=arch(p,az,e,e-rr(.2,.8),l,n,.10);tube(B,s,s.map((_,i)=>r*(1-i/n*.7)+.0012),lv?4:6,1);for(let i=lv?1:2;i<=n;i++){const d=dirAt(s,i),a=i*2.4+rr(-.5,.5),x=new V3().crossVectors(d,UP).normalize(),y=new V3().crossVectors(x,d),D=x.multiplyScalar(Math.cos(a)).addScaledVector(y,Math.sin(a)*.6).addScaledVector(d,.55).normalize();const ls=L*rr(.7,1.15)*(lv>1?.8:1);blade(G,s[i],D,UP.clone().add(new V3(rr(-.3,.3),0,rr(-.3,.3))),ls,ls*.42,i%3?4:3,3,rr(.3,.9),.25,{rip:.06})}
    if(lv<1)for(let k=0;k<SIDES;k++){const i=2+Math.floor(k*6.5/SIDES);shoot(s[i],az+k*2.4,rr(.25,1.0),l*rr(.35,.6),r*.45,1)}else if(lv<2)for(let k=0;k<TW;k++){const i=3+k*2;shoot(s[i],az+k*2.4+1.2,rr(.2,.9),l*rr(.3,.45),r*.5,2)}};
  for(let k=0;k<stems+STX;k++)shoot(new V3(rr(-.04,.04),0,rr(-.04,.04)),k*2.4+rr(-.3,.3),rr(1.1,1.45),h*rr(.75,1.05),h*.009+.002,0);return[geo(B),geo(G)]}

// ---------- stone: a ball split by flat breaks, then roughened
const H=(x,y,w)=>{let h=Math.imul(x,374761393)^Math.imul(y,668265263)^Math.imul(w,2147483647-1640531527);h=Math.imul(h^h>>>13,1274126177);return((h^h>>>16)>>>0)/4294967295};
const n3=(x,y,w)=>{const X=Math.floor(x),Y=Math.floor(y),Z=Math.floor(w);let a=x-X,b=y-Y,c=w-Z;a=a*a*(3-2*a);b=b*b*(3-2*b);c=c*c*(3-2*c);const q=(i,j,k)=>H(X+i,Y+j,Z+k),l=(p,r,t)=>p+(r-p)*t;return l(l(l(q(0,0,0),q(1,0,0),a),l(q(0,1,0),q(1,1,0),a),b),l(l(q(0,0,1),q(1,0,1),a),l(q(0,1,1),q(1,1,1),a),b),c)*2-1};
const fb=(x,y,w,o)=>{let r=0,a=.5;for(let i=0;i<o;i++){r+=a*n3(x,y,w);x=x*2.03+1.7;y=y*2.03+3.1;w=w*2.03+5.3;a*=.5}return r};
function ball(k,f){const id=[],P=[],M=new Map(),v=new V3();for(let s=0;s<6;s++){const g=[];for(let j=0;j<=k;j++)for(let i=0;i<=k;i++){const a=Math.tan((i/k*2-1)*.7854),b=Math.tan((j/k*2-1)*.7854);v.set(...[[1,b,-a],[-1,b,a],[a,1,-b],[a,-1,b],[a,b,1],[-a,b,-1]][s]).normalize();const key=[v.x,v.y,v.z].map(q=>Math.round(q*4e3)).join();if(!M.has(key)){M.set(key,P.length/3);P.push(...f(v))}g.push(M.get(key))}for(let j=0;j<k;j++)for(let i=0;i<k;i++){const a=g[j*(k+1)+i],b=g[j*(k+1)+i+1],c=g[(j+1)*(k+1)+i],d=g[(j+1)*(k+1)+i+1];id.push(a,b,c,b,d,c)}}
  const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.Float32BufferAttribute(P,3));G.setAttribute('uv',new THREE.Float32BufferAttribute(new Float32Array(P.length/3*2),2));G.setIndex(id);G.computeVertexNormals();return G}
function rock(sd,sx,sy,sz,k,o={}){seed(sd);const pl=Array.from({length:o.cuts||11},()=>{const v=new V3(rr(-1,1),rr(-.8,1),rr(-1,1)).normalize();return[v,rr(.62,.95)]}),e=o.edge||26,s=sd*7.3;
  return ball(k,d=>{let r=1.05;for(const[n,w]of pl){const c=d.dot(n);if(c>.08){const q=w/c;r=-Math.log(Math.exp(-e*r)+Math.exp(-e*q))/e}}const x=d.x*r,y=d.y*r,w=d.z*r;r*=1+.16*fb(x*1.4+s,y*1.4,w*1.4,3)+.10*fb(x*4+s,y*5,w*4,4)-.05*Math.abs(n3(x*2.6,y*4.2+s,w*2.6));
    if(o.strata){const l=y*o.strata+fb(x*1.2+s,y,w*1.2,2)*1.6,f=l-Math.floor(l);r*=1+.16*(H(Math.floor(l),sd,3)-.5)-.065*Math.pow(1-f,6)} /* thin beds, each undercut sharply beneath its lip */return[d.x*r*sx*.5,d.y*r*sy*.5,d.z*r*sz*.5]})}

// ---------- dead wood
function trunk(sd){seed(sd);const G=wood(),n=64,P=[],R=[],s=5.1,L=4.05;const ring=(x,r)=>{P.push(new V3(x,.09*Math.sin(x*.9+1),.07*Math.sin(x*1.3)));R.push(r)};
  for(const[a,r]of[[.55,.05],[.50,.20],[.30,.33],[.10,.38],[.0,.41]])ring(-L/2+a,r);for(let i=0;i<=n;i++){const t=i/n;ring(-L/2+t*L,.47-.07*t+.10*Math.exp(-t*9))}for(const[a,r]of[[.0,.33],[.08,.30],[.22,.24],[.38,.12],[.42,.03]])ring(L/2-a,r);
  tube(G,P,R,44,3,(a,i,p)=>{const c=Math.cos(a),q=Math.sin(a),x=p.x,en=Math.min(1,(L/2-Math.abs(x))*3);return 1+.10*fb(c*1.6+s,q*1.6,x*.7,3)+.10*fb(c*5,q*5+s,x*1.1,3)-.10*Math.max(0,n3(c*3,q*3,x*.55+s))*1.4+(1-en)*.22*n3(c*5,q*5,s+(x>0?9:0))});
  // snapped, not sawn: both ends thin out and split into uneven splinters
  for(let i=0;i<G.v.length;i+=3){const x=G.v[i],y=G.v[i+1],z=G.v[i+2],e=Math.max(0,Math.abs(x)-(L/2-.75))/.75;if(!e)continue;const a=Math.atan2(z,y),c=Math.cos(a),q=Math.sin(a),o=x>0?7:0,k=1-.50*Math.min(1,e)*(.65+.35*c),r=Math.min(1,Math.hypot(y,z)/.30);
    G.v[i]=x+Math.sign(x)*e*e*r*(.50*n3(c*1.3+o,q*1.3,s)+.34*n3(c*5+o,q*5,s)+.16*n3(c*13+o,q*13,s));G.v[i+1]=y*k-.05*e;G.v[i+2]=z*k}
  // broken stubs of branches
  for(const[x,a,l,r]of[[-.7,.9,.35,.10],[.5,2.4,.28,.08],[1.1,.2,.42,.07]]){const d=new V3(.35,Math.sin(a),Math.cos(a)).normalize(),p=new V3(x,Math.sin(a)*.30,Math.cos(a)*.30),q=[0,.3,.6,.85,1,1].map(t=>p.clone().addScaledVector(d,t*l+.1));tube(G,q,[r*1.8,r*1.2,r,r*.9,r*.8,.005],12,1,(b,i)=>1+.2*n3(Math.cos(b)*3,Math.sin(b)*3,i+x*9))}
  const g=geo(G);g.computeVertexNormals();seam(g);return g}
// where a tube closes on itself the two edges must agree on which way they face
function seam(g){const p=g.attributes.position,n=g.attributes.normal,M=new Map(),v=new V3();for(let i=0;i<p.count;i++){const k=[p.getX(i),p.getY(i),p.getZ(i)].map(q=>Math.round(q*2e4)).join();(M.get(k)||M.set(k,[]).get(k)).push(i)}for(const L of M.values())if(L.length>1){v.set(0,0,0);for(const i of L)v.add(new V3().fromBufferAttribute(n,i));v.normalize();for(const i of L)n.setXYZ(i,v.x,v.y,v.z)}}
function roots(sd){seed(sd);const G=wood();const run=(p,az,L,r,lv)=>{const n=12,s=[p.clone()],q=p.clone();let a=az,e=lv?rr(-.3,.1):rr(.1,.6);for(let i=0;i<n;i++){a+=rr(-.28,.28);e+=rr(-.24,.12)-(q.y>.0?.10:-.10);q.add(new V3(Math.cos(a)*Math.cos(e)*1.2,Math.sin(e),Math.sin(a)*Math.cos(e)*.75).multiplyScalar(L/n));s.push(q.clone())}
    const sd1=rnd()*99;tube(G,s,s.map((_,i)=>r*Math.pow(1-i/n*.93,.8)+.006),lv?7:11,lv?1:2,(b,i)=>1+.22*n3(Math.cos(b)*1.8+sd1,Math.sin(b)*1.8,i*.45));if(lv<2)for(let k=0;k<(lv?1:3);k++){const i=3+Math.floor(rnd()*7);run(s[i],a+rr(-1.2,1.2),L*rr(.35,.6),r*.5*(1-i/n*.5),lv+1)}};
  for(let k=0;k<15;k++)run(new V3(rr(-.5,.5),rr(.05,.35),rr(-.3,.3)),k/15*6.283+rr(-.2,.2),rr(1.1,1.9),rr(.07,.17),0);return geo(G)}

// ---------- everything the valley asks for, by the name it asks with. k: how the surface colour is tuned
export function grow(T){const F={map:T.fol_c,normalMap:T.fol_n},bark=k=>({map:T.bark_c,normalMap:T.bark_n,k}),stone=k=>({tri:true,map:T.rock_c,normalMap:T.rock_n,k}),G={},P=(n,m,gs)=>G[n]=gs.map((g,i)=>({g,m,name:n+'_'+i}));
  P('fern_02',F,[fern(11,13,.56,19),fern(23,11,.50,19),fern(37,7,.34,15),fern(51,8,.31,15)]);
  P('anthurium_botany_01',F,[rosette(5,9,.44,.34,.30,1,{r:.0050,lean:.9,tip:-.35,droop:.7,fold:.22,rip:.10}),rosette(6,8,.36,.28,.30,1,{r:.0045,lean:.9,tip:-.30,droop:.7,fold:.22,rip:.10}),rosette(7,6,.24,.20,.30,1,{r:.0035,lean:.9,tip:-.2,droop:.7,fold:.25,rip:.1}),rosette(8,7,.28,.26,.30,1,{r:.0040,lean:.9,tip:-.35,droop:.8,fold:.22,rip:.1}),rosette(9,5,.14,.14,.30,1,{r:.003,lean:.9,tip:0,droop:.6,fold:.25,rip:.1}),rosette(10,5,.12,.13,.30,1,{r:.003,lean:.9,tip:0,droop:.6,fold:.25,rip:.1})]);
  P('calathea_orbifolia_01',F,[rosette(15,11,.28,.22,.42,2,{r:.0035,lean:1.0,tip:.15,droop:.5,fold:.16,rip:.16}),rosette(16,8,.21,.17,.42,2,{r:.003,lean:1.0,tip:.2,droop:.5,fold:.16,rip:.16}),rosette(17,8,.19,.18,.42,2,{r:.003,lean:1.0,tip:.1,droop:.5,fold:.16,rip:.16}),rosette(18,5,.09,.11,.42,2,{r:.002,lean:1.0,tip:.2,droop:.5,fold:.16,rip:.1})]);
  P('weed_plant_02',F,[herb(25,7,.12),herb(26,5,.10),herb(27,5,.08),herb(28,4,.07),herb(29,3,.07)]);
  const S=[sapling(31,.74,3,5,.15),shrub(32,.62,3,.13),shrub(33,.98,4,.14),shrub(34,1.55,5,.15)];G.pachira_aquatica_01=S.flatMap(([b,l],i)=>[{g:b,m:bark([.24,.40,.12]),name:'bark_'+i},{g:l,m:F,name:'leaves_'+i}]);
  P('rock_moss_set_02',stone([.95,1.0,.92]),[[1.2,.75,1],[1.6,.8,1],[1.6,.95,1.45],[2.1,1.5,1.15],[2.2,1,1.55],[1.95,1.5,1.5],[1.7,.95,1.2]].map((s,i)=>rock(41+i,...s,22)));
  P('rock_moss_set_01',stone([.9,.8,.62]),[[2.2,1.6,3.3],[2.6,1.5,3.2],[2.1,1.3,2.1],[2.1,1.9,2],[1.8,1.4,3],[2.1,1.5,2.7]].map((s,i)=>rock(61+i,...s,22)));
  P('rock_face_01',stone([1.6,1.6,1.6]),[rock(81,5.2,3.9,4.0,72,{strata:10,cuts:16,edge:34})]);P('rock_face_02',stone([1.7,1.7,1.7]),[rock(83,2.9,2.7,2.3,72,{strata:8,cuts:16,edge:34})]);
  P('dead_tree_trunk_02',bark([.47,.43,.33]),[trunk(91)]);P('root_cluster_01',bark([.42,.30,.22]),[roots(95)]);
  // moss shoots: two crossed cards, bent outward at the tip
  P('moss_01',F,Array.from({length:8},(_,i)=>{seed(101+i);const g=wood(),h=rr(.018,.032);for(const a of[0,1.57]){const c=a+rr(-.3,.3),s=new V3(Math.cos(c),0,Math.sin(c));blade(g,new V3(),UP,s,h,h*rr(.55,.8),6,3,rr(.15,.6),0,{flat:true})}return geo(g)}));
  return G}
