/* Vicente & Paquiela Advogados · comportamento do site
   Ordem: 1 montar a página com o data.js · 2 rolagem, topbar e índice
          3 menu completo e versão clara/escura · 4 carregamento, vinheta e entrada da abertura
          5 animações da rolagem (palco da estátua incluído) · 6 tocador da sequência 3D · 7 halo e botões (só mouse)
          8 formulário em etapas · 9 artigo de cada área (#id): a página que vira.
   Sem GSAP (rede fora do ar) ou com "menos movimento" ligado, tudo aparece parado e funciona igual. */
(function () {
  'use strict';

  const D = window.VP;                      // conteúdo: js/data.js
  const doc = document, html = doc.documentElement;
  const $ = (s, c) => (c || doc).querySelector(s);
  const $$ = (s, c) => Array.prototype.slice.call((c || doc).querySelectorAll(s));
  const G = window.gsap, ST = window.ScrollTrigger;
  const reduz = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fino = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const toque = window.matchMedia('(hover: none), (pointer: coarse)').matches;   // celular e tablet: estátua suavizada e mais leve
  const anima = !!(G && ST) && !reduz;
  const tituloBase = doc.title;
  const vin = $('#vin');
  let lenis = null;

  if (!D) { if (vin) vin.remove(); return; }   // sem o data.js a página fica parada, mas visível
  if (G && ST) { G.registerPlugin(ST); ST.config({ ignoreMobileResize: true }); }
  // com as animações ligadas, o palco da estátua acompanha o começo da página (position:sticky no CSS)
  if (anima) html.classList.add('viva');
  const carga = window.VPcarga || null;     // o contador do carregamento (script curto do index.html)
  const marco = n => { if (carga) carga.feito(n); };
  marco('scripts');
  const svg = (id, cls) => `<svg class="seta${cls ? ' ' + cls : ''}" aria-hidden="true"><use href="#${id}"/></svg>`;

  /* ---------------------------------------------------------
     utilidades
     --------------------------------------------------------- */
  const dois = n => String(n).padStart(2, '0');
  const ROMANOS = ['I', 'II', 'III', 'IV', 'V', 'VI'];
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const zap = msg => `https://wa.me/${D.whatsapp}?text=${encodeURIComponent(msg)}`;
  const dado = caminho => caminho.split('.').reduce((o, k) => (o == null ? o : o[k]), D);

  // parte um texto em palavras (ou letras), cada palavra dentro de uma máscara, sem perder <em> e afins
  function dividir(el, porLetra) {
    const saida = [], frag = doc.createDocumentFragment();
    (function anda(no, alvo) {
      Array.prototype.slice.call(no.childNodes).forEach(f => {
        if (f.nodeType === 3) {
          f.textContent.split(/(\s+)/).forEach(tok => {
            if (!tok) return;
            if (/^\s+$/.test(tok)) { alvo.appendChild(doc.createTextNode(' ')); return; }
            const p = doc.createElement('span'); p.className = 'pal';
            if (porLetra) {
              Array.from(tok).forEach(c => { const s = doc.createElement('span'); s.className = 'ch'; s.textContent = c; p.appendChild(s); saida.push(s); });
            } else {
              const s = doc.createElement('span'); s.className = 'pi'; s.textContent = tok; p.appendChild(s); saida.push(s);
            }
            alvo.appendChild(p);
          });
        } else if (f.nodeType === 1) {
          const c = f.cloneNode(false); alvo.appendChild(c); anda(f, c);
        }
      });
    })(el, frag);
    el.textContent = '';
    el.appendChild(frag);
    return saida;
  }

  function ir(alvo) {
    if (!alvo) return;
    const inicio = alvo.id === 'topo';
    if (lenis) lenis.scrollTo(inicio ? 0 : alvo, { duration: 1.1, easing: t => 1 - Math.pow(1 - t, 4) });
    else if (inicio) window.scrollTo({ top: 0, behavior: reduz ? 'auto' : 'smooth' });
    else alvo.scrollIntoView({ behavior: reduz ? 'auto' : 'smooth', block: 'start' });
    // quem navega pelo teclado continua a partir da seção de destino
    if (!inicio) { alvo.setAttribute('tabindex', '-1'); alvo.focus({ preventScroll: true }); }
  }

  function travar(sim) {
    html.classList.toggle('trava', sim);
    if (lenis) sim ? lenis.stop() : lenis.start();
  }

  /* ---------------------------------------------------------
     1. montar a página com o data.js
     --------------------------------------------------------- */
  // chamadas de WhatsApp e links: o número, a mensagem pronta e os endereços saem do data.js
  $$('a[data-zap]').forEach(a => { a.href = zap(D.mensagens[a.dataset.zap] || D.mensagens.geral); });
  $$('a[data-link]').forEach(a => { const v = dado(a.dataset.link); if (v) a.href = v; });

  // os três fatos e a frase do manifesto saem do data.js (os mesmos do index.html)
  const fatos = D.fatos || [];
  if (fatos.length) $('#fatos-lista').innerHTML = fatos.map(f => `<div><dt>${esc(f.legenda)}</dt><dd>${esc(f.valor)}</dd></div>`).join('');
  if (D.manifesto) $('#mf-txt').innerHTML = esc(D.manifesto).replace(/\*([^*]+)\*/g, '<em>$1</em>');
  // crédito da estátua: o do modelo 3D (CC BY 4.0); o pôster e os quadros saem dele
  const EST = D.estatua || {};
  function credito() {
    const el = $('#rod-cred'), c = EST.credito3d;
    if (!el || !c) return;
    const lk = (url, txt) => `<a href="${esc(url)}" target="_blank" rel="noopener">${esc(txt)}</a>`;
    el.innerHTML = `Estátua da Justiça: “${esc(c.titulo)}”, de ${esc(c.autor)} (${lk(c.url, c.url.replace(/^https?:\/\/(www\.)?/, ''))}), licença ${lk(c.licencaUrl, c.licenca)}. ${esc(c.modificacao)}`;
  }
  credito();

  // ÁREAS: "Encontre a sua área" (temas em pílulas) e a galeria arrastável de cartões altos, um por área, com a foto dela.
  // Cada capítulo (Consumidor, Criminal) abre o seu trecho da galeria; a barra em pílula leva a ele. O cartão abre o artigo (#id)
  const capDe = it => D.capitulos.find(c => c.id === it.capitulo);
  const numArt = it => 'Art. ' + dois(D.areas.indexOf(it) + 1);
  const cartaoHTML = it => `
    <li class="gal-it" data-temas="${esc((it.temas || []).join(' '))}" data-cap="${esc(it.capitulo)}">
      <a class="card" href="#${esc(it.id)}" data-id="${esc(it.id)}">
        <span class="card-img ph falta" data-arq="${esc(it.imagem || '')}" data-tam="800 × 1066" data-w="800" data-h="1066" data-sizes="(max-width: 900px) 72vw, 19vw"></span>
        <svg class="card-par" aria-hidden="true"><use href="#i-par"/></svg>
        <span class="card-pe"><span class="art-pil">${numArt(it)}</span><span class="card-nome">${esc(it.nome)}</span></span>
      </a>
    </li>`;
  const trilho = $('#gal-trilho'), vista = $('#gal-vista');
  trilho.innerHTML = D.capitulos.map(cap => {
    const itens = D.areas.filter(a => a.capitulo === cap.id);
    return `
    <li class="gal-cap" data-cap="${esc(cap.id)}" id="cap-${esc(cap.id)}">
      <span class="cap-n">Capítulo ${esc(cap.numero)} · ${itens.length} áreas</span>
      <span class="gal-cap-nome">${esc(cap.nome)}</span>
      <span class="cap-p">${esc(cap.texto)}</span>
    </li>` + itens.map(cartaoHTML).join('');
  }).join('');
  // filtro em dois níveis: a barra escolhe o capítulo e as pílulas mostram só os assuntos daquele capítulo, mais "Todas"
  const filtro = $('#filtro');
  let capAtual = D.capitulos[0].id, temaAtual = '';
  function montaPilulas() {
    const doCap = new Set(D.areas.filter(a => a.capitulo === capAtual).reduce((t, a) => t.concat(a.temas || []), []));
    filtro.innerHTML = [{ id: '', nome: 'Todas' }].concat((D.temas || []).filter(t => doCap.has(t.id)))
      .map(t => `<button type="button" class="pil" data-tema="${esc(t.id)}" aria-pressed="${t.id === temaAtual ? 'true' : 'false'}">${esc(t.nome)}</button>`).join('');
  }
  montaPilulas();

  const barra = $('#barra');
  barra.style.setProperty('--n', D.capitulos.length);
  barra.insertAdjacentHTML('beforeend', D.capitulos.map(c => `<button type="button" data-cap="${esc(c.id)}">${esc(c.nome)}</button>`).join(''));
  const botoesBarra = $$('button', barra);
  function ativaCap(i) {
    if (i < 0) return;
    barra.style.setProperty('--k', i);
    botoesBarra.forEach((b, k) => { if (k === i) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); });
  }
  ativaCap(0);

  // imagens de passagem (antes da seção indicada no data.js) e fundos de seção, bem apagados
  (D.passagens || []).forEach(pa => {
    const alvo = $('#' + pa.antes);
    if (!alvo || !pa.id) return;
    alvo.insertAdjacentHTML('beforebegin', `<figure class="passagem ph falta" data-arq="assets/ambiente/${esc(pa.id)}.webp" data-tam="3456 × 1440" data-w="3456" data-h="1440" data-sizes="(max-width: 900px) 290vw, 92vw" data-alt="${esc(pa.alt || '')}"${pa.alt ? '' : ' aria-hidden="true"'}></figure>`);
  });
  (D.fundos || []).forEach(fu => {
    const sec = $('#' + fu.secao);
    if (sec && fu.id) sec.insertAdjacentHTML('afterbegin', `<div class="fundo ph falta sem-rotulo" data-arq="assets/ambiente/${esc(fu.id)}.webp" data-w="4000" data-h="2500" data-sizes="(max-width: 900px) 390vw, (max-width: 1280px) 140vw, 104vw" aria-hidden="true"></div>`);
  });
  // as fotos das áreas, de passagem e de fundo só entram quando estão listadas em assets/areas/lista.json e assets/ambiente/lista.json
  // (fora da lista fica o espaço reservado com o nome e o tamanho mínimo, sem pedir ao servidor um arquivo que não existe).
  // Cada foto tem duas versões tratadas: duotono marinho e prata (escura) e duotono claro (clara); só a da versão na tela carrega
  const FOTOS = {};
  function imagens(ph, e, pasta) {
    const faz = claro => {
      const b = pasta + e.id + (claro ? '-claro' : ''), img = new Image();
      img.className = claro ? 'so-claro' : 'so-escuro';
      img.alt = ph.dataset.alt || ''; img.decoding = 'async'; img.loading = ph.dataset.ansioso ? 'eager' : 'lazy';
      img.width = +ph.dataset.w || 800; img.height = +ph.dataset.h || 1066;
      img.sizes = ph.dataset.sizes || '100vw';
      img.srcset = `${b}.webp ${e.pequeno || 800}w, ${b}-g.webp ${e.grande || 1600}w`;
      img.src = `${b}.webp`;
      img.addEventListener('load', () => ph.classList.remove('falta'), { once: true });
      return img;
    };
    $$('img', ph).forEach(i => i.remove());
    ph.prepend(faz(true)); ph.prepend(faz(false));
  }
  function fotosListadas(pasta) {
    if (!window.fetch) return Promise.resolve();
    return fetch(pasta + 'lista.json').then(r => (r.ok ? r.json() : [])).then(lista => {
      (Array.isArray(lista) ? lista : []).forEach(e => {
        if (!e || !e.id) return;
        FOTOS[pasta + e.id] = e;
        const arq = pasta + e.id + '.webp';
        $$('.ph').filter(ph => ph.dataset.arq === arq).forEach(ph => imagens(ph, e, pasta));
      });
    }).catch(() => {});
  }
  const fotosProntas = Promise.all([fotosListadas('assets/areas/'), fotosListadas('assets/ambiente/')]);

  // os sócios: a seção e os links para ela só ligam quando o data.js traz a lista.
  // No computador, a foto dos dois de borda a borda; no celular e no tablet, o retrato de cada um.
  const socios = (D.socios || []).filter(s => s && s.nome);
  if (socios.length) {
    const sf = D.sociosFoto;
    if (sf && sf.arquivo) {
      $('#so-foto').innerHTML = `<div class="so-mv"><img src="${esc(sf.arquivo)}-1920.webp" srcset="${sf.larguras.map(w => `${esc(sf.arquivo)}-${w}.webp ${w}w`).join(', ')}" sizes="(min-width: 1081px) 106vw, 100vw" alt="${esc(sf.alt || '')}" width="${+sf.largura}" height="${+sf.altura}" loading="lazy" decoding="async"></div>`;
    }
    $('#lista-socios').innerHTML = socios.map(s => {
      const notas = s.notas || [];
      return `
      <li class="socio" style="--x:${+s.x || 50}" tabindex="0" role="button" aria-pressed="false" aria-label="${esc(s.nome)}: ver área e registro">
        ${s.foto ? `<figure class="socio-foto"><img src="${esc(s.foto)}-800.webp" srcset="${esc(s.foto)}-800.webp 800w, ${esc(s.foto)}-1400.webp 1400w" sizes="(max-width: 640px) 100vw, 50vw" alt="Retrato de ${esc(s.nome)}" width="1400" height="1750" loading="lazy" decoding="async"></figure>` : ''}
        <b>${esc(s.nome)}</b>
        <span class="socio-rev"><span>
          <span class="socio-reg">${esc(s.registro)}${s.area ? ' · ' + esc(s.area) : ''}</span>
          ${notas.length ? `<ul class="socio-notas">${notas.map(n => `<li>${esc(n.texto)}</li>`).join('')}</ul>` : ''}
        </span></span>
      </li>`;
    }).join('');
    // se o arquivo de um retrato faltar, ficam o nome e o registro, sem espaço reservado
    $$('#lista-socios img').forEach(img => img.addEventListener('error', () => { const f = img.closest('.socio-foto'); if (f) f.remove(); }, { once: true }));
    $('#so-pils').innerHTML = socios.map((s, i) => `<button type="button" class="pil" data-i="${i}" aria-pressed="false">${esc(s.nome)}</button>`).join('');
    $('#socios').hidden = false;
    $$('[data-socios]').forEach(a => { a.hidden = false; });
    // um sócio em destaque por vez: passar o mouse, tocar, Enter ou a pílula revelam a área, o registro e "fundador"
    const lis = $$('#lista-socios .socio'), pilsSo = $$('#so-pils .pil'), so = $('#socios');
    function destacaSocio(i) {
      lis.forEach((li, k) => { li.classList.toggle('ativo', k === i); li.setAttribute('aria-pressed', String(k === i)); });
      pilsSo.forEach((b, k) => b.setAttribute('aria-pressed', String(k === i)));
      $('#lista-socios').classList.toggle('tem-ativo', i >= 0);
      if (i >= 0) so.setAttribute('data-ativo', String(i)); else so.removeAttribute('data-ativo');
    }
    lis.forEach((li, i) => {
      li.addEventListener('click', () => destacaSocio(li.classList.contains('ativo') ? -1 : i));
      li.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); destacaSocio(li.classList.contains('ativo') ? -1 : i); } });
      if (fino) li.addEventListener('mouseenter', () => destacaSocio(i));
    });
    if (fino) $('#lista-socios').addEventListener('mouseleave', () => destacaSocio(-1));
    pilsSo.forEach((b, i) => b.addEventListener('click', () => destacaSocio(b.getAttribute('aria-pressed') === 'true' ? -1 : i)));
  }

  // o menu completo numera só o que está ligado
  $$('.mob nav a').filter(a => !a.hidden).forEach((a, i) => { a.style.setProperty('--i', i); $('small', a).textContent = dois(i + 1); });

  // fotos: se o arquivo faltar, a estátua some sem deixar marca (fica o anel) e o bloco de foto mostra o nome esperado
  $$('.ph, .est').forEach(p => {
    $$('img', p).forEach(img => {
      const falta = () => p.classList.add('falta');
      if (img.complete && img.currentSrc) { if (!img.naturalWidth) falta(); }
      else img.addEventListener('error', falta, { once: true });
    });
  });
  // o logo do topo: se o arquivo faltar, entra o nome em texto (nas duas versões)
  const logo = $('.marca img');
  if (logo) {
    const semLogo = () => logo.parentNode.classList.add('sem-logo');
    if (logo.complete && logo.currentSrc) { if (!logo.naturalWidth) semLogo(); }
    else logo.addEventListener('error', semLogo, { once: true });
  }

  // o nome gigante do rodapé ocupa a largura exata da página
  function ajustaNome() {
    const cx = $('.rod-nome'), sp = cx && $('span', cx);
    if (!sp) return;
    cx.style.fontSize = '100px';
    const larg = sp.offsetWidth;
    cx.style.fontSize = larg ? (100 * cx.clientWidth / larg * 0.996).toFixed(2) + 'px' : '';
  }
  ajustaNome();

  /* ---------------------------------------------------------
     2. rolagem suave (Lenis), topbar e índice de seções
     --------------------------------------------------------- */
  if (window.Lenis && !reduz) {
    lenis = new window.Lenis({ lerp: 0.12, smoothWheel: true });
    if (G && ST) {
      lenis.on('scroll', ST.update);
      G.ticker.add(t => lenis.raf(t * 1000));
      G.ticker.lagSmoothing(0);
    } else {
      (function quadro(t) { lenis.raf(t); requestAnimationFrame(quadro); })(0);
    }
  }

  const topo = $('#topo-bar'), ab = $('.ab'), cena = $('#cena'), palco = $('#palco');
  let fimAb = 0;
  // o botão flutuante do WhatsApp só entra a partir das Áreas (antes, a abertura, os fatos e o manifesto ficam limpos)
  const medeAb = () => { const a = $('#areas'); fimAb = a ? a.getBoundingClientRect().top + (window.scrollY || 0) - window.innerHeight * 0.55 : 0; };
  medeAb();
  const progPag = $('#prog-pag'), progIndice = $('#indice-prog');
  let yAntes = 0;
  function aoRolar() {
    const y = window.scrollY || 0;
    // no celular o botão flutuante some enquanto a pessoa desce e volta quando ela sobe (não fica sobre o texto que está sendo lido)
    if (Math.abs(y - yAntes) > 6) { html.classList.toggle('desce', y > yAntes); yAntes = y; }
    topo.classList.toggle('rolou', y > 12);
    const total = Math.max(1, doc.documentElement.scrollHeight - window.innerHeight), p = Math.min(1, y / total);
    if (progPag) progPag.style.transform = `scaleX(${p.toFixed(4)})`;
    if (progIndice) progIndice.style.transform = `scaleY(${p.toFixed(4)})`;
    html.classList.toggle('apos-ab', y > fimAb);
  }
  window.addEventListener('scroll', aoRolar, { passive: true });
  aoRolar();

  // índice: o pontinho da seção atual vira traço; o link do menu correspondente fica marcado
  const secoes = ['topo', 'areas', 'socios', 'ficha', 'escritorio', 'fale'].map(id => $('#' + id)).filter(s => s && !s.hidden);
  const indice = $('#indice'), marcaveis = $$('#indice a, .menu a, .mob nav a');
  const topoSec = $('#topo-sec');
  function ativa(i) {
    if (!secoes[i]) return;
    const id = '#' + secoes[i].id;
    marcaveis.forEach(a => { if (a.getAttribute('href') === id) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
    const rot = $(`#indice a[href="${id}"] span`);
    if (topoSec) topoSec.textContent = i && rot ? rot.textContent : '';
  }
  ativa(0);

  if ('IntersectionObserver' in window) {
    // sem GSAP, a seção atual e o capítulo atual vêm daqui
    if (!(G && ST)) {
      const ioSec = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) ativa(secoes.indexOf(e.target)); }), { rootMargin: '-45% 0px -55% 0px' });
      secoes.forEach(s => ioSec.observe(s));
    }
    // a estátua só flutua com a cena na tela
    new IntersectionObserver(es => es.forEach(e => e.target.classList.toggle('fx-on', e.isIntersecting)), { rootMargin: '80px' }).observe(cena);
    // o botão flutuante sai de cena onde ele cobriria uma ação ou onde a página já tem o caminho: a galeria (setas e cartões),
    // a ficha (que já tem o WhatsApp), o mapa ("Como chegar"), o formulário e o rodapé
    const fimEls = [$('.gal-sec'), $('#lista-socios'), $('.placas'), $('#mapa'), $('#fale'), $('.rod')].filter(Boolean);
    const ioFim = new IntersectionObserver(es => { es.forEach(e => { e.target._naTela = e.isIntersecting; }); html.classList.toggle('no-fim', fimEls.some(el => el._naTela)); });
    fimEls.forEach(el => ioFim.observe(el));
    // o índice lateral sai quando o rodapé (com o nome grande) entra na tela
    new IntersectionObserver(es => es.forEach(e => html.classList.toggle('no-rodape', e.isIntersecting))).observe($('.rod'));
    // sobre a foto dos sócios (computador), o índice de pontinhos fica claro também na versão clara
    const so = $('#socios');
    if (!so.hidden) new IntersectionObserver(es => es.forEach(e => html.classList.toggle('sobre-foto', e.isIntersecting)), { rootMargin: '-45% 0px -45% 0px' }).observe(so);
  } else {
    cena.classList.add('fx-on');
  }

  /* ---------------------------------------------------------
     3. menu completo (ícone de pontos), links internos e versão clara/escura
     --------------------------------------------------------- */
  const hamb = $('#hamb'), mob = $('#mob'), zapFixo = $('#zap-fixo');
  const foraDoMenu = [$('#conteudo'), $('.rod'), zapFixo, indice];
  mob.inert = true;
  function menu(abre) {
    mob.classList.toggle('on', abre);
    mob.inert = !abre;
    mob.setAttribute('aria-hidden', String(!abre));
    hamb.setAttribute('aria-expanded', String(abre));
    hamb.setAttribute('aria-label', abre ? 'Fechar menu' : 'Abrir menu');
    foraDoMenu.forEach(el => { el.inert = abre; });   // o foco não cai no que está atrás do menu
    travar(abre);
    if (abre) setTimeout(() => { const a = $('nav a:not([hidden])', mob); if (a && mob.classList.contains('on')) a.focus({ preventScroll: true }); }, 80);
  }
  hamb.addEventListener('click', () => menu(!mob.classList.contains('on')));

  doc.addEventListener('click', e => {
    const a = e.target.closest && e.target.closest('a[data-ir]');
    if (!a) return;
    const alvo = $(a.getAttribute('href'));
    if (!alvo) return;
    e.preventDefault();
    if (mob.classList.contains('on')) menu(false);
    ir(alvo);
  });

  // a versão escura é a padrão; a escolha fica guardada no aparelho (chave "vp-modo")
  const btModo = $('#modo'), btModoMenu = $('#modo-menu');
  function pintaModo() {
    const escuro = html.getAttribute('data-modo') !== 'claro';
    btModo.setAttribute('aria-label', escuro ? 'Mudar para a versão clara' : 'Mudar para a versão escura');
    btModoMenu.textContent = escuro ? 'Versão clara' : 'Versão escura';
  }
  function alternaModo() {
    const novo = html.getAttribute('data-modo') === 'claro' ? 'escuro' : 'claro';
    // o palco muda de forma entre as versões: as contas da rolagem são refeitas
    const aplica = () => { html.setAttribute('data-modo', novo); pintaModo(); medeAb(); if (G && ST) ST.refresh(); };
    try { localStorage.setItem('vp-modo', novo); } catch (err) { /* sem armazenamento: vale só nesta visita */ }
    if (!doc.startViewTransition || reduz) { aplica(); return; }
    // a versão nova desce como uma cortina; os dois quadros do recorte são dados, para deslizar e não saltar
    doc.startViewTransition(aplica).ready.then(() => {
      html.animate({ clipPath: ['inset(0 0 100% 0)', 'inset(0 0 0% 0)'] },
        { duration: 650, easing: 'cubic-bezier(.65,0,.35,1)', pseudoElement: '::view-transition-new(root)' });
    }).catch(() => {});
  }
  btModo.addEventListener('click', alternaModo);
  btModoMenu.addEventListener('click', alternaModo);
  pintaModo();

  /* ---------------------------------------------------------
     4. carregamento, vinheta e entrada da abertura
     O contador e a barra do carregamento são do script curto do index.html (window.VPcarga), com seis marcos reais;
     aqui entram os marcos "scripts", "quadros" e "animacoes". Quando ele termina, a vinheta toca no próprio palco:
     o fundo se apaga sobre a estátua no escuro, o anel se desenha, a luz lateral varre a estátua e o anel se abre.
     Uma vez por sessão, com "Pular"; nas visitas seguintes o site abre direto. Só transform e opacity.
     --------------------------------------------------------- */
  const tit = $('.ab-tit');
  let letrasTit = [];
  if (anima) {
    // quem usa leitor de tela ouve o aria-label do título; as letras partidas ficam fora da leitura
    letrasTit = dividir(tit, true);
    $$('.pal', tit).forEach(p => p.setAttribute('aria-hidden', 'true'));
  }
  let entrou = !anima;      // a estátua só passa a seguir o mouse depois da entrada
  const tempos = window.VPtempos = { carga: 0, vinheta: 0, aberto: 0, pulou: false };
  let soltaAberto;
  const siteAberto = new Promise(r => { soltaAberto = r; });

  // entrada da abertura: os fios se desenham, as letras do nome sobem, a linha desliza de lado,
  // o botão estala no lugar e só então chegam a topbar e o índice
  function entradaTl() {
    return G.timeline({ defaults: { ease: 'power4.out' }, onComplete: () => { entrou = true; } })
      .fromTo('.fios i', { scaleY: 0 }, { scaleY: 1, duration: 1.2, ease: 'power3.inOut', stagger: 0.08 }, 0)
      .fromTo(letrasTit, { yPercent: 118 }, { yPercent: 0, duration: 1.0, stagger: 0.035 }, 0.05)
      .fromTo('.ab-linha', { opacity: 0.01, x: -22 }, { opacity: 1, x: 0, duration: 0.8 }, 0.5)
      .fromTo('.ab-bts .bt', { opacity: 0.01, scale: 0.8 }, { opacity: 1, scale: 1, duration: 0.8, ease: 'back.out(1.7)' }, 0.68)
      .fromTo('.topo', { yPercent: -100 }, { yPercent: 0, duration: 0.9 }, 0.6)
      .fromTo('.indice', { opacity: 0.01 }, { opacity: 1, duration: 0.7 }, 0.9);
  }

  function vinhetaTl() {
    const luz = $('#est-luz'), img = $('.est-poster');
    const tD = $('#anel-traco b:first-child i'), tE = $('#anel-traco b:last-child i');
    // a máscara da luz é o próprio pôster (o arquivo que o navegador já escolheu e carregou)
    const arq = img && (img.currentSrc || img.src);
    if (arq) luz.style.setProperty('--mascara', `url("${arq}")`);
    // a cena antes da luz: a estátua quase apagada, o anel ainda por desenhar
    G.set('#anel-traco', { opacity: 1, scale: 1 });
    G.set([tD, tE], { rotation: -180 });
    G.set('.anel', { opacity: 0.01, scale: 0.92 });
    G.set('.est-mv', { opacity: 0.1 });
    const entrada = entradaTl();
    return G.timeline({ paused: true, defaults: { ease: 'power2.out' } })
      .to('.vin-carga', { opacity: 0, duration: 0.3, ease: 'power1.in' }, 0)
      .to('.vin-fundo', { opacity: 0, duration: 0.55, ease: 'power2.inOut' }, 0.08)
      .to(tD, { rotation: 0, duration: 0.42, ease: 'power1.in' }, 0.3)                                   // o anel se desenha: metade direita…
      .to(tE, { rotation: 0, duration: 0.5, ease: 'power2.out' }, 0.72)                                  // …e metade esquerda
      .to(luz, { opacity: arq ? 1 : 0, duration: 0.2 }, 0.8)
      .fromTo('#est-luz i', { x: 0, xPercent: -130 }, { x: 0, xPercent: 330, duration: 1.15, ease: 'power1.inOut' }, 0.8)   // a luz lateral varre a estátua
      .to('.est-mv', { opacity: 1, duration: 1.0, ease: 'power2.inOut' }, 0.86)                           // e o bronze acende
      .to(luz, { opacity: 0, duration: 0.3 }, 1.75)
      .to('#anel-traco', { scale: 1.12, opacity: 0, duration: 0.7 }, 1.78)                                // o anel se abre…
      .to('.anel', { opacity: 1, scale: 1, duration: 1.2, ease: 'power3.out' }, 1.78)
      .add(entrada, 1.85);                                                                                // …revelando a abertura
  }

  function abreSite() {
    let fechou = false;
    const vivo = () => !!(vin && vin.isConnected) && !html.classList.contains('sem-vin');
    const fim = () => {
      if (fechou) return;
      fechou = true;
      if (vin && vin.parentNode) vin.remove();
      tempos.aberto = Math.round(performance.now());
      travar(false);
      html.classList.add('pronto');
      if (G && ST) ST.refresh();
      soltaAberto();
      sincroniza();
    };
    // ?sem-vinheta (para medir e fotografar) ou carregamento já encerrado: o site abre direto
    if (!carga || !vivo()) { entrou = true; fim(); return; }
    // sem GSAP ou com menos movimento: o script do index.html apaga a tela de carregamento em 0,5 s
    if (!anima) { carga.pronto.then(() => { tempos.carga = carga.ms; setTimeout(fim, 540); }); return; }
    carga.assumido = true;
    travar(true);
    carga.pronto.then(() => {
      tempos.carga = carga.ms;
      if (!vivo()) { entrou = true; fim(); return; }
      const jaViu = html.classList.contains('ja-viu');
      try { sessionStorage.setItem('vp-vinheta', '1'); } catch (e) { /* sem armazenamento: a vinheta toca sempre */ }
      if (jaViu) {
        // visitas seguintes da sessão: sem vinheta, só a entrada da abertura
        G.set('.anel', { opacity: 0.01, scale: 0.94 });
        entradaTl();
        G.to('.anel', { opacity: 1, scale: 1, duration: 1.2, ease: 'power3.out' });
        G.to(vin, { opacity: 0, duration: 0.3, ease: 'power1.out', onComplete: fim });
        return;
      }
      const tl = vinhetaTl(), pular = $('#vin-pular');
      const acaba = () => { if (!tempos.vinheta) tempos.vinheta = Math.round(performance.now() - carga.t0 - carga.ms); pular.hidden = true; fim(); };
      tl.call(acaba, null, 2.5);          // a vinheta dura 2,5 s; a entrada da abertura segue por conta própria
      pular.hidden = false;
      const pula = () => { if (fechou) return; tempos.pulou = true; tl.progress(1); acaba(); };
      pular.addEventListener('click', pula, { once: true });
      doc.addEventListener('keydown', e => { if (e.key === 'Escape') pula(); }, { once: true });
      tl.play();
    });
  }

  /* ---------------------------------------------------------
     5. animações guiadas pela rolagem (só transform e opacity; nada prende a rolagem)
     --------------------------------------------------------- */
  // revela um grupo quando entra na tela; "rv-espera" marca o que ainda está escondido
  function mostra(els, vars) {
    els.forEach(e => e.classList.remove('rv-espera'));
    G.to(els, Object.assign({ opacity: 1, y: 0, duration: 0.9, ease: 'power3.out', stagger: 0.07, overwrite: 'auto' }, vars));
  }
  // REVELAÇÃO E FOCO: cada peça que entra com animação se registra aqui com o seu estado final. Quando algo recebe o foco
  // (teclado), tudo o que ainda falta revelar na mesma seção vai direto ao estado final, junto com as vizinhas, e não volta a animar
  const pendentes = [];
  function revelacao(els, fim) { els = [].concat(els).filter(Boolean); if (els.length) pendentes.push({ els, fim }); }
  function entra(els, y) {
    els = els.filter(Boolean);
    if (!els.length) return;
    G.set(els, { opacity: 0, y: y == null ? 26 : y });
    els.forEach(e => e.classList.add('rv-espera'));
    ST.batch(els, { start: 'top 94%', once: true, onEnter: b => mostra(b) });
    els.forEach(e => revelacao(e, () => { e.classList.remove('rv-espera'); G.killTweensOf(e); G.set(e, { opacity: 1, y: 0 }); }));
  }

  let girar = null, ultimoGiro = null, nGiro = 0;     // o tocador da estátua liga aqui o giro; a conta do palco chama
  function rolagens() {
    const mm = G.matchMedia();
    const ft = $('#fatos'), mf = $('#manifesto');
    const conj = $('#conj'), est = $('#est'), anelCx = $('#anel-cx'), pe = $('.palco-pe'), veuAb = $('#veu-ab'), veuCt = $('#veu-ct');
    // O PALCO. Uma conta só, ligada direto à rolagem (como um scrub), para os trechos não brigarem.
    // A estátua fica em cena da abertura ao fim do manifesto e muda de lugar a cada cena, com o texto sempre do outro lado:
    //   abertura: no centro, com o anel inteiro atrás da cabeça
    //   p1 → fatos: vai para a direita, maior, cortada pela borda; o anel encolhe e vira um halo atrás da cabeça
    //   p2 → manifesto: passa para a esquerda, em close; o anel volta grande, cortado pelo topo
    //   p3 → começo das Áreas: sai pela esquerda e se apaga, ainda girando
    // O GIRO é contínuo da abertura ao começo das Áreas: toda posição de rolagem avança o quadro, sem trecho parado.
    // Cada medida tem quatro valores no CSS (--c-x, --e-r…), um por cena, e muda entre a versão escura e a clara.
    // O pôster provisório gira de leve em rotateY; com a sequência 3D, o giro vem dos próprios quadros.
    mm.add('(min-width: 0px)', () => {
      const NOMES = ['c-x', 'c-y', 'c-s', 'c-o', 'e-s', 'e-y', 'e-r', 'e-o', 'a-x', 'a-y', 'a-s', 'a-o', 'v-p', 'v-a', 'v-c'];
      const K = {}, T = {};
      function mede() {
        const cs = getComputedStyle(palco);
        NOMES.forEach(n => {
          const v = cs.getPropertyValue('--' + n).trim().split(/\s+/).map(parseFloat);
          K[n] = [0, 1, 2, 3].map(i => (isFinite(v[i]) ? v[i] : (isFinite(v[0]) ? v[0] : 0)));
        });
        const vh = window.innerHeight;
        T.w = palco.clientWidth; T.h = palco.clientHeight;
        // cada trecho tem começo e fim; entre eles a estátua fica no lugar (nos fatos, enquanto as três linhas são lidas), mas continua girando
        T.fim = mf.offsetTop + mf.offsetHeight;      // o começo das Áreas
        T.s1 = [ft.offsetTop - vh, ft.offsetTop - vh * 0.06];
        T.s2 = [mf.offsetTop - vh * 0.82, mf.offsetTop - vh * 0.1];
        T.s3 = [T.fim - vh, T.fim - vh * 0.15];
      }
      // easing suave em cada trecho (sai e chega parada): a mudança de sentido entre os fatos e o manifesto acontece com a estátua em repouso,
      // nunca como um tranco. A posição não é limitada pela borda: a estátua pode sair em parte da tela
      const suave = t => t * t * (3 - 2 * t);
      const trecho = (y, t) => suave(Math.max(0, Math.min(1, (y - t[0]) / (t[1] - t[0]))));
      const um = x => Math.max(0, Math.min(1, x));
      // os valores da cena na posição atual da rolagem (o alvo)
      const ALVO = {}, ATUAL = {};
      let temAtual = false, laco = 0;
      function calcula() {
        const y = (window.scrollY || 0) - cena.offsetTop;
        const p1 = trecho(y, T.s1), p2 = trecho(y, T.s2), p3 = trecho(y, T.s3);
        const v = n => { const a = K[n]; return a[0] + (a[1] - a[0]) * p1 + (a[2] - a[1]) * p2 + (a[3] - a[2]) * p3; };
        ALVO.cx = T.w * v('c-x'); ALVO.cy = T.h * v('c-y'); ALVO.cs = v('c-s'); ALVO.co = um(v('c-o'));
        ALVO.ey = T.h * v('e-y'); ALVO.es = v('e-s'); ALVO.er = v('e-r'); ALVO.eo = um(v('e-o'));
        ALVO.ax = v('a-x'); ALVO.ay = v('a-y'); ALVO.as = v('a-s'); ALVO.ao = um(v('a-o'));
        ALVO.vp = um(v('v-p')); ALVO.va = um(v('v-a')); ALVO.vc = um(v('v-c'));
        // o giro: a maior parte é linear com a rolagem (da abertura ao começo das Áreas) e uma parte acompanha as trocas de cena
        // (mais rápido nelas, mais lento nos fatos e no manifesto, sem nunca parar). O peso linear garante pelo menos um quadro
        // a cada 60 px; no celular (36 quadros) isso pede o giro todo linear
        const n = nGiro || 72, a = Math.min(1, Math.max(0.6, T.fim / 60 / (n - 1)));
        ALVO.giro = a * um(y / T.fim) + (1 - a) * (0.5 * p1 + 0.5 * p2);
      }
      function poe(s) {
        G.set(conj, { x: s.cx, y: s.cy, scale: s.cs, opacity: s.co });
        G.set(est, { y: s.ey, scale: s.es, rotationY: est.classList.contains('com-seq') ? 0 : s.er, transformPerspective: 1600, opacity: s.eo });
        G.set(anelCx, { xPercent: s.ax, yPercent: s.ay, scale: s.as, opacity: s.ao });
        G.set(pe, { opacity: s.vp });
        G.set(veuAb, { opacity: s.va });
        G.set(veuCt, { opacity: s.vc });
        ultimoGiro = s.giro;
        if (girar) girar(s.giro);
      }
      // no toque, a estátua persegue o alvo num laço de rAF (cada quadro anda 18% do que falta e o laço para quando chega),
      // em vez de saltar a cada evento da rolagem com inércia. No computador, o valor vai direto (como antes)
      const PERTO = { cx: 0.15, cy: 0.15, ey: 0.15, ax: 0.01, ay: 0.01 };
      function persegue() {
        let falta = false;
        for (const k in ALVO) {
          const d = ALVO[k] - ATUAL[k];
          if (Math.abs(d) > (PERTO[k] || 0.0005)) { ATUAL[k] += d * 0.18; falta = true; } else ATUAL[k] = ALVO[k];
        }
        poe(ATUAL);
        laco = falta ? requestAnimationFrame(persegue) : 0;
      }
      function aplica() {
        calcula();
        if (!toque || !temAtual) { Object.assign(ATUAL, ALVO); temAtual = true; poe(ALVO); return; }
        if (!laco) laco = requestAnimationFrame(persegue);
      }
      mede();
      const st = ST.create({ trigger: cena, start: 'top top', end: 'bottom top', onUpdate: aplica, onRefresh: () => { mede(); aplica(); } });
      aplica();
      // profundidade na abertura: o texto sobe mais devagar que a página (a estátua e o anel andam pela tabela, cada um num ritmo)
      const par = G.to('.ab-txt', { y: () => window.innerHeight * 0.14, ease: 'none', scrollTrigger: { start: 0, end: () => window.innerHeight, scrub: true, invalidateOnRefresh: true } });
      return () => { cancelAnimationFrame(laco); laco = 0; st.kill(); par.kill(); G.set([conj, est, anelCx, pe, veuAb, veuCt, '.ab-txt'], { clearProps: 'all' }); };
    });

    // FIOS QUE ACENDEM: um trecho de luz neon desce por cada fio conforme a rolagem passa (cada fio num ritmo próprio)
    const luzes = $$('.fios b');
    if (luzes.length) {
      const ritmo = [0.9, 0.62, 1.12, 0.78, 1.0], fase = [0.05, 0.4, 0.68, 0.22, 0.86];
      const passa = () => {
        const vh = window.innerHeight, y = (window.scrollY || 0) / vh;
        luzes.forEach((b, i) => {
          const t = (y * ritmo[i] * 0.45 + fase[i]) % 1;
          G.set(b, { y: (t * 1.3 - 0.25) * vh, opacity: Math.sin(t * Math.PI) * 0.32 });
        });
      };
      ST.create({ start: 0, end: 'max', onUpdate: passa });
      passa();
    }

    // índice de seções (cada seção vale do seu começo até o começo da seguinte) e barra de capítulos
    secoes.forEach((s, i) => ST.create({ trigger: s, start: 'top 55%', endTrigger: secoes[i + 1] || html, end: secoes[i + 1] ? 'top 55%' : 'bottom top', onToggle: t => { if (t.isActive) ativa(i); } }));

    // títulos de seção: as palavras sobem de dentro da máscara
    $$('.rv').forEach(el => {
      const p = dividir(el);
      G.set(p, { yPercent: 112 });
      const t = ST.create({ trigger: el, start: 'top 92%', once: true, onEnter: () => G.to(p, { yPercent: 0, duration: 0.95, ease: 'power4.out', stagger: 0.045 }) });
      revelacao(el, () => { t.kill(); G.killTweensOf(p); G.set(p, { yPercent: 0 }); });
    });
    entra($$('.rv-b'));

    // FATOS: as três linhas sobem letra por letra e a legenda aparece depois
    $$('.fatos > div').forEach(f => {
      const letras = dividir($('dd', f), true), legenda = $('dt', f);
      G.set(letras, { yPercent: 118 }); G.set(legenda, { opacity: 0 });
      const t = ST.create({ trigger: f, start: 'top 88%', once: true, onEnter: () => { G.to(letras, { yPercent: 0, duration: 0.9, ease: 'power4.out', stagger: 0.05 }); G.to(legenda, { opacity: 1, duration: 0.8, delay: 0.35 }); } });
      revelacao(f, () => { t.kill(); G.killTweensOf([...letras, legenda]); G.set(letras, { yPercent: 0 }); G.set(legenda, { opacity: 1 }); });
    });


    // MANIFESTO: palavra por palavra, acompanhando a rolagem, sem prender a página
    const pm = dividir($('#mf-txt'));
    G.fromTo(pm, { opacity: 0.32 }, { opacity: 1, stagger: 0.08, ease: 'none', scrollTrigger: { trigger: '#mf-txt', start: 'top 72%', end: 'center 46%', scrub: true } });

    // ÁREAS e O ESCRITÓRIO: o anel branco abre a seção (a máscara redonda cresce com a rolagem); na galeria os cartões sobem em onda,
    // da esquerda, e as pílulas dos temas estalam no lugar
    $$('.abre').forEach(sec => {
      const anel = $('.abre-anel', sec);
      const tc = G.fromTo(sec, { clipPath: 'circle(5vmax at 50% 42vh)' }, { clipPath: 'circle(160vmax at 50% 42vh)', ease: 'none', scrollTrigger: { trigger: sec, start: 'top 96%', end: 'top 12%', scrub: true } });
      let ta = null;
      if (anel) { G.set(anel, { top: '42vh' }); ta = G.fromTo(anel, { scale: 0.08, opacity: 1 }, { scale: 2.14, opacity: 0, ease: 'power1.in', scrollTrigger: { trigger: sec, start: 'top 96%', end: 'top 12%', scrub: true } }); }
      // com o foco lá dentro, a seção fica aberta de vez
      revelacao(sec, () => { [tc, ta].forEach(t => { if (t) t.progress(1).kill(); }); });
    });
    const tPil = G.fromTo('.filtro .pil', { opacity: 0, scale: 0.8 }, { opacity: 1, scale: 1, duration: 0.6, ease: 'back.out(1.8)', stagger: 0.04, clearProps: 'transform,opacity', scrollTrigger: { trigger: '.gal-sec', start: 'top 80%', once: true } });
    const tCart = G.fromTo('#gal-trilho > li', { opacity: 0, y: 80, rotation: 2 }, { opacity: 1, y: 0, rotation: 0, duration: 1.1, ease: 'power3.out', stagger: 0.07, clearProps: 'transform,opacity', scrollTrigger: { trigger: '.gal', start: 'top 85%', once: true } });
    revelacao($('#filtro'), () => tPil.progress(1));
    revelacao($('#gal-trilho'), () => tCart.progress(1));

    $$('.fundo').forEach(fu => G.fromTo(fu, { '--py': '-5%' }, { '--py': '5%', ease: 'none', scrollTrigger: { trigger: fu.parentElement, start: 'top bottom', end: 'bottom top', scrub: true } }));
    // PASSAGENS: a moldura se abre com a rolagem e a foto anda por dentro dela (duas camadas)
    $$('.passagem').forEach(fg => {
      G.fromTo(fg, { clipPath: 'inset(18% 6% 18% 6% round 28px)' }, { clipPath: 'inset(0% 0% 0% 0% round 28px)', ease: 'none', scrollTrigger: { trigger: fg, start: 'top bottom', end: 'center 55%', scrub: true } });
      G.fromTo(fg, { '--py': '-7%' }, { '--py': '7%', ease: 'none', scrollTrigger: { trigger: fg, start: 'top bottom', end: 'bottom top', scrub: true } });
    });

    // OS SÓCIOS: no computador a foto desliza devagar por dentro da seção (parallax); os nomes sobem de dentro da máscara.
    // No celular e no tablet, cada retrato sobe abrindo, com a foto se ajustando por dentro
    mm.add('(min-width: 1081px)', () => {
      if (!$('.so-mv')) return;
      const t = G.fromTo('.so-mv', { yPercent: -4 }, { yPercent: 4, ease: 'none', scrollTrigger: { trigger: '#socios', start: 'top bottom', end: 'bottom top', scrub: true } });
      return () => { t.kill(); G.set('.so-mv', { clearProps: 'all' }); };
    });
    $$('.socio').forEach((s, i) => {
      const nome = dividir($('b', s)), resto = [];
      const foto = $('.socio-foto', s), img = foto && $('img', foto);
      G.set(nome, { yPercent: 112 });
      G.set(resto, { opacity: 0 });
      if (foto) { G.set(foto, { yPercent: 10, opacity: 0 }); G.set(img, { scale: 1.16 }); }
      const t = ST.create({ trigger: s, start: 'top 94%', once: true, onEnter: () => {
        if (foto) { G.to(foto, { yPercent: 0, opacity: 1, duration: 1.1, ease: 'power3.out', delay: 0.1 * i }); G.to(img, { scale: 1, duration: 1.5, ease: 'power3.out', delay: 0.1 * i }); }
        G.to(nome, { yPercent: 0, duration: 0.95, ease: 'power4.out', stagger: 0.06, delay: 0.15 + 0.12 * i });
        G.to(resto, { opacity: 1, duration: 0.8, delay: 0.5 + 0.12 * i });
      } });
      revelacao(s, () => {
        t.kill(); G.killTweensOf([...nome, foto, img].filter(Boolean));
        G.set(nome, { yPercent: 0 });
        if (foto) { G.set(foto, { yPercent: 0, opacity: 1 }); G.set(img, { scale: 1 }); }
      });
    });

    // O ESCRITÓRIO: a fachada entra pela borda direita; profundidade em duas camadas (a moldura sobe devagar e a foto desce por dentro);
    // o título e as três linhas ficam do outro lado e chegam pela esquerda
    const tFach = G.fromTo('.es-foto', { xPercent: 10, opacity: 0 }, { xPercent: 0, opacity: 1, duration: 1.3, ease: 'power3.out', scrollTrigger: { trigger: '.es-foto', start: 'top 92%', once: true } });
    revelacao($('.es-foto'), () => tFach.progress(1));
    G.fromTo('.es-foto', { y: () => window.innerHeight * 0.06 }, { y: () => -window.innerHeight * 0.06, ease: 'none', immediateRender: false, scrollTrigger: { trigger: '.es', start: 'top bottom', end: 'bottom top', scrub: true, invalidateOnRefresh: true } });
    G.fromTo('.es-foto img', { yPercent: -4.5 }, { yPercent: 4.5, ease: 'none', scrollTrigger: { trigger: '.es-foto', start: 'top bottom', end: 'bottom top', scrub: true } });
    const tEstr = G.fromTo('.estrutura li', { x: -30, opacity: 0 }, { x: 0, opacity: 1, duration: 0.9, ease: 'power3.out', stagger: 0.12, scrollTrigger: { trigger: '.estrutura', start: 'top 92%', once: true } });
    revelacao($('.estrutura'), () => tEstr.progress(1));

    // FICHA DO ESCRITÓRIO: cada placa acende com um fio neon que se desenha; o rótulo e o dado vêm logo depois
    const placas = $$('.placa');
    if (placas.length) {
      const dentro = placas.map(pl => [...pl.children]).flat();
      G.set(placas, { '--fio': 0 });
      G.set(dentro, { opacity: 0, y: 14 });
      dentro.forEach(e => e.classList.add('rv-espera'));
      ST.batch(placas, { start: 'top 92%', once: true, onEnter: b => {
        G.to(b, { '--fio': 1, duration: 1.1, ease: 'power3.inOut', stagger: 0.12 });
        const filhos = b.map(pl => [...pl.children]).flat();
        filhos.forEach(e => e.classList.remove('rv-espera'));
        G.to(filhos, { opacity: 1, y: 0, duration: 0.8, ease: 'power3.out', stagger: 0.06, delay: 0.35, overwrite: 'auto' });
      } });
      placas.forEach(pl => revelacao(pl, () => {
        const f = [...pl.children];
        f.forEach(e => e.classList.remove('rv-espera'));
        G.killTweensOf([pl, ...f]); G.set(pl, { '--fio': 1 }); G.set(f, { opacity: 1, y: 0 });
      }));
    }

    // FALE COM O ESCRITÓRIO: o painel do formulário cresce a partir do canto de baixo
    const tFm = G.fromTo('.fm', { scale: 0.94, opacity: 0, transformOrigin: '0% 100%' }, { scale: 1, opacity: 1, duration: 1.1, ease: 'power3.out', scrollTrigger: { trigger: '.fm', start: 'top 90%', once: true } });
    revelacao($('.fm'), () => tFm.progress(1));

    // FECHAMENTO: o nome gigante sobe com a rolagem
    G.fromTo('.rod-nome span', { yPercent: 62 }, { yPercent: 0, ease: 'none', scrollTrigger: { trigger: '.rod-nome', start: 'top bottom', end: 'bottom bottom', scrub: true } });

    // o foco nunca cai em algo ainda escondido ou no meio da entrada: o que falta revelar na seção vai ao estado final na hora,
    // e o que ainda estiver animando no próprio item, nos pais e nos vizinhos chega ao fim (as animações presas à rolagem ficam)
    doc.addEventListener('focusin', e => {
      const t = e.target;
      if (!t || !t.closest || t === doc.body) return;
      const sec = t.closest('section, .tela, .cap, .rod, .topo, .mob, .det') || t.parentElement || t;
      for (let i = pendentes.length - 1; i >= 0; i--) {
        const p = pendentes[i];
        if (p.els.some(el => sec.contains(el) || el.contains(t))) { pendentes.splice(i, 1); p.fim(); }
      }
      const perto = [t];
      for (let n = t.parentElement; n && n !== sec.parentElement; n = n.parentElement) perto.push(n);
      if (t.parentElement) perto.push(...t.parentElement.children);
      G.getTweensOf(perto).forEach(tw => { if (!tw.repeat() && !(tw.scrollTrigger && tw.scrollTrigger.vars.scrub)) tw.progress(1); });
    });
  }

  /* ---------------------------------------------------------
     6. tocador da sequência 3D da estátua
     O manifesto (assets/estatua/manifest.json: {"quadros":72,"padrao":"q-{n3}.webp","pastas":{"desktop":"1800","celular":"1200"},"celular":{"quadros":36}})
     diz quantos quadros há em cada pasta. A tela (<canvas>) por cima do pôster desenha o quadro correspondente à rolagem e só redesenha quando o quadro muda.
     O primeiro quadro chega depois do pôster (o LCP); os outros, depois de o site abrir: primeiro os pares, depois os ímpares, para a rolagem nunca
     ficar sem imagem. Sem o manifesto, sem GSAP ou com movimento reduzido, fica o pôster parado, sem erro.
     --------------------------------------------------------- */
  function sequencia() {
    const tela = $('#est-tela'), est = $('#est');
    if (!anima || !tela || !tela.getContext || !window.fetch) { marco('quadros'); return; }
    // procura o manifesto nas pastas do data.js, na ordem; a primeira que responder vale
    const pastas = (EST.sequencias && EST.sequencias.length ? EST.sequencias : ['assets/sequencia/']).map(p => String(p).replace(/\/?$/, '/'));
    let BASE = pastas[0];
    const busca = k => (k >= pastas.length ? Promise.resolve(null)
      : fetch(pastas[k] + 'manifest.json').then(r => (r.ok ? r.json() : null), () => null).then(m => (m ? (BASE = pastas[k], m) : busca(k + 1))));
    // os quadros só começam depois do pôster (a maior pintura da abertura) ter chegado
    const poster = $('.est-poster');
    const posterPronto = new Promise(r => { if (!poster || poster.complete) r(); else { poster.addEventListener('load', r, { once: true }); poster.addEventListener('error', r, { once: true }); } });
    posterPronto.then(() => busca(0)).then(m => {
      const celular = window.matchMedia('(max-width: 900px)').matches;
      // o número de quadros sai do manifest.json (e pode ser outro no celular: "celular": { "quadros": 36 })
      const n = m && +((celular && m.celular && m.celular.quadros) || m.quadros);
      if (!n || !m.padrao) { marco('quadros'); return; }
      nGiro = n;     // o palco usa o número de quadros para manter o ritmo mínimo do giro
      const sub = (m.pastas && (celular ? m.pastas.celular : m.pastas.desktop)) || '';
      const pasta = BASE + (sub ? String(sub).replace(/\/+$/, '') + '/' : '');
      let inicio = m.inicio != null ? +m.inicio : 0;      // os quadros podem ser numerados de 0 ou de 1
      const url = i => pasta + m.padrao.replace('{n3}', String(i + inicio).padStart(3, '0')).replace('{n}', i + inicio);
      const ctx = tela.getContext('2d');
      // Os arquivos comprimidos ficam todos guardados (cerca de 10 MB no computador). Decodificar um quadro de 1600×1800 custa ~45 ms;
      // feito na hora de desenhar, isso trava a rolagem a cada troca de quadro. Por isso cada quadro é decodificado ANTES,
      // fora da thread principal, e só os quadros da janela em volta do atual ficam decodificados na memória.
      const blobs = new Array(n), prontos = new Map(), pedidos = new Set();
      // No WebKit (Safari e todo navegador do iPhone), createImageBitmap decodifica na thread principal e a rolagem trava no giro;
      // lá o caminho é img.decode(), que decodifica fora dela e deixa o próprio navegador cuidar da memória. Nos outros, ImageBitmap.
      const ua = navigator.userAgent, webkit = /AppleWebKit/.test(ua) && !/Chrome\/|Chromium\/|Edg\//.test(ua);
      const temBmp = typeof window.createImageBitmap === 'function' && !webkit;
      // a janela de quadros decodificados anda na direção da rolagem: mais quadros à frente, poucos atrás. No WebKit, 18 à frente
      // (medido: com 12 o desenho ainda fica até 5 quadros atrás numa rolagem rápida; com 18, nenhum; 36 não melhora)
      // no toque, janela menor (no iPhone cada quadro decodificado ocupa ~5 MB)
      const ADIANTE = toque ? 8 : (temBmp ? 6 : 18), ATRAS = toque ? 2 : (temBmp ? 3 : 4), SIMULT = toque ? 3 : (temBmp ? 3 : 6);
      let alvo = 0, alvoF = 0, desenhado = -1, outro = -1, desenhadoF = -1, pronto = false, sentido = 1;
      const janela = () => (sentido > 0 ? [alvo - ATRAS, alvo + ADIANTE] : [alvo - ADIANTE, alvo + ATRAS]);

      // ordem de uso: primeiro os pares (a rolagem nunca fica a mais de um quadro de um já carregado), depois os ímpares
      const ordem = [];
      for (let i = 0; i < n; i += 2) ordem.push(i);
      for (let i = 1; i < n; i += 2) ordem.push(i);

      function desenha() {
        if (!pronto) return;
        // entre dois quadros, os dois se misturam na proporção da rolagem: o giro anda a cada passo, sem degrau.
        // O primeiro entra com 1 − t e o segundo é somado ('lighter') com t: a soma é a média exata das duas imagens
        const k0 = Math.floor(alvoF), t = alvoF - k0, k1 = Math.min(n - 1, k0 + 1), A = prontos.get(k0), B = prontos.get(k1);
        if (!toque && A && B && k1 !== k0 && t > 0.02 && t < 0.98) {     // no toque, um quadro só (mais leve)
          if (Math.abs(alvoF - desenhadoF) < 0.02 && outro >= 0) return;
          desenhadoF = alvoF; desenhado = t < 0.5 ? k0 : k1; outro = t < 0.5 ? k1 : k0;
          est.dataset.quadro = Math.round(alvoF);     // o quadro na tela (serve aos testes)
          ctx.clearRect(0, 0, tela.width, tela.height);
          ctx.globalAlpha = 1 - t; ctx.drawImage(A, 0, 0, tela.width, tela.height);
          ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = t; ctx.drawImage(B, 0, 0, tela.width, tela.height);
          ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
          return;
        }
        // senão, o quadro decodificado mais perto do alvo (enquanto o do alvo não fica pronto, vale o vizinho)
        let melhor = -1;
        for (let d = 0; d < n && melhor < 0; d++) {
          if (prontos.has(alvo - d)) melhor = alvo - d;
          else if (prontos.has(alvo + d)) melhor = alvo + d;
        }
        if (melhor < 0 || (melhor === desenhado && outro < 0)) return;     // só redesenha quando o quadro muda
        desenhado = melhor; outro = -1; desenhadoF = melhor;
        est.dataset.quadro = melhor;
        ctx.clearRect(0, 0, tela.width, tela.height);
        ctx.drawImage(prontos.get(melhor), 0, 0, tela.width, tela.height);
      }

      function decodifica(i) {
        if (temBmp) return createImageBitmap(blobs[i]);
        // navegador sem createImageBitmap: a imagem comum, decodificada antes por decode()
        return new Promise((ok, erro) => {
          const im = new Image(), u = URL.createObjectURL(blobs[i]);
          im.onload = () => { URL.revokeObjectURL(u); (im.decode ? im.decode().catch(() => {}) : Promise.resolve()).then(() => ok(im)); };
          im.onerror = () => { URL.revokeObjectURL(u); erro(); };
          im.src = u;
        });
      }
      function solta(k) { const b = prontos.get(k); if (b && b.close) b.close(); prontos.delete(k); }

      // mantém decodificada a janela em volta do quadro atual, do mais perto para o mais longe e primeiro à frente;
      // solta os que ficaram fora dela (nunca o que está na tela)
      const fora = k => { const [a, b] = janela(); return k < a - 2 || k > b + 2; };
      function aquece() {
        if (!pronto) return;
        for (const k of Array.from(prontos.keys())) if (fora(k) && k !== desenhado && k !== outro) solta(k);
        const [a, b] = janela();
        for (let d = 0; d <= Math.max(ADIANTE, ATRAS); d++) {
          for (const k of [alvo + d * sentido, alvo - d * sentido]) {
            if (pedidos.size >= SIMULT) return;
            if (k < a || k > b || k < 0 || k >= n || !blobs[k] || prontos.has(k) || pedidos.has(k)) continue;
            pedidos.add(k);
            decodifica(k).then(bm => {
              pedidos.delete(k);
              if (fora(k)) { if (bm.close) bm.close(); } else { prontos.set(k, bm); desenha(); }
              aquece();
            }, () => { pedidos.delete(k); blobs[k] = null; });
          }
        }
      }

      function carrega(i) {
        return fetch(url(i)).then(r => (r.ok ? r.blob() : Promise.reject(r.status))).then(b => {
          blobs[i] = b;
          if (pronto) { if (!fora(i)) aquece(); return; }
          return decodifica(i).then(bm => {
            // o primeiro quadro define o tamanho da tela e a proporção da caixa da estátua
            pronto = true;
            const w = bm.naturalWidth || bm.width, h = bm.naturalHeight || bm.height;
            tela.width = w; tela.height = h;
            est.style.setProperty('--est-prop', w + ' / ' + h);
            prontos.set(i, bm);
            desenha();
            est.classList.add('com-seq');
            credito();
            if (G && ST) ST.refresh();
            aquece();
          });
        }).catch(() => {
          // se o primeiro quadro não existir com numeração a partir de 0, tenta a partir de 1
          if (i === 0 && inicio === 0 && !pronto && m.inicio == null) { inicio = 1; return carrega(0); }
        });
      }

      // quatro de cada vez, na ordem espaçada
      let proximo = 0;
      const fila = () => (proximo < ordem.length ? carrega(ordem[proximo++]).then(fila) : null);
      carrega(ordem[proximo++]).then(() => { marco('quadros'); if (pronto) siteAberto.then(() => { for (let k = 0; k < 4; k++) fila(); }); });

      // a rolagem escolhe o quadro (a conta do palco): de frente na abertura até o perfil no começo das Áreas, sem parar
      girar = f => {
        const p = Math.max(0, Math.min(n - 1, f * (n - 1)));
        if (Math.abs(p - alvoF) < 0.01) return;
        const a = Math.round(p);
        if (a !== alvo) { sentido = a > alvo ? 1 : -1; alvo = a; est.dataset.alvo = a; aquece(); }
        alvoF = p; desenha();
      };
      if (ultimoGiro != null) girar(ultimoGiro);
    }).catch(() => marco('quadros'));   // sem manifesto: fica o pôster
  }

  /* ---------------------------------------------------------
     7. botões magnéticos e a estátua que acompanha o mouse (só com mouse)
     --------------------------------------------------------- */
  function mouse() {
    // botões magnéticos
    $$('[data-ima]').forEach(b => {
      const x = G.quickTo(b, 'x', { duration: 0.5, ease: 'power3' });
      const y = G.quickTo(b, 'y', { duration: 0.5, ease: 'power3' });
      b.addEventListener('mousemove', e => {
        const r = b.getBoundingClientRect();
        x((e.clientX - r.left - r.width / 2) * 0.24);
        y((e.clientY - r.top - r.height / 2) * 0.36);
      });
      b.addEventListener('mouseleave', () => { x(0); y(0); });
    });

    // na abertura, a estátua e o anel acompanham o mouse de leve, em sentidos opostos
    const ex = G.quickTo('.est-mv', 'x', { duration: 1.2, ease: 'power3' });
    const ey = G.quickTo('.est-mv', 'y', { duration: 1.2, ease: 'power3' });
    const ax = G.quickTo('.anel', 'x', { duration: 1.6, ease: 'power3' });
    const ay = G.quickTo('.anel', 'y', { duration: 1.6, ease: 'power3' });
    ab.addEventListener('mousemove', e => {
      if (!entrou) return;
      const nx = e.clientX / window.innerWidth - 0.5, ny = e.clientY / window.innerHeight - 0.5;
      ex(nx * -18); ey(ny * -12); ax(nx * 14); ay(ny * 10);
    });

  }

  /* ---------------------------------------------------------
     cursor próprio (só com mouse): o ponto vai exatamente com o mouse; o "§" segue com atraso suave (sem atraso com
     movimento reduzido). Sobre o que é clicável, o "§" cresce e mostra o verbo. Campos de texto e o mapa ficam com o
     cursor do sistema, e o cursor some ao usar o teclado (o foco aparece inteiro). Só transform e opacity.
     --------------------------------------------------------- */
  function cursorProprio() {
    const cur = doc.createElement('div');
    cur.className = 'cur'; cur.setAttribute('aria-hidden', 'true');
    cur.innerHTML = '<i class="cur-p"></i><span class="cur-s"><em>§</em><b></b></span>';
    doc.body.appendChild(cur);
    const ponto = $('.cur-p', cur), seg = $('.cur-s', cur), verboEl = $('b', cur);
    // o verbo de cada coisa clicável (a primeira regra que casa vale); o resto do que é clicável só faz o "§" crescer
    const VERBOS = [
      ['#mapa-capa', 'Explorar'],
      ['#fm-envia, #det-zap, [data-zap], a[href^="https://wa.me/"]', 'Enviar'],
      ['.card', 'Abrir'],
      ['.placa-alvo, .placa a', 'Abrir'],
      ['#det-ant, #det-prox', 'Ler'],
      ['#gal-vista', 'Arrastar']
    ];
    const CLICAVEL = 'a[href], button, [role="button"], label.pil, summary, .socio';
    const SISTEMA = 'input:not([type="radio"]):not([type="checkbox"]), textarea, select, iframe';
    let x = -100, y = -100, sx = -100, sy = -100, laco = 0, verbo = '', teclado = false;
    const poe = (el, a, b) => { el.style.transform = `translate3d(${a}px,${b}px,0)`; };
    function anda() {
      sx += (x - sx) * 0.2; sy += (y - sy) * 0.2;
      if (Math.abs(x - sx) < 0.2 && Math.abs(y - sy) < 0.2) { sx = x; sy = y; laco = 0; } else laco = requestAnimationFrame(anda);
      poe(seg, sx, sy);
    }
    function marca(alvo) {
      if (!alvo || !alvo.closest || teclado) return;
      if (alvo.closest(SISTEMA)) { cur.classList.remove('vivo'); return; }
      cur.classList.add('vivo');
      let v = vista.classList.contains('arrastando') ? 'Arrastar' : '';
      if (!v) for (const [sel, nome] of VERBOS) if (alvo.closest(sel)) { v = nome; break; }
      const ativo = !!v || !!alvo.closest(CLICAVEL);
      cur.classList.toggle('ativo', ativo);
      cur.classList.toggle('com-verbo', !!v);
      if (v && v !== verbo) verboEl.textContent = v;
      verbo = v || verbo;
    }
    window.addEventListener('pointermove', e => {
      if (e.pointerType !== 'mouse') { cur.classList.remove('vivo'); return; }
      // depois do teclado, só volta quando o mouse mexe de verdade (a rolagem do foco gera eventos no mesmo lugar)
      if (teclado && e.clientX === x && e.clientY === y) return;
      teclado = false;
      x = e.clientX; y = e.clientY;
      if (!html.classList.contains('cur-on')) { html.classList.add('cur-on'); sx = x; sy = y; }
      poe(ponto, x, y);
      if (reduz) { sx = x; sy = y; poe(seg, x, y); } else if (!laco) laco = requestAnimationFrame(anda);
      marca(e.target);
    }, { passive: true });
    doc.addEventListener('pointerover', e => { if (e.pointerType === 'mouse') marca(e.target); });
    // saiu da janela ou entrou no mapa (outro documento): o cursor some
    doc.addEventListener('pointerout', e => { if (!e.relatedTarget) cur.classList.remove('vivo'); });
    // teclado: o cursor some até o mouse mexer de novo
    doc.addEventListener('keydown', () => { teclado = true; cur.classList.remove('vivo'); });
  }

  /* ---------------------------------------------------------
     galeria das áreas: arrastar (mouse), deslizar (toque), setas, contador e barra de progresso; filtro por tema com FLIP
     --------------------------------------------------------- */
  (function () {
    const itens = $$('.gal-it', trilho), caps = $$('.gal-cap', trilho);
    const conta = $('#gal-conta'), prog = $('#gal-barra'), aviso = $('#filtro-n');
    const visiveis = () => itens.filter(li => !li.hidden);
    function mede() {
      const max = vista.scrollWidth - vista.clientWidth;
      const p = max > 0 ? vista.scrollLeft / max : 1;
      prog.style.transform = `scaleX(${Math.max(0.04, p).toFixed(3)})`;
      const x0 = vista.getBoundingClientRect().left, vs = visiveis();
      let i = vs.findIndex(li => li.getBoundingClientRect().right > x0 + 60);
      if (i < 0) i = vs.length - 1;
      conta.textContent = `${dois(Math.max(1, Math.min(vs.length, i + 1)))} / ${dois(vs.length)}`;
    }
    let qg = 0;
    vista.addEventListener('scroll', () => { cancelAnimationFrame(qg); qg = requestAnimationFrame(mede); }, { passive: true });
    const passo = () => { const c = visiveis()[0]; return c ? c.getBoundingClientRect().width + 16 : 300; };
    const vai = dx => vista.scrollBy({ left: dx, behavior: reduz ? 'auto' : 'smooth' });
    $('#gal-ant').addEventListener('click', () => vai(-passo()));
    $('#gal-prox').addEventListener('click', () => vai(passo()));
    vista.addEventListener('keydown', e => { if (e.target !== vista) return; if (e.key === 'ArrowRight') { e.preventDefault(); vai(passo()); } else if (e.key === 'ArrowLeft') { e.preventDefault(); vai(-passo()); } });
    // arrastar com o mouse (o toque usa a rolagem nativa); um arraste não abre o cartão
    let d = null, arrastou = false;
    vista.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse' || e.button) return; d = { x: e.clientX, s: vista.scrollLeft }; arrastou = false; });
    window.addEventListener('pointermove', e => { if (!d) return; const dx = e.clientX - d.x; if (!arrastou && Math.abs(dx) > 6) { arrastou = true; vista.classList.add('arrastando'); } if (arrastou) vista.scrollLeft = d.s - dx; });
    window.addEventListener('pointerup', () => { if (!d) return; d = null; requestAnimationFrame(() => vista.classList.remove('arrastando')); });
    vista.addEventListener('click', e => { if (arrastou) { e.preventDefault(); e.stopPropagation(); arrastou = false; } }, true);
    // ENCONTRE A SUA ÁREA: o capítulo (barra) e o assunto (pílulas) filtram os cartões; os que ficam deslizam até o lugar novo (FLIP)
    // e os que voltam sobem. O contador e o "01 / NN" seguem o filtro; os "Art. NN" mantêm a numeração
    function aplicaFiltro(animado) {
      const todos = caps.concat(itens);
      const antes = new Map(todos.filter(li => !li.hidden).map(li => [li, li.getBoundingClientRect().left]));
      itens.forEach(li => { li.hidden = li.dataset.cap !== capAtual || (!!temaAtual && !li.dataset.temas.split(' ').includes(temaAtual)); });
      caps.forEach(c => { c.hidden = c.dataset.cap !== capAtual; });
      vista.scrollLeft = 0;
      const n = visiveis().length, nomeTema = temaAtual ? ((D.temas || []).find(t => t.id === temaAtual) || {}).nome : '';
      aviso.textContent = `${n} ${n === 1 ? 'área' : 'áreas'}` + (nomeTema ? ` · ${nomeTema}` : '');
      if (animado && anima) todos.filter(li => !li.hidden).forEach((li, k) => {
        const x0 = antes.get(li), x1 = li.getBoundingClientRect().left;
        if (x0 == null) G.fromTo(li, { opacity: 0, y: 40, scale: 0.94 }, { opacity: 1, y: 0, scale: 1, duration: 0.7, delay: 0.04 * k, ease: 'power3.out', clearProps: 'transform,opacity' });
        else if (Math.abs(x0 - x1) > 1) G.fromTo(li, { x: x0 - x1 }, { x: 0, duration: 0.8, ease: 'power3.inOut', clearProps: 'transform' });
      });
      mede();
    }
    botoesBarra.forEach((b, i) => b.addEventListener('click', () => {
      if (b.dataset.cap === capAtual) return;
      capAtual = b.dataset.cap; temaAtual = '';
      ativaCap(i); montaPilulas(); aplicaFiltro(true);
    }));
    filtro.addEventListener('click', e => {
      const b = e.target.closest && e.target.closest('button[data-tema]');
      if (!b) return;
      temaAtual = b.dataset.tema;
      $$('button', filtro).forEach(x => x.setAttribute('aria-pressed', String(x === b)));
      aplicaFiltro(true);
    });
    aplicaFiltro(false);
  })();

  // com o teclado, o item focado dentro de uma faixa que corre na horizontal (temas, galeria, sócios) é trazido para a vista
  doc.addEventListener('focusin', e => {
    const t = e.target, cx = t && t.closest && t.closest('.gal, .filtro, .so-pils');
    if (!cx) return;
    const r = t.getBoundingClientRect(), rc = cx.getBoundingClientRect();
    if (r.left < rc.left + 8) cx.scrollLeft -= rc.left + 8 - r.left;
    else if (r.right > rc.right - 8) cx.scrollLeft += r.right - rc.right + 8;
  });

  /* ---------------------------------------------------------
     o mapa: carrega quando chega perto; a capa libera a interação e volta quando a pessoa sai dele
     --------------------------------------------------------- */
  const mapa = $('#mapa'), mapaFrame = $('#mapa-frame'), mapaCapa = $('#mapa-capa');
  function carregaMapa() { if (mapaFrame && !mapaFrame.getAttribute('src') && D.mapa) mapaFrame.src = D.mapa.incorporado; }
  function liberaMapa(sim) { if (!mapa) return; mapa.classList.toggle('livre', sim); mapaFrame.tabIndex = sim ? 0 : -1; }
  if (mapa) {
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) carregaMapa(); }), { rootMargin: '700px 0px' }).observe(mapa);
      new IntersectionObserver(es => es.forEach(e => { if (!e.isIntersecting) { liberaMapa(false); mapa.classList.remove('foco'); } }), { threshold: 0 }).observe(mapa);
    } else carregaMapa();
    mapaCapa.addEventListener('click', e => { carregaMapa(); liberaMapa(true); if (!e.detail) setTimeout(() => mapaFrame.focus({ preventScroll: true }), 50); });
    mapa.addEventListener('mouseleave', () => liberaMapa(false));
    doc.addEventListener('keydown', e => { if (e.key === 'Escape' && mapa.classList.contains('livre')) { liberaMapa(false); mapaCapa.focus({ preventScroll: true }); } });
  }

  /* ---------------------------------------------------------
     a ficha do escritório: cada placa faz algo (o endereço leva ao mapa e o destaca; o registro mostra a fonte)
     --------------------------------------------------------- */
  $$('.placa-alvo[aria-controls]').forEach(b => b.addEventListener('click', () => {
    const alvo = $('#' + b.getAttribute('aria-controls')), abre = b.getAttribute('aria-expanded') !== 'true';
    b.setAttribute('aria-expanded', String(abre));
    alvo.hidden = !abre;
    if (abre && anima) G.fromTo(alvo, { opacity: 0, y: -6 }, { opacity: 1, y: 0, duration: 0.5, ease: 'power3.out' });
  }));
  $$('[data-mapa]').forEach(a => a.addEventListener('click', e => {
    e.preventDefault();
    carregaMapa();
    ir(mapa);
    mapa.classList.add('foco');
    setTimeout(() => mapa.classList.remove('foco'), 2600);
  }));

  /* ---------------------------------------------------------
     8. formulário em etapas: assunto → horário para o retorno → nome e WhatsApp → confirmação
     Monta a mensagem no aparelho e abre o WhatsApp oficial. Nada é guardado nem enviado a servidor,
     e nada do caso é perguntado.
     --------------------------------------------------------- */
  (function () {
    const fm = $('#fm');
    if (!fm) return;
    const etapas = $$('.fm-et', fm), passo = $('#fm-passo'), barraFm = $('#fm-barra'), erro = $('#fm-erro');
    const volta = $('#fm-volta'), segue = $('#fm-segue'), envia = $('#fm-envia');
    const caixaAreas = $('#fm-areas-cx'), areasEl = $('#fm-areas'), nomeEl = $('#fm-nome'), telEl = $('#fm-tel');
    const pil = (grupo, valor, rotulo) => `<label class="pil"><input type="radio" name="${grupo}" value="${esc(valor)}"><span>${esc(rotulo)}</span></label>`;
    $('#fm-caps').innerHTML = D.capitulos.map(c => pil('assunto', c.id, c.nome)).join('') + pil('assunto', 'outro', 'Outro assunto');
    $('#fm-horas').innerHTML = (D.retorno || []).map(h => pil('horario', h, h)).join('');
    let atual = 0;

    const marcado = nome => { const el = $(`input[name="${nome}"]:checked`, fm); return el ? el.value : ''; };
    const soNumeros = v => v.replace(/\D/g, '');
    const mascara = v => {
      const d = soNumeros(v).slice(0, 11);
      if (d.length < 3) return d;
      if (d.length < 7) return `(${d.slice(0, 2)}) ${d.slice(2)}`;
      if (d.length < 11) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
      return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
    };
    telEl.addEventListener('input', () => { telEl.value = mascara(telEl.value); });

    // ao escolher Consumidor ou Criminal, aparecem as áreas daquele capítulo (marcar é opcional)
    $('#fm-caps').addEventListener('change', () => {
      const cap = marcado('assunto'), itens = D.areas.filter(a => a.capitulo === cap);
      areasEl.innerHTML = itens.map(a => pil('area', a.nome, a.nome)).join('');
      caixaAreas.hidden = !itens.length;
      erro.textContent = '';
    });

    function assunto() {
      const cap = marcado('assunto'), c = D.capitulos.find(x => x.id === cap), area = marcado('area');
      if (!cap) return '';
      if (!c) return 'Outro assunto';
      return area ? `${c.nome} · ${area}` : c.nome;
    }
    const mensagem = () => D.mensagens.formulario.replace('{assunto}', assunto()).replace('{horario}', marcado('horario'))
      .replace('{nome}', nomeEl.value.trim()).replace('{telefone}', telEl.value.trim());

    function valida(i) {
      if (i === 0 && !marcado('assunto')) return 'Escolha um assunto para continuar.';
      if (i === 1 && !marcado('horario')) return 'Escolha um horário para continuar.';
      if (i === 2) {
        if (nomeEl.value.trim().length < 2) { nomeEl.focus(); return 'Escreva o seu nome.'; }
        const n = soNumeros(telEl.value).length;
        if (n < 10 || n > 11) { telEl.focus(); return 'Escreva o WhatsApp com DDD: são 10 ou 11 números.'; }
      }
      return '';
    }

    function mostraEtapa(i, foco, parado) {
      atual = i;
      const ultima = i === etapas.length - 1, et = etapas[i];
      etapas.forEach((e, k) => { e.hidden = k !== i; });
      passo.textContent = `Etapa ${i + 1} de ${etapas.length}`;
      barraFm.style.transform = `scaleX(${(i + 1) / etapas.length})`;
      volta.hidden = i === 0;
      segue.hidden = ultima;
      envia.hidden = !ultima;
      erro.textContent = '';
      if (ultima) { const m = mensagem(); $('#fm-msg').textContent = m; envia.href = zap(m); }
      // as pílulas da etapa estalam no lugar, uma a uma
      if (anima && !parado) G.fromTo($$('.pil, .campo, .fm-msg', et), { opacity: 0, scale: 0.9 }, { opacity: 1, scale: 1, duration: 0.5, ease: 'back.out(1.6)', stagger: 0.035, overwrite: true, clearProps: 'transform,opacity' });
      if (foco) { const l = $('legend', et); if (l) l.focus({ preventScroll: true }); }
    }

    fm.addEventListener('submit', e => {
      e.preventDefault();
      const msg = valida(atual);
      if (msg) { erro.textContent = msg; return; }
      if (atual < etapas.length - 1) mostraEtapa(atual + 1, true);
    });
    volta.addEventListener('click', () => mostraEtapa(Math.max(0, atual - 1), true));
    // depois de abrir a conversa, o formulário volta ao começo, limpo (nada fica guardado)
    envia.addEventListener('click', () => setTimeout(() => { fm.reset(); areasEl.innerHTML = ''; caixaAreas.hidden = true; mostraEtapa(0, false, true); }, 600));
    mostraEtapa(0, false, true);
  })();


  /* ---------------------------------------------------------
     9. artigo de cada área (endereço #id-da-area): a página que vira
     A folha gira em rotateY a partir da borda esquerda, com a fuga da perspectiva no item clicado.
     Entre artigos, a folha antiga vira para a esquerda (próximo) ou a nova volta da esquerda (anterior).
     --------------------------------------------------------- */
  const det = $('#det'), folha = $('#det-folha'), veu = $('#det-veu'), palcoDet = $('#det-palco'), rola = $('#det-rola');
  const fundoDoSite = [$('#conteudo'), topo, indice, $('.rod'), zapFixo];
  let aberto = null, empurrou = false, ponto = null, ultimoFoco = null, detTl = null;
  const porId = id => D.areas.find(a => a.id === id);
  const limpaFantasmas = () => $$('.det-folha.fantasma', palcoDet).forEach(f => f.remove());

  // artigo de lei: caput (o que é), incisos I a III (quando procurar) e o parágrafo único (fixo no index.html)
  function preencher(it) {
    const cap = capDe(it), n = D.areas.indexOf(it) + 1, total = D.areas.length;
    det.style.setProperty('--c1', it.cores[0]);
    det.style.setProperty('--c2', it.cores[1]);
    $('#det-sec').textContent = `Capítulo ${cap.numero} · ${cap.nome}`;
    $('#det-art').textContent = numArt(it);
    const fd = $('#det-foto'), ef = FOTOS['assets/areas/' + it.id];
    fd.dataset.sizes = '(max-width: 900px) 46vw, 26vw'; fd.dataset.ansioso = '1'; fd.dataset.w = '800'; fd.dataset.h = '1066';
    fd.classList.add('falta');
    if (ef) imagens(fd, ef, 'assets/areas/'); else $$('img', fd).forEach(i => i.remove());
    $('#det-nome').textContent = it.nome;
    $('#det-desc').textContent = it.oque;
    $('#det-dest').innerHTML = it.quando.map((q, i) => `<li><i aria-hidden="true">${ROMANOS[i] || i + 1}</i><span>${esc(q)}${i === it.quando.length - 1 ? '.' : ';'}</span></li>`).join('');
    $('#det-zap').href = zap(D.mensagens.area.replace('{area}', it.nome));
    $('#det-conta').textContent = `${numArt(it)} de ${dois(total)}`;
    $('#det-barra').style.transform = `scaleX(${(n / total).toFixed(4)})`;
    doc.title = `${it.nome} | ${D.marca}`;
  }

  function abrir(it) {
    aberto = it;
    ultimoFoco = doc.activeElement;
    preencher(it);
    det.hidden = false;
    travar(true);
    fundoDoSite.forEach(el => { el.inert = true; });
    rola.scrollTop = 0;
    // a fuga da perspectiva fica no item clicado (no teclado ou no endereço direto, no meio da tela): a folha parece sair dele
    const x = ponto ? ponto.x : window.innerWidth / 2, y = ponto ? ponto.y : window.innerHeight / 2;
    palcoDet.style.perspectiveOrigin = `${Math.round(x)}px ${Math.round(y)}px`;
    if (anima) {
      if (detTl) detTl.kill();
      limpaFantasmas();
      detTl = G.timeline({ defaults: { ease: 'power3.out' } })
        .fromTo(veu, { opacity: 0 }, { opacity: 1, duration: 0.5 }, 0)
        .fromTo(folha, { rotationY: 88, opacity: 0.3 }, { rotationY: 0, opacity: 1, duration: 0.95 }, 0)
        .fromTo($$('.det-in > *', folha), { opacity: 0, x: 26 }, { opacity: 1, x: 0, duration: 0.6, stagger: 0.05 }, 0.42)
        .fromTo($('.det-orn', folha), { opacity: 0, rotation: -18 }, { opacity: 0.07, rotation: 0, duration: 1.2 }, 0.4)
        .fromTo('.det-x, .det-nav', { opacity: 0 }, { opacity: 1, duration: 0.4 }, 0.55);
    }
    setTimeout(() => { if (aberto) $('#det-x').focus({ preventScroll: true }); }, anima ? 320 : 0);
  }

  function trocar(it, sentido) {
    aberto = it;
    if (!anima) { preencher(it); rola.scrollTop = 0; return; }
    if (detTl) detTl.progress(1);
    limpaFantasmas();
    // a folha atual vira uma cópia parada e a de verdade recebe o artigo novo
    const fant = folha.cloneNode(true), topoRol = rola.scrollTop;
    fant.classList.add('fantasma');
    fant.removeAttribute('id');
    fant.setAttribute('aria-hidden', 'true');
    fant.inert = true;
    $$('[id]', fant).forEach(el => el.removeAttribute('id'));
    preencher(it);
    rola.scrollTop = 0;
    palcoDet.style.perspectiveOrigin = '50% 50%';
    const dentro = $$('.det-in > *', folha);
    if (sentido > 0) {
      // próximo: a folha antiga levanta e vira para a esquerda, mostrando a nova por baixo
      palcoDet.appendChild(fant);
      $('.det-rola', fant).scrollTop = topoRol;
      detTl = G.timeline({ onComplete: limpaFantasmas })
        .fromTo(fant, { rotationY: 0, opacity: 1 }, { rotationY: -86, duration: 0.8, ease: 'power2.in' }, 0)
        .to(fant, { opacity: 0, duration: 0.22 }, 0.58)
        .fromTo(dentro, { opacity: 0, x: 22 }, { opacity: 1, x: 0, duration: 0.55, stagger: 0.04, ease: 'power3.out' }, 0.3);
    } else {
      // anterior: a folha nova volta da esquerda e pousa sobre a antiga
      palcoDet.insertBefore(fant, folha);
      $('.det-rola', fant).scrollTop = topoRol;
      detTl = G.timeline({ onComplete: limpaFantasmas })
        .fromTo(folha, { rotationY: -86, opacity: 0.3 }, { rotationY: 0, opacity: 1, duration: 0.85, ease: 'power3.out' }, 0)
        .fromTo(dentro, { opacity: 0, x: -22 }, { opacity: 1, x: 0, duration: 0.55, stagger: 0.04, ease: 'power3.out' }, 0.35);
    }
  }

  function fechar() {
    if (!aberto) return;
    aberto = null; empurrou = false;
    doc.title = tituloBase;
    const fim = () => {
      det.hidden = true;
      limpaFantasmas();
      travar(false);
      fundoDoSite.forEach(el => { el.inert = false; });
      if (ultimoFoco && ultimoFoco.focus) ultimoFoco.focus({ preventScroll: true });
    };
    if (!anima) return fim();
    if (detTl) detTl.kill();
    limpaFantasmas();
    // a folha vira de volta para a borda
    detTl = G.timeline({ onComplete: fim })
      .to('.det-x, .det-nav', { opacity: 0, duration: 0.2 }, 0)
      .to(folha, { rotationY: 88, opacity: 0.3, duration: 0.6, ease: 'power2.in' }, 0)
      .to(veu, { opacity: 0, duration: 0.4 }, 0.25);
  }

  // o endereço manda: #id de uma área abre o artigo; sem #id, fecha
  function sincroniza() {
    let id = '';
    try { id = decodeURIComponent(location.hash.slice(1)); } catch (e) { id = ''; }
    const it = porId(id);
    if (it) { if (!aberto) abrir(it); else if (aberto !== it) trocar(it, 1); }
    else if (aberto) fechar();
    ponto = null;
  }

  function pedirFechar() {
    if (empurrou) history.back();
    else { history.replaceState(null, '', location.pathname + location.search); sincroniza(); }
  }

  function vizinho(passo) {
    if (!aberto) return;
    const n = D.areas.length, it = D.areas[(D.areas.indexOf(aberto) + passo + n) % n];
    history.replaceState({ det: it.id }, '', '#' + it.id);
    trocar(it, passo);
  }

  doc.addEventListener('click', e => {
    const linha = e.target.closest && e.target.closest('.card');
    if (!linha) return;
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button) return;   // deixa abrir em outra aba
    e.preventDefault();
    const r = linha.getBoundingClientRect();
    ponto = e.clientX || e.clientY ? { x: e.clientX, y: e.clientY } : { x: r.left + r.width / 2, y: r.top + r.height / 2 };
    history.pushState({ det: linha.dataset.id }, '', '#' + linha.dataset.id);
    empurrou = true;
    sincroniza();
  });
  window.addEventListener('popstate', sincroniza);
  window.addEventListener('hashchange', sincroniza);

  $('#det-x').addEventListener('click', pedirFechar);
  $('#det-ant').addEventListener('click', () => vizinho(-1));
  $('#det-prox').addEventListener('click', () => vizinho(1));

  doc.addEventListener('keydown', e => {
    if (e.key === 'Escape') {
      if (aberto) pedirFechar();
      else if (mob.classList.contains('on')) { menu(false); hamb.focus(); }
      return;
    }
    if (!aberto) return;
    if (e.key === 'ArrowRight') vizinho(1);
    else if (e.key === 'ArrowLeft') vizinho(-1);
    else if (e.key === 'Tab') {
      // foco preso dentro do artigo
      const f = $$('a[href], button', det).filter(x => x.offsetParent !== null && !x.closest('.fantasma'));
      if (!f.length) return;
      const a = f[0], z = f[f.length - 1];
      if (e.shiftKey && (doc.activeElement === a || !det.contains(doc.activeElement))) { e.preventDefault(); z.focus(); }
      else if (!e.shiftKey && (doc.activeElement === z || !det.contains(doc.activeElement))) { e.preventDefault(); a.focus(); }
    }
  });

  // no toque, deslizar o dedo vira a página para o artigo vizinho
  (function () {
    let t = null;
    det.addEventListener('touchstart', e => { const p = e.changedTouches[0]; t = { x: p.clientX, y: p.clientY }; }, { passive: true });
    det.addEventListener('touchend', e => {
      if (!t) return;
      const p = e.changedTouches[0], dx = p.clientX - t.x, dy = p.clientY - t.y;
      t = null;
      if (Math.abs(dx) > 64 && Math.abs(dx) > Math.abs(dy) * 1.6) vizinho(dx < 0 ? 1 : -1);
    }, { passive: true });
  })();


  /* ---------------------------------------------------------
     ligar tudo
     --------------------------------------------------------- */
  let quadroResize = 0, larguraAntes = window.innerWidth;
  window.addEventListener('resize', () => {
    // no toque, a barra do navegador muda só a altura: nada é medido de novo (o ScrollTrigger também ignora: ignoreMobileResize)
    if (toque && window.innerWidth === larguraAntes) return;
    larguraAntes = window.innerWidth;
    cancelAnimationFrame(quadroResize);
    quadroResize = requestAnimationFrame(() => { medeAb(); ajustaNome(); aoRolar(); });
  });
  const aposFontes = () => { medeAb(); ajustaNome(); if (G && ST) ST.refresh(); };
  if (doc.fonts && doc.fonts.ready) doc.fonts.ready.then(aposFontes);
  window.addEventListener('load', aposFontes);

  if (anima) rolagens();
  if (anima && fino) mouse();
  if (fino) cursorProprio();
  marco('animacoes');
  sequencia();      // o manifesto e o primeiro quadro 3D entram no carregamento; os outros quadros, só depois de o site abrir
  abreSite();
})();
