const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const dir=path.join(__dirname,"../../web3.1/CRYPY-BEE/BEE-CURSOR/NANOBOOTS");
const bridge=fs.readFileSync(path.join(dir,"grupo12-desenhos-bridge.js"),"utf8");
const group=fs.readFileSync(path.join(dir,"GRUPO12.html"),"utf8");
const origin="https://www.cryptoecrypto.com.br";

function receiver(activeOrigin=origin){
  let channel,now=100;
  class LocalBroadcast {
    constructor(name){ this.name=name; channel=this; }
  }
  const context={BroadcastChannel:LocalBroadcast,location:{origin:activeOrigin},performance:{now:()=>now}};
  vm.runInNewContext(bridge,context);
  return {api:context.CRYPY_GRUPO12_DESENHOS,channel,advance:n=>{now+=n}};
}

const {api,channel,advance}=receiver();
assert.equal(channel.name,"crypy-grupo12-desenhos");
assert.equal(api.getExternal(),null);
const envelope={type:"CRYPY_GRUPO12_DESENHO",version:1,source:"GRUPO12",image:1,
                logicalPopulation:299169,points:Array.from({length:6000},()=>[450,300,"#ffc400"])};
advance(3000); // Live external drawings are exposed only once the cursor rests.
channel.onmessage({origin,data:envelope});
const received=api.getExternal();
assert.equal(received.points.length,6000);
assert.equal(received.points[0][2],"#ffc400");
assert(Object.isFrozen(received.points[0]));
envelope.points[0][0]=0;
assert.equal(received.points[0][0],450);
advance(10000);
const sameTick=api.getExternal(); // Projection changes with time even without a new frame.
for(const data of [
  {...envelope,version:2}, {...envelope,image:0}, {...envelope,source:"OTHER"},
  {...envelope,points:envelope.points.slice(1)},
  {...envelope,points:[[450,null,"#ffc400"],...envelope.points.slice(1)]},
  {...envelope,points:[[451,300,"yellow"],...envelope.points.slice(1)]},
]){
  channel.onmessage({origin,data});
  assert.strictEqual(api.getExternal(),sameTick);
}
channel.onmessage({origin:"https://example.invalid",data:envelope});
assert.strictEqual(api.getExternal(),sameTick);
advance(5000);
assert.equal(api.getExternal(),null);
assert.equal(receiver("null").channel,undefined);
const fallback=api.create({duration:8,memoryLimit:16}).target(1,6000,2);
assert(Number.isFinite(fallback.x)&&Number.isFinite(fallback.y));
const scripts=[...group.matchAll(/<script>([\s\S]*?)<\/script>/g)];
assert.equal(scripts.length,1);
new vm.Script(scripts[0][1]);
assert(group.includes('new BroadcastChannel("crypy-grupo12-desenhos")'));
assert(!group.includes('window.parent.postMessage('));
assert(!group.includes('window.open('));
assert(group.includes('id="preview"'));
assert(group.includes('preview.showModal()'));
assert(group.includes('.children.length>24'));
console.log("G12 contract OK: 6000 tuples, finite/format/source checks, expiry, local fallback, sender/same-page preview.");

