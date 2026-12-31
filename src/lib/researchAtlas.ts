// Canvas and links share one orbital clock. Only the links stop on approach.
export function drawAtlas(map: HTMLElement) {
  const canvas = map.querySelector('canvas')!;
  const ctx = canvas.getContext('2d')!;
  if (!ctx) return;
  const nodes = [...map.querySelectorAll<HTMLAnchorElement>('.node')].map(el => ({
    el, label: el.querySelector('span')!, halfWidth: 0, left: 0, top: 0, x: 0, y: 0
  }));
  const control = map.querySelector<HTMLButtonElement>('.motion')!;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const {sin, cos, PI, min, max, exp} = Math;
  const tau = PI * 2;
  const period = 2.65;
  const orbitSeconds = 92;
  const bell = (x: number, width: number) => exp(-((x / width) ** 2));
  let seed = 23;
  const rand = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const stars = Array.from({length: 360}, () => [rand(), rand(), rand(), rand()]);
  const dust = Array.from({length: 2200}, () => [rand()*tau, rand(), rand(), rand()]);
  const echoes = Array.from({length: 120}, () => [rand()*tau, rand(), rand()]);
  let w=0, h=0, cx=0, cy=0, r=0, rx=0, ry=0;
  let time=.65, orbit=0, frame=0, last=0;
  let hover=-1, focus=-1, nearby=false, visible=false, paused=reduce.matches;
  let bg='', dark=false;

  function schedule() {
    if (!frame && visible && !document.hidden) frame=requestAnimationFrame(draw);
  }
  function resume() {
    last=0;
    schedule();
  }
  function resize() {
    const d=min(devicePixelRatio || 1, 2);
    w=map.clientWidth; h=map.clientHeight;
    cx=.5*w; cy=.47*h;
    rx=w*(w<520 ? .38 : .36); ry=.35*h;
    r=min(w*.163, h*.165);
    canvas.width=Math.round(w*d); canvas.height=Math.round(h*d);
    ctx.setTransform(d,0,0,d,0,0);
    for (const n of nodes) {
      n.halfWidth=n.label.offsetWidth/2;
      n.left=n.el.offsetLeft;
      n.top=n.el.offsetTop;
    }
    resume();
  }
  function theme() {
    bg=getComputedStyle(map).getPropertyValue('--bg').trim();
    dark=document.documentElement.dataset.theme==='dark';
    schedule();
  }
  function setPaused(value: boolean) {
    paused=value;
    control.hidden=false;
    control.toggleAttribute('data-paused', paused);
    control.ariaLabel=control.title=(paused ? control.dataset.play : control.dataset.pause)!;
    resume();
  }
  function dot(x:number,y:number,size:number,color:string,alpha:number) {
    ctx.globalAlpha=alpha; ctx.fillStyle=color;
    ctx.beginPath(); ctx.arc(x,y,size,0,tau); ctx.fill();
  }
  function glow(x:number,y:number,radius:number,color:string,alpha:number) {
    const g=ctx.createRadialGradient(x,y,0,x,y,radius);
    g.addColorStop(0,color); g.addColorStop(1,color+'00');
    ctx.globalAlpha=alpha; ctx.fillStyle=g;
    ctx.fillRect(x-radius,y-radius,2*radius,2*radius);
  }
  function ellipse(a:number,b:number,tilt:number,color:string,alpha:number,width=1) {
    ctx.strokeStyle=color; ctx.globalAlpha=alpha; ctx.lineWidth=width;
    ctx.beginPath(); ctx.ellipse(cx,cy,a,b,tilt,0,tau); ctx.stroke();
  }
  function draw(now:number) {
    frame=0;
    if (!visible || document.hidden || !w || !h) return;
    if (!paused && last && now-last<1000/48) {schedule();return;}
    const dt=paused || !last ? 0 : min(.08,(now-last)/1000);
    last=now;
    time+=dt;
    const hot=focus>=0 ? focus : hover;
    if (hot<0 && !nearby) orbit+=dt*tau/orbitSeconds;
    const phase=time%period;
    // A short contraction, a strong first beat, then a softer rebound.
    const beat=bell(phase-.38,.14)+.46*bell(phase-.75,.13);
    const radius=r*(1-.058*bell(phase-.14,.1)+.103*beat+.016*sin(tau*phase/period));
    const blue=dark?'#70adff':'#205acf', cyan=dark?'#4ee2ec':'#009ebc';
    const amber=dark?'#ffbf70':'#f58132', violet=dark?'#b9a0ff':'#7758da';
    const colors=[cyan,blue,violet,amber];
    const color=colors[Math.floor(time/period)%colors.length];
    const age=(phase-.32)/1.7;
    const arrival=bell(age-1,.102)+.35*bell(age-1.19,.08);
    ctx.clearRect(0,0,w,h);
    glow(cx,cy,2.34*r,blue,dark?.17:.066);
    for (const [x,y,s,k] of stars) {
      const edge=min(1,x*9,(1-x)*9,y*9,(1-y)*9);
      dot(x*w,y*h,.3+s**5*1.35,k>.92?amber:blue,edge*(.19+.14*sin(time+k*31)+.18*s));
    }

    // The signal expands from a round source to the elliptical orbit.
    for (const delay of [0,.2]) {
      const u=age-delay;
      if (u<=0 || u>=1.16) continue;
      const a=r+(rx-r)*u, b=r+(ry-r)*u;
      const strength=min(1,u*6,(1.16-u)*4)*(delay?.52:1);
      ctx.save();
      ctx.translate(cx,cy); ctx.scale(a,b);
      const g=ctx.createRadialGradient(0,0,.79,0,0,1.05);
      g.addColorStop(0,color+'00'); g.addColorStop(.76,color); g.addColorStop(1,color+'00');
      ctx.globalAlpha=.13*strength; ctx.fillStyle=g;
      ctx.fillRect(-1.05,-1.05,2.1,2.1);
      ctx.restore();
      ellipse(a,b,0,color,.51*strength,1.25);
      ellipse(a*.974,b*.974,0,color,.25*strength,.65);
      for (const [angle,k,s] of echoes) {
        const extent=1-.073*k*k;
        dot(cx+a*extent*cos(angle),cy+b*extent*sin(angle),.4+s,color,.75*strength*s);
      }
    }
    ellipse(rx,ry,0,blue,.25,.9);
    ctx.setLineDash([1.5,6]);
    ellipse(rx*1.055,ry*1.055,0,blue,.31,.8);
    ctx.setLineDash([]);
    for (const sign of [-1,1]) {
      const tilt=sign*.32, a=rx*.96, b=ry*.77;
      ellipse(a,b,tilt,blue,.13,.8);
      const angle=sign*time*.095+sign*2.5;
      const x=cx+a*cos(angle)*cos(tilt)-b*sin(angle)*sin(tilt);
      const y=cy+a*cos(angle)*sin(tilt)+b*sin(angle)*cos(tilt);
      dot(x,y,2,sign>0?amber:cyan,.85);
    }
    nodes.forEach((node,i)=>{
      const angle=orbit-PI/2+tau*i/nodes.length;
      const dx=rx*cos(angle), dy=ry*sin(angle);
      const x=node.x=cx+dx, y=node.y=cy+dy;
      const active=i===hot;
      const tone=active?amber:color;
      // Transform the actual anchors to keep pointer, touch and keyboard targets aligned.
      node.el.style.transform='translate(-50%,-50%) translate('+(x-node.left)+'px,'+(y-node.top)+'px)';
      const inset=node.halfWidth-(w<520 ? 8 : 0);
      node.label.style.transform='translateX('+(max(inset,min(w-inset,x))-x)+'px)';
      const kx=cx+dx*.55-dy*.14, ky=cy+dy*.55+dx*.14;
      ctx.globalAlpha=active?.8:.26; ctx.lineWidth=active?1.6:.9; ctx.strokeStyle=active?tone:blue;
      ctx.beginPath(); ctx.moveTo(cx,cy); ctx.quadraticCurveTo(kx,ky,x,y); ctx.stroke();
      if (age>0 && age<1.1) {
        const start=r/Math.hypot(dx,dy);
        for (let j=0;j<18;j++) {
          const u=start+(1-start)*(age-j*.009);
          if (u>1) continue;
          const px=cx*(1-u)**2+2*kx*u*(1-u)+x*u*u;
          const py=cy*(1-u)**2+2*ky*u*(1-u)+y*u*u;
          dot(px,py,j===0?2.25:1.35,tone,(1-j/18)*.95);
        }
      }
      const size=w<500?21:min(29,w*.012+17);
      glow(x,y,size*2.1,tone,(active?.36:.14)+arrival*.32);
      dot(x,y,size*.94,bg,.94);
      glow(x,y,size,tone,.07+.16*arrival);
      ctx.strokeStyle=active?tone:blue; ctx.lineWidth=1;
      ctx.globalAlpha=(active?.76:.32)+.2*arrival;
      const arc=angle+time*.29;
      for (const a of [arc,arc+PI]) {
        ctx.beginPath(); ctx.arc(x,y,size,a,a+2.18); ctx.stroke();
      }
      dot(x+size*cos(arc),y+size*sin(arc),1.8,tone,.96);
      if (arrival>.01) {
        ctx.strokeStyle=tone; ctx.globalAlpha=.7*arrival;
        ctx.beginPath(); ctx.arc(x,y,size*(1+(age-.8)*1.22),0,tau); ctx.stroke();
      }
    });

    // Twisted bundles of strands share the same surface as the free particles.
    dot(cx,cy,radius*.89,bg,1);
    glow(cx,cy,radius*1.25,color,.075+.14*beat);
    const shell=(a:number,k:number)=>radius*(1+.075*sin(3*a-.78*time+k*4.4)
      +.05*cos(5*a+time*.54-k*3.2)+.038*sin(2*a+time*.45)+.018*sin(9*a-time+k*2));
    const band=ctx.createLinearGradient(cx-r,cy+r,cx+r,cy-r);
    band.addColorStop(0,blue); band.addColorStop(.33,cyan);
    band.addColorStop(.62,blue); band.addColorStop(1,violet);
    for (let i=0;i<30;i++) {
      ctx.strokeStyle=i%7===1?color:band;
      ctx.lineWidth=i%7===1?1.12:.64;
      ctx.globalAlpha=(dark?.34:.25)+.18*beat;
      ctx.beginPath();
      for (let j=0;j<=200;j++) {
        const a=tau*j/200, f=shell(a,i/29);
        ctx.lineTo(cx+f*cos(a),cy+f*sin(a));
      }
      ctx.closePath(); ctx.stroke();
    }
    for (const [a,k,s,q] of dust) {
      const angle=a+time*(.064+.082*k);
      const f=shell(angle,k)+radius*((1.35+.74*beat)*(s-.5)**3+.05*(q-.5));
      const tone=q<.075?amber:q<.32?color:k<.34?cyan:k<.84?blue:violet;
      dot(cx+f*cos(angle),cy+f*sin(angle),.3+q**3*(r>80?1.32:.75),tone,.22+s*.66);
    }
    if (!paused) schedule();
  }

  map.addEventListener('pointermove',event=>{
    if (event.pointerType==='touch') return;
    const rect=map.getBoundingClientRect();
    const x=event.clientX-rect.left, y=event.clientY-rect.top;
    nearby=nodes.some(n=>Math.abs(n.x-x)<n.halfWidth+14 && y>n.y-48 && y<n.y+80);
  });
  map.addEventListener('pointerleave',()=>{nearby=false;});
  nodes.forEach(({el},i)=>{
    el.addEventListener('pointerenter',()=>{hover=i;schedule();});
    el.addEventListener('pointerleave',()=>{hover=-1;schedule();});
    el.addEventListener('focus',()=>{focus=i;schedule();});
    el.addEventListener('blur',()=>{focus=-1;schedule();});
  });
  control.addEventListener('click',()=>setPaused(!paused));
  reduce.addEventListener('change',()=>setPaused(reduce.matches));
  new ResizeObserver(resize).observe(map);
  document.fonts.ready.then(resize);
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;resume();}).observe(map);
  new MutationObserver(theme).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
  document.addEventListener('visibilitychange',resume);
  theme();
  setPaused(paused);
}
