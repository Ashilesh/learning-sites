/* Part 3: Build the bones (1/2) */
(function () {
  const { stage, eli5, comic, flow, seq, sketch, flips, table, quiz, recap, lab, ba, phone, phones, swatches, steps, term, hunt, bars, dodont, deeper } = UX;

  UX.add({
    id: "norman", part: "bones", level: 1, minutes: 8, short: "Doors & signs",
    title: "The secret language of things",
    tag: "Affordances, signifiers, mapping, feedback: how a thing tells you what to do, without a word.",
    html: () => `
${stage("norman", "The doors that talk")}
${eli5(`<p>Nobody has to explain a chair to you. It says: “Sit!” A button says: “Press!” A handle says: “Pull!” Things <b>talk</b> to us through their shape. When a thing says one thing and does another, we walk into a glass door. 🤕</p>`, "🚪")}
<h3>Six words every designer knows</h3>
<p>They come from <b>Don Norman</b>, who wrote a whole book about doors, stoves and teapots. Doors that trick people are even called <b>Norman doors</b> after him.</p>
${flips([
  { e: "🪑", t: "Affordance", s: "what can it do?", c: "var(--n-yellow)", back: "What a thing <b>lets you do</b>. A chair can be sat on (and thrown, and climbed)." },
  { e: "👉", t: "Signifier", s: "where do I do it?", c: "var(--n-blue)", back: "The <b>hint</b> that shows you where and how: a handle, an arrow, an underline." },
  { e: "🗺️", t: "Mapping", s: "what belongs to what?", c: "var(--n-green)", back: "The control is laid out <b>like the thing it controls</b>. Slide up = louder." },
  { e: "🔔", t: "Feedback", s: "did it work?", c: "var(--n-pink)", back: "An <b>answer</b> right away: a click, a light, a wobble." },
  { e: "🚧", t: "Constraint", s: "what can't I do?", c: "var(--n-orange)", back: "Mistakes made <b>impossible</b>. A USB-C plug fits both ways round. A LEGO brick only fits on studs." },
  { e: "💭", t: "Mental model", s: "how do I think it works?", c: "var(--n-purple)", back: "The picture <b>in your head</b>. Good design matches it. “Trash can = I can get it back out.”" },
])}
${lab("doors", "Push or pull?", "Read the door, not the sign. How fast are you?")}
<h3>The same thing on a screen</h3>
${ba({ t: "Which of these can you tap?", bad: `<div class="u-h">Your order</div><p class="u-p">1 × Cherry</p><p class="u-p">Change</p><p class="u-p">Add another one</p><p class="u-p">Opening hours</p><p class="u-p">Order now</p><p class="u-p">Total 3.50</p>`, good: `<div class="u-h">Your order</div><div class="u-row"><span>1 × Cherry</span><span class="u-btn ter tiny">Change</span></div><span class="u-btn sec">＋ Add another one</span><div class="u-row"><span>Total</span><b>3.50</b></div><span class="u-btn">Order now</span><span class="u-sp"></span><p class="u-s">Open until 8 pm</p>`, why: ["Buttons look like buttons: they have a shape and a color", "Links are underlined", "Plain text looks like plain text", "You know what you can tap <b>before</b> you tap"] })}
<h3>The seven-step loop</h3>
<p>Whenever you use anything, your head runs through this. Norman found two places where people fall into a hole:</p>
${sketch(740, 330, `
  <rect class="ink f-yellow" x="20" y="120" width="150" height="80" rx="18"/><text class="on-n" x="95" y="156" text-anchor="middle">🎯 My goal</text><text class="on-n small" x="95" y="182" text-anchor="middle">“Light, please!”</text>
  <rect class="ink f-blue" x="570" y="120" width="150" height="80" rx="18"/><text class="on-n" x="645" y="156" text-anchor="middle">💡 The thing</text><text class="on-n small" x="645" y="182" text-anchor="middle">a lamp</text>
  <path class="ink s-accent" marker-end="url(#arrA)" d="M130 116C200 30 540 30 622 112"/><path class="ink s-accent" marker-end="url(#arrA)" d="M622 206C540 296 200 296 122 208"/>
  <text class="big" x="370" y="36" text-anchor="middle">How do I do it?</text><text x="370" y="84" text-anchor="middle">plan → choose → <tspan font-weight="700">press</tspan></text>
  <text class="big" x="370" y="318" text-anchor="middle">Did it work?</text><text x="370" y="254" text-anchor="middle">see → understand → <tspan font-weight="700">compare</tspan></text>
  <text x="370" y="150" text-anchor="middle" class="small">hole 1 (gulf of execution): “Which switch is it?!”</text><text x="370" y="186" text-anchor="middle" class="small">hole 2 (gulf of evaluation): “Is it on now, or not?”</text>`, "Signs and mapping fill the first hole. Feedback fills the second one.")}
${dodont(["Make things look like what they do", "Put the control next to the thing it changes", "Answer every tap within a tenth of a second", "Make the wrong thing hard or impossible"], ["Flat text that is secretly a button", "Underlined words that aren't links", "Two equal switches without a name", "Fixing a bad door with a sign"])}
${quiz([
  { q: "A door has a big handle, and a sign: “PUSH”. What's wrong?", opts: ["The sign is too small", "The handle says “pull” louder than any sign", "People can't read"], ok: 1, why: "If a door needs a manual, even one with a single word, redesign the door. A flat plate would do it." },
  { q: "You tap “Save”, and nothing happens on the screen. What's missing?", opts: ["Feedback", "Mapping", "An affordance"], ok: 0, why: "Did it save? Should I tap again? Say it: “Saved ✔”." },
  { q: "The trash can on your computer keeps deleted files for a while. Why?", opts: ["To fill up the disk", "It matches the mental model: from a trash can you can take things back out"], ok: 1, why: "And it's a safety net as well. Two good ideas in one can." },
])}
${recap(["Things <b>talk</b> through their shape. Let them tell the truth.", "Show what can be done, and answer when it's done.", "A sign on a door is a cry for help."])}`,
  });

  UX.add({
    id: "heuristics", part: "bones", level: 2, minutes: 10, short: "The 10 heuristics",
    title: "Ten golden rules of usability",
    tag: "Jakob Nielsen's ten heuristics from 1994. Older than your phone, and still right.",
    html: () => `
${stage("heuristics", "The ten guardian lamps")}
${eli5(`<p>Before a plane takes off, the pilot goes through a <b>checklist</b>. They've flown a thousand times, and still do it. These ten rules are the checklist for every app: go through them, and you'll find most of the problems in half an hour.</p>`, "✈️")}
<h3>All ten, with a picture in your head</h3>
${[
  ["1", "📶", "Show what's going on", "The elevator shows the floor. The oven shows the minutes. Your upload shows 60%.", "“Uploading photo 3 of 5”", "A frozen screen"],
  ["2", "🗣️", "Speak human", "Use words and pictures from real life.", "“Your card was declined”", "“Error 402: payment required”"],
  ["3", "🚪", "Always an emergency exit", "Undo, cancel, back. Nobody should feel trapped.", "“Deleted. <u>Undo</u>”", "A pop-up without an ✕"],
  ["4", "👯", "Same thing, same look", "One word for one thing, one color for one action, like everywhere else.", "“Cart” on every page", "Cart, basket, bag, trolley"],
  ["5", "🛟", "Stop mistakes before they happen", "The best error message is the one nobody ever sees.", "Days in the past are gray", "“Invalid date!” after sending"],
  ["6", "👀", "Show, don't make me remember", "Recognizing is easy, remembering is hard.", "“Recently ordered: cherry”", "“Enter your order code”"],
  ["7", "🏎️", "Shortcuts for pros", "Beginners walk, pros fly. Both arrive.", "“The usual?” in one tap", "Seven steps, every single time"],
  ["8", "🧹", "Leave out the rest", "Everything extra steals attention from what matters.", "One clear button", "Banner, pop-up, chat, cookie, snow"],
  ["9", "🩹", "Help people out of the hole", "What happened, why, and how do I get out? In plain words.", "“No internet. We'll try again in 5 s.”", "“Something went wrong.”"],
  ["10", "📖", "Help, if it must be", "Best: no manual needed. Second best: short help, right where the question pops up.", "A small “What's this?”", "A 48-page PDF"],
].map(([n, e, t, d, g, b]) => `<details class="fold"${n === "1" ? " open" : ""}><summary><span style="font-size:1.6rem">${e}</span><b>${n}. ${t}</b></summary><div><p>${d}</p><p><b>✅</b> ${g} &nbsp; <b>🚫</b> ${b}</p></div></details>`).join("")}
${lab("heuristics", "Rule detective", "Which of the ten rules is being broken here?")}
<h3>How to do a heuristic check</h3>
${flow([{ e: "👩‍🔬👨‍🔬🧑‍🔬", t: "3 to 5 people", s: "each one alone", c: "var(--n-blue)" }, { e: "🔍", t: "Go through it twice", s: "once to feel it, once with the list", c: "var(--n-yellow)" }, { e: "📝", t: "Write it down", s: "where, which rule, how bad", c: "var(--n-pink)" }, { e: "🤝", t: "Put it together", s: "and fix the worst first", c: "var(--n-green)" }], "One person finds about a third of the problems. Five find most of them.")}
${bars([{ label: "0 not a problem", v: 8, c: "var(--n-green)" }, { label: "1 ugly", v: 25, text: "fix it when there's time", c: "var(--n-teal)" }, { label: "2 small", v: 48, text: "soon", c: "var(--n-yellow)" }, { label: "3 big", v: 74, text: "before the release", c: "var(--n-orange)" }, { label: "4 disaster", v: 100, text: "stop everything!", c: "var(--n-red)" }], "How bad is it? Nielsen's scale from 0 to 4.")}
<p>This isn't a replacement for real people. An expert guesses where somebody would stumble. {{ch:testing}} shows you where they <b>really</b> do.</p>
${quiz([
  { q: "“Unsaved changes will be lost. OK?” There's only one button: OK. Which rule?", opts: ["3: emergency exit", "10: help", "7: shortcuts"], ok: 0, why: "It's a threat, not a question. Add “Keep editing” and “Save”." },
  { q: "In the menu it's called “Favorites”, on the page “Saved items”, in the email “Wish list”.", opts: ["2: speak human", "4: same thing, same look", "9: help out of the hole"], ok: 1, why: "Three names make three things in people's heads." },
  { q: "The calendar only lets you pick days on which the shop is open. Which rule was followed?", opts: ["1", "5: stop mistakes before they happen", "8"], ok: 1, why: "No mistake possible, no error message needed." },
])}
${recap(["Ten rules, one checklist, half an hour.", "Best error message: the one that's never needed.", "Experts find a lot. <b>Real people find the rest.</b>"])}
${deeper([["Nielsen Norman Group: 10 usability heuristics", "https://www.nngroup.com/articles/ten-usability-heuristics/"]])}`,
  });

  UX.add({
    id: "ia", part: "bones", level: 2, minutes: 8, short: "Sorting & naming",
    title: "A place for everything",
    tag: "Information architecture: sort, group and name things so that people find them.",
    html: () => `
${stage("ia", "The big tidy-up")}
${eli5(`<p>In your room, socks go in the sock drawer. If you put some socks in the fridge, nobody will ever find them, even if you label it <b>very clearly</b>. A website is a big room. Where would a visitor look for the socks?</p>`, "🧦")}
<h3>The supermarket already knows how</h3>
<div class="pics">
  <div><div class="p">🥛🧀🧈</div><div class="b"><h4>Put it in groups</h4>Milk lives with cheese, not with the light bulbs.</div></div>
  <div><div class="p">🪧</div><div class="b"><h4>Name it</h4>“Dairy” hangs up high and can be read from far away.</div></div>
  <div><div class="p">🧭</div><div class="b"><h4>Let people move</h4>Wide aisles, the same order everywhere.</div></div>
  <div><div class="p">🙋</div><div class="b"><h4>Let people search</h4>“Where's the yeast?” is the search field of the supermarket.</div></div>
</div>
<h3>Five ways to sort anything (LATCH)</h3>
${table(["", "Sort by", "Good for", "Example"], [["🗺️", "<b>L</b>ocation", "places, body parts", "a map of shops"], ["🔤", "<b>A</b>lphabet", "when you know the name", "contacts, glossary"], ["⏰", "<b>T</b>ime", "events, news, orders", "last order on top"], ["🗂️", "<b>C</b>ategory", "shopping, exploring", "fruit, chocolate, vegan"], ["📈", "<b>H</b>ierarchy", "compare by a number", "cheapest, most popular"]])}
<p>That's all there is, says Richard Saul Wurman, who invented this list. Good shops offer two or three at the same time.</p>
<h3>Don't sort yourself. Let people sort!</h3>
<p>It's called <b>card sorting</b>: write every thing on a card, and ask people to make piles. You'll be surprised.</p>
${lab("cardsort", "Card sorting", "Make piles, then see what other customers did")}
<div class="vs"><div class="card"><h4>📂 Open sorting</h4><p>They make their own piles, and <b>name</b> them too. Good at the start.</p></div><div class="mid">or</div><div class="card"><h4>📁 Closed sorting</h4><p>You give the piles, they put the cards in. Good for checking.</p></div></div>
<p>And the other way round: <b>tree testing</b>. You show only the bare menu and ask: “Where would you find sorbet?” If eight out of ten click the right way, you're done.</p>
<h3>The sitemap: a family tree for pages</h3>
${sketch(740, 320, `
  <rect class="ink f-yellow" x="300" y="12" width="140" height="50" rx="12"/><text class="on-n" x="370" y="43" text-anchor="middle">🏠 Scoops</text>
  <path class="ink" d="M370 62V92M110 120V92H630V120M283 92V120M457 92V120"/>
  ${[["🍨 Flavors", 40, "var(--n-pink)"], ["🎂 Cakes", 213, "var(--n-blue)"], ["🧾 My orders", 387, "var(--n-green)"], ["📍 The shop", 560, "var(--n-orange)"]].map(([t, a, c]) => `<rect class="ink" style="fill:${c}" x="${a}" y="120" width="140" height="50" rx="12"/><text class="on-n" x="${a + 70}" y="151" text-anchor="middle">${t}</text>`).join("")}
  ${[[40, ["Fruit", "Chocolate", "Vegan"]], [213, ["Birthday", "Wedding"]], [387, ["Today", "Earlier"]], [560, ["Hours", "Contact"]]].map(([a, l]) => `<path class="ink" d="M${a + 14} 170V${200 + (l.length - 1) * 36}"/>` + l.map((t, i) => `<path class="ink" d="M${a + 14} ${200 + i * 36}h14"/><text x="${a + 36}" y="${206 + i * 36}">${t}</text>`).join("")).join("")}`, "Wide and flat beats narrow and deep. But a menu with 30 entries isn't a menu, it's a phone book.")}
<h3>Give things their right names</h3>
${table(["🚫 Shop language", "✅ Ella's language"], [["Frozen dairy SKUs", "Ice cream"], ["Solutions", "Cakes for parties"], ["Resources", "Help and answers"], ["Misc.", "…there's no good word for this one. Sort again!"]])}
${quiz([
  { q: "You can't decide where “frozen yogurt” belongs. What do you do?", opts: ["Ask the boss", "Let ten customers sort it, and put it in both places if they disagree", "Put it in “Other”"], ok: 1, why: "On a website, a thing can stand on two shelves at once. Lucky us!" },
  { q: "What's a big drawer called “Other” a sign of?", opts: ["Good order", "The groups don't fit", "Many products"], ok: 1, why: "“Other” is the sock in the fridge." },
])}
${recap(["Group, name, and put things <b>where people look for them</b>.", "Let your users sort the cards.", "Use their words, not yours."])}`,
  });

  UX.add({
    id: "navigation", part: "bones", level: 2, minutes: 8, short: "Navigation",
    title: "Don't get lost",
    tag: "Menus, tabs, breadcrumbs, search. Three questions: where am I, where can I go, how do I get back?",
    html: () => `
${stage("navigation", "A maze with signs")}
${eli5(`<p>In a big airport you find your gate, although you've never been there before. Why? The signs are <b>big</b>, they always look <b>the same</b>, and there's one at <b>every</b> corner. And there's a dot on the map: <b>“You are here.”</b></p>`, "🛫")}
<h3>Three questions every screen must answer</h3>
${flow([{ e: "📍", t: "Where am I?", s: "title, marked menu item", c: "var(--n-pink)" }, { e: "🧭", t: "Where can I go?", s: "a few clear signs", c: "var(--n-blue)" }, { e: "↩️", t: "How do I get back?", s: "back, home, breadcrumbs", c: "var(--n-green)" }])}
<h3>The box of signs</h3>
${phones([
  { t: "Tab bar", h: `<div class="u-h">Flavors</div><div class="u-grid"><div class="u-img">🍒</div><div class="u-img">🥭</div><div class="u-img">🍋</div><div class="u-img">🍫</div></div><div class="u-nav"><span class="on">🍨<br>Flavors</span><span>🛒<br>Cart</span><span>🧾<br>Orders</span><span>👤<br>Me</span></div>`, cap: "<b>3 to 5 main places.</b> Always visible, close to the thumb. The best choice for most apps." },
  { t: "Hamburger", h: `<div class="u-bar"><span>☰</span><span>Scoops</span><span>🛒</span></div><div class="u-h">Today: cherry</div><div class="u-img">🍒</div><p class="u-s">Everything else is hidden behind the three lines.</p>`, cap: "<b>Tidy, but hidden.</b> Out of sight, out of mind. Fine for the rarely used stuff." },
  { t: "Breadcrumbs", h: `<p class="u-s"><u>Home</u> › <u>Cakes</u> › Birthday</p><div class="u-h">Birthday cakes</div><div class="u-row l"><span class="u-img sm">🎂</span><b>Cherry tower</b></div><div class="u-row l"><span class="u-img sm">🧁</span><b>Penguin party</b></div>`, cap: "<b>Like Hansel and Gretel</b>, but birds don't eat them. Good for deep websites." },
  { t: "Search", h: `<div class="u-in foc">🔎 choc</div><p class="u-p">🍫 <b>Choc</b>olate</p><p class="u-p">🍪 <b>Choc</b>olate chip</p><p class="u-p">🥜 Nutty <b>choc</b></p><p class="u-s">Recently: cherry, lemon</p>`, cap: "<b>For people in a hurry.</b> Needed once you have more than about 50 things." },
])}
<h3>Give off the right smell</h3>
<p>People hunt for information like a dog hunts for a sausage: they follow the <b>scent</b>. A link called “Cakes for birthdays” smells of cake. “Learn more” smells of nothing.</p>
${ba({ t: "Follow the scent", app: "Menu", bad: `<div class="u-h">Menu</div><p class="u-p">Discover</p><div class="u-hr"></div><p class="u-p">Experience</p><div class="u-hr"></div><p class="u-p">Universe</p><div class="u-hr"></div><p class="u-p">Hub</p><div class="u-hr"></div><p class="u-p">More</p>`, good: `<div class="u-h">Menu</div><p class="u-p">🍨 Flavors</p><div class="u-hr"></div><p class="u-p">🎂 Birthday cakes</p><div class="u-hr"></div><p class="u-p">🧾 My orders</p><div class="u-hr"></div><p class="u-p">🕗 Opening hours</p><div class="u-hr"></div><p class="u-p">💬 Ask Pip</p>`, why: ["You know what's behind it <b>before</b> you tap", "Things people do most come first", "No word that needs explaining"] })}
<h3>The trunk test</h3>
<p>Steve Krug invented it: imagine you were put in the trunk of a car, driven around, and dropped on some page of a website. Can you tell <b>at once</b> what site this is, what page, and where the search is? Try it with your three favorite sites.</p>
${dodont(["Keep the menu in the same place everywhere", "Mark where people are (and not only with color)", "Make the logo lead home", "Let “back” really go back, with everything they typed still there"], ["Hide the most important things", "Open new windows without saying so", "Ten first-level entries", "Dead ends: every page needs a “what next?”"])}
${quiz([
  { q: "Your app has four main areas. Which navigation fits?", opts: ["A hamburger menu", "A tab bar at the bottom", "Only a search"], ok: 1, why: "Four fit nicely, everybody sees them, and the thumb gets there." },
  { q: "Are three clicks the maximum?", opts: ["Yes, that's a law", "No. Easy, clear clicks matter more than their number"], ok: 1, why: "The “three-click rule” is a myth. People don't mind clicking while it still smells of sausage." },
  { q: "What's wrong with “Click here”?", opts: ["Too long", "It has no scent: you don't know where it leads", "Nothing"], ok: 1, why: "And a screen reader that reads out the links of the page says: “Click here. Click here. Click here.”" },
])}
${recap(["Where am I, where can I go, how do I get back?", "What's hidden is hardly used.", "Links need a <b>scent</b>: say what's behind them."])}`,
  });

  UX.add({
    id: "wireframes", part: "bones", level: 1, minutes: 7, short: "Sketch & prototype",
    title: "Scribble first!",
    tag: "Sketches, wireframes, mockups and prototypes: make mistakes while they're still cheap.",
    html: () => `
${stage("wireframes", "From scribble to screen")}
${eli5(`<p>Before you build a treehouse, you draw it on paper. If the door's in the wrong place, you rub it out. <b>If it's already nailed on, you need a saw, a band-aid and a long explanation.</b></p>`, "🏡")}
<h3>Four steps from idea to almost real</h3>
${lab("fidelity", "From scribble to screen", "Drag the slider, and watch the idea grow up")}
${table(["", "✏️ Sketch", "📐 Wireframe", "🎨 Mockup", "📲 Prototype"], [["<b>Takes</b>", "1 minute", "30 minutes", "some hours", "half a day"], ["<b>Looks</b>", "wobbly", "gray boxes", "like the real thing", "like the real thing, and you can tap"], ["<b>People talk about</b>", "the idea", "the order of things", "colors and looks", "how it feels"], ["<b>Throw away?</b>", "gladly!", "OK", "ouch", "please don't"]])}
<h3>The secret alphabet of wireframes</h3>
<p>Anybody can draw an app. You only need these eight signs:</p>
${sketch(740, 300, `
  ${[["picture", `<rect class="ink f-card" x="0" y="0" width="110" height="74"/><path class="ink" d="M0 0L110 74M110 0L0 74"/>`], ["heading", `<path class="ink" style="stroke-width:9" d="M4 24h96"/><path class="ink" style="stroke-width:9" d="M4 48h60"/>`], ["text", `<path class="ink" d="M2 14q8-9 16 0t16 0t16 0t16 0t16 0t16 0M2 36q8-9 16 0t16 0t16 0t16 0t16 0M2 58q8-9 16 0t16 0t16 0"/>`], ["button", `<rect class="ink f-accent" x="0" y="14" width="110" height="44" rx="10"/><path style="stroke:var(--paper);stroke-width:6;stroke-linecap:round" d="M28 36h54"/>`], ["field", `<rect class="ink f-card" x="0" y="18" width="110" height="38" rx="4"/><path class="ink" d="M12 28v18"/>`], ["list", `<circle class="ink f-card" cx="10" cy="14" r="8"/><path class="ink" d="M28 14h78"/><circle class="ink f-card" cx="10" cy="38" r="8"/><path class="ink" d="M28 38h60"/><circle class="ink f-card" cx="10" cy="62" r="8"/><path class="ink" d="M28 62h70"/>`], ["menu", `<path class="ink" style="stroke-width:6" d="M24 18h60M24 37h60M24 56h60"/>`], ["person", `<circle class="ink f-yellow" cx="55" cy="22" r="16"/><path class="ink f-yellow" d="M22 74q0-32 33-32t33 32z"/>`]].map(([n, s], i) => `<g transform="translate(${36 + (i % 4) * 182} ${16 + Math.floor(i / 4) * 148})">${s}<text x="55" y="104" text-anchor="middle">${n}</text></g>`).join("")}`, "A box with a cross is a picture. A wavy line is text. That's really all there is to it!")}
<h3>Crazy Eights: eight ideas in eight minutes</h3>
${comic([
  { e: "📄✂️", say: "Fold it 3 times", t: "One sheet of paper, eight boxes." },
  { e: "⏲️8️⃣", say: "Go go go!", t: "One minute for each box. One idea each. Ugly is allowed." },
  { e: "😰💡", say: "I've run out…", t: "The first three are boring. After that it gets interesting!" },
  { e: "🔴🔴🗳️", say: "That one!", t: "Hang them up, everybody gets three dots to stick on." },
])}
<h3>Why ugly is good</h3>
<p>Show Ella a <b>polished</b> picture, and she says: “Lovely, could the blue be lighter?” Show her a <b>scribble</b>, and she says: “But I don't want to order, I want to call!” The scribble gives people permission to say what they really think.</p>
<div class="note"><h4>🤖 And with AI?</h4><p>You can now describe a screen and get a clickable prototype in minutes. Wonderful for trying things out! But a fast answer to the wrong question is still wrong. Scribble first, so you know <b>what</b> to ask for. More in {{ch:beyond}}.</p></div>
${quiz([
  { q: "You want to know if the steps of the order are in the right order. What do you build?", opts: ["A finished app", "Paper or wireframes to tap through", "A perfect picture with all the colors"], ok: 1, why: "Colors don't help with this question. Paper does." },
  { q: "Everybody in the meeting is talking about the shade of the button. What happened?", opts: ["You showed colors too early", "The button is wrong", "Meetings are like that"], ok: 0, why: "Gray boxes keep the conversation on the bones." },
])}
${recap(["Start on <b>paper</b>. It's fast and nobody's sad when it lands in the trash.", "Show only as much detail as the question needs.", "The first idea is rarely the best one. Draw eight."])}`,
  });
})();
