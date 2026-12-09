/* CRYPY WEB3.1 — três grupos lógicos de nanobots.
 * 4.394 unidades lógicas; renderização visual limitada para preservar desempenho.
 * Não executa reconhecimento biométrico nem identifica pessoas.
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
 hud.innerHTML='<strong>COLMEIA · 3 GRUPOS</strong><span>4.394 unidades lógicas · renderização otimizada</span><span>G1 Enxame: 1.465</span><span>G2 Exploradores: 1.465</span><span>G3 Holográfico RGB: 1.464</span>';
 document.body.append(canvas,hud);
 var reduced=root.matchMedia&&root.matchMedia("(prefers-reduced-motion: reduce)").matches;
 var dots=[];
 for(var i=0;i<GROUPS[0].visual;i++)dots.push({group:1,index:i,x:0,y:0,phase:i*.48});
 for(var j=0;j<GROUPS[1].visual;j++)dots.push({group:2,index:j,x:Math.random()*innerWidth,y:Math.random()*innerHeight,tx:Math.random()*innerWidth,ty:Math.random()*innerHeight,phase:j*.71,next:0});
 var symbols=["₿","◆","₮","C"];
 var last=0,raf=0,alive=true,paused=document.visibilityState==="hidden";
 function resize(){var dpr=Math.min(root.devicePixelRatio||1,1.5);canvas.width=Math.round(innerWidth*dpr);canvas.height=Math.round(innerHeight*dpr);canvas.style.width=innerWidth+"px";canvas.style.height=innerHeight+"px";ctx.setTransform(dpr,0,0,dpr,0,0);}
 function primaryNodes(){return Array.prototype.slice.call(document.querySelectorAll("[data-bee-primary],.crypy-nanobee,[data-bee]")).filter(function(el){var r=el.getBoundingClientRect();return r.width>0&&r.height>0;}).slice(0,13);}
 function draw(t){
  if(!alive||paused)return;
  var frameInterval=reduced?1000:50;
  if(t-last<frameInterval){raf=requestAnimationFrame(draw);return;}
  last=t;ctx.clearRect(0,0,innerWidth,innerHeight);
  var prim=primaryNodes();
  dots.forEach(function(p){
   if(p.group===1){
    var el=prim[p.index],r=el&&el.getBoundingClientRect();
    var cx=r?r.left+r.width/2:innerWidth*(.12+.76*((p.index%13)/12));
    var cy=r?r.top+r.height/2:innerHeight*(.18+.64*((p.index*7)%13)/12);
    p.x+=(cx-p.x)*.16;p.y+=(cy-p.y)*.16;
    var a=t*.001+p.phase,rad=5+2*Math.sin(a);
    ctx.beginPath();ctx.arc(p.x+Math.cos(a)*rad,p.y+Math.sin(a)*rad,1.7,0,Math.PI*2);ctx.fillStyle="#39ff88";ctx.shadowColor="#39ff88";ctx.shadowBlur=8;ctx.fill();ctx.shadowBlur=0;
   }else if(p.group===2){
    if(t>p.next){p.tx=18+Math.random()*(innerWidth-36);p.ty=18+Math.random()*(innerHeight-36);p.next=t+4500+Math.random()*6500;}
    var dx=p.tx-p.x,dy=p.ty-p.y;p.x+=dx*.0035;p.y+=dy*.0035;
    ctx.beginPath();ctx.arc(p.x,p.y,1.35,0,Math.PI*2);ctx.fillStyle="rgba(0,217,255,.8)";ctx.shadowColor="#00d9ff";ctx.shadowBlur=7;ctx.fill();ctx.shadowBlur=0;
   }
  });
  // Grupo 3: quatro símbolos em holograma 3D estilizado; sem leitura ou identificação facial.
  var cx=innerWidth*.5,cy=innerHeight*.5,scale=Math.min(innerWidth,innerHeight)*.12;
  for(var k=0;k<4;k++){
   var a=t*.00022+k*Math.PI/2, x=cx+Math.cos(a)*scale, y=cy+Math.sin(a)*scale*.55;
   var hue=(t*.06+k*90)%360;
   ctx.save();ctx.translate(x,y);ctx.rotate(Math.sin(t*.0004+k)*.12);
   ctx.strokeStyle="hsla("+hue+",100%,65%,.68)";ctx.fillStyle="hsla("+hue+",100%,70%,.14)";
   ctx.lineWidth=1.4;ctx.shadowColor="hsl("+hue+",100%,60%)";ctx.shadowBlur=18;
   ctx.beginPath();ctx.ellipse(0,0,20,25,0,0,Math.PI*2);ctx.fill();ctx.stroke();
   ctx.beginPath();ctx.ellipse(0,0,26,9,Math.sin(t*.0003+k)*.4,0,Math.PI*2);ctx.stroke();
   ctx.shadowBlur=0;ctx.fillStyle="#fff";ctx.font="bold 17px system-ui";ctx.textAlign="center";ctx.textBaseline="middle";ctx.fillText(symbols[k],0,1);
   ctx.restore();
  }
  raf=requestAnimationFrame(draw);
 }
 root.addEventListener("resize",resize,{passive:true});
 document.addEventListener("visibilitychange",function(){
  paused=document.visibilityState==="hidden";
  if(paused&&raf){cancelAnimationFrame(raf);raf=0;}
  else if(alive&&!raf){last=0;raf=requestAnimationFrame(draw);}
 });
 root.addEventListener("pagehide",function(){alive=false;if(raf)cancelAnimationFrame(raf);raf=0;},{once:true});
 resize();
 // Inicializa o primeiro grupo próximo das posições-alvo para evitar salto a partir do canto.
 dots.forEach(function(p){if(p.group===1){p.x=innerWidth*.5;p.y=innerHeight*.5;}});
 if(!paused)raf=requestAnimationFrame(draw);
 root.CRYPY_NANOBOT_GROUPS=Object.freeze({
  version:"1.0.0",status:"LOGICAL_GROUPS_RENDERING_OPTIMIZED",
  total:total,groups:GROUPS.map(function(g){return Object.freeze({id:g.id,name:g.name,count:g.count,visualRepresentatives:g.visual});}),
  visualMode:"CANVAS_REPRESENTATIVES",biometricFaceRecognition:false,
  stats:function(){return {total:total,groups:GROUPS.map(function(g){return {id:g.id,name:g.name,count:g.count};}),renderedRepresentatives:dots.length+4,biometricFaceRecognition:false};}
 });
})(window);
