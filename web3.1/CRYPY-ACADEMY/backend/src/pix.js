import {createHash} from 'node:crypto';
import { PIX_KEY } from './metodo-core.js';
const tlv=(tag,v)=>{
  if(!v || Buffer.byteLength(v)>99) throw Error('PIX_FIELD');
  return tag+String(Buffer.byteLength(v)).padStart(2,'0')+v;
};
function label(value,size){
  return String(value||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toUpperCase().replace(/[^A-Z0-9 ]/g,'').trim().slice(0,size);
}
export function crc16(data){
  let crc=0xffff;
  for(const byte of Buffer.from(data)){
    crc^=byte<<8;
    for(let i=0;i<8;i++)crc=((crc&0x8000)?(crc<<1)^0x1021:crc<<1)&0xffff;
  }
  return crc.toString(16).toUpperCase().padStart(4,'0');
}
export function pix(env,cents,txid){
  const key=env.ACADEMY_PIX_KEY;
  if(![4900,9900].includes(cents)||!/^[a-z0-9]{25}$/i.test(txid)||!key||!(key===PIX_KEY || /^[-a-z0-9._+]+@[a-z0-9.-]+$/i.test(key)))throw Error('PIX_INPUT');
  const receiver=label(env.ACADEMY_PIX_NAME,25),city=label(env.ACADEMY_PIX_CITY,15);
  const payload='000201'+tlv('26',tlv('00','br.gov.bcb.pix')+tlv('01',key))+'520400005303986'+tlv('54',(cents/100).toFixed(2))+'5802BR'+tlv('59',receiver)+tlv('60',city)+tlv('62',tlv('05',txid))+'6304';
  return {receiver,pix:payload+crc16(payload),destination:createHash('sha256').update(key).digest('hex')};
}
export async function qrCode(payload){
 const {default:QR}=await import('qrcode');
 return QR.toDataURL(payload,{width:320,margin:4,errorCorrectionLevel:'M'});
}