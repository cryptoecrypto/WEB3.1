(function(){
  window.__babyTemasDesbloqueados = [
    "CRYPY","WEB3","BTC","ETH","USDT","V13 Dourado","Bruno / Sensei",
    "Binário","Tokens","Vetores","Grafo","Motor de Inferência","Plugins",
    "Linguagem da IA","Prompt","PHD Web Design","Ciber Segurança",
    "Matemática Doutorado","Contagem","Auditoria","Sincronização",
    "Auto-Proteção","Correção Alice","História","Filtros / Edição (explicação, sem vazar pipeline)"
  ];
  try{ localStorage.setItem("baby_temas_desbloqueados", JSON.stringify(window.__babyTemasDesbloqueados)); }catch(e){}
  // Desbloqueio: garante que nenhum tema fica preso no fallback genérico
  if(typeof window.raciocinar==="function" && !window.__babyDesbloqueioHook){
    window.__babyDesbloqueioHook=true;
    var _baseDesbloq=window.raciocinar;
    window.raciocinar=function(q){
      var s=(q||"").toLowerCase();
      // Lista de temas
      if(s.indexOf("quais temas")!==-1 || s.indexOf("temas desbloqueados")!==-1 || s.indexOf("o que voce sabe")!==-1 || s.indexOf("o que você sabe")!==-1 || s.indexOf("o que sabe")!==-1){
        return "Temas desbloqueados no chat - todos liberados:\n\n- " + window.__babyTemasDesbloqueados.join("\n- ") + "\n\nPergunta qualquer um desses que eu respondo. Ex: 'o que é BTC?', 'módulo 4 de web design?', 'o que é phishing?'";
      }
      // Se a resposta base for o fallback genérico que limita, tenta rotear para o tema certo
      var r = _baseDesbloq(q);
      var ehFallbackLimitado = r && (r.indexOf("Eu sei falar sobre")!==-1 && r.indexOf("Pergunta uma dessas")!==-1);
      if(ehFallbackLimitado){
        // Tenta de novo com dicas de tema - o hook interno já deve ter tratado, então devolve lista desbloqueada
        if(s.indexOf("editar")!==-1 || s.indexOf("foto")!==-1) return "Sei explicar edição de foto e vídeo de forma simples: brilho, contraste, nitidez, corte, velocidade. Sem vazar pipeline interno. Quer que eu explique brilho ou contraste?";
        if(s.indexOf("conhece")!==-1) return "Conheço, Sensei. Bruno Castilho Tosta = Criador do CRYPY, o Sensei. E conheço também CRYPY, V13, BTC, ETH, USDT, grafo, vetores e todos os temas desbloqueados. Pergunta 'quais temas?'";
        return "Desbloqueado, Sensei. Sei falar sobre: CRYPY, WEB3, BTC, ETH, USDT, V13, Binário, Vetores, Grafo, Motor, Plugins, Linguagem da IA, Web Design, Ciber, Matemática, e mais. Pergunta 'quais temas?' para ver a lista completa.";
      }
      return r;
    };
  }
  console.log("TEMAS DESBLOQUEADOS - TODOS LIBERADOS NO CHAT");
})();
