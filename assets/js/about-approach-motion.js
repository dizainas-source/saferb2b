(() => {
'use strict';

function createMotion(){
  const X=451.25, base=667.7, apex=284.6, duration=8;
  const unit=t=>Math.max(0,Math.min(1,t));
  const ease=(a,b,t)=>{const u=unit((t-a)/(b-a));return u*u*(3-2*u)};
  const mix=(a,b,t)=>a+(b-a)*t;
  const bend=t=>.53*t+.47*t*t*(3-2*t);
  function draw(c,time){
    c.clearRect(0,0,860,1000);
    c.save();c.globalCompositeOperation="lighter";
    const t=(time%duration+duration)%duration;
    const glow=(x,y,w,h,opacity,color='77,155,255',angle=0)=>{
      if(opacity<.002)return;
      c.save();c.translate(x,y);c.rotate(angle);c.scale(w,h);
      const g=c.createRadialGradient(0,0,0,0,0,1);
      const alpha=Math.min(1,opacity);
      for(const [f,v] of [[0,1],[.15,.84],[.36,.44],[.64,.117],[1,0]])
        g.addColorStop(f,'rgba('+color+','+v*alpha+')');
      c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore();
    };
    const envelope=(a,b,d,e)=>ease(a,b,t)*(1-ease(d,e,t));
    function sweep(x1,y1,x2,y2,f,power,width=1){
      if(power<.001)return;
      const len=Math.hypot(x2-x1,y2-y1);
      const front=f*len;
      c.save();c.translate(x1,y1);c.rotate(Math.atan2(y2-y1,x2-x1));
      glow(front,0,69*width,30*width,.54*power);
      c.beginPath();c.rect(-.5,-50,len+1,100);c.clip();
      glow(front-36*width,0,159*width,8*width,.43*power,'102,181,255');
      glow(front-15*width,0,96*width,2.4*width,.84*power,'134,215,255');
      glow(front,0,31*width,1.35*width,power,'233,249,255');
      glow(front,0,6*width,3.8*width,.83*power,'225,251,255');
      const trail=c.createLinearGradient(front-157*width,0,front+12*width,0);
      trail.addColorStop(0,'rgba(61,135,255,0)');
      trail.addColorStop(.64,'rgba(98,174,255,'+.32*power+')');
      trail.addColorStop(.915,'rgba(209,239,255,'+.88*power+')');
      trail.addColorStop(1,'rgba(230,250,255,0)');
      c.fillStyle=trail;c.fillRect(0,-.8*width,len,1.6*width);
      c.restore()
    }
    function plane(points,paint){
      c.save();c.beginPath();for(const [x,y] of points)c.lineTo(x,y);
      c.closePath();c.clip();paint();c.restore();
    }
    const breathing=(1-Math.cos(t*Math.PI/2))*.5;
    glow(X,615,143,166,.055*breathing);
    glow(X,apex,120,88,.105*breathing);
    const joined=envelope(1.69,2.31,2.46,3.62);
    const incoming=envelope(.08,.94,2.15,2.66);
    const run=bend(unit((t-.05)/2.24));
    // Two lights converge along the two existing foundation rails.
    for(const dir of [-1,1]){
      const side=X+dir*169.5;
      const start=X+dir*353;
      const k=dir<0?.279:.283;
      sweep(start,base+353*k,X,base,run,incoming*.97);
      const lit=envelope(.69,1.14,1.26,1.88);
      glow(side,base+47,5,91,.38*lit,'100,181,255');
      glow(side,base+21,28,84,.18*lit);
      glow(X+dir*85,base+85*k,144,31,.38*joined,'83,166,255',dir*Math.atan(k));
    }
    // Ease the beam and its whole trailing reflection in from both ends.
    // The falloff stays fixed to the artwork as the light moves through it.
    if(incoming>0){
      c.save();
      c.globalCompositeOperation='destination-out';
      for(const dir of [-1,1]){
        const fade=c.createLinearGradient(X+dir*350,0,X+dir*224,0);
        for(let i=0;i<=16;i++){
          const u=i/16;
          fade.addColorStop(u,'rgba(0,0,0,'+(1-u*u*(3-2*u))+')');
        }
        c.fillStyle=fade;
        c.fillRect(dir<0?0:X+224,620,dir<0?X-224:860-X-224,260);
      }
      c.restore();
    }
    glow(X,base,151,72,.5*joined,'96,158,255');
    glow(X,base,46,44,.75*joined,'173,217,255');
    glow(X,base,5,115,.95*joined,'166,218,255');
    sweep(X,base,X,927,bend(unit((t-2.21)/1.44)),envelope(2.21,2.47,2.65,3.65)*.54,.8);
    // Light runs inside the seam. Reflections follow each face of the glass.
    const climb=bend(unit((t-2.28)/2.24));
    const core=envelope(2.15,2.66,4.42,4.97),yy=mix(base,apex,climb);
    if(core>.001){
      for(const dir of [-1,1]){
        const side=X+dir*169.5;
        plane([[X,apex],[side,385.5],[side,715],[X,base]],()=>{
          glow(X,yy+17,145,98,.38*core,'68,148,255',dir*.275);
          glow(X+dir*8,yy+29,41,134,.43*core,'117,182,255');
          glow(X+dir*68,yy+58,108,27,.16*core,'152,212,255',dir*.39);
          glow(X+dir*81,yy+57,4,50,.28*core,'155,215,255');
        });
        const edgePhase=bend(unit((t-2.54)/2.06));
        sweep(side,715,side,385.5,edgePhase,envelope(2.53,3.15,4.11,4.66)*.42,.84);
      }
      sweep(X,base,X,apex,climb,core,1.37);
      glow(X,yy,13,57,core*.86,'171,222,255');
    }
    // A restrained highlight reaches the apex, then traces the diamond.
    const crest=envelope(4.01,4.58,4.79,6.58);
    glow(X,apex,180,126,.44*crest,'57,114,255');
    glow(X,apex,71,55,.63*crest,'111,186,255');
    glow(X,apex,24,16,.91*crest,'200,236,255');
    sweep(X,apex,X,177,unit((t-4.48)/.74),envelope(4.42,4.59,4.71,5.25)*.76,.81);
    const cap=bend(unit((t-4.48)/1.27)),tip=bend(unit((t-5.73)/1.33));
    for(const dir of [-1,1]){
      const side=X+dir*169.5;
      const upper=envelope(4.36,4.72,5.61,6.02);
      const lower=envelope(5.62,5.91,6.73,7.19);
      const corner=envelope(5.22,5.76,5.92,6.6);
      if(upper+lower>0){
        plane([[X,apex],[side,385.5],[X,460.5]],()=>{
          glow(mix(X,side,cap),mix(apex,385.5,cap)+13,83,56,.48*upper,'123,191,255',dir*.534);
          glow(mix(side,X,tip),mix(385.5,460.5,tip)-12,72,49,.33*lower,'78,164,255',-dir*.416);
        });
      }
      sweep(X,apex,side,385.5,cap,upper*.94,.98);
      sweep(side,385.5,X,460.5,tip,lower*.65,.82);
      glow(side,385.5,47,45,.4*corner);
      glow(side,385.5,4,44,.61*corner,'150,212,255');
      sweep(side,385.5,side,715,bend(unit((t-5.75)/1.9)),envelope(5.68,6.02,6.34,7.56)*.32,.81);
    }
    glow(X,460,55,76,.22*envelope(6.54,7,7.09,7.89));
    c.restore()
  }
  return {draw,poster:1.04,duration}
}
function createMobileMotion(){
  // Geometry measured on the 2048 × 1024 PNG, in native pixels.
  const X=1024.4, base=843.35, apex=208.25, duration=8;
  const half=280.55, shoulder=375.5, cornerY=925.3, frontY=501.5;
  const size=1.658, reach=561;
  const unit=t=>Math.max(0,Math.min(1,t));
  const ease=(a,b,t)=>{const u=unit((t-a)/(b-a));return u*u*(3-2*u)};
  const mix=(a,b,t)=>a+(b-a)*t;
  const bend=t=>.53*t+.47*t*t*(3-2*t);
  function draw(c,time){
    c.clearRect(0,0,2048,1024);
    c.save();c.globalCompositeOperation="lighter";
    const t=(time%duration+duration)%duration;
    const glow=(x,y,w,h,opacity,color='77,155,255',angle=0)=>{
      if(opacity<.002)return;
      c.save();c.translate(x,y);c.rotate(angle);c.scale(w*size,h*size);
      const g=c.createRadialGradient(0,0,0,0,0,1);
      const alpha=Math.min(1,opacity);
      for(const [f,v] of [[0,1],[.15,.84],[.36,.44],[.64,.117],[1,0]])
        g.addColorStop(f,'rgba('+color+','+v*alpha+')');
      c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore();
    };
    const envelope=(a,b,d,e)=>ease(a,b,t)*(1-ease(d,e,t));
    function sweep(x1,y1,x2,y2,f,power,width=1){
      if(power<.001)return;
      const len=Math.hypot(x2-x1,y2-y1)/size;
      const front=f*len;
      c.save();c.translate(x1,y1);c.rotate(Math.atan2(y2-y1,x2-x1));c.scale(size,size);
      const streak=(x,y,w,h,alpha,color)=>glow(x,y,w/size,h/size,alpha,color);
      streak(front,0,69*width,30*width,.54*power);
      c.beginPath();c.rect(-.5,-50,len+1,100);c.clip();
      streak(front-36*width,0,159*width,8*width,.43*power,'102,181,255');
      streak(front-15*width,0,96*width,2.4*width,.84*power,'134,215,255');
      streak(front,0,31*width,1.35*width,power,'233,249,255');
      streak(front,0,6*width,3.8*width,.83*power,'225,251,255');
      const trail=c.createLinearGradient(front-157*width,0,front+12*width,0);
      trail.addColorStop(0,'rgba(61,135,255,0)');
      trail.addColorStop(.64,'rgba(98,174,255,'+.32*power+')');
      trail.addColorStop(.915,'rgba(209,239,255,'+.88*power+')');
      trail.addColorStop(1,'rgba(230,250,255,0)');
      c.fillStyle=trail;c.fillRect(0,-.8*width,len,1.6*width);
      c.restore()
    }
    function plane(points,paint){
      c.save();c.beginPath();for(const [x,y] of points)c.lineTo(x,y);
      c.closePath();c.clip();paint();c.restore();
    }
    const breathing=(1-Math.cos(t*Math.PI/2))*.5;
    glow(X,base-87,143,166,.055*breathing);
    glow(X,apex,120,88,.105*breathing);
    const joined=envelope(1.69,2.31,2.46,3.62);
    const incoming=envelope(.08,.94,2.15,2.66);
    const run=bend(unit((t-.05)/2.24));
    // Two lights converge along the two existing foundation rails.
    for(const dir of [-1,1]){
      const side=X+dir*half;
      const start=X+dir*reach;
      const k=dir<0 ? .292 : .293;
      sweep(start,base+reach*k,X,base,run,incoming*.97);
      const lit=envelope(.69,1.14,1.26,1.88);
      glow(side,cornerY,5,91,.38*lit,'100,181,255');
      glow(side,base+35,28,84,.18*lit);
      glow(X+dir*141,base+141*k,144,31,.38*joined,'83,166,255',dir*Math.atan(k));
    }
    // Ease the beam and its whole trailing reflection in from both ends.
    // The falloff stays fixed to the artwork as the light moves through it.
    if(incoming>0){
      c.save();
      c.globalCompositeOperation='destination-out';
      for(const dir of [-1,1]){
        const fade=c.createLinearGradient(X+dir*(reach-3),0,X+dir*356,0);
        for(let i=0;i<=16;i++){
          const u=i/16;
          fade.addColorStop(u,'rgba(0,0,0,'+(1-u*u*(3-2*u))+')');
        }
        c.fillStyle=fade;
        c.fillRect(dir<0?0:X+356,710,dir<0?X-356:2048-X-356,314);
      }
      c.restore();
    }
    glow(X,base,151,72,.5*joined,'96,158,255');
    glow(X,base,46,44,.75*joined,'173,217,255');
    glow(X,base,5,115,.95*joined,'166,218,255');
    sweep(X,base,X,1007,bend(unit((t-2.21)/1.44)),envelope(2.21,2.47,2.65,3.65)*.54,.8);
    // Light runs inside the seam. Reflections follow each face of the glass.
    const climb=bend(unit((t-2.28)/2.24));
    const core=envelope(2.15,2.66,4.42,4.97),yy=mix(base,apex,climb);
    if(core>.001){
      for(const dir of [-1,1]){
        const side=X+dir*half;
        plane([[X,apex],[side,shoulder],[side,cornerY],[X,base]],()=>{
          glow(X,yy+28,145,98,.38*core,'68,148,255',dir*.275);
          glow(X+dir*13.3,yy+48,41,134,.43*core,'117,182,255');
          glow(X+dir*113,yy+96,108,27,.16*core,'152,212,255',dir*.39);
          glow(X+dir*134,yy+94,4,50,.28*core,'155,215,255');
        });
        const edgePhase=bend(unit((t-2.54)/2.06));
        sweep(side,cornerY,side,shoulder,edgePhase,envelope(2.53,3.15,4.11,4.66)*.42,.84);
      }
      sweep(X,base,X,apex,climb,core,1.37);
      glow(X,yy,13,57,core*.86,'171,222,255');
    }
    // A restrained highlight reaches the apex, then traces the diamond.
    const crest=envelope(4.01,4.58,4.79,6.58);
    glow(X,apex,180,126,.44*crest,'57,114,255');
    glow(X,apex,71,55,.63*crest,'111,186,255');
    glow(X,apex,24,16,.91*crest,'200,236,255');
    sweep(X,apex,X,60,unit((t-4.48)/.74),envelope(4.42,4.59,4.71,5.25)*.76,.81);
    const cap=bend(unit((t-4.48)/1.27)),tip=bend(unit((t-5.73)/1.33));
    for(const dir of [-1,1]){
      const side=X+dir*half;
      const upper=envelope(4.36,4.72,5.61,6.02);
      const lower=envelope(5.62,5.91,6.73,7.19);
      const corner=envelope(5.22,5.76,5.92,6.6);
      if(upper+lower>0){
        plane([[X,apex],[side,shoulder],[X,frontY]],()=>{
          glow(mix(X,side,cap),mix(apex,shoulder,cap)+22,83,56,.48*upper,'123,191,255',dir*.534);
          glow(mix(side,X,tip),mix(shoulder,frontY,tip)-20,72,49,.33*lower,'78,164,255',-dir*.416);
        });
      }
      sweep(X,apex,side,shoulder,cap,upper*.94,.98);
      sweep(side,shoulder,X,frontY,tip,lower*.65,.82);
      glow(side,shoulder,47,45,.4*corner);
      glow(side,shoulder,4,44,.61*corner,'150,212,255');
      sweep(side,shoulder,side,cornerY,bend(unit((t-5.75)/1.9)),envelope(5.68,6.02,6.34,7.56)*.32,.81);
    }
    glow(X,frontY,55,76,.22*envelope(6.54,7,7.09,7.89));
    // Extinguish the glints just before the frame bounds. Only this canvas is affected.
    c.globalCompositeOperation='destination-out';
    for (const [outer,inner] of [[0,47],[1024,964]]) {
      const curtain=c.createLinearGradient(0,outer,0,inner);
      for(let j=0;j<=12;j++){
        const f=j/12;
        curtain.addColorStop(f,'rgba(0,0,0,'+(1-f*f*(3-2*f))+')');
      }
      c.fillStyle=curtain;
      c.fillRect(0,Math.min(inner,outer),2048,Math.abs(outer-inner));
    }
    c.restore()
  }
  return {draw,poster:1.04,duration}
}

(function start() {
  const view = document.querySelector('.about-approach__visual');
  const canvas = view?.querySelector('.about-approach__motion');
  const img = view?.querySelector('img');
  const ctx = canvas?.getContext('2d');
  if (!view || !img || !ctx) return;
  const desktopEffect = createMotion();
  const mobileEffect = createMobileMotion();
  const desktop = matchMedia('(width > 60rem)');
  const motion = matchMedia('(prefers-reduced-motion: no-preference)');
  let visible = true, time = 0, request = 0, previous = null;
  function fit() {
    const nativeWidth = desktop.matches ? 860 : 2048;
    const nativeHeight = desktop.matches ? 1000 : 1024;
    const scale = Math.min(2, Math.max(.5, canvas.getBoundingClientRect().width / nativeWidth * Math.max(1.75, devicePixelRatio || 1)));
    const width = Math.round(scale * nativeWidth), height = Math.round(scale * nativeHeight);
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width; canvas.height = height;
      ctx.setTransform(width / nativeWidth, 0, 0, height / nativeHeight, 0, 0);
    }
  }
  function tick(now) {
    const effect = desktop.matches ? desktopEffect : mobileEffect;
    if (previous !== null) time = (time + Math.min(90, Math.max(0, now - previous)) * .001) % effect.duration;
    previous = now;
    canvas.style.opacity = getComputedStyle(img).opacity;
    effect.draw(ctx, time);
    request = requestAnimationFrame(tick);
  }
  function refresh() {
    cancelAnimationFrame(request); previous = null;
    if (motion.matches && visible && !document.hidden) { fit(); request = requestAnimationFrame(tick); }
    else { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, canvas.width, canvas.height); ctx.restore(); }
  }
  desktop.addEventListener('change', refresh);
  motion.addEventListener('change', refresh);
  document.addEventListener('visibilitychange', refresh);
  window.addEventListener('resize', fit);
  if ('ResizeObserver' in window) new ResizeObserver(fit).observe(view);
  if ('IntersectionObserver' in window) new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; refresh(); }).observe(view);
  refresh();
})();
})();
