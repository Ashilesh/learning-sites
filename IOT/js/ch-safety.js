/* Extra chapter: Safety — mains electricity, short circuits, batteries and certification */
(function () {
  const cases = [
    ['Touching both ends of a 9 V battery with dry fingers', 0, 'Safe: 9 V can’t push a dangerous current through dry skin. (Don’t lick it!)'],
    ['A LiPo battery that has puffed up like a pillow', 2, 'Danger: it can catch fire. Stop using it, keep it on a non-flammable surface and take it to battery recycling.'],
    ['Wiring a relay module to a lamp’s 230 V cable on a breadboard', 2, 'Danger: mains on a breadboard means exposed live metal. Use a certified smart plug or ask a qualified electrician.'],
    ['Powering a 5 m LED strip (≈18 A) through Dupont jumper wires', 2, 'Danger: thin wires get hot enough to melt and start a fire. Use thick wires and a fuse.'],
    ['Running an ESP32 from a USB phone charger', 0, 'Safe: a certified charger keeps mains sealed inside and gives you 5 V.'],
    ['Opening an old microwave or TV to grab parts', 2, 'Danger: big capacitors inside can hold a deadly charge long after unplugging.'],
    ['Soldering without glasses', 1, 'Careful: cut legs and solder blobs fly. Glasses take 2 seconds to put on.'],
    ['A 12 V car battery shorted with a spanner', 2, 'Danger: low voltage but hundreds of amps — the spanner can glow red and the battery can explode.']
  ];
  const lvl = [['Safe', 'green'], ['Careful', 'orange'], ['Danger', 'red']];
  IOT.add({
    id: 'c33', n: 16.5, color: 'red', level: 'Everyone', short: 'Safety & rules', title: 'Safety first: mains, short circuits, batteries and certification',
    sub: 'what can hurt you, what can burn, and the rules a product must pass before it’s sold', tag: 'low voltage vs mains',
    html: `
${IOT.kid('The wall socket is a <b>dragon</b>: enormously strong, and it can hurt you badly. The little batteries we use are <b>kittens</b> — mostly friendly, but they can still scratch (heat and fire) if you squeeze them the wrong way. In IoT we play with kittens. Only trained experts in armour work with dragons.')}
<div class="callout" style="--c:var(--red)"><b>Rule number one.</b> Never open, wire or touch mains electricity (120 V / 230 V from the wall) for a project. To switch mains things, use a ready-made, <b>certified</b> smart plug or relay box, or ask a qualified electrician.</div>
<div data-stage></div>
<h3>Voltage zones</h3>
<div class="tbl scroll"><table class="stack"><thead><tr><th>Zone</th><th>Examples</th><th>Main danger</th></tr></thead><tbody>
  <tr><td data-l="Zone"><b style="color:var(--green)">Below ~30 V</b></td><td data-l="Examples">USB 5 V, 3.3 V logic, AA packs, 12 V LED strips</td><td data-l="Danger">Not a shock risk — but <b>short circuits</b> can make wires and batteries very hot</td></tr>
  <tr><td data-l="Zone"><b style="color:var(--orange)">30–60 V DC</b></td><td data-l="Examples">e-bike batteries, solar strings, PoE</td><td data-l="Danger">Shocks start to be felt; high energy</td></tr>
  <tr><td data-l="Zone"><b style="color:var(--red)">Mains 120/230 V AC</b></td><td data-l="Examples">wall sockets, lamps, heaters</td><td data-l="Danger">Can stop a heart (~30 mA across the chest is enough) and start fires</td></tr>
</tbody></table></div>
<h3>Safe, careful or danger?</h3>
<div class="grid g2" id="sfCases">${cases.map(([t], i) => `<div class="card" style="--c:var(--ink)" data-i="${i}"><p>${t}</p><p class="pill-row" style="margin:6px 0 0">${lvl.map(([l, c], k) => `<button class="pill" type="button" data-k="${k}" style="--c:var(--${c})">${l}</button>`).join('')}</p><p class="small" data-why></p></div>`).join('')}</div>
<p class="small" id="sfScore" aria-live="polite"></p>
<h3>Wires, fuses and fire</h3>
<div class="two">
  <div class="tbl scroll"><table><thead><tr><th>Wire</th><th>Rough max for short hobby runs</th></tr></thead><tbody>
    <tr><td>Breadboard / Dupont jumper (26–28 AWG)</td><td>~1 A</td></tr><tr><td>22 AWG hook-up wire</td><td>~3 A</td></tr>
    <tr><td>18 AWG</td><td>~7 A</td></tr><tr><td>14 AWG</td><td>~15 A</td></tr>
  </tbody></table></div>
  <ul class="checklist card" style="--c:var(--green)">
    <li>Put a <b>fuse</b> right next to every battery, rated below what the thinnest wire can take</li>
    <li>Re-settable <b>polyfuses</b> are great for USB-powered projects</li>
    <li>Red = +, black = −. Use connectors that only fit one way</li>
    <li>Charge lithium batteries on a hard surface, never under a pillow, and not unattended for hours</li>
  </ul>
</div>
<h3>Certification: before you sell it</h3>
<div class="tbl scroll"><table class="stack"><thead><tr><th>Mark</th><th>Where</th><th>What it proves</th></tr></thead><tbody>
  <tr><td data-l="Mark"><b>CE</b> / <b>UKCA</b></td><td data-l="Where">EU / UK</td><td data-l="Proves">Meets safety, radio and interference rules</td></tr>
  <tr><td data-l="Mark"><b>FCC</b> / <b>ISED</b></td><td data-l="Where">USA / Canada</td><td data-l="Proves">Its radio doesn’t disturb other devices</td></tr>
  <tr><td data-l="Mark"><b>UL</b> / <b>ETL</b></td><td data-l="Where">North America</td><td data-l="Proves">Independent lab safety testing (vital for mains products)</td></tr>
  <tr><td data-l="Mark"><b>RoHS</b></td><td data-l="Where">EU and many others</td><td data-l="Proves">No lead, mercury and other banned substances</td></tr>
  <tr><td data-l="Mark"><b>WEEE</b> (crossed bin)</td><td data-l="Where">EU</td><td data-l="Proves">Must be recycled, not thrown in normal rubbish</td></tr>
</tbody></table></div>
<div class="grid g4">
  <div class="sticky" style="--s:var(--green-s)"><h4>For yourself</h4>A project you build for your own use doesn’t need certificates — but it still must be safe.</div>
  <div class="sticky" style="--s:var(--blue-s)"><h4>Pre-certified modules</h4>Modules like the ESP32-WROOM already hold radio approvals, which makes certifying a product much cheaper.</div>
  <div class="sticky" style="--s:var(--purple-s)"><h4>Isolation</h4>Optocouplers and relays keep the low-voltage side and the high-voltage side separated by a gap (creepage distance).</div>
  <div class="sticky" style="--s:var(--pink-s)"><h4>If someone gets a shock</h4>Don’t touch them. Switch off the power first, then call for help.</div>
</div>
${IOT.quiz([
  { q: 'Why can a 3.7 V LiPo start a fire even though it can’t shock you?', o: ['A short circuit lets a huge current flow, making wires and the cell very hot', 'Its voltage is secretly 230 V', 'Lithium hates Wi-Fi'], a: 0, why: 'Low voltage, high current = heat. That’s why fuses and good wires matter.' },
  { q: 'Where does a fuse go?', o: ['As close to the battery’s + terminal as possible', 'At the far end, after the LED', 'Anywhere, it doesn’t matter'], a: 0, why: 'Then any short anywhere after it is protected.' },
  { q: 'You want your ESP32 to switch a 230 V lamp. Best choice?', o: ['A certified smart plug or relay box that keeps mains sealed away', 'A relay module on a breadboard', 'Two crocodile clips'], a: 0, why: 'Let certified products (or qualified electricians) handle mains. Your code just talks to them.' }
])}`,
    init(sec) {
      const box = sec.querySelector('#sfCases');
      box.addEventListener('click', (e) => {
        const b = e.target.closest('.pill'); if (!b) return;
        const card = b.closest('[data-i]'); if (card.dataset.done) return;
        const [, ans, why] = cases[+card.dataset.i], k = +b.dataset.k;
        card.dataset.done = k === ans ? 'ok' : 'no';
        card.querySelectorAll('.pill').forEach((p) => p.classList.toggle('on', +p.dataset.k === ans));
        card.style.setProperty('--c', `var(--${lvl[ans][1]})`);
        card.querySelector('[data-why]').innerHTML = `${k === ans ? '✓ Right! ' : '✗ Not quite. '}${why}`;
        const done = box.querySelectorAll('[data-done]'), ok = box.querySelectorAll('[data-done="ok"]');
        sec.querySelector('#sfScore').textContent = `${ok.length} of ${done.length} right so far (${cases.length} in total).`;
      });
    },
    scene(ctx) {
      const { C, THREE } = ctx;
      ctx.box(9.6, 0.2, 9, 0x2fa866, { x: -5, y: -0.1 });
      ctx.box(9.6, 0.2, 9, 0xd9463e, { x: 5.2, y: -0.1 });
      const barrier = ctx.box(0.3, 2.6, 9, C.sky, { x: 0.1, y: 1.3, mo: { transparent: true, opacity: 0.35, depthWrite: false } });
      const lowL = ctx.label([-5, 2.2, -3.0], '<b>low-voltage playground</b><small>3.3 V · 5 V · 12 V</small>', { color: 'var(--green)' });
      const highL = ctx.label([5.2, 2.6, -3.0], '<b>mains: 120 / 230 V AC</b><small>experts only</small>', { color: 'var(--red)' });
      /* low-voltage side: breadboard + ESP32 + LED, a LiPo, a fuse and a short circuit */
      KIT.breadboard(ctx, { x: -6.2, z: -2.4, w: 4.2, d: 2.6 });
      KIT.esp32(ctx, { x: -6.6, y: 0.4, z: -2.4, s: 0.45 });
      const led = ctx.led(C.green, { x: -4.6, y: 0.36, z: -2.0, r: 0.15 });
      const lipo = ctx.group({ x: -6.4, z: 1.4 });
      const pouch = ctx.box(2.0, 0.34, 1.3, C.silver, { parent: lipo, y: 0.17, mo: { emissive: 0 } });
      const bulge = ctx.sphere(1, C.silver, { parent: lipo, y: 0.3, seg: 28, mo: { emissive: 0 } }); bulge.visible = false;
      const lab = ctx.text('LiPo 3.7V', { w: 1.5, h: 0.45, size: 40, color: '#1f2335', bg: '#ffc928', pw: 256, ph: 76 }); lab.rotation.x = -Math.PI / 2; lab.position.y = 0.35; lipo.add(lab);
      [[-0.35, C.red], [0.35, C.ink]].forEach(([z, c]) => ctx.box(0.3, 0.06, 0.22, c, { parent: lipo, x: 1.1, y: 0.18, z }));
      const shortCv = ctx.curve([[-5.25, 0.22, 1.05], [-4.6, 0.7, 1.3], [-4.1, 0.6, 2.0], [-4.6, 0.5, 2.4], [-5.25, 0.22, 1.75]]);
      const shortW = new THREE.Mesh(new THREE.TubeGeometry(shortCv, 60, 0.045, 8), ctx.mat(C.silver, { emissive: 0 })); ctx.scene.add(shortW); shortW.visible = false;
      const fuse = ctx.group({ x: -4.45, y: 0.66, z: 1.45, ry: Math.PI / 2.6, s: 1.3 });
      ctx.cyl(0.16, 0.16, 0.9, C.sky, { parent: fuse, rz: Math.PI / 2, mo: { transparent: true, opacity: 0.4, depthWrite: false } });
      [-0.48, 0.48].forEach((x) => ctx.cyl(0.17, 0.17, 0.12, C.silver, { parent: fuse, x, rz: Math.PI / 2 }));
      const fWire = ctx.cyl(0.02, 0.02, 0.84, C.silver, { parent: fuse, rz: Math.PI / 2, edges: false });
      const soot = ctx.sphere(0.12, C.ink, { parent: fuse }); soot.visible = false; fuse.visible = false;
      const smoke = [0, 1, 2, 3, 4].map(() => ctx.sphere(0.18, 0x9aa0b4, { mo: { transparent: true, opacity: 0.5, depthWrite: false } }));
      const flame = ctx.cone(0.18, 0.5, C.orange, { x: -4.2, y: 0.9, z: 2.0, glow: true }); flame.visible = false;
      /* the isolation gap in the barrier: LED → light → phototransistor */
      const optoL = ctx.box(0.5, 0.5, 0.5, C.dark, { x: -0.6, y: 1.2, z: 2.4 });
      const optoR = ctx.box(0.5, 0.5, 0.5, C.dark, { x: 0.8, y: 1.2, z: 2.4 });
      const beam = ctx.cyl(0.07, 0.07, 1.1, C.yellow, { x: 0.1, y: 1.2, z: 2.4, rz: Math.PI / 2, glow: true, edges: false }); beam.visible = false;
      const gapL = ctx.label([0.1, 1.9, 2.4], '', { color: 'var(--purple)', hidden: true });
      /* mains side: socket, lamp, relay, sealed box, warning sign */
      const wall = ctx.box(2.6, 2.8, 0.25, 0xf3efe3, { x: 7.6, y: 1.4, z: -3.6 });
      const socket = ctx.box(1.0, 1.0, 0.1, C.white, { x: 7.6, y: 1.2, z: -3.45 });
      [-0.18, 0.18].forEach((x) => ctx.cyl(0.06, 0.06, 0.05, C.ink, { x: 7.6 + x, y: 1.2, z: -3.39, rx: Math.PI / 2, edges: false }));
      const relay = KIT.module(ctx, { x: 4.2, z: 0.6, part: 'relay', pcb: C.pcbBlue, w: 1.9, d: 1.4, label: 'RELAY', pins: 3 });
      const lampB = KIT.bulb(ctx, { x: 7.8, z: 1.6, s: 1.6 });
      const mainsCv = ctx.curve([[7.6, 1.0, -3.3], [6.6, 0.15, -1.4], [5.0, 0.3, 0.4]]), lampCv = ctx.curve([[5.0, 0.4, 0.6], [6.4, 0.2, 1.4], [7.6, 0.3, 1.6]]);
      [mainsCv, lampCv].forEach((cv) => ctx.wire(cv, C.brown, { r: 0.06 }));
      const mFlow = [mainsCv, lampCv].map((cv) => ctx.flow(cv, { color: C.red, n: 6, speed: 0.6, size: 0.09 }));
      const boxG = ctx.group({ x: 4.2, y: 0, z: 0.6 });
      const shell = ctx.box(2.6, 1.6, 2.0, C.white, { parent: boxG, y: 0.8, mo: { transparent: true, opacity: 0.85 } });
      const plugTxt = ctx.text('SMART PLUG', { w: 2.0, h: 0.4, size: 40, color: '#1f2335', pw: 320, ph: 64 }); plugTxt.position.set(0, 1.1, 1.01); boxG.add(plugTxt);
      boxG.visible = false;
      const badges = ['CE', 'FCC', 'UL', 'RoHS'].map((b, i) => { const m = ctx.text(b, { w: 0.9, h: 0.5, size: 48, color: '#ffffff', bg: ['#2f6df6', '#1f2335', '#e5383b', '#19c37d'][i], pw: 160, ph: 90 }); m.position.set(2.9 + i * 0.95, 2.5, 1.7); m.visible = false; return m; });
      const sign = ctx.group({ x: 2.6, y: 0, z: -2.6 });
      ctx.cyl(0.05, 0.05, 1.6, C.dark, { parent: sign, y: 0.8 });
      const tri = new THREE.Mesh(new THREE.CircleGeometry(0.8, 3, Math.PI / 2), ctx.basic(C.yellow)); tri.position.y = 1.9; sign.add(tri); ctx.edges(tri, 10);
      const ex = ctx.text('!', { w: 0.6, h: 0.6, size: 60, color: '#1f2335', pw: 64, ph: 64 }); ex.position.set(0, 1.8, 0.01); sign.add(ex);
      const zapL = ctx.label(relay, '', { dy: 1.0, color: 'var(--red)', hidden: true });
      const lipoL = ctx.label(lipo, '', { dy: 1.6, color: 'var(--orange)', hidden: true });
      const fuseL = ctx.label(fuse, '', { dy: 1.5, color: 'var(--blue)', hidden: true });
      /* state */
      const S = { mode: 'map', heat: 0, puff: 0, fuseT: 0, box: 0 };
      const cold = new THREE.Color(C.silver), hot = new THREE.Color(0xff5a1f);
      ctx.update((dt, t) => {
        led.set(Math.sin(t * 3) > 0);
        lampB.set(true); mFlow.forEach((f) => f.set(S.mode !== 'box' || S.box < 0.9));
        // short circuit: the wire heats up
        const shorting = S.mode === 'short' || (S.mode === 'fuse' && S.fuseT < 1.6);
        shortW.visible = S.mode === 'short' || S.mode === 'fuse';
        S.heat += ((shorting ? 1 : 0) - S.heat) * Math.min(1, dt * (shorting ? 0.6 : 2));
        shortW.material.color.copy(cold).lerp(hot, S.heat); shortW.material.emissive.setRGB(S.heat * 0.6, S.heat * 0.12, 0);
        flame.visible = S.mode === 'short' && S.heat > 0.75; flame.scale.y = 1 + Math.sin(t * 20) * 0.2;
        smoke.forEach((s, i) => { const on = (S.mode === 'short' && S.heat > 0.4) || S.puff > 0.6; s.visible = on; const p = (t * 0.4 + i / 5) % 1; const base = S.mode === 'short' ? [-4.3, 0.7, 1.9] : [-6.4, 0.5, 1.4]; s.position.set(base[0] + Math.sin(p * 5 + i) * 0.25, base[1] + p * 2.6, base[2]); s.material.opacity = 0.5 * (1 - p); s.scale.setScalar(0.6 + p * 1.8); });
        if (S.mode === 'short') zapL.show(false);
        // fuse blows
        if (S.mode === 'fuse') { S.fuseT += dt; fWire.material.emissive && fWire.material.emissive.setRGB(Math.min(1, S.fuseT), Math.min(0.4, S.fuseT * 0.3), 0); const blown = S.fuseT > 1.6; fWire.visible = !blown; soot.visible = blown; fuseL.set(blown ? '<b>fuse blown → circuit open</b><small>the wire cools down: safe</small>' : '<b>fuse melting…</b>'); if (S.fuseT > 5) { S.fuseT = 0; } }
        // puffy LiPo
        S.puff += ((S.mode === 'lipo' ? 1 : 0) - S.puff) * Math.min(1, dt * 0.5);
        bulge.visible = S.puff > 0.02; bulge.scale.set(0.98, Math.max(0.01, S.puff * 0.62), 0.64); lab.position.y = 0.35 + S.puff * 0.64; [pouch, bulge].forEach((m) => m.material.emissive.setRGB(S.puff * 0.25, 0, 0));
        // isolation
        beam.visible = S.mode === 'iso' && Math.sin(t * 6) > 0;
        // sealed box
        S.box += ((S.mode === 'box' ? 1 : 0) - S.box) * Math.min(1, dt * 1.5);
        boxG.visible = S.box > 0.02; boxG.position.y = (1 - S.box) * 3; shell.material.opacity = 0.85 * S.box;
        badges.forEach((b, i) => { b.visible = S.mode === 'box' && S.box > 0.6 + i * 0.08; b.position.y = 2.5 + Math.sin(t * 2 + i) * 0.06; });
      });
      const go = (m) => {
        S.mode = m; S.fuseT = 0;
        fuse.visible = m === 'fuse'; fWire.visible = true; soot.visible = false;
        lipoL.show(m === 'lipo').set('<b>puffed up = damaged!</b><small>stop · don’t charge · recycle</small>');
        fuseL.show(m === 'fuse'); gapL.show(m === 'iso').set('<b>light crosses the gap</b><small>electricity can’t · 6+ mm creepage</small>');
        zapL.show(m === 'map').set('<b>bare mains metal</b><small>never on a breadboard</small>');
        lowL.show(m === 'map' || m === 'iso'); highL.show(m === 'map' || m === 'iso' || m === 'box');
      };
      [[lipo, 3], [fuse, 2], [relay, 5], [barrier, 4]].forEach(([o, k]) => ctx.onPick(o, () => ctx.goStep(k)));
      return {
        view: { target: [-0.3, 0.8, 0.4], dist: 17.5, theta: 0.32, phi: 0.92 }, narrowK: 1.45,
        steps: [
          { t: 'Two different worlds', chip: 'Two worlds', d: 'Left: the <b>low-voltage</b> playground where IoT lives — safe to touch. Right: <b>mains</b> electricity, strong enough to kill. A barrier keeps them apart. A relay on an open board puts bare mains metal where fingers go.', on() { go('map'); }, dur: 7 },
          { t: 'Short circuit = heat', chip: 'Short', d: 'A bare wire across the battery: nothing limits the current, so <b>amps</b> rush through. The thin wire glows, insulation smokes, and the battery can catch fire. Low voltage doesn’t mean harmless.', on() { go('short'); }, view: { target: [-5.0, 0.8, 1.6], dist: 7.5, theta: 0.3, phi: 0.95 }, dur: 8 },
          { t: 'A fuse saves the day', chip: 'Fuse', d: 'Put a <b>fuse</b> right at the battery. Its thin wire is the weakest link: when too much current flows it <b>melts first</b> and opens the circuit before anything else gets hot.', on() { go('fuse'); }, view: { target: [-4.7, 1.0, 1.6], dist: 6.2, theta: 0.4, phi: 1.0 }, dur: 8 },
          { t: 'A puffy LiPo', chip: 'Puffy LiPo', d: 'Over-charging, over-draining, crushing or heat make lithium cells <b>swell</b> with gas. A puffy battery is finished: don’t charge it, don’t poke it — take it to battery recycling.', on() { go('lipo'); }, view: { target: [-6.2, 0.8, 1.2], dist: 7, theta: 0.2, phi: 0.95 }, dur: 7.5 },
          { t: 'Isolation: a gap that light can cross', chip: 'Isolation', d: 'An <b>optocoupler</b> sends a signal as light across a small gap. The low-voltage side controls the high-voltage side without any wire between them. Good designs keep a wide gap (<b>creepage</b>) on the board too.', on() { go('iso'); }, view: { target: [0.1, 1.3, 1.6], dist: 8, theta: 0.2, phi: 1.0 }, dur: 8 },
          { t: 'Use certified boxes', chip: 'Certified', d: 'Mains switching belongs inside a closed, <b>certified</b> product: a smart plug or relay box tested by a lab (CE, FCC, UL…). Your ESP32 talks to it over Wi-Fi or a low-voltage wire — your fingers never meet the dragon.', on() { go('box'); }, view: { target: [4.8, 1.4, 0.4], dist: 10, theta: 0, phi: 1.0 }, dur: 8 }
        ]
      };
    }
  });
})();
