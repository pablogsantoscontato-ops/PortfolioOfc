/* Cena do topo: poliedro em wireframe girando, núcleo topográfico pulsante,
   órbitas com brilho e campo de estrelas. Reage ao mouse/toque. Canvas 2D puro. */
(function () {
  'use strict';

  var canvas = document.getElementById('cena');
  if (!canvas || !canvas.getContext) return;
  var ctx = canvas.getContext('2d');
  var reduzido = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  var LIMA = [217, 242, 58];
  var W = 0, H = 0, DPR = 1;
  var cx = 0, cy = 0, R = 0;

  // mouse normalizado (-1..1), suavizado
  var mx = 0, my = 0, smx = 0, smy = 0, pressao = 0, alvoPressao = 0;

  /* ---------- geometria: icosaedro subdividido uma vez ---------- */
  var t = (1 + Math.sqrt(5)) / 2;
  var V = [[-1, t, 0], [1, t, 0], [-1, -t, 0], [1, -t, 0], [0, -1, t], [0, 1, t], [0, -1, -t], [0, 1, -t], [t, 0, -1], [t, 0, 1], [-t, 0, -1], [-t, 0, 1]];
  var F = [[0, 11, 5], [0, 5, 1], [0, 1, 7], [0, 7, 10], [0, 10, 11], [1, 5, 9], [5, 11, 4], [11, 10, 2], [10, 7, 6], [7, 1, 8], [3, 9, 4], [3, 4, 2], [3, 2, 6], [3, 6, 8], [3, 8, 9], [4, 9, 5], [2, 4, 11], [6, 2, 10], [8, 6, 7], [9, 8, 1]];
  function norm(p) { var l = Math.hypot(p[0], p[1], p[2]); return [p[0] / l, p[1] / l, p[2] / l]; }
  V = V.map(norm);
  var cacheMeio = {};
  function meio(a, b) {
    var k = a < b ? a + '_' + b : b + '_' + a;
    if (cacheMeio[k] != null) return cacheMeio[k];
    var p = norm([(V[a][0] + V[b][0]) / 2, (V[a][1] + V[b][1]) / 2, (V[a][2] + V[b][2]) / 2]);
    V.push(p);
    return (cacheMeio[k] = V.length - 1);
  }
  var F2 = [];
  F.forEach(function (f) {
    var a = meio(f[0], f[1]), b = meio(f[1], f[2]), c = meio(f[2], f[0]);
    F2.push([f[0], a, c], [f[1], b, a], [f[2], c, b], [a, b, c]);
  });
  // irregularidade fixa para parecer "orgânico" como uma malha de rede
  var jitter = V.map(function (_, i) { return 1 + (Math.sin(i * 12.9898) * 43758.5453 % 1) * 0.08; });
  var arestas = {};
  F2.forEach(function (f) {
    [[f[0], f[1]], [f[1], f[2]], [f[2], f[0]]].forEach(function (e) {
      var k = e[0] < e[1] ? e[0] + '_' + e[1] : e[1] + '_' + e[0];
      arestas[k] = e;
    });
  });
  var E = Object.keys(arestas).map(function (k) { return arestas[k]; });

  /* ---------- estrelas ---------- */
  var estrelas = [];
  function criarEstrelas() {
    var n = Math.round(Math.min(160, (W * H) / 9000));
    estrelas = [];
    for (var i = 0; i < n; i++) {
      estrelas.push({ x: Math.random() * W, y: Math.random() * H, r: Math.random() * 1.1 + 0.2, z: Math.random() * 0.8 + 0.2, f: Math.random() * Math.PI * 2 });
    }
  }

  /* ---------- pacotes que correm nas arestas ---------- */
  var pacotes = [];
  for (var p = 0; p < 7; p++) pacotes.push({ e: (Math.random() * E.length) | 0, s: Math.random(), v: 0.004 + Math.random() * 0.006 });

  function ajustar() {
    var r = canvas.getBoundingClientRect();
    DPR = Math.min(window.devicePixelRatio || 1, 2);
    W = r.width; H = r.height;
    canvas.width = Math.round(W * DPR);
    canvas.height = Math.round(H * DPR);
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    if (W >= 1025) { cx = W * 0.72; cy = H * 0.5; R = Math.min(W * 0.26, H * 0.4); }
    else if (W > 640) { cx = W * 0.64; cy = H * 0.3; R = Math.min(W * 0.3, H * 0.22); }
    else { cx = W * 0.62; cy = H * 0.27; R = Math.min(W * 0.48, H * 0.22); }
    criarEstrelas();
  }

  function rot(p, ax, ay, az) {
    var x = p[0], y = p[1], z = p[2], c, s, t1;
    c = Math.cos(ay); s = Math.sin(ay); t1 = x * c + z * s; z = -x * s + z * c; x = t1;
    c = Math.cos(ax); s = Math.sin(ax); t1 = y * c - z * s; z = y * s + z * c; y = t1;
    c = Math.cos(az); s = Math.sin(az); t1 = x * c - y * s; y = x * s + y * c; x = t1;
    return [x, y, z];
  }
  function proj(p, raio, ox, oy) {
    var f = 3.2 / (3.2 - p[2]);
    return [ox + p[0] * raio * f, oy + p[1] * raio * f, p[2], f];
  }
  function rgba(a) { return 'rgba(' + LIMA[0] + ',' + LIMA[1] + ',' + LIMA[2] + ',' + a + ')'; }

  // ruído suave por soma de senos
  function ondas(th, tt, k) {
    return Math.sin(3 * th + tt * 0.7 + k * 0.45) * 0.5 + Math.sin(5 * th - tt * 0.9 + k * 0.8) * 0.28 + Math.sin(2 * th + tt * 0.35 - k * 0.3) * 0.42 + Math.sin(7 * th + tt * 1.3 + k) * 0.12;
  }

  /* ---------- desenho ---------- */
  function desenhar(ms) {
    var tt = ms / 1000;
    smx += (mx - smx) * 0.05; smy += (my - smy) * 0.05;
    pressao += (alvoPressao - pressao) * 0.06;

    ctx.clearRect(0, 0, W, H);

    // brilho de fundo
    var g = ctx.createRadialGradient(cx, cy, 0, cx, cy, R * 2.4);
    g.addColorStop(0, rgba(0.09)); g.addColorStop(0.5, rgba(0.025)); g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);

    // estrelas com paralaxe
    for (var i = 0; i < estrelas.length; i++) {
      var e = estrelas[i];
      var a = 0.25 + 0.35 * (0.5 + 0.5 * Math.sin(tt * 1.3 + e.f));
      ctx.fillStyle = 'rgba(235,240,220,' + (a * e.z) + ')';
      ctx.fillRect(e.x - smx * 18 * e.z, e.y - smy * 12 * e.z, e.r, e.r);
    }

    var ax = tt * 0.11 + smy * 0.5, ay = tt * 0.16 + smx * 0.7, az = 0.25;
    var ox = cx + smx * 14, oy = cy + smy * 10;

    // órbita grande atrás (meia elipse traseira)
    orbita(ox, oy, R * 1.55, R * 0.5, -0.5 + smx * 0.08, tt * 0.25, true);

    // ----- núcleo topográfico -----
    var bx = ox + R * 0.32, by = oy + R * 0.18, br = R * 0.62 * (1 + pressao * 0.08);
    ctx.save();
    var camadas = 11;
    // preenchimento
    var gb = ctx.createRadialGradient(bx - br * 0.3, by - br * 0.35, br * 0.1, bx, by, br * 1.2);
    gb.addColorStop(0, 'rgba(236,250,120,0.95)'); gb.addColorStop(0.55, 'rgba(200,222,40,0.9)'); gb.addColorStop(1, 'rgba(120,138,18,0.85)');
    caminhoBlob(bx, by, br, tt, 0, 0.13 + pressao * 0.08);
    ctx.shadowColor = rgba(0.55); ctx.shadowBlur = 40;
    ctx.fillStyle = gb; ctx.fill();
    ctx.shadowBlur = 0;
    // curvas de nível
    ctx.clip();
    ctx.lineWidth = 1.1;
    for (var k = 1; k < camadas; k++) {
      var s = 1 - k / camadas;
      var deslx = Math.sin(tt * 0.4 + k) * br * 0.06 + br * 0.12 * (1 - s);
      var desly = Math.cos(tt * 0.3 + k * 0.7) * br * 0.05 + br * 0.08 * (1 - s);
      caminhoBlob(bx + deslx, by + desly, br * s * 1.02, tt * 1.1, k, 0.16 + pressao * 0.1);
      ctx.strokeStyle = 'rgba(70,84,8,' + (0.28 + 0.3 * (1 - s)) + ')';
      ctx.stroke();
    }
    ctx.restore();

    // ----- poliedro wireframe -----
    var raio = R * (1 + pressao * 0.06);
    var P = new Array(V.length);
    for (var v = 0; v < V.length; v++) {
      var q = V[v], j = jitter[v];
      P[v] = proj(rot([q[0] * j, q[1] * j, q[2] * j], ax, ay, az), raio, ox, oy);
    }
    ctx.lineWidth = 0.8;
    for (var n = 0; n < E.length; n++) {
      var A = P[E[n][0]], B = P[E[n][1]];
      var prof = (A[2] + B[2]) / 2; // -1 (fundo) .. 1 (frente)
      ctx.strokeStyle = rgba(0.12 + 0.42 * (prof + 1) / 2);
      ctx.beginPath(); ctx.moveTo(A[0], A[1]); ctx.lineTo(B[0], B[1]); ctx.stroke();
    }
    // vértices
    for (var w = 0; w < P.length; w++) {
      var pt = P[w];
      if (pt[2] < -0.2) continue;
      ctx.fillStyle = rgba(0.35 + 0.5 * (pt[2] + 1) / 2);
      ctx.beginPath(); ctx.arc(pt[0], pt[1], 1.3 * pt[3], 0, 6.283); ctx.fill();
    }
    // pacotes de dados
    for (var m = 0; m < pacotes.length; m++) {
      var pk = pacotes[m];
      pk.s += reduzido ? 0 : pk.v;
      if (pk.s >= 1) { pk.s = 0; pk.e = (Math.random() * E.length) | 0; }
      var A2 = P[E[pk.e][0]], B2 = P[E[pk.e][1]];
      var px = A2[0] + (B2[0] - A2[0]) * pk.s, py = A2[1] + (B2[1] - A2[1]) * pk.s;
      ctx.save(); ctx.shadowColor = rgba(1); ctx.shadowBlur = 12;
      ctx.fillStyle = '#fbffe6'; ctx.beginPath(); ctx.arc(px, py, 1.8, 0, 6.283); ctx.fill(); ctx.restore();
    }

    // órbita grande (meia elipse frontal) + órbita fina
    orbita(ox, oy, R * 1.55, R * 0.5, -0.5 + smx * 0.08, tt * 0.25, false);
    ctx.save();
    ctx.strokeStyle = rgba(0.22); ctx.lineWidth = 1;
    ctx.beginPath(); ctx.ellipse(ox - R * 0.15, oy, R * 1.25, R * 1.32, 0.15 + smy * 0.05, 0, 6.283); ctx.stroke();
    ctx.restore();
  }

  // contorno orgânico fechado
  function caminhoBlob(x, y, r, tt, k, amp) {
    ctx.beginPath();
    var passos = 90;
    for (var i = 0; i <= passos; i++) {
      var th = (i / passos) * Math.PI * 2;
      var rr = r * (1 + amp * ondas(th, tt, k));
      var px = x + Math.cos(th) * rr, py = y + Math.sin(th) * rr;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath();
  }

  // elipse brilhante dividida em metade de trás e da frente (efeito 3D)
  function orbita(x, y, rx, ry, inc, fase, tras) {
    ctx.save();
    ctx.translate(x, y); ctx.rotate(inc);
    var ini = tras ? Math.PI : 0, fim = tras ? Math.PI * 2 : Math.PI;
    ctx.lineWidth = tras ? 1 : 2;
    ctx.strokeStyle = tras ? 'rgba(236,244,210,0.18)' : 'rgba(244,250,226,0.85)';
    if (!tras) { ctx.shadowColor = rgba(0.9); ctx.shadowBlur = 16; }
    ctx.beginPath(); ctx.ellipse(0, 0, rx, ry, 0, ini, fim); ctx.stroke();
    // satélite
    var ang = (fase % (Math.PI * 2));
    var naFrente = Math.sin(ang) > 0;
    if (naFrente !== tras) {
      ctx.shadowColor = rgba(1); ctx.shadowBlur = 18; ctx.fillStyle = '#fbffe6';
      ctx.beginPath(); ctx.arc(Math.cos(ang) * rx, Math.sin(ang) * ry, tras ? 2 : 3.2, 0, 6.283); ctx.fill();
    }
    ctx.restore();
  }

  /* ---------- laço ---------- */
  var visivel = true, rodando = false, raf = 0;
  function laco(ms) {
    raf = 0;
    if (!visivel || document.hidden) { rodando = false; return; }
    desenhar(ms);
    raf = requestAnimationFrame(laco);
  }
  function iniciar() {
    if (reduzido) { desenhar(4000); return; }
    if (rodando) return;
    rodando = true;
    raf = requestAnimationFrame(laco);
  }

  ajustar();
  iniciar();

  var tRes;
  window.addEventListener('resize', function () {
    clearTimeout(tRes);
    tRes = setTimeout(function () { ajustar(); if (reduzido) desenhar(4000); }, 120);
  });
  document.addEventListener('visibilitychange', function () { if (!document.hidden) iniciar(); });
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (en) {
      visivel = en[0].isIntersecting;
      if (visivel) iniciar();
    }).observe(canvas);
  }

  // interação: mouse move a cena; aproximar do núcleo faz ele "respirar"
  window.addEventListener('pointermove', function (e) {
    if (!W) return;
    mx = (e.clientX / window.innerWidth) * 2 - 1;
    my = (e.clientY / window.innerHeight) * 2 - 1;
    var r = canvas.getBoundingClientRect();
    var d = Math.hypot(e.clientX - r.left - cx, e.clientY - r.top - cy);
    alvoPressao = Math.max(0, 1 - d / (R * 1.6));
  }, { passive: true });
  canvas.parentElement.addEventListener('pointerleave', function () { alvoPressao = 0; });
  // em telas de toque, o giroscópio não é necessário: a rolagem dá um leve movimento
  window.addEventListener('scroll', function () {
    if (window.matchMedia('(hover: none)').matches) my = Math.min(1, window.scrollY / (H || 1)) * 0.8;
  }, { passive: true });
})();
