const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict');
const html=fs.readFileSync(require('path').join(__dirname,'trilhas-completas.html'),'utf8');
const elements={},checks=Array.from({length:5},()=>({})),map=new Map();
const document={addEventListener(){},getElementById:id=>elements[id]??={value:'',classList:{remove(){}},addEventListener(){},querySelector(){return {}},isConnected:true,replaceChildren(){},scrollIntoView(){}},querySelector:()=>({}),querySelectorAll:s=>s==='[data-done]'?checks:[]};
const catalog=JSON.parse(fs.readFileSync(require('path').join(__dirname,'backend/src/catalog.json')));
const sandbox={document,localStorage:{getItem:k=>map.get(k),setItem:(k,v)=>map.set(k,v)},AbortSignal,console,assert,catalog,checks,fetch:async(url,opts)=>{
 const data=JSON.parse(opts.body),cents={iniciante:0,intermediario:0,avancado:4900,senior:9900}[data.level];
 assert.ok(catalog[data.course].levels.includes(data.level));
 if(data.action==='exam')assert.deepEqual(data.answers,catalog[data.course].keys);
 if(data.action==='module')assert.equal(data.choice,catalog[data.course].keys[data.module]);
 if(data.action!=='status')assert.equal(data.account,'fixture');
 return Response.json({account:'fixture',state:data.action==='request'?(cents?'pix':'sent'):data.action==='exam'?'passed':'study',id:'mock-id',cents,completed:data.action==='status'?0:31,score:['request','exam'].includes(data.action)?5:null});
}};
const code=html.match(/<script>([\s\S]*?)<\/script>/)[1];
vm.runInNewContext(code+`
(async()=>{
 let levels=0;
 for(const c of DATA.courses){
 courseSelected=c.id;areaSelected=c.areaId;
 for(const l of levelIds.filter(id=>allowed(c,id))){
 levelSelected=l;renderTree();renderCourse();levels++;
 const html=$("content").innerHTML.split("PROVA FINAL").pop();
 assert.equal($("content").innerHTML.match(/class="practice"/g).length,5);
 assert.equal(html.match(/type="radio"/g).length,25);
 assert.ok(!html.includes('undefined'));
 const form=$('exam-form');form.elements={};
 for(const [i,field] of [...html.matchAll(/<fieldset.*?<legend>.*?\\. (.*?)<\\/legend>(.*?)<\\/fieldset>/g)].entries()){
 const key=NOTES[c.id].find(n=>esc(n[1].split('. ')[0]+'.')===field[1])[0];
 const choices=[...field[2].matchAll(/required> (.*?)<\\/label>/g)].map(x=>x[1]);
 form.elements['q'+i]={value:choices.indexOf(esc(key))};
 }
 for(const [i,b] of checks.entries()){
 $('answer-'+i).value=catalog[c.id].keys[i];await b.onclick();
 }
 assert.equal($('enable').disabled,true);
 await form.onsubmit({preventDefault(){}});assert.equal($('enable').disabled,false);await $('enable').onclick();
 assert.ok($('exam-result').innerHTML.includes('5/5'));
 assert.ok($('mailstate').textContent.includes(fees[l]?'Aguardando':'mock-id'));
 }
 }
 console.log('courses',DATA.courses.length,'levels',levels)
})()`,sandbox).catch(e=>{console.error(e);process.exitCode=1});
