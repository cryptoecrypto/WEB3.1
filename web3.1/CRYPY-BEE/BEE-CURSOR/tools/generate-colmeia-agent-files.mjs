#!/usr/bin/env node
/**
 * Gera BIO.md, SOUL.md e MEMORYBOOST.md individuais para a Colmeia CRYPY.
 * Nao envia arquivos ao GitHub nem declara agentes/motores como ativos.
 */
import { mkdir, writeFile, access } from "node:fs/promises";
import path from "node:path";

const GROUPS = [
  "MEL","VIVA","LUA","FLOR","FAISCA","ECO","LIA",
  "BIT","PRISMA","NOVA","AURA","LUCY","BABY"
];
const AGENTS_PER_GROUP = 229169;
const TOTAL_AGENTS = 2979197;
const MOTORS = [
  "Criatividade","Resiliencia","Memoria","Aprendizagem","Raciocinio",
  "Planejamento","Percepcao","Comunicacao","Colaboracao","Adaptacao",
  "Verificacao","Defesa e Seguranca","Evolucao"
];
const TARGET_CHARS = 13000;
const args = Object.fromEntries(process.argv.slice(2).map(x => {
  const [k, ...v] = x.replace(/^--/, "").split("=");
  return [k, v.join("=") || true];
}));
const out = args.out;
if (!out) {
  console.error("Uso: node generate-colmeia-agent-files.mjs --out=/destino --limit=1");
  process.exit(2);
}
const fullRun = args["confirm-full"] === true;
const limit = args.limit === undefined ? (fullRun ? TOTAL_AGENTS : 1) : Number(args.limit);
const start = Number(args.start || 0);
if (!Number.isSafeInteger(limit) || limit < 1 || !Number.isSafeInteger(start) || start < 0 || start + limit > TOTAL_AGENTS) {
  throw new Error("Intervalo invalido: a faixa deve permanecer dentro dos 2.979.197 agentes.");
}
if (limit > 100 && !fullRun) {
  throw new Error("Lotes acima de 100 agentes exigem --confirm-full explicito.");
}
const docSpecs = [
  ["BIO.md", "BIO", "Identidade, grupo, escopo, atribuicoes, capacidades, limites e identificacao estavel do agente."],
  ["SOUL.md", "SOUL", "Principios, postura, cooperacao, respeito a hierarquia, seguranca, transparencia e comportamento esperado."],
  ["MEMORYBOOST.md", "MEMORYBOOST", "Memoria operacional, continuidade, contexto, eventos, verificacao, proveniencia e regras de atualizacao."]
];
const motorBlock = MOTORS.map((m, i) => `${String(i + 1).padStart(2,"0")}. ${m}: vinculo logico individual; execucao somente quando confirmada pelo runtime.`).join("\n");
function exactDocument(kind, description, group, groupIndex, agentIndex, globalIndex) {
  const id = `G${String(groupIndex + 1).padStart(2,"0")}-A${String(agentIndex + 1).padStart(6,"0")}`;
  const sections = [
    "# CRYPY COLMEIA DIGITAL",
    `Tipo: ${kind}`,
    `Identidade: ${id}`,
    `Grupo: ${group} (${groupIndex + 1}/13)`,
    `Indice no grupo: ${agentIndex + 1}/${AGENTS_PER_GROUP}`,
    `Indice global: ${globalIndex + 1}/${TOTAL_AGENTS}`,
    `Objetivo: ${description}`,
    "Contrato fixo: 13 grupos; 229.169 agentes por grupo; 2.979.197 agentes no total.",
    "Cada agente possui exatamente 13 vinculos de motor. Vinculo declarado nao prova execucao ativa.",
    "Arquivos individuais obrigatorios: BIO.md, SOUL.md e MEMORYBOOST.md; exatamente 13.000 caracteres cada.",
    "Preservacao: nao reduzir, aumentar, excluir, duplicar ou redistribuir a contagem oficial.",
    "Integridade: manter identidade estavel, grupo de origem, indice local e indice global.",
    "Seguranca: nao inserir segredos, tokens, credenciais, chaves privadas ou dados pessoais sensiveis.",
    "Auditoria: registrar geracao, versao do modelo, hash, timestamp e resultado de validacao fora deste conteudo.",
    "Os 13 motores associados:",
    motorBlock,
    "Regras de operacao: separar planejado, gerado, armazenado, vinculado, executado, testado e aprovado.",
    "Falhas devem ser registradas; nunca declarar sucesso por contador simulado ou manifesto.",
    "A memoria deve preservar proveniencia e contexto, sem transformar inferencias em fatos.",
    "Alteracoes devem ser aditivas e auditaveis; nao sobrescrever identidade ou historico sem regra autorizada.",
    "Cooperacao entre grupos nao altera a quantidade, a identidade nem a autonomia de cada grupo.",
    "Fim do registro-base; os blocos de continuidade abaixo mantem o tamanho contratual exato."
  ];
  let body = sections.join("\n\n") + "\n\n";
  const repeat = `Registro de continuidade do agente ${id}, grupo ${group}: preservar identidade, proveniencia, limites, cooperacao, seguranca, verificabilidade e o contrato fixo da Colmeia. Vinculos de motor representam atribuicoes logicas; somente logs de runtime podem comprovar execucao.\n\n`;
  while (Array.from(body).length < TARGET_CHARS) body += repeat;
  const chars = Array.from(body);
  if (chars.length > TARGET_CHARS) body = chars.slice(0, TARGET_CHARS).join("");
  if (Array.from(body).length !== TARGET_CHARS) throw new Error("Falha ao ajustar documento para 13.000 caracteres.");
  return body;
}
async function exists(p) { try { await access(p); return true; } catch { return false; } }

await mkdir(out, { recursive: true });
let created = 0, skipped = 0;
for (let global = start; global < start + limit; global++) {
  const groupIndex = Math.floor(global / AGENTS_PER_GROUP);
  const agentIndex = global % AGENTS_PER_GROUP;
  const group = GROUPS[groupIndex];
  const id = `G${String(groupIndex + 1).padStart(2,"0")}-A${String(agentIndex + 1).padStart(6,"0")}`;
  const dir = path.join(out, `GROUP-${String(groupIndex + 1).padStart(2,"0")}-${group}`, id);
  await mkdir(dir, { recursive: true });
  const paths = docSpecs.map(([name]) => path.join(dir, name));
  const states = await Promise.all(paths.map(exists));
  if (states.every(Boolean)) { skipped++; continue; }
  if (states.some(Boolean)) throw new Error(`Conjunto parcial encontrado em ${dir}; interrompido para nao sobrescrever.`);
  for (let i = 0; i < docSpecs.length; i++) {
    const [name, kind, description] = docSpecs[i];
    const content = exactDocument(kind, description, group, groupIndex, agentIndex, global);
    await writeFile(paths[i], content, { encoding: "utf8", flag: "wx" });
  }
  created++;
  if (created % 1000 === 0) console.log(`Agentes gerados neste lote: ${created}; ultimo: ${id}`);
}
console.log(JSON.stringify({
  created_agents: created,
  skipped_complete_agents: skipped,
  files_created: created * 3,
  characters_per_file: TARGET_CHARS,
  declared_total_agents: TOTAL_AGENTS,
  declared_total_files: TOTAL_AGENTS * 3,
  note: "Geracao local concluida apenas para o intervalo solicitado; armazenamento remoto e vinculos de runtime nao sao executados por este script."
}, null, 2));
