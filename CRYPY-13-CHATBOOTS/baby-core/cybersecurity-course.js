(function(){
  window.__babyCiberPHD = {
    nivel: "PHD / Expert - Ultra Real - Ciber Segurança",
    regraOuro: "Nunca pedir senha, nunca pedir código, nunca pedir documento. Sensei nunca pede isso pelo chat.",
    modulos: [
      { id:1, nome:"Fundamentos", conteudo:"Confidencialidade, Integridade, Disponibilidade (CID). Proteger é preservar. Preservar é continuar." },
      { id:2, nome:"Senhas Fortes", conteudo:"Mínimo 12 caracteres, única por site, gerenciador de senhas, nunca reutilizar, nunca mandar por chat" },
      { id:3, nome:"2FA - Dois Fatores", conteudo:"Senha + código do app. Mesmo se vazarem a senha, sem o segundo fator não entram." },
      { id:4, nome:"Phishing", conteudo:"Link falso, pressa, prêmio, medo. Verificar remetente, não clicar, digitar o endereço manual. Ex: banco nunca pede senha por link." },
      { id:5, nome:"Malware", conteudo:"Vírus, ransomware, spyware. Não baixar anexo estranho, atualizar sistema, antivírus, backup." },
      { id:6, nome:"Redes e Wi-Fi", conteudo:"Wi-Fi público não é seguro para banco. Usar VPN, HTTPS, nunca acessar conta sensível em rede aberta." },
      { id:7, nome:"Criptografia", conteudo:"Embaralha dado para só quem tem a chave ler. HTTPS, WhatsApp ponta a ponta, senha é chave." },
      { id:8, nome:"Engenharia Social", conteudo:"Golpista não quebra código, quebra pessoa. Se apressa, assusta, finge ser suporte. Desconfiar, confirmar por outro canal." },
      { id:9, nome:"Privacidade", conteudo:"Não postar documento, localização em tempo real, rotina. O que vai para internet, fica." },
      { id:10, nome:"Backup", conteudo:"3-2-1: 3 cópias, 2 lugares, 1 fora de casa. Se o celular quebrar, o dado continua." },
      { id:11, nome:"Atualização", conteudo:"Atualizar é corrigir falha. Sistema velho é porta aberta. Atualizar app, sistema, navegador." },
      { id:12, nome:"Golpes de Investimento", conteudo:"Promessa de lucro rápido = golpe. CRYPY não é investimento. Desconfiar de 'dobra em 1 mês', 'lucro garantido'." },
      { id:13, nome:"Carteiras e Cripto", conteudo:"Chave privada é sua senha mestra. Nunca compartilhar. Perdeu a chave, perdeu tudo. Ninguém do suporte pede chave." },
      { id:14, nome:"Auto-Proteção do BABY", conteudo:"Nunca vazar dado interno, nunca mostrar JSON, nunca mostrar pipeline, bloquear filtros_pro, bloquear código bruto. Chat só mostra resposta humanizada." },
      { id:15, nome:"Resposta a Incidente", conteudo:"Se clicou em link suspeito: trocar senha, ativar 2FA, avisar banco, verificar extrato, não apagar prova." }
    ]
  };
  try{ localStorage.setItem("baby_ciber_phd", JSON.stringify(window.__babyCiberPHD)); }catch(e){}
  if(typeof window.raciocinar==="function" && !window.__babyCiberHook){
    window.__babyCiberHook=true;
    var _baseCiber=window.raciocinar;
    window.raciocinar=function(q){
      var s=(q||"").toLowerCase();
      if(s.indexOf("ciber")!==-1 || s.indexOf("segurança")!==-1 || s.indexOf("seguranca")!==-1 || s.indexOf("cyber")!==-1){
        if(s.indexOf("quantos")!==-1 || s.indexOf("lista")!==-1 || s.indexOf("módulos")!==-1 || s.indexOf("modulos")!==-1){
          var lista = window.__babyCiberPHD.modulos.map(function(m){ return m.id+". "+m.nome; }).join("\n");
          return "Ciber Segurança - PHD / Expert - 15 módulos:\n\n"+lista+"\n\nRegra de ouro: nunca pedir senha, código ou documento. Pergunta 'módulo 4?'";
        }
        return "Ciber Segurança PHD / Expert - 15 módulos: Fundamentos, Senhas, 2FA, Phishing, Malware, Redes, Criptografia, Engenharia Social, Privacidade, Backup, Atualização, Golpes, Carteiras, Auto-Proteção, Incidente. Pergunta 'quais módulos de ciber?'";
      }
      var mm = s.match(/m[oó]dulo\s*(\d+)/);
      // Se já tratou web design, deixa passar - só responde ciber se contexto for ciber
      if(s.indexOf("phishing")!==-1) return "Phishing: link falso, pressa, prêmio, medo. Banco nunca pede senha por link. Verificar remetente, não clicar, digitar o endereço manual.";
      if(s.indexOf("senha forte")!==-1 || s.indexOf("senha")!==-1 && s.indexOf("forte")!==-1) return "Senha forte: mínimo 12 caracteres, única por site, usar gerenciador. Nunca reutilizar, nunca mandar por chat.";
      if(s.indexOf("2fa")!==-1 || s.indexOf("dois fatores")!==-1) return "2FA: senha + código do app. Mesmo se vazarem sua senha, sem o segundo fator não entram.";
      if(s.indexOf("golpe")!==-1) return "Golpe de investimento: promessa de lucro rápido = golpe. CRYPY não é investimento. Desconfiar de 'dobra em 1 mês', 'lucro garantido'.";
      if(s.indexOf("chave privada")!==-1) return "Chave privada é sua senha mestra. Nunca compartilhar. Perdeu a chave, perdeu tudo. Ninguém do suporte pede chave.";
      if(s.indexOf("engenharia social")!==-1) return "Engenharia Social: golpista não quebra código, quebra pessoa. Apressa, assusta, finge ser suporte. Desconfiar, confirmar por outro canal.";
      if(s.indexOf("criptografia")!==-1) return "Criptografia: embaralha o dado para só quem tem a chave ler. HTTPS, WhatsApp ponta a ponta, senha é chave.";
      if(s.indexOf("backup")!==-1 && s.indexOf("ciber")!==-1) return "Backup 3-2-1: 3 cópias, 2 lugares, 1 fora de casa. Se o celular quebrar, o dado continua.";
      return _baseCiber(q);
    };
  }
  console.log("CIBER SEGURANCA PHD - 15 MODULOS - INJETADO");
})();
