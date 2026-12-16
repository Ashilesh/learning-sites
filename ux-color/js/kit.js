/* =========================================================
   Kit: a tiny sketchbook-style 3D engine on Three.js r128
   (same engine as observability/js/kit.js; hash-routed page: Kit.scan / Kit.clear)
   - one WebGL scene per .stage[data-scene], mounted only while near the screen
   - toon colours + ink outlines, hand-lettered labels
   - helpers for shapes, tweens, waits, buttons, clicks
   Scenes register with Kit.register("id", (x) => { ... }).
   ========================================================= */
(function () {
  const T = window.THREE;
  const Kit = (window.Kit = { defs: {}, stages: [], mounted: new Set() });
  Kit.register = (id, fn) => (Kit.defs[id] = fn);

  const C = (Kit.C = {
    pink: 0xff3d8b, orange: 0xff8a1f, yellow: 0xffd21f, lime: 0x8ee03c, green: 0x22c983,
    teal: 0x12c2c9, blue: 0x3a7bff, purple: 0x8a3ffc, red: 0xff4757, sky: 0x9fe3ff,
    white: 0xfffaf0, grey: 0xa4a2b8, dark: 0x3b3857, wood: 0xd39a64, brown: 0x8a5a3b,
    cream: 0xffe9b8, steel: 0xc7cbd9, gold: 0xffc23d, mint: 0xb8f5d0, peach: 0xffc6a8,
  });
  const INK = 0x24213a;
  const isDark = () => document.documentElement.dataset.theme === "dark";
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;

  let grad = null;
  function gradMap() {
    if (!grad) {
      grad = new T.DataTexture(new Uint8Array([120, 190, 255]), 3, 1, T.LuminanceFormat);
      grad.minFilter = grad.magFilter = T.NearestFilter;
      grad.generateMipmaps = false;
      grad.needsUpdate = true;
      grad.shared = true;
    }
    return grad;
  }

  const ease = {
    io: (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2),
    out: (t) => 1 - Math.pow(1 - t, 3),
    in: (t) => t * t * t,
    back: (t) => { const a = 1.70158, b = a + 1; return 1 + b * Math.pow(t - 1, 3) + a * Math.pow(t - 1, 2); },
    lin: (t) => t,
  };

  /* ---------- label sprites ---------- */
  function drawLabel(canvas, text, o) {
    const lines = String(text).split("\n");
    const fs = 44, pad = 18, lh = fs * 1.15;
    const g = canvas.getContext("2d");
    g.font = `${fs}px "Patrick Hand", "Comic Sans MS", cursive`;
    const w = Math.ceil(Math.max(...lines.map((l) => g.measureText(l).width)) + pad * 2);
    const h = Math.ceil(lines.length * lh + pad * 1.2);
    canvas.width = w + 8; canvas.height = h + 8;
    g.font = `${fs}px "Patrick Hand", "Comic Sans MS", cursive`;
    if (o.bg !== "none") {
      g.fillStyle = "rgba(0,0,0,.55)";
      round(g, 7, 7, w, h, 16); g.fill();
      g.fillStyle = o.bg || "#fffaf0";
      g.strokeStyle = "#24213a"; g.lineWidth = 4;
      round(g, 2, 2, w, h, 16); g.fill(); g.stroke();
    }
    g.fillStyle = o.fg || "#24213a";
    g.textBaseline = "middle"; g.textAlign = "center";
    lines.forEach((l, i) => g.fillText(l, 2 + w / 2, 2 + pad * 0.6 + lh * (i + 0.5)));
    return { w: canvas.width, h: canvas.height };
  }
  function round(g, x, y, w, h, r) {
    g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r);
    g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath();
  }

  /* ---------- Stage ---------- */
  class Stage {
    constructor(el) {
      this.el = el;
      this.id = el.dataset.scene;
      this.view = el.querySelector(".stage-view");
      this.capEl = el.querySelector(".stage-caption");
      this.ui = el.querySelector(".stage-ui");
      this.mounted = false;
      this.userRot = 0;
      this.gen = 0;
      this._input();
      this.ro = new ResizeObserver(() => this.resize());
      this.ro.observe(this.view);
    }
    destroy() {
      this.unmount();
      this.ro.disconnect();
      window.removeEventListener("pointerup", this._up);
      window.removeEventListener("pointercancel", this._cancel);
    }

    _input() {
      let down = false, lastX = 0, sx = 0, sy = 0;
      const v = this.view;
      v.addEventListener("pointerdown", (e) => { down = true; lastX = sx = e.clientX; sy = e.clientY; });
      this._up = (e) => {
        if (!down) return;
        down = false;
        if (Math.hypot(e.clientX - sx, e.clientY - sy) < 7) this._click(e);
      };
      this._cancel = () => (down = false);
      window.addEventListener("pointerup", this._up);
      window.addEventListener("pointercancel", this._cancel);
      v.tabIndex = 0; v.setAttribute("role", "img");
      v.setAttribute("aria-label", "3D model: " + ((v.querySelector(".stage-tag") || {}).textContent || this.id) + ". Arrow keys turn it; the buttons below play it.");
      v.addEventListener("keydown", (e) => { const d = { ArrowLeft: -0.18, ArrowRight: 0.18 }[e.key]; if (d) { e.preventDefault(); this.userRot = Math.max(-1.4, Math.min(1.4, this.userRot + d)); } });
      v.addEventListener("pointermove", (e) => {
        if (down && e.pointerType !== "touch") {
          this.userRot = Math.max(-1.4, Math.min(1.4, this.userRot + (e.clientX - lastX) * 0.008));
          lastX = e.clientX;
        } else if (down) {
          this.userRot = Math.max(-1.4, Math.min(1.4, this.userRot + (e.clientX - lastX) * 0.008));
          lastX = e.clientX;
        }
        if (!down && this.clickables && this.clickables.length) {
          v.style.cursor = this._hit(e) ? "pointer" : "";
        }
      });
    }

    _hit(e) {
      if (!this.mounted) return null;
      const r = this.view.getBoundingClientRect();
      const m = new T.Vector2(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
      this.ray.setFromCamera(m, this.camera);
      const hits = this.ray.intersectObjects(this.clickables.map((c) => c.obj), true);
      if (!hits.length) return null;
      let o = hits[0].object;
      while (o) {
        const c = this.clickables.find((k) => k.obj === o);
        if (c) return c;
        o = o.parent;
      }
      return null;
    }
    _click(e) {
      if (!this.clickables || !this.clickables.length) return;
      const c = this._hit(e);
      if (c) c.fn();
    }

    mount() {
      if (this.mounted || !Kit.defs[this.id]) return;
      const loading = this.view.querySelector(".loading");
      const canvas = document.createElement("canvas");
      let renderer;
      try {
        renderer = new T.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "low-power" });
      } catch (e) {
        if (loading) loading.textContent = "This 3D model needs WebGL. Try another browser 🙈";
        return;
      }
      if (loading) loading.remove();
      this.view.appendChild(canvas);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setClearColor(0x000000, 0);
      this.renderer = renderer;
      this.canvas = canvas;
      this.scene = new T.Scene();
      this.camera = new T.PerspectiveCamera(38, 1.6, 0.1, 400);
      this.root = new T.Group();
      this.scene.add(this.root);
      this.ray = new T.Raycaster();
      this.ray.params.Line = { threshold: 0.05 };
      this.clickables = [];
      this.tweens = [];
      this.ticks = [];
      this.t = 0;
      this.gen++;
      this.camBase = { pos: new T.Vector3(0, 6, 15), look: new T.Vector3(0, 1, 0) };
      this.sway = 0.14;
      this.baseAspect = 1.6;
      this.fitW = 0;

      const night = isDark();
      this.scene.add(new T.HemisphereLight(night ? 0xe4e6ff : 0xffffff, night ? 0x8a7fb0 : 0xffe2c6, night ? 0.72 : 0.66));
      const sun = new T.DirectionalLight(night ? 0xdfe6ff : 0xfff6e8, night ? 0.7 : 0.5);
      sun.position.set(6, 12, 8);
      this.scene.add(sun);

      if (this.ui) this.ui.innerHTML = "";
      this.cap("");
      const ctx = this._ctx();
      try { Kit.defs[this.id](ctx); } catch (err) { console.error("scene " + this.id, err); }
      // the low-poly landscape around it (js/world.js); a scene can opt out with x.world = false
      this.world = null;
      if (Kit.world && ctx.world !== false) {
        try { this.world = Kit.world(this, ctx, ctx.world || {}); } catch (err) { console.error("world " + this.id, err); }
      }
      this.mounted = true;
      Kit.mounted.add(this);
      this.resize();
    }

    unmount() {
      if (!this.mounted) return;
      this.mounted = false;
      this.gen++;
      Kit.mounted.delete(this);
      this.scene.traverse((o) => {
        if (o.geometry) o.geometry.dispose();
        if (o.material) {
          (Array.isArray(o.material) ? o.material : [o.material]).forEach((m) => {
            if (m.map && !m.map.shared) m.map.dispose();
            m.dispose();
          });
        }
      });
      this.renderer.dispose();
      try { this.renderer.forceContextLoss(); } catch (e) {}
      this.canvas.remove();
      this.renderer = this.scene = this.camera = this.root = this.world = null;
      this.tweens = []; this.ticks = []; this.clickables = [];
      if (!this.view.querySelector(".loading")) this.view.insertAdjacentHTML("afterbegin", '<div class="loading">✏️ sketching in 3D…</div>');
    }

    resize() {
      if (!this.mounted) return;
      const w = this.view.clientWidth, h = this.view.clientHeight;
      if (!w || !h) return;
      this.renderer.setSize(w, h, false);
      this.camera.aspect = w / h;
      const { pos, look } = this.camBase;
      let f = Math.max(1, this.baseAspect / this.camera.aspect) ** 0.7;
      if (this.fitW) {
        // keep a scene of width fitW fully in view, however narrow the stage
        const halfH = Math.tan((this.camera.fov * Math.PI) / 360) * this.camera.aspect;
        f = Math.max(0.8, this.fitW / 2 / halfH / pos.distanceTo(look));
      }
      this.camera.position.copy(pos.clone().sub(look).multiplyScalar(f).add(look));
      this.camera.lookAt(look);
      // lift the picture a little so the caption note doesn't cover the model
      this.camera.setViewOffset(w, h, 0, h * 0.07, w, h);
      this.camera.updateProjectionMatrix();
      if (this.world) this.world.layout();
    }

    cap(html) {
      if (!this.capEl) return;
      this.capEl.innerHTML = html || "";
      this.capEl.classList.remove("bump");
      void this.capEl.offsetWidth;
      if (html) this.capEl.classList.add("bump");
    }

    frame(dt) {
      this.t += dt;
      for (let i = this.tweens.length - 1; i >= 0; i--) {
        const tw = this.tweens[i];
        if (tw.delay > 0) { tw.delay -= dt; continue; }
        tw.e += dt;
        const k = Math.min(1, tw.e / tw.d);
        tw.fn(tw.ease(k), k);
        if (k >= 1) { this.tweens.splice(i, 1); tw.res(); }
      }
      this.ticks.forEach((f) => f(dt, this.t));
      const target = this.userRot + (reduced ? 0 : Math.sin(this.t * 0.35) * this.sway);
      this.root.rotation.y += (target - this.root.rotation.y) * Math.min(1, dt * 6);
      this.renderer.render(this.scene, this.camera);
    }

    /* ---------- the API every scene gets ---------- */
    _ctx() {
      const st = this;
      const gen = this.gen;
      const alive = () => st.mounted && st.gen === gen;

      function mat(color, o = {}) {
        return new T.MeshToonMaterial({ color, gradientMap: gradMap(), transparent: !!o.opacity || o.opacity === 0, opacity: o.opacity ?? 1, emissive: o.emissive || 0x000000 });
      }
      function place(m, o) {
        if (o.x !== undefined) m.position.x = o.x;
        if (o.y !== undefined) m.position.y = o.y;
        if (o.z !== undefined) m.position.z = o.z;
        if (o.rx) m.rotation.x = o.rx;
        if (o.ry) m.rotation.y = o.ry;
        if (o.rz) m.rotation.z = o.rz;
        if (o.s !== undefined) m.scale.setScalar(o.s);
        (o.parent || st.root || new T.Group()).add(m); // a late tween after unmount adds to a throwaway group
        return m;
      }
      function mesh(geo, color, o = {}) {
        const m = new T.Mesh(geo, mat(color, o));
        if (o.outline !== false) {
          const e = new T.LineSegments(new T.EdgesGeometry(geo, 28), new T.LineBasicMaterial({ color: INK, transparent: true, opacity: o.opacity ?? 1 }));
          e.raycast = () => {};
          m.add(e);
          m.userData.edge = e;
        }
        return place(m, o);
      }
      function setColor(m, color) {
        m.material.color.setHex(color);
      }
      function setOpacity(obj, a) {
        obj.traverse((o) => {
          if (o.material) {
            o.material.transparent = true;
            o.material.opacity = a;
            o.visible = a > 0.01;
          }
        });
      }

      const ctx = {
        T, C, ease, stage: st, alive, isDark,
        /* the chapter's own colors (see UX.hue in core.js) and any oklch color as a three.js number */
        hue: UX.hue(),
        ok: (L, c, h) => Hue.num(Hue.oklch(L, c, h)),
        vivid: Hue.num(Hue.oklch(0.74, 0.18, UX.hue())), pale: Hue.num(Hue.oklch(0.9, 0.07, UX.hue())), deep: Hue.num(Hue.oklch(0.5, 0.17, UX.hue())),
        hex: (h) => Hue.num(h),
        get root() { return st.root; },
        get scene() { return st.scene; },
        get camera() { return st.camera; },
        mat,
        box: (w, h, d, color, o = {}) => mesh(new T.BoxGeometry(w, h, d), color, o),
        cyl: (rt, rb, h, color, o = {}) => mesh(new T.CylinderGeometry(rt, rb, h, o.seg || 28), color, o),
        cone: (r, h, color, o = {}) => mesh(new T.ConeGeometry(r, h, o.seg || 24), color, o),
        ball: (r, color, o = {}) => mesh(new T.SphereGeometry(r, 22, 16), color, { outline: false, ...o }),
        torus: (r, tube, color, o = {}) => mesh(new T.TorusGeometry(r, tube, 12, 32), color, { outline: false, ...o }),
        mesh,
        group(o = {}) { return place(new T.Group(), o); },
        setColor, setOpacity,
        floor(r = 7, color = C.cream, o = {}) {
          // a two-tier plinth standing on the meadow
          mesh(new T.CylinderGeometry(r + 0.28, r + 0.38, 0.3, 48), isDark() ? 0x241f42 : 0xd9b87a, { y: -0.3, ...o });
          const f = mesh(new T.CylinderGeometry(r, r, 0.35, 48), isDark() ? 0x34305a : color, { y: -0.18, ...o });
          return f;
        },
        label(text, o = {}) {
          const canvas = document.createElement("canvas");
          const tex = new T.CanvasTexture(canvas);
          tex.minFilter = T.LinearFilter;
          const sp = new T.Sprite(new T.SpriteMaterial({ map: tex, transparent: true, depthTest: o.depthTest ?? false }));
          sp.renderOrder = 10;
          const size = o.size || 0.55;
          sp.setText = (t) => {
            const d = drawLabel(canvas, t, o);
            tex.needsUpdate = true;
            sp.scale.set((d.w / d.h) * size * (d.h / 44), size * (d.h / 44), 1);
          };
          sp.setColors = (bg, fg) => { o.bg = bg; o.fg = fg; sp.setText(sp.text); };
          const _set = sp.setText;
          sp.setText = (t) => { sp.text = t; _set(t); };
          sp.setText(text);
          sp.raycast = () => {};
          return place(sp, o);
        },
        line(points, color = INK, o = {}) {
          const g = new T.BufferGeometry().setFromPoints(points.map((p) => new T.Vector3(...p)));
          const m = o.dashed ? new T.LineDashedMaterial({ color, dashSize: 0.25, gapSize: 0.18, transparent: true }) : new T.LineBasicMaterial({ color, transparent: true });
          const l = new T.Line(g, m);
          if (o.dashed) l.computeLineDistances();
          l.setPoints = (pts) => { l.geometry.setFromPoints(pts.map((p) => new T.Vector3(...p))); if (o.dashed) l.computeLineDistances(); };
          return place(l, o);
        },
        tube(points, r, color, o = {}) {
          const curve = new T.CatmullRomCurve3(points.map((p) => new T.Vector3(...p)));
          return mesh(new T.TubeGeometry(curve, 40, r, 8, false), color, { outline: false, ...o });
        },
        /* animation */
        anim(d, fn, o = {}) {
          return new Promise((res) => {
            if (!alive()) return;
            st.tweens.push({ d: Math.max(0.001, d), e: 0, fn, ease: ease[o.ease || "io"], delay: o.delay || 0, res });
          });
        },
        move(obj, to, d = 0.6, o = {}) {
          const from = obj.position.clone();
          const dest = new T.Vector3(to.x ?? from.x, to.y ?? from.y, to.z ?? from.z);
          const arc = o.arc || 0;
          return ctx.anim(d, (k) => {
            obj.position.lerpVectors(from, dest, k);
            if (arc) obj.position.y += Math.sin(k * Math.PI) * arc;
          }, o);
        },
        scaleTo(obj, s, d = 0.5, o = {}) {
          const from = obj.scale.clone();
          const to = typeof s === "number" ? new T.Vector3(s, s, s) : new T.Vector3(s.x, s.y, s.z);
          return ctx.anim(d, (k) => obj.scale.lerpVectors(from, to, k), { ease: "back", ...o });
        },
        spin(obj, to, d = 0.6, o = {}) {
          const f = obj.rotation.clone();
          return ctx.anim(d, (k) => {
            obj.rotation.set(f.x + ((to.x ?? f.x) - f.x) * k, f.y + ((to.y ?? f.y) - f.y) * k, f.z + ((to.z ?? f.z) - f.z) * k);
          }, o);
        },
        fade(obj, a, d = 0.4, o = {}) {
          let from = 1;
          obj.traverse((m) => { if (m.material && m.material.opacity !== undefined) from = m.material.opacity; });
          if (a > 0) obj.visible = true;
          return ctx.anim(d, (k) => setOpacity(obj, from + (a - from) * k), o);
        },
        wait(ms) { return ctx.anim(ms / 1000, () => {}, { ease: "lin" }); },
        tick(fn) { st.ticks.push(fn); },
        cam(x, y, z, ly = 1, lx = 0, lz = 0) {
          st.camBase = { pos: new T.Vector3(x, y, z), look: new T.Vector3(lx, ly, lz) };
          st.resize();
        },
        set sway(v) { st.sway = v; },
        set fit(w) { st.fitW = w; st.resize(); },
        caption: (h) => st.cap(h),
        click(obj, fn) { st.clickables.push({ obj, fn }); },
        /* a button in the stage's bottom bar; sequenced so two stories never overlap */
        btn(label, fn, cls = "") {
          const b = document.createElement("button");
          b.type = "button";
          b.className = "btn " + cls;
          b.innerHTML = label;
          b.addEventListener("click", () => ctx.run(fn, b));
          st.ui.appendChild(b);
          return b;
        },
        busy: false,
        async run(fn, b) {
          if (ctx.busy) return;
          ctx.busy = true;
          const all = Array.from(st.ui.querySelectorAll(".btn"));
          all.forEach((x) => (x.disabled = true));
          try { await fn(b); } catch (e) { console.error(e); }
          ctx.busy = false;
          all.forEach((x) => (x.disabled = false));
        },
        group2(items) { return items; },
        rnd: (a, b) => a + Math.random() * (b - a),
      };
      return ctx;
    }
  }

  /* ---------- lifecycle: mount near the viewport, unmount when far ----------
     The page is hash-routed, so stages come and go: Kit.scan(el) after a view is
     rendered, Kit.clear() before it is replaced. */
  let io = null, looping = false;
  Kit.clear = () => {
    if (io) io.disconnect();
    Kit.stages.forEach((s) => s.destroy());
    Kit.stages = [];
  };
  Kit.scan = (rootEl) => {
    if (!T) {
      rootEl.querySelectorAll(".stage .loading").forEach((l) => (l.textContent = "Couldn't load the 3D library. Check your connection 🙈"));
      return;
    }
    Kit.clear();
    rootEl.querySelectorAll(".stage[data-scene]").forEach((el) => Kit.stages.push(new Stage(el)));
    io = new IntersectionObserver((ents) => {
      ents.forEach((en) => {
        const s = Kit.stages.find((x) => x.el === en.target);
        if (!s) return;
        if (en.isIntersecting) s.mount();
        else s.unmount();
      });
    }, { rootMargin: "250px 0px" });
    Kit.stages.forEach((s) => io.observe(s.el));
    if (!looping) {
      looping = true;
      let last = performance.now();
      const loop = (now) => {
        const dt = Math.min(0.05, (now - last) / 1000);
        last = now;
        Kit.mounted.forEach((s) => s.frame(dt));
        requestAnimationFrame(loop);
      };
      requestAnimationFrame(loop);
    }
  };

  Kit.refreshTheme = () => Kit.stages.forEach((s) => { if (s.mounted) { s.unmount(); s.mount(); } });

})();
