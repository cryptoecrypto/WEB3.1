import crypto from "node:crypto";
import {LEVELS,config,price,required,err,validateExamBank,selectExam,publicExam,scoreExam,practicePass,canCharge,confirmedPix,certificatePdf,toCents} from "./metodo-core.js";
import {makeGoogleVerifier,makeSantander,makeGmailSender} from "./metodo-providers.js";

const SCHEMA=`
CREATE TABLE IF NOT EXISTS mc_enrollment_v1 (
 mode text NOT NULL, student text NOT NULL, level text NOT NULL, email text NOT NULL, name text NOT NULL,
 evidence text NOT NULL DEFAULT '', completed int NOT NULL DEFAULT 0, deliveries int NOT NULL DEFAULT 0,
 practice_score int NOT NULL DEFAULT 0, critical_failure boolean NOT NULL DEFAULT true, reviewed boolean NOT NULL DEFAULT false,
 exam_score int NOT NULL DEFAULT 0, reviewed_at timestamptz, reviewer text, created_at timestamptz NOT NULL DEFAULT now(),
 PRIMARY KEY(mode,student,level));
CREATE TABLE IF NOT EXISTS mc_exam_v1 (
 id uuid PRIMARY KEY, mode text NOT NULL, student text NOT NULL, level text NOT NULL, questions jsonb NOT NULL,
 status text NOT NULL DEFAULT 'open', score int, created_at timestamptz NOT NULL DEFAULT now(), expires_at timestamptz NOT NULL);
CREATE INDEX IF NOT EXISTS mc_exam_lookup_v1 ON mc_exam_v1(mode,student,level);
CREATE TABLE IF NOT EXISTS mc_order_v1 (
 txid text PRIMARY KEY, mode text NOT NULL, student text NOT NULL, level text NOT NULL,
 cents int NOT NULL CHECK(cents>0), pix_key text NOT NULL, status text NOT NULL DEFAULT 'pending',
 end_to_end text UNIQUE, settled_at timestamptz, last_notification_at timestamptz, last_client_check_at timestamptz,
 created_at timestamptz NOT NULL DEFAULT now(), UNIQUE(mode,student,level));
CREATE TABLE IF NOT EXISTS mc_cert_v1 (
 id uuid PRIMARY KEY, mode text NOT NULL CHECK(mode='production'), student text NOT NULL, level text NOT NULL,
 order_txid text UNIQUE NOT NULL REFERENCES mc_order_v1(txid), name text NOT NULL, email text NOT NULL,
 issued_at timestamptz NOT NULL DEFAULT now(), revoked_at timestamptz, mail_state text NOT NULL DEFAULT 'pending',
 mail_message_id text, UNIQUE(mode,student,level));
`;
const uid=()=>crypto.randomUUID();
const same=(a,b)=>{let x=Buffer.from(String(a)),y=Buffer.from(String(b));return x.length===y.length&&crypto.timingSafeEqual(x,y)};
const noSecrets=e=>({level:e.level,completed:e.completed,deliveries:e.deliveries,reviewed:e.reviewed,practiceScore:e.practice_score,criticalFailure:e.critical_failure,examScore:e.exam_score,evidenceSubmitted:!!e.evidence});
export function makeMetodoRoutes({dbPool,env=process.env,send,readBody,identityVerifier,bankFactory=makeSantander,mailFactory=makeGmailSender}){
 const cfg=config(env);
 let bank,verifier,privateBank,schemaPromise;
 const ready=Boolean(cfg.academicEnabled&&dbPool);
 const status=()=>({ok:true,service:"metodo-colmeia",mode:ready?cfg.mode:"off",academicEnabled:ready,pixEnabled:ready&&cfg.pixEnabled,mailEnabled:ready&&cfg.mailEnabled,...(ready?{googleClientId:cfg.googleClientId}:{}),prices:LEVELS,officialCertificateRequiresPayment:true});
 async function init(){
  required(ready,"METHOD_DISABLED",503);
  if(!schemaPromise)schemaPromise=dbPool.query(SCHEMA).catch(e=>{schemaPromise=null;throw e});
  await schemaPromise;
 }
 async function tx(fn){const c=await dbPool.connect();try{await c.query("BEGIN");const r=await fn(c);await c.query("COMMIT");return r}catch(e){await c.query("ROLLBACK").catch(()=>{});throw e}finally{c.release()}}
 async function student(req){
  const token=(req.headers.authorization||"").match(/^Bearer ([^\s]+)$/i)?.[1];
  required(token,"UNAUTHORIZED",401);
  verifier??=identityVerifier||makeGoogleVerifier(cfg.googleClientId);
  return verifier(token);
 }
 const admin=s=>s.sub===env.ACADEMY_METHOD_ADMIN_SUB&&s.email==="cryptoecryptosubc@gmail.com";
 function assertAdmin(s){required(admin(s),"FORBIDDEN",403)}
 function payBank(){required(cfg.pixEnabled,"PIX_DISABLED",503);bank??=bankFactory({env,mode:cfg.mode});return bank}
 async function getEnrollment(c,sub,level,lock=false){
  price(level);
  const {rows}=await c.query("SELECT * FROM mc_enrollment_v1 WHERE mode=$1 AND student=$2 AND level=$3"+(lock?" FOR UPDATE":""),[cfg.mode,sub,level]);
  required(rows[0],"ENROLLMENT_NOT_FOUND",404);return rows[0];
 }
 async function getOrder(c,sub,level,lock=false){
  const {rows}=await c.query("SELECT * FROM mc_order_v1 WHERE mode=$1 AND student=$2 AND level=$3"+(lock?" FOR UPDATE":""),[cfg.mode,sub,level]);return rows[0]||null;
 }
 async function findCert(sub,level){
  const {rows}=await dbPool.query("SELECT * FROM mc_cert_v1 WHERE mode=$1 AND student=$2 AND level=$3",[cfg.mode,sub,level]);return rows[0]||null
 }
 const cleanOrder=o=>o?{txid:o.txid,status:o.status,cents:o.cents,settledAt:o.settled_at}:null;
 async function tryMail(cert){
  if(!cert||cert.revoked_at||!cfg.mailEnabled)return;
  // Unique claim; never automatically resend after ambiguous provider response.
  const {rows}=await dbPool.query("UPDATE mc_cert_v1 SET mail_state='sending' WHERE id=$1 AND mail_state='pending' AND revoked_at IS NULL RETURNING *",[cert.id]);
  if(!rows[0])return;
  try{const sender=mailFactory(env);const messageId=await sender(rows[0]);await dbPool.query("UPDATE mc_cert_v1 SET mail_state='sent',mail_message_id=$2 WHERE id=$1",[cert.id,messageId])}
  catch{await dbPool.query("UPDATE mc_cert_v1 SET mail_state='needs_review' WHERE id=$1 AND mail_state='sending'",[cert.id]).catch(()=>{});}
 }
 async function reconcile(order){
  const response=await payBank().query(order);
  const proof=confirmedPix(order,response);
  let cert=null;
  const state=await tx(async c=>{
   const e=await getEnrollment(c,order.student,order.level,true);
   const current=await getOrder(c,order.student,order.level,true);
   if(!current||current.txid!==order.txid)throw err("ORDER_NOT_FOUND",404);
   const existing=(await c.query("SELECT * FROM mc_cert_v1 WHERE order_txid=$1",[current.txid])).rows[0];
   if(current.status==="paid"){
    // A later explicit refund is held/revoked; invalid, partial or missing bank data never creates a certificate.
    const transfer=Array.isArray(response.pix)&&response.pix.find(p=>p.endToEndId===current.end_to_end&&p.txid===current.txid);
    if(response.txid===current.txid&&response.chave===current.pix_key&&transfer&&Array.isArray(transfer.devolucoes)&&transfer.devolucoes.length){
     await c.query("UPDATE mc_order_v1 SET status='refund_review' WHERE txid=$1",[current.txid]);await c.query("UPDATE mc_cert_v1 SET revoked_at=COALESCE(revoked_at,now()) WHERE order_txid=$1",[current.txid]);return {status:"refund_review"}
    }
    if(proof&&proof.endToEndId===current.end_to_end)cert=existing||null;return {status:"paid",certificateId:cert?.id||null};
   }
   if(current.status==="refund_review"||!proof)return {status:current.status};
   required(canCharge(e,current.level),"ACADEMIC_NOT_APPROVED",409);
   await c.query("UPDATE mc_order_v1 SET status='paid',end_to_end=$2,settled_at=$3 WHERE txid=$1",[current.txid,proof.endToEndId,proof.settledAt]);
   // Sandbox settlements can never emit a real certificate or send Gmail.
   if(cfg.mode==="production"){
    cert=(await c.query("INSERT INTO mc_cert_v1 (id,mode,student,level,order_txid,name,email) VALUES ($1,$2,$3,$4,$5,$6,$7) ON CONFLICT (mode,student,level) DO NOTHING RETURNING *",[uid(),cfg.mode,e.student,e.level,current.txid,e.name,e.email])).rows[0]||existing;
   }
   return {status:"paid",certificateId:cert?.id||null};
  });
  await tryMail(cert);return state;
 }
 return async function route(req,res,url,headers){
  const route=url.pathname;
  if(!route.startsWith("/api/metodo/"))return false;
  try{
   if(req.method==="GET"&&route==="/api/metodo/status"){send(res,200,status(),headers);return true}
   await init();
   const m=route.match(/^\/api\/metodo\/verify\/([0-9a-f-]{36})$/i);
   if(req.method==="GET"&&m){
    required(cfg.mode==="production","CERTIFICATE_UNAVAILABLE",404);
    const result=(await dbPool.query("SELECT id,level,issued_at,revoked_at FROM mc_cert_v1 WHERE id=$1 AND mode='production'",[m[1]])).rows[0];
    required(result,"CERTIFICATE_NOT_FOUND",404);
    send(res,200,{ok:true,status:result.revoked_at?"revoked":"valid",id:result.id,level:price(result.level).name,hours:price(result.level).hours,issuedAt:result.issued_at},headers);return true;
   }
   const webhook=route.match(/^\/api\/metodo\/notify\/([a-zA-Z0-9_-]{32,128})(?:\/pix)?$/);
   if(req.method==="POST"&&webhook){
    required(cfg.pixEnabled&&same(webhook[1],env.ACADEMY_PIX_WEBHOOK_SECRET),"NOT_FOUND",404);
    const b=await readBody(req),ids=[...new Set(Array.isArray(b.pix)?b.pix.map(x=>x?.txid).filter(x=>typeof x==="string"&&/^[A-Za-z0-9]{32}$/.test(x)):[])].slice(0,10);
    for(const id of ids){
     // Callback is only a notification. Only known orders; at most one bank query per minute.
     const o=(await dbPool.query("UPDATE mc_order_v1 SET last_notification_at=now() WHERE txid=$1 AND mode=$2 AND (last_notification_at IS NULL OR last_notification_at < now()-interval '60 seconds') RETURNING *",[id,cfg.mode])).rows[0];
     if(o)await reconcile(o);else{const known=(await dbPool.query("SELECT status FROM mc_order_v1 WHERE txid=$1 AND mode=$2",[id,cfg.mode])).rows[0];if(known?.status==="pending")throw err("RETRY_LATER",503);}
    }
    send(res,200,{ok:true},headers);return true
   }
   const s=await student(req);
   if(req.method==="GET"&&route==="/api/metodo/me"){send(res,200,{ok:true,name:s.name,email:s.email,isAdmin:admin(s)},headers);return true}
   if(req.method==="GET"&&route==="/api/metodo/admin/reviews"){
    assertAdmin(s);const rows=(await dbPool.query("SELECT student,level,name,evidence,created_at FROM mc_enrollment_v1 WHERE mode=$1 AND NOT reviewed AND evidence<>'' ORDER BY created_at LIMIT 100",[cfg.mode])).rows;send(res,200,{ok:true,reviews:rows},headers);return true;
   }
   if(req.method==="GET"&&route==="/api/metodo/student"){
    const level=url.searchParams.get("level");const e=await getEnrollment(dbPool,s.sub,level);const o=await getOrder(dbPool,s.sub,level);const cert=await findCert(s.sub,level);
    send(res,200,{ok:true,enrollment:noSecrets(e),order:cleanOrder(o),certificate:cert?{id:cert.id,revoked:!!cert.revoked_at,mailState:cert.mail_state}:null},headers);return true;
   }
   if(req.method==="GET"&&route==="/api/metodo/certificate"){
    const level=url.searchParams.get("level");price(level);const cert=await findCert(s.sub,level);
    required(cert&&cert.email===s.email&&!cert.revoked_at&&cfg.mode==="production","CERTIFICATE_NOT_FOUND",404);
    const base=new URL(env.ACADEMY_PUBLIC_API_URL);required(base.protocol==="https:","CERTIFICATE_CONFIG_INVALID",503);
    const pdf=certificatePdf(cert,new URL("/api/metodo/verify/"+cert.id,base).toString());
    res.writeHead(200,{"content-type":"application/pdf","content-disposition":"attachment; filename=certificado-metodo-colmeia.pdf","cache-control":"no-store",...headers});res.end(pdf);return true
   }
   required(req.method==="POST","NOT_FOUND",404);
   const b=await readBody(req);required(b&&typeof b==="object"&&!Array.isArray(b),"BODY_INVALID");const level=b.level;price(level);
   if(route==="/api/metodo/enroll"){
    const sequence=Object.keys(LEVELS),i=sequence.indexOf(level);
    if(i>0){const previous=await getEnrollment(dbPool,s.sub,sequence[i-1]);required(canCharge(previous,sequence[i-1]),"PREREQUISITE_REQUIRED",409)}
    await dbPool.query("INSERT INTO mc_enrollment_v1 (mode,student,level,email,name) VALUES ($1,$2,$3,$4,$5) ON CONFLICT DO NOTHING",[cfg.mode,s.sub,level,s.email,s.name]);send(res,200,{ok:true,enrolled:true},headers);return true;
   }
   if(route==="/api/metodo/evidence"){
    required(typeof b.evidence==="string"&&b.evidence.trim().length>=30&&b.evidence.length<=12000,"EVIDENCE_INVALID");
    const e=await tx(async c=>{const e=await getEnrollment(c,s.sub,level,true);required(!e.reviewed,"ALREADY_REVIEWED",409);return (await c.query("UPDATE mc_enrollment_v1 SET evidence=$4 WHERE mode=$1 AND student=$2 AND level=$3 RETURNING *",[cfg.mode,s.sub,level,b.evidence.trim()])).rows[0]});
    send(res,200,{ok:true,enrollment:noSecrets(e)},headers);return true
   }
   if(route==="/api/metodo/admin/review"){
    assertAdmin(s);const l=price(level);
    required(typeof b.student==="string"&&/^[0-9]{8,40}$/.test(b.student)&&Number.isInteger(b.completed)&&b.completed>=0&&b.completed<=l.lessons&&Number.isInteger(b.deliveries)&&b.deliveries>=0&&b.deliveries<=l.modules&&Number.isInteger(b.practiceScore)&&b.practiceScore>=0&&b.practiceScore<=100&&typeof b.criticalFailure==="boolean","REVIEW_INVALID");
    await tx(async c=>{const e=await getEnrollment(c,b.student,level,true);required(e.evidence&&!e.reviewed,"REVIEW_NOT_AVAILABLE",409);
     // A failed review clears evidence for revision; a successful review locks it.
     const accepted=b.completed===l.lessons&&b.deliveries===l.modules&&b.practiceScore>=70&&!b.criticalFailure;
     await c.query("UPDATE mc_enrollment_v1 SET completed=$4,deliveries=$5,practice_score=$6,critical_failure=$7,reviewed=$8,reviewer=$9,reviewed_at=now(),evidence=CASE WHEN $8 THEN evidence ELSE '' END WHERE mode=$1 AND student=$2 AND level=$3",[cfg.mode,b.student,level,b.completed,b.deliveries,b.practiceScore,b.criticalFailure,accepted,s.sub])
    });send(res,200,{ok:true},headers);return true;
   }
   if(route==="/api/metodo/exam/start"){
    privateBank??=validateExamBank(env.ACADEMY_OFFICIAL_EXAM_BANK_JSON);
    const exam=await tx(async c=>{const e=await getEnrollment(c,s.sub,level,true);required(practicePass(e,level)&&e.exam_score<70,"EXAM_NOT_AVAILABLE",409);
     await c.query("UPDATE mc_exam_v1 SET status='expired' WHERE mode=$1 AND student=$2 AND level=$3 AND status='open' AND expires_at<=now()",[cfg.mode,s.sub,level]);
     const open=(await c.query("SELECT * FROM mc_exam_v1 WHERE mode=$1 AND student=$2 AND level=$3 AND status='open'",[cfg.mode,s.sub,level])).rows[0];if(open)return open;
     const count=Number((await c.query("SELECT count(*) AS n FROM mc_exam_v1 WHERE mode=$1 AND student=$2 AND level=$3",[cfg.mode,s.sub,level])).rows[0].n);required(count<3,"EXAM_ATTEMPTS_EXHAUSTED",409);
     return (await c.query("INSERT INTO mc_exam_v1 (id,mode,student,level,questions,expires_at) VALUES ($1,$2,$3,$4,$5::jsonb,now()+interval '2 hours') RETURNING *",[uid(),cfg.mode,s.sub,level,JSON.stringify(selectExam(privateBank,level))])).rows[0]
    });send(res,200,{ok:true,id:exam.id,expiresAt:exam.expires_at,questions:publicExam(exam.questions)},headers);return true
   }
   if(route==="/api/metodo/exam/submit"){
    required(typeof b.id==="string"&&/^[0-9a-f-]{36}$/i.test(b.id),"EXAM_INVALID");
    const score=await tx(async c=>{const e=await getEnrollment(c,s.sub,level,true);required(practicePass(e,level),"EXAM_NOT_AVAILABLE",409);
     const exam=(await c.query("SELECT * FROM mc_exam_v1 WHERE id=$1 AND mode=$2 AND student=$3 AND level=$4 FOR UPDATE",[b.id,cfg.mode,s.sub,level])).rows[0];
     required(exam&&exam.status==="open"&&new Date(exam.expires_at).getTime()>Date.now(),"EXAM_NOT_AVAILABLE",409);
     const score=scoreExam(exam.questions,b.answers);await c.query("UPDATE mc_exam_v1 SET status='submitted',score=$2 WHERE id=$1",[exam.id,score]);await c.query("UPDATE mc_enrollment_v1 SET exam_score=GREATEST(exam_score,$4) WHERE mode=$1 AND student=$2 AND level=$3",[cfg.mode,s.sub,level,score]);return score
    });send(res,200,{ok:true,score,passed:score>=70},headers);return true
   }
   if(route==="/api/metodo/pix/create"){
    const provider=payBank();
    const order=await tx(async c=>{const e=await getEnrollment(c,s.sub,level,true);required(canCharge(e,level),"ACADEMIC_NOT_APPROVED",409);
     const current=await getOrder(c,s.sub,level,true);if(current)return current;
     return (await c.query("INSERT INTO mc_order_v1 (txid,mode,student,level,cents,pix_key) VALUES ($1,$2,$3,$4,$5,$6) RETURNING *",[crypto.randomBytes(16).toString("hex"),cfg.mode,s.sub,level,price(level).cents,cfg.pixKey])).rows[0]
    });
    if(order.status!=="pending"){send(res,200,{ok:true,order:cleanOrder(order)},headers);return true}
    // Reuse txid after errors. GET first; never create a new order for a timeout.
    const claimed=(await dbPool.query("UPDATE mc_order_v1 SET last_client_check_at=now() WHERE txid=$1 AND (last_client_check_at IS NULL OR last_client_check_at < now()-interval '60 seconds') RETURNING *",[order.txid])).rows[0];required(claimed,"RETRY_LATER",429);
    let reply;try{reply=await provider.query(order)}catch(e){if(e.code!=="BANK_NOT_FOUND")throw e;reply=await provider.create(order)}
    required(reply.txid===order.txid&&reply.chave===order.pix_key&&toCents(reply.valor?.original)===order.cents,"BANK_RESPONSE_MISMATCH",502);
    if(reply.status==="CONCLUIDA"){send(res,200,{ok:true,...await reconcile(order)},headers);return true}
    required(reply.status==="ATIVA"&&typeof reply.pixCopiaECola==="string"&&reply.pixCopiaECola.length>20&&reply.pixCopiaECola.length<2000,"PIX_CODE_UNAVAILABLE",409);
    send(res,200,{ok:true,order:cleanOrder(order),pixCopyPaste:reply.pixCopiaECola,testOnly:cfg.mode==="sandbox"},headers);return true
   }
   if(route==="/api/metodo/pix/refresh"){
    const o=await getOrder(dbPool,s.sub,level);required(o,"ORDER_NOT_FOUND",404);const claim=(await dbPool.query("UPDATE mc_order_v1 SET last_client_check_at=now() WHERE txid=$1 AND (last_client_check_at IS NULL OR last_client_check_at < now()-interval '60 seconds') RETURNING *",[o.txid])).rows[0];required(claim,"RETRY_LATER",429);send(res,200,{ok:true,...await reconcile(claim)},headers);return true
   }
   throw err("NOT_FOUND",404)
  }catch(e){
   const status=Number.isInteger(e.status)&&e.status>=400&&e.status<=599?e.status:503;
   send(res,status,{ok:false,error:status===503?"METHOD_UNAVAILABLE":(typeof e.code==="string"&&/^[A-Z_]+$/.test(e.code)?e.code:"METHOD_ERROR")},headers);return true;
  }
 };
}
