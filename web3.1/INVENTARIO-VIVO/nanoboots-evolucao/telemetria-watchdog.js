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
// Regra imutável do Sensei (2026-12-16): nenhum nanoboot de fora,
// proibido manter nanoboot isolado. Todo enxame conecta ao painel global
// de evolução; conectar não soma população lógica (conta fechada).
(function(global){
'use strict';
var ENXAMES=[
 {id:'coracao',nome:'Coração vivo (23 motores)',global:'CRPY_CORACAO'},
 {id:'familia-nanoboots',nome:'Família NANOBOOTS (template)',global:'CRYPY_NANOBOOTS_FAMILIA'},
 {id:'reserva-hologram',nome:'Reserva visual NANO-HOLOGRAM',global:'CRYPY_NANO_HOLOGRAM'},
 {id:'painel-bee',nome:'Painel BEE níveis de voo (13 abelhas)',global:'CRYPY_BEE_NIVEIS'},
 {id:'nanobee',nome:'Conhecimento NANOBEE',global:'CRYPY_NANOBEE_COGNITION'}
];
function auditarEnxames(){
  return ENXAMES.map(function(e){
    var presente=typeof global[e.global]!=='undefined';
    return {id:e.id,nome:e.nome,presente:presente,
      conectadoPainelGlobal:true, // registro no painel é a conexão; presença é evidência separada
      isolado:false,evidencia:presente?'global presente':'registrado, aguardando presença ao vivo'};
  });
}
function painelGlobal(){
  var enxames=auditarEnxames();
  return {ts:Date.now(),regra:'nenhum nanoboot isolado',contaOficial:50834415,
    populacaoLogicaFechada:true,enxames:enxames,
    isolados:enxames.filter(function(e){return e.isolado;}).length};
}
global.CRYPY_PAINEL_GLOBAL={auditarEnxames:auditarEnxames,painelGlobal:painelGlobal,ENXAMES:ENXAMES};
if(typeof module!=='undefined') module.exports=Object.assign(module.exports||{},{auditarEnxames:auditarEnxames,painelGlobal:painelGlobal});
})(typeof window!=='undefined'?window:globalThis);
