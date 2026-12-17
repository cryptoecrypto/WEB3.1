from pathlib import Path
import subprocess
import sys

path = Path(sys.argv[1])
page = path.read_text(encoding='utf-8')
runtime = r"""function createCollectiveFlight(){
 const N=13, horizons=[0,16,32,48], names=['treino da MEL','validação','voo ajustado'];
 const px=new Float64Array(N),py=new Float64Array(N),train=new Float64Array(4);
 const base=new Float64Array(N),trial=new Float64Array(N);
 let stage=0,n=0,chosen=0,last=-1,lastX,lastY,blend=0,round=0,lastTrial=null,proof=null,training=null;
 function reset(){stage=n=chosen=0;train.fill(0);base.fill(0);trial.fill(0)}
 function report(){return {phase:names[stage],samples:n,round,training,validation:lastTrial,verification:proof,active:stage===2}}
 function render(){
   const out=document.getElementById('bee-transfer');
   if(!out)return;
   const r=proof||lastTrial;
   out.title='Erro médio de distância ao cursor, em pixels. Medição local em etapas independentes de 180 amostras.';
   out.textContent='MEL → 12 abelhas · '+names[stage]+' · '+n+'/180 movimentos'+
     (r?' · '+(proof?'Conferência':'Validação')+' do ciclo '+r.round+' · '+r.better+'/12 melhoraram · erro médio '+r.before.toFixed(2)+' → '+r.after.toFixed(2)+' px · '+r.gain.toFixed(1)+'% de redução · '+r.result:' · aguardando medição');
 }
 function finish(){
   if(stage===0){
     round++;proof=lastTrial=null;chosen=train.indexOf(Math.min(...train));
     training={round,ms:horizons[chosen],before:train[0]/n,after:train[chosen]/n};
     if(train[0]>0&&train[chosen]<train[0]*.97){stage=1;n=0;proof=lastTrial=null}
     else reset();
   }else{
     const peers=[];let before=0,after=0,better=0;
     for(let i=1;i<N;i++){
       before+=base[i];after+=trial[i];if(trial[i]<base[i]*.99)better++;
       peers.push({index:i,before:base[i]/n,after:trial[i]/n});
     }
     const gain=before>0?100*(1-after/before):0;
     const pass=better===12&&gain>=3&&trial[0]<=base[0];
     const record={round,ms:horizons[chosen],samples:n,peers,before:before/(12*n),after:after/(12*n),better,gain,
       result:pass?(stage===1?'adotado para teste':'ganho mantido'):(stage===1?'descartado':'revertido')};
     if(stage===1)lastTrial=record;else proof=record;
     if(pass){stage=2;n=0;base.fill(0);trial.fill(0)}else reset();
   }
   render()
 }
 const project=(a,v,b,ms)=>a+Math.max(-b-a,Math.min(b-a,v*ms));
 function step(t,x,y,X,Y,tx,ty,unit,moving,w,h){
   if(x.length<N||y.length<N||!(unit>0))return;
   const dt=t-last,ok=last>=0&&dt>0&&dt<=.08&&!document.hidden;
   const measure=ok&&moving&&(tx!==lastX||ty!==lastY)&&Number.isFinite(tx+ty);
   last=t;lastX=tx;lastY=ty;
   blend=ok?Math.max(0,Math.min(1,blend+(moving&&stage===2?1:-1)*dt*12)):0;
   const score=measure&&(stage!==2||blend===1);
   for(let i=0;i<N;i++){
     const dx=x[i]-px[i],dy=y[i]-py[i];px[i]=x[i];py[i]=y[i];
     if(!ok||(!score&&!blend))continue;
     const speed=Math.hypot(dx,dy);
     const factor=Math.min(1/(dt*1000),.85/(48*Math.max(speed,1e-9)));
     const vx=dx*factor,vy=dy*factor;
     
     const a=project(x[i],vx,w,horizons[chosen]),b=project(y[i],vy,h,horizons[chosen]);
     if(blend){X[i]=x[i]+blend*(a-x[i]);Y[i]=y[i]+blend*(b-y[i])}
     if(!score)continue;
     if(stage===0){
       if(i===0)for(let j=0;j<4;j++)train[j]+=unit*Math.hypot(tx-project(x[i],vx,w,horizons[j]),ty-project(y[i],vy,h,horizons[j]));
     }else{
       base[i]+=unit*Math.hypot(tx-x[i],ty-y[i]);
       trial[i]+=unit*Math.hypot(tx-a,ty-b);
     }
   }
   if(score&&++n===180)finish();else if(score&&n%30===0)render()
 }
 return {step,report,render}
}
const collectiveFlight=createCollectiveFlight();
window.CRYPY_COLLECTIVE_REPORT=collectiveFlight.report;
"""
test = r"""const beeSkills={driftX:new Float64Array(13),driftY:new Float64Array(13)};
const window={},document={hidden:false,getElementById:()=>null};
function run(type,hz=60){
const brain=createCollectiveFlight(),fly=beeFlock(13),A=()=>new Float64Array(13),x=A(),y=A(),h=A(),X=A(),Y=A(),traits=Array.from({length:13},(_,i)=>({phase:i*.4,tempo:i*.03}));
let max=0,seen=false;
for(let i=0;i<=600;i++){
 let t=i/hz,tx=14*Math.sin(t*1.5),ty=9*Math.cos(t*1.7);
 if(type==='still'){tx=3;ty=4}
 if(type==='reverse'&&i>360){tx=x[0]-.0001*i;ty=y[0]}
 fly(t,x,y,h,48,28,true,tx,ty,0,traits);X.set(x);Y.set(y);
 brain.step(t,x,y,X,Y,tx,ty,10,true,48,28);
 for(let b=0;b<13;b++){let delta=Math.hypot(X[b]-x[b],Y[b]-y[b]);if(delta>.85001||!Number.isFinite(delta)||i<=360&&delta>0)throw Error('bounds');max=Math.max(max,delta)}
 if(brain.report().active)seen=true;
}
let r=brain.report();console.log(type,hz,r.phase,r.training,r.validation?.gain,r.verification?.gain,r.verification?.better,max,seen);
if(type==='curve'&&(!r.active||r.verification?.better!==12||r.verification.gain<3))throw Error('transfer');
if(type==='still'&&(seen||r.samples))throw Error('idle');
if(type==='reverse'&&(!seen||r.active||r.verification?.result!=='revertido'))throw Error('rollback');
return r
}
for(let fps of [30,60,120])run('curve',fps);run('still');run('reverse');"""
def patch(anchor, replacement):
    global page
    if page.count(anchor) != 1:
        raise ValueError('Unexpected HOME anchor: ' + anchor)
    page = page.replace(anchor, replacement, 1)

start = page.index('function beeFlock(count){')
end = page.index('// Nanoboots digitais:',start)
engine = page[start:end]
subprocess.run(['node','-'],input=engine+test.replace('function run',runtime+'function run',1),text=True,check=True)
patch('function beeFlock(count){',runtime+'function beeFlock(count){')
hook='swarmFlight(Z,f,H,kt,vu/v,Yu/v,fS,_2,Ai,g2,QE);K.set(f);J.set(H);'
patch(hook,hook+'collectiveFlight.step(Z,f,H,K,J,_2,Ai,v,$2,vu/v,Yu/v);')
out='<output id="bee-flight-learning"></output>'
patch(out,out+'<output id="bee-transfer" style="display:block" aria-label="Aprendizagem coletiva"></output>')
patch('const l=learning.report();','const l=learning.report();collectiveFlight.render();')
path.write_text(page,encoding='utf-8')
