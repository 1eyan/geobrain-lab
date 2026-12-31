// Original survey robot, built from sampled superellipsoids. Y is down and Z faces the viewer.
type V3 = [number,number,number];
const {abs,cos,sin,PI,sign,pow,hypot}=Math;
const tau=2*PI;
const shell=0, glass=1, graphite=2, copper=3, light=4, eye=5, signal=6, field=7, dust=8;

function agentCloud() {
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

// Transfer the vertex buffer without cloning 164k points on the main thread.
const positions = agentCloud();
self.postMessage(positions, {transfer: [positions.buffer]});
