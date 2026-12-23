/* The Idea. A camera in the intermediate 90° direction. Distances are in
   metres. A focal length of one frame height keeps layout and optics in sync. */
import * as T from 'three';

const {sin,cos,PI,min,max,abs,pow,sqrt,exp}=Math;
const tau=2*PI;
const sat=u=>min(1,max(0,u));
const smooth=(a,b,x)=>{const q=sat((x-a)/(b-a));return q*q*(3-2*q)};
const bell=x=>exp(-x*x);
const photo=new Image();
photo.decoding='async';
function warm(){
 if(!photo.src)photo.src=new URL('../assets/cavern.webp',import.meta.url);
}
function compose(w,h){
 const portrait=w/h<=.95;
 const cx=portrait?.514:.18, cy=portrait?.244:.442;
 const H=portrait?h*.558:max(h*1.08,w*.418), W=portrait?max(w*1.19,H*1.5):max(w*.76,min(w*1.04,H*1.50));
 const left=w*cx-.427*W,top=cy*h-.433*H;
 return {w,h,portrait,W,H,cx,cy,left,top,span:min(w*(portrait?.412:.223),h*(portrait?.217:.37))};
}

// Model the limestone vault, the more distant blue water and a sloping
// shelf separately in depth. The colour map is projected from the rest pose.
function chamberGeometry(L){
 const {w,h,W,H,left,top}=L;
 const g=new T.PlaneGeometry(1,1,154,108);
 const p=g.attributes.position,v=g.attributes.uv;
 for(let i=0;i<p.count;i++){
   const x=v.getX(i)*2-.5,y=1.6-2.2*v.getY(i);
   const u=(x*w-left)/W,b=(y*h-top)/H;
   const vault=.137+.72*pow(max(0,u-.475),1.24)+.016*sin(19*u)+.013*cos(52*u);
   const ceiling=smooth(vault+.124,vault-.055,b);
   const rock=max(ceiling,smooth(.58,.91,u+.04*sin(21*b)));
   const floor=smooth(.578,.99,b+.015*sin(17*u));
   const D=27/(1+rock*2.7+floor*4.4);
   p.setXYZ(i,(x-.5)*(w/h)*D,(.5-y)*D,-D);
   v.setXY(i,u,b);
 }
 return g;
}
const wallVS=`
 varying vec2 st,localView;
 void main(){
   st=uv; localView=position.xy/(-position.z);
   gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
 }`;
