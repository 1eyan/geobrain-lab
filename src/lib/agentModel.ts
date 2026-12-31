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
