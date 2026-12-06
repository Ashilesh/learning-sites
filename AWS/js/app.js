/* Cloud Sketchbook – app shell: routing, pages, stickers, quizzes, theme, 3D stage UI */
(function () {
  'use strict';
  const CH = window.CHAPTERS || [];
  const HOME = window.HOME || {};
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const view = $('#view');
  const COLORS = ['pink', 'orange', 'yellow', 'green', 'blue', 'purple', 'teal', 'red'];
  const cvar = c => COLORS.includes(c) ? 'var(--' + c + ')' : (c === 'grey' ? '#b3b7c4' : c || 'var(--yellow)');
  const LVL = { beg: ['🌱 Beginner', 'lvl'], int: ['🌿 Intermediate', 'lvl int'], adv: ['🌳 Advanced', 'lvl adv'] };
  const canLab = !!(window.Lab && window.Lab.ok && window.Lab.ok() && window.SCENES);

  /* ---------- storage (per-viewer convenience only) ---------- */
  const store = {
    get(k, d) { try { const v = localStorage.getItem('cs-' + k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem('cs-' + k, JSON.stringify(v)); } catch (e) { /* ignore */ } }
  };
  let done = store.get('done', {});
  let checks = store.get('checks', {});

  /* ---------- service index ---------- */
  const SVC = {};
  CH.forEach(ch => (ch.svcs || []).forEach(s => { if (!SVC[s.n]) SVC[s.n] = { s, ch }; }));

  /* ---------- theme ---------- */
  function effectiveDark() { return window.Lab && Lab.isDark ? Lab.isDark() : document.documentElement.getAttribute('data-theme') === 'dark'; }
  $('#themeBtn').addEventListener('click', () => {
    const next = effectiveDark() ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next);
    store.set('theme-x', 1);
    try { localStorage.setItem('cs-theme', next); } catch (e) { /* ignore */ }
    if (window.Lab && Lab.applyTheme) Lab.applyTheme();
  });
  try { window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => { if (window.Lab && Lab.applyTheme) Lab.applyTheme(); }); } catch (e) { /* old browsers */ }
  new MutationObserver(() => { if (window.Lab && Lab.applyTheme) Lab.applyTheme(); }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

  /* ---------- progress ---------- */
  function updateProgress() {
    const n = CH.filter(c => done[c.id]).length;
    $('#progTxt').textContent = n + '/' + CH.length;
    $('#progRing').style.setProperty('--p', Math.round(n / Math.max(1, CH.length) * 100));
    $('#progBtn').setAttribute('aria-label', 'Progress: ' + n + ' of ' + CH.length + ' chapters done');
  }
  $('#progBtn').addEventListener('click', openDrawer);

  /* ---------- drawer ---------- */
  function renderToc(cur) {
    const groups = (HOME.levels || []).map(([k, name]) => {
      const items = CH.filter(c => c.lvl === k).map(c => `<a class="toc-item${c.id === cur ? ' on' : ''}" href="#ch-${c.id}" style="--c:${cvar(c.c)}"><span class="toc-num">${c.num}</span><span>${c.emoji} ${esc(c.title)}</span>${done[c.id] ? '<span class="done" aria-label="done">✔</span>' : ''}</a>`).join('');
      return `<div class="toc-lvl">${name}</div>${items}`;
    }).join('');
    $('#toc').innerHTML = `<a class="toc-item${!cur ? ' on' : ''}" href="#home" style="--c:var(--yellow)"><span class="toc-num">☁️</span><span>Home · AWS City</span></a><a class="toc-item" href="#album" style="--c:var(--pink)"><span class="toc-num">🏷️</span><span>Service sticker album</span></a><a class="toc-item${cur === 'glossary' ? ' on' : ''}" href="#glossary" style="--c:var(--teal)"><span class="toc-num">📖</span><span>Cloud words, A to Z</span></a>` + groups;
  }
  function openDrawer() { renderToc(curId); $('#drawer').hidden = false; $('#scrim').hidden = false; $('#menuBtn').setAttribute('aria-expanded', 'true'); $('#closeDrawer').focus(); }
  function closeDrawer() { $('#drawer').hidden = true; $('#scrim').hidden = true; $('#menuBtn').setAttribute('aria-expanded', 'false'); }
  $('#menuBtn').addEventListener('click', () => ($('#drawer').hidden ? openDrawer() : closeDrawer()));
  $('#closeDrawer').addEventListener('click', closeDrawer);
  $('#scrim').addEventListener('click', closeDrawer);
  $('#toc').addEventListener('click', e => { if (e.target.closest('a')) closeDrawer(); });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') {
      if (!$('#drawer').hidden) closeDrawer();
      const m = $('.modal'); if (m) m.remove();
      const f = $('.stage-wrap.full'); if (f) toggleFull(f, false);
    }
  });

  /* ---------- confetti ---------- */
  function confetti() {
    if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const box = $('#confetti');
    for (let i = 0; i < 46; i++) {
      const p = document.createElement('i');
      p.style.left = Math.random() * 100 + 'vw';
      p.style.background = cvar(COLORS[i % COLORS.length]);
      p.style.setProperty('--dx', (Math.random() * 160 - 80) + 'px');
      p.style.setProperty('--r', (Math.random() * 720 - 360) + 'deg');
      p.style.animationDelay = (Math.random() * 0.4) + 's';
      p.style.borderRadius = i % 3 ? '2px' : '50%';
      box.appendChild(p);
      setTimeout(() => p.remove(), 2300);
    }
  }

  /* ---------- 3D stage ---------- */
  function stageHTML(def) {
    const legend = (def.legend || []).map(([c, t]) => `<span><i style="--c:${cvar(c)}"></i>${esc(t)}</span>`).join('');
    const flows = (def.flows || []).map((f, i) => `<button class="fbtn" type="button" data-flow="${i}" style="--fc:${cvar(COLORS[(i * 3 + 1) % COLORS.length])}">${esc(f.n)}</button>`).join('');
    const ctrls = (def.controls || []).map(c => `<label class="range" for="rng-${c.id}">${esc(c.label)} <input type="range" id="rng-${c.id}" min="${c.min}" max="${c.max}" value="${c.val}" data-ctrl="${c.id}"><b id="rngv-${c.id}">${c.val}</b></label>`).join('');
    return `<div class="lab">
      <div class="stage-wrap">
        <div class="stage" role="region" aria-label="Interactive 3D model">
          <div class="cv"></div><div class="lbls"></div>
          <div class="stage-hint">✋ ${def.hint && /drag/i.test(def.hint) ? esc(def.hint) : 'drag to look around' + (def.hint ? ' · ' + esc(def.hint) : '')}</div>
          <div class="stage-tools">
            <button type="button" data-t="pause" aria-label="Pause or play" title="Pause / play">⏸</button>
            <button type="button" data-t="speed" aria-label="Animation speed" title="Speed">1×</button>
            <button type="button" data-t="zin" aria-label="Zoom in" title="Zoom in">＋</button>
            <button type="button" data-t="zout" aria-label="Zoom out" title="Zoom out">－</button>
            <button type="button" data-t="reset" aria-label="Reset camera" title="Reset camera">🎯</button>
            <button type="button" data-t="labels" aria-pressed="true" aria-label="Show labels" title="Labels">🏷️</button>
            <button type="button" data-t="full" aria-label="Full screen" title="Full screen">⛶</button>
          </div>
          <div class="cap" aria-live="polite"><span class="who">🧑‍🏫</span><div class="bub">Pick a story below and press it ▶</div></div>
        </div>
        <div class="flows">${flows}<div class="lab-ctrl">${ctrls}</div></div>
      </div>
      ${legend ? `<div class="legend">${legend}</div>` : ''}
    </div>`;
  }
  let labIO = null;
  function mountLab(host, sceneId, autoplay) {
    const def = canLab && window.SCENES[sceneId];
    if (!def) {
      host.innerHTML = `<div class="stage sk"><div class="no-webgl">🙈 The 3D lab needs WebGL and the Three.js library, which this browser couldn't load.<br>Everything else on the page still works. Try a recent Chrome, Safari, Edge or Firefox.</div></div>`;
      return;
    }
    host.innerHTML = stageHTML(def);
    const wrap = $('.stage-wrap', host), stage = $('.stage', host), bub = $('.bub', host);
    const ui = {
      say(t) { bub.textContent = t; bub.style.animation = 'none'; void bub.offsetWidth; bub.style.animation = ''; },
      onFlow(i) { $$('.fbtn', host).forEach(b => b.classList.toggle('on', +b.dataset.flow === i)); },
      onDone(i) { const b = $(`.fbtn[data-flow="${i}"]`, host); if (b) b.classList.add('done'); },
      onPause(p) { $('[data-t="pause"]', host).textContent = p ? '▶' : '⏸'; },
      setControl(id, v) { const r = $('#rng-' + id); if (r) { r.value = v; $('#rngv-' + id).textContent = v; } },
      setStageText(st) { if (st) ui.say(st[0] + ': ' + st[1]); }
    };
    Lab.attach(stage, def, ui);
    ui.say(sceneId === 'city' ? '👋 Hi! I\'m your guide. Tap a building to open a chapter, or press "Take the tour".' : 'Press a story button below to start ▶ (it starts by itself in a moment)');
    $$('.fbtn', host).forEach(b => b.addEventListener('click', () => Lab.play(+b.dataset.flow)));
    $$('input[type=range]', host).forEach(r => r.addEventListener('input', () => {
      const c = (def.controls || []).find(x => x.id === r.dataset.ctrl); $('#rngv-' + c.id).textContent = r.value;
      if (c && Lab.ctx) c.on(Lab, Lab.ctx, r.value);
    }));
    $('.stage-tools', host).addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return;
      const t = b.dataset.t;
      if (t === 'pause') { Lab.paused = !Lab.paused; ui.onPause(Lab.paused); }
      if (t === 'speed') { const sp = [1, 2, 0.5]; const i = (sp.indexOf(Lab.speed) + 1) % sp.length; Lab.speed = sp[i]; b.textContent = sp[i] + '×'; }
      if (t === 'zin') Lab.zoom(0.85);
      if (t === 'zout') Lab.zoom(1.18);
      if (t === 'reset') Lab.resetView();
      if (t === 'labels') { Lab.showLabels = !Lab.showLabels; b.setAttribute('aria-pressed', String(Lab.showLabels)); }
      if (t === 'full') toggleFull(wrap);
    });
    if (labIO) labIO.disconnect();
    if (autoplay) {
      let started = false;
      labIO = new IntersectionObserver(es => {
        if (es[0].isIntersecting && !started) { started = true; setTimeout(() => { if (Lab.stage === stage && Lab.cur === undefined) Lab.play(0); }, 900); labIO.disconnect(); }
      }, { threshold: 0.35 });
      labIO.observe(stage);
    }
  }
  function toggleFull(wrap, on) {
    const f = on ?? !wrap.classList.contains('full');
    wrap.classList.toggle('full', f);
    document.body.style.overflow = f ? 'hidden' : '';
    const b = $('[data-t="full"]', wrap); if (b) b.textContent = f ? '✖' : '⛶';
  }

  /* ---------- service sticker cards ---------- */
  function chipFor(name) {
    return SVC[name] ? `<button type="button" class="chip" data-open="${esc(name)}" style="--cc:var(--card);color:var(--ink)">${SVC[name].s.e} ${esc(name)}</button>` : `<span class="chip" style="--cc:var(--card);color:var(--ink)">${esc(name)}</span>`;
  }
  function svcCard(s, ch) {
    return `<article class="svc sk tape" style="--c:${cvar(ch.c)}" data-card="${esc(s.n)}">
      <div class="face front">
        <div class="nm"><span class="ic" aria-hidden="true">${s.e}</span><div><h3>${esc(s.n)}</h3><div class="full">${esc(s.f)}</div></div></div>
        <p class="kid">🧒 ${esc(s.kid)}</p>
        <button type="button" class="flip-hint linkish" data-flip>tap to flip ↻ grown-up version</button>
      </div>
      <div class="face back">
        <span class="lbl2">👩‍💻 What it really is</span><p>${esc(s.pro)}</p>
        <span class="lbl2">🛠️ Use it for</span><ul>${(s.use || []).map(u => `<li>${esc(u)}</li>`).join('')}</ul>
        <span class="lbl2">🌟 Real example</span><p>${esc(s.ex)}</p>
        <span class="lbl2">🤝 Works with</span><div class="chips">${(s.talks || []).map(chipFor).join('')}</div>
        <button type="button" class="flip-hint linkish" data-flip>↻ flip back</button>
      </div>
    </article>`;
  }
  document.addEventListener('click', e => {
    const open = e.target.closest('[data-open]');
    if (open) { e.preventDefault(); openSvc(open.dataset.open); return; }
    const card = e.target.closest('.svc');
    if (card && !e.target.closest('a')) {
      card.classList.remove('anim'); void card.offsetWidth; card.classList.add('anim');
      setTimeout(() => card.classList.toggle('flipped'), 180);
    }
    const jump = e.target.closest('[data-jump]');
    if (jump) { const t = document.getElementById(jump.dataset.jump); if (t) t.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
  });
  function openSvc(name) {
    const hit = SVC[name]; if (!hit) return;
    const { s, ch } = hit;
    const old = $('.modal'); if (old) old.remove();
    const m = document.createElement('div');
    m.className = 'modal'; m.setAttribute('role', 'dialog'); m.setAttribute('aria-modal', 'true'); m.setAttribute('aria-label', s.n);
    m.innerHTML = `<div class="modal-card sk" style="--c:${cvar(ch.c)}">
      <button type="button" class="tbtn icon x" aria-label="Close">✖</button>
      <div class="svc" style="cursor:default;padding:0;box-shadow:none;border:0;background:none"><div class="nm"><span class="ic">${s.e}</span><div><h3>${esc(s.n)}</h3><div class="full">${esc(s.f)} · ${esc(s.cat)}</div></div></div></div>
      <p style="font-size:19px">🧒 ${esc(s.kid)}</p>
      <p>👩‍💻 ${esc(s.pro)}</p>
      <figure class="map"></figure>
      <p class="small">🌟 ${esc(s.ex)}</p>
      <div class="chips">${(s.talks || []).map(chipFor).join('')}</div>
      <div><a class="btn sm" href="#ch-${ch.id}" style="--bc:${cvar(ch.c)}">Open chapter ${ch.num}: ${esc(ch.short)} ➜</a></div>
    </div>`;
    document.body.appendChild(m);
    const map = $('.map', m);
    if (window.Sketch && (s.talks || []).length) map.appendChild(Sketch.map(s.n, s.talks.slice(0, 7), Sketch.K[ch.c] || Sketch.K.yellow));
    m.addEventListener('click', e => { if (e.target === m || e.target.closest('.x') || e.target.closest('a')) m.remove(); });
    $('.x', m).focus();
  }

  /* ---------- blocks ---------- */
  const B = {
    cards: b => `<div class="cards">${b.items.map(i => `<div class="mcard sk" style="--c:${cvar(i.c)}"><span class="e" aria-hidden="true">${i.e}</span><h4>${esc(i.h)}</h4><p>${esc(i.p)}</p></div>`).join('')}</div>`,
    table: b => `<div class="tbl-wrap"><table class="sk-tbl" style="--c:${cvar(b.c)}"><thead><tr>${b.head.map(h => `<th scope="col">${esc(h)}</th>`).join('')}</tr></thead><tbody>${b.rows.map(r => `<tr>${r.map(c => `<td>${esc(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`,
    comic: b => `<div class="comic">${b.panels.map((p, i) => `<div class="panel sk" style="--c:${cvar(COLORS[(i * 2 + 1) % COLORS.length])}"><span class="pn">${i + 1}</span><div class="art" aria-hidden="true">${p.e}</div><p>${esc(p.p)}</p>${p.s ? `<span class="svcs-used">🧩 ${esc(p.s)}</span>` : ''}</div>`).join('')}</div>`,
    flow: b => `<div class="flow" tabindex="0" aria-label="${esc(b.title)} steps">${b.items.map((s, i) => `${i ? '<span class="farrow" aria-hidden="true">➜</span>' : ''}<div class="fstep sk" style="--c:${cvar(s.c)}"><span class="sn">${i + 1}</span><span class="e" aria-hidden="true">${s.e}</span><b>${esc(s.h)}</b><p>${esc(s.p)}</p></div>`).join('')}</div>`,
    ladder: b => `<div class="ladder">${b.items.map((s, i) => `<div class="rung sk" style="--i:${i};--c:${cvar(s.c)}"><span class="lv">${i + 1}</span><div><h4>${esc(s.h)}</h4><p>${esc(s.p)}</p>${s.w ? `<span class="when">👉 ${esc(s.w)}</span>` : ''}</div></div>`).join('')}</div>`,
    meters: b => `<div class="meters sk">${b.items.map(m => `<div class="meter" style="--c:${cvar(m.c)}"><span class="ml">${esc(m.l)}<small>${esc(m.s || '')}</small></span><span class="bar" role="img" aria-label="${esc(m.l)}: ${esc(m.txt)}"><i style="width:${Math.max(2, Math.min(100, m.v))}%"></i><span>${esc(m.txt)}</span></span></div>`).join('')}</div>`,
    callout: b => `<div class="callout sk" style="--c:${cvar(b.c)}"><span class="e" aria-hidden="true">${b.e}</span><div><b>${esc(b.h)}</b><p>${b.p}</p></div></div>`,
    split: b => `<div class="two">${[b.a, b.b].map(x => `<div class="sk" style="padding:16px;border-top:10px solid ${cvar(x.c)}"><h3 style="margin-bottom:8px">${x.e} ${esc(x.h)}</h3><ul style="margin:0;padding-left:22px;display:grid;gap:4px">${x.items.map(i => `<li>${esc(i)}</li>`).join('')}</ul></div>`).join('')}</div>`,
    code: b => `<div class="sk" style="padding:12px;display:grid;gap:8px"><div style="display:flex;justify-content:flex-end"><button type="button" class="btn sm ghost" data-copy>📋 Copy</button></div><pre style="margin:0;overflow-x:auto;font:15px/1.5 ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;background:var(--soft);padding:12px;border-radius:8px"><code>${esc(b.code)}</code></pre></div>`,
    stack: b => {
      const head = `<tr><th scope="col">Layer</th>${b.cols.map(c => `<th scope="col">${esc(c)}</th>`).join('')}</tr>`;
      const rows = b.rows.map((r, ri) => `<tr><td>${esc(r)}</td>${b.cols.map((c, ci) => { const you = ri < b.you[ci]; return `<td style="background:color-mix(in srgb, ${you ? 'var(--pink)' : 'var(--blue)'} 26%, var(--card));text-align:center">${you ? '🙋 you' : '☁️ provider'}</td>`; }).join('')}</tr>`).join('');
      const note = b.note ? `<tr><td>🍕 Pizza version</td>${b.note.map(n => `<td style="text-align:center"><i>${esc(n)}</i></td>`).join('')}</tr>` : '';
      return `<div class="tbl-wrap"><table class="sk-tbl" style="--c:var(--yellow)"><thead>${head}</thead><tbody>${rows}${note}</tbody></table></div>`;
    },
    sketch: b => `<figure class="sketch-box sk" data-sketch="${esc(b.id)}"></figure>`,
    tree: (b, id) => `<div class="tree sk" id="${id}" data-tree></div>`
  };
  const TREES = {};
  function renderTree(el, root, trail) {
    trail = trail || [];
    let node = root; trail.forEach(i => { node = node.o[i][1]; });
    const crumbs = trail.length ? `<div class="trail">🧭 ${trail.map((t, k) => { let n = root; for (let j = 0; j < k; j++) n = n.o[trail[j]][1]; return esc(n.o[t][0]); }).join(' ➜ ')}</div>` : '';
    if (typeof node === 'string') {
      el.innerHTML = `${crumbs}<div class="ans"><b>👉 Our pick</b>${esc(node)}</div><div><button type="button" class="btn sm ghost" data-restart>↺ Start over</button></div>`;
    } else {
      el.innerHTML = `${crumbs}<div class="q">🤔 ${esc(node.q)}</div><div class="opts">${node.o.map((o, i) => `<button type="button" class="btn sm" style="--bc:${cvar(COLORS[(i * 3 + 2) % COLORS.length])}" data-pick="${i}">${esc(o[0])}</button>`).join('')}</div>${trail.length ? '<div><button type="button" class="btn sm ghost" data-restart>↺ Start over</button></div>' : ''}`;
    }
    el.onclick = e => {
      const p = e.target.closest('[data-pick]'); if (p) { renderTree(el, root, trail.concat(+p.dataset.pick)); return; }
      if (e.target.closest('[data-restart]')) renderTree(el, root, []);
    };
  }

  /* ---------- pages ---------- */
  let curId = null;
  function setCrumb(t) { $('#topMid').innerHTML = t ? `<span class="crumb">${t}</span>` : ''; }

  function pathCard(c) {
    return `<a class="pcard sk" href="#ch-${c.id}" style="--c:${cvar(c.c)}"><div class="top-row"><span class="num">${c.num}</span><span class="e" aria-hidden="true">${c.emoji}</span></div><h4>${esc(c.title)}</h4><p>${esc(c.tagline)}</p><span class="small">⏱️ ${c.mins} min · ${(c.svcs || []).length ? (c.svcs.length + ' stickers') : 'decision trees'}</span>${done[c.id] ? '<span class="tick" aria-label="completed">✅</span>' : ''}</a>`;
  }

  function renderHome() {
    curId = null; setCrumb('');
    const nSvc = Object.keys(SVC).length;
    const stickers = Object.values(SVC).slice(0, 40).sort(() => 0.5 - Math.random()).slice(0, 14);
    view.innerHTML = `
      <section class="hero"><div class="wrap">
        <div class="hero-top">
          <div>
            <h1><span class="w1">Learn AWS</span> the <span class="w2">fun way</span> ✏️</h1>
            <p class="lead">A sketchbook that explains Amazon Web Services with drawings, 3D models you can play with, and words a 10-year-old understands, all the way up to real production architectures.</p>
            <div class="cta"><a class="btn" href="#ch-cloud" style="--bc:var(--yellow)">▶ Start Chapter 1</a><a class="btn ghost" href="#album">🏷️ Sticker album (${nSvc} services)</a><a class="btn ghost" href="#glossary">📖 Cloud words A–Z</a></div>
          </div>
          <div class="hero-note sk"><b>How to use this sketchbook</b>🟨 Read the yellow notes<br>🧪 Play the 3D lab in every chapter<br>🏷️ Flip stickers for grown-up details<br>✅ Tick best practices · 🎯 Take the quiz</div>
        </div>
      </div></section>
      <section class="sec" style="padding-top:12px"><div class="wrap"><div class="sec-h"><h2>Welcome to AWS City 🏙️</h2><span class="scribble">every building is a chapter, tap one!</span></div><div id="homeLab"></div></div></section>
      <section class="sec"><div class="wrap"><div class="sec-h"><h2>AWS in three big ideas</h2></div>
        <div class="big-idea">${(HOME.ideas || []).map(i => `<div class="idea sk" style="--c:${cvar(i.c)}"><span class="e" aria-hidden="true">${i.e}</span><h3>${esc(i.h)}</h3><p>${esc(i.p)}</p></div>`).join('')}</div>
      </div></section>
      <section class="sec"><div class="wrap"><div class="two" style="align-items:center">
        <figure class="sketch-box sk" data-sketch="rent"><figcaption>The whole idea of the cloud in one drawing</figcaption></figure>
        <div class="eli5"><div class="note tape" style="--tc:var(--pink)"><h3>So… what IS AWS? 🤔</h3><p>AWS is a giant toy library for computers. Instead of buying your own computers, you borrow Amazon's super-computers over the internet, use them as long as you need, and pay only for the time you play.</p><span class="k">Companies like Netflix and Airbnb build on it. You can too.</span></div></div>
      </div></div></section>
      <section class="sec"><div class="wrap"><div class="sec-h"><h2>What can you build with AWS?</h2><span class="scribble">tap a service name to learn it</span></div>
        <div class="gallery">${(HOME.gallery || []).map(g => `<div class="gcard sk tape" style="--c:${cvar(g.c)}"><span class="e" aria-hidden="true">${g.e}</span><h3>${esc(g.h)}</h3><p>${esc(g.p)}</p><div class="chips">${g.s.map(chipFor).join('')}</div></div>`).join('')}</div>
      </div></section>
      <section class="sec" id="path"><div class="wrap"><div class="sec-h"><h2>Your learning path</h2><span class="scribble">${CH.length} chapters, basic ➜ advanced</span></div>
        <div class="path">${(HOME.levels || []).map(([k, name, desc]) => `<div class="path-lvl"><h3>${name}</h3><p class="small" style="margin:-4px 0 12px">${esc(desc)}</p><div class="path-grid">${CH.filter(c => c.lvl === k).map(pathCard).join('')}</div></div>`).join('')}</div>
      </div></section>
      <section class="sec"><div class="wrap"><div class="sk" style="padding:20px;display:grid;gap:12px">
        <div class="sec-h" style="margin:0"><h2>🏷️ Collect all ${nSvc} stickers</h2></div>
        <p>Every service has a sticker: a kid explanation on the front and the grown-up version on the back, plus a map of the services it works with.</p>
        <div class="chips">${stickers.map(x => chipFor(x.s.n)).join('')}</div>
        <div class="cta"><a class="btn" href="#album" style="--bc:var(--pink)">Open the sticker album ➜</a><a class="btn ghost" href="#glossary">📖 Stuck on a word? Glossary ➜</a></div>
      </div></div></section>`;
    hydrate();
    mountLab($('#homeLab'), 'city', false);
  }

  function renderChapter(ch) {
    curId = ch.id; setCrumb(`${ch.emoji} Ch ${ch.num} · ${esc(ch.short)}`);
    const i = CH.indexOf(ch), prev = CH[i - 1], next = CH[i + 1];
    const lv = LVL[ch.lvl];
    const blocks = ch.blocks || [];
    const jumps = [['sec-eli5', '🧒 Explain'], ['sec-lab', '🧪 3D lab'], ch.svcs && ch.svcs.length ? ['sec-svcs', '🏷️ Services'] : null].concat(blocks.map((b, k) => b.title ? ['sec-b' + k, b.title.replace(/[:!?(].*$/, '').trim().slice(0, 26)] : null)).concat([['sec-best', '✅ Best practices'], ['sec-dec', '⚖️ Decisions'], ['sec-quiz', '🎯 Quiz']]).filter(Boolean);
    const ck = checks[ch.id] || {};
    view.innerHTML = `
      <div class="wrap">
        <header class="ch-head" style="--c:${cvar(ch.c)}">
          <div class="ch-badge" aria-hidden="true"><span class="e">${ch.emoji}</span><span class="n">${ch.num}</span></div>
          <div>
            <div class="meta"><span class="chip ${lv[1]}">${lv[0]}</span><span class="chip" style="--cc:var(--card);color:var(--ink)">⏱️ ${ch.mins} min</span><span class="chip" style="--cc:var(--card);color:var(--ink)">Chapter ${ch.num} of ${CH.length}</span></div>
            <h1>${esc(ch.title)}</h1>
            <p class="tagline">${esc(ch.tagline)}</p>
          </div>
          <div class="learn">${ch.learn.map(l => `<span class="chip">✏️ ${esc(l)}</span>`).join('')}</div>
        </header>
        <nav class="jump" aria-label="Jump to section">${jumps.map(j => `<button type="button" data-jump="${j[0]}">${esc(j[1])}</button>`).join('')}</nav>
      </div>
      <section class="sec" id="sec-eli5"><div class="wrap">
        <div class="eli5">
          <div class="note tape"><h3>Explain like I'm 5 🧒</h3>${ch.eli5.p.map(p => `<p>${p}</p>`).join('')}<span class="k">💡 ${esc(ch.eli5.k)}</span></div>
          <figure class="sketch-box sk" data-sketch="${esc(ch.eli5.sketch)}"><figcaption>${esc(ch.eli5.cap)}</figcaption></figure>
        </div>
      </div></section>
      <section class="sec" id="sec-lab"><div class="wrap">
        <div class="sec-h"><h2>🧪 3D Lab</h2><span class="scribble">press a story, drag to spin</span></div>
        <p class="blk-cap" style="margin:-6px 0 14px">${esc(ch.lab)}</p>
        <div id="chLab"></div>
      </div></section>
      ${ch.svcs && ch.svcs.length ? `<section class="sec" id="sec-svcs"><div class="wrap">
        <div class="sec-h"><h2>🏷️ Service stickers</h2><span class="scribble">tap a sticker to flip it!</span></div>
        <div class="svcs">${ch.svcs.map(s => svcCard(s, ch)).join('')}</div>
      </div></section>` : ''}
      ${blocks.map((b, k) => `<section class="sec" id="sec-b${k}"><div class="wrap"><div class="blk">
        ${b.title ? `<div class="sec-h" style="margin:0"><h2>${esc(b.title)}</h2></div>` : ''}
        ${b.cap ? `<p class="blk-cap">${esc(b.cap)}</p>` : ''}
        ${(B[b.t] || (() => ''))(b, 'tree-' + ch.id + '-' + k)}
      </div></div></section>`).join('')}
      <section class="sec" id="sec-best"><div class="wrap">
        <div class="sec-h"><h2>✅ Best practices checklist</h2><span class="scribble" id="bestCount"></span></div>
        <div class="checks sk">${ch.best.map((t, k) => `<label class="check" for="chk-${ch.id}-${k}"><input type="checkbox" id="chk-${ch.id}-${k}" data-k="${k}" ${ck[k] ? 'checked' : ''}><span class="box" aria-hidden="true"></span><span class="t">${t}</span></label>`).join('')}</div>
      </div></section>
      <section class="sec" id="sec-dec"><div class="wrap">
        <div class="sec-h"><h2>⚖️ Simple vs complex: design decisions</h2><span class="scribble">both can be right!</span></div>
        <div class="dec">${ch.dec.map(d => `<div class="dec-row"><div class="dec-q">🤔 ${esc(d.q)}</div><div class="dec-side s sk"><span class="k">🌱 Keep it simple</span>${esc(d.s)}</div><span class="dec-vs">vs</span><div class="dec-side c sk"><span class="k">🌳 Go bigger</span>${esc(d.c)}</div></div>`).join('')}</div>
      </div></section>
      <section class="sec" id="sec-quiz"><div class="wrap">
        <div class="sec-h"><h2>🎯 Quick quiz</h2><span class="score" id="score"></span></div>
        <div class="quiz">${ch.quiz.map((q, k) => `<div class="qcard sk" data-q="${k}"><p class="qq"><b>Q${k + 1}</b>${esc(q.q)}</p><div class="qopts">${q.o.map((o, j) => `<button type="button" class="qopt" data-o="${j}">${esc(o)}</button>`).join('')}</div><div class="qwhy" hidden></div></div>`).join('')}</div>
      </div></section>
      <section class="sec"><div class="wrap" style="display:grid;gap:18px">
        <div class="done-box sk" style="background:var(--note);color:var(--note-ink)"><span style="font-size:22px">${done[ch.id] ? '🏅 You finished this chapter!' : 'Finished reading?'}</span><button type="button" class="btn" id="doneBtn" style="--bc:var(--green)">${done[ch.id] ? '↺ Mark as not done' : '✅ Mark chapter as done'}</button></div>
        <nav class="ch-nav" aria-label="Chapter navigation">
          ${prev ? `<a class="sk" href="#ch-${prev.id}"><span class="d">⬅ Previous</span><span class="t">${prev.emoji} ${esc(prev.title)}</span></a>` : `<a class="sk" href="#home"><span class="d">⬅ Back to</span><span class="t">☁️ AWS City</span></a>`}
          ${next ? `<a class="sk nx" href="#ch-${next.id}"><span class="d">Next ➜</span><span class="t">${next.emoji} ${esc(next.title)}</span></a>` : `<a class="sk nx" href="#album"><span class="d">Bonus ➜</span><span class="t">🏷️ Sticker album</span></a>`}
        </nav>
      </div></section>`;
    hydrate();
    // trees
    blocks.forEach((b, k) => { if (b.t === 'tree') renderTree(document.getElementById('tree-' + ch.id + '-' + k), b.root, []); });
    // checklist
    const bestCount = () => { const n = Object.values(checks[ch.id] || {}).filter(Boolean).length; $('#bestCount').textContent = n + ' of ' + ch.best.length + ' ticked'; };
    bestCount();
    $$('.check input', view).forEach(inp => inp.addEventListener('change', () => {
      checks[ch.id] = checks[ch.id] || {}; checks[ch.id][inp.dataset.k] = inp.checked; store.set('checks', checks); bestCount();
      if (Object.values(checks[ch.id]).filter(Boolean).length === ch.best.length) confetti();
    }));
    // quiz
    let answered = 0, right = 0;
    $$('.qcard', view).forEach(card => {
      const q = ch.quiz[+card.dataset.q];
      card.addEventListener('click', e => {
        const b = e.target.closest('.qopt'); if (!b || b.disabled) return;
        const j = +b.dataset.o, ok = j === q.a;
        $$('.qopt', card).forEach(x => { x.disabled = true; if (+x.dataset.o === q.a) x.classList.add('right'); });
        if (!ok) b.classList.add('wrong');
        const w = $('.qwhy', card); w.hidden = false; w.classList.toggle('no', !ok); w.textContent = (ok ? '🎉 Yes! ' : '🙃 Not quite. ') + q.why;
        answered++; if (ok) right++;
        $('#score').textContent = right + ' / ' + ch.quiz.length + (answered === ch.quiz.length ? (right === ch.quiz.length ? ' 🏆 perfect!' : ' 👍') : '');
        if (answered === ch.quiz.length) { if (right >= ch.quiz.length - 1) confetti(); if (!done[ch.id]) markDone(ch, true); }
      });
    });
    $('#doneBtn').addEventListener('click', () => markDone(ch, !done[ch.id], true));
    mountLab($('#chLab'), ch.id, true);
  }
  function markDone(ch, v, rerenderBox) {
    if (v) done[ch.id] = true; else delete done[ch.id];
    store.set('done', done); updateProgress();
    const btn = $('#doneBtn');
    if (btn) { btn.textContent = v ? '↺ Mark as not done' : '✅ Mark chapter as done'; btn.previousElementSibling.textContent = v ? '🏅 You finished this chapter!' : 'Finished reading?'; }
    if (v && rerenderBox) confetti();
  }

  function renderAlbum() {
    curId = 'album'; setCrumb('🏷️ Sticker album');
    const cats = ['All'].concat([...new Set(Object.values(SVC).map(x => x.s.cat))].sort());
    view.innerHTML = `<div class="wrap">
      <header class="ch-head" style="--c:var(--pink)"><div class="ch-badge" aria-hidden="true"><span class="e">🏷️</span></div>
        <div><h1>Service sticker album</h1><p class="tagline">${Object.keys(SVC).length} AWS services, explained twice: once for kids, once for grown-ups</p></div></header>
      <div class="album-tools"><label for="albumSearch" class="small">Search</label><input id="albumSearch" type="search" placeholder="Try: queue, database, AI, cheap…" autocomplete="off"></div>
      <div class="cat-row" role="group" aria-label="Filter by category">${cats.map((c, i) => `<button type="button" class="chip${i ? '' : ' on'}" data-cat="${esc(c)}">${esc(c)}</button>`).join('')}</div>
      <p class="small" id="albumCount" style="margin:10px 0 16px"></p>
      <div class="svcs" id="albumGrid"></div>
    </div>`;
    let cat = 'All';
    const draw = () => {
      const q = ($('#albumSearch').value || '').toLowerCase().trim();
      const list = Object.values(SVC).filter(({ s }) => (cat === 'All' || s.cat === cat) && (!q || (s.n + ' ' + s.f + ' ' + s.kid + ' ' + s.pro + ' ' + (s.use || []).join(' ')).toLowerCase().includes(q)));
      $('#albumGrid').innerHTML = list.map(({ s, ch }) => svcCard(s, ch)).join('') || '<p>No stickers match. Try another word, like "storage" or "events".</p>';
      $('#albumCount').textContent = list.length + ' sticker' + (list.length === 1 ? '' : 's') + ' · tap one to flip it, tap a "works with" chip to see its connection map';
    };
    $('.cat-row').addEventListener('click', e => { const b = e.target.closest('[data-cat]'); if (!b) return; cat = b.dataset.cat; $$('.cat-row .chip').forEach(x => x.classList.toggle('on', x === b)); draw(); });
    $('#albumSearch').addEventListener('input', draw);
    draw();
  }

  function renderGlossary() {
    curId = 'glossary'; setCrumb('📖 Cloud words A–Z');
    const G = (window.GLOSSARY || []).slice().sort((a, b) => a[0].localeCompare(b[0], 'en', { sensitivity: 'base' }));
    const letters = [...new Set(G.map(g => g[0][0].toUpperCase()))];
    view.innerHTML = `<div class="wrap">
      <header class="ch-head" style="--c:var(--teal)"><div class="ch-badge" aria-hidden="true"><span class="e">📖</span></div>
        <div><h1>Cloud words, A to Z</h1><p class="tagline">${G.length} words people use when they talk about AWS, in plain language</p></div></header>
      <div class="album-tools"><label for="glossSearch" class="small">Search</label><input id="glossSearch" type="search" placeholder="Try: latency, subnet, token…" autocomplete="off"></div>
      <nav class="cat-row az" aria-label="Jump to a letter">${letters.map(l => `<button type="button" class="chip" data-jump="gl-${l}">${l}</button>`).join('')}</nav>
      <p class="small" id="glossCount" style="margin:10px 0 6px"></p>
      <div id="glossList"></div>
    </div>`;
    const draw = () => {
      const q = ($('#glossSearch').value || '').toLowerCase().trim();
      const list = G.filter(g => !q || (g[0] + ' ' + g[1]).toLowerCase().includes(q));
      let html = '', cur = '';
      list.forEach(([t, d, cid]) => {
        const L = t[0].toUpperCase();
        if (L !== cur) { if (cur) html += '</dl>'; cur = L; html += `<h2 class="gl-letter" id="gl-${L}">${L}</h2><dl class="gloss">`; }
        const ch = CH.find(c => c.id === cid);
        html += `<div class="gterm sk" style="--c:${cvar(ch ? ch.c : 'yellow')}"><dt>${esc(t)}</dt><dd>${esc(d)}${ch ? ` <a class="gl-ch" href="#ch-${ch.id}">${ch.emoji} Chapter ${ch.num}</a>` : ''}</dd></div>`;
      });
      if (cur) html += '</dl>';
      $('#glossList').innerHTML = html || '<p>No words match. Try a shorter search.</p>';
      $('#glossCount').textContent = list.length + ' word' + (list.length === 1 ? '' : 's') + ' · each one links to the chapter that explains it';
      $$('.az [data-jump]').forEach(b => { b.disabled = !document.getElementById(b.dataset.jump); });
    };
    $('#glossSearch').addEventListener('input', draw);
    draw();
  }

  function hydrate() {
    $$('[data-sketch]', view).forEach(f => { if (window.Sketch && Sketch.has(f.dataset.sketch)) f.insertBefore(Sketch.make(f.dataset.sketch, f.textContent.trim()), f.firstChild); });
    $$('[data-copy]', view).forEach(b => b.addEventListener('click', () => {
      const code = b.closest('.sk').querySelector('code').textContent;
      const ok = () => { b.textContent = '✅ Copied'; setTimeout(() => (b.textContent = '📋 Copy'), 1500); };
      try { navigator.clipboard.writeText(code).then(ok, () => selectCode(b)); } catch (e) { selectCode(b); }
    }));
  }
  function selectCode(b) { const r = document.createRange(); r.selectNodeContents(b.closest('.sk').querySelector('code')); const s = getSelection(); s.removeAllRanges(); s.addRange(r); b.textContent = 'Selected: press Ctrl/⌘+C'; }

  /* ---------- router ---------- */
  function route() {
    const h = (location.hash || '').replace(/^#/, '');
    const m = $('.modal'); if (m) m.remove();
    document.body.style.overflow = '';
    if (window.Lab && Lab.detach) Lab.detach();
    if (h.startsWith('ch-')) { const ch = CH.find(c => c.id === h.slice(3)); if (ch) renderChapter(ch); else renderHome(); }
    else if (h === 'album') renderAlbum();
    else if (h === 'glossary') renderGlossary();
    else renderHome();
    window.scrollTo(0, 0);
    try { view.focus({ preventScroll: true }); } catch (e) { /* ignore */ }
    if (!$('#drawer').hidden) renderToc(curId);
  }
  window.addEventListener('hashchange', route);
  updateProgress();
  route();
})();
