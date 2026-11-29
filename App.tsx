import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Activity, Zap, Shield, Brain, Radio, Wifi, Send, RefreshCw, Gauge, Cpu, Globe, Newspaper, BookOpen, Users, Code2, ChevronLeft, TrendingUp, TrendingDown, Bell, CheckCircle2, XCircle, Clock, Sparkles, Atom, Hexagon, Copy, Maximize2, X, Palette, RotateCcw, Rainbow, Search, Download, FileJson, SlidersHorizontal, Type, Layers, Settings2 } from 'lucide-react';
import img01 from 'container:///mnt/data/src/assets/7eb013287e36d47e-01-infinyt-verde-hero-select.webp';
import img02 from 'container:///mnt/data/src/assets/fa57b5e6447911f9-02-infinyt-roxo-guardian-lv42.webp';
import img03 from 'container:///mnt/data/src/assets/8fe1efd82a0dbaac-03-infinyt-hero-vermelho-infinity-guardian.webp';
import img04 from 'container:///mnt/data/src/assets/742e798cb76e9548-04-lucy-antivirus-defender.webp';
import nucleusImg from 'container:///mnt/data/src/assets/f13953a4685202c7-img-u7532869738008532135-1.jpg';
import img06 from 'container:///mnt/data/src/assets/fa529ecca0c8ab1f-06-cosmos-cosmic-guardian-lvl60.webp';
import img07 from 'container:///mnt/data/src/assets/865ab373a2b44ead-07-nexus-harmonic-guardian.webp';
import img08 from 'container:///mnt/data/src/assets/22066db0e1bc26df-08-hera-guardian-of-eternity.webp';
import img09 from 'container:///mnt/data/src/assets/d6dd84fb7c7c4991-09-infinyt-azul-legendary-lvl50.webp';
import img10 from 'container:///mnt/data/src/assets/2b058ff038c2f92f-10-crypy-dragoes-btc-eth-usdt.webp';
import img11 from 'container:///mnt/data/src/assets/93fc5aebaac26fa1-11-union-angel-escudo-union.webp';
import img12 from 'container:///mnt/data/src/assets/ff5e48680ae3ba5a-12-union-blue-angel-character-select.webp';
import studioImg from 'container:///mnt/data/src/assets/2c754e5d0a55a12e-crypy-studio.jpg';
import reporterImg from 'container:///mnt/data/src/assets/ff9f58fdd34ee696-crypy-reporter.jpg';
import rgbRedImg from 'container:///mnt/data/src/assets/897f7c4d48bd3897-img-u7532864133335783834-1.webp';
import rgbGreenImg from 'container:///mnt/data/src/assets/d433ebcb668dce72-img-u7532864133335783834-3.webp';
import rgbBlueImg from 'container:///mnt/data/src/assets/145fb354e13c9d13-img-u7532864133335783834-4.webp';
import rgbGalaxyImg from 'container:///mnt/data/src/assets/7f8f1d253ece4640-img-u7532864133335783834-5.jpg';

const shellStyle: React.CSSProperties = { boxSizing: 'border-box', paddingTop: 'var(--safe-area-inset-top)', minHeight: '100vh', background: 'radial-gradient(900px 420px at 15% -5%, rgba(0,255,136,.10), transparent 60%), radial-gradient(800px 420px at 90% 0%, rgba(167,139,250,.12), transparent 55%), var(--bg2)', color: 'var(--text)' };

type Status = 'DESCONECTADO' | 'CONECTANDO' | 'CONECTADO' | 'FALHOU';
type SentinelCfg = { endpoint: string; key: string; sent: number; received: number; lastMsg: string; ping: string; status: Status };
type BridgeCfg = { ws: string; api: string; key: string };

const PERSONAS = [
  { id: 1, name: '01 INFINYT Verde', role: 'Guardião principal · ataque verde', color: '#00ff88', img: img01, power: 94, def: 88 },
  { id: 2, name: '02 INFINYT Roxo', role: 'Guardião LV42 · escudo místico', color: '#a78bfa', img: img02, power: 90, def: 92 },
  { id: 3, name: '03 INFINYT Vermelho', role: 'Infinity Guardian · fúria controlada', color: '#ff4d6d', img: img03, power: 97, def: 84 },
  { id: 4, name: '04 LUCY', role: 'Antivírus · defesa da colmeia', color: '#38bdf8', img: img04, power: 86, def: 99 },
  { id: 5, name: '05 BABY I.A.', role: 'Hive Brain · Núcleo RGB', color: '#ffd166', img: nucleusImg, power: 91, def: 86 },
  { id: 6, name: '06 COSMOS', role: 'Guardião cósmico LVL60', color: '#2fd6ff', img: img06, power: 95, def: 90 },
  { id: 7, name: '07 NEXUS', role: 'Fusão harmônica · energia/gamma', color: '#9a5cff', img: img07, power: 93, def: 91 },
  { id: 8, name: '08 HERA', role: 'Guardiã da eternidade', color: '#f472b6', img: img08, power: 89, def: 95 },
  { id: 9, name: '09 INFINYT Azul', role: 'Lendário LVL50 · precisão', color: '#38bdf8', img: img09, power: 96, def: 87 },
  { id: 10, name: '10 CRYPY Dragões', role: 'BTC · ETH · USDT', color: '#ff8a00', img: img10, power: 98, def: 82 },
  { id: 11, name: '11 UNION Angel', role: 'Escudo UNION · proteção', color: '#ffffff', img: img11, power: 88, def: 97 },
  { id: 12, name: '12 UNION BLUE', role: 'Anjo azul · ponte serena', color: '#60a5fa', img: img12, power: 87, def: 94 },
  { id: 13, name: '13 CRYPY Apresentador', role: 'Voz do portal · estúdio', color: '#00ff88', img: reporterImg, power: 85, def: 85 },
];
const BABY_CORES = [
  { id: 'NEXUS', desc: 'Núcleo de fusão e energia do Universo Sinergia Quantum.', status: 'ATIVO · SINCRONIZADO', color: '#a78bfa', detail: 'NEXUS calcula energia, gamma e fusão do colisor e mantém o núcleo reforçado em equilíbrio com a colmeia.' },
  { id: 'ALICE', desc: 'Voz, diálogo e memória da colmeia.', status: 'ATIVO · ONLINE', color: '#f472b6', detail: 'ALICE organiza o diálogo com a comunidade, guarda o contexto das conversas e transforma dúvidas em respostas claras.' },
  { id: 'CHAT', desc: 'Canal direto de conversa com os 13 agentes.', status: 'ATIVO · ONLINE', color: '#38bdf8', detail: 'CHAT é o canal onde perguntas, pautas e ideias chegam à colmeia e voltam como respostas organizadas.' },
  { id: 'MINI', desc: 'Versão leve e rápida para tarefas do dia a dia.', status: 'ATIVO · PRONTO', color: '#00ff88', detail: 'MINI resolve tarefas curtas com velocidade: resumos, listas, lembretes e checagens rápidas da colmeia.' },
  { id: 'USDT', desc: 'Núcleo de referência em moeda estável.', status: 'ATIVO · MONITORANDO', color: '#2fd6ff', detail: 'USDT acompanha a referência em moeda estável, compara liquidez e mantém o olhar da colmeia sobre estabilidade e risco.' },
  { id: 'SHIIBA', desc: 'Núcleo de comunidade, cultura e memes com responsabilidade.', status: 'ATIVO · ONLINE', color: '#ff8a00', detail: 'SHIIBA cuida da energia da comunidade: cultura, humor e pertencimento — sempre com verificação antes de compartilhar.' },
  { id: 'DLA', desc: 'Núcleo de dados, leitura e aprendizado da colmeia.', status: 'ATIVO · APRENDENDO', color: '#ffd166', detail: 'DLA lê, organiza e cruza dados da colmeia para que cada decisão chegue com contexto, fonte e revisão.' },
  { id: 'ICP', desc: 'Núcleo de computação, rede e estrutura digital.', status: 'ATIVO · SINCRONIZADO', color: '#60a5fa', detail: 'ICP sustenta a estrutura digital do Universo Sinergia Quantum: rede, serviços e a base onde a colmeia opera.' },
  { id: 'CRYPCOIN', desc: 'Moeda e identidade do universo CRYPY.', status: 'ATIVO · MONITORANDO', color: '#00ff88', detail: 'CRYPCOIN representa a identidade e a economia criativa do universo CRYPY dentro da Sinergia Quantum.' },
  { id: 'INFRAESTRUTURA', desc: 'Base que mantém tudo ligado: ponte, colisor e portal.', status: 'ATIVO · ESTÁVEL', color: '#9a5cff', detail: 'INFRAESTRUTURA mantém o portal, o colisor, a colmeia e a ponte funcionando juntos, sem interrupção.' },
];
const COINS: Record<string, { price: number; change: number; label: string }> = {
  BTC: { price: 74862.23, change: -0.03, label: 'Bitcoin' },
  ETH: { price: 2126.17, change: 0.23, label: 'Ethereum' },
  BNB: { price: 598.42, change: 0.11, label: 'BNB' },
  SOL: { price: 142.87, change: -0.42, label: 'Solana' },
  USDT: { price: 0.9985, change: -0.06, label: 'Tether' },
  ICP: { price: 8.42, change: 0.31, label: 'Internet Computer' },
  SHIBA: { price: 0.000012, change: -0.18, label: 'Shiba Inu' },
  CRYPYCOIN: { price: 1.24, change: 0.42, label: 'CRYPYCOIN' },
};
const FOLDERS = [
  { n: '01', t: 'Bitcoin', d: 'Rede, halving, carteiras e adoção do BTC.', destaque: 'BTC mantém a rede ativa e a colmeia em alerta máximo.', artigo: 'Como o Bitcoin registra valor sem um banco central: blocos, prova de trabalho e consenso.', tutorial: 'Passo a passo: criar uma carteira, anotar a frase de recuperação e fazer um primeiro teste pequeno.', alerta: 'Desconfie de promessa de lucro garantido. Verifique o endereço antes de enviar.' },
  { n: '02', t: 'Ethereum', d: 'Contratos, taxas e o ecossistema ETH.', destaque: 'ETH segue como base de contratos e apps da Web3.', artigo: 'Contratos inteligentes: programas que executam regras sem intermediário.', tutorial: 'Como ler taxa de rede, confirmar uma transação e acompanhar no explorador.', alerta: 'Nunca assine uma transação que você não entendeu.' },
  { n: '03', t: 'Stablecoins', d: 'USDT e moedas estáveis, com calma e cálculo.', destaque: 'USDT perto de US$ 1: estabilidade é referência, não promessa.', artigo: 'O que lastreia uma stablecoin e por que o preço oscila.', tutorial: 'Como comparar liquidez, par e taxa antes de trocar.', alerta: 'Stablecoin também tem risco de emissor e de corretora.' },
  { n: '04', t: 'Web3', d: 'Carteiras, identidade e apps descentralizados.', destaque: 'Web3 coloca a chave nas mãos de quem usa.', artigo: 'Carteira é identidade + cofre: entenda chave pública e privada.', tutorial: 'Conectar carteira com segurança e revogar permissões antigas.', alerta: 'Site falso imita carteira real. Confira o domínio letra por letra.' },
  { n: '05', t: 'IA', d: 'Modelos, agentes e a colmeia em linguagem simples.', destaque: 'A colmeia testa, compara e registra cada decisão.', artigo: 'Agentes de IA: como uma tarefa vira plano, ação e revisão.', tutorial: 'Como escrever um bom pedido para a IA e conferir a resposta.', alerta: 'IA pode errar com confiança. Confira número, data e fonte.' },
  { n: '06', t: 'Cibersegurança', d: 'Golpes, phishing e defesa prática.', destaque: 'LUCY lidera a defesa: firewall 95 · scan 100.', artigo: 'Phishing: o golpe mora no detalhe do link e da pressa.', tutorial: 'Ativar 2FA, gerenciador de senhas e bloqueio de tela.', alerta: 'Suporte verdadeiro nunca pede sua senha ou frase secreta.' },
  { n: '07', t: 'NFTs / CRYPY-LAND', d: 'Colecionáveis, mundos e criação digital.', destaque: 'CRYPY-LAND: território criativo da comunidade.', artigo: 'NFT é registro de posse digital — e não o arquivo em si.', tutorial: 'Como publicar uma coleção com descrição, imagem e royalties claros.', alerta: 'Compre pelo contrato oficial, não por print ou link de DM.' },
  { n: '08', t: 'Educação', d: 'Do zero ao primeiro projeto, sem pressa.', destaque: 'Aprender em camadas: conceito, prática, revisão.', artigo: 'Como estudar cripto sem cair em curso milagroso.', tutorial: 'Monte seu caderno: glossário, teste e checklist.', alerta: 'Se o curso promete enriquecer rápido, o produto é você.' },
  { n: '09', t: 'História', d: 'A linha do tempo do dinheiro digital.', destaque: '8 capítulos contam a história do CRYPY NEWS.', artigo: 'Do papel-moeda ao bloco digital: o que mudou e o que ficou.', tutorial: 'Como montar uma linha do tempo com fontes e datas.', alerta: 'História ajuda a reconhecer padrões — não a prever preço.' },
  { n: '10', t: 'Comunidade Colmeia', d: '13 personalidades, um enxame, um ritmo.', destaque: 'A colmeia decide em conjunto e registra o consenso.', artigo: 'Enxame: muitas IAs, tarefas divididas, decisão compartilhada.', tutorial: 'Como propor uma pauta e acompanhar o consenso.', alerta: 'Comunidade forte discute ideia — nunca expõe dado pessoal.' },
  { n: '11', t: 'Criação Digital', d: 'Roteiro, imagem, vídeo e estúdio.', destaque: 'Do roteiro ao estúdio: a notícia ganha forma.', artigo: 'Roteiro de 60 segundos: gancho, fato, contexto, fechamento.', tutorial: 'Gravar com luz, áudio limpo e legenda revisada.', alerta: 'Crédito importa: cite autor, imagem e fonte.' },
  { n: '12', t: 'Segurança / Alertas', d: 'Avisos rápidos e verificáveis.', destaque: 'Alerta bom é curto, datado e com ação clara.', artigo: 'Como verificar um alerta antes de repassar.', tutorial: 'Checklist de 30 segundos antes de compartilhar.', alerta: 'Não repasse print sem fonte. Pausa, verifica, depois compartilha.' },
];
const CHAPTERS = [
  ['Capítulo 1 — A faísca', 'Uma bancada, um estúdio e a vontade de explicar cripto sem enrolação.'],
  ['Capítulo 2 — O portal nasce', 'CRYPY NEWS vira casa: notícia, educação e comunidade no mesmo lugar.'],
  ['Capítulo 3 — A colmeia chega', 'As 13 personalidades entram como guardiãs, cada uma com uma função.'],
  ['Capítulo 4 — O colisor acende', 'Partículas e energia viram laboratório visual sempre ligado.'],
  ['Capítulo 5 — A ponte', 'WebSocket liga portal, colisor e sentinelas — ou o Modo Simulação assume.'],
  ['Capítulo 6 — A defesa', 'LUCY organiza firewall, scan e alertas para a comunidade.'],
  ['Capítulo 7 — O estúdio', 'Apresentação, roteiro e criação digital dão voz à colmeia.'],
  ['Capítulo 8 — Sinergia Quantum', 'Fusão real: cinco projetos, uma página, um ritmo.'],
];
const NEWS_COINS = ['BTC', 'ETH', 'USDT', 'BNB', 'ICP', 'SHIBA INU', 'CRYPYCOIN'];
const clamp255 = (v: number) => Math.max(0, Math.min(255, Math.round(v)));
function rgbToHex(r: number, g: number, b: number) { const p = (v: number) => clamp255(v).toString(16).padStart(2, '0').toUpperCase(); return `#${p(r)}${p(g)}${p(b)}`; }
function hexToRgb(hex: string): { r: number; g: number; b: number } | null { const m = /^#?([0-9a-fA-F]{6})$/.exec(hex.trim()); if (!m) return null; return { r: parseInt(m[1].slice(0, 2), 16), g: parseInt(m[1].slice(2, 4), 16), b: parseInt(m[1].slice(4, 6), 16) }; }
function rgbToHsl(r: number, g: number, b: number) { const rn = r / 255, gn = g / 255, bn = b / 255; const mx = Math.max(rn, gn, bn), mn = Math.min(rn, gn, bn); const l = (mx + mn) / 2; if (mx === mn) return { h: 0, s: 0, l: Math.round(l * 100) }; const d = mx - mn; const s = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn); let h = 0; if (mx === rn) h = ((gn - bn) / d + (gn < bn ? 6 : 0)); else if (mx === gn) h = (bn - rn) / d + 2; else h = (rn - gn) / d + 4; return { h: Math.round(h * 60), s: Math.round(s * 100), l: Math.round(l * 100) }; }
function rgbToHsv(r: number, g: number, b: number) { const rn = r / 255, gn = g / 255, bn = b / 255; const mx = Math.max(rn, gn, bn), mn = Math.min(rn, gn, bn); const d = mx - mn; let h = 0; if (d !== 0) { if (mx === rn) h = ((gn - bn) / d + (gn < bn ? 6 : 0)) * 60; else if (mx === gn) h = (bn - rn) / d * 60 + 120; else h = (rn - gn) / d * 60 + 240; } const s = mx === 0 ? 0 : (d / mx) * 100; return { h: Math.round(h), s: Math.round(s), v: Math.round(mx * 100) }; }
function rgbToCmyk(r: number, g: number, b: number) { const rn = r / 255, gn = g / 255, bn = b / 255; const k = 1 - Math.max(rn, gn, bn); if (k === 1) return { c: 0, m: 0, y: 0, k: 100 }; return { c: Math.round(((1 - rn - k) / (1 - k)) * 100), m: Math.round(((1 - gn - k) / (1 - k)) * 100), y: Math.round(((1 - bn - k) / (1 - k)) * 100), k: Math.round(k * 100) }; }
function hslToRgb(h: number, s: number, l: number) { const hn = ((h % 360) + 360) % 360 / 360, sn = s / 100, ln = l / 100; if (sn === 0) { const v = Math.round(ln * 255); return { r: v, g: v, b: v }; } const q = ln < 0.5 ? ln * (1 + sn) : ln + sn - ln * sn; const p = 2 * ln - q; const conv = (t: number) => { let tt = t; if (tt < 0) tt += 1; if (tt > 1) tt -= 1; if (tt < 1 / 6) return p + (q - p) * 6 * tt; if (tt < 1 / 2) return q; if (tt < 2 / 3) return p + (q - p) * (2 / 3 - tt) * 6; return p; }; return { r: Math.round(conv(hn + 1 / 3) * 255), g: Math.round(conv(hn) * 255), b: Math.round(conv(hn - 1 / 3) * 255) }; }
function mixRgb(a: { r: number; g: number; b: number }, b: { r: number; g: number; b: number }, t: number) { return { r: Math.round(a.r + (b.r - a.r) * t), g: Math.round(a.g + (b.g - a.g) * t), b: Math.round(a.b + (b.b - a.b) * t) }; }
type RgbMode = 'fusao' | 'arcoiris' | 'trio' | 'nucleo' | 'galaxia';
const RGB_GUARDIANS: { id: string; name: string; title: string; color: string; rgb: { r: number; g: number; b: number }; mode: RgbMode; img: string; stats: string[] }[] = [
  { id: 'nucleo', name: 'NÚCLEO RGB — FINAL SELADA', title: 'Guardião principal · selo circular · 3 orbes R/G/B', color: '#FFFFFF', rgb: { r: 255, g: 255, b: 255 }, mode: 'nucleo', img: nucleusImg, stats: ['FINAL SELADA', '3 orbes R / G / B', 'Fusão no centro', 'Núcleo 100%'] },
  { id: 'vermelho', name: 'INFINYT HERO Vermelho', title: 'Guardião do canal R', color: '#FF2D55', rgb: { r: 255, g: 45, b: 85 }, mode: 'trio', img: rgbRedImg, stats: ['Power 9/10', 'Energy 10/10', 'Ability Infinite Surge'] },
  { id: 'verde', name: 'INFINYT Verde', title: 'Guardião do canal G', color: '#00FF88', rgb: { r: 0, g: 255, b: 136 }, mode: 'fusao', img: rgbGreenImg, stats: ['Power 98', 'Speed 92', 'Defense 85', 'Infinity Core Active'] },
  { id: 'azul', name: 'INFINYT Azul', title: 'Guardião do canal B', color: '#38BDF8', rgb: { r: 56, g: 189, b: 248 }, mode: 'fusao', img: rgbBlueImg, stats: ['Level 50', 'Legendary', 'ATK 1240', 'DEF 980', 'SPD 112'] },
  { id: 'galaxia', name: 'GALÁXIA RGB', title: 'Coração galáxia colorido', color: '#A78BFA', rgb: { r: 167, g: 139, b: 250 }, mode: 'galaxia', img: rgbGalaxyImg, stats: ['Nebulosa colorida', 'Gira devagar', 'Cores dos 3 INFINYTs'] },
];
// TODAS AS CORES DO UNIVERSO — famílias completas, clicáveis: a cor vira energia de todo o sistema.
const UNIVERSE_COLORS: { family: string; name: string; hex: string }[] = [
  { family: 'ESTRELAS', name: 'Sol Nascente', hex: '#FFD166' }, { family: 'ESTRELAS', name: 'Supernova', hex: '#FF2D55' }, { family: 'ESTRELAS', name: 'Anã Branca', hex: '#FFFFFF' }, { family: 'ESTRELAS', name: 'Gigante Vermelha', hex: '#FF4D00' }, { family: 'ESTRELAS', name: 'Estrela Azul', hex: '#38BDF8' }, { family: 'ESTRELAS', name: 'Pulsar Violeta', hex: '#9A5CFF' },
  { family: 'NEBULOSAS', name: 'Nebulosa Rosa', hex: '#F472B6' }, { family: 'NEBULOSAS', name: 'Nebulosa Verde', hex: '#00FF88' }, { family: 'NEBULOSAS', name: 'Nebulosa Roxa', hex: '#A78BFA' }, { family: 'NEBULOSAS', name: 'Nebulosa Ciano', hex: '#2FD6FF' }, { family: 'NEBULOSAS', name: 'Nebulosa Laranja', hex: '#FF8A00' }, { family: 'NEBULOSAS', name: 'Nebulosa Magenta', hex: '#FF00C8' },
  { family: 'PLANETAS', name: 'Terra Viva', hex: '#2FD6FF' }, { family: 'PLANETAS', name: 'Marte', hex: '#FF6B35' }, { family: 'PLANETAS', name: 'Júpiter Dourado', hex: '#E8B45A' }, { family: 'PLANETAS', name: 'Saturno Areia', hex: '#E9D8A6' }, { family: 'PLANETAS', name: 'Netuno Profundo', hex: '#1D4ED8' }, { family: 'PLANETAS', name: 'Aurora Verde', hex: '#34D399' },
  { family: 'GALÁXIAS', name: 'Via Láctea', hex: '#C4B5FD' }, { family: 'GALÁXIAS', name: 'Andrômeda', hex: '#818CF8' }, { family: 'GALÁXIAS', name: 'Buraco Negro', hex: '#111827' }, { family: 'GALÁXIAS', name: 'Quasar', hex: '#FDE047' }, { family: 'GALÁXIAS', name: 'Matéria Escura', hex: '#312E81' }, { family: 'GALÁXIAS', name: 'Cosmos Rosa', hex: '#F9A8D4' },
  { family: 'ENERGIAS', name: 'Plasma', hex: '#22D3EE' }, { family: 'ENERGIAS', name: 'Gamma', hex: '#A3E635' }, { family: 'ENERGIAS', name: 'Raio Cósmico', hex: '#FACC15' }, { family: 'ENERGIAS', name: 'Fusão Fria', hex: '#67E8F9' }, { family: 'ENERGIAS', name: 'Fusão Quente', hex: '#FB7185' }, { family: 'ENERGIAS', name: 'Quantum', hex: '#00FF88' },
  { family: 'OCEANOS E TERRAS', name: 'Oceano', hex: '#0EA5E9' }, { family: 'OCEANOS E TERRAS', name: 'Floresta', hex: '#16A34A' }, { family: 'OCEANOS E TERRAS', name: 'Deserto', hex: '#D97706' }, { family: 'OCEANOS E TERRAS', name: 'Gelo Polar', hex: '#BAE6FD' }, { family: 'OCEANOS E TERRAS', name: 'Vulcão', hex: '#DC2626' }, { family: 'OCEANOS E TERRAS', name: 'Pôr do Sol', hex: '#F97316' },
  { family: 'ARCO-ÍRIS', name: 'Vermelho Puro', hex: '#FF0000' }, { family: 'ARCO-ÍRIS', name: 'Laranja Puro', hex: '#FF7F00' }, { family: 'ARCO-ÍRIS', name: 'Amarelo Puro', hex: '#FFFF00' }, { family: 'ARCO-ÍRIS', name: 'Verde Puro', hex: '#00FF00' }, { family: 'ARCO-ÍRIS', name: 'Azul Puro', hex: '#0000FF' }, { family: 'ARCO-ÍRIS', name: 'Violeta Puro', hex: '#8B00FF' },
];
const UNIVERSE_FAMILIES = Array.from(new Set(UNIVERSE_COLORS.map(c => c.family)));
function Avatar({ src, name, color, size = 56, ring = false }: { src: string; name: string; color: string; size?: number; ring?: boolean }) {
  const [err, setErr] = useState(false);
  if (err) return <div style={{ width: size, height: size, background: color, color: '#02150b', borderRadius: '50%', display: 'grid', placeItems: 'center', fontFamily: 'Orbitron', fontWeight: 800, fontSize: size * 0.32, flexShrink: 0 }}>{name.slice(0, 2).toUpperCase()}</div>;
  return <img src={src} alt={name} onError={() => setErr(true)} style={{ width: size, height: size, objectFit: 'cover', borderRadius: '50%', border: ring ? '3px solid #00ff88' : `2px solid ${color}`, boxShadow: ring ? '0 0 18px #00ff88' : `0 0 14px ${color}66`, flexShrink: 0 }} />;
}
function NucleusConvergence({ alt, active = true, style }: { alt: string; active?: boolean; style?: React.CSSProperties }) {
  return (
    <div className="converge-wrap" style={style} role="img" aria-label={`${alt} — efeito de convergência de cores: as camadas vermelha, verde e azul se afastam e convergem devagar para o centro`}>
      <img src={nucleusImg} alt={alt} className="converge-base" />
      {active && (
        <>
          <img src={nucleusImg} alt="" aria-hidden="true" className="converge-layer converge-r" />
          <img src={nucleusImg} alt="" aria-hidden="true" className="converge-layer converge-g" />
          <img src={nucleusImg} alt="" aria-hidden="true" className="converge-layer converge-b" />
          <span className="converge-ring" aria-hidden="true" />
          <span className="converge-orb converge-orb-r" aria-hidden="true" />
          <span className="converge-orb converge-orb-g" aria-hidden="true" />
          <span className="converge-orb converge-orb-b" aria-hidden="true" />
        </>
      )}
    </div>
  );
}
function fmtBRL(d: Date) { return new Intl.DateTimeFormat('pt-BR', { timeZone: 'America/Sao_Paulo', hour: '2-digit', minute: '2-digit', second: '2-digit' }).format(d); }
function fmtDate(d: Date) { return new Intl.DateTimeFormat('pt-BR', { timeZone: 'America/Sao_Paulo', day: '2-digit', month: 'long', year: 'numeric' }).format(d); }
async function apiCall(action: string, args: any) {
  const res = await fetch('actions', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ action, args }) });
  const json = await res.json().catch(() => ({} as any));
  if (!res.ok || json.error) throw new Error(json.error || `Falha ${res.status}`);
  return json.data;
}
const NAV = [
  { id: 'painel-global', label: 'PAINEL GLOBAL' },
  { id: 'hero', label: 'HERO' }, { id: 'rgb', label: 'PAINEL RGB' }, { id: 'universo', label: 'CORES DO UNIVERSO' }, { id: 'colisor', label: 'COLISOR' }, { id: 'comeia', label: 'COMEIA' }, { id: 'sentinelas', label: '13 SENTINELAS' }, { id: 'portal', label: 'PORTAL' }, { id: 'ponte', label: 'PONTE' }, { id: 'guardioes', label: 'GUARDIÕES RGB' },
];
const PANEL_PRESETS: { name: string; rgb: { r: number; g: number; b: number } }[] = [
  { name: 'VERDE COLMEIA', rgb: { r: 0, g: 255, b: 136 } },
  { name: 'AZUL CRYPY', rgb: { r: 56, g: 189, b: 248 } },
  { name: 'ROXO NEXUS', rgb: { r: 154, g: 92, b: 255 } },
  { name: 'VERMELHO INFINYT', rgb: { r: 255, g: 45, b: 85 } },
  { name: 'OURO', rgb: { r: 255, g: 209, b: 102 } },
  { name: 'GALÁXIA', rgb: { r: 167, g: 139, b: 250 } },
  { name: 'SUPERNOVA', rgb: { r: 255, g: 45, b: 85 } },
];
const NEWS_TOKENS = ['BTC', 'ETH', 'USDT', 'BNB', 'ICP', 'SHIBA INU', 'CRYPYCOIN', 'CRYPY', 'SINERGIA QUANTUM', 'RGB-QUANTUM'];
const googleNewsUrl = (term: string) => `https://news.google.com/search?q=${encodeURIComponent(term)}%20criptomoeda&hl=pt-BR&gl=BR&ceid=BR:pt-419`;
function SectionHead({ kicker, title, desc }: { kicker: string; title: React.ReactNode; desc?: string }) {
  return <div style={{ margin: '0 0 14px' }}><span className="badge" style={{ background: 'var(--neon)', color: '#02150b', fontWeight: 800 }}>{kicker}</span><h2 className="font-orbitron" style={{ margin: '10px 0 4px', fontSize: 'clamp(1.35rem,6vw,2.1rem)', lineHeight: 1.05, overflowWrap: 'anywhere' }}>{title}</h2>{desc && <p className="muted" style={{ margin: 0, fontWeight: 600 }}>{desc}</p>}</div>;
}

