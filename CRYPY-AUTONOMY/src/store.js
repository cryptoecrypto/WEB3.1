import fs from "node:fs/promises";
import path from "node:path";
import { randomUUID } from "node:crypto";

const emptyState = () => ({ events: [], memoryProposals: [] });

export class FileStore {
  constructor(dir) {
    this.dir = dir;
    this.file = path.join(dir, "state.json");
  }

  async init() {
    await fs.mkdir(this.dir, { recursive: true });
    try { JSON.parse(await fs.readFile(this.file, "utf8")); }
    catch (error) {
      if (error.code !== "ENOENT") throw new Error("Arquivo de estado inválido; interrompendo para preservar os dados.");
      await this.#save(emptyState());
    }
    return this;
  }

  async #load() {
    return JSON.parse(await fs.readFile(this.file, "utf8"));
  }

  async #save(state) {
    const temp = this.file + ".tmp";
    await fs.writeFile(temp, JSON.stringify(state, null, 2), { mode: 0o600 });
    await fs.rename(temp, this.file);
  }

  async enqueue(text, source = "web3.1") {
    const state = await this.#load();
    const event = { id: randomUUID(), text, source, status: "pending", createdAt: new Date().toISOString() };
    state.events.push(event);
    await this.#save(state);
    return event;
  }

  async nextPending() {
    const state = await this.#load();
    return state.events.find((event) => event.status === "pending") || null;
  }

  async complete(id, result) {
    const state = await this.#load();
    const event = state.events.find((item) => item.id === id);
    if (!event || event.status !== "pending") return false;
    event.status = "processed";
    event.processedAt = new Date().toISOString();
    event.result = result;
    await this.#save(state);
    return true;
  }

  async proposeMemory(proposal) {
    const state = await this.#load();
    state.memoryProposals.push({ id: randomUUID(), status: "pending_review", createdAt: new Date().toISOString(), ...proposal });
    await this.#save(state);
  }

  async status() {
    const state = await this.#load();
    return {
      queued: state.events.filter((event) => event.status === "pending").length,
      processed: state.events.filter((event) => event.status === "processed").length,
      memoryProposalsPending: state.memoryProposals.filter((item) => item.status === "pending_review").length
    };
  }
}
