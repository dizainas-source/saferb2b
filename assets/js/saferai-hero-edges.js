'use strict';

// Pixel coordinates on the supplied 2048 × 853 artwork.
// The glass face runs from (1484.5,310) to (1744.5,426).
const scene={w:2048,h:853};
const area={x:1200,y:192,w:640,h:640};
const ratio=260/168.5;
function align(ctx, mobile=false){
  if(mobile){
    const sx=ctx.canvas.width/834, sy=ctx.canvas.height/834;
    const mobileRatio=ratio*256/260;
    ctx.setTransform(sx*mobileRatio,0,0,sy*mobileRatio,sx*(353-513*mobileRatio),sy*(303-248*mobileRatio));
    return;
  }
  const sx=ctx.canvas.width/area.w,sy=ctx.canvas.height/area.h;
  ctx.setTransform(sx*ratio,0,0,sy*ratio,
    sx*(1484.5-513*ratio-area.x),sy*(310-248*ratio-area.y));
}

function makeFilter(){
 const duration=8,edge=513,hitX=597,y=408,slope=.446,speed=125,r=2.5;
 const startX=377,fadeWidth=55;
 const clamp=x=>Math.min(1,Math.max(0,x));
 function fade(x){x=clamp(x);return x*x*(3-2*x)}
 const arrivals=[0,.79,1.13,1.81,2.38,3.12,3.43,4.14,4.8,5.17,5.86,6.53,6.88,7.36]
   .map((time,i)=>({time,reject:[0,4,7,10].includes(i)}));
 function draw(c,t){
   c.clearRect(0,0,776,600);c.save();c.globalCompositeOperation='lighter';
   function glow(x,y,w,h,a,rgb='74,161,255'){
     if(a<.001)return;
     c.save();c.translate(x,y);c.scale(w,h);
     const g=c.createRadialGradient(0,0,0,0,0,1);
     for(const [p,intensity] of [[0,1],[.21,.65],[.54,.19],[1,0]])g.addColorStop(p,'rgba('+rgb+','+a*intensity+')');
     c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore();
   }
   function dot(x,y,r,a,inside=false){
     if(a<=.001)return;
     glow(x,y,7*r,7*r,.42*a);glow(x,y,2.5*r,2.5*r,.66*a);
     c.fillStyle=inside?'rgba(147,207,255,'+a+')':'rgba(229,246,255,'+a+')';
     c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill();
   }
   // Only the two vertical glass edges light up after contact.
   function edgeLight(u){
     if(u>=.67)return;
     const spill=fade(u/.113)*fade((.67-u)/.52);
     const phase=clamp((u+.21)/.67);
     const distance=3+198*phase*(1.22-.22*phase);
     const travel=Math.sqrt(Math.max(0,distance*distance-117*117));
     for(const side of [-1,1]){
       const x=side<0 ? edge:681.5, center=y+side*11;
       glow(x,center,14,123,.39*spill);
       glow(x,center,2.1,145,.76*spill,'167,221,255');
       for(const d of [-1,1]){
         const yy=center+d*travel;
         const margin=Math.min(yy-(side<0?248:148),(side<0?577:530)-yy);
         const amp=spill*fade(margin/28);
         glow(x,yy,5,39,amp*.74,'132,202,255');
         glow(x,yy,24,44,amp*.21);
       }
     }
   }
   for(const f of arrivals){
     const u=(t-f.time+duration+3)%duration-3;
     if(u<0 || u>1)continue;
     edgeLight(u);
     const pulse=(.4+.6*fade(u/.044))*fade((.32-u)/.28);
     glow(hitX,y,23,24,pulse*(f.reject ? .46:.30));
     glow(hitX,y,10,11,pulse*.8,'138,215,255');
     glow(hitX,y,5,5,pulse,'255,255,255');
   }
   for(const f of arrivals){
     const u=(t-f.time+duration+3)%duration-3;
     if(u< -2.05||u>1.3)continue;
     if(u<0){
       // Ease down over the last few pixels, while keeping the incoming line straight.
       const dx=speed*u+12*(1-Math.exp(u/.149));
       const x=hitX+dx;
       dot(x,y+dx*slope,r,fade((x-startX)/fadeWidth));
     }else if(!f.reject){
       const dx=105*u-9*(1-Math.exp(-u/.15));
       const a=fade((.88-u)/.71);
       glow(hitX+dx,y+dx*.32,15,16,.21*a);
       dot(hitX+dx,y+dx*.32,r*(1-.38*u),.91*a,true);
     }else{
       for(let j=2;j>=0;j--){
         const q=u-j*.046;if(q<0)continue;
         const travel=q*(1-.15*q);
         dot(hitX-travel*154,y-travel*140,r*(1-.22*j),fade((1.03-q)/.56)*[1,.43,.15][j]);
       }
     }
   }
   c.restore()
 }
 return {draw,poster:.15,duration}
}
(function startSaferAiEdges() {
  const view = document.querySelector('.service-hero__ai-edges');
  if (!view) return;
  const canvas = view.querySelector('canvas');
  const ctx = canvas.getContext('2d', { alpha: true });
  if (!ctx) return;
  const effect = makeFilter();
  const desktop = matchMedia('(width > 56.25rem)');
  const motion = matchMedia('(prefers-reduced-motion: no-preference)');
  let visible = true, time = 0, request = 0, previous = null;
  function fit() {
    const mobile = !desktop.matches;
    const basis = mobile ? 834 : area.w;
    const scale = Math.min(2, Math.max(1, view.getBoundingClientRect().width / (mobile ? 834 : scene.w) * Math.max(1.75, devicePixelRatio || 1)));
    const width = Math.round(scale * basis), height = Math.round(scale * basis);
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width; canvas.height = height;
      align(ctx, mobile);
      effect.draw(ctx, time);
    }
  }
  function frame(now) {
    if (previous !== null) time = (time + Math.min(90, Math.max(0, now - previous)) * .001) % effect.duration;
    previous = now;
    effect.draw(ctx, time);
    request = requestAnimationFrame(frame);
  }
  function refresh() {
    cancelAnimationFrame(request); previous = null;
    if (motion.matches && visible && !document.hidden) {
      fit(); request = requestAnimationFrame(frame);
    } else {
      ctx.clearRect(-2000, -2000, 4000, 4000);
    }
  }
  desktop.addEventListener('change', refresh);
  motion.addEventListener('change', refresh);
  document.addEventListener('visibilitychange', refresh);
  window.addEventListener('resize', fit);
  if ('ResizeObserver' in window) new ResizeObserver(fit).observe(view);
  if ('IntersectionObserver' in window) new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; refresh(); }).observe(view);
  refresh();
})();
