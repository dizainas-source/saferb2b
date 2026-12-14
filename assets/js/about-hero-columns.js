
(()=>{
"use strict";
function glassLights({cueLength=1.40, cueOpacity=1, strokeScale=1}={}) {
  const width=2048, height=1152;
  const clamp=x=>Math.max(0,Math.min(1,x));
  const ease=x=>{x=clamp(x);return x*x*(3-2*x)};
  const mix=(a,b,t)=>a+(b-a)*t;
  const distance=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
  // Coordinates follow only the visible glass. Neither of the two dark
  // foreground walls belongs to an interactive surface.
  const west=[[1126,370.1],[989,451.8],[1262.1,417.3],[1126,483.4],
              [1126,665.2],[988.9,704.65],[1214.2,639.3],[1262.1,490.8],
              [1214.2,510.8],[1117.2,487.2]];
  const middle=[[1473.9,166.5],[1298.6,271.05],[1649.6,271.05],[1473.9,349.4],
                [1473.9,564.7],[1298.6,614.9],[1649.6,614.9]];
  const east=west.map(([x,y])=>[2948-x,y]);
  const surfaces=[west,middle,east].map((points,id)=>{
    const main=id===1;
    const poly=(...ids)=>ids.map(i=>points[i]);
    const loop=main?poly(0,2,6,4,5,1):poly(0,2,7,8,6,4,5,1);
    const top=main?poly(0,2,3,1):poly(0,2,3,9,1);
    const edge=(u,v,k=1)=>{
      const a=points[u],b=points[v],len=distance(a,b);
      const dx=(b[0]-a[0])/len,dy=(b[1]-a[1])/len;
      return {a,b,u,v,k,len,dx,dy,
        near(x,y){
          const l=clamp(((x-a[0])*dx+(y-a[1])*dy)/len)*len;
          const px=a[0]+l*dx,py=a[1]+l*dy;
          return {l,px,py,d:Math.hypot(px-x,py-y)};
        }};
    };
    const edges=[edge(0,1),edge(0,2),edge(1,5),edge(2,main?6:7),edge(0,3,.78),
                 edge(3,4,1.08),edge(1,main?3:9,.59),edge(3,2,.61),edge(5,4,.72),edge(4,6,.72)];
    if(!main)edges.push(edge(9,3,.62));
    // Shortest paths on the edge network keep the entry highlight on the glass.
    const paths=points.map((_,i)=>points.map((_,j)=>i===j?0:Infinity));
    for(const e of edges)paths[e.u][e.v]=paths[e.v][e.u]=e.len;
    for(let k=0;k<points.length;k++)for(let i=0;i<points.length;i++)for(let j=0;j<points.length;j++)
      paths[i][j]=Math.min(paths[i][j],paths[i][k]+paths[k][j]);
    return {points,loop,top,id,edges,paths,main,
      center:main?[1474,402]:[points[0][0],538],
      scale:main?1:.84, source:null, intensity:0, since:-100, at:[0,0], target:[0,0]};
  });
  const pointIn=(pts,x,y)=>{
    let hit=false;
    for(let i=0,j=pts.length-1;i<pts.length;j=i++){
      const [a,b]=pts[i],[c,d]=pts[j];
      if((b>y)!==(d>y)&&x<(c-a)*(y-b)/(d-b)+a)hit=!hit;
    }
    return hit;
  };
  function hit(x,y,tolerance=2.5){
    for(const s of surfaces)if(pointIn(s.loop,x,y))return s.id;
    for(const s of surfaces)if(s.edges.some(e=>e.near(x,y).d<tolerance))return s.id;
    return -1;
  }
  let active=-1,previous=null;
  function select(index,x,y,now) {
    const s=surfaces[index];
    if(s){
      if(!Number.isFinite(x)||!Number.isFinite(y))[x,y]=s.center;
      if(index!==active){
        s.since=now;
        s.at=[x,y];
        const e=s.edges.reduce((a,b)=>a.near(x,y).d<=b.near(x,y).d?a:b);
        const foot=e.near(x,y);
        const dist=s.points.map((_,j)=>Math.min(s.paths[e.u][j]+foot.l,s.paths[e.v][j]+e.len-foot.l));
        s.source={e,l:foot.l,dist};
        s.startIntensity=s.intensity;
        s.startXY=[x,y];
      }
      s.target=[x,y];
    }
    active=index;
  }
  function draw(c,now,reduced=false){
    c.clearRect(0,0,width,height);
    const dt=previous===null?1/60:Math.max(0,Math.min(.09,now-previous));previous=now;
    let more=false;
    c.save();c.globalCompositeOperation='lighter';
    function glow(x,y,rx,ry,p,color='66,148,255',angle=0){
      if(p<.002)return;
      c.save();c.translate(x,y);c.rotate(angle);c.scale(rx,ry);
      const g=c.createRadialGradient(0,0,0,0,0,1);
      const alpha=Math.min(1,p);
      for(const [t,f] of [[0,1],[.12,.92],[.32,.56],[.61,.145],[.83,.028],[1,0]])
        g.addColorStop(t,'rgba('+color+','+alpha*f+')');
      c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore();
    }
    function clip(pts){c.beginPath();c.moveTo(...pts[0]);for(let i=1;i<pts.length;i++)c.lineTo(...pts[i]);c.closePath();c.clip()}
    for(const s of surfaces){
      const on=s.id===active,age=Math.max(0,now-s.since);
      if(!on&&s.intensity===0)continue;
      s.intensity=reduced?(on?1:0):mix(s.intensity,on?1:0,1-Math.exp(-dt/(on?.068:.135)));
      if(s.intensity<.002&&!on){s.intensity=0;continue}
      if(s.intensity>.999&&on)s.intensity=1;
      for(let i=0;i<2;i++)s.at[i]=mix(s.at[i],s.target[i],reduced?1:1-Math.exp(-dt/.058));
      const [x,y]=s.at, A=s.intensity,S=s.scale;
      if(!reduced&&(!on||age<1.04||distance(s.at,s.target)>.15))more=true;
      const travel=reduced?1e6:age*1150*S;
      const reveal=d=>reduced?1:mix(s.startIntensity,1,ease((travel+84*S-d)/(160*S)));
      const moving=!reduced&&age<1;
      const q=s.source;
      const where=s.edges.map(e=>e.near(x,y));
      const closest=Math.min(...where.map(p=>p.d));
      const activation=e=>e===q.e?0:Math.min(q.dist[e.u],q.dist[e.v]);
      const fill=A*(reduced?1:.24+.76*ease(age/.42));
      const [sx,sy]=s.center;
      // Reflected light is clipped to the selected faces, including the occlusion.
      c.save();clip(s.loop);
      glow(sx,sy,253*S,344*S,.11*fill,'36,113,255');
      glow(x,y,164*S,184*S,.18*fill,'67,163,255');
      glow(x,y,34*S,194*S,.057*fill,'137,215,255');
      for(const e of s.edges.slice(2,6)){
        const bottom=e.b[1],top=e.a[1];
        glow(e.a[0],(top+bottom)/2,52*S,(bottom-top)*.98,.20*fill*reveal(activation(e)),'70,158,255');
      }
      c.save();clip(s.top);
      glow(s.points[0][0],s.points[0][1]+58*S,215*S,166*S,.29*fill*reveal(q.dist[0]),'112,190,255');
      c.restore();c.restore();
      // Multi-scale refraction and a fine bright core along each real edge.
      for(let i=0;i<s.edges.length;i++){
        const e=s.edges[i],n=where[i],p=A*e.k,l=e.len;
        const dist=t=>e===q.e?Math.abs(t-q.l):Math.min(q.dist[e.u]+t,q.dist[e.v]+l-t);
        const local=Math.exp(-Math.max(0,n.d-closest)/(36*S));
        const follow=local*reveal(dist(n.l))*p;
        if(!reduced&&travel+85*S<activation(e)&&s.startIntensity<.002)continue;
        c.save();c.transform(e.dx,e.dy,-e.dy,e.dx,...e.a);
        c.beginPath();c.rect(-1,-78,l+2,156);c.clip();
        const divisions=Math.max(5,Math.round(l/(11*S)));
        function band(w,alpha,rgb){
          const g=c.createLinearGradient(0,0,l,0);
          for(let j=0;j<=divisions;j++){
            const t=j/divisions;
            const a=p*alpha*reveal(dist(t*l));
            g.addColorStop(t,'rgba('+rgb+','+Math.min(1,a)+')');
          }
          c.fillStyle=g;c.fillRect(-.28,-w*S/2,l+.56,w*S);
        }
        // A soft spill without a rectangular line endpoint.
        const count=Math.ceil(l/(38*S));
        for(let j=0;j<count;j++){
          const a=(j+.5)*l/count;
          const r=p*reveal(dist(a));
          glow(a,0,80*S,44*S,.131*r,'44,120,255');
          glow(a,0,58*S,14*S,.236*r,'81,172,255');
        }
        band(6,.175,'88,164,255');
        band(2.5,.57,'125,205,255');
        band(1.18,.86,'211,246,255');
        glow(n.l,0,144*S,39*S,.43*follow,'69,161,255');
        glow(n.l,0,83*S,10*S,.72*follow,'137,213,255');
        glow(n.l,0,44*S,2.4*S,.87*follow,'237,253,255');
        if(moving){
          const flashes=e===q.e?[q.l+travel,q.l-travel]:[travel-q.dist[e.u],l-(travel-q.dist[e.v])];
          for(let j=0;j<2;j++){
            const a=flashes[j];
            if(a<0||a>l||Math.abs(dist(a)-travel)>2)continue;
            const power=p*(1-ease((age-.54)/.38));
            glow(a,0,58*S,17*S,.54*power,'102,192,255');
            glow(a,0,26*S,3.8*S,.9*power,'201,239,255');
          }
        }
        c.restore();
      }
    }
    c.restore();return more;
  }
  // One short invitation while the columns are visible. This does not select
  // a column, move focus, or change the timing of the interactive effect.
  const cue={delay:.65,spacing:.96,length:cueLength};
  const cueEnd=cue.delay+cue.spacing*2+cue.length;
  function hint(c,seconds,opacity=1){
    if(seconds<=cue.delay||seconds>=cueEnd||opacity<=0)return;
    const rgba=(rgb,a)=>'rgba('+rgb+','+Math.min(1,a)+')';
    for(const s of surfaces){
      const t=(seconds-cue.delay-s.id*cue.spacing)/cue.length;
      if(t<=0||t>=1)continue;
      const S=s.scale*strokeScale, top=s.points[0][1],cx=s.points[0][0];
      const half=Math.abs(s.points[1][0]-cx),bottom=s.points[4][1];
      const front=s.points[3][1];
      const progress=t*.65+.35*ease(t);
      const envelope=cueOpacity*opacity*ease(t/.32)*ease((1-t)/.37);
      const x=cx+half*mix(-1.62,1.66,progress);
      const slope=.19;
      const along=(px,py)=>px-x+slope*(py-front);
      c.save();
      c.globalCompositeOperation='lighter';
      c.beginPath();c.moveTo(...s.loop[0]);
      for(let j=1;j<s.loop.length;j++)c.lineTo(...s.loop[j]);
      c.closePath();c.clip();
      // A faint glass reflection accompanies the moving edge highlights.
      const offset=half*1.10/(1+slope*slope);
      const field=c.createLinearGradient(x-offset,front-offset*slope,x+offset,front+offset*slope);
      for(const [u,a] of [[0,0],[.22,.056],[.39,.118],[.5,.161],[.62,.105],[.83,.027],[1,0]])
        field.addColorStop(u,rgba('72,150,252',1.22*a*envelope));
      c.fillStyle=field;c.fillRect(cx-half-3,top-3,half*2+6,bottom-top+60);
      for(let i=0;i<s.edges.length;i++){
        const e=s.edges[i],l=e.len;
        if(l<12)continue;
        const isCap=i===6||i===7,outer=i<4;
        const power=envelope*(isCap?1:i<2?.73:i<4?.70:i<6?.69:.36);
        const extent=half*(isCap?.81:1.04);
        const start=along(...e.a),step=along(...e.b)-start;
        c.save();c.transform(e.dx,e.dy,-e.dy,e.dx,...e.a);
        function ribbon(w,alpha,col){
          const grad=c.createLinearGradient(0,0,l,0);
          const parts=Math.max(8,Math.ceil(l/10));
          for(let k=0;k<=parts;k++){
            const u=k/parts,rel=(start+step*u)/extent;
            const falloff=1-ease(Math.abs(rel));
            const weight=.14+.86*falloff;
            const end=.45+.55*ease(Math.min(u,1-u)*7);
            grad.addColorStop(u,rgba(col,power*alpha*weight*end));
          }
          c.fillStyle=grad;c.fillRect(0,-w*S/2,l,w*S);
        }
        // Every stroke follows the existing edge and ends on the glass.
        // Sample a smooth glow across the stroke, with no bright point at its ends.
        for(let band=12;band>=1;band--){
          const spread=Math.pow(band/12,1.52);
          const power=.040*(1-spread*.95);
          ribbon((outer?42:31)*spread+3,power,'87,167,255');
        }
        ribbon(outer?5:3.3,.33,'141,207,255');
        ribbon(outer?2.9:1.65,.91,'211,240,255');
        c.restore();
      }
      c.restore();
    }
  }
  return {hit,select,draw,hint,cueEnd,regions:surfaces.map(s=>s.loop)};
}
function mount(root){
  if(root.hasAttribute('data-lit-ready'))return;
  root.setAttribute('data-lit-ready','');
  const sim=glassLights();
  const layer=document.createElement('canvas');
  layer.setAttribute('aria-hidden','true');
  layer.style.cssText='position:absolute;left:43.75%;top:0;width:56.25%;height:75%;pointer-events:none;mix-blend-mode:screen;display:block';
  const ctx=layer.getContext('2d',{alpha:true});
  if(!ctx)return;
  root.appendChild(layer);
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  const buttons=sim.regions.map((coords,i)=>{
    const b=document.createElement('button');
    b.type='button';
    b.setAttribute('aria-label',['Kairioji kolona','Centrinė kolona','Dešinioji kolona'][i]);
    b.setAttribute('aria-pressed','false');
    const xs=coords.map(p=>p[0]),ys=coords.map(p=>p[1]),a=Math.min(...xs),t=Math.min(...ys);
    const w=Math.max(...xs)-a,h=Math.max(...ys)-t;
    const poly=coords.map(([x,y])=>((x-a)/w*100)+'% '+((y-t)/h*100)+'%').join(',');
    b.style.cssText='appearance:none;display:block;position:absolute;left:'+a/2048*100+'%;top:'+t/1152*100+'%;width:'+w/2048*100+'%;height:'+h/1152*100+'%;border:0;background:transparent;outline:0;box-shadow:none;padding:0;margin:0;cursor:pointer;clip-path:polygon('+poly+');touch-action:manipulation;-webkit-tap-highlight-color:transparent';
    root.appendChild(b);
    return b;
  });
  let current=-1,frame=0,visible=!("IntersectionObserver" in window),keyboard=false,touch=null,device='mouse';
  const time=()=>performance.now()/1000;
  let inView=!("IntersectionObserver" in window),ready=false,played=0,stamp=null,finished=false;
  let cancelAt=null;
  function paint(){
    frame=0;
    if(!visible||document.hidden)return;
    const now=time();
    let running=sim.draw(ctx,now,reduce.matches);
    if(reduce.matches)finished=true;
    if(ready&&!finished&&(inView||cancelAt!==null)){
      if(cancelAt===null){
        if(stamp!==null)played+=Math.max(0,Math.min(.10,now-stamp));
        stamp=now;
        if(played>=sim.cueEnd)finished=true;
        else sim.hint(ctx,played);
      }else{
        const fade=Math.max(0,1-(now-cancelAt)/.155);
        if(fade>0)sim.hint(ctx,played,fade*fade);
        else finished=true;
      }
      running=running||!finished;
    }
    if(running)schedule();
  }
  function schedule(){if(!frame&&visible&&!document.hidden)frame=requestAnimationFrame(paint)}
  function show(index,x,y){
    const now=time();
    if(index>=0&&!finished&&cancelAt===null)cancelAt=now;
    sim.select(index,x,y,now);
    if(current!==index){
      current=index;
      buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===index)));
    }
    schedule();
  }
  function map(e){
    const r=root.getBoundingClientRect();
    const x=(e.clientX-r.left)*2048/r.width,y=(e.clientY-r.top)*1152/r.height;
    const tol=e.pointerType==='touch'?Math.min(11,2.1*2048/r.width):2.25;
    return [sim.hit(x,y,tol),x,y];
  }
  function fit(){
    const r=root.getBoundingClientRect();
    const s=Math.min(2,Math.max(.5,r.width*Math.max(1.15,window.devicePixelRatio||1)/2048));
    const h=Math.round(288*s)*3,w=h*4/3;
    if(layer.width!==w||layer.height!==h){
      layer.width=w;layer.height=h;
      const scale=w/1152;
      ctx.setTransform(scale,0,0,scale,-896*scale,0);
      schedule();
    }
  }
  function mouse(e){
    if(e.pointerType==='touch'||!e.isPrimary)return;
    keyboard=false;device=e.pointerType;
    const pos=map(e);
    if(pos[0]!==-1||current!==-1)show(...pos);
  }
  root.addEventListener('pointermove',mouse);
  root.addEventListener('pointerleave',e=>{
    if(e.pointerType!=='touch'&&!keyboard&&current>=0)show(-1);
  });
  root.addEventListener('pointerdown',e=>{
    if(!e.isPrimary)return;
    keyboard=false;device=e.pointerType;
    if(e.pointerType==='touch')touch=[e.clientX,e.clientY,e.pointerId];
    else mouse(e);
  });
  root.addEventListener('pointerup',e=>{
    if(!touch||e.pointerType!=='touch'||e.pointerId!==touch[2])return;
    if(Math.hypot(e.clientX-touch[0],e.clientY-touch[1])<12){
      const pos=map(e);
      if(pos[0]===current)show(-1);else show(...pos);
    }
    touch=null;
  });
  root.addEventListener('pointercancel',()=>{touch=null});
  document.addEventListener('pointerdown',e=>{
    if(!root.contains(e.target)&&current>=0)show(-1);
  },{passive:true});
  document.addEventListener('keydown',e=>{
    if(e.key==='Tab')keyboard=true;
    if(e.key==='Escape'&&current>=0)show(-1);
  });
  buttons.forEach((b,i)=>{
    b.addEventListener('focus',()=>{if(keyboard||device!=='touch'&&b.matches(':focus-visible')){keyboard=true;show(i)}});
    b.addEventListener('blur',()=>{if(keyboard&&current===i)show(-1)});
    b.addEventListener('click',e=>{if(e.detail===0)show(current===i?-1:i)});
  });
  window.addEventListener('blur',()=>{if(current>=0)show(-1)});
  document.addEventListener('visibilitychange',()=>{stamp=null;schedule()});
  if(reduce.addEventListener)reduce.addEventListener('change',schedule);
  if('IntersectionObserver' in window)new IntersectionObserver(([e])=>{
    stamp=null;visible=e.isIntersecting;
    if(!visible&&current>=0)show(-1);
    if(visible)schedule();
  }).observe(root);
  if('ResizeObserver' in window)new ResizeObserver(fit).observe(root);
  window.addEventListener('resize',fit,{passive:true});
  if('IntersectionObserver' in window)new IntersectionObserver(([e])=>{
    stamp=null;inView=e.isIntersecting&&e.intersectionRatio>=.45;
    if(!finished)schedule();
  },{threshold:[0,.45]}).observe(buttons[1]);
  const img=root.querySelector('img');
  function start(){ready=true;stamp=null;schedule()}
  if(img&&!img.complete)img.addEventListener('load',start,{once:true});
  else start();
  fit();
}
document.querySelectorAll('[data-safer-columns]').forEach(mount);

