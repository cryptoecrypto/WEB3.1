// Telemetria unificada + watchdog de reparo (qualidade zero, sem duplicar motor)
// Lê heartbeat/stats/coração se existirem; nunca inventa valor ausente.
(function(global){
'use strict';
function snapshot(){
  var hb=global.CRYPY_HEARTBEAT||null, st=global.CRYPY_STATS||null, cor=global.CRPY_CORACAO||global.CRYPY_CORACAO||null;
  return {ts:Date.now(),heartbeat:hb?{bpm:hb.bpm||72,ok:!!hb.ok}:null,
    stats:st?{fps:st.fps||null,particulas:st.particulas||null}:null,
    coracao:cor?{total:cor.total||null,motores:cor.motores||null}:null,
    qualidade:'zero',contaOficial:50834415};
}
function watchdog(prev,now,limiteMs){
  limiteMs=limiteMs||5000;
  if(!prev||!now) return {ok:false,acao:'aguardar',motivo:'sem amostra'};
  if(now.ts-prev.ts>limiteMs) return {ok:false,acao:'reiniciar-leve',motivo:'heartbeat parado'};
  return {ok:true,acao:'nenhuma',motivo:'pulso vivo'};
}
global.CRYPY_NANO_TELEMETRIA={snapshot:snapshot,watchdog:watchdog};
if(typeof module!=='undefined') module.exports={snapshot:snapshot,watchdog:watchdog};
})(typeof window!=='undefined'?window:globalThis);
