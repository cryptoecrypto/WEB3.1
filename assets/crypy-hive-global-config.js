/* CRYPY · Configuração Global dos 13 Grupos
 * Fonte única de parâmetros compartilhados. Preserva os motores locais e suas capacidades.
 * Alterações são persistidas neste navegador e emitidas como evento; cada runtime precisa
 * consumir CRYPY_HIVE_CONFIG_CHANGE para aplicar os parâmetros ao seu próprio motor.
 */
(function(w){
 "use strict";
 if(w.CrypyHiveConfig)return;
 const KEY="CRYPY_HIVE_GLOBAL_CONFIG_V1";
 const DEFAULTS={
  schemaVersion:1,
  colony:{groups:13,agentsPerGroup:23013,totalAgents:299169,includeLeadersInAgentTotal:false},
  motorInventory:{groups:13,mainBees:13,motorsPerBee:13,plannedMotorInstances:169,beeIdentityRecords:13,motorSpecificRecordsInBeeRegistry:0,activeMotorsVerified:null,linksVerified:null,nanobotFoldersPreviousPartial:1578,auditStatus:"NOT_AUDITED"},
  performance:{profile:"MINIMO",fpsCap:30,speed:1,beeScale:1,particleScale:1,idleReleaseSeconds:3,activeNanobots:13182},
  visuals:{rgb:true,hologram:false,hologramIntensity:0.35,core:false,trails:false,glow:false,shadows:false,adaptiveLod:true},
  behavior:{learning:true,avoidRepeats:true,shapeMode:"AUTO",releaseMode:"AUTO",autoGroup:true,autoImage:true},
  audio:{microphone:false,music:false,bass:0.3,mid:0.3,treble:0.3,beat:0},
  defense:{lucySentinel:true,autoAlert:true,simulationOnly:true},
  rgbpw:{order:["R","G","B","P","W"],secondsPerGroup:37.8,cycleSeconds:189,exclusive:true},
  renderer:{economic:2600,advanced:6500,extreme:12000,defaultLevel:"economic",imageParticles:6000},
  groups:[
   {id:1,file:"GRUPO1-cursor-config-minimo.html",module:"CURSOR/LEGION",settings:["LEGION","SUPER","SAIR DAS 13","VOO SINCRONIZADO","BIG-BANG-BEE","MINIMO/MEDIO/ALTO/NVIDIA","speed 0.2–3","size 0.5–3","idle 1–10s","learning","no-repeat","hologram","core","trails","hologram intensity","base size","base speed","active nanobots 1,000–13,182","release mode","manual/automatic shape"]},
   {id:2,file:"GRUPO2.html",module:"PORTAL/LEGION-BEE EMBED",settings:["portal and embedded LEGION-BEE script","13 bee identities","embedded visual/runtime bundle"],review:"HTML contains a large portal/artifact bundle; isolate runtime settings before wiring."},
   {id:3,file:"GRUPO3.html",module:"CANVAS RGB / NANO",settings:["13 agents","13,000 nanobots","NANO release rate 1,000","per-group speed","adaptive LOD","FPS sampling","mouse idle/release","RGB hue cycle"]},
   {id:4,file:"GRUPO4.html",module:"COLMEIA CONFIG / REACT",settings:["13 bee records and visual identities","per-bee speed/react/pause state","color and specialty metadata","local records limit 2,048"],review:"Large embedded app bundle; preserve and inspect its native control model before binding."},
   {id:5,file:"GRUPO5.html",module:"QUANTUM / SPRITE SWARM",settings:["13 image sprites","28px bee sprite","random initial position","velocity ±0.6px/frame","random direction change probability 1%","hover scale 1.8","click identity/level"],review:"File contains duplicated HTML and a large embedded artifact; no cleanup in this integration."},
   {id:6,file:"GRUPO6.html",module:"NANO-CLOCK",settings:["clock/date display","large embedded animation/runtime","clock and timer behavior"],review:"Large embedded artifact; preserve its native timing and rendering settings."},
   {id:7,file:"GRUPO7.html",module:"CAMALEAO / ADAPTIVE COLOR",settings:["ambient color detection","adaptive color","color transition","ultra audit"]},
   {id:8,file:"GRUPO8.html",module:"LUCY / DEFENSE SENTINEL",settings:["sentinel enabled by default","threat/attack simulation","alert states","defense activation","return to sentinel","ultra audit"],safety:"Existing UI is a simulation; do not label simulated blocking as real security enforcement."},
   {id:9,file:"GRUPO9.html",module:"NANO RENDER / AUDIO",settings:["13 groups","23,013 per group","299,169 total","economic/advanced/extreme levels","2,600/6,500/12,000 render particles","microphone","music file","pause","concentrate/release","bass/mid/treble/beat","clock/date","audit"]},
   {id:10,file:"GRUPO10.html",module:"13 MINI BEES",settings:["13 identities and colors","6,000 visual points","group/ungroup","explode/concentrate","three visual scales","automatic cycle 2.5s per phase","pointer/touch follow","ultra audit"]},
   {id:11,file:"GRUPO11.html",module:"CRYPY-NANO-RENDER",settings:["13 identities","23,013 per group","299,169 nanobots plus 13 leaders displayed separately","economic/advanced/extreme","2,600/6,500/12,000 render particles","microphone","music file","pause","concentrate/release","audio bands","clock/date","audit"]},
   {id:12,file:"GRUPO12.html",module:"CAMALEAO + POLVO IMAGE",settings:["manual image generation","auto generation default ON","six particle shapes","6,000 visual particles","85% base-color tones / 15% highlight tones","dominant-color camouflage","gallery","show generated code"]},
   {id:13,file:"GRUPO13.html",module:"NANOBOOT / CALCULATOR / AUDIT",settings:["calculator keypad","harmonic mode toggle","learning indicator","nanoboot action","code viewer","audit","history"],review:"Legacy audit also displays 299,182 including 13 leaders; official agent total remains 299,169. Do not add leaders to the official total."}
  ],
  conflicts:[
   {key:"rgbpw.secondsPerGroup",approved:37.8,cycleSeconds:189,legacyDocumentValue:13,legacyCycleSeconds:65,decision:"Use the user's latest approved 189-second cycle divided into five 37.8-second windows; keep the older 13-second document value recorded as a conflict, not as the active default."},
   {key:"colony.totalAgents",approved:299169,legacyDisplay:299182,decision:"299,169 is the official agent total. Some HTMLs display +13 leaders separately; do not silently add them to the official total."},
   {key:"renderer.visualParticles",approved:null,decision:"Particle counts are render budgets/representations, not the logical agent count. Preserve each engine's native budget unless explicitly changed."}
  ]
 };
 function clone(x){return JSON.parse(JSON.stringify(x));}
 function read(){try{const raw=w.localStorage.getItem(KEY);if(!raw)return clone(DEFAULTS);const v=JSON.parse(raw);return Object.assign(clone(DEFAULTS),v,{colony:clone(DEFAULTS.colony),groups:clone(DEFAULTS.groups),conflicts:clone(DEFAULTS.conflicts)});}catch(e){return clone(DEFAULTS);}}
 let state=read();
 function publish(source){const detail={config:clone(state),source:source||"api",updatedAt:new Date().toISOString()};try{w.dispatchEvent(new CustomEvent("CRYPY_HIVE_CONFIG_CHANGE",{detail}));}catch(e){}return detail;}
 function get(){return clone(state);}
 function set(path,value,source){const parts=String(path).split(".");let ref=state;for(let i=0;i<parts.length-1;i++){if(!ref[parts[i]]||typeof ref[parts[i]]!=="object")return false;ref=ref[parts[i]];}const key=parts[parts.length-1];if(!(key in ref))return false;ref[key]=value;try{w.localStorage.setItem(KEY,JSON.stringify(state));}catch(e){}publish(source||"panel");return true;}
 function reset(){state=clone(DEFAULTS);try{w.localStorage.setItem(KEY,JSON.stringify(state));}catch(e){}publish("reset");return get();}
 function subscribe(fn){if(typeof fn!=="function")return function(){};const h=e=>fn(e.detail);w.addEventListener("CRYPY_HIVE_CONFIG_CHANGE",h);return()=>w.removeEventListener("CRYPY_HIVE_CONFIG_CHANGE",h);}
 w.CrypyHiveConfig={key:KEY,defaults:clone(DEFAULTS),get,set,reset,subscribe,publish};
 w.CRYPY_HIVE_CONFIG=state;
 publish("init");
})(window);
