function e(e){let t=e.querySelector(`canvas`),n=t.getContext(`2d`);if(!n)return;let r=[...e.querySelectorAll(`.node`)].map(e=>({el:e,label:e.querySelector(`span`),halfWidth:0,left:0,top:0,x:0,y:0})),i=e.querySelector(`.motion`),a=matchMedia(`(prefers-reduced-motion: reduce)`),{sin:o,cos:s,PI:c,min:l,max:u,exp:d}=Math,f=c*2,p=2.65,m=(e,t)=>d(-((e/t)**2)),h=23,g=()=>(h=h*16807%2147483647)/2147483647,_=Array.from({length:360},()=>[g(),g(),g(),g()]),v=Array.from({length:2200},()=>[g()*f,g(),g(),g()]),y=Array.from({length:120},()=>[g()*f,g(),g()]),b=0,x=0,S=0,C=0,w=0,T=0,E=0,D=.65,O=0,k=0,A=0,j=-1,M=-1,N=!1,P=!1,F=a.matches,I=``,L=!1;function R(){!k&&P&&!document.hidden&&(k=requestAnimationFrame(K))}function z(){A=0,R()}function B(){let i=l(devicePixelRatio||1,2);b=e.clientWidth,x=e.clientHeight,S=.5*b,C=.47*x,T=b*(b<520?.38:.36),E=.35*x,w=l(b*.163,x*.165),t.width=Math.round(b*i),t.height=Math.round(x*i),n.setTransform(i,0,0,i,0,0);for(let e of r)e.halfWidth=e.label.offsetWidth/2,e.left=e.el.offsetLeft,e.top=e.el.offsetTop;z()}function V(){I=getComputedStyle(e).getPropertyValue(`--bg`).trim(),L=document.documentElement.dataset.theme===`dark`,R()}function H(e){F=e,i.hidden=!1,i.toggleAttribute(`data-paused`,F),i.ariaLabel=i.title=F?i.dataset.play:i.dataset.pause,z()}function U(e,t,r,i,a){n.globalAlpha=a,n.fillStyle=i,n.beginPath(),n.arc(e,t,r,0,f),n.fill()}function W(e,t,r,i,a){let o=n.createRadialGradient(e,t,0,e,t,r);o.addColorStop(0,i),o.addColorStop(1,i+`00`),n.globalAlpha=a,n.fillStyle=o,n.fillRect(e-r,t-r,2*r,2*r)}function G(e,t,r,i,a,o=1){n.strokeStyle=i,n.globalAlpha=a,n.lineWidth=o,n.beginPath(),n.ellipse(S,C,e,t,r,0,f),n.stroke()}function K(e){if(k=0,!P||document.hidden||!b||!x)return;if(!F&&A&&e-A<1e3/48){R();return}let t=F||!A?0:l(.08,(e-A)/1e3);A=e,D+=t;let i=M>=0?M:j;i<0&&!N&&(O+=t*f/92);let a=D%p,d=m(a-.38,.14)+.46*m(a-.75,.13),h=w*(1-.058*m(a-.14,.1)+.103*d+.016*o(f*a/p)),g=L?`#70adff`:`#205acf`,z=L?`#4ee2ec`:`#009ebc`,B=L?`#ffbf70`:`#f58132`,V=L?`#b9a0ff`:`#7758da`,H=[z,g,V,B],K=H[Math.floor(D/p)%H.length],q=(a-.32)/1.7,J=m(q-1,.102)+.35*m(q-1.19,.08);n.clearRect(0,0,b,x),W(S,C,2.34*w,g,L?.17:.066);for(let[e,t,n,r]of _){let i=l(1,e*9,(1-e)*9,t*9,(1-t)*9);U(e*b,t*x,.3+n**5*1.35,r>.92?B:g,i*(.19+.14*o(D+r*31)+.18*n))}for(let e of[0,.2]){let t=q-e;if(t<=0||t>=1.16)continue;let r=w+(T-w)*t,i=w+(E-w)*t,a=l(1,t*6,(1.16-t)*4)*(e?.52:1);n.save(),n.translate(S,C),n.scale(r,i);let c=n.createRadialGradient(0,0,.79,0,0,1.05);c.addColorStop(0,K+`00`),c.addColorStop(.76,K),c.addColorStop(1,K+`00`),n.globalAlpha=.13*a,n.fillStyle=c,n.fillRect(-1.05,-1.05,2.1,2.1),n.restore(),G(r,i,0,K,.51*a,1.25),G(r*.974,i*.974,0,K,.25*a,.65);for(let[e,t,n]of y){let c=1-.073*t*t;U(S+r*c*s(e),C+i*c*o(e),.4+n,K,.75*a*n)}}G(T,E,0,g,.25,.9),n.setLineDash([1.5,6]),G(T*1.055,E*1.055,0,g,.31,.8),n.setLineDash([]);for(let e of[-1,1]){let t=e*.32,n=T*.96,r=E*.77;G(n,r,t,g,.13,.8);let i=e*D*.095+e*2.5;U(S+n*s(i)*s(t)-r*o(i)*o(t),C+n*s(i)*o(t)+r*o(i)*s(t),2,e>0?B:z,.85)}r.forEach((e,t)=>{let a=O-c/2+f*t/r.length,d=T*s(a),p=E*o(a),m=e.x=S+d,h=e.y=C+p,_=t===i,v=_?B:K;e.el.style.transform=`translate(-50%,-50%) translate(`+(m-e.left)+`px,`+(h-e.top)+`px)`;let y=e.halfWidth-(b<520?8:0);e.label.style.transform=`translateX(`+(u(y,l(b-y,m))-m)+`px)`;let x=S+d*.55-p*.14,k=C+p*.55+d*.14;if(n.globalAlpha=_?.8:.26,n.lineWidth=_?1.6:.9,n.strokeStyle=_?v:g,n.beginPath(),n.moveTo(S,C),n.quadraticCurveTo(x,k,m,h),n.stroke(),q>0&&q<1.1){let e=w/Math.hypot(d,p);for(let t=0;t<18;t++){let n=e+(1-e)*(q-t*.009);n>1||U(S*(1-n)**2+2*x*n*(1-n)+m*n*n,C*(1-n)**2+2*k*n*(1-n)+h*n*n,t===0?2.25:1.35,v,(1-t/18)*.95)}}let A=b<500?21:l(29,b*.012+17);W(m,h,A*2.1,v,(_?.36:.14)+J*.32),U(m,h,A*.94,I,.94),W(m,h,A,v,.07+.16*J),n.strokeStyle=_?v:g,n.lineWidth=1,n.globalAlpha=(_?.76:.32)+.2*J;let j=a+D*.29;for(let e of[j,j+c])n.beginPath(),n.arc(m,h,A,e,e+2.18),n.stroke();U(m+A*s(j),h+A*o(j),1.8,v,.96),J>.01&&(n.strokeStyle=v,n.globalAlpha=.7*J,n.beginPath(),n.arc(m,h,A*(1+(q-.8)*1.22),0,f),n.stroke())}),U(S,C,h*.89,I,1),W(S,C,h*1.25,K,.075+.14*d);let Y=(e,t)=>h*(1+.075*o(3*e-.78*D+t*4.4)+.05*s(5*e+D*.54-t*3.2)+.038*o(2*e+D*.45)+.018*o(9*e-D+t*2)),X=n.createLinearGradient(S-w,C+w,S+w,C-w);X.addColorStop(0,g),X.addColorStop(.33,z),X.addColorStop(.62,g),X.addColorStop(1,V);for(let e=0;e<30;e++){n.strokeStyle=e%7==1?K:X,n.lineWidth=e%7==1?1.12:.64,n.globalAlpha=(L?.34:.25)+.18*d,n.beginPath();for(let t=0;t<=200;t++){let r=f*t/200,i=Y(r,e/29);n.lineTo(S+i*s(r),C+i*o(r))}n.closePath(),n.stroke()}for(let[e,t,n,r]of v){let i=e+D*(.064+.082*t),a=Y(i,t)+h*((1.35+.74*d)*(n-.5)**3+.05*(r-.5)),c=r<.075?B:r<.32?K:t<.34?z:t<.84?g:V;U(S+a*s(i),C+a*o(i),.3+r**3*(w>80?1.32:.75),c,.22+n*.66)}F||R()}e.addEventListener(`pointermove`,t=>{if(t.pointerType===`touch`)return;let n=e.getBoundingClientRect(),i=t.clientX-n.left,a=t.clientY-n.top;N=r.some(e=>Math.abs(e.x-i)<e.halfWidth+14&&a>e.y-48&&a<e.y+80)}),e.addEventListener(`pointerleave`,()=>{N=!1}),r.forEach(({el:e},t)=>{e.addEventListener(`pointerenter`,()=>{j=t,R()}),e.addEventListener(`pointerleave`,()=>{j=-1,R()}),e.addEventListener(`focus`,()=>{M=t,R()}),e.addEventListener(`blur`,()=>{M=-1,R()})}),i.addEventListener(`click`,()=>H(!F)),a.addEventListener(`change`,()=>H(a.matches)),new ResizeObserver(B).observe(e),document.fonts.ready.then(B),new IntersectionObserver(([e])=>{P=e.isIntersecting,z()}).observe(e),new MutationObserver(V).observe(document.documentElement,{attributes:!0,attributeFilter:[`data-theme`]}),document.addEventListener(`visibilitychange`,z),V(),H(F)}var t=`(function(){let{abs:e,cos:t,sin:n,PI:r,sign:i,pow:a,hypot:o}=Math,s=2*r;function c(){let r=[],c=418,l=!0,u=()=>(c=c*16807%2147483647)/2147483647;function d(e,t,n,i,a){r.push(e,t,n,(l?10:0)+i+Math.max(.001,Math.min(.999,a)))}function f(r,s,c,f,p=0){let[m,h,g]=r,[_,v,y]=s,[b,x,S]=c,C=f===0?.0105:.008,w=[0,0,0],T=t(p),E=n(p);for(let t=0;t<3;t++){let n=(t+1)%3,r=(t+2)%3,c=Math.ceil(2*s[n]/C),p=Math.ceil(2*s[r]/C);for(let s of[-1,1]){w[t]=s;for(let t=0;t<p;t++)for(let s=0;s<c;s++){w[n]=2*(s+.5+.23*(u()-.5))/c-1,w[r]=2*(t+.5+.23*(u()-.5))/p-1;let C=a(e(w[0])**b+e(w[1])**x+e(w[2])**S,-1/b),D=w[0]*C,O=w[1]*C**(b/x),k=w[2]*C**(b/S),A=i(D)*b*e(D)**(b-1)/_,j=i(O)*x*e(O)**(x-1)/v,M=i(k)*S*e(k)**(S-1)/y,N=o(A,j,M),P=(-.43*(T*A-E*j)-.72*(E*A+T*j)+.54*M)/N,F=(1-e(M/N))**3,I=.34+.55*P+.29*F+(u()-.5)*.18,L=m+_*D*T-v*O*E,R=h+_*D*E+v*O*T,z=g+y*k;if(d(L,R,z,f,I),f===0&&u()<.065&&(!l||z<.205)){let e=.085*u()**2;d(L+A/N*e,R+j/N*e,z+M/N*e,8,u())}}}}}let p=[2,2,2],m=[3.5,3.5,3.5],h=[6,2,2];f([0,-.222,0],[.468,.309,.312],m,0),f([0,-.22,.228],[.428,.259,.131],m,2),f([0,-.22,.242],[.411,.24,.134],m,1);for(let e of[-1,1]){f([e*.157,-.214,.378],[.034,.081,.014],[2,3.2,2],5),f([e*.461,-.205,-.012],[.061,.17,.17],h,2),f([e*.506,-.205,-.012],[.033,.15,.15],h,3),f([e*.531,-.205,-.012],[.033,.128,.128],h,0),f([e*.557,-.205,-.012],[.019,.087,.087],h,2),f([e*.574,-.205,-.012],[.012,.05,.05],h,4);for(let r=0;r<24;r++){let i=r*s/24;d(e*.564,-.205+.106*t(i),-.012+.106*n(i),2,.12)}}f([.277,-.499,-.055],[.055,.044,.055],[2,5,2],2),f([.277,-.57,-.055],[.012,.083,.012],[2,6,2],2),f([.277,-.656,-.055],[.038,.038,.038],p,3),f([.277,-.656,-.03],[.023,.023,.02],p,4),l=!1,f([0,.111,0],[.147,.093,.147],[2,6,2],2),f([0,.128,0],[.152,.016,.152],[2,6,2],3),f([0,.314,0],[.288,.19,.23],[2.5,2.8,2.5],0),f([0,.31,.204],[.184,.086,.045],m,2);for(let e=-16;e<=16;e++){let n=.005+.052*Math.exp(-e*e/53)*t(e*.81)**2;for(let t=-n;t<=n;t+=.004)d(e*.009,.31+t,.251-.012*(e/16)**4,6,n*14)}for(let e of[-1,1]){let t=-e*.36;f([e*.293,.249,0],[.076,.076,.084],p,2),f([e*.369,.318,.002],[.082,.151,.091],[2,2.7,2],0,t),f([e*.401,.405,.002],[.071,.017,.079],[2,6,2],3,t),f([e*.413,.436,.002],[.058,.043,.063],p,2,t)}f([0,.491,0],[.141,.034,.141],[2,5,2],2),f([0,.513,0],[.109,.02,.109],[2,5,2],4);for(let e=0;e<16;e++)for(let r=0;r<360;r++){let i=r*s/360,a=.105+e*.044;d(a*t(i),.635,a*.165*n(i),7,e/16)}return new Float32Array(r)}let l=c();self.postMessage(l,{transfer:[l.buffer]})})();`,n=typeof self<`u`&&self.Blob&&new Blob([`(self.URL || self.webkitURL).revokeObjectURL(self.location.href);`,t],{type:`text/javascript;charset=utf-8`});function r(e){let r;try{if(r=n&&(self.URL||self.webkitURL).createObjectURL(n),!r)throw``;let t=new Worker(r,{name:e?.name});return t.addEventListener(`error`,()=>{(self.URL||self.webkitURL).revokeObjectURL(r)}),t}catch{return new Worker(`data:text/javascript;charset=utf-8,`+encodeURIComponent(t),{name:e?.name})}}var{sin:i,cos:a,exp:o,min:s,max:c,sqrt:l,hypot:u}=Math,d=1.17,f=1.04,p=.81;function m(e,t){let n=(n,r,i,a)=>o(-(((e-n)/i)**2+((t-r)/a)**2)),r=e+.13*i(4*t)+.053*i(6*e+3*t);return .28*(r*r+t*t)+.75*n(-.54,-.35,.28,.52)+.37*n(-.32,-.52,.23,.44)+.57*n(.67,.02,.28,.37)+.65*n(.37,-.42,.32,.41)-.66*n(.06,.22,.55,.43)+.28*n(-.4,.5,.31,.29)+.15*i(r*9+3*t)*a(8*t)+.04*a(16*r+9*t)*i(15*t)}var h=[[1,0],[1,1],[0,1],[-1,1],[-1,0],[-1,-1],[0,-1],[1,-1]];function g(){let e=new Float32Array(405e3),t=new Uint16Array(301056),n=1/0,r=-1/0,i=0;for(let a=0;a<=224;a++)for(let o=0;o<=224;o++){let l=2*o/224-1,u=2*a/224-1,f=a*225+o,h=m(l,u);n=s(n,h),r=c(r,h),e[8*f]=d*l,e[8*f+1]=h,e[8*f+2]=u,e[8*f+3]=h-p,o<224&&a<224&&(t[i++]=f,t[i++]=f+225,t[i++]=f+1,t[i++]=f+1,t[i++]=f+225,t[i++]=f+225+1)}for(let t=0;t<e.length;t+=8)e[t+1]=((e[t+1]-n)/(r-n)-.5)*f;for(let t=0;t<=224;t++)for(let n=0;n<=224;n++){let r=8*(t*225+n),i=r-(n?8:0),a=r+(n<224?8:0),o=r-(t?1800:0),d=r+(t<224?1800:0),f=(e[i+1]-e[a+1])/(e[a]-e[i]),p=(e[o+1]-e[d+1])/(e[d+2]-e[o+2]),m=u(f,1,p),g=f/m,_=1/m,v=p/m;e[r+4]=g,e[r+5]=_,e[r+6]=v;let y=0;for(let[i,a]of h){let o=0;for(let u=5;u<=80;u*=2){let d=n+i*u,f=t+a*u;if(d<0||f<0||d>224||f>224)break;let p=8*(f*225+d),m=e[p]-e[r],h=e[p+1]-e[r+1],y=e[p+2]-e[r+2],b=s(1,s(d,f,224-d,224-f)/(u*.67)),x=(g*m+_*h+v*y)/l(m*m+h*h+y*y);o=c(o,b*b*(3-2*b)*x)}y+=o}e[r+7]=1-.085*y}return{data:e,indices:t}}var _=`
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
  vSurface=vec4(position.x/${d},position.z,position.y/${f}+.5,position.w);
  vec3 p=view(position.xyz,rot);
  // Fixed gallery framing at the website's 3:2 aspect ratio.
  gl_Position=vec4((p.xy-vec2(0.,.10525))*vec2(.64505,.96758),-p.z*.3,1.);
}`,v=`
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
}`,y=`/_astro/land.CefsnKI6.bin`,{sin:b,cos:x,PI:S,exp:C,abs:w,sqrt:T,hypot:E,max:D,min:O}=Math,k=S*2,A=e=>C(-e*e),j=(e,t,n)=>e+(t-e)*n,M=class{seed=913;values=[];random(){return(this.seed=this.seed*16807%2147483647)/2147483647}add(e,t,n,r,i,a,o,s=0){this.values.push(e-768,t-512,n,r,i,a,o,s)}glow(e,t,n,r,i,a,o=0,s=0){this.add(e,t,n,s,-r,i,a,o)}batches=[];first=0;batch(e){let t=this.values.length/8;this.batches.push({mesh:e,first:this.first,count:t-this.first}),this.first=t}finish(){return this.batches.length||this.batch(!1),{data:new Float32Array(this.values),batches:this.batches}}},N=[[0,0],[1,0],[0,1],[1,0],[1,1],[0,1]];function P(e,t,n,r=!1){let i=r?1.85:6.8,a=t(0),o=e.random()*i;for(let s=1;s<=900;s++){let c=t(s/900),l=E(c[0]-a[0],c[1]-a[1],c[2]-a[2]);for(;o<l;o+=i){let t=o/l,i=(s-1+t)/900,u=j(a[0],c[0],t),d=j(a[1],c[1],t),f=j(a[2],c[2],t),p=.54+.46*e.random(),m=.29+.46*p+.31*n;if(r)e.add(u,d,f,1,4.4,.68,-1.12,i),s%3==0&&e.glow(u,d,f,38,.09,-1,i,1);else if(e.add(u,d,f,1,3.91+1.94*p,(.29+.48*n)*p,m,i),n>.75&&s%3==0&&e.glow(u,d,f,31,.078,.72,i,1),e.random()<.16){let t=()=>(e.random()-.5)*39;e.add(u+t(),d+t(),f+t(),1,3.8,.32,.87,i)}}o-=l,a=c}}function F(e){for(let t of[-1,1]){function n(e,n){let r=1128*(e-.5),i=r-t*(197+27*n),a=t<0?73:127,o=E(a,i*(t<0?.795:.76),176*(n+.28))-a,s=299*n;return[768+r+86*n,t*43+253+o+95*n-36*e,s]}for(let t=0;t<=68;t++){let r=t/34-1;P(e,e=>n(e,r),t===0||t===68?1.1:t%8==0?1.18:.28+.28*A(r*1.4))}t<0&&P(e,e=>n(e,.61),1,!0)}}function I(e,t){let n=1-t,r=r=>n*n*n*e[0][r]+3*n*n*t*e[1][r]+3*n*t*t*e[2][r]+t*t*t*e[3][r];return[r(0),r(1),r(2)]}function L(e){let t=[364,417,0],n=[596,416,30],r=[744,707,0],i=[392,824,10],a=[257,575,-10],o=[[[383,402,0],[446,501,25],[521,508,20],[582,408,30]],[[610,424,30],[540,525,0],[648,664,0],[747,698,0]],[[741,716,0],[608,673,20],[461,684,0],[403,827,10]],[[381,821,10],[443,647,0],[356,594,0],[257,588,-10]],[[257,562,-10],[376,568,0],[384,475,0],[345,432,0]]],s=[];for(let e of o)for(let t=0;t<=78;t++)s.push(I(e,t/78));let c=[492,608,129];function l(e,t){let n=s[e%s.length];return[j(c[0],n[0],t),j(c[1],n[1],t),129*T(1-t*t)+n[2]*t]}for(let t=0;t<s.length;t++)for(let n=0;n<18;n++)for(let[r,i]of N){let a=(n+i)/18,o=l(t+r,a);e.add(...o,6,(o[0]-492)/183,(o[1]-608)/165,a,a)}let u=[],d=[];function f(t,n,r,i=!0,a=!1){let o=a?168:48,s=[],c=a?12:6;for(let e=0;e<=o;e++){let i=e/o,[l,u,f]=I(t,i),[p,m]=I(t,i+.001),h=Math.atan2(m-u,p-l),g=j(n,r,i**.69);if(a)for(let e of[.14,.363,.592]){let t=w(i-e)/.106;t<1&&(g+=16*(1-t**6)**.4)}let _=[];for(let e=0;e<=c;e++){let t=e/c*S;_.push([l+b(h)*g*x(t),u-x(h)*g*x(t),f+g*b(t)])}s.push(_),a&&d.push({p:[l,u,f+g+2],t:i})}for(let t=0;t<o;t++)for(let r=0;r<c;r++)for(let[i,l]of N){let u=(t+i)/o,d=(r+l)/c;e.add(...s[t+i][r+l],a?8:7,u,x(S*d),n,u)}i&&u.push(t[3])}let p=(e,t,n,r,i,a=2)=>f([e,t,n,r],i,a,a<=3),m=[384,155,76],h=[606,183,-54],g=[t,[272,320,0],[299,222,75],m];f(g,24,7,!1),p(m,[423,118,90],[378,108,103],[396,54,110],9),p(m,[391,79,84],[360,112,103],[362,68,139],6),p(m,[401,109,72],[422,120,93],[427,89,89],7),p(I(g,.53),[352,195,0],[450,246,35],[480,128,20],11);let _=[I(g,.27),[239,321,-55],[227,199,-90],[171,210,-68]];f(_,12,2),p(I(_,.22),[213,286,-34],[176,196,12],[114,240,36],6);let v=[t,[300,290,-20],[544,238,-110],h];f(v,21,9,!1),p(h,[667,115,-54],[701,195,-60],[760,110,-70],10),p(h,[670,156,-50],[744,157,0],[795,183,10],9),p(I(v,.52),[501,249,24],[623,320,69],[728,263,109],10);let y=[t,[257,357,0],[204,395,32],[63,345,75]];f(y,19,2),p(I(y,.39),[182,364,69],[158,277,105],[74,273,109],10),p(I(y,.54),[151,397,60],[177,455,73],[100,440,99],6);let C=[n,[644,348,39],[687,488,32],[804,396,-35]];f(C,14,2),p(I(C,.48),[740,447,33],[740,412,35],[832,443,50],7),p(a,[165,540,-50],[115,618,-66],[58,611,-90],13),p(a,[164,553,-20],[217,496,48],[156,483,51],10);let E=[a,[187,603,-7],[239,672,0],[134,687,44]];f(E,11,2),p(I(E,.55),[221,688,-46],[277,678,-60],[209,740,-40],7),p(i,[367,870,-12],[337,879,-40],[299,918,-49],11),p(i,[386,876,30],[380,911,88],[366,929,93],8);let D=[1287,908,-70];f([r,[954,758,109],[1123,912,-63],D],9,4,!1,!0),p(D,[1372,893,-80],[1376,820,-56],[1407,818,-30],6),p(D,[1358,905,-58],[1400,830,-52],[1465,844,0],7),p(D,[1370,908,-48],[1381,882,33],[1448,916,92],6),p(D,[1366,917,-45],[1361,953,-69],[1394,954,-100],5),e.batch(!0);for(let[t,n,r]of u)e.glow(t,n,r,47,.39,1,1,7),e.add(t,n,r,7,13,1,1.27,1);for(let{p:t,t:n}of d)e.add(...t,8,4.6,.68,.74,n),e.glow(...t,64,.057,.3,n,8);for(let t=0;t<1800;t++){let t=Math.floor(e.random()*s.length),n=T(e.random()),r=l(t,n);e.add(...r,6,2.6+.7*e.random(),.21+.22*e.random(),.93,n)}e.glow(...c,103,.32,1,0,6),e.batch(!1)}function R(e,t){let n=(e,n)=>{let r=Math.floor((e/k+.5)*720),i=Math.floor((.5-n/S)*360)*720+(r+720)%720;return t[i>>3]&128>>i%8},r=.333;function i(e,t){let n=e-.787,i=x(t)*x(n),a=-b(t);return[x(t)*b(n),a*x(r)+i*b(r),i*x(r)-a*b(r)]}for(let t=0;t<32;t++)for(let n=0;n<128;n++)for(let[r,i]of N){let a=(n+r)*k/128,o=(t+i)*1.94/32;e.add(768+428*b(o)*x(a),512+428*b(o)*b(a),428*x(o),10,0,0,0)}e.batch(!0);for(let t=0;t<303;t++){let r=S*((t+.5)/303-.5),a=Math.ceil(606*x(r));for(let t=0;t<a;t++){let o=k*((t+.37*e.random())/a-.5),[s,c,l]=i(o,r+.005*(e.random()-.5));if(l<-.28)continue;let u=O(1,D(0,(.31-s-.14*c)*3));if(!n(o,r)||e.random()>u)continue;let d=!n(o+.018,r)||!n(o,r-.018);e.add(768+428*s,512+428*c,428*l,9,d?4.8:4.05,d?.86:.42+.41*e.random(),d?1.48:.65+.67*e.random(),s)}}for(let t=0;t<900;t++){let n=t/900;for(let t=-6;t<12;t++){let[r,a,o]=t<0?i(k*n-S,(t+3)*S/8):i(t*S/6-S,S*(n-.5));o<-.03||r>.46||e.add(768+428*r,512+428*a,428*o,10,2.8,.26,.75,r)}}let a=(e,t)=>T(D(0,183184-(e-768)**2-(t-512)**2)),o=[[961,186],[1100,297],[1014,360],[1144,498],[911,522],[1028,717],[851,832],[752,283],[720,475],[786,723],[887,92],[1149,671],[698,928],[954,864],[1190,450]];for(let[t,n,r,i]of[[0,1,-18,12],[0,2,-40,24],[1,2,10,9],[1,3,-44,30],[2,3,21,20],[2,4,18,18],[3,4,40,19],[3,5,41,40],[4,5,-30,25],[5,6,26,17],[4,6,-95,23],[0,7,64,25],[2,7,24,14],[4,8,25,9],[5,9,33,22],[0,10,4,10],[3,11,38,28],[5,11,-15,20],[6,12,-16,23],[6,13,3,18],[3,14,-6,14]]){let[s,c]=o[t],[l,u]=o[n],d=E(l-s,u-c),f=Math.ceil(d*.72);for(let t=0;t<23;t++){let o=(t-11)/11,p=.46+.58*w(o)**3+(t%6==0?.43:0);for(let t=0;t<=f;t++){let m=t/f,h=4*m*(1-m)*(r+o*i*(.6+.8*m))/d,g=j(s,l,m)+(u-c)*h,_=j(c,u,m)-(l-s)*h,v=a(g,_);if(!v)continue;let y=n<7?1:1-m*m;e.add(g,_,v,11,3.1,.15*p*y,.48+.52*w(o),m)}}}o.slice(0,7).forEach(([t,n],r)=>{let i=a(t,n),o=r===2?-1.6:1.55;e.glow(t,n,i,94,.25,o,r,11),e.glow(t,n,i,38,.59,o,r,11),e.add(t,n,i,11,15,1,o,r)});let s=[403,692,a(403,692)];for(let t=1;t<=862;t++){let n=t/862,r=403+611*n,i=692-332*n+18*b(n*S*4)-40*A((n-.235)*15)*b(191*n),o=a(r,i)+2,c=Math.ceil(E(r-s[0],i-s[1])/1.5);for(let t=1;t<=c;t++){let a=t/c;e.add(j(s[0],r,a),j(s[1],i,a),j(s[2],o,a),12,3.7,.53,-1.1,n)}t%5==0&&e.glow(r,i,o,39,.129,-1,n,12),s=[r,i,o]}for(let t=0;t<2e3;t++){let n=k*t/2e3,r=A((n-4.05)*2.5);e.add(768+428*x(n),512+428*b(n),0,13,5,.25+.39*r,.52+r,n),t%4==0&&e.glow(768+428*x(n),512+428*b(n),0,90,.037+.116*r,.38+r,n,13)}e.batch(!1)}async function z(e){let t=new M;if(e===`processing`&&F(t),e===`algorithms`&&L(t),e===`foundation`){let e=await fetch(y);if(!e.ok)throw Error(`Cannot load land mask`);let n=new Uint8Array(await e.arrayBuffer());if(n.length!==32400)throw Error(`Invalid land mask`);R(t,n)}return t.finish()}var B=`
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
}`,V=`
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
}`;function H(){return new Promise((e,t)=>{let n=new r;n.onmessage=({data:t})=>{n.terminate(),e(t)},n.onerror=e=>{n.terminate(),t(e.error??e.message)}})}async function U(e,t){let n=t===`agent`,r=t===`inversion`,i=n||r,a=e.getContext(`webgl`,{alpha:!0,antialias:!n,depth:i});if(!a||!n&&!a.getExtension(`OES_standard_derivatives`))return W(e,t);let o,s,c;try{n?(o=await H(),c=[{mesh:!1,first:0,count:o.length/4}]):r?({data:o,indices:s}=g(),c=[]):{data:o,batches:c}=await z(t)}catch(n){return console.error(n),W(e,t)}let l=a.createProgram(),u=n?`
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
}`:r?_:B,d=n?`
precision mediump float;
varying vec4 tint;
void main(){
  if(length(gl_PointCoord-.5)>.49) discard;
  gl_FragColor=tint;
}`:r?v:V;for(let[e,t]of[[a.VERTEX_SHADER,u],[a.FRAGMENT_SHADER,d]]){let n=a.createShader(e);a.shaderSource(n,t),a.compileShader(n),a.attachShader(l,n)}if(a.linkProgram(l),!a.getProgramParameter(l,a.LINK_STATUS))return console.warn(a.getProgramInfoLog(l)),W(e,t);a.useProgram(l),i&&a.enable(a.DEPTH_TEST),s&&(a.bindBuffer(a.ELEMENT_ARRAY_BUFFER,a.createBuffer()),a.bufferData(a.ELEMENT_ARRAY_BUFFER,s,a.STATIC_DRAW)),r||a.enable(a.BLEND),a.blendFuncSeparate(a.SRC_ALPHA,a.ONE_MINUS_SRC_ALPHA,a.ONE,a.ONE_MINUS_SRC_ALPHA);let f=e=>a.getUniformLocation(l,e),p=f(`time`),m=f(`tilt`),h=f(`night`),y=f(`scale`),b=f(`mesh`),x=a.getAttribLocation(l,`position`);a.bindBuffer(a.ARRAY_BUFFER,a.createBuffer());let S=n?4:8;if(a.bufferData(a.ARRAY_BUFFER,o,a.STATIC_DRAW),a.vertexAttribPointer(x,4,a.FLOAT,!1,S*4,0),!n){let e=a.getAttribLocation(l,`optics`);a.vertexAttribPointer(e,4,a.FLOAT,!1,S*4,16),a.enableVertexAttribArray(e)}a.enableVertexAttribArray(x);let C=matchMedia(`(prefers-reduced-motion: reduce)`),w=0,T=0,E=!1,D=0,O=0,k=0,A=0,j=0,M=-1/0;function N(){E&&!document.hidden&&!T&&(T=requestAnimationFrame(P))}function P(t){if(T=0,!E||document.hidden||!a)return;let r=C.matches;if(!r&&t-w<31){N();return}w=t;let o=n?.21:.11;k+=(D-k)*o,A+=(O-A)*o,a.clear(a.COLOR_BUFFER_BIT|(i?a.DEPTH_BUFFER_BIT:0)),n&&!j&&(j=t);let l=t-j,u=n&&t-M<480?.11*Math.sin(Math.PI*(t-M)/480):0;a.uniform1f(p,r?0:l*.001);let d=document.documentElement.dataset.theme===`dark`;if(a.uniform1f(h,Number(d)),a.uniform2f(m,r?0:k+.042*Math.sin(l*46e-5),r?0:A+u+.03*Math.cos(l*57e-5)),s)a.drawElements(a.TRIANGLES,s.length,a.UNSIGNED_SHORT,0);else for(let e of c)n||(a.uniform1f(b,Number(e.mesh)),a.blendFuncSeparate(a.SRC_ALPHA,d&&!e.mesh?a.ONE:a.ONE_MINUS_SRC_ALPHA,a.ONE,a.ONE_MINUS_SRC_ALPHA)),a.drawArrays(e.mesh?a.TRIANGLES:a.POINTS,e.first,e.count);n&&t===j&&e.setAttribute(`data-live`,``),r||N()}if(new ResizeObserver(()=>{let t=n?Math.max(1.5,Math.min(devicePixelRatio,2)):Math.min(Math.max(2,devicePixelRatio),1500/e.clientWidth);e.width=Math.round(e.clientWidth*t),e.height=Math.round(e.clientHeight*t),a.viewport(0,0,e.width,e.height),a.uniform1f(y,r?t*.93:e.width/(n?625:1536)),N()}).observe(e),new IntersectionObserver(([e])=>{E=e.isIntersecting,N()}).observe(e),new MutationObserver(N).observe(document.documentElement,{attributes:!0,attributeFilter:[`data-theme`]}),C.addEventListener(`change`,N),document.addEventListener(`visibilitychange`,N),n){let t=e.closest(`button`);t.addEventListener(`pointermove`,t=>{if(t.pointerType===`touch`)return;let n=e.getBoundingClientRect();D=.12+.44*((t.clientX-n.left)/n.width-.5),O=.03+.26*((t.clientY-n.top)/n.height-.5)}),t.addEventListener(`pointerleave`,()=>{D=O=0}),t.addEventListener(`click`,()=>{M=performance.now()}),e.addEventListener(`webglcontextlost`,()=>{E=!1,e.removeAttribute(`data-live`)})}else e.addEventListener(`pointermove`,t=>{D=.19*(t.offsetX/e.clientWidth-.5),O=.13*(t.offsetY/e.clientHeight-.5)}),e.addEventListener(`pointerleave`,()=>{D=O=0})}function W(e,t){if(t===`agent`)return;let n=e.cloneNode(!1);n.width=1400,n.height=935,e.replaceWith(n);let r=n.getContext(`2d`),i=new Image;i.onload=()=>{r.clearRect(0,0,n.width,n.height),r.drawImage(i,0,0,n.width,n.height)};let a=()=>{let e=document.documentElement.dataset.theme===`dark`?`-dark`:``;i.src=`/`.replace(/\/$/,``)+`/research/`+t+e+`.webp`};new MutationObserver(a).observe(document.documentElement,{attributes:!0,attributeFilter:[`data-theme`]}),a()}e(document.querySelector(`[data-map]`));var G=document.querySelector(`.atlas .rail`);if(G){let e=[...G.querySelectorAll(`a`)],t=e.map(e=>document.getElementById(e.hash.slice(1))),n=matchMedia(`(max-width: 840px)`),r=-1,i=0;function a(){i=0;let a=0;if(t.forEach((e,t)=>{e.getBoundingClientRect().top<=innerHeight*.4&&(a=t)}),a!==r){r=a;for(let[t,n]of e.entries())t===a?n.setAttribute(`aria-current`,`location`):n.removeAttribute(`aria-current`);if(n.matches){let t=e[a],n=t.parentElement;n.scrollLeft=t.offsetLeft-(n.clientWidth-t.offsetWidth)/2}}}function o(){i||=requestAnimationFrame(a)}document.addEventListener(`scroll`,o,{passive:!0}),window.addEventListener(`resize`,()=>{r=-1,o()}),new ResizeObserver(o).observe(document.body),a();let s=new WeakSet;function c(e){s.has(e)||(s.add(e),U(e,e.dataset.field))}let l=e=>new IntersectionObserver((e,t)=>{for(let n of e)n.isIntersecting&&(t.unobserve(n.target),c(n.target))},{rootMargin:e}),u=l(`200px`);document.querySelectorAll(`canvas[data-field]`).forEach(e=>{if(e.dataset.field!==`agent`)return u.observe(e);if(location.hash===`#agent`)return c(e);l(`0px 0px 850px`).observe(e),document.querySelectorAll(`a[href="#agent"]`).forEach(t=>t.addEventListener(`click`,()=>c(e),{once:!0}))})}