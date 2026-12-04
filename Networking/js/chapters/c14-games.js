(function () {
  'use strict';
  const NET = window.NET, K = NET.K, C = K.C || {};
  const T = window.THREE;

  const ARENA = [0, 2.4, -2.2], AR = 2.0;
  const VA = [-5.8, 2.55, 1.4], VB = [5.8, 2.55, 1.4], VR = 1.15;
  const DA = 0.4, DB = 1.4; // visual one-way delays (Ana near, Kai far)
  const posA = t => [Math.cos(t * 0.9) * 1.2, Math.sin(t * 1.8) * 0.7];
  const posB = t => [Math.sin(t * 0.75 + 1) * 1.15, Math.cos(t * 1.1) * 0.8];
  const place = (o, c, r, p, dx = 0, dz = 0) => o.position.set(c[0] + (p[0] + dx) * r / 1.5, c[1] + 0.07, c[2] + (p[1] + dz) * r / 1.5);

  // fire a snapshot down each cable (server → player)
  function snapshot(s, W, n, o = {}) {
    [[W.cA, DA, 'A'], [W.cB, DB, 'B']].forEach(([cab, d, who]) => {
      const p = s.packet({ color: C.yellow, size: 0.2, label: o.label ? '#' + n : null, labelSize: 0.26 });
      const lose = o.lose && o.lose(who, n);
      s.along(p, cab, d, { ease: K.E.lin, lift: 0.15 }).then(() => s.remove(p));
      if (lose) s.sleep(d * 0.5).then(() => { if (!s.alive) return; p.visible = false; const q = s.packet({ color: C.red, size: 0.2 }, p.position.toArray()); s.drop(q).then(() => s.remove(q)); o.onLose && o.onLose(who); });
    });
  }
  function input(s, W, who, lab) {
    const [cab, d] = who === 'A' ? [W.cA, DA] : [W.cB, DB];
    const p = s.packet({ color: who === 'A' ? C.pink : C.sky, size: 0.18, label: lab, labelSize: 0.26 });
    return s.along(p, cab, d, { reverse: true, ease: K.E.lin, lift: 0.15 }).then(() => s.remove(p));
  }

  NET.chapter({
    id: 'games', title: 'Networking for Games', short: 'Online Games', emoji: '🎮', color: 'lime', level: 'Wizard', mins: 16,
    blurb: 'How online games keep players across the world in sync: tick rate, ping, prediction, interpolation, lag compensation, UDP, cloud gaming and rollback.',
    eli5: 'In an online game, the <b>real</b> game lives on a <b>server</b> 🖥️. Your console only shows a <b>copy</b> that is a tiny bit old — like seeing a star that might have moved ✨. Clever tricks hide this delay so the game feels instant.',

    body: H => `
      ${H.scene('Inside a multiplayer match', 'The big green platform is the REAL game on the server. The small platforms show what each player sees. Watch Kai (far away) see everything late!')}

      ${H.section('🎯', 'The netcode toolbox', 'Every online game mixes these tricks.', H.cards([
        ['👑', 'Authoritative server', 'The server decides what really happened. Players only send <b>inputs</b> (“I pressed jump”), never “I won”. Stops cheaters.', 'lime'],
        ['⏱️', 'Tick rate', 'How many times per second the server updates the world: 20–30 for big battles, 64–128 for shooters.', 'yellow'],
        ['📸', 'Snapshots & deltas', 'The server sends the state of the world — just the <b>changes</b> to keep it small.', 'orange'],
        ['🔮', 'Client prediction', 'Your character moves the moment you press, before the server answers. If it disagrees, you get gently corrected.', 'purple'],
        ['🧈', 'Interpolation', 'Other players are drawn smoothly <b>between</b> two snapshots, about 100 ms in the past.', 'sky'],
        ['⏪', 'Lag compensation', 'When you shoot, the server <b>rewinds time</b> to check what YOU saw. That’s why you sometimes die behind a wall!', 'pink'],
        ['👀', 'Interest management', 'Only send players what’s near them — no need to know about someone on the other side of the map.', 'teal'],
        ['🌍', 'Regions & matchmaking', 'Match players with similar ping and put servers close to them.', 'blue']
      ]))}

      ${H.section('😵', 'What you see vs what the server sees', '', H.sketch('lag', '0 0 640 250', 'With 150 ms ping, you see the world 150 ms late — tricks hide most of it.'))}

      ${H.section('🗺️', 'Different games, different netcode', '', H.table(['Game type', 'Network style', 'Why'], [
        ['🔫 Shooters (FPS)', 'client-server, UDP, 64–128 tick, prediction + lag compensation', 'every millisecond matters'],
        ['🥋 Fighting games', 'peer-to-peer <b>rollback</b> netcode', 'only 2 players; must feel frame-perfect'],
        ['🏰 Strategy (RTS)', '<b>lockstep</b>: only inputs are sent, every PC simulates the same world', 'thousands of units — sending them all would be huge'],
        ['🧙 MMOs', 'many servers, zones/shards + interest management', 'thousands of players in one world'],
        ['🃏 Turn-based & mobile', 'HTTP or WebSocket', 'a few hundred ms doesn’t matter'],
        ['☁️ Cloud gaming', 'video streamed down, inputs up (UDP/WebRTC)', 'no console needed — but needs a great connection']
      ], 'lime'))}

      ${H.section('🧮', 'Will it lag?', 'Play with distance and connection type.', H.widget('🏓 Ping calculator', `
        <label>Distance to the game server: <b id="lcD">1500</b> km</label>
        <input type="range" id="lcDist" min="50" max="20000" step="50" value="1500" aria-label="distance">
        <div class="row" style="margin:8px 0">
          <label>Your connection <select id="lcNet" aria-label="connection">
            <option value="1">🔌 Fibre / Ethernet</option><option value="5">🏠 Cable / DSL</option><option value="12">📶 Wi-Fi (busy)</option>
            <option value="30">📱 4G/5G</option><option value="35">🛰️ LEO satellite</option><option value="550">📡 old GEO satellite</option></select></label>
          <label>Server tick rate <select id="lcTick" aria-label="tick rate"><option>20</option><option>30</option><option selected>64</option><option>128</option></select></label>
        </div>
        <div class="kv" id="lcOut"></div>
        <div class="kv" id="lcVerdict" style="margin-top:12px"></div>`, 'try it'))}

      ${H.tips('Best practices for players', [
        'Use a <b>cable</b> (Ethernet) instead of Wi-Fi for competitive games — less jitter and packet loss.',
        'Pick the <b>closest server region</b> — distance is the one thing no tech can beat.',
        'Pause big <b>downloads/streams</b> on the same network while playing.',
        'If you must use Wi-Fi: 5 GHz, near the router, and a less crowded channel.'
      ])}
      ${H.tips('Best practices for game makers', [
        '<b>Never trust the client</b>: the server validates every input (speed, aim, cooldowns).',
        'Use <b>UDP</b> with your own light reliability for important events; snapshots can be lost.',
        'Send <b>deltas</b>, quantize numbers and use interest management to save bandwidth.',
        'Design for <b>jitter and loss</b>: buffers, interpolation, prediction and smooth corrections.',
        'Put servers in many regions and matchmake by ping.'
      ], true)}

      ${H.nerd('more game netcode', `
        <ul>
          <li><b>Jitter</b> = ping that keeps changing. A small <b>jitter buffer</b> trades a bit of delay for smoothness.</li>
          <li><b>NAT punch-through</b>: peer-to-peer games use STUN-like tricks (like WebRTC) or relays to connect two players behind NAT.</li>
          <li><b>Rollback</b>: guess the opponent’s input (usually “same as last frame”), and if wrong, rewind a few frames and re-simulate — in a millisecond.</li>
          <li><b>Deterministic lockstep</b> needs bit-identical simulation on every machine; one floating-point difference = “desync”.</li>
          <li>Bandwidth: a shooter uses ~50–150 kbit/s; cloud gaming streams video at 15–45 Mbit/s.</li>
        </ul>`)}

      ${H.fact('Light in fibre travels about <b>200 km every millisecond</b>. So a server 10,000 km away can never give you less than ~100 ms ping — physics says no! 🚫⚡')}
    `,

    sketches: {
      lag(d) {
        d.rect(20, 30, 280, 180, { fill: 'sky', style: 'hachure', gap: 10 });
        d.text(160, 50, '📺 What Kai sees', { size: 19, bold: true });
        d.emoji(120, 130, '🧍', 48); d.text(120, 178, 'Ana here?', { size: 16 });
        d.rect(340, 30, 280, 180, { fill: 'lime', style: 'hachure', gap: 10 });
        d.text(480, 50, '🖥️ The real game', { size: 19, bold: true });
        d.emoji(560, 130, '🏃', 48); d.text(560, 178, 'Ana is HERE', { size: 16 });
        d.emoji(420, 130, '👻', 34); d.text(420, 178, '150 ms ago', { size: 14 });
        d.arrow(440, 130, 520, 130, { color: 'pink', flow: true });
        d.text(320, 232, '⏪ lag compensation lets the server check the shot against the 👻 position', { size: 15, color: 'purple' });
      }
    },

    init(root) {
      const $ = id => root.querySelector('#' + id);
      const upd = () => {
        const km = +$('lcDist').value, last = +$('lcNet').value, tick = +$('lcTick').value;
        $('lcD').textContent = km.toLocaleString();
        const prop = km / 200; // ms one way in fibre
        const route = prop * 0.5; // cables don't go in straight lines
        const oneWay = prop + route + last + 2;
        const rtt = oneWay * 2;
        const tickMs = 1000 / tick;
        const felt = rtt + tickMs + 16;
        $('lcOut').innerHTML = `
          <div><small>light-speed trip (one way)</small><b>${prop.toFixed(1)} ms</b></div>
          <div><small>ping (round trip)</small><b>${Math.round(rtt)} ms</b></div>
          <div><small>time between server ticks</small><b>${tickMs.toFixed(1)} ms</b></div>
          <div><small>“press → see result” (no prediction)</small><b>${Math.round(felt)} ms</b></div>`;
        const g = (n, lim, warn) => `<div style="background:${felt <= lim ? 'color-mix(in srgb,var(--mint) 30%,var(--paper))' : felt <= warn ? 'color-mix(in srgb,var(--yellow) 35%,var(--paper))' : 'color-mix(in srgb,var(--red) 25%,var(--paper))'}"><small>${n}</small><b>${felt <= lim ? '✅ great' : felt <= warn ? '⚠️ playable' : '❌ laggy'}</b></div>`;
        $('lcVerdict').innerHTML = g('🔫 shooter', 80, 140) + g('🥋 fighting', 90, 150) + g('🏎️ racing', 110, 180) + g('🧙 MMO / MOBA', 150, 250) + g('♟️ chess', 800, 2000) + g('☁️ cloud gaming', 70, 120);
      };
      ['lcDist', 'lcNet', 'lcTick'].forEach(id => $(id).addEventListener('input', upd));
      upd();
    },

    scene: {
      ground: [20, 12], cam: [0, 7.2, 10.6], look: [0, 1.5, 0], dur: 15,
      build(st) {
        const W = {};
        W.g = { pred: true, mode: 'smooth', tick: 0.5, ghost: false, freezeB: 0, frozenB: 0, offB: 0 };
        const main = (W.main = new T.Group()); st.add(main);
        main.add(W.srv = K.server({ at: [0, 0, -2.2], label: null, stripe: C.lime }));
        const arena = K.at(K.cyl(AR, AR, 0.12, C.lime), ...ARENA); main.add(arena);
        const ring = K.ring(AR - 0.15, C.white, { w: 0.05 }); ring.position.set(ARENA[0], ARENA[1] + 0.07, ARENA[2]); main.add(ring);
        const t1 = K.label('🌍 the REAL game (on the server)', { size: 0.4, color: C.lime }); t1.position.set(0, 4.1, -2.2); main.add(t1);
        W.srvTag = t1;
        // players
        main.add(W.pcA = K.pc({ at: [-5.8, 0, 1.4], label: '🧒 Ana · near · 20 ms', labelY: 1.55, screen: '🎮', color: C.pink, ry: 0.35 }));
        main.add(W.pcB = K.laptop({ at: [5.8, 0, 1.4], label: '👦 Kai · far · 150 ms', labelY: 1.35, screen: '🎮', color: C.blue, ry: -0.35 }));
        W.cA = K.cable([-0.6, 0.9, -1.9], [-5.2, 0.5, 1.2], { arc: 0.6, color: C.dark });
        W.cB = K.cable([0.6, 0.9, -1.9], [5.3, 0.4, 1.2], { points: [[3.4, 1.2, -4.6], [7.8, 1.0, -3.4]], color: C.dark });
        main.add(W.cA, W.cB);
        const far = K.label('🌊 6,000 km away', { size: 0.34, color: C.blue }); far.position.set(6.2, 1.6, -3.9); main.add(far);
        // view platforms
        const view = (c, name) => {
          const p = K.at(K.cyl(VR, VR, 0.08, C.cream), ...c); main.add(p);
          const l = K.label(name, { size: 0.32, color: C.purple }); l.position.set(c[0], c[1] + 1.05, c[2]); main.add(l);
          const pole = K.at(K.cyl(0.03, 0.03, 0.9, C.grey, { seg: 6, ink: false }), c[0], c[1] - 0.5, c[2] - 0.5); main.add(pole);
          return l;
        };
        W.vlA = view(VA, '👀 what Ana sees'); W.vlB = view(VB, '👀 what Kai sees');
        const bud = (col, sc) => { const b = K.buddy({ color: col, s: sc, bob: false }); main.add(b); return b; };
        W.sA = bud(C.pink, 0.5); W.sB = bud(C.sky, 0.5);
        W.aA = bud(C.pink, 0.3); W.aB = bud(C.sky, 0.3);
        W.bA = bud(C.pink, 0.3); W.bB = bud(C.sky, 0.3);
        W.ghost = new T.Mesh(new T.CapsuleGeometry(0.1, 0.13, 4, 10), K.mat(C.pink, { opacity: 0.35, fresh: true }));
        main.add(W.ghost); W.ghost.visible = false;

        // cloud gaming world
        const cg = (W.cg = new T.Group()); st.add(cg); cg.visible = false;
        cg.add(W.gpu = K.server({ at: [6, 0, -2.4], label: '🖥️ cloud GPU server', stripe: C.lime, h: 2.1 }));
        const chip = K.at(K.box(0.6, 0.12, 0.5, C.lime), 6, 2.25, -2.4); cg.add(chip);
        cg.add(W.tv = K.tv({ at: [-5.6, 0, 1.0], label: '📺 your TV (no console!)', screen: '🏎️' }));
        const pad = new T.Group();
        pad.add(K.box(0.6, 0.12, 0.32, C.dark));
        [[-0.16, 0.08, 0, C.pink], [0.16, 0.08, 0, C.mint]].forEach(([x, y, z, c]) => pad.add(K.at(K.sphere(0.06, c), x, y, z)));
        pad.position.set(-4.0, 0.2, 2.8); cg.add(pad);
        K.tag(pad, '🎮 controller', 0.6);
        cg.add(W.hr = K.router({ at: [-2.6, 0, 0.4], label: '📶 home router' }));
        W.cgDown = K.cable([5.5, 1.0, -2.2], [-4.9, 0.9, 1.0], { points: [[0.5, 1.4, -1.6], [-2.6, 0.6, 0.4]], color: C.dark });
        W.cgUp = K.cable([-4.0, 0.3, 2.6], [5.6, 0.6, -2.0], { points: [[-2.6, 0.5, 0.6], [1.0, 0.8, -0.6]], color: C.grey, r: 0.03 });
        cg.add(W.cgDown, W.cgUp);
        W.budget = K.board([
          '🎮 controller → console   5 ms', '🌐 network up            20 ms', '🧠 game + render (GPU)    8 ms', '🗜️ encode video          5 ms',
          '🌐 network down          20 ms', '📺 decode + display     15 ms', { t: '⏱️ total ≈ 73 ms', b: 1, c: C.lime }
        ], { title: '⏱️ latency budget', color: C.lime, w: 3.4 });
        W.budget.position.set(1.6, 3.5, -3.2); cg.add(W.budget);

        // peer-to-peer fighting game
        const p2 = (W.p2p = new T.Group()); st.add(p2); p2.visible = false;
        p2.add(W.tvA = K.tv({ at: [-5.4, 0, 0.6], label: '🧒 Ana’s console', screen: '🥋 🧍', ry: 0.3 }));
        p2.add(W.tvB = K.tv({ at: [5.4, 0, 0.6], label: '👦 Kai’s console', screen: '🧍 🥋', ry: -0.3 }));
        p2.add(W.mm = K.server({ at: [0, 0, -3.8], label: '🤝 matchmaking', stripe: C.yellow, h: 1.2 }));
        W.p2pC = K.cable([-4.6, 0.8, 0.6], [4.6, 0.8, 0.6], { arc: 0.9, color: C.purple, r: 0.06 });
        p2.add(W.p2pC);
        p2.add(K.line([[-5.2, 0.4, 0.2], [0, 0.6, -3.4], [5.2, 0.4, 0.2]], C.yellow, { dashed: true }));
        W.frames = K.board(['frame 118 · Ana: 🛡️  Kai: ?'], { title: '🎞️ Ana’s game, frame by frame', color: C.purple, w: 3.6 });
        W.frames.position.set(-1.8, 3.6, 0.6); p2.add(W.frames);
        return W;
      },
      // the game simulation runs every frame
      tick(t, dt, W) {
        const g = W.g; if (!g || !W.main.visible) return;
        const samp = tt => g.mode === 'snap' ? Math.floor(tt / g.tick) * g.tick : g.mode === 'interp' ? tt - g.tick : tt;
        place(W.sA, ARENA, AR, posA(t)); place(W.sB, ARENA, AR, posB(t));
        // Ana's view (near)
        const ta = samp(t - DA);
        place(W.aA, VA, VR, posA(g.pred ? t : t - DA * 2)); place(W.aB, VA, VR, posB(ta));
        // Kai's view (far)
        let tb = samp(t - DB);
        if (g.freezeB > t) tb = g.frozenB; else g.frozenB = tb;
        const own = g.pred ? t : t - DB * 2;
        g.offB *= Math.pow(0.08, dt);
        place(W.bB, VB, VR, posB(own), g.offB, g.offB * 0.6); place(W.bA, VB, VR, posA(tb));
        W.ghost.visible = g.ghost;
        if (g.ghost) { place(W.ghost, VB, VR, posA(t)); W.ghost.position.y += 0.2; }
      },
      steps: [
        {
          chip: '⏱️ Tick rate', title: 'The server ticks like a clock ⏱️', dur: 13,
          text: 'Players send only their <b>inputs</b> ⬆️ (move, jump, shoot). Many times a second — each <b>tick</b> — the server updates the real world and sends a <b>snapshot</b> 📸 back to everyone. Notice how far-away Kai’s snapshots arrive much later.',
          async run(s, W) {
            s.show(W.main, true); s.show(W.cg, false); s.show(W.p2p, false);
            let n = 1040;
            const keys = ['⬆️', '⬅️', '➡️', '🦘', '💥'];
            s.loop(async () => { if (Math.random() < 0.7) input(s, W, 'A', keys[Math.floor(Math.random() * 5)]); if (Math.random() < 0.7) input(s, W, 'B', keys[Math.floor(Math.random() * 5)]); await s.sleep(0.6); }, 0.1);
            await s.loop(async () => {
              n++;
              snapshot(s, W, n, { label: true });
              if (n % 4 === 0) s.log(`📸 tick #${n}: world updated, snapshot sent to everyone`);
              await s.sleep(0.5);
            }, 0.01);
          }
        },
        {
          chip: '🏓 Ping', title: 'Ping: distance = delay 🏓', dur: 14,
          text: '<b>Ping</b> is the round-trip time to the server. Ana is close (20 ms), Kai is across an ocean (150 ms). Kai sees Ana where she <b>was</b> a moment ago — the 👻 ghost shows where she really is right now.',
          async run(s, W, st) {
            s.show(W.main, true); s.show(W.cg, false); s.show(W.p2p, false);
            s.set(W.g, 'ghost', true);
            const gl = s.label('👻 = where Ana REALLY is', [VB[0], VB[1] + 1.55, VB[2]], { size: 0.3, color: C.pink });
            void gl;
            let n = 0;
            s.loop(async () => { snapshot(s, W, ++n); await s.sleep(0.5); }, 0.01);
            await s.loop(async () => {
              const pa = s.packet({ color: C.pink, label: '🏓', size: 0.24 }), pb = s.packet({ color: C.sky, label: '🏓', size: 0.24 });
              const A = (async () => { await s.along(pa, W.cA, DA, { reverse: true, ease: K.E.lin, lift: 0.3 }); await s.along(pa, W.cA, DA, { ease: K.E.lin, lift: 0.3 }); s.remove(pa); const l = s.label('🏓 20 ms', [-5.8, 1.9, 2.4], { size: 0.36, color: C.pink }); await s.sleep(1.6); s.remove(l); })();
              const B = (async () => { await s.along(pb, W.cB, DB, { reverse: true, ease: K.E.lin, lift: 0.3 }); await s.along(pb, W.cB, DB, { ease: K.E.lin, lift: 0.3 }); s.remove(pb); const l = s.label('🏓 150 ms', [5.8, 1.7, 2.6], { size: 0.36, color: C.blue }); await s.sleep(1.6); s.remove(l); })();
              await A; s.log('🧒 Ana: pong in 20 ms ⚡', '#ff9fb8');
              await B; s.log('👦 Kai: pong in 150 ms 🐢 (shown in slow motion)', '#8fb3ff');
              await s.sleep(0.4);
            }, 0.6);
          }
        },
        {
          chip: '🔮 Prediction', title: 'Client prediction: move NOW, check later 🔮', dur: 16,
          text: 'If Kai had to wait for the server, every key press would take 300 ms to show — awful! 😖 So his game <b>predicts</b>: it moves his character instantly and the server confirms later. If the server disagrees (he bumped into someone), his game smoothly <b>corrects</b> him ↩️.',
          async run(s, W) {
            s.show(W.main, true); s.show(W.cg, false); s.show(W.p2p, false);
            const g = W.g;
            let n = 0;
            s.loop(async () => { snapshot(s, W, ++n); await s.sleep(0.5); }, 0.01);
            await s.loop(async () => {
              g.pred = false; W.vlB.userData.set('😖 Kai: NO prediction');
              s.log('😖 without prediction: press ➡️ … wait for the server … then move', '#ff9fb8');
              for (let i = 0; i < 3 && s.alive; i++) { input(s, W, 'B', '➡️'); await s.sleep(1.3); }
              g.pred = true; W.vlB.userData.set('😃 Kai: WITH prediction');
              s.log('😃 with prediction: Kai moves instantly; the server confirms later', '#2fd6a0');
              for (let i = 0; i < 3 && s.alive; i++) { input(s, W, 'B', '➡️'); await s.sleep(1.3); }
              s.log('↩️ server: "you hit Ana, you can’t be there" → small correction', '#ffd84f');
              const c = s.packet({ color: C.orange, label: '↩️ fix', size: 0.24 });
              await s.along(c, W.cB, DB, { ease: K.E.lin, lift: 0.15 }); s.remove(c);
              g.offB = 0.5;
              await s.sleep(1.4);
            }, 0.4);
            s.undoLater(() => { g.pred = true; W.vlB.userData.set('👀 what Kai sees'); });
          }
        },
        {
          chip: '🧈 Interpolation', title: 'Smooth moves & time travel ⏪', dur: 17,
          text: 'Snapshots arrive only every few ticks, so other players would <b>jump</b> 📸. Games draw them <b>between</b> the last two snapshots (interpolation 🧈) — smooth, but slightly in the past. When Kai shoots, the server <b>rewinds</b> ⏪ to what Kai saw, so fair hits still count.',
          async run(s, W, st) {
            s.show(W.main, true); s.show(W.cg, false); s.show(W.p2p, false);
            const g = W.g;
            s.undoLater(() => { g.mode = 'smooth'; W.vlA.userData.set('👀 what Ana sees'); W.vlB.userData.set('👀 what Kai sees'); });
            let n = 0;
            s.loop(async () => { snapshot(s, W, ++n); await s.sleep(g.tick); }, 0.01);
            await s.loop(async () => {
              g.mode = 'snap'; W.vlA.userData.set('📸 raw snapshots: jumpy'); W.vlB.userData.set('📸 raw snapshots: jumpy');
              s.log('📸 only drawing snapshots → characters teleport', '#ff9fb8');
              await s.sleep(4);
              g.mode = 'interp'; W.vlA.userData.set('🧈 interpolated: smooth'); W.vlB.userData.set('🧈 interpolated: smooth');
              s.log('🧈 interpolate between snapshots → smooth (a tick in the past)', '#2fd6a0');
              await s.sleep(2.5);
              if (!s.alive) return;
              s.log('💥 Kai shoots at where HE sees Ana…');
              await input(s, W, 'B', '💥');
              const tt = st.time - DB * 2 - g.tick;
              const past = K.buddy({ color: C.pink, s: 0.5, bob: false });
              past.traverse(o => { if (o.material && o.material !== K.hullMat) { o.material = o.material.clone(); o.material.userData = {}; o.material.transparent = true; o.material.opacity = 0.4; } });
              s.add(past); place(past, ARENA, AR, posA(tt));
              const l = s.label('⏪ rewind: Ana was HERE → hit ✅', [past.position.x, 3.6, past.position.z], { size: 0.36, color: C.pink });
              s.log('⏪ server rewinds 150 ms, checks the shot → hit ✅', '#ffd84f');
              await s.sleep(2.5); s.remove(past); s.remove(l);
            }, 0.4);
          }
        },
        {
          chip: '🚀 Why UDP', title: 'Why games love UDP 🚀', dur: 18,
          text: 'Snapshots are like newspaper pages: if one goes missing, <b>tomorrow’s is newer anyway</b>. With <b>UDP</b>, a lost snapshot is simply skipped 😎. With TCP, everything would <b>freeze</b> 🥶 until the lost one is re-sent — stutter!',
          async run(s, W, st) {
            s.show(W.main, true); s.show(W.cg, false); s.show(W.p2p, false);
            const g = W.g;
            s.undoLater(() => { g.freezeB = 0; W.vlB.userData.set('👀 what Kai sees'); });
            let n = 0, tcp = false;
            const lose = (who, k) => who === 'B' && k % 5 === 0;
            const onLose = () => {
              if (tcp) { g.freezeB = st.time + 1.3; s.log('🥶 TCP: Kai’s game freezes until the lost one is re-sent', '#ff9fb8'); }
              else s.log('😎 UDP: lost one skipped — the next snapshot is newer anyway', '#2fd6a0');
            };
            s.loop(async () => { snapshot(s, W, ++n, { lose, onLose }); await s.sleep(0.5); }, 0.01);
            await s.loop(async () => {
              tcp = false; W.vlB.userData.set('😎 UDP: skip & carry on');
              await s.sleep(7);
              tcp = true; W.vlB.userData.set('🥶 if it were TCP…');
              await s.sleep(7);
            }, 0.01);
          }
        },
        {
          chip: '☁️ Cloud gaming', title: 'Cloud gaming: the console lives far away ☁️', cam: [0, 8, 12.5], look: [0, 1.2, -0.4], dur: 15,
          text: 'With cloud gaming, a powerful <b>GPU server</b> runs the game, turns each picture into <b>video</b> 🎞️ and streams it to your TV. Your controller presses ⬆️ travel up to it. It needs a fast, steady connection: everything must fit in a <b>latency budget</b> of ~100 ms.',
          async run(s, W) {
            s.show(W.main, false); s.show(W.cg, true); s.show(W.p2p, false);
            const fr = ['🏎️💨', '🏎️ 💨', '🌴🏎️', '🏎️🏁'];
            let i = 0;
            s.undoLater(() => K.setScreen(W.tv, '🏎️'));
            s.loop(async () => { await s.sleep(1.1); s.send({ color: C.pink, label: '🎮 ⬆️', size: 0.22 }, [W.cgUp], { speed: 5, lift: 0.1 }); }, 0.4);
            await s.loop(async () => {
              const k = i++;
              s.send({ color: C.lime, label: k % 3 === 0 ? '🎞️ frame ' + k : null, size: 0.24 }, [W.cgDown], { speed: 6, lift: 0.15 }).then(() => s.alive && K.setScreen(W.tv, fr[k % fr.length]));
              if (k % 6 === 0) s.log('🎞️ 60 video frames per second → 15–45 Mbit/s');
              await s.sleep(0.35);
            }, 0.01);
          }
        },
        {
          chip: '🥋 Rollback', title: 'Peer-to-peer & rollback 🥋', cam: [0, 7.5, 12], look: [0, 1.4, 0], dur: 17,
          text: 'Fighting games connect the two players <b>directly</b> (after a matchmaking server introduces them). Ana’s game doesn’t wait for Kai’s input: it <b>guesses</b> (“he’ll keep blocking”). If the real input says otherwise, it <b>rolls back</b> ⏪ a few frames and replays them instantly.',
          async run(s, W) {
            s.show(W.main, false); s.show(W.cg, false); s.show(W.p2p, true);
            s.undoLater(() => { K.setScreen(W.tvA, '🥋 🧍'); W.frames.userData.set(['frame 118 · Ana: 🛡️  Kai: ?']); });
            await s.loop(async () => {
              K.setScreen(W.tvA, '🥋 🛡️');
              W.frames.userData.set(['frame 118 · Kai: ? → guess 🛡️ block', 'frame 119 · guess 🛡️', 'frame 120 · guess 🛡️']);
              s.log('🔮 Ana’s game guesses: Kai keeps blocking 🛡️');
              await s.send({ color: C.sky, label: '👊 Kai: punch @118', size: 0.28 }, [[W.p2pC, true]], { speed: 3.5 });
              W.frames.userData.set([{ t: 'frame 118 · real: 👊 punch! (guess wrong)', c: C.red, b: 1 }, '⏪ roll back to 118…', 'replay 118 → 120 in 1 ms ⚡']);
              s.log('⏪ wrong guess → roll back 3 frames, replay with 👊', '#ffd84f');
              await s.sleep(1.2);
              K.setScreen(W.tvA, '🥋💥👊');
              W.frames.userData.set([{ t: 'frame 121 · back in sync ✅', c: C.mint, b: 1 }]);
              s.log('✅ back in sync — the player barely notices', '#2fd6a0');
              await s.sleep(2.4);
            }, 0.5);
          }
        }
      ]
    },

    quiz: [
      { q: 'In most online games, who decides what REALLY happened?', o: ['Each player', 'The authoritative server', 'The router', 'The fastest computer'], a: 1, why: 'The server is the referee; players only send inputs.' },
      { q: 'What does client-side prediction do?', o: ['Predicts the weather', 'Moves your character instantly, before the server confirms', 'Makes ping lower', 'Blocks cheaters'], a: 1, why: 'It hides the round-trip delay for your own actions.' },
      { q: 'Why do fast games usually use UDP?', o: ['It is encrypted', 'A lost snapshot can be skipped — no waiting for re-sends', 'It is older', 'It is required by consoles'], a: 1, why: 'Newer snapshots replace old ones, so retransmitting would only cause stutter.' },
      { q: 'A server 10,000 km away can NEVER give you a ping below about…', o: ['1 ms', '10 ms', '100 ms', '1 second'], a: 2, why: 'Light in fibre needs ~50 ms one way, so ~100 ms round trip.' },
      { q: 'Rollback netcode is popular for…', o: ['Fighting games', 'Email', 'Web pages', 'DNS'], a: 0, why: 'Two players, frame-perfect timing: guess, and rewind if wrong.' }
    ]
  });
})();
