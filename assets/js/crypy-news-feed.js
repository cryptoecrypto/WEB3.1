/* CRYPY NEWS · leitor compartilhado com líder entre abas. */
(function(){
  "use strict";
  if(window.CRPY_NEWS_FEED)return;
  var script=document.currentScript;
  var root=new URL("../../",script&&script.src?script.src:document.baseURI);
  var endpoint=new URL("assets/data/crypy-news-feed.json",root);
  var liveEndpoint="https://raw.githubusercontent.com/cryptoecrypto/WEB3.1/automation/crypy-news-feed/assets/data/crypy-news-feed.json";
  var CACHE_KEY="crypy.news.feed.cache.v1";
  var LEASE_KEY="crypy.news.feed.leader.v1";
  var LEASE_MS=45000;
  var HEARTBEAT_MS=15000;
  var REFRESH_MS=300000;
  var tabId=Date.now().toString(36)+"-"+Math.random().toString(36).slice(2);
  var state={status:"AGUARDANDO",updatedAt:null,itemCount:0,sources:[],failures:[],distribution:"INICIALIZANDO"};
  var items=[];
  var lastGeneratedAt=null;
  var leader=false;
  var channel=null;
  var storageAvailable=true;

  function emit(){
    var detail={state:Object.assign({},state),items:items.slice()};
    window.dispatchEvent(new CustomEvent("crypy:news:updated",{detail:detail}));
    window.dispatchEvent(new CustomEvent("baby:colony:source-updated",{detail:{source:"CRYPY NEWS",state:Object.assign({},state),itemCount:items.length,receivedAt:new Date().toISOString()}}));
  }
  function validItem(x){return x&&typeof x.title==="string"&&typeof x.url==="string"&&/^https?:\/\//i.test(x.url);}
  function validPayload(data){return data&&data.schemaVersion===1&&Array.isArray(data.items)&&data.items.every(validItem);}
  function accept(data,remote){
    if(!validPayload(data))return false;
    if(data.generatedAt&&lastGeneratedAt===data.generatedAt)return true;
    items=data.items.slice(0,60);
    lastGeneratedAt=data.generatedAt||null;
    state={status:data.status==="OK"||data.status==="PARCIAL"?data.status:"INDISPONIVEL",updatedAt:lastGeneratedAt,itemCount:items.length,sources:Array.isArray(data.successfulSources)?data.successfulSources:[],failures:Array.isArray(data.failedSources)?data.failedSources:[],distribution:remote?"RECEBIDO_DE_OUTRA_ABA":(leader?"LIDER_DA_COLMEIA":"CACHE_LOCAL")};
    if(!remote){
      try{window.localStorage.setItem(CACHE_KEY,JSON.stringify(data));}catch(_){storageAvailable=false;}
      if(channel){try{channel.postMessage({type:"feed",payload:data});}catch(_){}}
    }
    emit();
    return true;
  }
  function readCache(){
    try{
      var data=JSON.parse(window.localStorage.getItem(CACHE_KEY)||"null");
      if(validPayload(data))accept(data,true);
    }catch(_){storageAvailable=false;}
  }
  function readLease(){
    try{return JSON.parse(window.localStorage.getItem(LEASE_KEY)||"null");}
    catch(_){storageAvailable=false;return null;}
  }
  function claimLeadership(){
    if(!storageAvailable){leader=true;state.distribution="LIDER_LOCAL_SEM_COORDENACAO";return true;}
    var now=Date.now(),lease=readLease();
    if(lease&&lease.owner!==tabId&&Number(lease.expiresAt)>now){leader=false;return false;}
    try{
      window.localStorage.setItem(LEASE_KEY,JSON.stringify({owner:tabId,expiresAt:now+LEASE_MS}));
      var verify=readLease();
      leader=!!(verify&&verify.owner===tabId);
      return leader;
    }catch(_){storageAvailable=false;leader=false;return false;}
  }
  function renewLeadership(){
    if(!storageAvailable){leader=true;return;}
    if(!leader){claimLeadership();return;}
    try{
      var lease=readLease();
      if(!lease||lease.owner!==tabId){leader=false;claimLeadership();return;}
      window.localStorage.setItem(LEASE_KEY,JSON.stringify({owner:tabId,expiresAt:Date.now()+LEASE_MS}));
    }catch(_){storageAvailable=false;leader=false;}
  }
  async function refresh(){
    if(!leader&&!claimLeadership())return {state:Object.assign({},state),items:items.slice()};
    try{
      var response=await fetch(liveEndpoint,{cache:"no-store",mode:"cors"});
      if(!response.ok)throw new Error("Feed ao vivo HTTP "+response.status);
      var data=await response.json();
      if(!validPayload(data))throw new Error("Estrutura de feed ao vivo inválida");
      accept(data,false);
      return {state:Object.assign({},state),items:items.slice()};
    }catch(liveError){
      try{
        var fallback=await fetch(endpoint.href,{cache:"no-store",credentials:"same-origin"});
        if(!fallback.ok)throw new Error("Feed local HTTP "+fallback.status);
        var localData=await fallback.json();
        if(!validPayload(localData))throw new Error("Estrutura do feed local inválida");
        accept(localData,false);
        state.distribution="FALLBACK_LOCAL";
        return {state:Object.assign({},state),items:items.slice()};
      }catch(localError){
        state.status="FONTE_INDISPONIVEL";
        state.error=String(liveError&&liveError.message||localError&&localError.message||"falha de feed");
        state.distribution="FALHA_NO_LIDER";
        emit();
        return {state:Object.assign({},state),items:items.slice()};
      }
    }
  }
  window.CRPY_NEWS_FEED={getState:function(){return Object.assign({},state);},getItems:function(){return items.slice();},refresh:refresh};
  try{
    if("BroadcastChannel" in window){
      channel=new BroadcastChannel("crypy.news.feed.v1");
      channel.onmessage=function(event){if(event.data&&event.data.type==="feed")accept(event.data.payload,true);};
    }
  }catch(_){}
  window.addEventListener("storage",function(event){
    if(event.key===CACHE_KEY&&event.newValue){try{accept(JSON.parse(event.newValue),true);}catch(_){}}
    if(event.key===LEASE_KEY&&!leader)claimLeadership();
  });
  readCache();
  if(claimLeadership())refresh();
  window.setInterval(renewLeadership,HEARTBEAT_MS);
  window.setInterval(function(){if(leader)refresh();},REFRESH_MS);
  window.addEventListener("pagehide",function(){
    if(!leader)return;
    try{var lease=readLease();if(lease&&lease.owner===tabId)window.localStorage.removeItem(LEASE_KEY);}catch(_){}
  });
})();