import OpenAI from "openai";

export class OpenAIProvider {
  constructor({ apiKey = process.env.OPENAI_API_KEY, model = process.env.OPENAI_MODEL } = {}) {
    if (!apiKey) throw new Error("OPENAI_API_KEY não configurada no servidor.");
    if (!model) throw new Error("OPENAI_MODEL não configurado no servidor.");
    this.client = new OpenAI({ apiKey });
    this.model = model;
  }

  async generate({ agent, input }) {
    const response = await this.client.responses.create({
      model: this.model,
      instructions: agent.instructions,
      input
    });
    return { text: response.output_text || "", requestId: response._request_id || null };
  }
}
