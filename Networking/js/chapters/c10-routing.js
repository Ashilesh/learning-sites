(function () {
  'use strict';
  const NET = window.NET, K = NET.K, C = K.C || {};
  const T = window.THREE;

  const ASES = {
    100: { p: [-6.4, 0, 1.4], c: 'blue', n: 'AS 100 · Your ISP' },
    200: { p: [-1.4, 0, -2.8], c: 'orange', n: 'AS 200 · Transit A' },
    300: { p: [-1.8, 0, 3.6], c: 'purple', n: 'AS 300 · Transit B' },
    400: { p: [3.4, 0, 1.6], c: 'teal', n: 'AS 400 · Regional' },
    500: { p: [7.4, 0, -1.6], c: 'pink', n: 'AS 500 · VideoCo' },
    666: { p: [7.2, 0, 4.4], c: 'red', n: 'AS 666 · Oops!' }
  };
  const top = (a, dy = 0.55) => { const p = ASES[a].p; return [p[0], dy, p[2]]; };

  NET.chapter({
    id: 'routing', title: 'Routing & BGP: Finding the Way', short: 'Routing & BGP', emoji: '🗺️', color: 'orange', level: 'Explorer', mins: 14,
    blurb: 'How routers pick the next hop, why the Internet is a "network of networks" (Autonomous Systems), and how BGP lets them gossip about routes — and what happens when someone lies.',
    eli5: 'The Internet is made of thousands of <b>neighbourhoods</b> run by different companies. Routers are <b>signposts</b> at every crossroad: they read the address and point the packet down the next road. <b>BGP</b> is how neighbourhoods tell each other: <i>"I know the way to these addresses — send them through me!"</i> — like gossip about shortcuts 🗣️.',

    body: H => `
      ${H.scene('Islands of the Internet', 'Each island is a network run by one organisation (an AS). Watch them announce routes, pick the best path, heal around a broken link… and get fooled.')}

      ${H.section('🪧', 'Routers are signposts', 'Each router only decides the <b>next step</b>, never the whole trip.', H.story('Read the sign, take the road', 'sign', '0 0 520 280', `
        <p>A router keeps a <b>routing table</b>: a list of signs like "addresses starting 10.… → go left". When a packet arrives, it finds the <b>most specific</b> sign that matches (longest prefix match) and sends it that way.</p>
        <p>No match? Take the <b>default route</b> ("everything else → my ISP"). Hop after hop, the packet gets closer — like asking for directions at every corner.</p>`))}

      ${H.section('🏝️', 'A network of networks', 'The Internet is ~75,000+ independent networks called <b>Autonomous Systems (AS)</b>, each with its own number.', H.sketch('tiers', '0 0 600 300', 'Big "Tier-1" networks form the core. Smaller networks buy <b>transit</b> from bigger ones 💰, or swap traffic for free by <b>peering</b> 🤝 at Internet Exchange Points (IXPs).'))}

      ${H.cards([
        ['🪧', 'Routing table', 'The router’s list of "destination → next hop". Your laptop has one too (try <code>netstat -rn</code>).', 'orange'],
        ['🚪', 'Default gateway', 'The "if in doubt, send it here" route. At home that’s your router.', 'yellow'],
        ['🏝️', 'Autonomous System', 'A network under one owner and one routing policy: an ISP, a cloud, a university. Has an AS number (ASN).', 'blue'],
        ['🗣️', 'BGP', 'Border Gateway Protocol: how ASes announce "I can reach these IP blocks" to each other. The glue of the Internet.', 'pink'],
        ['🔁', 'OSPF / IS-IS', 'Routing <b>inside</b> one AS. Every router learns the full map and computes shortest paths (Dijkstra).', 'mint'],
        ['🏟️', 'IXP', 'Internet Exchange Point: a building with a giant switch where hundreds of networks plug in and swap traffic.', 'purple'],
        ['🌊', 'Undersea cables', 'Hundreds of cables on the ocean floor carry almost all traffic between continents.', 'sky'],
        ['🎯', 'Anycast', 'Many servers announce the <b>same</b> IP from different places; BGP sends you to the nearest one.', 'teal']
      ])}

      ${H.table(['Protocol', 'Where', 'How it thinks', 'Fun fact'], [
        ['Static routes', 'tiny networks', '"I typed it by hand"', 'Simple, but never adapts'],
        ['RIP', 'old small networks', 'Count hops (max 15)', 'Grandpa of routing protocols'],
        ['OSPF / IS-IS', 'inside an AS (IGP)', 'Full map + shortest path', 'Converges in seconds'],
        ['BGP', 'between ASes (EGP)', 'Policies + path of ASes', 'Holds ~1 million IPv4 routes today']
      ], 'orange')}

      ${H.tips('Best practices (for network operators)', [
        '<b>Filter</b> what you accept from neighbours and what you announce — never leak routes you shouldn’t.',
        'Create <b>RPKI ROAs</b> for your prefixes and <b>drop RPKI-invalid</b> routes.',
        'Set <b>max-prefix limits</b> on BGP sessions so a mistake can’t flood your routers.',
        'Be <b>multi-homed</b>: connect to two or more upstreams so one failure isn’t fatal.',
        'Use <b>anycast</b> for DNS and CDNs: users hit the nearest site and failures route around.',
        'Monitor your prefixes from the outside (public route collectors / looking glasses).'
      ])}

      ${H.nerd('how BGP picks a best path', `
        <p>For each prefix, a BGP router compares candidate routes roughly in this order:</p>
        <ol>
          <li>Highest <b>LOCAL_PREF</b> (my own business preference — e.g. prefer free peering over paid transit).</li>
          <li>Shortest <b>AS_PATH</b> (fewest networks to cross).</li>
          <li>Lowest <b>ORIGIN</b> type, then lowest <b>MED</b> (a neighbour’s hint about which entrance to use).</li>
          <li>Prefer <b>eBGP</b> over iBGP, then lowest internal (IGP) cost to the exit — "hot-potato routing".</li>
          <li>Tie-breakers: oldest route, lowest router ID.</li>
        </ol>
        <ul>
          <li>Before all of that, the forwarding table always prefers the <b>longest prefix</b>: a /25 beats a /24. That is exactly how hijacks work.</li>
          <li>BGP runs over <b>TCP port 179</b>. Big networks use <b>route reflectors</b> instead of a full iBGP mesh.</li>
          <li>Real incidents: in 2008 a mistaken more-specific announcement made a famous video site unreachable worldwide for hours; in 2021 a large social network withdrew its own routes and vanished (DNS included) for ~6 hours.</li>
          <li><b>RPKI</b> signs "AS X may originate prefix Y". <b>ASPA</b> and <b>BGPsec</b> aim to protect the rest of the path.</li>
        </ul>`)}

      ${H.fact('BGP is a "trust me" protocol from 1989 — originally written on <b>two napkins</b> during a lunch, which is why it is often called the "three-napkin protocol" (there was one more napkin later). It still runs the whole Internet today! 🧻')}
    `,

    sketches: {
      sign(d) {
        d.rect(60, 140, 400, 30, { fill: 'grey', style: 'solid', rough: 0.6 });
        d.rect(245, 30, 30, 240, { fill: 'grey', style: 'solid', rough: 0.6 });
        d.line(260, 40, 260, 270, { sw: 5, stroke: '#a0704a' });
        d.poly([[268, 50], [440, 50], [470, 70], [440, 90], [268, 90]], { fill: 'mint', style: 'solid' }); d.text(360, 70, '10.0.0.0/8 →', { size: 18, color: '#26243a', bold: true });
        d.poly([[252, 100], [80, 100], [50, 120], [80, 140], [252, 140]], { fill: 'sky', style: 'solid' }); d.text(160, 120, '← 192.168.1.0/24', { size: 18, color: '#26243a', bold: true });
        d.poly([[268, 180], [450, 180], [480, 200], [450, 220], [268, 220]], { fill: 'yellow', style: 'solid' }); d.text(370, 200, 'everything else →', { size: 17, color: '#26243a', bold: true });
        d.text(370, 238, '(default route)', { size: 15 });
        d.mover('📦', 'M30 155 L240 155 L250 150 L470 150', 3, { size: 24 });
      },
      tiers(d) {
        d.text(300, 18, 'Tier 1 — the global core', { size: 17, bold: true, color: 'pink' });
        const t1 = [[200, 60], [300, 45], [400, 60]];
        t1.forEach((a, i) => t1.forEach((b, j) => j > i && d.line(a[0], a[1], b[0], b[1], { stroke: 'pink', sw: 3 })));
        t1.forEach(([x, y]) => d.circle(x, y, 44, { fill: 'pink', style: 'solid', label: 'T1', size: 15, tc: '#fff' }));
        const t2 = [[110, 150], [250, 160], [350, 160], [490, 150]];
        t2.forEach(([x, y], i) => { const up = t1[Math.min(2, Math.round(i * 0.7))]; d.line(x, y - 20, up[0], up[1] + 20, { stroke: 'orange', sw: 2 }); d.circle(x, y, 44, { fill: 'orange', style: 'solid', label: 'T2', size: 15, tc: '#26243a' }); });
        d.rect(250, 190, 100, 40, { fill: 'purple', style: 'solid', label: '🏟️ IXP', size: 16, tc: '#fff' });
        d.line(250, 182, 270, 200, { stroke: 'mint', sw: 3 }); d.line(350, 182, 330, 200, { stroke: 'mint', sw: 3 });
        const t3 = [[60, 250, '🏠 home ISP'], [180, 260, '🏫 uni'], [420, 260, '☁️ cloud'], [540, 250, '📱 mobile']];
        t3.forEach(([x, y, n], i) => { const up = t2[i]; d.line(x, y - 18, up[0], up[1] + 22, { stroke: 'blue', sw: 2 }); d.rect(x - 52, y - 16, 104, 32, { fill: 'sky', style: 'solid', label: n, size: 14, tc: '#26243a' }); });
        d.text(80, 95, '💰 transit\n(pay to reach\neveryone)', { size: 14, color: 'orange' });
        d.text(520, 95, '🤝 peering\n(swap for free)', { size: 14, color: 'mint' });
      }
    },

    scene: {
      ground: [22, 12.5], cam: [0, 10, 13], look: [0.2, 0.4, 0.4], dur: 12,
      build(st) {
        const W = { isl: {}, rt: {}, L: {} };
        Object.entries(ASES).forEach(([a, A]) => {
          const g = new T.Group(); g.position.set(...A.p);
          g.add(K.at(K.cyl(1.55, 1.7, 0.3, C[A.c], { seg: 28 }), 0, 0.15, 0));
          const r = K.router({ color: C[A.c] }); r.position.y = 0.3; g.add(r);
          K.tag(g, A.n, 1.75, { color: C[A.c], size: 0.38 });
          st.add(g); W.isl[a] = g; W.rt[a] = r;
        });
        W.isl[666].visible = false;
        const link = (a, b, arc = 0.7) => { const c = st.add(K.cable(top(a), top(b), { arc, color: C.dark, r: 0.06, fresh: true })); W.L[a + '-' + b] = c; return c; };
        link(100, 200); link(100, 300); link(200, 500, 0.9); link(300, 400); link(400, 500); link(200, 400, 0.5);
        W.L['400-666'] = st.add(K.cable(top(400), top(666), { arc: 0.6, color: C.red, r: 0.06 })); W.L['400-666'].visible = false;
        W.home = st.add(K.pc({ at: [-9.6, 0, -2.6], tower: false, label: '🏠 you', screen: '🙂', color: C.blue }));
        W.L.home = st.add(K.cable([-9.3, 0.06, -2.3], [-6.8, 0.4, 0.6], { color: C.blue }));
        W.vid = st.add(K.server({ at: [9.6, 0, -3.6], label: '🎬 198.51.100.7', stripe: C.pink, h: 1.6 }));
        W.L.vid = st.add(K.cable([7.8, 0.4, -2.2], [9.4, 0.1, -3.3], { color: C.pink }));
        W.seg = (a, b) => (W.L[a + '-' + b] ? [W.L[a + '-' + b], false] : [W.L[b + '-' + a], true]);
        W.path = list => { const out = [W.L.home]; for (let i = 0; i < list.length - 1; i++) out.push(W.seg(list[i], list[i + 1])); out.push(W.L.vid); return out; };
        return W;
      },
      steps: [
        {
          chip: '1 · Hop by hop', title: 'Routers forward hop by hop 🪧', cam: [-3.5, 8, 9.5], look: [-3, 0.5, -0.4], dur: 12,
          text: 'Your packet is for <b>198.51.100.7</b>. Each router looks at its <b>routing table</b>, picks the best matching line, and passes it to the <b>next hop</b>. Nobody plans the whole trip — every router just makes one good decision.',
          async run(s, W) {
            const b = s.add(K.board([{ t: '198.51.100.0/24 → AS 200', b: 1 }, '10.0.0.0/8      → local', '0.0.0.0/0       → default'], { title: '🪧 AS 100 routing table', color: C.blue, w: 3.6 }));
            b.position.set(-6.4, 3.4, 1.4);
            await s.loop(async () => {
              const p = s.packet({ color: C.yellow, label: '→ 198.51.100.7' });
              await s.send({}, [W.L.home], { obj: p, keep: true, speed: 5 });
              s.pulse(W.rt[100], 0.15); s.log('AS 100 router: match 198.51.100.0/24 → next hop AS 200');
              await s.sleep(0.8);
              await s.send({}, [W.seg(100, 200)], { obj: p, keep: true, speed: 5 });
              s.log('AS 200 router: next hop AS 500');
              await s.sleep(0.5);
              await s.send({}, [W.seg(200, 500), W.L.vid], { obj: p, speed: 5 });
              s.log('🎬 delivered in 3 hops ✅', '#2fd6a0');
            }, 0.8);
          }
        },
        {
          chip: '2 · Islands (AS)', title: 'Each island is an Autonomous System 🏝️', dur: 10,
          text: 'Every island is a network run by <b>one organisation</b> — an ISP, a cloud, a video company — called an <b>Autonomous System (AS)</b>. Each has a number (ASN). Inside, they route however they like; between islands, they all speak one common language: <b>BGP</b>.',
          async run(s, W) {
            await s.loop(async () => {
              for (const a of [100, 200, 300, 400, 500]) { if (!s.alive) return; s.pulse(W.isl[a], 0.06, 8); s.log(`🏝️ ${ASES[a].n}`); await s.sleep(0.7); }
              await s.sleep(2);
            });
          }
        },
        {
          chip: '3 · BGP announce', title: 'BGP: "I can reach 198.51.100.0/24!" 📢', dur: 15,
          text: 'VideoCo (<b>AS 500</b>) announces its address block to its neighbours. Each neighbour adds its own number to the <b>AS path</b> and passes the news on: "500" → "200 500" → … Soon every island knows a way to VideoCo.',
          async run(s, W) {
            const b = s.add(K.board(['(learning…)'], { title: '📒 AS 100 knows…', color: C.blue, w: 3.4 }));
            b.position.set(-6.4, 3.4, 1.4);
            await s.loop(async () => {
              b.userData.set(['(learning…)']);
              const ann = (a, bb, txt) => s.send({ color: C.pink, label: '📢 ' + txt, size: 0.28 }, [W.seg(a, bb)], { speed: 4 });
              s.log('📢 AS 500: 198.51.100.0/24  path [500]');
              await Promise.all([ann(500, 200, '[500]'), ann(500, 400, '[500]')]);
              s.log('AS 200 → neighbours: path [200 500]   AS 400 → neighbours: path [400 500]');
              await Promise.all([ann(200, 100, '[200 500]'), ann(400, 300, '[400 500]')]);
              b.userData.set([{ t: 'via 200: [200 500]', b: 1 }]);
              s.log('AS 300 → AS 100: path [300 400 500]');
              await ann(300, 100, '[300 400 500]');
              b.userData.set([{ t: 'via 200: [200 500]', b: 1 }, 'via 300: [300 400 500]']);
              await s.sleep(2.5);
            }, 0.5);
          }
        },
        {
          chip: '4 · Best path', title: 'Picking the best path 🏆', dur: 12,
          text: 'AS 100 heard two ways to VideoCo. The usual tie-breaker: the <b>shortest AS path</b> — [200 500] crosses 2 networks, [300 400 500] crosses 3. So traffic goes via AS 200 (unless business rules say otherwise 💰).',
          async run(s, W) {
            const b = s.add(K.board([{ t: '✅ via 200: [200 500]  ← best', b: 1, c: C.green }, 'via 300: [300 400 500]'], { title: '📒 AS 100 picks…', color: C.blue, w: 3.6 }));
            b.position.set(-6.4, 3.4, 1.4);
            ['100-200', '200-500'].forEach(k => s.color(W.L[k], C.mint));
            await s.loop(() => s.send({ color: C.yellow, label: '🎬 video request' }, W.path([100, 200, 500]), { speed: 6 }), 0.4);
          }
        },
        {
          chip: '5 · Link breaks', title: 'A link breaks — the Internet heals itself 🩹', dur: 14,
          text: 'The cable between AS 200 and AS 500 is cut ✂️. AS 200 sends a <b>withdrawal</b>: "I can’t reach 198.51.100.0/24 anymore!" AS 100 switches to its backup path [300 400 500]. A bit longer, but the video keeps playing.',
          async run(s, W) {
            s.color(W.L['200-500'], C.red);
            s.label('✂️ cut!', [3, 1.8, -2.3], { color: C.red, size: 0.45 });
            const b = s.add(K.board([{ t: 'via 200: [200 500]', b: 1 }, 'via 300: [300 400 500]'], { title: '📒 AS 100', color: C.blue, w: 3.6 }));
            b.position.set(-6.4, 3.4, 1.4);
            await s.loop(async () => {
              s.log('❌ AS 200: WITHDRAW 198.51.100.0/24', '#ff9fb8');
              await s.send({ color: C.red, label: '❌ withdraw', size: 0.28 }, [W.seg(200, 100)], { speed: 4 });
              b.userData.set([{ t: '❌ via 200 (withdrawn)', c: C.red }, { t: '✅ via 300: [300 400 500]', b: 1, c: C.green }]);
              s.log('AS 100 → new best path [300 400 500] ✅', '#2fd6a0');
              ['100-300', '300-400', '400-500'].forEach(k => s.color(W.L[k], C.mint));
              for (let i = 0; i < 3 && s.alive; i++) await s.send({ color: C.yellow, label: '🎬 still works!' }, W.path([100, 300, 400, 500]), { speed: 7 });
              await s.sleep(10);
            }, 0.5);
          }
        },
        {
          chip: '6 · Hijack!', title: 'When someone lies: a BGP hijack 😈', dur: 15,
          text: 'AS 666 (by mistake or on purpose) announces <b>198.51.100.0/25</b> — a <i>more specific</i> piece of VideoCo’s block. Routers always prefer the most specific match, so traffic flows to the wrong place 😱. Defences: <b>RPKI</b> (signed "who may announce what") and strict <b>filters</b>.',
          async run(s, W) {
            s.show(W.isl[666], true); s.show(W.L['400-666'], true);
            const b = s.add(K.board([{ t: '198.51.100.0/24 via 200', b: 1 }], { title: '📒 AS 100', color: C.blue, w: 3.8 }));
            b.position.set(-6.4, 3.4, 1.4);
            await s.loop(async () => {
              b.userData.set([{ t: '198.51.100.0/24 via 200', b: 1 }]);
              s.log('😈 AS 666: "198.51.100.0/25 is HERE!"  path [666]', '#ff9fb8');
              await s.send({ color: C.red, label: '📢 /25 [666]', size: 0.3 }, [[W.L['400-666'], true]], { speed: 4 });
              await s.send({ color: C.red, label: '📢 /25 [400 666]', size: 0.3 }, [W.seg(400, 300)], { speed: 4 });
              await s.send({ color: C.red, label: '📢 /25 [300 400 666]', size: 0.3 }, [W.seg(300, 100)], { speed: 4 });
              b.userData.set(['198.51.100.0/24 via 200', { t: '😈 198.51.100.0/25 via 300 ← more specific!', b: 1, c: C.red }]);
              s.log('AS 100: /25 is more specific than /24 → use it 😱');
              const p = s.packet({ color: C.yellow, label: '🎬 → 198.51.100.7' });
              await s.send({}, [W.L.home, W.seg(100, 300), W.seg(300, 400), W.L['400-666']], { obj: p, keep: true, speed: 6 });
              K.relabel(p, '😈 gotcha!', { color: C.red });
              await s.sleep(1.2); s.remove(p);
              s.log('🛡️ fix: RPKI says AS 666 may NOT originate this prefix → routers drop it', '#2fd6a0');
              await s.sleep(2.5);
            }, 0.5);
          }
        }
      ]
    },

    quiz: [
      { q: 'What does a router decide for each packet?', o: ['The whole route to the end', 'Only the next hop', 'The packet’s colour', 'Who sent it'], a: 1, why: 'Each router picks just the next hop from its routing table — hop by hop.' },
      { q: 'BGP is used to exchange routes between…', o: ['Two apps on your phone', 'Autonomous Systems (networks run by different organisations)', 'Bluetooth devices', 'Printers'], a: 1, why: 'BGP is the protocol ASes use to announce which IP blocks they can reach.' },
      { q: 'A router has routes for 198.51.100.0/24 and 198.51.100.0/25. Which wins for 198.51.100.7?', o: ['/24 — it is bigger', '/25 — it is more specific', 'Whichever is older', 'Neither'], a: 1, why: 'Longest prefix match: the most specific route always wins. That’s why hijacks with more-specific routes work.' },
      { q: 'What helps stop BGP hijacks?', o: ['Turning off Wi-Fi', 'RPKI route validation and filtering', 'Bigger antennas', 'Faster CPUs'], a: 1, why: 'RPKI lets networks verify who is allowed to announce a prefix.' }
    ]
  });
})();
