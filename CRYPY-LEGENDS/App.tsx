import React, { useEffect, useRef, useState } from 'react';
import { Play, Users, BookOpen, Trophy, ShoppingBag, ChevronRight, Swords, Shield, Zap, Heart, Coins, Clock, Target, Map as MapIcon, Crown, Sparkles, X, Home, ArrowLeft, Skull, Flame, Droplets, Wind, Eye, RotateCcw } from 'lucide-react';
import img1 from 'container:///mnt/data/src/assets/a680b405ed0a50ab-img-u7532959473372410990-9.webp';
import img2 from 'container:///mnt/data/src/assets/0dc24ec8e374be48-img-u7532959473372410990-4.webp';
import img3 from 'container:///mnt/data/src/assets/53ea0c1004abbeda-img-u7532959473372410990-2.webp';
import img4 from 'container:///mnt/data/src/assets/4ec76ca14cc17b31-img-u7532959473372410990-8.webp';
import img5 from 'container:///mnt/data/src/assets/3ee034e4c606828b-img-u7532959473372410990-1.webp';
import img6 from 'container:///mnt/data/src/assets/77a7f3c88bf36a14-img-u7532959473372410990-6.webp';
import img7 from 'container:///mnt/data/src/assets/ac2b97d1f0a00b0d-img-u7532959473372410990-3.webp';
import img8 from 'container:///mnt/data/src/assets/2a43ba46a131a0e4-img-u7532959473372410990-7.webp';
import img9 from 'container:///mnt/data/src/assets/0e3a74a971f3593f-img-u7532959473372410990-5.webp';
import imgHera from 'container:///mnt/data/src/assets/6754a2fb676bbf8c-img-u7532960767694711143-1.webp';
import imgInfynyt from 'container:///mnt/data/src/assets/63e8ad1ad7b83935-img-u7532960767694711143-6.webp';
import imgNexusHarmony from 'container:///mnt/data/src/assets/6424da7d0b083fe0-img-u7532960767694711143-2.webp';
import imgBabyIA from 'container:///mnt/data/src/assets/397e5b189072688d-img-u7532960767694711143-7.webp';
import imgLucy from 'container:///mnt/data/src/assets/80973d8c6626532c-img-u7532960767694711143-9.webp';
import imgCosmos from 'container:///mnt/data/src/assets/ade789bc9c115bf0-img-u7532960767694711143-4.webp';
import imgCrypyWeb from 'container:///mnt/data/src/assets/0d2830e66cd383f8-img-u7532960767694711143-5.webp';
import imgUnion from 'container:///mnt/data/src/assets/157d88eb2719606b-img-u7532960767694711143-3.webp';
import imgUnion2 from 'container:///mnt/data/src/assets/d131ebeab08e35ea-img-u7532960767694711143-8.webp';
import imgSylara from 'container:///mnt/data/src/assets/18a6fe36ebb3a673-img-u7532964651651623236-3.jpg';
import imgSquad from 'container:///mnt/data/src/assets/243e95cc192a1e2b-img-u7532964651651623236-6.jpg';
import imgMobile from 'container:///mnt/data/src/assets/ad0e1d720ca68602-img-u7532964651651623236-1.jpg';
import imgEldrin from 'container:///mnt/data/src/assets/35b2bbf1a31b574a-img-u7532964651651623236-4.jpg';
import imgBattle from 'container:///mnt/data/src/assets/06418ac1c56b62fd-img-u7532964651651623236-7.jpg';
import imgNyxar from 'container:///mnt/data/src/assets/0f656ac4dcd01c01-img-u7532964651651623236-9.jpg';
import imgLumi from 'container:///mnt/data/src/assets/77a01c611b8cf6f4-img-u7532964651651623236-8.jpg';
import imgGoldenTower from 'container:///mnt/data/src/assets/ea19a4d1a086f1c4-img-u7532964651651623236-5.jpg';
import imgItems from 'container:///mnt/data/src/assets/c318f59df9ec937d-img-u7532964651651623236-2.jpg';
import imgMobileHud from 'container:///mnt/data/src/assets/2ffff2e66589d20f-img-u7532965651669401784-4.jpg';
import imgKael from 'container:///mnt/data/src/assets/0d2d00008af60ef2-img-u7532965651669401784-5.jpg';
import imgValla from 'container:///mnt/data/src/assets/ae6d9d38c638215e-img-u7532965651669401784-8.jpg';
import imgAurion from 'container:///mnt/data/src/assets/f76b185f9ff019c3-img-u7532965651669401784-9.jpg';
import imgFloresta from 'container:///mnt/data/src/assets/793497194930c86b-img-u7532965651669401784-2.jpg';
import imgArenaCelestial from 'container:///mnt/data/src/assets/d337d54cf8a4d030-img-u7532965651669401784-6.jpg';
import imgArenaDourada from 'container:///mnt/data/src/assets/f789e8903b7cf46e-img-u7532965651669401784-1.jpg';
import imgSelvaFogo from 'container:///mnt/data/src/assets/53e3bb991715aafb-img-u7532965651669401784-7.jpg';
import imgAegis from 'container:///mnt/data/src/assets/832a17301ddf353d-img-u7532965651669401784-3.jpg';
import imgDragonForest from 'container:///mnt/data/src/assets/d0190a17b95c3770-img-u7532967415077380750-1.jpg';
import imgYouWin from 'container:///mnt/data/src/assets/99c908dc7e4e1f2b-img-u7532967415077380750-3.jpg';
import imgSeraphina from 'container:///mnt/data/src/assets/3f9753ce4f1b5106-img-u7532967415077380750-8.jpg';
import imgIgnara from 'container:///mnt/data/src/assets/05ab7d8d09d70fa7-img-u7532967415077380750-4.jpg';
import imgTopDown from 'container:///mnt/data/src/assets/9a0e04926cdbc2d4-img-u7532967415077380750-2.jpg';
import imgMushroom from 'container:///mnt/data/src/assets/f5b291ffd4d4234c-img-u7532967415077380750-6.jpg';
import imgTemplo from 'container:///mnt/data/src/assets/680122c9c8ad7bc1-img-u7532967415077380750-9.jpg';
import imgCastle from 'container:///mnt/data/src/assets/0d0da06151303ee1-img-u7532967415077380750-5.jpg';
import imgTeamfight from 'container:///mnt/data/src/assets/4fe5a7633f1c1470-img-u7532967415077380750-7.jpg';
import imgClanDola from 'container:///mnt/data/src/assets/4b39daa9bedbb315-img-u7532976188372572827-3.webp';
import imgClanAlice from 'container:///mnt/data/src/assets/4933fcc2489cd88d-img-u7532976188372572827-5.webp';
import imgClanNexus from 'container:///mnt/data/src/assets/c8365b7682cb7e5a-img-u7532976188372572827-1.webp';
import imgClanMini from 'container:///mnt/data/src/assets/9668cc400a32de17-img-u7532976188372572827-4.webp';
import imgClanChat from 'container:///mnt/data/src/assets/d024984630b5da16-img-u7532976188372572827-2.webp';

type Skill={key:string;name:string;desc:string;dmg:number;cd:number;effect:string};
type Hero={id:number;name:string;title:string;color:string;role:string;rarity:string;atk:number;def:number;spd:number;hp:number;desc:string;img:string;skills:Skill[]};
type Clan={id:string;name:string;element:string;color:string;logic:string;advantage:string;weakness:string;bonusName:string;bonusDesc:string;heroes:string[];quote:string;img:string;atkFactor:number;rFactor:number;bAdd:number;hpMult:number;speedMult:number;defMult:number;healMult:number};
const CLANS:Clan[]=[
{id:'dola',name:'CLÃ DOLA',element:'Azul — Água / Tecnologia',color:'#2b7bff',logic:'Controle e precisão.',advantage:'+20% redução de dano (R maior na fórmula), +15% velocidade, habilidades de controle duram +0.5s.',weakness:'−15% dano físico, −10% vida máxima.',bonusName:'Escudo de Maré',bonusDesc:'A cada 20s ganha escudo de 80.',heroes:['ALCE CELSIUS','OLHO ABISSO'],quote:'A maré decide a batalha.',img:imgClanDola,atkFactor:0.85,rFactor:1.2,bAdd:0,hpMult:0.9,speedMult:1.15,defMult:1.2,healMult:1},
{id:'alice',name:'CLÃ ALICE',element:'Verde — Natureza / Cura',color:'#2fe07a',logic:'Cura e regeneração.',advantage:'+25% cura recebida, +20% regeneração, revive 1x por partida com 30% HP se morrer após 10min.',weakness:'−15% dano mágico, −10% velocidade de ataque.',bonusName:'Semente da Colmeia',bonusDesc:'Aliados próximos curam 15 HP/s.',heroes:['BABY CONSTRUTORA','NEXUS VERDE'],quote:'A colmeia floresce.',img:imgClanAlice,atkFactor:0.85,rFactor:1,bAdd:0,hpMult:1,speedMult:1,defMult:1,healMult:1.25},
{id:'nexus',name:'CLÃ NEXUS',element:'Branco — Luz / Defesa',color:'#f5f7ff',logic:'Tanque e proteção.',advantage:'+30% vida máxima, +25% defesa (B maior na fórmula), imune a primeiro atordoamento a cada 60s.',weakness:'−20% velocidade de movimento, −15% dano.',bonusName:'Muralha Branca',bonusDesc:'Torres próximas ganham +20% defesa.',heroes:['REI DOURADO','DRAGÃO INFERNAL'],quote:'Ninguém passa.',img:imgClanNexus,atkFactor:0.85,rFactor:1,bAdd:2.5,hpMult:1.3,speedMult:0.8,defMult:1.25,healMult:1},
{id:'mini',name:'CLÃ MINI',element:'Roxo — Sombra / Magia',color:'#b46cff',logic:'Magia e furtividade.',advantage:'+30% dano mágico, +20% penetração, invisível por 2s após abate.',weakness:'−25% vida máxima, −15% defesa.',bonusName:'Véu Roxo',bonusDesc:'Dano do primeiro ataque após sair da selva +40%.',heroes:['LOBO SOMBRIO','RAPOSA ILUSÃO'],quote:'Você não me vê até ser tarde.',img:imgClanMini,atkFactor:1.3,rFactor:1,bAdd:0,hpMult:0.75,speedMult:1,defMult:0.85,healMult:1},
{id:'chat',name:'CLÃ CHAT',element:'Vermelho — Fogo / Ataque',color:'#ff4d5e',logic:'Dano explosivo.',advantage:'+30% dano físico, +20% velocidade de ataque, queima inimigos 15 dano/s por 3s.',weakness:'−20% defesa, −15% vida máxima.',bonusName:'Fúria Vermelha',bonusDesc:'Abaixo de 30% HP ganha +25% dano.',heroes:['SHIBA VELOZ','ARANHA TEIA'],quote:'O fogo não perdoa.',img:imgClanChat,atkFactor:1.3,rFactor:1,bAdd:0,hpMult:0.85,speedMult:1,defMult:0.8,healMult:1},
];
const CLAN_COUNTERS=[
{winner:'DOLA',loser:'CHAT',reason:'Água apaga fogo'},
{winner:'CHAT',loser:'ALICE',reason:'Fogo queima natureza'},
{winner:'ALICE',loser:'NEXUS',reason:'Natureza rompe muralha'},
{winner:'NEXUS',loser:'MINI',reason:'Luz revela sombra'},
{winner:'MINI',loser:'DOLA',reason:'Sombra confunde água'},
];
const clanForHero=(name:string)=>CLANS.find(c=>c.heroes.includes(name))||null;
const clanById=(id:string)=>CLANS.find(c=>c.id===id)||CLANS[0];
type RealEngine={id:string;name:string;lang:string;render:string;net:string;license:string;bestFor:string;pros:string[];cons:string[];plugins:string[];perf:string};
const REAL_ENGINES:RealEngine[]=[
{id:'unity',name:'Unity 6000 (LTS)',lang:'C#',render:'URP / HDRP',net:'Netcode for GameObjects • Fish-Net • Mirror • Photon Fusion',license:'Grátis até receita limite, depois por assento',bestFor:'PC + Mobile — escolha recomendada do CRYPY-LEGENDS',pros:['Mesma base de código para PC e celular','URP leve: 60 FPS em celular intermediário','Maior loja de plugins e tutoriais','Build rápido e Addressables para skins/mapas'],cons:['Netcode padrão exige servidor dedicado para ranked','HDRP pesa em celular — usar só no PC'],plugins:['Fish-Net (netcode autoritativo)','Mirror (alternativa open-source)','DOTween (animações)','Odin Inspector (ferramentas)','FMOD (áudio)'],perf:'Alvo: 60 FPS • ≤ 120 draw calls • ≤ 1,5 ms de netcode/tick'},
{id:'unreal',name:'Unreal Engine 5.5',lang:'C++ / Blueprints',render:'Nanite + Lumen',net:'Replication nativa • GAS (Gameplay Ability System)',license:'Grátis até US$ 1 mi de receita, depois 5% de royalty',bestFor:'PC / console com visual de ponta',pros:['GAS já resolve cooldown, custo, buff e stack de habilidades','Replication e predição prontas','Niagara para VFX de ultimates','Lyra como referência de shooter/MOBA'],cons:['Build e tamanho de jogo maiores','Curva de C++ mais alta para time pequeno','Lumen/Nanite pesam em celular'],plugins:['Gameplay Ability System (GAS)','Lyra (projeto-base)','Niagara (partículas)','MetaSounds / Wwise (áudio)','Common UI'],perf:'Alvo PC: 60 FPS • Nanite em malhas de heróis • Lumen em modo baixo'},
{id:'godot',name:'Godot 4.3',lang:'GDScript / C#',render:'Forward+ / Mobile',net:'ENet multiplayer • Nakama (lobby/ranked)',license:'MIT — 100% gratuito, sem royalty',bestFor:'Protótipo rápido e time indie',pros:['Motor leve e abertura instantânea','Cena = mapa, herói, torre — fácil de prototipar','Sem royalty nem conta obrigatória','Exporta para PC, web e mobile'],cons:['Menos plugins prontos de MOBA','Netcode exige mais código manual','Ferramentas de arte menores que Unity/Unreal'],plugins:['Nakama (contas, lobby, ranked)','GDExtension (C++ quando precisar)','Godot Steam (PC)','Terrain3D (mapa)'],perf:'Alvo: 60 FPS • Forward+ no PC • Mobile renderer no celular'},
];
const REAL_PLUGINS=[
{cat:'REDE / MULTIPLAYER',name:'Fish-Net (Unity)',what:'Netcode autoritativo com predição, reconciliação e lag compensation.',use:'Partida 5v5 com servidor autoritativo — o cliente nunca decide dano.'},
{cat:'REDE / MULTIPLAYER',name:'Photon Fusion (Unity)',what:'Servidor hospedado, tick compartilhado e rollback.',use:'Ranqueada rápida sem montar servidor próprio no início.'},
{cat:'REDE / MULTIPLAYER',name:'Mirror (Unity)',what:'Netcode open-source com NetworkManager e sync de variáveis.',use:'Protótipo e salas personalizadas.'},
{cat:'HABILIDADES',name:'Gameplay Ability System — GAS (Unreal)',what:'Ability, Attribute, Gameplay Effect e Gameplay Tag em um sistema só.',use:'QWER + Supremo: custo, cooldown, buff, stack e cancelamento.'},
{cat:'HABILIDADES',name:'Ability System próprio (Unity)',what:'ScriptableObjects para cada habilidade + efeitos com duração.',use:'Mesma ideia do GAS, em C#, quando o projeto fica no Unity.'},
{cat:'IA / BOTS',name:'Behavior Designer / NodeCanvas',what:'Árvore de comportamento para bots de lane, selva e teamfight.',use:'Bots que farmam, recuam com HP baixo e focam torre.'},
{cat:'IA / BOTS',name:'A* Pathfinding Project',what:'Grade de navegação com obstáculos dinâmicos.',use:'Minions e bots desviando de torres e monstros.'},
{cat:'ÁUDIO',name:'FMOD / Wwise',what:'Áudio adaptativo com eventos, mix e oclusão.',use:'Ultimate, abate, torre e dragão com mix diferente por evento.'},
{cat:'ANIMAÇÃO / VFX',name:'DOTween + Niagara / VFX Graph',what:'Tween de movimento e partículas GPU.',use:'Dash, escudo, veneno e explosão do Supremo.'},
{cat:'BACKEND / RANKED',name:'Nakama / PlayFab',what:'Contas, lobby, matchmaking, ranked e inventário.',use:'Fila 5v5, MMR, temporadas e skins — sem reinventar backend.'},
{cat:'ANTI-CHEAT',name:'Easy Anti-Cheat / validação no servidor',what:'Cliente só envia intenção; servidor valida posição, dano e ouro.',use:'Nenhum dano, ouro ou cooldown é confiável se vier do cliente.'},
];
const MOBA_RULES=[
{title:'TORRE — AGGRO REAL',detail:'Torre ataca minion primeiro. Se um herói inimigo atacar um herói aliado embaixo da torre, a torre troca o alvo para ele por 3s. Sair do alcance limpa o aggro.',on:'Torre troca alvo para herói agressor'},
{title:'LAST-HIT — SÓ QUEM MATA GANHA OURO',detail:'Ouro de minion e de monstro vai só para quem deu o golpe final. Quem estava perto ganha XP dividido. Assistir sem last-hit não dá ouro.',on:'Ouro só no golpe final'},
{title:'FOG OF WAR — VISÃO REAL',detail:'Você só vê inimigo perto de aliado, minion, torre ou sentinela. Inimigo no mato (bush) some até alguém entrar ou revelar. O minimapa mostra só o que o time enxerga.',on:'Inimigo fora da visão some do mapa'},
{title:'RECALL INTERROMPÍVEL',detail:'Recall canaliza 3s. Levar dano ou se mover cancela. Na base, HP e mana voltam. Recall é decisão, não fuga grátis.',on:'Dano cancela o Recall'},
{title:'RESPAWN ESCALONADO',detail:'Tempo fora = 5s + 2s por nível. Morrer no nível 18 custa 41s fora da luta. Morrer cedo custa pouco.',on:'5 + 2 × nível'},
{title:'SELVAS E OBJETIVOS COM TIMER',detail:'Monstros renascem em 45s. Dragão aparece aos 5min e renasce em 5min. Quem controla objetivo ganha buff para o time todo.',on:'Dragão 5:00 • Renascimento 45s'},
{title:'MANA E COOLDOWN POR HABILIDADE',detail:'Cada habilidade tem custo e cooldown próprios. Sem mana, a skill trava. Cooldown Reduction tem teto de 40% — igual ao GDD.',on:'Custo próprio por skill'},
{title:'DANO COM A FÓRMULA OFICIAL',detail:'D = max(0, A × (1 − R) − B). Defesa reduz percentual, bloqueio subtrai fixo. Escudo absorve antes do HP.',on:'Fórmula CORE 001'},
];
const BUSHES=[{x:300,y:380,w:120,h:90},{x:480,y:430,w:120,h:90},{x:300,y:620,w:120,h:90},{x:480,y:180,w:120,h:90}];
const HEROES:Hero[]=[
{id:1,name:'ALICE',title:'Infoneer',color:'#2fe07a',role:'Maga / Suporte',rarity:'Épica',atk:92,def:58,spd:82,hp:540,desc:'Pesquisa, conexões e evolução. Controla o ritmo da luta com conhecimento da Colmeia.',img:img1,skills:[{key:'Q',name:'Pulso Infoneer',desc:'Disparo de informação que causa dano.',dmg:70,cd:6,effect:'damage'},{key:'W',name:'Rede de Conexões',desc:'Cura o alvo aliado mais próximo.',dmg:0,cd:10,effect:'heal'},{key:'E',name:'Evolução',desc:'Aumenta velocidade e dano por 5s.',dmg:0,cd:12,effect:'buff'},{key:'R',name:'Mente da Colmeia',desc:'Explosão em área ao redor de ALICE.',dmg:160,cd:60,effect:'aoe'}]},
{id:2,name:'CRYPY COIN',title:'Crystal Warden',color:'#38e1ff',role:'Mago',rarity:'Lendária',atk:108,def:52,spd:78,hp:500,desc:'Guardião do cristal verde. Abre portais e transforma ouro em poder.',img:img2,skills:[{key:'Q',name:'Rainbow Portal',desc:'Portal que causa dano em linha.',dmg:85,cd:6,effect:'damage'},{key:'W',name:'Escudo de Cristal',desc:'Escudo que absorve dano.',dmg:0,cd:11,effect:'shield'},{key:'E',name:'Fragmento Verde',desc:'Dano em área pequena.',dmg:95,cd:9,effect:'aoe'},{key:'R',name:'Colapso de Cristal',desc:'Grande explosão em área.',dmg:210,cd:65,effect:'aoe'}]},
{id:3,name:'CRYPY',title:'Void Stinger',color:'#b46cff',role:'Assassino',rarity:'Épica',atk:128,def:48,spd:98,hp:480,desc:'Vem do vazio. Entra, explode a nebulosa e some antes da resposta.',img:img3,skills:[{key:'Q',name:'Nebula Burst',desc:'Explosão de nebulosa em área.',dmg:100,cd:7,effect:'aoe'},{key:'W',name:'Ferrão do Vazio',desc:'Dano alto em alvo único.',dmg:120,cd:8,effect:'damage'},{key:'E',name:'Dash do Vazio',desc:'Avança rápido na direção do movimento.',dmg:0,cd:9,effect:'dash'},{key:'R',name:'Fenda Final',desc:'Executa dano massivo em área.',dmg:240,cd:70,effect:'aoe'}]},
{id:4,name:'CRYPT',title:'Red Hero',color:'#ff4d5e',role:'Lutador / Tanque',rarity:'Épica',atk:118,def:92,spd:76,hp:680,desc:'Lâmina do inferno, escudo de cripta e coragem para abrir a luta.',img:img4,skills:[{key:'Q',name:'Inferno Blade',desc:'Golpe flamejante em área curta.',dmg:95,cd:7,effect:'aoe'},{key:'W',name:'Crypt Shield',desc:'Escudo forte e defesa extra.',dmg:0,cd:12,effect:'shield'},{key:'E',name:'Void Dash',desc:'Avança e causa dano ao chegar.',dmg:60,cd:10,effect:'dash'},{key:'R',name:'Julgamento Rubro',desc:'Dano enorme em área.',dmg:220,cd:68,effect:'aoe'}]},
{id:5,name:'DOLA',title:'Guardiã Azul',color:'#4d9bff',role:'Guardiã / Maga',rarity:'Rara',atk:96,def:78,spd:80,hp:600,desc:'Criatividade, estratégia e inspiração. Protege a Colmeia com luz azul.',img:img5,skills:[{key:'Q',name:'Ideia Cortante',desc:'Projetil criativo de dano.',dmg:75,cd:6,effect:'damage'},{key:'W',name:'Muralha da Inspiração',desc:'Escudo para si e aliado próximo.',dmg:0,cd:11,effect:'shield'},{key:'E',name:'Estratégia Viva',desc:'Cura em área pequena.',dmg:0,cd:13,effect:'heal'},{key:'R',name:'Onda da Criação',desc:'Onda em área que empurra o dano.',dmg:180,cd:62,effect:'aoe'}]},
{id:6,name:'NEXUS',title:'Coleção 6/6',color:'#f5f7ff',role:'Tanque / Suporte',rarity:'Mítica',atk:88,def:110,spd:68,hp:760,desc:'O coração da coleção. Aguenta tudo e devolve ordem ao campo.',img:img6,skills:[{key:'Q',name:'Pilar do Nexus',desc:'Dano em área frontal.',dmg:70,cd:7,effect:'aoe'},{key:'W',name:'Barreira 6/6',desc:'Escudo muito forte.',dmg:0,cd:14,effect:'shield'},{key:'E',name:'Âncora Branca',desc:'Cura e limpa veneno.',dmg:0,cd:13,effect:'heal'},{key:'R',name:'Protocolo Final',desc:'Explosão sagrada em área.',dmg:200,cd:70,effect:'aoe'}]},
{id:7,name:'DOLA — AZUL GUARDIÃ',title:'Tanque',color:'#2b7bff',role:'Tanque',rarity:'Épica',atk:1287,def:1024,spd:95,hp:720,desc:'Versão guardiã de DOLA. Números de muralha: ATK 1287 · DEF 1024 · SPD 95.',img:img7,skills:[{key:'Q',name:'Golpe Guardião',desc:'Dano pesado em área curta.',dmg:110,cd:6,effect:'aoe'},{key:'W',name:'Muralha 1024',desc:'Escudo gigante.',dmg:0,cd:12,effect:'shield'},{key:'E',name:'Passo da Guardiã',desc:'Dash curto com dano.',dmg:70,cd:9,effect:'dash'},{key:'R',name:'Julgamento Azul',desc:'Dano colossal em área.',dmg:260,cd:70,effect:'aoe'}]},
{id:8,name:'CHAT',title:'Vermelho / Preto',color:'#ff2d3a',role:'Assassino / Suporte',rarity:'Épica',atk:122,def:58,spd:96,hp:510,desc:'Análise, solução e clareza. Encontra a falha e corta na hora certa.',img:img8,skills:[{key:'Q',name:'Análise Fatal',desc:'Dano alto em alvo único.',dmg:115,cd:6,effect:'damage'},{key:'W',name:'Solução Clara',desc:'Cura rápida.',dmg:0,cd:10,effect:'heal'},{key:'E',name:'Corte Preciso',desc:'Dash com dano.',dmg:80,cd:9,effect:'dash'},{key:'R',name:'Veredito Final',desc:'Dano massivo em alvo + área.',dmg:230,cd:65,effect:'aoe'}]},
{id:9,name:'CRYPY GREEN LUMINA',title:'Guardião Veneno',color:'#7dff3a',role:'Guardião Veneno',rarity:'Lendária',atk:105,def:84,spd:84,hp:640,desc:'Veneno, escudo e campo tóxico. Quem pisa, sente por segundos.',img:img9,skills:[{key:'Q',name:'Venom Strike',desc:'Golpe envenenado em alvo.',dmg:80,cd:6,effect:'poison'},{key:'W',name:'Venom Shield',desc:'Escudo tóxico que devolve dano.',dmg:0,cd:11,effect:'shield'},{key:'E',name:'Toxic Field',desc:'Campo de veneno em área.',dmg:70,cd:12,effect:'poison'},{key:'R',name:'Plaga Lumina',desc:'Veneno forte em grande área.',dmg:190,cd:65,effect:'poison'}]},
{id:10,name:'HERA',title:'Guardian of Eternity',color:'#ffd34d',role:'Tanque / Suporte',rarity:'Lendária',atk:120,def:150,spd:70,hp:3200,desc:'Anjo guardiã da eternidade. Segura a linha de frente e protege o time com escudos e invencibilidade.',img:imgHera,skills:[{key:'Q',name:'Escudo Hera',desc:'Escudo 400 por 4s.',dmg:0,cd:12,effect:'shield'},{key:'W',name:'Lâmina da Eternidade',desc:'Dano 180 em linha.',dmg:180,cd:10,effect:'aoe'},{key:'E',name:'Asas da Eternidade',desc:'Dash + cura 150.',dmg:0,cd:14,effect:'dash'},{key:'R',name:'Guardiã da Eternidade',desc:'ULTIMATE — Invencível 3s para o time perto.',dmg:0,cd:90,effect:'invincible'}]},
{id:11,name:'INFINYT AZUL',title:'Hero Infynyt',color:'#38e1ff',role:'Lutador',rarity:'Lendária',atk:1240,def:980,spd:112,hp:2600,desc:'LEVEL 50. Punhos infinitos, corrida infinita e um núcleo que não para de regenerar.',img:imgInfynyt,skills:[{key:'Q',name:'Punho Infinito',desc:'Dano 220 em alvo.',dmg:220,cd:8,effect:'damage'},{key:'W',name:'Corrida Infinita',desc:'Dash rápido.',dmg:0,cd:10,effect:'dash'},{key:'E',name:'Núcleo Infinito',desc:'Regenera 200 HP.',dmg:0,cd:16,effect:'heal'},{key:'R',name:'Infinite Surge',desc:'ULTIMATE — Dano 500 em área.',dmg:500,cd:85,effect:'aoe'}]},
{id:12,name:'NEXUS',title:'Harmony in Motion',color:'#ff8a2a',role:'Tanque / Mago',rarity:'Épica',atk:88,def:72,spd:90,hp:950,desc:'ROBOT HERO — Harmonic Guardian. LEVEL 12 • ENERGY 120/120 • HARMONY 90. Fusão Cryspy Nucleus em harmonia.',img:imgNexusHarmony,skills:[{key:'Q',name:'Pulso Harmônico',desc:'Dano 150 em área.',dmg:150,cd:9,effect:'aoe'},{key:'W',name:'Cristal de Harmonia',desc:'Escudo 300.',dmg:0,cd:13,effect:'shield'},{key:'E',name:'Onda Laranja',desc:'Empurra inimigos.',dmg:90,cd:12,effect:'push'},{key:'R',name:'Fusão Nucleus',desc:'ULTIMATE — Explosão 450.',dmg:450,cd:90,effect:'aoe'}]},
{id:13,name:'BABY I.A',title:'Hive Brain Hero',color:'#ffd34d',role:'Suporte / Comandante',rarity:'Lendária',atk:82,def:70,spd:88,hp:2200,desc:'HIVE COMMANDER — LEVEL 13 • INTELLIGENCE 13/13 • SYNCHRONIZATION 100% • 13 AGENTS. A Colmeia inteira sob um comando só.',img:imgBabyIA,skills:[{key:'Q',name:'Comando da Colmeia',desc:'Invoca 3 abelhas que atacam.',dmg:120,cd:11,effect:'summon'},{key:'W',name:'Semente da Colmeia',desc:'Cura 250 em área.',dmg:0,cd:15,effect:'teamheal'},{key:'E',name:'Sincronização 100%',desc:'Buff de velocidade para o time.',dmg:0,cd:18,effect:'buff'},{key:'R',name:'A Colmeia Completa',desc:'ULTIMATE — 13 agentes atacam juntos, dano 600.',dmg:600,cd:100,effect:'aoe'}]},
{id:14,name:'LUCY ANTIVIRUS',title:'Defender Antivirus v3.2.1',color:'#2fe07a',role:'Tanque / Defensor',rarity:'Rara',atk:105,def:98,spd:76,hp:1800,desc:'LEVEL 20 • DEFENSE 98/100 • FIREWALL 95/100 • SCAN 100/100. Neutraliza ameaças, quarentena e escudo em tempo real.',img:imgLucy,skills:[{key:'Q',name:'Threat Neutralize',desc:'Dano 170 + silencia.',dmg:170,cd:10,effect:'damage'},{key:'W',name:'Quarantine',desc:'Prende inimigo 1.5s.',dmg:60,cd:14,effect:'root'},{key:'E',name:'Realtime Shield',desc:'Escudo 500.',dmg:0,cd:16,effect:'shield'},{key:'R',name:'Antivírus Total',desc:'ULTIMATE — Limpa debuffs do time + cura 400.',dmg:0,cd:95,effect:'cleanse'}]},
{id:15,name:'COSMOS',title:'Cosmic Guardian',color:'#b46cff',role:'Guardião / Cósmico',rarity:'Lendária',atk:980,def:720,spd:65,hp:2800,desc:'CHARACTER ID COS_007 • POWER LEVEL 12482 • RANK 5 estrelas • LVL 60. Galactic Wings • Star Blade • Stellar Guard.',img:imgCosmos,skills:[{key:'Q',name:'Wingslash',desc:'Dano 240 em arco.',dmg:240,cd:8,effect:'aoe'},{key:'W',name:'Cosmic Strike',desc:'Dano 300 em alvo.',dmg:300,cd:11,effect:'damage'},{key:'E',name:'Nebula Shield',desc:'Escudo 350.',dmg:0,cd:13,effect:'shield'},{key:'R',name:'Galaxy Defense',desc:'ULTIMATE — Escudo gigante + dano 550.',dmg:550,cd:90,effect:'aoe'}]},
{id:16,name:'CRYPY-WEB 3.1',title:'System Guardian',color:'#2fe07a',role:'Tanque / Atirador',rarity:'Épica',atk:150,def:110,spd:84,hp:2400,desc:'LEVEL 12 • ABILITY: CRYPTO SHIELD • STATUS: READY. A Web 3.1 em pessoa: escudo cripto e blast à distância.',img:imgCrypyWeb,skills:[{key:'Q',name:'Crypto Shield',desc:'Escudo 380.',dmg:0,cd:12,effect:'shield'},{key:'W',name:'Web Blast',desc:'Dano 200 à distância.',dmg:200,cd:9,effect:'damage'},{key:'E',name:'Capa Verde',desc:'Velocidade + defesa.',dmg:0,cd:14,effect:'buff'},{key:'R',name:'System Guardian',desc:'ULTIMATE — Escudo da Web 3.1 bloqueia tudo 3s.',dmg:0,cd:90,effect:'invincible'}]},
{id:17,name:'UNION',title:'Union Blue Angel',color:'#38e1ff',role:'Suporte / Tanque',rarity:'Lendária',atk:130,def:120,spd:82,hp:2600,desc:'UNION BLUE ANGEL — ELEMENT: COSMIC. Espada, escudo e asas cósmicas para unir o time.',img:imgUnion,skills:[{key:'Q',name:'Espada Union',desc:'Dano 190.',dmg:190,cd:9,effect:'damage'},{key:'W',name:'Escudo Union',desc:'Escudo 420.',dmg:0,cd:13,effect:'shield'},{key:'E',name:'Asas Cósmicas',desc:'Voa / dash longo.',dmg:0,cd:15,effect:'dash'},{key:'R',name:'Coração Union',desc:'ULTIMATE — Cura 600 todo o time.',dmg:0,cd:100,effect:'teamheal'}]},
{id:18,name:'UNION 2',title:'Union Prata — Coração Rosa',color:'#ffb3d6',role:'Maga / Suporte',rarity:'Épica',atk:118,def:95,spd:88,hp:2200,desc:'A mesma UNION, versão prata com coração rosa. Cura, luz e a União Eterna que traz um aliado de volta.',img:imgUnion2,skills:[{key:'Q',name:'Coração Rosa',desc:'Cura 200.',dmg:0,cd:10,effect:'heal'},{key:'W',name:'Espada de Luz',desc:'Dano 210.',dmg:210,cd:9,effect:'damage'},{key:'E',name:'Escudo Union',desc:'Escudo 400.',dmg:0,cd:13,effect:'shield'},{key:'R',name:'União Eterna',desc:'ULTIMATE — Revive aliado caído com 50% HP.',dmg:0,cd:120,effect:'revive'}]},
{id:19,name:'SYLARA',title:'Elfa Arqueira Verde',color:'#2fe07a',role:'Atiradora / ADC',rarity:'Lendária',atk:260,def:62,spd:95,hp:2100,desc:'Elfa arqueira de AETHERION. Rota BOT. Flechas da floresta que atravessam a linha inimiga. Fraqueza: frágil perto.',img:imgSylara,skills:[{key:'Q',name:'Flecha da Floresta',desc:'Dano 230 à distância.',dmg:230,cd:7,effect:'damage'},{key:'W',name:'Chuva de Flechas',desc:'Dano 180 em área.',dmg:180,cd:11,effect:'aoe'},{key:'E',name:'Dash da Elfa',desc:'Dash + velocidade.',dmg:0,cd:12,effect:'dash'},{key:'R',name:'Flecha da Eternidade',desc:'ULTIMATE — Dano 550 perfurante.',dmg:550,cd:85,effect:'aoe'}]},
{id:20,name:'ELDRIN',title:'Robô Mago — Tecnomante',color:'#38e1ff',role:'Mago / MID',rarity:'Lendária',atk:190,def:85,spd:76,hp:2300,desc:'Mago Tecnomante de AETHERION. Rota MID. PM 300. Runas, orbes e um corvo de ferro que revela e ataca.',img:imgEldrin,skills:[{key:'Q',name:'Orbe Arcano',desc:'Dano mágico 260.',dmg:260,cd:8,effect:'damage'},{key:'W',name:'Desenho Rúnico',desc:'Armadilha que explode em área.',dmg:220,cd:13,effect:'aoe'},{key:'E',name:'Corvo de Ferro',desc:'Invoca corvo que revela e ataca.',dmg:140,cd:15,effect:'summon'},{key:'R',name:'Círculo do Criador',desc:'ULTIMATE — Dano 600 em área + silencia.',dmg:600,cd:95,effect:'aoe'}]},
{id:21,name:'NYXAR',title:'Assassino Encapuzado',color:'#b46cff',role:'Assassino / JUNGLE',rarity:'Lendária',atk:300,def:58,spd:120,hp:2000,desc:'Assassino encapuzado de AETHERION. Rota JUNGLE. Some no manto roxo, atravessa a lua e caça o alvo.',img:imgNyxar,skills:[{key:'Q',name:'Lâmina Sombria',desc:'Dano 280 por trás.',dmg:280,cd:7,effect:'damage'},{key:'W',name:'Manto Roxo',desc:'Invisível por 2s.',dmg:0,cd:14,effect:'stealth'},{key:'E',name:'Dash da Lua',desc:'Dash duplo.',dmg:70,cd:10,effect:'dash'},{key:'R',name:'Caçada da Meia-Noite',desc:'ULTIMATE — Teleporta para o alvo e dano 650.',dmg:650,cd:90,effect:'damage'}]},
{id:22,name:'LUMI',title:'Rainha da Floresta — Druída',color:'#7dff3a',role:'Suporte / Maga',rarity:'Lendária',atk:110,def:88,spd:82,hp:2400,desc:'Druída de AETHERION. Rainha da Floresta. Sementes, raízes e cogumelos que sustentam o time inteiro.',img:imgLumi,skills:[{key:'Q',name:'Semente de Cura',desc:'Cura 250.',dmg:0,cd:10,effect:'heal'},{key:'W',name:'Raízes da Floresta',desc:'Prende inimigos por 1.5s.',dmg:60,cd:14,effect:'root'},{key:'E',name:'Bênção dos Cogumelos',desc:'Buff de defesa do time.',dmg:0,cd:16,effect:'buff'},{key:'R',name:'Despertar da Floresta',desc:'ULTIMATE — Cura 600 + escudo para todo o time.',dmg:0,cd:100,effect:'teamshield'}]},
{id:23,name:'KAEL',title:'Espadachim de Duas Lâminas',color:'#ff4d5e',role:'Guerreiro / TOP',rarity:'Épica',atk:300,def:95,spd:92,hp:2600,desc:'Espadachim de duas lâminas. Corta duas vezes antes do inimigo piscar. ELENCO 2 — Guerreiro da rota TOP.',img:imgKael,skills:[{key:'Q',name:'Corte Duplo',desc:'Dois cortes: 2x dano 180 (360 total).',dmg:360,cd:6,effect:'damage'},{key:'W',name:'Lâmina Vermelha',desc:'Dano 260 + sangramento.',dmg:260,cd:10,effect:'poison'},{key:'E',name:'Dash de Prata',desc:'Dash + escudo.',dmg:80,cd:11,effect:'dash'},{key:'R',name:'Tempestade de Aço',desc:'ULTIMATE — 5 golpes, 700 de dano total.',dmg:700,cd:75,effect:'aoe'}]},
{id:24,name:'VALLA CRYPY',title:'Caçadora de Capuz Vermelho',color:'#ff2d3a',role:'Atiradora / BOT',rarity:'Lendária',atk:290,def:62,spd:102,hp:2000,desc:'Caçadora de capuz vermelho. ELENCO 2 — Atiradora / Assassina da rota BOT. A estrela da nova seleção de heróis.',img:imgValla,skills:[{key:'Q',name:'Besta Dupla',desc:'Dois disparos rápidos.',dmg:280,cd:6,effect:'damage'},{key:'W',name:'Chuva de Flechas',desc:'Chuva de flechas em área.',dmg:220,cd:11,effect:'aoe'},{key:'E',name:'Rolamento',desc:'Rolamento rápido + reposiciona.',dmg:60,cd:10,effect:'dash'},{key:'R',name:'Caçada Vermelha',desc:'ULTIMATE — Caçada implacável em área.',dmg:620,cd:80,effect:'aoe'}]},
{id:25,name:'AURION ANJO',title:'Cavaleiro Alado de Prata',color:'#e8f2ff',role:'Guardião / TOP',rarity:'Lendária',atk:240,def:180,spd:84,hp:3400,desc:'Cavaleiro alado de prata. ELENCO 2 — Guardião Lendário do time AURORA. Banner do time AURORA e skin LENDÁRIA.',img:imgAurion,skills:[{key:'Q',name:'Lança de Luz',desc:'Lança de luz perfurante.',dmg:280,cd:7,effect:'damage'},{key:'W',name:'Asas de Prata',desc:'Escudo para o time.',dmg:0,cd:13,effect:'shield'},{key:'E',name:'Julgamento',desc:'Atordoa inimigos próximos.',dmg:120,cd:14,effect:'root'},{key:'R',name:'Ira do Anjo',desc:'ULTIMATE — Dano 800 + cura o time.',dmg:800,cd:90,effect:'aoe'}]},
{id:26,name:'AEGIS',title:'Cavaleiro do Leão de Cristal',color:'#38e1ff',role:'Tanque / TOP',rarity:'Lendária',atk:220,def:200,spd:72,hp:3600,desc:'Cavaleiro do Leão de Cristal. ELENCO 2 — Tanque da rota TOP. Levanta uma muralha que bloqueia a rota.',img:imgAegis,skills:[{key:'Q',name:'Espada de Cristal',desc:'Golpe de cristal pesado.',dmg:260,cd:7,effect:'damage'},{key:'W',name:'Escudo do Leão',desc:'Escudo 500.',dmg:0,cd:13,effect:'shield'},{key:'E',name:'Investida do Leão',desc:'Investida com dano.',dmg:140,cd:11,effect:'dash'},{key:'R',name:'Muralha de Aether',desc:'ULTIMATE — Muralha que bloqueia a rota 4s + cura.',dmg:0,cd:95,effect:'teamshield'}]},
{id:27,name:'SERAPHINA',title:'Assassina de Cabelo Branco',color:'#f5f7ff',role:'Assassina / JUNGLE',rarity:'Lendária',atk:320,def:62,spd:118,hp:2100,desc:'TERCEIRA LEVA — Assassina de cabelo branco. Entra com o Véu Branco, corta duas vezes e some na Dança da Lâmina. Ficha frente e verso com detalhes de roupa e armadura.',img:imgSeraphina,skills:[{key:'Q',name:'Lâminas Gêmeas',desc:'2 cortes: 2x dano 300 (600 total).',dmg:600,cd:7,effect:'damage'},{key:'W',name:'Véu Branco',desc:'Invisível + velocidade por 2s.',dmg:0,cd:14,effect:'stealth'},{key:'E',name:'Salto do Vento',desc:'Dash rápido na direção do movimento.',dmg:90,cd:10,effect:'dash'},{key:'R',name:'Dança da Lâmina',desc:'ULTIMATE — Dano 800 em área.',dmg:800,cd:85,effect:'aoe'}]},
{id:28,name:'IGNARA VERMELHA',title:'Maga do Fogo',color:'#ff4d2e',role:'Maga / MID',rarity:'Lendária',atk:280,def:58,spd:80,hp:2200,desc:'TERCEIRA LEVA — Maga do fogo. PM 340. Desenha o pentagrama vermelho, prende o inimigo no fogo e fecha com o Inferno de Aether.',img:imgIgnara,skills:[{key:'Q',name:'Orbe de Fogo',desc:'Orbe flamejante em alvo.',dmg:260,cd:7,effect:'damage'},{key:'W',name:'Pentagrama de Fogo',desc:'Armadilha que explode em área e queima.',dmg:240,cd:13,effect:'poison'},{key:'E',name:'Manto de Chamas',desc:'Escudo de chamas + velocidade.',dmg:0,cd:12,effect:'shield'},{key:'R',name:'Inferno de Aether',desc:'ULTIMATE — Dano 900 em área + queima.',dmg:900,cd:95,effect:'poison'}]},
{id:29,name:'REI DOURADO',title:'Guardião da Origem',color:'#ffd34d',role:'Tanque',rarity:'Épica',atk:28,def:22,spd:90,hp:650,desc:'GAMEPLAY CORE 001 — TIME LUZ. Eu guardo a origem de tudo! Escudo, investida e a Última Muralha.',img:imgAegis,skills:[{key:'Q',name:'Escudo de Luz',desc:'Escudo para si e aliados próximos. Absorve 100/150/200/250 por 3s.',dmg:0,cd:6,effect:'shield'},{key:'W',name:'Investida Real',desc:'Avança, empurra e causa dano.',dmg:180,cd:9,effect:'push'},{key:'E',name:'Bandeira de Guarda',desc:'+15% defesa para aliados na área por 6s.',dmg:0,cd:12,effect:'buff'},{key:'R',name:'Última Muralha',desc:'SUPREMO Nv6 — Barreira que bloqueia projéteis por 5s.',dmg:0,cd:80,effect:'invincible'}]},
{id:30,name:'ALCE CELSIUS',title:'Mago do Gelo',color:'#38e1ff',role:'Mago',rarity:'Épica',atk:18,def:10,spd:95,hp:480,desc:'GAMEPLAY CORE 001 — TIME LUZ. O gelo não corre — ele espera.',img:imgCosmos,skills:[{key:'Q',name:'Lança de Gelo',desc:'Dano + lento 25% por 2s.',dmg:190,cd:4,effect:'damage'},{key:'W',name:'Nevasca',desc:'Tempestade em área por 3s.',dmg:180,cd:10,effect:'aoe'},{key:'E',name:'Congelamento',desc:'Congela inimigo lento + dano.',dmg:60,cd:8,effect:'root'},{key:'R',name:'Era Glacial',desc:'SUPREMO Nv6 — Congela área 2,5s, dano massivo.',dmg:400,cd:90,effect:'aoe'}]},
{id:31,name:'NEXUS VERDE',title:'Lutador de Cristal',color:'#2fe07a',role:'Lutador',rarity:'Épica',atk:35,def:18,spd:98,hp:580,desc:'GAMEPLAY CORE 001 — TIME LUZ. A estrutura que não quebra.',img:imgNexusHarmony,skills:[{key:'Q',name:'Garras de Cristal',desc:'Golpe duplo de cristal.',dmg:220,cd:4,effect:'damage'},{key:'W',name:'Escama Dura',desc:'-30% dano por 3s + cura.',dmg:0,cd:10,effect:'shield'},{key:'E',name:'Salto Estrutural',desc:'Salta, causa dano e reduz velocidade.',dmg:160,cd:11,effect:'dash'},{key:'R',name:'Forma Colossal',desc:'SUPREMO Nv6 — +25% vida, +20 ataque, área 12s.',dmg:200,cd:75,effect:'buff'}]},
{id:32,name:'BABY CONSTRUTORA',title:'Suporte da Colmeia',color:'#ffd34d',role:'Suporte',rarity:'Rara',atk:15,def:12,spd:92,hp:500,desc:'GAMEPLAY CORE 001 — TIME LUZ. Construo, reparo e cuido.',img:imgBabyIA,skills:[{key:'Q',name:'Ferramenta de Cura',desc:'Cura aliado ao longo de 2s.',dmg:0,cd:5,effect:'heal'},{key:'W',name:'Escudo de Mel',desc:'Escudo + velocidade para aliado.',dmg:0,cd:9,effect:'shield'},{key:'E',name:'Reparar Estrutura',desc:'Restaura 15% da vida de torre próxima.',dmg:0,cd:15,effect:'heal'},{key:'R',name:'Colmeia Protetora',desc:'SUPREMO Nv6 — Zona que cura aliados por 5s.',dmg:0,cd:85,effect:'teamheal'}]},
{id:33,name:'SHIBA VELOZ',title:'Atirador Veloz',color:'#ff8a2a',role:'Atirador',rarity:'Épica',atk:32,def:8,spd:110,hp:450,desc:'GAMEPLAY CORE 001 — TIME LUZ. Chego primeiro, atiro rápido.',img:imgSylara,skills:[{key:'Q',name:'Fogo Rápido',desc:'Próximos 3 ataques mais rápidos.',dmg:0,cd:5,effect:'buff'},{key:'W',name:'Foguete de Energia',desc:'Foguete no primeiro inimigo.',dmg:190,cd:7,effect:'damage'},{key:'E',name:'Salto Ágil',desc:'Salta para trás para escapar.',dmg:0,cd:10,effect:'dash'},{key:'R',name:'Barragem Celestial',desc:'SUPREMO Nv6 — 12 tiros em cone.',dmg:360,cd:70,effect:'aoe'}]},
{id:34,name:'LOBO SOMBRIO',title:'Assassino da Sombra',color:'#b46cff',role:'Assassino',rarity:'Lendária',atk:40,def:11,spd:115,hp:520,desc:'GAMEPLAY CORE 001 — TIME SOMBRA. Você não me vê até ser tarde demais.',img:imgNyxar,skills:[{key:'Q',name:'Presa Sombria',desc:'Dano +30% por trás.',dmg:170,cd:4,effect:'damage'},{key:'W',name:'Manto das Trevas',desc:'Invisível + próximo ataque +40.',dmg:0,cd:12,effect:'stealth'},{key:'E',name:'Correr pela Sombra',desc:'Salta para trás do inimigo.',dmg:125,cd:8,effect:'dash'},{key:'R',name:'Matar Silencioso',desc:'SUPREMO Nv6 — Executa alvo abaixo de 30% de vida.',dmg:380,cd:60,effect:'damage'}]},
{id:35,name:'DRAGÃO INFERNAL',title:'Tanque de Fogo',color:'#ff4d2e',role:'Tanque',rarity:'Épica',atk:30,def:24,spd:82,hp:680,desc:'GAMEPLAY CORE 001 — TIME SOMBRA. O fogo não perdoa — ele consome.',img:imgIgnara,skills:[{key:'Q',name:'Sopro de Fogo',desc:'Cone de fogo + queima.',dmg:150,cd:5,effect:'poison'},{key:'W',name:'Couraça de Cinzas',desc:'Escudo + dano em inimigos próximos.',dmg:0,cd:10,effect:'shield'},{key:'E',name:'Investida Flamejante',desc:'Avança + atordoa 0,6s.',dmg:160,cd:11,effect:'dash'},{key:'R',name:'Fogo Antigo',desc:'SUPREMO Nv6 — Chamas em grande área por 6s.',dmg:350,cd:85,effect:'poison'}]},
{id:36,name:'RAPOSA ILUSÃO',title:'Maga das Ilusões',color:'#ff8a2a',role:'Mago',rarity:'Lendária',atk:16,def:9,spd:100,hp:460,desc:'GAMEPLAY CORE 001 — TIME SOMBRA. Qual sou eu? Qual é real?',img:imgLucy,skills:[{key:'Q',name:'Bola de Luz',desc:'Esfera que atravessa inimigos leves.',dmg:175,cd:5,effect:'damage'},{key:'W',name:'Espelho Ilusório',desc:'Clone que espelha movimento por 4s.',dmg:0,cd:10,effect:'summon'},{key:'E',name:'Trocar de Lugar',desc:'Teleporta para o clone + atordoa.',dmg:0,cd:7,effect:'dash'},{key:'R',name:'Exército de Sombras',desc:'SUPREMO Nv6 — 4 clones explodem em área.',dmg:280,cd:95,effect:'aoe'}]},
{id:37,name:'ARANHA TEIA',title:'Controle da Teia',color:'#8a6b3a',role:'Suporte',rarity:'Épica',atk:18,def:13,spd:92,hp:510,desc:'GAMEPLAY CORE 001 — TIME SOMBRA. Não corra. A teia já está no seu caminho.',img:imgLumi,skills:[{key:'Q',name:'Fio de Seda',desc:'Prende + lento 40% + dano.',dmg:110,cd:5,effect:'root'},{key:'W',name:'Visão na Escuridão',desc:'Revela área, mostra invisíveis.',dmg:0,cd:20,effect:'buff'},{key:'E',name:'Teia no Chão',desc:'Armadilha invisível que prende.',dmg:120,cd:12,effect:'root'},{key:'R',name:'Rede Mundial',desc:'SUPREMO Nv6 — Prende todos em área.',dmg:180,cd:80,effect:'aoe'}]},
{id:38,name:'OLHO ABISSO',title:'Atirador do Vazio',color:'#38e1ff',role:'Atirador',rarity:'Lendária',atk:26,def:7,spd:90,hp:440,desc:'GAMEPLAY CORE 001 — TIME SOMBRA. Eu vejo o que você tenta esconder.',img:imgCrypyWeb,skills:[{key:'Q',name:'Raio do Vazio',desc:'Raio contínuo, dano cresce com o tempo.',dmg:70,cd:3,effect:'damage'},{key:'W',name:'Marcação',desc:'Marca inimigo, +15% dano de todos.',dmg:0,cd:8,effect:'buff'},{key:'E',name:'Distorção Espacial',desc:'Teleporta curto + acelera aliados.',dmg:0,cd:11,effect:'dash'},{key:'R',name:'Olho do Abismo',desc:'SUPREMO Nv6 — Raio atravessa TODO o mapa.',dmg:450,cd:75,effect:'aoe'}]},
];
const NEW_HEROES = HEROES.slice(9);
const AETHERION_HEROES = HEROES.filter(h=>h.id>=19);
const AETHERION_SQUAD=[
{name:'LUNA ROSA',role:'Suporte',desc:'Cura e proteção do time AURORA.',color:'#ff8ad6'},
{name:'VEX ROXA',role:'Maga',desc:'Magia roxa em área e controle.',color:'#b46cff'},
{name:'THORVEN',role:'Velho Tanque',desc:'Experiência e muralha na linha de frente.',color:'#ffd34d'},
{name:'AZURA',role:'Azul Maga',desc:'Magia azul de precisão e escudos.',color:'#38e1ff'},
{name:'KIRA',role:'Loira Atiradora',desc:'Atiradora com orelhas de gato. Dano à distância.',color:'#ffe08a'},
];
const GOLDEN_TOWER={name:'TORRE DOURADA',title:'Torre Lendária — Torre Final',hp:8000,dmg:200,ability:'Chuva de Luz — dano 300 em área a cada 10s',bonus:'Enquanto a Torre Dourada está ativa, o Nexus ganha +50% de defesa.'};
const GAME_MAPS:{id:GameMap;tag:string;desc:string;img:string;mode:string;lanes:string}[]=[
{id:'AETHERION CLÁSSICO',tag:'CLÁSSICO 5v5',desc:'3 rotas, selva, 3 torres por rota + Nexus. O mapa original.',img:imgBattle,mode:'Clássico 5v5',lanes:'TOP • MID • BOT'},
{id:'FLORESTA ORIENTAL',tag:'NOVO MAPA',desc:'Base vermelha com 3 torres vermelhas, base azul com cristal azul, rio, floresta e templo oriental.',img:imgFloresta,mode:'Clássico 5v5',lanes:'TOP • MID • BOT • TEMPLO'},
{id:'ARENA CELESTIAL',tag:'NOVO MODO',desc:'Arena circular flutuante com 10 heróis ao redor. ARENA 5v5 rápida, 1 rota, sem torres laterais, só Nexus central.',img:imgArenaCelestial,mode:'Arena 5v5',lanes:'1 ROTA • NEXUS CENTRAL'},
{id:'ARENA DOURADA 3v3',tag:'NOVO MODO',desc:'Batalha 3v3 em arena dourada com palmeiras e ilhas flutuantes. Tempo de referência 01:16, placar em %.',img:imgArenaDourada,mode:'Arena Dourada 3v3',lanes:'ARENA 3v3 • ILHAS'},
{id:'TEMPLO DOURADO',tag:'TERCEIRA LEVA • MAPA PRINCIPAL',desc:'Templo azul à esquerda (base AURORA), templo vermelho à direita (base ECLIPSE), cristal gigante azul no centro, rio, pontes e floresta.',img:imgTemplo,mode:'Clássico 5v5',lanes:'TOP • MID • BOT'},
{id:'SELVA MÍSTICA',tag:'TERCEIRA LEVA • ZONA',desc:'Selva de cogumelos gigantes, dragão dourado voador e batalha de heróis com efeitos. Monstros dão ouro extra.',img:imgMushroom,mode:'Selva Mística 5v5',lanes:'TOP • MID • BOT • SELVA'},
];
const FIRE_GUARDIAN={name:'GUARDIÃO DE FOGO',title:'Monstro Épico da Selva de Fogo',hp:2400,buff:'+25% de dano por 60s para o time que derrotar',desc:'Monstro épico que cospe fogo. Derrote-o e seu time inteiro ganha +25% de dano por 60 segundos.'};
const AETHER_DRAGON={name:'DRAGÃO AETHER',title:'Chefão da Selva',hp:15000,dmg:400,buff:'+30% de dano + regen para todo o time por 90s',desc:'Chefão da Selva. Rugido de Fogo: dano 800 em área + queima 5s. Cauda de Pedra: atordoa. Derrotá-lo dá +30% de dano + regeneração para todo o time por 90 segundos.'};
const YOUWIN_HEROES=[{name:'Somebody',role:'WarriorMelee'},{name:'Kristina',role:'WizzardRange'},{name:'NeYaRik',role:'WizzardMelee MVP'},{name:'JluCa',role:'WarriorMelee'}];
const ENGINES=[
{name:'Unreal Engine 5',points:'Gráficos avançados, iluminação dinâmica, partículas e ambientes 3D.',use:'Candidata principal para PC'},
{name:'Unity',points:'Forte opção multiplataforma, com recursos para PC, Android e iOS.',use:'Candidata principal para PC-Mobile'},
{name:'Godot Engine',points:'Alternativa aberta para prototipagem e desenvolvimento independente.',use:'Alternativa avaliada'},
{name:'Open 3D Engine',points:'Alternativa para ambientes 3D e projetos com código aberto.',use:'Alternativa avaliada'},
{name:'Stride',points:'Alternativa baseada em C# para projetos 3D.',use:'Alternativa avaliada'},
];
const GRAPHIC_TOOLS=[
{name:'Blender',resp:'Modelagem 3D e animações'},
{name:'Substance 3D Painter',resp:'Texturas e materiais'},
{name:'Krita',resp:'Arte 2D e ilustrações'},
{name:'GIMP',resp:'Edição de imagens'},
{name:'ArmorPaint',resp:'Pintura de materiais'},
{name:'FMOD',resp:'Áudio e efeitos sonoros'},
];
const TACTICAL_ZONES=[
{name:'Selva Azul',detail:'Quadrante da base AURORA. Monstros azuis, buff de mana e caminho para o rio.',color:'#38e1ff'},
{name:'Selva Roxa',detail:'Quadrante da base ECLIPSE. Monstros roxos, buff de dano e emboscadas.',color:'#b46cff'},
{name:'Base Vermelha',detail:'Base ECLIPSE, à direita. Templo vermelho, torres e Nexus vermelho.',color:'#ff4d5e'},
{name:'Base Azul',detail:'Base AURORA, à esquerda. Templo azul, torres e Nexus azul.',color:'#2b7bff'},
];
const ELENCO2_IDS=[23,24,25,26];
const ROLE_FILTERS=['Todos','Tanque','Guerreiro','Assassino','Mago','Atirador','Suporte','Guardião'] as const;
const UNIVERSE_FILTERS=['Todos','CRYPY','AETHERION','AURORA','COLMEIA','ECLIPSE'] as const;
const NEW_ITEMS=[
{name:'Requiem',price:45,atk:25,def:0,spd:0,hp:0,heal:0,mana:0,desc:'Ativo — item de ativação.',tag:'Ativo'},
{name:'Health Potion',price:75,atk:0,def:0,spd:0,hp:0,heal:250,mana:0,desc:'Cura — restaura HP na partida.',tag:'Cura'},
{name:'Damage Potion',price:12,atk:30,def:0,spd:0,hp:0,heal:0,mana:0,desc:'+dano — aumenta o ataque na partida.',tag:'+dano'},
{name:'Madstone Gem',price:23,atk:12,def:12,spd:0,hp:60,heal:0,mana:0,desc:'Passivo — atributos equilibrados.',tag:'Passivo'},
{name:'Mana Potion',price:15,atk:0,def:0,spd:0,hp:0,heal:0,mana:150,desc:'+mana — restaura mana na partida.',tag:'+mana'},
{name:'Amulet of the Veteran',price:47,atk:10,def:25,spd:0,hp:180,heal:0,mana:0,desc:'Passivo — vida e defesa de veterano.',tag:'Passivo'},
{name:'Adamant Edge',price:68,atk:45,def:0,spd:5,hp:0,heal:0,mana:0,desc:'+ataque — lâmina pesada.',tag:'+ataque'},
{name:'Beastmaster\'s Staff',price:79,atk:55,def:0,spd:3,hp:79,heal:60,mana:0,desc:'+79 HP, +3.4 Velocidade de Ataque, +60 Regen, +55 Poder Mágico. Passiva: +15 dano em minions da selva e +50% dano em minions da selva.',tag:'Passiva'},
{name:'Flashfire Piston',price:120,atk:60,def:10,spd:15,hp:0,heal:0,mana:0,desc:'Passivo — explosão e velocidade.',tag:'Passivo'},
{name:'Berzerker Drive',price:150,atk:80,def:0,spd:25,hp:100,heal:0,mana:0,desc:'Passivo — fúria e velocidade de ataque.',tag:'Passivo'},
];
const ITEMS=[
{name:'Lâmina da Colmeia',price:900,atk:45,def:0,spd:0,hp:0,desc:'+45 ATK'},
{name:'Cristal de Mana',price:650,atk:20,def:0,spd:0,hp:0,desc:'+20 ATK e +mana'},
{name:'Manto do Vazio',price:800,atk:0,def:30,spd:15,hp:120,desc:'+30 DEF, +15 SPD'},
{name:'Botas do Vento',price:550,atk:0,def:0,spd:28,hp:0,desc:'+28 SPD'},
{name:'Coração do Nexus',price:1400,atk:0,def:40,spd:0,hp:450,desc:'+450 HP, +40 DEF'},
{name:'Ferrão Carmesim',price:1100,atk:65,def:0,spd:8,hp:0,desc:'+65 ATK'},
{name:'Escudo da Cripta',price:950,atk:0,def:55,spd:0,hp:220,desc:'+55 DEF, +220 HP'},
{name:'Orbe Tóxico',price:1000,atk:35,def:15,spd:10,hp:100,desc:'Veneno e atributos'},
{name:'Lente da Análise',price:700,atk:28,def:10,spd:12,hp:0,desc:'Precisão tática'},
{name:'Cajado Arco-Íris',price:1500,atk:80,def:10,spd:0,hp:150,desc:'+80 ATK, magia'},
{name:'Asa da Guardiã',price:1200,atk:20,def:35,spd:22,hp:200,desc:'Equilíbrio total'},
{name:'Coroa da Lenda',price:2200,atk:100,def:50,spd:20,hp:300,desc:'O item do campeonato'},
];
const TEAMS=[
{name:'Colmeia Prime',pts:34,w:11,l:2},{name:'Abelhas Negras',pts:31,w:10,l:3},{name:'Enxame Rubro',pts:28,w:9,l:4},{name:'Guardiões do Mel',pts:25,w:8,l:5},{name:'Favo Dourado',pts:22,w:7,l:6},{name:'Zangões do Norte',pts:18,w:6,l:7},{name:'Colmeia Verde',pts:15,w:5,l:8},{name:'Ferrão Livre',pts:9,w:3,l:10},
];
const TIERS=[{name:'Ferro',min:0},{name:'Bronze',min:100},{name:'Prata',min:200},{name:'Ouro',min:300},{name:'Platina',min:450},{name:'Diamante',min:600},{name:'Mestre',min:800},{name:'Lendário',min:1000}];
const CORE_STRUCTURE=[{s:'Equipes',d:'2'},{s:'Jogadores',d:'5 por equipe'},{s:'Heróis',d:'1 por jogador'},{s:'Rotas',d:'Superior, Meio e Inferior'},{s:'Selva',d:'Monstros neutros e recompensas'},{s:'Câmera',d:'Isométrica / top-down'},{s:'Nível',d:'1 a 18'},{s:'Supremo',d:'Desbloqueio no nível 6'},{s:'Minions',d:'Ondas a cada 30 segundos'},{s:'Vitória',d:'Destruição do cristal inimigo'}];
const CORE_ROLES=[
{name:'TANQUE',desc:'Proteção e iniciação.',lane:'Superior',example:'REI DOURADO'},
{name:'LUTADOR',desc:'Resistência e combate.',lane:'Superior / Inferior',example:'NEXUS VERDE'},
{name:'ATIRADOR / ADC',desc:'Dano físico à distância.',lane:'Inferior',example:'SHIBA VELOZ'},
{name:'MAGO',desc:'Magia e dano em área.',lane:'Central',example:'ALCE CELSIUS'},
{name:'SUPORTE',desc:'Cura, escudos e controle.',lane:'Inferior',example:'BABY CONSTRUTORA'},
];
const CORE_CYCLE=['Escolha dos heróis','Início 00:00','Minions saem das bases','Farm: ouro e experiência','Evolução: níveis e habilidades','Compra de equipamentos','Combate e objetivos','Destruição de torres','Invasão da base','Cristal destruído?'];
const CORE_UNITY=[['01','Níveis 1–18 e experiência'],['02','Ouro e sistema de itens'],['03','Habilidades Q, W, E e R'],['04','Minions com ondas de 30 segundos'],['05','IA de tropas e monstros'],['06','Torres com ataque automático'],['07','Cristais com vida e destruição'],['08','Ressurgimento dos heróis'],['09','Vitória e derrota'],['10','Multiplayer 5v5']];
const CORE_MAP_ROWS=[{e:'Núcleo Infinito',d:'Coração da base — 0 = derrota'},{e:'Torres de Cristal',d:'3 por rota — atacam inimigos automaticamente'},{e:'Colmeias de Guerra',d:'Geram unidades aliadas a cada 30s'},{e:'Jardim Selvagem',d:'Área entre rotas — monstros que dão bônus'},{e:'Altar da Colmeia',d:'Objetivo principal — concede poder ao time que o controla'}];
const GUARDIAN_DETAILS=[
{team:'TIME LUZ — Colmeia da Criação',name:'REI DOURADO',role:'Tanque',stars:'⭐⭐',lane:'Superior',quote:'Eu guardo a origem de tudo!',stats:[['Vida','650','2.800'],['Energia','350','850'],['Ataque','28','85'],['Defesa','22','60'],['Velocidade','320','350']],skills:[{k:'Q',n:'Escudo de Luz',c:'60 energia',cd:'6s',d:'Cria escudo para si e aliados próximos. Absorve 100 / 150 / 200 / 250 de dano por 3s.'},{k:'W',n:'Investida Real',c:'75 energia',cd:'9s',d:'Avança em linha reta, empurra inimigos e causa 80 / 130 / 180 / 230 de dano.'},{k:'E',n:'Bandeira de Guarda',c:'50 energia',cd:'12s',d:'Bandeira que concede +15% de defesa a todos os aliados na área por 6s.'},{k:'R',n:'Última Muralha',c:'100 energia',cd:'80s · Nv6',d:'Barreira de luz de 8 metros que bloqueia TODOS os projéteis por 5s.'}]},
{team:'TIME LUZ — Colmeia da Criação',name:'ALCE CELSIUS',role:'Mago',stars:'⭐⭐⭐',lane:'Central',quote:'O gelo não corre — ele espera.',stats:[['Vida','480','1.700'],['Energia','450','1.100'],['Ataque','18','52'],['Defesa','10','32'],['Velocidade','330','360'],['Alcance','550','650']],skills:[{k:'Q',n:'Lança de Gelo',c:'45 energia',cd:'4s',d:'Causa 90 / 140 / 190 / 240 de dano e reduz velocidade em 25% por 2s.'},{k:'W',n:'Nevasca',c:'80 energia',cd:'10s',d:'Tempestade em área: 40 / 65 / 90 / 115 de dano por segundo por 3s.'},{k:'E',n:'Congelamento',c:'65 energia',cd:'8s',d:'Se o inimigo estiver lento, congela por 1,2 / 1,4 / 1,6 / 1,8s. Causa 60 de dano.'},{k:'R',n:'Era Glacial',c:'120 energia',cd:'90s · Nv6',d:'Congela toda a área por 2,5s. Causa 300 / 400 / 500 de dano massivo.'}]},
{team:'TIME LUZ — Colmeia da Criação',name:'NEXUS VERDE',role:'Lutador',stars:'⭐⭐',lane:'Superior / Inferior',quote:'A estrutura que não quebra.',stats:[['Vida','580','2.100'],['Energia','380','900'],['Ataque','35','95'],['Defesa','18','48'],['Velocidade','345','375']],skills:[{k:'Q',n:'Garras de Cristal',c:'40 energia',cd:'3,5s',d:'Golpe duplo. Primeiro: 60 / 95 / 130 / 165. Segundo: 70 / 110 / 150 / 190.'},{k:'W',n:'Escama Dura',c:'65 energia',cd:'10s',d:'Reduz dano recebido em 30% por 3s. Próximo ataque cura 5% da vida máxima.'},{k:'E',n:'Salto Estrutural',c:'55 energia',cd:'11s',d:'Salta para um local. Causa 80 / 120 / 160 / 200 de dano e reduz velocidade inimiga em 30%.'},{k:'R',n:'Forma Colossal',c:'90 energia',cd:'75s · Nv6',d:'Cresce: +25% de Vida Máxima, +20 de Ataque, ataques atingem área por 12s.'}]},
{team:'TIME LUZ — Colmeia da Criação',name:'BABY CONSTRUTORA',role:'Suporte',stars:'⭐',lane:'Inferior (com Atirador)',quote:'Construo, reparo e cuido.',stats:[['Vida','500','1.650'],['Energia','500','1.200'],['Ataque','15','40'],['Defesa','12','35'],['Velocidade','340','370'],['Alcance','500','600']],skills:[{k:'Q',n:'Ferramenta de Cura',c:'55 energia',cd:'5s',d:'Cura um aliado em 80 / 130 / 180 / 230 de vida ao longo de 2s.'},{k:'W',n:'Escudo de Mel',c:'70 energia',cd:'9s',d:'Escudo de 100 / 150 / 200 / 250 de vida em um aliado e +15% velocidade por 3s.'},{k:'E',n:'Reparar Estrutura',c:'85 energia',cd:'15s',d:'Restaura 15% da vida de uma torre próxima. Não pode ser usada em combate.'},{k:'R',n:'Colmeia Protetora',c:'110 energia',cd:'85s · Nv6',d:'Zona que cura 40 / 60 / 80 de vida por segundo para todos os aliados dentro por 5s.'}]},
{team:'TIME LUZ — Colmeia da Criação',name:'SHIBA VELOZ',role:'Atirador',stars:'⭐⭐⭐',lane:'Inferior',quote:'Chego primeiro, atiro rápido, vou embora antes de ver.',stats:[['Vida','450','1.450'],['Energia','360','800'],['Ataque','32','110'],['Defesa','8','25'],['Velocidade','360','390'],['Alcance','600','700']],skills:[{k:'Q',n:'Fogo Rápido',c:'30 energia',cd:'Ativa',d:'Próximos 3 ataques disparam mais rápido. +15% / +20% / +25% / +30% de velocidade de ataque.'},{k:'W',n:'Foguete de Energia',c:'50 energia',cd:'7s',d:'Dispara um foguete no primeiro inimigo. 90 / 140 / 190 / 240 de dano.'},{k:'E',n:'Salto Ágil',c:'40 energia',cd:'10s',d:'Salta para trás rapidamente. Não causa dano, mas escapa de perseguidores.'},{k:'R',n:'Barragem Celestial',c:'100 energia',cd:'70s · Nv6',d:'Dispara 12 tiros em cone. Cada tiro causa 70 / 100 / 130 de dano. Mais tiros no centro.'}]},
{team:'TIME SOMBRA — Colmeia do Eco',name:'LOBO SOMBRIO',role:'Assassino',stars:'⭐⭐⭐⭐',lane:'Selva',quote:'Você não me vê até ser tarde demais.',stats:[['Vida','520','1.550'],['Energia','340','780'],['Ataque','40','125'],['Defesa','11','30'],['Velocidade','370','410']],skills:[{k:'Q',n:'Presa Sombria',c:'35 energia',cd:'4s',d:'Causa 65 / 100 / 135 / 170 de dano. Se atacar pelas costas: +30% de dano.'},{k:'W',n:'Manto das Trevas',c:'60 energia',cd:'12s',d:'Fica invisível por 2,5 / 3 / 3,5 / 4s. Sair da invisibilidade: próximo ataque causa +40 de dano extra.'},{k:'E',n:'Correr pela Sombra',c:'45 energia',cd:'8s',d:'Salta para trás do inimigo. Causa 50 / 75 / 100 / 125 de dano e reduz sua defesa em 8% por 3s.'},{k:'R',n:'Matar Silencioso',c:'80 energia',cd:'60s · Nv6',d:'Avança até um inimigo com menos de 30% de vida. Causa 250 / 380 / 510 de dano. Se ele morrer, recarrega.'}]},
{team:'TIME SOMBRA — Colmeia do Eco',name:'DRAGÃO INFERNAL',role:'Tanque',stars:'⭐⭐',lane:'Superior',quote:'O fogo não perdoa — ele consome.',stats:[['Vida','680','2.900'],['Energia','330','760'],['Ataque','30','88'],['Defesa','24','65'],['Velocidade','310','340']],skills:[{k:'Q',n:'Sopro de Fogo',c:'55 energia',cd:'5s',d:'Cospe fogo em cone à frente. 70 / 110 / 150 / 190 de dano + 15 de fogo por 3s.'},{k:'W',n:'Couraça de Cinzas',c:'70 energia',cd:'10s',d:'Escudo de 120 / 180 / 240 / 300 de vida. Inimigos próximos recebem 20 de dano por segundo.'},{k:'E',n:'Investida Flamejante',c:'65 energia',cd:'11s',d:'Avança, pegando inimigos no caminho. 80 / 120 / 160 / 200 de dano + atordoamento de 0,6s.'},{k:'R',n:'Fogo Antigo',c:'95 energia',cd:'85s · Nv6',d:'Chamas em grande área. 150 / 250 / 350 de dano a cada 1,5s por 6s. Inimigos queimam, perdendo 30 de vida/s.'}]},
{team:'TIME SOMBRA — Colmeia do Eco',name:'RAPOSA ILUSÃO',role:'Mago',stars:'⭐⭐⭐⭐',lane:'Central',quote:'Qual sou eu? Qual é real?',stats:[['Vida','460','1.600'],['Energia','480','1.150'],['Ataque','16','48'],['Defesa','9','28'],['Velocidade','350','380'],['Alcance','520','620']],skills:[{k:'Q',n:'Bola de Luz',c:'50 energia',cd:'4,5s',d:'Lança uma esfera que causa 85 / 130 / 175 / 220 de dano. Passa por inimigos leves.'},{k:'W',n:'Espelho Ilusório',c:'75 energia',cd:'10s',d:'Cria um clone idêntico que espelha seu movimento por 4s. Clones causam 40% do seu dano.'},{k:'E',n:'Trocar de Lugar',c:'60 energia',cd:'7s',d:'Teletransporta-se para a posição do seu clone. Clone desaparece e atordoa inimigos próximos por 0,8s.'},{k:'R',n:'Exército de Sombras',c:'115 energia',cd:'95s · Nv6',d:'Cria 4 clones ao redor. Cada um dispara uma Bola de Luz. Se acertarem, explodem causando 180 / 280 / 380 de dano em área.'}]},
{team:'TIME SOMBRA — Colmeia do Eco',name:'ARANHA TEIA',role:'Suporte / Controle',stars:'⭐⭐',lane:'Inferior',quote:'Não corra. A teia já está no seu caminho.',stats:[['Vida','510','1.680'],['Energia','470','1.050'],['Ataque','18','45'],['Defesa','13','36'],['Velocidade','335','365'],['Alcance','530','630']],skills:[{k:'Q',n:'Fio de Seda',c:'45 energia',cd:'5s',d:'Prende o primeiro inimigo. Reduz velocidade em 40% por 2s. Causa 50 / 80 / 110 / 140 de dano.'},{k:'W',n:'Visão na Escuridão',c:'35 energia',cd:'20s',d:'Revela uma área do mapa por 3 / 4 / 5 / 6s. Mostra inimigos invisíveis também.'},{k:'E',n:'Teia no Chão',c:'70 energia',cd:'12s',d:'Armadilha invisível. Inimigo que pisa fica preso 1 / 1,2 / 1,4 / 1,6s e revelado. Dano: 60 / 90 / 120 / 150. Dura 60s.'},{k:'R',n:'Rede Mundial',c:'105 energia',cd:'80s · Nv6',d:'Teias em área grande. Todos os inimigos presos 1,5s e lentos 40% por 3s. Dano: 120 / 180 / 240.'}]},
{team:'TIME SOMBRA — Colmeia do Eco',name:'OLHO ABISSO',role:'Atirador de Longo Alcance',stars:'⭐⭐⭐',lane:'Central',quote:'Eu vejo o que você tenta esconder.',stats:[['Vida','440','1.420'],['Energia','380','860'],['Ataque','26','98'],['Defesa','7','24'],['Velocidade','325','355'],['Alcance','650','800']],skills:[{k:'Q',n:'Raio do Vazio',c:'12/s',cd:'Canalização',d:'Raio contínuo. Quanto mais tempo no alvo, mais dano: 25 → 45 → 70 por segundo. Movimento reduz a precisão.'},{k:'W',n:'Marcação',c:'45 energia',cd:'8s',d:'Marca um inimigo. Você o vê mesmo atrás de paredes e ele recebe +15% de dano de todos por 4s.'},{k:'E',n:'Distorção Espacial',c:'55 energia',cd:'11s',d:'Teleporta-se curta distância. Marca que acelera aliados que passam por ela em 20% por 2s.'},{k:'R',n:'Olho do Abismo',c:'90 energia',cd:'75s · Nv6',d:'Canaliza 1,5s e dispara um raio que atravessa TODO o mapa. Causa 300 / 450 / 600 de dano. Mais dano quanto mais longe o inimigo está.'}]},
];
const CORE_ITEMS=[
{cat:'DEFESA',name:'Armadura de Folhas',price:450,eff:'+200 Vida, +15 Defesa',pas:'—'},
{cat:'DEFESA',name:'Couro Ancestral',price:900,eff:'+400 Vida, +30 Defesa',pas:'+10% de regeneração de vida'},
{cat:'DEFESA',name:'Cristal Infinito',price:1500,eff:'+600 Vida, +45 Defesa, +30 Magia',pas:'Abaixo de 30% de vida: escudo de 200 por 4s (60s recarga)'},
{cat:'DEFESA',name:'Montanha Eterna',price:2800,eff:'+900 Vida, +60 Defesa, +40 Resistência Mágica',pas:'Reduz dano recebido de heróis próximos em 10%'},
{cat:'ATAQUE',name:'Lâmina Afiada',price:400,eff:'+15 Ataque',pas:'—'},
{cat:'ATAQUE',name:'Espada da Colmeia',price:850,eff:'+35 Ataque',pas:'Ataques causam +8 de dano verdadeiro'},
{cat:'ATAQUE',name:'Fogo Sagrado',price:1450,eff:'+55 Ataque, +15% Velocidade de Ataque',pas:'Queima o alvo: 12 de dano/s por 3s'},
{cat:'ATAQUE',name:'Trovão Celestial',price:2700,eff:'+80 Ataque, +30% Velocidade de Ataque',pas:'20% de chance de raio atingir 2 inimigos causando 100 de dano mágico'},
{cat:'MÁGICO',name:'Pó de Estrela',price:420,eff:'+20 Poder Mágico',pas:'—'},
{cat:'MÁGICO',name:'Luz da Lua',price:880,eff:'+45 Poder Mágico, +150 Energia',pas:'+10% de Velocidade de Movimento'},
{cat:'MÁGICO',name:'Arco-Íris Interior',price:1400,eff:'+70 Poder Mágico, +200 Vida',pas:'Habilidades curam você em 6% do dano causado'},
{cat:'MÁGICO',name:'Núcleo Infinito',price:2750,eff:'+110 Poder Mágico, +300 Energia',pas:'Habilidades têm 15% de chance de recarregar instantaneamente'},
{cat:'MOVIMENTO',name:'Botas Leves',price:300,eff:'+40 Velocidade',pas:'—'},
{cat:'MOVIMENTO',name:'Passo das Águas',price:750,eff:'+60 Velocidade, +15% de Velocidade de Movimento fora de combate',pas:'Atravessa unidades'},
{cat:'MOVIMENTO',name:'Vento Rápido',price:1300,eff:'+50 Velocidade, +20% de Velocidade de Movimento',pas:'Reduz tempo de recarga de habilidades em 10%'},
];
const CORE_RECIPES=[
{name:'Coroa da Colmeia',recipe:'Cristal Infinito + Luz da Lua + 500',price:2400,eff:'+500 Vida, +50 Poder Mágico, +200 Energia. Cura 30 de vida/s.'},
{name:'Lâmina do Guardião',recipe:'Espada da Colmeia + Armadura de Folhas + 600',price:1850,eff:'+40 Ataque, +250 Vida. Ataques recuperam 10 de vida.'},
{name:'INFINYT — Item Supremo',recipe:'Núcleo Infinito + Montanha Eterna + Trovão Celestial',price:7050,eff:'+100 Ataque, +110 Magia, +900 Vida. Todo dano causado acumula em um escudo.'},
];
const CORE_MONSTERS=[
{name:'Guardião Verde',bonus:'Cura contínua por 60s'},
{name:'Fera de Fogo',bonus:'+20% de dano em estruturas'},
{name:'Espírito Rápido',bonus:'+15% de velocidade de movimento'},
{name:'Guardião da Colmeia',bonus:'+10% de ataque +10% de velocidade para todo o time por 3 min'},
];
type MatchRec={id:string;value:any};
type Screen='home'|'heroes'|'rules'|'match'|'shop'|'result'|'formula'|'gdd'|'aetherion'|'elenco2'|'mobile'|'selecao'|'chefao'|'motores'|'lore'|'gameplay'|'guardioes'|'itens'|'hud'|'registro'|'clas'|'cenario3d'|'moba'|'engines'|'complemento'|'browser'|'gamebridge'|'qualidade'|'configuracoes'|'rtx';
type Quality2Id='batata'|'equilibrado'|'alto'|'ultra';
const QUALITY2_PRESETS:Record<Quality2Id,{label:string;fps:number;desc:string;shadows:string;particles:string;flash:boolean;tremor:boolean;trees:number;canvasW:number;canvasH:number;detail:string}> = {
  batata:{label:'BATATA',fps:30,desc:'Celular fraco • mais leve possível',shadows:'Sem sombra',particles:'Sem partículas',flash:false,tremor:false,trees:6,canvasW:800,canvasH:480,detail:'Arena simples, sem tremor, sem flash. Responde rápido e economiza bateria.'},
  equilibrado:{label:'EQUILIBRADO',fps:45,desc:'Celular intermediário • equilibrado',shadows:'Sombra simples',particles:'Partículas médias',flash:false,tremor:false,trees:14,canvasW:1000,canvasH:600,detail:'Sombra simples e partículas médias. Boa para jogar todo dia.'},
  alto:{label:'ALTO',fps:60,desc:'Celular bom / PC • padrão recomendado',shadows:'Sombra',particles:'Partículas',flash:true,tremor:true,trees:22,canvasW:1200,canvasH:720,detail:'Sombra, partículas, flash e tremor ligados. Visual completo sem pesar demais.'},
  ultra:{label:'ULTRA 8K',fps:60,desc:'PC / celular topo • máximo visual',shadows:'Sombra suave',particles:'Partículas cheias',flash:true,tremor:true,trees:32,canvasW:1600,canvasH:900,detail:'Sombra suave, partículas cheias, brilho e reflexo. Máximo visual desta página web.'},
};
const RTX_COMPONENTS=[
  {name:'GPU — chip Blackwell',what:'O processador gráfico que calcula imagem, física e IA.',crypy:'Render da arena, heróis, cristal e efeitos de habilidade.'},
  {name:'VRAM GDDR7',what:'Memória rápida da placa, onde ficam texturas e cena.',crypy:'Texturas do mapa, skins e partículas sem engasgar.'},
  {name:'CUDA Cores',what:'Muitos núcleos para processamento paralelo.',crypy:'Física, partículas e cálculos em paralelo na arena.'},
  {name:'RT Cores',what:'Núcleos dedicados a ray tracing.',crypy:'Reflexos do cristal e do Núcleo, luz e sombras realistas.'},
  {name:'Tensor Cores',what:'Núcleos dedicados a IA acelerada.',crypy:'DLSS, IA dos bots e recursos de Neural Rendering.'},
  {name:'NVENC / NVDEC',what:'Codificação e decodificação de vídeo por hardware.',crypy:'Gravar e transmitir partida com menos peso na CPU.'},
  {name:'Sistema de resfriamento',what:'Ventoinhas, dissipador e fluxo de ar da placa.',crypy:'Mantém FPS estável em partida longa e teamfight.'},
  {name:'PCB',what:'A placa de circuito que conecta todos os componentes.',crypy:'Base física que liga GPU, VRAM e alimentação.'},
  {name:'Conectores de energia',what:'Alimentação extra que a placa precisa além do slot.',crypy:'Energia estável para manter clocks em partida longa.'},
  {name:'DisplayPort / HDMI',what:'Saídas de vídeo para o monitor.',crypy:'Liga o monitor com G-SYNC e alta taxa de atualização.'},
  {name:'Barramento PCIe',what:'Conexão da placa com a placa-mãe.',crypy:'Caminho rápido entre CPU, placa e resto do PC.'},
];
const RTX_TECH=[
  {tech:'DLSS 5',func:'Renderização e aprimoramento gráfico com IA, conforme a tabela atual da NVIDIA.',crypy:'Arena mais nítida e leve: mais FPS sem perder detalhe.',path:'A'},
  {tech:'Neural Rendering',func:'Renderização neural.',crypy:'Luz, materiais e cristal com aparência mais real.',path:'AB'},
  {tech:'NVIDIA Reflex',func:'Redução da latência.',crypy:'Clique e habilidade respondem mais rápido na luta.',path:'A'},
  {tech:'NVIDIA ACE',func:'Humanos digitais e assistentes de IA.',crypy:'BABY e LUCY como assistentes e personagens com voz e reação.',path:'AB'},
  {tech:'NVIDIA Studio',func:'Ferramentas para criação e produção.',crypy:'Produzir arte, vídeo e material da Colmeia.',path:'A'},
  {tech:'NVENC / NVDEC',func:'Codificação e decodificação de vídeo.',crypy:'Gravar gameplay e lives da Colmeia com qualidade.',path:'A'},
  {tech:'G-SYNC',func:'Sincronização da imagem com o monitor.',crypy:'Imagem sem rasgo quando o FPS varia na teamfight.',path:'A'},
  {tech:'NVIDIA Broadcast',func:'Recursos de áudio e vídeo com IA.',crypy:'Voz limpa e fundo limpo nas lives e chamadas.',path:'A'},
  {tech:'CUDA / Tensor (estudo)',func:'Processamento paralelo e IA acelerada para computação.',crypy:'Estudar arquitetura RTX para IA e computação gráfica.',path:'B'},
  {tech:'Omniverse (estudo)',func:'Criação 3D colaborativa.',crypy:'Estudar cena 3D colaborativa e simulação.',path:'B'},
];
const RTX_PLUGINS=[
  {plugin:'DLSS Plugin',motor:'Unity / Unreal',use:'DLSS 5 na arena: mais FPS com imagem nítida.',path:'A'},
  {plugin:'NVIDIA Reflex Plugin',motor:'Unity / Unreal',use:'Menos latência entre clique, habilidade e tela.',path:'A'},
  {plugin:'NVIDIA RTXGI',motor:'Unreal / Unity',use:'Iluminação global: luz que rebate na selva e no cristal.',path:'A'},
  {plugin:'NVIDIA DLSS Frame Generation',motor:'Unity / Unreal',use:'Gera quadros com IA para subir FPS percebido.',path:'A'},
  {plugin:'NVIDIA OptiX',motor:'Ray tracing',use:'Ray tracing acelerado para testes de luz e reflexo.',path:'B'},
  {plugin:'NVIDIA Omniverse',motor:'Criação 3D',use:'Criação 3D colaborativa e simulação de cena.',path:'B'},
  {plugin:'NVIDIA Broadcast SDK',motor:'SDK',use:'Áudio e vídeo com IA em lives e gravações.',path:'A'},
  {plugin:'NVIDIA PhysX',motor:'Unity / Unreal',use:'Física: empurrões, colisão e partículas da arena.',path:'AB'},
  {plugin:'NVIDIA Ansel',motor:'Captura',use:'Captura de fotos da arena em alta qualidade.',path:'A'},
  {plugin:'NVIDIA GeForce Experience',motor:'App NVIDIA',use:'Otimização e gravação no PC com placa GeForce.',path:'A'},
];
type GraphicsPresetId='baixa'|'media'|'alta'|'ultra';
type DeviceMode='auto'|'mobile'|'desktop';
const GRAPHICS_PRESETS:Record<GraphicsPresetId,{label:string;desc:string;fps:number;shadows:boolean;particles:string;animations:boolean;glow:boolean;resolution:string;detail:string}>={
  baixa:{label:'Baixa',desc:'Celular fraco • economiza bateria',fps:30,shadows:false,particles:'Desligadas',animations:false,glow:false,resolution:'70%',detail:'Sem sombras, sem brilho, sem animação. O jogo fica leve e responde rápido.'},
  media:{label:'Média',desc:'Celular intermediário • equilibrada',fps:45,shadows:true,particles:'Baixas',animations:true,glow:false,resolution:'85%',detail:'Sombras ligadas, partículas leves e animações ligadas. Boa para o dia a dia.'},
  alta:{label:'Alta',desc:'Celular bom / PC • padrão recomendado',fps:60,shadows:true,particles:'Médias',animations:true,glow:true,resolution:'100%',detail:'Visual completo com brilho e partículas médias, sem pesar demais.'},
  ultra:{label:'Ultra',desc:'PC / celular topo • máximo visual',fps:60,shadows:true,particles:'Altas',animations:true,glow:true,resolution:'100% + nitidez',detail:'Tudo no máximo: sombras, brilho, partículas altas e animações cheias.'},
};
const PRO_MODES=[
{id:'rapida',icon:'⚡',name:'PARTIDA RÁPIDA',desc:'Partidas 5v5. Escolha de heróis antes do início. Formação automática das equipes. Objetivo: destruir o Núcleo Infinito adversário. Sem impacto obrigatório na classificação competitiva.',cta:'JOGAR RÁPIDA',rule:'Sem impacto obrigatório em ranking'},
{id:'ranqueada',icon:'🏆',name:'RANQUEADA',desc:'Partidas competitivas 5v5. Formação de equipes por classificação. Sistema de vitórias e derrotas. Progressão por divisões e categorias. Histórico de desempenho. Regras competitivas iguais para todos.',cta:'JOGAR RANQUEADA',rule:'Mostra pontos de ranking na partida'},
{id:'treino',icon:'🎯',name:'TREINO',desc:'Ambiente individual de treinamento. Teste dos 10 Guardiões. Treinamento de habilidades Q, W, E e R. Teste de dano, defesa, alcance e movimentação. Prática contra unidades e estruturas controladas por IA.',cta:'ABRIR TREINO',rule:'Mostra boneco de teste + alvos de IA'},
{id:'personalizada',icon:'🔒',name:'PERSONALIZADA',desc:'Criação de partidas privadas. Convite de jogadores. Configuração de equipes. Seleção de heróis. Possibilidade de partidas de treinamento entre grupos.',cta:'CRIAR PERSONALIZADA',rule:'Permite escolher o time antes de jogar'},
] as const;
const PRO_DECISIONS=[
{id:1,title:'Confirmar o limite oficial de níveis: 10 ou 18',status:'⏳ Pendente'},
{id:2,title:'Assassino: será 6ª função ou especialização de outra?',status:'⏳ Pendente'},
{id:3,title:'Definir curva de experiência e atributos por nível',status:'⏳ Pendente'},
{id:4,title:'Balanceamento: habilidades, itens e recompensas',status:'⏳ Pendente'},
{id:5,title:'Requisitos técnicos do multiplayer online 5v5',status:'⏳ Pendente'},
];
const PRO_SYSTEM_STATUS=[
{name:'IV · Modos de Jogo',status:'Design',note:'Definido em design; implementação e testes pendentes'},
{name:'V · Níveis e Progressão',status:'Design',note:'Curva, valores por nível e balanceamento pendentes'},
{name:'VI · Sons e Efeitos Visuais',status:'Design',note:'Direção definida; modelos, animação, gravação e integração Unity pendentes'},
{name:'Partida 5v5 (protótipo web)',status:'Em teste',note:'Você + bots no navegador'},
{name:'Clãs / RPG',status:'Em teste',note:'Bônus aplicados na partida'},
{name:'Cenário 3D / Arena',status:'Em desenvolvimento',note:'Arena interativa abaixo, na aba CENÁRIO 3D'},
{name:'Multiplayer online 5v5',status:'Design',note:'Requisitos técnicos pendentes — decisão 05'},
];
const ENGINE_TABLE=[
{motor:'Unity — URP (oficial)',uso:'Motor oficial CRYPY-LEGENDS · PC + Mobile',plugin:'URP',para:'Render leve, 60 FPS em celular intermediário'},
{motor:'Unity — URP',uso:'Câmera e apresentação',plugin:'Cinemachine',para:'Câmeras de arena, perseguição e replay'},
{motor:'Unity — URP',uso:'Controles PC + Mobile',plugin:'Input System',para:'Teclado, mouse, joystick virtual e toque'},
{motor:'Unity — URP',uso:'Movimento de bots e minions',plugin:'NavMesh',para:'Navegação por rotas, selva e desvio de torres'},
{motor:'Unity — URP',uso:'Visuais de habilidades',plugin:'Shader Graph',para:'Cristais, energia da Colmeia e efeitos por clã'},
{motor:'Unity — URP',uso:'Explosões e ultimates',plugin:'VFX Graph',para:'Partículas GPU de Supremo, veneno e escudo'},
{motor:'Unity — URP',uso:'Cenas e transições',plugin:'Timeline',para:'Abertura, vitória, derrota e cinemáticas'},
{motor:'Unity — URP',uso:'Skins e mapas',plugin:'Addressables',para:'Baixar skin/mapa sem rebuild do jogo inteiro'},
{motor:'Unity — URP',uso:'Multiplayer',plugin:'Netcode for GameObjects',para:'Servidor autoritativo, predição e reconciliação'},
{motor:'Unreal 5 (alternativa)',uso:'PC / console com visual de ponta',plugin:'Niagara',para:'VFX de ultimates e explosões'},
{motor:'Unreal 5 (alternativa)',uso:'Iluminação e geometria',plugin:'Lumen + Nanite',para:'Luz dinâmica e malhas detalhadas'},
{motor:'Unreal 5 (alternativa)',uso:'Física e destruição',plugin:'Chaos',para:'Torres, estruturas e impactos'},
{motor:'Unreal 5 (alternativa)',uso:'Personagens cinemáticos',plugin:'MetaHuman',para:'Rostos e animações de apresentação'},
{motor:'Ferramentas',uso:'Modelagem 3D',plugin:'Blender',para:'Heróis, torres, cristal e cenário'},
{motor:'Ferramentas',uso:'Texturas',plugin:'Substance 3D Painter',para:'Materiais de cristal, metal e energia'},
{motor:'Ferramentas',uso:'Arte 2D',plugin:'Krita / GIMP',para:'Ilustrações, ícones e HUD'},
{motor:'Ferramentas',uso:'Pintura de materiais',plugin:'ArmorPaint',para:'Pintura direta em modelos 3D'},
{motor:'Ferramentas',uso:'Áudio adaptativo',plugin:'FMOD',para:'Música, habilidades, alertas e vitória/derrota'},
{motor:'Ferramentas',uso:'Animação rápida',plugin:'Mixamo',para:'Protótipo de andar, atacar e pular'},
];
const PROTOTYPE_CHECKLIST=[
{item:'Movimentação WASD / clique',web:'✓ Protótipo web',unity:'A implementar no build Unity'},
{item:'Habilidades QWER + Supremo no nível 6',web:'✓ Protótipo web',unity:'A implementar no build Unity'},
{item:'Minions, torres, Nexus / cristal',web:'✓ Protótipo web',unity:'A implementar no build Unity'},
{item:'Ouro, XP, níveis 1–18 e loja até 6 itens',web:'✓ Protótipo web',unity:'A implementar no build Unity'},
{item:'Clãs com vantagem / fraqueza',web:'✓ Protótipo web',unity:'A implementar no build Unity'},
{item:'Arena 3D com bonecos',web:'✓ Protótipo web (aba CENÁRIO 3D)',unity:'A implementar com URP + Cinemachine'},
{item:'Sons sintetizados WebAudio',web:'✓ Protótipo web',unity:'A substituir por FMOD no build Unity'},
{item:'Multiplayer online 5v5 real',web:'— Protótipo é você + bots',unity:'Pendente — Netcode + servidor autoritativo'},
{item:'Modelos finais e gravações',web:'— Fotos do documento',unity:'Pendente — Blender + FMOD'},
];
function playProTone(kind:'attack'|'heal'|'tower'|'victory'|'skill'){
  try{
    const AC=(window as any).AudioContext||(window as any).webkitAudioContext; if(!AC) return;
    const ctx=new AC(); const now=ctx.currentTime;
    const notes:Record<string,number[]>={attack:[220,180],heal:[520,660,880],tower:[110,90,70],victory:[523,659,784,1046],skill:[330,440,550]};
    const freqs=notes[kind]||[440];
    freqs.forEach((f,i)=>{ const o=ctx.createOscillator(); const g=ctx.createGain(); o.type=kind==='heal'||kind==='victory'?'sine':'square'; o.frequency.setValueAtTime(f,now+i*0.13); g.gain.setValueAtTime(0.0001,now+i*0.13); g.gain.exponentialRampToValueAtTime(0.12,now+i*0.13+0.02); g.gain.exponentialRampToValueAtTime(0.0001,now+i*0.13+0.22); o.connect(g); g.connect(ctx.destination); o.start(now+i*0.13); o.stop(now+i*0.13+0.25); });
    setTimeout(()=>{ try{ctx.close();}catch{} },1200);
  }catch{}
}
type GameMap='AETHERION CLÁSSICO'|'FLORESTA ORIENTAL'|'ARENA CELESTIAL'|'ARENA DOURADA 3v3'|'TEMPLO DOURADO'|'SELVA MÍSTICA';

const fmt=(s:number)=>`${Math.floor(s/60)}:${String(Math.floor(s%60)).padStart(2,'0')}`;
const LANES=[
  {name:'TOP', pts:[[120,780],[120,120],[780,120]]},
  {name:'MID', pts:[[120,780],[450,450],[780,120]]},
  {name:'BOT', pts:[[120,780],[780,780],[780,120]]},
];
// towers along each lane: 3 blue near base, 3 red near enemy base
function towerPos(lane:number, idx:number, team:string){
  const pts=LANES[lane].pts;
  // parameter t along path 0..1
  const t = team==='blue' ? [0.10,0.22,0.34][idx] : [0.66,0.78,0.90][idx];
  const total=2; const seg=Math.min(1, Math.floor(t*total)); const lt=t*total-seg;
  const a=pts[seg], b=pts[Math.min(2,seg+1)];
  return {x:a[0]+(b[0]-a[0])*lt, y:a[1]+(b[1]-a[1])*lt};
}

export default function App(){
  const [screen,setScreen]=useState<Screen>('home');
  const [graphicsPreset,setGraphicsPreset]=useState<GraphicsPresetId>('alta');
  const [deviceMode,setDeviceMode]=useState<DeviceMode>('auto');
  const [graphicsShadows,setGraphicsShadows]=useState(true);
  const [graphicsParticles,setGraphicsParticles]=useState('Médias');
  const [graphicsAnimations,setGraphicsAnimations]=useState(true);
  const [graphicsGlow,setGraphicsGlow]=useState(true);
  const [graphicsResolution,setGraphicsResolution]=useState('100%');
  const [graphicsFps,setGraphicsFps]=useState(60);
  const [graphicsMsg,setGraphicsMsg]=useState('');
  const [graphicsSaving,setGraphicsSaving]=useState(false);
  const [graphicsRecordId,setGraphicsRecordId]=useState<string|null>(null);
  const [quality2,setQuality2]=useState<Quality2Id>('alto');
  const [fpsTesting,setFpsTesting]=useState(false);
  const [fpsResult,setFpsResult]=useState('');
  const [autoAttack,setAutoAttack]=useState(false);
  const [buttonSize,setButtonSize]=useState<'P'|'M'|'G'>('M');
  const [vrMode,setVrMode]=useState<'espelho'|'vr'|'va'>('espelho');
  const [ipd,setIpd]=useState(63);
  const [vrHeight,setVrHeight]=useState(170);
  const [gyroOn,setGyroOn]=useState(false);
  const [gyroTilt,setGyroTilt]=useState({beta:0,gamma:0});
  const [glassesTest,setGlassesTest]=useState(false);
  const [configMsg,setConfigMsg]=useState('');
  const [rtxPath,setRtxPath]=useState<'todos'|'A'|'B'>('todos');
  const [rtxQuality,setRtxQuality]=useState<'sem'|'ligado'|'ultra'>('ligado');
  const [winWidth,setWinWidth]=useState(typeof window!=='undefined'?window.innerWidth:1200);
  const previewCanvasRef=useRef<HTMLCanvasElement>(null);
  const previewCanvasRef2=useRef<HTMLCanvasElement>(null);
  const q2=QUALITY2_PRESETS[quality2];
  const effectivePlatform=deviceMode==='auto'?(winWidth<768?'MOBILE':'DESKTOP'):deviceMode.toUpperCase();
  const btnPx=buttonSize==='P'?44:buttonSize==='M'?60:76;
  useEffect(()=>{ const onResize=()=>setWinWidth(window.innerWidth); window.addEventListener('resize',onResize); return ()=>window.removeEventListener('resize',onResize); },[]);
  useEffect(()=>{ if(!gyroOn) return; const h=(e:any)=>setGyroTilt({beta:Math.round(e.beta||0),gamma:Math.round(e.gamma||0)}); window.addEventListener('deviceorientation',h); return ()=>window.removeEventListener('deviceorientation',h); },[gyroOn]);
  async function saveConfigVR(next:any){
    try{
      const lr=await fetch("actions",{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({action:'records.list',args:{collection:'crypy_config_vr_rtx'}})});
      const lj=await lr.json(); const existing=(lj.data?.records||[])[0];
      if(existing){ const r=await fetch("actions",{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({action:'records.replace',args:{collection:'crypy_config_vr_rtx',id:existing.id,value:next}})}); const j=await r.json(); if(!r.ok||j.error) throw new Error(j.error||'falha'); }
      else { const r=await fetch("actions",{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({action:'records.create',args:{collection:'crypy_config_vr_rtx',value:next,idempotency_key:'crypy-config-vr-rtx-v1'}})}); const j=await r.json(); if(!r.ok||j.error) throw new Error(j.error||'falha'); }
      setConfigMsg('Configuração salva: qualidade, plataforma, VR/VA e RTX.');
    }catch{ setConfigMsg('Configuração aplicada nesta sessão — salvamento indisponível no momento.'); }
  }
  async function applyQuality2(id:Quality2Id,msg?:string){
    setQuality2(id); const p=QUALITY2_PRESETS[id];
    const next={quality:id,platform:deviceMode,vrMode,ipd,vrHeight,autoAttack,buttonSize,rtxQuality,updatedAt:new Date().toISOString()};
    setConfigMsg(msg||`Qualidade aplicada: ${p.label} • ${p.fps} FPS estimados • Canvas ${p.canvasW}×${p.canvasH} • ${p.shadows} • ${p.particles}.`);
    await saveConfigVR(next);
  }
  async function autoQuality(){
    const cores=(navigator as any).hardwareConcurrency||4;
    let pick:Quality2Id='alto';
    if(winWidth<480||cores<=4) pick='batata'; else if(winWidth<820) pick='equilibrado'; else if(cores>=8&&winWidth>=1280) pick='ultra';
    await applyQuality2(pick,`AUTO QUALIDADE: ${QUALITY2_PRESETS[pick].label} — largura ${winWidth}px • núcleos ${cores}.`);
  }
  function testFps(){
    if(fpsTesting) return; setFpsTesting(true); setFpsResult('Testando FPS por 3s… mexa na prévia e observe.');
    let frames=0; const start=performance.now(); let rafId=0;
    const loop=()=>{ frames++; if(performance.now()-start<3000){ rafId=requestAnimationFrame(loop); } else { const measured=Math.round(frames/3); setFpsResult(`FPS medido na prévia: ${measured} FPS em 3s (${frames} quadros). Estimado do preset ${q2.label}: ${q2.fps} FPS.`); setFpsTesting(false); } };
    rafId=requestAnimationFrame(loop);
  }
  async function setVrModeSaved(mode:'espelho'|'vr'|'va'){
    setVrMode(mode);
    const label=mode==='vr'?'VR LADO A LADO':mode==='va'?'VA / AR SIMULADO':'MODO ESPELHO';
    setConfigMsg(`${label} ativado. ${mode==='vr'?'Coloque o celular no óculos universal / cardboard.':mode==='va'?'Arena semi-transparente + HUD flutuante.':'Tela normal.'}`);
    await saveConfigVR({quality:quality2,platform:deviceMode,vrMode:mode,ipd,vrHeight,autoAttack,buttonSize,rtxQuality,updatedAt:new Date().toISOString()});
  }
  function testGlasses(){ setGlassesTest(true); setConfigMsg('TESTAR ÓCULOS: grade de calibragem por 5s — alinhe os dois olhos no centro.'); setTimeout(()=>setGlassesTest(false),5000); }
  useEffect(()=>{
    const draw=(canvas:HTMLCanvasElement|null,offset:number)=>{
      if(!canvas) return; const ctx=canvas.getContext('2d'); if(!ctx) return;
      const W=canvas.width,H=canvas.height; ctx.clearRect(0,0,W,H);
      ctx.fillStyle='#0d3320'; ctx.fillRect(0,0,W,H);
      ctx.strokeStyle='#1a6cff'; ctx.lineWidth=18; ctx.beginPath(); ctx.moveTo(0,0); ctx.lineTo(W,H); ctx.stroke();
      ctx.strokeStyle='#e8c85a'; ctx.lineWidth=16; ctx.beginPath(); ctx.moveTo(40,H-40); ctx.lineTo(W/2,H/2); ctx.lineTo(W-40,40); ctx.stroke();
      for(let i=0;i<q2.trees;i++){ const x=(i*137+offset*20)%W; const y=(i*89+offset*13)%H; if(q2.shadows!=='Sem sombra'){ ctx.fillStyle='rgba(0,0,0,.35)'; ctx.beginPath(); ctx.ellipse(x+10,y+10,22,8,0,0,Math.PI*2); ctx.fill(); } ctx.fillStyle='#1e7a3a'; ctx.beginPath(); ctx.arc(x,y,16,0,Math.PI*2); ctx.fill(); }
      ctx.fillStyle='#ffd34d'; ctx.beginPath(); ctx.arc(W/2,H/2,28,0,Math.PI*2); ctx.fill(); ctx.strokeStyle='#fff'; ctx.lineWidth=2; ctx.stroke();
      ctx.fillStyle='#fff'; ctx.font='bold 18px sans-serif'; ctx.textAlign='center'; ctx.fillText('CRISTAL',W/2,H/2+48);
      if(q2.particles!=='Sem partículas'){ const n=q2.particles==='Partículas cheias'?40:q2.particles==='Partículas'?22:10; for(let i=0;i<n;i++){ ctx.fillStyle=i%2?'#2fe07a':'#ffd34d'; ctx.beginPath(); ctx.arc((i*97+offset*7)%W,(i*61)%H,3,0,Math.PI*2); ctx.fill(); } }
      if(q2.flash){ ctx.fillStyle='rgba(255,255,255,.75)'; ctx.beginPath(); ctx.arc(W*0.72,H*0.28,14,0,Math.PI*2); ctx.fill(); }
      ctx.fillStyle='rgba(0,0,0,.55)'; ctx.fillRect(10,10,210,34); ctx.fillStyle='#fff'; ctx.font='bold 13px sans-serif'; ctx.textAlign='left'; ctx.fillText(`${q2.label} • ${W}×${H} • IPD ${ipd}mm`,18,32);
    };
    draw(previewCanvasRef.current,0); draw(previewCanvasRef2.current,ipd-63);
  },[quality2,ipd,vrMode,vrHeight,gyroTilt]);
  useEffect(()=>{ (async()=>{ try{ const r=await fetch("actions",{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({action:'records.list',args:{collection:'crypy_config_vr_rtx'}})}); const j=await r.json(); const v=j.data?.records?.[0]?.value; if(!v) return; if(v.quality&&QUALITY2_PRESETS[v.quality]) setQuality2(v.quality); if(v.vrMode) setVrMode(v.vrMode); if(typeof v.ipd==='number') setIpd(v.ipd); if(typeof v.vrHeight==='number') setVrHeight(v.vrHeight); if(typeof v.autoAttack==='boolean') setAutoAttack(v.autoAttack); if(v.buttonSize) setButtonSize(v.buttonSize); if(v.rtxQuality) setRtxQuality(v.rtxQuality); }catch{} })(); },[]);
  const gfxPreset=GRAPHICS_PRESETS[graphicsPreset];
  async function saveGraphicsSettings(next:any){
    setGraphicsSaving(true); setGraphicsMsg('Salvando qualidade…');
    try{
      const listRes=await fetch("actions",{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({action:'records.list',args:{collection:'crypy_graphics_settings'}})});
      const listJson=await listRes.json();
      if(!listRes.ok||listJson.error) throw new Error(listJson.error||'Falha ao salvar');
      const existing=(listJson.data?.records||[])[0];
      let res; let j;
      if(existing||graphicsRecordId){
        const id=existing?.id||graphicsRecordId;
        res=await fetch("actions",{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({action:'records.replace',args:{collection:'crypy_graphics_settings',id,value:next}})});
        j=await res.json(); if(!res.ok||j.error) throw new Error(j.error||'Falha ao salvar');
        setGraphicsRecordId(id);
      } else {
        res=await fetch("actions",{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({action:'records.create',args:{collection:'crypy_graphics_settings',value:next,idempotency_key:'crypy-graphics-settings-v1'}})});
        j=await res.json();
        if(!res.ok||j.error){
          const again=await fetch("actions",{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({action:'records.list',args:{collection:'crypy_graphics_settings'}})});
          const aj=await again.json(); const found=(aj.data?.records||[])[0];
          if(found){ const r2=await fetch("actions",{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({action:'records.replace',args:{collection:'crypy_graphics_settings',id:found.id,value:next}})}); const j2=await r2.json(); if(!r2.ok||j2.error) throw new Error(j2.error||'Falha ao salvar'); setGraphicsRecordId(found.id); }
          else throw new Error(j.error||'Falha ao salvar');
        } else setGraphicsRecordId(j.data?.id||null);
      }
      setGraphicsMsg(`Qualidade salva: ${next.preset==='baixa'?'Baixa':next.preset==='media'?'Média':next.preset==='alta'?'Alta':'Ultra'} • ${next.device==='auto'?'Automático':next.device==='mobile'?'Mobile':'Desktop'} • ${next.fps} FPS.`);
    }catch(e){ setGraphicsMsg('Qualidade aplicada nesta sessão — salvamento indisponível no momento.'); }
    setGraphicsSaving(false);
  }
  async function applyGraphicsPreset(id:GraphicsPresetId){
    const p=GRAPHICS_PRESETS[id];
    const next={preset:id,device:deviceMode,shadows:p.shadows,particles:p.particles,animations:p.animations,glow:p.glow,resolution:p.resolution,fps:p.fps,updatedAt:new Date().toISOString()};
    setGraphicsPreset(id); setGraphicsShadows(p.shadows); setGraphicsParticles(p.particles); setGraphicsAnimations(p.animations); setGraphicsGlow(p.glow); setGraphicsResolution(p.resolution); setGraphicsFps(p.fps);
    await saveGraphicsSettings(next);
  }
  async function applyDeviceMode(mode:DeviceMode){
    const next={preset:graphicsPreset,device:mode,shadows:graphicsShadows,particles:graphicsParticles,animations:graphicsAnimations,glow:graphicsGlow,resolution:graphicsResolution,fps:graphicsFps,updatedAt:new Date().toISOString()};
    setDeviceMode(mode); await saveGraphicsSettings(next);
  }
  async function updateGraphics(patch:Partial<{shadows:boolean;particles:string;animations:boolean;glow:boolean;resolution:string;fps:number}>){
    const next={preset:graphicsPreset,device:deviceMode,shadows:patch.shadows??graphicsShadows,particles:patch.particles??graphicsParticles,animations:patch.animations??graphicsAnimations,glow:patch.glow??graphicsGlow,resolution:patch.resolution??graphicsResolution,fps:patch.fps??graphicsFps,updatedAt:new Date().toISOString()};
    if(patch.shadows!==undefined) setGraphicsShadows(patch.shadows);
    if(patch.particles!==undefined) setGraphicsParticles(patch.particles);
    if(patch.animations!==undefined) setGraphicsAnimations(patch.animations);
    if(patch.glow!==undefined) setGraphicsGlow(patch.glow);
    if(patch.resolution!==undefined) setGraphicsResolution(patch.resolution);
    if(patch.fps!==undefined) setGraphicsFps(patch.fps);
    await saveGraphicsSettings(next);
  }
  useEffect(()=>{
    (async()=>{
      try{
        const res=await fetch("actions",{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({action:'records.list',args:{collection:'crypy_graphics_settings'}})});
        const j=await res.json(); if(!res.ok||j.error) return;
        const rec=(j.data?.records||[])[0]; if(!rec?.value) return;
        const v=rec.value; setGraphicsRecordId(rec.id);
        if(v.preset&&GRAPHICS_PRESETS[v.preset]) setGraphicsPreset(v.preset);
        if(v.device) setDeviceMode(v.device);
        if(typeof v.shadows==='boolean') setGraphicsShadows(v.shadows);
        if(v.particles) setGraphicsParticles(v.particles);
        if(typeof v.animations==='boolean') setGraphicsAnimations(v.animations);
        if(typeof v.glow==='boolean') setGraphicsGlow(v.glow);
        if(v.resolution) setGraphicsResolution(v.resolution);
        if(v.fps) setGraphicsFps(v.fps);
      }catch{}
    })();
  },[]);
  const [selected,setSelected]=useState<Hero>(HEROES[0]);
  const [selectedClan,setSelectedClan]=useState<string>('dola');
  const activeClan=clanById(selectedClan);
  const [dollPaused,setDollPaused]=useState(false);
  const [dollFocus,setDollFocus]=useState<string>('dola');
  const [stageSpin,setStageSpin]=useState(false);
  const focusClan=clanById(dollFocus);
  const [proMode,setProMode]=useState<string>('rapida');
  const [proCustomTeam,setProCustomTeam]=useState<'blue'|'red'>('blue');
  const [proCustomHero,setProCustomHero]=useState<string>('VALLA CRYPY');
  const [proDecisions,setProDecisions]=useState<Record<number,string>>({});
  const [proSoundMsg,setProSoundMsg]=useState('Sons sintetizados via WebAudio — sem arquivos externos.');
  const [proTrainingHero,setProTrainingHero]=useState<string>('REI DOURADO');
  const [arenaCam,setArenaCam]=useState<'isometrica'|'topo'>('isometrica');
  const [arenaZoom,setArenaZoom]=useState(1);
  const [arenaRot,setArenaRot]=useState(0);
  const [arenaMode3D,setArenaMode3D]=useState(true);
  const [arenaAnimate,setArenaAnimate]=useState(true);
  const [arenaRunning,setArenaRunning]=useState(false);
  const [arenaTime,setArenaTime]=useState(0);
  const [arenaWave,setArenaWave]=useState(0);
  const [arenaSelected,setArenaSelected]=useState<number[]>([]);
  const [arenaLog,setArenaLog]=useState<string[]>(['Arena pronta — clique em 2 bonecos para lutar com a fórmula oficial.','Timer, ondas a cada 30s, ouro + XP, Supremo travado até o nível 6.']);
  const [arenaShopMsg,setArenaShopMsg]=useState('');
  type ArenaDoll={id:number;name:string;clanId:string;color:string;img:string;team:string;x:number;y:number;hp:number;maxHp:number;atk:number;def:number;level:number;xp:number;gold:number;items:string[];cds:number[];jumping:boolean;walking:boolean;dead:boolean;respawn:number};
  const arenaBase:ArenaDoll[]=[
    {id:1,name:'DOLA',clanId:'dola',color:'#2b7bff',img:imgClanDola,team:'blue',x:18,y:68,hp:720,maxHp:720,atk:96,def:78,level:1,xp:0,gold:500,items:[],cds:[0,0,0,0],jumping:false,walking:false,dead:false,respawn:0},
    {id:2,name:'ALICE',clanId:'alice',color:'#2fe07a',img:imgClanAlice,team:'blue',x:28,y:78,hp:640,maxHp:640,atk:92,def:58,level:1,xp:0,gold:500,items:[],cds:[0,0,0,0],jumping:false,walking:false,dead:false,respawn:0},
    {id:3,name:'NEXUS',clanId:'nexus',color:'#f5f7ff',img:imgClanNexus,team:'blue',x:22,y:58,hp:760,maxHp:760,atk:88,def:110,level:1,xp:0,gold:500,items:[],cds:[0,0,0,0],jumping:false,walking:false,dead:false,respawn:0},
    {id:4,name:'MINI',clanId:'mini',color:'#b46cff',img:imgClanMini,team:'red',x:78,y:28,hp:520,maxHp:520,atk:128,def:48,level:1,xp:0,gold:500,items:[],cds:[0,0,0,0],jumping:false,walking:false,dead:false,respawn:0},
    {id:5,name:'CHAT',clanId:'chat',color:'#ff4d5e',img:imgClanChat,team:'red',x:68,y:18,hp:510,maxHp:510,atk:122,def:58,level:1,xp:0,gold:500,items:[],cds:[0,0,0,0],jumping:false,walking:false,dead:false,respawn:0},
  ];
  const [arenaDolls,setArenaDolls]=useState<ArenaDoll[]>(arenaBase);
  const [arenaTowers,setArenaTowers]=useState<{id:number;team:string;label:string;hp:number;maxHp:number}[]>([
    {id:1,team:'blue',label:'Torre Azul 1',hp:1600,maxHp:1600},{id:2,team:'blue',label:'Torre Azul 2',hp:1600,maxHp:1600},{id:3,team:'blue',label:'Torre Azul 3',hp:1600,maxHp:1600},
    {id:4,team:'red',label:'Torre Vermelha 1',hp:1600,maxHp:1600},{id:5,team:'red',label:'Torre Vermelha 2',hp:1600,maxHp:1600},{id:6,team:'red',label:'Torre Vermelha 3',hp:1600,maxHp:1600},
  ]);
  const [arenaCrystal,setArenaCrystal]=useState<{blue:number;red:number}>({blue:3200,red:3200});
  const [arenaDragon,setArenaDragon]=useState(15000);
  const arenaFormula=(atk:number,def:number,clanId:string)=>{ const c=clanById(clanId); const A=atk*c.atkFactor; const R=Math.min(0.9,Math.max(0,(def/200)*c.rFactor)); const B=10+c.bAdd; return Math.max(0, A*(1-R)-B); };
  function arenaLogPush(s:string){ setArenaLog(l=>[s,...l].slice(0,8)); }
  function arenaSelectDoll(d:ArenaDoll){
    if(d.dead) return;
    setArenaDolls(prev=>prev.map(x=>x.id===d.id?{...x,walking:true,jumping:false}:x));
    setTimeout(()=>setArenaDolls(prev=>prev.map(x=>x.id===d.id?{...x,walking:false}:x)),600);
    const next=[...arenaSelected,d.id];
    if(next.length===1){ setArenaSelected(next); arenaLogPush(`${d.name} selecionado — clique em outro boneco para atacar.`); return; }
    if(next.length===2){
      const [aId,bId]=next; setArenaSelected([]);
      const a=arenaDolls.find(x=>x.id===aId)!; const b=arenaDolls.find(x=>x.id===bId)!;
      if(a.team===b.team){ arenaLogPush(`${a.name} e ${b.name} são do mesmo time — escolha um inimigo.`); return; }
      const dmg=arenaFormula(a.atk,b.def,a.clanId);
      setArenaDolls(prev=>prev.map(x=>x.id===bId?{...x,hp:Math.max(0,x.hp-dmg),jumping:true}:x.id===aId?{...x,walking:true}:x));
      arenaLogPush(`${a.name} atacou ${b.name}: D = max(0, ${Math.round(a.atk*clanById(a.clanId).atkFactor)} × (1−${Math.min(0.9,(b.def/200)*clanById(a.clanId).rFactor).toFixed(2)}) − ${(10+clanById(a.clanId).bAdd).toFixed(0)}) = ${dmg.toFixed(1)} • HP ${b.name}: ${Math.max(0,b.hp-dmg).toFixed(0)}`);
      playProTone('attack');
      setTimeout(()=>setArenaDolls(prev=>prev.map(x=>({...x,jumping:false,walking:false}))),500);
      if(b.hp-dmg<=0){ setArenaDolls(prev=>prev.map(x=>x.id===bId?{...x,dead:true,respawn:8,hp:0}:x.id===aId?{...x,gold:x.gold+180,xp:x.xp+100}:x)); arenaLogPush(`${b.name} caiu! ${a.name} +180 ouro, +100 XP. Ressurgimento em 8s.`); playProTone('tower'); }
    }
  }
  function arenaUseSkill(dollId:number, idx:number){
    const d=arenaDolls.find(x=>x.id===dollId); if(!d||d.dead) return;
    if(idx===3&&d.level<6){ arenaLogPush(`Supremo de ${d.name} travado — precisa do nível 6 (atual ${d.level}).`); return; }
    const cds=[4,8,10,75]; if(d.cds[idx]>0){ arenaLogPush(`${d.name}: skill ${['Q','W','E','R'][idx]} em cooldown (${d.cds[idx]}s).`); return; }
    const enemy=arenaDolls.find(x=>x.team!==d.team&&!x.dead); if(!enemy){ arenaLogPush('Nenhum inimigo vivo para usar a skill.'); return; }
    const mult=idx===3?2.2:idx===0?1:0.7; const dmg=arenaFormula(d.atk*mult,enemy.def,d.clanId);
    setArenaDolls(prev=>prev.map(x=>x.id===enemy.id?{...x,hp:Math.max(0,x.hp-dmg),jumping:true}:x.id===dollId?{...x,cds:x.cds.map((c,i)=>i===idx?cds[idx]:c),xp:x.xp+20}:x));
    arenaLogPush(`${d.name} usou ${['Q','W','E','R'][idx]} em ${enemy.name}: ${dmg.toFixed(1)} de dano. ${idx===3?'SUPREMO!':''}`);
    playProTone(idx===3?'victory':'skill');
    if(enemy.hp-dmg<=0){ arenaLogPush(`${enemy.name} caiu para o ${['Q','W','E','R'][idx]} de ${d.name}.`); }
  }
  function arenaBuy(item:{name:string;price:number;atk:number;def:number;hp:number}){
    const d=arenaDolls[0]; const target=arenaDolls.find(x=>x.id===arenaSelected[0])||d; if(!target) return;
    if(target.items.length>=6){ setArenaShopMsg('Máximo de 6 itens por Guardião.'); return; }
    if(target.gold<item.price){ setArenaShopMsg(`${target.name} tem ${target.gold} ouro — precisa de ${item.price}.`); return; }
    setArenaDolls(prev=>prev.map(x=>x.id===target.id?{...x,gold:x.gold-item.price,atk:x.atk+item.atk,def:x.def+item.def,maxHp:x.maxHp+item.hp,hp:x.hp+item.hp,items:[...x.items,item.name]}:x));
    setArenaShopMsg(`${item.name} comprado para ${target.name}. Itens: ${target.items.length+1}/6. Ouro da partida — separado do CCG.`);
    playProTone('heal');
  }
  useEffect(()=>{
    if(!arenaRunning) return;
    const t=setInterval(()=>{
      setArenaTime(v=>v+1);
      setArenaDolls(prev=>prev.map(d=>{
        let nd={...d,cds:d.cds.map(c=>Math.max(0,c-1))};
        if(d.dead&&d.respawn>0){ const r=d.respawn-1; if(r<=0) return {...nd,dead:false,hp:nd.maxHp,respawn:0}; return {...nd,respawn:r}; }
        return nd;
      }));
      setArenaTime(v=>v);
    },1000);
    return ()=>clearInterval(t);
  },[arenaRunning]);
  useEffect(()=>{
    if(!arenaRunning) return;
    if(arenaTime>0&&arenaTime%30===0){
      setArenaWave(w=>w+1);
      setArenaDolls(prev=>prev.map(d=>d.dead?d:{...d,gold:d.gold+20,xp:d.xp+30,level:d.xp+30>=d.level*100?Math.min(18,d.level+1):d.level}));
      arenaLogPush(`Onda ${arenaWave+1} chegou (30s) — todos vivos: +20 ouro, +30 XP.`);
    }
    // torres atacam automaticamente um inimigo vivo
    setArenaTowers(prev=>prev.map(t=>{
      if(t.hp<=0) return t;
      const enemy=arenaDolls.find(d=>d.team!==t.team&&!d.dead);
      if(enemy&&Math.random()<0.35){ setArenaDolls(ds=>ds.map(d=>d.id===enemy.id?{...d,hp:Math.max(0,d.hp-65)}:d)); }
      return t;
    }));
    if(arenaCrystal.blue<=0||arenaCrystal.red<=0){ setArenaRunning(false); arenaLogPush(arenaCrystal.red<=0?'VITÓRIA AZUL — cristal vermelho = 0!':'VITÓRIA VERMELHA — cristal azul = 0!'); playProTone('victory'); }
  },[arenaTime,arenaRunning]);
  function arenaHitCrystal(team:'blue'|'red'){
    const dmg=220;
    setArenaCrystal(c=>({...c,[team]:Math.max(0,c[team]-dmg)}));
    arenaLogPush(`Cristal ${team==='red'?'vermelho':'azul'} sofreu ${dmg} de dano. HP: ${Math.max(0,(team==='red'?arenaCrystal.red:arenaCrystal.blue)-dmg)}`);
    playProTone('tower');
  }
  function arenaReset(){ setArenaDolls(arenaBase); setArenaTowers([{id:1,team:'blue',label:'Torre Azul 1',hp:1600,maxHp:1600},{id:2,team:'blue',label:'Torre Azul 2',hp:1600,maxHp:1600},{id:3,team:'blue',label:'Torre Azul 3',hp:1600,maxHp:1600},{id:4,team:'red',label:'Torre Vermelha 1',hp:1600,maxHp:1600},{id:5,team:'red',label:'Torre Vermelha 2',hp:1600,maxHp:1600},{id:6,team:'red',label:'Torre Vermelha 3',hp:1600,maxHp:1600}]); setArenaCrystal({blue:3200,red:3200}); setArenaDragon(15000); setArenaTime(0); setArenaWave(0); setArenaSelected([]); setArenaLog(['Arena reiniciada.']); setArenaRunning(false); }
  function startProMode(mode:string){
    setProMode(mode);
    if(mode==='treino'){ const h=HEROES.find(x=>x.name===proTrainingHero)||HEROES[29]; setSelected(h); setDetail(h); setProSoundMsg(`Treino: ${h.name} — boneco de teste pronto. Use QWER contra alvos de IA na partida.`); startMatch(); return; }
    if(mode==='personalizada'){ const h=HEROES.find(x=>x.name===proCustomHero)||HEROES[23]; setSelected(h); setDetail(h); setProSoundMsg(`Personalizada: time ${proCustomTeam==='blue'?'AZUL (AURORA)':'VERMELHO (ECLIPSE)'} • herói ${h.name}. Convite: sala privada.`); startMatch(); return; }
    if(mode==='ranqueada'){ setProSoundMsg(`Ranqueada: seu rank ${tier.name} • ${points} pts • vitórias salvas ${wins}. Regras iguais para todos.`); }
    if(mode==='rapida'){ setProSoundMsg('Partida Rápida: sem impacto obrigatório em ranking.'); }
    startMatch();
  }
  const [mobaSettings,setMobaSettings]=useState({fog:true,towerAggro:true,lastHit:true,recallInterrupt:true,respawnScale:true,jungleTimers:true,manaCost:true});
  const [selectedEngine,setSelectedEngine]=useState<string>('unity');
  const [pluginCat,setPluginCat]=useState<string>('Todos');
  const activeEngine=REAL_ENGINES.find(e=>e.id===selectedEngine)||REAL_ENGINES[0];
  const [detail,setDetail]=useState<Hero>(HEROES[0]);
  const [matches,setMatches]=useState<MatchRec[]>([]);
  const [loadMsg,setLoadMsg]=useState('');
  const [saveMsg,setSaveMsg]=useState('');
  const [skin,setSkin]=useState('Padrão');
  const [coinsSpent,setCoinsSpent]=useState(0);
  const [matchResult,setMatchResult]=useState<any>(null);
  const [showShop,setShowShop]=useState(false);
  const [showMobile,setShowMobile]=useState(false);
  const [selectedMap,setSelectedMap]=useState<GameMap>('AETHERION CLÁSSICO');
  const [mobileHudEnabled,setMobileHudEnabled]=useState(false);
  const [spotlight,setSpotlight]=useState<Hero>(HEROES.find(h=>h.id===24)!);
  const [roleFilter,setRoleFilter]=useState<string>('Todos');
  const [universeFilter,setUniverseFilter]=useState<string>('Todos');
  const [searchName,setSearchName]=useState('');
  const [selectionTab,setSelectionTab]=useState<'Skins'|'Montarias'|'Habilidades'|'Talentos'>('Habilidades');
  const [guardianOpen,setGuardianOpen]=useState(false);
  const [guardianHp,setGuardianHp]=useState(FIRE_GUARDIAN.hp);
  const [guardianPlayerHp,setGuardianPlayerHp]=useState(1000);
  const [guardianLog,setGuardianLog]=useState('O Guardião de Fogo cospe fogo. Desafie-o e ganhe +25% de dano por 60s.');
  const [fireBuff,setFireBuff]=useState(false);
  const [fireBuffLeft,setFireBuffLeft]=useState(0);
  const [dragonOpen,setDragonOpen]=useState(false);
  const [dragonHp,setDragonHp]=useState(AETHER_DRAGON.hp);
  const [dragonPlayerHp,setDragonPlayerHp]=useState(1000);
  const [dragonLog,setDragonLog]=useState('O Dragão Aether ruge na selva. Desafie-o e ganhe +30% de dano + regen por 90s.');
  const [dragonBuff,setDragonBuff]=useState(false);
  const [dragonBuffLeft,setDragonBuffLeft]=useState(0);
  const [seraphinaFlip,setSeraphinaFlip]=useState(false);
  const [tacticalOpen,setTacticalOpen]=useState(false);
  const [teamfightOpen,setTeamfightOpen]=useState(false);
  const [youWinFps,setYouWinFps]=useState(60);
  const [observeOn,setObserveOn]=useState(false);
  const [mobileDemo,setMobileDemo]=useState({x:50,y:62,hp:1000,maxHp:1000,enemyHp:1200,kills:24,deaths:6,time:645,healCd:0,teleportCd:0,observeCd:0,cds:[0,0,0,0],log:'HUD MOBILE — mova com o joystick e use QWER.'});
  const [joyActive,setJoyActive]=useState(false);
  const [buyMsg,setBuyMsg]=useState('');
  const [view3D,setView3D]=useState(false);
  const [cameraMode,setCameraMode]=useState<'top'|'tilt'|'behind'>('tilt');
  const view3DRef=useRef(false);
  const cameraRef=useRef<'top'|'tilt'|'behind'>('tilt');
  const [calcAtk,setCalcAtk]=useState(100);
  const [calcDef,setCalcDef]=useState(50);
  const [calcBlock,setCalcBlock]=useState(0);
  const [calcMaxHp,setCalcMaxHp]=useState(1000);
  const [gddAtk,setGddAtk]=useState(100);
  const [gddDef,setGddDef]=useState(50);
  const [gddPm,setGddPm]=useState(120);
  const [gddRm,setGddRm]=useState(40);
  const [gddDmg,setGddDmg]=useState(200);
  const [gddMult,setGddMult]=useState(1.75);
  const [gddCdBase,setGddCdBase]=useState(10);
  const [gddRed,setGddRed]=useState(0.2);
  const [gddWins,setGddWins]=useState(28);
  const [gddGames,setGddGames]=useState(50);
  const [gddMode,setGddMode]=useState('Clássico 5v5');
  const [coreA,setCoreA]=useState(100);
  const [coreR,setCoreR]=useState(0.5);
  const [coreB,setCoreB]=useState(0);
  const [coreHpPrev,setCoreHpPrev]=useState(1000);
  const [coreDInput,setCoreDInput]=useState(50);
  const [cycleStep,setCycleStep]=useState(0);
  const [registroStep,setRegistroStep]=useState(0);
  const [sealVerified,setSealVerified]=useState(false);
  const [openGuardian,setOpenGuardian]=useState<number|null>(0);
  const [itemCat,setItemCat]=useState('Todos');
  const coreD=Math.max(0, coreA*(1-Math.min(0.9,Math.max(0,coreR)))-Math.max(0,coreB));
  const coreHpNow=Math.max(0, coreHpPrev-Math.max(0,coreDInput));
  const gddPhys = gddAtk * 100 / (100 + Math.max(0,gddDef));
  const gddMagic = gddPm * 100 / (100 + Math.max(0,gddRm));
  const gddCrit = gddDmg * Math.max(0,gddMult);
  const gddCdFinal = Math.max(0, gddCdBase * (1 - Math.min(0.4,Math.max(0,gddRed))));
  const gddWr = gddGames > 0 ? (gddWins / gddGames) * 100 : 0;
  useEffect(()=>{ view3DRef.current=view3D; },[view3D]);
  useEffect(()=>{ cameraRef.current=cameraMode; },[cameraMode]);

  async function reloadRecords(){
    try{
      const res=await fetch("actions",{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({action:'records.list',args:{collection:'crypy_matches'}})});
      const j=await res.json();
      if(!res.ok||j.error) throw new Error(j.error||'Falha ao carregar histórico');
      setMatches(j.data.records||[]);
      setLoadMsg('');
    }catch(e){ setLoadMsg('Histórico indisponível no momento — a partida continua funcionando.'); }
  }
  useEffect(()=>{ reloadRecords(); },[]);
  async function createRow(row:any){
    const key=`match-${Date.now()}-${Math.random().toString(36).slice(2,8)}`;
    const res=await fetch("actions",{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({action:'records.create',args:{collection:'crypy_matches',value:row,idempotency_key:key}})});
    const j=await res.json();
    if(!res.ok||j.error) throw new Error(j.error||'Falha ao salvar partida');
    return j.data;
  }
  const wins=matches.filter(m=>m.value?.result==='VICTORY').length;
  const totalKills=matches.reduce((a,m)=>a+(m.value?.kills||0),0);
  const totalGold=matches.reduce((a,m)=>a+(m.value?.gold||0),0);
  const points=wins*30+Math.floor(totalKills*2);
  const tier=[...TIERS].reverse().find(t=>points>=t.min)||TIERS[0];
  const coins=Math.max(0, wins*200+totalKills*10 - coinsSpent);
  const calcDamage=Math.max(0, calcAtk*(1-Math.min(100,Math.max(0,calcDef))/100)-Math.max(0,calcBlock));
  const calcHpAfter=Math.max(0, calcMaxHp-calcDamage);
  // ---- SEGUNDA LEVA: retratos da seleção (60) ----
  const ALL_PORTRAITS:Hero[] = (()=>{ const roles=['Tanque','Guerreiro','Assassino','Mago','Atirador','Suporte','Guardião']; const universes=['CRYPY','AETHERION','AURORA','COLMEIA','ECLIPSE']; const list:Hero[]=[...HEROES]; let n=1; while(list.length<60){ const base=HEROES[(n-1)%HEROES.length]; const role=roles[(n-1)%roles.length]; list.push({...base,id:100+n,name:`CRYPY ${String(n).padStart(2,'0')}`,title:`${role} • ${universes[(n-1)%universes.length]}`,role:role as any,desc:`Retrato CRYPY ${String(n).padStart(2,'0')} — ${role} do universo ${universes[(n-1)%universes.length]}. Toque para ver no centro.`}); n++; } return list; })();
  const portraitUniverse=(h:Hero)=> h.id>=23 ? (h.id===24?'CRYPY':h.id===25?'AURORA':'AETHERION') : h.id>=19 ? 'AETHERION' : h.id>=10 ? 'COLMEIA' : 'CRYPY';
  const filteredPortraits=ALL_PORTRAITS.filter(h=> (roleFilter==='Todos' || h.role.toLowerCase().includes(roleFilter.toLowerCase()) || (roleFilter==='Atirador' && h.role.includes('ADC')) || (roleFilter==='Assassino' && h.id===24)) && (universeFilter==='Todos' || portraitUniverse(h)===universeFilter || (universeFilter==='CRYPY' && h.name.startsWith('CRYPY'))) && h.name.toLowerCase().includes(searchName.toLowerCase()));
  // ---- SEGUNDA LEVA: HUD mobile demo (tick de cooldowns) ----
  useEffect(()=>{ const t=setInterval(()=>{ setMobileDemo(m=>({...m,cds:m.cds.map(c=>Math.max(0,c-1)),healCd:Math.max(0,m.healCd-1),teleportCd:Math.max(0,m.teleportCd-1),observeCd:Math.max(0,m.observeCd-1),time:m.time+1})); if(fireBuffLeft>0) setFireBuffLeft(v=>Math.max(0,v-1)); if(fireBuffLeft===1) setFireBuff(false); if(dragonBuffLeft>0) setDragonBuffLeft(v=>Math.max(0,v-1)); if(dragonBuffLeft===1) setDragonBuff(false); },1000); return ()=>clearInterval(t); },[fireBuffLeft,dragonBuffLeft]);
  function mobileMove(dx:number,dy:number){ setMobileDemo(m=>({...m,x:Math.max(4,Math.min(94,m.x+dx)),y:Math.max(18,Math.min(94,m.y+dy))})); }
  function mobileSkill(i:number){ setMobileDemo(m=>{ if(m.cds[i]>0) return m; const dmg=[180,220,120,620][i]; const cds=[...m.cds]; cds[i]= i===3?6: i===0?3: i===1?3:6; return {...m,cds,enemyHp:Math.max(0,m.enemyHp-dmg),log:i===3?'Caçada Vermelha! Dano massivo!':i===0?'Besta Dupla!':i===1?'Chuva de Flechas!':'Rolamento!'}; }); }
  function mobileHeal(){ setMobileDemo(m=> m.healCd>0?m:{...m,hp:Math.min(m.maxHp,m.hp+300),healCd:12,log:'HEAL +300 HP'}); }
  function mobileTeleport(){ setMobileDemo(m=> m.teleportCd>0?m:{...m,x:50,y:88,hp:m.maxHp,teleportCd:20,log:'TELEPORT — de volta à base, HP cheio!'}); }
  function mobileObserve(){ setMobileDemo(m=> m.observeCd>0?m:{...m,observeCd:15,log:'OBSERVE — inimigos revelados por 5s!'}); setObserveOn(true); setTimeout(()=>setObserveOn(false),5000); }
  function startWithMobileHud(){ setMobileHudEnabled(true); setSelected(spotlight); startMatch(); }
  function challengeGuardian(){ setGuardianOpen(true); setGuardianHp(FIRE_GUARDIAN.hp); setGuardianPlayerHp(1000); setGuardianLog('Você entrou na Selva de Fogo! O Guardião cospe fogo…'); }
  function challengeDragon(){ setDragonOpen(true); setDragonHp(AETHER_DRAGON.hp); setDragonPlayerHp(1000); setDragonLog('Você entrou na Selva do Dragão Aether! Ele ruge e cospe fogo…'); }
  function hitDragon(){ if(dragonHp<=0) return; const dmg=Math.round(selected.atk+420); const nh=Math.max(0,dragonHp-dmg); setDragonHp(nh); const isFire=Math.random()<0.5; const counter=isFire?800:400; const label=isFire?'RUGIDO DE FOGO — 800 em área + queima 5s':'CAUDA DE PEDRA — atordoa (400)'; setDragonPlayerHp(p=>Math.max(0,p-counter)); if(nh<=0){ setDragonBuff(true); setDragonBuffLeft(90); setDragonLog('DRAGÃO AETHER DERROTADO! Seu time ganha +30% de dano + regen por 90s.'); } else if(dragonPlayerHp-counter<=0){ setDragonLog('Você caiu para o Rugido de Fogo… tente de novo com DESAFIAR DRAGÃO AETHER.'); } else setDragonLog(`Você acertou ${dmg} de dano. Dragão usa ${label} e tira ${counter} do seu HP.`); }
  const seraphina=HEROES.find(h=>h.id===27)!; const ignara=HEROES.find(h=>h.id===28)!;
  function hitGuardian(){ if(guardianHp<=0) return; const dmg=Math.round((selected.atk>300?selected.atk/10:selected.atk)+80); const nh=Math.max(0,guardianHp-dmg); setGuardianHp(nh); const counter=Math.floor(Math.random()*90)+40; setGuardianPlayerHp(p=>Math.max(0,p-counter)); if(nh<=0){ setFireBuff(true); setFireBuffLeft(60); setGuardianLog('GUARDIÃO DERROTADO! Seu time ganha +25% de dano por 60s.'); } else if(guardianPlayerHp-counter<=0){ setGuardianLog('Você caiu para o fogo… tente de novo com DESAFIAR GUARDIÃO.'); } else setGuardianLog(`Você acertou ${dmg} de dano. O Guardião cospe fogo e tira ${counter} do seu HP.`); }
  function startMap(map:GameMap){ setSelectedMap(map); setSelected(spotlight); startMatch(); }

  // ---- GAME ----
  const canvasRef=useRef<HTMLCanvasElement>(null);
  const keysRef=useRef<Record<string,boolean>>({});
  const clickRef=useRef<{x:number;y:number}|null>(null);
  const attackRef=useRef(false);
  const skillQueueRef=useRef<number|null>(null);
  const recallRef=useRef(false);
  const [hud,setHud]=useState<any>(null);
  const [endInfo,setEndInfo]=useState<any>(null);
  const [shopOpen,setShopOpen]=useState(false);
  const [recallMsg,setRecallMsg]=useState('');
  const gameRef=useRef<any>(null);

  function startMatch(){
    setEndInfo(null); setMatchResult(null); setShopOpen(false); setScreen('match');
    setTimeout(initGame,60);
  }
  function initGame(){
    const canvas=canvasRef.current; if(!canvas) return;
    const heroDef=selected;
    type GH={id:number;hero:Hero;team:string;x:number;y:number;hp:number;maxHp:number;mana:number;maxMana:number;level:number;xp:number;gold:number;kills:number;deaths:number;assists:number;dmg:number;isPlayer:boolean;lane:number;wp:number;atkCd:number;cds:number[];shield:number;poison:number;poisonDps:number;respawn:number;alive:boolean;speed:number;atk:number;def:number;bonusAtk:number;bonusDef:number;bonusSpd:number;bonusHp:number;recall:number;buffUntil:number;items:string[];lastHitBy:any};
    const mk=(hero:Hero,team:string,lane:number,isPlayer=false):GH=>{ const clan=isPlayer?activeClan:null; const baseHp=hero.hp*(clan?clan.hpMult:1); const baseAtk=(hero.atk>300?Math.round(hero.atk/10):hero.atk)*(clan?clan.atkFactor:1); const baseDef=(hero.def>200?Math.round(hero.def/10):hero.def)*(clan?clan.defMult:1); return {id:hero.id+(team==='red'?100:0)+Math.random(),hero,team,x:team==='blue'?120:780,y:team==='blue'?780:120,hp:Math.round(baseHp),maxHp:Math.round(baseHp),mana:320,maxMana:320,level:1,xp:0,gold:500,kills:0,deaths:0,assists:0,dmg:0,isPlayer,lane,wp:0,atkCd:0,cds:[0,0,0,0],shield:0,poison:0,poisonDps:0,respawn:0,alive:true,speed:Math.min(120,hero.spd)*(clan?clan.speedMult:1),atk:Math.round(baseAtk),def:Math.round(baseDef),bonusAtk:0,bonusDef:0,bonusSpd:0,bonusHp:0,recall:0,buffUntil:0,items:[],lastHitBy:null}; };
    const isArenaCelestial=selectedMap==='ARENA CELESTIAL';
    const isArenaDourada=selectedMap==='ARENA DOURADA 3v3';
    const isArena=isArenaCelestial||isArenaDourada;
    const teamSize=isArenaDourada?3:5;
    const blueLaneHeroes=[1,0,2,1];
    const redLaneHeroes=[1,0,2,1];
    const heroes:GH[]=[];
    // player = selected, lane MID (arena: rota única)
    heroes.push(mk(heroDef,'blue',1,true));
    const others=HEROES.filter(h=>h.id!==heroDef.id);
    others.slice(0,teamSize-1).forEach((h,i)=>heroes.push(mk(h,'blue',blueLaneHeroes[i%4])));
    for(let i=0;i<teamSize;i++){ const h=others[(teamSize-1+i)%others.length]; heroes.push(mk(h,'red',redLaneHeroes[i%4])); }
    type Min={team:string;lane:number;x:number;y:number;hp:number;maxHp:number;wp:number;atkCd:number;lastHitBy:any};
    type Tw={team:string;lane:number;idx:number;x:number;y:number;hp:number;maxHp:number;isNexus:boolean;atkCd:number;isGolden?:boolean;rainCd?:number};
    const towers:Tw[]=[];
    const towerLanes=isArena?[1]:[0,1,2];
    for(const lane of towerLanes) for(let idx=0;idx<3;idx++){
      const bp=towerPos(lane,idx,'blue'); towers.push({team:'blue',lane,idx,x:bp.x,y:bp.y,hp:1600,maxHp:1600,isNexus:false,atkCd:0});
      const rp=towerPos(lane,idx,'red'); towers.push({team:'red',lane,idx,x:rp.x,y:rp.y,hp:1600,maxHp:1600,isNexus:false,atkCd:0});
    }
    if(selectedMap==='FLORESTA ORIENTAL'){ towers.push({team:'blue',lane:1,idx:97,x:220,y:680,hp:2200,maxHp:2200,isNexus:false,atkCd:0}); towers.push({team:'red',lane:1,idx:97,x:680,y:220,hp:2200,maxHp:2200,isNexus:false,atkCd:0}); }
    towers.push({team:'blue',lane:1,idx:99,x:120,y:780,hp:3200,maxHp:3200,isNexus:true,atkCd:0});
    towers.push({team:'red',lane:1,idx:99,x:780,y:120,hp:3200,maxHp:3200,isNexus:true,atkCd:0});
    towers.push({team:'blue',lane:1,idx:98,x:170,y:730,hp:8000,maxHp:8000,isNexus:false,atkCd:0,isGolden:true,rainCd:10});
    towers.push({team:'red',lane:1,idx:98,x:730,y:170,hp:8000,maxHp:8000,isNexus:false,atkCd:0,isGolden:true,rainCd:10});
    const monsters=[{id:'vermelho',x:300,y:600,hp:700,maxHp:700,buff:'Vermelho',alive:true,respawn:0},{id:'azul',x:600,y:300,hp:650,maxHp:650,buff:'Azul',alive:true,respawn:0},{id:'lobo',x:600,y:600,hp:450,maxHp:450,buff:'',alive:true,respawn:0},{id:'golem',x:300,y:300,hp:500,maxHp:500,buff:'',alive:true,respawn:0},{id:'chefe',x:450,y:450,hp:1800,maxHp:1800,buff:'Chefão',alive:true,respawn:0}];
    const G={heroes,minions:[] as Min[],towers,monsters,effects:[] as any[],time:0,spawnTimer:0,blueKills:0,redKills:0,ended:false,lastHud:0,clanId:selectedClan,clanTimer:0,clanReviveUsed:false,settings:mobaSettings,towerAggro:{} as Record<string,number>,dragonAt:300};
    gameRef.current=G;
    let last=performance.now(); let raf=0;
    const dist=(a:any,b:any)=>Math.hypot(a.x-b.x,a.y-b.y);
    const lanePoint=(lane:number,team:string,wp:number)=>{
      const pts=LANES[lane].pts;
      if(team==='blue') return {x:pts[Math.min(2,wp)][0],y:pts[Math.min(2,wp)][1]};
      return {x:pts[Math.max(0,2-wp)][0],y:pts[Math.max(0,2-wp)][1]};
    };
    function gainXp(h:GH,amount:number){ h.xp+=amount; while(h.level<18 && h.xp>=h.level*100){ h.xp-=h.level*100; h.level++; h.maxHp+=65; h.hp=Math.min(h.maxHp,h.hp+65); h.atk+=7; } }
    function killHero(victim:GH,killer:GH|null){
      if(!victim.alive) return; victim.alive=false; victim.hp=0; victim.deaths++; victim.respawn=G.time+(G.settings?.respawnScale?5+victim.level*2:5+victim.level);
      G.effects.push({x:victim.x,y:victim.y,t:0,txt:'ABATE!',color:'#ffd34d'});
      if(killer){ killer.kills++; killer.gold+=150; killer.dmg+=50; gainXp(killer,100); if(killer.team==='blue') G.blueKills++; else G.redKills++; if(killer.isPlayer && G.clanId==='mini'){ killer.buffUntil=G.time+2; G.effects.push({x:killer.x,y:killer.y,t:0,txt:'VÉU ROXO — INVISÍVEL 2s APÓS ABATE!',color:'#b46cff'}); } 
        heroes.forEach(h=>{ if(h.team===killer.team && h!==killer && dist(h,victim)<350){ h.gold+=80; h.assists++; gainXp(h,40);} });
      }
      if(victim.isPlayer) setRecallMsg(`Você caiu. Voltando em ${Math.ceil(victim.respawn-G.time)}s…`);
    }
    function damageHero(target:GH,amount:number,attacker:GH|null){
      if(!target.alive||G.ended) return; const rRed=Math.min(0.9,Math.max(0,target.def/200)); const eff=Math.max(0, amount*(1-rRed)-0);
      if(target.shield>0){ const absorbed=Math.min(target.shield,eff); target.shield-=absorbed; if(eff-absorbed<=0) return; target.hp-=(eff-absorbed); } else target.hp-=eff;
      if(attacker) attacker.dmg+=eff; target.lastHitBy=attacker;
      if(target.isPlayer && G.settings?.recallInterrupt && (target as any).recall>0){ (target as any).recall=0; recallRef.current=false; setRecallMsg('Recall cancelado — você levou dano!'); }
      if(attacker && (attacker as any).hero && target.hero && attacker.team!==target.team && G.settings?.towerAggro){ G.towerAggro[String(attacker.id)]=G.time+3; }
      if(target.hp<=0){ if(target.isPlayer && G.clanId==='alice' && !G.clanReviveUsed && G.time>=600){ G.clanReviveUsed=true; target.hp=Math.floor(target.maxHp*0.3); target.shield=Math.max(target.shield,120); G.effects.push({x:target.x,y:target.y,t:0,txt:'SEMENTE DA COLMEIA — REVIVEU COM 30% HP!',color:'#2fe07a'}); return; } killHero(target,attacker); }
    }
    function castSkill(caster:GH, idx:number){
      if(!caster.alive||G.ended) return; const sk=caster.hero.skills[idx]; if(!sk) return;
      if(idx===3 && caster.level<6){ G.effects.push({x:caster.x,y:caster.y,t:0,txt:'SUPREMO BLOQUEADO — NÍVEL 6',color:'#ffd34d'}); return; }
      const manaCost=G.settings?.manaCost?30+idx*15+(idx===3?40:0):40; if(caster.cds[idx]>0||caster.mana<manaCost) return; caster.cds[idx]=sk.cd; caster.mana=Math.max(0,caster.mana-manaCost);
      const range= idx===3?260:210;
      if(sk.effect==='heal'){ const healAmt= sk.name==='Coração Rosa'?200: sk.name==='Núcleo Infinito'?200: sk.name==='Semente de Cura'?250: 110+idx*30; caster.hp=Math.min(caster.maxHp,caster.hp+healAmt); G.effects.push({x:caster.x,y:caster.y,t:0,txt:`+${healAmt} CURA`,color:'#2fe07a'}); }
      else if(sk.effect==='stealth'){ caster.buffUntil=G.time+2; caster.shield=Math.max(caster.shield,120); G.effects.push({x:caster.x,y:caster.y,t:0,txt:'MANTO ROXO — INVISÍVEL 2s!',color:'#b46cff'}); }
      else if(sk.effect==='teamshield'){ heroes.filter(h=>h.team===caster.team&&dist(h,caster)<360).forEach(h=>{ h.hp=Math.min(h.maxHp,h.hp+600); h.shield=Math.max(h.shield,250); }); G.effects.push({x:caster.x,y:caster.y,t:0,txt:'DESPERTAR DA FLORESTA +600 + ESCUDO',color:'#7dff3a'}); }
      else if(sk.effect==='shield'){ const shieldMap:any={'Escudo Hera':400,'Cristal de Harmonia':300,'Realtime Shield':500,'Nebula Shield':350,'Crypto Shield':380,'Escudo Union':420,'Muralha da Inspiração':180,'Venom Shield':160}; caster.shield=shieldMap[sk.name]||(140+idx*40); G.effects.push({x:caster.x,y:caster.y,t:0,txt:'ESCUDO',color:'#38e1ff'}); }
      else if(sk.effect==='buff'){ caster.buffUntil=G.time+5; heroes.filter(h=>h.team===caster.team&&dist(h,caster)<320).forEach(h=>{h.buffUntil=G.time+5;}); G.effects.push({x:caster.x,y:caster.y,t:0,txt:'BUFF!',color:'#ffd34d'}); }
      else if(sk.effect==='invincible'){ caster.shield=999; heroes.filter(h=>h.team===caster.team&&dist(h,caster)<320).forEach(h=>{h.shield=Math.max(h.shield,999);}); G.effects.push({x:caster.x,y:caster.y,t:0,txt:'INVENCÍVEL 3s!',color:'#ffd34d'}); }
      else if(sk.effect==='push'){ heroes.filter(h=>h.team!==caster.team&&h.alive&&dist(h,caster)<range).forEach(h=>{ const dx=h.x-caster.x, dy=h.y-caster.y, len=Math.hypot(dx,dy)||1; h.x=Math.max(30,Math.min(870,h.x+dx/len*130)); h.y=Math.max(30,Math.min(870,h.y+dy/len*130)); damageHero(h,sk.dmg,caster); }); G.effects.push({x:caster.x,y:caster.y,t:0,txt:'ONDA LARANJA!',color:'#ff8a2a'}); }
      else if(sk.effect==='root'){ const list=heroes.filter(h=>h.team!==caster.team&&h.alive&&dist(h,caster)<range); list.forEach(h=>damageHero(h,sk.dmg||60,caster)); G.effects.push({x:caster.x,y:caster.y,t:0,txt:'QUARENTENA!',color:'#2fe07a'}); }
      else if(sk.effect==='cleanse'){ heroes.filter(h=>h.team===caster.team).forEach(h=>{ h.poison=0; h.hp=Math.min(h.maxHp,h.hp+400); }); G.effects.push({x:caster.x,y:caster.y,t:0,txt:'ANTIVÍRUS TOTAL +400',color:'#2fe07a'}); }
      else if(sk.effect==='teamheal'){ const amt= sk.name==='Coração Union'?600: sk.name==='Semente da Colmeia'?250: 250; heroes.filter(h=>h.team===caster.team&&dist(h,caster)<340).forEach(h=>{ h.hp=Math.min(h.maxHp,h.hp+amt); }); G.effects.push({x:caster.x,y:caster.y,t:0,txt:`+${amt} TIME`,color:'#2fe07a'}); }
      else if(sk.effect==='summon'){ heroes.filter(h=>h.team!==caster.team&&h.alive&&dist(h,caster)<range).forEach(h=>damageHero(h,120,caster)); G.effects.push({x:caster.x,y:caster.y,t:0,txt:'🐝 3 ABELHAS!',color:'#ffd34d'}); }
      else if(sk.effect==='revive'){ const dead=heroes.filter(h=>h.team===caster.team&&!h.alive); dead.forEach(h=>{ h.alive=true; h.hp=Math.floor(h.maxHp*0.5); h.mana=h.maxMana; h.x=caster.x+20; h.y=caster.y+20; }); G.effects.push({x:caster.x,y:caster.y,t:0,txt: dead.length?'UNIÃO ETERNA — REVIVEU!':'NENHUM ALIADO CAÍDO',color:'#ffb3d6'}); }
      else if(sk.effect==='dash'){ const dashDist= sk.name==='Asas Cósmicas'?220:130; const dx=(clickRef.current?clickRef.current.x-caster.x: (caster.team==='blue'?1:-1)); const dy=(clickRef.current?clickRef.current.y-caster.y:0); const len=Math.hypot(dx,dy)||1; caster.x=Math.max(30,Math.min(870,caster.x+dx/len*dashDist)); caster.y=Math.max(30,Math.min(870,caster.y+dy/len*dashDist)); if(sk.name==='Asas da Eternidade') caster.hp=Math.min(caster.maxHp,caster.hp+150); heroes.filter(h=>h.team!==caster.team&&dist(h,caster)<110).forEach(h=>damageHero(h,sk.dmg,caster)); }
      else {
        // damage / poison / aoe
        const enemies=heroes.filter(h=>h.team!==caster.team&&h.alive&&dist(h,caster)<range);
        const target=enemies.sort((a,b)=>dist(a,caster)-dist(b,caster))[0];
        if(sk.effect==='poison'){ const list= idx===3? enemies : target?[target]:[]; list.forEach(h=>{ h.poison=4; h.poisonDps=18+idx*6; damageHero(h,sk.dmg,caster); }); }
        else if(sk.effect==='aoe'){ enemies.forEach(h=>damageHero(h,sk.dmg,caster)); G.effects.push({x:caster.x,y:caster.y,t:0,txt:sk.name.toUpperCase(),color:caster.hero.color}); }
        else if(target) damageHero(target,sk.dmg,caster);
        // also hit minions / towers in range
        G.minions.forEach(m=>{ if(m.team!==caster.team&&dist(m,caster)<range){ m.hp-=sk.dmg; if(m.hp<=0){ caster.gold+=20; gainXp(caster,30); } } });
        G.minions=G.minions.filter(m=>m.hp>0);
      }
    }
    function step(now:number){
      const dt=Math.min(0.05,(now-last)/1000); last=now; if(G.ended) return;
      G.time+=dt;
      // spawn minions
      G.spawnTimer+=dt; if(G.spawnTimer>=30){ G.spawnTimer=0; for(let lane=0;lane<3;lane++) for(const team of ['blue','red']){ for(let i=0;i<3;i++) G.minions.push({team,lane,x:team==='blue'?120:780,y:team==='blue'?780:120,hp:320,maxHp:320,wp:0,atkCd:0,lastHitBy:null}); } }
      // cooldowns, poison, mana regen
      heroes.forEach(h=>{
        h.cds=h.cds.map(c=>Math.max(0,c-dt)); h.atkCd=Math.max(0,h.atkCd-dt); h.mana=Math.min(h.maxMana,h.mana+6*dt);
        if(h.poison>0){ h.poison-=dt; h.hp-=h.poisonDps*dt; if(h.hp<=0&&h.alive) killHero(h,h.lastHitBy); }
        if(!h.alive && G.time>=h.respawn){ h.alive=true; h.hp=h.maxHp; h.mana=h.maxMana; h.x= h.team==='blue'?120:780; h.y= h.team==='blue'?780:120; h.shield=0; if(h.isPlayer) setRecallMsg(''); }
      });
      // player input
      const player=heroes.find(h=>h.isPlayer)!;
      if(player.alive){
        if(G.clanId==='dola'){ G.clanTimer+=dt; if(G.clanTimer>=20){ G.clanTimer=0; player.shield=Math.max(player.shield,80); G.effects.push({x:player.x,y:player.y,t:0,txt:'ESCUDO DE MARÉ +80',color:'#2b7bff'}); } }
        if(G.clanId==='alice' && player.hp<player.maxHp){ player.hp=Math.min(player.maxHp, player.hp+15*dt); }
        if(G.clanId==='chat' && player.hp<player.maxHp*0.3){ /* Fúria Vermelha: +25% dano aplicado no ataque abaixo */ }
        if(recallRef.current && player.recall===0){ player.recall=G.time+3; setRecallMsg('Recall… 3s — não se mova'); }
        if(player.recall>0 && G.time>=player.recall){ player.x=120; player.y=780; player.hp=player.maxHp; player.mana=player.maxMana; player.recall=0; recallRef.current=false; setRecallMsg('Base! HP e Mana restaurados.'); setTimeout(()=>setRecallMsg(''),2500); }
        if(skillQueueRef.current!==null){ castSkill(player,skillQueueRef.current); skillQueueRef.current=null; }
        const sp= 2.1 + player.speed*0.018 + player.bonusSpd*0.02;
        let moved=false;
        const k=keysRef.current;
        if(k['w']||k['arrowup']){ player.y-=sp*60*dt; moved=true; }
        if(k['s']||k['arrowdown']){ player.y+=sp*60*dt; moved=true; }
        if(k['a']||k['arrowleft']){ player.x-=sp*60*dt; moved=true; }
        if(k['d']||k['arrowright']){ player.x+=sp*60*dt; moved=true; }
        if(moved){ clickRef.current=null; player.recall=0; recallRef.current=false; }
        else if(clickRef.current){ const d=dist(player,clickRef.current); if(d>8){ player.x+=(clickRef.current.x-player.x)/d*sp*60*dt; player.y+=(clickRef.current.y-player.y)/d*sp*60*dt; } else clickRef.current=null; }
        player.x=Math.max(25,Math.min(875,player.x)); player.y=Math.max(25,Math.min(875,player.y));
        if(attackRef.current){ attackRef.current=false; const en=heroes.filter(h=>h.team!==player.team&&h.alive&&dist(h,player)<170).sort((a,b)=>dist(a,player)-dist(b,player))[0];
          if(en && player.atkCd<=0){ player.atkCd=0.8; const fury = G.clanId==='chat' && player.hp<player.maxHp*0.3 ? 1.25 : 1; damageHero(en, (player.atk+player.bonusAtk+(G.time<player.buffUntil?25:0))*fury, player); if(G.clanId==='chat' && en.alive){ en.poison=3; en.poisonDps=15; } }
          else { const tw=G.towers.filter(t=>t.team!==player.team&&dist(t,player)<170).sort((a,b)=>dist(a,player)-dist(b,player))[0]; if(tw&&player.atkCd<=0){ player.atkCd=0.8; tw.hp-=player.atk+player.bonusAtk; if(tw.hp<=0){ player.gold+= tw.isNexus?0:200; gainXp(player,60);} } }
        }
        // auto-attack nearest minion if no hero
        if(player.atkCd<=0){ const mn=G.minions.filter(m=>m.team!==player.team&&dist(m,player)<160).sort((a,b)=>dist(a,player)-dist(b,player))[0]; if(mn){ player.atkCd=0.8; mn.hp-=player.atk+player.bonusAtk; if(mn.hp<=0){ player.gold+=20; gainXp(player,30);} } }
        G.minions=G.minions.filter(m=>m.hp>0);
      }
      // bots
      heroes.forEach(h=>{
        if(h.isPlayer||!h.alive) return;
        // retreat
        let target: {x:number;y:number} | null=null;
        const enemyHeroes=heroes.filter(e=>e.team!==h.team&&e.alive&&dist(e,h)<190);
        const enemyMin=G.minions.filter(m=>m.team!==h.team&&dist(m,h)<170);
        const enemyTw=G.towers.filter(t=>t.team!==h.team&&dist(t,h)<200);
        // tower order: only attack next tower if previous in lane destroyed? Simplified: attack nearest tower only if it's the closest alive in its lane
        if(h.hp < h.maxHp*0.28){ target={x:h.team==='blue'?120:780,y:h.team==='blue'?780:120}; }
        else if(enemyHeroes.length && Math.random()<0.7){ target=enemyHeroes[0]; if(h.atkCd<=0){ h.atkCd=0.9; damageHero(enemyHeroes[0],h.atk,h); if(Math.random()<0.12) castSkill(h, Math.floor(Math.random()*4)); } }
        else if(enemyMin.length){ target=enemyMin[0]; if(h.atkCd<=0){ h.atkCd=0.9; enemyMin[0].hp-=h.atk; if(enemyMin[0].hp<=0){ h.gold+=20; gainXp(h,30);} } }
        else if(enemyTw.length){ const tw=enemyTw.sort((a,b)=>dist(a,h)-dist(b,h))[0]; target=tw; if(h.atkCd<=0){ h.atkCd=0.9; tw.hp-=h.atk; if(tw.hp<=0){ h.gold+=200; } } }
        else { const wp=lanePoint(h.lane,h.team, Math.min(2,h.wp)); target=wp; if(dist(h,wp)<25) h.wp=Math.min(2,h.wp+1); }
        if(target){ const d=dist(h,target); const sp=(2.0+h.speed*0.016)*60*dt; if(d>28){ h.x+=(target.x-h.x)/d*sp; h.y+=(target.y-h.y)/d*sp; } }
        // jungle monsters: bots occasionally hit
        const mon=G.monsters.find(m=>m.alive&&dist(m,h)<120); if(mon&&Math.random()<0.02){ mon.hp-=h.atk; if(mon.hp<=0){ mon.alive=false; mon.respawn=G.time+45; h.gold+= mon.buff==='Chefão'?0:120; if(mon.buff==='Chefão') heroes.filter(x=>x.team===h.team).forEach(x=>x.gold+=120); } }
        h.x=Math.max(25,Math.min(875,h.x)); h.y=Math.max(25,Math.min(875,h.y));
      });
      G.minions=G.minions.filter(m=>m.hp>0);
      // minions move / attack
      G.minions.forEach(m=>{
        const enemies=G.minions.filter(e=>e.team!==m.team&&dist(e,m)<130);
        const eHero=heroes.filter(h=>h.team!==m.team&&h.alive&&dist(h,m)<130);
        const eTw=G.towers.filter(t=>t.team!==m.team&&dist(t,m)<150);
        if(eHero.length&&m.atkCd<=0){ m.atkCd=1; damageHero(eHero[0],18,m.lastHitBy); }
        else if(enemies.length&&m.atkCd<=0){ m.atkCd=1; enemies[0].hp-=22; }
        else if(eTw.length&&m.atkCd<=0){ m.atkCd=1; eTw[0].hp-=18; if(eTw[0].hp<=0){} }
        else {
          const wp=lanePoint(m.lane,m.team,Math.min(2,m.wp)); const d=dist(m,wp); if(d<25) m.wp=Math.min(2,m.wp+1); else { m.x+=(wp.x-m.x)/d*48*dt; m.y+=(wp.y-m.y)/d*48*dt; }
        }
        m.atkCd=Math.max(0,m.atkCd-dt);
      });
      G.minions=G.minions.filter(m=>m.hp>0);
      // towers shoot
      G.towers.forEach(t=>{
        if(t.hp<=0) return; t.atkCd=Math.max(0,t.atkCd-dt);
        if(t.isGolden){ t.rainCd=(t.rainCd??10)-dt; if(t.rainCd<=0){ t.rainCd=10; heroes.filter(h=>h.team!==t.team&&h.alive&&dist(h,t)<260).forEach(h=>damageHero(h,300,null)); G.effects.push({x:t.x,y:t.y,t:0,txt:'CHUVA DE LUZ — 300!',color:'#ffd34d'}); } }
        const aggroHero=heroes.find(h=>h.team!==t.team&&h.alive&&dist(h,t)<210&&G.settings?.towerAggro&&(G.towerAggro[String(h.id)]||0)>G.time);
        const targets=aggroHero?[aggroHero]:[...heroes.filter(h=>h.team!==t.team&&h.alive&&dist(h,t)<210), ...G.minions.filter(m=>m.team!==t.team&&dist(m,t)<210)];
        if(targets.length&&t.atkCd<=0){ t.atkCd=1.1; const tg:any=targets[0]; const td=t.isGolden?200:65; if(tg.hero) damageHero(tg,td,null); else { tg.hp-=td; if(tg.hp<=0){} } }
      });
      G.minions=G.minions.filter(m=>m.hp>0);
      // monsters respawn
      G.monsters.forEach(m=>{ if(!m.alive&&G.time>=m.respawn){ m.alive=true; m.hp=m.maxHp; } });
      // tower destruction -> check nexus
      const blueNexus=G.towers.find(t=>t.isNexus&&t.team==='blue')!;
      const redNexus=G.towers.find(t=>t.isNexus&&t.team==='red')!;
      // nexus can only be damaged if all towers in a lane destroyed? Simplified: nexus vulnerable when any lane has all 3 towers down
      // For gameplay, allow direct nexus damage when player/enemy near it and at least one lane cleared - we allow but towers still protect in practice
      if(blueNexus.hp<=0||redNexus.hp<=0){
        G.ended=true; const win=redNexus.hp<=0; finishMatch(win);
        return;
      }
      G.effects=G.effects.map(e=>({...e,t:e.t+dt})).filter(e=>e.t<1.2);
      // HUD sync
      if(G.time-G.lastHud>0.15){ G.lastHud=G.time; const p=heroes.find(h=>h.isPlayer)!; setHud({hp:Math.max(0,p.hp),maxHp:p.maxHp,mana:p.mana,maxMana:p.maxMana,level:p.level,xp:p.xp,gold:Math.floor(p.gold),kills:p.kills,deaths:p.deaths,assists:p.assists,time:G.time,cds:[...p.cds],blueKills:G.blueKills,redKills:G.redKills,dragonIn:Math.max(0,G.dragonAt-G.time),heroes:heroes.map(h=>({x:h.x,y:h.y,team:h.team,alive:h.alive,player:h.isPlayer})),minions:G.minions.map(m=>({x:m.x,y:m.y,team:m.team})),towers:G.towers.map(t=>({x:t.x,y:t.y,team:t.team,hp:t.hp,maxHp:t.maxHp,isNexus:t.isNexus,isGolden:(t as any).isGolden})),monsters:G.monsters.map(m=>({x:m.x,y:m.y,alive:m.alive,buff:m.buff})),shield:p.shield, dmg:p.dmg, items:p.items}); }
      draw();
      raf=requestAnimationFrame(step);
    };
    function isVisibleToBlue(h:any){ if(!G.settings?.fog) return true; if(h.team==='blue') return true; const inBush=BUSHES.some(b=>h.x>=b.x&&h.x<=b.x+b.w&&h.y>=b.y&&h.y<=b.y+b.h); const radius=inBush?120:260; return heroes.some((a:any)=>a.team==='blue'&&a.alive&&dist(a,h)<radius)||G.minions.some((m:any)=>m.team==='blue'&&dist(m,h)<radius)||G.towers.some((t:any)=>t.team==='blue'&&t.hp>0&&dist(t,h)<radius); }
    function draw3D(){
      const c=canvas; if(!c) return; const ctx=c.getContext('2d'); if(!ctx) return;
      const player:any=heroes.find((h:any)=>h.isPlayer);
      const cam=cameraRef.current;
      const proj=(x:number,y:number,h=0)=>{
        if(cam==='top') return {x,y,s:1};
        if(cam==='tilt') return {x:450+(x-450)*0.92+(y-450)*0.32, y:110+y*0.70-h*0.85, s:0.75+y/2400};
        const dx=x-(player?player.x:450), dy=y-(player?player.y:450);
        return {x:450+dx*1.02+dy*0.32, y:580+dy*0.58-h*0.85, s:0.85+Math.max(0,1-Math.abs(dy)/900)*0.3};
      };
      const cache:any=(draw3D as any)._cache || ((draw3D as any)._cache={});
      const sprite=(src:string)=>{ if(!cache[src]){ const im=new Image(); im.src=src; cache[src]=im; } return cache[src] as HTMLImageElement; };
      ctx.fillStyle='#061a2e'; ctx.fillRect(0,0,900,900);
      const g0=proj(0,0), g1=proj(900,0), g2=proj(900,900), g3=proj(0,900);
      ctx.fillStyle='#0d3320'; ctx.beginPath(); ctx.moveTo(g0.x,g0.y); ctx.lineTo(g1.x,g1.y); ctx.lineTo(g2.x,g2.y); ctx.lineTo(g3.x,g3.y); ctx.closePath(); ctx.fill();
      // river
      const r0=proj(0,0), r1=proj(900,900); ctx.strokeStyle='#1a6cff'; ctx.lineWidth=30; ctx.beginPath(); ctx.moveTo(r0.x,r0.y); ctx.lineTo(r1.x,r1.y); ctx.stroke();
      // lanes
      LANES.forEach((lane,li)=>{ const pts=lane.pts.map(p=>proj(p[0],p[1])); ctx.strokeStyle=li===1?'#e8c85a':'#6b7a5a'; ctx.lineWidth=22; ctx.beginPath(); ctx.moveTo(pts[0].x,pts[0].y); ctx.lineTo(pts[1].x,pts[1].y); ctx.lineTo(pts[2].x,pts[2].y); ctx.stroke(); });
      // bases as raised platforms
      const bB=proj(120,780), bR=proj(780,120);
      ctx.fillStyle='#1a4cff'; ctx.fillRect(bB.x-70,bB.y-70,140,90); ctx.fillStyle='#ff2d3a'; ctx.fillRect(bR.x-70,bR.y-70,140,90);
      ctx.fillStyle='#fff'; ctx.font='bold 18px sans-serif'; ctx.textAlign='center'; ctx.fillText('BASE AZUL',bB.x,bB.y-78); ctx.fillText('BASE VERMELHA',bR.x,bR.y-78);
      // monsters with shadow
      G.monsters.forEach((m:any)=>{ if(!m.alive) return; const p=proj(m.x,m.y); ctx.fillStyle='rgba(0,0,0,.35)'; ctx.beginPath(); ctx.ellipse(p.x,p.y+6,22*p.s,7*p.s,0,0,Math.PI*2); ctx.fill(); ctx.fillStyle=m.buff==='Chefão'?'#ffd34d':m.buff==='Vermelho'?'#ff4d5e':m.buff==='Azul'?'#38e1ff':'#8a6b3a'; ctx.beginPath(); ctx.arc(p.x,p.y-14*p.s,(m.buff==='Chefão'?24:16)*p.s,0,Math.PI*2); ctx.fill(); ctx.fillStyle='#fff'; ctx.font='bold 10px sans-serif'; ctx.fillText(m.buff||'SELVA',p.x,p.y-12*p.s); });
      // towers as 3D statues / pillars
      G.towers.forEach((t:any)=>{ if(t.hp<=0) return; const base=proj(t.x,t.y), top=proj(t.x,t.y,t.isNexus?78:58); const w=(t.isNexus?34:24)*base.s; ctx.fillStyle='rgba(0,0,0,.35)'; ctx.beginPath(); ctx.ellipse(base.x,base.y+4,26*base.s,8*base.s,0,0,Math.PI*2); ctx.fill(); ctx.fillStyle=t.team==='blue'?'#1e4fd8':'#b81f2e'; ctx.fillRect(base.x-w/2,top.y,w,base.y-top.y); ctx.fillStyle=t.team==='blue'?'#2f7bff':'#ff2d3a'; ctx.beginPath(); ctx.ellipse(base.x,top.y,w/2,w/4,0,0,Math.PI*2); ctx.fill(); ctx.fillStyle='#fff'; ctx.font='bold 11px sans-serif'; ctx.fillText(t.isNexus?'NEXUS':'TORRE',base.x,top.y-10); ctx.fillStyle='#111'; ctx.fillRect(base.x-24,top.y-22,48,6); ctx.fillStyle=t.team==='blue'?'#38e1ff':'#ff4d5e'; ctx.fillRect(base.x-24,top.y-22,48*Math.max(0,t.hp/t.maxHp),6); });
      // minions
      G.minions.forEach((m:any)=>{ const p=proj(m.x,m.y); ctx.fillStyle='rgba(0,0,0,.3)'; ctx.beginPath(); ctx.ellipse(p.x,p.y+3,8*p.s,3*p.s,0,0,Math.PI*2); ctx.fill(); ctx.fillStyle=m.team==='blue'?'#7fb0ff':'#ff8a8a'; ctx.beginPath(); ctx.arc(p.x,p.y-5*p.s,7*p.s,0,Math.PI*2); ctx.fill(); });
      // heroes sorted by depth (y) so nearer draws on top
      [...heroes].sort((a:any,b:any)=>a.y-b.y).forEach((h:any)=>{ if(!h.alive||!isVisibleToBlue(h)) return; const bob=Math.sin(G.time*6+h.id*1.7)*4; const sway=Math.sin(G.time*3+h.id)*0.12; const baseP=proj(h.x,h.y); const p={x:baseP.x,y:baseP.y+bob,s:baseP.s}; const r=(h.isPlayer?22:18)*p.s; ctx.fillStyle='rgba(0,0,0,.45)'; ctx.beginPath(); ctx.ellipse(p.x,p.y+4,26*p.s,8*p.s,0,0,Math.PI*2); ctx.fill(); const im=sprite(h.hero.img); if(im.complete && im.naturalWidth>0){ ctx.save(); ctx.beginPath(); ctx.arc(p.x,p.y-r,r,0,Math.PI*2); ctx.clip(); ctx.save(); ctx.translate(p.x,p.y-r); ctx.rotate(sway); ctx.drawImage(im,-r*0.85,-r*1.15,r*1.7,r*2.3); ctx.restore(); ctx.restore(); ctx.strokeStyle=h.isPlayer?'#ffd34d':'#fff'; ctx.lineWidth=h.isPlayer?3:1.5; ctx.beginPath(); ctx.arc(p.x,p.y-r,r,0,Math.PI*2); ctx.stroke(); } else { ctx.fillStyle=h.hero.color; ctx.beginPath(); ctx.arc(p.x,p.y-r,r,0,Math.PI*2); ctx.fill(); } ctx.fillStyle='#fff'; ctx.font='bold 11px sans-serif'; ctx.fillText(h.isPlayer?'VOCÊ':h.hero.name.split(' ')[0],p.x,p.y-r-8); ctx.fillStyle='#111'; ctx.fillRect(p.x-22,p.y+8,44,6); ctx.fillStyle='#2fe07a'; ctx.fillRect(p.x-22,p.y+8,44*Math.max(0,h.hp/h.maxHp),6); if(h.shield>0){ ctx.strokeStyle='#38e1ff'; ctx.lineWidth=2; ctx.beginPath(); ctx.arc(p.x,p.y-r,r+4,0,Math.PI*2); ctx.stroke(); } });
      G.effects.forEach((e:any)=>{ const p=proj(e.x,e.y); ctx.fillStyle=e.color; ctx.font='bold 18px sans-serif'; ctx.fillText(e.txt,p.x,p.y-50-e.t*20); });
      ctx.fillStyle='#fff'; ctx.font='bold 13px sans-serif'; ctx.textAlign='left'; ctx.fillText(cam==='top'?'CÂMERA: TOPO':cam==='tilt'?'CÂMERA: INCLINADA':'CÂMERA: ATRÁS DO HERÓI',14,24);
    }
    function draw(){
      if(view3DRef.current){ draw3D(); return; }
      const c=canvas; if(!c) return; const ctx=c.getContext('2d'); if(!ctx) return;
      ctx.fillStyle='#0a2418'; ctx.fillRect(0,0,900,900);
      // jungle
      ctx.fillStyle='#0d3320'; ctx.fillRect(0,0,900,900);
      // river diagonal TL->BR
      ctx.strokeStyle='#1a6cff'; ctx.lineWidth=34; ctx.beginPath(); ctx.moveTo(0,0); ctx.lineTo(900,900); ctx.stroke();
      ctx.strokeStyle='#2f9bff'; ctx.lineWidth=22; ctx.beginPath(); ctx.moveTo(0,0); ctx.lineTo(900,900); ctx.stroke();
      // lanes
      LANES.forEach((lane,li)=>{ ctx.strokeStyle= li===1?'#e8c85a':'#6b7a5a'; ctx.lineWidth=26; ctx.beginPath(); ctx.moveTo(lane.pts[0][0],lane.pts[0][1]); ctx.lineTo(lane.pts[1][0],lane.pts[1][1]); ctx.lineTo(lane.pts[2][0],lane.pts[2][1]); ctx.stroke(); ctx.strokeStyle='rgba(255,255,255,.18)'; ctx.lineWidth=2; ctx.setLineDash([10,10]); ctx.beginPath(); ctx.moveTo(lane.pts[0][0],lane.pts[0][1]); ctx.lineTo(lane.pts[1][0],lane.pts[1][1]); ctx.lineTo(lane.pts[2][0],lane.pts[2][1]); ctx.stroke(); ctx.setLineDash([]); });
      // bushes — mato alto: esconde quem está dentro
      BUSHES.forEach(b=>{ ctx.fillStyle='rgba(20,90,40,.85)'; ctx.fillRect(b.x,b.y,b.w,b.h); ctx.strokeStyle='#2fe07a'; ctx.lineWidth=2; ctx.strokeRect(b.x,b.y,b.w,b.h); ctx.fillStyle='#fff'; ctx.font='bold 11px sans-serif'; ctx.textAlign='center'; ctx.fillText('🌿 BUSH',b.x+b.w/2,b.y+b.h/2+4); });
      // bases
      ctx.fillStyle='#1a4cff'; ctx.fillRect(40,700,170,170); ctx.fillStyle='#ff2d3a'; ctx.fillRect(690,30,170,170);
      ctx.fillStyle='#fff'; ctx.font='bold 20px sans-serif'; ctx.fillText('BASE AZUL',55,785); ctx.fillText('BASE VERMELHA',695,115);
      // jungle camps
      G.monsters.forEach(m=>{ if(!m.alive) return; ctx.fillStyle= m.buff==='Chefão'?'#ffd34d': m.buff==='Vermelho'?'#ff4d5e': m.buff==='Azul'?'#38e1ff':'#8a6b3a'; ctx.beginPath(); ctx.arc(m.x,m.y, m.buff==='Chefão'?26:18,0,Math.PI*2); ctx.fill(); ctx.fillStyle='#000'; ctx.font='bold 10px sans-serif'; ctx.textAlign='center'; ctx.fillText(m.buff||'SELVA',m.x,m.y+4); ctx.fillStyle='#fff'; ctx.fillRect(m.x-20,m.y-30,40,5); ctx.fillStyle='#2fe07a'; ctx.fillRect(m.x-20,m.y-30,40*(m.hp/m.maxHp),5); });
      // towers
      G.towers.forEach(t=>{ if(t.hp<=0) return; ctx.fillStyle= (t as any).isGolden?'#ffd34d': t.team==='blue'?'#2f7bff':'#ff2d3a'; ctx.beginPath(); ctx.arc(t.x,t.y, (t as any).isGolden?28: t.isNexus?30:20,0,Math.PI*2); ctx.fill(); ctx.strokeStyle='#fff'; ctx.lineWidth=2; ctx.stroke(); ctx.fillStyle='#000'; ctx.font='bold 10px sans-serif'; ctx.textAlign='center'; ctx.fillText((t as any).isGolden?'DOurada':t.isNexus?'NEXUS':'TORRE',t.x,t.y+4); ctx.fillStyle='#111'; ctx.fillRect(t.x-24,t.y-38,48,6); ctx.fillStyle= (t as any).isGolden?'#ffd34d': t.team==='blue'?'#38e1ff':'#ff4d5e'; ctx.fillRect(t.x-24,t.y-38,48*Math.max(0,t.hp/t.maxHp),6); });
      // minions
      G.minions.forEach(m=>{ ctx.fillStyle= m.team==='blue'?'#7fb0ff':'#ff8a8a'; ctx.beginPath(); ctx.arc(m.x,m.y,7,0,Math.PI*2); ctx.fill(); });
      // heroes — fog of war: inimigo fora da visão do time azul não aparece
      heroes.forEach(h=>{ if(!h.alive||!isVisibleToBlue(h)) return; ctx.fillStyle=h.hero.color; ctx.beginPath(); ctx.arc(h.x,h.y, h.isPlayer?18:15,0,Math.PI*2); ctx.fill(); ctx.strokeStyle= h.isPlayer?'#ffd34d':'#fff'; ctx.lineWidth= h.isPlayer?3:1.5; ctx.stroke(); ctx.fillStyle='#fff'; ctx.font='bold 11px sans-serif'; ctx.textAlign='center'; ctx.fillText(h.isPlayer?'VOCÊ':h.hero.name.split(' ')[0],h.x,h.y-26); ctx.fillStyle='#111'; ctx.fillRect(h.x-22,h.y+20,44,6); ctx.fillStyle='#2fe07a'; ctx.fillRect(h.x-22,h.y+20,44*Math.max(0,h.hp/h.maxHp),6); if(h.shield>0){ ctx.strokeStyle='#38e1ff'; ctx.lineWidth=2; ctx.beginPath(); ctx.arc(h.x,h.y,22,0,Math.PI*2); ctx.stroke(); } if(h.poison>0){ ctx.fillStyle='rgba(125,255,58,.25)'; ctx.beginPath(); ctx.arc(h.x,h.y,20,0,Math.PI*2); ctx.fill(); } });
      // effects
      G.effects.forEach(e=>{ ctx.fillStyle=e.color; ctx.font='bold 18px sans-serif'; ctx.textAlign='center'; ctx.fillText(e.txt,e.x,e.y-36-e.t*20); });
    }
    async function finishMatch(win:boolean){
      const p=heroes.find((h:any)=>h.isPlayer);
      const result={result:win?'VICTORY':'DEFEAT',hero:selected.name,kills:p.kills,deaths:p.deaths,assists:p.assists,gold:Math.floor(p.gold),damage:Math.floor(p.dmg),duration:Math.floor(G.time),date:new Date().toISOString().slice(0,10),level:p.level};
      setEndInfo(result); setMatchResult(result);
      setSaveMsg('Salvando partida…');
      try{ let saved=0; let error:string|null=null; try{ await createRow(result); saved=1; }catch(e){ error=e instanceof Error?e.message:String(e); }
        try{ await reloadRecords(); }catch(e){}
        setSaveMsg(error?`Não foi possível salvar: ${error}`: saved?`Partida salva no histórico! +${win?30:5} pontos de rank.`:'');
      }catch(e){ setSaveMsg('Não foi possível salvar a partida.'); }
    }
    raf=requestAnimationFrame(step);
    // cleanup stored
    (initGame as any)._raf=raf;
    return;
  }

  // keyboard for match
  useEffect(()=>{
    if(screen!=='match') return;
    const down=(e:KeyboardEvent)=>{
      const k=e.key.toLowerCase(); keysRef.current[k]=true;
      if(['w','a','s','d','arrowup','arrowdown','arrowleft','arrowright',' '].includes(k)) e.preventDefault();
      if(k==='q') skillQueueRef.current=0; if(k==='w'&&!e.ctrlKey) {} // W is movement AND skill? Use Q/W/E/R only when Shift? To avoid conflict, skills on Q,E,R + F for W skill
      if(k==='e') skillQueueRef.current=2; if(k==='r') skillQueueRef.current=3; if(k==='f') skillQueueRef.current=1;
      if(k==='b') recallRef.current=true;
      if(k==='3') setView3D(v=>!v);
      if(k==='p') setShopOpen(v=>!v);
      if(k===' ') attackRef.current=true;
    };
    const up=(e:KeyboardEvent)=>{ keysRef.current[e.key.toLowerCase()]=false; };
    window.addEventListener('keydown',down); window.addEventListener('keyup',up);
    return ()=>{ window.removeEventListener('keydown',down); window.removeEventListener('keyup',up); };
  },[screen]);

  // ---- VERSÃO NAVEGADOR HTML COMPLETO (fiel ao código enviado) ----
  const BROWSER_HEROES=[
    {id:'rei',name:'REI DOURADO',icon:'🦁',role:'Tanque',team:'light',hp:650,mp:350,atk:28,def:22,range:45},
    {id:'alce',name:'ALCE CELSIUS',icon:'🫎',role:'Mago',team:'light',hp:480,mp:450,atk:18,def:10,range:145},
    {id:'nexus',name:'NEXUS VERDE',icon:'🐉',role:'Lutador',team:'light',hp:580,mp:380,atk:35,def:18,range:48},
    {id:'baby',name:'BABY CONSTRUTORA',icon:'🐝',role:'Suporte',team:'light',hp:500,mp:500,atk:15,def:12,range:125},
    {id:'shiba',name:'SHIBA VELOZ',icon:'🐕',role:'Atirador',team:'light',hp:450,mp:360,atk:32,def:8,range:160},
    {id:'lobo',name:'LOBO SOMBRIO',icon:'🐺',role:'Assassino',team:'shadow',hp:520,mp:340,atk:40,def:11,range:48},
    {id:'dragao',name:'DRAGÃO INFERNAL',icon:'🐲',role:'Tanque',team:'shadow',hp:680,mp:330,atk:30,def:24,range:48},
    {id:'raposa',name:'RAPOSA ILUSÃO',icon:'🦊',role:'Mago',team:'shadow',hp:460,mp:480,atk:16,def:9,range:145},
    {id:'aranha',name:'ARANHA TEIA',icon:'🕷',role:'Suporte',team:'shadow',hp:510,mp:470,atk:18,def:13,range:130},
    {id:'olho',name:'OLHO ABISSAL',icon:'👁',role:'Atirador',team:'shadow',hp:440,mp:380,atk:26,def:7,range:180},
  ] as const;
  const BROWSER_ITEMS=[
    {id:'folhas',name:'Armadura de Folhas',cost:450,hp:200,def:15,atk:0,icon:'🍃'},
    {id:'lamina',name:'Lâmina Afiada',cost:400,hp:0,def:0,atk:15,icon:'⚔'},
    {id:'couro',name:'Couro Ancestral',cost:900,hp:400,def:30,atk:0,icon:'🛡'},
    {id:'fogo',name:'Fogo Sagrado',cost:1450,hp:0,def:0,atk:55,icon:'🔥'},
    {id:'cristal',name:'Cristal Infinito',cost:1500,hp:600,def:45,atk:0,icon:'💎'},
    {id:'vento',name:'Vento Rápido',cost:1300,hp:0,def:0,atk:20,icon:'🌪'},
  ];
  const [browserPhase,setBrowserPhase]=useState<'intro'|'select'|'game'>('intro');
  const [browserSelected,setBrowserSelected]=useState<any>(BROWSER_HEROES[0]);
  const [browserHud,setBrowserHud]=useState<any>(null);
  const [browserLog,setBrowserLog]=useState<string[]>([]);
  const [browserResult,setBrowserResult]=useState<any>(null);
  const [browserSoundOn,setBrowserSoundOn]=useState(true);
  const browserSoundRef=useRef(true);
  const [browserHistory,setBrowserHistory]=useState<any[]>([]);
  const [browserCopyMsg,setBrowserCopyMsg]=useState('');
  const [browserHistoryMsg,setBrowserHistoryMsg]=useState('');
  function browserPlaySound(kind:'attack'|'q'|'w'|'e'|'r'|'kill'|'tower'|'core'){
    if(!browserSoundRef.current) return;
    try{
      const AC=(window as any).AudioContext||(window as any).webkitAudioContext; if(!AC) return;
      const ctx=new AC(); const now=ctx.currentTime; const vol=0.07;
      const tone=(freq:number,start:number,dur:number,type:OscillatorType='sine',v=vol,slideTo?:number)=>{ const o=ctx.createOscillator(); const g=ctx.createGain(); o.type=type; o.frequency.setValueAtTime(freq,now+start); if(slideTo) o.frequency.exponentialRampToValueAtTime(slideTo,now+start+dur); g.gain.setValueAtTime(0.0001,now+start); g.gain.exponentialRampToValueAtTime(v,now+start+0.01); g.gain.exponentialRampToValueAtTime(0.0001,now+start+dur); o.connect(g); g.connect(ctx.destination); o.start(now+start); o.stop(now+start+dur+0.02); };
      const noise=(start:number,dur:number,v=vol)=>{ const len=Math.floor(ctx.sampleRate*dur); const buf=ctx.createBuffer(1,len,ctx.sampleRate); const d=buf.getChannelData(0); for(let i=0;i<len;i++) d[i]=(Math.random()*2-1)*(1-i/len); const s=ctx.createBufferSource(); s.buffer=buf; const g=ctx.createGain(); g.gain.setValueAtTime(v,now+start); g.gain.exponentialRampToValueAtTime(0.0001,now+start+dur); s.connect(g); g.connect(ctx.destination); s.start(now+start); };
      if(kind==='attack') tone(900,0,0.06,'square',0.05,500);
      if(kind==='q'){ tone(300,0,0.18,'sawtooth',0.05,1400); noise(0,0.08,0.03); }
      if(kind==='w'){ tone(520,0,0.22,'sine',0.06); tone(780,0.12,0.28,'sine',0.05); }
      if(kind==='e'){ noise(0,0.22,0.05); tone(400,0,0.2,'sine',0.04,900); }
      if(kind==='r'){ tone(90,0,0.55,'sine',0.09,38); noise(0,0.35,0.06); tone(55,0.05,0.5,'triangle',0.07,30); }
      if(kind==='kill'){ tone(523,0,0.12,'sine',0.06); tone(784,0.11,0.22,'sine',0.06); }
      if(kind==='tower'){ tone(70,0,0.45,'sine',0.09,32); noise(0,0.3,0.05); }
      if(kind==='core'){ tone(60,0,1.1,'sine',0.1,26); noise(0,0.9,0.06); tone(40,0.1,1,'triangle',0.07,24); }
      setTimeout(()=>{ try{ctx.close();}catch{} },1300);
    }catch{}
  }
  async function loadBrowserHistory(){
    try{ const res=await fetch("actions",{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({action:'records.list',args:{collection:'crypy_browser_history'}})}); const j=await res.json(); if(!res.ok||j.error) throw new Error(j.error||'falha'); const rows=(j.data.records||[]).map((r:any)=>r.value).slice(0,5); setBrowserHistory(rows); }catch{ setBrowserHistoryMsg('Histórico salvo indisponível no momento.'); }
  }
  useEffect(()=>{ if(screen==='browser') loadBrowserHistory(); },[screen]);
  async function saveBrowserHistory(entry:any){
    setBrowserHistory(h=>[entry,...h].slice(0,5));
    try{ const key=`browser-${Date.now()}-${Math.random().toString(36).slice(2,8)}`; const res=await fetch("actions",{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({action:'records.create',args:{collection:'crypy_browser_history',value:entry,idempotency_key:key}})}); const j=await res.json(); if(!res.ok||j.error) throw new Error(j.error||'falha ao salvar'); await loadBrowserHistory(); }catch{ setBrowserHistoryMsg('Partida registrada nesta sessão — salvamento permanente indisponível.'); }
  }
  const browserCanvasRef=useRef<HTMLCanvasElement>(null);
  const browserGameRef=useRef<any>(null);
  const browserKeysRef=useRef<Record<string,boolean>>({});
  function browserPushLog(msg:string){ setBrowserLog(l=>[msg,...l].slice(0,35)); }
  function browserSyncHud(){ const G=browserGameRef.current; if(!G||!G.player) return; const p=G.player; setBrowserHud({hp:Math.ceil(p.hp),maxHp:p.maxHp,mp:Math.ceil(p.mp),maxMp:p.maxMp,level:G.level,xp:G.xp,xpNeed:G.xpNeed,atk:p.atk,def:p.def,gold:Math.floor(G.gold),time:G.matchTime,scores:{...G.scores},cores:{...G.cores},cooldowns:{...G.cooldowns},inventory:[...G.inventory],name:p.hero.name,icon:p.hero.icon,alive:p.alive,respawn:p.respawn,shield:Math.round(p.shield),dragon:G.dragon?{hp:Math.max(0,Math.ceil(G.dragon.hp)),maxHp:G.dragon.maxHp,alive:!!G.dragon.alive,spawned:!!G.dragon.spawned,spawnIn:Math.max(0,Math.ceil(G.dragon.respawnAt-G.matchTime)),threatened:!!G.dragon.threatened}:null,dragonKills:{...(G.dragonKills||{light:0,shadow:0})},buffLeft:Math.max(0,Math.ceil((G.buffs?.[p.team]||0)-G.matchTime)),buffTeam:p.team,stats:{...(G.stats||{})},damageDealt:{...(G.damageDealt||{})}}); }
  function browserStartGame(){
    const sel=browserSelected;
    const ally=sel.team; const enemy=ally==='light'?'shadow':'light';
    const makeUnit=(hero:any,team:string,x:number,y:number,isPlayer=false)=>({hero,team,x,y,isPlayer,hp:hero.hp,maxHp:hero.hp,mp:hero.mp,maxMp:hero.mp,atk:hero.atk,def:hero.def,range:hero.range,speed:isPlayer?190:105,alive:true,respawn:0,attackCD:0,shield:0,level:1});
    const start= ally==='light'?{x:115,y:500}:{x:885,y:100};
    const player=makeUnit(sel,ally,start.x,start.y,true);
    const units=[player];
    BROWSER_HEROES.filter((h:any)=>h.team===ally).filter((h:any)=>h.id!==sel.id).forEach((h:any,i:number)=>units.push(makeUnit(h,ally,start.x+45+i*13,start.y-40-i*13)));
    BROWSER_HEROES.filter((h:any)=>h.team===enemy).forEach((h:any,i:number)=>{ const p= enemy==='light'?{x:115,y:500}:{x:885,y:100}; units.push(makeUnit(h,enemy,p.x+35+i*16,p.y-35-i*12)); });
    const lanePos=(lane:number,index:number)=>{ const ys=[150,300,450]; const xs=[300,500,700]; return {light:{x:xs[index],y:ys[lane]},shadow:{x:1000-xs[index],y:600-ys[lane]}}; };
    const towers:any[]=[]; for(let lane=0;lane<3;lane++){ for(let i=0;i<3;i++){ const pos=lanePos(lane,i); towers.push({team:'light',x:pos.light.x,y:pos.light.y,hp:650,maxHp:650,lane}); towers.push({team:'shadow',x:pos.shadow.x,y:pos.shadow.y,hp:650,maxHp:650,lane}); } }
    browserGameRef.current={player,units,towers,minions:[],cores:{light:1800,shadow:1800},gold:500,level:1,xp:0,xpNeed:100,matchTime:0,running:false,waveTimer:0,spawnTimer:0,scores:{light:0,shadow:0},inventory:[],cooldowns:{Q:0,W:0,E:0,R:0},attackQueued:false,skillQueue:null,playerTeam:ally,floaters:[],flashes:[],shakeUntil:0,moveTarget:null,playerLunge:null,dragon:{x:500,y:300,hp:1200,maxHp:1200,atk:45,def:10,shield:0,alive:false,spawned:false,respawnAt:60,threatened:false,attackCD:0,team:'neutral',isDragon:true},dragonKills:{light:0,shadow:0},buffs:{light:0,shadow:0},stats:{heroKills:0,minionKills:0,goldEarned:0,goldSpent:0,maxHit:0,deaths:0,dragonKills:0},damageDealt:{},towersDown:{light:0,shadow:0},coresDown:{light:0,shadow:0}};
    setBrowserResult(null);
    setBrowserLog(['Partida iniciada. Proteja o Núcleo da sua equipe.','As primeiras ondas de unidades estão a caminho.']);
    setBrowserPhase('game');
    setTimeout(()=>browserSyncHud(),80);
  }
  function browserAttack(){ const G=browserGameRef.current; if(G) G.attackQueued=true; }
  function browserUseSkill(key:string){ const G=browserGameRef.current; if(G) G.skillQueue=key; }
  function browserMove(dx:number,dy:number){ const G=browserGameRef.current; if(!G||!G.running||!G.player.alive) return; const p=G.player; const len=Math.hypot(dx,dy)||1; p.x=Math.max(25,Math.min(975,p.x+dx/len*32)); p.y=Math.max(25,Math.min(575,p.y+dy/len*32)); browserSyncHud(); }
  function browserBuyItem(id:string){ const G=browserGameRef.current; if(!G) return; const item=BROWSER_ITEMS.find(i=>i.id===id); if(!item) return; if(G.gold<item.cost){ browserPushLog('Ouro insuficiente.'); return; } if(G.inventory.length>=6){ browserPushLog('Inventário cheio.'); return; } G.gold-=item.cost; if(G.stats) G.stats.goldSpent+=item.cost; G.inventory.push(item); G.player.maxHp+=item.hp; G.player.hp+=item.hp; G.player.def+=item.def; G.player.atk+=item.atk; browserPushLog(`Item comprado: ${item.name}`); browserSyncHud(); }
  function browserCanvasClick(e:React.MouseEvent<HTMLCanvasElement>){ const G=browserGameRef.current; if(!G||!G.running||!G.player.alive) return; const rect=e.currentTarget.getBoundingClientRect(); const x=(e.clientX-rect.left)/rect.width*1000; const y=(e.clientY-rect.top)/rect.height*600; G.moveTarget={x,y}; browserPushLog('Movendo para o ponto clicado…'); browserSyncHud(); }
  function browserAttackDragon(){ const G=browserGameRef.current; if(!G||!G.dragon?.alive) { browserPushLog('O Dragão ainda não nasceu ou já foi derrotado.'); return; } G.moveTarget={x:G.dragon.x,y:G.dragon.y+55}; browserPushLog('🐲 Indo até o Dragão Infernal!'); }
  function browserCopyResult(){ if(!browserResult) return; const r=browserResult; const txt=`CRYPY-LEGENDS — VERSÃO NAVEGADOR\n${r.won?'VITÓRIA DA COLMEIA!':'DERROTA'} • ${r.hero} • ${fmt(r.time)}\nNível ${r.level} • Abates: ${r.heroKills} heróis + ${r.minionKills} minions • Mortes: ${r.deaths}\nOuro ganho: ${r.goldEarned} • Ouro gasto: ${r.goldSpent} • Itens: ${r.items.join(', ')||'nenhum'}\nDragões do meu time: ${r.dragonKills} • Maior golpe: ${r.maxHit}\nMVP: ${r.mvpName}${r.isMvp?' 👑':''}`; const ta=document.createElement('textarea'); ta.value=txt; ta.style.position='fixed'; ta.style.opacity='0'; document.body.appendChild(ta); ta.select(); try{ document.execCommand('copy'); setBrowserCopyMsg('Resultado copiado! Cole onde quiser.'); }catch{ setBrowserCopyMsg('Não foi possível copiar — selecione o resumo acima.'); } document.body.removeChild(ta); }
  function browserNewMatch(){ const G=browserGameRef.current; if(G) G.running=false; browserGameRef.current=null; setBrowserResult(null); setBrowserHud(null); setBrowserLog([]); setBrowserPhase('intro'); }
  function browserPlayAgain(){ browserStartGame(); }
  function browserGoClans(){ const G=browserGameRef.current; if(G) G.running=false; setBrowserPhase('intro'); setScreen('clas'); }
  useEffect(()=>{
    if(screen!=='browser'||browserPhase!=='game') return;
    const down=(e:KeyboardEvent)=>{ const k=e.key.toLowerCase(); browserKeysRef.current[k]=true; if([' ','arrowup','arrowdown','arrowleft','arrowright'].includes(k)) e.preventDefault(); if(e.repeat) return; const G=browserGameRef.current; if(!G) return; if(k===' ') G.attackQueued=true; if(k==='q') G.skillQueue='Q'; if(k==='e') G.skillQueue='E'; if(k==='r') G.skillQueue='R'; if(k==='f') G.skillQueue='W'; };
    const up=(e:KeyboardEvent)=>{ browserKeysRef.current[e.key.toLowerCase()]=false; };
    window.addEventListener('keydown',down); window.addEventListener('keyup',up);
    return ()=>{ window.removeEventListener('keydown',down); window.removeEventListener('keyup',up); };
  },[screen,browserPhase]);
  useEffect(()=>{
    if(screen!=='browser'||browserPhase!=='game') return;
    const canvas=browserCanvasRef.current; if(!canvas) return;
    const G=browserGameRef.current; if(!G) return;
    const ctx=canvas.getContext('2d'); if(!ctx) return;
    G.running=true; let last=performance.now(); let raf=0; let hudTimer=0;
    const dist=(a:any,b:any)=>Math.hypot(a.x-b.x,a.y-b.y);
    const push=(m:string)=>{ setBrowserLog(l=>[m,...l].slice(0,35)); };
    const p=G.player;
    function checkLevel(){ while(G.xp>=G.xpNeed&&G.level<18){ G.xp-=G.xpNeed; G.level++; G.xpNeed=Math.floor(G.xpNeed*1.22); p.level=G.level; p.maxHp+=45; p.hp=Math.min(p.maxHp,p.hp+45); p.atk+=3; p.maxMp+=20; p.mp=p.maxMp; push(`Seu Guardião alcançou o nível ${G.level}!`); } }
    function effAtk(u:any){ const buffed=G.buffs&&G.buffs[u.team]&&G.buffs[u.team]>G.matchTime; return u.atk*(buffed?1.2:1); }
    function effSpeed(u:any){ const buffed=G.buffs&&G.buffs[u.team]&&G.buffs[u.team]>G.matchTime; return u.speed*(buffed?1.15:1); }
    function spawnFloater(target:any,amount:number,kind:'physical'|'magic'|'crit'){ if(!target) return; const crit=kind==='crit'||amount>=120; G.floaters.push({x:target.x,y:target.y-28,txt:`-${Math.round(amount)}`,color:crit?'#ff8a2a':kind==='magic'?'#b46cff':'#ffe066',size:crit?22:15,t:0}); if(amount>=80||kind==='crit') G.shakeUntil=performance.now()+150; G.flashes.push({x:target.x,y:target.y,t:0,color:amount>=80?'#ff4d5e':'#ffffff'}); }
    function killUnit(target:any,byPlayer:boolean,attacker:any=null){
      if(!target.alive) return; target.hp=0; target.alive=false;
      if(target.isDragon){ const team=attacker?attacker.team:p.team; G.dragonKills[team]=(G.dragonKills[team]||0)+1; G.dragon.respawnAt=G.matchTime+90; G.dragon.threatened=false; G.buffs[team]=G.matchTime+60; [...G.units].filter((u:any)=>u.team===team).forEach((u:any)=>{ /* buff aplicado via effAtk/effSpeed */ }); G.units.forEach((u:any)=>{ if(u.team===team){ G.gold+=0; } }); if(team===p.team){ G.gold+=200; G.xp+=150; if(G.stats){ G.stats.goldEarned+=200; G.stats.dragonKills+=1; } } else { /* bots inimigos recebem ouro invisível via nível: dar ouro ao time via unidades */ G.units.filter((u:any)=>u.team===team).forEach((u:any)=>{ u.goldBonus=(u.goldBonus||0)+200; }); } push(`🐲 DRAGÃO INFERNAL DERROTADO por ${team==='light'?'COLMEIA DA CRIAÇÃO':'COLMEIA DO ECO'}! Todo o time: +200 ouro, +150 XP, FÚRIA DO DRAGÃO 60s!`); browserPlaySound('kill'); checkLevel(); return; }
      if(target.team!==p.team&&byPlayer){ const gain=target.hero?150:20; G.gold+=gain; if(G.stats){ G.stats.goldEarned+=gain; if(target.hero) G.stats.heroKills++; else G.stats.minionKills++; } G.xp+= target.hero?60:20; G.scores[p.team]++; push(target.hero?`Abate! ${target.hero.name} derrotado. +150 ouro, +60 XP.`:`Unidade inimiga derrotada. +20 ouro, +20 XP.`); if(target.hero) browserPlaySound('kill'); checkLevel(); }
      if(target.isPlayer){ target.respawn=8; if(G.stats) G.stats.deaths++; push('Seu Guardião foi derrotado. Ressurgimento em 8 segundos.'); } else if(target.hero){ target.respawn=8; }
    }
    function damage(target:any,amount:number,byPlayer=false,attacker:any=null,kind:'physical'|'magic'|'crit'='physical'){ if(!target||!target.alive) return 0; const reduction=(target.def||0)/((target.def||0)+100); let dmg=amount*(1-reduction); if(target.shield>0){ const absorbed=Math.min(target.shield,dmg); target.shield-=absorbed; dmg-=absorbed; } const dealt=Math.max(0,Math.round(dmg)); if(attacker){ const n=attacker.isDragon?'DRAGÃO INFERNAL':attacker.hero?attacker.hero.name:'Unidade'; G.damageDealt[n]=(G.damageDealt[n]||0)+dealt; } if(byPlayer&&G.stats) G.stats.maxHit=Math.max(G.stats.maxHit,dealt); spawnFloater(target,dealt,kind); target.hp-=dealt; if(target.isDragon&&target.hp<target.maxHp*0.3&&!target.threatened){ target.threatened=true; push('⚠ DRAGÃO AMEAÇADO! HP abaixo de 30%!'); } if(target.hp<=0) killUnit(target,byPlayer,attacker); return dealt; }
    function nearestEnemy(maxRange:number){ let target:any=null,best=maxRange; [...G.units,...G.minions].forEach((u:any)=>{ if(!u.alive||u.team===p.team) return; const d=dist(u,p); if(d<best){best=d;target=u;} }); if(G.dragon&&G.dragon.alive){ const d=dist(G.dragon,p); if(d<best){best=d;target=G.dragon;} } return target; }
    function attack(){ if(!G.running||!p.alive) return; const t=nearestEnemy(p.range+25); if(t){ const dx=t.x-p.x,dy=t.y-p.y,len=Math.hypot(dx,dy)||1; G.playerLunge={dx:dx/len*10,dy:dy/len*10,t:0}; browserPlaySound('attack'); damage(t,effAtk(p),true,p,'physical'); push('Ataque realizado.'); } else push('Nenhum inimigo ao alcance.'); }
    function useSkill(key:string){ if(!G.running||!p.alive||G.cooldowns[key]>0) return; if(key==='R'&&G.level<6){ push('Habilidade suprema desbloqueada no nível 6.'); return; } const costs:any={Q:45,W:60,E:50,R:100}; if(p.mp<costs[key]){ push('Energia insuficiente.'); return; } p.mp-=costs[key]; const cd:any={Q:4,W:9,E:8,R:65}; G.cooldowns[key]=cd[key]; const target=nearestEnemy(260); if(key==='Q'){ browserPlaySound('q'); if(target){ const dx=target.x-p.x,dy=target.y-p.y,len=Math.hypot(dx,dy)||1; G.playerLunge={dx:dx/len*10,dy:dy/len*10,t:0}; damage(target,effAtk(p)*2.2+35,true,p,'magic'); push('Q: dano em alvo único.'); } else push('Q: nenhum alvo próximo.'); } if(key==='W'){ browserPlaySound('w'); p.shield=p.maxHp*.22; p.hp=Math.min(p.maxHp,p.hp+p.maxHp*.08); push('W: proteção ativada — escudo 22% + cura 8%.'); } if(key==='E'){ browserPlaySound('e'); if(target){ const dx=p.x-target.x,dy=p.y-target.y,d=Math.hypot(dx,dy)||1; const lx=target.x-p.x,ly=target.y-p.y,ll=Math.hypot(lx,ly)||1; G.playerLunge={dx:lx/ll*10,dy:ly/ll*10,t:0}; p.x=Math.max(20,Math.min(980,p.x+dx/d*65)); p.y=Math.max(20,Math.min(580,p.y+dy/d*65)); damage(target,effAtk(p)*1.6,true,p,'physical'); push('E: dash + dano.'); } else { p.x=Math.max(20,Math.min(980,p.x+65)); push('E: dash para frente.'); } } if(key==='R'){ browserPlaySound('r'); G.shakeUntil=performance.now()+150; let hit=0; [...G.units,...G.minions].forEach((u:any)=>{ if(u.alive&&u.team!==p.team&&dist(u,p)<230){ damage(u,effAtk(p)*4+150,true,p,'crit'); hit++; } }); if(G.dragon&&G.dragon.alive&&dist(G.dragon,p)<230){ damage(G.dragon,effAtk(p)*4+150,true,p,'crit'); hit++; } push(`R: poder supremo liberado! ${hit} inimigos atingidos.`); } }
    function spawnWave(){ ['light','shadow'].forEach((team:string)=>{ const direction=team==='light'?1:-1; [150,300,450].forEach((y:number)=>{ for(let i=0;i<3;i++){ G.minions.push({team,x:team==='light'?140:860,y:y+(i-1)*12,hp:100,maxHp:100,atk:12,speed:38,direction,alive:true,attackCD:0}); } }); }); push('Nova onda de unidades surgiu nas três rotas.'); }
    function nearestFor(unit:any,range:number){ let target:any=null,best=range; [...G.units,...G.minions].forEach((v:any)=>{ if(v===unit||!v.alive||v.team===unit.team) return; const d=dist(v,unit); if(d<best){best=d;target=v;} }); if(G.dragon&&G.dragon.alive){ const d=dist(G.dragon,unit); if(d<best){best=d;target=G.dragon;} } return target; }
    function hitUnit(attacker:any,target:any){ damage(target,effAtk(attacker),false,attacker,'physical'); }
    function updateAI(dt:number){ G.units.forEach((u:any,idx:number)=>{ if(u.isPlayer) return; if(!u.alive){ if(u.respawn>0){ u.respawn-=dt; } else { u.alive=true; u.hp=u.maxHp; u.mp=u.maxMp; const base=u.team==='light'?{x:115,y:500}:{x:885,y:100}; u.x=base.x; u.y=base.y; } return; } u.attackCD-=dt; const basePos=u.team==='light'?{x:115,y:500}:{x:885,y:100}; const lowHp=u.hp<u.maxHp*0.3; if(lowHp){ const d=dist(u,basePos); if(d>30){ u.x+=(basePos.x-u.x)/d*effSpeed(u)*dt; u.y+=(basePos.y-u.y)/d*effSpeed(u)*dt; } else { u.hp=Math.min(u.maxHp,u.hp+u.maxHp*0.08*dt); } return; } const teamBots=G.units.filter((v:any)=>!v.isPlayer&&v.team===u.team); const botIndex=teamBots.indexOf(u); const advantage=G.scores[u.team]>(G.scores[u.team==='light'?'shadow':'light']); const goDragon=G.dragon&&G.dragon.alive&&advantage&&botIndex<2; let target:any=null; if(goDragon){ target=G.dragon; const d=dist(target,u); if(d>60){ u.x+=(target.x-u.x)/d*effSpeed(u)*dt; u.y+=(target.y-u.y)/d*effSpeed(u)*dt; } else if(u.attackCD<=0){ hitUnit(u,target); u.attackCD=1.3; } return; } target=nearestFor(u,220); if(target){ const d=dist(target,u); const reach=target.isDragon?60:u.range; if(d>reach){ u.x+=(target.x-u.x)/d*effSpeed(u)*dt; u.y+=(target.y-u.y)/d*effSpeed(u)*dt; } else if(u.attackCD<=0){ hitUnit(u,target); u.attackCD=1.3; } } else { const direction=u.team==='light'?1:-1; const laneY=u.hero.role==='Mago'?300:(u.hero.role==='Atirador'?450:150); u.x+=direction*effSpeed(u)*.25*dt; u.y+=(laneY-u.y)*.2*dt; u.x=Math.max(35,Math.min(965,u.x)); } }); }
    function updateMinions(dt:number){ G.minions.forEach((m:any)=>{ if(!m.alive) return; m.attackCD-=dt; let enemy:any=null,best=28; G.minions.forEach((v:any)=>{ if(v===m||!v.alive||v.team===m.team) return; const d=dist(v,m); if(d<best){best=d;enemy=v;} }); if(G.dragon&&G.dragon.alive){ const d=dist(G.dragon,m); if(d<28&&d<best){best=d;enemy=G.dragon;} } if(enemy){ if(m.attackCD<=0){ if(enemy.isDragon){ damage(enemy,m.atk,false,{...m,team:m.team,hero:null,isDragon:false},'physical'); } else { enemy.hp-=m.atk; if(enemy.hp<=0) enemy.alive=false; } m.attackCD=1.2; } } else { m.x+=m.direction*m.speed*dt; if(m.x<30||m.x>970){ const tgt=m.team==='light'?'shadow':'light'; G.cores[tgt]-=8; m.alive=false; } } }); G.minions=G.minions.filter((m:any)=>m.alive); }
    function updateTowers(){ G.towers.forEach((t:any)=>{ if(t.hp<=0) return; const target=G.units.find((u:any)=>u.alive&&u.team!==t.team&&dist(u,t)<115); if(target){ target.hp-=28*(1/60); if(target.hp<=0){ killUnit(target,false); } } }); }
    function checkVictory(){ if(G.cores.light<=0||G.cores.shadow<=0){ G.running=false; const won=G.cores[G.playerTeam]>0; browserPlaySound('core'); const teamUnits=G.units.filter((u:any)=>u.team===p.team); let mvpName=p.hero.name; let mvpDmg=G.damageDealt[p.hero.name]||0; teamUnits.forEach((u:any)=>{ const d=G.damageDealt[u.hero.name]||0; if(d>mvpDmg){ mvpDmg=d; mvpName=u.hero.name; } }); const isMvp=mvpName===p.hero.name; const result={won,hero:p.hero.name,icon:p.hero.icon,time:Math.floor(G.matchTime),level:G.level,heroKills:G.stats.heroKills,minionKills:G.stats.minionKills,goldEarned:Math.floor(G.gold-500+G.stats.goldSpent),goldSpent:G.stats.goldSpent,items:G.inventory.map((i:any)=>i.name),dragonKills:G.stats.dragonKills,maxHit:G.stats.maxHit,deaths:G.stats.deaths,mvpName,mvpDmg:Math.round(mvpDmg),isMvp,myDamage:Math.round(G.damageDealt[p.hero.name]||0),dragonKillsTeam:G.dragonKills[p.team]||0}; setBrowserResult(result); saveBrowserHistory({...result,hero:p.hero.name,icon:p.hero.icon,result:won?'VICTORY':'DEFEAT',kills:result.heroKills+result.minionKills}); push(won?'O Núcleo inimigo foi destruído.':'Seu Núcleo foi destruído.'); } }
    function drawCore(team:string,x:number,y:number){ ctx.fillStyle=team==='light'?'#00d77b':'#d83b54'; ctx.beginPath(); ctx.arc(x,y,34,0,Math.PI*2); ctx.fill(); ctx.font='26px Arial'; ctx.textAlign='center'; ctx.fillStyle='#fff'; ctx.fillText('◆',x,y+9); ctx.fillStyle='#222'; ctx.fillRect(x-35,y+40,70,6); ctx.fillStyle=team==='light'?'#00ff88':'#ff5252'; ctx.fillRect(x-35,y+40,70*Math.max(0,G.cores[team]/1800),6); }
    function draw(){ ctx.save(); if(performance.now()<G.shakeUntil){ ctx.translate((Math.random()-0.5)*8,(Math.random()-0.5)*8); } ctx.clearRect(-10,-10,1020,620); ctx.fillStyle='#173b28'; ctx.fillRect(0,0,1000,600); [150,300,450].forEach(y=>{ ctx.fillStyle='#53644b'; ctx.fillRect(0,y-24,1000,48); ctx.strokeStyle='#a4b58b'; ctx.setLineDash([12,12]); ctx.beginPath(); ctx.moveTo(0,y); ctx.lineTo(1000,y); ctx.stroke(); ctx.setLineDash([]); }); ctx.fillStyle='#0b2419'; ctx.fillRect(300,205,400,180); for(let i=0;i<18;i++){ const x=320+(i%6)*65,y=220+Math.floor(i/6)*55; ctx.fillStyle='#235d36'; ctx.beginPath(); ctx.arc(x,y,16,0,Math.PI*2); ctx.fill(); } drawCore('light',75,510); drawCore('shadow',925,90); if(G.dragon&&G.dragon.alive){ const d=G.dragon; ctx.fillStyle='rgba(255,77,46,.25)'; ctx.beginPath(); ctx.arc(d.x,d.y,48,0,Math.PI*2); ctx.fill(); ctx.fillStyle='#ff4d2e'; ctx.beginPath(); ctx.arc(d.x,d.y,30,0,Math.PI*2); ctx.fill(); ctx.strokeStyle='#ffd34d'; ctx.lineWidth=3; ctx.stroke(); ctx.font='34px Arial'; ctx.textAlign='center'; ctx.fillStyle='#fff'; ctx.fillText('🐲',d.x,d.y+12); ctx.font='bold 11px Arial'; ctx.fillText('DRAGÃO INFERNAL',d.x,d.y-38); ctx.fillStyle='#222'; ctx.fillRect(d.x-36,d.y-52,72,8); ctx.fillStyle=d.hp<d.maxHp*0.3?(Math.floor(performance.now()/150)%2?'#fff':'#ff4d5e'):'#ff4d5e'; ctx.fillRect(d.x-36,d.y-52,72*Math.max(0,d.hp/d.maxHp),8); ctx.fillStyle='#fff'; ctx.font='bold 10px Arial'; ctx.fillText(`${Math.ceil(d.hp)}/${d.maxHp}`,d.x,d.y-56); } else if(G.dragon&&G.dragon.spawned){ ctx.font='bold 12px Arial'; ctx.textAlign='center'; ctx.fillStyle='#ffd34d'; ctx.fillText(`🐲 Dragão renasce em ${Math.max(0,Math.ceil(G.dragon.respawnAt-G.matchTime))}s`,500,290); } G.towers.forEach((t:any)=>{ if(t.hp<=0) return; ctx.fillStyle=t.team==='light'?'#00e68a':'#ff5353'; ctx.fillRect(t.x-12,t.y-18,24,36); ctx.fillStyle='#111'; ctx.fillRect(t.x-16,t.y-25,32,4); ctx.fillStyle='#7cffb6'; ctx.fillRect(t.x-16,t.y-25,32*t.hp/t.maxHp,4); }); G.minions.forEach((m:any)=>{ ctx.fillStyle=m.team==='light'?'#9affca':'#ff9c9c'; ctx.beginPath(); ctx.arc(m.x,m.y,7,0,Math.PI*2); ctx.fill(); }); G.units.forEach((u:any)=>{ if(!u.alive) return; const buffed=G.buffs&&G.buffs[u.team]&&G.buffs[u.team]>G.matchTime; const lx=u.isPlayer&&G.playerLunge?G.playerLunge.dx:0; const ly=u.isPlayer&&G.playerLunge?G.playerLunge.dy:0; if(buffed){ ctx.fillStyle='rgba(255,138,42,.35)'; ctx.beginPath(); ctx.arc(u.x+lx,u.y+ly,26,0,Math.PI*2); ctx.fill(); } ctx.fillStyle=u.team==='light'?'#00c978':'#ec4545'; ctx.beginPath(); ctx.arc(u.x+lx,u.y+ly,u.isPlayer?17:13,0,Math.PI*2); ctx.fill(); ctx.strokeStyle=u.isPlayer?'#fff':'#222'; ctx.lineWidth=2; ctx.stroke(); ctx.font='17px Arial'; ctx.textAlign='center'; ctx.fillStyle='#fff'; ctx.fillText(u.hero.icon,u.x+lx,u.y+ly+6); const flash=G.flashes.find((f:any)=>Math.hypot(f.x-u.x,f.y-u.y)<30&&f.t<0.15); ctx.fillStyle='#222'; ctx.fillRect(u.x-17,u.y-25,34,4); ctx.fillStyle=flash?'#ffffff':'#00ff88'; ctx.fillRect(u.x-17,u.y-25,34*Math.max(0,u.hp/u.maxHp),4); if(buffed){ ctx.font='bold 12px Arial'; ctx.fillText('🔥',u.x+lx,u.y+ly-32); } }); G.flashes.forEach((f:any)=>{ if(f.t<0.15){ ctx.strokeStyle=f.color; ctx.lineWidth=3; ctx.beginPath(); ctx.arc(f.x,f.y,22+f.t*40,0,Math.PI*2); ctx.stroke(); } }); G.floaters.forEach((f:any)=>{ ctx.font=`bold ${f.size}px Arial`; ctx.textAlign='center'; ctx.fillStyle=f.color; ctx.strokeStyle='rgba(0,0,0,.7)'; ctx.lineWidth=3; ctx.strokeText(f.txt,f.x,f.y-f.t*34); ctx.fillText(f.txt,f.x,f.y-f.t*34); }); ctx.font='12px Arial'; ctx.textAlign='left'; ctx.fillStyle='#fff'; ctx.fillText('COLMEIA DA CRIAÇÃO',15,20); ctx.textAlign='right'; ctx.fillText('COLMEIA DO ECO',985,20); ctx.restore(); }
    const browserClickHandler=(ev:MouseEvent)=>{ if(!G.running||!p.alive) return; const rect=canvas.getBoundingClientRect(); const x=(ev.clientX-rect.left)/rect.width*1000; const y=(ev.clientY-rect.top)/rect.height*600; G.moveTarget={x,y}; push('Movendo para o ponto clicado…'); };
    canvas.addEventListener('click',browserClickHandler);
    function loop(now:number){ if(!G.running) return; const dt=Math.min((now-last)/1000,.05); last=now; G.matchTime+=dt; G.waveTimer+=dt; G.spawnTimer+=dt; if(G.dragon&&!G.dragon.alive&&G.matchTime>=G.dragon.respawnAt){ G.dragon.alive=true; G.dragon.spawned=true; G.dragon.hp=G.dragon.maxHp; G.dragon.threatened=false; push('🐲 DRAGÃO NASCEU! No centro da selva — quem derrotar ganha FÚRIA DO DRAGÃO!'); } if(G.dragon&&G.dragon.alive){ G.dragon.attackCD-=dt; const near=[...G.units,...G.minions].filter((u:any)=>u.alive&&dist(u,G.dragon)<110); if(near.length&&G.dragon.attackCD<=0){ G.dragon.attackCD=1.2; const tgt=near[0]; if(tgt.hero||tgt.isPlayer){ damage(tgt,G.dragon.atk,false,G.dragon,'physical'); } else { tgt.hp-=G.dragon.atk; if(tgt.hp<=0) tgt.alive=false; } } } G.floaters=G.floaters.map((f:any)=>({...f,t:f.t+dt})).filter((f:any)=>f.t<0.9); G.flashes=G.flashes.map((f:any)=>({...f,t:f.t+dt})).filter((f:any)=>f.t<0.16); if(G.playerLunge){ G.playerLunge.t+=dt; if(G.playerLunge.t>0.12) G.playerLunge=null; } Object.keys(G.cooldowns).forEach((k:string)=>G.cooldowns[k]=Math.max(0,G.cooldowns[k]-dt)); p.mp=Math.min(p.maxMp,p.mp+8*dt); if(p.shield>0) p.shield=Math.max(0,p.shield-10*dt); if(!p.alive){ p.respawn-=dt; if(p.respawn<=0){ p.alive=true; p.hp=p.maxHp; p.mp=p.maxMp; const bp=p.team==='light'?{x:115,y:500}:{x:885,y:100}; p.x=bp.x; p.y=bp.y; push('Seu Guardião retornou à batalha.'); } }
      const keys=browserKeysRef.current; const step=effSpeed(p)*dt; const mv=(dx:number,dy:number)=>{ if(!p.alive) return; G.moveTarget=null; const len=Math.hypot(dx,dy)||1; p.x=Math.max(25,Math.min(975,p.x+dx/len*step)); p.y=Math.max(25,Math.min(575,p.y+dy/len*step)); };
      if(keys.arrowup||keys.w) mv(0,-1); if(keys.arrowdown||keys.s) mv(0,1); if(keys.arrowleft||keys.a) mv(-1,0); if(keys.arrowright||keys.d) mv(1,0);
      if(G.moveTarget&&p.alive){ const d=dist(p,G.moveTarget); if(d>12){ p.x+=(G.moveTarget.x-p.x)/d*step; p.y+=(G.moveTarget.y-p.y)/d*step; p.x=Math.max(25,Math.min(975,p.x)); p.y=Math.max(25,Math.min(575,p.y)); } else G.moveTarget=null; }
      if(G.skillQueue){ const k=G.skillQueue; G.skillQueue=null; useSkill(k); } if(G.attackQueued){ G.attackQueued=false; attack(); }
      updateAI(dt); updateMinions(dt); updateTowers(); if(G.waveTimer>=30){ G.waveTimer=0; spawnWave(); } if(G.spawnTimer>=1){ G.spawnTimer=0; G.gold+=1; if(G.stats) G.stats.goldEarned+=1; }
      hudTimer+=dt; if(hudTimer>=0.2){ hudTimer=0; browserSyncHud(); } draw(); checkVictory(); if(G.running) raf=requestAnimationFrame(loop); }
    raf=requestAnimationFrame(loop);
    return ()=>{ G.running=false; cancelAnimationFrame(raf); canvas.removeEventListener('click',browserClickHandler); };
  },[screen,browserPhase]);

  function onCanvasClick(e:React.MouseEvent<HTMLCanvasElement>){
    const rect=e.currentTarget.getBoundingClientRect(); const x=(e.clientX-rect.left)/rect.width*900; const y=(e.clientY-rect.top)/rect.height*900; clickRef.current={x,y};
  }
  function castFromHud(i:number){ skillQueueRef.current=i; }
  function buyItem(item:any){
    const G=gameRef.current; if(!G) return; const p=G.heroes.find((h:any)=>h.isPlayer); if(!p||p.gold<item.price) return;
    p.gold-=item.price; p.bonusAtk+=item.atk; p.bonusDef+=item.def; p.bonusSpd+=item.spd; p.bonusHp+=item.hp; p.maxHp+=item.hp; p.hp+=item.hp; p.items.push(item.name); setShopOpen(false);
  }
  function surrender(){
    if(!hud||hud.time<600) return; if(hud.blueKills+20<=hud.redKills){ const G=gameRef.current; if(G){ G.ended=true; } }
    // simplified: if eligible, end as defeat via direct call - reuse end by setting nexus
    const G=gameRef.current; if(G&&hud.time>=600&&hud.redKills-hud.blueKills>=20){ const nex=G.towers.find((t:any)=>t.isNexus&&t.team==='blue'); nex.hp=0; }
  }

  const nav=[{id:'qualidade',label:'QUALIDADE GRÁFICA',icon:Eye},{id:'configuracoes',label:'CONFIGURAÇÕES • QUALIDADE / VR',icon:Eye},{id:'rtx',label:'PLACA DE VÍDEO RTX',icon:Zap},{id:'gamebridge',label:'GAME BRIDGE - ARQUITETURA',icon:Crown},{id:'browser',label:'VERSÃO NAVEGADOR HTML COMPLETO',icon:Play},{id:'complemento',label:'COMPLEMENTO PRO SELADO',icon:Crown},{id:'cenario3d',label:'CENÁRIO 3D',icon:Eye},{id:'moba',label:'MOBA REAL',icon:Target},{id:'engines',label:'MOTORES / PLUGINS',icon:Eye},{id:'clas',label:'CLÃS / RPG',icon:Users},{id:'registro',label:'REGISTRO OFICIAL SELADO',icon:Crown},{id:'home',label:'HOME',icon:Home},{id:'gameplay',label:'GAMEPLAY CORE 001',icon:Target},{id:'guardioes',label:'GUARDIÕES',icon:Users},{id:'itens',label:'ITENS',icon:ShoppingBag},{id:'hud',label:'HUD',icon:Eye},{id:'heroes',label:'HERÓIS',icon:Users},{id:'elenco2',label:'ELENCO 2',icon:Sparkles},{id:'selecao',label:'SELEÇÃO',icon:Users},{id:'chefao',label:'CHEFÕES',icon:Flame},{id:'motores',label:'MOTORES',icon:Eye},{id:'lore',label:'LORE',icon:BookOpen},{id:'mobile',label:'HUD MOBILE',icon:Play},{id:'rules',label:'REGRAS',icon:BookOpen},{id:'formula',label:'FÓRMULA MOBA',icon:Target},{id:'gdd',label:'GDD / FÓRMULA',icon:BookOpen},{id:'shop',label:'LOJA / RANK',icon:ShoppingBag}];
  return (
    <div data-safe-area-inset-root data-graphics={graphicsPreset} data-device={deviceMode} style={{boxSizing:'border-box',paddingTop:'var(--safe-area-inset-top)',minHeight:'100vh',background:'var(--bg)',maxWidth:deviceMode==='mobile'?430:undefined,margin:deviceMode==='mobile'?'0 auto':undefined}} className={`overflow-x-clip ${!graphicsAnimations?'gfx-no-anim':''} ${!graphicsShadows?'gfx-no-shadow':''} ${!graphicsGlow?'gfx-no-glow':''} ${deviceMode==='mobile'?'gfx-device-mobile':''}`}>
      <header data-safe-area-sticky-top style={{top:'var(--safe-area-inset-top)'}} className="sticky z-30 border-b border-[#26395a] bg-[#070b12]/95 backdrop-blur">
        <div className="bg-[#ffd34d] text-black text-center text-[11px] sm:text-xs font-black tracking-wide py-1.5 px-2">GAMEPLAY CORE 001 · REGISTRO OFICIAL SELADO · v1.0 · 29/11/2026 · Unity URP · Adotado como referência</div>
        <div className="max-w-7xl mx-auto px-3 sm:px-5 py-3 flex flex-wrap items-center gap-3 justify-between">
          <button onClick={()=>setScreen('home')} className="flex items-center gap-3 text-left">
            <div className="w-10 h-10 rounded-xl bg-[#2fe07a] text-black font-display font-black grid place-items-center text-xl">C</div>
            <div><div className="font-display font-black text-lg sm:text-2xl leading-none tracking-wide">CRYPY<span className="text-[#2fe07a]">-LEGENDS</span></div><div className="text-[11px] tracking-[.25em] text-[#9fb0cc]">CAMPEONATO DA COLMEIA • TEMPORADA 1</div></div>
          </button>
          <nav className="flex flex-wrap gap-1.5">
            {nav.map(n=><button key={n.id} onClick={()=>setScreen(n.id as Screen)} className={`px-3 py-2 rounded-full text-xs sm:text-sm font-bold ${screen===n.id?'bg-[#ffd34d] text-black':'bg-[#16233a] text-white'}`}>{n.label}</button>)}
          </nav>
        </div>
        <div className="bg-[#ffd34d] text-black text-center text-[11px] sm:text-xs font-bold py-1 px-2">Jogo original inspirado no gênero MOBA, feito para navegador — não é o jogo oficial de Mobile Legends, LoL, Heroes of the Storm ou outros. Partida = você + bots, não multiplayer online real.</div>
        <div className="bg-[#0e1626] border-t border-[#26395a] px-3 sm:px-5 py-2 flex flex-wrap items-center gap-2 justify-between">
          <div className="flex flex-wrap items-center gap-1.5"><span className="text-[11px] font-black tracking-widest text-[#9fb0cc]">TELA:</span>{(['auto','mobile','desktop'] as DeviceMode[]).map(m=><button key={m} onClick={()=>applyDeviceMode(m)} className={`px-3 py-1.5 rounded-full text-xs font-bold ${deviceMode===m?'bg-[#2fe07a] text-black':'bg-[#16233a] text-white'}`}>{m==='auto'?'🔄 Automático':m==='mobile'?'📱 Mobile': '🖥️ Desktop'}</button>)}</div>
          <div className="flex flex-wrap items-center gap-1.5"><span className="text-[11px] font-black tracking-widest text-[#9fb0cc]">QUALIDADE:</span>{(['baixa','media','alta','ultra'] as GraphicsPresetId[]).map(p=><button key={p} onClick={()=>applyGraphicsPreset(p)} disabled={graphicsSaving} className={`px-3 py-1.5 rounded-full text-xs font-bold disabled:opacity-50 ${graphicsPreset===p?'bg-[#ffd34d] text-black':'bg-[#16233a] text-white'}`}>{GRAPHICS_PRESETS[p].label} • {GRAPHICS_PRESETS[p].fps} FPS</button>)}<button onClick={()=>setScreen('qualidade')} className="px-3 py-1.5 rounded-full text-xs font-black bg-[#16233a] border border-[#2d4a78]">⚙ Ajuste fino →</button></div>
          <span className="text-[11px] text-[#9fb0cc] font-bold">{graphicsMsg||`QUALIDADE ATUAL: ${q2.label} • ${q2.fps} FPS • Plataforma: ${effectivePlatform} • VR: ${vrMode==='vr'?'VR LADO A LADO':vrMode==='va'?'VA/AR':'ESPELHO'} • Canvas: ${q2.canvasW}×${q2.canvasH} • IPD ${ipd}mm`}</span>
        </div>
      </header>

      {screen==='home' && (
        <main className="max-w-7xl mx-auto px-3 sm:px-5 py-5">
          <section className="relative overflow-hidden rounded-[28px] border border-[#26395a] bg-gradient-to-br from-[#0e2a1e] via-[#0e1626] to-[#2a0e2e] p-5 sm:p-10">
            <div className="grid lg:grid-cols-[1.2fr_.8fr] gap-6 items-center">
              <div>
                <div className="flex flex-wrap gap-2 mb-4"><span className="chip bg-black/30">TEMPORADA 1</span><span className="chip bg-black/30">RANKED</span><span className="chip bg-black/30">5v5</span><span className="chip bg-black/30">3 ROTAS</span></div>
                <h1 className="font-display font-black leading-[.92] text-[clamp(2.6rem,8vw,5.2rem)]">CRYPY<br/><span className="text-[#2fe07a]">LEGENDS</span></h1>
                <p className="mt-4 text-lg sm:text-xl text-[#cbd8ee] max-w-xl [overflow-wrap:anywhere]">A fusão: partida rápida e 4 skills como em Mobile Legends + 3 rotas, selva, torres, Nexus, farm, ouro e itens como em LoL. Você comanda a Colmeia.</p>
                <div className="mt-6 flex flex-wrap gap-2">
                  <button onClick={startMatch} className="btn-gold px-6 py-3.5 rounded-2xl flex items-center gap-2 text-base"><Play size={19}/> JOGAR AGORA</button>
                  <button onClick={()=>setScreen('clas')} className="btn-gold px-5 py-3.5 rounded-2xl font-bold">◆ CLÃS / RPG — {activeClan.name}</button>
                  <button onClick={()=>setScreen('gameplay')} className="btn-gold px-5 py-3.5 rounded-2xl font-bold">⚔ GAMEPLAY CORE 001</button>
                  <button onClick={()=>setScreen('guardioes')} className="btn-ghost px-5 py-3.5 rounded-2xl font-bold">🦸 10 GUARDIÕES</button>
                  <button onClick={()=>setScreen('itens')} className="btn-ghost px-5 py-3.5 rounded-2xl font-bold">🛒 ITENS • LOJA DA COLMEIA</button>
                  <button onClick={()=>setScreen('hud')} className="btn-ghost px-5 py-3.5 rounded-2xl font-bold">🖥 HUD • MODOS</button>
                  <button onClick={()=>setScreen('elenco2')} className="btn-ghost px-5 py-3.5 rounded-2xl font-bold">✦ ELENCO 2</button>
                  <button onClick={()=>setScreen('chefao')} className="btn-ghost px-5 py-3.5 rounded-2xl font-bold">🐉 TERCEIRA LEVA • CHEFÕES</button>
                  <button onClick={()=>setScreen('motores')} className="btn-ghost px-5 py-3.5 rounded-2xl font-bold">⚙ MOTORES GRÁFICOS</button>
                  <button onClick={()=>setScreen('lore')} className="btn-ghost px-5 py-3.5 rounded-2xl font-bold">🏰 LORE • CASTELO</button>
                  <button onClick={()=>setScreen('selecao')} className="btn-ghost px-5 py-3.5 rounded-2xl font-bold">SELEÇÃO • VALLA</button>
                  <button onClick={()=>setScreen('mobile')} className="btn-ghost px-5 py-3.5 rounded-2xl font-bold">HUD MOBILE</button>
                  <button onClick={()=>setScreen('heroes')} className="btn-ghost px-5 py-3.5 rounded-2xl font-bold">HERÓIS</button>
                  <button onClick={()=>setScreen('rules')} className="btn-ghost px-5 py-3.5 rounded-2xl font-bold">REGRAS</button>
                  <button onClick={()=>setScreen('shop')} className="btn-ghost px-5 py-3.5 rounded-2xl font-bold">RANK • LOJA</button>
                  <button onClick={()=>setScreen('browser')} className="btn-gold px-5 py-3.5 rounded-2xl font-bold">💎 VERSÃO NAVEGADOR HTML COMPLETO</button>
                </div>
                <div className="mt-4 flex flex-wrap items-center gap-2"><span className="text-xs font-bold tracking-widest text-[#9fb0cc]">MAPA DA PARTIDA:</span>{GAME_MAPS.map(m=><button key={m.id} onClick={()=>setSelectedMap(m.id)} className={`px-3 py-1.5 rounded-full text-xs font-bold ${selectedMap===m.id?'bg-[#2fe07a] text-black':'bg-[#16233a]'}`}>{m.id}</button>)}</div>
                {fireBuff && <div className="mt-3 bg-[#ff4d2e]/20 border border-[#ff4d2e] px-3 py-2 rounded-xl font-bold text-sm">🔥 BUFF DO GUARDIÃO DE FOGO: +25% dano — {fireBuffLeft}s restantes</div>}
                {dragonBuff && <div className="mt-3 bg-[#ffd34d]/20 border border-[#ffd34d] px-3 py-2 rounded-xl font-bold text-sm">🐉 BUFF DO DRAGÃO AETHER: +30% dano + regen — {dragonBuffLeft}s restantes</div>}
                <div className="mt-5 flex flex-wrap gap-4 text-sm"><span className="flex gap-2 items-center"><Trophy size={16} className="text-[#ffd34d]"/> Seu rank: <b>{tier.name}</b> • {points} pts</span><span>Vitórias salvas: <b>{wins}</b></span><span>Moedas: <b>{coins}</b></span></div>
                {loadMsg && <p className="text-sm text-[#ffb84d] mt-2">{loadMsg}</p>}
              </div>
              <div className="grid grid-cols-3 gap-2">
                {HEROES.slice(0,6).map(h=><div key={h.id} className="rounded-2xl overflow-hidden border border-white/10"><img src={h.img} alt={h.name} className="w-full h-32 sm:h-44 hero-img"/><div className="bg-black/70 text-center text-[11px] font-bold py-1">{h.name}</div></div>)}
              </div>
            </div>
          </section>

          <section className="mt-6">
            <div className="flex flex-wrap items-end justify-between gap-3"><div><span className="chip bg-[#123a22] text-[#2fe07a]">NOVOS PLAYERS • TEMPORADA 1</span><h2 className="font-display font-black text-2xl sm:text-3xl mt-2">NOVOS PLAYERS CHEGARAM À COLMEIA</h2><p className="text-[#9fb0cc]">9 heróis novos, todos jogáveis. Clique em um para ver o detalhe e entrar com ele.</p></div><button onClick={()=>setScreen('heroes')} className="btn-ghost px-4 py-2.5 rounded-xl font-bold">Ver todos os {HEROES.length} heróis →</button></div>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3 mt-4">{NEW_HEROES.map(h=><button key={h.id} onClick={()=>{setDetail(h); setScreen('heroes');}} className="card overflow-hidden text-left"><img src={h.img} alt={h.name} className="w-full h-48 hero-img"/><div className="p-3"><div className="flex justify-between gap-2"><b className="font-display">{h.name}</b><span className="chip" style={{color:h.color}}>{h.rarity}</span></div><div className="text-sm text-[#9fb0cc]">{h.title} • {h.role}</div><div className="text-xs mt-2">HP {h.hp} • ATK {h.atk} • DEF {h.def} • SPD {h.spd}</div><div className="text-xs mt-1 text-[#ffd34d] font-bold">ULTIMATE: {h.skills[3].name} • CD {h.skills[3].cd}s</div></div></button>)}</div>
          </section>

          <section className="mt-6 grid lg:grid-cols-[1fr_.7fr] gap-5">
            <div className="card p-4 sm:p-5">
              <div className="flex items-center justify-between"><h2 className="font-display font-black text-xl flex gap-2 items-center"><Crown className="text-[#ffd34d]"/> PLACAR DO CAMPEONATO</h2><span className="chip live-dot bg-[#123a22] text-[#2fe07a]">AO VIVO • RODADA 13</span></div>
              <div className="mt-4 overflow-x-auto"><table className="w-full text-left min-w-[520px]"><thead><tr className="text-[#9fb0cc] text-xs tracking-widest"><th className="py-2">#</th><th>TIME</th><th>V</th><th>D</th><th>PONTOS</th><th>FORMA</th></tr></thead><tbody>{TEAMS.map((t,i)=><tr key={t.name} className="border-t border-[#1e304f]"><td className="py-3 font-black">{i+1}</td><td className="font-bold">{t.name}</td><td>{t.w}</td><td>{t.d}</td><td className="font-black text-[#ffd34d]">{t.pts}</td><td><span className="text-[#2fe07a] font-bold">● ● ○ ● ●</span></td></tr>)}</tbody></table></div>
              <p className="text-sm text-[#9fb0cc] mt-3">Times fictícios da Colmeia. O placar é a moldura do campeonato; seu progresso real está no seu rank e no histórico de partidas salvas.</p>
            </div>
            <div className="space-y-4">
              <div className="card p-5"><h3 className="font-display font-black">COMO VENCER</h3><p className="text-[#cbd8ee] mt-2">Destrua o Nexus inimigo. Proteja o seu. Farme, suba de nível, compre itens e lute com o time na hora certa.</p><button onClick={()=>setScreen('rules')} className="mt-3 text-[#ffd34d] font-bold flex gap-1 items-center">Ver todas as regras <ChevronRight size={16}/></button></div>
              <div className="card p-5"><h3 className="font-display font-black flex gap-2 items-center"><Sparkles className="text-[#2fe07a]"/> HERÓI EM DESTAQUE</h3><div className="flex gap-3 mt-3"><img src={selected.img} alt={selected.name} className="w-20 h-20 rounded-xl hero-img"/><div><div className="font-black text-lg">{selected.name} • {selected.title}</div><div className="text-sm text-[#9fb0cc]">{selected.role} • {selected.rarity}</div><div className="text-sm mt-1">ATK {selected.atk} • DEF {selected.def} • SPD {selected.spd} • HP {selected.hp}</div></div></div><button onClick={()=>setScreen('heroes')} className="mt-3 btn-ghost px-4 py-2 rounded-xl font-bold text-sm">Trocar herói</button></div>
              <div className="card p-5"><h3 className="font-display font-black">SEU HISTÓRICO</h3>{matches.length===0?<p className="text-[#9fb0cc] mt-2">Nenhuma partida salva ainda. Jogue a primeira e ela aparece aqui.</p>:<ul className="mt-2 space-y-2">{matches.slice(0,4).map(m=><li key={m.id} className="flex justify-between bg-[#0a1322] px-3 py-2 rounded-xl text-sm"><span><b className={m.value.result==='VICTORY'?'text-[#2fe07a]':'text-[#ff4d5e]'}>{m.value.result}</b> • {m.value.hero}</span><span>{m.value.kills}/{m.value.deaths}/{m.value.assists} • {m.value.gold} ouro</span></li>)}</ul>}</div>
            </div>
          </section>
        </main>
      )}

      {screen==='configuracoes' && (
        <main className="max-w-7xl mx-auto px-3 sm:px-5 py-5">
          <section className="rounded-[28px] border-2 border-[#38e1ff] bg-gradient-to-br from-[#0e2a1e] via-[#0e1626] to-[#0e1e3a] p-5 sm:p-8">
            <div className="flex flex-wrap gap-2"><span className="chip bg-[#38e1ff] text-black border-[#38e1ff]">CONFIGURAÇÕES</span><span className="chip bg-black/40 text-[#2fe07a]">QUALIDADE / VR / VA UNIVERSAL</span><span className="chip bg-black/40">VERSÃO DE REFERÊNCIA PRESERVADA</span></div>
            <h1 className="font-display font-black text-3xl sm:text-5xl mt-4 leading-none">CONFIGURAÇÕES<br/><span className="text-[#38e1ff]">QUALIDADE + VR/VA</span></h1>
            <p className="mt-3 text-[#cbd8ee] max-w-3xl">Mobile + Desktop com qualidade real, e óculos VR/VA modelo universal. Nada da versão anterior foi removido — esta aba soma os controles pendentes.</p>
            <div className="mt-4 bg-[#0a1322] border border-[#26395a] rounded-2xl px-4 py-3 flex flex-wrap gap-x-4 gap-y-1 text-sm font-bold"><span>Qualidade atual: <b className="text-[#ffd34d]">{q2.label} • {q2.fps} FPS</b></span><span>Plataforma: <b className="text-[#2fe07a]">{effectivePlatform} {deviceMode==='auto'?'(automático)':''}</b></span><span>VR: <b>{vrMode==='vr'?'VR LADO A LADO':vrMode==='va'?'VA / AR SIMULADO':'MODO ESPELHO'}</b></span><span>Canvas: {q2.canvasW}×{q2.canvasH}</span><span>IPD: {ipd}mm</span><span>Altura: {vrHeight}cm</span></div>
            {configMsg && <p className="mt-3 text-sm font-bold text-[#2fe07a]">{configMsg}</p>}
            {fpsResult && <p className="mt-2 text-sm font-bold text-white">{fpsResult}</p>}
            <div className="mt-4 flex flex-wrap gap-2"><button onClick={autoQuality} className="btn-gold px-5 py-3 rounded-2xl font-black text-sm">✦ AUTO QUALIDADE</button><button onClick={testFps} disabled={fpsTesting} className="btn-ghost px-5 py-3 rounded-2xl font-bold text-sm disabled:opacity-50">{fpsTesting?'TESTANDO 3s…':'▶ TESTAR FPS 3s'}</button><button onClick={()=>setScreen('browser')} className="btn-ghost px-5 py-3 rounded-2xl font-bold text-sm">▶ JOGAR COM ESTA CONFIGURAÇÃO</button></div>
          </section>

          <section className="mt-6">
            <h2 className="font-display font-black text-2xl">1 · PLATAFORMA</h2>
            <p className="text-sm text-[#9fb0cc] mt-1">Automático detecta largura ({winWidth}px) e toque ({typeof window!=='undefined'&&('ontouchstart' in window)?'toque detectado':'sem toque nesta tela'}). Desktop: HUD 3 colunas, mapa grande, teclado WASD. Mobile: HUD empilhado, mapa adaptado, controles touch grandes.</p>
            <div className="grid sm:grid-cols-3 gap-3 mt-3">
              {([{id:'auto',t:'🔄 AUTOMÁTICO',d:'Segue largura e toque. Celular vira Mobile, PC vira Desktop.'},{id:'desktop',t:'🖥️ DESKTOP',d:'HUD 3 colunas • mapa grande • WASD / setas • Espaço • QWER • clique mover • Shift correr • Tab placar.'},{id:'mobile',t:'📱 MOBILE',d:'HUD empilhado • mapa adaptado • pad grande • ATACAR grande • QWER grandes • MIRA • AUTO-ATAQUE.'}] as const).map(o=>(
                <button key={o.id} onClick={()=>applyDeviceMode(o.id as any)} className={`card p-5 text-left ${deviceMode===o.id?'ring-2 ring-[#2fe07a]':''}`}><div className="font-display font-black">{o.t}</div><p className="text-sm text-[#9fb0cc] mt-2">{o.d}</p><div className="text-xs font-black mt-3 text-[#2fe07a]">{deviceMode===o.id?'✓ EM USO':'Clique para usar'}</div></button>
              ))}
            </div>
          </section>

          <section className="mt-8">
            <h2 className="font-display font-black text-2xl">2 · QUALIDADE GRÁFICA — 4 PRESETS</h2>
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3 mt-3">
              {(Object.keys(QUALITY2_PRESETS) as Quality2Id[]).map(id=>{ const p=QUALITY2_PRESETS[id]; return (
                <article key={id} className={`card p-5 ${quality2===id?'ring-2 ring-[#ffd34d]':''}`}><div className="flex justify-between"><span className="font-display font-black text-xl">{p.label}</span><span className="chip">{p.fps} FPS</span></div><p className="text-sm text-[#9fb0cc] mt-1">{p.desc}</p><ul className="text-sm mt-3 space-y-1"><li>Sombra: {p.shadows}</li><li>Partículas: {p.particles}</li><li>Flash: {p.flash?'ligado':'desligado'}</li><li>Tremor: {p.tremor?'ligado':'desligado'}</li><li>Árvores da selva: {p.trees}</li><li>Canvas: {p.canvasW}×{p.canvasH}</li></ul><p className="text-sm mt-2">{p.detail}</p><button onClick={()=>applyQuality2(id)} className="btn-gold w-full mt-3 py-2.5 rounded-xl font-black text-sm">APLICAR {p.label}</button><div className="text-xs font-black mt-2 text-[#ffd34d]">{quality2===id?'✓ PRESET ATIVO':''}</div></article>
              ); })}
            </div>
          </section>

          <section className="mt-8">
            <h2 className="font-display font-black text-2xl">3 · PRÉVIA AO VIVO — A QUALIDADE MUDA DE VERDADE</h2>
            <p className="text-sm text-[#9fb0cc] mt-1">A prévia usa o preset ativo: troque de BATATA para ULTRA e veja árvores, sombras, partículas e tamanho do canvas mudarem. No modo VR, a arena aparece em 2 olhos. No modo VA, a arena fica semi-transparente com HUD flutuante.</p>
            <div className="card p-4 mt-3">
              {vrMode==='vr' ? (
                <div className="grid grid-cols-2 gap-2"><div><div className="text-center text-xs font-black mb-1">👁 OLHO ESQUERDO • IPD {ipd}mm</div><canvas ref={previewCanvasRef} width={q2.canvasW} height={q2.canvasH} className="w-full rounded-xl border border-[#26395a]" /></div><div><div className="text-center text-xs font-black mb-1">👁 OLHO DIREITO • IPD {ipd}mm</div><canvas ref={previewCanvasRef2} width={q2.canvasW} height={q2.canvasH} className="w-full rounded-xl border border-[#26395a]" /></div></div>
              ) : vrMode==='va' ? (
                <div className="relative"><canvas ref={previewCanvasRef} width={q2.canvasW} height={q2.canvasH} className="w-full rounded-xl border border-[#26395a] opacity-60" /><div className="absolute inset-0 pointer-events-none flex flex-col justify-between p-3"><div className="flex justify-between"><span className="bg-black/70 px-2 py-1 rounded-lg text-xs font-black">VA / AR • HUD FLUTUANTE</span><span className="bg-black/70 px-2 py-1 rounded-lg text-xs font-black">ALTURA {vrHeight}cm</span></div><div className="flex justify-between items-end"><span className="bg-[#2fe07a] text-black px-3 py-2 rounded-xl font-black text-sm">HP 1000</span><span className="bg-[#ffd34d] text-black px-3 py-2 rounded-xl font-black text-sm">Q W E R</span></div></div></div>
              ) : (
                <canvas ref={previewCanvasRef} width={q2.canvasW} height={q2.canvasH} className="w-full rounded-xl border border-[#26395a]" />
              )}
              {glassesTest && <div className="mt-3 rounded-xl border-2 border-dashed border-[#38e1ff] p-4 text-center bg-[#0a1322]"><div className="font-black">GRADE DE CALIBRAGEM — 5s</div><div className="grid grid-cols-5 gap-1 mt-2">{Array.from({length:25}).map((_,i)=><div key={i} className="h-6 border border-[#38e1ff]/50 grid place-items-center text-[10px]">{i===12?'⊕':'·'}</div>)}</div><p className="text-xs text-[#9fb0cc] mt-2">Alinhe o centro ⊕ com os dois olhos. IPD {ipd}mm • Altura {vrHeight}cm • Giroscópio {gyroOn?'ligado':'desligado'} • Inclinação β {gyroTilt.beta}° γ {gyroTilt.gamma}°</p></div>}
              <p className="text-center text-xs text-[#9fb0cc] mt-2">Tremor: {q2.tremor?'ligado':'desligado'} • Flash: {q2.flash?'ligado':'desligado'} • Giroscópio: β {gyroTilt.beta}° / γ {gyroTilt.gamma}°</p>
            </div>
          </section>

          <section className="mt-8 grid lg:grid-cols-2 gap-4">
            <div className="card p-5">
              <h2 className="font-display font-black text-xl">4 · CONTROLES MOBILE</h2>
              <div className="mt-3 flex items-end justify-between gap-3"><div className="grid grid-cols-3 gap-1"><span className="text-center text-xs">↖</span><button onClick={()=>setConfigMsg('Pad: cima — na partida, o pad move o herói.')} className="bg-[#16233a] rounded-lg font-black" style={{width:btnPx,height:btnPx}}>↑</button><span className="text-center text-xs">↗</span><button onClick={()=>setConfigMsg('Pad: esquerda')} className="bg-[#16233a] rounded-lg font-black" style={{width:btnPx,height:btnPx}}>←</button><button onClick={()=>setConfigMsg('Pad: centro')} className="bg-[#16233a] rounded-lg font-black" style={{width:btnPx,height:btnPx}}>●</button><button onClick={()=>setConfigMsg('Pad: direita')} className="bg-[#16233a] rounded-lg font-black" style={{width:btnPx,height:btnPx}}>→</button><span/><button onClick={()=>setConfigMsg('Pad: baixo')} className="bg-[#16233a] rounded-lg font-black" style={{width:btnPx,height:btnPx}}>↓</button><span/></div><div className="flex flex-col items-center gap-2"><button onClick={()=>setConfigMsg('MIRA: aponta a habilidade para o alvo.')} className="btn-ghost px-3 py-2 rounded-xl font-bold text-sm">🎯 MIRA</button><button onClick={()=>setConfigMsg('ATACAR — toque grande para atacar.')} className="btn-gold rounded-full font-black" style={{width:btnPx+18,height:btnPx+18}}>ATACAR</button></div><div className="grid grid-cols-2 gap-2">{['Q','W','E','R'].map(k=><button key={k} onClick={()=>setConfigMsg(`Habilidade ${k} — toque grande no mobile.`)} className="btn-ghost rounded-xl font-black" style={{width:btnPx,height:btnPx}}>{k}</button>)}</div></div>
              <div className="mt-4 flex flex-wrap gap-2 items-center"><span className="text-sm font-bold">AUTO-ATAQUE:</span><button onClick={async()=>{ const v=!autoAttack; setAutoAttack(v); setConfigMsg(v?'AUTO-ATAQUE LIGADO — o herói ataca sozinho ao alcance.':'AUTO-ATAQUE DESLIGADO.'); await saveConfigVR({quality:quality2,platform:deviceMode,vrMode,ipd,vrHeight,autoAttack:v,buttonSize,rtxQuality,updatedAt:new Date().toISOString()}); }} className={`px-4 py-2 rounded-full font-black text-sm ${autoAttack?'bg-[#2fe07a] text-black':'bg-[#16233a]'}`}>{autoAttack?'LIGADO':'DESLIGADO'}</button><span className="text-sm font-bold">TAMANHO DOS BOTÕES:</span>{(['P','M','G'] as const).map(s=><button key={s} onClick={()=>setButtonSize(s)} className={`px-3 py-2 rounded-lg font-black text-sm ${buttonSize===s?'bg-[#ffd34d] text-black':'bg-[#16233a]'}`}>{s} • {s==='P'?44:s==='M'?60:76}px</button>)}</div>
            </div>
            <div className="card p-5">
              <h2 className="font-display font-black text-xl">DESKTOP — TECLADO</h2>
              <ul className="text-sm mt-3 space-y-2"><li><b>WASD / setas</b> — mover</li><li><b>Espaço</b> — atacar</li><li><b>Q / F / E / R</b> — habilidades (F = W da partida)</li><li><b>Clique</b> — mover até o ponto</li><li><b>Shift</b> — correr</li><li><b>Tab</b> — placar</li><li><b>B</b> — Recall • <b>P</b> — loja • <b>3</b> — alternar 3D</li></ul>
              <p className="text-xs text-[#9fb0cc] mt-3">No Desktop o HUD usa 3 colunas e o mapa fica grande. No Mobile o HUD empilha e os botões ficam grandes.</p>
            </div>
          </section>

          <section className="mt-8">
            <h2 className="font-display font-black text-2xl">5 · ÓCULOS VR/VA — MODELO UNIVERSAL</h2>
            <div className="grid sm:grid-cols-3 gap-3 mt-3">
              {([{id:'espelho',t:'🪞 MODO ESPELHO',d:'Tela normal. Igual ao jogo sem óculos.'},{id:'vr',t:'🥽 MODO VR LADO A LADO',d:'Divide a arena em 2 olhos — esquerda / direita — para celular em óculos cardboard / universal.'},{id:'va',t:'👓 MODO VA / AR SIMULADO',d:'Arena semi-transparente + HUD flutuante, como óculos AR.'}] as const).map(o=>(
                <article key={o.id} className={`card p-5 ${vrMode===o.id?'ring-2 ring-[#38e1ff]':''}`}><div className="font-display font-black">{o.t}</div><p className="text-sm text-[#9fb0cc] mt-2">{o.d}</p><button onClick={()=>setVrModeSaved(o.id as any)} className="btn-gold w-full mt-3 py-2.5 rounded-xl font-black text-sm">{vrMode===o.id?'✓ ATIVO':'ATIVAR'}</button></article>
              ))}
            </div>
            <div className="card p-5 mt-3 grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div><div className="font-black">ATIVAR VR LADO A LADO</div><p className="text-xs text-[#9fb0cc] mt-1">Divide a arena em 2 olhos.</p><button onClick={()=>setVrModeSaved('vr')} className="btn-gold w-full mt-2 py-2.5 rounded-xl font-black text-sm">ATIVAR VR</button></div>
              <div><div className="font-black">DESATIVAR VR</div><p className="text-xs text-[#9fb0cc] mt-1">Volta para tela normal.</p><button onClick={()=>setVrModeSaved('espelho')} className="btn-ghost w-full mt-2 py-2.5 rounded-xl font-bold text-sm">DESATIVAR VR</button></div>
              <div><div className="font-black">ATIVAR MODO VA</div><p className="text-xs text-[#9fb0cc] mt-1">Arena semi-transparente + HUD flutuante.</p><button onClick={()=>setVrModeSaved('va')} className="btn-gold w-full mt-2 py-2.5 rounded-xl font-black text-sm">ATIVAR MODO VA</button></div>
              <div><div className="font-black">GIROSCÓPIO</div><p className="text-xs text-[#9fb0cc] mt-1">{gyroOn?'Ligado — incline o celular.':'Desligado.'} β {gyroTilt.beta}° γ {gyroTilt.gamma}°</p><button onClick={()=>{ setGyroOn(v=>!v); setConfigMsg(!gyroOn?'GIROSCÓPIO LIGADO — gire o celular para girar a câmera (se o aparelho permitir).':'GIROSCÓPIO DESLIGADO.'); }} className={`w-full mt-2 py-2.5 rounded-xl font-black text-sm ${gyroOn?'bg-[#2fe07a] text-black':'btn-ghost'}`}>{gyroOn?'DESLIGAR GIROSCÓPIO':'LIGAR GIROSCÓPIO'}</button></div>
            </div>
            <div className="card p-5 mt-3">
              <div className="grid sm:grid-cols-2 gap-5">
                <label className="block"><span className="font-black">CALIBRAR IPD — separação dos olhos: {ipd}mm</span><input type="range" min={50} max={75} value={ipd} onChange={e=>setIpd(Number(e.target.value))} className="w-full mt-2" /><span className="text-xs text-[#9fb0cc]">50mm — 75mm • Padrão 63mm • Muda a separação dos olhos no modo VR.</span></label>
                <label className="block"><span className="font-black">CALIBRAR ALTURA: {vrHeight}cm</span><input type="range" min={140} max={200} value={vrHeight} onChange={e=>setVrHeight(Number(e.target.value))} className="w-full mt-2" /><span className="text-xs text-[#9fb0cc]">140cm — 200cm • Ajusta a altura da câmera / HUD no modo VA.</span></label>
              </div>
              <button onClick={testGlasses} className="btn-gold mt-4 px-5 py-3 rounded-2xl font-black text-sm">👓 TESTAR ÓCULOS — GRADE 5s</button>
              <button onClick={async()=>{ await saveConfigVR({quality:quality2,platform:deviceMode,vrMode,ipd,vrHeight,autoAttack,buttonSize,rtxQuality,updatedAt:new Date().toISOString()}); }} className="btn-ghost ml-2 mt-4 px-5 py-3 rounded-2xl font-bold text-sm">💾 SALVAR CALIBRAGEM</button>
            </div>
            <div className="card p-5 mt-3">
              <h3 className="font-display font-black">COMPATIBILIDADE — MODELO UNIVERSAL</h3>
              <ul className="text-sm mt-2 space-y-1"><li><b>Modelo Universal / Cardboard:</b> celular no óculos universal — modo VR lado a lado.</li><li><b>Meta Quest:</b> via navegador — espelho + lado a lado.</li><li><b>Pico:</b> via navegador — espelho + lado a lado.</li><li><b>Apple Vision Pro:</b> espelho (tela normal no navegador).</li><li><b>Óculos AR:</b> modo VA / AR simulado.</li></ul>
              <p className="text-sm mt-3 bg-[#ffd34d]/10 border border-[#ffd34d] rounded-xl p-3"><b>Deixar claro:</b> nesta página web o VR é simulado lado a lado + giroscópio se o celular permitir. Não é build nativa Quest / Vision Pro. A build nativa Unity URP é a próxima etapa.</p>
              <p className="text-center text-xs text-[#9fb0cc] mt-3">Jogo original inspirado no gênero MOBA, feito para navegador — não é o jogo oficial de Mobile Legends, LoL, Heroes of the Storm ou outros. Documentação ≠ Implementação.</p>
            </div>
          </section>
        </main>
      )}

      {screen==='rtx' && (
        <main className="max-w-7xl mx-auto px-3 sm:px-5 py-5">
          <section className="relative overflow-hidden rounded-[28px] border-2 border-[#76b900] bg-gradient-to-br from-[#0a1f0a] via-[#0e1626] to-[#1a0e2e] p-5 sm:p-8">
            <div className="flex flex-wrap gap-2"><span className="chip bg-[#76b900] text-black border-[#76b900]">NVIDIA RTX</span><span className="chip bg-black/40 text-[#2fe07a]">GERAÇÃO ATUAL RTX 50</span><span className="chip bg-black/40">ARQUITETURA BLACKWELL</span><span className="chip bg-black/40">VERSÃO DE REFERÊNCIA PRESERVADA</span></div>
            <h1 className="font-display font-black text-3xl sm:text-5xl mt-4 leading-none">PLACA DE VÍDEO<br/><span className="text-[#76b900]">RTX — HARDWARE REAL</span></h1>
            <p className="mt-3 text-lg text-[#cbd8ee] max-w-3xl">Para aplicar no CRYPY LEGENDS e na Colmeia Digital. Ray tracing, IA, DLSS, vídeo e criação 3D — com o que é real, o que é simulado nesta página e o que entra na build Unity/Unreal.</p>
            <div className="mt-4 bg-[#ffd34d]/10 border border-[#ffd34d] rounded-2xl p-3 text-sm"><b>Nesta página web os efeitos RTX são simulados.</b> O RTX real entra na build Unity/Unreal no PC com placa NVIDIA. Nada aqui afirma que o app web usa RTX de verdade.</div>
            <div className="mt-4 flex flex-wrap gap-2"><button onClick={()=>setRtxPath('A')} className={`px-5 py-3 rounded-2xl font-black text-sm ${rtxPath==='A'?'bg-[#76b900] text-black':'btn-ghost'}`}>CAMINHO A • APLICAR NO CRYPY</button><button onClick={()=>setRtxPath('B')} className={`px-5 py-3 rounded-2xl font-black text-sm ${rtxPath==='B'?'bg-[#b46cff] text-black':'btn-ghost'}`}>CAMINHO B • ESTUDAR ARQUITETURA RTX</button><button onClick={()=>setRtxPath('todos')} className={`px-5 py-3 rounded-2xl font-bold text-sm ${rtxPath==='todos'?'bg-[#ffd34d] text-black':'btn-ghost'}`}>VER TUDO</button></div>
            <p className="mt-2 text-sm text-[#9fb0cc]">Filtro ativo: {rtxPath==='A'?'CAMINHO A — jogos, 3D, luz, DLSS':rtxPath==='B'?'CAMINHO B — Tensor, CUDA, ACE, Omniverse': 'TODOS — A + B'}</p>
          </section>

          <section className="mt-6 card p-5 sm:p-6 border-2 border-[#ffd34d]">
            <div className="flex flex-wrap justify-between gap-2"><span className="chip bg-[#ffd34d] text-black border-[#ffd34d]">DESTAQUE • TOPO GEFORCE</span><span className="chip">BLACKWELL</span></div>
            <h2 className="font-display font-black text-3xl mt-3">GeForce RTX 5090</h2>
            <p className="mt-2 text-lg">Topo da linha GeForce para consumidores, baseada na arquitetura Blackwell, com <b>32 GB de memória GDDR7</b>.</p>
            <div className="mt-4 grid sm:grid-cols-2 gap-3"><div className="bg-[#0a1322] rounded-2xl p-4"><b>GeForce RTX 5090</b><p className="text-sm text-[#9fb0cc] mt-1">Para consumidores: jogos, criação e uso no PC. É o topo GeForce da geração RTX 50.</p></div><div className="bg-[#0a1322] rounded-2xl p-4 border border-[#ff4d5e]"><b>RTX PRO Blackwell — não confundir</b><p className="text-sm text-[#9fb0cc] mt-1">Linha profissional para IA, renderização e aplicações profissionais. Outra linha, outro público — não é a GeForce para jogar.</p></div></div>
            <p className="text-xs text-[#9fb0cc] mt-3">Fontes oficiais: GeForce RTX 50 Series · Comparativo técnico NVIDIA. Sem inventar números de CUDA / RT / Tensor que não foram confirmados.</p>
          </section>

          <section className="mt-8">
            <h2 className="font-display font-black text-2xl">COMPONENTES DA PLACA</h2>
            <div className="card p-2 sm:p-4 mt-3 overflow-x-auto"><table className="w-full text-left min-w-[640px]"><thead><tr className="text-[#9fb0cc] text-xs tracking-widest"><th className="py-2 px-2">COMPONENTE</th><th>O QUE FAZ</th><th className="px-2">COMO USA NO CRYPY</th></tr></thead><tbody>{RTX_COMPONENTS.map(c=><tr key={c.name} className="border-t border-[#1e304f] align-top"><td className="py-3 px-2 font-black text-[#ffd34d]">{c.name}</td><td className="py-3 px-2 text-sm">{c.what}</td><td className="py-3 px-2 text-sm">{c.crypy}</td></tr>)}</tbody></table></div>
          </section>

          <section className="mt-8">
            <h2 className="font-display font-black text-2xl">NÚCLEOS — O QUE CADA UM FAZ</h2>
            <div className="grid md:grid-cols-3 gap-3 mt-3">
              <article className="card p-5"><div className="font-display font-black text-[#38e1ff]">CUDA CORES</div><p className="text-sm mt-2">Processamento paralelo.</p><div className="h-3 bg-[#0a1322] rounded-full mt-3 overflow-hidden"><div className="h-full bg-[#38e1ff]" style={{width:'85%'}} /></div><p className="text-xs text-[#9fb0cc] mt-1">Barra ilustrativa — não é contagem oficial.</p><p className="text-sm mt-2"><b>Ajuda em:</b> física e partículas da arena.</p></article>
              <article className="card p-5"><div className="font-display font-black text-[#ffd34d]">RT CORES</div><p className="text-sm mt-2">Ray tracing: luz, sombras e reflexos realistas.</p><div className="h-3 bg-[#0a1322] rounded-full mt-3 overflow-hidden"><div className="h-full bg-[#ffd34d]" style={{width:'70%'}} /></div><p className="text-xs text-[#9fb0cc] mt-1">Barra ilustrativa — não é contagem oficial.</p><p className="text-sm mt-2"><b>Ajuda em:</b> reflexos do cristal / Núcleo e da água do rio.</p></article>
              <article className="card p-5"><div className="font-display font-black text-[#b46cff]">TENSOR CORES</div><p className="text-sm mt-2">Inteligência artificial acelerada.</p><div className="h-3 bg-[#0a1322] rounded-full mt-3 overflow-hidden"><div className="h-full bg-[#b46cff]" style={{width:'90%'}} /></div><p className="text-xs text-[#9fb0cc] mt-1">Barra ilustrativa — não é contagem oficial.</p><p className="text-sm mt-2"><b>Ajuda em:</b> DLSS e IA dos bots.</p></article>
            </div>
          </section>

          <section className="mt-8">
            <h2 className="font-display font-black text-2xl">TECNOLOGIAS — {rtxPath==='A'?'CAMINHO A':rtxPath==='B'?'CAMINHO B':'TODAS'}</h2>
            <div className="card p-2 sm:p-4 mt-3 overflow-x-auto"><table className="w-full text-left min-w-[640px]"><thead><tr className="text-[#9fb0cc] text-xs tracking-widest"><th className="py-2 px-2">TECNOLOGIA</th><th>FUNÇÃO</th><th className="px-2">NO CRYPY</th></tr></thead><tbody>{RTX_TECH.filter(t=>rtxPath==='todos'||t.path.includes(rtxPath)).map(t=><tr key={t.tech} className="border-t border-[#1e304f] align-top"><td className="py-3 px-2 font-black text-[#76b900]">{t.tech}</td><td className="py-3 px-2 text-sm">{t.func}</td><td className="py-3 px-2 text-sm">{t.crypy}</td></tr>)}</tbody></table></div>
          </section>

          <section className="mt-8">
            <h2 className="font-display font-black text-2xl">PLUGINS REAIS</h2>
            <div className="card p-2 sm:p-4 mt-3 overflow-x-auto"><table className="w-full text-left min-w-[640px]"><thead><tr className="text-[#9fb0cc] text-xs tracking-widest"><th className="py-2 px-2">PLUGIN</th><th>MOTOR</th><th className="px-2">USO NO CRYPY</th></tr></thead><tbody>{RTX_PLUGINS.filter(p=>rtxPath==='todos'||p.path.includes(rtxPath)).map(p=><tr key={p.plugin} className="border-t border-[#1e304f] align-top"><td className="py-3 px-2 font-black text-[#ffd34d]">{p.plugin}</td><td className="py-3 px-2 text-sm">{p.motor}</td><td className="py-3 px-2 text-sm">{p.use}</td></tr>)}</tbody></table></div>
          </section>

          <section className="mt-8">
            <h2 className="font-display font-black text-2xl">QUALIDADE POR PLACA — O QUE MUDA NA ARENA</h2>
            <div className="flex flex-wrap gap-2 mt-3">{([{id:'sem',t:'SEM RTX • Rasterização'},{id:'ligado',t:'RTX LIGADO • Ray tracing leve'},{id:'ultra',t:'RTX ULTRA • Ray tracing + DLSS 5 + Reflex'}] as const).map(o=><button key={o.id} onClick={()=>setRtxQuality(o.id)} className={`px-4 py-2.5 rounded-full font-black text-sm ${rtxQuality===o.id?'bg-[#76b900] text-black':'bg-[#16233a]'}`}>{o.t}</button>)}</div>
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3 mt-3">
              <div className="card p-4"><b>💎 Cristal / Núcleo</b><p className="text-sm text-[#9fb0cc] mt-1">{rtxQuality==='sem'?'Brilho simples, sem reflexo real.':rtxQuality==='ligado'?'Reflexo leve e luz mais real.':'Reflexo cheio, luz que rebate, DLSS mantém FPS.'}</p></div>
              <div className="card p-4"><b>🌊 Água do rio</b><p className="text-sm text-[#9fb0cc] mt-1">{rtxQuality==='sem'?'Água plana, cor sólida.':rtxQuality==='ligado'?'Reflexo leve da arena na água.':'Reflexo real, movimento e luz na água.'}</p></div>
              <div className="card p-4"><b>🌲 Sombras da selva</b><p className="text-sm text-[#9fb0cc] mt-1">{rtxQuality==='sem'?'Sombra simples e dura.':rtxQuality==='ligado'?'Sombra mais suave.':'Sombra suave, luz filtrada entre árvores.'}</p></div>
              <div className="card p-4"><b>✨ Reflexos</b><p className="text-sm text-[#9fb0cc] mt-1">{rtxQuality==='sem'?'Sem reflexo real.':rtxQuality==='ligado'?'Reflexo leve no cristal e na água.':'Reflexos cheios + Reflex com menos latência.'}</p></div>
            </div>
            <div className="card p-4 mt-3"><div className="flex flex-wrap gap-3 items-center"><span className="font-black">Prévia simulada:</span><span className="text-sm">Qualidade RTX: <b>{rtxQuality==='sem'?'SEM RTX':rtxQuality==='ligado'?'RTX LIGADO':'RTX ULTRA'}</b></span><span className="text-sm text-[#9fb0cc]">Nesta página, o efeito é simulado com gradiente e brilho — o RTX real só na build PC.</span></div><div className="mt-3 h-20 rounded-2xl" style={{background:rtxQuality==='sem'?'linear-gradient(90deg,#0d3320,#16233a)':rtxQuality==='ligado'?'linear-gradient(90deg,#0d3320,#2fe07a55,#ffd34d88)':'linear-gradient(90deg,#0d3320,#38e1ff66,#ffd34d,#b46cff66)',boxShadow:rtxQuality==='ultra'?'0 0 32px rgba(56,225,255,.5)':'none'}} /></div>
          </section>

          <section className="mt-8 grid md:grid-cols-2 gap-4">
            <article className="card p-5 border-2 border-[#76b900]"><span className="chip bg-[#76b900] text-black border-[#76b900]">CAMINHO A</span><h3 className="font-display font-black text-xl mt-3">APLICAR NO CRYPY LEGENDS E NA COLMEIA</h3><p className="text-sm text-[#cbd8ee] mt-2">Jogos, 3D, luz e DLSS. Prioridade: DLSS 5, Reflex, RTXGI, PhysX, Broadcast e Ansel para a build Unity/Unreal.</p><button onClick={()=>setRtxPath('A')} className="btn-gold w-full mt-3 py-2.5 rounded-xl font-black text-sm">FILTRAR PARA CAMINHO A</button></article>
            <article className="card p-5 border-2 border-[#b46cff]"><span className="chip bg-[#b46cff] text-black border-[#b46cff]">CAMINHO B</span><h3 className="font-display font-black text-xl mt-3">ESTUDAR A ARQUITETURA RTX COMPLETA</h3><p className="text-sm text-[#cbd8ee] mt-2">IA e computação gráfica. Prioridade: Tensor, CUDA, ACE, OptiX e Omniverse para estudo e simulação.</p><button onClick={()=>setRtxPath('B')} className="btn-gold w-full mt-3 py-2.5 rounded-xl font-black text-sm">FILTRAR PARA CAMINHO B</button></article>
          </section>

          <section className="mt-8 card p-5">
            <h2 className="font-display font-black text-xl">FONTES E LIMITES</h2>
            <p className="text-sm text-[#cbd8ee] mt-2">Fontes oficiais: GeForce RTX 50 Series · Comparativo técnico NVIDIA. Não inventamos números de CUDA / RT / Tensor que não foram confirmados — as barras de núcleos acima são ilustrativas.</p>
            <p className="text-sm mt-2">Documentação ≠ Implementação. Nesta página web os efeitos RTX são simulados; o RTX real entra na build Unity/Unreal no PC com placa NVIDIA.</p>
            <p className="text-center text-xs text-[#9fb0cc] mt-4">Jogo original inspirado no gênero MOBA, feito para navegador — não é o jogo oficial de Mobile Legends, LoL, Heroes of the Storm ou outros.</p>
          </section>
        </main>
      )}

      {screen==='qualidade' && (
        <main className="max-w-7xl mx-auto px-3 sm:px-5 py-5">
          <section className="rounded-[28px] border-2 border-[#38e1ff] bg-gradient-to-br from-[#0e2a1e] via-[#0e1626] to-[#0e1e3a] p-5 sm:p-8">
            <div className="flex flex-wrap gap-2"><span className="chip bg-[#38e1ff] text-black border-[#38e1ff]">📱 MOBILE + 🖥️ DESKTOP</span><span className="chip bg-black/40 text-[#2fe07a]">QUALIDADE GRÁFICA</span><span className="chip bg-black/40">VERSÃO DE REFERÊNCIA PRESERVADA</span></div>
            <h1 className="font-display font-black text-3xl sm:text-5xl mt-4 leading-none">QUALIDADE<br/><span className="text-[#38e1ff]">GRÁFICA</span></h1>
            <p className="mt-3 text-[#cbd8ee] max-w-3xl">Um jogo, duas telas: no celular tudo fica em 1 coluna, com botões grandes e HUD compacto; no desktop a tela abre em várias colunas. A qualidade muda na hora — e fica salva para a próxima visita.</p>
            <div className="mt-4 bg-[#0a1322] border border-[#26395a] rounded-2xl px-4 py-3 flex flex-wrap gap-x-4 gap-y-1 text-sm font-bold"><span>Atual: <b className="text-[#ffd34d]">{gfxPreset.label} • {graphicsFps} FPS</b></span><span>Tela: <b className="text-[#2fe07a]">{deviceMode==='auto'?'Automático':deviceMode==='mobile'?'Mobile • 430px':'Desktop • largo'}</b></span><span>Sombras: {graphicsShadows?'ligadas':'desligadas'}</span><span>Partículas: {graphicsParticles}</span><span>Animações: {graphicsAnimations?'ligadas':'desligadas'}</span><span>Brilho: {graphicsGlow?'ligado':'desligado'}</span><span>Resolução: {graphicsResolution}</span></div>
            {graphicsMsg && <p className="mt-3 text-sm font-bold text-[#2fe07a]">{graphicsMsg}</p>}
            {graphicsSaving && <p className="mt-2 text-xs text-[#9fb0cc]">Salvando sua configuração…</p>}
          </section>

          <section className="mt-6">
            <h2 className="font-display font-black text-2xl">1 · COMO VOCÊ ESTÁ JOGANDO?</h2>
            <div className="grid sm:grid-cols-3 gap-3 mt-3">
              {([{id:'auto',title:'🔄 Automático',desc:'Segue o tamanho da sua tela. Celular vira mobile, PC vira desktop.'},{id:'mobile',title:'📱 Mobile • 430px',desc:'Prévia e layout de celular: 1 coluna, botões grandes, HUD compacto.'},{id:'desktop',title:'🖥️ Desktop • largo',desc:'Tela cheia: várias colunas, mapas e tabelas lado a lado.'}] as const).map(opt=>(
                <button key={opt.id} onClick={()=>applyDeviceMode(opt.id as DeviceMode)} disabled={graphicsSaving} className={`card p-5 text-left disabled:opacity-50 ${deviceMode===opt.id?'ring-2 ring-[#2fe07a]':''}`}><div className="font-display font-black">{opt.title}</div><p className="text-sm text-[#9fb0cc] mt-2">{opt.desc}</p><div className="text-xs font-black mt-3 text-[#2fe07a]">{deviceMode===opt.id?'✓ EM USO AGORA':'Clique para usar'}</div></button>
              ))}
            </div>
            <p className="text-sm text-[#9fb0cc] mt-2">Dica: no Mobile, use Baixa ou Média se o celular esquentar ou travar. No Desktop, Alta ou Ultra fica melhor.</p>
          </section>

          <section className="mt-8">
            <h2 className="font-display font-black text-2xl">2 · PRESETS DE QUALIDADE</h2>
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3 mt-3">
              {(['baixa','media','alta','ultra'] as GraphicsPresetId[]).map(id=>{ const p=GRAPHICS_PRESETS[id]; return (
                <button key={id} onClick={()=>applyGraphicsPreset(id)} disabled={graphicsSaving} className={`card p-5 text-left disabled:opacity-50 ${graphicsPreset===id?'ring-2 ring-[#ffd34d]':''}`}>
                  <div className="flex justify-between items-start"><span className="font-display font-black text-xl">{p.label}</span><span className="chip bg-[#0a1322]">{p.fps} FPS</span></div>
                  <p className="text-sm text-[#9fb0cc] mt-1">{p.desc}</p>
                  <p className="text-sm mt-2">{p.detail}</p>
                  <ul className="text-xs mt-3 space-y-1 text-[#cbd8ee]"><li>Sombras: {p.shadows?'ligadas':'desligadas'}</li><li>Partículas: {p.particles}</li><li>Animações: {p.animations?'ligadas':'desligadas'}</li><li>Brilho: {p.glow?'ligado':'desligado'}</li><li>Resolução: {p.resolution}</li></ul>
                  <div className="text-xs font-black mt-3 text-[#ffd34d]">{graphicsPreset===id?'✓ PRESET ATIVO':'Clique para aplicar'}</div>
                </button>
              ); })}
            </div>
          </section>

          <section className="mt-8 card p-5 sm:p-6">
            <h2 className="font-display font-black text-2xl">3 · AJUSTE FINO</h2>
            <p className="text-sm text-[#9fb0cc] mt-1">Mude um item por vez. Cada mudança aplica na hora e salva a sua configuração.</p>
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3 mt-4">
              <div className="bg-[#0a1322] rounded-2xl p-4"><div className="font-black">Sombras</div><p className="text-xs text-[#9fb0cc] mt-1">{graphicsShadows?'Ligadas — cenário com profundidade.':'Desligadas — mais leve.'}</p><button onClick={()=>updateGraphics({shadows:!graphicsShadows})} disabled={graphicsSaving} className="btn-gold w-full mt-3 py-2.5 rounded-xl font-black text-sm disabled:opacity-50">{graphicsShadows?'Desligar sombras':'Ligar sombras'}</button></div>
              <div className="bg-[#0a1322] rounded-2xl p-4"><div className="font-black">Animações</div><p className="text-xs text-[#9fb0cc] mt-1">{graphicsAnimations?'Ligadas — bonecos balançam e giram.':'Desligadas — tudo parado, mais leve.'}</p><button onClick={()=>updateGraphics({animations:!graphicsAnimations})} disabled={graphicsSaving} className="btn-gold w-full mt-3 py-2.5 rounded-xl font-black text-sm disabled:opacity-50">{graphicsAnimations?'Desligar animações':'Ligar animações'}</button></div>
              <div className="bg-[#0a1322] rounded-2xl p-4"><div className="font-black">Brilho / Glow</div><p className="text-xs text-[#9fb0cc] mt-1">{graphicsGlow?'Ligado — selo AO VIVO brilha.':'Desligado — visual mais seco.'}</p><button onClick={()=>updateGraphics({glow:!graphicsGlow})} disabled={graphicsSaving} className="btn-gold w-full mt-3 py-2.5 rounded-xl font-black text-sm disabled:opacity-50">{graphicsGlow?'Desligar brilho':'Ligar brilho'}</button></div>
              <div className="bg-[#0a1322] rounded-2xl p-4"><div className="font-black">FPS alvo</div><p className="text-xs text-[#9fb0cc] mt-1">Atual: {graphicsFps} FPS</p><div className="flex gap-1.5 mt-3">{[30,45,60].map(f=><button key={f} onClick={()=>updateGraphics({fps:f})} disabled={graphicsSaving} className={`flex-1 py-2 rounded-lg text-sm font-black disabled:opacity-50 ${graphicsFps===f?'bg-[#ffd34d] text-black':'bg-[#16233a]'}`}>{f}</button>)}</div></div>
              <div className="bg-[#0a1322] rounded-2xl p-4"><div className="font-black">Partículas</div><p className="text-xs text-[#9fb0cc] mt-1">Atual: {graphicsParticles}</p><div className="flex flex-wrap gap-1.5 mt-3">{['Desligadas','Baixas','Médias','Altas'].map(v=><button key={v} onClick={()=>updateGraphics({particles:v})} disabled={graphicsSaving} className={`px-2.5 py-2 rounded-lg text-xs font-black disabled:opacity-50 ${graphicsParticles===v?'bg-[#ffd34d] text-black':'bg-[#16233a]'}`}>{v}</button>)}</div></div>
              <div className="bg-[#0a1322] rounded-2xl p-4"><div className="font-black">Resolução</div><p className="text-xs text-[#9fb0cc] mt-1">Atual: {graphicsResolution}</p><div className="flex gap-1.5 mt-3">{['70%','85%','100%'].map(v=><button key={v} onClick={()=>updateGraphics({resolution:v})} disabled={graphicsSaving} className={`flex-1 py-2 rounded-lg text-sm font-black disabled:opacity-50 ${graphicsResolution===v?'bg-[#ffd34d] text-black':'bg-[#16233a]'}`}>{v}</button>)}</div></div>
              <div className="bg-[#0a1322] rounded-2xl p-4 sm:col-span-2"><div className="font-black">Voltar ao preset</div><p className="text-xs text-[#9fb0cc] mt-1">Se o ajuste fino ficou estranho, reaplique o preset {gfxPreset.label} para voltar ao conjunto original.</p><button onClick={()=>applyGraphicsPreset(graphicsPreset)} disabled={graphicsSaving} className="btn-ghost w-full mt-3 py-2.5 rounded-xl font-bold text-sm disabled:opacity-50">↺ Reaplicar preset {gfxPreset.label}</button></div>
            </div>
          </section>

          <section className="mt-8">
            <h2 className="font-display font-black text-2xl">4 · PRÉVIA AO VIVO — MESMA CONFIGURAÇÃO, DUAS TELAS</h2>
            <p className="text-sm text-[#9fb0cc] mt-1">A prévia usa a sua configuração atual: desligue as animações ou as sombras acima e veja o boneco e os botões mudarem aqui.</p>
            <div className="grid lg:grid-cols-2 gap-4 mt-4">
              <div className="card p-4"><div className="flex justify-between gap-2"><b>📱 MOBILE • 390px</b><span className="chip">1 coluna</span></div><div className="gfx-preview-mobile mx-auto mt-3 rounded-2xl border border-[#26395a] bg-[#0a1322] p-3"><div className={`mx-auto w-20 h-24 rounded-2xl overflow-hidden border-2 ${graphicsAnimations?'doll-idle':''}`} style={{boxShadow:graphicsShadows?'0 10px 24px rgba(0,0,0,.6)':'none'}}><img src={HEROES[23].img} alt={HEROES[23].name} className="w-full h-full object-cover"/></div><div className="text-center font-black mt-2">{HEROES[23].name}</div><p className="text-center text-xs text-[#9fb0cc]">Sombras {graphicsShadows?'ligadas':'desligadas'} • Animações {graphicsAnimations?'ligadas':'desligadas'} • {graphicsParticles} partículas • {graphicsFps} FPS</p><button onClick={()=>setScreen('browser')} className="btn-gold w-full mt-3 py-3 rounded-xl font-black">▶ JOGAR NO MOBILE</button><button onClick={()=>setScreen('mobile')} className="btn-ghost w-full mt-2 py-2.5 rounded-xl font-bold text-sm">HUD MOBILE</button></div></div>
              <div className="card p-4"><div className="flex justify-between gap-2"><b>🖥️ DESKTOP • largo</b><span className="chip">Várias colunas</span></div><div className="gfx-preview-desktop mt-3 rounded-2xl border border-[#26395a] bg-[#0a1322] p-3"><div className="grid grid-cols-3 gap-2">{HEROES.slice(0,3).map(h=><div key={h.id} className="rounded-xl overflow-hidden border border-white/10"><img src={h.img} alt={h.name} className="w-full h-20 object-cover"/><div className="text-center text-[11px] font-bold py-1">{h.name}</div></div>)}</div><p className="text-center text-xs text-[#9fb0cc] mt-2">Resolução {graphicsResolution} • Brilho {graphicsGlow?'ligado':'desligado'} • {graphicsFps} FPS</p><div className="flex gap-2 mt-3"><button onClick={()=>setScreen('browser')} className="btn-gold flex-1 py-3 rounded-xl font-black">▶ JOGAR NO DESKTOP</button><button onClick={()=>setScreen('cenario3d')} className="btn-ghost flex-1 py-3 rounded-xl font-bold text-sm">CENÁRIO 3D</button></div></div></div>
            </div>
          </section>

          <section className="mt-8 card p-5">
            <h2 className="font-display font-black text-xl">COMO ESCOLHER?</h2>
            <div className="grid sm:grid-cols-3 gap-3 mt-3 text-sm"><div className="bg-[#0a1322] p-4 rounded-2xl"><b>📱 Celular fraco / bateria baixa</b><p className="text-[#9fb0cc] mt-1">Baixa • 30 FPS • sombras e animações desligadas.</p></div><div className="bg-[#0a1322] p-4 rounded-2xl"><b>📱📱 Celular intermediário</b><p className="text-[#9fb0cc] mt-1">Média • 45 FPS • equilíbrio entre leve e bonito.</p></div><div className="bg-[#0a1322] p-4 rounded-2xl"><b>🖥️ PC / celular topo</b><p className="text-[#9fb0cc] mt-1">Alta ou Ultra • 60 FPS • tudo ligado.</p></div></div>
            <p className="text-center text-sm text-[#9fb0cc] mt-6">Jogo original inspirado no gênero MOBA, feito para navegador — não é o jogo oficial de Mobile Legends, LoL, Heroes of the Storm ou outros.</p>
          </section>
        </main>
      )}

      {screen==='gamebridge' && (
        <main className="max-w-7xl mx-auto px-3 sm:px-5 py-5">
          <section className="relative overflow-hidden rounded-[28px] border-2 border-[#ffd34d] bg-gradient-to-br from-[#0e2a1e] via-[#0e1626] to-[#2a0e2e] p-5 sm:p-8">
            <div className="flex flex-wrap items-center gap-2">
              <span className="chip bg-[#ffd34d] text-black border-[#ffd34d]">◆ VERSÃO DE REFERÊNCIA</span>
              <span className="chip bg-black/40 text-[#2fe07a]">NOVA REFERÊNCIA FUNCIONAL</span>
              <span className="chip bg-black/40 text-white">NÃO RETORNAR À VERSÃO ANTERIOR</span>
            </div>
            <h1 className="font-display font-black text-3xl sm:text-5xl mt-4 leading-none">GAME BRIDGE<br/><span className="text-[#2fe07a]">ARQUITETURA</span></h1>
            <p className="mt-4 text-lg sm:text-xl text-[#cbd8ee] max-w-3xl [overflow-wrap:anywhere]">VERSÃO DE REFERÊNCIA FUNCIONAL · CRYPY LEGENDS · NEXUS conecta; Sensei conduz. 💎 · Não retornar à versão anterior.</p>
            <p className="mt-3 text-sm text-[#cbd8ee] max-w-3xl">Esta versão é preservada como nova referência funcional do CRYPY-LEGENDS. Nenhuma funcionalidade existente foi removida para criar esta aba — o conteúdo abaixo documenta a integração sobre a versão atual.</p>
            <div className="mt-5 flex flex-wrap gap-2">
              <button onClick={()=>setScreen('browser')} className="btn-gold px-5 py-3 rounded-2xl font-black text-sm">💎 JOGAR A VERSÃO DE REFERÊNCIA</button>
              <button onClick={()=>setScreen('clas')} className="btn-ghost px-5 py-3 rounded-2xl font-bold text-sm">VER CLÃS</button>
              <button onClick={()=>setScreen('registro')} className="btn-ghost px-5 py-3 rounded-2xl font-bold text-sm">REGISTRO OFICIAL SELADO</button>
            </div>
            <div className="mt-5 flex flex-wrap gap-2">
              <span className="chip bg-[#ff4d5e]/15 border-[#ff4d5e] text-[#ffb3bb]">INFORMADO / NÃO VERIFICADO INDEPENDENTEMENTE</span>
              <span className="chip bg-black/40">DOCUMENTAÇÃO ≠ IMPLEMENTAÇÃO</span>
            </div>
            <p className="mt-3 text-sm text-[#9fb0cc] max-w-3xl">Regra: Documentação ≠ Implementação. As funcionalidades informadas nesta aba ainda não foram verificadas independentemente. Onde aplicável, elas carregam o selo INFORMADO / NÃO VERIFICADO INDEPENDENTEMENTE e não são chamadas de verificadas.</p>
          </section>

          <section className="mt-6">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <span className="chip bg-[#123a22] text-[#2fe07a]">INVENTÁRIO TÉCNICO</span>
                <h2 className="font-display font-black text-2xl sm:text-3xl mt-2">10 MELHORIAS INFORMADAS</h2>
                <p className="text-[#9fb0cc] mt-1">O que amplia a experiência de jogo nesta versão de referência.</p>
              </div>
              <span className="chip bg-[#ff4d5e]/15 border-[#ff4d5e] text-[#ffb3bb]">INFORMADO / NÃO VERIFICADO INDEPENDENTEMENTE</span>
            </div>
            <div className="card p-2 sm:p-4 mt-4 overflow-x-auto">
              <table className="w-full text-left min-w-[640px]">
                <thead><tr className="text-[#9fb0cc] text-xs tracking-widest"><th className="py-2 px-2">SISTEMA</th><th>NOVIDADES</th><th className="px-2">STATUS</th></tr></thead>
                <tbody>
                  {[
                    ['Combate','Dano visual, flash, tremor e animações'],
                    ['Áudio','Efeitos sonoros e controle liga / desliga'],
                    ['Dragão','Chefe da selva e recompensas coletivas'],
                    ['Buff','Fúria do Dragão por 60 segundos'],
                    ['Bots','Recuo tático e participação na selva'],
                    ['Estatísticas','Histórico detalhado da partida'],
                    ['MVP','Reconhecimento do melhor jogador'],
                    ['Revanche','Jogar novamente com o mesmo herói'],
                    ['Clãs','Acesso à tela de clãs'],
                    ['Histórico','Últimas 5 partidas'],
                  ].map(([sistema,novidade])=>(
                    <tr key={sistema} className="border-t border-[#1e304f] align-top">
                      <td className="py-3 px-2 font-black text-[#ffd34d]">{sistema}</td>
                      <td className="py-3 px-2 text-sm sm:text-base">{novidade}</td>
                      <td className="py-3 px-2"><span className="inline-block px-2 py-1 rounded-full bg-[#ff4d5e]/15 border border-[#ff4d5e] text-[11px] font-black whitespace-nowrap">INFORMADO</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="text-sm text-[#9fb0cc] mt-2">Inventário técnico apresentado como informado. Não marcar como verificado até passar pelo checklist de teste abaixo.</p>
          </section>

          <section className="mt-8">
            <span className="chip bg-[#123a22] text-[#2fe07a]">NOVA ARQUITETURA DE EVENTOS</span>
            <h2 className="font-display font-black text-2xl sm:text-3xl mt-2">CRYPY GAME BRIDGE</h2>
            <p className="text-[#cbd8ee] mt-2 max-w-3xl">Três novos serviços na arquitetura do GAME BRIDGE, sobre o motor do jogo — sem substituir a versão de referência.</p>
            <div className="card p-4 sm:p-6 mt-4">
              <div className="grid md:grid-cols-[1fr_auto_1.2fr_auto_1fr] gap-3 items-stretch">
                <div className="rounded-2xl border-2 border-[#2fe07a] bg-[#123a22] p-4 text-center flex flex-col justify-center"><div className="text-3xl">💎</div><div className="font-display font-black mt-2 leading-tight">CRYPY<br/>LEGENDS</div><div className="text-sm text-[#9fb0cc] mt-1">Motor do jogo</div></div>
                <div className="hidden md:flex items-center font-black text-2xl text-[#ffd34d]" aria-hidden="true">→</div>
                <div className="rounded-2xl border-2 border-[#ffd34d] bg-[#2a2100] p-4 text-center flex flex-col justify-center"><div className="text-3xl">🌉</div><div className="font-display font-black mt-2 leading-tight">CRYPY GAME<br/>BRIDGE</div><div className="text-sm text-[#ffe08a] mt-1">Eventos e sincronização</div></div>
                <div className="hidden md:flex items-center font-black text-2xl text-[#ffd34d]" aria-hidden="true">→</div>
                <div className="rounded-2xl border border-[#26395a] bg-[#0a1322] p-4"><div className="font-black text-sm tracking-widest text-[#9fb0cc]">3 SERVIÇOS</div><ul className="mt-2 space-y-1 text-sm font-bold"><li>1 · Combat Events</li><li>2 · Dragon Events</li><li>3 · Match Records</li></ul></div>
              </div>
              <div className="mt-3 rounded-2xl border border-[#26395a] bg-[#070b12] p-4 text-center"><div className="font-display font-black tracking-wide">BABY · LUCY · HD MATRIZ · WEB3.1</div><div className="text-sm text-[#9fb0cc] mt-1">Camada da Colmeia conectada pelo GAME BRIDGE</div></div>
              <p className="text-center text-[#ffd34d] font-black mt-3">CRYPY LEGENDS → CRYPY GAME BRIDGE → 3 SERVIÇOS → BABY · LUCY · HD MATRIZ · WEB3.1</p>
            </div>

            <div className="grid lg:grid-cols-3 gap-3 mt-4">
              <article className="card p-5 border-2 border-[#ff4d5e]/50">
                <div className="flex flex-wrap justify-between gap-2 items-start"><span className="chip bg-[#ff4d5e]/15 border-[#ff4d5e]">1 · COMBAT EVENTS</span><span className="text-[11px] font-black text-[#ffb3bb]">INFORMADO</span></div>
                <h3 className="font-display font-black text-xl mt-3">COMBATE</h3>
                <p className="text-[#cbd8ee] mt-2">Registra dano, abates, críticos e estatísticas.</p>
                <ul className="mt-3 space-y-2 text-sm"><li><b>Evento de dano</b> — quanto, de quem, em quem.</li><li><b>Abate</b> — quem caiu, quem garantiu.</li><li><b>Crítico</b> — sim / não, com o valor do golpe.</li><li><b>Estatística</b> — agregada por partida e por herói.</li></ul>
                <div className="mt-4 bg-[#0a1322] rounded-xl p-3 text-sm"><div className="font-black text-[#ffd34d] text-xs tracking-widest">CADA EVENTO CARREGA</div><ul className="mt-2 space-y-1"><li><b>id único</b> do evento</li><li><b>timestamp</b> do momento</li><li><b>partida_id</b></li><li><b>herói</b> e <b>alvo</b></li><li><b>dano</b></li><li><b>crítico:</b> sim / não</li></ul></div>
              </article>
              <article className="card p-5 border-2 border-[#ffd34d]/60">
                <div className="flex flex-wrap justify-between gap-2 items-start"><span className="chip bg-[#ffd34d]/15 border-[#ffd34d] text-[#ffd34d]">2 · DRAGON EVENTS</span><span className="text-[11px] font-black text-[#ffb3bb]">INFORMADO</span></div>
                <h3 className="font-display font-black text-xl mt-3">DRAGÃO</h3>
                <p className="text-[#cbd8ee] mt-2">Registra nascimento, derrota, recompensas e buffs.</p>
                <ul className="mt-3 space-y-2 text-sm"><li><b>Nascimento</b> — o Dragão entra na selva.</li><li><b>HP &lt; 30%</b> — estado <b>ameaçado</b>.</li><li><b>Derrota</b> — quem venceu o Dragão.</li><li><b>Recompensa</b> — +200 ouro +150 XP por time.</li><li><b>Buff</b> — Fúria do Dragão por 60s.</li></ul>
                <div className="mt-4 bg-[#0a1322] rounded-xl p-3 text-sm"><div className="font-black text-[#ffd34d] text-xs tracking-widest">SEQUÊNCIA DO EVENTO</div><p className="mt-2">Nascimento → HP &lt; 30% ameaçado → Derrota → +200 ouro +150 XP → Buff 60s</p></div>
              </article>
              <article className="card p-5 border-2 border-[#2fe07a]/50">
                <div className="flex flex-wrap justify-between gap-2 items-start"><span className="chip bg-[#2fe07a]/15 border-[#2fe07a] text-[#2fe07a]">3 · MATCH RECORDS</span><span className="text-[11px] font-black text-[#ffb3bb]">INFORMADO</span></div>
                <h3 className="font-display font-black text-xl mt-3">PARTIDAS</h3>
                <p className="text-[#cbd8ee] mt-2">Administra resultados, MVP e histórico de partidas.</p>
                <ul className="mt-3 space-y-2 text-sm"><li><b>Resultado</b> — vitória / derrota.</li><li><b>Tempo</b> e <b>nível</b> final.</li><li><b>Abates</b>, <b>ouro</b> e <b>dragões</b>.</li><li><b>Maior dano</b> e <b>mortes</b>.</li><li><b>MVP</b> — reconhecimento do melhor jogador.</li></ul>
                <div className="mt-4 bg-[#0a1322] rounded-xl p-3 text-sm"><div className="font-black text-[#ffd34d] text-xs tracking-widest">HISTÓRICO</div><p className="mt-2">Últimas 5 partidas, sem duplicar o mesmo registro.</p></div>
              </article>
            </div>
          </section>

          <section className="mt-8">
            <span className="chip bg-[#ff4d5e]/15 border-[#ff4d5e] text-[#ffb3bb]">3 VERIFICAÇÕES QUE NÃO PODEM ESQUECER</span>
            <h2 className="font-display font-black text-2xl sm:text-3xl mt-2">PENDENTE DE TESTE</h2>
            <p className="text-[#cbd8ee] mt-2 max-w-3xl">Nenhum item abaixo está marcado como concluído. Todos seguem pendentes de teste.</p>
            <div className="grid lg:grid-cols-3 gap-3 mt-4">
              <article className="card p-5"><div className="flex justify-between gap-2"><span className="font-display font-black text-[#ffd34d]">01</span><span className="chip bg-[#ffb84d]/15 border-[#ffb84d] text-[#ffb84d]">⏳ PENDENTE DE TESTE</span></div><h3 className="font-display font-black text-lg mt-3 leading-tight">SALVAMENTO E CARREGAMENTO</h3><p className="text-sm text-[#cbd8ee] mt-2">O salvamento e carregamento no banco do app ainda precisa ser testado no preview.</p><p className="text-sm text-[#9fb0cc] mt-2">Teste: salvar uma partida, recarregar a página e conferir se ela continua no histórico.</p></article>
              <article className="card p-5"><div className="flex justify-between gap-2"><span className="font-display font-black text-[#ffd34d]">02</span><span className="chip bg-[#ffb84d]/15 border-[#ffb84d] text-[#ffb84d]">⏳ PENDENTE DE TESTE</span></div><h3 className="font-display font-black text-lg mt-3 leading-tight">SEM DUPLICAÇÃO NO REGISTRO</h3><p className="text-sm text-[#cbd8ee] mt-2">O registro de partidas precisa evitar duplicações durante a sincronização.</p><p className="text-sm text-[#9fb0cc] mt-2">Como evitar: usar id único de partida + idempotência e ignorar evento repetido.</p></article>
              <article className="card p-5"><div className="flex justify-between gap-2"><span className="font-display font-black text-[#ffd34d]">03</span><span className="chip bg-[#ffb84d]/15 border-[#ffb84d] text-[#ffb84d]">⏳ PENDENTE DE TESTE</span></div><h3 className="font-display font-black text-lg mt-3 leading-tight">RECOMPENSA DO DRAGÃO VALIDADA</h3><p className="text-sm text-[#cbd8ee] mt-2">As recompensas do Dragão precisam ser validadas para impedir duplicação ou manipulação.</p><p className="text-sm text-[#9fb0cc] mt-2">Validar no servidor / bridge: só 1 recompensa por dragão derrotado por partida — checar timestamp e time vencedor.</p></article>
            </div>
          </section>

          <section className="mt-8 card p-5 sm:p-6">
            <div className="flex flex-wrap justify-between gap-3 items-start"><div><span className="chip bg-[#123a22] text-[#2fe07a]">CHECKLIST DE TESTE PARA O USUÁRIO</span><h2 className="font-display font-black text-2xl mt-2">TESTE ANTES DE CHAMAR DE VERIFICADO</h2></div><span className="chip bg-[#ff4d5e]/15 border-[#ff4d5e] text-[#ffb3bb]">INFORMADO / NÃO VERIFICADO INDEPENDENTEMENTE</span></div>
            <ol className="mt-4 space-y-3">
              <li className="flex gap-3 bg-[#0a1322] rounded-2xl p-4"><span className="font-display font-black text-[#ffd34d] text-xl shrink-0">1</span><div><b>Salvar partida</b><p className="text-sm text-[#cbd8ee] mt-1">Jogue uma partida na aba VERSÃO NAVEGADOR HTML COMPLETO e confira se o resultado entra no histórico.</p></div></li>
              <li className="flex gap-3 bg-[#0a1322] rounded-2xl p-4"><span className="font-display font-black text-[#ffd34d] text-xl shrink-0">2</span><div><b>Recarregar</b><p className="text-sm text-[#cbd8ee] mt-1">Recarregue a página e confira se a partida salva continua no histórico.</p></div></li>
              <li className="flex gap-3 bg-[#0a1322] rounded-2xl p-4"><span className="font-display font-black text-[#ffd34d] text-xl shrink-0">3</span><div><b>Jogar 2 partidas e conferir se o histórico não duplicou</b><p className="text-sm text-[#cbd8ee] mt-1">Jogue duas partidas completas e confira se cada uma aparece uma única vez — sem registro repetido.</p></div></li>
              <li className="flex gap-3 bg-[#0a1322] rounded-2xl p-4"><span className="font-display font-black text-[#ffd34d] text-xl shrink-0">4</span><div><b>Matar o Dragão 1x e conferir se a recompensa veio só 1x</b><p className="text-sm text-[#cbd8ee] mt-1">Derrote o Dragão uma vez e confira se a recompensa (+200 ouro +150 XP e buff de 60s) foi aplicada só uma vez para o time vencedor.</p></div></li>
            </ol>
            <div className="flex flex-wrap gap-2 mt-5"><button onClick={()=>setScreen('browser')} className="btn-gold px-5 py-3 rounded-2xl font-black text-sm">💎 IR PARA A PARTIDA E TESTAR</button><button onClick={()=>setScreen('clas')} className="btn-ghost px-5 py-3 rounded-2xl font-bold text-sm">VER CLÃS</button></div>
          </section>

          <p className="text-center text-sm text-[#9fb0cc] mt-6">Jogo original inspirado no gênero MOBA, feito para navegador — não é o jogo oficial de Mobile Legends, LoL, Heroes of the Storm ou outros.</p>
          <p className="text-center text-xs text-[#9fb0cc] mt-1">NEXUS conecta; Sensei conduz. 💎 · VERSÃO DE REFERÊNCIA FUNCIONAL · Não retornar à versão anterior.</p>
        </main>
      )}

      {screen==='browser' && (
        <main className="max-w-[1400px] mx-auto px-3 sm:px-5 py-5">
          <span className="chip bg-[#123a22] text-[#2fe07a]">VERSÃO NAVEGADOR HTML COMPLETO • HTML ÚNICO • FIEL AO CÓDIGO ENVIADO</span>
          <p className="text-sm text-[#9fb0cc] mt-2">Jogo original inspirado no gênero MOBA, feito para navegador — não é o jogo oficial de Mobile Legends, LoL, Heroes of the Storm ou outros. Documentação ≠ Implementação.</p>
          {browserPhase==='intro' && (
            <section className="min-h-[70vh] flex flex-col items-center justify-center text-center py-10">
              <div className="text-6xl">💎</div>
              <h1 className="font-display font-black text-4xl sm:text-6xl mt-4 leading-none">CRYPY <span className="text-[#2fe07a]">LEGENDS</span></h1>
              <p className="mt-3 text-lg text-[#cbd8ee]">Colmeia Digital · WEB3.1 · MOBA 5v5</p>
              <p className="mt-2">O destino da Colmeia está em suas mãos.</p>
              <p className="text-sm text-[#9fb0cc]">Escolha seu Guardião e proteja o Núcleo.</p>
              <button onClick={()=>setBrowserPhase('select')} className="btn-gold px-8 py-4 rounded-2xl font-black text-lg mt-6">INICIAR PARTIDA</button>
              <p className="text-xs text-[#9fb0cc] mt-4 max-w-md">Canvas 1000×600 • 10 Guardiões • 18 torres • Ondas a cada 30s • Núcleos com 1800 de HP. Você + bots, não multiplayer online real.</p>
              <div className="card p-4 mt-6 w-full max-w-xl text-left"><h3 className="font-display font-black text-[#2fe07a]">📜 HISTÓRICO RECENTE</h3>{browserHistory.length===0?<p className="text-sm text-[#9fb0cc] mt-2">Nenhuma partida ainda. Jogue a primeira e ela aparece aqui.</p>:<ul className="mt-2 space-y-2">{browserHistory.map((h:any,i:number)=><li key={i} className="flex flex-wrap justify-between gap-2 bg-[#0a1322] px-3 py-2 rounded-xl text-sm"><span><b className={h.result==='VICTORY'||h.won?'text-[#2fe07a]':'text-[#ff4d5e]'}>{h.result==='VICTORY'||h.won?'VITÓRIA':'DERROTA'}</b> • {h.icon||''} {h.hero}</span><span>{h.heroKills??h.kills} abates • {fmt(h.time||0)} • {h.isMvp?'👑 MVP':h.mvpName?`MVP: ${h.mvpName}`:''}</span></li>)}</ul>}{browserHistoryMsg && <p className="text-xs text-[#ffb84d] mt-2">{browserHistoryMsg}</p>}</div>
            </section>
          )}
          {browserPhase==='select' && (
            <section className="py-4">
              <h2 className="font-display font-black text-2xl sm:text-3xl text-center">ESCOLHA SEU GUARDIÃO</h2>
              <p className="text-center text-sm text-[#9fb0cc] mt-1">Escolha um dos dez heróis disponíveis.</p>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 mt-5">
                {BROWSER_HEROES.map((h:any)=>(
                  <button key={h.id} onClick={()=>setBrowserSelected(h)} className={`card p-4 text-center ${browserSelected.id===h.id?'ring-2 ring-[#2fe07a]':''}`}>
                    <div className="text-4xl">{h.icon}</div>
                    <div className="font-display font-black text-sm mt-2 leading-tight [overflow-wrap:anywhere]">{h.name}</div>
                    <div className="text-xs text-[#9fb0cc]">{h.role}</div>
                    <div className="text-xs mt-1">❤ {h.hp} · ⚔ {h.atk} · 🛡 {h.def} · Alcance {h.range}</div>
                    <div className="text-xs font-bold mt-1" style={{color:h.team==='light'?'#2fe07a':'#ff4d5e'}}>{h.team==='light'?'Colmeia da Criação':'Colmeia do Eco'}</div>
                    {browserSelected.id===h.id && <div className="text-xs font-black text-[#2fe07a] mt-1">✓ SELECIONADO</div>}
                  </button>
                ))}
              </div>
              <p className="text-center mt-4 font-bold">{browserSelected.icon} {browserSelected.name} — {browserSelected.role} — {browserSelected.team==='light'?'Luz (Criação)':'Sombra (Eco)'} • HP {browserSelected.hp} • ATK {browserSelected.atk} • DEF {browserSelected.def} • Alcance {browserSelected.range}</p>
              <div className="flex flex-wrap justify-center gap-2 mt-4">
                <button onClick={browserStartGame} className="btn-gold px-7 py-3.5 rounded-2xl font-black">ENTRAR NA BATALHA</button>
                <button onClick={()=>setBrowserPhase('intro')} className="btn-ghost px-6 py-3.5 rounded-2xl font-bold">VOLTAR</button>
              </div>
              <p className="text-center text-xs text-[#9fb0cc] mt-3">Fórmula: redução = DEF ÷ (DEF + 100) • Q 45 • W 60 • E 50 • R 100 (travada até o nível 6)</p>
            </section>
          )}
          {browserPhase==='game' && (
            <section className="py-2">
              <div className="flex flex-wrap justify-between gap-2 bg-[#101b18] border border-[#28553c] rounded-xl px-3 sm:px-4 py-3 items-center">
                <div className="font-black text-sm sm:text-base">🟢 COLMEIA DA CRIAÇÃO <span className="text-[#2fe07a]">{browserHud?.scores?.light ?? 0}</span> <span className="text-xs text-[#9fb0cc]">• Núcleo {Math.max(0,Math.round(browserHud?.cores?.light ?? 1800))}/1800</span></div>
                <div className="font-black">⏱ {fmt(browserHud?.time ?? 0)}</div>
                <div className="font-black text-sm sm:text-base">🔴 COLMEIA DO ECO <span className="text-[#ff4d5e]">{browserHud?.scores?.shadow ?? 0}</span> <span className="text-xs text-[#9fb0cc]">• Núcleo {Math.max(0,Math.round(browserHud?.cores?.shadow ?? 1800))}/1800</span></div>
                <button onClick={()=>{const v=!browserSoundOn; setBrowserSoundOn(v); browserSoundRef.current=v;}} className={`px-3 py-1.5 rounded-full text-xs font-black ${browserSoundOn?'bg-[#2fe07a] text-black':'bg-[#16233a]'}`}>{browserSoundOn?'🔊 SOM: LIGADO':'🔇 SOM: DESLIGADO'}</button>
              </div>
              <div className="flex flex-wrap gap-2 mt-2 items-center"><span className="chip bg-[#0a1322]">🐲 OBJETIVOS — DRAGÕES: Criação <b className="text-[#2fe07a]">{browserHud?.dragonKills?.light ?? 0}</b> × <b className="text-[#ff4d5e]">{browserHud?.dragonKills?.shadow ?? 0}</b> Eco</span>{browserHud?.dragon?.alive?<span className="chip bg-[#ff4d2e]/20 border-[#ff4d2e]">🐲 DRAGÃO VIVO • HP {browserHud.dragon.hp}/{browserHud.dragon.maxHp} {browserHud.dragon.threatened?'• ⚠ AMEAÇADO!':''}</span>:<span className="chip bg-[#0a1322]">🐲 Dragão nasce em {browserHud?.dragon?.spawnIn ?? 60}s</span>}{browserHud?.buffLeft>0 && <span className="chip bg-[#ff8a2a]/20 border-[#ff8a2a]">🔥 FÚRIA DO DRAGÃO • {browserHud.buffLeft}s • +20% ATK +15% velocidade</span>}<button onClick={browserAttackDragon} disabled={!browserHud?.dragon?.alive} className="btn-gold px-3 py-1.5 rounded-full text-xs font-black disabled:opacity-40">🐲 ATACAR DRAGÃO</button></div>
              {browserHud?.dragon?.alive && browserHud.dragon.threatened && <div className="mt-2 bg-[#ff4d5e] text-white text-center font-black py-2 rounded-xl animate-pulse">⚠ DRAGÃO AMEAÇADO! HP ABAIXO DE 30% — VÁ GARANTIR O OBJETIVO!</div>}
              {browserHud?.dragon?.alive && (browserHud?.time ?? 0)<65 && <div className="mt-2 bg-[#ffd34d] text-black text-center font-black py-2 rounded-xl">🐲 DRAGÃO NASCEU! NO CENTRO DA SELVA!</div>}
              <div className="grid grid-cols-2 gap-2 mt-2">
                <div><div className="flex justify-between text-xs font-bold"><span>Núcleo Criação</span><span>{Math.round(browserHud?.cores?.light ?? 1800)}/1800</span></div><div className="h-2.5 bg-[#222] rounded-full overflow-hidden"><div className="h-full bg-[#00ff88]" style={{width:`${Math.max(0,(browserHud?.cores?.light ?? 1800)/1800*100)}%`}}/></div></div>
                <div><div className="flex justify-between text-xs font-bold"><span>Núcleo Eco</span><span>{Math.round(browserHud?.cores?.shadow ?? 1800)}/1800</span></div><div className="h-2.5 bg-[#222] rounded-full overflow-hidden"><div className="h-full bg-[#ff5252]" style={{width:`${Math.max(0,(browserHud?.cores?.shadow ?? 1800)/1800*100)}%`}}/></div></div>
              </div>
              <div className="mt-3 rounded-xl overflow-hidden border-2 border-[#00a85b] bg-[#10251b]">
                <canvas ref={browserCanvasRef} width={1000} height={600} className="block w-full h-auto" style={{touchAction:'none'}} />
              </div>
              <p className="text-xs text-[#9fb0cc] mt-1">Clique no canvas para mover o Guardião para aquele ponto. Minions que chegam à base tiram 8 do núcleo. Torres atacam heróis inimigos a 115 de distância, 28 de dano/s.</p>
              <div className="grid md:grid-cols-[1fr_1.5fr_1fr] gap-3 mt-3">
                <section className="card p-4">
                  <h3 className="font-display font-black text-[#2fe07a]">{browserHud ? `${browserHud.icon} ${browserHud.name}` : 'GUARDIÃO'}</h3>
                  <div className="text-sm mt-2">❤ Vida: {browserHud ? `${browserHud.hp} / ${browserHud.maxHp}` : '—'}</div>
                  <div className="h-2.5 bg-[#222] rounded-full overflow-hidden my-1"><div className="h-full bg-[#ef4444]" style={{width:`${browserHud?Math.max(0,browserHud.hp/browserHud.maxHp*100):100}%`}}/></div>
                  <div className="text-sm">💙 Energia: {browserHud ? `${browserHud.mp} / ${browserHud.maxMp}` : '—'} {browserHud?.shield>0 && <span className="text-[#38e1ff] font-bold">• Escudo {browserHud.shield}</span>}</div>
                  <div className="h-2.5 bg-[#222] rounded-full overflow-hidden my-1"><div className="h-full bg-[#3b82f6]" style={{width:`${browserHud?Math.max(0,browserHud.mp/browserHud.maxMp*100):100}%`}}/></div>
                  <div className="text-sm">⭐ Nível {browserHud?.level ?? 1} · EXP {browserHud?.xp ?? 0} / {browserHud?.xpNeed ?? 100}</div>
                  <div className="text-sm">⚔ Ataque {browserHud?.atk ?? '—'} · 🛡 Defesa {browserHud?.def ?? '—'} {!browserHud?.alive && browserHud && <span className="text-[#ff4d5e] font-bold">• Caído — volta em {Math.ceil(browserHud.respawn)}s</span>}</div>
                  {browserHud?.buffLeft>0 && <div className="text-sm font-black text-[#ff8a2a] mt-1">🔥 FÚRIA DO DRAGÃO — {browserHud.buffLeft}s • +20% ATK • +15% velocidade</div>}
                  <div className="flex gap-1.5 mt-3">
                    {(['Q','W','E','R'] as const).map(k=>{ const cd=browserHud?.cooldowns?.[k] ?? 0; const locked=k==='R'&&(browserHud?.level ?? 1)<6; return <button key={k} onClick={()=>browserUseSkill(k)} disabled={cd>0||locked} className="flex-1 min-h-[58px] rounded-lg border border-[#00a85b] bg-[#18372a] font-black disabled:opacity-40">{k==='Q'?'⚡':k==='W'?'🛡':k==='E'?'💨':'🌟'}<small className="block text-[10px] text-[#9dffc9]">{k}{locked?' · Nv.6':cd>0?` · ${cd.toFixed(1)}s`:''}</small></button>; })}
                  </div>
                  <p className="text-xs text-[#9fb0cc] mt-2">Movimento: WASD ou setas · Ataque: Espaço · Skills: Q / F (=W) / E / R · Clique no mapa move.</p>
                  <button onClick={browserAttack} className="btn-gold w-full mt-2 py-2.5 rounded-xl font-black">⚔ ATACAR</button>
                </section>
                <section className="card p-4">
                  <h3 className="font-display font-black text-[#2fe07a]">📜 REGISTRO DA PARTIDA</h3>
                  <div className="h-[140px] overflow-y-auto text-xs mt-2 space-y-1">{browserLog.length===0?<p className="text-[#9fb0cc]">Aguardando início da partida…</p>:browserLog.map((m,i)=><p key={i} className="[overflow-wrap:anywhere]">› {m}</p>)}</div>
                  <p className="text-xs text-[#9fb0cc] mt-2">Q 45 / 4s · dano ATK×2,2+35 • W 60 / 9s · escudo 22% + cura 8% • E 50 / 8s · dash 65 + ATK×1,6 • R 100 / 65s · área 230 · ATK×4+150 • MP +8/s • Escudo −10/s</p>
                </section>
                <section className="card p-4">
                  <h3 className="font-display font-black text-[#2fe07a]">🎒 LOJA DA COLMEIA</h3>
                  <div className="text-sm mt-1">💰 Ouro: <b>{browserHud?.gold ?? 500}</b> <span className="text-xs text-[#9fb0cc]">(+1/s)</span></div>
                  <div className="mt-2 space-y-2">{BROWSER_ITEMS.map(it=>{ const owned=(browserHud?.inventory ?? []).some((x:any)=>x.id===it.id); return <div key={it.id} className="flex justify-between gap-2 items-center text-sm"><span className="[overflow-wrap:anywhere]">{it.icon} {it.name}<br/><span className="text-xs text-[#9fb0cc]">{it.cost} ouro {it.hp?`· +${it.hp} HP`:''} {it.def?`· +${it.def} DEF`:''} {it.atk?`· +${it.atk} ATK`:''}</span></span><button onClick={()=>browserBuyItem(it.id)} disabled={owned||(browserHud?.gold ?? 0)<it.cost||(browserHud?.inventory?.length ?? 0)>=6} className="btn-gold px-3 py-1.5 rounded-lg text-xs font-black disabled:opacity-40 shrink-0">{owned?'COMPRADO':'COMPRAR'}</button></div>; })}</div>
                  <h3 className="font-display font-black text-[#2fe07a] mt-3 text-sm">ITENS ADQUIRIDOS ({browserHud?.inventory?.length ?? 0}/6)</h3>
                  <div className="text-xs text-[#9fb0cc] mt-1">{browserHud?.inventory?.length?browserHud.inventory.map((i:any)=>`${i.icon} ${i.name}`).join(' · '):'Nenhum item.'}</div>
                </section>
              </div>
              <div className="flex flex-wrap justify-between items-center gap-3 mt-3">
                <div className="grid grid-cols-3 gap-1">
                  <span/><button onClick={()=>browserMove(0,-1)} className="h-10 px-4 rounded-lg bg-[#18372a] border border-[#00a85b] font-black">▲</button><span/>
                  <button onClick={()=>browserMove(-1,0)} className="h-10 px-4 rounded-lg bg-[#18372a] border border-[#00a85b] font-black">◀</button>
                  <button onClick={browserAttack} className="h-10 px-4 rounded-lg bg-[#ffd34d] text-black font-black">⚔</button>
                  <button onClick={()=>browserMove(1,0)} className="h-10 px-4 rounded-lg bg-[#18372a] border border-[#00a85b] font-black">▶</button>
                  <span/><button onClick={()=>browserMove(0,1)} className="h-10 px-4 rounded-lg bg-[#18372a] border border-[#00a85b] font-black">▼</button><span/>
                </div>
                <div className="flex gap-1.5">
                  {(['Q','W','E','R'] as const).map(k=><button key={k} onClick={()=>browserUseSkill(k)} className="px-4 py-2.5 rounded-lg bg-[#18372a] border border-[#00a85b] font-black">{k}</button>)}
                </div>
                <button onClick={()=>{setBrowserPhase('select'); const G=browserGameRef.current; if(G) G.running=false;}} className="btn-ghost px-4 py-2.5 rounded-xl font-bold text-sm">Trocar Guardião</button>
              </div>
              <p className="text-xs text-[#9fb0cc] mt-3">Documentação ≠ Implementação — esta aba reproduz, em React, o HTML único enviado: mesma grade de 10 Guardiões, mesmo canvas 1000×600, mesmas fórmulas, custos, cooldowns, ondas, torres e loja.</p>
            </section>
          )}
          {browserResult && (
            <div className="fixed inset-0 z-50 overflow-y-auto bg-black/80 pt-[max(1rem,var(--safe-area-inset-top))] pb-6">
              <div className="min-h-full flex items-center justify-center px-3">
                <div className="card p-6 sm:p-8 text-center max-w-lg w-full border-2 border-[#2fe07a]">
                  <h2 className="font-display font-black text-3xl">{browserResult.won?'VITÓRIA DA COLMEIA!':'DERROTA'}</h2>
                  <p className="mt-2 text-[#cbd8ee]">{browserResult.won?'O Núcleo inimigo foi destruído.':'Seu Núcleo foi destruído.'}</p>
                  <p className="text-sm text-[#9fb0cc] mt-1">{browserResult.icon} {browserResult.hero} • Tempo {fmt(browserResult.time)} • Nível final {browserResult.level}</p>
                  {browserResult.isMvp ? <div className="mt-3 bg-[#ffd34d] text-black font-black px-4 py-3 rounded-2xl">👑 MVP! Você foi o maior causador de dano do seu time — {browserResult.myDamage} de dano!</div> : <div className="mt-3 bg-[#0a1322] font-bold px-4 py-3 rounded-2xl">MVP do seu time: <b>{browserResult.mvpName}</b> — {browserResult.mvpDmg} de dano. Seu dano: {browserResult.myDamage}.</div>}
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 mt-4 text-left text-sm">{[['Abates (heróis)',browserResult.heroKills],['Minions abatidos',browserResult.minionKills],['Mortes',browserResult.deaths],['Ouro total ganho',browserResult.goldEarned],['Ouro gasto',browserResult.goldSpent],['Dragões do seu time',browserResult.dragonKillsTeam],['Maior dano em um golpe',browserResult.maxHit],['Seu dano total',browserResult.myDamage],['Itens',browserResult.items?.length?browserResult.items.join(', '):'Nenhum']].map(([k,v]:any)=><div key={k} className="bg-[#0a1322] p-3 rounded-xl"><div className="text-[11px] text-[#9fb0cc] font-bold tracking-wide">{k}</div><div className="font-black mt-1 [overflow-wrap:anywhere]">{v}</div></div>)}</div>
                  <div className="flex flex-wrap justify-center gap-2 mt-5"><button onClick={browserPlayAgain} className="btn-gold px-5 py-3 rounded-2xl font-black">🔁 JOGAR DE NOVO (mesmo herói)</button><button onClick={()=>{setBrowserResult(null); setBrowserPhase('select'); const G=browserGameRef.current; if(G) G.running=false;}} className="btn-ghost px-5 py-3 rounded-2xl font-bold">TROCAR GUARDIÃO</button><button onClick={browserGoClans} className="btn-ghost px-5 py-3 rounded-2xl font-bold">VER CLÃS</button><button onClick={browserCopyResult} className="btn-ghost px-5 py-3 rounded-2xl font-bold">📋 COPIAR RESULTADO</button><button onClick={browserNewMatch} className="btn-ghost px-5 py-3 rounded-2xl font-bold">NOVA PARTIDA</button></div>
                  {browserCopyMsg && <p className="text-sm text-[#2fe07a] font-bold mt-3">{browserCopyMsg}</p>}
                  <p className="text-xs text-[#9fb0cc] mt-3">Jogo original inspirado no gênero MOBA, feito para navegador — não é o jogo oficial de Mobile Legends, LoL, Heroes of the Storm ou outros.</p>
                </div>
              </div>
            </div>
          )}
        </main>
      )}

      {screen==='clas' && (
        <main className="max-w-7xl mx-auto px-3 sm:px-5 py-5">
          <span className="chip bg-[#123a22] text-[#2fe07a]">SISTEMA DE CLÃS • RPG • 5 CLÃS JOGÁVEIS</span>
          <h1 className="font-display font-black text-3xl sm:text-5xl mt-2 leading-none">ESCOLHA SEU<br/><span style={{color:activeClan.color}}>CLÃ</span></h1>
          <p className="text-[#cbd8ee] mt-3 max-w-3xl">Cada clã tem sua lógica RPG, vantagem, fraqueza e bônus próprio. Clique em um clã para selecioná-lo, ver o efeito na fórmula oficial e testar na partida. Jogo original inspirado no gênero MOBA, feito para navegador — não é o jogo oficial de Mobile Legends, LoL, Heroes of the Storm ou outros.</p>
          <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-3 mt-5">{CLANS.map(c=><button key={c.id} onClick={()=>setSelectedClan(c.id)} className={`card overflow-hidden text-left ${selectedClan===c.id?'ring-2 ring-[#ffd34d]':''}`}><img src={c.img} alt={c.name} className="w-full h-52 hero-img"/><div className="p-3"><div className="font-display font-black" style={{color:c.color}}>{c.name}</div><div className="text-xs text-[#9fb0cc]">{c.element}</div><p className="text-sm mt-2 italic">“{c.quote}”</p><div className="text-xs mt-2 font-bold">{selectedClan===c.id?'✓ SELECIONADO — clique para manter':'Clique para selecionar'}</div></div></button>)}</div>
          <section className="card p-5 mt-5 border-2" style={{borderColor:activeClan.color}}>
            <div className="grid lg:grid-cols-[280px_1fr] gap-5"><img src={activeClan.img} alt={activeClan.name} className="w-full h-72 rounded-2xl hero-img"/><div><span className="chip" style={{color:activeClan.color}}>{activeClan.element}</span><h2 className="font-display font-black text-3xl mt-2" style={{color:activeClan.color}}>{activeClan.name}</h2><p className="text-lg italic mt-1">“{activeClan.quote}”</p><p className="mt-2"><b>Lógica RPG:</b> {activeClan.logic}</p><p className="mt-1"><b className="text-[#2fe07a]">Vantagem:</b> {activeClan.advantage}</p><p className="mt-1"><b className="text-[#ff4d5e]">Fraqueza:</b> {activeClan.weakness}</p><p className="mt-1"><b className="text-[#ffd34d]">Bônus — {activeClan.bonusName}:</b> {activeClan.bonusDesc}</p><p className="mt-2"><b>Heróis do clã:</b> {activeClan.heroes.join(' • ')}</p><div className="flex flex-wrap gap-2 mt-4"><button onClick={()=>{const h=HEROES.find(x=>x.name===activeClan.heroes[0]); if(h){setSelected(h); setDetail(h);} startMatch();}} className="btn-gold px-5 py-3 rounded-2xl font-black">▶ TESTAR CLÃ NA PARTIDA</button><button onClick={()=>setScreen('cenario3d')} className="btn-ghost px-5 py-3 rounded-2xl font-bold">Ver boneco 3D →</button></div><p className="text-xs text-[#9fb0cc] mt-2">Na partida, o clã selecionado ajusta vida, dano, defesa e cura do seu herói — e ativa o bônus do clã (Escudo de Maré, Semente, Véu Roxo, Fúria e revive da ALICE).</p></div></div>
            <div className="card p-4 mt-4 bg-[#0a1322]"><h3 className="font-display font-black">FÓRMULA OFICIAL COM O BÔNUS DO CLÃ</h3><p className="text-sm text-[#9fb0cc]">D = max(0, A × (1 − R) − B) • Exemplo: A = 100, R base = 0.3, B base = 10</p><div className="grid sm:grid-cols-3 gap-3 mt-3 text-center"><div className="bg-[#070b12] p-3 rounded-xl"><div className="text-xs">A / R / B APLICADOS</div><div className="font-black text-lg">{(100*activeClan.atkFactor).toFixed(0)} / {Math.min(0.9,0.3*activeClan.rFactor).toFixed(2)} / {(10+activeClan.bAdd).toFixed(1)}</div></div><div className="bg-[#070b12] p-3 rounded-xl"><div className="text-xs">D ANTES DO CLÃ</div><div className="font-display font-black text-3xl">60.0</div></div><div className="bg-[#070b12] p-3 rounded-xl border border-[#ffd34d]"><div className="text-xs">D DEPOIS DO CLÃ</div><div className="font-display font-black text-3xl text-[#ffd34d]">{Math.max(0,100*activeClan.atkFactor*(1-Math.min(0.9,0.3*activeClan.rFactor))-(10+activeClan.bAdd)).toFixed(1)}</div></div></div><p className="text-sm mt-3">Exemplo lido como atacante do clã: DOLA e ALICE batem mais leve (A 85), NEXUS ainda mais protegido (B 12.5), MINI e CHAT batem mais forte (A 130). Quando o clã defende, o R maior de DOLA e o B maior de NEXUS reduzem o dano sofrido.</p></div>
          </section>
          <section className="mt-8"><h2 className="font-display font-black text-2xl">TABELA COMPARATIVA — VANTAGENS E FRAQUEZAS</h2><div className="card p-2 sm:p-4 mt-3 overflow-x-auto"><table className="w-full text-left min-w-[720px]"><thead><tr className="text-[#9fb0cc] text-xs tracking-widest"><th className="py-2 px-2">CLÃ</th><th>ELEMENTO</th><th>VANTAGEM</th><th>FRAQUEZA</th><th>BÔNUS</th><th>HERÓIS</th></tr></thead><tbody>{CLANS.map(c=><tr key={c.id} className="border-t border-[#1e304f] align-top"><td className="py-3 px-2 font-black" style={{color:c.color}}>{c.name}</td><td className="py-3 px-2">{c.element}</td><td className="py-3 px-2 text-sm">{c.advantage}</td><td className="py-3 px-2 text-sm">{c.weakness}</td><td className="py-3 px-2 text-sm"><b>{c.bonusName}</b> — {c.bonusDesc}</td><td className="py-3 px-2 text-sm">{c.heroes.join(', ')}</td></tr>)}</tbody></table></div></section>
          <section className="mt-8"><h2 className="font-display font-black text-2xl">TRIÂNGULO DE COUNTER — QUEM VENCE QUEM</h2><p className="text-[#9fb0cc] mt-1">Siga as setas: o clã da esquerda vence o da direita.</p><div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-3 mt-4">{CLAN_COUNTERS.map((ct,i)=><div key={i} className="card p-4 text-center"><div className="font-display font-black" style={{color:clanById(ct.winner.toLowerCase()).color}}>{ct.winner}</div><div className="text-2xl my-1">↓ vence ↓</div><div className="font-display font-black" style={{color:clanById(ct.loser.toLowerCase()).color}}>{ct.loser}</div><p className="text-sm text-[#9fb0cc] mt-2">{ct.reason}</p><div className="text-xs mt-2 font-bold">DOLA → CHAT → ALICE → NEXUS → MINI → DOLA</div></div>)}</div></section>
        </main>
      )}

      {screen==='cenario3d' && (
        <main className="max-w-7xl mx-auto px-3 sm:px-5 py-5">
          <span className="chip bg-[#123a22] text-[#2fe07a]">CENÁRIO 3D • BONECOS QUE SE MEXEM • TODAS AS FOTOS</span>
          <h1 className="font-display font-black text-3xl sm:text-5xl mt-2 leading-none">CENÁRIO <span className="text-[#2fe07a]">3D</span></h1>
          <p className="text-[#cbd8ee] mt-3 max-w-3xl">Todas as artes colecionáveis e todos os heróis viraram bonecos 3D: eles balançam, giram, respiram e caminham pelo cenário. Toque em um boneco para destacá-lo, pause a animação ou gire o palco. Na partida, aperte <b>MODO 3D</b> para ver os mesmos bonecos se mexendo no campo.</p>
          <section className="card p-4 sm:p-5 mt-5 border-2 border-[#2fe07a]/50">
            <div className="flex flex-wrap justify-between gap-3 items-center"><div><span className="chip bg-[#123a22] text-[#2fe07a]">ARENA CRYPY • PENDÊNCIA ANTERIOR • LÓGICA REAL MOBA</span><h2 className="font-display font-black text-2xl mt-2">ARENA 3D — ISOMÉTRICA INTERATIVA</h2><p className="text-sm text-[#9fb0cc]">Chão, 3 rotas, rio, 2 bases, 6 torres, selva, cristal e dragão. Clique em 2 bonecos para lutar. Jogo original inspirado no gênero MOBA, feito para navegador — não é o jogo oficial de Mobile Legends, LoL, Heroes of the Storm ou outros.</p></div><span className="chip bg-[#0a1322]">⏱ {fmt(arenaTime)} • Onda {arenaWave} • {arenaRunning?'▶ AO VIVO':'⏸ PAUSADO'}</span></div>
            <div className="flex flex-wrap gap-2 mt-3"><button onClick={()=>setArenaCam(c=>c==='isometrica'?'topo':'isometrica')} className="btn-gold px-4 py-2 rounded-xl font-black text-sm">{arenaCam==='isometrica'?'TOPO':'ISOMÉTRICA'}</button><button onClick={()=>setArenaRot(r=>r+30)} className="btn-ghost px-4 py-2 rounded-xl font-bold text-sm">⟳ GIRAR CÂMERA</button><button onClick={()=>setArenaZoom(z=>Math.min(1.6,z+0.2))} className="btn-ghost px-4 py-2 rounded-xl font-bold text-sm">ZOOM +</button><button onClick={()=>setArenaZoom(z=>Math.max(0.7,z-0.2))} className="btn-ghost px-4 py-2 rounded-xl font-bold text-sm">ZOOM −</button><button onClick={()=>setArenaCam('topo')} className="btn-ghost px-4 py-2 rounded-xl font-bold text-sm">TOPO</button><button onClick={()=>setArenaCam('isometrica')} className="btn-ghost px-4 py-2 rounded-xl font-bold text-sm">ISOMÉTRICA</button><button onClick={()=>setArenaMode3D(v=>!v)} className="btn-gold px-4 py-2 rounded-xl font-black text-sm">MODO 3D: {arenaMode3D?'LIGADO':'DESLIGADO'}</button><button onClick={()=>setArenaAnimate(v=>!v)} className="btn-ghost px-4 py-2 rounded-xl font-bold text-sm">ANIMAR TODOS: {arenaAnimate?'ON':'OFF'}</button><button onClick={()=>setArenaRunning(v=>!v)} className="btn-gold px-4 py-2 rounded-xl font-black text-sm">{arenaRunning?'⏸ PAUSAR ARENA':'▶ INICIAR ARENA'}</button><button onClick={arenaReset} className="btn-ghost px-4 py-2 rounded-xl font-bold text-sm">↺ REINICIAR</button></div>
            <div className="relative mt-4 h-[340px] sm:h-[420px] rounded-2xl overflow-hidden border border-[#26395a] bg-gradient-to-br from-[#0d3320] via-[#0e2a1e] to-[#1a0e2e]" style={{perspective:'900px'}}>
              <div className="absolute inset-0 transition-transform" style={{transform:`scale(${arenaZoom}) rotate(${arenaRot}deg) ${arenaCam==='isometrica'?'rotateX(38deg)':''} ${arenaMode3D?'':'rotateX(0deg)'}`,transformOrigin:'center'}}>
                <div className="absolute inset-x-0 top-[48%] h-[4%] bg-[#1a6cff] rotate-[-8deg] opacity-80" />
                <div className="absolute left-[4%] top-[8%] w-[14%] h-[14%] rounded-xl bg-[#1a4cff]/70 text-center text-[10px] font-black pt-2">BASE AZUL</div>
                <div className="absolute right-[4%] bottom-[8%] w-[14%] h-[14%] rounded-xl bg-[#ff2d3a]/70 text-center text-[10px] font-black pt-2">BASE VERMELHA</div>
                <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 text-center"><button onClick={()=>{setArenaDragon(d=>Math.max(0,d-500)); arenaLogPush(`Dragão sofreu 500. HP: ${Math.max(0,arenaDragon-500)}`);}} className="bg-[#ffd34d] text-black px-2 py-1 rounded-full text-[11px] font-black">🐉 DRAGÃO {arenaDragon}</button><div className="text-[10px] font-bold mt-1">CRISTAL AZUL {arenaCrystal.blue} • CRISTAL VERMELHO {arenaCrystal.red}</div><div className="flex gap-1 justify-center mt-1"><button onClick={()=>arenaHitCrystal('blue')} className="bg-[#2b7bff] px-2 py-1 rounded-full text-[10px] font-black">ATACAR CRISTAL AZUL</button><button onClick={()=>arenaHitCrystal('red')} className="bg-[#ff4d5e] px-2 py-1 rounded-full text-[10px] font-black">ATACAR CRISTAL VERMELHO</button></div></div>
                <div className="absolute left-[8%] top-[45%] text-[10px] font-bold bg-black/60 px-2 py-1 rounded">🌿 SELVA</div>
                <div className="absolute right-[8%] top-[45%] text-[10px] font-bold bg-black/60 px-2 py-1 rounded">🌿 SELVA</div>
                {arenaTowers.map(t=><div key={t.id} className="absolute text-center" style={{left:`${t.team==='blue'?10+t.id*7:62+(t.id-4)*7}%`,top:`${t.team==='blue'?72-(t.id-1)*8:18+(t.id-4)*8}%`}}><div className="text-[10px] font-black bg-black/60 px-1 rounded">{t.team==='blue'?'🗼':'🗼'} {t.hp}</div><div className="w-10 h-2 bg-black/70 mx-auto rounded"><div className="h-full bg-[#ffd34d]" style={{width:`${t.hp/t.maxHp*100}%`}}/></div></div>)}
                {arenaDolls.map(d=>(
                  <button key={d.id} onClick={()=>arenaSelectDoll(d)} className="absolute text-center" style={{left:`${d.x}%`,top:`${d.y}%`,transform:`translate(-50%,-50%) ${d.jumping?'translateY(-18px)':''}`,zIndex:10}}>
                    <div className="mx-auto w-10 h-3 rounded-full bg-black/50 blur-[1px]" />
                    <div className={`w-16 h-20 sm:w-20 sm:h-24 rounded-2xl overflow-hidden border-2 ${arenaSelected.includes(d.id)?'border-[#ffd34d]':'border-white/30'} ${arenaAnimate?(d.walking?'doll-bob':'doll-idle'):''} ${arenaMode3D?'shadow-[0_10px_24px_rgba(0,0,0,.6)]':''}`} style={{transform:d.jumping?'scale(1.1)':undefined}}><img src={d.img} alt={d.name} className="w-full h-full object-cover"/></div>
                    <div className="text-[11px] font-black mt-1" style={{color:d.color}}>{d.name} {d.dead?`💀 ${d.respawn}s`:''}</div>
                    <div className="w-16 h-2 bg-black/70 mx-auto rounded"><div className="h-full bg-[#2fe07a]" style={{width:`${d.hp/d.maxHp*100}%`}}/></div>
                    <div className="text-[10px] font-bold">HP {Math.round(d.hp)}/{d.maxHp} • Nv {d.level} • {d.gold} ouro</div>
                    <div className="text-[9px] font-bold text-[#ffd34d]">D = max(0, A×(1−R)−B)</div>
                  </button>
                ))}
              </div>
              <div className="absolute bottom-2 left-2 bg-black/70 px-2 py-1 rounded-full text-[11px] font-bold">Câmera: {arenaCam} • Zoom {arenaZoom.toFixed(1)}× • Rotação {arenaRot}° • 3D {arenaMode3D?'ON':'OFF'}</div>
            </div>
            <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-2 mt-4">{arenaDolls.map(d=><div key={d.id} className="card p-3"><b style={{color:d.color}}>{d.name}</b><span className="text-xs text-[#9fb0cc]"> • {clanById(d.clanId).name} • {d.team==='blue'?'AZUL':'VERMELHO'}</span><p className="text-xs mt-1">ATK {d.atk} • DEF {d.def} • Nv {d.level} • XP {d.xp} • Itens {d.items.length}/6</p><p className="text-xs">{d.items.join(', ')||'Sem itens'}</p><div className="flex gap-1 mt-2">{[0,1,2,3].map(i=><button key={i} onClick={()=>arenaUseSkill(d.id,i)} className={`flex-1 py-1.5 rounded-lg text-[11px] font-black ${i===3&&d.level<6?'bg-[#16233a] text-[#9fb0cc]':'bg-[#ffd34d] text-black'}`}>{['Q','W','E','R'][i]} {d.cds[i]>0?`${d.cds[i]}s`:i===3&&d.level<6?'🔒 Nv6':i===0?'3-5s':i===1?'6-10s':i===2?'8-12s':'60-90s'}</button>)}</div><div className="flex gap-1 mt-1"><button onClick={()=>{setArenaDolls(p=>p.map(x=>x.id===d.id?{...x,jumping:true}:x)); setTimeout(()=>setArenaDolls(p=>p.map(x=>({...x,jumping:false}))),450); arenaLogPush(`${d.name} pulou!`);}} className="flex-1 bg-[#16233a] py-1 rounded-lg text-[11px] font-bold">⤒ PULAR</button><button onClick={()=>{setArenaDolls(p=>p.map(x=>x.id===d.id?{...x,walking:true,x:Math.max(5,Math.min(92,x.x+6))}:x));}} className="flex-1 bg-[#16233a] py-1 rounded-lg text-[11px] font-bold">→ ANDAR</button><button onClick={()=>setArenaRot(r=>r+90)} className="flex-1 bg-[#16233a] py-1 rounded-lg text-[11px] font-bold">⟳ GIRAR</button></div></div>)}</div>
            <div className="grid md:grid-cols-2 gap-3 mt-4"><div className="card p-4"><h3 className="font-display font-black">🛒 LOJA DA ARENA — ATÉ 6 ITENS • OURO SEPARADO DO CCG</h3><p className="text-xs text-[#9fb0cc]">Selecione um boneco na arena e compre para ele.</p><div className="flex flex-wrap gap-2 mt-3">{[{name:'Lâmina da Colmeia',price:900,atk:45,def:0,hp:0},{name:'Escudo da Cripta',price:950,atk:0,def:55,hp:220},{name:'Botas do Vento',price:550,atk:0,def:0,hp:0},{name:'Coração do Nexus',price:1400,atk:0,def:40,hp:450}].map(it=><button key={it.name} onClick={()=>arenaBuy(it)} className="btn-ghost px-3 py-2 rounded-xl text-xs font-bold">{it.name} — {it.price} ouro</button>)}</div><p className="text-xs mt-2 font-bold">{arenaShopMsg||'Escolha um boneco e um item.'}</p></div><div className="card p-4"><h3 className="font-display font-black">📜 LOG DE COMBATE AO VIVO</h3><ul className="text-xs space-y-1 mt-2">{arenaLog.map((l,i)=><li key={i} className="bg-[#0a1322] px-2 py-1.5 rounded-lg [overflow-wrap:anywhere]">{l}</li>)}</ul><p className="text-xs text-[#9fb0cc] mt-2">Bots: escolhem rota, atacam, recuam com HP &lt; 30%, usam QWER com cooldown. Minions andam pela rota. Clãs aplicam vantagem / fraqueza na fórmula.</p></div></div>
          </section>
          <div className="flex flex-wrap gap-2 mt-4"><button onClick={()=>setDollPaused(v=>!v)} className="btn-gold px-4 py-2.5 rounded-xl font-black text-sm">{dollPaused?'▶ RETOMAR ANIMAÇÃO':'⏸ PAUSAR BONECOS'}</button><button onClick={()=>setStageSpin(v=>!v)} className="btn-ghost px-4 py-2.5 rounded-xl font-bold text-sm">{stageSpin?'Parar giro do palco':'⟳ Girar palco 3D'}</button><button onClick={()=>setScreen('clas')} className="btn-ghost px-4 py-2.5 rounded-xl font-bold text-sm">Ir para CLÃS / RPG →</button></div>
          <section className="card overflow-hidden mt-5">
            <div className="stage-3d relative h-[380px] sm:h-[440px] overflow-hidden bg-gradient-to-b from-[#0a1a3a] via-[#0d3320] to-[#1a0e2e]">
              <div className="absolute inset-x-0 bottom-0 h-24 bg-[#0a2418] border-t-4 border-[#ffd34d]/60" style={{transform:'rotateX(55deg)',transformOrigin:'top'}} />
              <div className="absolute left-1/2 top-6 -translate-x-1/2 bg-black/60 px-4 py-2 rounded-full font-display font-black text-xs sm:text-sm tracking-widest">🏟 ARENA CRYPY • CENÁRIO 3D • {dollPaused?'PAUSADO':'AO VIVO'}</div>
              <div className={`absolute inset-0 flex items-end justify-center gap-2 sm:gap-4 pb-14 px-3 stage-3d-inner ${stageSpin?'doll-spin':''}`} style={{animationPlayState:dollPaused?'paused':'running'}}>
                {CLANS.map((c,i)=><button key={c.id} onClick={()=>{setDollFocus(c.id); setSelectedClan(c.id);}} className="text-center shrink-0" style={{animationPlayState:dollPaused?'paused':'running'}}><div className={`doll-idle mx-auto w-20 h-28 sm:w-28 sm:h-40 ${dollFocus===c.id?'ring-2 ring-[#ffd34d] rounded-2xl':''}`} style={{animationDelay:`${i*0.25}s`,animationPlayState:dollPaused?'paused':'running'}}><img src={c.img} alt={c.name} className="w-full h-full object-cover rounded-2xl border-2" style={{borderColor:c.color}}/></div><div className="font-black text-[11px] sm:text-xs mt-1" style={{color:c.color}}>{c.name}</div></button>)}
              </div>
              <div className="absolute bottom-2 left-0 right-0 h-16 pointer-events-none"><div className="doll-walk absolute bottom-1 w-12 h-16" style={{animationPlayState:dollPaused?'paused':'running'}}><img src={focusClan.img} alt={focusClan.name} className="w-full h-full object-cover rounded-xl border-2 border-[#ffd34d]"/></div></div>
              <div className="absolute bottom-3 left-1/2 -translate-x-1/2 bg-black/70 px-3 py-1 rounded-full text-xs font-bold">Em destaque: {focusClan.name} — “{focusClan.quote}”</div>
            </div>
            <div className="p-4 flex flex-wrap gap-2 justify-between items-center"><p className="text-sm">Boneco em destaque: <b style={{color:focusClan.color}}>{focusClan.name}</b> • {focusClan.element} • Bônus: {focusClan.bonusName}</p><button onClick={()=>{const h=HEROES.find(x=>x.name===focusClan.heroes[0]); if(h){setSelected(h); setDetail(h);} startMatch();}} className="btn-gold px-5 py-3 rounded-2xl font-black text-sm">▶ JOGAR COM {focusClan.name} EM 3D</button></div>
          </section>
          <section className="mt-8"><h2 className="font-display font-black text-2xl">TODOS OS BONECOS 3D — {HEROES.length} HERÓIS</h2><p className="text-[#9fb0cc]">Cada card é um boneco: ele balança sem parar. Clique para jogar com ele.</p><div className="grid grid-cols-3 sm:grid-cols-4 lg:grid-cols-6 gap-3 mt-4">{HEROES.map((h,i)=>{const clan=clanForHero(h.name); return <button key={h.id} onClick={()=>{setSelected(h); setDetail(h); startMatch();}} className="card overflow-hidden text-left"><div className="overflow-hidden bg-[#0a1322]"><img src={h.img} alt={h.name} className="w-full h-36 sm:h-44 hero-img doll-bob" style={{animationDelay:`${(i%10)*0.15}s`,animationPlayState:dollPaused?'paused':'running'}}/></div><div className="p-2"><div className="font-display font-black text-xs sm:text-sm leading-tight [overflow-wrap:anywhere]">{h.name}</div><div className="text-[11px] text-[#9fb0cc]">{h.role}</div>{clan && <div className="text-[11px] font-black" style={{color:clan.color}}>◆ {clan.name}</div>}</div></button>;})}</div></section>
          <section className="mt-8"><h2 className="font-display font-black text-2xl">MAPAS EM 3D</h2><div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3 mt-3">{GAME_MAPS.map(m=><div key={m.id} className="card overflow-hidden"><div className="overflow-hidden"><img src={m.img} alt={m.id} className="w-full h-40 hero-img doll-idle" style={{animationPlayState:dollPaused?'paused':'running'}}/></div><div className="p-3"><b className="font-display">{m.id}</b><p className="text-xs text-[#9fb0cc]">{m.mode} • {m.lanes}</p><button onClick={()=>startMap(m.id)} className="btn-gold w-full mt-2 py-2 rounded-xl font-black text-sm">Jogar neste mapa 3D</button></div></div>)}</div></section>
          <div className="card p-4 mt-6"><b>Como ver os bonecos na partida:</b><p className="text-[#cbd8ee] mt-1">Entre em qualquer partida e aperte o botão <b>MODO 3D</b> (ou a tecla 3). Os heróis passam a ser bonecos que balançam, inclinam e caminham pelo campo 3D. Use CÂMERA: Topo / Inclinada / Atrás do Herói para trocar o ângulo.</p><button onClick={startMatch} className="btn-gold px-5 py-3 rounded-2xl font-black mt-3">▶ ENTRAR NA PARTIDA 3D</button></div>
        </main>
      )}

      {screen==='moba' && (
        <main className="max-w-7xl mx-auto px-3 sm:px-5 py-5">
          <span className="chip bg-[#123a22] text-[#2fe07a]">LÓGICA REAL DE GAME MOBA • SERVIDOR AUTORITATIVO • TICK A TICK</span>
          <h1 className="font-display font-black text-3xl sm:text-5xl mt-2 leading-none">MOBA <span className="text-[#2fe07a]">REAL</span></h1>
          <p className="text-[#cbd8ee] mt-3 max-w-3xl">Não é só matar: é last-hit, visão, aggro, timer e decisão. Ligue ou desligue cada regra abaixo — a próxima partida jogável usa exatamente o que estiver ligado. Jogo original inspirado no gênero MOBA, feito para navegador — não é o jogo oficial de Mobile Legends, LoL, Heroes of the Storm ou outros.</p>
          <div className="grid md:grid-cols-2 gap-4 mt-6">{MOBA_RULES.map((r,i)=>{const keys=['towerAggro','lastHit','fog','recallInterrupt','respawnScale','jungleTimers','manaCost','formula'] as const; const key=keys[i]; const on=key==='formula'?true:(mobaSettings as any)[key]; return <div key={r.title} className="card p-5"><div className="flex justify-between gap-3"><h2 className="font-display font-black text-lg">{r.title}</h2>{key!=='formula'?<button onClick={()=>setMobaSettings(s=>({...s,[key]:!on} as any))} className={`shrink-0 px-3 py-1.5 rounded-full text-xs font-black ${on?'bg-[#2fe07a] text-black':'bg-[#16233a]'}`}>{on?'LIGADO':'DESLIGADO'}</button>:<span className="chip bg-[#ffd34d] text-black shrink-0">SEMPRE ON</span>}</div><p className="text-[#cbd8ee] mt-2">{r.detail}</p><p className="text-sm mt-2 text-[#ffd34d] font-bold">Na partida: {r.on}</p></div>;})}</div>
          <section className="card p-5 mt-6"><h2 className="font-display font-black text-xl">LOOP DO SERVIDOR — O QUE ACONTECE A CADA TICK</h2><div className="flex flex-wrap items-center gap-2 mt-3">{['1. Recebe intenção (mover / skill / atacar)','2. Valida posição, mana e cooldown','3. Resolve dano com D = max(0, A(1−R)−B)','4. Atualiza aggro, visão e timers','5. Envia estado para todos (20 ticks/s)','6. Cliente só desenha e prevê'].map((s,i)=><span key={s} className="flex items-center gap-2"><span className="bg-[#16233a] border border-[#2d4a78] px-3 py-2 rounded-full font-bold text-sm">{s}</span>{i<5 && <span className="text-[#ffd34d] font-black">→</span>}</span>)}</div><p className="text-sm text-[#9fb0cc] mt-3">Regra de ouro: o cliente nunca decide dano, ouro ou morte. Se o cliente mentir, o servidor descarta.</p></section>
          <section className="grid md:grid-cols-3 gap-4 mt-4"><div className="card p-5"><h3 className="font-display font-black">OURO — LAST-HIT</h3><ul className="text-sm mt-2 space-y-1"><li>Minion: +20 só para o golpe final</li><li>Herói: +150 para quem matou</li><li>Assistência: +80 para quem ajudou</li><li>Torre: +200 para o time</li><li>XP perto da morte é dividida</li></ul></div><div className="card p-5"><h3 className="font-display font-black">TIMERS REAIS</h3><ul className="text-sm mt-2 space-y-1"><li>Minions: a cada 30s</li><li>Monstros da selva: renascem em 45s</li><li>Dragão: aparece aos 5:00</li><li>Respawn: 5s + 2s × nível</li><li>Recall: 3s, cancelado por dano</li></ul></div><div className="card p-5"><h3 className="font-display font-black">VISÃO</h3><ul className="text-sm mt-2 space-y-1"><li>Visão do time: 260 de alcance</li><li>Bush: esconde até 120 de alcance</li><li>Torre vê 260 ao redor</li><li>Sem visão, inimigo some</li><li>Use o mato para emboscar</li></ul></div></section>
          <div className="flex flex-wrap gap-2 mt-6"><button onClick={startMatch} className="btn-gold px-6 py-3.5 rounded-2xl font-black">▶ JOGAR COM ESSAS REGRAS</button><button onClick={()=>setMobaSettings({fog:true,towerAggro:true,lastHit:true,recallInterrupt:true,respawnScale:true,jungleTimers:true,manaCost:true})} className="btn-ghost px-5 py-3 rounded-2xl font-bold">Ligar todas as regras reais</button></div>
        </main>
      )}

      {screen==='engines' && (
        <main className="max-w-7xl mx-auto px-3 sm:px-5 py-5">
          <span className="chip bg-[#123a22] text-[#2fe07a]">MOTORES GRÁFICOS REAIS • PLUGINS REAIS • STACK DE PRODUÇÃO</span>
          <h1 className="font-display font-black text-3xl sm:text-5xl mt-2 leading-none">MOTORES &<br/><span className="text-[#2fe07a]">PLUGINS REAIS</span></h1>
          <p className="text-[#cbd8ee] mt-3 max-w-3xl">Estes são motores e plugins que existem de verdade e que um MOBA real usa. Escolha um motor para ver linguagem, render, rede, licença, plugins e meta de performance. A escolha recomendada para o CRYPY-LEGENDS é Unity 6000 + URP + Fish-Net.</p>
          <div className="flex flex-wrap gap-2 mt-5">{REAL_ENGINES.map(e=><button key={e.id} onClick={()=>setSelectedEngine(e.id)} className={`px-4 py-2.5 rounded-full font-black text-sm ${selectedEngine===e.id?'bg-[#ffd34d] text-black':'bg-[#16233a]'}`}>{e.name}</button>)}</div>
          <section className="card p-5 mt-4 border-2 border-[#ffd34d]/50"><div className="flex flex-wrap justify-between gap-3"><div><h2 className="font-display font-black text-2xl">{activeEngine.name}</h2><p className="text-[#9fb0cc]">{activeEngine.bestFor}</p></div><span className="chip bg-[#123a22] text-[#2fe07a]">RECOMENDADO: {activeEngine.id==='unity'?'SIM — STACK OFICIAL':'ALTERNATIVA REAL'}</span></div><div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3 mt-4 text-sm">{[['LINGUAGEM',activeEngine.lang],['RENDER',activeEngine.render],['REDE',activeEngine.net],['LICENÇA',activeEngine.license]].map(([k,v])=><div key={k} className="bg-[#0a1322] p-3 rounded-xl"><div className="text-xs tracking-widest text-[#9fb0cc] font-bold">{k}</div><b className="block mt-1 [overflow-wrap:anywhere]">{v}</b></div>)}</div><div className="grid md:grid-cols-2 gap-4 mt-4"><div><h3 className="font-display font-black text-[#2fe07a]">PRÓS</h3><ul className="mt-2 space-y-1 text-sm">{activeEngine.pros.map(p=><li key={p}>✓ {p}</li>)}</ul></div><div><h3 className="font-display font-black text-[#ff4d5e]">CONTRAS</h3><ul className="mt-2 space-y-1 text-sm">{activeEngine.cons.map(p=><li key={p}>• {p}</li>)}</ul></div></div><div className="mt-4"><h3 className="font-display font-black">PLUGINS DESTE MOTOR</h3><div className="flex flex-wrap gap-2 mt-2">{activeEngine.plugins.map(p=><span key={p} className="chip bg-[#0a1322] text-[#ffd34d]">{p}</span>)}</div></div><p className="mt-3 font-bold">Meta de performance: {activeEngine.perf}</p></section>
          <section className="mt-8"><h2 className="font-display font-black text-2xl">COMPARAÇÃO RÁPIDA</h2><div className="card p-2 sm:p-4 mt-3 overflow-x-auto"><table className="w-full text-left min-w-[640px]"><thead><tr className="text-[#9fb0cc] text-xs tracking-widest"><th className="py-2 px-2">MOTOR</th><th>LINGUAGEM</th><th>RENDER</th><th>REDE</th><th>MELHOR PARA</th></tr></thead><tbody>{REAL_ENGINES.map(e=><tr key={e.id} className="border-t border-[#1e304f]"><td className="py-3 px-2 font-black">{e.name}</td><td>{e.lang}</td><td>{e.render}</td><td>{e.net}</td><td>{e.bestFor}</td></tr>)}</tbody></table></div></section>
          <section className="mt-8"><h2 className="font-display font-black text-2xl">STACK RECOMENDADO — CRYPY-LEGENDS</h2><div className="card p-5 mt-3"><div className="flex flex-wrap items-center gap-2">{['Unity 6000 + URP','Fish-Net (netcode)','GAS-like em C# (habilidades)','FMOD (áudio)','Nakama (lobby/ranked)','Addressables (skins/mapas)'].map((s,i,a)=><span key={s} className="flex items-center gap-2"><span className="bg-[#16233a] border border-[#2d4a78] px-3 py-2 rounded-full font-bold text-sm">{s}</span>{i<a.length-1 && <span className="text-[#ffd34d] font-black">→</span>}</span>)}</div><p className="text-[#cbd8ee] mt-3">PC e mobile com o mesmo projeto. URP no mobile, HDRP opcional no PC. Servidor autoritativo valida tudo. Skins, mapas e bonecos 3D entram por Addressables, sem rebuild do jogo inteiro.</p></div></section>
          <section className="mt-8"><h2 className="font-display font-black text-2xl">PLUGINS REAIS — O QUE CADA UM RESOLVE</h2><div className="flex flex-wrap gap-2 mt-3">{['Todos','REDE / MULTIPLAYER','HABILIDADES','IA / BOTS','ÁUDIO','ANIMAÇÃO / VFX','BACKEND / RANKED','ANTI-CHEAT'].map(c=><button key={c} onClick={()=>setPluginCat(c)} className={`px-3 py-1.5 rounded-full text-xs font-bold ${pluginCat===c?'bg-[#ffd34d] text-black':'bg-[#16233a]'}`}>{c}</button>)}</div><div className="grid md:grid-cols-2 gap-3 mt-4">{REAL_PLUGINS.filter(p=>pluginCat==='Todos'||p.cat===pluginCat).map(p=><div key={p.name} className="card p-4"><span className="chip bg-[#0a1322] text-[#ffd34d]">{p.cat}</span><div className="font-display font-black mt-2">{p.name}</div><p className="text-sm text-[#cbd8ee] mt-1">{p.what}</p><p className="text-sm text-[#9fb0cc] mt-1"><b className="text-white">No CRYPY:</b> {p.use}</p></div>)}</div></section>
          <section className="mt-8"><span className="chip bg-[#ffd34d] text-black">PENDÊNCIA ANTERIOR • MOTOR OFICIAL</span><h2 className="font-display font-black text-2xl mt-2">UNITY URP — MOTOR OFICIAL + PLUGINS</h2><p className="text-[#9fb0cc] mt-1">Unity URP é o motor oficial do CRYPY-LEGENDS. Unreal 5 é a alternativa. Jogo original inspirado no gênero MOBA, feito para navegador — não é o jogo oficial de Mobile Legends, LoL, Heroes of the Storm ou outros.</p>
            <div className="grid md:grid-cols-2 gap-3 mt-4"><div className="card p-4 border-2 border-[#ffd34d]/50"><h3 className="font-display font-black">UNITY URP — OFICIAL</h3><ul className="text-sm mt-2 space-y-1"><li>• URP — render leve, 60 FPS</li><li>• Cinemachine — câmeras de arena</li><li>• Input System — teclado, mouse, toque</li><li>• NavMesh — bots e minions</li><li>• Shader Graph — cristais e energia</li><li>• VFX Graph — ultimates</li><li>• Timeline — abertura e vitória</li><li>• Addressables — skins e mapas</li><li>• Netcode for GameObjects — servidor autoritativo</li></ul></div><div className="card p-4"><h3 className="font-display font-black">UNREAL 5 — ALTERNATIVA</h3><ul className="text-sm mt-2 space-y-1"><li>• Niagara — VFX de ultimates</li><li>• Lumen — iluminação dinâmica</li><li>• Nanite — geometria detalhada</li><li>• Chaos — física e destruição</li><li>• MetaHuman — personagens cinemáticos</li></ul><h3 className="font-display font-black mt-4">FERRAMENTAS</h3><ul className="text-sm mt-2 space-y-1"><li>• Blender — modelagem 3D</li><li>• Substance 3D Painter — texturas</li><li>• Krita / GIMP — arte 2D</li><li>• ArmorPaint — pintura de materiais</li><li>• FMOD — áudio adaptativo</li><li>• Mixamo — animação de protótipo</li></ul></div></div>
            <div className="card p-2 sm:p-4 mt-4 overflow-x-auto"><table className="w-full text-left min-w-[720px]"><thead><tr className="text-[#9fb0cc] text-xs tracking-widest"><th className="py-2 px-2">MOTOR</th><th>USO</th><th>PLUGIN</th><th>PARA QUE SERVE</th></tr></thead><tbody>{ENGINE_TABLE.map((r,i)=><tr key={i} className="border-t border-[#1e304f]"><td className="py-2 px-2 font-bold">{r.motor}</td><td className="py-2 px-2 text-sm">{r.uso}</td><td className="py-2 px-2 font-black text-[#ffd34d]">{r.plugin}</td><td className="py-2 px-2 text-sm">{r.para}</td></tr>)}</tbody></table></div>
            <div className="card p-4 mt-4"><h3 className="font-display font-black">✅ CHECKLIST — PROTÓTIPO WEB vs BUILD UNITY</h3><div className="overflow-x-auto"><table className="w-full text-left min-w-[560px]"><thead><tr className="text-[#9fb0cc] text-xs tracking-widest"><th className="py-2">ITEM</th><th>PROTÓTIPO WEB</th><th>BUILD UNITY</th></tr></thead><tbody>{PROTOTYPE_CHECKLIST.map((r,i)=><tr key={i} className="border-t border-[#1e304f]"><td className="py-2 pr-2 text-sm font-bold">{r.item}</td><td className="py-2 pr-2 text-sm">{r.web}</td><td className="py-2 text-sm">{r.unity}</td></tr>)}</tbody></table></div><p className="text-sm text-[#ffb84d] font-bold mt-2">Documentação ≠ Implementação — nenhum item é finalizado antes de Design → Desenvolvimento → Teste → Aprovação.</p></div>
          </section>
          <button onClick={()=>setScreen('moba')} className="btn-gold px-6 py-3.5 rounded-2xl font-black mt-6">Ver a lógica MOBA que esses plugins executam →</button>
        </main>
      )}

      {screen==='complemento' && (
        <main className="max-w-7xl mx-auto px-3 sm:px-5 py-5">
          <div className="rounded-[24px] border-2 border-[#ffd34d] bg-gradient-to-br from-[#2a1e00] via-[#0e1626] to-[#0e2a1e] p-5 sm:p-7">
            <div className="flex flex-wrap gap-2"><span className="chip bg-[#ffd34d] text-black">COMPLEMENTO PRO v1.0</span><span className="chip bg-black/40">29/11/2026</span><span className="chip bg-black/40">Sensei</span><span className="chip bg-black/40">Colmeia Digital WEB3.1</span><span className="chip bg-[#2fe07a] text-black">✓ Selado e Aprovado</span></div>
            <h1 className="font-display font-black text-3xl sm:text-5xl mt-3 leading-none">COMPLEMENTO PRO<br/><span className="text-[#ffd34d]">SELADO</span></h1>
            <p className="text-[#cbd8ee] mt-3 max-w-3xl">Total VI seções · Modos de Jogo · Níveis e Progressão · Sons e Efeitos Visuais · Decisões Pendentes · Regra de Desenvolvimento. Jogo original inspirado no gênero MOBA, feito para navegador — não é o jogo oficial de Mobile Legends, LoL, Heroes of the Storm ou outros.</p>
            <p className="mt-2 text-sm font-bold">{proSoundMsg}</p>
            <div className="flex flex-wrap gap-2 mt-3"><button onClick={()=>setScreen('cenario3d')} className="btn-ghost px-4 py-2.5 rounded-xl font-bold text-sm">Ir para CENÁRIO 3D →</button><button onClick={()=>setScreen('engines')} className="btn-ghost px-4 py-2.5 rounded-xl font-bold text-sm">Ir para MOTORES &amp; PLUGINS →</button><button onClick={()=>startMatch()} className="btn-gold px-5 py-2.5 rounded-xl font-black text-sm">▶ JOGAR AGORA</button></div>
          </div>

          <section className="mt-8"><span className="chip bg-[#123a22] text-[#2fe07a]">IV · MODOS DE JOGO</span><h2 className="font-display font-black text-2xl sm:text-3xl mt-2">QUATRO MODOS PRINCIPAIS</h2><p className="text-[#9fb0cc] mt-1">Status: modos definidos em design, implementação e testes pendentes.</p>
            <div className="card p-2 sm:p-4 mt-4 overflow-x-auto"><table className="w-full text-left min-w-[720px]"><thead><tr className="text-[#9fb0cc] text-xs tracking-widest"><th className="py-2 px-2">#</th><th>MODO</th><th>DESCRIÇÃO</th><th>NA PRÁTICA</th><th>STATUS</th></tr></thead><tbody>{PRO_MODES.map((m,i)=><tr key={m.id} className="border-t border-[#1e304f] align-top"><td className="py-3 px-2 font-black">{i+1}</td><td className="py-3 px-2 font-black">{m.icon} {m.name}</td><td className="py-3 px-2 text-sm">{m.desc}</td><td className="py-3 px-2 text-sm">{m.rule}</td><td className="py-3 px-2 text-sm">✅ Definido</td></tr>)}</tbody></table></div>
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3 mt-4">{PRO_MODES.map(m=><div key={m.id} className={`card p-4 ${proMode===m.id?'ring-2 ring-[#ffd34d]':''}`}><div className="text-2xl">{m.icon}</div><h3 className="font-display font-black mt-1">{m.name}</h3><p className="text-sm text-[#9fb0cc] mt-1">{m.rule}</p><button onClick={()=>{setProMode(m.id); if(m.id!=='personalizada'&&m.id!=='treino') startProMode(m.id);}} className="btn-gold w-full mt-3 py-2.5 rounded-xl font-black text-sm">{m.cta}</button></div>)}</div>
            {proMode==='treino' && <div className="card p-4 mt-3"><h3 className="font-display font-black">🎯 TREINO — ESCOLHA O BONECO DE TESTE</h3><p className="text-sm text-[#9fb0cc]">Teste dos 10 Guardiões · QWER · dano, defesa, alcance e movimento contra IA.</p><div className="flex flex-wrap gap-2 mt-3">{['REI DOURADO','ALCE CELSIUS','NEXUS VERDE','BABY CONSTRUTORA','SHIBA VELOZ','LOBO SOMBRIO','DRAGÃO INFERNAL','RAPOSA ILUSÃO','ARANHA TEIA','OLHO ABISSO'].map(n=><button key={n} onClick={()=>setProTrainingHero(n)} className={`px-3 py-2 rounded-full text-xs font-bold ${proTrainingHero===n?'bg-[#ffd34d] text-black':'bg-[#16233a]'}`}>{n}</button>)}</div><button onClick={()=>startProMode('treino')} className="btn-gold px-5 py-3 rounded-2xl font-black mt-4">ABRIR TREINO COM {proTrainingHero}</button></div>}
            {proMode==='personalizada' && <div className="card p-4 mt-3"><h3 className="font-display font-black">🔒 PERSONALIZADA — CONFIGURAR SALA PRIVADA</h3><div className="flex flex-wrap gap-3 mt-3 items-center"><span className="text-sm font-bold">TIME:</span><button onClick={()=>setProCustomTeam('blue')} className={`px-4 py-2 rounded-full font-bold text-sm ${proCustomTeam==='blue'?'bg-[#2b7bff] text-white':'bg-[#16233a]'}`}>AZUL — AURORA</button><button onClick={()=>setProCustomTeam('red')} className={`px-4 py-2 rounded-full font-bold text-sm ${proCustomTeam==='red'?'bg-[#ff4d5e] text-white':'bg-[#16233a]'}`}>VERMELHO — ECLIPSE</button><label className="flex items-center gap-2 text-sm font-bold">HERÓI:<select value={proCustomHero} onChange={e=>setProCustomHero(e.target.value)} className="bg-[#0a1322] border border-[#26395a] rounded-xl px-3 py-2 font-bold">{HEROES.slice(0,12).map(h=><option key={h.id} value={h.name}>{h.name}</option>)}</select></label></div><p className="text-sm text-[#9fb0cc] mt-2">Convite: sala privada • Treino em grupo • Seleção de heróis antes de começar.</p><button onClick={()=>startProMode('personalizada')} className="btn-gold px-5 py-3 rounded-2xl font-black mt-3">CRIAR E JOGAR PERSONALIZADA</button></div>}
            {proMode==='ranqueada' && <div className="card p-4 mt-3 border-[#ffd34d]/50"><b>Ranqueada:</b> seu rank <b>{tier.name}</b> • {points} pts • Vitórias salvas {wins} • Derrotas e histórico em LOJA / RANK. <button onClick={()=>startProMode('ranqueada')} className="btn-gold px-4 py-2 rounded-xl font-black text-sm ml-2">JOGAR RANQUEADA</button></div>}
          </section>

          <section className="mt-10"><span className="chip bg-[#123a22] text-[#2fe07a]">V · SISTEMA DE NÍVEIS E PROGRESSÃO</span><h2 className="font-display font-black text-2xl sm:text-3xl mt-2">XP, EVOLUÇÃO, ATRIBUTOS E OURO</h2>
            <div className="grid md:grid-cols-2 gap-4 mt-4">
              <div className="card p-5"><h3 className="font-display font-black">📊 EXPERIÊNCIA — COMO EVOLUIR</h3><ul className="mt-2 space-y-1 text-sm"><li>✅ Eliminar unidades inimigas</li><li>✅ Participar de eliminações de heróis</li><li>✅ Derrotar monstros da selva</li><li>✅ Participar de objetivos da equipe</li></ul></div>
              <div className="card p-5"><h3 className="font-display font-black">⬆ EVOLUÇÃO</h3><div className="mt-2 text-sm space-y-1"><p>Nível 1 → Começa com 1 habilidade</p><p>Nível 2 → Libera Q</p><p>Nível 3 → Libera W</p><p>Nível 4 → Melhora Q</p><p>Nível 5 → Libera E</p><p className="font-bold text-[#ffd34d]">Nível 6 → ⭐ DESBLOQUEIA R (Supremo)</p><p>Níveis 7–18 → Aprimoramento de habilidades e atributos</p></div></div>
              <div className="card p-5"><h3 className="font-display font-black">📈 ATRIBUTOS QUE EVOLUEM</h3><div className="grid grid-cols-2 gap-2 mt-3 text-sm">{[['❤ HP','Vida — aumenta resistência'],['💙 MP','Energia — mais uso de habilidades'],['⚔ ATK','Ataque — mais dano'],['🛡 DEF','Defesa — menos dano recebido'],['👟 VEL','Velocidade — movimento mais rápido'],['🎯 ALC','Alcance — atinge mais longe (quando aplicável)']].map(([k,v])=><div key={k} className="bg-[#0a1322] p-2 rounded-lg"><b>{k}</b><div className="text-[#9fb0cc]">{v}</div></div>)}</div></div>
              <div className="card p-5"><h3 className="font-display font-black">💰 OURO DA PARTIDA</h3><p className="text-sm text-[#9fb0cc]">Independente do CCG — não se mistura com a economia do CRYPY LAND.</p><div className="mt-3 space-y-2 text-sm">{[['Eliminar unidade inimiga','15–25 ouro'],['Derrotar herói inimigo','150–300 ouro'],['Destruir torre','200 ouro para TODA a equipe']].map(([a,b])=><div key={a} className="flex justify-between bg-[#0a1322] px-3 py-2 rounded-lg"><span>{a}</span><b className="text-[#ffd34d]">{b}</b></div>)}</div><p className="text-sm mt-3">Ouro gasto na <b>Loja da Colmeia</b> — máximo de <b>6 itens</b> por partida.</p></div>
            </div>
            <div className="card p-5 mt-4"><h3 className="font-display font-black">🛒 REGRAS DE ITENS</h3><ul className="text-sm mt-2 space-y-1"><li>✅ Comprados com ouro da partida</li><li>✅ Máximo de 6 itens por Guardião</li><li>✅ Itens reforçam a função do herói, não substituem sua identidade</li><li>⚠ Nenhum item pode criar vantagem competitiva externa à partida</li></ul></div>
            <div className="card p-5 mt-4 border-2 border-[#ff4d5e] bg-[#2a0e12]"><h3 className="font-display font-black text-[#ff4d5e]">⏳ PONTO PENDENTE EM DESTAQUE — LIMITE DE NÍVEIS</h3><p className="mt-2">Duas referências preservadas até definição oficial:</p><ul className="mt-2 space-y-1"><li>• <b>Progressão geral do jogo:</b> Níveis 1 a 18</li><li>• <b>Fichas dos heróis:</b> Atributos máximos indicados no Nível 10</li></ul><p className="font-black mt-3">O nível 10 NÃO é limite definitivo sem aprovação.</p><p className="text-sm text-[#9fb0cc] mt-1">Status: curva, valores por nível e balanceamento pendentes.</p></div>
          </section>

          <section className="mt-10"><span className="chip bg-[#123a22] text-[#2fe07a]">VI · SONS E EFEITOS VISUAIS</span><h2 className="font-display font-black text-2xl sm:text-3xl mt-2">COLMEIA DIGITAL — VER, OUVIR, SENTIR</h2>
            <div className="grid md:grid-cols-2 gap-4 mt-4">
              <div className="card p-5"><h3 className="font-display font-black">🎨 IDENTIDADE VISUAL</h3><ul className="text-sm mt-2 space-y-1"><li>💎 Cristais e estruturas energéticas</li><li>✨ Núcleos luminosos como ponto focal</li><li>🌿 Rotas e selvas fantásticas</li><li>🎨 Efeitos de energia nas cores de cada Guardião</li><li>🎬 Animação única por habilidade</li></ul></div>
              <div className="card p-5"><h3 className="font-display font-black">🦸 CADA HERÓI TEM</h3><ul className="text-sm mt-2 space-y-1"><li>✅ Modelo visual próprio</li><li>✅ Animação de movimento</li><li>✅ Ataque básico animado</li><li>✅ Animações distintas: Q · W · E · R</li><li>✅ Efeito visual de dano recebido</li><li>✅ Animação de derrota e ressurgimento</li><li>✅ Identificação de equipe visível</li></ul></div>
              <div className="card p-5"><h3 className="font-display font-black">⚡ LINGUAGEM VISUAL</h3><div className="mt-2 space-y-2 text-sm">{[['🛡 Tanque','Escudos, barreiras, impactos sólidos'],['⚔ Lutador','Golpes, investidas, energia de combate'],['🏹 Atirador','Projéteis rápidos, disparos precisos, rastros'],['🔮 Mago','Feitiços, explosões, luzes em área'],['💚 Suporte','Ondas de cura, campos protetores, revelação']].map(([a,b])=><div key={a} className="bg-[#0a1322] px-3 py-2 rounded-lg"><b>{a}</b> — {b}</div>)}</div></div>
              <div className="card p-5"><h3 className="font-display font-black">📢 COMUNICAÇÃO NA PARTIDA</h3><ul className="text-sm mt-2 space-y-1"><li>⏱ Início da partida</li><li>🐜 Ondas chegando</li><li>✨ Objetivos da selva surgindo</li><li>🗼 Torre sob ataque</li><li>💎 Núcleo ameaçado</li><li>💀 Herói derrotado</li><li>🏆 Vitória ou Derrota</li></ul></div>
            </div>
            <div className="card p-5 mt-4"><h3 className="font-display font-black">🔊 IDENTIDADE SONORA — BOTÕES DE SOM (WebAudio, sem arquivos externos)</h3><p className="text-sm text-[#9fb0cc] mt-1">Música do menu, música do mapa, passos, som único por habilidade, alertas de torre/núcleo, eliminação/ressurgimento, vitória/derrota. Abaixo, bipes sintetizados para testar a direção sonora.</p><div className="flex flex-wrap gap-2 mt-3"><button onClick={()=>{playProTone('attack'); setProSoundMsg('🔊 Som de ataque tocado — bip sintetizado.');}} className="btn-gold px-4 py-2.5 rounded-xl font-black text-sm">🔊 SOM: ATAQUE</button><button onClick={()=>{playProTone('skill'); setProSoundMsg('🔊 Som de habilidade tocado.');}} className="btn-ghost px-4 py-2.5 rounded-xl font-bold text-sm">🔊 SOM: HABILIDADE</button><button onClick={()=>{playProTone('heal'); setProSoundMsg('🔊 Som de cura tocado.');}} className="btn-ghost px-4 py-2.5 rounded-xl font-bold text-sm">🔊 SOM: CURA</button><button onClick={()=>{playProTone('tower'); setProSoundMsg('🔊 Som de torre / núcleo tocado.');}} className="btn-ghost px-4 py-2.5 rounded-xl font-bold text-sm">🔊 SOM: TORRE</button><button onClick={()=>{playProTone('victory'); setProSoundMsg('🔊 Som de vitória tocado.');}} className="btn-gold px-4 py-2.5 rounded-xl font-black text-sm">🏆 SOM: VITÓRIA</button></div><p className="text-sm mt-2 font-bold">{proSoundMsg}</p><p className="text-sm text-[#9fb0cc]">Plataformas: PC e Mobile · Otimização e legibilidade em telas menores. Status: direção definida; modelos finais, animações, gravações e integração no Unity pendentes.</p></div>
          </section>

          <section className="mt-10"><h2 className="font-display font-black text-2xl">📋 REGISTRO DE DECISÕES PENDENTES</h2>
            <div className="card p-2 sm:p-4 mt-3 overflow-x-auto"><table className="w-full text-left min-w-[640px]"><thead><tr className="text-[#9fb0cc] text-xs tracking-widest"><th className="py-2 px-2">#</th><th>QUESTÃO</th><th>STATUS</th><th>AÇÃO</th></tr></thead><tbody>{PRO_DECISIONS.map(d=><tr key={d.id} className="border-t border-[#1e304f]"><td className="py-3 px-2 font-black">{String(d.id).padStart(2,'0')}</td><td className="py-3 px-2">{d.title}</td><td className="py-3 px-2 font-bold">{proDecisions[d.id]||d.status}</td><td className="py-3 px-2"><div className="flex flex-wrap gap-1"><button onClick={()=>setProDecisions(s=>({...s,[d.id]:'🗳 Em análise — voto registrado'}))} className="btn-gold px-3 py-1.5 rounded-full text-xs font-black">VOTAR</button><button onClick={()=>setProDecisions(s=>({...s,[d.id]:'💬 Em análise — discussão aberta'}))} className="btn-ghost px-3 py-1.5 rounded-full text-xs font-bold">DISCUTIR</button></div></td></tr>)}</tbody></table></div>
          </section>

          <section className="mt-8"><h2 className="font-display font-black text-2xl">⚖ REGRA DE DESENVOLVIMENTO — PERMANENTE</h2><div className="card p-5 mt-3 border-2 border-[#ffd34d]/50"><p className="font-display font-black text-xl">Documentação ≠ Implementação</p><div className="flex flex-wrap items-center gap-2 mt-3">{['📝 Design e aprovação','🏗 Desenvolvimento técnico','🧪 Teste e validação','✅ Aprovação final = concluído'].map((s,i,a)=><span key={s} className="flex items-center gap-2"><span className="bg-[#16233a] border border-[#2d4a78] px-3 py-2 rounded-full font-bold text-sm">{s}</span>{i<a.length-1 && <span className="text-[#ffd34d] font-black">→</span>}</span>)}</div><p className="text-sm text-[#9fb0cc] mt-3">Nenhum item é dado como finalizado antes de passar por todas as etapas.</p></div>
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3 mt-4">{PRO_SYSTEM_STATUS.map(s=><div key={s.name} className="card p-4"><span className="chip bg-[#0a1322] text-[#ffd34d]">{s.status}</span><div className="font-display font-black mt-2">{s.name}</div><p className="text-sm text-[#9fb0cc] mt-1">{s.note}</p></div>)}</div>
            <div className="flex flex-wrap gap-2 mt-4"><span className="chip">Design</span><span className="chip">Em desenvolvimento</span><span className="chip">Em teste</span><span className="chip bg-[#2fe07a] text-black">Aprovado</span></div>
          </section>
        </main>
      )}

      {screen==='heroes' && (
        <main className="max-w-7xl mx-auto px-3 sm:px-5 py-5">
          <h1 className="font-display font-black text-3xl sm:text-4xl">SELECIONE SEU HERÓI</h1><p className="text-[#9fb0cc] mt-1">{HEROES.length} heróis jogáveis: 9 originais + 9 novos players + 4 do ELENCO 2 (KAEL, VALLA, AURION, AEGIS) + 2 da TERCEIRA LEVA (SERAPHINA, IGNARA). Clique em um card para ver o detalhe. Depois, LOCK IN para entrar na partida com ele.</p>
          <div className="mt-3 flex flex-wrap items-center gap-2"><span className="text-xs font-bold tracking-widest text-[#9fb0cc]">MAPA:</span>{GAME_MAPS.map(m=><button key={m.id} onClick={()=>setSelectedMap(m.id)} className={`px-3 py-1.5 rounded-full text-xs font-bold ${selectedMap===m.id?'bg-[#2fe07a] text-black':'bg-[#16233a]'}`}>{m.id}</button>)}</div>
          <div className="grid lg:grid-cols-[1fr_360px] gap-5 mt-5">
            <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-4">
              {HEROES.map(h=>(
                <button key={h.id} onClick={()=>setDetail(h)} className={`card overflow-hidden text-left ${detail.id===h.id?'ring-2 ring-[#ffd34d]':''}`}>
                  <div className="relative"><img src={h.img} alt={h.name} className="w-full h-56 hero-img"/><span className="absolute top-2 left-2 chip bg-black/70">{h.rarity}</span><span className="absolute top-2 right-2 chip bg-black/70" style={{color:h.color}}>{h.role}</span></div>
                  <div className="p-4"><div className="flex justify-between items-start gap-2"><div><div className="font-display font-black text-xl leading-none">{h.name}</div><div className="text-sm text-[#9fb0cc]">{h.title}</div>{clanForHero(h.name) && <div className="text-xs font-black mt-1" style={{color:clanForHero(h.name)!.color}}>◆ {clanForHero(h.name)!.name} • {clanForHero(h.name)!.element}</div>}{!clanForHero(h.name) && <div className="text-xs text-[#9fb0cc] mt-1">Sem clã fixo — joga com o clã selecionado</div>}</div><span className="text-2xl font-black" style={{color:h.color}}>{String(h.id).padStart(2,'0')}</span></div>
                  <div className="grid grid-cols-4 gap-1 mt-3 text-center text-xs"><span className="bg-[#0a1322] py-1.5 rounded">ATK<br/><b>{h.atk}</b></span><span className="bg-[#0a1322] py-1.5 rounded">DEF<br/><b>{h.def}</b></span><span className="bg-[#0a1322] py-1.5 rounded">SPD<br/><b>{h.spd}</b></span><span className="bg-[#0a1322] py-1.5 rounded">HP<br/><b>{h.hp}</b></span></div>
                  <div className="mt-3 flex flex-wrap gap-1">{h.skills.map(s=><span key={s.key} className="text-[11px] bg-[#16233a] px-2 py-1 rounded-full font-bold">{s.key} • {s.name}</span>)}</div></div>
                </button>
              ))}
            </div>
            <aside className="card p-4 h-fit lg:sticky lg:top-24">
              <img src={detail.img} alt={detail.name} className="w-full h-80 rounded-2xl hero-img"/>
              <div className="mt-3"><div className="font-display font-black text-2xl">{detail.name}</div><div className="text-[#9fb0cc]">{detail.title} • {detail.role} • {detail.rarity}</div><p className="mt-2 [overflow-wrap:anywhere]">{detail.desc}</p></div>
              <div className="mt-4 space-y-3">{detail.skills.map(s=><div key={s.key} className="bg-[#0a1322] p-3 rounded-xl"><div className="flex justify-between font-bold"><span><span className="text-[#ffd34d] mr-2">{s.key}</span>{s.name}</span><span className="text-xs">Dano {s.dmg} • CD {s.cd}s</span></div><p className="text-sm text-[#9fb0cc]">{s.desc}</p></div>)}</div>
              <button onClick={()=>{setSelected(detail); startMatch();}} className="btn-gold w-full mt-4 py-3.5 rounded-2xl font-black flex items-center justify-center gap-2"><Swords size={18}/> LOCK IN — JOGAR COM {detail.name}</button>
              <button onClick={()=>setSelected(detail)} className="btn-ghost w-full mt-2 py-2.5 rounded-2xl font-bold">Selecionar sem começar</button>
              <p className="text-xs text-[#9fb0cc] mt-2">Selecionado agora: <b className="text-white">{selected.name}</b></p>
            </aside>
          </div>
        </main>
      )}

      {screen==='rules' && (
        <main className="max-w-5xl mx-auto px-3 sm:px-5 py-5">
          <h1 className="font-display font-black text-3xl sm:text-4xl">REGRAS & LÓGICA DO CAMPEONATO</h1><p className="text-[#9fb0cc] mt-1">Tudo o que decide a partida. Leia antes de entrar na arena.</p>
          <div className="grid md:grid-cols-2 gap-4 mt-5">
            <div className="card p-5"><h2 className="font-display font-black text-xl text-[#ffd34d]">🎯 OBJETIVO</h2><p className="mt-2">Destruir o Nexus inimigo. Perde quem tiver o Nexus destruído primeiro. Proteger o próprio Nexus é tão importante quanto atacar.</p></div>
            <div className="card p-5"><h2 className="font-display font-black text-xl text-[#2fe07a]">🗺️ MAPA — 3 ROTAS</h2><p className="mt-2">Top, Mid e Bot ligam as bases. Cada rota tem 3 torres por time + 2 torres do Nexus + Nexus. Só dá para atacar a próxima torre depois de destruir a anterior da mesma rota.</p></div>
            <div className="card p-5"><h2 className="font-display font-black text-xl text-[#38e1ff]">🤖 MINIONS</h2><p className="mt-2">Nascem a cada <b>25 segundos</b>, por time e por rota. Andam pela rota, atacam minions, torres e heróis inimigos. Farmar minion dá ouro e XP.</p></div>
            <div className="card p-5"><h2 className="font-display font-black text-xl text-[#ffd34d]">💰 OURO & XP</h2><ul className="mt-2 space-y-1"><li>Abate de herói: <b>+150 ouro</b> • +100 XP</li><li>Minion: <b>+20 ouro</b> • +30 XP</li><li>Torre: <b>+200 ouro</b></li><li>Assistência: <b>+80 ouro</b></li></ul></div>
            <div className="card p-5"><h2 className="font-display font-black text-xl">📈 NÍVEIS 1–15</h2><p className="mt-2">Cada nível aumenta HP e ATK. Morte: volta para a base após <b>5s + 1s por nível</b>. Quanto maior o nível, mais tempo fora da luta.</p></div>
            <div className="card p-5"><h2 className="font-display font-black text-xl text-[#7dff3a]">🌿 SELVA</h2><p className="mt-2">4 acampamentos. <b>Buff Vermelho:</b> +dano. <b>Buff Azul:</b> +mana. <b>Chefão Colmeia</b> surge aos 5 min no centro: derrotá-lo dá +ouro para todo o time.</p></div>
            <div className="card p-5"><h2 className="font-display font-black text-xl">👁️ VISÃO, RECALL & RENDIÇÃO</h2><p className="mt-2"><b>Visão:</b> use o minimapa para ver aliados, torres e monstros. <b>Recall (B):</b> volta para a base e cura HP e Mana. <b>Rendição:</b> disponível aos 10 min se o time estiver perdendo por 20 abates.</p></div>
            <div className="card p-5"><h2 className="font-display font-black text-xl">⚔️ COMBATE</h2><p className="mt-2">Dano, cura, escudo, veneno, dash e área. Veneno causa dano ao longo do tempo. Escudo absorve dano antes do HP. Dash atravessa o campo.</p></div>
          </div>
          <h2 className="font-display font-black text-2xl mt-8">🛒 ITENS — 12 ITENS DA LOJA</h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3 mt-4">{ITEMS.map(it=><div key={it.name} className="card p-4"><div className="flex justify-between gap-2"><b className="[overflow-wrap:anywhere]">{it.name}</b><span className="text-[#ffd34d] font-black flex gap-1 items-center"><Coins size={14}/>{it.price}</span></div><p className="text-sm text-[#9fb0cc] mt-1">{it.desc}</p><p className="text-xs mt-2">ATK +{it.atk} • DEF +{it.def} • SPD +{it.spd} • HP +{it.hp}</p></div>)}</div>
          <div className="card p-5 mt-5"><h2 className="font-display font-black">🎮 CONTROLES</h2><p className="mt-2">WASD ou setas = mover • Clique no mapa = mover • Q / F / E / R = skills (Q, W, E, R no painel) • Espaço ou botão ATACAR = atacar • B = Recall • P = Loja • 3 ou botão MODO 3D = alternar visão 2D / 3D • No Modo 3D, use CÂMERA: Topo / Inclinada / Atrás do Herói • No celular, use os botões na tela.</p><button onClick={startMatch} className="btn-gold px-6 py-3 rounded-2xl font-black mt-4">ENTRAR NA PARTIDA</button></div>
        </main>
      )}

      {screen==='formula' && (
        <main className="max-w-6xl mx-auto px-3 sm:px-5 py-5">
          <span className="chip bg-[#123a22] text-[#2fe07a]">FÓRMULA COMPLETA DO MOBA</span>
          <h1 className="font-display font-black text-3xl sm:text-5xl mt-2 leading-none">A FÓRMULA<br/><span className="text-[#2fe07a]">COMPLETA DO MOBA</span></h1>
          <p className="text-[#cbd8ee] mt-3 max-w-3xl">MOBA = Multiplayer Online Battle Arena · Arena de Batalha Multijogador Online. Não é sobre quem mata mais. É sobre quem trabalha melhor junto.</p>
          <div className="grid md:grid-cols-2 gap-4 mt-6">
            <div className="card p-5"><h2 className="font-display font-black text-xl text-[#ffd34d]">I • CONCEITO</h2><p className="mt-2">Duas equipes. Cada jogador controla <b>1 herói único</b>. As equipes trabalham juntas para destruir a <b>base inimiga</b> enquanto defendem a sua.</p><ul className="mt-2 text-sm space-y-1"><li>✓ Foco: trabalho em equipe + habilidade + estratégia</li><li>✓ Visão: Top-down / Câmera Aérea (e agora também Modo 3D na partida)</li></ul></div>
            <div className="card p-5"><h2 className="font-display font-black text-xl text-[#2fe07a]">II • MAPA</h2><ul className="mt-2 text-sm space-y-1"><li><b>3 Lanes (Rotas):</b> Top, Mid e Bot — caminhos que conectam as bases</li><li><b>Torres:</b> estruturas defensivas que atiram em inimigos próximos</li><li><b>Base / Nexus / Cristal:</b> o coração — se cair, o jogo acaba</li><li><b>Jungle (Selva):</b> entre as rotas, com monstros neutros e recompensas</li><li><b>Mercadores / Itens:</b> comprar melhorias com ouro durante a partida</li></ul></div>
            <div className="card p-5 md:col-span-2"><h2 className="font-display font-black text-xl text-[#38e1ff]">III • 5 FUNÇÕES</h2><div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-2 mt-3">{[{n:'🛡 TANQUE',d:'Recebe dano, abre caminho, protege o time. Muita vida, pouca velocidade.'},{n:'⚔ LUTADOR',d:'Corpo a corpo, resistente e ofensivo. Meio-termo entre tanque e dano.'},{n:'🏹 ATIRADOR / ADC',d:'Muito dano à distância, mas frágil. Ataques contínuos, dependente de itens.'},{n:'🧙 MAGO',d:'Dano massivo com habilidades, usa mana. Efeitos em área.'},{n:'💚 SUPORTE',d:'Ajuda aliados — cura, escudo, visão, controle. Não precisa matar para ser útil.'}].map(f=><div key={f.n} className="bg-[#0a1322] p-3 rounded-xl"><b>{f.n}</b><p className="text-sm text-[#9fb0cc] mt-1">{f.d}</p></div>)}</div></div>
            <div className="card p-5"><h2 className="font-display font-black text-xl text-[#ffd34d]">IV • COMBATE E PROGRESSÃO</h2><ul className="mt-2 text-sm space-y-1"><li>✅ <b>Vida (HP)</b> — quanto aguenta antes de cair</li><li>✅ <b>Mana / Energia</b> — recurso para usar habilidades</li><li>✅ <b>Ataque Básico</b> — clique ou botão principal</li><li>✅ <b>3–4 Habilidades</b> — Q W E R / botões especiais</li><li>✅ <b>1 Poder Supremo</b> — desbloqueia no nível 6 ou mais</li><li>✅ <b>Nível 1→18</b> — sobe matando unidades e heróis inimigos</li><li>✅ <b>Ouro</b> — ganha matando unidades/heróis → compra itens</li><li>✅ <b>Itens</b> — aumentam dano, vida, velocidade, magia</li></ul></div>
            <div className="card p-5"><h2 className="font-display font-black text-xl">V • CICLO DA PARTIDA</h2><div className="mt-3 flex flex-wrap items-center gap-1.5 text-sm font-bold">{['Escolher Herói','Farm','Subir Nível','Comprar Itens','Combate','Destruir Torres','🏆 Vitória'].map((s,i)=><span key={s} className="flex items-center gap-1.5"><span className="bg-[#16233a] px-2.5 py-1.5 rounded-full">{s}</span>{i<6 && <span>→</span>}</span>)}</div><p className="text-sm text-[#9fb0cc] mt-3">00:00 — Todos na base. Minions saem. Farme, suba de nível, compre itens, lute com o time, avance nas rotas.</p></div>
            <div className="card p-5"><h2 className="font-display font-black text-xl text-[#7dff3a]">VI • UNIDADES</h2><ul className="mt-2 text-sm space-y-1"><li>🐜 <b>Minions:</b> surgem a cada 30s nas rotas, marcham juntos, atacam inimigos</li><li>🐉 <b>Monstros da Selva:</b> parados no mato, dão experiência e buffs temporários</li><li>🐲 <b>Objetivos Maiores:</b> Dragões, Barão — bônus para TODO o time se forem derrotados</li><li>🤖 <b>Torres:</b> atiram sozinhas, não se movem, precisam ser destruídas em ordem</li></ul></div>
            <div className="card p-5"><h2 className="font-display font-black text-xl text-[#ff4d5e]">VII • FÓRMULA MATEMÁTICA DO DANO</h2><div className="bg-[#0a1322] p-4 rounded-xl mt-3 font-display text-center"><div className="text-lg sm:text-2xl">DANO = Ataque × (1 − Redução da Defesa) − Bloqueio</div><div className="text-sm text-[#9fb0cc] mt-2">VIDA ATUAL = VIDA MÁXIMA − DANO RECEBIDO</div></div><p className="text-sm mt-3">Exemplo: <b>100 de Ataque × 50% de defesa = 50 de dano real</b>.</p></div>
          </div>
          <div className="card p-5 mt-4 border-[#ffd34d]/40">
            <h2 className="font-display font-black text-xl">🧮 CALCULADORA DE DANO — TESTE A FÓRMULA</h2>
            <div className="grid sm:grid-cols-4 gap-3 mt-4">
              <label className="block"><span className="text-xs font-bold tracking-widest text-[#9fb0cc]">ATAQUE</span><input type="number" min={0} value={calcAtk} onChange={e=>setCalcAtk(Number(e.target.value))} className="w-full mt-1 bg-[#0a1322] border border-[#26395a] rounded-xl px-3 py-2.5 font-bold"/></label>
              <label className="block"><span className="text-xs font-bold tracking-widest text-[#9fb0cc]">DEFESA %</span><input type="number" min={0} max={100} value={calcDef} onChange={e=>setCalcDef(Number(e.target.value))} className="w-full mt-1 bg-[#0a1322] border border-[#26395a] rounded-xl px-3 py-2.5 font-bold"/></label>
              <label className="block"><span className="text-xs font-bold tracking-widest text-[#9fb0cc]">BLOQUEIO</span><input type="number" min={0} value={calcBlock} onChange={e=>setCalcBlock(Number(e.target.value))} className="w-full mt-1 bg-[#0a1322] border border-[#26395a] rounded-xl px-3 py-2.5 font-bold"/></label>
              <label className="block"><span className="text-xs font-bold tracking-widest text-[#9fb0cc]">VIDA MÁXIMA</span><input type="number" min={1} value={calcMaxHp} onChange={e=>setCalcMaxHp(Number(e.target.value))} className="w-full mt-1 bg-[#0a1322] border border-[#26395a] rounded-xl px-3 py-2.5 font-bold"/></label>
            </div>
            <div className="grid sm:grid-cols-2 gap-3 mt-4"><div className="bg-[#0a1322] rounded-2xl p-4 text-center"><div className="text-xs text-[#9fb0cc]">DANO REAL</div><div className="font-display font-black text-4xl text-[#ff4d5e]">{Math.round(calcDamage)}</div><div className="text-xs mt-1">{calcAtk} × (1 − {Math.min(100,Math.max(0,calcDef))}%) − {Math.max(0,calcBlock)} = {Math.round(calcDamage)}</div></div><div className="bg-[#0a1322] rounded-2xl p-4 text-center"><div className="text-xs text-[#9fb0cc]">VIDA ATUAL DEPOIS DO GOLPE</div><div className="font-display font-black text-4xl text-[#2fe07a]">{Math.round(calcHpAfter)}</div><div className="text-xs mt-1">{calcMaxHp} − {Math.round(calcDamage)} = {Math.round(calcHpAfter)}</div></div></div>
            <button onClick={()=>{setCalcAtk(100); setCalcDef(50); setCalcBlock(0); setCalcMaxHp(1000);}} className="btn-ghost px-4 py-2 rounded-xl font-bold mt-4">Usar exemplo 100 / 50% / 0</button>
            <button onClick={()=>startMatch()} className="btn-gold px-5 py-2.5 rounded-2xl font-black mt-4 ml-2">Testar na partida →</button>
          </div>
          <div className="card p-5 mt-4"><h2 className="font-display font-black">💡 O SEGREDO DE UM MOBA BEM FEITO</h2><p className="mt-2">Cada herói tem um ponto forte e um ponto fraco. Ninguém é completo sozinho. A vitória vem quando os 5 papéis funcionam como um só.</p></div>
        </main>
      )}

      {screen==='gdd' && (
        <main className="max-w-7xl mx-auto px-3 sm:px-5 py-5">
          <span className="chip bg-[#123a22] text-[#2fe07a]">GDD COMPLETO • CRYPY-LEGENDS</span>
          <h1 className="font-display font-black text-3xl sm:text-5xl mt-2 leading-none">GDD / FÓRMULA<br/><span className="text-[#2fe07a]">COMPLETA DO MOBA</span></h1>
          <p className="text-[#cbd8ee] mt-3 max-w-3xl [overflow-wrap:anywhere]">O documento completo de game design do CRYPY-LEGENDS dentro do app: núcleo, mapa, heróis, combate, economia, sistemas, arquitetura, modos, progressão, desenvolvimento, balanceamento e o GDD-001. Jogo original inspirado no gênero MOBA, feito para navegador — não é o jogo oficial de Mobile Legends nem de LoL.</p>

          {/* 1 MOBA CORE */}
          <section className="mt-8">
            <div className="flex items-center gap-3"><span className="font-display font-black text-[#ffd34d] text-xl">01</span><h2 className="font-display font-black text-2xl sm:text-3xl">MOBA CORE</h2></div>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3 mt-4">
              {[
                {t:'2 EQUIPES',d:'Equipe Aurora (AZUL) contra Equipe Eclipse (VERMELHO).'},
                {t:'FORMATO 5×5',d:'10 jogadores no total — 1 herói por jogador.'},
                {t:'1 MAPA',d:'Um campo de batalha com três rotas e selva.'},
                {t:'3 ROTAS',d:'Superior (TOP) • Central (MID) • Inferior (BOT).'},
                {t:'10 PERSONAGENS',d:'1 por jogador. Cada herói tem função, pontos fortes e fraquezas.'},
                {t:'OBJETIVO: NEXUS',d:'Destruir a base adversária. Quem perde o Nexus, perde a partida.'},
              ].map(c=><div key={c.t} className="card p-5"><div className="font-display font-black text-lg text-[#ffd34d]">{c.t}</div><p className="text-[#cbd8ee] mt-1">{c.d}</p></div>)}
            </div>
          </section>

          {/* 2 MAPA */}
          <section className="mt-8">
            <div className="flex items-center gap-3"><span className="font-display font-black text-[#ffd34d] text-xl">02</span><h2 className="font-display font-black text-2xl sm:text-3xl">MAPA E TERRITÓRIO</h2></div>
            <p className="text-[#cbd8ee] mt-2">Cada equipe precisa ter caminhos equivalentes e oportunidades estratégicas equilibradas.</p>
            <ol className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3 mt-4 list-none">
              {['Base azul','Base vermelha','Rota superior — TOP','Rota central — MID','Rota inferior — BOT','Selva — JUNGLE','Torres defensivas','Monstros neutros','Rio central','Objetivos especiais','Áreas de visão e esconderijo','Cristais / estruturas de proteção'].map((item,i)=><li key={item} className="card p-4 flex gap-3"><span className="font-display font-black text-[#2fe07a]">{String(i+1).padStart(2,'0')}</span><span className="font-bold">{item}</span></li>)}
            </ol>
            <button onClick={()=>setScreen('match')} className="btn-gold px-5 py-3 rounded-2xl font-black mt-4">Ver o mapa na partida →</button>
          </section>

          {/* 3 CLASSES */}
          <section className="mt-8">
            <div className="flex items-center gap-3"><span className="font-display font-black text-[#ffd34d] text-xl">03</span><h2 className="font-display font-black text-2xl sm:text-3xl">PERSONAGENS — 6 CLASSES</h2></div>
            <div className="card p-2 sm:p-4 mt-4 overflow-x-auto"><table className="w-full text-left min-w-[560px]"><thead><tr className="text-[#9fb0cc] text-xs tracking-widest"><th className="py-2 px-2">CLASSE</th><th>FUNÇÃO</th><th>CARACTERÍSTICA</th></tr></thead><tbody>
              {[['Tanque','Defesa','Absorve dano'],['Guerreiro','Combate','Equilíbrio entre ataque e defesa'],['Assassino','Eliminação','Dano explosivo'],['Mago','Magia','Dano por habilidades'],['Atirador','Distância','Dano contínuo'],['Suporte','Apoio','Cura, proteção e controle']].map(r=><tr key={r[0]} className="border-t border-[#1e304f]"><td className="py-3 px-2 font-black">{r[0]}</td><td>{r[1]}</td><td>{r[2]}</td></tr>)}
            </tbody></table></div>
            <div className="card p-5 mt-4"><h3 className="font-display font-black">CADA PERSONAGEM PRECISA DE</h3><div className="flex flex-wrap gap-2 mt-3">{['Nome e identidade visual','História e personalidade','Ataque básico','3 habilidades normais','1 Ultimate','Atributos e progressão','Animações e efeitos sonoros','Fraquezas e pontos fortes'].map(x=><span key={x} className="chip bg-[#0a1322]">{x}</span>)}</div><p className="text-sm text-[#9fb0cc] mt-3">No CRYPY-LEGENDS, o elenco já tem 18 heróis jogáveis — veja todos na aba Heróis e teste as 4 habilidades de cada um na partida.</p><button onClick={()=>setScreen('heroes')} className="btn-ghost px-4 py-2.5 rounded-xl font-bold mt-3">Ver os 18 heróis →</button></div>
          </section>

          {/* 4 COMBATE + 4 CALCULADORAS */}
          <section className="mt-8">
            <div className="flex items-center gap-3"><span className="font-display font-black text-[#ffd34d] text-xl">04</span><h2 className="font-display font-black text-2xl sm:text-3xl">FÓRMULA DE COMBATE</h2></div>
            <p className="text-[#cbd8ee] mt-2">Essas são fórmulas iniciais, precisam ser ajustadas por testes de balanceamento.</p>
            <div className="grid md:grid-cols-2 gap-4 mt-4">
              <div className="card p-5"><h3 className="font-display font-black text-[#ff4d5e]">DANO FÍSICO</h3><div className="bg-[#0a1322] p-3 rounded-xl mt-2 text-center font-display font-bold">D = A × 100 / (100 + DEF)</div>
                <div className="grid grid-cols-2 gap-3 mt-3"><label className="block"><span className="text-xs font-bold tracking-widest text-[#9fb0cc]">ATAQUE A</span><input type="number" min={0} value={gddAtk} onChange={e=>setGddAtk(Number(e.target.value))} className="w-full mt-1 bg-[#0a1322] border border-[#26395a] rounded-xl px-3 py-2.5 font-bold"/></label><label className="block"><span className="text-xs font-bold tracking-widest text-[#9fb0cc]">DEFESA DEF</span><input type="number" min={0} value={gddDef} onChange={e=>setGddDef(Number(e.target.value))} className="w-full mt-1 bg-[#0a1322] border border-[#26395a] rounded-xl px-3 py-2.5 font-bold"/></label></div>
                <div className="text-center mt-4"><div className="text-xs text-[#9fb0cc]">DANO FINAL D</div><div className="font-display font-black text-4xl text-[#ff4d5e]">{gddPhys.toFixed(1)}</div><div className="text-xs mt-1">{gddAtk} × 100 / (100 + {gddDef}) = {gddPhys.toFixed(1)}</div></div></div>
              <div className="card p-5"><h3 className="font-display font-black text-[#b46cff]">DANO MÁGICO</h3><div className="bg-[#0a1322] p-3 rounded-xl mt-2 text-center font-display font-bold">DM = PM × 100 / (100 + RM)</div>
                <div className="grid grid-cols-2 gap-3 mt-3"><label className="block"><span className="text-xs font-bold tracking-widest text-[#9fb0cc]">PODER MÁGICO PM</span><input type="number" min={0} value={gddPm} onChange={e=>setGddPm(Number(e.target.value))} className="w-full mt-1 bg-[#0a1322] border border-[#26395a] rounded-xl px-3 py-2.5 font-bold"/></label><label className="block"><span className="text-xs font-bold tracking-widest text-[#9fb0cc]">RESISTÊNCIA RM</span><input type="number" min={0} value={gddRm} onChange={e=>setGddRm(Number(e.target.value))} className="w-full mt-1 bg-[#0a1322] border border-[#26395a] rounded-xl px-3 py-2.5 font-bold"/></label></div>
                <div className="text-center mt-4"><div className="text-xs text-[#9fb0cc]">DANO MÁGICO DM</div><div className="font-display font-black text-4xl text-[#b46cff]">{gddMagic.toFixed(1)}</div><div className="text-xs mt-1">{gddPm} × 100 / (100 + {gddRm}) = {gddMagic.toFixed(1)}</div></div></div>
              <div className="card p-5"><h3 className="font-display font-black text-[#ffd34d]">CRÍTICO</h3><div className="bg-[#0a1322] p-3 rounded-xl mt-2 text-center font-display font-bold">Dcrit = D × M</div>
                <div className="grid grid-cols-2 gap-3 mt-3"><label className="block"><span className="text-xs font-bold tracking-widest text-[#9fb0cc]">DANO D</span><input type="number" min={0} value={gddDmg} onChange={e=>setGddDmg(Number(e.target.value))} className="w-full mt-1 bg-[#0a1322] border border-[#26395a] rounded-xl px-3 py-2.5 font-bold"/></label><label className="block"><span className="text-xs font-bold tracking-widest text-[#9fb0cc]">MULTIPLICADOR M</span><input type="number" min={0} step="0.05" value={gddMult} onChange={e=>setGddMult(Number(e.target.value))} className="w-full mt-1 bg-[#0a1322] border border-[#26395a] rounded-xl px-3 py-2.5 font-bold"/></label></div>
                <div className="text-center mt-4"><div className="text-xs text-[#9fb0cc]">DANO CRÍTICO</div><div className="font-display font-black text-4xl text-[#ffd34d]">{gddCrit.toFixed(1)}</div><div className="text-xs mt-1">{gddDmg} × {gddMult} = {gddCrit.toFixed(1)}</div></div><button onClick={()=>setGddMult(1.75)} className="btn-ghost px-3 py-2 rounded-xl font-bold mt-3 text-sm">Usar padrão 1.75</button></div>
              <div className="card p-5"><h3 className="font-display font-black text-[#38e1ff]">COOLDOWN</h3><div className="bg-[#0a1322] p-3 rounded-xl mt-2 text-center font-display font-bold">CDfinal = CDbase × (1 − R)</div>
                <div className="grid grid-cols-2 gap-3 mt-3"><label className="block"><span className="text-xs font-bold tracking-widest text-[#9fb0cc]">CD BASE (s)</span><input type="number" min={0} step="0.5" value={gddCdBase} onChange={e=>setGddCdBase(Number(e.target.value))} className="w-full mt-1 bg-[#0a1322] border border-[#26395a] rounded-xl px-3 py-2.5 font-bold"/></label><label className="block"><span className="text-xs font-bold tracking-widest text-[#9fb0cc]">REDUÇÃO R (0 a 0.4)</span><input type="number" min={0} max={0.4} step="0.05" value={gddRed} onChange={e=>setGddRed(Number(e.target.value))} className="w-full mt-1 bg-[#0a1322] border border-[#26395a] rounded-xl px-3 py-2.5 font-bold"/></label></div>
                <div className="text-center mt-4"><div className="text-xs text-[#9fb0cc]">COOLDOWN FINAL</div><div className="font-display font-black text-4xl text-[#38e1ff]">{gddCdFinal.toFixed(2)}s</div><div className="text-xs mt-1">{gddCdBase} × (1 − {Math.min(0.4,Math.max(0,gddRed))}) = {gddCdFinal.toFixed(2)}s</div></div>{(gddRed<0||gddRed>0.4) && <p className="text-sm text-[#ffb84d] font-bold mt-2">R fora do intervalo 0 a 0.4 — o cálculo usa o valor limitado a esse intervalo.</p>}</div>
            </div>
          </section>

          {/* 5 ECONOMIA */}
          <section className="mt-8">
            <div className="flex items-center gap-3"><span className="font-display font-black text-[#ffd34d] text-xl">05</span><h2 className="font-display font-black text-2xl sm:text-3xl">ECONOMIA E EVOLUÇÃO</h2></div>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3 mt-4">{[
              {t:'OURO',d:'Obtido por eliminar tropas, monstros, heróis e estruturas.'},
              {t:'EXPERIÊNCIA',d:'Adquirida em combate e objetivos. Sobe o nível do herói.'},
              {t:'EVOLUÇÃO DE NÍVEL',d:'Cada nível melhora atributos e fortalece as habilidades.'},
              {t:'COMPRA DE EQUIPAMENTOS',d:'Ouro vira itens na loja durante a partida.'},
              {t:'MELHORIAS DE ATRIBUTOS',d:'Itens aumentam ataque, defesa, velocidade e vida.'},
              {t:'APRIMORAMENTO DE HABILIDADES',d:'Habilidades ficam mais fortes conforme a partida avança.'},
            ].map(c=><div key={c.t} className="card p-4"><b>{c.t}</b><p className="text-sm text-[#9fb0cc] mt-1">{c.d}</p></div>)}</div>
            <div className="card p-5 mt-4"><h3 className="font-display font-black">LOJA — CATEGORIAS</h3><div className="flex flex-wrap gap-2 mt-3">{['Ofensivos','Defensivos','Mágicos','Mobilidade','Suporte'].map(x=><span key={x} className="chip bg-[#0a1322] text-[#ffd34d]">{x}</span>)}</div><button onClick={()=>setScreen('shop')} className="btn-ghost px-4 py-2.5 rounded-xl font-bold mt-4">Abrir loja / rank →</button></div>
          </section>

          {/* 6 SISTEMAS */}
          <section className="mt-8">
            <div className="flex items-center gap-3"><span className="font-display font-black text-[#ffd34d] text-xl">06</span><h2 className="font-display font-black text-2xl sm:text-3xl">SISTEMAS OBRIGATÓRIOS</h2></div>
            <div className="card p-2 sm:p-4 mt-4 overflow-x-auto"><table className="w-full text-left min-w-[560px]"><thead><tr className="text-[#9fb0cc] text-xs tracking-widest"><th className="py-2 px-2">SISTEMA</th><th>RESPONSABILIDADE</th></tr></thead><tbody>
              {[['Matchmaking','Encontrar adversários'],['Lobby','Preparar equipes'],['Seleção de heróis','Escolher personagens'],['Servidor de partida','Controlar o jogo'],['Combate','Processar ataques e habilidades'],['IA','Controlar NPCs e monstros'],['Ranking','Classificar jogadores'],['Recompensas','Liberar itens e conquistas'],['Inventário','Guardar itens cosméticos'],['Anti-cheat','Detectar trapaças'],['Chat','Comunicação'],['Replay','Reproduzir partidas'],['Estatísticas','Analisar desempenho']].map(r=><tr key={r[0]} className="border-t border-[#1e304f]"><td className="py-3 px-2 font-black">{r[0]}</td><td>{r[1]}</td></tr>)}
            </tbody></table></div>
            <p className="text-sm text-[#ffb84d] font-bold mt-3">Aviso: nesta versão do navegador, a partida é jogador + bots, não multiplayer online real.</p>
          </section>

          {/* 7 ARQUITETURA */}
          <section className="mt-8">
            <div className="flex items-center gap-3"><span className="font-display font-black text-[#ffd34d] text-xl">07</span><h2 className="font-display font-black text-2xl sm:text-3xl">ARQUITETURA TÉCNICA</h2></div>
            <div className="card p-5 mt-4"><h3 className="font-display font-black text-sm tracking-widest text-[#9fb0cc]">FLUXO DO JOGO COMPLETO</h3><div className="flex flex-wrap items-center gap-2 mt-4">{['Cliente do Jogo','Login e Autenticação','Lobby e Matchmaking','Servidor Autoritativo','Motor de Combate','Mapa e Objetivos','Heróis e Habilidades','Economia','Resultado','Ranking e Recompensas','Banco de Dados'].map((s,i,a)=><span key={s} className="flex items-center gap-2"><span className="bg-[#16233a] border border-[#2d4a78] px-3 py-2 rounded-full font-bold text-sm">{s}</span>{i<a.length-1 && <span className="text-[#ffd34d] font-black">→</span>}</span>)}</div></div>
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3 mt-4">{[
              ['ENGINE','Unity ou Unreal Engine'],['LINGUAGEM','C# ou C++'],['BACKEND','Node.js, Go ou Java'],['BANCO DE DADOS','PostgreSQL'],['CACHE E SESSÕES','Redis'],['COMUNICAÇÃO','WebSocket e UDP'],['HOSPEDAGEM','Servidores dedicados em nuvem'],['SEGURANÇA','Autenticação, validação de comandos e anti-cheat'],
            ].map(c=><div key={c[0]} className="card p-4"><div className="text-xs tracking-widest text-[#9fb0cc] font-bold">{c[0]}</div><b className="block mt-1">{c[1]}</b></div>)}</div>
            <p className="text-sm text-[#ffb84d] font-bold mt-3">Aviso: esta versão é um protótipo em navegador, não um servidor dedicado real.</p>
          </section>

          {/* 8 MODOS */}
          <section className="mt-8">
            <div className="flex items-center gap-3"><span className="font-display font-black text-[#ffd34d] text-xl">08</span><h2 className="font-display font-black text-2xl sm:text-3xl">MODOS DE JOGO</h2></div>
            <div className="flex flex-wrap gap-2 mt-4">{['Clássico 5v5','Arena 3v3','Batalha 5v5 em rota única','Personalizado'].map(m=><button key={m} onClick={()=>setGddMode(m)} className={`px-4 py-2.5 rounded-full font-bold text-sm ${gddMode===m?'bg-[#ffd34d] text-black':'bg-[#16233a] border border-[#2d4a78]'}`}>{m}</button>)}</div>
            <div className="card p-5 mt-4">
              {gddMode==='Clássico 5v5' && <><h3 className="font-display font-black text-xl">CLÁSSICO 5V5</h3><p className="text-[#cbd8ee] mt-2">O modo principal: três rotas, selva, torres e destruição da base. Partida completa, com farm, objetivos e luta em equipe. É o modo jogável neste app.</p><button onClick={startMatch} className="btn-gold px-5 py-3 rounded-2xl font-black mt-4">Jogar Clássico 5v5 →</button></>}
              {gddMode==='Arena 3v3' && <><h3 className="font-display font-black text-xl">ARENA 3V3</h3><p className="text-[#cbd8ee] mt-2">Partidas menores e rápidas, com menos jogadores por equipe. Ideal para treinar combate, rotação e decisão rápida.</p></>}
              {gddMode==='Batalha 5v5 em rota única' && <><h3 className="font-display font-black text-xl">BATALHA 5V5 EM ROTA ÚNICA</h3><p className="text-[#cbd8ee] mt-2">Combate direto e contínuo em uma única rota. Sem selva para se esconder: a luta decide.</p></>}
              {gddMode==='Personalizado' && <><h3 className="font-display font-black text-xl">PERSONALIZADO</h3><p className="text-[#cbd8ee] mt-2">Regras e salas próprias. O organizador define as condições da partida antes de começar.</p></>}
            </div>
          </section>

          {/* 9 PROGRESSÃO */}
          <section className="mt-8">
            <div className="flex items-center gap-3"><span className="font-display font-black text-[#ffd34d] text-xl">09</span><h2 className="font-display font-black text-2xl sm:text-3xl">PROGRESSÃO E RETENÇÃO</h2></div>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3 mt-4">{['Nível da conta','Maestria por personagem','Missões diárias e semanais','Temporadas','Passe de batalha','Skins e personalizações','Conquistas','Ranking competitivo','Eventos especiais'].map(x=><div key={x} className="card p-4 font-bold">{x}</div>)}</div>
            <div className="card p-5 mt-4 border-[#ffd34d]/40"><b>Regra de monetização:</b><p className="text-[#cbd8ee] mt-1">A monetização privilegia itens cosméticos, sem transformar dinheiro em vantagem competitiva. Nenhuma compra dá dano, vida, defesa, velocidade ou habilidade superior.</p></div>
          </section>

          {/* 10 DESENVOLVIMENTO */}
          <section className="mt-8">
            <div className="flex items-center gap-3"><span className="font-display font-black text-[#ffd34d] text-xl">10</span><h2 className="font-display font-black text-2xl sm:text-3xl">FÓRMULA DE DESENVOLVIMENTO</h2></div>
            <ol className="mt-4 space-y-0 list-none">{['Conceito e identidade do jogo','Documento de design (GDD)','Protótipo de movimentação','Primeiro personagem jogável','Mapa e objetivos','Combate e habilidades','Multiplayer online','Economia e progressão','Matchmaking e ranking','Segurança e anti-cheat','Testes e balanceamento','Lançamento e operação'].map((f,i)=><li key={f} className="flex gap-4 items-start border-l-2 border-[#2fe07a] pl-4 pb-4"><span className="font-display font-black text-[#ffd34d] shrink-0">{String(i+1).padStart(2,'0')}</span><span className="font-bold pt-0.5">{f}</span></li>)}</ol>
          </section>

          {/* 11 BALANCEAMENTO */}
          <section className="mt-8">
            <div className="flex items-center gap-3"><span className="font-display font-black text-[#ffd34d] text-xl">11</span><h2 className="font-display font-black text-2xl sm:text-3xl">BALANCEAMENTO</h2></div>
            <div className="card p-5 mt-4"><h3 className="font-display font-black">CALCULADORA DE TAXA DE VITÓRIA</h3><div className="bg-[#0a1322] p-3 rounded-xl mt-3 text-center font-display font-bold">WR = Vitórias / Partidas × 100</div>
              <div className="grid sm:grid-cols-2 gap-3 mt-4"><label className="block"><span className="text-xs font-bold tracking-widest text-[#9fb0cc]">VITÓRIAS</span><input type="number" min={0} value={gddWins} onChange={e=>setGddWins(Number(e.target.value))} className="w-full mt-1 bg-[#0a1322] border border-[#26395a] rounded-xl px-3 py-2.5 font-bold"/></label><label className="block"><span className="text-xs font-bold tracking-widest text-[#9fb0cc]">PARTIDAS</span><input type="number" min={0} value={gddGames} onChange={e=>setGddGames(Number(e.target.value))} className="w-full mt-1 bg-[#0a1322] border border-[#26395a] rounded-xl px-3 py-2.5 font-bold"/></label></div>
              <div className="text-center mt-4"><div className="text-xs text-[#9fb0cc]">TAXA DE VITÓRIA (WR)</div><div className="font-display font-black text-5xl text-[#2fe07a]">{gddGames>0 ? gddWr.toFixed(1)+'%' : '—'}</div></div>
              {gddGames>0 && (gddWr>55 ? <p className="text-center font-bold text-[#ff4d5e] mt-2">⚠ Acima de 55% — pode precisar de ajuste.</p> : gddWr<45 ? <p className="text-center font-bold text-[#ffb84d] mt-2">⚠ Abaixo de 45% — pode precisar de ajuste.</p> : <p className="text-center font-bold text-[#2fe07a] mt-2">✓ Dentro da faixa 45%–55%.</p>)}
              {gddWins>gddGames && <p className="text-center text-sm text-[#ffb84d] font-bold mt-2">Vitórias não podem ser maiores que partidas.</p>}
            </div>
            <div className="card p-5 mt-4"><h3 className="font-display font-black">OUTROS INDICADORES</h3><div className="flex flex-wrap gap-2 mt-3">{['Taxa de escolha','Taxa de banimento','Dano médio','Participação em eliminações','Sobrevivência','Impacto nos objetivos','Desempenho por nível de habilidade'].map(x=><span key={x} className="chip bg-[#0a1322]">{x}</span>)}</div><p className="text-sm text-[#9fb0cc] mt-3">A análise deve considerar experiência do jogador, nível competitivo, posição e tamanho da amostra.</p></div>
          </section>

          {/* 12 GDD-001 */}
          <section className="mt-8">
            <div className="flex items-center gap-3"><span className="font-display font-black text-[#ffd34d] text-xl">12</span><h2 className="font-display font-black text-2xl sm:text-3xl">GDD-001 — CRYPY-LEGENDS / AETHERION</h2></div>
            <div className="card p-5 mt-4"><h3 className="font-display font-black text-[#2fe07a]">VISÃO</h3><p className="text-[#cbd8ee] mt-2">MOBA competitivo de fantasia com universo próprio CRYPY, partidas 5v5, câmera isométrica, PC + Mobile e identidade original CRYPY — sem copiar personagens, mapas ou identidade visual de outros MOBAs.</p></div>
            <div className="grid md:grid-cols-2 gap-4 mt-4">
              <div className="card p-5"><h3 className="font-display font-black">UNIVERSO</h3><p className="mt-2">Um mundo sustentado por <b>5 fontes de energia</b>. Uma ruptura mágica dividiu esse poder e desencadeou conflitos. Os heróis são convocados para disputar o controle das fontes.</p><ul className="mt-2 text-sm space-y-1"><li><b>Aether:</b> energia primordial</li><li><b>Relíquias:</b> objetos que ampliam poderes</li><li><b>Cristais:</b> poder central de cada equipe</li><li><b>Convergência:</b> o evento que explica a batalha</li></ul></div>
              <div className="card p-5"><h3 className="font-display font-black">ESTRUTURA DA PARTIDA</h3><ul className="mt-2 text-sm space-y-1"><li><b>Equipe Aurora — AZUL</b> vs <b>Equipe Eclipse — VERMELHO</b></li><li>Duração-alvo: <b>20–35 minutos</b></li><li>Rotas: <b>3</b> (TOP, MID, BOT)</li><li>Ressurgimento: <b>por tempo de espera</b></li><li>Vitória: <b>destruir o cristal inimigo</b></li></ul></div>
              <div className="card p-5"><h3 className="font-display font-black">CLASSES × ROTA SUGERIDA</h3><div className="mt-2 space-y-2 text-sm">{[['Guardião','TOP'],['Guerreiro','TOP'],['Assassino','JUNGLE'],['Mago','MID'],['Atirador','BOT'],['Suporte','BOT']].map(r=><div key={r[0]} className="flex justify-between bg-[#0a1322] px-3 py-2 rounded-lg"><b>{r[0]}</b><span className="text-[#ffd34d] font-bold">{r[1]}</span></div>)}</div></div>
              <div className="card p-5"><h3 className="font-display font-black">CONTROLES</h3><p className="mt-2 text-sm"><b>PC:</b> teclado e mouse, teclas QWER, clique para mover.</p><p className="mt-2 text-sm"><b>Mobile:</b> joystick virtual, botões de habilidade, mira assistida configurável, ataque automático opcional.</p><button onClick={startMatch} className="btn-gold px-4 py-2.5 rounded-xl font-black mt-3 text-sm">Testar os controles →</button></div>
              <div className="card p-5"><h3 className="font-display font-black">RANKING</h3><div className="flex flex-wrap gap-2 mt-3">{['Bronze','Prata','Ouro','Platina','Diamante','Mestre','Grão-Mestre'].map(x=><span key={x} className="chip bg-[#0a1322] text-[#ffd34d]">{x}</span>)}</div><p className="text-sm text-[#9fb0cc] mt-3">No app, seu rank atual é <b className="text-white">{tier.name}</b> com {points} pontos.</p></div>
              <div className="card p-5"><h3 className="font-display font-black">MONETIZAÇÃO</h3><p className="mt-2"><b>Free-to-Play — só cosméticos.</b> Skins, efeitos visuais, emotes e passe de temporada cosmético. Nenhuma compra dá vantagem em atributos.</p></div>
            </div>
            <div className="card p-5 mt-4"><h3 className="font-display font-black">MVP — ESCOPO DA PRIMEIRA VERSÃO</h3><div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-2 mt-3 text-sm">{[['Mapa','1'],['Rotas','3'],['Equipes','2'],['Jogadores','10'],['Heróis','10'],['Torres por rota','3 por equipe'],['Monstros especiais','2'],['Modo','Clássico 5v5'],['Plataformas','PC + Mobile'],['Idioma','Português']].map(r=><div key={r[0]} className="bg-[#0a1322] px-3 py-2 rounded-lg flex justify-between gap-2"><span>{r[0]}</span><b className="text-[#ffd34d]">{r[1]}</b></div>)}</div><p className="text-xs text-[#9fb0cc] mt-3">O elenco do app já supera o MVP com 18 heróis jogáveis.</p></div>
            <div className="card p-5 mt-4"><h3 className="font-display font-black">CRITÉRIOS DE APROVAÇÃO DO MVP</h3><ul className="mt-2 space-y-1 text-sm">{['Movimentação e combate funcionando na partida','Heróis e habilidades funcionando','Tropas, torres e objetivos funcionando','Destruição do cristal (Nexus) encerrando a partida','Interface funcional em PC e Mobile','Partida jogador + bots como protótipo de navegador','Sem vitória decidida por trapaça do cliente','Testes de desempenho e estabilidade documentados'].map(x=><li key={x}>✓ {x}</li>)}</ul></div>
          </section>

          {/* 13 DECISÕES */}
          <section className="mt-8">
            <div className="flex items-center gap-3"><span className="font-display font-black text-[#ffd34d] text-xl">13</span><h2 className="font-display font-black text-2xl sm:text-3xl">DECISÕES</h2></div>
            <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-3 mt-4">{[['UNIVERSO','Fantasy'],['CÂMERA','Isométrica'],['FORMATO','5v5'],['PLATAFORMA','PC + Mobile'],['IDENTIDADE','CRYPY original']].map(c=><div key={c[0]} className="card p-4 text-center"><div className="text-xs tracking-widest text-[#9fb0cc] font-bold">{c[0]}</div><div className="font-display font-black mt-1">{c[1]}</div></div>)}</div>
            <div className="card p-5 mt-4 border-[#2fe07a]/40"><h3 className="font-display font-black text-[#2fe07a]">PRÓXIMO MARCO</h3><p className="mt-1 font-bold text-lg">GDD-002 — Mapa de Batalha</p><p className="text-[#cbd8ee]">Detalhar as três rotas, selva, torres, bases, monstros e cristal central.</p><button onClick={()=>setScreen('match')} className="btn-gold px-5 py-3 rounded-2xl font-black mt-4">Jogar agora →</button></div>
          </section>
        </main>
      )}

      {screen==='elenco2' && (
        <main className="max-w-7xl mx-auto px-3 sm:px-5 py-5">
          <span className="chip bg-[#123a22] text-[#2fe07a]">SEGUNDA LEVA • TEMPORADA 1</span>
          <h1 className="font-display font-black text-3xl sm:text-5xl mt-2 leading-none">ELENCO 2<br/><span className="text-[#2fe07a]">SEGUNDA LEVA</span></h1>
          <p className="text-[#cbd8ee] mt-3 max-w-3xl">4 heróis novos jogáveis, 3 mapas/modos novos, HUD Mobile e o Guardião de Fogo. Nada do elenco anterior foi removido — agora são {HEROES.length} heróis.</p>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3 mt-5">{ELENCO2_IDS.map(id=>{ const h=HEROES.find(x=>x.id===id)!; return <div key={id} className="card overflow-hidden"><img src={h.img} alt={h.name} className="w-full h-56 hero-img"/><div className="p-4"><div className="flex justify-between gap-2"><b className="font-display text-lg">{h.name}</b><span className="chip" style={{color:h.color}}>{h.rarity}</span></div><div className="text-sm text-[#9fb0cc]">{h.title} • {h.role}</div><p className="text-sm mt-2 [overflow-wrap:anywhere]">{h.desc}</p><div className="text-xs mt-2">HP {h.hp} • ATK {h.atk} • DEF {h.def} • SPD {h.spd}</div><div className="mt-3 space-y-1">{h.skills.map(s=><div key={s.key} className="text-xs bg-[#0a1322] px-2 py-1.5 rounded-lg flex justify-between"><span><b className="text-[#ffd34d]">{s.key}</b> {s.name}</span><span>Dano {s.dmg} • CD {s.cd}s</span></div>)}</div><button onClick={()=>{setSelected(h); setDetail(h); startMatch();}} className="btn-gold w-full mt-3 py-2.5 rounded-xl font-black text-sm">JOGAR COM {h.name}</button></div></div>; })}</div>
          <section className="mt-6 card overflow-hidden"><div className="grid lg:grid-cols-[1fr_1fr]"><img src={imgAurion} alt="AURION ANJO — Banner do time AURORA" className="w-full h-72 lg:h-full hero-img"/><div className="p-5 sm:p-7"><span className="chip bg-[#123a22] text-[#2fe07a]">TIME AURORA • BANNER</span><h2 className="font-display font-black text-3xl mt-3">AURION ANJO<br/><span className="text-[#e8f2ff]">CAVALEIRO ALADO DE PRATA</span></h2><p className="text-[#cbd8ee] mt-2">Guardião Lendário do time AURORA. HP 3400 • DEF 180. Skin LENDÁRIA disponível no Elenco 2.</p><div className="mt-3 flex flex-wrap gap-2"><span className="chip bg-[#0a1322]">SKIN LENDÁRIA</span><span className="chip bg-[#0a1322]">ASAS DE PRATA</span><span className="chip bg-[#0a1322]">IRA DO ANJO — 800</span></div><button onClick={()=>{const h=HEROES.find(x=>x.id===25)!; setSelected(h); setDetail(h); startMatch();}} className="btn-gold px-5 py-3 rounded-2xl font-black mt-4">Jogar com AURION ANJO</button></div></div></section>
          <section className="mt-6"><h2 className="font-display font-black text-2xl">MAPAS & MODOS — ESCOLHA ANTES DA PARTIDA</h2><p className="text-[#9fb0cc]">Na partida, o mapa escolhido muda o campo: Arena Celestial e Arena Dourada usam 1 rota; Arena Dourada é 3v3.</p><div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3 mt-4">{GAME_MAPS.map(m=><div key={m.id} className={`card overflow-hidden ${selectedMap===m.id?'ring-2 ring-[#ffd34d]':''}`}><img src={m.img} alt={m.id} className="w-full h-40 hero-img"/><div className="p-4"><span className="chip bg-[#0a1322] text-[#ffd34d]">{m.tag}</span><div className="font-display font-black mt-2">{m.id}</div><div className="text-xs text-[#9fb0cc]">{m.mode} • {m.lanes}</div><p className="text-sm mt-2 [overflow-wrap:anywhere]">{m.desc}</p><button onClick={()=>startMap(m.id)} className="btn-gold w-full mt-3 py-2.5 rounded-xl font-black text-sm">JOGAR NESTE MAPA</button></div></div>)}</div></section>
          <section className="mt-6 grid lg:grid-cols-2 gap-4">
            <div className="card overflow-hidden"><img src={imgSelvaFogo} alt="Guardião de Fogo — Selva de Fogo" className="w-full h-56 hero-img"/><div className="p-5"><span className="chip bg-[#3a1200] text-[#ff8a2a]">SELVA DE FOGO • NOVO OBJETIVO</span><h2 className="font-display font-black text-2xl mt-2">{FIRE_GUARDIAN.name}</h2><p className="text-[#cbd8ee] mt-1">{FIRE_GUARDIAN.desc}</p><p className="text-sm mt-2">HP do Guardião: <b>{FIRE_GUARDIAN.hp}</b> • Buff: <b className="text-[#ff8a2a]">{FIRE_GUARDIAN.buff}</b></p><button onClick={challengeGuardian} className="mt-4 px-5 py-3 rounded-2xl font-black bg-[#ff4d2e] text-white">🔥 DESAFIAR GUARDIÃO</button>{fireBuff && <p className="mt-2 font-bold text-[#ff8a2a]">Buff ativo: +25% dano — {fireBuffLeft}s</p>}</div></div>
            <div className="card overflow-hidden"><img src={imgMobileHud} alt="Batalha Mobile CRYPY — modelo da HUD Mobile Final" className="w-full h-56 hero-img"/><div className="p-5"><span className="chip bg-[#123a22] text-[#2fe07a]">HUD MOBILE FINAL</span><h2 className="font-display font-black text-2xl mt-2">BATALHA MOBILE CRYPY</h2><p className="text-[#cbd8ee] mt-1">Modelo: 24 VS 6 • 10:45 • FPS 60. No topo FPS, ping, tempo, placar e barra HP do boss; à esquerda minimapa + retratos; embaixo joystick + TELEPORT, HEAL, OBSERVE, ataque machado e QWER com cooldowns 3 e 6.</p><button onClick={()=>setScreen('mobile')} className="btn-gold px-5 py-3 rounded-2xl font-black mt-4">ABRIR HUD MOBILE JOGÁVEL</button></div></div>
          </section>
          <div className="mt-5 flex flex-wrap gap-2"><button onClick={()=>setScreen('selecao')} className="btn-ghost px-5 py-3 rounded-2xl font-bold">Ir para SELEÇÃO DE HERÓIS →</button><button onClick={()=>setScreen('mobile')} className="btn-ghost px-5 py-3 rounded-2xl font-bold">Ir para HUD MOBILE →</button></div>
        </main>
      )}

      {screen==='selecao' && (
        <main className="max-w-7xl mx-auto px-3 sm:px-5 py-5">
          <span className="chip bg-[#123a22] text-[#2fe07a]">SELEÇÃO DE HERÓIS • ELENCO 2</span>
          <h1 className="font-display font-black text-3xl sm:text-4xl mt-2">SELEÇÃO DE HERÓIS</h1><p className="text-[#9fb0cc]">No centro, o herói em destaque. Ao redor, 60 retratos. Clique num retrato para trocar o destaque e ver os stats.</p>
          <div className="grid lg:grid-cols-[1fr_360px] gap-5 mt-5">
            <div>
              <div className="flex flex-wrap gap-2 items-center"><input value={searchName} onChange={e=>setSearchName(e.target.value)} placeholder="Buscar por nome…" className="flex-1 min-w-[180px] bg-[#0a1322] border border-[#26395a] rounded-xl px-3 py-2.5 font-bold" /><span className="text-xs font-bold tracking-widest text-[#9fb0cc]">ROLE:</span>{ROLE_FILTERS.map(r=><button key={r} onClick={()=>setRoleFilter(r)} className={`px-3 py-1.5 rounded-full text-xs font-bold ${roleFilter===r?'bg-[#ffd34d] text-black':'bg-[#16233a]'}`}>{r}</button>)}</div>
              <div className="flex flex-wrap gap-2 items-center mt-2"><span className="text-xs font-bold tracking-widest text-[#9fb0cc]">UNIVERSO:</span>{UNIVERSE_FILTERS.map(u=><button key={u} onClick={()=>setUniverseFilter(u)} className={`px-3 py-1.5 rounded-full text-xs font-bold ${universeFilter===u?'bg-[#2fe07a] text-black':'bg-[#16233a]'}`}>{u}</button>)}<span className="text-xs text-[#9fb0cc] ml-auto">{filteredPortraits.length} retratos</span></div>
              <div className="card p-4 mt-4"><div className="text-center"><div className="mx-auto w-44 h-44 sm:w-56 sm:h-56 rounded-full overflow-hidden border-4 border-[#ffd34d] shadow-[0_0_40px_rgba(255,211,77,.35)]"><img src={spotlight.img} alt={spotlight.name} className="w-full h-full hero-img"/></div><div className="font-display font-black text-2xl mt-3">{spotlight.name}</div><div className="text-[#9fb0cc] text-sm">{spotlight.title} • {spotlight.role} • {spotlight.rarity}</div><p className="text-sm mt-2 max-w-md mx-auto [overflow-wrap:anywhere]">{spotlight.desc}</p><div className="flex flex-wrap justify-center gap-2 mt-3"><span className="chip bg-[#0a1322]">HP {spotlight.hp}</span><span className="chip bg-[#0a1322]">ATK {spotlight.atk}</span><span className="chip bg-[#0a1322]">DEF {spotlight.def}</span><span className="chip bg-[#0a1322]">SPD {spotlight.spd}</span></div><div className="flex flex-wrap justify-center gap-2 mt-3">{(['Skins','Montarias','Habilidades','Talentos'] as const).map(t=><button key={t} onClick={()=>setSelectionTab(t)} className={`px-4 py-2 rounded-xl font-bold text-sm ${selectionTab===t?'bg-[#ffd34d] text-black':'bg-[#16233a]'}`}>{t}</button>)}</div><div className="mt-3 text-sm text-left max-w-md mx-auto bg-[#0a1322] p-3 rounded-xl">{selectionTab==='Habilidades' ? spotlight.skills.map(s=><div key={s.key} className="flex justify-between py-1 border-b border-[#1e304f] last:border-0"><span><b className="text-[#ffd34d]">{s.key}</b> {s.name}</span><span>Dano {s.dmg} • CD {s.cd}s</span></div>) : selectionTab==='Skins' ? <p>Skins de {spotlight.name}: Padrão, Colmeia e {spotlight.id===25?'LENDÁRIA — Cavaleiro Alado de Prata':'Épica da Segunda Leva'}. Skins são visuais e não mudam atributos.</p> : selectionTab==='Montarias' ? <p>Montarias: Lobo da Colmeia, Corcel de Cristal e Grifo de Aetherion. Visuais para a tela de seleção.</p> : <p>Talentos de {spotlight.name}: +ATK, +DEF, +Velocidade e +Regen. Escolha o caminho antes de apertar READY.</p>}</div><button onClick={()=>{setSelected(spotlight); setDetail(spotlight); startMatch();}} className="btn-gold w-full max-w-md mt-4 py-4 rounded-2xl font-display font-black text-xl">✓ READY — JOGAR COM {spotlight.name}</button></div></div>
              <div className="grid grid-cols-5 sm:grid-cols-6 md:grid-cols-8 lg:grid-cols-10 gap-2 mt-4">{filteredPortraits.map(h=><button key={h.id} onClick={()=>setSpotlight(h)} title={h.name} className={`group text-center ${spotlight.id===h.id?'ring-2 ring-[#ffd34d] rounded-full':''}`}><img src={h.img} alt={h.name} className="w-full aspect-square rounded-full object-cover border-2 border-[#26395a] group-hover:border-[#ffd34d]"/><span className="block text-[9px] leading-tight mt-1 font-bold [overflow-wrap:anywhere]">{h.name}</span></button>)}</div>
              {filteredPortraits.length===0 && <p className="text-center text-[#9fb0cc] mt-4">Nenhum retrato com esses filtros. Limpe a busca ou escolha outro filtro.</p>}
            </div>
            <aside className="card p-4 h-fit lg:sticky lg:top-24"><img src={spotlight.img} alt={spotlight.name} className="w-full h-72 rounded-2xl hero-img"/><div className="font-display font-black text-2xl mt-3">{spotlight.name}</div><div className="text-[#9fb0cc]">{spotlight.title}</div><div className="grid grid-cols-2 gap-2 mt-3 text-sm">{[['HP',spotlight.hp],['ATK',spotlight.atk],['DEF',spotlight.def],['SPD',spotlight.spd]].map(([k,v])=><div key={k as string} className="bg-[#0a1322] px-3 py-2 rounded-xl flex justify-between"><span>{k}</span><b>{v}</b></div>)}</div><button onClick={()=>{setSelected(spotlight); setDetail(spotlight); setScreen('heroes');}} className="btn-ghost w-full mt-3 py-2.5 rounded-xl font-bold">Ver detalhe completo</button><button onClick={()=>{setSelected(spotlight); setDetail(spotlight); startMatch();}} className="btn-gold w-full mt-2 py-3 rounded-xl font-black">JOGAR AGORA</button><p className="text-xs text-[#9fb0cc] mt-2">Mapa atual: <b className="text-white">{selectedMap}</b>. Troque o mapa em ELENCO 2 ou na HOME.</p></aside>
          </div>
        </main>
      )}

      {screen==='mobile' && (
        <main className="max-w-5xl mx-auto px-3 sm:px-5 py-5">
          <span className="chip bg-[#123a22] text-[#2fe07a]">HUD MOBILE FINAL • JOGÁVEL</span>
          <h1 className="font-display font-black text-3xl sm:text-4xl mt-2">BATALHA MOBILE CRYPY</h1>
          <p className="text-[#9fb0cc] mt-1">Modelo da tela: 24 VS 6 • 10:45 • FPS 60. Esta HUD é jogável: joystick move o herói, QWER disparam skills com cooldown, HEAL cura, TELEPORT volta à base, OBSERVE revela inimigos.</p>
          <div className="grid lg:grid-cols-[200px_1fr] gap-3 mt-4">
            <div className="card overflow-hidden"><img src={imgMobileHud} alt="Modelo da HUD Mobile — Batalha Mobile CRYPY" className="w-full h-44 hero-img"/><div className="p-3 text-sm"><b>Modelo da HUD</b><p className="text-[#9fb0cc]">A tela de referência da Batalha Mobile CRYPY. A HUD jogável está ao lado / abaixo.</p></div></div>
            <div className="card overflow-hidden">
              <div className="bg-black/60 px-3 py-2 flex flex-wrap justify-between gap-2 text-xs font-black"><span>FPS 60</span><span>PING 28ms</span><span>⏱ {Math.floor(mobileDemo.time/60)}:{String(mobileDemo.time%60).padStart(2,'0')}</span><span className="text-[#2fe07a]">24 VS 6</span><span>PLACAR AZUL 24 — 6 VERMELHO</span></div>
              <div className="px-3 py-2"><div className="flex justify-between text-xs font-bold"><span>👹 BOSS HP</span><span>{mobileDemo.enemyHp} / 1200</span></div><div className="h-3 bg-[#0a1322] rounded-full overflow-hidden mt-1"><div className="h-full bg-[#ff4d5e] transition-all" style={{width:`${mobileDemo.enemyHp/1200*100}%`}}/></div><div className="flex justify-between text-xs font-bold mt-2"><span>❤️ SEU HP {mobileDemo.hp} / {mobileDemo.maxHp}</span><span>{observeOn?'👁 INIMIGOS REVELADOS':'👁 OBSERVE para revelar'}</span></div><div className="h-3 bg-[#0a1322] rounded-full overflow-hidden mt-1"><div className="h-full bg-[#2fe07a] transition-all" style={{width:`${mobileDemo.hp/mobileDemo.maxHp*100}%`}}/></div></div>
              <div className="relative h-64 sm:h-72 bg-gradient-to-br from-[#0d3320] via-[#0e2a1e] to-[#1a0e2e] overflow-hidden mx-3 rounded-xl border border-[#26395a]">
                <div className="absolute left-2 top-2 w-16 h-16 rounded-xl bg-black/50 border border-white/20 p-1 text-[8px] font-bold">MINIMAPA<div className="w-full h-8 bg-[#0a2418] rounded mt-1 relative"><span className="absolute w-2 h-2 rounded-full bg-[#2fe07a]" style={{left:`${mobileDemo.x}%`,top:`${mobileDemo.y}%`}}/><span className="absolute w-2 h-2 rounded-full bg-[#ff4d5e] right-1 top-1"/></div>TIME</div>
                <div className="absolute left-2 top-20 space-y-1">{HEROES.slice(0,4).map(h=><div key={h.id} className="flex items-center gap-1 bg-black/50 rounded-full pr-2"><img src={h.img} alt={h.name} className="w-6 h-6 rounded-full object-cover"/><span className="text-[9px] font-bold">{h.name}</span></div>)}</div>
                <div className="absolute w-14 h-14 rounded-full overflow-hidden border-2 border-[#ffd34d] transition-all" style={{left:`${mobileDemo.x}%`,top:`${mobileDemo.y}%`}}><img src={spotlight.img} alt={spotlight.name} className="w-full h-full object-cover"/></div>
                <div className={`absolute w-12 h-12 rounded-full overflow-hidden border-2 border-[#ff4d5e] transition-all ${observeOn?'opacity-100 ring-2 ring-[#ffd34d]':'opacity-40'}`} style={{left:'72%',top:'28%'}}><img src={imgKael} alt="Inimigo revelado" className="w-full h-full object-cover"/></div>
                <div className="absolute bottom-2 left-1/2 -translate-x-1/2 bg-black/70 px-3 py-1 rounded-full text-xs font-bold">{mobileDemo.log}</div>
              </div>
              <div className="p-3 grid grid-cols-[110px_1fr] gap-3 items-end">
                <div className="relative w-28 h-28 mx-auto rounded-full bg-black/40 border border-white/20 grid place-items-center"><span className="text-[10px] font-bold text-[#9fb0cc]">JOYSTICK</span><button aria-label="Mover para cima" onClick={()=>mobileMove(0,-6)} className="absolute top-1 left-1/2 -translate-x-1/2 w-8 h-8 rounded-full bg-[#16233a] font-black">↑</button><button aria-label="Mover para baixo" onClick={()=>mobileMove(0,6)} className="absolute bottom-1 left-1/2 -translate-x-1/2 w-8 h-8 rounded-full bg-[#16233a] font-black">↓</button><button aria-label="Mover para esquerda" onClick={()=>mobileMove(-6,0)} className="absolute left-1 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-[#16233a] font-black">←</button><button aria-label="Mover para direita" onClick={()=>mobileMove(6,0)} className="absolute right-1 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-[#16233a] font-black">→</button><button aria-label="Centro do joystick" onClick={()=>setJoyActive(v=>!v)} className={`w-10 h-10 rounded-full font-black ${joyActive?'bg-[#2fe07a] text-black':'bg-[#ffd34d] text-black'}`}>◉</button></div>
                <div className="flex flex-wrap gap-2 justify-end">
                  <button onClick={mobileTeleport} className="px-3 py-2.5 rounded-xl bg-[#38e1ff] text-black font-black text-xs">TELEPORT {mobileDemo.teleportCd>0?`(${mobileDemo.teleportCd}s)`:''}</button>
                  <button onClick={mobileHeal} className="px-3 py-2.5 rounded-xl bg-[#2fe07a] text-black font-black text-xs">HEAL {mobileDemo.healCd>0?`(${mobileDemo.healCd}s)`:''}</button>
                  <button onClick={mobileObserve} className="px-3 py-2.5 rounded-xl bg-[#b46cff] text-white font-black text-xs">OBSERVE {mobileDemo.observeCd>0?`(${mobileDemo.observeCd}s)`:''}</button>
                  <button onClick={()=>mobileSkill(0)} className="w-14 h-14 rounded-full bg-[#ff4d5e] font-display font-black text-lg relative overflow-hidden">🪓{mobileDemo.cds[0]>0 && <span className="absolute inset-0 bg-black/70 grid place-items-center text-xs">{mobileDemo.cds[0]}</span>}</button>
                  {(['Q','W','E','R'] as const).map((k,i)=><button key={k} onClick={()=>mobileSkill(i)} className="w-14 h-14 rounded-full bg-[#16233a] border-2 border-[#ffd34d] font-display font-black text-lg relative overflow-hidden">{k}{mobileDemo.cds[i]>0 && <span className="absolute inset-0 bg-black/70 grid place-items-center text-xs text-[#ffd34d]">{mobileDemo.cds[i]}s</span>}</button>)}
                </div>
              </div>
              <div className="px-3 pb-3 flex flex-wrap gap-2"><button onClick={startWithMobileHud} className="btn-gold flex-1 min-w-[220px] py-3.5 rounded-2xl font-display font-black">▶ JOGAR COM ESSA HUD</button><button onClick={()=>setScreen('selecao')} className="btn-ghost px-4 py-3 rounded-2xl font-bold">Trocar herói na Seleção</button></div>
              <p className="px-3 pb-3 text-xs text-[#9fb0cc]">Cooldowns da HUD: Q 3s • W 3s • E 6s • R 6s. Na partida real, os cooldowns de cada herói aparecem no painel de skills.</p>
            </div>
          </div>
        </main>
      )}

      {screen==='gameplay' && (
        <main className="max-w-7xl mx-auto px-3 sm:px-5 py-5">
          <span className="chip bg-[#123a22] text-[#2fe07a]">REFERÊNCIA OFICIAL DE GAMEPLAY • GAMEPLAY CORE 001</span>
          <h1 className="font-display font-black text-3xl sm:text-5xl mt-2 leading-none">GAMEPLAY<br/><span className="text-[#2fe07a]">CORE 001</span></h1>
          <p className="text-[#cbd8ee] mt-3 max-w-3xl">A referência oficial de gameplay do CRYPY LEGENDS. Complementa a identidade fantasy original e estabelece as regras fundamentais do MOBA. As calculadoras antigas continuam nas abas FÓRMULA MOBA e GDD / FÓRMULA — a fórmula abaixo é a <b>OFICIAL</b>.</p>
          <section className="mt-6"><h2 className="font-display font-black text-2xl">1 • ESTRUTURA OFICIAL DA PARTIDA</h2><div className="card p-2 sm:p-4 mt-3 overflow-x-auto"><table className="w-full text-left min-w-[520px]"><thead><tr className="text-[#9fb0cc] text-xs tracking-widest"><th className="py-2 px-2">SISTEMA</th><th>DEFINIÇÃO</th></tr></thead><tbody>{CORE_STRUCTURE.map(r=><tr key={r.s} className="border-t border-[#1e304f]"><td className="py-3 px-2 font-black">{r.s}</td><td>{r.d}</td></tr>)}</tbody></table></div></section>
          <section className="mt-8"><h2 className="font-display font-black text-2xl">2 • CINCO FUNÇÕES</h2><div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-3 mt-3">{CORE_ROLES.map(r=><div key={r.name} className="card p-4"><div className="font-display font-black text-[#ffd34d]">{r.name}</div><p className="text-sm mt-1">{r.desc}</p><p className="text-xs text-[#9fb0cc] mt-2">Rota sugerida: <b className="text-white">{r.lane}</b></p><p className="text-xs text-[#9fb0cc]">Exemplo: <b className="text-white">{r.example}</b></p><button onClick={()=>setScreen('guardioes')} className="mt-3 text-xs font-bold text-[#2fe07a]">Ver Guardião →</button></div>)}</div></section>
          <section className="mt-8"><h2 className="font-display font-black text-2xl">3 • FÓRMULA OFICIAL <span className="chip bg-[#ffd34d] text-black ml-2">OFICIAL</span></h2><div className="card p-5 mt-3 text-center"><div className="font-display font-black text-xl sm:text-3xl">D = max(0, A(1 − R) − B)</div><div className="font-display font-black text-lg sm:text-2xl mt-2 text-[#2fe07a]">HP<sub>atual</sub> = max(0, HP<sub>anterior</sub> − D)</div><p className="text-sm text-[#9fb0cc] mt-3">D = dano final • A = ataque do atacante • R = percentual de redução da defesa (0 a 0,9) • B = bloqueio adicional. Exemplo: D = 100(1 − 0,5) − 0 = <b className="text-white">50</b>.</p><p className="mt-2 text-[#cbd8ee]">Permite adicionar armaduras, escudos, resistências e habilidades defensivas sem misturar suas funções.</p></div>
            <div className="grid md:grid-cols-2 gap-4 mt-4">
              <div className="card p-5"><h3 className="font-display font-black">CALCULADORA 1 — DANO FINAL (OFICIAL)</h3><div className="grid grid-cols-3 gap-3 mt-3"><label className="block"><span className="text-xs font-bold tracking-widest text-[#9fb0cc]">ATAQUE A</span><input type="number" min={0} value={coreA} onChange={e=>setCoreA(Number(e.target.value))} className="w-full mt-1 bg-[#0a1322] border border-[#26395a] rounded-xl px-3 py-2.5 font-bold"/></label><label className="block"><span className="text-xs font-bold tracking-widest text-[#9fb0cc]">REDUÇÃO R (0–0,9)</span><input type="number" min={0} max={0.9} step="0.05" value={coreR} onChange={e=>setCoreR(Number(e.target.value))} className="w-full mt-1 bg-[#0a1322] border border-[#26395a] rounded-xl px-3 py-2.5 font-bold"/></label><label className="block"><span className="text-xs font-bold tracking-widest text-[#9fb0cc]">BLOQUEIO B</span><input type="number" min={0} value={coreB} onChange={e=>setCoreB(Number(e.target.value))} className="w-full mt-1 bg-[#0a1322] border border-[#26395a] rounded-xl px-3 py-2.5 font-bold"/></label></div><div className="text-center mt-4"><div className="text-xs text-[#9fb0cc]">DANO FINAL D</div><div className="font-display font-black text-5xl text-[#ff4d5e]">{coreD.toFixed(1)}</div><div className="text-xs mt-1">{coreA} × (1 − {Math.min(0.9,Math.max(0,coreR))}) − {Math.max(0,coreB)} = {coreD.toFixed(1)}</div></div><button onClick={()=>{setCoreA(100); setCoreR(0.5); setCoreB(0);}} className="btn-ghost px-4 py-2 rounded-xl font-bold mt-3 text-sm">Usar exemplo 100 / 0,5 / 0 = 50</button></div>
              <div className="card p-5"><h3 className="font-display font-black">CALCULADORA 2 — VIDA ATUAL (OFICIAL)</h3><div className="grid grid-cols-2 gap-3 mt-3"><label className="block"><span className="text-xs font-bold tracking-widest text-[#9fb0cc]">HP ANTERIOR</span><input type="number" min={0} value={coreHpPrev} onChange={e=>setCoreHpPrev(Number(e.target.value))} className="w-full mt-1 bg-[#0a1322] border border-[#26395a] rounded-xl px-3 py-2.5 font-bold"/></label><label className="block"><span className="text-xs font-bold tracking-widest text-[#9fb0cc]">DANO D</span><input type="number" min={0} value={coreDInput} onChange={e=>setCoreDInput(Number(e.target.value))} className="w-full mt-1 bg-[#0a1322] border border-[#26395a] rounded-xl px-3 py-2.5 font-bold"/></label></div><div className="text-center mt-4"><div className="text-xs text-[#9fb0cc]">HP ATUAL</div><div className="font-display font-black text-5xl text-[#2fe07a]">{coreHpNow}</div><div className="text-xs mt-1">max(0, {coreHpPrev} − {Math.max(0,coreDInput)}) = {coreHpNow}</div></div><button onClick={()=>setCoreDInput(Math.round(coreD))} className="btn-ghost px-4 py-2 rounded-xl font-bold mt-3 text-sm">Usar D da Calculadora 1</button><button onClick={()=>startMatch()} className="btn-gold px-4 py-2 rounded-xl font-black mt-3 ml-2 text-sm">Testar na partida →</button></div>
            </div><p className="text-sm text-[#9fb0cc] mt-3">Na partida jogável, o dano usa esta fórmula oficial, o HP nunca fica abaixo de 0, o Supremo só desbloqueia no nível 6, os níveis vão de 1 a 18 e as ondas saem a cada 30 segundos.</p></section>
          <section className="mt-8"><h2 className="font-display font-black text-2xl">4 • CICLO DE PARTIDA</h2><p className="text-[#9fb0cc]">Toque em cada passo para destacá-lo. No fim, o cristal decide: Não volta para o Combate — Sim é VITÓRIA.</p><div className="flex flex-wrap items-center gap-2 mt-3">{CORE_CYCLE.map((s,i)=><span key={s} className="flex items-center gap-2"><button onClick={()=>setCycleStep(i)} className={`px-4 py-2.5 rounded-full font-bold text-sm ${cycleStep===i?'bg-[#ffd34d] text-black':'bg-[#16233a] border border-[#2d4a78]'}`}>{i+1}. {s}</button>{i<CORE_CYCLE.length-1 && <span className="text-[#ffd34d] font-black">→</span>}</span>)}</div><div className="card p-5 mt-4"><div className="font-display font-black text-xl">{cycleStep+1}. {CORE_CYCLE[cycleStep]}</div><p className="text-[#cbd8ee] mt-1">{cycleStep===0?'Escolha 1 herói por jogador e monte o time de 5.':cycleStep===1?'00:00 — todos na base, prontos para a partida.':cycleStep===2?'Minions saem das bases e marcham pelas rotas.':cycleStep===3?'Mate unidades e heróis para ganhar ouro e experiência.':cycleStep===4?'Suba de nível, aprenda e melhore habilidades. Supremo no nível 6.':cycleStep===5?'Volte à base, gaste ouro e compre até 6 itens.':cycleStep===6?'Lute com o time, dispute selva e objetivos.':cycleStep===7?'Destrua as torres em ordem: Frente → Meio → Entrada da Base.':cycleStep===8?'Derrote o Guardião da Porta e invada a base inimiga.':'Cristal destruído? Não → volta para Combate e objetivos. Sim → VITÓRIA!'}</p><div className="flex flex-wrap gap-2 mt-3"><button onClick={()=>setCycleStep(v=>(v+1)%CORE_CYCLE.length)} className="btn-gold px-4 py-2 rounded-xl font-black text-sm">Próximo passo →</button><button onClick={()=>setScreen('guardioes')} className="btn-ghost px-4 py-2 rounded-xl font-bold text-sm">Escolher herói</button></div></div></section>
          <section className="mt-8"><h2 className="font-display font-black text-2xl">5 • PRÓXIMA IMPLEMENTAÇÃO NO UNITY URP</h2><ol className="mt-3 space-y-0 list-none">{CORE_UNITY.map(([n,t])=><li key={n} className="flex gap-4 items-start border-l-2 border-[#2fe07a] pl-4 pb-3"><span className="font-display font-black text-[#ffd34d]">{n}</span><span className="font-bold">{t}</span></li>)}</ol><div className="card p-5 mt-3 border-[#ffd34d]/40"><b>Aviso — ouro da partida × CCG:</b><p className="text-[#cbd8ee] mt-1">O ouro da partida é independente do CCG. O ouro compra equipamentos durante o combate; CCG pertence à economia interna do CRYPY LAND.</p><p className="font-display font-black text-lg mt-3 text-[#2fe07a]">Cinco heróis. Uma equipe. Uma estratégia. A vitória pertence à união, não apenas ao maior número de eliminações.</p></div></section>
          <section className="mt-8"><h2 className="font-display font-black text-2xl">6 • MAPA — COLMEIA DE CRISTAL</h2><div className="card p-5 mt-3"><div className="max-w-md mx-auto text-center font-bold space-y-1"><div className="bg-[#ffd34d] text-black rounded-xl py-2 px-3">💎 NÚCLEO INIMIGO 💎</div><div className="grid grid-cols-2 gap-2"><div className="bg-[#16233a] rounded-xl py-2">🐝 ROTA SUPERIOR</div><div className="bg-[#16233a] rounded-xl py-2">🐝 ROTA INFERIOR</div></div><div className="bg-[#0a1322] rounded-xl py-2">ROTA CENTRAL</div><div className="grid grid-cols-2 gap-2"><div className="bg-[#123a22] rounded-xl py-2">🌿 SELVA</div><div className="bg-[#123a22] rounded-xl py-2">🌿 SELVA</div></div><div className="bg-[#2fe07a] text-black rounded-xl py-2 px-3">💚 SEU NÚCLEO 💚</div></div><div className="overflow-x-auto mt-4"><table className="w-full text-left min-w-[520px]"><thead><tr className="text-[#9fb0cc] text-xs tracking-widest"><th className="py-2 px-2">ELEMENTO</th><th>DESCRIÇÃO</th></tr></thead><tbody>{CORE_MAP_ROWS.map(r=><tr key={r.e} className="border-t border-[#1e304f]"><td className="py-3 px-2 font-black">{r.e}</td><td>{r.d}</td></tr>)}</tbody></table></div></div></section>
          <section className="mt-8"><h2 className="font-display font-black text-2xl">7 • CONDIÇÃO DE VITÓRIA</h2><div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3 mt-3">{[['PASSO 1','Destruir Torres em ordem (Frente → Meio → Entrada da Base)'],['PASSO 2','Derrotar o Guardião da Porta'],['PASSO 3','Atacar o Núcleo Infinito'],['PASSO 4','Núcleo destruído = 🏆 VITÓRIA!']].map(([t,d])=><div key={t} className="card p-5"><div className="font-display font-black text-[#ffd34d]">{t}</div><p className="mt-1 font-bold">{d}</p></div>)}</div><button onClick={startMatch} className="btn-gold px-6 py-3.5 rounded-2xl font-black mt-4">JOGAR COM A REGRA OFICIAL →</button></section>
        </main>
      )}
      {screen==='guardioes' && (
        <main className="max-w-7xl mx-auto px-3 sm:px-5 py-5">
          <span className="chip bg-[#123a22] text-[#2fe07a]">GAMEPLAY CORE 001 • 10 GUARDIÕES</span>
          <h1 className="font-display font-black text-3xl sm:text-5xl mt-2 leading-none">10 GUARDIÕES<br/><span className="text-[#2fe07a]">FICHAS COMPLETAS</span></h1>
          <p className="text-[#cbd8ee] mt-3 max-w-3xl">Toque em um card para expandir a ficha completa. Todos os 10 Guardiões também são jogáveis na seleção de heróis e na partida — escolha um e aperte JOGAR.</p>
          <div className="grid md:grid-cols-2 gap-4 mt-6">{GUARDIAN_DETAILS.map((g,gi)=>{ const playable=HEROES.find(h=>h.name===g.name); const open=openGuardian===gi; return <article key={g.name} className={`card overflow-hidden ${open?'ring-2 ring-[#ffd34d]':''}`}><button onClick={()=>setOpenGuardian(open?null:gi)} className="w-full text-left p-4 sm:p-5 flex justify-between gap-3 items-start"><div><div className="text-[11px] tracking-widest text-[#9fb0cc] font-bold">{g.team}</div><div className="font-display font-black text-2xl mt-1">{gi+1}. {g.name}</div><div className="text-sm text-[#9fb0cc]">{g.role} • Dificuldade {g.stars} • Linha: {g.lane}</div><p className="text-sm italic mt-2 text-[#cbd8ee]">“{g.quote}”</p></div><span className="shrink-0 bg-[#16233a] px-3 py-2 rounded-full font-black text-sm">{open?'− Fechar':'+ Ficha'}</span></button>{open && <div className="px-4 sm:px-5 pb-5"><div className="overflow-x-auto"><table className="w-full text-left min-w-[420px]"><thead><tr className="text-[#9fb0cc] text-xs tracking-widest"><th className="py-2">ESTATÍSTICA</th><th>INICIAL</th><th>MÁXIMO</th></tr></thead><tbody>{g.stats.map(s=><tr key={s[0]} className="border-t border-[#1e304f]"><td className="py-2 font-bold">{s[0]}</td><td>{s[1]}</td><td className="text-[#ffd34d] font-black">{s[2]}</td></tr>)}</tbody></table></div><div className="space-y-2 mt-4">{g.skills.map(s=><div key={s.k} className="bg-[#0a1322] p-3 rounded-xl"><div className="flex flex-wrap justify-between gap-2 font-bold"><span><span className="text-[#ffd34d] mr-2">{s.k}</span>{s.n}</span><span className="text-xs">Custo: {s.c} • Recarga: {s.cd}</span></div><p className="text-sm text-[#9fb0cc] mt-1">{s.d}</p></div>)}</div><button onClick={()=>{ if(playable){ setSelected(playable); setDetail(playable); startMatch(); } }} className="btn-gold w-full mt-4 py-3 rounded-2xl font-black">JOGAR COM {g.name}</button></div>}</article>; })}</div>
          <div className="card p-5 mt-5"><h2 className="font-display font-black">PROGRESSÃO — DOIS NÚMEROS, SEM CONFUSÃO</h2><p className="mt-2">Neste documento de Guardiões, o pico das fichas é mostrado no <b>Nível 10</b>. Na regra <b>CORE 001</b>, o máximo da partida é o <b>Nível 18</b> — e na partida jogável deste app os níveis vão de 1 a 18, com o Supremo liberado no nível 6.</p></div>
        </main>
      )}
      {screen==='itens' && (
        <main className="max-w-7xl mx-auto px-3 sm:px-5 py-5">
          <span className="chip bg-[#123a22] text-[#2fe07a]">LOJA DA COLMEIA • GAMEPLAY CORE 001</span>
          <h1 className="font-display font-black text-3xl sm:text-5xl mt-2 leading-none">ITENS<br/><span className="text-[#ffd34d]">LOJA DA COLMEIA</span></h1>
          <p className="text-[#cbd8ee] mt-3 max-w-3xl">Você volta à base, gasta ouro e compra até <b>6 itens</b> por partida. Cada item tem estatísticas e efeitos únicos. Itens aumentam Vida, Dano, Velocidade, Cura e Mana.</p>
          <div className="flex flex-wrap gap-2 mt-4">{['Todos','DEFESA','ATAQUE','MÁGICO','MOVIMENTO'].map(c=><button key={c} onClick={()=>setItemCat(c)} className={`px-4 py-2 rounded-full font-bold text-sm ${itemCat===c?'bg-[#ffd34d] text-black':'bg-[#16233a]'}`}>{c}</button>)}</div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3 mt-4">{CORE_ITEMS.filter(i=>itemCat==='Todos'||i.cat===itemCat).map(i=><div key={i.name} className="card p-4"><div className="flex justify-between gap-2"><div><span className="chip bg-[#0a1322] text-[#ffd34d]">{i.cat}</span><div className="font-display font-black mt-2 [overflow-wrap:anywhere]">{i.name}</div></div><span className="text-[#ffd34d] font-black shrink-0">{i.price} ouro</span></div><p className="text-sm mt-2">{i.eff}</p><p className="text-xs text-[#9fb0cc] mt-1">Passivo: {i.pas}</p></div>)}</div>
          <section className="mt-8"><h2 className="font-display font-black text-2xl">RECEITAS — ITENS AVANÇADOS</h2><p className="text-[#9fb0cc]">Itens básicos se combinam para formar itens lendários.</p><div className="grid md:grid-cols-3 gap-3 mt-3">{CORE_RECIPES.map(r=><div key={r.name} className="card p-5 border-[#ffd34d]/40"><div className="font-display font-black">{r.name}</div><p className="text-sm text-[#9fb0cc] mt-1">{r.recipe}</p><p className="text-sm mt-2">{r.eff}</p><div className="text-[#ffd34d] font-black mt-2">{r.price} ouro</div></div>)}</div></section>
          <section className="mt-8 grid md:grid-cols-3 gap-4"><div className="card p-5"><h2 className="font-display font-black">ECONOMIA</h2><ul className="mt-2 space-y-1 text-sm"><li>Matar unidade: <b>15–25 Ouro</b></li><li>Matar herói: <b>150–300 Ouro</b></li><li>Destruir torre: <b>200 Ouro para TODO o time</b></li></ul></div><div className="card p-5"><h2 className="font-display font-black">ONDAS DE GUERRA</h2><p className="mt-2 text-sm">A cada <b>30s</b>: 3 Guerreiros Básicos, 1 Guardião resistente e 1 Líder a cada 5 ondas.</p></div><div className="card p-5"><h2 className="font-display font-black">PROGRESSÃO</h2><ul className="mt-2 space-y-1 text-sm"><li>Nível 1: começa com 1 habilidade</li><li>Nível 3: todas as básicas</li><li>Nível 6: Supremo liberado</li><li>Nível 10 (neste documento) / Nível 18 (CORE 001)</li></ul></div></section>
          <section className="mt-8"><h2 className="font-display font-black text-2xl">MONSTROS DA SELVA</h2><div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3 mt-3">{CORE_MONSTERS.map(m=><div key={m.name} className="card p-4"><b>{m.name}</b><p className="text-sm text-[#9fb0cc] mt-1">{m.bonus}</p></div>)}</div></section>
          <button onClick={startMatch} className="btn-gold px-6 py-3.5 rounded-2xl font-black mt-6">JOGAR E COMPRAR ITENS NA PARTIDA →</button>
        </main>
      )}
      {screen==='hud' && (
        <main className="max-w-7xl mx-auto px-3 sm:px-5 py-5">
          <span className="chip bg-[#123a22] text-[#2fe07a]">INTERFACE DO JOGADOR • GAMEPLAY CORE 001</span>
          <h1 className="font-display font-black text-3xl sm:text-5xl mt-2 leading-none">HUD<br/><span className="text-[#2fe07a]">INTERFACE DO JOGADOR</span></h1>
          <p className="text-[#cbd8ee] mt-3 max-w-3xl">O layout da HUD do CRYPY LEGENDS, com o exemplo do REI DOURADO. Os números abaixo são o exemplo do documento — na partida, eles mudam com o seu herói.</p>
          <div className="card overflow-hidden mt-6"><div className="bg-black/60 px-3 sm:px-4 py-3 flex flex-wrap justify-between gap-2 text-sm font-black"><span>🏆 PLACAR</span><span>LUZ 12:45</span><span className="text-[#ffd34d]">32 : 28</span><span>SOMBRA</span></div><div className="grid md:grid-cols-[240px_1fr] gap-4 p-4 sm:p-5"><div><div className="bg-[#0a1322] rounded-2xl p-3"><div className="font-bold text-sm">🗺 MINIMAPA</div><div className="relative h-36 bg-[#0a2418] rounded-xl mt-2 border border-[#26395a] overflow-hidden"><span className="absolute w-3 h-3 rounded-full bg-[#2fe07a] left-3 bottom-3"/><span className="absolute w-3 h-3 rounded-full bg-[#ff4d5e] right-3 top-3"/><span className="absolute text-[10px] left-2 top-2">LUZ</span><span className="absolute text-[10px] right-2 bottom-2">SOMBRA</span></div><div className="text-xs mt-2">🐜 ONDAS: 35s</div><div className="text-xs mt-1">🐉 OBJETIVOS: 🌳 Livre • 🔥 Livre • ✨ 2:15 restante</div></div></div><div><div className="flex flex-wrap justify-between gap-2"><div><div className="font-display font-black text-xl">🦁 REI DOURADO • Nível 4</div><div className="text-sm text-[#9fb0cc]">Tanque • Linha Superior</div></div><div className="text-right"><div className="font-black text-[#ffd34d]">💰 OURO: 450 / 1.500</div><div className="text-xs text-[#9fb0cc]">Tempo 00:04:20 • Rota Superior • Próximo à Torre 1</div></div></div><div className="mt-3"><div className="flex justify-between text-sm font-bold"><span>❤ VIDA 650 / 2800</span><span>23%</span></div><div className="h-4 bg-[#0a1322] rounded-full overflow-hidden mt-1"><div className="h-full bg-[#2fe07a]" style={{width:'23%'}}/></div><div className="flex justify-between text-sm font-bold mt-3"><span>⚡ ENERGIA 350 / 850</span><span>41%</span></div><div className="h-3 bg-[#0a1322] rounded-full overflow-hidden mt-1"><div className="h-full bg-[#38e1ff]" style={{width:'41%'}}/></div><div className="flex gap-3 mt-3 text-sm"><span>⚔ ATAQUE <b>28</b></span><span>🛡 DEFESA <b>22</b></span></div></div><div className="mt-4"><div className="text-xs font-bold tracking-widest text-[#9fb0cc]">HABILIDADES</div><div className="grid grid-cols-4 gap-2 mt-2">{[['Q','🛡','Escudo de Luz'],['W','⚔','Investida Real'],['E','🚩','Bandeira'],['R','🏅','Última Muralha']].map(([k,ic,n])=><div key={k} className="bg-[#16233a] border border-[#2d4a78] rounded-xl p-2 text-center"><div className="font-display font-black text-lg">{k}</div><div className="text-lg">{ic}</div><div className="text-[11px] leading-tight">{n}</div></div>)}</div><div className="text-xs font-bold tracking-widest text-[#9fb0cc] mt-4">6 SLOTS DE ITENS</div><div className="grid grid-cols-6 gap-2 mt-2">{[1,2,3,4,5,6].map(i=><div key={i} className="aspect-square bg-[#0a1322] border border-dashed border-[#26395a] rounded-xl grid place-items-center text-xs font-bold text-[#9fb0cc]">{i}</div>)}</div></div></div></div><div className="px-4 pb-4 flex flex-wrap justify-between gap-2 text-xs"><span>⏱ TEMPO: 00:04:20</span><span>📍 ROTA SUPERIOR • PRÓXIMO À TORRE 1</span><span>Exemplo do documento — na partida os valores são os do seu herói.</span></div></div>
          <section className="mt-8"><h2 className="font-display font-black text-2xl">MODOS DE JOGO</h2><div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3 mt-3">{[['Partida Rápida','Entre e jogue sem compromisso.'],['Ranqueada','Suba de rank com partidas que valem pontos.'],['Treino','Teste heróis, habilidades e itens sem pressão.'],['Personalizada','Regras e salas próprias, definidas antes de começar.']].map(([t,d])=><div key={t} className="card p-5"><div className="font-display font-black">{t}</div><p className="text-sm text-[#9fb0cc] mt-1">{d}</p><button onClick={startMatch} className="btn-ghost px-4 py-2 rounded-xl font-bold text-sm mt-3">Jogar →</button></div>)}</div></section>
          <div className="card p-5 mt-5"><h2 className="font-display font-black">HUD NA PARTIDA REAL</h2><p className="text-[#cbd8ee] mt-1">Na partida jogável, a HUD mostra HP, Mana, ouro, KDA, minimapa, skills QWER com cooldown, loja, recall e o aviso de Supremo bloqueado até o nível 6.</p><button onClick={startMatch} className="btn-gold px-6 py-3 rounded-2xl font-black mt-3">ABRIR PARTIDA →</button></div>
        </main>
      )}
      {screen==='registro' && (
        <main className="max-w-7xl mx-auto px-3 sm:px-5 py-5">
          <section className="relative overflow-hidden rounded-[28px] border-2 border-[#ffd34d] bg-gradient-to-br from-[#2a1f00] via-[#0e1626] to-[#0e2a1e] p-5 sm:p-8">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="max-w-2xl">
                <span className="chip bg-[#ffd34d] text-black border-[#ffd34d]">REGISTRO OFICIAL SELADO</span>
                <h1 className="font-display font-black text-3xl sm:text-5xl mt-3 leading-none">GAMEPLAY<br/><span className="text-[#ffd34d]">CORE 001</span></h1>
                <p className="text-[#cbd8ee] mt-3 text-lg">Referência oficial de gameplay do CRYPY LEGENDS. Este registro está selado e adotado como referência — nada do restante do app foi removido.</p>
                <div className="flex flex-wrap gap-2 mt-4 text-xs font-bold"><span className="chip bg-black/40">Versão 1.0</span><span className="chip bg-black/40">Data 29/11/2026</span><span className="chip bg-black/40">Autor Sensei</span><span className="chip bg-black/40">Engine Unity URP</span><span className="chip bg-black/40">Status Adotado como referência</span></div>
              </div>
              <div className="shrink-0 text-center">
                <div className="w-28 h-28 sm:w-32 sm:h-32 rounded-full bg-[#ffd34d] text-black grid place-items-center border-4 border-[#fff3b0] shadow-[0_0_36px_rgba(255,211,77,.55)]">
                  <div><div className="font-display font-black text-3xl leading-none">✓</div><div className="font-display font-black text-[11px] leading-tight mt-1">SELO<br/>OFICIAL</div></div>
                </div>
                <div className="text-[#ffd34d] font-black text-xs tracking-widest mt-2">REGISTRO SELADO<br/>CORE 001 · v1.0</div>
              </div>
            </div>
          </section>

          <section className="mt-8">
            <div className="flex items-center gap-3"><span className="font-display font-black text-[#ffd34d] text-xl">01</span><h2 className="font-display font-black text-2xl sm:text-3xl">REGISTRO DE GOVERNANÇA</h2></div>
            <div className="card p-2 sm:p-4 mt-4 overflow-x-auto"><table className="w-full text-left min-w-[560px]"><thead><tr className="text-[#9fb0cc] text-xs tracking-widest"><th className="py-2 px-2">CAMPO</th><th>DETALHE</th></tr></thead><tbody>
              <tr className="border-t border-[#1e304f]"><td className="py-3 px-2 font-black">📂 GDD</td><td>Gameplay Core 001 — formalizado e aprovado</td></tr>
              <tr className="border-t border-[#1e304f]"><td className="py-3 px-2 font-black">🎮 Engine autorizada</td><td>Unity URP</td></tr>
              <tr className="border-t border-[#1e304f]"><td className="py-3 px-2 font-black">🏗 Status de desenvolvimento</td><td>Protótipo inicial → núcleo de gameplay em implementação</td></tr>
              <tr className="border-t border-[#1e304f]"><td className="py-3 px-2 font-black">💰 Economia separada</td><td>Ouro de partida ≠ CCG (CRYPY LAND) — independência estabelecida</td></tr>
              <tr className="border-t border-[#1e304f]"><td className="py-3 px-2 font-black">🎯 Diretriz central</td><td className="italic">Cinco heróis. Uma equipe. Uma estratégia. A vitória pertence à união, não apenas ao maior número de eliminações.</td></tr>
            </tbody></table></div>
          </section>

          <section className="mt-8">
            <div className="flex items-center gap-3"><span className="font-display font-black text-[#ffd34d] text-xl">02</span><h2 className="font-display font-black text-2xl sm:text-3xl">FÓRMULA DE COMBATE OFICIAL — REGISTRADA</h2></div>
            <div className="card p-5 sm:p-6 mt-4 border-[#ffd34d]/50 text-center">
              <div className="font-display font-black text-2xl sm:text-4xl">D = max(0, A × (1 − R) − B)</div>
              <div className="font-display font-black text-xl sm:text-3xl mt-2 text-[#2fe07a]">HP<sub>atual</sub> = max(0, HP<sub>anterior</sub> − D)</div>
              <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-2 mt-5 text-left">{[['D','Dano final'],['A','Ataque do atacante'],['R','Percentual de redução por defesa'],['B','Bloqueio adicional']].map(([k,v])=><div key={k} className="bg-[#0a1322] p-3 rounded-xl"><span className="font-display font-black text-[#ffd34d] text-xl">{k}</span><p className="text-sm mt-1">{v}</p></div>)}</div>
              <p className="text-[#cbd8ee] mt-4">Nota: Permite empilhar armaduras, escudos, resistências e habilidades defensivas sem misturar funções.</p>
              <div className="grid md:grid-cols-2 gap-4 mt-5 text-left">
                <div className="bg-[#0a1322] p-4 rounded-2xl"><h3 className="font-display font-black">CALCULADORA — DANO FINAL (OFICIAL)</h3><div className="grid grid-cols-3 gap-2 mt-3"><label className="block"><span className="text-xs font-bold tracking-widest text-[#9fb0cc]">ATAQUE A</span><input type="number" min={0} value={coreA} onChange={e=>setCoreA(Number(e.target.value))} className="w-full mt-1 bg-[#070b12] border border-[#26395a] rounded-xl px-3 py-2.5 font-bold"/></label><label className="block"><span className="text-xs font-bold tracking-widest text-[#9fb0cc]">REDUÇÃO R (0–0,9)</span><input type="number" min={0} max={0.9} step="0.05" value={coreR} onChange={e=>setCoreR(Number(e.target.value))} className="w-full mt-1 bg-[#070b12] border border-[#26395a] rounded-xl px-3 py-2.5 font-bold"/></label><label className="block"><span className="text-xs font-bold tracking-widest text-[#9fb0cc]">BLOQUEIO B</span><input type="number" min={0} value={coreB} onChange={e=>setCoreB(Number(e.target.value))} className="w-full mt-1 bg-[#070b12] border border-[#26395a] rounded-xl px-3 py-2.5 font-bold"/></label></div><div className="text-center mt-3"><div className="text-xs text-[#9fb0cc]">DANO FINAL D</div><div className="font-display font-black text-4xl text-[#ff4d5e]">{coreD.toFixed(1)}</div></div><button onClick={()=>{setCoreA(100); setCoreR(0.5); setCoreB(0);}} className="btn-ghost px-4 py-2 rounded-xl font-bold mt-2 text-sm">Usar exemplo 100 / 0,5 / 0 = 50</button></div>
                <div className="bg-[#0a1322] p-4 rounded-2xl"><h3 className="font-display font-black">CALCULADORA — VIDA ATUAL (OFICIAL)</h3><div className="grid grid-cols-2 gap-2 mt-3"><label className="block"><span className="text-xs font-bold tracking-widest text-[#9fb0cc]">HP ANTERIOR</span><input type="number" min={0} value={coreHpPrev} onChange={e=>setCoreHpPrev(Number(e.target.value))} className="w-full mt-1 bg-[#070b12] border border-[#26395a] rounded-xl px-3 py-2.5 font-bold"/></label><label className="block"><span className="text-xs font-bold tracking-widest text-[#9fb0cc]">DANO D</span><input type="number" min={0} value={coreDInput} onChange={e=>setCoreDInput(Number(e.target.value))} className="w-full mt-1 bg-[#070b12] border border-[#26395a] rounded-xl px-3 py-2.5 font-bold"/></label></div><div className="text-center mt-3"><div className="text-xs text-[#9fb0cc]">HP ATUAL</div><div className="font-display font-black text-4xl text-[#2fe07a]">{coreHpNow}</div></div><button onClick={()=>setCoreDInput(Math.round(coreD))} className="btn-ghost px-4 py-2 rounded-xl font-bold mt-2 text-sm">Usar D da Calculadora 1</button></div>
              </div>
              <div className="flex flex-wrap justify-center gap-2 mt-4"><button onClick={()=>setScreen('gameplay')} className="btn-ghost px-4 py-2.5 rounded-xl font-bold text-sm">Ver calculadoras em GAMEPLAY CORE 001 →</button><button onClick={()=>setScreen('formula')} className="btn-ghost px-4 py-2.5 rounded-xl font-bold text-sm">Ver calculadoras em FÓRMULA MOBA →</button></div>
            </div>
          </section>

          <section className="mt-8">
            <div className="flex items-center gap-3"><span className="font-display font-black text-[#ffd34d] text-xl">03</span><h2 className="font-display font-black text-2xl sm:text-3xl">CICLO DA PARTIDA — FLUXO OFICIAL</h2></div>
            <p className="text-[#9fb0cc] mt-2">Toque em cada etapa para destacar a explicação.</p>
            <div className="mt-4 space-y-0">{[
              ['ESCOLHA DOS HERÓIS','Escolha 1 herói por jogador e monte o time de 5.'],
              ['INÍCIO 00:00 — Minions saem das bases','00:00 — todos na base. Minions saem das bases e marcham pelas rotas.'],
              ['FARM — Ouro + Experiência','Mate unidades e heróis para ganhar ouro e experiência.'],
              ['EVOLUÇÃO — Níveis 1→18 + Habilidades','Suba de nível, aprenda e melhore habilidades. Supremo no nível 6.'],
              ['COMPRAR EQUIPAMENTOS — Loja da base','Volte à base, gaste ouro e compre até 6 itens.'],
              ['COMBATE E OBJETIVOS — Torres + Selva + Altar','Lute com o time, dispute selva, torres e o Altar.'],
              ['DESTRUIR TORRES — Avançar para a base','Destrua as torres em ordem: Frente → Meio → Entrada da Base.'],
              ['INVASÃO DA BASE — Ataque ao Núcleo','Derrote o Guardião da Porta e invada a base inimiga.'],
              ['CRISTAL INIMIGO DESTRUÍDO?','SIM = VITÓRIA 🏆 · NÃO = CONTINUA — volta para o combate e os objetivos.'],
            ].map(([title,desc],i,a)=><div key={title} className="flex gap-3 items-start"><div className="flex flex-col items-center"><button onClick={()=>setRegistroStep(i)} aria-label={`Etapa ${i+1}: ${title}`} className={`w-9 h-9 shrink-0 rounded-full font-display font-black text-sm grid place-items-center ${registroStep===i?'bg-[#ffd34d] text-black':'bg-[#16233a] border border-[#2d4a78]'}`}>{i+1}</button>{i<a.length-1 && <span className="w-0.5 flex-1 min-h-[18px] bg-[#2d4a78] my-1"/>}</div><button onClick={()=>setRegistroStep(i)} className={`flex-1 text-left rounded-2xl px-4 py-3 mb-1 ${registroStep===i?'bg-[#ffd34d]/10 border border-[#ffd34d]':'bg-[#0e1626] border border-[#26395a]'}`}><div className="font-display font-black">{title}</div>{registroStep===i && <p className="text-sm text-[#cbd8ee] mt-1">{desc}</p>}{i===a.length-1 && <div className="flex flex-wrap gap-2 mt-2"><span className="chip bg-[#123a22] text-[#2fe07a]">SIM ✅ = VITÓRIA</span><span className="chip bg-[#3a1200] text-[#ff8a2a]">NÃO ❌ = CONTINUA</span></div>}</button></div>)}
            </div>
            <div className="card p-5 mt-2"><div className="font-display font-black text-xl">{registroStep+1}. {['ESCOLHA DOS HERÓIS','INÍCIO 00:00 — Minions saem das bases','FARM — Ouro + Experiência','EVOLUÇÃO — Níveis 1→18 + Habilidades','COMPRAR EQUIPAMENTOS — Loja da base','COMBATE E OBJETIVOS — Torres + Selva + Altar','DESTRUIR TORRES — Avançar para a base','INVASÃO DA BASE — Ataque ao Núcleo','CRISTAL INIMIGO DESTRUÍDO?'][registroStep]}</div><p className="text-[#cbd8ee] mt-1">{['Escolha 1 herói por jogador e monte o time de 5.','00:00 — todos na base. Minions saem das bases e marcham pelas rotas.','Mate unidades e heróis para ganhar ouro e experiência.','Suba de nível, aprenda e melhore habilidades. Supremo no nível 6.','Volte à base, gaste ouro e compre até 6 itens.','Lute com o time, dispute selva, torres e o Altar.','Destrua as torres em ordem: Frente → Meio → Entrada da Base.','Derrote o Guardião da Porta e invada a base inimiga.','SIM = VITÓRIA 🏆 · NÃO = CONTINUA — volta para o combate e os objetivos.'][registroStep]}</p><button onClick={()=>setRegistroStep(v=>(v+1)%9)} className="btn-gold px-4 py-2 rounded-xl font-black text-sm mt-3">Próxima etapa →</button></div>
          </section>

          <section className="mt-8">
            <div className="flex items-center gap-3"><span className="font-display font-black text-[#ffd34d] text-xl">04</span><h2 className="font-display font-black text-2xl sm:text-3xl">PLANO DE IMPLEMENTAÇÃO — PRIORIDADES</h2></div>
            <div className="card p-5 mt-4">
              <div className="flex flex-wrap justify-between gap-2 font-bold"><span>Progresso do plano</span><span className="text-[#ffd34d]">8 de 10 definidos</span></div>
              <div className="h-4 bg-[#0a1322] rounded-full overflow-hidden mt-2"><div className="h-full bg-[#ffd34d]" style={{width:'80%'}}/></div>
              <div className="flex flex-wrap gap-2 mt-3 text-xs font-bold"><span className="chip bg-[#123a22] text-[#2fe07a]">8 de 10 definidos</span><span className="chip bg-[#3a2a00] text-[#ffd34d]">2 em andamento</span><span className="chip bg-[#3a1200] text-[#ff8a2a]">1 pendente posterior</span></div>
              <div className="overflow-x-auto mt-4"><table className="w-full text-left min-w-[520px]"><thead><tr className="text-[#9fb0cc] text-xs tracking-widest"><th className="py-2 px-2">ORDEM</th><th>SISTEMA</th><th>STATUS</th></tr></thead><tbody>
                <tr className="border-t border-[#1e304f]"><td className="py-3 px-2 font-black">01</td><td>Níveis 1–18 e sistema de experiência</td><td><span className="chip bg-[#3a2a00] text-[#ffd34d]">⏳ Próximo</span></td></tr>
                <tr className="border-t border-[#1e304f]"><td className="py-3 px-2 font-black">02</td><td>Ouro e sistema de itens</td><td><span className="chip bg-[#3a2a00] text-[#ffd34d]">⏳ A seguir</span></td></tr>
                <tr className="border-t border-[#1e304f]"><td className="py-3 px-2 font-black">03</td><td>Habilidades Q / W / E / R + Supremo Nv6</td><td><span className="chip bg-[#123a22] text-[#2fe07a]">📋 Definido</span></td></tr>
                <tr className="border-t border-[#1e304f]"><td className="py-3 px-2 font-black">04</td><td>Minions — ondas a cada 30s</td><td><span className="chip bg-[#123a22] text-[#2fe07a]">📋 Definido</span></td></tr>
                <tr className="border-t border-[#1e304f]"><td className="py-3 px-2 font-black">05</td><td>IA de tropas e monstros da selva</td><td><span className="chip bg-[#123a22] text-[#2fe07a]">📋 Definido</span></td></tr>
                <tr className="border-t border-[#1e304f]"><td className="py-3 px-2 font-black">06</td><td>Torres com ataque automático</td><td><span className="chip bg-[#123a22] text-[#2fe07a]">📋 Definido</span></td></tr>
                <tr className="border-t border-[#1e304f]"><td className="py-3 px-2 font-black">07</td><td>Núcleos com vida e condição de vitória</td><td><span className="chip bg-[#123a22] text-[#2fe07a]">📋 Definido</span></td></tr>
                <tr className="border-t border-[#1e304f]"><td className="py-3 px-2 font-black">08</td><td>Ressurgimento dos heróis</td><td><span className="chip bg-[#123a22] text-[#2fe07a]">📋 Definido</span></td></tr>
                <tr className="border-t border-[#1e304f]"><td className="py-3 px-2 font-black">09</td><td>Telas de Vitória e Derrota</td><td><span className="chip bg-[#123a22] text-[#2fe07a]">📋 Definido</span></td></tr>
                <tr className="border-t border-[#1e304f]"><td className="py-3 px-2 font-black">10</td><td>Multiplayer 5v5</td><td><span className="chip bg-[#3a1200] text-[#ff8a2a]">🔒 Pendente — fase posterior</span></td></tr>
              </tbody></table></div>
              <p className="text-sm text-[#9fb0cc] mt-3">Na partida jogável deste app, os sistemas definidos já aparecem funcionando: níveis, ouro, itens, habilidades, minions, IA, torres, núcleos, ressurgimento e telas de vitória e derrota.</p>
            </div>
          </section>

          <section className="mt-8">
            <div className="flex items-center gap-3"><span className="font-display font-black text-[#ffd34d] text-xl">05</span><h2 className="font-display font-black text-2xl sm:text-3xl">5 PRINCÍPIOS SELADOS</h2></div>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3 mt-4">
              <div className="card p-5"><span className="font-display font-black text-3xl text-[#ffd34d]">1</span><h3 className="font-display font-black mt-2">Equipe acima do indivíduo</h3><p className="text-[#cbd8ee] mt-1">Trabalho em equipe &gt; número de abates.</p></div>
              <div className="card p-5"><span className="font-display font-black text-3xl text-[#ffd34d]">2</span><h3 className="font-display font-black mt-2">Economia dupla separada</h3><p className="text-[#cbd8ee] mt-1">Ouro de partida ≠ CCG / CRYPY LAND.</p></div>
              <div className="card p-5"><span className="font-display font-black text-3xl text-[#ffd34d]">3</span><h3 className="font-display font-black mt-2">5 funções, 5 heróis, 1 time</h3><p className="text-[#cbd8ee] mt-1">Tanque · Lutador · Atirador · Mago · Suporte.</p></div>
              <div className="card p-5"><span className="font-display font-black text-3xl text-[#ffd34d]">4</span><h3 className="font-display font-black mt-2">Fórmula de dano transparente</h3><p className="text-[#cbd8ee] mt-1">Defesa e Bloqueio com funções independentes.</p></div>
              <div className="card p-5"><span className="font-display font-black text-3xl text-[#ffd34d]">5</span><h3 className="font-display font-black mt-2">Progressão justa</h3><p className="text-[#cbd8ee] mt-1">Níveis 1–18, Supremo no 6, itens sem pay-to-win.</p></div>
              <div className="card p-5 border-[#ffd34d]/50"><span className="font-display font-black text-3xl text-[#ffd34d]">✓</span><h3 className="font-display font-black mt-2">Selado</h3><p className="text-[#cbd8ee] mt-1">Cinco heróis. Uma equipe. Uma estratégia.</p></div>
            </div>
          </section>

          <footer className="card p-5 sm:p-6 mt-8 border-[#ffd34d]/50">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="max-w-2xl"><div className="font-display font-black text-xl">Arquivo registrado e selado.</div><p className="text-[#cbd8ee] mt-2">Este documento é a referência oficial de gameplay do CRYPY LEGENDS. Qualquer alteração futura segue o processo de revisão e aprovação.</p></div>
              <button onClick={()=>setSealVerified(v=>!v)} className="btn-gold px-6 py-3.5 rounded-2xl font-black shrink-0">{sealVerified?'✓ SELO VERIFICADO':'VERIFICAR SELO'}</button>
            </div>
            {sealVerified && <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-2 mt-4">{[['Versão','1.0'],['Data','29/11/2026'],['Autor','Sensei'],['Engine','Unity URP'],['Status','Adotado como referência']].map(([k,v])=><div key={k} className="bg-[#0a1322] p-3 rounded-xl"><div className="text-xs tracking-widest text-[#9fb0cc] font-bold">{k}</div><div className="font-black mt-1">{v}</div></div>)}</div>}
            <p className="text-sm text-[#9fb0cc] mt-4">Jogo original inspirado no gênero MOBA, feito para navegador — não é o jogo oficial de Mobile Legends, LoL, Heroes of the Storm ou outros.</p>
          </footer>
          <div className="flex flex-wrap gap-2 mt-5"><button onClick={startMatch} className="btn-gold px-6 py-3.5 rounded-2xl font-black">JOGAR COM O REGISTRO OFICIAL →</button><button onClick={()=>setScreen('gameplay')} className="btn-ghost px-5 py-3.5 rounded-2xl font-bold">Ver GAMEPLAY CORE 001</button></div>
        </main>
      )}

      {screen==='shop' && (
        <main className="max-w-7xl mx-auto px-3 sm:px-5 py-5">
          <h1 className="font-display font-black text-3xl sm:text-4xl">LOJA & RANK</h1>
          <div className="grid lg:grid-cols-[.9fr_1.1fr] gap-5 mt-5">
            <div className="card p-5"><div className="flex items-center gap-2"><Trophy className="text-[#ffd34d]"/><h2 className="font-display font-black text-xl">SEU RANK</h2></div><div className="mt-4 text-center"><div className="text-5xl font-display font-black text-[#ffd34d]">{tier.name}</div><div className="mt-1">{points} pontos • {wins} vitórias • {matches.length} partidas salvas</div><div className="mt-4 space-y-2">{TIERS.map(t=><div key={t.name} className="flex justify-between bg-[#0a1322] px-3 py-2 rounded-lg text-sm"><span className={t.name===tier.name?'text-[#ffd34d] font-black':''}>{t.name}</span><span>{t.min}+ pts {t.name===tier.name?'◀ VOCÊ':''}</span></div>)}</div></div><p className="text-sm text-[#9fb0cc] mt-3">Vitória = +30 pts. Cada abate ajuda na conta. O rank é calculado a partir do histórico salvo no banco do app.</p></div>
            <div>
              <div className="card p-4 flex justify-between items-center"><span className="font-bold">Moedas da Colmeia</span><span className="text-[#ffd34d] font-black text-xl flex gap-1 items-center"><Coins/>{coins}</span></div>
              <div className="grid sm:grid-cols-2 gap-3 mt-4">{HEROES.map(h=>{ const price=400+(h.id*80); const owned=coins>=price; return <div key={h.id} className="card overflow-hidden"><img src={h.img} alt={`${h.name} — skin`} className="w-full h-36 hero-img"/><div className="p-3"><div className="flex justify-between"><b>{h.name} — Skin {skin===h.name?'Equipada':'Colmeia'}</b><span className="text-[#ffd34d] font-bold">{price} 🪙</span></div><button onClick={()=>{ if(skin===h.name){setSkin('Padrão');} else if(coins>=price){ setSkin(h.name); setCoinsSpent(v=>v+price);} }} className="w-full mt-2 py-2 rounded-xl font-bold bg-[#16233a]">{skin===h.name?'Desequipar':`Equipar / Comprar — ${price}`}</button><p className="text-xs text-[#9fb0cc] mt-1">Skin visual: usa a variação de cor do herói. {owned?'Você tem moedas suficientes.':'Jogue para ganhar moedas.'}</p></div></div> })}</div>
              <p className="text-sm text-[#9fb0cc] mt-3">Skin equipada agora: <b className="text-white">{skin}</b>. Skins são visuais e não mudam os atributos da partida.</p>
            </div>
          </div>
        </main>
      )}

      {screen==='chefao' && (
        <main className="max-w-7xl mx-auto px-3 sm:px-5 py-5">
          <span className="chip bg-[#123a22] text-[#2fe07a]">TERCEIRA LEVA • CHEFÕES, MAPAS E MOTORES</span>
          <h1 className="font-display font-black text-3xl sm:text-5xl mt-2 leading-none">CHEFÕES, MAPAS<br/><span className="text-[#ffd34d]">& MOTORES</span></h1>
          <p className="text-[#cbd8ee] mt-3 max-w-3xl">Terceira leva do CRYPY-LEGENDS. Nada do elenco anterior foi removido — agora são {HEROES.length} heróis.</p>

          <section className="mt-6 card overflow-hidden">
            <div className="relative"><img src={imgDragonForest} alt="Dragão Aether na floresta" className="w-full h-72 sm:h-96 hero-img"/><div className="absolute bottom-3 left-3 bg-black/70 px-4 py-2 rounded-2xl"><div className="font-display font-black text-xl">🐉 DRAGÃO AETHER</div><div className="text-xs">Chefão da Selva • HP 15000 • Dano 400</div></div></div>
            <div className="p-5 sm:p-6">
              <div className="grid md:grid-cols-3 gap-3 text-sm"><div className="bg-[#0a1322] p-3 rounded-xl"><b>HP 15000</b><p className="text-[#9fb0cc]">Barra de HP do dragão na mini-batalha. Cada ataque tira dano do seu herói.</p></div><div className="bg-[#0a1322] p-3 rounded-xl"><b>RUGIDO DE FOGO</b><p className="text-[#9fb0cc]">Dano 800 em área + queima 5s.</p></div><div className="bg-[#0a1322] p-3 rounded-xl"><b>CAUDA DE PEDRA</b><p className="text-[#9fb0cc]">Atordoa quem está perto.</p></div></div>
              <div className="mt-3 bg-[#ffd34d]/10 border border-[#ffd34d]/40 p-3 rounded-xl"><b>Buff ao derrotar:</b> +30% de dano + regen para todo o time por 90s. {dragonBuff && <span className="text-[#ffd34d]">Buff ativo agora — {dragonBuffLeft}s restantes.</span>}</div>
              <div className="flex flex-wrap gap-2 mt-4"><button onClick={challengeDragon} className="btn-gold px-6 py-3.5 rounded-2xl font-black">🐉 DESAFIAR DRAGÃO AETHER</button><button onClick={()=>{setSelectedMap('SELVA MÍSTICA'); startMatch();}} className="btn-ghost px-5 py-3.5 rounded-2xl font-bold">Jogar na Selva Mística</button></div>
              <p className="text-sm text-[#9fb0cc] mt-2">Na partida, o buff do dragão aparece na HOME e na tela de partida.</p>
            </div>
          </section>

          <section className="mt-6 grid lg:grid-cols-2 gap-4">
            <div className="card overflow-hidden">
              <div className="relative"><img src={imgSeraphina} alt={seraphinaFlip?'SERAPHINA — verso: detalhes de roupa e armadura':'SERAPHINA — frente: Assassina de Cabelo Branco'} className="w-full h-96 hero-img"/><button onClick={()=>setSeraphinaFlip(v=>!v)} className="absolute top-3 right-3 bg-black/70 px-3 py-2 rounded-full font-bold text-xs">{seraphinaFlip?'VER FRENTE ↺':'VIRAR FICHA ↻ VERSO'}</button><span className="absolute top-3 left-3 chip bg-black/70">FICHA {seraphinaFlip?'VERSO':'FRENTE'}</span></div>
              <div className="p-5"><div className="flex justify-between gap-2"><b className="font-display text-xl">SERAPHINA</b><span className="chip text-[#f5f7ff]">LENDÁRIA</span></div><div className="text-sm text-[#9fb0cc]">Assassina de Cabelo Branco • ASSASSINA / JUNGLE • HP 2100 • ATK 320</div>
              {seraphinaFlip ? <div className="mt-3 text-sm space-y-2"><p><b>VERSO — Roupa / Armadura:</b> manto branco com véu, armadura leve prateada nos ombros e braços, botas de corrida, duas lâminas gêmeas presas às costas e faixa escura na cintura.</p><p><b>Estilo:</b> leve, rápida e silenciosa. A armadura protege sem pesar — feita para entrar, cortar e sumir.</p><p><b>Detalhe:</b> cabelo branco longo, véu que vira invisibilidade na skill W.</p></div> : <p className="text-sm mt-3">Frente da ficha: assassina de cabelo branco, duas lâminas, postura de ataque. Vire a ficha para ver roupa e armadura.</p>}
              <div className="mt-3 space-y-1">{seraphina.skills.map(s=><div key={s.key} className="text-xs bg-[#0a1322] px-2 py-1.5 rounded-lg flex justify-between"><span><b className="text-[#ffd34d]">{s.key}</b> {s.name}</span><span>Dano {s.dmg} • CD {s.cd}s</span></div>)}</div>
              <button onClick={()=>{setSelected(seraphina); setDetail(seraphina); startMatch();}} className="btn-gold w-full mt-3 py-3 rounded-2xl font-black text-sm">JOGAR COM SERAPHINA</button></div>
            </div>
            <div className="card overflow-hidden">
              <img src={imgIgnara} alt="IGNARA VERMELHA — Maga do Fogo com pentagrama vermelho" className="w-full h-96 hero-img"/>
              <div className="p-5"><div className="flex justify-between gap-2"><b className="font-display text-xl">IGNARA VERMELHA</b><span className="chip text-[#ff4d2e]">LENDÁRIA</span></div><div className="text-sm text-[#9fb0cc]">Maga do Fogo • MAGA / MID • HP 2200 • PM 340</div><p className="text-sm mt-3">Maga com pentagrama vermelho. Desenha a armadilha de fogo, cobre-se com o manto de chamas e fecha com o Inferno de Aether.</p>
              <div className="mt-3 space-y-1">{ignara.skills.map(s=><div key={s.key} className="text-xs bg-[#0a1322] px-2 py-1.5 rounded-lg flex justify-between"><span><b className="text-[#ffd34d]">{s.key}</b> {s.name}</span><span>Dano {s.dmg} • CD {s.cd}s</span></div>)}</div>
              <button onClick={()=>{setSelected(ignara); setDetail(ignara); startMatch();}} className="btn-gold w-full mt-3 py-3 rounded-2xl font-black text-sm">JOGAR COM IGNARA VERMELHA</button></div>
            </div>
          </section>

          <section className="mt-6 card overflow-hidden"><div className="grid lg:grid-cols-[1fr_1fr]"><img src={imgTopDown} alt="Mapa top-down tático com 4 zonas" className="w-full h-72 lg:h-full hero-img"/><div className="p-5 sm:p-6"><span className="chip bg-[#123a22] text-[#2fe07a]">MAPA TÁTICO • VISTA SUPERIOR</span><h2 className="font-display font-black text-2xl mt-2">MAPA TOP-DOWN</h2><p className="text-[#cbd8ee] mt-2">Vista superior com 4 zonas marcadas e rio central. Use antes da partida para planejar rota, selva e emboscada.</p><button onClick={()=>setTacticalOpen(true)} className="btn-gold px-5 py-3 rounded-2xl font-black mt-4">🗺 VER MAPA TÁTICO</button><button onClick={()=>{setSelectedMap('TEMPLO DOURADO'); startMatch();}} className="btn-ghost px-5 py-3 rounded-2xl font-bold mt-4 ml-2">Jogar no Templo Dourado</button></div></div></section>

          <section className="mt-6 grid lg:grid-cols-2 gap-4">
            <div className="card overflow-hidden"><img src={imgMushroom} alt="Selva de Cogumelos — cogumelos gigantes e dragão dourado voador" className="w-full h-56 hero-img"/><div className="p-5"><span className="chip bg-[#3a2a00] text-[#ffd34d]">ZONA • SELVA MÍSTICA</span><h2 className="font-display font-black text-xl mt-2">SELVA DE COGUMELOS</h2><p className="text-[#cbd8ee] mt-1">Cogumelos gigantes, dragão dourado voador e batalha de heróis com efeitos. Monstros desta selva dão ouro extra.</p><button onClick={()=>{setSelectedMap('SELVA MÍSTICA'); startMatch();}} className="btn-gold px-5 py-3 rounded-2xl font-black mt-3">Jogar na Selva Mística</button></div></div>
            <div className="card overflow-hidden"><img src={imgTemplo} alt="Mapa Templo Dourado — templo azul, templo vermelho e cristal gigante" className="w-full h-56 hero-img"/><div className="p-5"><span className="chip bg-[#123a22] text-[#2fe07a]">MAPA PRINCIPAL • JOGÁVEL</span><h2 className="font-display font-black text-xl mt-2">MAPA TEMPLO DOURADO</h2><p className="text-[#cbd8ee] mt-1">Templo azul à esquerda (base AURORA), templo vermelho à direita (base ECLIPSE), cristal gigante azul no centro, rio, pontes e floresta. 3 rotas.</p><button onClick={()=>{setSelectedMap('TEMPLO DOURADO'); startMatch();}} className="btn-gold px-5 py-3 rounded-2xl font-black mt-3">Jogar no Templo Dourado</button></div></div>
          </section>

          <section className="mt-6 card overflow-hidden"><div className="grid lg:grid-cols-[1fr_1fr]"><img src={imgTeamfight} alt="Teamfight — 5 heróis lutando com efeitos de gelo e fogo" className="w-full h-72 lg:h-full hero-img"/><div className="p-5 sm:p-6"><span className="chip bg-[#123a22] text-[#2fe07a]">EXEMPLO DE LUTA • 5v5</span><h2 className="font-display font-black text-2xl mt-2">TEAMFIGHT</h2><p className="text-[#cbd8ee] mt-2">5 heróis lutando com efeitos de gelo e fogo. A luta em equipe decide a partida — não o duelo sozinho.</p><button onClick={()=>setTeamfightOpen(true)} className="btn-gold px-5 py-3 rounded-2xl font-black mt-4">⚔ VER TEAMFIGHT</button></div></div></section>

          <div className="mt-5 flex flex-wrap gap-2"><button onClick={()=>setScreen('lore')} className="btn-ghost px-5 py-3 rounded-2xl font-bold">🏰 LORE • Castelo de Cristal →</button><button onClick={()=>setScreen('motores')} className="btn-ghost px-5 py-3 rounded-2xl font-bold">⚙ Motores Gráficos →</button><button onClick={()=>setScreen('heroes')} className="btn-ghost px-5 py-3 rounded-2xl font-bold">Ver todos os {HEROES.length} heróis →</button></div>

          {dragonOpen && (
            <div className="fixed inset-0 overflow-y-auto z-50 bg-black/80 pt-[max(1rem,var(--safe-area-inset-top))] pb-6 px-3"><div className="min-h-full flex items-center justify-center"><div className="w-full max-w-2xl bg-[#0e1626] border border-[#ffd34d] rounded-3xl overflow-hidden"><img src={imgDragonForest} alt="Dragão Aether na floresta" className="w-full h-56 hero-img"/><div className="p-4 sm:p-6"><div className="flex justify-between items-center"><h2 className="font-display font-black text-2xl text-[#ffd34d]">🐉 {AETHER_DRAGON.name}</h2><button onClick={()=>setDragonOpen(false)} className="bg-[#16233a] p-2 rounded-full"><X/></button></div><p className="text-[#9fb0cc] text-sm mt-1">{AETHER_DRAGON.desc}</p><div className="mt-4"><div className="flex justify-between text-sm font-bold"><span>HP do Dragão</span><span>{dragonHp} / {AETHER_DRAGON.hp}</span></div><div className="h-4 bg-[#0a1322] rounded-full overflow-hidden mt-1"><div className="h-full bg-[#ffd34d] transition-all" style={{width:`${dragonHp/AETHER_DRAGON.hp*100}%`}}/></div><div className="flex justify-between text-sm font-bold mt-3"><span>Seu HP — {selected.name}</span><span>{dragonPlayerHp} / 1000</span></div><div className="h-3 bg-[#0a1322] rounded-full overflow-hidden mt-1"><div className="h-full bg-[#2fe07a]" style={{width:`${dragonPlayerHp/10}%`}}/></div></div><p className="mt-3 text-sm font-bold">{dragonLog}</p><div className="flex flex-wrap gap-2 mt-4"><button disabled={dragonHp<=0||dragonPlayerHp<=0} onClick={hitDragon} className="flex-1 min-w-[180px] py-3 rounded-2xl bg-[#ffd34d] text-black font-black disabled:opacity-50">⚔ ATACAR DRAGÃO</button><button onClick={challengeDragon} className="px-5 py-3 rounded-2xl bg-[#16233a] font-bold">Recomeçar</button><button onClick={()=>setDragonOpen(false)} className="px-5 py-3 rounded-2xl bg-[#16233a] font-bold">Fechar</button></div>{dragonHp<=0 && <p className="mt-3 font-bold text-[#ffd34d]">Buff ativo: +30% de dano + regen por 90s.</p>}</div></div></div></div>
          )}
          {tacticalOpen && (
            <div className="fixed inset-0 overflow-y-auto z-50 bg-black/85 pt-[max(1rem,var(--safe-area-inset-top))] pb-6 px-3"><div className="min-h-full flex items-center justify-center"><div className="w-full max-w-3xl bg-[#0e1626] border border-[#26395a] rounded-3xl overflow-hidden"><img src={imgTopDown} alt="Mapa tático top-down com 4 zonas" className="w-full h-64 hero-img"/><div className="p-4 sm:p-6"><div className="flex justify-between items-center"><h2 className="font-display font-black text-2xl">🗺 MAPA TÁTICO</h2><button onClick={()=>setTacticalOpen(false)} className="bg-[#16233a] p-2 rounded-full"><X/></button></div><p className="text-[#9fb0cc] text-sm mt-1">Vista superior • Rio central divide as bases. Os 4 quadrantes abaixo mostram onde estão os monstros.</p><div className="grid sm:grid-cols-2 gap-3 mt-4">{TACTICAL_ZONES.map(z=><div key={z.name} className="bg-[#0a1322] p-4 rounded-2xl border-l-4" style={{borderColor:z.color}}><b style={{color:z.color}}>{z.name.toUpperCase()}</b><p className="text-sm text-[#9fb0cc] mt-1">{z.detail}</p></div>)}</div><div className="bg-[#0a1322] p-4 rounded-2xl mt-3"><b>Onde estão os monstros</b><ul className="text-sm mt-1 space-y-1"><li>• Selva Azul: monstros azuis + buff de mana.</li><li>• Selva Roxa: monstros roxos + buff de dano.</li><li>• Centro / Rio: Dragão Aether + Chefão da Selva.</li><li>• Selva Mística: cogumelos gigantes + ouro extra.</li></ul></div><button onClick={()=>setTacticalOpen(false)} className="btn-gold w-full mt-4 py-3 rounded-2xl font-black">Fechar mapa</button></div></div></div></div>
          )}
          {teamfightOpen && (
            <div className="fixed inset-0 overflow-y-auto z-50 bg-black/85 pt-[max(1rem,var(--safe-area-inset-top))] pb-6 px-3"><div className="min-h-full flex items-center justify-center"><div className="w-full max-w-3xl bg-[#0e1626] border border-[#26395a] rounded-3xl overflow-hidden"><img src={imgTeamfight} alt="Teamfight — 5 heróis lutando com efeitos de gelo e fogo" className="w-full h-72 hero-img"/><div className="p-4 sm:p-6"><div className="flex justify-between items-center"><h2 className="font-display font-black text-2xl">⚔ TEAMFIGHT</h2><button onClick={()=>setTeamfightOpen(false)} className="bg-[#16233a] p-2 rounded-full"><X/></button></div><div className="mt-3 space-y-2 text-sm"><p><b>1. Focar o atirador inimigo:</b> tire o maior dano do time adversário da luta primeiro.</p><p><b>2. Usar Ultimate juntos:</b> combine as Ultimates do time na mesma hora — o efeito é maior que 5 Ultimates separadas.</p><p><b>3. Proteger o suporte:</b> sem cura e sem escudo, o time cai. Fique entre o suporte e o assassino inimigo.</p><p className="text-[#9fb0cc]">Efeitos na imagem: gelo para controle, fogo para dano em área.</p></div><button onClick={()=>setTeamfightOpen(false)} className="btn-gold w-full mt-4 py-3 rounded-2xl font-black">Fechar</button></div></div></div></div>
          )}
        </main>
      )}

      {screen==='lore' && (
        <main className="max-w-7xl mx-auto px-3 sm:px-5 py-5">
          <span className="chip bg-[#123a22] text-[#2fe07a]">LORE / HISTÓRIA • AETHERION</span>
          <h1 className="font-display font-black text-3xl sm:text-5xl mt-2 leading-none">CASTELO DE<br/><span className="text-[#38e1ff]">CRISTAL</span></h1>
          <section className="mt-6 card overflow-hidden"><img src={imgCastle} alt="Castelo de cristal flutuante com ilhas voadoras, dragões e aurora boreal" className="w-full h-80 sm:h-[28rem] hero-img"/><div className="p-5 sm:p-6"><span className="chip bg-[#0a1322] text-[#38e1ff]">CASTELO FLUTUANTE • 5 HERÓIS NA PONTE</span><p className="text-[#cbd8ee] mt-3 text-lg">Castelo de cristal flutuante, ilhas voadoras, dragões no céu e aurora boreal. Cinco heróis atravessam a ponte em direção ao castelo — a Colmeia inteira em uma imagem.</p><button onClick={()=>setScreen('chefao')} className="btn-gold px-5 py-3 rounded-2xl font-black mt-4">🏰 EXPLORAR AETHERION</button></div></section>
          <div className="grid md:grid-cols-2 gap-4 mt-5">
            <div className="card p-5"><h2 className="font-display font-black text-xl text-[#ffd34d]">5 FONTES DE ENERGIA</h2><p className="mt-2">Um mundo sustentado por 5 fontes de energia: Aether, Relíquias, Cristais, Convergência e a própria Colmeia. Cada fonte alimenta um tipo de poder — e um tipo de herói.</p></div>
            <div className="card p-5"><h2 className="font-display font-black text-xl text-[#ff4d5e]">RUPTURA MÁGICA</h2><p className="mt-2">Uma ruptura mágica dividiu esse poder e desencadeou conflitos. As fontes se quebraram, as rotas se abriram e as bases AURORA e ECLIPSE passaram a disputar o controle.</p></div>
            <div className="card p-5 md:col-span-2"><h2 className="font-display font-black text-xl text-[#2fe07a]">HERÓIS CONVOCADOS</h2><p className="mt-2">Os heróis foram convocados para disputar o controle das fontes. Cada partida é um capítulo dessa disputa: destruir o Nexus inimigo é retomar uma fonte. São {HEROES.length} heróis convocados — de ALICE à SERAPHINA e IGNARA.</p><div className="flex flex-wrap gap-2 mt-3"><button onClick={()=>setScreen('heroes')} className="btn-ghost px-4 py-2.5 rounded-xl font-bold">Ver os heróis convocados</button><button onClick={startMatch} className="btn-gold px-5 py-2.5 rounded-2xl font-black">Entrar na disputa</button></div></div>
          </div>
        </main>
      )}

      {screen==='motores' && (
        <main className="max-w-7xl mx-auto px-3 sm:px-5 py-5">
          <span className="chip bg-[#123a22] text-[#2fe07a]">MOTORES GRÁFICOS / TECNOLOGIA</span>
          <h1 className="font-display font-black text-3xl sm:text-5xl mt-2 leading-none">MOTORES<br/><span className="text-[#2fe07a]">GRÁFICOS</span></h1>
          <p className="text-[#cbd8ee] mt-3 max-w-3xl">Como o CRYPY-LEGENDS pode ser construído visualmente: engines candidatas, ferramentas, arquitetura, recursos, recomendação e teste comparativo.</p>

          <section className="mt-6"><h2 className="font-display font-black text-2xl">1 • MOTORES PARA AVALIAÇÃO</h2><div className="card p-2 sm:p-4 mt-3 overflow-x-auto"><table className="w-full text-left min-w-[620px]"><thead><tr className="text-[#9fb0cc] text-xs tracking-widest"><th className="py-2 px-2">ENGINE</th><th>CARACTERÍSTICAS</th><th>USO NO PROJETO</th></tr></thead><tbody>{ENGINES.map(e=><tr key={e.name} className="border-t border-[#1e304f]"><td className="py-3 px-2 font-black">{e.name}</td><td>{e.points}</td><td><span className="chip bg-[#0a1322] text-[#ffd34d]">{e.use}</span></td></tr>)}</tbody></table></div></section>

          <section className="mt-8"><h2 className="font-display font-black text-2xl">2 • FERRAMENTAS GRÁFICAS COMPLEMENTARES</h2><p className="text-[#9fb0cc] mt-1">Trabalham junto da engine escolhida.</p><div className="card p-2 sm:p-4 mt-3 overflow-x-auto"><table className="w-full text-left min-w-[520px]"><thead><tr className="text-[#9fb0cc] text-xs tracking-widest"><th className="py-2 px-2">FERRAMENTA</th><th>RESPONSABILIDADE</th></tr></thead><tbody>{GRAPHIC_TOOLS.map(t=><tr key={t.name} className="border-t border-[#1e304f]"><td className="py-3 px-2 font-black">{t.name}</td><td>{t.resp}</td></tr>)}</tbody></table></div></section>

          <section className="mt-8"><h2 className="font-display font-black text-2xl">3 • ARQUITETURA VISUAL PROPOSTA</h2><div className="card p-5 mt-3"><div className="text-center font-display font-black bg-[#ffd34d] text-black px-4 py-3 rounded-2xl">CRYPY LEGENDS — ENGINE PRINCIPAL</div><div className="flex justify-center my-2 text-[#ffd34d] font-black">↓</div><div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2">{['Renderização 3D','Animação','Física e colisão','Iluminação e sombras','Partículas e efeitos'].map(x=><div key={x} className="bg-[#0a1322] border border-[#2d4a78] p-3 rounded-xl text-center font-bold text-sm">{x}</div>)}</div><div className="flex justify-center my-2 text-[#ffd34d] font-black">↓</div><div className="grid grid-cols-2 sm:grid-cols-4 gap-2">{['Blender','Substance 3D Painter','Krita / GIMP','FMOD'].map(x=><div key={x} className="bg-[#16233a] p-3 rounded-xl text-center font-bold text-sm">{x}</div>)}</div><div className="flex justify-center my-2 text-[#ffd34d] font-black">↓</div><div className="grid grid-cols-3 gap-2">{['PC','Android','iOS'].map(x=><div key={x} className="bg-[#123a22] p-3 rounded-xl text-center font-black text-[#2fe07a]">{x}</div>)}</div></div></section>

          <section className="mt-8"><h2 className="font-display font-black text-2xl">4 • RECURSOS GRÁFICOS DO CRYPY LEGENDS</h2><div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3 mt-3">{['Câmera isométrica com zoom configurável','Cenários fantasy tridimensionais','Personagens com modelos e animações próprias','Magias com partículas e efeitos visuais','Iluminação dinâmica adaptada ao hardware','Sombras e reflexos configuráveis','Vegetação e ambientes destrutíveis, quando aplicável','Interface adaptável a PC e Mobile','Otimização de memória, GPU e bateria','Qualidade gráfica selecionável'].map(x=><div key={x} className="card p-4 font-bold text-sm">{x}</div>)}</div></section>

          <section className="mt-8 grid lg:grid-cols-2 gap-4">
            <div className="card p-5 border-[#2fe07a]/40"><h2 className="font-display font-black text-xl text-[#2fe07a]">5 • RECOMENDAÇÃO</h2><p className="font-display font-black text-2xl mt-2">Unity + URP como primeira candidata</p><p className="mt-2 text-[#cbd8ee]">CRYPY LEGENDS precisa manter uma base gráfica comum entre PC e Mobile. O Unity com URP é uma opção adequada para prototipar esse objetivo sem exigir que os dispositivos móveis utilizem recursos gráficos de PC.</p><p className="mt-2 text-sm text-[#9fb0cc]">Unreal Engine 5 fica como alternativa para comparação visual e de desempenho.</p></div>
            <div className="card p-5"><h2 className="font-display font-black text-xl text-[#ffd34d]">6 • TESTE COMPARATIVO ANTES DA ESCOLHA</h2><p className="text-sm text-[#9fb0cc] mt-1">A mesma pequena arena fantasy nas engines candidatas. Metas:</p><ul className="mt-2 text-sm space-y-1"><li>• FPS PC: <b>60 FPS</b></li><li>• FPS Mobile: <b>60 FPS em aparelhos compatíveis</b></li><li>• Partículas: combate com muitos efeitos</li><li>• Memória: consumo controlado</li><li>• Carregamento: tempo reduzido</li><li>• Temperatura: sem aquecimento excessivo</li><li>• Cross-platform: mesmo gameplay</li></ul><p className="text-xs text-[#9fb0cc] mt-2">As metas serão ajustadas conforme os dispositivos mínimos escolhidos.</p></div>
          </section>

          <section className="mt-5 card p-5 border-[#ffd34d]/40"><h2 className="font-display font-black text-xl">7 • DEFINIÇÃO PARA O PROJETO</h2><p className="mt-2">Manter todas as engines como alternativas avaliadas, mas usar <b>UMA engine principal</b> na produção — para não duplicar personagens, mapas, animações e sistemas de combate.</p><p className="mt-2 text-[#cbd8ee]"><b>Próximo passo:</b> construir um protótipo de arena CRYPY LEGENDS em Unity URP e comparar com Unreal Engine 5 antes de fixar a tecnologia definitiva. Decisão baseada em desempenho real, não apenas na aparência dos vídeos de demonstração.</p><button onClick={()=>setScreen('chefao')} className="btn-gold px-5 py-3 rounded-2xl font-black mt-4">Ver a arena da Terceira Leva →</button></section>
        </main>
      )}

      {screen==='match' && (
        <main className="max-w-7xl mx-auto px-3 sm:px-5 py-4">
          {!endInfo ? (
            <>
              <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                <div className="flex items-center gap-3"><img src={selected.img} alt={selected.name} className="w-11 h-11 rounded-xl hero-img"/><div><div className="font-display font-black leading-none">{selected.name} <span className="text-[#ffd34d]">NÍVEL {hud?.level||1}</span></div><div className="text-xs text-[#9fb0cc]">{selected.role} • Skin: {skin} • Mapa: {selectedMap}{selectedMap==='ARENA DOURADA 3v3'?' • 01:16 • Placar em %':''}</div><div className="flex flex-wrap gap-1 mt-1">{GAME_MAPS.map(m=><button key={m.id} onClick={()=>{setSelectedMap(m.id); startMatch();}} className={`px-2 py-1 rounded-full text-[10px] font-bold ${selectedMap===m.id?'bg-[#2fe07a] text-black':'bg-[#16233a]'}`}>{m.id}</button>)}</div></div></div>
                <div className="flex items-center gap-3 font-black"><span className="text-[#38e1ff] text-xl">{hud?.blueKills||0}</span><span className="text-xs">AZUL</span><span className="bg-[#0e1626] px-3 py-1.5 rounded-full flex gap-1 items-center"><Clock size={14}/> {fmt(hud?.time||0)}</span><span className="text-xs">VERMELHO</span><span className="text-[#ff4d5e] text-xl">{hud?.redKills||0}</span></div>
                <div className="flex flex-wrap gap-2 items-center"><button onClick={()=>setView3D(v=>!v)} className={`px-3 py-2 rounded-xl font-black text-sm ${view3D?'bg-[#ffd34d] text-black':'bg-[#16233a] border border-[#2d4a78]'}`}>{view3D?'🧊 MODO 3D: ON':'🧊 MODO 3D'}</button>{view3D && <span className="flex gap-1 items-center text-xs font-bold">CÂMERA:{(['top','tilt','behind'] as const).map(c=><button key={c} onClick={()=>setCameraMode(c)} className={`px-2.5 py-2 rounded-lg ${cameraMode===c?'bg-[#2fe07a] text-black':'bg-[#16233a]'}`}>{c==='top'?'Topo':c==='tilt'?'Inclinada':'Atrás do Herói'}</button>)}</span>}<button onClick={()=>setShopOpen(true)} className="btn-ghost px-3 py-2 rounded-xl font-bold flex gap-1 items-center"><ShoppingBag size={16}/> LOJA (P)</button><button onClick={surrender} className="btn-ghost px-3 py-2 rounded-xl font-bold">Render-se</button><button onClick={()=>setScreen('home')} className="btn-ghost px-3 py-2 rounded-xl font-bold flex gap-1 items-center"><X size={16}/> Sair</button></div>
              </div>

              <div className="grid lg:grid-cols-[1fr_210px] gap-3">
                <div className="relative">
                  <canvas ref={canvasRef} width={900} height={900} onClick={onCanvasClick} className="w-full aspect-square rounded-2xl border-2 border-[#26395a] bg-[#0a2418] cursor-crosshair touch-none" />
                  {recallMsg && <div className="absolute top-3 left-1/2 -translate-x-1/2 bg-black/80 px-4 py-2 rounded-full font-bold text-sm">{recallMsg}</div>}
                  <div className="absolute bottom-3 left-3 bg-black/75 px-3 py-2 rounded-xl text-xs max-w-[70%]">Clique no mapa ou use WASD / setas para mover. Espaço = atacar.</div>
                </div>
                <aside className="space-y-3">
                  <div className="card p-3">
                    <div className="flex justify-between text-sm font-bold"><span>HP {Math.floor(hud?.hp||0)} / {hud?.maxHp}</span>{hud?.shield>0 && <span className="text-[#38e1ff]">Escudo {Math.floor(hud.shield)}</span>}</div>
                    <div className="h-4 bg-[#0a1322] rounded-full overflow-hidden mt-1"><div className="h-full bg-[#2fe07a] transition-all" style={{width:`${hud? (hud.hp/hud.maxHp)*100:100}%`}}/></div>
                    <div className="flex justify-between text-sm font-bold mt-3"><span>Mana {Math.floor(hud?.mana||0)} / {hud?.maxMana}</span><span className="text-[#ffd34d]">Ouro {hud?.gold||0}</span></div>
                    <div className="h-3 bg-[#0a1322] rounded-full overflow-hidden mt-1"><div className="h-full bg-[#38e1ff]" style={{width:`${hud? (hud.mana/hud.maxMana)*100:100}%`}}/></div>
                    <div className="grid grid-cols-3 gap-1 text-center mt-3 text-sm"><span className="bg-[#0a1322] py-1.5 rounded">K <b className="text-[#2fe07a]">{hud?.kills||0}</b></span><span className="bg-[#0a1322] py-1.5 rounded">D <b className="text-[#ff4d5e]">{hud?.deaths||0}</b></span><span className="bg-[#0a1322] py-1.5 rounded">A <b>{hud?.assists||0}</b></span></div>
                    <div className="text-xs text-[#9fb0cc] mt-2">Dano causado: <b className="text-white">{Math.floor(hud?.dmg||0)}</b> • Itens: {hud?.items?.length? hud.items.join(', ') : 'nenhum'}</div>
                  </div>
                  <div className="card p-3"><div className="flex items-center gap-2 font-bold text-sm mb-2"><MapIcon size={15}/> MINIMAPA</div><div className="relative w-full aspect-square bg-[#0a2418] rounded-xl overflow-hidden border border-[#26395a]">{hud?.towers?.map((t:any,i:number)=><span key={i} className="absolute w-2.5 h-2.5 rounded-full" style={{left:`${t.x/9}%`,top:`${t.y/9}%`,background:t.team==='blue'?'#38e1ff':'#ff4d5e',opacity:t.hp>0?1:.2}}/>)} {hud?.heroes?.map((h:any,i:number)=><span key={i} className="absolute w-2 h-2 rounded-full border border-white" style={{left:`${h.x/9}%`,top:`${h.y/9}%`,background:h.team==='blue'?'#2fe07a':'#ff4d5e'}}/>)} <span className="absolute text-[9px] text-white/70 left-1 bottom-1">AZUL</span><span className="absolute text-[9px] text-white/70 right-1 top-1">VERMELHO</span></div></div>
                  <div className="card p-3"><div className="font-bold text-sm mb-2">SKILLS — toque para usar</div><div className="grid grid-cols-4 gap-2">{selected.skills.map((s,i)=>{ const cd=hud?.cds?.[i]||0; return <button key={s.key} onClick={()=>castFromHud(i)} className="relative aspect-square rounded-xl bg-[#16233a] border border-[#2d4a78] p-1 text-center overflow-hidden"><span className="font-display font-black text-lg" style={{color:selected.color}}>{s.key}</span><span className="block text-[9px] leading-tight [overflow-wrap:anywhere]">{s.name}</span>{cd>0 && <span className="absolute inset-0 bg-black/70 grid place-items-center font-black text-[#ffd34d]">{Math.ceil(cd)}s</span>}</button> })}</div><p className="text-[11px] text-[#9fb0cc] mt-2">Teclado: Q = skill 1 • F = skill 2 • E = skill 3 • R = Ultimate. W é movimento.</p></div>
                  <button onClick={()=>{attackRef.current=true}} className="w-full py-4 rounded-2xl bg-[#ff4d5e] font-display font-black text-lg flex items-center justify-center gap-2"><Swords/> ATACAR</button>
                  <div className="grid grid-cols-4 gap-1"><button onClick={()=>{keysRef.current['w']=true; setTimeout(()=>keysRef.current['w']=false,160)}} className="py-3 bg-[#16233a] rounded-xl font-black">↑</button><button onClick={()=>{keysRef.current['s']=true; setTimeout(()=>keysRef.current['s']=false,160)}} className="py-3 bg-[#16233a] rounded-xl font-black">↓</button><button onClick={()=>{keysRef.current['a']=true; setTimeout(()=>keysRef.current['a']=false,160)}} className="py-3 bg-[#16233a] rounded-xl font-black">←</button><button onClick={()=>{keysRef.current['d']=true; setTimeout(()=>keysRef.current['d']=false,160)}} className="py-3 bg-[#16233a] rounded-xl font-black">→</button></div>
                  <button onClick={()=>{recallRef.current=true}} className="w-full py-2.5 bg-[#16233a] rounded-xl font-bold flex items-center justify-center gap-2"><RotateCcw size={16}/> RECALL (B)</button>
                  <div className="text-xs text-[#9fb0cc] leading-relaxed">Rendição disponível aos 10 min se perdendo por 20 abates. Destrua torres em ordem e avance até o Nexus vermelho no canto superior direito.</div>
                  <div className="card p-3 border-[#ff4d2e]/50"><div className="font-bold text-sm text-[#ff8a2a]">🔥 SELVA DE FOGO</div><p className="text-xs text-[#9fb0cc] mt-1">Guardião de Fogo: cospe fogo, dá +25% dano por 60s.</p>{fireBuff ? <p className="text-xs font-bold text-[#ff8a2a] mt-1">Buff ativo: +25% dano — {fireBuffLeft}s</p> : <button onClick={challengeGuardian} className="w-full mt-2 py-2.5 rounded-xl bg-[#ff4d2e] text-white font-black text-sm">DESAFIAR GUARDIÃO</button>}</div>
                  <div className="card p-3 border-[#ffd34d]/50"><div className="font-bold text-sm text-[#ffd34d]">🐉 DRAGÃO AETHER</div><p className="text-xs text-[#9fb0cc] mt-1">Chefão da Selva • HP 15000 • Rugido 800 + queima • Cauda atordoa.</p>{dragonBuff ? <p className="text-xs font-bold text-[#ffd34d] mt-1">Buff ativo: +30% dano + regen — {dragonBuffLeft}s</p> : <button onClick={challengeDragon} className="w-full mt-2 py-2.5 rounded-xl bg-[#ffd34d] text-black font-black text-sm">DESAFIAR DRAGÃO AETHER</button>}</div>
                  <div className="card p-3"><div className="font-bold text-sm">🗺 MAPA TÁTICO</div><p className="text-xs text-[#9fb0cc] mt-1">Selva Azul • Selva Roxa • Base Vermelha • Base Azul • Rio central.</p><button onClick={()=>setTacticalOpen(true)} className="w-full mt-2 py-2.5 rounded-xl bg-[#16233a] font-black text-sm">VER MAPA TÁTICO</button></div>
                  <div className="card p-3"><div className="font-bold text-sm">📱 HUD MOBILE NA PARTIDA</div><p className="text-xs text-[#9fb0cc] mt-1">FPS 60 • Joystick move, QWER + HEAL / TELEPORT / OBSERVE.</p><button onClick={()=>setMobileHudEnabled(v=>!v)} className={`w-full mt-2 py-2.5 rounded-xl font-black text-sm ${mobileHudEnabled?'bg-[#2fe07a] text-black':'bg-[#16233a]'}`}>{mobileHudEnabled?'HUD MOBILE: LIGADA':'LIGAR HUD MOBILE'}</button>{mobileHudEnabled && <div className="mt-3"><div className="flex justify-between text-[11px] font-bold"><span>FPS 60</span><span>24 VS 6</span><span>10:45</span></div><div className="grid grid-cols-4 gap-1 mt-2"><button onClick={()=>{keysRef.current['w']=true; setTimeout(()=>keysRef.current['w']=false,160)}} className="py-2 bg-[#16233a] rounded-lg font-black">↑</button><button onClick={()=>{keysRef.current['s']=true; setTimeout(()=>keysRef.current['s']=false,160)}} className="py-2 bg-[#16233a] rounded-lg font-black">↓</button><button onClick={()=>{keysRef.current['a']=true; setTimeout(()=>keysRef.current['a']=false,160)}} className="py-2 bg-[#16233a] rounded-lg font-black">←</button><button onClick={()=>{keysRef.current['d']=true; setTimeout(()=>keysRef.current['d']=false,160)}} className="py-2 bg-[#16233a] rounded-lg font-black">→</button></div><div className="flex flex-wrap gap-1 mt-2"><button onClick={()=>{recallRef.current=true}} className="flex-1 py-2 bg-[#38e1ff] text-black rounded-lg font-black text-xs">TELEPORT</button><button onClick={()=>castFromHud(1)} className="flex-1 py-2 bg-[#2fe07a] text-black rounded-lg font-black text-xs">HEAL</button><button onClick={()=>{setObserveOn(true); setTimeout(()=>setObserveOn(false),5000);}} className="flex-1 py-2 bg-[#b46cff] rounded-lg font-black text-xs">OBSERVE {observeOn?'👁':''}</button></div><p className="text-[11px] text-[#9fb0cc] mt-2">TELEPORT volta à base • HEAL usa a skill 2 • OBSERVE revela inimigos por 5s.</p></div>}</div>
                </aside>
              </div>
            </>
          ) : (
            <section className="max-w-4xl mx-auto text-center py-8">
              {endInfo.result==='VICTORY' ? (
                <div>
                  <div className="relative overflow-hidden rounded-[28px] border border-[#ffd34d]/50"><img src={imgYouWin} alt="YOU WIN — heróis em plataformas flutuantes" className="w-full h-72 sm:h-96 hero-img"/><div className="absolute inset-x-0 top-3 text-center"><div className="font-display font-black text-[clamp(2.8rem,10vw,5.5rem)] leading-none text-[#ffd34d] drop-shadow-[0_4px_0_rgba(0,0,0,.7)]">YOU WIN</div><div className="text-xs sm:text-sm font-bold tracking-widest">FPS {youWinFps} • Full net cycle • Ping 28ms • Build CRYPY-LEGENDS 3.0</div></div></div>
                  <p className="text-lg mt-4">O Nexus inimigo caiu. A Colmeia vence com <b>{endInfo.hero}</b>!</p>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-5">{YOUWIN_HEROES.map(h=><div key={h.name} className="card p-3"><div className="w-16 h-16 mx-auto rounded-full bg-gradient-to-b from-[#ffd34d]/30 to-transparent border-2 border-[#ffd34d] grid place-items-center font-display font-black text-xl">{h.name[0]}</div><div className="font-black mt-2 [overflow-wrap:anywhere]">{h.name}</div><div className="text-xs text-[#9fb0cc]">{h.role}</div></div>)}</div>
                  <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mt-4 text-left">
                    <div className="card p-4"><div className="text-xs tracking-widest text-[#ffd34d] font-bold">🏆 COLLECTOR</div><b className="block mt-1">Coletou mais ouro</b><div className="text-2xl font-display font-black text-[#ffd34d] mt-1">{endInfo.gold} ouro</div><p className="text-xs text-[#9fb0cc]">Ouro total da partida com {endInfo.hero}.</p></div>
                    <div className="card p-4"><div className="text-xs tracking-widest text-[#ff4d5e] font-bold">🗡 ASSASSIN</div><b className="block mt-1">Mais dano em heróis inimigos</b><div className="text-2xl font-display font-black text-[#ff4d5e] mt-1">{endInfo.damage} dano</div><p className="text-xs text-[#9fb0cc]">Dano causado em heróis na partida.</p></div>
                    <div className="card p-4 border-[#ffd34d]"><div className="text-xs tracking-widest text-[#ffd34d] font-bold">⭐ MVP</div><b className="block mt-1">Jogador mais valioso</b><div className="text-xl font-display font-black mt-1 [overflow-wrap:anywhere]">{endInfo.hero}</div><p className="text-xs text-[#9fb0cc]">{endInfo.kills}/{endInfo.deaths}/{endInfo.assists} KDA • Nível {endInfo.level}</p></div>
                    <div className="card p-4"><div className="text-xs tracking-widest text-[#2fe07a] font-bold">🔥 KILLING SPREE</div><b className="block mt-1">Mais abates/assistências sem morrer</b><div className="text-2xl font-display font-black text-[#2fe07a] mt-1">{endInfo.kills + endInfo.assists} participações</div><p className="text-xs text-[#9fb0cc]">{endInfo.kills} abates + {endInfo.assists} assistências • {endInfo.deaths} mortes</p></div>
                  </div>
                  <div className="mt-4 flex flex-wrap justify-center gap-2 text-xs font-bold"><span className="chip bg-[#0a1322]">FPS {youWinFps}</span><span className="chip bg-[#0a1322]">Full net cycle</span><span className="chip bg-[#0a1322]">Ping 28ms</span><span className="chip bg-[#0a1322]">Build CRYPY-LEGENDS 3.0</span><span className="chip bg-[#0a1322]">Tempo {fmt(endInfo.duration)}</span><label className="chip bg-[#0a1322] flex items-center gap-1">FPS na tela: <input type="number" min={1} max={240} value={youWinFps} onChange={e=>setYouWinFps(Number(e.target.value)||60)} className="w-14 bg-transparent border-b border-[#26395a] text-center font-bold"/></label></div>
                  <button onClick={()=>setScreen('home')} className="btn-gold px-8 py-3.5 rounded-2xl font-display font-black text-lg mt-6">EXIT — VOLTAR PARA O LOBBY</button>
                </div>
              ) : (
              <>
              <div className={`font-display font-black text-[clamp(3rem,12vw,6rem)] leading-none text-[#ff4d5e]`}>DEFEAT</div>
              <p className="text-xl mt-2">Seu Nexus caiu. Reagrupe e volte mais forte.</p>
              </>)}
              {endInfo.result!=='VICTORY' && (
              <>
              <div className="card p-5 mt-6 text-left grid grid-cols-2 gap-3">
                <div><div className="text-xs text-[#9fb0cc]">HERÓI</div><b>{endInfo.hero}</b></div><div><div className="text-xs text-[#9fb0cc]">TEMPO</div><b>{fmt(endInfo.duration)}</b></div>
                <div><div className="text-xs text-[#9fb0cc]">KDA</div><b>{endInfo.kills} / {endInfo.deaths} / {endInfo.assists}</b></div><div><div className="text-xs text-[#9fb0cc]">OURO</div><b className="text-[#ffd34d]">{endInfo.gold}</b></div>
                <div><div className="text-xs text-[#9fb0cc]">DANO</div><b>{endInfo.damage}</b></div><div><div className="text-xs text-[#9fb0cc]">NÍVEL FINAL</div><b>{endInfo.level}</b></div>
              </div>
              <div className="mt-4 card p-4 flex items-center gap-3 text-left"><Crown className="text-[#ffd34d] shrink-0"/><div><b>MVP da partida: {endInfo.hero}</b><p className="text-sm text-[#9fb0cc]">Calculado pelo seu desempenho nesta partida (abates, assistências, ouro e dano).</p></div></div>
              {saveMsg && <p className="mt-3 font-bold text-[#ffd34d]">{saveMsg}</p>}
              <div className="flex flex-wrap justify-center gap-2 mt-5"><button onClick={startMatch} className="btn-gold px-6 py-3 rounded-2xl font-black">JOGAR DE NOVO</button><button onClick={()=>setScreen('heroes')} className="btn-ghost px-5 py-3 rounded-2xl font-bold">Trocar herói</button><button onClick={()=>setScreen('shop')} className="btn-ghost px-5 py-3 rounded-2xl font-bold">Ver rank</button></div>
              </>
              )}
              {endInfo.result==='VICTORY' && saveMsg && <p className="mt-3 font-bold text-[#ffd34d]">{saveMsg}</p>}
            </section>
          )}
          {guardianOpen && !endInfo && (
            <div className="fixed inset-0 overflow-y-auto z-50 bg-black/80 pt-[max(1rem,var(--safe-area-inset-top))] pb-6 px-3"><div className="min-h-full flex items-center justify-center"><div className="w-full max-w-2xl bg-[#0e1626] border border-[#ff4d2e] rounded-3xl overflow-hidden"><img src={imgSelvaFogo} alt="Guardião de Fogo — Selva de Fogo" className="w-full h-56 hero-img"/><div className="p-4 sm:p-6"><div className="flex justify-between items-center"><h2 className="font-display font-black text-2xl text-[#ff8a2a]">🔥 {FIRE_GUARDIAN.name}</h2><button onClick={()=>setGuardianOpen(false)} className="bg-[#16233a] p-2 rounded-full"><X/></button></div><p className="text-[#9fb0cc] text-sm mt-1">{FIRE_GUARDIAN.desc}</p><div className="mt-4"><div className="flex justify-between text-sm font-bold"><span>HP do Guardião</span><span>{guardianHp} / {FIRE_GUARDIAN.hp}</span></div><div className="h-4 bg-[#0a1322] rounded-full overflow-hidden mt-1"><div className="h-full bg-[#ff4d2e] transition-all" style={{width:`${guardianHp/FIRE_GUARDIAN.hp*100}%`}}/></div><div className="flex justify-between text-sm font-bold mt-3"><span>Seu HP — {selected.name}</span><span>{guardianPlayerHp} / 1000</span></div><div className="h-3 bg-[#0a1322] rounded-full overflow-hidden mt-1"><div className="h-full bg-[#2fe07a]" style={{width:`${guardianPlayerHp/10}%`}}/></div></div><p className="mt-3 text-sm font-bold">{guardianLog}</p><div className="flex flex-wrap gap-2 mt-4"><button disabled={guardianHp<=0||guardianPlayerHp<=0} onClick={hitGuardian} className="flex-1 min-w-[180px] py-3 rounded-2xl bg-[#ff4d2e] text-white font-black disabled:opacity-50">⚔ ATACAR GUARDIÃO</button><button onClick={challengeGuardian} className="px-5 py-3 rounded-2xl bg-[#16233a] font-bold">Recomeçar</button><button onClick={()=>setGuardianOpen(false)} className="px-5 py-3 rounded-2xl bg-[#16233a] font-bold">Fechar</button></div>{guardianHp<=0 && <p className="mt-3 font-bold text-[#ff8a2a]">Buff ativo na partida: +25% de dano por 60s. Feche e continue a partida.</p>}</div></div></div></div>
          )}
          {dragonOpen && !endInfo && (
            <div className="fixed inset-0 overflow-y-auto z-50 bg-black/80 pt-[max(1rem,var(--safe-area-inset-top))] pb-6 px-3"><div className="min-h-full flex items-center justify-center"><div className="w-full max-w-2xl bg-[#0e1626] border border-[#ffd34d] rounded-3xl overflow-hidden"><img src={imgDragonForest} alt="Dragão Aether na floresta" className="w-full h-56 hero-img"/><div className="p-4 sm:p-6"><div className="flex justify-between items-center"><h2 className="font-display font-black text-2xl text-[#ffd34d]">🐉 {AETHER_DRAGON.name}</h2><button onClick={()=>setDragonOpen(false)} className="bg-[#16233a] p-2 rounded-full"><X/></button></div><p className="text-[#9fb0cc] text-sm mt-1">{AETHER_DRAGON.desc}</p><div className="mt-4"><div className="flex justify-between text-sm font-bold"><span>HP do Dragão</span><span>{dragonHp} / {AETHER_DRAGON.hp}</span></div><div className="h-4 bg-[#0a1322] rounded-full overflow-hidden mt-1"><div className="h-full bg-[#ffd34d] transition-all" style={{width:`${dragonHp/AETHER_DRAGON.hp*100}%`}}/></div><div className="flex justify-between text-sm font-bold mt-3"><span>Seu HP — {selected.name}</span><span>{dragonPlayerHp} / 1000</span></div><div className="h-3 bg-[#0a1322] rounded-full overflow-hidden mt-1"><div className="h-full bg-[#2fe07a]" style={{width:`${dragonPlayerHp/10}%`}}/></div></div><p className="mt-3 text-sm font-bold">{dragonLog}</p><div className="flex flex-wrap gap-2 mt-4"><button disabled={dragonHp<=0||dragonPlayerHp<=0} onClick={hitDragon} className="flex-1 min-w-[180px] py-3 rounded-2xl bg-[#ffd34d] text-black font-black disabled:opacity-50">⚔ ATACAR DRAGÃO</button><button onClick={challengeDragon} className="px-5 py-3 rounded-2xl bg-[#16233a] font-bold">Recomeçar</button><button onClick={()=>setDragonOpen(false)} className="px-5 py-3 rounded-2xl bg-[#16233a] font-bold">Fechar</button></div>{dragonHp<=0 && <p className="mt-3 font-bold text-[#ffd34d]">Buff ativo: +30% de dano + regen por 90s. Feche e continue a partida.</p>}</div></div></div></div>
          )}
          {tacticalOpen && !endInfo && (
            <div className="fixed inset-0 overflow-y-auto z-50 bg-black/85 pt-[max(1rem,var(--safe-area-inset-top))] pb-6 px-3"><div className="min-h-full flex items-center justify-center"><div className="w-full max-w-3xl bg-[#0e1626] border border-[#26395a] rounded-3xl overflow-hidden"><img src={imgTopDown} alt="Mapa tático top-down com 4 zonas" className="w-full h-64 hero-img"/><div className="p-4 sm:p-6"><div className="flex justify-between items-center"><h2 className="font-display font-black text-2xl">🗺 MAPA TÁTICO</h2><button onClick={()=>setTacticalOpen(false)} className="bg-[#16233a] p-2 rounded-full"><X/></button></div><p className="text-[#9fb0cc] text-sm mt-1">Vista superior • Rio central divide as bases. Os 4 quadrantes abaixo mostram onde estão os monstros.</p><div className="grid sm:grid-cols-2 gap-3 mt-4">{TACTICAL_ZONES.map(z=><div key={z.name} className="bg-[#0a1322] p-4 rounded-2xl border-l-4" style={{borderColor:z.color}}><b style={{color:z.color}}>{z.name.toUpperCase()}</b><p className="text-sm text-[#9fb0cc] mt-1">{z.detail}</p></div>)}</div><div className="bg-[#0a1322] p-4 rounded-2xl mt-3"><b>Onde estão os monstros</b><ul className="text-sm mt-1 space-y-1"><li>• Selva Azul: monstros azuis + buff de mana.</li><li>• Selva Roxa: monstros roxos + buff de dano.</li><li>• Centro / Rio: Dragão Aether + Chefão da Selva.</li><li>• Selva Mística: cogumelos gigantes + ouro extra.</li></ul></div><button onClick={()=>setTacticalOpen(false)} className="btn-gold w-full mt-4 py-3 rounded-2xl font-black">Fechar mapa</button></div></div></div></div>
          )}
          {shopOpen && !endInfo && (
            <div className="fixed inset-0 overflow-y-auto z-50 bg-black/80 pt-[max(1rem,var(--safe-area-inset-top))] pb-6 px-3"><div className="min-h-full flex items-center justify-center"><div className="w-full max-w-3xl bg-[#0e1626] border border-[#26395a] rounded-3xl p-4 sm:p-6"><div className="flex justify-between items-center"><h2 className="font-display font-black text-2xl">LOJA NA PARTIDA</h2><button onClick={()=>setShopOpen(false)} className="bg-[#16233a] p-2 rounded-full"><X/></button></div><p className="text-[#9fb0cc]">Ouro atual: <b className="text-[#ffd34d]">{hud?.gold||0}</b> • Pressione P para fechar.</p><div className="grid sm:grid-cols-2 gap-3 mt-4">{ITEMS.map(it=>{ const can=(hud?.gold||0)>=it.price; return <div key={it.name} className="bg-[#0a1322] p-3 rounded-2xl flex justify-between gap-2"><div><b className="[overflow-wrap:anywhere]">{it.name}</b><p className="text-sm text-[#9fb0cc]">{it.desc}</p><p className="text-xs">ATK +{it.atk} • DEF +{it.def} • SPD +{it.spd} • HP +{it.hp}</p></div><button disabled={!can} onClick={()=>buyItem(it)} className={`shrink-0 px-3 py-2 rounded-xl font-bold h-fit ${can?'bg-[#ffd34d] text-black':'bg-[#16233a] opacity-60'}`}>{it.price} ouro</button></div> })}</div></div></div></div>
          )}
        </main>
      )}

      <footer className="border-t border-[#26395a] mt-8 py-5 text-center text-sm text-[#9fb0cc] px-3">CRYPY-LEGENDS · Jogo original da Colmeia.<br/>Feito para navegador. Não é o jogo oficial de Mobile Legends, LoL, Heroes of the Storm ou outros.</footer>
    </div>
  );
}
