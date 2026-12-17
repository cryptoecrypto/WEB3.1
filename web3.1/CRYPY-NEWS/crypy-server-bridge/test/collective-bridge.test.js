import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { fixture } from './helpers.js';
describe('BABY / ponte de inteligência coletiva',()=>{
  it('não distribui memórias privadas nem conversas', async()=>{
    const f=await fixture();
    try{
      await f.baby.operationalMemory.create({titulo:'Segredo do usuário',conteudo:'informação privada sobre blockchain',tags:['privado']});
      const out=await f.baby.collective.consult({agent:'NANOBEE',query:'blockchain'});
      assert.equal(out.memories.length,0);
      assert.equal(f.baby.collective.status().privateConversationsShared,false);
    }finally{await f.cleanup();}
  });
  it('consulta somente memórias explicitamente compartilhadas e usa cache',async()=>{
    const f=await fixture();
    try{
      await f.baby.operationalMemory.create({titulo:'Manual abelhas',conteudo:'regras de abelhas da Colmeia',tags:['comeia-publico']});
      const a=await f.baby.collective.consult({agent:'BEE',query:'abelhas'});
      assert.equal(a.memories.length,1);
      assert.equal(a.cacheHit,false);
      const b=await f.baby.collective.consult({agent:'LUCY',query:'abelhas'});
      assert.equal(b.memories.length,1);
      assert.equal(b.cacheHit,true);
      await assert.rejects(()=>f.baby.collective.consult({agent:'DESCONHECIDO',query:'abelhas'}),/não autorizado/);
    }finally{await f.cleanup();}
  });
});
