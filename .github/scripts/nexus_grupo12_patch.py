#!/usr/bin/env python3
"""Patch cirúrgico na HOME: GRUPO12 reutiliza pontos nanoField, sem criar abelhas."""
from pathlib import Path
p=Path("index.html")
s=p.read_text(encoding="utf-8")
if "crypy-grupo12-home-bridge-v1" in s:
    print("Integração já presente; sem alterações.")
    raise SystemExit(0)
def once(old,new,label):
    global s
    n=s.count(old)
    if n!=1: raise RuntimeError(f"{label}: esperado 1 trecho, encontrado {n}")
    s=s.replace(old,new,1)
once('<script type="module">var ki=Object.create;',
'''<!-- crypy-grupo12-home-bridge-v1 -->
<script src="web3.1/CRYPY-BEE/BEE-CURSOR/NANOBOOTS/grupo12-desenhos-bridge.js"></script>
<script type="module">var ki=Object.create;''',"load bridge")
once('function nanoField(count){\n const cells=64,area=cells*cells;',
'''function clampG12(x,a,b){return Math.max(a,Math.min(b,x))}
function nanoField(count){
 // GRUPO 12: desenhar com partículas atuais, sem alterar o enxame.
 const g12api=window.CRYPY_GRUPO12_DESENHOS||null;
 const g12=g12api?g12api.create({duration:8,memoryLimit:96}):null;
 const g12x=new Float32Array(count),g12y=new Float32Array(count);
 const g12color=new Array(count),g12scratch={x:0,y:0,color:""};
 let g12next=-1,g12active=false;
 const cells=64,area=cells*cells;''',"nanoField setup")
once('dt=previous<0?1/60:Math.min(.05,Math.max(0,time-previous));\n   previous=time;damping=Math.exp(-2.15*dt);',
'''dt=previous<0?1/60:Math.min(.05,Math.max(0,time-previous));
   previous=time;damping=Math.exp(-2.15*dt);
   g12active=!!g12 && state===2;
   if(g12active && (g12next<0 || time>=g12next)){
     const source=g12api.getExternal&&g12api.getExternal();
     const external=source&&source.points&&source.points.length?source.points:null;
     const n=Math.max(1,Math.ceil(count/13));
     for(let j=11;j<count;j+=13){
       if(external){
         const q=external[Math.floor(j/13)%external.length];
         g12x[j]=(q[0]-450)/400*w*.72;
         g12y[j]=(q[1]-300)/300*h*.72;
         g12color[j]=typeof q[2]==="string"&&/^#[0-9a-f]{6}$/i.test(q[2])?q[2]:null;
       }else{
         const v=g12.target(Math.floor(j/13),n,time,g12scratch);
         g12x[j]=v.x*w*.72;
         g12y[j]=v.y*h*.72;
         g12color[j]=v.color;
       }
     }
     g12next=time+8;
   }''',"nanoField prepare")
once('const px=pressureX[b],py=pressureY[b];\n   const wallX=',
'''const px=pressureX[b],py=pressureY[b];
   if(g12active && j%13===11){
     goalX=.35*goalX+.65*clampG12((g12x[j]-dx)*.95,-12,12);
     goalY=.35*goalY+.65*clampG12((g12y[j]-dy)*.95,-12,12);
   }
   const wallX=''', "nanoField force")
once('return {prepare,move,load:()=>pressure,crowding:()=>crowding,horizontal:z=>bound(z,w),vertical:z=>bound(z,h)}',
'''return {prepare,move,load:()=>pressure,crowding:()=>crowding,
   patternColor:j=>g12active?g12color[j]:null,
   horizontal:z=>bound(z,w),vertical:z=>bound(z,h)}''',"nanoField output")
once('const pigment=swarmTone(h,Z,P);if(vE(P)){',
'''const pigment=(h!==8&&h!==11&&P%13===11&&field.patternColor(P))||swarmTone(h,Z,P);if(vE(P)){''',"nanoField color")
p.write_text(s,encoding="utf-8",newline="")
print("HOME atualizada:",len(s),"caracteres; 1 ponte, nanoboots existentes.")
