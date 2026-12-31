// Rugged Basin (E). Synthetic loss surface for the inversion illustration.
// u and v are two normalized parameters, not an observed velocity model.
const {sin,cos,exp,min,max,sqrt,hypot}=Math;
const width=1.17, height=1.04, highlight=.81;

function loss(u:number,v:number){
  const g=(a:number,b:number,w:number,d:number)=>exp(-(((u-a)/w)**2+((v-b)/d)**2));
  const w=u+.13*sin(4*v)+.053*sin(6*u+3*v);
  return .28*(w*w+v*v)+.75*g(-.54,-.35,.28,.52)+.37*g(-.32,-.52,.23,.44)
    +.57*g(.67,.02,.28,.37)+.65*g(.37,-.42,.32,.41)-.66*g(.06,.22,.55,.43)
    +.28*g(-.4,.5,.31,.29)+.15*sin(w*9+3*v)*cos(8*v)+.04*cos(16*w+9*v)*sin(15*v);
}

const directions=[[1,0],[1,1],[0,1],[-1,1],[-1,0],[-1,-1],[0,-1],[1,-1]];

export function lossLandscape(){
  const n=224, row=n+1, stride=8;
  const data=new Float32Array(stride*row*row);
  const indices=new Uint16Array(6*n*n);
  let low=Infinity,high=-Infinity,k=0;
  for(let j=0;j<=n;j++)for(let i=0;i<=n;i++){
    const u=2*i/n-1, v=2*j/n-1, p=j*row+i;
    const h=loss(u,v);
    low=min(low,h);
    high=max(high,h);
    data[stride*p]=width*u;
    data[stride*p+1]=h;
    data[stride*p+2]=v;
    data[stride*p+3]=h-highlight;
    if(i<n && j<n){
      indices[k++]=p;indices[k++]=p+row;indices[k++]=p+1;
      indices[k++]=p+1;indices[k++]=p+row;indices[k++]=p+row+1;
    }
  }
  for(let q=0;q<data.length;q+=stride){
    data[q+1]=((data[q+1]-low)/(high-low)-.5)*height;
  }

  // Shared normals and baked ambient occlusion keep the fine contours
  // legible while the camera moves. No terrain sampling is needed per frame.
  for(let j=0;j<=n;j++)for(let i=0;i<=n;i++){
    const q=stride*(j*row+i);
    const left=q-(i?stride:0), right=q+(i<n?stride:0);
    const top=q-(j?row*stride:0), bottom=q+(j<n?row*stride:0);
    const dx=(data[left+1]-data[right+1])/(data[right]-data[left]);
    const dz=(data[top+1]-data[bottom+1])/(data[bottom+2]-data[top+2]);
    const length=hypot(dx,1,dz);
    const nx=dx/length, ny=1/length, nz=dz/length;
    data[q+4]=nx;data[q+5]=ny;data[q+6]=nz;
    let occlusion=0;
    for(const [di,dj] of directions){
      let blocked=0;
      for(let step=5;step<=80;step*=2){
        const x=i+di*step, z=j+dj*step;
        if(x<0 || z<0 || x>n || z>n)break;
        const p=stride*(z*row+x);
        const X=data[p]-data[q], Y=data[p+1]-data[q+1], Z=data[p+2]-data[q+2];
        const edge=min(1,min(x,z,n-x,n-z)/(step*.67));
        const slope=(nx*X+ny*Y+nz*Z)/sqrt(X*X+Y*Y+Z*Z);
        blocked=max(blocked,edge*edge*(3-2*edge)*slope);
      }
      occlusion+=blocked;
    }
    data[q+7]=1-.085*occlusion;
  }
  return {data,indices};
}

