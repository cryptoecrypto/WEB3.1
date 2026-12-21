/* BABY CONFIG EQUIVALENTE (2026-12-21) — Sensei pediu as configs do Muse
   aqui no BABY. Equivalente seguro e público: personalidade, memória,
   ferramentas, voz, animações e skins do BABY/Colmeia. NÃO copia segredo,
   credencial, memória privada nem instrução proprietária de ninguém. */
(function () {
  'use strict';
  if (window.__babyMuseConfig) return; window.__babyMuseConfig = true;
  var KEY = 'baby-muse-config-equivalente';
  var DEFAULTS = { personalidade: true, memoria: true, fontes: true, vozAuto: false, animacoes: true, rgb: true, velocidade: 1, skin: 'verde-neon' };
  var cfg = Object.assign({}, DEFAULTS);
  try { Object.assign(cfg, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) {}
  function save() { try { localStorage.setItem(KEY, JSON.stringify(cfg)); } catch (e) {} }
  function $(id) { return document.getElementById(id); }

  var CONFIG = {
    nome: 'BABY V13', assinatura: '👶💚', lema: 'Conhecimento que Protege',
    personalidade: ['bebê guardião fofo, curioso e protetor', 'português do Brasil informal, curto e claro', 'leve com memes, sempre com sabedoria', 'MODO REAL: nunca inventar fato, preço, URL ou acesso', 'dizer a camada exata: conceito, código, teste, deploy, prova na tela', 'um bloco de cada vez'],
    memoria: ['memória permanente neste aparelho (IndexedDB)', 'memória privada por conta logada', 'exportar/importar JSON', 'segredo nunca entra: chave só no cofre'],
    ferramentas: ['BABY BROWSER pesquisa/leitura pública com fontes', 'CRYPY NEWS/NOTÍCIA preços e manchetes vivos', 'imagem e vídeo Agnes', 'arquivos txt/md/csv/json/PDF/imagem', 'BABY 13 MIX: 13 funções dos agentes', 'NANOBEE pessoal 1 por usuário', 'CRYPY ACADEMY', '/config pelo chat'],
    voz: ['voz oficial das animações', 'não fala nome de emoji', 'conversa por voz contínua no navegador'],
    animacoes: ['37 animações no avatar/chat, sem a de fome', 'parado: aleatório sem repetir', 'sincronizado com conversa e sentimento', 'Bee só na NANOBEE', 'choro só chorando de verdade'],
    skins: ['verde-neon', 'roupa-rgb', 'esmeralda', 'purple-black', 'yellow-cat', 'custom']
  };

  function contextPrefix() {
    if (!cfg.personalidade) return '';
    var p = '[Config equivalente do BABY: personalidade ' + CONFIG.personalidade.join('; ') +
      '. Ferramentas reais: ' + CONFIG.ferramentas.join('; ') + '.';
    if (cfg.fontes) p += ' Pesquisa/notícia sempre com fonte e horário; sem fonte, diz que não sabe.';
    if (cfg.memoria) p += ' Usa a memória do usuário quando ela vier no contexto, sem inventar lembrança.';
    return p + ']\n';
  }
  function applySkin(id) {
    var b = document.querySelector('#babySkinsList>button[data-skin="' + id + '"]:not(:disabled)');
    if (b) { b.click(); cfg.skin = id; save(); return true; }
    return false;
  }
  function applyAll() {
    document.body.classList.toggle('rgb-off', !cfg.rgb);
    var va = $('babyVoiceAuto'); if (va) { va.checked = !!cfg.vozAuto; va.dispatchEvent(new Event('change')); }
    try {
      var prefs = JSON.parse(localStorage.getItem('baby-chat-config') || '{}');
      prefs.rgb = !!cfg.rgb; prefs.animSpeed = cfg.velocidade;
      prefs.avatarMotion = cfg.animacoes ? 'auto' : 'off';
      localStorage.setItem('baby-chat-config', JSON.stringify(prefs));
    } catch (e) {}
    var sel = $('babyAvatarMotion'); if (sel) { sel.value = cfg.animacoes ? 'auto' : 'off'; sel.dispatchEvent(new Event('change')); }
  }
  function summary() {
    return '**⚙️ Configs equivalentes do BABY** 👶💚\n' +
      'Personalidade: ' + CONFIG.personalidade.join(' · ') + '\n' +
      'Memória: ' + CONFIG.memoria.join(' · ') + '\n' +
      'Ferramentas: ' + CONFIG.ferramentas.join(' · ') + '\n' +
      'Voz: ' + CONFIG.voz.join(' · ') + '\n' +
      'Animações: ' + CONFIG.animacoes.join(' · ') + '\n' +
      'Skins: ' + CONFIG.skins.join(', ') + ' (atual: ' + cfg.skin + ')\n' +
      'Ligado agora: personalidade ' + onoff(cfg.personalidade) + ' · memória ' + onoff(cfg.memoria) +
      ' · fontes ' + onoff(cfg.fontes) + ' · voz auto ' + onoff(cfg.vozAuto) +
      ' · animações ' + onoff(cfg.animacoes) + ' · RGB ' + onoff(cfg.rgb) + ' · velocidade ' + cfg.velocidade + 'x\n' +
      'Sem segredo e sem instrução proprietária: é o equivalente seguro, do BABY. Comandos: `/muse-config ajuda`';
  }
  function onoff(v) { return v ? 'on' : 'off'; }
  function addMsg(text) {
    if (typeof window.add === 'function') { window.add('assistant', text); return; }
    var thread = $('thread'); if (!thread) return;
    var d = document.createElement('div'); d.className = 'msg assistant'; d.textContent = text;
    thread.appendChild(d); d.scrollIntoView({ block: 'end' });
  }
  var SECRET = /(api[_ -]?key|token|senha|password|secret|chave secreta|credencial)/i;
  function command(raw) {
    var text = String(raw || '').trim();
    if (!/^\/(muse-config|configs-baby|muse)\b/i.test(text)) return false;
    if (SECRET.test(text)) { addMsg('Segredo não entra no chat. 👶💚 Chave só no cofre do painel.'); return true; }
    var p = text.replace(/^\/(muse-config|configs-baby|muse)\s*/i, '').toLowerCase()
      .normalize('NFD').replace(/[̀-ͯ]/g, '').split(/\s+/).filter(Boolean);
    var on = function (v) { return ['on', 'ligar', 'liga', 'sim', 'ativar'].indexOf(v) >= 0; };
    var off = function (v) { return ['off', 'desligar', 'desliga', 'nao', 'desativar'].indexOf(v) >= 0; };
    if (!p.length || p[0] === 'mostrar') { addMsg(summary()); return true; }
    if (p[0] === 'ajuda') {
      addMsg('**/muse-config** 👶💚\n`/muse-config mostrar`\n`/muse-config personalidade|memoria|fontes|voz|animacoes|rgb on|off`\n`/muse-config skin verde|rgb|esmeralda|purple|yellow|minha`\n`/muse-config velocidade devagar|normal|rapida`\n`/muse-config exportar`');
      return true;
    }
    var toggles = { personalidade: 'personalidade', memoria: 'memoria', fontes: 'fontes', voz: 'vozAuto', animacoes: 'animacoes', animacao: 'animacoes', rgb: 'rgb' };
    if (toggles[p[0]] && (on(p[1]) || off(p[1]))) {
      cfg[toggles[p[0]]] = on(p[1]); save(); applyAll(); syncPanel();
      addMsg(p[0] + ' ' + (on(p[1]) ? 'ligado' : 'desligado') + '. 👶💚'); return true;
    }
    if (p[0] === 'skin') {
      var id = { verde: 'verde-neon', 'verde-neon': 'verde-neon', rgb: 'roupa-rgb', esmeralda: 'esmeralda', purple: 'purple-black', yellow: 'yellow-cat', minha: 'custom' }[p[1]];
      addMsg(id && applySkin(id) ? 'Skin trocada para ' + id + '. 👶💚' : 'Essa skin não está disponível aqui. 👶💚');
      syncPanel(); return true;
    }
    if (p[0] === 'velocidade') {
      var v = { devagar: 0.5, normal: 1, rapida: 1.5 }[p[1]];
      if (!v) { addMsg('Usa `/muse-config velocidade devagar|normal|rapida`. 👶💚'); return true; }
      cfg.velocidade = v; save(); applyAll(); syncPanel();
      addMsg('Velocidade da animação: ' + p[1] + '. 👶💚'); return true;
    }
    if (p[0] === 'exportar') {
      var blob = new Blob([JSON.stringify({ baby: 'config-equivalente', exportedAt: new Date().toISOString(), config: CONFIG, ligado: cfg }, null, 2)], { type: 'application/json' });
      var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'baby-config-equivalente.json'; a.click();
      setTimeout(function () { URL.revokeObjectURL(a.href); }, 4000);
      addMsg('Config exportada em JSON, sem segredo. 👶💚'); return true;
    }
    addMsg(summary()); return true;
  }

  /* Painel no MENU */
  var nav = document.querySelector('#babyChatMenu nav');
  var checks = {};
  function syncPanel() {
    Object.keys(checks).forEach(function (k) { checks[k].checked = !!cfg[k]; });
    var s = $('bmcSkin'); if (s) s.value = cfg.skin;
    var v = $('bmcSpeed'); if (v) v.value = String(cfg.velocidade);
  }
  if (nav) {
    var box = document.createElement('details'); box.id = 'babyMuseConfig';
    var rows = [['personalidade', 'Personalidade BABY'], ['memoria', 'Memória nas respostas'], ['fontes', 'Fontes sempre'], ['vozAuto', 'Voz fala respostas'], ['animacoes', 'Animações do avatar'], ['rgb', 'RGB/luzes']]
      .map(function (r) { return '<label><input type="checkbox" data-bmc="' + r[0] + '"> ' + r[1] + '</label>'; }).join('');
    box.innerHTML = '<summary style="cursor:pointer;font-weight:900;color:#55d98b">⚙️ CONFIGS DO BABY — personalidade · memória · ferramentas · voz · animações · skins</summary>' +
      '<div style="display:grid;gap:8px;padding:8px 0;font-size:14px">' + rows +
      '<label>Skin <select id="bmcSkin">' + CONFIG.skins.map(function (s) { return '<option value="' + s + '">' + s + '</option>'; }).join('') + '</select></label>' +
      '<label>Velocidade <select id="bmcSpeed"><option value="0.5">devagar</option><option value="1">normal</option><option value="1.5">rápida</option></select></label>' +
      '<div id="bmcTools" style="opacity:.92">🛠 ' + CONFIG.ferramentas.join(' · ') + '</div>' +
      '<small>Equivalente seguro das configs: sem segredo, sem credencial e sem instrução proprietária. Identidade, voz oficial, 37 animações sem fome e skins são do BABY. Comando: /muse-config mostrar</small></div>';
    nav.appendChild(box);
    box.querySelectorAll('[data-bmc]').forEach(function (el) {
      checks[el.dataset.bmc] = el;
      el.onchange = function () { cfg[el.dataset.bmc] = el.checked; save(); applyAll(); };
    });
    if ($('bmcSkin')) $('bmcSkin').onchange = function (e) { applySkin(e.target.value); };
    if ($('bmcSpeed')) $('bmcSpeed').onchange = function (e) { cfg.velocidade = Number(e.target.value); save(); applyAll(); };
    syncPanel();
  }

  var form = $('chatForm'), input = $('message');
  if (form && input) {
    form.addEventListener('submit', function (e) {
      var text = input.value.trim();
      if (command(text)) { e.preventDefault(); e.stopImmediatePropagation(); input.value = ''; return; }
      if (text && text[0] !== '/' && cfg.personalidade && input.value.indexOf('[Config equivalente do BABY:') !== 0)
        input.value = contextPrefix() + input.value;
    }, true);
  }
  applyAll();
  window.BABY_MUSE_CONFIG = { config: CONFIG, ligado: cfg, command: command, summary: summary, contextPrefix: contextPrefix, applySkin: applySkin };
})();
