import type { TopicId } from '../data/site';
import { agentCloud, agentVertex, agentFragment, drawAgentFallback } from './agentModel';
import { lossLandscape, lossVertex, lossFragment } from './lossLandscape';
import { sculpture } from './researchSculptures';
import { sculptureVertex, sculptureFragment } from './sculptureShaders';

export async function mountField(canvas: HTMLCanvasElement, topic: TopicId) {
  const robot=topic==='agent';
  const solid=topic==='inversion';
  const depth=robot||solid;
  const gl=canvas.getContext('webgl',{alpha:true,antialias:!robot,depth});
  if (!gl || (!robot && !gl.getExtension('OES_standard_derivatives'))) return staticField(canvas,topic);
  let data:Float32Array, indices:Uint16Array|undefined;
  let batches:{mesh:boolean;first:number;count:number}[];
  try {
    if(robot){
      data=agentCloud();
      batches=[{mesh:false,first:0,count:data.length/4}];
    } else if(solid){
      ({data,indices}=lossLandscape());
      batches=[];
    }
    else ({data,batches}=await sculpture(topic));
  } catch(error) {
    console.error(error);
    return staticField(canvas,topic);
  }
  const program=gl.createProgram()!;
  const vertex=robot?agentVertex:solid?lossVertex:sculptureVertex;
  const fragment=robot?agentFragment:solid?lossFragment:sculptureFragment;
  for(const [type,source] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]] as const) {
    const shader=gl.createShader(type)!;
    gl.shaderSource(shader,source);
    gl.compileShader(shader);
    gl.attachShader(program,shader);
  }
  gl.linkProgram(program);
  if(!gl.getProgramParameter(program,gl.LINK_STATUS)) {
    console.warn(gl.getProgramInfoLog(program));
    return staticField(canvas,topic);
  }
  gl.useProgram(program);
  if(depth) gl.enable(gl.DEPTH_TEST);
  if(indices){
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,indices,gl.STATIC_DRAW);
  }
  if(!solid)gl.enable(gl.BLEND);
  gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
  const loc=(name:string)=>gl.getUniformLocation(program,name);
  const time=loc('time'),tilt=loc('tilt'),night=loc('night'),scale=loc('scale');
  const mesh=loc('mesh'),attr=gl.getAttribLocation(program,'position');
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
  const stride=robot?4:8;
  gl.bufferData(gl.ARRAY_BUFFER,data,gl.STATIC_DRAW);
  gl.vertexAttribPointer(attr,4,gl.FLOAT,false,stride*4,0);
  if(!robot){
    const optics=gl.getAttribLocation(program,'optics');
    gl.vertexAttribPointer(optics,4,gl.FLOAT,false,stride*4,16);
    gl.enableVertexAttribArray(optics);
  }
  gl.enableVertexAttribArray(attr);
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  let last=0, pending=0, visible=false;
  let dx=0,dy=0,tx=0,ty=0;
  function schedule() {
    if(visible && !document.hidden && !pending) pending=requestAnimationFrame(draw);
  }
  function draw(now:number) {
    pending=0;
    if(!visible || document.hidden || !gl) return;
    const still=reduce.matches;
    if(!still && now-last<31) { schedule(); return; }
    last=now;
    tx+=(dx-tx)*.11;
    ty+=(dy-ty)*.11;
    gl.clear(gl.COLOR_BUFFER_BIT | (depth?gl.DEPTH_BUFFER_BIT:0));

    gl.uniform1f(time,still?0:now*.001);
    const dark=document.documentElement.dataset.theme==='dark';
    gl.uniform1f(night,Number(dark));
    gl.uniform2f(tilt,still?0:tx+.042*Math.sin(now*.00046),still?0:ty+.03*Math.cos(now*.00057));
    if(indices)gl.drawElements(gl.TRIANGLES,indices.length,gl.UNSIGNED_SHORT,0);
    else for(const batch of batches){
      if(!robot){
        gl.uniform1f(mesh,Number(batch.mesh));
        gl.blendFuncSeparate(gl.SRC_ALPHA,dark && !batch.mesh?gl.ONE:gl.ONE_MINUS_SRC_ALPHA,gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
      }
      gl.drawArrays(batch.mesh?gl.TRIANGLES:gl.POINTS,batch.first,batch.count);
    }
    if(!still) schedule();
  }
  new ResizeObserver(()=>{
    const dpr=robot?Math.max(1.5,Math.min(devicePixelRatio,2)):Math.min(Math.max(2,devicePixelRatio),1500/canvas.clientWidth);
    canvas.width=Math.round(canvas.clientWidth*dpr);
    canvas.height=Math.round(canvas.clientHeight*dpr);
    gl.viewport(0,0,canvas.width,canvas.height);
    gl.uniform1f(scale,solid ? dpr*.93 : canvas.width/(robot?625:1536));
    schedule();
  }).observe(canvas);
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;schedule()}).observe(canvas);
  new MutationObserver(schedule).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
  reduce.addEventListener('change',schedule);
  document.addEventListener('visibilitychange',schedule);
  canvas.addEventListener('pointermove',e=>{
    dx=.19*(e.offsetX/canvas.clientWidth-.5);
    dy=.13*(e.offsetY/canvas.clientHeight-.5);
  });
  canvas.addEventListener('pointerleave',()=>{dx=dy=0});
}

// Retain a still from the same model when the browser has no usable WebGL.
function staticField(canvas:HTMLCanvasElement,topic:TopicId){
  const surface=canvas.cloneNode(false) as HTMLCanvasElement;
  surface.width=1400;surface.height=935;
  canvas.replaceWith(surface);
  const ctx=surface.getContext('2d')!;
  if(topic==='agent')return drawAgentFallback(ctx,agentCloud());
  const img=new Image();
  img.onload=()=>{
    ctx.clearRect(0,0,surface.width,surface.height);
    ctx.drawImage(img,0,0,surface.width,surface.height);
  };
  const refresh=()=>{
    const suffix=document.documentElement.dataset.theme==='dark'?'-dark':'';
    img.src=import.meta.env.BASE_URL.replace(/\/$/,'')+'/research/'+topic+suffix+'.webp';
  };
  new MutationObserver(refresh).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
  refresh();
}
