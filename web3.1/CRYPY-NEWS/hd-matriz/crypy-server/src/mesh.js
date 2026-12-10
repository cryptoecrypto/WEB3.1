// COLMEIA GLOBAL — catálogo oficial e conectividade baseada em evidência.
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
].map(([id, name]) => ({ id, name, group: 'bee' }));

function hasRoundTrip(messages, id) {
  return messages.some((message) =>
    (message.to === id || message.from === id)
    && message.delivery?.delivered === true
    && message.delivery?.roundTripVerified === true,
  );
}

export function buildMeshStatus(registryAgents = [], busMessages = []) {
  const byId = new Map(registryAgents.map((agent) => [agent.id, agent]));
  const agents = OFFICIAL_AGENT_IDS.map((id) => {
    const registered = byId.get(id) || null;
    const roundTripVerified = hasRoundTrip(busMessages, id);
    return {
      id,
      name: registered?.name || id.toUpperCase(),
      group: 'agent',
      registryState: registered?.state || 'nao-cadastrado',
      transport: registered?.integration?.kind || 'pending',
      roundTripVerified,
      operational: roundTripVerified,
      note: roundTripVerified
        ? 'Mensagem entregue e resposta confirmada pelo adaptador.'
        : 'Integração, permissão e mensagem com resposta ainda não foram comprovadas.',
    };
  });

  const bees = BEE_IDENTITIES.map((bee) => {
    const registered = bee.id === 'abe-13' ? byId.get('baby') : byId.get(bee.id);
    const roundTripVerified = bee.id === 'abe-13' ? hasRoundTrip(busMessages, 'baby') : hasRoundTrip(busMessages, bee.id);
    return {
      ...bee,
      registryState: bee.id === 'abe-13' ? 'alias-do-nucleo' : (registered?.state || 'nao-cadastrado'),
      transport: bee.id === 'abe-13' ? 'baby-core-alias' : (registered?.integration?.kind || 'local-browser-only'),
      roundTripVerified,
      operational: roundTripVerified,
      note: bee.id === 'abe-13'
        ? 'Identidade de abelha associada ao núcleo BABY; não é uma conexão separada.'
        : (roundTripVerified
          ? 'Mensagem entregue e resposta confirmada pelo adaptador.'
          : 'Memória local existe; transporte autenticado e ida-e-volta ainda não comprovados.'),
    };
  });

  const beeOnly = bees.filter((bee) => bee.id !== 'abe-13');
  const babyRoundTrip = hasRoundTrip(busMessages, 'baby');
  const lucyRecord = byId.get('lucy-defender');
  const lucyRoundTrip = hasRoundTrip(busMessages, 'lucy-defender');
  const participants = [
    {
      id: 'baby', name: 'BABY V13', group: 'core', beeAlias: 'abe-13',
      transport: 'local-server', roundTripVerified: babyRoundTrip, operational: babyRoundTrip,
      note: babyRoundTrip ? 'Núcleo local com ida-e-volta comprovada.' : 'Núcleo local disponível; nenhuma ida-e-volta externa comprovada ainda.',
    },
    ...agents,
    ...beeOnly,
    {
      id: 'lucy-defender', name: 'LUCY-DEFENDER', group: 'defense',
      registryState: lucyRecord?.state || 'nao-cadastrado',
      transport: lucyRecord?.integration?.kind || 'pending-independent-endpoint',
      roundTripVerified: lucyRoundTrip, operational: lucyRoundTrip,
      note: lucyRoundTrip ? 'Resposta independente confirmada.' : 'Endpoint independente e resposta autenticada ainda não comprovados.',
    },
  ];

  const roundTrips = participants.filter((participant) => participant.roundTripVerified).length;
  return {
    version: '1.1.0',
    mode: 'HONEST_CONNECTIVITY_DIAGNOSTIC',
    participantCount: participants.length,
    expected: { agents: 13, bees: 13, core: 1, independentDefense: 1, uniqueParticipants: 27 },
    counts: {
      agents: agents.length,
      bees: bees.length,
      connected: participants.filter((participant) => participant.operational).length,
      roundTripVerified: roundTrips,
      pending: participants.filter((participant) => !participant.operational).length,
    },
    communicationRule: 'Conectado exige entrega autenticada e resposta confirmada; health-check isolado não basta.',
    participants,
    beeIdentities: bees,
    blockers: [
      'Configure CRYPY_PARTICIPANT_ENDPOINTS e um CRYPY_PARTICIPANT_TOKEN_<ID> por endpoint.',
      'Cada endpoint deve implementar CRYPY-COLMEIA/1: GET /health e POST /messages com recibo e resposta.',
      'As permissões de cada identidade devem ser concedidas pelo Sensei; cadastro não concede autoridade.',
      'As abelhas no navegador ainda precisam de um adaptador autenticado de sessão para usar o transporte do servidor.',
      'LUCY-DEFENDER requer endpoint e credencial independentes.',
    ],
  };
}
