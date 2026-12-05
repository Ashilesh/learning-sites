/* Extra chapter: From breadboard to real product — soldering, PCBs, enclosures */
(function () {
  const joint = (kind) => {
    const pin = '<rect x="46" y="8" width="8" height="64" fill="#c9ced6" stroke="currentColor" stroke-width="2"/>';
    const board = '<rect x="6" y="70" width="88" height="14" fill="var(--green)" stroke="currentColor" stroke-width="2"/><rect x="28" y="66" width="44" height="6" fill="#e8b730"/>';
    const s = {
      good: '<path d="M28 68 Q44 64 47 30 L53 30 Q56 64 72 68 Z" fill="#d8dde6" stroke="currentColor" stroke-width="2"/>',
      cold: '<ellipse cx="50" cy="50" rx="18" ry="15" fill="#9aa0b4" stroke="currentColor" stroke-width="2"/><path d="M38 46 q4 -3 8 0 M52 56 q4 -3 8 0" stroke="currentColor" fill="none"/>',
      bridge: '<path d="M20 68 Q30 44 50 46 Q70 44 80 68 Z" fill="#d8dde6" stroke="currentColor" stroke-width="2"/><rect x="76" y="8" width="8" height="64" fill="#c9ced6" stroke="currentColor" stroke-width="2"/>',
      thin: '<path d="M40 68 Q46 66 47 58 L53 58 Q54 66 60 68 Z" fill="#d8dde6" stroke="currentColor" stroke-width="2"/>'
    }[kind];
    return `<svg viewBox="0 0 100 90" style="width:100%;max-width:150px" aria-hidden="true">${board}${kind === 'bridge' ? '' : ''}${s}${pin}</svg>`;
  };
  IOT.add({
    id: 'c27', n: 18.6, color: 'green', level: 'Intermediate → Advanced', short: 'Breadboard to PCB', title: 'From breadboard to real product: soldering, PCBs and boxes',
    sub: 'make it permanent: solder joints, perfboard, designing a PCB layer by layer and choosing an enclosure', tag: 'a PCB, layer by layer',
    html: `
${IOT.kid('A breadboard is like <b>LEGO</b>: quick to build, easy to change — and it falls apart if you shake it. A <b>PCB</b> (printed circuit board) is like gluing your model into a real toy: the wires become flat <b>copper roads</b> printed on a board, and every part is <b>soldered</b> in place.')}
<div data-stage></div>
<h3>Three ways to make it permanent</h3>
<div class="grid">
  <div class="card" style="--c:var(--orange)"><h4>Perfboard / stripboard</h4><p class="small">A board full of holes. Solder parts in and join them with wire or copper strips. Cheap, no waiting — perfect for one-offs.</p></div>
  <div class="card" style="--c:var(--blue)"><h4>Proto shield / carrier</h4><p class="small">Ready-made boards with a socket for your ESP32 and screw terminals. Plug-and-solder, tidy and strong.</p></div>
  <div class="card" style="--c:var(--green)"><h4>Your own PCB</h4><p class="small">Design it in free <b>KiCad</b>, upload the files, and a factory sends 5–10 boards in about a week, often for the price of a pizza.</p></div>
</div>
<h3>Soldering in four moves</h3>
<div class="two">
  <ol class="steps-list">
    <li><b>Heat</b>: touch the iron (330–360 °C) to the <b>pad and the pin</b> together for 1–2 s.</li>
    <li><b>Feed</b>: push solder into the joint (not onto the iron). It melts and flows around the pin.</li>
    <li><b>Remove</b> the solder, then the iron. Don’t move the part for 2 seconds.</li>
    <li><b>Look</b>: a good joint is a smooth, shiny little volcano. Trim the leg.</li>
  </ol>
  <div class="grid g4" style="margin:0">
    <div class="figure center">${joint('good')}<p class="small"><b style="color:var(--green)">Good</b>: shiny cone</p></div>
    <div class="figure center">${joint('cold')}<p class="small"><b style="color:var(--red)">Cold</b>: dull ball — reheat</p></div>
    <div class="figure center">${joint('bridge')}<p class="small"><b style="color:var(--red)">Bridge</b>: two pins joined — wick it</p></div>
    <div class="figure center">${joint('thin')}<p class="small"><b style="color:var(--orange)">Too little</b>: add solder</p></div>
  </div>
</div>
<div class="callout" style="--c:var(--red)"><b>Safety.</b> The tip is hotter than an oven — always put the iron back in its stand. Wear safety glasses (cut legs fly!), keep a fan or fume extractor pulling smoke away, and wash your hands after handling solder, especially leaded solder.</div>
<h3>Designing your own PCB</h3>
<div class="flow">
  <div class="box" style="--c:var(--blue)"><b>1. Schematic</b>draw the circuit</div><div class="arrow">→</div>
  <div class="box" style="--c:var(--purple)"><b>2. Footprints</b>pick each part’s shape</div><div class="arrow">→</div>
  <div class="box" style="--c:var(--orange)"><b>3. Layout</b>place parts, draw tracks</div><div class="arrow">→</div>
  <div class="box" style="--c:var(--pink)"><b>4. Check (DRC)</b>gaps, widths, holes</div><div class="arrow">→</div>
  <div class="box" style="--c:var(--green)"><b>5. Gerbers</b>files to the factory</div>
</div>
<div class="two">
  <div class="widget" style="--c:var(--orange)"><h4>How wide should a track be?</h4>
    <div class="ctl"><label for="twI">Current</label><input type="range" id="twI" min="0.1" max="5" step="0.1" value="1"><output id="twIo"></output></div>
    <div class="ctl"><label for="twT">Allowed warming</label><input type="range" id="twT" min="5" max="40" step="5" value="10"><output id="twTo"></output></div>
    <p><span class="readout" id="twOut"></span></p><p class="small" id="twNote"></p>
  </div>
  <div class="grid g2" style="margin:0">
    <div class="sticky" style="--s:var(--green-s)"><h4>Ground plane</h4>Fill a whole layer with copper connected to GND. Less noise, easier routing.</div>
    <div class="sticky" style="--s:var(--blue-s)"><h4>Decoupling</h4>A 100 nF capacitor right next to every chip’s power pin, plus 10–22 µF near the ESP32.</div>
    <div class="sticky" style="--s:var(--pink-s)"><h4>Antenna keep-out</h4>No copper or metal under or around the ESP32’s antenna — let it hang over the board edge.</div>
    <div class="sticky" style="--s:var(--yellow-s)"><h4>Label everything</h4>Pin names, polarity (+/−), version number and test points in the silkscreen.</div>
  </div>
</div>
<h3>Choose a box: IP ratings</h3>
<div class="tbl scroll"><table class="stack"><thead><tr><th>Rating</th><th>Keeps out</th><th>Good for</th></tr></thead><tbody>
  <tr><td data-l="Rating"><b>IP20</b></td><td data-l="Keeps out">fingers; no water protection</td><td data-l="Good for">indoor gadgets on a shelf</td></tr>
  <tr><td data-l="Rating"><b>IP44</b></td><td data-l="Keeps out">small objects, splashes</td><td data-l="Good for">kitchens, bathrooms</td></tr>
  <tr><td data-l="Rating"><b>IP54</b></td><td data-l="Keeps out">most dust, splashes from any side</td><td data-l="Good for">garages, workshops</td></tr>
  <tr><td data-l="Rating"><b>IP65</b></td><td data-l="Keeps out">all dust, water jets</td><td data-l="Good for">outdoor sensors, under a roof edge</td></tr>
  <tr><td data-l="Rating"><b>IP67</b></td><td data-l="Keeps out">all dust, dunked 1 m for 30 min</td><td data-l="Good for">gardens, puddles, boats</td></tr>
</tbody></table></div>
<p class="small">First digit = solids (0–6), second = water (0–8). Sensors for air (temperature, humidity, gas) need a <b>vent</b> or a membrane — a sealed box measures its own air. Use <b>cable glands</b> for wires and PETG or ASA, not PLA, for 3D-printed boxes in the sun.</p>
${IOT.quiz([
  { q: 'Your solder joint is a dull grey ball sitting on the pin. What happened?', o: ['A cold joint — the pad wasn’t heated; reheat pad and pin together', 'Perfect joint', 'The solder is too shiny'], a: 0, why: 'Heat the pad and pin, then feed solder into them, not onto the iron.' },
  { q: 'Why keep copper away from the ESP32 module’s antenna?', o: ['Metal near it detunes the antenna and kills Wi-Fi range', 'Copper is expensive', 'It makes the board heavy'], a: 0, why: 'Place the antenna at the board edge with a keep-out zone on every layer.' },
  { q: 'An outdoor sensor box must survive rain and garden hoses. Which rating?', o: ['IP65 or better', 'IP20', 'Any cardboard box'], a: 0, why: 'IP65 = dust-tight and protected against water jets. Still add a vent membrane for air sensors.' }
])}`,
    init(sec) {
      const q = (s) => sec.querySelector(s);
      const draw = () => {
        const I = +q('#twI').value, dT = +q('#twT').value;
        q('#twIo').textContent = I.toFixed(1) + ' A'; q('#twTo').textContent = '+' + dT + ' °C';
        const area = Math.pow(I / (0.048 * Math.pow(dT, 0.44)), 1 / 0.725), mil = area / 1.378, mm = mil * 0.0254;
        q('#twOut').innerHTML = `${Math.max(0.15, mm).toFixed(2)} mm <small>outer layer, 1 oz copper</small>`;
        q('#twNote').innerHTML = (mm < 0.15 ? 'Tiny current: use the factory minimum (~0.15–0.2 mm). ' : '') + 'Signal tracks are usually 0.2–0.25 mm; power tracks 0.5–1 mm or more. This uses the IPC-2221 rule of thumb — inner layers need about twice the width.';
      };
      ['#twI', '#twT'].forEach((s) => q(s).addEventListener('input', draw)); draw();
    },
    scene(ctx) {
      const { C, THREE } = ctx;
      ctx.box(19, 0.2, 10.5, 0x5a7fae, { y: -0.1 }); // blue anti-static mat
      /* breadboard prototype on the left */
      const bb = KIT.breadboard(ctx, { x: -6.3, z: 0.2, w: 4.8, d: 3.2 });
      ctx.chip(1.0, 0.6, 'ESP', { x: -6.6, y: 0.36, z: 0.2, size: 26 });
      ctx.led(C.red, { x: -4.7, y: 0.36, z: -0.6, r: 0.15 });
      ctx.resistor({ x: -5.2, y: 0.42, z: 0.9, s: 0.6 });
      [[C.red, -7.8, -5.2], [C.blue, -7.4, -4.6], [C.yellow, -6.2, -4.9], [C.green, -7.0, -5.6]].forEach(([c, x1, x2], i) => ctx.wire([[x1, 0.38, -1.0 + i * 0.5], [(x1 + x2) / 2, 1.1 + i * 0.15, -0.8 + i * 0.5], [x2, 0.38, -0.6 + i * 0.5]], c, { r: 0.04 }));
      const bbL = ctx.label([-6.3, 1.6, 0.2], '<b>breadboard prototype</b><small>wobbly wires</small>', { color: 'var(--orange)' });
      /* PCB layers */
      const BX = 1.6, BW = 6, BD = 4, base = 0.35;
      const toC = (x, z, W, H) => [(x + BW / 2) / BW * W, (z + BD / 2) / BD * H];
      const traces = [
        [[-2.6, 0], [-1.9, 0], [-1.9, -0.8], [-1.35, -0.8]],
        [[-1.05, -0.8], [-0.5, -0.8], [-0.5, -0.2], [0.0, -0.2]],
        [[1.6, 0.3], [1.9, 0.3], [1.9, 1.2], [2.0, 1.2]],
        [[2.2, 1.2], [2.45, 1.2]],
        [[1.6, -0.3], [2.1, -0.3], [2.1, -1.2], [2.3, -1.2]],
        [[-1.2, -0.35], [-1.2, -0.65]],
        [[0.4, 0.6], [0.4, 1.4], [-1.4, 1.4], [-1.4, 0.9]]
      ];
      const pads = [[-2.6, 0, 0.5, 0.7], [-1.2, -0.8, 0.5, 0.35], [-1.2, -0.25, 0.3, 0.2], [-0.4, -1.25, 0.3, 0.2], [0.8, 0, 1.7, 1.3], [1.9 + 0.2, 1.2, 0.32, 0.2], [2.6, 1.2, 0.28, 0.2], [2.6, -1.2, 0.3, 1.1], [-1.4, 0.9, 0.3, 0.3]];
      const layer = (y, draw, opts = {}) => { const g = ctx.group({ x: BX, y }); ctx.canvasPlane(BW, BD, 768, 512, draw, Object.assign({ parent: g, rx: -Math.PI / 2, transparent: true }, opts)); return g; };
      const copperTop = layer(base + 0.1, (g, W, H) => {
        g.clearRect(0, 0, W, H); g.strokeStyle = '#e08a2c'; g.lineCap = 'round'; g.lineJoin = 'round';
        traces.forEach((tr) => { g.lineWidth = tr === traces[0] || tr === traces[1] ? 18 : 10; g.beginPath(); tr.forEach(([x, z], i) => { const [cx, cy] = toC(x, z, W, H); i ? g.lineTo(cx, cy) : g.moveTo(cx, cy); }); g.stroke(); });
        g.fillStyle = '#f0a040'; pads.forEach(([x, z, w, d]) => { const [cx, cy] = toC(x, z, W, H); g.fillRect(cx - w / BW * W / 2, cy - d / BD * H / 2, w / BW * W, d / BD * H); });
        g.fillStyle = '#ffd27a'; [[-0.5, -0.5], [0.4, 1.0], [-1.9, -0.4]].forEach(([x, z]) => { const [cx, cy] = toC(x, z, W, H); g.beginPath(); g.arc(cx, cy, 11, 0, 7); g.fill(); });
      });
      const core = ctx.group({ x: BX, y: base });
      ctx.box(BW, 0.16, BD, 0xd9c27e, { parent: core });
      const vias = [[-0.5, -0.5], [0.4, 1.0], [-1.9, -0.4]].map(([x, z]) => ctx.cyl(0.07, 0.07, 0.5, C.gold, { parent: core, x, z, edges: false }));
      const copperBot = layer(base - 0.1, (g, W, H) => {
        g.clearRect(0, 0, W, H); g.fillStyle = 'rgba(224,138,44,.85)'; g.fillRect(14, 14, W - 28, H - 28);
        g.strokeStyle = 'rgba(255,220,150,.6)'; g.lineWidth = 2; for (let x = -H; x < W; x += 26) { g.beginPath(); g.moveTo(x, H); g.lineTo(x + H, 0); g.stroke(); }
        g.clearRect(0, 0, W * 0.12, H);
      });
      const mask = ctx.group({ x: BX, y: base + 0.13 });
      ctx.box(BW, 0.03, BD, C.pcb, { parent: mask, mo: { transparent: true, opacity: 0.62, depthWrite: false } });
      const silk = layer(base + 0.17, (g, W, H) => {
        g.clearRect(0, 0, W, H); g.strokeStyle = '#ffffff'; g.fillStyle = '#ffffff'; g.lineWidth = 4;
        pads.slice(0, 8).forEach(([x, z, w, d], i) => { if (i === 2 || i === 3) return; const [cx, cy] = toC(x, z, W, H); g.strokeRect(cx - w / BW * W / 2 - 8, cy - d / BD * H / 2 - 8, w / BW * W + 16, d / BD * H + 16); });
        g.font = '700 30px JetBrains Mono, monospace'; g.textAlign = 'center';
        [['J1', -2.6, 0.7], ['U2', -1.2, -1.2], ['U1', 0.8, -0.95], ['R1', 2.1, 1.6], ['D1', 2.6, 1.6], ['P1', 2.6, -1.95]].forEach(([t, x, z]) => { const [cx, cy] = toC(x, z, W, H); g.fillText(t, cx, cy + 10); });
        g.font = '700 34px Caveat, cursive'; g.fillText('MY IoT BOARD v1.0', W * 0.36, H * 0.9);
        g.beginPath(); g.arc(W * 0.92, H * 0.88, 16, 0, 7); g.stroke(); g.fillText('+', W * 0.92, H * 0.89 + 10);
      });
      /* components (they sit on top of everything) */
      const parts = ctx.group({ x: BX, y: base + 0.2 });
      const mk = [];
      mk.push(ctx.box(0.6, 0.28, 0.8, C.silver, { parent: parts, x: -2.6, y: 0.14 }));
      mk.push(ctx.box(0.5, 0.16, 0.38, C.black, { parent: parts, x: -1.2, y: 0.08, z: -0.8 }));
      mk.push(ctx.box(0.26, 0.14, 0.16, 0xc9a26b, { parent: parts, x: -1.2, y: 0.07, z: -0.25 }));
      mk.push(ctx.box(0.26, 0.14, 0.16, 0xc9a26b, { parent: parts, x: -0.4, y: 0.07, z: -1.25 }));
      const mod = ctx.group({ parent: parts, x: 0.8 }); mk.push(mod);
      ctx.box(1.6, 0.16, 1.25, C.silver, { parent: mod, y: 0.08 });
      const mt = ctx.text('ESP32-WROOM', { w: 1.4, h: 0.26, size: 28, color: '#3a3f55', pw: 384, ph: 72 }); mt.rotation.x = -Math.PI / 2; mt.position.y = 0.17; mod.add(mt);
      mk.push(ctx.box(0.3, 0.1, 0.16, C.black, { parent: parts, x: 2.1, y: 0.05, z: 1.2 }));
      const led = ctx.box(0.26, 0.12, 0.16, C.red, { parent: parts, x: 2.6, y: 0.06, z: 1.2, mo: { emissive: 0 } }); mk.push(led);
      const hdr = ctx.group({ parent: parts, x: 2.6, z: -1.2, ry: Math.PI / 2 }); ctx.header(4, { parent: hdr, pinH: 0.6 }); mk.push(hdr);
      mk.forEach((m) => (m.userData.y0 = m.position.y));
      /* soldering iron, solder and smoke */
      const iron = ctx.group({ x: BX + 4.6, y: 3.2, z: -2.2 });
      ctx.cyl(0.16, 0.2, 2.2, C.blue, { parent: iron, y: 1.4 }); ctx.cyl(0.07, 0.09, 0.9, C.silver, { parent: iron, y: -0.05 }); ctx.cone(0.07, 0.3, C.silver, { parent: iron, y: -0.65, rx: Math.PI });
      iron.rotation.z = 0.6; iron.visible = false;
      const blob = ctx.cone(0.12, 0.2, 0xd8dde6, { x: BX + 2.6, y: base + 0.45, z: -1.2 + 0.25 }); blob.visible = false;
      const smoke = [0, 1, 2, 3].map(() => ctx.sphere(0.16, 0xd5d8e2, { mo: { transparent: true, opacity: 0.5 } }));
      /* enclosure */
      const box = ctx.group({ x: BX, y: 0 });
      const walls = [];
      [[0, 0, -2.35, 6.8, 0.1], [0, 0, 2.35, 6.8, 0.1], [-3.35, 0, 0, 0.1, 4.8], [3.35, 0, 0, 0.1, 4.8]].forEach(([x, , z, w, d]) => walls.push(ctx.box(w, 1.2, d, 0x8d93a8, { parent: box, x, y: 0.6, z, mo: { transparent: true, opacity: 0.55, depthWrite: false } })));
      const lid = ctx.box(6.9, 0.14, 4.9, 0x8d93a8, { parent: box, y: 1.27, mo: { transparent: true, opacity: 0.6, depthWrite: false } });
      const gland = ctx.cyl(0.25, 0.25, 0.35, C.black, { parent: box, x: -3.55, y: 0.6, rz: Math.PI / 2 });
      box.visible = false;
      /* labels + current flows on the copper */
      const anc = (g, x) => { const o = new THREE.Object3D(); o.position.set(x, 0, 0); g.add(o); return o; };
      const L = {
        silk: ctx.label(anc(silk, 3.4), '<b>silkscreen</b><small>white labels</small>', { dy: 0.1, color: 'var(--ink)', hidden: true }),
        mask: ctx.label(anc(mask, -3.4), '<b>solder mask</b><small>green paint</small>', { dy: 0.1, color: 'var(--green)', hidden: true }),
        top: ctx.label(anc(copperTop, 3.4), '<b>top copper</b><small>the roads</small>', { dy: 0.1, color: 'var(--orange)', hidden: true }),
        core: ctx.label(anc(core, -3.4), '<b>FR4 core</b><small>fibreglass</small>', { dy: 0.2, color: 'var(--brown, #8a5a3b)', hidden: true }),
        bot: ctx.label(anc(copperBot, 3.4), '<b>bottom copper</b><small>ground plane</small>', { dy: 0.1, color: 'var(--orange)', hidden: true }),
        via: ctx.label(vias[1], '<b>via</b><small>a copper tube between layers</small>', { dy: 0.35, color: 'var(--yellow)', hidden: true }),
        pcb: ctx.label([BX, 1.6, 0], '<b>printed circuit board</b>', { color: 'var(--green)' }),
        tool: ctx.label([BX + 2.6, 1.6, -1.2], '', { color: 'var(--blue)', hidden: true }),
        box: ctx.label([BX, 2.2, 0], '<b>IP65 box</b><small>gasket + cable gland</small>', { color: 'var(--purple)', hidden: true })
      };
      const poly = (pts, y) => {
        const P = pts.map(([x, z]) => new THREE.Vector3(x, y, z)), Ls = [0];
        for (let i = 1; i < P.length; i++) Ls.push(Ls[i - 1] + P[i].distanceTo(P[i - 1]));
        const tot = Ls[Ls.length - 1];
        return { getPointAt(u, t = new THREE.Vector3()) { const d = u * tot; let i = 1; while (i < Ls.length - 1 && Ls[i] < d) i++; return t.lerpVectors(P[i - 1], P[i], (d - Ls[i - 1]) / ((Ls[i] - Ls[i - 1]) || 1)); } };
      };
      const flows = [traces[0], traces[1], traces[2], traces[4], traces[6]].map((tr, i) => ctx.flow(poly(tr, 0.06), { parent: copperTop, color: i < 2 ? C.red : C.yellow, n: 4, speed: 0.5, size: 0.07 }).set(false));
      /* animation state */
      const st = { e: 0, eGoal: 0, drop: 1, dropGoal: 1, solder: false, boxGoal: 0, box: 0 };
      let solT = 0;
      ctx.update((dt, t) => {
        st.e += (st.eGoal - st.e) * Math.min(1, dt * 2.2);
        const e = st.e;
        copperBot.position.y = base - 0.1 - e * 1.3;
        core.position.y = base;
        copperTop.position.y = base + 0.1 + e * 1.3;
        mask.position.y = base + 0.13 + e * 2.6;
        silk.position.y = base + 0.17 + e * 3.9;
        // components drop in one after another
        st.drop += (st.dropGoal - st.drop) * Math.min(1, dt * 1.2);
        parts.position.y = base + 0.2 + e * 5.0;
        mk.forEach((m, i) => { const k = Math.min(1, Math.max(0, st.drop * mk.length - i)); m.position.y = m.userData.y0 + (1 - k) * 3.5; m.visible = k > 0.02; });
        led.material.emissive.setHex(st.drop > 0.98 && Math.sin(t * 5) > 0 ? 0x991111 : 0);
        // soldering
        iron.visible = st.solder; blob.visible = st.solder;
        if (st.solder) {
          solT = (solT + dt) % 4;
          const k = Math.min(1, solT / 1.2); iron.position.set(BX + 4.6 - k * 1.7, 3.2 - k * 2.0, -2.2 + k * 0.7);
          const g = Math.min(1, Math.max(0, (solT - 1.2) / 1.5)); blob.scale.setScalar(0.2 + g * 1.0);
          smoke.forEach((s, i) => { const p = ((solT - 1.2) / 2.6 + i / 4) % 1; s.visible = solT > 1.2; s.position.set(BX + 2.7 + Math.sin(p * 6 + i) * 0.2, base + 0.6 + p * 2.2, -0.95); s.material.opacity = 0.5 * (1 - p); s.scale.setScalar(0.6 + p * 1.6); });
          L.tool.set(solT < 1.2 ? '<b>heat pad + pin</b>' : solT < 2.8 ? '<b>feed solder</b><small>it flows into a cone</small>' : '<b>iron away — shiny joint ✓</b>');
        } else smoke.forEach((s) => (s.visible = false));
        // enclosure
        st.box += (st.boxGoal - st.box) * Math.min(1, dt * 1.6);
        box.visible = st.box > 0.02; lid.position.y = 1.27 + (1 - st.box) * 3; walls.forEach((w) => (w.material.opacity = 0.55 * st.box)); lid.material.opacity = 0.6 * st.box;
      });
      const show = (o) => {
        st.eGoal = o.e || 0; st.dropGoal = o.parts ?? 1; st.solder = !!o.solder; st.boxGoal = o.box ? 1 : 0;
        if (o.restart) st.drop = 0;
        ['silk', 'mask', 'top', 'core', 'bot'].forEach((k) => L[k].show(!!o.layers));
        L.via.show(!!o.via); L.pcb.show(!o.layers && !o.box); L.tool.show(!!o.solder); L.box.show(!!o.box); bbL.show(!!o.bb);
        flows.forEach((f) => f.set(!!o.via));
      };
      [[copperTop, 2], [core, 1], [mask, 1], [silk, 1], [parts, 3], [bb, 0]].forEach(([o, k]) => ctx.onPick(o, () => ctx.goStep(k)));
      return {
        view: { target: [-1.6, 0.8, 0.2], dist: 15, theta: 0, phi: 0.95 }, narrowK: 1.35,
        steps: [
          { t: 'Breadboard → real board', chip: 'Why a PCB', d: 'On the left, the <b>breadboard</b> prototype: great for trying ideas, but wires wobble loose. On the right, the same circuit as a <b>PCB</b>: small, strong and easy to copy 100 times.', on() { show({ bb: true, parts: 1 }); }, dur: 6.5 },
          { t: 'The layers of a PCB', chip: 'Layers', d: 'A PCB is a sandwich: a <b>fibreglass core</b> (FR4), thin <b>copper</b> on both sides, green <b>solder mask</b> paint that stops solder going where it shouldn’t, and white <b>silkscreen</b> labels.', on() { show({ e: 1, parts: 0, layers: true }); }, view: { target: [1.6, 1.9, 0], dist: 12.5, theta: 0.55, phi: 1.02 }, dur: 8 },
          { t: 'Copper roads and vias', chip: 'Tracks', d: 'The copper is etched into <b>tracks</b>: wide ones carry power (red dots), thin ones carry signals (yellow). A <b>via</b> is a tiny copper-plated hole that hops a signal to the other layer. The bottom layer is one big <b>ground plane</b>.', on() { show({ e: 0.55, parts: 0, via: true }); }, view: { target: [1.6, 1.0, 0], dist: 9.5, theta: 0.3, phi: 0.75 }, dur: 8 },
          { t: 'Placing the parts', chip: 'Assemble', d: 'Each part lands on its <b>pads</b>: USB socket, regulator, capacitors, the ESP32 module, a resistor, an LED and a pin header. Factories use pick-and-place robots and an oven; at home you solder.', on() { show({ parts: 1, restart: true }); }, view: { target: [1.6, 0.6, 0], dist: 9, theta: 0.15, phi: 0.85 }, dur: 8 },
          { t: 'Soldering a joint', chip: 'Solder', d: '<b>Heat</b> the pad and pin together, <b>feed</b> solder into the joint, take the solder away, then the iron. A good joint is a shiny cone. Smoke = flux burning; keep it away from your face.', on() { show({ parts: 1, solder: true }); }, view: { target: [BX + 2.6, 1.0, -1.0], dist: 6, theta: 0.6, phi: 0.95 }, dur: 9 },
          { t: 'Into a box', chip: 'Enclosure', d: 'A box protects against fingers, dust and rain. Pick an <b>IP rating</b> for the place it lives, add a <b>cable gland</b> for wires and a vent if a sensor needs fresh air.', on() { show({ parts: 1, box: true }); }, view: { target: [1.6, 0.9, 0], dist: 10, theta: 0.35, phi: 0.9 }, dur: 7 }
        ]
      };
    }
  });
})();
