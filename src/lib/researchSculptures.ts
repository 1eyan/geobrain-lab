import type {TopicId} from '../data/site';
import landUrl from '../geometry/land.bin?url';

export type Subject = Exclude<TopicId,'agent'|'inversion'>;
const {sin,cos,PI,exp,abs,sqrt,hypot,max,min}=Math;
const tau=PI*2;
const bell=(x:number)=>exp(-x*x);
const mix=(a:number,b:number,t:number)=>a+(b-a)*t;

// Object coordinates use a 1536 × 1024 design plane. Z points toward the viewer.
// Each sample carries its own diameter, optical density, tint and travel coordinate.
class Cloud {
  private seed=913;
  private values:number[]=[];
  random(){return (this.seed=this.seed*16807%2147483647)/2147483647;}
  add(x:number,y:number,z:number,kind:number,s:number,opacity:number,tint:number,t=0) {
    this.values.push(x-768,y-512,z,kind,s,opacity,tint,t);
  }
  // Sparse, wide Gaussian sprites give the bright filaments soft local light.
  glow(x:number,y:number,z:number,s:number,opacity:number,tint:number,t=0,kind=0){
    this.add(x,y,z,kind,-s,opacity,tint,t);
  }
  batches:{mesh:boolean;first:number;count:number}[]=[];
  private first=0;
  batch(mesh:boolean){
    const end=this.values.length/8;
    this.batches.push({mesh,first:this.first,count:end-this.first});
    this.first=end;
  }
  finish(){
    if(!this.batches.length)this.batch(false);
    return {data:new Float32Array(this.values),batches:this.batches};
  }
}

const quad=[[0,0],[1,0],[0,1],[1,0],[1,1],[0,1]];
// Particle filaments are sampled in 3D, before camera motion. The path parameter
// drives the travelling light independently of screen-space foreshortening.
function filament(c:Cloud,path:(t:number)=>Point,brightness:number,signal=false){
  // Arc-length sampling keeps dot density stable through the tight bends.
  const steps=900, spacing=signal?1.85:6.8;
  let previous=path(0), next=c.random()*spacing;
  for(let i=1;i<=steps;i++){
    const p=path(i/steps);
    const length=hypot(p[0]-previous[0],p[1]-previous[1],p[2]-previous[2]);
    for(;next<length;next+=spacing){
      const f=next/length, t=(i-1+f)/steps;
      const x=mix(previous[0],p[0],f), y=mix(previous[1],p[1],f), z=mix(previous[2],p[2],f);
      const light=.54+.46*c.random();
      const tint=.29+.46*light+.31*brightness;
      if(signal){
        c.add(x,y,z,1,4.4,.68,-1.12,t);
        if(i%3===0)c.glow(x,y,z,38,.09,-1,t,1);
      }else{
        c.add(x,y,z,1,3.91+1.94*light,(.29+.48*brightness)*light,tint,t);
        if(brightness>.75 && i%3===0)c.glow(x,y,z,31,.078,.72,t,1);
        if(c.random()<.16){
          const scatter=()=> (c.random()-.5)*39;
          c.add(x+scatter(),y+scatter(),z+scatter(),1,3.8,.32,.87,t);
        }
      }
    }
    next-=length;
    previous=p;
  }
}

// A family of reflection events with hyperbolic travel time. Depth in
// the display separates adjacent gathers. Time increases downwards.
function hyperbolae(c:Cloud){
  for(const side of [-1,1]){
    function arrival(t:number,v:number):Point{
      const x=1128*(t-.5);
      const offset=x-side*(197+27*v);
      const zero=side<0 ? 73 : 127;
      const moveout=hypot(zero,offset*(side<0 ? .795 : .76),176*(v+.28))-zero;
      const depth=299*v;
      return [768+x+86*v,side*43+253+moveout+95*v-36*t,depth];
    }
    for(let j=0;j<=68;j++){
      const v=j/34-1;
      const light=j===0||j===68 ? 1.1 : j%8===0 ? 1.18 : .28+.28*bell(v*1.4);
      filament(c,t=>arrival(t,v),light);
    }
    if(side<0)filament(c,t=>arrival(t,.61),1,true);
  }
}

type Point=[number,number,number];
type Curve=[Point,Point,Point,Point];
function cubic(path:Curve,t:number):Point{
  const s=1-t;
  const axis=(i:number)=>s*s*s*path[0][i]+3*s*s*t*path[1][i]+3*s*t*t*path[2][i]+t*t*t*path[3][i];
  return [axis(0),axis(1),axis(2)];
}