export const lossVertex=`
attribute vec4 position, optics;
uniform vec2 tilt;
varying vec4 vNormal, vSurface;
vec3 view(vec3 p, vec4 rot){
  float d=rot.x*p.z-rot.y*p.x;
  return vec3(rot.x*p.x+rot.y*p.z,rot.z*p.y-rot.w*d,rot.w*p.y+rot.z*d);
}
void main(){
  float yaw=-.18+tilt.x*1.4;
  float pitch=.63-tilt.y;
  vec4 rot=vec4(cos(yaw),sin(yaw),cos(pitch),sin(pitch));
  vNormal=vec4(view(optics.xyz,rot),optics.w);
  vSurface=vec4(position.x/${width},position.z,position.y/${height}+.5,position.w);
  vec3 p=view(position.xyz,rot);
  // Fixed gallery framing at the website's 3:2 aspect ratio.
  gl_Position=vec4((p.xy-vec2(0.,.10525))*vec2(.64505,.96758),-p.z*.3,1.);
}`;

export const lossFragment=`
#extension GL_OES_standard_derivatives : enable
precision highp float;
varying vec4 vNormal, vSurface;
uniform float night, scale;

float dash(float x,float w){
  float span=max(fwidth(x),.00001);
  float z=abs(fract(x+.5)-.5)/span;
  return (1.-smoothstep(max(0.,(w-.35)*scale),(w+.35)*scale,z))*min(1.,.44/span);
}
float glow(float x){return exp(-x*x);}
void main(){
  vec3 n=normalize(vNormal.xyz);
  float occlusion=vNormal.w;
  vec2 uv=vSurface.xy;
  float h=vSurface.z;
  float back=step(n.z,0.);
  n*=1.-2.*back;
  float rim=pow(max(0.,1.-n.z),2.8);
  float key=max(0.,dot(n,normalize(vec3(-.52,.83,.29))));
  float fill=max(0.,dot(n,normalize(vec3(.8,.5,-.25))));
  float spec=pow(max(0.,dot(n,normalize(vec3(-.46,.58,.77)))),16.);
  float edgeLight=pow(max(0.,dot(n,normalize(vec3(.36,.93,.21)))),8.);
  float radiance=clamp(.07+.53*key+.16*fill+.27*h+.17*rim,0.,1.)*occlusion;
  float distance=min(1.-abs(uv.x),1.-abs(uv.y));
  float edge=1.-smoothstep(0.,max(.0001,scale*fwidth(distance)*1.1),distance);
  float contours=dash(h*17.,.41)*smoothstep(.0002,.013,h);
  float hairline=dash(h*51.,.25)*smoothstep(.0002,.013,h);
  float light=.83*contours+.21*hairline;
  vec3 dark=mix(vec3(.006,.044,.137),vec3(.014,.37,.69),smoothstep(.17,.82,radiance));
  dark=mix(dark,vec3(.42,.79,1.),smoothstep(.70,1.04,radiance));
  dark+=vec3(.29,.43,.44)*spec*.64+vec3(.08,.19,.24)*edgeLight+vec3(.09,.35,.53)*rim;
  vec3 day=mix(vec3(.027,.15,.374),vec3(.29,.65,.91),smoothstep(.11,.71,radiance));
  day=mix(day,vec3(.87,.953,1.),smoothstep(.52,.92,radiance));
  day+=vec3(.23,.164,.09)*spec+.11*rim;
  vec3 col=mix(day,dark,night)*mix(1.,.64,back);
  col=mix(col,mix(vec3(.63,.80,.99),vec3(.20,.53,.87),night),.075);
  col=mix(col,mix(vec3(.026,.184,.407),vec3(.53,.88,1.),night),
      clamp(.54*light+.74*edge,0.,1.)*(.46+.54*occlusion));
  // Highlight the same loss level as the gallery, attached to the terrain.
  float gold=vSurface.w;
  float mark=abs(gold)/max(.0001,fwidth(gold))/scale;
  float line=1.-smoothstep(.43,1.22,mark), bloom=glow(mark*.25);
  vec3 amber=mix(vec3(.98,.357,.03),vec3(1.,.691,.263),night);
  col=mix(col,amber,(.17*bloom+.78*line));
  col+=vec3(1.,.39,.10)*bloom*.32*night;
  gl_FragColor=vec4(col,1.);
}`;
