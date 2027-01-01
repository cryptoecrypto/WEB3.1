import https from "node:https";
import crypto from "node:crypto";
import { err,required,decimal,certificatePdf } from "./metodo-core.js";

const fetchJson=async(url,options={})=>{
 const r=await fetch(url,{...options,signal:AbortSignal.timeout(10000),redirect:"error"});
 if(!r.ok)throw err("PROVIDER_HTTP_ERROR",502);
 return r.json();
};
export function makeGoogleVerifier(clientId){
 let keys=new Map(),expires=0,lastRefresh=0;
 return async token=>{
  required(typeof token==="string"&&token.length<=10000&&token.split(".").length===3,"UNAUTHORIZED",401);
  const [head,body,sig]=token.split(".");let h,p;
  try{h=JSON.parse(Buffer.from(head,"base64url"));p=JSON.parse(Buffer.from(body,"base64url"))}catch{throw err("UNAUTHORIZED",401)}
  const now=Math.floor(Date.now()/1000);
  required(h&&p&&typeof h==="object"&&typeof p==="object"&&h.alg==="RS256"&&typeof h.kid==="string"&&h.kid.length<=128&&["accounts.google.com","https://accounts.google.com"].includes(p.iss)&&p.aud===clientId&&(!p.azp||p.azp===clientId)&&Number.isInteger(p.exp)&&p.exp>now&&Number.isInteger(p.iat)&&p.iat<=now+60&&p.iat>now-3700&&p.email_verified===true&&typeof p.sub==="string"&&/^[0-9]{8,40}$/.test(p.sub)&&typeof p.email==="string"&&p.email.length<=254&&/^[^\s@<>\r\n]+@gmail\.com$/i.test(p.email),"UNAUTHORIZED",401);
  // Gmail-only pilot: Google is authoritative for the mailbox. No domain impersonation.
  if(Date.now()>expires||(!keys.has(h.kid)&&Date.now()-lastRefresh>60000)){
   lastRefresh=Date.now();const j=await fetchJson("https://www.googleapis.com/oauth2/v3/certs");
   keys=new Map(j.keys.filter(x=>x.kty==="RSA"&&(!x.alg||x.alg==="RS256")).map(x=>[x.kid,crypto.createPublicKey({key:x,format:"jwk"})]));expires=Date.now()+300000;
  }
  required(keys.has(h.kid)&&crypto.verify("RSA-SHA256",Buffer.from(head+"."+body),keys.get(h.kid),Buffer.from(sig,"base64url")),"UNAUTHORIZED",401);
  return {sub:p.sub,email:p.email.toLowerCase(),name:String(p.name||p.email.split("@")[0]).replace(/[\x00-\x1f\x7f]/g,"").trim().slice(0,90)};
 };
}
function httpsJson(url,{method="GET",headers={},data,cert,key}={}){
 return new Promise((resolve,reject)=>{
  const req=https.request(url,{method,headers,cert,key,rejectUnauthorized:true,timeout:12000},res=>{
   let bytes=0;const chunks=[];res.on("data",c=>{bytes+=c.length;if(bytes>1024*1024){res.destroy();reject(err("BANK_RESPONSE_TOO_LARGE",502));return}chunks.push(c)});
   res.on("error",()=>reject(err("BANK_NETWORK_ERROR",502)));res.on("end",()=>{
    if(res.statusCode<200||res.statusCode>=300){reject(err(res.statusCode===404?"BANK_NOT_FOUND":"BANK_HTTP_ERROR",res.statusCode===404?404:502));return}
    try{resolve(JSON.parse(Buffer.concat(chunks).toString("utf8")))}catch{reject(err("BANK_RESPONSE_INVALID",502))}
   });
  });req.on("timeout",()=>req.destroy());req.on("error",()=>reject(err("BANK_NETWORK_ERROR",502)));if(data)req.write(data);req.end();
 });
}
export function makeSantander({env=process.env,mode,request=httpsJson}){
 // Pinned Santander domains; no caller-supplied destination, no production fallback.
 required(["sandbox","production"].includes(mode),"PIX_DISABLED",503);
 const base=mode==="sandbox"?"https://trust-pix-h.santander.com.br":"https://trust-pix.santander.com.br";
 const cert=env.SANTANDER_PIX_CERT_PEM?.replace(/\\n/g,"\n"),key=env.SANTANDER_PIX_KEY_PEM?.replace(/\\n/g,"\n");
 required(cert&&key&&env.SANTANDER_PIX_CLIENT_ID&&env.SANTANDER_PIX_CLIENT_SECRET,"PIX_CONFIG_MISSING",503);
 let cached=null,until=0;
 async function getToken(){
  if(cached&&Date.now()<until)return cached;
  const basic=Buffer.from(env.SANTANDER_PIX_CLIENT_ID+":"+env.SANTANDER_PIX_CLIENT_SECRET).toString("base64");
  const body="grant_type=client_credentials";
  const result=await request(base+"/oauth/token?grant_type=client_credentials",{method:"POST",cert,key,headers:{authorization:"Basic "+basic,"content-type":"application/x-www-form-urlencoded","content-length":Buffer.byteLength(body)},data:body});
  required(typeof result.access_token==="string"&&result.access_token.length>10,"BANK_TOKEN_INVALID",502);
  cached=result.access_token;until=Date.now()+Math.max(0,(Number(result.expires_in)||60)-30)*1000;return cached;
 }
 async function call(method,txid,body){
  required(/^[a-zA-Z0-9]{26,35}$/.test(txid),"TXID_INVALID");
  const token=await getToken();const data=body?JSON.stringify(body):undefined;
  return request(base+"/api/v/cob/"+txid,{method,cert,key,headers:{authorization:"Bearer "+token,accept:"application/json",...(data?{"content-type":"application/json","content-length":Buffer.byteLength(data)}:{})},data});
 }
 return {
  create:order=>call("PUT",order.txid,{calendario:{expiracao:1800},valor:{original:decimal(order.cents),modalidadeAlteracao:0},chave:order.pix_key,solicitacaoPagador:"CRYPY ACADEMY - METODO COLMEIA"}),
  query:order=>call("GET",order.txid)
 };
}
export function makeGmailSender(env){
 return async cert=>{
  required(env.ACADEMY_MAIL_FROM==="cryptoecryptosubc@gmail.com"&&/^[^\s@<>\r\n]+@gmail\.com$/i.test(cert.email),"MAIL_CONFIG_INVALID",503);
  const base=new URL(env.ACADEMY_PUBLIC_API_URL);required(base.protocol==="https:"&&base.username===""&&base.password==="","MAIL_CONFIG_INVALID",503);
  const verification=new URL("/api/metodo/verify/"+cert.id,base).toString();
  const pdf=certificatePdf(cert,verification);
  const body=new URLSearchParams({client_id:env.ACADEMY_MAIL_CLIENT_ID,client_secret:env.ACADEMY_MAIL_CLIENT_SECRET,refresh_token:env.ACADEMY_MAIL_REFRESH_TOKEN,grant_type:"refresh_token"});
  const token=await fetchJson("https://oauth2.googleapis.com/token",{method:"POST",headers:{"content-type":"application/x-www-form-urlencoded"},body});
  required(typeof token.access_token==="string","MAIL_TOKEN_INVALID",502);
  const boundary="mc_"+crypto.randomBytes(18).toString("hex");
  const mime=["From: "+env.ACADEMY_MAIL_FROM,"To: "+cert.email,"Subject: Certificado Metodo Colmeia","Message-ID: <"+cert.id+"@cryptoecrypto.com.br>","MIME-Version: 1.0","Content-Type: multipart/mixed; boundary=\""+boundary+"\"","","--"+boundary,"Content-Type: text/plain; charset=utf-8","Content-Transfer-Encoding: base64","",Buffer.from("Seu certificado de curso livre Metodo Colmeia esta anexado. Verifique em "+verification).toString("base64"),"--"+boundary,"Content-Type: application/pdf; name=\"certificado.pdf\"","Content-Disposition: attachment; filename=\"certificado.pdf\"","Content-Transfer-Encoding: base64","",pdf.toString("base64").match(/.{1,76}/g).join("\r\n"),"--"+boundary+"--",""].join("\r\n");
  const sent=await fetchJson("https://gmail.googleapis.com/gmail/v1/users/me/messages/send",{method:"POST",headers:{authorization:"Bearer "+token.access_token,"content-type":"application/json"},body:JSON.stringify({raw:Buffer.from(mime).toString("base64url")})});
  required(typeof sent.id==="string","MAIL_RESPONSE_INVALID",502);return sent.id;
 }
}
