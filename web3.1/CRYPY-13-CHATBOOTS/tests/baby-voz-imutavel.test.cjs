const test=require('node:test'), assert=require('node:assert/strict');
const {createBabyVoiceMotor,VOICE_ID,REFERENCE_SHA256}=require('../../assets/js/baby-voz-motor.js');
test('rejeita perfil antigo e nunca chama TTS do aparelho',async()=>{
 let calls=0, statuses=[];
 const motor=createBabyVoiceMotor({fetchFn:async()=>({ok:true,status:200,json:async()=>({status:'ready',source:'banco-oficial',slug:'lema'})}),fallbackSpeak:()=>{calls++;return true;},officialSpeak:()=>{calls++;return true;},status:t=>statuses.push(t)});
 assert.deepEqual(await motor.speak('Conhecimento que protege.'),['official-unavailable']);
 assert.equal(calls,0);assert.match(statuses.at(-1),/Nenhuma voz substituta/);
});
test('fila oficial conserva resposta escrita, sem fallback',async()=>{
 let calls=0;
 const motor=createBabyVoiceMotor({fetchFn:async()=>({status:202,json:async()=>({status:'queued',voiceId:VOICE_ID,referenceSha256:REFERENCE_SHA256})}),fallbackSpeak:()=>{calls++;return true;}});
 assert.deepEqual(await motor.speak('Uma frase nova.'),['official-unavailable']);assert.equal(calls,0);
});
test('perfil oficial ready reproduz apenas caminho aprovado',async()=>{
 let played=0;
 class Audio { play(){played++;this.onplaying?.();queueMicrotask(()=>this.onended?.());return Promise.resolve();} }
 const motor=createBabyVoiceMotor({fetchFn:async(url)=>url.includes('/audio/')?{ok:true,blob:async()=>({})}:{status:200,json:async()=>({status:'ready',voiceId:VOICE_ID,referenceSha256:REFERENCE_SHA256,audioPath:'/api/voice/baby/audio/'+ 'a'.repeat(32)+'.mp3'})},AudioCtor:Audio,createObjectURL:()=> 'blob:fake',revokeObjectURL:()=>{}});
 assert.deepEqual(await motor.speak('Frase oficial validada.'),['clone']);assert.equal(played,1);
});
