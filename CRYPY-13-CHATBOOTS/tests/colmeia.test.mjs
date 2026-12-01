import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { createRequire } from "node:module";
import vm from "node:vm";
const require=createRequire(import.meta.url);
const {createRouter,validateRegistry}=require("../baby-core/orchestrator.js");
const registry=JSON.parse(await readFile(new URL("../config/agents.json",import.meta.url),"utf8"));
test("catálogo contém exatamente as 13 identidades oficiais",()=>{assert.equal(registry.agents.length,13);assert.equal(new Set(registry.agents.map(a=>a.id)).size,13);assert.deepEqual(registry.agents.map(a=>a.id).sort(),["alice","dola","chat","mini","nexus","svt","union","hera","cosmos","bnb","crypycoin","icp","shiba-inu"].sort());assert.equal(registry.systemParticipants,15);assert.equal(registry.participants.core,"baby");assert.equal(registry.participants.defense,"lucy");assert.equal(validateRegistry(registry),true);});
test("BABY e LUCY ficam fora dos 13; NEXUS coordena o Conselho",()=>{const router=createRouter(registry);const r=router.route("");assert.equal(r.orchestrator.id,"baby");assert.equal(r.coordinator.id,"nexus");assert.equal(r.defenseAuthority.id,"lucy");assert.equal(router.list().some(a=>a.id==="baby"||a.id==="lucy"),false);assert.equal(router.list().length,13);});
test("pesquisa encaminha para ALICE",()=>{assert.equal(createRouter(registry).route("pesquisar fontes e documentar conhecimento").primary.id,"alice");});
test("conversa e diálogo encaminham para CHAT",()=>{assert.equal(createRouter(registry).route("conversa e diálogo").primary.id,"chat");});
test("armazenamento seguro encaminha para ICP",()=>{assert.equal(createRouter(registry).route("armazenamento seguro e rede distribuída").primary.id,"icp");});
test("criação visual encaminha para DOLA",()=>{assert.equal(createRouter(registry).route("criar imagem e design").primary.id,"dola");});

test("roteador nunca executa e sinaliza ações sensíveis",()=>{const r=createRouter(registry).route("excluir e sobrescrever arquivo");assert.equal(r.executionAllowed,false);assert.equal(r.requiresHumanApproval,true);});
test("cada pasta possui um profile.json coerente com o catálogo",async()=>{for(const a of registry.agents){const p=JSON.parse(await readFile(new URL("../"+a.profilePath,import.meta.url),"utf8"));assert.equal(p.id,a.id);assert.equal(p.name,a.name);}});

const {createBus}=require("../collaboration-bus.js");
test("barramento distribui envelope aos 13 perfis sem simular inferência",()=>{const bus=createBus(registry);let received=null;bus.subscribe(e=>received=e);const e=bus.dispatch("auditar a colmeia",createRouter(registry).route("auditar a colmeia"));assert.equal(e.recipientCount,13);assert.equal(e.recipients.length,13);assert.equal(e.generativeInference,false);assert.equal(e.modelInvocations,0);assert.equal(received.id,e.id);assert.equal(bus.status().connectedProfiles,13);assert.equal(bus.status().modelEndpointsConnected,0);});

const {getTimes,zones,getTime}=require("../world-clock.js");
test("relógio mundial expõe seis fusos e horários válidos",()=>{const t=getTimes(new Date("2026-11-22T12:00:00Z"));assert.equal(zones.length,6);assert.equal(t.br.timeZone,"America/Sao_Paulo");assert.equal(t.utc.timeZone,"UTC");for(const z of zones){assert.match(t[z.id].time,/^[0-9]{2}:[0-9]{2}:[0-9]{2}$/);}});

test("API global do relógio resolve o fuso por identificador",()=>{const value=getTime("America/Sao_Paulo");assert.equal(value.timeZone,"America/Sao_Paulo");assert.equal(typeof value.time,"string");});

const babyConsole=await readFile(new URL("../chatboot-baby-ia.html",import.meta.url),"utf8");
test("painel BABY chama API autenticada e mantém custo sob confirmação",()=>{assert.match(babyConsole,/\/api\/agents\/status/);assert.match(babyConsole,/\/api\/agents\/plan/);assert.match(babyConsole,/\/api\/agents\/run/);assert.match(babyConsole,/confirmCost:true/);assert.doesNotMatch(babyConsole,/new Function\s*\(|Function\s*\(/);});
test("todos os scripts inline do painel têm sintaxe válida",()=>{const scripts=[...babyConsole.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)].filter(([,attrs])=>{if(/\bsrc\s*=/.test(attrs))return false;const typeMatch=attrs.match(/\btype=["']([^"']+)["']/i);const type=typeMatch?typeMatch[1].toLowerCase():"";return !type||type==="module"||type==="text/javascript"||type==="application/javascript";}).map(([,attrs,code])=>code).filter(code=>code.trim());for(const code of scripts)new vm.Script(code);});
