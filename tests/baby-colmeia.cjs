const fs=require('fs'),vm=require('vm'),assert=require('assert');
const path=require('node:path');
const src={cog:'assets/crypy-nanobee-cognition.v1.js',swarm:'assets/crypy-nanobee-swarm-runtime.v1.js',life:'assets/crypy-hive-life.v1.js',mix:'web3.1/assets/js/baby-13-mix.js',bridge:'web3.1/assets/js/baby-colmeia.js'};
const packets=[],db=new Map();
global.fetch=()=>{throw new Error('rede externa proibida no teste')};
global.window=global;global.location={origin:'https://local.test'};
global.document={readyState:'complete',querySelector(){},getElementById(){}};
global.addEventListener=()=>{};
global.localStorage={getItem:k=>db.get(k)||null,setItem:(k,v)=>db.set(k,v),removeItem:k=>db.delete(k)};
global.BroadcastChannel=class{postMessage(m){packets.push(m)}};
global.CRYPY_NANOBOT_GROUPS={groups:[1,2,3]};
for(const n of ['cog','swarm','life','mix','bridge'])vm.runInThisContext(fs.readFileSync(path.join(__dirname,'..',src[n]),'utf8'));
(async()=>{
const b=BABY_COLMEIA,c=CRYPY_NANOBEE_COGNITION;
console.log(b.status());assert.equal(b.status().agents,13);assert.equal(b.status().groups,3);
for(const a of BABY_13_MIX.agents){
 BABY_13_MIX.state.agent=a.id;
 const r=await b.prepare('TESTE_PRIVADO');
 assert(r.includes(a.name));assert(!r.includes('TESTE_PRIVADO'));
}
assert(!JSON.stringify(packets).includes('TESTE_PRIVADO'));
assert(!JSON.stringify([...db]).includes('TESTE_PRIVADO'));
let assignments=0;
for(let i=1;i<=2379;i++){
 const u=CRYPY_HIVE_LIFE.addressUnit(i);assert.equal(new Set(u.motorIds).size,13);
 for(const motor of u.motorIds){
 const result=await c.runUnitMotor(i,motor,{question:'teste local',authorized:true});
 assert.equal(result.unitId,u.id);assignments++;
 }
}
assert.equal(assignments,30927);console.log({assignments});
const lucy=await c.consultRecipient('lucy-defender','teste');
assert.equal(lucy.requestSent,false);
console.log('OK');
})().catch(e=>{console.error(e);process.exitCode=1})
