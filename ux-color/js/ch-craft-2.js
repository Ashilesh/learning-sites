/* Part 6: Details people feel (2/2) */
(function () {
  const { stage, eli5, comic, flow, seq, sketch, flips, table, quiz, recap, lab, ba, phone, phones, swatches, steps, term, hunt, bars, dodont, deeper } = UX;

  UX.add({
    id: "icons", part: "craft", level: 2, minutes: 6, short: "Icons & pictures",
    title: "Tiny pictures, big meaning",
    tag: "Icons, illustrations and photos: when a picture says more, and when it only puzzles.",
    html: () => `
${stage("icons", "The icon carousel")}
${eli5(`<p>On the toilet door there's a picture, not an essay. Everybody in the world gets it. But what does a <b>hexagon with a dot</b> mean? Exactly. Nobody knows. A picture only helps if people <b>already know it</b>.</p>`, "🚻")}
<h3>Do you know these?</h3>
${flips([
  { e: "🔍", t: "Everybody", s: "what is it?", c: "var(--n-green)", back: "<b>Search.</b> (Or zoom, in a map.) One of the few icons that work without a word." },
  { e: "🏠", t: "Everybody", s: "what is it?", c: "var(--n-green)", back: "<b>Home.</b> Also very safe." },
  { e: "🛒", t: "Almost everybody", s: "what is it?", c: "var(--n-green)", back: "<b>Shopping cart.</b>" },
  { e: "♡", t: "Hmm", s: "what is it?", c: "var(--n-yellow)", back: "Like? Save? Favorite? Wish list? <b>Different in each app.</b> Add a word." },
  { e: "💾", t: "Grown-ups", s: "what is it?", c: "var(--n-yellow)", back: "<b>Save.</b> Kids ask: “Why a vending machine?” It's a floppy disk, a thing from the 1980s." },
  { e: "⧉", t: "Nobody", s: "what is it?", c: "var(--n-red)", back: "Copy? Window? Layers? <b>Please write it next to it.</b>" },
])}
<h3>Icon + word beats icon</h3>
${ba({ t: "Guessing game, or menu?", bad: `<div class="u-h">Today</div><div class="u-img">🍒</div><div class="u-nav"><span style="font-size:1.4rem">◈</span><span style="font-size:1.4rem">♡</span><span style="font-size:1.4rem">⧉</span><span style="font-size:1.4rem">☰</span></div>`, good: `<div class="u-h">Today</div><div class="u-img">🍒</div><div class="u-nav"><span class="on">🍨<br>Flavors</span><span>♡<br>Favorites</span><span>🧾<br>Orders</span><span>👤<br>Me</span></div>`, why: ["You don't have to learn anything", "Bigger to tap", "Also works for people who are new, tired or in a hurry"] })}
<h3>One family, please</h3>
${sketch(720, 250, `
  <text x="180" y="26" text-anchor="middle" style="font-weight:700">🚫 thrown together</text><text x="540" y="26" text-anchor="middle" style="font-weight:700">✅ one family</text>
  <path d="M60 110V84L90 58l30 26v26z" fill="#e0243a"/><path class="ink" style="stroke-width:1.2" d="M164 108q-30-26-16-42 10-10 20 4 10-14 20-4 14 16-24 42z"/><circle cx="260" cy="76" r="16" fill="none" stroke="#2f5bea" stroke-width="11"/><path d="M272 90l18 20" stroke="#2f5bea" stroke-width="11"/><rect x="70" y="150" width="56" height="44" fill="#12a577" transform="rotate(9 98 172)"/><path class="ink" style="stroke-width:5" d="M160 150h36v44h-36z"/><path d="M240 196q0-32 26-32t26 32z" fill="url(#ic-g)"/><circle cx="266" cy="150" r="13" fill="url(#ic-g)"/><defs><linearGradient id="ic-g"><stop stop-color="#ff9d2e"/><stop offset="1" stop-color="#d63fb0"/></linearGradient></defs>
  <g class="ink" fill="none" stroke-linecap="round" stroke-linejoin="round" style="stroke-width:4.5"><path d="M418 110V84l27-24 27 24v26z"/><path d="M540 110q-34-26-20-44 11-11 20 4 9-15 20-4 14 18-20 44z"/><circle cx="626" cy="78" r="18"/><path d="M640 92l16 16"/><path d="M418 158h54v38h-54zM418 170h54"/><path d="M522 150h36v46h-36zM532 164h16M532 178h16"/><circle cx="636" cy="160" r="12"/><path d="M612 198q0-20 24-20t24 20"/></g>
  <text x="360" y="236" text-anchor="middle" class="small">same line width, same corners, same size, same amount of detail</text>`)}
<h3>Pictures with a job</h3>
<div class="grid g3">
  <div class="note"><h4>📷 Photos</h4><p>Make you want it, and prove it's real. Show <b>your</b> ice cream, not the smiling headset lady from the catalog.</p></div>
  <div class="note blue"><h4>🖌️ Illustrations</h4><p>Explain what can't be photographed, and give character. This book lives from them.</p></div>
  <div class="note pink"><h4>😀 Emojis</h4><p>Quick and friendly. But they look different on each phone, and screen readers read out every one: “party popper, party popper, party popper”.</p></div>
</div>
<h3>Alt text: pictures for people who can't see them</h3>
${table(["Picture", "🚫", "✅"], [["Photo of a product", "“IMG_4711.jpg”", "“Cup with two scoops of cherry ice cream”"], ["Icon button 🔍", "nothing", "“Search”"], ["Chart", "“chart”", "“Lemon sells best in June: 91 scoops a day”"], ["Decorative swirl", "“beautiful pink swirl”", "empty: <code>alt=\"\"</code>, so it's skipped"]])}
<p>Say what matters <b>here</b>. You're on the phone with a friend, and describe the page to them: what do you mention?</p>
${dodont(["Word next to the icon, whenever there's room", "Draw all icons on the same grid (such as 24 × 24)", "Vector files (SVG): sharp at any size"], ["Invent new icons for things that already have one", "Text inside pictures", "20 icons decorating a list, and none of them says anything", "Photos that take 10 seconds to load"])}
${quiz([
  { q: "Your app has a new “Share scoop” feature, with its own new icon. What's needed?", opts: ["A tutorial", "A word next to it", "An animation"], ok: 1, why: "Nobody has learned your icon yet." },
  { q: "A purely decorative squiggle. Alt text?", opts: ["“Squiggle”", "Empty (<code>alt=\"\"</code>)", "Leave out the attribute"], ok: 1, why: "Empty means “skip it”. If the attribute is missing, some screen readers read out the file name." },
])}
${recap(["Icons only work when people <b>know</b> them. So add a word.", "One family: the same line, the same corners.", "Alt text tells what matters."])}`,
  });

  UX.add({
    id: "mobile", part: "craft", level: 2, minutes: 8, short: "Phones & thumbs",
    title: "Life in the thumb zone",
    tag: "Designing for a small screen, one hand, bright sun, and a bus that's just coming.",
    html: () => `
${stage("mobile", "The giant thumb")}
${eli5(`<p>Hold a phone in one hand. Now touch the top corner with your thumb, without letting go. <b>Oops, nearly dropped it!</b> The important buttons belong where your thumb lives anyway: at the bottom.</p>`, "👍")}
${lab("thumb", "The thumb map", "Put the buttons where Ella can reach them")}
<h3>On a phone, everything's different</h3>
<div class="pics">
  <div><div class="p">☀️📱</div><div class="b"><h4>Light</h4>Bright sun: strong contrast needed.</div></div>
  <div><div class="p">🛍️👍</div><div class="b"><h4>One hand</h4>The other one's carrying bags, a baby or an ice cream.</div></div>
  <div><div class="p">🚇📶</div><div class="b"><h4>Bad signal</h4>In the subway, in the elevator, in the country.</div></div>
  <div><div class="p">🔔🐕</div><div class="b"><h4>Distraction</h4>She'll be interrupted. Save everything right away!</div></div>
</div>
<h3>Gestures: secret knocks</h3>
${table(["Gesture", "Everybody knows it?", "Good for"], [["👆 Tap", "✅ yes", "everything"], ["👆↕️ Scroll", "✅ yes", "lists"], ["🤏 Pinch", "✅ mostly", "maps, photos"], ["👉 Swipe sideways", "🟡 half of them", "delete, archive. Plus a visible button!"], ["✋ Hold down", "🟠 few", "extras for pros"], ["🤟 Three fingers, twist", "🔴 nobody", "impressing colleagues"]])}
<p><b>You can't see a gesture.</b> So each one needs a visible twin: whoever can't swipe (or doesn't know about it) must still be able to delete.</p>
<h3>Fixed at the bottom, scrolls at the top</h3>
${ba({ t: "Where does the button go?", app: "Cherry dream", bad: `<div class="u-row"><span class="u-btn tiny">Order</span><span class="u-btn tiny sec">✕</span></div><div class="u-img" style="min-height:120px;font-size:3.6rem">🍒</div><div class="u-h">Cherry dream</div><p class="u-p">With real cherries from the garden.</p><p class="u-s">Contains milk.</p><span class="u-sp"></span>`, good: `<div class="u-img" style="min-height:120px;font-size:3.6rem">🍒</div><div class="u-h">Cherry dream</div><p class="u-p">With real cherries from the garden.</p><p class="u-s">Contains milk.</p><span class="u-sp"></span><div class="u-row"><span><b>3.50</b></span><span class="u-btn" style="flex:1">Order</span></div>`, why: ["The thumb is already there", "Price and button side by side: no surprise", "The button stays put while the rest scrolls"] })}
<h3>The notch, the bar, and the keyboard</h3>
${sketch(720, 300, `
  ${[0, 1, 2].map((i) => `<g transform="translate(${70 + i * 220} 12)"><rect class="ink f-card" width="140" height="270" rx="22"/>${i === 0 ? `<rect x="46" y="8" width="48" height="13" rx="7" fill="#1d1830"/><rect x="4" y="4" width="132" height="32" rx="18" class="f-red" opacity=".55"/><rect x="4" y="240" width="132" height="26" rx="14" class="f-red" opacity=".55"/><rect x="50" y="256" width="40" height="5" rx="3" fill="#1d1830"/>` : i === 1 ? `<rect x="6" y="142" width="128" height="122" rx="10" class="f-purple"/>${[0, 1, 2, 3].map((r) => [...Array(6)].map((_, c) => `<rect x="${13 + c * 20}" y="${152 + r * 27}" width="15" height="20" rx="3" fill="#fff" stroke="#1d1830"/>`).join("")).join("")}<rect class="ink f-green" x="16" y="104" width="108" height="30" rx="8"/><text class="on-n small" x="70" y="124" text-anchor="middle">Next</text>` : `<rect class="ink f-blue" x="12" y="20" width="116" height="60" rx="8"/><rect class="ink f-blue" x="12" y="90" width="116" height="60" rx="8"/><rect class="ink f-blue" x="12" y="160" width="116" height="60" rx="8"/><path class="ink" d="M12 246h116" stroke-dasharray="4 6"/>`}</g>`).join("")}
  <text x="218" y="60" class="small">keep clear:</text><text x="218" y="80" class="small">notch + bar</text><text x="438" y="60" class="small">the keyboard</text><text x="438" y="80" class="small">eats half</text><text x="438" y="100" class="small">the screen</text>`, "Look at your design with the keyboard <b>open</b>. Is the button still visible?")}
<h3>iPhone or Android?</h3>
<p>Both have their own habits: where “back” is, what a switch looks like, how a window slides in. Apple's are in the <b>Human Interface Guidelines</b>, Google's in <b>Material Design</b>. Follow the habits of the house, then people feel at home.</p>
${dodont(["Start with the small screen", "Text at least 16 px (or the iPhone zooms in on the field)", "Save what people typed, always", "Try it on a real phone, outdoors, with one hand"], ["Hover as the only way to see something: thumbs can't hover", "Pop-ups that cover the whole screen", "A website that begs you to install the app", "Forbid zooming"])}
${quiz([
  { q: "Deleting an order works by swiping left. What's missing?", opts: ["A sound", "A visible way as well, such as a menu or a trash can", "A two-finger version"], ok: 1, why: "Gestures are shortcuts, never the only way." },
  { q: "Where does the main button go on a phone?", opts: ["Top right", "At the bottom, within reach of the thumb", "In the menu"], ok: 1, why: "The thumb lives at the bottom." },
])}
${recap(["The <b>thumb</b> decides: important things at the bottom.", "Every gesture needs a visible twin.", "Test outdoors, with one hand."])}`,
  });

  UX.add({
    id: "patterns", part: "craft", level: 3, minutes: 9, short: "UI patterns",
    title: "The pattern cookbook",
    tag: "Cards, tabs, pop-ups, toasts, filters: proven solutions for everyday problems.",
    html: () => `
${stage("patterns", "The pattern kitchen")}
${eli5(`<p>You don't have to invent the wheel again. When you want to bake a cake, you take a <b>recipe</b> a million people have baked before. Design patterns are recipes: <b>“If you've got this problem, take that.”</b></p>`, "📖")}
${lab("pattern", "Which pattern fits?", "A situation, four recipes. What would you take?")}
<h3>Showing a lot of things</h3>
${phones([
  { t: "List", h: `${[["🍒", "Cherry", "3.50"], ["🥭", "Mango", "3.80"], ["🍋", "Lemon", "3.20"], ["🍫", "Chocolate", "3.50"]].map(([e, n, p]) => `<div class="u-row"><span class="u-row l"><span class="u-img sm">${e}</span><b>${n}</b></span><span>${p}</span></div>`).join('<div class="u-hr"></div>')}`, cap: "<b>List:</b> compare quickly, read names." },
  { t: "Cards", h: `<div class="u-grid">${["🍒", "🥭", "🍋", "🍫"].map((e, i) => `<div class="u-card ln"><div class="u-img">${e}</div><b>${["Cherry", "Mango", "Lemon", "Choc"][i]}</b></div>`).join("")}</div>`, cap: "<b>Cards:</b> when pictures decide." },
  { t: "Table", h: `<div style="display:grid;grid-template-columns:1.4fr 1fr 1fr;gap:9px 6px;font-size:.9rem"><b>Flavor ↓</b><b>Sold</b><b>Left</b>${[["Cherry", 62, 8], ["Mango", 48, 21], ["Lemon", 91, 2], ["Mint", 39, 30]].map((r) => r.map((c, i) => `<span${i ? ' style="text-align:right;padding-right:12px"' : ""}>${c}</span>`).join("")).join("")}</div>`, cap: "<b>Table:</b> numbers, sorting, work." },
])}
<h3>Showing something on top</h3>
<div class="pics">
${[
    ["Toast", "“Saved ✔”. Comes by itself, goes by itself. Only for unimportant things. And give people time to read it!", `<rect x="50" y="6" width="100" height="98" rx="10" class="ink f-card"/><rect x="58" y="78" width="84" height="18" rx="9" fill="#1d1830"/><text x="100" y="91" text-anchor="middle" style="fill:#fff;font-size:11px">Saved ✔</text>`],
    ["Dialog (modal)", "Everything stops until you answer. Use it rarely: for questions that really matter.", `<rect x="50" y="6" width="100" height="98" rx="10" class="ink f-card"/><rect x="51" y="7" width="98" height="96" rx="9" fill="#1d1830" opacity=".5"/><rect x="62" y="32" width="76" height="46" rx="7" class="ink f-yellow"/><rect x="68" y="60" width="30" height="12" rx="4" fill="#fff" stroke="#1d1830"/><rect x="102" y="60" width="30" height="12" rx="4" fill="#1d1830"/>`],
    ["Bottom sheet", "Slides up from below on phones. The thumb says thanks.", `<rect x="50" y="6" width="100" height="98" rx="10" class="ink f-card"/><path d="M52 58q0-8 8-8h80q8 0 8 8v36q0 8-8 8H60q-8 0-8-8z" class="ink f-blue"/><path d="M88 58h24" class="ink"/><path d="M62 72h76M62 86h50" class="ink" opacity=".5"/>`],
    ["Tooltip", "A little hint when you point at something. Never for important things: on a phone there's no pointing.", `<rect x="40" y="16" width="120" height="30" rx="8" fill="#1d1830"/><path d="M92 46h16l-8 10z" fill="#1d1830"/><text x="100" y="36" text-anchor="middle" style="fill:#fff;font-size:12px">per 100 grams</text><circle cx="100" cy="80" r="15" class="ink f-yellow"/><text class="on-n" x="100" y="87" text-anchor="middle">?</text>`],
    ["Accordion", "Closed drawers. Good for questions and answers, bad for things everybody needs.", `${[0, 1, 2].map((i) => `<rect x="36" y="${8 + (i > 1 ? 66 : i * 22)}" width="128" height="18" rx="5" class="ink ${i === 1 ? "f-green" : "f-card"}"/>`).join("")}<path d="M44 56h110M44 66h80" class="ink" opacity=".5"/>`],
    ["Tabs", "Folders side by side: 2 to 5, with short names. Not for things you want to compare.", `<path d="M30 34h44V16q0-4-4-4H34q-4 0-4 4z" class="ink f-pink"/><path d="M78 34h44V16q0-4-4-4H82q-4 0-4 4zM126 34h44V16q0-4-4-4h-36q-4 0-4 4z" class="ink f-card"/><rect x="30" y="34" width="140" height="66" class="ink f-pink"/>`],
  ].map(([n, d, s]) => `<div><div class="p"><svg viewBox="0 0 200 110" role="img" aria-label="${n}">${s}</svg></div><div class="b"><h4>${n}</h4>${d}</div></div>`).join("")}
</div>
<h3>Finding things in a big pile</h3>
${table(["Pattern", "Good when", "Watch out"], [["🔎 <b>Search</b>", "people know what they want", "forgive typos, show something for zero results"], ["🧪 <b>Filter</b>", "“vegan, without nuts, under 4”", "show what's on, and how many are left"], ["📄 <b>Pages 1 2 3</b>", "people want to find something again", "the buttons need to be big enough"], ["♾️ <b>Endless scrolling</b>", "browsing for fun", "you never get to the bottom, and can't find your way back"], ["⬇️ <b>“Show more”</b>", "a good compromise", "say how many are still to come"]])}
<h3>First time here: onboarding</h3>
${comic([
  { e: "📖📖📖😴", say: "Slide 1 of 7…", t: "Seven slides before you've even seen a thing. Everybody presses “Skip”." },
  { e: "🍨👆", say: "Tap a flavor!", t: "Better: let them <b>do</b> something straight away." },
  { e: "💡", say: "Psst: double scoop?", t: "Give the tip at the moment when it's useful." },
  { e: "👤", say: "Want to save it?", t: "Ask for the sign-up last, when there's something to lose." },
])}
${dodont(["Take the well-known pattern first", "Use the same one for the same thing everywhere", "Close with ✕, with Esc, and by tapping outside"], ["Pop-up on a pop-up", "“Subscribe!” after two seconds", "A carousel for important things: hardly anyone sees slide 2", "Invent new patterns because it's more fun"])}
${quiz([
  { q: "The cherry ice cream was added to the cart. How do you say it?", opts: ["A dialog with “OK”", "A short toast, and the number on the cart jumps to 1", "A new page"], ok: 1, why: "Don't interrupt anyone for good news." },
  { q: "There are 300 flavors. What do you offer first?", opts: ["Endless scrolling", "Search and filters", "Tabs: one per flavor"], ok: 1, why: "Whoever is looking for something wants to <b>narrow it down</b>." },
])}
${recap(["Patterns are <b>recipes</b>: take what's proven.", "The more it interrupts, the more important it has to be.", "Let people do something, instead of explaining."])}`,
  });

  UX.add({
    id: "accessibility", part: "craft", level: 2, minutes: 10, short: "Accessibility",
    title: "Open the door for everyone",
    tag: "Accessibility: keyboard, screen readers, big text. About 1 in 6 people live with a disability.",
    html: () => `
${stage("accessibility", "The ramp next to the stairs")}
${eli5(`<p>If there are only stairs in front of the shop, a person in a wheelchair has to stay outside. And the dad with the stroller, too. And the kid with a broken leg. If you build a <b>ramp</b>, everybody can get in. <b>Even those who could have taken the stairs.</b></p>`, "♿")}
<h3>Always, right now, just this minute</h3>
${table(["", "Always", "For a while", "Just this minute"], [["🖐️ Hand", "one arm", "arm in a cast", "a baby on the arm"], ["👁️ Eye", "blind", "eye operation", "sun on the screen"], ["👂 Ear", "deaf", "ear infection", "loud bar"], ["💬 Speech", "non-speaking", "hoarse", "heavy accent"], ["🧠 Head", "ADHD, dyslexia", "concussion", "tired, stressed, in a hurry"]])}
<p>Everybody ends up in this table at some point. Accessibility isn't for “the others”. It's for <b>you, next Tuesday</b>. It even has a nickname: <b>a11y</b>, because there are 11 letters between the a and the y.</p>
<h3>Four big words, made small</h3>
${flow([{ e: "👀👂", t: "Perceivable", s: "I can see or hear it", c: "var(--n-yellow)" }, { e: "⌨️🗣️", t: "Operable", s: "I can use it my way", c: "var(--n-blue)" }, { e: "💡", t: "Understandable", s: "I get it", c: "var(--n-green)" }, { e: "🔧", t: "Robust", s: "it works with my tools", c: "var(--n-pink)" }], "POUR: the four pillars of the WCAG.")}
<h3>Put your mouse in the drawer</h3>
<p>Many people never use a mouse: because their hands tremble, because they can't see the pointer, or because they're pros. They use <b>Tab</b>, <b>Enter</b>, <b>arrows</b> and <b>Esc</b>.</p>
${lab("keyboard", "Without a mouse", "Order an ice cream, using only the keyboard")}
<h3>What a screen reader hears</h3>
<p>A screen reader reads the page aloud. It doesn't see what it <i>looks</i> like. It only knows what it <b>is</b>.</p>
${ba({ t: "Read it aloud!", app: "🔊", bad: `<div class="u-tip info">🔊 “Image. Image. Clickable. Clickable. Text: click here. Click here. Edit.”</div><p class="u-s">In the code:</p><code style="font-size:.74rem;white-space:pre-wrap;display:block">&lt;div onclick&gt;🛒&lt;/div&gt;\n&lt;img src="c.jpg"&gt;\n&lt;div class="big"&gt;Cakes&lt;/div&gt;\n&lt;input placeholder="Name"&gt;</code>`, good: `<div class="u-tip info">🔊 “Button: cart, 2 items. Image: cup with two scoops of cherry. Heading level 2: cakes. Text field: name, required.”</div><p class="u-s">In the code:</p><code style="font-size:.74rem;white-space:pre-wrap;display:block">&lt;button aria-label="Cart, 2 items"&gt;\n&lt;img alt="Cup with two scoops…"&gt;\n&lt;h2&gt;Cakes&lt;/h2&gt;\n&lt;label&gt;Name &lt;input required&gt;&lt;/label&gt;</code>`, why: ["The right HTML element already brings most of it along", "Headings are the table of contents: many people jump from one to the next", "First rule of ARIA: don't use it if a normal element does the job"] })}
<h3>The ten-minute check</h3>
${UX.checklist("a11y", ["Contrast measured: 4.5 : 1 for text, 3 : 1 for icons", "Everything works with Tab and Enter, and I can see where I am", "The focus goes in the order in which I'd read", "Pictures have alt text, decoration is skipped", "Every field has a real label", "At 200% zoom nothing is cut off", "Nothing depends on color alone", "Videos have captions", "Things to tap are at least 24 px, better 44 px", "The language of the page is set (<code>lang=\"en\"</code>)"])}
<p>An automatic test (such as axe, WAVE or Lighthouse) finds only <b>part</b> of it, roughly a third to a half. The rest needs a human with a keyboard, a screen reader, and best of all: people who need it every day.</p>
<h3>It's also the law</h3>
<div class="grid g3"><div class="note blue"><h4>🇪🇺 Europe</h4><p>The <b>European Accessibility Act</b> has applied since 28 June 2025: online shops, banks, e-books, tickets and more.</p></div><div class="note"><h4>🇺🇸 USA</h4><p>The <b>ADA</b>. For state and local government websites there's a fixed date: April 2027 for the big ones, April 2028 for the small ones.</p></div><div class="note green"><h4>🌍 World</h4><p>Almost all laws point to the <b>WCAG</b>, level AA. Version 2.2 is also ISO/IEC 40500:2025.</p></div></div>
<p>And still: 95.9% of the one million most visited home pages have errors that a machine can find (WebAIM, 2026). You can do better than 95% of the web. <b>Today.</b></p>
${dodont(["Think of it from the start: cheap. Afterward: expensive", "Ask and pay people with disabilities as testers", "Add a “Skip to the content” link"], ["An “accessibility widget” as a quick fix: it usually doesn't help", "Remove the focus ring", "Put <code>aria-</code> everywhere, just in case", "Time limits that can't be extended"])}
${quiz([
  { q: "Who benefits from captions?", opts: ["Only deaf people", "Everybody: on the train, with a sleeping baby, while learning a language", "Nobody"], ok: 1, why: "The ramp effect. Most people who turn on captions can hear perfectly well." },
  { q: "You build a button from a <code>&lt;div&gt;</code> with a click handler. What's missing?", opts: ["Nothing", "Tab focus, the Enter key, and the word “button” for screen readers", "A shadow"], ok: 1, why: "With <code>&lt;button&gt;</code>, you get all three for free." },
])}
${recap(["Build the <b>ramp</b>, and everybody gets in.", "Put the mouse away, and try it.", "Real HTML elements do most of the work."])}
${deeper([["WCAG 2.2 at a glance", "https://www.w3.org/WAI/standards-guidelines/wcag/glance/"], ["Inclusive design toolkit (Microsoft)", "https://inclusive.microsoft.design/"]])}`,
  });

  UX.add({
    id: "inclusive", part: "craft", level: 2, minutes: 7, short: "Everyone, everywhere",
    title: "Kids, grandmas, and the whole world",
    tag: "Inclusive design and languages: names, dates, reading directions, and people who aren't like you.",
    html: () => `
${stage("inclusive", "The big table")}
${eli5(`<p>You're throwing a party. One of your friends doesn't eat meat, one is very small, one speaks only Spanish, and one is bringing their guide dog. A good host thinks about it <b>beforehand</b>. Then nobody has to feel like “the problem”.</p>`, "🎈")}
<h3>Every age uses it differently</h3>
<div class="grid g3">
  <div class="note"><h4>🧒 Kids</h4><p>Can't read yet, or read slowly. Tap everything that's colorful. Need <b>big targets, pictures, sounds</b>, and protection: no shop, no chat with strangers.</p></div>
  <div class="note blue"><h4>🧑‍🎓 Teens</h4><p>Not tech wizards, just impatient. They leave <b>fast</b> if it's boring. And they smell it when grown-ups try to be cool.</p></div>
  <div class="note pink"><h4>👵 Older people</h4><p>Eyes, hands and memory change. <b>Large text, strong contrast, calm steps.</b> They have experience. They're not dumb!</p></div>
</div>
<h3>False beliefs about names</h3>
<p>“Everybody has a first and a last name.” Nope!</p>
<div class="tagrow">${["Björk Guðmundsdóttir", "María José García López", "毛 泽东 (family name first)", "O'Brien", "Suharto (only one name)", "X Æ A-12", "Ng (2 letters!)"].map((n) => `<span class="chip" style="min-height:38px">${n}</span>`).join("")}</div>
<p><b>Better:</b> one single field, “Full name”, with room for 100 letters and all signs. And if you need it: “What should we call you?”</p>
<h3>03/04/2027: which day is that?</h3>
${table(["", "🇺🇸 USA", "🇬🇧 🇫🇷 Europe", "🇯🇵 Japan"], [["<b>Date</b>", "March 4", "April 3", "2027年3月4日"], ["<b>Number</b>", "1,234.56", "1.234,56 (🇩🇪), 1 234,56 (🇫🇷)", "1,234.56"], ["<b>Week starts</b>", "Sunday", "Monday", "often Sunday"], ["<b>Address</b>", "ZIP code, 5 digits", "🇮🇪 existed for ages without any", "from big to small"]])}
<p>Safe everywhere: write the month as a <b>word</b>. “4 March 2027”. And let the computer do the rest: in JavaScript with <code>Intl.DateTimeFormat</code>.</p>
<h3>Text grows</h3>
${bars([{ label: "🇬🇧 Views", v: 26, text: "Views", c: "var(--n-green)" }, { label: "🇫🇷 French", v: 60, text: "Consultations", c: "var(--n-yellow)" }, { label: "🇩🇪 German", v: 44, text: "Aufrufe", c: "var(--n-orange)" }, { label: "🇮🇹 Italian", v: 78, text: "Visualizzazioni", c: "var(--n-red)" }], "Leave at least 30% extra space. With short words, up to three times as much.")}
<h3>Right to left</h3>
<div class="phs">
  <figure>${phone(`<div class="u-row"><b>Scoops</b><span>☰</span></div><div class="u-row l"><span class="u-img sm">🍒</span><div><b>Cherry</b><div class="u-s">Today only</div></div></div><div class="u-row l"><span class="u-img sm">🥭</span><div><b>Mango</b><div class="u-s">New</div></div></div><span class="u-sp"></span><span class="u-btn">Next →</span>`, { t: "English" })}<figcaption>Left to right</figcaption></figure>
  <figure>${phone(`<div dir="rtl" lang="ar" style="display:contents"><div class="u-row"><b>سكوبس</b><span>☰</span></div><div class="u-row l"><span class="u-img sm">🍒</span><div><b>كرز</b><div class="u-s">اليوم فقط</div></div></div><div class="u-row l"><span class="u-img sm">🥭</span><div><b>مانجو</b><div class="u-s">جديد</div></div></div><span class="u-sp"></span><span class="u-btn">التالي ←</span></div>`, { t: "العربية" })}<figcaption>Right to left: <b>everything</b> is mirrored, even the arrow. (But not the play button ▶ or the clock.)</figcaption></figure>
</div>
<h3>Who's missing at the table?</h3>
${dodont(["Pictures of different people, as a matter of course", "Ask for gender only if you need it. Then with “other” and “prefer not to say”", "Skin tones: don't make one the “normal” one", "Try it with an old phone and slow internet"], ["Flags for languages: 🇪🇸 isn't the language of Mexico", "Text inside pictures: can't be translated", "Jokes that only work in your country", "“Everybody has a smartphone, a card and an address”"])}
${quiz([
  { q: "The form rejects “Ng”: “at least 3 letters”. Who made the mistake?", opts: ["Mr. Ng", "The form", "The keyboard"], ok: 1, why: "Never tell people that their name is wrong." },
  { q: "The app is getting an Arabic version. What has to be mirrored?", opts: ["Only the text", "The whole layout, with arrows and progress bars", "The photos"], ok: 1, why: "“Forward” points to the left there. But photos, play buttons and clocks stay as they are." },
])}
${recap(["Think of the people at the <b>edge</b> of the table first.", "Names, dates and addresses look different everywhere. Be generous.", "Leave space: text grows, and sometimes turns around."])}`,
  });
})();
