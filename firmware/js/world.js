/* =========================================================
   World: the low-poly landscape every 3D scene stands in.
   - a painted backdrop fixed to the camera: sky, sun (light theme) or moon + stars
     (dark theme), drifting clouds, snowy mountains, green hills, a little city skyline
     and the meadow. It is drawn first (no depth test), so the scene always sits in front.
   - a ring of low-poly trees, bushes and giant electronic parts (LEDs, capacitors, resistors,
     tiny chips) around the scene, in the scene itself (it sways with it).
   The horizon is placed just behind the farthest tree, so the trees stand on the meadow.
   A scene can tune it:  x.world = false  (none)  or  x.world = { trees: 10, rx: 9, rz: 7 }.
   ========================================================= */
(function () {
  const T = window.THREE;
  const Kit = window.Kit;
  if (!T || !Kit) return;
  const INK = 0x24213a;
  const D = 60; // backdrop distance from the camera

  const rng = (seed) => () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const hash = (s) => { let h = 2166136261; for (const c of String(s)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; };
  const mix = (a, b, k) => new T.Color(a).lerp(new T.Color(b), k).getHex();

  /** a faceted (flat-shaded) copy of a geometry; jitter nudges each corner a little
      (corners at the same spot move together, so no cracks open) */
  Kit.lowpoly = function (geo, jitter = 0, rand = Math.random) {
    if (jitter) {
      const p = geo.attributes.position, seen = new Map();
      for (let i = 0; i < p.count; i++) {
        const k = `${p.getX(i).toFixed(3)},${p.getY(i).toFixed(3)},${p.getZ(i).toFixed(3)}`;
        let d = seen.get(k);
        if (!d) { d = [(rand() - 0.5) * jitter, (rand() - 0.5) * jitter, (rand() - 0.5) * jitter]; seen.set(k, d); }
        p.setXYZ(i, p.getX(i) + d[0], p.getY(i) + d[1], p.getZ(i) + d[2]);
      }
    }
    const g = geo.index ? geo.toNonIndexed() : geo;
    if (g !== geo) geo.dispose();
    g.computeVertexNormals();
    return g;
  };

  const PAL = {
    light: {
      sky: [0x2aa8ff, 0xa9e8ff, 0xfff1bf], meadow: [0x5fdca0, 0x17a37a], hill: [0x45c98f, 0x2db68a],
      mount: [0xff9ecb, 0xffb86b, 0x8f9bff], snow: 0xffffff, cloud: 0xffffff, cloudGlow: 0x9a9aa6,
      city: [0x27423f, 0x1f5a50, 0x343a5e, 0x274b6b], win: 0xffd86b, winOn: 0xffd86b,
      pine: [0x14966e, 0x27b384], leaf: [0xff8a3d, 0xff6fb0, 0xffd23f], trunk: 0x9a6a43, rock: 0xb9c6c2,
      flower: [0xff5fa2, 0xffd21f, 0xffffff, 0x7a5cff], isle: 0x22302f, pin: 0xe3e6ea,
    },
    dark: {
      sky: [0x020d24, 0x0a3554, 0x1a7a74], meadow: [0x0e5244, 0x05302a], hill: [0x17594f, 0x114a48],
      mount: [0x274a86, 0x1f3f70, 0x4a3a80], snow: 0xbfeee2, cloud: 0x2f6a80, cloudGlow: 0x123848,
      city: [0x0d2624, 0x123630, 0x1a2444, 0x10304a], win: 0x1c3a38, winOn: 0x6effc4,
      pine: [0x118062, 0x1a9a76], leaf: [0xc4663a, 0xb0508c, 0xc9a03a], trunk: 0x6a4a35, rock: 0x4f7470,
      flower: [0xff7ab8, 0xffd86b, 0x8ffff0, 0xb59aff], isle: 0x0c1f1e, pin: 0xa9c4be,
    },
  };

  /* ---------- the backdrop (sky, sun/moon, clouds, mountains, city, meadow) ---------- */
  function bmat(color, o = {}) {
    const m = o.lit
      ? new T.MeshLambertMaterial({ color, emissive: new T.Color(o.glow ?? 0x000000) })
      : new T.MeshBasicMaterial({ color, vertexColors: !!o.vc });
    m.depthTest = false;
    m.depthWrite = false;
    return m;
  }
  function vgrad(geo, stops) {
    // colour a PlaneGeometry top → bottom through the given colour stops
    const p = geo.attributes.position, col = [];
    geo.computeBoundingBox();
    const { min, max } = geo.boundingBox;
    const cs = stops.map((c) => new T.Color(c));
    for (let i = 0; i < p.count; i++) {
      const k = 1 - (p.getY(i) - min.y) / (max.y - min.y || 1); // 0 top … 1 bottom
      const f = k * (cs.length - 1), j = Math.min(cs.length - 2, Math.floor(f));
      const c = cs[j].clone().lerp(cs[j + 1], f - j);
      col.push(c.r, c.g, c.b);
    }
    geo.setAttribute("color", new T.Float32BufferAttribute(col, 3));
    return geo;
  }

  function buildBackdrop(st, grp, P, dark, metrics, seed) {
    const { Hz, top, bot, W } = metrics;
    const band = top - Hz;
    const r = rng(seed);
    const add = (geo, color, ro, x, y, o = {}) => {
      const m = new T.Mesh(geo, bmat(color, o));
      m.renderOrder = ro;
      m.position.set(x, y, -D + (o.z || 0));
      if (o.sy) m.scale.y = o.sy;
      if (o.line !== undefined) {
        const e = new T.LineSegments(new T.EdgesGeometry(geo, 25), new T.LineBasicMaterial({ color: mix(INK, color, o.line), depthTest: false, depthWrite: false }));
        e.renderOrder = ro + 0.5;
        m.add(e);
      }
      (o.parent || grp).add(m);
      return m;
    };
    const anim = { clouds: [], rays: null, stars: null };

    // sky
    add(vgrad(new T.PlaneGeometry(W * 3, band + 2, 1, 2), P.sky), 0xffffff, -40, 0, Hz + band / 2, { vc: true });

    // stars (night)
    if (dark) {
      const pts = [];
      for (let i = 0; i < 70; i++) pts.push((r() - 0.5) * W * 2.6, Hz + band * (0.25 + r() * 0.8), -D);
      const g = new T.BufferGeometry();
      g.setAttribute("position", new T.Float32BufferAttribute(pts, 3));
      const big = new T.Points(g, new T.PointsMaterial({ color: 0xfff7d6, size: 2.4, sizeAttenuation: false, depthTest: false, depthWrite: false }));
      big.renderOrder = -39;
      grp.add(big);
      anim.stars = big;
    }

    // sun or moon, up and to the right
    const sr = Math.max(1.2, Math.min(W * 0.07, band * 0.2));
    const sx = W * 0.36, sy = Hz + band * 0.58;
    if (!dark) {
      add(new T.CircleGeometry(sr * 1.9, 20), 0xd5efff, -38, sx, sy);
      add(new T.CircleGeometry(sr * 1.45, 20), 0xfff3c2, -37.5, sx, sy);
      const rays = new T.Group();
      rays.position.set(sx, sy, -D);
      grp.add(rays);
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2;
        const c = add(Kit.lowpoly(new T.ConeGeometry(sr * 0.22, sr * 0.55, 4)), i % 2 ? 0xffb12e : 0xffcf3a, -37, Math.cos(a) * sr * 1.28, Math.sin(a) * sr * 1.28, { parent: rays, z: D });
        c.rotation.z = a - Math.PI / 2;
      }
      anim.rays = rays;
      add(Kit.lowpoly(new T.IcosahedronGeometry(sr, 1), 0, r), 0xffd23f, -36, sx, sy, { lit: true, glow: 0xb07a00, line: 0.7 });
    } else {
      add(new T.CircleGeometry(sr * 1.9, 20), 0x2a2860, -38, sx, sy);
      add(new T.CircleGeometry(sr * 1.4, 20), 0x3a3a7a, -37.5, sx, sy);
      const moon = add(Kit.lowpoly(new T.IcosahedronGeometry(sr, 1), sr * 0.08, r), 0xf4efd0, -36, sx, sy, { lit: true, glow: 0x8a8466, line: 0.65 });
      [[-0.35, 0.3, 0.28], [0.3, -0.2, 0.22], [0.05, -0.5, 0.16], [0.4, 0.4, 0.13]].forEach(([cx, cy, cr]) =>
        add(Kit.lowpoly(new T.CircleGeometry(sr * cr, 6)), 0xd5cfae, -35.5, cx * sr, cy * sr, { parent: moon, z: D + sr }));
    }

    // clouds
    const nc = dark ? 3 : 4;
    for (let i = 0; i < nc; i++) {
      const cg = new T.Group();
      cg.position.set(-W * 1.2 + (i + r() * 0.6) * ((W * 2.4) / nc), Hz + band * (0.45 + r() * 0.4), -D);
      const s = band * (0.07 + r() * 0.05);
      [[0, 0, 1], [-1.1, -0.25, 0.75], [1.1, -0.2, 0.8], [0.45, 0.4, 0.7]].forEach(([dx, dy, k]) =>
        add(Kit.lowpoly(new T.IcosahedronGeometry(s * k * 1.2, 0), 0, r), P.cloud, -30, dx * s, dy * s, { parent: cg, z: D, lit: true, glow: P.cloudGlow, sy: 0.75 }));
      cg.userData.v = (0.25 + r() * 0.35) * (r() < 0.5 ? 1 : -1);
      grp.add(cg);
      anim.clouds.push(cg);
    }

    // chips floating in the sky like small airships
    anim.isles = [];
    [[-0.62, 0.62, 1], [0.08, 0.76, 0.7], [-0.2, 0.46, 0.5]].forEach(([fx, fy, k], i) => {
      const g = new T.Group(), s = Math.min(band * 0.13, W * 0.07) * k;
      g.position.set(W * fx, Hz + band * fy, -D);
      for (let q = 0; q < 5; q++) [-1, 1].forEach((sd) => add(new T.BoxGeometry(s * 0.16, s * 0.62, s * 0.1), P.pin, -29, (q - 2) * s * 0.46, sd * s * 0.72, { parent: g, z: D }));
      add(new T.BoxGeometry(s * 2.5, s * 1.3, s * 0.4), P.isle, -28.8, 0, 0, { parent: g, z: D, lit: true, glow: mix(P.isle, 0x000000, 0.4), line: 0.6 });
      const led = add(new T.CircleGeometry(s * 0.2, 12), [0x5dff9b, 0xff5fa2, 0xffd21f][i], -28.5, s * 0.85, s * 0.3, { parent: g, z: D + s * 0.22 });
      [-1, 1].forEach((sd) => add(new T.CircleGeometry(s * 0.12, 10), 0xffffff, -28.5, sd * s * 0.3 - s * 0.2, s * 0.08, { parent: g, z: D + s * 0.22 }));
      add(new T.PlaneGeometry(s * 0.5, s * 0.09), 0xffffff, -28.5, -s * 0.2, -s * 0.24, { parent: g, z: D + s * 0.22 });
      g.userData = { y: g.position.y, a: s * 0.14, p: i * 2, led };
      grp.add(g);
      anim.isles.push(g);
    });

    // far mountains with snow caps
    const nm = 9;
    for (let i = 0; i < nm; i++) {
      const h = band * (0.42 + r() * 0.42);
      const rad = h * (0.85 + r() * 0.5);
      const x = -W * 1.35 + (i + r() * 0.5) * ((W * 2.7) / nm);
      const col = P.mount[i % P.mount.length];
      const seg = 5 + Math.floor(r() * 3);
      const m = add(Kit.lowpoly(new T.ConeGeometry(rad, h, seg, 2), h * 0.08, r), col, -26 + (i % 2) * 0.2, x, Hz + h / 2 - h * 0.08, { lit: true, glow: mix(col, 0x000000, 0.55), line: 0.75 });
      m.rotation.y = r() * Math.PI;
      if (h > band * 0.6) {
        const ch = h * 0.3;
        const cap = add(Kit.lowpoly(new T.ConeGeometry(rad * 0.3 * 1.08, ch, seg)), P.snow, -25.5 + (i % 2) * 0.2, 0, h / 2 - ch / 2 + 0.02, { parent: m, z: D, lit: true, glow: 0x777788 });
        cap.rotation.y = 0;
      }
    }

    // rolling hills
    for (let i = 0; i < 8; i++) {
      const rad = band * (0.32 + r() * 0.3);
      const x = -W * 1.3 + (i + r() * 0.6) * ((W * 2.6) / 8);
      add(Kit.lowpoly(new T.IcosahedronGeometry(rad, 1), rad * 0.06, r), P.hill[i % 2], -24, x, Hz - rad * 0.55, { lit: true, glow: mix(P.hill[i % 2], 0x000000, 0.6), sy: 0.55 });
    }

    // a little city skyline on the left
    const cx0 = -W * 0.72, cx1 = -W * 0.18;
    let x = cx0;
    let k = 0;
    while (x < cx1) {
      const bw = band * (0.1 + r() * 0.07);
      const bh = band * (0.16 + r() * 0.38) * (1 - Math.abs((x - (cx0 + cx1) / 2) / (cx1 - cx0)) * 0.8);
      const col = P.city[k % P.city.length];
      const b = add(new T.BoxGeometry(bw, bh, bw * 0.6), col, -23, x + bw / 2, Hz + bh / 2 - band * 0.03, { lit: true, glow: mix(col, 0x000000, 0.45), line: 0.55 });
      const cols = 2, rows = Math.max(1, Math.floor(bh / (band * 0.08)));
      for (let rr = 0; rr < rows; rr++) for (let c = 0; c < cols; c++) {
        const on = !dark || r() < 0.65;
        add(new T.PlaneGeometry(bw * 0.22, band * 0.035), on ? P.winOn : P.win, -22.5, (c - 0.5) * bw * 0.42, bh / 2 - band * 0.05 - rr * band * 0.075, { parent: b, z: D + bw * 0.31 });
      }
      if (k % 3 === 1) {
        // a few pointy roofs
        for (let q = -1; q <= 1; q++) add(new T.BoxGeometry(bw * 0.22, band * 0.04, bw * 0.3), col, -22.9, q * bw * 0.36, bh / 2 + band * 0.02, { parent: b, z: D, lit: true, glow: mix(col, 0x000000, 0.45) });
        const rf = add(Kit.lowpoly(new T.ConeGeometry(bw * 0.42, band * 0.16, 6)), dark ? 0x7a4fc4 : 0xf72c79, -22.8, 0, bh / 2 + band * 0.1, { parent: b, z: D, lit: true, glow: dark ? 0x2a1a50 : 0x6a1035, line: 0.6 });
        rf.rotation.y = 0.4;
      } else if (bh > band * 0.42) {
        add(new T.CylinderGeometry(band * 0.006, band * 0.006, band * 0.14, 4), 0x6b6880, -23, 0, bh / 2 + band * 0.07, { parent: b, z: D });
        const tip = add(new T.SphereGeometry(band * 0.016, 6, 4), 0xff4757, -22.6, 0, bh / 2 + band * 0.145, { parent: b, z: D });
        anim.tip = tip;
      }
      x += bw * (1.02 + r() * 0.25);
      k++;
    }

    // the meadow, from the horizon down past the bottom edge
    add(vgrad(new T.PlaneGeometry(W * 3, Hz - bot + 6, 1, 1), P.meadow), 0xffffff, -20, 0, (Hz + bot - 6) / 2, { vc: true });
    return anim;
  }

  /* ---------- the tree ring (lives in the scene, sways with it) ---------- */
  function buildTrees(x, P, o, seed) {
    const r = rng(seed ^ 0x9e3779b9);
    const n = o.trees ?? 16;
    const rx = o.rx ?? 9.6, rz = o.rz ?? 7.4;
    const g = x.group({});
    const shadowGeo = new T.CircleGeometry(1, 14);
    const shadowMat = new T.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.14, depthWrite: false });
    const shadow = (px, pz, s) => { const m = new T.Mesh(shadowGeo, shadowMat); m.rotation.x = -Math.PI / 2; m.position.set(px, 0.02, pz); m.scale.setScalar(s); g.add(m); };
    const lp = (geo, j = 0) => Kit.lowpoly(geo, j, r);
    const pine = (px, pz, s) => {
      const t = x.group({ parent: g, x: px, z: pz, s, ry: r() * 6 });
      x.mesh(lp(new T.CylinderGeometry(0.1, 0.14, 0.6, 5)), P.trunk, { parent: t, y: 0.3 });
      x.mesh(lp(new T.ConeGeometry(0.75, 1.1, 6), 0.08), P.pine[0], { parent: t, y: 1.0 });
      x.mesh(lp(new T.ConeGeometry(0.58, 0.95, 6), 0.06), P.pine[1], { parent: t, y: 1.55 });
      x.mesh(lp(new T.ConeGeometry(0.38, 0.75, 6), 0.04), P.pine[0], { parent: t, y: 2.05 });
      shadow(px, pz, 0.8 * s);
    };
    const round = (px, pz, s) => {
      const t = x.group({ parent: g, x: px, z: pz, s, ry: r() * 6 });
      x.mesh(lp(new T.CylinderGeometry(0.1, 0.15, 0.9, 5)), P.trunk, { parent: t, y: 0.45 });
      const c = P.leaf[Math.floor(r() * P.leaf.length)];
      x.mesh(lp(new T.IcosahedronGeometry(0.72, 0), 0.12), c, { parent: t, y: 1.35 });
      x.mesh(lp(new T.IcosahedronGeometry(0.45, 0), 0.08), mix(c, 0xffffff, 0.15), { parent: t, x: 0.35, y: 1.75, z: 0.1 });
      shadow(px, pz, 0.85 * s);
    };
    const bush = (px, pz, s) => {
      const c = P.leaf[Math.floor(r() * P.leaf.length)];
      x.mesh(lp(new T.IcosahedronGeometry(0.42, 0), 0.08), c, { parent: g, x: px, y: 0.25, z: pz, s });
      x.mesh(lp(new T.IcosahedronGeometry(0.3, 0), 0.06), c, { parent: g, x: px + 0.35 * s, y: 0.18, z: pz + 0.1, s });
    };
    const rock = (px, pz, s) => x.mesh(lp(new T.DodecahedronGeometry(0.28, 0), 0.08), P.rock, { parent: g, x: px, y: 0.12, z: pz, s, ry: r() * 6 });
    const leg = (t, px, h) => x.mesh(new T.CylinderGeometry(0.04, 0.04, h, 5), P.pin, { parent: t, x: px, y: h / 2, outline: false });
    /* giant parts growing among the trees: 0 LED, 1 capacitor, 2 resistor, 3 little chip */
    const part = (px, pz, s, kind) => {
      const t = x.group({ parent: g, x: px, z: pz, s, ry: (r() - 0.5) * 1.2 });
      if (kind === 0) {
        const c = [0xff4f7a, 0x46e08a, 0xffd21f, 0x59b7ff][Math.floor(r() * 4)];
        leg(t, -0.14, 0.9); leg(t, 0.14, 0.75);
        x.mesh(new T.CylinderGeometry(0.4, 0.4, 0.12, 14), c, { parent: t, y: 0.92 });
        const b = x.mesh(new T.CylinderGeometry(0.32, 0.32, 0.5, 14), c, { parent: t, y: 1.2, emissive: c });
        const d = x.mesh(new T.SphereGeometry(0.32, 12, 8, 0, 6.3, 0, 1.57), c, { parent: t, y: 1.45, outline: false, emissive: c });
        const ph = r() * 6; x.tick((dt, tt) => { const k = Math.sin(tt * 1.6 + ph) > 0 ? 0.55 : 0.05; b.material.emissiveIntensity = d.material.emissiveIntensity = k; });
      } else if (kind === 1) {
        leg(t, -0.12, 0.3); leg(t, 0.12, 0.3);
        x.mesh(new T.CylinderGeometry(0.36, 0.36, 1.1, 14), [0x2c57d6, 0x27423f, 0x7a3cc8][Math.floor(r() * 3)], { parent: t, y: 0.8 });
        x.mesh(new T.CylinderGeometry(0.365, 0.365, 0.9, 14, 1, true, 0.3, 0.7), 0xe9edf2, { parent: t, y: 0.8, outline: false });
        x.mesh(new T.CylinderGeometry(0.3, 0.3, 0.04, 14), 0xe9edf2, { parent: t, y: 1.36 });
      } else if (kind === 2) {
        leg(t, -0.55, 0.75); leg(t, 0.55, 0.75);
        const b = x.group({ parent: t, y: 0.78, rz: Math.PI / 2 });
        x.mesh(new T.CylinderGeometry(0.2, 0.2, 0.95, 12), 0xf0d2a0, { parent: b });
        [[-0.28, 0xa0522d], [-0.08, 0x1b1726], [0.12, 0xff3d3d], [0.34, 0xffc23d]].forEach(([y, c]) => x.mesh(new T.CylinderGeometry(0.21, 0.21, 0.09, 12), c, { parent: b, y, outline: false }));
      } else {
        x.mesh(new T.BoxGeometry(0.9, 0.22, 0.9), P.isle, { parent: t, y: 0.4 });
        for (let q = 0; q < 4; q++) [-1, 1].forEach((sd) => { x.mesh(new T.BoxGeometry(0.1, 0.36, 0.08), P.pin, { parent: t, x: (q - 1.5) * 0.22, y: 0.2, z: sd * 0.5, outline: false }); });
        x.mesh(new T.CylinderGeometry(0.07, 0.07, 0.02, 10), P.pin, { parent: t, x: -0.3, y: 0.52, z: -0.3, outline: false });
      }
      shadow(px, pz, 0.6 * s);
    };
    const flowers = (px, pz) => {
      for (let i = 0; i < 4; i++) {
        const fx = px + (r() - 0.5) * 0.8, fz = pz + (r() - 0.5) * 0.8;
        x.mesh(new T.CylinderGeometry(0.015, 0.015, 0.22, 3), 0x3f9a4a, { parent: g, x: fx, y: 0.11, z: fz, outline: false });
        x.mesh(lp(new T.IcosahedronGeometry(0.07, 0)), P.flower[Math.floor(r() * P.flower.length)], { parent: g, x: fx, y: 0.24, z: fz, outline: false });
      }
    };
    // spread round the back and the sides (never in front of the scene)
    const a0 = -Math.PI - 0.32, a1 = 0.32;
    for (let i = 0; i < n; i++) {
      const a = a0 + ((i + 0.2 + r() * 0.6) / n) * (a1 - a0);
      const k = 1 + r() * 0.28;
      const px = Math.cos(a) * rx * k, pz = Math.sin(a) * rz * k;
      const s = 0.85 + r() * 0.45;
      const t = r();
      if (i % 2) part(px, pz, s * 1.15, Math.floor(r() * 4));
      else if (t < 0.5) pine(px, pz, s);
      else if (t < 0.85) round(px, pz, s);
      else bush(px, pz, s);
      if (r() < 0.45) {
        const b = a + (r() - 0.5) * 0.25, kk = k * (0.86 + r() * 0.08);
        const qx = Math.cos(b) * rx * kk, qz = Math.sin(b) * rz * kk;
        r() < 0.5 ? flowers(qx, qz) : rock(qx, qz, 0.7 + r() * 0.7);
      }
    }
    return { g, far: rz * 1.3 };
  }

  /* ---------- glue: called by the Stage after a scene is built ---------- */
  Kit.world = function (st, x, o = {}) {
    const dark = x.isDark();
    const P = dark ? PAL.dark : PAL.light;
    const seed = hash(st.id);
    const trees = o.trees === 0 ? null : buildTrees(x, P, o, seed);
    const far = o.far ?? (trees ? trees.far : 8);
    const grp = new T.Group();
    st.scene.add(st.camera);
    st.camera.add(grp);
    let anim = null, W = 30;
    const v = new T.Vector3();
    const toCam = (nx, ny) => { v.set(nx, ny, 0.5).applyMatrix4(st.camera.projectionMatrixInverse); return v.clone().multiplyScalar(D / -v.z); };

    const layout = () => {
      const cam = st.camera;
      cam.updateMatrixWorld();
      // horizon: just behind the farthest tree, but leave room for the sky
      const p = new T.Vector3(0, 0, -far).project(cam);
      const hy = Math.max(-0.2, Math.min(0.6, p.y + 0.03));
      const Hz = toCam(0, hy).y, top = toCam(0, 1).y, bot = toCam(0, -1).y;
      W = toCam(1, hy).x;
      grp.children.slice().forEach((c) => { grp.remove(c); Kit.kill(c); });
      anim = buildBackdrop(st, grp, P, dark, { Hz, top, bot, W }, seed);
    };

    x.tick((dt, t) => {
      if (!anim) return;
      // a little parallax as the scene sways
      grp.position.x = -st.root.rotation.y * D * 0.22;
      anim.clouds.forEach((c) => {
        c.position.x += c.userData.v * dt;
        if (c.position.x > W * 1.4) c.position.x = -W * 1.4;
        if (c.position.x < -W * 1.4) c.position.x = W * 1.4;
      });
      anim.isles.forEach((g) => { g.position.y = g.userData.y + Math.sin(t * 0.7 + g.userData.p) * g.userData.a; g.userData.led.visible = Math.sin(t * 2.4 + g.userData.p) > 0; });
      if (anim.rays) anim.rays.rotation.z = t * 0.12;
      if (anim.stars) anim.stars.material.size = 2.2 + Math.sin(t * 2.2) * 0.6;
      if (anim.tip) anim.tip.visible = Math.sin(t * 3) > -0.3;
    });
    return { layout };
  };
})();
