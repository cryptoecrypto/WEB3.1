import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { afterEach, describe, it } from 'node:test';
import { RepositoryMirror, COLMEIA_REPOSITORIES } from '../src/repository-mirror.js';

const tempDirs=[];
async function tempDir(){const dir=await fs.mkdtemp(path.join(os.tmpdir(),'crypy-mirror-'));tempDirs.push(dir);return dir;}
afterEach(async()=>{await Promise.all(tempDirs.splice(0).map((dir)=>fs.rm(dir,{recursive:true,force:true})));});

describe('RepositoryMirror — espelho somente leitura da Colmeia',()=>{
  it('declara os oito repositórios oficiais',()=>{
    assert.equal(COLMEIA_REPOSITORIES.length,8);
    assert.ok(COLMEIA_REPOSITORIES.includes('WEB3.1'));
    assert.ok(COLMEIA_REPOSITORIES.includes('LUCY-DEFENDER'));
  });

  it('espelha árvore e conteúdo textual, excluindo segredos e binários',async()=>{
    const dataDir=await tempDir();
    const calls=[];
    const fetchImpl=async(url,options)=>{
      calls.push({url,headers:options.headers});
      if(url.endsWith('/repos/cryptoecrypto/WEB3.1')) return new Response(JSON.stringify({full_name:'cryptoecrypto/WEB3.1',default_branch:'main',visibility:'public'}));
      if(url.includes('/git/trees/main?recursive=1')) return new Response(JSON.stringify({sha:'tree-sha',truncated:false,tree:[
        {path:'README.md',type:'blob',sha:'blob-doc',size:22},
        {path:'.env',type:'blob',sha:'blob-secret',size:20},
        {path:'assets/logo.png',type:'blob',sha:'blob-image',size:50},
      ]}));
      if(url.endsWith('/git/blobs/blob-doc')) return new Response(JSON.stringify({content:Buffer.from('# Colmeia BABY terminal').toString('base64')}));
      throw new Error('URL inesperada: '+url);
    };
    const mirror=new RepositoryMirror({dataDir,fetchImpl,repositories:['WEB3.1']});
    const result=await mirror.sync();
    assert.equal(result.repositoryCount,1);
    assert.equal(result.repositories[0].state,'synced');
    assert.equal(result.repositories[0].totalFiles,3);
    assert.equal(result.repositories[0].indexedFiles,1);
    assert.equal(result.repositories[0].excluded,2);
    const found=await mirror.search('Colmeia BABY');
    assert.equal(found.total,1);
    assert.equal(found.hits[0].path,'README.md');
    assert.ok(calls.every((call)=>!('authorization' in call.headers)));
  });

  it('preserva estado explícito para repositório privado sem permissão',async()=>{
    const dataDir=await tempDir();
    const fetchImpl=async()=>new Response(JSON.stringify({message:'Not Found'}),{status:404});
    const mirror=new RepositoryMirror({dataDir,fetchImpl,repositories:['HD-MATRIZ']});
    const result=await mirror.sync();
    assert.equal(result.repositories[0].state,'inaccessible');
    assert.equal(result.repositories[0].reason,'repository-private-or-not-authorized');
    assert.equal(result.inaccessibleRepositories,1);
  });

  it('reutiliza conteúdo já armazenado sem baixar novamente',async()=>{
    const dataDir=await tempDir();
    let blobCalls=0;
    const fetchImpl=async(url)=>{
      if(url.endsWith('/repos/cryptoecrypto/WEB3.1')) return new Response(JSON.stringify({full_name:'cryptoecrypto/WEB3.1',default_branch:'main',visibility:'public'}));
      if(url.includes('/git/trees/main?recursive=1')) return new Response(JSON.stringify({sha:'tree-sha',truncated:false,tree:[{path:'README.md',type:'blob',sha:'blob-doc',size:8}]}));
      if(url.endsWith('/git/blobs/blob-doc')){blobCalls++;return new Response(JSON.stringify({content:Buffer.from('CRYPY').toString('base64')}));}
      throw new Error('URL inesperada: '+url);
    };
    const mirror=new RepositoryMirror({dataDir,fetchImpl,repositories:['WEB3.1']});
    await mirror.sync(); await mirror.sync();
    assert.equal(blobCalls,1);
  });
});
