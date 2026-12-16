/* NANO-HOLOGRAM 3D PRO — camada visual da HOME. Não cria agentes nem altera contagens lógicas. */
(function(root){
"use strict";
const vertex=`
precision highp float;
attribute vec3 p0,p1,c0,c1;
attribute float seed;
attribute vec2 extra0,extra1;
uniform vec2 dimensions;
uniform float growth,beat,adaptiveState;
uniform float t,mixShape,aspect,px,exact;
uniform mediump float haloPass;
varying vec3 rgb;
varying float light,scan,opacity,edge,sweep;
void main(){
 vec3 p=mix(p0,p1,mixShape);
 vec2 e=mix(extra0,extra1,mixShape);
 // 4D: tempo controla o crescimento e a fase do fluxo (72 BPM).
 // 5D: um estado computacional modifica a geometria e a energia da copa.
 float height=clamp((p.y+.68)/1.62,0.,1.);
 float order=clamp(height*.72+abs(e.x)*.21,0.,.95);
 float appear=smoothstep(order-.16,order+.05,growth);
 float treeFlow=.5+.5*sin(beat-p.y*8.+e.x*2.3);
 float branchHeight=clamp((p.y+.52)*.70,0.,1.);
 p.xz*=mix(1.,.28+.72*appear,dimensions.x);
 p.y=mix(p.y,mix(p.y,-.62,(1.-appear)*.59),dimensions.x);
 float bloom=dimensions.y*adaptiveState;
 float balanced=dimensions.y*(1.-adaptiveState);
 p.xz*=1.+branchHeight*(bloom*.30-balanced*.15);
 p.x+=branchHeight*dimensions.y*(.050*sin(t*1.25+p.y*3.+e.y*5.));
 p.z+=branchHeight*(bloom*.21-balanced*.09)*sin(e.x*4.+e.y*6.+t*1.32);
 p.y+=branchHeight*bloom*.065*sin(p.z*8.+beat);
 // Sensei: volta completa de 360 graus no eixo vertical certo, sem diagonal.
 // Espelho exato da foto: balanco suave de rolamento, nunca de costas/espelhado.
 float yaw=mix(t*.39,sin(t*.39)*.34,exact);
 float cy=cos(yaw),sy=sin(yaw);
 p=vec3(p.x*cy+p.z*sy,p.y,-p.x*sy+p.z*cy);
 // Rolamento suave pelo espaço: translacao, sem inclinacao diagonal.
 float depthMix=clamp(p.z+.6,0.,1.2);
 p.x+=sin(t*.32)*.16*(.72+.28*depthMix);
 p.y+=sin(t*.32+1.5708)*.045*(.78+.22*depthMix);
 float perspective=3.4/(3.4-p.z);
 vec2 fit=vec2(min(1.,1./aspect),min(1.,aspect));
 gl_Position=vec4(vec2(p.x,p.y-.05)*fit*.66*perspective,clamp(-p.z*.27,-.9,.9),1.);
 // Overlapping translucent splats give every shape a continuous luminous body.
 gl_PointSize=clamp(px*(4.8+4.4*seed)*perspective*mix(1.,2.6,haloPass)*mix(1.,1.35,exact),3.,44.);
 rgb=mix(c0,c1,mixShape);
 rgb=mix(rgb,rgb*.82+vec3(.22,.28,.29)*treeFlow,dimensions.y*.55);
 light=clamp(.53+.38*p.z,.27,.88);
 edge=smoothstep(-.48,.68,p.z);
 scan=.78+.22*cos(66.*p.y);
 float beam=abs(p.y-(fract(t*.48)*1.85-.92));
 sweep=exp(-15.*beam);
 opacity=mix((.78+.22*sin(t*3.+seed*19.))*mix(1.,(.13+.87*appear)*(.64+.36*treeFlow),dimensions.x),1.,exact);
}`;
const fragment=`
precision mediump float;
varying vec3 rgb;
varying float light,scan,opacity,edge,sweep;
uniform float gain,exact;
uniform mediump float haloPass;
void main(){
 float d=length(gl_PointCoord-.5)*2.;
 if(d>=1.)discard;
 float body=(1.-smoothstep(.02,.95,d));
 float aura=pow(max(0.,1.-d),2.);
 // Sphere impostor normal: Fresnel response appears at grazing angles.
 float facing=sqrt(max(0.,1.-d*d));
 float fresnel=pow(1.-facing,2.);
 vec3 shift=.60+.40*cos(vec3(0.,2.094,4.188)+edge*3.+sweep*1.8);
 vec3 glass=mix(rgb*.86,vec3(.16,.84,1.)*shift,.28);
 vec3 rim=mix(rgb*.82,vec3(.55,.96,1.)*(.78+.22*shift),.30);
 vec3 luminous=mix(glass,rim,clamp(fresnel*.55+edge*.22+sweep*.14,0.,1.))*(light+.30);
 float alpha=mix((body*.36+aura*.18+fresnel*.12*body)*scan,aura*.12,haloPass)*opacity*gain*(.78+edge*.20+sweep*.22); // RGB leve (Sensei)
 // ESPELHO EXATO (Sensei): cor da particula = cor real do pixel da foto.
 // Brilho de borda entra so no alfa, sem trocar a cor base nem desbotar.
 if(exact>.5){luminous=rgb;alpha=clamp((body*.94+aura*.10+fresnel*.20*body)*opacity*gain,0.,1.);}
 gl_FragColor=vec4(luminous,alpha);
}`;
let started=false;
const extraPool=13000,fullPool=146000+extraPool; // 100 mil + 23 mil hologramas + 23 mil sobreposicao RGB + 13 mil apos 1 min
const cap=(x,a,b)=>Math.max(a,Math.min(b,x));
const unit=n=>((n>>>0)%65536)/65536;
const hash=i=>Math.imul((i+17)^0x9e3779b9,0x85ebca6b)^Math.imul(i+3,0xc2b2ae35);
function start(o){
 if(started||!o?.view||typeof o.source!=="function")return;
 started=true;
 const view=o.view,doc=root.document,reduced=root.matchMedia?.("(prefers-reduced-motion: reduce)");
 let panel=doc.createElement("canvas");
 panel.id="nano-hologram-pro";
 panel.dataset.style="vidro-holografico";
 panel.setAttribute("aria-hidden","true");
 panel.hidden=true;
 panel.style.cssText="position:fixed;z-index:2147483000;pointer-events:none;background:radial-gradient(ellipse at center,rgba(2,7,14,.30),transparent 73%)";
 const badge=doc.createElement("div");
 badge.id="nano-tree-projection-mode";
 badge.hidden=true;
 badge.style.cssText="position:fixed;z-index:2147483001;pointer-events:none;transform:translateX(-50%);max-width:85vw;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;border:1px solid #bf8542;border-radius:999px;background:#141009e8;color:#ffdc97;padding:3px 10px;font:600 11px/1.4 system-ui";
 doc.body.append(panel,badge);
 let gl=null,flat=null,draw=null,buffers=null,dead=false,usedAt=0,next=0,frame=0,timer=0,layout=true;
 let startAt=0,sampleAt=0,last=0,fps=0,frames=0,level=0,baseMax=146000,max=146000,boosted=false,capability=null; // +46 mil exclusivos: 23 mil hologramas + 23 mil sobreposicao RGB (Sensei)
 let geometry=null,key="",sourceFile=null,mixAt=0,active=false,baseCount=0,exactSource=false;
 let geometryCount=0,enabledSrc=null,enabledCache=false,touchAt=0,relayoutQueued=false;
 let disposed=false,lastFlatPaint=0,fromShape=null,projectionMode=null,dimensions=[0,0],growth=1,state=1,stateTarget=1;
 function stats(){return {active,renderer:capability,points:active?level:0,limit:max,extra:boosted?extraPool:0,source:active?key:null,sourceFile:active?sourceFile:null,mode:active?projectionMode:null,exactColor:active&&exactSource,signal:active&&projectionMode>=4?72:null,state:active&&projectionMode===5?(stateTarget?"Florescimento":"Equilíbrio"):null,fps:Math.round(fps),motion:"360-eixo-vertical-sem-diagonal",idleMs:Math.round(performance.now()-usedAt),enabled:enabled()}}
 root.CRYPY_PROJETOR_NANO.status=stats;
 root.CRYPY_PROJETOR_NANO.isActive=()=>active;
 function enabled(){
  if(dead||disposed||doc.hidden||!view.isConnected)return false;
  const src=view.getAttribute("src");
  if(src===enabledSrc)return enabledCache; // cache: sem new URL a cada frame
  enabledSrc=src;
  if(!src)return enabledCache=true; // HOME em srcdoc (estado inicial e volta para home)
  try{const path=new URL(src,root.location.href).pathname;return enabledCache=/\/(?:index\.html?)?$/.test(path)}catch{return enabledCache=false}
 }
 function clear(){if(gl&&!gl.isContextLost())gl.clear(gl.COLOR_BUFFER_BIT);if(flat)flat.clearRect(0,0,panel.width,panel.height)}
 function stop(){
  root.clearTimeout(timer);timer=0;
  if(frame)root.cancelAnimationFrame(frame);
  if(boosted){level=Math.min(baseMax,Math.max(12000,level-extraPool));max=baseMax;boosted=false;}
  frame=0;if(active)clear();active=false;panel.hidden=true;panel.style.display="none";badge.hidden=true;badge.style.display="none";last=0;
 }
 function arm(){
  stop();
  if(enabled())timer=root.setTimeout(begin,Math.max(0,3000-(performance.now()-usedAt)));
 }
 function touch(){
  usedAt=performance.now();
  if(active){arm();return} // sumir na hora ao mexer (Sensei)
  if(usedAt-touchAt<250)return; // pointermove dispara centenas/s: nao reiniciar timer/canvas
  touchAt=usedAt;arm();
 }
 function armOnly(){if(!timer&&!active)timer=root.setTimeout(begin,Math.max(0,3000-(performance.now()-usedAt)))}
 function attachInput(target){
  if(!target||target.__crypyHologramInput)return;
  try{target.__crypyHologramInput=true;
   for(const type of ["pointermove","mousemove","pointerover","pointerdown","wheel","keydown","touchstart","touchmove"])target.addEventListener(type,touch,{passive:true,capture:true});
  }catch{}
 }
 function compile(type,source){
  const sh=gl.createShader(type);gl.shaderSource(sh,source);gl.compileShader(sh);
  if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS)){gl.deleteShader(sh);throw Error("shader");}
  return sh;
 }
 // Canvas 2D is a compatibility renderer, not a new source or swarm.
 function useFlat(){
  gl=null;buffers=null;
  const replacement=doc.createElement("canvas");
  replacement.id=panel.id;replacement.dataset.style=panel.dataset.style;replacement.hidden=true;
  replacement.setAttribute("aria-hidden","true");
  replacement.style.cssText=panel.style.cssText;
  panel.replaceWith(replacement);panel=replacement;
  flat=panel.getContext("2d",{alpha:true});
  if(!flat){dead=true;capability="indisponível";return false}
  dead=false;capability="Canvas 2D";panel.dataset.renderer="canvas2d";
  layout=true;level=0;
  // Cache the glow stamp by quantized RGB; avoid building a gradient per point per frame.
  const stamps=new Map();
  function stamp(r,g,b){
   if(exactSource){
    const k="e"+r+","+g+","+b;
    if(stamps.has(k))return stamps.get(k);
    const tile=doc.createElement("canvas");tile.width=tile.height=20;
    const ctx=tile.getContext("2d"),glo=ctx.createRadialGradient(10,10,0,10,10,10);
    glo.addColorStop(0,"rgba("+r+","+g+","+b+",.96)");
    glo.addColorStop(.72,"rgba("+r+","+g+","+b+",.88)");
    glo.addColorStop(1,"rgba("+r+","+g+","+b+",0)");
    ctx.fillStyle=glo;ctx.fillRect(0,0,20,20);stamps.set(k,tile);return tile;
   }
   r=r>>5;g=g>>5;b=b>>5;
   const k=r*64+g*8+b;
   if(stamps.has(k))return stamps.get(k);
   const tile=doc.createElement("canvas");tile.width=tile.height=20;
   const ctx=tile.getContext("2d"),glo=ctx.createRadialGradient(10,10,0,10,10,10);
   const color=(light,alpha)=>"rgba("+[r,g,b].map((v,i)=>Math.round(Math.min(255,v*28+[16,55,67][i]+light))).join(",")+","+alpha+")";
   glo.addColorStop(0,color(36,.84));glo.addColorStop(.40,color(14,.57));glo.addColorStop(.72,color(0,.22));glo.addColorStop(1,color(0,0));
   ctx.fillStyle=glo;ctx.fillRect(0,0,20,20);stamps.set(k,tile);return tile;
  }
  draw=(elapsed,morph,fade)=>{
   if(!geometry||elapsed-lastFlatPaint<29&&elapsed>=lastFlatPaint)return;
   lastFlatPaint=elapsed;
   const target=geometry,previous=fromShape||geometry,time=elapsed*.001;
   const width=panel.width,height=panel.height,scale=Math.min(width,height)*.33;
   const b=exactSource?Math.sin(time*.39)*.34:time*.39,cb=Math.cos(b),sb=Math.sin(b); // 360 sem diagonal; foto em balanco exato
   const d0=dimensions[0],d1=dimensions[1],bloom=state*d1,stability=d1*(1-state);
   const phase=(Date.now()%2500)/2500*Math.PI*6;
   clear();flat.globalCompositeOperation=exactSource?"source-over":"lighter";
   for(let n=0;n<level;n++){
    // Stride across the same geometry used by WebGL.
    const j=n*8;
    let x=previous[j]+(target[j]-previous[j])*morph;
    let y=previous[j+1]+(target[j+1]-previous[j+1])*morph;
    let z=previous[j+2]+(target[j+2]-previous[j+2])*morph;
    const ex=target[j+6],ey=target[j+7],ratio=cap((y+.68)/1.62,0,1),order=cap(ratio*.72+Math.abs(ex)*.21,0,.95);
    const f=cap((growth-order+.16)/.21,0,1),open=f*f*(3-2*f);
    const flow=.5+.5*Math.sin(phase-y*8+ex*2.3);
    const branch=cap((y+.52)*.70,0,1),push=(1+d0*(.28+.72*open-1))*(1+branch*(bloom*.30-stability*.15));
    x=x*push+branch*d1*.05*Math.sin(time*1.25+y*3+ey*5);
    z=z*push+branch*(bloom*.21-stability*.09)*Math.sin(ex*4+ey*6+time*1.32);
    y+=(-.62-y)*(1-open)*.59*d0+branch*bloom*.065*Math.sin(z*8+phase);
    const yy=y,xx=x*cb+z*sb,depth=-x*sb+z*cb;
    const camera=3.4/(3.4-depth),rollX=Math.sin(time*.32)*.16,rollY=Math.sin(time*.32+1.5708)*.045-.05;
    const sx=width/2+(xx+rollX)*scale*camera,sy=height/2-(yy+rollY)*scale*camera;
    if(sx<0||sy<0||sx>=width||sy>=height)continue;
    const light=cap(.80+.30*depth,.48,1.12);
    const rgb=k=>cap(Math.round(255*(exactSource?(previous[j+k]+(target[j+k]-previous[j+k])*morph):(.04+light*(previous[j+k]+(target[j+k]-previous[j+k])*morph)))),0,255);
    const alpha=fade*(1-d0+d0*(.16+.84*open)*(.64+.36*flow));
    const beam=Math.exp(-15*Math.abs(yy-((time*.48)%1*1.85-.92)));
    const scan=.78+.22*Math.cos(66*yy);
    const r=cap(scale/82*camera,2.6,7.2);
    flat.globalAlpha=exactSource?cap(fade,0,1):cap(alpha*scan*(.57+beam*.71),0,1);
    flat.drawImage(stamp(rgb(3),rgb(4),rgb(5)),sx-r,sy-r,r*2,r*2);
   }
   flat.globalAlpha=1;
  };
  return true;
 }
 // NANO-HOLOGRAM GPU PRO (Sensei, 2026-12-15): WebGPU real no motor existente —
 // compute shader (morph/rolamento), GPU instancing (billboards), depth buffer,
 // MSAA 4x, volumetric/bloom/Fresnel/iridescencia no fragmento, LOD adaptativo
 // pelo mesmo nivel/FPS. Fallback real: WebGL 2.0 -> WebGL 1 -> Canvas 2D.
 // Sem outro enxame, qualidade zero/RGB leve, custo zero, sem depender de NVIDIA.
 let gpu=null,gpuTried=false,gpuKey="";
 const wgslCommon=`
 struct U{t:f32,mixShape:f32,aspect:f32,px:f32,gain:f32,exact:f32,dimX:f32,dimY:f32,
 growth:f32,beat:f32,state:f32,count:f32,panelW:f32,panelH:f32,halo:f32,pad:f32}
 @group(0) @binding(0) var<uniform> u:U;`;
 const wgslCompute=wgslCommon+`
 @group(0) @binding(1) var<storage,read> inA:array<vec4f>;
 @group(0) @binding(2) var<storage,read> inB:array<vec4f>;
 @group(0) @binding(3) var<storage,read_write> outP:array<vec4f>;
 @compute @workgroup_size(256)
 fn main(@builtin(global_invocation_id) gid:vec3u){
  let i=gid.x; if(f32(i)>=u.count){return;}
  let a0=inA[i*2u]; let a1=inA[i*2u+1u]; let b0=inB[i*2u]; let b1=inB[i*2u+1u];
  var p=mix(a0.xyz,b0.xyz,u.mixShape);
  let e=mix(a1.zw,b1.zw,u.mixShape);
  var rgb=mix(vec3f(a0.w,a1.x,a1.y),vec3f(b0.w,b1.x,b1.y),u.mixShape);
  let height=clamp((p.y+.68)/1.62,0.,1.);
  let order=clamp(height*.72+abs(e.x)*.21,0.,.95);
  let appear=smoothstep(order-.16,order+.05,u.growth);
  let treeFlow=.5+.5*sin(u.beat-p.y*8.+e.x*2.3);
  let branch=clamp((p.y+.52)*.70,0.,1.);
  p.x=p.x*mix(1.,.28+.72*appear,u.dimX); p.z=p.z*mix(1.,.28+.72*appear,u.dimX);
  p.y=mix(p.y,mix(p.y,-.62,(1.-appear)*.59),u.dimX);
  let bloom=u.dimY*u.state; let balanced=u.dimY*(1.-u.state);
  let spread=1.+branch*(bloom*.30-balanced*.15); p.x*=spread; p.z*=spread;
  p.x+=branch*u.dimY*(.050*sin(u.t*1.25+p.y*3.+e.y*5.));
  p.z+=branch*(bloom*.21-balanced*.09)*sin(e.x*4.+e.y*6.+u.t*1.32);
  p.y+=branch*bloom*.065*sin(p.z*8.+u.beat);
  let yaw=mix(u.t*.39,sin(u.t*.39)*.34,u.exact);
  let cy=cos(yaw); let sy=sin(yaw);
  p=vec3f(p.x*cy+p.z*sy,p.y,-p.x*sy+p.z*cy);
  let depthMix=clamp(p.z+.6,0.,1.2);
  p.x+=sin(u.t*.32)*.16*(.72+.28*depthMix);
  p.y+=sin(u.t*.32+1.5708)*.045*(.78+.22*depthMix);
  let perspective=3.4/(3.4-p.z);
  let fit=vec2f(min(1.,1./u.aspect),min(1.,u.aspect));
  let clip=vec2f(p.x,p.y-.05)*fit*.66*perspective;
  rgb=mix(rgb,rgb*.82+vec3f(.22,.28,.29)*treeFlow,u.dimY*.55*(1.-u.exact));
  let seed=fract(sin(f32(i)*12.9898)*43758.5453);
  let size=u.px*(4.8+4.4*seed)*perspective*mix(1.,1.35,u.exact);
  var opacity=mix(1.,(.13+.87*appear)*(.64+.36*treeFlow),u.dimX);
  opacity=mix(opacity,1.,u.exact);
  outP[i*2u]=vec4f(clip,clamp(-p.z*.27,-.9,.9)*.5+.5,size);
  outP[i*2u+1u]=vec4f(rgb,opacity);
 }`;
 const wgslRender=wgslCommon+`
 @group(0) @binding(1) var<storage,read> outP:array<vec4f>;
 struct VOut{@builtin(position) pos:vec4f,@location(0) uv:vec2f,@location(1) rgb:vec3f,@location(2) alpha:f32,@location(3) depth:f32}
 @vertex fn vs(@builtin(vertex_index) vi:u32,@builtin(instance_index) ii:u32)->VOut{
  var corners=array<vec2f,6>(vec2f(-1.,-1.),vec2f(1.,-1.),vec2f(-1.,1.),vec2f(-1.,1.),vec2f(1.,-1.),vec2f(1.,1.));
  let c=corners[vi]; let d0=outP[ii*2u]; let d1=outP[ii*2u+1u];
  let size=d0.w*mix(1.,2.6,u.halo);
  var o:VOut;
  o.pos=vec4f(d0.xy+c*vec2f(size/u.panelW,size/u.panelH),d0.z,1.);
  o.uv=c; o.rgb=d1.rgb; o.alpha=d1.a; o.depth=d0.z;
  return o;
 }
 @fragment fn fs(in:VOut)->@location(0) vec4f{
  let d=length(in.uv); if(d>=1.){discard;}
  let body=1.-smoothstep(.02,.95,d);
  let aura=pow(max(0.,1.-d),2.);
  let facing=sqrt(max(0.,1.-d*d));
  let fresnel=pow(1.-facing,2.);
  let shift=.60+.40*cos(vec3f(0.,2.094,4.188)+in.depth*3.);
  let glass=mix(in.rgb*.86,vec3f(.16,.84,1.)*shift,.28);
  let rim=mix(in.rgb*.82,vec3f(.55,.96,1.)*(.78+.22*shift),.30);
  var luminous=mix(glass,rim,clamp(fresnel*.55+in.depth*.22,0.,1.))*(.83+.30*in.depth);
  var alpha=mix((body*.36+aura*.18+fresnel*.12*body),aura*.12,u.halo)*in.alpha*u.gain*(.78+in.depth*.20);
  if(u.exact>.5){luminous=in.rgb;alpha=clamp((body*.94+aura*.10+fresnel*.20*body)*in.alpha*u.gain,0.,1.);}
  return vec4f(luminous*alpha,alpha);
 }`;
 function replacePanel(){
  const replacement=doc.createElement("canvas");
  replacement.id=panel.id;replacement.dataset.style=panel.dataset.style;replacement.hidden=true;
  replacement.setAttribute("aria-hidden","true");
  replacement.style.cssText=panel.style.cssText;
  panel.replaceWith(replacement);panel=replacement;
  layout=true;
 }
 async function bootGPU(){
  if(gpuTried||!root.navigator?.gpu)return false;
  gpuTried=true;
  try{
   const adapter=await root.navigator.gpu.requestAdapter({powerPreference:"low-power"});
   if(!adapter)return false;
   const device=await adapter.requestDevice();
   replacePanel();
   const ctx=panel.getContext("webgpu");
   if(!ctx)throw Error("webgpu ctx");
   const format=root.navigator.gpu.getPreferredCanvasFormat();
   ctx.configure({device,format,alphaMode:"premultiplied"});
   const uni=device.createBuffer({size:64,usage:GPUBufferUsage.UNIFORM|GPUBufferUsage.COPY_DST});
   const mkIn=()=>device.createBuffer({size:fullPool*32,usage:GPUBufferUsage.STORAGE|GPUBufferUsage.COPY_DST});
   const inA=mkIn(),inB=mkIn();
   const out=device.createBuffer({size:fullPool*32,usage:GPUBufferUsage.STORAGE});
   const compute=device.createComputePipeline({layout:"auto",
    compute:{module:device.createShaderModule({code:wgslCompute}),entryPoint:"main"}});
   const renderModule=device.createShaderModule({code:wgslRender});
   const blendAdd={color:{srcFactor:"one",dstFactor:"one"},alpha:{srcFactor:"one",dstFactor:"one-minus-src-alpha"}};
   const blendNormal={color:{srcFactor:"one",dstFactor:"one-minus-src-alpha"},alpha:{srcFactor:"one",dstFactor:"one-minus-src-alpha"}};
   const mkRender=blend=>device.createRenderPipeline({layout:"auto",
    vertex:{module:renderModule,entryPoint:"vs"},
    fragment:{module:renderModule,entryPoint:"fs",targets:[{format,blend}]},
    primitive:{topology:"triangle-list"},
    depthStencil:{format:"depth24plus",depthWriteEnabled:false,depthCompare:"less-equal"},
    multisample:{count:4}});
   const renderAdd=mkRender(blendAdd),renderNormal=mkRender(blendNormal);
   const computeBind=device.createBindGroup({layout:compute.getBindGroupLayout(0),entries:[
    {binding:0,resource:{buffer:uni}},{binding:1,resource:{buffer:inA}},
    {binding:2,resource:{buffer:inB}},{binding:3,resource:{buffer:out}}]});
   const renderBindAdd=device.createBindGroup({layout:renderAdd.getBindGroupLayout(0),entries:[
    {binding:0,resource:{buffer:uni}},{binding:1,resource:{buffer:out}}]});
   const renderBindNormal=device.createBindGroup({layout:renderNormal.getBindGroupLayout(0),entries:[
    {binding:0,resource:{buffer:uni}},{binding:1,resource:{buffer:out}}]});
   gpu={device,ctx,format,uni,inA,inB,out,compute,renderAdd,renderNormal,computeBind,renderBindAdd,renderBindNormal,msaa:null,depth:null,texW:0,texH:0};
   gl=null;flat=null;buffers=null;capability="WebGPU";panel.dataset.renderer="webgpu";
   draw=drawGPU;gpuKey="";level=0;
   device.lost.then(()=>{if(gpu&&gpu.device===device){gpu=null;draw=null;capability=null;gpuTried=true;arm();}});
   return true;
  }catch{gpu=null;return false}
 }
 function drawGPU(elapsed,morph,fade){
  if(!gpu||!geometry)return;
  const {device,ctx}=gpu;
  const uploadKey=key+":"+geometryCount;
  if(gpuKey!==uploadKey){
   device.queue.writeBuffer(gpu.inA,0,fromShape||geometry);
   device.queue.writeBuffer(gpu.inB,0,geometry);
   gpuKey=uploadKey;
  }
  if(gpu.texW!==panel.width||gpu.texH!==panel.height){
   gpu.texW=panel.width;gpu.texH=panel.height;
   gpu.msaa=device.createTexture({size:[panel.width,panel.height],format:gpu.format,sampleCount:4,usage:GPUTextureUsage.RENDER_ATTACHMENT});
   gpu.depth=device.createTexture({size:[panel.width,panel.height],format:"depth24plus",sampleCount:4,usage:GPUTextureUsage.RENDER_ATTACHMENT});
  }
  const pass=(halo,count)=>{
   const uni=new Float32Array([elapsed/1000,morph,panel.width/panel.height,
    cap(Math.min(panel.width,panel.height)/310,1.15,2.6),
    exactSource?fade:fade*cap(56000/Math.max(1,level),.45,1.),exactSource?1:0,
    dimensions[0],dimensions[1],growth,((Date.now()%2500)/2500)*Math.PI*6,state,count,
    panel.width,panel.height,halo,0]);
   device.queue.writeBuffer(gpu.uni,0,uni);
   const enc=device.createCommandEncoder();
   const cp=enc.beginComputePass();
   cp.setPipeline(gpu.compute);cp.setBindGroup(0,gpu.computeBind);
   cp.dispatchWorkgroups(Math.ceil(count/256));cp.end();
   const rp=enc.beginRenderPass({
    colorAttachments:[{view:gpu.msaa.createView(),resolveTarget:ctx.getCurrentTexture().createView(),
     clearValue:{r:0,g:0,b:0,a:0},loadOp:"clear",storeOp:"store"}],
    depthStencilAttachment:{view:gpu.depth.createView(),depthClearValue:1,depthLoadOp:"clear",depthStoreOp:"store"}});
   rp.setPipeline(exactSource?gpu.renderNormal:gpu.renderAdd);
   rp.setBindGroup(0,exactSource?gpu.renderBindNormal:gpu.renderBindAdd);
   rp.draw(6,count);rp.end();
   device.queue.submit([enc.finish()]);
  };
  if(fps>=55&&!exactSource)pass(1,Math.floor(level*.10));
  pass(0,level);
 }
 function boot(){
  const options={alpha:true,antialias:false,depth:false,stencil:false,premultipliedAlpha:true,powerPreference:"low-power"};
  let webgl2=false;
  try{gl=panel.getContext("webgl2",options);webgl2=!!gl;}catch{}
  if(!gl)try{gl=panel.getContext("webgl",options);}catch{}
  if(!gl)return useFlat();
  try{
   const shaderV=webgl2?"#version 300 es\n"+vertex.replace(/\battribute\b/g,"in").replace(/\bvarying\b/g,"out"):vertex;
   const shaderF=webgl2?"#version 300 es\n"+fragment.replace(/\bvarying\b/g,"in").replace("precision mediump float;","precision mediump float;\nout vec4 fragColor;").replace("gl_FragColor","fragColor"):fragment;
   const gpu=gl.createProgram(),v=compile(gl.VERTEX_SHADER,shaderV),f=compile(gl.FRAGMENT_SHADER,shaderF);
   gl.attachShader(gpu,v);gl.attachShader(gpu,f);gl.linkProgram(gpu);gl.deleteShader(v);gl.deleteShader(f);
   if(!gl.getProgramParameter(gpu,gl.LINK_STATUS))throw Error("program");
   gl.useProgram(gpu);
   buffers=[gl.createBuffer(),gl.createBuffer()];
   const seeds=new Float32Array(fullPool);
   for(let i=0;i<seeds.length;i++)seeds[i]=unit(hash(i+131));
   const seedBuffer=gl.createBuffer(),sd=gl.getAttribLocation(gpu,"seed");
   gl.bindBuffer(gl.ARRAY_BUFFER,seedBuffer);gl.bufferData(gl.ARRAY_BUFFER,seeds,gl.STATIC_DRAW);
   gl.enableVertexAttribArray(sd);gl.vertexAttribPointer(sd,1,gl.FLOAT,false,0,0);
   const attrs=["p0","c0","extra0","p1","c1","extra1"].map(s=>gl.getAttribLocation(gpu,s));
   const u=Object.fromEntries(["t","mixShape","aspect","px","gain","exact","dimensions","growth","beat","adaptiveState","haloPass"].map(s=>[s,gl.getUniformLocation(gpu,s)]));
   gl.clearColor(0,0,0,0);gl.enable(gl.BLEND);
   // Additive light on the transparent layer; core and halo use different intensity.
   gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE,gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
   capability="WebGL";panel.dataset.renderer="webgl";panel.dataset.webglVersion=webgl2?"2":"1";
   draw=(elapsed,dt,fade)=>{
    buffers.forEach((b,i)=>{
     gl.bindBuffer(gl.ARRAY_BUFFER,b);
     gl.enableVertexAttribArray(attrs[i*3]);gl.vertexAttribPointer(attrs[i*3],3,gl.FLOAT,false,32,0);
     gl.enableVertexAttribArray(attrs[i*3+1]);gl.vertexAttribPointer(attrs[i*3+1],3,gl.FLOAT,false,32,12);
     gl.enableVertexAttribArray(attrs[i*3+2]);gl.vertexAttribPointer(attrs[i*3+2],2,gl.FLOAT,false,32,24);
    });
    gl.uniform2f(u.dimensions,dimensions[0],dimensions[1]);
    gl.uniform1f(u.growth,growth);
    gl.uniform1f(u.beat,((Date.now()%2500)/2500)*Math.PI*6);
    gl.uniform1f(u.adaptiveState,state);
    gl.uniform1f(u.t,elapsed/1000);gl.uniform1f(u.mixShape,dt);gl.uniform1f(u.aspect,panel.width/panel.height);
    gl.uniform1f(u.px,cap(Math.min(panel.width,panel.height)/310,1.15,2.6));
    gl.uniform1f(u.exact,exactSource?1:0);
    gl.uniform1f(u.gain,exactSource?fade:fade*cap(56000/level,.45,1.));
    // Espelho exato usa mistura normal: luz somada desbotaria a cor da foto.
    if(exactSource)gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
    else gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE,gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
    clear();
    // Sparse broad glow pass only while there is frame budget; nunca na foto exata.
    if(fps>=55&&!exactSource){
     gl.uniform1f(u.haloPass,1);
     gl.drawArrays(gl.POINTS,0,Math.floor(level*.10));
    }
    gl.uniform1f(u.haloPass,0);gl.drawArrays(gl.POINTS,0,level);
   };
   return true;
  }catch{return useFlat()}
 }
 function fit(){
  layout=false;
  const r=view.getBoundingClientRect(),head=doc.querySelector("body > header")?.getBoundingClientRect().bottom||0;
  const x=Math.max(0,r.left),y=Math.max(head,r.top),w=Math.floor(Math.min(root.innerWidth,r.right)-x),h=Math.floor(Math.min(root.innerHeight,r.bottom)-y);
  if(w<130||h<115)return false;
  const side=Math.min(920,w,h*1.5),high=Math.min(780,h);
  const left=x+(w-side)/2,top=y+(h-high)/2;
  badge.style.left=(left+side/2)+"px";badge.style.top=(top+high-34)+"px";
  const dpr=Math.min(root.devicePixelRatio||1,flat||w<700?1.0:1.15); // qualidade zero: menos pixels, mesmo visual
  panel.style.left=left+"px";panel.style.top=top+"px";panel.style.width=side+"px";panel.style.height=high+"px";
  const bw=Math.floor(side*dpr),bh=Math.floor(high*dpr);
  if(panel.width!==bw||panel.height!==bh){panel.width=bw;panel.height=bh;if(gl)gl.viewport(0,0,bw,bh)}
  const ceiling=flat?(w<650?4000:6400):w<650?48000:146000;
  if(!level)level=flat?1200:5200; // qualidade zero/minima padrao (Sensei): teto liberado nao e carga fixa
  baseMax=ceiling;max=baseMax+(boosted?extraPool:0);level=Math.min(level,max);
  return true;
 }
 function densify(src,count){
  const {kind,points}=src;
  if(!Array.isArray(points)||!points.length)return null;
  // PERFORMANCE (Sensei): preencher so o necessario (qualidade zero comeca 5.200);
  // teto liberado entra sob demanda quando o FPS sustenta nivel maior.
  count=Math.min(fullPool,Math.max(5200,count||26000));
  const out=new Float32Array(count*8), palette=new Map();
  let step=7919;const gcd=(a,b)=>b?gcd(b,a%b):a;
  while(gcd(step,points.length)>1)step+=2;
  for(let i=0,j=0;i<count;i++,j+=8){
   // Foto exata: espalhamento deterministico cobre a foto inteira ja no nivel leve.
   const q=kind==="photo"?points[(i*step)%points.length]:points[Math.floor(unit(hash(i))*points.length)],roll=unit(hash(i+417)),wing=unit(hash(i+879));
   const fuzz=kind==="photo"?0:(i<points.length?.008:.019);
   let x,y,z,hex;
   if(kind==="tree"){[x,y,z,hex]=q;out[j+6]=q[4];out[j+7]=q[5];}
   else if(kind==="mesh"){[x,y,z]=q;y=-y;hex=null}
   else if(kind==="atlas"){[x,y,z,hex]=q;}
   else if(kind==="photo"){x=q[0];y=q[1];hex=q[2];z=0;}
   else if(kind==="token"){x=q[0]*.91;y=-q[1]*.91;hex=q[2];z=(roll-.5)*(.12+.21*Math.sqrt(Math.max(0,1-x*x-y*y)))}
   else{x=(q[0]-450)/420;y=(300-q[1])/390;hex=q[2];z=(roll-.5)*(.13+.24*cap(1-Math.hypot(x,y),0,1))}
   out[j]=x+(roll-.5)*fuzz;out[j+1]=y+(wing-.5)*fuzz;out[j+2]=z+(wing-.5)*fuzz;
   let rgb;
   if(hex){
    rgb=palette.get(hex);
    if(!rgb){const c=parseInt(hex.slice(1),16);rgb=[((c>>>16)&255)/255,((c>>>8)&255)/255,(c&255)/255];palette.set(hex,rgb)}
   }else{
    const hue=(Math.atan2(y,x)+Math.PI)*.58+z*1.35;
    rgb=[0,2.094,4.188].map(d=>.22+.70*(.5+.5*Math.cos(hue+d)));
   }
   out[j+3]=rgb[0];out[j+4]=rgb[1];out[j+5]=rgb[2];
   // Volume da foto vem da luz real dela: pixel claro mais perto, sem mexer na cor.
   if(kind==="photo")out[j+2]=((rgb[0]*.2126+rgb[1]*.7152+rgb[2]*.0722)-.5)*.07;
  }
  return out;
 }
 function tick(now){
  frame=0;
  if(!enabled()||now-usedAt<3000){stop();return}
  if(layout&&!fit()){stop();return}
  const elapsed=Math.max(0,now-startAt);
  if(now>=next){
   next=now+330;
   const source=o.source(elapsed);
   if(source){
    dimensions=[source.four||0,source.five||0];
    const mode=source.mode||null;
    growth=mode===4?cap((source.age+140)/3100,0,1):1;
    projectionMode=mode;
    const label=mode?"✦ NANO-HOLOGRAM · "+source.name+" · "+mode+"D"+(mode===5?" · "+(stateTarget?"Florescimento":"Equilíbrio"):""):("✦ NANO-HOLOGRAM · "+(source.label||""));
    if(badge.textContent!==label)badge.textContent=label;
   }
   if(source&&(source.key!==key||level>geometryCount)){
    const newKey=source.key!==key;
    const need=Math.min(fullPool,Math.max(26000,level*2));
    const target=densify(source,need);
    if(target){
     const old=newKey?(geometry||target):target; // re-densificar nao faz morph nem le buffer menor
     if(buffers)buffers.forEach((b,i)=>{gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,i?target:old,gl.STATIC_DRAW)});
     fromShape=old;
     geometry=target;geometryCount=need;key=source.key;sourceFile=source.file||null;exactSource=!!source.exact;
     if(newKey)mixAt=now;
     baseCount=source.points.length;
    }
   }
  }
  if(last){
   const ms=now-last;fps=fps*.94+(1000/Math.max(1,ms))*.06;
   state+=(stateTarget-state)*Math.min(.12,Math.max(0,ms)/650);
  }
  last=now;frames++;
  if(capability&&capability!=="Canvas 2D"&&!boosted&&now-usedAt>=60000){
   boosted=true;max=baseMax+extraPool;
   if(fps>=42)level=Math.min(max,level+extraPool);
  }
  if(now-sampleAt>1250&&frames>=8){
   if(fps<42)stateTarget=0;
   else if(fps>53)stateTarget=1;
   if(fps<42)level=Math.max(flat?1500:12000,Math.floor(level*.70));
   else if(fps>53)level=Math.min(max,level+(flat?350:3000));
   sampleAt=now;frames=0;
  }
  if(baseCount){
   if(!active){panel.hidden=false;panel.style.display="block";badge.hidden=!badge.textContent;badge.style.display=badge.textContent?"block":"none";active=true;}
   const f=cap((now-mixAt)/650,0,1),ease=f*f*(3-2*f);
   draw(elapsed,ease,cap(elapsed/420,.12,1));
  }
  frame=root.requestAnimationFrame(tick);
 }
 function launch(){
  layout=true;startAt=performance.now();sampleAt=startAt;frames=0;last=0;lastFlatPaint=0;fps=60;next=0;
  frame=root.requestAnimationFrame(tick);
 }
 function begin(){
  timer=0;
  if(!enabled())return;
  if(performance.now()-usedAt<3000){arm();return}
  if(!draw){
   if(!gpuTried&&root.navigator?.gpu){
    void bootGPU().then(ok=>{
     if(!ok&&!draw&&!boot())return;
     if(enabled()&&performance.now()-usedAt>=3000)launch();else arm();
    });
    return;
   }
   if(!boot())return;
  }
  launch();
 }
 panel.addEventListener("webglcontextlost",e=>{e.preventDefault();stop();if(useFlat())arm()});
 for(const type of ["pointermove","mousemove","pointerover","pointerdown","wheel","keydown","touchstart","touchmove"])root.addEventListener(type,touch,{passive:true,capture:true});
 attachInput(doc);
 function relayout(){
  layout=true;
  if(relayoutQueued)return;relayoutQueued=true;
  root.requestAnimationFrame(()=>{relayoutQueued=false;if(active&&fit())layout=false;armOnly()});
 }
 root.addEventListener("resize",relayout,{passive:true});
 root.addEventListener("scroll",relayout,{passive:true});
 doc.addEventListener("visibilitychange",()=>{if(doc.hidden)stop();else armOnly()});
 root.addEventListener("focus",armOnly);
 view.addEventListener("load",()=>{attachInput(view.contentDocument);attachInput(view.contentWindow);relayout()});
 try{attachInput(view.contentDocument);attachInput(view.contentWindow)}catch{}
 new MutationObserver(()=>{if(!enabled())stop();else armOnly()}).observe(view,{attributes:true,attributeFilter:["src","srcdoc"]});
 root.addEventListener("pagehide",e=>{disposed=!e.persisted;stop()});
 root.addEventListener("pageshow",armOnly);
 usedAt=performance.now()-3000;armOnly();
}
root.CRYPY_PROJETOR_NANO={start,status:()=>({active:false,renderer:null,points:0})};
})(window);
