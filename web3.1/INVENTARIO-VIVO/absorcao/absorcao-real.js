/*
 * CRYPY — Absorção Real do Coração (motor 16 com transporte medido)
 * ------------------------------------------------------------------
 * Módulo acoplável, leve, qualidade mínima, sem dependências.
 * NÃO reescreve a página do coração (nano-coração.html): ele substitui
 * apenas o contador declarado do Motor 16 (Absorção) por medição real.
 *
 * O que ele faz de verdade, a cada ciclo/batida:
 *   1. (com intervalo mínimo configurável) lê o ÍNDICE do inventário
 *      (ex.: web3.1/INVENTARIO-VIVO/registro-ativos-dlls.json) por
 *      fetch relativo no navegador, ou por transporte injetado no harness;
 *   2. se o hash do índice mudou (ou é a 1ª leitura), enfileira as partes
 *      de itens listadas no índice e absorve UMA parte por vez;
 *   3. processa no máximo `loteMax` itens por ciclo e respeita um
 *      orçamento de tempo (`orcamentoMs`) para não travar a batida;
 *   4. classifica cada item por identidade (repositório + caminho) e
 *      impressão digital (gitBlobSha/versão/tamanho/papel/estado):
 *      novo, alterado ou inalterado; ao fim de uma passagem completa
 *      sem erros, itens que sumiram são contados como removidos;
 *   5. mede e expõe: itens lidos, bytes transportados, ms por ciclo,
 *      novos/alterados/inalterados/removidos e erros.
 *
 * MODO REAL: o número absorvido aqui é o número de itens do inventário
 * efetivamente lidos e conferidos. Ele NÃO é 50.559.561 (conta declarada
 * de nanoboots) e não afirma processos executando. Ver README.md.
 */
