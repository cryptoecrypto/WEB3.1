import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { BEE_IDENTITIES, OFFICIAL_AGENT_IDS, buildMeshStatus } from '../src/mesh.js';

describe('Colmeia Global / diagnóstico honesto de comunicação', () => {
  it('mantém exatamente 13 agentes e 13 identidades de abelhas', () => {
    assert.equal(OFFICIAL_AGENT_IDS.length, 13);
    assert.equal(BEE_IDENTITIES.length, 13);
    assert.equal(new Set(OFFICIAL_AGENT_IDS).size, 13);
    assert.equal(new Set(BEE_IDENTITIES.map((bee) => bee.id)).size, 13);
  });

  it('não confunde cadastro ou sondagem com comunicação de ida-e-volta', () => {
    const status = buildMeshStatus([
      { id: 'alice', name: 'ALICE', state: 'conectada' },
      { id: 'nexus', name: 'NEXUS', state: 'pendente' },
    ]);
    const alice = status.participants.find((participant) => participant.id === 'alice');
    const nexus = status.participants.find((participant) => participant.id === 'nexus');
    assert.equal(alice.transport, 'pending');
    assert.equal(alice.roundTripVerified, false);
    assert.equal(alice.operational, false);
    assert.equal(nexus.registryState, 'pendente');
    assert.equal(status.counts.roundTripVerified, 0);
  });

  it('não duplica BABY quando a abelha abe-13 representa o núcleo', () => {
    const status = buildMeshStatus([]);
    assert.equal(status.participantCount, 27);
    assert.equal(status.participants.filter((participant) => participant.id === 'baby').length, 1);
    assert.equal(status.beeIdentities.find((bee) => bee.id === 'abe-13').name, 'BABY');
    assert.equal(status.participants.find((participant) => participant.id === 'baby').beeAlias, 'abe-13');
  });

  it('só reconhece comunicação quando existe entrega e resposta verificadas', () => {
    const status = buildMeshStatus(
      [{ id: 'alice', name: 'ALICE', state: 'conectada', integration: { kind: 'webhook' } }],
      [{ from: 'baby', to: 'alice', delivery: { delivered: true, roundTripVerified: true } }],
    );
    const alice = status.participants.find((participant) => participant.id === 'alice');
    assert.equal(alice.roundTripVerified, true);
    assert.equal(alice.operational, true);
    assert.equal(status.counts.roundTripVerified, 2, 'BABY e ALICE participaram da mesma ida-e-volta confirmada');
  });

  it('mantém 13 abelhas oficiais, com BABY como alias do núcleo e LUCY-DEFENDER independente', () => {
    const status = buildMeshStatus([]);
    assert.equal(status.beeIdentities.length, 13);
    assert.equal(status.participants.filter((participant) => participant.group === 'bee').length, 12);
    assert.equal(status.participants.find((participant) => participant.id === 'lucy-defender').group, 'defense');
  });

  it('mantém a LUCY-DEFENDER pendente até existir endpoint independente', () => {
    const status = buildMeshStatus([]);
    const lucy = status.participants.find((participant) => participant.id === 'lucy-defender');
    assert.equal(lucy.operational, false);
    assert.equal(lucy.transport, 'pending-independent-endpoint');
  });
});
