import https from 'node:https';
import {createHash} from 'node:crypto';
import { PIX_KEY } from './metodo-core.js';
export function bankReady(e){
  return e.SANTANDER_PIX_ACTIVE==='enabled' && e.ACADEMY_PIX_KEY===PIX_KEY &&
    e.ACADEMY_PIX_BANK_CONFIRMED==='true' && e.ACADEMY_PIX_FEES_APPROVED==='true' &&
    e.ACADEMY_PIX_PRODUCTION_AUTHORIZED==='true' && e.ACADEMY_PIX_SANDBOX_HOMOLOGATED==='true' &&
    e.ACADEMY_LEGACY_PIX_HOMOLOGATED==='true' && e.SANTANDER_WEBHOOK_TOKEN?.length>=32 &&
    e.SANTANDER_WEBHOOK_TOKEN!==e.ACADEMY_BRIDGE_TOKEN &&
    ['SANTANDER_CLIENT_ID','SANTANDER_CLIENT_SECRET','SANTANDER_CERT_PEM','SANTANDER_KEY_PEM'].every(k=>!!e[k]) &&
    /^\/api\/v[0-9]*$/.test(e.SANTANDER_PIX_PATH||'');
}
// Fluxo de recebimento apenas. Destino TLS fixo, sem redirecionamento.
function bankRequest(env,path,method,headers,body=''){
  return new Promise((resolve,reject)=>{
    const options={hostname:'trust-pix.santander.com.br',port:443,method,path,headers,
      cert:env.SANTANDER_CERT_PEM,key:env.SANTANDER_KEY_PEM,
      passphrase:env.SANTANDER_KEY_PASSPHRASE,minVersion:'TLSv1.2',rejectUnauthorized:true,
      signal:AbortSignal.timeout(7000),agent:false};
    const req=https.request(options,res=>{
      let raw='';
      res.setEncoding('utf8');
      res.on('data',chunk=>{raw+=chunk;if(raw.length>100000)res.destroy(Error('LIMIT'))});
      res.on('error',reject);
      res.on('end',()=>{
        try{
          if(res.statusCode!==200)throw Error('BANK_STATUS');
          resolve(JSON.parse(raw));
        }catch{reject(Error('BANK_RESPONSE'))}
      });
    });
    req.on('error',reject);req.end(body);
  });
}
export async function lookup(env,id,request=bankRequest){
  if(!bankReady(env)||!/^E[a-zA-Z0-9]{31}$/.test(id))throw Error('CONFIG');
  const basic=Buffer.from(env.SANTANDER_CLIENT_ID+':'+env.SANTANDER_CLIENT_SECRET).toString('base64');
  const auth=await request(env,'/oauth/token?grant_type=client_credentials','POST',
    {Authorization:'Basic '+basic,'Content-Type':'application/x-www-form-urlencoded'},'grant_type=client_credentials');
  if(!auth.access_token)throw Error('AUTH');
  return request(env,env.SANTANDER_PIX_PATH+'/pix/'+id,'GET',{Authorization:'Bearer '+auth.access_token,Accept:'application/json'});
}
export async function processCredit({env,db,event,query=lookup,settle}){
  if(!bankReady(env))return 'disabled';
  const {txid,endToEndId}=event||{};
  if(!/^[0-9a-f]{25}$/.test(txid)||!/^E[A-Za-z0-9]{31}$/.test(endToEndId))return 'ignored';
  const found=await db.query("SELECT * FROM academy_participation WHERE pix_txid=$1 AND state IN ('pix','paid')",[txid]);
  const order=found.rows[0];
  if(!order||order.completed!==31||!(order.score>=4)||order.id.replaceAll('-','').slice(0,25)!==txid)return 'ignored';
  const payment=await query(env,endToEndId);
  if(payment.endToEndId!==endToEndId||payment.txid!==txid||
    payment.chave!==env.ACADEMY_PIX_KEY||payment.valor!==(order.cents/100).toFixed(2)||
    !(Date.parse(payment.horario)>=new Date(order.requested_at).getTime())||
    payment.devolucoes?.length||payment.bloqueioCautelar||
    order.destination!==createHash('sha256').update(env.ACADEMY_PIX_KEY).digest('hex'))return 'mismatch';
  const [status,r]=await settle({db,env,id:order.id,txid,cents:order.cents,bankId:endToEndId});
  if(status>=500)throw Error('RETRY');
  return r.state;
}