import test from "node:test";
import crypto from "node:crypto";
import assert from "node:assert/strict";
import {config,LEVELS,PIX_KEY,price,decimal,toCents,validateExamBank,selectExam,publicExam,scoreExam,canCharge,confirmedPix,certificatePdf} from "../src/metodo-core.js";
import {makeSantander,makeGoogleVerifier,makeGmailSender} from "../src/metodo-providers.js";
import {makeMetodoRoutes} from "../src/metodo-routes.js";
const fixtureBank=Object.fromEntries(Object.keys(LEVELS).map(level=>[level,Array.from({length:25},(_,i)=>({id:"q"+i,question:"Questão de teste "+i,options:["A","B","C","D"],correct:2}))]));
const cfgEnv={ACADEMY_METHOD_ENABLED:"true",ACADEMY_METHOD_MODE:"production",ACADEMY_GOOGLE_CLIENT_ID:"fake",ACADEMY_OFFICIAL_EXAM_BANK_JSON:JSON.stringify(fixtureBank),ACADEMY_METHOD_ADMIN_SUB:"123456789012",SANTANDER_PIX_CLIENT_ID:"fake",SANTANDER_PIX_CLIENT_SECRET:"fake",SANTANDER_PIX_CERT_PEM:"fake",SANTANDER_PIX_KEY_PEM:"fake",ACADEMY_PIX_WEBHOOK_SECRET:"s".repeat(40),ACADEMY_PIX_KEY:PIX_KEY,ACADEMY_PUBLIC_API_URL:"https://crypy-academy-api-production.up.railway.app"};
const approved={...cfgEnv,ACADEMY_PIX_BANK_CONFIRMED:"true",ACADEMY_PIX_FEES_APPROVED:"true",ACADEMY_PIX_PRODUCTION_AUTHORIZED:"true",ACADEMY_METHOD_HOMOLOGATED:"true",ACADEMY_PIX_SANDBOX_HOMOLOGATED:"true",ACADEMY_CERT_MAIL_HOMOLOGATED:"true",ACADEMY_CERT_MAIL_ENABLED:"true",ACADEMY_MAIL_CLIENT_ID:"fake",ACADEMY_MAIL_CLIENT_SECRET:"fake",ACADEMY_MAIL_REFRESH_TOKEN:"fake",ACADEMY_MAIL_FROM:"cryptoecryptosubc@gmail.com"};
test("default OFF; all production gates required; bank key pinned",()=>{assert.equal(config({}).pixEnabled,false);assert.equal(config(cfgEnv).pixEnabled,false);assert.equal(config(approved).pixEnabled,true);for(let k of ["ACADEMY_PIX_BANK_CONFIRMED","ACADEMY_PIX_FEES_APPROVED","ACADEMY_PIX_PRODUCTION_AUTHORIZED","SANTANDER_PIX_CERT_PEM","ACADEMY_PIX_WEBHOOK_SECRET","ACADEMY_PUBLIC_API_URL","ACADEMY_PIX_KEY","ACADEMY_METHOD_HOMOLOGATED","ACADEMY_PIX_SANDBOX_HOMOLOGATED","ACADEMY_CERT_MAIL_HOMOLOGATED","ACADEMY_MAIL_REFRESH_TOKEN"]){assert.equal(config({...approved,[k]:""}).pixEnabled,false,k)}});
test("sandbox never mails official certificate; real Pix key not default",()=>{const c=config({...approved,ACADEMY_METHOD_MODE:"sandbox",SANTANDER_PIX_SANDBOX_KEY:"TEST_KEY",ACADEMY_CERT_MAIL_ENABLED:"true"});assert.equal(c.pixEnabled,true);assert.equal(c.mailEnabled,false);assert.equal(c.pixKey,"TEST_KEY");assert.equal(config({...approved,ACADEMY_METHOD_MODE:"sandbox"}).pixEnabled,false)});
test("four exact price cents, 78h, no forged level",()=>{assert.deepEqual(Object.values(LEVELS).map(x=>x.cents),[3999,4999,12999,49999]);assert.equal(Object.values(LEVELS).reduce((s,x)=>s+x.hours,0),78);assert.equal(decimal(price("senior").cents),"499.99");assert.equal(toCents("39.99"),3999);assert.equal(toCents("39.999"),null);assert.throws(()=>price("__proto__"))});
test("private exam 20 random items, no answers exposed, grade server-side",()=>{const bank=validateExamBank(JSON.stringify(fixtureBank));const exam=selectExam(bank,"senior");assert.equal(exam.length,20);assert.equal(new Set(exam.map(x=>x.id)).size,20);assert.ok(publicExam(exam).every(x=>!Object.hasOwn(x,"correct")));const answers=Object.fromEntries(exam.map(q=>[q.id,q.correct]));assert.equal(scoreExam(exam,answers),100);assert.throws(()=>scoreExam(exam,{score:100}));for(let i=0;i<7;i++)answers[exam[i].id]=(exam[i].correct+1)%4;assert.equal(scoreExam(exam,answers),65)});
test("review approval, all lessons and deliveries, exam pass are mandatory",()=>{const e={completed:9,deliveries:3,exam_score:70,practice_score:70,critical_failure:false,reviewed:true};assert.ok(canCharge(e,"iniciante"));for(const [k,v] of [["completed",8],["deliveries",2],["exam_score",65],["practice_score",69],["critical_failure",true],["reviewed",false]])assert.equal(canCharge({...e,[k]:v},"iniciante"),false,k)});
const order={txid:"a".repeat(32),cents:3999,pix_key:PIX_KEY};const response={txid:order.txid,chave:PIX_KEY,status:"CONCLUIDA",valor:{original:"39.99"},pix:[{txid:order.txid,valor:"39.99",endToEndId:"E"+"1".repeat(31),horario:"2027-01-01T12:00:00Z",devolucoes:[]}]};
test("liquidation proof strictly matches amount, txid, beneficiary, E2E and no refund",()=>{assert.ok(confirmedPix(order,response));for(const bad of [{...response,txid:"wrong"},{...response,chave:"wrong"},{...response,status:"ATIVA"},{...response,pix:[]},{...response,pix:[{...response.pix[0],valor:"39.98"}]},{...response,pix:[{...response.pix[0],txid:"wrong"}]},{...response,pix:[{...response.pix[0],endToEndId:""}]},{...response,pix:[{...response.pix[0],devolucoes:[{status:"DEVOLVIDO"}]}]},{...response,pix:[response.pix[0],response.pix[0]]}])assert.equal(confirmedPix(order,bad),null)});
test("mock Santander uses sandbox hostname, mTLS options, stable txid and server price",async()=>{let calls=[];let mock=async(url,opts)=>{calls.push({url,opts});return url.includes("oauth/token")?{access_token:"placeholder-token",expires_in:300}:response};let p=makeSantander({env:approved,mode:"sandbox",request:mock});await p.create(order);await p.query(order);assert.equal(calls.length,3);assert.ok(calls.every(x=>x.url.startsWith("https://trust-pix-h.santander.com.br/")&&!!x.opts.cert&&!!x.opts.key));assert.equal(calls[1].opts.method,"PUT");assert.equal(JSON.parse(calls[1].opts.data).valor.original,"39.99");assert.equal(calls[2].opts.method,"GET");assert.ok(calls[2].url.endsWith(order.txid))});
test("disabled route cannot call DB, identity, bank or mail",async()=>{let seen=[];const route=makeMetodoRoutes({dbPool:{query:()=>{throw Error("DB_CALLED")}},env:{},send:(r,s,b)=>seen.push([s,b]),readBody:()=>{throw Error("BODY_CALLED")},identityVerifier:()=>{throw Error("AUTH_CALLED")},bankFactory:()=>{throw Error("BANK_CALLED")},mailFactory:()=>{throw Error("MAIL_CALLED")}});await route({method:"GET"},{},new URL("http://localhost/api/metodo/status"),{});assert.equal(seen[0][1].academicEnabled,false);await route({method:"POST"},{},new URL("http://localhost/api/metodo/pix/create"),{});assert.equal(seen[1][0],503);await route({method:"POST"},{},new URL("http://localhost/api/metodo/notify/"+"s".repeat(40)),{});assert.equal(seen[2][0],503)});
test("PDF bytes valid page, escaped name, no secrets or payment data",()=>{const p=certificatePdf({level:"iniciante",id:"12345678-abcd-4321-abcd-123456789012",name:"Aluno (teste) \\",issued_at:"2027-01-01"},"https://example.test/verify/id");assert.ok(p.toString("latin1").startsWith("%PDF-1.4"));assert.ok(p.toString("latin1").includes("%%EOF"));assert.ok(p.toString("latin1").includes("18 horas"));assert.ok(!p.toString("latin1").includes(PIX_KEY))});
function mockDb({mode="production",enrollment={},proof=response}={}){
 const user="123456789012", state={order:{...order,mode,student:user,level:"iniciante",status:"pending"},enrollment:{student:user,email:"aluno@example.test",name:"Aluno fictício",level:"iniciante",completed:9,deliveries:3,practice_score:80,exam_score:90,reviewed:true,critical_failure:false,...enrollment},cert:null,mailCalls:0,providerCalls:0};
 const query=async(sql,args=[])=>{
  if(sql.trimStart().startsWith("CREATE TABLE")||["BEGIN","COMMIT","ROLLBACK"].includes(sql))return {rows:[]};
  if(sql.includes("SELECT * FROM mc_enrollment_v1"))return {rows:[state.enrollment]};
  if(sql.includes("SELECT * FROM mc_order_v1"))return {rows:[state.order]};
  if(sql.includes("UPDATE mc_order_v1 SET last_notification_at")||sql.includes("UPDATE mc_order_v1 SET last_client_check_at"))return {rows:[state.order]};
  if(sql.includes("SELECT * FROM mc_cert_v1 WHERE order_txid"))return {rows:state.cert?[state.cert]:[]};
  if(sql.includes("UPDATE mc_order_v1 SET status='paid'")){state.order={...state.order,status:"paid",end_to_end:args[1],settled_at:args[2]};return {rows:[]};}
  if(sql.includes("INSERT INTO mc_cert_v1")){if(state.cert)throw Error("DUPLICATE_CERT");state.cert={id:args[0],mode:args[1],student:args[2],level:args[3],name:args[5],email:args[6],issued_at:"2027-01-01",mail_state:"pending"};return {rows:[state.cert]};}
  if(sql.includes("SET mail_state='sending'")){if(state.cert?.mail_state!=="pending")return {rows:[]};state.cert.mail_state="sending";return {rows:[state.cert]};}
  if(sql.includes("SET mail_state='sent'")){state.cert.mail_state="sent";return {rows:[]};}
  throw Error("unexpected SQL: "+sql);
 };
 const pool={query,connect:async()=>({query,release(){}})};
 let env=mode==="sandbox"?{...approved,ACADEMY_METHOD_MODE:"sandbox",SANTANDER_PIX_SANDBOX_KEY:PIX_KEY}:approved;
 let sent=[];const route=makeMetodoRoutes({dbPool:pool,env,send:(r,status,b)=>sent.push({status,b}),readBody:async()=>({pix:[{txid:order.txid}]}),bankFactory:()=>({query:async()=>{state.providerCalls++;return proof}}),mailFactory:()=>async()=>{state.mailCalls++;return "fake-message-id"}});
 const fire=()=>route({method:"POST",headers:{}},{},new URL("http://localhost/api/metodo/notify/"+"s".repeat(40)),{});
 return {state,sent,fire};
}
test("mock route: two bank notifications yield one paid order, certificate and email",async()=>{const m=mockDb();await m.fire();await m.fire();assert.equal(m.sent[0].status,200);assert.equal(m.sent[1].status,200);assert.equal(m.state.order.status,"paid");assert.ok(m.state.cert);assert.equal(m.state.cert.mail_state,"sent");assert.equal(m.state.mailCalls,1);assert.equal(m.state.providerCalls,2)});
test("mock route: incompatible bank amount cannot issue certificate",async()=>{const m=mockDb({proof:{...response,valor:{original:"1.00"}}});await m.fire();assert.equal(m.state.order.status,"pending");assert.equal(m.state.cert,null);assert.equal(m.state.mailCalls,0)});
test("mock route: sandbox settlement cannot issue certificate or email",async()=>{const m=mockDb({mode:"sandbox"});await m.fire();assert.equal(m.state.order.status,"paid");assert.equal(m.state.cert,null);assert.equal(m.state.mailCalls,0)});

