(function () {
  'use strict';
  const NET = window.NET, K = NET.K, C = K.C || {};

  NET.chapter({
    id: 'tcpudp', title: 'TCP vs UDP: Careful vs Speedy', short: 'TCP vs UDP', emoji: '🤝', color: 'blue', level: 'Explorer', mins: 12,
    blurb: 'The two delivery styles of the Internet: TCP’s handshake, numbering, re-sending and traffic control — and UDP’s “just send it!”.',
    eli5: '<b>TCP</b> is a careful delivery person: rings the bell, waits for a signature, numbers every box and re-sends anything lost. <b>UDP</b> is a kid throwing flyers from a bike 🚲 — super fast, but if one lands in a puddle, nobody goes back for it.',

    body: H => `
      ${H.scene('Two delivery styles, side by side', 'Top lane = TCP 🤝 (careful). Bottom lane = UDP 🚀 (speedy). Step through handshakes, lost packets and races.')}

      ${H.section('📮', 'Registered mail vs flyers', '', H.sketch('mail', '0 0 600 250', 'TCP: every box is numbered and signed for. UDP: fire and forget — perfect when fresh beats perfect.'))}

      ${H.table(['', '🤝 TCP', '🚀 UDP'], [
        ['Says hello first?', '✅ 3-way handshake', '❌ just sends'],
        ['Guaranteed delivery?', '✅ re-sends lost pieces', '❌ lost is lost'],
        ['Arrives in order?', '✅ re-orders using numbers', '❌ any order'],
        ['Avoids traffic jams?', '✅ flow + congestion control', '❌ your app must be polite'],
        ['Header size', '20–60 bytes', '8 bytes'],
        ['Speed feel', '🐢 a bit slower to start', '⚡ instant'],
        ['Used for', 'web pages, email, file downloads, SSH, databases', 'video calls, live games, DNS, live streams, VoIP — and QUIC/HTTP/3']
      ], 'blue')}

      ${H.section('🧪', 'Lossy network simulator', 'Turn up the packet loss and send 20 packets with each protocol.', H.widget('📉 Bad Wi-Fi day', `
        <label>Packet loss: <b id="lsOut">10%</b><input type="range" id="lsLoss" min="0" max="40" value="10"></label>
        <div class="row" style="margin:8px 0"><button class="btn sm" id="lsGo" type="button" style="--c:var(--blue);color:#fff">📤 Send 20 packets</button></div>
        <div id="lsRes"></div>`, 'interactive'))}

      ${H.cards([
        ['🌐', 'Web pages', 'TCP (HTTP/1.1, HTTP/2) or QUIC (HTTP/3). Every byte of the page must be right.', 'blue'],
        ['📹', 'Video calls', 'UDP. A frozen frame from 1 second ago is useless — skip it and show the next one.', 'pink'],
        ['🎮', 'Fast games', 'UDP with a bit of custom reliability for important stuff (like "you scored!").', 'purple'],
        ['📖', 'DNS lookups', 'UDP — one tiny question, one tiny answer. Falls back to TCP for big answers.', 'mint'],
        ['📥', 'Downloads', 'TCP. A file with a missing piece is a broken file.', 'orange'],
        ['🚀', 'QUIC', 'Built on UDP but adds TCP-style reliability + encryption, faster to start. Powers HTTP/3.', 'teal']
      ])}

      ${H.tips('Best practices', [
        '<b>Reuse connections</b> (keep-alive, connection pools) — handshakes are expensive, especially far away.',
        'Always set <b>timeouts</b> (connect + read). A hung TCP connection can wait a very long time.',
        'Use <b>TCP_NODELAY</b> for chatty, interactive protocols to avoid tiny delays (Nagle’s algorithm).',
        'Choosing UDP? You now own <b>loss, ordering and congestion</b>. Consider QUIC instead of inventing your own.',
        'Make retries <b>idempotent</b> — re-sending "pay $10" must not charge twice!',
        'Measure <b>RTT, retransmits and loss</b> — they explain most "the network is slow" tickets.'
      ])}

      ${H.nerd('sequence numbers, windows & congestion control', `
        <ul>
          <li><b>Seq/Ack</b>: each byte has a number. An ACK says "I have everything up to N, send N next". Duplicate ACKs hint at a gap → <b>fast retransmit</b>.</li>
          <li><b>Sliding window</b>: the receiver advertises how much it can buffer (<i>flow control</i>) so a fast sender doesn’t drown a slow receiver.</li>
          <li><b>Congestion control</b>: the sender starts small (<i>slow start</i>), doubles every round trip, then backs off when loss/delay appears. Algorithms: Reno, <b>CUBIC</b> (Linux default), <b>BBR</b> (models bandwidth & RTT).</li>
          <li><b>Head-of-line blocking</b>: one lost TCP segment stalls everything behind it — the reason HTTP/3 moved to QUIC.</li>
          <li><b>Closing</b>: FIN / ACK / FIN / ACK; the side that closes first waits in <b>TIME_WAIT</b> (~1–4 min) to catch stray packets.</li>
          <li><b>SYN flood</b> attacks fill a server with half-open handshakes; <b>SYN cookies</b> defend against it.</li>
          <li><b>UDP header</b>: source port, dest port, length, checksum — that’s it (8 bytes).</li>
        </ul>`)}

      ${H.fact('A TCP connection is identified by a <b>4-tuple</b>: your IP, your port, their IP, their port. That is how one web server can keep <b>millions</b> of conversations apart on the same port 443.')}
    `,

    sketches: {
      mail(d) {
        d.text(150, 22, 'TCP 🤝', { size: 22, bold: true, color: 'blue' });
        d.emoji(50, 120, '🧑‍💼', 50); d.emoji(250, 120, '🏠', 54);
        [1, 2, 3].forEach((n, i) => { d.rect(85 + i * 44, 100, 36, 30, { fill: 'yellow', style: 'solid', rough: 0.7 }); d.text(103 + i * 44, 115, '#' + n, { size: 15, color: '#26243a' }); });
        d.arrow(240, 165, 70, 165, { color: 'mint', label: '✍️ signed: got #1–3', bend: 25, flow: true });
        d.text(450, 22, 'UDP 🚀', { size: 22, bold: true, color: 'pink' });
        d.emoji(345, 120, '🚴', 50);
        d.mover('📄', 'M370 110 Q450 60 540 110', 1.6, { size: 24 });
        d.mover('📄', 'M370 110 Q450 60 540 110', 1.6, { size: 24, delay: 0.5 });
        d.mover('📄', 'M370 110 Q430 120 470 205', 1.6, { size: 24, delay: 1 });
        d.ellipse(480, 215, 70, 18, { fill: 'sky', style: 'solid', rough: 1.4 });
        d.text(480, 240, 'oops, a puddle 💦 — never mind!', { size: 15 });
        d.emoji(555, 110, '🏠', 44);
      }
    },

    init(root) {
      const loss = root.querySelector('#lsLoss'), out = root.querySelector('#lsOut'), res = root.querySelector('#lsRes'), go = root.querySelector('#lsGo');
      const sq = (c, t) => `<span style="display:inline-grid;place-items:center;width:26px;height:26px;margin:2px;border:2px solid var(--line);border-radius:6px;background:${c};font-size:13px;color:#222">${t}</span>`;
      const run = () => {
        const p = +loss.value / 100;
        let tcpRounds = 0, tcpSends = 0, tcpRow = '', udpRow = '', udpOk = 0;
        for (let i = 1; i <= 20; i++) {
          let tries = 0; do { tries++; tcpSends++; } while (Math.random() < p && tries < 10);
          tcpRounds = Math.max(tcpRounds, tries);
          tcpRow += sq(tries > 1 ? 'var(--orange)' : 'var(--mint)', tries > 1 ? '↻' : i);
          const ok = Math.random() >= p; if (ok) udpOk++;
          udpRow += sq(ok ? 'var(--sky)' : 'var(--red)', ok ? i : '✕');
        }
        res.innerHTML = `<p><b>🤝 TCP:</b> 20/20 delivered ✅ — but needed <b>${tcpSends}</b> sends (${tcpSends - 20} re-sends ↻) and up to ${tcpRounds} tries for the unluckiest packet.</p><div>${tcpRow}</div>
          <p style="margin-top:12px"><b>🚀 UDP:</b> ${udpOk}/20 delivered in one quick go — ${20 - udpOk} lost forever ✕.</p><div>${udpRow}</div>
          <p class="muted" style="margin-top:8px">${p === 0 ? 'Perfect network — both look great!' : p < 0.1 ? 'A little loss: video call barely notices, TCP adds tiny delays.' : 'Lots of loss: downloads crawl (re-sending), calls get choppy. Time to move closer to the router! 📶'}</p>`;
      };
      loss.addEventListener('input', () => { out.textContent = loss.value + '%'; });
      go.addEventListener('click', run); run();
    },

    scene: {
      ground: [19, 10], cam: [0, 7.5, 12.5], look: [0, 0.8, 0], dur: 12,
      build(st) {
        const W = {};
        W.client = st.add(K.laptop({ at: [-6.6, 0, 0.2], label: '💻 Client', ry: 0.5, screen: '🙂' }));
        W.server = st.add(K.server({ at: [6.6, 0, 0.2], label: '🗄️ Server', stripe: C.blue }));
        W.tcp = st.add(K.cable([-5.8, 0.35, -0.9], [5.9, 0.35, -0.9], { arc: 0.8, color: C.blue, r: 0.07 }));
        W.udp = st.add(K.cable([-5.8, 0.35, 1.6], [5.9, 0.35, 1.6], { arc: 0.8, color: C.pink, r: 0.07 }));
        st.add(K.at(K.label('🤝 TCP lane', { size: 0.4, color: C.blue }), 0, 1.75, -0.9));
        st.add(K.at(K.label('🚀 UDP lane', { size: 0.4, color: C.pink }), 0, 1.75, 1.6));
        W.pileAt = n => [8.0, 0.25 + n * 0.32, -0.6];
        return W;
      },
      steps: [
        {
          chip: '1 · Handshake', title: 'TCP says hello first: the 3-way handshake 🤝', cam: [0, 6, 10], look: [0, 0.8, -0.9], dur: 11,
          text: 'Before sending data, TCP checks both sides are ready: <b>SYN</b> ("Can we talk?") → <b>SYN-ACK</b> ("Yes! Can you hear me?") → <b>ACK</b> ("Yes!"). Now the connection is open. It costs one round trip before any data moves.',
          async run(s, W) {
            await s.loop(async () => {
              s.log('→ SYN       seq=100            "can we talk?"');
              await s.send({ color: C.sky, label: 'SYN' }, [W.tcp], { speed: 6 });
              s.log('← SYN-ACK   seq=300 ack=101    "yes! you hear me?"');
              await s.send({ color: C.mint, label: 'SYN-ACK' }, [[W.tcp, true]], { speed: 6 });
              s.log('→ ACK       ack=301            "yes!"');
              await s.send({ color: C.sky, label: 'ACK' }, [W.tcp], { speed: 6 });
              const a = s.label('🤝 connected!', [-6.6, 2.4, 0.2], { color: C.mint, size: 0.44 });
              const b = s.label('🤝 connected!', [6.6, 2.9, 0.2], { color: C.mint, size: 0.44 });
              s.log('✅ connection established (1 round trip spent)', '#2fd6a0');
              await s.sleep(2); s.remove(a); s.remove(b);
            }, 0.6);
          }
        },
        {
          chip: '2 · Numbered', title: 'Every piece gets a number 🔢', cam: [1, 6.5, 10.5], look: [1, 1, -0.6], dur: 12,
          text: 'TCP chops data into <b>numbered segments</b>. The server replies with <b>ACKs</b> ("got it, send the next one"). Numbers let the receiver put pieces back in the right order — even if they arrive jumbled.',
          async run(s, W) {
            await s.loop(async () => {
              const pile = [];
              for (let i = 1; i <= 4 && s.alive; i++) {
                s.log(`→ segment #${i}`);
                s.send({ color: C.yellow, label: '#' + i }, [W.tcp], { speed: 5.5 }).then(() => {
                  if (!s.alive) return;
                  const b = s.add(K.packet({ color: C.yellow, label: '#' + i, size: 0.3 })); b.position.set(...W.pileAt(pile.length)); pile.push(b);
                  s.log(`← ACK ${i + 1}  (got #${i})`, '#2fd6a0');
                  s.send({ color: C.mint, label: 'ACK ' + (i + 1), size: 0.24 }, [[W.tcp, true]], { speed: 6 });
                });
                await s.sleep(0.8);
              }
              await s.sleep(4.5);
              pile.forEach(b => s.remove(b));
            }, 0.4);
          }
        },
        {
          chip: '3 · Lost packet', title: 'Oops! A packet got lost 💥', cam: [1, 6.5, 10.5], look: [1, 1, -0.6], dur: 15,
          text: 'Segment <b>#3</b> falls off the road. The server got #4 but keeps saying "<b>ACK 3</b> — I’m still missing #3!". The client’s timer rings ⏰, it <b>re-sends #3</b>, and the server puts everything back in order: 1, 2, 3, 4 ✅.',
          async run(s, W) {
            await s.loop(async () => {
              const pile = [];
              const stack = n => { const b = s.add(K.packet({ color: n === 3 ? C.orange : C.yellow, label: '#' + n, size: 0.3 })); pile.push([n, b]); pile.sort((a, c) => a[0] - c[0]); pile.forEach(([, o], i) => o.position.set(...W.pileAt(i))); };
              for (const i of [1, 2, 3, 4]) {
                if (!s.alive) return;
                if (i === 3) {
                  const p = s.packet({ color: C.yellow, label: '#3' });
                  (async () => { await s.tween(0.9, q => { W.tcp.userData.curve.getPointAt(q * 0.5, p.position); p.position.y += 0.25; }, K.E.lin); s.log('💥 #3 lost on the way!', '#ff9fb8'); await s.drop(p); s.remove(p); })();
                } else s.send({ color: C.yellow, label: '#' + i }, [W.tcp], { speed: 5.5 }).then(() => s.alive && stack(i));
                await s.sleep(0.7);
              }
              await s.sleep(1.6);
              s.log('← ACK 3   ACK 3   ACK 3   "still missing #3!"', '#ffd84f');
              await s.send({ color: C.red, label: 'ACK 3 ⁉️' }, [[W.tcp, true]], { speed: 6 });
              const tm = s.label('⏰ timeout → resend #3', [-6.6, 2.5, 0.2], { color: C.orange, size: 0.4 });
              await s.sleep(0.6);
              await s.send({ color: C.orange, label: '#3 again' }, [W.tcp], { speed: 5.5 });
              stack(3); s.remove(tm);
              s.log('✅ all 4 pieces, in order → hand to the app', '#2fd6a0');
              await s.send({ color: C.mint, label: 'ACK 5 ✅' }, [[W.tcp, true]], { speed: 6 });
              await s.sleep(2.5);
              pile.forEach(([, b]) => s.remove(b));
            }, 0.4);
          }
        },
        {
          chip: '4 · Traffic control', title: 'Not too fast! Slow start & congestion control 🚦', cam: [0, 7, 11.5], look: [0, 0.8, -0.6], dur: 16,
          text: 'TCP starts gently: send <b>1</b> packet, then <b>2</b>, then <b>4</b>, then <b>8</b> — doubling each round trip (<b>slow start</b>). When a packet is lost, it guesses the road is jammed and <b>cuts its speed in half</b>. This politeness keeps the whole Internet from gridlocking!',
          async run(s, W) {
            const lab = s.label('window = 1', [-6.6, 2.6, 0.2], { color: C.blue, size: 0.44 });
            await s.loop(async () => {
              for (const [win, lose] of [[1, 0], [2, 0], [4, 0], [8, 1], [4, 0]]) {
                if (!s.alive) return;
                lab.userData.set(`window = ${win}${win === 4 && lose === 0 && lab.userData.text.includes('8') ? ' (halved!)' : ''}`);
                s.log(`round: send ${win} packet${win > 1 ? 's' : ''} at once`);
                const all = [];
                for (let i = 0; i < win; i++) {
                  if (lose && i === 5) { const p = s.packet({ color: C.yellow, size: 0.26 }); all.push((async () => { await s.tween(0.8, q => { W.tcp.userData.curve.getPointAt(q * 0.45, p.position); p.position.y += 0.25; }, K.E.lin); await s.drop(p); s.remove(p); })()); }
                  else all.push(s.send({ color: C.yellow, size: 0.26 }, [W.tcp], { speed: 6 }));
                  await s.sleep(0.12);
                }
                await Promise.all(all);
                if (lose) { s.log('💥 a packet was lost → congestion! halve the window', '#ff9fb8'); lab.userData.set('window = 8 → 4 ✂️'); }
                await s.send({ color: C.mint, label: 'ACKs', size: 0.26 }, [[W.tcp, true]], { speed: 7 });
              }
              await s.sleep(1.5);
            }, 0.5);
          }
        },
        {
          chip: '5 · Goodbye', title: 'Saying goodbye politely 👋', cam: [0, 6, 10], look: [0, 0.8, -0.9], dur: 10,
          text: 'When finished, each side says <b>FIN</b> ("I’m done") and the other answers <b>ACK</b>. Four little messages and the connection is closed — like both people saying "bye!" before hanging up.',
          async run(s, W) {
            await s.loop(async () => {
              s.log('→ FIN  "I’m done sending"'); await s.send({ color: C.purple, label: 'FIN' }, [W.tcp], { speed: 6 });
              s.log('← ACK'); await s.send({ color: C.mint, label: 'ACK' }, [[W.tcp, true]], { speed: 6 });
              s.log('← FIN  "me too"'); await s.send({ color: C.purple, label: 'FIN' }, [[W.tcp, true]], { speed: 6 });
              s.log('→ ACK  👋 closed'); await s.send({ color: C.mint, label: 'ACK' }, [W.tcp], { speed: 6 });
              await s.sleep(1.2);
            }, 0.5);
          }
        },
        {
          chip: '6 · UDP', title: 'UDP: just send it! 🚀', cam: [0, 6, 11], look: [0, 0.8, 1.4], dur: 12,
          text: 'No handshake, no numbers, no ACKs — UDP just fires packets. Perfect for a <b>video call</b>: if frame 43 is lost, showing frame 44 right now is better than waiting for an old one. Fresh beats perfect!',
          async run(s, W) {
            let f = 40;
            K.setScreen(W.client, '📹'); s.undoLater(() => K.setScreen(W.client, '🙂'));
            await s.loop(async () => {
              f++;
              const n = f;
              if (n % 5 === 3) {
                const p = s.packet({ color: C.pink, label: '🎞️ ' + n, size: 0.3 });
                (async () => { await s.tween(0.9, q => { W.udp.userData.curve.getPointAt(q * 0.55, p.position); p.position.y += 0.25; }, K.E.lin); await s.drop(p); s.remove(p); s.log(`❌ frame ${n} lost — skip it, keep going`, '#ff9fb8'); })();
              } else s.send({ color: C.pink, label: '🎞️ ' + n, size: 0.3 }, [W.udp], { speed: 8 }).then(() => s.alive && s.log(`✓ frame ${n} shown`));
            }, 0.28);
          }
        },
        {
          chip: '7 · Race!', title: 'The big race 🏁', cam: [0, 7.5, 12.5], look: [0, 0.8, 0.3], dur: 14,
          text: 'Both send 4 packets. TCP first shakes hands and waits for ACKs; UDP just blasts them out. <b>UDP wins the race</b> 🏁 — but only TCP can promise every piece arrived. Pick the right tool for the job!',
          async run(s, W) {
            await s.loop(async () => {
              const tcpRun = (async () => {
                await s.send({ color: C.sky, label: 'SYN', size: 0.26 }, [W.tcp], { speed: 7 });
                await s.send({ color: C.mint, label: 'SYN-ACK', size: 0.26 }, [[W.tcp, true]], { speed: 7 });
                for (let i = 1; i <= 4 && s.alive; i++) { s.send({ color: C.yellow, label: '#' + i, size: 0.26 }, [W.tcp], { speed: 7 }); await s.sleep(0.3); }
                await s.sleep(1.6);
                await s.send({ color: C.mint, label: 'ACK ✅', size: 0.26 }, [[W.tcp, true]], { speed: 7 });
                if (s.alive) s.log('🤝 TCP done — every piece confirmed', '#8fb3ff');
              })();
              const udpRun = (async () => {
                for (let i = 1; i <= 4 && s.alive; i++) { s.send({ color: C.pink, label: '' + i, size: 0.26 }, [W.udp], { speed: 7 }); await s.sleep(0.15); }
                await s.sleep(1.7);
                if (s.alive) { s.log('🚀 UDP done first! 🏁 (no guarantees)', '#ff9fb8'); s.label('🏁 1st!', [6.6, 3.0, 1.6], { color: C.pink, size: 0.5 }); }
              })();
              await Promise.all([tcpRun, udpRun]);
              await s.sleep(2.5);
              s.temps.filter(o => o.isSprite).forEach(o => s.remove(o));
            }, 0.5);
          }
        }
      ]
    },

    quiz: [
      { q: 'What does TCP do before sending data?', o: ['Nothing, it just sends', 'A 3-way handshake (SYN, SYN-ACK, ACK)', 'Asks DNS for a password', 'Turns into UDP'], a: 1, why: 'The handshake makes sure both sides are ready and agree on starting numbers.' },
      { q: 'A video call loses one frame. What should happen?', o: ['Stop everything and resend it', 'Skip it and show the newest frame', 'Restart the call', 'Switch to email'], a: 1, why: 'For live stuff, fresh beats perfect — that is why calls use UDP.' },
      { q: 'Why does TCP number its segments?', o: ['For decoration', 'To put them back in order and detect missing ones', 'To make them heavier', 'So routers can read them'], a: 1, why: 'Sequence numbers let the receiver re-order and spot gaps to request re-sends.' },
      { q: 'HTTP/3 runs on QUIC, which is built on…', o: ['TCP', 'UDP', 'FTP', 'Bluetooth'], a: 1, why: 'QUIC builds its own reliability and encryption on top of UDP.' }
    ]
  });
})();
