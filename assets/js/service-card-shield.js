(() => {
function rimEffect(images,makeCanvas){
  const W=2048,H=1583, X=1487,Y=577, contact=.95, moment=1.1, duration=3.2;
  const {min,max,sin,cos,hypot,PI,exp,pow}=Math;
  const saturate=x=>min(1,max(0,x));
  const smooth=(a,b,t)=>{const u=saturate((t-a)/(b-a));return u*u*(3-2*u)};
  const mix=(a,b,t)=>a+(b-a)*t;
  const plate=makeCanvas(590,660),p=plate.getContext("2d");
  let seed=54787;
  function random(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
  const sparks=Array.from({length:52},(_,i)=>{
    const angle=(i/52+.025*random())*PI*2;
    const velocity=350+1510*random()**1.5;
    return {vx:velocity*cos(angle),vy:velocity*sin(angle),life:.18+random()*.31,
      delay:random()*.065,r:.47+random()*1.23,brightness:.35+random()*.65,tail:.018+random()*.033,twinkle:random()*7};
  });
  // Small specular glints on the actual projected facets, in scene coordinates.
  const sides=[
    [1358,732,1391,720],[1391,720,1404,691],[1357,790,1390,780],
    [1390,780,1404,753],[1395,811,1411,776],[1411,776,1437,769],
    [1357,848,1363,821],[1363,821,1390,813],[1398,687,1409,656],
    [1438,644,1452,666],[1457,724,1488,716],[1494,706,1502,683],
    [1522,740,1550,731],[1507,739,1493,777],[1493,777,1507,805],
    [1557,685,1589,675],[1589,675,1604,644],[1612,651,1644,640],
    [1644,640,1659,665],[1597,558,1613,583],[1613,583,1643,572],
    [1647,501,1666,527],[1666,527,1698,516],[1666,594,1698,582],
    [1698,582,1714,548],[1557,569,1591,558],[1568,624,1590,618]
  ].map(([x,y,u,v])=>({x,y,u,v,d:hypot(x-X,y-Y),shift:random(),gain:.25+.6*random()}));
  function light(c,x,y,rx,ry,rgb,amplitude,angle=0){
    if(amplitude<.002)return;
    c.save();c.translate(x,y);if(angle)c.rotate(angle);c.scale(rx,ry);
    const g=c.createRadialGradient(0,0,0,0,0,1);
    for(const [f,a] of [[0,1],[.14,.76],[.42,.3],[.7,.063],[1,0]])g.addColorStop(f,'rgba('+rgb+','+a+')');
    c.globalAlpha=saturate(amplitude);c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore();
  }
  function line(c,x,y,x1,y1,w,color,opacity){
    if(opacity<.002)return;
    c.globalAlpha=saturate(opacity);c.strokeStyle=color;c.lineWidth=w;c.beginPath();c.moveTo(x,y);c.lineTo(x1,y1);c.stroke();
  }
  function lightTip(c,x,y,heading,level){
    c.save();c.translate(x,y);c.rotate(heading);c.globalCompositeOperation="lighter";
    light(c,0,0,68,61,'69,139,255',level*.48);
    light(c,-6,0,43,29,'102,196,255',level*.61);
    light(c,-22,0,66,8,'143,224,255',level*.74);
    const grad=c.createLinearGradient(-115,0,7,0);
    grad.addColorStop(0,'rgba(81,160,255,0)');grad.addColorStop(.63,'rgba(155,226,255,.62)');grad.addColorStop(1,'#ffffff');
    c.globalAlpha=level;c.fillStyle=grad;c.beginPath();c.moveTo(-115,0);
    c.lineTo(-2,-8);c.arc(-2,0,8,-PI/2,PI/2);c.closePath();c.fill();
    c.restore();
  }
  // Fill the low-resolution geometry from native texture pixels, only inside the expanding wavefront.
  function patch(c,img,radius,opacity,thickness,hollow){
    if(opacity<.002||radius<=0)return;
    p.clearRect(0,0,590,660);
    p.globalCompositeOperation='source-over';p.drawImage(img,0,0);
    const a=287,b=287;
    if(radius<600){
      const g=p.createRadialGradient(a,b,max(0,radius-thickness),a,b,radius);
      g.addColorStop(0,'#fff');g.addColorStop(.43,'rgba(255,255,255,.76)');g.addColorStop(1,'rgba(255,255,255,0)');
      p.globalCompositeOperation='destination-in';p.fillStyle=g;p.fillRect(0,0,590,660);
    }
    if(hollow>0){
      const g=p.createRadialGradient(a,b,max(0,hollow-196),a,b,hollow+1);
      g.addColorStop(0,'rgba(255,255,255,'+saturate(.91*hollow/175)+')');g.addColorStop(1,'rgba(255,255,255,0)');
      p.globalCompositeOperation='destination-out';p.fillStyle=g;p.fillRect(0,0,590,660);
    }
    c.globalAlpha=saturate(opacity);c.drawImage(plate,1200,290);
  }
  function impact(c,t){
    const age=t;
    if(t<0||t>=1.38)return;
    const gridAlpha=smooth(0,.068,t)*(1-smooth(.39,1.32,t));
    patch(c,images.shield,46+t*2640,gridAlpha,115,max(0,t-.47)*633);
    const core=(1-smooth(.158,.49,t))*smooth(-.019,.025,t);
    patch(c,images.embers,61+t*2280,core,91,max(0,t-.18)*920);
    c.save();c.globalCompositeOperation='lighter';
    for(const q of sides){
      const lag=t-q.d/2520;
      if(lag<0)continue;
      const a=q.gain*(.36*exp(-lag*25)+.38*exp(-(((lag-.19-.285*q.shift)/.083)**2)))*gridAlpha;
      line(c,q.x,q.y,q.u,q.v,6.8,'#3f8cff',.21*a);
      line(c,q.x,q.y,q.u,q.v,1.7,'#c7f7ff',a);
      const f=smooth(.06,.68,lag+.2*q.shift);
      if(q.shift>.52)light(c,mix(q.x,q.u,f),mix(q.y,q.v,f),11,11,'167,233,255',a);
    }
    // Bright fragments travel away from the contact and lose velocity to drag.
    for(const b of sparks){
      const t=age-b.delay;if(t<=0||t>b.life)continue;
      const a=b.brightness*smooth(0,.016,t)*pow(1-t/b.life,1.28)*(.76+.24*sin(b.twinkle+27*t));
      const u=(1-exp(-4.75*t))/4.75,l=(1-exp(-4.75*max(0,t-b.tail)))/4.75;
      const x=X+u*b.vx,y=Y+u*b.vy+117*t*t,xx=X+l*b.vx,yy=Y+l*b.vy+117*max(0,t-b.tail)**2;
      line(c,xx,yy,x,y,b.r+1.85,'#629fff',a*.25);
      line(c,xx,yy,x,y,b.r,'#d7f0ff',a*.91);
      if(b.brightness>.79)light(c,x,y,4.2,4.2,'148,204,255',a*.83);
    }
    const hot=exp(-age*18.7), glow=exp(-age*7.7);
    light(c,X,Y,183,180,'50,135,255',.5*glow);
    light(c,X,Y,112,112,'111,209,255',hot*.87);
    light(c,X,Y,55,48,'222,249,255',hot*1.17);
    light(c,X,Y,211,4.3,'197,243,255',hot*.73,-.535);
    light(c,X,Y,31,24,'255,255,255',1.25*hot);
    c.restore();
  }
  function arrival(c,t){
    if(t<-.8||t>.62)return;
    const shift=min(0,t)*1980, dx=X+shift,dy=Y+shift*.444;
    const a=smooth(-.743,-.50,t)*(1-smooth(.154,.6,t));
    if(a<=.001)return;
    c.save();c.globalAlpha=a;c.drawImage(images.incoming,568+shift,150+shift*.444);
    if(t>0){
      c.globalCompositeOperation='lighter';
      light(c,dx-24,dy-10.75,50,5,'202,235,255',a*.77,.418);
    }
    if(t<.025)lightTip(c,dx,dy,.418,a*(1-smooth(-.01,.025,t)));
    c.restore();
  }
  function bounce(c,t){
    if(t<=0||t>.57)return;
    const x=X-880*t,y=Y-1325*t+42*t*(t-.15);
    const a=smooth(0,.015,t)*(1-smooth(.339,.535,t));
    c.save();c.globalAlpha=a;
    if(t<.227){
      // Clip the return trail to the exterior half-space at the instant of reflection.
      c.beginPath();c.moveTo(800,-100);c.lineTo(1980,-100);
      c.lineTo(1980,Y-493*.592);c.lineTo(800,Y+687*.592);c.closePath();c.clip();
    }
    c.drawImage(images.outgoing,x-115,y-104.25);
    c.globalCompositeOperation='lighter';
    light(c,x,y,46,46,'146,219,255',a*.13);
    const d=hypot(X-x,Y-y),theta=Math.atan2(Y-y,X-x);
    if(d>20&&d<325){
      const f=min(.75,86/d);
      light(c,mix(X,x,f*.5),mix(Y,y,f*.5),d*f*.62,4.4,'144,224,255',.48*a*(1-smooth(242,325,d)),theta);
    }
    c.restore();
  }
  function draw(c,time){
    let s=(time%duration+duration)%duration-contact;
    c.save();c.clearRect(0,0,W,H);c.lineJoin='round';c.lineCap='round';
    c.globalCompositeOperation='source-over';c.globalAlpha=1;
    for (const delay of [0, .65, .82]) {
      const shot = s - delay;
      arrival(c,shot);impact(c,shot);bounce(c,shot);
    }
    c.restore();
  }
  return {draw,contact,duration,moment,W,H};
}



window.createSaferCodeEffect = rimEffect;
const canvas = document.querySelector('.service-card__shield');
const card = canvas?.closest('.service-card');
const canHover = matchMedia('(hover: hover)');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
if (canvas && card) {
  const ctx = canvas.getContext('2d');
  let frame = 0, started = 0, active = false, effectPromise;
  function loadEffect() {
    if (!effectPromise) effectPromise = Promise.all(['incoming', 'outgoing', 'shield', 'embers'].map(async name => {
      const image = new Image();
      image.src = 'assets/images/service-card-rim-' + name + '.webp';
      await image.decode();
      return [name, image];
    })).then(entries => rimEffect(Object.fromEntries(entries), (width, height) => {
      const element = document.createElement('canvas'); element.width = width; element.height = height; return element;
    }));
    return effectPromise;
  }
  function stop() {
    active = false; cancelAnimationFrame(frame); frame = 0;
    card.classList.remove('is-rim-active');
  }
  async function play() {
    if (!canHover.matches || reducedMotion.matches || active) return;
    active = true;
    try {
      const rim = await loadEffect();
      if (!active || document.hidden) return;
      canvas.width = 1024; canvas.height = Math.round(1024 * rim.H / rim.W);
      ctx.setTransform(canvas.width / rim.W, 0, 0, canvas.height / rim.H, 0, 0);
      started = 0; card.classList.add('is-rim-active');
      function tick(now) {
        if (!active) return;
        if (!started) started = now;
        rim.draw(ctx, (now - started) / 1000);
        frame = requestAnimationFrame(tick);
      }
      frame = requestAnimationFrame(tick);
    } catch { stop(); }
  }
  card.addEventListener('pointerenter', event => { if (event.pointerType !== 'touch') play(); });
  card.addEventListener('pointerleave', () => { if (!card.matches(':focus-within')) stop(); });
  card.addEventListener('focusin', play);
  card.addEventListener('focusout', event => { if (!card.contains(event.relatedTarget) && !card.matches(':hover')) stop(); });
  document.addEventListener('visibilitychange', () => { if (document.hidden) stop(); });
  canHover.addEventListener('change', () => { if (!canHover.matches) stop(); });
  reducedMotion.addEventListener('change', () => { if (reducedMotion.matches) stop(); });
}

})();
