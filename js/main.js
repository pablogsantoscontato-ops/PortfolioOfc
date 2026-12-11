/* Interações da página: menu, rolagem, revelações e efeitos de hover. */
(function () {
  'use strict';

  var doc = document.documentElement;
  var corpo = document.body;
  var reduzido = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var mouseFino = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var T = function (k, padrao) { return (window.I18N && window.I18N.t(k)) || padrao; };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  // entrada do hero
  requestAnimationFrame(function () { requestAnimationFrame(function () { corpo.classList.add('pronto'); }); });

  var ano = $('#ano');
  if (ano) ano.textContent = new Date().getFullYear();

  /* ---------- topo ao rolar ---------- */
  var topo = $('#topo');
  function aoRolar() { topo.classList.toggle('rolado', window.scrollY > 24); }
  window.addEventListener('scroll', aoRolar, { passive: true });
  aoRolar();

  /* ---------- menu mobile ---------- */
  var hamb = $('.hamb');
  var gaveta = $('#gaveta');
  function abrirMenu(abrir) {
    hamb.setAttribute('aria-expanded', abrir ? 'true' : 'false');
    hamb.setAttribute('aria-label', abrir ? T('fecharMenu', 'Fechar menu') : T('abrirMenu', 'Abrir menu'));
    corpo.classList.toggle('trava', abrir);
    if (abrir) {
      gaveta.hidden = false;
      gaveta.style.display = '';
      requestAnimationFrame(function () { gaveta.classList.add('aberta'); });
    } else {
      gaveta.classList.remove('aberta');
      setTimeout(function () { if (!gaveta.classList.contains('aberta')) { gaveta.hidden = true; gaveta.style.display = 'none'; } }, 350);
    }
  }
  hamb.addEventListener('click', function () { abrirMenu(hamb.getAttribute('aria-expanded') !== 'true'); });
  $$('a', gaveta).forEach(function (a) { a.addEventListener('click', function () { abrirMenu(false); }); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !gaveta.hidden) abrirMenu(false); });
  window.addEventListener('resize', function () { if (window.innerWidth > 860 && !gaveta.hidden) abrirMenu(false); });

  /* ---------- modo claro / escuro ---------- */
  var temaBtn = $('.tema-btn');
  var metaCor = $('meta[name="theme-color"]');
  function marcarTema() {
    var claro = doc.getAttribute('data-tema') === 'claro';
    if (temaBtn) temaBtn.setAttribute('aria-pressed', claro ? 'true' : 'false');
    if (metaCor) metaCor.setAttribute('content', claro ? '#f3f6fb' : '#05080d');
  }
  marcarTema();
  if (temaBtn) temaBtn.addEventListener('click', function () {
    var claro = doc.getAttribute('data-tema') !== 'claro';
    doc.classList.add('trocando-tema');
    if (claro) doc.setAttribute('data-tema', 'claro'); else doc.removeAttribute('data-tema');
    try { localStorage.setItem('portfolio-tema', claro ? 'claro' : 'escuro'); } catch (e) { /* ignora */ }
    marcarTema();
    document.dispatchEvent(new CustomEvent('tema', { detail: claro ? 'claro' : 'escuro' }));
    setTimeout(function () { doc.classList.remove('trocando-tema'); }, 450);
  });

  /* ---------- seção ativa (menu + trilho) ---------- */
  var secoes = $$('main > section');
  var linksMenu = $$('.menu a');
  var marcas = $$('.trilho li');
  var rotulo = $('#trilho-rotulo');
  function nomesTrilho() {
    marcas.forEach(function (m) {
      var sec = document.getElementById(m.getAttribute('data-alvo'));
      var link = m.querySelector('a');
      if (sec && link) { link.setAttribute('data-nome', sec.getAttribute('data-nome')); link.setAttribute('aria-label', T('irPara', 'Ir para ') + sec.getAttribute('data-nome')); }
    });
  }
  nomesTrilho();
  // no celular/tablet não há hover: ao tocar num traço, mostra o nome da seção
  var avisoTrilho = $('#trilho-aviso'), tTrilho;
  marcas.forEach(function (m) {
    var link = m.querySelector('a');
    if (!link) return;
    link.addEventListener('click', function () {
      if (window.innerWidth >= 1440 || !avisoTrilho) return;
      avisoTrilho.textContent = link.getAttribute('data-nome');
      avisoTrilho.classList.add('mostra');
      clearTimeout(tTrilho);
      tTrilho = setTimeout(function () { avisoTrilho.classList.remove('mostra'); }, 1300);
    });
  });
  function secaoAtual() {
    var meio = window.innerHeight * 0.38;
    var atual = secoes[0];
    secoes.forEach(function (s) { if (s.getBoundingClientRect().top <= meio) atual = s; });
    if (window.innerHeight + window.scrollY >= doc.scrollHeight - 4) atual = secoes[secoes.length - 1];
    return atual;
  }
  var ultimaSecao = null;
  function marcarSecao() {
    var s = secaoAtual();
    if (s === ultimaSecao) return;
    ultimaSecao = s;
    var idx = secoes.indexOf(s);
    linksMenu.forEach(function (a) { a.classList.toggle('ativo', a.getAttribute('href') === '#' + s.id); });
    marcas.forEach(function (m, i) { m.classList.toggle('ativo', i === idx); m.classList.toggle('passou', i < idx); });
    if (rotulo) {
      rotulo.style.opacity = 0;
      setTimeout(function () { rotulo.textContent = s.getAttribute('data-nome'); rotulo.style.opacity = 1; }, 150);
    }
  }
  var pedido = false;
  window.addEventListener('scroll', function () {
    if (pedido) return;
    pedido = true;
    requestAnimationFrame(function () { pedido = false; marcarSecao(); });
  }, { passive: true });
  marcarSecao();

  // troca de idioma: atualiza nomes das seções, rótulo lateral e menu
  document.addEventListener('idioma', function () {
    nomesTrilho();
    if (rotulo && ultimaSecao) rotulo.textContent = ultimaSecao.getAttribute('data-nome');
    hamb.setAttribute('aria-label', hamb.getAttribute('aria-expanded') === 'true' ? T('fecharMenu', 'Fechar menu') : T('abrirMenu', 'Abrir menu'));
  });

  /* ---------- revelar ao rolar ---------- */
  var revelas = $$('.revela');
  if ('IntersectionObserver' in window && !reduzido) {
    var obs = new IntersectionObserver(function (entradas) {
      entradas.forEach(function (en) {
        if (!en.isIntersecting) return;
        var el = en.target;
        // pequeno atraso em cascata entre irmãos
        var irmaos = $$('.revela', el.parentElement).filter(function (x) { return x.parentElement === el.parentElement; });
        var i = Math.max(0, irmaos.indexOf(el));
        el.style.transitionDelay = Math.min(i * 70, 280) + 'ms';
        el.classList.add('visto');
        obs.unobserve(el);
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    revelas.forEach(function (el) { obs.observe(el); });
  } else {
    revelas.forEach(function (el) { el.classList.add('visto'); });
  }

  /* ---------- texto digitando ---------- */
  var alvo = $('#digita');
  var PADRAO = ['Blue Team em formação', 'Estudante de TI', 'Aprendendo Redes e Cibersegurança', 'Rumo a Analista SOC', 'Sempre aprendendo'];
  var frases = T('frases', PADRAO);
  if (alvo) alvo.textContent = frases[0];
  document.addEventListener('idioma', function () {
    frases = T('frases', PADRAO);
    if (alvo) { fi = 0; ci = frases[0].length; apagando = true; alvo.textContent = frases[0]; }
  });
  var fi = 0, ci = 0, apagando = true;
  if (alvo && !reduzido) {
    ci = frases[0].length;
    var passo = function () {
      var f = frases[fi] || frases[0];
      if (apagando) {
        ci--;
        alvo.textContent = f.slice(0, ci);
        if (ci <= 0) { apagando = false; fi = (fi + 1) % frases.length; setTimeout(passo, 380); return; }
        setTimeout(passo, 32);
      } else {
        var g = frases[fi];
        ci++;
        alvo.textContent = g.slice(0, ci);
        if (ci >= g.length) { apagando = true; setTimeout(passo, 2300); return; }
        setTimeout(passo, 55 + Math.random() * 45);
      }
    };
    setTimeout(passo, 2600);
  }

  /* ---------- copiar e-mail ---------- */
  var aviso = $('#aviso');
  var tAviso;
  function mostrarAviso(t) {
    aviso.textContent = t;
    aviso.classList.add('mostra');
    clearTimeout(tAviso);
    tAviso = setTimeout(function () { aviso.classList.remove('mostra'); }, 2000);
  }
  $$('[data-copiar]').forEach(function (b) {
    b.addEventListener('click', function () {
      var txt = b.getAttribute('data-copiar');
      var ok = function () { mostrarAviso(T('copiado', 'E-mail copiado')); };
      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(txt).then(ok, function () { copiaAntiga(txt) && ok(); });
      } else if (copiaAntiga(txt)) ok();
    });
  });
  function copiaAntiga(txt) {
    var ta = document.createElement('textarea');
    ta.value = txt; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.opacity = '0';
    document.body.appendChild(ta); ta.select();
    var ok = false;
    try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
    ta.remove();
    return ok;
  }

  if (!mouseFino || reduzido) return; // efeitos abaixo só para mouse

  /* ---------- holofote nos cartões ---------- */
  $$('.cartao').forEach(function (c) {
    c.addEventListener('pointermove', function (e) {
      var r = c.getBoundingClientRect();
      c.style.setProperty('--mx', (e.clientX - r.left) + 'px');
      c.style.setProperty('--my', (e.clientY - r.top) + 'px');
    });
  });

  /* ---------- botões magnéticos ---------- */
  $$('.magnetico').forEach(function (b) {
    var forca = b.classList.contains('email') ? 0.12 : 0.28;
    b.addEventListener('pointermove', function (e) {
      var r = b.getBoundingClientRect();
      var x = e.clientX - (r.left + r.width / 2);
      var y = e.clientY - (r.top + r.height / 2);
      b.style.transform = 'translate(' + (x * forca) + 'px,' + (y * forca) + 'px)';
    });
    b.addEventListener('pointerleave', function () { b.style.transform = ''; });
  });

  /* ---------- texto embaralhado no menu ---------- */
  var SIMB = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#/_<>';
  $$('[data-scramble]').forEach(function (a) {
    var original = a.textContent;
    var rodando = null;
    document.addEventListener('idioma', function () { if (rodando) { cancelAnimationFrame(rodando); rodando = null; } original = a.textContent; });
    a.addEventListener('mouseenter', function () {
      if (rodando) cancelAnimationFrame(rodando);
      else original = a.textContent;
      var inicio = performance.now();
      var dur = 420;
      (function quadro(agora) {
        var p = Math.min(1, (agora - inicio) / dur);
        var fixos = Math.floor(p * original.length);
        var s = '';
        for (var i = 0; i < original.length; i++) {
          s += i < fixos || original[i] === ' ' ? original[i] : SIMB[(Math.random() * SIMB.length) | 0];
        }
        a.textContent = s;
        if (p < 1) rodando = requestAnimationFrame(quadro);
        else { a.textContent = original; rodando = null; }
      })(inicio);
    });
  });
})();
