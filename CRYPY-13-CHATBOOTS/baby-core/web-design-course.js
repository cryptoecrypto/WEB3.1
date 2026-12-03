(function(){
  window.__babyWebDesignPHD = {
    nivel: "PHD / Expert - Ultra Real",
    modulos: [
      { id:1, nome:"HTML Semântico", conteudo:"DOCTYPE, lang pt-BR, head, meta viewport, header/nav/main/section/footer, aria, alt, hierarquia H1-H3" },
      { id:2, nome:"CSS Fundamentos", conteudo:"Seletores, box-model, display, position, flexbox, grid, variáveis, especificidade" },
      { id:3, nome:"CSS Avançado", conteudo:"Variáveis --cor, clamp(), calc(), grid 12 colunas, container queries, animações leves" },
      { id:4, nome:"Responsivo Mobile-First", conteudo:"Projetar para 320px primeiro, media queries, visualViewport para teclado, toque mínimo 44px" },
      { id:5, nome:"Tipografia", conteudo:"Hierarquia H1>H2>H3>corpo>legenda, 16px mínimo para input, monospace para código, sans para UI, line-height 1.5" },
      { id:6, nome:"Cor e Contraste", conteudo:"RGB, HSL, harmonia complementar/análoga, contraste WCAG 4.5:1, 6 cores máximo, verde CRYPY #00ff88" },
      { id:7, nome:"Layout e Grid", conteudo:"Flex para linha, Grid para mapa, 12 colunas, gap, alinhamento, não empilhar fixed" },
      { id:8, nome:"JavaScript Fundamentos", conteudo:"Variáveis, funções, eventos, DOM, localStorage, JSON" },
      { id:9, nome:"JavaScript Avançado", conteudo:"Module pattern, async, IntersectionObserver, visualViewport, debounce, sem setInterval para layout" },
      { id:10, nome:"Acessibilidade A11y", conteudo:"aria-label, role=log, foco visível, teclado Tab/Escape, contraste, alt, leitor de tela" },
      { id:11, nome:"UX - Experiência", conteudo:"Usuário primeiro, 3 cliques para tudo, feedback imediato, erro amigável, não esconder botão" },
      { id:12, nome:"UI - Interface", conteudo:"Botão visível, hierarquia visual, espaço branco, consistência, estado hover/active/disabled" },
      { id:13, nome:"Performance", conteudo:"Carrega rápido, imagem leve, sem animação pesada, sem setInterval, lazy loading, text/plain para dado oculto" },
      { id:14, nome:"SEO", conteudo:"Title, description, OG tags, semântico, alt, performance, mobile-friendly" },
      { id:15, nome:"Design System", conteudo:"Variáveis, componentes, botões, cards, cores, tipografia - tudo reutilizável, sem reinventar" },
      { id:16, nome:"Animações", conteudo:"Só o necessário, transition 0.15s, transform, nunca animar layout inteiro, respeitar prefers-reduced-motion" },
      { id:17, nome:"Formulários", conteudo:"Label, input 16px, placeholder não é label, erro claro, botão enviar visível" },
      { id:18, nome:"Debug e Auto-Reparo", conteudo:"Diagnóstico -> Identificar -> Corrigir -> Validar, console.log, inspecionar, testar no celular real" },
      { id:19, nome:"Publicação", conteudo:"Testar no celular, testar teclado, testar sem internet, validar HTML, validar contraste" },
      { id:20, nome:"Ética e Modo Real", conteudo:"Não inventar dado, não prometer o que não existe, MODO REAL, Regra 22, Lei 001/2026" }
    ]
  };
  try{ localStorage.setItem("baby_webdesign_phd", JSON.stringify(window.__babyWebDesignPHD)); }catch(e){}
  if(typeof window.raciocinar==="function" && !window.__babyWebDesignHook){
    window.__babyWebDesignHook=true;
    var _baseWeb=window.raciocinar;
    window.raciocinar=function(q){
      var s=(q||"").toLowerCase();
      if(s.indexOf("web design")!==-1 || s.indexOf("curso web")!==-1 || s.indexOf("curso de web")!==-1){
        if(s.indexOf("quantos")!==-1 || s.indexOf("lista")!==-1 || s.indexOf("módulos")!==-1 || s.indexOf("modulos")!==-1){
          var lista = window.__babyWebDesignPHD.modulos.map(function(m){ return m.id+". "+m.nome; }).join("\n");
          return "Curso Web Design Ultra Real - PHD / Expert - 20 módulos:\n\n"+lista+"\n\nPergunta 'o que é o módulo X?' ex: 'módulo 4?'";
        }
        return "Curso Web Design Ultra Real - PHD / Expert - 20 módulos: HTML, CSS, Responsivo, Tipografia, Cor, Layout, JS, Acessibilidade, UX, UI, Performance, SEO, Design System, Animações, Formulários, Debug, Publicação, Ética. Pergunta 'quais módulos?'";
      }
      var mm = s.match(/m[oó]dulo\s*(\d+)/);
      if(mm){
        var id = parseInt(mm[1],10);
        var mod = window.__babyWebDesignPHD.modulos.find(function(x){ return x.id===id; });
        if(mod) return "Módulo "+mod.id+" - "+mod.nome+" (PHD / Expert):\n"+mod.conteudo;
      }
      if(s.indexOf("flex")!==-1 && s.indexOf("grid")!==-1) return "Flex vs Grid - PHD: Flex para linha (chat, barra). Grid para mapa (12 colunas, cards). Flex alinha, Grid organiza. No BABY: chat usa flex, mapa usa grid.";
      if(s.indexOf("mobile-first")!==-1 || s.indexOf("mobile first")!==-1) return "Mobile-First: projetar para 320px primeiro, depois subir. Teclado com visualViewport, toque mínimo 44px, input 16px para não dar zoom.";
      if(s.indexOf("contraste")!==-1) return "Contraste WCAG 4.5:1 mínimo. Texto claro em fundo escuro. No CRYPY: verde #00ff88 em preto passa. Nunca cinza claro em branco.";
      if(s.indexOf("design system")!==-1) return "Design System: variáveis, componentes reutilizáveis, botões, cards, cores, tipografia. Não reinventar cada tela. No CRYPY: 6 cores, 1 fonte UI, 1 fonte código.";
      if(s.indexOf("performance")!==-1) return "Performance PHD: carrega rápido, sem animação pesada, sem setInterval para layout, lazy loading, dado oculto como text/plain, imagem leve.";
      if(s.indexOf("acessibilidade")!==-1) return "Acessibilidade: aria-label, role=log, foco visível verde, Tab/Escape, alt, contraste 4.5:1. Todo mundo usa, não só quem tem deficiência.";
      if(s.indexOf("seo")!==-1) return "SEO: title, description, OG tags, HTML semântico, alt, performance, mobile-friendly. Google lê o que o usuário vê.";
      if(s.indexOf("ux")!==-1) return "UX: usuário primeiro. 3 cliques para tudo, feedback imediato, erro amigável, botão nunca escondido. Se o usuário trava, o design falhou.";
      return _baseWeb(q);
    };
  }
  console.log("CURSO WEB DESIGN ULTRA REAL - 20 MODULOS - PHD EXPERT");
})();
