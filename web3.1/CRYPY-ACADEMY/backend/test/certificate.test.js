import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {finish,gmail,message} from '../src/certificate.js';
const catalog=JSON.parse(readFileSync(new URL('../src/catalog.json',import.meta.url)));
const env={ACADEMY_GOOGLE_CLIENT_ID:'test',ACADEMY_MAIL_CLIENT_ID:'mail',ACADEMY_MAIL_CLIENT_SECRET:'fixture',ACADEMY_MAIL_REFRESH_TOKEN:'fixture',ACADEMY_MAIL_FROM:'academy@example.org',ACADEMY_CERTIFICATES:'enabled'};
function fixture(course='btc'){
 const records=new Map(),sent=[];
 const db={async query(sql,p){
   const k=p.slice(-2).join('/');
   if(sql.startsWith('SELECT'))return {rows:records.has(k)?[records.get(k)]:[]};
   if(sql.startsWith('INSERT')){
     if(records.has(k))return {rowCount:0};
     records.set(k,{id:p[0],state:'pending'});return {rowCount:1};
   }
   assert.ok(sql.startsWith('UPDATE'));
   const item=[...records.values()].find(x=>x.id===p[0]);item.state='sent';return {rowCount:1};
 }};
 return {env,db,sent,body:{course,consent:true,answers:[...catalog[course].keys],modules:Array(5).fill(true),email:'other@example.org'},token:'fixture',
 verify:async()=>({sub:'1',email_verified:true,email:'student@example.org',hd:'example.org',name:'Aluna Exemplo'}),
 mailer:async()=>async raw=>{sent.push(Buffer.from(raw,'base64url').toString());return {id:'receipt'}}};
}
for(const id of Object.keys(catalog))test('PDF e destinatário verificado '+id,async()=>{
 const f=fixture(id);
 f.body.answers[0]='wrong';
 assert.equal((await finish(f))[0],200);
 assert.match(f.sent[0],/To: student@example.org/);
 assert.ok(!f.sent[0].includes('other@example.org'));
 assert.match(f.sent[0],/JVBERi0/);
});
test('falha fechada sem configuração, consentimento, progresso, nota ou conta verificada',async()=>{
 const f=fixture();
 for(const [change,code] of [[{env:{}},503],[{token:''},401],[{verify:async()=>({email_verified:false})},401],[{verify:async()=>{throw Error()}},401]]){
   assert.equal((await finish({...f,...change}))[0],code);
 }
 for(const [change,code] of [[{course:'__proto__'},400],[{consent:false},400],[{modules:[true]},400],[{answers:Array(5).fill(''),score:100},422]]){
   assert.equal((await finish({...f,body:{...f.body,...change}}))[0],code);
 }
 assert.equal(f.sent.length,0);
});
test('pedidos concorrentes e repetidos',async()=>{
 const f=fixture();await Promise.all([finish(f),finish(f)]);
 assert.equal((await finish(f))[1].state,'sent');assert.equal(f.sent.length,1);
});
test('incerteza de entrega impede repetição automática',async()=>{
 const f=fixture();let n=0;
 f.mailer=async()=>async()=>{n++;throw Error()};
 for(let i=0;i<2;i++)assert.equal((await finish(f))[1].state,'pending');
 assert.equal(n,1);
});
test('remetente divergente e injeção de cabeçalho',async()=>{
 await assert.rejects(gmail(env,async()=>Response.json({access_token:'mock',email_verified:true,email:'wrong@example.org'})),/WRONG_SENDER/);
 assert.throws(()=>message('a@example.org','x@example.org\r\nBcc: z@example.org',Buffer.from('x')));
});
test('transporte Gmail simulado',async()=>{
 const responses=[{access_token:'mock'},{email_verified:true,email:env.ACADEMY_MAIL_FROM},{id:'accepted'}];
 const send=await gmail(env,async(url,opts)=>{
  if(responses.length===1){assert.equal(url,'https://gmail.googleapis.com/gmail/v1/users/me/messages/send');assert.equal(JSON.parse(opts.body).raw,'mime')}
  return Response.json(responses.shift());
 });
 assert.equal((await send('mime')).id,'accepted');
});