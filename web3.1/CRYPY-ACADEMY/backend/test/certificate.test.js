import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {PIX_KEY} from '../src/metodo-core.js';
import {fees,handle,reconcile,gmail,message} from '../src/certificate.js';
import {crc16,pix} from '../src/pix.js';
const catalog=JSON.parse(readFileSync(new URL('../src/catalog.json',import.meta.url)));
const env={ACADEMY_PAID_CERTIFICATE_SALES:'enabled',SANTANDER_PIX_ACTIVE:'enabled',SANTANDER_WEBHOOK_TOKEN:'x'.repeat(32),SANTANDER_CLIENT_ID:'mock',SANTANDER_CLIENT_SECRET:'mock',SANTANDER_CERT_PEM:'mock',SANTANDER_KEY_PEM:'mock',SANTANDER_PIX_PATH:'/api/v2',ACADEMY_CERTIFICATES:'enabled',ACADEMY_MAIL_FROM:'school@example.org',ACADEMY_MAIL_REFRESH_TOKEN:'fixture',ACADEMY_MAIL_CLIENT_ID:'mock',ACADEMY_MAIL_CLIENT_SECRET:'mock',ACADEMY_PIX_KEY:PIX_KEY,ACADEMY_PIX_BANK_CONFIRMED:'true',ACADEMY_PIX_FEES_APPROVED:'true',ACADEMY_PIX_PRODUCTION_AUTHORIZED:'true',ACADEMY_PIX_SANDBOX_HOMOLOGATED:'true',ACADEMY_LEGACY_PIX_HOMOLOGATED:'true',ACADEMY_PIX_NAME:'Exemplo',ACADEMY_PIX_CITY:'Paranavaí'};
function fixture(course='web-design',level='iniciante'){
 let row;
 const sent=[];
 const db={async query(sql,p){
  if(sql.startsWith('SELECT')){
    if(row&&p.length&&(p[0]!==row.student||p[1]!==course||p[2]!==level))return {rows:[]};
  }else if(sql.startsWith('INSERT')){
    row??={student:p[0],course:p[1],level:p[2],state:'study',completed:0};row.completed|=p[3];
  }else if(sql.includes("SET state='passed'"))Object.assign(row,{state:'passed',score:p[3]});
  else if(sql.includes('SET id=')){
    if(row.state!=='passed')return {rows:[]};
    Object.assign(row,{id:p[3],cents:p[4],state:p[5],destination:p[6],email:p[7],display_name:p[8]});
  }else if(sql.includes("SET state='paid'")){
    if(row.state!=='pix'||row.id!==p[0]||row.cents!==p[1]||row.destination!==p[3])return {rows:[]};
    Object.assign(row,{state:'paid',bank_receipt:p[2]});
  }else if(sql.includes("SET state='pending'")){
    if(row.state!=='paid')return {rows:[]};row.state='pending';
  }else if(sql.includes("SET state='sent'"))row.state='sent';
  else throw Error('SQL inesperado');
  return {rows:row?[{...row}]:[]};
 }};
 const student={id:'A',name:'Teste',email:'student@example.org'};
 const services={db,env,qr:async()=> 'mock',mailer:async()=>async raw=>{sent.push(Buffer.from(raw,'base64url').toString());return {id:'gmail'}}};
 const call=(action,extra={})=>handle({...services,body:{student,course,level,action,consent:true,cents:0,paid:true,email:'wrong@example.org',...extra}});
 async function study(){
  for(const [module,choice] of catalog[course].keys.entries())assert.equal((await call('module',{module,choice}))[0],200);
 }
 const exam=()=>call('exam',{answers:['wrong',...catalog[course].keys.slice(1)]});
 return {call,sent,study,exam,services};
}
for(const [course,c] of Object.entries(catalog))for(const level of c.levels)test(course+' '+level,async()=>{
 const {call,study,exam,sent,services}=fixture(course,level);
 assert.equal((await call('request'))[0],409);
 assert.equal((await exam())[0],409);
 await study();
 assert.equal((await call('request'))[0],409);
 assert.equal((await call('exam',{answers:Array(5).fill('wrong'),score:5}))[0],422);
 assert.equal((await exam())[1].score,4);
 assert.equal((await call('request',{consent:false}))[0],409);
 assert.equal((await call('request',{student:{id:'B',email:'b@example.org'}}))[0],409);
 const [,order]=await call('request');
 const amount={iniciante:0,intermediario:0,avancado:4900,senior:9900}[level];
 assert.equal(order.cents,amount);
 if(amount){
   assert.equal(order.state,'pix');assert.equal(sent.length,0);
   assert.ok(order.pix.includes('5405'+(amount/100).toFixed(2)));
   assert.ok(order.pix.includes('6009PARANAVAI'));
   const request={...services,id:order.id,txid:order.id.replaceAll('-','').slice(0,25),cents:amount,bankId:'E'+'1'.repeat(31)};
   assert.equal((await reconcile({...request,cents:amount===4900?9900:4900}))[0],409);
   assert.equal((await reconcile({...request,txid:'wrong'}))[0],400);
   assert.equal(sent.length,0);
   assert.equal((await reconcile(request))[1].state,'sent');
   assert.equal((await reconcile(request))[0],409);
 }else assert.equal(order.state,'sent');
 await call('request');assert.equal(sent.length,1);
 assert.match(sent[0],/To: student@example.org/);assert.match(sent[0],/JVBERi0/);assert.ok(!sent[0].includes('wrong@example.org'));
});
test('isolamento, curso e nível',async()=>{
 const f=fixture();await f.study();await f.exam();
 assert.equal((await f.call('request',{level:'avancado'}))[0],409);
 assert.equal((await f.call('request',{level:'__proto__'}))[0],400);
 assert.equal((await f.call('request',{course:'btc'}))[0],400);
 await Promise.all([f.call('request'),f.call('request')]);assert.equal(f.sent.length,1);
});
test('falha de entrega não duplica',async()=>{
 const f=fixture();await f.study();await f.exam();let n=0;
 f.services.mailer=async()=>async()=>{n++;throw Error()};
 for(let i=0;i<2;i++)assert.equal((await f.call('request'))[1].state,'pending');
 assert.equal(n,1);
});
test('sem configuração, chave ausente, CRC e cabeçalhos',async()=>{
 assert.equal(crc16('123456789'),'29B1');
 assert.throws(()=>pix({...env,ACADEMY_PIX_KEY:''},4900,'a'.repeat(25)));
 assert.throws(()=>message('a@example.org','x@example.org\r\nBcc: z@example.org',Buffer.from('x')));
 const f=fixture();await f.study();await f.exam();f.services.env={};
 assert.equal((await f.call('request'))[0],503);
});
test('transporte simulado e remetente',async()=>{
 await assert.rejects(gmail(env,async()=>Response.json({access_token:'mock',email_verified:true,email:'wrong@example.org'})),/WRONG_SENDER/);
 const responses=[{access_token:'mock'},{email_verified:true,email:env.ACADEMY_MAIL_FROM},{id:'accepted'}];
 const send=await gmail(env,async()=>Response.json(responses.shift()));
 assert.equal((await send('mime')).id,'accepted');
});import {processCredit,lookup,bankReady} from '../src/santander.js';
test('aviso Pix nunca substitui o extrato. Apenas crédito correspondente envia uma vez',async()=>{
 const f=fixture('web-design','avancado');
 await f.study();await f.exam();
 const [,r]=await f.call('request');
 const txid=r.id.replaceAll('-','').slice(0,25);
 const event={txid,endToEndId:'E'+'a'.repeat(31),valor:'49.00'};
 const credit={...event,chave:env.ACADEMY_PIX_KEY,horario:'2026-12-29T10:00:00Z'};
 const orig=f.services.db.query;
 f.services.db.query=async(sql,p)=>{
   if(!sql.includes('WHERE pix_txid'))return orig(sql,p);
   const row=(await orig('SELECT fixture',[])).rows[0];
   return {rows:row?.state==='pix'?[{...row,requested_at:'2026-12-29T09:00:00Z'}]:[]};
 };
 const testEvent=patch=>processCredit({...f.services,event,query:async()=>({...credit,...patch}),settle:args=>reconcile({...args,mailer:f.services.mailer})});
 for(const bad of [{chave:'wrong'},{valor:'0.01'},{txid:'wrong'},{endToEndId:'wrong'},{horario:'2020-01-01'},{devolucoes:[{}]}])
   assert.equal(await testEvent(bad),'mismatch');
 assert.equal(f.sent.length,0);
 assert.equal(await testEvent({}),'sent');
 assert.equal(await testEvent({}),'ignored');
 assert.equal(f.sent.length,1);
});
test('consulta do Pix simulada utiliza somente a leitura da transação indicada',async()=>{
 const calls=[];const id='E'+'a'.repeat(31);
 await lookup(env,id,async(_,path,method)=>{calls.push([method,path]);return {access_token:'mock'}});
 assert.deepEqual(calls,[['POST','/oauth/token?grant_type=client_credentials'],['GET','/api/v2/pix/'+id]]);
});

