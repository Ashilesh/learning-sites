/* =========================================================
   Tadpole 🐸: a small but REAL 2D game engine, written to be read.
   It has what every engine has: a loop with fixed time steps, entities, input, physics (tiles + boxes),
   a camera, particles, sound, sprites, timers, scenes and saving. No DOM except one <canvas>.
     const game = Tadpole.create(canvas, { onHud, onError, onLog });
     game.load(source); game.play(); game.pause(); game.step(); game.speed = 0.2; game.debug = true;
   A game script is plain JavaScript. The words it can use are listed in api() below.
   ========================================================= */
(function () {
  const STEP = 1 / 60;   // the world always moves in steps of exactly this size (see the chapter "Delta time")
  const TILE = 16;
  const W = 320, H = 180; // the game screen, in fat pixels

  /* ---------- 1. pictures: pixel art written as text ---------- */
  const PAL = { k: "#1d1b45", w: "#ffffff", g: "#57d94a", G: "#c9f59a", r: "#ff3d5e", R: "#c21f48", y: "#ffd21f", Y: "#ffab1f", o: "#ff8a1f", b: "#3a7bff", B: "#1f4ac0", c: "#5ee7ff", p: "#ff7ac0", P: "#8a3ffc", n: "#a5673c", N: "#6e3f25", s: "#8a8cb0", S: "#d3d6ea", e: "#ffd9b0", t: "#12b5a8", d: "#3b3268" };
  const ART = {
    frog: ["..ggg...ggg...", ".gwwwg.gwwwg..", ".gwkwgggwkwg..", ".ggggggggggg..", "ggggggggggggg.", "gkgggggggggkg.", "ggkkkkkkkkkgg.", ".rrrrrrrrrrrr.", ".rRrrrrrrrrRrr", "..gGGGGGGGg.rr", ".ggGGGGGGGgg..", "gggg.....gggg."],
    frogjump: ["..ggg...ggg...", ".gwkwg.gwkwg..", ".gwwwgggwwwg..", ".ggggggggggg..", "ggggggggggggg.", "ggkkkkkkkkkgg.", ".ggkrrrrrkgg..", ".rrrkkkkkrrrrr", "rrRrrrrrrrrR..", "..gGGGGGGGg...", "..gg.....gg...", ".gg.......gg.."],
    star: [".....yy.....", ".....yy.....", "....yyyy....", "yyyyywwyyyyy", ".yyykwwkyyy.", "..yykyykyy..", "..yyyyyyyy..", "..yyYYYYyy..", ".yyyY..Yyyy.", ".yyY....Yyy.", ".yY......Yy."],
    slime: ["....PPPP....", "..PPppppPP..", ".PPpppppppP.", ".PwwPPPPwwP.", "PPwkPPPPkwPP", "PPwwPPPPwwPP", "PPPPPPPPPPPP", "PPPkkkkkkPPP", "PPPPPPPPPPPP", "dPPddPPddPPd"],
    ghost: ["...SSSSS...", "..SwwwwwS..", ".SwwwwwwwS.", ".wbbwwwbbw.", ".wbkwwwbkw.", "Swwwwwwwwws", "Swwwppwwwws", "Swwwwwwwwws", "Swwwwwwwwws", "SwwSwwSwwSs", "Sw..ww..wS."],
    spike: ["......S......", "......S......", ".....SSS.....", ".....SSs.....", "..S..SSs..S..", "..S.SSSss.S..", ".SSsSSSssSSs.", ".SSsSSSssSSs.", "SSSssSSssSSss"],
    heart: [".rrr..rrr.", "rrwrrrrrrr", "rwrrrrrrrr", "rrrrrrrrrR", "rrrrrrrrRR", ".rrrrrrRR.", "..rrrrRR..", "...rrRR...", "....RR...."],
    ship: ["......c......", ".....ccc.....", ".....cwc.....", "....SSSSS....", "....SbbbS....", "...SSbcbSS...", "r..SSbbbSS..r", "S.SSSSSSSSS.S", "SSSSSSSSSSSSS", "SSsSSrSrSSsSS", "s...oo.oo...s", ".....y.y....."],
    alien: ["..p......p..", "...p....p...", "..pppppppp..", ".pp.pppp.pp.", "pppkppppkppp", "pppppppppppp", "p.pppppppp.p", "p.p......p.p", "...pp..pp..."],
    rock: ["...ssss...", "..sSSsss..", ".sSSssdss.", "sSSsssddss", "sSssssssss", "ssssddssss", "sdssddssss", ".sssssssd.", "..ssssdd.."],
    bird: ["....yyyy....", "..yyyyywky..", ".yyyyyywwyoo", "wwwyyyyyyooo", "ywwwyyyyyyoo", ".yyyyYYYYy..", "...YYYYYY..."],
    apple: ["....nG...", "...nGG...", ".rrrnrrr.", "rrwrrrrrr", "rwrrrrrrr", "rrrrrrrRr", "rrrrrrRRr", ".rrrrRRr.", "..rrrrr.."],
    flag: ["nrrrrrr..", "nrrwrrrrr", "nrwwwrrrr", "nrrwrrrr.", "nrrrrr...", "n........", "n........", "n........", "n........", "n........", "n........", "N........"],
    crate: ["nnnnnnnnnnnnnn", "nNeeeeeeeeeeNn", "neNeeeeeeeeNen", "neeNnnnnnnNeen", "neenNeeeeNneen", "neeneNeeNeneen", "neeneeNNeeneen", "neeneeNNeeneen", "neeneNeeNeneen", "neenNeeeeNneen", "neeNnnnnnnNeen", "neNeeeeeeeeNen", "nNeeeeeeeeeeNn", "nnnnnnnnnnnnnn"],
    key: [".yyy......", "yy.yy.....", "y...yyyyyy", "yy.yy.Y.Yy", ".yyy....Y."],
    gem: ["..cccccc..", ".cwwccccb.", "cwwccccbbb", ".bccccbbb.", "..bcccbb..", "...bcbb...", "....bb...."],
    cloud: ["......wwww......", "...wwwwwwwww....", "..wwwwwwwwwwww..", ".wwwwwwwwwwwwww.", "SwwwwwwwwwwwwwwS", ".SSSSSSSSSSSSSS."],
    panda: ["kk......kk", "kkwwwwwwkk", ".wwwwwwww.", "wwkkwwkkww", "wkwkwwkwkw", "wkkkwwkkkw", "wwwwkkwwww", ".wwwwwwww.", ".kkwwwwkk.", "kkkwwwwkkk", ".kwwwwwwk.", ".kkk..kkk."],
    shot: [".cc.", "cwwc", "cwwc", ".cc."],
  };
  const cache = {};
  function sprite(name) { // turn the letters into a small picture with a dark outline, once
    if (cache[name]) return cache[name];
    const a = ART[name]; if (!a) return null;
    const w = Math.max(...a.map((r) => r.length)), h = a.length, c = document.createElement("canvas");
    c.width = w + 2; c.height = h + 2;
    const g = c.getContext("2d"), on = (x, y) => a[y] && a[y][x] && a[y][x] !== ".";
    for (let y = -1; y <= h; y++) for (let x = -1; x <= w; x++) {
      if (on(x, y)) g.fillStyle = PAL[a[y][x]] || "#f0f";
      else if (on(x - 1, y) || on(x + 1, y) || on(x, y - 1) || on(x, y + 1)) g.fillStyle = PAL.k;
      else continue;
      g.fillRect(x + 1, y + 1, 1, 1);
    }
    return (cache[name] = c);
  }

  /* ---------- 2. sound: no files, just a tiny synthesiser ---------- */
  let AC = null;
  const SND = { // wave, start Hz, end Hz, seconds, loudness
    jump: ["square", 260, 620, 0.16, 0.12], coin: ["square", 880, 1320, 0.14, 0.1], hurt: ["sawtooth", 320, 70, 0.3, 0.16], boom: ["noise", 900, 60, 0.4, 0.3],
    blip: ["triangle", 520, 520, 0.07, 0.2], shoot: ["sawtooth", 900, 180, 0.12, 0.09], step: ["triangle", 140, 90, 0.05, 0.16], bounce: ["sine", 200, 420, 0.12, 0.25],
  };
  function tone(type, f0, f1, d, vol, at = 0) {
    const t = AC.currentTime + at, g = AC.createGain(); let o;
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + d); g.connect(AC.destination);
    if (type === "noise") {
      const n = Math.floor(AC.sampleRate * d), b = AC.createBuffer(1, n, AC.sampleRate), ch = b.getChannelData(0);
      for (let i = 0; i < n; i++) ch[i] = Math.random() * 2 - 1;
      o = AC.createBufferSource(); o.buffer = b; const f = AC.createBiquadFilter(); f.type = "lowpass"; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + d); o.connect(f); f.connect(g);
    } else { o = AC.createOscillator(); o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + d); o.connect(g); }
    o.start(t); o.stop(t + d);
  }
  function sound(name) {
    if (Tadpole.muted) return;
    try {
      AC = AC || new (window.AudioContext || window.webkitAudioContext)();
      if (AC.state === "suspended") AC.resume();
      if (name === "win") [523, 659, 784, 1046].forEach((f, i) => tone("square", f, f, 0.16, 0.1, i * 0.11));
      else if (name === "lose") [392, 330, 262, 196].forEach((f, i) => tone("triangle", f, f * 0.97, 0.22, 0.22, i * 0.16));
      else if (SND[name]) tone(...SND[name]);
    } catch (e) {}
  }

  /* ---------- 3. a seat belt: endless loops in a script must not freeze the page ---------- */
  function guard(src) {
    let out = "", i = 0;
    const re = /\b(for|while)\s*\(|\bdo\s*\{/g; let m;
    while ((m = re.exec(src))) {
      let j = m.index + m[0].length;
      if (m[0][0] !== "d" || m[1]) { let d = 1; while (j < src.length && d) { if (src[j] === "(") d++; else if (src[j] === ")") d--; j++; } const s = src.slice(j).match(/^\s*\{/); if (!s) continue; j += s[0].length; }
      if (j < i) continue;
      out += src.slice(i, j) + " __tick(); "; i = j;
    }
    return out + src.slice(i);
  }

  const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, k) => a + (b - a) * k;
  const rand = (a = 1, b) => (b === undefined ? Math.random() * a : a + Math.random() * (b - a));
  const overlap = (a, b) => Math.abs(a.x - b.x) * 2 < a.w + b.w && Math.abs(a.y - b.y) * 2 < a.h + b.h;

  function create(canvas, io = {}) {
    canvas.width = W * 2; canvas.height = H * 2; // two real pixels per game pixel, so that text stays readable
    const g = canvas.getContext("2d");
    const E = { speed: 1, debug: false, running: false, ents: [], fps: 60, steps: 0, canvas };
    let S, raf = 0, last = 0, acc = 0, source = "", busy = 0, nextId = 1, held = new Set(), queue = new Set(), freed = new Set();
    const mouse = { x: W / 2, y: H / 2, down: false, pressed: false };
    const fail = (e) => { E.pause(); E.error = String((e && e.message) || e); if (io.onError) io.onError(E.error); };
    const call = (f, ...a) => { if (E.error || !f) return; busy = 0; try { return f(...a); } catch (e) { fail(e); } };

    const fresh = () => ({ t: 0, gravity: 600, sky: ["#6fb4ff", "#d6f1ff"], update: [], draw: [], hits: [], timers: [], parts: [], map: null, cam: { x: W / 2, y: H / 2, zoom: 1, target: null }, shake: 0, freeze: 0, flash: 0, flashC: "#fff", hud: "", over: null, scenes: S ? S.scenes : {}, scene: S ? S.scene : null });

    /* ---------- 4. entities: every thing in the world ---------- */
    function add(look, x = 0, y = 0, props = {}) {
      const pic = ART[look] ? sprite(look) : null;
      const e = { id: nextId++, look, tag: look, x, y, vx: 0, vy: 0, w: pic ? pic.width - 4 : 12, h: pic ? pic.height - 2 : 12, angle: 0, spin: 0, sx: 1, sy: 1, scale: 1, flip: false, alpha: 1, color: "#ff3d8b", gravity: 0, body: false, solid: false, bounce: 0, drag: 0, z: 0, ground: false, wall: 0, dead: false, age: 0, ...props };
      if (look === "text") { e.text = e.text ?? ""; e.w = e.h = 0; e.size = e.size || 10; }
      e.px = e.x; e.py = e.y;
      e.die = () => { e.dead = true; };
      e.say = (t, sec = 1.2) => { e.bubble = t; e.bubbleT = sec; };
      E.ents.push(e);
      return e;
    }
    const all = (tag) => E.ents.filter((e) => !e.dead && (!tag || e.tag === tag));

    /* ---------- 5. the tile map ---------- */
    function map(rows, legend = {}) {
      rows = (Array.isArray(rows) ? rows : rows.replace(/^\s*\n|\n\s*$/g, "").split("\n").map((r) => r.trim())).map((r) => r.split(""));
      const M = { rows, w: Math.max(...rows.map((r) => r.length)), h: rows.length, tile: TILE };
      M.at = (x, y) => { const r = rows[Math.floor(y / TILE)]; return (r && r[Math.floor(x / TILE)]) || "."; };
      M.set = (x, y, c) => { const r = rows[Math.floor(y / TILE)]; if (r) r[Math.floor(x / TILE)] = c; };
      M.find = (c) => { const o = []; rows.forEach((r, j) => r.forEach((v, i) => v === c && o.push({ x: i * TILE + 8, y: j * TILE + 8 }))); return o; };
      M.solid = (x, y) => "#B=".includes(M.at(x, y)) && M.at(x, y) !== "=";
      const L = { "*": "star", "^": "spike", ...legend };
      rows.forEach((r, j) => r.forEach((c, i) => { const f = L[c]; if (!f) return; r[i] = "."; const x = i * TILE + 8, y = j * TILE + 8; typeof f === "function" ? f(x, y) : add(f, x, f === "spike" ? y + 3 : y); }));
      return (S.map = M);
    }

    /* ---------- 6. physics: move one axis at a time and stop at anything solid ---------- */
    function blocked(e, dx, dy) {
      const l = e.x - e.w / 2, r = e.x + e.w / 2 - 0.01, t = e.y - e.h / 2, b = e.y + e.h / 2 - 0.01, M = S.map;
      if (M) for (let ty = Math.floor(t / TILE); ty <= Math.floor(b / TILE); ty++) for (let tx = Math.floor(l / TILE); tx <= Math.floor(r / TILE); tx++) {
        const c = (M.rows[ty] && M.rows[ty][tx]) || ".";
        if (c === "#" || c === "B") return { l: tx * TILE, r: (tx + 1) * TILE, t: ty * TILE, b: (ty + 1) * TILE };
        if (c === "=" && dy > 0 && b - dy <= ty * TILE + 0.5) return { l: tx * TILE, r: (tx + 1) * TILE, t: ty * TILE, b: ty * TILE + 4 };
      }
      for (const o of E.ents) if (o.solid && o !== e && !o.dead && overlap(e, o)) return { l: o.x - o.w / 2, r: o.x + o.w / 2, t: o.y - o.h / 2, b: o.y + o.h / 2, o };
      return null;
    }
    function move(e, dt) {
      e.vy += S.gravity * e.gravity * dt;
      if (e.drag) { const k = Math.exp(-e.drag * dt); e.vx *= k; if (!e.gravity) e.vy *= k; }
      e.angle += e.spin * dt;
      const dx = e.vx * dt, dy = e.vy * dt;
      if (!e.body) { e.x += dx; e.y += dy; return; }
      e.ground = false; e.wall = 0;
      e.x += dx; let c = blocked(e, dx, 0);
      if (c) { if (dx > 0) { e.x = c.l - e.w / 2; e.wall = 1; } else if (dx < 0) { e.x = c.r + e.w / 2; e.wall = -1; } if (dx) e.vx = -e.vx * e.bounce; }
      e.y += dy; c = blocked(e, 0, dy);
      if (c) { if (dy > 0) { e.y = c.t - e.h / 2; e.ground = true; } else if (dy < 0) e.y = c.b + e.h / 2; e.vy = Math.abs(e.vy) > 30 ? -e.vy * e.bounce : 0; }
    }

    /* ---------- 7. one step of the world ---------- */
    function step(dt) {
      if (S.freeze > 0) { S.freeze -= dt; return; } // "hit stop"
      S.t += dt; E.steps++;
      E.ents.forEach((e) => { e.px = e.x; e.py = e.y; e.age += dt; });
      if (S.over) { if (S.over.t > 0.6 && queue.size) { queue.clear(); return restart(); } S.over.t += dt; }
      else {
        [...S.timers].forEach((t) => { t.left -= dt; if (t.left <= 0) { if (t.every) t.left += t.every; else S.timers.splice(S.timers.indexOf(t), 1); call(t.fn); } });
        const s0 = S; S.update.forEach((f) => S === s0 && call(f, dt)); if (S !== s0) return;
        E.ents.slice().forEach((e) => { if (!e.dead) { if (e.update) call(e.update, dt); move(e, dt); } });
        S.hits.forEach((h) => { // who touches whom? tell each pair once, when it starts
          const as = typeof h.a === "string" ? all(h.a) : h.a.dead ? [] : [h.a], bs = typeof h.b === "string" ? all(h.b) : h.b.dead ? [] : [h.b], now = new Set();
          as.forEach((a) => bs.forEach((b) => { if (a === b || a.dead || b.dead || !overlap(a, b)) return; const k = a.id + ":" + b.id; now.add(k); if (!h.was.has(k) && S === s0) call(h.fn, a, b); }));
          h.was = now;
        });
        if (S !== s0) return;
        E.ents = E.ents.filter((e) => !e.dead);
      }
      S.parts = S.parts.filter((p) => { p.t -= dt; p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; return p.t > 0; });
      E.ents.forEach((e) => { if (e.bubbleT > 0) e.bubbleT -= dt; });
      S.shake = Math.max(0, S.shake - dt * 18); S.flash = Math.max(0, S.flash - dt * 4);
      const c = S.cam;
      if (c.target) { const k = 1 - Math.exp(-7 * dt); c.x = lerp(c.x, c.target.x, k); c.y = lerp(c.y, c.target.y - 14, k); }
      if (S.map && c.target) { const hw = W / 2 / c.zoom, hh = H / 2 / c.zoom, mw = S.map.w * TILE, mh = S.map.h * TILE; c.x = mw > hw * 2 ? clamp(c.x, hw, mw - hw) : mw / 2; c.y = mh > hh * 2 ? clamp(c.y, hh, mh - hh) : mh - hh; }
      queue.clear(); freed.clear(); mouse.pressed = false;
    }

    /* ---------- 8. painting ---------- */
    function drawEnt(e, k) {
      if (e.hidden) return;
      const x = lerp(e.px, e.x, k), y = lerp(e.py, e.y, k);
      g.save(); g.globalAlpha = e.alpha; g.translate(Math.round(x * 2) / 2, Math.round(y * 2) / 2);
      if (e.angle) g.rotate(e.angle);
      g.scale((e.flip ? -1 : 1) * e.scale * e.sx, e.scale * e.sy);
      const pic = sprite(e.look);
      if (pic) g.drawImage(pic, -pic.width / 2, -pic.height / 2 + (e.sy < 1 ? (pic.height / 2) * (1 - e.sy) : 0));
      else if (e.look === "text") { g.font = `600 ${e.size}px "Silkscreen", "Pixelify Sans", monospace`; g.textAlign = e.align || "center"; g.textBaseline = "middle"; g.lineWidth = 3; g.strokeStyle = "#1d1b45"; g.lineJoin = "round"; if (e.outline !== false) g.strokeText(e.text, 0, 0); g.fillStyle = e.color === "#ff3d8b" ? "#fff" : e.color; g.fillText(e.text, 0, 0); }
      else {
        g.fillStyle = e.color; g.strokeStyle = "#1d1b45"; g.lineWidth = 1;
        if (e.look === "ball") { g.beginPath(); g.arc(0, 0, e.w / 2, 0, 7); g.fill(); g.stroke(); g.fillStyle = "rgba(255,255,255,.55)"; g.beginPath(); g.arc(-e.w / 6, -e.w / 6, e.w / 9, 0, 7); g.fill(); }
        else { g.fillRect(-e.w / 2, -e.h / 2, e.w, e.h); g.strokeRect(-e.w / 2 + 0.5, -e.h / 2 + 0.5, e.w - 1, e.h - 1); }
      }
      g.restore();
      if (e.bubbleT > 0) {
        g.font = '9px "Patrick Hand", sans-serif'; const w = g.measureText(e.bubble).width + 8, bx = x - w / 2, by = y - e.h / 2 - 17;
        g.fillStyle = "#fff"; g.strokeStyle = "#1d1b45"; g.fillRect(bx, by, w, 12); g.strokeRect(bx + 0.5, by + 0.5, w - 1, 11); g.fillStyle = "#1d1b45"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(e.bubble, x, by + 6.5);
      }
    }
    function drawMap(x0, y0, x1, y1) {
      const M = S.map;
      for (let j = Math.max(0, Math.floor(y0 / TILE)); j < Math.min(M.h, Math.ceil(y1 / TILE) + 1); j++) for (let i = Math.max(0, Math.floor(x0 / TILE)); i < Math.min(M.w, Math.ceil(x1 / TILE) + 1); i++) {
        const c = M.rows[j][i], x = i * TILE, y = j * TILE;
        if (c === "#") {
          const top = !(M.rows[j - 1] && M.rows[j - 1][i] === "#");
          g.fillStyle = "#a5673c"; g.fillRect(x, y, 16, 16); g.fillStyle = "#8a5230"; g.fillRect(x + 3, y + 9, 3, 2); g.fillRect(x + 10, y + 12, 3, 2); g.fillRect(x + 11, y + 6, 2, 2);
          if (top) { g.fillStyle = "#57d94a"; g.fillRect(x, y, 16, 5); g.fillStyle = "#2fa53a"; g.fillRect(x, y + 5, 16, 1); for (let q = 1; q < 16; q += 5) g.fillRect(x + q, y + 5, 2, 3); g.fillStyle = "#9cf07e"; g.fillRect(x, y, 16, 1); }
        } else if (c === "B") { g.fillStyle = "#d9663a"; g.fillRect(x, y, 16, 16); g.fillStyle = "#8c3420"; g.fillRect(x, y + 7, 16, 1); g.fillRect(x, y + 15, 16, 1); g.fillRect(x + 8, y, 1, 7); g.fillRect(x + 3, y + 8, 1, 7); g.fillRect(x + 12, y + 8, 1, 7); }
        else if (c === "=") { g.fillStyle = "#e0a05a"; g.fillRect(x, y, 16, 4); g.fillStyle = "#8a5230"; g.fillRect(x, y + 3, 16, 2); }
      }
    }
    function render(k) {
      const grd = g.createLinearGradient(0, 0, 0, H); grd.addColorStop(0, S.sky[0]); grd.addColorStop(1, S.sky[1] || S.sky[0]);
      g.setTransform(2, 0, 0, 2, 0, 0); g.imageSmoothingEnabled = false; g.fillStyle = grd; g.fillRect(0, 0, W, H);
      const c = S.cam, sh = S.shake;
      if (S.back) { g.save(); call(S.back, g, c); g.restore(); }
      g.save(); g.translate(W / 2 + (Math.random() - 0.5) * sh, H / 2 + (Math.random() - 0.5) * sh); g.scale(c.zoom, c.zoom); g.translate(-Math.round(c.x * 2) / 2, -Math.round(c.y * 2) / 2);
      const hw = W / 2 / c.zoom + 20, hh = H / 2 / c.zoom + 20;
      if (S.map) drawMap(c.x - hw, c.y - hh, c.x + hw, c.y + hh);
      const list = [...E.ents].sort((a, b) => a.z - b.z || a.id - b.id);
      list.forEach((e) => !e.fixed && drawEnt(e, k));
      S.parts.forEach((p) => { g.globalAlpha = Math.min(1, p.t / p.life * 1.6); g.fillStyle = p.c; const s = p.s; g.fillRect(p.x - s / 2, p.y - s / 2, s, s); }); g.globalAlpha = 1;
      S.draw.forEach((f) => { g.save(); call(f, g); g.restore(); });
      if (E.debug) {
        g.lineWidth = 1;
        E.ents.forEach((e) => { if (e.fixed || e.look === "text") return; g.strokeStyle = e.body ? "#ff2e88" : e.solid ? "#1d1b45" : "#00d5ff"; g.strokeRect(e.x - e.w / 2, e.y - e.h / 2, e.w, e.h); if (e.vx || e.vy) { g.strokeStyle = "#ffe14a"; g.beginPath(); g.moveTo(e.x, e.y); g.lineTo(e.x + e.vx * 0.15, e.y + e.vy * 0.15); g.stroke(); } });
      }
      g.restore();
      list.forEach((e) => e.fixed && drawEnt(e, 1));
      if (S.flash > 0) { g.globalAlpha = S.flash; g.fillStyle = S.flashC; g.fillRect(0, 0, W, H); g.globalAlpha = 1; }
      if (S.hud) { g.font = '600 11px "Silkscreen", "Pixelify Sans", monospace'; g.textAlign = "left"; g.textBaseline = "top"; g.lineWidth = 3; g.lineJoin = "round"; g.strokeStyle = "#1d1b45"; g.strokeText(S.hud, 6, 5); g.fillStyle = "#fff"; g.fillText(S.hud, 6, 5); }
      if (S.over) { g.fillStyle = "rgba(13,10,36,.6)"; g.fillRect(0, H / 2 - 30, W, 60); g.textAlign = "center"; g.textBaseline = "middle"; g.fillStyle = S.over.c; g.font = '700 20px "Silkscreen", "Pixelify Sans", monospace'; g.fillText(S.over.text, W / 2, H / 2 - 6); g.fillStyle = "#fff"; g.font = '11px "Patrick Hand", sans-serif'; g.fillText("press jump to play again", W / 2, H / 2 + 16); }
    }

    /* ---------- 9. the loop: the heart of it all ---------- */
    function frame(now) {
      raf = 0;
      if (!E.running) return;
      if (!canvas.isConnected) return E.destroy(); // the reader left the chapter
      const real = Math.min(0.1, (now - last) / 1000); last = now; // never try to catch up more than 0.1 s
      if (real > 0) E.fps = lerp(E.fps, 1 / real, 0.05);
      acc += real * E.speed;
      let n = 0;
      while (acc >= STEP && n++ < 8 && E.running) { acc -= STEP; step(STEP); }
      if (n > 8) acc = 0;
      render(acc / STEP);
      if (io.onFrame) io.onFrame(E);
      if (E.running) raf = requestAnimationFrame(frame);
    }

    /* ---------- 10. the words a game script can use ---------- */
    const over = (text, c, snd) => { if (!S.over) { S.over = { text, c, t: 0 }; sound(snd); } };
    function restart() { if (S.scene) go(S.scene); else boot(); }
    function clear() { const sc = S && S.scenes, sn = S && S.scene; S = fresh(); if (sc) { S.scenes = sc; S.scene = sn; } E.ents = []; }
    function go(name) { const f = S.scenes[name]; if (!f) throw new Error(`There is no scene called "${name}"`); clear(); S.scene = name; call(f); }
    const api = () => ({
      W, H, add, all, map, sound, rand, lerp, clamp, mouse, overlap, go, restart,
      world: { get gravity() { return S.gravity; }, set gravity(v) { S.gravity = v; }, get time() { return S.t; } },
      camera: { follow: (e) => { S.cam.target = e; S.cam.x = e.x; S.cam.y = e.y; }, get x() { return S.cam.x; }, set x(v) { S.cam.x = v; }, get y() { return S.cam.y; }, set y(v) { S.cam.y = v; }, get zoom() { return S.cam.zoom; }, set zoom(v) { S.cam.zoom = v; } },
      sky: (a, b) => (S.sky = [a, b]), back: (f) => (S.back = f),
      update: (f) => S.update.push(f), draw: (f) => S.draw.push(f), hit: (a, b, fn) => S.hits.push({ a, b, fn, was: new Set() }),
      key: (k) => held.has(k), pressed: (k) => queue.has(k), released: (k) => freed.has(k),
      every: (s, fn) => S.timers.push({ left: s, every: s, fn }), after: (s, fn) => S.timers.push({ left: s, fn }),
      pick: (a) => a[Math.floor(Math.random() * a.length)], dist: (a, b) => Math.hypot(a.x - b.x, a.y - b.y), angleTo: (a, b) => Math.atan2(b.y - a.y, b.x - a.x),
      label: (text, x, y, o = {}) => add("text", x, y, { text, ...o }), hud: (t) => (S.hud = String(t)),
      shake: (n) => (S.shake = Math.max(S.shake, n)), freeze: (s) => (S.freeze = s), flash: (c = "#fff") => { S.flash = 0.7; S.flashC = c; },
      burst: (x, y, c = "#ffd21f", n = 12, v = 90) => { if (S.parts.length > 600) return; for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, q = v * (0.3 + Math.random() * 0.8), t = 0.3 + Math.random() * 0.4; S.parts.push({ x, y, vx: Math.cos(a) * q, vy: Math.sin(a) * q - v * 0.3, g: 220, t, life: t, c: Array.isArray(c) ? c[i % c.length] : c, s: 1 + Math.random() * 2.5 }); } },
      win: (t = "You win!") => over(t, "#ffe14a", "win"), lose: (t = "Game over") => over(t, "#ff8fa8", "lose"),
      scene: (n, f) => (S.scenes[n] = f), save: (k, v) => { try { localStorage.setItem("tadpole-" + k, JSON.stringify(v)); } catch (e) {} }, load: (k, d) => { try { const v = localStorage.getItem("tadpole-" + k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } },
      log: (...a) => io.onLog && io.onLog(a.map((v) => (typeof v === "object" ? JSON.stringify(v, (k, q) => (typeof q === "function" ? undefined : q)) : v)).join(" ")),
      __tick: () => { if (++busy > 3e6) throw new Error("This loop never ends, so I stopped it. (Turbo was getting dizzy.)"); },
    });
    function boot() {
      S = null; S = fresh(); E.ents = []; E.error = ""; E.steps = 0; acc = 0; nextId = 1; queue.clear();
      const A = api(), names = Object.keys(A);
      let fn;
      try { fn = new Function(...names, '"use strict";\n' + guard(source)); } catch (e) { return fail(e); }
      call(fn, ...names.map((n) => A[n]));
    }

    /* ---------- 11. what the editor around it can do ---------- */
    E.load = (src) => { source = src; boot(); if (!E.error) render(1); return !E.error; };
    E.play = () => { if (E.running || E.error) return; E.running = true; last = performance.now(); raf = requestAnimationFrame(frame); };
    E.pause = () => { E.running = false; if (raf) cancelAnimationFrame(raf); raf = 0; };
    E.step = () => { if (E.error) return; step(STEP); render(1); if (io.onFrame) io.onFrame(E); };
    E.redraw = () => { if (S && !E.error) render(1); };
    E.press = (k) => { if (!held.has(k)) { held.add(k); queue.add(k); } };
    E.release = (k) => { if (held.delete(k)) freed.add(k); };
    E.releaseAll = () => { [...held].forEach(E.release); mouse.down = false; };
    E.mouse = mouse; E.state = () => S; E.held = held;
    E.worldMouse = (px, py) => { mouse.x = S.cam.x + (px * W - W / 2) / S.cam.zoom; mouse.y = S.cam.y + (py * H - H / 2) / S.cam.zoom; };
    E.destroy = () => E.pause();
    return E;
  }

  const Tadpole = (window.Tadpole = { create, sprite, sound, ART, PAL, TILE, W, H, muted: false, overlap });
})();