const wallFS=`
 varying vec2 st,localView;
 uniform sampler2D limestone,field,signature;
 uniform float clock,fade,energy,v3Mode;
 uniform vec2 offset; uniform float ratio;
 uniform vec4 echo;
 float smoothNoise(vec2 p){return texture2D(field,p*.0625).r-.5;}
 float grain(vec2 p){return fract(52.982*fract(dot(p,vec2(.06711056,.00583715))));}
 void main(){
   vec2 screen=vec2(localView.x+.5*ratio,.5-localView.y);
   vec2 texUV=vec2(st.x,1.-st.y);
   vec3 s=texture2D(limestone,texUV).rgb;
   vec2 r=st-vec2(.429,.115);
   float t=clock;
   // The vault texture already contains shafts. Modulate transmission
   // broadly instead of adding another set of beams over the sun.
   float pulse=smoothNoise(st*3.7+vec2(.11*t,-.085*t));
   vec3 water=s*vec3(.63,.84,.89);
   water*=1.+.083*pulse+.014*sin(.68*t);
   water*=1.-.21*exp(-24.*dot(r,r));
   // V3: Completely replace open-water backdrop with deep dark abyssal ocean (zero baked right->left rays!),
   // project crisp volumetric sun rays LEFT->RIGHT, & pop limestone ceiling rock details
   float rockMask=0.;
   if(v3Mode>.005){
     // 1. Replace open water window with rich luminous deep-cobalt water (zero baked right->left rays, crisp manta silhouette!)
     float archWater=smoothstep(.10,.24,s.b);
     float notSand=1.-smoothstep(.60,.69,st.y)*smoothstep(.14,.42,s.g);
     float openWindow=archWater*smoothstep(.02,.09,st.y)*smoothstep(.73,.59,st.y)*notSand;
     float waterTex=smoothNoise(st*6.5+vec2(.04*t,-.03*t))*.5+.5;
     float mantaGlow=exp(-pow((st.x-.40)/.26,2.)-pow((st.y-.42)/.34,2.));
     vec3 deepAbyss=vec3(.006,.038,.115)
                   +vec3(.010,.068,.165)*smoothstep(.72,.08,st.y)*(.85+.30*waterTex)
                   +vec3(.014,.095,.200)*mantaGlow;
     water=mix(water,deepAbyss,openWindow*v3Mode);

     // 2. Volumetric striated sun rays pouring diagonally from upper-LEFT to lower-RIGHT
     vec2 rayOrigin=vec2(.24,-.05);
     vec2 rel=st-rayOrigin;
     float rayDist=length(rel);
     float ang=atan(rel.x,max(.001,rel.y)); // positive = slanted left -> right
     float angDiff=ang-.46;
     float coneCore=exp(-pow(angDiff/.21,2.));
     float coneSoft=exp(-pow(angDiff/.42,2.));
     float f1=smoothNoise(vec2(angDiff*14.+t*.08,t*.12));
     float f2=smoothNoise(vec2(angDiff*34.-t*.11+f1*.35,t*.18+1.9));
     float f3=smoothNoise(vec2(angDiff*72.+f2*.30+t*.14,t*.15+4.1));
     float streak=clamp(.46+f1*.72+f2*.64+f3*.42,.05,1.65);
     float filaments=pow(streak,1.82);
     // Occlude cleanly behind the jagged limestone cave arch while letting rays illuminate into the seabed
     float archPass=mix(smoothstep(.10,.24,s.b),1.,smoothstep(.42,.58,st.y));
     float vFalloff=smoothstep(.04,.15,rayDist)*exp(-rayDist*1.25)*smoothstep(.92,.60,st.y);
     vec3 lrRays=vec3(.010,.115,.22)*coneSoft*exp(-rayDist*1.05)*.34
               +vec3(.085,.48,.65)*coneCore*(.20+.80*filaments)*vFalloff*1.12
               +vec3(.46,.88,.96)*pow(coneCore,2.15)*filaments*exp(-rayDist*1.90)*vFalloff*.72;
     float entryGlow=exp(-pow(angDiff/.25,2.))*exp(-pow((st.y-.10)/.085,2.))*archPass;
     lrRays+=vec3(.34,.80,.92)*entryGlow*.46;
     water+=lrRays*archPass*v3Mode;

     // 3. Sculpt crisp limestone rock ceiling details & subtle turquoise underside bounce
     vec2 px=vec2(.0022,.0034);
     vec3 sL=texture2D(limestone,texUV-vec2(px.x,0.)).rgb;
     vec3 sR=texture2D(limestone,texUV+vec2(px.x,0.)).rgb;
     vec3 sU=texture2D(limestone,texUV+vec2(0.,px.y)).rgb;
     vec3 sD=texture2D(limestone,texUV-vec2(0.,px.y)).rgb;
     vec3 sBlur=(sL+sR+sU+sD)*.25;
     float sLum=dot(s,vec3(.21,.72,.07));
     float bLum=dot(sBlur,vec3(.21,.72,.07));
     float microRelief=sLum-bLum;
     float underEdge=clamp(dot(sU-sD,vec3(.25,.60,.15))*2.6,0.,1.);
     float ceilZone=smoothstep(.54,.08,st.y);
     float darkRock=smoothstep(.26,.045,s.b)*smoothstep(.003,.022,sLum);
     rockMask=ceilZone*darkRock*v3Mode;
     vec3 rockPop=water*(1.+microRelief*4.8);
     rockPop*=mix(.62,1.38,smoothstep(.015,.14,sLum));
     float causticBounce=.78+.22*sin(st.x*18.+t*.75+pulse*3.);
     rockPop+=vec3(.045,.20,.26)*max(microRelief,0.)*2.4*causticBounce;
     rockPop+=vec3(.032,.165,.23)*underEdge*.48*causticBounce;
     float archGlow=exp(-pow((st.x-.56)/.24,2.))*smoothstep(.46,.08,st.y);
     rockPop+=vec3(.022,.11,.17)*smoothstep(.018,.11,sLum)*archGlow*.75;
     water=mix(water,max(rockPop,vec3(.002,.008,.020)),rockMask);
   }
   // Light refracted onto the shelf, in perspective along the cave floor.
   if(st.y>.54){
     vec2 p=vec2((st.x-.41)*2.,.85)/max(.092,st.y-.459);
     vec2 wave=texture2D(field,.12*p+.019*t).rg-.5;
     float a=smoothNoise(p*2.1+.56*wave-.34*t);
     float b=smoothNoise(p*1.6-.69*wave+.28*t);
     float edge=exp(-abs(a+b*.69)*13.);
     float key=smoothstep(.64,.77,st.y)*smoothstep(.09,.79,s.g);
     water*=1.+(.20*a+.18*b+.19*edge-.08)*key;
     water+=vec3(.062,.079,.088)*key*edge;
     water*=1.-.45*smoothstep(.765,1.,st.y);
   }
   float rightEdgeStart=mix(.72,.80,v3Mode);
   float rightEdgeEnd=mix(.96,.995,v3Mode);
   float edgeWarp=smoothNoise(st*8.5+vec2(.3,.7))*.065*v3Mode;
   float depth=smoothstep(-.06,.065,st.x)*(1.-smoothstep(rightEdgeStart,rightEdgeEnd,st.x+edgeWarp));
   depth*=smoothstep(-.025,.05,st.y)*(1.-smoothstep(.91,1.02,st.y));
   vec3 ink=vec3(.006,.043,.134)+vec3(.0,.09,.14)*exp(-2.*max(screen.y,0.));
   // In V3, do not paint flat blue ink over the fading rock edge — let alpha merge cleanly into deep ocean background
   water=mix(ink,water,mix(depth,1.,v3Mode));
   // One intact signature on the far wall. Its UVs travel with the rock.
   float scale=.87+.039*sin(clock*.72)+.016*energy;
   vec2 uv=(screen-echo.xy-offset)/vec2(echo.z,.5*echo.z)/scale;
   float radial=1.-smoothstep(.24,.96,length(uv*vec2(1.9,1.8)));
   float a=texture2D(signature,vec2(.5+uv.x,.5-uv.y)).a;
   water+=vec3(.49,.85,1.)*(.168+.019*sin(clock*.82))*a*radial;
   float x=screen.x/ratio;
   float shadeBase=echo.w>.5?smoothstep(.31,.56,screen.y):smoothstep(.24,.52,x);
   // In V3, preserve the sculpted rocky cave ceiling further across the top while keeping the text area serene & dark
   float ceilKeep=(1.-smoothstep(.16,.38,screen.y))*smoothstep(.82,.42,x+edgeWarp)*v3Mode;
   float shade=mix(shadeBase,shadeBase*(1.-ceilKeep*.78),v3Mode);
   // Lift deepest rock shadows softly during turns, but in V3 keep deep crevices rich & non-muddy when settled
   float luma=dot(water,vec3(.21,.72,.07));
   float darkCut=mix(smoothstep(.008,.075,luma),1.,smoothstep(.62,.96,fade));
   vec3 floorClamp=mix(vec3(.004,.024,.078)*(1.-fade*.55),vec3(.002,.009,.024)*(1.-fade*.4),v3Mode);
   water=max(water,floorClamp);
   float cavernPresence=depth*(1.-shade*mix(.94,.90,v3Mode))*darkCut;
   water+=.006*(grain(gl_FragCoord.xy)-.5);
   float coast=smoothstep(-.08,.18,x)*(1.-smoothstep(.84,1.08,x));
   gl_FragColor=vec4(water,fade*coast*cavernPresence);
 }`;

