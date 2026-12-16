/* CRYPY NANOGRAMA — ponte para a HOME, sem novo enxame.
   Inserir em index.html antes do script BEEV13; nanoField acessa window.CRYPY_NANOGRAMA. */
(function(){
'use strict';
if(window.CRYPY_NANOGRAMA)return;
var state={ready:false,index:0,total:15,points:[],last:0,enabled:true};
var targetOrigin=location.origin;
var frame=document.createElement('iframe');
frame.src='web3.1/CRYPY-BEE/NANORAMA/nanograma-home-sync.html';
frame.title='NANOGRAMA — dados dos desenhos';
frame.setAttribute('aria-hidden','true');
frame.tabIndex=-1;
frame.style.cssText='position:fixed;left:-10px;top:-10px;width:1px;height:1px;opacity:0;pointer-events:none;border:0;z-index:-1';
function mount(){if(!frame.isConnected)(document.body||document.documentElement).appendChild(frame)}
window.addEventListener('message',function(e){
 if(e.origin!==targetOrigin||e.source!==frame.contentWindow)return;
 var d=e.data;
 if(!d||d.type!=='CRYPY_NANOGRAMA_FRAME'||d.version!==1||!Array.isArray(d.points)||d.points.length>1800)return;
 var filtered=d.points.filter(function(p){return Array.isArray(p)&&p.length===3&&Number.isFinite(p[0])&&Number.isFinite(p[1])&&p[0]>=0&&p[0]<=1&&p[1]>=0&&p[1]<=1&&typeof p[2]==='string'&&p[2].length<32});
 if(!filtered.length)return;
 state.points=filtered;
 state.index=Number.isInteger(d.index)?d.index:0;
 state.total=15;
 state.ready=true;
 state.last=performance.now();
 window.dispatchEvent(new CustomEvent('crypy:nanograma:frame',{detail:{index:state.index,count:filtered.length}}));
});
function request(i){
 if(!frame.contentWindow)return false;
 frame.contentWindow.postMessage({type:'CRYPY_NANOGRAMA_REQUEST',index:((i%15)+15)%15},targetOrigin);
 return true;
}
window.CRYPY_NANOGRAMA={
 state:state,
 current:function(){return state.ready?state.points:null},
 select:function(i){return request(i)},
 setEnabled:function(v){state.enabled=!!v},
 status:function(){return {ready:state.ready,index:state.index,count:state.points.length,last:state.last,enabled:state.enabled}}
};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount,{once:true});else mount();
})();
