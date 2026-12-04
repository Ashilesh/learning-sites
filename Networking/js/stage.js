/* =========================================================
   Stage — one shared WebGL renderer that plays a chapter's
   3D story step by step (title, text, camera, animation).
   ========================================================= */
(function () {
  'use strict';
  const NET = (window.NET = window.NET || {});
  const K = NET.K, T = window.THREE;
  const V = K && K.V, E = K && K.E;
  const coarse = window.matchMedia && matchMedia('(hover: none) and (pointer: coarse)').matches;

  NET.fontsReady = (function () {
    if (!document.fonts || !document.fonts.load) return Promise.resolve();
    const t = new Promise(r => setTimeout(r, 2500));
    return Promise.race([Promise.all([document.fonts.load('700 50px Kalam'), document.fonts.load('20px "Patrick Hand"')]), t]).catch(() => {});
  })();

  class Stage {
    constructor() {
      this.r = new T.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
      this.r.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      this.r.setClearColor(0x000000, 0);
      this.cam = new T.PerspectiveCamera(40, 1, 0.1, 500);
      this.ctrl = new T.OrbitControls(this.cam, this.r.domElement);
      Object.assign(this.ctrl, { enableDamping: true, dampingFactor: 0.08, enablePan: false, enableZoom: false, rotateSpeed: 0.6, maxPolarAngle: Math.PI * 0.495, minPolarAngle: 0.05 });
      this.ctrl.addEventListener('start', () => { this.userMoved = true; this._hint(false); });
      this.time = 0; this.tweens = []; this.ticks = new Map(); this.visible = true; this.running = false; this.zoom = 1;
      this.clock = new T.Clock();
      this._loop = this._loop.bind(this);
      this.io = new IntersectionObserver(es => { this.visible = es[es.length - 1].isIntersecting; this._kick(); }, { threshold: 0.01 });
      this.ro = new ResizeObserver(() => this.resize());
      document.addEventListener('visibilitychange', () => this._kick());
      K.onTheme.push(() => this._retheme());
      K.onStyle.push(() => this._restyle());
      this._applyStyle();
      this.setTouch(!coarse);
    }

    // ---------- look: realistic (PBR + shadows) or sketch (toon) ----------
    _applyStyle() {
      const r = this.r;
      r.outputEncoding = K.real ? T.sRGBEncoding : T.LinearEncoding;
      r.toneMapping = K.real ? T.ACESFilmicToneMapping : T.NoToneMapping;
      r.toneMappingExposure = 0.95;
      r.shadowMap.enabled = K.real;
      r.shadowMap.type = T.PCFSoftShadowMap;
      r.shadowMap.needsUpdate = true;
    }
    _env() {
      if (this.envTex === undefined) {
        this.envTex = null;
        if (T.RoomEnvironment && T.PMREMGenerator) {
          try { const pm = new T.PMREMGenerator(this.r); this.envTex = pm.fromScene(new T.RoomEnvironment(), 0.04).texture; pm.dispose(); } catch (e) { console.warn('env map failed', e); }
        }
      }
      return this.envTex;
    }
    _restyle() {
      this._applyStyle();
      if (this.host && this.def) this.mount(this.host, this.def, Object.assign({}, this.opts, { start: Math.max(0, this.i | 0) }));
    }
    _lights(sc, def) {
      if (!K.real) {
        sc.add(new T.AmbientLight(0xffffff, 0.5));
        const dl = new T.DirectionalLight(0xffffff, 0.6); dl.position.set(4, 10, 7); sc.add(dl);
        const fl = new T.DirectionalLight(0xffffff, 0.15); fl.position.set(-6, 3, -5); sc.add(fl);
        return;
      }
      const env = this._env();
      sc.environment = env;
      sc.add(new T.HemisphereLight(0xf2f5ff, K.dark ? 0x20253f : 0xcdbfa3, env ? 0.12 : 0.6));
      const key = new T.DirectionalLight(0xfff2df, env ? 2.3 : 2.4);
      key.position.set(6, 14, 8); key.castShadow = true;
      const gd = Array.isArray(def.ground) ? def.ground : [20, 12], S = Math.max(gd[0], gd[1]) / 2 + 3;
      Object.assign(key.shadow.camera, { left: -S, right: S, top: S, bottom: -S, near: 1, far: 60 });
      key.shadow.camera.updateProjectionMatrix();
      const ms = coarse ? 1024 : 2048; key.shadow.mapSize.set(ms, ms);
      key.shadow.bias = -0.0004; key.shadow.normalBias = 0.025;
      sc.add(key);
      const fill = new T.DirectionalLight(0xdbe5ff, 0.35); fill.position.set(-7, 5, -6); sc.add(fill);
    }

    setTouch(on) {
      this.ctrl.enabled = on;
      this.r.domElement.style.touchAction = on ? 'none' : 'pan-y';
      if (this.ui) this.ui.touch.classList.toggle('on', on && coarse);
    }

    // ---------- mounting ----------
    async mount(host, def, opts = {}) {
      this.unmount();
      const token = (this.token = {});
      this.host = host; this.def = def; this.opts = opts;
      host.style.setProperty('--c', opts.color || '#ff5d8f');
      host.innerHTML = `
        <div class="stage-view">
          <div class="stage-canvas"></div>
          <div class="stage-badge"><span class="live">● 3D</span><span class="st-count"></span></div>
          <div class="stage-tools">
            <button type="button" data-a="zin" aria-label="Zoom in" title="Zoom in">＋</button>
            <button type="button" data-a="zout" aria-label="Zoom out" title="Zoom out">－</button>
            <button type="button" data-a="reset" aria-label="Reset view" title="Reset view">⟲</button>
            <button type="button" data-a="touch" class="only-touch" aria-label="Rotate with finger" title="Turn on finger-rotate">✋</button>
            <button type="button" data-a="style" aria-label="${K.real ? 'Switch to sketch look' : 'Switch to realistic look'}" title="${K.real ? 'Switch to sketch look' : 'Switch to realistic look'}">${K.real ? '✏️' : '📷'}</button>
            <button type="button" data-a="full" aria-label="Big screen" title="Big screen">⛶</button>
          </div>
          <div class="stage-hint">${coarse ? '✋ tap the hand, then drag to spin' : '🖱️ drag to spin the model'}</div>
        </div>
        <div class="stage-panel">
          <div class="stage-chips" role="tablist"></div>
          <h4 class="stage-title"></h4>
          <p class="stage-text"></p>
          <div class="stage-log" aria-live="polite"></div>
          <div class="stage-nav">
            <button type="button" class="prev">◀ Back</button>
            <button type="button" class="play">▶ Play tour</button>
            <button type="button" class="next">Next ▶</button>
          </div>
          <div class="stage-progress"><i></i></div>
        </div>`;
      const q = s => host.querySelector(s);
      this.ui = {
        canvasHost: q('.stage-canvas'), chips: q('.stage-chips'), title: q('.stage-title'), text: q('.stage-text'),
        log: q('.stage-log'), count: q('.st-count'), play: q('.play'), prog: q('.stage-progress i'), hint: q('.stage-hint'),
        touch: q('[data-a="touch"]'), view: q('.stage-view')
      };
      const steps = def.steps || [];
      this.seen = new Set();
      steps.forEach((s, i) => {
        const b = document.createElement('button');
        b.type = 'button'; b.textContent = s.chip || s.title; b.setAttribute('role', 'tab');
        b.addEventListener('click', () => { this.autoplay(false); this.go(i); });
        this.ui.chips.appendChild(b);
      });
      q('.prev').addEventListener('click', () => { this.autoplay(false); this.go(this.i - 1); });
      q('.next').addEventListener('click', () => { this.autoplay(false); this.go(this.i + 1); });
      this.ui.play.addEventListener('click', () => this.autoplay(!this.auto));
      host.querySelector('.stage-tools').addEventListener('click', e => {
        const b = e.target.closest('button'); if (!b) return;
        const a = b.dataset.a;
        if (a === 'zin') this.zoomBy(0.8);
        else if (a === 'zout') this.zoomBy(1.25);
        else if (a === 'reset') { this.zoom = 1; this.flyTo(steps[this.i] || {}); }
        else if (a === 'touch') this.setTouch(!this.ctrl.enabled);
        else if (a === 'full') this.toggleFull();
        else if (a === 'style') K.setStyle(!K.real);
      });
      if (steps.length <= 1) { q('.stage-nav').style.display = 'none'; this.ui.chips.style.display = 'none'; q('.stage-progress').style.display = 'none'; this.ui.count.style.display = 'none'; }
      this.ui.canvasHost.appendChild(this.r.domElement);
      this.setTouch(!coarse);

      await NET.fontsReady;
      if (token !== this.token) return;

      // scene
      const sc = (this.scene = new T.Scene());
      this._lights(sc, def);
      if (def.ground !== false) { this.ground = K.ground(...(def.ground || [20, 12])); sc.add(this.ground); }
      try { this.world = def.build(this) || {}; } catch (e) { console.error('scene build failed', e); this.world = {}; }

      this.io.observe(host); this.ro.observe(this.ui.view);
      this.resize();
      const si = Math.min(Math.max(0, opts.start | 0), Math.max(0, steps.length - 1));
      const c = this._camFor(steps[si] || {});
      this.cam.position.copy(c.pos); this.ctrl.target.copy(c.look); this.ctrl.update();
      this.i = -1;
      this.go(si, true);
      this._kick();
    }

    unmount() {
      if (this.ctx) this._kill(this.ctx);
      this.ctx = null; this.auto = false;
      this.tweens.forEach(t => t.res(false)); this.tweens = [];
      if (this.scene) {
        K.dispose(this.scene);
        this.scene = null;
      }
      this.ticks.clear(); this.ground = null; this.world = null;
      if (this.host) { this.io.unobserve(this.host); this.ro.disconnect(); this.ro = new ResizeObserver(() => this.resize()); }
      if (this.host && this.host.classList.contains('full')) { this.host.classList.remove('full'); document.body.classList.remove('stage-open'); }
      this.host = null; this.ui = null; this.running = false; this.token = null;
    }

    // ---------- scene graph helpers ----------
    add(...objs) {
      objs.forEach(o => {
        if (!o) return;
        if (!o.parent) this.scene.add(o);
        o.traverse(c => { if (c.userData.tick) this.ticks.set(c, c.userData.tick); });
      });
      return objs[0];
    }
    remove(o, dispose = true) {
      if (!o) return;
      o.traverse(c => this.ticks.delete(c));
      if (o.parent) o.parent.remove(o);
      if (dispose) K.dispose(o);
    }
    tween(dur, fn, ease, owner) {
      return new Promise(res => {
        if (owner && !owner.alive) return res(false);
        this.tweens.push({ t0: this.time, dur: Math.max(0.001, dur), fn, ease: ease || E.inOut, res, owner });
      });
    }

    // ---------- steps ----------
    _ctx() {
      const st = this;
      const s = { alive: true, temps: [], frames: [], undo: [] };
      s.add = (...objs) => { if (!s.alive) return objs[0]; objs.forEach(o => { st.add(o); s.temps.push(o); }); return objs[0]; };
      s.remove = o => { const k = s.temps.indexOf(o); if (k >= 0) s.temps.splice(k, 1); st.remove(o); };
      s.tween = (dur, fn, ease) => st.tween(dur, fn, ease, s);
      s.sleep = sec => st.tween(sec, null, null, s);
      s.frame = f => { if (s.alive) s.frames.push(f); };
      s.undoLater = f => s.undo.push(f);
      s.along = (obj, curve, dur = 1.5, o = {}) => {
        const c = curve.userData && curve.userData.curve ? curve.userData.curve : curve;
        const lift = o.lift ?? 0.25;
        return s.tween(dur, p => {
          const q = o.reverse ? 1 - p : p;
          c.getPointAt(Math.min(1, Math.max(0, q)), obj.position); obj.position.y += lift;
        }, o.ease || E.inOut);
      };
      s.move = (obj, to, dur = 1, o = {}) => {
        const a = obj.position.clone(), b = V(to);
        return s.tween(dur, p => { obj.position.lerpVectors(a, b, p); if (o.hop) obj.position.y += Math.sin(p * Math.PI) * o.hop; }, o.ease || E.inOut);
      };
      // move through a list of points at a constant speed
      s.hop = async (obj, pts, o = {}) => {
        const speed = o.speed ?? 4;
        for (let i = 1; i < pts.length && s.alive; i++) {
          const a = V(pts[i - 1]), b = V(pts[i]);
          if (i === 1) obj.position.copy(a);
          const d = a.distanceTo(b);
          await s.move(obj, b, Math.max(0.15, d / speed), { ease: o.ease || E.lin, hop: o.arc });
          if (o.onPoint) o.onPoint(i);
          if (o.pause && i < pts.length - 1) await s.sleep(o.pause);
        }
      };
      s.packet = (o = {}, at) => { const p = K.packet(o); if (at) p.position.copy(V(at)); return s.add(p); };
      // send a packet along cables: path = [cable | [cable, reverse]]
      s.send = async (o, path, opt = {}) => {
        const p = opt.obj || s.packet(o);
        for (let i = 0; i < path.length && s.alive; i++) {
          const seg = path[i];
          const [c, rev] = Array.isArray(seg) ? seg : [seg, false];
          const curve = c.userData && c.userData.curve ? c.userData.curve : c;
          const dur = opt.dur ?? Math.max(0.45, curve.getLength() / (opt.speed ?? 4.5));
          await s.along(p, curve, dur, { reverse: rev, lift: opt.lift, ease: path.length > 1 ? E.lin : E.inOut });
          if (opt.onHop) opt.onHop(i, p);
          if (opt.pause && i < path.length - 1) await s.sleep(opt.pause);
        }
        if (!opt.keep) s.remove(p);
        return p;
      };
      s.pop = (obj, dur = 0.4) => {
        const s0 = obj.scale.clone();
        s.undo.push(() => obj.scale.copy(s0));
        obj.scale.copy(s0).multiplyScalar(0.001);
        return s.tween(dur, p => obj.scale.copy(s0).multiplyScalar(Math.max(0.001, p)), E.back);
      };
      s.shrink = (obj, dur = 0.3) => { const s0 = obj.scale.clone(); return s.tween(dur, p => obj.scale.copy(s0).multiplyScalar(Math.max(0.001, 1 - p)), E.in); };
      s.pulse = (obj, amt = 0.14, speed = 6) => {
        const s0 = obj.scale.clone();
        s.undo.push(() => obj.scale.copy(s0));
        s.frame(t => obj.scale.copy(s0).multiplyScalar(1 + (Math.sin(t * speed) * 0.5 + 0.5) * amt));
      };
      s.spin = (obj, speed = 1) => { const r0 = obj.rotation.y; s.undo.push(() => (obj.rotation.y = r0)); s.frame((t, dt) => (obj.rotation.y += dt * speed)); };
      s.show = (obj, v = true) => { const was = obj.visible; obj.visible = v; s.undo.push(() => (obj.visible = was)); };
      s.set = (obj, key, val) => { const was = obj[key]; obj[key] = val; s.undo.push(() => (obj[key] = was)); };
      s.color = (mesh, hex) => {
        const ms = []; mesh.traverse(o => { if (o.isMesh && o.material && o.material !== K.hullMat && o.material.color && !Array.isArray(o.material) && !o.material.map && !o.material.emissiveMap) ms.push(o); });
        ms.forEach(o => {
          const m0 = o.material; const m = m0.clone(); m.userData = {}; m.color.setHex(hex); o.material = m;
          s.undo.push(() => { o.material = m0; m.dispose(); });
        });
      };
      s.label = (text, at, o = {}) => { const l = K.label(text, o); l.position.copy(V(at)); return s.add(l); };
      s.log = (html, color) => st._log(html, color);
      s.loop = async (fn, gap = 0.6) => { while (s.alive) { await fn(); if (!s.alive) break; await s.sleep(gap); } };
      s.cable = (a, b, o) => s.add(K.cable(a, b, o));
      s.grow = (cable, dur = 0.8) => {
        const g = cable.geometry, n = g.index ? g.index.count : g.attributes.position.count;
        g.setDrawRange(0, 0);
        s.undo.push(() => g.setDrawRange(0, Infinity));
        return s.tween(dur, p => g.setDrawRange(0, Math.floor(n * p / 6) * 6 + (p >= 1 ? n : 0)), E.out);
      };
      s.fadeOut = (obj, dur = 0.4) => s.shrink(obj, dur).then(() => st.remove(obj));
      s.drop = async (obj, dur = 0.7) => {
        const a = obj.position.clone();
        await s.tween(dur, p => { obj.position.set(a.x + p * 0.4, a.y - p * p * (a.y + 0.2), a.z + p * 0.3); obj.rotation.z = p * 2.4; }, E.lin);
      };
      return s;
    }

    _kill(s) {
      s.alive = false;
      this.tweens = this.tweens.filter(tw => { if (tw.owner === s) { tw.res(false); return false; } return true; });
      for (let i = s.undo.length - 1; i >= 0; i--) { try { s.undo[i](); } catch (e) {} }
      s.temps.forEach(o => this.remove(o));
      s.frames.length = 0; s.temps.length = 0; s.undo.length = 0;
    }

    go(i, first) {
      const steps = this.def.steps || [];
      if (!steps.length) {
        // free-play scene with no steps
        if (this.def.run && !this.ctx) { this.ctx = this._ctx(); this.def.run(this.ctx, this.world, this); }
        return;
      }
      i = ((i % steps.length) + steps.length) % steps.length;
      if (this.ctx) this._kill(this.ctx);
      this.i = i; this.stepT0 = this.time; this.seen.add(i);
      const step = steps[i];
      const s = (this.ctx = this._ctx());
      const ui = this.ui;
      ui.title.innerHTML = `${step.title}`;
      ui.text.innerHTML = step.text || '';
      ui.count.textContent = `Step ${i + 1} / ${steps.length}`;
      ui.log.innerHTML = ''; ui.log.classList.remove('has');
      [...ui.chips.children].forEach((b, j) => {
        b.classList.toggle('active', j === i); b.classList.toggle('seen', this.seen.has(j));
        b.setAttribute('aria-selected', j === i ? 'true' : 'false');
      });
      const chip = ui.chips.children[i];
      if (chip && !first) ui.chips.scrollTo({ left: chip.offsetLeft - ui.chips.clientWidth / 2 + chip.offsetWidth / 2, behavior: 'smooth' });
      if (!first) this.flyTo(step);
      try {
        const r = step.run && step.run(s, this.world, this);
        if (r && r.catch) r.catch(e => console.warn('step error', e));
      } catch (e) { console.warn('step error', e); }
      if (this.opts.onStep) this.opts.onStep(i, steps.length, this.seen.size);
    }

    autoplay(on) {
      this.auto = on;
      if (this.ui) this.ui.play.textContent = on ? '⏸ Pause' : '▶ Play tour';
      if (on) { this.stepT0 = this.time; if (this.i === (this.def.steps || []).length - 1) this.go(0); }
      if (!on && this.ui) this.ui.prog.style.width = '0%';
    }

    // ---------- camera ----------
    _camFor(step) {
      const d = this.def;
      const look = V(step.look || d.look || [0, 0.6, 0]);
      const pos = V(step.cam || d.cam || [0, 8, 13]);
      const asp = this.cam.aspect || 1.6;
      const fit = asp < 1.7 ? Math.min(1.7 / asp, 2.6) : 1;
      pos.sub(look).multiplyScalar(fit * this.zoom).add(look);
      return { pos, look };
    }
    flyTo(step, dur = 1.3) {
      const { pos, look } = this._camFor(step);
      const p0 = this.cam.position.clone(), l0 = this.ctrl.target.clone();
      if (this.camTw) this.camTw.dead = true;
      const tw = (this.camTw = { dead: false });
      this.tween(dur, p => {
        if (tw.dead) return;
        this.cam.position.lerpVectors(p0, pos, p);
        this.ctrl.target.lerpVectors(l0, look, p);
      });
      this.userMoved = false;
    }
    zoomBy(f) {
      this.zoom = Math.min(2.5, Math.max(0.35, this.zoom * f));
      const dir = this.cam.position.clone().sub(this.ctrl.target).multiplyScalar(f);
      const len = dir.length();
      if (len < 2 || len > 90) return;
      const to = this.ctrl.target.clone().add(dir), from = this.cam.position.clone();
      this.tween(0.35, p => this.cam.position.lerpVectors(from, to, p));
    }
    toggleFull() {
      const h = this.host; if (!h) return;
      const on = !h.classList.contains('full');
      h.classList.toggle('full', on); document.body.classList.toggle('stage-open', on);
      const b = h.querySelector('[data-a="full"]'); if (b) b.textContent = on ? '✕' : '⛶';
      setTimeout(() => this.resize(), 30);
      if (on) { this._esc = e => { if (e.key === 'Escape') this.toggleFull(); }; document.addEventListener('keydown', this._esc); }
      else if (this._esc) document.removeEventListener('keydown', this._esc);
    }
    resize() {
      if (!this.ui) return;
      const el = this.ui.view, w = el.clientWidth, h = el.clientHeight;
      if (!w || !h) return;
      const old = this.cam.aspect;
      this.r.setSize(w, h, false);
      this.cam.aspect = w / h; this.cam.updateProjectionMatrix();
      if (this.def && Math.abs((old || 0) - this.cam.aspect) > 0.25 && !this.userMoved && this.i >= 0) this.flyTo((this.def.steps || [])[this.i] || {}, 0.4);
      if (!this.running && this.scene) this._render();
    }

    // ---------- loop ----------
    _kick() {
      const should = !!this.scene && this.visible && !document.hidden;
      if (should && !this.running) { this.running = true; this.clock.getDelta(); requestAnimationFrame(this._loop); }
      else if (!should) this.running = false;
    }
    _render() { if (this.scene) this.r.render(this.scene, this.cam); }
    _loop() {
      if (!this.running || !this.scene) { this.running = false; return; }
      const dt = Math.min(this.clock.getDelta(), 0.05);
      this.time += dt; const t = this.time;
      const tws = this.tweens;
      for (let i = tws.length - 1; i >= 0; i--) {
        const tw = tws[i]; if (!tw) continue;
        const p = Math.min((t - tw.t0) / tw.dur, 1);
        if (tw.fn) { try { tw.fn(tw.ease(p)); } catch (e) { console.warn(e); } }
        if (p >= 1) { const k = tws.indexOf(tw); if (k >= 0) tws.splice(k, 1); tw.res(true); }
      }
      this.ticks.forEach(f => f(t, dt));
      if (this.ctx) this.ctx.frames.forEach(f => f(t, dt));
      if (this.def && this.def.tick) this.def.tick(t, dt, this.world);
      if (this.auto && this.def.steps && this.ui) {
        const dur = (this.def.steps[this.i].dur || this.def.dur || 10);
        const el = t - this.stepT0;
        this.ui.prog.style.width = Math.min(100, (el / dur) * 100) + '%';
        if (el > dur) {
          if (this.i < this.def.steps.length - 1) this.go(this.i + 1); else this.autoplay(false);
        }
      }
      if (this.def.autoRotate && !this.userMoved) {
        const off = this.cam.position.clone().sub(this.ctrl.target);
        off.applyAxisAngle(new T.Vector3(0, 1, 0), dt * this.def.autoRotate);
        this.cam.position.copy(this.ctrl.target).add(off);
      }
      this.ctrl.update();
      this.r.render(this.scene, this.cam);
      requestAnimationFrame(this._loop);
    }

    _log(html, color) {
      const ui = this.ui; if (!ui) return;
      const d = document.createElement('div'); d.innerHTML = html; if (color) d.style.color = color;
      ui.log.appendChild(d); ui.log.classList.add('has');
      while (ui.log.children.length > 6) ui.log.removeChild(ui.log.firstChild);
      ui.log.scrollTop = ui.log.scrollHeight;
    }
    _hint(show) { if (this.ui) this.ui.hint.classList.toggle('gone', !show); }
    _retheme() {
      if (!this.scene) return;
      this.scene.traverse(o => { if (o.userData.retheme) o.userData.retheme(); });
    }
  }

  let stage = null;
  NET.mountStage = (host, def, opts) => {
    if (!K || !K.ok || !T.OrbitControls) {
      host.innerHTML = `<div class="stage-fallback">🙈 Your browser can't show 3D right now (WebGL is off or the 3D library didn't load).<br>Everything else on this page still works!</div>`;
      return null;
    }
    if (!stage) { try { stage = new Stage(); } catch (e) { console.error(e); host.innerHTML = `<div class="stage-fallback">🙈 3D couldn't start on this device.</div>`; return null; } }
    NET._stage = stage;
    stage.mount(host, def, opts);
    return stage;
  };
  NET.unmountStage = () => { if (stage) stage.unmount(); };
})();
