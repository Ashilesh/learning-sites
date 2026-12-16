/* Part 1: Hello, design */
(function () {
  const { stage, eli5, comic, flow, seq, sketch, flips, table, quiz, recap, lab, ba, phone, phones, swatches, steps, term, hunt, bars, dodont, deeper } = UX;

  UX.add({
    id: "what-is-ux", part: "hello", level: 1, minutes: 8, short: "What is UX?",
    title: "What is UX?",
    tag: "User experience: how it feels to use something. A door, a ketchup bottle, an app.",
    html: () => `
${stage("what-is-ux", "Two shops, same ice cream")}
${eli5(`<p>You have two lunch boxes. One pops open with a little push. For the other one you need your teeth, your dad and a screwdriver. The sandwich inside is <b>the same</b>. But you'll always pick the first box. That feeling of “ahh, easy!” is <b>UX</b>.</p>`)}
<p class="big-q">UX = <b>U</b>ser e<b>X</b>perience = everything a person sees, does, thinks and feels while using a thing.</p>
${comic([
  { e: "🐧🍦", say: "I made an app!", t: "Pip sells the best ice cream in town, and has built an app in one night." },
  { e: "🐘📱", say: "Where do I tap?", t: "Ella opens it. 14 buttons, 9 colors, and a word she has never seen." },
  { e: "🌀😵", say: "Muddle was here!", t: "She has to think. And think. That's where <b>Muddle</b> moves in." },
  { e: "🐘🚶", say: "I'll go next door.", t: "She leaves. The ice cream was great. The <b>experience</b> wasn't." },
])}
<h3>You've known UX all your life</h3>
<div class="pics">
  <div><div class="p">🍅🧴</div><div class="b"><h4>Ketchup</h4>The glass bottle: shake, wait, <i>splat</i>. The upside-down squeezy one: done. Somebody <b>watched people eat</b>.</div></div>
  <div><div class="p">🚪🤕</div><div class="b"><h4>The door</h4>You pull. It says “push”. You feel silly, but it's the <b>door</b> that's silly.</div></div>
  <div><div class="p">🧳🛞</div><div class="b"><h4>The suitcase</h4>People walked on the Moon (1969) before suitcases got proper <b>wheels</b> (patented 1972).</div></div>
  <div><div class="p">🚿🥶</div><div class="b"><h4>Hotel shower</h4>Two knobs, no marks. One of them is <b>ice cold</b>. Good luck.</div></div>
</div>
<h3>See it with your own eyes</h3>
<p>Same ice cream, same price. Drag the slider.</p>
${ba({
  t: "Ordering one scoop",
  bad: `<div class="u-bar" style="--u-a:#7a4b00">MENU ▾ FILE ▾ HELP ▾</div><div class="u-s">Welcome to the Scoops Online Ordering Portal 1.0</div><div class="u-in ph0">Product number</div><div class="u-in ph0">Quantity (units)</div><div class="u-in ph0">Customer ID</div><div class="u-row"><span class="u-btn tiny off">RESET</span><span class="u-btn tiny off">VALIDATE</span><span class="u-btn tiny off">SUBMIT</span></div><div class="u-s">Please consult the manual (PDF, 48 pages).</div>`,
  good: `<div class="u-h">What would you like?</div><div class="u-row l"><span class="u-img sm">🍒</span><div><b>Cherry</b><div class="u-s">3.50</div></div></div><div class="u-row l"><span class="u-img sm" style="background:#ffe9bd">🥭</span><div><b>Mango</b><div class="u-s">3.80</div></div></div><div class="u-row l"><span class="u-img sm" style="background:#f7f6bd">🍋</span><div><b>Lemon</b><div class="u-s">3.20</div></div></div><span class="u-sp"></span><span class="u-btn" style="--u-a:#c9185f">Order</span>`,
  why: ["Pictures instead of product numbers", "One question instead of three forms", "One button instead of three", "No manual. If it needs a manual, it isn't finished."],
})}
<h3>The three questions behind every good thing</h3>
${flow([{ e: "🔨", t: "Does it work?", s: "useful", c: "var(--n-blue)" }, { e: "👌", t: "Is it easy?", s: "usable", c: "var(--n-green)" }, { e: "💛", t: "Is it nice?", s: "lovable", c: "var(--n-pink)" }], "In this order! A beautiful app that doesn't work is a painting.")}
<h3>What can you win with it?</h3>
<div class="grid g3">
  <div class="note"><h4>😊 For people</h4><p>Less time, fewer mistakes, less stress. Sometimes it's a matter of life and death: think of medical devices and cockpits.</p></div>
  <div class="note pink"><h4>💰 For the shop</h4><p>More orders, fewer phone calls, fewer returns, and people who come back.</p></div>
  <div class="note blue"><h4>🛠️ For the team</h4><p>A mistake costs minutes on paper, days in code, and weeks once everybody has it on their phone.</p></div>
</div>
${quiz([
  { q: "Ella can't find the order button. Whose fault is it?", opts: ["Ella's. She should look properly.", "The design's.", "The phone's."], ok: 1, why: "Golden rule number one: <b>the user is never stupid</b>. If many people stumble at the same spot, fix the spot." },
  { q: "Which of these has a user experience?", opts: ["Only apps and websites", "Only things with a screen", "Everything people use, even a spoon"], ok: 2, why: "Spoons, stairs, tax forms, parks, remote controls. All of them were designed by somebody." },
  { q: "What's the best sign of good UX?", opts: ["People say “wow, what a design!”", "People do what they came for, and hardly notice the design", "It has many features"], ok: 1, why: "Good design is like a good waiter: there when you need it, and never in the way." },
])}
${recap(["UX is how it <b>feels to use</b> something, from the first look to the last.", "Useful first, then easy, then lovely.", "When people stumble, change the <b>design</b>, not the people."])}`,
  });

  UX.add({
    id: "what-is-color", part: "hello", level: 1, minutes: 7, short: "What is color theory?",
    title: "What is color theory?",
    tag: "How colors are made, which ones get along, and what they do to your head.",
    html: () => `
${stage("what-is-color", "Cami tries on every color")}
${eli5(`<p>Cooking has rules: salt and caramel are friends, fish and chocolate are not. <b>Color theory is the cookbook for colors.</b> It tells you how to mix them, which ones taste good together, and which one makes everybody look.</p>`, "🦎")}
<h3>Color does four jobs, and you hardly notice</h3>
<div class="pics">
  <div><div class="p"><svg viewBox="0 0 200 110">${[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map((i) => `<circle cx="${25 + (i % 6) * 30}" cy="${35 + (i > 5 ? 42 : 0)}" r="12" fill="${i === 8 ? "#e6002e" : "#a9a6bb"}"/>`).join("")}</svg></div><div class="b"><h4>👀 It grabs</h4>Where did you look first? You had no choice.</div></div>
  <div><div class="p"><svg viewBox="0 0 200 110">${[..."101102201120"].map((c, i) => `<rect x="${14 + (i % 6) * 30}" y="${24 + (i > 5 ? 40 : 0)}" width="24" height="24" rx="5" fill="${["#2f5bea", "#ff8a1f", "#12a577"][+c]}"/>`).join("")}</svg></div><div class="b"><h4>🤝 It groups</h4>Same color, same team. No words needed.</div></div>
  <div><div class="p"><svg viewBox="0 0 200 110"><rect x="72" y="6" width="56" height="98" rx="14" fill="#2b2742"/><circle cx="100" cy="24" r="12" fill="#ff3b3b"/><circle cx="100" cy="55" r="12" fill="#5b5566"/><circle cx="100" cy="86" r="12" fill="#5b5566"/></svg></div><div class="b"><h4>💬 It tells</h4>Stop! Hot! Sold out! Learned once, known forever.</div></div>
  <div><div class="p"><svg viewBox="0 0 200 110"><rect width="100" height="110" fill="#12324f"/><rect x="100" width="100" height="110" fill="#ffb347"/><path d="M50 30l22 18v34H28V48z" fill="#2f5f86"/><path d="M150 30l22 18v34h-44V48z" fill="#fff0cf"/><rect x="42" y="58" width="16" height="24" fill="#0c2236"/><rect x="142" y="58" width="16" height="24" fill="#e8731c"/></svg></div><div class="b"><h4>💗 It feels</h4>Same house. Where would you rather have dinner?</div></div>
</div>
<h3>One picture, four moods</h3>
<p>We change <b>nothing</b> but the color:</p>
<div class="pics s">
${[["Morning", "#ffe9b8", "#ff9a5a", "#fff8ea", "#7a3d1c"], ["Night", "#141a3a", "#3d4f9c", "#ffe48a", "#080b1e"], ["Spooky", "#1d3325", "#7ccf3c", "#c53bd6", "#0a150d"], ["Candy", "#ffd3ea", "#ff6fb5", "#8be3ff", "#a22a6c"]].map(([n, a, b, c, d]) => `<div><div class="p" style="--pbg:${a};padding:0"><svg viewBox="0 0 200 120" preserveAspectRatio="xMidYMid slice"><rect width="200" height="120" fill="${a}"/><circle cx="150" cy="34" r="17" fill="${c}"/><path d="M0 92Q50 60 100 88T200 80V120H0z" fill="${b}"/><path d="M58 92V62L80 44l22 18v30z" fill="${d}"/><rect x="74" y="68" width="12" height="14" fill="${c}"/></svg></div><div class="b"><h4>${n}</h4></div></div>`).join("")}
</div>
<h3>What you'll learn about color here</h3>
${flow([{ e: "🌈", t: "Where it comes from", s: "light, eyes, mixing", c: "var(--n-red)" }, { e: "🎚️", t: "Its three knobs", s: "hue, saturation, lightness", c: "var(--n-orange)" }, { e: "🤝", t: "Who likes whom", s: "harmonies, 60-30-10", c: "var(--n-yellow)" }, { e: "👓", t: "Can everybody see it?", s: "contrast, color blindness", c: "var(--n-green)" }, { e: "🏗️", t: "Using it for real", s: "palettes, dark mode, charts", c: "var(--n-blue)" }])}
<h3>A little history, in colors</h3>
<div class="timeline">
  <div><b>Cave time</b><br>People paint bison with red earth and charcoal. Two colors, and we still look at them.</div>
  <div><b>1660s: Isaac Newton</b><br>Sends sunlight through a glass prism and finds a rainbow hiding in plain white light. Later he bends the rainbow into a <b>circle</b>: the first color wheel of its kind.</div>
  <div><b>1810: Goethe</b><br>The poet writes a thick book about how colors <b>feel</b>. The physics was shaky, but the questions were great.</div>
  <div><b>1839: Chevreul</b><br>A chemist at a tapestry workshop gets complaints: “This black looks dull!” The yarn is fine. It's the <b>neighbor color</b> that spoils it.</div>
  <div><b>1905: Munsell</b><br>An art teacher sorts colors by hue, value and chroma. We still use his three knobs.</div>
  <div><b>1919 to 1963: Bauhaus and after</b><br>Itten teaches color contrasts, and Albers shows that one color can look like two.</div>
  <div><b>2020: OKLCH</b><br>Björn Ottosson publishes a color space that fits what eyes see, and works well on screens. This book is painted with it.</div>
</div>
${quiz([
  { q: "What's color theory good for?", opts: ["Making everything as colorful as possible", "Choosing colors that work together, can be read and say the right thing", "Finding the one most beautiful color"], ok: 1, why: "There are no ugly colors. There are only colors in the wrong place, or in the wrong company." },
  { q: "You have one red dot among eleven gray ones. Why does everybody look at the red one?", opts: ["Red is the best color", "Because it's different from all the others", "Because it's bigger"], ok: 1, why: "It's the <b>contrast</b> that pulls your eyes. One gray dot among eleven red ones works just as well." },
])}
${recap(["Color <b>grabs, groups, tells and feels</b>.", "There are no bad colors, only bad company.", "It's a craft with rules. You can learn it, even if you “can't draw”."])}`,
  });

  UX.add({
    id: "ux-vs-ui", part: "hello", level: 1, minutes: 8, short: "UX, UI & friends",
    title: "UX, UI and their friends",
    tag: "The glasses and the recipe: who does what, and the five hidden layers under every screen.",
    html: () => `
${stage("ux-vs-ui", "The five-layer cake")}
${eli5(`<p>A restaurant. <b>UI</b> (user interface) is the plate, the menu, the colors on the wall: what you <b>see and touch</b>. <b>UX</b> is the whole evening: Was it easy to find? Was the waiter kind? Did the soup arrive hot? Will you come back?</p>`)}
<div class="vs">
  <div class="card c-top" style="border-top-color:var(--n-blue)"><span class="e">🧠</span><h4>UX design</h4><ul><li>Who is it for?</li><li>What do they need?</li><li>Which steps, in which order?</li><li>Does it work for real people?</li></ul></div>
  <div class="mid">+</div>
  <div class="card c-top" style="border-top-color:var(--n-pink)"><span class="e">🎨</span><h4>UI design</h4><ul><li>Buttons, colors, letters</li><li>Spacing and pictures</li><li>How does a tap look and feel?</li><li>Does it all match?</li></ul></div>
</div>
${phones([
  { h: `<div class="u-img" style="min-height:120px;background:linear-gradient(135deg,#ff6fb5,#8a5bff)">💎</div><div class="u-h">Pure. Frozen. Emotion.</div><span class="u-btn" style="background:linear-gradient(90deg,#b3126c,#6a35d8)">Discover</span><p class="u-s">(Where do I order? And what does it cost?)</p>`, t: "pretty", ok: false, cap: "Nice UI, bad UX: lovely, but useless." },
  { h: `<div style="font-family:monospace;font-size:14px">1) cherry 3.50<br>2) mango 3.80<br>3) lemon 3.20<br><br>type number + OK:<br><br>> _</div>`, t: "works", ok: false, cap: "Good UX idea, no UI: it works, but nobody likes it." },
  { h: `<div class="u-h">Good morning, Ella</div><div class="u-img" style="min-height:90px">🍒</div><div class="u-row"><b>Cherry dream</b><b>3.50</b></div><span class="u-sp"></span><span class="u-btn" style="--u-a:#c9185f">Order</span>`, t: "both", ok: true, cap: "Both together: easy <b>and</b> lovely." },
])}
<h3>The iceberg: five layers</h3>
<p>Jesse James Garrett drew this in 2000, and designers still use it. Each layer stands on the one below. You see only the top one.</p>
${lab("layers", "Build Scoops from the bottom up", "Slide from “why?” to the finished screen.")}
<h3>The whole family</h3>
${term([
  ["UX: user experience", "The whole feeling of using a product.", "var(--n-blue)"],
  ["UI: user interface", "The part you see and touch.", "var(--n-pink)"],
  ["IxD: interaction design", "What happens when you do something. The dance of tap and answer.", "var(--n-green)"],
  ["IA: information architecture", "Sorting things so that people can find them.", "var(--n-yellow)"],
  ["UX research", "Finding out what people need and where they stumble.", "var(--n-teal)"],
  ["UX writing", "The words on buttons, in errors and everywhere.", "var(--n-orange)"],
  ["CX: customer experience", "Everything with the brand: ads, shop, phone line, bill.", "var(--n-purple)"],
  ["Product design", "UX + UI + “is it good for the business, and can we build it?”", "var(--n-red)"],
  ["Usability", "Can people reach their goal, quickly and without pain? One part of UX.", "var(--n-blue)"],
  ["Accessibility (a11y)", "Can <b>everybody</b> use it, also without seeing, hearing or a mouse?", "var(--n-green)"],
])}
<h3>One idea, many jobs</h3>
${flow([{ e: "🔍", t: "Researcher", s: "“Ella can't read the menu”", c: "var(--n-teal)" }, { e: "🧭", t: "UX designer", s: "“pictures instead of a list”", c: "var(--n-blue)" }, { e: "🎨", t: "UI designer", s: "“big, berry pink, round”", c: "var(--n-pink)" }, { e: "✍️", t: "UX writer", s: "“Order for 3.50”", c: "var(--n-orange)" }, { e: "👩‍💻", t: "Developer", s: "makes it real", c: "var(--n-green)" }], "In a small team, one person wears all five hats. That's normal!")}
${quiz([
  { q: "“The button should be berry pink with round corners.” Is that UX or UI?", opts: ["UI", "UX"], ok: 0, row: true, why: "It's about how it looks: the top layer." },
  { q: "“Ella shouldn't need an account to buy one scoop.” UX or UI?", opts: ["UI", "UX"], ok: 1, row: true, why: "It's about the steps and the feeling. You can't see it in a picture." },
  { q: "Your strategy is wrong, but the screens are beautiful. What happens?", opts: ["Beauty wins", "People admire it and leave", "Nothing, the layers don't depend on each other"], ok: 1, why: "Each layer rests on the one below it. Nice paint doesn't hold up a house." },
])}
${recap(["<b>UI</b> is what you see. <b>UX</b> is the whole experience.", "Five layers: strategy, scope, structure, skeleton, surface.", "Work from the bottom up. Color comes last, but it's what people notice first."])}`,
  });

  UX.add({
    id: "good-bad", part: "hello", level: 1, minutes: 7, short: "Good & bad design",
    title: "Good design, bad design",
    tag: "Seven qualities of a great product, and a game: find everything that's wrong with Pip's first app.",
    html: () => `
${stage("good-bad", "Stove knobs: which one is it?")}
${eli5(`<p>Good design is like a good joke: if you have to explain it, it isn't that good.</p>`)}
<h3>The stove test</h3>
<p>Four plates, four knobs in a row. Which knob belongs to which plate? On most stoves you have to <b>read</b> or <b>try</b>. If the knobs stand like the plates do, your hand just knows.</p>
${sketch(720, 250, `
  <g transform="translate(40,30)"><rect class="ink f-paper" width="270" height="170" rx="14"/>${[[65, 48], [195, 48], [65, 122], [195, 122]].map(([x, y], i) => `<circle class="ink f-card" cx="${x}" cy="${y}" r="27"/><circle class="thin" cx="${x}" cy="${y}" r="14"/>`).join("")}${[60, 110, 160, 210].map((x) => `<circle class="ink f-red" cx="${x}" cy="190" r="12"/>`).join("")}<text x="135" y="-8" text-anchor="middle">🤔 in a row</text></g>
  <g transform="translate(410,30)"><rect class="ink f-paper" width="270" height="170" rx="14"/>${[[65, 48], [195, 48], [65, 122], [195, 122]].map(([x, y], i) => `<circle class="ink ${["f-yellow", "f-blue", "f-green", "f-pink"][i]}" cx="${x}" cy="${y}" r="27"/><circle class="thin" cx="${x}" cy="${y}" r="14"/>`).join("")}${[[118, 183], [150, 183], [118, 209], [150, 209]].map(([x, y], i) => `<circle class="ink ${["f-yellow", "f-blue", "f-green", "f-pink"][i]}" cx="${x}" cy="${y}" r="11"/>`).join("")}<text x="135" y="-8" text-anchor="middle">😌 like the plates</text></g>`, "Same stove, same knobs. The trick is called <b>mapping</b>: controls are laid out like the things they control.")}
<h3>Seven qualities (Peter Morville's honeycomb)</h3>
${flips([
  { e: "🔨", t: "Useful", c: "var(--n-yellow)", back: "<p>Does it solve a <b>real</b> problem?</p><p>😖 An app that tells you if your fridge is a fridge.</p>" },
  { e: "👌", t: "Usable", c: "var(--n-blue)", back: "<p>Can people do it without help?</p><p>😖 12 steps to change a password.</p>" },
  { e: "😍", t: "Desirable", c: "var(--n-pink)", back: "<p>Do people <b>like</b> it? Looks, sounds, words.</p><p>😃 The little confetti when your order is ready.</p>" },
  { e: "🔎", t: "Findable", c: "var(--n-green)", back: "<p>Can they find what they need?</p><p>😖 Opening hours hidden under “Corporate”.</p>" },
  { e: "♿", t: "Accessible", c: "var(--n-teal)", back: "<p>Does it work for people who can't see, hear, hold or read well?</p><p>😃 Captions, big buttons, good contrast.</p>" },
  { e: "🤝", t: "Credible", c: "var(--n-purple)", back: "<p>Do people <b>trust</b> it?</p><p>😖 Typos on the payment page.</p>" },
  { e: "💎", t: "Valuable", c: "var(--n-orange)", back: "<p>All of the above together: is it worth it, for the people <b>and</b> for the shop?</p>" },
])}
<h3>Your turn</h3>
${hunt({
  t: "Find 7 things that are wrong", app: "Scoops v1", html: `<div class="u-row"><span data-h="A hamburger menu with no label, tiny, in the corner that's hardest to reach.">☰</span><b data-h="">Scoops</b><span data-h="What is this icon? A star, a snowflake, a spider? Icons need words.">✳</span></div>
<div class="u-tip" style="background:#ffef3d;color:#fff;font-weight:700" data-h="White on yellow: the contrast is far too weak. Ella can't read it.">Welcome to our shop!</div>
<div class="u-img" data-h="">🍨</div>
<p style="font-size:10px;margin:0" data-h="The text is far too small. 16 pixels is a good size for reading.">Our ice cream is made every morning with fresh milk and real fruit.</p>
<div class="u-in ph0" data-h="“SKU?” is shop-keeper language. And there's no example.">Enter SKU</div>
<div class="u-row"><span class="u-btn tiny" data-h="The most important button is the smallest thing on the page.">ok</span><span class="u-btn tiny red" data-h="The delete button sits right next to the OK button. That will hurt.">delete all</span></div>
<b data-h="">Open today until 8 pm</b>`,
})}
<h3>Good design through other glasses</h3>
<p>Dieter Rams designed radios and shelves that still look fresh after 60 years. His idea in four words: <b>“Less, but better.”</b> A few of his principles, drawn for kids:</p>
<div class="pics s">
  <div><div class="p">📻</div><div class="b"><h4>Useful</h4>It has a job, and does it.</div></div>
  <div><div class="p">🤫</div><div class="b"><h4>Quiet</h4>It doesn't show off.</div></div>
  <div><div class="p">🤞</div><div class="b"><h4>Honest</h4>It promises only what it can do.</div></div>
  <div><div class="p">🕰️</div><div class="b"><h4>Long-lasting</h4>Not just this summer's fashion.</div></div>
  <div><div class="p">🌍</div><div class="b"><h4>Kind to the planet</h4>No waste. Not even of attention.</div></div>
  <div><div class="p">🔬</div><div class="b"><h4>Careful to the last detail</h4>Nothing is there by accident.</div></div>
</div>
${recap(["Good design <b>explains itself</b>.", "Check seven things: useful, usable, desirable, findable, accessible, credible, valuable.", "Once you start seeing bad doors and stoves, you can't stop. Sorry!"])}
${deeper([["The museum of good and bad design", "#/museum"]])}`,
  });

  UX.add({
    id: "process", part: "hello", level: 1, minutes: 8, short: "From idea to product",
    title: "How design happens",
    tag: "Not a flash of genius. A path with two big “open up” and two big “choose” moments.",
    html: () => `
${stage("process", "The double diamond")}
${eli5(`<p>You want to build the best tree house. First you ask: what do we <b>need</b> it for? Then you collect lots of crazy ideas. You pick one, build it from cardboard, and let your little brother climb in. It falls apart. Great! Cardboard is cheap. <b>Then</b> you get the wood.</p>`, "🌳")}
<h3>The two diamonds</h3>
${sketch(760, 250, `
  <path class="ink f-blue" d="M30 130L190 34L350 130L190 226z"/><path class="ink f-pink" d="M380 130L540 34L700 130L540 226z"/>
  <path class="dash" d="M190 34V226M540 34V226"/>
  <text x="112" y="126" text-anchor="middle" class="on-n">🔍</text><text x="112" y="150" text-anchor="middle" class="on-n">Discover</text><text x="262" y="126" text-anchor="middle" class="on-n">🎯</text><text x="262" y="150" text-anchor="middle" class="on-n">Define</text>
  <text x="462" y="126" text-anchor="middle" class="on-n">💡</text><text x="462" y="150" text-anchor="middle" class="on-n">Develop</text><text x="612" y="126" text-anchor="middle" class="on-n">🚀</text><text x="612" y="150" text-anchor="middle" class="on-n">Deliver</text>
  <text x="190" y="22" text-anchor="middle" class="small">the right problem</text><text x="540" y="22" text-anchor="middle" class="small">the right solution</text>`, "Open up, narrow down. Open up, narrow down. (Drawn by the British Design Council in 2004.)")}
<div class="grid g2">
  <div class="note blue"><h4>◀▶ Open up (diverge)</h4><p>Collect. Ask. Dream. <b>No “but” allowed!</b> Silly ideas are welcome, because they bring better ones along.</p></div>
  <div class="note pink"><h4>▶◀ Narrow down (converge)</h4><p>Sort. Vote. Cross out. <b>Now</b> you may say “but”. At the end, one thing is left.</p></div>
</div>
<h3>Five steps you can use tomorrow</h3>
${UX.stepper({ title: "Design thinking, with Pip", steps: [
  { note: "<b>1. Empathize: walk in their shoes.</b> Pip sits next to Ella for an hour and keeps quiet.", html: `<div class="center big-emoji">🐧👀🐘📱</div><p class="center hand">“Oh! She holds the phone this far away?”</p>` },
  { note: "<b>2. Define: say the problem in one sentence.</b> Not “we need a new app”. That's already a solution!", html: `<div class="note"><h4>Ella needs to order with one hand,</h4><p>because the other one is holding her shopping bags.</p></div>` },
  { note: "<b>3. Ideate: how might we…?</b> Pip fills a page with 8 little drawings in 8 minutes (that's a real game, called <i>Crazy Eights</i>).", html: `<div class="center big-emoji">🗣️ 📞 🔔 🧊 🚲 🤖 🎈 🍦</div>` },
  { note: "<b>4. Prototype: make it, quick and dirty.</b> Paper, tape, pen. 20 minutes.", html: `<div class="center big-emoji">✂️📄✏️</div><p class="center hand">If you aren't a little embarrassed by it, you waited too long.</p>` },
  { note: "<b>5. Test: give it to Ella.</b> She taps on the paper, and gets lost. Hurray! We found out today, and not in three months.", html: `<div class="center big-emoji">🐘👉📄😕</div>` },
  { note: "<b>And back again.</b> These steps aren't a staircase. You hop back and forth, and each lap makes it better.", html: `<div class="center big-emoji">🔁</div>` },
] })}
<h3>What a mistake costs</h3>
${bars([{ label: "On paper", v: 5, text: "", c: "var(--n-green)" }, { label: "In a mock-up", v: 18, text: "", c: "var(--n-yellow)" }, { label: "In code", v: 45, text: "", c: "var(--n-orange)" }, { label: "Everybody has it", v: 100, text: "ouch", c: "var(--n-red)" }], "Not measured, just drawn: the later you notice, the more it costs. That's the whole reason for sketches and tests.")}
<h3>A week instead of months: the design sprint</h3>
${flow([{ e: "🗺️", t: "Mon", s: "understand, draw a map", c: "var(--n-blue)" }, { e: "✏️", t: "Tue", s: "everybody sketches alone", c: "var(--n-yellow)" }, { e: "🗳️", t: "Wed", s: "decide", c: "var(--n-pink)" }, { e: "🎭", t: "Thu", s: "build a façade", c: "var(--n-orange)" }, { e: "👥", t: "Fri", s: "test with five people", c: "var(--n-green)" }], "Invented at Google Ventures. On Friday you know more than others do after half a year.")}
${dodont(["Start with the <b>problem</b>", "Make many cheap attempts", "Show unfinished work early", "Throw things away cheerfully"], ["Fall in love with the first idea", "Start with the colors", "Work for months in secret", "Ask your boss instead of the users"])}
${quiz([
  { q: "Pip says: “We need a chatbot!” What's missing?", opts: ["The budget", "The problem. A chatbot is a solution.", "The color"], ok: 1, why: "Ask: “What for?” Keep asking until you hear about a person with a problem." },
  { q: "When do you criticize ideas?", opts: ["At once, to save time", "After collecting, when narrowing down", "Never"], ok: 1, why: "Gas and brake at the same time only wears out the car. First one, then the other." },
])}
${recap(["First find the <b>right problem</b>, then the right solution.", "Open up, then narrow down. Twice.", "Build it cheap, test it early, do it again."])}`,
  });
})();
