// One full-screen pass draws the river itself: surface, refraction, reflection, murk, and the line where the lens goes under.
export const QUAD=`varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }`;
export const WATER=/* glsl */`
varying vec2 vUv; uniform sampler2D tA,tD,tBlob; uniform mat4 uIV,uVP; uniform vec2 uRes; uniform vec3 uFwd;
// spray hanging over the plunge pool, seen through as a soft cloud
float spray(vec3 o,vec3 d,float L){ vec3 R=vec3(4.6,1.9,4.2),c=(vec3(.6,.15,-31.6)-o)/R,e=d/R; float l=length(e); e/=l; float t=clamp(dot(c,e),0.,L*l); vec3 q=c-e*t; vec3 P=o+d*t/l; float n=texture(tNoise,P.xy*.055+vec2(.012,-.045)*uT).r*.6+texture(tNoise,P.xy*.14+vec2(-.02,-.09)*uT).b*.4; return exp(-dot(q,q)*1.3)*(.45+1.1*n); }
const float LIP=.20; float lipE(float x){ return .22+.20*sin(x*1.1+.6)+.12*sin(x*2.7+1.9)+.05*sin(x*6.1); } // the same broken ledge as in land.js
// early light caught in the damp air: a march along the eye's ray, asking the sun's shadow map at each step
uniform sampler2D tShadow2; uniform mat4 uSM2; uniform vec2 uBeam; const float uRay=.62;
float beams(vec3 o,vec3 d,float L,float j){ float s=0.,w=0.; L=min(L,uBeam.y); for(int i=0;i<30;i++){ float t=(float(i)+j)/30.*L; vec3 P=o+d*t; vec3 q=(uSM2*vec4(P,1.)).xyz*.5+.5; float k=smoothstep(.15,.8,t); s+=k*step(q.z-.0006,textureLod(tShadow2,q.xy,0.).r)*(.03+1.5*smoothstep(.55,.70,texture(tNoise,vec2(dot(P,vec3(.886,-.465,0.)),dot(P,vec3(.2,.381,.903)))*uRay).r)); w+=k; } return s/30.*L/uBeam.y; }
vec3 at(vec2 uv,float z){ vec4 p=uIV*vec4(vec3(uv,z)*2.-1.,1.); return p.xyz/p.w; }
vec3 pr(vec3 P){ vec4 q=uVP*vec4(P,1.); return vec3(q.xy/q.w*.5+.5,q.w); }
float eyeD(vec2 uv){ return length(at(uv,textureLod(tD,uv,0.).r)-uCam); }
float swift(float z){ return z<-35.3?smoothstep(-58.,-39.,z)*.62+.10:smoothstep(-6.,-13.,z); } // how fast and broken the river runs
vec3 surfN(vec2 p,float d,out float rough){ vec2 q=p-vec2(.05,.30)*uT;
  vec2 s=texture(tWave,q*.11).rg*.11*.11+texture(tWave,q*.27+vec2(.3,.02)*uT*.12).rg*.27*.045;
  vec2 f=p-vec2(.02,.42)*uT; s+=texture(tWave,f*.9+.2).rg*.0075+texture(tWave,f*2.3-vec2(.1,.2)*uT).rg*.0032*smoothstep(14.,2.,d);
  float rf=swift(p.y); s*=1.+rf*2.0; s+=rf*.16*(vec2(texture(tNoise,p*vec2(.5,.22)-vec2(0.,.30)*uT).r,texture(tNoise,p*vec2(.4,.25)+.5-vec2(0.,.33)*uT).b)-.5); rough=rf; return normalize(vec3(-s.x,1.,-s.y)); }
float foam(vec2 p){ vec2 bu=(p-vec2(-9.,-87.))/vec2(18.,96.); float b=(all(greaterThan(bu,vec2(0.)))&&all(lessThan(bu,vec2(1.))))?texture(tBlob,bu).g:.3; float rf=swift(p.y),pl=0.; if(p.y>-35.3){ vec2 q=(p-vec2(.5,-35.5))*vec2(.52,1.); float r=length(q),an=atan(q.x,q.y); pl=smoothstep(5.2,1.0,r+(texture(tNoise,vec2(an*.55,r*.30-uT*.10)).r-.5)*1.9)*(.65+.35*smoothstep(-31.,-34.5,p.y)); } /* the churn where the fall lands, rolling outward in broken rings, and the pool dark again a few metres on */
  // rapids: long torn streaks, racing
  vec2 f=p*vec2(.34,.13)-vec2(.0,.17)*uT; float n=texture(tNoise,f).r*.55+texture(tNoise,f*2.7+.4).b*.30+texture(tNoise,f*7.).r*.15; float k=b*.62+rf*.14*step(-35.3,p.y)+pl*.5+(p.y<-35.3&&uCam.y>H-1.?smoothstep(-37.9,-35.9,p.y)*(1.5*texture(tNoise,vec2(p.x*.31+.2,p.y*.045-uT*.02)).b-.18):0.); float a=smoothstep(.56,.80,n+k*.55)*clamp(b*2.4+pl+.30,0.,1.);
  // still water: rafts of froth, slowly turning
  vec2 g=p-vec2(.03,.10)*uT; float m=texture(tNoise,g*.085+.31).r*.6+texture(tNoise,g*.33).b*.4; float raft=smoothstep(.72,.86,m+b*.22+.10*(texture(tNoise,g*1.1).r-.5))*smoothstep(8.,5.,p.y); float bub=texture(tNoise,g*1.5).g*.6+texture(tNoise,g*3.7).g*.4; raft*=.40+.60*smoothstep(.60,.22,bub); raft*=p.y<-35.3?.45:.8;
  float pw=step(-35.3,p.y)*smoothstep(-25.,-28.5,p.y); /* in the pool only the churn stays white; the rest is dark water with a little drifting froth */
  return clamp(mix(raft*.9,a*(.80+.20*smoothstep(.7,.2,texture(tNoise,f*5.).g)),rf),0.,1.)*mix(1.,.30+.70*pl,pw); }
vec3 murk(vec3 d){ float g=pow(max(dot(normalize(d*vec3(1.,.8,1.)),vec3(-.04,.02,-1.)),0.),12.); vec3 c=mix(vec3(.013,.016,.008),vec3(.040,.150,.128),g);
  c=mix(c,vec3(.050,.062,.026),smoothstep(.05,.8,d.y)*.6); return c*mix(.45,1.,smoothstep(-.9,.1,d.y)); }
vec3 through(vec3 c,vec3 d,float L){ vec3 T=exp(-SIG*L*.95); float s=1.-exp(-max(L-.6,0.)*.15); return c*T+murk(d)*s*1.15; }
float shafts(vec3 o,vec3 d,float L,float j){ float s=0.;
  for(int i=0;i<10;i++){ float t=(float(i)+j)/10.*min(L,5.5); vec3 P=o+d*t; vec2 q=P.xz-uSun.xz/uSun.y*P.y; float g=smoothstep(.75,.15,texture(tGobo,q*.085+vec2(.1,.2)).a);
    float c=textureLod(tCaus,q*.16-vec2(.01,.02)*uT,2.).r; s+=g*smoothstep(.16,.5,c)*exp(P.y*.75); } return s/10.; }
// what a ray leaving the surface meets, found on screen
vec3 world(vec3 P,vec3 d,float maxT,vec3 fall){ float t=.12;
  for(int i=0;i<18;i++){ vec3 X=P+d*t; vec3 s=pr(X); if(s.z<.05||any(lessThan(s.xy,vec2(0.)))||any(greaterThan(s.xy,vec2(1.)))) break; float e=eyeD(s.xy),m=length(X-uCam);
    if(e<m&&e>m-t*.45-.12){ vec2 b=smoothstep(vec2(0.),vec2(.07),s.xy)*smoothstep(vec2(1.),vec2(.93),s.xy); return mix(fall,textureLod(tA,s.xy,0.).rgb,b.x*b.y); }
    t*=1.33; if(t>maxT)break; } return fall; }
void main(){
  vec2 uv=vUv; vec3 d=normalize(at(uv,.9)-uCam); float t0=.11/max(dot(d,uFwd),.2); vec3 O=uCam+d*t0; float h0=waves(O.xz),gap=O.y-h0;
  if(abs(uCam.y)<.2){ float lw=.0075*sin(vUv.x*5.2+uT*1.25)+.0040*sin(vUv.x*11.7-uT*1.9+1.)+.0016*sin(vUv.x*27.+uT*3.1); lw*=min(1.,uRes.x/uRes.y*.62); gap-=lw;
    uv.y=clamp(vUv.y-lw*10.*exp(-abs(gap)*26.)*smoothstep(0.,.22,vUv.y)*smoothstep(1.,.78,vUv.y),.001,.999); d=normalize(at(uv,.9)-uCam); t0=.11/max(dot(d,uFwd),.2); O=uCam+d*t0; O.y=h0+(gap<0.?min(O.y-h0,-.0015):max(O.y-h0,.0015)); }
  float z=texture(tD,uv).r; vec3 X=at(uv,z); float L=length(X-uCam); vec3 col=texture(tA,uv).rgb; bool under=gap<0.; float side=under?-1.:1.;
  // walk to the surface: short steps near the lens, then the plane
  float tS=-1.,tp=0.,gp=O.y-h0;
  if(abs(uCam.y)<.6){ float t=0.; for(int i=0;i<12;i++){ t=t*1.45+.05; vec3 q=O+d*t; float g=q.y-waves(q.xz); if(g*side<0.){ tS=mix(tp,t,gp/(gp-g)); break; } tp=t; gp=g; } }
  if(tS<0.){ float t=d.y*side<-1e-4?-O.y/d.y:-1.; if(t>0.){ for(int i=0;i<2;i++){ vec3 q=O+d*t; t=max((waves(q.xz)*exp(-t*.03)-O.y)/d.y,.001);} tS=max(t,tp); } }
  float depth=L,tilt=0.; float LL=L-t0,W=0.; // the upper river lies on its own level, up to the edge
  if(uCam.y>H+.3&&d.y<-1e-4){ float t=(H-O.y)/d.y; vec3 q=O+d*t; t=(H+waves(q.xz)*exp(-t*.03)-O.y)/d.y; float tf=t,a=0.; if(d.z>0.)t=min(t,max((-36.2-O.z)/d.z,0.)); // the last metre bends down and over the edge
    for(int i=0;i<3;i++){ a=O.z+d.z*tf+37.3-lipE(O.x+d.x*t); t=tf; if(a>0.){ float A=LIP*d.z*d.z,B=d.y+2.*LIP*a*d.z,k=B*B-4.*A*LIP*a*a; if(B<0.&&k>0.){ float e=2.*LIP*a*a/(-B+sqrt(k)); t+=e; a+=d.z*e; } else { a=9.; if(d.z>0.)t=(-36.2-O.z)/d.z; } } }
    if(a<1.35){ tS=t; W=H; a=max(a,0.); W-=LIP*a*a; tilt=2.*LIP*a; } }
  bool hit=tS>0.&&tS<LL&&tS<160.; if(W<1.){ vec2 q=O.xz+d.xz*tS; if(q.y>15.?rd(vec3(q.x,0.,q.y))>9.5:uHigh>0.&&abs(q.x)>21.)hit=false; } /* the lower water lies only in the pool and the river's own channel */
  if(!under){ if(hit){ vec3 S=O+d*tS; float D=t0+tS; float rf; vec3 N=surfN(S.xz,D,rf); N=normalize(N+vec3(0.,0.,tilt)); if(dot(N,d)>-.02)N=normalize(N-d*(dot(N,d)+.03)); float F=.02+.98*pow(1.-max(dot(-d,N),0.),5.);
      vec3 rd=refract(d,normalize(mix(N,vec3(0.,1.,0.),.62)),.75); float th=min(LL-tS,6.); vec3 bp=S+rd*th*.85; vec2 u=pr(bp).xy; vec2 du=(u-uv)*smoothstep(0.,.25,th); vec2 lo=uv*.30,hi=(1.-uv)*.30; du=mix(-lo*(1.-exp(du/max(lo,1e-3))),hi*(1.-exp(-du/max(hi,1e-3))),step(0.,du)); u=uv+du; vec3 Y=at(u,texture(tD,u).r); if(Y.y>W+.03||length(Y-uCam)<D){ u=uv; Y=X; }
      float wl=min(length(Y-S),8.); vec3 b=through(textureLod(tA,u,0.).rgb,rd,(wl*.9+max(W-Y.y,0.)*.2));
      vec3 r=reflect(d,N); r.y=abs(r.y)+.01; r=normalize(r); vec3 fb=mix(backdrop(r,2.+D*.12),mist(r),.25)*mix(1.,.50,smoothstep(.03,.45,r.y)); if(W<1.&&S.z>15.){ float e=r.y/max(length(r.xz),1e-3); fb=mix(fb,vec3(.075,.095,.058)*(.75+.5*texture(tNoise,S.xz*.04+r.xz*.25).r),(1.-smoothstep(.16,.60,e))*uHigh); } /* the river below runs between walls of trees: low over the water it mirrors them, not the haze */ vec3 rr=world(S+vec3(0,.02,0),r,24.,fb); col=mix(b,rr,clamp(F*mix(.55,1.,smoothstep(.25,2.2,D)),0.,1.));
      vec3 H=normalize(uSun-d); float gl=pow(max(dot(N,H),0.),700.); float gb=smoothstep(.7,.2,texture(tGobo,S.xz*.085+vec2(.1,.2)).a); col+=vec3(1.,.93,.8)*gl*7.*gb;
      float fo=foam(S.xz)*smoothstep(.0,.06,wl); col=mix(col,vec3(.56,.61,.59)*(.60+.45*gb)*(.8+.4*texture(tNoise,S.xz*.9-vec2(0.,.3)*uT).r),fo*.88); col=airFog(col,S); depth=D; } }
  else { float Lw=LL; vec3 c=col;
    if(hit){ Lw=tS; vec3 S=O+d*tS; float rf; vec3 N=-surfN(S.xz,tS,rf); if(dot(N,d)>-.02)N=normalize(N-d*(dot(N,d)+.03)); vec3 r=refract(d,N,1.33); vec3 k=reflect(d,N); k.y=-abs(k.y)-.01; k=normalize(k);
      vec3 mk=through(vec3(.02,.03,.012),k,3.5)*1.25; vec3 rfl=through(world(S-vec3(0,.02,0),k,9.,mk),k,1.2);
      if(dot(r,r)<.5) c=rfl; else { float F=.02+.98*pow(1.-max(dot(r,-N),0.),5.); vec3 sky=backdrop(r,1.5)*1.25; float s=pow(max(dot(r,uSun),0.),60.); c=mix(sky+vec3(3.,2.7,2.)*s,rfl,clamp(F,0.,1.)); } depth=t0+tS; }
    col=through(c,d,Lw); col+=vec3(.42,.42,.24)*shafts(O,d,Lw,fract(52.9829*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584)))))*.34; }
  if(!under) col=mix(col,vec3(.62,.69,.67),clamp(spray(uCam,d,depth)*.42,0.,.70));
  if(uBeam.x>0.){ float b=beams(uCam,d,depth,fract(52.9829*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))))); col+=vec3(1.25,.92,.50)*b*uBeam.x; }
  // the meniscus: a dark, bright-edged lip of water across the lens
  if(abs(gap)<.03){ float m=gap/.0030; float lip=exp(-m*m); float hi=exp(-pow((gap-.0042)/.0012,2.)); col=mix(col,col*.28+vec3(.012,.02,.012),lip*.88); col+=vec3(.5,.58,.52)*hi*.12; }
  gl_FragColor=vec4(max(col,0.),depth); }`;
