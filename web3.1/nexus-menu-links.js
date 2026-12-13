(() => {
  'use strict';
  const map = new Map([
    ['CRYPY INFINYT','web3.1/CRYPY-INFINYT/CRYPY INFINIT O INÍCIO.html'],
    ['NFT-COLLECTION','web3.1/NFT-COLLECTION/nft-hub.html'],
    ['ESQUADRÃO DAS CORES','web3.1/ESQUADRÃO-DAS-CORES/13 SENTINELAS.html'],
    ['CRYPY ACADEMY-WEB3.1','web3.1/CRYPY-ACADEMY/academia.html'],
    ['BIOGRAFIA','web3.1/BIOGRAFIA/BIOGRAFIA.html'],
    ['CRYPY NEWS','web3.1/CRYPY-NEWS/portal-crypy-news.html'],
    ['MUSEU DIGITAL','web3.1/MUSEU-DIGITAL/museu-digital-live.html'],
    ['ART-FIGURE / MARKETPLACE','web3.1/ART-FIGURE-MARKETPLACE/ART-FIGURE-INFINIT.html'],
    ['CRYPY GAMES-DESAFIO','web3.1/CRYPY-GAMES-ARCADE/crypy-games-desafios.html'],
    ['BABY I.A.','web3.1/BABY-IA/baby-home.html'],
    ['CRYPY COIN','web3.1/CRYPY-COIN/Crypy-Coin.html'],
    ['WHITE PAPER','web3.1/WHITEPAPER/WHITEPAPER.html'],
    ['CONTATO','web3.1/CONTATO/CONTATO.html'],
    ['news live','web3.1/CRYPY-NEWS/crypy-news-market-live.html'],
    ['social','web3.1/PORTAL-MENU.html'],
    ['temas','web3.1/PORTAL-MENU.html'],
    ['configuração','web3.1/BABY-IA/auto-config.html']
  ]);
  const normalize = s => String(s || '').trim().toUpperCase();
  const targets = new Map([...map].map(([k,v]) => [normalize(k),v]));
  function connect() {
    document.querySelectorAll('#menuSite button, #topboxes button').forEach(button => {
      const destination = targets.get(normalize(button.textContent));
      if (!destination || button.dataset.nexusConnected === '1') return;
      button.dataset.src = destination;
      button.dataset.nexusConnected = '1';
      button.addEventListener('click', e => {
        e.preventDefault();
        e.stopImmediatePropagation();
        if (typeof window.openInside === 'function') window.openInside(destination);
        else {
          const view = document.getElementById('view');
          if (view) view.src = destination;
        }
      }, true);
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', connect, {once:true});
  else connect();
})();
