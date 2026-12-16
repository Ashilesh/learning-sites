/* =========================================================
   Hands-on labs (1/3): everything about color.
   UX.labs.<id> = (el) => fills el; placed in chapters with UX.lab("<id>", title, sub).
   UX.state(el, fn) wires the sliders (UX.range) and chip rows (UX.chips) and calls fn(state) on every change.
   ========================================================= */
(function () {
  const L = UX.labs, { $, $$, range, chips, state } = UX, H = Hue;
  const rnd = (a, b) => a + Math.random() * (b - a), ri = (a, b) => Math.floor(rnd(a, b + 1));
  const say = (el, html, cls = "") => { el.className = "say " + cls; el.innerHTML = html; };
  const strip = (cols, f = (c) => c) => `<div class="strip">${cols.map((c, i) => `<span style="background:${c};color:${H.ink(c)}">${f(c, i)}</span>`).join("")}</div>`;

  /* ---------- repaint the whole book ---------- */
  L.paint = (el) => {
    const mine = localStorage.getItem("uxcolor-hue") !== null;
    el.innerHTML = `<div class="cols"><div>${range("h", "🎨 Hue", 0, 360, Math.round(UX.hue()), { u: "°", cls: "hue" })}<div class="row"><button type="button" class="btn ghost auto">🌈 Every chapter its own color</button></div></div><div><div class="kv"><div style="background:var(--vivid);color:var(--n-ink)"><b>Aa</b><span>bright fill, dark ink</span></div><div style="background:var(--accent);color:var(--on-accent)"><b>Aa</b><span>deep color, text on top</span></div></div><div class="say"></div></div></div>`;
    const s = $(".say", el); let live = false;
    const st = state(el, (v) => {
      if (live) UX.setHue(v.h);
      const dark = document.documentElement.dataset.theme === "dark", a = dark ? H.oklch(0.83, 0.12, v.h) : H.oklch(0.5, 0.16, v.h), o = dark ? "#1d1830" : "#ffffff";
      say(s, `${live || mine ? "Your hue" : "This page's hue"}: <b>${v.h}°</b>, ${H.name(H.oklch(0.72, 0.17, v.h))}. Text on the deep color has a contrast of <b>${H.contrast(a, o).toFixed(1)} : 1</b>. 4.5 is enough, so it can be read in <b>every</b> hue. Find out why in {{ch:oklch}}.`.replace(/\{\{.*?\}\}/g, (m) => UX.links(m)), "good");
    });
    live = true;
    $(".auto", el).addEventListener("click", () => { live = false; UX.setHue(null); st.set("h", Math.round(UX.hue())); say(s, "Back to a different color in every chapter. Walk through the book and watch the rainbow go round."); live = true; });
  };

  /* ---------- light: slide along the spectrum ---------- */
  L.spectrum = (el) => {
    const grad = Array.from({ length: 35 }, (_, i) => H.nm(380 + i * 10)).join(",");
    el.innerHTML = `${range("w", "🌈 Wavelength", 350, 750, 580, { u: " nm" })}<div style="height:22px;border:2.5px solid var(--ink);border-radius:10px;background:linear-gradient(90deg,#15101f 0 7.5%,${grad},#15101f 92.5%);margin-bottom:12px"></div><div class="stagebox"><svg viewBox="0 0 600 180" aria-hidden="true"><rect width="600" height="180" class="bg"/><path class="wv" fill="none" stroke-width="7" stroke-linecap="round"/></svg></div><div class="say"></div>`;
    const bg = $(".bg", el), wv = $(".wv", el), s = $(".say", el);
    state(el, ({ w }) => {
      const vis = w >= 380 && w <= 720, c = vis ? H.nm(w) : "#221c33", len = w / 5; let d = "";
      for (let x = -10; x <= 610; x += 3) d += `${d ? "L" : "M"}${x},${(90 + Math.sin((x / len) * 6.283) * 50).toFixed(1)}`;
      bg.setAttribute("fill", vis ? c : "#15101f"); wv.setAttribute("d", d); wv.setAttribute("stroke", vis ? H.ink(c) : "#5d5574");
      const t = w < 380 ? "👻 <b>Ultraviolet</b>. Waves too short for your eyes. Bees can see it, and some flowers paint secret landing strips with it." : w > 720 ? "👻 <b>Infrared</b>. Waves too long for your eyes. You can feel some of it as <b>warmth</b>." : w < 450 ? "🔮 <b>Violet</b>: short, fast wiggles." : w < 490 ? "🫐 <b>Blue</b>: quite short waves." : w < 515 ? "🦚 <b>Cyan / blue-green</b>." : w < 565 ? "🍀 <b>Green</b>: right in the middle, and where your eyes are at their sharpest." : w < 590 ? "🍋 <b>Yellow</b>: a narrow little slice." : w < 625 ? "🍊 <b>Orange</b>." : "🍓 <b>Red</b>: the longest waves you can see.";
      say(s, `${t} One wave is <b>${w} nanometers</b> long. A hair is about ${Math.round(80000 / w)} times thicker.`);
    });
  };

  /* ---------- eyes: after-image ---------- */
  L.afterimage = (el) => {
    const cone = (a, b, c, d) => `<rect width="300" height="200" fill="${d}"/><path d="M108 104 L150 188 L192 104Z" fill="${b}"/><circle cx="150" cy="76" r="50" fill="${a}"/><circle cx="150" cy="30" r="13" fill="${c}"/>`;
    el.innerHTML = `<div class="stagebox"><svg viewBox="0 0 300 200" class="pic" aria-label="An ice cream in strange colors with a dot in the middle"></svg></div><div class="row" style="margin-top:12px"><button type="button" class="btn go">👁️ Stare at the dot for 20 seconds</button></div><div class="say">Weird ice cream, isn't it? Press the button, look <b>only at the black dot</b>, and don't blink too much.</div>`;
    const pic = $(".pic", el), s = $(".say", el), b = $(".go", el), dot = '<circle cx="150" cy="92" r="4" fill="#000"/>';
    const strange = cone("#00c8c0", "#2d50ff", "#14b84a", "#f5c400") + dot; pic.innerHTML = strange; let t = 0;
    b.addEventListener("click", () => {
      clearInterval(t); pic.innerHTML = strange; let n = 20; b.disabled = true;
      t = setInterval(() => {
        if (!el.isConnected) return clearInterval(t);
        n--; say(s, `Keep looking at the dot… <b>${n}</b>`);
        if (n > 0) return;
        clearInterval(t); pic.innerHTML = `<rect width="300" height="200" fill="#fff"/>${dot}`; b.disabled = false; b.textContent = "↺ Again";
        say(s, "👻 See it? A <b>pink ice cream in a yellow-orange cone on a blue sky</b>, and there is nothing there! Your color sensors got tired of cyan, blue and yellow, so for a moment the <b>opposite</b> colors win.", "good");
      }, 1000);
    });
  };

  /* ---------- mixing light and ink ---------- */
  L.mix = (el) => {
    el.innerHTML = `${chips("m", [["light", "💡 Light (screens)"], ["ink", "🖨️ Ink (paper)"]])}<div class="cols"><div><div class="stagebox"><svg viewBox="0 0 300 220"><rect width="300" height="220" class="bg"/><g class="cs"></g></svg></div></div><div>${range("a", '<span class="na"></span>', 0, 100, 100, { u: "%" })}${range("b", '<span class="nb"></span>', 0, 100, 100, { u: "%" })}${range("c", '<span class="nc"></span>', 0, 100, 0, { u: "%" })}<div class="kv"><div class="res"><b>&nbsp;</b><span></span></div><div class="tgt"><b>🎯</b><span>mix me!</span></div></div><div class="say"></div><button type="button" class="btn ghost new">🎲 New target</button></div></div>`;
    const bg = $(".bg", el), cs = $(".cs", el), res = $(".res", el), tg = $(".tgt", el), s = $(".say", el); let target = "#ffff00", won = false, lastM = "";
    const calc = (m, a, b, c) => (m === "light" ? H.rgbHex([a, b, c].map((v) => v * 2.55)) : H.rgbHex(H.cmykRgb([a, b, c, 0])));
    const st = state(el, (v) => {
      const light = v.m === "light", N = light ? ["🔴 Red", "🟢 Green", "🔵 Blue"] : ["🩵 Cyan", "🩷 Magenta", "💛 Yellow"], k = [v.a, v.b, v.c];
      if (lastM && lastM !== v.m) { lastM = v.m; return fresh(); } lastM = v.m;
      ["na", "nb", "nc"].forEach((c, i) => ($("." + c, el).textContent = N[i]));
      bg.setAttribute("fill", light ? "#000" : "#fff");
      const one = (i) => calc(v.m, ...k.map((q, j) => (j === i ? q : 0)));
      cs.innerHTML = [[116, 84], [184, 84], [150, 140]].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="62" fill="${one(i)}" style="mix-blend-mode:${light ? "screen" : "multiply"}"/>`).join("");
      const out = calc(v.m, ...k), d = H.dist(out, target); res.style.background = out; res.style.color = H.ink(out); $("b", res).textContent = out; $("span", res).textContent = H.name(out);
      tg.style.background = target; tg.style.color = H.ink(target);
      const p = Math.max(0, Math.round(100 - d * 190));
      if (p >= 96 && !won) { won = true; UX.confetti(40); }
      say(s, p >= 96 ? "🎯 <b>Perfect match!</b> Take a new target." : `Match: <b>${p}%</b>. ${light ? "With light, more means <b>brighter</b>. All three at full power make white." : "With ink, more means <b>darker</b>. All three together make (nearly) black."}`, p >= 96 ? "good" : "");
    });
    const fresh = () => { won = false; const pick = () => [0, 25, 50, 75, 100][ri(0, 4)]; do { target = calc(st.m, pick(), pick(), pick()); } while (H.dist(target, st.m === "light" ? "#000000" : "#ffffff") < 0.3); st.set("a", 50); st.set("b", 50); st.set("c", 50); lastM = st.m; $('[data-r="a"]', el).dispatchEvent(new Event("input")); };
    $(".new", el).addEventListener("click", fresh);
  };

  /* ---------- the wheel ---------- */
  L.wheel = (el) => {
    el.innerHTML = `${chips("k", [["paint", "🖌️ Painter's wheel"], ["screen", "🖥️ Screen wheel"]])}<div class="cols"><div><svg viewBox="-112 -112 224 224" style="max-width:380px;margin:auto;cursor:pointer" class="w" role="img" aria-label="A color wheel with twelve slices"></svg></div><div>${range("i", "Turn the pointer", 0, 11, 0, { u: "" })}<div class="kv"><div class="a"></div><div class="b"></div></div><div class="say"></div></div></div>`;
    const svg = $(".w", el), PN = ["red", "red-orange", "orange", "yellow-orange", "yellow", "yellow-green", "green", "blue-green", "blue", "blue-violet", "violet", "red-violet"], SN = ["red", "orange", "yellow", "lime", "green", "spring green", "cyan", "azure", "blue", "violet", "magenta", "rose"];
    const st = state(el, ({ k, i }) => {
      const p = k === "paint", col = (j) => H.rgbHex(H.hslRgb([p ? H.rybHue(j * 30) : j * 30, 92, p && (j > 6 && j < 11) ? 46 : 50])), nm = p ? PN : SN, opp = (i + 6) % 12, a = (i / 12) * 6.283;
      svg.innerHTML = H.wheelSvg(12, { r: 42, sw: 2, fn: col }) + `<path d="M0,-36 L8,-18 L-8,-18Z" fill="var(--ink)" transform="rotate(${i * 30})"/><line x1="${Math.sin(a) * 18}" y1="${-Math.cos(a) * 18}" x2="${-Math.sin(a) * 36}" y2="${Math.cos(a) * 36}" stroke="var(--ink)" stroke-width="2.5" stroke-dasharray="4 4"/>` + [0, 4, 8].map((j) => `<circle cx="${Math.sin(j * 0.5236) * 88}" cy="${-Math.cos(j * 0.5236) * 88}" r="6" fill="#fff" stroke="#1d1830" stroke-width="2"/>`).join("");
      const put = (q, j, t) => { const n = $(q, el), c = col(j); n.style.background = c; n.style.color = H.ink(c); n.innerHTML = `<b>${nm[j]}</b><span>${t}</span>`; };
      put(".a", i, "your color"); put(".b", opp, "its opposite");
      const kind = i % 4 === 0 ? "a <b>primary</b> color: you can't mix it from the others" : i % 2 === 0 ? `a <b>secondary</b> color: ${nm[(i + 10) % 12]} + ${nm[(i + 2) % 12]}` : `a <b>tertiary</b> color: it sits between ${nm[(i + 11) % 12]} and ${nm[(i + 1) % 12]}`;
      const warm = p ? i <= 4 || i === 11 : i <= 2 || i >= 10, edge = p ? i === 5 || i === 10 : i === 3 || i === 9;
      say($(".say", el), `<b>${nm[i]}</b> is ${kind}. It feels <b>${edge ? "in between warm and cool" : warm ? "warm 🔥" : "cool ❄️"}</b>. The white dots mark the three primaries of this wheel.`);
    });
    svg.addEventListener("click", (e) => { const j = e.target.dataset.i; if (j == null) return; const r = $('[data-r="i"]', el); r.value = j; r.dispatchEvent(new Event("input")); });
  };

  /* ---------- hue, saturation, lightness ---------- */
  L.hsl = (el) => {
    el.innerHTML = `<div class="cols"><div><div class="stagebox big-sw" style="display:grid;place-items:center;min-height:210px;text-align:center"></div><div class="row" style="margin-top:10px"><button type="button" class="btn ghost" data-d="t">☁️ Tint</button><button type="button" class="btn ghost" data-d="s">🌚 Shade</button><button type="button" class="btn ghost" data-d="o">🌫️ Tone</button></div></div><div>${range("h", "🎡 Hue: which color?", 0, 360, 340, { u: "°", cls: "hue" })}${range("s", "🔊 Saturation: how strong?", 0, 100, 85, { u: "%" })}${range("l", "💡 Lightness: how light?", 0, 100, 60, { u: "%" })}<div class="say"></div></div></div>`;
    const box = $(".big-sw", el), s = $(".say", el);
    const st = state(el, (v, k) => {
      const c = H.rgbHex(H.hslRgb([v.h, v.s, v.l])); box.style.background = c; box.style.color = H.ink(c); box.innerHTML = `<div><div class="big">${H.name(c)}</div><code style="background:none">hsl(${v.h} ${v.s}% ${v.l}%)</code></div>`;
      say(s, v.l <= 4 ? "🌑 Lightness near 0 is <b>black</b>, whatever the other knobs say." : v.l >= 97 ? "☁️ Lightness near 100 is <b>white</b>. The hue is lost!" : v.s <= 6 ? "🌫️ No saturation: a <b>gray</b>. Turn the hue knob, and nothing happens!" : k === "h" ? "🎡 You walk round the wheel. The strength stays the same." : k === "s" ? (v.s < 45 ? "🌫️ Low saturation looks calm, dusty, grown-up." : "📣 High saturation shouts. Good for one button, tiring for a whole page.") : k === "l" ? (v.l > 72 ? "🍼 Light: a <b>pastel</b>, soft and quiet. Great for backgrounds." : v.l < 32 ? "🌚 Dark: serious and heavy. Great for text." : "The middle: most colors are loudest here.") : "Three knobs make every color on your screen. Try them one at a time.");
    });
    const nudge = { t: () => { st.set("l", Math.min(96, st.l + 12)); return "<b>Tint</b> = color + white. Lighter and softer."; }, s: () => { st.set("l", Math.max(5, st.l - 12)); return "<b>Shade</b> = color + black. Darker and heavier."; }, o: () => { st.set("s", Math.max(6, st.s - 18)); return "<b>Tone</b> = color + gray. Quieter, more natural."; } };
    $$("[data-d]", el).forEach((b) => b.addEventListener("click", () => { const t = nudge[b.dataset.d](); $('[data-r="h"]', el).dispatchEvent(new Event("input")); say(s, t, "good"); }));
  };

  /* ---------- one color, many codes ---------- */
  L.convert = (el) => {
    el.innerHTML = `<div class="cols"><div><label>Pick a color, or type a hex code</label><div class="row"><input type="color" value="#ff5fa2" aria-label="Color picker"><input type="text" value="#ff5fa2" maxlength="7" aria-label="Hex code" style="flex:1;margin:0" spellcheck="false"></div>${strip(["#ff5fa2"])}<div class="say"></div></div><div class="out2"></div></div>`;
    const cp = $("[type=color]", el), tx = $("[type=text]", el), o = $(".out2", el), s = $(".say", el);
    const f = (a, u = "") => a.map((v) => Math.round(v) + u).join(" ");
    const show = (hex) => {
      const c = H.hexRgb(hex); if (!c) return say(s, "A hex code is <code>#</code> plus 6 characters: 0–9 and a–f.", "warn");
      hex = H.rgbHex(c); cp.value = hex; const hs = H.rgbHsl(c), ok = H.rgbOklch(c), cm = H.rgbCmyk(c), st = $(".strip", el); st.innerHTML = `<span style="background:${hex};color:${H.ink(hex)}">${H.name(hex)}</span>`;
      const row = (n, v, t) => `<div><span><b>${n}</b><br><small class="muted">${t}</small></span><code>${v}</code></div>`;
      o.innerHTML = row("HEX", hex, "designers copy and paste this") + row("RGB", `rgb(${f(c)})`, "how much red, green, blue light") + row("HSL", `hsl(${Math.round(hs[0])} ${f(hs.slice(1), "%")})`, "easy for humans") + row("OKLCH", `oklch(${ok[0].toFixed(2)} ${ok[1].toFixed(3)} ${Math.round(ok[2])})`, "matches what eyes see") + row("CMYK", f(cm, "%"), "ink for printing (rough: a print shop uses profiles)");
      say(s, `The screen lights up <b>${Math.round(c[0] / 2.55)}% red</b>, <b>${Math.round(c[1] / 2.55)}% green</b> and <b>${Math.round(c[2] / 2.55)}% blue</b>. Best text on it: <b>${H.ink(hex) === "#ffffff" ? "white" : "dark"}</b>.`);
    };
    cp.addEventListener("input", () => { tx.value = cp.value; show(cp.value); }); tx.addEventListener("input", () => show(tx.value)); show("#ff5fa2");
  };

  /* ---------- HSL lies, OKLCH doesn't ---------- */
  L.perceptual = (el) => {
    el.innerHTML = `${range("l", "Lightness of every tile", 30, 85, 60, { u: "%" })}<label class="row" style="margin:0 0 8px"><input type="checkbox" class="g"> 👓 Show in gray (only the lightness is left)</label><b>HSL says these are all equally light:</b><div class="r1"></div><b>OKLCH says these are:</b><div class="r2"></div><div class="say"></div>`;
    const g = $(".g", el), hs = Array.from({ length: 12 }, (_, i) => i * 30); let last = {};
    const paint = (v) => {
      last = { ...v }; const gray = (c) => { const L0 = H.rgbOklab(H.hexRgb(c))[0]; return H.oklch(L0, 0, 0); }, m = g.checked ? gray : (c) => c;
      const a = hs.map((h) => m(H.rgbHex(H.hslRgb([h, 90, v.l])))), b = hs.map((h) => m(H.oklch(0.3 + v.l * 0.006, 0.14, h + 20)));
      const contrast = (cs) => { const q = cs.map((c) => H.contrast(c, "#ffffff")); return `${Math.min(...q).toFixed(1)} … ${Math.max(...q).toFixed(1)}`; };
      const tile = (c) => `<b style="color:#fff;font:700 1.1rem var(--f-body)">Aa</b>`;
      $(".r1", el).innerHTML = strip(a, tile); $(".r2", el).innerHTML = strip(b, tile);
      say($(".say", el), `${g.checked ? "👀 Top row: a wild zebra! Yellow is nearly white, blue nearly black. Bottom row: one even gray." : "Read the white <b>Aa</b> on every tile. In the top row it vanishes on yellow and cyan."}<br>Contrast with white text, top row: <b>${contrast(a)}</b>, bottom row: <b>${contrast(b)}</b>.`, g.checked ? "good" : "");
    };
    g.addEventListener("change", () => paint(last)); state(el, paint);
  };

  /* ---------- same color? ---------- */
  L.illusion = (el) => {
    el.innerHTML = `${chips("k", [["gray", "⬜ Two squares"], ["stripe", "🦓 Stripes"], ["cross", "➕ Two crosses"], ["check", "♟️ Chessboard"]])}<div class="stagebox"><svg viewBox="0 0 600 260" role="img" aria-label="An optical illusion with two patches of the same color"></svg></div><div class="row" style="margin-top:12px"><button type="button" class="btn pk">🔎 Take everything else away</button></div><div class="say"></div>`;
    const svg = $("svg", el), b = $(".pk", el), s = $(".say", el); let bare = false, k0 = "";
    const D = {
      gray: ["#8f8f8f", ["#2a2a2a", "#e9e9e9"], (c) => `<rect width="300" height="260" fill="#222"/><rect x="300" width="300" height="260" fill="#f1f1f1"/>`, (c) => `<rect x="105" y="85" width="90" height="90" fill="${c}"/><rect x="405" y="85" width="90" height="90" fill="${c}"/>`, "The left square looks lighter than the right one. Doesn't it?"],
      stripe: ["#d8508c", 0, () => `<rect width="600" height="260" fill="#fff"/>` + Array.from({ length: 9 }, (_, i) => `<rect y="${i * 29}" width="300" height="14.5" fill="#ffd000"/><rect x="300" y="${i * 29}" width="300" height="14.5" fill="#1d46d8"/>`).join(""), (c) => Array.from({ length: 5 }, (_, i) => `<rect x="90" y="${58 + i * 29 + 14.5}" width="120" height="14.5" fill="${c}"/><rect x="390" y="${58 + i * 29 + 14.5}" width="120" height="14.5" fill="${c}"/>`).join(""), "Pink on yellow stripes, and pink on blue stripes. The same pink?"],
      cross: ["#9a8f7c", 0, () => `<rect width="300" height="260" fill="#f0c000"/><rect x="300" width="300" height="260" fill="#6b4fa8"/>`, (c) => [150, 450].map((x) => `<path d="M${x - 14} 60h28v56h56v28h-56v56h-28v-56h-56v-28h56z" fill="${c}"/>`).join(""), "One cross looks bluish gray, the other one golden."],
      check: ["#777777", 0, () => { let o = `<rect width="600" height="260" fill="#ddd"/>`; for (let y = 0; y < 5; y++) for (let x = 0; x < 11; x++) o += `<rect x="${x * 54.6}" y="${y * 52}" width="54.6" height="52" fill="${(x + y) % 2 ? (x > 5 ? "#4a4a4a" : "#777777") : x > 5 ? "#777777" : "#c9c9c9"}"/>`; return o + `<rect x="327" width="273" height="260" fill="#1a1440" opacity="0"/>`; }, (c) => `<rect x="${3 * 54.6}" y="104" width="54.6" height="52" fill="${c}" stroke="#ff2f7d" stroke-width="3"/><rect x="${8 * 54.6}" y="104" width="54.6" height="52" fill="${c}" stroke="#ff2f7d" stroke-width="3"/>`, "A dark square in the light, a light square in the shadow. Look at the two pink frames."],
    };
    const paint = ({ k }) => { if (k !== k0) { bare = false; k0 = k; } const d = D[k]; svg.innerHTML = (bare ? `<rect width="600" height="260" fill="#fff"/>` : d[2](d[0])) + d[3](d[0]); b.innerHTML = bare ? "↺ Put it back" : "🔎 Take everything else away"; say(s, bare ? `🤯 <b>Exactly the same color</b>, <code>${d[0]}</code>. Your brain never sees a color alone. It always compares it with its neighbors.` : d[4], bare ? "good" : ""); };
    const st = state(el, paint); b.addEventListener("click", () => { bare = !bare; paint(st); });
  };

  /* ---------- harmonies ---------- */
  L.harmony = (el) => {
    el.innerHTML = `${range("h", "🎡 Base hue", 0, 360, 350, { u: "°", cls: "hue" })}${chips("k", [["complementary", "↔ Complementary"], ["analogous", "🤝 Analogous"], ["triadic", "🔺 Triadic"], ["split", "🔱 Split"], ["square", "⬛ Square"], ["mono", "🎚️ Mono"]])}<div class="cols"><div><svg class="w" viewBox="-112 -112 224 224" style="max-width:300px;margin:auto" role="img" aria-label="Color wheel with the chosen harmony"></svg></div><div><div class="stagebox poster"></div></div></div><div class="pal"></div><div class="say"></div>`;
    const T = { complementary: "<b>Opposites.</b> The loudest pair there is. Let one lead, and use the other for tiny accents.", analogous: "<b>Neighbors.</b> Always peaceful, like a sunset. Add one strong contrast, or it gets sleepy.", triadic: "<b>Three friends</b>, equally far apart. Playful and lively, like toys. Let one lead.", split: "A color plus the <b>two neighbors of its opposite</b>. Nearly as exciting as opposites, but easier to get right.", square: "<b>Four colors</b>, evenly spread. Rich, and hard to balance. One star, three helpers!", mono: "<b>One hue</b>, light to dark. It can't clash. Use lightness to make things stand out." };
    state(el, ({ h, k }) => {
      const off = H.HARMONY[k], cs = k === "mono" ? [0.42, 0.62, 0.8, 0.93].map((l, i) => H.oklch(l, [0.12, 0.18, 0.11, 0.04][i], h)) : off.map((d) => H.oklch(0.7, 0.18, h + d));
      const p = k === "mono" ? [[h, 62], [h, 80], [h, 98]] : off.map((d) => [h + d, 82]), xy = ([a, r]) => [Math.sin((a * Math.PI) / 180) * r, -Math.cos((a * Math.PI) / 180) * r];
      $(".w", el).innerHTML = H.wheelSvg(36, { r: 48, sw: 0.5, fn: (i) => H.oklch(0.72, 0.17, i * 10) }) + `<polygon points="${p.map((q) => xy(q).join()).join(" ")}" fill="none" stroke="var(--ink)" stroke-width="3" stroke-linejoin="round"/>` + p.map((q, i) => { const [x, y] = xy(q); return `<circle cx="${x}" cy="${y}" r="${i ? 8 : 11}" fill="${cs[Math.min(i, cs.length - 1)]}" stroke="#fff" stroke-width="3"/><circle cx="${x}" cy="${y}" r="${i ? 9.5 : 12.5}" fill="none" stroke="#1d1830" stroke-width="1.5"/>`; }).join("");
      const [a, b = a, c = b, d = c] = cs, bg = H.oklch(0.96, 0.025, h), ink = H.oklch(0.28, 0.06, h);
      $(".poster", el).innerHTML = `<svg viewBox="0 0 300 220"><rect width="300" height="220" fill="${bg}"/><circle cx="222" cy="72" r="108" fill="${a}"/><path d="M182 104l40 92 40-92z" fill="${c}"/><circle cx="222" cy="78" r="44" fill="${b}"/><circle cx="222" cy="36" r="12" fill="${d}"/><text x="18" y="62" style="font:800 30px var(--f-head);fill:${ink}">Scoop</text><text x="18" y="94" style="font:800 30px var(--f-head);fill:${ink}">Fest</text><rect x="18" y="150" width="96" height="36" rx="18" fill="${b}"/><text x="66" y="173" text-anchor="middle" style="font:700 14px var(--f-body);fill:${H.ink(b)}">Join us</text></svg>`;
      $(".pal", el).innerHTML = strip(cs, (x) => x); say($(".say", el), T[k]);
    });
  };

  /* ---------- 60 / 30 / 10 ---------- */
  L.sixty = (el) => {
    const P = { berry: ["#fff3f7", "#7a1f4b", "#ffb400"], sea: ["#eef8fb", "#14506b", "#ff6f4f"], mint: ["#f1fbf4", "#1f6b4a", "#ff5fa2"], night: ["#1b1830", "#4b4388", "#ffd23f"] };
    el.innerHTML = `${chips("p", [["berry", "🍓 Berry"], ["sea", "🌊 Sea"], ["mint", "🍃 Mint"], ["night", "🌙 Night"]])}<div class="cols"><div>${range("a", "Accent color", 0, 70, 10, { u: "%" })}${range("b", "Second color", 10, 70, 30, { u: "%" })}<div class="bar"></div><div class="say"></div></div><div><div class="stagebox room"></div></div></div>`;
    state(el, ({ p, a, b }) => {
      const [m, s2, ac] = P[p]; b = Math.min(b, 95 - a); const c = 100 - a - b, big = a / 10, w = Math.min(1.9, 0.55 + a / 24);
      $(".bar", el).innerHTML = `<div class="strip"><span style="flex:${c};background:${m};color:${H.ink(m)}">${c}%</span><span style="flex:${b};background:${s2};color:${H.ink(s2)}">${b}%</span>${a ? `<span style="flex:${a};background:${ac};color:${H.ink(ac)}">${a}%</span>` : ""}</div>`;
      const hh = 26 + b * 1.55;
      $(".room", el).innerHTML = `<svg viewBox="0 0 300 220"><rect width="300" height="220" fill="${m}"/><rect y="${220 - hh}" width="300" height="${hh}" fill="${s2}"/><rect x="28" y="106" width="132" height="66" rx="16" fill="${s2}" stroke="${H.mix(s2, "#000000", 0.35)}" stroke-width="2"/><rect x="20" y="132" width="148" height="48" rx="14" fill="${H.mix(s2, "#ffffff", 0.16)}"/>${a ? `<rect x="${62 - 20 * w}" y="${122 - 18 * w + 12}" width="${38 * w}" height="${34 * w}" rx="7" fill="${ac}"/><path d="M${236 - 24 * w} ${92} L${236 + 24 * w} ${92} L${236 + 14 * w} ${92 - 36 * w} L${236 - 14 * w} ${92 - 36 * w}Z" fill="${ac}"/>` : ""}<path d="M236 92v96M220 190h32" stroke="${H.ink(m)}" stroke-width="4"/>${big > 2.4 ? `<rect x="100" y="14" width="${big * 22}" height="${big * 12}" fill="${ac}"/>` : ""}</svg>`;
      say($(".say", el), !a ? "😴 No accent. Calm, but where should I look?" : a <= 14 && b >= 20 && b <= 40 ? "😍 <b>Balanced!</b> Much quiet color, some second color, and a pinch of accent. The eye jumps straight to the pillow." : a > 25 ? "🤯 The accent is everywhere, so <b>nothing</b> is special anymore. It's just loud." : b > 45 ? "🥊 Two colors fight for the first place. Who's the boss?" : "🙂 Nearly. Aim for about 60 / 30 / 10.", a <= 14 && a > 0 && b >= 20 && b <= 40 ? "good" : a > 25 ? "bad" : "warn");
    });
  };

  /* ---------- moods ---------- */
  L.moods = (el) => {
    const M = {
      calm: ["😌 Calm", 220, 0.06, 0.95, 0.5, "Breathe", "Light, cool and soft. Few strong contrasts, much empty space.", "🧘", 18, 500], party: ["🎉 Party", 350, 0.2, 0.9, 0.66, "Let's go!", "Warm and very saturated, with colors that are far apart.", "🪩", 26, 800], luxury: ["💎 Luxury", 85, 0.07, 0.18, 0.78, "Reserve", "Very dark, hardly any color, one touch of gold.", "⌚", 2, 400], kids: ["🧸 Kids", 95, 0.17, 0.96, 0.72, "Play", "Clear primary colors, big round shapes.", "🦖", 30, 800], nature: ["🌿 Nature", 140, 0.1, 0.95, 0.45, "Grow", "Greens and browns, a little dusty, like real leaves.", "🪴", 14, 600], serious: ["🏦 Trust", 255, 0.11, 0.97, 0.42, "Continue", "Deep blue, lots of white, nothing wild.", "📈", 8, 600], danger: ["⚠️ Alarm", 27, 0.21, 0.94, 0.55, "Stop!", "Strong red with high contrast. Use it only when it matters.", "🧯", 6, 800],
    };
    el.innerHTML = `${chips("m", Object.entries(M).map(([k, v]) => [k, v[0]]))}<div class="cols"><div class="sc"></div><div><div class="pal"></div><div class="say"></div></div></div>`;
    state(el, ({ m }) => {
      const [, h, c, bl, al, cta, why, e, r, w] = M[m], dark = bl < 0.5, bg = H.oklch(bl, c * 0.22, h), a = H.oklch(al, c, h), b2 = H.oklch(dark ? 0.28 : bl - 0.07, c * 0.5, m === "kids" ? 230 : m === "party" ? 300 : h), t = H.oklch(dark ? 0.94 : 0.26, 0.03, h), ac = H.oklch(al, c, m === "kids" ? 30 : m === "party" ? 200 : h + 20);
      $(".sc", el).innerHTML = UX.phone(`<div class="u-h" style="font-weight:${w};letter-spacing:${m === "luxury" ? ".14em" : 0}">${m === "luxury" ? "SCOOPS" : "Scoops"}</div><div class="u-img" style="background:${b2};border-radius:${r}px;min-height:120px;font-size:4rem">${e}</div><p>The same words, the same boxes. Only color, corners and letters change.</p><div class="u-row"><span class="u-chip" style="background:${ac};color:${H.ink(ac)};border:0;border-radius:${r}px">New</span><b>3.50</b></div><span class="u-btn" style="background:${a};color:${H.ink(a)};border-radius:${r}px;font-weight:${w}">${cta}</span>`, { t: "Scoops", st: `--u-bg:${bg};--u-t:${t}` });
      $(".pal", el).innerHTML = strip([bg, b2, a, ac, t], (x) => x); say($(".say", el), why);
    });
  };

  /* ---------- ramp builder ---------- */
  L.ramp = (el) => {
    el.innerHTML = `<div class="row"><input type="color" value="#e6397f" aria-label="Brand color"><span class="hand" style="font-size:1.1rem">Pick one brand color, and get the whole family.</span></div><div class="r"></div><div class="cols"><div class="u"></div><div><div class="say"></div><div class="cd1"></div></div></div>`;
    const cp = $("input", el);
    const show = () => {
      const r = H.ramp(cp.value), n = H.ramp(H.oklch(0.6, 0.018, H.rgbOklch(H.hexRgb(cp.value))[2])), S = H.STEPS, firstOk = r.findIndex((c) => H.contrast(c, "#ffffff") >= 4.5);
      const row = (x) => strip(x, (c, i) => `<b>${S[i]}</b>${H.contrast(c, "#ffffff") >= 4.5 ? "Aa✓" : ""}`);
      $(".r", el).innerHTML = `<b>Brand</b>${row(r)}<b>Gray with a drop of the brand color in it</b>${row(n)}`;
      $(".u", el).innerHTML = UX.phone(`<div class="u-bar" style="background:${r[8]};color:#fff">Scoops</div><div class="u-card" style="background:${r[0]};border:1.5px solid ${r[2]}"><b style="color:${r[8]}">Today: berry sorbet</b><span class="u-s" style="color:${n[7]}">Step 50 as background, 200 as border, 800 as title.</span></div><div class="u-in ph0" style="border-color:${n[5]};color:${n[6]}">Your name</div><span class="u-btn" style="background:${r[firstOk]};color:#fff">Order (${S[firstOk]})</span><span class="u-btn sec" style="color:${r[7]}">Maybe later (700)</span>`, { t: "Scoops", cls: "low", st: `--u-t:${n[10]}` });
      say($(".say", el), `White text can be read from step <b>${S[firstOk]}</b> on (marked Aa✓). So <b>${S[firstOk]}</b> is the step for your main button.`, "good");
      $(".cd1", el).innerHTML = UX.codeBox(":root {\n" + [1, 3, 5, 6, 8].map((i) => `  --brand-${S[i]}: ${r[i]};`).join("\n") + `\n  --gray-100: ${n[1]};\n  --gray-700: ${n[7]};\n}`, { lang: "css", title: "colors.css" });
    };
    cp.addEventListener("input", show); show();
  };

  /* ---------- contrast checker ---------- */
  L.contrast = (el) => {
    el.innerHTML = `<div class="cols"><div><div class="row"><label style="margin:0">Text <input type="color" class="t" value="#9aa3b5"></label><label style="margin:0">Background <input type="color" class="b" value="#ffffff"></label><button type="button" class="btn ghost sw1">⇄ Swap</button><button type="button" class="btn fix">🪄 Fix it</button></div><div class="chips pre">${[["#9aa3b5", "#ffffff", "pale gray"], ["#ffffff", "#ffd400", "white on yellow"], ["#ff3b30", "#1a8f3c", "red on green"], ["#1d1830", "#ffd400", "dark on yellow"], ["#767676", "#ffffff", "just enough"]].map((p) => `<button type="button" data-t="${p[0]}" data-b="${p[1]}">${p[2]}</button>`).join("")}</div><div class="stagebox pv" style="padding:18px;display:grid;gap:6px;align-content:center"><b style="font-size:26px;line-height:1.15">Big title</b><span style="font-size:16px">Small text: one scoop of vanilla, please.</span><span style="font-size:30px;line-height:1">☎ ✉ ★</span></div></div><div><div class="kv"><div><b class="cr"></b><span>contrast ratio</span></div><div><b class="lc"></b><span>APCA-style Lc</span></div></div><div class="out2"></div><div class="say"></div></div></div>`;
    const t = $(".t", el), b = $(".b", el), pv = $(".pv", el), s = $(".say", el);
    const show = () => {
      const c = H.contrast(t.value, b.value); pv.style.background = b.value; pv.style.color = t.value; $(".cr", el).textContent = c.toFixed(2) + " : 1"; $(".lc", el).textContent = Math.round(Math.abs(H.lc(t.value, b.value)));
      const row = (n, m) => `<div><span>${n}</span><b class="${c >= m ? "ok" : "no"}" style="color:var(--${c >= m ? "ok" : "no"}-t)">${c >= m ? "✔ pass" : "✘ fail"} (${m}:1)</b></div>`;
      $(".out2", el).innerHTML = row("Normal text (AA)", 4.5) + row("Large text (AA), icons, borders", 3) + row("Normal text, extra strict (AAA)", 7);
      say(s, c < 3 ? "🐘 Ella: “Is there something written there?”" : c < 4.5 ? "🐘 Ella: “The big words, yes. The small ones… I'd need my glasses.”" : c < 7 ? "🐘 Ella: “I can read that!”" : "🐘 Ella: “I could read that in the sun, without my glasses!”", c < 3 ? "bad" : c < 4.5 ? "warn" : "good");
    };
    [t, b].forEach((x) => x.addEventListener("input", show));
    $(".pre", el).addEventListener("click", (e) => { const q = e.target.closest("button"); if (q) { t.value = q.dataset.t; b.value = q.dataset.b; show(); } });
    $(".sw1", el).addEventListener("click", () => { [t.value, b.value] = [b.value, t.value]; show(); });
    $(".fix", el).addEventListener("click", () => {
      const o = H.rgbOklch(H.hexRgb(t.value)), go = (d) => { for (let L0 = o[0]; L0 >= 0 && L0 <= 1; L0 += d) { const h = H.oklch(L0, o[1], o[2]); if (H.contrast(h, b.value) >= 4.55) return [Math.abs(L0 - o[0]), h]; } return [9, d < 0 ? "#000000" : "#ffffff"]; };
      if (H.contrast(t.value, b.value) >= 4.5) return say(s, "Nothing to fix. That already passes.", "good");
      t.value = [go(-0.01), go(0.01)].sort((x, y) => x[0] - y[0])[0][1]; show(); s.innerHTML += `<br>🪄 Same hue, only the <b>lightness</b> moved, to <code>${t.value}</code>.`;
    });
    show();
  };

  /* ---------- color blindness ---------- */
  L.cvd = (el) => {
    el.innerHTML = `${chips("t", [["none", "👀 Typical"], ["deutan", "Deutan (weak green)"], ["protan", "Protan (weak red)"], ["tritan", "Tritan (weak blue)"], ["mono", "⚫ No color at all"]])}<label class="row" style="margin:0 0 10px"><input type="checkbox" class="ic"> 🪄 Add icons, words and patterns</label><div class="cols"><div class="ph1"></div><div><div class="ch1 stagebox" style="background:#fff"></div><div class="say"></div></div></div>`;
    const ic = $(".ic", el); let st = {};
    const T = { none: "Most people see it like this. Now try the others.", deutan: "The most common kind: about <b>1 man in 20</b> has it. Green and red drift towards the same mustard.", protan: "Red gets <b>dark</b> and looks like brown or olive. A red warning on black nearly disappears.", tritan: "Rare, and as common in women as in men. Blue looks greenish, yellow looks pink.", mono: "Very rare. But everybody sees this on a black-and-white printout!" };
    const paint = (v) => {
      st = { ...v }; const c = (h) => H.cvd(h, v.t), on = ic.checked, ok = c("#2f9e44"), bad = c("#d6452b"), wait = c("#b0861a");
      const row = (n, col, sym, w) => `<div class="u-card ln"><div class="u-row"><span><b>${n}</b><br><span class="u-s">2 scoops</span></span>${on ? `<b style="color:${col}">${sym} ${w}</b>` : `<i style="width:22px;height:22px;border-radius:50%;background:${col}"></i>`}</div></div>`;
      $(".ph1", el).innerHTML = UX.phone(`<div class="u-h">Orders</div>${row("Ella", ok, "✔", "Ready")}${row("Toto", bad, "✖", "Failed")}${row("Mimi", wait, "⏳", "Waiting")}${row("Bo", ok, "✔", "Ready")}`, { t: "Scoops", cls: "low" });
      const L1 = [[0, 60], [1, 48], [2, 52], [3, 30], [4, 22]], L2 = [[0, 30], [1, 38], [2, 33], [3, 50], [4, 66]], path = (a) => a.map(([x, y], i) => `${i ? "L" : "M"}${40 + x * 60},${150 - y * 1.7}`).join("");
      $(".ch1", el).innerHTML = `<svg viewBox="0 0 330 170"><path d="M34 10V150H310" fill="none" stroke="#1d1830" stroke-width="2"/><path d="${path(L1)}" fill="none" stroke="${c("#d6452b")}" stroke-width="5"/><path d="${path(L2)}" fill="none" stroke="${c("#4f9a3a")}" stroke-width="5" ${on ? 'stroke-dasharray="3 9" stroke-linecap="round"' : ""}/>${on ? '<text x="284" y="128" style="fill:#1d1830">cones</text><text x="286" y="34" style="fill:#1d1830">cups</text>' : `<circle cx="60" cy="18" r="6" fill="${c("#d6452b")}"/><text x="70" y="23" style="fill:#1d1830">cones</text><circle cx="124" cy="18" r="6" fill="${c("#4f9a3a")}"/><text x="134" y="23" style="fill:#1d1830">cups</text>`}</svg>`;
      say($(".say", el), T[v.t] + (on ? "<br>✅ With a symbol, a word or a dash, <b>nobody needs the color</b> anymore. It's a bonus." : v.t === "none" ? "" : "<br>Which order failed? Hard to say!"), on ? "good" : v.t === "none" ? "" : "warn");
    };
    ic.addEventListener("change", () => paint(st)); state(el, paint);
  };

  /* ---------- dark mode ---------- */
  L.dark = (el) => {
    const O = [["bg", "Very dark gray instead of pure black", "Pure black with pure white text glows and smears. Dark gray is calmer."], ["tx", "Off-white text", "Not #fff everywhere: titles bright, small print softer."], ["ac", "Lighter, less saturated accent", "Strong blue on black is hard to read. A lighter, softer blue isn't."], ["el", "Lighter surfaces instead of shadows", "Nobody can see a shadow in the dark. What's closer gets lighter."], ["im", "Dim the pictures a little", "A white picture at night is like a torch in your face."]];
    el.innerHTML = `<div class="cols"><div class="ph1"></div><div><div class="opts2">${O.map(([k, t]) => `<label><input type="checkbox" value="${k}"> ${t}</label>`).join("")}</div><div class="say"></div></div></div>`;
    const show = (last) => {
      const on = Object.fromEntries($$("input", el).map((i) => [i.value, i.checked])), n = Object.values(on).filter(Boolean).length, bg = on.bg ? "#17151f" : "#000000", card = on.el ? "#272433" : bg, up = on.el ? "#353146" : bg, t = on.tx ? "#e9e7f2" : "#ffffff", s = on.tx ? "#b3b0c4" : "#ffffff", a = on.ac ? "#a9bfff" : "#1f2bff", im = on.im ? "#5a4450" : "#ffffff", sh = on.el ? "none" : "0 6px 14px #000";
      $(".ph1", el).innerHTML = UX.phone(`<div class="u-h">Good night 🌙</div><div class="u-card" style="background:${card};box-shadow:${sh}"><div class="u-img" style="background:${im}">🍨</div><b>Midnight scoop</b><span class="u-s" style="color:${s}">Dark chocolate with stars</span></div><p>Open until <span style="color:${a};text-decoration:underline">two o'clock</span>.</p><span class="u-btn" style="background:${a};color:${H.ink(a)}">Order now</span><div class="u-card" style="background:${up};box-shadow:${sh}"><span class="u-s" style="color:${s}">🔔 A message floating on top</span></div>`, { t: "Scoops", st: `--u-bg:${bg};--u-t:${t}` });
      const l = last && O.find((o) => o[0] === last.value && last.checked); say($(".say", el), l ? l[2] : n === 5 ? "🌙 <b>Lovely.</b> That's a dark mode, not an inverted page." : "This is what you get if you just flip the colors. Tick the fixes one by one.", n === 5 ? "good" : l ? "" : "warn");
      if (n === 5 && last) { $(".say", el).className = "say good"; $(".say", el).innerHTML = "🌙 <b>Lovely.</b> That's a real dark mode, not just an inverted page."; }
    };
    el.addEventListener("change", (e) => show(e.target)); show();
  };

  /* ---------- colors in charts ---------- */
  L.chart = (el) => {
    const D = [["Mon", 18], ["Tue", 22], ["Wed", 25], ["Thu", 31], ["Fri", 52], ["Sat", 74], ["Sun", 61]], heat = Array.from({ length: 7 }, (_, r) => Array.from({ length: 8 }, (_, c) => Math.max(0, Math.min(1, (D[r][1] / 80) * (0.35 + Math.sin((c / 7) * 3.1) * 0.9)))));
    el.innerHTML = `${chips("p", [["rain", "🌈 Rainbow"], ["seq", "🪜 Light to dark"], ["div", "↔ Two directions"], ["one", "☝️ Gray + one color"]])}${chips("t", [["none", "👀 Typical eyes"], ["deutan", "Weak green"], ["mono", "⚫ Printed in gray"]])}<div class="cols"><div class="stagebox a" style="background:#fff"></div><div class="stagebox b" style="background:#fff"></div></div><div class="say"></div>`;
    const R = ["#e6194b", "#f58231", "#ffe119", "#3cb44b", "#42d4f4", "#4363d8", "#911eb4"];
    state(el, ({ p, t }) => {
      const V = (v, i) => H.cvd(p === "rain" ? R[Math.min(6, Math.floor(v * 7))] : p === "seq" ? H.mix("#e8f0ff", "#16317d", v, "oklab") : p === "div" ? (v < 0.5 ? H.mix("#b5541c", "#f5f3ee", v * 2) : H.mix("#f5f3ee", "#1d5fa8", v * 2 - 1)) : v > 0.82 ? "#d81e6f" : H.mix("#f1f1f4", "#a9a8b6", v), t);
      const bar = (i) => H.cvd(p === "rain" ? R[i] : p === "seq" ? "#3456b0" : p === "div" ? (D[i][1] >= 40 ? "#1d5fa8" : "#b5541c") : i === 5 ? "#d81e6f" : "#b9b8c5", t);
      $(".a", el).innerHTML = `<svg viewBox="0 0 300 190"><text x="12" y="20" style="fill:#1d1830;font-size:15px">Scoops sold per day${p === "div" ? " (over / under 40)" : ""}</text>${D.map(([n, v], i) => `<rect x="${16 + i * 40}" y="${164 - v * 1.75}" width="30" height="${v * 1.75}" rx="3" fill="${bar(i)}"/><text x="${31 + i * 40}" y="181" text-anchor="middle" style="fill:#1d1830">${n}</text>`).join("")}${p === "one" ? '<text x="231" y="30" text-anchor="middle" style="fill:#a3124f;font-weight:700">74!</text>' : ""}</svg>`;
      $(".b", el).innerHTML = `<svg viewBox="0 0 300 190"><text x="12" y="20" style="fill:#1d1830;font-size:15px">Busy hours</text>${heat.map((r, y) => r.map((v, x) => `<rect x="${46 + x * 31}" y="${30 + y * 21}" width="29" height="19" rx="3" fill="${V(v)}"/>`).join("") + `<text x="12" y="${45 + y * 21}" style="fill:#1d1830;font-size:12px">${D[y][0]}</text>`).join("")}</svg>`;
      say($(".say", el), { rain: "🌈 Cheerful, but what does purple mean? More or less than green? A rainbow has <b>no order</b> the eye can feel, and it falls apart in gray.", seq: "🪜 <b>Sequential</b>: little → much is light → dark. You can read it without a legend, even in black and white.", div: "↔ <b>Diverging</b>: two colors, and a pale middle that <b>means something</b> (average, zero, the goal). In gray the two ends look alike, so add labels.", one: "☝️ <b>Highlight</b>: everything is gray, except the thing you want to say. Saturday is the star. Simple, and it nearly always works." }[p], p === "rain" ? "warn" : "good");
    });
  };

  /* ---------- gradients ---------- */
  L.gradient = (el) => {
    el.innerHTML = `<div class="row"><input type="color" class="x" value="#1f4bff" aria-label="First color"><input type="color" class="y" value="#ffd400" aria-label="Second color"><div class="chips pre" style="margin:0">${[["#1f4bff", "#ffd400", "blue → yellow"], ["#ff2e7e", "#ffb300", "sunset"], ["#00b894", "#e83e8c", "green → pink"], ["#ffffff", "#1f4bff", "white → blue"]].map((p) => `<button type="button" data-x="${p[0]}" data-y="${p[1]}">${p[2]}</button>`).join("")}</div></div><div class="g"></div><div class="say"></div><div class="cd1"></div>`;
    const x = $(".x", el), y = $(".y", el);
    const show = () => {
      const N = 24, S = [["srgb", "The old way (sRGB)"], ["oklab", "Even steps (OKLab)"], ["oklch", "Round the wheel (OKLCH)"]], ch = (c) => H.rgbOklch(H.hexRgb(c))[1];
      $(".g", el).innerHTML = S.map(([k, n]) => { const cs = Array.from({ length: N + 1 }, (_, i) => H.mix(x.value, y.value, i / N, k)); return `<b>${n}</b><div style="height:60px;border:2.5px solid var(--ink);border-radius:14px;margin:4px 0 12px;background:linear-gradient(90deg,${cs.join(",")});display:grid;place-items:center"><span style="width:34px;height:34px;border-radius:50%;background:${cs[N / 2]};border:3px solid #fff;box-shadow:0 0 0 2px #1d1830"></span></div>`; }).join("");
      const m = ch(H.mix(x.value, y.value, 0.5, "srgb")), e = (ch(x.value) + ch(y.value)) / 2;
      say($(".say", el), m < e * 0.45 ? "🌫️ Look at the dot in the middle of the first strip: a <b>muddy gray</b>! Opposite colors cancel each other out. Going round the wheel keeps the color alive." : "These two are close to each other, so all three ways look fine.", m < e * 0.45 ? "warn" : "good");
      $(".cd1", el).innerHTML = UX.codeBox(`.hero {\n  background: linear-gradient(in oklch 90deg, ${x.value}, ${y.value});\n}`, { lang: "css" });
    };
    [x, y].forEach((c) => c.addEventListener("input", show)); $(".pre", el).addEventListener("click", (e) => { const q = e.target.closest("button"); if (q) { x.value = q.dataset.x; y.value = q.dataset.y; show(); } }); show();
  };

  /* ---------- states of a button ---------- */
  L.states = (el) => {
    el.innerHTML = `<div class="row"><input type="color" value="#2f5bea" aria-label="Button color"><span class="hand" style="font-size:1.1rem">One color in, five states out. Same hue, only the lightness moves.</span></div><div class="g"></div><div class="say"></div>`;
    const cp = $("input", el);
    const show = () => {
      const [l, c, h] = H.rgbOklch(H.hexRgb(cp.value)), mk = (d, cc = c) => H.oklch(H.clamp(l + d), cc, h), t = H.ink(cp.value), dir = l > 0.4 ? -1 : 1;
      const S = [["Normal", mk(0), "waiting for you"], ["Hover", mk(0.06 * dir), "the mouse is above it"], ["Pressed", mk(0.13 * dir), "the finger is down"], ["Focus", mk(0), "reached with the keyboard", "outline:4px solid " + mk(dir * 0.15) + ";outline-offset:3px"], ["Disabled", H.oklch(0.87, 0.01, h), "not now", "color:#6a6878"], ["Busy", mk(0.02), "working on it"]];
      $(".g", el).innerHTML = `<div class="pics s">${S.map(([n, b, w, st = ""]) => `<div><div class="p" style="--pbg:#fff"><span style="display:inline-grid;place-items:center;min-height:46px;padding:0 20px;border-radius:12px;font:700 16px var(--f-body);background:${b};color:${t};${st}">${n === "Busy" ? "⏳ Ordering…" : "Order"}</span></div><div class="b"><h4>${n}</h4>${w}<br><code>${b}</code></div></div>`).join("")}</div>`;
      const k = H.contrast(cp.value, t), w = H.contrast(cp.value, "#ffffff"); say($(".say", el), `Text on the button: <b>${k.toFixed(1)} : 1</b> ${k >= 4.5 ? "✔" : "✘ (too weak!)"}. Button against a white page: <b>${w.toFixed(1)} : 1</b> ${w >= 3 ? "✔ easy to spot" : "✘ it nearly melts into the page"}.`, k >= 4.5 && w >= 3 ? "good" : "warn");
    };
    cp.addEventListener("input", show); show();
  };
})();
