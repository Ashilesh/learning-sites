(function () {
  'use strict';
  const NET = window.NET, K = NET.K, C = K.C || {};
  const T = window.THREE;

  const ORIGIN = [-7.4, 0, -2.8], EDGE = [-2.2, 0, -2.8], ROUTER = [2.4, 0, -1.2], TV = [6.4, 0, -2.4];
  const BUF0 = [4.9, 0.42, -0.9];
  const slot = i => [BUF0[0] + i * 0.42, BUF0[1], BUF0[2]];
  const up = (p, y = 1.0) => [p[0], y, p[2]];
  const PATH = [[EDGE[0], 1.2, EDGE[2]], [ROUTER[0], 0.9, ROUTER[2]]];
  const plen = pts => pts.reduce((a, p, i) => (i ? a + new T.Vector3(...p).distanceTo(new T.Vector3(...pts[i - 1])) : 0), 0);
  const Q = {
    k4: { c: C.purple, sz: 0.36, mb: 80, name: '4K' },
    hd: { c: C.blue, sz: 0.28, mb: 20, name: 'HD' },
    sd: { c: C.yellow, sz: 0.2, mb: 4, name: '480p' }
  };
  const L1 = [-3.6, 0, 3.4], L2 = [3.6, 0, 3.4];

  function only(s, W, list) {
    ['ladder', 'live', 'call'].forEach(k => s.show(W[k], list.includes(k)));
  }

  // a tiny video player: downloader fills the buffer, playback empties it
  function player(s, W, o) {
    const buf = [];
    let stalled = false;
    s.undoLater(() => K.setScreen(W.tv, '🎬'));
    K.setScreen(W.tv, '⏳');
    (async () => {
      await s.sleep(o.startDelay ?? 2.2);
      s.loop(async () => {
        if (buf.length) {
          const p = buf.shift();
          if (stalled) { stalled = false; s.log('▶️ playing again', '#2fd6a0'); }
          K.setScreen(W.tv, '▶️ ' + p.userData.q);
          s.move(p, [TV[0], 1.0, TV[2] + 0.2], 0.4).then(() => s.remove(p));
          buf.forEach((b, i) => s.move(b, slot(i), 0.3));
        } else {
          K.setScreen(W.tv, '⏳');
          if (!stalled) { stalled = true; if (o.onStall) o.onStall(); }
        }
        if (o.onTick) o.onTick(buf.length);
      }, o.play ?? 1.6);
    })();
    s.loop(async () => {
      if (buf.length >= 8) { await s.sleep(0.3); return; }
      const q = Q[o.pick(buf.length)];
      const p = s.packet({ color: q.c, size: q.sz });
      p.userData.q = q.name;
      const pts = [...PATH, slot(Math.min(7, buf.length))];
      const t = Math.max(0.45, (q.mb / o.bw()) * 0.4);
      await s.hop(p, pts, { speed: plen(pts) / t });
      if (!s.alive) return;
      buf.push(p); s.move(p, slot(buf.length - 1), 0.25);
      if (o.onChunk) o.onChunk(q);
    }, 0.05);
    return buf;
  }

  NET.chapter({
    id: 'streaming', title: 'Streaming & Video Calls', short: 'Streaming & Calls', emoji: '📺', color: 'red', level: 'Everyday', mins: 13,
    blurb: 'How films arrive in tiny chunks, why the picture gets blurry instead of freezing, why live streams run a few seconds late — and why video calls can’t wait at all.',
    eli5: 'Streaming a film is like eating from a <b>conveyor-belt sushi bar</b> 🍣. You don’t wait for the whole meal — little plates keep arriving and you eat them one by one. If the kitchen gets slow, it sends <b>smaller plates</b> so you never run out. A video call is more like a <b>tennis rally</b> 🎾 — it has to be fast, or the game stops.',

    body: H => `
      ${H.scene('From the film studio to your sofa', 'Watch the chunks, the buffer bucket, the quality switching, a live stream and a video call.')}

      ${H.section('🧩', 'Why not download the whole film first?', '', H.story('Chop it into chunks', 'chunks', '0 0 560 260', `
        <p>A 2-hour 4K film is about <b>15 GB</b>. Waiting for all of it would take ages. So the film is cut into <b>chunks</b> of a few seconds each 🧩.</p>
        <p>Each chunk is made in several <b>qualities</b>: big and sharp 🟣, medium 🔵, small and blurry 🟡. A <b>playlist</b> (manifest) 📜 lists them all.</p>
        <p>Your app downloads a few chunks <b>ahead</b> into a <b>buffer</b> 🪣 and picks the quality your connection can handle <b>right now</b>. That’s <b>adaptive bitrate streaming</b>.</p>`))}

      ${H.flow([['🎬', 'film', 'one big file'], ['🔪', 'chop', '2–6 s chunks'], ['🎚️', 'encode', '4K · HD · SD'], ['🌍', 'CDN', 'copies near you'], ['🪣', 'buffer', 'a few chunks ahead'], ['📉📈', 'adapt', 'pick quality'], ['📺', 'play', 'smooth!']], 'red')}

      ${H.section('📊', 'How much data does it use?', '', H.table(['What', 'Speed it needs', 'Data per hour'], [
        ['🎵 Music', '0.16–0.32 Mbps', '≈ 0.1 GB'],
        ['📱 Low-quality video (480p)', '1–3 Mbps', '≈ 0.7 GB'],
        ['📺 HD video (1080p)', '≈ 5 Mbps', '≈ 2.3 GB'],
        ['🎞️ 4K video', '15–25 Mbps', '≈ 7 GB'],
        ['🎥 Video call (HD)', '1.5–4 Mbps each way', '≈ 1–2 GB'],
        ['🎮 Cloud gaming (1080p)', '15–20 Mbps', '≈ 8 GB']
      ], 'red') + H.widget('📱 Monthly data planner', `
        <label>Video per day: <b id="stH">2 hours</b></label><input type="range" id="stHours" min="0" max="8" step="0.5" value="2" aria-label="video hours">
        <label>Video quality: <select id="stQ" aria-label="quality"><option value="0.7">📱 480p</option><option value="2.3" selected>📺 HD</option><option value="7">🎞️ 4K</option></select></label>
        <label>Video calls per day: <b id="stC">0.5 hours</b></label><input type="range" id="stCalls" min="0" max="6" step="0.5" value="0.5" aria-label="call hours">
        <label>Music per day: <b id="stM">1 hour</b></label><input type="range" id="stMusic" min="0" max="10" step="0.5" value="1" aria-label="music hours">
        <div class="kv" id="stOut"></div>`, 'try it'))}

      ${H.vs('On-demand vs live vs calls', { t: '🎬 On-demand & live streams', d: 'A big buffer (10–30 s) makes playback smooth. Live streams usually run <b>2–30 seconds</b> behind real life. Uses TCP (HTTP) — lost bits are resent.', c: 'purple', pick: 'films, shows, sports, game streams' }, { t: '🎥 Video calls', d: 'Must stay under about <b>150 ms</b> mouth-to-ear, so there’s no time to resend. Uses UDP (WebRTC/RTP) and hides small losses.', c: 'red', pick: 'calls, meetings, live chats' })}

      ${H.tips('Smoother streaming', [
        'Use <b>5 GHz Wi-Fi</b> or a cable for the TV — 4K needs a steady 25 Mbps.',
        'Big downloads or uploads (game updates, cloud backups) in the house can steal the bandwidth.',
        'On mobile data, choose <b>“data saver”</b> or lower quality. Download episodes on Wi-Fi before a trip ✈️.',
        'In calls, <b>turn off video</b> when the connection is weak — audio needs only a tiny bit.',
        'Spinning wheel at the start is normal: the player is filling its buffer. 🪣'
      ])}

      ${H.nerd('streaming under the hood', `
        <ul>
          <li><b>HLS</b> (playlist <code>.m3u8</code>) and <b>MPEG-DASH</b> (<code>.mpd</code>) are the two big adaptive streaming formats. Both are just HTTP downloads — that’s why CDNs can cache them.</li>
          <li><b>Codecs</b> squeeze video: H.264 (everywhere), H.265/HEVC and <b>AV1</b> (about half the size for the same quality).</li>
          <li><b>Keyframes</b> (I-frames) are full pictures; the frames in between (P/B-frames) only store <b>what changed</b>. That’s why a glitch can smear until the next keyframe.</li>
          <li>Live streamers send to an <b>ingest</b> server with RTMP, SRT or WebRTC (WHIP). Low-latency HLS/DASH get delays down to 2–5 s.</li>
          <li>Group calls use an <b>SFU</b>: each person uploads once, and the server forwards streams to everyone. <b>Simulcast</b> sends a few qualities so each viewer gets what fits.</li>
          <li>Calls fight loss with <b>FEC</b> (extra repair data), <b>jitter buffers</b> and <b>packet-loss concealment</b> (guessing the missing sound).</li>
        </ul>`)}

      ${H.fact('Video is roughly <b>two-thirds</b> of all Internet traffic. Without compression, one hour of 4K would be about <b>2,700 GB</b> — compressed, it’s about <b>7 GB</b>. That’s nearly 400× smaller! 🗜️')}
    `,

    init(root) {
      const $ = id => root.querySelector('#' + id);
      const upd = () => {
        const h = +$('stHours').value, q = +$('stQ').value, c = +$('stCalls').value, m = +$('stMusic').value;
        $('stH').textContent = h + ' hours'; $('stC').textContent = c + ' hours'; $('stM').textContent = m + ' hours';
        const day = h * q + c * 1.4 + m * 0.1, mon = day * 30;
        $('stOut').innerHTML = `
          <div><small>per day</small><b>${day.toFixed(1)} GB</b></div>
          <div><small>per month</small><b>${mon.toFixed(0)} GB</b></div>
          <div><small>a 20 GB phone plan lasts</small><b>${mon <= 20 ? 'the whole month ✅' : Math.max(1, Math.floor(20 / day)) + ' days 😬'}</b></div>`;
      };
      ['stHours', 'stQ', 'stCalls', 'stMusic'].forEach(id => $(id).addEventListener('input', upd)); upd();
    },

    sketches: {
      chunks(d) {
        d.rect(20, 30, 520, 44, { fill: 'red', style: 'hachure', gap: 7 });
        d.text(280, 52, '🎬 the whole film', { size: 18, bold: true });
        for (let i = 1; i < 8; i++) d.line(20 + i * 65, 22, 20 + i * 65, 82, { stroke: 'ink', dash: [4, 4] });
        d.emoji(530, 18, '🔪', 24);
        const rows = [['purple', '🟣 4K', 30], ['blue', '🔵 HD', 24], ['yellow', '🟡 SD', 18]];
        rows.forEach(([c, t, sz], r) => {
          for (let i = 0; i < 6; i++) d.rect(110 + i * 62, 110 + r * 46, sz * 1.6, sz, { fill: c, style: 'solid', rough: 0.6 });
          d.text(60, 110 + r * 46 + sz / 2, t, { size: 16, bold: true });
        });
        d.note(470, 120, 76, 100, '📜\nplaylist', { size: 16 });
        d.mover('📦', 'M140 125 C260 220 420 240 520 240', 3, { size: 22 });
      }
    },

    scene: {
      ground: [20, 12], cam: [0, 8.5, 10], look: [0, 0.8, -1.4], dur: 16,
      build(st) {
        const W = {};
        W.origin = st.add(K.server({ at: ORIGIN, h: 1.9, stripe: C.red, label: '🎬 video origin' }));
        W.edge = st.add(K.server({ at: EDGE, h: 1.3, color: C.steel, stripe: C.orange, label: '🌍 CDN edge (nearby)' }));
        W.router = st.add(K.router({ at: ROUTER, label: '📡 your router' }));
        W.tv = st.add(K.tv({ at: TV, screen: '🎬', label: '📺 TV' }));
        st.add(K.cable(up(ORIGIN, 0.5), up(EDGE, 0.5), { arc: 0.6, color: C.orange, r: 0.07 }));
        W.pipe = st.add(K.cable(up(EDGE, 0.4), up(ROUTER, 0.3), { arc: 0.3, color: C.sky, r: 0.09 }));
        W.pipeBad = st.add(K.cable(up(EDGE, 0.4), up(ROUTER, 0.3), { arc: 0.3, color: C.red, r: 0.035 })); W.pipeBad.visible = false;
        st.add(K.cable(up(ROUTER, 0.2), up(TV, 0.2), { arc: 0.1, color: C.dark, r: 0.04 }));
        const frame = K.box(3.5, 0.5, 0.5, C.sky, { opacity: 0.22 }); frame.position.set(BUF0[0] + 1.47, BUF0[1], BUF0[2]); st.add(frame);
        st.add(K.at(K.label('🪣 buffer', { size: 0.34, color: C.sky }), BUF0[0] + 1.47, 0.95, BUF0[2] + 0.2));
        // quality ladder
        const lad = (W.ladder = new T.Group());
        Object.values(Q).forEach((q, r) => {
          for (let i = 0; i < 6; i++) lad.add(K.at(K.box(q.sz * 1.3, q.sz, q.sz, q.c), -9.2 + i * 0.58, 0.3 + q.sz / 2, -0.6 + r * 0.95));
          lad.add(K.at(K.label(`${q.name} chunks`, { size: 0.3, color: q.c }), -5.4, 0.7, -0.6 + r * 0.95));
        });
        st.add(lad); lad.visible = false;
        // live stream kit
        const live = (W.live = new T.Group());
        live.add(K.buddy({ at: [-8.4, 0, 3.8], color: C.pink, label: '🧑‍🎤 streamer', s: 0.8 }));
        const cam = K.group(K.box(0.4, 0.3, 0.3, C.dark), K.at(K.cyl(0.1, 0.12, 0.25, C.ink), 0, 0, 0.25));
        cam.children[1].rotation.x = Math.PI / 2; cam.position.set(-7.4, 1.0, 3.8); cam.rotation.y = Math.PI / 2 + 0.3; live.add(cam);
        live.add(K.at(K.cyl(0.03, 0.03, 0.85, C.grey, { seg: 6 }), -7.4, 0.42, 3.8));
        live.add(K.server({ at: [-5.0, 0, 3.8], h: 1.1, color: C.purple, label: '📥 ingest' }));
        live.add(K.phone({ at: [7.0, 0, 1.8], label: '👀 viewer', screen: '🔴' }));
        live.add(K.phone({ at: [8.4, 0, 0.6], color: C.mint, label: '👀 viewer', screen: '🔴' }));
        st.add(live); live.visible = false;
        // video call kit
        const call = (W.call = new T.Group());
        call.add(K.laptop({ at: L1, screen: '👧', label: '👧 Mia' }));
        call.add(K.laptop({ at: L2, color: C.orange, screen: '👴', label: '👴 Grandpa' }));
        st.add(call); call.visible = false;
        return W;
      },
      steps: [
        {
          chip: '🧩 Chunks', title: 'A film is cut into chunks 🧩', cam: [-4.5, 8.5, 10], look: [-5.5, 0.8, -0.8], dur: 14,
          text: 'The video service chops each film into <b>chunks</b> a few seconds long, and makes every chunk in <b>several qualities</b>: 4K 🟣 (big), HD 🔵 (medium) and 480p 🟡 (small). A <b>playlist</b> 📜 lists every chunk, so your TV knows what it can ask for.',
          async run(s, W) {
            only(s, W, ['ladder']);
            const film = s.add(K.at(K.box(3.6, 0.36, 0.3, C.red), -7.6, 2.7, -2.0));
            s.label('🎞️ the whole film', [-7.6, 3.3, -2.0], { size: 0.34, color: C.red });
            const rows = W.ladder.children;
            rows.forEach(c => (c.visible = false)); s.undoLater(() => rows.forEach(c => (c.visible = true)));
            await s.sleep(1.2);
            s.log('🔪 chop, chop… each chunk ≈ 4 seconds');
            await s.shrink(film, 0.6);
            for (const c of rows) { if (!s.alive) return; c.visible = true; s.pop(c, 0.25); await s.sleep(0.08); }
            s.log('🎚️ every chunk in 3 qualities');
            await s.loop(async () => {
              const p = s.packet({ color: C.white, ribbon: C.red, label: '📜 playlist', size: 0.26 });
              await s.hop(p, [up(ORIGIN, 2.2), up(EDGE, 1.4), up(ROUTER), up(TV, 1.1)], { speed: 5 });
              s.remove(p); s.log('📜 TV got the playlist: “chunk 1, 2, 3… in 4K / HD / 480p”');
            }, 1.5);
          }
        },
        {
          chip: '🪣 Buffer', title: 'The player fills a buffer 🪣', dur: 16,
          text: 'The TV downloads chunks from the nearby <b>CDN edge</b> a little <b>ahead of time</b> into its <b>buffer</b> 🪣, and plays from the front. As long as chunks arrive faster than they’re watched, the bucket never runs dry — <b>smooth playback</b>! ▶️',
          async run(s, W) {
            only(s, W, []);
            const b = s.add(K.board(['🪣 buffer: 0 s'], { title: '📺 player', color: C.red, w: 2.6 }));
            b.position.set(6.6, 3.6, -0.6);
            player(s, W, { pick: () => 'hd', bw: () => 25, onTick: n => b.userData.set([`🪣 buffer: ${n * 4} s ahead`, n >= 6 ? '😌 relaxed' : n >= 2 ? '🙂 fine' : '😬 low']) });
            s.log('⏳ filling the buffer first (that’s the little spinner at the start)');
          }
        },
        {
          chip: '📉📈 Adapt', title: 'Slow network? Smaller chunks! 📉📈', dur: 24,
          text: 'Watch the road between the CDN and your home. When it gets <b>jammed</b> 🔴 (someone starts a huge download), the player switches to <b>smaller 480p chunks</b> 🟡 so the bucket doesn’t empty. The picture gets a bit blurry — but it <b>never stops</b>. When the road clears, it climbs back to 4K 🟣.',
          async run(s, W) {
            only(s, W, []);
            s.show(W.pipe, true); s.show(W.pipeBad, false);
            let bw = 25;
            const pick = n => (n < 2 ? 'sd' : bw >= 20 ? 'k4' : bw >= 5 ? 'hd' : 'sd');
            const b = s.add(K.board(['…'], { title: '🎚️ adaptive bitrate', color: C.red, w: 3.0 }));
            b.position.set(1.4, 3.6, -2.4);
            let lastQ = '';
            player(s, W, {
              pick, bw: () => bw,
              onTick: n => b.userData.set([`📶 road: ${bw} Mbps ${bw < 5 ? '🔴' : '🟢'}`, `🎞️ quality: ${lastQ || '…'}`, `🪣 buffer: ${n * 4} s`]),
              onChunk: q => { if (q.name !== lastQ) { s.log(`🎚️ switched to ${q.name}`, q.name === '480p' ? '#ffd84f' : '#2fd6a0'); lastQ = q.name; } }
            });
            await s.loop(async () => {
              bw = 25; W.pipe.visible = true; W.pipeBad.visible = false;
              await s.sleep(8);
              if (!s.alive) return;
              bw = 3; W.pipe.visible = false; W.pipeBad.visible = true;
              s.log('🔴 someone started a giant game download — road jammed (3 Mbps)', '#ff9fb8');
              await s.sleep(8);
              if (!s.alive) return;
              bw = 12; W.pipe.visible = true; W.pipeBad.visible = false;
              s.log('🟢 download finished — road clearing up');
              await s.sleep(4);
            }, 0.01);
          }
        },
        {
          chip: '🌀 Spinner', title: 'Without adapting: the spinning wheel 🌀', dur: 16,
          text: 'Now a stubborn player that <b>always</b> asks for 4K 🟣. When the road jams, each giant chunk takes ages to arrive, the bucket <b>runs dry</b>, and you get the dreaded <b>spinning wheel</b> ⏳. That’s why every modern player adapts.',
          async run(s, W) {
            only(s, W, []);
            s.show(W.pipe, true); s.show(W.pipeBad, false);
            let bw = 25;
            player(s, W, { pick: () => 'k4', bw: () => bw, onStall: () => s.log('🌀 buffering… still waiting for a huge 4K chunk', '#ff9fb8') });
            await s.sleep(5);
            if (!s.alive) return;
            bw = 3; W.pipe.visible = false; W.pipeBad.visible = true;
            s.log('🔴 road jammed — but this player keeps asking for 4K…', '#ffd84f');
          }
        },
        {
          chip: '🔴 Live', title: 'Live streams: a few seconds behind ⏱️', cam: [-0.5, 9.5, 12], look: [-0.5, 0.8, 0.6], dur: 16,
          text: 'For a <b>live</b> stream, the streamer’s camera 📹 sends video to an <b>ingest</b> server. It’s chopped and encoded on the fly, spread over the CDN, and buffered by every viewer. All those steps add up: viewers see things <b>a few seconds after</b> they really happen.',
          async run(s, W) {
            only(s, W, ['live']);
            let t = 5;
            const clock = n => `20:00:${String(n % 60).padStart(2, '0')}`;
            const a = s.label('🔴 real life ' + clock(t), [-8.2, 2.6, 3.8], { size: 0.34, color: C.red });
            const v = s.label('📺 viewers see ' + clock(t - 5), [6.6, 3.2, -0.8], { size: 0.34, color: C.purple });
            s.loop(async () => { t++; a.userData.set('🔴 real life ' + clock(t)); v.userData.set('📺 viewers see ' + clock(t - 5)); }, 1);
            s.undoLater(() => K.setScreen(W.tv, '🎬')); K.setScreen(W.tv, '🔴 LIVE');
            await s.loop(async () => {
              const p = s.packet({ color: C.pink, label: '📹 raw video', size: 0.26 });
              await s.hop(p, [[-7.4, 1.0, 3.8], [-5.0, 1.5, 3.8]], { speed: 4 });
              K.relabel(p, '⚙️ chop + encode', { color: C.purple });
              await s.hop(p, [[-5.0, 1.5, 3.8], up(ORIGIN, 2.2)], { speed: 4 });
              K.relabel(p, '🧩 4K · HD · 480p', { color: C.blue });
              await s.hop(p, [up(ORIGIN, 2.2), up(EDGE, 1.4)], { speed: 5 });
              s.remove(p);
              [up(TV, 1.1), [7.0, 1.0, 1.8], [8.4, 1.0, 0.6]].forEach(dst => {
                (async () => { const c = s.packet({ color: C.blue, size: 0.2 }); await s.hop(c, [up(EDGE, 1.4), up(ROUTER), dst], { speed: 5 }); s.remove(c); })();
              });
            }, 0.8);
          }
        },
        {
          chip: '🎥 Calls', title: 'Video calls can’t wait ☎️', cam: [0, 7, 10.5], look: [0, 0.8, 2.6], dur: 18,
          text: 'In a call, a reply that comes <b>half a second late</b> feels awful. So calls use fast <b>UDP</b> (WebRTC) and never wait for lost packets. Packets arrive a bit <b>uneven</b> (jitter), so a tiny <b>jitter buffer</b> lines them up. A lost piece? The app <b>hides the gap</b> 🩹 and keeps going.',
          async run(s, W) {
            only(s, W, ['call']);
            const b = s.add(K.board(['⏱️ delay: 90 ms ✅', '〰️ jitter buffer: 40 ms', '🩹 hidden losses: 0'], { title: '🎥 call health', color: C.red, w: 3.0 }));
            b.position.set(0, 3.8, 2.2);
            let lost = 0;
            const mid = [0, 1.7, 3.6];
            const dir = (from, to, col, emo) => s.loop(async () => {
              (async () => {
                const p = s.packet({ color: col, label: emo, size: 0.2, labelSize: 0.26 });
                const t = 0.9 + Math.random() * 0.8;
                const pts = [up(from, 0.9), mid, up(to, 0.9)];
                if (Math.random() < 0.08) {
                  await s.hop(p, pts.slice(0, 2), { speed: plen(pts) / t });
                  lost++; s.log('🩹 a packet got lost — no time to resend, the app hides the gap', '#ffd84f');
                  b.userData.set(['⏱️ delay: 90 ms ✅', '〰️ jitter buffer: 40 ms', `🩹 hidden losses: ${lost}`]);
                  await s.drop(p); s.remove(p); return;
                }
                await s.hop(p, pts, { speed: plen(pts) / t }); s.remove(p);
              })();
            }, 0.35);
            dir(L1, L2, C.pink, '🗣️');
            await s.sleep(0.17);
            dir(L2, L1, C.orange, '👋');
          }
        },
        {
          chip: '🗜️ Squeeze', title: 'Squeeze! Send only what changed 🗜️', cam: [0, 8, 11], look: [0, 1.2, -1.2], dur: 15,
          text: 'Most of a video picture stays the same from one frame to the next — the wall, the sky. So the video sends one <b>full picture</b> 🖼️ (a keyframe, “I”) and then only the <b>changes</b> ✏️ (“P” frames) for a while. That trick makes video hundreds of times smaller.',
          async run(s, W) {
            only(s, W, []);
            const b = s.add(K.board(['🖼️ I-frame: a whole picture (big)', '✏️ P-frame: only the changes (tiny)', '1 hour of 4K: 2,700 GB → 7 GB 🎉'], { title: '🗜️ compression', color: C.purple, w: 3.6 }));
            b.position.set(-2.2, 3.9, -1.2);
            const seq = ['I', 'P', 'P', 'P', 'P', 'P', 'I', 'P', 'P', 'P'];
            const pts = [up(ORIGIN, 2.3), up(EDGE, 1.6), up(ROUTER, 1.2), up(TV, 1.2)];
            await s.loop(async () => {
              for (const f of seq) {
                if (!s.alive) return;
                const big = f === 'I';
                const g = K.group(K.box(big ? 0.75 : 0.32, big ? 0.5 : 0.22, 0.06, big ? C.purple : C.sky));
                const l = K.label(big ? 'I 🖼️' : 'P ✏️', { size: big ? 0.3 : 0.24, color: big ? C.purple : C.sky }); l.position.y = big ? 0.5 : 0.32; g.add(l);
                s.add(g);
                s.hop(g, pts, { speed: 4.5 }).then(() => s.remove(g));
                await s.sleep(big ? 0.75 : 0.4);
              }
              await s.sleep(1.2);
            }, 0.1);
          }
        }
      ]
    },

    quiz: [
      { q: 'Why is a film sent in small chunks?', o: ['To confuse hackers', 'So you can start watching right away and switch quality', 'Because TVs are small', 'Chunks are free'], a: 1, why: 'Play while downloading, and adapt quality chunk by chunk.' },
      { q: 'Your connection slows down. A good streaming app will…', o: ['Stop and wait', 'Switch to smaller, lower-quality chunks', 'Restart the film', 'Turn the sound off'], a: 1, why: 'Adaptive bitrate keeps the buffer from running dry.' },
      { q: 'What is the buffer?', o: ['A cable', 'A few chunks downloaded ahead of time', 'The TV remote', 'A virus'], a: 1, why: 'It’s the bucket that keeps playback smooth.' },
      { q: 'Why do video calls use UDP instead of waiting for lost packets?', o: ['UDP is prettier', 'A late answer is useless in a live conversation', 'TCP is broken', 'To save electricity'], a: 1, why: 'Speed matters more than perfection in real-time talk.' },
      { q: 'What does a “P-frame” contain?', o: ['A whole picture', 'Only what changed since the last frame', 'Sound only', 'The playlist'], a: 1, why: 'Sending changes instead of full pictures is the big compression trick.' }
    ]
  });
})();
