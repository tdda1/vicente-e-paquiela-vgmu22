/* Vicente Júnior · página de links · MONTADOR
   Transforma os dados (dados.js ou um rascunho do painel) no HTML da página.
   Um único montador para três usos:
   1) a página, quando há rascunho da demonstração no navegador (main.js);
   2) a pré-visualização do painel;
   3) a publicação: o HTML estático do index.html sai dele, para a página abrir montada,
      funcionar sem JavaScript e ser lida pelos buscadores.
   Também guarda as REGRAS do painel (limites de texto, tamanho mínimo das imagens, links aceitos). */
(function (raiz) {
  'use strict';

  /* ---------- regras ---------- */
  var REGRAS = {
    // limite de caracteres de cada campo (o desenho não quebra com textos até este tamanho)
    limites: {
      nome: 40, linha: 90, botao: 28, mensagem: 120, numero: 13,
      etiqueta: 30, titulo: 40, frente: 18,
      cursoNome: 40, cursoAssunto: 48, videoTitulo: 110, videoOrigem: 24,
      escritorioNome: 30, escritorioComplemento: 20, escritorioTexto: 90,
      rede: 24, endereco: 32, seguidores: 10, chamadaTitulo: 30, chamadaBotao: 24, link: 300
    },
    // quantos itens cabem em cada bloco
    maximo: { frentes: 6, cursos: 8, videos: 6, redes: 6 },
    // tamanho mínimo das imagens: o dobro do maior tamanho em que aparecem (tela 2x), já contando o aumento do toque
    imagens: {
      retrato: { largura: 650, altura: 1036, rotulo: 'retrato' },
      capa: { largura: 290, altura: 387, rotulo: 'capa' },
      mini: { largura: 202, altura: 252, rotulo: 'miniatura' }
    },
    tipos: ['Curso online', 'Livro', 'E-book']
  };

  // link aceito: https://, caminho do próprio site (../ ou assets/) ou WhatsApp montado pelo painel. Vazio ou "#" não publica
  function linkValido(v) {
    v = String(v || '').trim();
    if (!v || v === '#' || v.charAt(0) === '#') return false;
    if (/^javascript:/i.test(v)) return false;
    return /^https:\/\/[^\s.]+\.[^\s]+$/i.test(v) || /^\.\.\/[^\s]+$/.test(v);
  }

  /* ---------- utilidades ---------- */
  function esc(t) {
    return String(t == null ? '' : t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  // título com a palavra entre asteriscos em itálico, partido em palavras para a revelação por palavra
  function palavras(titulo) {
    var partes = [], i = 0, aberto = false;
    String(titulo || '').split(/\s+/).filter(Boolean).forEach(function (p) {
      var comeca = p.charAt(0) === '*', fecha = p.length > 1 && p.slice(1).indexOf('*') > -1;
      var ital = aberto || comeca;
      if (comeca && !fecha) aberto = true;
      if (aberto && fecha && !comeca) aberto = false;
      var limpa = p.replace(/\*/g, '');
      partes.push('<span class="pal"><span style="--i:' + (i++) + '">' + (ital ? '<em>' + esc(limpa) + '</em>' : esc(limpa)) + '</span></span>');
    });
    return partes.join(' ');
  }
  // palavra muito longa ganha um ponto de quebra suave no meio (só quebra se não couber)
  function quebra(p) {
    p = String(p || '');
    if (p.length < 14) return esc(p);
    var k = Math.ceil(p.length * 0.56);
    return esc(p.slice(0, k)) + '&shy;' + esc(p.slice(k));
  }
  function zap(principal) {
    return 'https://wa.me/' + String(principal.numero || '').replace(/\D/g, '') + '?text=' + encodeURIComponent(principal.mensagem || '');
  }
  var SETA = '<svg class="seta" aria-hidden="true"><use href="#i-seta"/></svg>';
  var VAI = '<i class="vai" aria-hidden="true"></i>';
  function externo(link) { return /^https:/i.test(link) ? ' target="_blank" rel="noopener"' : ''; }
  function img(o, extra) {
    return '<img src="' + esc(o.src) + '"' + (extra && extra.alt != null ? ' alt="' + esc(extra.alt) + '"' : ' alt=""') +
      ' width="' + (+o.largura || 0) + '" height="' + (+o.altura || 0) + '"' + (extra && extra.atrib ? ' ' + extra.atrib : ' loading="lazy" decoding="async"') + '>';
  }
  // capa tipográfica, quando o item não tem imagem: 1ª palavra pequena, 2ª grande em itálico, o resto embaixo
  function capaTipo(nome) {
    var p = String(nome || '').split(/\s+/);
    return '<span class="capa capa-tipo" aria-hidden="true"><span class="ct-a">' + esc(p[0] || '') + '</span><span class="ct-b">' + esc(p[1] || '') +
      '</span><span class="ct-c">' + esc(p.slice(2).join(' ')) + '</span></span>';
  }
  function rotuloItem(it) {
    var tipo = String(it.tipo || '');
    var o = it.nome + ': ' + tipo.toLowerCase() + (it.assunto ? ', ' + it.assunto : '') + '. Abre em outra aba.';
    return esc(o);
  }

  /* ---------- partes da página ---------- */
  function abertura(D) {
    var nome = String(D.perfil.nome || '').trim().split(/\s+/);
    var l1 = nome[0] || '', l2 = nome.slice(1).join(' ');
    var letras = function (t, i0) { return Array.prototype.map.call(t, function (c, i) { return '<span class="l" style="--i:' + (i0 + i) + '">' + esc(c) + '</span>'; }).join(''); };
    var h1 = '<h1 class="ab-nome" aria-label="' + esc(D.perfil.nome) + '"><span class="lin" aria-hidden="true">' + letras(l1, 0) + '</span>' +
      (l2 ? ' <span class="lin" aria-hidden="true"><em>' + letras(l2, Math.max(0, l1.length - 2)) + '</em></span>' : '') + '</h1>';
    var r = D.perfil.retrato;
    return '<header class="ab" id="topo">\n' +
      '  <div class="ab-cena">\n' +
      '    <div class="conj">\n' +
      '      <div class="anel-mov" id="anel" aria-hidden="true"><i class="anel"></i></div>\n' +
      '      <div class="disco"><div class="ab-par" id="par"><div class="ab-masc">\n' +
      '        <img class="ab-fig" src="' + esc(r.src) + '" alt="' + esc(r.alt) + '" width="' + (+r.largura || 0) + '" height="' + (+r.altura || 0) + '" decoding="async" fetchpriority="high">\n' +
      '      </div></div></div>\n' +
      '    </div>\n' +
      '  </div>\n' +
      '  <div class="ab-txt">\n' +
      '    ' + h1 + '\n' +
      '    <p class="ab-linha">' + esc(D.perfil.linha) + '</p>\n' +
      (D.principal.visivel !== false ? '    <a class="bt ab-bt" href="' + esc(zap(D.principal)) + '" target="_blank" rel="noopener">' + esc(D.principal.texto) + ' ' + SETA + '</a>\n' : '') +
      '    <a class="ver" href="#links">Ver os links <i aria-hidden="true"></i></a>\n' +
      '  </div>\n' +
      '</header>';
  }

  function cabeca(b, lado) {
    return '  <span class="etq rv">' + esc(b.etiqueta) + '</span>\n' +
      '  <h2 class="rv tit" id="t-' + b.id + '">' + palavras(b.titulo) + '</h2>\n';
  }

  var BLOCO = {
    frentes: function (b) {
      return cabeca(b) + '  <ol class="frentes">\n' + (b.itens || []).map(function (t, i) {
        return '    <li class="frente rv" style="--i:' + i + '"><span class="frente-n" aria-hidden="true">' + (i < 9 ? '0' : '') + (i + 1) +
          '</span><span class="frente-t">' + quebra(t) + '</span></li>';
      }).join('\n') + '\n  </ol>\n';
    },
    cursos: function (b) {
      var it = b.itens || [], s = cabeca(b);
      if (it.length) {
        var p = it[0];
        s += '\n  <a class="dest painel rv" href="' + esc(p.link) + '"' + externo(p.link) + ' aria-label="' + rotuloItem(p) + '">\n' +
          '    ' + (p.capa ? '<span class="capa">' + img(p.capa) + '</span>' : capaTipo(p.nome)) + '\n' +
          '    <span class="dest-txt">\n' +
          '      <span class="tipo">' + esc(p.tipo) + '</span>\n' +
          '      <strong class="dest-nome">' + esc(p.nome) + '</strong>\n' +
          (p.assunto ? '      <span class="item-ass">' + esc(p.assunto) + '</span>\n' : '') +
          '      ' + VAI + '\n' +
          '    </span>\n' +
          '  </a>\n';
      }
      if (it.length > 1) {
        s += '\n  <ul class="itens">\n' + it.slice(1).map(function (c) {
          return '    <li class="rv">\n' +
            '      <a class="item" href="' + esc(c.link) + '"' + externo(c.link) + ' aria-label="' + rotuloItem(c) + '">\n' +
            '        ' + (c.capa ? '<span class="capa">' + img(c.capa) + '</span>' : capaTipo(c.nome)) + '\n' +
            '        <span class="tipo">' + esc(c.tipo) + '</span>\n' +
            '        <strong class="item-nome">' + esc(c.nome) + '</strong>\n' +
            (c.assunto ? '        <span class="item-ass">' + esc(c.assunto) + '</span>\n' : '') +
            '        ' + VAI + '\n' +
            '      </a>\n' +
            '    </li>';
        }).join('\n') + '\n  </ul>\n';
      }
      return s;
    },
    videos: function (b) {
      return cabeca(b) + '  <ul class="videos">\n' + (b.itens || []).map(function (v) {
        return '    <li class="rv">\n' +
          '      <a class="video" href="' + esc(v.link) + '"' + externo(v.link) + '>\n' +
          '        <span class="mini">' + (v.mini ? img(v.mini) : '') + '</span>\n' +
          '        <span class="video-txt"><span class="tipo">' + esc(v.origem) + '</span><strong class="video-nome">' + esc(v.titulo) + '</strong></span>\n' +
          '        ' + VAI + '\n' +
          '      </a>\n' +
          '    </li>';
      }).join('\n') + '\n  </ul>\n';
    },
    escritorio: function (b) {
      var nome = esc(b.nome).replace(/&amp;/g, '<em>&amp;</em>');
      return '  <h2 class="etq rv" id="t-' + b.id + '">' + esc(b.etiqueta) + '</h2>\n' +
        '  <a class="casa painel rv" href="' + esc(b.link) + '"' + externo(b.link) + '>\n' +
        '    <i class="casa-anel" aria-hidden="true"></i>\n' +
        '    <span class="casa-nome">' + nome + (b.complemento ? ' <small>' + esc(b.complemento) + '</small>' : '') + '</span>\n' +
        '    <span class="casa-txt">' + esc(b.texto) + '</span>\n' +
        '    <span class="bt casa-bt">' + esc(b.botao) + ' ' + SETA + '</span>\n' +
        '  </a>\n';
    },
    redes: function (b) {
      return cabeca(b) + '  <ul class="redes">\n' + (b.itens || []).map(function (r) {
        var conta = String(r.seguidores || '').trim();
        return '    <li class="rv">\n' +
          '      <a class="rede' + (conta ? ' rede-conta' : '') + '" href="' + esc(r.link) + '"' + externo(r.link) + '>\n' +
          (conta ? '        <span class="rede-dado"><b data-conta>' + esc(conta) + '</b>seguidores</span>\n' : '') +
          '        <span class="rede-v">' + esc(r.endereco) + '</span>\n' +
          '        <span class="rede-n">' + esc(r.rede) + '</span>\n' +
          '        ' + VAI + '\n' +
          '      </a>\n' +
          '    </li>';
      }).join('\n') + '\n  </ul>\n';
    }
  };
  // rótulo de cada bloco no índice (as frentes ficam sob "Links", logo depois da abertura)
  var NO_INDICE = { cursos: 'Cursos', videos: 'Vídeos', escritorio: 'Escritório', redes: 'Redes' };

  function trilho(D) {
    var vis = D.blocos.filter(function (b) { return b.visivel !== false && BLOCO[b.tipo]; });
    var s = vis.map(function (b, i) {
      // o fundo alterna (faixa em degradê nos blocos pares) e o título troca de lado nos ímpares
      var cls = 'sec' + (i % 2 === 0 ? ' tom-b' : ' lado-d');
      return '<section class="' + cls + '" id="' + b.id + '" aria-labelledby="t-' + b.id + '">\n' + BLOCO[b.tipo](b) + '</section>';
    }).join('\n\n');
    var idx = '<nav class="idx" id="idx" aria-label="Partes da página">\n  <div class="idx-trilho">\n    <i class="idx-pil" aria-hidden="true"></i>\n' +
      '    <a href="#topo" data-sec="topo"><i></i><span>Início</span></a>\n' +
      '    <a href="#links" data-sec="links"><i></i><span>Links</span></a>\n' +
      vis.filter(function (b) { return NO_INDICE[b.tipo]; }).map(function (b) {
        return '    <a href="#' + b.id + '" data-sec="' + b.id + '"><i></i><span>' + NO_INDICE[b.tipo] + '</span></a>\n';
      }).join('') + '  </div>\n</nav>';
    return '<div class="trilho">\n\n' + s + '\n\n' + idx + '\n\n</div>';
  }

  function chamada(D) {
    if (D.chamada.visivel === false) return '';
    return '<section class="cf lado-d" id="falar" aria-labelledby="t-falar">\n' +
      '  <i class="cf-anel" aria-hidden="true"></i>\n' +
      '  <h2 class="rv tit cf-tit" id="t-falar">' + palavras(D.chamada.titulo) + '</h2>\n' +
      '  <a class="bt cf-bt rv" href="' + esc(zap(D.principal)) + '" target="_blank" rel="noopener">' + esc(D.chamada.botao) + ' ' + SETA + '</a>\n' +
      '</section>';
  }

  function rodape(D) {
    return '<footer class="rod">\n' +
      '  <div class="rod-nome" aria-hidden="true"><span>' + esc(D.perfil.nome) + '</span></div>\n' +
      '  <p class="rod-adv" aria-hidden="true">' + esc(D.perfil.profissao) + '</p>\n' +
      '  <div class="rod-linha">\n' +
      '    <span>' + esc(D.perfil.nome) + ' · ' + esc(D.perfil.oab) + '</span>\n' +
      '    <span>Página de apresentação. Só vira oficial com a aprovação do Dr. Vicente.</span>\n' +
      '  </div>\n' +
      '  <div class="rod-fim"><span>© ' + esc(D.perfil.nome) + '</span></div>\n' +
      '</footer>';
  }

  // o conteúdo inteiro da coluna (.col)
  function pagina(D) {
    return '\n' + abertura(D) + '\n\n<main id="links" tabindex="-1">\n' + trilho(D) + '\n\n' + chamada(D) + '\n\n</main>\n\n' + rodape(D) + '\n\n';
  }

  // problemas que impedem publicar
  function problemas(D) {
    var p = [];
    var L = REGRAS.limites;
    var t = function (campo, v, lim, onde) { if (String(v || '').length > lim) p.push({ campo: campo, onde: onde, msg: 'passa de ' + lim + ' caracteres' }); };
    var l = function (campo, v, onde) { if (!linkValido(v)) p.push({ campo: campo, onde: onde, msg: 'link vazio, "#" ou incompleto (use o endereço completo, começando com https://)' }); };
    if (!String(D.perfil.nome || '').trim()) p.push({ campo: 'perfil.nome', onde: 'Perfil · nome', msg: 'está vazio' });
    t('perfil.nome', D.perfil.nome, L.nome, 'Perfil · nome');
    t('perfil.linha', D.perfil.linha, L.linha, 'Perfil · linha de apresentação');
    var comChamada = D.chamada && D.chamada.visivel !== false;   // a chamada final usa o mesmo número
    if (D.principal.visivel !== false || comChamada) {
      if (!/^\d{12,13}$/.test(String(D.principal.numero || '').replace(/\D/g, ''))) p.push({ campo: 'principal.numero', onde: 'Botão principal · número', msg: 'número do WhatsApp incompleto (com 55 e DDD)' });
    }
    if (D.principal.visivel !== false && !String(D.principal.texto || '').trim()) p.push({ campo: 'principal.texto', onde: 'Botão principal · texto', msg: 'está vazio' });
    if (comChamada && !String(D.chamada.botao || '').trim()) p.push({ campo: 'chamada.botao', onde: 'Chamada final · botão', msg: 'está vazio' });
    D.blocos.forEach(function (b, bi) {
      if (b.visivel === false) return;
      var nomeB = { frentes: 'Frentes', cursos: 'Cursos e livros', videos: 'Vídeos', escritorio: 'Escritório', redes: 'Redes' }[b.tipo] || b.tipo;
      if (b.tipo === 'escritorio') { l('blocos.' + bi + '.link', b.link, nomeB + ' · link'); return; }
      (b.itens || []).forEach(function (it, ii) {
        if (b.tipo === 'frentes') { if (!String(it || '').trim()) p.push({ campo: 'blocos.' + bi + '.itens.' + ii, onde: nomeB + ' · item ' + (ii + 1), msg: 'está vazio' }); return; }
        l('blocos.' + bi + '.itens.' + ii + '.link', it.link, nomeB + ' · ' + (it.nome || it.titulo || it.rede || 'item ' + (ii + 1)));
      });
    });
    return p;
  }

  var API = { regras: REGRAS, pagina: pagina, problemas: problemas, linkValido: linkValido, zap: zap, palavras: palavras };
  if (typeof module !== 'undefined' && module.exports) module.exports = API;
  else raiz.VJ_MONTA = API;
})(typeof window !== 'undefined' ? window : globalThis);
