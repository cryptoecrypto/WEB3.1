// COLMEIA GLOBAL — catálogo de participantes e diagnóstico honesto de conectividade.
// Este módulo não cria conexões fictícias: "conectado" exige transporte e ida-e-volta comprovados.

export const OFFICIAL_AGENT_IDS = [
  'alice', 'dola', 'chat', 'mini', 'nexus', 'svt', 'union',
  'hera', 'cosmos', 'bnb', 'crypycoin', 'icp', 'shiba-inu',
];

export const BEE_IDENTITIES = [
  ['abe-01', 'MEL'], ['abe-02', 'VIVA'], ['abe-03', 'LUA'],
  ['abe-04', 'FLOR'], ['abe-05', 'FAÍSCA'], ['abe-06', 'ECO'],
  ['abe-07', 'LIA'], ['abe-08', 'BIT'], ['abe-09', 'PRISMA'],
  ['abe-10', 'NOVA'], ['abe-11', 'AURA'], ['abe-12', 'LUCY'],
  ['abe-13', 'BABY'],
].map(([id, name]) => ({ id, name, group: 'bee', transport: 'local-browser-only', roundTripVerified: false }));

export function buildMeshStatus(registryAgents = []) {
  const byId = new Map(registryAgents.map((agent) => [agent.id, agent]));
  const agents = OFFICIAL_AGENT_IDS.map((id) => {
    const registered = byId.get(id) || null;
    return {
      id,
      name: registered?.name || id.toUpperCase(),
      group: 'agent',
      registryState: registered?.state || 'nao-cadastrado',
      transport: registered?.state === 'conectada' ? 'probe-only' : 'pending',
      roundTripVerified: false,
      operational: false,
      note: registered?.state === 'conectada'
        ? 'Sondagem de integração registrada; ainda falta teste de mensagem com resposta.'
        : 'Integração autenticada e permissão operacional ainda não comprovadas.',
    };
  });

  // A abelha BABY (abe-13) é a identidade visual/especializada do mesmo núcleo BABY,
  // não um 28º participante independente.
  const bees = BEE_IDENTITIES.map((bee) => ({
    ...bee,
    operational: false,
    note: bee.id === 'abe-13'
      ? 'Identidade de abelha associada ao núcleo BABY; não é um participante de rede separado.'
      : 'Motor cognitivo local no navegador; não possui transporte servidor-servidor comprovado.',
  }));

  const beeOnly = bees.filter((bee) => bee.id !== 'abe-13');
  const participants = [
    { id: 'baby', name: 'BABY V13', group: 'core', beeAlias: 'abe-13', transport: 'local-server', roundTripVerified: false, operational: true, note: 'Núcleo local do servidor disponível; conectividade externa não inferida.' },
    ...agents,
    ...beeOnly,
    { id: 'lucy-defender', name: 'LUCY-DEFENDER', group: 'defense', transport: 'pending-independent-endpoint', roundTripVerified: false, operational: false, note: 'Endpoint independente da LUCY ainda não configurado/verificado.' },
  ];

  return {
    version: '1.0.0',
    mode: 'HONEST_CONNECTIVITY_DIAGNOSTIC',
    participantCount: participants.length,
    expected: { agents: 13, bees: 13, core: 1, independentDefense: 1, uniqueParticipants: 27 },
    counts: {
      agents: agents.length,
      bees: bees.length,
      connected: participants.filter((participant) => participant.operational).length,
      roundTripVerified: participants.filter((participant) => participant.roundTripVerified).length,
      pending: participants.filter((participant) => !participant.operational).length,
    },
    communicationRule: 'Nenhum participante é declarado comunicante sem transporte e confirmação de ida-e-volta.',
    participants,
    beeIdentities: bees,
    blockers: [
      'Os 13 agentes oficiais ainda não estão todos cadastrados no registro operacional do servidor.',
      'As 12 abelhas especialistas usam memória/motor local do navegador; falta adaptador autenticado para o barramento do servidor.',
      'A identidade BABY da abelha abe-13 é um alias do núcleo BABY, não uma conexão separada.',
      'A LUCY-DEFENDER precisa de endpoint independente e autenticado.',
      'NEXUS precisa de integração própria; o papel de coordenador não prova conexão.',
      'É necessário executar teste de mensagem e resposta para cada participante.',
    ],
  };
}
