/* CRYPY WEB3.1 — três grupos lógicos de nanobots.
 * 4.394 unidades lógicas; renderização visual limitada e adaptativa.
 * Sem reconhecimento biométrico, identificação facial ou processos independentes por unidade.
 */
(function(root){
 "use strict";
 if(root.__CRYPY_NANOBOT_GROUPS_V1__) return;
 root.__CRYPY_NANOBOT_GROUPS_V1__=true;
 var GROUPS=[
  {id:1,name:"ENXAME",count:1465,visual:13,color:"#39ff88"},
  {id:2,name:"EXPLORADORES",count:1465,visual:24,color:"#00d9ff"},
  {id:3,name:"HOLOGRÁFICO RGB",count:1464,visual:4,color:"#ff4de3"}
 ];
 var total=GROUPS.reduce(function(n,g){return n+g.count;},0);
 var canvas=document.createElement("canvas");canvas.id="crypy-nanobot-groups-canvas";canvas.setAttribute("aria-hidden","true");
 var ctx=canvas.getContext("2d",{alpha:true});if(!ctx)return;
 var hud=document.createElement("div");hud.id="crypy-nanobot-groups-status";
 hud.innerHTML='<strong>COLMEIA · 3 GRUPOS</strong><span>4.394 unidades lógicas · renderização adaptativa</span><span>G1 Enxame: 1.465</span><span>G2 Exploradores: 1.465</span><span>G3 Holográfico RGB: 1.464</span>';
 document.body.append(canvas,hud);
 var reducedQuery=root.matchMedia?root.matchMedia("(prefers-reduced-motion: reduce)"):null;
 var reduced=!!(reducedQuery&&reducedQuery.matches);
 var lowMemory=Number(navigator.deviceMemory||4)<=2;
 var frameDelay=reduced?1000:(lowMemory?100:50);
 var maxDpr=lowMemory?1:1.25;
 var dots=[];
 for(var i=0;i<GROUPS[0].visual;i++)dots.push({group:1,index:i,x:0,y:0,phase:i*.48,cx:0,cy:0});
 for(var j=0;j<GROUPS[1].visual;j++)dots.push({group:2,index:j,x:Math.random()*innerWidth,y:Math.random()*innerHeight,tx:Math.random()*innerWidth,ty:Math.random()*innerHeight,phase:j*.71,next:0});
 var symbols=["₿","◆","₮","C"];
 var raf=0,timer=0,alive=true,paused=document.visibilityState==="hidden",last=0,lastLayout=0,prim=[];
 function resize(){
  var dpr=Math.min(root.devicePixelRatio||1,maxDpr);
  canvas.width=Math.round(innerWidth*dpr);canvas.height=Math.round(innerHeight*dpr);
  canvas.style.width=innerWidth+"px";canvas.style.height=innerHeight+"px";
  ctx.setTransform(dpr,0,0,dpr,0,0);
  lastLayout=0;
 }
 function refreshAnchors(t){
  if(t-lastLayout<250)return;
  lastLayout=t;
  prim=Array.prototype.slice.call(document.querySelectorAll("[data-bee-primary],.crypy-nanobee,[data-bee]")).filter(function(el){
   var r=el.getBoundingClientRect();return r.width>0&&r.height>0;
  }).slice(0,13);
  dots.forEach(function(p){
   if(p.group!==1)return;
   var el=prim[p.index],r=el&&el.getBoundingClientRect();
   p.cx=r?r.left+r.width/2:innerWidth*(.12+.76*(p.index/12));
   p.cy=r?r.top+r.height/2:innerHeight*(.18+.64*((p.index*7)%13)/12);
  });
 }
 function schedule(){
  if(!alive||paused||timer||raf)return;
  timer=root.setTimeout(function(){timer=0;if(!alive||paused)return;raf=root.requestAnimationFrame(draw);},frameDelay);
 }
 function draw(t){
  raf=0;if(!alive||paused)return;
  if(!last)last=t;
  var elapsed=Math.min(100,Math.max(0,t-last));last=t;
  ctx.clearRect(0,0,innerWidth,innerHeight);
  refreshAnchors(t);
  var motionScale=reduced?0:Math.min(1,elapsed/50);
  dots.forEach(function(p){
   if(p.group===1){
    p.x+=(p.cx-p.x)*.16;p.y+=(p.cy-p.y)*.16;
    var a=t*.001+p.phase,rad=5+2*Math.sin(a);
    ctx.beginPath();ctx.arc(p.x+Math.cos(a)*rad,p.y+Math.sin(a)*rad,1.7,0,Math.PI*2);
    ctx.fillStyle="#39ff88";ctx.fill();
   }else if(p.group===2){
    if(t>p.next){p.tx=18+Math.random()*Math.max(1,innerWidth-36);p.ty=18+Math.random()*Math.max(1,innerHeight-36);p.next=t+4500+Math.random()*6500;}
    p.x+=(p.tx-p.x)*(.0035*motionScale);p.y+=(p.ty-p.y)*(.0035*motionScale);
    ctx.beginPath();ctx.arc(p.x,p.y,1.35,0,Math.PI*2);ctx.fillStyle="rgba(0,217,255,.8)";ctx.fill();
   }
  });
  // Grupo 3: quatro símbolos em holograma estilizado, com efeitos limitados para poupar GPU.
  var cx=innerWidth*.5,cy=innerHeight*.5,scale=Math.min(innerWidth,innerHeight)*.12;
  for(var k=0;k<4;k++){
   var a=t*.00022+k*Math.PI/2,x=cx+Math.cos(a)*scale,y=cy+Math.sin(a)*scale*.55;
   var hue=(t*.06+k*90)%360;
   ctx.save();ctx.translate(x,y);ctx.rotate(Math.sin(t*.0004+k)*.12);
   ctx.strokeStyle="hsla("+hue+",100%,65%,.68)";ctx.fillStyle="hsla("+hue+",100%,70%,.14)";
   ctx.lineWidth=1.4;ctx.beginPath();ctx.ellipse(0,0,20,25,0,0,Math.PI*2);ctx.fill();ctx.stroke();
   ctx.beginPath();ctx.ellipse(0,0,26,9,Math.sin(t*.0003+k)*.4,0,Math.PI*2);ctx.stroke();
   ctx.fillStyle="#fff";ctx.font="bold 17px system-ui";ctx.textAlign="center";ctx.textBaseline="middle";ctx.fillText(symbols[k],0,1);
   ctx.restore();
  }
  schedule();
 }
 function stop(){if(timer)root.clearTimeout(timer);if(raf)root.cancelAnimationFrame(raf);timer=0;raf=0;}
 function resume(){if(!alive||paused)return;last=0;schedule();}
 root.addEventListener("resize",resize,{passive:true});
 document.addEventListener("visibilitychange",function(){paused=document.visibilityState==="hidden";if(paused)stop();else resume();});
 root.addEventListener("pagehide",function(){alive=false;stop();},{once:true});
 if(reducedQuery&&typeof reducedQuery.addEventListener==="function"){
  reducedQuery.addEventListener("change",function(e){reduced=!!e.matches;frameDelay=reduced?1000:(lowMemory?100:50);stop();resume();});
 }
 resize();
 dots.forEach(function(p){if(p.group===1){p.x=innerWidth*.5;p.y=innerHeight*.5;}});
 if(!paused)schedule();
 root.CRYPY_NANOBOT_GROUPS=Object.freeze({
  version:"1.1.0",status:"LOGICAL_GROUPS_RENDERING_ADAPTIVE",
  total:total,groups:GROUPS.map(function(g){return Object.freeze({id:g.id,name:g.name,count:g.count,visualRepresentatives:g.visual});}),
  visualMode:"ADAPTIVE_CANVAS_REPRESENTATIVES",biometricFaceRecognition:false,
  performance:Object.freeze({targetFps:reduced?1:(lowMemory?10:20),devicePixelRatioCap:maxDpr,layoutRefreshMs:250,pausesWhenHidden:true}),
  stats:function(){return {total:total,groups:GROUPS.map(function(g){return {id:g.id,name:g.name,count:g.count};}),renderedRepresentatives:dots.length+4,biometricFaceRecognition:false,performance:{targetFps:reduced?1:(lowMemory?10:20),devicePixelRatioCap:maxDpr,layoutRefreshMs:250,paused:paused}};}
 });
})(window);