function neuron(c:Cloud){
  // A smooth domed cell body. Each pair of end points matches the diameter
  // of the tube at a root, so the glass flows into each branch.
  const A:Point=[364,417,0], B:Point=[596,416,30], C:Point=[744,707,0];
  const D:Point=[392,824,10], E:Point=[257,575,-10];
  const outline:Curve[]=[
    [[383,402,0],[446,501,25],[521,508,20],[582,408,30]],
    [[610,424,30],[540,525,0],[648,664,0],[747,698,0]],
    [[741,716,0],[608,673,20],[461,684,0],[403,827,10]],
    [[381,821,10],[443,647,0],[356,594,0],[257,588,-10]],
    [[257,562,-10],[376,568,0],[384,475,0],[345,432,0]]
  ];
  const boundary:Point[]=[];
  for(const curve of outline)for(let i=0;i<=78;i++)boundary.push(cubic(curve,i/78));
  const center:Point=[492,608,129];
  function dome(i:number,t:number):Point{
    const p=boundary[i%boundary.length];
    return [mix(center[0],p[0],t),mix(center[1],p[1],t),129*sqrt(1-t*t)+p[2]*t];
  }
  for(let i=0;i<boundary.length;i++)for(let j=0;j<18;j++){
    for(const [a,b] of quad){
      const t=(j+b)/18,p=dome(i+a,t);
      c.add(...p,6,(p[0]-492)/183,(p[1]-608)/165,t,t);
    }
  }
  // Tubular dendrites with elliptical cross-sections and separate axon sheaths.
  const tips:Point[]=[];
  const sparks:{p:Point,t:number}[]=[];
  function branch(path:Curve,r0:number,r1:number,tip=true,axon=false){
    const steps=axon?168:48;
    const samples:Point[][]=[];
    const sides=axon?12:6;
    for(let j=0;j<=steps;j++){
      const t=j/steps,[x,y,z]=cubic(path,t);
      const [px,py]=cubic(path,t+.001);
      const a=Math.atan2(py-y,px-x);
      let r=mix(r0,r1,t**.69);
      if(axon)for(const mid of [.14,.363,.592]){
        const d=abs(t-mid)/.106;
        if(d<1)r+=16*(1-d**6)**.4;
      }
      const section:Point[]=[];
      for(let i=0;i<=sides;i++){
        const b=i/sides*PI;
        section.push([x+sin(a)*r*cos(b),y-cos(a)*r*cos(b),z+r*sin(b)]);
      }
      samples.push(section);
      if(axon)sparks.push({p:[x,y,z+r+2],t});
    }
    for(let j=0;j<steps;j++)for(let i=0;i<sides;i++){
      for(const [a,b] of quad){
        const t=(j+a)/steps, v=(i+b)/sides;
        c.add(...samples[j+a][i+b],axon?8:7,t,cos(PI*v),r0,t);
      }
    }
    if(tip)tips.push(path[3]);
  }
  const fork=(p:Point,q:Point,r:Point,s:Point,w:number,end=2)=>branch([p,q,r,s],w,end,end<=3);
  const g:Point=[384,155,76],h:Point=[606,183,-54];
  const trunk:Curve=[A,[272,320,0],[299,222,75],g];
  branch(trunk,24,7,false);
  fork(g,[423,118,90],[378,108,103],[396,54,110],9);
  fork(g,[391,79,84],[360,112,103],[362,68,139],6);
  fork(g,[401,109,72],[422,120,93],[427,89,89],7);
  fork(cubic(trunk,.53),[352,195,0],[450,246,35],[480,128,20],11);
  const left:Curve=[cubic(trunk,.27),[239,321,-55],[227,199,-90],[171,210,-68]];
  branch(left,12,2);
  fork(cubic(left,.22),[213,286,-34],[176,196,12],[114,240,36],6);
  const upper:Curve=[A,[300,290,-20],[544,238,-110],h];
  branch(upper,21,9,false);
  fork(h,[667,115,-54],[701,195,-60],[760,110,-70],10);
  fork(h,[670,156,-50],[744,157,0],[795,183,10],9);
  fork(cubic(upper,.52),[501,249,24],[623,320,69],[728,263,109],10);
  const side:Curve=[A,[257,357,0],[204,395,32],[63,345,75]];
  branch(side,19,2);
  fork(cubic(side,.39),[182,364,69],[158,277,105],[74,273,109],10);
  fork(cubic(side,.54),[151,397,60],[177,455,73],[100,440,99],6);
  const right:Curve=[B,[644,348,39],[687,488,32],[804,396,-35]];
  branch(right,14,2);
  fork(cubic(right,.48),[740,447,33],[740,412,35],[832,443,50],7);
  fork(E,[165,540,-50],[115,618,-66],[58,611,-90],13);
  fork(E,[164,553,-20],[217,496,48],[156,483,51],10);
  const lower:Curve=[E,[187,603,-7],[239,672,0],[134,687,44]];branch(lower,11,2);
  fork(cubic(lower,.55),[221,688,-46],[277,678,-60],[209,740,-40],7);
  fork(D,[367,870,-12],[337,879,-40],[299,918,-49],11);
  fork(D,[386,876,30],[380,911,88],[366,929,93],8);
  const end:Point=[1287,908,-70];
  branch([C,[954,758,109],[1123,912,-63],end],9,4,false,true);
  fork(end,[1372,893,-80],[1376,820,-56],[1407,818,-30],6);
  fork(end,[1358,905,-58],[1400,830,-52],[1465,844,0],7);
  fork(end,[1370,908,-48],[1381,882,33],[1448,916,92],6);
  fork(end,[1366,917,-45],[1361,953,-69],[1394,954,-100],5);
  c.batch(true);
  for(const [x,y,z] of tips){
    c.glow(x,y,z,47,.39,1,1,7);
    c.add(x,y,z,7,13,1,1.27,1);
  }
  for(const {p,t} of sparks) {
    c.add(...p,8,4.6,.68,.74,t);
    c.glow(...p,64,.057,.3,t,8);
  }
  for(let j=0;j<1800;j++){
    const i=Math.floor(c.random()*boundary.length),t=sqrt(c.random());
    const p=dome(i,t);
    c.add(...p,6,2.6+.7*c.random(),.21+.22*c.random(),.93,t);
  }
  c.glow(...center,103,.32,1,0,6);
  c.batch(false);
}


