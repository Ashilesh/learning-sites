(function () {
  'use strict';
  const NET = window.NET, K = NET.K, C = K.C || {};
  const T = window.THREE;
  const { guides, stepWave, trace } = K.plot || {};

  // light bouncing inside the core: a zig-zag whose legs are all the same length, so it moves at a steady pace
  const Zig = T && class extends T.Curve {
    constructor(x0, x1, cy, amp, bounces, z = 0) { super(); Object.assign(this, { x0, x1, cy, amp, bounces, z }); }
    getPoint(t, o = new T.Vector3()) {
      const f = (t * this.bounces + 0.25) % 1, tri = this.bounces ? (f < 0.5 ? f * 4 - 1 : 3 - f * 4) : 0;
      return o.set(this.x0 + (this.x1 - this.x0) * t, this.cy + this.amp * tri, this.z);
    }
  };
  // a glowing ball of light
  const glow = (color, r = 0.13, fresh) => {
    const g = new T.Group();
    g.add(K.sphere(r, color, { basic: true, ink: false, seg: 12 }));
    const halo = K.sphere(r * 2.1, color, { basic: true, ink: false, seg: 12, opacity: 0.3, fresh });
    halo.raycast = () => {};
    g.add(halo); g.userData.halo = halo;
    return g;
  };
  const LIGHT = 0xfff27a, ZIG = 0x9be15d;
  // a thin glowing line showing the path the light takes
  const ray = (curve, color, r = 0.03) => { const m = new T.Mesh(new T.TubeGeometry(curve, 300, r, 6, false), K.mat(color, { basic: true })); m.raycast = () => {}; return m; };
  const textBits = s => [...s].flatMap(ch => (ch.charCodeAt(0) & 255).toString(2).padStart(8, '0').split('').map(Number));

  NET.chapter({
    id: 'fibre', title: 'Fibre Optics: Data at the Speed of Light', short: 'Fibre optics', emoji: '💡', color: 'pink', level: 'Explorer', mins: 13,
    blurb: 'How a glass thread thinner than a hair carries most of the Internet: blinking lasers, light trapped by a mirror-like edge, many colours at once, and cables across the ocean floor.',
    eli5: 'A fibre optic cable is a <b>super-thin, super-clear glass straw</b>. At one end, a tiny laser <b>blinks</b>: light on means 1, light off means 0. The light zooms along inside the glass, bouncing off the walls like a ball in a long slide, and it can’t escape! At the other end, a light sensor watches the blinks and turns them back into data.',

    body: H => `
      ${H.scene('A glass thread in 3D', 'Watch laser blinks race down a giant see-through fibre, bounce off its mirror-like walls, split into colours, and get a boost on the way across an ocean.')}

      ${H.section('🔦', 'Blinking light carries the bits', '', H.story('Flash = 1, dark = 0', 'blink', '0 0 560 230', `
        <p>Copper cables send electric pushes. Fibre sends <b>flashes of light</b> instead. At the sending end is a tiny <b>laser</b>, smaller than a grain of rice. It switches on for a 1 and off for a 0.</p>
        <p>At the receiving end sits a <b>photodiode</b>, which works like a tiny solar panel. Each time light hits it, it makes a little spark of electricity. The electronics read those sparks as 1s and 0s again.</p>
        <p>The laser can blink <b>tens of billions of times every second</b>. Your eye would just see a steady glow (and you should never look into a fibre anyway: the light is often invisible infrared and can hurt your eyes! ⚠️).</p>`))}

      ${H.section('🪞', 'Why doesn’t the light leak out?', 'Light travels in straight lines, so how does it follow a bendy cable?', H.story('Total internal reflection', 'tir', '0 0 560 260', `
        <p>A fibre is made of two kinds of glass. The middle, the <b>core</b>, is where the light travels. Around it is the <b>cladding</b>, made of glass that bends light slightly less.</p>
        <p>When light inside the core hits the edge at a <b>shallow angle</b>, it can’t get out. It bounces back <b>perfectly</b>, like a ball off a wall, or a stone skipping on a pond 🪨💦. Scientists call this <b>total internal reflection</b>.</p>
        <p>You can see it yourself: dive underwater in a pool and look up at the surface at a low angle. It looks like a <b>silver mirror</b>! The light keeps bouncing down the core like that, mile after mile.</p>
        <p>If the fibre is bent <b>too sharply</b>, the light hits the edge too steeply and leaks out. That is why fibre cables must never be kinked.</p>`, { flip: true }))}

      ${H.section('🔬', 'Play with the angle', 'Change the angle the light goes in at, and watch whether it stays trapped.', H.widget('🔦 Light-bounce lab', `
        <label>Angle of the light: <b id="fbOut">15°</b><input type="range" id="fbAng" min="0" max="60" value="15"></label>
        <canvas id="fbCv" width="900" height="260" style="width:100%;height:auto;display:block;border:2.5px solid var(--line);border-radius:14px;background:var(--paper);margin-top:8px"></canvas>
        <p id="fbRes" style="margin-top:8px"></p>
        <p class="muted" style="font-size:15px">The glass here is exaggerated so you can see the effect. Real fibre only accepts light within about 8° of straight-on, which is why the laser has to line up so precisely.</p>`, 'interactive'))}

      ${H.section('🧵', 'What a fibre is made of', 'Thinner than a human hair, but stronger than you might think.', H.cards([
        ['💎', 'Core', 'Ultra-pure glass where the light travels. Only <b>9 µm</b> wide in single-mode fibre: about 1/10 of a hair!', 'pink'],
        ['🪞', 'Cladding', 'Glass with a slightly different recipe that acts like a mirror. The core and cladding together are <b>125 µm</b>, the width of a hair.', 'sky'],
        ['🧴', 'Coating', 'A soft plastic layer that protects the glass from scratches and moisture.', 'yellow'],
        ['🧶', 'Strength yarn', 'Kevlar threads (the bullet-proof vest stuff!) take the pulling force, so the glass never stretches.', 'orange'],
        ['🧥', 'Jacket', 'The outside: often <b>yellow</b> for single-mode and <b>aqua</b> for multimode patch cables.', 'mint'],
        ['📦', 'Big cables', 'One cable under the street can hold <b>hundreds or thousands</b> of fibres side by side.', 'purple']
      ]))}

      ${H.section('🌈', 'Many colours in one fibre', 'This is fibre’s real superpower.', H.story('Wavelength-division multiplexing', 'wdm', '0 0 560 230', `
        <p>Different colours of light pass through each other <b>without mixing</b>. So we can send many colours down the same fibre at once, and each colour carries its own stream of data.</p>
        <p>A prism-like <b>combiner</b> merges the colours into the fibre. At the far end, a <b>splitter</b> sorts them out again, and each colour goes to its own light sensor.</p>
        <p>Real systems use <b>80 or more colours</b>, all slightly different shades of invisible infrared. Each one carries 100–800 Gbps, so <b>one hair-thin fibre can carry tens of terabits per second</b>. That is millions of video streams!</p>`))}

      ${H.vs('Two kinds of fibre', {
        t: '🟡 Single-mode', c: 'yellow',
        d: 'A <b>tiny 9 µm core</b>, so light can only go straight down the middle. Flashes stay crisp for <b>10–100+ km</b>. It needs precise lasers, so the equipment costs more. Internet providers, cities and undersea cables use it.',
        pick: 'you need distance: across town, between cities, across oceans.'
      }, {
        t: '🩵 Multimode', c: 'teal',
        d: 'A <b>wider 50 µm core</b>, so light can take many zig-zag paths that arrive at slightly different times. That smears the flashes, which limits it to about <b>100–550 m</b>. Its cheaper light sources make it popular inside buildings and data centres.',
        pick: 'you are linking racks or floors in the same building.'
      })}

      ${H.section('⚖️', 'Fibre vs copper', '', `
        ${H.table(['', '🔌 Copper (Ethernet)', '💡 Fibre'], [
          ['Carries data as', 'Electric pushes', 'Flashes of light'],
          ['Distance before it fades', '~100 m', '10–100 km (whole oceans, with amplifiers)'],
          ['Top speeds', '1–40 Gbps', '100 Gbps – 800 Gbps per colour; many colours per fibre'],
          ['Electrical noise & lightning', 'Can be disturbed', 'Immune: glass doesn’t conduct electricity ⚡🚫'],
          ['Weight', 'Heavy (lots of copper)', 'Very light'],
          ['Installing it', 'Easy: plug, bend, crimp', 'Needs care: no sharp bends, special tools to join'],
          ['Eavesdropping', 'Leaks a tiny bit of signal', 'Very hard to tap without being noticed']
        ], 'pink')}
        ${H.p('🤔 <b>Is fibre "faster" than copper?</b> Surprisingly, light in glass and the electric push in copper both travel at about <b>2/3 of the speed of light</b>. Fibre wins on <b>how much</b> data it can carry (it can blink much faster and use many colours) and <b>how far</b> it goes without fading, not on the trip time.')}`)}

      ${H.section('🌊', 'Fibre under the sea', 'Over 95% of data between continents travels through cables on the ocean floor, not satellites.', H.story('Crossing oceans with light', 'ocean', '0 0 560 250', `
        <p>Undersea cables are about as thick as a garden hose. Inside, a handful of fibre pairs are wrapped in steel wires, copper and plastic. Near the shore, where fishing boats and anchors are a danger, the cable gets extra armour.</p>
        <p>Light gets dimmer the further it goes (about half every 15 km), so every <b>60–100 km</b> a <b>repeater</b> sits on the sea floor. It <b>boosts the light directly</b>, without turning it back into electricity, using a special glass that glows when pumped with another laser.</p>
        <p>The repeaters need power, so a copper layer inside the cable carries thousands of volts from the shore. Cables come ashore at <b>landing stations</b> and plug into the rest of the Internet. 🌍</p>`))}

      ${H.flow([
        ['💻', 'Bits', 'from a router'],
        ['🔦', 'Laser', 'flashes the bits as light'],
        ['🌈', 'Combine', 'many colours into one fibre'],
        ['🪞', 'Bounce', 'trapped in the core'],
        ['🔋', 'Boost', 'amplifiers every ~80 km'],
        ['🌈', 'Split', 'colours sorted again'],
        ['👁️', 'Sense', 'photodiode makes electricity'],
        ['💻', 'Bits again', 'on to the next router']
      ], 'pink')}

      ${H.tips('Fibre at home and work', [
        '<b>Fibre to the home (FTTH)</b>: a small box called an <b>ONT</b> on your wall turns light into Ethernet for your router.',
        'Never <b>look into</b> the end of a fibre or a fibre port. The laser light is often invisible but can still harm your eyes.',
        'Don’t <b>bend</b> a fibre cable tighter than about a coin’s width, and don’t pinch it in a door or under furniture.',
        'Keep the <b>dust caps</b> on unused connectors. One speck of dust on a 9 µm core is like a boulder in a tunnel!',
        'Green connectors (<b>APC</b>) and blue ones (<b>UPC</b>) don’t mix. Match the colours.'
      ], true)}

      ${H.nerd('wavelengths, loss and clever modulation', `
        <ul>
          <li><b>Wavelengths</b>: 850 nm for multimode; 1310 nm and 1550 nm for single-mode. 1550 nm has the lowest loss, about <b>0.2 dB/km</b> (it loses half its power every ~15 km).</li>
          <li><b>Refractive index</b>: the core is about 1.468 and the cladding about 1.462. That tiny difference is enough for total internal reflection. Single-mode fibre’s <b>numerical aperture</b> is about 0.14, an acceptance cone of about ±8°.</li>
          <li><b>Dispersion</b>: <i>modal</i> dispersion (different paths, in multimode) and <i>chromatic</i> dispersion (different colours travel at slightly different speeds) both smear pulses. Long links correct for it digitally.</li>
          <li><b>DWDM</b> packs channels 50 or 100 GHz apart across the C-band (about 1530–1565 nm). <b>EDFAs</b> (erbium-doped fibre amplifiers) boost every channel at once.</li>
          <li><b>Coherent optics</b> don’t just switch light on and off. Like Wi-Fi, they encode bits in the light wave’s <b>phase and amplitude</b> (QAM) on <b>two polarizations</b>, so one colour carries 400–800 Gbps or more.</li>
          <li>Data-centre links often use <b>PAM4</b> (4 brightness levels), the same idea as multi-level copper.</li>
          <li><b>Latency</b>: light in glass covers about 200 km per millisecond, so ~5 µs per km. A 6,000 km Atlantic crossing takes ~30 ms one way.</li>
          <li><b>PON</b> (GPON, XGS-PON) uses passive 1:32/1:64 splitters. Downstream is broadcast and encrypted per home. Upstream homes take turns in time slots (TDMA).</li>
          <li>Joining fibres: <b>fusion splicing</b> melts two ends together with an electric arc, with a loss of under 0.05 dB.</li>
        </ul>`)}

      ${H.fact('A single modern undersea cable can carry <b>more than 200 terabits per second</b>. That is enough for tens of millions of HD video streams at once, through a bundle of glass threads you could hold between two fingers. 🤏')}
    `,

    sketches: {
      blink(d) {
        d.rect(20, 95, 80, 56, { fill: 'dark', style: 'solid', rough: 0.8 });
        d.text(60, 123, 'laser', { size: 15, color: '#fff' });
        d.rect(100, 112, 360, 22, { fill: '#d8f3ff', style: 'solid', rough: 0.6 });
        d.line(102, 123, 458, 123, { stroke: 'pink', sw: 3, dash: [10, 14], rough: 0.2 });
        d.circle(492, 123, 52, { fill: 'teal', style: 'solid', rough: 0.8 });
        d.emoji(492, 123, '👁️', 22);
        d.text(492, 166, 'light sensor', { size: 14 });
        [1, 0, 1, 1, 0, 1].forEach((b, i) => {
          d.circle(155 + i * 50, 62, 30, { fill: b ? 'yellow' : 'dark', style: 'solid', rough: 0.6 });
          d.text(155 + i * 50, 28, b, { size: 20, bold: true, font: 'mono', color: b ? 'orange' : 'grey' });
        });
        d.mover('💡', 'M112 123 L455 123', 1.6, { size: 20 });
        d.text(280, 205, 'flash = 1 · dark = 0', { size: 18, color: 'pink' });
      },
      tir(d) {
        d.rect(20, 40, 520, 50, { fill: 'sky', style: 'hachure', gap: 9, rough: 0.6 });
        d.rect(20, 90, 520, 80, { fill: '#ffe1ea', style: 'solid', rough: 0.5 });
        d.rect(20, 170, 520, 50, { fill: 'sky', style: 'hachure', gap: 9, rough: 0.6 });
        d.text(530, 65, 'cladding', { size: 15, anchor: 'end', bg: 'white' });
        d.text(530, 195, 'cladding', { size: 15, anchor: 'end', bg: 'white' });
        d.text(530, 106, 'core', { size: 16, bold: true, anchor: 'end', color: 'pink' });
        let p = 'M30 130';
        [[80, 92], [160, 168], [240, 92], [320, 168], [400, 92], [470, 150]].forEach(([x, y]) => (p += ` L${x} ${y}`));
        d.path(p, { stroke: 'pink', sw: 3.5, rough: 0.4 });
        d.mover('●', p, 3, { size: 18, color: 'pink' });
        d.path('M30 130 L62 92 L110 24', { stroke: 'red', sw: 2.5, dash: [6, 6], rough: 0.4 });
        d.text(205, 20, 'too steep → escapes ❌', { size: 15, color: 'red' });
        d.text(280, 244, 'shallow angle → bounces back like a mirror 🪞', { size: 17, color: 'pink' });
      },
      wdm(d) {
        const cols = ['red', 'mint', 'blue'], em = ['📺', '🏦', '🎮'];
        cols.forEach((c, i) => { d.emoji(16, 50 + i * 65, em[i], 20); d.arrow(32, 50 + i * 65, 148, 115, { color: c, sw: 3.5 }); });
        d.poly([[150, 82], [198, 115], [150, 148]], { fill: '#e6f6ff', style: 'solid' });
        d.rect(198, 104, 172, 22, { fill: '#d8f3ff', style: 'solid', rough: 0.5 });
        cols.forEach((c, i) => d.line(200, 108 + i * 7, 368, 108 + i * 7, { stroke: c, sw: 2.5, rough: 0.2 }));
        d.poly([[418, 82], [370, 115], [418, 148]], { fill: '#e6f6ff', style: 'solid' });
        cols.forEach((c, i) => { d.arrow(420, 115, 526, 50 + i * 65, { color: c, sw: 3.5 }); d.emoji(544, 50 + i * 65, em[i], 20); });
        d.text(150, 172, 'combine', { size: 15 });
        d.text(284, 150, 'one fibre, 3 channels', { size: 15, color: 'pink' });
        d.text(418, 172, 'split', { size: 15 });
        d.text(284, 212, 'colours pass through each other without mixing 🌈', { size: 16 });
      },
      ocean(d) {
        d.rect(0, 62, 64, 180, { fill: 'lime', style: 'hachure', gap: 8, rough: 0.8 });
        d.rect(496, 62, 64, 180, { fill: 'lime', style: 'hachure', gap: 8, rough: 0.8 });
        d.path('M64 70 L496 70 L496 200 Q280 250 64 200 Z', { fill: 'sky', style: 'hachure', gap: 9, rough: 0.8 });
        let w = 'M64 70';
        for (let x = 64; x < 496; x += 36) w += ` q9 -9 18 0 q9 9 18 0`;
        d.path(w, { stroke: 'blue', sw: 2.5, rough: 0.5 });
        d.rect(14, 26, 40, 36, { fill: 'orange', style: 'solid', rough: 0.7 });
        d.rect(506, 26, 40, 36, { fill: 'orange', style: 'solid', rough: 0.7 });
        d.text(34, 14, 'landing', { size: 13 }); d.text(526, 14, 'station', { size: 13 });
        d.path('M50 62 Q70 190 150 212 L410 212 Q490 190 510 62', { stroke: 'dark', sw: 4.5, rough: 0.5 });
        [170, 250, 330, 400].forEach(x => d.circle(x, 212, 16, { fill: 'pink', style: 'solid', rough: 0.4 }));
        d.text(285, 236, 'repeaters boost the light every ~80 km', { size: 15, color: 'pink' });
        d.mover('🐟', 'M120 150 L440 150', 9, { size: 20 });
        d.emoji(300, 52, '🚢', 26);
        d.mover('●', 'M50 62 Q70 190 150 212 L410 212 Q490 190 510 62', 3.2, { size: 14, color: 'pink' });
        d.text(280, 108, 'about 6,000 km between continents', { size: 16 });
      }
    },

    init(root) {
      const ang = root.querySelector('#fbAng'), out = root.querySelector('#fbOut'), cv = root.querySelector('#fbCv'), res = root.querySelector('#fbRes');
      if (!cv) return;
      const ctx = cv.getContext('2d');
      const N1 = 1.5, N2 = 1.25, MAXA = 90 - (Math.asin(N2 / N1) * 180) / Math.PI;
      const W = cv.width, Hh = cv.height, top = 90, bot = 170, mid = (top + bot) / 2, X0 = 56, X1 = W - 20;
      let path = [], esc = null, lens = [], total = 0;
      const build = () => {
        const a = +ang.value; out.textContent = a + '°';
        const rad = (a * Math.PI) / 180, dx = Math.cos(rad);
        let x = X0, y = mid, vy = -Math.sin(rad), bounces = 0;
        path = [[x, y]]; esc = null;
        while (true) {
          if (Math.abs(vy) < 1e-6) { path.push([X1, y]); break; }
          const yEdge = vy < 0 ? top : bot, s = (yEdge - y) / vy, xh = x + dx * s;
          if (xh >= X1) { const s2 = (X1 - x) / dx; path.push([X1, y + vy * s2]); break; }
          path.push([xh, yEdge]); x = xh; y = yEdge;
          if (a <= MAXA) { vy = -vy; bounces++; continue; }
          // refraction out of the core: angle from the edge's normal grows
          const alpha = ((90 - a) * Math.PI) / 180, beta = Math.asin(Math.min(1, (N1 / N2) * Math.sin(alpha)));
          const ex = Math.sin(beta), ey = Math.sign(vy) * Math.cos(beta), s3 = ((vy < 0 ? 0 : Hh) - y) / ey;
          esc = [[x, y], [x + ex * s3, y + ey * s3]];
          break;
        }
        const pts = path.concat(esc ? [esc[1]] : []);
        lens = [0];
        for (let i = 1; i < pts.length; i++) lens.push(lens[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
        total = lens[lens.length - 1];
        res.innerHTML = a <= MAXA
          ? `✅ <b>Trapped!</b> The light bounces <b>${bounces}</b> time${bounces === 1 ? '' : 's'} in this short piece and keeps going. Shallow angles reflect 100%, so light can travel for kilometres like this.`
          : `❌ <b>Too steep!</b> Past about ${Math.round(MAXA)}°, the light pokes through the edge into the cladding and is lost. This is exactly what happens when a fibre is bent too sharply.`;
      };
      const at = d => {
        const pts = path.concat(esc ? [esc[1]] : []);
        for (let i = 1; i < pts.length; i++) if (d <= lens[i]) { const u = (d - lens[i - 1]) / (lens[i] - lens[i - 1] || 1); return [pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * u, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * u]; }
        return pts[pts.length - 1];
      };
      const draw = now => {
        const ink = getComputedStyle(cv).color || '#26243a';
        ctx.clearRect(0, 0, W, Hh);
        ctx.fillStyle = 'rgba(76,201,240,0.18)'; ctx.fillRect(0, 30, W, top - 30); ctx.fillRect(0, bot, W, Hh - 30 - bot);
        ctx.fillStyle = 'rgba(255,93,143,0.13)'; ctx.fillRect(0, top, W, bot - top);
        ctx.strokeStyle = 'rgba(76,201,240,0.9)'; ctx.lineWidth = 3;
        [top, bot].forEach(y => { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); });
        ctx.font = '700 18px "Kalam", "Comic Sans MS", cursive'; ctx.textAlign = 'right'; ctx.textBaseline = 'middle'; ctx.fillStyle = ink;
        ctx.fillText('cladding', W - 14, 50); ctx.fillText('cladding', W - 14, Hh - 50);
        ctx.fillStyle = '#ff5d8f'; ctx.fillText('core', W - 14, top + 16);
        ctx.fillStyle = '#3b3f58'; ctx.fillRect(4, mid - 18, 44, 36);
        ctx.fillStyle = '#ff5d8f'; ctx.fillRect(46, mid - 7, 8, 14);
        ctx.save();
        ctx.shadowColor = '#ff5d8f'; ctx.shadowBlur = 12; ctx.strokeStyle = '#ff5d8f'; ctx.lineWidth = 4; ctx.lineJoin = 'round';
        ctx.beginPath(); path.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.stroke();
        ctx.restore();
        if (esc) {
          ctx.save(); ctx.setLineDash([10, 8]); ctx.strokeStyle = '#ff4757'; ctx.lineWidth = 3.5;
          ctx.beginPath(); ctx.moveTo(esc[0][0], esc[0][1]); ctx.lineTo(esc[1][0], esc[1][1]); ctx.stroke(); ctx.restore();
          ctx.font = '700 20px "Kalam", "Comic Sans MS", cursive'; ctx.fillStyle = '#ff4757'; ctx.textAlign = 'left';
          ctx.fillText('💨 leaks out!', Math.min(W - 140, esc[0][0] + 24), esc[0][1] < mid ? 16 : Hh - 14);
        }
        const [px, py] = at(((now / 2600) % 1) * total);
        ctx.save(); ctx.shadowColor = '#fff'; ctx.shadowBlur = 16; ctx.fillStyle = '#fff59d';
        ctx.beginPath(); ctx.arc(px, py, 8, 0, 7); ctx.fill(); ctx.restore();
      };
      const loop = now => { if (!cv.isConnected) return; draw(now); requestAnimationFrame(loop); };
      ang.addEventListener('input', build);
      build(); requestAnimationFrame(loop);
    },

    scene: {
      ground: [22, 12], cam: [0, 4.8, 11.5], look: [0, 1.6, 0], dur: 12,
      build(st) {
        const W = {}, CY = 1.4, X0 = -5, X1 = 5;
        W.CY = CY;
        const pedestal = (x, z, h = CY - 0.35) => st.add(K.at(K.cyl(0.12, 0.16, h, C.grey, { seg: 12, finish: 'metal' }), x, h / 2, z));
        const laser = (color, label, s = 1) => {
          const g = new T.Group();
          g.add(K.box(1.0, 0.7, 0.8, 0x3b3f58, { finish: 'satin' }));
          g.add(K.at(K.box(0.6, 0.06, 0.82, color, { basic: true, round: false, ink: false }), -0.1, 0.25, 0));
          g.add(K.at(K.rot(K.cyl(0.2, 0.2, 0.12, color, { basic: true, ink: false, seg: 20 }), 0, 0, Math.PI / 2), 0.54, 0, 0));
          const beam = glow(color, 0.14); beam.position.set(0.68, 0, 0); beam.visible = false; g.add(beam);
          g.userData.beam = beam; g.scale.setScalar(s);
          if (label) K.tag(g, label, 0.9, { color, size: 0.36 });
          return g;
        };
        const sensor = (color, label, s = 1) => {
          const g = new T.Group();
          g.add(K.box(1.0, 0.7, 0.8, C.teal, { finish: 'satin' }));
          g.add(K.at(K.rot(K.cyl(0.24, 0.24, 0.1, 0x1b2440, { seg: 20, finish: 'glass' }), 0, 0, Math.PI / 2), -0.53, 0, 0));
          const flash = glow(color, 0.16); flash.position.set(-0.62, 0, 0); flash.visible = false; g.add(flash);
          g.userData.flash = flash; g.scale.setScalar(s);
          if (label) K.tag(g, label, 0.9, { color: C.teal, size: 0.36 });
          return g;
        };
        W.flash = (dev, ms = 0.12) => { const f = dev.userData.flash || dev.userData.beam; f.visible = true; setTimeout(() => (f.visible = false), ms * 1000); };
        W.laser = st.add(K.at(laser(LIGHT, '🔦 Laser (sender)'), -5.75, CY, 0)); pedestal(-5.75, 0);
        W.rx = st.add(K.at(sensor(LIGHT, '👁️ Light sensor'), 5.75, CY, 0)); pedestal(5.75, 0);

        // the giant see-through fibre: core inside cladding, yellow coating at the ends
        const tube = (r, color, op, ro) => {
          const m = new T.Mesh(new T.CylinderGeometry(r, r, X1 - X0, 40, 1, true), K.mat(color, { fresh: true, opacity: op, side: T.DoubleSide }));
          m.rotation.z = Math.PI / 2; m.position.set((X0 + X1) / 2, CY, 0); m.renderOrder = ro; m.raycast = () => {};
          return st.add(m);
        };
        W.core = tube(0.36, 0xff6f9f, 0.5, 1);
        W.clad = tube(0.8, 0x7fd3ff, 0.3, 2);
        W.coat = tube(0.95, C.yellow, 0.95, 3); W.coat.visible = false;
        [X0 + 0.2, X1 - 0.2].forEach(x => st.add(K.at(K.rot(K.cyl(0.88, 0.88, 0.4, C.yellow, { finish: 'rubber', seg: 32 }), 0, 0, Math.PI / 2), x, CY, 0)));
        // glassy rims so the see-through layers read clearly
        [X0 + 0.42, X1 - 0.42].forEach(x => {
          st.add(K.at(K.rot(K.torus(0.8, 0.03, 0x4cc9f0, { basic: true }), 0, Math.PI / 2, 0), x, CY, 0));
          st.add(K.at(K.rot(K.torus(0.36, 0.03, C.pink, { basic: true }), 0, Math.PI / 2, 0), x, CY, 0));
        });
        st.add(K.at(K.label('🔍 one fibre, zoomed in ×10,000', { size: 0.3, color: C.pink }), 0, 0.3, 1.4));
        W.straight = new Zig(X0, X1, CY, 0, 0);
        W.zig = new Zig(X0, X1, CY, 0.27, 6);
        W.panel = st.add(K.at(K.panel({ title: '💡 Light', color: C.pink, w: 4.6 }), 0, CY + 2.75, 0));
        W.panel.visible = false;

        // colour channels (step 4)
        const cols = [C.red, C.mint, C.blue], zs = [-1.3, 0, 1.3];
        W.wdm = new T.Group(); st.add(W.wdm);
        W.tx = cols.map((c, i) => { const l = K.at(laser(c, null, 0.6), -7.4, CY, zs[i]); l.rotation.y = Math.atan2(zs[i], 1.5); W.wdm.add(l); return l; });
        W.rxs = cols.map((c, i) => { const r = K.at(sensor(c, null, 0.6), 7.4, CY, zs[i]); r.rotation.y = -Math.atan2(zs[i], 1.5); W.wdm.add(r); return r; });
        [-7.4, 7.4].forEach(x => zs.forEach(z => W.wdm.add(K.at(K.cyl(0.08, 0.1, CY - 0.2, C.grey, { seg: 10, finish: 'metal' }), x, (CY - 0.2) / 2, z))));
        W.mux = K.at(K.cyl(0.5, 0.5, 0.9, 0xe9f6ff, { seg: 3, opacity: 0.55, finish: 'glass' }), -5.9, CY, 0);
        W.demux = K.at(K.cyl(0.5, 0.5, 0.9, 0xe9f6ff, { seg: 3, opacity: 0.55, finish: 'glass' }), 5.9, CY, 0);
        W.demux.rotation.y = Math.PI;
        W.wdm.add(W.mux, W.demux);
        K.tag(W.mux, '🌈 combiner', 0.85, { size: 0.32, color: C.purple }); K.tag(W.demux, '🌈 splitter', 0.85, { size: 0.32, color: C.purple });
        W.wdm.visible = false;

        // amplifier (step 6)
        W.amp = st.add(K.group(
          K.box(1.1, 2.1, 2.1, C.pink, { finish: 'gloss', radius: 0.18 }),
          K.at(K.rot(K.torus(0.62, 0.06, 0xfff59d, { basic: true }), 0, Math.PI / 2, 0), 0.56, 0, 0),
          K.at(K.rot(K.torus(0.62, 0.06, 0xfff59d, { basic: true }), 0, Math.PI / 2, 0), -0.56, 0, 0)
        ));
        W.amp.position.set(0, CY, 0);
        K.tag(W.amp, '🔋 amplifier (every ~80 km)', 1.45, { size: 0.34, color: C.pink });
        W.amp.visible = false;

        // fibre to the home (step 7)
        W.home = new T.Group();
        W.split = K.at(K.box(0.7, 0.4, 0.6, C.yellow, { finish: 'gloss' }), 6.6, 0.2, -1.4);
        K.tag(W.split, '🔀 splitter (no power!)', 0.75, { size: 0.3, color: C.orange });
        W.home.add(W.split);
        W.feed = K.cable([X1, CY, 0], [6.6, 0.42, -1.4], { arc: 0.3, color: C.yellow, r: 0.05 });
        W.home.add(W.feed);
        W.onts = [[3.6, -4.3], [6.6, -4.6], [9.4, -4.1]].map(([x, z], i) => {
          W.home.add(K.house({ at: [x, 0, z - 0.9], w: 1.5, d: 1.2, h: 0.9, color: [C.cream, 0xffe3ef, 0xe3f2ff][i], roof: [C.red, C.purple, C.blue][i] }));
          const ont = K.group(K.box(0.5, 0.36, 0.3, C.white, { finish: 'gloss' }), K.led(C.mint, 0.12, 0.08, 0.16), K.led(C.lime, -0.05, 0.08, 0.16));
          ont.position.set(x, 0.18, z + 0.2);
          K.tag(ont, `🏠 home ${i + 1}`, 0.7, { size: 0.3, color: C.teal });
          W.home.add(ont);
          const cab = K.cable([6.6, 0.3, -1.4], [x, 0.3, z + 0.3], { arc: 0.5, color: C.yellow, r: 0.035 });
          W.home.add(cab);
          return { ont, cab };
        });
        W.home.visible = false; st.add(W.home);
        st.add(K.at(K.tree({ s: 0.85 }), -7.4, 0, -3.8), K.at(K.tree({ s: 0.7 }), -3.4, 0, -4.6));
        return W;
      },
      steps: [
        {
          chip: '1 · Anatomy', title: 'A glass thread thinner than a hair 🧵', cam: [-1.4, 3.4, 7.4], look: [-1, 1.4, 0], dur: 11,
          text: 'This is a single fibre, zoomed in hugely. The real one is about as thick as a hair! In the very middle is the <b>core</b> 💗, ultra-clear glass where the light travels. Around it is the <b>cladding</b> 🩵, glass with a slightly different recipe that acts like a mirror. On the outside, a plastic <b>coating</b> and a tough jacket (often yellow 🟡) protect the fragile glass.',
          async run(s, W) {
            const m = W.coat.material;
            s.show(W.coat, true); s.undoLater(() => { m.opacity = 0.95; });
            m.opacity = 0.95;
            s.log('🟡 the jacket and coating protect the glass');
            await s.sleep(1.2);
            await s.tween(1.6, p => { m.opacity = 0.95 * (1 - p); });
            W.coat.visible = false;
            const parts = [['💗 core: the light lane (9 µm)', -3, C.pink], ['🩵 cladding: mirror glass (125 µm)', 0.4, C.sky], ['🟡 coating (250 µm)', 3.8, C.orange]];
            for (const [t, x, c] of parts) {
              if (!s.alive) return;
              s.pop(s.label(t, [x, W.CY + 1.25, 0], { size: 0.3, color: c }));
              s.log(t.replace(/^\S+ /, '🔬 '));
              await s.sleep(0.7);
            }
            s.log('✨ a hair is about 100 µm wide: this whole fibre is about that thick!', '#ffd84f');
          }
        },
        {
          chip: '2 · Blinks', title: 'Light flashes carry the 1s and 0s 💡', cam: [0, 4.3, 10.2], look: [0, 2.2, 0], dur: 14,
          text: 'The sender has a tiny <b>laser</b>. For a <b>1</b> it flashes 💡, and for a <b>0</b> it stays dark. At the far end, a <b>photodiode</b>, a bit like a tiny solar panel, makes a spark of electricity whenever light hits it. That turns the flashes back into 1s and 0s. Real lasers flash <b>tens of billions of times per second</b>!',
          async run(s, W) {
            s.show(W.panel, true);
            s.set(W.panel.userData, 'title', '💡 Laser: flash = 1, dark = 0');
            s.undoLater(() => { K.relabel(W.rx, '👁️ Light sensor'); W.laser.userData.beam.visible = false; });
            const bits = textBits('OK'), hist = [];
            const paint = () => W.panel.userData.paint((c, x, y, w, h, L) => {
              guides(c, x + 70, y + 6, w - 70, h - 48, 0, 1, L, ['dark', 'flash']);
              stepWave(c, x + 70, y + 6, w - 70, h - 48, hist, { n: 12, color: '#ff5d8f', marks: v => v, markColor: v => (v ? '#e8a800' : '#7d849f') });
            });
            await s.loop(async () => {
              let rec = '', text = '';
              hist.length = 0;
              for (let i = 0; i < bits.length && s.alive; i++) {
                const v = bits[i];
                hist.push(v); if (hist.length > 12) hist.shift();
                paint();
                W.laser.userData.beam.visible = !!v;
                const arrive = () => {
                  if (!s.alive) return;
                  rec += v;
                  if (rec.length === 8) { text += String.fromCharCode(parseInt(rec, 2)); s.log(`👁️ ${rec} → “${text.slice(-1)}”`, '#2fd6a0'); rec = ''; }
                  K.relabel(W.rx, `👁️ got: ${text}${rec ? ' ' + rec : ''}`);
                };
                if (v) {
                  const p = s.add(glow(LIGHT));
                  s.along(p, W.straight, 1.6, { lift: 0, ease: K.E.lin }).then(() => { if (!s.alive) return; s.remove(p); W.flash(W.rx); arrive(); });
                } else s.sleep(1.6).then(arrive);
                await s.sleep(0.2);
                W.laser.userData.beam.visible = false;
                await s.sleep(0.08);
              }
              await s.sleep(2.4);
            }, 0.6);
          }
        },
        {
          chip: '3 · Mirror walls', title: 'Trapped by a mirror-like edge 🪞', cam: [-0.8, 3.8, 8.6], look: [-0.8, 1.5, 0], dur: 14,
          text: 'Light only travels in straight lines, so how does it follow the cable? The <b>core</b> and <b>cladding</b> are made of slightly different glass. When light hits the edge between them at a <b>shallow angle</b>, it can’t get out. It bounces back <b>100%</b>, like a perfect mirror. This is called <b>total internal reflection</b>. Light that hits the edge <b>too steeply</b> escapes 💨, which is why fibres must never be bent sharply.',
          async run(s, W) {
            s.add(ray(W.zig, LIGHT));
            s.label('🪞 bounce!', [W.zig.getPoint(5 / 24).x, W.CY + 0.75, 0], { size: 0.28, color: C.pink });
            let n = 0;
            await s.loop(async () => {
              n++;
              if (n % 4 === 0) {
                const p = s.add(glow(C.red));
                p.position.set(-5, W.CY, 0);
                W.laser.userData.beam.visible = true;
                await s.move(p, [-4.45, W.CY + 0.36, 0], 0.35, { ease: K.E.lin });
                W.laser.userData.beam.visible = false;
                const warn = s.label('💨 too steep → escapes!', [-3.6, W.CY + 2.0, 0], { size: 0.32, color: C.red });
                s.log('💨 hit the edge too steeply → leaked out of the fibre', '#ff9fb8');
                await s.move(p, [-3.0, W.CY + 2.2, 0], 0.7, { ease: K.E.lin });
                await s.shrink(p, 0.3); s.remove(p);
                await s.sleep(0.6); s.remove(warn);
                return;
              }
              W.laser.userData.beam.visible = true;
              const p = s.add(glow(LIGHT));
              s.along(p, W.zig, 2.6, { lift: 0, ease: K.E.lin }).then(() => { if (!s.alive) return; s.remove(p); W.flash(W.rx); });
              await s.sleep(0.25);
              W.laser.userData.beam.visible = false;
              if (n % 4 === 1) s.log('🪞 shallow angle → bounces back, stays inside', '#2fd6a0');
            }, 0.45);
          }
        },
        {
          chip: '4 · Colours', title: 'Many colours, one fibre 🌈', cam: [0, 5.8, 12.5], look: [0, 1.3, 0], dur: 15,
          text: 'Here is fibre’s superpower: <b>many colours at once</b>. Each colour of laser light is its own separate channel 📺🏦🎮, and the colours pass through each other without mixing! A prism-like <b>combiner</b> squeezes them into one fibre, and a <b>splitter</b> sorts them out at the far end. Real systems use <b>80 or more colours</b> (shades of invisible infrared), each carrying 100–800 Gbps. That adds up to tens of terabits in one hair-thin thread!',
          async run(s, W) {
            s.show(W.wdm, true); s.show(W.laser, false); s.show(W.rx, false);
            const names = ['📺 video', '🏦 bank', '🎮 game'], cols = [C.red, C.mint, C.blue], offs = [0.14, 0, -0.14];
            const lanes = offs.map(o => new Zig(-5.6, 5.6, W.CY + o, 0, 0));
            W.tx.forEach((l, i) => s.add(K.at(K.label(names[i], { size: 0.28, color: cols[i] }), l.position.x, W.CY + 0.75, l.position.z)));
            s.log('🌈 3 colours = 3 separate channels in ONE fibre');
            await s.loop(async () => {
              W.tx.forEach((l, i) => {
                const go = async () => {
                  await s.sleep(i * 0.18);
                  if (!s.alive) return;
                  const p = s.add(glow(cols[i], 0.11));
                  p.position.set(l.position.x + 0.45, W.CY, l.position.z * 0.85);
                  l.userData.beam.visible = true;
                  await s.move(p, [-5.6, W.CY + offs[i], 0], 0.45, { ease: K.E.lin });
                  l.userData.beam.visible = false;
                  await s.along(p, lanes[i], 1.9, { lift: 0, ease: K.E.lin });
                  const r = W.rxs[i];
                  await s.move(p, [r.position.x - 0.45, W.CY, r.position.z * 0.85], 0.45, { ease: K.E.lin });
                  if (!s.alive) return;
                  s.remove(p); W.flash(r);
                };
                go();
              });
              await s.sleep(0.7);
            }, 0.1);
          }
        },
        {
          chip: '5 · Two kinds', title: 'Wide core vs tiny core 🏎️', cam: [0, 4.3, 10.2], look: [0, 2.2, 0], dur: 15,
          text: '<b>Multimode</b> fibre has a wider core, so light can take <b>many paths</b>: some go straight, some zig-zag. The zig-zag light travels further, so it arrives <b>later</b>, and sharp flashes get smeared 🌫️. That limits multimode to a few hundred metres, inside buildings. <b>Single-mode</b> fibre has a core so tiny (9 µm) that light can only go <b>straight down the middle</b>, so flashes stay crisp for <b>100+ km</b>.',
          async run(s, W) {
            s.show(W.panel, true);
            s.set(W.panel.userData, 'title', '💡 Same flash, two fibres');
            W.panel.userData.paint((c, x, y, w, h, L) => {
              const rh = h / 3, lw = 190;
              const blip = (u, cx, wd) => Math.exp(-(((u - cx) / wd) ** 2));
              const rows = [
                ['sent', '#ff5d8f', u => blip(u, 0.25, 0.03) + blip(u, 0.55, 0.03) + blip(u, 0.85, 0.03)],
                ['single-mode ✅', '#e8a800', u => blip(u, 0.25, 0.035) + blip(u, 0.55, 0.035) + blip(u, 0.85, 0.035)],
                ['multimode 🌫️', '#00c2c7', u => 0.6 * (blip(u, 0.27, 0.11) + blip(u, 0.57, 0.11) + blip(u, 0.87, 0.11))]
              ];
              rows.forEach(([name, col, f], r) => {
                c.fillStyle = col; c.font = `700 22px ${L.font}`; c.textAlign = 'left'; c.textBaseline = 'middle';
                c.fillText(name, x, y + rh * (r + 0.55));
                trace(c, x + lw, y + rh * r, w - lw, rh, u => f(u) * 1.6 - 0.8, col, 5);
              });
            });
            s.label('🟡 straight path', [-2.6, W.CY + 1.0, 0], { size: 0.28, color: C.yellow });
            s.label('🟢 zig-zag path', [2.6, W.CY + 1.0, 0], { size: 0.28, color: C.green });
            s.add(ray(W.zig, ZIG, 0.032));
            await s.loop(async () => {
              W.laser.userData.beam.visible = true;
              const a = s.add(glow(LIGHT)), b = s.add(glow(ZIG));
              const t0 = Date.now();
              const pa = s.along(a, W.straight, 2.0, { lift: 0, ease: K.E.lin }).then(() => { if (!s.alive) return; s.remove(a); W.flash(W.rx); s.log('🟡 straight path arrived first'); });
              const pb = s.along(b, W.zig, 2.0 * 1.19, { lift: 0, ease: K.E.lin }).then(() => { if (!s.alive) return; s.remove(b); W.flash(W.rx); s.log(`🟢 zig-zag arrived ${((Date.now() - t0) / 1000 - 2).toFixed(1)} s later → smeared flash`, '#ff9fb8'); });
              await s.sleep(0.2); W.laser.userData.beam.visible = false;
              await Promise.all([pa, pb]);
            }, 1.2);
          }
        },
        {
          chip: '6 · Long trips', title: 'Boosting the light across oceans 🌊', cam: [0, 4.6, 10.5], look: [0, 1.6, 0], dur: 13,
          text: 'Even super-clear glass dims the light a little, losing about half of it every 15 km. On long routes, an <b>amplifier</b> 🔋 every ~80 km boosts the faint light, without even turning it back into electricity! Undersea cables do exactly this, with amplifiers sitting on the sea floor, powered by a copper wire inside the cable. That’s how light crosses whole oceans 🌊.',
          async run(s, W) {
            s.show(W.amp, true);
            s.label('📉 dimmer…', [-2.6, W.CY + 1.05, 0], { size: 0.28, color: C.steel });
            s.label('📉 dimmer again…', [2.8, W.CY + 1.05, 0], { size: 0.28, color: C.steel });
            let n = 0;
            await s.loop(async () => {
              n++;
              const p = s.add(glow(LIGHT, 0.15));
              W.laser.userData.beam.visible = true;
              setTimeout(() => (W.laser.userData.beam.visible = false), 160);
              s.tween(3.2, u => {
                W.straight.getPointAt(u, p.position);
                const d = u < 0.5 ? u / 0.5 : (u - 0.5) / 0.5;
                p.scale.setScalar(Math.max(0.25, 1 - 0.72 * d));
              }, K.E.lin).then(() => { if (!s.alive) return; s.remove(p); W.flash(W.rx); });
              if (n % 3 === 1) setTimeout(() => s.alive && s.log('🔋 boost! faint light → bright again', '#ffd84f'), 1600);
              await s.sleep(0.55);
            }, 0.05);
          }
        },
        {
          chip: '7 · To your home', title: 'Fibre to your home 🏠', cam: [3.8, 5.4, 8.4], look: [5.6, 0.8, -1.9], dur: 14,
          text: 'One fibre leaves the internet provider and reaches your street. There, a <b>passive splitter</b> (no power needed, just clever glass!) copies the light to up to 32 or 64 homes 🏘️. Every home receives all the flashes, but the data is <b>encrypted</b>, so each box only unlocks its own. In each house, a small box called an <b>ONT</b> turns the light back into electricity for your Wi-Fi router.',
          async run(s, W) {
            s.show(W.home, true); s.show(W.rx, false);
            s.undoLater(() => W.onts.forEach((o, i) => K.relabel(o.ont, `🏠 home ${i + 1}`, { color: C.teal })));
            let k = 0;
            await s.loop(async () => {
              const who = k++ % 3;
              W.laser.userData.beam.visible = true;
              const p = s.add(glow([C.red, C.purple, C.blue][who], 0.15));
              await s.sleep(0.15); W.laser.userData.beam.visible = false;
              await s.along(p, W.straight, 1.4, { lift: 0, ease: K.E.lin });
              await s.send(null, [W.feed], { obj: p, speed: 4, lift: 0 });
              if (!s.alive) return;
              s.log(`🔀 splitter copies the light to every home (this one is for home ${who + 1})`);
              await Promise.all(W.onts.map(async (o, i) => {
                const q = s.add(glow([C.red, C.purple, C.blue][who], 0.11));
                await s.send(null, [o.cab], { obj: q, speed: 3, lift: 0 });
                if (!s.alive) return;
                K.relabel(o.ont, i === who ? `🏠 home ${i + 1}: 📬 mine!` : `🏠 home ${i + 1}: 🔒 not mine`, { color: i === who ? C.mint : C.steel });
              }));
              await s.sleep(1.1);
            }, 0.2);
          }
        }
      ]
    },

    quiz: [
      { q: 'Fibre optic cables send data using…', o: ['Electric pushes', 'Flashes of light', 'Sound waves', 'Radio waves'], a: 1, why: 'A laser flashes on for 1 and off for 0, and a light sensor at the other end reads the flashes.' },
      { q: 'What keeps the light inside the glass core?', o: ['A layer of glue', 'Total internal reflection: it bounces off the edge like a mirror', 'Magnets', 'The cable is painted black inside'], a: 1, why: 'The cladding glass is slightly different, so light hitting the edge at a shallow angle bounces back completely.' },
      { q: 'How can one fibre carry many separate data streams at once?', o: ['By using different colours of light at the same time', 'By making the glass thicker', 'By sending data backwards', 'It can’t'], a: 0, why: 'Each colour (wavelength) is its own channel. A combiner merges them and a splitter separates them again.' },
      { q: 'Why is fibre great near big electric motors or in lightning storms?', o: ['It is waterproof', 'Glass doesn’t conduct electricity, so electrical noise can’t disturb the light', 'It is very heavy', 'It uses batteries'], a: 1, why: 'Light in glass is immune to electrical interference, unlike signals in copper wires.' }
    ]
  });
})();
