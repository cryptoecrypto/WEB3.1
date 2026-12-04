/* CRYPY NEWS · leitor do feed gerado pelo workflow agendado. */
(function(){
  "use strict";
  if(window.CRPY_NEWS_FEED)return;
  var script=document.currentScript;
  var root=new URL("../../",script&&script.src?script.src:document.baseURI);
  var endpoint=new URL("assets/data/crypy-news-feed.json",root);
  var state={status:"AGUARDANDO",updatedAt:null,itemCount:0,sources:[],failures:[]};
  var items=[];
  function emit(){window.dispatchEvent(new CustomEvent("crypy:news:updated",{detail:{state:Object.assign({},state),items:items.slice()}}));}
  function valid(x){return x&&typeof x.title==="string"&&typeof x.url==="string"&&/^https?:\/\//i.test(x.url);}
  async function refresh(){
    try{
      var response=await fetch(endpoint.href,{cache:"no-store",credentials:"same-origin"});
      if(!response.ok)throw new Error("Feed HTTP "+response.status);
      var data=await response.json();
      if(!data||data.schemaVersion!==1||!Array.isArray(data.items))throw new Error("Estrutura de feed inválida");
      items=data.items.filter(valid).slice(0,60);
      state={status:data.status==="OK"||data.status==="PARCIAL"?data.status:"INDISPONIVEL",updatedAt:data.generatedAt||null,itemCount:items.length,sources:data.successfulSources||[],failures:data.failedSources||[]};
      emit();return {state:Object.assign({},state),items:items.slice()};
    }catch(error){state.status="FONTE_INDISPONIVEL";state.error=String(error&&error.message||error);emit();return {state:Object.assign({},state),items:items.slice()};}
  }
  window.CRPY_NEWS_FEED={getState:function(){return Object.assign({},state);},getItems:function(){return items.slice();},refresh:refresh};
  refresh();
  window.setInterval(refresh,300000);
})();