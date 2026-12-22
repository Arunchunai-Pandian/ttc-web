// Animate the illuminated surface and locally refract the photo under the pointer.
// Canvas works without WebGL and only runs while this section is visible.
export function createWaterSurfaceScene(wrap){
 const photo=wrap.querySelector('img'), patch=document.createElement('canvas');
 const ctx=patch.getContext('2d'),source=document.createElement('canvas'),src=source.getContext('2d');
 const rings=[];
 patch.className='water-refraction';patch.style.pointerEvents='none';wrap.append(patch);
 let active=false,frame=0,last=0,lastFrame=0,valid=false;
 function resize(){
   const iw=photo.naturalWidth,ih=photo.naturalHeight;
   const cw=wrap.clientWidth,ch=wrap.clientHeight;
   if(!iw||!ih||!cw||!ch)return;
   const d=Math.min(1,1120/cw);
   const w=patch.width=source.width=Math.round(cw*d);
   const h=patch.height=source.height=Math.round(ch*d);
   const scale=Math.max(w/iw,h/ih);
   const a=innerWidth<=760?iw*scale:w,b=innerWidth<=760?ih*scale:h;
   src.drawImage(photo,(w-a)/2,(h-b)/2,a,b);
   valid=true;
 }
 const size=new ResizeObserver(resize);size.observe(wrap);
 photo.addEventListener('load',resize);resize();
 function draw(now){
   frame=0;if(!active)return;
   frame=requestAnimationFrame(draw);
   if(!valid||now-lastFrame<32)return;
   lastFrame=now;
   const w=patch.width,h=patch.height,t=now*.001;
   const s=Math.max(.45,w/1120),bottom=Math.ceil(h*.61);
   ctx.clearRect(0,0,w,h);
   // Gentle rippling, strongest close to the surface, fading into the still white space.
   for(let y=0;y<bottom;y+=3){
     const p=y/bottom,amp=(1-p)**1.55*6.8*s;
     const offset=amp*(Math.sin(.072*y+2.6*t)+.48*Math.sin(.031*y-3.3*t));
     const lift=amp*.5*Math.sin(.045*y-1.7*t);
     const sy=Math.max(0,Math.min(h-3,y+lift));
     ctx.drawImage(source,0,sy,w,3,offset,y,w,3);
     // Fill only the few uncovered edge pixels with the neighbouring water colour.
     if(offset>0)ctx.drawImage(source,0,sy,2,3,0,y,offset+2,3);
     else ctx.drawImage(source,w-2,sy,2,3,w+offset-3,y,3-offset,3);
   }
   while(rings.length&&now-rings[0].start>1450)rings.shift();
   for(const {x,y,start} of rings){
     const u=Math.max(0,(now-start)/1450),r=(14+166*u)*s,falloff=(1-u)**1.35;
     ctx.save();ctx.translate(x,y);ctx.scale(1,.65);
     // Refract narrow elliptical wavefronts using the original image.
     for(let i=0;i<20;i++){
       const rad=r-i*2.9*s;
       if(rad<3*s)break;
       const wave=Math.sin(i*.83)*Math.sin(i*Math.PI/20);
       const z=1+falloff*wave*9*s/Math.max(rad,16*s);
       ctx.save();ctx.beginPath();ctx.arc(0,0,rad,0,Math.PI*2);ctx.arc(0,0,Math.max(0,rad-3*s),0,Math.PI*2,true);ctx.clip();
       ctx.globalAlpha=.94*falloff;
       ctx.scale(z,z/.65);ctx.drawImage(source,-x,-y);ctx.restore();
     }
     for(let j=0;j<3;j++){
       const rad=r-j*13*s;
       if(rad<=0)continue;
       ctx.beginPath();ctx.arc(0,0,rad,0,2*Math.PI);ctx.lineWidth=(1.2+.8*(1-u))*s;
       ctx.strokeStyle='rgba(201,245,255,'+(.42*falloff*(1-j*.23))+')';ctx.stroke();
     }
     ctx.restore();
   }
 }
 function touch(e){
   const now=performance.now();
   if(!active||!valid||now-last<145)return;
   const box=wrap.getBoundingClientRect(),y=e.clientY-box.top;
   if(y<0||y>box.height*.56||e.clientX<box.left||e.clientX>box.right)return;
   rings.push({x:(e.clientX-box.left)*patch.width/box.width,y:y*patch.height/box.height,start:now});
   if(rings.length>5)rings.shift();
   last=now;
 }
 wrap.parentElement.addEventListener('pointermove',touch,{passive:true});
 wrap.parentElement.addEventListener('pointerdown',touch,{passive:true});
 return {setActive(v){
   if(active===v)return;active=v;
   if(v){resize();frame=requestAnimationFrame(draw)}
   else{rings.length=0;cancelAnimationFrame(frame);frame=0;ctx.clearRect(0,0,patch.width,patch.height)}
 }};
}
