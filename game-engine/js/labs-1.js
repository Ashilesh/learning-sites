/* Hands-on labs, first half. Each one is GE.labs.<id> = (el) => …, placed in a chapter with GE.lab("<id>", title, sub).
   GE.LH = helpers shared with labs-2.js. Canvases paint their own background, so they look the same in both themes. */
(function () {
  const L = GE.labs, esc = GE.esc;
  const q = (s, r) => r.querySelector(s), qa = (s, r) => [...r.querySelectorAll(s)];
  const nv = (c) => `var(--n-${c})`;
  const fmt = (n, d = 1) => Number(n).toLocaleString("en-US", { maximumFractionDigits: d });
  const K = { ink: "#1d1b45", night: "#1b1440", night2: "#2a1f63", sky: "#8fd0ff", grass: "#57d94a", pink: "#ff5c9d", yellow: "#ffd21f", blue: "#4aa3ff", green: "#57d94a", purple: "#a77bff", orange: "#ff9a3d", red: "#ff4d6a", teal: "#27d3c8", white: "#fff" };
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, k) => a + (b - a) * k;
  const H = (GE.LH = {
    q, qa, nv, fmt, K, clamp, lerp,
    range: (id, label, min, max, val, step = 1) => `<label>${label} <output data-o="${id}" style="float:right"></output><input type="range" data-r="${id}" min="${min}" max="${max}" step="${step}" value="${val}" aria-label="${label.replace(/<[^>]+>/g, "")}"></label>`,
    /** read all sliders and call back on every change */
    ranges(el, fn) {
      const get = () => Object.fromEntries(qa("[data-r]", el).map((i) => [i.dataset.r, +i.value]));
      const out = (k, t) => { const o = q(`[data-o="${k}"]`, el); if (o) o.textContent = t; };
      const run = () => fn(get(), out);
      qa("[data-r]", el).forEach((i) => i.addEventListener("input", run));
      run(); return run;
    },
    setR(el, k, v) { const i = q(`[data-r="${k}"]`, el); if (i) i.value = v; },
    chips: (name, items, on = 0) => `<div class="chips" data-c="${name}">${items.map((t, i) => `<button type="button" data-i="${i}" class="${i === on ? "on" : ""}" aria-pressed="${i === on}">${t}</button>`).join("")}</div>`,
    onChips(el, name, fn) {
      const box = q(`[data-c="${name}"]`, el);
      box.addEventListener("click", (e) => {
        const b = e.target.closest("button"); if (!b) return;
        qa("button", box).forEach((x) => { x.classList.toggle("on", x === b); x.setAttribute("aria-pressed", x === b); });
        fn(+b.dataset.i);
      });
    },
    /** on/off switches: {key: "label"} → an object with booleans */
    toggles: (items, on = []) => `<div class="toggles">${Object.entries(items).map(([k, t]) => `<button type="button" data-t="${k}" class="${on.includes(k) ? "on" : ""}" aria-pressed="${on.includes(k)}">${t}</button>`).join("")}</div>`,
    onToggles(el, fn) {
      const S = Object.fromEntries(qa("[data-t]", el).map((b) => [b.dataset.t, b.classList.contains("on")]));
      const set = (k, v) => { S[k] = v; const b = q(`[data-t="${k}"]`, el); b.classList.toggle("on", v); b.setAttribute("aria-pressed", v); };
      el.addEventListener("click", (e) => { const b = e.target.closest("[data-t]"); if (!b) return; set(b.dataset.t, !S[b.dataset.t]); fn(S, b.dataset.t); });
      S._set = set; fn(S, null); return S;
    },
    btns: (o) => `<div class="row">${Object.entries(o).map(([k, t]) => `<button type="button" class="btn ${t[1] || "ghost"}" data-a="${k}">${t[0] || t}</button>`).join("")}</div>`,
    on(el, acts) { el.addEventListener("click", (e) => { const b = e.target.closest("[data-a]"); if (b && acts[b.dataset.a]) acts[b.dataset.a](b); }); },
    kv: (rows) => rows.map(([a, b, c]) => `<div style="--c:${nv(c || "yellow")}"><b>${b}</b><span>${a}</span></div>`).join(""),
    say: (el, cls, html) => { el.className = "say " + cls; el.innerHTML = GE.links(html); },
    /** animation loop that ends by itself when the chapter is left, and rests while off screen */
    loop(el, fn) {
      let last = performance.now(), seen = true;
      const io = new IntersectionObserver((e) => (seen = e[e.length - 1].isIntersecting)); io.observe(el);
      const t = (now) => { if (!el.isConnected) return io.disconnect(); const dt = Math.min(0.05, (now - last) / 1000); last = now; if (seen) fn(dt, now / 1000); requestAnimationFrame(t); };
      requestAnimationFrame(t);
    },
    /** sharp canvas, drawn in CSS pixels: const {g, w, h} = c.begin() */
    canvas(c, h) {
      const g = c.getContext("2d"), o = { c, g, w: 300, h };
      c.style.height = h + "px";
      o.begin = (bg) => {
        const w = Math.max(200, c.clientWidth || 300), d = Math.min(2, window.devicePixelRatio || 1);
        if (c.width !== Math.round(w * d) || c.height !== Math.round(h * d)) { c.width = Math.round(w * d); c.height = Math.round(h * d); }
        o.w = w; g.setTransform(d, 0, 0, d, 0, 0); g.globalAlpha = 1; g.lineWidth = 2; g.lineCap = g.lineJoin = "round"; g.textAlign = "left"; g.textBaseline = "middle"; g.imageSmoothingEnabled = false;
        if (bg) { g.fillStyle = bg; g.fillRect(0, 0, w, h); } else g.clearRect(0, 0, w, h);
        return o;
      };
      return o;
    },
    /** fingers and mice: positions in CSS pixels of the canvas */
    drag(c, { down, move, up }) {
      const at = (e) => { const r = c.getBoundingClientRect(); return { x: e.clientX - r.left - 2, y: e.clientY - r.top - 2 }; }; let on = false;
      c.addEventListener("pointerdown", (e) => { const p = at(e); if (down && down(p, e) === false) return; on = true; c.setPointerCapture(e.pointerId); e.preventDefault(); });
      c.addEventListener("pointermove", (e) => { if (move) move(at(e), on, e); });
      ["pointerup", "pointercancel"].forEach((n) => c.addEventListener(n, (e) => { if (on && up) up(at(e)); on = false; }));
    },
    arrow(g, x0, y0, x1, y1, col, w = 4) {
      const a = Math.atan2(y1 - y0, x1 - x0), d = Math.hypot(x1 - x0, y1 - y0), s = Math.min(13, d / 2 + 2);
      g.strokeStyle = g.fillStyle = col; g.lineWidth = w; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1 - Math.cos(a) * s * 0.8, y1 - Math.sin(a) * s * 0.8); g.stroke();
      g.beginPath(); g.moveTo(x1, y1); g.lineTo(x1 - Math.cos(a - 0.45) * s, y1 - Math.sin(a - 0.45) * s); g.lineTo(x1 - Math.cos(a + 0.45) * s, y1 - Math.sin(a + 0.45) * s); g.fill();
    },
    pic(g, name, x, y, s = 2, o = {}) { const p = Tadpole.sprite(name); if (!p) return; g.save(); g.translate(x, y); if (o.a) g.rotate(o.a); g.scale((o.flip ? -1 : 1) * s * (o.sx || 1), s * (o.sy || 1)); if (o.alpha != null) g.globalAlpha = o.alpha; g.imageSmoothingEnabled = false; g.drawImage(p, -p.width / 2, o.foot ? -p.height : -p.height / 2); g.restore(); },
    txt(g, t, x, y, size = 15, col = "#fff", al = "left", font = "Patrick Hand") { g.font = `${size}px "${font}", sans-serif`; g.textAlign = al; g.fillStyle = col; g.fillText(t, x, y); },
    /** a Tadpole game inside a lab */
    game(el, id, ex) { GE.EX[id] = { name: "", pad: 2, keys: "", ...ex }; const d = document.createElement("div"); d.className = "play"; el.appendChild(d); GE.playInit(d, { id, code: false, insp: false }); return d._game; },
  });
  const { range, ranges, chips, onChips, toggles, onToggles, btns, on, kv, say, loop, canvas, drag, arrow, pic, txt } = H;

  /* ---------- loop: the life of some frames ---------- */
  L.loop = (el) => {
    el.innerHTML = `${chips("hz", ["30 fps", "60 fps", "120 fps"], 1)}<div class="cols"><div>${range("i", "👂 Listen (input)", 0.2, 5, 0.5, 0.1)}${range("u", "🧠 Think (update)", 0.5, 30, 5, 0.5)}${range("d", "🎨 Paint (draw)", 0.5, 30, 7, 0.5)}</div><div class="kv"></div></div><canvas class="free pany"></canvas><div class="say"></div>`;
    let hz = 60, r, T, x = 0, shown = 0, wait = 0; const C = canvas(q("canvas", el), 170);
    const run = ranges(el, (v, out) => {
      r = v; ["i", "u", "d"].forEach((k) => out(k, v[k] + " ms")); T = v.i + v.u + v.d; const slot = 1000 / hz, n = Math.ceil(T / slot - 1e-6);
      q(".kv", el).innerHTML = kv([["work per frame", fmt(T) + " ms", "yellow"], ["allowed", fmt(slot) + " ms", "blue"], ["you really see", fmt(hz / n) + " fps", n === 1 ? "green" : "red"]]);
      say(q(".say", el), n === 1 ? "good" : n === 2 ? "warn" : "bad", n === 1 ? `✅ Finished ${fmt(slot - T)} ms early. Turbo can take a tiny nap until the screen is ready.` : `👾 Too slow by ${fmt(T - slot)} ms. The screen has to show the old picture ${n === 2 ? "a second time" : n + " times"}. Watch the frog: he ${n === 2 ? "stutters" : "crawls like a slideshow"}.`);
    });
    onChips(el, "hz", (i) => { hz = [30, 60, 120][i]; run(); });
    loop(el, (dt) => {
      const { g, w, h } = C.begin(K.night), slot = 1000 / hz, total = 1000 / 30 * 2.02, px = (ms) => 10 + (ms / total) * (w - 20), n = Math.ceil(T / slot - 1e-6);
      x += dt * 90; wait += dt * 1000; const per = n * slot; if (wait >= per) { wait %= per; shown = x; }
      for (let i = 0; i * slot <= total; i++) { g.strokeStyle = "rgba(255,255,255,.35)"; g.setLineDash([4, 4]); g.beginPath(); g.moveTo(px(i * slot), 24); g.lineTo(px(i * slot), 84); g.stroke(); }
      g.setLineDash([]); txt(g, "time →   dashed lines = the screen wants a new picture", 10, 12, 13, "#c9c4ff");
      for (let i = 0; i * per < total; i++) { let t = i * per; [["i", K.yellow], ["u", K.pink], ["d", K.blue]].forEach(([k, c]) => { const a = px(Math.min(t, total)), b = px(Math.min(t + r[k], total)); g.fillStyle = c; g.globalAlpha = i ? 0.75 : 1; g.fillRect(a, 34, Math.max(0, b - a - 1), 38); t += r[k]; }); g.globalAlpha = 1; }
      g.fillStyle = K.grass; g.fillRect(0, h - 12, w, 12); const m = w + 40; pic(g, "frog", (shown % m) - 20, h - 12, 3, { foot: 1 });
    });
  };

  /* ---------- delta: three computers race ---------- */
  L.delta = (el) => {
    el.innerHTML = `${toggles({ dt: "⏱️ multiply by dt", cap: "🪣 cap the step at 0.05 s" }, ["cap"])}${btns({ go: ["🏁 Race!", "accent"], lag: ["🐌 Hiccup: Windows update!"] })}<canvas class="free pany"></canvas><div class="say"></div>`;
    const C = canvas(q("canvas", el), 210), P = [["🖥️ 144 fps", 144, K.teal], ["💻 60 fps", 60, K.yellow], ["🥔 20 fps", 20, K.pink]]; let S, R = null, t = 0, run = false, hic = 0;
    const reset = () => { R = P.map(() => ({ x: 0, acc: 0, end: 0 })); t = 0; hic = 0; };
    const note = () => say(q(".say", el), S.dt ? "good" : "", S.dt ? "✅ <code>x += speed * dt</code>: big steps on the slow computer, small steps on the fast one. Same arrival." : "<code>x += 2</code> in every frame. Who draws more often, walks more often. Press Race!");
    reset(); S = onToggles(el, (s) => { S = s; reset(); note(); run = true; });
    on(el, { go: () => { reset(); run = true; note(); }, lag: () => { hic = 0.7; } });
    loop(el, (dt, now) => {
      const { g, w, h } = C.begin(K.night), goal = w - 46;
      if (run) t += dt;
      P.forEach(([n, f, c], i) => {
        const a = R[i], y = 22 + i * 66; g.fillStyle = i % 2 ? "#2a1f63" : "#241a57"; g.fillRect(0, y - 16, w, 62); g.fillStyle = c; g.fillRect(0, y + 40, w, 6);
        if (run && !a.end) {
          a.acc += dt; const fr = 1 / f;
          if (i === 1 && hic > 0) { hic -= dt; if (hic <= 0) { const big = S.cap ? 0.05 : 0.7; if (S.dt) a.x += (goal / 2.6) * big; else a.x += goal / 156; a.acc = 0; } }
          else while (a.acc >= fr) { a.acc -= fr; a.x += S.dt ? (goal / 2.6) * fr : goal / 156; }
          if (a.x >= goal) { a.x = goal; a.end = t; }
        }
        txt(g, n, 8, y - 5, 15, c); if (a.end) txt(g, fmt(a.end, 2) + " s", w / 2, y - 5, 15, "#fff", "center"); if (i === 1 && hic > 0) txt(g, "zzz… updating", a.x + 40, y + 10, 15, "#fff");
        pic(g, i === 1 && hic > 0 ? "frogjump" : "frog", 20 + a.x, y + 41, 2.4, { foot: 1 }); pic(g, "flag", w - 14, y + 41, 2, { foot: 1 });
      });
      if (run && R.every((a) => a.end)) { run = false; const s = R.map((a) => a.end), d = Math.max(...s) - Math.min(...s); say(q(".say", el), d < 0.35 ? "good" : "bad", d < 0.35 ? "🤝 A fair race: all three arrive (nearly) together." : S.dt ? "The hiccup cost some time, but nobody jumped through a wall. That's what the cap is for." : `😱 ${fmt(Math.max(...s) / Math.min(...s))} times slower on the weak computer! Switch on <code>dt</code>.`); }
    });
  };

  /* ---------- input ---------- */
  L.input = (el) => {
    el.innerHTML = `<div class="cols"><div><div class="row" data-pad><button type="button" class="btn accent" data-b="Ⓐ tap">Ⓐ press & hold me</button><button type="button" class="btn ghost" data-b="Ⓑ tap">Ⓑ</button></div><canvas class="free pany"></canvas></div><div><b class="hand">🎮 Left stick</b> <small class="muted">drag it, or use a real controller</small><canvas class="free"></canvas>${range("dz", "🕳️ Dead zone", 0, 0.5, 0.2, 0.05)}</div></div><div class="trk"></div><div class="say"></div>`;
    const [c1, c2] = qa("canvas", el), A = canvas(c1, 170), B = canvas(c2, 170), held = {}, hist = [], log = q(".trk", el); let dz = 0.2, st = { x: 0, y: 0 }, touch = false, pad = null, hop = 0;
    const MAP = { Space: "jump", ArrowUp: "jump", KeyW: "jump", "Ⓐ tap": "jump", "pad A": "jump", ArrowLeft: "left", KeyA: "left", ArrowRight: "right", KeyD: "right", KeyX: "fire", "Ⓑ tap": "fire", "pad B": "fire" };
    const ev = (k, d) => {
      if (d && held[k]) return; if (!d && !held[k]) return; const t = performance.now(), ms = d ? 0 : Math.round(t - held[k]); if (d) held[k] = t; else delete held[k];
      const act = MAP[k]; if (d && act === "jump") hop = 1;
      log.insertAdjacentHTML("afterbegin", `<span style="--c:${nv(d ? "green" : "orange")}">${d ? "⬇" : "⬆"} ${esc(k)}${act ? " → <b>" + act + "</b>" : ""}${d ? "" : ` · ${ms} ms`}</span>`); while (log.children.length > 9) log.lastChild.remove();
      if (!d) say(q(".say", el), "", `<b>${esc(k)}</b> was held for ${ms} ms = about <b>${Math.max(1, Math.round(ms / 16.7))} frames</b>. ${act ? `The game only ever hears the action “${act}”, never the button.` : "This button isn't in the action map, so the game ignores it."}`);
    };
    const kd = (e) => { if (!el.isConnected) return off(); if (/INPUT|TEXTAREA/.test((document.activeElement || {}).tagName) || (document.activeElement || {}).tagName === "CANVAS") return; if (e.code && !e.metaKey && !e.ctrlKey) ev(e.code, true); }, ku = (e) => { if (!el.isConnected) return off(); if (e.code) ev(e.code, false); };
    const off = () => { removeEventListener("keydown", kd); removeEventListener("keyup", ku); }; addEventListener("keydown", kd); addEventListener("keyup", ku);
    qa("[data-b]", el).forEach((b) => { b.style.touchAction = "none"; b.addEventListener("pointerdown", (e) => { b.setPointerCapture(e.pointerId); ev(b.dataset.b, true); }); ["pointerup", "pointercancel"].forEach((n) => b.addEventListener(n, () => ev(b.dataset.b, false))); });
    drag(c2, { down: (p) => { touch = true; mv(p); }, move: (p, o) => o && mv(p), up: () => { touch = false; st = { x: 0, y: 0 }; } });
    const mv = (p) => { let x = (p.x - B.w / 2) / 62, y = (p.y - 85) / 62; const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; } st = { x, y }; };
    ranges(el, (v, out) => { dz = v.dz; out("dz", Math.round(dz * 100) + " %"); });
    say(q(".say", el), "", "Press any key, or hold the Ⓐ button."); let was = [];
    loop(el, (dt, now) => {
      const pads = navigator.getGamepads ? [...navigator.getGamepads()].filter(Boolean) : []; pad = pads[0];
      if (pad) { if (!touch) st = { x: pad.axes[0] || 0, y: pad.axes[1] || 0 }; [0, 1].forEach((i) => { const d = !!(pad.buttons[i] && pad.buttons[i].pressed); if (d !== !!was[i]) ev(i ? "pad B" : "pad A", d); was[i] = d; }); }
      const jump = Object.keys(held).some((k) => MAP[k] === "jump"); hist.push({ j: jump, p: hop === 1 }); if (hist.length > 90) hist.shift(); if (hop > 0) hop = Math.max(0, hop - dt * 1.8);
      let { g, w, h } = A.begin(K.night); txt(g, "“jump” during the last 90 frames", 10, 14, 14, "#c9c4ff"); const cw = (w - 20) / 90;
      hist.forEach((f, i) => { const pr = f.j && !(hist[i - 1] || {}).j, re = !f.j && (hist[i - 1] || {}).j; g.fillStyle = pr ? K.yellow : re ? K.orange : f.j ? K.green : "#3a2f7a"; g.fillRect(10 + i * cw, 28, Math.max(1, cw - 1), 26); });
      [["pressed", K.yellow], ["held", K.green], ["released", K.orange]].forEach(([t, c], i) => { g.fillStyle = c; g.fillRect(10 + i * 82, 64, 12, 12); txt(g, t, 26 + i * 82, 71, 14); });
      g.fillStyle = K.grass; g.fillRect(0, h - 10, w, 10); pic(g, hop > 0 ? "frogjump" : "frog", w / 2, h - 10 - Math.sin(Math.min(1, hop) * Math.PI) * 48, 3, { foot: 1 });
      ({ g, w, h } = B.begin(K.night)); const cx = w / 2, cy = 85, l = Math.hypot(st.x, st.y), k = l < dz ? 0 : (l - dz) / (1 - dz) / (l || 1);
      g.strokeStyle = "#5b4fb0"; g.beginPath(); g.arc(cx, cy, 62, 0, 7); g.stroke(); g.fillStyle = "rgba(255,77,106,.35)"; g.beginPath(); g.arc(cx, cy, 62 * dz, 0, 7); g.fill();
      if (k) arrow(g, cx, cy, cx + st.x * k * 62, cy + st.y * k * 62, K.green, 5); g.fillStyle = K.yellow; g.beginPath(); g.arc(cx + st.x * 62, cy + st.y * 62, 9, 0, 7); g.fill();
      txt(g, `raw ${fmt(l, 2)}`, 8, 14, 14, K.yellow); txt(g, `game gets ${fmt(l * k, 2)}`, 8, h - 12, 14, K.green); txt(g, pad ? "🎮 connected" : "no controller", w - 8, 14, 13, "#c9c4ff", "right");
    });
  };

  /* ---------- compose: the creature workshop ---------- */
  L.compose = (el) => {
    const T = { sprite: "🖼️ Sprite", body: "🧲 Body + gravity", keys: "🎮 Player keys", jump: "🦘 Jump", walk: "🚶 Walks to and fro", fly: "🪽 Floats", bite: "🦷 Bites", glow: "✨ Sparkles", big: "🐘 Giant", spin: "🌀 Spins" };
    const PRE = [["🐸 Hopps", ["sprite", "body", "keys", "jump"]], ["🟣 Slime", ["sprite", "body", "walk", "bite"]], ["👻 Ghost", ["sprite", "fly", "walk", "bite"]], ["⭐ Star", ["sprite", "spin", "glow"]], ["🤪 Surprise", null]];
    const LOOK = ["frog", "slime", "ghost", "star", "crate"];
    el.innerHTML = `${chips("pre", PRE.map((p) => p[0]))}<div class="cols"><div data-g></div><div>${toggles(T, PRE[0][1])}<div class="mono" data-code></div></div></div><div class="say"></div>`;
    const P = (GE.P = GE.P || {}); P.compose = { look: "frog" };
    const G = H.game(q("[data-g]", el), "_compose", { keys: "◀ ▶ and space", code: `
      const C = GE.P.compose; sky("#8fd0ff", "#e6f8ff"); world.gravity = 800;
      map(["....................","....................","....................","....................","....................","....................","....................","....................","B..................B","B.....B............B","####################"]);
      const e = add(C.sprite ? C.look : "box", 130, C.body ? 120 : 92, { body: !!(C.body || C.walk), gravity: C.body ? 1 : 0, scale: C.big ? 2.2 : 1, color: "rgba(0,0,0,.12)" });
      if (C.big) { e.w *= 2; e.h *= 2; e.y -= 14; }
      const prey = C.bite ? [200, 250].map((x) => add("bird", x, 60, { vx: 20 })) : [];
      let dir = 1;
      update((dt) => {
        if (C.keys) { e.vx = ((key("right")?1:0) - (key("left")?1:0)) * 90; if (!C.body && !C.fly) e.vy = ((key("down")?1:0) - (key("up")?1:0)) * 60; }
        else if (C.walk) { if (e.wall) dir = -e.wall; if (!C.body && (e.x < 20 || e.x > 300)) dir = e.x < 20 ? 1 : -1; e.vx = dir * 35; }
        if (e.vx) e.flip = e.vx < 0;
        if (C.jump) { if (C.keys ? pressed("jump") : Math.random() < 0.02) { if (e.ground || C.fly) { e.vy = -290; sound("jump"); } } }
        if (C.fly && !C.body) e.vy = Math.sin(world.time * 3) * 22;
        if (C.fly && C.body && e.y > 70) e.vy -= 1300 * dt;
        if (C.spin) e.angle += dt * 4;
        if (C.glow && Math.random() < 0.3) burst(e.x + rand(-10, 10), e.y + rand(-8, 8), ["#ffd21f", "#fff"], 1, 20);
        for (const b of prey) { if (b.dead) continue; b.y = 70 + Math.sin(world.time * 2 + b.x * 0.02) * 40; if (b.x > 300) b.vx = -20; if (b.x < 20) b.vx = 20; b.flip = b.vx < 0; if (overlap(e, b)) { b.die(); e.say("Yum!"); sound("hit"); burst(b.x, b.y, "#ff5c9d"); after(2.5, () => prey.push(add("bird", rand(40, 280), 60, { vx: 20 }))); } }
      });` });
    const S = onToggles(el, (s) => {
      const on = Object.keys(T).filter((k) => s[k]); Object.assign(P.compose, s);
      q("[data-code]", el).innerHTML = `creature = [${on.length ? "<br>" + on.map((k) => "&nbsp;&nbsp;" + T[k]).join(",<br>") + "<br>" : ""}]`;
      const m = !on.length ? ["bad", "An empty thing. It exists, it has a place… and that's all."] : !s.sprite && on.length ? ["warn", "It works, but nobody can see it. In real games that's how invisible trigger zones are made."] : s.keys && s.walk ? ["warn", "Two bosses: your keys and its own brain. The keys win here. In a real engine you'd get a wobbly mess."] : s.fly && s.body ? ["", "Gravity pulls down, wings push up. Two components that know nothing of each other, and the result looks alive."] : s.bite ? ["", "🦷 It eats the birds. You didn't write a “BitingFlyingThing”, you just plugged in teeth."] : ["good", `${on.length} components, 0 lines of code.`];
      say(q(":scope > .say", el), ...m); const was = G && G.running; if (G) { G.load(GE.EX._compose.code); if (was) G.play(); }
    });
    onChips(el, "pre", (i) => { const list = PRE[i][1] || Object.keys(T).filter(() => Math.random() < 0.45).concat("sprite"); P.compose.look = LOOK[i]; Object.keys(T).forEach((k) => S._set(k, list.includes(k))); q("[data-t]", el).click(); q("[data-t]", el).click(); });
  };

  /* ---------- cache: trays for the processor ---------- */
  L.cache = (el) => {
    el.innerHTML = `${chips("m", ["🧺 Objects, scattered anywhere", "📏 ECS: positions in one row"])}${btns({ go: ["▶ Move 24 slimes", "accent"] })}<canvas class="free pany"></canvas><div class="kv"></div><div class="say"></div>`;
    const C = canvas(q("canvas", el), 236), N = 24, COL = 16; let mode = 0, pos, i = -1, tray = -1, trips = 0, hits = 0, wait = 0;
    const lay = () => { const all = [...Array(128).keys()]; pos = []; if (mode) pos = all.slice(8, 8 + N); else for (let k = 0; k < N; k++) pos.push(all.splice(Math.floor(Math.random() * all.length), 1)[0]); i = -1; tray = -1; trips = hits = 0; show(); };
    const show = () => { const ns = trips * 100 + hits * 1; q(".kv", el).innerHTML = kv([["trips to far memory", trips, "pink"], ["found on the tray", hits, "green"], ["time", fmt(ns) + " ns", "yellow"]]); };
    const start = () => { i = 0; tray = -1; trips = hits = 0; wait = 0; say(q(".say", el), "", "The processor never fetches a single number. It always takes a whole tray (64 bytes, here 8 boxes)."); };
    onChips(el, "m", (k) => { mode = k; lay(); start(); }); on(el, { go: () => { lay(); start(); } }); lay();
    say(q(".say", el), "", "Green boxes = positions of slimes. Grey = names, pictures, health and other stuff nobody needs right now.");
    loop(el, (dt) => {
      const { g, w, h } = C.begin(K.night), cw = (w - 20) / COL, ch = 22;
      if (i >= 0 && i < N) { wait -= dt; if (wait <= 0) { const t = Math.floor(pos[i] / 8); if (t !== tray) { tray = t; trips++; wait = 0.28; } else { hits++; wait = 0.05; } i++; show(); if (i === N) { say(q(".say", el), mode ? "good" : "warn", mode ? `⚡ ${trips} trips. Everything useful was already lying on the tray.` : `🥵 ${trips} trips for ${N} slimes. Each time a tray full of things you don't need. Now try the ECS row.`); } } }
      for (let k = 0; k < 128; k++) { const x = 10 + (k % COL) * cw, y = 10 + Math.floor(k / COL) * ch, s = pos.indexOf(k); g.fillStyle = s >= 0 ? (s < i ? "#2c8f3c" : K.green) : "#3a2f7a"; g.fillRect(x + 1, y + 1, cw - 2, ch - 4); }
      if (tray >= 0) { const x = 10 + (tray % 2) * 8 * cw, y = 10 + Math.floor(tray / 2) * ch; g.strokeStyle = K.yellow; g.lineWidth = 3; g.strokeRect(x, y, cw * 8, ch - 2); }
      txt(g, tray >= 0 ? "🧠 on the tray now:" : "🧠 processor is waiting", 10, h - 30, 15, K.yellow); if (tray >= 0) for (let k = 0; k < 8; k++) { g.fillStyle = pos.includes(tray * 8 + k) ? K.green : "#3a2f7a"; g.fillRect(142 + k * 18, h - 39, 15, 18); }
    });
  };

  /* ---------- fsm ---------- */
  L.fsm = (el) => {
    const S = { idle: ["🧍", "idle", 90, 60], run: ["🏃", "run", 290, 60], jump: ["⬆️", "jump", 90, 190], fall: ["⬇️", "fall", 290, 190], hurt: ["🤕", "hurt", 190, 125] };
    const D = [["idle", "stick", "run"], ["run", "letgo", "idle"], ["idle", "press", "jump"], ["run", "press", "jump"], ["jump", "top", "fall"], ["run", "edge", "fall"], ["fall", "land", "idle"], ["idle", "ouch", "hurt"], ["run", "ouch", "hurt"], ["jump", "ouch", "hurt"], ["fall", "ouch", "hurt"], ["hurt", "timer", "idle"]];
    const E = { stick: "🕹️ stick moved", letgo: "🖐️ stick let go", press: "Ⓐ jump pressed", top: "🪶 speed points down", edge: "🕳️ no ground", land: "🛬 landed", ouch: "💥 hit", timer: "⏰ 0.5 s are over" };
    const LINES = { idle: "Standing around. Blinks now and then.", run: "Legs go round. Dust behind him.", jump: "Arms up! Can't be started a second time up here.", fall: "Legs apart, waiting for the ground.", hurt: "Blinks red, and can't do anything for half a second." };
    el.innerHTML = `<div class="cols"><div><svg viewBox="0 0 380 250" class="sketch" role="img" aria-label="State machine"></svg></div><div><canvas class="free pany"></canvas><div class="pick" style="grid-template-columns:repeat(auto-fit,minmax(135px,1fr))">${Object.entries(E).map(([k, t]) => `<button type="button" data-e="${k}">${t}</button>`).join("")}</div></div></div><div class="say"></div><div class="trk"></div>`;
    let s = "idle", last = null, t = 0; const C = canvas(q("canvas", el), 120), svg = q("svg", el);
    const paint = () => {
      const seen = new Set();
      svg.innerHTML = D.map(([a, e, b]) => { const A = S[a], B = S[b], dx = B[2] - A[2], dy = B[3] - A[3], l = Math.hypot(dx, dy), ux = dx / l, uy = dy / l, off = 9, px = -uy * off, py = ux * off, k = a + b; if (seen.has(k)) return ""; seen.add(k); const hot = last && last[0] === a && last[2] === b; return `<path d="M${A[2] + ux * 42 + px} ${A[3] + uy * 30 + py} L${B[2] - ux * 46 + px} ${B[3] - uy * 34 + py}" class="${hot ? "ink s-accent" : a === s ? "ink" : "thin"}" marker-end="url(#${hot ? "arrA" : "arr"})" style="opacity:${a === s || hot ? 1 : 0.35}"/>`; }).join("") +
        Object.entries(S).map(([k, v]) => `<g><rect x="${v[2] - 42}" y="${v[3] - 26}" width="84" height="52" rx="14" class="ink ${k === s ? "f-yellow" : "f-card"}"/><text x="${v[2]}" y="${v[3] + 6}" text-anchor="middle" class="${k === s ? "on-n" : ""}">${v[0]} ${v[1]}</text></g>`).join("");
      qa("[data-e]", el).forEach((b) => { const ok = D.some((d) => d[0] === s && d[1] === b.dataset.e); b.style.opacity = ok ? 1 : 0.45; });
    };
    el.addEventListener("click", (ev) => {
      const b = ev.target.closest("[data-e]"); if (!b) return; const d = D.find((x) => x[0] === s && x[1] === b.dataset.e);
      if (!d) { last = null; paint(); return say(q(".say", el), "bad", `🚪 No such door in <b>${s}</b>. “${E[b.dataset.e]}” is simply ignored. That's the beauty: ${b.dataset.e === "press" && (s === "jump" || s === "fall") ? "no accidental jump in mid-air!" : "no strange mixtures."}`); }
      last = d; s = d[2]; t = 0; paint(); say(q(".say", el), "good", `<b>${d[0]} → ${s}</b>. ${LINES[s]}`); q(".trk", el).insertAdjacentHTML("beforeend", `<span>${S[s][0]} ${s}</span>`); if (q(".trk", el).children.length > 9) q(".trk", el).firstChild.remove();
    });
    paint(); say(q(".say", el), "", "He's <b>idle</b>. Bright buttons are open doors."); q(".trk", el).innerHTML = "<span>🧍 idle</span>";
    let y = 0, gx = 0;
    loop(el, (dt, now) => { t += dt; const { g, w, h } = C.begin(K.sky); const ty = s === "jump" ? 52 : s === "fall" ? 34 : 0; y = lerp(y, ty + (s === "jump" || s === "fall" ? Math.sin(now * 4) * 3 : 0), 1 - Math.exp(-8 * dt)); if (s === "run") gx += dt * 120; g.fillStyle = K.grass; g.fillRect(0, h - 16, w, 16); g.fillStyle = "#2fa53a"; for (let i = -1; i < w / 40 + 1; i++) g.fillRect(i * 40 - (gx % 40) + 10, h - 16, 14, 5); const bob = s === "run" ? Math.abs(Math.sin(now * 14)) * 5 : 0; pic(g, s === "jump" || s === "fall" ? "frogjump" : "frog", w / 2, h - 16 - y - bob, 3.2, { foot: 1, sy: s === "idle" ? 1 + Math.sin(now * 3) * 0.04 : 1, alpha: s === "hurt" && Math.sin(now * 30) > 0 ? 0.3 : 1, a: s === "run" ? 0.12 : s === "hurt" ? -0.3 : 0 }); });
  };

  /* ---------- vectors ---------- */
  L.vectors = (el) => {
    el.innerHTML = `<canvas class="free"></canvas><div class="kv"></div>${range("fov", "👀 Field of view", 20, 180, 90)}<div class="say"></div>`;
    const C = canvas(q("canvas", el), 300); let a = { x: 3, y: 1 }, b = { x: 2, y: 3 }, sel = null, fov = 90, U = 30;
    const paint = () => {
      const { g, w, h } = C.begin(K.night), ox = Math.round(w * 0.42), oy = 190, P = (v) => [ox + v.x * U, oy - v.y * U]; U = Math.min(34, w / 12);
      g.strokeStyle = "#2f2668"; g.lineWidth = 1; for (let x = ox % U; x < w; x += U) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); } for (let y = oy % U; y < h; y += U) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
      const la = Math.hypot(a.x, a.y) || 1e-9, lb = Math.hypot(b.x, b.y) || 1e-9, dot = a.x * b.x + a.y * b.y, n = clamp(dot / la / lb, -1, 1), ang = (Math.acos(n) * 180) / Math.PI, sees = ang <= fov / 2, aa = Math.atan2(-a.y, a.x), f = (fov * Math.PI) / 360;
      g.fillStyle = sees ? "rgba(87,217,74,.25)" : "rgba(255,210,31,.16)"; g.beginPath(); g.moveTo(ox, oy); g.arc(ox, oy, 400, aa - f, aa + f); g.fill();
      const s = { x: a.x + b.x, y: a.y + b.y }; g.setLineDash([5, 5]); arrow(g, ...P(a), ...P(s), "rgba(255,92,157,.6)", 2); arrow(g, ox, oy, ...P(s), K.white, 3); g.setLineDash([]);
      arrow(g, ox, oy, ...P(a), K.yellow, 5); arrow(g, ox, oy, ...P(b), K.pink, 5); pic(g, "frog", ox, oy, 2.2); pic(g, "slime", ...P(b), 2); [[a, K.yellow, "look"], [b, K.pink, "to the slime"]].forEach(([v, c, t]) => { const [x, y] = P(v); g.fillStyle = c; g.globalAlpha = 0.35; g.beginPath(); g.arc(x, y, 17, 0, 7); g.fill(); g.globalAlpha = 1; txt(g, t, x, y - 25, 15, c, "center"); }); txt(g, "a + b", P(s)[0], P(s)[1] - 12, 14, "#fff", "center");
      q(".kv", el).innerHTML = kv([["a (look)", `(${fmt(a.x)}, ${fmt(a.y)})`, "yellow"], ["b (to slime)", `(${fmt(b.x)}, ${fmt(b.y)})`, "pink"], ["length of b", fmt(lb, 2), "blue"], ["dot (length 1 each)", fmt(n, 2), "purple"], ["angle", fmt(ang, 0) + "°", "green"]]);
      say(q(".say", el), sees ? "good" : "", sees ? `👀 <b>Seen!</b> ${fmt(ang, 0)}° is inside half of the field of view (${fmt(fov / 2, 0)}°).` : n < 0 ? `The dot product is <b>negative</b>: the slime is <b>behind</b> the frog. One multiplication, and you know.` : `Not seen. ${fmt(ang, 0)}° is outside.`);
    };
    const set = (p) => { const ox = Math.round(C.w * 0.42), v = { x: Math.round(((p.x - ox) / U) * 2) / 2, y: Math.round(((190 - p.y) / U) * 2) / 2 }; if (!v.x && !v.y) return; if (sel === "a") a = v; else b = v; paint(); };
    drag(q("canvas", el), { down: (p) => { const ox = Math.round(C.w * 0.42), d = (v) => Math.hypot(p.x - ox - v.x * U, p.y - 190 + v.y * U); if (Math.min(d(a), d(b)) > 60) return false; sel = d(a) < d(b) ? "a" : "b"; set(p); }, move: (p, o) => o && set(p) });
    ranges(el, (v, out) => { fov = v.fov; out("fov", fov + "°"); paint(); }); new ResizeObserver(paint).observe(el);
  };

  /* ---------- transforms: order matters ---------- */
  L.transforms = (el) => {
    el.innerHTML = `<div class="cols"><div><canvas class="free pany"></canvas></div><div>${chips("o", ["🔄 turn, then 👣 walk", "👣 walk, then 🔄 turn"])}${range("r", "🔄 Turn", 0, 360, 60, 5)}${range("d", "👣 Walk", 0, 6, 4, 0.5)}${range("s", "📏 Size", 0.5, 2.5, 1, 0.1)}${btns({ go: ["▶ Show the steps", "accent"] })}<div class="mono"></div></div></div><div class="say"></div>`;
    const C = canvas(q("canvas", el), 300); let o = 0, v = {}, t = 2;
    const txtOut = () => { const A = [`rotate(${v.r}°)`, `move(${v.d}, 0)`]; if (o) A.reverse(); q(".mono", el).innerHTML = `frog = scale(${v.s})<br><b>1.</b> ${A[0]}<br><b>2.</b> ${A[1]}`; say(q(".say", el), "", o ? "He walks first and then turns <b>on the spot</b>. His place doesn't depend on the angle." : "He turns first, and then walks <b>in his new direction</b>. Turn the slider: he circles around the middle like a planet."); };
    ranges(el, (x, out) => { v = x; out("r", x.r + "°"); out("d", fmt(x.d)); out("s", "× " + fmt(x.s)); txtOut(); t = 2; }); onChips(el, "o", (i) => { o = i; t = 0; txtOut(); }); on(el, { go: () => (t = 0) });
    loop(el, (dt) => {
      t = Math.min(2, t + dt * 0.9); const { g, w, h } = C.begin(K.night), U = Math.min(26, w / 14), cx = w / 2, cy = h / 2, e = (k) => { k = clamp(k, 0, 1); return k * k * (3 - 2 * k); };
      g.strokeStyle = "#2f2668"; g.lineWidth = 1; for (let i = -12; i <= 12; i++) { g.beginPath(); g.moveTo(cx + i * U, 0); g.lineTo(cx + i * U, h); g.moveTo(0, cy + i * U); g.lineTo(w, cy + i * U); g.stroke(); }
      const a = (v.r * Math.PI) / 180, st = (k) => { const r = a * e(o ? k - 1 : k), d = v.d * e(o ? k : k - 1); return o ? { x: d, y: 0, r } : { x: Math.cos(r) * d, y: Math.sin(r) * d, r }; };
      g.setLineDash([4, 5]); g.strokeStyle = "rgba(255,210,31,.6)"; g.lineWidth = 2; g.beginPath(); for (let k = 0; k <= t; k += 0.05) { const p = st(k); g.lineTo(cx + p.x * U, cy + p.y * U); } g.stroke(); g.setLineDash([]);
      pic(g, "frog", cx, cy, 2 * v.s, { alpha: 0.25 }); const p = st(t), x = cx + p.x * U, y = cy + p.y * U; pic(g, "frog", x, y, 2 * v.s, { a: p.r }); arrow(g, x, y, x + Math.cos(p.r) * 44 * v.s, y + Math.sin(p.r) * 44 * v.s, K.red, 3); arrow(g, x, y, x - Math.sin(p.r) * 44 * v.s, y + Math.cos(p.r) * 44 * v.s, K.green, 3); g.fillStyle = "#fff"; g.beginPath(); g.arc(cx, cy, 4, 0, 7); g.fill();
    });
  };

  /* ---------- easing ---------- */
  const EASE = { linear: (k) => k, "ease in": (k) => k * k * k, "ease out": (k) => 1 - (1 - k) ** 3, "ease in-out": (k) => (k < 0.5 ? 4 * k ** 3 : 1 - (-2 * k + 2) ** 3 / 2), back: (k) => 1 + 2.7 * (k - 1) ** 3 + 1.7 * (k - 1) ** 2, bounce: (k) => { const n = 7.5625, d = 2.75; return k < 1 / d ? n * k * k : k < 2 / d ? n * (k -= 1.5 / d) * k + 0.75 : k < 2.5 / d ? n * (k -= 2.25 / d) * k + 0.9375 : n * (k -= 2.625 / d) * k + 0.984375; }, elastic: (k) => (k === 0 || k === 1 ? k : 2 ** (-10 * k) * Math.sin(((k * 10 - 0.75) * 2 * Math.PI) / 3) + 1) };
  H.EASE = EASE;
  L.easing = (el) => {
    const N = Object.keys(EASE), CODE = { linear: "k", "ease in": "k * k * k", "ease out": "1 - (1 - k) ** 3", "ease in-out": "k < .5 ? 4*k**3 : 1 - (-2*k + 2)**3 / 2", back: "1 + 2.7*(k-1)**3 + 1.7*(k-1)**2", bounce: "four small parabolas, one after another", elastic: "2 ** (-10*k) * sin(…) + 1" }, W = { linear: "A conveyor belt. No character at all.", "ease in": "A heavy lorry: slow, slow, then fast. Stops dead.", "ease out": "Reacts at once, lands softly. The best friend of every menu.", "ease in-out": "Like a lift. Calm and polite.", back: "Goes a bit too far and comes back. Cheeky!", bounce: "A ball. Use it sparingly, it gets annoying quickly.", elastic: "A rubber band. Great for rewards." };
    el.innerHTML = `${chips("e", N, 2)}${range("t", "⏱️ Time", 0.2, 2.5, 1, 0.1)}<canvas class="free pany"></canvas><div class="mono"></div><div class="say"></div>`;
    const C = canvas(q("canvas", el), 250); let e = "ease out", T = 1, t = 0;
    const show = () => { q(".mono", el).innerHTML = `k = time / ${fmt(T)};<br>x = lerp(a, b, <b>${esc(CODE[e])}</b>)`; say(q(".say", el), "", `<b>${e}:</b> ${W[e]}`); t = -0.3; };
    onChips(el, "e", (i) => { e = N[i]; show(); }); ranges(el, (v, out) => { T = v.t; out("t", fmt(T) + " s"); show(); });
    loop(el, (dt) => {
      t += dt; if (t > T + 0.9) t = -0.3; const { g, w, h } = C.begin(K.night), k = clamp(t / T, 0, 1), f = EASE[e], s = Math.min(130, w * 0.36), x0 = 22, y0 = 170;
      g.strokeStyle = "#4b3f9a"; g.strokeRect(x0, y0 - s, s, s); g.strokeStyle = K.pink; g.lineWidth = 4; g.beginPath(); for (let i = 0; i <= 60; i++) g.lineTo(x0 + (i / 60) * s, y0 - f(i / 60) * s); g.stroke(); g.fillStyle = K.yellow; g.beginPath(); g.arc(x0 + k * s, y0 - f(k) * s, 7, 0, 7); g.fill(); txt(g, "time →", x0 + s / 2, y0 + 14, 13, "#c9c4ff", "center");
      const bx = x0 + s + 46, bw = w - bx - 20; [["position", 34], ["size", 92], ["turn", 150]].forEach(([n, y]) => txt(g, n, bx - 20, y - 22, 13, "#c9c4ff")); g.fillStyle = "#3a2f7a"; g.fillRect(bx - 18, 46, bw + 30, 4); pic(g, "frog", bx + f(k) * (bw - 10), 47, 2, { foot: 1 }); pic(g, "star", bx + bw / 2, 102, Math.max(0, f(k)) * 2.6); pic(g, "key", bx + bw / 2, 162, 2.4, { a: f(k) * Math.PI });
      g.fillStyle = K.grass; g.fillRect(0, h - 30, w, 30); for (let i = 0; i <= 12; i++) { g.fillStyle = "rgba(0,0,0,.35)"; g.beginPath(); g.arc(20 + f(i / 12) * (w - 40), h - 10, 3, 0, 7); g.fill(); } pic(g, "frogjump", 20 + f(k) * (w - 40), h - 18, 2, { foot: 1 });
    });
  };

  /* ---------- noise ---------- */
  function noise2(seed) {
    const r = (x, y) => { let n = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(seed, 1274126177); n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967295; }, s = (k) => k * k * (3 - 2 * k);
    return (x, y) => { const i = Math.floor(x), j = Math.floor(y), u = s(x - i), v = s(y - j); return lerp(lerp(r(i, j), r(i + 1, j), u), lerp(r(i, j + 1), r(i + 1, j + 1), u), v); };
  }
  H.noise2 = noise2;
  L.noise = (el) => {
    el.innerHTML = `${chips("m", ["🗺️ Island map", "⛰️ From the side", "🕳️ Caves", "🌫️ Raw noise"])}<div class="cols"><canvas style="aspect-ratio:16/9"></canvas><div>${range("z", "🔍 Zoom", 2, 20, 7)}${range("o", "🪆 Layers (octaves)", 1, 6, 4)}${range("r", "🪨 Roughness", 0.2, 0.8, 0.5, 0.05)}${range("w", "🌊 Water / cave size", 0.2, 0.8, 0.45, 0.01)}${btns({ seed: ["🎲 New seed", "accent"] })}</div></div><div class="say"></div>`;
    const c = q("canvas", el), g = c.getContext("2d"), W = (c.width = 192), HH = (c.height = 108); let seed = 8472, m = 0, v;
    const paint = () => {
      const n = noise2(seed), f = (x, y) => { let a = 1, s = 0, t = 0, k = 1; for (let i = 0; i < v.o; i++) { s += a * n(x * k + i * 17, y * k + i * 31); t += a; a *= v.r; k *= 2; } return s / t; };
      const im = g.createImageData(W, HH), P = (i, r, gg, b) => { im.data[i * 4] = r; im.data[i * 4 + 1] = gg; im.data[i * 4 + 2] = b; im.data[i * 4 + 3] = 255; };
      for (let x = 0; x < W; x++) { const top = m === 1 ? HH * (1 - f((x / W) * v.z * 1.6, 3) * 0.85) : 0, sea = HH * (1 - v.w * 0.8); for (let y = 0; y < HH; y++) { const i = y * W + x;
        if (m === 1) { if (y >= top) { const d = y - top; d < 3 && top < sea ? P(i, 87, 217, 74) : d < 14 ? P(i, 165, 103, 60) : P(i, 110, 100, 120); if (top < HH * 0.3 && d < 5) P(i, 255, 255, 255); } else if (y >= sea) P(i, 58, 123, 255); else P(i, 150 + y * 0.6, 208 + y * 0.3, 255); continue; }
        let h = f((x / W) * v.z * 1.6, (y / HH) * v.z * 0.9);
        if (m === 3) { P(i, h * 255, h * 255, h * 255); continue; }
        if (m === 2) { h > v.w ? P(i, 70 + h * 60, 52 + h * 40, 90 + h * 60) : P(i, 24, 18, 52); if (h > v.w && h < v.w + 0.02) P(i, 167, 123, 255); continue; }
        const dx = (x / W - 0.5) * 2, dy = (y / HH - 0.5) * 2; h -= (dx * dx + dy * dy) * 0.28; h += 0.12; const q2 = h - v.w; q2 < -0.08 ? P(i, 30, 80, 200) : q2 < 0 ? P(i, 74, 163, 255) : q2 < 0.035 ? P(i, 255, 224, 130) : q2 < 0.16 ? P(i, 87, 217, 74) : q2 < 0.24 ? P(i, 47, 165, 58) : q2 < 0.31 ? P(i, 140, 130, 150) : P(i, 255, 255, 255); } }
      g.putImageData(im, 0, 0); say(q(".say", el), "", `Seed <b>${seed}</b>. ${v.o === 1 ? "One layer: soft hills, a bit boring. Add more layers!" : v.r > 0.65 ? "Very rough: looks like crumbs." : "Big hills + smaller hills + stones. That's called <b>fractal noise</b>."} Give a friend the same four numbers and the seed, and they'll get exactly this world.`);
    };
    ranges(el, (x, out) => { v = x; out("z", "× " + x.z); out("o", x.o); out("r", fmt(x.r, 2)); out("w", fmt(x.w * 100, 0) + " %"); paint(); }); onChips(el, "m", (i) => { m = i; paint(); }); on(el, { seed: () => { seed = Math.floor(Math.random() * 99999); paint(); } });
  };

  /* ---------- tiles ---------- */
  L.tiles = (el) => {
    const P = [["🟩", 1, "ground"], ["🧱", 2, "bricks"], ["🟦", 3, "water"], ["⭐", 4, "star"], ["🌸", 5, "flower"], ["🧽", 0, "nothing"]], W = 24, HH = 11;
    el.innerHTML = `<div class="palette">${P.map((p, i) => `<button type="button" data-p="${p[1]}" class="${i ? "" : "on"}" aria-label="${p[2]}">${p[0]}</button>`).join("")}</div><canvas class="free"></canvas>${toggles({ num: "🔢 Show the numbers", auto: "🪄 Auto-tiling: grass on top" }, ["auto"])}<div class="say"></div>`;
    const C = canvas(q("canvas", el), 220), START = ["........................", "........4...............", ".......222..........4...", "...................222..", "....4...................", "...222.......4..........", "............222.........", "..5..........5..........", "11111111....1111.5...5..", "1111111133331111111111.1", "111111113333111111111111"]; let M = START.map((r) => r.split("").map((c) => (c === "." ? 0 : +c))), cur = 1, S;
    const paint = (now = 0) => {
      const w0 = C.c.clientWidth || 300, s = w0 / W; C.h = s * HH; if (Math.abs(parseFloat(C.c.style.height) - C.h) > 1) C.c.style.height = C.h + "px";
      const g = C.c.getContext("2d"), d = Math.min(2, devicePixelRatio || 1); if (C.c.width !== Math.round(w0 * d) || C.c.height !== Math.round(C.h * d)) { C.c.width = Math.round(w0 * d); C.c.height = Math.round(C.h * d); } g.setTransform(d, 0, 0, d, 0, 0); g.imageSmoothingEnabled = false; g.textBaseline = "middle"; const grd = g.createLinearGradient(0, 0, 0, C.h); grd.addColorStop(0, "#6fb4ff"); grd.addColorStop(1, "#e6f8ff"); g.fillStyle = grd; g.fillRect(0, 0, w0, C.h);
      M.forEach((r, j) => r.forEach((v, i) => { const x = i * s, y = j * s, u = s / 16, up = j ? M[j - 1][i] : 0, R = (c, a, b, e, f) => { g.fillStyle = c; g.fillRect(x + a * u, y + b * u, e * u + 0.4, f * u + 0.4); };
        if (v === 1) { R("#a5673c", 0, 0, 16, 16); R("#8a5230", 3, 9, 3, 2); R("#8a5230", 10, 12, 3, 2); if (!S || !S.auto || up !== 1) { R("#57d94a", 0, 0, 16, 5); R("#2fa53a", 0, 5, 16, 1); } } else if (v === 2) { R("#d9663a", 0, 0, 16, 16); R("#8c3420", 0, 7, 16, 1); R("#8c3420", 0, 15, 16, 1); R("#8c3420", 8, 0, 1, 7); R("#8c3420", 3, 8, 1, 7); R("#8c3420", 12, 8, 1, 7); } else if (v === 3) { R("#3a7bff", 0, 0, 16, 16); if (up !== 3) R("#bfe4ff", 0, Math.round(Math.sin(now * 3 + i) * 1), 16, 2); R("#6fa4ff", (i * 5 + Math.floor(now * 3)) % 12, 8, 4, 1); } else if (v === 4) pic(g, "star", x + s / 2, y + s / 2, (s / 13) * (1 + Math.sin(now * 4 + i) * 0.08)); else if (v === 5) { R("#2fa53a", 7, 8, 2, 8); R("#ff5c9d", 4, 3, 8, 6); R("#ffd21f", 7, 5, 2, 2); }
        if (S && S.num) { g.fillStyle = "rgba(255,255,255,.75)"; g.fillRect(x + 1, y + 1, s - 2, s - 2); g.font = `${Math.max(8, s * 0.6)}px "Fira Code", monospace`; g.textAlign = "center"; g.fillStyle = v ? "#d4145a" : "#b9b4da"; g.fillText(v, x + s / 2, y + s / 2 + 1); } }));
    };
    const put = (p) => { const s = (C.c.clientWidth || 300) / W, i = Math.floor(p.x / s), j = Math.floor(p.y / s); if (M[j] && M[j][i] !== undefined) M[j][i] = cur; };
    drag(C.c, { down: (p) => put(p), move: (p, o) => o && put(p) });
    q(".palette", el).addEventListener("click", (e) => { const b = e.target.closest("[data-p]"); if (!b) return; cur = +b.dataset.p; qa("[data-p]", el).forEach((x) => x.classList.toggle("on", x === b)); });
    S = onToggles(el, (s, k) => { S = s; say(q(".say", el), "", k === "num" && s.num ? `That's all the engine saves: ${W} × ${HH} = <b>${W * HH} small numbers</b>, ${W * HH} bytes. As a picture it would be ${fmt(W * 16 * HH * 16 * 4)} bytes!` : k === "auto" ? (s.auto ? "The engine looks at the neighbours: air above me? Then draw grass." : "Without auto-tiling each block looks the same. Grass inside the hill. Hmm.") : "Pick a tile and draw with your mouse or finger."); });
    loop(el, (dt, now) => paint(now));
  };

  /* ---------- raster ---------- */
  L.raster = (el) => {
    el.innerHTML = `<canvas class="free"></canvas>${toggles({ col: "🌈 Mix corner colours", aa: "🪜 Anti-aliasing (4 samples)", dots: "⚫ Show the test points" }, ["col", "dots"])}${chips("n", ["big squares", "medium", "small"], 0)}<div class="kv"></div><div class="say"></div>`;
    const C = canvas(q("canvas", el), 290); let V = [[0.5, 0.1], [0.88, 0.85], [0.12, 0.7]], COL = [[255, 92, 157], [255, 210, 31], [74, 163, 255]], sel = 0, S = {}, n = 16;
    const paint = () => {
      const { g, w, h } = C.begin(K.night), s = w / n, rows = Math.ceil(h / s), P = V.map((p) => [p[0] * w, p[1] * h]), e = (a, b, x, y) => (b[0] - a[0]) * (y - a[1]) - (b[1] - a[1]) * (x - a[0]), A = e(P[0], P[1], P[2][0], P[2][1]) || 1e-6; let cnt = 0, test = 0;
      for (let j = 0; j < rows; j++) for (let i = 0; i < n; i++) {
        const pts = S.aa ? [[0.25, 0.25], [0.75, 0.25], [0.25, 0.75], [0.75, 0.75]] : [[0.5, 0.5]]; let hit = 0, bw; test += pts.length;
        pts.forEach(([u, v]) => { const x = (i + u) * s, y = (j + v) * s, a = e(P[1], P[2], x, y) / A, b = e(P[2], P[0], x, y) / A, c = 1 - a - b; if (a >= 0 && b >= 0 && c >= 0) { hit++; bw = [a, b, c]; } });
        if (hit) { cnt++; const c = S.col ? [0, 1, 2].map((k) => Math.round(bw[0] * COL[0][k] + bw[1] * COL[1][k] + bw[2] * COL[2][k])) : [87, 217, 74]; g.fillStyle = `rgba(${c},${hit / pts.length})`; g.fillRect(i * s, j * s, s, s); }
        g.strokeStyle = "rgba(255,255,255,.09)"; g.lineWidth = 1; g.strokeRect(i * s, j * s, s, s); if (S.dots && n < 33) { g.fillStyle = hit ? "#1d1b45" : "rgba(255,255,255,.3)"; pts.forEach(([u, v]) => { g.beginPath(); g.arc((i + u) * s, (j + v) * s, n < 20 ? 1.8 : 1.1, 0, 7); g.fill(); }); }
      }
      g.strokeStyle = "#fff"; g.lineWidth = 2; g.beginPath(); P.forEach((p) => g.lineTo(...p)); g.closePath(); g.stroke(); P.forEach((p, i) => { g.fillStyle = `rgb(${COL[i]})`; g.beginPath(); g.arc(...p, 11, 0, 7); g.fill(); g.strokeStyle = "#1d1b45"; g.lineWidth = 3; g.stroke(); });
      q(".kv", el).innerHTML = kv([["questions asked", fmt(test), "blue"], ["squares painted", cnt, "green"], ["in real 4K", "8.3 million squares", "yellow"]]);
      say(q(".say", el), "", S.aa ? "Four questions per square: “2 of 4 points inside → half as strong.” The stairs get softer." : "One question per square: <b>is its middle inside all three edges?</b> That's why the edge looks like a staircase.");
    };
    drag(C.c, { down: (p) => { const d = V.map((v) => Math.hypot(v[0] * C.w - p.x, v[1] * C.h - p.y)); sel = d.indexOf(Math.min(...d)); V[sel] = [clamp(p.x / C.w, 0, 1), clamp(p.y / C.h, 0, 1)]; paint(); }, move: (p, o) => { if (o) { V[sel] = [clamp(p.x / C.w, 0, 1), clamp(p.y / C.h, 0, 1)]; paint(); } } });
    S = onToggles(el, (s) => { S = s; paint(); }); onChips(el, "n", (i) => { n = [16, 32, 80][i]; paint(); }); new ResizeObserver(paint).observe(el);
  };

  /* ---------- WebGL helper ---------- */
  H.gl = (c) => {
    const gl = c.getContext("webgl", { preserveDrawingBuffer: false, antialias: false }); if (!gl) return null;
    const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    const mk = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); return gl.getShaderParameter(o, gl.COMPILE_STATUS) ? o : { err: gl.getShaderInfoLog(o) || "unknown error" }; };
    const vs = mk(gl.VERTEX_SHADER, "attribute vec2 p; varying vec2 uv; void main(){ uv = p * .5 + .5; gl_Position = vec4(p, 0., 1.); }"); let pr = null, loc = {};
    return { gl, use(src) { const f = mk(gl.FRAGMENT_SHADER, src); if (f.err) return f.err; const p = gl.createProgram(); gl.attachShader(p, vs); gl.attachShader(p, f); gl.bindAttribLocation(p, 0, "p"); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) return gl.getProgramInfoLog(p); if (pr) gl.deleteProgram(pr); gl.deleteShader(f); pr = p; loc = {}; gl.useProgram(p); return ""; }, set(k, ...v) { const l = k in loc ? loc[k] : (loc[k] = gl.getUniformLocation(pr, k)); if (l) gl["uniform" + v.length + "f"](l, ...v); }, seti(k, v) { gl.uniform1i(gl.getUniformLocation(pr, k), v); }, draw() { gl.viewport(0, 0, c.width, c.height); gl.drawArrays(gl.TRIANGLES, 0, 3); } };
  };

  /* ---------- shader kitchen ---------- */
  const SH = {
    "💍 Rings": `void main() {
  float d = distance(uv, vec2(0.5));        // how far from the middle?
  float ring = sin(d * 40.0 - time * 4.0);  // try 100.0 instead of 40.0
  vec3 color = mix(vec3(0.1, 0.1, 0.5), vec3(0.4, 1.0, 1.0), ring);
  gl_FragColor = vec4(color, 1.0);
}`,
    "🌈 Rainbow": `void main() {
  vec3 color = 0.5 + 0.5 * cos(time + uv.xyx * 6.0 + vec3(0.0, 2.0, 4.0));
  gl_FragColor = vec4(color, 1.0);
}`,
    "🌅 Retro sun": `void main() {
  vec2 p = (uv - vec2(0.5, 0.55)) * vec2(1.78, 1.0);
  vec3 color = mix(vec3(0.95, 0.35, 0.6), vec3(0.12, 0.06, 0.35), uv.y); // sky

  float sun = step(length(p), 0.3);                       // 1 inside the circle
  float stripes = step(0.0, sin(p.y * 90.0 + time * 2.0) + p.y * 8.0 + 1.0);
  color = mix(color, mix(vec3(1.0, 0.3, 0.5), vec3(1.0, 0.9, 0.3), p.y * 2.0 + 0.5), sun * stripes);

  if (uv.y < 0.3) {                                       // the grid on the floor
    float z = 0.12 / (0.31 - uv.y);
    float x = (uv.x - 0.5) * z * 12.0;
    float line = step(0.9, fract(z * 4.0 + time)) + step(0.93, fract(x));
    color = mix(vec3(0.1, 0.03, 0.25), vec3(0.3, 0.95, 1.0), min(line, 1.0));
  }
  gl_FragColor = vec4(color, 1.0);
}`,
    "🌊 Water": `void main() {
  vec2 p = uv * vec2(10.0, 6.0);
  float wave = 0.0;
  for (int i = 1; i < 6; i++) {
    float f = float(i);
    p += vec2(sin(p.y * 0.9 + time * 0.6 + f), cos(p.x * 0.8 - time * 0.5 + f)) * 0.55;
    wave += sin(p.x + p.y) * 0.5 / f;
  }
  vec3 color = mix(vec3(0.0, 0.25, 0.6), vec3(0.3, 0.95, 0.95), wave + 0.4);
  color += pow(max(wave, 0.0), 4.0) * 1.2;                // sparkles
  gl_FragColor = vec4(color, 1.0);
}`,
    "🔥 Fire": `float random(vec2 p) { return fract(sin(dot(p, vec2(12.9, 78.2))) * 43758.5); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(random(i), random(i + vec2(1, 0)), f.x),
             mix(random(i + vec2(0, 1)), random(i + vec2(1, 1)), f.x), f.y);
}
void main() {
  vec2 p = vec2(uv.x * 8.0, uv.y * 5.0 - time * 2.5);     // the noise flies upwards
  float n = noise(p) * 0.6 + noise(p * 2.3) * 0.4;
  float heat = n + 0.75 - uv.y * 1.5 - abs(uv.x - 0.5) * 1.1;
  vec3 color = vec3(heat * 2.4, heat * heat * 1.9, pow(max(heat, 0.0), 5.0) * 1.5);
  gl_FragColor = vec4(color, 1.0);
}`,
    "🎯 Toon ball": `void main() {
  vec2 p = (uv - 0.5) * vec2(1.78, 1.0) * 2.4;
  vec3 color = mix(vec3(0.7, 0.9, 1.0), vec3(0.4, 0.7, 1.0), uv.y);
  float r = dot(p, p);
  if (r < 1.0) {
    vec3 normal = vec3(p, sqrt(1.0 - r));                 // which way does the surface face?
    vec3 light = normalize(vec3((mouse - 0.5) * 3.0, 0.8)); // move the mouse!
    float bright = dot(normal, light);                    // the old friend from the maths world
    bright = floor(bright * 4.0) / 4.0;                   // only 4 steps = comic look
    color = vec3(0.35, 0.85, 0.3) * (0.45 + 0.6 * bright);
    if (r > 0.9) color = vec3(0.1, 0.1, 0.25);            // outline
  }
  gl_FragColor = vec4(color, 1.0);
}`,
  };
  L.shader = (el) => {
    const N = Object.keys(SH);
    el.innerHTML = `${chips("p", N)}<div class="two"><div><canvas class="free" style="aspect-ratio:16/9"></canvas><div class="say"></div></div><div><div class="ed"><div class="scr"><pre></pre><textarea spellcheck="false" autocapitalize="off" autocomplete="off" autocorrect="off" aria-label="Shader code"></textarea></div></div><div class="err" role="status"></div></div></div>`;
    const c = q("canvas", el); c.width = 640; c.height = 360; const G = H.gl(c), ta = q("textarea", el), pre = q("pre", el), err = q(".err", el); let mouse = [0.2, 0.9], ok = false, tm = 0;
    if (!G) { say(q(".say", el), "bad", "Your browser has WebGL switched off, so there's no picture here."); }
    const go = () => { pre.innerHTML = GE.hl(ta.value, "glsl"); if (!G) return; const e = G.use("precision highp float;\nuniform float time;\nuniform vec2 mouse;\nvarying vec2 uv;\n#line 1\n" + ta.value); err.textContent = e ? "👾 " + e.replace(/ERROR: 0:/g, "line ").split("\n")[0] : ""; ok = !e || ok; };
    const load = (i) => { ta.value = SH[N[i]]; go(); say(q(".say", el), "", `${fmt(640 * 360, 0)} pixels, each one runs this little program by itself, 60 times a second. <code>uv</code> = where am I? <code>time</code> = the clock. <code>mouse</code> = your finger.`); };
    ta.addEventListener("input", go); onChips(el, "p", load); load(0); c.addEventListener("pointermove", (e) => { const r = c.getBoundingClientRect(); mouse = [(e.clientX - r.left) / r.width, 1 - (e.clientY - r.top) / r.height]; });
    loop(c, (dt) => { if (!G || !ok) return; tm += dt; G.set("time", tm); G.set("mouse", ...mouse); G.draw(); });
  };

  /* ---------- post-processing ---------- */
  L.post = (el) => {
    const T = { bloom: "✨ Bloom", tone: "🌞 Tone mapping", grade: "🎨 Colour grading", dof: "📷 Depth of field", vig: "🔲 Vignette", grain: "🎞️ Film grain", ca: "🌈 Colour fringes", crt: "📺 Old TV" };
    el.innerHTML = `<canvas class="free pany" style="aspect-ratio:16/9"></canvas>${toggles(T)}${btns({ all: ["🤯 Everything!"], nice: ["👌 Tasteful", "accent"], none: ["🧽 Off"] })}<div class="say"></div>`;
    const c = q("canvas", el); c.width = 640; c.height = 360; const G = H.gl(c), s = document.createElement("canvas"); s.width = 320; s.height = 180; const g = s.getContext("2d"); let S;
    if (!G) return say(q(".say", el), "bad", "Your browser has WebGL switched off, so there's no picture here.");
    const gl = G.gl, mkTex = () => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); [["MIN_FILTER", gl.LINEAR], ["MAG_FILTER", gl.LINEAR], ["WRAP_S", gl.CLAMP_TO_EDGE], ["WRAP_T", gl.CLAMP_TO_EDGE]].forEach(([k, v]) => gl.texParameteri(gl.TEXTURE_2D, gl["TEXTURE_" + k], v)); return t; }; gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    // bloom: the bright things alone, shrunk again and again = a cheap, soft blur (that's how real engines do it, too)
    const small = [[320, 180], [80, 45], [40, 23], [20, 12], [10, 6]].map(([w, h]) => { const c2 = document.createElement("canvas"); c2.width = w; c2.height = h; return c2; }), tex = [mkTex(), mkTex(), mkTex(), mkTex()];
    const e = G.use(`precision highp float; varying vec2 uv; uniform sampler2D t,b1,b2,b3; uniform float time,bloom,tone,grade,dof,vig,grain,ca,crt;
      vec3 at(vec2 p){ vec3 c = texture2D(t,p).rgb; return c*(1.+.5*smoothstep(.8,1.,min(min(c.r,c.g),c.b*1.25))); }
      vec3 look(vec2 p){ if(dof<.5) return at(p); float r = smoothstep(.05,.42,abs(p.y-.3))*.012; vec3 s=vec3(0.); for(int i=0;i<12;i++){ float a=float(i)*2.4; s+=at(p+vec2(cos(a),sin(a)*1.78)*r*sqrt(float(i)/12.)); } return s/12.; }
      void main(){ vec2 p=uv; if(crt>.5){ vec2 q=p*2.-1.; q*=1.+dot(q,q)*.05; p=q*.5+.5; }
        vec3 c = look(p); if(ca>.5){ vec2 d=(p-.5)*.018; c.r=look(p+d).r; c.b=look(p-d).b; }
        if(bloom>.5) c += texture2D(b1,p).rgb*.45 + texture2D(b2,p).rgb*.6 + texture2D(b3,p).rgb*.75;
        if(tone>.5){ c*=1.15; c=(c*(2.51*c+.03))/(c*(2.43*c+.59)+.14); }
        if(grade>.5){ float l=dot(c,vec3(.3,.6,.1)); c=mix(c,c*mix(vec3(.6,.8,1.35),vec3(1.3,1.02,.72),smoothstep(.1,.75,l)),.8); }
        if(vig>.5) c*=1.-smoothstep(.35,.85,length(uv-.5))*.85;
        if(grain>.5) c+=(fract(sin(dot(floor(uv*vec2(640.,360.))+time,vec2(12.9,78.2)))*43758.5)-.5)*.16;
        if(crt>.5){ c*=.82+.18*sin(uv.y*360.*3.14159); if(p.x<0.||p.x>1.||p.y<0.||p.y>1.) c=vec3(0.); }
        gl_FragColor=vec4(c,1.); }`); if (e) console.error(e);
    const W = { bloom: "Star, lantern and moon glow now. The very bright parts are blurred and added on top.", tone: "Look at the moon and the lantern: before, they were plain white. Now there's structure in the bright parts.", grade: "Cold shadows, warm light. Same picture, different film.", dof: "Only the meadow in the middle is sharp. Your eye goes to the frog by itself.", vig: "Darker corners. Nobody notices it, everybody looks at the middle.", grain: "A bit of noise, like old film. Some love it, some switch it off at once.", ca: "Cheap lenses do this. At the edges, red and blue drift apart.", crt: "Scan lines and a curved screen: Grandpa's television." };
    S = onToggles(el, (s2, k) => { S = s2; const n = Object.keys(T).filter((x) => S[x]).length; say(q(".say", el), n > 5 ? "bad" : "", n > 5 ? "🤢 Too much! Can you still see the frog? Filters are salt, not soup." : k && S[k] ? W[k] : n ? `${n} filter${n > 1 ? "s" : ""} on.` : "The raw picture: correct, but a bit flat."); });
    const all = (l) => { Object.keys(T).forEach((k) => S._set(k, l.includes(k))); say(q(".say", el), l.length > 5 ? "bad" : "good", l.length > 5 ? "🤢 Too much! Can you still see the frog? Filters are salt, not soup." : l.length ? "Bloom, tone mapping, grading, a little vignette: the standard recipe of most games." : "The raw picture: correct, but a bit flat."); };
    on(el, { all: () => all(Object.keys(T)), nice: () => all(["bloom", "tone", "grade", "vig"]), none: () => all([]) });
    loop(el, (dt, now) => {
      const d = g.createLinearGradient(0, 0, 0, 180); d.addColorStop(0, "#1b1464"); d.addColorStop(0.6, "#7a3fc0"); d.addColorStop(1, "#ff8fb0"); g.fillStyle = d; g.fillRect(0, 0, 320, 180); g.fillStyle = "#fffbe0"; g.beginPath(); g.arc(250, 38, 17, 0, 7); g.fill(); g.fillStyle = "#e8e0b0"; g.beginPath(); g.arc(245, 34, 4, 0, 7); g.arc(256, 44, 3, 0, 7); g.fill();
      for (let i = 0; i < 26; i++) { g.fillStyle = Math.sin(now * 2 + i) > 0.6 ? "#fff" : "#c9b8ff"; g.fillRect((i * 47) % 320, (i * 29) % 90, 1, 1); } g.fillStyle = "#4a2a80"; [40, 120, 210, 290].forEach((x, i) => { g.beginPath(); g.arc(x, 150, 40 + i * 6, 0, 7); g.fill(); }); g.fillStyle = "#2f8f4a"; g.fillRect(0, 132, 320, 48); g.fillStyle = "#57d94a"; g.fillRect(0, 132, 320, 5);
      g.fillStyle = "#4a3020"; g.fillRect(70, 92, 4, 42); g.fillStyle = "#1d1b45"; g.fillRect(63, 84, 18, 12); g.fillStyle = "#ffe9a0"; g.fillRect(66, 86, 12, 8); H.pic(g, "star", 200, 84 + Math.sin(now * 2) * 5, 1.5, { a: Math.sin(now) * 0.2 }); H.pic(g, "frog", 150, 133, 2, { foot: 1, sy: 1 + Math.sin(now * 3) * 0.04 }); H.pic(g, "slime", 248, 133, 1.6, { foot: 1 }); H.pic(g, "cloud", (now * 8) % 380 - 30, 30, 1.5); g.fillStyle = "#1f6a35"; for (let i = 0; i < 40; i++) g.fillRect(i * 8 + 2, 166 + (i % 3) * 3, 3, 14);
      const b = small[0].getContext("2d"); b.globalCompositeOperation = "source-over"; b.fillStyle = "#000"; b.fillRect(0, 0, 320, 180); b.fillStyle = "#fff0c0"; b.beginPath(); b.arc(250, 38, 17, 0, 7); b.fill(); b.fillStyle = "#ffb84a"; b.fillRect(63, 84, 18, 12); H.pic(b, "star", 200, 84 + Math.sin(now * 2) * 5, 1.5, { a: Math.sin(now) * 0.2 });
      for (let i = 1; i < 5; i++) { const x = small[i].getContext("2d"); x.imageSmoothingEnabled = true; x.imageSmoothingQuality = "high"; x.drawImage(small[i - 1], 0, 0, small[i].width, small[i].height); }
      [s, small[2], small[3], small[4]].forEach((im, i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, tex[i]); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, im); G.seti(["t", "b1", "b2", "b3"][i], i); }); G.set("time", now % 10); Object.keys(T).forEach((k) => G.set(k, S[k] ? 1 : 0)); G.draw();
    });
  };

  /* ---------- particles ---------- */
  L.particles = (el) => {
    const P = { "🔥 Fire": { n: 120, life: 0.9, v: 90, sp: 25, g: -120, s: 18, c: 0 }, "❄️ Snow": { n: 50, life: 5, v: 20, sp: 180, g: 12, s: 5, c: 1, top: 1 }, "⛲ Fountain": { n: 160, life: 1.7, v: 260, sp: 16, g: 320, s: 6, c: 2 }, "✨ Magic": { n: 90, life: 1.3, v: 70, sp: 180, g: -20, s: 8, c: 3 }, "💨 Smoke": { n: 30, life: 2.6, v: 50, sp: 20, g: -30, s: 34, c: 4 }, "🎉 Confetti": { n: 70, life: 2.4, v: 260, sp: 45, g: 190, s: 9, c: 5 } }, N = Object.keys(P), COL = [["#fff3a0", "#ffb01f", "#ff4d1f", "#5a1a10"], ["#fff", "#e6f4ff", "#d0e8ff", "#bfe0ff"], ["#e8fbff", "#7fd4ff", "#3a8bff", "#2a50d0"], ["#fff", "#ffd21f", "#ff5c9d", "#a77bff"], ["#8a86a8", "#6f6b90", "#56527a", "#3a3660"], ["#ff5c9d", "#ffd21f", "#57d94a", "#4aa3ff"]];
    el.innerHTML = `${chips("p", N)}<div class="cols"><canvas class="free"></canvas><div>${range("n", "🚿 Per second", 5, 600, 120, 5)}${range("life", "⌛ Life", 0.2, 6, 1, 0.1)}${range("v", "🚀 Speed", 0, 400, 90, 5)}${range("sp", "📐 Spread", 0, 180, 25)}${range("g", "🍎 Gravity", -300, 500, 0, 10)}${range("s", "🔵 Size", 2, 50, 10)}${toggles({ add: "💡 Light adds up (additive)", wind: "🌬️ Wind" }, ["add"])}</div></div><div class="say"></div>`;
    const C = canvas(q("canvas", el), 300); let v, S, pi = 0, list = [], acc = 0, em = null;
    const rr = ranges(el, (x, out) => { v = x; out("n", x.n); out("life", fmt(x.life) + " s"); out("v", x.v); out("sp", "± " + x.sp + "°"); out("g", x.g < 0 ? "rises" : x.g); out("s", x.s); const m = x.n * x.life; say(q(".say", el), m > 1200 ? "bad" : "", `<b>${fmt(m, 0)} alive at once</b> (rate × life). ${m > 1200 ? "That's a lot for a CPU. On the GPU a million would be fine ({{ch:gpu}})." : x.s > 25 && x.n > 60 ? "Big and many and see-through: each pixel is painted again and again. That's <b>overdraw</b>, the real price of particles." : "Tap into the picture to move the source."}`); });
    S = onToggles(el, (s) => (S = s)); const load = (i) => { pi = i; Object.entries(P[N[i]]).forEach(([k, x]) => H.setR(el, k, x)); S._set("add", [0, 3].includes(i)); rr(); }; onChips(el, "p", load); load(0);
    drag(C.c, { down: (p) => { em = p; }, move: (p, o) => o && (em = p) });
    loop(el, (dt, now) => {
      const { g, w, h } = C.begin(K.night), top = P[N[pi]].top, e = em || { x: w / 2, y: pi === 3 ? h / 2 : h - 30 }; acc += v.n * dt;
      while (acc > 1) { acc--; if (list.length > 2500) continue; const a = (top ? Math.PI / 2 : -Math.PI / 2) + ((Math.random() * 2 - 1) * v.sp * Math.PI) / 180, s = v.v * (0.5 + Math.random() * 0.7); list.push({ x: top ? Math.random() * w : e.x + (Math.random() - 0.5) * 14, y: top ? -5 : e.y, vx: top ? Math.random() * 20 - 10 : Math.cos(a) * s, vy: Math.sin(a) * s, t: 0, L: v.life * (0.7 + Math.random() * 0.6), r: Math.random(), c: COL[pi] }); }
      g.globalCompositeOperation = S.add ? "lighter" : "source-over"; list = list.filter((p) => (p.t += dt) < p.L); list.forEach((p) => { p.vy += v.g * dt; if (S.wind) p.vx += 120 * dt; if (top) p.vx += Math.sin(now * 2 + p.r * 9) * 20 * dt; p.x += p.vx * dt; p.y += p.vy * dt; const k = p.t / p.L, conf = pi === 5, s = v.s * (pi === 4 ? 0.5 + k : conf || top ? 1 : 1 - k * 0.8); g.globalAlpha = (pi === 4 ? 0.22 : S.add ? 0.55 : 0.9) * (top ? 1 : 1 - k * k); g.fillStyle = conf ? p.c[Math.floor(p.r * 4)] : p.c[Math.min(3, Math.floor(k * 4))]; if (conf) { g.save(); g.translate(p.x, p.y); g.rotate(p.r * 9 + now * 6 * (p.r - 0.5)); g.fillRect(-s / 2, -s / 4, s, s / 2); g.restore(); } else { g.beginPath(); g.arc(p.x, p.y, s / 2, 0, 7); g.fill(); } });
      g.globalCompositeOperation = "source-over"; g.globalAlpha = 1; txt(g, list.length + " particles", 8, 14, 14, "#c9c4ff");
    });
  };

  /* ---------- physics ---------- */
  L.physics = (el) => {
    const PL = [["🌍 Earth", 9.8], ["🌙 Moon", 1.6], ["🪐 Jupiter", 24.8], ["🛸 Space", 0]];
    el.innerHTML = `${chips("p", PL.map((p) => p[0]))}<div class="cols"><canvas class="free"></canvas><div>${range("g", "🍎 Gravity (m/s²)", -5, 30, 9.8, 0.1)}${range("b", "🏀 Bounciness", 0, 1.1, 0.7, 0.05)}${range("d", "💨 Air", 0, 3, 0, 0.1)}${range("hz", "⏱️ Steps per second", 5, 120, 60)}${btns({ push: ["💥 Shove"], clear: ["🧹 Empty"] })}</div></div><div class="say"></div>`;
    const C = canvas(q("canvas", el), 300), N = ["apple", "ball", "star", "crate", "gem"]; let v, B = [], acc = 0;
    const add = (x, y) => { if (B.length > 60) B.shift(); B.push({ x, y, vx: Math.random() * 120 - 60, vy: 0, r: 13, a: 0, n: N[Math.floor(Math.random() * 5)] }); };
    const rr = ranges(el, (x, out) => { v = x; out("g", fmt(x.g)); out("b", fmt(x.b, 2)); out("d", fmt(x.d)); out("hz", x.hz); say(q(".say", el), x.b > 1 ? "bad" : x.hz < 20 ? "warn" : "", x.b > 1 ? "👾 More than 1: each bounce adds energy out of nowhere. Things explode!" : x.hz < 20 ? "🫨 Big steps: things sink into the thin plank or even fall <b>through</b> it. That's <b>tunnelling</b> ({{ch:collision}})." : x.g < 0 ? "Everything falls up. Why not?" : x.g === 0 ? "Without gravity things fly on for ever. Newton's first law." : "Tap the picture to drop something."); });
    onChips(el, "p", (i) => { H.setR(el, "g", PL[i][1]); rr(); }); on(el, { push: () => B.forEach((b) => { b.vx += Math.random() * 600 - 300; b.vy -= 200 + Math.random() * 250; }), clear: () => (B = []) }); drag(C.c, { down: (p) => add(p.x, p.y) });
    C.begin(); for (let i = 0; i < 6; i++) add(30 + (i * C.w) / 7, 20 + i * 12);
    const step = (dt, w, h) => {
      B.forEach((b) => { b.vy += v.g * 40 * dt; const k = Math.exp(-v.d * dt); b.vx *= k; b.vy *= k; b.x += b.vx * dt; b.y += b.vy * dt; b.a += (b.vx / b.r) * dt; const f = h - 14, px = w * 0.3, pw = w * 0.4, py = h * 0.58;
        if (b.y > f - b.r) { b.y = f - b.r; b.vy = Math.abs(b.vy) < 25 ? 0 : -Math.abs(b.vy) * v.b; b.vx *= 0.985; } if (b.y < b.r) { b.y = b.r; b.vy = Math.abs(b.vy) * v.b; } if (b.x < b.r) { b.x = b.r; b.vx = Math.abs(b.vx) * v.b; } if (b.x > w - b.r) { b.x = w - b.r; b.vx = -Math.abs(b.vx) * v.b; }
        if (b.x > px && b.x < px + pw && Math.abs(b.y - py) < b.r) { const s = b.y < py ? -1 : 1; b.y = py + s * b.r; if (b.vy * s < 0) b.vy = Math.abs(b.vy) < 25 ? 0 : -b.vy * v.b; } });
      for (let i = 0; i < B.length; i++) for (let j = i + 1; j < B.length; j++) { const a = B[i], b = B[j], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 0.01, o = a.r + b.r - d; if (o <= 0) continue; const nx = dx / d, ny = dy / d; a.x -= (nx * o) / 2; a.y -= (ny * o) / 2; b.x += (nx * o) / 2; b.y += (ny * o) / 2; const rv = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny; if (rv < 0) { const m = (-(1 + Math.min(1, v.b)) * rv) / 2; a.vx -= nx * m; a.vy -= ny * m; b.vx += nx * m; b.vy += ny * m; } }
      B.forEach((b) => { b.vx = clamp(b.vx, -3000, 3000); b.vy = clamp(b.vy, -3000, 3000); });
    };
    loop(el, (dt) => { const { g, w, h } = C.begin(v.g > 15 ? "#5a3a2a" : v.g < 1 ? "#0d0a24" : v.g < 4 ? "#2c2a4a" : "#8fd0ff"); acc += dt; const s = 1 / v.hz; while (acc >= s) { acc -= s; step(s, w, h); } g.fillStyle = v.g < 4 ? "#8a86a8" : K.grass; g.fillRect(0, h - 14, w, 14); g.fillStyle = "#e0a05a"; g.fillRect(w * 0.3, h * 0.58 - 2, w * 0.4, 4); B.forEach((b) => { if (b.n === "ball") { g.fillStyle = K.pink; g.beginPath(); g.arc(b.x, b.y, b.r, 0, 7); g.fill(); g.strokeStyle = K.ink; g.stroke(); g.beginPath(); g.moveTo(b.x, b.y); g.lineTo(b.x + Math.cos(b.a) * b.r, b.y + Math.sin(b.a) * b.r); g.stroke(); } else pic(g, b.n, b.x, b.y, 2, { a: b.a }); }); });
  };

  /* ---------- collide ---------- */
  L.collide = (el) => {
    el.innerHTML = `${chips("m", ["⚪⚪ Circle · circle", "🟦🟦 Box · box", "⚪🟦 Circle · box", "➡️⚪ Ray · circle"])}<canvas class="free"></canvas><div class="mono"></div><div class="say"></div>`;
    const C = canvas(q("canvas", el), 260); let m = 0, A = { x: 0.3, y: 0.45 }, B = { x: 0.62, y: 0.55 }, sel = null;
    const paint = () => {
      const { g, w, h } = C.begin(K.night), a = { x: A.x * w, y: A.y * h }, b = { x: B.x * w, y: B.y * h }, f = (n) => fmt(n, 0), R1 = 46, R2 = 34, W1 = 100, H1 = 74, W2 = 76, H2 = 96; let hit, code; g.lineWidth = 3;
      const circ = (p, r, c) => { g.fillStyle = c; g.globalAlpha = 0.6; g.beginPath(); g.arc(p.x, p.y, r, 0, 7); g.fill(); g.globalAlpha = 1; g.strokeStyle = "#fff"; g.stroke(); }, box = (p, W, HH, c) => { g.fillStyle = c; g.globalAlpha = 0.6; g.fillRect(p.x - W / 2, p.y - HH / 2, W, HH); g.globalAlpha = 1; g.strokeStyle = "#fff"; g.strokeRect(p.x - W / 2, p.y - HH / 2, W, HH); };
      if (m === 0) { const dx = b.x - a.x, dy = b.y - a.y, d2 = dx * dx + dy * dy, r = R1 + R2; hit = d2 < r * r; circ(a, R1, hit ? K.red : K.teal); circ(b, R2, hit ? K.red : K.yellow); g.setLineDash([5, 5]); g.beginPath(); g.moveTo(a.x, a.y); g.lineTo(b.x, b.y); g.stroke(); g.setLineDash([]); code = `dx² + dy² &lt; (r₁ + r₂)²<br>${f(dx)}² + ${f(dy)}² = <b>${f(d2)}</b> ${hit ? "&lt;" : "≥"} ${f(r * r)}`; }
      else if (m === 1) { const ox = (W1 + W2) / 2 - Math.abs(a.x - b.x), oy = (H1 + H2) / 2 - Math.abs(a.y - b.y); hit = ox > 0 && oy > 0; box(a, W1, H1, hit ? K.red : K.teal); box(b, W2, H2, hit ? K.red : K.yellow); g.lineWidth = 7; g.globalAlpha = 0.8; [[a, W1, H1, K.teal, 0], [b, W2, H2, K.yellow, 8]].forEach(([p, W, HH, c, o]) => { g.strokeStyle = c; g.beginPath(); g.moveTo(p.x - W / 2, h - 18 + o); g.lineTo(p.x + W / 2, h - 18 + o); g.moveTo(10 + o, p.y - HH / 2); g.lineTo(10 + o, p.y + HH / 2); g.stroke(); }); g.globalAlpha = 1; code = `shadows overlap on x: <b class="${ox > 0 ? "g" : "r"}">${ox > 0 ? "yes, " + f(ox) + " px" : "no"}</b><br>shadows overlap on y: <b class="${oy > 0 ? "g" : "r"}">${oy > 0 ? "yes, " + f(oy) + " px" : "no"}</b>`; if (hit) code += `<br>push out along ${ox < oy ? "x" : "y"} (the shorter way)`; }
      else if (m === 2) { const n = { x: clamp(a.x, b.x - W2 / 2, b.x + W2 / 2), y: clamp(a.y, b.y - H2 / 2, b.y + H2 / 2) }, d = Math.hypot(a.x - n.x, a.y - n.y); hit = d < R1; circ(a, R1, hit ? K.red : K.teal); box(b, W2, H2, hit ? K.red : K.yellow); g.setLineDash([5, 5]); g.beginPath(); g.moveTo(a.x, a.y); g.lineTo(n.x, n.y); g.stroke(); g.setLineDash([]); g.fillStyle = "#fff"; g.beginPath(); g.arc(n.x, n.y, 6, 0, 7); g.fill(); code = `nearest = clamp(circle, box)   // the white dot<br>distance <b>${f(d)}</b> ${hit ? "&lt;" : "≥"} radius ${R1}`; }
      else { const o = { x: 20, y: h / 2 }, dx = a.x - o.x, dy = a.y - o.y, l = Math.hypot(dx, dy) || 1, ux = dx / l, uy = dy / l, cx = b.x - o.x, cy = b.y - o.y, t = cx * ux + cy * uy, d2 = cx * cx + cy * cy - t * t; hit = t > 0 && d2 < R1 * R1; const th = t - Math.sqrt(Math.max(0, R1 * R1 - d2)), end = hit ? th : 900; circ(b, R1, hit ? K.red : K.yellow); arrow(g, o.x, o.y, o.x + ux * Math.min(end, 900), o.y + uy * Math.min(end, 900), K.teal, 4); g.fillStyle = K.teal; g.beginPath(); g.arc(a.x, a.y, 10, 0, 7); g.fill(); pic(g, "frog", o.x, o.y, 2); if (hit) { g.fillStyle = "#fff"; g.beginPath(); g.arc(o.x + ux * th, o.y + uy * th, 7, 0, 7); g.fill(); } code = `dot(toCircle, direction) = <b>${f(t)}</b>   // how far along?<br>missed by ${f(Math.sqrt(Math.max(0, d2)))} ${hit ? "&lt;" : "≥"} radius ${R1}${hit ? `<br>hit after <b>${f(th)} px</b>` : ""}`; }
      q(".mono", el).innerHTML = code; say(q(".say", el), hit ? "bad" : "good", hit ? "💥 They touch!" : "😌 No contact. Drag the shapes."); };
    drag(C.c, { down: (p) => { const d = (o) => Math.hypot(o.x * C.w - p.x, o.y * C.h - p.y); sel = d(A) < d(B) ? A : B; sel.x = p.x / C.w; sel.y = p.y / C.h; paint(); }, move: (p, o) => { if (o) { sel.x = clamp(p.x / C.w, 0, 1); sel.y = clamp(p.y / C.h, 0, 1); paint(); } } });
    onChips(el, "m", (i) => { m = i; paint(); }); new ResizeObserver(paint).observe(el); paint();
  };

  /* ---------- quadtree ---------- */
  L.quadtree = (el) => {
    el.innerHTML = `${chips("m", ["😵 Everybody with everybody", "🏁 Grid", "🌳 Quadtree"], 2)}<canvas class="free"></canvas>${btns({ add: ["➕ 50 slimes", "accent"], crowd: ["🎂 Cake in the corner!"], clear: ["🧹 Empty"] })}<div class="kv"></div><div class="say"></div>`;
    const C = canvas(q("canvas", el), 300); let m = 2, B = [], cake = 0, tick = 0; const add = (x, y) => { if (B.length < 900) B.push({ x, y, vx: Math.random() * 50 - 25, vy: Math.random() * 50 - 25 }); };
    C.begin(); for (let i = 0; i < 60; i++) add(Math.random() * C.w, Math.random() * 300);
    onChips(el, "m", (i) => { m = i; tick = 0; }); on(el, { add: () => { for (let i = 0; i < 50; i++) add(Math.random() * C.w, Math.random() * C.h); }, crowd: () => (cake = 3), clear: () => (B = []) }); drag(C.c, { down: (p) => { for (let i = 0; i < 4; i++) add(p.x + Math.random() * 10, p.y + Math.random() * 10); }, move: (p, o) => o && add(p.x, p.y) });
    loop(el, (dt) => {
      const { g, w, h } = C.begin(K.night); cake = Math.max(0, cake - dt); B.forEach((b) => { if (cake) { b.vx += (w - 60 - b.x) * dt * 2; b.vy += (60 - b.y) * dt * 2; b.vx *= 0.98; b.vy *= 0.98; } b.x += b.vx * dt; b.y += b.vy * dt; if (b.x < 4 || b.x > w - 4) { b.x = clamp(b.x, 4, w - 4); b.vx *= -1; } if (b.y < 4 || b.y > h - 4) { b.y = clamp(b.y, 4, h - 4); b.vy *= -1; } b.hot = false; });
      let chk = 0; const R = 9, pair = (a, b) => { chk++; if (Math.abs(a.x - b.x) < R && Math.abs(a.y - b.y) < R) a.hot = b.hot = true; }; g.lineWidth = 1; g.strokeStyle = "rgba(39,211,200,.6)";
      if (m === 0) for (let i = 0; i < B.length; i++) for (let j = i + 1; j < B.length; j++) pair(B[i], B[j]);
      else if (m === 1) { const s = 40, M = new Map(); for (let x = 0; x < w; x += s) g.strokeRect(x, -1, s, h + 2); for (let y = 0; y < h; y += s) g.strokeRect(-1, y, w + 2, s); B.forEach((b) => { const i = Math.floor(b.x / s), j = Math.floor(b.y / s); for (const [di, dj] of [[0, 0], [-1, 0], [0, -1], [-1, -1], [1, -1]]) (M.get(i + di + "," + (j + dj)) || []).forEach((o) => pair(b, o)); const k = i + "," + j; M.has(k) ? M.get(k).push(b) : M.set(k, [b]); [[1, 0], [0, 1], [1, 1], [-1, 1]].forEach(([di, dj]) => (M.get(i + di + "," + (j + dj)) || []).forEach((o) => pair(b, o))); }); }
      else { const T = (x, y, W, HH, L, d) => { g.strokeRect(x, y, W, HH); if (L.length <= 4 || d > 6) { for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) pair(L[i], L[j]); return; } const a = W / 2, b = HH / 2; [[x, y], [x + a, y], [x, y + b], [x + a, y + b]].forEach(([X, Y]) => T(X, Y, a, b, L.filter((o) => o.x > X - R / 2 && o.x < X + a + R / 2 && o.y > Y - R / 2 && o.y < Y + b + R / 2), d + 1)); }; T(0, 0, w, h, B, 0); }
      B.forEach((b) => { g.fillStyle = b.hot ? K.yellow : K.purple; g.fillRect(b.x - 4, b.y - 3, 8, 7); }); if (cake) { g.font = "34px serif"; g.textAlign = "center"; g.fillText("🎂", w - 60, 60); }
      if (tick++ % 15 === 0) { const n = B.length, all = (n * (n - 1)) / 2; q(".kv", el).innerHTML = kv([["slimes", n, "purple"], ["all pairs", fmt(all, 0), "pink"], ["really checked", fmt(chk, 0), "green"], ["saved", all ? fmt(100 - (chk / all) * 100, 1) + " %" : "–", "yellow"]]); say(q(".say", el), m ? "good" : n > 300 ? "bad" : "", m === 0 ? "Each slime asks every other slime. Double the slimes, four times the questions." : m === 1 ? "Only neighbours in the same or the next box. Perfect when things are spread evenly." : "Boxes only split where it's crowded. Send them all to the cake and watch!"); }
    });
  };

  /* ---------- jump workshop ---------- */
  L.jump = (el) => {
    el.innerHTML = `${chips("p", ["👌 Nice", "🧱 Brick", "🎈 Balloon", "📚 Physics book"])}<div class="cols"><div data-g></div><div>${range("h", "📏 Height (blocks)", 1, 6, 3.2, 0.1)}${range("t", "⏱️ Time to the top", 0.15, 1, 0.36, 0.01)}${range("f", "⬇️ Heavier when falling", 1, 4, 2, 0.1)}${range("c", "🤏 Let go early: cut", 0, 1, 0.5, 0.05)}${range("co", "🐺 Coyote time", 0, 0.3, 0.1, 0.01)}${range("bu", "📥 Jump buffer", 0, 0.3, 0.12, 0.01)}</div></div><div class="mono"></div><div class="say"></div>`;
    const P = (GE.P = GE.P || {}); P.jump = {}; const PRE = [[3.2, 0.36, 2, 0.5, 0.1, 0.12], [1.6, 0.2, 3.5, 1, 0, 0], [5, 0.9, 1, 0.8, 0.1, 0.12], [3.2, 0.5, 1, 1, 0, 0]];
    H.game(q("[data-g]", el), "_jump", { keys: "◀ ▶ and space", code: `
      const P = GE.P.jump; sky("#6fb4ff", "#e6f8ff");
      const M = map(["........................................","........................................","........................................","..........................*.............","................*.........BB............","...............BB....*..................","..........*..........BB.........*.......","..........BB....................BB......","......*.................................","..P...BB.............*..................","#########..######..#####..##############","#########..######..#####..##############"], { P: () => {} });
      const f = add("frog", 40, 140, { body: true, z: 2 }); camera.follow(f); let late = 0, early = 0, trail = [], top = 0, base = 152;
      draw((g) => { g.fillStyle = "rgba(212,20,90,.75)"; trail.forEach((p, i) => i % 2 || g.fillRect(p[0] - 1, p[1] - 1, 2, 2)); });
      update((dt) => {
        const want = ((key("right")?1:0) - (key("left")?1:0)) * 105; f.vx = lerp(f.vx, want, 0.25); if (want) f.flip = want < 0;
        const H = P.h * 16, G = 2 * H / (P.t * P.t), V = 2 * H / P.t;
        late = f.ground ? P.co : late - dt; early = pressed("jump") ? Math.max(P.bu, 0.017) : early - dt;
        if (early > 0 && (f.ground || late > 0)) { if (!f.ground) f.say("Coyote!", 0.6); f.vy = -V; late = early = 0; sound("jump"); trail = []; }
        else f.vy += G * (f.vy > 0 ? P.f : 1) * dt;
        if (released("jump") && f.vy < 0) f.vy *= P.c;
        f.look = f.ground ? "frog" : "frogjump"; if (!f.ground || trail.length < 3) { trail.push([f.x, f.y]); if (trail.length > 200) trail.shift(); }
        if (f.y > 230) { f.x = 40; f.y = 120; f.vy = 0; shake(5); sound("hurt"); }
        hud("Stars left " + all("star").length);
      });
      hit(f, "star", (a, s) => { s.die(); sound("coin"); burst(s.x, s.y); if (!all("star").length) win("That jump works!"); });` });
    const rr = ranges(el, (v, out) => { Object.assign(P.jump, v); out("h", fmt(v.h)); out("t", fmt(v.t, 2) + " s"); out("f", "× " + fmt(v.f)); out("c", v.c === 1 ? "off" : "× " + fmt(v.c, 2)); out("co", v.co ? fmt(v.co * 1000, 0) + " ms" : "off"); out("bu", v.bu ? fmt(v.bu * 1000, 0) + " ms" : "off"); const G = (2 * v.h) / v.t ** 2, V = (2 * v.h) / v.t; q(".mono", el).innerHTML = `gravity = 2 × ${fmt(v.h)} ÷ ${fmt(v.t, 2)}² = <b>${fmt(G)}</b> blocks/s²<br>jump speed = 2 × ${fmt(v.h)} ÷ ${fmt(v.t, 2)} = <b>${fmt(V)}</b> blocks/s`; say(q(":scope > .say", el), "", v.t > 0.7 ? "🎈 Floaty. Good for the moon or a dream level." : v.h < 2 ? "🧱 A brick with legs. The stars are out of reach." : v.f < 1.2 ? "📚 Up like down: correct, but it feels soft. Try “heavier when falling”." : !v.co && !v.bu ? "😤 No forgiveness at all. Jump right at the edge a few times, then switch on coyote time." : "Sliders work while you're playing. The pink dots show your last jump."); });
    onChips(el, "p", (i) => { ["h", "t", "f", "c", "co", "bu"].forEach((k, j) => H.setR(el, k, PRE[i][j])); rr(); });
  };

  /* ---------- ik ---------- */
  L.ik = (el) => {
    el.innerHTML = `<canvas class="free"></canvas><div class="cols"><div>${range("n", "🦴 Bones", 2, 24, 3)}</div><div>${range("it", "🔁 Rounds per frame", 1, 10, 4)}</div></div>${toggles({ show: "🐌 Slow motion: show the two passes" })}<div class="say"></div>`;
    const C = canvas(q("canvas", el), 320); let J = [], T = { x: 0.7, y: 0.3 }, v = { n: 3, it: 4 }, S = {}, ph = 0, log = "", free = true;
    const root = () => ({ x: C.w * 0.3, y: C.h - 34 }), len = () => Math.min(230, C.w * 0.55) / v.n, reset = () => { J = [...Array(v.n + 1).keys()].map((i) => ({ x: C.w * 0.3 + i, y: C.h - 34 - i * len() })); };
    const back = (t) => { const L2 = len(); J[v.n] = { ...t }; for (let i = v.n - 1; i >= 0; i--) pull(i, i + 1, L2); }, fwd = () => { const L2 = len(); J[0] = root(); for (let i = 1; i <= v.n; i++) pull(i, i - 1, L2); }, pull = (a, b, L2) => { const dx = J[a].x - J[b].x, dy = J[a].y - J[b].y, d = Math.hypot(dx, dy) || 1; J[a] = { x: J[b].x + (dx / d) * L2, y: J[b].y + (dy / d) * L2 }; };
    C.begin(); ranges(el, (x, out) => { v = x; out("n", x.n); out("it", x.it); reset(); }); S = onToggles(el, (s) => { S = s; ph = 0; });
    drag(C.c, { down: (p) => { free = false; T = { x: p.x / C.w, y: p.y / C.h }; }, move: (p, o) => o && (T = { x: p.x / C.w, y: p.y / C.h }) });
    loop(el, (dt, now) => {
      const { g, w, h } = C.begin(K.sky); if (free) T = { x: 0.55 + Math.sin(now * 0.9) * 0.3, y: 0.4 + Math.cos(now * 1.3) * 0.25 }; const t = { x: T.x * w, y: T.y * h }, r = root(), reach = Math.hypot(t.x - r.x, t.y - r.y) <= len() * v.n + 1;
      if (S.show) { const o = ph; ph += dt * 0.7; if (Math.floor(o) !== Math.floor(ph)) { if (Math.floor(ph) % 2) { back(t); log = "Pass 1: grab the star and pull the chain along. The shoulder came loose!"; } else { fwd(); log = "Pass 2: shoulder back in its place, pull from there. A bit closer each time."; } } } else for (let i = 0; i < v.it; i++) { back(t); fwd(); }
      g.fillStyle = K.grass; g.fillRect(0, h - 34, w, 34); g.strokeStyle = K.ink; g.lineWidth = v.n > 8 ? 20 : 17; g.beginPath(); J.forEach((j) => g.lineTo(j.x, j.y)); g.stroke(); g.strokeStyle = K.pink; g.lineWidth = v.n > 8 ? 14 : 11; g.beginPath(); J.forEach((j) => g.lineTo(j.x, j.y)); g.stroke(); J.forEach((j) => { g.fillStyle = K.yellow; g.beginPath(); g.arc(j.x, j.y, v.n > 8 ? 4 : 7, 0, 7); g.fill(); g.strokeStyle = K.ink; g.lineWidth = 2; g.stroke(); }); pic(g, "star", t.x, t.y, 2.8, { a: Math.sin(now * 2) * 0.2 });
      say(q(".say", el), reach ? "" : "warn", S.show ? log || "Wait for it…" : reach ? `You only move the <b>star</b>. ${v.n > 8 ? "A tentacle!" : "Shoulder, elbow and wrist"} calculate themselves (FABRIK: pull from the front, pull from the back, repeat).` : "Too far away: the arm stretches as far as it can."); });
  };

  /* ---------- juice ---------- */
  L.juice = (el) => {
    const T = { squash: "🫠 Squash & stretch", parts: "🎆 Particles", sound: "🔊 Sound", shake: "📳 Screen shake", stop: "🛑 Hit stop", flash: "⚪ Flash", trail: "☄️ Trail", ease: "📈 Easing & eyes" };
    el.innerHTML = `<div class="cols"><div data-g></div><div>${toggles(T)}${btns({ all: ["🧃 Everything on", "accent"], none: ["🏜️ Dry"] })}<b class="hand">Juice level</b><div class="meter"><i style="--mc:var(--pink)"></i></div></div></div><div class="say"></div>`;
    const P = (GE.P = GE.P || {}); P.juice = {}; let G;
    G = H.game(q("[data-g]", el), "_juice", { keys: "move the mouse, or ◀ ▶", pad: 2, code: `
      const J = GE.P.juice; sky("#1b1464", "#4a1f7a"); const COL = ["#ff5c9d", "#ff9a3d", "#ffd21f", "#57d94a", "#4aa3ff"]; let n = 0, mx = 160, born = world.time, trail = [];
      const fill = () => { born = world.time; for (let j = 0; j < 5; j++) for (let i = 0; i < 9; i++) { const b = add("box", 32 + i * 32, 24 + j * 12, { w: 28, h: 9, color: COL[j], tag: "brick" }); b.ty = b.y; b.dl = (i + j) * 0.04; if (J.ease) b.y = b.py = -20; } };
      const pad = add("box", 160, 166, { w: 48, h: 8, color: "#fff", tag: "pad" }), ball = add("ball", 160, 120, { w: 9, h: 9, color: "#ffd21f", vx: 85, vy: -130 }); fill();
      const boom = (x, y, c, big) => { if (J.parts) burst(x, y, [c, "#fff"], big ? 16 : 5, big ? 110 : 60); if (J.sound) sound(big ? "coin" : "bounce"); if (J.shake) shake(big ? 4 : 1.5); if (J.stop && big) freeze(0.035); if (J.squash) { ball.sx = 1.5; ball.sy = 0.6; } };
      update((dt) => {
        if (key("left")) mx -= 190 * dt; if (key("right")) mx += 190 * dt; else if (mouse.x !== pad.lm) { pad.lm = mouse.x; if (!key("left")) mx = mouse.x; pad.touched = world.time; }
        if (!pad.touched || world.time - pad.touched > 4) if (!key("left") && !key("right")) mx = ball.x + Math.sin(world.time * 1.7) * 14;
        mx = clamp(mx, 26, 294); pad.x = J.ease ? lerp(pad.x, mx, 0.3) : mx; pad.sx = J.squash ? lerp(pad.sx, 1, 0.15) : 1; pad.sy = J.squash ? lerp(pad.sy, 1, 0.15) : 1;
        if (ball.x < 6 || ball.x > 314) { ball.vx = Math.abs(ball.vx) * (ball.x < 6 ? 1 : -1); boom(ball.x, ball.y, "#fff"); } if (ball.y < 6) { ball.vy = Math.abs(ball.vy); boom(ball.x, ball.y, "#fff"); }
        if (ball.y > 190) { ball.x = 160; ball.y = 110; ball.vy = -130; if (J.shake) shake(9); if (J.sound) sound("hurt"); }
        ball.sx = lerp(ball.sx, 1, 0.2); ball.sy = lerp(ball.sy, 1, 0.2); trail.push([ball.x, ball.y]); if (trail.length > 14) trail.shift();
        for (const b of all("brick")) { if (b.hot > 0) b.hot -= dt; const t = clamp((world.time - born - b.dl) / 0.5, 0, 1); b.y = J.ease ? b.ty - 60 * (1 - t) ** 3 : b.ty; }
        if (!all("brick").length) fill(); hud("Bricks " + n);
      });
      hit(ball, "pad", () => { if (ball.vy < 0) return; ball.vy = -Math.abs(ball.vy); ball.vx = clamp((ball.x - pad.x) * 6, -150, 150) || 20; boom(ball.x, ball.y, "#fff"); if (J.squash) { pad.sx = 1.25; pad.sy = 0.6; } });
      hit(ball, "brick", (a, b) => { n++; ball.vy *= -1; b.die(); boom(b.x, b.y, b.color, true); if (J.flash) { const w = add("box", b.x, b.y, { w: 34, h: 14, color: "#fff", tag: "fl" }); w.update = () => { w.alpha = 1 - w.age * 9; if (w.age > 0.1) w.die(); }; } });
      draw((g) => { if (J.trail) trail.forEach((p, i) => { g.globalAlpha = i / 22; g.fillStyle = "#ffd21f"; g.fillRect(p[0] - i / 4, p[1] - i / 4, i / 2, i / 2); }); if (J.ease) { g.globalAlpha = 1; const d = Math.atan2(ball.y - pad.y, ball.x - pad.x); [-9, 9].forEach((o) => { g.fillStyle = "#1d1b45"; g.fillRect(pad.x + o - 2 + Math.cos(d) * 2, pad.y - 2 + Math.sin(d) * 2, 4, 4); }); } });` });
    const show = () => { const n = Object.keys(T).filter((k) => P.juice[k]).length; q(".meter i", el).style.width = (n / 8) * 100 + "%"; say(q(":scope > .say", el), n === 8 ? "good" : "", ["🏜️ Dry. It works. It's a game. Yawn.", "A first drop. Feel the difference?", "Aha!", "Now it's starting to tickle.", "Half full. Many games stop about here.", "Crunchy!", "Squelch!", "Nearly overflowing…", "🍓 Same rules, same 45 bricks. But now you don't want to stop."][n]); };
    const S = onToggles(el, (s) => { Object.assign(P.juice, s); show(); }); const all = (v) => { Object.keys(T).forEach((k) => { S._set(k, v); P.juice[k] = v; }); show(); if (v && G) { const r = G.running; G.load(GE.EX._juice.code); if (r) G.play(); } }; on(el, { all: () => all(true), none: () => all(false) });
  };
})();
