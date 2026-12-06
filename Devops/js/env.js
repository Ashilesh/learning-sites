/* =========================================================
   Sunset-island world shared by every 3D scene:
   gradient sky + sun, wavy sea, island with trees & rocks,
   distant mountains, drifting clouds, seagulls and a sailboat.
   ========================================================= */
(function () {
  const T = window.THREE;
  const SUN_DIR = new T.Vector3(-0.42, 0.035, -1).normalize();

  const PALETTE = {
    light: { top: 0x4f9dff, mid: 0xffc2d6, hor: 0xffa66b, fog: 0xffb98a, sea: 0x149fd0, deep: 0x0b5fae, glow: 0xffd36b, sun: 0xfff0a8, stars: false, hemiSky: 0xfff4e6, hemiGround: 0xbfe3c8 },
    dark: { top: 0x2a2f86, mid: 0xb45bc4, hor: 0xff7b8a, fog: 0xe07a98, sea: 0x2a8fc4, deep: 0x23407f, glow: 0xffa36b, sun: 0xffd08a, stars: true, hemiSky: 0xffe9f2, hemiGround: 0xb6c3ee },
  };

  function skyMaterial(p) {
    return new T.ShaderMaterial({
      side: T.BackSide, depthWrite: false, fog: false,
      uniforms: {
        top: { value: new T.Color(p.top) }, mid: { value: new T.Color(p.mid) }, hor: { value: new T.Color(p.hor) },
        glow: { value: new T.Color(p.glow) }, sunDir: { value: SUN_DIR.clone() },
      },
      vertexShader: "varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }",
      fragmentShader: [
        "uniform vec3 top; uniform vec3 mid; uniform vec3 hor; uniform vec3 glow; uniform vec3 sunDir; varying vec3 vP;",
        "void main(){",
        "  float h = vP.y;",
        "  vec3 c = mix(hor, mid, smoothstep(0.0, 0.16, h));",
        "  c = mix(c, top, smoothstep(0.12, 0.6, h));",
        "  if (h < 0.0) c = hor;",
        "  float d = max(dot(normalize(vP), sunDir), 0.0);",
        "  c += glow * (pow(d, 14.0) * 0.55 + pow(d, 160.0) * 0.6);",
        "  gl_FragColor = vec4(c, 1.0);",
        "}",
      ].join("\n"),
    });
  }

  function glowTexture() {
    const c = document.createElement("canvas");
    c.width = c.height = 128;
    const g = c.getContext("2d");
    const r = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    r.addColorStop(0, "rgba(255,240,180,1)");
    r.addColorStop(0.35, "rgba(255,200,120,.55)");
    r.addColorStop(1, "rgba(255,160,120,0)");
    g.fillStyle = r; g.fillRect(0, 0, 128, 128);
    return new T.CanvasTexture(c);
  }

  /** o: { island:true, y:-0.3, r:12.2, sea:true, seaY:-0.95, trees:true } */
  Kit.buildEnv = function (st, ctx, o = {}) {
    const { k, C } = ctx;
    const dark = document.documentElement.dataset.theme === "dark";
    const p = dark ? PALETTE.dark : PALETTE.light;
    const scene = st.scene;
    const env = { waves: null, birds: [], boat: null, clouds: [] };

    scene.fog = new T.Fog(p.fog, 90, 340);

    // Sky dome + sun
    scene.add(new T.Mesh(new T.SphereGeometry(260, 32, 18), skyMaterial(p)));
    const sunPos = SUN_DIR.clone().multiplyScalar(200);
    const sun = new T.Mesh(new T.CircleGeometry(13, 40), new T.MeshBasicMaterial({ color: p.sun, fog: false }));
    sun.position.copy(sunPos); sun.lookAt(0, 0, 0); scene.add(sun);
    const glow = new T.Sprite(new T.SpriteMaterial({ map: glowTexture(), transparent: true, depthWrite: false, fog: false, blending: T.AdditiveBlending }));
    glow.position.copy(sunPos).multiplyScalar(0.98); glow.scale.set(90, 90, 1); scene.add(glow);

    if (p.stars) {
      const pts = [];
      for (let i = 0; i < 260; i++) {
        const a = Math.random() * Math.PI * 2, e = 0.12 + Math.random() * 1.3;
        pts.push(new T.Vector3(Math.cos(a) * Math.cos(e), Math.sin(e), Math.sin(a) * Math.cos(e)).multiplyScalar(240));
      }
      scene.add(new T.Points(new T.BufferGeometry().setFromPoints(pts), new T.PointsMaterial({ color: 0xffffff, size: 2, sizeAttenuation: false, fog: false, transparent: true, opacity: 0.85 })));
    }

    // Lights: bright, warm, plus a sunset rim light
    scene.add(new T.HemisphereLight(p.hemiSky, p.hemiGround, 0.55));
    scene.add(new T.AmbientLight(0xffffff, 0.04));
    const key = new T.DirectionalLight(0xfff3df, 0.58); key.position.set(6, 12, 9); scene.add(key);
    const rim = new T.DirectionalLight(dark ? 0xff9fb8 : 0xffb070, 0.32); rim.position.copy(SUN_DIR).multiplyScalar(30).setY(8); scene.add(rim);

    // Sea with gentle low-poly waves
    const seaY = o.seaY ?? -0.95;
    if (o.sea !== false) {
      const geo = new T.PlaneGeometry(420, 420, 56, 56);
      geo.rotateX(-Math.PI / 2);
      const sea = new T.Mesh(geo, new T.MeshPhongMaterial({ color: p.sea, emissive: p.deep, emissiveIntensity: 0.12, specular: 0xffe2b0, shininess: 55, flatShading: true }));
      sea.position.y = seaY;
      scene.add(sea);
      env.waves = { geo, base: Float32Array.from(geo.attributes.position.array) };
      // sun reflection path
      const path = new T.Mesh(new T.PlaneGeometry(10, 170), new T.MeshBasicMaterial({ color: p.glow, transparent: true, opacity: 0.22, depthWrite: false, fog: false }));
      path.rotation.x = -Math.PI / 2;
      path.rotation.z = Math.atan2(SUN_DIR.x, -SUN_DIR.z);
      path.position.set(SUN_DIR.x * 105, seaY + 0.25, SUN_DIR.z * 105);
      scene.add(path);
    }

    // Distant mountains (fixed in the world)
    const MC = dark ? [0x6a4fc0, 0x8a4fb0, 0x4f62c0, 0x9a58b8] : [0x7562cf, 0x9270cf, 0x5f7fd4, 0xa875c8];
    const mts = [[-152, 24, 46], [-140, 14, 30], [-78, 16, 32], [-62, 22, 42], [-40, 14, 34], [-20, 12, 30], [-165, 18, 36], [-90, 10, 26], [-135, 9, 24]];
    mts.forEach(([deg, h, r], i) => {
      const a = (deg * Math.PI) / 180, dist = 135 + (i % 3) * 25;
      const x = Math.cos(a) * dist, z = Math.sin(a) * dist;
      if (z > -20) return;
      const m = k.mesh(new T.ConeGeometry(r * 0.7, h * 1.3, 6), MC[i % MC.length], x, seaY + h * 0.65 - 1, z, { parent: scene, edges: false });
      m.rotation.y = i;
      if (h > 17) k.mesh(new T.ConeGeometry(r * 0.7 * 0.32, h * 0.52, 6), 0xffffff, x, seaY + h * 1.3 - 1 - h * 0.26 + 0.1, z, { parent: scene, edges: false }).rotation.y = i;
    });

    // Far islands for depth
    [[-38, -55, 7], [30, -62, 9], [55, -38, 5]].forEach(([x, z, r]) => {
      k.mesh(new T.CylinderGeometry(r * 0.75, r, 2.2, 10), 0xf3d9a0, x, seaY + 0.5, z, { parent: scene, edges: false });
      k.mesh(new T.SphereGeometry(r * 0.7, 10, 8), 0x4fcf7c, x, seaY + 1.6, z, { parent: scene, edges: false }).scale.y = 0.55;
    });

    // Clouds drifting low in the sky
    [[-60, 14, -120, 4], [25, 20, -140, 5], [80, 12, -110, 3.5], [-15, 26, -170, 6]].forEach(([x, y, z, s]) => {
      const c = k.cloud(x, y, z, s, scene);
      c.traverse((m) => m.material && (m.material.color = new T.Color(dark ? 0xffd6e8 : 0xfff6ee)));
      env.clouds.push(c);
    });

    // The island (rotates with the diorama)
    if (o.island !== false) {
      const iy = o.y ?? -0.3, R = o.r ?? 12.2;
      const isl = k.group(0, 0, 0);
      k.mesh(new T.CylinderGeometry(R + 0.9, R + 2.6, 1.8, 40), 0xf6dca0, 0, iy - 0.95, 0, { parent: isl, thr: 40 });
      k.mesh(new T.CylinderGeometry(R, R + 0.5, 0.35, 40), 0x7ddc7a, 0, iy - 0.17, 0, { parent: isl, thr: 40 });
      // Rocks on the shore
      for (let i = 0; i < 9; i++) {
        const a = Math.PI * (1.05 + i * 0.11) + (i % 2) * 0.05;
        const rr = R + 1.6 + (i % 3) * 0.3;
        const rock = k.mesh(new T.DodecahedronGeometry(0.45 + (i % 3) * 0.25, 0), 0xa9a2b8, Math.cos(a) * rr, iy - 0.55, Math.sin(a) * rr, { parent: isl });
        rock.rotation.set(i, i * 2, 0);
      }
      if (o.trees !== false) {
        const trees = [];
        const N = 15;
        for (let i = 0; i < N; i++) {
          const a = Math.PI * (0.98 + (i / (N - 1)) * 1.04) + (Math.random() - 0.5) * 0.05;
          const r = R - 1.1 + (i % 3) * 0.55;
          trees.push([Math.cos(a) * r, Math.sin(a) * r, i]);
        }
        trees.forEach(([x, z, i]) => {
          const kind = i % 3;
          const g = k.group(x, iy, z, isl);
          const s = 0.85 + (i % 4) * 0.12;
          g.scale.setScalar(s);
          if (kind === 0) { // palm tree
            for (let j = 0; j < 5; j++) k.cyl(0.13 - j * 0.012, 0.15 - j * 0.012, 0.5, C.wood, j * 0.07, 0.25 + j * 0.47, 0, { parent: g, edges: false });
            for (let j = 0; j < 6; j++) {
              const leaf = k.mesh(new T.SphereGeometry(0.75, 8, 6), j % 2 ? 0x3ccf6e : 0x2fb85e, 0.35, 2.55, 0, { parent: g, edges: false });
              leaf.scale.set(1, 0.14, 0.32);
              leaf.position.set(0.35 + Math.cos(j) * 0.55, 2.45, Math.sin(j) * 0.55);
              leaf.rotation.y = -j; leaf.rotation.z = -0.35;
            }
            k.ball(0.12, 0x7a4b2a, 0.4, 2.35, 0.12, { parent: g });
          } else if (kind === 1) { // round tree
            k.cyl(0.14, 0.2, 1.1, C.wood, 0, 0.55, 0, { parent: g, edges: false });
            k.mesh(new T.IcosahedronGeometry(0.85, 0), 0x45c96a, 0, 1.6, 0, { parent: g, thr: 10 });
            k.mesh(new T.IcosahedronGeometry(0.55, 0), 0x6fe08a, 0.35, 2.15, 0.2, { parent: g, edges: false });
            if (i % 2) for (let f = 0; f < 3; f++) k.ball(0.09, [C.red, C.orange, C.pink][f], Math.cos(f * 2) * 0.7, 1.5 + f * 0.15, Math.sin(f * 2) * 0.7, { parent: g });
          } else { // pine
            k.cyl(0.12, 0.16, 0.6, C.wood, 0, 0.3, 0, { parent: g, edges: false });
            k.cone(0.85, 1.3, 0x22a65a, 0, 1.1, 0, { parent: g, seg: 7 });
            k.cone(0.62, 1.1, 0x2fbf68, 0, 1.75, 0, { parent: g, seg: 7 });
          }
        });
        // bushes & flowers sprinkled on the sides
        for (let i = 0; i < 10; i++) {
          const a = Math.PI * (0.9 + i * 0.13), r = R - 0.5;
          const b = k.mesh(new T.IcosahedronGeometry(0.35 + (i % 3) * 0.1, 0), i % 2 ? 0x5fd879 : 0x3fbf65, Math.cos(a) * r, iy + 0.2, Math.sin(a) * r, { parent: isl, edges: false });
          b.scale.y = 0.7;
          k.ball(0.08, [C.yellow, C.pink, 0xffffff][i % 3], Math.cos(a) * r + 0.2, iy + 0.48, Math.sin(a) * r, { parent: isl });
        }
      }
    }

    // Sailboat
    if (o.sea !== false) {
      const b = k.group(-26, seaY, -30, scene);
      k.box(3, 0.6, 1.1, 0xc0562f, 0, 0.3, 0, { parent: b });
      k.cyl(0.06, 0.06, 3.2, C.dark, 0, 2.1, 0, { parent: b, edges: false });
      const sail = k.mesh(new T.ConeGeometry(1.1, 2.6, 3), 0xffffff, 0.55, 2.1, 0, { parent: b });
      sail.scale.z = 0.08;
      k.box(0.5, 0.3, 0.02, C.pink, 0.25, 3.6, 0, { parent: b, edges: false });
      env.boat = b;
    }

    // Seagulls
    for (let i = 0; i < 3; i++) {
      const g = k.group(0, 0, 0, scene);
      const w1 = k.box(0.8, 0.05, 0.18, 0xffffff, -0.38, 0, 0, { parent: g, edges: false });
      const w2 = k.box(0.8, 0.05, 0.18, 0xffffff, 0.38, 0, 0, { parent: g, edges: false });
      env.birds.push({ g, w1, w2, r: 16 + i * 4, h: 7.5 + i * 1.6, sp: 0.18 + i * 0.05, ph: i * 2.1 });
    }

    st.env = env;
  };

  Kit.updateEnv = function (st, t) {
    const env = st.env;
    if (!env) return;
    if (env.waves) {
      const pos = env.waves.geo.attributes.position, a = pos.array, b = env.waves.base;
      for (let i = 0; i < a.length; i += 3) {
        const x = b[i], z = b[i + 2];
        a[i + 1] = Math.sin(x * 0.18 + t * 1.1) * 0.22 + Math.cos(z * 0.23 + t * 0.8) * 0.22;
      }
      pos.needsUpdate = true;
      env.waves.geo.computeVertexNormals();
    }
    if (env.boat) { env.boat.position.y = Math.sin(t * 1.2) * 0.2 - 0.95; env.boat.rotation.z = Math.sin(t * 0.9) * 0.06; env.boat.position.x = -26 + Math.sin(t * 0.05) * 8; }
    env.birds.forEach((bd) => {
      const a = t * bd.sp + bd.ph;
      bd.g.position.set(Math.cos(a) * bd.r, bd.h + Math.sin(t * 0.7 + bd.ph) * 0.6, Math.sin(a) * bd.r - 8);
      bd.g.rotation.y = -a;
      const f = Math.sin(t * 7 + bd.ph) * 0.5;
      bd.w1.rotation.z = f; bd.w2.rotation.z = -f;
    });
    env.clouds.forEach((c, i) => (c.position.x += 0.01 * (i % 2 ? 1 : -1)));
  };
})();
