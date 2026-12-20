import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {fuseBytes,analyzeCMS,mapInventory,circuit,paperTrade,LIMIT} from '../../web3.1/CRYPY-QUANTUN/MOTOR-FUSAO.js';
const folder=new URL('../../web3.1/CRYPY-QUANTUN/',import.meta.url);
const read=p=>readFileSync(new URL(p,folder)), json=p=>JSON.parse(read(p));
test('13 logical units cover every byte, including empty and tiny file',async()=>{
 for(const bytes of [new Uint8Array(),Uint8Array.from([1,2,3]),Uint8Array.from({length:12345},(_,i)=>i%256)]){
  const r=await fuseBytes(bytes);assert.equal(r.shards.length,13);assert.equal(r.verified,true);assert.equal(r.sha256,createHash('sha256').update(bytes).digest('hex'));assert.equal(r.histogram.reduce((a,b)=>a+b,0),bytes.length);
  for(let i=1;i<13;i++)assert.equal(r.shards[i-1].to,r.shards[i].from);
 }
 await assert.rejects(()=>fuseBytes(new Uint8Array(LIMIT+1)));
});
test('CMS real sample yields 500 events in documented range and 90–95 GeV peak',()=>{
 const csv=read('LAB-DADOS/CMS-ZMUMU-2011-AMOSTRA.csv').toString(),r=analyzeCMS(csv);assert.equal(r.events,500);assert.equal(r.bins[6].count,251);assert.equal(r.outside,0);assert.ok(r.minGeV>60&&r.maxGeV<120);assert.throws(()=>analyzeCMS(csv+'\n'+csv.split('\n')[1]));
});
test('inventory and sealed catalog checks',async()=>{
 const receipt=json('LAB-DADOS/RESULTADO-VERIFICADO.json');
 for(const [path,file] of Object.entries(receipt.files)){assert.equal(createHash('sha256').update(read(path)).digest('hex'),file.sha256)}
 const inv=mapInventory(json('LAB-DADOS/INVENTARIO-COLMEIA.json'));assert.equal(inv.paths,278572);assert.equal(inv.repositories,8);assert.equal(inv.duplicatePathsWithinRepos,274068);
 const seal=json('QUANTUM-COLISOR-SEAL.json');assert.equal(createHash('sha256').update(read('QUANTUM-SCIENCE-DOSSIERS.json')).digest('hex'),seal.catalog.sha256);
});
test('classical simulation Bell and interference',()=>{
 const bell=circuit(2,[['H',0],['CX',1,0]]);assert.ok(Math.abs(bell[0]-.5)<1e-12);assert.equal(bell[1],0);assert.equal(bell[2],0);assert.ok(Math.abs(bell[3]-.5)<1e-12);
 assert.ok(Math.abs(circuit(1,[['H',0],['Z',0],['H',0]])[1]-1)<1e-12);
 assert.throws(()=>circuit(2,[['CX',1,1]]));
});
test('paper trading reconciles gross, fees and net; rejects invalid parameters',()=>{
 const r=paperTrade({entry:100,exit:102,quantity:10,feeRate:.001,slippageRate:0});assert.equal(r.net,17.98);assert.equal(r.gross-r.fees,r.net);
 assert.throws(()=>paperTrade({entry:0,exit:1,quantity:1,feeRate:0,slippageRate:0}));
});
