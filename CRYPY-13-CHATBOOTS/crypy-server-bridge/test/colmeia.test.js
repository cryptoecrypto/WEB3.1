import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { fixture } from './helpers.js';

describe('CRYPY Colmeia runtime — integração local BABY + 13 perfis + LUCY', () => {
  it('registra os 13 agentes oficiais, BABY e LUCY sem misturar as contagens', async (t) => {
    const f = await fixture();
    t.after(f.cleanup);
    const status = f.baby.colmeia.status();
    assert.equal(status.state, 'active_local');
    assert.equal(status.core, 'baby');
    assert.equal(status.coordinator, 'nexus');
    assert.equal(status.officialAgentCount, 13);
    assert.equal(status.participants, 15);
    assert.equal(status.defense.id, 'lucy');
    assert.equal(status.defense.independent, true);
    assert.equal(status.bus.connectedProfiles, 13);
    assert.equal(status.bus.modelEndpointsConnected, 0);
    assert.equal(status.referenceAdapters.length, 4);
    assert.ok(status.referenceAdapters.every((adapter) => adapter.codeImported === false));
  });

  it('BABY distribui envelope aos 13 perfis e registra decisão independente de LUCY', async (t) => {
    const f = await fixture();
    t.after(f.cleanup);
    const result = await f.baby.dispatchToColmeia('Pesquisar e documentar a arquitetura da Colmeia');
    assert.equal(result.ok, true);
    assert.equal(result.mode, 'local_orchestration_planning_only');
    assert.equal(result.envelope.recipientCount, 13);
    assert.equal(result.route.primary, 'alice');
    assert.equal(result.lucyReview.authority, 'lucy');
    assert.equal(result.executionAllowed, false);
    assert.equal(result.modelInvocations, 0);
    const entries = await f.baby.audit.entries();
    assert.ok(entries.some((entry) => entry.action === 'colmeia.dispatch'));
    assert.equal((await f.baby.audit.verify()).ok, true);
  });

  it('LUCY exige aprovação para pedidos sensíveis e a Colmeia não executa ações', async (t) => {
    const f = await fixture();
    t.after(f.cleanup);
    const result = await f.baby.dispatchToColmeia('Excluir arquivos antigos e publicar a alteração');
    assert.equal(result.lucyReview.decision, 'approval_required');
    assert.equal(result.route.approvalRequired, true);
    assert.equal(result.executionAllowed, false);
    assert.equal(result.lucyReview.executionAllowed, false);
  });
});