test('SQL em memória • quatro níveis, concorrência, crédito e repetição',async t=>{
 const sqlite=await import('node:sqlite').catch(()=>null);
 if(!sqlite)return t.skip('Requer Node com SQLite');
 const sql=new sqlite.DatabaseSync(':memory:');
 t.after(()=>sql.close());
 const adapt=q=>q.replaceAll('now()',"strftime('%Y-%m-%dT%H:%M:%fZ','now')");
 sql.exec(adapt(readFileSync(new URL('../awards.sql',import.meta.url),'utf8')));
 const db={async query(q,p){
   const params=[];
   const stmt=adapt(q).replace(/\$(\d+)/g,(_,n)=>{params.push(p[n-1]);return '?'});
   return {rows:sql.prepare(stmt).all(...params)};
 }};
 const course='web-design',student={id:'A',name:'Teste',email:'test@example.org'};
 const answers=catalog[course].keys;
 const messages=[];
 const mailer=async()=>async raw=>{messages.push(raw);return {id:'mock'}};
 const {processCredit}=await import('../src/santander.js');
 let count=0;
 for(const [level,cents] of Object.entries(fees)){
   const call=async(action,extra={})=>(await handle({db,env,mailer,qr:async()=> 'mock',
     body:{student,course,level,action,consent:true,...extra}}))[1];
   assert.equal((await call('status')).completed,0);
   for(const [module,choice] of answers.entries())await call('module',{module,choice});
   assert.equal((await call('request')).state,'incomplete');
   assert.equal((await call('exam',{answers})).score,5);
   const [order,other]=await Promise.all([call('request'),call('request')]);
   assert.equal(order.id,other.id);
   assert.ok(order.id);
   if(cents){
     assert.equal(messages.length,count);
     assert.equal((await call('request',{student:{...student,email:'other@example.org'}})).state,'account_changed');
     const event={txid:order.id.replaceAll('-','').slice(0,25),endToEndId:'E'+String(count).padStart(31,'0')};
     const notify=valor=>processCredit({env,db,event,settle:args=>reconcile({...args,mailer}),
       query:async()=>({...event,chave:env.ACADEMY_PIX_KEY,horario:new Date(Date.now()+2000).toISOString(),valor})});
     assert.equal(await notify('0.01'),'mismatch');
     assert.equal(messages.length,count);
     assert.equal(await notify((cents/100).toFixed(2)),'sent');
     assert.equal(await notify((cents/100).toFixed(2)),'ignored');
   }
   assert.equal((await call('request')).state,'sent');
   assert.equal(messages.length,++count);
 }
 assert.equal(sql.prepare('SELECT count(*) AS n FROM academy_participation WHERE email IS NULL AND display_name IS NULL').get().n,4);
});