export const FINISH=/* glsl */`
varying vec2 vUv; uniform sampler2D tB; uniform vec2 uRes,uOut,uFocus; uniform vec3 uMood;
float coc(float d){ float c=(1./uFocus.x-1./max(d,.1))*uFocus.y; return c<0.?min(-c*.5,.30):min(c*1.9,.62); }
vec3 tone(vec3 x){ x=max(x*1.12,0.); return clamp(x*(x*2.51+.03)/(x*(x*2.43+.59)+.14),0.,1.); }
vec3 cm(vec3 x,float k){ return x/(1.+k*max(x.r,max(x.g,x.b))); } vec3 ucm(vec3 y,float k){ return y/max(1.-k*max(y.r,max(y.g,y.b)),.02); }
vec3 sm(vec2 u){ return cm(min(texture(tB,u).rgb,vec3(64.)),1.); }
/* edge smoothing (after Lottes): finds the run of an edge from the four diagonal neighbours and samples along it */
vec3 fxaa(vec2 u){ vec2 e=1./uRes; vec3 M=sm(u),a=sm(u-e),b=sm(u+vec2(e.x,-e.y)),c=sm(u+vec2(-e.x,e.y)),d=sm(u+e); vec3 L=vec3(.3,.6,.1); float lM=dot(M,L),la=dot(a,L),lb=dot(b,L),lc=dot(c,L),ld=dot(d,L); float mn=min(lM,min(min(la,lb),min(lc,ld))),mx=max(lM,max(max(la,lb),max(lc,ld)));
  if(mx-mn<max(.02,mx*.08))return M; vec2 dir=vec2(-((la+lb)-(lc+ld)),(la+lc)-(lb+ld)); float rd=max((la+lb+lc+ld)*.03125,1./128.); dir=clamp(dir/(min(abs(dir.x),abs(dir.y))+rd),-8.,8.)*e;
  vec3 A=.5*(sm(u-dir/6.)+sm(u+dir/6.)); vec3 B=A*.5+.25*(sm(u-dir*.5)+sm(u+dir*.5)); float lB=dot(B,L); return (lB<mn||lB>mx)?A:B; }
void main(){ vec4 c=texture(tB,vUv); float r=coc(c.a)*uRes.y/780.*7.; vec3 Ln=vec3(0.); float nn=0.; if(r>1.){ vec2 e=1./uRes; for(int i=0;i<8;i++){ vec2 o=vec2(i<3?-1.:i<5?0.:1.,float(i<3?i-1:i<5?(i==3?-1:1):i-6)); vec4 q=texture(tB,vUv+o*e); if(q.a<c.a*.8&&coc(q.a)*uRes.y/780.*7.<1.){ Ln+=min(q.rgb,vec3(16.)); nn+=1.; } } } float kc=1.-smoothstep(1.5,4.,r); vec3 F=fxaa(vUv); vec3 s=cm(ucm(F,1.),kc); float w=1.; float j=fract(sin(dot(gl_FragCoord.xy,vec2(12.98,78.23)))*43758.5)*6.283;
  for(int i=0;i<14;i++){ float a=float(i)*2.39996+j,k=sqrt((float(i)+.6)/14.); vec2 o=vec2(cos(a),sin(a))*k; float R=max(r,1.2); vec4 q=textureLod(tB,vUv+o*R/uRes,clamp(log2(R*.38),0.,2.)); float rq=coc(q.a)*uRes.y/780.*7.;
    float W=smoothstep(k*R-1.,k*R+.5,q.a<c.a?rq:min(rq,r+.5)); s+=cm(min(q.rgb,vec3(6.)),kc)*W; w+=W; }
  vec3 o=ucm(s/w,kc); if(nn>0.){ vec3 Lc=Ln/nn,dv=Lc-o; float cv=clamp(dot(min(c.rgb,vec3(16.))-o,dv)/max(dot(dv,dv),1e-5),0.,1.); o=mix(o,Lc,cv); } /* a blurred pixel on the rim of something in focus: its depth says only near or far, but its colour says how much of the near thing it holds, so that share is laid back over the blur and the edge stays smooth */ vec3 bl=textureLod(tB,vUv,4.).rgb*.5+textureLod(tB,vUv,6.).rgb*.5; o+=max(bl-.45,0.)*.22+bl*.035; o*=uMood.x; float gx=max(o.g-max(o.r,o.b),0.)*uMood.y; o+=gx*vec3(.22,-1.,.10); o*=mix(uMood.z,1.,smoothstep(.0,.30,dot(o,vec3(.3,.6,.1))));
  if(r<1.){ vec2 e=1./uRes; vec3 n=(texture(tB,vUv+vec2(e.x,0.)).rgb+texture(tB,vUv-vec2(e.x,0.)).rgb+texture(tB,vUv+vec2(0.,e.y)).rgb+texture(tB,vUv-vec2(0.,e.y)).rgb)*.25; o+=clamp(ucm(F,1.)-n,-.08,.08)*.25*(1.-r); }
  vec2 v=(vUv-.5)*vec2(uRes.x/uRes.y,1.); float vr=dot(v,v)/(.25+.25*uRes.x*uRes.x/(uRes.y*uRes.y)); vr=1.+1.45*vr; o*=1./(vr*vr); /* lens falloff: light drops as cos^4 of the angle off the axis, taken before the tone curve so highlights fade as they would on film */ o=tone(o); o=pow(o,vec3(1./2.2)); o=mix(o,o*o*(3.-2.*o),.40); float g=dot(o,vec3(.3,.6,.1)); o=mix(vec3(g),o,.94);
  o+=(fract(sin(dot(gl_FragCoord.xy+mod(uT,10.)*61.,vec2(12.9898,78.233)))*43758.5453)-.5)*.022;
  gl_FragColor=vec4(o,1.); }`;
