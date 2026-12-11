(() => {
function makeFilter(){
 const duration=8,edge=513,hitX=597,y=408,slope=.446,speed=125,r=2.4;
 // Start the fade on the right half of the 776 px illustration.
 const startX=374,fadeWidth=55;
 const clamp=x=>Math.min(1,Math.max(0,x));
 function fade(x){x=clamp(x);return x*x*(3-2*x)}
 const arrivals=Array.from({length:20},(_,i)=>({time:i*.4,reject:[0,4,7,12,16].includes(i)}));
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
   function illuminate(p){
     c.save();
     c.beginPath();c.moveTo(edge,248);c.lineTo(681.5,147.5);c.lineTo(777,204);
     c.lineTo(777,557);c.lineTo(681.5,530);c.lineTo(edge,577);c.closePath();c.clip();
     glow(hitX,y,280,275,.37*p);
     glow(681.5,318,32,280,.38*p);
     glow(681.5,325,3,242,.85*p,'181,228,255');
     glow(646,195,210,120,.32*p);
     glow(644,526,168,88,.28*p);
     c.strokeStyle='rgba(179,226,255,'+.8*p+')';c.lineWidth=2.8;c.stroke();
     c.restore();
     glow(681.5,148,49,44,.39*p);
     glow(681.5,530,48,36,.28*p);
   }
   for(const f of arrivals){
     const u=(t-f.time+duration+3)%duration-3;
     if(u<(startX-hitX)/speed||u>1.3)continue;
     const dx=u*speed;
     if(u<0){
       const x=hitX+dx;
       dot(x,y+dx*slope,r,fade((x-startX)/fadeWidth));
     }else if(!f.reject){
       dot(hitX+dx,y+dx*slope,r*(1-.18*u),.91*fade((.665-u)/.60),true);
     }else{
       for(let j=3;j>=0;j--){
         const q=u-j*.055;if(q<0)continue;
         dot(hitX-q*142,y-q*126,r*(1-.17*j),fade((1.02-q)/.56)*[1,.51,.28,.14][j]);
       }
     }
     if(u>=0 && u<.36){
       const flash=fade(u/.055)*fade((.36-u)/.305);
       const pulse=(.42+.58*fade(u/.033))*fade((.29-u)/.255);
       if(!f.reject)illuminate(flash);
       glow(hitX,y,48,54,pulse*(f.reject ? .85 : .64));
       glow(hitX,y,13,14,pulse,'138,215,255');
       glow(hitX,y,5,5,pulse,'255,255,255');
       if(f.reject){
         c.save();c.translate(hitX,y);c.transform(.79,.11,0,1,0,0);
         c.beginPath();c.arc(0,0,3+30*(1-(1-u/.36)**2),0,2*Math.PI);
         c.strokeStyle='rgba(170,225,255,'+.65*flash+')';c.lineWidth=1.1;c.stroke();c.restore();
       }
     }
   }
   c.restore()
 }
 return {draw,poster:2.39,duration}
}


const canvas = document.querySelector('.service-card__ai-canvas');
const card = canvas?.closest('.service-card');
const base = card?.querySelector('.service-card__ai-base');
const stillCanvas = card?.querySelector('.service-card__ai-still');
const hover = matchMedia('(hover: hover)');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
if (canvas && base && card && stillCanvas) {
  const ctx = canvas.getContext('2d');
  const stillCtx = stillCanvas.getContext('2d');
  let animation, frame = 0, started = 0, active = false;
  function stop() { active = false; cancelAnimationFrame(frame); frame = 0; card.classList.remove('is-ai-active'); }
  function play() {
    if (!animation || !hover.matches || reducedMotion.matches || active) return;
    active = true; started = 0;
    animation.draw(ctx, animation.poster);
    card.classList.add('is-ai-active');
    function tick(now) {
      if (!active) return;
      if (!started) started = now;
      animation.draw(ctx, (animation.poster + (now - started) / 1000) % animation.duration);
      frame = requestAnimationFrame(tick);
    }
    frame = requestAnimationFrame(tick);
  }
  base.decode().then(() => {
    canvas.width = stillCanvas.width = 776; canvas.height = stillCanvas.height = 600;
    animation = makeFilter();
    animation.draw(stillCtx, animation.poster);
    if (card.matches(':hover, :focus-within')) play();
  }).catch(() => {});
  card.addEventListener('pointerenter', event => { if (event.pointerType !== 'touch') play(); });
  card.addEventListener('pointerleave', () => { if (!card.matches(':focus-within')) stop(); });
  card.addEventListener('focusin', play);
  card.addEventListener('focusout', event => { if (!card.contains(event.relatedTarget) && !card.matches(':hover')) stop(); });
  document.addEventListener('visibilitychange', () => { if (document.hidden) stop(); });
  hover.addEventListener('change', () => { if (!hover.matches) stop(); });
  reducedMotion.addEventListener('change', () => { if (reducedMotion.matches) stop(); });
}

})();