// Public-domain Natural Earth land polygons, 1:110m. 720 × 360 north-first packed bits.
// https://www.naturalearthdata.com/downloads/110m-physical-vectors/110m-land/
function globe(c:Cloud,mask:Uint8Array){
  const r=428;
  const land=(lon:number,lat:number)=>{
    const i=Math.floor((lon/tau+.5)*720),j=Math.floor((.5-lat/PI)*360);
    const k=j*720+(i+720)%720;
    return mask[k>>3] & (128>>(k%8));
  };
  const latitude=.333, longitude=.787;
  function project(lon:number,lat:number):Point{
    const u=lon-longitude, z=cos(lat)*cos(u), y=-sin(lat);
    return [cos(lat)*sin(u),y*cos(latitude)+z*sin(latitude),z*cos(latitude)-y*sin(latitude)];
  }
  // A lit ocean under the point cloud. Continue past the limb so a tilt
  // never exposes a gap between the land mask and the atmosphere.
  for(let j=0;j<32;j++)for(let i=0;i<128;i++)for(const [a,b] of quad){
    const lon=(i+a)*tau/128, polar=(j+b)*1.94/32;
    c.add(768+r*sin(polar)*cos(lon),512+r*sin(polar)*sin(lon),r*cos(polar),10,0,0,0);
  }
  c.batch(true);
  // Isotropic point density on land, meridians and parallels on the ocean.
  for(let j=0;j<303;j++){
    const lat=PI*((j+.5)/303-.5), n=Math.ceil(606*cos(lat));
    for(let i=0;i<n;i++){
      const lon=tau*((i+.37*c.random())/n-.5);
      const [x,y,z]=project(lon,lat+.005*(c.random()-.5));
      if(z<-.28)continue;
      const amount=min(1,max(0,(.31-x-.14*y)*3));
      const continent=land(lon,lat);
      if(!continent || c.random()>amount)continue;
      const edge=!land(lon+.018,lat)||!land(lon,lat-.018);
      c.add(768+r*x,512+r*y,r*z,9,edge?4.8:4.05,edge?.86:.42+.41*c.random(),edge?1.48:.65+.67*c.random(),x);
    }
  }
  for(let j=0;j<900;j++){
    const t=j/900;
    for(let i=-6;i<12;i++){
      const [x,y,z]=i<0?project(tau*t-PI,(i+3)*PI/8):project(i*PI/6-PI,PI*(t-.5));
      if(z<-.03||x>.46)continue;
      c.add(768+r*x,512+r*y,r*z,10,2.8,.26,.75,x);
    }
  }
  const surface=(x:number,y:number)=>sqrt(max(0,r*r-(x-768)**2-(y-512)**2));
  const nodes=[[961,186],[1100,297],[1014,360],[1144,498],[911,522],[1028,717],[851,832],
    [752,283],[720,475],[786,723],[887,92],[1149,671],[698,928],[954,864],[1190,450]];
  // Each family of fibres follows one arc. Auxiliary ends feather into
  // the continent or the horizon, leaving seven explicit stations.
  const links=[
    [0,1,-18,12],[0,2,-40,24],[1,2,10,9],[1,3,-44,30],[2,3,21,20],
    [2,4,18,18],[3,4,40,19],[3,5,41,40],[4,5,-30,25],[5,6,26,17],
    [4,6,-95,23],[0,7,64,25],[2,7,24,14],[4,8,25,9],[5,9,33,22],
    [0,10,4,10],[3,11,38,28],[5,11,-15,20],[6,12,-16,23],[6,13,3,18],[3,14,-6,14]
  ];
  for(const [from,to,bend,spread] of links){
    const [x1,y1]=nodes[from],[x2,y2]=nodes[to];
    const length=hypot(x2-x1,y2-y1);
    const steps=Math.ceil(length*.72);
    for(let i=0;i<23;i++) {
      const offset=(i-11)/11;
      const strength=.46+.58*abs(offset)**3+(i%6===0?.43:0);
      for(let j=0;j<=steps;j++){
        const t=j/steps;
        const b=4*t*(1-t)*(bend+offset*spread*(.6+.8*t))/length;
        const x=mix(x1,x2,t)+(y2-y1)*b,y=mix(y1,y2,t)-(x2-x1)*b;
        const z=surface(x,y);
        if(!z)continue;
        const alpha=to<7?1:1-t*t;
        c.add(x,y,z,11,3.1,.15*strength*alpha,.48+.52*abs(offset),t);
      }
    }
  }
  nodes.slice(0,7).forEach(([x,y],i)=>{
    const z=surface(x,y),tone=i===2?-1.6:1.55;
    c.glow(x,y,z,94,.25,tone,i,11);
    c.glow(x,y,z,38,.59,tone,i,11);
    c.add(x,y,z,11,15,1,tone,i);
  });
  let last:Point=[403,692,surface(403,692)];
  for(let i=1;i<=862;i++){
    const t=i/862,x=403+611*t;
    const y=692-332*t+18*sin(t*PI*4)-40*bell((t-.235)*15)*sin(191*t);
    const z=surface(x,y)+2;
    // Keep the luminous pick continuous even on the steepest arrivals.
    const steps=Math.ceil(hypot(x-last[0],y-last[1])/1.5);
    for(let j=1;j<=steps;j++){
      const f=j/steps;
      c.add(mix(last[0],x,f),mix(last[1],y,f),mix(last[2],z,f),12,3.7,.53,-1.1,t);
    }
    if(i%5===0)c.glow(x,y,z,39,.129,-1,t,12);
    last=[x,y,z];
  }
  for(let j=0;j<2000;j++){
    const a=tau*j/2000;
    const rim=bell((a-4.05)*2.5);
    c.add(768+r*cos(a),512+r*sin(a),0,13,5,.25+.39*rim,.52+rim,a);
    if(j%4===0)c.glow(768+r*cos(a),512+r*sin(a),0,90,.037+.116*rim,.38+rim,a,13);
  }
  c.batch(false);
}

export async function sculpture(topic:Subject){
  const cloud=new Cloud();
  if(topic==='processing')hyperbolae(cloud);
  if(topic==='algorithms')neuron(cloud);
  if(topic==='foundation'){
    const file=await fetch(landUrl);
    if(!file.ok)throw Error('Cannot load land mask');
    const bits=new Uint8Array(await file.arrayBuffer());
    if(bits.length!==32400)throw Error('Invalid land mask');
    globe(cloud,bits);
  }
  return cloud.finish();
}
