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
test("barramento distribui envelope aos 13 perfis sem simular inferência",()=>{const bus=createBus(registry);let received=null;bus.subscribe(e=>received=e);const e=bus.dispatch("auditar a colmeia",createRouter(registry).route("auditar a colmeia"));assert.equal(e.recipientCount,13);assert.equal(e.recipients.length,13);assert.equal(e.generativeInference,false);assert.equal(e.modelInvocations,0);assert.equal(received.id,e.id);assert.equal(bus.status().registeredProfiles,13);assert.equal(bus.status().connectedProfiles,0);assert.equal(bus.status().profileBusAvailable,true);assert.equal(bus.status().modelEndpointsConnected,0);assert.equal(e.profileDelivery,"logical_broadcast_not_agent_delivery");});

const {getTimes,zones,getTime}=require("../world-clock.js");
test("relógio mundial expõe seis fusos e horários válidos",()=>{const t=getTimes(new Date("2026-11-22T12:00:00Z"));assert.equal(zones.length,6);assert.equal(t.br.timeZone,"America/Sao_Paulo");assert.equal(t.utc.timeZone,"UTC");for(const z of zones){assert.match(t[z.id].time,/^[0-9]{2}:[0-9]{2}:[0-9]{2}$/);}});

test("API global do relógio resolve o fuso por identificador",()=>{const value=getTime("America/Sao_Paulo");assert.equal(value.timeZone,"America/Sao_Paulo");assert.equal(typeof value.time,"string");});

const babyConsole=await readFile(new URL("../chatboot-baby-ia.html",import.meta.url),"utf8");
test("painel BABY usa Bearer token e bloqueia endpoints de agentes ausentes",()=>{assert.match(babyConsole,/\/api\/status/);assert.match(babyConsole,/babyApi\("\/api\/ledger"\)/);assert.match(babyConsole,/Destino do CRYPY SERVER não autorizado/);assert.match(babyConsole,/sessionStorage\.removeItem\("crypy_server_token"\)/);assert.match(babyConsole,/protectedCheck\.data\.capabilities/);assert.match(babyConsole,/API protegida \(\/api\/ledger\): ACESSO AUTORIZADO/);assert.doesNotMatch(babyConsole,/#colmeia-console #baby-live-panel\{display:none!important\}/);assert.match(babyConsole,/Authorization="Bearer "/);assert.match(babyConsole,/sessionStorage\.setItem\("crypy_server_token"/);assert.match(babyConsole,/\/api\/agents\/run.*não está implementado/s);assert.doesNotMatch(babyConsole,/babyApi\("\/api\/agents\/(status|plan|run)"/);assert.doesNotMatch(babyConsole,/babyApi\("\/api\/bridge\/status"/);assert.doesNotMatch(babyConsole,/id="baby-run-agents"|id="baby-cost-confirm"/);assert.doesNotMatch(babyConsole,/new Function\s*\(|Function\s*\(/);});
test("script de conexão do painel tem sintaxe válida",()=>{const script=[...babyConsole.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)].find(([,attrs,code])=>!/\bsrc\s*=/.test(attrs)&&code.includes("function babyApiBase"));assert.ok(script,"script de conexão BABY não encontrado");new vm.Script(script[2]);});
