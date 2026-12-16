/* =========================================================
   Hands-on labs (2/3): people, structure, layout, type. See labs-1.js for how labs work.
   ========================================================= */
(function () {
  const L = UX.labs, { $, $$, range, chips, state, phone } = UX;
  const say = (el, html, cls = "") => { el.className = "say " + cls; el.innerHTML = html; };
  const shuffle = (a) => a.map((v) => [Math.random(), v]).sort((x, y) => x[0] - y[0]).map((v) => v[1]);
  const FLAV = ["Vanilla", "Mango", "Pistachio", "Cherry", "Lemon", "Hazelnut", "Coconut", "Caramel", "Blueberry", "Melon", "Coffee", "Banana", "Fig", "Yogurt", "Peach", "Ginger", "Plum", "Walnut", "Lime", "Honey", "Apricot", "Toffee", "Mint", "Raspberry"];

  /* ---------- the five layers of a product ---------- */
  L.layers = (el) => {
    const S = [
      ["1 · Strategy", "Why are we doing this? Who for?", `<div class="u-h">On a napkin</div><div class="u-card" style="background:#fff3c4"><p>🐘 Ella wants ice cream <b>without standing in line</b>.</p><p>🐧 Pip wants <b>fewer angry customers</b>.</p></div><p class="u-s">Not one screen yet. Only a problem worth solving.</p>`],
      ["2 · Scope", "What should it be able to do? And what not?", `<div class="u-h">Wish list</div><p>✅ pick flavors</p><p>✅ pay</p><p>✅ say when it's ready</p><p class="u-dim"><s>🚫 ice-cream chat room</s></p><p class="u-dim"><s>🚫 spoon tracking</s></p>`],
      ["3 · Structure", "How do the parts hang together?", `<div class="u-h">The map</div><div class="u-card ln u-c">🏠 Home</div><div class="u-c">⬇</div><div class="u-card ln u-c">🍨 Choose</div><div class="u-c">⬇</div><div class="u-grid"><div class="u-card ln u-c">🛒 Basket</div><div class="u-card ln u-c">❓ Help</div></div><div class="u-c">⬇</div><div class="u-card ln u-c">💳 Pay</div>`],
      ["4 · Skeleton", "Where does everything go on the screen?", `<div class="u-card ln u-c" style="border-style:dashed">title</div><div class="u-card ln u-c" style="border-style:dashed;min-height:90px;justify-content:center">✕ picture</div><div class="u-card ln" style="border-style:dashed">▬▬▬▬▬▬<br>▬▬▬▬</div><span class="u-sp"></span><div class="u-card ln u-c" style="border-style:dashed;border-width:3px">[ big button ]</div>`],
      ["5 · Surface", "What does it look like? (Here comes the color!)", `<div class="u-h">Hello, Ella! 👋</div><div class="u-img" style="min-height:100px;font-size:3.4rem">🍨</div><div class="u-row"><b>Cherry dream</b><b>3.50</b></div><p class="u-s">Ready in 4 minutes</p><span class="u-sp"></span><span class="u-btn" style="--u-a:#c9185f">Order</span>`],
    ];
    el.innerHTML = `<div class="cols"><div class="p"></div><div>${range("i", "Go up, one layer at a time", 1, 5, 1)}<div class="opts2 li"></div><div class="say"></div></div></div>`;
    state(el, ({ i }) => {
      $(".p", el).innerHTML = phone(S[i - 1][2], { t: S[i - 1][0] });
      $(".li", el).innerHTML = S.map((s, k) => `<label style="${k < i ? "background:var(--pale)" : "opacity:.5"}"><b>${k < i ? "✔" : "○"} ${s[0]}</b></label>`).reverse().join("");
      say($(".say", el), `<b>${S[i - 1][1]}</b> ${i < 5 ? "Invisible to Ella, but everything above stands on it." : "The only layer Ella sees. If the four below are wobbly, pretty paint won't save it."}`);
    });
  };

  /* ---------- interview questions ---------- */
  L.questions = (el) => {
    const Q = [
      ["“You like our app, don't you?”", "Um… sure. Very nice.", 5, "<b>Leading</b>: the answer is already in the question. Polite people just nod."],
      ["“Would you pay for free delivery?”", "Yes, why not!", 10, "<b>About the future.</b> People are bad at predicting themselves, and saying yes costs nothing."],
      ["“Do you order online: yes or no?”", "Yes.", 20, "<b>Closed.</b> Good for counting, but the talk is over now."],
      ["“Tell me about the last time you bought ice cream.”", "Oh! It was raining, the line was long, and my trunk was full of bags. I couldn't get at my phone. So I went home without any.", 95, "<b>Open, and about something that really happened.</b> Gold! Three new ideas in one answer."],
      ["“How fast, easy and pretty is the app?”", "Err… yes?", 8, "<b>Three questions in one.</b> Which one did she answer?"],
      ["“Can you show me how you'd order a cherry scoop?”", "Here I tap the cherry… nothing happens. Is it broken? I usually call my nephew now.", 100, "<b>Watching beats asking.</b> She'd never have mentioned the nephew."],
    ];
    el.innerHTML = `<div class="cols"><div><label>Ask Ella something:</label><div class="opts2">${Q.map((q, i) => `<button type="button" class="btn ghost" data-i="${i}" style="text-align:left;justify-content:flex-start;border-radius:12px">${q[0]}</button>`).join("")}</div></div><div><div class="stagebox" style="padding:16px;min-height:150px;background:var(--pale)"><div style="font-size:3rem;line-height:1">🐘</div><p class="an hand" style="font-size:1.3rem;margin:8px 0 0">…</p></div><label style="margin-top:12px">How much did you learn?</label><div class="meter" style="--mc:var(--green)"><i></i></div><div class="say"></div></div></div>`;
    el.addEventListener("click", (e) => { const b = e.target.closest("[data-i]"); if (!b) return; const q = Q[b.dataset.i]; $(".an", el).textContent = `“${q[1]}”`; $(".meter i", el).style.width = q[2] + "%"; say($(".say", el), q[3], q[2] > 60 ? "good" : "warn"); $$("[data-i]", el).forEach((x) => x.classList.toggle("on", x === b)); });
    say($(".say", el), "Six questions. Only two of them are really good. Which ones?");
  };

  /* ---------- journey map ---------- */
  L.journey = (el) => {
    const S = [["🚶", "Walks past the shop", 60, 60, ""], ["📱", "Opens the app", 45, 78, "Start without making an account"], ["🍦", "Looks for a flavor", 30, 84, "Show pictures and the 5 favorites"], ["💳", "Pays", 12, 70, "Explain errors in plain words"], ["⏳", "Waits", 25, 76, "Show “ready in 4 minutes”"], ["🎉", "Gets the ice cream", 88, 97, "Write her name on the cup"]];
    el.innerHTML = `<div class="scroll-x"><svg viewBox="0 0 720 270" style="min-width:560px" role="img" aria-label="Ella's mood from step to step"></svg></div><label>Repair a step. Which one helps most?</label><div class="opts2">${S.map((s, i) => (s[4] ? `<label><input type="checkbox" value="${i}"> ${s[0]} ${s[4]}</label>` : "")).join("")}</div><div class="say"></div>`;
    const show = () => {
      const on = $$("input", el).filter((i) => i.checked).map((i) => +i.value), v = S.map((s, i) => (on.includes(i) ? s[3] : s[2])), X = (i) => 70 + i * 116, Y = (q) => 205 - q * 1.75, face = (q) => (q < 20 ? "😡" : q < 40 ? "🙁" : q < 65 ? "😐" : q < 85 ? "🙂" : "🤩");
      let d = `M${X(0)},${Y(v[0])}`; for (let i = 1; i < 6; i++) d += ` C${X(i) - 58},${Y(v[i - 1])} ${X(i) - 58},${Y(v[i])} ${X(i)},${Y(v[i])}`;
      $("svg", el).innerHTML = `<rect x="20" y="20" width="680" height="92" rx="12" fill="var(--n-green)" opacity=".45"/><rect x="20" y="118" width="680" height="92" rx="12" fill="var(--n-red)" opacity=".45"/><path d="${d}" fill="none" stroke="var(--ink)" stroke-width="5" stroke-linecap="round"/>` + S.map((s, i) => `<circle cx="${X(i)}" cy="${Y(v[i])}" r="19" fill="var(--card)" stroke="var(--ink)" stroke-width="2.5"/><text x="${X(i)}" y="${Y(v[i]) + 9}" text-anchor="middle" style="font-size:25px">${face(v[i])}</text><text x="${X(i)}" y="232" text-anchor="middle" style="font-size:20px">${s[0]}</text><text x="${X(i)}" y="256" text-anchor="middle" style="font-size:14px">${s[1]}</text>`).join("");
      const low = Math.min(...v);
      say($(".say", el), low < 20 ? "The deepest valley is at <b>paying</b>. That's where people run away. Fix the <b>valleys first</b>, not the place you like best." : on.length === 5 ? "🎉 A smooth ride with a <b>happy end</b>. People mostly remember the peak and the end!" : `Better! Now the worst moment is “<b>${S[v.indexOf(low)][1]}</b>”. That's your next job.`, low < 20 ? "bad" : on.length === 5 ? "good" : "");
    };
    el.addEventListener("change", show); show();
  };

  /* ---------- memory: chunks ---------- */
  L.memory = (el) => {
    el.innerHTML = `<div class="stagebox" style="display:grid;place-items:center;padding:18px;min-height:150px;background:var(--pale)"><div class="num big" style="letter-spacing:.06em;text-align:center">?</div></div><div class="row" style="margin-top:12px"><button type="button" class="btn a">🧠 Round 1: one long number</button><button type="button" class="btn b" disabled>🧩 Round 2: in chunks</button></div><div class="ans" hidden><label>What was it? (spaces don't matter)</label><div class="row"><input type="text" inputmode="numeric" autocomplete="off" aria-label="The number you remember" style="flex:1;margin:0"><button type="button" class="btn ok">Check</button></div></div><div class="say">You get 5 seconds to look at ten digits. Ready?</div>`;
    const num = $(".num", el), ans = $(".ans", el), inp = $("input", el), s = $(".say", el), A = $(".a", el), B = $(".b", el); let cur = "", r = 0, res = [];
    const go = (k) => {
      r = k; cur = Array.from({ length: 10 }, () => Math.floor(Math.random() * 10)).join(""); num.textContent = k ? cur.replace(/(\d{3})(\d{3})(\d{4})/, "$1  $2  $3") : cur; ans.hidden = true; A.disabled = B.disabled = true; let n = 5; say(s, `Look closely… <b>${n}</b>`);
      const t = setInterval(() => { if (!el.isConnected) return clearInterval(t); n--; say(s, `Look closely… <b>${n}</b>`); if (n <= 0) { clearInterval(t); num.textContent = "🙈"; ans.hidden = false; inp.value = ""; inp.focus(); say(s, "Gone! Type what you remember."); } }, 1000);
    };
    const check = () => { const v = inp.value.replace(/\D/g, ""); let ok = 0; for (let i = 0; i < 10; i++) if (v[i] === cur[i]) ok++; res[r] = ok; num.textContent = r ? cur.replace(/(\d{3})(\d{3})(\d{4})/, "$1  $2  $3") : cur; ans.hidden = true; A.disabled = false; B.disabled = false;
      say(s, r === 0 ? `<b>${ok} of 10</b> digits in the right place. Now the same again, but in three little groups.` : `<b>${ok} of 10</b> this time${res[0] != null ? ` (${res[0]} in round 1)` : ""}. Most people do better with chunks: three small packets are easier to carry than ten loose digits. That's why phone and card numbers have <b>gaps</b>.`, "good"); };
    A.addEventListener("click", () => go(0)); B.addEventListener("click", () => go(1)); $(".ok", el).addEventListener("click", check); inp.addEventListener("keydown", (e) => { if (e.key === "Enter") check(); });
  };

  /* ---------- Fitts's law ---------- */
  L.fitts = (el) => {
    el.innerHTML = `<div class="stagebox play" style="height:280px;background:var(--pale)"><button type="button" class="btn t" style="position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);padding:0;justify-content:center">Go!</button></div><div class="row" style="margin-top:12px"><button type="button" class="btn ghost r0">🐜 Small and far away</button><button type="button" class="btn ghost r1">🐘 Big and close</button></div><div class="out2"></div><div class="say">Choose a round, then hit the target <b>8 times</b>, as fast as you can.</div>`;
    const box = $(".stagebox", el), t = $(".t", el), s = $(".say", el), best = [null, null]; let m = 0, n = 0, t0 = 0, ts = [], misses = 0, on = false; t.style.display = "none";
    const put = () => { const w = box.clientWidth, h = box.clientHeight, z = m ? 84 : 26; t.style.width = t.style.height = z + "px"; t.style.minHeight = 0; t.textContent = m ? "🍦" : ""; let x, y; if (m) { x = w / 2 + (Math.random() - 0.5) * 120; y = h / 2 + (Math.random() - 0.5) * 70; } else { x = n % 2 ? 24 + Math.random() * 30 : w - 24 - Math.random() * 30; y = 24 + Math.random() * (h - 48); } t.style.left = x + "px"; t.style.top = y + "px"; t0 = performance.now(); };
    const start = (k) => { m = k; n = 0; ts = []; misses = 0; on = true; t.style.display = ""; put(); say(s, "Go, go, go!"); };
    t.addEventListener("click", (e) => { e.stopPropagation(); if (!on) return; ts.push(performance.now() - t0); n++; if (n < 8) return put(); on = false; t.style.display = "none"; const avg = Math.round(ts.slice(1).reduce((a, b) => a + b, 0) / 7); best[m] = [avg, misses];
      $(".out2", el).innerHTML = best.map((b, i) => (b ? `<div><span>${i ? "🐘 Big and close" : "🐜 Small and far"}</span><b>${b[0]} ms per hit, ${b[1]} missed</b></div>` : "")).join("");
      say(s, best[0] && best[1] ? `The big, close target was <b>${(best[0][0] / best[1][0]).toFixed(1)}× as fast</b>. That's <b>Fitts's law</b>: the bigger and nearer, the quicker. Put important buttons where the finger already is!` : "Now try the other round, and compare.", "good"); });
    box.addEventListener("click", () => { if (on) misses++; }); $(".r0", el).addEventListener("click", () => start(0)); $(".r1", el).addEventListener("click", () => start(1));
  };

  /* ---------- Hick's law ---------- */
  L.hick = (el) => {
    el.innerHTML = `<div class="row">${[[3, "3 flavors"], [9, "9 flavors"], [24, "24 flavors"], [25, "24, but sorted + a search hint"]].map(([n, t]) => `<button type="button" class="btn ghost" data-n="${n}">${t}</button>`).join("")}</div><div class="stagebox" style="padding:12px;min-height:200px"><div class="tagrow g"></div></div><div class="bars in" style="margin-top:12px"></div><div class="say">Pick a menu. Then find the flavor we ask for, and tap it.</div>`;
    const g = $(".g", el), s = $(".say", el), T = {}; let want = "", t0 = 0, cur = 0;
    $$("[data-n]", el).forEach((b) => b.addEventListener("click", () => {
      cur = +b.dataset.n; const sorted = cur === 25, pool = shuffle(FLAV).slice(0, Math.min(24, cur)); want = pool[Math.floor(Math.random() * pool.length)]; let list = sorted ? pool.slice().sort() : pool;
      say(s, `🎯 Find <b style="font-size:1.2em">${want}</b>!${sorted ? " <small>(A → Z)</small>" : ""}`); g.innerHTML = ""; setTimeout(() => { if (!el.isConnected) return; g.innerHTML = list.map((f, i) => `${sorted && (!i || f[0] !== list[i - 1][0]) ? `<b style="align-self:center;margin-left:6px">${f[0]}</b>` : ""}<button type="button">${f}</button>`).join(""); t0 = performance.now(); }, 900);
    }));
    g.addEventListener("click", (e) => { const b = e.target.closest("button"); if (!b || !t0) return; if (b.textContent !== want) { b.disabled = true; return; } T[cur] = performance.now() - t0; t0 = 0; b.classList.add("on");
      const mx = Math.max(...Object.values(T)); $(".bars", el).innerHTML = Object.entries(T).map(([n, v]) => `<div class="row"><b>${n === "25" ? "24 sorted" : n + " flavors"}</b><div class="track"><div class="fill" style="--w:${Math.max(12, (v / mx) * 100)}%;background:var(--vivid)">${(v / 1000).toFixed(1)} s</div></div></div>`).join("");
      say(s, Object.keys(T).length < 3 ? `Found in <b>${(T[cur] / 1000).toFixed(1)} s</b>. Try the other menus!` : "More choices, longer search: that's <b>Hick's law</b>. Sorting, grouping and suggesting bring the time back down without taking anything away.", "good"); });
  };

  /* ---------- the door ---------- */
  L.doors = (el) => {
    el.innerHTML = `<div class="cols"><div class="stagebox" style="background:var(--pale)"><svg viewBox="0 0 300 240" role="img" aria-label="A door"></svg></div><div><label>The door opens when you…</label>${chips("d", [["push", "👉 push"], ["pull", "👈 pull"]])}<label>On the door there is…</label>${chips("h", [["bar", "a long handle"], ["plate", "a flat metal plate"], ["none", "nothing at all"]])}<label class="row" style="margin:0 0 10px"><input type="checkbox" class="sg"> 🪧 hang up a sign</label><button type="button" class="btn go">🚶 Send 10 people</button><div class="say" style="margin-top:12px"></div></div></div>`;
    const svg = $("svg", el), s = $(".say", el), sg = $(".sg", el); let st = {}, busy = false;
    const draw = (a = 0, f = "") => { const w = 96 * (1 - a * 0.55); svg.innerHTML = `<rect x="95" y="20" width="110" height="196" rx="4" fill="#3a3350"/><rect x="102" y="27" width="${w}" height="189" fill="var(--vivid)" stroke="var(--ink)" stroke-width="3"/>${st.h === "bar" ? `<rect x="${102 + w - 18}" y="92" width="8" height="64" rx="4" fill="#fff" stroke="#1d1830" stroke-width="2"/>` : st.h === "plate" ? `<rect x="${102 + w - 26}" y="90" width="18" height="60" rx="2" fill="#dfe3ee" stroke="#1d1830" stroke-width="2"/>` : ""}${sg.checked ? `<rect x="114" y="52" width="${w - 24}" height="26" fill="#fff" stroke="#1d1830" stroke-width="2"/><text x="${102 + w / 2}" y="70" text-anchor="middle" style="fill:#1d1830;font-size:15px">${(st.d || "").toUpperCase()}</text>` : ""}<path d="M10 217H290" stroke="var(--ink)" stroke-width="3"/><text x="44" y="206" style="font-size:40px">${f || "🧍"}</text>`; };
    state(el, (v) => { st = { ...v }; draw(); say(s, "Before you press: what would <b>your</b> hand do?"); }); sg.addEventListener("change", () => draw());
    $(".go", el).addEventListener("click", async () => {
      if (busy) return; busy = true; const good = { "pull|bar": 0.95, "push|plate": 0.97, "push|bar": 0.25, "pull|plate": 0.12, "push|none": 0.55, "pull|none": 0.45 }[st.d + "|" + st.h], p = Math.min(0.98, good + (sg.checked ? (1 - good) * 0.45 : 0)); let ok = 0;
      for (let i = 0; i < 10; i++) { const hit = i < Math.round(p * 10); if (hit) ok++; draw(hit ? 1 : 0, hit ? "🚶" : "🤕"); say(s, `${"😀".repeat(ok)}${"🤕".repeat(i + 1 - ok)}`); await new Promise((r) => setTimeout(r, 190)); if (!el.isConnected) return; } draw(); busy = false;
      say(s, p > 0.9 ? `<b>${ok} of 10</b> got it at once. The handle says “pull me”, the plate says “push me”. <b>No sign needed.</b>` : sg.checked ? `<b>${ok} of 10</b>. The sign helps a little, but hands are faster than eyes. If a door needs a <b>manual</b>, the door is wrong.` : `Only <b>${ok} of 10</b>. The handle promises one thing, and the door does another. That's called a <b>Norman door</b>.`, p > 0.9 ? "good" : "bad");
    });
  };

  /* ---------- which heuristic is broken? ---------- */
  L.heuristics = (el) => {
    const Q = [
      [`<div class="u-h">Pay</div><p>You tapped “Pay” 8 seconds ago.</p><span class="u-btn">Pay</span><p class="u-s">(nothing moves)</p>`, "Show what's going on", "The app must say “I'm working on it”. Otherwise Ella taps again, and pays twice."],
      [`<div class="u-tip bad"><b>Error 0x80F3</b><br>SKU_VARIANT_NULL in cart object.</div><span class="u-btn sec">OK</span>`, "Speak human", "“We're out of cherry. Try raspberry?” Ella doesn't speak robot."],
      [`<div class="u-h">Your order</div><div class="u-card">12 × Pistachio</div><span class="u-btn">Order now</span><p class="u-s">No way to change it or go back.</p>`, "Give an emergency exit", "People tap the wrong thing all the time. They need undo, back and cancel."],
      [`<div class="u-row"><span class="u-btn">Save</span><span class="u-btn red">Save</span></div><div class="u-row"><span class="u-btn" style="background:#14693d">Store</span><span class="u-btn" style="background:#6b4fa8">Keep</span></div>`, "Be consistent", "Four looks and three words for the same thing. Are they different? Nobody knows."],
      [`<div class="u-h">Pick a date</div><div class="u-in ph0">DD.MM.YY or MM/DD?</div><p class="u-s">“31.02.” is accepted here.</p>`, "Prevent mistakes", "A calendar makes the wrong date impossible. Better than any error message."],
      [`<div class="u-h">Enter flavor code</div><div class="u-in ph0">e.g. 0417</div><p class="u-s">You'll find the codes in the list on page 1.</p>`, "Recognize, don't remember", "Show the flavors! Nobody should have to carry codes around in their head."],
      [`<div class="u-h" style="color:#d6452b">WELCOME!!!</div><p>🎉🎊 SALE 🎊🎉 News · Blog · Our story · Cookies · Awards · Weather · 🔥HOT🔥 · Jobs</p><span class="u-btn tiny">order</span>`, "Less is more", "Everything shouts, so nobody hears the one thing Ella came for: order."],
    ];
    const ALL = [...Q.map((q) => q[1])]; let i = 0, score = 0;
    el.innerHTML = `<div class="cols"><div class="p"></div><div><p class="cnt muted"></p><label>Which rule is broken here?</label><div class="opts2 o"></div><div class="say"></div><button type="button" class="btn nx" hidden>Next screen ▸</button></div></div>`;
    const show = () => { const q = Q[i]; $(".p", el).innerHTML = phone(q[0], { t: "Scoops v1" }); $(".cnt", el).textContent = `Screen ${i + 1} of ${Q.length} · ${score} right`; $(".nx", el).hidden = true; say($(".say", el), "Look at the screen first. What's annoying?"); $(".o", el).innerHTML = shuffle([q[1], ...shuffle(ALL.filter((a) => a !== q[1])).slice(0, 3)]).map((a) => `<button type="button" class="btn ghost" style="border-radius:12px;justify-content:flex-start">${a}</button>`).join(""); };
    $(".o", el).addEventListener("click", (e) => { const b = e.target.closest("button"); if (!b || !$(".nx", el).hidden) return; const ok = b.textContent === Q[i][1]; if (ok) score++; b.style.background = ok ? "var(--n-green)" : "var(--n-red)"; b.style.color = "var(--n-ink)"; say($(".say", el), `${ok ? "✔ Right!" : `✘ It's “<b>${Q[i][1]}</b>”.`} ${Q[i][2]}`, ok ? "good" : "bad"); const nx = $(".nx", el); nx.hidden = false; nx.textContent = i === Q.length - 1 ? `🏁 ${score} of ${Q.length}. Play again` : "Next screen ▸"; if (i === Q.length - 1 && score >= 5) UX.confetti(50); });
    $(".nx", el).addEventListener("click", () => { i = (i + 1) % Q.length; if (!i) score = 0; show(); }); show();
  };

  /* ---------- card sorting ---------- */
  L.cardsort = (el) => {
    const C = { "Cherry scoop": [92, 2, 3, 3], "Vegan flavors": [81, 4, 12, 3], "Waffle cones": [70, 4, 3, 23], "Chocolate sauce": [24, 0, 2, 74], "Opening hours": [0, 6, 94, 0], "Track my order": [3, 93, 4, 0], "My last orders": [5, 92, 3, 0], "Where to find us": [0, 4, 96, 0], "Allergy list": [55, 2, 41, 2], "Sprinkles": [22, 0, 1, 77] }, B = ["🍨 Ice cream", "🧾 My orders", "🏠 About the shop", "✨ Extras"];
    el.innerHTML = `<label>1. Tap a card. 2. Tap the box where <b>you</b> would look for it.</label><div class="tagrow cs"></div><div class="bins">${B.map((b, i) => `<button type="button" class="bin" data-b="${i}"><b>${b}</b><div></div></button>`).join("")}</div><div class="row" style="margin-top:12px"><button type="button" class="btn ghost rs">↺ Start again</button></div><div class="say"></div><div class="bars in"></div>`;
    const cs = $(".cs", el), s = $(".say", el); let sel = null, put = {};
    const paint = () => { cs.innerHTML = Object.keys(C).filter((c) => put[c] == null).map((c) => `<button type="button" class="${c === sel ? "on" : ""}" aria-pressed="${c === sel}">${c}</button>`).join(""); $$(".bin", el).forEach((b, i) => ($("div", b).innerHTML = Object.keys(put).filter((c) => put[c] === i).map((c) => `<span>${c}</span>`).join("")));
      const k = Object.keys(put), N = Object.keys(C).length; if (k.length < N) { say(s, sel ? `Where would you look for “<b>${sel}</b>”?` : `${N - k.length} cards to go.`); $(".bars", el).innerHTML = ""; return; }
      const same = k.filter((c) => C[c][put[c]] >= 50).length; say(s, `You agree with most of our 100 (made-up) customers on <b>${same} of ${N}</b> cards. Look at “Allergy list”: they are <b>split in half</b>. So put a link in <b>both</b> places!`, "good");
      $(".bars", el).innerHTML = k.map((c) => `<div class="row"><b>${c}</b><div class="track"><div class="fill" style="--w:${Math.max(9, C[c][put[c]])}%;background:${C[c][put[c]] >= 50 ? "var(--n-green)" : "var(--n-red)"}">${C[c][put[c]]}%</div></div></div>`).join(""); };
    cs.addEventListener("click", (e) => { const b = e.target.closest("button"); if (b) { sel = b.textContent; paint(); } }); $$(".bin", el).forEach((b) => b.addEventListener("click", () => { if (!sel) return; put[sel] = +b.dataset.b; sel = null; paint(); })); $(".rs", el).addEventListener("click", () => { put = {}; sel = null; paint(); }); paint();
  };

  /* ---------- from napkin to app ---------- */
  L.fidelity = (el) => {
    const S = [
      ["✏️ Sketch", "2 minutes", `<svg viewBox="0 0 260 380" style="filter:url(#rough)"><g fill="none" stroke="#1d1830" stroke-width="3" stroke-linecap="round"><path d="M30 34h90M20 60h220v110H20zM20 60l220 110M240 60L20 170"/><path d="M22 200c40-6 70 6 120 0M22 222c30-6 60 5 90 0"/><path d="M20 262h100v44H20zM140 262h100v44H140z"/><path d="M22 330h218v40H22z"/></g><text x="96" y="357" style="font:26px var(--f-hand);fill:#1d1830">order!</text></svg>`, "Ugly on purpose. Nobody is sad when you throw it away. Draw <b>five</b> of these before you choose."],
      ["📐 Wireframe", "1 hour", `<div class="u-h" style="background:#d8d8de;height:22px;width:60%;border-radius:4px"></div><div class="u-card ln u-c" style="min-height:104px;justify-content:center;border-color:#8b8b98">picture</div><div style="background:#d8d8de;height:12px;border-radius:4px"></div><div style="background:#d8d8de;height:12px;width:70%;border-radius:4px"></div><div class="u-grid"><div class="u-card ln u-c">Cup</div><div class="u-card ln u-c">Cone</div></div><span class="u-sp"></span><div class="u-card ln u-c" style="border-color:#1d1830;border-width:3px"><b>Order</b></div>`, "Gray boxes, real places. Now you talk about <b>what goes where</b>, not about favorite colors."],
      ["🎨 Mock-up", "1 day", `<div class="u-h">Cherry dream</div><div class="u-img" style="min-height:104px;font-size:3.6rem">🍒</div><p class="u-s">Made this morning with cherries from next door.</p><div class="u-grid"><span class="u-chip on" style="--u-a:#a3124f;justify-content:center">✓ Cup</span><span class="u-chip" style="justify-content:center">Cone</span></div><span class="u-sp"></span><span class="u-btn" style="--u-a:#c9185f">Order for 3.50</span>`, "Real colors, letters and pictures. It looks finished, but it's a <b>painting</b>: you can't tap anything."],
      ["🕹️ Prototype", "a few days", "proto", "Now it <b>reacts</b>. Tap “Cone” and then “Order”! Give this one to Ella, and watch what she does."],
    ]; let cup = "Cup", done = false;
    const proto = () => (done ? `<div class="u-h u-c">Yay! 🎉</div><div class="u-img" style="min-height:130px;font-size:4rem">${cup === "Cone" ? "🍦" : "🍨"}</div><p class="u-c"><b>Ready in 4 minutes.</b><br>We'll call you, Ella.</p><span class="u-sp"></span><button type="button" class="u-btn sec" data-p="x" style="font:inherit;font-weight:700">Order another one</button>` : `<div class="u-h">Cherry dream</div><div class="u-img" style="min-height:104px;font-size:3.6rem">${cup === "Cone" ? "🍦" : "🍒"}</div><p class="u-s">Made this morning with cherries from next door.</p><div class="u-grid">${["Cup", "Cone"].map((c) => `<button type="button" class="u-chip ${c === cup ? "on" : ""}" data-p="${c}" style="--u-a:#a3124f;justify-content:center;font:inherit;background:${c === cup ? "#a3124f" : "#fff"};color:${c === cup ? "#fff" : "#1c1b2b"};min-height:44px">${c === cup ? "✓ " : ""}${c}</button>`).join("")}</div><span class="u-sp"></span><button type="button" class="u-btn" data-p="go" style="--u-a:#c9185f;font:inherit;font-weight:700">Order for 3.50</button>`);
    el.innerHTML = `<div class="cols"><div class="p"></div><div>${range("i", "How finished is it?", 1, 4, 1)}<div class="kv"><div><b class="n"></b><span>this step</span></div><div><b class="t"></b><span>to make (roughly)</span></div></div><div class="say"></div></div></div>`; let I = 1;
    const paint = () => { const s = S[I - 1]; $(".p", el).innerHTML = phone(s[2] === "proto" ? proto() : s[2], { t: "Scoops" }); $(".n", el).textContent = s[0]; $(".t", el).textContent = s[1]; say($(".say", el), s[3]); };
    state(el, ({ i }) => { I = i; done = false; paint(); }); el.addEventListener("click", (e) => { const b = e.target.closest("[data-p]"); if (!b) return; const v = b.dataset.p; if (v === "go") done = true; else if (v === "x") done = false; else cup = v; paint(); });
  };

  /* ---------- white space ---------- */
  L.spacing = (el) => {
    el.innerHTML = `<div class="cols"><div class="p"></div><div>${range("a", "Space <b>inside</b> a group", 0, 32, 8, { u: " px", step: 4 })}${range("b", "Space <b>between</b> groups", 0, 48, 8, { u: " px", step: 4 })}${range("p", "Space to the <b>edge</b>", 0, 32, 4, { u: " px", step: 4 })}<label class="row" style="margin:0 0 8px"><input type="checkbox" class="g"> 📏 show the 8-pixel grid</label><div class="say"></div></div></div>`;
    const g = $(".g", el); let st = {};
    const paint = (v) => { st = { ...v }; const it = (e, n, t, c) => `<div style="display:flex;gap:12px;align-items:center"><span class="u-img sm" style="background:${c}">${e}</span><div style="display:grid;gap:${v.a}px"><b style="line-height:1.1">${n}</b><span class="u-s" style="line-height:1.1">${t}</span></div></div>`;
      $(".p", el).innerHTML = phone(`<div style="display:grid;gap:${v.b}px;padding:${v.p}px;margin:-14px"><b class="u-h">Favorites</b>${it("🍒", "Cherry dream", "3.50 · sorbet", "#ffd9e6")}${it("🥭", "Mango moon", "3.80 · vegan", "#ffe9bd")}${it("🌰", "Nutty Ned", "4.10 · contains nuts", "#ecdcc9")}${it("🍋", "Lemon laugh", "3.20 · sorbet", "#f7f6bd")}</div>${g.checked ? `<div style="position:absolute;inset:0;background:repeating-linear-gradient(0deg,rgba(216,30,111,.28) 0 1px,transparent 1px 8px),repeating-linear-gradient(90deg,rgba(216,30,111,.28) 0 1px,transparent 1px 8px);pointer-events:none"></div>` : ""}`, { t: "Scoops" });
      const ok = v.b >= v.a * 2 && v.b >= 16 && v.p >= 12 && v.a <= 8; say($(".say", el), v.a >= v.b ? "🤨 Which price belongs to which ice cream? <b>Inside</b> must be smaller than <b>between</b>." : v.p < 12 ? "😬 The words are glued to the edge. Give the page a margin." : v.b < 16 ? "🥫 Like sardines. Let the groups breathe." : v.a > 8 ? "Name and price are drifting apart. Pull them together." : "😌 <b>Now you can see four things, not eight.</b> Not one line or box was needed. Only empty space.", ok ? "good" : "warn"); };
    g.addEventListener("change", () => paint(st)); state(el, paint);
  };

  /* ---------- gestalt ---------- */
  L.gestalt = (el) => {
    el.innerHTML = `${chips("k", [["none", "Just dots"], ["prox", "📏 Nearness"], ["sim", "🎨 Same look"], ["reg", "⭕ Same box"], ["con", "🔗 Connected"], ["fate", "🕺 Move together"]])}<div class="stagebox" style="background:#fff"><svg viewBox="0 0 420 250" role="img" aria-label="A grid of dots that your eye groups"></svg></div><div class="say"></div>`;
    const svg = $("svg", el); let raf = 0;
    state(el, ({ k }) => {
      cancelAnimationFrame(raf); let o = ""; const P = []; for (let y = 0; y < 4; y++) for (let x = 0; x < 6; x++) { const px = k === "prox" ? 60 + x * 56 + (x >> 1) * 26 - 20 : 70 + x * 56, py = 45 + y * 53; P.push([px, py, x, y]); }
      if (k === "reg") o += [0, 2].map((r) => `<rect x="44" y="${22 + r * 53}" width="332" height="100" rx="18" fill="${r ? "#ffe3b8" : "#cfe0ff"}" stroke="#1d1830" stroke-width="2"/>`).join(""); if (k === "con") o += [0, 1, 2, 3, 4, 5].map((c) => `<path d="M${70 + c * 56} 45v159" stroke="#1d1830" stroke-width="6"/>`).join("");
      o += P.map(([x, y, cx, cy], i) => (k === "sim" && cy % 2 ? `<rect class="d" data-i="${i}" x="${x - 14}" y="${y - 14}" width="28" height="28" fill="#e6397f"/>` : `<circle class="d" data-i="${i}" cx="${x}" cy="${y}" r="15" fill="${k === "sim" ? "#2f5bea" : "#1d1830"}"/>`)).join(""); svg.innerHTML = o;
      if (k === "fate") { const ds = $$(".d", svg), go = (t) => { if (!svg.isConnected) return; ds.forEach((d, i) => { const [, , x, y] = P[i]; d.setAttribute("transform", (x + y) % 3 === 0 ? `translate(0 ${Math.sin(t / 260) * 12})` : ""); }); raf = requestAnimationFrame(go); }; raf = requestAnimationFrame(go); }
      say($(".say", el), { none: "24 dots in a plain grid. No groups. Or is your brain already looking for some?", prox: "<b>Proximity</b>: now there are <b>three pairs of columns</b>. Things that are close belong together.", sim: "<b>Similarity</b>: now you see <b>rows</b>. Things that look the same belong together.", reg: "<b>Common region</b>: <b>two teams</b>. A box is stronger than distance.", con: "<b>Connectedness</b>: <b>six columns</b>. A line is the strongest glue of all.", fate: "<b>Common fate</b>: whatever moves together is one gang, even if it's scattered." }[k]);
    });
  };

  /* ---------- squint test ---------- */
  L.squint = (el) => {
    el.innerHTML = `<div class="cols"><div class="p"></div><div>${range("b", "😑 Squint", 0, 10, 0)}<div class="opts2"><label><input type="checkbox" value="size"> Make the title much bigger</label><label><input type="checkbox" value="btn"> One button in a strong color</label><label><input type="checkbox" value="quiet"> Make the small print quiet</label><label><input type="checkbox" value="space"> Give it some space</label></div><div class="say"></div></div></div>`;
    let st = { b: 0 };
    const paint = () => { const on = Object.fromEntries($$("input[type=checkbox]", el).map((i) => [i.value, i.checked])), n = Object.values(on).filter(Boolean).length, gap = on.space ? 16 : 6, q = on.quiet ? "font-size:12.5px;color:#5b5a70;font-weight:400" : "font-weight:700";
      $(".p", el).innerHTML = phone(`<div style="filter:blur(${st.b * 0.8}px);display:grid;gap:${gap}px;transition:filter .1s"><div style="font-weight:800;line-height:1.1;font-size:${on.size ? 31 : 15}px">Free scoop Friday</div><div style="${q}">Only this Friday from 2 to 5. One scoop per person.</div><div class="u-img" style="min-height:${on.space ? 96 : 60}px">🍦</div><div style="${q}">Terms: while supplies last, not with other offers.</div><div class="${on.btn ? "u-btn" : "u-btn sec"}" style="${on.btn ? "--u-a:#c9185f" : "color:#1c1b2b;border-color:#1c1b2b"}">Get my ticket</div><div class="u-btn sec" style="color:${on.btn ? "#5b5a70;border-color:transparent;font-weight:400" : "#1c1b2b;border-color:#1c1b2b"}">Tell a friend</div></div>`, { t: "Scoops" });
      say($(".say", el), st.b < 4 ? (n < 4 ? "Everything has the same weight. Pull <b>Squint</b> to the right: what's left?" : "Now squint: is the important stuff still there?") : n === 0 ? "😵 A gray soup. <b>Nothing</b> wins." : n < 4 ? "Getting better. What do you see first? And second?" : "🎯 Even half asleep you see: <b>title → picture → pink button</b>. That's hierarchy.", n === 4 && st.b >= 4 ? "good" : n ? "" : "warn"); };
    state(el, (v) => { st = { ...v }; paint(); }); $$("input[type=checkbox]", el).forEach((i) => i.addEventListener("change", paint));
  };

  /* ---------- type tuner ---------- */
  L.type = (el) => {
    el.innerHTML = `<div class="stagebox" style="padding:18px;background:#fffdf8;color:#1d1830;min-height:250px"><h4 class="ti" style="margin:0 0 .5em">How the cone was born</h4><p class="tx" style="margin:0">On a hot day in 1904, so the story goes, an ice-cream seller at a big fair ran out of dishes. Next to him stood a man who baked crispy waffles. Nobody wanted hot waffles that day. He rolled one up, they put a scoop on top, and nobody ever had to wash the dishes again. It's a lovely story. Several people said it was theirs.</p></div><div class="cols" style="margin-top:14px"><div>${range("s", "Size", 10, 26, 12, { u: " px" })}${range("l", "Line height", 100, 220, 110, { u: "%", step: 5 })}</div><div>${range("w", "Letters per line", 20, 110, 105, { u: "" })}${chips("f", [["var(--f-body)", "Hyperlegible"], ["Georgia, serif", "Serif"], ["Papyrus, 'Brush Script MT', cursive", "Curly"]])}</div></div><button type="button" class="btn fx">🪄 Make it comfy</button><div class="say" style="margin-top:12px"></div>`;
    const tx = $(".tx", el), ti = $(".ti", el);
    const st = state(el, ({ s, l, w, f }) => { tx.style.cssText = `margin:0;font-size:${s}px;line-height:${l / 100};max-width:${w}ch;font-family:${f}`; ti.style.cssText = `margin:0 0 .5em;font:800 ${Math.round(s * 1.6)}px/1.15 ${f}`; const real = Math.min(w, Math.floor(tx.clientWidth / (s * 0.5))), bad = []; if (s < 15) bad.push("🔎 too small (16 px or more)"); if (l < 140) bad.push("🥪 lines squashed together (140–160%)"); if (l > 180) bad.push("🪜 lines fall apart"); if (real > 80) bad.push("↔ lines too long (45–75 letters)"); if (w < 35) bad.push("✂️ lines too short"); if (f.startsWith("Papyrus")) bad.push("🌀 a party font for a long text"); say($(".say", el), bad.length ? "Ella says: " + bad.join(" · ") : "🐘 “Ahh. I read the whole story and didn't even notice the letters.” <b>That's the goal.</b>", bad.length ? "warn" : "good"); });
    $(".fx", el).addEventListener("click", () => { st.set("s", 17); st.set("l", 155); st.set("w", 62); $(".chips button", el).click(); });
  };
})();
