(function () {
  'use strict';
  const NET = window.NET, K = NET.K, C = K.C || {};
  const T = window.THREE;

  const N = 6, P = 8;
  const SERVER = [-7.2, 0, 0], TRACKER = [-4.6, 0, -4.0];
  const PEERS = [...Array(N).keys()].map(i => { const a = (30 + i * 60) * Math.PI / 180; return [2.2 + 4.6 * Math.cos(a), 0, 3.4 * Math.sin(a)]; });
  const PC = [C.pink, C.orange, C.yellow, C.lime, C.mint, C.sky, C.blue, C.purple];
  const NAMES = ['A', 'B', 'C', 'D', 'E', 'F'];
  const SP = [SERVER[0], 1.7, SERVER[2]];
  const pp = i => [PEERS[i][0], 1.2, PEERS[i][2]];

  // time to share a file: server only vs swarm (simple textbook formulas)
  const race = (n, gb, srvUp = 1000, peerUp = 50, peerDown = 100) => {
    const F = gb * 8000; // megabits
    const server = Math.max((n * F) / srvUp, F / peerDown);
    const swarm = Math.max(F / srvUp, F / peerDown, (n * F) / (srvUp + n * peerUp));
    return { server, swarm };
  };
  const fmt = s => (s < 90 ? `${Math.round(s)} s` : s < 5400 ? `${Math.round(s / 60)} min` : s < 172800 ? `${(s / 3600).toFixed(1)} h` : `${(s / 86400).toFixed(1)} days`);

  function resetBars(s, W) {
    const hide = () => W.cubes.forEach(r => r.forEach(c => (c.visible = false)));
    hide(); s.undoLater(hide);
  }
  function links(s) {
    for (let a = 0; a < N; a++) for (let b = a + 1; b < N; b++) s.add(K.line([[PEERS[a][0], 0.4, PEERS[a][2]], [PEERS[b][0], 0.4, PEERS[b][2]]], C.lime, { dashed: true }));
  }
  async function piece(s, from, to, k, speed = 4) {
    const p = s.packet({ color: PC[k], label: `#${k + 1}`, size: 0.24, labelSize: 0.26 });
    await s.hop(p, [from, pp(to)], { speed, arc: 0.8 });
    s.remove(p);
  }
  const give = (W, b, k) => { const c = W.cubes[b][k]; c.visible = true; };

  async function swarm(s, W, o = {}) {
    const has = Array.from({ length: N }, () => new Set());
    const pend = Array.from({ length: N }, () => new Set());
    let traded = 0;
    const up = a => !(o.noUpload && o.noUpload(a));
    await Promise.all([...Array(P).keys()].map(async k => {
      const to = k % N; pend[to].add(k);
      await s.sleep(k * 0.22);
      await piece(s, SP, to, k, o.speed ?? 5);
      if (!s.alive) return;
      pend[to].delete(k); has[to].add(k); give(W, to, k);
    }));
    if (!s.alive) return;
    if (o.onSeeded) o.onSeeded();
    const done = () => has.every(h => h.size === P);
    const count = k => has.filter(h => h.has(k)).length;
    await Promise.all([...Array(o.workers ?? 4).keys()].map(async w => {
      await s.sleep(w * 0.2);
      while (s.alive && !done()) {
        const needy = [...Array(N).keys()].filter(b => has[b].size + pend[b].size < P && !(o.skip && o.skip(b)));
        if (!needy.length) { await s.sleep(0.25); continue; }
        const b = needy[Math.floor(Math.random() * needy.length)];
        const cand = [...Array(P).keys()].filter(k => !has[b].has(k) && !pend[b].has(k) && has.some((h, a) => a !== b && h.has(k) && up(a)));
        if (!cand.length) { await s.sleep(0.25); continue; }
        cand.sort((x, y) => count(x) - count(y));
        const k = cand[0];
        const holders = [...Array(N).keys()].filter(a => a !== b && has[a].has(k) && up(a));
        const a = holders[Math.floor(Math.random() * holders.length)];
        pend[b].add(k);
        await piece(s, pp(a), b, k, o.speed ?? 5);
        if (!s.alive) return;
        pend[b].delete(k); has[b].add(k); give(W, b, k); traded++;
        if (o.onTrade) o.onTrade(a, b, k, traded);
      }
    }));
  }

  NET.chapter({
    id: 'p2p', title: 'Peer-to-Peer: Sharing Together', short: 'Peer-to-Peer', emoji: '🐝', color: 'lime', level: 'Everyday', mins: 11,
    blurb: 'Why one server gets swamped, and how a swarm of computers shares a big file piece by piece — trackers, rarest-first, fingerprints, fairness — and where P2P is used today.',
    eli5: 'Imagine the whole class wants a copy of a 100-page comic 📚. If only the teacher photocopies, everyone waits ages. Instead the teacher hands out <b>different pages</b> to different kids, and the kids <b>swap copies</b> with each other 🔁. Soon everyone has the whole comic — and the teacher only copied each page <b>once</b>!',

    body: H => `
      ${H.scene('One server vs a swarm', 'First the server tries to serve everyone alone. Then the computers start sharing pieces with each other.')}

      ${H.vs('Client–server or peer-to-peer?', { t: '🏢 Client–server', d: 'One big server sends everything. Simple to control, but the server must be strong enough for <b>everyone at once</b>.', c: 'blue', pick: 'websites, banking, anything that needs one “source of truth”' }, { t: '🐝 Peer-to-peer (P2P)', d: 'Every computer is both a <b>downloader and an uploader</b>. More people = more uploaders = it gets <b>faster</b>, not slower.', c: 'lime', pick: 'huge files to many people, direct calls, sharing without a middleman' })}

      ${H.section('🧩', 'How a swarm works', '', H.story('Pieces, a map and lots of swapping', 'swarm', '0 0 560 270', `
        <p>The file is cut into small <b>pieces</b> 🧩. Each piece has a <b>fingerprint</b> (a hash) so anyone can check it isn’t broken or fake.</p>
        <p>A <b>tracker</b> 🗺️ (or a shared address book called a <b>DHT</b>) tells you who else is in the <b>swarm</b>.</p>
        <p>Peers grab the <b>rarest pieces first</b>, so no piece gets lost, and they prefer to share with peers who <b>share back</b> 🤝.</p>`))}

      ${H.section('🏁', 'The big race', 'One 4 GB file, many people. Server uploads at 1 Gbps; each person uploads at 50 Mbps and downloads at 100 Mbps.', H.widget('🏁 Server vs swarm', `
        <label>People who want the file: <b id="p2N">100</b></label><input type="range" id="p2Num" min="0" max="5" value="2" aria-label="people">
        <div class="kv" id="p2Out"></div>`, 'try it'))}

      ${H.section('🌍', 'Where is P2P used today?', 'Lots of legal, everyday places!', H.cards([
        ['🎮', 'Game & app updates', 'Some launchers and Windows Update can share update pieces between computers, even inside your own home network.', 'lime'],
        ['🐧', 'Big free downloads', 'Linux and other open-source projects offer BitTorrent downloads to save their servers.', 'orange'],
        ['🎥', 'Video calls', 'WebRTC connects two people directly, peer to peer, whenever it can.', 'pink'],
        ['📲', 'Nearby sharing', 'Sending photos phone-to-phone without the Internet (AirDrop, Quick Share).', 'sky'],
        ['⛓️', 'Blockchains', 'Thousands of computers gossip new blocks to each other with no central server.', 'purple'],
        ['🗂️', 'IPFS', 'Files are found by their fingerprint, from whoever has a copy nearby.', 'mint']
      ]))}

      ${H.tips('Fair and safe sharing', [
        'Only share and download things you have the <b>right</b> to (free software, your own files, open content).',
        'Everyone in a swarm can see your <b>IP address</b> — that’s how they connect to you.',
        'Use well-known apps, and let them <b>check fingerprints</b> (they do it automatically).',
        'Limit the <b>upload speed</b> in settings if it slows down your home network.',
        'Keep seeding a little after you finish — that’s what keeps a swarm alive 🌱.'
      ])}

      ${H.nerd('inside BitTorrent-style P2P', `
        <ul>
          <li>Pieces are usually <b>256 KB – 4 MB</b>. A <b>magnet link</b> is just the file’s fingerprint (an info-hash); the swarm gives you the rest.</li>
          <li>The <b>DHT</b> (Kademlia) is a giant address book spread across all peers: each one remembers a little slice of “who has what”.</li>
          <li><b>Choking</b>: each peer uploads to the few peers that upload back fastest (<b>tit-for-tat</b>), plus one random <b>optimistic unchoke</b> so newcomers get a start.</li>
          <li><b>Endgame mode</b>: for the last few pieces, ask several peers at once so one slow peer can’t hold you up.</li>
          <li>Peers behind NAT use <b>UPnP</b>, port forwarding or <b>hole punching</b> so others can reach them.</li>
        </ul>`)}

      ${H.fact('With a swarm, the more people want a file, the <b>more</b> uploaders there are. A file that would take one server <b>9 hours</b> to send to 1,000 people can reach all of them in about <b>10 minutes</b>. 🐝🚀')}
    `,

    init(root) {
      const $ = id => root.querySelector('#' + id);
      const NS = [1, 10, 100, 1000, 10000, 100000];
      const upd = () => {
        const n = NS[+$('p2Num').value]; $('p2N').textContent = n.toLocaleString();
        const r = race(n, 4);
        $('p2Out').innerHTML = `
          <div><small>🏢 server alone</small><b>${fmt(r.server)}</b></div>
          <div><small>🐝 swarm sharing</small><b>${fmt(r.swarm)}</b></div>
          <div><small>swarm is faster by</small><b>${(r.server / r.swarm).toFixed(r.server / r.swarm < 10 ? 1 : 0)}×</b></div>`;
      };
      $('p2Num').addEventListener('input', upd); upd();
    },

    sketches: {
      swarm(d) {
        d.server(70, 130, 0.9, { label: 'seeder' });
        const pts = [[250, 60], [400, 50], [500, 140], [420, 230], [260, 220], [200, 140]];
        pts.forEach(([x, y], i) => { d.circle(x, y, 56, { fill: ['pink', 'orange', 'yellow', 'mint', 'sky', 'purple'][i], style: 'solid' }); d.emoji(x, y, '💻', 24); });
        for (let a = 0; a < pts.length; a++) for (let b = a + 1; b < pts.length; b++) d.line(pts[a][0], pts[a][1], pts[b][0], pts[b][1], { stroke: 'lime', dash: [4, 6], sw: 1.4 });
        d.arrow(100, 115, 175, 135, { color: 'grey' });
        d.mover('🧩', 'M250 60 L400 50 L500 140', 2.6, { size: 20 });
        d.mover('🧩', 'M420 230 L260 220 L200 140', 2.8, { size: 20, delay: 0.8 });
        d.mover('🧩', 'M400 50 L260 220', 2.4, { size: 20, delay: 1.4 });
        d.text(350, 140, '🔁', { size: 30 });
      }
    },

    scene: {
      ground: [20, 12], cam: [0, 10, 12.5], look: [0, 0.6, 0], dur: 16,
      build(st) {
        const W = {};
        W.server = st.add(K.server({ at: SERVER, h: 1.8, stripe: C.lime, label: '🏢 server (seeder)' }));
        W.tracker = st.add(K.server({ at: TRACKER, h: 1.0, color: C.purple, label: '🗺️ tracker' }));
        const makers = [o => K.laptop(o), o => K.pc(Object.assign({ tower: false, scale: 0.8 }, o)), o => K.phone(o), o => K.laptop(Object.assign({ color: C.orange }, o)), o => K.pc(Object.assign({ tower: false, scale: 0.8, color: C.mint }, o)), o => K.laptop(Object.assign({ color: C.teal }, o))];
        W.peers = PEERS.map((p, i) => st.add(makers[i]({ at: p, label: `🐝 peer ${NAMES[i]}`, labelY: 1.55 })));
        W.cubes = PEERS.map(p => PC.map((c, k) => {
          const m = K.box(0.17, 0.17, 0.17, c); m.position.set(p[0] - 0.7 + k * 0.2, 2.25, p[2]); m.visible = false; st.add(m); return m;
        }));
        W.slots = PEERS.map(p => { const f = K.box(1.7, 0.24, 0.24, C.grey, { opacity: 0.25 }); f.position.set(p[0], 2.25, p[2]); st.add(f); return f; });
        return W;
      },
      steps: [
        {
          chip: '🚦 One server', title: 'One server, many downloaders 🚦', dur: 15,
          text: 'Six friends want the same big <b>4 GB</b> file. The server has to send <b>six whole copies</b> at the same time, so its upload is split six ways 🐢. Imagine 1,000 people… the server would be stuck for <b>hours</b>.',
          async run(s, W) {
            resetBars(s, W);
            const b = s.add(K.board(['📤 copies to send: 6 × 4 GB', '🐢 each gets 1/6 of the speed'], { title: '🏢 server', color: C.blue, w: 3.0 }));
            b.position.set(-6.6, 3.8, -1.6);
            await s.loop(async () => {
              s.log('📤 sending 6 whole copies at once…');
              await Promise.all(PEERS.map(async (p, i) => {
                const q = s.packet({ color: C.blue, label: '💿 whole file', size: 0.36, labelSize: 0.24 });
                await s.hop(q, [SP, pp(i)], { speed: 1.2 });
                s.remove(q); if (s.alive) PC.forEach((c, k) => give(W, i, k));
              }));
              if (!s.alive) return;
              s.log('😮‍💨 done… finally. 24 GB uploaded by ONE server.', '#ffd84f');
              await s.sleep(2); W.cubes.forEach(r => r.forEach(c => (c.visible = false)));
            }, 0.5);
          }
        },
        {
          chip: '🧩 Pieces', title: 'Chop the file into pieces 🧩', cam: [-4.5, 8.5, 10], look: [-5.5, 1.5, 0], dur: 13,
          text: 'Instead, the file is cut into <b>pieces</b> 🧩 (here 8, in real life thousands). Each piece gets a <b>fingerprint</b> 🔏 — a short code calculated from its contents. Change even one bit and the fingerprint changes completely, so fakes are easy to spot.',
          async run(s) {
            const film = s.add(K.at(K.box(3.4, 0.4, 0.4, C.grey), -7.2, 2.9, 0));
            s.label('💿 the whole file', [-7.2, 3.5, 0], { size: 0.34, color: C.blue });
            await s.sleep(1);
            await s.shrink(film, 0.5);
            const hashes = ['a3f9', '77c1', '0b2e', 'e9d4', '5a60', 'c13b', '9f07', '42de'];
            const ps = PC.map((c, k) => { const p = s.packet({ color: c, label: `#${k + 1}`, size: 0.3, labelSize: 0.28 }, [-8.6 + k * 0.4, 2.9, 0]); s.pop(p); return p; });
            void ps;
            const b = s.add(K.board(hashes.map((h, k) => `🧩 #${k + 1}  🔏 ${h}…`), { title: '🔏 fingerprints', color: C.lime, w: 2.6 }));
            b.position.set(-3.6, 3.2, -1.6);
            s.log('🧩 8 pieces, each with its own fingerprint (hash)');
          }
        },
        {
          chip: '🗺️ Join', title: 'Join the swarm: who has pieces? 🗺️', cam: [-1, 9.5, 11], look: [-1, 0.6, -0.5], dur: 13,
          text: 'A new peer asks the <b>tracker</b> 🗺️: “who else is sharing this file?” The tracker answers with a list of addresses. Now the peers can connect <b>directly</b> to each other 🕸️ — the tracker never touches the file itself.',
          async run(s) {
            await s.loop(async () => {
              const q = s.packet({ color: C.purple, label: '❓ who has file #a3f9?', size: 0.24 });
              await s.hop(q, [pp(2), [TRACKER[0], 1.2, TRACKER[2]]], { speed: 4 });
              K.relabel(q, '📜 peers A, B, D, E, F', { color: C.mint });
              await s.hop(q, [[TRACKER[0], 1.2, TRACKER[2]], pp(2)], { speed: 4 });
              s.remove(q); if (!s.alive) return;
              s.log('🕸️ peer C connects straight to the others');
              const ls = []; for (let b = 0; b < N; b++) if (b !== 2) ls.push(s.add(K.line([[PEERS[2][0], 0.4, PEERS[2][2]], [PEERS[b][0], 0.4, PEERS[b][2]]], C.lime, { dashed: true })));
              await s.sleep(3); ls.forEach(l => s.remove(l));
            }, 0.5);
          }
        },
        {
          chip: '🔁 Share', title: 'Everybody shares 🔁', dur: 22,
          text: 'The server sends <b>each piece only once</b> 📤. Then peers <b>swap</b> pieces with each other 🔁, always grabbing the <b>rarest</b> piece first. Watch the piece bars above each peer fill up — the server barely has to work!',
          async run(s, W) {
            links(s);
            const b = s.add(K.board(['📤 sent by server: 0', '🔁 swapped by peers: 0'], { title: '🐝 swarm', color: C.lime, w: 2.8 }));
            b.position.set(-6.4, 3.9, -1.8);
            await s.loop(async () => {
              resetBars(s, W);
              b.userData.set(['📤 sent by server: …', '🔁 swapped by peers: 0']);
              await swarm(s, W, {
                onSeeded: () => { b.userData.set(['📤 sent by server: 8 (once each!)', '🔁 swapped by peers: 0']); s.log('📤 server sent each piece once — now peers take over'); },
                onTrade: (a, bb, k, n) => { b.userData.set(['📤 sent by server: 8 (once each!)', `🔁 swapped by peers: ${n}`]); if (n % 8 === 1) s.log(`🔁 ${NAMES[a]} → ${NAMES[bb]}: piece #${k + 1}`); }
              });
              if (!s.alive) return;
              s.log('🎉 everyone has the whole file!', '#2fd6a0');
              await s.sleep(2.5);
            }, 0.2);
          }
        },
        {
          chip: '🔏 Check', title: 'Check every piece’s fingerprint 🔏', cam: [2, 9, 11], look: [2.2, 1, 0], dur: 15,
          text: 'Peer E is broken (or sneaky 😈) and sends a <b>damaged piece</b>. Peer A calculates its fingerprint: it <b>doesn’t match</b> ❌, so A throws it away and gets the piece from someone honest ✅. A bad peer can’t sneak in junk.',
          async run(s, W) {
            links(s); resetBars(s, W);
            const u = s.undo.length; s.color(W.peers[4], C.red); const red = s.undo.splice(u);
            s.undoLater(() => red.reverse().forEach(f => f()));
            s.label('😈 sends broken pieces', [PEERS[4][0], 2.8, PEERS[4][2]], { size: 0.32, color: C.red });
            await s.loop(async () => {
              W.cubes[0].forEach(c => (c.visible = false));
              PC.forEach((c, k) => { if (k !== 3) give(W, 0, k); give(W, 2, k); give(W, 4, k); });
              const p = s.packet({ color: C.red, label: '#4 ??', size: 0.26 });
              await s.hop(p, [pp(4), pp(0)], { speed: 3, arc: 0.8 });
              K.relabel(p, '🔏 0000 ≠ e9d4 ❌', { color: C.red });
              s.log('❌ fingerprint doesn’t match → throw it away', '#ff9fb8');
              await s.sleep(0.8); await s.drop(p); s.remove(p);
              if (!s.alive) return;
              const g = s.packet({ color: PC[3], label: '#4', size: 0.26 });
              await s.hop(g, [pp(2), pp(0)], { speed: 3, arc: 0.8 });
              K.relabel(g, '🔏 e9d4 = e9d4 ✅', { color: C.mint });
              await s.sleep(0.8); s.remove(g); if (!s.alive) return;
              give(W, 0, 3); s.log('✅ good piece from peer C — kept!', '#2fd6a0');
              await s.sleep(2);
            }, 0.4);
          }
        },
        {
          chip: '🚀 Scale', title: 'More people = faster, not slower 🚀', dur: 20,
          text: 'With one server, every new downloader makes things <b>slower</b>. In a swarm, every new downloader is also an <b>uploader</b>, so the total sharing power <b>grows with the crowd</b> 🚀. That’s the magic of P2P.',
          async run(s, W) {
            links(s);
            const rows = [10, 100, 1000].map(n => { const r = race(n, 4); return `${String(n).padStart(4)} people: 🏢 ${fmt(r.server).padEnd(7)} 🐝 ${fmt(r.swarm)}`; });
            const b = s.add(K.board(['4 GB file, server uploads 1 Gbps', ...rows], { title: '🏁 server vs swarm', color: C.lime, w: 3.8 }));
            b.position.set(-5.8, 3.9, -1.6);
            await s.loop(async () => { resetBars(s, W); await swarm(s, W, { speed: 7, workers: 6 }); await s.sleep(1.5); }, 0.2);
          }
        },
        {
          chip: '🤝 Fair', title: 'Give and take 🤝', dur: 20,
          text: 'Peers are happiest sharing with peers who <b>share back</b> (tit-for-tat 🤝). Peer F never uploads 🙅, so others mostly ignore it — it only gets an occasional <b>free sample</b> 🎁 to get started. Sharing makes everyone faster!',
          async run(s, W) {
            links(s);
            s.label('🙅 never shares', [PEERS[5][0], 2.8, PEERS[5][2]], { size: 0.32, color: C.red });
            await s.loop(async () => {
              resetBars(s, W);
              await swarm(s, W, {
                noUpload: a => a === 5, skip: b => b === 5 && Math.random() < 0.85, speed: 6,
                onTrade: (a, bb) => { if (bb === 5) s.log('🎁 optimistic unchoke: F gets a free piece', '#ffd84f'); }
              });
              if (!s.alive) return;
              s.log('🐢 F finished last — sharing pays off!', '#2fd6a0');
              await s.sleep(2.5);
            }, 0.2);
          }
        }
      ]
    },

    quiz: [
      { q: 'In peer-to-peer sharing, each computer is…', o: ['Only a downloader', 'Both a downloader and an uploader', 'A tracker', 'A router'], a: 1, why: 'That’s why swarms get faster as they grow.' },
      { q: 'What does the tracker do?', o: ['Stores the whole file', 'Tells you which peers are in the swarm', 'Encrypts pieces', 'Deletes old files'], a: 1, why: 'It’s a map, not a warehouse.' },
      { q: 'How do peers know a piece isn’t broken or fake?', o: ['They trust everyone', 'They check its fingerprint (hash)', 'They ask the router', 'They count the bytes'], a: 1, why: 'A wrong fingerprint means the piece is thrown away.' },
      { q: 'Why grab the rarest pieces first?', o: ['They’re bigger', 'So no piece disappears if a peer leaves', 'They’re prettier', 'It’s random'], a: 1, why: 'Rarest-first keeps every piece available in the swarm.' },
      { q: 'What can other peers in a swarm see about you?', o: ['Your password', 'Your IP address', 'Your photos', 'Nothing'], a: 1, why: 'They need your address to connect to you.' }
    ]
  });
})();
