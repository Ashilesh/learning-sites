/* A small three.js (r128) "tabletop diorama" engine for the Tech Blog Stories chapter.
   One dotted-paper table; each story builds its own pieces on it (servers, databases,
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

      // the table: dotted sketchbook paper on a wooden slab
      const dc = document.createElement("canvas"); dc.width = dc.height = 64; const dx = dc.getContext("2d");
      dx.fillStyle = "#ffffff"; dx.fillRect(0, 0, 64, 64); dx.fillStyle = "rgba(31,36,48,.22)"; dx.beginPath(); dx.arc(32, 32, 3, 0, Math.PI * 2); dx.fill();
      const dt = new T.CanvasTexture(dc); dt.wrapS = dt.wrapT = T.RepeatWrapping; dt.repeat.set(33, 21); dt.anisotropy = 4; dt.encoding = T.sRGBEncoding;
      topMat = new T.MeshStandardMaterial({ color: C(0xfffaf0), map: dt, roughness: 0.95 });
      edgeMat = new T.MeshStandardMaterial({ color: C(0xc9a57a), roughness: 0.8 });
      const table = new T.Mesh(new T.BoxGeometry(70, 1.4, 44), [edgeMat, edgeMat, topMat, edgeMat, edgeMat, edgeMat]);
      table.position.y = -0.7; table.receiveShadow = true; scene.add(table);
      [[-33, -20], [33, -20], [-33, 20], [33, 20]].forEach(([x, z]) => { const l = new T.Mesh(box(2, 14, 2), edgeMat); l.position.set(x, -8.4, z); scene.add(l); });

      root = new T.Group(); scene.add(root);
      applyTheme();
      document.addEventListener("themechange", applyTheme);
      new ResizeObserver(() => { const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return; renderer.setSize(w, h); camera.aspect = w / h; camera.updateProjectionMatrix(); }).observe(stage);
    }
    function isNight() { return forced != null ? forced : SD.isDark(); }
    function applyTheme() {
      const n = isNight(); nightK = n ? 1.7 : 0.8;
      scene.background = new T.Color(n ? 0x232c4a : 0xe7f3ff); // r128 draws the background without sRGB encoding: use the raw colour
      if (!scene.fog) scene.fog = new T.Fog(0xffffff, 90, 260);
      scene.fog.color.copy(C(n ? 0x232c4a : 0xe7f3ff));
      hemi.color.copy(C(n ? 0x5465a0 : 0xffffff)); hemi.groundColor.copy(C(n ? 0x1a2230 : 0x8a7a66)); hemi.intensity = n ? 0.5 : 0.6;
      sun.color.copy(C(n ? 0xb3c4ff : 0xfff1d9)); sun.intensity = n ? 0.45 : 0.85;
      topMat.color.copy(C(n ? 0x6b7390 : 0xfffaf0)); edgeMat.color.copy(C(n ? 0x6b5a45 : 0xc9a57a));
      wins.forEach((m) => (m.material.emissiveIntensity = n ? 1.4 : 0.15));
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
