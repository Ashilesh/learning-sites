(function () {
  'use strict';
  const NET = window.NET, K = NET.K, C = K.C || {};
  const T = window.THREE;

  const YOU = [-8, 0, 0.4], CAFE = [-5.2, 0, 0.4], ISP = [-1.8, 0, 0.4], CL = [2, 2.6, 0.4], SITE = [7.4, 0, 0.4], DNSR = [-1.8, 0, -3.6];
  const VPN = [3.4, 0, -3.6], G = [-0.4, 0, 3.8], M = [2.8, 0, 4.4], E = [5.8, 0, 3.6], TR = [4.2, 0, -3.8];
  const SHOP = [7.4, 0, -2.8], TRIP = [7.4, 0, 3.4];
  const up = (p, y = 1.0) => [p[0], y, p[2]];
  const ROUTE = [up(YOU), up(CAFE, 1.5), up(ISP, 1.9), CL, up(SITE, 2.1)];
  const TUNNEL = [[-8, 1.0, 0.4], [-5.2, 1.6, 0.4], [-1.8, 2.0, 0.2], [1.0, 1.9, -2.2], [3.4, 1.5, -3.6]];

  function only(s, W, list) { ['vpn', 'tor', 'sites', 'tracker'].forEach(k => s.show(W[k], list.includes(k))); }
  const eye = (s, at, text, c = C.purple) => s.label(text, at, { size: 0.3, color: c });
  async function trip(s, p, pts, eyes, speed = 4.5) {
    const ls = [];
    await s.hop(p, pts, { speed, pause: 0.35, onPoint: i => { const e = eyes[i]; if (e) ls.push(eye(s, e[0], e[1], e[2])); } });
    return ls;
  }

  NET.chapter({
    id: 'privacy', title: 'Privacy: Who Can See What?', short: 'Privacy & Tor', emoji: '🧅', color: 'purple', level: 'Wizard', mins: 14,
    blurb: 'What the café Wi-Fi, your Internet provider and websites can see — and what HTTPS, private DNS, VPNs, Tor and tracker blockers really hide (and what they don’t).',
    eli5: 'Sending data online is like mailing a postcard 📮. Without HTTPS, every postman can <b>read</b> it. HTTPS puts it in a <b>sealed envelope</b> ✉️ — but the address on the outside is still visible. A <b>VPN</b> puts that envelope inside another envelope addressed to a helper. <b>Tor</b> uses three envelopes, like an onion 🧅, so no single helper knows both <b>who you are</b> and <b>where you’re going</b>.',

    body: H => `
      ${H.scene('Follow your data past the people who could peek', 'Each 👁️ shows what someone along the way can learn. Watch it shrink step by step.')}

      ${H.section('👀', 'Who can see what?', '“✅” = they can see it. Notice nothing makes you invisible to everyone.', H.table(['Who', 'Plain HTTP 🔓', 'HTTPS 🔒', 'HTTPS + VPN 🛡️', 'Tor 🧅'], [
        ['☕ Café Wi-Fi owner', '✅ everything', 'which sites, when, how much', 'only “uses a VPN”', 'only “uses Tor”'],
        ['🏢 Your Internet provider', '✅ everything', 'which sites, when, how much', 'only “uses a VPN”', 'only “uses Tor”'],
        ['🛡️ VPN company', '—', '—', '✅ which sites + your real IP', '—'],
        ['🧅 Tor relays', '—', '—', '—', 'no single relay sees both ends'],
        ['📰 The website', '✅ your IP + everything you do there', '✅ your IP + what you do there', 'the VPN’s IP + what you do', 'the exit relay’s IP + what you do'],
        ['🍪 Trackers on the page', '✅', '✅', '✅ (cookies still work!)', 'much harder']
      ], 'purple'))}

      ${H.section('🧅', 'Onion routing in one picture', '', H.story('Three envelopes, three helpers', 'onion', '0 0 560 250', `
        <p>Your Tor app wraps the message in <b>three layers</b> of encryption, one for each relay.</p>
        <p>The <b>guard</b> peels layer 1: it knows <b>you</b>, but not your destination. The <b>middle</b> peels layer 2: it knows neither end. The <b>exit</b> peels layer 3: it knows the <b>website</b>, but not you.</p>
        <p>Nobody in the chain sees the whole picture. 🧩</p>`))}

      ${H.vs('VPN or Tor?', { t: '🛡️ VPN', d: 'One encrypted tunnel to a company’s server. Fast. Hides your traffic from the café and your ISP — but the <b>VPN company</b> can see it all, so you must trust them.', c: 'purple', pick: 'public Wi-Fi, streaming from abroad, hiding traffic from your local network' }, { t: '🧅 Tor', d: 'Three volunteer relays, three layers. No single relay knows both ends. Slower, and some sites block it.', c: 'orange', pick: 'strong anonymity: journalists, activists, people under heavy surveillance' })}

      ${H.section('🫆', 'What your browser tells every website', 'Even without cookies, these little facts together can make your browser stand out.', H.widget('🫆 Your browser’s “fingerprint” clues', `
        <p style="font-size:16px">This box reads them <b>right here on your device</b>. Nothing is sent or saved anywhere.</p>
        <div class="kv" id="fpOut"></div>`, 'live'))}

      ${H.tips('Privacy habits that actually help', [
        'Look for <b>HTTPS</b> 🔒 everywhere — modern browsers can warn you or refuse plain HTTP (“HTTPS-only mode”).',
        'Turn on <b>private DNS</b> (DNS over HTTPS/TLS) in your browser or phone.',
        'On public Wi-Fi, use your phone’s data or a <b>trusted VPN</b> — a free VPN may sell what it sees.',
        'Use a browser with <b>tracker blocking</b>, and clear cookies or use separate profiles for different things.',
        'Remember: logging in tells the website exactly who you are — no VPN or Tor can hide that.',
        'Share less: photos can contain <b>location data</b> (EXIF). Check app permissions.'
      ])}

      ${H.nerd('deeper privacy tech', `
        <ul>
          <li><b>SNI</b>: the TLS “hello” still shows the site name to anyone watching. <b>ECH</b> (Encrypted Client Hello) hides it too.</li>
          <li><b>Metadata</b>: even with perfect encryption, <i>who</i> talks to <i>whom</i>, <i>when</i> and <i>how much</i> can reveal a lot. Timing attacks try to match traffic going in and out.</li>
          <li><b>Onion services</b> (<code>.onion</code> addresses) keep both the visitor <i>and</i> the server hidden, meeting in the middle of the Tor network.</li>
          <li>Two-hop relays (like some browsers’ “private relay” features) split knowledge between two companies: one sees you, the other sees the site.</li>
          <li><b>Mixnets</b> go further: they shuffle and delay messages so timing can’t link them.</li>
          <li>VPN questions to ask: do they keep <b>logs</b>? Which country’s laws apply? Have they been <b>audited</b>?</li>
        </ul>`)}

      ${H.fact('Tor stands for “<b>The Onion Router</b>”. Thousands of volunteers around the world run its relays, and millions of people use it every day. 🧅🌍')}
    `,

    init(root) {
      const out = root.querySelector('#fpOut'); if (!out) return;
      const n = navigator, sc = window.screen || {};
      let tz = '?'; try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || '?'; } catch (e) {}
      const plat = (n.userAgentData && n.userAgentData.platform) || n.platform || '?';
      const items = [
        ['🖥️ screen size', `${sc.width || '?'} × ${sc.height || '?'}`], ['🎨 colour depth', `${sc.colorDepth || '?'} bits`],
        ['🕐 time zone', tz], ['🌐 languages', (n.languages || [n.language]).slice(0, 3).join(', ')],
        ['💻 platform', plat], ['🧠 CPU cores', n.hardwareConcurrency || '?'],
        ['👆 touch points', n.maxTouchPoints ?? '?'], ['🔍 zoom / pixel ratio', (window.devicePixelRatio || 1).toFixed(2)],
        ['🍪 cookies allowed', n.cookieEnabled ? 'yes' : 'no'], ['🌓 prefers dark mode', matchMedia('(prefers-color-scheme: dark)').matches ? 'yes' : 'no']
      ];
      out.innerHTML = items.map(([k, v]) => `<div><small>${k}</small><b>${String(v).replace(/</g, '&lt;')}</b></div>`).join('') +
        `<div style="grid-column:1/-1"><small>🤔 so what?</small><b>Each clue alone is common. Together they can narrow you down to a small group — that’s “fingerprinting”.</b></div>`;
    },

    sketches: {
      onion(d) {
        d.emoji(40, 125, '🧒', 40);
        [[150, 'red', 'guard'], [290, 'orange', 'middle'], [430, 'yellow', 'exit']].forEach(([x, c, t], i) => {
          d.circle(x, 125, 74, { fill: c, style: 'hachure' }); d.emoji(x, 125, '🧅', 28);
          d.text(x, 182, t, { size: 17, bold: true });
          d.text(x, 208, ['knows: you', 'knows: 🤷', 'knows: the site'][i], { size: 14 });
        });
        d.emoji(525, 125, '📰', 36);
        [[60, 115], [195, 260], [335, 395], [470, 505]].forEach(([a, b]) => d.arrow(a, 125, b - 5, 125, { color: 'purple' }));
        d.mover('🧅', 'M60 90 L150 90 L290 90 L430 90 L520 90', 4, { size: 24 });
        d.text(280, 30, '3 layers → peel one per relay', { size: 17, color: 'purple', bold: true });
      }
    },

    scene: {
      ground: [20, 12], cam: [0, 9.5, 12], look: [0, 0.8, 0.2], dur: 16,
      build(st) {
        const W = {};
        W.you = st.add(K.laptop({ at: YOU, screen: '🧒', label: '🧒 you' }));
        W.cafe = st.add(K.ap({ at: CAFE, color: C.orange, label: '☕ café Wi-Fi' }));
        W.isp = st.add(K.building({ at: ISP, h: 1.6, w: 1.2, d: 1.0, color: C.sky, label: '🏢 your ISP' }));
        W.cloud = st.add(K.cloud({ at: CL, s: 0.5, label: '🌐 Internet', labelY: 1.0 }));
        W.site = st.add(K.server({ at: SITE, h: 1.6, stripe: C.pink, label: '📰 news.example' }));
        W.dns = st.add(K.server({ at: DNSR, h: 1.0, color: C.orange, blade: C.yellow, label: '📖 DNS resolver' }));
        W.vpn = st.add(K.group(K.server({ at: VPN, h: 1.2, color: C.purple, label: '🛡️ VPN server' }), K.cable(new T.CatmullRomCurve3(TUNNEL.map(p => new T.Vector3(...p))), null, { r: 0.3, opacity: 0.3, color: C.purple, seg: 80 })));
        W.vpn.visible = false;
        W.tor = st.add(K.group(
          K.server({ at: G, h: 1.1, color: C.teal, stripe: C.red, label: '🧅 guard relay' }),
          K.server({ at: M, h: 1.1, color: C.teal, stripe: C.orange, label: '🧅 middle relay' }),
          K.server({ at: E, h: 1.1, color: C.teal, stripe: C.yellow, label: '🧅 exit relay' })));
        W.tor.visible = false;
        W.sites = st.add(K.group(K.server({ at: SHOP, h: 1.2, stripe: C.orange, label: '👟 shoes.example' }), K.server({ at: TRIP, h: 1.2, stripe: C.sky, label: '✈️ trips.example' })));
        W.sites.visible = false;
        W.tracker = st.add(K.server({ at: TR, h: 1.3, color: C.red, label: '🍪 ad tracker' }));
        W.tracker.visible = false;
        return W;
      },
      steps: [
        {
          chip: '🔓 No lock', title: 'Who can see your traffic? 👀', dur: 14,
          text: 'You’re at a café, reading news on a <b>plain HTTP</b> website (no lock 🔓). Your data passes the <b>café Wi-Fi</b>, your <b>Internet provider</b> and lots of routers. Without encryption, <b>every one of them can read every word</b> — even passwords.',
          async run(s, W) {
            only(s, W, []);
            await s.loop(async () => {
              const p = s.packet({ color: C.yellow, label: '🔓 GET /cats  password=hunter2', size: 0.28 });
              const ls = await trip(s, p, ROUTE, { 1: [up(CAFE, 3.0), '👁️ café: reads EVERYTHING', C.red], 2: [up(ISP, 3.3), '👁️ ISP: reads EVERYTHING', C.red], 4: [up(SITE, 3.3), '👁️ site: you + everything', C.orange] });
              s.remove(p); await s.sleep(2.2); ls.forEach(l => s.remove(l));
            }, 0.4);
          }
        },
        {
          chip: '🔒 HTTPS', title: 'HTTPS hides the letter, not the envelope ✉️', dur: 18,
          text: 'With <b>HTTPS</b> 🔒 the contents are locked: nobody on the way can read the page or your password. But they still see the <b>outside</b>: which site you contact, when, and how much data. And the <b>DNS question</b> (“where is news.example?”) usually travels unlocked!',
          async run(s, W) {
            only(s, W, []);
            await s.loop(async () => {
              const q = s.packet({ color: C.orange, label: '📖 where is news.example?', size: 0.26 });
              const l1 = await trip(s, q, [up(YOU), up(CAFE, 1.5), up(ISP, 1.9), up(DNSR, 1.6)], { 1: [up(CAFE, 3.0), '👁️ café: you looked up news.example', C.orange] });
              s.remove(q); if (!s.alive) return;
              const p = s.packet({ color: C.mint, label: '🔒 to: news.example', size: 0.28, lock: true });
              const l2 = await trip(s, p, ROUTE, { 2: [up(ISP, 3.3), '👁️ ISP: news.example, 9:14, 2 MB', C.orange], 4: [up(SITE, 3.3), '👁️ site: your IP + what you read', C.orange] });
              s.remove(p); await s.sleep(2.2); [...l1, ...l2].forEach(l => s.remove(l));
            }, 0.4);
          }
        },
        {
          chip: '📖🔒 DNS', title: 'Private DNS: lock the phonebook question 📖🔒', dur: 16,
          text: 'Turn on <b>private DNS</b> (DNS over HTTPS) and the “where is news.example?” question travels <b>inside a lock</b> to a resolver you choose. The café now sees only “talking to a DNS service”. (The site name can still peek out of the HTTPS hello — a newer trick called <b>ECH</b> hides that too.)',
          async run(s, W) {
            only(s, W, []);
            await s.loop(async () => {
              const q = s.packet({ color: C.orange, label: '🔒 📖 ???', size: 0.26, lock: true });
              const l1 = await trip(s, q, [up(YOU), up(CAFE, 1.5), up(ISP, 1.9), up(DNSR, 1.6)], { 1: [up(CAFE, 3.0), '👁️ café: “🔒 something to a DNS service”', C.mint] });
              K.relabel(q, '📍 198.51.100.7', { color: C.mint });
              await s.hop(q, [up(DNSR, 1.6), up(ISP, 1.9), up(CAFE, 1.5), up(YOU)], { speed: 5 });
              s.remove(q); await s.sleep(2); l1.forEach(l => s.remove(l));
            }, 0.4);
          }
        },
        {
          chip: '🛡️ VPN', title: 'VPN: a tunnel that moves the trust 🛡️', dur: 18,
          text: 'A <b>VPN</b> wraps everything in a locked <b>tunnel</b> 🚇 to the VPN company’s server. The café and your ISP only see “🔒 talking to a VPN”. The website sees the VPN’s address, not yours. But notice: the <b>VPN company</b> now sees where you go. You’ve <b>moved</b> your trust, not removed it.',
          async run(s, W) {
            only(s, W, ['vpn']);
            await s.loop(async () => {
              const p = s.packet({ color: C.purple, label: '🔒🔒', size: 0.28, lock: true });
              const l1 = await trip(s, p, TUNNEL, { 1: [up(CAFE, 3.0), '👁️ café: “uses a VPN”', C.mint], 2: [up(ISP, 3.3), '👁️ ISP: “uses a VPN”', C.mint] }, 5);
              const l2 = [eye(s, up(VPN, 2.9), '👁️ VPN: you → news.example', C.orange)];
              K.relabel(p, '🔒 to: news.example', { color: C.mint });
              await s.hop(p, [up(VPN, 1.5), CL, up(SITE, 2.1)], { speed: 5 });
              l2.push(eye(s, up(SITE, 3.3), '👁️ site: sees the VPN’s IP', C.purple));
              s.remove(p); await s.sleep(2.2); [...l1, ...l2].forEach(l => s.remove(l));
            }, 0.4);
          }
        },
        {
          chip: '🧅 Tor', title: 'Tor: three relays, three layers 🧅', cam: [0, 9.5, 12.5], look: [0, 0.8, 1.6], dur: 22,
          text: 'Tor wraps your message in <b>three layers</b> 🧅 and sends it through three volunteer <b>relays</b>. Each relay peels off <b>one layer</b> and only learns the next stop. The <b>guard</b> knows you but not the site; the <b>exit</b> knows the site but not you. Slower — but nobody sees the whole picture.',
          async run(s, W) {
            only(s, W, ['tor']);
            await s.loop(async () => {
              const g = K.group(K.packet({ color: C.mint, size: 0.24 }));
              const shells = [[0.62, C.red], [0.48, C.orange], [0.36, C.yellow]].map(([r, c]) => { const m = K.sphere(r, c, { opacity: 0.35, ink: false }); g.add(m); return m; });
              s.add(g);
              const ls = [];
              const stops = [up(YOU), up(CAFE, 1.5), up(ISP, 1.9), up(G, 1.6), up(M, 1.6), up(E, 1.6), up(SITE, 2.1)];
              const info = { 1: [up(CAFE, 3.0), '👁️ café: “uses Tor”', C.mint], 3: [up(G, 2.9), '🧅 guard: knows YOU, not where to', C.red], 4: [up(M, 2.9), '🧅 middle: knows nothing 🤷', C.orange], 5: [up(E, 2.9), '🧅 exit: knows the SITE, not you', C.yellow], 6: [up(SITE, 3.3), '👁️ site: sees the exit’s IP', C.purple] };
              await s.hop(g, stops, {
                speed: 4.5, pause: 0.4, onPoint: i => {
                  if (info[i]) ls.push(eye(s, info[i][0], info[i][1], info[i][2]));
                  if (i >= 3 && i <= 5) { const sh = shells[i - 3]; s.shrink(sh, 0.3).then(() => (sh.visible = false)); s.log(`🧅 ${['guard', 'middle', 'exit'][i - 3]} peeled layer ${i - 2}`); }
                }
              });
              s.remove(g); await s.sleep(2.4); ls.forEach(l => s.remove(l));
            }, 0.4);
          }
        },
        {
          chip: '🍪 Trackers', title: 'Trackers follow you around 🍪', cam: [1.5, 9.5, 12], look: [2, 0.8, 0], dur: 24,
          text: 'Three different websites — but each page quietly loads a tiny invisible picture from the <b>same ad company</b> 🍪. Each time, your browser sends the same cookie ID, so the tracker builds a <b>profile</b> of everything you visit. Then switch on <b>tracker blocking</b> 🛡️: the requests never leave your laptop.',
          async run(s, W) {
            only(s, W, ['sites', 'tracker']);
            const prof = s.add(K.board(['id 7731: (empty)'], { title: '🍪 tracker’s notebook', color: C.red, w: 3.0 }));
            prof.position.set(TR[0] - 2.4, 3.6, TR[2] + 0.4);
            const sites = [[SHOP, '👟 shoes'], [SITE, '📰 news'], [TRIP, '✈️ trips']];
            await s.loop(async () => {
              const seen = [];
              prof.userData.set(['id 7731: (empty)']);
              for (const block of [false, true]) {
                let sh = null;
                if (block) { sh = s.add(K.at(K.shield({ color: C.mint }), YOU[0], 2.4, YOU[2])); sh.scale.setScalar(0.5); s.log('🛡️ tracker blocking ON', '#2fd6a0'); }
                for (const [pos, name] of sites) {
                  if (!s.alive) return;
                  const p = s.packet({ color: C.sky, label: `visit ${name}`, size: 0.24 });
                  await s.hop(p, [up(YOU), up(ISP, 1.9), CL, up(pos, 1.8)], { speed: 7 }); s.remove(p);
                  const c = s.packet({ color: C.red, label: '🍪 id=7731', size: 0.22 });
                  if (block) {
                    await s.hop(c, [up(YOU), [YOU[0] + 1.2, 1.4, YOU[2] - 0.8]], { speed: 3 });
                    K.relabel(c, '🛡️ blocked', { color: C.mint }); await s.drop(c); s.remove(c);
                  } else {
                    await s.hop(c, [up(YOU), up(ISP, 1.9), up(TR, 1.6)], { speed: 6 }); s.remove(c);
                    seen.push(name); prof.userData.set([`id 7731 likes: ${seen.join(', ')}`, seen.length === 3 ? { t: '🎯 show trip + shoe ads!', c: C.red, b: 1 } : '…']);
                  }
                }
                if (sh) s.remove(sh);
                await s.sleep(1.5);
              }
            }, 0.4);
          }
        },
        {
          chip: '🫆 Fingerprint', title: 'Fingerprints: no cookie needed 🫆', cam: [-2.5, 9, 11], look: [-2.5, 1, -0.6], dur: 16,
          text: 'Even with cookies blocked, a website can ask your browser lots of harmless-looking questions: screen size, time zone, fonts, language, graphics chip… Put together, the answers can be almost <b>unique</b> 🫆 — like a fingerprint. Some browsers fight back by making everyone <b>look the same</b>.',
          async run(s, W) {
            only(s, W, ['tracker']);
            const clues = ['🖥️ 1920×1080', '🕐 UTC+1', '🔤 143 fonts', '🌐 en-GB', '🎮 GPU: X-200', '🧠 8 cores'];
            await s.loop(async () => {
              const ps = clues.map((c, i) => s.packet({ color: [C.pink, C.orange, C.yellow, C.mint, C.sky, C.purple][i], label: c, size: 0.2, labelSize: 0.26 }, up(YOU, 1.2)));
              await Promise.all(ps.map((p, i) => s.move(p, [YOU[0] + 1.2 + (i % 3) * 1.4, 1.3 + Math.floor(i / 3) * 0.9, YOU[2] - 1.8], 0.8, { ease: K.E.back })));
              await s.sleep(1.4);
              await Promise.all(ps.map(p => s.move(p, [-3.8, 1.6, -1.8], 0.7)));
              ps.forEach(p => s.remove(p));
              if (!s.alive) return;
              const f = s.packet({ color: C.red, label: '🫆 #a91f (1 in 250,000)', size: 0.3 }, [-3.8, 1.6, -1.8]);
              s.log('🫆 together: almost unique!', '#ff9fb8');
              await s.hop(f, [[-3.8, 1.6, -1.8], up(TR, 1.6)], { speed: 3 });
              s.remove(f); await s.sleep(1.5);
            }, 0.4);
          }
        }
      ]
    },

    quiz: [
      { q: 'With HTTPS, what can the café Wi-Fi owner still see?', o: ['Your password', 'Which website you visit and when', 'The page text', 'Nothing at all'], a: 1, why: 'HTTPS hides contents, not the destination or timing.' },
      { q: 'A VPN mainly…', o: ['Makes you invisible to everyone', 'Moves your trust from the local network/ISP to the VPN company', 'Deletes cookies', 'Speeds up the Internet'], a: 1, why: 'The VPN provider can see what your ISP used to see.' },
      { q: 'In Tor, what does the exit relay know?', o: ['Who you are', 'The website, but not who you are', 'Everything', 'Your password'], a: 1, why: 'Only the guard knows you; only the exit knows the site.' },
      { q: 'How do ad trackers follow you across different websites?', o: ['By reading your mind', 'The same tracker is loaded on many sites and recognises your cookie or fingerprint', 'Your router tells them', 'Through the printer'], a: 1, why: 'Third-party pixels/scripts plus an ID tie your visits together.' },
      { q: 'You log into a site through Tor. Does the site know who you are?', o: ['No, Tor hides everything', 'Yes — you told it by logging in', 'Only on Tuesdays', 'Only if you use Wi-Fi'], a: 1, why: 'Anonymity tools can’t hide what you tell a site yourself.' }
    ]
  });
})();
