// Point sprites are drawn at subpixel coverage. Soft sprites lay down light
// around the denser filament and rim samples in the same geometry buffer.
export const sculptureVertex = `
attribute vec4 position, optics;
uniform float time,scale,night;
uniform vec2 tilt;
varying vec4 tint;
varying float glow;
uniform mediump float mesh;
varying vec4 horizon;
varying vec2 level;
mat2 turn(float a){return mat2(cos(a),sin(a),-sin(a),cos(a));}
float bell(float x){return exp(-x*x);}
void main() {
  vec3 p=position.xyz;
  float m=position.w,t=optics.w,k=optics.z;
  float opacity=optics.y, diameter=abs(optics.x);
  horizon=optics;
  level=vec2(m,night);
  glow=optics.x<0.?1.:0.;
  vec2 angle=tilt;
  if(m==1.){
    angle.x=angle.x*1.4+.105*sin(time*.49);
    angle.y=angle.y*.92+.042*sin(time*.7);
    float clock=fract(.123*time+.57);
    float sweep=clock*1.42-.16;
    float pulse=bell((t-sweep)*12.);
    float nearSide=smoothstep(-440.,410.,p.z);
    float shimmer=sin(25.*t-2.2*time+position.z*.02);
    // A few gaps in receiver coverage dissolve from left to right.
    float gap=bell((t-.22)*43.)+bell((t-.51)*32.)+bell((t-.76)*48.);
    float missing=gap*.83*smoothstep(sweep-.04,sweep+.04,t)*smoothstep(0.,.13,clock);
    opacity*=1.-.98*missing;
    if(k>=0.)p.y+=missing*26.*sin(p.x*8.+p.z*3.);
    opacity*=.66+.34*smoothstep(0.,.17,min(t,1.-t));
    if(k<0.){
      float spark=bell((t-sweep)*85.);
      float done=1.-smoothstep(sweep-.04,sweep+.03,t);
      float reveal=done*(1.-smoothstep(.9,1.,clock));
      opacity*=.55+.45*reveal+.72*pulse+spark;
      diameter+=spark*(glow>.5?31.:6.);
      diameter*=1.+.34*pulse;
      k-=.32*pulse;
    }else{
      if(diameter>3.7 && diameter<4.){
        p.xy+=vec2(sin(time*1.15+p.z),cos(time*.9+p.x))*(3.+8.*pulse);
      }
      opacity*=(.85+.23*nearSide)*(.96+.14*shimmer+.51*pulse)*(1.2-.2*night);
      k+=.25*nearSide+.16*pulse-.12;
      diameter*=.97+.07*shimmer+.17*pulse;
    }
  }
  if(m>=6. && m<=8.){
    float pulse=fract(time*.24+.39);
    float d=length(p.xy-vec2(-275.,104.));
    p.y+=9.*sin(time*1.03+.004*p.x);
    p.x+=.014*(p.x+275.)*sin(time*1.24+.004*p.y);
    if(mesh>.5)horizon.w=m==8.?bell((t-.09-.56*pulse)*14.):bell((d-490.*(1.-pulse))*.012);
    if(m==6.)opacity*=1.+.88*bell((d-180.*(1.-pulse))* .046);
    if(m==7.)opacity*=1.+.8*bell((d-550.*(1.-pulse))*.016);
    if(m==8.){
      float signal=bell((t-.09-.56*pulse)*15.);
      if(glow>.5){k=-1.;opacity*=1.68*signal;}
      else if(k==.74){k=-1.09;opacity*=.18+.64*signal;diameter+=3.*signal;}
    }
    angle*=.93;
  }
  if(m>=9. && m<=12.){
    angle.x+=.085*sin(time*.38);
    if(m==9.)opacity*=.82+.18*sin(p.x*.018+p.y*.021+time*1.5);
    if(m==11. && diameter<10.)opacity*=.75+2.1*bell((t-fract(time*.29+p.x*.00049))*7.);
    if(m==12.){
      float pulse=bell((t-fract(time*.194+.2))*18.);
      diameter+=pulse*2.8;opacity*=.8+.61*pulse;
    }
  }
  if(m!=13.){
    p.xz=turn(-angle.x)*p.xz;
    p.yz=turn(-angle.y)*p.yz;
  }
  if(m==10. && mesh>.5)horizon.xyz=p/428.;
  if(m>=9. && m<=12.)opacity*=smoothstep(-17.,14.,p.z);
  vec3 deep=mix(vec3(.034,.135,.37),vec3(.025,.233,.78),night);
  vec3 cool=mix(vec3(.02,.48,.73),vec3(.17,.735,1.),night);
  vec3 white=mix(vec3(.022,.225,.54),vec3(.91,1.,1.),night);
  vec3 color=mix(deep,cool,clamp(k,0.,1.));
  color=mix(color,white,smoothstep(.92,1.56,k));
  if(k<0.)color=mix(vec3(.92,.289,.026),vec3(1.,.48,.058)+vec3(0.,.43,.62)*smoothstep(1.,1.82,-k),night);
  if(glow>.5)opacity*=mix(.32,1.,night);
  float px=diameter*scale;
  gl_PointSize=mesh>.5?1.:max(px,1.65);
  tint=vec4(color,opacity*min(1.,px*px/2.72));
  gl_Position=vec4(p.x/768.,-p.y/512.,-p.z/1024.,1.);
}`;
export const sculptureFragment = `
#extension GL_OES_standard_derivatives : enable
precision highp float;
varying vec4 tint;
varying float glow;
uniform mediump float mesh;
varying vec4 horizon;
varying vec2 level;
float band(float x,float thickness){
  float w=max(fwidth(x),.0001);
  float dist=abs(fract(x+.5)-.5);
  return (1.-smoothstep(max(0.,thickness-.5)*w,(thickness+.5)*w,dist))*min(1.,.31/w);
}
float gauss(float x){return exp(-x*x);}
vec4 cell(vec2 uv){
  bool soma=level.x<6.5;
  bool axon=level.x>7.5;
  float action=horizon.w;
  float angle=atan(uv.y,uv.x);
  float r=length(uv);
  float fresnel,shine,fibre;
  if(soma){
    float edge=horizon.z;
    float gap=min(length(uv-vec2(-.70,-1.16)),length(uv-vec2(.568,-1.16)));
    gap=min(gap,min(length(uv-vec2(1.38,.60)),length(uv-vec2(-.55,1.31))));
    gap=min(gap,length(uv-vec2(-1.28,-.20)));
    float joint=smoothstep(.05,.4,gap);
    fresnel=pow(edge,7.)*joint;
    float spiral=angle*1.91+6.6*log(.26+r);
    float spot=gauss((uv.x+.4)*2.8)*gauss((uv.y+.47)*3.9);
    shine=spot*.88+gauss((edge-.96)*13.)*.25*joint+gauss(r*5.)*.33+.41*gauss((r-.29)*5.)*pow(.5+.5*cos(3.*angle+8.*r),3.)+.22*(1.-joint);
    fibre=band(spiral,.52)*(.12+.44*gauss(r*1.86))+.095*band(edge*16.,.45);
  }else{
    float side=uv.y;
    fresnel=pow(abs(side),4.);
    shine=.44*gauss((side+.62)*5.)+.28*gauss((side+.36)*6.);
    fibre=axon?.26*band(uv.y*2.4,.42):.14*band(uv.y*1.5,.55);
    if(axon)shine+=.38*gauss((fract((uv.x-.035)*4.47)-.056)*15.);
  }
  float glint=.82*shine+.68*fresnel+.28*action;
  vec3 day=mix(vec3(.095,.4,.76),vec3(.77,.92,1.),min(1.,glint+fibre));
  day=mix(day,vec3(.03,.2,.47),.74*fresnel);
  vec3 night=vec3(.008,.10,.28)+vec3(.07,.56,.76)*(glint+fibre);
  night+=vec3(.58,.32,.14)*smoothstep(.55,1.22,glint);
  if(axon){
    day=mix(day,vec3(1.,.47,.12),action*gauss(uv.y*1.96));
    night+=vec3(.11,.08,.14)*action;
    night=mix(night,vec3(1.,.37,.025),action*gauss(uv.y*1.88));
  }
  return vec4(mix(day,night,level.y),soma?.96:.92);
}
vec4 ocean(vec2 uv){
  if(horizon.z<0.)discard;
  float rim=pow(1.-max(0.,horizon.z),2.);
  float sun=gauss((uv.x+.59)*3.)*gauss((uv.y+.76)*4.);
  float west=gauss((uv.x+.82)*2.7);
  float east=gauss((uv.x-.86)*4.);
  float arc=gauss((horizon.z-.12)*14.);
  vec3 day=vec3(.89,.945,1.)-vec3(.49,.27,.05)*(rim+.46*sun+.08*east);
  vec3 night=vec3(.005,.065,.155)+vec3(.01,.05,.125)*(west+east);
  night+=vec3(.016,.31,.69)*rim+vec3(.03,.18,.46)*sun;
  night+=vec3(.61,.79,.88)*sun*(rim+.17*arc);
  return vec4(mix(day,night,level.y),1.);
}
void main(){
  if(mesh>.5){
    if(level.x<8.5)gl_FragColor=cell(horizon.xy);
    else gl_FragColor=ocean(horizon.xy);
    return;
  }
  float d=length(gl_PointCoord-.5);
  float a=glow>.5?exp(-20.*d*d):1.-smoothstep(.17,.5,d);
  gl_FragColor=vec4(tint.rgb,min(1.,tint.a*a));
}`;