test("Google: validate actual RSA signature against mocked JWKS; reject tampering, wrong audience and unverified mailbox",async t=>{
 const {privateKey,publicKey}=crypto.generateKeyPairSync("rsa",{modulusLength:2048});
 const key={...publicKey.export({format:"jwk"}),kid:"local-test-key",alg:"RS256"};
 const fetch=t.mock.method(globalThis,"fetch",async url=>{assert.equal(url,"https://www.googleapis.com/oauth2/v3/certs");return {ok:true,json:async()=>({keys:[key]})}});
 const now=Math.floor(Date.now()/1000),client="test-client",claims={iss:"https://accounts.google.com",aud:client,sub:"123456789012",iat:now,exp:now+300,email_verified:true,email:"aluno@gmail.com",name:"Aluno Teste"};
 const make=(patch={})=>{const head=Buffer.from(JSON.stringify({alg:"RS256",kid:key.kid})).toString("base64url"),body=Buffer.from(JSON.stringify({...claims,...patch})).toString("base64url");return head+"."+body+"."+crypto.sign("RSA-SHA256",Buffer.from(head+"."+body),privateKey).toString("base64url")};
 const verify=makeGoogleVerifier(client);
 assert.deepEqual(await verify(make()),{sub:claims.sub,email:claims.email,name:claims.name});
 for(const patch of [{aud:"wrong"},{email_verified:false},{email:"a@example.test"},{exp:now-1}])await assert.rejects(verify(make(patch)),e=>e.code==="UNAUTHORIZED");
 const [h,b,s]=make().split(".");await assert.rejects(verify(h+"."+Buffer.from(JSON.stringify({...claims,sub:"999999999999"})).toString("base64url")+"."+s),e=>e.code==="UNAUTHORIZED");
 await assert.rejects(verify(Buffer.from("null").toString("base64url")+"."+b+"."+s),e=>e.code==="UNAUTHORIZED");
 assert.equal(fetch.mock.callCount(),1);
});
test("Gmail: OAuth refresh, verified recipient, PDF MIME and explicit provider error (mock transport only)",async t=>{
 let calls=[];const fetch=t.mock.method(globalThis,"fetch",async(url,opts)=>{calls.push({url,opts});return {ok:true,json:async()=>url.includes("/token")?{access_token:"local-test-token"}:{id:"local-message-id"}}});
 const send=makeGmailSender(approved);
 const cert={level:"iniciante",id:"12345678-abcd-4321-abcd-123456789012",name:"Aluno Teste",email:"aluno@gmail.com",issued_at:"2027-01-01"};
 assert.equal(await send(cert),"local-message-id");
 assert.equal(calls[0].url,"https://oauth2.googleapis.com/token");
 assert.equal(calls[0].opts.body.get("grant_type"),"refresh_token");
 assert.equal(calls[1].url,"https://gmail.googleapis.com/gmail/v1/users/me/messages/send");
 assert.equal(calls[1].opts.headers.authorization,"Bearer local-test-token");
 const mime=Buffer.from(JSON.parse(calls[1].opts.body).raw,"base64url").toString();
 assert.ok(mime.includes("To: aluno@gmail.com\r\n")&&mime.includes("From: cryptoecryptosubc@gmail.com\r\n")&&mime.includes("application/pdf"));
 const pdfPart=mime.split('Content-Disposition: attachment; filename="certificado.pdf"')[1].split("\r\n\r\n")[1].split("\r\n--")[0];
 assert.ok(Buffer.from(pdfPart,"base64").toString("latin1").startsWith("%PDF-1.4"));
 await assert.rejects(send({...cert,email:"aluno@gmail.com\r\nBcc: evil@gmail.com"}),e=>e.code==="MAIL_CONFIG_INVALID");
 assert.equal(fetch.mock.callCount(),2);
 fetch.mock.mockImplementation(async()=>({ok:false}));
 await assert.rejects(send(cert),e=>e.code==="PROVIDER_HTTP_ERROR");
});
