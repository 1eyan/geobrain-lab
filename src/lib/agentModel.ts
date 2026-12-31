// Original survey robot, built from sampled superellipsoids. Y is down and Z faces the viewer.
type V3 = [number,number,number];
const {abs,cos,sin,PI,sign,pow,hypot}=Math;
const tau=2*PI;
const shell=0, glass=1, graphite=2, copper=3, light=4, eye=5, signal=6, field=7, dust=8;

export function agentCloud() {
  const points:number[]=[];
  let seed=418;
  let head=true;
  const random=()=> (seed=seed*16807%2147483647)/2147483647;
  function point(x:number,y:number,z:number,material:number,value:number) {
    // Encode the articulated group, surface and lighting in one vertex attribute.
    points.push(x,y,z,(head?10:0)+material+Math.max(.001,Math.min(.999,value)));
  }

  // Project a regular grid on each face of a box onto a rounded surface.
  // The gradient of its implicit equation supplies a smooth normal across seams.
  function part(center:V3, size:V3, power:V3, material:number, roll=0) {
    const [cx,cy,cz]=center;
    const [a,b,c]=size;
    const [px,py,pz]=power;
    const spacing=material===shell?.0105:.008;
    const u=[0,0,0];
    const cr=cos(roll),sr=sin(roll);
    for (let face=0;face<3;face++) {
      const i=(face+1)%3, j=(face+2)%3;
      const ni=Math.ceil(2*size[i]/spacing),nj=Math.ceil(2*size[j]/spacing);
      for (const dir of [-1,1]) {
        u[face]=dir;
        for (let l=0;l<nj;l++) for(let k=0;k<ni;k++) {
          u[i]=2*(k+.5+.23*(random()-.5))/ni-1;
          u[j]=2*(l+.5+.23*(random()-.5))/nj-1;
          const d=pow(abs(u[0])**px+abs(u[1])**py+abs(u[2])**pz,-1/px);
          const x=u[0]*d,y=u[1]*d**(px/py),z=u[2]*d**(px/pz);
          const nx=sign(x)*px*abs(x)**(px-1)/a;
          const ny=sign(y)*py*abs(y)**(py-1)/b;
          const nz=sign(z)*pz*abs(z)**(pz-1)/c;
          const length=hypot(nx,ny,nz);
          const diffuse=(-.43*(cr*nx-sr*ny)-.72*(sr*nx+cr*ny)+.54*nz)/length;
          const rim=(1-abs(nz/length))**3;
          const value=.34+.55*diffuse+.29*rim+(random()-.5)*.18;
          const X=cx+a*x*cr-b*y*sr,Y=cy+a*x*sr+b*y*cr,Z=cz+c*z;
          point(X,Y,Z,material,value);
          if(material===shell && random()<.065 && (!head || Z<.205)) {
            const offset=.085*random()**2;
            point(X+nx/length*offset,Y+ny/length*offset,Z+nz/length*offset,dust,random());
          }
        }
      }
    }
  }

  const round:V3=[2,2,2], soft:V3=[3.5,3.5,3.5], dial:V3=[6,2,2];
  // Helmet, gasket and curved dark visor.
  part([0,-.222,0],[.468,.309,.312],soft,shell);
  part([0,-.22,.228],[.428,.259,.131],soft,graphite);
  part([0,-.22,.242],[.411,.24,.134],soft,glass);
  for (const s of [-1,1]) {
    part([s*.157,-.214,.378],[.034,.081,.014],[2,3.2,2],eye);
    // Layered receiver discs with a brass bezel and a central transducer.
    part([s*.461,-.205,-.012],[.061,.17,.17],dial,graphite);
    part([s*.506,-.205,-.012],[.033,.15,.15],dial,copper);
    part([s*.531,-.205,-.012],[.033,.128,.128],dial,shell);
    part([s*.557,-.205,-.012],[.019,.087,.087],dial,graphite);
    part([s*.574,-.205,-.012],[.012,.05,.05],dial,light);
    for (let i=0;i<24;i++) {
      const a=i*tau/24;
      point(s*.564,-.205+.106*cos(a),-.012+.106*sin(a),graphite,.12);
    }
  }
  // Offset radio mast and beacon.
  part([.277,-.499,-.055],[.055,.044,.055],[2,5,2],graphite);
  part([.277,-.57,-.055],[.012,.083,.012],[2,6,2],graphite);
  part([.277,-.656,-.055],[.038,.038,.038],round,copper);
  part([.277,-.656,-.03],[.023,.023,.02],round,light);

  head=false;
  part([0,.111,0],[.147,.093,.147],[2,6,2],graphite);
  part([0,.128,0],[.152,.016,.152],[2,6,2],copper);
  part([0,.314,0],[.288,.19,.23],[2.5,2.8,2.5],shell);
  part([0,.31,.204],[.184,.086,.045],soft,graphite);
  // A miniature seismogram on the instrument panel.
  for(let i=-16;i<=16;i++) {
    const amp=.005+.052*Math.exp(-i*i/53)*cos(i*.81)**2;
    for(let j=-amp;j<=amp;j+=.004)
      point(i*.009,.31+j,.251-.012*(i/16)**4,signal,amp*14);
  }
  for(const s of [-1,1]) {
    const roll=-s*.36;
    part([s*.293,.249,0],[.076,.076,.084],round,graphite);
    part([s*.369,.318,.002],[.082,.151,.091],[2,2.7,2],shell,roll);
    part([s*.401,.405,.002],[.071,.017,.079],[2,6,2],copper,roll);
    part([s*.413,.436,.002],[.058,.043,.063],round,graphite,roll);
  }
  part([0,.491,0],[.141,.034,.141],[2,5,2],graphite);
  part([0,.513,0],[.109,.02,.109],[2,5,2],light);
  // A stationary array of wavefronts beneath the hovering probe.
  for(let j=0;j<16;j++) for(let i=0;i<360;i++) {
    const a=i*tau/360, d=.105+j*.044;
    point(d*cos(a),.635,d*.165*sin(a),field,j/16);
  }
  return new Float32Array(points);
}

