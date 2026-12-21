/* Menu vermelho: widgets CRYPY NEWS + rádio livre (Sensei, 2026-12-21).
   Preços CoinGecko público, manchetes backend Render /api/crypy-news.
   Rádio só fontes CC0/CC BY declaradas, sem autoplay, qualidade mínima:
   nada carrega até abrir a caixa / apertar play. Nunca inventa número. */
(function(){
"use strict";
if(window.__CRYPY_RED_NEWS_RADIO__)return;window.__CRYPY_RED_NEWS_RADIO__=true;
const API='https://crypy-baby-reserve.onrender.com';
const COINS=[['BTC','bitcoin'],['ETH','ethereum'],['USDT','tether'],['BNB','binancecoin'],['ICP','internet-computer'],['SHIB','shiba-inu']];
const STATIONS=[
 {n:'CC0 Radio · geral',u:'https://cc0.tymh.app/stream',lic:'CC0/domínio público',src:'https://cc0.tymh.app/'},
 {n:'CC0 Radio · lofi',u:'https://cc0.tymh.app/stream/lofi',lic:'CC0/domínio público',src:'https://cc0.tymh.app/'},
 {n:'CC0 Radio · ambient',u:'https://cc0.tymh.app/stream/ambient',lic:'CC0/domínio público',src:'https://cc0.tymh.app/'},
 {n:'CC0 Radio · jazz',u:'https://cc0.tymh.app/stream/jazz',lic:'CC0/domínio público',src:'https://cc0.tymh.app/'},
 {n:'TrustFM 1 · ambient',u:'https://radio1.trustfm.net',lic:'CC BY 4.0 ou CC0',src:'https://www.trustfm.net/ebooks/CCRadio.php'},
 {n:'TrustFM 2 · electronic',u:'https://radio2.trustfm.net',lic:'CC BY 4.0 ou CC0',src:'https://www.trustfm.net/ebooks/CCRadio.php'},
 {n:'TrustFM 3 · happy',u:'https://radio3.trustfm.net',lic:'CC BY 4.0 ou CC0',src:'https://www.trustfm.net/ebooks/CCRadio.php'},
 {n:'TrustFM 4 · dance',u:'https://radio4.trustfm.net',lic:'CC BY 4.0 ou CC0',src:'https://www.trustfm.net/ebooks/CCRadio.php'}];
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
function mount(){
  const red=document.querySelector('.layout > aside:not(.mirror-right)');
  if(!red||document.getElementById('crypy-red-news-radio'))return false;
  const box=document.createElement('section');
  box.className='box open';box.id='crypy-red-news-radio';
  box.innerHTML=`<div class="box-head" role="button" tabindex="0" aria-expanded="true"><h3>📰 crypy news · widgets + 📻 rádio livre</h3><span>+</span></div>
  <div class="box-body" style="font:13px/1.45 system-ui,sans-serif;color:#ffe4e8;text-transform:none;letter-spacing:normal;overflow:visible;max-height:none">
   <div data-note style="opacity:.8;font-size:11px">Toque em atualizar pra carregar preços e manchetes reais.</div>
   <div data-prices style="display:grid;gap:6px;margin:8px 0"></div>
   <div data-news style="display:grid;gap:6px;margin:8px 0"></div>
   <button type="button" data-refresh>↻ Atualizar widgets</button>
   <button type="button" data-open="web3.1/CRYPY-NEWS/quadro-vivo.html">Abrir quadro CRYPY NEWS</button>
   <hr style="border-color:#5a2432">
   <label style="display:block">📻 Rádio online · músicas livres
    <select data-station style="width:100%;margin:6px 0;padding:8px;background:#14060a;color:#ffe4e8;border:1px solid #ff3030;border-radius:8px">
     ${STATIONS.map((s,i)=>`<option value="${i}">${esc(s.n)} — ${esc(s.lic)}</option>`).join('')}
    </select></label>
   <button type="button" data-play>▶ Tocar rádio</button>
   <label style="display:block;margin-top:6px">Volume <input data-vol type="range" min="0" max="100" value="70" style="width:100%"></label>
   <div data-radio-note style="opacity:.8;font-size:11px">Sem autoplay. Fontes declaradas CC0/CC BY: <a data-src href="${STATIONS[0].src}" target="_blank" rel="noopener noreferrer" style="color:#ffb3c0">licença/fonte</a></div>
   <audio data-audio preload="none"></audio>
   <div style="opacity:.8;font-size:11px;margin-top:6px">Informativo, nunca recomendação de investimento. 👶💚</div>
  </div>`;
  const newsBox=[...red.querySelectorAll(':scope > .box')].find(b=>/crypy news/i.test(b.textContent||''));
  if(newsBox&&newsBox.nextSibling)red.insertBefore(box,newsBox.nextSibling);else red.appendChild(box);
  const head=box.querySelector('.box-head');
  const toggle=()=>{box.classList.toggle('open');head.setAttribute('aria-expanded',String(box.classList.contains('open')));if(box.classList.contains('open'))load();};
  head.addEventListener('click',toggle);
  head.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();toggle();}});
  const $=s=>box.querySelector(s);
  let loadedAt=0,loading=false;
  async function load(force){
    if(loading||(!force&&loadedAt&&Date.now()-loadedAt<60000))return;loading=true;
    $('[data-note]').textContent='Carregando fonte viva…';
    try{
      const ids=COINS.map(c=>c[1]).join(',');
      const [pr,nr]=await Promise.allSettled([
        fetch('https://api.coingecko.com/api/v3/coins/markets?vs_currency=brl&ids='+ids+'&price_change_percentage=24h&sparkline=true').then(r=>{if(!r.ok)throw 0;return r.json()}),
        fetch(API+'/api/crypy-news').then(r=>{if(!r.ok)throw 0;return r.json()})]);
      if(pr.status==='fulfilled'){
        const by={};pr.value.forEach(r=>by[r.id]=r);
        $('[data-prices]').innerHTML=COINS.map(([sym,id])=>{const d=by[id]||{},ch=d.price_change_percentage_24h_in_currency;
          const pts=((d.sparkline_in_7d||{}).price||[]).filter((_,i,a)=>i%Math.max(1,Math.floor(a.length/30))===0);
          const mn=Math.min(...pts),mx=Math.max(...pts),rg=(mx-mn)||1;
          const line=pts.length>1?`<svg viewBox="0 0 120 26" style="width:100%;height:26px" aria-hidden="true"><polyline fill="none" stroke="${ch>=0?'#2ee66b':'#ff5d5d'}" stroke-width="2" points="${pts.map((v,i)=>(i/(pts.length-1)*118+1).toFixed(1)+','+(24-((v-mn)/rg)*22).toFixed(1)).join(' ')}"/></svg>`:'';
          return `<div style="border:1px solid #5a2432;border-radius:10px;padding:9px 10px;line-height:1.4;text-transform:none;letter-spacing:normal;overflow:visible;height:auto;max-height:none;white-space:normal;word-break:break-word;background:rgba(0,0,0,.18)"><b>${sym}</b> R$ ${Number(d.current_price).toLocaleString('pt-BR',{minimumFractionDigits:sym==='SHIB'?8:2,maximumFractionDigits:sym==='SHIB'?8:2})} <span style="color:${ch>=0?'#2ee66b':'#ff5d5d'}">${ch>=0?'▲ +':'▼ -'}${Math.abs(ch).toFixed(2).replace('.',',')}% 24h</span>${line}</div>`}).join('');
      }else $('[data-prices]').innerHTML='<div>Preços indisponíveis agora — sem inventar.</div>';
      if(nr.status==='fulfilled'){
        $('[data-news]').innerHTML=(nr.value.items||[]).slice(0,5).map(it=>{
          let url=null;try{const u=new URL(it.link);if(u.protocol==='https:')url=u.href}catch(e){}
          return `<article style="border:1px solid #5a2432;border-radius:10px;padding:10px 11px;line-height:1.4;text-transform:none;letter-spacing:normal;overflow:visible;height:auto;max-height:none;white-space:normal;word-break:break-word;background:rgba(0,0,0,.18)">${url?`<a href="${esc(url)}" target="_blank" rel="noopener noreferrer" style="display:block;color:#fff;font-weight:700;font-size:13.5px;line-height:1.4;text-transform:none;letter-spacing:normal;overflow:visible;height:auto;max-height:none;white-space:normal;word-break:break-word;background:transparent;padding:0;margin:0;text-decoration:none">${esc(it.title)}</a>`:`<b style="display:block;font-size:13.5px;line-height:1.4;text-transform:none;letter-spacing:normal;overflow:visible;white-space:normal;word-break:break-word">${esc(it.title)}</b>`}<div style="opacity:.8;font-size:11px;line-height:1.35;text-transform:none;letter-spacing:normal;margin-top:5px">${esc(it.source||'')} · ${esc(new Date(it.publishedAt).toLocaleString('pt-BR'))}</div></article>`}).join('')||'<div>Sem manchetes agora.</div>';
      }else $('[data-news]').innerHTML='<div>Manchetes indisponíveis agora.</div>';
      loadedAt=Date.now();
      $('[data-note]').textContent='Widgets vivos · CoinGecko + CRYPY NEWS · '+new Date(loadedAt).toLocaleTimeString('pt-BR');
    }finally{loading=false}
  }
  box.addEventListener('click',e=>{
    const b=e.target.closest('button');if(!b)return;
    if(b.hasAttribute('data-refresh'))load(true);
    else if(b.dataset.open){const view=document.getElementById('view');if(view)view.src=b.dataset.open;else location.href=b.dataset.open;}
  });
  const audio=$('[data-audio]'),sel=$('[data-station]'),play=$('[data-play]');
  audio.volume=.7;
  sel.addEventListener('change',()=>{const s=STATIONS[Number(sel.value)];$('[data-src]').href=s.src;
    if(!audio.paused){audio.src=s.u;audio.play().catch(()=>{$('[data-radio-note]').firstChild.textContent='Estação indisponível agora — tenta outra. ';});}});
  $('[data-vol]').addEventListener('input',e=>audio.volume=Number(e.target.value)/100);
  play.addEventListener('click',async()=>{
    if(audio.paused){const s=STATIONS[Number(sel.value)];if(audio.dataset.u!==s.u){audio.src=s.u;audio.dataset.u=s.u;}
      try{await audio.play();play.textContent='⏸ Pausar rádio';}
      catch(e){play.textContent='▶ Tocar rádio';$('[data-radio-note]').firstChild.textContent='Estação indisponível agora — tenta outra. ';}}
    else{audio.pause();play.textContent='▶ Tocar rádio';}
  });
  audio.addEventListener('pause',()=>play.textContent='▶ Tocar rádio');
  setInterval(()=>{if(!document.hidden&&box.classList.contains('open'))load();},120000);
  load();
  window.CRYPY_RED_NEWS_RADIO={refresh:()=>load(true),stations:STATIONS.map(s=>s.n)};
  return true;
}
if(!mount()){const t=setInterval(()=>{if(mount())clearInterval(t);},800);setTimeout(()=>clearInterval(t),20000);}
})();
