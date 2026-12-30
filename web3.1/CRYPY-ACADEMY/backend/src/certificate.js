import {bankReady} from './santander.js';
import { createHash, randomUUID } from 'node:crypto';
import { readFileSync } from 'node:fs';
const catalog=JSON.parse(readFileSync(new URL('./catalog.json',import.meta.url)));
const fields=['ACADEMY_MAIL_CLIENT_ID','ACADEMY_MAIL_CLIENT_SECRET','ACADEMY_MAIL_REFRESH_TOKEN','ACADEMY_MAIL_FROM'];
export const ready=(env,db)=>!!db && env.ACADEMY_CERTIFICATES==='enabled' && fields.every(k=>env[k]?.trim());
const clean=s=>String(s).normalize('NFC').replace(/[–—]/g,'-').replace(/[^ -~À-ÿ]/g,' ').replace(/\s+/g,' ').trim();
const pdfText=s=>Buffer.from(clean(s),'latin1').toString('hex');
export function pdf(name,title,id,date,level){
  const line=(y,size,str,bold=false)=>'BT /'+(bold?'B':'R')+' '+size+' Tf 65 '+y+' Td <'+pdfText(str)+'> Tj ET';
  const lines=title.match(/.{1,59}(?:\s|$)/g);
  const art=[
    '0.025 0.095 0.08 rg 0 0 842 595 re f',
    '0.85 0.72 0.32 RG 2 w 28 28 786 539 re S',
    '0.95 0.83 0.43 rg',line(505,18,'CRYPY    /    ACADEMY',true),
    '1 1 1 rg',line(432,34,'Certificado de participação',true),
    line(389,15,'A CRYPY ACADEMY certifica que'),
    line(344,22,clean(name).slice(0,40),true),
    line(305,15,'participou e concluiu a trilha do curso livre'),
    ...lines.map((v,i)=>line(264-28*i,18,v,true)),
    '0.67 0.91 0.78 rg',line(193,14,level,true),line(167,13,'Cinco módulos concluídos e aproveitamento mínimo de 80% na prova final.'),
    line(143,12,'Nível curricular interno. Sem carga horária aferida. Não confere grau acadêmico.'),
    line(82,12,'Emissão: '+date+'    /    Registro: '+id)
  ].join('\n');
  const objects=['<< /Type /Catalog /Pages 2 0 R >>','<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
    '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 842 595] /Resources << /Font << /R 4 0 R /B 5 0 R >> >> /Contents 6 0 R >>',
    ...['Helvetica','Helvetica-Bold'].map(f=>'<< /Type /Font /Subtype /Type1 /BaseFont /'+f+' /Encoding /WinAnsiEncoding >>'),
    '<< /Length '+art.length+' >>\nstream\n'+art+'\nendstream'];
  let out='%PDF-1.4\n',offsets='0000000000 65535 f \n';
  objects.forEach((obj,i)=>{offsets+=String(out.length).padStart(10,'0')+' 00000 n \n';out+=(i+1)+' 0 obj\n'+obj+'\nendobj\n'});
  return Buffer.from(out+'xref\n0 7\n'+offsets+'trailer\n<< /Size 7 /Root 1 0 R >>\nstartxref\n'+out.length+'\n%%EOF\n','ascii');
}
const address=s=>typeof s==='string'&&/^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$/i.test(s);
export function message(from,to,file,registration){
  if(!address(from)||!address(to))throw Error('ADDRESS');
  if(registration!==undefined&&!/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(registration))throw Error('REGISTRATION');
  const reference=registration?['Message-ID: <academy-'+registration.toLowerCase()+'@cryptoecrypto.com.br>']:[];
  const boundary='academy-'+randomUUID();
  return Buffer.from(['From: CRYPY ACADEMY <'+from+'>','To: '+to,'Subject: CRYPY ACADEMY | Certificado de participacao',...reference,'MIME-Version: 1.0',
    'Content-Type: multipart/mixed; boundary="'+boundary+'"','','--'+boundary,'Content-Type: text/plain; charset=UTF-8','Content-Transfer-Encoding: base64','',
    Buffer.from('Parabéns pela conclusão da trilha! Seu certificado em PDF está em anexo.').toString('base64').match(/.{1,76}/g).join('\r\n'),
    '--'+boundary,'Content-Type: application/pdf','Content-Disposition: attachment; filename="CRYPY-ACADEMY.pdf"','Content-Transfer-Encoding: base64','',
    file.toString('base64').match(/.{1,76}/g).join('\r\n'),'--'+boundary+'--',''].join('\r\n')).toString('base64url');
}
// Release only after a structured, definite Gmail rejection. Quotas (including
// 403 rate-limit and 429), unexpected responses and transport errors remain
// ambiguous to our application; they must not cause an automatic resend.
class GmailSendRejected extends Error {}
function rejectedWithoutSend(status,error){
  if(error?.code!==status||!Array.isArray(error.errors)||!error.errors.length)return false;
  const allowed={400:['badRequest','invalidArgument'],401:['authError','required'],403:['insufficientPermissions','domainPolicy']};
  return error.errors.every(e=>allowed[status]?.includes(e?.reason));
}
export async function gmail(env,request=fetch){
  const post=async(url,opts)=>{
    const r=await request(url,{...opts,redirect:'error',signal:AbortSignal.timeout(8000)});
    if(!r.ok)throw Error('PROVIDER');
    return r.json();
  };
  const token=await post('https://oauth2.googleapis.com/token',{method:'POST',body:new URLSearchParams({
    grant_type:'refresh_token',refresh_token:env.ACADEMY_MAIL_REFRESH_TOKEN,client_id:env.ACADEMY_MAIL_CLIENT_ID,client_secret:env.ACADEMY_MAIL_CLIENT_SECRET
  })});
  if(!token.access_token)throw Error('OAUTH');
  const headers={Authorization:'Bearer '+token.access_token};
  const profile=await post('https://openidconnect.googleapis.com/v1/userinfo',{headers});
  if(profile.email_verified!==true||!address(profile.email)||profile.email.toLowerCase()!==env.ACADEMY_MAIL_FROM.toLowerCase())throw Error('WRONG_SENDER');
  return async raw=>{
    const r=await request('https://gmail.googleapis.com/gmail/v1/users/me/messages/send',{
      method:'POST',headers:{...headers,'Content-Type':'application/json'},body:JSON.stringify({raw}),
      redirect:'error',signal:AbortSignal.timeout(8000)});
    if(!r.ok){
      if([400,401,403].includes(r.status)){
        const data=await r.json().catch(()=>null);
        if(rejectedWithoutSend(r.status,data?.error))throw new GmailSendRejected('GMAIL_REJECTED');
      }
      throw Error('PROVIDER');
    }
    return r.json();
  };
}
import {pix,qrCode} from './pix.js';
export const fees=Object.freeze({iniciante:0,intermediario:0,avancado:4900,senior:9900});
const titles={iniciante:'Básico',intermediario:'Médio',avancado:'Avançado',senior:'Sênior (nível interno)'};
const ref=id=>id.replaceAll('-','').slice(0,25);
const one=async(db,q,v)=>(await db.query(q,v)).rows[0];
const select='SELECT * FROM academy_participation WHERE student=$1 AND course=$2 AND level=$3';
function summary(row){
  const {id,state,completed,score,level}=row;
  return {state,completed,score,id,cents:fees[level]};
}
async function deliver(db,row,env,mailer){
  if(row.state!=='paid'||row.completed!==31||!(row.score>=4)||row.cents!==fees[row.level]||
      (row.cents>0&&!row.bank_receipt)||!ready(env,db))return [409,{state:'blocked'}];
  const send=await mailer(env);
  const date=new Date().toLocaleDateString('pt-BR',{timeZone:'America/Sao_Paulo'});
  const raw=message(env.ACADEMY_MAIL_FROM,row.email,pdf(row.display_name,catalog[row.course].title,row.id,date,titles[row.level]),row.id);
  const claim=await one(db,"UPDATE academy_participation SET state='pending' WHERE id=$1 AND state='paid' RETURNING *",[row.id]);
  if(!claim)return [202,{...summary(row),state:'pending'}];
  let receipt;
  try{
    receipt=await send(raw);
    if(!receipt?.id)return [202,summary(claim)];
  }catch(error){
    if(error instanceof GmailSendRejected){
      try{
        const released=await one(db,"UPDATE academy_participation SET state='paid' WHERE id=$1 AND state='pending' AND gmail_id IS NULL RETURNING *",[row.id]);
        return [202,summary(released||claim)];
      }catch{/* Failure to durably release keeps the claim on hold. */}
    }
    return [202,summary(claim)];
  }
  // After acceptance, a failed write is NEVER classified as a rejected send.
  try{
    const saved=await one(db,"UPDATE academy_participation SET state='sent',gmail_id=$2,email=NULL,display_name=NULL,sent_at=now() WHERE id=$1 AND state='pending' RETURNING *",[row.id,receipt.id]);
    return saved?[200,summary(saved)]:[202,summary(claim)];
  }catch{return [202,summary(claim)]}
}
export async function handle({db,env,body,mailer=gmail,qr=qrCode}){
  const {student,course,level,action}=body||{};
  if(!student?.id||!address(student.email))return [401,{state:'login'}];
  if(typeof course!=='string'||!Object.hasOwn(catalog,course)||!catalog[course].levels.includes(level))return [400,{}];
  const key=[createHash('sha256').update('academy/member/'+student.id).digest('hex'),course,level];
  const entry=catalog[course],cents=fees[level];
  const get=()=>one(db,select,key);
  let row=await get();
  if(action==='status')return [200,summary(row||{state:'study',completed:0,level})];
  if(action==='module'){
    if(!Number.isInteger(body.module)||body.module<0||body.module>4||entry.keys[body.module]!==body.choice)return [422,{state:'review'}];
    row=await one(db,`INSERT INTO academy_participation (student,course,level,completed) VALUES ($1,$2,$3,$4)
      ON CONFLICT (student,course,level) DO UPDATE SET completed=academy_participation.completed | excluded.completed RETURNING *`,[...key,1<<body.module]);
    return [200,summary(row)];
  }
  if(row?.completed!==31)return [409,{state:'incomplete'}];
  if(action==='exam'){
    if(!Array.isArray(body.answers)||body.answers.length!==5)return [400,{}];
    const score=entry.keys.filter((v,i)=>v===body.answers[i]).length;
    if(score<4)return [422,{state:'review',score}];
    row=await one(db,"UPDATE academy_participation SET state='passed',score=$4 WHERE student=$1 AND course=$2 AND level=$3 AND completed=31 AND state='study' RETURNING *",[...key,score])||await get();
    return [200,summary(row)];
  }
  if(action!=='request'||body.consent!==true||!(row.score>=4)||row.state==='study')return [409,{state:'incomplete'}];
  if(!ready(env,db))return [503,{state:'disabled'}];
  // Venda precisa de autorização independente. Pausar novas cobranças não
  // impede conciliar as já criadas, nem bloqueia certificados gratuitos.
  if(cents && row.state==='passed' && env.ACADEMY_PAID_CERTIFICATE_SALES!=='enabled')
    return [503,{state:'disabled'}];
  if(cents && ['passed','pix'].includes(row.state) && !bankReady(env))return [503,{state:'disabled'}];
  if(row.state==='passed'){
    const id=randomUUID();
    const dest=cents?pix(env,cents,ref(id)).destination:null;
    row=await one(db,`UPDATE academy_participation SET id=$4, cents=$5, state=$6, destination=$7,
      email=$8, display_name=$9, pix_txid=$10, requested_at=now() WHERE student=$1 AND course=$2 AND level=$3
      AND completed=31 AND score>=4 AND state='passed' RETURNING *`,
      [...key,id,cents,cents?'pix':'paid',dest,student.email,clean(student.name||'Participante'),cents?ref(id):null])||await get();
  }
  if(row.email&&row.email!==student.email)return [409,{state:'account_changed'}];
  if(row.state==='pix'){
    const code=pix(env,cents,ref(row.id));
    if(code.destination!==row.destination)return [409,{state:'blocked'}];
    return [200,{...summary(row),receiver:code.receiver,pix:code.pix,qr:await qr(code.pix)}];
  }
  if(row.state==='paid'&&row.email===student.email)return deliver(db,row,env,mailer);
  return [200,summary(row)];
}
// Chamado pelo processador interno após a consulta autenticada ao banco.
export async function reconcile({db,env,id,txid,cents,bankId,mailer=gmail}){
  if(!ready(env,db)||!/^E[A-Za-z0-9]{31}$/.test(bankId||'')||!id||txid!==ref(id)||![4900,9900].includes(cents))return [400,{}];
  if(!bankReady(env))return [503,{}];
  const destination=pix(env,cents,txid).destination;
  const receipt=createHash('sha256').update(bankId).digest('hex');
  const row=await one(db,`UPDATE academy_participation SET state='paid',bank_receipt=$3,paid_at=now()
    WHERE id=$1 AND cents=$2 AND destination=$4 AND state='pix' AND score>=4 AND completed=31 RETURNING *`,[id,cents,receipt,destination]);
  const paid=row||await one(db,"SELECT * FROM academy_participation WHERE id=$1 AND state='paid' AND bank_receipt=$2 AND cents=$3 AND destination=$4",[id,receipt,cents,destination]);
  return paid?deliver(db,paid,env,mailer):[409,{state:'blocked'}];
}
