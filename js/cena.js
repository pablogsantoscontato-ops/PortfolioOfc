/* Cena do topo: uma rede neural 3D (camadas de neurônios com sinais passando)
   protegida por um escudo esférico — o "firewall". Ataques vermelhos chegam de
   fora tentando entrar e são bloqueados no escudo ("ACESSO NEGADO").
   Canvas 2D puro, sem bibliotecas. */
(function () {
  'use strict';

  var canvas = document.getElementById('cena');
  if (!canvas || !canvas.getContext) return;
  var ctx = canvas.getContext('2d');
  var reduzido = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // paletas: escuro (original) e claro (tons mais fortes para aparecer no fundo claro)
  var PALETAS = {
    escuro: { AZUL: '120,180,240', CIANO: '170,215,255', AMEACA: '255,107,107', OK: '95,212,160', ESTRELA: '190,212,240', PULSO: '#eef5ff', TIRO: '#ffe1e1' },
    claro:  { AZUL: '31,95,191', CIANO: '23,74,150', AMEACA: '200,48,60', OK: '17,128,79', ESTRELA: '60,90,140', PULSO: '#174a96', TIRO: '#ffffff' }
  };
  var AZUL, CIANO, AMEACA, OK, ESTRELA, PULSO, TIRO;
  function usarPaleta() {
    var P = PALETAS[document.documentElement.getAttribute('data-tema') === 'claro' ? 'claro' : 'escuro'];
    AZUL = P.AZUL; CIANO = P.CIANO; AMEACA = P.AMEACA; OK = P.OK; ESTRELA = P.ESTRELA; PULSO = P.PULSO; TIRO = P.TIRO;
    halo = null;
  }
  document.addEventListener('tema', usarPaleta);
  var W = 0, H = 0, DPR = 1, cx = 0, cy = 0, R = 0;
  var mx = 0, my = 0, smx = 0, smy = 0;
  var ry = 0, rx = 0;
  var SHELL = 1.08, halo = null;
  usarPaleta();

  /* ---------- rede neural: camadas ---------- */
  var CAMADAS = [5, 8, 11, 8, 5];
  var ouro = Math.PI * (3 - Math.sqrt(5));
  var NEU = [], CAM = [];
  CAMADAS.forEach(function (n, l) {
    var x = -0.86 + l * (1.72 / (CAMADAS.length - 1));
    var raio = 0.8 - Math.abs(l - 2) * 0.13;
    var lista = [];
    for (var i = 0; i < n; i++) {
      var r = raio * Math.sqrt((i + 0.5) / n), a = i * ouro + l * 0.7;
      NEU.push({ p: [x, r * Math.cos(a), r * Math.sin(a)], act: 0, cam: l });
      lista.push(NEU.length - 1);
    }
    CAM.push(lista);
  });
  // sinapses: cada neurônio liga aos 4 mais próximos da camada seguinte
  var SIN = [], prox = NEU.map(function () { return []; });
  for (var l = 0; l < CAM.length - 1; l++) {
    CAM[l].forEach(function (a) {
      var ord = CAM[l + 1].slice().sort(function (b, c) { return dist(NEU[a].p, NEU[b].p) - dist(NEU[a].p, NEU[c].p); });
      ord.slice(0, 4).forEach(function (b) { SIN.push([a, b]); prox[a].push(b); });
    });
  }
  function dist(a, b) { return Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]); }

  /* ---------- escudo (pontos de Fibonacci) ---------- */
  var toque = window.matchMedia('(hover: none)').matches || window.innerWidth < 760;
  var NS = toque ? 300 : 520, ESC = [];
  for (var i = 0; i < NS; i++) {
    var yy = 1 - (i / (NS - 1)) * 2, rr = Math.sqrt(1 - yy * yy), th = ouro * i;
    ESC.push([Math.cos(th) * rr * SHELL, yy * SHELL, Math.sin(th) * rr * SHELL]);
  }

  var BUF_ESC = new Array(NS), BUF_NP = new Array(NEU.length), ORDEM = NEU.map(function (_, i) { return i; });
  var qualidade = 1;

  /* ---------- sinais e ataques ---------- */
  var sinais = [], ataques = [], impactos = [];
  function novoSinal() {
    var a = CAM[0][(Math.random() * CAM[0].length) | 0];
    var cam = [a];
    while (prox[cam[cam.length - 1]].length) {
      var op = prox[cam[cam.length - 1]];
      cam.push(op[(Math.random() * op.length) | 0]);
    }
    sinais.push({ cam: cam, seg: 0, s: 0, v: 0.028 + Math.random() * 0.02 });
  }
  function novoAtaque(agora) {
    // vem da direita / de cima / de baixo — nunca do lado do texto
    var d;
    do { d = [Math.random() * 2 - 1, Math.random() * 2 - 1, Math.random() * 1.6 - 0.4]; } while (d[0] < -0.25 || Math.hypot(d[0], d[1], d[2]) < 0.3);
    var m = Math.hypot(d[0], d[1], d[2]);
    ataques.push({ d: [d[0] / m, d[1] / m, d[2] / m], ini: agora, dur: 1300 + Math.random() * 900 });
  }

  /* ---------- estrelas ---------- */
  var estrelas = [];
  function criarEstrelas() {
    var n = Math.round(Math.min(110, (W * H) / 12000));
    estrelas = [];
    for (var i = 0; i < n; i++) estrelas.push({ x: Math.random() * W, y: Math.random() * H, r: Math.random() + 0.2, z: Math.random() * 0.8 + 0.2, f: Math.random() * 6.28 });
  }

  function ajustar() {
    var b = canvas.getBoundingClientRect();
    DPR = Math.min(window.devicePixelRatio || 1, toque ? 1.5 : 2) * qualidade;
    W = b.width; H = b.height;
    canvas.width = Math.round(W * DPR); canvas.height = Math.round(H * DPR);
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    if (W >= 1025) { cx = W * 0.73; cy = H * 0.5; R = Math.min(W * 0.16, H * 0.28); }
    else if (W > 640) { cx = W * 0.62; cy = H * 0.29; R = Math.min(W * 0.24, H * 0.17); }
    else { cx = W * 0.58; cy = H * 0.25; R = Math.min(W * 0.34, H * 0.16); }
    criarEstrelas();
    halo = null;
  }

  function girar(p) {
    var c = Math.cos(ry), s = Math.sin(ry);
    var x = p[0] * c + p[2] * s, z = -p[0] * s + p[2] * c, y = p[1];
    c = Math.cos(rx); s = Math.sin(rx);
    return [x, y * c - z * s, y * s + z * c];
  }
  function proj(p) { var f = 3.6 / (3.6 - p[2]); return [cx + p[0] * R * f, cy + p[1] * R * f, p[2], f]; }
  function cor(c, a) { return 'rgba(' + c + ',' + (a < 0 ? 0 : a > 1 ? 1 : a) + ')'; }

  function desenhar(agora) {
    var tt = agora / 1000;
    smx += (mx - smx) * 0.05; smy += (my - smy) * 0.05;
    ry = tt * 0.16 + smx * 0.7 + 0.6;
    rx = -0.3 + smy * 0.3;

    ctx.clearRect(0, 0, W, H);

    for (var i = 0; i < estrelas.length; i++) {
      var e = estrelas[i];
      ctx.fillStyle = cor(ESTRELA, (0.15 + 0.3 * (0.5 + 0.5 * Math.sin(tt * 1.2 + e.f))) * e.z);
      ctx.fillRect(e.x - smx * 16 * e.z, e.y - smy * 10 * e.z, e.r, e.r);
    }

    // halo
    if (!halo) { halo = ctx.createRadialGradient(cx, cy, R * 0.3, cx, cy, R * 1.7); halo.addColorStop(0, cor(AZUL, 0.14)); halo.addColorStop(0.5, cor(AZUL, 0.045)); halo.addColorStop(1, 'rgba(0,0,0,0)'); }
    ctx.fillStyle = halo; ctx.beginPath(); ctx.arc(cx, cy, R * 1.7, 0, 6.283); ctx.fill();

    /* --- escudo: pontos (com brilho nos impactos) --- */
    var hits = impactos.filter(function (h) { return agora - h.t < 900; });
    impactos = hits;
    var escRot = BUF_ESC; for (var bi = 0; bi < NS; bi++) escRot[bi] = girar(ESC[bi]);
    for (var k = 0; k < NS; k++) {
      var q = escRot[k], pr = proj(q), fr = (q[2] / SHELL + 1) / 2;
      var a = q[2] < 0 ? 0.05 + 0.1 * fr : 0.16 + 0.42 * fr, brilho = 0;
      for (var h = 0; h < hits.length; h++) {
        var d = hits[h].d, dd = (q[0] * d[0] + q[1] * d[1] + q[2] * d[2]) / SHELL;
        var onda = (agora - hits[h].t) / 900;
        var anel = Math.max(0, 1 - Math.abs(Math.acos(Math.min(1, dd)) - onda * 0.9) * 7);
        brilho = Math.max(brilho, anel * (1 - onda));
      }
      ctx.fillStyle = brilho > 0.05 ? cor(CIANO, a + brilho) : cor(AZUL, a);
      var tam = (q[2] < 0 ? 0.9 : 1.4) * pr[3] + brilho * 1.6;
      ctx.fillRect(pr[0] - tam / 2, pr[1] - tam / 2, tam, tam);
    }
    // contorno do escudo
    ctx.strokeStyle = cor(CIANO, 0.22); ctx.lineWidth = 1;
    ctx.beginPath(); ctx.arc(cx, cy, R * SHELL * 1.0, 0, 6.283); ctx.stroke();

    /* --- rede neural --- */
    var NP = BUF_NP; for (var ni = 0; ni < NEU.length; ni++) NP[ni] = proj(girar(NEU[ni].p));
    ctx.lineWidth = 0.8;
    for (var s = 0; s < SIN.length; s++) {
      var A = NP[SIN[s][0]], B = NP[SIN[s][1]];
      var z = (A[2] + B[2]) / 2;
      var at = Math.max(NEU[SIN[s][0]].act, NEU[SIN[s][1]].act) * 0.5;
      ctx.strokeStyle = cor(AZUL, 0.1 + 0.2 * (z + 1) / 2 + at * 0.5);
      ctx.beginPath(); ctx.moveTo(A[0], A[1]); ctx.lineTo(B[0], B[1]); ctx.stroke();
    }
    // sinais
    if (!reduzido && sinais.length < 12 && Math.random() < 0.12) novoSinal();
    for (var j = sinais.length - 1; j >= 0; j--) {
      var sg = sinais[j];
      sg.s += reduzido ? 0 : sg.v;
      if (sg.s >= 1) {
        sg.s = 0; sg.seg++;
        NEU[sg.cam[sg.seg]].act = 1;
        if (sg.seg >= sg.cam.length - 1) { sinais.splice(j, 1); continue; }
      }
      var P1 = NP[sg.cam[sg.seg]], P2 = NP[sg.cam[sg.seg + 1]];
      var px = P1[0] + (P2[0] - P1[0]) * sg.s, py = P1[1] + (P2[1] - P1[1]) * sg.s;
      ctx.strokeStyle = cor(CIANO, 0.7); ctx.lineWidth = 1.4;
      var bx = P1[0] + (P2[0] - P1[0]) * Math.max(0, sg.s - 0.25), by = P1[1] + (P2[1] - P1[1]) * Math.max(0, sg.s - 0.25);
      ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(px, py); ctx.stroke();
      ctx.fillStyle = PULSO; ctx.beginPath(); ctx.arc(px, py, 1.6, 0, 6.283); ctx.fill();
    }
    // neurônios (de trás para frente)
    var ordem = ORDEM.sort(function (a, b) { return NP[a][2] - NP[b][2]; });
    for (var o = 0; o < ordem.length; o++) {
      var n = NEU[ordem[o]], p = NP[ordem[o]];
      n.act *= 0.94;
      var fz = (p[2] + 1) / 2, rad = (2.6 + fz * 2) * p[3];
      if (n.act > 0.05) {
        ctx.fillStyle = cor(AZUL, n.act * 0.25);
        ctx.beginPath(); ctx.arc(p[0], p[1], rad + 7 * n.act, 0, 6.283); ctx.fill();
      }
      ctx.fillStyle = n.cam === CAMADAS.length - 1 && n.act > 0.3 ? cor(OK, 0.6 + 0.4 * n.act) : cor(n.act > 0.2 ? CIANO : AZUL, 0.45 + 0.45 * fz + n.act);
      ctx.beginPath(); ctx.arc(p[0], p[1], rad, 0, 6.283); ctx.fill();
      ctx.strokeStyle = cor(CIANO, 0.25 + 0.3 * fz); ctx.lineWidth = 0.8;
      ctx.stroke();
    }

    /* --- ataques tentando entrar --- */
    if (!reduzido && ataques.length < 4 && Math.random() < 0.025) novoAtaque(agora);
    for (var t = ataques.length - 1; t >= 0; t--) {
      var at2 = ataques[t], k2 = (agora - at2.ini) / at2.dur;
      var d2 = at2.d;
      function pos(u) { var rr2 = 2.05 - (2.05 - SHELL) * u; return proj([d2[0] * rr2, d2[1] * rr2, d2[2] * rr2]); }
      if (k2 < 1) {
        var cab = pos(k2), cau = pos(Math.max(0, k2 - 0.4));
        var gr = ctx.createLinearGradient(cau[0], cau[1], cab[0], cab[1]);
        gr.addColorStop(0, cor(AMEACA, 0)); gr.addColorStop(1, cor(AMEACA, 0.95));
        ctx.strokeStyle = gr; ctx.lineWidth = 1.8;
        ctx.beginPath(); ctx.moveTo(cau[0], cau[1]); ctx.lineTo(cab[0], cab[1]); ctx.stroke();
        ctx.save(); ctx.shadowColor = cor(AMEACA, 1); ctx.shadowBlur = 14; ctx.fillStyle = TIRO;
        ctx.beginPath(); ctx.arc(cab[0], cab[1], 2.6, 0, 6.283); ctx.fill(); ctx.restore();
      } else {
        if (!at2.bateu) { at2.bateu = true; impactos.push({ d: [d2[0] * 1, d2[1], d2[2]], t: agora }); }
        var f2 = (k2 - 1) / 0.9;
        if (f2 > 1) { ataques.splice(t, 1); continue; }
        var ph = pos(1);
        ctx.strokeStyle = cor(CIANO, 0.9 * (1 - f2)); ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.arc(ph[0], ph[1], 4 + f2 * 18, 0, 6.283); ctx.stroke();
        escudo(ph[0], ph[1], 1 - f2);
        ctx.font = '600 10px "JetBrains Mono", monospace';
        ctx.fillStyle = cor(AMEACA, 0.9 * (1 - f2));
        ctx.fillText((window.I18N && window.I18N.t('negado')) || 'ACESSO NEGADO', ph[0] + 14, ph[1] - 12 - f2 * 8);
      }
    }

    // anel de órbita discreto (dentro dos limites)
    ctx.save();
    ctx.translate(cx, cy); ctx.rotate(-0.38);
    ctx.strokeStyle = cor(CIANO, 0.3); ctx.lineWidth = 1;
    ctx.setLineDash([2, 6]);
    ctx.beginPath(); ctx.ellipse(0, 0, R * 1.3, R * 0.36, 0, 0, 6.283); ctx.stroke();
    ctx.restore();
  }

  // escudo desenhado no ponto de bloqueio
  function escudo(x, y, a) {
    ctx.save();
    ctx.translate(x, y);
    ctx.strokeStyle = cor(CIANO, a); ctx.fillStyle = cor(AZUL, a * 0.3); ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(0, -8); ctx.lineTo(6.5, -5.5); ctx.lineTo(6.5, 0); ctx.quadraticCurveTo(6.5, 5.5, 0, 8); ctx.quadraticCurveTo(-6.5, 5.5, -6.5, 0); ctx.lineTo(-6.5, -5.5); ctx.closePath();
    ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-2.6, 0); ctx.lineTo(-0.6, 2.2); ctx.lineTo(3, -2); ctx.stroke();
    ctx.restore();
  }

  /* ---------- laço ---------- */
  var visivel = true, rodando = false;
  var ultimo = 0, lentos = 0, medidos = 0;
  function laco(ms) {
    if (!visivel || document.hidden) { rodando = false; return; }
    requestAnimationFrame(laco);
    if (ms - ultimo < 15) return; // telas de 120/144 Hz: não desenha mais que ~60 vezes por segundo
    var t0 = performance.now();
    desenhar(ms);
    ultimo = ms;
    // aparelho lento? reduz a resolução do canvas uma vez
    if (qualidade === 1 && medidos < 120) {
      medidos++;
      if (performance.now() - t0 > 12) lentos++;
      if (medidos === 120 && lentos > 40) { qualidade = 0.7; ajustar(); }
    }
  }
  function iniciar() {
    if (reduzido) { desenhar(5000); return; }
    if (rodando) return;
    rodando = true;
    requestAnimationFrame(laco);
  }

  ajustar();
  iniciar();

  var tRes;
  window.addEventListener('resize', function () {
    clearTimeout(tRes);
    tRes = setTimeout(function () { ajustar(); if (reduzido) desenhar(5000); }, 120);
  });
  document.addEventListener('visibilitychange', function () { if (!document.hidden) iniciar(); });
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (en) { visivel = en[0].isIntersecting; if (visivel) iniciar(); }).observe(canvas);
  }
  window.addEventListener('pointermove', function (e) {
    mx = (e.clientX / window.innerWidth) * 2 - 1;
    my = (e.clientY / window.innerHeight) * 2 - 1;
  }, { passive: true });
  window.addEventListener('scroll', function () {
    if (window.matchMedia('(hover: none)').matches) my = Math.min(1, window.scrollY / (H || 1)) * 0.8;
  }, { passive: true });
})();
