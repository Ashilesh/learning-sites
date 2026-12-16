/* Part 5: Using color (1/2) */
(function () {
  const { stage, eli5, comic, flow, seq, sketch, flips, table, quiz, recap, lab, ba, phone, phones, swatches, steps, term, hunt, bars, dodont, deeper } = UX;
  const P = Math.PI;
  /* a mini wheel with dots joined to a shape */
  const mini = (hs) => { const n = 24, q = (r, w) => `${(Math.sin(w) * r).toFixed(1)} ${(-Math.cos(w) * r).toFixed(1)}`, pt = hs.map((h) => q(40, (h / 360) * 2 * P)); return `<svg viewBox="-60 -60 120 120" style="width:130px;max-width:100%" aria-hidden="true">${[...Array(n)].map((_, i) => { const a = ((i - 0.52) / n) * 2 * P, b = ((i + 0.52) / n) * 2 * P; return `<path d="M${q(56, a)}A56 56 0 0 1 ${q(56, b)}L${q(26, b)}A26 26 0 0 0 ${q(26, a)}z" fill="${Hue.oklch(0.75, 0.15, (i / n) * 360)}"/>`; }).join("")}<path d="M${pt.join("L")}${pt.length > 2 ? "z" : ""}" fill="none" stroke="#1d1830" stroke-width="3"/>${pt.map((p) => `<circle cx="${p.split(" ")[0]}" cy="${p.split(" ")[1]}" r="7" fill="#fff" stroke="#1d1830" stroke-width="3"/>`).join("")}</svg>`; };
  const poster = (c, t) => `<svg viewBox="0 0 220 130" role="img" aria-label="${t}"><rect width="220" height="130" rx="10" fill="${c[0]}"/><circle cx="168" cy="40" r="22" fill="${c[1]}"/><path d="M0 102Q60 66 116 96T220 84V130H0z" fill="${c[2]}"/><path d="M58 64l20 50 20-50z" fill="${c[4] || "#c98a4a"}"/><circle cx="78" cy="50" r="20" fill="${c[3]}"/></svg>`;

  UX.add({
    id: "harmony", part: "color", level: 2, minutes: 8, short: "Harmonies",
    title: "Which colors are friends?",
    tag: "Complementary, analogous, triadic…: six recipes from the color wheel.",
    html: () => `
${stage("harmony", "Dancing on the wheel")}
${eli5(`<p>In music, some notes sound good together. That's called a <b>chord</b>. Colors have chords, too! You lay a shape on the color wheel, a line or a triangle, and whatever it touches <b>goes together</b>. 🎶</p>`, "🎹")}
${lab("harmony", "The harmony machine", "Pick a recipe, turn the wheel, and look at the poster")}
<h3>Six recipes</h3>
<div class="grid g3">
${[
    ["One color", [350], "monochromatic", "Calm, elegant, can't go wrong. Might get boring.", ["#ffe3ec", "#f58fb0", "#e0527f", "#b81f52", "#7a1236"]],
    ["Neighbors", [10, 40, 70], "analogous", "Like a sunset. Soft, natural, harmonious.", ["#ffe9c9", "#ffcf4a", "#f79a3c", "#e0503c", "#8c3a1f"]],
    ["Opposites", [35, 215], "complementary", "Maximum punch! One of them as the boss, the other as a spot.", ["#d9ecf8", "#8fc4e6", "#3f88b8", "#f07a2a", "#1f4c6b"]],
    ["Opposite, but friendly", [20, 170, 230], "split complementary", "Lots of contrast, less of a fight. A good one for beginners.", ["#e2f3f2", "#7fb6e0", "#3a9c96", "#ee5a4a", "#22565a"]],
    ["Triangle", [20, 140, 260], "triadic", "Colorful, playful, balanced. For kids and parties.", ["#fff3df", "#f0604d", "#4aa564", "#5c6fd6", "#c98a4a"]],
    ["Square", [20, 110, 200, 290], "tetradic", "Four of them! Rich, but difficult. Give one the lead.", ["#f6f0e6", "#d6b02c", "#2f9d9a", "#e0605a", "#6b52a8"]],
  ].map(([n, hs, en, d, c]) => `<div class="card center">${mini(hs)}<h4 style="margin:4px 0 0">${n}</h4><p class="muted" style="margin:0 0 6px">${en}</p>${poster(c, n)}<p style="margin:8px 0 0">${d}</p></div>`).join("")}
</div>
<h3>The secret: one boss, the others help</h3>
${ba({ t: "Opposites, twice", bad: `<div style="background:#ff7a00;margin:-14px;padding:16px;flex:1"><b style="color:#0090ff;font-size:1.4rem">Summer party!</b><p style="color:#0060ff;font-weight:700">Saturday at Pip's, with music, lanterns and free cones.</p><span class="u-btn" style="--u-a:#0090ff;--u-on:#ff7a00">Come along</span></div>`, good: `<div style="background:#e6f2fb;margin:-14px;padding:16px;flex:1"><b style="color:#0f3f66;font-size:1.4rem">Summer party!</b><p style="color:#29526f">Saturday at Pip's, with music, lanterns and free cones.</p><span class="u-btn" style="--u-a:#b84700;--u-on:#fff">Come along</span></div>`, why: ["Before: two equally loud colors fight, and the edges flicker", "Now <b>blue is the boss</b>: pale in the background, dark in the text", "<b>Orange appears once</b>, exactly where you should tap"] })}
<h3>Or steal from nature</h3>
<p>Nature has been testing palettes for millions of years. Take a photo, pick five colors from it, done!</p>
${[["🌅 Sunset", ["#2b1b4d", "#8c2f6b", "#e4575a", "#ff9a4d", "#ffe08a"]], ["🦜 Parrot", ["#0b6e4f", "#22b573", "#ffcf33", "#e8372c", "#1f5fbf"]], ["🍉 Watermelon", ["#1d4d2b", "#5fb364", "#f3f7dc", "#ff5f6d", "#2a1a1f"]], ["🌊 Beach", ["#0f4c63", "#2fa3b5", "#a8e0dc", "#f7ead0", "#e7b98a"]]].map(([n, c]) => `<div style="display:flex;align-items:center;gap:10px;margin-bottom:8px;flex-wrap:wrap"><b class="hand" style="width:130px;font-size:1.2rem">${n}</b><span style="display:flex;flex:1;min-width:210px;border:2.5px solid var(--ink);border-radius:12px;overflow:hidden">${c.map((x) => `<i style="flex:1;height:46px;background:${x}"></i>`).join("")}</span></div>`).join("")}
${quiz([
  { q: "You want a calm page for a yoga studio. Which recipe?", opts: ["Triangle, all at full strength", "Neighbors: green to blue", "Red and green"], ok: 1, why: "Neighbors are peaceful. Nobody needs punch during the sun salutation." },
  { q: "Opposite colors look garish. What helps?", opts: ["Use them 50 : 50", "One of them large and pale, the other small and strong", "Add a third one"], ok: 1, why: "One boss, one helper. More about amounts in {{ch:proportion}}." },
])}
${recap(["Harmonies are <b>shapes on the wheel</b>.", "Neighbors = calm, opposites = punch.", "The recipe gives you hues. You choose how light and how strong."])}`,
  });

  UX.add({
    id: "proportion", part: "color", level: 1, minutes: 6, short: "60-30-10",
    title: "How much of each?",
    tag: "The 60-30-10 rule: a lot of quiet, a bit of color, and a pinch of wow.",
    html: () => `
${stage("proportion", "60 : 30 : 10")}
${eli5(`<p>Pizza: lots of <b>dough</b>, some <b>cheese</b>, and a few <b>olives</b>. If you take lots of olives, some dough, and a bit of cheese, it's the same ingredients… but yuck! With colors it's also about <b>how much</b>.</p>`, "🍕")}
<h3>The pizza rule</h3>
${sketch(720, 210, `
  <rect class="ink" x="20" y="20" width="408" height="130" rx="10" fill="#fff2e2"/><rect class="ink" x="428" y="20" width="204" height="130" fill="#f2a7b8"/><rect class="ink" x="632" y="20" width="68" height="130" rx="10" fill="#c9185f"/>
  <text class="on-n big" x="224" y="94" text-anchor="middle">60%</text><text class="on-n big" x="530" y="94" text-anchor="middle">30%</text><text x="666" y="92" text-anchor="middle" style="fill:#fff;font-weight:700">10%</text>
  <text x="224" y="184" text-anchor="middle">main color: quiet, background</text><text x="530" y="184" text-anchor="middle">second: areas</text><text x="666" y="184" text-anchor="middle">accent!</text>`, "The rule comes from interior design: walls, furniture, cushions.")}
${lab("sixty", "Paint the room", "The same three colors, in different amounts")}
<h3>The same three colors</h3>
${phones([
  { ok: true, t: "60-30-10", h: `<div style="background:#fff8f0;margin:-14px;padding:14px;flex:1;display:flex;flex-direction:column;gap:10px"><div class="u-h" style="color:#3d2a5c">Good morning!</div><div style="background:#d9cdf2;color:#3d2a5c;border-radius:12px;padding:14px">🍇 Flavor of the day:<br><b>Grape dream</b></div><div style="background:#d9cdf2;color:#3d2a5c;border-radius:12px;padding:14px">🧾 Your last order</div><span class="u-sp"></span><span class="u-btn" style="--u-a:#c2410c;--u-on:#fff">Order</span></div>`, cap: "Calm. And the button is the only thing that calls." },
  { ok: false, t: "33-33-33", h: `<div style="background:#c2410c;color:#fff;margin:-14px -14px 0;padding:14px"><b>Good morning!</b></div><div style="background:#d9cdf2;color:#3d2a5c;padding:20px 14px;margin:0 -14px">🍇 Grape dream</div><div style="background:#c2410c;color:#fff;padding:20px 14px;margin:0 -14px">🧾 Your last order</div><div style="background:#fff8f0;color:#c2410c;padding:20px 14px;margin:0 -14px"><b>Order</b></div><div style="background:#d9cdf2;flex:1;margin:0 -14px -14px"></div>`, cap: "All the same amount. Who's the boss here? Nobody." },
])}
<h3>More than half of it is gray</h3>
<p>Look at your favorite app. Count the colored spots. You'll find: most of it is white, black and <b>gray</b>. Those are the <b>neutrals</b>, and they're the dough of every design. Good grays are never completely gray, they have a drop of color in them:</p>
${swatches([["#f7f5f2", "warm white", "cozy, paper"], ["#8c857b", "warm gray"], ["#2b2723", "warm black"], ["#f3f6fa", "cool white", "technical, clean"], ["#7c8794", "cool gray"], ["#1c232c", "cool black"]])}
<h3>The accent is a scarce resource</h3>
${flow([{ e: "🔴", t: "1 accent", s: "“Tap here!”", c: "var(--n-green)" }, { e: "🔴🔴🔴", t: "3 accents", s: "“Here! Or here?”", c: "var(--n-yellow)" }, { e: "🔴🔴🔴🔴🔴🔴", t: "6 accents", s: "“…”", c: "var(--n-red)" }], "Each time you use it, it gets a bit weaker. Be stingy!")}
${dodont(["First design in gray, <b>then</b> add color", "Keep the accent for things you can tap", "Give grays a drop of your color"], ["Count pixels: 60-30-10 is a feeling, not a tax form", "Accent color for decoration", "Pure black on pure white everywhere: softer is easier on the eyes"])}
${quiz([
  { q: "The app has three nice colors and still looks restless. Why, most likely?", opts: ["They're all used in the same amount", "Three are too few", "The font"], ok: 0, why: "Same ingredients, wrong amounts. Choose a boss." },
  { q: "Where does the accent color belong?", opts: ["In the background", "On the one thing that matters most", "On all icons"], ok: 1, why: "Olives on pizza: you should notice each one." },
])}
${recap(["<b>60</b> quiet, <b>30</b> support, <b>10</b> wow.", "Most of every good design is neutral.", "The rarer the accent, the stronger it is."])}`,
  });

  UX.add({
    id: "feelings", part: "color", level: 1, minutes: 8, short: "Colors & feelings",
    title: "What red does to you",
    tag: "Color psychology: what's true, what's a fairy tale, and how to set a mood.",
    html: () => `
${stage("feelings", "Mood lamps")}
${eli5(`<p>A strawberry is red. Fire is red. So is a stop sign. Your brain has collected red things all your life, and stuck notes on them: “yummy”, “hot”, “watch out!”. <b>Colors don't have magic powers. They have memories.</b></p>`, "🍓")}
<h3>What people often think of</h3>
${flips([
  { e: "🔴", t: "Red", s: "loud", c: "#ff9c98", back: "Love, danger, hunger, sale, stop. The strongest signal there is. <b>Use with care.</b>" },
  { e: "🟠", t: "Orange", s: "cheerful", c: "#ffc38a", back: "Energy, fun, warmth, cheap and friendly. Great for buttons." },
  { e: "🟡", t: "Yellow", s: "sunny", c: "#ffe985", back: "Sun, optimism, attention. <b>Hard to read</b> as text on white!" },
  { e: "🟢", t: "Green", s: "go", c: "#a9eab9", back: "Nature, health, money, OK. The eye relaxes." },
  { e: "🔵", t: "Blue", s: "trusty", c: "#afd0ff", back: "Trust, calm, technology. People's favorite color almost everywhere in the world. That's why all the banks are blue." },
  { e: "🟣", t: "Purple", s: "magical", c: "#d5c2ff", back: "Magic, luxury, creativity. The dye used to be made of thousands of sea snails, only for emperors." },
  { e: "🩷", t: "Pink", s: "sweet", c: "#ffc2dc", back: "Sweet, young, bold. In 1918, a magazine still recommended pink for <b>boys</b>." },
  { e: "⚫", t: "Black", s: "elegant", c: "#c9c6d6", back: "Luxury, power, night, mourning. Makes everything next to it glow." },
  { e: "⚪", t: "White", s: "quiet", c: "#f4f1ea", back: "Clean, simple, empty. Space to think." },
], "g3")}
${lab("moods", "The mood mixer", "Same shop, different mood. Which colors tell which story?")}
<h3>True or fairy tale?</h3>
<div class="grid g2">
  <div class="card do"><h4>✅ Well supported</h4><ul><li><b>Strong and light</b> colors feel lively, <b>pale and dark</b> ones calm. That matters more than the hue!</li><li>Warm colors look closer.</li><li>We like colors that <b>fit the thing</b>: a pink bank is strange, a pink ice cream isn't.</li><li>Colors help us recognize brands.</li></ul></div>
  <div class="card dont"><h4>🧚 Fairy tale, or half true</h4><ul><li>“Blue makes people buy 23% more.”</li><li>“Red buttons always win.”</li><li>“Yellow makes babies cry.”</li><li>“Every color means the same to everybody.” ({{ch:culture}}!)</li></ul></div>
</div>
<h3>It's the strength, not only the hue</h3>
<p>Four times blue. Four totally different people:</p>
<div class="pics s">${[["#1e90ff", "#fff", "Sporty", "strong and light"], ["#bfe0f7", "#1d3a52", "Baby", "pale and light"], ["#12294a", "#dfeaff", "Banker", "dark and calm"], ["#5f7f92", "#fff", "Fisherman", "grayish"]].map(([b, f, n, d]) => `<div><div class="p" style="--pbg:${b};color:${f};font:800 1.6rem var(--f-head);display:grid;place-items:center;min-height:110px">Hello!</div><div class="b"><h4>${n}</h4>${d}</div></div>`).join("")}</div>
<h3>How to find the right mood</h3>
${UX.steps([["Three words", "What should Scoops feel like? “Fresh, cheeky, homemade.”"], ["A mood board", "Collect pictures that feel like that: lemons, beach huts, old postcards."], ["Pick colors from the pictures", "Not from a table “red = passion”."], ["Ask five people", "“Which three words come to mind?” If they say “cheap, loud, dentist”: start again."]])}
${quiz([
  { q: "A study says: “Changing the button from green to red brought 21% more clicks.” What do you do?", opts: ["Make all my buttons red", "Ask: was red simply the only red thing on that page? Then test it myself", "Make it green"], ok: 1, why: "In that famous test, the page was green all over. The red one simply <b>stood out</b>." },
  { q: "What changes the mood the most?", opts: ["Only the hue", "How strong and how light the colors are", "The name of the color"], ok: 1, why: "Baby blue and navy are both blue." },
])}
${recap(["Colors carry <b>memories</b>, not magic.", "Strength and lightness set the mood, even more than the hue.", "It has to <b>fit the thing</b>."])}`,
  });

  UX.add({
    id: "culture", part: "color", level: 2, minutes: 6, short: "Around the world",
    title: "Other countries, other colors",
    tag: "White for weddings, or for funerals? Colors speak different languages.",
    html: () => `
${stage("culture", "A trip around the color globe")}
${eli5(`<p>In one country you nod for “yes”, in another for “no”. Neither is wrong! Colors are like that, too. <b>They mean what people around you have learned.</b></p>`, "🌍")}
<h3>One color, many stories</h3>
${table(["", "Here it's…", "…and there it's"], [
  ["🔴 Red", "danger, debt, stop (Europe, USA)", "luck, joy, weddings (China, India)"],
  ["⚪ White", "weddings, purity (Europe, USA)", "mourning (parts of East Asia, India)"],
  ["🟡 Yellow", "sunshine, or caution (many countries)", "royal (Thailand: the king's color; old China: the emperor's)"],
  ["🟢 Green", "nature, “OK” (many countries)", "holy, paradise (many Islamic countries), Ireland's color"],
  ["🟣 Purple", "kings, magic (Europe)", "mourning (parts of Brazil and Thailand)"],
  ["🟠 Orange", "fun, autumn (USA)", "holy (Hindu and Buddhist robes), national color (Netherlands)"],
])}
<p class="muted">These are tendencies, not laws. A Chinese developer still understands a red error message, and many brides in Beijing also wear white.</p>
<h3>Watch the stock market</h3>
<div class="grid g2">
  <div class="card center"><h4>New York, London</h4><svg viewBox="0 0 260 110" class="sketch"><path d="M16 94L60 70L96 80L140 46L184 54L240 16" fill="none" stroke="#12a05f" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/></svg><p><b style="color:var(--accent)">▲ up = green</b></p></div>
  <div class="card center"><h4>Shanghai, Tokyo, Seoul</h4><svg viewBox="0 0 260 110" class="sketch"><path d="M16 94L60 70L96 80L140 46L184 54L240 16" fill="none" stroke="#e0243a" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/></svg><p><b style="color:var(--accent)">▲ up = red</b></p></div>
</div>
<p>Same curve! So always add an <b>arrow or a plus sign</b>. Then everybody understands it, color-blind people as well.</p>
<h3>Even languages cut the rainbow differently</h3>
${sketch(720, 220, `
  ${[...Array(12)].map((_, i) => `<rect x="${30 + i * 55}" y="20" width="55" height="46" fill="${Hue.oklch(0.72 - i * 0.02, 0.15, 135 + i * 12)}"/>`).join("")}<rect class="ink" x="30" y="20" width="660" height="46" fill="none"/>
  <text x="30" y="98" class="small">English</text><path class="ink" d="M110 92H345M355 92H690"/><text x="228" y="118" text-anchor="middle">green</text><text x="522" y="118" text-anchor="middle">blue</text>
  <text x="30" y="158" class="small">Russian</text><path class="ink" d="M110 152H345M355 152H510M520 152H690"/><text x="228" y="178" text-anchor="middle">zelyony</text><text x="432" y="178" text-anchor="middle">goluboy</text><text x="604" y="178" text-anchor="middle">siniy</text>`, "In Russian, light blue and dark blue are two separate colors, like pink and red in English. Old Japanese had one word, <i>ao</i>, for blue and green. Japan's traffic lights are still called “blue”.")}
<h3>If your app travels</h3>
${dodont(["Ask people who live there", "Add words, icons or arrows to the color", "Check flags, holidays and parties: colors are often political", "Make the theme easy to swap"], ["“Red means X in China”: 1.4 billion people are not one person", "Rely on color alone", "Use national colors as decoration without thinking"])}
${quiz([
  { q: "Scoops opens in Tokyo. In the sales report, a red arrow points up. What does it say there?", opts: ["Bad news", "Probably good news: prices went up", "Nothing"], ok: 1, why: "Red = up there. The arrow saves you from any confusion." },
  { q: "What's the safest way to say “all good”?", opts: ["Green", "Green + ✔ + the word “Done”", "A smiley in blue"], ok: 1, why: "Three signals. At least one of them always gets through." },
])}
${recap(["Color meanings are <b>learned</b>, and differ from place to place.", "Never color alone. Add a word or a sign.", "Ask the people who live there."])}`,
  });

  UX.add({
    id: "palette", part: "color", level: 3, minutes: 9, short: "Build a palette",
    title: "Build a palette",
    tag: "From one favorite color to a full set: brand, grays, and signals, each in eleven steps.",
    html: () => `
${stage("palette", "Stairs of color")}
${eli5(`<p>You have one red crayon. But for a whole picture you need light red, dark red, gray for the mouse, and green for the grass. A palette is a <b>well-packed pencil case</b>: not too many, and the right ones.</p>`, "✏️")}
<h3>What belongs in the pencil case</h3>
${flow([{ e: "❤️", t: "Brand", s: "1 or 2 colors", c: "var(--n-pink)" }, { e: "🩶", t: "Neutrals", s: "the grays. You'll use them most!", c: "var(--n-purple)" }, { e: "🚦", t: "Signals", s: "success, warning, error, info", c: "var(--n-yellow)" }, { e: "✨", t: "Accent", s: "for special moments", c: "var(--n-blue)" }])}
<h3>From one color to eleven</h3>
${lab("ramp", "The palette machine", "Pick one color, get the whole staircase")}
<h3>What's each step for?</h3>
${(() => { const r = Hue.ramp("#d6336c"), S = Hue.STEPS; return `<div class="card">${[[0, "50", "page background with a hint of color"], [1, "100", "cards, hovered rows"], [2, "200", "borders, chips"], [4, "400", "icons, decoration"], [6, "600", "<b>buttons</b>, links: white text is readable on it"], [7, "700", "button when you hover"], [9, "900", "headings"], [10, "950", "text, night background"]].map(([i, n, d]) => `<div style="display:flex;align-items:center;gap:12px;margin-bottom:5px"><span style="width:104px;flex:none;height:40px;border-radius:10px;border:2px solid var(--ink);background:${r[i]};color:${Hue.ink(r[i])};display:grid;place-items:center;font:700 .9rem var(--f-code)">${S ? S[i] : n}</span><span>${d}</span></div>`).join("")}</div>`; })()}
<p>Nice rule of thumb: if two steps are <b>500 apart</b> (say 100 and 600), text on them is usually readable. But check! ({{ch:contrast}})</p>
<h3>How pros build the staircase</h3>
${UX.steps([["Pick the main color", "Put it where it belongs by its lightness. A yellow brand isn't a 600. It's a 300!"], ["Set the two ends", "Almost white (L 0.97) and almost black (L 0.2), both with a drop of the hue."], ["Fill in with even steps", "In OKLCH, so they <b>look</b> even. {{ch:oklch}}"], ["Bend it a little", "Strongest in the middle, calmer toward both ends. In dark tones, shift the hue slightly toward blue or red. It looks more alive."], ["Test it in a real screen", "Not as pretty stripes, but with text, buttons, errors."]])}
<h3>Signals: hands off!</h3>
${swatches([["#1f7a45", "success", "✔ Order has arrived"], ["#8a5a00", "warning", "⚠ Only 2 left"], ["#c8283a", "error", "✖ Card declined"], ["#1f5fbf", "info", "ℹ Closed on Monday"]])}
<p>These four have a fixed job. If your brand is red, the error needs to look <b>different</b> from it: another red, plus an icon, plus a word.</p>
${dodont(["Start with the grays", "Give colors a name by their job: <code>button-background</code>, not <code>pink-3</code>", "Write down which pairs are readable", "Better 3 colors with 11 steps than 33 colors"], ["Pick each shade by eye", "Use plain black with 50% opacity for everything", "20 almost identical blues. (Every old app has them!)"])}
${quiz([
  { q: "Your brand color is a bright yellow. White text on it?", opts: ["Yes, that's the brand", "No. Dark text on yellow, or a much darker step", "Yes, but bold"], ok: 1, why: "White on yellow has a contrast of about 1.3 : 1. Nobody can read that. Dark on yellow is fantastic." },
  { q: "Which part of the palette do you use most?", opts: ["The brand color", "The grays", "The accent"], ok: 1, why: "Text, lines, backgrounds, shadows. Dough before olives." },
])}
${recap(["Brand, <b>neutrals</b>, signals, accent. Each one a staircase.", "Build the steps in OKLCH, so they look even.", "Name colors after their <b>job</b>."])}`,
  });

  UX.add({
    id: "contrast", part: "color", level: 2, minutes: 9, short: "Contrast",
    title: "Can you read this?",
    tag: "Contrast: the most common mistake on the web, and the easiest one to fix.",
    html: () => `
${stage("contrast", "Cami plays hide-and-seek")}
${eli5(`<p>A polar bear in the snow is hard to find. A polar bear on a lawn? Easy! 🐻‍❄️ <b>Contrast</b> is how much lighter or darker something is than what's behind it. Text must never play hide-and-seek.</p>`, "🐻‍❄️")}
<h3>Where do you give up?</h3>
<div class="card" style="background:#fff;padding:18px">${[["#1d1830", "Very easy to read"], ["#595959", "Easy to read"], ["#767676", "Just about allowed"], ["#949494", "Only for large text"], ["#b8b8b8", "Not allowed, and common"], ["#dcdcdc", "Is anybody there?"]].map(([c, t]) => `<p style="color:${c};font-size:1.1rem;margin:0 0 8px;display:flex;justify-content:space-between;gap:10px"><span>${t}</span><code style="background:none;border:0;color:${c}">${Hue.contrast(c, "#ffffff").toFixed(1)}:1</code></p>`).join("")}</div>
<p style="margin-top:10px">A contrast of <b>1 : 1</b> means: invisible. <b>21 : 1</b> is black on white. More isn't possible.</p>
<h3>The magic numbers</h3>
<div class="kv"><div style="--c:var(--n-green)"><b>4.5 : 1</b><span>normal text</span></div><div style="--c:var(--n-blue)"><b>3 : 1</b><span>large text (24 px, or 18.7 px bold)</span></div><div style="--c:var(--n-yellow)"><b>3 : 1</b><span>icons, fields, the edge of a button</span></div><div style="--c:var(--n-pink)"><b>7 : 1</b><span>the gold medal (AAA)</span></div></div>
<p>They come from the <b>WCAG</b>, the worldwide rule book for accessible websites. Version 2.2 is also an ISO standard since 2025, and laws in many countries refer to the WCAG.</p>
${lab("contrast", "Contrast checker", "Pick two colors. Who passes, who fails?")}
<h3>The whole web is doing it wrong</h3>
${bars([{ label: "Text too pale", v: 83.9, text: "83.9%", c: "var(--n-red)" }, { label: "Picture without alt text", v: 53.1, text: "53.1%", c: "var(--n-orange)" }, { label: "Field without a label", v: 51, text: "51%", c: "var(--n-yellow)" }], "So many of the million most visited home pages have this problem (WebAIM Million, February 2026). Pale text has been number one for years.")}
<h3>Ella in the sun</h3>
${ba({ t: "Elegant, or just invisible?", bad: `<div class="u-h" style="color:#c9c9d4;font-weight:400">Cherry dream</div><p class="u-p" style="color:#cfcfda;font-size:.85rem">With real cherries from the garden</p><p class="u-p" style="color:#e0b8c8">3.50</p><span class="u-btn" style="--u-a:#ffd3e2;--u-on:#fff">Order</span>`, good: `<div class="u-h" style="color:#2a0f1c">Cherry dream</div><p class="u-p" style="color:#5f4150">With real cherries from the garden</p><p class="u-p" style="color:#2a0f1c"><b>3.50</b></p><span class="u-btn" style="--u-a:#c9185f;--u-on:#fff">Order</span>`, why: ["Sun, old screens, tired eyes: every one of them eats contrast", "From about 40, everybody's eyes need more and more of it", "It's still pink, and still pretty"] })}
<h3>How to fix it in five seconds</h3>
${flow([{ e: "🔍", t: "Measure", s: "with the lab above, or your browser", c: "var(--n-blue)" }, { e: "🌗", t: "Change only the lightness", s: "keep the hue", c: "var(--n-yellow)" }, { e: "📏", t: "Until it says 4.5", s: "", c: "var(--n-green)" }], "The hue may stay. Nobody will notice that it's a little darker, but everybody can read it.")}
<details class="fold"><summary><span>🧮</span><b>For experts: how is it calculated?</b></summary><div><p>First each color gets a <b>relative luminance</b> L from 0 to 1: 0.2126 × red + 0.7152 × green + 0.0722 × blue (in linear light). Green counts ten times as much as blue, because your eyes do the same. Then:</p><p class="formula">contrast = (L<sub>light</sub> + 0.05) / (L<sub>dark</sub> + 0.05)</p></div></details>
<details class="fold"><summary><span>🔭</span><b>For experts: what comes after WCAG 2?</b></summary><div><p>The formula has weak spots, especially with dark backgrounds. <b>WCAG 3</b> is being written, but it's still a working draft (last version: September 2026), and it hasn't yet been decided which formula it'll use. One idea is <b>APCA</b>, which also looks at the size and weight of the letters. You can see its value in the lab. Interesting for fine-tuning, but the law still goes by <b>4.5 : 1</b>.</p></div></details>
${dodont(["Check text, icons, borders and focus rings", "Check every state: hover, error, disabled, dark mode", "On photos: put a dark veil or a box behind the text"], ["Pale gray “because it looks elegant”", "Gray placeholder text as the only label", "Check just with your new, bright monitor in a dark room"])}
${quiz([
  { q: "Light gray text (#999) on white: 2.8 : 1. OK?", opts: ["Yes, for normal text", "Yes, if it's bold and huge", "No, for neither of them"], ok: 2, why: "Even large text needs 3 : 1. Make it #767676 or darker." },
  { q: "Red and green are totally different. Is red on green good contrast?", opts: ["Yes", "No: they can be equally light"], ok: 1, why: "Contrast is about <b>light and dark</b>, not about the hue. On top of that, many people can't tell the two apart: {{ch:color-blind}}." },
])}
${recap(["<b>4.5 : 1</b> for text, <b>3 : 1</b> for large text and icons.", "Change the lightness, keep the hue.", "Measure. Don't trust your eyes or your monitor."])}
${deeper([["WebAIM Million 2026", "https://webaim.org/projects/million/"], ["WCAG 2.2", "https://www.w3.org/TR/WCAG22/"]])}`,
  });
})();