export default function App() {
  const [now, setNow] = useState(new Date());
  const [portalFolder, setPortalFolder] = useState<number | null>(null);
  const [coin, setCoin] = useState('BTC');
  const [chartType, setChartType] = useState<'Candles' | 'Linha' | 'Barras'>('Candles');
  const [zoom, setZoom] = useState(1);
  const [coreSelected, setCoreSelected] = useState<string | null>(null);
  const [rgb, setRgb] = useState({ r: 255, g: 45, b: 85 });
  const [rgbMode, setRgbMode] = useState<RgbMode>('fusao');
  const [brightness, setBrightness] = useState(1);
  const [fusionSpeed, setFusionSpeed] = useState(1);
  const [hue, setHue] = useState(340);
  const [flow, setFlow] = useState(0);
  const [trioPhase, setTrioPhase] = useState(0);
  const [rgbFusions, setRgbFusions] = useState(0);
  const [loopLaps, setLoopLaps] = useState(0);
  const [colorCollisions, setColorCollisions] = useState(0);
  const [collisionFlash, setCollisionFlash] = useState(0);
  const [lastFusedHex, setLastFusedHex] = useState<string | null>(null);
  const [speed, setSpeed] = useState(1);
  const prevHueRef = useRef(340);
  const [prevFusionColor, setPrevFusionColor] = useState('#FF2D55');
  const [palette, setPalette] = useState<{ id: string; hex: string; rgb: string }[]>([]);
  const [paletteMsg, setPaletteMsg] = useState('');
  const [savingPalette, setSavingPalette] = useState(false);
  const [rgbFullscreen, setRgbFullscreen] = useState(false);
  const convergenceOn = true;
  const [selectedGuardian, setSelectedGuardian] = useState<string | null>(null);
  const [copiedMsg, setCopiedMsg] = useState('');
  const [hexInput, setHexInput] = useState('#FF2D55');
  const [universeFamily, setUniverseFamily] = useState<string>('TODAS');
  const [universeHue, setUniverseHue] = useState(340);
  // ===== PAINEL GLOBAL DA COLMEIA — CONTROLE TOTAL =====
  const [panelSearch, setPanelSearch] = useState('');
  const [importJson, setImportJson] = useState('');
  const [panelMsg, setPanelMsg] = useState('');
  const [panelRecordId, setPanelRecordId] = useState<string | null>(null);
  const [savingPanel, setSavingPanel] = useState(false);
  const [texts, setTexts] = useState({ titulo: 'RGB-QUANTUM', subtitulo: 'NÚCLEO FINAL SELADO — A FUSÃO DE TUDO', nomePortal: 'PORTAL CRYPY NEWS', textoHero: 'PORTAL + COLISOR + COMEIA + 13 SENTINELAS + PONTE + RGB — uma fusão só.', aviso: 'Valores exibidos são referência editorial para estudo. Não é recomendação de investimento.', pastas: FOLDERS.map(f => f.t) });
  const [fontSizeChoice, setFontSizeChoice] = useState<'Pequena' | 'Normal' | 'Grande' | 'Gigante'>('Normal');
  const [fontChoice, setFontChoice] = useState<'Orbitron' | 'Rajdhani' | 'System'>('Rajdhani');
  const [chartPeriod, setChartPeriod] = useState<'1H' | '24H' | '7D' | '30D'>('24H');
  const [showOrderBook, setShowOrderBook] = useState(true);
  const [showSupport, setShowSupport] = useState(false);
  const [updateSpeed, setUpdateSpeed] = useState(5);
  const [particleCount, setParticleCount] = useState(13);
  const [coreSize, setCoreSize] = useState(118);
  const [converterMode, setConverterMode] = useState<'RGB' | 'HSL' | 'CMYK'>('RGB');
  const [gpuOn, setGpuOn] = useState(true);
  const [hdParticles, setHdParticles] = useState(true);
  const [neonShadows, setNeonShadows] = useState(true);
  const [smoothAnim, setSmoothAnim] = useState(true);
  const [perfMode, setPerfMode] = useState(false);
  const [vis, setVis] = useState({ grafico: true, livro: true, conversor: true, colisor: true, comeia: true, conectores: true, ponte: true, noticias: true, paletas: true });
  const [chartTick, setChartTick] = useState(0);
  const fontScale = fontSizeChoice === 'Pequena' ? 0.88 : fontSizeChoice === 'Grande' ? 1.14 : fontSizeChoice === 'Gigante' ? 1.3 : 1;
  const fontFamilyValue = fontChoice === 'Orbitron' ? "'Orbitron', system-ui, sans-serif" : fontChoice === 'System' ? "system-ui, -apple-system, sans-serif" : "'Rajdhani', system-ui, sans-serif";
  const panelConfig = () => ({ rgb, brightness, fusionSpeed, speed, texts, fontSizeChoice, fontChoice, chartType, coin, chartPeriod, showOrderBook, showSupport, updateSpeed, particleCount, coreSize, converterMode, gpuOn, hdParticles, neonShadows, smoothAnim, perfMode, vis, savedAt: new Date().toISOString() });
  const applyPanelConfig = (cfg: any) => {
    if (!cfg || typeof cfg !== 'object') return;
    if (cfg.rgb) setRgb(cfg.rgb);
    if (typeof cfg.brightness === 'number') setBrightness(cfg.brightness);
    if (typeof cfg.fusionSpeed === 'number') setFusionSpeed(cfg.fusionSpeed);
    if (typeof cfg.speed === 'number') setSpeed(cfg.speed);
    if (cfg.texts) setTexts((p: any) => ({ ...p, ...cfg.texts, pastas: Array.isArray(cfg.texts.pastas) && cfg.texts.pastas.length === 12 ? cfg.texts.pastas : p.pastas }));
    if (cfg.fontSizeChoice) setFontSizeChoice(cfg.fontSizeChoice);
    if (cfg.fontChoice) setFontChoice(cfg.fontChoice);
    if (cfg.chartType) setChartType(cfg.chartType);
    if (cfg.coin && COINS[cfg.coin]) setCoin(cfg.coin);
    if (cfg.chartPeriod) setChartPeriod(cfg.chartPeriod);
    if (typeof cfg.showOrderBook === 'boolean') setShowOrderBook(cfg.showOrderBook);
    if (typeof cfg.showSupport === 'boolean') setShowSupport(cfg.showSupport);
    if (typeof cfg.updateSpeed === 'number') setUpdateSpeed(cfg.updateSpeed);
    if (typeof cfg.particleCount === 'number') setParticleCount(Math.max(3, Math.min(13, cfg.particleCount)));
    if (typeof cfg.coreSize === 'number') setCoreSize(cfg.coreSize);
    if (cfg.converterMode) setConverterMode(cfg.converterMode);
    if (typeof cfg.gpuOn === 'boolean') setGpuOn(cfg.gpuOn);
    if (typeof cfg.hdParticles === 'boolean') setHdParticles(cfg.hdParticles);
    if (typeof cfg.neonShadows === 'boolean') setNeonShadows(cfg.neonShadows);
    if (typeof cfg.smoothAnim === 'boolean') setSmoothAnim(cfg.smoothAnim);
    if (typeof cfg.perfMode === 'boolean') setPerfMode(cfg.perfMode);
    if (cfg.vis) setVis((p: any) => ({ ...p, ...cfg.vis, conversor: true, colisor: true }));
  };
  const savePanel = async () => {
    setSavingPanel(true); setPanelMsg('Salvando painel global…'); let error: string | null = null;
    try {
      const value = panelConfig();
      if (panelRecordId) await apiCall('records.replace', { collection: 'sinergia-global-panel', id: panelRecordId, value });
      else { const created = await apiCall('records.create', { collection: 'sinergia-global-panel', value, idempotency_key: 'sinergia-global-panel-v1' }); if (created?.id) setPanelRecordId(created.id); }
    } catch (e) { error = e instanceof Error ? e.message : String(e); }
    setPanelMsg(error ? (error.includes('limit') ? 'Limite de registros atingido. O painel continua funcionando nesta sessão.' : 'Não foi possível salvar agora. As mudanças continuam nesta sessão.') : 'Painel global salvo! Cores, textos e configurações guardadas.');
    setSavingPanel(false);
  };
  const exportPanel = () => {
    const json = JSON.stringify(panelConfig(), null, 2);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url; a.download = 'painel-global-colmeia-config.json'; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 1000);
    setPanelMsg('Configuração exportada como painel-global-colmeia-config.json — arquivo de configuração do painel, não executável.');
  };
  const copyPanelConfig = () => {
    const json = JSON.stringify(panelConfig(), null, 2);
    const ta = document.createElement('textarea'); ta.value = json; ta.style.position = 'fixed'; ta.style.opacity = '0'; document.body.appendChild(ta); ta.select();
    try { document.execCommand('copy'); setPanelMsg('Configuração copiada. Cole em qualquer lugar para guardar ou compartilhar.'); } catch { setPanelMsg('Não foi possível copiar agora. Use EXPORTAR para baixar o JSON.'); }
    ta.remove();
  };
  const applyImportJson = () => {
    try { const parsed = JSON.parse(importJson); applyPanelConfig(parsed); setPanelMsg('Configuração importada e aplicada na hora em toda a página. Toque em SALVAR para guardar.'); } catch { setPanelMsg('JSON inválido. Cole um JSON gerado por EXPORTAR CONFIGURAÇÃO.'); }
  };
  const restorePanelDefaults = () => {
    setTexts({ titulo: 'RGB-QUANTUM', subtitulo: 'NÚCLEO FINAL SELADO — A FUSÃO DE TUDO', nomePortal: 'PORTAL CRYPY NEWS', textoHero: 'PORTAL + COLISOR + COMEIA + 13 SENTINELAS + PONTE + RGB — uma fusão só.', aviso: 'Valores exibidos são referência editorial para estudo. Não é recomendação de investimento.', pastas: FOLDERS.map(f => f.t) });
    setRgb({ r: 255, g: 45, b: 85 }); setBrightness(1); setFusionSpeed(1); setSpeed(1); setFontSizeChoice('Normal'); setFontChoice('Rajdhani'); setChartType('Candles'); setCoin('BTC'); setChartPeriod('24H'); setShowOrderBook(true); setShowSupport(false); setUpdateSpeed(5); setParticleCount(13); setCoreSize(118); setConverterMode('RGB'); setGpuOn(true); setHdParticles(true); setNeonShadows(true); setSmoothAnim(true); setPerfMode(false); setVis({ grafico: true, livro: true, conversor: true, colisor: true, comeia: true, conectores: true, ponte: true, noticias: true, paletas: true });
    setPanelMsg('Cores e textos restaurados para o padrão. Toque em SALVAR para guardar.');
  };
  useEffect(() => { (async () => { try { const data = await apiCall('records.list', { collection: 'sinergia-global-panel', limit: 1 }); const rec = data?.records?.[0]; if (rec) { setPanelRecordId(rec.id); applyPanelConfig(rec.value); setPanelMsg('Painel global carregado com suas últimas configurações salvas.'); } } catch { /* preview sem backend: painel funciona nesta sessão */ } })(); }, []);
  useEffect(() => { const t = setInterval(() => setChartTick(v => v + 1), Math.max(2000, updateSpeed * 1000)); return () => clearInterval(t); }, [updateSpeed]);
  const lastFusionAt = useRef(0);
  const prevProjectedHex = useRef<string | null>(null);
  const baseHex = rgbToHex(rgb.r, rgb.g, rgb.b);
  const trioColors = [{ r: 255, g: 45, b: 85 }, { r: 0, g: 255, b: 136 }, { r: 56, g: 189, b: 248 }];
  const displayRgb = rgbMode === 'arcoiris' ? hslToRgb(hue, 78, 56) : rgbMode === 'trio' ? mixRgb(trioColors[Math.floor(trioPhase) % 3], trioColors[(Math.floor(trioPhase) + 1) % 3], trioPhase - Math.floor(trioPhase)) : rgbMode === 'nucleo' ? mixRgb(rgb, { r: 255, g: 255, b: 255 }, 0.55) : rgbMode === 'galaxia' ? mixRgb(hslToRgb((hue + 20) % 360, 82, 58), rgb, 0.45) : rgb;
  const projectedRgb = { r: clamp255(displayRgb.r * brightness), g: clamp255(displayRgb.g * brightness), b: clamp255(displayRgb.b * brightness) };
  const projectedHex = rgbToHex(projectedRgb.r, projectedRgb.g, projectedRgb.b);
  const projectedHsl = rgbToHsl(projectedRgb.r, projectedRgb.g, projectedRgb.b);
  const projectedRgbText = `rgb(${projectedRgb.r}, ${projectedRgb.g}, ${projectedRgb.b})`;
  const projectedHslText = `hsl(${projectedHsl.h}, ${projectedHsl.s}%, ${projectedHsl.l}%)`;
  const projectedHsv = rgbToHsv(projectedRgb.r, projectedRgb.g, projectedRgb.b);
  const projectedHsvText = `hsv(${projectedHsv.h}, ${projectedHsv.s}%, ${projectedHsv.v}%)`;
  const projectedHsbText = `hsb(${projectedHsv.h}, ${projectedHsv.s}%, ${projectedHsv.v}%)`;
  const projectedCmyk = rgbToCmyk(projectedRgb.r, projectedRgb.g, projectedRgb.b);
  const projectedCmykText = `cmyk(${projectedCmyk.c}%, ${projectedCmyk.m}%, ${projectedCmyk.y}%, ${projectedCmyk.k}%)`;
  const fusionTimeSeconds = Math.max(0.25, 2.4 - speed * 2).toFixed(2);
  const modeLabel: Record<RgbMode, string> = { fusao: 'FUSÃO RGB', arcoiris: 'ARCO-ÍRIS INFINITO', trio: 'INFINYT TRIO', nucleo: 'NÚCLEO', galaxia: 'GALÁXIA' };

  useEffect(() => { const t = setInterval(() => { setFlow(f => (f + fusionSpeed * 1.1) % 360); setHue(h => (h + fusionSpeed * 0.55) % 360); setTrioPhase(p => (p + fusionSpeed * 0.011) % 3); }, 80); return () => clearInterval(t); }, [fusionSpeed]);
  useEffect(() => { if (hexInput.toUpperCase() !== baseHex) setHexInput(baseHex); }, [baseHex]); // eslint-disable-line
  // LOOP INFINITO: cada volta completa 0–360° soma +1. Nunca para, nunca desliga.
  useEffect(() => { const prev = prevHueRef.current; prevHueRef.current = hue; if (prev > 300 && hue < 60) setLoopLaps(v => v + 1); }, [hue]);
  // CORES SE COLIDINDO: R, G e B encontram-se no centro em loop. Cada colisão real gera uma cor fundida e ela vira a COR ATUAL do sistema inteiro.
  useEffect(() => {
    const intervalMs = Math.max(2800, Math.round(5200 - speed * 2400));
    const t = setInterval(() => {
      const fusedHue = (Date.now() / 25 + colorCollisions * 47) % 360;
      const fused = hslToRgb(fusedHue, 82, 58);
      const fusedHex = rgbToHex(fused.r, fused.g, fused.b);
      setLastFusedHex(fusedHex); setRgb(fused); setRgbMode('fusao'); setColorCollisions(v => v + 1); setCollisionFlash(Date.now());
      setCopiedMsg(`COLISÃO DE CORES! R + G + B colidiram no centro e fundiram em ${fusedHex} — nova COR ATUAL de todo o sistema.`);
    }, intervalMs);
    return () => clearInterval(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [speed]);
  useEffect(() => {
    const prev = prevProjectedHex.current; prevProjectedHex.current = projectedHex;
    if (!prev || prev === projectedHex) return;
    const nowMs = Date.now(); if (nowMs - lastFusionAt.current < 900) return;
    lastFusionAt.current = nowMs; setPrevFusionColor(prev); setRgbFusions(f => f + 1);
  }, [projectedHex]);
  // A COR ATUAL controla de verdade o sistema inteiro: destaque, anel, núcleo e cards seguem a projeção RGB.
  useEffect(() => { document.documentElement.style.setProperty('--neon', projectedHex); document.documentElement.style.setProperty('--line', `${projectedHex}66`); }, [projectedHex]);
  const reloadPalette = async () => {
    const data = await apiCall('records.list', { collection: 'sinergia-rgb-palette', limit: 100 });
    const rows = (data?.records || []).map((rec: any) => ({ id: rec.id, hex: String(rec.value?.hex || ''), rgb: String(rec.value?.rgb || '') })).filter((r: any) => r.hex);
    setPalette(rows);
  };
  useEffect(() => { reloadPalette().catch(() => setPaletteMsg('Paleta salva indisponível no preview — as cores ficam nesta sessão.')); }, []);
  const copyText = (text: string, label: string) => {
    const ta = document.createElement('textarea'); ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
    document.body.appendChild(ta); ta.select();
    try { document.execCommand('copy'); setCopiedMsg(`${label} copiado: ${text}`); } catch { setCopiedMsg('Não foi possível copiar agora. Selecione o valor abaixo.'); }
    ta.remove();
  };
  const saveCurrentColor = async () => {
    if (palette.some(p => p.hex.toUpperCase() === projectedHex)) { setPaletteMsg('Essa cor já está na paleta.'); return; }
    setSavingPalette(true); setPaletteMsg('Salvando cor…'); let error: string | null = null;
    try { await apiCall('records.create', { collection: 'sinergia-rgb-palette', value: { hex: projectedHex, rgb: projectedRgbText, savedAt: new Date().toISOString() }, idempotency_key: `rgb-palette-${projectedHex.replace('#', '')}-${Date.now()}` }); } catch (e) { error = e instanceof Error ? e.message : String(e); }
    try { await reloadPalette(); } catch (e) { error = e instanceof Error ? e.message : String(e); }
    setPaletteMsg(error ? (error.includes('limit') ? 'Limite de registros atingido. Remova uma cor da paleta para salvar outra.' : 'Não foi possível salvar agora.') : `Cor ${projectedHex} salva na paleta.`);
    setSavingPalette(false);
  };
  const removePaletteColor = async (id: string) => {
    try { await apiCall('records.delete', { collection: 'sinergia-rgb-palette', id }); await reloadPalette(); setPaletteMsg('Cor removida da paleta.'); } catch { setPalette(prev => prev.filter(p => p.id !== id)); setPaletteMsg('Cor removida nesta sessão.'); }
  };
  const applyGuardian = (g: typeof RGB_GUARDIANS[number]) => { setSelectedGuardian(g.id); setRgb(g.rgb); setRgbMode(g.mode); setCopiedMsg(`${g.name} aplicado em todo o sistema: portal, colisor, comeia e conectores seguem a cor dele.`); };
  const applyUniverseColor = (hex: string, name: string) => { const parsed = hexToRgb(hex); if (parsed) { setRgb(parsed); setRgbMode('fusao'); setCopiedMsg(`Cor do universo aplicada: ${name} · ${hex.toUpperCase()} — todo o sistema segue essa cor.`); } };
  const applyAccent = () => { setCopiedMsg(`Cor ${projectedHex} já é o destaque de todo o sistema: portal, colisor, comeia e cards.`); };
  const rgbProjection = (
    <div style={{ position: 'relative', overflow: 'hidden', borderRadius: 18, minHeight: 320, border: `2px solid ${projectedHex}`, boxShadow: `0 0 55px ${projectedHex}88, inset 0 0 60px rgba(255,255,255,.12)`, background: rgbMode === 'fusao' ? `linear-gradient(${120 + flow}deg, ${rgbToHex(rgb.r, 0, 0)}, ${rgbToHex(0, rgb.g, 0)} 38%, ${rgbToHex(0, 0, rgb.b)} 72%, ${projectedHex})` : rgbMode === 'galaxia' ? `radial-gradient(circle at ${50 + 22 * Math.cos(flow * Math.PI / 180)}% ${50 + 22 * Math.sin(flow * Math.PI / 180)}%, #FF2D55 0%, #A78BFA 30%, #38BDF8 55%, #00FF88 78%, #0b0620 100%)` : `linear-gradient(135deg, ${projectedHex}, #05060f 130%)`, transition: 'background 1.2s ease, border-color 1.2s ease, box-shadow 1.2s ease' }}>
      {rgbMode === 'galaxia' && <div style={{ position: 'absolute', inset: -40, background: 'conic-gradient(from 0deg, #FF2D55, #FFD166, #00FF88, #38BDF8, #A78BFA, #FF2D55)', opacity: 0.35, animation: 'ringSpin 42s linear infinite' }} />}
      {rgbMode === 'nucleo' && (
        <div style={{ position: 'absolute', inset: 0 }}>
          {[{ c: '#FF2D55', a: 0 }, { c: '#00FF88', a: 120 }, { c: '#38BDF8', a: 240 }].map(o => { const rad = (flow + o.a) * Math.PI / 180; return <div key={o.c} style={{ position: 'absolute', left: `${50 + 26 * Math.cos(rad)}%`, top: `${50 + 26 * Math.sin(rad)}%`, transform: 'translate(-50%,-50%)', width: 92, height: 92, borderRadius: '50%', background: `radial-gradient(circle, #fff 0%, ${o.c} 55%, transparent 75%)`, boxShadow: `0 0 42px ${o.c}`, opacity: 0.92, transition: 'left 1s linear, top 1s linear' }} />; })}
          <div style={{ position: 'absolute', left: '50%', top: '50%', transform: 'translate(-50%,-50%)', width: 128, height: 128, borderRadius: '50%', background: 'radial-gradient(circle, #ffffff 0%, #fff7e0 45%, rgba(255,255,255,.15) 72%, transparent 80%)', boxShadow: '0 0 70px #ffffff', display: 'grid', placeItems: 'center', textAlign: 'center' }}><div><div className="font-orbitron" style={{ color: '#111', fontSize: '.72rem' }}>R + G + B</div><div className="font-orbitron" style={{ color: '#111', fontSize: '1.05rem' }}>BRANCO</div><div style={{ color: '#333', fontSize: '.72rem', fontWeight: 700 }}>FUSÃO NO CENTRO</div></div></div>
        </div>
      )}
      {rgbMode === 'trio' && <div style={{ position: 'absolute', inset: 0, background: `radial-gradient(circle at ${30 + 25 * Math.cos(flow * Math.PI / 180)}% 45%, ${rgbToHex(trioColors[Math.floor(trioPhase) % 3].r, trioColors[Math.floor(trioPhase) % 3].g, trioColors[Math.floor(trioPhase) % 3].b)} 0%, transparent 55%), radial-gradient(circle at 72% 62%, ${rgbToHex(trioColors[(Math.floor(trioPhase) + 1) % 3].r, trioColors[(Math.floor(trioPhase) + 1) % 3].g, trioColors[(Math.floor(trioPhase) + 1) % 3].b)} 0%, transparent 55%)`, transition: 'background 1.2s ease' }} />}
      {/* FEIXES R / G / B — movem-se, encontram-se no centro e COLIDEM em loop */}
      {[{ c: '#FF2D55', a: 0, label: 'R' }, { c: '#00FF88', a: 120, label: 'G' }, { c: '#38BDF8', a: 240, label: 'B' }].map(o => { const rad = (flow + o.a) * Math.PI / 180; const dist = 38; return <div key={o.c} style={{ position: 'absolute', left: `${50 + dist * Math.cos(rad)}%`, top: `${50 + dist * Math.sin(rad)}%`, transform: 'translate(-50%,-50%)', zIndex: 6 }}><div style={{ width: 34, height: 34, borderRadius: '50%', background: `radial-gradient(circle,#fff 0%,${o.c} 55%,transparent 75%)`, boxShadow: `0 0 28px ${o.c}`, display: 'grid', placeItems: 'center', fontWeight: 900, color: '#02150b', fontSize: 12 }}>{o.label}</div><div style={{ position: 'absolute', left: '50%', top: '50%', width: 90, height: 4, background: `linear-gradient(90deg, transparent, ${o.c})`, transform: `translate(-100%,-50%) rotate(${(flow + o.a) * 1}deg)`, transformOrigin: 'right center', opacity: 0.7 }} /></div>; })}
      {speed >= 1 && <div aria-hidden="true" style={{ position: 'absolute', inset: 0, background: 'linear-gradient(90deg, transparent, rgba(255,255,255,.28) 45%, rgba(255,255,255,.45) 50%, rgba(255,255,255,.28) 55%, transparent)', mixBlendMode: 'screen', opacity: 0.5, pointerEvents: 'none' }} />}
      {collisionFlash > 0 && <div key={collisionFlash} className="explosion" style={{ left: '50%', top: '50%', width: 150, height: 150, background: `radial-gradient(circle,#fff 0%,${projectedHex} 30%,#FF2D55 52%,#00FF88 70%,transparent 78%)` }} />}
      {Array.from({ length: 14 }, (_, i) => { const left = (i * 37 + 11) % 96; const top = (i * 53 + 8) % 88; const colors = ['#FF2D55', '#00FF88', '#38BDF8', '#FFD166', '#A78BFA']; return <span key={i} style={{ position: 'absolute', left: `${left}%`, top: `${top}%`, width: 7 + (i % 4) * 3, height: 7 + (i % 4) * 3, borderRadius: '50%', background: colors[i % colors.length], boxShadow: `0 0 14px ${colors[i % colors.length]}`, opacity: 0.75, animation: `floatY ${4 + (i % 4)}s ease-in-out ${i * 0.35}s infinite` }} />; })}
      <div style={{ position: 'absolute', left: 14, top: 14, background: 'rgba(0,0,0,.62)', border: '1px solid rgba(255,255,255,.25)', borderRadius: 12, padding: '10px 13px', maxWidth: 'calc(100% - 28px)' }}>
        <div className="font-orbitron" style={{ fontSize: '.68rem', letterSpacing: '.12em', color: '#a7ffd2' }}>PROJEÇÃO AO VIVO · {modeLabel[rgbMode]}</div>
        <div className="font-orbitron" style={{ fontSize: 'clamp(1.5rem, 7vw, 2.4rem)', lineHeight: 1.05, overflowWrap: 'anywhere' }}>{projectedHex}</div>
        <div style={{ fontWeight: 700, overflowWrap: 'anywhere' }}>{projectedRgbText} · {projectedHslText}</div>
      </div>
      <div style={{ position: 'absolute', right: 14, bottom: 14, background: 'rgba(0,0,0,.62)', border: '1px solid rgba(255,255,255,.25)', borderRadius: 99, padding: '7px 12px', fontWeight: 800, fontSize: '.8rem' }}>FUSÕES {rgbFusions.toLocaleString('pt-BR')}</div>
      <div style={{ position: 'absolute', left: 14, bottom: 14, display: 'flex', gap: 8, alignItems: 'center', background: 'rgba(0,0,0,.62)', border: '1px solid rgba(255,255,255,.25)', borderRadius: 99, padding: '5px 8px' }}><span style={{ fontSize: '.72rem', fontWeight: 800 }}>ANTERIOR</span><span style={{ width: 22, height: 22, borderRadius: '50%', background: prevFusionColor, border: '1px solid #fff', display: 'inline-block' }} /><span style={{ fontWeight: 700, fontSize: '.82rem' }}>{prevFusionColor}</span><span style={{ color: '#a7ffd2', fontWeight: 800 }}>→</span><span style={{ width: 22, height: 22, borderRadius: '50%', background: projectedHex, border: '1px solid #fff', display: 'inline-block' }} /><span style={{ fontWeight: 700, fontSize: '.82rem' }}>ATUAL</span></div>
    </div>
  );

  const [tick, setTick] = useState(0);
  const [collisions, setCollisions] = useState(0);
  const [fusions, setFusions] = useState(0);
  const [core, setCore] = useState(100);
  const [focused, setFocused] = useState<number | null>(null);
  const [explosions, setExplosions] = useState<{ id: number; x: number; y: number }[]>([]);
  const [qlog, setQlog] = useState<string[]>([]);
  const lastCollision = useRef(0);
  const [sentinels, setSentinels] = useState<Record<number, SentinelCfg>>(() => Object.fromEntries(PERSONAS.map(p => [p.id, { endpoint: `ws://localhost:8765/ia${String(p.id).padStart(2, '0')}`, key: '', sent: 0, received: 0, lastMsg: 'Nenhuma mensagem ainda.', ping: '—', status: 'DESCONECTADO' as Status }])));
  const [bridge, setBridge] = useState<BridgeCfg>({ ws: 'ws://localhost:8765/colmeia', api: 'http://localhost:3000/api/colmeia', key: '' });
  const [bridgeStatus, setBridgeStatus] = useState<Status>('DESCONECTADO');
  const [bridgeMode, setBridgeMode] = useState<'REAL' | 'SIMULAÇÃO'>('SIMULAÇÃO');
  const [bridgeEvents, setBridgeEvents] = useState<any[]>([]);
  const [bridgeMsg, setBridgeMsg] = useState('Modo Simulação ativo. A ponte real tenta conectar quando você pede.');
  const [codeTab, setCodeTab] = useState<'node' | 'python'>('node');
  const [saveMsg, setSaveMsg] = useState('');
  const [recordId, setRecordId] = useState<string | null>(null);
  const sockets = useRef<Map<number, WebSocket>>(new Map());
  const bridgeSocket = useRef<WebSocket | null>(null);
  const pendingPing = useRef<Map<number, number>>(new Map());
  const saveTimer = useRef<any>(null);
  const [models, setModels] = useState([
    { id: 'core', name: 'CRYPY-CORE · Comandante', desc: 'Coordena a colmeia e decide a prioridade do enxame.', latency: '—', last: 'Aguardando primeiro teste.', color: '#00ff88' },
    { id: 'baby', name: 'DOLA / BABY I.A. · Hive Brain', desc: 'BABY I.A. / DOLA — Hive Brain — agora representada pelo Núcleo RGB.', latency: '—', last: 'Aguardando primeiro teste.', color: '#ffd166' },
    { id: 'lucy', name: 'LUCY ANTIVÍRUS · Defesa', desc: 'Firewall 95 · Scan 100 · Bloqueio ativo.', latency: '—', last: 'Aguardando primeiro teste.', color: '#38bdf8' },
    { id: 'nexus', name: 'NEXUS · Fusão', desc: 'Calcula energia, gamma e fusão do colisor.', latency: '—', last: 'Aguardando primeiro teste.', color: '#a78bfa' },
  ]);
  const [testingModel, setTestingModel] = useState<string | null>(null);

  useEffect(() => { const t = setInterval(() => setNow(new Date()), 1000); return () => clearInterval(t); }, []);
  useEffect(() => { const t = setInterval(() => setTick(v => v + 1), 60); return () => clearInterval(t); }, []);
  useEffect(() => {
    const msgs = ['Superposição: partícula em dois estados ao mesmo tempo.', 'Teletransporte curto: salto quântico registrado.', 'Consenso da colmeia atualizado.', 'Núcleo reforçado: contenção estável.', 'Fusão detectada no anel externo.'];
    const t = setInterval(() => { const stamp = fmtBRL(new Date()); setQlog(l => [`${stamp} · ${msgs[Math.floor(Math.random() * msgs.length)]}` , ...l].slice(0, 12)); }, 5000);
    return () => clearInterval(t);
  }, []);
  useEffect(() => {
    (async () => {
      try {
        const data = await apiCall('records.list', { collection: 'sinergia-quantum-config', limit: 1 });
        const rec = data?.records?.[0];
        if (rec) {
          setRecordId(rec.id); const v = rec.value || {};
          if (v.sentinels) setSentinels((prev: any) => ({ ...prev, ...v.sentinels }));
          if (v.bridge) setBridge((prev: any) => ({ ...prev, ...v.bridge }));
          setSaveMsg('Configuração salva carregada.');
        }
      } catch { setSaveMsg('Sincronização indisponível no preview — as configurações ficam nesta sessão.'); }
    })();
  }, []);
  const persist = (nextSent: any, nextBridge: any) => {
    setSaveMsg('Salvando…');
    if (saveTimer.current) clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(async () => {
      try {
        const value = { sentinels: nextSent, bridge: nextBridge, updatedAt: new Date().toISOString() };
        if (recordId) await apiCall('records.replace', { collection: 'sinergia-quantum-config', id: recordId, value });
        else { const created = await apiCall('records.create', { collection: 'sinergia-quantum-config', value, idempotency_key: 'sinergia-quantum-config-v1' }); if (created?.id) setRecordId(created.id); }
        setSaveMsg('Configuração salva com sucesso.');
      } catch (e: any) { setSaveMsg(e?.message?.includes('limit') ? 'Limite de registros atingido. Ajuste em sessão.' : 'Não foi possível salvar agora.'); }
    }, 700);
  };
  const updateSentinel = (id: number, patch: Partial<SentinelCfg>, save = true) => {
    setSentinels(prev => { const next = { ...prev, [id]: { ...prev[id], ...patch } }; if (save) persist(next, bridge); return next; });
  };
  const updateBridge = (patch: Partial<BridgeCfg>) => { setBridge(prev => { const next = { ...prev, ...patch }; persist(sentinels, next); return next; }); };
  const angles = useMemo(() => PERSONAS.map((_, i) => { const dir = i % 2 === 0 ? 1 : -1; const base = i * (360 / 13); return (base + dir * tick * (2 + speed * 6)) % 360; }), [tick, speed]);
  useEffect(() => {
    const nowMs = Date.now(); if (nowMs - lastCollision.current < 1800) return;
    for (let i = 0; i < angles.length; i++) for (let j = i + 1; j < angles.length; j++) {
      let d = Math.abs(angles[i] - angles[j]); d = Math.min(d, 360 - d);
      if (d < 5) {
        lastCollision.current = nowMs; setCollisions(c => c + 1); setFusions(f => f + 1);
        const mid = (angles[i] + angles[j]) / 2; const rad = (mid * Math.PI) / 180;
        const x = 50 + 38 * Math.cos(rad); const y = 50 + 38 * Math.sin(rad);
        const id = Date.now(); setExplosions(e => [...e.slice(-3), { id, x, y }]); setTimeout(() => setExplosions(e => e.filter(v => v.id !== id)), 950);
        setBridgeEvents(ev => [{ tipo: 'colisao', particulas: [PERSONAS[i].name, PERSONAS[j].name], velocidade: `${speed.toFixed(2)}c`, cor: projectedHex, hora: new Date().toISOString() }, ...ev].slice(0, 10));
        setQlog(l => [`${fmtBRL(new Date())} · Colisão ${PERSONAS[i].name} × ${PERSONAS[j].name} → fusão registrada na cor ${projectedHex}.` , ...l].slice(0, 12));
        return;
      }
    }
  }, [angles, speed]); // eslint-disable-line
  const gamma = 1 / Math.sqrt(Math.max(0.0001, 1 - speed * speed));
  const energy = (gamma * 12.4).toFixed(2);
  const connectedCount = Object.values(sentinels).filter(s => s.status === 'CONECTADO').length;
  const consensus = Math.min(99, 68 + connectedCount * 2 + Math.floor(collisions % 5));
  const series = useMemo(() => { const base = COINS[coin].price; let v = base; const pts: number[] = []; let seed = coin.length * 31 + 7 + chartTick * 13; const count = chartPeriod === '1H' ? 24 : chartPeriod === '7D' ? 56 : chartPeriod === '30D' ? 64 : 48; const vol = chartPeriod === '1H' ? 0.002 : chartPeriod === '7D' ? 0.006 : chartPeriod === '30D' ? 0.009 : 0.004; for (let i = 0; i < count; i++) { seed = (seed * 9301 + 49297) % 233280; const r = seed / 233280 - 0.48; v = v * (1 + r * vol); pts.push(v); } return pts; }, [coin, chartPeriod, chartTick]);
  const visible = useMemo(() => series.slice(-Math.ceil(series.length / zoom)), [series, zoom]);
  const min = Math.min(...visible); const max = Math.max(...visible);
  const points = visible.map((v, i) => `${(i / Math.max(1, visible.length - 1)) * 600},${200 - ((v - min) / Math.max(0.00001, max - min)) * 170 - 12}`).join(' ');
  const orderBook = useMemo(() => { const p = COINS[coin].price; return { bids: Array.from({ length: 5 }, (_, i) => ({ price: p * (1 - (i + 1) * 0.0004), qty: (1.2 + i * 0.7).toFixed(2) })), asks: Array.from({ length: 5 }, (_, i) => ({ price: p * (1 + (i + 1) * 0.0004), qty: (1.1 + i * 0.6).toFixed(2) })) }; }, [coin]);
  const fmtPrice = (v: number) => v < 10 ? v.toFixed(4) : v.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const connectOne = (id: number) => {
    const cfg = sentinels[id]; if (!cfg) return;
    updateSentinel(id, { status: 'CONECTANDO', lastMsg: `Tentando ${cfg.endpoint}…` }, false);
    try {
      const ws = new WebSocket(cfg.endpoint); sockets.current.set(id, ws);
      ws.onopen = () => { updateSentinel(id, { status: 'CONECTADO', lastMsg: 'Ponte aberta. Aguardando mensagens.', sent: sentinels[id].sent + 1 }, false); try { ws.send(JSON.stringify({ type: 'hello', de: 'RGB-QUANTUM', para: `ia${String(id).padStart(2, '0')}` })); } catch {} };
      ws.onmessage = (ev) => { const text = String(ev.data || ''); let ping = sentinels[id].ping; try { const j = JSON.parse(text); if (j?.type === 'pong' && j?.ts) ping = `${Date.now() - j.ts} ms`; } catch {} updateSentinel(id, { received: sentinels[id].received + 1, lastMsg: text.slice(0, 140) || '(mensagem vazia)', ping }, false); };
      ws.onerror = () => { updateSentinel(id, { status: 'FALHOU', lastMsg: 'Falha ao conectar. Confira se o servidor local está ligado.' }, false); };
      ws.onclose = () => { if (sockets.current.get(id) === ws) sockets.current.delete(id); setSentinels(prev => ({ ...prev, [id]: { ...prev[id], status: prev[id].status === 'CONECTADO' ? 'DESCONECTADO' : prev[id].status } })); };
      setTimeout(() => { if (ws.readyState === WebSocket.CONNECTING) { try { ws.close(); } catch {} updateSentinel(id, { status: 'FALHOU', lastMsg: 'Tempo esgotado. Servidor local não respondeu.' }, false); } }, 6000);
    } catch { updateSentinel(id, { status: 'FALHOU', lastMsg: 'Endpoint inválido.' }, false); }
  };
  const disconnectOne = (id: number) => { const ws = sockets.current.get(id); if (ws) { try { ws.close(); } catch {} sockets.current.delete(id); } updateSentinel(id, { status: 'DESCONECTADO', lastMsg: 'Ponte desconectada. O colisor continua ligado.' }, false); };
  const testOne = (id: number) => {
    const ws = sockets.current.get(id);
    if (!ws || ws.readyState !== WebSocket.OPEN) { updateSentinel(id, { lastMsg: 'Teste exige ponte CONECTADA. Clique em CONECTAR primeiro.', ping: '—' }, false); return; }
    const ts = Date.now(); pendingPing.current.set(id, ts);
    try { ws.send(JSON.stringify({ type: 'ping', ts })); updateSentinel(id, { sent: sentinels[id].sent + 1, lastMsg: 'Ping enviado. Aguardando pong…' }, false); } catch { updateSentinel(id, { lastMsg: 'Não foi possível enviar o ping.' }, false); }
    setTimeout(() => { const started = pendingPing.current.get(id); if (started === ts) { updateSentinel(id, { ping: 'sem pong', lastMsg: 'Ponte aberta, mas o servidor não devolveu pong em 2s.' }, false); pendingPing.current.delete(id); } }, 2000);
  };
  const connectBridge = () => {
    setBridgeStatus('CONECTANDO'); setBridgeMsg(`Tentando ${bridge.ws}…`);
    try {
      const ws = new WebSocket(bridge.ws); bridgeSocket.current = ws;
      ws.onopen = () => { setBridgeStatus('CONECTADO'); setBridgeMode('REAL'); setBridgeMsg('Ponte REAL conectada. Eventos do colisor fluem em tempo real.'); try { ws.send(JSON.stringify({ type: 'hello', de: 'RGB-QUANTUM', rota: '/colmeia' })); } catch {} };
      ws.onmessage = (ev) => { const text = String(ev.data || ''); setBridgeEvents(e => [{ tipo: 'ponte', mensagem: text.slice(0, 160), hora: new Date().toISOString() }, ...e].slice(0, 10)); };
      ws.onerror = () => { setBridgeStatus('FALHOU'); setBridgeMode('SIMULAÇÃO'); setBridgeMsg('Servidor local não respondeu. Retorno automático para o Modo Simulação.'); };
      ws.onclose = () => { if (bridgeSocket.current === ws) { bridgeSocket.current = null; setBridgeStatus('DESCONECTADO'); setBridgeMode('SIMULAÇÃO'); } };
      setTimeout(() => { if (ws.readyState === WebSocket.CONNECTING) { try { ws.close(); } catch {} setBridgeStatus('FALHOU'); setBridgeMode('SIMULAÇÃO'); setBridgeMsg('Tempo esgotado. Mantido em Modo Simulação.'); } }, 6000);
    } catch { setBridgeStatus('FALHOU'); setBridgeMode('SIMULAÇÃO'); setBridgeMsg('Endpoint inválido. Mantido em Modo Simulação.'); }
  };
  const testBridge = async () => {
    setBridgeMsg('Testando ponte…'); const start = performance.now();
    try { const ctrl = new AbortController(); const t = setTimeout(() => ctrl.abort(), 2500); await fetch(bridge.api, { signal: ctrl.signal }).catch(() => { throw new Error('API local sem resposta'); }); clearTimeout(t); setBridgeMsg(`API respondeu em ${Math.round(performance.now() - start)} ms (medido de verdade).`); }
    catch { setBridgeMsg(`API local sem resposta em ${Math.round(performance.now() - start)} ms — Modo Simulação mantido. Ligue o servidor local para modo REAL.`); setBridgeMode('SIMULAÇÃO'); }
  };
  const syncNow = () => {
    setBridgeEvents(e => [{ tipo: 'sync', colisoes: collisions, fusoes: fusions, conectadas: connectedCount, cor: projectedHex, hora: new Date().toISOString() }, ...e].slice(0, 10));
    setBridgeMsg(`Sincronização registrada às ${fmtBRL(now)} · ${collisions} colisões · ${fusions} fusões · ${connectedCount}/13 pontes · cor ${projectedHex}.`);
    if (bridgeSocket.current?.readyState === WebSocket.OPEN) { try { bridgeSocket.current.send(JSON.stringify({ type: 'sync', colisoes: collisions, fusoes: fusions })); } catch {} }
  };
  const testModel = async (id: string) => {
    setTestingModel(id); const start = performance.now();
    await new Promise(r => setTimeout(r, 90 + Math.random() * 180));
    const ms = Math.round(performance.now() - start); const stamp = `${fmtDate(now)} · ${fmtBRL(now)}`;
    setModels(m => m.map(x => x.id === id ? { ...x, latency: `${ms} ms`, last: id === 'nexus' ? `Decisão em ${stamp}: gamma ${gamma.toFixed(3)} · energia ${energy} TeV na cor ${projectedHex}.` : id === 'lucy' ? `Decisão em ${stamp}: varredura concluída, nenhuma ameaça encontrada.` : id === 'baby' ? `Decisão em ${stamp}: tarefas redistribuídas entre 13 agentes.` : `Decisão em ${stamp}: prioridade do enxame confirmada.` } : x));
    setQlog(l => [`${fmtBRL(new Date())} · Teste ${id.toUpperCase()} concluído em ${ms} ms.` , ...l].slice(0, 12));
    setTestingModel(null);
  };
  const selectedCore = BABY_CORES.find(c => c.id === coreSelected) || null;
  const visibleUniverse = universeFamily === 'TODAS' ? UNIVERSE_COLORS : UNIVERSE_COLORS.filter(c => c.family === universeFamily);

  return (
    <div data-safe-area-inset-root style={shellStyle}>
      <header data-safe-area-sticky-top style={{ position: 'sticky', top: 'var(--safe-area-inset-top)', zIndex: 50, background: 'rgba(0,0,0,.94)', backdropFilter: 'blur(10px)', borderBottom: `1px solid ${projectedHex}66` }}>
        <div style={{ maxWidth: 1240, margin: '0 auto', padding: '12px 14px 10px' }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'center', justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', gap: 11, alignItems: 'center', minWidth: 0 }}>
              <div style={{ width: 44, height: 44, borderRadius: 13, background: projectedHex, display: 'grid', placeItems: 'center', color: '#02150b', boxShadow: `0 0 22px ${projectedHex}`, transition: 'background 1.2s ease' }}><Atom size={26} /></div>
              <div style={{ minWidth: 0 }}>
                <h1 className="font-orbitron" style={{ margin: 0, fontSize: 'clamp(1.15rem, 4.5vw, 1.75rem)', lineHeight: 1, letterSpacing: '.06em', overflowWrap: 'anywhere' }}>RGB-<span style={{ color: projectedHex }}>QUANTUM</span></h1>
                <p style={{ margin: '4px 0 0', color: '#9fb3c8', fontWeight: 600 }}>SINERGIA QUANTUM · UMA FUSÃO SÓ · COR ATUAL {projectedHex} · FUSÕES {rgbFusions.toLocaleString('pt-BR')}</p>
              </div>
            </div>
            <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
              <span className="badge" style={{ background: `${projectedHex}22`, border: `1px solid ${projectedHex}`, color: '#fff' }}><span className="dot-live" /> SEMPRE ATIVO</span>
              <span className="badge" style={{ border: '1px solid rgba(255,255,255,.2)', color: '#fff' }}><Clock size={13} /> Brasília {fmtBRL(now)}</span>
            </div>
          </div>
          <nav aria-label="Menu fixo — pular para cada parte" className="scroll-x" style={{ display: 'flex', gap: 8, marginTop: 12, paddingBottom: 2 }}>
            {NAV.map(n => <a key={n.id} href={`#${n.id}`} className="tab-btn" style={{ textDecoration: 'none' }}>{n.label}</a>)}
          </nav>
        </div>
      </header>

      <main style={{ maxWidth: 1240, margin: '0 auto', padding: '18px 14px 40px', fontSize: `${Math.round(16 * fontScale)}px`, fontFamily: fontFamilyValue, transform: gpuOn && !perfMode ? 'translateZ(0)' : 'none', willChange: gpuOn && !perfMode ? 'transform' : 'auto' }}>
        {saveMsg && <div className="neon-card" style={{ padding: '10px 13px', marginBottom: 14, display: 'flex', gap: 8, alignItems: 'center' }}><Bell size={16} color={projectedHex} /><span style={{ overflowWrap: 'anywhere' }}>{saveMsg}</span></div>}

        {/* 0 · PAINEL GLOBAL DA COLMEIA — CONTROLE TOTAL */}
        <section id="painel-global" aria-label="Painel Global da Colmeia — Controle Total" style={{ marginBottom: 26 }}>
          <div className="neon-card" style={{ padding: 'clamp(14px,3vw,22px)', borderColor: `${projectedHex}99`, boxShadow: neonShadows && !perfMode ? `0 0 34px ${projectedHex}44` : 'none' }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, justifyContent: 'space-between', alignItems: 'center' }}>
              <div><span className="badge" style={{ background: projectedHex, color: '#02150b', fontWeight: 800 }}><Settings2 size={13} /> PAINEL-MESTRE · FIXO NO TOPO · SEMPRE VISÍVEL</span><h2 className="font-orbitron" style={{ margin: '10px 0 4px', fontSize: 'clamp(1.3rem,5vw,2rem)', lineHeight: 1.05, overflowWrap: 'anywhere' }}>PAINEL GLOBAL DA <span style={{ color: projectedHex }}>COLMEIA</span> — CONTROLE TOTAL</h2><p className="muted" style={{ margin: 0, fontWeight: 600 }}>Modifique cores, textos, gráficos, notícias, visual e componentes. Tudo muda na hora. Conversor, Colisor e Loop continuam sempre ativos.</p></div>
              <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}><span style={{ width: 36, height: 36, borderRadius: '50%', background: projectedHex, border: '2px solid #fff', boxShadow: neonShadows && !perfMode ? `0 0 18px ${projectedHex}` : 'none' }} /><strong style={{ overflowWrap: 'anywhere' }}>{projectedHex}</strong><span className="badge" style={{ background: '#00ff88', color: '#02150b', fontWeight: 800 }}>CONVERSOR SEMPRE ATIVO · COLISOR SEMPRE ATIVO · LOOP INFINITO</span></div>
            </div>
            {panelMsg && <p style={{ margin: '12px 0 0', fontWeight: 700, overflowWrap: 'anywhere', background: '#02040a', borderRadius: 10, padding: '9px 11px' }}>{panelMsg}</p>}

            <div style={{ marginTop: 18 }}><h3 className="font-orbitron" style={{ margin: '0 0 8px', display: 'flex', gap: 8, alignItems: 'center' }}><Palette size={17} /> 1 · MODIFICAR CORES — APLICA NA HORA EM TUDO</h3>
              <div className="grid gap-3 md:grid-cols-2">
                <div>{(['r', 'g', 'b'] as const).map(k => (<div key={k} style={{ marginTop: 8 }}><div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 800 }}><span style={{ color: k === 'r' ? '#FF2D55' : k === 'g' ? '#00FF88' : '#38BDF8' }}>{k.toUpperCase()}</span><span>{rgb[k]}</span></div><input type="range" min="0" max="255" step="1" value={rgb[k]} onChange={e => setRgb(prev => ({ ...prev, [k]: Number(e.target.value) }))} aria-label={`Painel Global canal ${k.toUpperCase()}`} /></div>))}
                  <div className="grid gap-2 sm:grid-cols-2" style={{ marginTop: 10 }}><div><label className="label">COLAR QUALQUER COR HEX</label><input className="input" value={hexInput} onChange={e => { const v = e.target.value; setHexInput(v); const parsed = hexToRgb(v); if (parsed) setRgb(parsed); }} placeholder="#FF2D55" aria-label="Colar cor Hex no Painel Global" /></div><div><label className="label">PICKER</label><input className="input" type="color" value={baseHex} onChange={e => { const parsed = hexToRgb(e.target.value); if (parsed) setRgb(parsed); }} aria-label="Seletor de cor do Painel Global" style={{ height: 42, padding: 4, cursor: 'pointer' }} /></div></div>
                  <div style={{ marginTop: 10 }}><div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 800 }}><span>BRILHO</span><span>{Math.round(brightness * 100)}%</span></div><input type="range" min="0.35" max="1.35" step="0.01" value={brightness} onChange={e => setBrightness(Number(e.target.value))} aria-label="Brilho do Painel Global" /></div>
                  <div style={{ marginTop: 8 }}><div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 800 }}><span>VELOCIDADE DA FUSÃO / LOOP</span><span>{fusionSpeed.toFixed(1)}x</span></div><input type="range" min="0.2" max="1.8" step="0.1" value={fusionSpeed} onChange={e => setFusionSpeed(Number(e.target.value))} aria-label="Velocidade da fusão no Painel Global" /></div>
                </div>
                <div><div className="label">PRESETS — TOQUE PARA APLICAR EM TUDO</div><div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 8 }}>{PANEL_PRESETS.map(p => <button key={p.name} className="btn btn-ghost" onClick={() => { setRgb(p.rgb); setRgbMode('fusao'); setPanelMsg(`${p.name} aplicada em fundo, títulos, cards, botões, anel do colisor, núcleo, gráficos e badges.`); }}>{p.name}</button>)}</div>
                  <div className="label" style={{ marginTop: 12 }}>PALETAS DO UNIVERSO — RÁPIDO</div><div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 8 }}>{UNIVERSE_COLORS.slice(0, 12).map(c => <button key={c.name} onClick={() => applyUniverseColor(c.hex, c.name)} aria-label={`Aplicar ${c.name} ${c.hex}`} title={`${c.name} ${c.hex}`} style={{ width: 34, height: 34, borderRadius: 10, background: c.hex, border: '2px solid #fff', cursor: 'pointer' }} />)}</div>
                  <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 14 }}><button className="btn btn-neon" onClick={() => { setRgb({ r: 0, g: 255, b: 136 }); setPanelMsg('Cores restauradas para o padrão VERDE COLMEIA.'); }}>RESTAURAR CORES PADRÃO</button><button className="btn btn-ghost" onClick={savePanel} disabled={savingPanel}>{savingPanel ? 'SALVANDO…' : 'SALVAR TUDO'}</button></div>
                </div>
              </div>
            </div>

            <div style={{ marginTop: 20, borderTop: '1px solid rgba(255,255,255,.12)', paddingTop: 16 }}><h3 className="font-orbitron" style={{ margin: '0 0 8px', display: 'flex', gap: 8, alignItems: 'center' }}><Type size={17} /> 2 · MODIFICAR TEXTOS — DIGITOU, MUDOU NA HORA</h3>
              <div className="grid gap-2 sm:grid-cols-2"><div><label className="label">TÍTULO PRINCIPAL</label><input className="input" value={texts.titulo} onChange={e => setTexts(p => ({ ...p, titulo: e.target.value }))} aria-label="Título principal" /></div><div><label className="label">SUBTÍTULO</label><input className="input" value={texts.subtitulo} onChange={e => setTexts(p => ({ ...p, subtitulo: e.target.value }))} aria-label="Subtítulo" /></div><div><label className="label">NOME DO PORTAL</label><input className="input" value={texts.nomePortal} onChange={e => setTexts(p => ({ ...p, nomePortal: e.target.value }))} aria-label="Nome do Portal" /></div><div><label className="label">TEXTO DO HERO</label><input className="input" value={texts.textoHero} onChange={e => setTexts(p => ({ ...p, textoHero: e.target.value }))} aria-label="Texto do Hero" /></div><div style={{ gridColumn: '1 / -1' }}><label className="label">AVISO DE CRIPTO</label><input className="input" value={texts.aviso} onChange={e => setTexts(p => ({ ...p, aviso: e.target.value }))} aria-label="Aviso de cripto" /></div></div>
              <div className="label" style={{ marginTop: 12 }}>NOME DE CADA UMA DAS 12 SUBPASTAS</div><div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3" style={{ marginTop: 6 }}>{texts.pastas.map((nome, i) => <div key={i}><label className="label">SUBPASTA {String(i + 1).padStart(2, '0')}</label><input className="input" value={nome} onChange={e => setTexts(p => ({ ...p, pastas: p.pastas.map((v, j) => j === i ? e.target.value : v) }))} aria-label={`Nome da subpasta ${i + 1}`} /></div>)}</div>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 12, alignItems: 'center' }}><span className="label">TAMANHO DA FONTE</span>{(['Pequena', 'Normal', 'Grande', 'Gigante'] as const).map(s => <button key={s} className="btn btn-ghost" style={{ borderColor: fontSizeChoice === s ? projectedHex : undefined, background: fontSizeChoice === s ? `${projectedHex}22` : undefined }} onClick={() => setFontSizeChoice(s)}>{s.toUpperCase()}</button>)}<span className="label">FONTE</span>{(['Orbitron', 'Rajdhani', 'System'] as const).map(f => <button key={f} className="btn btn-ghost" style={{ borderColor: fontChoice === f ? projectedHex : undefined, background: fontChoice === f ? `${projectedHex}22` : undefined }} onClick={() => setFontChoice(f)}>{f.toUpperCase()}</button>)}</div>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 10 }}><button className="btn btn-neon" onClick={savePanel} disabled={savingPanel}>SALVAR TEXTOS</button><button className="btn btn-ghost" onClick={restorePanelDefaults}>RESTAURAR TEXTOS</button></div>
              <p className="small muted" style={{ margin: '8px 0 0' }}>SALVAR TEXTOS guarda no registro do painel (records) — não é só nesta aba. Ao recarregar, o painel volta com o que foi salvo.</p>
            </div>

            <div style={{ marginTop: 20, borderTop: '1px solid rgba(255,255,255,.12)', paddingTop: 16 }}><h3 className="font-orbitron" style={{ margin: '0 0 8px', display: 'flex', gap: 8, alignItems: 'center' }}><SlidersHorizontal size={17} /> 3 · MODIFICAR GRÁFICOS</h3>
              <div className="grid gap-3 md:grid-cols-2">
                <div><div className="label">GRÁFICO DO PORTAL — TIPO</div><div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 6 }}>{(['Candles', 'Linha', 'Barras'] as const).map(t => <button key={t} className="btn btn-ghost" style={{ borderColor: chartType === t ? projectedHex : undefined, background: chartType === t ? `${projectedHex}22` : undefined }} onClick={() => setChartType(t)}>{t.toUpperCase()}</button>)}</div>
                  <div className="label" style={{ marginTop: 12 }}>MOEDA / TOKEN</div><div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 6 }}>{(['BTC', 'ETH', 'USDT', 'BNB', 'ICP', 'SHIBA', 'CRYPYCOIN'] as const).map(k => <button key={k} className="btn btn-ghost" style={{ borderColor: coin === k ? projectedHex : undefined, background: coin === k ? `${projectedHex}22` : undefined }} onClick={() => setCoin(k)}>{k}</button>)}</div>
                  <div className="label" style={{ marginTop: 12 }}>PERÍODO</div><div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 6 }}>{(['1H', '24H', '7D', '30D'] as const).map(p => <button key={p} className="btn btn-ghost" style={{ borderColor: chartPeriod === p ? projectedHex : undefined, background: chartPeriod === p ? `${projectedHex}22` : undefined }} onClick={() => setChartPeriod(p)}>{p}</button>)}</div>
                  <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 12 }}><button className="btn btn-ghost" onClick={() => setShowOrderBook(v => !v)}>LIVRO DE ORDENS: {showOrderBook ? 'MOSTRANDO ✓' : 'OCULTO'}</button><button className="btn btn-ghost" onClick={() => setShowSupport(v => !v)}>LINHAS DE SUPORTE: {showSupport ? 'MOSTRANDO ✓' : 'OCULTAS'}</button></div>
                  <div style={{ marginTop: 10 }}><div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 800 }}><span>VELOCIDADE DE ATUALIZAÇÃO DO GRÁFICO</span><span>{updateSpeed}s</span></div><input type="range" min="2" max="30" step="1" value={updateSpeed} onChange={e => setUpdateSpeed(Number(e.target.value))} aria-label="Velocidade de atualização do gráfico" /></div>
                </div>
                <div><div className="label">COLISOR — VELOCIDADE</div><div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 800 }}><span>{speed.toFixed(2)}c {speed >= 1 ? '· VELOCIDADE DA LUZ' : ''}</span></div><input type="range" min="0.10" max="1" step="0.01" value={speed} onChange={e => setSpeed(Number(e.target.value))} aria-label="Velocidade do colisor no Painel Global" />
                  <div style={{ marginTop: 10 }}><div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 800 }}><span>PARTÍCULAS VISÍVEIS</span><span>{particleCount} / 13</span></div><input type="range" min="3" max="13" step="1" value={particleCount} onChange={e => setParticleCount(Number(e.target.value))} aria-label="Número de partículas visíveis" /></div>
                  <div style={{ marginTop: 10 }}><div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 800 }}><span>TAMANHO DO NÚCLEO</span><span>{coreSize}px</span></div><input type="range" min="80" max="160" step="2" value={coreSize} onChange={e => setCoreSize(Number(e.target.value))} aria-label="Tamanho do núcleo" /></div>
                  <div className="label" style={{ marginTop: 12 }}>CONVERSOR — MODO</div><div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 6 }}>{(['RGB', 'HSL', 'CMYK'] as const).map(m => <button key={m} className="btn btn-ghost" style={{ borderColor: converterMode === m ? projectedHex : undefined, background: converterMode === m ? `${projectedHex}22` : undefined }} onClick={() => setConverterMode(m)}>MODO {m}</button>)}</div><p className="small muted" style={{ margin: '8px 0 0' }}>Modo atual do conversor: <strong style={{ color: '#fff' }}>{converterMode}</strong> · O conversor continua sempre ativo — este controle só muda o formato em destaque.</p>
                </div>
              </div>
            </div>

            <div style={{ marginTop: 20, borderTop: '1px solid rgba(255,255,255,.12)', paddingTop: 16 }}><h3 className="font-orbitron" style={{ margin: '0 0 8px', display: 'flex', gap: 8, alignItems: 'center' }}><Newspaper size={17} /> 4 · NOTÍCIAS — PESQUISA NO GOOGLE</h3>
              <p className="small muted" style={{ margin: '0 0 10px' }}>A pesquisa usa o Google Notícias via link de busca — não é uma API interna do Google. O link abre em nova aba.</p>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}><input className="input" value={panelSearch} onChange={e => setPanelSearch(e.target.value)} placeholder="Digite qualquer termo, ex.: Bitcoin, CRYPY, Sinergia Quantum" aria-label="Pesquisar notícias no Google" style={{ flex: 1, minWidth: 200 }} /><a href={googleNewsUrl(panelSearch.trim() || 'criptomoeda')} target="_blank" rel="noopener" className="btn btn-neon" style={{ textDecoration: 'none' }}><Search size={14} /> PESQUISAR NO GOOGLE</a></div>
              <div className="label" style={{ marginTop: 12 }}>BOTÕES RÁPIDOS — UM POR TOKEN</div><div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 8 }}>{NEWS_TOKENS.map(t => <a key={t} href={googleNewsUrl(t)} target="_blank" rel="noopener" className="btn btn-ghost" style={{ textDecoration: 'none' }}>{t} ↗</a>)}</div>
              <div style={{ marginTop: 12 }}><div className="label">LISTA CLICÁVEL — CADA ITEM ABRE O GOOGLE NOTÍCIAS DAQUELE TOKEN</div>{NEWS_TOKENS.map(t => <a key={t} href={googleNewsUrl(t)} target="_blank" rel="noopener" style={{ display: 'flex', justifyContent: 'space-between', padding: '9px 6px', borderBottom: '1px solid rgba(255,255,255,.08)', color: '#fff', textDecoration: 'none', fontWeight: 700 }}><span>{t} · Notícias</span><span style={{ color: '#38bdf8' }}>Google Notícias ↗</span></a>)}</div>
            </div>

            <div style={{ marginTop: 20, borderTop: '1px solid rgba(255,255,255,.12)', paddingTop: 16 }}><h3 className="font-orbitron" style={{ margin: '0 0 8px', display: 'flex', gap: 8, alignItems: 'center' }}><Cpu size={17} /> 5 · TECNOLOGIA VISUAL / ACELERAÇÃO</h3>
              <p className="small muted" style={{ margin: '0 0 10px' }}>É aceleração visual do navegador (CSS/Canvas), não é instalação do SDK da NVIDIA nem driver real. Nenhum driver é instalado por esta página.</p>
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                <button className="btn btn-ghost" onClick={() => setGpuOn(v => !v)}>ACELERAÇÃO GPU: {gpuOn ? 'LIGADA ✓' : 'DESLIGADA'}</button>
                <button className="btn btn-ghost" onClick={() => setHdParticles(v => !v)}>PARTÍCULAS HD: {hdParticles ? 'LIGADAS ✓' : 'DESLIGADAS'}</button>
                <button className="btn btn-ghost" onClick={() => setNeonShadows(v => !v)}>SOMBRAS NEON: {neonShadows ? 'LIGADAS ✓' : 'DESLIGADAS'}</button>
                <button className="btn btn-ghost" onClick={() => setSmoothAnim(v => !v)}>ANIMAÇÃO SUAVE: {smoothAnim ? 'LIGADA ✓' : 'DESLIGADA'}</button>
                <button className="btn btn-ghost" onClick={() => setPerfMode(v => !v)}>MODO PERFORMANCE: {perfMode ? 'LIGADO ✓ — EFEITOS PESADOS DESLIGADOS' : 'DESLIGADO'}</button>
              </div>
              <p className="small muted" style={{ margin: '8px 0 0' }}>GPU ligada = transformações aceleradas por hardware via CSS (translateZ). Performance ligado = sombras e partículas pesadas desligadas para rodar mais leve. Animação suave ligada = transições lentas e confortáveis, sem piscar rápido.</p>
            </div>

            <div style={{ marginTop: 20, borderTop: '1px solid rgba(255,255,255,.12)', paddingTop: 16 }}><h3 className="font-orbitron" style={{ margin: '0 0 8px', display: 'flex', gap: 8, alignItems: 'center' }}><Layers size={17} /> 6 · PLUGINS / COMPONENTES — LIGA / DESLIGA</h3>
              <p className="small muted" style={{ margin: '0 0 10px' }}>Desligar esconde o componente da página; ligar mostra de novo. Nenhum toggle desliga o Conversor de Cores, o Colisor ou o Loop — esses ficam sempre ativos e travados em LIGADO.</p>
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                <button className="btn btn-ghost" onClick={() => setVis(p => ({ ...p, grafico: !p.grafico }))}>GRÁFICO: {vis.grafico ? 'LIGADO ✓' : 'DESLIGADO'}</button>
                <button className="btn btn-ghost" onClick={() => setVis(p => ({ ...p, livro: !p.livro }))}>LIVRO DE ORDENS: {vis.livro ? 'LIGADO ✓' : 'DESLIGADO'}</button>
                <button className="btn btn-ghost" disabled style={{ opacity: 1, cursor: 'not-allowed', borderColor: '#00ff88' }}>CONVERSOR RGB: LIGADO ✓ · TRAVADO — SEMPRE ATIVO</button>
                <button className="btn btn-ghost" disabled style={{ opacity: 1, cursor: 'not-allowed', borderColor: '#00ff88' }}>COLISOR: LIGADO ✓ · TRAVADO — SEMPRE ATIVO</button>
                <button className="btn btn-ghost" onClick={() => setVis(p => ({ ...p, comeia: !p.comeia }))}>COMEIA: {vis.comeia ? 'LIGADA ✓' : 'DESLIGADA'}</button>
                <button className="btn btn-ghost" onClick={() => setVis(p => ({ ...p, conectores: !p.conectores }))}>13 CONECTORES: {vis.conectores ? 'LIGADOS ✓' : 'DESLIGADOS'}</button>
                <button className="btn btn-ghost" onClick={() => setVis(p => ({ ...p, ponte: !p.ponte }))}>PONTE: {vis.ponte ? 'LIGADA ✓' : 'DESLIGADA'}</button>
                <button className="btn btn-ghost" onClick={() => setVis(p => ({ ...p, noticias: !p.noticias }))}>NOTÍCIAS: {vis.noticias ? 'LIGADAS ✓' : 'DESLIGADAS'}</button>
                <button className="btn btn-ghost" onClick={() => setVis(p => ({ ...p, paletas: !p.paletas }))}>PALETAS DO UNIVERSO: {vis.paletas ? 'LIGADAS ✓' : 'DESLIGADAS'}</button>
              </div>
            </div>

            <div style={{ marginTop: 20, borderTop: '1px solid rgba(255,255,255,.12)', paddingTop: 16 }}><h3 className="font-orbitron" style={{ margin: '0 0 8px', display: 'flex', gap: 8, alignItems: 'center' }}><FileJson size={17} /> 7 · BINÁRIOS / EXPORTAR — ARQUIVOS DE CONFIGURAÇÃO</h3>
              <p className="small muted" style={{ margin: '0 0 10px' }}>São arquivos de configuração do painel (JSON), não executáveis binários reais. Nenhum programa é instalado.</p>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}><button className="btn btn-neon" onClick={exportPanel}><Download size={14} /> EXPORTAR CONFIGURAÇÃO (JSON)</button><button className="btn btn-blue" onClick={copyPanelConfig}><Copy size={14} /> COPIAR CONFIGURAÇÃO</button><button className="btn btn-ghost" onClick={savePanel} disabled={savingPanel}>SALVAR NO PAINEL</button></div>
              <label className="label" style={{ display: 'block', marginTop: 12 }}>IMPORTAR CONFIGURAÇÃO — COLE O JSON EXPORTADO AQUI</label><textarea className="input" value={importJson} onChange={e => setImportJson(e.target.value)} placeholder='Cole aqui o JSON gerado por EXPORTAR CONFIGURAÇÃO…' rows={4} aria-label="Colar JSON para importar configuração" style={{ resize: 'vertical' }} />
              <button className="btn btn-purple" style={{ marginTop: 8 }} onClick={applyImportJson}>APLICAR JSON COLADO</button>
            </div>
          </div>
        </section>

        {/* 1 · HERO */}
        <section id="hero" aria-label="Hero RGB-QUANTUM — Núcleo RGB Final Selada">
          <div className="neon-card" style={{ overflow: 'hidden', display: 'grid', gridTemplateColumns: '1.05fr .95fr', borderColor: `${projectedHex}88` }}>
            <div style={{ position: 'relative', minHeight: 320 }}>
              <NucleusConvergence alt="Núcleo RGB — Final Selada: selo circular com circuito azul em cima, verde à esquerda e vermelho à direita, 3 orbes no centro em fusão arco-íris" active style={{ width: '100%', height: '100%', minHeight: 320 }} />
              <div style={{ position: 'absolute', left: 12, top: 12, right: 12, display: 'flex', gap: 8, flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center' }}>
                <span className="badge" style={{ background: 'rgba(0,0,0,.72)', border: '1px solid rgba(255,255,255,.35)', color: '#fff', fontWeight: 800 }}><span style={{ width: 10, height: 10, borderRadius: '50%', background: '#FF2D55', display: 'inline-block' }} /><span style={{ width: 10, height: 10, borderRadius: '50%', background: '#00FF88', display: 'inline-block' }} /><span style={{ width: 10, height: 10, borderRadius: '50%', background: '#38BDF8', display: 'inline-block' }} /> CONVERGÊNCIA RGB ATIVA · R + G + B → 1 NÚCLEO</span>
                <span className="badge" style={{ background: '#00ff88', color: '#02150b', fontWeight: 800 }}>CONVERGÊNCIA SEMPRE ATIVA</span>
              </div>
              <div style={{ position: 'absolute', left: 12, bottom: 12, right: 12, background: 'rgba(0,0,0,.72)', border: `1px solid ${projectedHex}66`, borderRadius: 12, padding: '10px 12px', display: 'flex', gap: 10, alignItems: 'center' }}>
                <Avatar src={nucleusImg} name="Núcleo RGB" color="#ffd166" size={46} ring />
                <div style={{ minWidth: 0 }}><strong style={{ overflowWrap: 'anywhere' }}>NÚCLEO RGB · FINAL SELADA</strong><div className="small muted">Selo circular · 3 orbes no centro · Fusão colorida arco-íris · A colmeia completa.</div></div>
              </div>
            </div>
            <div style={{ padding: 'clamp(18px,4vw,30px)' }}>
              <span className="badge" style={{ background: projectedHex, color: '#02150b', fontWeight: 800 }}>FOTO PRINCIPAL · NÚCLEO RGB — FINAL SELADA</span>
              <h2 className="font-orbitron" style={{ fontSize: 'clamp(1.7rem,6vw,2.8rem)', lineHeight: 1.02, margin: '14px 0 10px', overflowWrap: 'anywhere' }}>{texts.titulo}</h2>
              <p style={{ fontSize: '1.08rem', fontWeight: 700, lineHeight: 1.35, margin: 0, overflowWrap: 'anywhere' }}>{texts.subtitulo}</p>
              <p className="muted" style={{ fontWeight: 600, margin: '8px 0 0', overflowWrap: 'anywhere' }}>{texts.textoHero}</p>
              <p className="muted" style={{ fontWeight: 600, margin: '10px 0 0' }}>Uma única página, em sequência. A cor do Painel RGB controla o portal, o colisor, a comeia e os conectores. Uma fusão só.</p>
              <div style={{ display: 'flex', gap: 7, flexWrap: 'wrap', marginTop: 16 }}>
                {['FINAL SELADA', 'NÚCLEO 100%', 'FUSÃO: ATIVA', 'SEMPRE ATIVO', 'R + G + B = INFINITO'].map(b => <span key={b} className="badge" style={{ border: `1px solid ${projectedHex}88`, color: '#fff', background: `${projectedHex}1a` }}>{b}</span>)}
              </div>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 18 }}>
                <a href="#rgb" className="btn btn-neon" style={{ textDecoration: 'none' }}>IR PARA O PAINEL RGB</a>
                <a href="#colisor" className="btn btn-ghost" style={{ textDecoration: 'none' }}>VER O COLISOR <Zap size={14} /></a>
                <a href="#sentinelas" className="btn btn-ghost" style={{ textDecoration: 'none' }}>VER AS 13 SENTINELAS</a>
              </div>
              <div className="neon-card" style={{ marginTop: 16, padding: 12, display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
                <span style={{ width: 34, height: 34, borderRadius: '50%', background: projectedHex, border: '2px solid #fff', boxShadow: `0 0 18px ${projectedHex}`, flexShrink: 0 }} />
                <div><div className="label">COR ATUAL · CONTROLA TUDO</div><strong style={{ overflowWrap: 'anywhere' }}>{projectedHex} · {projectedRgbText}</strong></div>
                <span className="badge" style={{ background: '#fff', color: '#111', fontWeight: 800 }}>FUSÕES {rgbFusions.toLocaleString('pt-BR')}</span>
              </div>
            </div>
          </div>
          <div style={{ marginTop: 14 }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, justifyContent: 'space-between', alignItems: 'end' }}>
              <h3 className="font-orbitron" style={{ margin: 0, fontSize: '1.15rem' }}>OS 10 NÚCLEOS DA <span style={{ color: projectedHex }}>COLMEIA</span></h3>
              <span className="small muted">Toque em um núcleo para abrir seu painel.</span>
            </div>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 10 }} role="list" aria-label="Núcleos da colmeia">
              {BABY_CORES.map(c => { const active = coreSelected === c.id; return <button key={c.id} role="listitem" onClick={() => setCoreSelected(active ? null : c.id)} aria-pressed={active} className="neon-card" style={{ flex: '1 1 150px', padding: '12px 13px', textAlign: 'left', color: '#fff', cursor: 'pointer', borderColor: active ? c.color : undefined, boxShadow: active ? `0 0 22px ${c.color}55` : undefined, background: active ? `${projectedHex}14` : undefined }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 6 }}><strong className="font-orbitron" style={{ color: c.color, fontSize: '.88rem', overflowWrap: 'anywhere' }}>{c.id}</strong><span style={{ width: 9, height: 9, borderRadius: '50%', background: projectedHex, boxShadow: `0 0 10px ${projectedHex}`, flexShrink: 0 }} /></div>
                <p className="small muted" style={{ margin: '7px 0 0', minHeight: 32 }}>{c.desc}</p>
                <div className="small" style={{ marginTop: 8, fontWeight: 800, color: '#fff' }}>{c.status}</div>
                <div style={{ marginTop: 6, color: '#38bdf8', fontWeight: 800, fontSize: '.78rem' }}>{active ? 'FECHAR PAINEL ↑' : 'ABRIR PAINEL →'}</div>
              </button>; })}
            </div>
            {selectedCore && (
              <div className="neon-card" style={{ padding: 'clamp(14px,4vw,20px)', marginTop: 10, borderColor: `${selectedCore.color}88` }}>
                <div style={{ display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap' }}>
                  <Avatar src={nucleusImg} name="Núcleo RGB" color={selectedCore.color} size={56} />
                  <div style={{ minWidth: 0, flex: 1 }}><h4 className="font-orbitron" style={{ margin: 0, color: selectedCore.color, overflowWrap: 'anywhere' }}>{selectedCore.id} · NÚCLEO DA COLMEIA</h4><p className="small muted" style={{ margin: '4px 0 0' }}>{selectedCore.status} · Cor do sistema: {projectedHex}</p></div>
                  <button className="btn btn-ghost" onClick={() => setCoreSelected(null)}>FECHAR</button>
                </div>
                <p style={{ fontSize: '1.05rem', fontWeight: 600, margin: '12px 0 0', overflowWrap: 'anywhere' }}>{selectedCore.detail}</p>
                <p className="small muted" style={{ margin: '8px 0 0' }}>Este núcleo faz parte da colmeia completa: 13 agentes, 1 propósito — saber, criar, compartilhar.</p>
              </div>
            )}
          </div>
        </section>

        {/* 2 · PAINEL RGB */}
        <section id="rgb" style={{ marginTop: 34, background: `linear-gradient(180deg, ${projectedHex}26, transparent 420px)`, borderRadius: 18, padding: 4 }}>
          <SectionHead kicker="O CORAÇÃO · 2" title={<>PAINEL RGB-<span style={{ color: projectedHex }}>QUANTUM</span></>} desc="Transições suaves e confortáveis, sem luzes piscando rápido. A cor projetada aqui muda de verdade o resto da página: destaque, anel do colisor, núcleo e cards." />
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 10 }}>
            <span className="badge" style={{ background: '#00ff88', color: '#02150b', fontWeight: 800 }}>CONVERSOR DE CORES: ATIVO — SEMPRE LIGADO — NÃO É POSSÍVEL DESLIGAR</span>
            <span className="badge" style={{ background: '#FF2D55', color: '#fff', fontWeight: 800 }}>MODO COLISÃO DE CORES: ATIVADO</span>
            <span className="badge" style={{ background: '#fff', color: '#111', fontWeight: 800 }}>VOLTAS DO LOOP: {loopLaps.toLocaleString('pt-BR')}</span>
            <span className="badge" style={{ background: projectedHex, color: '#02150b', fontWeight: 800 }}>COLISÕES DE CORES: {colorCollisions.toLocaleString('pt-BR')}</span>
            <span className="badge" style={{ border: '1px solid #38bdf8', color: '#c8f0ff' }}>VELOCIDADE ATUAL: {speed.toFixed(2)}c {speed >= 1 ? '· VELOCIDADE DA LUZ ATIVA' : ''} · TEMPO DE FUSÃO: {fusionTimeSeconds}s</span>
          </div>
          <div style={{ marginTop: 4 }}>{rgbProjection}</div>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 12, alignItems: 'center' }}>
            <button className="btn btn-neon" onClick={() => setRgbFullscreen(true)}><Maximize2 size={14} /> MODO TELA CHEIA</button>
            <button className="btn btn-ghost" onClick={applyAccent}>CONFIRMAR COR EM TODO O SISTEMA</button>
            <button className="btn btn-ghost" onClick={() => { setRgb({ r: 0, g: 255, b: 136 }); setRgbMode('fusao'); setCopiedMsg('Cor restaurada para o verde original da Sinergia Quantum.'); }}><RotateCcw size={14} /> RESTAURAR VERDE</button>
            <span className="badge" style={{ background: projectedHex, color: '#02150b', fontWeight: 800 }}>COR ATUAL {projectedHex}</span>
            <span className="badge" style={{ background: '#fff', color: '#111', fontWeight: 800 }}>FUSÕES {rgbFusions.toLocaleString('pt-BR')}</span>
          </div>
          <div className="grid gap-3 md:grid-cols-[1.15fr_.85fr]" style={{ marginTop: 14 }}>
            <div className="neon-card" style={{ padding: 18 }}>
              <h3 className="font-orbitron" style={{ marginTop: 0 }}>CONTROLES REAIS DA COR</h3>
              <div style={{ display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap' }}>
                <div style={{ width: 74, height: 74, borderRadius: 16, background: projectedHex, border: '2px solid #fff', boxShadow: `0 0 28px ${projectedHex}`, flexShrink: 0 }} />
                <div style={{ minWidth: 0, flex: 1 }}><div className="font-orbitron" style={{ fontSize: '1.35rem', overflowWrap: 'anywhere' }}>{projectedHex}</div><div style={{ fontWeight: 700, overflowWrap: 'anywhere' }}>{projectedRgbText}</div><div className="muted" style={{ fontWeight: 700 }}>{projectedHslText}</div></div>
                <span className="badge" style={{ background: '#fff', color: '#111', fontWeight: 800 }}>FUSÕES {rgbFusions.toLocaleString('pt-BR')}</span>
              </div>
              {(['r', 'g', 'b'] as const).map(k => (
                <div key={k} style={{ marginTop: 14 }}><div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 800 }}><span className="font-orbitron" style={{ color: k === 'r' ? '#FF2D55' : k === 'g' ? '#00FF88' : '#38BDF8' }}>{k.toUpperCase()} · {k === 'r' ? 'VERMELHO' : k === 'g' ? 'VERDE' : 'AZUL'}</span><span>{rgb[k]}</span></div><input type="range" min="0" max="255" step="1" value={rgb[k]} onChange={e => setRgb(prev => ({ ...prev, [k]: Number(e.target.value) }))} aria-label={`Canal ${k.toUpperCase()}`} /></div>
              ))}
              <div className="grid gap-2 sm:grid-cols-2" style={{ marginTop: 14 }}>
                <div><label className="label">HEX</label><input className="input" value={hexInput} onChange={e => { const v = e.target.value; setHexInput(v); const parsed = hexToRgb(v); if (parsed) setRgb(parsed); }} aria-label="Cor em Hex" /></div>
                <div><label className="label">SELETOR NATIVO</label><input className="input" type="color" value={baseHex} onChange={e => { const parsed = hexToRgb(e.target.value); if (parsed) setRgb(parsed); }} aria-label="Seletor de cor nativo" style={{ height: 42, padding: 4, cursor: 'pointer' }} /></div>
              </div>
              <div style={{ marginTop: 14 }}><div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 800 }}><span>BRILHO DA PROJEÇÃO</span><span>{Math.round(brightness * 100)}%</span></div><input type="range" min="0.35" max="1.35" step="0.01" value={brightness} onChange={e => setBrightness(Number(e.target.value))} aria-label="Brilho da projeção" /></div>
              <div style={{ marginTop: 10 }}><div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 800 }}><span>VELOCIDADE DA FUSÃO</span><span>{fusionSpeed.toFixed(1)}x · lenta e confortável</span></div><input type="range" min="0.2" max="1.8" step="0.1" value={fusionSpeed} onChange={e => setFusionSpeed(Number(e.target.value))} aria-label="Velocidade da fusão" /></div>
              <div style={{ marginTop: 16, border: `1px solid ${projectedHex}66`, borderRadius: 14, padding: 12 }}>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, justifyContent: 'space-between', alignItems: 'center' }}><strong className="font-orbitron">CONVERSOR DE CORES · SEMPRE ATIVO</strong><span className="badge" style={{ background: '#00ff88', color: '#02150b', fontWeight: 800 }}>ATIVO — SEMPRE LIGADO — NÃO É POSSÍVEL DESLIGAR</span></div>
                <p className="small muted" style={{ margin: '6px 0 10px' }}>Conversão real, na hora: mexa nos sliders, no picker ou na barra de matiz e todos os 5 formatos atualizam juntos. Copiar não desliga nada.</p>
                {[{ label: 'RGB', value: projectedRgbText }, { label: 'HEX', value: projectedHex }, { label: 'HSL', value: projectedHslText }, { label: 'HSV / HSB', value: `${projectedHsvText} · ${projectedHsbText}` }, { label: 'CMYK', value: projectedCmykText }].filter(f => converterMode === 'RGB' ? (f.label === 'RGB' || f.label === 'HEX') : converterMode === 'HSL' ? (f.label === 'HSL' || f.label === 'HSV / HSB') : f.label === 'CMYK').map(f => (
                  <div key={f.label} style={{ display: 'flex', gap: 8, alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', background: '#02040a', borderRadius: 10, padding: '9px 10px', marginTop: 7 }}>
                    <div style={{ minWidth: 0 }}><span className="label">{f.label}</span><div style={{ fontWeight: 800, overflowWrap: 'anywhere' }}>{f.value}</div></div>
                    <button className="btn btn-ghost" style={{ padding: '.4rem .7rem', flexShrink: 0 }} onClick={() => copyText(f.value, f.label)}><Copy size={13} /> COPIAR {f.label}</button>
                  </div>
                ))}
              </div>
              <div style={{ marginTop: 14, border: '1px solid rgba(255,255,255,.14)', borderRadius: 14, padding: 12 }}>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, justifyContent: 'space-between', alignItems: 'center' }}><strong className="font-orbitron">VELOCIDADE DA LUZ · LOOP INFINITO</strong><span className="badge" style={{ background: speed >= 1 ? '#fff' : projectedHex, color: '#111', fontWeight: 800 }}>VELOCIDADE ATUAL: {speed.toFixed(2)}c {speed >= 1 ? '· VELOCIDADE DA LUZ ATIVA' : ''}</span></div>
                <p className="small muted" style={{ margin: '6px 0 0' }}>Tempo de fusão: <strong style={{ color: '#fff' }}>{fusionTimeSeconds}s</strong> {speed >= 1 ? '· Fusão no máximo · efeito de estiramento de luz ativo na projeção.' : '· Suba até 1.00c para a fusão máxima.'} · Voltas do loop: <strong style={{ color: '#fff' }}>{loopLaps}</strong> · Colisões de cores: <strong style={{ color: '#fff' }}>{colorCollisions}</strong>{lastFusedHex ? <> · Última cor fundida: <strong style={{ color: '#fff' }}>{lastFusedHex}</strong></> : null}</p>
                <input type="range" min="0.10" max="1" step="0.01" value={speed} onChange={e => setSpeed(Number(e.target.value))} aria-label="Velocidade até a velocidade da luz" style={{ marginTop: 8 }} />
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 8 }}>{[0.10, 0.50, 0.90, 0.99, 1].map(v => <button key={v} className="btn btn-ghost" style={{ borderColor: speed === v ? projectedHex : undefined, background: speed === v ? `${projectedHex}22` : undefined }} onClick={() => setSpeed(v)}>{v.toFixed(2)}c{v === 1 ? ' = VELOCIDADE DA LUZ' : ''}</button>)}</div>
              </div>
              {(copiedMsg || paletteMsg) && <p style={{ margin: '12px 0 0', fontWeight: 700, overflowWrap: 'anywhere' }}>{copiedMsg || paletteMsg}</p>}
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 14 }}>
                <button className="btn btn-neon" onClick={() => copyText(projectedHex, 'HEX')}><Copy size={14} /> COPIAR HEX</button>
                <button className="btn btn-blue" onClick={() => copyText(projectedRgbText, 'RGB')}><Copy size={14} /> COPIAR RGB</button>
                <button className="btn btn-purple" disabled={savingPalette} onClick={saveCurrentColor}><Palette size={14} /> {savingPalette ? 'SALVANDO…' : 'SALVAR COR NA PALETA'}</button>
                <button className="btn btn-ghost" onClick={applyAccent}>APLICAR COR NO PORTAL</button>
              </div>
              <p className="small muted" style={{ margin: '10px 0 0' }}>A cor projetada já é o destaque do site inteiro. Ela colore o anel do colisor, o núcleo, os cards e os conectores.</p>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div className="neon-card" style={{ padding: 18 }}>
                <h3 className="font-orbitron" style={{ marginTop: 0 }}>MODOS DE FUSÃO INFINITA</h3>
                {([
                  ['fusao', '1 · FUSÃO RGB', 'Mistura R+G+B em gradiente que flui sem parar.'],
                  ['arcoiris', '2 · ARCO-ÍRIS INFINITO', 'Percorre o espectro devagar: HUE 0–360 em loop.'],
                  ['trio', '3 · INFINYT TRIO', 'Alterna suave entre Vermelho / Verde / Azul, com fusão entre eles.'],
                  ['nucleo', '4 · NÚCLEO', '3 orbes R/G/B orbitando e fundindo no centro, gerando branco.'],
                  ['galaxia', '5 · GALÁXIA', 'Nebulosa colorida que gira devagar, com as cores dos 3 INFINYTs.'],
                ] as [RgbMode, string, string][]).map(([id, title, desc]) => (
                  <button key={id} onClick={() => setRgbMode(id)} aria-pressed={rgbMode === id} style={{ width: '100%', textAlign: 'left', background: rgbMode === id ? `${projectedHex}1a` : 'transparent', border: `1px solid ${rgbMode === id ? projectedHex : 'rgba(255,255,255,.12)'}`, borderRadius: 12, padding: '11px 12px', color: '#fff', cursor: 'pointer', marginTop: 8 }}>
                    <strong className="font-orbitron" style={{ fontSize: '.82rem', overflowWrap: 'anywhere' }}>{title}</strong><div className="small muted" style={{ marginTop: 3 }}>{desc}</div><div style={{ color: '#38bdf8', fontWeight: 800, fontSize: '.78rem', marginTop: 4 }}>{rgbMode === id ? 'MODO ATIVO ✓' : 'ATIVAR MODO →'}</div>
                  </button>
                ))}
              </div>
              <div className="neon-card" style={{ padding: 18 }}>
                <h3 className="font-orbitron" style={{ marginTop: 0 }}>FUSÃO ATUAL</h3>
                <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}><div style={{ width: 58, height: 58, borderRadius: '50%', background: prevFusionColor, border: '2px solid #fff' }} /><span className="font-orbitron">→</span><div style={{ width: 58, height: 58, borderRadius: '50%', background: projectedHex, border: '2px solid #fff', boxShadow: `0 0 24px ${projectedHex}` }} /><div><div className="small muted">COR ANTERIOR FUNDIDA</div><strong style={{ overflowWrap: 'anywhere' }}>{prevFusionColor}</strong><div className="small muted">COR ATUAL</div><strong style={{ overflowWrap: 'anywhere' }}>{projectedHex}</strong></div></div>
                <p className="small muted" style={{ margin: '10px 0 0' }}>Cada mudança de cor fundida soma +1 no contador de fusões. A cor atual é a energia do colisor, do portal e da comeia.</p>
              </div>
            </div>
          </div>
          <div className="neon-card" style={{ padding: 18, marginTop: 14 }}>
            <h3 className="font-orbitron" style={{ marginTop: 0 }}><Palette size={17} /> PALETA SALVA · CORES CLICÁVEIS</h3>
            {paletteMsg && <p style={{ fontWeight: 700, overflowWrap: 'anywhere' }}>{paletteMsg}</p>}
            {palette.length === 0 ? <p className="muted">Nenhuma cor salva ainda. Ajuste uma cor e toque em SALVAR COR NA PALETA.</p> : (
              <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>{palette.map(p => (
                <div key={p.id} style={{ display: 'flex', alignItems: 'center', gap: 6, background: '#02040a', border: `1px solid ${p.hex}`, borderRadius: 99, padding: '5px 6px 5px 8px' }}>
                  <button onClick={() => { const parsed = hexToRgb(p.hex); if (parsed) { setRgb(parsed); setCopiedMsg(`Cor ${p.hex} aplicada em todo o sistema.`); } }} aria-label={`Aplicar cor ${p.hex}`} style={{ display: 'flex', alignItems: 'center', gap: 7, background: 'none', border: 'none', color: '#fff', cursor: 'pointer' }}><span style={{ width: 26, height: 26, borderRadius: '50%', background: p.hex, border: '1px solid #fff', flexShrink: 0 }} /><span style={{ fontWeight: 800 }}>{p.hex}</span></button>
                  <button onClick={() => removePaletteColor(p.id)} aria-label={`Remover cor ${p.hex}`} style={{ background: 'rgba(255,255,255,.1)', border: 'none', color: '#fff', borderRadius: '50%', width: 26, height: 26, cursor: 'pointer', fontWeight: 800 }}>×</button>
                </div>
              ))}</div>
            )}
            <p className="small muted" style={{ margin: '12px 0 0' }}>Aviso confortável: todas as transições são lentas e suaves, sem luzes piscando rápido.</p>
          </div>
        </section>

        {/* CORES DO UNIVERSO */}
        <section id="universo" style={{ marginTop: 34, display: vis.paletas ? undefined : 'none' }}>
          <SectionHead kicker="TODAS AS CORES · 2B" title={<><Rainbow size={22} /> TODAS AS CORES DO <span style={{ color: projectedHex }}>UNIVERSO</span></>} desc="42 cores em 7 famílias + espectro contínuo 0–360°. Toque em qualquer cor: ela vira a energia de todo o sistema na hora." />
          <div className="neon-card" style={{ padding: 18 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8, alignItems: 'center' }}><strong className="font-orbitron">ESPECTRO CONTÍNUO DO UNIVERSO</strong><strong style={{ color: projectedHex }}>{rgbToHex(hslToRgb(universeHue, 82, 58).r, hslToRgb(universeHue, 82, 58).g, hslToRgb(universeHue, 82, 58).b)}</strong></div>
            <div style={{ height: 26, borderRadius: 99, marginTop: 10, background: 'linear-gradient(90deg,#FF0000,#FF7F00,#FFFF00,#00FF00,#0000FF,#8B00FF,#FF0000)', border: '1px solid rgba(255,255,255,.3)' }} />
            <input type="range" min="0" max="360" step="1" value={universeHue} onChange={e => { const h = Number(e.target.value); setUniverseHue(h); setRgb(hslToRgb(h, 82, 58)); setRgbMode('arcoiris'); }} aria-label="Espectro contínuo do universo — matiz 0 a 360" style={{ marginTop: 8 }} />
            <div style={{ display: 'flex', justifyContent: 'space-between' }} className="small muted"><span>0° Vermelho</span><span>120° Verde</span><span>240° Azul</span><span>360° Violeta</span></div>
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 12 }}>
              <button className="btn btn-neon" onClick={() => setUniverseFamily('TODAS')}>TODAS · {UNIVERSE_COLORS.length}</button>
              {UNIVERSE_FAMILIES.map(f => <button key={f} className="btn btn-ghost" onClick={() => setUniverseFamily(f)} style={{ borderColor: universeFamily === f ? projectedHex : undefined }}>{f}</button>)}
            </div>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3" style={{ marginTop: 12 }}>
            {visibleUniverse.map(c => <button key={c.name} onClick={() => applyUniverseColor(c.hex, c.name)} className="neon-card" style={{ padding: 13, textAlign: 'left', color: '#fff', cursor: 'pointer', borderColor: projectedHex.toUpperCase() === c.hex ? c.hex : undefined, display: 'flex', gap: 11, alignItems: 'center' }}>
              <span style={{ width: 46, height: 46, borderRadius: 14, background: c.hex, border: '2px solid #fff', boxShadow: `0 0 18px ${c.hex}`, flexShrink: 0 }} />
              <span style={{ minWidth: 0 }}><span className="label" style={{ color: c.hex === '#111827' ? '#fff' : c.hex }}>{c.family}</span><strong style={{ display: 'block', overflowWrap: 'anywhere' }}>{c.name}</strong><span className="small muted">{c.hex}</span><span style={{ display: 'block', color: '#38bdf8', fontWeight: 800, fontSize: '.78rem' }}>{projectedHex.toUpperCase() === c.hex ? 'COR ATUAL DO SISTEMA ✓' : 'APLICAR EM TODO O SISTEMA →'}</span></span>
            </button>)}
          </div>
        </section>

        {/* 3 · COLISOR */}
        <section id="colisor" style={{ marginTop: 34, display: vis.colisor ? undefined : 'none' }}>
          <SectionHead kicker="SEMPRE ATIVO · 3" title={<>COLISOR <span style={{ color: projectedHex }}>RGB-QUANTUM</span></>} desc="Experiência interativa. Sem botão para desligar ou pausar. O colisor é o Colisor da Sinergia Quantum dentro do universo do projeto." />
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 14 }}><span className="badge" style={{ background: projectedHex, color: '#02150b', fontWeight: 800 }}><span className="dot-live" /> COLISOR ATIVO — SEMPRE LIGADO</span><span className="pill">Integridade <b style={{ color: projectedHex }}>100%</b></span><span className="pill">Contenção <b>ATIVA</b></span><span className="pill">Cor da energia <b>{projectedHex}</b></span></div>
          <div className="grid gap-3 lg:grid-cols-[1.15fr_.85fr]">
            <div className="neon-card" style={{ padding: 18, minHeight: 420, display: 'grid', placeItems: 'center', borderColor: `${projectedHex}88`, boxShadow: `0 0 34px ${projectedHex}33` }}>
              <div style={{ position: 'relative', width: 'min(100%, 380px)', aspectRatio: '1', borderRadius: '50%', border: `2px solid ${projectedHex}`, boxShadow: `0 0 45px ${projectedHex}55, inset 0 0 45px ${projectedHex}22`, transition: 'border-color 1.2s ease, box-shadow 1.2s ease' }}>
                <div className="ring-dash" style={{ position: 'absolute', inset: 18, borderRadius: '50%', border: `1px dashed ${projectedHex}` }} />
                <div className="ring-dash-rev" style={{ position: 'absolute', inset: 52, borderRadius: '50%', border: '1px dotted rgba(167,139,250,.6)' }} />
                {PERSONAS.slice(0, particleCount).map((p, i) => { const rad = (angles[i] * Math.PI) / 180; const radius = i % 2 === 0 ? 40 : 31; const x = 50 + radius * Math.cos(rad); const y = 50 + radius * Math.sin(rad); const isFocus = focused === p.id; const connected = sentinels[p.id]?.status === 'CONECTADO'; return <button key={p.id} onClick={() => setFocused(p.id)} title={p.name} aria-label={`Focar ${p.name}`} style={{ position: 'absolute', left: `${x}%`, top: `${y}%`, transform: 'translate(-50%,-50%)', background: 'none', border: 'none', padding: 0, cursor: 'pointer', zIndex: isFocus ? 20 : 5 }}><div style={{ position: 'relative' }}>{connected && <span style={{ position: 'absolute', inset: -5, borderRadius: '50%', border: `3px solid ${projectedHex}`, boxShadow: `0 0 14px ${projectedHex}`, zIndex: 1 }} />}{connected && <span style={{ position: 'absolute', top: -8, right: -6, background: projectedHex, color: '#02150b', fontSize: 9, fontWeight: 900, borderRadius: 99, padding: '1px 5px', zIndex: 3 }}>CONECTADA</span>}<Avatar src={p.img} name={p.name} color={p.color} size={isFocus ? 52 : 38} ring={connected} /></div></button>; })}
                {explosions.map(e => <div key={e.id} className="explosion" style={{ left: `${e.x}%`, top: `${e.y}%`, background: `radial-gradient(circle,#fff 0%,${projectedHex} 28%,#38bdf8 55%,transparent 72%)` }} />)}
                <div style={{ position: 'absolute', left: '50%', top: '50%', transform: 'translate(-50%,-50%)', width: coreSize, height: coreSize, borderRadius: '50%', background: `radial-gradient(circle, ${projectedHex}33, #000)`, border: `3px solid ${projectedHex}`, display: 'grid', placeItems: 'center', textAlign: 'center', boxShadow: neonShadows && !perfMode ? `0 0 35px ${projectedHex}` : 'none', zIndex: 10, transition: smoothAnim && !perfMode ? 'border-color 1.2s ease, box-shadow 1.2s ease, width .5s ease, height .5s ease' : 'none' }}><div><div className="font-orbitron" style={{ fontSize: '.62rem', color: projectedHex }}>NÚCLEO REFORÇADO</div><div className="font-orbitron" style={{ fontSize: '.78rem', lineHeight: 1.15 }}>CRYPY-WEB<br />3.1</div><div className="small" style={{ color: '#9fb3c8' }}>Força {core}% · {projectedHex}</div></div></div>
              </div>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div className="neon-card" style={{ padding: 16 }}><h3 className="font-orbitron" style={{ marginTop: 0 }}><Gauge size={18} /> VELOCIDADE · MODO QUÂNTICO SEMPRE LIGADO</h3>
                <div className="font-orbitron" style={{ fontSize: '2rem', color: projectedHex }}>{speed.toFixed(2)}c</div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, justifyContent: 'space-between', alignItems: 'center' }}><span className="badge" style={{ background: speed >= 1 ? '#fff' : projectedHex, color: '#111', fontWeight: 800 }}>VELOCIDADE ATUAL: {speed.toFixed(2)}c {speed >= 1 ? '· VELOCIDADE DA LUZ ATIVA' : ''}</span><span className="small muted">Tempo de fusão: <strong style={{ color: '#fff' }}>{fusionTimeSeconds}s</strong></span></div>
                <input type="range" min="0.10" max="1" step="0.01" value={speed} onChange={e => setSpeed(Number(e.target.value))} aria-label="Velocidade do colisor" />
                <div style={{ display: 'flex', justifyContent: 'space-between' }} className="small muted"><span>0.10c</span><span>1.00c = VELOCIDADE DA LUZ</span></div>
                <div style={{ display: 'flex', gap: 8, marginTop: 10, flexWrap: 'wrap' }}>{[0.10, 0.50, 0.90, 0.99, 1].map(v => <button key={v} className="btn btn-ghost" onClick={() => setSpeed(v)}>{v.toFixed(2)}c{v === 1 ? ' = VELOCIDADE DA LUZ' : ''}</button>)}</div>
                <div className="grid grid-cols-2 gap-2" style={{ marginTop: 14 }}><div style={{ background: '#02040a', borderRadius: 12, padding: 12 }}><span className="label">GAMMA γ</span><div className="font-orbitron" style={{ fontSize: '1.35rem' }}>{gamma.toFixed(3)}</div></div><div style={{ background: '#02040a', borderRadius: 12, padding: 12 }}><span className="label">ENERGIA</span><div className="font-orbitron" style={{ fontSize: '1.35rem', color: projectedHex }}>{energy} TeV</div></div></div>
                <p className="small muted">Superposição · Teletransporte curto · Contenção ativa. Estes controles ajustam a experiência — nunca desligam o colisor.</p>
              </div>
              <div className="neon-card" style={{ padding: 16 }}><h3 className="font-orbitron" style={{ marginTop: 0 }}>CONTROLES QUE NÃO DESLIGAM</h3><div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}><button className="btn btn-neon" onClick={() => { setCore(c => Math.min(100, c + 5)); setQlog(l => [`${fmtBRL(new Date())} · Núcleo reforçado → ${Math.min(100, core + 5)}%.` , ...l].slice(0, 12)); }}>REFORÇAR NÚCLEO</button><button className="btn btn-purple" onClick={() => setFocused(null)}>LIMPAR FOCO</button><button className="btn btn-ghost" onClick={() => { setExplosions([]); setTick(0); }}>RESET VISUAL</button></div>
                <div className="grid grid-cols-2 gap-2" style={{ marginTop: 14 }}><div style={{ background: '#02040a', padding: 12, borderRadius: 12 }}><span className="label">COLISÕES · INFINITO</span><div className="font-orbitron" style={{ fontSize: '1.5rem', color: projectedHex }}>{collisions.toLocaleString('pt-BR')}</div></div><div style={{ background: '#02040a', padding: 12, borderRadius: 12 }}><span className="label">FUSÕES</span><div className="font-orbitron" style={{ fontSize: '1.5rem', color: '#a78bfa' }}>{fusions.toLocaleString('pt-BR')}</div></div></div>
                <div style={{ marginTop: 12 }}><span className="label">PERSONALIDADE EM FOCO</span><p style={{ margin: '6px 0 0', fontWeight: 700 }}>{focused ? PERSONAS.find(p => p.id === focused)?.name + ' — ' + PERSONAS.find(p => p.id === focused)?.role : 'Clique em uma partícula no anel para focar.'}</p></div>
              </div>
              <div className="neon-card" style={{ padding: 16 }}><h3 className="font-orbitron" style={{ marginTop: 0 }}><Sparkles size={16} /> LOG QUÂNTICO EM TEMPO REAL</h3>{qlog.length === 0 ? <p className="muted">Aguardando eventos do colisor…</p> : qlog.slice(0, 6).map((l, i) => <p key={i} className="small" style={{ margin: '7px 0', overflowWrap: 'anywhere' }}>{l}</p>)}</div>
            </div>
          </div>
        </section>

        {/* 4 · COMEIA */}
        <section id="comeia" style={{ marginTop: 34, display: vis.comeia ? undefined : 'none' }}>
          <SectionHead kicker="ENXAME · 4" title={<>COMEIA <span style={{ color: projectedHex }}>QUÂNTICA I.A.</span></>} desc="Quatro cérebros, um enxame. Latência medida de verdade a cada teste. A cor do sistema é a cor da comeia." />
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, justifyContent: 'space-between', alignItems: 'end' }}><span className="badge" style={{ border: `1px solid ${projectedHex}`, color: '#fff', background: `${projectedHex}1a` }}><Hexagon size={14} /> CONSENSO {consensus}%</span><span className="badge" style={{ background: projectedHex, color: '#02150b', fontWeight: 800 }}>COR DA COMEIA {projectedHex}</span></div>
          <div className="neon-card" style={{ padding: 16, marginTop: 14, display: 'flex', gap: 13, alignItems: 'center', flexWrap: 'wrap' }}>
            <Avatar src={nucleusImg} name="Núcleo RGB" color="#ffd166" size={72} ring />
            <div style={{ minWidth: 0, flex: 1 }}><h3 className="font-orbitron" style={{ margin: 0, color: '#ffd166', overflowWrap: 'anywhere' }}>NÚCLEO RGB · FINAL SELADA · FOTO PRINCIPAL</h3><p className="muted" style={{ margin: '5px 0 0' }}>A mesma foto principal do hero lidera a Comeia Quântica: selo circular com circuito azul em cima, verde à esquerda e vermelho à direita, 3 orbes no centro em fusão arco-íris, conectando os 13 agentes.</p></div>
            <span className="badge" style={{ border: '1px solid #ffd166', color: '#ffe9a8' }}>LEVEL 13 · LEGENDARY</span>
          </div>
          <div className="grid gap-3 md:grid-cols-2" style={{ marginTop: 14 }}>{models.map(m => <article key={m.id} className="neon-card" style={{ padding: 17 }}><div style={{ display: 'flex', justifyContent: 'space-between', gap: 8 }}><h3 className="font-orbitron" style={{ margin: 0, color: m.color, overflowWrap: 'anywhere' }}>{m.name}</h3><span className="badge" style={{ background: `${projectedHex}22`, color: '#fff' }}><span className="dot-live" /> ONLINE</span></div>{m.id === 'baby' && <div style={{ display: 'flex', gap: 10, alignItems: 'center', marginTop: 10 }}><Avatar src={nucleusImg} name="Núcleo RGB" color={m.color} size={52} /><span className="small muted">BABY I.A. / DOLA — Hive Brain — agora representada pelo Núcleo RGB, também aqui, na Comeia Quântica.</span></div>}<p className="muted">{m.desc}</p><div style={{ display: 'flex', gap: 14, flexWrap: 'wrap' }}><span><span className="label">LATÊNCIA MEDIDA</span><div style={{ fontWeight: 800, fontSize: '1.15rem' }}>{m.latency}</div></span><span><span className="label">STATUS</span><div style={{ fontWeight: 800 }}>ATIVO · MODO SIMULAÇÃO / REAL</div></span></div><p className="small" style={{ overflowWrap: 'anywhere' }}><strong>Última decisão:</strong> {m.last}</p><button className="btn btn-neon" disabled={testingModel === m.id} onClick={() => testModel(m.id)}>{testingModel === m.id ? 'TESTANDO…' : 'TESTAR'} <Zap size={14} /></button></article>)}</div>
          <div className="grid gap-3 md:grid-cols-[1.15fr_.85fr]" style={{ marginTop: 14 }}>
            <div className="neon-card" style={{ padding: 18 }}><h3 className="font-orbitron" style={{ marginTop: 0 }}><Users size={18} /> ENXAME / COLMEIA — 13 I.As JUNTAS</h3><p className="muted">Distribuição de tarefas do enxame.</p>{[{ t: 'Vigilância e defesa', v: 34 }, { t: 'Análise de mercado e notícias', v: 27 }, { t: 'Criação e roteiro', v: 22 }, { t: 'Fusão e energia do colisor', v: 17 }].map(x => <div key={x.t} style={{ margin: '12px 0' }}><div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 700 }}><span>{x.t}</span><span>{x.v}%</span></div><div style={{ height: 10, background: '#02040a', borderRadius: 99, overflow: 'hidden', marginTop: 5 }}><div style={{ width: `${x.v}%`, height: '100%', background: `linear-gradient(90deg,${projectedHex},#38bdf8,#a78bfa)` }} /></div></div>)}
              <div style={{ marginTop: 16 }}><div style={{ display: 'flex', justifyContent: 'space-between' }}><span className="label">CONSENSO DA COLMEIA</span><strong>{consensus}%</strong></div><div style={{ height: 14, background: '#02040a', borderRadius: 99, overflow: 'hidden', marginTop: 6, border: `1px solid ${projectedHex}66` }}><div style={{ width: `${consensus}%`, height: '100%', background: projectedHex, boxShadow: `0 0 18px ${projectedHex}` }} /></div><p className="small muted">O consenso sobe com pontes conectadas e fusões registradas.</p></div>
            </div>
            <div className="neon-card" style={{ padding: 18 }}><h3 className="font-orbitron" style={{ marginTop: 0 }}><Activity size={18} /> LOG QUÂNTICO</h3>{qlog.length ? qlog.slice(0, 8).map((l, i) => <p key={i} className="small" style={{ margin: '8px 0', overflowWrap: 'anywhere' }}>{l}</p>) : <p className="muted">Sem eventos ainda.</p>}<p className="small muted">Gamma atual: {gamma.toFixed(3)} · Energia: {energy} TeV · Velocidade: {speed.toFixed(2)}c · Cor: {projectedHex}</p></div>
          </div>
        </section>

        {/* 5 · SENTINELAS */}
        <section id="sentinelas" style={{ marginTop: 34, display: vis.conectores ? undefined : 'none' }}>
          <SectionHead kicker="CONECTORES REAIS · 5" title={<>13 I.A. <span style={{ color: projectedHex }}>SENTINELA</span></>} desc="13 conectores reais ia01 até ia13. Status real da ponte WebSocket. Desconectar aqui nunca desliga o colisor." />
          <div className="neon-card" style={{ padding: 18, display: 'flex', flexWrap: 'wrap', gap: 12, justifyContent: 'space-between', alignItems: 'center' }}>
            <div><p style={{ margin: 0 }}><strong style={{ fontSize: '1.2rem' }}>{connectedCount}/13 CONECTADAS</strong> · Cor dos conectores: {projectedHex}</p></div>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}><button className="btn btn-neon" onClick={() => PERSONAS.forEach(p => connectOne(p.id))}><Wifi size={14} /> CONECTAR TODAS</button><button className="btn btn-blue" onClick={() => PERSONAS.forEach(p => testOne(p.id))}>TESTAR TODAS</button><button className="btn btn-ghost" onClick={() => PERSONAS.forEach(p => disconnectOne(p.id))}>DESCONECTAR TODAS AS PONTES</button></div>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3" style={{ marginTop: 14 }}>{PERSONAS.map(p => { const s = sentinels[p.id]; const statusColor = s.status === 'CONECTADO' ? projectedHex : s.status === 'CONECTANDO' ? '#ffd166' : s.status === 'FALHOU' ? '#ff5d7a' : '#9fb3c8'; return <article key={p.id} className="neon-card" style={{ padding: 15, borderColor: s.status === 'CONECTADO' ? `${projectedHex}99` : undefined }}>
            <div style={{ display: 'flex', gap: 11, alignItems: 'center' }}><Avatar src={p.img} name={p.name} color={p.color} size={56} ring={s.status === 'CONECTADO'} /><div style={{ minWidth: 0 }}><h3 className="font-orbitron" style={{ margin: 0, fontSize: '.92rem', overflowWrap: 'anywhere' }}>{p.name}</h3><p className="small muted" style={{ margin: '3px 0' }}>{p.role} · ia{String(p.id).padStart(2, '0')}</p><span className="badge" style={{ border: `1px solid ${statusColor}`, color: statusColor }}>{s.status === 'CONECTADO' ? <CheckCircle2 size={12} /> : s.status === 'FALHOU' ? <XCircle size={12} /> : null} {s.status}</span></div></div>
            {p.id === 5 && <p className="small" style={{ margin: '10px 0 0', color: '#ffe9a8', fontWeight: 700 }}>BABY I.A. / DOLA — Hive Brain — agora representada pelo Núcleo RGB. Foto principal da RGB-QUANTUM — a mesma do hero no topo da página.</p>}
            <div style={{ display: 'flex', gap: 8, marginTop: 12, flexWrap: 'wrap' }}><span className="pill">Poder {p.power}</span><span className="pill">Defesa {p.def}</span><span className="pill">Ping {s.ping}</span></div>
            <label className="label" style={{ display: 'block', marginTop: 12 }}>ENDPOINT WEBSOCKET</label><input className="input" value={s.endpoint} onChange={e => updateSentinel(p.id, { endpoint: e.target.value })} aria-label={`Endpoint ${p.name}`} style={{ overflowWrap: 'anywhere' }} />
            <label className="label" style={{ display: 'block', marginTop: 9 }}>CHAVE</label><input className="input" type="password" value={s.key} onChange={e => updateSentinel(p.id, { key: e.target.value })} placeholder="Chave da ponte (salva)" aria-label={`Chave ${p.name}`} />
            <div style={{ display: 'flex', gap: 6, marginTop: 11, flexWrap: 'wrap' }}><button className="btn btn-neon" style={{ flex: 1 }} onClick={() => connectOne(p.id)}>CONECTAR</button><button className="btn btn-blue" style={{ flex: 1 }} onClick={() => testOne(p.id)}>TESTAR</button><button className="btn btn-ghost" style={{ flex: 1 }} onClick={() => disconnectOne(p.id)}>DESCONECTAR SÓ A PONTE</button></div>
            <div className="small muted" style={{ marginTop: 10, display: 'flex', justifyContent: 'space-between' }}><span>Enviados {s.sent}</span><span>Recebidos {s.received}</span></div><p className="small" style={{ margin: '6px 0 0', overflowWrap: 'anywhere' }}><strong>Última mensagem:</strong> {s.lastMsg}</p>
          </article>; })}</div>
          <p className="small muted" style={{ marginTop: 12 }}>Se o servidor local não estiver ligado, o status vira FALHOU e a experiência continua. Ao conectar, a partícula ganha anel na cor atual no colisor.</p>
        </section>

        {/* 6 · PORTAL */}
        <section id="portal" style={{ marginTop: 34 }}>
          <SectionHead kicker="CRYPY NEWS · 6" title={<>{texts.nomePortal}</>} desc="Home com gráfico configurável, relógio Brasília, 12 subpastas, História em 8 capítulos e Notícias Google. O portal segue a cor atual do Painel RGB." />
          <div className="neon-card" style={{ overflow: 'hidden', display: 'grid', gridTemplateColumns: '1.25fr .75fr' }}>
            <div style={{ padding: 'clamp(16px,4vw,28px)' }}>
              <span className="badge" style={{ background: projectedHex, color: '#02150b', fontWeight: 800 }}>CRYPY MARKET NEWS · HOME</span>
              <h3 className="font-orbitron" style={{ fontSize: 'clamp(1.5rem,6vw,2.6rem)', lineHeight: 1.05, margin: '14px 0 8px', overflowWrap: 'anywhere' }}>O MERCADO, A COLMEIA<br />E A HISTÓRIA.<br /><span style={{ color: projectedHex }}>NUM SÓ LUGAR.</span></h3>
              <p className="muted" style={{ fontSize: '1.05rem', fontWeight: 600 }}>Notícia com contexto, educação sem pressa e alertas verificáveis. Abaixo: preços de referência, gráfico configurável e as 12 subpastas do portal.</p>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 14 }}><button className="btn btn-neon" onClick={() => { setPortalFolder(0); document.getElementById('subpastas')?.scrollIntoView({ behavior: 'smooth' }); }}>EXPLORAR SUBPASTAS</button><a href="#colisor" className="btn btn-ghost" style={{ textDecoration: 'none' }}>VER O COLISOR <Zap size={14} /></a></div>
              <p className="small muted" style={{ marginTop: 12, overflowWrap: 'anywhere' }}>{texts.aviso}</p>
            </div>
            <div style={{ minHeight: 220, position: 'relative' }}><img src={studioImg} alt="Estúdio CRYPY NEWS" style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} /><div style={{ position: 'absolute', left: 12, bottom: 12, right: 12, background: 'rgba(0,0,0,.72)', border: `1px solid ${projectedHex}66`, borderRadius: 12, padding: 10, display: 'flex', gap: 10, alignItems: 'center' }}><Avatar src={reporterImg} name="CRYPY Apresentador" color={projectedHex} size={44} /><div><strong>13 CRYPY Apresentador</strong><div className="small muted">Do estúdio para a colmeia — notícia com rosto e contexto.</div></div></div></div>
          </div>
          <div className="grid gap-3 sm:grid-cols-3" style={{ marginTop: 14 }}>
            {(['BTC', 'ETH', 'USDT'] as const).map(k => { const c = COINS[k]; const up = c.change >= 0; return <div key={k} className="neon-card" style={{ padding: 14 }}><div style={{ display: 'flex', justifyContent: 'space-between' }}><strong className="font-orbitron">{k}</strong><span className="small muted">{c.label}</span></div><div className="font-orbitron" style={{ fontSize: 'clamp(1.1rem,5vw,1.55rem)', marginTop: 8, overflowWrap: 'anywhere' }}>${fmtPrice(c.price)}</div><div style={{ color: up ? projectedHex : '#ff5d7a', fontWeight: 700, display: 'flex', gap: 5, alignItems: 'center' }}>{up ? <TrendingUp size={15} /> : <TrendingDown size={15} />} {up ? '▲' : '▼'} {Math.abs(c.change).toFixed(2)}%</div><div className="small muted">Relógio Brasília ao vivo: {fmtBRL(now)}</div></div>; })}
          </div>
          <div id="grafico" className="grid gap-3 lg:grid-cols-[1.6fr_.9fr]" style={{ marginTop: 14, display: vis.grafico ? undefined : 'none' }}>
            <div className="neon-card" style={{ padding: 16 }}>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, justifyContent: 'space-between', alignItems: 'center' }}><h3 className="font-orbitron" style={{ margin: 0 }}>GRÁFICO · {coin}</h3><div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>{(['BTC', 'ETH', 'BNB', 'SOL', 'USDT'] as const).map(k => <button key={k} className="pill" style={{ background: coin === k ? projectedHex : 'transparent', color: coin === k ? '#02150b' : '#fff', fontWeight: 800, cursor: 'pointer' }} onClick={() => setCoin(k)}>{k}</button>)}</div></div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 12, alignItems: 'center' }}>
                <span className="label">TIPO</span>{(['Candles', 'Linha', 'Barras'] as const).map(t => <button key={t} className="pill" style={{ background: chartType === t ? '#38bdf8' : 'transparent', color: chartType === t ? '#02131f' : '#fff', fontWeight: 800, cursor: 'pointer' }} onClick={() => setChartType(t)}>{t}</button>)}
                <span className="label" style={{ marginLeft: 8 }}>ZOOM</span>{[1, 2, 3].map(z => <button key={z} className="pill" style={{ background: zoom === z ? '#a78bfa' : 'transparent', color: zoom === z ? '#170a2e' : '#fff', fontWeight: 800, cursor: 'pointer' }} onClick={() => setZoom(z)}>{z}x</button>)}
                <span className="small muted">Mostrando {visible.length} pontos · {chartType}</span>
              </div>
              <svg viewBox="0 0 600 220" style={{ width: '100%', height: 220, marginTop: 10, background: '#02040a', borderRadius: 12 }} role="img" aria-label={`Gráfico ${chartType} de ${coin}`}>
                {[40, 90, 140, 190].map(y => <line key={y} x1="0" x2="600" y1={y} y2={y} stroke="rgba(255,255,255,.08)" />)}
                {showSupport && [65, 115, 165].map(y => <line key={`sup-${y}`} x1="0" x2="600" y1={y} y2={y} stroke={projectedHex} strokeDasharray="8 6" strokeWidth="1.5" />)}
                {showSupport && <text x="8" y="60" fill={projectedHex} fontSize="11" fontWeight="700">SUPORTE / RESISTÊNCIA — LINHAS DO PAINEL GLOBAL</text>}
                {chartType === 'Linha' ? <polyline points={points} fill="none" stroke={projectedHex} strokeWidth="3" /> : visible.map((v, i) => { const x = (i / Math.max(1, visible.length - 1)) * 580 + 10; const y = 200 - ((v - min) / Math.max(0.00001, max - min)) * 170 - 12; const prev = visible[i - 1] ?? v; const up = v >= prev; return chartType === 'Candles' ? <g key={i}><line x1={x} x2={x} y1={y - 10} y2={y + 10} stroke={up ? projectedHex : '#ff5d7a'} strokeWidth="2" /><rect x={x - 6} y={Math.min(y, y + (up ? -7 : 7))} width="12" height="14" fill={up ? projectedHex : '#ff5d7a'} /></g> : <rect key={i} x={x - 4} y={y} width="8" height={212 - y} fill={up ? '#38bdf8' : '#a78bfa'} />; })}
              </svg>
              <div style={{ display: 'flex', justifyContent: 'space-between' }} className="small muted"><span>Mín. ${fmtPrice(min)}</span><span>Atual ${fmtPrice(COINS[coin].price)}</span><span>Máx. ${fmtPrice(max)}</span></div>
            </div>
            <div className="neon-card neon-card-blue" style={{ padding: 16, display: (showOrderBook && vis.livro) ? undefined : 'none' }}><h3 className="font-orbitron" style={{ margin: 0, display: 'flex', gap: 8, alignItems: 'center' }}><BookOpen size={18} /> LIVRO DE ORDENS · {coin}</h3><p className="small muted">Experiência interativa de fila de compra e venda no Universo Sinergia Quantum.</p><div className="grid grid-cols-2 gap-2"><div><p className="label" style={{ color: '#ff5d7a' }}>VENDA / ASK</p>{orderBook.asks.map(a => <div key={a.price} style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0', borderBottom: '1px solid rgba(255,255,255,.08)' }}><span style={{ color: '#ff8fa3' }}>${fmtPrice(a.price)}</span><span>{a.qty}</span></div>)}</div><div><p className="label">COMPRA / BID</p>{orderBook.bids.map(b => <div key={b.price} style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0', borderBottom: '1px solid rgba(255,255,255,.08)' }}><span style={{ color: '#7dffc4' }}>${fmtPrice(b.price)}</span><span>{b.qty}</span></div>)}</div></div></div>
          </div>
          <h3 id="subpastas" className="font-orbitron" style={{ margin: '24px 0 12px', fontSize: '1.25rem' }}>12 SUBPASTAS DO PORTAL</h3>
          {portalFolder === null ? <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{FOLDERS.map((f, i) => <button key={f.n} className="neon-card" style={{ padding: 16, textAlign: 'left', color: '#fff', cursor: 'pointer' }} onClick={() => setPortalFolder(i)}><div className="font-orbitron" style={{ color: projectedHex }}>{f.n}</div><h4 className="font-orbitron" style={{ margin: '7px 0 5px', overflowWrap: 'anywhere' }}>{texts.pastas[i] || f.t}</h4><p className="small muted" style={{ margin: 0 }}>{f.d}</p><div style={{ marginTop: 10, color: '#38bdf8', fontWeight: 800 }}>ABRIR PÁGINA →</div></button>)}</div> : (
            <div className="neon-card" style={{ padding: 'clamp(14px,4vw,22px)' }}>
              <button className="btn btn-ghost" onClick={() => setPortalFolder(null)}><ChevronLeft size={15} /> VOLTAR PARA AS 12 SUBPASTAS</button>
              <div style={{ display: 'flex', gap: 12, alignItems: 'center', marginTop: 14 }}><span className="font-orbitron" style={{ color: projectedHex, fontSize: '1.4rem' }}>{FOLDERS[portalFolder].n}</span><h3 className="font-orbitron" style={{ margin: 0, fontSize: 'clamp(1.2rem,5vw,1.7rem)', overflowWrap: 'anywhere' }}>{texts.pastas[portalFolder] || FOLDERS[portalFolder].t}</h3></div>
              {[['DESTAQUE', FOLDERS[portalFolder].destaque, projectedHex], ['ARTIGO', FOLDERS[portalFolder].artigo, '#38bdf8'], ['TUTORIAL', FOLDERS[portalFolder].tutorial, '#a78bfa'], ['ALERTA', FOLDERS[portalFolder].alerta, '#ffd166']].map(([label, text, color]) => <div key={label} style={{ marginTop: 14, borderLeft: `4px solid ${color}`, paddingLeft: 12 }}><span className="label" style={{ color }}>{label}</span><p style={{ margin: '5px 0 0', fontSize: '1.05rem', fontWeight: 600, overflowWrap: 'anywhere' }}>{text}</p></div>)}
            </div>
          )}
          <div className="grid gap-3 lg:grid-cols-[1.2fr_.8fr]" style={{ marginTop: 22 }}>
            <div className="neon-card" style={{ padding: 18 }}><h3 className="font-orbitron" style={{ marginTop: 0 }}><Newspaper size={18} /> HISTÓRIA DO CRYPY NEWS · 8 CAPÍTULOS</h3>{CHAPTERS.map(([t, d], i) => <div key={t} style={{ display: 'flex', gap: 12, padding: '11px 0', borderBottom: '1px solid rgba(255,255,255,.08)' }}><span className="font-orbitron" style={{ color: projectedHex, minWidth: 28 }}>{String(i + 1).padStart(2, '0')}</span><div><strong style={{ overflowWrap: 'anywhere' }}>{t}</strong><div className="muted">{d}</div></div></div>)}</div>
            <div className="neon-card neon-card-purple" style={{ padding: 18, display: vis.noticias ? undefined : 'none' }}><h3 className="font-orbitron" style={{ marginTop: 0 }}><Globe size={18} /> NOTÍCIAS DA INTERNET</h3><p className="muted">Pesquisa no Google Notícias — abre em nova aba.</p>{NEWS_COINS.map(c => <a key={c} href={`https://news.google.com/search?q=${encodeURIComponent(c)}%20criptomoeda&hl=pt-BR&gl=BR&ceid=BR:pt-419`} target="_blank" rel="noopener" style={{ display: 'flex', justifyContent: 'space-between', padding: '11px 6px', borderBottom: '1px solid rgba(255,255,255,.09)', color: '#fff', textDecoration: 'none', fontWeight: 700 }}><span>{c} · Notícias</span><span style={{ color: '#38bdf8' }}>Google Notícias ↗</span></a>)}<p className="small muted" style={{ marginTop: 12 }}>A fonte externa abre fora do app. Dentro do portal, o conteúdo editorial é o das 12 subpastas.</p></div>
          </div>
        </section>

        {/* 7 · PONTE */}
        <section id="ponte" style={{ marginTop: 34, display: vis.ponte ? undefined : 'none' }}>
          <SectionHead kicker="CONEXÃO GERAL · 7" title={<>PONTE <span style={{ color: projectedHex }}>COLMEIA</span></>} desc="Conexão geral. Modo REAL quando o servidor local responde; senão, retorno automático para o Modo Simulação." />
          <div className="grid gap-3 lg:grid-cols-[1.1fr_.9fr]">
            <div className="neon-card" style={{ padding: 18 }}>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center' }}><span className="badge" style={{ background: bridgeMode === 'REAL' ? projectedHex : '#ffd166', color: '#02150b', fontWeight: 800 }}>MODO {bridgeMode === 'REAL' ? 'REAL' : 'SIMULAÇÃO'}</span><span className="badge" style={{ border: '1px solid #38bdf8', color: '#c8f0ff' }}><Radio size={13} /> STATUS: {bridgeStatus}</span><span className="badge" style={{ border: '1px solid rgba(255,255,255,.2)' }}>{connectedCount}/13 pontes</span></div>
              <label className="label" style={{ display: 'block', marginTop: 14 }}>WEBSOCKET GERAL</label><input className="input" value={bridge.ws} onChange={e => updateBridge({ ws: e.target.value })} aria-label="WebSocket geral" />
              <label className="label" style={{ display: 'block', marginTop: 10 }}>API</label><input className="input" value={bridge.api} onChange={e => updateBridge({ api: e.target.value })} aria-label="API da colmeia" />
              <label className="label" style={{ display: 'block', marginTop: 10 }}>CHAVE DA PONTE</label><input className="input" type="password" value={bridge.key} onChange={e => updateBridge({ key: e.target.value })} placeholder="Chave geral (salva)" aria-label="Chave da ponte" />
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 14 }}><button className="btn btn-neon" onClick={connectBridge}><Wifi size={14} /> CONECTAR PONTE</button><button className="btn btn-blue" onClick={testBridge}>TESTAR PONTE</button><button className="btn btn-purple" onClick={syncNow}><RefreshCw size={14} /> SINCRONIZAR AGORA</button><button className="btn btn-ghost" onClick={() => { if (bridgeSocket.current) { try { bridgeSocket.current.close(); } catch {} } setBridgeStatus('DESCONECTADO'); setBridgeMode('SIMULAÇÃO'); setBridgeMsg('Ponte desconectada. Colisor continua ligado em Modo Simulação.'); }}>DESCONECTAR PONTE</button></div>
              <p style={{ marginTop: 12, overflowWrap: 'anywhere' }}>{bridgeMsg}</p>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}><button className={`btn ${codeTab === 'node' ? 'btn-neon' : 'btn-ghost'}`} onClick={() => setCodeTab('node')}><Code2 size={14} /> CÓDIGO DA PONTE · NODE.JS</button><button className={`btn ${codeTab === 'python' ? 'btn-neon' : 'btn-ghost'}`} onClick={() => setCodeTab('python')}>PYTHON</button></div>
            </div>
            <div className="neon-card" style={{ padding: 18 }}><h3 className="font-orbitron" style={{ marginTop: 0 }}><Send size={16} /> FILA DE EVENTOS JSON · ÚLTIMOS 10</h3>{bridgeEvents.length === 0 ? <p className="muted">Nenhum evento ainda. Deixe o colisor girar ou clique em SINCRONIZAR AGORA.</p> : bridgeEvents.map((e, i) => <pre key={i} style={{ background: '#02040a', padding: 10, borderRadius: 10, fontSize: '.78rem', border: `1px solid ${projectedHex}33` }}>{JSON.stringify(e, null, 2)}</pre>)}</div>
          </div>
          <div className="neon-card" style={{ padding: 18, marginTop: 14 }}><h3 className="font-orbitron" style={{ marginTop: 0 }}><Code2 size={18} /> CÓDIGO DA PONTE · {codeTab === 'node' ? 'NODE.JS' : 'PYTHON'}</h3>
            <p className="muted">Passo a passo: 1) Salve o código abaixo. 2) Instale a dependência indicada. 3) Rode o servidor. 4) Volte aqui, confira o endpoint <code>ws://localhost:8765/...</code> e clique em CONECTAR. As rotas são <code>/ia01</code> até <code>/ia13</code> e <code>/colmeia</code>.</p>
            {codeTab === 'node' ? <pre style={{ background: '#02040a', padding: 14, borderRadius: 12, fontSize: '.82rem' }}>{`// Node.js — npm install ws
const WebSocket = require('ws');
const wss = new WebSocket.Server({ port: 8765 });
wss.on('connection', (ws, req) => {
  const rota = new URL(req.url, 'http://localhost').pathname;
  console.log('Conectou:', rota);
  ws.send(JSON.stringify({ type: 'hello', rota, hora: new Date().toISOString() }));
  ws.on('message', (raw) => {
    const msg = JSON.parse(raw.toString());
    if (msg.type === 'ping') ws.send(JSON.stringify({ type: 'pong', ts: msg.ts }));
    if (msg.type === 'sync') console.log('Sync:', msg);
  });
});
console.log('Ponte ligada em ws://localhost:8765 — rotas /ia01.. /ia13 e /colmeia');`}</pre> : <pre style={{ background: '#02040a', padding: 14, borderRadius: 12, fontSize: '.82rem' }}>{`# Python — pip install websockets
import asyncio, json
from websockets.server import serve
from urllib.parse import urlparse
async def handler(ws):
    rota = urlparse(ws.path).path
    print('Conectou:', rota)
    await ws.send(json.dumps({"type": "hello", "rota": rota}))
    async for raw in ws:
        msg = json.loads(raw)
        if msg.get("type") == "ping":
            await ws.send(json.dumps({"type": "pong", "ts": msg.get("ts")}))
async def main():
    async with serve(handler, "localhost", 8765):
        print("Ponte ligada em ws://localhost:8765")
        await asyncio.Future()
asyncio.run(main())`}</pre>}
            <p className="small muted">O servidor acima responde <code>ping → pong</code> com o mesmo timestamp, por isso o TESTAR mede ms de verdade. Sem servidor, o app usa o Modo Simulação e nada trava.</p>
          </div>
        </section>

        {/* 8 · GUARDIÕES */}
        <section id="guardioes" style={{ marginTop: 34 }}>
          <SectionHead kicker="ENERGIA VIVA · 8" title={<>GUARDIÕES <span style={{ color: projectedHex }}>RGB</span></>} desc="5 cards com fotos reais. Clicar aplica a cor e a energia do guardião em todo o sistema: portal, colisor, comeia e conectores." />
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {RGB_GUARDIANS.map(g => (
              <button key={g.id} onClick={() => applyGuardian(g)} aria-pressed={selectedGuardian === g.id} className="neon-card" style={{ padding: 0, overflow: 'hidden', textAlign: 'left', color: '#fff', cursor: 'pointer', borderColor: selectedGuardian === g.id ? g.color : undefined, boxShadow: selectedGuardian === g.id ? `0 0 24px ${g.color}66` : undefined }}>
                {g.id === 'nucleo' ? <NucleusConvergence alt={g.name} active style={{ width: '100%', height: 190 }} /> : <img src={g.img} alt={g.name} style={{ width: '100%', height: 190, objectFit: 'cover', display: 'block' }} />}
                <div style={{ padding: 14 }}><div style={{ display: 'flex', gap: 8, alignItems: 'center' }}><span style={{ width: 20, height: 20, borderRadius: '50%', background: g.color, border: '1px solid #fff', flexShrink: 0 }} /><h4 className="font-orbitron" style={{ margin: 0, fontSize: '.9rem', overflowWrap: 'anywhere' }}>{g.name}</h4></div><p className="small muted" style={{ margin: '5px 0 0' }}>{g.title}</p><div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 9 }}>{g.stats.map(s => <span key={s} className="pill" style={{ borderColor: `${g.color}88` }}>{s}</span>)}</div><div style={{ marginTop: 10, color: '#38bdf8', fontWeight: 800, fontSize: '.8rem' }}>{selectedGuardian === g.id ? 'GUARDIÃO APLICADO ✓' : 'APLICAR COR DESTE GUARDIÃO →'}</div></div>
              </button>
            ))}
          </div>
          <div className="neon-card" style={{ padding: 16, marginTop: 14, display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
            <span style={{ width: 34, height: 34, borderRadius: '50%', background: projectedHex, border: '2px solid #fff', boxShadow: `0 0 18px ${projectedHex}`, flexShrink: 0 }} />
            <div style={{ flex: 1, minWidth: 0 }}><strong style={{ overflowWrap: 'anywhere' }}>COR ATUAL DO SISTEMA: {projectedHex} · {projectedRgbText}</strong><div className="small muted">FUSÕES {rgbFusions.toLocaleString('pt-BR')} · A cor do guardião escolhido vira a energia de tudo.</div></div>
            <a href="#rgb" className="btn btn-neon" style={{ textDecoration: 'none' }}>VOLTAR AO PAINEL RGB</a>
          </div>
        </section>
      </main>
      {rgbFullscreen && (
        <div style={{ position: 'fixed', inset: 0, overflowY: 'auto', background: '#000', zIndex: 100 }} className="pt-[max(1rem,var(--safe-area-inset-top))]">
          <div style={{ minHeight: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem 1rem 2rem' }}>
            <div style={{ width: 'min(1100px, 100%)' }}>
              <div style={{ display: 'flex', gap: 8, justifyContent: 'space-between', alignItems: 'center', marginBottom: 12, flexWrap: 'wrap' }}><strong className="font-orbitron" style={{ overflowWrap: 'anywhere' }}>PROJEÇÃO EM TELA CHEIA · {modeLabel[rgbMode]}</strong><button className="btn btn-neon" onClick={() => setRgbFullscreen(false)}><X size={15} /> FECHAR TELA CHEIA</button></div>
              <div style={{ minHeight: '62vh' }}>{rgbProjection}</div>
              <p style={{ textAlign: 'center', fontWeight: 700, marginTop: 14, overflowWrap: 'anywhere' }}>{projectedHex} · {projectedRgbText} · {projectedHslText} · FUSÕES {rgbFusions.toLocaleString('pt-BR')}</p>
            </div>
          </div>
        </div>
      )}
      <footer style={{ borderTop: `1px solid ${projectedHex}66`, padding: '16px 14px 22px', textAlign: 'center' }}>
        <p className="font-orbitron" style={{ margin: 0, letterSpacing: '.08em' }}>RGB-QUANTUM · SINERGIA QUANTUM · FUSÃO REAL</p>
        <p className="small muted" style={{ margin: '6px 0 0' }}>Portal + Colisor + Comeia + 13 Sentinelas + Ponte Colmeia + RGB · Uma página, em sequência, sempre ativa. Cor atual {projectedHex} · FUSÕES {rgbFusions.toLocaleString('pt-BR')}. Não é recomendação financeira. <Cpu size={12} /> <Shield size={12} /> <Brain size={12} /></p>
      </footer>
    </div>
  );
}
