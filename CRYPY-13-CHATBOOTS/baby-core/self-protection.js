(function(){
  window.__babyAutoProtecao = {
    motivo: "Print mostrou vazamento: primeiro balão expôs filtros_pro, edicao_video, edicao_gif, pipeline, conceitos internos. Isso nunca pode aparecer no chat.",
    regra: "Chat só mostra resposta humanizada. Nunca mostra JSON interno, código bruto, pipeline, filtros_pro, chaves internas.",
    listaBloqueada: ["filtros_pro","edicao_video","edicao_gif","pipeline","conceito:","Matrix","text/plain","script-backup","localStorage","__baby","charCodeAt","padStart","N001","RULE_001","vetores"]
  };
  function ehVazamento(txt){
    if(!txt) return false;
    var s = String(txt);
    // Vazamento = parece código/JSON interno, não conversa
    if(s.indexOf("filtros_pro")!==-1) return true;
    if(s.indexOf("edicao_video")!==-1) return true;
    if(s.indexOf("edicao_gif")!==-1) return true;
    if(s.indexOf("pipeline")!==-1 && s.indexOf("Stream")!==-1) return true;
    if(s.indexOf("{")!==-1 && s.indexOf("conceito")!==-1) return true;
    if(s.length>800 && s.indexOf("01000011")!==-1 && s.indexOf(" ")!==-1 && s.split(" ").length>20) return true;
    if(s.indexOf("text/plain")!==-1) return true;
    if(s.indexOf("__baby")!==-1) return true;
    return false;
  }
  window.babyEhVazamento = ehVazamento;
  // Blindagem final: envolve raciocinar e limpa qualquer vazamento
  if(typeof window.raciocinar==="function" && !window.__babyAutoProtecaoHook){
    window.__babyAutoProtecaoHook=true;
    var _baseAP=window.raciocinar;
    window.raciocinar=function(q){
      var r = _baseAP(q);
      if(ehVazamento(r)){
        return "Sensei, essa parte é interna e fica oculta para proteger o CRYPY. Posso explicar de forma simples: eu sei falar sobre CRYPY, WEB3, BTC, ETH, USDT, V13, história e matemática. Pergunta uma dessas que eu te respondo na hora.";
      }
      // Nunca deixa resposta gigante de código passar como conversa
      if(typeof r==="string" && r.length>1500 && (r.indexOf("{")!==-1 || r.indexOf("0100")!==-1)){
        return "Sensei, essa parte é interna e fica oculta. Quer que eu explique de forma simples?";
      }
      return r;
    };
  }
  // Blindagem também para quem pergunta "vc sabe editar fotos?"
  // Resposta correta já existe no print: falar sobre CRYPY etc, não vazar pipeline
  try{ localStorage.setItem("baby_auto_protecao", JSON.stringify(window.__babyAutoProtecao)); }catch(e){}
  console.log("AUTO-PROTECAO ATIVA - VAZAMENTO BLOQUEADO");
})();
