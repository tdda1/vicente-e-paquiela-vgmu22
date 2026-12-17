/* Painel da página de links · DEMONSTRAÇÃO
   Edita uma cópia dos dados (../js/dados.js), mostra o resultado ao vivo na pré-visualização (a própria página,
   em ?painel, recebendo os dados por postMessage) e salva o rascunho só neste navegador (localStorage "vj-rascunho").
   Nada vai para servidor nenhum. As regras (limites, imagens, links) vêm de ../js/monta.js. */
(function () {
  'use strict';

  var d = document, w = window, html = d.documentElement;
  var M = w.VJ_MONTA, PUB = w.VJ_DADOS, R = M.regras, L = R.limites;
  var CH_RASC = 'vj-rascunho', CH_ENTROU = 'vj-admin-demo', CH_MODO = 'vp-modo';
  var clone = function (o) { return JSON.parse(JSON.stringify(o)); };
  var NOMES = { frentes: 'Frentes de atuação', cursos: 'Cursos e livros', videos: 'Vídeos', escritorio: 'Cartão do escritório', redes: 'Redes' };
  var OAB = 'Publicidade da advocacia (OAB): sem promessa de resultado, sem valores e sem gratuidade.';

  var rasc = null;
  try { rasc = JSON.parse(localStorage.getItem(CH_RASC) || 'null'); } catch (e) { rasc = null; }
  var estado = clone(rasc && rasc.dados ? rasc.dados : PUB);
  var salvoEm = rasc && rasc.dados ? rasc.salvoEm : null, sujo = false;
  var abertos = {};

  /* ---------- utilidades ---------- */
  function el(tag, at, filhos) {
    var e = d.createElement(tag);
    if (at) for (var k in at) {
      var v = at[k];
      if (v == null || v === false) continue;
      if (k === 'texto') e.textContent = v;
      else if (k === 'classe') e.className = v;
      else if (k.slice(0, 2) === 'on') e.addEventListener(k.slice(2), v);
      else e.setAttribute(k, v === true ? '' : v);
    }
    (filhos || []).forEach(function (f) { if (f) e.appendChild(typeof f === 'string' ? d.createTextNode(f) : f); });
    return e;
  }
  function pega(c) { return c.split('.').reduce(function (o, k) { return o == null ? o : o[k]; }, estado); }
  function poe(c, v) { var p = c.split('.'), o = estado; for (var i = 0; i < p.length - 1; i++) o = o[p[i]]; o[p[p.length - 1]] = v; }
  function idDe(c) { return 'f-' + c.replace(/\./g, '-'); }
  function fonte(src) { return /^(data:|https?:|blob:)/.test(src) ? src : '../' + src; }
  function semAst(t) { return String(t || '').replace(/\*/g, ''); }
  function hora(t) { var x = new Date(t); return ('0' + x.getHours()).slice(-2) + ':' + ('0' + x.getMinutes()).slice(-2); }
  var anuncioEl = d.getElementById('anuncio');
  function anuncia(t) { anuncioEl.textContent = ''; setTimeout(function () { anuncioEl.textContent = t; }, 30); }
  var SVG = {
    abre: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>',
    sobe: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 19V5M6 11l6-6 6 6"/></svg>',
    desce: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M6 13l6 6 6-6"/></svg>',
    tira: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>',
    alca: '<svg viewBox="0 0 14 22" aria-hidden="true"><circle cx="4" cy="4" r="1.8"/><circle cx="10" cy="4" r="1.8"/><circle cx="4" cy="11" r="1.8"/><circle cx="10" cy="11" r="1.8"/><circle cx="4" cy="18" r="1.8"/><circle cx="10" cy="18" r="1.8"/></svg>'
  };
  function btr(svg, rotulo, fn, desligado) { var b = el('button', { type: 'button', classe: 'btr', 'aria-label': rotulo, title: rotulo, disabled: desligado || null, onclick: fn }); b.innerHTML = svg; return b; }

  /* ---------- versão clara / escura (a mesma chave da página) ---------- */
  var btModo = d.getElementById('modo');
  function pintaModo() { btModo.setAttribute('aria-label', html.getAttribute('data-modo') !== 'claro' ? 'Mudar para a versão clara' : 'Mudar para a versão escura'); }
  btModo.addEventListener('click', function () {
    var n = html.getAttribute('data-modo') === 'claro' ? 'escuro' : 'claro';
    html.setAttribute('data-modo', n);
    try { localStorage.setItem(CH_MODO, n); } catch (e) { /* vale só agora */ }
    pintaModo();
  });
  pintaModo();

  // a faixa da demonstração pode quebrar em duas linhas: o painel desce o que for preciso
  var faixa = d.querySelector('.demo-faixa');
  function alturaFaixa() { html.style.setProperty('--demo-h', faixa.offsetHeight + 'px'); d.body.style.setProperty('--demo-h', faixa.offsetHeight + 'px'); }
  alturaFaixa();
  w.addEventListener('resize', alturaFaixa);

  /* ---------- entrada da demonstração (sem senha) ---------- */
  var entrada = d.getElementById('entrada'), app = d.getElementById('app'), pular = d.querySelector('.pular');
  pular.setAttribute('href', '#entrada');
  function abrePainel(foca) {
    entrada.hidden = true;
    app.hidden = false;
    pular.setAttribute('href', '#principal');
    desenha();
    atualizaEstado();
    previa();
    if (foca) d.getElementById('principal').focus();
  }
  d.getElementById('entrar').addEventListener('click', function () {
    try { sessionStorage.setItem(CH_ENTROU, '1'); } catch (e) { /* sem sessão: entra mesmo assim */ }
    abrePainel(true);
  });
  var entrou = false;
  try { entrou = sessionStorage.getItem(CH_ENTROU) === '1'; } catch (e) { entrou = false; }

  /* ---------- estado do rascunho ---------- */
  var estadoEl = d.getElementById('estado');
  function atualizaEstado() {
    estadoEl.textContent = sujo ? 'Alterações não salvas' : (salvoEm ? 'Rascunho salvo às ' + hora(salvoEm) : 'Editando a versão publicada');
    // descartar só aparece quando há o que descartar
    var bd = d.getElementById('descartar');
    if (bd) { bd.hidden = !salvoEm && !sujo; bd.textContent = salvoEm ? 'Descartar rascunho' : 'Descartar alterações'; }
  }
  function mudou() { sujo = true; atualizaEstado(); resumos(); previa(); }

  /* ---------- campos ---------- */
  function mostraErro(ent, msg) {
    ent.setAttribute('aria-invalid', 'true');
    var e = d.getElementById(ent.id + '-e');
    if (e) { e.textContent = msg; e.hidden = false; }
    var desc = (ent.getAttribute('aria-describedby') || '').split(' ');
    if (desc.indexOf(ent.id + '-e') < 0) { desc.unshift(ent.id + '-e'); ent.setAttribute('aria-describedby', desc.join(' ').trim()); }
  }
  function limpaErro(ent) {
    if (ent.getAttribute('aria-invalid') !== 'true') return;
    ent.removeAttribute('aria-invalid');
    var e = d.getElementById(ent.id + '-e');
    if (e) { e.textContent = ''; e.hidden = true; }
  }
  function campo(o) {
    var id = idDe(o.c), v = pega(o.c);
    if (v == null) v = '';
    var conta = el('span', { classe: 'conta', id: id + '-c' });
    var erro = el('span', { classe: 'erro', id: id + '-e', hidden: true });
    var desc = [];
    if (o.dica) desc.push(id + '-d');
    if (o.limite) desc.push(id + '-c');
    if (o.oab) desc.push(o.oab);
    var ent;
    if (o.tipo === 'select') {
      ent = el('select', { id: id });
      o.opcoes.forEach(function (op) { var x = el('option', { value: op, texto: op }); if (op === v) x.selected = true; ent.appendChild(x); });
    } else if (o.tipo === 'area') {
      ent = el('textarea', { id: id, rows: 2, maxlength: o.limite || null });
      ent.value = v;
    } else {
      ent = el('input', {
        id: id, type: o.tipo === 'link' ? 'url' : 'text', maxlength: o.limite || null, autocomplete: 'off',
        inputmode: o.tipo === 'numero' ? 'numeric' : (o.tipo === 'link' ? 'url' : null),
        spellcheck: (o.tipo === 'link' || o.tipo === 'numero') ? 'false' : null,
        placeholder: o.tipo === 'link' ? 'https://' : null, readonly: o.soLeitura || null
      });
      ent.value = v;
    }
    if (desc.length) ent.setAttribute('aria-describedby', desc.join(' '));
    ent.setAttribute('data-c', o.c);
    var conta1 = function () { if (o.limite) conta.textContent = ent.value.length + '/' + o.limite; };
    conta1();
    if (!o.soLeitura) {
      ent.addEventListener(o.tipo === 'select' ? 'change' : 'input', function () {
        var val = ent.value;
        if (o.tipo === 'numero') { val = val.replace(/\D/g, ''); if (val !== ent.value) ent.value = val; }
        poe(o.c, val);
        conta1();
        limpaErro(ent);
        mudou();
      });
      if (o.tipo === 'link') ent.addEventListener('blur', function () {
        if (!M.linkValido(ent.value)) mostraErro(ent, ent.value.trim() === '' || ent.value.trim() === '#' ? 'Link vazio: esta parte não publica sem um endereço.' : 'Link incompleto: use o endereço completo, começando com https://');
      });
    }
    return el('div', { classe: 'campo', 'data-campo': o.c }, [
      el('label', { for: id, texto: o.rotulo }),
      o.dica ? el('p', { classe: 'dica', id: id + '-d', texto: o.dica }) : null,
      ent,
      el('div', { classe: 'campo-pe' }, [erro, o.limite ? conta : null])
    ]);
  }
  function notaOab(id) { return el('p', { classe: 'oab', id: id }, [el('b', { 'aria-hidden': 'true', texto: '§' }), OAB]); }

  /* ---------- imagem: régua de 2x, pré-visualização local, redução antes de guardar ---------- */
  function campoImagem(o) {
    var id = idDe(o.c), R0 = R.imagens[o.regra];
    var quadro = el('div', { classe: 'miniatura' + (o.regra === 'retrato' ? ' retrato' : '') });
    var medida = el('p', { classe: 'medida', id: id + '-m' });
    var aviso = el('p', { classe: 'aviso-img', id: id + '-a', hidden: true });
    function pinta() {
      quadro.textContent = '';
      var at = pega(o.c);
      if (at && at.src) {
        quadro.appendChild(el('img', { src: fonte(at.src), alt: '' }));
        medida.textContent = 'Atual: ' + at.largura + ' × ' + at.altura + ' px · mínimo ' + R0.largura + ' × ' + R0.altura + ' px';
      } else {
        quadro.textContent = o.semImagem || 'Sem imagem';
        medida.textContent = 'Mínimo ' + R0.largura + ' × ' + R0.altura + ' px';
      }
    }
    function avisa(tipo, texto) {
      aviso.hidden = false;
      aviso.className = 'aviso-img ' + tipo;
      aviso.textContent = texto;
      anuncia(texto);
    }
    var inp = el('input', { type: 'file', id: id + '-f', accept: 'image/png,image/jpeg,image/webp,image/avif', classe: 'vh', 'aria-describedby': id + '-m ' + id + '-a', 'data-c': o.c });
    var lab = el('label', { for: id + '-f', classe: 'bt bt-vz', texto: 'Trocar ' + R0.rotulo });
    inp.addEventListener('change', function () {
      var f = inp.files && inp.files[0];
      if (!f) return;
      var url = URL.createObjectURL(f), im = new Image();
      im.onload = function () {
        var W = im.naturalWidth, H = im.naturalHeight;
        if (W < R0.largura || H < R0.altura) {
          URL.revokeObjectURL(url);
          inp.value = '';
          avisa('recusa', 'Imagem recusada: ' + W + ' × ' + H + ' px. Para ficar nítida na tela do celular, ' +
            ({ capa: 'a capa', miniatura: 'a miniatura', retrato: 'o retrato' }[R0.rotulo]) + ' precisa de pelo menos ' + R0.largura + ' × ' + R0.altura + ' px. Escolha uma imagem maior.');
          return;
        }
        // guarda só o necessário: 1,2 vez o mínimo, em WebP (na produção, o servidor gera WebP em 1600 e 900 px)
        var k = Math.min(1, Math.max(R0.largura * 1.2 / W, R0.altura * 1.2 / H));
        var w2 = Math.round(W * k), h2 = Math.round(H * k);
        var cv = d.createElement('canvas');
        cv.width = w2; cv.height = h2;
        var cx = cv.getContext('2d');
        cx.imageSmoothingQuality = 'high';
        cx.drawImage(im, 0, 0, w2, h2);
        var dados = cv.toDataURL('image/webp', 0.86);
        if (dados.indexOf('data:image/webp') !== 0) dados = cv.toDataURL(o.regra === 'retrato' ? 'image/png' : 'image/jpeg', 0.88);
        URL.revokeObjectURL(url);
        inp.value = '';
        var atual = pega(o.c) || {};
        poe(o.c, { src: dados, largura: w2, altura: h2, alt: atual.alt || '' });
        pinta();
        avisa('aceita', 'Imagem aceita: ' + W + ' × ' + H + ' px' + (k < 1 ? ', guardada em ' + w2 + ' × ' + h2 + ' px' : '') + '.');
        mudou();
      };
      im.onerror = function () { URL.revokeObjectURL(url); inp.value = ''; avisa('recusa', 'Não deu para ler este arquivo. Use uma imagem JPG, PNG ou WebP.'); };
      im.src = url;
    });
    var acoes = el('div', { classe: 'imagem-acoes' }, [inp, lab,
      o.permiteVazio ? el('button', {
        type: 'button', classe: 'bt bt-vz', texto: 'Só letras',
        'aria-label': 'Usar capa só com letras, a partir do nome',
        onclick: function () { poe(o.c, null); pinta(); avisa('aceita', 'A capa agora é só com letras, a partir do nome.'); mudou(); }
      }) : null]);
    pinta();
    return el('div', { classe: 'campo', 'data-campo': o.c }, [
      el('span', { classe: 'rotulo', texto: o.rotulo }),
      el('div', { classe: 'imagem-ed' }, [quadro, el('div', { classe: 'imagem-info' }, [medida, acoes, aviso])])
    ]);
  }

  /* ---------- cartões ---------- */
  var resumosFn = [];
  function resumos() { resumosFn.forEach(function (f) { f(); }); }
  function chave(rotulo, c, aoMudar) {
    var b = el('button', { type: 'button', classe: 'chave', role: 'switch', 'aria-checked': pega(c) !== false ? 'true' : 'false', 'aria-label': 'Mostrar ' + rotulo });
    b.appendChild(el('i', { 'aria-hidden': 'true' }));
    b.addEventListener('click', function () {
      var novo = pega(c) === false;
      poe(c, novo);
      b.setAttribute('aria-checked', novo ? 'true' : 'false');
      if (aoMudar) aoMudar(novo);
      anuncia(rotulo + (novo ? ' aparece na página.' : ' escondido: não aparece na página.'));
      mudou();
    });
    return b;
  }
  function cartao(o) {
    // o: { id, titulo, resumo(), corpo[], chave, alca, mover[], li }
    var corpoId = 'corpo-' + o.id, aberto = !!abertos[o.id];
    var res = el('span', { texto: o.resumo() });
    resumosFn.push(function () { res.textContent = o.resumo(); });
    var bEditar = el('button', { type: 'button', classe: 'btr editar', 'aria-expanded': aberto ? 'true' : 'false', 'aria-controls': corpoId, 'aria-label': 'Editar ' + o.titulo, title: 'Editar' });
    bEditar.innerHTML = SVG.abre;
    var raiz = el(o.li ? 'li' : 'section', { classe: 'cartao bloco' + (aberto ? '' : ' fechado'), 'data-bloco': o.id, 'aria-label': o.li ? null : o.titulo });
    bEditar.addEventListener('click', function () {
      abertos[o.id] = !abertos[o.id];
      raiz.classList.toggle('fechado', !abertos[o.id]);
      bEditar.setAttribute('aria-expanded', abertos[o.id] ? 'true' : 'false');
    });
    var cab = el('div', { classe: 'cartao-cab' }, [
      o.alca || null,
      el('div', { classe: 'cartao-tit' }, [el('b', { texto: o.titulo }), res]),
      o.chave || null
    ].concat(o.mover || []).concat([bEditar]));
    raiz.appendChild(cab);
    raiz.appendChild(el('div', { classe: 'cartao-corpo', id: corpoId }, o.corpo));
    if (o.oculto) raiz.classList.add('oculto');
    return raiz;
  }

  /* ---------- listas de itens dentro de um bloco ---------- */
  function moveItem(lista, i, j, foco) {
    var x = lista.splice(i, 1)[0];
    lista.splice(j, 0, x);
    anuncia('Item movido para a posição ' + (j + 1) + ' de ' + lista.length + '.');
    mudou(); desenha(foco);
  }
  function itensEd(o) {
    // o: { b, bi, rotulo(it,i), campos(base,i), novo(), max, nomeItem }
    var lista = o.b.itens, ul = el('ol', { classe: 'itens-ed' });
    lista.forEach(function (it, i) {
      var base = 'blocos.' + o.bi + '.itens.' + i;
      var cab = el('div', { classe: 'item-ed-cab' }, [
        el('b', { texto: o.rotulo(it, i) }),
        btr(SVG.sobe, 'Subir ' + o.nomeItem(it, i), function () { moveItem(lista, i, i - 1, 'item-' + o.b.id + '-' + (i - 1)); }, i === 0),
        btr(SVG.desce, 'Descer ' + o.nomeItem(it, i), function () { moveItem(lista, i, i + 1, 'item-' + o.b.id + '-' + (i + 1)); }, i === lista.length - 1),
        btr(SVG.tira, 'Remover ' + o.nomeItem(it, i), function () { lista.splice(i, 1); anuncia(o.nomeItem(it, i) + ' removido.'); mudou(); desenha('mais-' + o.b.id); }, lista.length <= 1)
      ]);
      ul.appendChild(el('li', { classe: 'item-ed', id: 'item-' + o.b.id + '-' + i, tabindex: '-1' }, [cab].concat(o.campos(base, i, it))));
    });
    var mais = el('button', { type: 'button', classe: 'mais', id: 'mais-' + o.b.id, disabled: lista.length >= o.max || null, texto: '+ ' + o.textoMais });
    mais.addEventListener('click', function () {
      lista.push(o.novo());
      abertos[o.b.id] = true;
      anuncia('Item acrescentado em ' + NOMES[o.b.tipo] + '.');
      mudou(); desenha('f-blocos-' + o.bi + '-itens-' + (lista.length - 1) + (o.campoFoco ? '-' + o.campoFoco : ''));
    });
    return [ul, mais];
  }

  var FORM = {
    frentes: function (b, bi) {
      var oabId = 'oab-' + b.id, ul = el('ol', { classe: 'itens-ed' });
      b.itens.forEach(function (t, i) {
        ul.appendChild(el('li', { classe: 'frente-ed' }, [
          campo({ rotulo: 'Frente ' + (i + 1), c: 'blocos.' + bi + '.itens.' + i, limite: L.frente, oab: oabId }),
          btr(SVG.tira, 'Remover a frente ' + (t || (i + 1)), function () { b.itens.splice(i, 1); mudou(); desenha('mais-' + b.id); }, b.itens.length <= 1)
        ]));
      });
      var mais = el('button', { type: 'button', classe: 'mais', id: 'mais-' + b.id, disabled: b.itens.length >= R.maximo.frentes || null, texto: '+ Acrescentar frente' });
      mais.addEventListener('click', function () { b.itens.push(''); mudou(); desenha('f-blocos-' + bi + '-itens-' + (b.itens.length - 1)); });
      return [notaOab(oabId),
        campo({ rotulo: 'Etiqueta', c: 'blocos.' + bi + '.etiqueta', limite: L.etiqueta, oab: oabId }),
        campo({ rotulo: 'Título', c: 'blocos.' + bi + '.titulo', limite: L.titulo, dica: 'A palavra entre asteriscos sai em itálico: Onde eu *atuo.*', oab: oabId }),
        el('p', { classe: 'grupo-tit', texto: 'Palavras (até ' + R.maximo.frentes + ')' }), ul, mais];
    },
    cursos: function (b, bi) {
      var oabId = 'oab-' + b.id;
      return [notaOab(oabId),
        campo({ rotulo: 'Etiqueta', c: 'blocos.' + bi + '.etiqueta', limite: L.etiqueta, oab: oabId }),
        campo({ rotulo: 'Título', c: 'blocos.' + bi + '.titulo', limite: L.titulo, dica: 'A palavra entre asteriscos sai em itálico.', oab: oabId }),
        el('p', { classe: 'grupo-tit', texto: 'O primeiro aparece em destaque' })
      ].concat(itensEd({
        b: b, bi: bi, max: R.maximo.cursos, textoMais: 'Acrescentar curso ou livro', campoFoco: 'nome',
        rotulo: function (it, i) { return (i + 1) + (i === 0 ? ' · destaque' : ''); },
        nomeItem: function (it) { return it.nome || 'item'; },
        novo: function () { return { nome: 'Novo curso', tipo: 'Curso online', assunto: '', link: '', capa: null }; },
        campos: function (base) {
          return [
            campo({ rotulo: 'Nome', c: base + '.nome', limite: L.cursoNome, oab: oabId }),
            el('div', { classe: 'duas' }, [
              campo({ rotulo: 'Tipo', c: base + '.tipo', tipo: 'select', opcoes: R.tipos }),
              campo({ rotulo: 'Assunto', c: base + '.assunto', limite: L.cursoAssunto, oab: oabId })
            ]),
            campo({ rotulo: 'Link', c: base + '.link', tipo: 'link', limite: L.link }),
            campoImagem({ rotulo: 'Capa', c: base + '.capa', regra: 'capa', permiteVazio: true, semImagem: 'Só letras' })
          ];
        }
      }));
    },
    videos: function (b, bi) {
      var oabId = 'oab-' + b.id;
      return [notaOab(oabId),
        campo({ rotulo: 'Etiqueta', c: 'blocos.' + bi + '.etiqueta', limite: L.etiqueta, oab: oabId }),
        campo({ rotulo: 'Título', c: 'blocos.' + bi + '.titulo', limite: L.titulo, dica: 'A palavra entre asteriscos sai em itálico.', oab: oabId })
      ].concat(itensEd({
        b: b, bi: bi, max: R.maximo.videos, textoMais: 'Acrescentar vídeo', campoFoco: 'titulo',
        rotulo: function (it, i) { return 'Vídeo ' + (i + 1); },
        nomeItem: function (it, i) { return 'o vídeo ' + (i + 1); },
        novo: function () { return { titulo: 'Novo vídeo', origem: 'Instagram', link: '', mini: null }; },
        campos: function (base) {
          return [
            campo({ rotulo: 'Título do vídeo', c: base + '.titulo', tipo: 'area', limite: L.videoTitulo, oab: oabId }),
            campo({ rotulo: 'Origem', c: base + '.origem', limite: L.videoOrigem, dica: 'Ex.: Instagram, Canal do escritório' }),
            campo({ rotulo: 'Link', c: base + '.link', tipo: 'link', limite: L.link }),
            campoImagem({ rotulo: 'Miniatura', c: base + '.mini', regra: 'mini' })
          ];
        }
      }));
    },
    escritorio: function (b, bi) {
      var oabId = 'oab-' + b.id;
      return [notaOab(oabId),
        campo({ rotulo: 'Título do bloco', c: 'blocos.' + bi + '.etiqueta', limite: L.etiqueta, oab: oabId }),
        el('div', { classe: 'duas' }, [
          campo({ rotulo: 'Nome', c: 'blocos.' + bi + '.nome', limite: L.escritorioNome, oab: oabId }),
          campo({ rotulo: 'Complemento', c: 'blocos.' + bi + '.complemento', limite: L.escritorioComplemento })
        ]),
        campo({ rotulo: 'Texto', c: 'blocos.' + bi + '.texto', tipo: 'area', limite: L.escritorioTexto, oab: oabId }),
        el('div', { classe: 'duas' }, [
          campo({ rotulo: 'Texto do botão', c: 'blocos.' + bi + '.botao', limite: L.botao }),
          campo({ rotulo: 'Link', c: 'blocos.' + bi + '.link', tipo: 'link', limite: L.link, dica: 'Endereço do site do escritório' })
        ])];
    },
    redes: function (b, bi) {
      var oabId = 'oab-' + b.id;
      return [notaOab(oabId),
        campo({ rotulo: 'Etiqueta', c: 'blocos.' + bi + '.etiqueta', limite: L.etiqueta, oab: oabId }),
        campo({ rotulo: 'Título', c: 'blocos.' + bi + '.titulo', limite: L.titulo, dica: 'A palavra entre asteriscos sai em itálico.', oab: oabId })
      ].concat(itensEd({
        b: b, bi: bi, max: R.maximo.redes, textoMais: 'Acrescentar rede', campoFoco: 'rede',
        rotulo: function (it, i) { return 'Rede ' + (i + 1); },
        nomeItem: function (it) { return it.rede || 'a rede'; },
        novo: function () { return { rede: 'Nova rede', endereco: '@', seguidores: '', link: '' }; },
        campos: function (base) {
          return [
            el('div', { classe: 'duas' }, [
              campo({ rotulo: 'Rede', c: base + '.rede', limite: L.rede }),
              campo({ rotulo: 'Seguidores (opcional)', c: base + '.seguidores', limite: L.seguidores, dica: 'Aparece em destaque. Ex.: 46 mil' })
            ]),
            campo({ rotulo: 'Endereço', c: base + '.endereco', limite: L.endereco }),
            campo({ rotulo: 'Link', c: base + '.link', tipo: 'link', limite: L.link })
          ];
        }
      }));
    }
  };

  /* ---------- reordenar blocos: arrastando pela alça (mouse ou dedo) ou pelos botões (teclado) ---------- */
  // a faixa útil da tela: abaixo da barra presa no topo (e das abas) e acima das ações presas embaixo (celular)
  function bordas() {
    var topo = d.querySelector('.adm-topo').getBoundingClientRect().bottom, abasEl = d.querySelector('.abas');
    if (abasEl && getComputedStyle(abasEl).display !== 'none') topo = Math.max(topo, abasEl.getBoundingClientRect().bottom);
    var acoes = d.querySelector('.adm-acoes'), baixo = getComputedStyle(acoes).position === 'fixed' ? acoes.getBoundingClientRect().top : w.innerHeight;
    return { topo: topo, baixo: baixo };
  }
  function moveBloco(i, j, focoId) {
    var a = estado.blocos, x = a.splice(i, 1)[0];
    a.splice(j, 0, x);
    anuncia(NOMES[x.tipo] + ' agora é o bloco ' + (j + 1) + ' de ' + a.length + '.');
    mudou(); desenha(focoId);
  }
  function arrasta(e, alca, li, i) {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    e.preventDefault();
    var lista = li.parentNode, irmaos = Array.prototype.slice.call(lista.children);
    // medidas na coordenada da página (não da tela): a lista pode rolar durante o arraste
    var sy = function () { return w.scrollY || w.pageYOffset || 0; };
    var caixas = irmaos.map(function (x) { var r = x.getBoundingClientRect(); return { topo: r.top + sy(), alt: r.height }; });
    var y0 = e.clientY + sy(), yTela = e.clientY, destino = i, passo = caixas[i].alt + 14, ativo = true;
    li.classList.add('arrastando');
    try { alca.setPointerCapture(e.pointerId); } catch (er) { /* sem captura: segue pelo documento */ }
    // perto da barra de cima ou das ações de baixo, a página rola sozinha (no celular a lista não cabe inteira na tela)
    function rola() {
      if (!ativo) return;
      var b = bordas(), v = 0, zona = 56;
      if (yTela < b.topo + zona) v = -Math.min(18, Math.ceil((b.topo + zona - yTela) / 3));
      else if (yTela > b.baixo - zona) v = Math.min(18, Math.ceil((yTela - (b.baixo - zona)) / 3));
      if (v) { var antes = sy(); w.scrollTo({ top: antes + v, behavior: 'instant' }); if (sy() !== antes) calcula(); }
      w.requestAnimationFrame(rola);
    }
    w.requestAnimationFrame(rola);
    function move(ev) { yTela = ev.clientY; calcula(); }
    function calcula() {
      var dy = yTela + sy() - y0, centro = caixas[i].topo + caixas[i].alt / 2 + dy;
      li.style.transform = 'translateY(' + dy + 'px)';
      destino = i;
      irmaos.forEach(function (x, k) {
        if (k === i) return;
        var meio = caixas[k].topo + caixas[k].alt / 2;
        if (k < i && centro < meio) destino = Math.min(destino, k);
        if (k > i && centro > meio) destino = Math.max(destino, k);
      });
      irmaos.forEach(function (x, k) {
        if (k === i) return;
        var t = 0;
        if (i < destino && k > i && k <= destino) t = -passo;
        if (i > destino && k < i && k >= destino) t = passo;
        x.style.transform = t ? 'translateY(' + t + 'px)' : '';
      });
    }
    function solta() {
      ativo = false;
      alca.removeEventListener('pointermove', move);
      alca.removeEventListener('pointerup', solta);
      alca.removeEventListener('pointercancel', solta);
      irmaos.forEach(function (x) { x.style.transform = ''; });
      li.classList.remove('arrastando');
      if (destino !== i) moveBloco(i, destino);
    }
    alca.addEventListener('pointermove', move);
    alca.addEventListener('pointerup', solta);
    alca.addEventListener('pointercancel', solta);
  }

  /* ---------- o editor inteiro ---------- */
  var editor = d.getElementById('editor');
  // o navegador às vezes deixa o campo focado colado na borda ou atrás de uma barra presa: aqui ele entra inteiro
  editor.addEventListener('focusin', function (e) {
    var t = e.target, alvo = t.type === 'file' ? d.querySelector('label[for="' + t.id + '"]') : t;
    if (!alvo) return;
    w.requestAnimationFrame(function () {
      var r = alvo.getBoundingClientRect(), b = bordas();
      if (r.top < b.topo + 8 || r.bottom > b.baixo - 8) alvo.scrollIntoView({ block: 'nearest', behavior: 'instant' });
    });
  });
  function desenha(focoId) {
    var ativo = focoId || (d.activeElement && d.activeElement.id) || null;
    resumosFn = [];
    editor.textContent = '';
    editor.appendChild(el('p', { classe: 'dica', texto: 'Abra um bloco para editar. Para mudar a ordem, arraste pela alça ou use as setas. O interruptor mostra ou esconde o bloco na página.' }));

    // perfil (fixo no topo)
    var oabP = 'oab-perfil';
    editor.appendChild(cartao({
      id: 'perfil', titulo: 'Perfil', resumo: function () { return estado.perfil.nome; },
      corpo: [notaOab(oabP),
        campo({ rotulo: 'Nome', c: 'perfil.nome', limite: L.nome, oab: oabP }),
        campo({ rotulo: 'Linha de apresentação', c: 'perfil.linha', tipo: 'area', limite: L.linha, oab: oabP }),
        campoImagem({ rotulo: 'Retrato', c: 'perfil.retrato', regra: 'retrato' }),
        campo({ rotulo: 'Descrição do retrato (para quem não enxerga a imagem)', c: 'perfil.retrato.alt', tipo: 'area', limite: 160 }),
        campo({ rotulo: 'Registro na OAB', c: 'perfil.oab', soLeitura: true, dica: 'Obrigatório na publicidade do advogado. Fica fixo: o painel não muda o registro.' })]
    }));

    // botão principal (fixo na abertura)
    var oabB = 'oab-principal';
    editor.appendChild(cartao({
      id: 'principal', titulo: 'Botão principal',
      resumo: function () { return (estado.principal.visivel === false ? 'Escondido · ' : '') + estado.principal.texto; },
      chave: chave('o botão principal', 'principal.visivel'),
      corpo: [notaOab(oabB),
        campo({ rotulo: 'Texto do botão', c: 'principal.texto', limite: L.botao, oab: oabB }),
        campo({ rotulo: 'Número do WhatsApp', c: 'principal.numero', tipo: 'numero', limite: L.numero, dica: 'Só números, com 55 e o DDD. Ex.: 5527997474767' }),
        campo({ rotulo: 'Mensagem pronta', c: 'principal.mensagem', tipo: 'area', limite: L.mensagem, oab: oabB, dica: 'Vai escrita quando a pessoa abre o WhatsApp. A chamada final usa o mesmo número e a mesma mensagem.' })]
    }));

    // blocos do meio: reordenáveis
    editor.appendChild(el('h2', { classe: 'grupo-tit', texto: 'Blocos da página, na ordem' }));
    var ol = el('ol', { classe: 'blocos', id: 'blocos' });
    estado.blocos.forEach(function (b, bi) {
      var alca = el('span', { classe: 'alca', 'aria-hidden': 'true', title: 'Arraste para mudar a ordem' });
      alca.innerHTML = SVG.alca;
      var li = cartao({
        id: b.id, titulo: NOMES[b.tipo], li: true, oculto: b.visivel === false,
        resumo: function () {
          var r = b.tipo === 'frentes' ? b.itens.join(', ') : b.tipo === 'escritorio' ? b.nome :
            b.tipo === 'redes' ? b.itens.map(function (x) { return x.rede; }).join(', ') :
            b.itens.length + (b.tipo === 'cursos' ? (b.itens.length === 1 ? ' item' : ' itens') : (b.itens.length === 1 ? ' vídeo' : ' vídeos'));
          return (b.visivel === false ? 'Escondido · ' : '') + r;
        },
        alca: alca,
        chave: chave(NOMES[b.tipo], 'blocos.' + bi + '.visivel', function (v) { li.classList.toggle('oculto', !v); }),
        mover: [
          el('span', { classe: 'vh', id: 'pos-' + b.id, texto: 'Bloco ' + (bi + 1) + ' de ' + estado.blocos.length }),
          btr(SVG.sobe, 'Subir ' + NOMES[b.tipo], function () { moveBloco(bi, bi - 1, 'sobe-' + b.id); }, bi === 0),
          btr(SVG.desce, 'Descer ' + NOMES[b.tipo], function () { moveBloco(bi, bi + 1, 'desce-' + b.id); }, bi === estado.blocos.length - 1)
        ],
        corpo: FORM[b.tipo](b, bi)
      });
      var bs = li.querySelectorAll('.cartao-cab .btr');
      bs[0].id = 'sobe-' + b.id; bs[1].id = 'desce-' + b.id;
      alca.addEventListener('pointerdown', function (e) { arrasta(e, alca, li, bi); });
      ol.appendChild(li);
    });
    editor.appendChild(ol);

    // chamada final (fixa no fim)
    var oabC = 'oab-chamada';
    editor.appendChild(cartao({
      id: 'chamada', titulo: 'Chamada final',
      resumo: function () { return (estado.chamada.visivel === false ? 'Escondida · ' : '') + semAst(estado.chamada.titulo); },
      chave: chave('a chamada final', 'chamada.visivel'),
      corpo: [notaOab(oabC),
        campo({ rotulo: 'Título', c: 'chamada.titulo', limite: L.chamadaTitulo, oab: oabC, dica: 'A palavra entre asteriscos sai em itálico: Fale *comigo.*' }),
        campo({ rotulo: 'Texto do botão', c: 'chamada.botao', limite: L.chamadaBotao, oab: oabC, dica: 'Use um texto diferente do botão principal.' })]
    }));

    editor.appendChild(el('div', { classe: 'editor-pe' }, [
      el('button', { type: 'button', classe: 'bt bt-vz', id: 'descartar', texto: salvoEm ? 'Descartar rascunho' : 'Descartar alterações', hidden: (!salvoEm && !sujo) || null, onclick: descartar }),
      el('a', { classe: 'bt bt-vz', href: '../index.html', texto: 'Abrir a página' })
    ]));

    if (ativo) { var alvo = d.getElementById(ativo); if (alvo) { abreAte(alvo); alvo.focus(); } }
  }
  function abreAte(alvo) {
    var c = alvo.closest('.cartao');
    if (c && c.classList.contains('fechado')) {
      var id = c.getAttribute('data-bloco');
      abertos[id] = true;
      c.classList.remove('fechado');
      var be = c.querySelector('.editar');
      if (be) be.setAttribute('aria-expanded', 'true');
    }
  }

  /* ---------- salvar, publicar, descartar ---------- */
  var dlg = d.getElementById('dlg'), dlgTit = d.getElementById('dlg-tit'), dlgCorpo = d.getElementById('dlg-corpo'), dlgAcoes = d.getElementById('dlg-acoes');
  function dialogo(titulo, corpo, acoes) {
    dlgTit.textContent = titulo;
    dlgCorpo.textContent = '';
    corpo.forEach(function (x) { dlgCorpo.appendChild(x); });
    dlgAcoes.textContent = '';
    acoes.forEach(function (x) { dlgAcoes.appendChild(x); });
    if (dlg.showModal) dlg.showModal(); else dlg.setAttribute('open', '');
    var primeiro = dlg.querySelector('ul button, .dlg-acoes .bt');
    if (primeiro) primeiro.focus();
  }
  function fecha() { if (dlg.close) dlg.close(); else dlg.removeAttribute('open'); }
  function btFechar(texto) { return el('button', { type: 'button', classe: 'bt' + (texto ? ' bt-vz' : ''), texto: texto || 'Fechar', onclick: fecha }); }

  function salva(silencio) {
    try {
      localStorage.setItem(CH_RASC, JSON.stringify({ salvoEm: Date.now(), dados: estado }));
      salvoEm = Date.now(); sujo = false; atualizaEstado();
      if (!silencio) anuncia('Rascunho salvo neste navegador.');
      return true;
    } catch (e) {
      dialogo('Não deu para salvar', [el('p', { texto: 'O navegador recusou guardar o rascunho: nesta demonstração as imagens ficam no próprio navegador, e o espaço é pequeno. Na versão final, as imagens vão para o servidor.' })], [btFechar()]);
      return false;
    }
  }
  function marcaProblemas(pr) {
    editor.querySelectorAll('[aria-invalid="true"]').forEach(limpaErro);
    pr.forEach(function (p) { var ent = editor.querySelector('[data-c="' + p.campo + '"]'); if (ent) mostraErro(ent, 'Corrija antes de publicar: ' + p.msg + '.'); });
  }
  function publica() {
    var pr = M.problemas(estado);
    marcaProblemas(pr);
    if (pr.length) {
      dialogo('Antes de publicar', [
        el('p', { texto: pr.length === 1 ? 'Falta corrigir um ponto. A página não publica com link vazio, "#" ou incompleto.' : 'Faltam ' + pr.length + ' pontos. A página não publica com link vazio, "#" ou incompleto.' }),
        el('ul', null, pr.map(function (p) {
          return el('li', null, [el('button', {
            type: 'button', onclick: function () {
              fecha();
              var ent = editor.querySelector('[data-c="' + p.campo + '"]');
              if (ent) { abreAte(ent); ent.focus(); }
            }
          }, [el('b', { texto: p.onde }), ': ' + p.msg])]);
        }))
      ], [btFechar()]);
      return;
    }
    if (!salva(true)) return;
    dialogo('Pronto para publicar', [
      el('p', { texto: 'Na versão final, este botão publica a página na hora, guarda a versão anterior e deixa desfazer.' }),
      el('p', { texto: 'Nesta demonstração nada sai do seu navegador: o rascunho ficou salvo aqui, e a página mostra o rascunho só para você, com uma faixa de aviso.' })
    ], [btFechar('Fechar'), el('a', { classe: 'bt', href: '../index.html', texto: 'Ver a página com o rascunho' })]);
  }
  function descartar() {
    dialogo(salvoEm ? 'Descartar o rascunho?' : 'Descartar as alterações?', [el('p', { texto: salvoEm ? 'O rascunho salvo neste navegador é apagado e o painel volta para a versão publicada.' : 'As alterações ainda não salvas são desfeitas e o painel volta para a versão publicada.' })], [
      btFechar('Manter'),
      el('button', {
        type: 'button', classe: 'bt', texto: 'Descartar', onclick: function () {
          try { localStorage.removeItem(CH_RASC); } catch (e) { /* nada guardado */ }
          estado = clone(PUB); salvoEm = null; sujo = false; abertos = {};
          fecha(); desenha(); atualizaEstado(); previa();
          anuncia('Rascunho descartado. Você está editando a versão publicada.');
        }
      })
    ]);
  }
  d.getElementById('salvar').addEventListener('click', function () { salva(false); });
  d.getElementById('publicar').addEventListener('click', publica);
  w.addEventListener('beforeunload', function (e) { if (sujo) { e.preventDefault(); e.returnValue = ''; } });

  /* ---------- pré-visualização ao vivo ---------- */
  var tela = d.getElementById('tela'), pronta = false, modoVista = html.getAttribute('data-modo') === 'claro' ? 'claro' : 'escuro', tPrev = null;
  function previa() {
    clearTimeout(tPrev);
    tPrev = setTimeout(function () {
      if (!pronta || !tela.contentWindow) return;
      tela.contentWindow.postMessage({ vj: 'painel', dados: estado, modo: modoVista }, w.location.origin);
    }, 120);
  }
  w.addEventListener('message', function (e) {
    if (e.origin !== w.location.origin || !e.data || e.data.vj !== 'pagina-pronta') return;
    pronta = true; previa();
  });
  tela.addEventListener('load', function () { pronta = true; previa(); });
  var botoesModo = d.querySelectorAll('.vista-modo button');
  function pintaVista() { botoesModo.forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-modo') === modoVista ? 'true' : 'false'); }); }
  botoesModo.forEach(function (b) { b.addEventListener('click', function () { modoVista = b.getAttribute('data-modo'); pintaVista(); previa(); }); });
  pintaVista();

  /* ---------- abas do celular ---------- */
  var abas = [d.getElementById('aba-editor'), d.getElementById('aba-vista')];
  function escolheAba(i, foca) {
    abas.forEach(function (a, k) { a.setAttribute('aria-selected', k === i ? 'true' : 'false'); a.tabIndex = k === i ? 0 : -1; });
    app.setAttribute('data-aba', i === 0 ? 'editor' : 'vista');
    if (foca) abas[i].focus();
    if (i === 1) previa();
  }
  // os papéis de aba só valem quando as abas aparecem (celular e tablet); no computador são duas regiões lado a lado
  var mq = w.matchMedia ? w.matchMedia('(max-width: 1040px)') : null;
  function papeis() {
    var cel = !mq || mq.matches;
    [['editor', 'Editar a página'], ['vista', 'Pré-visualização']].forEach(function (p) {
      var s = d.getElementById(p[0]);
      if (cel) { s.setAttribute('role', 'tabpanel'); s.setAttribute('aria-labelledby', 'aba-' + p[0]); s.removeAttribute('aria-label'); }
      else { s.removeAttribute('role'); s.removeAttribute('aria-labelledby'); s.setAttribute('aria-label', p[1]); }
    });
  }
  papeis();
  if (mq) { if (mq.addEventListener) mq.addEventListener('change', papeis); else if (mq.addListener) mq.addListener(papeis); }
  abas.forEach(function (a, i) {
    a.addEventListener('click', function () { escolheAba(i, false); });
    a.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); escolheAba(i === 0 ? 1 : 0, true); }
    });
  });

  if (entrou) abrePainel(false);
})();
