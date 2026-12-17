/* Vicente Júnior · página de links
   O HTML e o CSS já entregam a página inteira. Este arquivo acrescenta, sem biblioteca nenhuma:
   1) a troca de versão (clara/escura), guardada no aparelho;
   2) o carregamento com progresso real e a vinheta (uma vez por sessão), com "Pular";
   3) a revelação ao rolar (IntersectionObserver) e a contagem dos números;
   4) o que acompanha a rolagem, só com transform: anel, retrato, arco final e a luz do topo;
   5) o índice: marca a parte em que a pessoa está;
   6) o rascunho da demonstração: se o painel salvou um rascunho neste navegador, a página monta o
      rascunho com monta.js e mostra a faixa "Você está vendo o rascunho da demonstração · voltar ao publicado";
   7) a pré-visualização do painel (?painel): recebe os dados por postMessage e monta na hora.
   Sem rascunho, o HTML publicado (gerado a partir de dados.js) fica como veio: nada é montado de novo. */
(function () {
  'use strict';

  var d = document, w = window, html = d.documentElement;
  var CHAVE = 'vp-modo'; // a mesma chave do site do escritório: a escolha acompanha quem passa de um para o outro
  var calmo = !!(w.matchMedia && w.matchMedia('(prefers-reduced-motion: reduce)').matches);
  var raf = function (f) { return w.requestAnimationFrame(f); };

  /* ---------- 1. versão clara / escura ---------- */
  var btModo = d.getElementById('modo');
  function pintaModo() {
    var escuro = html.getAttribute('data-modo') !== 'claro';
    if (btModo) btModo.setAttribute('aria-label', escuro ? 'Mudar para a versão clara' : 'Mudar para a versão escura');
  }
  if (btModo) {
    btModo.addEventListener('click', function () {
      var novo = html.getAttribute('data-modo') === 'claro' ? 'escuro' : 'claro';
      html.setAttribute('data-modo', novo);
      try { localStorage.setItem(CHAVE, novo); } catch (e) { /* sem armazenamento: vale só nesta visita */ }
      pintaModo();
    });
  }
  pintaModo();

  /* ---------- 2. carregamento (progresso real) + vinheta ----------
     O script do <head> liga a classe vin-on só na primeira visita da sessão.
     Carregamento: fontes prontas (40%), imagem da abertura decodificada (40%), dois quadros seguidos sem travar (20%);
     teto de 2,5 s. Depois a vinheta toca 2 s (CSS) e a cortina sobe; a entrada da abertura começa junto com a cortina.
     "Pular", qualquer toque, tecla ou rolagem: direto para a página. */
  var vin = d.getElementById('vin');
  if (vin && html.classList.contains('vin-on')) {
    html.classList.add('vin-js');   // a entrada da abertura espera a classe vin-abre (sem este arquivo ela não espera)
    var num = d.getElementById('vin-num'), barra = d.getElementById('vin-barra');
    var saiu = false, tocando = false, real = 0, visto = 0, t0 = w.performance.now(), relogio = null;
    var abre = function () { html.classList.add('vin-abre'); };
    var pula = function () { sai(true); };
    var sai = function (pulou) {
      if (saiu) return;
      saiu = true;
      if (relogio) w.clearTimeout(relogio);
      abre();
      html.classList.add(pulou ? 'vin-pulou' : 'vin-saiu');
      vin.removeEventListener('click', pula);
      w.removeEventListener('keydown', pula, true);
      w.removeEventListener('wheel', pula);
      w.removeEventListener('touchmove', pula);
    };
    vin.addEventListener('click', pula);            // o botão "Pular" está dentro dela: o clique nele também chega aqui
    w.addEventListener('keydown', pula, true);
    w.addEventListener('wheel', pula, { passive: true });
    w.addEventListener('touchmove', pula, { passive: true });
    vin.addEventListener('animationend', function (e) { if (e.animationName === 'vin-fim' || e.animationName === 'vin-seguranca') sai(false); });

    var parte = function (v) { var feito = false; return function () { if (!feito) { feito = true; real = Math.min(1, real + v); } }; };
    var fontes = parte(0.4), imagem = parte(0.4), quadros = parte(0.2);
    try { d.fonts.ready.then(fontes, fontes); } catch (e) { fontes(); }
    var fig = d.querySelector('.ab-fig');
    try { (fig && fig.decode ? fig.decode() : Promise.resolve()).then(imagem, imagem); } catch (e) { imagem(); }
    var bons = 0, antes = null;
    var quadro = function (t) {
      if (antes !== null) bons = (t - antes < 50) ? bons + 1 : 0;
      antes = t;
      if (bons >= 2) quadros(); else raf(quadro);
    };
    raf(quadro);

    var toca = function () {
      if (tocando || saiu) return;
      tocando = true;
      html.classList.add('vin-toca');
      // movimento reduzido: só o apagar de 0,5 s. Senão: a cortina começa a subir em 1,5 s e a abertura entra junto
      relogio = w.setTimeout(html.classList.contains('vin-calma') ? function () { sai(false); } : abre, html.classList.contains('vin-calma') ? 520 : 1500);
    };
    var desenha = function (t) {
      if (saiu) return;
      if (t - t0 > 2500) real = 1;                  // teto do carregamento
      visto += (real - visto) * 0.2;
      if (real - visto < 0.005) visto = real;
      if (num) num.textContent = Math.round(visto * 100);
      if (barra) barra.style.transform = 'scaleX(' + visto.toFixed(3) + ')';
      if (visto >= 1) { toca(); return; }
      raf(desenha);
    };
    raf(desenha);
  }

  /* ---------- 6 e 7. rascunho da demonstração e pré-visualização do painel ---------- */
  var RASCUNHO = 'vj-rascunho';
  var busca = w.location.search;
  var noPainel = /[?&]painel(&|=|$)/.test(busca);
  var verPublicado = /[?&]publicado(&|=|$)/.test(busca);
  var col = d.querySelector('.col');
  function monta(dados) {
    if (!col || !w.VJ_MONTA || !dados) return false;
    try { col.innerHTML = w.VJ_MONTA.pagina(dados); return true; } catch (e) { return false; }
  }
  if (noPainel) html.classList.add('no-painel');
  if (!noPainel && !verPublicado) {
    var rasc = null;
    try { rasc = JSON.parse(localStorage.getItem(RASCUNHO) || 'null'); } catch (e) { rasc = null; }
    if (rasc && rasc.dados && monta(rasc.dados)) {
      html.classList.add('com-rascunho');
      var faixa = d.createElement('div');
      faixa.className = 'faixa-rascunho';
      faixa.setAttribute('role', 'status');
      faixa.innerHTML = '<span>Você está vendo o rascunho da demonstração</span> <a href="?publicado">voltar ao publicado</a>';
      d.body.insertBefore(faixa, d.body.firstChild);
      var alturaFaixa = function () { html.style.setProperty('--faixa-h', faixa.offsetHeight + 'px'); };
      alturaFaixa();
      w.addEventListener('resize', alturaFaixa);
    }
  }

  /* ---------- 3. revelação ao rolar e contagem dos números ---------- */
  function conta(el) {
    var m = el.textContent.match(/^(\D*)(\d+)(.*)$/);
    if (!m) return;
    var alvo = +m[2], inicio = null, dura = 1100;
    var passo = function (t) {
      if (inicio === null) inicio = t;
      var p = Math.min(1, (t - inicio) / dura);
      el.textContent = m[1] + Math.round(alvo * (1 - Math.pow(1 - p, 3))) + m[3];
      if (p < 1) raf(passo);
    };
    el.textContent = m[1] + '0' + m[3];
    raf(passo);
  }

  var olho = null;
  function revela(tudo) {
  var pecas = d.querySelectorAll('.rv');
  if (olho) olho.disconnect();
  // pré-visualização do painel: a cada mudança a página é montada de novo e já aparece inteira, sem repetir a entrada
  if (tudo) { for (var k = 0; k < pecas.length; k++) pecas[k].classList.add('on'); return; }
  if (!calmo && 'IntersectionObserver' in w && pecas.length) {
    html.classList.add('rv-on');
    olho = new IntersectionObserver(function (entradas) {
      var ordem = 0;
      entradas.forEach(function (en) {
        if (!en.isIntersecting) return;
        var el = en.target;
        el.style.transitionDelay = (ordem * 80) + 'ms';   // o que entra junto entra em lote, um depois do outro
        ordem += 1;
        el.classList.add('on');
        olho.unobserve(el);
        var n = el.querySelector('[data-conta]');
        if (n) conta(n);
      });
    }, { rootMargin: '0px 0px -7% 0px', threshold: 0.08 });
    for (var i = 0; i < pecas.length; i++) olho.observe(pecas[i]);
  }
  }

  // quem chega pelo teclado não espera a revelação: a peça que recebe o foco (e as que a contêm) aparece na hora,
  // sem transição; depois de dois quadros a transição volta a valer (para o hover e o toque)
  d.addEventListener('focusin', function (e) {
    if (!html.classList.contains('rv-on')) return;
    var p = e.target && e.target.closest ? e.target.closest('.rv') : null, feitas = [];
    while (p) {
      if (!p.classList.contains('on')) {
        p.classList.add('rv-ja', 'on');
        p.style.transitionDelay = '0ms';
        if (olho) olho.unobserve(p);
        feitas.push(p);
      }
      p = p.parentElement ? p.parentElement.closest('.rv') : null;
    }
    if (feitas.length) raf(function () { raf(function () { feitas.forEach(function (x) { x.classList.remove('rv-ja'); }); }); });
  });

  /* ---------- 4 e 5. o que acompanha a rolagem ---------- */
  var topo = d.getElementById('topo-bar');
  var abertura, anel, par, cf, arco, idx, elos = [], alvos = [], topos = [], atual = -1;
  function referencias() {
    abertura = d.getElementById('topo');
    anel = d.getElementById('anel');
    par = d.getElementById('par');
    cf = d.getElementById('falar');
    arco = cf ? cf.querySelector('.cf-anel') : null;
    idx = d.getElementById('idx');
    elos = idx ? Array.prototype.slice.call(idx.querySelectorAll('a[data-sec]')) : [];
    alvos = elos.map(function (a) { return d.getElementById(a.getAttribute('data-sec')); });
    if (idx) idx.addEventListener('focusin', foco);
  }

  function mede() {
    var y = w.scrollY || w.pageYOffset || 0;
    topos = alvos.map(function (el) { return el ? el.getBoundingClientRect().top + y : Infinity; });
    atual = -1;
  }

  function marca(y, alt) {
    if (!elos.length || !idx) return;
    var linha = y + alt * 0.4, novo = 0;
    for (var i = 0; i < topos.length; i++) if (topos[i] <= linha) novo = i;
    if (novo === atual) return;
    atual = novo;
    for (var j = 0; j < elos.length; j++) {
      if (j === novo) elos[j].setAttribute('aria-current', 'true'); else elos[j].removeAttribute('aria-current');
    }
    idx.style.setProperty('--k', novo);
    idx.classList.add('viva');
    // no celular a barra tem rolagem própria: a marca ativa vem para o meio (menos quando o foco do teclado está nela)
    if (idx.scrollWidth > idx.clientWidth + 1 && !idx.contains(d.activeElement)) {
      var a = elos[novo], x = a.offsetLeft - (idx.clientWidth - a.offsetWidth) / 2;
      if (idx.scrollTo) idx.scrollTo({ left: x, behavior: calmo ? 'auto' : 'smooth' }); else idx.scrollLeft = x;
    }
  }

  // foco do teclado numa pílula escondida pela rolagem da barra: ela vem para dentro
  function foco(e) {
    var a = e.target && e.target.closest ? e.target.closest('a') : null;
    if (!a || !idx || idx.scrollWidth <= idx.clientWidth + 1) return;
    if (a.offsetLeft < idx.scrollLeft + 8) idx.scrollLeft = a.offsetLeft - 8;
    else if (a.offsetLeft + a.offsetWidth > idx.scrollLeft + idx.clientWidth - 8) idx.scrollLeft = a.offsetLeft + a.offsetWidth - idx.clientWidth + 8;
  }

  var marcado = false;
  function pinta() {
    marcado = false;
    var y = w.scrollY || w.pageYOffset || 0, alt = w.innerHeight;
    if (topo) topo.classList.toggle('rolou', y > 24);
    if (!calmo) {
      // a abertura sai: o anel cresce e desce; o retrato desce mais devagar (só desce: imagem não se amplia)
      var h = (abertura && abertura.offsetHeight) || alt;
      if (y <= h) {
        var p = Math.max(0, y / h);
        if (anel) anel.style.transform = 'translate3d(0,' + (p * 30).toFixed(1) + 'px,0) scale(' + (1 + p * 0.22).toFixed(3) + ')';
        if (par) par.style.transform = 'translate3d(0,' + (p * 16).toFixed(1) + 'px,0)';
      }
      // o arco da chamada final acompanha a passagem da seção
      if (arco) {
        var r = cf.getBoundingClientRect();
        if (r.top < alt && r.bottom > 0) {
          var q = (alt - r.top) / (alt + r.height);
          arco.style.transform = 'translate3d(0,' + ((0.5 - q) * 90).toFixed(1) + 'px,0) scale(' + (0.94 + q * 0.12).toFixed(3) + ')';
        }
      }
    }
    marca(y, alt);
  }
  function pede() {
    if (marcado) return;
    marcado = true;
    raf(pinta);
  }

  function liga(tudo) { referencias(); revela(tudo); mede(); pinta(); }
  liga();

  // pré-visualização do painel: os dados chegam por postMessage (só da mesma origem) e a página é montada de novo
  if (noPainel) {
    // na pré-visualização os links não saem da página (nem WhatsApp nem cursos); só o índice (#) funciona
    d.addEventListener('click', function (e) {
      var a = e.target.closest && e.target.closest('a[href]');
      if (a && a.getAttribute('href').charAt(0) !== '#') e.preventDefault();
    }, true);
    w.addEventListener('message', function (e) {
      if (e.origin !== w.location.origin || !e.data || e.data.vj !== 'painel') return;
      if (e.data.modo === 'claro' || e.data.modo === 'escuro') { html.setAttribute('data-modo', e.data.modo); pintaModo(); }
      if (e.data.dados && monta(e.data.dados)) liga(true);
    });
    try { w.parent.postMessage({ vj: 'pagina-pronta' }, w.location.origin); } catch (e) { /* aberta fora do painel */ }
  }

  w.addEventListener('scroll', pede, { passive: true });
  w.addEventListener('resize', function () { mede(); pede(); });
  w.addEventListener('load', function () { mede(); pede(); });
  if (d.fonts && d.fonts.ready && d.fonts.ready.then) d.fonts.ready.then(function () { mede(); pede(); });
})();
