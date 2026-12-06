/* Cloud Sketchbook – 3D Lab engine (Three.js r128, toon-shaded "sketch" look)
   One WebGL renderer is shared by every chapter; each chapter registers a scene in window.SCENES. */
(function () {
  'use strict';
  const T = window.THREE;
  const C = {
    pink: 0xff3d8b, orange: 0xff8a1f, yellow: 0xffd23f, green: 0x17c37b, blue: 0x2f7bff, purple: 0x8b5cf6,
    teal: 0x00b8d9, red: 0xff4d4d, white: 0xfafafa, grey: 0xb3b7c4, dark: 0x4a4f6a, ice: 0xbfeaff, brown: 0xc68a55,
    sand: 0xf6dca6, sky: 0x9ad7ff, lime: 0x9be34a, gold: 0xffc531, navy: 0x34477a, mint: 0x7ff0c5, peach: 0xffb38a, ocean: 0x4aa3ff
  };
  window.SCENES = window.SCENES || {};

  const ease = k => (k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2);
  const back = k => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(k - 1, 3) + c1 * Math.pow(k - 1, 2); };
  const lin = k => k;
  const hex = n => '#' + n.toString(16).padStart(6, '0');
  const tmp = new T.Vector3(), tmp2 = new T.Vector3(), tmp3 = new T.Vector3();

  let GM = null, SPH = null, RING = null, OL = null;
  function shared() {
    if (GM) return;
    GM = new T.DataTexture(new Uint8Array([150, 150, 150, 255, 205, 205, 205, 255, 255, 255, 255, 255]), 3, 1, T.RGBAFormat);
    GM.minFilter = GM.magFilter = T.NearestFilter; GM.generateMipmaps = false; GM.needsUpdate = true;
    SPH = new T.SphereGeometry(1, 16, 12); SPH.userData.keep = true;
    RING = new T.RingGeometry(0.82, 1, 40); RING.userData.keep = true;
    OL = new T.MeshBasicMaterial({ color: 0x24243a, side: T.BackSide }); OL.userData.keep = true;
  }

  const Lab = window.Lab = {
    C, hex, ease, back, nodes: {}, labels: [], tweens: [], ticks: [], temp: [], clickables: [], themed: [],
    time: 0, ftime: 0, capQ: [], capReady: 0, flowing: false, speed: 1, paused: false, run: 0, showLabels: true, visible: true, started: false,
    view: { th: 0.6, ph: 1.0, r: 22, tx: 0, ty: 0, tz: 0 }, goal: { th: 0.6, ph: 1.0, r: 22, tx: 0, ty: 0, tz: 0 },
    lastTouch: -99
  };

  Lab.ok = function () {
    try { const c = document.createElement('canvas'); return !!(window.WebGLRenderingContext && (c.getContext('webgl') || c.getContext('experimental-webgl'))) && !!T; } catch (e) { return false; }
  };

  Lab.isDark = () => getComputedStyle(document.documentElement).getPropertyValue('--is-dark').trim() === '1';

  Lab.ensure = function () {
    if (this.renderer) return;
    shared();
    const r = this.renderer = new T.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    r.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    r.setClearColor(0x000000, 0);
    this.scene = new T.Scene();
    this.camera = new T.PerspectiveCamera(40, 1.6, 0.1, 500);
    this.scene.add(new T.HemisphereLight(0xffffff, 0x9aa0b8, 0.62));
    const d = new T.DirectionalLight(0xffffff, 0.62); d.position.set(6, 12, 8); this.scene.add(d);
    const d2 = new T.DirectionalLight(0xffffff, 0.18); d2.position.set(-8, 4, -6); this.scene.add(d2);
    this.ray = new T.Raycaster(); this.mouse = new T.Vector2();
    this.ro = new ResizeObserver(() => this.resize());
    this.io = new IntersectionObserver(es => { es.forEach(e => { this.visible = e.isIntersecting; }); }, { threshold: 0.01 });
    this.bindInput(r.domElement);
    document.addEventListener('visibilitychange', () => { this.hidden = document.hidden; });
    this.applyTheme();
  };

  Lab.applyTheme = function () {
    if (!OL) return;
    const dark = this.isDark();
    OL.color.set(dark ? 0xece8da : 0x24243a);
    this.themed.forEach(t => t.m.color.set(dark ? t.d : t.l));
    if (this.def && this.buildWorld) { try { this.buildWorld(false); } catch (e) { console.error('world build failed', e); } }
  };
  Lab.tm = function (light, dark, o) { // themed material
    const m = o && o.basic ? new T.MeshBasicMaterial({ color: light, transparent: !!o.opacity, opacity: o.opacity || 1 }) : new T.MeshToonMaterial({ color: light, gradientMap: GM });
    this.themed.push({ m, l: light, d: dark }); m.color.set(this.isDark() ? dark : light); return m;
  };

  /* attach the shared renderer to a chapter stage */
  Lab.attach = function (stage, def, ui) {
    this.ensure();
    this.stage = stage; this.def = def; this.ui = ui || {};
    stage.querySelector('.cv').appendChild(this.renderer.domElement);
    this.lblEl = stage.querySelector('.lbls');
    const c = def.cam || {};
    Object.assign(this.goal, { th: c.th ?? 0.6, ph: c.ph ?? 1.0, r: c.r ?? 22, tx: (c.t || [0, 0, 0])[0], ty: (c.t || [0, 0, 0])[1], tz: (c.t || [0, 0, 0])[2] });
    Object.assign(this.view, this.goal); this.view.r = this.goal.r * 1.5; this.view.th = this.goal.th - 0.6;
    this.home = Object.assign({}, this.goal);
    this.ro.disconnect(); this.ro.observe(stage);
    this.io.disconnect(); this.io.observe(stage);
    this.resize();
    this.speed = 1; this.paused = false; this.cur = undefined; this.flowing = false;
    this.build();
    if (!this.started) { this.started = true; this.prev = performance.now(); requestAnimationFrame(t => this.frame(t)); }
  };
  Lab.detach = function () {
    if (!this.scene) return;
    if (this.dropWorld) this.dropWorld();
    this.clear(); this.def = null; this.stage = null;
    if (this.ro) this.ro.disconnect(); if (this.io) this.io.disconnect();
    if (this.renderer && this.renderer.domElement.parentNode) this.renderer.domElement.parentNode.removeChild(this.renderer.domElement);
  };

  Lab.resize = function () {
    if (!this.stage) return;
    const w = this.stage.clientWidth, h = this.stage.clientHeight;
    if (!w || !h) return;
    this.W = w; this.H = h;
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h; this.camera.updateProjectionMatrix();
  };

  function disposeTree(o) {
    o.traverse(n => {
      if (n.geometry && !n.geometry.userData.keep) n.geometry.dispose();
      const ms = n.material ? (Array.isArray(n.material) ? n.material : [n.material]) : [];
      ms.forEach(m => { if (m.userData && m.userData.keep) return; if (m.map) m.map.dispose(); m.dispose(); });
    });
  }

  Lab.clear = function () {
    this.run++; this.capQ.length = 0; this.capReady = 0;
    this.tweens.length = 0; this.ticks.length = 0; this.clickables.length = 0; this.temp.length = 0; this.nodes = {};
    this.labels.forEach(l => l.el.remove()); this.labels.length = 0;
    this.themed.length = 0;
    if (this.root) { this.scene.remove(this.root); disposeTree(this.root); }
    this.root = new T.Group(); this.scene.add(this.root);
  };

  Lab.build = function () {
    this.clear();
    this.ctx = {}; this.groundWD = null;
    try { this.def.build(this, this.ctx); } catch (e) { console.error('scene build failed', e); }
    if (this.buildWorld) { try { this.buildWorld(false); } catch (e) { console.error('world build failed', e); } }
  };

  /* run one of the scene's flows (scenarios) */
  Lab.play = async function (i) {
    if (!this.def) return;
    const f = this.def.flows[i]; if (!f) return;
    this.cur = i; this.flowing = false;
    if (f.keep && this.ctx) { this.cancel(); } else { this.build(); }
    const id = this.run; this.flowing = true;
    if (this.ui.onFlow) this.ui.onFlow(i);
    this.paused = false; if (this.ui.onPause) this.ui.onPause(false);
    try { await f.run(this, this.ctx); } catch (e) { console.error(e); }
    if (id === this.run) { this.flowing = false; if (this.ui.onDone) this.ui.onDone(i); }
  };
  Lab.cancel = function () {
    this.run++; this.capQ.length = 0; this.capReady = 0;
    this.tweens = this.tweens.filter(t => t.run === -1);
    this.temp.forEach(o => { if (o.parent) o.parent.remove(o); disposeTree(o); });
    this.temp.length = 0;
    this.labels = this.labels.filter(l => { if (l.tmp) { l.el.remove(); return false; } return true; });
  };

  /* ---------- time & animation ---------- */
  Lab.tween = function (dur, fn, o) {
    o = o || {};
    return new Promise(res => {
      this.tweens.push({ t0: o.amb ? this.time : this.ftime, amb: !!o.amb, dur: Math.max(dur, 0.0001), fn, res, run: o.amb ? -1 : this.run, ease: o.ease || ease });
    });
  };
  Lab.wait = function (s) { return this.tween(s, null); };
  Lab.tick = function (fn) { this.ticks.push(fn); };

  Lab.frame = function (now) {
    requestAnimationFrame(t => this.frame(t));
    let dt = Math.min(0.05, (now - this.prev) / 1000); this.prev = now;
    if (!this.def || !this.stage || this.hidden) return;
    if (!this.visible) return;
    const sdt = this.paused ? 0 : dt * this.speed;
    this.time += sdt;
    // captions: hold the story (not the ambient motion) until the last caption has been on screen long enough to read
    if (this.capQ.length && this.time >= this.capReady) this.showCap(this.capQ.shift());
    if (!this.capQ.length) this.ftime += sdt;
    // tweens
    const list = this.tweens.slice();
    for (const tw of list) {
      if (tw.run !== -1 && tw.run !== this.run) { const i = this.tweens.indexOf(tw); if (i >= 0) this.tweens.splice(i, 1); continue; }
      let k = ((tw.amb ? this.time : this.ftime) - tw.t0) / tw.dur; if (k > 1) k = 1;
      if (tw.fn) tw.fn(tw.ease(k), k);
      if (k >= 1) { const i = this.tweens.indexOf(tw); if (i >= 0) this.tweens.splice(i, 1); tw.res(); }
    }
    for (const f of this.ticks) { try { f(sdt, this.time); } catch (e) { /* keep running */ } }
    if (this.wticks) for (const f of this.wticks) { try { f(this.paused ? 0 : dt, this.time); } catch (e) { /* keep running */ } }
    // camera
    const g = this.goal, v = this.view;
    if (this.def.spin && !this.dragging && performance.now() - this.lastTouch > 4000 && !this.paused) g.th += this.def.spin * dt;
    const s = Math.min(1, dt * 5);
    for (const k in g) v[k] += (g[k] - v[k]) * s;
    const asp = this.camera.aspect || 1.6;
    const rr = v.r * Math.max(1, Math.min(1.6, 1.35 / asp));
    const sp = Math.sin(v.ph);
    this.camera.position.set(v.tx + rr * sp * Math.sin(v.th), v.ty + rr * Math.cos(v.ph), v.tz + rr * sp * Math.cos(v.th));
    this.camera.lookAt(v.tx, v.ty, v.tz);
    this.renderer.render(this.scene, this.camera);
    this.updateLabels(dt);
  };

  function visibleChain(o) { while (o) { if (!o.visible) return false; o = o.parent; } return true; }
  const PLACED = [];
  Lab.updateLabels = function (dt) {
    const W = this.W, H = this.H;
    const shown = [];
    for (let i = this.labels.length - 1; i >= 0; i--) {
      const e = this.labels[i];
      if (e.obj) {
        if (!e.obj.parent) { e.el.style.display = 'none'; continue; }
        tmp.set(e.dx, e.dy, e.dz); e.obj.localToWorld(tmp);
      } else tmp.copy(e.v);
      if (e.life) {
        e.age += this.paused ? 0 : dt * this.speed;
        if (e.age > e.life) { e.el.remove(); this.labels.splice(i, 1); continue; }
        tmp.y += e.age * (e.rise || 0.9);
        e.el.style.opacity = String(1 - Math.pow(e.age / e.life, 3));
      }
      let hidden = (e.obj && (!visibleChain(e.obj) || e.obj.scale.x < 0.25)) || (!this.showLabels && !e.life && !e.keep);
      if (!hidden && e.face) { tmp2.copy(tmp).sub(e.face.getWorldPosition(tmp3)); tmp3.copy(this.camera.position).sub(tmp); if (tmp2.dot(tmp3) < 0) hidden = true; }
      tmp.project(this.camera);
      if (hidden || tmp.z > 1) { e.el.style.display = 'none'; continue; }
      e.el.style.display = '';
      const sx = (tmp.x * 0.5 + 0.5) * W, sy = (-tmp.y * 0.5 + 0.5) * H;
      e.el.style.transform = 'translate(' + sx.toFixed(1) + 'px,' + sy.toFixed(1) + 'px) translate(-50%,-100%)';
      if (!e.w || e.el.textContent !== e.txt) { e.txt = e.el.textContent; e.w = e.el.offsetWidth; e.h = e.el.offsetHeight; }
      shown.push({ e, x: sx, y: sy, z: tmp.z });
    }
    // declutter: when labels collide, keep the most important / closest one
    shown.sort((a, b) => (b.e.prio - a.e.prio) || (a.z - b.z));
    PLACED.length = 0;
    for (const s of shown) {
      const e = s.e, x0 = s.x - e.w / 2 + 3, x1 = s.x + e.w / 2 - 3, y0 = s.y - e.h + 2, y1 = s.y - 2;
      let hit = false;
      if (e.prio < 3) for (const p of PLACED) { if (x0 < p[2] && x1 > p[0] && y0 < p[3] && y1 > p[1]) { hit = true; break; } }
      e.el.style.visibility = hit ? 'hidden' : '';
      if (!hit) PLACED.push([x0, y0, x1, y1]);
    }
  };

  /* ---------- input: orbit, pinch, click ---------- */
  Lab.bindInput = function (cv) {
    const pts = new Map(); let downAt = null, moved = 0, pinch0 = 0, r0 = 0;
    cv.addEventListener('pointerdown', e => {
      pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (pts.size === 1) { downAt = { x: e.clientX, y: e.clientY }; moved = 0; }
      if (pts.size === 2) { const [a, b] = [...pts.values()]; pinch0 = Math.hypot(a.x - b.x, a.y - b.y); r0 = this.goal.r; }
      this.dragging = true; this.lastTouch = performance.now();
      try { cv.setPointerCapture(e.pointerId); } catch (_) { }
    });
    cv.addEventListener('pointermove', e => {
      if (!pts.has(e.pointerId)) { if (e.pointerType === 'mouse') this.hover(e); return; }
      const p = pts.get(e.pointerId); const dx = e.clientX - p.x, dy = e.clientY - p.y;
      p.x = e.clientX; p.y = e.clientY; moved += Math.abs(dx) + Math.abs(dy);
      if (pts.size === 2) { const [a, b] = [...pts.values()]; const d = Math.hypot(a.x - b.x, a.y - b.y); if (pinch0) this.goal.r = Math.max(this.def.rMin || 6, Math.min(this.def.rMax || 60, r0 * pinch0 / d)); return; }
      this.goal.th -= dx * 0.008;
      this.goal.ph = Math.max(0.2, Math.min(1.48, this.goal.ph - dy * 0.006));
      this.lastTouch = performance.now();
    });
    const up = e => {
      if (pts.size === 1 && moved < 8 && downAt && e.type === 'pointerup') this.pick(e);
      pts.delete(e.pointerId); if (!pts.size) this.dragging = false; pinch0 = 0;
    };
    cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up); cv.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') { cv.style.cursor = ''; } });
    cv.addEventListener('wheel', e => {
      if (!(e.ctrlKey || e.metaKey) && !(this.stage && this.stage.closest('.full'))) return;
      e.preventDefault();
      this.goal.r = Math.max(this.def.rMin || 6, Math.min(this.def.rMax || 60, this.goal.r * (1 + Math.sign(e.deltaY) * Math.min(0.12, Math.abs(e.deltaY) * 0.002))));
      this.lastTouch = performance.now();
    }, { passive: false });
  };
  Lab.hit = function (e) {
    if (!this.clickables.length) return null;
    const r = this.renderer.domElement.getBoundingClientRect();
    this.mouse.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    this.ray.setFromCamera(this.mouse, this.camera);
    const hits = this.ray.intersectObjects(this.clickables, true);
    for (const h of hits) { let o = h.object; while (o) { if (o.userData.click) return o; o = o.parent; } }
    return null;
  };
  Lab.pick = function (e) { const o = this.hit(e); if (o) o.userData.click(o); };
  Lab.hover = function (e) {
    const now = performance.now(); if (now - (this._hv || 0) < 60) return; this._hv = now;
    const o = this.hit(e); this.renderer.domElement.style.cursor = o ? 'pointer' : '';
    if (o !== this._hovered) {
      if (this._hovered) this._hovered.scale.setScalar(this._hovered.userData.s || 1);
      this._hovered = o; if (o) o.scale.setScalar((o.userData.s || 1) * 1.07);
    }
  };
  Lab.zoom = function (f) { this.goal.r = Math.max(this.def.rMin || 6, Math.min(this.def.rMax || 60, this.goal.r * f)); this.lastTouch = performance.now(); };
  Lab.resetView = function () { Object.assign(this.goal, this.home); };
  Lab.cam = function (o, dur) {
    if (o.th !== undefined) this.goal.th = o.th; if (o.ph !== undefined) this.goal.ph = o.ph; if (o.r !== undefined) this.goal.r = o.r;
    if (o.t) { this.goal.tx = o.t[0]; this.goal.ty = o.t[1]; this.goal.tz = o.t[2]; }
    this.lastTouch = performance.now();
    return this.wait(dur ?? 1);
  };

  /* ---------- primitives (every builder returns a Group whose origin is the base centre) ---------- */
  function mat(color, o) {
    o = o || {};
    const m = new T.MeshToonMaterial({ color, gradientMap: GM, transparent: o.opacity !== undefined, opacity: o.opacity ?? 1, side: o.side || T.FrontSide });
    if (o.emissive) { m.emissive = new T.Color(o.emissive); m.emissiveIntensity = o.ei ?? 0.6; }
    if (o.map) m.map = o.map;
    if (o.opacity !== undefined) m.depthWrite = o.opacity > 0.6;
    return m;
  }
  Lab.mat = mat;
  Lab.shared = function () { shared(); return { GM, OL, SPH }; };
  function solid(geo, color, o) {
    o = o || {};
    const m = new T.Mesh(geo, o.material || mat(color, o));
    if (o.outline !== false && o.opacity === undefined) {
      geo.computeBoundingBox(); const s = new T.Vector3(); geo.boundingBox.getSize(s);
      const t = o.ot ?? 0.055;
      const ol = new T.Mesh(geo, OL);
      ol.scale.set(s.x > 0.001 ? (s.x + 2 * t) / s.x : 1, s.y > 0.001 ? (s.y + 2 * t) / s.y : 1, s.z > 0.001 ? (s.z + 2 * t) / s.z : 1);
      ol.raycast = () => { }; ol.userData.ol = true;
      m.add(ol);
    }
    return m;
  }
  Lab.solid = solid;
  Lab.group = function (p, o) {
    o = o || {};
    const g = new T.Group();
    if (p) g.position.set(p[0] || 0, p[1] || 0, p[2] || 0);
    if (o.rot) g.rotation.y = o.rot;
    if (o.s) g.scale.setScalar(o.s);
    g.userData.s = g.scale.x;
    (o.parent || this.root).add(g);
    return g;
  };
  Lab.put = function (g, mesh, x, y, z) { mesh.position.set(x || 0, y || 0, z || 0); g.add(mesh); return mesh; };
  let SHG = null, SHM = null;
  function addShadow(g) {
    if (!SHG) { SHG = new T.CircleGeometry(1, 20); SHG.rotateX(-Math.PI / 2); SHG.userData.keep = true; SHM = new T.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.16, depthWrite: false }); SHM.userData.keep = true; }
    const b = new T.Box3().setFromObject(g); if (b.isEmpty()) return;
    const sx = (b.max.x - b.min.x) / 2, sz = (b.max.z - b.min.z) / 2, k = g.scale.x || 1;
    const m = new T.Mesh(SHG, SHM); m.raycast = () => { }; m.userData.shadow = true; m.renderOrder = -1;
    m.position.y = 0.015 / k; m.scale.set((sx + 0.12) / k, 1, (sz + 0.12) / k); g.add(m);
  }
  Lab.fin = function (g, h, o) {
    o = o || {};
    g.userData.h = h;
    if (o.shadow !== false && h > 0.3 && g.position.y < 0.15 && g.parent === this.root) addShadow(g);
    if (o.name) this.node(o.name, g, o.dy ?? h * 0.55);
    if (o.label) g.userData.lbl = this.label(o.label, g, { dy: h + (o.ldy ?? 0.3), cls: o.lc || '' });
    if (o.click) this.click(g, o.click);
    if (o.temp) this.temp.push(g);
    if (o.hide) { g.visible = false; }
    if (o.spawn) { g.scale.setScalar(0.001); }
    return g;
  };
  Lab.node = function (name, obj, dy) { this.nodes[name] = { obj, dy: dy || 0 }; return obj; };
  Lab.pos = function (x) {
    if (Array.isArray(x)) return new T.Vector3(x[0], x[1], x[2]);
    if (x && x.isVector3) return x.clone();
    if (typeof x === 'string') { const n = this.nodes[x]; if (!n) { console.warn('no node', x); return new T.Vector3(); } x = n.obj; return n.obj.localToWorld(new T.Vector3(0, n.dy, 0)); }
    if (x && x.isObject3D) { const dy = (x.userData.h || 0) * 0.55; return x.localToWorld(new T.Vector3(0, dy, 0)); }
    return new T.Vector3();
  };
  Lab.obj = function (name) { return this.nodes[name] ? this.nodes[name].obj : null; };
  Lab.click = function (obj, fn) { obj.userData.click = fn; this.clickables.push(obj); };

  Lab.label = function (text, target, o) {
    o = o || {};
    const el = document.createElement('div');
    el.className = 'lbl ' + (o.cls || '');
    el.textContent = text;
    this.lblEl.appendChild(el);
    const cls = ' ' + (o.cls || '') + ' ';
    const prio = o.life ? 3 : (o.tmp || this.flowing) ? 2 : /\s(big|click)\s/.test(cls) ? 1.5 : /\s(sm|zone)\s/.test(cls) ? 0.5 : 1;
    const e = { el, prio, obj: target && target.isObject3D ? target : null, v: target && !target.isObject3D ? this.pos(target) : null, dy: o.dy || 0, dx: o.dx || 0, dz: o.dz || 0, life: o.life || 0, age: 0, rise: o.rise, tmp: !!o.tmp, keep: !!o.keep, face: o.face || null };
    this.labels.push(e);
    return e;
  };
  Lab.unlabel = function (e) { if (!e) return; e.el.remove(); const i = this.labels.indexOf(e); if (i >= 0) this.labels.splice(i, 1); };
  Lab.relabel = function (obj, text) { if (obj && obj.userData.lbl) obj.userData.lbl.el.textContent = text; };
  Lab.float = function (target, text, cls, o) { o = o || {}; return this.label(text, this.pos(target).add(new T.Vector3(0, o.dy ?? 0.6, 0)), { cls: 'fl ' + (cls || ''), life: o.life || 1.6, rise: o.rise || 0.9 }); };

  Lab.ground = function (w, d, o) {
    o = o || {};
    const g = this.group([0, 0, 0]);
    const m = this.tm(o.light ?? 0xfffaf0, o.dark ?? 0x2a3633);
    const base = solid(new T.BoxGeometry(w, 0.4, d), 0, { material: m, ot: 0.06 });
    this.put(g, base, 0, -0.2, 0);
    const n = Math.round(Math.max(w, d) / 1.5);
    const grid = new T.GridHelper(Math.max(w, d), n);
    grid.scale.set(w / Math.max(w, d), 1, d / Math.max(w, d)); grid.position.y = 0.01;
    grid.material.transparent = true; grid.material.opacity = 0.22;
    this.themed.push({ m: grid.material, l: 0x2f7bff, d: 0xffffff }); grid.material.color.set(this.isDark() ? 0xffffff : 0x2f7bff);
    g.add(grid);
    g.userData.ground = true; this.groundWD = [w, d];
    return g;
  };
  Lab.box = function (w, h, d, c, p, o) {
    o = o || {}; const g = this.group(p, o);
    this.put(g, solid(new T.BoxGeometry(w, h, d), c, o), 0, h / 2, 0);
    return this.fin(g, h, o);
  };
  Lab.cyl = function (r, h, c, p, o) {
    o = o || {}; const g = this.group(p, o);
    this.put(g, solid(new T.CylinderGeometry(r, o.r2 ?? r, h, o.seg || 28, 1, !!o.open), c, o), 0, h / 2, 0);
    return this.fin(g, h, o);
  };
  Lab.ball = function (r, c, p, o) {
    o = o || {}; const g = this.group(p, o);
    this.put(g, solid(new T.SphereGeometry(r, 24, 16), c, o), 0, r, 0);
    return this.fin(g, r * 2, o);
  };
  Lab.cone = function (r, h, c, p, o) {
    o = o || {}; const g = this.group(p, o);
    this.put(g, solid(new T.ConeGeometry(r, h, o.seg || 24), c, o), 0, h / 2, 0);
    return this.fin(g, h, o);
  };
  Lab.server = function (p, c, o) {
    o = o || {}; const g = this.group(p, o); const h = o.h || 1.6, w = o.w || 1.1;
    this.put(g, solid(new T.BoxGeometry(w, h, w), c, o), 0, h / 2, 0);
    const leds = [];
    const n = Math.max(2, Math.round(h / 0.45));
    for (let i = 0; i < n; i++) {
      const y = 0.25 + i * (h - 0.35) / n;
      this.put(g, solid(new T.BoxGeometry(w * 0.72, 0.07, 0.04), 0x24243a, { outline: false }), -0.05, y, w / 2 + 0.03);
      const led = new T.Mesh(new T.SphereGeometry(0.06, 8, 6), new T.MeshBasicMaterial({ color: C.green }));
      this.put(g, led, w * 0.36, y, w / 2 + 0.05); leds.push(led);
    }
    this.put(g, solid(new T.BoxGeometry(w + 0.08, 0.08, w + 0.08), 0x3a3f55, { outline: false }), 0, h + 0.04, 0);
    this.put(g, solid(new T.BoxGeometry(w + 0.06, 0.1, w + 0.06), 0x3a3f55, { outline: false }), 0, 0.05, 0);
    for (let i = 0; i < 3; i++) this.put(g, solid(new T.BoxGeometry(0.04, 0.06, w * 0.6), 0x24243a, { outline: false }), w / 2 + 0.02, h * 0.35 + i * 0.16, 0);
    g.userData.leds = leds;
    if (o.blink !== false) this.tick((dt, t) => { leds.forEach((l, i) => { l.visible = Math.sin(t * 6 + i * 1.7 + g.id) > -0.3; }); });
    return this.fin(g, h, o);
  };
  Lab.db = function (p, c, o) {
    o = o || {}; const g = this.group(p, o); const r = o.r || 0.8;
    for (let i = 0; i < 3; i++) this.put(g, solid(new T.CylinderGeometry(r, r, 0.42, 28), c, o), 0, 0.21 + i * 0.5, 0);
    return this.fin(g, 1.45, o);
  };
  Lab.bucket = function (p, c, o) {
    o = o || {}; const g = this.group(p, o); const r = o.r || 1;
    const m = mat(c, { side: T.DoubleSide });
    this.put(g, solid(new T.CylinderGeometry(r, r * 0.72, r * 1.4, 28, 1, true), c, { material: m }), 0, r * 0.7, 0);
    this.put(g, solid(new T.CylinderGeometry(r * 0.72, r * 0.72, 0.06, 28), c), 0, 0.03, 0);
    const rim = new T.Mesh(new T.TorusGeometry(r, 0.07, 8, 32), new T.MeshBasicMaterial({ color: 0x24243a }));
    rim.rotation.x = Math.PI / 2; this.put(g, rim, 0, r * 1.4, 0);
    return this.fin(g, r * 1.4, o);
  };
  const HAIR = [0x3b2a20, 0x6b4226, 0xf2c14e, 0xc8553d, 0x24243a, 0x8b5cf6];
  const EYE = new T.MeshBasicMaterial({ color: 0x24243a }); EYE.userData.keep = true;
  Lab.person = function (p, c, o) {
    o = o || {}; const g = this.group(p, o);
    for (const sx of [-0.11, 0.11]) this.put(g, solid(new T.CylinderGeometry(0.075, 0.085, 0.3, 8), 0x34477a, { outline: false }), sx, 0.15, 0);
    this.put(g, solid(new T.CylinderGeometry(0.2, 0.34, 0.72, 16), c, o), 0, 0.64, 0);
    for (const sx of [-1, 1]) { const arm = solid(new T.CylinderGeometry(0.065, 0.075, 0.5, 8), c, { ot: 0.04 }); arm.rotation.z = sx * 0.35; this.put(g, arm, sx * 0.3, 0.72, 0); }
    this.put(g, solid(new T.SphereGeometry(0.3, 18, 14), C.peach, o), 0, 1.22, 0);
    const hair = solid(new T.SphereGeometry(0.315, 18, 10, 0, Math.PI * 2, 0, Math.PI * 0.42), HAIR[g.id % HAIR.length], { ot: 0.03 });
    hair.rotation.x = -0.25; this.put(g, hair, 0, 1.24, -0.02);
    for (const sx of [-0.1, 0.1]) { const e = new T.Mesh(SPH, EYE); e.scale.setScalar(0.042); e.raycast = () => { }; this.put(g, e, sx, 1.24, 0.27); }
    return this.fin(g, 1.52, o);
  };
  Lab.cloud = function (p, s, c, o) {
    o = o || {}; const g = this.group(p, o); s = s || 1;
    [[0, 0.6, 0, 0.8], [0.8, 0.45, 0.1, 0.6], [-0.8, 0.45, -0.1, 0.62], [0.35, 0.95, -0.1, 0.55], [-0.3, 0.9, 0.2, 0.5]].forEach(b => {
      this.put(g, solid(new T.SphereGeometry(b[3] * s, 20, 14), c ?? 0xffffff, o), b[0] * s, b[1] * s, b[2] * s);
    });
    return this.fin(g, 1.4 * s, o);
  };
  Lab.house = function (p, c, o) {
    o = o || {}; const g = this.group(p, o); const s = o.size || 1.4;
    this.put(g, solid(new T.BoxGeometry(s, s * 0.8, s), c, o), 0, s * 0.4, 0);
    const roof = solid(new T.ConeGeometry(s * 0.85, s * 0.6, 4), o.roof ?? C.red, o); roof.rotation.y = Math.PI / 4;
    this.put(g, roof, 0, s * 0.8 + s * 0.3, 0);
    this.put(g, solid(new T.BoxGeometry(s * 0.25, s * 0.4, 0.05), C.brown, { outline: false }), 0, s * 0.2, s / 2 + 0.02);
    const wm = mat(0xbfe6ff, { emissive: 0xfff2a8, ei: 0.15 });
    for (const sx of [-0.3, 0.3]) this.put(g, new T.Mesh(new T.BoxGeometry(s * 0.2, s * 0.2, 0.04), wm), sx * s, s * 0.5, s / 2 + 0.02);
    this.put(g, solid(new T.BoxGeometry(s * 0.16, s * 0.4, s * 0.16), 0xb5523b, { ot: 0.03 }), s * 0.28, s * 1.05, -s * 0.18);
    return this.fin(g, s * 1.4, o);
  };
  Lab.bldg = function (p, w, h, d, c, o) {
    o = o || {}; const g = this.group(p, o);
    this.put(g, solid(new T.BoxGeometry(w, h, d), c, o), 0, h / 2, 0);
    const rows = Math.max(1, Math.floor((h - 0.4) / 0.6));
    const wm = mat(0xfff6c8, { emissive: 0xfff2a8, ei: 0.25 });
    for (let i = 0; i < rows; i++) {
      this.put(g, new T.Mesh(new T.BoxGeometry(w * 0.78, 0.18, 0.04), wm), 0, 0.45 + i * 0.6, d / 2 + 0.03);
      for (const sx of [-1, 1]) this.put(g, new T.Mesh(new T.BoxGeometry(0.04, 0.18, d * 0.7), wm), sx * (w / 2 + 0.03), 0.45 + i * 0.6, 0);
    }
    this.put(g, solid(new T.BoxGeometry(w * 0.38, 0.28, d * 0.38), 0xc9ccd6, { ot: 0.03 }), w * 0.15, h + 0.14, -d * 0.12);
    if (h > 2.6) this.put(g, solid(new T.CylinderGeometry(0.03, 0.03, 0.8, 5), 0x5b6075, { outline: false }), -w * 0.25, h + 0.4, d * 0.15);
    return this.fin(g, h, o);
  };
  Lab.zone = function (w, h, d, c, p, o) {
    o = o || {}; const g = this.group(p, o);
    const geo = new T.BoxGeometry(w, h, d);
    const fill = new T.Mesh(geo, new T.MeshBasicMaterial({ color: c, transparent: true, opacity: o.opacity ?? 0.08, depthWrite: false }));
    fill.raycast = () => { };
    this.put(g, fill, 0, h / 2, 0);
    const edges = new T.LineSegments(new T.EdgesGeometry(geo), new T.LineDashedMaterial({ color: c, dashSize: 0.35, gapSize: 0.2 }));
    edges.computeLineDistances(); edges.position.y = h / 2; g.add(edges);
    if (o.label) { g.userData.lbl = this.label(o.label, g, { dy: h, cls: 'zone ' + (o.lc || '') }); }
    g.userData.h = h; g.userData.fill = fill; g.userData.edges = edges;
    if (o.name) this.node(o.name, g, o.dy ?? h / 2);
    if (o.hide) g.visible = false;
    return g;
  };
  Lab.plate = function (w, d, c, p, o) {
    o = o || {}; const g = this.group(p, o);
    const h = o.h || 0.12;
    this.put(g, solid(new T.BoxGeometry(w, h, d), c, Object.assign({ ot: 0.04 }, o)), 0, h / 2, 0);
    if (o.label) g.userData.lbl = this.label(o.label, g, { dy: 0.15, dx: o.lx ?? 0, dz: o.lz ?? d / 2 - 0.1, cls: 'sm ' + (o.lc || '') });
    return this.fin(g, h, Object.assign({}, o, { label: null }));
  };
  function glyphTex(glyph, bg, fg) {
    const c = document.createElement('canvas'); c.width = c.height = 128;
    const x = c.getContext('2d');
    x.fillStyle = bg; x.fillRect(0, 0, 128, 128);
    x.fillStyle = fg || '#24243a'; x.textAlign = 'center'; x.textBaseline = 'middle';
    x.font = (glyph.length > 2 ? '700 46px' : '700 86px') + ' "Patrick Hand", "Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif';
    x.fillText(glyph, 64, 70);
    const t = new T.CanvasTexture(c); return t;
  }
  Lab.gbox = function (s, c, glyph, p, o) {
    o = o || {}; const g = this.group(p, o);
    const tex = glyphTex(glyph, hex(c), o.fg);
    const m = new T.MeshToonMaterial({ color: 0xffffff, gradientMap: GM, map: tex });
    this.put(g, solid(new T.BoxGeometry(s, s, s), c, { material: m }), 0, s / 2, 0);
    return this.fin(g, s, o);
  };
  Lab.link = function (a, b, c, o) {
    o = o || {};
    const pa = this.pos(a), pb = this.pos(b);
    if (o.y !== undefined) { pa.y = o.y; pb.y = o.y; }
    const mid = pa.clone().lerp(pb, 0.5); mid.y += o.arc ?? 0;
    const curve = new T.QuadraticBezierCurve3(pa, mid, pb);
    const m = o.dashed ? new T.MeshBasicMaterial({ color: c, transparent: true, opacity: 0.55 }) : mat(c);
    const mesh = new T.Mesh(new T.TubeGeometry(curve, 24, o.r || 0.05, 6, false), m);
    mesh.raycast = () => { };
    (o.parent || this.root).add(mesh);
    if (o.temp) this.temp.push(mesh);
    return mesh;
  };
  Lab.gear = function (p, r, c, o) {
    o = o || {}; const g = this.group(p, o);
    const inner = new T.Group(); g.add(inner); inner.position.y = r + 0.1; inner.rotation.x = Math.PI / 2;
    this.put(inner, solid(new T.CylinderGeometry(r, r, 0.3, 20), c), 0, 0, 0);
    for (let i = 0; i < 8; i++) { const tth = solid(new T.BoxGeometry(0.28, 0.3, 0.28), c); const a = i / 8 * Math.PI * 2; tth.position.set(Math.cos(a) * (r + 0.1), 0, Math.sin(a) * (r + 0.1)); tth.rotation.y = -a; inner.add(tth); }
    g.userData.spin = o.speed ?? 1;
    this.tick(dt => { inner.rotation.y += dt * g.userData.spin; });
    return this.fin(g, r * 2 + 0.2, o);
  };
  Lab.dome = function (p, r, c, o) {
    o = o || {}; const g = this.group(p, o);
    const m = new T.MeshBasicMaterial({ color: c, transparent: true, opacity: o.opacity ?? 0.14, side: T.DoubleSide, depthWrite: false });
    m.userData.tintable = true;
    const d = new T.Mesh(new T.SphereGeometry(r, 40, 20, 0, Math.PI * 2, 0, Math.PI / 2), m); d.raycast = () => { };
    g.add(d);
    const wire = new T.Mesh(new T.SphereGeometry(r, 20, 8, 0, Math.PI * 2, 0, Math.PI / 2), new T.MeshBasicMaterial({ color: c, wireframe: true, transparent: true, opacity: 0.35 }));
    wire.raycast = () => { }; g.add(wire);
    g.userData.dome = m;
    return this.fin(g, r, o);
  };
  Lab.pillar = function (p, h, c, o) {
    o = o || {}; const g = this.group(p, o);
    this.put(g, solid(new T.BoxGeometry(1.3, 0.25, 1.3), c), 0, 0.125, 0);
    this.put(g, solid(new T.CylinderGeometry(0.42, 0.5, h - 0.5, 12), c), 0, 0.25 + (h - 0.5) / 2, 0);
    this.put(g, solid(new T.BoxGeometry(1.3, 0.25, 1.3), c), 0, h - 0.125, 0);
    return this.fin(g, h, o);
  };
  Lab.screen = function (p, w, h, c, o) {
    o = o || {}; const g = this.group(p, o);
    this.put(g, solid(new T.BoxGeometry(0.25, 1, 0.25), C.dark), 0, 0.5, 0);
    this.put(g, solid(new T.BoxGeometry(w, h, 0.2), C.dark), 0, 1 + h / 2, 0);
    const scr = new T.Mesh(new T.PlaneGeometry(w * 0.9, h * 0.84), mat(c, { emissive: c, ei: 0.35 }));
    this.put(g, scr, 0, 1 + h / 2, 0.11);
    g.userData.scr = scr;
    return this.fin(g, 1 + h, o);
  };
  Lab.phone = function (p, c, o) {
    o = o || {}; const g = this.group(p, o);
    this.put(g, solid(new T.BoxGeometry(0.7, 1.3, 0.14), C.dark), 0, 0.65, 0);
    this.put(g, new T.Mesh(new T.PlaneGeometry(0.58, 1.08), mat(c, { emissive: c, ei: 0.4 })), 0, 0.67, 0.075);
    return this.fin(g, 1.3, o);
  };
  Lab.laptop = function (p, c, o) {
    o = o || {}; const g = this.group(p, o);
    this.put(g, solid(new T.BoxGeometry(1.2, 0.08, 0.8), C.grey), 0, 0.04, 0);
    const lid = solid(new T.BoxGeometry(1.2, 0.8, 0.06), C.grey); lid.rotation.x = -0.25; this.put(g, lid, 0, 0.45, -0.42);
    const s = new T.Mesh(new T.PlaneGeometry(1.05, 0.66), mat(c, { emissive: c, ei: 0.4 })); s.rotation.x = -0.25; this.put(g, s, 0, 0.45, -0.385);
    return this.fin(g, 0.9, o);
  };
  Lab.coin = function (p, o) {
    o = o || {}; const g = this.group(p, o);
    this.put(g, solid(new T.CylinderGeometry(0.32, 0.32, 0.1, 20), C.gold, { ot: 0.03 }), 0, 0.05, 0);
    return this.fin(g, 0.1, o);
  };
  Lab.lock = function (p, c, o) {
    o = o || {}; const g = this.group(p, o); const s = o.size || 1;
    this.put(g, solid(new T.BoxGeometry(0.8 * s, 0.6 * s, 0.35 * s), c ?? C.gold), 0, 0.3 * s, 0);
    const sh = solid(new T.TorusGeometry(0.26 * s, 0.07 * s, 8, 20, Math.PI), C.grey); this.put(g, sh, 0, 0.6 * s, 0);
    return this.fin(g, 0.95 * s, o);
  };
  Lab.queue = function (p, c, o) {
    o = o || {}; const g = this.group(p, o); const len = o.len || 4;
    const tube = new T.Mesh(new T.BoxGeometry(len, 0.9, 0.9), new T.MeshBasicMaterial({ color: c, transparent: true, opacity: 0.18, depthWrite: false }));
    tube.raycast = () => { }; this.put(g, tube, 0, 0.45, 0);
    const e = new T.LineSegments(new T.EdgesGeometry(tube.geometry), new T.LineBasicMaterial({ color: c })); e.position.y = 0.45; g.add(e);
    g.userData.items = []; g.userData.len = len; g.userData.c = c; g.userData.cap = Math.floor(len / 0.62);
    return this.fin(g, 0.9, o);
  };
  Lab.qpush = function (q, color) {
    const items = q.userData.items;
    const m = solid(new T.BoxGeometry(0.45, 0.45, 0.45), color ?? q.userData.c, { ot: 0.04 });
    const idx = items.length; const L = q.userData.len;
    const x = L / 2 - 0.4 - idx * 0.55;
    m.position.set(x < -L / 2 + 0.3 ? -L / 2 + 0.3 : x, 0.45 + (x < -L / 2 + 0.3 ? (idx - q.userData.cap + 1) * 0.12 : 0), 0);
    q.add(m); items.push(m);
    m.scale.setScalar(0.01); this.tween(0.25, k => m.scale.setScalar(Math.max(0.01, k)), { ease: back });
    return m;
  };
  Lab.qpop = function (q) {
    const items = q.userData.items; const m = items.shift(); if (!m) return null;
    q.remove(m); m.geometry.dispose();
    items.forEach((it, i) => { const L = q.userData.len; const x = Math.max(-L / 2 + 0.3, L / 2 - 0.4 - i * 0.55); const x0 = it.position.x; this.tween(0.25, k => { it.position.x = x0 + (x - x0) * k; }); it.position.y = 0.45; });
    return m;
  };

  /* ---------- effects ---------- */
  Lab.send = function (a, b, o) {
    o = o || {};
    const pa = this.pos(a), pb = this.pos(b);
    const color = o.c ?? C.blue, sz = o.size || 0.22;
    const g = new T.Group();
    const head = new T.Mesh(SPH, new T.MeshBasicMaterial({ color })); head.scale.setScalar(sz); g.add(head);
    const ring = new T.Mesh(SPH, new T.MeshBasicMaterial({ color: 0x24243a, side: T.BackSide })); ring.scale.setScalar(1.25); head.add(ring);
    const trail = [0.7, 0.5, 0.32].map(s => { const m = new T.Mesh(SPH, new T.MeshBasicMaterial({ color, transparent: true, opacity: 0.55 })); m.scale.setScalar(sz * s); g.add(m); return m; });
    this.root.add(g); this.temp.push(g);
    const d = pa.distanceTo(pb);
    const mid = pa.clone().lerp(pb, 0.5); mid.y += o.arc ?? Math.min(2.6, d * 0.2);
    const curve = new T.QuadraticBezierCurve3(pa, mid, pb);
    const dur = (o.dur ?? Math.max(0.55, Math.min(1.5, d * 0.12)));
    let lab = null;
    if (o.label) { lab = this.label(o.label, head, { cls: 'pk', dy: 1.6, tmp: true }); }
    head.position.copy(pa);
    return this.tween(dur, k => {
      head.position.copy(curve.getPoint(k));
      trail.forEach((m, i) => m.position.copy(curve.getPoint(Math.max(0, k - (i + 1) * 0.05))));
    }).then(() => {
      if (lab) this.unlabel(lab);
      this.root.remove(g); const i = this.temp.indexOf(g); if (i >= 0) this.temp.splice(i, 1);
      g.traverse(n => { if (n.material && !n.material.userData.keep) n.material.dispose(); });
      if (o.hit !== false) this.pulse(pb, color, 0.45);
    });
  };
  Lab.path = async function (names, o) {
    o = o || {};
    for (let i = 0; i < names.length - 1; i++) {
      if (o.labels && o.labels[i]) o.label = o.labels[i];
      await this.send(names[i], names[i + 1], Object.assign({}, o, { hit: o.hitAll || i === names.length - 2 }));
      if (o.onHop) o.onHop(i + 1, names[i + 1]);
    }
  };
  Lab.pulse = function (target, color, dur) {
    const p = this.pos(target);
    const m = new T.Mesh(RING, new T.MeshBasicMaterial({ color: color ?? C.yellow, transparent: true, opacity: 0.9, side: T.DoubleSide, depthWrite: false }));
    m.rotation.x = -Math.PI / 2; m.position.copy(p); this.root.add(m); this.temp.push(m);
    return this.tween(dur || 0.6, k => { m.scale.setScalar(0.3 + k * 1.5); m.material.opacity = 0.9 * (1 - k); }, { ease: lin }).then(() => { this.root.remove(m); m.material.dispose(); });
  };
  Lab.spawn = function (obj, dur) {
    if (!obj) return Promise.resolve();
    obj.visible = true; const s = obj.userData.s || 1; obj.scale.setScalar(0.001);
    return this.tween(dur || 0.5, k => obj.scale.setScalar(Math.max(0.001, s * k)), { ease: back });
  };
  Lab.vanish = function (obj, dur, remove) {
    if (!obj) return Promise.resolve();
    const s0 = obj.scale.x;
    return this.tween(dur || 0.4, k => obj.scale.setScalar(Math.max(0.001, s0 * (1 - k)))).then(() => { obj.visible = false; obj.scale.setScalar(obj.userData.s || 1); if (remove && obj.parent) { obj.parent.remove(obj); } });
  };
  Lab.pop = function (obj, amt) {
    if (!obj) return Promise.resolve();
    const s = obj.userData.s || 1; const a = amt || 0.25;
    return this.tween(0.35, (k, raw) => obj.scale.setScalar(s * (1 + Math.sin(raw * Math.PI) * a)), { ease: lin });
  };
  Lab.move = function (obj, to, dur, o) {
    const from = obj.position.clone(), t = this.pos(to);
    o = o || {};
    return this.tween(dur || 1, k => { obj.position.lerpVectors(from, t, k); if (o.hop) obj.position.y += Math.sin(k * Math.PI) * o.hop; });
  };
  Lab.shake = function (obj, dur) {
    const x0 = obj.position.x, z0 = obj.position.z;
    return this.tween(dur || 0.6, (k, raw) => { const a = (1 - raw) * 0.12; obj.position.x = x0 + Math.sin(raw * 60) * a; obj.position.z = z0 + Math.cos(raw * 53) * a; }, { ease: lin }).then(() => { obj.position.x = x0; obj.position.z = z0; });
  };
  function eachMat(obj, fn) { obj.traverse(n => { if (n.isMesh && !(n.userData.ol) && n.material && n.material !== OL && !n.material.wireframe && (n.material.isMeshToonMaterial || n.material.userData.tintable)) fn(n.material, n); }); }
  Lab.tint = function (obj, color, dur) {
    if (!obj) return Promise.resolve();
    const items = [];
    eachMat(obj, m => { if (!m.color) return; if (!m.userData.orig) m.userData.orig = m.color.getHex(); items.push({ m, from: m.color.clone() }); });
    const to = new T.Color(color);
    return this.tween(dur ?? 0.4, k => items.forEach(it => it.m.color.copy(it.from).lerp(to, k)));
  };
  Lab.untint = function (obj, dur) {
    if (!obj) return Promise.resolve();
    const items = []; eachMat(obj, m => { if (m.userData.orig !== undefined) items.push({ m, from: m.color.clone(), to: new T.Color(m.userData.orig) }); });
    return this.tween(dur ?? 0.4, k => items.forEach(it => it.m.color.copy(it.from).lerp(it.to, k)));
  };
  Lab.glow = function (obj, color, on) { eachMat(obj, m => { if (m.emissive) { m.emissive.set(on === false ? 0x000000 : (color ?? 0xffff66)); m.emissiveIntensity = on === false ? 0 : 0.55; } }); };
  Lab.fade = function (obj, op) { eachMat(obj, m => { m.transparent = op < 1; m.opacity = op; m.depthWrite = op >= 1; }); obj.traverse(n => { if (n.userData.ol || n.userData.shadow) n.visible = op >= 1; }); };
  Lab.readTime = t => Math.min(7, Math.max(2.4, 1.4 + String(t).length * 0.05));
  Lab.showCap = function (c) { this.capReady = this.time + this.readTime(c[0]); if (this.ui.say) this.ui.say(c[0], c[1]); };
  Lab.say = function (text, who) {
    if (!this.flowing) { this.capQ.length = 0; return this.showCap([text, who]); }
    this.capQ.push([text, who]);
    if (this.capQ.length === 1 && this.time >= this.capReady) this.showCap(this.capQ.shift());
  };
  Lab.flash = async function (obj, color, n) { for (let i = 0; i < (n || 2); i++) { await this.tint(obj, color, 0.15); await this.untint(obj, 0.15); } };
  Lab.bob = function (obj, amp, spd) { const y0 = obj.position.y; const ph = Math.random() * 6; this.tick((dt, t) => { obj.position.y = y0 + Math.sin(t * (spd || 1.5) + ph) * (amp || 0.15); }); };
  Lab.spinY = function (obj, spd) { this.tick(dt => { obj.rotation.y += dt * (spd || 0.5); }); };
  Lab.rnd = (a, b) => a + Math.random() * (b - a);
  Lab.pick1 = arr => arr[Math.floor(Math.random() * arr.length)];
  Lab.T = T;
})();
