(() => {
function makeUptime(plate){
  const W=776,H=600,duration=6,start=2.24,peak=2.535,steady=3.45;
  const {min,max,cos,sin,PI,exp,sqrt,abs,hypot}=Math;
  const clamp=x=>max(0,min(1,x)),blend=(a,b,f)=>a+(b-a)*f;
  const smooth=(a,b,t)=>{const u=clamp((t-a)/(b-a));return u*u*(3-2*u)};
  const bump=(t,center,sigma)=>exp(-(((t-center)/sigma)**2));
  // One smooth dimming leads directly into ignition.
  const cycle=[
    [0,1],[.14,.99],[2.12,.012],[2.24,.012],
    [2.55,1],[3.52,1],[4.28,.884],[5.19,1],[5.75,.978],[6,1]
  ];
  function power(t){
    for(let i=1;i<cycle.length;i++) if(t<=cycle[i][0]){
      const [a,m]=cycle[i-1],[b,n]=cycle[i];
      return blend(m,n,smooth(a,b,t));
    }
    return 1;
  }
  function glow(c,x,y,rx,ry,rgb,a,angle=0){
    if(a<.003||rx<.02||ry<.02)return;
    c.save();c.translate(x,y);if(angle)c.rotate(angle);c.scale(rx,ry);
    const g=c.createRadialGradient(0,0,0,0,0,1);
    for(const [f,v] of [[0,1],[.105,.802],[.275,.525],[.55,.18],[.77,.048],[1,0]])g.addColorStop(f,'rgba('+rgb+','+v+')');
    c.globalAlpha=clamp(a);c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore();
  }
  function line(c,x,y,xx,yy,width,col,a){
    if(a<.002)return;
    c.beginPath();c.moveTo(x,y);c.lineTo(xx,yy);c.globalAlpha=clamp(a);c.lineWidth=width;c.strokeStyle=col;c.stroke();
  }
  // Existing vertical and sloping optical seams.
  const left=[513,248],top=[681.7,147.45],front=[681.7,323.5],foot=[681.7,530],right=[777,203.5];
  const bottom=[513,577],end=[777,558];
  const segments=[
    [foot,top,0,.291,1.0],[bottom,left,.012,.197,.85],[left,top,.197,.303,.95],
    [end,foot,-.036,.025,.66],[bottom,foot,-.037,.048,.8],[front,left,.151,.22,.29],
    [front,[777,281],.148,.225,.24],[top,right,.295,.391,.82],
    [[478,457],[478,388],.22,.316,.145],[[478,388],[347.5,343],.312,.465,.198],
    [[347.5,343],[215,421],.457,.626,.067]
  ];
  // The hero shows the entire right face, so replace the card's cropped edges.
  const heroSegments=[
    ...segments.filter(([a,b])=>b!==right && a!==end),
    [top,[850,248],.295,.43,.65],[[850,577],[850,248],.012,.25,.85],
    [[850,577],foot,-.037,.08,.8]
  ];
  const wires=(plate ? segments : heroSegments).map(([a,b,s,e,m])=>({a,b,s,e,m,L:hypot(b[0]-a[0],b[1]-a[1]),angle:Math.atan2(b[1]-a[1],b[0]-a[0])}));
  function seam(c,seg,clock,hero){
    const {a,b,s,e,m,L,angle}=seg,travel=(clock-s)/(e-s),u=clamp(travel);
    if(clock<s-.024||clock>e+.49)return;
    // Soften the moving light where several seams converge at the hero tip.
    const tipDistance = b===top ? 1-u : a===top ? u : 1;
    const intensity = hero ? .18 + .60*smooth(0,.35,tipDistance) : 1;
    const gain=m*intensity*smooth(s-.016,s+.025,clock)*(1-smooth(e,e+.157,clock));
    const trail=m*smooth(s-.012,s+.024,clock)*(1-smooth(e+.02,e+.49,clock));
    c.save();c.translate(a[0],a[1]);c.rotate(angle);
    const p=L*u;
    line(c,0,0,p,0,10,'#4187ff',trail*.085);
    line(c,0,0,p,0,3.8,'#75baff',trail*.25);
    line(c,0,0,p,0,1.6,'#ddf8ff',trail*.74);
    const spot=1-smooth(1,1.6,travel);
    glow(c,p,0,88,36,'56,138,255',gain*.56);
    glow(c,p,0,29,17,'102,194,255',gain*.68);
    glow(c,p,0,10,7,'226,250,255',gain*.65*spot);
    c.beginPath();c.rect(-1.5,-25,L+3,50);c.clip();
    glow(c,p-18,0,119,10,'71,172,255',gain*.91);
    glow(c,p-8,0,102,3.2,'177,234,255',gain);
    glow(c,p,0,68,1.22,'255,255,255',gain*.95);
    c.restore();
  }
  function shadow(c,t){
    // Modulate light inside the glass while keeping its silhouette and alpha fixed.
    const running=t>start-.09&&t<peak+.15;
    const falling=t>.135&&t<1.98;
    if(!running&&!falling&&power(t)>.9997)return;
    c.globalCompositeOperation='source-atop';
    const mask=c.createLinearGradient(0,84,0,565);
    for(let i=0;i<=30;i++){
      const y=84+i*(481/30);
      let value;
      if(running){
        const dt=t-start;
        const at=.271*(531-y)/384;
        value=.012+.988*smooth(at-.032,at+.076,dt);
      }else value=power(t+(falling ? .105*((y-330)/482)*smooth(.135,.335,t)*(1-smooth(1.69,1.98,t)):0));
      mask.addColorStop(i/30,'rgba(3,16,66,'+(.87*(1-value))+')');
    }
    c.fillStyle=mask;c.globalAlpha=1;c.fillRect(0,0,W,H);
    c.globalCompositeOperation='lighter';
    const low=1-power(t);
    if(low>.001){
      for(const [a,b] of [[left,top],[top,right],[front,left],[front,[777,281]],[foot,top],[bottom,left],[foot,bottom],[foot,end]]){
        line(c,...a,...b,.82,'#4380ef',.235*low);
      }
    }
  }
  function draw(c,time,options={}){
    let t=(time%duration+duration)%duration;
    const clock=t-start,dt=t-peak;
    c.save();c.globalAlpha=1;c.globalCompositeOperation='source-over';c.lineCap='round';
    c.clearRect(0,0,W,H);
    if (!options.overlayOnly) { c.drawImage(plate,0,0,W,H); shadow(c,t); }
    c.globalCompositeOperation='lighter';
    const ambient=.14*bump(t,5.19,.36)+.047*bump(t,3.35,.34)+(options.ambient || 0);
    if(ambient>.002){
      glow(c,681.7,147,69,69,'83,154,255',.5*ambient);
      glow(c,681.7,147,23,23,'172,227,255',.49*ambient);
      glow(c,681.7,322,8,212,'96,179,255',ambient*.68);
      glow(c,513,384,7,122,'149,211,255',ambient*.59);
      glow(c,598,197,options.overlayOnly ? 96 : 124,3,'126,204,255',ambient*.58,-.537);
      if (options.overlayOnly) {
        // The hero contains the entire right face, unlike the cropped card artwork.
        glow(c,850,384,7,122,'149,211,255',ambient*.59);
        glow(c,766,197,96,3,'126,204,255',ambient*.58,.537);
      }
    }
    if(clock>-.3&&clock<1.62){
      const winding=bump(clock,.016,.088);
      if (!options.overlayOnly) {
        glow(c,...foot,113,80,'43,124,255',.68*winding);
        glow(c,...foot,47,19,'131,203,255',.97*winding);
        glow(c,...foot,15,12,'245,255,255',.98*winding);
        glow(c,...foot,2.2,73,'172,230,255',.82*winding);
      }
      // The leading front travels up the large column and sweeps across its cap.
      const rise=smooth(-.035,.04,clock)*(1-smooth(.22,options.overlayOnly ? .30 : .37,clock));
      if(rise>.003){
        const y=531-384*clamp(clock/.286);
        glow(c,681.7,y,112,89,'58,141,255',rise*.55);
        glow(c,681.7,y,25,76,'128,202,255',rise*.8);
        glow(c,621,y+23,87,13,'68,146,255',rise*.25,-.355);
        glow(c,730,y+17,67,13,'82,154,255',rise*.28,.335);
      }
      for(const seg of wires)seam(c,seg,clock,options.overlayOnly);
      const flash=smooth(-.026,.017,dt)*exp(-max(0,dt)*9.8);
      const halo=smooth(-.04,.066,dt)*exp(-max(0,dt)*3.76);
      const span=1+.64*smooth(0,.35,dt);
      if (options.overlayOnly) {
        // The hero artwork already has a vertical highlight. Add only diffuse light.
        glow(c,...top,105*span,92*span,'85,139,235',halo*.30);
        glow(c,...top,42,38,'169,205,255',flash*.24);
      } else {
        glow(c,...top,163*span,158*span,'31,108,255',halo*.72);
        glow(c,...top,113*span,103*span,'94,169,255',flash*.95);
        glow(c,...top,57*span,50*span,'145,223,255',flash*1.03);
        glow(c,...top,25,21,'249,255,255',flash*1.8);
        glow(c,...top,159,3.2,'174,225,255',flash*.85,-.537);
        glow(c,...top,122,2.6,'153,216,255',flash*.68,.537);
        glow(c,...top,2.1,139,'202,235,255',flash*1.17);
        glow(c,...top,6.6,128,'76,157,255',halo*.71);
        glow(c,...top,198,1.05,'158,212,255',flash*.38);
      }
      glow(c,682,315,71,250,'49,124,255',halo*.40);
      glow(c,545,280,76,151,'44,119,255',halo*.28,-.45);
      const echo=smooth(.04,.18,dt)*(1-smooth(.29,.92,dt));
      glow(c,681.7,155+425*smooth(.04,.89,dt),5.6,139,'161,231,255',echo*.49);
      glow(c,513,255+318*smooth(.07,.92,dt),4.5,118,'93,192,255',echo*.47);
      glow(c,347.5,343,37,32,'95,174,255',.31*bump(dt,.16,.108));
    }
    c.restore();
  }
  return {W,H,duration,peak,steady,draw,power};
}

window.createSaferUptimeEffect = makeUptime;
const canvas = document.querySelector('.service-card__uptime-canvas');
const card = canvas?.closest('.service-card');
const base = card?.querySelector('.service-card__uptime-base');
const stillCanvas = card?.querySelector('.service-card__uptime-still');
const hover = matchMedia('(hover: hover)');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
if (canvas && base && card && stillCanvas) {
  const ctx = canvas.getContext('2d');
  const stillCtx = stillCanvas.getContext('2d');
  let animation, frame = 0, started = 0, active = false;
  function still() { if (animation) animation.draw(stillCtx, animation.steady); }
  function stop() { active = false; cancelAnimationFrame(frame); frame = 0; card.classList.remove('is-uptime-active'); }
  function play() {
    if (!animation || !hover.matches || reducedMotion.matches || active) return;
    active = true; started = 0;
    animation.draw(ctx, animation.steady);
    card.classList.add('is-uptime-active');
    function tick(now) {
      if (!active) return;
      if (!started) started = now;
      // Shorten the dimming attempts while keeping ignition and its glow unchanged.
      const ignition = 2.24;
      const fasterDimming = .8;
      const cycle = animation.duration - ignition + fasterDimming;
      const elapsed = (.1 + (now - started) / 1000) % cycle;
      const time = elapsed < fasterDimming ? elapsed * 1.5 : ignition + elapsed - fasterDimming;
      animation.draw(ctx, time);
      frame = requestAnimationFrame(tick);
    }
    frame = requestAnimationFrame(tick);
  }
  base.decode().then(() => {
    canvas.width = stillCanvas.width = 776; canvas.height = stillCanvas.height = 600;
    animation = makeUptime(base);
    still(); base.style.visibility = 'hidden';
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
