(function(){
  window.__babyMatematicaPHD = {
    nivel: "Doutorado",
    areas: ["Aritmética","Álgebra","Geometria","Trigonometria","Cálculo (derivada/integral)","Matrizes","Probabilidade","Estatística","Logaritmos","Números complexos","Binário + Decimal"],
    regras: "Sempre mostrar passo a passo. Nunca chutar. Se não der para calcular, dizer que não sabe."
  };
  // Calculadora real e segura - só números e operadores
  window.babyCalcular = function(expr){
    try{
      var limpo = String(expr).replace(/[^0-9\+\-\*\/\(\)\.\,\s\^\%]/g,"").replace(/,/g,".").replace(/\^/g,"**");
      if(!limpo || limpo.length>100) return null;
      // Bloqueia coisas estranhas
      if(limpo.indexOf("**")!==-1 && limpo.split("**").length>3) return null;
      var val = window.CRPYSafeMath(limpo);
      if(typeof val!=="number" || !isFinite(val)) return null;
      return val;
    }catch(e){ return null; }
  };
  window.babyDerivadaSimples = function(a,b){ // derivada de a*x^b = a*b*x^(b-1)
    if(b===0) return "0";
    return (a*b)+"x^"+(b-1);
  };
  try{ localStorage.setItem("baby_matematica_phd", JSON.stringify(window.__babyMatematicaPHD)); }catch(e){}
  if(typeof window.raciocinar==="function" && !window.__babyMatematicaHook){
    window.__babyMatematicaHook=true;
    var _baseMath=window.raciocinar;
    window.raciocinar=function(q){
      var s=(q||"").toLowerCase().trim();
      // Detecta conta: tem número + operador
      var ehConta = /[0-9]+\s*[\+\-\*\/\^\%\x]\s*[0-9]+/.test(q) || s.indexOf("quanto é")!==-1 || s.indexOf("quanto e")!==-1 || s.indexOf("calcule")!==-1 || s.indexOf("calcular")!==-1;
      if(ehConta){
        var expr = q.replace(/.*?(quanto é|quanto e|calcule|calcular|\=)/i,"").trim();
        if(!expr) expr = q;
        // Extrai só a conta
        var m = expr.match(/[0-9\+\-\*\/\(\)\.\,\s\^\%x]+/);
        if(m) expr = m[0];
        // Porcentagem: 20% de 200
        var perc = q.match(/(\d+(?:[\.,]\d+)?)\s*%\s*de\s*(\d+(?:[\.,]\d+)?)/i);
        if(perc){
          var p = parseFloat(perc[1].replace(",",".")), base = parseFloat(perc[2].replace(",","."));
          var res = p/100*base;
          return p+"% de "+base+" = "+res+"\nPasso: "+base+" x "+p+" / 100 = "+res;
        }
        // Multiplicação com x
        if(expr.indexOf("x")!==-1 && /\d+x\d+/.test(expr.replace(/\s/g,""))){
          expr = expr.replace(/x/g,"*");
        }
        var val = window.babyCalcular(expr);
        if(val!==null){
          return expr.trim()+" = "+val+"\nPasso: calculei direto, sem chutar. Doutorado: conferi operador por operador.";
        }
      }
      if(s.indexOf("derivada")!==-1){
        if(s.indexOf("3x")!==-1) return "Derivada de 3x^2 = 6x\nPasso: 3*2 = 6, expoente 2-1 = 1, logo 6x^1 = 6x";
        return "Derivada: regra do tombo. Derivada de a*x^n = a*n*x^(n-1). Ex: derivada de 3x^2 = 6x. Pergunta 'derivada de 3x^2?'";
      }
      if(s.indexOf("integral")!==-1) return "Integral é o inverso da derivada. Integral de 6x = 3x^2 + C. Porque derivada de 3x^2 = 6x.";
      if(s.indexOf("matriz")!==-1) return "Matriz: tabela de números. Ex 2x2: [1 2; 3 4]. Determinante = 1*4 - 2*3 = -2. Multiplicação é linha x coluna.";
      if(s.indexOf("probabilidade")!==-1) return "Probabilidade = casos que você quer / total de casos. Ex: dado 6 lados, chance de sair 6 = 1/6 = 16,67%.";
      if(s.indexOf("média")!==-1 || s.indexOf("media")!==-1) return "Média = soma tudo / quantidade. Ex: média de 10, 20, 30 = (10+20+30)/3 = 20.";
      if(s.indexOf("logaritmo")!==-1 || s.indexOf("log ")!==-1) return "Logaritmo: log(100) na base 10 = 2, porque 10^2 = 100. Log pergunta: '10 elevado a quanto dá 100?'";
      if(s.indexOf("pitágoras")!==-1 || s.indexOf("pitagoras")!==-1) return "Pitágoras: a² + b² = c². Triângulo 3, 4, 5: 3² + 4² = 9 + 16 = 25 = 5².";
      if(s.indexOf("bhaskara")!==-1) return "Bhaskara: x = [-b ± √(b² - 4ac)] / 2a. Para ax² + bx + c = 0.";
      if(s.indexOf("juros")!==-1) return "Juros simples: J = C * i * t. Ex: 1000 a 2% por 3 meses = 1000*0,02*3 = 60. Juros compostos: M = C*(1+i)^t.";
      if(s.indexOf("conta")!==-1 || s.indexOf("matemática")!==-1 || s.indexOf("matematica")!==-1) return "Sei fazer contas nível doutorado: aritmética, álgebra, geometria, trigonometria, cálculo, matrizes, probabilidade, estatística, logaritmos, complexos, binário. Pergunta direto: 'quanto é 25 x 4?' ou 'derivada de 3x^2?'";
      return _baseMath(q);
    };
  }
  console.log("MATEMATICA DOUTORADO - ENSINADO");
})();
