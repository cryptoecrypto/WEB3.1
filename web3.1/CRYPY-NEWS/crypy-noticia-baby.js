/* CRYPY NEWS: quadro de manchetes públicas do BABY, sem geração no navegador. */
(() => {
  'use strict';
  const origin = 'https://baby-site-auth-production.up.railway.app';
  const publishers = new Map([
    ['coindesk', ['CoinDesk','coindesk.com']],
    ['cointelegraph', ['Cointelegraph','cointelegraph.com']],
    ['decrypt', ['Decrypt','decrypt.co']],
    ['bitcoin-magazine', ['Bitcoin Magazine','bitcoinmagazine.com']],
  ]);
  const format = new Intl.DateTimeFormat('pt-BR', {dateStyle:'short',timeStyle:'short',timeZone:'America/Sao_Paulo'});
  const interval = 60 * 60 * 1000;
  const make = (tag,text) => {
    const node = document.createElement(tag);
    if (text != null) node.textContent = text;
    return node;
  };
  const clean = (value,max) => typeof value === 'string' ? value.trim().slice(0,max) : '';
  function verify(item, now) {
    if (!item || typeof item !== 'object' || !publishers.has(item.sourceId)) return null;
    const [source,host] = publishers.get(item.sourceId);
    let link;
    try { link = new URL(item.link); } catch { return null; }
    if (link.protocol !== 'https:' || link.port || link.username || link.password ||
        !(link.hostname === host || link.hostname.endsWith('.'+host))) return null;
    const title = clean(item.title,300), published = Date.parse(item.publishedAt);
    if (!title || !Number.isFinite(published) || published < now-72*interval || published > now+5*60000) return null;
    const summary = clean(item.summary,450);
    return { title, source, link:link.href, published, summary, illustration:item.illustration };
  }
  function figure(illustration) {
    if (!illustration || illustration.generated !== true || illustration.origin !== 'BABY') return null;
    let media;
    try { media = new URL(illustration.url); } catch { return null; }
    const alt = clean(illustration.alt,200);
    if (!alt || media.origin !== origin || media.search || media.hash || media.username || media.password ||
        !/^\/api\/crypy-news\/illustrations\/[a-f0-9]{64}\.(webp|jpe?g|png)$/.test(media.pathname)) return null;
    const wrap=make('figure'), img=make('img');
    img.src=media.href; img.alt=alt; img.loading='lazy'; img.decoding='async';
    img.referrerPolicy='no-referrer'; img.width=640; img.height=360;
    img.style.cssText='max-width:100%;height:auto;aspect-ratio:16/9;object-fit:cover;border-radius:.6rem';
    img.addEventListener('error',()=>wrap.remove(),{once:true});
    wrap.append(img,make('figcaption','Ilustração gerada por IA pelo BABY. Não é fotografia do acontecimento.'));
    return wrap;
  }
  let panel, status, results, running, next;
  const mount = () => {
    const section = document.getElementById('noticia-do-dia');
    if (!section || !document.getElementById('principais-noticias')) return false;
    if (panel && panel.isConnected && section.contains(panel)) return true;
    panel=make('div'); panel.id='crypy-noticias-baby';
    panel.style.cssText='display:grid;gap:1rem;padding:clamp(.8rem,3vw,1.5rem);overflow-wrap:anywhere';
    const title=make('h2','Notícia do Dia · BABY'); title.id='titulo-noticia-baby';
    title.style.cssText='font-weight:700;font-size:clamp(1.15rem,2.5vw,1.6rem)';
    status=make('p','Consultando fontes públicas no BABY…'); status.setAttribute('role','status');
    results=make('div'); results.style.cssText='display:grid;gap:1rem';
    panel.append(title,status,results);
    section.setAttribute('aria-labelledby',title.id);
    section.prepend(panel);
    const css=make('style','#noticia-do-dia>#crypy-noticias-baby ~ *{display:none!important}');
    panel.prepend(css);
    return true;
  };
  async function refresh(){
    if(!mount() || running) return;
    running=true;
    try {
      const r=await fetch(origin+'/api/crypy-news',{credentials:'omit',redirect:'error',signal:AbortSignal.timeout(12000)});
      if(!r.ok) throw new Error('feed');
      const v=await r.json();
      if(v?.ok!==true || v.schema!=='crypy.news.v1' || !Array.isArray(v.items)) throw new Error('schema');
      const now=Date.now();
      const articles=v.items.slice(0,50).map(x=>verify(x,now)).filter(Boolean).sort((a,b)=>b.published-a.published).slice(0,3);
      const cards=articles.map(a=>{
        const card=make('article'), link=make('a',a.title);
        link.href=a.link; link.target='_blank'; link.rel='noopener noreferrer';
        link.style.cssText='font-weight:700;text-decoration:underline';
        const heading=make('h3'); heading.append(link);
        const timestamp=make('time',format.format(a.published)+' (Brasília)'); timestamp.dateTime=new Date(a.published).toISOString();
        const meta=make('p',a.source+' · '); meta.append(timestamp);
        const image=figure(a.illustration);
        if(image)card.append(image);
        card.append(heading,meta);
        if(a.summary)card.append(make('p',a.summary));
        return card;
      });
      results.replaceChildren(...cards);
      status.textContent=articles.length?'Fontes públicas consultadas pelo BABY. Atualização de leitura a cada hora enquanto esta página estiver aberta.':'Nenhuma notícia recente confirmada pelo BABY.';
    } catch {
      results.replaceChildren();
      status.textContent='As fontes do BABY estão indisponíveis agora. Nenhuma notícia foi inventada.';
    } finally {
      running=false;
      next=Date.now()+interval;
    }
  }
  const observer=new MutationObserver(()=>{
    if (document.getElementById('noticia-do-dia') && document.getElementById('principais-noticias')) {
      observer.disconnect(); void refresh();
    }
  });
  if (mount()) void refresh();
  else { observer.observe(document.documentElement,{childList:true,subtree:true}); setTimeout(()=>observer.disconnect(),10000); }
  setInterval(()=>{if(document.visibilityState==='visible' && Date.now()>=(next??0))void refresh();},60000);
  document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible' && Date.now()>=(next??0))void refresh();});
})();