// Parametric reef manta. Spanwise travel of the bend and a delayed trailing
// edge give the wing tips a different path on the power and recovery strokes.
function reefManta(soft){
 const g=new T.BufferGeometry(), points=[], faces=[], kind=[];
 const n=soft?42:74, m=soft?16:32;
 function patch(a,b,fn,skin){
   const start=points.length;
   for(let j=0;j<=b;j++)for(let i=0;i<=a;i++){
     const p=fn(i/a,j/b);
     points.push(p);kind.push(skin);
     if(i<a&&j<b){
       const k=start+j*(a+1)+i;
       faces.push(k,k+1,k+a+1,k+1,k+a+2,k+a+1);
     }
   }
 }
 patch(n,m,(u,v)=>{
   const x=u*2-1,q=abs(x);
   const angle=v*tau;
   const front=.327-.048*smooth(.093,.19,q)-.54*pow(q,1.80);
   const back=-.463+.302*smooth(.0,.54,q)-.100*pow(q,2.15);
   const chord=(front-back)*sqrt(1-pow(q,20));
   const f=.5-.5*cos(angle);
   const thick=.115*bell(q/.158)+.035*(1-q);
   return [x,thick*sin(angle)*(.65+.55*f),front-(1-f)*chord,(1-f)*(1-pow(q,2.3))];
 },0);
 for(const side of [-1,1]){
   // Paired rolled cephalic fins and the eye lobes.
   patch(soft?9:19,12,(u,v)=>{
     const a=v*tau,r=.041*sqrt(1-pow(u,4))+.003;
     return [side*(.125+.04*sin(u*PI*.89)+r*cos(a)),.007-.048*sin(u*PI)+.036*u*u+r*sin(a)*.72,.224+.303*u,0];
   },1);
   patch(10,10,(u,v)=>[side*(.15+.025*sin(u*PI)*cos(v*tau)),.006+.018*sin(u*PI)*sin(v*tau),.254+.029*cos(PI*u),0],2);
   patch(8,6,(u,v)=>[side*(.074+.043*sin(u*PI)+.007*cos(v*tau)),.012*sin(v*tau),-.31-.172*u+.055*v,0],0);
 }
 patch(18,9,(u,v)=>[.011*sin(v*tau)*(1-u),.042+.116*u-.03*v,-.238-.177*v-.125*u+.096*v*u,0],1);
 patch(38,8,(u,v)=>[cos(v*tau)*(.017*pow(1-u,3)+.0041),.009+sin(v*tau)*(.015*pow(1-u,3)+.0040),-.399-u*1.24,0,u],1);
 const attr=new T.BufferAttribute(new Float32Array(points.length*3),3);
 g.setAttribute('position',attr);
 g.setAttribute('skin',new T.Float32BufferAttribute(kind,1));
 g.setIndex(faces);
 const mat=new T.ShaderMaterial({
  side:T.DoubleSide,transparent:true,uniforms:{fade:{value:1},clock:{value:0}},
  vertexShader:`
   varying vec3 normalV,local,viewV; varying float id;
   attribute float skin;
   void main(){
     local=position; id=skin;
     normalV=normalMatrix*normal;
     vec4 view=modelViewMatrix*vec4(position,1.);
     viewV=-view.xyz;
     gl_Position=projectionMatrix*view;
   }`,
  fragmentShader:`
   uniform float fade,clock;
   varying vec3 normalV,local,viewV; varying float id;
   void main(){
     vec3 N=normalize(normalV),V=normalize(viewV);
     if(dot(N,V)<0.)N=-N;
     vec3 L=normalize(vec3(.34,1.,-.53));
     float rim=pow(max(0.,1.-abs(dot(N,V))),3.);
     float key=max(0.,dot(L,N));
     float bounce=.12+.17*abs(N.y);
     float shimmer=.72+.25*sin(27.*local.x+6.*sin(7.*local.z+clock)+clock);
     float shoulder=abs(local.x)-.18+.34*local.z;
     float fleck=exp(-50.*abs(shoulder)-46.*pow(abs(local.z-.067),2.));
     vec3 albedo=mix(vec3(.006,.032,.061),vec3(.038,.139,.19),key);
     if(id<.5)albedo+=vec3(.14,.27,.28)*fleck*key;
     if(id>1.5)albedo=vec3(.003,.014,.021);
     albedo+=vec3(.27,.76,.86)*(key+.16)*rim*shimmer+vec3(.017,.088,.156)*bounce;
     albedo+=vec3(.05,.12,.16)*key*key*shimmer;
     gl_FragColor=vec4(albedo,fade);
   }`
 });
 const mesh=new T.Mesh(g,mat);
 mesh.frustumCulled=false;
 mat.forceSinglePass=true;
 function swim(t,L,fade,sway,amount){
   const a=t*.18+.38;
   const beat=t*1.73+.27*sin(.77*t);
   const travel=L.span/L.h;
   const z=8+travel*3.1*cos(a);
   const x=L.cx-(L.portrait?.028:.022)+(.326*sin(a)-.094)*L.span/L.w;
   const y=L.cy+(L.portrait?.52:1)*(.026+.035*cos(a*2.0+.5)+.0065*sin(beat-1));
   const unit=travel*4.62;
   mesh.position.set((x-.5)*L.w/L.h*z,(.5-y)*z,-z);
   mesh.scale.setScalar(unit);
   const course=Math.atan2(.98*cos(a),1.1*sin(a));
   mesh.rotation.set(-.04+.11*sin(2*a+.55)+.038*cos(beat),course,.45+.13*sin(a-.64)+.09*cos(beat)+sway*.095,'YXZ');
   mat.uniforms.fade.value=fade;
   mat.uniforms.clock.value=t;
   for(let i=0;i<points.length;i++){
     let [x,y,z,back,tail]=points[i];
     if(tail){
       x+=tail*(.12*sin(.98*t-4*tail)-.21*tail);
       y+=tail*(.059*cos(.92*t-5*tail)-.09*tail);
     }else if(abs(x)>.164){
       const q=(abs(x)-.164)/.836,phase=beat-q*1.25-back*.45;
       const amplitude=.448+.05*amount;
       y+=q*q*(.098+amplitude*sin(phase))+.064*q*sin(beat+.24)-.05*back*q*cos(phase);
       x*=1-.148*q*q*pow(sin(phase)+.165,2);
       z+=q*.034*cos(phase);
     }
     attr.setXYZ(i,x,y,z);
   }
   attr.needsUpdate=true;
   if(!soft)g.computeVertexNormals();
   mesh.updateMatrixWorld();
 }
 // In Canvas mode project the same animated vertices, including the tail and fins.
 const clip=new T.Matrix4(),pt=new T.Vector3(),screen=points.map(()=>[0,0]);
 function draw(c,cam,L){
   clip.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse).multiply(mesh.matrixWorld);
   for(let i=0;i<points.length;i++){
     pt.fromBufferAttribute(attr,i).applyMatrix4(clip);
     screen[i][0]=L.w*(pt.x+1)*.5;
     screen[i][1]=L.h*(.5-pt.y*.5);
   }
   let y1=Infinity,y2=-Infinity;
   for(let i=0;i<(m+1)*(n+1);i++){y1=min(y1,screen[i][1]);y2=max(y2,screen[i][1])}
   const ink=c.createLinearGradient(0,y1,0,y2);
   ink.addColorStop(0,'#1c687e');ink.addColorStop(.15,'#0a394e');ink.addColorStop(.5,'#052037');ink.addColorStop(1,'#011227');
   c.beginPath();
   for(let i=0;i<faces.length;i+=3){
     const a=screen[faces[i]],b=screen[faces[i+1]],d=screen[faces[i+2]];
     if((b[0]-a[0])*(d[1]-a[1])<(b[1]-a[1])*(d[0]-a[0]))continue;
     c.moveTo(a[0],a[1]);c.lineTo(b[0],b[1]);c.lineTo(d[0],d[1]);c.closePath();
   }
   c.fillStyle=ink;c.fill();
   c.lineWidth=.75;c.strokeStyle='rgba(117,229,242,.33)';c.beginPath();
   for(let j=0;j<=n;j++)c.lineTo(...screen[m/2*(n+1)+j]);
   c.stroke();
 }
 return {mesh,swim,draw};
}

