'use strict';

async function createSaferAiCube({ glassOpacity = 1, minGlow = .045, pulseDepth = .82 } = {}) {
  const img = new Image();
  img.src = window.saferAiCubeSample;
  await img.decode();

  function createCanvas(w, h) {
    const element = document.createElement('canvas');
    element.width = w;
    element.height = h;
    return element;
  }

  const box={x:1545,y:165,w:400,h:580},period=6;
  const {x:ox,y:oy,w,h}=box;
  const clamp=x=>x>1?1:x<0?0:x;
  const smooth=x=>(x=clamp(x),x*x*(3-2*x));
  // Recover the two vanishing directions from the visible outer edges.
  const X=1744.7,Y=155.4,horizon=1260;
  const u=(309.4-Y)/(horizon-309.4),v=(309.6-Y)/(horizon-309.6);
  const project=(a,b,z)=>{
    const depth=1+u*a+v*b;
    return [X+(a*261.7*(1+u)-b*260.5*(1+v))/depth,horizon+(Y-horizon+z)/depth];
  };
  // Fixed envelope from the original assembled shape.
  const a=.236,b=.764,z=157,depth=296;
  const A=project(a,a,z),B=project(b,a,z),D=project(a,b,z),C=project(b,b,z);
  const E=project(a,a,z+depth),F=project(b,a,z+depth),G=project(b,b,z+depth),J=project(a,b,z+depth);
  const main=[D,A,B,F,G,J];
  const L=D[0],R=B[0];

  // Distances to the six planes of the projected silhouette. The light source
  // is the complete glass volume. Its falloff follows the planes of the cube.
  const sides=main.map(([x0,y0],i)=>{
    const [x1,y1]=main[(i+1)%main.length],len=Math.hypot(x1-x0,y1-y0);
    const nx=(y0-y1)/len,ny=(x1-x0)/len;
    return [nx,ny,-nx*x0-ny*y0];
  });
  // Borrow the optical finish of the large column through its two vanishing directions.
  // Read only the portion of the embedded artwork that contains the glass.
  const source=createCanvas(552,650),src=source.getContext('2d');
  src.drawImage(img,0,0,552,650);
  const surface=src.getImageData(0,0,552,650).data;
  const abs=Math.abs,exp=Math.exp,min=Math.min,max=Math.max;
  const soft=d=>exp(-abs(d));
  function planeY(x,p,q){return p[1]+(x-p[0])*(q[1]-p[1])/(q[0]-p[0])}
  const scale=1.5,width=w*scale,height=h*scale;
  const dim=createCanvas(width,height),light=createCanvas(width,height);
  const c0=dim.getContext('2d'),c1=light.getContext('2d');
  const tintL=[19,45,103],tintR=[41,76,151];
  const undersideL=[28,56,120],undersideR=[11,32,89],glints=[51,66,79],glaze=[5,7,10],
        sapphire=[45,99,196],ice=[100,127,146],rim=[32,57,79];
  const base=c0.createImageData(width,height),lit=c1.createImageData(width,height);
  const outsideB=project(1,0,0),outsideD=project(0,1,0);
  // Soft transmission through the outer wall, with a bright, continuous centre bevel.
  for(let px=0;px<width;px++){
    const x=ox+(px+.5)/scale,dx=abs(x-A[0]),right=x>A[0];
    const topY=planeY(x,A,right?B:D);
    const nearY=planeY(x,E,right?F:J);
    const capY=planeY(x,C,right?B:D);
    const bottomY=planeY(x,G,right?F:J);
    const faceWidth=right?R-A[0]:A[0]-L;
    const r=clamp(dx/faceWidth);
    const outer=right?outsideB:outsideD;
    const sampleX=X+r*(outer[0]-X);
    const sampleLip=planeY(sampleX,[1745,427],outer);
    const bevel=soft(dx/1.2),fresnel=soft((faceWidth-dx)/12);
    const innerFace=.7+.3*Math.sin(Math.PI*r);
    const opacityToRidge=.69+.31*smooth(dx/25);
    const leftIndex=clamp((sampleX-1470)/550)*550|0;
    const frac=sampleX-1470-leftIndex;
    for(let py=0;py<height;py++){
      const y=oy+(py+.5)/scale,at=4*(py*width+px);
      let d=Infinity;
      for(let j=0;j<6;j++){
        const s=sides[j];d=min(d,s[0]*x+s[1]*y+s[2]);
      }
      if(d< -62)continue;
      const inside=smooth((d+.65)/1.3);
      const vertical=clamp((y-capY)/(nearY-capY));
      const cap=1-smooth((y-capY+29)/64);
      const below=smooth((y-nearY+.60)/1.2);
      // Replace the mirrored crown with a quiet, continuous pane of sapphire.
      const pane=clamp((y-topY)/(nearY-topY));
      const body=smooth((y-topY+12)/129);
      const veil=.16+.84*smooth((y-topY+4)/118);
      const baseDepth=clamp((y-nearY)/max(.001,bottomY-nearY));
      const sampleY=sampleLip+24+pane*(675+51*r-sampleLip);
      const sy=sampleY-135,iy=sy|0,fy=sy-iy;
      const p=4*(iy*552+leftIndex);
      const sideRim=soft(d/.86);
      const bottomRim=soft((y-nearY)/1.1)*inside;
      const upper=1-smooth((y-topY-6)/270);
      const outside=max(0,-d);
      const opticalEdge=sideRim*(.38+.44*upper)*(.40+.60*body)+.57*bottomRim+.29*bevel*upper*inside;
      const boundary=smooth(min(x-ox,w+ox-x,y-oy,h+oy-y)/18);
      const localShade=(.66-.18*below-.08*vertical)*(.50+.5*body)*opacityToRidge;
      const alpha=clamp((inside*localShade+.2*opticalEdge)*boundary);
      const spill=(.40*soft(outside/13)+.18*soft(outside/28))*(1-inside)*(.32+.68*upper);
      const gain=inside*((right ? .82 : .77)*innerFace+.18*fresnel)*(.36+.64*body)*(1-.12*below);
      const scattering=soft(d/6)*(.25+.55*upper)+.15*bottomRim;
      const emit=clamp((gain+spill*(.30+.7*veil)+.37*scattering+.29*opticalEdge)*boundary)*(.95-.10*cap);
      for(let ch=0;ch<3;ch++){
        const k=p+ch;
        const raw=(1-fy)*((1-frac)*surface[k]+frac*surface[k+4])+fy*((1-frac)*surface[k+2208]+frac*surface[k+2212]);
        const underside=(right?undersideR:undersideL)[ch]*(1-.29*baseDepth);
        const tint=(right?tintR:tintL)[ch];
        const sample=(raw*(.50+.50*body)+tint*.50*(1-body))*(1-below)+underside*below;
        const coat=sample+opticalEdge*glints[ch]+(1-cap)*fresnel*(1-vertical)*glaze[ch];
        base.data[at+ch]=coat;
        lit.data[at+ch]=sapphire[ch]+sample*.23+opticalEdge*ice[ch]+scattering*rim[ch];
      }
      base.data[at+3]=255*alpha;
      // Let the pulse fade along both sloping bottom edges, keeping the glass itself visible.
      const baseFade = smooth((y - nearY + 100) / 120);
      lit.data[at+3]=255*emit*(1 - .86*baseFade);
    }
  }
  c0.putImageData(base,0,0);c1.putImageData(lit,0,0);
  // Two light paths meet at the back edge of the inner cube's base.
  const intro=2.7;
  const local=p=>[p[0]-ox,p[1]-oy];
  const [apex,west,east,rear,foot,sw,se,heel]=[A,D,B,C,E,J,F,G].map(local);
  const ease=(t,lo,hi)=>smooth((t-lo)/(hi-lo));
  const mix=(p,q,k)=>[p[0]+(q[0]-p[0])*k,p[1]+(q[1]-p[1])*k];
  const area=(ctx,pts)=>{
    ctx.beginPath();ctx.moveTo(...pts[0]);
    for(let i=1;i<pts.length;i++)ctx.lineTo(...pts[i]);ctx.closePath();
  };
  const path=(ctx,pts,paint,thickness,opacity)=>{
    if(opacity<.001)return;
    ctx.beginPath();ctx.moveTo(...pts[0]);
    for(let i=1;i<pts.length;i++)ctx.lineTo(...pts[i]);
    ctx.globalAlpha=clamp(opacity);ctx.strokeStyle=paint;ctx.lineWidth=thickness;ctx.stroke();
  };
  function trace(ctx,first,last,k,alpha){
    if(k<=0||alpha<=0)return;
    const end=mix(first,last,k);
    const rays=[first,end];
    path(ctx,rays,'#4f79d6',19,.054*alpha);
    path(ctx,rays,'#6d9aef',8,.108*alpha);
    path(ctx,rays,'#87b4ee',3.3,.17*alpha);
    path(ctx,rays,'#dbedff',1.22,.86*alpha);
  }
  function ignition(ctx,t){
    const show=ease(t,0,.28)*(1-ease(t,1.87,intro));
    if(!show)return;
    ctx.save();ctx.globalCompositeOperation='lighter';
    ctx.lineJoin='round';ctx.lineCap='butt';
    const lid=ease(t,0,.66),side=ease(t,.54,1.65),base=ease(t,1.52,2.01);
    for(const [a,b] of [[west,sw],[east,se]]){
      trace(ctx,apex,a,lid,.33*show);
      trace(ctx,a,rear,ease(t,.56,1.06),.085*show);
      trace(ctx,a,b,side,.64*show);
      trace(ctx,b,foot,base,.34*show);
      trace(ctx,b,heel,ease(t,1.55,2.11),.16*show);
    }
    trace(ctx,apex,foot,ease(t,.47,1.58),.18*show);
    ctx.restore();
  }
  const wipe=createCanvas(width,height),m=wipe.getContext('2d');
  // The light front has the same two vanishing directions as the glass.
  function planeGradient(ctx,l,r,radius,keys){
    const slope=(r[1]-l[1])/(r[0]-l[0]),dy=radius/(1+slope*slope);
    const gr=ctx.createLinearGradient(l[0]+slope*dy,l[1]-dy,l[0]-slope*dy,l[1]+dy);
    for(const [pos,col] of keys)gr.addColorStop(pos,col);
    return gr;
  }
  function reveal(ctx,t){
    const pos=-.43+2.35*ease(t,.22,2.32);
    if(pos>1.82)return;
    const p=mix(apex,foot,pos);
    m.setTransform(scale,0,0,scale,0,0);
    m.clearRect(0,0,w,h);
    for(const [outer,end,x0,x1] of [[west,sw,0,apex[0]],[east,se,apex[0],w]]){
      const q=mix(outer,end,pos);
      m.fillStyle=planeGradient(m,p,q,84,[[0,'#fff'],[.2,'#fffffff2'],[.51,'#ffffff8c'],[.84,'#ffffff0d'],[1,'#ffffff00']]);
      m.fillRect(x0,0,x1-x0+.4,h);
    }
    ctx.save();ctx.globalCompositeOperation='destination-in';ctx.globalAlpha=1;
    ctx.drawImage(wipe,0,0,w,h);ctx.restore();
  }
  function transmission(ctx,phase,amp){
    if(amp<.0001)return;
    ctx.save();
    ctx.globalCompositeOperation='lighter';
    const p=mix(apex,foot,phase);
    for(const [outer,end] of [[west,sw],[east,se]]){
      const q=mix(outer,end,phase);
      ctx.save();
      const plane=[apex,outer,end,foot];
      area(ctx,plane);ctx.clip();
      ctx.fillStyle=planeGradient(ctx,p,q,133,[
        [0,'#2548ae00'],[.18,'#477add28'],[.39,'#6d9aef7c'],[.52,'#c9deffa2'],
        [.64,'#81acff74'],[.81,'#4f79d630'],[1,'#2548ae00']
      ]);
      ctx.globalAlpha=amp;ctx.fillRect(0,0,w,h);ctx.restore();
    }
    ctx.restore();
  }
  // Reuse a single soft point of light for the whole field.
  const spark = createCanvas(32, 32);
  const brush = spark.getContext('2d');
  const halo = brush.createRadialGradient(16, 16, 0, 16, 16, 16);
  halo.addColorStop(0, '#f4fbff');
  halo.addColorStop(.13, '#dbefffed');
  halo.addColorStop(.21, '#91ceff82');
  halo.addColorStop(.46, '#609eff2b');
  halo.addColorStop(1, '#4f79d600');
  brush.fillStyle = halo;
  brush.fillRect(0, 0, 32, 32);

  const orbitPeriod = period * 6;
  const tau = 2 * Math.PI;
  let seed = 41;
  const random = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const particles = Array.from({length: 84}, () => ({
    angle: tau * random(),
    radius: .46 * Math.sqrt(random()),
    height: .1 + .8 * random(),
    phase: tau * random(),
    size: 4 + 8 * random() ** 3,
    speed: random() < .25 ? 2 : 1
  }));
  function drawParticles(ctx, t) {
    const fade = ease(t, 1.3, intro);
    if (!fade) return;
    const time = tau * (t - intro) / orbitPeriod;
    ctx.save();
    area(ctx, [apex, east, se, heel, sw, west]);
    ctx.clip();
    for (const point of particles) {
      // Orbit in the same 3D space as the cube, behind both layers of glass.
      const angle = point.angle + time * point.speed;
      const dx = point.radius * Math.cos(angle);
      const dy = point.radius * Math.sin(angle);
      const level = point.height + .06 * Math.sin(point.phase + 3 * time);
      const [x, y] = project(a + (b-a) * (.5 + dx), a + (b-a) * (.5 + dy), z + depth * level);
      const proximity = .78 - .33 * (dx + dy);
      const r = point.size * proximity;
      const shimmer = .74 + .26 * Math.sin(point.phase + (4 + point.speed) * time);
      ctx.globalAlpha = fade * shimmer * proximity * (1 - .6 * ease(level, .74, .96));
      ctx.drawImage(spark, x - ox - r, y - oy - r, 2 * r, 2 * r);
    }
    ctx.restore();
  }
  // The outer column stays in the artwork's coordinate system as the cube rises and falls.
  const columnLip = [1745.5, 428];
  const lip = local(columnLip);
  const ridge = [lip, [lip[0], 741 - oy]];
  const crown = [local(outsideD), local([X, Y]), local(outsideB), lip];
  function frontGlass(ctx) {
    ctx.save();
    // Let the original top face and its V-shaped rim show through the cube's light.
    ctx.globalCompositeOperation = 'destination-out';
    ctx.globalAlpha = .8;
    area(ctx, crown);
    ctx.fill();

    ctx.globalCompositeOperation = 'source-over';
    const reflection = ctx.createLinearGradient(...ridge[0], ...ridge[1]);
    reflection.addColorStop(0, '#f5fbff');
    reflection.addColorStop(.28, '#dbefffca');
    reflection.addColorStop(.66, '#afd6ff83');
    reflection.addColorStop(.86, '#94bfff4a');
    reflection.addColorStop(1, '#94bfff00');
    path(ctx, ridge, reflection, 22, .05);
    path(ctx, ridge, reflection, 8, .12);
    path(ctx, ridge, reflection, 2.2, .85);
    ctx.restore();
  }
  function draw(ctx,t,float=true){
    const passed=t-intro;
    const turn=(Math.max(0,passed)%period)/period;
    const theta=2*Math.PI*turn;
    const pulse=.5-.5*Math.cos(theta+.42);
    ctx.save();ctx.clearRect(0,0,w,h);
    // Rise from rest, leaving clearance above the column base even at the lowest point.
    const lift = float ? 40 - 20 * Math.cos(theta) : 28;
    ctx.translate(0, -lift);
    ctx.globalAlpha = glassOpacity;
    ctx.drawImage(dim,0,0,w,h);
    ctx.globalCompositeOperation='lighter';
    const activation=ease(t,.42,1.88)*(1-ease(t,1.88,intro));
    ctx.globalAlpha = minGlow + pulseDepth * pulse + .46 * activation;
    ctx.drawImage(light,0,0,w,h);
    if(passed<0){
      reveal(ctx,t);
      ignition(ctx,t);
      transmission(ctx,-.4+1.9*ease(t,.22,2.32),.34*ease(t,.5,1.1)*(1-ease(t,1.55,2.2)));
    } else {
      transmission(ctx,1.31-1.62*turn,.28*Math.sin(Math.PI*turn)**2);
    }
    drawParticles(ctx, t);
    ctx.restore();
    frontGlass(ctx);
  }
  return {draw,period,intro,orbitPeriod,box,columnLip};
}