// The home artwork uses the same glass geometry at a different scale and offset.
function mountHomeCue() {
  const visual = document.querySelector('.story__visual');
  const hero = document.querySelector('.story__hero .hero');
  const canvas = visual?.querySelector('.story__glow');
  const image = visual?.querySelector('img');
  if (!visual || !hero || !canvas || !image) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const sim = glassLights({ cueLength: 1.68, cueOpacity: .65, strokeScale: .62 });
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let visible = !('IntersectionObserver' in window), ready = image.complete;
  let elapsed = 0, last = null, frame = 0, finished = false;
  function schedule() {
    if (!frame && visible && ready && !finished && !reduced.matches && !document.hidden) frame = requestAnimationFrame(paint);
  }
  function fit() {
    const width = Math.max(1, Math.round(image.getBoundingClientRect().width * Math.min(devicePixelRatio || 1, 1.5)));
    const height = Math.round(width * 2364 / 2480);
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
      schedule();
    }
  }
  function paint(now) {
    frame = 0;
    if (!visible || !ready || reduced.matches || document.hidden) { last = null; return; }
    if (last !== null) elapsed += Math.min(.1, (now - last) / 1000);
    last = now;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    if (elapsed >= sim.cueEnd) { finished = true; return; }
    const sx = canvas.width / 2480, sy = canvas.height / 2364;
    // Map the shared glass edges to the 2480 × 2364 homepage PNG.
    // The outer pillars span x=605…1923 and the central tip is at (1264, 678).
    ctx.setTransform(sx * 1.359, 0, 0, sy * 1.36, sx * -739.4, sy * 452);
    sim.hint(ctx, elapsed);
    schedule();
  }
  if ('IntersectionObserver' in window) new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    last = null;
    if (visible) schedule();
    else { ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, canvas.width, canvas.height); }
  }, { threshold: 0 }).observe(hero);
  if ('ResizeObserver' in window) new ResizeObserver(fit).observe(image);
  if (!ready) image.addEventListener('load', () => { ready = true; fit(); schedule(); }, { once: true });
  document.addEventListener('visibilitychange', () => { last = null; schedule(); });
  reduced.addEventListener('change', () => {
    if (reduced.matches) { finished = true; ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, canvas.width, canvas.height); }
    else schedule();
  });
  fit();
  schedule();
}
mountHomeCue();

})();