// The same swimming paths run on both renderers. Close motes drift more
// quickly across the lens than distant plankton in the shaft.
function marineSnow(){
 let seed=693;
 function random(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
 const dust=Array.from({length:530},()=>[random(),random(),random(),random()]);
 return function(c,L,t,fade,pan,sway,tilt){
  const {w,h,H,cy,cx,portrait}=L;
  c.save();
  c.translate(pan*h,0);
  const band=portrait?.96:.55;
  for(let j=0;j<39;j++){
    const [a,b,z]=dust[j];
    const u=(.85+a*.42-t*.024+16)%1;
    const x=(u*1.42-.21)*band*w, y=h*cy+H*(.121+.056*sin(u*7.1)+.083*(b-.5)+.011*sin(a*7+1.5*t));
    const sz=(.012+.014*z)*H*(portrait?.81:1);
    const f=fade*smooth(.06,.21,u)*smooth(.9,.73,u)*(.19+.54*z);
    if(f<.01)continue;
    c.save();c.translate(x,y);c.rotate(.09*cos(u*7.1)+.073*cos(1.4*t+b*19));
    c.scale(sz,sz);
    c.globalAlpha=f;
    c.beginPath();c.moveTo(-.54,0);c.quadraticCurveTo(-.18,-.22,.32,-.025);
    const tail=.44+.12*sin(t*4.+23*a);
    c.lineTo(tail,-.118);c.lineTo(.43,0);c.lineTo(tail,.118);c.lineTo(.32,.025);
    c.quadraticCurveTo(-.22,.19,-.54,0);c.fillStyle='#002038';c.fill();
    c.globalAlpha=f*(.39+.33*sin(a*54+t*1.9));c.fillStyle='#a0f8ff';c.fillRect(-.34,-.104,.34,.033);
    c.restore();
  }
  c.globalCompositeOperation='lighter';
  c.fillStyle='#9ddff5';
  const count=portrait?276:530;
  for(let j=0;j<count;j++){
    const [a,b,z,r]=dust[j];
    const u=(a-.5)*1.2+.49+.017*sin(b*12+t*.27)-.014*z*sway;
    const v=(b+1-((.006+.024*z*z)*t)%1)%1+.008*cos(a*18+t*.4)+tilt*z*.024;
    const key=bell((u-.47+.21*v)/.295)*bell((v-.47)/.43);
    c.globalAlpha=fade*(.076+.83*key)*(.25+.75*z)*(.68+.32*sin(t*(.7+a)+b*21));
    const size=(.36+1.21*r*r)*(.65+.68*z)*min(1,H/630);
    c.beginPath();c.arc((u*band+.017)*w,h*cy+(v-.46)*H,size,0,tau);c.fill();
  }
  c.restore();
 };
}

function mobileProjection(glyph){
 const softGlyph=document.createElement('canvas');
 softGlyph.width=1280;softGlyph.height=640;
 const f=softGlyph.getContext('2d');
 f.drawImage(glyph,0,0,1280,640);
 f.globalCompositeOperation='destination-in';
 f.translate(640,320);f.scale(640,340);
 let m=f.createRadialGradient(0,0,.41,0,0,1.13);m.addColorStop(0,'white');m.addColorStop(1,'#ffffff00');
 f.fillStyle=m;f.fillRect(-1,-1,2,2);
 const layer=document.createElement('canvas');
 const c=layer.getContext('2d');
 return function(ctx,L,t,fade,pan,sway,tilt,loc,energy){
   const {w,h,W,H,left,top,portrait}=L;
   if(layer.width!==w||layer.height!==h){layer.width=w;layer.height=h}
   c.clearRect(0,0,w,h);c.save();c.translate(pan*h,0);
   const ink=c.createLinearGradient(0,0,0,h);
   ink.addColorStop(0,'#022247');ink.addColorStop(1,'#020c25');
   c.fillStyle=ink;c.fillRect(-w*.15,0,w*1.3,h);
   const dx=left-.009*sway*h,dy=top+tilt*h*.006;
   c.globalAlpha=.819+.014*sin(t*.71);
   c.drawImage(photo,dx,dy,W,H);c.globalAlpha=1;
   const edge=c.createLinearGradient(dx,0,dx+W*.13,0);
   edge.addColorStop(0,'#032654');edge.addColorStop(1,'#03265400');
   c.fillStyle=edge;c.fillRect(dx-2,0,W*.14,h);
   const softLight=c.createRadialGradient(dx+.43*W,dy+H*.125,0,dx+.43*W,dy+H*.125,H*.25);
   softLight.addColorStop(0,'#00386a4d');softLight.addColorStop(1,'#00386a00');
   c.fillStyle=softLight;c.fillRect(-w*.15,0,w*1.3,h);
   c.save();c.globalCompositeOperation='lighter';
   const size=loc.z*h*(.87+.039*sin(t*.72)+.016*energy);
   c.globalAlpha=.171+.019*sin(t*.82);
   c.drawImage(softGlyph,h*(loc.x-.018*sway)-size*.5,h*(loc.y+.018*tilt)-size*.25,size,size/2);
   c.restore();
   const shade=portrait?c.createLinearGradient(0,h*.31,0,h*.56):c.createLinearGradient(w*.36,0,w*.644,0);
   shade.addColorStop(0,'#020b1500');shade.addColorStop(.5,'#02123180');shade.addColorStop(1,'#021231');
   c.fillStyle=shade;c.fillRect(-.15*w,0,w*1.3,h);
   const floor=c.createLinearGradient(0,dy+H*.72,0,dy+H);
   floor.addColorStop(0,'#00071700');floor.addColorStop(1,'#010818cf');c.fillStyle=floor;c.fillRect(0,0,w,h);
   c.globalCompositeOperation='destination-in';
   const rim=c.createLinearGradient(-.09*w,0,1.085*w,0);
   rim.addColorStop(0,'transparent');rim.addColorStop(.19,'white');rim.addColorStop(.78,'white');rim.addColorStop(1,'transparent');
   c.fillStyle=rim;c.fillRect(-1.5*w,0,4*w,h);c.restore();
   ctx.save();ctx.globalAlpha=fade;ctx.drawImage(layer,0,0,w,h);ctx.restore();
 }
}

export function createCavern(renderer,field,glyph,reduced,host,world){
 const soft=!renderer;
 const cam=soft?new T.PerspectiveCamera(2*Math.atan(.5)*180/PI,1,.03,86):null;
 const vault=new T.Group();
 vault.rotation.y=-PI/2;
 vault.position.set(0,0,13);
 if(world)world.add(vault);
 const loc=new T.Vector4(),offset=new T.Vector2();
 const snow=marineSnow();
 let layout,animal,wall,surface,drawSoft,clock=0,previous=-1,energy=0,index=-1;
 const uniforms={
   clock:{value:0},fade:{value:0},energy:{value:0},v3Mode:{value:0},
   limestone:{value:null},field:{value:field},signature:{value:glyph},
   ratio:{value:1},echo:{value:loc},offset:{value:offset}
 };
 function init(){
   animal=reefManta(soft);
   if(soft){drawSoft=mobileProjection(glyph);return}
   surface=new T.Texture(photo);surface.needsUpdate=true;
   const shader=new T.ShaderMaterial({uniforms,transparent:true,depthWrite:false,depthTest:false,
     side:T.DoubleSide,vertexShader:wallVS,fragmentShader:wallFS});
   shader.forceSinglePass=true;
   uniforms.limestone.value=surface;
   wall=new T.Mesh(new T.BufferGeometry(),shader);
   wall.frustumCulled=false;wall.renderOrder=-5;
   vault.add(wall,animal.mesh);
 }
 function weight(turn){
   const a=abs(turn-1);
   vault.visible=false;
   if(a>.68){previous=-1;return 0}
   warm();
   if(!photo.naturalWidth)return 0;
   return 1-smooth(.24,.68,a);
 }
 function render(ctx,w,h,turn,t,sway,tilt,fade,v3Mode=0){
   if(!animal)init();
   if(!layout||layout.w!==w||layout.h!==h){
     layout=compose(w,h);
     if(cam){cam.aspect=w/h;cam.updateProjectionMatrix()}
     if(wall){wall.geometry.dispose();wall.geometry=chamberGeometry(layout)}
   }
   const L=layout,dt=previous<0||reduced?0:min(t-previous,.09);
   previous=t;
   clock+=dt;
   const step=Number(host.dataset.idea||0);
   if(index!==step){energy=reduced?0:1;index=step}
   energy*=exp(-1.32*dt);

   const pan=(1-turn)*w/h;
   const dx=reduced?0:sway+.28*sin(clock*.37);
   const dy=reduced?0:tilt+.31*cos(clock*.4);
   if(cam){
     cam.position.set(.128*dx,.092*dy,.095*sin(clock*.415));
     cam.setViewOffset(w,h,-pan*h,0,w,h);cam.updateMatrixWorld();
   }
   loc.set((L.portrait?.5:.245)*w/h,(L.portrait?.244:.458),min(w/h*(L.portrait?.96:.484),L.portrait?.595:.84),L.portrait?1:0);
   animal.swim(clock,L,fade,dx,energy);
   if(renderer){
     uniforms.clock.value=clock;uniforms.fade.value=fade;
     uniforms.energy.value=energy;uniforms.v3Mode.value=v3Mode;offset.set(-dx*.023,dy*.022);
     uniforms.ratio.value=w/h;vault.visible=true;
   }else{
     drawSoft(ctx,L,clock,fade,pan,dx,dy,loc,energy);
     ctx.save();ctx.globalAlpha=fade;animal.draw(ctx,cam,L);ctx.restore();
   }
   if(soft)snow(ctx,L,clock,fade,pan,dx,dy);
 }
 function particles(ctx,turn,fade,dx,dy){
   if(layout&&fade>0)snow(ctx,layout,clock,fade*(1-smooth(.12,.46,abs(1-turn))),(1-turn)*layout.w/layout.h,dx,dy);
 }
 function dispose(){
   vault.removeFromParent();
   if(wall){wall.geometry.dispose();wall.material.dispose();surface.dispose()}
   if(animal){animal.mesh.geometry.dispose();animal.mesh.material.dispose()}
 }
 return {warm,weight,render,particles,dispose};
}
