import {createCavern} from "./cavern.js";
import { makeGlyphCanvas, glyphScaleForView } from "./ocean-details.js";
// Software projection for browsers with no WebGL2. Uses the same Three.js scene,
// camera, boid transforms and coral skeletons. Nothing is loaded from a sprite sheet.
import * as T from 'three';
const {sin,cos,PI,min,max,abs,floor,exp}=Math;
const cap=x=>max(0,min(x,1)),ease=x=>cap(x)**2*(3-2*cap(x));
function randomField(){
 let seed=4231;const n=Float32Array.from({length:65536},()=>((seed=Math.imul(seed,1664525)+1013904223)>>>0)/4294967296-.5);
 return (x,y)=>{
  let i=floor(x),j=floor(y),u=x-i,v=y-j;
  u=u*u*(3-2*u);v=v*v*(3-2*v);
  let a=(i&255),b=(i+1)&255,A=(j&255)*256,B=((j+1)&255)*256;
  return (n[A+a]*(1-u)+n[A+b]*u)*(1-v)+(n[B+a]*(1-u)+n[B+b]*u)*v;
 };
}
function seaRaster(){
 const N=randomField(),surface=document.createElement('canvas'),sand=document.createElement('canvas');
 surface.width=sand.width=468;surface.height=96;sand.height=53;
 const water=surface.getContext('2d'),bed=sand.getContext('2d');
 const fr=water.createImageData(468,96),nr=bed.createImageData(468,53);
 let updated=-2,prev=-1;
 return (ctx,L,t,sun,camera)=>{
  const {w,h,ax,W,k}=L,origin=w*ax-camera.position.x*k*.13-(L.turn<1?L.turn:L.turn-2)*w;
  let grad=ctx.createLinearGradient(0,0,0,h);
  grad.addColorStop(0,'#031633');grad.addColorStop(.43,'#020a12');grad.addColorStop(.88,'#010609');grad.addColorStop(1,'#02101b');ctx.fillStyle=grad;ctx.fillRect(0,0,w,h);
  const spread=min(h*.93,w*.78);
  const haze=ctx.createRadialGradient(origin,.12*h,0,origin,h*.18,spread);
  haze.addColorStop(0,'rgba(3,100,226,'+(.41+.44*sun)+')');
  haze.addColorStop(.52,'rgba(1,69,177,'+(.18+.24*sun)+')');haze.addColorStop(1,'#03112700');
  ctx.fillStyle=haze;ctx.fillRect(0,0,w,h);
  if(t-updated>.061||abs(sun-prev)>.049){
   updated=t;prev=sun;
   const s=t*.273,F=fr.data;
   for(let y=0;y<96;y++){
    const v=y/96,D=1/(1.28-v),z=D*12.8;
    for(let i=0;i<468;i++){
      const u=(i/468-origin/w)*W,x=u*.88*D;
      const q=N(x+.47*s,z-s),r=N(x*2.6-s,z*2.6+s*.49);
      const f=N(x*5.2+q*1.2+s,z*5.2+r*1.3);
      const wave=.58*q+.36*r+.19*f+.074*N(12*x+f-s,12*z+q+s);
      const spec=ease((wave-.088)*4.95),rim=ease((wave+.14)*3.4);
      const l=exp(-.23*(u-.5)**2),bright=(.22+.42*l+sun*l*1.54);
      const m=(.21+rim*.58+spec*1.39)*bright;
      const b=4*(468*y+i),sunlit=l*sun*(.83+wave)*max(0,1-v*1.9);
      F[b]=2+8*m+54*spec*bright+sunlit*32;
      F[b+1]=11+61*m+sunlit*116;F[b+2]=28+119*m+sunlit*165;
      for(let a=0;a<3;a++){
       const raw=F[b+a];if(raw>175)F[b+a]=175+57*(1-exp((175-raw)/75));
      }
      F[b+3]=255*(1-ease(v*1.33-.22+.18*wave))*(.72+.24*l);
    }
   }
   water.putImageData(fr,0,0);
   const G=nr.data;
   const bedTime=t*.22;
   for(let j=0;j<53;j++)for(let i=0;i<468;i++){
    const v=j/53,x=(i/468-origin/w)*W,z=(v-.64)*7,X=x*(1.27-.61*v);
    const d=N(X+bedTime*.24,z*1.2),e=N(X*1.82+d,z*2.5-bedTime),q=N(X*2.56-e+bedTime,z*3.13+d);
    const glint=(exp(-abs(e+q*.43)*12)+exp(-abs(q+d*.4)*11));
    const grain=.75+.22*N(x*73,z*51);
    const f=exp(-.13*((X+.57)**2+z*z))*(.26+glint)*grain*(.17+sun);
    const b=4*(468*j+i);
    G[b]=2+13*f+234*max(0,f-.61);G[b+1]=12+199*f;G[b+2]=25+308*f;
    G[b+3]=255*ease(v*2.3)*(.55+.43*exp(-.071*x*x));
   }
   bed.putImageData(nr,0,0);
  }
  ctx.drawImage(surface,0,0,w,h*.332);
  ctx.drawImage(sand,0,h*.751,w,h*.25);
  if(sun===0)return;
  {
    const weight=sun,tall=L.phone;
    ctx.save();
    ctx.globalCompositeOperation='screen';
    ctx.globalAlpha=weight;
    ctx.fillStyle='#03246a';ctx.fillRect(0,0,w,h);
    ctx.translate(origin+k*(.37+.085*sin(.41*t)),h*(tall?.22:.319));
    ctx.scale(min(6.8*k,.75*w),h*(tall?.455:.72));
    const colour=ctx.createRadialGradient(0,0,0,0,0,1);
    colour.addColorStop(0,'#21bfdc');colour.addColorStop(.115,'#0bb2d6');
    colour.addColorStop(.32,'#009fdf');colour.addColorStop(.58,'#006bcf');
    colour.addColorStop(.8,'#003984a6');colour.addColorStop(1,'#00175300');
    ctx.globalAlpha=weight*(.812+.024*sin(t*.94));
    ctx.fillStyle=colour;ctx.fillRect(-1,-1,2,2);
    ctx.restore();
  }
  ctx.save();ctx.globalCompositeOperation='lighter';
  for(let i=0;i<46;i++){
    const a=i*14.381,run=sin(a)*cos(a*.33),x=origin+k*(run*2.4+.12*sin(.57*t+a)+.4);
    const start=h*(.041+.093*cos(a)*cos(a)),len=h*(.66+.32*cos(a*9)**2);
    const wide=k*(.059+.326*sin(a*72)**4);
    const slope=(run*.77-.86+.16*cos(a+t*.32))*k;
    const intensity=(sun*1.05)*(.015+.072*(.5+.5*sin(3*a+.92*t))**2)*exp(-2.7*run*run);
    ctx.save();ctx.translate(x,start);ctx.transform(1,0,slope/len,1,0,0);
    const g=ctx.createLinearGradient(0,0,0,len);
    g.addColorStop(0,'#88eeff00');g.addColorStop(.18,'rgba(13,154,255,'+intensity+')');g.addColorStop(1,'#31bbe600');
    ctx.fillStyle=g;
    for(let j=1;j<=3;j++){
      const w0=wide*j*.38;ctx.globalAlpha=.59;ctx.beginPath();ctx.moveTo(-w0*.55,0);ctx.lineTo(w0*.55,0);ctx.lineTo(w0*1.48,len);ctx.lineTo(-w0*1.48,len);ctx.fill();
    }
    ctx.restore();
  }
  ctx.restore();
 };
}
function drawReef(c,reef,cam,L,t,sun){
 const {w,h,k}=L,V=new T.Vector3();
 function point(q){
  V.copy(q.p);
  if(q.weight){
   V.x+=q.weight*(.065*sin(t*1.27+V.x*.66+V.z)+.037*sin(t*1.79+q.phase*4));
   V.z+=.067*q.weight*cos(t*.88+V.z+V.y*.53);
  }
  V.project(cam);return [(1+V.x)*w*.5,(1-V.y)*h*.5];
 }
 for(const r of reef.rocks){
   const [x,y]=point(r),s=k*13/(13-r.p.z),a=r.w*s,b=r.h*s;
   const g=c.createRadialGradient(x-.1*a,y-b*.87,.02*a,x,y,a*1.04);
   g.addColorStop(0,'#0a3546');g.addColorStop(.25,'#062235');g.addColorStop(.69,'#020e1d');g.addColorStop(1,'#010611');
   c.fillStyle=g;c.beginPath();for(let i=0;i<=42;i++){const ang=2*PI*i/42,rad=1+.062*sin(ang*6+r.phase)+.052*cos(ang*13);c.lineTo(x+a*cos(ang)*rad,y+b*sin(ang)*rad)}c.fill();
 }
 c.lineCap='round';
 for(const st of reef.strands){
   const q=st.pts;const [a,b]=point(q[0]),[x,y]=point(q[1]),[u,v]=point(q[2]);
   if((a<0&&u<0)||(a>w&&u>w)||min(b,v)>h)continue;
   const l=st.stage,lum=(.8+.19*sin(t*1.34+st.phase*4+v*.033))*(.5+.5*l);
   c.strokeStyle='rgba('+floor(7+50*l**4)+','+floor(46+154*l)+','+floor(78+165*l)+','+lum+')';
   c.lineWidth=max(.67,st.r*k*1.51);
   c.beginPath();c.moveTo(a,b);c.quadraticCurveTo(x,y,u,v);c.stroke();
   if(st.leaf){c.fillStyle='rgba(123,237,255,'+lum+')';c.beginPath();c.arc(u,v,max(.59,st.r*k*1.14),0,2*PI);c.fill()}
 }
}
function projectFish(c,f,k,t,sun,cam){
 const len=k*13/(13-f.p.z)*f.size;
 const a=f.yaw+Math.atan2(f.p.x-cam.position.x,13-f.p.z),side=cos(a),swim=sin(f.beat);
 const sx=.13+.87*abs(side),tint=f.tint>.85?2:f.tint>.71?1:0;
 const hues=[['#fff1cb','#c38b46','#bb641e','#5b3429','#b78760'],['#faf0da','#c6bd9d','#b68a6a','#503b38','#ccb7a0'],['#d2edf1','#428ba1','#247586','#102e3b','#80b8cb']][tint];
 const beam=exp(-.18*f.p.x*f.p.x-.095*f.p.z*f.p.z),glint=(.61+.39*sin(f.beat*.67+f.p.x*3.1)**2)*beam;
 c.save();c.translate(f.sx,f.sy);c.scale(side<0?-1:1,1);c.rotate(-Math.atan2(sin(f.pitch),sx*cos(f.pitch)));c.scale(len,len);
 c.globalAlpha=(.42+.55*ease((f.p.z+3.9)/4.6))*(.17+sun*(.23+.60*beam));
 const grad=c.createLinearGradient(0,-.162,0,.147);
 [0,.14,.41,.72,1].forEach((p,i)=>grad.addColorStop(p,hues[i]));
 const X=(x)=>x*sx+.105*swim*sin(a)*max(0,-x*2)**2;
 function path(points,fill){
  c.beginPath();c.moveTo(X(points[0]),points[1]);for(let j=2;j<points.length;j+=6)c.bezierCurveTo(X(points[j]),points[j+1],X(points[j+2]),points[j+3],X(points[j+4]),points[j+5]);c.fillStyle=fill;c.fill();
 }
 path([-.26,0,-.4,-.024,-.45,-.108,-.56,-.136,-.442,-.027,-.439,.051,-.552,.15,-.443,.1,-.396,.029,-.26,.025],hues[1]);
 path([.233,-.104,.132,-.218,.014,-.209,-.207,-.119,-.163,-.052,.085,-.101,.233,-.104],hues[1]);
 path([-.035,.074,-.058,.163,-.123,.158,-.216,.121,-.188,.086,-.145,.041,-.035,.074],hues[2]);
 path([.448,.001,.36,-.181,.041,-.184,-.148,-.084,-.236,-.038,-.302,-.022,-.357,-.028,-.365,.007,-.345,.017,-.339,.043,-.178,.029,.216,.244,.448,.001],grad);
 if(sx>.38){
  const flutter=.023*sin(f.beat*1.18);
  if(len*sx>21&&sun>.1){
    c.lineWidth=.009;
    c.strokeStyle='#24160d9a';c.beginPath();
    c.moveTo(X(.251),-.091);c.bezierCurveTo(X(.198),-.048,X(.171),.018,X(.247),.083);
    c.moveTo(X(.44),0);c.lineTo(X(.369),-.009);c.stroke();
    c.strokeStyle='#fff3c162';c.beginPath();c.moveTo(X(.204),-.039);
    c.quadraticCurveTo(X(.046),-.058,X(-.266),.004);c.stroke();
    c.lineWidth=.006;
    c.strokeStyle='rgba(213,237,238,'+(.3+.33*glint)+')';
    for(let j=0;j<4;j++)for(let i=0;i<13;i++){
      const left=X(.158-i*.026+(j%2)*.012),y=-.082+j*.04+i*.0015;
      if(i>9&&(j===0||j===3))continue;
      c.beginPath();c.moveTo(left-.009,y-.013);c.quadraticCurveTo(left+.011,y,left-.009,y+.013);c.stroke();
    }
    c.strokeStyle='rgba(185,226,240,'+(.25+.46*glint)+')';c.lineWidth=.013;
    c.beginPath();c.moveTo(X(.24),-.105);c.bezierCurveTo(X(.10),-.146,X(-.12),-.098,X(-.25),-.049);c.stroke();
    c.strokeStyle='rgba(14,28,37,.38)';c.lineWidth=.007;
    c.beginPath();for(let i=0;i<5;i++){let y=-.10+i*.046;c.moveTo(X(-.345),.006);c.lineTo(X(-.49),y)}c.stroke();

  }
  path([.18,.008,.12,.011,.034,.075+flutter,.014,.098+flutter,.073,.106+flutter,.16,.096,.18,.008],hues[2]);
  c.fillStyle=hues[0];c.beginPath();c.arc(X(.323),-.026,.028,0,2*PI);c.fill();
  c.fillStyle='#16232a';c.beginPath();c.arc(X(.323),-.026,.021,0,2*PI);c.fill();
  c.fillStyle='#fff';c.beginPath();c.arc(X(.327),-.034,.0065,0,2*PI);c.fill();
 }
 c.restore();
}
export function lite(canvas,school,camera,glyph){
 const ctx=canvas.getContext('2d',{alpha:false}),ordered=school.fish.slice(),drawWater=seaRaster();

 // Bake the shader's elliptical smoothstep falloff once for the Canvas renderer.
 const g=glyph.getContext('2d');
 g.save();
 g.translate(glyph.width/2,glyph.height/2);
 g.scale(glyph.width/1.9,glyph.height/1.8);
 const mask=g.createRadialGradient(0,0,.22,0,0,.96);
 for(let i=0;i<=32;i++)mask.addColorStop(i/32,'rgba(255,255,255,'+(1-ease(i/32))+')');
 g.globalCompositeOperation='destination-in';
 g.fillStyle=mask;g.fillRect(-1,-1,2,2);g.restore();
 let lastW,lastH;
 return (t,sun,L)=>{
   const {w,h}=L;
   if(w!==lastW||h!==lastH){
    const d=min(devicePixelRatio,1.35,Math.sqrt(1450000/(w*h)));
    canvas.width=Math.round(w*d);canvas.height=Math.round(h*d);ctx.setTransform(d,0,0,d,0,0);lastW=w;lastH=h;
   }

   drawWater(ctx,L,t,sun,camera);if(L.turn<.58){ctx.save();ctx.globalAlpha=1-ease((L.turn-.28)/.3);drawReef(ctx,L.reef,camera,L,t*.5,sun);ctx.restore()}
   if(sun<1){
     ctx.fillStyle='rgba(5,13,26,'+((.84-.72*Math.sin(L.turn*PI*.5)**2)*(1-sun))+')';ctx.fillRect(0,0,w,h);
   }
   const distance=Math.min(L.turn,2-L.turn);
   if(sun>.08 && distance<.47){
     const shift=L.turn<1?-L.turn:2-L.turn;
     const gw=(11.2*13/16.8)*L.k*glyphScaleForView(L);
     const gx=(L.ax+shift)*w+(L.turn<1?.04:L.phone?0:-1.4*13/16.8)*L.k;
     const gy=L.ay*h-(L.turn<1?.04*L.k:L.phone?h*.019:.12*L.k);
     ctx.save();ctx.globalCompositeOperation='lighter';
     ctx.globalAlpha=max(0,sun-.10)*.21*(.82+.18*sin(3.5+(t+(L.turn<1?0:2.1))*.65))*(1-ease(distance/.46));
     ctx.drawImage(glyph,gx-gw/2,gy-gw/4,gw,gw/2);ctx.restore();
   }
   atmosphere(ctx,L,t,sun);if(L.turn>1.36)bell(ctx,L,t);
   if(L.turn>.59)return;
   ordered.sort((a,b)=>a.p.z-b.p.z);
   for(const d of ordered)projectFish(ctx,d,L.k,t,sun,camera);
 };
}

