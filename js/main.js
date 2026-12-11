/* Interações da página: menu, rolagem, revelações e efeitos de hover. */
(function () {
  'use strict';

  var doc = document.documentElement;
  var corpo = document.body;
  var reduzido = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var mouseFino = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  var $ = function (s, r) { return (r || document).querySelector(s); };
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
    hamb.setAttribute('aria-label', abrir ? 'Fechar menu' : 'Abrir menu');
    corpo.classList.toggle('trava', abrir);
    if (abrir) {
      gaveta.hidden = false;
      requestAnimationFrame(function () { gaveta.classList.add('aberta'); });
    } else {
      gaveta.classList.remove('aberta');
      setTimeout(function () { if (!gaveta.classList.contains('aberta')) gaveta.hidden = true; }, 350);
    }
  }
  hamb.addEventListener('click', function () { abrirMenu(hamb.getAttribute('aria-expanded') !== 'true'); });
  $$('a', gaveta).forEach(function (a) { a.addEventListener('click', function () { abrirMenu(false); }); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !gaveta.hidden) abrirMenu(false); });
  window.addEventListener('resize', function () { if (window.innerWidth > 860 && !gaveta.hidden) abrirMenu(false); });

  /* ---------- seção ativa (menu + trilho) ---------- */
  var secoes = $$('main > section');
  var linksMenu = $$('.menu a');
  var marcas = $$('.trilho li');
  var rotulo = $('#trilho-rotulo');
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
  var frases = ['Blue Team em formação', 'Estudante de TI', 'Aprendendo Redes e Cibersegurança', 'Rumo a Analista SOC', 'Sempre aprendendo'];
  if (alvo && !reduzido) {
    var fi = 0, ci = frases[0].length, apagando = true;
    var passo = function () {
      var f = frases[fi];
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
      var ok = function () { mostrarAviso('E-mail copiado'); };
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

  /* ---------- cursor ---------- */
  var cursor = $('.cursor');
  var cx = -100, cy = -100, rx = -100, ry = -100;
  window.addEventListener('mousemove', function (e) {
    cx = e.clientX; cy = e.clientY;
    cursor.classList.add('ativo');
  }, { passive: true });
  document.addEventListener('mouseleave', function () { cursor.classList.remove('ativo'); });
  window.addEventListener('mousedown', function () { cursor.classList.add('clique'); });
  window.addEventListener('mouseup', function () { cursor.classList.remove('clique'); });
  (function seguir() {
    rx += (cx - rx) * 0.2; ry += (cy - ry) * 0.2;
    cursor.style.transform = 'translate3d(' + rx + 'px,' + ry + 'px,0)';
    requestAnimationFrame(seguir);
  })();
  document.addEventListener('mouseover', function (e) {
    var t = e.target.closest && e.target.closest('a, button, .tags li');
    cursor.classList.toggle('sobre', !!t);
  });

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
    a.addEventListener('mouseenter', function () {
      if (rodando) cancelAnimationFrame(rodando);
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
