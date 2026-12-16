/* Part 7: Go pro (2/2) */
(function () {
  const { stage, eli5, comic, flow, seq, sketch, flips, table, quiz, recap, lab, ba, phone, phones, swatches, steps, term, hunt, bars, dodont, deeper } = UX;

  UX.add({
    id: "beyond", part: "pro", level: 3, minutes: 8, short: "Beyond the screen",
    title: "No screen? No problem!",
    tag: "AI, voice, watches, cars, AR glasses and ticket machines: the same rules, new places.",
    html: () => `
${stage("beyond", "Portals to other worlds")}
${eli5(`<p>You can tell a story in a book, as a play, as a song or with hand puppets. The <b>story</b> stays the same, but you have to tell it differently. UX is the same: the rules stay, the stage changes.</p>`, "🎭")}
<h3>Five new stages</h3>
<div class="pics">
  <div><div class="p">🎙️</div><div class="b"><h4>Voice</h4>No one can scroll back. So short answers, at most three choices, and always a “What did you say?”.</div></div>
  <div><div class="p">⌚</div><div class="b"><h4>Watch</h4>Two seconds, one piece of information, one tap. “Your ice cream's ready.”</div></div>
  <div><div class="p">🚗</div><div class="b"><h4>Car</h4>Eyes on the road! Real knobs you can feel beat a pretty touchscreen.</div></div>
  <div><div class="p">🥽</div><div class="b"><h4>AR / VR</h4>You're <b>inside</b> it. Text at a comfortable distance, no wild camera moves, nothing behind people's backs.</div></div>
  <div><div class="p">🏧</div><div class="b"><h4>Machines</h4>Strangers, in a hurry, with gloves on, and a line behind them. Huge buttons, no manual.</div></div>
</div>
<h3>Designing with AI inside</h3>
<p>A normal button always does the same thing. An AI sometimes answers like this, sometimes like that, and <b>now and then it's wrong, and sounds very sure of itself</b>. That needs new manners:</p>
${phones([
  { ok: false, t: "Pip-Bot", h: `<div class="u-tip info">Hi! I'm your AI. Ask me anything!</div><div class="u-card" style="align-self:flex-end">Is there something without nuts?</div><div class="u-tip info">Yes! All our flavors are 100% free of nuts.</div><span class="u-sp"></span><div class="u-in ph0">Message</div>`, cap: "Empty field, big promise, no source. For someone with an allergy, that's <b>dangerous</b>." },
  { ok: true, t: "Ask Scoops", h: `<div class="u-tip info">I'm an assistant (AI), and I can make mistakes.</div><div class="u-row l w"><span class="u-chip">Without nuts?</span><span class="u-chip">What's new?</span></div><div class="u-card"><b>Lemon</b> and <b>mango</b> contain no nuts.<span class="u-s">From: allergy list, today. Traces are possible.</span><span class="u-btn tiny sec">Show the list</span></div><span class="u-s">👍 👎 &nbsp; 🙋 Ask Pip himself</span><span class="u-sp"></span><div class="u-in ph0">Message</div>`, cap: "Says what it is, gives examples, shows the source, and there's a way to a real person." },
])}
<h3>Seven manners for AI</h3>
${UX.steps([["Say that it's AI", "And what it's good at, and what not."], ["Help people start", "Examples instead of an empty box. Nobody knows what to type."], ["Show your sources", "So that people can check."], ["Let them fix it", "Edit, try again, undo. Nobody gets it right the first time."], ["Ask before big things", "Draft: yes. Send, buy, delete: only after an OK."], ["Show what it's doing", "“Looking through 12 recipes…” beats three dots."], ["Offer the old way", "A button is often faster than a chat. “Order” doesn't need a conversation."]])}
<h3>And AI as a helper for designers?</h3>
<div class="grid g2"><div class="card do"><h4>👍 It's good at</h4><ul><li>20 ideas before breakfast</li><li>Text variations, sorting interview notes</li><li>Quick, clickable prototypes</li><li>Finding alt texts and contrast errors (then check them)</li></ul></div><div class="card dont"><h4>👎 It can't</h4><ul><li>Watch Ella squinting in the sun</li><li>Know what your customers really need</li><li>Replace real testers with invented ones</li><li>Take responsibility. That's you.</li></ul></div></div>
<p>When everybody can produce a nice screen in a minute, the valuable part is something else: <b>knowing which screen is needed at all</b>, and telling good from bad. That's exactly what you're learning here.</p>
${quiz([
  { q: "The AI wants to order 40 tubs of cherry for you. How should it go?", opts: ["Just order", "Show a summary, and wait for an OK", "Send an email afterward"], ok: 1, why: "The more it costs and the harder it is to undo, the more a human has to say yes." },
  { q: "A voice assistant finds 12 flavors. What does it say?", opts: ["All 12 in a row", "“Cherry, mango and lemon are the most popular. Want to hear more?”", "“Look at the website”"], ok: 1, why: "The tiny desk in your head only has four places ({{ch:brain}}). When listening it's more like three." },
])}
${recap(["New stage, same rules: clear, forgiving, helpful.", "AI can be wrong. <b>Show sources, ask first, let people fix it.</b>", "Tools make screens. People know what for."])}`,
  });

  UX.add({
    id: "project", part: "pro", level: 3, minutes: 12, short: "The big project",
    title: "We rebuild Scoops",
    tag: "Everything comes together: from Muddle's chaos to an app that Ella loves.",
    html: () => `
${stage("project", "Scoops, version 2")}
${eli5(`<p>You've learned to crack eggs, to stir, to bake and to decorate. <b>Now we're baking the whole cake.</b> And at the end, Ella gets to taste it.</p>`, "🎂")}
<h3>Eight steps, eight decisions</h3>
<p>You're Pip. With each decision you'll see what happens to the app, and how Ella feels.</p>
${lab("scoops", "Your version 2", "Decide for yourself. Every choice changes the app")}
<h3>What happened behind the scenes</h3>
${table(["Step", "What we did", "From which chapter"], [
  ["🔍 Understand", "Watched five customers. They're outdoors, in a hurry, with one hand free.", "{{ch:research}}, {{ch:journeys}}"],
  ["🎯 Focus", "“Ella can order the usual with one hand, in under a minute.”", "{{ch:personas}}"],
  ["🗂️ Sort", "14 menu items became 4.", "{{ch:ia}}, {{ch:navigation}}"],
  ["✏️ Scribble", "Eight ideas on paper, one chosen.", "{{ch:wireframes}}"],
  ["📐 Arrange", "One big thing, space around it, button at the bottom.", "{{ch:layout}}, {{ch:hierarchy}}, {{ch:mobile}}"],
  ["🎨 Color", "Cherry pink as the only accent, warm grays, everything above 4.5 : 1.", "{{ch:palette}}, {{ch:contrast}}"],
  ["💬 Words", "“Order for 7.30” instead of “SUBMIT”.", "{{ch:words}}, {{ch:buttons}}"],
  ["🧪 Test", "Five people, two repairs, another round.", "{{ch:testing}}"],
].map((r) => r))}
<h3>Before and after</h3>
${ba({ t: "Scoops 1 and Scoops 2", bad: `<div style="background:#00e5ff;color:#ff0000;font-weight:800;text-align:center;padding:6px">★★ WELCOME!!! ★★</div><div class="u-row w" style="gap:4px">${["HOME", "NEWS", "ITEM_041", "PARTNERS", "AWARDS", "FAQ", "BLOG"].map((t, i) => `<span style="background:${["#ffe600", "#ff00c8", "#39ff14", "#ff8a00", "#b388ff", "#00c2ff", "#ff4d4d"][i]};color:#222;padding:3px 6px;font-size:.66rem">${t}</span>`).join("")}</div><div style="background:#39ff14;color:#ffff00;padding:10px;font-weight:700">ITEM_041 – CHRY 1SC</div><div class="u-in ph0">Enter SKU</div><p style="font-size:.62rem;color:#b5b5b5;margin:0">Prices excl. cone, spoon and smile. Terms apply.</p><div class="u-row"><span class="u-btn tiny" style="--u-a:#bbb;--u-on:#eee">SUBMIT</span><span class="u-btn tiny" style="--u-a:#f00">RESET</span></div>`, good: `<div class="u-h">Hello, Ella!</div><div class="u-card" style="background:#ffe4ec"><div class="u-row l"><span style="font-size:2.8rem">🍒</span><div><b>The usual?</b><div class="u-s" style="color:#6b3048">2 × cherry, in a cup</div></div></div><span class="u-btn" style="--u-a:#c9185f;--u-on:#fff">Order for 7.30</span><span class="u-s u-c" style="color:#6b3048">Ready in 4 minutes</span></div><b>Or something new</b><div class="u-grid t"><div class="u-img">🥭</div><div class="u-img" style="background:#fbf6c4">🍋</div><div class="u-img" style="background:#ead9cc">🍫</div></div><div class="u-nav"><span class="on">🍨<br>Flavors</span><span>🧾<br>Orders</span><span>📍<br>Shop</span><span>👤<br>Me</span></div>`, why: ["From 7 steps to <b>1</b> for regulars", "One accent color, one main button", "You can read it in the sun, and reach it with your thumb", "It talks like Pip, and not like a warehouse"] })}
<h3>Did it help?</h3>
<div class="grid g3 center"><div class="card"><p class="muted" style="margin:0">Ordering takes</p><p style="font:800 2rem var(--f-head);margin:0">3:40 → 0:35</p></div><div class="card"><p class="muted" style="margin:0">They make it</p><p style="font:800 2rem var(--f-head);margin:0">4 → 10 of 10</p></div><div class="card"><p class="muted" style="margin:0">Calls to Pip</p><p style="font:800 2rem var(--f-head);margin:0">31 → 3 a day</p></div></div>
<p class="muted center">(Scoops is made up, and so are its numbers. But before-and-after is exactly how you'd check a real one.)</p>
<h3>Your turn: the weekend challenge</h3>
${UX.checklist("project", ["I pick one thing that annoys me (the remote, the school's website, the ticket machine)", "I watch three people use it, and keep quiet", "I write one sentence: “___ needs to ___, because ___”", "I draw eight ideas in eight minutes", "I build the best one out of paper", "I test it with three people", "I choose three colors (60-30-10), and measure the contrast", "I change what went wrong, and test again", "I show it to somebody, and say <b>why</b>"])}
<p>Done? Then you have something no certificate can replace: <b>your first case study.</b></p>
${quiz([
  { q: "Which step brought the most?", opts: ["The pretty pink", "Watching people at the very beginning", "The new logo"], ok: 1, why: "Everything after that only answered the questions we found there." },
  { q: "Version 2 is online. Finished?", opts: ["Yes!", "No: watch, measure, improve. Version 3 says hi."], ok: 1, why: "Good design is never finished. It just gets released in between." },
])}
${recap(["Understand → focus → sort → scribble → arrange → color → write → test.", "Each step answers a question from the one before.", "Now do it with something of your <b>own</b>."])}`,
  });

  UX.add({
    id: "decisions", part: "pro", level: 3, minutes: 9, short: "Decision helper",
    title: "How do I decide?",
    tag: "Simple and tricky design decisions, and how pros weigh them up.",
    html: () => `
${stage("decisions", "The big scale")}
${eli5(`<p>Umbrella, or no umbrella? You look at the sky, think about your hair, and decide. Design decisions are the same: there's rarely a <b>right</b> answer, but always a <b>good reason</b>.</p>`, "☂️")}
${lab("advisor", "The design advisor", "Answer a few questions, get a recommendation with a reason")}
<h3>The four big scales</h3>
<div class="grid g2">
${[["🧹 Simple", "💪 Powerful", "Beginners want less, pros want more.", "Simple at first, more on request: “Advanced settings ▾”. That's called <b>progressive disclosure</b>."], ["🆕 New and exciting", "🛋️ Familiar", "New gets noticed, familiar gets understood.", "Be familiar in how it <b>works</b>, and special in how it <b>looks</b> and speaks."], ["⚡ Fast", "🛡️ Safe", "One click is quick. Two are safer.", "Fast for what can be undone. Slow down for what can't."], ["👤 Made for me", "🔒 Privacy", "“The usual?” is nice. But it means: the app remembers.", "Ask, say what for, and make it easy to forget."]].map(([a, b, q, t]) => `<div class="card c-top"><div style="display:flex;justify-content:space-between;gap:8px;font:700 1.15rem var(--f-hand)"><span>${a}</span><span>⚖️</span><span>${b}</span></div><p style="margin:8px 0 6px">${q}</p><p style="margin:0"><b>Way out:</b> ${t}</p></div>`).join("")}
</div>
<h3>Quick answers for everyday questions</h3>
${table(["Question", "Rule of thumb", "But…"], [
  ["How many menu items?", "3 to 5 on the phone, up to 7 on the web", "with good groups, more is fine"],
  ["Dialog or toast?", "Must I decide something? Dialog. Otherwise: toast", "errors never in a toast: they're gone too fast"],
  ["Dropdown or radio buttons?", "up to 5: show them all", "a phone number's country: search field"],
  ["Light or dark?", "both, follow the system", "movie app: dark. Reading app: light first"],
  ["Which accent color?", "opposite of the main color", "not red, if you also need it for errors"],
  ["Rounded or square corners?", "round: friendly. Square: serious", "more important: the same everywhere"],
  ["Serif or sans serif?", "apps: without feet. Long reading: either", "readability beats fashion"],
  ["One page or several steps?", "short: one page. Long: steps of 3 to 5 questions", "pros often prefer everything at once"],
  ["Scroll or click?", "scrolling is easy, if you can see that it goes on", "important things still at the top"],
])}
<h3>When the team can't agree</h3>
${flow([{ e: "🗣️", t: "What's the goal?", s: "one sentence", c: "var(--n-yellow)" }, { e: "👤", t: "Who's it for?", s: "Ella!", c: "var(--n-pink)" }, { e: "📚", t: "What do we know?", s: "research, rules, data", c: "var(--n-blue)" }, { e: "🧪", t: "Can we try it out?", s: "cheap and fast", c: "var(--n-green)" }, { e: "✍️", t: "Decide, and write it down", s: "with the reason", c: "var(--n-purple)" }], "“Why did we do it that way?” A short note saves you from having the same discussion six months from now.")}
<h3>One-way door or revolving door?</h3>
<div class="grid g2"><div class="note green"><h4>🔄 Revolving door</h4><p>You can go back: color, text, order. <b>Decide quickly</b>, try it out, change it.</p></div><div class="note red"><h4>🚪 One-way door</h4><p>Hard to undo: the name, the basic structure, promises about prices, data. <b>Take your time</b>, ask around, test.</p></div></div>
<h3>Tricky case: everything pulls in a different direction</h3>
${UX.stepper({ title: "Should Scoops require an account?", steps: [
  { note: "<b>Marketing</b> says yes: “Then we can send them offers.” <b>Ella</b> says no: “I only want an ice cream.”", html: `<div class="vs"><div class="card center"><b style="font-size:2rem">📣</b><br>Account required</div><div class="mid">?</div><div class="card center"><b style="font-size:2rem">🐘</b><br>No account</div></div>` },
  { note: "<b>What do we know?</b> In the test, 3 out of 5 gave up at “Create a password”.", html: UX.bars([{ label: "with account", v: 40, text: "2 of 5 order", c: "var(--n-red)" }, { label: "without", v: 100, text: "5 of 5 order", c: "var(--n-green)" }]) },
  { note: "<b>What's the goal behind it?</b> Marketing doesn't want accounts. They want people to <b>come back</b>.", html: `<div class="note"><h4>How might we…</h4><p>…get Ella to come back, without her having to sign up first?</p></div>` },
  { note: "<b>The third way:</b> order as a guest. Afterward, one single question, at a moment when it's useful to her.", html: UX.phone(`<div class="u-c" style="font-size:2.4rem">🎉</div><div class="u-h u-c">Ready in 4 minutes</div><div class="u-card"><b>Remember “the usual” for next time?</b><span class="u-s">We only need your number.</span><div class="u-row"><span class="u-btn tiny sec">No, thanks</span><span class="u-btn tiny">Yes, please</span></div></div>`, { t: "Scoops", cls: "low" }) },
  { note: "<b>Write it down:</b> “Guest order, because the password lost us 3 out of 5. We'll check in June how many say yes.”", html: `<div class="note green"><h4>Decision no. 14</h4><p>Guest order. Reason: test of 12 May. We'll look at it again in June.</p></div>` },
] })}
${quiz([
  { q: "Two good solutions, and the team's been arguing for an hour. What now?", opts: ["The boss decides", "Build both roughly, and show them to five people", "Take the average of both"], ok: 1, why: "Half a day of testing beats a week of arguing." },
  { q: "Which decision deserves the most time?", opts: ["The shade of a border", "What the main menu is made of", "The emoji on the success page"], ok: 1, why: "Everybody gets used to the structure. Changing it later hurts." },
])}
${recap(["Not “right or wrong”, but “<b>which reason</b>?”.", "Can it be undone? Then decide quickly.", "Look for the third way, and write down the why."])}`,
  });

  UX.add({
    id: "golden-rules", part: "pro", level: 1, minutes: 8, short: "Best practices",
    title: "The golden rules",
    tag: "All the best practices of this book in one place, to tick off.",
    html: () => `
${stage("golden-rules", "The wall of stars")}
${eli5(`<p>Pilots have a checklist, chefs have a checklist, Santa has a checklist (and he checks it twice!). Here's yours. <b>Tick off what your project already has.</b> Your ticks stay saved in this browser.</p>`, "🎅")}
<h3>👤 People first</h3>
${UX.checklist("g-people", ["I know <b>one</b> person I'm designing for", "I've watched real people", "I can say the goal in one sentence", "If someone gets stuck, I change the design, not the person"])}
<h3>🧠 Easy on the brain</h3>
${UX.checklist("g-brain", ["Every screen has <b>one</b> main thing", "Choices are few and grouped", "Nobody has to remember anything from the page before", "It works the way people know it from elsewhere", "The squint test shows the right thing"])}
<h3>📐 Order</h3>
${UX.checklist("g-layout", ["Things that belong together are close together", "Spacing comes from one scale (4, 8, 16, 24…)", "As few edges as possible", "Body text: 16 px or more, line height about 1.5, 45 to 75 letters per line", "At most two fonts"])}
<h3>🎨 Color</h3>
${UX.checklist("g-color", ["60-30-10: mostly quiet, and one accent", "One color means “tappable”, and nothing else has it", "Text 4.5 : 1, large text and icons 3 : 1, <b>measured</b>", "Nothing depends on color alone", "It still works in gray", "The night version is designed, not inverted"])}
<h3>👆 Doing things</h3>
${UX.checklist("g-ui", ["The button says what happens", "Tap areas of 44 px", "Every tap gets an answer at once", "Undo, instead of “Are you sure?”", "Forms ask only for what's needed, with visible labels", "Errors: what happened, what now", "Empty, loading, error, done: all designed"])}
<h3>♿ For everyone</h3>
${UX.checklist("g-a11y", ["It works with the keyboard alone", "Pictures have alt text", "It survives 200% zoom and a tiny screen", "“Reduce motion” is respected", "Tried with an old phone, outdoors"])}
<h3>💛 Honest</h3>
${UX.checklist("g-honest", ["Leaving is as easy as joining", "The whole price from the start", "Only the data I need", "I'd use it for my own grandma"])}
<h3>If you can only remember three</h3>
<div class="grid g3"><div class="note"><h4>1. Watch people.</h4><p>Everything else follows from that.</p></div><div class="note pink"><h4>2. Make less.</h4><p>Then make what's left really good.</p></div><div class="note blue"><h4>3. Be kind.</h4><p>To tired, hurried, confused people. That's all of us.</p></div></div>
<h3>When may you break the rules?</h3>
<p>When you know them, when you've got a reason, and when you've tested it. A poster for a punk concert <b>should</b> be hard to read. The emergency exit sign shouldn't.</p>
${quiz([
  { q: "A rule and a test with real people contradict each other. Who wins?", opts: ["The rule", "The people", "The boss"], ok: 1, why: "Rules are condensed experience with people. People are the original." },
])}
${recap(["Rules are <b>shortcuts</b>, not laws of nature.", "Watch people, make less, be kind.", "Come back here before every release."])}`,
  });

  UX.add({
    id: "next", part: "pro", level: 1, minutes: 6, short: "What's next?",
    title: "And now you!",
    tag: "How to practice, what to read, and how to turn it into a job.",
    html: () => `
${stage("next", "The road ahead")}
${eli5(`<p>You don't learn to ride a bike from a book about bikes. You've now read the book. <b>Get on!</b> You'll wobble. Everybody does.</p>`, "🚲")}
<h3>Little workouts</h3>
<div class="grid g3">
  <div class="note"><h4>👀 5 minutes a day</h4><p>Take a photo of one good and one bad design. Write down <b>why</b>. After a month you'll see the world differently.</p></div>
  <div class="note pink"><h4>🎨 Color safari</h4><p>Pick five colors from one photo. Build a palette. Measure the contrast. Once a week.</p></div>
  <div class="note blue"><h4>📋 Copy to learn</h4><p>Rebuild a screen you love, as exactly as you can. You'll discover decisions you never noticed. (Don't publish it as your own!)</p></div>
  <div class="note green"><h4>🔧 Repair something real</h4><p>The sports club's website, the school cafeteria's menu. Real people, real problems.</p></div>
  <div class="note"><h4>🗣️ Explain it</h4><p>Tell somebody about Fitts and the ring toss. If you can explain it, you've understood it.</p></div>
  <div class="note pink"><h4>🧪 One test a month</h4><p>One person, one cookie, 15 minutes. Any app.</p></div>
</div>
<h3>From here to a job</h3>
${UX.steps([["Choose three projects", "Better three good ones than twenty pretty pictures. One can be made up, one should be real."], ["Tell each one as a story", "Problem → what I found out → what I tried → what went wrong → what came out of it."], ["Show your scribbles", "People want to see how you <b>think</b>, not only the shiny final picture."], ["Put it online", "Simple, fast, accessible. Your portfolio is also a test of your UX!"], ["Ask for feedback", "From designers, and from someone who has no idea what UX is."]])}
<h3>Books people still recommend after decades</h3>
<div class="pics">
  <div><div class="p">🫖</div><div class="b"><h4>The Design of Everyday Things</h4>Don Norman. Doors, teapots, and why it isn't your fault.</div></div>
  <div><div class="p">🧠</div><div class="b"><h4>Don't Make Me Think</h4>Steve Krug. Thin, funny, read in an afternoon.</div></div>
  <div><div class="p">🟧</div><div class="b"><h4>Interaction of Color</h4>Josef Albers. Learning to see with colored paper.</div></div>
  <div><div class="p">🛠️</div><div class="b"><h4>Refactoring UI</h4>Adam Wathan and Steve Schoger. Lots of before and after.</div></div>
  <div><div class="p">🚪</div><div class="b"><h4>Mismatch</h4>Kat Holmes. Why design shuts people out, and how it lets them in.</div></div>
  <div><div class="p">⚖️</div><div class="b"><h4>Laws of UX</h4>Jon Yablonski. All the laws, nicely drawn. Also free as a website.</div></div>
</div>
${deeper([["Laws of UX", "https://lawsofux.com/"], ["Nielsen Norman Group", "https://www.nngroup.com/articles/"], ["W3C: accessibility for beginners", "https://www.w3.org/WAI/fundamentals/accessibility-intro/"], ["GOV.UK Design System", "https://design-system.service.gov.uk/"]])}
<h3>More in this book</h3>
<div class="grid g3"><div class="card"><h4><a href="#/cheatsheet">📄 Cheat sheet</a></h4><p>All the numbers on one page.</p></div><div class="card"><h4><a href="#/museum">🏛️ The museum</a></h4><p>Famous mistakes, and what we learned from them.</p></div><div class="card"><h4><a href="#/big-quiz">🏆 The big quiz</a></h4><p>Are you as good as Cami?</p></div></div>
<h3>One last thing</h3>
${comic([
  { e: "🐘🍒", say: "Same as always!", t: "Ella orders in 35 seconds. With one thumb. In the sun." },
  { e: "🦎🌈", say: "Nice colors!", t: "Cami has turned cherry pink. From pride." },
  { e: "🌀➡️🚪", say: "Boring here!", t: "Muddle's packing. Nothing left to tangle up." },
  { e: "🐧✏️", say: "What's next?", t: "And Pip? Is already scribbling version 3." },
])}
<p class="big-q">You now see what most people only <b>feel</b>. Use it to make life a little easier for somebody.</p>
${recap(["Five minutes a day beat one weekend a year.", "Three projects, told as stories.", "Wobble, fall, get up, test again. <b>You can do this.</b>"])}`,
  });
})();