function atmosphere(c,L,t,sun){
 const {w,h,turn}=L;
 const twilight=sin(turn*PI*.5)**2;
 if(twilight>.001){
   const sky=c.createRadialGradient(w*.53,h*.21,0,w*.53,h*.26,w*.63);
   sky.addColorStop(0,'#1d47993d');sky.addColorStop(1,'#09205000');
   c.globalAlpha=twilight;c.fillStyle=sky;c.fillRect(0,0,w,h);
 }
 for(let i=0;i<160;i++){
   let a=i*4.37,z=sin(a*3.2)**2;
   let x=(5+.5+.49*cos(a*13)+.012*sin(a+t*.25)-turn*(.6+.4*z))%1;
   let y=(50+.5+.48*sin(a*31)-t*(.002+.009*z))%1;
   c.globalAlpha=(.04+.21*sun+.06*twilight)*(.54+.46*cos(a+t));
   c.fillStyle='#beeeff';c.beginPath();c.arc(x*w,y*h,.5+1.14*z,0,PI*2);c.fill();
 }
 c.globalAlpha=1;
}
// Offline GLSL renders of the same mesh, requested only when needed without WebGL.
const frames=new Image();
function bell(c,L,t){
 if(!frames.naturalWidth)return;
 const {w,h,phone,turn,k,swim}=L,scale=.88*(phone?min(w*.49,h*.234):min(w*.29,h*.445));
 const idx=floor(swim.clock*8)%40;
 c.save();c.translate(w*(L.ax+(2-turn)*1.04)+k*(.14+swim.x),h*L.ay-(phone?h*.095:1.32*k)-swim.y*k);
 c.rotate(swim.heading-.14);
 const push=swim.effort*.07*sin(swim.clock*2.513);
 c.scale(1+push,1-push);
 c.drawImage(frames,256*(idx%5),432*(7-floor(idx/5)),256,432,-scale*.5,-scale*.386,scale,scale*1.6875);c.restore();
}
import {shoal} from './shoal.js';
import {habitat} from './reef.js';
export function software(canvas,host,reduced,guide){
 const scene=new T.Scene(), cam=new T.PerspectiveCamera(45,1,.05,85), school=shoal(scene,{},Math.random);
 const glyph=makeGlyphCanvas();
 const draw=lite(canvas,school,cam,glyph), L={turn:0};
 const cave=createCavern(null,null,glyph,reduced,host),ctx=canvas.getContext('2d');
 let px=0,py=0;
 const input={x:0,y:0,active:false,follow:0,burst:0,target:new T.Vector3()};
 host.addEventListener('pointermove',e=>{input.x=e.clientX;input.y=e.clientY;input.active=true});
 host.addEventListener('pointerleave',()=>input.active=false);
 let duration=2290,t=0,last=0,lit=0,beat=0,start=0,end=0,changed=0,run=true,id;
 function frame(now){
   id=null;if(!run)return;
   id=requestAnimationFrame(frame);
   if(now-last<31)return;
   const dt=min(.075,(now-last)/1000);last=now;
   const w=host.clientWidth,h=host.clientHeight;
   if(!w||!h)return;
   if(L.w!==w||L.h!==h){
     const phone=w/h<=.95,k=min(h/10,w/(phone?8:13.8));
     Object.assign(L,{w,h,k,phone,ax:phone?.5:.74,ay:phone?.29:.48,W:w/k,H:h/k});
     L.reef?.dispose();L.reef=habitat(scene,{},L);
     cam.fov=2*Math.atan(L.H/26)*180/PI;
     cam.setViewOffset(w,h,w*(.5-L.ax),h*(.5-L.ay),w,h);cam.updateProjectionMatrix();
   }
   if(!reduced)t+=dt;
   const u=reduced?1:cap((now-changed)/duration);
   L.turn=start+(end-start)*(.5-.5*cos(PI*u));
   lit+=((beat>0?1:0)-lit)*(reduced?1:1-exp(-dt*2.25));
   const sun=lit*(1-.94*ease((min(L.turn,2-L.turn)-.21)/.72))*(1-.4*ease(L.turn-1));
   const x=(input.x/w-L.ax)*L.W,y=(L.ay-input.y/h)*L.H;
   input.follow+=((input.active&&abs(x)<3.4&&beat===1?1:0)-input.follow)*(1-exp(-4*dt));
   input.target.set(x*.91,y*.91,1.2);
   cam.position.set(.1*sin(.27*t),.04*cos(.37*t),13);cam.lookAt(0,0,0);cam.rotateY(-L.turn*PI/2);cam.updateMatrixWorld();
   if(L.turn<.60)school.update(t,reduced?0:dt,L,lit,input,cam);
   L.swim=guide.advance(t,dt,L,beat>=3 && L.turn>1.91);
   L.weight=cave.weight(L.turn);
   draw(t,sun,L);
   if(L.weight>0){
     px+=((input.active&&!reduced?2*input.x/w-1:0)-px)*(1-exp(-2.2*dt));
     py+=((input.active&&!reduced?1-2*input.y/h:0)-py)*(1-exp(-2.2*dt));
     cave.render(ctx,w,h,L.turn,t,px,py,L.weight);
   }
 }
 id=requestAnimationFrame(frame);
 return {setBeat(b){
   beat=b;
   if(b>=1)cave.warm();
   if(b>=2&&!frames.src)frames.src=new URL('../assets/aurora.webp',import.meta.url);
   const dest=max(0,min(2,b-1));
   if(dest!==end){start=L.turn;end=dest;duration=1930+360*abs(end-start);changed=performance.now()}
 },setActive(a){run=a;if(a&&id===null)id=requestAnimationFrame(frame)}};
}
