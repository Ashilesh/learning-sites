(function () {
  'use strict';
  const NET = window.NET, K = NET.K, C = K.C || {};
  const T = window.THREE;

  const B = [-8, 0, 0.4], PHN = [-8, 0, 3.8], RP = [-3.8, 0, 0.4], GW = [-0.6, 0, 1.9], IDP = [-3.8, 0, 4.2], EVIL = [-4.4, 0, -4.0];
  const WEB = [3.6, 0, -3.0], API = [3.6, 0, 0.4], AUTH = [3.6, 0, 3.6], DB = [7.4, 0, 0.4], BOT = [-7.8, 0, -3.0], ATT = [-6.0, 0, -1.8], FENCE = [-6.6, 0, 0.4];
  const up = (p, y = 1.2) => [p[0], y, p[2]];
  const viaRP = svc => [up(B), up(RP, 1.5), up(svc, 1.7)];
  const back = pts => pts.slice().reverse();
  function only(s, W, list) { ['phone', 'idp', 'evil', 'bot', 'att', 'fence', 'gw'].forEach(k => s.show(W[k], list.includes(k))); }
  const CODES = [['200 ✅ OK', C.mint, API], ['201 🆕 Created', C.mint, API], ['301 ↪️ Moved', C.sky, WEB], ['304 ♻️ Not Modified (use your copy)', C.sky, WEB], ['401 🔑 Who are you?', C.yellow, AUTH], ['403 🚫 Not allowed', C.orange, API], ['404 🤷 Not Found', C.orange, WEB], ['429 🐢 Too Many Requests', C.purple, API], ['500 💥 Server error', C.red, API], ['503 🛠️ Busy / maintenance', C.red, AUTH]];

  NET.chapter({
    id: 'webapps', title: 'Networking for Websites & Apps', short: 'Web & API Networking', emoji: '🍪', color: 'sky', level: 'Wizard', mins: 15,
    blurb: 'What app builders need to know: cookies and tokens, CORS, reverse proxies, API gateways and rate limits, HSTS, and what all those status codes mean.',
    eli5: 'A website is like a <b>theme park</b> 🎢. At the entrance you get a <b>wristband</b> 🎟️ (a cookie or token) so every ride knows you paid. A <b>front gate</b> 🚪 sends you to the right area. A <b>queue guard</b> 🛎️ stops people from cutting in too often. And the park only lets in friends from <b>approved</b> parks (CORS) 🚧.',

    body: H => `
      ${H.scene('Inside a modern web app', 'A browser and a phone app talk to a shop’s servers. Watch wristbands, gates, guards and replies.')}

      ${H.section('🚪', 'The front door of a web app', '', H.story('One door, many rooms', 'door', '0 0 560 280', `
        <p>Your browser 🧑‍💻 never talks to the database directly. Every request goes through a <b>front door</b>: a <b>reverse proxy</b> or <b>API gateway</b> 🚪.</p>
        <p>The door checks your <b>wristband</b> (cookie 🍪 or token 🎫), counts how fast you knock (<b>rate limit</b> 🪣), then sends you to the right room — login, shop, or pictures.</p>
        <p>Inside the building, services talk on a <b>private network</b> that the outside world can’t reach.</p>`))}

      ${H.section('🔤', 'The verbs and the replies', 'Every HTTP request has a <b>method</b> (what you want) and every reply a <b>status code</b> (how it went).', `<div class="grid-2">
        ${H.table(['Method', 'Means'], [['GET', '📖 give me something'], ['POST', '📮 here’s something new'], ['PUT / PATCH', '✏️ replace / update'], ['DELETE', '🗑️ remove it'], ['OPTIONS', '🙋 what am I allowed to do?']], 'sky')}
        ${H.table(['Code', 'Family'], [['1xx', '⏳ hold on…'], ['2xx', '✅ success'], ['3xx', '↪️ look elsewhere / use your copy'], ['4xx', '🙈 you made a mistake'], ['5xx', '💥 the server made a mistake']], 'sky')}</div>`)}

      ${H.vs('Cookies or tokens?', { t: '🍪 Session cookie', d: 'The server keeps your session and gives the browser a random ID. The browser sends it back <b>automatically</b> on every request.', c: 'orange', pick: 'classic websites; mark it <b>HttpOnly + Secure + SameSite</b>' }, { t: '🪪 Token (e.g. JWT)', d: 'A signed note that says who you are and when it expires. Any server can check the signature without asking a database.', c: 'sky', pick: 'mobile apps, APIs, many servers; keep them <b>short-lived</b>' })}

      ${H.section('🍪', 'Cookie safety flags', '', H.table(['Flag', 'What it does'], [
        ['<code>Secure</code>', 'only ever sent over HTTPS 🔒'],
        ['<code>HttpOnly</code>', 'JavaScript can’t read it, so injected scripts can’t steal it 🙈'],
        ['<code>SameSite=Lax/Strict</code>', 'not sent when another site tries to trigger requests to yours (blocks CSRF tricks) 🚧'],
        ['<code>Max-Age</code> / <code>Expires</code>', 'when the wristband stops working ⏰'],
        ['<code>Domain</code> / <code>Path</code>', 'which parts of the site get it 🗺️']
      ], 'orange'))}

      ${H.section('🪣', 'Rate limiter playground', 'This API allows a burst of 5 requests, then refills 1 token per second (a “token bucket”).', H.widget('🛎️ Try to spam the API', `
        <div class="row"><button type="button" class="btn sm" id="rlOne">📨 Send 1 request</button><button type="button" class="btn sm ghost" id="rlTen">💥 Send 10 at once</button></div>
        <p style="margin:10px 0 4px">🪣 tokens left:</p><div class="meter" id="rlBucket" style="max-width:320px"></div>
        <div class="term" style="margin-top:12px"><div class="term-out" id="rlLog" style="height:150px"></div></div>`, 'try it'))}

      ${H.tips('Web & API best practices', [
        '<b>HTTPS everywhere</b>, plus <b>HSTS</b> so browsers never even try plain HTTP.',
        'Cookies: <b>Secure, HttpOnly, SameSite</b>. Tokens: <b>short expiry</b> + refresh; never put secrets in a JWT (it’s readable).',
        'CORS: allow <b>specific origins</b>, not <code>*</code>, for anything with logins.',
        'Put a <b>reverse proxy / CDN</b> in front: TLS, compression, caching, and a shield for your servers.',
        '<b>Rate-limit</b> and return <b>429</b> with a <code>Retry-After</code> header; clients should back off.',
        'Use <b>idempotency keys</b> for payments, <b>pagination</b> for big lists, and <b>cache headers</b> (<code>Cache-Control</code>, <code>ETag</code>) for speed.',
        'Version your API (<code>/v1/</code>) so old apps keep working.'
      ])}

      ${H.nerd('more for builders', `
        <ul>
          <li><b>Same-origin policy</b>: a page may only <i>read</i> responses from its own origin (scheme + host + port). <b>CORS</b> headers are the server’s way of saying “this other origin is OK”. Non-simple requests send an <b>OPTIONS preflight</b> first.</li>
          <li><b>CSRF</b>: a sneaky site makes your browser send a request (with your cookies) to your bank. Defences: SameSite cookies + anti-CSRF tokens.</li>
          <li><b>CSP</b> (Content-Security-Policy) tells the browser which scripts may run — a strong shield against injected scripts (XSS).</li>
          <li><b>OAuth 2.0 + OpenID Connect</b> power “Sign in with…”. Apps use the <b>authorization code flow with PKCE</b>.</li>
          <li>Browsers reuse connections (<b>keep-alive</b>, HTTP/2 multiplexing). Servers keep <b>connection pools</b> to databases for the same reason: handshakes are slow.</li>
          <li><b>Webhooks</b> flip the direction: the other service calls <i>your</i> URL when something happens.</li>
        </ul>`)}

      ${H.fact('Status code <b>418 “I’m a teapot”</b> 🫖 started as an April Fools’ joke standard in 1998 — and some real servers still answer it for fun!')}
    `,

    sketches: {
      door(d) {
        d.pc(60, 140, 0.9); d.text(60, 205, 'browser', { size: 15 }); d.emoji(100, 95, '🍪', 24);
        d.rect(210, 85, 110, 110, { fill: 'sky', style: 'solid', label: '🚪 gateway', size: 17, bold: true });
        d.emoji(265, 175, '🪣', 22);
        d.arrow(110, 140, 205, 140, { color: 'blue', label: 'GET /cart' });
        d.rect(195, 30, 370, 230, { stroke: 'grey', dash: [6, 6], sw: 1.6 });
        d.text(480, 48, 'private network 🔒', { size: 14, color: 'grey' });
        [['🔑 login', 70, 'purple'], ['🛒 shop', 140, 'mint'], ['🖼️ pictures', 210, 'orange']].forEach(([t, y, c]) => {
          d.rect(400, y - 22, 130, 44, { fill: c, style: 'solid', label: t, size: 16 });
          d.arrow(322, 140, 396, y, { color: c });
        });
        d.mover('🎫', 'M110 140 L205 140 L330 140 L396 140', 2.6, { size: 20 });
      }
    },

    init(root) {
      const $ = id => root.querySelector('#' + id);
      const MAX = 5; let tokens = MAX, n = 0;
      const log = $('rlLog');
      const draw = () => { $('rlBucket').innerHTML = [...Array(MAX)].map((_, i) => `<i style="width:${100 / MAX}%;background:${i < tokens ? 'var(--mint)' : 'transparent'};border-right:2px solid var(--line)"></i>`).join(''); };
      const send = () => {
        n++;
        const ok = tokens >= 1; if (ok) tokens--;
        const d = document.createElement('div');
        d.innerHTML = ok ? `<span class="c">#${n}</span> GET /api/scores → <b style="color:#2fd6a0">200 OK ✅</b>` : `<span class="c">#${n}</span> GET /api/scores → <b class="e">429 Too Many Requests 🐢</b> <span class="x">Retry-After: 1</span>`;
        log.appendChild(d); log.scrollTop = log.scrollHeight; draw();
      };
      $('rlOne').addEventListener('click', send);
      $('rlTen').addEventListener('click', () => { for (let i = 0; i < 10; i++) send(); });
      const t = setInterval(() => { if (!root.isConnected) return clearInterval(t); if (tokens < MAX) { tokens++; draw(); } }, 1000);
      draw();
    },

    scene: {
      ground: [20, 12], cam: [0, 10, 12.5], look: [0, 0.8, 0.2], dur: 16,
      build(st) {
        const W = {};
        W.browser = st.add(K.laptop({ at: B, screen: '🛒', label: '🧑‍💻 browser' }));
        W.rp = st.add(K.server({ at: RP, h: 1.3, color: C.teal, stripe: C.sky, label: '🚪 reverse proxy' }));
        W.web = st.add(K.server({ at: WEB, h: 1.4, stripe: C.pink, label: '🖼️ web & images' }));
        W.api = st.add(K.server({ at: API, h: 1.4, stripe: C.orange, label: '🛒 orders API' }));
        W.auth = st.add(K.server({ at: AUTH, h: 1.4, stripe: C.yellow, label: '🔐 login service' }));
        W.db = st.add(K.db({ at: DB, label: '🗄️ database' }));
        [WEB, API, AUTH].forEach(p => st.add(K.cable(up(RP, 0.4), up(p, 0.4), { arc: 0.2, color: C.dark, r: 0.03 })));
        [WEB, API, AUTH].forEach(p => st.add(K.cable(up(p, 0.3), up(DB, 0.3), { arc: 0.15, color: C.grey, r: 0.025 })));
        W.phone = st.add(K.phone({ at: PHN, color: C.purple, screen: '🛍️', label: '📱 shop app' })); W.phone.visible = false;
        W.idp = st.add(K.server({ at: IDP, h: 1.1, color: C.purple, label: '🪪 sign-in provider' })); W.idp.visible = false;
        W.gw = st.add(K.router({ at: GW, color: C.sky, label: '🛎️ API gateway' })); W.gw.visible = false;
        W.evil = st.add(K.server({ at: EVIL, h: 1.2, color: C.red, label: '😈 evil.example' })); W.evil.visible = false;
        W.bot = st.add(K.buddy({ at: BOT, color: C.grey, hat: 'spy', label: '🤖 spam bot', s: 0.8 })); W.bot.visible = false;
        W.att = st.add(K.buddy({ at: ATT, color: C.red, hat: 'spy', label: '😈 café attacker', s: 0.75 })); W.att.visible = false;
        const fence = new T.Group();
        fence.add(K.at(K.cyl(0.06, 0.06, 1.4, C.steel, { seg: 8 }), 0, 0.7, -0.8)); fence.add(K.at(K.cyl(0.06, 0.06, 1.4, C.steel, { seg: 8 }), 0, 0.7, 0.8));
        fence.add(K.at(K.box(0.12, 0.2, 1.7, C.yellow), 0, 1.2, 0)); fence.add(K.at(K.box(0.12, 0.2, 1.7, C.ink), 0, 0.85, 0));
        K.tag(fence, '🚧 browser’s CORS check', 1.9, { color: C.orange }); fence.position.set(...FENCE);
        W.fence = st.add(fence); fence.visible = false;
        return W;
      },
      steps: [
        {
          chip: '🍪 Cookies', title: 'Cookies: the wristband 🍪', dur: 18,
          text: 'You log in once. The login service answers with <b>Set-Cookie: session=abc123</b> 🍪 — a wristband. From then on, the browser <b>automatically</b> attaches it to every request to that site, so the shop knows it’s still you without asking for your password again.',
          async run(s, W) {
            only(s, W, []);
            await s.loop(async () => {
              const p = s.packet({ color: C.yellow, label: '📮 POST /login (name + password) 🔒', size: 0.26 });
              await s.hop(p, viaRP(AUTH), { speed: 5 });
              K.relabel(p, '🍪 Set-Cookie: session=abc123', { color: C.orange });
              s.log('🔐 password OK → here’s your wristband 🍪');
              await s.hop(p, back(viaRP(AUTH)), { speed: 5 }); s.remove(p);
              if (!s.alive) return;
              const band = s.label('🍪 abc123 saved', up(B, 2.2), { size: 0.32, color: C.orange });
              for (let i = 0; i < 2 && s.alive; i++) {
                const r = s.packet({ color: C.sky, label: `GET /cart  🍪 abc123`, size: 0.26 });
                await s.hop(r, viaRP(API), { speed: 5 });
                s.log('🛒 API: “cookie abc123 = Mia, here’s her cart”', '#2fd6a0');
                K.relabel(r, '200 ✅ Mia’s cart', { color: C.mint });
                await s.hop(r, back(viaRP(API)), { speed: 5 }); s.remove(r);
              }
              await s.sleep(1); s.remove(band);
            }, 0.5);
          }
        },
        {
          chip: '🪪 Tokens', title: 'Tokens for apps: “Sign in with…” 🪪', cam: [-1.5, 9.5, 12], look: [-1.5, 0.8, 1.6], dur: 18,
          text: 'The phone app sends you to a <b>sign-in provider</b> 🪪 (“Sign in with…”). It hands back a signed <b>access token</b> that expires soon ⏰. The app shows it at the <b>API gateway</b> on every call. The gateway checks the <b>signature</b> ✍️ — no password, no database lookup needed.',
          async run(s, W) {
            only(s, W, ['phone', 'idp', 'gw']);
            await s.loop(async () => {
              const p = s.packet({ color: C.purple, label: '🙋 sign me in', size: 0.26 });
              await s.hop(p, [up(PHN), up(IDP, 1.4)], { speed: 4 });
              K.relabel(p, '🪪 token: Mia, expires 1 h ✍️', { color: C.purple });
              s.log('🪪 signed token issued (OAuth / OpenID Connect)');
              await s.hop(p, [up(IDP, 1.4), up(PHN)], { speed: 4 }); s.remove(p);
              for (let i = 0; i < 2 && s.alive; i++) {
                const r = s.packet({ color: C.sky, label: 'GET /orders  🪪 Bearer …', size: 0.26 });
                await s.hop(r, [up(PHN), up(GW, 1.3)], { speed: 5 });
                K.relabel(r, '✍️ signature OK, not expired', { color: C.mint });
                await s.sleep(0.5);
                await s.hop(r, [up(GW, 1.3), up(API, 1.7)], { speed: 5 });
                K.relabel(r, '200 ✅ your orders', { color: C.mint });
                await s.hop(r, [up(API, 1.7), up(GW, 1.3), up(PHN)], { speed: 5 }); s.remove(r);
              }
              await s.sleep(1);
            }, 0.5);
          }
        },
        {
          chip: '🚧 CORS', title: 'Same-origin rule & CORS 🚧', cam: [-3, 9.5, 11.5], look: [-2.5, 0.8, -0.8], dur: 22,
          text: 'You open <b>evil.example</b> in one tab. Its script tries to read your <b>shop</b> account using your cookies 😈. The browser first asks the shop: “may evil.example read this?” (a <b>preflight</b>). The shop says <b>only shop.example</b> — so the browser <b>blocks</b> it 🚧. The shop’s own pages ask the same question and get ✅.',
          async run(s, W) {
            only(s, W, ['evil', 'fence']);
            let k = 0;
            await s.loop(async () => {
              const evil = k++ % 2 === 0;
              const page = s.packet({ color: evil ? C.red : C.mint, label: evil ? '📄 page from evil.example' : '📄 page from shop.example', size: 0.26 });
              await s.hop(page, evil ? [up(EVIL, 1.5), up(B)] : back(viaRP(WEB)), { speed: 6 }); s.remove(page);
              if (!s.alive) return;
              s.log(evil ? '😈 evil script: “fetch the shop’s /api/orders!”' : '🛒 shop script: “fetch /api/orders”', evil ? '#ff9fb8' : '#2fd6a0');
              const q = s.packet({ color: C.yellow, label: `🙋 OPTIONS: may ${evil ? 'evil' : 'shop'}.example read?`, size: 0.24 });
              await s.hop(q, viaRP(API), { speed: 6 });
              K.relabel(q, '📜 allowed: shop.example only', { color: C.sky });
              await s.hop(q, [up(API, 1.7), up(RP, 1.5), up(FENCE, 1.3)], { speed: 6 });
              if (evil) {
                K.relabel(q, '🚧 BLOCKED by the browser', { color: C.red });
                s.log('🚧 origin not allowed → the real request is never sent', '#ff9fb8');
                await s.sleep(0.8); await s.drop(q); s.remove(q);
              } else {
                K.relabel(q, '✅ allowed', { color: C.mint });
                await s.hop(q, [up(FENCE, 1.3), up(B)], { speed: 6 }); s.remove(q);
                const r = s.packet({ color: C.mint, label: 'GET /api/orders 🍪', size: 0.24 });
                await s.hop(r, viaRP(API), { speed: 6 }); K.relabel(r, '200 ✅', { color: C.mint });
                await s.hop(r, back(viaRP(API)), { speed: 6 }); s.remove(r);
              }
              await s.sleep(1);
            }, 0.4);
          }
        },
        {
          chip: '🚪 Proxy', title: 'Reverse proxy: one front door 🚪', cam: [0, 9.5, 12], look: [0, 0.8, 0.2], dur: 16,
          text: 'Users only ever see <b>one address</b>: www.shop.example. Behind it, a <b>reverse proxy</b> 🚪 (like nginx or a CDN) unlocks HTTPS 🔓, squeezes replies smaller 🗜️, and sends each request to the right team: <b>/img</b> → web servers, <b>/api</b> → orders, <b>/login</b> → login service.',
          async run(s) {
            const routes = [['/img/cat.jpg', WEB, C.pink], ['/api/orders', API, C.orange], ['/login', AUTH, C.yellow]];
            const b = s.add(K.board(['🔓 HTTPS ends here', '/img/*   → 🖼️ web', '/api/*   → 🛒 orders', '/login   → 🔐 login', '🗜️ gzip/brotli on replies'], { title: '🚪 proxy rules', color: C.teal, w: 3.0 }));
            b.position.set(RP[0] - 0.4, 3.9, RP[2] - 2.2);
            let k = 0;
            await s.loop(async () => {
              const [path, svc, c] = routes[k++ % 3];
              const p = s.packet({ color: c, label: `🔒 GET ${path}`, size: 0.26 });
              await s.hop(p, [up(B), up(RP, 1.5)], { speed: 6 });
              K.relabel(p, `🔓 ${path}`, { color: c });
              await s.hop(p, [up(RP, 1.5), up(svc, 1.7)], { speed: 6 });
              K.relabel(p, '🗜️ reply', { color: C.mint });
              await s.hop(p, back(viaRP(svc)), { speed: 7 }); s.remove(p);
            }, 0.3);
          }
        },
        {
          chip: '🛎️ Gateway', title: 'API gateway & rate limits 🛎️', cam: [-2.5, 9.5, 11.5], look: [-2, 0.8, 0], dur: 20,
          text: 'An <b>API gateway</b> 🛎️ is the receptionist for APIs: it checks keys and tokens, counts requests, and routes them. Each client gets a <b>bucket of tokens</b> 🪣: every request spends one, and the bucket refills slowly. A spam bot 🤖 empties it fast and gets <b>429 Too Many Requests</b> 🐢.',
          async run(s, W) {
            only(s, W, ['bot', 'gw']);
            let tokens = 5, ok = 0, no = 0;
            const b = s.add(K.board(['…'], { title: '🪣 bot’s bucket', color: C.sky, w: 2.8 }));
            b.position.set(GW[0] - 0.6, 3.8, GW[2] - 3.4);
            const draw = () => b.userData.set([`🪣 tokens: ${'●'.repeat(tokens)}${'○'.repeat(5 - tokens)}`, `✅ 200 OK: ${ok}`, `🐢 429: ${no}`]);
            draw();
            s.loop(async () => { if (tokens < 5) { tokens++; draw(); } }, 1.2);
            await s.loop(async () => {
              const p = s.packet({ color: C.grey, label: '🤖 GET /prices', size: 0.22 });
              await s.hop(p, [up(BOT, 1.2), up(GW, 1.3)], { speed: 8 });
              if (tokens > 0) {
                tokens--; ok++; draw();
                await s.hop(p, [up(GW, 1.3), up(API, 1.7)], { speed: 8 }); s.remove(p);
              } else {
                no++; draw(); K.relabel(p, '429 🐢 slow down!', { color: C.purple });
                if (no % 4 === 1) s.log('🐢 bucket empty → 429 Too Many Requests (Retry-After: 1)', '#ffd84f');
                await s.hop(p, [up(GW, 1.3), up(BOT, 1.2)], { speed: 6 }); s.remove(p);
              }
            }, 0.2);
          }
        },
        {
          chip: '📌 HSTS', title: 'HSTS: always use the locked door 📌', cam: [-4, 9, 11], look: [-4.5, 0.8, -0.4], dur: 20,
          text: 'First visit: you type <b>shop.example</b> and the browser tries plain <b>http://</b>. The shop redirects to <b>https://</b> and adds a note: “<b>Strict-Transport-Security</b>: always use HTTPS with me for a year” 📌. Next time, a café attacker 😈 tries to trick you onto plain HTTP — but the browser <b>refuses</b> and goes straight to 🔒.',
          async run(s, W) {
            only(s, W, ['att']);
            await s.loop(async () => {
              const p = s.packet({ color: C.yellow, label: '🔓 http://shop.example', size: 0.26 });
              await s.hop(p, [up(B), up(RP, 1.5)], { speed: 5 });
              K.relabel(p, '↪️ 301 → https:// + 📌 HSTS 1 year', { color: C.sky });
              await s.hop(p, [up(RP, 1.5), up(B)], { speed: 5 }); s.remove(p);
              if (!s.alive) return;
              const note = s.label('📌 shop.example: HTTPS only', up(B, 2.2), { size: 0.32, color: C.sky });
              s.log('📌 browser remembers: shop.example = HTTPS only');
              await s.sleep(1); if (!s.alive) return;
              const a = s.packet({ color: C.red, label: '😈 psst, use http:// instead', size: 0.24 });
              await s.hop(a, [up(ATT, 1.3), up(B)], { speed: 4 });
              K.relabel(a, '🙅 HSTS says no', { color: C.red }); await s.drop(a); s.remove(a);
              const q = s.packet({ color: C.mint, label: '🔒 https://shop.example', size: 0.26, lock: true });
              await s.hop(q, viaRP(WEB), { speed: 5 }); s.remove(q);
              s.log('🔒 straight to HTTPS — the attacker gets nothing', '#2fd6a0');
              await s.sleep(1.5); s.remove(note);
            }, 0.4);
          }
        },
        {
          chip: '🔢 Codes', title: 'Status codes: the server’s emoji replies 🔢', dur: 18,
          text: 'Every reply starts with a 3-digit <b>status code</b>. <b>2xx</b> ✅ = it worked. <b>3xx</b> ↪️ = look elsewhere or reuse your copy. <b>4xx</b> 🙈 = the request was wrong (not found, not allowed, too many). <b>5xx</b> 💥 = the server broke. Learn these and you can debug almost anything!',
          async run(s) {
            let k = 0;
            await s.loop(async () => {
              const [code, c, svc] = CODES[k++ % CODES.length];
              const p = s.packet({ color: C.white, ribbon: C.sky, label: 'request', size: 0.24 });
              await s.hop(p, viaRP(svc), { speed: 8 });
              K.relabel(p, code, { color: c });
              s.log(`↩️ ${code}`);
              await s.hop(p, back(viaRP(svc)), { speed: 4 }); s.remove(p);
            }, 0.2);
          }
        }
      ]
    },

    quiz: [
      { q: 'What does a session cookie do?', o: ['Makes pages load faster', 'Lets the site recognise you on each request after you log in', 'Stores your password in plain text', 'Blocks ads'], a: 1, why: 'It’s a wristband ID the browser sends back automatically.' },
      { q: 'A script on evil.example tries to read your shop’s API. What stops it?', o: ['The router', 'The browser’s same-origin policy / CORS', 'DNS', 'The printer'], a: 1, why: 'The shop only allows its own origin; the browser enforces it.' },
      { q: 'An API answers “429”. What should the app do?', o: ['Retry instantly 100 times', 'Wait (back off) and try again later', 'Delete the app', 'Switch to HTTP'], a: 1, why: '429 = too many requests. Respect Retry-After and back off.' },
      { q: 'What is a reverse proxy?', o: ['A VPN for users', 'A front door that forwards requests to the right backend servers', 'A type of cable', 'A database'], a: 1, why: 'It hides and protects the servers behind one address.' },
      { q: 'Status codes starting with 5 mean…', o: ['Success', 'Redirect', 'You made a mistake', 'The server had a problem'], a: 3, why: '5xx = server-side error.' }
    ]
  });
})();
