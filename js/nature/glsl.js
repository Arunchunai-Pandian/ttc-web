// Shared light, mist and water for every surface in the world.
export const COMMON = /* glsl */`
precision highp float; precision highp sampler2D;
uniform float uT; uniform vec3 uCam; uniform vec3 uSun; uniform sampler2D tForest,tCaus,tGobo,tWave,tNoise,tSky; uniform float uHigh; // 1 on the plateau, 0 down in the gorge
const float H=8.7; /* below the pool the river runs off round a bend: its line, and the distance across from it (the same as places.js) */
float tu(float z){ float u=max(z-18.,0.); return u<75.?.009*u*u:50.6+1.35*(u-75.); } float rd(vec3 P){ float u=max(P.z-18.,0.),s=u<75.?.018*u:1.35; return abs(P.x-.71-tu(P.z))/sqrt(1.+s*s); }
float wl(vec3 P){ return P.z<-36.1&&P.y>H-1.6?H:0.; } // the water level that belongs to a point
float top(){ return smoothstep(H+4.,H+14.,uCam.y); }
const vec3 SIG=vec3(.135,.092,.125);             // how fast river water eats red, green, blue (per metre)
const vec3 UP=vec3(0.,.16,-1.);               // the bright, misty end of the valley
// sky and haze over the open country downstream
vec3 hz(vec3 d){ return mix(vec3(.50,.56,.59),vec3(.78,.66,.52),smoothstep(-.7,.8,d.x)); }
vec3 skyT(vec3 d,float lod){ float az=atan(-d.x,d.z)/6.28318,el=asin(clamp(d.y,-1.,1.))/3.14159; vec2 q=vec2(.64+az*2.+.12*sin(uT*.013),el*2.); q+=(vec2(texture(tNoise,q*.9+uT*.0011).r,texture(tNoise,q*.9+.4-uT*.0009).b)-.5)*.022*smoothstep(0.,.06,el); q=vec2(clamp(q.x,.002,.998),clamp(q.y,.004,.998)); // the clouds drift, and slowly change shape
  vec3 c=textureLod(tSky,q,lod).rgb; float l=dot(c,vec3(.3,.6,.1)); c=mix(vec3(l),c,.62)*vec3(1.00,1.14,1.04); c=c*1.02+.03; float bl=clamp((c.b-c.r)*4.,0.,1.); c=mix(c*vec3(1.10,.97,.83),vec3(c.r*.88,mix(c.g,c.b,.62)*1.04,c.b*.96),bl); // early light: warm on the clouds, clear blue between
  return mix(c,hz(d)*1.12,exp(-max(d.y,0.)*9.)*.72); }
vec3 mistLow(vec3 d){ float g=pow(max(dot(d,normalize(UP)),0.),2.5); float s=smoothstep(-.1,.9,d.y);
  return mix(vec3(.060,.080,.062),vec3(.66,.73,.70),clamp(g*.80+s*.42,0.,1.)); }
vec3 mist(vec3 d){ vec3 m=mistLow(d); if(uHigh>0.){ float g=pow(max(dot(d,normalize(vec3(0.,.12,1.))),0.),2.5); vec3 h=mix(vec3(.075,.095,.075),hz(d),clamp(g*.75+smoothstep(0.,1.,d.y)*.3,0.,1.)); m=mix(m,mix(h,hz(d),top()),uHigh); } return m; }
vec3 forest(vec3 d,float lod){ float u=atan(d.x,-d.z)/6.28318+.40; float v=acos(clamp(d.y,-1.,1.))/3.14159;
  v=1.-clamp((v*2048.-60.)/1120.,.004,.985); return textureLod(tForest,vec2(u,v),lod).rgb; }
vec3 backLow(vec3 d,float lod){ vec3 c=forest(d,lod); c=mix(vec3(dot(c,vec3(.3,.6,.1))),c,.8)*vec3(.36,.42,.34);
  float g=pow(max(dot(normalize(d*vec3(1,.35,1)),vec3(0,0,-1)),0.),5.); return mix(c,mistLow(d),.20+.62*g); }
vec3 backdrop(vec3 d,float lod){ vec3 b=backLow(d,lod); if(uHigh>0.){ vec2 f=normalize(d.xz+1e-4); float o=max(smoothstep(.55,.97,f.y)*smoothstep(-.06,.02,d.y),smoothstep(.45,.9,d.y)*.55); o=max(o,top()); vec3 c=forest(d,lod)*vec3(.30,.36,.28); b=mix(b,mix(c,skyT(d,lod*.8),o),uHigh); } return b; }
vec3 airFog(vec3 c,vec3 P){ vec3 d=P-uCam; float L=length(d); d/=L; float f=1.-exp(-(max(L-5.,0.)*.007+max(L-13.,0.)*.013)*mix(1.,mix(.12,.10,top()),uHigh)); return mix(c,mist(d),f); } /* up on the plateau the air is clear: thirty metres of it must not veil a shrub more than it veils the trees behind */
float waves(vec2 p){ vec2 q=p-vec2(.05,.30)*uT; return (texture(tWave,q*.11).b-.5)*.11+(texture(tWave,q*.27+vec2(.3,.02)*uT*.12).b-.5)*.045; }
vec3 caustic(vec2 p){ vec2 q=p*.46; float s=.0011; vec2 a=q-vec2(.02,.055)*uT,b=q*1.31+vec2(.031,-.04)*uT+.37;
  vec3 A=vec3(texture(tCaus,a-s).r,texture(tCaus,a).r,texture(tCaus,a+s).r),B=vec3(texture(tCaus,b-s).r,texture(tCaus,b).r,texture(tCaus,b+s).r); return min(A,B)*2.; }
`;
export const LIT = /* glsl */`
vec2 dap(vec2 p){ p=abs(fract(p*.5)*2.-1.); return vec2(p.x,.24+.76*p.y); } // only the leafy part of a tree, mirrored so it never shows an edge
#ifdef FINE
uniform sampler2D tShadow3; uniform mat4 uSM3;
#endif
uniform sampler2D tShadow,tShadow2; uniform mat4 uSM,uSM2; uniform float uMode;
vec3 amb(vec3 n,float z){ return mix(mix(vec3(.11,.11,.07),vec3(.30,.34,.29),smoothstep(-1.,.25,n.y)),vec3(.80,.92,.90),smoothstep(.0,1.,n.y))*(.85+.35*max(z<-36.?n.z:-n.z,0.)); }
float shadow(vec3 P,vec3 N){ bool hi=P.z<-37.; vec4 q=(hi?uSM2:uSM)*vec4(P+N*.03,1.); vec3 s=q.xyz*.5+.5; if(any(lessThan(s.xy,vec2(0.)))||any(greaterThan(s.xy,vec2(1.)))) return 1.; float o=0.;
  for(int i=0;i<5;i++){ vec2 k=vec2(float(i%3)-1.,float(i/2)-1.)*vec2(1.3/2048.,1.3/4096.); o+=step(s.z-.0012,hi?textureLod(tShadow2,s.xy+k,0.).r:textureLod(tShadow,s.xy+k,0.).r);} o*=.2;
#ifdef FINE
  // beside the nest a second, far finer map: every straw and feather throws its own shadow
  vec3 f=(uSM3*vec4(P+N*.0010,1.)).xyz*.5+.5; if(all(greaterThan(f.xy,vec2(.01)))&&all(lessThan(f.xy,vec2(.99)))){ float k=0.; for(int i=0;i<12;i++){ float a=float(i)*2.4,r=sqrt(float(i)+.5)*.62/2048.; k+=step(f.z-.0005,textureLod(tShadow3,f.xy+vec2(cos(a),sin(a))*r,0.).r); } o*=k/12.; }
#endif
  return o; }
vec3 lit(vec3 P,vec3 N,vec3 alb,float rough,float ao,float trans){
  vec3 V=normalize(uCam-P); float W=wl(P),dep=max(waves(P.xz)-P.y+W,0.); float under=smoothstep(.0,.05,dep);
  vec2 g=P.xz-uSun.xz/uSun.y*(P.y-W); float gob=smoothstep(.75,.15,texture(tGobo,dap(g*.085+vec2(.1,.2))).a); gob=mix(.10,1.,max(gob,smoothstep(H+3.,H+8.,P.y)));
  float sh=shadow(P,N)*gob; float nl=dot(N,uSun); float dif=max(nl,0.)+trans*max(-nl*.8+.15,0.);
  vec3 sun=mix(vec3(3.1,2.75,2.15),vec3(3.1,2.35,1.45),smoothstep(H+5.,H+10.,P.y))*sh; // first light is warmest in the crowns
  vec3 ca=caustic(g);
  sun*=mix(vec3(1.),ca*1.55+.12,under); vec3 att=exp(-SIG*dep*.8);
  vec3 A=amb(N,P.z)*.62*(1.+.25*smoothstep(H+6.,H+14.,P.y))*ao; A=mix(A,A*(.55+.75*dot(ca,vec3(.33))),under);
#ifdef FINE
  A*=.74; sun*=.86;
#endif
 
  vec3 c=alb*(A+sun*dif*mix(ao,1.,.5))*att;
  vec3 H=normalize(V+uSun); float a=max(rough*rough,.004); float nh=max(dot(N,H),0.); float D=a*a/(3.14159*pow(nh*nh*(a*a-1.)+1.,2.));
  float F=.04+.96*pow(1.-max(dot(N,V),0.),5.); F=mix(.04,F,1.-rough*.75);
  vec3 R=reflect(-V,N); vec3 e=mix(backdrop(R,5.5),mist(R),.35)*(P.z<-36.1?mix(.22,1.,smoothstep(13.7,22.7,P.y)):1.)*smoothstep(-.35,.25,R.y+(N.y*.2));
  c+=(min(D,30.)*.035*sun*max(nl,0.)+e*F*(1.-rough)*1.5*ao)*mix(1.,.12,under);
  return P.y-W<-.02&&!(W>1.&&uCam.y<8.7)?c:airFog(c,P); }
vec3 bumpN(vec3 N,vec3 P,vec2 uv,vec3 m,float k){ vec3 a=dFdx(P),b=dFdy(P); vec2 s=dFdx(uv),t=dFdy(uv); vec3 q=cross(b,N),r=cross(N,a);
  vec3 T=q*s.x+r*t.x,B=q*s.y+r*t.y; float i=1./sqrt(max(max(dot(T,T),dot(B,B)),1e-12)); m.xy*=k; return normalize(T*i*m.x+B*i*m.y+N*m.z); }
`;
