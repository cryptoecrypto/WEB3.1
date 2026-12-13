// index.js — entrada única do pacote de adaptadores web das DLLs.
// Uso no navegador: <script type="module"> import { resolveAdapter } from "./index.js"
// Uso em Node (lógica pura/testes): import { resolveAdapter } from "./index.js"

export { FAMILIES, listFamilies, resolveAdapter, suggestFamilyForFilename } from "./registry.js";
export * as graficosDirectx from "./graficos-directx.js";
export * as midiaCapturaStream from "./midia-captura-stream.js";
export * as fotoVisualizacao from "./foto-visualizacao.js";
export * as instaladorPacote from "./instalador-pacote.js";
export * as jogoExecutavel from "./jogo-executavel.js";
