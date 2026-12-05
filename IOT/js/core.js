/* IoT Sketchbook — core: chapter registry, nav, theme, quizzes, tabs, copy buttons */
(function () {
  const IOT = (window.IOT = { chapters: [], hero: null });
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  IOT.$ = $; IOT.$$ = $$;
  const store = {
    get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  };
  IOT.store = store;

  IOT.add = (ch) => IOT.chapters.push(ch);

  /* ---------- tiny HTML helpers used by chapter files ---------- */
  IOT.kid = (text, tag = 'Kid version') =>
    `<div class="kid"><svg class="bot wobble" viewBox="0 0 86 96" style="color:var(--ink)" aria-hidden="true"><use href="#bot"/></svg>
     <div class="bubble"><b class="tag">${tag}</b>${text}</div></div>`;

  IOT.quiz = (qs, title = 'Quick check') =>
    `<div class="quiz"><h4>${title}</h4>${qs.map((q) =>
      `<div class="q" data-a="${q.a}"><p>${q.q}</p><div class="opts">${q.o.map((o) => `<button type="button">${o}</button>`).join('')}</div><div class="why">${q.why || ''}</div></div>`
    ).join('')}<p class="score" aria-live="polite"></p></div>`;

  IOT.tabs = (items) => {
    const id = 't' + Math.random().toString(36).slice(2, 8);
    return `<div class="tabset" id="${id}"><div class="tabs" role="tablist">${items.map((t, i) =>
      `<button type="button" role="tab" data-t="${i}" class="${i ? '' : 'on'}" aria-selected="${!i}">${t.t}</button>`).join('')}</div>
      ${items.map((t, i) => `<div class="tabpane ${i ? '' : 'on'}" data-p="${i}" role="tabpanel">${t.h}</div>`).join('')}</div>`;
  };

  IOT.code = (label, src) =>
    `<div class="copy-row"><span>${label}</span><button class="btn small" type="button" data-copy style="min-height:40px">Copy</button></div><pre><code>${src}</code></pre>`;

  IOT.esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  /* ---------- theme ---------- */
  IOT.isDark = () => {
    const t = document.documentElement.getAttribute('data-theme');
    if (t) return t === 'dark';
    return window.matchMedia && matchMedia('(prefers-color-scheme: dark)').matches;
  };
  function toggleTheme() {
    const next = IOT.isDark() ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next);
    store.set('iot-theme', next);
    document.dispatchEvent(new CustomEvent('themechange'));
  }
  if (window.matchMedia) {
    const mq = matchMedia('(prefers-color-scheme: dark)');
    const fire = () => document.dispatchEvent(new CustomEvent('themechange'));
    mq.addEventListener ? mq.addEventListener('change', fire) : mq.addListener(fire);
  }
  new MutationObserver(() => document.dispatchEvent(new CustomEvent('themechange')))
    .observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

  /* ---------- delegated interactions ---------- */
  document.addEventListener('click', (e) => {
    const qb = e.target.closest('.q .opts button');
    if (qb) {
      const q = qb.closest('.q');
      if (q.classList.contains('done')) return;
      const btns = $$('button', q), ans = +q.dataset.a, idx = btns.indexOf(qb);
      q.classList.add('done');
      btns[ans].classList.add('right');
      if (idx !== ans) qb.classList.add('wrong'); else q.dataset.ok = '1';
      const quiz = q.closest('.quiz'), all = $$('.q', quiz), done = all.filter((x) => x.classList.contains('done'));
      if (done.length === all.length) {
        const ok = all.filter((x) => x.dataset.ok).length;
        $('.score', quiz).textContent = ok === all.length ? `Perfect! ${ok}/${all.length} — you nailed it!` : `You got ${ok}/${all.length}. Scroll up and peek again!`;
      }
      return;
    }
    const tb = e.target.closest('.tabs button');
    if (tb) {
      const set = tb.closest('.tabset');
      $$('.tabs button', set).forEach((b) => { b.classList.toggle('on', b === tb); b.setAttribute('aria-selected', b === tb); });
      $$('.tabpane', set).forEach((p) => p.classList.toggle('on', p.dataset.p === tb.dataset.t));
      set.dispatchEvent(new CustomEvent('tab', { detail: +tb.dataset.t, bubbles: true }));
      return;
    }
    const cb = e.target.closest('[data-copy]');
    if (cb) {
      const pre = cb.closest('.copy-row').nextElementSibling;
      const done = () => { cb.textContent = 'Copied!'; setTimeout(() => (cb.textContent = 'Copy'), 1400); };
      try { navigator.clipboard.writeText(pre.innerText).then(done, () => (cb.textContent = 'Select & copy')); } catch (err) { cb.textContent = 'Select & copy'; }
    }
  });

  /* ---------- page assembly ---------- */
  IOT.boot = function () {
    const host = $('#chapters'), toc = $('#toc');
    IOT.chapters.sort((a, b) => a.n - b.n);
    const doneSet = new Set((store.get('iot-done') || '').split(',').filter(Boolean));

    IOT.chapters.forEach((ch, i) => {
      ch.num = i + 1; // display number follows the sorted order, ids stay stable
      const sec = document.createElement('section');
      sec.className = 'chapter';
      sec.id = ch.id;
      sec.style.setProperty('--c', `var(--${ch.color})`);
      let html = ch.html;
      if (!html.includes('data-stage')) html = '<div data-stage></div>' + html;
      sec.innerHTML = `<div class="ch-head"><div class="ch-num">${ch.num}</div><div><h2>${ch.title} <span class="ch-level">${ch.level}</span></h2><div class="sub">${ch.sub}</div></div></div>${html}`;
      host.appendChild(sec);
      const li = document.createElement('li');
      li.innerHTML = `<a href="#${ch.id}" style="--c:var(--${ch.color})"><span class="dot">${ch.num}</span><span>${ch.short || ch.title}</span><span class="tick" aria-label="visited">&#10003;</span></a>`;
      if (doneSet.has(ch.id)) li.firstChild.classList.add('done');
      toc.appendChild(li);
    });

    // cross-links like <a data-ch="c12"></a> become "chapter 14" with the live number
    $$('[data-ch]').forEach((a) => {
      const c = IOT.chapters.find((x) => x.id === a.dataset.ch); if (!c) return;
      if (a.tagName === 'A') a.href = '#' + c.id;
      if (!a.textContent.trim()) a.textContent = 'chapter ' + c.num;
    });
    const nc = $('#nCh'), nm = $('#nModels');
    if (nc) nc.textContent = IOT.chapters.length;
    if (nm) nm.textContent = IOT.chapters.filter((c) => c.scene).length + (IOT.hero ? 1 : 0);

    // hero stage
    if (IOT.hero && window.E3D) E3D.mount($('#heroStage'), IOT.hero.scene, { tag: IOT.hero.tag, color: 'pink' });

    // chapter stages + inits
    IOT.chapters.forEach((ch) => {
      const sec = document.getElementById(ch.id);
      const slot = $('[data-stage]', sec);
      if (ch.scene && window.E3D) E3D.mount(slot, ch.scene, { tag: ch.tag || '3D model', color: ch.color });
      if (ch.init) { try { ch.init(sec); } catch (err) { console.error('init', ch.id, err); } }
    });

    // drawer
    const openNav = (o) => { document.body.classList.toggle('nav-open', o); $('#menuBtn').setAttribute('aria-expanded', o); };
    $('#menuBtn').addEventListener('click', () => openNav(!document.body.classList.contains('nav-open')));
    $('#scrim').addEventListener('click', () => openNav(false));
    toc.addEventListener('click', (e) => { if (e.target.closest('a')) openNav(false); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') openNav(false); });
    $('#themeBtn').addEventListener('click', toggleTheme);

    // scroll spy + progress + visited ticks
    const links = $$('#toc a'), secs = IOT.chapters.map((c) => document.getElementById(c.id));
    let ticking = false;
    function onScroll() {
      ticking = false;
      const h = document.documentElement, max = h.scrollHeight - innerHeight;
      $('#progress').style.width = (max > 0 ? (scrollY / max) * 100 : 0) + '%';
      let cur = -1;
      secs.forEach((s, i) => {
        const r = s.getBoundingClientRect();
        if (r.top < innerHeight * 0.35) cur = i;
        if (r.bottom < innerHeight * 0.5 && !doneSet.has(s.id)) {
          doneSet.add(s.id); links[i].classList.add('done'); store.set('iot-done', [...doneSet].join(','));
        }
      });
      links.forEach((a, i) => a.classList.toggle('on', i === cur));
      if (cur >= 0 && innerWidth > 1060) {
        const a = links[cur], rail = $('#rail'), ar = a.getBoundingClientRect(), rr = rail.getBoundingClientRect();
        if (ar.top < rr.top + 40 || ar.bottom > rr.bottom - 40) rail.scrollTop += ar.top - rr.top - rr.height / 2;
      }
    }
    addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
    onScroll();
    if (location.hash) { const t = document.getElementById(location.hash.slice(1)); if (t) setTimeout(() => t.scrollIntoView(), 60); }
  };
})();
