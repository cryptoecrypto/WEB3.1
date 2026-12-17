import {readFileSync} from 'node:fs';
const r=JSON.parse(readFileSync(new URL('./registro-evolucao-todos.json',import.meta.url),'utf8'));
const ok=r.contaOficial===50834415&&r.blocos.length===15&&r.blocos.every(b=>b.id&&b.estado&&b.evidencia&&b.pendenteSensei);
console.log(ok?`OK: ${r.blocos.length} blocos, conta ${r.contaOficial}, qualidade ${r.qualidadePadrao}`:'FALHA');
process.exit(ok?0:1);
