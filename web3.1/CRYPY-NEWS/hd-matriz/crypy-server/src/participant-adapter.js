// Adaptador de transporte CRYPY-COLMEIA/1.
// Endpoints e credenciais vêm somente do ambiente do servidor; nunca do payload do usuário.
const TOKEN_PREFIX = 'CRYPY_PARTICIPANT_TOKEN_';

function normalizeId(id) {
  return String(id || '').toUpperCase().replace(/[^A-Z0-9]/g, '_');
}

function parseEndpointMap(value) {
  if (!value) return {};
  try {
    const parsed = JSON.parse(value);
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {};
  } catch {
    return {};
  }
}

export class ParticipantAdapter {
  constructor({ env = process.env, fetchImpl = fetch } = {}) {
    this.env = env;
    this.fetch = fetchImpl;
    this.endpoints = parseEndpointMap(env.CRYPY_PARTICIPANT_ENDPOINTS);
  }

  endpointFor(id, explicitEndpoint = null) {
    const endpoint = explicitEndpoint || this.endpoints[id];
    if (!endpoint) return null;
    let url;
    try { url = new URL(endpoint); } catch { return null; }
    const local = ['localhost', '127.0.0.1', '::1'].includes(url.hostname);
    if (url.protocol !== 'https:' && !(local && this.env.NODE_ENV === 'test')) return null;
    if (url.username || url.password || url.hash) return null;
    return url.toString().replace(/\/$/, '');
  }

  tokenFor(id) {
    const key = TOKEN_PREFIX + normalizeId(id);
    return this.env[key] || null;
  }

  async request(id, endpoint, route, body = null) {
    const base = this.endpointFor(id, endpoint);
    const token = this.tokenFor(id);
    if (!base) return { ok: false, reason: 'endpoint HTTPS não configurado para esta identidade' };
    if (!token) return { ok: false, reason: `credencial ausente no ambiente: ${TOKEN_PREFIX + normalizeId(id)}` };

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 5000);
    try {
      const response = await this.fetch(base + route, {
        method: body === null ? 'GET' : 'POST',
        headers: {
          authorization: `Bearer ${token}`,
          accept: 'application/json',
          ...(body === null ? {} : { 'content-type': 'application/json' }),
        },
        ...(body === null ? {} : { body: JSON.stringify(body) }),
        signal: controller.signal,
        cache: 'no-store',
        redirect: 'error',
      });
      const raw = await response.text();
      if (Buffer.byteLength(raw, 'utf8') > 64 * 1024) return { ok: false, status: response.status, reason: 'resposta do participante excede 64 KB' };
      let data = {};
      try { data = raw ? JSON.parse(raw) : {}; } catch { return { ok: false, status: response.status, reason: 'resposta do participante não é JSON válido' }; }
      if (!response.ok || data.ok === false) {
        return { ok: false, status: response.status, reason: data.reason || data.error || `HTTP ${response.status}` };
      }
      return { ok: true, status: response.status, data };
    } catch (error) {
      return { ok: false, reason: error.name === 'AbortError' ? 'timeout de 5 segundos' : error.message };
    } finally {
      clearTimeout(timeout);
    }
  }

  async probe(id, endpoint = null) {
    const result = await this.request(id, endpoint, '/health');
    const valid = result.ok
      && result.data.protocol === 'CRYPY-COLMEIA/1'
      && result.data.participantId === id
      && result.data.ready === true;
    return {
      ok: !!valid,
      kind: 'webhook',
      participantId: id,
      endpoint: this.endpointFor(id, endpoint),
      ts: new Date().toISOString(),
      reason: valid ? 'handshake CRYPY-COLMEIA/1 confirmado' : (result.reason || 'handshake incompatível; exige protocol, participantId e ready=true'),
    };
  }

  async deliver(id, message, endpoint = null) {
    const result = await this.request(id, endpoint, '/messages', {
      protocol: 'CRYPY-COLMEIA/1',
      message,
    });
    if (!result.ok) return { ok: false, delivered: false, roundTripVerified: false, reason: result.reason };

    const receipt = result.data.receiptId;
    const reply = result.data.reply;
    const hasReply = !!receipt && !!reply && typeof reply === 'object' && !Array.isArray(reply);
    if (result.data.accepted !== true || !receipt) {
      return { ok: false, delivered: false, roundTripVerified: false, reason: 'destinatário não confirmou accepted=true e receiptId' };
    }
    return {
      ok: true,
      delivered: true,
      roundTripVerified: hasReply,
      receiptId: String(receipt).slice(0, 160),
      reply: hasReply ? reply : null,
      reason: hasReply ? 'entrega e resposta confirmadas' : 'entrega confirmada; resposta ainda pendente',
    };
  }
}
