/* The little editor around Tadpole: screen, touch buttons, play / pause / step / slow motion, hitboxes, inspector, live code.
   GE.play("<example id>", title, sub, { pick: [ids], code: false, insp: false, debug: true, speed: 0.2 }). Examples: GE.EX in games.js. */
(function () {
  const esc = GE.esc, q = (s, r) => r.querySelector(s), qa = (s, r) => [...r.querySelectorAll(s)];
  const cfg = {};
  let n = 0;
  GE.play = (id, title, sub = "", o = {}) => { const k = "pl" + ++n; cfg[k] = { id, ...o }; return `<div class="lab play" data-play="${k}"><div class="lab-top"><b>🎮 ${title}</b>${sub ? `<span>${sub}</span>` : ""}</div><div class="lab-body"></div></div>`; };
  const KEYS = { ArrowLeft: ["left"], KeyA: ["left"], ArrowRight: ["right"], KeyD: ["right"], ArrowUp: ["up", "jump"], KeyW: ["up", "jump"], ArrowDown: ["down"], KeyS: ["down"], Space: ["jump"], KeyZ: ["jump"], KeyX: ["fire"], Enter: ["fire"], KeyK: ["fire"] };
  GE.onRender.push((root) => qa(".play[data-play]", root).forEach((el) => init(q(".lab-body", el), cfg[el.dataset.play])));

  GE.playInit = (el, o) => init(el, o); // labs can build a screen of their own
  function init(el, o) {
    let cur = o.id, dead = false, sel = 0, tick = 0;
    const picks = o.pick || [o.id], ex = () => GE.EX[cur];
    el.innerHTML = `${picks.length > 1 ? `<div class="chips">${picks.map((p) => `<button type="button" data-ex="${p}" class="${p === cur ? "on" : ""}">${GE.EX[p].name}</button>`).join("")}</div>` : ""}
    <div class="${o.code === false ? "" : "two"}"><div>
      <div class="screen"><canvas tabindex="0" aria-label="Game screen. Use the arrow keys, space and X."></canvas><button type="button" class="cover"><span></span><small></small></button></div>
      <div class="play-keys"></div>
      <div class="tools"><button type="button" class="btn green" data-a="play">▶ Play</button><button type="button" class="btn ghost" data-a="step" title="One single frame">⏭ 1 frame</button><button type="button" class="btn ghost" data-a="slow" aria-pressed="false">🐢 Slow</button><button type="button" class="btn ghost" data-a="dbg" aria-pressed="false">🔲 Hitboxes</button><button type="button" class="btn ghost" data-a="again">↺ Restart</button><button type="button" class="btn ghost" data-a="mute" aria-label="Sound on or off"></button></div>
      <div class="hud"></div><div class="say" data-log hidden></div></div>
      ${o.code === false ? "" : `<div><div class="ed"><div class="scr"><pre></pre><textarea spellcheck="false" autocapitalize="off" autocomplete="off" autocorrect="off" aria-label="Game code"></textarea></div></div><div class="err" role="status"></div><div class="tools"><button type="button" class="btn accent" data-a="run">▶ Run my code</button><button type="button" class="btn ghost" data-a="orig">↺ Original code</button></div><div class="say" data-tip></div></div>`}
    </div>${o.insp === false ? "" : `<div class="insp"><b>🔍 Inspector: tap a thing, change its numbers while the game runs</b><div class="in2"><div class="tre"></div><div class="prp"></div></div></div>`}`;
    const cv = q("canvas", el), cover = q(".cover", el), ta = q("textarea", el), pre = q(".ed pre", el), err = q(".err", el), log = q("[data-log]", el), hud = q(".hud", el), tre = q(".tre", el), prp = q(".prp", el);
    const G = Tadpole.create(cv, {
      onError: (m) => { if (err) err.textContent = "👾 " + m; else console.error(m); paint(); },
      onLog: (t) => { log.hidden = false; log.textContent = "💬 " + t; },
      onFrame: () => { if (tick++ % 12) return; hud.innerHTML = `<span>FPS <b>${Math.round(G.fps)}</b></span><span>step <b>${G.steps}</b></span><span>things <b>${G.ents.length}</b></span>`; inspect(); },
    });
    const src = () => (ta ? ta.value : GE.EX[cur].code);
    const hl = () => { if (!ta) return; pre.innerHTML = GE.hl(ta.value, "js"); };
    const paint = () => { const b = q('[data-a="play"]', el); b.textContent = G.running ? "⏸ Pause" : "▶ Play"; cover.hidden = G.running; q("span", cover).textContent = G.error ? "👾 Oops!" : G.steps ? "⏸ Paused" : "▶ Tap to play"; q("small", cover).textContent = G.error ? "there's a mistake in the code" : ex().keys || ""; q('[data-a="mute"]', el).textContent = Tadpole.muted ? "🔇" : "🔊"; };
    const run = () => { const was = G.running; G.pause(); if (err) err.textContent = ""; log.hidden = true; sel = 0; G.load(src()); if (tre) { tre.dataset.k = ""; inspect(true); } return was; };
    const start = () => { G.play(); cv.focus({ preventScroll: true }); paint(); };
    const pick = (id) => {
      cur = id; const e = ex(); if (ta) { ta.value = e.code; hl(); q(".ed .scr", el).scrollTop = 0; const tip = q("[data-tip]", el); tip.hidden = !e.tip; tip.innerHTML = GE.links(e.tip || ""); }
      q(".play-keys", el).innerHTML = e.pad === 0 ? "" : `<div><button type="button" data-k="left" aria-label="left">◀</button>${e.pad === 4 ? '<button type="button" data-k="up" aria-label="up">▲</button><button type="button" data-k="down" aria-label="down">▼</button>' : ""}<button type="button" data-k="right" aria-label="right">▶</button></div><div>${e.fire ? '<button type="button" class="a" data-k="fire" aria-label="fire">B</button>' : ""}<button type="button" class="a" data-k="jump" aria-label="jump">A</button></div>`;
      run(); paint();
    };
    /* inspector */
    const P = ["x", "y", "vx", "vy", "w", "h", "angle", "scale", "gravity", "bounce", "drag", "alpha"];
    function inspect(force) {
      if (!tre) return;
      const list = G.ents.slice(0, 40), k = list.map((e) => e.id).join();
      if (tre.dataset.k !== k) { tre.dataset.k = k; if (!list.some((e) => e.id === sel)) sel = list[0] ? list[0].id : 0; tre.innerHTML = list.map((e) => `<button type="button" data-id="${e.id}" class="${e.id === sel ? "on" : ""}">${esc(e.tag)} <small>#${e.id}</small></button>`).join("") || '<span class="empty">nothing here</span>'; force = true; }
      const e = list.find((v) => v.id === sel);
      if (!e) { prp.innerHTML = ""; return; }
      if (force) prp.innerHTML = P.map((p) => `<label>${p}<input type="number" step="any" data-p="${p}"></label>`).join("");
      qa("input", prp).forEach((i) => { if (document.activeElement !== i) i.value = Math.round(e[i.dataset.p] * 100) / 100; });
    }
    if (tre) {
      tre.addEventListener("click", (ev) => { const b = ev.target.closest("[data-id]"); if (!b) return; sel = +b.dataset.id; qa("button", tre).forEach((x) => x.classList.toggle("on", x === b)); inspect(true); });
      prp.addEventListener("input", (ev) => { const e = G.ents.find((v) => v.id === sel), v = parseFloat(ev.target.value); if (e && isFinite(v)) { e[ev.target.dataset.p] = v; if (!G.running) { e.px = e.x; e.py = e.y; G.redraw(); } } });
    }
    const A = {
      play: () => { if (G.running) { G.pause(); paint(); } else { if (G.error) run(); if (!G.error) start(); } },
      step: () => { G.pause(); G.step(); tick = 0; paint(); cover.hidden = true; inspect(); },
      slow: (b) => { const on = G.speed === 1; G.speed = on ? 0.2 : 1; b.classList.toggle("on", on); b.setAttribute("aria-pressed", on); },
      dbg: (b) => { G.debug = !G.debug; b.classList.toggle("on", G.debug); b.setAttribute("aria-pressed", G.debug); if (!G.running) G.redraw(); },
      again: () => { run(); if (!G.error) start(); },
      run: () => { run(); if (!G.error) { start(); if (innerWidth < 860) cv.scrollIntoView({ block: "center", behavior: "smooth" }); } else paint(); },
      orig: () => { pick(cur); },
      mute: () => { Tadpole.muted = !Tadpole.muted; paint(); },
    };
    el.addEventListener("click", (e) => { const b = e.target.closest("[data-a]"), x = e.target.closest("[data-ex]"); if (b) A[b.dataset.a](b); else if (x) { qa("[data-ex]", el).forEach((y) => y.classList.toggle("on", y === x)); pick(x.dataset.ex); } });
    cover.addEventListener("click", A.play);
    /* hands: keyboard, touch, mouse */
    cv.addEventListener("keydown", (e) => { const k = KEYS[e.code]; if (!k || e.metaKey || e.ctrlKey) return; e.preventDefault(); if (!e.repeat) k.forEach(G.press); });
    cv.addEventListener("keyup", (e) => { const k = KEYS[e.code]; if (k) { e.preventDefault(); k.forEach(G.release); } });
    cv.addEventListener("blur", G.releaseAll);
    const at = (e) => { const r = cv.getBoundingClientRect(); G.worldMouse((e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height); };
    cv.addEventListener("pointermove", at);
    cv.addEventListener("pointerdown", (e) => { at(e); G.mouse.down = G.mouse.pressed = true; cv.setPointerCapture(e.pointerId); const s = G.state(); if (s && s.over && s.over.t > 0.6) { G.press("jump"); G.release("jump"); } });
    ["pointerup", "pointercancel"].forEach((n) => cv.addEventListener(n, () => (G.mouse.down = false)));
    const pad = q(".play-keys", el), names = (b) => (b.dataset.k === "up" ? ["up"] : b.dataset.k === "jump" ? ["jump"] : [b.dataset.k]);
    pad.addEventListener("pointerdown", (e) => { const b = e.target.closest("[data-k]"); if (!b) return; e.preventDefault(); b.setPointerCapture(e.pointerId); b.classList.add("dn"); names(b).forEach(G.press); if (!G.running && !G.error) { G.play(); paint(); } });
    ["pointerup", "pointercancel", "lostpointercapture"].forEach((n) => pad.addEventListener(n, (e) => { const b = e.target.closest("[data-k]"); if (b) { b.classList.remove("dn"); names(b).forEach(G.release); } }));
    pad.addEventListener("contextmenu", (e) => e.preventDefault());
    if (ta) {
      ta.addEventListener("input", hl);
      ta.addEventListener("keydown", (e) => { if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) { e.preventDefault(); A.run(); } else if (e.key === "Tab" && !e.shiftKey && ta.selectionStart !== ta.selectionEnd) { e.preventDefault(); ta.setRangeText("  ", ta.selectionStart, ta.selectionEnd, "end"); hl(); } });
    }
    // a game nobody can see takes a break
    const io = new IntersectionObserver((en) => { if (!en[0].isIntersecting && G.running) { G.pause(); paint(); } if (!cv.isConnected) io.disconnect(); });
    io.observe(cv);
    if (o.debug) A.dbg(q('[data-a="dbg"]', el));
    if (o.speed) A.slow(q('[data-a="slow"]', el));
    pick(cur);
    if (document.fonts) Promise.all([document.fonts.load('600 12px "Pixelify Sans"'), document.fonts.load('12px "Silkscreen"', '0')]).then(() => !G.running && G.redraw());
    el._game = G;
  }
})();