export const agentVertex = `
attribute vec4 position;
uniform float time, scale, night;
uniform vec2 tilt;
varying vec4 tint;
mat2 turn(float a){return mat2(cos(a),sin(a),-sin(a),cos(a));}
void main() {
  vec3 p=position.xyz;
  float mat=mod(floor(position.w),10.), v=fract(position.w);
  float head=step(10.,position.w);
  float size=2.32, alpha=1.;
  vec3 blue=mix(vec3(.03,.24,.48),vec3(.26,.67,1.),night);
  vec3 cyan=vec3(.32,.953,1.), gold=vec3(1.,.49,.12);
  vec3 col=blue;
  if(mat==7.) {
    float crest=pow(.5+.5*cos(v*8.-time*2.45),5.);
    p.y+=p.z-.018*crest;
    col=mix(blue,cyan,.23*crest);
    alpha=(.24+.56*crest)*(1.-v*.91);
    size=1.54;
  } else {
    if(mat==0.) {
      col=mix(vec3(.025,.145,.327),vec3(.44,.82,1.),v);
      col=mix(col,vec3(.93,1.,1.),smoothstep(.62,1.,v));
      col+=night*vec3(.035,.082,.09);
      size=2.08;
      alpha=.84;
    }
    if(mat==1.) {
      float glare=exp(-275.*pow(abs(p.y+.359-.15*p.x+.015*sin(time)),2.));
      col=mix(vec3(.009,.032,.094),vec3(.023,.142,.28),v*v);
      col+=vec3(.055,.14,.21)*glare*v;
      col+=vec3(.02,.24,.33)*exp(-115.*pow(length(vec2(abs(p.x)-.157,p.y+.214)),2.));
      size=3.35;
    }
    if(mat==2.) col=mix(vec3(.018,.062,.15),vec3(.155,.362,.56),v);
    if(mat==3.) col=mix(vec3(.78,.235,.023),vec3(1.,.74,.33),v);
    if(mat==4.) col=mix(cyan,vec3(1.),v*.47);
    if(mat==5.) {
      float blink=1.-.93*exp(-pow(abs(mod(time+1.7,4.65)-2.325)*15.,2.));
      p.y=-.214+(p.y+.214)*blink;
      col=mix(cyan,vec3(.94,1.,1.),v);
      size=2.88;
    }
    if(mat==6.) {
      col=mix(cyan,gold,smoothstep(.06,.135,p.x));
      p.y=.31+(p.y-.31)*(.8+.19*sin(time*4.+p.x*28.));
      size=1.86;
    }
    if(mat==8.) {
      col=v>.95?gold:blue;
      alpha=.34+.2*sin(time*1.7+v*18.);
      size=1.6;
      p.x+=.011*sin(time+v*8.);
    }
    float yaw=.33+.07*sin(time*.69)-tilt.x*2.7;
    p.y+=.22*head;
    p.yz=turn(head*(-.04+.045*sin(time*1.26)-tilt.y*2.2))*p.yz;
    p.xz=turn(yaw*(.56+.44*head))*p.xz;
    p.y-=.22*head;
    p.yz=turn(.115)*p.yz;
    p.y+=.023*sin(time*1.7);
  }
  gl_Position=vec4(.83*p.x,-1.245*p.y,-p.z,1.);
  gl_PointSize=max(1.,size*scale);
  tint=vec4(col,alpha);
}`;

export const agentFragment = `
precision mediump float;
varying vec4 tint;
void main(){
  if(length(gl_PointCoord-.5)>.49) discard;
  gl_FragColor=tint;
}`;


// Painter's order for browsers with hardware rendering disabled.
export function drawAgentFallback(ctx:CanvasRenderingContext2D, data:Float32Array) {
  const points=[];
  const colors=['#15487b','#071a38','#193964','#fc8b36','#57e5ff','#8efaff','#5decff','#3284c4','#1391ca'];
  const enamel=Array.from({length:64},(_,i)=>{
    const v=i/63;
    return 'rgb('+Math.round(18+167*v)+','+Math.round(64+160*v)+','+Math.round(132+120*v)+')';
  });
  for(let i=0;i<data.length;i+=4) {
    const x=data[i],y=data[i+1],z=data[i+2],code=Math.floor(data[i+3]),v=data[i+3]-code;
    const m=code%10;
    const a=code>=10?.33:.185;
    const depth=x*sin(a)+z*cos(a);
    const px=m===field?x:x*cos(a)-z*sin(a);
    const py=m===field?y+z:y*cos(.115)-depth*sin(.115);
    const color=m===shell?enamel[Math.round(v*63)]:colors[m];
    const size=m===dust || m===field?3:m===glass?8:5;
    points.push({x:700+581*px,y:467+581*py,depth,color,size});
  }
  points.sort((a,b)=>a.depth-b.depth);
  for (const p of points) {
    ctx.fillStyle=p.color;
    ctx.globalAlpha=p.size===3?.32:1;
    ctx.fillRect(p.x,p.y,p.size,p.size);
  }
}
