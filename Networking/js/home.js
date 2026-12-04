/* =========================================================
   Home page: hero, Internet Town 3D diorama, chapter trail
   ========================================================= */
(function () {
  'use strict';
  const NET = window.NET, K = NET.K, C = (K && K.C) || {};
  const T = window.THREE;
  const short = t => (t.length > 96 ? t.slice(0, 94).replace(/[ ,;:–-]+\S*$/, '') + '…' : t);

  NET.home = {
    body(H, chapters, LEVELS, prog) {
      const done = c => { const p = prog[c.id] || {}; return p.quiz != null && p.quiz >= Math.ceil((c.quiz || []).length / 2) ? '✅' : p.visited ? '👀' : ''; };
      const nDone = chapters.filter(c => done(c) === '✅').length;
      const nSeen = chapters.filter(c => done(c)).length;
      const next = chapters.find(c => !done(c)) || chapters[0];
      return `
      <section class="hero">
        <div>
          <h1><span class="w1">Network</span> <span class="w2">Sketchbook</span> ✏️</h1>
          <p>The friendliest guide to <b>computer networking</b> on the Internet. ${chapters.length} chapters, a <b>3D model in every one</b>, sketches, games and quizzes — from “what is a cable?” to BGP, QUIC, cloud systems and the Internet on Mars.</p>
          <p style="font-size:18px">No experience needed. If you can send a message to a friend, you can learn this. 🙌</p>
          <div class="row">
            <a class="btn" href="#/ch/${nSeen ? next.id : chapters[0].id}">${nSeen ? `▶ Continue: ${next.emoji} ${next.short || next.title}` : '🚀 Start chapter 1'}</a>
            <button class="btn ghost" type="button" data-scroll="#model">🎬 See Internet Town in 3D</button>
            <button class="btn ghost" type="button" data-scroll="#trail">🗺️ All chapters</button>
          </div>
          ${nSeen ? `<div class="home-prog"><span>📒 ${nSeen} / ${chapters.length} explored · ${nDone} quizzes passed</span><div class="meter"><i style="width:${(nSeen / chapters.length) * 100}%;background:var(--mint)"></i></div></div>` : ''}
        </div>
        <div class="hero-art" aria-hidden="true">
          <div class="pip-big">${NET.pip('happy')}</div>
          <span class="floaty" style="left:6%;top:8%">📡</span>
          <span class="floaty" style="right:8%;top:4%;animation-delay:.6s">🌍</span>
          <span class="floaty" style="left:2%;bottom:14%;animation-delay:1.1s">💻</span>
          <span class="floaty" style="right:4%;bottom:10%;animation-delay:.3s">🛰️</span>
          <p style="text-align:center;font-size:18px;margin-top:4px">Hi! I’m <b>Pip</b> the packet 📦 — I’ll be your guide.</p>
        </div>
      </section>

      ${H.scene('Welcome to Internet Town', 'This little town has everything the Internet is made of. Spin it around — every box zooming by is a packet like Pip!')}

      ${H.section('🥫', 'So… what IS a network?', '', H.story('Things that can talk to each other', 'tin', '0 0 520 260', `
        <p>Remember the <b>tin-can telephone</b>? Two cans and a string — and suddenly two friends can talk. 🥫〰️🥫</p>
        <p>A <b>computer network</b> is the same idea: devices (computers, phones, consoles, lights…) joined by <b>links</b> (cables or radio waves), following <b>rules</b> (called <i>protocols</i>) so they understand each other.</p>
        <p>The <b>Internet</b> is simply billions of these networks joined together into one giant web. 🕸️</p>`))}

      ${H.section('✨', 'What can networks do?', 'Pretty much everything you love doing on a screen.', H.cards([
        ['💬', 'Chat & email', 'Messages cross the planet in less than a blink.', 'pink'],
        ['🎥', 'Video calls', 'See Grandma live from another continent.', 'orange'],
        ['🎮', 'Multiplayer games', 'Play with friends anywhere, in real time.', 'lime'],
        ['📺', 'Streaming', 'Movies and music arrive piece by piece, on demand.', 'purple'],
        ['🏦', 'Banking & shopping', 'Safe, encrypted money moves.', 'mint'],
        ['🏥', 'Health', 'Doctors share scans and visit patients online.', 'red'],
        ['🗺️', 'Maps & rides', 'Live traffic, delivery tracking, taxis.', 'sky'],
        ['💡', 'Smart homes', 'Lights, doorbells and sensors talking to your phone.', 'yellow'],
        ['🔬', 'Science', 'Telescopes and labs sharing huge datasets worldwide.', 'teal'],
        ['📚', 'Learning', 'Like this sketchbook! 📒', 'blue']
      ]))}

      ${H.section('🧭', 'How to use this sketchbook', '', `<div class="home-legend">
        <div><b>🧒 Explain like I’m 5</b>Every chapter starts with the simplest possible picture.</div>
        <div><b>🎬 3D model</b>Press ▶ Play tour or Next. Drag to spin, ＋/－ to zoom, ⛶ for big screen. On phones tap ✋ first.</div>
        <div><b>✏️ Sketches</b>Hand-drawn diagrams with moving parts.</div>
        <div><b>🧪 Try it</b>Calculators, mini-games and a pretend terminal.</div>
        <div><b>🤓 Nerd corner</b>Optional deeper details for the curious.</div>
        <div><b>❓ Quiz</b>Pass it to earn a ✅ on the map.</div>
        <div><b>🌙 Night mode</b>The moon button at the top right.</div>
      </div>`)}

      <section class="block trail" id="trail">
        ${H.h2('🗺️', 'The learning trail', `Go in order, or jump to whatever you’re curious about. ${LEVELS.length} levels, ${chapters.length} chapters.`)}
        ${LEVELS.map(L => `
          <div class="trail-level" style="--c:var(--${L.c})"><span class="chip">${L.emoji} ${L.key}</span><h3>${L.blurb}</h3></div>
          <div class="trail-grid">
            ${chapters.filter(c => c.level === L.key).map(c => `
              <a class="trail-card" style="--c:var(--${c.color})" href="#/ch/${c.id}">
                <span class="tc-num">#${c.num}</span>
                <span class="tc-emoji">${c.emoji}</span>
                <span><b>${c.title}</b><small>${short(c.blurb)}</small></span>
                ${done(c) ? `<span class="tc-done" title="${done(c) === '✅' ? 'quiz passed' : 'visited'}">${done(c)}</span>` : ''}
              </a>`).join('')}
          </div>`).join('')}
      </section>

      ${H.fact('The word “Internet” is short for <b>inter-network</b>: a network <i>between</i> networks. Nobody owns all of it — tens of thousands of companies, universities and governments each run a piece. 🧩')}
      `;
    },

    sketches: {
      tin(d) {
        d.emoji(70, 150, '🧒', 64); d.emoji(450, 150, '👧', 64);
        d.rect(108, 140, 30, 36, { fill: 'red', style: 'solid' }); d.rect(382, 140, 30, 36, { fill: 'blue', style: 'solid' });
        d.path('M138 158 Q260 205 382 158', { sw: 2.4 });
        d.mover('💬', 'M140 150 Q260 196 380 150', 2.6, { size: 24 });
        d.mover('😄', 'M380 140 Q260 186 140 140', 2.6, { size: 22, delay: 1.3 });
        d.text(260, 230, 'device · link · rules = a network!', { size: 19, bold: true, color: 'purple' });
        d.text(100, 64, 'device', { size: 16, color: 'pink' }); d.arrow(100, 76, 112, 120, { color: 'pink' });
        d.text(260, 120, 'link', { size: 16, color: 'orange' }); d.arrow(260, 132, 260, 170, { color: 'orange' });
        d.text(420, 64, 'rules: “take turns!”', { size: 16, color: 'teal' });
      }
    },

    scene: {
      ground: [20, 12], cam: [0, 9, 13.5], look: [0, 0.6, 0], autoRotate: 0.07,
      build(st) {
        const W = {};
        st.add(K.at(K.zone(6.6, 5.2, C.mint, { label: '🏡 Home network (LAN)', lz: -2.3 }), -6, 0, 1.6));
        st.add(K.house({ at: [-7.6, 0, 0.0], w: 1.8, d: 1.4, color: C.cream, roof: C.red }));
        W.laptop = st.add(K.laptop({ at: [-7.6, 0, 2.6], screen: '💬', ry: 0.4 }));
        W.phone = st.add(K.phone({ at: [-6.4, 0, 3.4], screen: '🐱' }));
        W.tv = st.add(K.tv({ at: [-4.8, 0, 3.2], screen: '🎮', ry: -0.3 }));
        W.kid = st.add(K.buddy({ at: [-8.6, 0, 3.0], color: C.yellow, hat: 'cap' }));
        W.router = st.add(K.router({ at: [-5.0, 0, 1.0], label: '📶 router' }));
        const wf = K.waves({ color: C.sky, max: 2.6 }); wf.position.set(-5.0, 0.3, 1.0); st.add(wf);
        // ISP and city
        W.isp = st.add(K.building({ at: [-1.2, 0, -2.6], h: 2.6, color: C.sky, label: '🏢 ISP' }));
        st.add(K.building({ at: [0.4, 0, -3.8], h: 3.4, color: C.purple }));
        W.tower = st.add(K.tower({ at: [1.6, 0, 2.6], h: 3.0, label: '📱 cell tower' }));
        W.car = st.add(K.car({ at: [3.6, 0, 4.4], color: C.orange }));
        st.add(K.tree({ at: [-2.6, 0, 3.6] })); st.add(K.tree({ at: [-3.4, 0, 4.4], s: 0.8 })); st.add(K.tree({ at: [5.8, 0, 4.4], s: 1.1 }));
        // data centre
        st.add(K.at(K.zone(4.8, 4.4, C.purple, { label: '🏭 Data centre', lz: -1.9 }), 6.6, 0, -1.6));
        W.srvs = [[5.4, -2.4], [6.6, -2.4], [7.8, -2.4], [5.4, -0.8], [6.6, -0.8]].map(([x, z], i) => st.add(K.server({ at: [x, 0, z], h: 1.6, stripe: [C.pink, C.yellow, C.mint, C.sky, C.orange][i] })));
        W.db = st.add(K.db({ at: [7.9, 0, -0.7], color: C.purple }));
        W.cloud = st.add(K.cloud({ at: [2.2, 3.7, -1.6], s: 0.9, label: '☁️ the Internet' }));
        W.sat = st.add(K.satellite({ at: [-3.4, 4.8, -3.2], scale: 0.9 }));
        // links
        W.c1 = st.add(K.cable([-4.6, 0.25, 0.9], [-1.6, 0.4, -2.2], { arc: 0.4, color: C.dark }));
        W.c2 = st.add(K.cable([-0.8, 1.6, -2.4], [1.4, 3.2, -1.6], { arc: 0.3, color: C.dark }));
        W.c3 = st.add(K.cable([3.0, 3.2, -1.6], [5.0, 1.3, -2.4], { arc: 0.3, color: C.dark }));
        W.c4 = st.add(K.cable([1.8, 2.6, 2.4], [1.8, 3.2, -1.2], { arc: 0.3, color: C.grey, r: 0.03 }));
        return W;
      },
      steps: [{
        title: 'Welcome to Internet Town! 🏙️',
        text: 'Every little box zooming around is a <b>packet</b> — a piece of a chat 💬, a game move 🎮 or a cat video 🐱. Packets hop from your <b>home router</b> to the <b>ISP</b>, across <b>the Internet</b>, to a <b>data centre</b> and back. By the end of this sketchbook, you’ll know exactly how each one finds its way.',
        async run(s, W) {
          const ROUTE = [[-5.0, 0.6, 1.0], [-1.2, 1.0, -2.2], [2.2, 3.4, -1.6], [6.0, 1.4, -1.6]];
          const devs = [[W.laptop, '💬'], [W.phone, '🐱'], [W.tv, '🎮'], [W.laptop, '🔎'], [W.phone, '🎵']];
          s.loop(async () => {
            const [d, e] = devs[Math.floor(Math.random() * devs.length)];
            const from = [d.position.x, 0.8, d.position.z];
            (async () => {
              const p = s.packet({ color: [C.yellow, C.pink, C.mint, C.sky][Math.floor(Math.random() * 4)], label: e, size: 0.28 }, from);
              await s.hop(p, [from, ...ROUTE], { speed: 5 });
              s.pulse(W.srvs[Math.floor(Math.random() * 5)], 0.02);
              await s.hop(p, [...ROUTE].reverse().concat([from]), { speed: 5.5 });
              s.remove(p);
            })();
            await s.sleep(0.9);
          }, 0.1);
          // the phone sometimes uses the cell tower instead
          s.loop(async () => {
            const p = s.packet({ color: C.orange, label: '📱', size: 0.24 }, [1.6, 3.0, 2.6]);
            await s.hop(p, [[1.6, 3.0, 2.6], [1.8, 3.2, -1.2], [2.2, 3.4, -1.6]], { speed: 3 });
            s.remove(p);
            await s.sleep(2.5);
          }, 0.1);
          s.spin(W.sat, 0.3);
        }
      }]
    }
  };
})();
