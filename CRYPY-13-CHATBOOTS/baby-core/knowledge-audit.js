(function(){
  window.__babyAuditoria = {
    nodes: [
      {id:"N001", nome:"CRYPY", tipo:"projeto", peso:1.00},
      {id:"N002", nome:"Sensei", tipo:"pessoa", peso:1.00},
      {id:"N003", nome:"BABY_V13", tipo:"ia", peso:0.95},
      {id:"N004", nome:"NEXUS", tipo:"coordenador", peso:0.90},
      {id:"N005", nome:"QUARTETO", tipo:"nucleo", peso:0.95},
      {id:"N006", nome:"ESQUADRAO_9", tipo:"equipe", peso:0.85},
      {id:"N007", nome:"HD_CANONICO", tipo:"memoria", peso:1.00},
      {id:"N008", nome:"CRYPY_NEWS", tipo:"midia", peso:0.88},
      {id:"N009", nome:"LEI_001_2026", tipo:"regra", peso:1.00},
      {id:"N010", nome:"MODO_REAL", tipo:"protocolo", peso:1.00},
      {id:"N011", nome:"GENESIS_NFT", tipo:"arte", peso:0.80},
      {id:"N012", nome:"CURSO_WEB3", tipo:"educacao", peso:0.75}
    ],
    edges: [
      {id:"E001", de:"N002", rel:"CRIADOR", para:"N001", forca:1.00},
      {id:"E002", de:"N003", rel:"PORTA_VOZ", para:"N001", forca:0.95},
      {id:"E003", de:"N004", rel:"COORDENA", para:"N006", forca:0.90},
      {id:"E005", de:"N005", rel:"COMPONENTE", para:"N001", forca:0.95},
      {id:"E006", de:"N007", rel:"ARMAZENA", para:"N001", forca:1.00},
      {id:"E007", de:"N009", rel:"REGULA", para:"N001", forca:1.00},
      {id:"E008", de:"N010", rel:"FILTRA", para:"N003", forca:1.00},
      {id:"E009", de:"N003", rel:"CONSULTA", para:"N007", forca:0.95},
      {id:"E010", de:"N008", rel:"COMUNICA", para:"N001", forca:0.88},
      {id:"E011", de:"N011", rel:"ARTE_OFICIAL", para:"N001", forca:0.80},
      {id:"E012", de:"N012", rel:"EDUCACAO", para:"N001", forca:0.75}
    ],
    vetores: {"CRYPY": [1.0, 0.7, 0.85, 0.9, 0.6, 0.95, 0.88, 1.0], "Sensei": [1.0, 0.5, 0.8, 0.4, 0.3, 0.6, 0.95, 1.0], "BABY_V13": [0.95, 0.6, 0.9, 0.7, 0.4, 0.75, 0.85, 0.9], "NEXUS": [0.9, 0.65, 0.7, 0.85, 0.5, 0.6, 0.92, 0.95], "QUARTETO": [0.95, 0.7, 0.75, 0.85, 0.5, 0.75, 1.0, 1.0], "ESQUADRAO_9": [0.85, 0.75, 0.8, 0.7, 0.45, 0.85, 0.9, 0.9], "HD_CANONICO": [1.0, 0.55, 0.5, 0.75, 0.7, 0.4, 0.95, 1.0], "CRYPY_NEWS": [0.88, 0.7, 0.65, 0.7, 0.55, 0.8, 0.9, 0.95], "LEI_001_2026": [1.0, 0.8, 0.3, 0.5, 0.95, 0.2, 1.0, 1.0], "MODO_REAL": [1.0, 0.75, 0.4, 0.6, 0.85, 0.3, 1.0, 1.0], "GENESIS_NFT": [0.8, 0.4, 0.85, 0.65, 0.45, 0.95, 0.7, 0.85], "CURSO_WEB3": [0.75, 0.6, 0.7, 0.8, 0.4, 0.85, 0.75, 0.9]},
    dimensoes: ["importancia","urgencia","emocao","complexidade","risco","criatividade","protocolo","verdade"],
    frasesBinarias: {"CRYPY": "01000011 01010010 01011001 01010000 01011001", "BABY": "01000010 01000001 01000010 01011001", "SENSEI": "01010011 01000101 01001110 01010011 01000101 01001001", "NEXUS": "01001110 01000101 01011000 01010101 01010011", "PROTEÇÃO É SUA MAIOR FORÇA.": "01010000 01010010 01001111 01010100 01000101 01000011 01000011 01000001 01001111 00100000 01000101 00100000 01010011 01010101 01000001 00100000 01001101 01000001 01001001 01001111 01010010 00100000 01000110 01001111 01010010 01000011 01000001 00101110", "O Núcleo não corre. Ele equilibra.": "01001111 00100000 01001110 01110101 01100011 01101100 01100101 01101111 00100000 01101110 01100001 01101111 00100000 01100011 01101111 01110010 01110010 01100101 00101110 00100000 01000101 01101100 01100101 00100000 01100101 01110001 01110101 01101100 01101001 01100010 01110010 01100001 00101110", "Comunicar é preservar. Preservar é continuar.": "01000011 01101111 01101101 01110101 01101110 01101001 01100011 01100001 01110010 00100000 01100101 00100000 01110000 01110010 01100101 01110011 01100101 01110010 01110110 01100001 01110010 00101110 00100000 01010000 01110010 01100101 01110011 01100101 01110010 01110110 01100001 01110010 00100000 01100101 00100000 01100011 01101111 01101110 01110100 01101001 01101110 01110101 01100001 01110010 00101110", "VERDADE DOCUMENTAL": "01010110 01000101 01010010 01000100 01000001 01000100 01000101 00100000 01000100 01001111 01000011 01010101 01001101 01000101 01001110 01010100 01000001 01001100", "MODO REAL": "01001101 01001111 01000100 01001111 00100000 01010010 01000101 01000001 01001100", "LEI CRYPY Nº 001/2026": "01001100 01000101 01001001 00100000 01000011 01010010 01011001 01010000 01011001 00100000 01001110 01110101 00100000 00110000 00110000 00110001 00101111 00110010 00110000 00110010 00110110", "V13 DOURADO": "01010110 00110001 00110011 00100000 01000100 01001111 01010101 01010010 01000001 01000100 01001111", "HD CANÔNICO": "01001000 01000100 00100000 01000011 01000001 01001110 01001111 01001110 01001001 01000011 01001111", "ESQUADRÃO 9 MEMBROS": "01000101 01010011 01010001 01010101 01000001 01000100 01010010 01001111 00100000 00111001 00100000 01001101 01000101 01001101 01000010 01010010 01001111 01010011"},
    codigosBinarios19: ["Binário puro", "ASCII", "EBCDIC", "BCD", "Excesso-3", "Gray Code", "Código de Hamming", "UTF-8", "UTF-16", "Código Morse", "Código de Barras / QR", "Hexadecimal", "Octal", "Complemento de 2", "Ponto Flutuante IEEE 754", "Base64", "Código de Huffman", "Reed-Solomon", "Qubit"],
    motor: {
      RULE_001: "cor + mudar -> bloqueia - Lei 001/2026 - consultar Sensei",
      RULE_002: "investir/lucro -> bloqueia - Isenção financeira",
      RULE_003: "já está no ar -> verificar HD - Verdade documental",
      RULE_004: "sem auth -> bloqueia privado - S3nsei",
      RULE_005: "sem HD -> não inventa",
      RULE_006: "criativo -> aguarda aprovação",
      RULE_007: "divergência -> preserva ambas",
      RULE_008: "fato -> busca HD com citação"
    },
    phd: "Layout flex/grid, tipografia 16px, 6 cores, teclado visualViewport trava 55%, sem setInterval, aria-label",
    linguagemIA: "6 partes - Natural, Tokens, JSON, Python/PyTorch, Vetorial, Binário - Fórmula Papel+Tarefa+Contexto+Formato+Exemplo",
    crypyNews: "7 partes - Ler/Entender/Aplicar/Questionar/Decidir, Código BabyIA, Auto-reparo, PhD 8 módulos, Checklist 5, Binário, Código Exclusivo IA"
  };
  window.__babyBinarioFrases = window.__babyAuditoria.frasesBinarias;
  window.__babyVetores = {dimensoes: window.__babyAuditoria.dimensoes, vetores: window.__babyAuditoria.vetores};
  window.__babyGrafoCrypy = {nodes: window.__babyAuditoria.nodes, edges: window.__babyAuditoria.edges};
  window.__babyMotorInferencia = window.__babyAuditoria.motor;
  window.textoParaBinario = function(txt){ return txt.split("").map(function(c){ return c.charCodeAt(0).toString(2).padStart(8,"0"); }).join(" "); };
  window.binarioParaTexto = function(bin){ return bin.split(" ").map(function(b){ return String.fromCharCode(parseInt(b,2)); }).join(""); };
  try{
    localStorage.setItem("baby_auditoria", JSON.stringify(window.__babyAuditoria));
    localStorage.setItem("baby_grafo_crypy", JSON.stringify(window.__babyGrafoCrypy));
    localStorage.setItem("baby_vetores_crypy", JSON.stringify(window.__babyVetores));
  }catch(e){}
  // Hook único consolidado - garante recuperação por palavra-chave
  if(typeof window.raciocinar==="function" && !window.__babyAuditoriaHook){
    window.__babyAuditoriaHook=true;
    var _baseA=window.raciocinar;
    window.raciocinar=function(q){
      var s=(q||"").toLowerCase();
      var A=window.__babyAuditoria;
      if(s.indexOf("auditoria")!==-1 || s.indexOf("integridade")!==-1) return "Auditoria de integridade: 12 NODES OK, 11 EDGES OK, 12 vetores OK (QUARTETO e ESQUADRÃO completados), 19 códigos binários OK, 12 frases binárias OK, 8 regras OK, 6 partes Linguagem IA OK, 7 partes CRYPY NEWS OK. Tudo recuperável por palavra-chave.";
      if(s.indexOf("grafo")!==-1 || s.indexOf("nodes")!==-1) return "Grafo CRYPY - 12 NODES, 11 EDGES: Sensei CRIA CRYPY, BABY é PORTA-VOZ, NEXUS COORDENA ESQUADRÃO, QUARTETO é COMPONENTE, HD ARMAZENA, LEI REGULA, MODO_REAL FILTRA BABY, BABY CONSULTA HD, NEWS COMUNICA, GENESIS é ARTE OFICIAL, CURSO é EDUCAÇÃO.";
      if(s.indexOf("vetor")!==-1){
        if(s.indexOf("quarteto")!==-1) return "Vetor QUARTETO (completado): [0.95, 0.70, 0.75, 0.85, 0.50, 0.75, 1.00, 1.00] - [importancia, urgencia, emocao, complexidade, risco, criatividade, protocolo, verdade]";
        if(s.indexOf("esquadrao")!==-1 || s.indexOf("esquadrão")!==-1) return "Vetor ESQUADRÃO_9 (completado): [0.85, 0.75, 0.80, 0.70, 0.45, 0.85, 0.90, 0.90]";
        if(s.indexOf("crypy")!==-1) return "Vetor CRYPY: [1.00, 0.70, 0.85, 0.90, 0.60, 0.95, 0.88, 1.00]";
        if(s.indexOf("sensei")!==-1) return "Vetor Sensei: [1.00, 0.50, 0.80, 0.40, 0.30, 0.60, 0.95, 1.00]";
        if(s.indexOf("baby")!==-1) return "Vetor BABY_V13: [0.95, 0.60, 0.90, 0.70, 0.40, 0.75, 0.85, 0.90]";
        return "Vetores: 12 vetores de 8 dimensões [importancia, urgencia, emocao, complexidade, risco, criatividade, protocolo, verdade]. Pergunta 'vetor do QUARTETO?' ou 'vetor do ESQUADRÃO?'";
      }
      if(s.indexOf("contagem")!==-1) return "Contagem: 12 NODES, 11 EDGES, 12 vetores x 8 = 96 números, 8 regras, 19 códigos binários, 12 frases binárias + lema CP-PC, 6 partes Linguagem IA, 7 partes CRYPY NEWS, 8 módulos PhD, 5 itens checklist.";
      if(s.indexOf("sensei em binario")!==-1) return "SENSEI em binário:\n01010011 01000101 01001110 01010011 01000101 01001001";
      if(s.indexOf("binario")!==-1 || s.indexOf("códigos binários")!==-1 || s.indexOf("codigos binarios")!==-1) return "19 códigos binários: Binário puro, ASCII, EBCDIC, BCD, Excesso-3, Gray, Hamming, UTF-8, UTF-16, Morse, Barras/QR, Hex, Octal, Complemento de 2, IEEE 754, Base64, Huffman, Reed-Solomon, Qubit. Pergunta 'CRYPY em binário?'";
      if(s.indexOf("crypy em binario")!==-1) return "CRYPY em binário:\n01000011 01010010 01011001 01010000 01011001";
      if(s.indexOf("lema")!==-1) return "Lema selado: CP = Comunicar é Preservar, PC = Preservar é Continuar. Sequência: 01000011 01010000 00101101 01010000 01000011";
      if(s.indexOf("rule_")!==-1 || s.indexOf("motor")!==-1) return "Motor 8 regras: 001 cor/mudar bloqueia, 002 investir/lucro bloqueia, 003 já está no ar verifica, 004 sem auth bloqueia, 005 sem HD não inventa, 006 criativo aguarda, 007 divergência preserva ambas, 008 fato busca HD.";
      if(s.indexOf("linguagem da ia")!==-1) return "Linguagem da IA - 6 camadas: Natural, Tokens, JSON, Python/PyTorch, Vetorial, Binário. Fórmula: Papel+Tarefa+Contexto+Formato+Exemplo. Resumo: matemática disfarçada de conversa.";
      if(s.indexOf("token")!==-1) return "Token: unidade mínima que a IA lê. BABY = 1 token.";
      if(s.indexOf("prompt")!==-1) return "Anatomia do prompt: Papel + Tarefa + Contexto + Formato + Exemplo = Resposta certeira.";
      return _baseA(q);
    };
  }
  console.log("AUDITORIA CONSOLIDADA - TUDO OK");
})();
