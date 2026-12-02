// CRYPY COLMEIA runtime — integra os 13 perfis ao núcleo BABY por envelopes locais.
// Não simula inferência: endpoints de modelos permanecem desconectados até configuração e teste.
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const here = path.dirname(fileURLToPath(import.meta.url));
const registry = JSON.parse(readFileSync(path.resolve(here, '../../config/agents.json'), 'utf8'));
const { createRouter, validateRegistry } = require('../../baby-core/orchestrator.js');
const { createBus } = require('../../collaboration-bus.js');

const REFERENCES = [
  { id: 'buckyos', name: 'BuckyOS', capability: 'identity-permissions-services', state: 'architecture_reference', codeImported: false, endpointConfigured: false },
  { id: 'openhuman', name: 'OpenHuman', capability: 'durable-agent-orchestration-memory', state: 'architecture_reference', codeImported: false, endpointConfigured: false },
  { id: 'mindroom', name: 'MindRoom', capability: 'agent-channels-model-providers', state: 'architecture_reference', codeImported: false, endpointConfigured: false },
  { id: 'taos', name: 'taOS', capability: 'local-offline-memory', state: 'blocked_license_and_repository_verification', codeImported: false, endpointConfigured: false }
];

export function createColmeia({ audit }) {
  validateRegistry(registry);
  const router = createRouter(registry);
  const bus = createBus(registry);
  let lastDispatch = null;

  async function dispatch(message, { requester = 'sensei', correlationId = null } = {}) {
    const text = String(message || '').trim();
    if (!text) throw new TypeError('A mensagem da Colmeia não pode estar vazia.');
    if (text.length > 12000) throw new RangeError('A mensagem excede 12000 caracteres.');

    const route = router.route(text);
    const lucyReview = {
      authority: 'lucy',
      mode: 'independent_policy_guard',
      inference: false,
      decision: route.requiresHumanApproval ? 'approval_required' : 'planning_allowed',
      executionAllowed: false,
      reason: route.requiresHumanApproval
        ? 'A solicitação exige aprovação humana antes de qualquer execução.'
        : 'Planejamento local permitido; execução externa continua bloqueada.'
    };
    const envelope = bus.dispatch(text, route);
    const result = {
      ok: true,
      mode: 'local_orchestration_planning_only',
      requester,
      correlationId: correlationId || envelope.id,
      envelope,
      route: {
        orchestrator: route.orchestrator.id,
        coordinator: route.coordinator.id,
        primary: route.primary.id,
        collaborators: route.collaborators.map((agent) => agent.id),
        reviewer: route.reviewer.id,
        approvalRequired: route.requiresHumanApproval
      },
      lucyReview,
      modelInvocations: 0,
      generativeInference: false,
      executionAllowed: false
    };
    lastDispatch = { id: envelope.id, at: envelope.createdAt, primary: route.primary.id };
    if (audit) {
      await audit.append({
        action: 'colmeia.dispatch',
        target: envelope.id,
        actor: requester,
        detail: {
          primary: route.primary.id,
          collaborators: result.route.collaborators,
          approvalRequired: route.requiresHumanApproval,
          lucyDecision: lucyReview.decision,
          modelInvocations: 0,
          executionAllowed: false
        }
      });
    }
    return result;
  }

  function status() {
    const busStatus = bus.status();
    return {
      state: 'active_local',
      identity: 'CRYPY',
      core: 'baby',
      coordinator: 'nexus',
      officialAgents: registry.agents.map((agent) => agent.id),
      officialAgentCount: registry.agents.length,
      defense: {
        id: 'lucy',
        independent: true,
        mode: 'policy_guard',
        generativeInference: false
      },
      participants: 15,
      bus: {
        state: busStatus.state,
        registeredProfiles: busStatus.registeredProfiles,
        connectedProfiles: busStatus.connectedProfiles,
        delivery: 'local_profile_envelope',
        modelEndpointsConnected: busStatus.modelEndpointsConnected,
        generativeInference: busStatus.generativeInference
      },
      referenceAdapters: REFERENCES,
      lastDispatch
    };
  }

  return { dispatch, status, listAgents: () => bus.list().map((agent) => ({ id: agent.id, name: agent.name, role: agent.role })) };
}
