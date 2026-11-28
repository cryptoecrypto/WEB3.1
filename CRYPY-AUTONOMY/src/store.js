import fs from "node:fs/promises";
import path from "node:path";
import { randomUUID } from "node:crypto";

const emptyState = () => ({ events: [], memoryProposals: [] });

export class FileStore {
  constructor(dir) { this.dir = dir; this.file = path.join(dir, "state.json"); this.lock = Promise.resolve(); }

  async init() {
    await fs.mkdir(this.dir, { recursive: true });
    try { JSON.parse(await fs.readFile(this.file, "utf8")); }
    catch (error) {
      if (error.code !== "ENOENT") throw new Error("Arquivo de estado inválido; interrompendo para preservar os dados.");
      await this.#save(emptyState());
    }
    return this;
  }

  async #load() { return JSON.parse(await fs.readFile(this.file, "utf8")); }

  async #save(state) {
    const temp = this.file + ".tmp";
    await fs.writeFile(temp, JSON.stringify(state, null, 2), { mode: 0o600 });
    await fs.rename(temp, this.file);
  }

  async #serialized(fn) {
    const operation = this.lock.then(fn);
    this.lock = operation.catch(() => {});
    return operation;
  }

  async enqueue(text, source = "web3.1") {
    return this.#serialized(async () => {
      const state = await this.#load();
      const event = { id: randomUUID(), text, source, status: "pending", attempts: 0, createdAt: new Date().toISOString(), availableAt: new Date().toISOString() };
      state.events.push(event);
      await this.#save(state);
      return event;
    });
  }

  async nextPending() {
    return this.#serialized(async () => {
      const state = await this.#load();
      const now = Date.now();
      return state.events.find((event) => event.status === "pending" && Date.parse(event.availableAt || event.createdAt) <= now) || null;
    });
  }

  async complete(id, result) {
    return this.#serialized(async () => {
      const state = await this.#load();
      const event = state.events.find((item) => item.id === id);
      if (!event || event.status !== "pending") return false;
      event.status = "processed";
      event.processedAt = new Date().toISOString();
      event.result = result;
      await this.#save(state);
      return true;
    });
  }

  async fail(id, message) {
    return this.#serialized(async () => {
      const state = await this.#load();
      const event = state.events.find((item) => item.id === id);
      if (!event || event.status !== "pending") return false;
      event.attempts = (event.attempts || 0) + 1;
      event.lastError = String(message).slice(0, 300);
      if (event.attempts >= 3) event.status = "failed";
      else event.availableAt = new Date(Date.now() + event.attempts * 15000).toISOString();
      await this.#save(state);
      return true;
    });
  }

  async recentProcessed(limit = 5) {
    return this.#serialized(async () => {
      const state = await this.#load();
      return state.events.filter((event) => event.status === "processed").slice(-limit).map((event) => ({
        source: event.source, text: event.text.slice(0, 1000), summary: event.result?.answer?.slice(0, 1000) || ""
      }));
    });
  }

  async proposeMemory(proposal) {
    return this.#serialized(async () => {
      const state = await this.#load();
      state.memoryProposals.push({ id: randomUUID(), status: "pending_review", createdAt: new Date().toISOString(), ...proposal });
      await this.#save(state);
    });
  }

  async status() {
    return this.#serialized(async () => {
      const state = await this.#load();
      return {
        queued: state.events.filter((event) => event.status === "pending").length,
        processed: state.events.filter((event) => event.status === "processed").length,
        failed: state.events.filter((event) => event.status === "failed").length,
        memoryProposalsPending: state.memoryProposals.filter((item) => item.status === "pending_review").length
      };
    });
  }
}
