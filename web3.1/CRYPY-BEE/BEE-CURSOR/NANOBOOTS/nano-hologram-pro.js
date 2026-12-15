/* NANO-HOLOGRAM 3D PRO — camada visual da HOME. Não cria agentes nem altera contagens lógicas. */
(function(root){
"use strict";
const vertex=`
precision highp float;
attribute vec3 p0,p1,c0,c1;
attribute float seed;
uniform float t,mixShape,aspect,px;
varying vec3 rgb;
varying float light,scan,opacity;
void main(){
 vec3 p=mix(p0,p1,mixShape);
 vec3 a=vec3(.19+t*.11,t*.39,.08+t*.09);
 float cx=cos(a.x),sx=sin(a.x),cy=cos(a.y),sy=sin(a.y),cz=cos(a.z),sz=sin(a.z);
 p=vec3(p.x,p.y*cx-p.z*sx,p.y*sx+p.z*cx);
 p=vec3(p.x*cy+p.z*sy,p.y,-p.x*sy+p.z*cy);
 p=vec3(p.x*cz-p.y*sz,p.x*sz+p.y*cz,p.z);
 float perspective=3.4/(3.4-p.z);
 vec2 fit=vec2(min(1.,1./aspect),min(1.,aspect));
 gl_Position=vec4(p.xy*fit*.80*perspective,clamp(-p.z*.27,-.9,.9),1.);
 gl_PointSize=clamp(px*(1.1+1.9*seed)*perspective,1.,7.);
 rgb=mix(c0,c1,mixShape);
 light=clamp(.53+.38*p.z,.27,.88);
 scan=.83+.17*sin(39.*p.y-t*3.8);
 opacity=.78+.22*sin(t*3.+seed*19.);
}`;
const fragment=`
precision mediump float;
varying vec3 rgb;
varying float light,scan,opacity;
uniform float gain;
void main(){
 float d=length(gl_PointCoord-.5)*2.;
 if(d>=1.)discard;
 float core=1.-smoothstep(.05,.52,d);
 float halo=(1.-d)*(1.-d);
 vec3 tone=rgb*.86+vec3(.04,.105,.14);
 vec3 luminous=tone*(1.0+light)+core*.09;
 float alpha=(core*.72+halo*.28)*scan*opacity*gain;
 gl_FragColor=vec4(luminous,alpha);
}`;
let started=false;
const cap=(x,a,b)=>Math.max(a,Math.min(b,x));
const unit=n=>((n>>>0)%65536)/65536;
const hash=i=>Math.imul((i+17)^0x9e3779b9,0x85ebca6b)^Math.imul(i+3,0xc2b2ae35);
function start(o){
 if(started||!o?.view||typeof o.source!=="function")return;
 started=true;
 const view=o.view,doc=root.document,reduced=root.matchMedia?.("(prefers-reduced-motion: reduce)");
 const panel=doc.createElement("canvas");
 panel.id="nano-hologram-pro";
 panel.setAttribute("aria-hidden","true");
 panel.hidden=true;
 panel.style.cssText="position:fixed;z-index:1003;pointer-events:none;background:radial-gradient(ellipse at center,rgba(2,7,14,.30),transparent 73%)";
 doc.body.append(panel);
 let gl=null,draw=null,buffers=null,dead=false,usedAt=0,next=0,frame=0,timer=0,layout=true;
 let startAt=0,sampleAt=0,last=0,fps=0,frames=0,level=0,max=100000,capability=null;
 let geometry=null,key="",sourceFile=null,mixAt=0,active=false,baseCount=0;
 let disposed=false;
 function stats(){return {active,renderer:capability,points:active?level:0,limit:max,source:active?key:null,sourceFile:active?sourceFile:null,fps:Math.round(fps)}}
 root.CRYPY_PROJETOR_NANO.status=stats;
 function enabled(){
  return !dead&&!disposed&&!doc.hidden&&!reduced?.matches&&view.isConnected&&!doc.querySelector(".layout > aside.mobile-expanded")&&view.hasAttribute("srcdoc")&&!view.hasAttribute("src");
 }
 function clear(){if(gl&&!gl.isContextLost())gl.clear(gl.COLOR_BUFFER_BIT)}
 function stop(){
  root.clearTimeout(timer);timer=0;
  if(frame)root.cancelAnimationFrame(frame);
  frame=0;if(active)clear();active=false;panel.hidden=true;last=0;
 }
 function arm(){
  stop();
  if(enabled())timer=root.setTimeout(begin,Math.max(0,3000-(performance.now()-usedAt)));
 }
 function touch(){usedAt=performance.now();arm()}
 function compile(type,source){
  const sh=gl.createShader(type);gl.shaderSource(sh,source);gl.compileShader(sh);
  if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS)){gl.deleteShader(sh);throw Error("shader");}
  return sh;
 }
 function boot(){
  gl=panel.getContext("webgl",{alpha:true,antialias:false,depth:false,stencil:false,premultipliedAlpha:true,powerPreference:"low-power"});
  if(!gl){dead=true;capability="legado";return false}
  try{
   const gpu=gl.createProgram(),v=compile(gl.VERTEX_SHADER,vertex),f=compile(gl.FRAGMENT_SHADER,fragment);
   gl.attachShader(gpu,v);gl.attachShader(gpu,f);gl.linkProgram(gpu);gl.deleteShader(v);gl.deleteShader(f);
   if(!gl.getProgramParameter(gpu,gl.LINK_STATUS))throw Error("program");
   gl.useProgram(gpu);
   buffers=[gl.createBuffer(),gl.createBuffer()];
   const seeds=new Float32Array(100000);
   for(let i=0;i<seeds.length;i++)seeds[i]=unit(hash(i+131));
   const seedBuffer=gl.createBuffer(),sd=gl.getAttribLocation(gpu,"seed");
   gl.bindBuffer(gl.ARRAY_BUFFER,seedBuffer);gl.bufferData(gl.ARRAY_BUFFER,seeds,gl.STATIC_DRAW);
   gl.enableVertexAttribArray(sd);gl.vertexAttribPointer(sd,1,gl.FLOAT,false,0,0);
   const attrs=["p0","c0","p1","c1"].map(s=>gl.getAttribLocation(gpu,s));
   const u=Object.fromEntries(["t","mixShape","aspect","px","gain"].map(s=>[s,gl.getUniformLocation(gpu,s)]));
   gl.clearColor(0,0,0,0);gl.enable(gl.BLEND);
   // Additive light on the transparent layer; core and halo use different intensity.
   gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE,gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
   capability="WebGL";
   draw=(elapsed,dt,fade)=>{
    buffers.forEach((b,i)=>{
     gl.bindBuffer(gl.ARRAY_BUFFER,b);
     gl.enableVertexAttribArray(attrs[i*2]);gl.vertexAttribPointer(attrs[i*2],3,gl.FLOAT,false,24,0);
     gl.enableVertexAttribArray(attrs[i*2+1]);gl.vertexAttribPointer(attrs[i*2+1],3,gl.FLOAT,false,24,12);
    });
    gl.uniform1f(u.t,elapsed/1000);gl.uniform1f(u.mixShape,dt);gl.uniform1f(u.aspect,panel.width/panel.height);
    gl.uniform1f(u.px,cap(Math.min(panel.width,panel.height)/420,1,2.1));
    gl.uniform1f(u.gain,fade*cap(39000/level,.50,.98));
    clear();gl.drawArrays(gl.POINTS,0,level);
   };
   return true;
  }catch{dead=true;capability="legado";return false}
 }
 function fit(){
  layout=false;
  const r=view.getBoundingClientRect(),head=doc.querySelector("body > header")?.getBoundingClientRect().bottom||0;
  const x=Math.max(0,r.left),y=Math.max(head,r.top),w=Math.floor(Math.min(root.innerWidth,r.right)-x),h=Math.floor(Math.min(root.innerHeight,r.bottom)-y);
  if(w<130||h<115)return false;
  const side=Math.min(920,w,h*1.5),high=Math.min(780,h);
  const left=x+(w-side)/2,top=y+(h-high)/2;
  const dpr=Math.min(root.devicePixelRatio||1,w<700?1.0:1.35);
  panel.style.left=left+"px";panel.style.top=top+"px";panel.style.width=side+"px";panel.style.height=high+"px";
  const bw=Math.floor(side*dpr),bh=Math.floor(high*dpr);
  if(panel.width!==bw||panel.height!==bh){panel.width=bw;panel.height=bh;gl.viewport(0,0,bw,bh)}
  const ceiling=w<650?48000:100000;
  if(!level)level=w<650?24000:52000;
  max=ceiling;level=Math.min(level,max);
  return true;
 }
 function densify(src){
  const {kind,points}=src;
  if(!Array.isArray(points)||!points.length)return null;
  const out=new Float32Array(100000*6), palette=new Map();
  for(let i=0,j=0;i<100000;i++,j+=6){
   const q=points[Math.floor(unit(hash(i))*points.length)],roll=unit(hash(i+417)),wing=unit(hash(i+879));
   const fuzz=i<points.length?.008:.019;
   let x,y,z,hex;
   if(kind==="mesh"){[x,y,z]=q;y=-y;hex=null}
   else if(kind==="photo"){x=q[0]*.99;y=q[1]*.99;hex=q[2];z=(roll-.5)*(.09+.2*cap(1-Math.hypot(x,y),0,1));}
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
   if(source&&source.key!==key){
    const target=densify(source);
    if(target){
     const old=geometry||target;
     buffers.forEach((b,i)=>{gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,i?target:old,gl.STATIC_DRAW)});
     geometry=target;key=source.key;sourceFile=source.file||null;mixAt=now;baseCount=source.points.length;
    }
   }
  }
  if(last){const ms=now-last;fps=fps*.94+(1000/Math.max(1,ms))*.06}
  last=now;frames++;
  if(now-sampleAt>1250&&frames>=8){
   if(fps<42)level=Math.max(12000,Math.floor(level*.78));
   else if(fps>53)level=Math.min(max,level+6000);
   sampleAt=now;frames=0;
  }
  if(baseCount){
   panel.hidden=false;active=true;
   const f=cap((now-mixAt)/1100,0,1),ease=f*f*(3-2*f);
   draw(elapsed,ease,cap(elapsed/720,.085,1));
  }
  frame=root.requestAnimationFrame(tick);
 }
 function begin(){
  timer=0;
  if(!enabled())return;
  if(performance.now()-usedAt<3000){arm();return}
  if(!draw&&!boot())return;
  layout=true;startAt=performance.now();sampleAt=startAt;frames=0;last=0;fps=60;next=0;
  frame=root.requestAnimationFrame(tick);
 }
 panel.addEventListener("webglcontextlost",e=>{e.preventDefault();dead=true;capability="legado";stop()});
 panel.addEventListener("webglcontextrestored",()=>{dead=false;draw=null;geometry=null;key="";baseCount=0;touch()});
 for(const type of ["pointermove","pointerdown","wheel","keydown"])root.addEventListener(type,touch,{passive:true});
 function relayout(){layout=true;touch()}
 root.addEventListener("resize",relayout,{passive:true});
 root.addEventListener("scroll",relayout,{passive:true});
 doc.addEventListener("visibilitychange",touch);
 view.addEventListener("load",relayout);
 new MutationObserver(touch).observe(view,{attributes:true,attributeFilter:["src","srcdoc"]});
 const menus=new MutationObserver(touch);
 doc.querySelectorAll(".layout > aside").forEach(menu=>menus.observe(menu,{attributes:true,attributeFilter:["class"]}));
 reduced?.addEventListener?.("change",touch);
 root.addEventListener("pagehide",e=>{disposed=!e.persisted;stop()});
 root.addEventListener("pageshow",touch);
 touch();
}
root.CRYPY_PROJETOR_NANO={start,status:()=>({active:false,renderer:null,points:0})};
})(window);
