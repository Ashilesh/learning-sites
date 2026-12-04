(function () {
  'use strict';
  const NET = window.NET, K = NET.K, C = K.C || {};

  const NAMES = ['A', 'B', 'C', 'D', 'E', 'F'];
  const P = {
    star: () => NAMES.map((_, i) => { const a = (i / 6) * Math.PI * 2 + Math.PI / 6; return [Math.cos(a) * 4.4, 0, Math.sin(a) * 3.3]; }),
    bus: () => [[-5.5, 0, -2.4], [-3.3, 0, 2.4], [-1.1, 0, -2.4], [1.1, 0, 2.4], [3.3, 0, -2.4], [5.5, 0, 2.4]],
    ring: () => NAMES.map((_, i) => { const a = (i / 6) * Math.PI * 2 - Math.PI / 2; return [Math.cos(a) * 4.4, 0, Math.sin(a) * 3.3]; }),
    tree: () => [[-5.6, 0, 3.4], [-3.6, 0, 3.4], [-1.6, 0, 3.4], [1.6, 0, 3.4], [3.6, 0, 3.4], [5.6, 0, 3.4]]
  };
  const up = (p, y = 0.45) => [p[0], y, p[2]];
  const lo = p => [p[0], 0.06, p[2]];

  async function arrange(s, W, pos) {
    W.nodes.forEach(n => s.show(n, true));
    await Promise.all(W.nodes.map((n, i) => s.move(n, pos[i], 0.9)));
  }
  const cut = async (s, cable, at) => {
    s.color(cable, C.red);
    s.label('✂️ cut!', at, { color: C.red, size: 0.42 });
    s.log('✂️ a link broke!', '#ff9fb8');
    await s.sleep(0.4);
  };

  NET.chapter({
    id: 'shapes', title: 'Shapes & Sizes of Networks', short: 'Shapes & Sizes', emoji: '🕸️', color: 'purple', level: 'Beginner', mins: 9,
    blurb: 'Star, ring, bus, mesh and tree layouts (topologies), what happens when a wire breaks, and network sizes from your wrist to the whole planet.',
    eli5: 'Networks come in <b>sizes</b> — tiny (your watch talking to your phone), house-sized, city-sized and world-sized. And they come in <b>shapes</b> — like a star ⭐, a ring 💍 or a spider web 🕸️. The shape decides what happens when a wire breaks!',

    body: H => `
      ${H.scene('Shape-shifting network', 'The same six computers rearrange themselves into each shape. Watch what happens when a link breaks ✂️.')}

      ${H.section('🗺️', 'The topology zoo', 'A <i>topology</i> is just the map of who is connected to whom.', H.sketch('zoo', '0 0 600 330', 'Six classic shapes. Real networks usually mix them (hybrid).'))}

      ${H.cards([
        ['⭐', 'Star', 'Everyone plugs into one switch. Easy to add devices, one bad cable only hurts one device. <b>But</b> if the centre dies, everyone is offline.', 'yellow'],
        ['🚌', 'Bus', 'Everyone shares one long cable. Cheap, but one cut splits the network and everybody hears everything. (Mostly history.)', 'orange'],
        ['💍', 'Ring', 'Each device links to two neighbours. With a double ring, traffic can go the other way if one link breaks.', 'pink'],
        ['🕸️', 'Mesh', 'Lots of paths between devices. Super reliable — used for the Internet backbone — but many cables = 💸.', 'purple'],
        ['🌳', 'Tree', 'Stars of stars, like a family tree. Great for buildings and campuses. A broken branch cuts off its leaves.', 'mint'],
        ['🧩', 'Hybrid', 'Real life! Your home is a star, your ISP is a mesh, and the Internet is a giant hybrid.', 'sky']
      ])}

      ${H.section('📏', 'From your wrist to the whole world', 'Networks also have sizes.', H.table(['Name', 'Size', 'Example'], [
        ['<b>PAN</b> – Personal Area Network', '~1–10 m', '⌚ watch ↔ 📱 phone ↔ 🎧 earbuds (Bluetooth)'],
        ['<b>LAN</b> – Local Area Network', 'a home, school or office', '🏠 your Wi-Fi + everything plugged into your router'],
        ['<b>CAN</b> – Campus Area Network', 'a university or company campus', '🏫 many buildings joined by fibre'],
        ['<b>MAN</b> – Metropolitan Area Network', 'a city', '🏙️ city Wi-Fi, a cable company’s city network'],
        ['<b>WAN</b> – Wide Area Network', 'countries & continents', '🌍 a bank linking all its branches; the Internet itself']
      ], 'purple'))}

      ${H.tips('Design decisions the pros make', [
        '<b>Star (switched) for LANs</b> — it is simple, cheap and easy to troubleshoot.',
        '<b>Avoid a single point of failure</b> for anything important: two links, two switches, two power supplies.',
        'Use a <b>hierarchy</b>: <i>access</i> switches for desks, <i>distribution</i> to join floors, a <i>core</i> to join buildings.',
        '<b>Mesh where it matters</b> (backbones, data-centre spines), star where it doesn’t.',
        'Spend redundancy money where downtime costs the most — a hospital ≠ a garden shed.',
        'Draw your network map. If you can’t draw it, you can’t fix it. ✏️'
      ])}

      ${H.nerd('maths of meshes and the "three-tier" design', `
        <ul>
          <li>A <b>full mesh</b> of <i>n</i> nodes needs <b>n × (n − 1) / 2</b> links. 6 nodes = 15 links. 100 nodes = 4,950 links! That is why full meshes are rare.</li>
          <li><b>Partial mesh</b>: only important nodes get extra links — the usual compromise.</li>
          <li><b>Three-tier design</b>: Access → Distribution → Core. Data centres now prefer <b>spine–leaf</b>: every leaf switch connects to every spine switch, so any server is at most 2 hops from any other (more in the Scaling chapter).</li>
          <li><b>Physical vs logical topology</b>: Wi-Fi looks like a star physically, but the radio is a shared medium logically — like an old bus.</li>
          <li><b>Spanning Tree Protocol (STP)</b> switches off extra links in a switched network to prevent loops, then turns them back on if the main path fails.</li>
        </ul>`)}

      ${H.fact('The Internet is so meshy that when a big undersea cable is cut (it happens ~150–200 times a year, often by ship anchors ⚓), most people never notice — traffic simply flows around the break.')}
    `,

    sketches: {
      zoo(d) {
        const node = (x, y, c) => d.circle(x, y, 22, { fill: c, style: 'solid', rough: 0.6 });
        const ln = (a, b, c) => d.line(a[0], a[1], b[0], b[1], { stroke: c || 'currentColor', sw: 2 });
        const box = (x, y, t, c, fn) => { d.rect(x, y, 180, 140, { fill: c, style: 'hachure', gap: 12, fw: 1 }); d.text(x + 90, y + 18, t, { size: 18, bold: true }); fn(x + 90, y + 82); };
        box(15, 15, '⭐ Star', 'yellow', (cx, cy) => { const c = [cx, cy]; for (let i = 0; i < 6; i++) { const a = i / 6 * 6.28; const p = [cx + Math.cos(a) * 52, cy + Math.sin(a) * 38]; ln(c, p); node(...p, 'yellow'); } d.rect(cx - 12, cy - 8, 24, 16, { fill: 'teal', style: 'solid' }); });
        box(210, 15, '🚌 Bus', 'orange', (cx, cy) => { ln([cx - 75, cy], [cx + 75, cy], 'orange'); for (let i = 0; i < 5; i++) { const x = cx - 60 + i * 30, y = cy + (i % 2 ? 30 : -30); ln([x, cy], [x, y]); node(x, y, 'orange'); } });
        box(405, 15, '💍 Ring', 'pink', (cx, cy) => { const pts = []; for (let i = 0; i < 6; i++) { const a = i / 6 * 6.28; pts.push([cx + Math.cos(a) * 55, cy + Math.sin(a) * 40]); } pts.forEach((p, i) => ln(p, pts[(i + 1) % 6])); pts.forEach(p => node(...p, 'pink')); });
        box(15, 175, '🕸️ Mesh', 'purple', (cx, cy) => { const pts = []; for (let i = 0; i < 5; i++) { const a = i / 5 * 6.28 - 1.57; pts.push([cx + Math.cos(a) * 52, cy + Math.sin(a) * 42]); } pts.forEach((p, i) => pts.forEach((q, j) => j > i && ln(p, q))); pts.forEach(p => node(...p, 'purple')); });
        box(210, 175, '🌳 Tree', 'mint', (cx, cy) => { const r = [cx, cy - 40], a = [cx - 45, cy], b = [cx + 45, cy]; ln(r, a); ln(r, b); [[a, -1], [a, 1], [b, -1], [b, 1]].forEach(([p, s]) => { const q = [p[0] + s * 20, cy + 40]; ln(p, q); node(...q, 'mint'); }); [r, a, b].forEach(p => d.rect(p[0] - 10, p[1] - 7, 20, 14, { fill: 'teal', style: 'solid' })); });
        box(405, 175, '🧩 Hybrid', 'sky', (cx, cy) => { const h1 = [cx - 40, cy], h2 = [cx + 40, cy]; ln(h1, h2, 'blue'); [[h1, -1], [h2, 1]].forEach(([h, s]) => { for (let i = 0; i < 3; i++) { const a = (i - 1) * 0.9 + (s < 0 ? Math.PI : 0); const q = [h[0] + Math.cos(a) * 38, h[1] + Math.sin(a) * 38]; ln(h, q); node(...q, 'sky'); } d.rect(h[0] - 10, h[1] - 7, 20, 14, { fill: 'teal', style: 'solid' }); }); });
      }
    },

    scene: {
      ground: [18, 12], cam: [0, 10.5, 10.5], look: [0, 0, 0.3], dur: 13,
      build(st) {
        const W = { nodes: [] };
        const cols = [C.blue, C.pink, C.orange, C.mint, C.purple, C.yellow];
        P.star().forEach((p, i) => {
          const n = st.add(K.pc({ tower: false, color: cols[i], screen: NAMES[i], label: `💻 ${NAMES[i]}`, labelY: 1.55 }));
          n.position.set(...p); n.scale.setScalar(0.85); W.nodes.push(n);
        });
        W.center = st.add(K.sw({ at: [0, 0, 0], label: '🔀 switch', labelY: 0.7 })); W.center.visible = false;
        W.root = st.add(K.sw({ at: [0, 0, -3.4], label: '🔀 core', labelY: 0.7, color: C.purple })); W.root.visible = false;
        W.swA = st.add(K.sw({ at: [-3.6, 0, 0], labelY: 0.7, color: C.mint })); W.swA.visible = false;
        W.swB = st.add(K.sw({ at: [3.6, 0, 0], labelY: 0.7, color: C.mint })); W.swB.visible = false;
        W.rings = [];
        return W;
      },
      steps: [
        {
          chip: '⭐ Star', title: 'Star: everyone talks through the middle ⭐', dur: 13,
          text: 'Every computer has its own cable to a central <b>switch</b>. A → D goes A → switch → D. If one cable breaks only that computer is lonely… but if the <b>centre</b> breaks, <b>everyone</b> is offline 😱.',
          async run(s, W) {
            const pos = P.star(); await arrange(s, W, pos);
            s.show(W.center, true);
            const cables = pos.map(p => s.cable(lo(p), [0, 0.06, 0], { color: C.dark, fresh: true }));
            await s.loop(async () => {
              s.log('A → switch → D ✅');
              await s.hop(s.packet({ color: C.yellow, label: 'A→D' }), [up(pos[0]), [0, 0.5, 0], up(pos[3])], { speed: 4 }).then(() => {});
              s.temps.filter(o => o.userData.body).forEach(o => s.remove(o));
              await s.sleep(0.5);
              await cut(s, cables[1], up(pos[1], 1.2));
              s.log('only B is offline — everyone else is fine 👍');
              await s.hop(s.packet({ color: C.yellow, label: 'C→F' }), [up(pos[2]), [0, 0.5, 0], up(pos[5])], { speed: 4 });
              s.temps.filter(o => o.userData.body).forEach(o => s.remove(o));
              const boom = s.label('💥 switch broke!', [0, 1.6, 0], { color: C.red, size: 0.45 });
              s.color(W.center, C.grey);
              s.log('💥 the centre died → NOBODY can talk 😱', '#ff9fb8');
              const p = s.packet({ color: C.yellow, label: 'A→D ??' });
              await s.hop(p, [up(pos[0]), [0, 0.5, 0]], { speed: 3 });
              await s.drop(p);
              await s.sleep(2.5);
            }, 100);
          }
        },
        {
          chip: '🚌 Bus', title: 'Bus: one shared cable 🚌', dur: 12,
          text: 'Everyone hangs off <b>one long cable</b> (the bus), like houses on a single street. Every message travels the whole cable and everyone hears it. Cheap… but cut the street and the town splits in two!',
          async run(s, W) {
            const pos = P.bus(); await arrange(s, W, pos);
            const bb = s.cable([-6.8, 0.06, 0], [6.8, 0.06, 0], { color: C.orange, r: 0.07, fresh: true });
            pos.forEach(p => s.cable(lo(p), [p[0], 0.06, 0], { color: C.dark }));
            await s.loop(async () => {
              s.log('A sends to F — the whole bus carries it');
              const p = s.packet({ color: C.yellow, label: 'A→F' });
              await s.hop(p, [up(pos[0]), [-5.5, 0.4, 0], [5.5, 0.4, 0], up(pos[5])], { speed: 5 });
              s.remove(p);
              await cut(s, bb, [0, 1.2, 0]);
              const p2 = s.packet({ color: C.yellow, label: 'A→F' });
              await s.hop(p2, [up(pos[0]), [-5.5, 0.4, 0], [0, 0.4, 0]], { speed: 5 });
              s.log('cable cut → the network is split in two halves 😱', '#ff9fb8');
              await s.drop(p2);
              await s.sleep(2.5);
            }, 100);
          }
        },
        {
          chip: '💍 Ring', title: 'Ring: pass it to your neighbour 💍', dur: 13,
          text: 'Each computer links to two neighbours, making a circle. Messages travel around the ring. With a <b>two-way</b> ring, if one link breaks the message simply goes the <b>other way round</b> 🔄.',
          async run(s, W) {
            const pos = P.ring(); await arrange(s, W, pos);
            const links = pos.map((p, i) => s.cable(lo(p), lo(pos[(i + 1) % 6]), { color: C.pink, fresh: true }));
            await s.loop(async () => {
              s.log('A → B → C → D (clockwise)');
              const p = s.packet({ color: C.yellow, label: 'A→D' });
              await s.hop(p, [0, 1, 2, 3].map(i => up(pos[i])), { speed: 4 });
              s.remove(p);
              await cut(s, links[1], up([(pos[1][0] + pos[2][0]) / 2, 0, (pos[1][2] + pos[2][2]) / 2], 1.1));
              s.log('B–C broke → go the other way: A → F → E → D 🔄', '#ffd84f');
              const q = s.packet({ color: C.yellow, label: 'A→D 🔄' });
              await s.hop(q, [0, 5, 4, 3].map(i => up(pos[i])), { speed: 4 });
              s.remove(q);
              await s.sleep(2);
            }, 100);
          }
        },
        {
          chip: '🕸️ Mesh', title: 'Mesh: many roads to everywhere 🕸️', dur: 13,
          text: 'In a <b>full mesh</b> every computer links to every other one: 6 computers need <b>15</b> cables! Break one and traffic instantly takes another road. Super tough 💪 — that’s how the Internet’s backbone is built (partially), but it costs a lot 💸.',
          async run(s, W) {
            const pos = P.ring(); await arrange(s, W, pos);
            const L = {};
            for (let i = 0; i < 6; i++) for (let j = i + 1; j < 6; j++) L[i + '-' + j] = s.cable(lo(pos[i]), lo(pos[j]), { color: C.purple, r: 0.035, fresh: true });
            s.label('15 cables for 6 computers 💸', [0, 2.6, -4.4], { color: C.purple, size: 0.42 });
            await s.loop(async () => {
              s.log('A → D direct ✅');
              const p = s.packet({ color: C.yellow, label: 'A→D' });
              await s.hop(p, [up(pos[0]), up(pos[3])], { speed: 4 }); s.remove(p);
              await cut(s, L['0-3'], [0, 1.0, 0.6]);
              s.log('direct link cut → reroute A → B → D 🔀', '#ffd84f');
              const q = s.packet({ color: C.yellow, label: 'A→D 🔀' });
              await s.hop(q, [up(pos[0]), up(pos[1]), up(pos[3])], { speed: 4 }); s.remove(q);
              await s.sleep(2);
            }, 100);
          }
        },
        {
          chip: '🌳 Tree', title: 'Tree: stars of stars 🌳', cam: [0, 10.5, 11], look: [0, 0, 0.3], dur: 12,
          text: 'A <b>core</b> switch connects to <b>floor</b> switches, which connect to computers — like a family tree. This is how schools and offices are wired. If a branch cable breaks, every leaf on that branch goes dark 🍂.',
          async run(s, W) {
            const pos = P.tree(); await arrange(s, W, pos);
            [W.root, W.swA, W.swB].forEach(o => s.show(o, true));
            const ra = s.cable([0, 0.06, -3.4], [-3.6, 0.06, 0], { color: C.purple, r: 0.06, fresh: true });
            s.cable([0, 0.06, -3.4], [3.6, 0.06, 0], { color: C.purple, r: 0.06 });
            pos.forEach((p, i) => s.cable(lo(p), [i < 3 ? -3.6 : 3.6, 0.06, 0], { color: C.dark }));
            await s.loop(async () => {
              s.log('A → floor switch → core → floor switch → F');
              const p = s.packet({ color: C.yellow, label: 'A→F' });
              await s.hop(p, [up(pos[0]), [-3.6, 0.5, 0], [0, 0.5, -3.4], [3.6, 0.5, 0], up(pos[5])], { speed: 5 }); s.remove(p);
              await cut(s, ra, [-1.8, 1.2, -1.7]);
              s.log('branch cut → A, B and C are cut off from the rest 🍂', '#ff9fb8');
              W.nodes.slice(0, 3).forEach(n => K.setScreen(n, '😢'));
              await s.sleep(2.5);
              W.nodes.slice(0, 3).forEach((n, i) => K.setScreen(n, NAMES[i]));
            }, 100);
            s.undoLater(() => W.nodes.forEach((n, i) => K.setScreen(n, NAMES[i])));
          }
        },
        {
          chip: '📏 Sizes', title: 'Sizes: PAN → LAN → MAN → WAN 📏', cam: [0, 15, 7], look: [0, 0, 0.5], dur: 12,
          text: 'Zoom out! A <b>PAN</b> is around your body, a <b>LAN</b> fills a home or school, a <b>MAN</b> covers a city and a <b>WAN</b> spans countries. The Internet is the biggest WAN of all.',
          async run(s, W) {
            W.nodes.forEach(n => s.show(n, false));
            const R = [[1.0, C.mint, '⌚📱 PAN · 1–10 m'], [2.6, C.sky, '🏠 LAN · a home or school'], [4.2, C.orange, '🏙️ MAN · a whole city'], [5.8, C.purple, '🌍 WAN · countries, the Internet']];
            await s.loop(async () => {
              const made = [];
              for (const [r, c, t] of R) {
                if (!s.alive) return;
                const ring = s.add(K.ring(r, c, { w: 0.16 }));
                made.push(ring, s.label(t, [0, 0.6, r - 0.1], { color: c, size: 0.44 }));
                s.pop(ring, 0.5, 1);
                s.log(t);
                await s.sleep(1.4);
              }
              await s.sleep(3);
              made.forEach(m => s.remove(m));
            }, 0.3);
          }
        }
      ]
    },

    quiz: [
      { q: 'In a star network, what happens if the central switch breaks?', o: ['Nothing', 'Only one computer is affected', 'Everyone loses the network', 'It turns into a ring'], a: 2, why: 'The centre is a single point of failure. That is why important networks use two of everything.' },
      { q: 'How many links does a full mesh of 4 computers need?', o: ['4', '6', '8', '16'], a: 1, why: 'n × (n − 1) / 2 = 4 × 3 / 2 = 6.' },
      { q: 'Your smartwatch talking to your phone is an example of a…', o: ['WAN', 'MAN', 'PAN', 'Bus'], a: 2, why: 'A Personal Area Network covers just a few metres around you.' },
      { q: 'Why is the Internet backbone built like a mesh?', o: ['It looks pretty', 'So traffic can go around broken links', 'It is cheaper', 'Because of Wi-Fi'], a: 1, why: 'Many paths = no single break can take everything down.' }
    ]
  });
})();
