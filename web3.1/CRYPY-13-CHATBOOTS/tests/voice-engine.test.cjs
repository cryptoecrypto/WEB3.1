const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const html=fs.readFileSync(require('node:path').join(__dirname,'..','chat-baby-muse.html'),'utf8');
const inline=[...html.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/gi)].map(m=>m[1]).filter(x=>x.trim());
test('todos os scripts inline têm sintaxe válida',()=>inline.forEach((s,i)=>new vm.Script(s,{filename:'inline-'+i+'.js'})));
const source=html.slice(html.indexOf('/* BABY VOZ v1'),html.indexOf('/* Entrada por voz'));
function setup(voices=[],supported=true) {
  const ids={}, calls=[], handlers={};
  const voice={getVoices:()=>voices,speak:u=>calls.push(u),cancel:()=>calls.push('cancel')};
  const get=id=>ids[id]??=( {value:id==='babyVoiceProfile'?'doce':'',checked:false,textContent:'',disabled:false} );
  const env={window:{speechSynthesis:supported?voice:undefined,SpeechSynthesisUtterance:function(t){this.text=t},addEventListener:(e,fn)=>handlers[e]=fn},document:{body:{classList:{toggle(){}}},hidden:false,addEventListener:(e,fn)=>handlers[e]=fn},localStorage:{getItem:()=>null,setItem(){}},$:get,Object};
  vm.createContext(env);
  vm.runInContext(source,env);
  return {env,ids,calls,handlers,run:code=>vm.runInContext(code,env)}
}
test('três perfis em PT e pitch/rate distintos; preferência altera voz',()=>{
  const s=setup([{lang:'pt-BR',localService:true}]);
  for(const name of ['doce','alegre','calmo']){s.ids.babyVoiceProfile.value=name;s.ids.babyVoicePreview.onclick();}
  const u=s.calls.filter(x=>x!=='cancel');
  assert.equal(u.length,3);assert.equal(new Set(u.map(x=>x.pitch)).size,3);assert.equal(new Set(u.map(x=>x.rate)).size,3);
  assert(u.every(x=>x.lang==='pt-BR'&&x.voice.localService));
});
test('voz remota nunca recebe conteúdo',()=>{
  const s=setup([{lang:'pt-BR',localService:false}]); assert.equal(s.run("speakBaby('dado privado')"),false);assert.equal(s.calls.length,0);
});
test('prioriza pt-BR local e faz fallback para português local',()=>{
  const s=setup([{lang:'pt-PT',localService:true},{lang:'pt-BR',localService:false},{lang:'pt-BR',localService:true}]);
  s.run("speakBaby('Teste')"); assert.equal(s.calls.at(-1).voice.lang,'pt-BR');
  const t=setup([{lang:'pt-PT',localService:true}]);t.run("speakBaby('Teste')");assert.equal(t.calls.at(-1).voice.lang,'pt-PT');
});
test('parar interrompe fila; mensagens longas são divididas',()=>{
  const s=setup([{lang:'pt-BR',localService:true}]);
  s.run("speakBaby('teste '.repeat(100))");const first=s.calls.at(-1);assert(first.text.length<=160);first.onend(); const second=s.calls.at(-1);assert.notEqual(first,second);
  s.ids.babyVoiceStop.onclick(); const n=s.calls.length;second.onend();assert.equal(s.calls.length,n);
});
test('ausência de síntese é tratada sem erro; reprodução automática não é padrão',()=>{
  const s=setup([],false);assert(s.ids.babyVoicePreview.disabled);assert.equal(s.run("speakBaby('Teste')"),false);
  assert(!/<input[^>]*id="babyVoiceAuto"[^>]*\bchecked\b/.test(html));
});
test('a voz é chamada somente após resposta da conversa ativa e é cancelada na troca de conta',()=>{
  assert.match(html,/if \(activeId === c.id\) \{ const row=add\('assistant', reply\);[^\n]*?if \(\$\('babyVoiceAuto'\).checked && !document.hidden\) speakBaby\(reply,row\); \}/);
  assert.match(html,/if \(identityChanged\) \{ assistantId = null;[^\n]*?resetVoiceSession\(\);/);
  assert.equal((html.match(/<option value="(?:doce|alegre|calmo)"/g)||[]).length,3);
});
test('todos os 13 perfis oficiais, BABY, LUCY e legados têm opções de síntese',()=>{
  const s=setup([{lang:'pt-BR',localService:true}]);
  for(const id of ['alice','dola','chat','mini','nexus','svt','union','hera','cosmos','bnb','crypycoin','icp','shiba-inu','lucy','btc','eth','usdt']){
    assert(html.includes('<option value="'+id+'">'));s.ids.babyVoiceProfile.value=id;s.ids.babyVoicePreview.onclick();
    assert(s.calls.at(-1).text.includes('perfil'));
  }
});
test('microfone, consentimento, modo voz e sessão nova',()=>{
  assert.match(html,/if\(!window.confirm\('Ativar o ditado exclusivamente local/);
  assert.match(html,/if\(!member\)\{voiceStatus\('Entre com Google para conversar por voz/);
  assert.match(html,/if\(member\?\.id!==startOwner\|\|activeId!==startConversation/);
  assert.match(html,/newConv\(false,initialIdentity\(\)\);\n\}/);
  assert.match(html,/getUserMedia\(\{audio:true,video:false\}\)/);
  assert.match(html,/stream.getTracks\(\).forEach\(t=>t.stop\(\)\)/);
  assert.match(html,/new MediaRecorder\(stream\)/);assert.match(html,/Nenhum áudio será enviado ou salvo no servidor/);assert.match(html,/setTimeout\(\(\)=>\{if\(recorder.state==='recording'\)recorder.stop\(\);\},60000\)/);
});

test('motor de reconhecimento bloqueia browsers que não comprovam processamento local',async()=>{
 const mic=html.slice(html.indexOf('/* Entrada por voz'),html.indexOf('async function api('));
 const els={};const get=id=>els[id]??={checked:false,value:'',setAttribute(){},querySelector(){return {disabled:false}}};
 let starts=0,status='';
 class RemoteRecognition{start(){starts++}}
 const env={window:{SpeechRecognition:RemoteRecognition,confirm:()=>true,addEventListener(){}},document:{hidden:false,addEventListener(){}},navigator:{},member:{id:'test'},activeId:'thread',busy:false,voiceSupported:true,stopBabyVoice(){},voiceStatus:t=>status=t,$:get,personalVoice:null,serverVoiceProfiles:{},openMember(){}};
 vm.createContext(env);vm.runInContext(mic,env);
 await els.babyMic.onclick();assert.equal(starts,0);assert.match(status,/offline/);
});
test('motor de reconhecimento só inicia quando modo local está confirmado',async()=>{
 const mic=html.slice(html.indexOf('/* Entrada por voz'),html.indexOf('async function api('));
 const els={};const get=id=>els[id]??={checked:false,value:'',setAttribute(){},querySelector(){return {disabled:false}}};
 let starts=0,mode=false,check=false;
 class LocalRecognition{constructor(){this.processLocally=false}static async available(o){check=o.processLocally;return 'available'}start(){starts++;mode=this.processLocally}}
 const env={window:{SpeechRecognition:LocalRecognition,confirm:()=>true,addEventListener(){}},document:{hidden:false,addEventListener(){}},navigator:{},member:{id:'test'},activeId:'thread',busy:false,voiceSupported:true,stopBabyVoice(){},voiceStatus(){},$:get,personalVoice:null,serverVoiceProfiles:{},openMember(){}};
 vm.createContext(env);vm.runInContext(mic,env);await els.babyMic.onclick();assert.equal(starts,1);assert(mode&&check);
});


test('seletor central, gravação de documento e tema verde preto',()=>{for(const id of ['baby','nexus','lucy','nanobee','nanoboot'])assert(html.includes('<option value="'+id+'">'));assert.match(html,/action:'official',identity/);assert.match(html,/action:'chat', assistantId:id, threadId:c.id/);assert.match(html,/id="saveDocument"/);assert.match(html,/id="listDocuments"/);assert.match(html,/document\.content/);assert.match(html,/background:#78e59d;color:#07120b/);assert.match(html,/background:#a2efb0;color:#07120b/);});

test('imagem FLUX só aparece com JPEG base64 e botão de download, vídeo não inventado',()=>{assert.match(html,/result\?\.contentType!=='image\/jpeg'/);assert.match(html,/data:image\/jpeg;base64,/);assert.match(html,/Baixar imagem/);assert.match(html,/requestVideo.*onclick=.*video status/);});
