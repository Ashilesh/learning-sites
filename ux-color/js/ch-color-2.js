/* Part 5: Using color (2/2) */
(function () {
  const { stage, eli5, comic, flow, seq, sketch, flips, table, quiz, recap, lab, ba, phone, phones, swatches, steps, term, hunt, bars, dodont, deeper } = UX;

  UX.add({
    id: "color-blind", part: "color", level: 2, minutes: 8, short: "Color blindness",
    title: "When red and green look the same",
    tag: "About 1 in 12 men and 1 in 200 women see colors differently. Never use color alone.",
    html: () => `
${stage("color-blind", "Cami puts on other glasses")}
${eli5(`<p>In your class there's probably a kid who can hardly tell the red crayon from the brown or the green one. Most of them aren't “blind” at all, one of their three little helpers in the eye just sings a different tune. So don't say: “Press the green button.” Say: “Press the green button <b>with the ✔</b>.”</p>`, "🖍️")}
<h3>Look through other eyes</h3>
${(() => { const c = ["#e0243a", "#ff8a1f", "#f5c518", "#2fa84f", "#12a5a5", "#2f5bea", "#7a3fd0", "#e2559b"], T = [["none", "👁️ Typical", "three helpers"], ["deutan", "No green (deuteranopia)", "the most common family"], ["protan", "No red (protanopia)", "red also looks dark"], ["tritan", "No blue (tritanopia)", "very rare"], ["mono", "No color at all", "extremely rare"]]; return `<div class="card">${T.map(([t, n, d]) => `<div style="margin-bottom:10px"><b>${n}</b> <span class="muted">${d}</span><div style="display:flex;border:2.5px solid var(--ink);border-radius:12px;overflow:hidden">${c.map((x) => `<i style="flex:1;height:44px;background:${t === "none" ? x : Hue.cvd(x, t)}"></i>`).join("")}</div></div>`).join("")}</div>`; })()}
<p>See how red, orange, yellow and green melt together into different kinds of <b>mustard</b>? But blue and orange stay easy to tell apart. Remember that pair!</p>
${lab("cvd", "The glasses", "Put on other eyes, and look at things of everyday life")}
<h3>Numbers you can picture</h3>
${sketch(720, 220, `
  ${[...Array(12)].map((_, i) => `<g transform="translate(${26 + i * 27} 26)"><circle cx="10" cy="9" r="8" class="ink ${i === 4 ? "f-orange" : "f-card"}"/><path class="ink ${i === 4 ? "f-orange" : "f-card"}" d="M0 52V32q0-12 10-12t10 12v20z"/></g>`).join("")}<text x="176" y="112" text-anchor="middle">1 in 12 men</text>
  ${[...Array(60)].map((_, i) => `<circle cx="${400 + (i % 20) * 15}" cy="${28 + Math.floor(i / 20) * 20}" r="5" class="ink ${i === 27 ? "f-orange" : "f-card"}" style="stroke-width:1.5"/>`).join("")}<text x="542" y="112" text-anchor="middle">1 in 200 women</text><text x="542" y="136" text-anchor="middle" class="small">(only 60 fit here)</text>
  <rect class="ink f-yellow" x="120" y="158" width="480" height="46" rx="12"/><text class="on-n" x="360" y="188" text-anchor="middle">about 300 million people in the world</text>`, "The numbers are for people of Northern European descent; in other regions they're a bit lower. The gene sits on the X chromosome: men only have one of those, so there's no spare.")}
<h3>The golden rule: never color alone</h3>
${ba({ t: "Two ways to say the same thing", app: "Orders", bad: `<div class="u-row"><span>Ella</span><i style="width:18px;height:18px;border-radius:50%;background:#2fa84f"></i></div><div class="u-hr"></div><div class="u-row"><span>Bo</span><i style="width:18px;height:18px;border-radius:50%;background:#e0243a"></i></div><div class="u-hr"></div><div class="u-row"><span>Dot</span><i style="width:18px;height:18px;border-radius:50%;background:#f5a218"></i></div><div class="u-hr"></div><p class="u-s">Fields marked in red are required.</p><div class="u-in" style="border-color:#e0243a"></div><div class="u-in"></div>`, good: `<div class="u-row"><span>Ella</span><b style="color:#14693d">✔ ready</b></div><div class="u-hr"></div><div class="u-row"><span>Bo</span><b style="color:#b3202f">✖ canceled</b></div><div class="u-hr"></div><div class="u-row"><span>Dot</span><b style="color:#7a5200">⏳ in progress</b></div><div class="u-hr"></div><span class="u-lb">Name (required)</span><div class="u-in"></div><span class="u-lb">Note</span><div class="u-in"></div>`, why: ["Color <b>plus</b> a sign <b>plus</b> a word", "Also works on a black-and-white printout", "Also works for people who can't see the screen at all"] })}
<div class="pics s">
  <div><div class="p">🚦</div><div class="b"><h4>Traffic light</h4>Red is always on top. The <b>position</b> helps.</div></div>
  <div><div class="p">🔗</div><div class="b"><h4>Links</h4>Blue <b>and</b> underlined.</div></div>
  <div><div class="p">📈</div><div class="b"><h4>Charts</h4>Write the name right on the line. {{ch:data-color}}</div></div>
  <div><div class="p">🎮</div><div class="b"><h4>Games</h4>The teams also have different shapes or symbols.</div></div>
</div>
<h3>Safe pairs</h3>
<div class="grid g3">${[["#2f5bea", "#ff8a1f", "Blue + orange", "The classic"], ["#14235c", "#ffd23e", "Navy + yellow", "Plus lots of contrast"], ["#7a2fd0", "#8fd14f", "Purple + lime", "Dark and light"]].map(([a, b, n, d]) => `<div class="card center"><div style="display:flex;height:60px;border:2.5px solid var(--ink);border-radius:12px;overflow:hidden"><i style="flex:1;background:${a}"></i><i style="flex:1;background:${b}"></i></div><div style="display:flex;height:22px;margin-top:4px;border:1.5px solid var(--ink);border-radius:8px;overflow:hidden"><i style="flex:1;background:${Hue.cvd(a, "deutan")}"></i><i style="flex:1;background:${Hue.cvd(b, "deutan")}"></i></div><b>${n}</b><br><span class="muted">${d}. Below: seen without green.</span></div>`).join("")}</div>
<p style="margin-top:10px"><b>The trick:</b> always make the two differ in <b>lightness</b> as well. Then it even works in gray.</p>
${dodont(["Look at it in gray once", "Simulate it: Chrome and Firefox have it built into the developer tools", "Put words on things"], ["“Click the green one”", "Red and green as the only difference", "Ask a color-blind person “what color is this?” ten times a day 🙄"])}
${quiz([
  { q: "A form shows errors with a red border only. What's missing?", opts: ["A darker red", "An icon and a sentence saying what's wrong", "A sound"], ok: 1, why: "A sentence helps everybody, not just color-blind people." },
  { q: "Which pair is safest?", opts: ["Red and green", "Blue and orange", "Green and brown"], ok: 1, why: "It stays apart in the two common kinds of color blindness." },
])}
${recap(["1 in 12 men, 1 in 200 women.", "<b>Never color alone</b>: add a sign, a word or a position.", "Check once in gray. If it works there, it works everywhere."])}`,
  });

  UX.add({
    id: "dark-mode", part: "color", level: 3, minutes: 8, short: "Dark mode",
    title: "Good night, screen",
    tag: "Dark mode isn't “swap black and white”. Here's how to do it right.",
    html: () => `
${stage("dark-mode", "Day turns into night")}
${eli5(`<p>At night you don't paint your room black. You <b>turn down the light</b>. Things in the back get darker, and the things near your lamp stay a bit lighter. A good night theme does it just like that.</p>`, "🌙")}
<h3>Four rules for the night</h3>
<div class="pics">
  <div><div class="p" style="padding:0"><svg viewBox="0 0 200 120"><rect width="100" height="120" fill="#000"/><rect x="100" width="100" height="120" fill="#1b1826"/><text x="50" y="66" text-anchor="middle" style="fill:#fff;font-size:22px">Hello</text><text x="150" y="66" text-anchor="middle" style="fill:#e9e4f5;font-size:22px">Hello</text></svg></div><div class="b"><h4>1. Not pure black</h4>White on #000 glares, and letters seem to glow at the edges. Dark gray with a drop of color is softer.</div></div>
  <div><div class="p" style="padding:0"><svg viewBox="0 0 200 120"><rect width="200" height="120" fill="#14121d"/><rect x="18" y="16" width="164" height="90" rx="10" fill="#221f30"/><rect x="38" y="32" width="124" height="58" rx="8" fill="#322e45"/><rect x="58" y="46" width="84" height="30" rx="6" fill="#474160"/></svg></div><div class="b"><h4>2. Higher = lighter</h4>You can't see shadows at night. So what's closer gets lighter.</div></div>
  <div><div class="p" style="padding:0"><svg viewBox="0 0 200 120"><rect width="200" height="120" fill="#1b1826"/><rect x="16" y="34" width="76" height="50" rx="10" fill="#ff0055"/><rect x="108" y="34" width="76" height="50" rx="10" fill="#ff9dbb"/></svg></div><div class="b"><h4>3. Softer colors</h4>Screaming colors burn on a dark background. Make them lighter and less strong.</div></div>
  <div><div class="p" style="padding:0"><svg viewBox="0 0 200 120"><rect width="200" height="120" fill="#1b1826"/><path d="M20 34h150" stroke="#f1edfa" stroke-width="9"/><path d="M20 62h130" stroke="#b9b2ce" stroke-width="7"/><path d="M20 88h90" stroke="#8d85a6" stroke-width="5"/></svg></div><div class="b"><h4>4. Three kinds of white</h4>Title bright, text a bit softer, small stuff softer still. But everything above 4.5 : 1.</div></div>
</div>
${lab("dark", "The night switch", "Simply inverted, or built properly?")}
<h3>Inverted is not designed</h3>
${phones([
  { ok: false, t: "Inverted", cls: "dk", h: `<div style="background:#000;color:#fff;margin:-14px;padding:14px;flex:1;display:flex;flex-direction:column;gap:10px"><div class="u-h">Cherry dream</div><div style="background:#001c11;min-height:80px;border-radius:12px;display:grid;place-items:center;font-size:2.4rem;filter:invert(1) hue-rotate(180deg)">🍒</div><span style="color:#333">Only today</span><span class="u-btn" style="--u-a:#36e7a0;--u-on:#000">Order</span><div style="box-shadow:0 0 18px #fff;padding:10px;border-radius:10px">Glowing “shadow”</div></div>`, cap: "The pink brand turned green, pictures look like ghosts, shadows glow." },
  { ok: true, t: "Designed", cls: "dk", h: `<div style="background:#1b1521;color:#f3eaf2;margin:-14px;padding:14px;flex:1;display:flex;flex-direction:column;gap:10px"><div class="u-h">Cherry dream</div><div style="background:#3a2231;min-height:80px;border-radius:12px;display:grid;place-items:center;font-size:2.4rem">🍒</div><span style="color:#c9b4c4">Only today</span><span class="u-btn" style="--u-a:#ff9dbb;--u-on:#3d0a1f">Order</span><div style="background:#2d2434;padding:10px;border-radius:10px">A lighter card</div></div>`, cap: "Same brand, at night. Light pink button with <b>dark</b> text." },
])}
<h3>Build it with roles</h3>
<p>Don't write colors everywhere, write <b>jobs</b>. Then the night only changes one list:</p>
${UX.codeBox(`
  :root {
    --page: #fffaf5;   --card: #ffffff;
    --text: #2a0f1c;   --button: #c9185f;   --on-button: #ffffff;
  }
  @media (prefers-color-scheme: dark) {
    :root {
      --page: #1b1521;   --card: #2d2434;
      --text: #f3eaf2;   --button: #ff9dbb;   --on-button: #3d0a1f;
    }
  }
  body    { background: var(--page); color: var(--text); }
  .button { background: var(--button); color: var(--on-button); }`, { lang: "css", title: "two themes, one design" })}
<h3>Is dark mode healthier?</h3>
${table(["", "Who wins?"], [["☀️ Reading long texts in daylight", "<b>Light.</b> Most people read dark text on a light background a little better."], ["🛏️ In a dark room", "<b>Dark.</b> Less glare, and your neighbor can sleep."], ["🔋 Battery", "<b>Dark, on OLED screens</b>: black pixels are off. At high brightness it saves a lot, at low brightness little."], ["👓 Eyes", "It depends. With astigmatism, light letters on black often look blurry. With some eye diseases, dark is a blessing."]])}
<p><b>So offer both</b>, follow the system setting at first, and remember what people choose. (This page does that. Go on, press the moon or the sun up there!)</p>
${dodont(["Check the contrast again, in both themes", "Dim photos a little, adapt logos", "Show the right theme at once, without a white flash"], ["Simply <code>invert()</code>", "Dark shadows on dark, and wondering where they are", "Forget charts, emails, and empty pages"])}
${quiz([
  { q: "How do you show at night that a window lies on top of the page?", opts: ["With a big black shadow", "Its surface is a bit lighter", "With a white frame that glows"], ok: 1, why: "Higher = closer to the light = lighter." },
  { q: "The brand color #c9185f is hard to read as text on the night background. And now?", opts: ["Leave it, it's the brand", "Use a lighter step from the same staircase", "Turn off dark mode"], ok: 1, why: "Same hue, different step. That's what you've got the staircase for: {{ch:palette}}." },
])}
${recap(["Dark gray, not black. Softer colors. Higher = lighter.", "Give colors <b>jobs</b>, then the night is only a second list.", "Let people choose."])}`,
  });

  UX.add({
    id: "ui-color", part: "color", level: 3, minutes: 7, short: "Color on duty",
    title: "Color on duty",
    tag: "In an app, every color has a job: tappable, selected, broken, done, sleeping.",
    html: () => `
${stage("ui-color", "The moods of a button")}
${eli5(`<p>In soccer, the goalie wears a different color. Not because it's prettier, but so that everybody knows: <b>that one may use his hands!</b> In an app, colors are uniforms, too.</p>`, "⚽")}
<h3>Uniforms</h3>
${flow([{ e: "👆", t: "You can tap this", s: "brand color", c: "var(--n-pink)" }, { e: "✔", t: "It worked", s: "green", c: "var(--n-green)" }, { e: "⚠", t: "Look out", s: "yellow / orange", c: "var(--n-yellow)" }, { e: "✖", t: "Broken, or dangerous", s: "red", c: "var(--n-red)" }, { e: "ℹ", t: "Good to know", s: "blue", c: "var(--n-blue)" }], "The most important one is the first: one color means “you can tap this”. And nothing else on the page wears it.")}
<h3>A button has seven moods</h3>
${lab("states", "The button's moods", "Hover, press, tab, wait… which color when?")}
<div class="grid g3">
  ${[["Resting", "background:#c9185f;color:#fff", "Order"], ["Mouse over it", "background:#a81250;color:#fff", "Order"], ["Pressed", "background:#870c3f;color:#fff;transform:scale(.97)", "Order"], ["Focused (keyboard)", "background:#c9185f;color:#fff;outline:4px solid #2f5bea;outline-offset:3px", "Order"], ["Working", "background:#a81250;color:#fff", "⏳ Ordering…"], ["Done", "background:#1f7a45;color:#fff", "✔ Ordered"], ["Asleep (disabled)", "background:#e2dfe8;color:#6f6a7d", "Order"]].map(([n, s, t]) => `<div class="card center"><span style="display:inline-flex;align-items:center;min-height:48px;padding:0 22px;border-radius:12px;font-weight:700;${s}">${t}</span><p style="margin:12px 0 0"><b>${n}</b></p></div>`).join("")}
</div>
<h3>Messages that everybody understands</h3>
<div class="grid g2">${[["✔", "Order's on its way", "Ready in 4 minutes.", "#e4f5ea", "#14532f", "#1f7a45"], ["⚠", "Only two cherries left", "Better be quick!", "#fff2d0", "#5c3d00", "#b07a00"], ["✖", "Card declined", "Try another one, or pay at the counter.", "#ffe6e7", "#7d1420", "#c8283a"], ["ℹ", "We're closed on Monday", "Pip is going fishing.", "#e6effd", "#143c7a", "#1f5fbf"]].map(([i, t, d, b, f, l]) => `<div style="background:${b};color:${f};border-left:8px solid ${l};border-radius:12px;padding:12px 14px;display:flex;gap:12px"><b style="font-size:1.4rem;line-height:1.2">${i}</b><div><b>${t}</b><div>${d}</div></div></div>`).join("")}</div>
<p style="margin-top:10px">Icon + title + color + way out. If you take away the color, it still works. That's the test.</p>
<h3>And when the brand is red?</h3>
${ba({ t: "A red brand", app: "Tomato bank", bad: `<div class="u-h">Transfer</div><span class="u-btn" style="--u-a:#d32f2f;--u-on:#fff">Send money</span><span class="u-btn" style="--u-a:#d32f2f;--u-on:#fff">Delete account</span><p style="color:#d32f2f;margin:0">Wrong IBAN</p><p style="color:#d32f2f;margin:0">Help and contact</p>`, good: `<div class="u-h">Transfer</div><div class="u-in err">GB82 WEST…</div><p class="u-e">⚠ This IBAN is too short</p><span class="u-btn" style="--u-a:#d32f2f;--u-on:#fff">Send money</span><a class="u-p" style="color:#1c1b2b;text-decoration:underline">Help and contact</a><span class="u-sp"></span><span class="u-btn sec" style="color:#8f1d1d">🗑 Delete account…</span>`, why: ["Before, everything was red: brand, danger, error, link", "Errors have an icon, a sentence, and sit at the field", "The dangerous action is outlined, far away, and asks again (that's what the “…” means)"] })}
<h3>Colors for layers</h3>
${sketch(720, 220, `
  <g transform="translate(40 120)"><path class="ink" d="M0 40L170 -10L340 40L170 90z" fill="#e9e5f2"/><path class="ink" d="M40 18L170 -20L300 18L170 56z" fill="#f6f3fb"/><path class="ink" d="M86 -12L170 -38L254 -12L170 14z" fill="#ffffff"/></g>
  <path class="ink" d="M390 60h-100M390 118h-40M390 176h-30"/><text x="402" y="66">window: the lightest, with a shadow</text><text x="402" y="124">card: a bit lighter</text><text x="402" y="182">page: the quietest</text>`, "Three or four surfaces are enough. The closer, the lighter: at night as well as by day.")}
${dodont(["One color for “tappable”, everywhere", "Keep red for mistakes and danger", "Show the keyboard focus clearly (3 : 1 or more)"], ["Headings in the link color", "A disabled button without a reason why", "Remove the focus ring “because it's ugly”"])}
${quiz([
  { q: "All headings are blue, all links are blue. What happens?", opts: ["It looks unified", "People tap on headings, and nothing happens", "Nothing"], ok: 1, why: "The goalie's jersey is for the goalie only." },
  { q: "“Delete” and “Save” sit side by side, both red. The better solution?", opts: ["Both gray", "“Save” in the brand color, “Delete” quiet and further away, with undo", "“Delete” even bigger"], ok: 1, why: "Danger shouldn't be the most inviting thing on the page." },
])}
${recap(["In an app, color is a <b>uniform</b>: one color, one job.", "Design all the moods: hover, focus, working, error, asleep.", "Take away the color. Does it still make sense?"])}`,
  });

  UX.add({
    id: "data-color", part: "color", level: 3, minutes: 8, short: "Charts & maps",
    title: "Charts that speak",
    tag: "Color in data: sorting, ranking, and pointing at the one thing that matters.",
    html: () => `
${stage("data-color", "The ice cream chart")}
${eli5(`<p>If you paint every bar of a chart in a different color, it looks like a <b>clown</b>. 🤡 If you paint them all gray and just one in pink, everybody looks at the pink one and asks: “What's up with that?” And that's when your story begins.</p>`, "📊")}
${lab("chart", "The chart salon", "Same numbers, different colors. What do you understand first?")}
<h3>Three kinds of color scales</h3>
<div class="grid g3">
  <div class="card c-top"><h4>🍒🥭🍋 Sorts</h4><div style="display:flex;gap:4px;margin-bottom:8px">${["#2f5bea", "#ff8a1f", "#12a577", "#c2389a", "#8a6d00", "#6b6880"].map((c) => `<i style="flex:1;height:50px;border-radius:8px;background:${c}"></i>`).join("")}</div><p><b>Categorical.</b> Different hues, about equally strong. Nobody is “more”. At most 5 to 7.</p></div>
  <div class="card c-top"><h4>🌡️ From little to much</h4><div style="display:flex;margin-bottom:8px;border-radius:10px;overflow:hidden">${["#fde7ef", "#f9b9cf", "#ee7fa8", "#d3437f", "#a01659", "#620b3a"].map((c) => `<i style="flex:1;height:50px;background:${c}"></i>`).join("")}</div><p><b>Sequential.</b> One hue, light to dark. Dark = more. For maps, for example.</p></div>
  <div class="card c-top"><h4>⚖️ Minus, zero, plus</h4><div style="display:flex;margin-bottom:8px;border-radius:10px;overflow:hidden">${["#1b4f9c", "#6b9bd8", "#c9dcf2", "#f2f0ee", "#f8cfa8", "#ea8a35", "#a84a00"].map((c) => `<i style="flex:1;height:50px;background:${c}"></i>`).join("")}</div><p><b>Diverging.</b> Two hues that meet in a quiet middle. Colder than usual, warmer than usual.</p></div>
</div>
<h3>One thing pops out</h3>
${(() => { const d = [["Cherry", 62], ["Mango", 48], ["Lemon", 91], ["Chocolate", 55], ["Mint", 39]], mk = (f, t) => `<div class="card"><svg viewBox="0 0 320 190" class="sketch" role="img" aria-label="${t}">${d.map(([n, v], i) => `<rect x="${16 + i * 61}" y="${150 - v * 1.3}" width="46" height="${v * 1.3}" rx="4" fill="${f(i)}"/><text x="${39 + i * 61}" y="172" text-anchor="middle" style="font-size:13px">${n}</text>`).join("")}</svg><h4 style="margin:4px 0 0">${t}</h4></div>`; return `<div class="grid g2">${mk((i) => ["#ff2d55", "#ff9500", "#ffcc00", "#34c759", "#5856d6"][i], "🤡 “Flavors, June”")}${mk((i) => (i === 2 ? "#d9a300" : "#aaa6ba"), "💡 “Lemon is our summer hit!”")}</div>`; })()}
<p style="margin-top:10px">Same numbers. On the right, the <b>title</b> says what's going on, and the color shows where.</p>
<h3>Beware of the rainbow scale</h3>
<div class="card"><div style="height:44px;border-radius:10px;border:2px solid var(--ink);background:linear-gradient(90deg,#00f,#0ff,#0f0,#ff0,#f00)"></div><div style="height:44px;border-radius:10px;border:2px solid var(--ink);margin:4px 0 12px;background:linear-gradient(90deg,#00f,#0ff,#0f0,#ff0,#f00);filter:grayscale(1)"></div><div style="height:44px;border-radius:10px;border:2px solid var(--ink);background:linear-gradient(90deg,#440154,#3b528b,#21918c,#5ec962,#fde725)"></div><div style="height:44px;border-radius:10px;border:2px solid var(--ink);margin-top:4px;background:linear-gradient(90deg,#440154,#3b528b,#21918c,#5ec962,#fde725);filter:grayscale(1)"></div><p style="margin:8px 0 0"><b>Above:</b> the rainbow scale, and below it in gray. It jumps up and down, and draws edges that aren't in the data. <b>Below:</b> “viridis”. Gets steadily lighter, also for color-blind people.</p></div>
${dodont(["Write names right on the lines, instead of in a legend far away", "Gray for “all the others”", "The same color for the same thing in <b>all</b> charts", "Check in gray and with color-blind glasses"], ["12 colors in one pie", "Red and green as the only difference", "3D pies: they lie about the sizes", "Colors that change their meaning from page to page"])}
${quiz([
  { q: "A map shows how much ice cream is eaten in each state. Which scale?", opts: ["Categorical: each state its own color", "Sequential: light to dark", "Rainbow"], ok: 1, why: "More = darker. You understand it without a legend." },
  { q: "You have 14 flavors in a line chart. And now?", opts: ["14 colors", "The 2 or 3 that matter in color, the rest in gray", "A bigger legend"], ok: 1, why: "Nobody can tell 14 colors apart, or wants to." },
])}
${recap(["Sorts = hues. Amounts = light to dark. Plus/minus = two sides.", "Gray is your best friend. <b>One</b> color tells the story.", "Put the message in the title."])}`,
  });

  UX.add({
    id: "gradients", part: "color", level: 2, minutes: 6, short: "Gradients & glass",
    title: "Gradients, glow and glass",
    tag: "Smooth transitions without mud in the middle. Plus shadows, transparency and blur.",
    html: () => `
${stage("gradients", "The cocktail bar")}
${eli5(`<p>When you pour orange juice into raspberry syrup <b>very slowly</b>, you get a sunset in a glass. If you stir it, you get brown. A gradient is pouring without stirring. 🍹</p>`, "🍹")}
${lab("gradient", "The gradient bar", "Pick two colors, and the way between them")}
<h3>Where does the gray mud come from?</h3>
${(() => { const row = (a, b, s) => [...Array(13)].map((_, i) => Hue.mix(a, b, i / 12, s)); return `<div class="card">${[["#2f5bea", "#ffd400"], ["#e0208a", "#12c46b"]].map(([a, b]) => [["straight through the middle (sRGB)", "srgb"], ["around the wheel (OKLCH)", "oklch"]].map(([n, s]) => `<div style="margin-bottom:8px"><span class="hand">${n}</span><div style="display:flex;border:2px solid var(--ink);border-radius:10px;overflow:hidden">${row(a, b, s).map((c) => `<i style="flex:1;height:40px;background:${c}"></i>`).join("")}</div></div>`).join("")).join('<hr style="border:0;border-top:2px dashed var(--ink);opacity:.3">')}</div>`; })()}
<p>The middle of the color wheel is <b>gray</b>. Whoever takes the straight way from one side to the other has to go through it. Better walk around the edge! In CSS, two little words are enough:</p>
${UX.codeBox(`
  .muddy { background: linear-gradient(90deg, blue, yellow); }
  .fresh { background: linear-gradient(in oklch 90deg, blue, yellow); }`, { lang: "css", title: "gradient.css" })}
<h3>Four kinds</h3>
<div class="pics s">${[["Linear", "linear-gradient(135deg,#ff8a5c,#e0408f)", "in one direction"], ["Radial", "radial-gradient(circle at 35% 30%,#fff3b0,#ff9b42 45%,#b3245f)", "like a ball"], ["Conic", "conic-gradient(#ff5a5a,#ffd24a,#4fd18b,#4aa8ff,#b06bff,#ff5a5a)", "around in a circle"], ["Mesh", "radial-gradient(at 20% 20%,#ffd1e8,transparent 55%),radial-gradient(at 80% 25%,#b8e4ff,transparent 55%),radial-gradient(at 55% 85%,#ffe6a8,transparent 60%),#e2d5ff", "many soft clouds"]].map(([n, g, d]) => `<div><div class="p" style="background:${g};min-height:120px"></div><div class="b"><h4>${n}</h4>${d}</div></div>`).join("")}</div>
<h3>Text on pictures and gradients</h3>
${phones([
  { ok: false, t: "Hard", h: `<div style="background:linear-gradient(#ffe9a8,#fff 40%,#d94f7e);margin:-14px;flex:1;padding:16px;display:flex;flex-direction:column;justify-content:center;color:#fff"><div class="u-h" style="font-size:1.5rem">Summer in a cup</div><p class="u-p">Only until Sunday. Come and try all seven new flavors.</p></div>`, cap: "Readable at the bottom, gone at the top." },
  { ok: true, t: "Easy", h: `<div style="background:linear-gradient(transparent 20%,rgb(50 6 26/.88) 62%),linear-gradient(#ffe9a8,#ffb1a0 40%,#d94f7e);margin:-14px;flex:1;padding:16px;display:flex;flex-direction:column;justify-content:flex-end;color:#fff"><div class="u-h" style="font-size:1.5rem">Summer in a cup</div><p class="u-p">Only until Sunday. Come and try all seven new flavors.</p></div>`, cap: "A dark veil (a “scrim”) behind the text. Works with any photo." },
])}
<p>Always measure the contrast at the <b>worst</b> spot, not at the best one.</p>
<h3>Shadows and glass</h3>
<div class="grid g3">
  <div style="background:#e9e4f4;border-radius:18px;padding:26px 18px;color:#1d1830"><div style="background:#fff;border-radius:14px;padding:16px;box-shadow:0 14px 10px #000"><b>Hard black shadow</b><br>Looks like a sticker.</div></div>
  <div style="background:#e9e4f4;border-radius:18px;padding:26px 18px;color:#1d1830"><div style="background:#fff;border-radius:14px;padding:16px;box-shadow:0 1px 2px rgb(60 30 110/.16),0 10px 28px rgb(60 30 110/.2)"><b>Soft, tinted shadow</b><br>Two layers, with a drop of the background color.</div></div>
  <div style="background:radial-gradient(at 20% 20%,#ff9ad0,transparent 50%),radial-gradient(at 85% 80%,#7cc9ff,transparent 55%),#c9b6ff;border-radius:18px;padding:26px 18px;color:#1d1830"><div style="background:rgb(255 255 255/.62);backdrop-filter:blur(12px);border:1px solid rgb(255 255 255/.8);border-radius:14px;padding:16px"><b>Frosted glass</b><br>Pretty, but check the contrast on every background.</div></div>
</div>
${dodont(["Pick neighbors on the wheel, they always work", "Let the gradient be a quiet background", "Give shadows a drop of color, and make them soft"], ["Opposites straight through the middle", "Gradient in text, buttons, <b>and</b> background", "Glass on glass on glass"])}
${quiz([
  { q: "The gradient from blue to orange looks dirty in the middle. Why?", opts: ["The screen's old", "The straight way goes through gray", "Too few colors"], ok: 1, why: "Go around the edge (<code>in oklch</code>), or put a nice third color in the middle." },
  { q: "White title on a photo that people upload themselves. What's safe?", opts: ["Hope for dark photos", "A dark veil behind the text", "A thinner font"], ok: 1, why: "One day somebody uploads a photo of snow. Guaranteed." },
])}
${recap(["Gray mud? Go <b>around</b> the wheel, not through it.", "A veil behind text on pictures.", "Soft, tinted shadows look real."])}`,
  });

  UX.add({
    id: "brand", part: "color", level: 2, minutes: 7, short: "Brand colors",
    title: "Find your own color",
    tag: "Brand colors: be recognized from 100 meters away.",
    html: () => `
${stage("brand", "Which color is still free?")}
${eli5(`<p>You can recognize your best friend from far away by their yellow rain jacket. You can't see their face yet, but you know: that's them! <b>A brand color is a rain jacket for a shop.</b></p>`, "🧥")}
<h3>Can you guess?</h3>
<p>No logo, no name. Just colors and a hint:</p>
${flips([["#e50914", "#141414", "🍿", "Film night", "Netflix"], ["#ffc72c", "#da291c", "🍟", "Golden arches", "McDonald's"], ["#0058a3", "#ffdb00", "🛋️", "Some assembly required", "IKEA"], ["#1db954", "#191414", "🎧", "Music", "Spotify"], ["#ff6200", "#ffffff", "🦁", "A Dutch bank", "ING"], ["#5f259f", "#ffffff", "🍫", "Milk chocolate: the purple pack in British stores", "Cadbury"]].map(([a, b, e, t, n]) => ({ e, t, s: "who is it? tap!", c: `linear-gradient(115deg,${a} 0 22%,${b} 22% 34%,#f7f4ee 34%)`, back: `<b>${n}</b><br>You knew it, didn't you? That's the power of always using the same colors.` })), "g3 right")}
<h3>Five steps to your color</h3>
${UX.steps([["Who are we?", "Three words. Scoops: “fresh, cheeky, homemade”."], ["What are the others wearing?", "Put all the competitors on the color wheel. Is there a gap? That's your chance."], ["Does it fit, and does it work?", "Readable? In dark mode? For color-blind people? In one color on a stamp?"], ["Build the family", "Light steps, dark steps, grays, accent: {{ch:palette}}."], ["Stay faithful", "Same color on the app, the cup, the van, the apron. For years. That's the hard part."]])}
<h3>Find the gap</h3>
${sketch(720, 270, `
  ${[...Array(36)].map((_, i) => { const a = (i * 10 - 5.4) * Math.PI / 180, b = (i * 10 + 5.4) * Math.PI / 180, q = (r, w) => `${(180 + Math.sin(w) * r).toFixed(1)} ${(134 - Math.cos(w) * r).toFixed(1)}`; return `<path d="M${q(112, a)}A112 112 0 0 1 ${q(112, b)}L${q(66, b)}A66 66 0 0 0 ${q(66, a)}z" fill="${Hue.oklch(0.74, 0.15, i * 10)}"/>`; }).join("")}
  ${[[235, "A"], [248, "B"], [262, "C"], [254, "D"], [28, "E"]].map(([h, t], i) => { const w = h * Math.PI / 180, r = i % 2 ? 80 : 99; return `<circle class="ink" cx="${180 + Math.sin(w) * r}" cy="${134 - Math.cos(w) * r}" r="12" fill="#fff"/><text class="on-n small" x="${180 + Math.sin(w) * r}" y="${139 - Math.cos(w) * r}" text-anchor="middle">${t}</text>`; }).join("")}
  <text x="350" y="64">A, B, C, D: four ice-cream shops in blue.</text><text x="350" y="92">E: one in red.</text><path class="ink s-accent" marker-end="url(#arrA)" d="M346 150Q310 168 286 160"/><text x="352" y="146" style="font-weight:700">Nobody is green or pink!</text><text x="352" y="172" class="small">Pip chooses cherry pink. It fits the</text><text x="352" y="192" class="small">ice cream, and nobody else has it.</text>`, "Whoever is the fifth one in blue has to shout five times as loud.")}
<h3>What goes into a color guide</h3>
<div class="card"><div class="grid g2"><div style="background:#c9185f;color:#fff;border-radius:14px;padding:18px"><b style="font-size:1.4rem">Cherry pink</b><br><code style="background:none;color:#fff;border:0;padding:0">#C9185F</code><br><code style="background:none;color:#fff;border:0;padding:0">RGB 201 24 95</code><br><code style="background:none;color:#fff;border:0;padding:0">OKLCH 0.54 0.21 5</code><br>+ CMYK and Pantone from the printer</div><div><ul><li>All codes, for screen <b>and</b> print</li><li>Readable pairs (“white on cherry: 5.5 ✔”)</li><li>How much of each (60-30-10)</li><li>Do: big surfaces. Don't: gradients, other pinks</li><li>The night version</li></ul></div></div></div>
<p>Can you own a color? Sort of. <b>Tiffany</b> blue, <b>UPS</b> brown and the magenta of <b>T-Mobile</b>'s parent company are protected, but only in their own line of business. You're still allowed to paint your bike magenta.</p>
<div class="note yellow"><h4>🎨 The color of the year</h4><p>Every December, Pantone picks one. For 2026 it was <b>Cloud Dancer</b>, a soft white; for 2027 it's <b>Aqua Splash</b>. Fun for T-shirts and cushions. Please don't repaint your brand every year!</p></div>
${quiz([
  { q: "All the dentists in town are light blue. What color could a new one pick?", opts: ["Light blue, that's what dentists look like", "A warm coral or fresh green, if it fits them", "Blood red"], ok: 1, why: "Different, but it still has to feel right. Nobody wants blood red at the dentist's." },
  { q: "The brand color is too light for text. What do you do?", opts: ["Use it as text anyway", "Use it for surfaces, and a darker step for text", "Change the brand"], ok: 1, why: "The brand is a family, not a single color." },
])}
${recap(["A brand color is for <b>being recognized</b>, not for being liked.", "Look for the gap on the wheel.", "Stay faithful. For years."])}`,
  });
})();