test('vendas pagas fechadas por padrão e pausa independente da conciliação',async()=>{
 const f=fixture('web-design','avancado');await f.study();await f.exam();
 const paused={...env};delete paused.ACADEMY_PAID_CERTIFICATE_SALES;
 f.services.env=paused;
 assert.equal((await f.call('request'))[0],503);
 assert.equal((await f.call('status'))[1].state,'passed');
 assert.equal(f.sent.length,0);
 const free=fixture();free.services.env=paused;await free.study();await free.exam();
 assert.equal((await free.call('request'))[1].state,'sent');
 f.services.env=env;const [,order]=await f.call('request');
 assert.equal(order.state,'pix');
 f.services.env=paused;
 assert.equal((await f.call('request'))[1].id,order.id);
 const request={...f.services,id:order.id,txid:order.id.replaceAll('-','').slice(0,25),cents:4900,bankId:'E'+'2'.repeat(31)};
 assert.equal((await reconcile(request))[1].state,'sent');
 assert.equal(f.sent.length,1);
});

async function recoveryFixture(t, first, {failSave=false, failToken=false}={}){
 const sqlite=await import('node:sqlite').catch(()=>null);
 if(!sqlite){t.skip('Requer Node com SQLite');return null}
 const sql=new sqlite.DatabaseSync(':memory:');
 t.after(()=>sql.close());
 const adapt=q=>q.replaceAll('now()',"strftime('%Y-%m-%dT%H:%M:%fZ','now')");
 sql.exec(adapt(readFileSync(new URL('../awards.sql',import.meta.url),'utf8')));
 let saveFailed=false,tokenFailed=false;
 const db={async query(q,p){
   if(failSave&&!saveFailed&&q.includes("SET state='sent'")){saveFailed=true;throw Error('write failure after acceptance')}
   const params=[];
   const stmt=adapt(q).replace(/\$(\d+)/g,(_,n)=>{params.push(p[n-1]);return '?'});
   return {rows:sql.prepare(stmt).all(...params)};
 }};
 const rawMessages=[];
 const mailer=e=>gmail(e,async(url,opts)=>{
   if(url.includes('/token')){
     if(failToken&&!tokenFailed){tokenFailed=true;return Response.json({error:'invalid_grant'},{status:400})}
     return Response.json({access_token:'fixture'});
   }
   if(url.includes('/userinfo'))return Response.json({email_verified:true,email:e.ACADEMY_MAIL_FROM});
   rawMessages.push(Buffer.from(JSON.parse(opts.body).raw,'base64url').toString('utf8'));
   if(rawMessages.length===1&&first)return first();
   return Response.json({id:'accepted'});
 });
 const course='web-design',level='iniciante',student={id:'recoveryA',name:'Amostra',email:'student@example.org'};
 const args={db,env,mailer};
 const call=(action,extra={})=>handle({...args,body:{student,course,level,action,consent:true,...extra}});
 const choices=catalog[course].keys;
 for(const [module,choice] of choices.entries())await call('module',{module,choice});
 await call('exam',{answers:choices});
 return {call,rawMessages,sql,student};
}
const rejected=(status,reason)=>()=>Response.json({error:{code:status,errors:[{reason}]}},{status});
for(const [status,reason] of [[400,'badRequest'],[401,'authError'],[403,'insufficientPermissions']])
 test('rejeição Gmail definitiva '+status+' libera nova tentativa sem duplicar registro',async t=>{
   const f=await recoveryFixture(t,rejected(status,reason));if(!f)return;
   const [code,first]=await f.call('request');
   assert.equal(code,202);assert.equal(first.state,'paid');assert.equal(f.rawMessages.length,1);
   assert.equal((await f.call('status'))[1].state,'paid');
   assert.equal((await f.call('request',{student:{...f.student,email:'other@example.org'}}))[0],409);
   const [second,parallel]=await Promise.all([f.call('request'),f.call('request')]);
   assert.equal(second[1].id,first.id);assert.equal(parallel[1].id,first.id);
   assert.equal((await f.call('status'))[1].state,'sent');
   assert.equal(f.rawMessages.length,2);
   const ids=f.rawMessages.map(m=>m.match(/^Message-ID: (.+)$/m)?.[1]);
   assert.ok(ids[0]);assert.equal(ids[0],ids[1]);
   assert.equal(f.sql.prepare('SELECT count(*) AS n FROM academy_participation').get().n,1);
 });
