/* WEB3.1 · DATA HUB — fonte compartilhada de cotações públicas.
 * CoinGecko Public API; sem chaves no navegador. Cache local e eventos entre páginas.
 */
(function () {
  "use strict";
  if (window.CRYPY_DATA_HUB) return;
  var COINS = [
    { id:"bitcoin", symbol:"BTC", name:"Bitcoin" },
    { id:"ethereum", symbol:"ETH", name:"Ethereum" },
    { id:"tether", symbol:"USDT", name:"Tether" },
    { id:"binancecoin", symbol:"BNB", name:"BNB" },
    { id:"shiba-inu", symbol:"SHIB", name:"Shiba Inu" },
    { id:"internet-computer", symbol:"ICP", name:"Internet Computer" }
  ];
  var KEY="crypy.data-hub.prices.v1";
  var URL="https://api.coingecko.com/api/v3/simple/price?ids="+COINS.map(function(c){return c.id;}).join(",")+"&vs_currencies=usd%2Cbrl&include_24hr_change=true&include_last_updated_at=true";
  var snapshot=null, updatedAt=null, status="initializing", timer=null, retry=60000, busy=null;
  function emit(){ window.dispatchEvent(new CustomEvent("crypy:data-updated",{detail:{prices:snapshot,updatedAt:updatedAt,status:status}})); }
  function cacheRead(){
    try { var v=JSON.parse(localStorage.getItem(KEY)||"null"); if(v&&v.prices){snapshot=v.prices;updatedAt=v.updatedAt||null;status="cache";} } catch(e){}
  }
  function cacheWrite(){
    try { localStorage.setItem(KEY,JSON.stringify({prices:snapshot,updatedAt:updatedAt})); } catch(e){}
  }
  function schedule(ms){ if(timer)clearTimeout(timer);timer=setTimeout(refresh,ms); }
  function refresh(){
    if(busy)return busy;
    if(!navigator.onLine){status="offline";emit();schedule(retry);return Promise.resolve(snapshot);}
    busy=fetch(URL,{cache:"no-store",headers:{accept:"application/json"}})
      .then(function(r){if(!r.ok)throw new Error("CoinGecko HTTP "+r.status);return r.json();})
      .then(function(data){
        var complete={};
        COINS.forEach(function(c){
          var q=data[c.id];
          if(!q||typeof q.usd!=="number"||typeof q.brl!=="number")throw new Error("Cotação ausente: "+c.symbol);
          complete[c.id]=q;
        });
        snapshot=complete;
        var stamps=COINS.map(function(c){return complete[c.id].last_updated_at;}).filter(Boolean);
        updatedAt=stamps.length?Math.min.apply(Math,stamps)*1000:Date.now();
        status="live";retry=60000;cacheWrite();emit();schedule(60000);return snapshot;
      })
      .catch(function(err){status=snapshot?"stale":"error";emit();retry=Math.min(300000,Math.max(60000,retry*2));schedule(retry);if(window.console&&console.warn)console.warn("[CRYPY data hub]",err);return snapshot;})
      .finally(function(){busy=null;});
    return busy;
  }
  cacheRead();
  window.CRYPY_DATA_HUB={
    coins:COINS,
    getSnapshot:function(){return {prices:snapshot,updatedAt:updatedAt,status:status};},
    refresh:refresh
  };
  emit();
  refresh();
  window.addEventListener("online",refresh);
})();
