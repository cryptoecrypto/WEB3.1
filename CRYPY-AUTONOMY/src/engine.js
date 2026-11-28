import { AGENTS, routeSpecialist } from "./agents.js";

export class AutonomyEngine {
  constructor({ store, provider, intervalMs = 5000, onError = () => {} }) {
    this.store = store;
    this.provider = provider;
    this.intervalMs = Math.max(1000, Number(intervalMs) || 5000);
    this.onError = onError;
    this.timer = null;
    this.busy = false;
    this.lastCycleAt = null;
    this.lastError = null;
  }

  async tick() {
    if (this.busy) return { processed: false, reason: "cycle_busy" };
    this.busy = true;
    this.lastCycleAt = new Date().toISOString();
    try {
      const event = await this.store.nextPending();
      if (!event) return { processed: false, reason: "queue_empty" };

      const plan = await this.provider.generate({
        agent: AGENTS.baby,
        input: `Evento recebido da origem "${event.source}". Determine o objetivo e a abordagem. Não execute ações externas.\n\nEvento:\n${event.text}`
      });
      const specialistId = routeSpecialist(event.text);
      let specialist = null;
      if (specialistId) {
        specialist = await this.provider.generate({
          agent: AGENTS[specialistId],
          input: `Solicitação encaminhada por BABY. Plano: ${plan.text}\n\nEvento:\n${event.text}`
        });
      }
      const final = await this.provider.generate({
        agent: AGENTS.baby,
        input: `Consolide a análise sem alegar ações não realizadas. Plano inicial: ${plan.text}\nEspecialista: ${specialistId || "nenhum"}\nParecer: ${specialist?.text || "Não foi necessário encaminhar."}\nEvento original: ${event.text}`
      });
      const result = {
        coordinator: "baby",
        specialist: specialistId,
        answer: final.text,
        requestIds: [plan.requestId, specialist?.requestId, final.requestId].filter(Boolean),
        memoryProposal: {
          summary: final.text.slice(0, 4000),
          sourceEventId: event.id,
          source: event.source,
          agents: ["baby", ...(specialistId ? [specialistId] : [])]
        }
      };
      await this.store.proposeMemory(result.memoryProposal);
      await this.store.complete(event.id, result);
      this.lastError = null;
      return { processed: true, eventId: event.id, result };
    } catch (error) {
      this.lastError = error.message;
      this.onError(error);
      throw error;
    } finally {
      this.busy = false;
    }
  }

  start() {
    if (this.timer) return;
    this.timer = setInterval(() => {
      this.tick().catch(() => {});
    }, this.intervalMs);
    this.timer.unref?.();
    void this.tick().catch(() => {});
  }

  stop() {
    if (this.timer) clearInterval(this.timer);
    this.timer = null;
  }

  async status() {
    return {
      running: Boolean(this.timer),
      busy: this.busy,
      intervalMs: this.intervalMs,
      lastCycleAt: this.lastCycleAt,
      lastError: this.lastError,
      queue: await this.store.status()
    };
  }
}
