import { createHash, randomUUID } from 'node:crypto';
import { readFileSync } from 'node:fs';
const catalog=JSON.parse(readFileSync(new URL('./catalog.json',import.meta.url)));
const fields=['ACADEMY_GOOGLE_CLIENT_ID','ACADEMY_MAIL_CLIENT_ID','ACADEMY_MAIL_CLIENT_SECRET','ACADEMY_MAIL_REFRESH_TOKEN','ACADEMY_MAIL_FROM'];
export const ready=(env,db)=>!!db && env.ACADEMY_CERTIFICATES==='enabled' && fields.every(k=>env[k]?.trim());
const clean=s=>String(s).normalize('NFC').replace(/[–—]/g,'-').replace(/[^ -~À-ÿ]/g,' ').replace(/\s+/g,' ').trim();
const pdfText=s=>Buffer.from(clean(s),'latin1').toString('hex');
export function pdf(name,title,id,date){
  const line=(y,size,str,bold=false)=>'BT /'+(bold?'B':'R')+' '+size+' Tf 65 '+y+' Td <'+pdfText(str)+'> Tj ET';
  const lines=title.match(/.{1,59}(?:\s|$)/g);
  const art=[
    '0.025 0.095 0.08 rg 0 0 842 595 re f',
    '0.85 0.72 0.32 RG 2 w 28 28 786 539 re S',
    '0.95 0.83 0.43 rg',line(505,18,'CRYPY    /    ACADEMY',true),
    '1 1 1 rg',line(432,34,'Certificado de conclusão',true),
    line(389,15,'A CRYPY ACADEMY certifica que'),
    line(344,22,clean(name).slice(0,40),true),
    line(305,15,'concluiu a trilha autônoma do curso livre'),
    ...lines.map((v,i)=>line(264-28*i,18,v,true)),
    '0.67 0.91 0.78 rg',line(167,13,'Cinco módulos autodeclarados e aproveitamento mínimo de 80% na avaliação objetiva.'),
    line(143,12,'Sem carga horária aferida ou revisão do laboratório. Este certificado não confere grau acadêmico.'),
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
export function message(from,to,file){
  if(!address(from)||!address(to))throw Error('ADDRESS');
  const boundary='academy-'+randomUUID();
  return Buffer.from(['From: CRYPY ACADEMY <'+from+'>','To: '+to,'Subject: CRYPY ACADEMY | Certificado de curso livre','MIME-Version: 1.0',
    'Content-Type: multipart/mixed; boundary="'+boundary+'"','','--'+boundary,'Content-Type: text/plain; charset=UTF-8','Content-Transfer-Encoding: base64','',
    Buffer.from('Parabéns pela conclusão da trilha! Seu certificado em PDF está em anexo.').toString('base64').match(/.{1,76}/g).join('\r\n'),
    '--'+boundary,'Content-Type: application/pdf','Content-Disposition: attachment; filename="CRYPY-ACADEMY.pdf"','Content-Transfer-Encoding: base64','',
    file.toString('base64').match(/.{1,76}/g).join('\r\n'),'--'+boundary+'--',''].join('\r\n')).toString('base64url');
}
async function identity(token,audience){
  const {OAuth2Client}=await import('google-auth-library');
  const ticket=await new OAuth2Client(audience).verifyIdToken({idToken:token,audience});
  return ticket.getPayload();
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
  return async raw=>post('https://gmail.googleapis.com/gmail/v1/users/me/messages/send',{method:'POST',headers:{...headers,'Content-Type':'application/json'},body:JSON.stringify({raw})});
}
export async function finish({db,env,token,body,verify=identity,mailer=gmail}){
  if(!ready(env,db))return [503,{state:'disabled'}];
  if(!token||token.length>8192)return [401,{}];
  const course=body?.course;
  if(typeof course!=='string'||!Object.hasOwn(catalog,course)||body.consent!==true||
     !Array.isArray(body.modules)||body.modules.length!==5||!body.modules.every(v=>v===true)||
     !Array.isArray(body.answers)||body.answers.length!==5)return [400,{}];
  const entry=catalog[course];
  if(entry.keys.filter((v,i)=>body.answers[i]===v).length<4)return [422,{state:'review'}];
  let user;
  try{user=await verify(token,env.ACADEMY_GOOGLE_CLIENT_ID)}catch{return [401,{}]}
  if(!user?.sub||!address(user.email)||user.email_verified!==true||
    (!user.email.toLowerCase().endsWith('@gmail.com')&&!user.hd))return [401,{}];
  const student=createHash('sha256').update('academy/google/'+user.sub).digest('hex');
  const previous=async()=>{
    const {rows}=await db.query('SELECT id,state FROM academy_awards WHERE student=$1 AND course=$2',[student,course]);
    return rows.length?[rows[0].state==='sent'?200:202,{id:rows[0].id,state:rows[0].state}]:null;
  };
  const prior=await previous();
  if(prior)return prior;
  const id=randomUUID(),date=new Date().toLocaleDateString('pt-BR',{timeZone:'America/Sao_Paulo'});
  const file=pdf(clean(user.name||'')||'Participante',entry.title,id,date);
  const raw=message(env.ACADEMY_MAIL_FROM,user.email,file);
  const send=await mailer(env);
  const claim=await db.query("INSERT INTO academy_awards (id,student,course,state) VALUES ($1,$2,$3,'pending') ON CONFLICT (student,course) DO NOTHING RETURNING id",[id,student,course]);
  if(!claim.rowCount)return await previous()||[409,{}];
  try{
    const receipt=await send(raw);
    if(!receipt?.id)throw Error('NO_RECEIPT');
    const result=await db.query("UPDATE academy_awards SET state='sent',gmail_id=$2 WHERE id=$1",[id,receipt.id]);
    if(result.rowCount!==1)throw Error('NO_RECORD');
    return [200,{state:'sent',id}];
  }catch{return [202,{state:'pending',id}]}
}