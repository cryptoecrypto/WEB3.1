// Interface comum dos colisores não selados. Nenhum envio de dados.
import {SHARDS} from './MOTOR-FUSAO.js';
if(!document.querySelector('[data-fusao-portal]')){
 const a=document.createElement('a');a.dataset.fusaoPortal='1';a.href=new URL('./LABORATORIO-QUANTICO.html',import.meta.url).href;a.textContent='FUSÃO · '+SHARDS+' UNIDADES';a.style.cssText='position:fixed;right:12px;bottom:12px;z-index:2147483000;border:1px solid #e7d832;border-radius:8px;background:#10170f;color:#f5df43;padding:9px 13px;font:600 12px system-ui;text-decoration:none';document.body.append(a);
}
