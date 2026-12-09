/* A small three.js (r128) "tabletop diorama" engine for the Tech Blog Stories chapter.
   One meadow board in a low-poly landscape (lake, sea coast, data center, city, trees, mountains, clouds,
   sunset sky; night follows the site theme); each story builds its own pieces on it (servers, databases,
   houses, people…), then sends glowing packets between them, step by step.
   Usage: const D = SD.diorama(stageEl); D.clear(); D.node("db", "db", 10, 0, "🗄️ DB"); await D.send("app", "db"); */
(function () {
  const hasGL = () => { try { const c = document.createElement("canvas"); return !!(window.WebGLRenderingContext && (c.getContext("webgl") || c.getContext("experimental-webgl"))); } catch (e) { return false; } };

  SD.diorama = function (stage) {
    if (!window.THREE || !hasGL()) return null;
    const T = THREE;
    const HEX = { yellow: 0xffd43b, red: 0xff6b6b, green: 0x51cf66, teal: 0x3bc9db, purple: 0x9775fa, pink: 0xf783ac, orange: 0xffa94d, blue: 0x4dabf7, gray: 0xadb5bd, white: 0xf8f9fa, dark: 0x343a40, cream: 0xfff3bf, ink: 0x1f2430 };
    const hx = (c) => (typeof c === "string" ? (HEX[c] != null ? HEX[c] : 0xadb5bd) : c);
    const C = (c) => new T.Color(hx(c)).convertSRGBToLinear();
    const v3 = (x, y, z) => new T.Vector3(x, y, z);
    const GRAY = C(0x80868e), BLACK = new T.Color(0, 0, 0);

    let renderer, scene, camera, controls, glowTex, hemi, sun, topMat, edgeMat, fly = null, forced = null, nightK = 1, labelsOn = true;
    let root, nodes = {}, packets = [], pops = [], hooks = [], leds = [], wins = [], tags = [];

    /* ---------- labels: canvas sprites that stay readable at any zoom ---------- */
    function labelTexture(text, o = {}) {
      const fs = o.small ? 34 : 44, pad = 18, c = document.createElement("canvas"), ctx = c.getContext("2d");
      const font = `${fs}px "Patrick Hand", "Comic Sans MS", cursive`;
      ctx.font = font;
      const tw = Math.ceil(ctx.measureText(text).width);
      c.width = tw + pad * 2; c.height = fs + 26; ctx.font = font;
      const r = 14, w = c.width - 4, h = c.height - 4;
      ctx.fillStyle = o.bg || "#fffdf6"; ctx.strokeStyle = "#1f2430"; ctx.lineWidth = 3.5;
      ctx.beginPath(); ctx.moveTo(2 + r, 2); ctx.lineTo(2 + w - r, 2); ctx.quadraticCurveTo(2 + w, 2, 2 + w, 2 + r); ctx.lineTo(2 + w, 2 + h - r); ctx.quadraticCurveTo(2 + w, 2 + h, 2 + w - r, 2 + h);
      ctx.lineTo(2 + r, 2 + h); ctx.quadraticCurveTo(2, 2 + h, 2, 2 + h - r); ctx.lineTo(2, 2 + r); ctx.quadraticCurveTo(2, 2, 2 + r, 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = o.fg || "#1f2430"; ctx.textBaseline = "middle"; ctx.textAlign = "center"; ctx.fillText(text, c.width / 2, c.height / 2 + 2);
      const t = new T.CanvasTexture(c); t.minFilter = T.LinearFilter; t.encoding = T.sRGBEncoding;
      return { t, aspect: c.width / c.height };
    }
    function makeLabel(text, o = {}) {
      const { t, aspect } = labelTexture(text, o);
      const s = new T.Sprite(new T.SpriteMaterial({ map: t, depthTest: false, transparent: true, sizeAttenuation: false, toneMapped: false }));
      const a0 = stage.clientWidth / Math.max(1, stage.clientHeight); // portrait phones get smaller labels
      const H = (o.small ? 0.03 : 0.038) * (o.scale || 1) * SD.clamp(a0 * 0.85, 0.55, 1);
      s.scale.set(H * aspect, H, 1); s.renderOrder = 10; s.userData.o = o;
      return s;
    }
    function relabel(s, text) { const { t, aspect } = labelTexture(text, s.userData.o); s.material.map.dispose(); s.material.map = t; s.material.needsUpdate = true; const H = s.scale.y; s.scale.set(H * aspect, H, 1); }

    /* ---------- materials & geometry ---------- */
    function std(c, o = {}) {
      const m = new T.MeshStandardMaterial({ color: C(c), roughness: o.rough != null ? o.rough : 0.7, metalness: o.metal || 0, flatShading: !!o.flat });
      if (o.opacity != null) { m.transparent = true; m.opacity = o.opacity; m.depthWrite = o.opacity > 0.6; }
      if (o.em != null) { m.emissive = C(o.em); m.emissiveIntensity = o.ei != null ? o.ei : 1; }
      if (o.side) m.side = o.side;
      return m;
    }
    const GEO = {};
    const geo = (key, fn) => GEO[key] || (GEO[key] = fn());
    function rbox(w, h, d, r = 0.15) {
      return geo(`rb${w}_${h}_${d}_${r}`, () => {
        r = Math.max(0.01, Math.min(r, w / 2 - 0.02, h / 2 - 0.02, d / 2 - 0.02));
        const iw = w - 2 * r, ih = h - 2 * r, s = new T.Shape();
        s.moveTo(-iw / 2, -ih / 2); s.lineTo(iw / 2, -ih / 2); s.lineTo(iw / 2, ih / 2); s.lineTo(-iw / 2, ih / 2); s.lineTo(-iw / 2, -ih / 2);
        const g = new T.ExtrudeGeometry(s, { depth: Math.max(0.01, d - 2 * r), bevelEnabled: true, bevelThickness: r, bevelSize: r, bevelSegments: 2, curveSegments: 2, steps: 1 });
        g.translate(0, 0, -(d - 2 * r) / 2);
        return g;
      });
    }
    function prism(w, h, d) {
      return geo(`pr${w}_${h}_${d}`, () => { const s = new T.Shape(); s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(0, h); s.lineTo(-w / 2, 0); const g = new T.ExtrudeGeometry(s, { depth: d, bevelEnabled: false }); g.translate(0, 0, -d / 2); return g; });
    }
    const box = (w, h, d) => geo(`bx${w}_${h}_${d}`, () => new T.BoxGeometry(w, h, d));
    const cyl = (rt, rb, h, s = 18) => geo(`cy${rt}_${rb}_${h}_${s}`, () => new T.CylinderGeometry(rt, rb, h, s));
    const sph = (r, ws = 16, hs = 12) => geo(`sp${r}_${ws}_${hs}`, () => new T.SphereGeometry(r, ws, hs));
    /* a prism standing on y=0 that is exactly 1 tall, so scale.y = height */
    const hexCol = (r) => geo(`hx${r}`, () => { const g = new T.CylinderGeometry(r, r, 1, 6); g.translate(0, 0.5, 0); return g; });
    const boxCol = (w) => geo(`bc${w}`, () => { const g = new T.BoxGeometry(w, 1, w); g.translate(0, 0.5, 0); return g; });
    function part(g, c, parent, pos = [0, 0, 0], o = {}) {
      const m = new T.Mesh(g, std(c, o));
      m.position.set(pos[0], pos[1], pos[2]);
      if (o.rot) m.rotation.set(o.rot[0], o.rot[1], o.rot[2]);
      if (o.scale) m.scale.set(o.scale[0], o.scale[1], o.scale[2]);
      m.castShadow = o.shadow !== false; m.receiveShadow = true;
      parent.add(m); return m;
    }
    const led = (parent, pos, c) => { const m = part(box(0.3, 0.07, 0.05), c, parent, pos, { em: c, ei: 1, shadow: false }); m.userData.led = Math.random() * 6; leds.push(m); return m; };
    const pane = (parent, pos, w = 0.5, h = 0.55, rotY = 0) => { const m = part(box(w, h, 0.05), 0xfff3bf, parent, pos, { em: 0xffd66b, ei: 0.15, shadow: false, rot: [0, rotY, 0] }); wins.push(m); return m; };

    /* ---------- piece builders: each returns its height ---------- */
    const BUILD = {
      server(g, c, o) {
        const h = o.h || 3.2;
        part(rbox(2.4, h, 2.2, 0.18), 0xf1f3f5, g, [0, h / 2, 0]);
        part(box(1.9, h - 0.6, 0.06), c, g, [0, h / 2, 1.12]);
        for (let i = 0; i < Math.max(2, Math.floor(h / 0.8)); i++) led(g, [-0.55, 0.65 + i * 0.7, 1.17], i % 3 ? 0x51cf66 : 0xffd43b);
        return h;
      },
      db(g, c) {
        for (let i = 0; i < 3; i++) { part(cyl(1.5, 1.5, 0.82, 22), c, g, [0, 0.45 + i * 0.95, 0]); part(cyl(1.52, 1.52, 0.1, 22), 0x495057, g, [0, 0.9 + i * 0.95, 0], { shadow: false }); }
        part(cyl(1.25, 1.25, 0.08, 22), 0xffffff, g, [0, 2.84, 0], { opacity: 0.55, shadow: false });
        return 2.9;
      },
      mini(g, c, o) {
        const h = o.h || 1.8;
        part(cyl(0.8, 0.8, h, 14), c, g, [0, h / 2, 0]);
        part(cyl(0.82, 0.82, 0.08, 14), 0x495057, g, [0, h * 0.62, 0], { shadow: false });
        led(g, [0, h * 0.35, 0.8], 0x51cf66);
        return h;
      },
      people(g, c) {
        const shirts = [hx(c), 0xffa94d, 0x4dabf7];
        [[-0.9, 0.3], [0.05, -0.45], [0.95, 0.35]].forEach(([x, z], i) => {
          part(cyl(0.3, 0.42, 1.0, 10), shirts[i], g, [x, 0.5, z]);
          part(sph(0.32, 12, 10), 0xffd8a8, g, [x, 1.32, z]);
        });
        return 1.7;
      },
      person(g, c) { part(cyl(0.34, 0.48, 1.1, 10), c, g, [0, 0.55, 0]); part(sph(0.36, 12, 10), 0xffd8a8, g, [0, 1.45, 0]); return 1.8; },
      house(g, c) {
        part(box(2.3, 1.6, 2.1), 0xfff3e0, g, [0, 0.8, 0]);
        part(prism(2.7, 1.1, 2.4), c, g, [0, 1.6, 0]);
        pane(g, [0.45, 0.85, 1.06], 0.5, 0.5); pane(g, [-0.45, 0.85, 1.06], 0.5, 0.5);
        return 2.7;
      },
      building(g, c, o) {
        const h = o.h || 5;
        part(rbox(4, h, 3.2, 0.2), c, g, [0, h / 2, 0]);
        part(box(4.2, 0.25, 3.4), 0x495057, g, [0, h + 0.1, 0]);
        for (let y = 1; y < h - 0.5; y += 1.1) for (let x = -1.2; x <= 1.21; x += 0.8) pane(g, [x, y, 1.62], 0.45, 0.55);
        return h + 0.2;
      },
      cloud(g, c) {
        [[0, 3.3, 0, 1.6], [1.5, 3.0, 0.2, 1.2], [-1.5, 3.0, -0.1, 1.25], [0.6, 3.9, -0.4, 1.1], [-0.8, 3.7, 0.5, 1.0]].forEach(([x, y, z, r]) => part(sph(r, 16, 12), c, g, [x, y, z], { rough: 0.95 }));
        part(cyl(0.12, 0.12, 2.2, 8), 0x868e96, g, [0, 1.1, 0]);
        return 4.8;
      },
      laptop(g, c) {
        part(rbox(2.6, 0.16, 1.8, 0.06), 0xced4da, g, [0, 0.08, 0.2]);
        const sc = part(rbox(2.6, 1.7, 0.12, 0.05), 0x495057, g, [0, 1.0, -0.72], { rot: [-0.22, 0, 0] });
        part(box(2.3, 1.42, 0.04), c, sc, [0, 0, 0.07], { em: c, ei: 0.35, shadow: false });
        return 1.9;
      },
      appliance(g, c) {
        part(rbox(2, 1.1, 1.5, 0.12), c, g, [0, 0.55, 0]);
        part(box(1.6, 0.12, 0.05), 0xffffff, g, [0, 0.62, 0.76], { em: 0xffffff, ei: 0.6, shadow: false });
        led(g, [0.55, 0.35, 0.77], 0x51cf66);
        return 1.1;
      },
    };

    /* ---------- world setup ---------- */
    function build() {
      const W = stage.clientWidth, H = stage.clientHeight, small = Math.min(screen.width, screen.height) < 700;
      renderer = new T.WebGLRenderer({ antialias: true });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, small ? 1.5 : 2));
      renderer.setSize(W, H); renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFSoftShadowMap;
      renderer.outputEncoding = T.sRGBEncoding;
      stage.prepend(renderer.domElement);
      scene = new T.Scene();
      camera = new T.PerspectiveCamera(40, W / H, 0.5, 600);
      controls = new T.OrbitControls(camera, renderer.domElement);
      controls.enableDamping = true; controls.dampingFactor = 0.08; controls.maxPolarAngle = Math.PI * 0.45; controls.minDistance = 8; controls.maxDistance = 140;
      controls.autoRotateSpeed = 0.7;
      controls.addEventListener("start", () => (fly = null));

      const gc = document.createElement("canvas"); gc.width = gc.height = 64; const gx = gc.getContext("2d"), grd = gx.createRadialGradient(32, 32, 2, 32, 32, 32);
      grd.addColorStop(0, "rgba(255,255,255,1)"); grd.addColorStop(0.35, "rgba(255,255,255,.55)"); grd.addColorStop(1, "rgba(255,255,255,0)"); gx.fillStyle = grd; gx.fillRect(0, 0, 64, 64);
      glowTex = new T.CanvasTexture(gc);

      hemi = new T.HemisphereLight(0xffffff, 0x8a7a66, 0.55); scene.add(hemi);
      sun = new T.DirectionalLight(0xffffff, 0.85); sun.position.set(-30, 60, 40); sun.castShadow = true;
      const ms = small ? 1024 : 2048; sun.shadow.mapSize.set(ms, ms);
      const sc = sun.shadow.camera; sc.left = -45; sc.right = 45; sc.top = 40; sc.bottom = -40; sc.near = 10; sc.far = 160;
      sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.04; scene.add(sun);

      // the board: a raised meadow bed (faint sketchbook dots) set into a low-poly landscape
      const dc = document.createElement("canvas"); dc.width = dc.height = 64; const dx = dc.getContext("2d");
      dx.fillStyle = "#ffffff"; dx.fillRect(0, 0, 64, 64); dx.fillStyle = "rgba(31,36,48,.22)"; dx.beginPath(); dx.arc(32, 32, 3, 0, Math.PI * 2); dx.fill();
      const dt = new T.CanvasTexture(dc); dt.wrapS = dt.wrapT = T.RepeatWrapping; dt.repeat.set(33, 21); dt.anisotropy = 4; dt.encoding = T.sRGBEncoding;
      topMat = new T.MeshStandardMaterial({ color: C(0xdcefc6), map: dt, roughness: 0.95 });
      edgeMat = new T.MeshStandardMaterial({ color: C(0x9c6b3f), roughness: 0.9, flatShading: true });
      const table = new T.Mesh(new T.BoxGeometry(70, 1.4, 44), [edgeMat, edgeMat, topMat, edgeMat, edgeMat, edgeMat]);
      table.position.y = -0.7; table.receiveShadow = true; scene.add(table);
      scenery(small);

      root = new T.Group(); scene.add(root);
      applyTheme();
      document.addEventListener("themechange", applyTheme);
      new ResizeObserver(() => { const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return; renderer.setSize(w, h); camera.aspect = w / h; camera.updateProjectionMatrix(); }).observe(stage);
    }
    function isNight() { return forced != null ? forced : SD.isDark(); }
    function applyTheme() {
      const n = isNight(); nightK = n ? 1.7 : 0.8;
      const haze = n ? 0x34497a : 0xffcfae; // = the sky dome's horizon colour, so far land melts into the sky
      scene.background = new T.Color(haze); // r128 draws the background without sRGB encoding: use the raw colour
      if (!scene.fog) scene.fog = new T.Fog(0xffffff, 120, 420);
      scene.fog.color.copy(C(haze));
      envTheme(n);
      hemi.color.copy(C(n ? 0x5465a0 : 0xffffff)); hemi.groundColor.copy(C(n ? 0x1a2230 : 0x8a7a66)); hemi.intensity = n ? 0.5 : 0.6;
      sun.color.copy(C(n ? 0xb3c4ff : 0xffe9cf)); sun.intensity = n ? 0.45 : 0.88;
      topMat.color.copy(C(n ? 0x5d6b6a : 0xdcefc6)); edgeMat.color.copy(C(n ? 0x5a4636 : 0x9c6b3f));
      wins.forEach((m) => (m.material.emissiveIntensity = n ? 1.4 : 0.15));
    }

    /* ---------- the world around the board: a low-poly meadow with a lake, a data center, a city,
       trees, far mountains, drifting clouds and a sunset sky (stars and lit windows at night).
       Built once; all static pieces, instanced where repeated, so it stays cheap. ---------- */
    let env = null;
    function scenery(small) {
      let sd = 11; const rnd = () => { sd = (sd * 16807) % 2147483647; return (sd - 1) / 2147483646; };
      const E = (env = { clouds: [], blink: [], water: null, boat: null, mats: {} });
      const add = (m, shadow) => { m.castShadow = !!shadow; m.receiveShadow = true; scene.add(m); return m; };
      const inst = (g, mat, n) => { const im = new T.InstancedMesh(g, mat, n); im.frustumCulled = false; im.castShadow = true; im.receiveShadow = true; scene.add(im); return im; };
      const dummy = new T.Object3D();
      const LAKE = { x: -4, z: -42, rx: 21, rz: 8.5 }, DC = { x0: -66, x1: -34, z0: -48, z1: -30 }, CITY = { x0: 24, x1: 84, z0: -95, z1: -32 };
      const inLake = (x, z, m = 0) => ((x - LAKE.x) / (LAKE.rx + m)) ** 2 + ((z - LAKE.z) / (LAKE.rz + m)) ** 2 < 1;
      const inRect = (R, x, z, m = 0) => x > R.x0 - m && x < R.x1 + m && z > R.z0 - m && z < R.z1 + m;
      const offBoard = (x, z) => Math.hypot(Math.max(0, Math.abs(x) - 35), Math.max(0, Math.abs(z) - 22));
      const shoreX = (z) => -84 + 6 * Math.sin(z / 30) + 3 * Math.sin(z / 11) + Math.max(0, -z - 52) * 0.7; // the west coast (bending in behind the data center): sea for x below this
      const coast = (x, z) => x - shoreX(z); // < 0 sea, 0..8 beach, beyond that land

      // ground: one flat-shaded plane, level near the board, rolling into hills far away
      const N = small ? 64 : 84, G = new T.PlaneGeometry(560, 560, N, N); G.rotateX(-Math.PI / 2);
      const pos = G.attributes.position, cols = new Float32Array(pos.count * 3), cA = new T.Color(), cB = new T.Color();
      for (let i = 0; i < pos.count; i++) {
        const x = pos.getX(i), z = pos.getZ(i), d = offBoard(x, z);
        let y = -0.6 + (rnd() - 0.5) * 0.35 * Math.min(1, d / 6);
        const cs = coast(x, z);
        if (d > 75) y += Math.min(32, Math.pow((d - 75) / 60, 1.6) * 7 * (0.6 + 0.8 * rnd())) * Math.min(1, Math.max(0, (cs - 10) / 35));
        if (inLake(x, z, 3)) y = -1.4;
        if (cs < 9) y = cs < 0 ? -3.4 : -0.5; // beach (a little above the waves), then the sea floor
        else if (x < -24) y = Math.max(y, -0.5); // the sea sheet reaches under this land: keep the grass above the waves
        pos.setY(i, y);
        cA.set(0x8fd16f).lerp(cB.set(0x69b34c), rnd() * 0.7); if (d > 110) cA.lerp(cB.set(0x7d9a62), Math.min(1, (d - 110) / 120));
        if (cs < 9) cA.set(cs < 0 ? 0xd9c48f : 0xf2dca4);
        cA.convertSRGBToLinear(); cols[i * 3] = cA.r; cols[i * 3 + 1] = cA.g; cols[i * 3 + 2] = cA.b;
      }
      G.setAttribute("color", new T.BufferAttribute(cols, 3)); G.computeVertexNormals();
      E.mats.ground = new T.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 1 });
      add(new T.Mesh(G, E.mats.ground));

      // the lake: a sandy shore, water that shimmers, and one little sailboat
      E.mats.sand = std(0xf2dca4, { flat: true, rough: 1 });
      const shore = add(new T.Mesh(new T.CircleGeometry(1, 12), E.mats.sand)); shore.rotation.x = -Math.PI / 2; shore.scale.set(LAKE.rx + 2.5, LAKE.rz + 2.5, 1); shore.position.set(LAKE.x, -0.62, LAKE.z);
      E.mats.water = std(0x4dabf7, { rough: 0.25, metal: 0.1 }); E.mats.water.flatShading = true;
      const wg = new T.CircleGeometry(1, 14, 0, Math.PI * 2); wg.rotateX(-Math.PI / 2);
      E.water = add(new T.Mesh(wg, E.mats.water)); E.water.scale.set(LAKE.rx, 1, LAKE.rz); E.water.position.set(LAKE.x, -0.5, LAKE.z);
      const boat = new T.Group(); boat.position.set(LAKE.x + 6, -0.45, LAKE.z + 1); scene.add(boat);
      const hull = new T.Mesh(box(2.2, 0.45, 0.9), std(0xc9784a, { flat: true })); hull.position.y = 0.2; boat.add(hull);
      const sg = new T.BufferGeometry(); sg.setAttribute("position", new T.BufferAttribute(new Float32Array([0, 0, 0, 0, 2.2, 0, 1.2, 0, 0]), 3)); sg.computeVertexNormals();
      const sail = new T.Mesh(sg, std(0xffffff, { side: T.DoubleSide })); sail.position.set(-0.4, 0.45, 0); boat.add(sail);
      E.boat = boat;

      // the sea along the west coast: a low-poly wave sheet, sailboats, a cargo ship, a pier and a lighthouse
      const SW = 260, SEA_D = 620, sea = new T.PlaneGeometry(SW, SEA_D, small ? 16 : 24, small ? 36 : 52); sea.rotateX(-Math.PI / 2); sea.translate(-30 - SW / 2, 0, 0); // reaches under the coast; land and beach sit above the waves
      E.seaBase = Float32Array.from(sea.attributes.position.array);
      E.mats.sea = std(0x339af0, { rough: 0.3, metal: 0.1 }); E.mats.sea.flatShading = true;
      E.sea = add(new T.Mesh(sea, E.mats.sea)); E.sea.receiveShadow = false;
      const sailboat = (hex) => {
        const g = new T.Group(); scene.add(g);
        const h = new T.Mesh(box(2.4, 0.5, 1), std(hex, { flat: true })); h.position.y = 0.25; g.add(h);
        const sl = new T.Mesh(sg, std(0xffffff, { side: T.DoubleSide })); sl.position.set(-0.4, 0.5, 0); sl.scale.set(1.1, 1.15, 1); g.add(sl);
        g.scale.setScalar(1.6); return g;
      };
      E.ships = [];
      [[-104, -40, 0xe8590c, 2.2], [-128, 25, 0x1c7ed6, 1.6], [-150, -110, 0x2f9e44, 1.9]].forEach(([x, z, c, v]) => E.ships.push({ g: sailboat(c), x, z, v, p: rnd() * 6 }));
      const ship = new T.Group(); scene.add(ship);
      const sh = new T.Mesh(box(11, 1.4, 3), std(0xc92a2a, { flat: true })); sh.position.y = 0.4; ship.add(sh);
      const br = new T.Mesh(box(2.2, 2.2, 2.6), std(0xf8f9fa, { flat: true })); br.position.set(-3.8, 2.2, 0); ship.add(br);
      [[0x1971c2, -1], [0xf08c00, 0.8], [0x2b8a3e, 2.6], [0xf08c00, -1, 1.2], [0x1971c2, 2.6, 1.2]].forEach(([c, x, y]) => { const k = new T.Mesh(box(1.7, 1.1, 2.4), std(c, { flat: true })); k.position.set(x, 1.65 + (y || 0), 0); ship.add(k); });
      ship.rotation.y = Math.PI / 2; E.ships.push({ g: ship, x: -175, z: 60, v: 1.2, p: 0, ship: true });
      const lz = -16, lx = shoreX(lz) + 4;
      const pier = add(new T.Mesh(box(16, 0.3, 1.8), std(0xa47148, { flat: true }))); pier.position.set(lx - 9, -0.4, lz + 5);
      const lh = new T.Group(); lh.position.set(lx, -0.6, lz); scene.add(lh);
      const lpart = (g, c, y, o) => { const m = new T.Mesh(g, std(c, Object.assign({ flat: true }, o))); m.position.y = y; m.castShadow = true; lh.add(m); return m; };
      lpart(cyl(1.0, 1.5, 8, 10), 0xf8f9fa, 4); lpart(cyl(1.27, 1.39, 1.1, 10), 0xe03131, 2.6); lpart(cyl(1.08, 1.17, 1.1, 10), 0xe03131, 5.6);
      E.lamp = lpart(cyl(0.85, 0.85, 1.2, 10), 0xffe066, 8.6, { em: 0xffd43b, ei: 0.6 });
      lpart(geo("lhRoof", () => new T.ConeGeometry(1.25, 1.5, 10)), 0xe03131, 9.95);
      E.beacon = new T.Sprite(new T.SpriteMaterial({ map: glowTex, color: 0xffe066, transparent: true, depthWrite: false, toneMapped: false })); E.beacon.scale.set(9, 9, 1); E.beacon.position.y = 8.6; lh.add(E.beacon);

      // the data center campus: long white halls, rooftop chillers, blinking roof lights
      E.mats.hall = std(0xf1f3f5, { flat: true, rough: 0.6 }); E.mats.strip = std(0x74c0fc, { em: 0x74c0fc, ei: 0.4 });
      [[-58, -42], [-42, -42], [-58, -34.5], [-42, -34.5]].forEach(([x, z]) => {
        const h = add(new T.Mesh(box(13, 3.4, 5.5), E.mats.hall), true); h.position.set(x, 1.1, z);
        const s = add(new T.Mesh(box(12, 0.35, 0.05), E.mats.strip)); s.position.set(x, 1.6, z + 2.78);
        for (let k = -1; k <= 1; k++) { const u = add(new T.Mesh(box(2.2, 0.9, 2.2), std(0xadb5bd, { flat: true })), true); u.position.set(x + k * 4, 3.25, z); }
        const b = add(new T.Mesh(box(0.35, 0.35, 0.35), std(0xff6b6b, { em: 0xff6b6b, ei: 1 }))); b.position.set(x + 6, 2.98, z - 2.4); E.blink.push(b);
      });
      const fence = add(new T.Mesh(box(34, 0.08, 22), std(0xced4da, { flat: true }))); fence.position.set(-50, -0.55, -38.5);

      // the city: towers of different heights; windows light up at night
      const wc = document.createElement("canvas"); wc.width = 32; wc.height = 64; const wx = wc.getContext("2d");
      wx.fillStyle = "#000"; wx.fillRect(0, 0, 32, 64); wx.fillStyle = "#fff";
      for (let r = 0; r < 8; r++) for (let c = 0; c < 4; c++) if ((r * 5 + c * 3) % 7) wx.fillRect(3 + c * 7, 4 + r * 7.6, 4, 4);
      const wt = new T.CanvasTexture(wc); wt.encoding = T.sRGBEncoding;
      E.mats.city = new T.MeshStandardMaterial({ color: 0xffffff, roughness: 0.7, flatShading: true, emissive: new T.Color(0xffd66b), emissiveMap: wt, emissiveIntensity: 0.05 });
      const towers = [];
      for (let i = 0; i < 400 && towers.length < (small ? 26 : 38); i++) {
        const x = CITY.x0 + rnd() * (CITY.x1 - CITY.x0), z = CITY.z0 + rnd() * (CITY.z1 - CITY.z0);
        if (towers.some((t) => Math.abs(t.x - x) < 5.5 && Math.abs(t.z - z) < 5.5)) continue;
        const far = (z - CITY.z1) / (CITY.z0 - CITY.z1) + (x - CITY.x0) / (CITY.x1 - CITY.x0) * 0.3;
        towers.push({ x, z, w: 3.4 + rnd() * 1.8, h: 4 + rnd() * 7 + far * 20 * rnd() });
      }
      const tw = inst(boxCol(1), E.mats.city, towers.length), pal = [0xe9ecef, 0xd0ebff, 0xfff3bf, 0xffe8cc, 0xe5dbff, 0xc3fae8, 0xffdeeb];
      towers.forEach((t, i) => { dummy.position.set(t.x, -0.6, t.z); dummy.scale.set(t.w, t.h, t.w); dummy.rotation.set(0, 0, 0); dummy.updateMatrix(); tw.setMatrixAt(i, dummy.matrix); tw.setColorAt(i, C(pal[i % pal.length])); });
      tw.instanceColor.needsUpdate = true;
      const road = add(new T.Mesh(box(4, 0.06, 46), std(0x868e96, { flat: true }))); road.position.set(40, -0.56, -45); road.rotation.y = -0.35;

      // trees: pines and round trees everywhere that isn't board, lake, data center or city
      const list = [];
      for (let i = 0; i < 2500 && list.length < (small ? 150 : 230); i++) {
        const a = rnd() * Math.PI * 2, rr = 6 + Math.pow(rnd(), 0.8) * 150, x = Math.cos(a) * (35 + rr) * 1.1, z = Math.sin(a) * (22 + rr);
        if (offBoard(x, z) < 4 || inLake(x, z, 4) || coast(x, z) < 12 || inRect(DC, x, z, 3) || inRect(CITY, x, z, 3)) continue;
        if (offBoard(x, z) > 75) continue; // keep the hills bare: cheaper, and reads as distance
        list.push({ x, z, s: 0.8 + rnd() * 0.7, pine: rnd() < 0.5 });
      }
      const greens = [0x2f9e44, 0x37b24d, 0x40c057, 0x2b8a3e, 0x66a80f, 0x74b816], pines = list.filter((t) => t.pine), rounds = list.filter((t) => !t.pine);
      const trunks = inst(cyl(0.18, 0.26, 1.4, 6), std(0x8b5a2b, { flat: true, rough: 0.9 }), list.length);
      const pineG = geo("envPine", () => { const g = new T.ConeGeometry(1.3, 2.6, 7); g.translate(0, 1.3, 0); return g; });
      const roundG = geo("envRound", () => new T.IcosahedronGeometry(1.4, 0));
      E.mats.leaf = std(0xffffff, { flat: true, rough: 0.9 });
      const pm = inst(pineG, E.mats.leaf, pines.length), pt = inst(pineG, E.mats.leaf, pines.length), rm = inst(roundG, E.mats.leaf, rounds.length);
      list.forEach((t, i) => { dummy.position.set(t.x, 0.1 + 0.7 * t.s - 0.6, t.z); dummy.scale.setScalar(t.s); dummy.rotation.set(0, rnd() * 6, 0); dummy.updateMatrix(); trunks.setMatrixAt(i, dummy.matrix); });
      pines.forEach((t, i) => {
        const col = C(greens[(i * 5) % 6]);
        dummy.position.set(t.x, 0.5 * t.s, t.z); dummy.scale.setScalar(t.s); dummy.rotation.set(0, rnd() * 6, 0); dummy.updateMatrix(); pm.setMatrixAt(i, dummy.matrix); pm.setColorAt(i, col);
        dummy.position.y = 2.1 * t.s; dummy.scale.setScalar(t.s * 0.72); dummy.updateMatrix(); pt.setMatrixAt(i, dummy.matrix); pt.setColorAt(i, col);
      });
      rounds.forEach((t, i) => { dummy.position.set(t.x, 1.75 * t.s, t.z); dummy.scale.set(t.s, t.s * 1.1, t.s); dummy.rotation.set(rnd(), rnd() * 6, 0); dummy.updateMatrix(); rm.setMatrixAt(i, dummy.matrix); rm.setColorAt(i, C(greens[(i * 7) % 6])); });
      [pm, pt, rm].forEach((m) => (m.instanceColor.needsUpdate = true));

      // far mountains with snow caps
      E.mats.mtn = [std(0x7c9a6d, { flat: true, rough: 1 }), std(0x8a9a8f, { flat: true, rough: 1 })]; E.mats.snow = std(0xf8f9fa, { flat: true, rough: 0.9 });
      [[-150, -230, 40, 50], [-70, -250, 48, 64], [10, -225, 36, 44], [85, -255, 50, 68], [160, -215, 40, 50], [235, -140, 34, 40], [-230, -150, 34, 42], [-250, 40, 30, 34], [250, 60, 30, 36]].forEach(([x, z, r, h], i) => {
        const m = add(new T.Mesh(new T.ConeGeometry(r, h, 7 + (i % 3), 2), E.mats.mtn[i % 2])); m.position.set(x, h / 2 - 3, z); m.rotation.y = i;
        const cap = add(new T.Mesh(new T.ConeGeometry(r * 0.3, h * 0.3, 7 + (i % 3), 1), E.mats.snow)); cap.position.set(x, h - 3 - h * 0.15 + 0.2, z); cap.rotation.y = i;
      });

      // sky dome (sunset by day, deep blue at night), the sun's glow or the moon, stars
      E.sky = new T.Mesh(new T.SphereGeometry(480, 24, 12), new T.ShaderMaterial({
        side: T.BackSide, depthWrite: false, fog: false,
        uniforms: { top: { value: new T.Color() }, mid: { value: new T.Color() }, bottom: { value: new T.Color() } },
        vertexShader: "varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
        fragmentShader: "uniform vec3 top; uniform vec3 mid; uniform vec3 bottom; varying vec3 vP; void main(){ float h = clamp(vP.y * 1.6 + 0.05, 0.0, 1.0); vec3 c = h < 0.35 ? mix(bottom, mid, h / 0.35) : mix(mid, top, (h - 0.35) / 0.65); gl_FragColor = vec4(c, 1.0); }",
      }));
      scene.add(E.sky);
      const dir = v3(-1, 0.09, -0.3).normalize().multiplyScalar(430); // the sun sets over the sea
      E.sunGlow = new T.Sprite(new T.SpriteMaterial({ map: glowTex, color: 0xffb46b, transparent: true, depthWrite: false, fog: false, toneMapped: false })); E.sunGlow.scale.set(150, 150, 1); E.sunGlow.position.copy(dir); scene.add(E.sunGlow);
      E.sunDisc = new T.Mesh(new T.CircleGeometry(16, 24), new T.MeshBasicMaterial({ color: 0xffe3a3, fog: false, toneMapped: false })); E.sunDisc.position.copy(dir); E.sunDisc.lookAt(0, 0, 0); scene.add(E.sunDisc);
      E.moon = new T.Mesh(new T.SphereGeometry(11, 16, 12), new T.MeshBasicMaterial({ color: 0xf1f3f5, fog: false, toneMapped: false })); E.moon.position.copy(v3(0.35, 0.32, -1).normalize().multiplyScalar(430)); scene.add(E.moon);
      const sp = new Float32Array(1200);
      for (let i = 0; i < 400; i++) { const a = rnd() * Math.PI * 2, e = 0.1 + rnd() * 1.4, r = 460; sp[i * 3] = Math.cos(a) * Math.cos(e) * r; sp[i * 3 + 1] = Math.sin(e) * r; sp[i * 3 + 2] = Math.sin(a) * Math.cos(e) * r; }
      const stg = new T.BufferGeometry(); stg.setAttribute("position", new T.BufferAttribute(sp, 3));
      E.stars = new T.Points(stg, new T.PointsMaterial({ color: 0xffffff, size: 2, sizeAttenuation: false, fog: false, toneMapped: false })); scene.add(E.stars);

      // clouds: puffy low-poly clusters that drift, kept away from above the board
      E.mats.cloud = std(0xffffff, { flat: true, rough: 1 });
      const cg = geo("envCloud", () => new T.IcosahedronGeometry(1, 1));
      for (let i = 0; i < 8; i++) {
        const g = new T.Group(), s = 2.2 + rnd() * 1.8; g.position.set(-200 + i * 55 + rnd() * 20, 34 + rnd() * 18, i % 3 === 2 ? 95 + rnd() * 60 : -90 - rnd() * 110); g.scale.setScalar(s);
        [[0, 0, 0, 2.6], [2.4, -0.4, 0.6, 1.9], [-2.4, -0.5, 0.3, 2], [1, 1.3, -0.2, 1.8], [-1.2, 1, -0.5, 1.6]].forEach(([a, b, c, rr]) => { const p = new T.Mesh(cg, E.mats.cloud); p.position.set(a, b, c); p.scale.setScalar(rr); g.add(p); });
        scene.add(g); E.clouds.push({ g, v: 0.8 + rnd() * 1.2 });
      }
    }
    function envTheme(n) {
      const E = env; if (!E) return;
      E.sky.material.uniforms.top.value.set(n ? 0x0b1536 : 0x5c7cfa);
      E.sky.material.uniforms.mid.value.set(n ? 0x1f2f5c : 0xb197fc);
      E.sky.material.uniforms.bottom.value.set(n ? 0x34497a : 0xffc9a0);
      E.stars.visible = n; E.moon.visible = n; E.sunGlow.visible = !n; E.sunDisc.visible = !n;
      E.mats.ground.color.copy(C(n ? 0x56637a : 0xffffff));
      E.mats.sand.color.copy(C(n ? 0x8a8070 : 0xf2dca4));
      E.mats.water.color.copy(C(n ? 0x1c3f6e : 0x4dabf7)); E.mats.water.emissive.copy(C(n ? 0x0b1a33 : 0x0c2a44));
      E.mats.sea.color.copy(C(n ? 0x173761 : 0x339af0)); E.mats.sea.emissive.copy(C(n ? 0x08142b : 0x0a2540));
      E.beacon.visible = n; E.lamp.material.emissiveIntensity = n ? 1.6 : 0.6;
      E.mats.leaf.color.copy(C(n ? 0x7d8aa3 : 0xffffff));
      E.mats.hall.color.copy(C(n ? 0x8d96ad : 0xf1f3f5)); E.mats.strip.emissiveIntensity = n ? 1.6 : 0.4;
      E.mats.city.color.copy(C(n ? 0x6f7891 : 0xffffff)); E.mats.city.emissiveIntensity = n ? 1.1 : 0.04;
      E.mats.mtn[0].color.copy(C(n ? 0x3e4e5e : 0x7c9a6d)); E.mats.mtn[1].color.copy(C(n ? 0x45505e : 0x8a9a8f)); E.mats.snow.color.copy(C(n ? 0x9aa5bd : 0xf8f9fa));
      E.mats.cloud.color.copy(C(n ? 0x7a85a6 : 0xfff4ec));
    }
    function envFrame(dt, time) {
      const E = env; if (!E) return;
      E.clouds.forEach((c) => { c.g.position.x += c.v * dt; if (c.g.position.x > 240) c.g.position.x = -240; });
      E.boat.position.x = -4 + Math.sin(time * 0.15) * 9; E.boat.position.y = -0.45 + Math.sin(time * 1.7) * 0.06; E.boat.rotation.y = Math.cos(time * 0.15) > 0 ? 0 : Math.PI;
      E.water.material.emissiveIntensity = 0.8 + Math.sin(time * 1.3) * 0.25;
      const sp = E.sea.geometry.attributes.position, a = sp.array, b = E.seaBase;
      for (let i = 0; i < a.length; i += 3) a[i + 1] = -0.95 + 0.16 * Math.sin(b[i] * 0.13 + time * 1.1) + 0.12 * Math.sin(b[i + 2] * 0.17 + time * 0.8);
      sp.needsUpdate = true;
      E.ships.forEach((s) => {
        s.z += s.v * dt; if (s.z > 230) s.z = -230;
        s.g.position.set(s.x, -0.75 + 0.16 * Math.sin(s.x * 0.13 + time * 1.1) + 0.12 * Math.sin(s.z * 0.17 + time * 0.8), s.z);
        s.g.rotation.z = Math.sin(time * 1.4 + s.p) * 0.05; if (!s.ship) s.g.rotation.y = -Math.PI / 2;
      });
      E.beacon.material.opacity = 0.55 + 0.45 * Math.sin(time * 2.2);
      E.blink.forEach((b, i) => (b.visible = Math.sin(time * 3 + i * 1.7) > -0.2));
    }

    /* ---------- pieces ---------- */
    function node(id, type, x, z, label, o = {}) {
      const g = new T.Group(); g.position.set(x, o.y || 0, z); g.rotation.y = o.rot || 0; root.add(g);
      const s = o.s || 1; g.scale.setScalar(s);
      const h = BUILD[type](g, o.c != null ? o.c : "blue", o);
      const meshes = []; g.traverse((m) => { if (m.isMesh) { m.userData.base = m.material.color.clone(); m.userData.baseEm = m.material.emissive.clone(); m.userData.baseEI = m.material.emissiveIntensity; meshes.push(m); } });
      const bb = new T.Box3().setFromObject(g), sz = bb.getSize(v3(0, 0, 0)), rad = Math.max(sz.x, sz.z) / 2 + 0.5;
      const halo = new T.Mesh(geo("halo", () => new T.RingGeometry(0.82, 1, 40)), new T.MeshBasicMaterial({ color: C(0x51cf66), transparent: true, opacity: 0.85, depthWrite: false, toneMapped: false, side: T.DoubleSide }));
      halo.rotation.x = -Math.PI / 2; halo.position.set(x, 0.06, z); halo.scale.setScalar(rad); halo.visible = false; root.add(halo);
      const n = { id, g, x, z, h: h * s, s, meshes, halo, state: null, cur: label, pulse: 0, popIn: 0 };
      if (label) { n.lab = makeLabel(label, { small: o.small !== false, bg: o.bg }); n.lab.position.set(0, h + 1.2 / s, 0); n.lab.visible = labelsOn; g.add(n.lab); }
      if (o.hidden) g.visible = false;
      nodes[id] = n; return n;
    }
    function tag(text, pos, o = {}) {
      const s = makeLabel(text, { small: o.small !== false, bg: o.bg || "#fff3bf" });
      s.position.set(pos[0], pos[1], pos[2]); s.visible = labelsOn && !o.hidden; s.userData.tag = true; s.userData.want = !o.hidden; root.add(s); tags.push(s);
      s.userData.set = (t) => relabel(s, t); s.userData.show = (on) => { s.userData.want = on; s.visible = on && labelsOn; };
      return s;
    }
    function anchor(id) {
      if (Array.isArray(id)) return v3(id[0], id[1], id[2]);
      const n = nodes[id]; return v3(n.x, (n.g.position.y || 0) + n.h * 0.7, n.z);
    }
    const pktGeo = () => geo("pkt", () => new T.SphereGeometry(0.5, 14, 10));
    function send(from, to, o = {}) {
      return new Promise((res) => {
        const a = anchor(from), b = anchor(to), mid = a.clone().add(b).multiplyScalar(0.5); mid.y += o.arc != null ? o.arc : a.distanceTo(b) * 0.2 + 2;
        const curve = new T.QuadraticBezierCurve3(a, mid, b), color = C(o.color || "pink");
        const m = new T.Mesh(pktGeo(), new T.MeshBasicMaterial({ color, toneMapped: false }));
        if (o.size) m.scale.setScalar(o.size);
        const gl = new T.Sprite(new T.SpriteMaterial({ map: glowTex, color, transparent: true, depthWrite: false, opacity: 0.9, toneMapped: false })); gl.scale.set(2.8, 2.8, 1); m.add(gl);
        if (o.label) { const l = makeLabel(o.label, { small: true }); l.position.y = 1.4; l.visible = labelsOn; m.add(l); }
        m.visible = false; root.add(m);
        packets.push({ m, curve, t: -(o.delay || 0) / (o.dur || 1.1), dur: o.dur || 1.1, res, onArrive: o.onArrive });
      });
    }
    async function route(path, o = {}) { for (let i = 0; i < path.length - 1; i++) await send(path[i], path[i + 1], o); }
    function pop(id, text, o = {}) {
      const p = anchor(id); const s = makeLabel(text, { small: true, bg: o.bg || "#fff3bf" });
      s.position.set(p.x, p.y + (Array.isArray(id) ? 1 : nodes[id].h * 0.3 + 2.4), p.z); root.add(s); pops.push({ s, t: 0, life: o.life || 1.6 });
    }
    function state(ids, st) {
      [].concat(ids).forEach((id) => {
        const n = nodes[id]; n.state = st;
        n.meshes.forEach((m) => {
          const u = m.userData;
          if (st === "down") { m.material.color.copy(GRAY); m.material.emissive.copy(BLACK); }
          else { m.material.color.copy(u.base); m.material.emissive.copy(u.baseEm); m.material.emissiveIntensity = u.baseEI; }
        });
        n.halo.visible = !!st;
        n.halo.material.color.copy(C(st === "good" ? 0x51cf66 : st === "warn" ? 0xff6b6b : st === "info" ? 0x4dabf7 : 0xc92a2a));
      });
    }
    function show(ids, on = true) {
      [].concat(ids).forEach((id) => {
        const n = nodes[id];
        if (on && !n.g.visible) { n.g.visible = true; n.popIn = api.instant ? 0 : 0.001; if (!api.instant) n.g.scale.setScalar(0.05); }
        else if (!on) n.g.visible = false;
      });
    }
    function setLabel(id, t) { const n = nodes[id]; if (n.lab && n.cur !== t) { relabel(n.lab, t); n.cur = t; } }
    function pulse(ids) { [].concat(ids).forEach((i) => (nodes[i].pulse = 0.7)); }
    function wire(a, b, c = 0x495057) {
      const p = anchor(a), q = anchor(b), len = Math.hypot(q.x - p.x, q.z - p.z);
      const m = new T.Mesh(box(len, 0.06, 0.22), std(c, { rough: 0.6 })); m.position.set((p.x + q.x) / 2, 0.04, (p.z + q.z) / 2); m.rotation.y = -Math.atan2(q.z - p.z, q.x - p.x); m.receiveShadow = true; root.add(m); return m;
    }
    function flyTo(pos, target, dur = 1.3) {
      const k = 1.1 * SD.clamp(1.5 / camera.aspect, 1, 2.3); // a little wider than the given pose; backed off more on narrow screens
      const t = v3(...target), p = v3(...pos).sub(t).multiplyScalar(k).add(t);
      if (!dur) { camera.position.copy(p); controls.target.copy(t); fly = null; return; }
      fly = { fromP: camera.position.clone(), fromT: controls.target.clone(), toP: p, toT: t, t: 0, dur };
    }
    function disposeObj(o) { o.traverse((c) => { if (c.material) { [].concat(c.material).forEach((m) => { if (m.map && m.map !== glowTex) m.map.dispose(); m.dispose(); }); } }); }
    function clear() {
      packets.length = 0; pops.length = 0; hooks.length = 0; leds.length = 0; tags.length = 0;
      wins = []; nodes = {};
      [...root.children].forEach((c) => { root.remove(c); disposeObj(c); });
      forced = null; applyTheme();
    }

    /* ---------- frame loop ---------- */
    function frame(dt, time) {
      if (fly) {
        fly.t += dt / fly.dur; const k = SD.ease(Math.min(1, fly.t));
        camera.position.lerpVectors(fly.fromP, fly.toP, k); controls.target.lerpVectors(fly.fromT, fly.toT, k);
        if (fly.t >= 1) fly = null;
      }
      controls.update();
      Object.values(nodes).forEach((n) => {
        if (n.popIn > 0) { n.popIn = Math.min(1, n.popIn + dt * 2.5); const p = n.popIn; n.g.scale.setScalar(n.s * (p < 0.5 ? p * 2 : 1 + Math.sin((p - 0.5) * 2 * Math.PI) * 0.25)); if (p >= 1) { n.popIn = 0; n.g.scale.setScalar(n.s); } }
        else if (n.pulse > 0) { n.pulse = Math.max(0, n.pulse - dt); n.g.scale.setScalar(n.s * (1 + Math.sin((n.pulse / 0.7) * Math.PI) * 0.18)); }
        if (n.state === "warn") n.meshes.forEach((m) => { if (!m.userData.led) m.material.emissive.setRGB(0.45 + 0.3 * Math.sin(time * 8), 0.03, 0.01); });
        if (n.halo.visible) n.halo.material.opacity = n.state === "good" || n.state === "info" ? 0.8 : 0.45 + 0.4 * Math.sin(time * 7);
      });
      leds.forEach((m) => { m.material.emissiveIntensity = (0.35 + 0.9 * (Math.sin(time * 5 + m.userData.led) > 0 ? 1 : 0)) * nightK; });
      hooks.forEach((f) => f(dt, time));
      envFrame(dt, time);
      for (let i = packets.length - 1; i >= 0; i--) {
        const p = packets[i]; p.t += dt / p.dur;
        if (p.t < 0) continue;
        p.m.visible = true; p.m.position.copy(p.curve.getPoint(SD.ease(Math.min(1, p.t))));
        if (p.t >= 1) { root.remove(p.m); disposeObj(p.m); packets.splice(i, 1); p.onArrive && p.onArrive(); p.res(); }
      }
      for (let i = pops.length - 1; i >= 0; i--) {
        const p = pops[i]; p.t += dt; p.s.position.y += dt * 1.3;
        p.s.material.opacity = Math.max(0, 1 - Math.max(0, p.t - p.life * 0.6) / (p.life * 0.4));
        if (p.t >= p.life) { root.remove(p.s); disposeObj(p.s); pops.splice(i, 1); }
      }
      renderer.render(scene, camera);
    }

    build();
    camera.position.set(0, 60, 80); controls.target.set(0, 0, 0);
    SD.loop(stage, frame).start();

    const api = {
      THREE: T, C, v3, std, part, box, cyl, sph, rbox, hexCol, boxCol, led, pane,
      instant: false,
      get root() { return root; },
      get camera() { return camera; },
      get controls() { return controls; },
      node, tag, send, route, pop, state, show, setLabel, pulse, wire, flyTo, clear,
      has: (id) => !!nodes[id],
      get: (id) => nodes[id],
      onFrame: (fn) => hooks.push(fn),
      night(on) { forced = on; applyTheme(); },
      labels(on) {
        labelsOn = on;
        Object.values(nodes).forEach((n) => n.lab && (n.lab.visible = on));
        tags.forEach((s) => (s.visible = on && s.userData.want));
      },
      spin(on) { controls.autoRotate = on; },
    };
    return api;
  };
})();
