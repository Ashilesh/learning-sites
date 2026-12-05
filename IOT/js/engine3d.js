/* IoT Sketchbook — tiny 3D engine on top of three.js
   One shared WebGL renderer hops between chapter stages as you scroll,
   so 21 models never exceed the browser's WebGL context limit. */
(function () {
  const E3D = (window.E3D = {});
  const hasGL = !!window.THREE && (() => {
    try { const c = document.createElement('canvas'); return !!(c.getContext('webgl') || c.getContext('experimental-webgl')); } catch (e) { return false; }
  })();
  E3D.ok = hasGL;
  const C = (E3D.C = {
    pink: 0xff3d7f, orange: 0xff7a1a, yellow: 0xffc928, green: 0x19c37d, teal: 0x0fb5c9, blue: 0x2f6df6, purple: 0x7c4dff,
    red: 0xe5383b, ink: 0x1f2335, white: 0xf7f7f2, gray: 0x9aa0b4, dark: 0x2b2f45, black: 0x24262f, gold: 0xe8b730,
    silver: 0xc9ced6, pcb: 0x1f7a4d, pcbBlue: 0x1d5fae, pcbBlack: 0x22252d, cream: 0xfff3dc, wood: 0xd9a066, sky: 0x9fd8ff, brown: 0x8a5a3b
  });
  const stages = [];
  let renderer = null, canvas = null, active = null, last = performance.now(), gradMap = null, inkMat = null, ro = null;
  const touch = matchMedia && matchMedia('(pointer: coarse)').matches;
  const reduce = matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  function inkHex() { return window.IOT && IOT.isDark() ? 0xf3efe3 : 0x1f2335; }
  function ensureRenderer() {
    if (renderer) return;
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, touch ? 1.5 : 2));
    renderer.setClearColor(0x000000, 0);
    canvas = renderer.domElement;
    canvas.setAttribute('aria-hidden', 'true');
    const d = new Uint8Array([95, 95, 95, 255, 175, 175, 175, 255, 255, 255, 255, 255]);
    gradMap = new THREE.DataTexture(d, 3, 1, THREE.RGBAFormat);
    gradMap.minFilter = gradMap.magFilter = THREE.NearestFilter;
    gradMap.generateMipmaps = false; gradMap.needsUpdate = true;
    inkMat = new THREE.LineBasicMaterial({ color: inkHex() });
    ro = new ResizeObserver(resize);
    document.addEventListener('themechange', () => {
      inkMat.color.setHex(inkHex());
      stages.forEach((s) => s.built && s.built.ctx._theme.forEach((f) => f(IOT.isDark())));
    });
    requestAnimationFrame(loop);
  }

  /* ---------- mounting ---------- */
  E3D.mount = function (slot, builder, opts = {}) {
    const el = document.createElement('div');
    el.className = 'stage3d';
    el.style.setProperty('--c', `var(--${opts.color || 'pink'})`);
    el.innerHTML = `<div class="viewport" tabindex="0" role="application" aria-label="3D model: ${opts.tag || 'model'}. Arrow keys spin it, plus and minus zoom, space plays or pauses."><span class="tag3d">3D &middot; ${opts.tag || 'model'}</span>
      <span class="hint">${touch ? 'swipe sideways to spin &middot; pinch to zoom' : 'drag to spin &middot; ctrl + scroll to zoom &middot; tap a part'}</span>
      <div class="labels"></div><div class="wait">${hasGL ? 'sharpening pencils&hellip; the 3D model wakes up when you scroll here' : '3D needs WebGL and an internet connection (three.js). The rest of the page still works!'}</div></div>
      <div class="timer"></div><div class="stage-tools"></div>
      <div class="stage-bar"><div class="steps"></div><div class="ctrls">
        <button class="icon-btn" data-a="play" aria-label="Pause tour"><svg viewBox="0 0 24 24" fill="currentColor"><path class="pp" d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z"/></svg></button>
        <button class="icon-btn" data-a="out" aria-label="Zoom out"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><circle cx="10.5" cy="10.5" r="6"/><path d="M8 10.5h5M15 15l5 5"/></svg></button>
        <button class="icon-btn" data-a="in" aria-label="Zoom in"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><circle cx="10.5" cy="10.5" r="6"/><path d="M8 10.5h5M10.5 8v5M15 15l5 5"/></svg></button>
        <button class="icon-btn" data-a="full" aria-label="Expand to full screen"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path class="fs" d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg></button>
        <button class="icon-btn" data-a="reset" aria-label="Reset view"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12a8 8 0 1 0 2.4-5.7M4 4v4.5h4.5"/></svg></button>
      </div></div><div class="caption" aria-live="polite"><b></b><p></p></div>`;
    slot.replaceWith(el);
    const st = { el, vp: el.querySelector('.viewport'), labels: el.querySelector('.labels'), stepsEl: el.querySelector('.steps'),
      cap: el.querySelector('.caption'), timer: el.querySelector('.timer'), tools: el.querySelector('.stage-tools'),
      builder, opts, built: null, ratio: 0, playing: true, step: 0, stepT: 0 };
    stages.push(st);
    if (!hasGL) { el.querySelector('.stage-bar').style.display = 'none'; st.cap.style.display = 'none'; return st; }
    io.observe(st.vp);
    bindControls(st);
    return st;
  };

  // the stage that is visible enough and closest to the middle of the screen gets the renderer
  let expanded = null;
  function choose() {
    if (expanded) return;
    let best = null, bestD = Infinity;
    const mid = innerHeight / 2;
    stages.forEach((s) => {
      if (s.ratio <= 0.12) return;
      const r = s.vp.getBoundingClientRect(), d = Math.abs((r.top + r.bottom) / 2 - mid) - s.ratio * 200;
      if (d < bestD) { bestD = d; best = s; }
    });
    if (best && best !== active) activate(best);
  }
  const io = new IntersectionObserver((ents) => {
    ents.forEach((en) => { const st = stages.find((s) => s.vp === en.target); if (st) st.ratio = en.isIntersecting ? en.intersectionRatio : 0; });
    choose();
  }, { threshold: [0, 0.12, 0.25, 0.4, 0.55, 0.7, 0.85, 1] });
  let pend = false;
  addEventListener('scroll', () => { if (!pend) { pend = true; setTimeout(() => { pend = false; choose(); }, 120); } }, { passive: true });

  function activate(st) {
    ensureRenderer();
    if (active) deactivate(active);
    active = st;
    if (!st.built) {
      try { build(st); } catch (err) { console.error(err); st.vp.querySelector('.wait').textContent = 'Oops, this model tripped over a wire.'; active = null; return; }
    }
    const w = st.vp.querySelector('.wait'); if (w) w.remove();
    const p = st.vp.querySelector('.poster'); if (p) p.remove();
    st.vp.insertBefore(canvas, st.labels);
    ro.disconnect(); ro.observe(st.vp); resize();
  }
  function deactivate(st) {
    if (!st.built) return;
    try {
      renderer.render(st.built.scene, st.built.camera);
      const img = new Image(); img.className = 'poster'; img.alt = ''; img.src = canvas.toDataURL('image/png');
      st.vp.insertBefore(img, st.labels);
    } catch (e) {}
  }
  function resize() {
    if (!active || !active.built) return;
    const w = active.vp.clientWidth, h = active.vp.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    active.built.camera.aspect = w / h;
    active.built.camera.updateProjectionMatrix();
    active.w = w; active.h = h;
  }

  /* ---------- controls ---------- */
  function bindControls(st) {
    let down = null, pinch = null, hoverT = 0;
    const pts = new Map();
    const gap = () => { const [a, b] = [...pts.values()]; return Math.hypot(a.x - b.x, a.y - b.y) || 1; };
    st.vp.addEventListener('pointerdown', (e) => {
      pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (pts.size === 2 && st.built) { pinch = { d: gap(), dist: st.built.goal.dist }; down = null; setPlaying(st, false); return; }
      down = { x: e.clientX, y: e.clientY, sx: e.clientX, sy: e.clientY, id: e.pointerId };
    });
    st.vp.addEventListener('pointermove', (e) => {
      if (pts.has(e.pointerId)) pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (pinch && pts.size === 2 && st.built) { const g = st.built.goal; g.dist = pinch.dist * pinch.d / gap(); zoom(st, 1); return; }
      if (!down && st.built && st === active && e.pointerType === 'mouse' && st.built.picks.length) {
        const now = performance.now();
        if (now - hoverT > 90) { hoverT = now; st.vp.style.cursor = hitPick(st, e) ? 'pointer' : ''; }
      }
      if (!down || !st.built || down.id !== e.pointerId) return;
      const v = st.built.goal, dx = e.clientX - down.x, dy = e.clientY - down.y;
      down.x = e.clientX; down.y = e.clientY;
      if (Math.abs(e.clientX - down.sx) + Math.abs(e.clientY - down.sy) > 6) { setPlaying(st, false); try { st.vp.setPointerCapture(e.pointerId); } catch (_) {} }
      v.theta -= dx * 0.009; v.phi = Math.min(1.5, Math.max(0.15, v.phi - dy * 0.007));
      st.built.view.theta = v.theta; st.built.view.phi = v.phi;
    });
    const up = (e) => {
      pts.delete(e.pointerId); if (pts.size < 2) pinch = null;
      if (down && st.built && Math.abs(e.clientX - down.sx) + Math.abs(e.clientY - down.sy) < 6) pick(st, e);
      down = null;
    };
    st.vp.addEventListener('pointerup', up);
    st.vp.addEventListener('pointercancel', (e) => { pts.delete(e.pointerId); pinch = null; down = null; });
    st.vp.addEventListener('keydown', (e) => {
      if (!st.built) return;
      const g = st.built.goal, k = e.key;
      const map = { ArrowLeft: () => (g.theta += 0.22), ArrowRight: () => (g.theta -= 0.22),
        ArrowUp: () => (g.phi = Math.max(0.15, g.phi - 0.12)), ArrowDown: () => (g.phi = Math.min(1.5, g.phi + 0.12)),
        '+': () => zoom(st, 0.85), '=': () => zoom(st, 0.85), '-': () => zoom(st, 1.18), '_': () => zoom(st, 1.18),
        ' ': () => setPlaying(st, !st.playing), '0': () => Object.assign(g, viewFor(st, st.step)),
        Escape: () => expanded === st && setExpanded(st, false), f: () => setExpanded(st, expanded !== st) };
      if (!map[k]) return;
      e.preventDefault(); if (k.startsWith('Arrow')) setPlaying(st, false);
      map[k]();
    });
    st.vp.addEventListener('wheel', (e) => {
      if (!(e.ctrlKey || e.metaKey) || !st.built) return;
      e.preventDefault(); zoom(st, e.deltaY > 0 ? 1.1 : 0.9);
    }, { passive: false });
    st.el.querySelector('.ctrls').addEventListener('click', (e) => {
      const b = e.target.closest('button'); if (!b || !st.built) return;
      const a = b.dataset.a;
      if (a === 'play') setPlaying(st, !st.playing);
      if (a === 'in') zoom(st, 0.8);
      if (a === 'out') zoom(st, 1.25);
      if (a === 'reset') { Object.assign(st.built.goal, viewFor(st, st.step)); }
      if (a === 'full') setExpanded(st, expanded !== st);
    });
  }
  function setExpanded(st, on) {
    if (on && expanded && expanded !== st) setExpanded(expanded, false);
    expanded = on ? st : null;
    st.el.classList.toggle('full', on);
    document.documentElement.classList.toggle('stage-open', on);
    const b = st.el.querySelector('[data-a="full"]');
    b.setAttribute('aria-label', on ? 'Exit full screen' : 'Expand to full screen');
    b.querySelector('.fs').setAttribute('d', on ? 'M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5' : 'M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5');
    if (on) { if (active !== st) activate(st); st.vp.focus({ preventScroll: true }); }
    else { st.el.scrollIntoView({ block: 'center' }); setTimeout(choose, 60); }
    setTimeout(resize, 30);
  }
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && expanded) setExpanded(expanded, false); });
  function zoom(st, f) { const g = st.built.goal; g.dist = Math.min(st.built.base.dist * 2.5, Math.max(st.built.base.dist * 0.35, g.dist * f)); }
  function setPlaying(st, on) {
    st.playing = on;
    const b = st.el.querySelector('[data-a="play"]');
    b.setAttribute('aria-label', on ? 'Pause tour' : 'Play tour');
    b.querySelector('.pp').setAttribute('d', on ? 'M7 5h3.5v14H7zM13.5 5H17v14h-3.5z' : 'M7 4.5v15l12.5-7.5z');
  }
  const ray = new (window.THREE ? THREE.Raycaster : Object)();
  function hitPick(st, e) {
    const b = st.built; if (!b.picks.length) return null;
    const r = st.vp.getBoundingClientRect();
    const m = new THREE.Vector2(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(m, b.camera);
    const hits = ray.intersectObjects(b.picks.map((p) => p.obj), true);
    if (!hits.length) return null;
    let o = hits[0].object;
    while (o) { const p = b.picks.find((q) => q.obj === o); if (p) return { p, o, hit: hits[0] }; o = o.parent; }
    return null;
  }
  function pick(st, e) {
    const h = hitPick(st, e); if (!h) return;
    setPlaying(st, false); h.p.fn(h.o, h.hit);
  }

  /* ---------- steps ---------- */
  function viewFor(st, i) {
    const b = st.built, s = b.res.steps && b.res.steps[i];
    const v = Object.assign({}, b.base, (s && s.view) || {});
    v.target = new THREE.Vector3().fromArray(v.target);
    return v;
  }
  function goStep(st, i) {
    const b = st.built, steps = b.res.steps; if (!steps || !steps.length) return;
    st.step = (i + steps.length) % steps.length; st.stepT = 0;
    const s = steps[st.step];
    st.stepsEl.querySelectorAll('.step').forEach((c, k) => c.classList.toggle('on', k === st.step));
    st.cap.querySelector('b').innerHTML = `${st.step + 1}. ${s.t}`;
    st.cap.querySelector('p').innerHTML = s.d;
    // steps without their own view return to the chapter's overview camera
    if (s.view || b.res.steps.some((x) => x.view)) Object.assign(b.goal, viewFor(st, st.step));
    try { s.on && s.on(b.ctx); } catch (err) { console.error(err); }
  }

  /* ---------- building ---------- */
  function build(st) {
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(38, 1.6, 0.1, 400);
    scene.add(new THREE.HemisphereLight(0xffffff, 0x9aa3c0, 0.95));
    const sun = new THREE.DirectionalLight(0xffffff, 0.75); sun.position.set(6, 12, 8); scene.add(sun);
    const rim = new THREE.DirectionalLight(0xbfd4ff, 0.28); rim.position.set(-7, 5, -9); scene.add(rim);
    const ctx = makeCtx(st, scene, camera);
    const res = st.builder(ctx) || {};
    const base = Object.assign({ target: [0, 0.6, 0], dist: 10, theta: 0.65, phi: 1.05 }, res.view || {});
    const view = Object.assign({}, base, { target: new THREE.Vector3().fromArray(base.target) });
    st.built = { sway: 0, scene, camera, ctx, res, base, view, goal: Object.assign({}, view, { target: view.target.clone() }), picks: ctx._picks };
    if (res.steps && res.steps.length) {
      st.stepsEl.innerHTML = res.steps.map((s, i) => `<button class="step" type="button"><b>${i + 1}</b>${s.chip || s.t}</button>`).join('');
      st.stepsEl.addEventListener('click', (e) => {
        const c = e.target.closest('.step'); if (!c) return;
        setPlaying(st, false); goStep(st, [...st.stepsEl.children].indexOf(c));
      });
      goStep(st, 0);
    } else {
      st.cap.querySelector('b').innerHTML = res.title || '';
      st.cap.querySelector('p').innerHTML = res.caption || '';
      if (!res.caption) st.cap.style.display = 'none';
      st.el.querySelector('[data-a="play"]').style.display = 'none';
    }
    ctx._theme.forEach((f) => f(IOT.isDark()));
  }

  /* ---------- frame loop ---------- */
  const tmp = window.THREE ? new THREE.Vector3() : null;
  function loop(now) {
    requestAnimationFrame(loop);
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    const st = active; if (!st || !st.built || st.ratio <= 0 || document.hidden) return;
    const b = st.built, ctx = b.ctx;
    ctx.t += dt;
    for (let i = ctx._upd.length - 1; i >= 0; i--) { if (ctx._upd[i](dt, ctx.t) === false) ctx._upd.splice(i, 1); }
    // camera ease
    const v = b.view, g = b.goal, k = 1 - Math.pow(0.002, dt);
    v.target.lerp(g.target, k); v.dist += (g.dist - v.dist) * k; v.theta += (g.theta - v.theta) * k; v.phi += (g.phi - v.phi) * k;
    const cam = b.camera, sp = Math.sin(v.phi);
    // a gentle "breathing" sway while the tour plays, so the model never looks frozen
    b.sway += ((st.playing && !reduce ? 1 : 0) - b.sway) * Math.min(1, dt * 1.5);
    const th = v.theta + Math.sin(ctx.t * 0.32) * 0.16 * b.sway;
    // narrow (phone) viewports see less sideways, so step back to keep the model in frame
    const D = v.dist * Math.pow(Math.max(1, 1.5 / cam.aspect), b.res.narrowK || 0.85) * (expanded === st ? 0.9 : 1);
    cam.position.set(v.target.x + D * sp * Math.sin(th), v.target.y + D * Math.cos(v.phi), v.target.z + D * sp * Math.cos(th));
    cam.lookAt(v.target);
    renderer.render(b.scene, cam);
    // labels
    const W = st.w || st.vp.clientWidth, H = st.h || st.vp.clientHeight;
    for (const L of ctx._labels) {
      if (!L.vis) { if (!L.el.classList.contains('hide')) L.el.classList.add('hide'); continue; }
      if (L.target.isObject3D) L.target.getWorldPosition(tmp); else tmp.copy(L.target);
      tmp.add(L.off).project(cam);
      const off = tmp.z > 1 || tmp.x < -1.2 || tmp.x > 1.2 || tmp.y < -1.2 || tmp.y > 1.2;
      L.el.classList.toggle('hide', off);
      if (!off) L.el.style.transform = `translate(${((tmp.x + 1) / 2) * W}px,${((1 - tmp.y) / 2) * H}px) translate(-50%,-100%)`;
    }
    // step timer
    const steps = b.res.steps;
    if (steps && steps.length) {
      if (st.playing) {
        st.stepT += dt;
        const dur = steps[st.step].dur || 5.5;
        st.timer.style.width = Math.min(100, (st.stepT / dur) * 100) + '%';
        if (st.stepT >= dur) goStep(st, st.step + 1);
      } else st.timer.style.width = '0';
    }
  }

  /* ---------- builder toolkit ---------- */
  function makeCtx(st, scene, camera) {
    const ctx = { THREE, scene, camera, C, t: 0, el: st.el, section: st.el.closest('section') || document, _upd: [], _labels: [], _picks: [], _theme: [] };
    const put = (m, o = {}) => {
      if (o.x !== undefined || o.y !== undefined || o.z !== undefined) m.position.set(o.x || 0, o.y || 0, o.z || 0);
      if (o.rx) m.rotation.x = o.rx; if (o.ry) m.rotation.y = o.ry; if (o.rz) m.rotation.z = o.rz;
      if (o.s) m.scale.setScalar(o.s);
      (o.parent || scene).add(m);
      return m;
    };
    ctx.put = put;
    ctx.mat = (color, o = {}) => new THREE.MeshToonMaterial(Object.assign({ color, gradientMap: gradMap }, o));
    ctx.basic = (color, o = {}) => new THREE.MeshBasicMaterial(Object.assign({ color }, o));
    ctx.edges = (m, th = 28) => { const l = new THREE.LineSegments(new THREE.EdgesGeometry(m.geometry, th), inkMat); m.add(l); return m; };
    ctx.mesh = (geo, color, o = {}) => {
      const m = new THREE.Mesh(geo, o.mat || (o.glow ? ctx.basic(color, o.mo) : ctx.mat(color, o.mo)));
      put(m, o); if (o.edges !== false) ctx.edges(m, o.th); return m;
    };
    ctx.box = (w, h, d, color, o = {}) => ctx.mesh(new THREE.BoxGeometry(w, h, d), color, o);
    ctx.cyl = (rt, rb, h, color, o = {}) => ctx.mesh(new THREE.CylinderGeometry(rt, rb, h, o.seg || 28), color, Object.assign({ th: 40 }, o));
    ctx.sphere = (r, color, o = {}) => ctx.mesh(new THREE.SphereGeometry(r, o.seg || 22, o.seg ? o.seg * 0.7 : 16), color, Object.assign({ edges: false }, o));
    ctx.cone = (r, h, color, o = {}) => ctx.mesh(new THREE.ConeGeometry(r, h, o.seg || 24), color, Object.assign({ th: 40 }, o));
    ctx.torus = (r, t, color, o = {}) => ctx.mesh(new THREE.TorusGeometry(r, t, 10, o.seg || 48, o.arc || Math.PI * 2), color, Object.assign({ edges: false }, o));
    ctx.group = (o = {}) => put(new THREE.Group(), o);
    ctx.shadow = (rx, rz, o = {}) => {
      const m = new THREE.Mesh(new THREE.CircleGeometry(1, 40), new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.1, depthWrite: false }));
      m.rotation.x = -Math.PI / 2; m.scale.set(rx, rz, 1); m.position.set(o.x || 0, o.y || 0.005, o.z || 0); (o.parent || scene).add(m); return m;
    };
    ctx.ring = (r, color, o = {}) => {
      const m = new THREE.Mesh(new THREE.RingGeometry(r - (o.w || 0.04), r, 64), new THREE.MeshBasicMaterial({ color, transparent: true, opacity: o.op ?? 0.8, side: THREE.DoubleSide, depthWrite: false }));
      m.rotation.x = -Math.PI / 2; return put(m, o);
    };
    /* label: target is Object3D or [x,y,z] */
    ctx.label = (target, html, o = {}) => {
      const el = document.createElement('div');
      el.className = 'lbl ' + (o.cls || '');
      if (o.color) el.style.setProperty('--lc', o.color);
      el.innerHTML = html; st.labels.appendChild(el);
      const L = { el, target: Array.isArray(target) ? new THREE.Vector3().fromArray(target) : target, off: new THREE.Vector3(0, o.dy ?? 0.35, 0), vis: o.hidden ? false : true };
      L.show = (v) => { L.vis = v; return L; };
      L.set = (h) => { el.innerHTML = h; return L; };
      ctx._labels.push(L); return L;
    };
    ctx.update = (fn) => ctx._upd.push(fn);
    ctx.onPick = (obj, fn) => ctx._picks.push({ obj, fn });
    ctx.onTheme = (fn) => ctx._theme.push(fn);
    ctx.tools = (html) => { st.tools.innerHTML = html; st.tools.style.padding = '10px 12px 0'; st.tools.style.background = 'var(--card)'; st.tools.style.borderTop = '2.5px dashed var(--ink)'; return st.tools; };
    ctx.pause = () => setPlaying(st, false);
    ctx.goStep = (i) => goStep(st, i);
    ctx.look = (v) => {
      const b = st.built; if (!b) return;
      b.base = Object.assign({}, b.base, v);
      const n = Object.assign({}, v); if (v.target) n.target = new THREE.Vector3().fromArray(v.target);
      Object.assign(b.goal, n);
    };
    ctx.ink = () => inkMat;
    /* canvas-textured plane (screens, chip markings, signs) */
    ctx.canvasPlane = (w, h, pw, ph, draw, o = {}) => {
      const cv = document.createElement('canvas'); cv.width = pw; cv.height = ph;
      const g = cv.getContext('2d'); const tex = new THREE.CanvasTexture(cv);
      tex.anisotropy = 4;
      const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex, transparent: !!o.transparent }));
      put(m, o);
      const api = { mesh: m, g, cv, tex, redraw(fn) { (fn || draw)(g, pw, ph); tex.needsUpdate = true; } };
      api.redraw(); return api;
    };
    ctx.text = (str, o = {}) => {
      const pw = o.pw || 256, ph = o.ph || 64;
      return ctx.canvasPlane(o.w || 1, o.h || 0.25, pw, ph, (g, W, H) => {
        g.clearRect(0, 0, W, H);
        if (o.bg) { g.fillStyle = o.bg; g.fillRect(0, 0, W, H); }
        g.fillStyle = o.color || '#ffffff'; g.textAlign = 'center'; g.textBaseline = 'middle';
        g.font = `${o.weight || 700} ${o.size || 34}px ${o.font || 'JetBrains Mono, monospace'}`;
        String(str).split('\n').forEach((line, i, a) => g.fillText(line, W / 2, H / 2 + (i - (a.length - 1) / 2) * (o.size || 34) * 1.15));
      }, Object.assign({ transparent: !o.bg }, o)).mesh;
    };
    /* curves, wires, flows */
    ctx.curve = (pts, closed) => new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3().fromArray(p)), !!closed, 'catmullrom', 0.2);
    ctx.wire = (pts, color, o = {}) => {
      const cv = pts instanceof THREE.Curve ? pts : ctx.curve(pts, o.closed);
      const m = new THREE.Mesh(new THREE.TubeGeometry(cv, o.seg || 80, o.r || 0.04, 8, !!o.closed), ctx.mat(color));
      (o.parent || scene).add(m); m.curve = cv; return m;
    };
    ctx.flow = (curve, o = {}) => {
      const g = new THREE.Group(); (o.parent || scene).add(g);
      const n = o.n || 6, size = o.size || 0.09, items = [];
      const geo = o.shape === 'box' ? new THREE.BoxGeometry(size * 1.6, size * 1.1, size * 1.1) : new THREE.SphereGeometry(size, 12, 10);
      const mat = ctx.basic(o.color ?? C.yellow);
      for (let i = 0; i < n; i++) { const m = new THREE.Mesh(geo, mat); g.add(m); items.push({ m, u: i / n }); }
      const api = { group: g, speed: o.speed ?? 0.25, on: o.on !== false, mat, dir: o.reverse ? -1 : 1 };
      g.visible = api.on;
      api.set = (v) => { api.on = v; g.visible = v; return api; };
      ctx.update((dt) => {
        if (!api.on) return;
        items.forEach((it) => {
          it.u = (it.u + api.dir * api.speed * dt + 1) % 1;
          curve.getPointAt(it.u, it.m.position);
          if (o.shape === 'box') { const tg = curve.getTangentAt(it.u); it.m.lookAt(it.m.position.clone().add(tg)); it.m.rotateY(Math.PI / 2); }
        });
      });
      return api;
    };
    /* one-shot traveller: ctx.send(curve,{color,dur,shape,onArrive,size}) */
    ctx.send = (curve, o = {}) => {
      const size = o.size || 0.13;
      const geo = o.shape === 'ball' ? new THREE.SphereGeometry(size, 14, 10) : new THREE.BoxGeometry(size * 1.7, size * 1.2, size * 1.2);
      const m = new THREE.Mesh(geo, ctx.basic(o.color ?? C.yellow)); (o.parent || scene).add(m);
      if (o.shape !== 'ball') ctx.edges(m);
      let u = 0; const dur = o.dur || 1.4;
      ctx.update((dt) => {
        u += dt / dur;
        if (u >= 1) { m.parent.remove(m); o.onArrive && o.onArrive(); return false; }
        const e = u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2;
        curve.getPointAt(o.reverse ? 1 - e : e, m.position);
        m.rotation.y += dt * 2;
      });
      return m;
    };
    ctx.blink = (mesh, color, on) => {
      if (!mesh.material.emissive) return;
      mesh.material.emissive.setHex(on ? color : 0x000000);
    };
    ctx.ease = (from, to, dur, fn, done) => {
      let u = 0; ctx.update((dt) => { u = Math.min(1, u + dt / dur); const e = 1 - Math.pow(1 - u, 3); fn(from + (to - from) * e); if (u >= 1) { done && done(); return false; } });
    };
    /* ---- electronics parts ---- */
    ctx.pcb = (w, d, color = C.pcb, o = {}) => ctx.box(w, 0.12, d, color, o);
    ctx.chip = (w, d, label, o = {}) => {
      const g = ctx.group(o);
      ctx.box(w, o.h || 0.14, d, o.color || C.black, { parent: g, y: (o.h || 0.14) / 2 });
      if (label) { const t = ctx.text(label, { w: w * 0.9, h: Math.min(d * 0.5, w * 0.25), size: o.size || 30, color: o.ink || '#e7e7e7', pw: 256, ph: 64 }); t.rotation.x = -Math.PI / 2; t.position.y = (o.h || 0.14) + 0.005; g.add(t); }
      return g;
    };
    ctx.header = (n, o = {}) => {
      const pitch = o.pitch || 0.2, g = ctx.group(o), len = n * pitch;
      ctx.box(len, 0.16, 0.2, o.color || C.black, { parent: g, y: 0.08, x: o.vertical ? 0 : 0, edges: true });
      const pin = new THREE.InstancedMesh(new THREE.BoxGeometry(0.05, o.pinH || 0.5, 0.05), ctx.mat(C.gold), n);
      const mm = new THREE.Matrix4();
      for (let i = 0; i < n; i++) { mm.makeTranslation(-len / 2 + pitch / 2 + i * pitch, o.down ? -0.1 : 0.2, 0); pin.setMatrixAt(i, mm); }
      g.add(pin); g.pinX = (i) => -len / 2 + pitch / 2 + i * pitch;
      return g;
    };
    ctx.led = (color, o = {}) => {
      const g = ctx.group(o);
      const bulb = ctx.mesh(new THREE.SphereGeometry(o.r || 0.16, 18, 12, 0, Math.PI * 2, 0, Math.PI / 2), color, { parent: g, y: (o.r || 0.16) * 1.4, edges: false, mo: { emissive: 0x000000 } });
      ctx.cyl(o.r || 0.16, o.r || 0.16, (o.r || 0.16) * 1.4, color, { parent: g, y: (o.r || 0.16) * 0.7, mo: { emissive: 0x000000 } });
      const set = (on, k = 1) => g.children.forEach((c) => c.material && c.material.emissive && c.material.emissive.setHex(on ? color : 0).multiplyScalar(on ? k : 1));
      g.set = set; return g;
    };
    ctx.resistor = (o = {}) => {
      const g = ctx.group(o), L = o.len || 0.9;
      const body = ctx.cyl(0.11, 0.11, L, o.color || 0xe8cfa3, { parent: g, rz: Math.PI / 2 });
      (o.bands || [C.brown, C.black, C.red, C.gold]).forEach((b, i) => ctx.cyl(0.115, 0.115, 0.07, b, { parent: g, rz: Math.PI / 2, x: -L * 0.3 + i * L * 0.18 + (i === 3 ? L * 0.08 : 0), edges: false }));
      ctx.cyl(0.02, 0.02, L * 2.2, C.silver, { parent: g, rz: Math.PI / 2, edges: false });
      return g;
    };
    ctx.usb = (o = {}) => ctx.box(0.5, 0.22, 0.42, C.silver, o);
    ctx.button = (o = {}) => { const g = ctx.group(o); ctx.box(0.32, 0.12, 0.32, C.silver, { parent: g, y: 0.06 }); ctx.cyl(0.08, 0.08, 0.12, C.black, { parent: g, y: 0.16 }); return g; };
    ctx.cloud = (o = {}) => {
      const g = ctx.group(o), col = o.color || C.white;
      [[0, 0, 0, 0.75], [0.7, -0.1, 0, 0.55], [-0.7, -0.12, 0, 0.55], [0.3, 0.35, 0, 0.55], [-0.3, 0.3, 0.1, 0.5]].forEach(([x, y, z, r]) => ctx.sphere(r, col, { parent: g, x, y, z }));
      return g;
    };
    ctx.phone = (o = {}) => {
      const g = ctx.group(o);
      ctx.box(0.8, 1.5, 0.1, C.ink, { parent: g, y: 0.75 });
      const scr = ctx.canvasPlane(0.68, 1.3, 128, 244, o.draw || ((gx, W, H) => { gx.fillStyle = '#e9f6ff'; gx.fillRect(0, 0, W, H); }), { parent: g, y: 0.75, z: 0.052 });
      g.screen = scr; return g;
    };
    ctx.antennaWaves = (o = {}) => {
      const g = ctx.group(o), arcs = [];
      for (let i = 0; i < 3; i++) { const a = ctx.torus(0.18 + i * 0.16, 0.025, o.color || C.teal, { parent: g, arc: Math.PI / 1.6, rz: Math.PI / 2 - Math.PI / 3.2, edges: false, glow: true }); arcs.push(a); }
      ctx.update((dt, t) => arcs.forEach((a, i) => (a.visible = g.userData.off ? false : (Math.floor(t * 3) % 4) >= i)));
      return g;
    };
    return ctx;
  }
})();
