/* CRYPY redes sincronizadas com o BABY — mesma fonte em toda a colmeia.
   Notícias: backend /api/crypy-news · Fotos: manifesto do chat · Vídeos: manifesto SHOTS.
   Foto/vídeo novo entra sozinho quando o post diário atualizar os manifestos. */
(function(){
var API='https://crypy-baby-reserve.onrender.com/api/crypy-news';
var base=location.pathname.includes('/web3.1/')?location.pathname.split('/web3.1/')[0]+'/web3.1/':'/web3.1/';
function el(t,c,h){var e=document.createElement(t);if(c)e.className=c;if(h!=null)e.innerHTML=h;return e}
function esc(s){return String(s||'').replace(/[&<>"]/g,function(m){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[m]})}
window.CRYPY_REDES_SYNC={
 destinos:[
  ['🐝 CRYPY-SOCIAL',base+'SOCIAL/redes-sincronizadas.html'],
  ['👥 CRYPYKUT',base+'SOCIAL/01-CRYPYKUT/SOCIAL-CRYPYKUT/CRYPYKUT.1-INICIO.html'],
  ['🎬 CRYPY-SHOTS',base+'SOCIAL/03-CRYPY-SHOTS/01-feed-para-voce.html'],
  ['🔗 CRYPY-CONECT',base+'SOCIAL/04-CRYPY-CONECT/CRYPY-CONECT.html'],
  ['📰 CRYPY NEWS',base+'CRYPY-NEWS/NOTICIAS-AO-VIVO.html'],
  ['🎓 CRYPY ACADEMY',base+'CRYPY-ACADEMY/academia.html'],
  ['🧬 CRYPY AUTO EVOLUTION',base+'CRYPY-AUTO-EVOLUTION/'],
  ['👶 BABY chat',base+'CRYPY-13-CHATBOOTS/chat-baby-muse.html']],
 barra:function(){
  if(document.getElementById('crypy-redes-sync'))return;
  var s=el('style');s.textContent='#crypy-redes-sync{position:sticky;top:0;z-index:9999;display:flex;gap:6px;flex-wrap:wrap;justify-content:center;padding:8px;background:rgba(3,20,12,.92);border-bottom:1px solid #2ee66b55}#crypy-redes-sync a{color:#dfffe9;text-decoration:none;font:600 13px system-ui;padding:6px 10px;border:1px solid #2ee66b66;border-radius:999px}#crypy-redes-sync a:hover{background:#2ee66b33}';
  document.head.appendChild(s);
  var n=el('nav');n.id='crypy-redes-sync';n.setAttribute('aria-label','Redes da colmeia sincronizadas');
  this.destinos.forEach(function(d){var a=el('a',null,esc(d[0]));a.href=d[1];n.appendChild(a)});
  document.body.insertBefore(n,document.body.firstChild);
 },
 noticias:function(box){
  box.innerHTML='Carregando notícias vivas…';
  fetch(API).then(function(r){return r.json()}).then(function(d){
   var items=(d.items||d.noticias||d.headlines||[]).slice(0,12);
   box.innerHTML=items.length?items.map(function(i){
    return '<article><a href="'+esc(i.url||i.link||'#')+'" target="_blank" rel="noopener">'+esc(i.title||i.titulo)+'</a><small> '+esc(i.source||i.fonte||'')+' '+esc(i.publishedAt||i.hora||'')+'</small></article>'}).join(''):'Sem manchetes agora.';
  }).catch(function(){box.textContent='Notícias indisponíveis agora — tenta de novo já já.'});
 },
 manifesto:function(url,box,render){
  var sc=document.createElement('script');sc.src=url+'?t='+Date.now();
  sc.onload=function(){render(box)};sc.onerror=function(){box.textContent='Manifesto ainda não publicado aqui.'};
  document.head.appendChild(sc);
 },
 fotos:function(box){
  this.manifesto(base+'CRYPY-13-CHATBOOTS/crypy-news-fotos.js',box,function(b){
   var f=window.CRYPY_NEWS_FOTOS||[];
   b.innerHTML=f.length?f.map(function(x){return '<figure><img loading="lazy" src="'+esc(x.src||x.url)+'" alt="BABY CRYPY NEWS '+esc(x.data||'')+'"><figcaption>'+esc(x.data||'')+'</figcaption></figure>'}).join(''):'Sem fotos no manifesto.';
  });
 },
 videos:function(box){
  this.manifesto(base+'CRYPY-13-CHATBOOTS/crypy-shots-videos.js',box,function(b){
   var v=window.CRYPY_SHOTS_VIDEOS||[];
   b.innerHTML=v.length?v.map(function(x){return x.url?'<p><a href="'+esc(x.url)+'" target="_blank" rel="noopener">🎬 '+esc(x.titulo||x.data||'BABY FLASH')+'</a></p>':'<p>🎬 '+esc(x.titulo||x.data||'BABY FLASH')+' — link entra quando publicar</p>'}).join(''):'Sem vídeos no manifesto.';
  });
 }
};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',function(){CRYPY_REDES_SYNC.barra()});
else CRYPY_REDES_SYNC.barra();
})();
