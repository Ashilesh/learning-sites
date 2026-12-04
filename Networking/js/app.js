/* =========================================================
   App — router, sidebar, chapter pages, quizzes, progress, theme
   ========================================================= */
(function () {
  'use strict';
  const NET = window.NET, H = NET.H, K = NET.K;
  const chapters = NET.chapters;
  chapters.forEach((c, i) => { c.num = i + 1; });
  const byId = Object.fromEntries(chapters.map(c => [c.id, c]));
  const LEVELS = [
    { key: 'Beginner', emoji: '🌱', c: 'mint', blurb: 'What networks are and the stuff they are made of' },
    { key: 'Explorer', emoji: '🚀', c: 'blue', blurb: 'How data really travels: layers, addresses, routes' },
    { key: 'Everyday', emoji: '🏡', c: 'orange', blurb: 'The Internet in your daily life: home Wi-Fi, email, streaming, smart gadgets, sharing' },
    { key: 'Wizard', emoji: '🧙', c: 'purple', blurb: 'Protocols, security, privacy, web apps, games, cloud scale, offices and pro tools' },
    { key: 'Big Picture', emoji: '🔭', c: 'pink', blurb: 'Who runs the Internet, where it’s heading, and the whole planet' }
  ];
  NET.LEVELS = LEVELS;

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const main = $('#main'), side = $('#sidebar');

  // ---------- storage (best effort) ----------
  const store = {
    get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  };
  const prog = store.get('ns-progress', {});
  NET.progress = prog;
  const saveProg = () => { store.set('ns-progress', prog); renderProgress(); };

  // ---------- theme ----------
  const themeBtn = $('#themeBtn');
  const applyTheme = t => {
    document.documentElement.setAttribute('data-theme', t);
    themeBtn.textContent = t === 'dark' ? '☀️' : '🌙';
    themeBtn.setAttribute('aria-label', t === 'dark' ? 'Switch to day mode' : 'Switch to night mode');
    const meta = document.querySelector('meta[name="theme-color"]'); if (meta) meta.content = t === 'dark' ? '#10142a' : '#fff8e7';
    if (K && K.setTheme) K.setTheme(t === 'dark');
  };
  applyTheme(document.documentElement.getAttribute('data-theme') || 'light');
  themeBtn.addEventListener('click', () => {
    const t = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    try { localStorage.setItem('ns-theme', t); } catch (e) {}
    applyTheme(t);
  });

  // ---------- mobile menu ----------
  const menuBtn = $('#menuBtn');
  const setNav = open => { document.body.classList.toggle('nav-open', open); menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false'); };
  menuBtn.addEventListener('click', () => setNav(!document.body.classList.contains('nav-open')));
  $('#scrim').addEventListener('click', () => setNav(false));
  document.addEventListener('keydown', e => { if (e.key === 'Escape') setNav(false); });

  // ---------- sidebar ----------
  function renderSide(activeId) {
    let html = `<a class="side-home" href="#/">🏠 <span>Start here</span></a>`;
    LEVELS.forEach(L => {
      html += `<div class="side-group">${L.emoji} ${L.key}</div>`;
      chapters.filter(c => c.level === L.key).forEach(c => {
        const p = prog[c.id] || {};
        const done = p.quiz != null && p.quiz >= Math.ceil((c.quiz || []).length / 2) ? '✅' : p.visited ? '👀' : '';
        html += `<a class="side-link ${c.id === activeId ? 'active' : ''}" style="--c:${NET.cv(c.color)}" href="#/ch/${c.id}">
          <span class="side-num">${c.num}</span><span>${c.emoji} ${c.short || c.title}</span><span class="done">${done}</span></a>`;
      });
    });
    side.innerHTML = html;
    $$('a', side).forEach(a => a.addEventListener('click', () => setNav(false)));
    const act = $('.side-link.active', side);
    if (act && act.scrollIntoView) act.scrollIntoView({ block: 'nearest' });
  }
  function renderProgress() {
    const n = chapters.filter(c => (prog[c.id] || {}).visited).length;
    $('#tpFill').style.width = (n / chapters.length) * 100 + '%';
    $('#tpText').textContent = `${n}/${chapters.length}`;
  }

  // ---------- shared page bits ----------
  function drawSketches(root, sketches) {
    if (!sketches) return;
    $$('svg[data-sk]', root).forEach(svg => {
      const fn = sketches[svg.dataset.sk];
      if (fn) NET.Sketch.draw(svg, fn);
    });
  }
  function quizHTML(quiz) {
    if (!quiz || !quiz.length) return '';
    return `<section class="block quiz">${H.h2('✅', 'Quick quiz!', 'Tap an answer. No pressure — wrong answers teach too 😄')}
      ${quiz.map((q, i) => `<div class="q" data-i="${i}"><div class="q-text">${i + 1}. ${q.q}</div>
        <div class="q-opts">${q.o.map((o, j) => `<button type="button" class="q-opt" data-j="${j}">${o}</button>`).join('')}</div>
        <div class="q-why">${q.why || ''}</div></div>`).join('')}
      <div class="quiz-score" aria-live="polite"></div></section>`;
  }
  function initQuiz(root, quiz, onDone) {
    if (!quiz) return;
    let right = 0, answered = 0;
    $$('.q', root).forEach(qEl => {
      const q = quiz[+qEl.dataset.i];
      $$('.q-opt', qEl).forEach(b => b.addEventListener('click', () => {
        if (qEl.classList.contains('answered')) return;
        qEl.classList.add('answered'); answered++;
        const j = +b.dataset.j;
        $$('.q-opt', qEl).forEach(x => { x.disabled = true; if (+x.dataset.j === q.a) x.classList.add('right'); });
        if (j === q.a) { right++; b.insertAdjacentText('beforeend', ' 🎉'); } else b.classList.add('wrong');
        if (answered === quiz.length) {
          const pct = right / quiz.length;
          $('.quiz-score', root).textContent = `You got ${right} / ${quiz.length}! ${pct === 1 ? '🏆 Perfect — network wizard!' : pct >= 0.5 ? '🌟 Great job!' : '💪 Have another look at the 3D model and try again later!'}`;
          if (pct >= 0.5) NET.confetti();
          onDone && onDone(right);
        }
      }));
    });
  }
  NET.confetti = (n = 36) => {
    const box = $('#confetti');
    const em = ['🎉', '📦', '✨', '🌟', '🎈', '💡', '📡', '🚀'];
    for (let i = 0; i < n; i++) {
      const s = document.createElement('span');
      s.textContent = em[i % em.length];
      s.style.left = Math.random() * 100 + 'vw';
      s.style.animationDuration = 1.8 + Math.random() * 1.8 + 's';
      s.style.animationDelay = Math.random() * 0.5 + 's';
      box.appendChild(s);
      setTimeout(() => s.remove(), 4500);
    }
  };
  // buttons that scroll to something inside the page
  function wireScrollers(root) {
    $$('[data-scroll]', root).forEach(b => b.addEventListener('click', e => {
      e.preventDefault();
      const t = $(b.dataset.scroll, root); if (t) t.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }));
  }
  function mount3D(root, def, color) {
    const host = $('[data-stage]', root);
    if (host && def) NET.mountStage(host, def, { color: NET.PAL[color] || color });
  }

  // ---------- pages ----------
  function renderChapter(c) {
    const i = c.num - 1, prev = chapters[i - 1], next = chapters[i + 1];
    const L = LEVELS.find(l => l.key === c.level) || LEVELS[0];
    main.innerHTML = `<article class="page" style="--c:${NET.cv(c.color)}">
      <header class="ch-head">
        <div class="ch-badge">${c.emoji}<small>#${c.num}</small></div>
        <div>
          <div class="ch-kicker"><span class="chip">${L.emoji} ${L.key}</span><span>Chapter ${c.num} of ${chapters.length}</span><span>⏱ ~${c.mins || 10} min</span>
            <button type="button" class="chip" data-scroll="#model" style="cursor:pointer">🎬 Jump to 3D</button></div>
          <h1 class="ch-title"><span>${c.title}</span></h1>
          <p class="ch-blurb">${c.blurb}</p>
        </div>
      </header>
      ${H.eli5(c.eli5, c.mood)}
      ${c.body(H)}
      ${quizHTML(c.quiz)}
      <nav class="ch-nav" aria-label="Chapter navigation">
        ${prev ? `<a class="prev" style="--c:${NET.cv(prev.color)}" href="#/ch/${prev.id}"><small>◀ Previous</small><b>${prev.emoji} ${prev.title}</b></a>` : `<a class="prev" href="#/"><small>◀ Back</small><b>🏠 Start page</b></a>`}
        ${next ? `<a class="next" style="--c:${NET.cv(next.color)}" href="#/ch/${next.id}"><small>Next chapter ▶</small><b>${next.emoji} ${next.title}</b></a>` : `<a class="next" href="#/"><small>All done ▶</small><b>🏠 Back to the map</b></a>`}
      </nav>
    </article>`;
    const root = main.firstElementChild;
    drawSketches(root, c.sketches);
    wireScrollers(root);
    initQuiz(root, c.quiz, score => { prog[c.id] = Object.assign(prog[c.id] || {}, { quiz: Math.max(score, (prog[c.id] || {}).quiz || 0) }); saveProg(); renderSide(c.id); });
    try { c.init && c.init(root, NET); } catch (e) { console.warn('init failed', c.id, e); }
    mount3D(root, c.scene, c.color);
    prog[c.id] = Object.assign(prog[c.id] || {}, { visited: true });
    saveProg();
    renderSide(c.id);
    document.title = `${c.title} · Network Sketchbook`;
  }

  function renderHome() {
    const home = NET.home;
    main.innerHTML = `<article class="page">${home.body(H, chapters, LEVELS, prog)}</article>`;
    const root = main.firstElementChild;
    drawSketches(root, home.sketches);
    wireScrollers(root);
    try { home.init && home.init(root, NET); } catch (e) { console.warn(e); }
    mount3D(root, home.scene, 'pink');
    renderSide(null);
    document.title = 'Network Sketchbook';
  }

  // ---------- router ----------
  function route() {
    const h = location.hash || '#/';
    if (!h.startsWith('#/')) return; // in-page anchors
    NET.unmountStage && NET.unmountStage();
    const m = h.match(/^#\/ch\/([\w-]+)/);
    if (m && byId[m[1]]) renderChapter(byId[m[1]]);
    else renderHome();
    window.scrollTo(0, 0);
    main.focus({ preventScroll: true });
  }
  window.addEventListener('hashchange', route);
  renderProgress();
  route();
})();