for(const [label,first] of [
 ['403 cota',rejected(403,'rateLimitExceeded')],['429',rejected(429,'rateLimitExceeded')],
 ['500',rejected(500,'backendError')],['403 sem motivo',()=>Response.json({error:{code:403}},{status:403})],
 ['falha de rede',()=>{throw Error('timeout')}],['sucesso sem ID',()=>Response.json({})]
])test('envio ambíguo ou limitado '+label+' fica em conferência',async t=>{
 const f=await recoveryFixture(t,first);if(!f)return;
 assert.equal((await f.call('request'))[1].state,'pending');
 assert.equal((await f.call('request'))[1].state,'pending');
 assert.equal(f.rawMessages.length,1);
});
test('aceite Gmail seguido de falha de banco nunca repete envio',async t=>{
 const f=await recoveryFixture(t,()=>Response.json({id:'accepted-but-db-failed'}),{failSave:true});if(!f)return;
 assert.equal((await f.call('request'))[1].state,'pending');
 assert.equal((await f.call('request'))[1].state,'pending');
 assert.equal(f.rawMessages.length,1);
});
test('falha OAuth anterior ao envio preserva estado liberado',async t=>{
 const f=await recoveryFixture(t,null,{failToken:true});if(!f)return;
 await assert.rejects(f.call('request'),/PROVIDER/);
 assert.equal((await f.call('status'))[1].state,'paid');
 assert.equal(f.rawMessages.length,0);
 assert.equal((await f.call('request'))[1].state,'sent');
 assert.equal(f.rawMessages.length,1);
});

test('legacy Santander requires independently authorized homologation and corporate key',()=>{
 assert.ok(bankReady(env));
 for(const k of ['ACADEMY_PIX_BANK_CONFIRMED','ACADEMY_PIX_FEES_APPROVED','ACADEMY_PIX_PRODUCTION_AUTHORIZED','ACADEMY_PIX_SANDBOX_HOMOLOGATED','ACADEMY_LEGACY_PIX_HOMOLOGATED','ACADEMY_PIX_KEY'])assert.equal(bankReady({...env,[k]:''}),false,k);
 assert.equal(bankReady({...env,ACADEMY_PIX_KEY:'school@example.org'}),false);
 const payload=pix(env,4900,'a'.repeat(25)).pix;
 assert.ok(payload.includes(PIX_KEY));
});
