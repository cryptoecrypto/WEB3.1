/* CRYPY Hive Global Config v1
 * Shared contract for all 13 groups. Safe by default: no visual engine is modified here.
 * Pages opt in by loading this file and subscribing to "crypy:hive-config".
 */
(function(w){
  'use strict';
  var KEY='crypy.hive.global-config.v1';
  var DEFAULTS={schema:1,globalMode:'MINIMO',renderMode:'economico',fps:'60',pauseHidden:true,reduceIdle:true,oneLayout:true};
  function read(){
    try{return Object.assign({},DEFAULTS,JSON.parse(w.localStorage.getItem(KEY)||'{}'));}
    catch(e){return Object.assign({},DEFAULTS);}
  }
  function publish(){
    var config=read();
    w.dispatchEvent(new CustomEvent('crypy:hive-config',{detail:config}));
    return config;
  }
  function save(patch){
    var next=Object.assign({},read(),patch||{},{schema:1,updatedAt:new Date().toISOString()});
    try{w.localStorage.setItem(KEY,JSON.stringify(next));}
    catch(e){return {ok:false,config:next,error:'storage-unavailable'};}
    publish();
    return {ok:true,config:next};
  }
  w.CRYPY_HIVE_CONFIG={
    version:1,
    key:KEY,
    defaults:Object.freeze(Object.assign({},DEFAULTS)),
    get:read,
    save:save,
    subscribe:function(handler){
      if(typeof handler!=='function')return function(){};
      var listener=function(event){handler(event.detail||read());};
      w.addEventListener('crypy:hive-config',listener);
      handler(read());
      return function(){w.removeEventListener('crypy:hive-config',listener);};
    },
    groupIds:Object.freeze(Array.from({length:13},function(_,i){return i+1;}))
  };
  w.addEventListener('storage',function(event){if(event.key===KEY)publish();});
  publish();
})(window);
