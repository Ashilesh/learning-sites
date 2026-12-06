/* =========================================================
   Tiny 3D engine for sketchbook-style scenes (Three.js r128)
   - Lazy mounts a WebGL scene only while its stage is visible
   - Toon materials + ink outlines = "drawn in a sketchbook"
   - Helpers: shapes, labels, tweens, timers, drag-to-rotate
   ========================================================= */
(function () {
  const T = window.THREE;
  const Kit = (window.Kit = { defs: {}, stages: [], mounted: new Set() });
  Kit.register = (id, fn) => (Kit.defs[id] = fn);

  Kit.C = {
    pink: 0xff4f8b, orange: 0xff9f1c, yellow: 0xffd23f, green: 0x3ddc84, teal: 0x2ec4b6,
    blue: 0x3a86ff, purple: 0x8338ec, red: 0xef476f, white: 0xfdfbf5, grey: 0x9aa0b4,
    dark: 0x3d405b, brick: 0xc8553d, wood: 0xc68b59, sky: 0xa0e7ff, gold: 0xffc93c, ocean: 0x2f80ed
  };

  const cssVar = (n) => getComputedStyle(document.documentElement).getPropertyValue(n).trim();
  const isDark = () => document.documentElement.dataset.theme === "dark";

  let gradMap = null;
  function grad() {
    if (!gradMap) {
      gradMap = new T.DataTexture(new Uint8Array([140, 205, 255]), 3, 1, T.LuminanceFormat);
      gradMap.minFilter = gradMap.magFilter = T.NearestFilter;
      gradMap.generateMipmaps = false;
      gradMap.needsUpdate = true;
      gradMap.isShared = true;
    }
    return gradMap;
  }

  const ease = {
    io: (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2),
    out: (t) => 1 - Math.pow(1 - t, 3),
    in: (t) => t * t * t,
    back: (t) => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); },
    lin: (t) => t,
  };

  class Stage {
    constructor(el) {
      this.el = el;
      this.id = el.dataset.scene;
      this.view = el.querySelector(".stage-view");
      this.caption = el.querySelector(".stage-caption");
      this.ui = el.querySelector(".stage-ui");
      this.mounted = false;
      this.userRot = 0;
      this.actions = {};
      this._buildDrag();
      new ResizeObserver(() => this.resize()).observe(this.view);
    }

    _buildDrag() {
      let down = false, lastX = 0;
      this.view.addEventListener("pointerdown", (e) => { down = true; lastX = e.clientX; });
      window.addEventListener("pointerup", () => (down = false));
      window.addEventListener("pointercancel", () => (down = false));
      this.view.addEventListener("pointermove", (e) => {
        if (!down) return;
        this.userRot += (e.clientX - lastX) * 0.008;
        this.userRot = Math.max(-1.3, Math.min(1.3, this.userRot));
        lastX = e.clientX;
      });
    }

    mount() {
      if (this.mounted || !Kit.defs[this.id]) return;
      const loading = this.view.querySelector(".loading");
      if (loading) loading.remove();
      const canvas = document.createElement("canvas");
      this.view.appendChild(canvas);
      let renderer;
      try {
        renderer = new T.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "low-power" });
      } catch (e) {
        canvas.remove();
        this.view.insertAdjacentHTML("beforeend", '<div class="loading">3D needs WebGL — try another browser 🙈</div>');
        return;
      }
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setClearColor(0x000000, 0);
      this.renderer = renderer;
      this.canvas = canvas;

      const scene = (this.scene = new T.Scene());
      const camera = (this.camera = new T.PerspectiveCamera(40, 1.6, 0.1, 500));
      const root = (this.root = new T.Group());
      scene.add(root);

      this.t = 0;
      this.tweens = [];
      this.timers = [];
      this.inkMat = new T.LineBasicMaterial({ color: 0x2b2b3a });
      this.camBase = { pos: new T.Vector3(0, 6, 14), look: new T.Vector3(0, 0, 0) };
      this.sway = 0.12;
      this.envOpts = {}; this.baseRot = 0;
      this.flat = 0.8;

      const ctx = this._ctx();
      this.inst = Kit.defs[this.id](ctx) || {};
      if (Kit.buildEnv) Kit.buildEnv(this, ctx, this.envOpts);
      this.mounted = true;
      Kit.mounted.add(this);
      this.resize();
    }

    unmount() {
      if (!this.mounted) return;
      this.mounted = false;
      Kit.mounted.delete(this);
      this.scene.traverse((o) => {
        if (o.geometry) o.geometry.dispose();
        if (o.material) {
          const mats = Array.isArray(o.material) ? o.material : [o.material];
          mats.forEach((m) => { if (m.map && !m.map.isShared) m.map.dispose(); m.dispose(); });
        }
      });
      this.renderer.dispose();
      try { this.renderer.forceContextLoss(); } catch (e) {}
      this.canvas.remove();
      this.renderer = this.scene = this.camera = this.root = this.inst = this.env = null;
      this.tweens = [];
      this.timers = [];
    }

    remount() { if (this.mounted) { this.unmount(); this.mount(); } }

    resize() {
      if (!this.mounted) return;
      const w = this.view.clientWidth, h = this.view.clientHeight;
      if (!w || !h) return;
      this.renderer.setSize(w, h, false);
      this.camera.aspect = w / h;
      // Zoom out on tall/narrow screens so the whole scene stays visible
      const f = Math.max(1, (this.baseAspect || 1.7) / this.camera.aspect);
      const { pos, look } = this.camBase;
      // flatten the view a little so the sunset horizon shows behind the island
      const off = pos.clone().sub(look);
      off.y *= this.flat;
      this.camera.position.copy(look).add(off.multiplyScalar(Math.pow(f, 0.62)));
      this.camera.lookAt(look);
      this.camera.updateProjectionMatrix();
    }

    tick(dt) {
      this.t += dt;
      const t = this.t;
      // tweens (iterate a snapshot so callbacks can add/remove safely)
      for (const tw of this.tweens.slice()) {
        if (tw.dead) continue;
        if (tw.delay > 0) { tw.delay -= dt; continue; }
        if (!tw.from) { tw.from = {}; for (const k in tw.to) tw.from[k] = tw.obj[k]; }
        tw.p = Math.min(1, tw.p + dt / tw.dur);
        const e = tw.ease(tw.p);
        for (const k in tw.to) tw.obj[k] = tw.from[k] + (tw.to[k] - tw.from[k]) * e;
        if (tw.onUpdate) tw.onUpdate(e);
        if (tw.p >= 1) {
          tw.dead = true;
          const i = this.tweens.indexOf(tw);
          if (i >= 0) this.tweens.splice(i, 1);
          tw.onDone && tw.onDone();
        }
        if (!this.mounted) return;
      }
      // timers
      for (const tm of this.timers.slice()) {
        if (tm.dead) continue;
        tm.left -= dt;
        if (tm.left <= 0) {
          if (tm.every) { tm.left += tm.every; tm.fn(); }
          else { tm.dead = true; const i = this.timers.indexOf(tm); if (i >= 0) this.timers.splice(i, 1); tm.fn(); }
        }
        if (!this.mounted) return;
      }
      if (this.inst && this.inst.update) this.inst.update(dt, t);
      if (!this.mounted) return;
      this.root.rotation.y = this.baseRot + this.userRot + Math.sin(t * 0.35) * this.sway;
      if (Kit.updateEnv) Kit.updateEnv(this, t);
      this.renderer.render(this.scene, this.camera);
    }

    _ctx() {
      const st = this;
      const ink = this.inkMat;
      const k = {};

      k.mat = (color, o = {}) => new T.MeshToonMaterial(Object.assign({ color, gradientMap: grad() }, o));
      k.edges = (mesh, thr = 25) => {
        const l = new T.LineSegments(new T.EdgesGeometry(mesh.geometry, thr), ink);
        mesh.add(l);
        return mesh;
      };
      k.mesh = (geo, color, x = 0, y = 0, z = 0, o = {}) => {
        const m = new T.Mesh(geo, o.material || k.mat(color, o.matOpts));
        m.position.set(x, y, z);
        if (o.edges !== false) k.edges(m, o.thr);
        if (o.parent !== null) (o.parent || st.root).add(m);
        return m;
      };
      k.box = (w, h, d, color, x, y, z, o) => k.mesh(new T.BoxGeometry(w, h, d), color, x, y, z, o);
      k.cyl = (rt, rb, h, color, x, y, z, o = {}) => k.mesh(new T.CylinderGeometry(rt, rb, h, o.seg || 24), color, x, y, z, o);
      k.ball = (r, color, x, y, z, o = {}) => k.mesh(new T.SphereGeometry(r, o.seg || 20, o.seg ? o.seg * 0.75 : 14), color, x, y, z, Object.assign({ edges: false }, o));
      k.cone = (r, h, color, x, y, z, o = {}) => k.mesh(new T.ConeGeometry(r, h, o.seg || 20), color, x, y, z, o);
      k.group = (x = 0, y = 0, z = 0, parent) => { const g = new T.Group(); g.position.set(x, y, z); (parent || st.root).add(g); return g; };
      k.ground = (r, color, y = 0, o = {}) => k.cyl(r, r * 1.02, 0.3, color, o.x || 0, y - 0.15, o.z || 0, Object.assign({ seg: 48 }, o));
      k.rod = (a, b, r, color, o = {}) => {
        const dir = new T.Vector3().subVectors(b, a);
        const len = dir.length();
        const m = k.cyl(r, r, len, color, 0, 0, 0, Object.assign({ seg: 8, edges: false }, o));
        m.position.copy(a).addScaledVector(dir, 0.5);
        m.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), dir.normalize());
        return m;
      };
      k.tube = (curve, r, color, o = {}) => k.mesh(new T.TubeGeometry(curve, o.seg || 120, r, 8, !!o.closed), color, 0, 0, 0, Object.assign({ edges: false }, o));
      k.line = (pts, color, o = {}) => {
        const g = new T.BufferGeometry().setFromPoints(pts);
        const m = o.dashed ? new T.LineDashedMaterial({ color, dashSize: 0.3, gapSize: 0.2, transparent: true, opacity: o.opacity ?? 1 })
                           : new T.LineBasicMaterial({ color, transparent: true, opacity: o.opacity ?? 1 });
        const l = new T.Line(g, m);
        if (o.dashed) l.computeLineDistances();
        (o.parent || st.root).add(l);
        return l;
      };
      k.v = (x, y, z) => new T.Vector3(x, y, z);

      // Canvas-drawn sticker labels (sprites, always face camera)
      k.label = (text, o = {}) => {
        const s = new T.Sprite(new T.SpriteMaterial({ depthTest: o.depthTest ?? false, transparent: true }));
        s.renderOrder = 10;
        s.userData.o = o;
        k.setLabel(s, text);
        s.position.set(o.x || 0, o.y || 0, o.z || 0);
        (o.parent || st.root).add(s);
        return s;
      };
      k.setLabel = (s, text) => {
        const o = s.userData.o;
        if (s.userData.text === text) return;
        s.userData.text = text;
        const fs = 52;
        const c = document.createElement("canvas");
        const g = c.getContext("2d");
        const font = `${o.bold ? "700 " : ""}${fs}px "Patrick Hand", "Comic Sans MS", cursive`;
        g.font = font;
        const lines = String(text).split("\n");
        const w = Math.max(...lines.map((l) => g.measureText(l).width)) + 44;
        const h = lines.length * fs * 1.1 + 26;
        c.width = Math.ceil(w); c.height = Math.ceil(h);
        g.font = font;
        const bg = o.bg === undefined ? "#fffdf3" : o.bg;
        if (bg) {
          g.fillStyle = bg; g.strokeStyle = o.border || "#26262f"; g.lineWidth = 5;
          const r = 18;
          g.beginPath();
          g.moveTo(r, 3); g.lineTo(w - r, 4); g.quadraticCurveTo(w - 3, 3, w - 4, r);
          g.lineTo(w - 3, h - r); g.quadraticCurveTo(w - 4, h - 3, w - r, h - 4);
          g.lineTo(r, h - 3); g.quadraticCurveTo(4, h - 4, 3, h - r); g.lineTo(4, r); g.quadraticCurveTo(3, 3, r, 3);
          g.fill(); g.stroke();
        }
        g.fillStyle = o.fg || "#26262f";
        g.textAlign = "center"; g.textBaseline = "middle";
        lines.forEach((l, i) => g.fillText(l, w / 2, 13 + fs * 0.55 + i * fs * 1.1));
        if (s.material.map) s.material.map.dispose();
        const tex = new T.CanvasTexture(c);
        tex.minFilter = T.LinearFilter;
        s.material.map = tex;
        s.material.needsUpdate = true;
        const size = (o.size || 0.9) * 1.15;
        const sy = size * (h / (fs * 1.1 + 26));
        s.scale.set(sy * (w / h), sy, 1);
      };

      // Simple people
      k.person = (color, x = 0, y = 0, z = 0, parent) => {
        const g = k.group(x, y, z, parent);
        k.cyl(0.28, 0.36, 0.8, color, 0, 0.4, 0, { parent: g });
        k.ball(0.27, 0xffd6a5, 0, 1.08, 0, { parent: g });
        k.ball(0.05, 0x26262f, -0.09, 1.12, 0.24, { parent: g });
        k.ball(0.05, 0x26262f, 0.09, 1.12, 0.24, { parent: g });
        return g;
      };
      // Server rack with blinking lights
      k.server = (color, x = 0, y = 0, z = 0, parent) => {
        const g = k.group(x, y, z, parent);
        const body = k.box(1.1, 1.8, 1, color, 0, 0.9, 0, { parent: g });
        g.userData.body = body;
        g.userData.lights = [0.45, 0.9, 1.35].map((yy) => {
          k.box(0.8, 0.06, 0.02, 0x26262f, 0, yy - 0.12, 0.51, { parent: g, edges: false });
          return k.ball(0.07, Kit.C.green, 0.36, yy, 0.52, { parent: g, matOpts: { emissive: 0x115522 } });
        });
        return g;
      };
      k.cloud = (x, y, z, s = 1, parent) => {
        const g = k.group(x, y, z, parent);
        [[0, 0, 0, 1], [0.9, -0.2, 0, 0.75], [-0.9, -0.2, 0, 0.75], [0.4, 0.5, 0, 0.7], [-0.45, 0.4, 0.1, 0.6]].forEach(([a, b, c, r]) =>
          k.ball(r * s, 0xffffff, a * s, b * s, c * s, { parent: g }));
        return g;
      };

      const ctx = {
        T, k, C: Kit.C, ease, scene: st.scene, root: st.root, camera: st.camera, stage: st,
        dark: isDark(),
        cam(pos, look = [0, 0, 0], aspect = 1.7) {
          st.camBase = { pos: new T.Vector3(...pos), look: new T.Vector3(...look) };
          st.baseAspect = aspect;
          st.resize();
        },
        swayAmount(a) { st.sway = a; },
        env(o) { Object.assign(st.envOpts, o); },
        flat(f) { st.flat = f; },
        turn(a) { st.baseRot = a; },
        say(html) {
          if (!st.caption) return;
          if (st.caption.innerHTML === html) return;
          st.caption.innerHTML = html;
          st.caption.classList.remove("bump"); void st.caption.offsetWidth; st.caption.classList.add("bump");
        },
        button(key, label, fn, cls = "") {
          st.actions[key] = fn;
          let b = st.ui.querySelector(`[data-k="${key}"]`);
          if (!b) {
            b = document.createElement("button");
            b.className = "btn " + cls;
            b.dataset.k = key;
            b.type = "button";
            b.addEventListener("click", () => st.mounted && st.actions[key] && st.actions[key](b));
            st.ui.appendChild(b);
          }
          b.innerHTML = label;
          return b;
        },
        tween(obj, to, dur = 1, o = {}) {
          const tw = { obj, to, dur, p: 0, delay: o.delay || 0, ease: ease[o.ease || "io"], onDone: o.onDone, onUpdate: o.onUpdate };
          st.tweens.push(tw);
          return tw;
        },
        after(sec, fn) { const tm = { left: sec, fn }; st.timers.push(tm); return tm; },
        every(sec, fn, first) { const tm = { left: first ?? sec, every: sec, fn }; st.timers.push(tm); return tm; },
        cancel(tm) { if (!tm) return; tm.dead = true; const i = st.timers.indexOf(tm); if (i >= 0) st.timers.splice(i, 1); },
        remove(obj) {
          if (!obj) return;
          obj.parent && obj.parent.remove(obj);
          obj.traverse((o) => { if (o.geometry) o.geometry.dispose(); if (o.material && o.material !== ink) { if (o.material.map) o.material.map.dispose(); o.material.dispose(); } });
          st.tweens = st.tweens.filter((tw) => {
            const hit = tw.obj === obj || tw.obj === obj.position || tw.obj === obj.scale || tw.obj === obj.rotation;
            if (hit) tw.dead = true;
            return !hit;
          });
        },
        rand: (a, b) => a + Math.random() * (b - a),
        pick: (arr) => arr[Math.floor(Math.random() * arr.length)],
      };
      return ctx;
    }
  }

  // ------- Loop & visibility -------
  let last = performance.now();
  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    if (!document.hidden) Kit.mounted.forEach((s) => s.tick(dt));
    requestAnimationFrame(frame);
  }

  Kit.init = function () {
    document.querySelectorAll(".stage[data-scene]").forEach((el) => Kit.stages.push(new Stage(el)));
    const io = new IntersectionObserver(
      (entries) => entries.forEach((en) => {
        const st = Kit.stages.find((s) => s.el === en.target);
        if (!st) return;
        if (en.isIntersecting) st.mount(); else st.unmount();
      }),
      { rootMargin: "150px 0px" }
    );
    Kit.stages.forEach((s) => io.observe(s.el));
    requestAnimationFrame(frame);
  };
  Kit.refreshTheme = () => Kit.stages.forEach((s) => s.remount());
})();
