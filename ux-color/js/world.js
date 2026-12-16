/* =========================================================
   World: "Art-supply land", the backdrop every 3D scene stands in.
   - painted behind everything, fixed to the camera: a sky and wavy paint hills in the chapter's own hue,
     a sun that is a color wheel, paper clouds, a rainbow brush stroke and a skyline of colored pencils
   - a ring of art supplies round the scene (pencil trees, crayons, brushes, paint pots, blobs)
   A scene can tune it:  x.world = false  (none)  or  x.world = { trees: 10, rx: 9, rz: 7 }.
   ========================================================= */
(function () {
  const T = window.THREE, Kit = window.Kit;
  if (!T || !Kit) return;
  const INK = 0x24213a, D = 60; // backdrop distance from the camera
  const ok = (L, C, h) => Hue.num(Hue.oklch(L, C, h));
  const rng = (seed) => () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const hash = (s) => { let h = 2166136261; for (const c of String(s)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; };

  function palette(dark, h) {
    return dark
      ? { sky: [ok(0.24, 0.11, 278), ok(0.36, 0.15, 292), ok(0.58, 0.16, h)], hills: [ok(0.5, 0.14, h - 35), ok(0.43, 0.14, h), ok(0.37, 0.13, h + 35)], table: [ok(0.4, 0.12, 288), ok(0.27, 0.09, 282)], cloud: ok(0.66, 0.09, h), line: 0x0d0a1a, wl: 0.72, wc: 0.16, bow: 0.75 }
      : { sky: [ok(0.8, 0.12, h - 25), ok(0.9, 0.07, h), ok(0.96, 0.045, h + 40)], hills: [ok(0.85, 0.11, h - 35), ok(0.8, 0.13, h), ok(0.76, 0.14, h + 35)], table: [ok(0.95, 0.045, h + 20), ok(0.88, 0.075, h + 10)], cloud: 0xffffff, line: INK, wl: 0.78, wc: 0.16, bow: 0.8 };
  }
  function vgrad(geo, stops) {
    const p = geo.attributes.position, col = [], cs = stops.map((c) => new T.Color(c));
    geo.computeBoundingBox();
    const { min, max } = geo.boundingBox;
    for (let i = 0; i < p.count; i++) {
      const f = (1 - (p.getY(i) - min.y) / (max.y - min.y || 1)) * (cs.length - 1), j = Math.min(cs.length - 2, Math.floor(f)), c = cs[j].clone().lerp(cs[j + 1], f - j);
      col.push(c.r, c.g, c.b);
    }
    geo.setAttribute("color", new T.Float32BufferAttribute(col, 3));
    return geo;
  }

  /* ---------- the painted backdrop ---------- */
  function buildBackdrop(grp, P, dark, m, seed, hue) {
    const { Hz, top, bot, W } = m, band = top - Hz, r = rng(seed), anim = { clouds: [], sun: null };
    const basic = (color, o = {}) => new T.MeshBasicMaterial({ color, vertexColors: !!o.vc, depthTest: false, depthWrite: false, side: T.DoubleSide, opacity: o.a ?? 1,
      // see-through, but NOT `transparent`: three.js would then draw it after (= on top of) the models
      ...(o.a !== undefined ? { blending: T.CustomBlending, blendSrc: T.SrcAlphaFactor, blendDst: T.OneMinusSrcAlphaFactor } : {}) });
    const add = (geo, color, ro, x, y, o = {}) => {
      const me = new T.Mesh(geo, basic(color, o));
      me.renderOrder = ro; me.position.set(x, y, o.parent ? 0 : -D);
      (o.parent || grp).add(me);
      return me;
    };
    const shape = (pts, color, ro, x, y, o = {}) => {
      const me = add(new T.ShapeGeometry(new T.Shape(pts.map((p) => new T.Vector2(p[0], p[1])))), color, ro, x, y, o);
      if (o.line !== false) {
        const l = new T.LineLoop(new T.BufferGeometry().setFromPoints(pts.map((p) => new T.Vector3(p[0], p[1], 0))), new T.LineBasicMaterial({ color: P.line, depthTest: false, depthWrite: false }));
        l.renderOrder = ro + 0.1; me.add(l);
      }
      return me;
    };
    add(vgrad(new T.PlaneGeometry(W * 3, band + 2, 1, 2), P.sky), 0xffffff, -40, 0, Hz + band / 2, { vc: true });

    // speckles: paint splatter by day, stars by night
    for (let i = 0; i < (dark ? 46 : 16); i++) add(new T.CircleGeometry(band * (dark ? 0.004 + r() * 0.006 : 0.008 + r() * 0.012), 8), dark ? 0xfff4d0 : ok(0.8, 0.15, r() * 360), -39, (r() - 0.5) * W * 2.6, Hz + band * (0.3 + r() * 0.7), { a: dark ? 0.9 : 0.75 });

    // a rainbow brush stroke
    const side = r() < 0.5 ? -1 : 1, br = Math.min(W * 0.75, band * 1.25);
    [25, 65, 105, 160, 250, 310].forEach((h, i) => { const w = br * 0.05; add(new T.RingGeometry(br - (i + 1) * w, br - i * w + 0.05, 40, 1, 0, Math.PI), ok(dark ? 0.72 : 0.84, dark ? 0.16 : 0.13, h), -38, side * W * 0.42, Hz - band * 0.35, { a: P.bow }); });

    // the sun is a color wheel
    const sr = Math.max(1.2, Math.min(W * 0.085, band * 0.2)), sun = new T.Group();
    sun.position.set(-side * W * 0.42, Hz + band * 0.6, -D); grp.add(sun);
    add(new T.CircleGeometry(sr * 1.3, 28), dark ? ok(0.36, 0.08, hue) : 0xffffff, -37, 0, 0, { parent: sun, a: 0.75 });
    const disc = new T.Group(); sun.add(disc);
    for (let i = 0; i < 12; i++) add(new T.CircleGeometry(sr, 4, (i / 12) * Math.PI * 2, Math.PI / 6 + 0.02), ok(P.wl, P.wc, i * 30), -36, 0, 0, { parent: disc });
    add(new T.RingGeometry(sr * 0.97, sr * 1.04, 36), P.line, -35.8, 0, 0, { parent: sun });
    add(new T.CircleGeometry(sr * 0.36, 20), dark ? 0xf6f0dc : 0xffffff, -35.6, 0, 0, { parent: sun });
    anim.sun = disc;

    // paper clouds
    for (let i = 0; i < 3; i++) {
      const g = new T.Group(), s = band * (0.07 + r() * 0.04);
      g.position.set(-W + (i + r() * 0.6) * W * 0.8, Hz + band * (0.5 + r() * 0.35), -D); grp.add(g);
      const bl = [[0, 0.15, 1], [-1.05, -0.2, 0.7], [1.05, -0.15, 0.75]];
      bl.forEach(([a, b, k]) => add(new T.CircleGeometry(s * k + s * 0.07, 18), P.line, -32, a * s, b * s, { parent: g }));
      bl.forEach(([a, b, k]) => add(new T.CircleGeometry(s * k, 18), P.cloud, -31, a * s, b * s, { parent: g }));
      g.userData.v = 0.25 + r() * 0.3; anim.clouds.push(g);
    }

    // a skyline of colored pencils, in rainbow order
    const n = 15, pw = band * 0.085, x0 = side * W * 0.06 + (side < 0 ? -n * pw * 1.02 : 0), hs = r() * 360;
    for (let i = 0; i < n; i++) {
      const h = band * (0.2 + 0.2 * Math.sin((i / (n - 1)) * Math.PI) + r() * 0.1), c = ok(dark ? 0.52 : 0.74, dark ? 0.13 : 0.16, hs + i * 24), x = x0 + i * pw * 1.02, t = h + pw * 0.95;
      shape([[0, -1], [pw, -1], [pw, h], [0, h]], c, -28, x, Hz);
      add(new T.PlaneGeometry(pw * 0.3, h + 1), ok(dark ? 0.6 : 0.83, 0.13, hs + i * 24), -27.8, x + pw * 0.5, Hz + h / 2 - 0.5);
      shape([[0, h], [pw, h], [pw * 0.5, t]], dark ? 0xa98a66 : 0xf6dcb4, -27.6, x, Hz);
      shape([[pw * 0.32, h + pw * 0.6], [pw * 0.68, h + pw * 0.6], [pw * 0.5, t]], c, -27.5, x, Hz, { line: false });
    }

    // three layers of wavy paint hills
    P.hills.forEach((c, i) => {
      const pts = [], a = band * (0.11 - i * 0.015), y = band * (0.17 - i * 0.07), f = 2 + r() * 1.4, ph = r() * 6;
      for (let k = 0; k <= 48; k++) { const q = k / 48; pts.push([(q - 0.5) * W * 3, y + Math.sin(q * f * 9 + ph) * a + Math.sin(q * f * 17 + ph * 2) * a * 0.3]); }
      pts.push([W * 1.5, -band * 0.3], [-W * 1.5, -band * 0.3]);
      shape(pts, c, -26 + i, 0, Hz);
    });
    add(vgrad(new T.PlaneGeometry(W * 3, Hz - bot + 6, 1, 1), P.table), 0xffffff, -20, 0, (Hz + bot - 6) / 2, { vc: true });
    add(new T.PlaneGeometry(W * 3, band * 0.008), P.line, -19.9, 0, Hz);
    return anim;
  }

  /* ---------- art supplies (also used as props by scenes) ---------- */
  Kit.pencil = function (x, o = {}) {
    const c = o.color ?? x.vivid, h = o.h || 1.6, g = x.group(o);
    x.cyl(0.2, 0.2, h, c, { parent: g, y: h / 2, seg: 6 });
    x.cone(0.2, 0.42, 0xf6dcb4, { parent: g, y: h + 0.21, seg: 6 });
    x.cone(0.075, 0.16, c, { parent: g, y: h + 0.35, seg: 6, outline: false });
    return g;
  };
  Kit.crayon = function (x, o = {}) {
    const c = o.color ?? x.vivid, h = o.h || 1, g = x.group(o);
    x.cyl(0.2, 0.2, h, c, { parent: g, y: h / 2, seg: 14 });
    x.cyl(0.21, 0.21, h * 0.55, 0xfffaf0, { parent: g, y: h * 0.45, seg: 14 });
    x.cone(0.15, 0.3, c, { parent: g, y: h + 0.14, seg: 14 });
    return g;
  };
  Kit.brush = function (x, o = {}) {
    const c = o.color ?? x.vivid, g = x.group(o);
    x.cyl(0.06, 0.09, 1.3, 0xd39a64, { parent: g, y: 0.65, seg: 10 });
    x.cyl(0.11, 0.08, 0.28, 0xc7cbd9, { parent: g, y: 1.42, seg: 12 });
    x.ball(0.14, 0xf3dfb9, { parent: g, y: 1.64 }).scale.set(0.95, 1.1, 0.95);
    x.cone(0.12, 0.36, c, { parent: g, y: 1.86, seg: 12, outline: false });
    return g;
  };
  Kit.pot = function (x, o = {}) {
    const c = o.color ?? x.vivid, g = x.group(o);
    x.cyl(0.4, 0.34, 0.6, 0xfffaf0, { parent: g, y: 0.3 });
    g.paintTop = x.cyl(0.36, 0.36, 0.05, c, { parent: g, y: 0.6 });
    g.drip = x.ball(0.1, c, { parent: g, x: 0.2, y: 0.46, z: 0.34 }); g.drip.scale.set(0.9, 1.9, 0.5);
    g.setPaint = (k) => { x.setColor(g.paintTop, k); x.setColor(g.drip, k); };
    return g;
  };
  Kit.blob = function (x, o = {}) { const g = x.group(o), c = o.color ?? x.vivid; [[0, 0, 0.42], [0.36, 0.14, 0.24], [-0.32, 0.2, 0.2], [0.1, -0.32, 0.22]].forEach(([a, b, r]) => x.cyl(r, r, 0.04, c, { parent: g, x: a, z: b, y: 0.02, outline: false, seg: 16 })); return g; };

  function buildRing(x, dark, o, seed) {
    const r = rng(seed ^ 0x9e3779b9), n = o.trees ?? 15, rx = o.rx ?? 9.4, rz = o.rz ?? 7, g = x.group({}), col = () => ok(dark ? 0.62 : 0.75, 0.16, r() * 360);
    for (let i = 0; i < n; i++) {
      const a = -Math.PI - 0.3 + ((i + 0.2 + r() * 0.6) / n) * (Math.PI + 0.6), k = 1 + r() * 0.28, t = r();
      const p = { parent: g, x: Math.cos(a) * rx * k, z: Math.sin(a) * rz * k, s: 0.9 + r() * 0.5, ry: r() * 6, rz: (r() - 0.5) * 0.22, color: col() };
      if (t < 0.42) Kit.pencil(x, { ...p, h: 1 + r() * 1.5 }); else if (t < 0.6) Kit.crayon(x, p); else if (t < 0.78) Kit.brush(x, p); else Kit.pot(x, { ...p, rz: 0 });
      if (r() < 0.5) { const q = k * 0.84; Kit.blob(x, { parent: g, x: Math.cos(a + 0.12) * rx * q, z: Math.sin(a + 0.12) * rz * q, s: 0.6 + r() * 0.6, ry: r() * 6, color: col() }); }
    }
    return { g, far: rz * 1.3 };
  }

  /* ---------- glue: called by the Stage after a scene is built ---------- */
  Kit.world = function (st, x, o = {}) {
    const dark = x.isDark(), P = palette(dark, x.hue), seed = hash(st.id), ring = o.trees === 0 ? null : buildRing(x, dark, o, seed), far = o.far ?? (ring ? ring.far : 8), grp = new T.Group();
    st.scene.add(st.camera); st.camera.add(grp);
    let anim = null, W = 30;
    const v = new T.Vector3(), toCam = (nx, ny) => { v.set(nx, ny, 0.5).applyMatrix4(st.camera.projectionMatrixInverse); return v.clone().multiplyScalar(D / -v.z); };
    const layout = () => {
      const cam = st.camera; cam.updateMatrixWorld();
      const p = new T.Vector3(0, 0, -far).project(cam), hy = Math.max(-0.2, Math.min(0.6, p.y + 0.03));
      const Hz = toCam(0, hy).y, top = toCam(0, 1).y, bot = toCam(0, -1).y; W = toCam(1, hy).x;
      grp.children.slice().forEach((c) => { grp.remove(c); c.traverse((q) => { if (q.geometry) q.geometry.dispose(); if (q.material) q.material.dispose(); }); });
      anim = buildBackdrop(grp, P, dark, { Hz, top, bot, W }, seed, x.hue);
    };
    x.tick((dt, t) => {
      if (!anim) return;
      grp.position.x = -st.root.rotation.y * D * 0.22; // a little parallax as the scene sways
      anim.clouds.forEach((c) => { c.position.x += c.userData.v * dt; if (c.position.x > W * 1.4) c.position.x = -W * 1.4; });
      anim.sun.rotation.z = t * 0.1;
    });
    return { layout };
  };
})();
