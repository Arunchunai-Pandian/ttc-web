// The shape of the land: a river on a high plateau, the edge it goes over, and the gorge and pool below.
export const rnd=(s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296})(11);
export const smooth=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)};
const n2=(x,z)=>Math.sin(x*1.3+Math.sin(z*.9)*1.1)*Math.cos(z*1.1+Math.sin(x*.7))*.5+Math.sin(x*2.9+z*1.7)*Math.sin(z*3.1-x)*.22;
export const H=8.7; // height of the upper river above the pool
export const cx=z=>1.1*Math.sin(z*.16+.2);
export const across=(x,z)=>Math.abs(x-cx(z))/(1+.10*n2(z*.4,x>cx(z)?3:9));
const upper=(x,z)=>{const d=across(x,z),w=4.3,deep=.28+.85*(1-smooth(-58,-38,z));const a=Math.max(0,z+37.3-lipE(x));return H-.20*a*a+(d<w?-deep*(1-Math.pow(d/w,2.6)):Math.min((d-w)*.45,1.0)+Math.max(d-w-2.4,0)*.10)};
// the edge is a broken ledge, further out here, worn back there
export const lipE=x=>.22+.20*Math.sin(x*1.1+.6)+.12*Math.sin(x*2.7+1.9)+.05*Math.sin(x*6.1);
export const KNOBS=[[-3.0,6.5,.85],[-1.05,5.2,.70],[2.45,5.9,.85],[3.9,3.4,1.05],[-4.3,3.7,1.1],[-2.35,2.3,1.0],[2.2,1.5,1.0],[-.9,.7,.8],[4.6,.9,1.2],[-4.6,.6,1.3]]; // rock standing out of the cliff: x, y, size
export function bed(x,z){
  const d=across(x,z),w=4.3;
  let y=d<w?-1.95*(1-Math.pow(d/w,2.6)):Math.min((d-w)*.42,1.1)+Math.max(d-w-2.6,0)*.22;
  if(d<w+1) y+=(1-smooth(-19,-9,z))*1.65*(1-smooth(w-1,w+1,d))*(1-.75*(1-smooth(-31,-26,z))); // the riffle, then the plunge pool
  y+=(1-smooth(-34,-20,z))*Math.min(Math.max(d-5.4,0)*1.1,6.5); // the gorge closes in
  y+=(upper(x,z)-y)*(1-smooth(-35.95,-35.6,z-lipE(x))); // the edge
  return y+(n2(x,z)*.10+n2(x*.35,z*.35)*.14*smooth(3,6,d))*(z<-34&&d<w?.5:1);
}
export const water=(x,z)=>z<-36.1?H:0;
// ---------- things the journey passes
export const TREE=[7.3,-62],NEST=[5.3,H+10.27,-62.9],WEB=[6.1,H+1.75,-61.6];
// ---------- the one path through all of it: [progress, position, looks at]
const U=[[0,[2.9,15.1,-69.6],[12.2,22.0,-59.4]],[.05,[3.5,15.6,-67.6],[8.4,15.9,-58]],[.10,[4.65,14.4,-64.9],[5.3,10.9,-62.4]],[.145,[4.72,12.0,-64.2],NEST],[.195,[4.98,11.05,-63.6],NEST],[.24,[5.02,10.72,-63.55],NEST],[.285,[4.9,8.3,-64.0],[6.5,5.6,-61.9]],[.335,[5.35,4.7,-64.0],[6.5,2.7,-61.7]],[.385,[5.86,2.05,-62.95],WEB],[.43,[5.84,1.86,-62.62],WEB],
  [.475,[4.3,1.65,-61.8],[2.4,.9,-52]],[.52,[2.2,1.25,-56.5],[.5,.6,-45]],[.565,[.6,1.15,-48.5],[.2,.3,-36]],[.605,[.3,1.3,-41],[.2,-1.6,-29]],[.635,[.3,1.5,-35.2],[-.4,-4.4,-25]],[.67,[1.3,.1,-28],[-5,-5.2,-22.5]]].map(([p,a,b])=>[p,[a[0],a[1]+H,a[2]],b==NEST||b==WEB?b:[b[0],b[1]+H,b[2]]]);
const V=[[.70,[2.3,5.6,-21.5],[-5,3.0,-28]],[.73,[1.7,3.5,-17.5],[-.4,3.5,-34]],[.765,[.9,2.15,-13],[.2,3.9,-35]],[.795,[.6,1.5,-7.5],[.1,2.8,-35]],[.82,[1.8,1.05,0],[-.2,1.5,-22]]];
const D=[[.70,[2.9,.85,6.1],[-.6,.6,-9]],[.76,[2.1,.36,5.2],[-.7,.35,-9]],[.80,[1.65,.10,4.6],[-.4,.10,-8]],[.825,[1.5,.012,4.3],[-.4,-.10,-8]],[.87,[1.15,-.60,3.5],[-.35,-.75,-6]],[.935,[.7,-1.05,2.2],[-.25,-.85,-8]],[1,[.45,-1.18,1.0],[-.15,-.78,-9]]];
export const at=p=>p/.845*.8; // progress as first drawn -> progress on the page
export const down=p=>.8+(p-.7)/.3*.2;
export const PATH=[...[...U,...V].map(([p,a,b])=>[at(p),a,b]),...D.map(([p,a,b])=>[down(p),a,b])];
const segs=PATH.map(k=>k[1]);
const toSeg=(a,b,p,n)=>{let s=0,l=0,t;for(const i of n){const u=b[i]-a[i];s+=(p[i]-a[i])*u;l+=u*u}t=Math.min(1,Math.max(0,s/(l||1)));let d=0;for(const i of n)d+=(a[i]+(b[i]-a[i])*t-p[i])**2;return Math.sqrt(d)};
export const nearPath=(x,z,r)=>{for(let i=0;i<segs.length-1;i++){const a=segs[i],b=segs[i+1];if(Math.min(a[1]-bed(a[0],a[2]),b[1]-bed(b[0],b[2]))<4&&toSeg(a,b,[x,0,z],[0,2])<r)return true}return false};
// true where a bush of this spread would stand between the lens, or the sun, and the web
export const hidesWeb=(x,z,r)=>toSeg([5.1,0,-64.6],[6.5,0,-60.2],[x,0,z],[0,2])<r||toSeg(WEB,[WEB[0]+1.9,0,WEB[2]-1.95],[x,0,z],[0,2])<r*.8;
// the line of sight to the nest, and the line the sun takes to reach it, are kept clear of branches
const SIGHT=[[4.72,12.0+H,-64.2],[4.98,11.05+H,-63.6],[5.02,10.72+H,-63.55]],SUNWEB=[WEB[0]+.42*16,WEB[1]+.80*16,WEB[2]-.43*16],SUNWARD=[NEST[0]+.42*16,NEST[1]+.80*16,NEST[2]-.43*16];
export const fromPath=(x,y,z)=>{let m=9;for(let i=0;i<segs.length-1;i++)if(segs[i][2]<-58)m=Math.min(m,toSeg(segs[i],segs[i+1],[x,y,z],[0,1,2]));const q=[x,y,z];for(const a of SIGHT)m=Math.min(m,toSeg(a,NEST,q,[0,1,2])+.06);return Math.min(m,toSeg(NEST,SUNWARD,q,[0,1,2])+.02,toSeg(WEB,SUNWEB,q,[0,1,2]))};
