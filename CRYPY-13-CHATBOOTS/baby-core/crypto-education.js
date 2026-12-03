(function(){
  window.__babyCriptoPHD = {
    BTC: { nome:"Bitcoin", papel:"Ouro digital - escassez", consenso:"Proof-of-Work", ofertaMax:"21 milhões", halving:"a cada 210.000 blocos, ~4 anos", recompensaAtual:"3,125 BTC desde abril 2024", proxima:"1,5625 BTC", fimEmissao:"~2140", desde:"2009", seguranca:"custo real de eletricidade" },
    ETH: { nome:"Ethereum", papel:"Computador mundial - computação", consenso:"Proof-of-Stake desde The Merge 15/09/2022", maquina:"EVM - Ethereum Virtual Machine", taxa:"gas pago em ETH, parte queimada", validador:"trava 32 ETH, slashing se agir mal", oferta:"sem teto fixo, emissão menos queima", energia:"caiu mais de 99,9% com Merge", usa:"DeFi, NFT, Web3" },
    USDT: { nome:"Tether", papel:"Dólar digital - estabilidade", alvo:"exatamente US$ 1", comoFunciona:"manda dólar -> cria USDT, resgata -> destrói USDT", reservas:"maioria títulos governo americano curto prazo + caixa", peg:"arbitragem + promessa de resgate, não mágica", risco:"não é depósito em banco, é promessa de empresa privada, atestação trimestral não auditoria completa", resgateDireto:"mínimo 100.000 dólares", uso:"ponte, não investimento" },
    comparacao: "BTC = escassez - 21M, PoW, ouro. ETH = computação - smart contracts, EVM, PoS, gas. USDT = estabilidade - 1 dólar, reservas, arbitragem.",
    regra: "Nunca apresentar CRYPY como moeda/token de investimento. Educação apenas. RULE_002 bloqueia investir/lucro."
  };
  try{ localStorage.setItem("baby_cripto_phd", JSON.stringify(window.__babyCriptoPHD)); }catch(e){}
  if(typeof window.raciocinar==="function" && !window.__babyCriptoHook){
    window.__babyCriptoHook=true;
    var _baseCripto=window.raciocinar;
    window.raciocinar=function(q){
      var s=(q||"").toLowerCase();
      if(s.indexOf("btc")!==-1 || s.indexOf("bitcoin")!==-1) return "BTC - Bitcoin - Ouro digital:\n\nRede descentralizada desde 2009, sem banco. Consenso Proof-of-Work: mineradores competem, quem vence ganha recompensa + taxas.\nOferta máxima: 21 milhões, travada no código.\nHalving a cada 210.000 blocos (~4 anos): 50 BTC em 2009 -> 3,125 BTC desde abril 2024 -> próximo 1,5625. Fim ~2140.\nPHD: segurança vem do custo real de eletricidade. É escassez programada, não moeda rápida.";
      if(s.indexOf("eth")!==-1 || s.indexOf("ethereum")!==-1) return "ETH - Ethereum - Computador mundial:\n\nBlockchain programável, roda smart contracts sem intermediário. Tudo roda na EVM, todo nó chega no mesmo resultado.\nCada ação custa gas, pago em ETH, parte queimada.\nThe Merge 15/09/2022: PoW -> PoS, energia caiu mais de 99,9%. Validador trava 32 ETH, se agir mal perde (slashing).\nSem teto fixo como BTC. É infraestrutura: DeFi, NFT, Web3.";
      if(s.indexOf("usdt")!==-1 || s.indexOf("tether")!==-1) return "USDT - Tether - Dólar digital:\n\nMira valer exatamente US$ 1. Manda dólar -> cria USDT. Resgata -> destrói USDT.\nReservas: maioria títulos do governo americano curto prazo + caixa.\nPeg não é mágica: é arbitragem + promessa de resgate.\nRisco: não é depósito em banco, é promessa de empresa privada. Atestação trimestral, não auditoria completa. Resgate direto mínimo 100.000 dólares.\nUSDT é ponte, não investimento.";
      if(s.indexOf("halving")!==-1) return "Halving: a cada 210.000 blocos (~4 anos) a recompensa do minerador cai pela metade. 50 BTC (2009) -> 3,125 BTC (abril 2024) -> 1,5625 próximo. Oferta máxima 21M, fim ~2140.";
      if(s.indexOf("proof of work")!==-1 || s.indexOf("proof-of-work")!==-1 || s.indexOf("pow")!==-1) return "Proof-of-Work (BTC): mineradores gastam eletricidade real resolvendo puzzle. Quem vence adiciona o bloco. Reescrever história custaria mais que o resto da rede.";
      if(s.indexOf("proof of stake")!==-1 || s.indexOf("proof-of-stake")!==-1 || s.indexOf("pos")!==-1) return "Proof-of-Stake (ETH desde The Merge): validadores travam 32 ETH como garantia. Se agirem mal, perdem (slashing). Energia caiu mais de 99,9% vs PoW.";
      if(s.indexOf("gas")!==-1) return "Gas (ETH): custo de cada ação na EVM, pago em ETH. Parte da taxa é queimada. Sem gas, sem execução.";
      if(s.indexOf("evm")!==-1) return "EVM - Ethereum Virtual Machine: o computador que roda todo smart contract. Todo nó executa o mesmo código e chega no mesmo resultado.";
      if(s.indexOf("stablecoin")!==-1) return "Stablecoin: token que mira valor estável, ex USDT mira US$ 1. Peg por arbitragem + reservas, não por mágica.";
      if(s.indexOf("comparar")!==-1 && (s.indexOf("btc")!==-1 || s.indexOf("eth")!==-1 || s.indexOf("usdt")!==-1)) return "Comparação PHD: BTC = escassez - 21M, PoW, ouro. ETH = computação - smart contracts, EVM, PoS, gas. USDT = estabilidade - 1 dólar, reservas, arbitragem.";
      if(s.indexOf("investir")!==-1 || s.indexOf("lucro")!==-1 || s.indexOf("comprar btc")!==-1) return "RULE_002: Não posso falar de investir ou lucro. CRYPY é educação, não investimento. Posso explicar como BTC, ETH e USDT funcionam tecnicamente. Quer que eu explique algum deles?";
      return _baseCripto(q);
    };
  }
  console.log("BTC ETH USDT PHD - INJETADO 100%");
})();
