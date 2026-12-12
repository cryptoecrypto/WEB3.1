/* CRYPY COLMEIA — CONSTANTE OFICIAL GLOBAL
 * 13 abelhas oficiais.
 * 13 grupos independentes.
 * 299.169 agentes por grupo.
 * 13 x 299.169 = 3.889.197 agentes no total global.
 * Esta e a meta logica oficial; nao instanciar todos simultaneamente no Canvas.
 * A populacao visual/runtime deve permanecer separada para preservar desempenho.
 * Nao alterar estes numeros sem autorizacao expressa do Sensei.
 */
(function (root) {
  'use strict';
  const CRYPY_COLMEIA_OFICIAL = Object.freeze({
    abelhasOficiais: 13,
    gruposIndependentes: 13,
    agentesPorGrupo: 299169,
    totalAgentesGlobal: 3889197
  });
  if (CRYPY_COLMEIA_OFICIAL.gruposIndependentes * CRYPY_COLMEIA_OFICIAL.agentesPorGrupo !== CRYPY_COLMEIA_OFICIAL.totalAgentesGlobal) {
    throw new Error('CRYPY COLMEIA: inconsistencia na contagem oficial.');
  }
  root.CRYPY_COLMEIA_OFICIAL = CRYPY_COLMEIA_OFICIAL;
})(typeof globalThis !== 'undefined' ? globalThis : this);
