/* CRYPY BEE-CURSOR — integração leve da Colmeia WEB3.1 */
(() => {
  "use strict";
  if (window.__CRYPY_OFFICIAL_BEE_CURSOR__) return;
  window.__CRYPY_OFFICIAL_BEE_CURSOR__ = true;
  const BASE="/web3.1/CRYPY-BEE/BEE-CURSOR/assets/";
  const DEFINITIONS=[["mel.png",5],["viva.png",5],["lua.png",5],["flor.png",5],["faísca.png",5],["eco.png",5],["lia.png",5],["bit.png",5],["prisma.png",5],["nova.png",5],["aura.png",5],["lucy.png",12],["baby.png",12]];
  const PATTERNS=["spiral","circle","heart","star","infinity","honeycomb","wave","zigzag","flower","crown","butterfly","diamond","cloud","lightning"];
  const root=document.createElement("div");root.id="crypy-official-bee-cursor";root.setAttribute("aria-hidden","true");
  Object.assign(root.style,{position:"fixed",inset:"0",zIndex:"99999",pointerEvents:"none",overflow:"hidden"});document.body.appendChild(root);
  const pointer={x:innerWidth/2,y:innerHeight/2,last:performance.now()},bees=[];
  const rand=(a,b)=>a+Math.random()*(b-a),pick=a=>a[Math.floor(Math.random()*a.length)];
  let following=true,mode="explore",modeUntil=0,pattern="spiral",center={x:pointer.x,y:pointer.y},waypoint={x:pointer.x,y:pointer.y},waypointUntil=0,raf=0,lastFrame=performance.now();
  function onPointer(e){pointer.x=e.clientX;pointer.y=e.clientY;pointer.last=performance.now();following=true;}
  window.addEventListener("pointermove",onPointer,{passive:true});
  window.addEventListener("touchmove",e=>{const t=e.touches&&e.touches[0];if(t)onPointer(t);},{passive:true});
  window.addEventListener("resize",()=>{pointer.x=Math.min(pointer.x,innerWidth);pointer.y=Math.min(pointer.y,innerHeight);},{passive:true});
  DEFINITIONS.forEach((d,i)=>{const img=document.createElement("img");img.alt="";img.draggable=false;img.src=BASE+encodeURIComponent(d[0]);Object.assign(img.style,{position:"absolute",left:"0",top:"0",width:d[1]+"px",height:d[1]+"px",objectFit:"contain",pointerEvents:"none",userSelect:"none",willChange:"transform",opacity:"0",filter:"drop-shadow(0 0 2px rgba(120,255,90,.28))"});root.appendChild(img);img.onload=()=>img.style.opacity="1";img.onerror=()=>img.style.display="none";bees.push({el:img,x:rand(0,innerWidth),y:rand(0,innerHeight),vx:0,vy:0,phase:i/13*Math.PI*2,seed:rand(0,10),size:d[1]});});
  function offset(p,t,r,phase){const a=t*.62+phase;switch(p){
    case"circle":return{x:Math.cos(a)*r,y:Math.sin(a)*r*.86};
    case"spiral":{const q=10+(t%7)/7*r*1.15;return{x:Math.cos(t*1.35+phase)*q,y:Math.sin(t*1.35+phase)*q*.9};}
    case"heart":{const x=16*Math.pow(Math.sin(a),3),y=13*Math.cos(a)-5*Math.cos(2*a)-2*Math.cos(3*a)-Math.cos(4*a);return{x:x*r/16,y:-y*r/16};}
    case"star":{const q=r*(.62+.38*Math.cos(5*a));return{x:Math.cos(a)*q,y:Math.sin(a)*q*.92};}
    case"infinity":{const q=1+Math.sin(a)**2;return{x:r*1.18*Math.cos(a)/q,y:r*1.05*Math.sin(a)*Math.cos(a)/q};}
    case"honeycomb":{const seg=Math.PI/3,u=((a%seg)+seg)%seg-seg/2,q=r*Math.cos(Math.PI/6)/Math.cos(u);return{x:Math.cos(a)*q,y:Math.sin(a)*q*.9};}
    case"wave":return{x:(t*28)%(r*2.5)-r*1.25,y:Math.sin(t*2.1+phase)*r*.48};
    case"zigzag":{const u=((t*.55+phase/(Math.PI*2))%1+1)%1;return{x:u*r*2.4-r*1.2,y:((u<.5?u*2:2-u*2)-.5)*r*1.1};}
    case"flower":{const q=r*(.42+.58*Math.pow(Math.abs(Math.cos(2.5*a)),.75));return{x:Math.cos(a)*q,y:Math.sin(a)*q*.9};}
    case"crown":return{x:Math.cos(a)*r*1.18,y:Math.sin(a)*r*.42-Math.max(0,Math.cos(3*a))*r*.52+r*.18};
    case"butterfly":{const q=Math.exp(Math.cos(a))-2*Math.cos(4*a)-Math.pow(Math.sin(a/12),5);return{x:Math.sin(a)*q*r/3.1,y:-Math.cos(a)*q*r/3.8};}
    case"diamond":return{x:r*1.22*Math.sign(Math.cos(a))*Math.pow(Math.abs(Math.cos(a)),.62),y:r*.98*Math.sign(Math.sin(a))*Math.pow(Math.abs(Math.sin(a)),.62)};
    case"cloud":return{x:Math.cos(a)*r*1.35,y:Math.sin(a)*r*.5-Math.max(0,Math.cos(3*a))*r*.38+r*.12};
    default:return{x:Math.cos(a)*r,y:Math.sin(a)*r};
  }}
  function nextMode(now){mode=pick(["explore","gather","scatter","draw","drift"]);pattern=pick(PATTERNS);modeUntil=now+rand(3000,7000);}
  function tick(now){raf=requestAnimationFrame(tick);if(document.hidden){lastFrame=now;return;}const dt=Math.min(.05,Math.max(.008,(now-lastFrame)/1000));lastFrame=now;const step=dt*60,t=now/1000;
    if(now-pointer.last>1800)following=false;
    if(following){center.x+=(pointer.x-center.x)*Math.min(1,.22*step);center.y+=(pointer.y-center.y)*Math.min(1,.22*step);}
    else{if(now>modeUntil)nextMode(now);if(now>waypointUntil){waypoint={x:rand(innerWidth*.12,innerWidth*.88),y:rand(innerHeight*.12,innerHeight*.88)};waypointUntil=now+rand(1200,3500);}center.x+=(waypoint.x-center.x)*.008*step;center.y+=(waypoint.y-center.y)*.008*step;}
    bees.forEach((b,i)=>{let tx,ty,speed;if(following){const a=b.phase+Math.sin(t*.6+b.seed)*.5,r=30+(b.seed*13)%18,z=t*8+b.seed*2+i*1.3;tx=pointer.x+Math.cos(a)*r+Math.sin(z)*8;ty=pointer.y+Math.sin(a)*r+Math.cos(z*.82)*6;speed=3.6;}
      else if(mode==="draw"){const q=offset(pattern,t,b.size>5?75:58,b.phase);tx=center.x+q.x;ty=center.y+q.y;speed=2.5;}
      else{const r=mode==="scatter"||mode==="explore"?120:mode==="gather"?35:75,a=b.phase+Math.sin(t*.11+b.seed)*.8;tx=center.x+Math.cos(a)*r;ty=center.y+Math.sin(a)*r*.85;speed=mode==="gather"?1.8:2.3;}
      let ax=0,ay=0;for(let j=0;j<bees.length;j++){if(i===j)continue;const dx=b.x-bees[j].x,dy=b.y-bees[j].y,d2=dx*dx+dy*dy;if(d2<22*22&&d2>.1){const d=Math.sqrt(d2),f=(22-d)/22;ax+=dx/d*f*2.5;ay+=dy/d*f*2.5;}}
      const dx=tx-b.x+ax*6,dy=ty-b.y+ay*6,d=Math.max(1,Math.hypot(dx,dy)),v=speed*(following?1:.75),acc=following?.24:.11;
      b.vx+=(dx/d*v-b.vx)*Math.min(1,acc*step);b.vy+=(dy/d*v-b.vy)*Math.min(1,acc*step);b.x+=b.vx*step;b.y+=b.vy*step;b.x=Math.max(8,Math.min(innerWidth-8,b.x));b.y=Math.max(8,Math.min(innerHeight-8,b.y));
      const tilt=Math.max(-22,Math.min(22,b.vx*3.2)),bob=Math.sin(t*2.4+i*1.4)*1.4;b.el.style.transform="translate3d("+(b.x-b.size/2)+"px,"+(b.y-b.size/2+bob)+"px,0) rotate("+tilt+"deg)";
    });
  }
  document.addEventListener("visibilitychange",()=>{lastFrame=performance.now();});
  raf=requestAnimationFrame(tick);window.addEventListener("pagehide",()=>cancelAnimationFrame(raf),{once:true});
})();