(function (raiz, fabrica) {
  var api = fabrica();
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (raiz) raiz.CRPY_ABSORCAO_REAL = api;
})(typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : null), function () {
  'use strict';

  // FNV-1a 32 bits: hash rápido e suficiente para detectar mudança
  // (não é hash criptográfico; a versão forte do item é o gitBlobSha).
  function fnv1a(texto) {
    var h = 0x811c9dc5;
    for (var i = 0; i < texto.length; i++) {
      h ^= texto.charCodeAt(i);
      h = Math.imul(h, 0x01000193);
    }
    return ('0000000' + (h >>> 0).toString(16)).slice(-8);
  }

  function bytesUtf8(texto) {
    // Só usado quando o transporte não informa os bytes reais.
    if (typeof TextEncoder !== 'undefined') return new TextEncoder().encode(texto).length;
    return texto.length;
  }

  // Transporte padrão do navegador: fetch relativo, bytes exatos do corpo.
  function transporteFetch(url) {
    return fetch(url, { cache: 'no-cache' }).then(function (res) {
      if (!res.ok) throw new Error('HTTP ' + res.status + ' ao ler ' + url);
      return res.arrayBuffer();
    }).then(function (buf) {
      return { texto: new TextDecoder('utf-8').decode(buf), bytes: buf.byteLength };
    });
  }

  // As partes do registro vivem na MESMA pasta do índice
  // (web3.1/INVENTARIO-VIVO/). O índice lista caminhos relativos à raiz
  // do repo; o resolvedor padrão usa só o nome do arquivo, ao lado do
  // índice. Se o layout mudar, injete `resolverCaminho` nas opções.
  function resolverPadrao(arquivo, urlIndice) {
    var nome = String(arquivo).split('/').pop();
    var corte = String(urlIndice).lastIndexOf('/');
    return (corte >= 0 ? String(urlIndice).slice(0, corte + 1) : '') + nome;
  }

  function identidadeDoItem(item) {
    if (!item || typeof item !== 'object') return null;
    var caminho = item.caminho || item.id || item.nome;
    if (!caminho) return null;
    return (item.repositorio || '') + '::' + caminho;
  }

  function impressaoDoItem(item) {
    return fnv1a([
      item.repositorio || '', item.caminho || item.id || '',
      item.gitBlobSha || item.versao || item.versaoRegistro || '',
      item.tamanhoBytes == null ? '' : item.tamanhoBytes,
      item.papelReal || '', item.estadoConexao || ''
    ].join('|'));
  }

  function criarAbsorvedor(opcoes) {
    opcoes = opcoes || {};
    if (!opcoes.urlIndice) throw new Error('criarAbsorvedor: opcoes.urlIndice é obrigatório');
    var urlIndice = opcoes.urlIndice;
    var transporte = opcoes.transporte || transporteFetch;
    var resolver = opcoes.resolverCaminho || resolverPadrao;
    var loteMax = Math.max(1, opcoes.loteMax || 64);           // qualidade mínima
    var orcamentoMs = opcoes.orcamentoMs == null ? 4 : opcoes.orcamentoMs;
    var intervaloIndiceMs = opcoes.intervaloIndiceMs == null ? 60000 : opcoes.intervaloIndiceMs;
    var tiposParte = opcoes.tiposParte || ['itens'];
    var maxEventos = opcoes.maxEventos || 20;
    var agora = opcoes.agora || function () {
      return (typeof performance !== 'undefined' && performance.now) ? performance.now() : Date.now();
    };
    var relogio = opcoes.relogio || function () { return Date.now(); };
    var aoCiclo = typeof opcoes.aoCiclo === 'function' ? opcoes.aoCiclo : null;

    var conhecidos = new Map();       // id -> impressão digital
    var eventos = [];                 // últimos novos/alterados/removidos (limitado)
    var ocupado = false;
    var timer = null;
    var forcar = false;

    var hashIndice = null;
    var ultimaVerificacaoIndiceEm = null;
    var passagemAtiva = false;
    var passagemComErro = false;
    var filaPartes = [];
    var parteAtual = null;            // {desc, itens, cursor}
    var vistosNaPassagem = new Set();
    var esperadoNaPassagem = 0;
    var partesIgnoradasNaPassagem = 0;

    var totais = {
      ciclos: 0, ciclosIgnorados: 0, erros: 0, ultimoErro: null,
      itensLidos: 0, itensInvalidos: 0, novos: 0, alterados: 0,
      inalterados: 0, removidos: 0, bytesTransportados: 0,
      leiturasIndice: 0, verificacoesSemMudanca: 0,
      partesLidas: 0, passagensConcluidas: 0,
      tempoTotalMs: 0, ultimoCicloMs: 0, maiorCicloMs: 0
    };

    function registrarEvento(tipo, id) {
      eventos.push({ tipo: tipo, id: id, em: new Date(relogio()).toISOString() });
      if (eventos.length > maxEventos) eventos.splice(0, eventos.length - maxEventos);
    }

    function estado() {
      return {
        medido: true,
        fonte: urlIndice,
        itensConhecidos: conhecidos.size,
        totalItensLidos: totais.itensLidos,
        totalNovos: totais.novos,
        totalAlterados: totais.alterados,
        totalInalterados: totais.inalterados,
        totalRemovidos: totais.removidos,
        itensInvalidos: totais.itensInvalidos,
        bytesTransportados: totais.bytesTransportados,
        ciclos: totais.ciclos,
        ciclosIgnorados: totais.ciclosIgnorados,
        erros: totais.erros,
        ultimoErro: totais.ultimoErro,
        leiturasIndice: totais.leiturasIndice,
        verificacoesSemMudanca: totais.verificacoesSemMudanca,
        partesLidas: totais.partesLidas,
        passagensConcluidas: totais.passagensConcluidas,
        passagemAtiva: passagemAtiva,
        progressoPassagem: passagemAtiva
          ? { vistos: vistosNaPassagem.size, esperado: esperadoNaPassagem, partesNaFila: filaPartes.length + (parteAtual ? 1 : 0) }
          : null,
        hashIndice: hashIndice,
        ultimaVerificacaoIndiceEm: ultimaVerificacaoIndiceEm,
        tempoTotalMs: Math.round(totais.tempoTotalMs * 100) / 100,
        ultimoCicloMs: Math.round(totais.ultimoCicloMs * 100) / 100,
        maiorCicloMs: Math.round(totais.maiorCicloMs * 100) / 100,
        loteMax: loteMax, orcamentoMs: orcamentoMs, intervaloIndiceMs: intervaloIndiceMs,
        ultimosEventos: eventos.slice()
      };
    }

    function finalizarPassagem(resultado) {
      passagemAtiva = false;
      parteAtual = null;
      totais.passagensConcluidas++;
      resultado.passagemConcluida = true;
      if (passagemComErro) {
        // Passagem incompleta NÃO declara remoção: ausência não provada.
        resultado.removidos = null;
        resultado.nota = 'passagem com erro: remoções não declaradas';
        return;
      }
      var removidos = 0;
      conhecidos.forEach(function (_imp, id) {
        if (!vistosNaPassagem.has(id)) { conhecidos.delete(id); removidos++; registrarEvento('removido', id); }
      });
      totais.removidos += removidos;
      resultado.removidos = removidos;
    }

    // Um ciclo = uma batida de absorção. Nunca lança: erro vira medição.
    function ciclo() {
      if (ocupado) {
        totais.ciclosIgnorados++;
        return Promise.resolve({ ignorado: true, motivo: 'ciclo anterior ainda em andamento', estado: estado() });
      }
      ocupado = true;
      var t0 = agora();
      var r = {
        ciclo: totais.ciclos + 1, itensLidos: 0, bytesTransportados: 0,
        novos: 0, alterados: 0, inalterados: 0, removidos: 0,
        erro: null, semMudancaIndice: false, aguardandoIntervalo: false,
        passagemConcluida: false, ms: 0
      };

      function ler(url) {
        return Promise.resolve(transporte(url)).then(function (resp) {
          var texto = typeof resp === 'string' ? resp : resp.texto;
          var bytes = (resp && typeof resp.bytes === 'number') ? resp.bytes : bytesUtf8(texto);
          r.bytesTransportados += bytes;
          totais.bytesTransportados += bytes;
          return texto;
        });
      }

      var promessa = Promise.resolve().then(function () {
        if (passagemAtiva) return null;
        var desdeUltima = ultimaVerificacaoIndiceEm == null ? Infinity : relogio() - ultimaVerificacaoIndiceEm;
        if (!forcar && hashIndice !== null && desdeUltima < intervaloIndiceMs) {
          r.aguardandoIntervalo = true;
          return null;
        }
        forcar = false;
        return ler(urlIndice).then(function (texto) {
          totais.leiturasIndice++;
          ultimaVerificacaoIndiceEm = relogio();
          var hash = fnv1a(texto);
          if (hash === hashIndice) {
            totais.verificacoesSemMudanca++;
            r.semMudancaIndice = true;
            return;
          }
          var indice = JSON.parse(texto);
          var partes = Array.isArray(indice.partes) ? indice.partes : [];
          hashIndice = hash;
          filaPartes = partes.filter(function (p) { return tiposParte.indexOf(p.tipo) >= 0; });
          partesIgnoradasNaPassagem = partes.length - filaPartes.length;
          r.partesIgnoradas = partesIgnoradasNaPassagem;
          esperadoNaPassagem = filaPartes.reduce(function (s, p) { return s + (p.quantidade || 0); }, 0);
          vistosNaPassagem = new Set();
          passagemComErro = false;
          passagemAtiva = true;
        }, function (e) {
          ultimaVerificacaoIndiceEm = relogio(); // backoff: não martelar a cada batida
          throw e;
        });
      }).then(function () {
        if (!passagemAtiva || r.semMudancaIndice || r.aguardandoIntervalo) return null;
        if (!parteAtual) {
          if (filaPartes.length === 0) { finalizarPassagem(r); return null; }
          var desc = filaPartes[0];
          return ler(resolver(desc.arquivo, urlIndice)).then(function (texto) {
            var dados = JSON.parse(texto);
            var itens = Array.isArray(dados.itens) ? dados.itens : (Array.isArray(dados) ? dados : null);
            if (!itens) throw new Error('parte sem lista de itens: ' + desc.arquivo);
            filaPartes.shift();
            parteAtual = { desc: desc, itens: itens, cursor: 0 };
            totais.partesLidas++;
            r.parteLida = desc.arquivo;
          }, function (e) { passagemComErro = true; throw e; });
        }
        return null;
      }).then(function () {
        if (!passagemAtiva || !parteAtual) return;
        while (r.itensLidos < loteMax && parteAtual.cursor < parteAtual.itens.length) {
          if (r.itensLidos > 0 && agora() - t0 > orcamentoMs) { r.orcamentoEstourado = true; break; }
          var item = parteAtual.itens[parteAtual.cursor++];
          r.itensLidos++; totais.itensLidos++;
          var id = identidadeDoItem(item);
          if (!id) { totais.itensInvalidos++; continue; }
          vistosNaPassagem.add(id);
          var imp = impressaoDoItem(item);
          if (!conhecidos.has(id)) { conhecidos.set(id, imp); r.novos++; totais.novos++; registrarEvento('novo', id); }
          else if (conhecidos.get(id) !== imp) { conhecidos.set(id, imp); r.alterados++; totais.alterados++; registrarEvento('alterado', id); }
          else { r.inalterados++; totais.inalterados++; }
        }
        if (parteAtual.cursor >= parteAtual.itens.length) parteAtual = null;
        if (!parteAtual && filaPartes.length === 0) finalizarPassagem(r);
      }).catch(function (e) {
        totais.erros++;
        totais.ultimoErro = String(e && e.message || e);
        r.erro = totais.ultimoErro;
      }).then(function () {
        ocupado = false;
        totais.ciclos++;
        r.ms = Math.round((agora() - t0) * 100) / 100;
        totais.tempoTotalMs += r.ms;
        totais.ultimoCicloMs = r.ms;
        if (r.ms > totais.maiorCicloMs) totais.maiorCicloMs = r.ms;
        r.estado = estado();
        if (aoCiclo) { try { aoCiclo(r, r.estado); } catch (_e) { /* callback não quebra a batida */ } }
        return r;
      });
      return promessa;
    }

    // Força reler o índice no próximo ciclo (respeita o hash: se o índice
    // não mudou, nada é reabsorvido).
    function forcarVerificacao() { forcar = true; }

    // Força uma passagem completa mesmo com o índice igual — prova
    // item a item que nada mudou (tudo inalterado) ou acha a mudança
    // numa parte publicada sem atualizar o índice.
    function forcarPassagem() { hashIndice = null; forcar = true; }

    // Tick compatível com o Motor 16: dispara o ciclo sem bloquear a
    // batida e grava o número MEDIDO no estado do coração, preservando
    // o contador declarado original em campo separado.
    function criarTickMotor16(estadoCoracao) {
      return function tickAbsorcaoReal(_ctx) {
        return ciclo().then(function (r) {
          if (estadoCoracao && typeof estadoCoracao === 'object') {
            if (estadoCoracao.absorvidoDeclaradoOriginal == null && typeof estadoCoracao.absorvido === 'number')
              estadoCoracao.absorvidoDeclaradoOriginal = estadoCoracao.absorvido;
            estadoCoracao.absorvido = conhecidos.size; // medido, não declarado
            estadoCoracao.absorcaoMedida = estado();
          }
          return r;
        });
      };
    }

    function iniciar(intervaloMs) {
      if (timer) return false;
      var ms = intervaloMs || 833; // 72 BPM ≈ 833 ms por batida
      timer = setInterval(function () { ciclo(); }, ms);
      ciclo();
      return true;
    }
    function parar() { if (timer) { clearInterval(timer); timer = null; return true; } return false; }

    return {
      ciclo: ciclo, estado: estado,
      forcarVerificacao: forcarVerificacao, forcarPassagem: forcarPassagem,
      criarTickMotor16: criarTickMotor16, iniciar: iniciar, parar: parar
    };
  }

  return { criarAbsorvedor: criarAbsorvedor, fnv1a: fnv1a, versao: 'absorcao-real/1.0' };
});
