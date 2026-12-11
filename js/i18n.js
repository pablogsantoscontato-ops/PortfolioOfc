/* Idiomas: português (texto original do HTML) e inglês.
   Os elementos com data-t="chave" são traduzidos; o português é lido do próprio
   HTML na carga, então editar o HTML continua sendo o jeito de mudar o texto em PT. */
(function () {
  'use strict';

  var EN = {
    'pular': 'Skip to content',
    'nav.inicio': 'Home', 'nav.sobre': 'About', 'nav.foco': 'Focus', 'nav.formacao': 'Education', 'nav.projeto': 'Projects', 'nav.contato': 'Contact',

    'h.status': 'Open to internship opportunities',
    'h.texto': '<strong>Information Systems</strong> student building a solid foundation in Networking, Linux and Cybersecurity, focused on <strong>Defensive Security</strong> and SOC operations.',
    'h.ver': 'View projects', 'h.falar': 'Get in touch',
    'h.m1': 'Firewall active', 'h.m2': 'Traffic monitored', 'h.m3': 'Blue Team in training',
    'h.rolar': 'Scroll',

    's.tit': 'About me',
    's.dest': 'I\'ve always been curious about <span class="acento">how networks work on the inside</span>. Now I want to learn how to protect them.',
    's.p1': 'I\'m studying for a Bachelor\'s in Information Systems at Senac Nações Unidas, and I already have a technical diploma in IT. Right now my focus is Computer Networking and Cybersecurity, because I want to work in <strong>Defensive Security (Blue Team)</strong> as a SOC Analyst.',
    's.p2': 'I learn the most by getting hands-on: building labs, running simulations and practicing on TryHackMe. I don\'t skip the theory, though, because practice doesn\'t hold up without a good foundation. My approach is to study a little every day.',
    's.p3': 'I also study English every day, with the Fluency Academy course and on my own. My goal is to reach C1.',
    's.cit': '“Consistency beats perfection.”',
    's.n1': 'IT Technical Diploma completed', 's.n2': 'Cisco certificates', 's.n3': 'Target career · Blue Team',
    's.n4b': 'Daily', 's.n4': 'English study toward C1',
    's.rumo': '// next steps',
    's.r1': 'First IT internship: Support, Infrastructure, Networking or Security',
    's.r2': 'Hands-on experience with labs and TryHackMe',
    's.r3': 'Certifications that truly open doors in the job market',
    's.r4': 'Work as a SOC Analyst, monitoring and responding to incidents',

    'f.tit': 'Current focus',
    'f.intro': 'Building a solid foundation in <strong>Networking, Linux, Information Security</strong> and technical English, through study, practice questions and hands-on labs.',
    'f.a1': 'Computer Networking', 'f.osi': 'OSI Model', 'f.rot': 'Routing',
    'f.a2': 'Cybersecurity', 'f.fund': 'Security fundamentals', 'f.trafego': 'Traffic analysis', 'f.monit': 'Monitoring',
    'f.a3': 'Tools', 'f.a4': 'Operating Systems', 'f.linux': 'Linux <em>coming soon</em>', 'f.adm': 'Basic administration',

    'e.tit': 'Education',
    'e.d1': 'Aug 2026 to Aug 2030', 'e.bach': 'Bachelor\'s in Information Systems', 'e.andamento': 'In progress',
    'e.d2': 'Completed · Dec 2025', 'e.tec': 'Technical High School Diploma in Information Technology',
    'e.cursos': '// courses & certificates',
    'e.google': 'Google Cybersecurity Professional Certificate', 'e.andamento2': 'In progress',
    'e.ago': 'Aug 2026', 'e.ago2': 'Aug 2026', 'e.jul': 'Jul 2026',
    'e.idiomas': '// languages', 'e.pt': 'Portuguese', 'e.nativo': 'Native', 'e.en': 'English',
    'e.nivel': 'A2 → C1 · in progress', 'e.fluency': 'Fluency Academy course + daily independent study',

    'p.tit': 'Projects', 'p.tipo': 'Infrastructure lab · Cisco Packet Tracer',
    'p.desc': 'A corporate network simulation for a fictional company, with segmented departments, organized IP addressing and working communication between teams.',
    'p.btn': 'View project on GitHub',
    'p.breve': 'New labs and projects will be added as I keep growing.',

    'c.tit': 'Contact',
    'c.titulo': 'Let\'s<br>talk<span class="acento interrog">?</span>',
    'c.texto': 'I\'m looking for my first IT internship. If you have an opportunity or want to chat about networking and security, just reach out. I reply quickly.',
    'c.copiar': 'Copy', 'c.tambem': 'Also on', 'c.email': 'Email', 'c.copiarAria': 'Copy email',

    'r.topo': 'Back to top ↑',
    'r.ia': 'Site developed with the help of Artificial Intelligence',

    // rótulos lidos por leitores de tela (data-t-aria)
    'a.tema': 'Light mode', 'a.secoes': 'Sections', 'a.abrirMenu': 'Open menu', 'a.menu': 'Menu', 'a.trilho': 'Section navigation'
  };

  // textos usados pelo JavaScript (não estão no HTML)
  var JS = {
    pt: {
      frases: ['Blue Team em formação', 'Estudante de TI', 'Aprendendo Redes e Cibersegurança', 'Rumo a Analista SOC', 'Sempre aprendendo'],
      abrirMenu: 'Abrir menu', fecharMenu: 'Fechar menu', copiado: 'E-mail copiado', irPara: 'Ir para ', negado: 'ACESSO NEGADO',
      titulo: 'Pablo Gonçalves Santos | Redes e Cibersegurança',
      descricao: 'Portfólio de Pablo Gonçalves Santos, estudante de Sistemas de Informação com foco em Redes de Computadores e Cibersegurança (Blue Team / SOC).'
    },
    en: {
      frases: ['Blue Team in training', 'IT Student', 'Learning Networking and Cybersecurity', 'Aiming for SOC Analyst', 'Always learning'],
      abrirMenu: 'Open menu', fecharMenu: 'Close menu', copiado: 'Email copied', irPara: 'Go to ', negado: 'ACCESS DENIED',
      titulo: 'Pablo Gonçalves Santos | Networking & Cybersecurity',
      descricao: 'Portfolio of Pablo Gonçalves Santos, Information Systems student focused on Computer Networking and Cybersecurity (Blue Team / SOC).'
    }
  };

  var CHAVE = 'portfolio-idioma';
  var elems = Array.prototype.slice.call(document.querySelectorAll('[data-t]'));
  var nomes = Array.prototype.slice.call(document.querySelectorAll('[data-t-nome]'));
  var ATRIBS = { aria: 'aria-label', title: 'title', alt: 'alt', placeholder: 'placeholder' };
  var attrs = [];
  Object.keys(ATRIBS).forEach(function (k) {
    document.querySelectorAll('[data-t-' + k + ']').forEach(function (el) {
      attrs.push({ el: el, attr: ATRIBS[k], chave: el.getAttribute('data-t-' + k), pt: el.getAttribute(ATRIBS[k]) || '' });
    });
  });
  var PT = {};
  elems.forEach(function (el) { var k = el.getAttribute('data-t'); if (!(k in PT)) PT[k] = el.innerHTML; });
  nomes.forEach(function (el) { el.setAttribute('data-nome-pt', el.getAttribute('data-nome')); });

  function inicial() {
    var url = new URLSearchParams(location.search).get('lang');
    if (url === 'pt' || url === 'en') return url;
    try { var salvo = localStorage.getItem(CHAVE); if (salvo === 'pt' || salvo === 'en') return salvo; } catch (e) { /* modo privado */ }
    var nav = (navigator.languages && navigator.languages[0]) || navigator.language || 'pt';
    return /^pt/i.test(nav) ? 'pt' : 'en';
  }

  var atual = null;
  function aplicar(lang, salvar) {
    if (lang !== 'pt' && lang !== 'en') lang = 'pt';
    atual = lang;
    document.documentElement.lang = lang === 'pt' ? 'pt-BR' : 'en';
    elems.forEach(function (el) {
      var k = el.getAttribute('data-t');
      var html = lang === 'en' && EN[k] != null ? EN[k] : PT[k];
      if (el.innerHTML !== html) el.innerHTML = html;
    });
    nomes.forEach(function (el) {
      var k = el.getAttribute('data-t-nome');
      el.setAttribute('data-nome', lang === 'en' ? EN[k] : el.getAttribute('data-nome-pt'));
    });
    var J = JS[lang];
    document.title = J.titulo;
    var meta = document.querySelector('meta[name="description"]');
    if (meta) meta.setAttribute('content', J.descricao);
    attrs.forEach(function (a) { a.el.setAttribute(a.attr, lang === 'en' && EN[a.chave] != null ? EN[a.chave] : a.pt); });
    document.querySelectorAll('.lingua [data-lang]').forEach(function (b) {
      var on = b.getAttribute('data-lang') === lang;
      b.classList.toggle('ativo', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    if (salvar) { try { localStorage.setItem(CHAVE, lang); } catch (e) { /* ignora */ } }
    document.dispatchEvent(new CustomEvent('idioma', { detail: lang }));
  }

  window.I18N = {
    get idioma() { return atual; },
    t: function (k) { return JS[atual || 'pt'][k]; },
    aplicar: aplicar
  };

  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('.lingua [data-lang]');
    if (b) aplicar(b.getAttribute('data-lang'), true);
  });

  aplicar(inicial(), false);

  // Rede de segurança (só no computador, em localhost): avisa no console e marca
  // em vermelho qualquer texto que ficou sem tradução. No site publicado não roda.
  if (/^(localhost|127\.0\.0\.1)$/.test(location.hostname)) {
    var auditar = function () {
      var faltando = [];
      var w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      while (w.nextNode()) {
        var n = w.currentNode, el = n.parentElement;
        if (!/[A-Za-zÀ-ÿ]/.test(n.nodeValue) || !el) continue;
        if (el.closest('script,style,svg,[data-t],[translate="no"],#digita,#trilho-aviso,#aviso,.trilho a')) continue;
        faltando.push(n.nodeValue.trim());
        el.style.outline = '2px dashed red';
      }
      if (faltando.length) console.warn('[i18n] texto sem tradução:', faltando);
      window.I18N.faltando = faltando;
    };
    document.addEventListener('idioma', auditar);
    auditar();
  }
})();
