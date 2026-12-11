/* Cena do topo: globo de rede em pontos, no estilo "mapa de ameaças" de um SOC.
   Conexões em arco viajam entre os nós; algumas são ameaças (vermelho) que
   são bloqueadas ao chegar (escudo azul). Uma faixa de varredura percorre o globo.
   Canvas 2D puro, sem bibliotecas. */
(function () {
  'use strict';

  var canvas = document.getElementById('cena');
  if (!canvas || !canvas.getContext) return;
  var ctx = canvas.getContext('2d');
  var reduzido = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  var AZUL = '56,182,255', CIANO = '140,220,255', AMEACA = '255,84,104', OK = '61,220,151';
  var W = 0, H = 0, DPR = 1, cx = 0, cy = 0, R = 0;
  var mx = 0, my = 0, smx = 0, smy = 0;

  /* ---------- pontos do globo (esfera de Fibonacci) ---------- */
  var N = 900, PTS = [];
  var ouro = Math.PI * (3 - Math.sqrt(5));
  for (var i = 0; i < N; i++) {
    var y = 1 - (i / (N - 1)) * 2, r = Math.sqrt(1 - y * y), th = ouro * i;
    PTS.push([Math.cos(th) * r, y, Math.sin(th) * r]);
  }
  // nós "servidores" — alguns pontos fixos que recebem as conexões
  var NOS = [];
  for (var k = 0; k < 14; k++) NOS.push(PTS[(k * 151 + 37) % N]);

  /* ---------- conexões ---------- */
  var arcos = [];
  function novoArco(agora) {
    var a = (Math.random() * NOS.length) | 0, b = (Math.random() * NOS.length) | 0;
    if (a === b) b = (b + 3) % NOS.length;
    arcos.push({ a: NOS[a], b: NOS[b], ini: agora, dur: 1600 + Math.random() * 1400, ameaca: Math.random() < 0.28 });
  }

  // ponto no arco (slerp + elevação)
  function noArco(A, B, s, alt) {
    var dot = A[0] * B[0] + A[1] * B[1] + A[2] * B[2];
    var om = Math.acos(Math.max(-1, Math.min(1, dot)));
    var so = Math.sin(om) || 1;
    var k1 = Math.sin((1 - s) * om) / so, k2 = Math.sin(s * om) / so;
    var h = 1 + alt * Math.sin(Math.PI * s);
    return [(A[0] * k1 + B[0] * k2) * h, (A[1] * k1 + B[1] * k2) * h, (A[2] * k1 + B[2] * k2) * h];
  }

  /* ---------- estrelas ---------- */
  var estrelas = [];
  function criarEstrelas() {
    var n = Math.round(Math.min(120, (W * H) / 12000));
    estrelas = [];
    for (var i = 0; i < n; i++) estrelas.push({ x: Math.random() * W, y: Math.random() * H, r: Math.random() + 0.2, z: Math.random() * 0.8 + 0.2, f: Math.random() * 6.28 });
  }

  function ajustar() {
    var b = canvas.getBoundingClientRect();
    DPR = Math.min(window.devicePixelRatio || 1, 2);
    W = b.width; H = b.height;
    canvas.width = Math.round(W * DPR); canvas.height = Math.round(H * DPR);
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    if (W >= 1025) { cx = W * 0.73; cy = H * 0.5; R = Math.min(W * 0.17, H * 0.29); }
    else if (W > 640) { cx = W * 0.64; cy = H * 0.29; R = Math.min(W * 0.25, H * 0.18); }
    else { cx = W * 0.6; cy = H * 0.25; R = Math.min(W * 0.36, H * 0.17); }
    criarEstrelas();
  }

  // rotação: Y (giro) e depois X (inclinação)
  var ry = 0, rx = 0;
  function girar(p) {
    var c = Math.cos(ry), s = Math.sin(ry);
    var x = p[0] * c + p[2] * s, z = -p[0] * s + p[2] * c, y = p[1];
    c = Math.cos(rx); s = Math.sin(rx);
    return [x, y * c - z * s, y * s + z * c];
  }
  function proj(p) {
    var f = 3.4 / (3.4 - p[2]);
    return [cx + p[0] * R * f, cy + p[1] * R * f, p[2], f];
  }
  function cor(c, a) { return 'rgba(' + c + ',' + a + ')'; }

  function desenhar(agora) {
    var tt = agora / 1000;
    smx += (mx - smx) * 0.05; smy += (my - smy) * 0.05;
    ry = tt * 0.14 + smx * 0.6;
    rx = -0.38 + smy * 0.25;

    ctx.clearRect(0, 0, W, H);

    // estrelas
    for (var i = 0; i < estrelas.length; i++) {
      var e = estrelas[i];
      ctx.fillStyle = 'rgba(200,225,255,' + (0.15 + 0.3 * (0.5 + 0.5 * Math.sin(tt * 1.2 + e.f))) * e.z + ')';
      ctx.fillRect(e.x - smx * 16 * e.z, e.y - smy * 10 * e.z, e.r, e.r);
    }

    // halo / atmosfera
    var g = ctx.createRadialGradient(cx, cy, R * 0.6, cx, cy, R * 1.6);
    g.addColorStop(0, cor(AZUL, 0.16)); g.addColorStop(0.45, cor(AZUL, 0.05)); g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, R * 1.6, 0, 6.283); ctx.fill();
    // corpo do globo
    var gc = ctx.createRadialGradient(cx - R * 0.35, cy - R * 0.4, R * 0.1, cx, cy, R * 1.05);
    gc.addColorStop(0, 'rgba(36,96,168,0.5)'); gc.addColorStop(0.65, 'rgba(10,30,60,0.75)'); gc.addColorStop(1, 'rgba(6,16,32,0.9)');
    ctx.fillStyle = gc; ctx.beginPath(); ctx.arc(cx, cy, R * 1.003, 0, 6.283); ctx.fill();
    // borda iluminada
    ctx.strokeStyle = cor(CIANO, 0.35); ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.arc(cx, cy, R * 1.005, 0, 6.283); ctx.stroke();

    // órbita de trás
    orbita(tt, true);

    // latitudes e meridianos discretos
    ctx.lineWidth = 0.7;
    for (var la = -2; la <= 2; la++) linhaEsfera(function (u) { var phi = la * 0.5; return [Math.cos(u) * Math.cos(phi), Math.sin(phi), Math.sin(u) * Math.cos(phi)]; }, 0.24);
    for (var lo = 0; lo < 6; lo++) linhaEsfera(function (u) { var l = lo * Math.PI / 6; return [Math.cos(u) * Math.cos(l), Math.sin(u), Math.cos(u) * Math.sin(l)]; }, 0.14);

    // faixa de varredura
    var scanY = Math.sin(tt * 0.55) * 0.95;
    linhaEsfera(function (u) { var rr = Math.sqrt(1 - scanY * scanY); return [Math.cos(u) * rr, scanY, Math.sin(u) * rr]; }, 0.55, CIANO, 1.3);

    // pontos
    for (var p = 0; p < N; p++) {
      var q = girar(PTS[p]);
      var pr = proj(q);
      var frente = (q[2] + 1) / 2;
      var perto = Math.max(0, 1 - Math.abs(PTS[p][1] - scanY) * 9);
      var a = q[2] < 0 ? 0.06 + 0.12 * frente : 0.3 + 0.65 * frente;
      a += perto * 0.6;
      ctx.fillStyle = perto > 0.2 ? cor(CIANO, Math.min(1, a)) : cor(AZUL, a);
      var tam = (q[2] < 0 ? 1 : 1.9) * pr[3] + perto * 1.4;
      ctx.fillRect(pr[0] - tam / 2, pr[1] - tam / 2, tam, tam);
    }

    // nós
    for (var n = 0; n < NOS.length; n++) {
      var qn = girar(NOS[n]);
      if (qn[2] < -0.1) continue;
      var pn = proj(qn);
      var pul = 0.5 + 0.5 * Math.sin(tt * 2 + n);
      ctx.strokeStyle = cor(AZUL, 0.35 * pul);
      ctx.beginPath(); ctx.arc(pn[0], pn[1], 4 + pul * 5, 0, 6.283); ctx.stroke();
      ctx.fillStyle = '#e6f6ff';
      ctx.beginPath(); ctx.arc(pn[0], pn[1], 1.9, 0, 6.283); ctx.fill();
    }

    // arcos de conexão
    if (!reduzido && (arcos.length < 7) && Math.random() < 0.05) novoArco(agora);
    for (var j = arcos.length - 1; j >= 0; j--) {
      var ar = arcos[j];
      var t0 = (agora - ar.ini) / ar.dur;
      if (t0 > 1.6) { arcos.splice(j, 1); continue; }
      var c0 = ar.ameaca ? AMEACA : CIANO;
      var cab = Math.min(1, t0), cauda = Math.max(0, Math.min(1, t0 - 0.45));
      var segs = 36, ant = null;
      ctx.lineWidth = 1.7;
      for (var sgm = 0; sgm <= segs; sgm++) {
        var s = cauda + (cab - cauda) * (sgm / segs);
        var pt = girar(noArco(ar.a, ar.b, s, 0.2));
        var pp = proj(pt);
        if (ant) {
          var vis = pt[2] > -0.15 ? 1 : 0.25;
          ctx.strokeStyle = cor(c0, (0.15 + 0.75 * (sgm / segs)) * vis * (t0 > 1 ? Math.max(0, 1.6 - t0) / 0.6 : 1));
          ctx.beginPath(); ctx.moveTo(ant[0], ant[1]); ctx.lineTo(pp[0], pp[1]); ctx.stroke();
        }
        ant = pp;
      }
      // cabeça do pacote
      if (t0 < 1 && ant) {
        ctx.save(); ctx.shadowColor = cor(c0, 1); ctx.shadowBlur = 14;
        ctx.fillStyle = ar.ameaca ? '#ffd3d9' : '#eaf8ff';
        ctx.beginPath(); ctx.arc(ant[0], ant[1], 2.4, 0, 6.283); ctx.fill(); ctx.restore();
      }
      // chegada: ameaça bloqueada (escudo) ou conexão ok
      if (t0 >= 1) {
        var qb = girar(ar.b);
        if (qb[2] > -0.1) {
          var pb = proj(qb), k2 = (t0 - 1) / 0.6;
          ctx.strokeStyle = cor(ar.ameaca ? AZUL : OK, 0.9 * (1 - k2));
          ctx.lineWidth = ar.ameaca ? 2 : 1.2;
          ctx.beginPath(); ctx.arc(pb[0], pb[1], 4 + k2 * (ar.ameaca ? 22 : 12), 0, 6.283); ctx.stroke();
          if (ar.ameaca) escudo(pb[0], pb[1] - 4 - k2 * 6, 1 - k2);
        }
      }
    }

    // órbita da frente
    orbita(tt, false);
  }

  // desenha uma curva sobre a esfera, mais forte na frente
  function linhaEsfera(fn, alfa, c, lw) {
    var passos = 64, ant = null, antZ = 0;
    if (lw) ctx.lineWidth = lw;
    for (var i = 0; i <= passos; i++) {
      var q = girar(fn((i / passos) * Math.PI * 2));
      var p = proj(q);
      if (ant) {
        var z = (q[2] + antZ) / 2;
        ctx.strokeStyle = cor(c || AZUL, z < 0 ? alfa * 0.25 : alfa * (0.4 + 0.6 * z));
        ctx.beginPath(); ctx.moveTo(ant[0], ant[1]); ctx.lineTo(p[0], p[1]); ctx.stroke();
      }
      ant = p; antZ = q[2];
    }
    ctx.lineWidth = 0.7;
  }

  function escudo(x, y, a) {
    ctx.save();
    ctx.translate(x, y); ctx.scale(0.9, 0.9);
    ctx.strokeStyle = cor(CIANO, a); ctx.fillStyle = cor(AZUL, a * 0.25); ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(0, -9); ctx.lineTo(7, -6); ctx.lineTo(7, 0); ctx.quadraticCurveTo(7, 6, 0, 9); ctx.quadraticCurveTo(-7, 6, -7, 0); ctx.lineTo(-7, -6); ctx.closePath();
    ctx.fill(); ctx.stroke();
    ctx.restore();
  }

  // órbita inclinada, dentro de um raio contido (não invade o texto)
  function orbita(tt, tras) {
    ctx.save();
    ctx.translate(cx, cy); ctx.rotate(-0.42 + smx * 0.05);
    var rx2 = R * 1.28, ry2 = R * 0.34;
    ctx.lineWidth = tras ? 1 : 1.6;
    ctx.strokeStyle = tras ? cor(CIANO, 0.16) : cor(CIANO, 0.75);
    if (!tras) { ctx.shadowColor = cor(AZUL, 0.9); ctx.shadowBlur = 12; }
    ctx.beginPath(); ctx.ellipse(0, 0, rx2, ry2, 0, tras ? Math.PI : 0, tras ? Math.PI * 2 : Math.PI); ctx.stroke();
    var ang = (tt * 0.5) % (Math.PI * 2);
    if ((Math.sin(ang) > 0) !== tras) {
      ctx.shadowColor = cor(AZUL, 1); ctx.shadowBlur = 16; ctx.fillStyle = '#eaf8ff';
      ctx.beginPath(); ctx.arc(Math.cos(ang) * rx2, Math.sin(ang) * ry2, tras ? 1.8 : 3, 0, 6.283); ctx.fill();
    }
    ctx.restore();
  }

  /* ---------- laço ---------- */
  var visivel = true, rodando = false;
  function laco(ms) {
    if (!visivel || document.hidden) { rodando = false; return; }
    desenhar(ms);
    requestAnimationFrame(laco);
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
