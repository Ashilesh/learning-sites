/* Part 3: Build the bones (2/2) */
(function () {
  const { stage, eli5, comic, flow, seq, sketch, flips, table, quiz, recap, lab, ba, phone, phones, swatches, steps, term, hunt, bars, dodont, deeper } = UX;

  UX.add({
    id: "layout", part: "bones", level: 2, minutes: 9, short: "Layout & space",
    title: "Space, the invisible hero",
    tag: "Grids, spacing, alignment and responsive layouts. The empty parts do half the work.",
    html: () => `
${stage("layout", "The magnetic grid")}
${eli5(`<p>Put 20 toys in a pile on the floor. Now put the same 20 toys on a shelf, in rows, with a little air in between. You have <b>exactly the same toys</b>. But now you can see them all. The air did that!</p>`, "🧸")}
${lab("spacing", "Play with the air", "The same card, only the spacing changes")}
<h3>One ruler for everything: the 8-point grid</h3>
<p>Don't measure by feel. Take steps of 8 (and 4 for tiny things), and everything looks like it belongs together.</p>
<div class="card" style="display:flex;align-items:flex-end;gap:14px;flex-wrap:wrap">${[4, 8, 16, 24, 32, 48, 64].map((n) => `<div style="text-align:center"><div style="width:${n}px;height:${n}px;background:var(--vivid);border:2px solid var(--ink);margin:0 auto 4px"></div><b>${n}</b></div>`).join("")}<span class="hand" style="flex:1;min-width:180px">Small gap = “we belong together”.<br>Big gap = “new topic”.</span></div>
<h3>Columns: the invisible lines</h3>
${sketch(740, 280, `
  ${[...Array(12)].map((_, i) => `<rect x="${20 + i * 59}" y="10" width="45" height="230" class="f-accent" opacity=".14"/>`).join("")}
  <rect class="ink f-pink" x="20" y="22" width="694" height="46" rx="6"/><text class="on-n" x="367" y="51" text-anchor="middle">header: 12 columns</text>
  <rect class="ink f-blue" x="20" y="82" width="458" height="146" rx="6"/><text class="on-n" x="249" y="161" text-anchor="middle">main part: 8 columns</text>
  <rect class="ink f-green" x="492" y="82" width="222" height="146" rx="6"/><text class="on-n" x="603" y="161" text-anchor="middle">side: 4 columns</text>
  <text x="367" y="266" text-anchor="middle" class="small">Why 12? You can split it into 2, 3, 4 and 6 equal parts.</text>`, "The columns are only a helping line for you. Nobody sees them, but everybody feels them.")}
<h3>One edge to rule them all</h3>
${ba({ t: "Line things up", app: "Scoops", bad: `<div class="u-h" style="text-align:center">Birthday cakes</div><div class="u-img" style="width:70%;margin-left:22px">🎂</div><p class="u-p" style="text-align:right">Cherry tower</p><p class="u-s" style="margin-left:38px">Feeds 12 penguins</p><p class="u-p" style="text-align:center"><b>24.00</b></p><span class="u-btn tiny" style="margin-left:60px;align-self:flex-start">Order</span>`, good: `<div class="u-h">Birthday cakes</div><div class="u-img">🎂</div><div><b>Cherry tower</b><div class="u-s">Feeds 12 penguins</div></div><b>24.00</b><span class="u-btn">Order</span>`, why: ["Everything starts at <b>one</b> edge", "The eye runs down one line instead of jumping around", "Name and description are close: they belong together"] })}
<h3>Where the eye goes</h3>
<div class="grid g2">
  <div class="card c-top"><h4>F: when there's text</h4><svg viewBox="0 0 300 180" class="sketch"><rect class="ink f-card" x="40" y="8" width="220" height="164" rx="8"/>${[26, 42, 58, 78, 94, 110, 126, 142].map((y, i) => `<path class="ink" opacity=".35" d="M56 ${y}h${i < 2 ? 186 : i < 5 ? 120 : 64}"/>`).join("")}<path d="M54 30h180M54 80h110M54 28v130" style="stroke:var(--accent);stroke-width:13;opacity:.5;fill:none;stroke-linecap:round"/></svg><p>People read the top, then less and less. So put the important words <b>first</b>.</p></div>
  <div class="card c-top"><h4>Z: when there's little on it</h4><svg viewBox="0 0 300 180" class="sketch"><rect class="ink f-card" x="40" y="8" width="220" height="164" rx="8"/><circle class="ink f-yellow" cx="66" cy="34" r="12"/><rect class="ink f-blue" x="206" y="24" width="40" height="18" rx="5"/><rect class="ink f-pink" x="192" y="134" width="54" height="24" rx="7"/><path d="M66 34H232L70 146H214" style="stroke:var(--accent);stroke-width:11;opacity:.5;fill:none;stroke-linecap:round;stroke-linejoin:round"/></svg><p>Logo, menu, across the picture, and at the end: <b>the button</b>.</p></div>
</div>
<h3>One design, every screen</h3>
<p><b>Responsive</b> means: the page is like water, it takes the shape of the glass.</p>
${sketch(740, 270, `
  <rect class="ink f-card" x="10" y="14" width="350" height="206" rx="10"/><rect class="f-pink ink" x="26" y="30" width="318" height="30"/><rect class="f-blue ink" x="26" y="72" width="98" height="132"/><rect class="f-blue ink" x="136" y="72" width="98" height="132"/><rect class="f-blue ink" x="246" y="72" width="98" height="132"/>
  <rect class="ink f-card" x="402" y="14" width="176" height="206" rx="10"/><rect class="f-pink ink" x="414" y="28" width="152" height="26"/><rect class="f-blue ink" x="414" y="64" width="71" height="66"/><rect class="f-blue ink" x="495" y="64" width="71" height="66"/><rect class="f-blue ink" x="414" y="140" width="71" height="66"/>
  <rect class="ink f-card" x="620" y="14" width="100" height="206" rx="12"/><rect class="f-pink ink" x="630" y="28" width="80" height="22"/><rect class="f-blue ink" x="630" y="58" width="80" height="46"/><rect class="f-blue ink" x="630" y="112" width="80" height="46"/><rect class="f-blue ink" x="630" y="166" width="80" height="46"/>
  <text x="185" y="250" text-anchor="middle">💻 three next to each other</text><text x="490" y="250" text-anchor="middle">📖 two</text><text x="670" y="250" text-anchor="middle">📱 one</text>`, "Start with the smallest screen (<b>mobile first</b>). It forces you to decide what's really important.")}
${dodont(["More space <b>around</b> a group than <b>inside</b> it", "Pick one ruler (8) and stick to it", "Line things up on as few edges as possible", "Keep lines of text short: about 45 to 75 letters"], ["Fill every empty spot", "Center long texts", "13 pixels here, 17 there", "Hide half of it on the phone"])}
${quiz([
  { q: "“There's so much free space here, can we put something there?”", opts: ["Yes, a banner!", "No: the space is what makes the rest readable", "Only something small"], ok: 1, why: "Space isn't left over. It's the frame around the picture." },
  { q: "A heading floats exactly halfway between two paragraphs. What's wrong?", opts: ["Nothing, it's nicely centered", "It must be closer to the text it belongs to", "It needs to be blue"], ok: 1, why: "Near = together. Lots of air above the heading, little below." },
])}
${recap(["Space groups things, and lets them breathe.", "One ruler, few edges.", "Start small, then grow."])}`,
  });

  UX.add({
    id: "gestalt", part: "bones", level: 2, minutes: 8, short: "Gestalt",
    title: "Your eye plays connect-the-dots",
    tag: "Gestalt laws: how the brain turns dots into groups, shapes and meaning.",
    html: () => `
${stage("gestalt", "Dots that find each other")}
${eli5(`<p>Look at the night sky. There's a big wagon up there! Really? No, it's only seven dots. <b>Your brain drew the lines.</b> It can't help it: it's looking for shapes all day long. Designers use that trick.</p>`, "✨")}
<h3>Seven laws in seven pictures</h3>
<div class="pics">
${[
    ["Proximity", "Close together = belongs together.", [...Array(12)].map((_, i) => `<circle cx="${30 + (i % 4) * 22 + (i % 4 > 1 ? 54 : 0)}" cy="${30 + Math.floor(i / 4) * 24}" r="8" class="f-accent"/>`).join("")],
    ["Similarity", "Looks the same = belongs together.", [...Array(15)].map((_, i) => i % 5 % 2 ? `<rect x="${24 + (i % 5) * 34}" y="${22 + Math.floor(i / 5) * 25}" width="16" height="16" fill="#ff8a1f"/>` : `<circle cx="${32 + (i % 5) * 34}" cy="${30 + Math.floor(i / 5) * 25}" r="8" class="f-accent"/>`).join("")],
    ["Closure", "You see a circle and a triangle that aren't there.", `<path d="M100 14a42 42 0 1 1-26 10" fill="none" class="s-accent" stroke-width="8" stroke-dasharray="26 13"/><path d="M100 34l22 38H78z" fill="none" stroke="#ff8a1f" stroke-width="6" stroke-dasharray="15 9"/>`],
    ["Continuity", "The eye follows a smooth line, even through a crossing.", `<path d="M18 88Q70 10 182 34" fill="none" class="s-accent" stroke-width="7" stroke-dasharray="1 14" stroke-linecap="round"/><path d="M18 24Q110 24 182 96" fill="none" stroke="#ff8a1f" stroke-width="7" stroke-dasharray="1 14" stroke-linecap="round"/>`],
    ["Common region", "Same box = same team. Stronger than distance!", `<rect x="16" y="22" width="80" height="66" rx="10" fill="none" class="ink"/><rect x="104" y="22" width="80" height="66" rx="10" fill="none" class="ink"/>${[34, 56, 80, 120, 144, 168].map((a) => `<circle cx="${a}" cy="55" r="9" class="f-accent"/>`).join("")}`],
    ["Figure and ground", "A vase? Or two faces? What's in front is your decision.", `<rect x="40" y="6" width="120" height="98" fill="#1d1830"/><path d="M64 6h72c-4 18-22 22-22 32 0 12 16 20 22 34 4 10 2 22 0 32H64c-2-10-4-22 0-32 6-14 22-22 22-34 0-10-18-14-22-32z" fill="#fff3d6"/>`],
    ["Common fate", "What moves together belongs together.", [...Array(12)].map((_, i) => `<circle cx="${30 + (i % 4) * 46}" cy="${26 + Math.floor(i / 4) * 28}" r="8" ${i % 3 === 0 ? 'fill="#ff8a1f"' : 'class="f-accent"'}>${i % 3 === 0 ? `<animateTransform attributeName="transform" type="translate" values="0 0;10 0;0 0" dur="1.6s" repeatCount="indefinite"/>` : ""}</circle>`).join("")],
  ].map(([n, d, s]) => `<div><div class="p"><svg viewBox="0 0 200 110" role="img" aria-label="${n}">${s}</svg></div><div class="b"><h4>${n}</h4>${d}</div></div>`).join("")}
</div>
${lab("gestalt", "Gestalt machine", "Move, color and frame the dots. How many groups do you see?")}
<h3>What it's good for</h3>
${ba({ t: "Who belongs to whom?", bad: `<div class="u-h">Contact</div><p class="u-p" style="margin:8px 0">Name</p><div class="u-in"></div><p class="u-p" style="margin:8px 0">Email</p><div class="u-in"></div><p class="u-p" style="margin:8px 0">Phone</p><div class="u-in"></div>`, good: `<div class="u-h">Contact</div><div><span class="u-lb">Name</span><div class="u-in"></div></div><div style="margin-top:10px"><span class="u-lb">Email</span><div class="u-in"></div></div><div style="margin-top:10px"><span class="u-lb">Phone</span><div class="u-in"></div></div>`, why: ["Label close to <b>its</b> field: proximity", "Before, “Email” could have belonged to either field", "Not one extra line or box was needed"] })}
<p>And did you know that <b>logos</b> live from this? The panda of the WWF has no outline on its back (closure). Between the E and the x of FedEx there's an arrow (figure and ground). Now you'll never be able to unsee it.</p>
${quiz([
  { q: "You want to group things. What do you try first?", opts: ["Draw a box around each group", "Change the distance", "Give every group a color"], ok: 1, why: "Space costs nothing and adds no clutter. Boxes and colors come later, if needed." },
  { q: "Blue, underlined text in the middle of a paragraph. Why do people think it's a link, even when it isn't?", opts: ["Similarity: it looks like all the other links", "Closure", "Common fate"], ok: 0, why: "What looks the same should do the same." },
])}
${recap(["The brain groups <b>automatically</b>, whether you want it or not.", "Distance first, then similarity, then boxes.", "If people see the wrong groups, the layout is lying."])}`,
  });

  UX.add({
    id: "hierarchy", part: "bones", level: 2, minutes: 8, short: "Visual hierarchy",
    title: "Look here first!",
    tag: "Visual hierarchy: size, weight, color, space and position decide what people see first, second and third.",
    html: () => `
${stage("hierarchy", "The winners' podium")}
${eli5(`<p>When everybody in class shouts at the same time, you understand <b>nothing</b>. When one person speaks loudly, one normally, and the rest whisper, you know exactly who to listen to. On a screen it's the same. <b>Who may be loud here?</b></p>`, "📣")}
<h3>In which order did you read this?</h3>
<div class="card center" style="padding:22px 14px"><p style="font-size:.9rem;margin:0 0 4px">You'll read this last.</p><p style="font:800 clamp(2.2rem,8vw,3.8rem)/1 var(--f-head);margin:0;color:var(--accent)">You read this first.</p><p style="font-size:1.5rem;font-weight:700;margin:8px 0">Then you read this.</p><p style="margin:0">And then this one, perhaps.</p></div>
<h3>Six volume knobs</h3>
<div class="pics">
  ${[["Size", "Big is loud.", `<rect x="22" y="22" width="70" height="66" rx="8" class="f-accent"/><rect x="112" y="56" width="30" height="32" rx="6" class="f-accent"/><rect x="156" y="70" width="16" height="18" rx="4" class="f-accent"/>`], ["Weight", "Bold is loud.", `<path d="M20 30h160" class="ink" stroke-width="16" style="stroke-width:16"/><path d="M20 60h160" class="ink" style="stroke-width:7"/><path d="M20 86h160" class="ink" style="stroke-width:2"/>`], ["Color", "The one vivid spot is loud.", [...Array(5)].map((_, i) => `<circle cx="${28 + i * 36}" cy="55" r="14" fill="${i === 3 ? "#e6002e" : "#aeabc0"}"/>`).join("")], ["Contrast", "Strong against its background is loud.", `<rect x="14" y="20" width="172" height="70" rx="10" fill="#1d1830"/><circle cx="50" cy="55" r="18" fill="#3a3456"/><circle cx="100" cy="55" r="18" fill="#6d678f"/><circle cx="150" cy="55" r="18" fill="#fff"/>`], ["Space", "Alone is loud.", `${[...Array(9)].map((_, i) => `<rect x="${14 + (i % 3) * 20}" y="${26 + Math.floor(i / 3) * 20}" width="15" height="15" rx="3" fill="#aeabc0"/>`).join("")}<rect x="146" y="46" width="15" height="15" rx="3" class="f-accent"/>`], ["Position", "Top left is loud (where reading starts).", `<rect x="50" y="8" width="100" height="94" rx="8" class="ink f-card"/><rect x="58" y="16" width="36" height="18" rx="4" class="f-accent"/><path d="M58 48h80M58 62h80M58 76h60" class="ink" opacity=".35"/>`]].map(([n, d, s]) => `<div><div class="p"><svg viewBox="0 0 200 110" role="img" aria-label="${n}">${s}</svg></div><div class="b"><h4>${n}</h4>${d}</div></div>`).join("")}
</div>
<p>Usually <b>two</b> knobs are enough. If you turn them all up, it isn't emphasized, it's screaming.</p>
<h3>The squint test</h3>
<p>Squint until everything's blurry. What can you still see? <b>That's</b> what people see first.</p>
${lab("squint", "The squint test", "Blur the design, and see what's left")}
${ba({ t: "Quiet down, please!", bad: `<div style="background:#ff3b3b;color:#fff;padding:7px;font-weight:800;text-align:center">SALE!!!</div><div style="background:#ffe600;color:#d40000;padding:7px;font-weight:800;text-align:center">NEW NEW NEW</div><span class="u-btn" style="--u-a:#0a5">ORDER NOW</span><span class="u-btn" style="--u-a:#06c">CALL US</span><span class="u-btn" style="--u-a:#a0c">NEWSLETTER</span><span class="u-btn" style="--u-a:#c50">FOLLOW US</span>`, good: `<div class="u-img" style="min-height:110px;font-size:3.6rem">🍒</div><div class="u-h" style="font-size:1.5rem">Cherry is back.</div><p class="u-p">Only this week, only at Pip's.</p><span class="u-btn">Order now</span><span class="u-btn ter">See all flavors</span>`, why: ["<b>One</b> thing is loud", "The second action is there, but quiet", "You can tell what to do in one second"] })}
<h3>Three levels are enough</h3>
${sketch(700, 220, `
  <rect class="ink f-yellow" x="260" y="30" width="180" height="170"/><rect class="ink f-blue" x="80" y="84" width="180" height="116"/><rect class="ink f-green" x="440" y="124" width="180" height="76"/>
  <text class="on-n big" x="350" y="70" text-anchor="middle">1</text><text class="on-n" x="350" y="116" text-anchor="middle">What is it?</text><text class="on-n small" x="350" y="144" text-anchor="middle">title, picture</text>
  <text class="on-n big" x="170" y="122" text-anchor="middle">2</text><text class="on-n" x="170" y="152" text-anchor="middle">What can I do?</text><text class="on-n small" x="170" y="178" text-anchor="middle">the one button</text>
  <text class="on-n big" x="530" y="156" text-anchor="middle">3</text><text class="on-n small" x="530" y="182" text-anchor="middle">all the rest</text>`, "Three voices: loud, normal, whisper. Everything on the page gets exactly one of them.")}
${dodont(["Decide what's number 1 <b>before</b> you design", "One main button per screen", "Make the unimportant quieter, instead of the important louder"], ["Everything bold", "Five colors that all shout", "The legal text bigger than the price"])}
${quiz([
  { q: "The button isn't being noticed. What do you try first?", opts: ["Make it blink", "Make the things around it quieter", "Add an arrow with “HERE!”"], ok: 1, why: "In a quiet room you don't need to shout." },
  { q: "Your boss wants five things to be “the most important”. What do you say?", opts: ["OK!", "“If everything's important, nothing is. Let's put them in order: 1 to 5.”"], ok: 1, why: "Ranking them is the actual design work. The rest is making boxes." },
])}
${recap(["Choose who gets to be <b>loud</b>. One thing.", "Size, weight, color, contrast, space, position: two of them will do.", "When in doubt: squint."])}`,
  });

  UX.add({
    id: "typography", part: "bones", level: 2, minutes: 10, short: "Typography",
    title: "Letters have voices",
    tag: "Fonts, sizes, line length and line height: about 90% of what's on a screen is text.",
    html: () => `
${stage("typography", "The letter gym")}
${eli5(`<p>Say “Come here” in a whisper. Now like a pirate. Now like a robot. <b>Same words, different voice!</b> A font is the voice of written words.</p>`, "🏴‍☠️")}
<h3>Same words, six voices</h3>
<div class="grid g3 voices">
  ${[["Georgia, 'Times New Roman', serif", "Serif", "has little feet. Serious, classic, like a book."], ["'Atkinson Hyperlegible Next', sans-serif", "Sans serif", "no feet. Clear, modern. Most apps."], ["'Fira Code', monospace", "Monospace", "every letter is equally wide. Code, numbers."], ["'Shantell Sans', cursive", "Display", "a big personality. Only for headings!"], ["'Patrick Hand', cursive", "Handwriting", "friendly, personal. A few words only."], ["Impact, 'Arial Narrow Bold', sans-serif", "Poster", "SHOUTS. Very, very sparingly."]].map(([f, n, d]) => `<div class="card"><p style="font-family:${f};font-size:1.7rem;line-height:1.15;margin:0 0 6px">Cherry ice cream</p><b>${n}</b>: ${d}</div>`).join("")}
</div>
<h3>What's what on a letter</h3>
${sketch(720, 250, `
  <path class="ink" stroke-dasharray="5 6" opacity=".5" d="M20 62H700M20 106H700M20 178H700M20 222H700"/>
  <text x="300" y="178" text-anchor="middle" style="font:700 152px Georgia,serif;fill:var(--accent)">Ripxd</text>
  <text x="700" y="56" text-anchor="end" class="small">ascender</text><text x="700" y="100" text-anchor="end" class="small">x-height</text><text x="700" y="172" text-anchor="end" class="small">baseline</text><text x="700" y="216" text-anchor="end" class="small">descender</text>
  <path class="ink s-red" marker-end="url(#arr)" d="M40 214Q60 200 108 184"/><text x="20" y="242" class="small">serif: the little foot</text>`, "The <b>x-height</b> is the height of the small letters. Big x-height = easy to read on a screen, even when it's small.")}
${lab("type", "The type gym", "Size, line height, line length: make it comfy")}
<h3>The numbers to remember</h3>
<div class="kv"><div style="--c:var(--n-yellow)"><b>16 px</b><span>body text, or more</span></div><div style="--c:var(--n-blue)"><b>1.5</b><span>line height for text</span></div><div style="--c:var(--n-pink)"><b>1.1–1.3</b><span>line height for headings</span></div><div style="--c:var(--n-green)"><b>45–75</b><span>letters per line</span></div><div style="--c:var(--n-orange)"><b>2</b><span>fonts are enough</span></div></div>
<h3>A staircase of sizes</h3>
<p>Don't pick sizes by feel. Multiply! Each step here is <b>1.25 times</b> the one before:</p>
<div class="card">${[[39, "Today's special"], [31, "Ice cream cakes"], [25, "Cherry tower"], [20, "Feeds 12 penguins"], [16, "Made by hand every morning, with real cherries."], [13, "Contains milk and nuts"]].map(([s, t]) => `<p style="font-size:${s}px;line-height:1.25;margin:0 0 6px;font-weight:${s > 18 ? 800 : 400}"><code style="font-size:13px;display:inline-block;width:44px;font-weight:400">${s}</code>${t}</p>`).join("")}</div>
<h3>Find a good partner</h3>
<div class="grid g3">
  <div class="card"><p style="font:800 1.6rem/1.1 'Shantell Sans',cursive;margin:0">Come on in!</p><p style="margin:6px 0 0">A wild heading and a calm text. That's this book.</p></div>
  <div class="card"><p style="font:700 1.6rem/1.1 Georgia,serif;margin:0">Come on in!</p><p style="margin:6px 0 0">With feet above, without feet below. Always works.</p></div>
  <div class="card"><p style="font:800 1.6rem/1.1 'Atkinson Hyperlegible Next',sans-serif;margin:0">Come on in!</p><p style="margin:6px 0 0">One font, two weights. The safest choice of all.</p></div>
</div>
${ba({ t: "Please read this", app: "About us", bad: `<p style="font-size:11px;line-height:1.1;text-align:center;font-style:italic;color:#777;margin:0">OUR ICE CREAM IS MADE BY HAND EVERY MORNING AT FIVE O'CLOCK, WHEN THE TOWN IS STILL ASLEEP. WE USE REAL CHERRIES FROM THE TREE BEHIND THE SHOP, MILK FROM HILDA THE COW, AND A SECRET THAT PIP'S GRANDMOTHER TOOK TO ANTARCTICA AND BACK. COME BY AND TRY A SPOON FOR FREE!</p>`, good: `<div class="u-h">Made at five in the morning</div><p class="u-p" style="font-size:16px;line-height:1.5">While the town's asleep, Pip is already stirring. With real cherries from the tree behind the shop.</p><p class="u-p" style="font-size:16px;line-height:1.5"><b>Come by and try a spoon for free.</b></p>`, why: ["Bigger letters, more air between the lines", "Left-aligned: the eye finds the next line", "No CAPITALS: they're harder to read in long texts", "Short paragraphs, and the main point in bold"] })}
${dodont(["Use real text, never text inside a picture", "Let people make it bigger (up to 200%, nothing may break)", "Use <b>bold</b> for one thing per paragraph", "Make “I, l, 1” and “O, 0” easy to tell apart"], ["Light gray, thin, tiny", "Long texts in CAPITALS or <i>italics</i>", "Center more than three lines", "Comic fonts on a gravestone"])}
${quiz([
  { q: "The lines on a big monitor run across the whole screen. What happens?", opts: ["People read faster", "The eye can't find the start of the next line", "Nothing"], ok: 1, why: "That's why newspapers have columns. Limit the width to about 65 letters." },
  { q: "How many fonts does a good app need?", opts: ["One or two", "Five", "A new one for every page"], ok: 0, why: "Two voices make a conversation. Seven make a train station." },
])}
${recap(["A font is a <b>voice</b>. Choose one that fits.", "16 px, line height 1.5, about 65 letters per line.", "Sizes climb a staircase, not a hill."])}`,
  });
})();
