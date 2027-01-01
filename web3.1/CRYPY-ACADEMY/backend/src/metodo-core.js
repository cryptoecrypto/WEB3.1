import crypto from "node:crypto";

export const LEVELS=Object.freeze({
 iniciante:{name:"INICIANTE", cents:3999,hours:18,lessons:9,modules:3},
 intermediario:{name:"INTERMEDIÁRIO",cents:4999,hours:24,lessons:12,modules:4},
 avancado:{name:"AVANÇADO",cents:12999,hours:18,lessons:9,modules:3},
 senior:{name:"CRYPTOËCRYPTO SENIOR",cents:49999,hours:18,lessons:9,modules:3}
});
export const PIX_KEY="70988238000152";
export function err(code,status=400){return Object.assign(new Error(code),{code,status});}
export const required=(condition,code,status)=>{if(!condition)throw err(code,status);};
export const enabled=x=>x==="true";
export function config(env=process.env){
 const mode=env.ACADEMY_METHOD_MODE||"off";
 const common=enabled(env.ACADEMY_METHOD_ENABLED)&&["sandbox","production"].includes(mode)&&Boolean(env.ACADEMY_GOOGLE_CLIENT_ID)&&Boolean(env.ACADEMY_OFFICIAL_EXAM_BANK_JSON)&&/^[0-9]{8,40}$/.test(env.ACADEMY_METHOD_ADMIN_SUB||"");
 const bankReady=Boolean(env.SANTANDER_PIX_CLIENT_ID&&env.SANTANDER_PIX_CLIENT_SECRET&&env.SANTANDER_PIX_CERT_PEM&&env.SANTANDER_PIX_KEY_PEM&&/^[A-Za-z0-9_-]{32,128}$/.test(env.ACADEMY_PIX_WEBHOOK_SECRET||""));
 const publicApi=env.ACADEMY_PUBLIC_API_URL==="https://crypy-academy-api-production.up.railway.app";
 const productionReady=publicApi&&enabled(env.ACADEMY_METHOD_HOMOLOGATED)&&enabled(env.ACADEMY_PIX_SANDBOX_HOMOLOGATED)&&enabled(env.ACADEMY_CERT_MAIL_HOMOLOGATED)&&enabled(env.ACADEMY_CERT_MAIL_ENABLED)&&Boolean(env.ACADEMY_MAIL_CLIENT_ID&&env.ACADEMY_MAIL_CLIENT_SECRET&&env.ACADEMY_MAIL_REFRESH_TOKEN)&&env.ACADEMY_MAIL_FROM==="cryptoecryptosubc@gmail.com"&&enabled(env.ACADEMY_PIX_BANK_CONFIRMED)&&enabled(env.ACADEMY_PIX_FEES_APPROVED)&&enabled(env.ACADEMY_PIX_PRODUCTION_AUTHORIZED)&&env.ACADEMY_PIX_KEY?.replace(/\D/g,"")===PIX_KEY;
 const pixReady=common&&bankReady&&((mode==="sandbox"&&env.SANTANDER_PIX_SANDBOX_KEY)|| (mode==="production"&&productionReady));
 const mailReady=mode==="production"&&pixReady&&enabled(env.ACADEMY_CERT_MAIL_ENABLED)&&Boolean(env.ACADEMY_MAIL_CLIENT_ID&&env.ACADEMY_MAIL_CLIENT_SECRET&&env.ACADEMY_MAIL_REFRESH_TOKEN)&&env.ACADEMY_MAIL_FROM==="cryptoecryptosubc@gmail.com"&&Boolean(env.ACADEMY_PUBLIC_API_URL);
 return {mode:common?mode:"off",academicEnabled:common,pixEnabled:Boolean(pixReady),mailEnabled:Boolean(mailReady),googleClientId:common?env.ACADEMY_GOOGLE_CLIENT_ID:undefined,pixKey:mode==="sandbox"?env.SANTANDER_PIX_SANDBOX_KEY:PIX_KEY};
}
export function price(level){required(Object.hasOwn(LEVELS,level),"LEVEL_INVALID");return LEVELS[level]}
export function decimal(cents){required(Number.isSafeInteger(cents)&&cents>=0,"AMOUNT_INVALID");return (cents/100).toFixed(2)}
export function toCents(v){if(typeof v!=="string"||!/^\d{1,10}\.\d{2}$/.test(v))return null;const [a,b]=v.split(".");return Number(a)*100+Number(b)}
export function validateExamBank(raw){
 let bank;try{bank=JSON.parse(raw)}catch{throw err("EXAM_BANK_INVALID",503)}
 for(const level of Object.keys(LEVELS)){
  const list=bank?.[level];required(Array.isArray(list)&&list.length>=20&&list.length<=200,"EXAM_BANK_INVALID",503);
  const ids=new Set();for(const q of list){required(typeof q.id==="string"&&/^[A-Za-z0-9_-]{1,60}$/.test(q.id)&&!ids.has(q.id)&&typeof q.question==="string"&&q.question.length>=8&&q.question.length<=500&&Array.isArray(q.options)&&q.options.length===4&&q.options.every(x=>typeof x==="string"&&x.length>0&&x.length<=500)&&new Set(q.options).size===4&&Number.isInteger(q.correct)&&q.correct>=0&&q.correct<4,"EXAM_BANK_INVALID",503);ids.add(q.id)}
 }
 return bank;
}
export function selectExam(bank,level){
 const list=bank[level].slice();for(let i=list.length-1;i>0;i--){const j=crypto.randomInt(i+1);[list[i],list[j]]=[list[j],list[i]]}
 return list.slice(0,20).map(q=>{const indexes=[0,1,2,3];for(let i=3;i>0;i--){const j=crypto.randomInt(i+1);[indexes[i],indexes[j]]=[indexes[j],indexes[i]]}return {id:q.id,question:q.question,options:indexes.map(i=>q.options[i]),correct:indexes.indexOf(q.correct)}})
}
export const publicExam=items=>items.map(({id,question,options})=>({id,question,options}));
export function scoreExam(items,answers){
 required(Array.isArray(items)&&items.length===20&&answers&&typeof answers==="object"&&!Array.isArray(answers)&&Object.keys(answers).length===20,"ANSWERS_INVALID");
 let points=0;for(const q of items){required(Object.hasOwn(answers,q.id)&&Number.isInteger(answers[q.id])&&answers[q.id]>=0&&answers[q.id]<4,"ANSWERS_INVALID");if(answers[q.id]===q.correct)points++}return points*5
}
export function practicePass(e,level){const l=price(level);return Number(e.completed)===l.lessons&&Number(e.deliveries)===l.modules&&Number(e.practice_score)>=70&&e.critical_failure===false&&e.reviewed===true}
export function canCharge(e,level){return practicePass(e,level)&&Number(e.exam_score)>=70}
export function confirmedPix(order,response){
 // A completed QR code alone is NOT proof of settlement (it can be expired).
 if(!response||response.txid!==order.txid||response.chave!==order.pix_key||response.status!=="CONCLUIDA"||toCents(response.valor?.original)!==order.cents)return null;
 if(!Array.isArray(response.pix)||response.pix.length!==1)return null;const p=response.pix[0];
 if(p.txid!==order.txid||toCents(p.valor)!==order.cents||typeof p.endToEndId!=="string"||!/^E[A-Za-z0-9]{20,60}$/.test(p.endToEndId)||typeof p.horario!=="string"||!Number.isFinite(Date.parse(p.horario))||!Array.isArray(p.devolucoes??[])||(p.devolucoes??[]).length>0)return null;
 return {endToEndId:p.endToEndId,settledAt:p.horario};
}
export const escapeHtml=x=>String(x).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
export function certificatePdf(cert,verifyUrl){
 // Minimal valid PDF, built-in font; WinAnsi for Portuguese, no paid dependency.
 const clean=s=>String(s).normalize("NFC").replace(/[^\x20-\x7e\xa0-\xff]/g,"?").replace(/([\\()])/g,"\\$1");
 const lines=["CRYPTOËCRYPTO / CRYPY ACADEMY","CERTIFICADO DE CURSO LIVRE","MÉTODO COLMEIA - "+price(cert.level).name,"Aluno: "+cert.name.slice(0,90),"Carga horária: "+price(cert.level).hours+" horas","Emitido em: "+new Date(cert.issued_at).toISOString().slice(0,10),"ID: "+cert.id,"Verificação: "+verifyUrl,"Certificado de curso livre, sem reconhecimento MEC","ou habilitação profissional regulada."];
 const stream="0.9 0.75 0.23 RG 2 w 36 36 770 523 re S\n"+lines.map((s,i)=>"BT /F1 "+(i===1?25:i===0?18:12)+" Tf 60 "+(500-i*43)+" Td ("+clean(s)+") Tj ET").join("\n");
 const objects=["<< /Type /Catalog /Pages 2 0 R >>","<< /Type /Pages /Kids [3 0 R] /Count 1 >>","<< /Type /Page /Parent 2 0 R /MediaBox [0 0 842 595] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>","<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>","<< /Length "+Buffer.byteLength(stream,"latin1")+" >>\nstream\n"+stream+"\nendstream"];
 let output="%PDF-1.4\n",offsets=[0];for(const [i,obj] of objects.entries()){offsets.push(Buffer.byteLength(output,"latin1"));output+=(i+1)+" 0 obj\n"+obj+"\nendobj\n"}const xref=Buffer.byteLength(output,"latin1");output+="xref\n0 6\n0000000000 65535 f \n"+offsets.slice(1).map(x=>String(x).padStart(10,"0")+" 00000 n \n").join("")+"trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n"+xref+"\n%%EOF\n";return Buffer.from(output,"latin1")
}
