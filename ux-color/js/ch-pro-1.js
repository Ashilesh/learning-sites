/* Part 7: Go pro (1/2) */
(function () {
  const { stage, eli5, comic, flow, seq, sketch, flips, table, quiz, recap, lab, ba, phone, phones, swatches, steps, term, hunt, bars, dodont, deeper } = UX;

  UX.add({
    id: "testing", part: "pro", level: 2, minutes: 9, short: "Usability tests",
    title: "Five people and a cookie",
    tag: "Usability testing: the most honest hour in your whole project.",
    html: () => `
${stage("testing", "Five testers, one app")}
${eli5(`<p>You've built a treasure hunt for a birthday party. To you it's <b>super easy</b>: you know where the treasure is! Let a friend try it <b>before</b> the party. Within two minutes you'll see where they get stuck. That's a usability test.</p>`, "🗺️")}
<h3>How it works</h3>
${comic([
  { e: "🐧🍪", say: "Thanks for coming!", t: "“We're testing the app, not you. You can't do anything wrong.”" },
  { e: "📋", say: "One task", t: "“Your grandkids are coming in 20 minutes. Get ice cream for four.”" },
  { e: "🐘💭", say: "Hmm, where is…", t: "“Please think out loud the whole time.”" },
  { e: "🐧🤐", say: "……", t: "And now the hardest part: <b>be quiet.</b> Don't help. Take notes." },
])}
<h3>Why are five enough?</h3>
${lab("fivetests", "How many testers?", "Invite people, and watch the problems light up")}
<p>The first one already finds about a third of the problems, the second some of the same plus a few new ones… After five, you mostly see things you already know. So better <b>three rounds with five</b> people than one with fifteen: you can repair things in between.</p>
<p class="muted">(That goes for <b>finding</b> problems with one kind of user. If you want to <b>measure</b>, such as “how many percent make it?”, you need 20 to 40 or more.)</p>
<h3>A good task gives nothing away</h3>
${table(["🚫 Gives it away", "✅ A little story"], [["“Click on Flavors, then put cherry in the cart.”", "“You feel like something fruity. What do you do?”"], ["“Use the filter function.”", "“Your friend can't eat nuts. Find something for her.”"], ["“Do you find this button good?”", "“What do you think happens if you tap here?”"]])}
<h3>A toolbox full of tests</h3>
${flips([
  { e: "🚶", t: "Hallway test", s: "10 minutes", c: "var(--n-yellow)", back: "Grab somebody who doesn't know the project. Cheap, fast, often an eye-opener." },
  { e: "⏱️", t: "Five-second test", s: "5 seconds", c: "var(--n-pink)", back: "Show it for five seconds, hide it. “What was it about?” Checks the first impression." },
  { e: "📄", t: "Paper test", s: "before any code", c: "var(--n-blue)", back: "You play the computer, and swap the sheets of paper when they “tap”." },
  { e: "👆", t: "First-click test", s: "one click", c: "var(--n-green)", back: "Where do they click first? If the first click is right, they usually make it to the end." },
  { e: "🏠", t: "Remote test", s: "at their home", c: "var(--n-purple)", back: "Their own phone, their own Wi-Fi, their own dog. Live in a video call, or recorded." },
  { e: "⚔️", t: "A/B test", s: "thousands of people", c: "var(--n-orange)", back: "Two versions at once, and you count. That comes up next: {{ch:metrics}}." },
])}
<h3>What do you do with the notes?</h3>
${sketch(720, 270, `
  <path class="ink" marker-end="url(#arr)" d="M90 220V26"/><path class="ink" marker-end="url(#arr)" d="M90 220H690"/><text x="84" y="20" class="small" text-anchor="middle">how bad?</text><text x="690" y="246" class="small" text-anchor="end">how many people?</text>
  <rect x="390" y="36" width="290" height="88" rx="14" class="f-red" opacity=".8"/><rect x="100" y="36" width="280" height="88" rx="14" class="f-orange" opacity=".8"/><rect x="390" y="130" width="290" height="84" rx="14" class="f-yellow" opacity=".8"/><rect x="100" y="130" width="280" height="84" rx="14" class="f-green" opacity=".8"/>
  <text class="on-n" x="535" y="72" text-anchor="middle">🚨 fix it today</text><text class="on-n small" x="535" y="100" text-anchor="middle">“5 of 5 can't find the Pay button”</text><text class="on-n" x="240" y="72" text-anchor="middle">🔧 fix it soon</text><text class="on-n small" x="240" y="100" text-anchor="middle">“1 of 5 ordered twice”</text><text class="on-n" x="535" y="166" text-anchor="middle">👌 nice to have</text><text class="on-n small" x="535" y="194" text-anchor="middle">“4 of 5 stumble over a word”</text><text class="on-n" x="240" y="180" text-anchor="middle">🧺 later</text>`, "Fix the top right first. And write down what people <b>did</b>, not only what they said.")}
${dodont(["Test early, with paper if need be", "The whole team watches. Nothing convinces more", "Say thank you, with a cookie or money", "Do a rehearsal with a colleague"], ["“Just click up there on the right…”", "“Do you like it?”", "Test only colleagues", "Wait until everything's finished"])}
${quiz([
  { q: "Ella has been looking for the button for 30 seconds. What do you do?", opts: ["Show her", "Wait, and after a while ask: “What are you looking for?”", "Cancel the test"], ok: 1, why: "It's exactly these 30 seconds that you're here for. When it gets painful: go on to the next task." },
  { q: "You've got the budget for 15 testers. Best plan?", opts: ["All 15 in one day", "Three rounds with 5, and repairs in between", "15 friends"], ok: 1, why: "Round 2 shows whether the repairs work, and what was hiding behind the first problem." },
])}
${recap(["Give them a task, <b>be quiet</b>, and watch.", "Five people per round. Better often than big.", "Test early. Paper is enough."])}`,
  });

  UX.add({
    id: "metrics", part: "pro", level: 3, minutes: 8, short: "Measuring & A/B",
    title: "Did it help?",
    tag: "UX metrics, funnels and A/B tests: count what matters, and don't fool yourself.",
    html: () => `
${stage("metrics", "Two doors, a thousand visitors")}
${eli5(`<p>You want to know if you run faster with the new shoes. Then you need a <b>stopwatch</b>. “It feels faster” doesn't count. But careful: if you only count shoes, you might forget to ask if it was <b>fun</b>.</p>`, "⏱️")}
<h3>Three questions, three kinds of numbers</h3>
<div class="grid g3"><div class="note blue"><h4>✅ Do they make it?</h4><p><b>Success rate.</b> 8 out of 10 could order = 80%. The most important number of all.</p></div><div class="note"><h4>⏱️ How much effort?</h4><p><b>Time and errors.</b> 1:40 minutes, 2 wrong turns.</p></div><div class="note pink"><h4>😊 How does it feel?</h4><p><b>Satisfaction.</b> Ten little questions (SUS) give a score from 0 to 100. 68 is average.</p></div></div>
<h3>The funnel: where do they drop out?</h3>
${sketch(720, 290, `
  ${[["Open the app", 1000, "var(--n-blue)"], ["Choose a flavor", 720, "var(--n-teal)"], ["Put it in the cart", 510, "var(--n-green)"], ["Enter the address", 190, "var(--n-red)"], ["Pay", 170, "var(--n-yellow)"]].map(([t, n, c], i) => `<rect class="ink" style="fill:${c}" x="${360 - n * 0.25}" y="${10 + i * 54}" width="${n * 0.5}" height="46" rx="9"/><text class="on-n" x="360" y="${39 + i * 54}" text-anchor="middle">${n}</text><text x="${i < 3 ? 14 : 14}" y="${39 + i * 54}" class="small">${t}</text>`).join("")}
  <path class="ink s-red" marker-end="url(#arr)" d="M590 196H470"/><text x="596" y="188" class="small" style="font-weight:700">Here! Two out of</text><text x="596" y="208" class="small" style="font-weight:700">three run away.</text>`, "The funnel shows <b>where</b>. For the <b>why</b>, watch five people at that spot. (An ice cream shop asking for an address? There's your answer.)")}
<h3>A/B test: let people vote with their feet</h3>
<p>Half of them get door A, the other half door B. At the same time, by pure chance. Then you count.</p>
${lab("ab", "Your A/B lab", "How many visitors do you need before you can trust it?")}
<div class="grid g2"><div class="note red"><h4>🎲 Chance is a trickster</h4><p>Toss a coin 10 times: 7 heads isn't rare at all! With few visitors, B may win although both are <b>exactly the same</b>. So decide beforehand how long to run it, and don't stop the moment it looks good.</p></div><div class="note"><h4>🧠 What A/B tests can't do</h4><p>They say <b>which one</b>, never why. They find the best hill nearby, but not the mountain next door. And they need a lot of visitors.</p></div></div>
<h3>The trap: what you count is what you get</h3>
${flow([{ e: "📈", t: "“More clicks!”", s: "the goal", c: "var(--n-blue)" }, { e: "🪤", t: "Buttons that trick people", s: "what happens", c: "var(--n-orange)" }, { e: "😡", t: "More clicks, fewer friends", s: "the result", c: "var(--n-red)" }], "This has a name: <b>Goodhart's law</b>. When a measure becomes a target, it stops being a good measure.")}
<p>So always pair up two numbers: <b>more orders</b>, but <b>complaints mustn't rise</b>. That second number is called a guardrail.</p>
<h3>Google's HEART: five things worth measuring</h3>
${term([["H: Happiness", "Are they satisfied? (a survey)", "var(--n-pink)"], ["E: Engagement", "How often do they use it? (careful: for a tax app, less is better)", "var(--n-yellow)"], ["A: Adoption", "How many try out the new thing?", "var(--n-blue)"], ["R: Retention", "Who's still here after a month?", "var(--n-green)"], ["T: Task success", "Do they get it done?", "var(--n-purple)"]])}
${dodont(["First ask “What do we want to know?”, then choose the number", "Measure before and after", "Numbers <b>and</b> people: the what and the why"], ["Count everything, look at nothing", "“People stay longer!” Maybe they're just lost", "Stop the test at the first good result", "Collect more data than you need"])}
${quiz([
  { q: "Since the redesign, people spend twice as long on the help page. Good?", opts: ["Great, more engagement!", "Can't tell. Maybe they can't find the answer", "Bad for sure"], ok: 1, why: "The same number can mean joy or despair. Go and look." },
  { q: "A/B test after one day: B has 12 orders, A has 9. What now?", opts: ["B has won!", "Keep it running: that's still pure chance", "Flip a coin"], ok: 1, why: "With such small numbers, the next day it could easily be the other way round." },
])}
${recap(["Success, effort, feeling: three kinds of numbers.", "The funnel says <b>where</b>, people say <b>why</b>.", "Beware of chance, and of goals that tempt you to cheat."])}`,
  });

  UX.add({
    id: "ethics", part: "pro", level: 2, minutes: 8, short: "Dark patterns",
    title: "Don't trick people",
    tag: "Dark patterns: how to spot them, why they backfire, and how to do it honestly.",
    html: () => `
${stage("ethics", "The trapdoor shop")}
${eli5(`<p>“Want a candy?” – “Yes!” – “Ha, now you have to clean my room!” That's mean. You'd never play with that kid again. Some apps are <b>exactly like that kid</b>.</p>`, "🍬")}
${lab("trick", "Trick detector", "Which trick is hiding here?")}
<h3>The gallery of rogues</h3>
<div class="pics">
${[["🪳", "Roach motel", "Getting in: one click. Getting out: call us between 9 and 10 am."], ["🛒", "Sneaking", "Suddenly there's insurance in your cart. You never put it there."], ["😢", "Shaming", "“No thanks, I don't like saving money.”"], ["⏳", "Fake hurry", "“Only 4:59 minutes left!” Reload the page: 4:59 again."], ["👻", "Fake crowd", "“17 people are looking at this.” Made up by a random number."], ["🔀", "Trick question", "“Uncheck this box if you don't want not to get emails.”"], ["💸", "Hidden costs", "29 becomes 47 on the very last page."], ["🔁", "Nagging", "“Turn on notifications?” Not now. Not now. Not now. NOT NOW!"], ["🎨", "Color trick", "“Accept all” glows, “Reject” is light gray on white."]].map(([e, n, d]) => `<div><div class="p" style="font-size:3rem;min-height:84px">${e}</div><div class="b"><h4>${n}</h4>${d}</div></div>`).join("")}
</div>
<h3>The same cookie banner, honest</h3>
${ba({ t: "May we?", app: "News", bad: `<span class="u-sp"></span><div class="u-card ln"><b>We value your privacy 💛</b><p class="u-s">We and our 847 partners…</p><span class="u-btn" style="--u-a:#1f8a4c;--u-on:#fff">ACCEPT ALL</span><span style="color:#c9c9d2;font-size:.7rem;text-align:center">manage 847 settings</span></div>`, good: `<span class="u-sp"></span><div class="u-card ln"><b>May we count visits?</b><p class="u-s">It helps us see which pages are useful. We don't sell anything to anyone.</p><div class="u-row"><span class="u-btn sec" style="flex:1">No</span><span class="u-btn sec" style="flex:1">Yes</span></div></div>`, why: ["Both buttons are equally big and equally loud", "One sentence that says what for", "And best of all: if you don't track people, you often don't even need a banner"] })}
<h3>Pushing, or helping?</h3>
${sketch(720, 190, `
  <defs><linearGradient id="et-g"><stop offset="0" stop-color="#5fd38a"/><stop offset=".5" stop-color="#ffe26a"/><stop offset="1" stop-color="#ff6b6b"/></linearGradient></defs><rect class="ink" x="30" y="70" width="660" height="34" rx="17" fill="url(#et-g)"/>
  <text x="120" y="50" text-anchor="middle" style="font-weight:700">🤝 helping</text><text x="360" y="50" text-anchor="middle" style="font-weight:700">👉 nudging</text><text x="600" y="50" text-anchor="middle" style="font-weight:700">🪤 tricking</text>
  <text x="120" y="134" text-anchor="middle" class="small">“You've got this in</text><text x="120" y="154" text-anchor="middle" class="small">your cart already.”</text><text x="360" y="134" text-anchor="middle" class="small">The healthy option</text><text x="360" y="154" text-anchor="middle" class="small">is listed first.</text><text x="600" y="134" text-anchor="middle" class="small">The insurance is</text><text x="600" y="154" text-anchor="middle" class="small">checked already.</text>`, "Test question: <b>would people thank you if they knew how it worked?</b>")}
<h3>It's getting expensive, too</h3>
<div class="timeline">
  <div><b>2010</b><br>Harry Brignull coins the name “dark patterns” and starts collecting them. Today he calls them <b>deceptive patterns</b>.</div>
  <div><b>2024: EU, Digital Services Act</b><br>Now fully applies: big platforms mustn't trick people with their design.</div>
  <div><b>2025: USA, Amazon Prime</b><br>A settlement over 2.5 billion dollars. It was about sign-ups people didn't want, and a cancellation that was a maze.</div>
  <div><b>November 2026: EU, Digital Fairness Act</b><br>The proposal is on the table, with a blacklist of ten tricks. It isn't law yet.</div>
</div>
<h3>Kind design</h3>
${dodont(["Leaving is as easy as joining", "The whole price from the start", "“No” is a normal button with a normal word", "Help people to stop: “You're all caught up!”", "Collect only the data you need"], ["Checkmarks that are already set", "Endless scrolling for kids", "Loss aversion as a weapon: “You'll lose your 200-day streak!”", "“Everybody does it”"])}
${quiz([
  { q: "The boss wants the “Cancel” link in light gray at the very bottom. What do you say?", opts: ["OK, it brings money", "“They'll leave angry, tell others, and it might be illegal. Let's ask them why they're leaving instead.”", "“Then at least in size 8”"], ok: 1, why: "Arguments that work: trust, complaints, support costs, law." },
  { q: "“Only 2 cherries left.” A dark pattern?", opts: ["Always", "Only if it isn't true", "Never"], ok: 1, why: "True = useful information. Made up = a lie." },
])}
${recap(["If it only works because people <b>don't notice</b>, it's a trick.", "Leaving is as easy as joining, “no” is as big as “yes”.", "Trust takes years to build, and one trapdoor to lose."])}
${deeper([["deceptive.design: the original collection", "https://www.deceptive.design/"]])}`,
  });

  UX.add({
    id: "systems", part: "pro", level: 3, minutes: 9, short: "Design systems",
    title: "A box of building blocks",
    tag: "Design systems and tokens: solve it once, use it a thousand times.",
    html: () => `
${stage("systems", "Change one token, change it all")}
${eli5(`<p>With LEGO you don't melt plastic for every house. You take <b>bricks</b> that always fit together. A design system is a box of bricks for apps: button, field, card, color. And the <b>building instructions</b> are in the box as well.</p>`, "🧱")}
<h3>From atom to page</h3>
${flow([{ e: "⚛️", t: "Atoms", s: "color, button, label", c: "var(--n-yellow)" }, { e: "🧬", t: "Molecules", s: "label + field + button = search", c: "var(--n-green)" }, { e: "🦠", t: "Organisms", s: "header with logo and search", c: "var(--n-blue)" }, { e: "📐", t: "Template", s: "the layout", c: "var(--n-purple)" }, { e: "📱", t: "Page", s: "with real cherries", c: "var(--n-pink)" }], "“Atomic design”, by Brad Frost. Small parts make up big ones.")}
<h3>Design tokens: decisions with a name</h3>
<p>Don't write <code>#C9185F</code> in 400 places. Write it <b>once</b>, give it a name, and use the name.</p>
${lab("tokens", "Token workshop", "Turn a token, and everything changes along with it")}
${sketch(740, 230, `
  <rect class="ink" x="20" y="76" width="170" height="78" rx="12" fill="#c9185f"/><text x="105" y="108" text-anchor="middle" class="code" style="fill:#fff">pink.600</text><text x="105" y="134" text-anchor="middle" class="code" style="fill:#fff">#C9185F</text>
  <rect class="ink f-yellow" x="282" y="76" width="176" height="78" rx="12"/><text x="370" y="108" text-anchor="middle" class="code on-n">color.action</text><text x="370" y="134" text-anchor="middle" class="small on-n">“things you tap”</text>
  <rect class="ink f-blue" x="550" y="14" width="176" height="54" rx="12"/><text x="638" y="47" text-anchor="middle" class="code on-n">button.background</text><rect class="ink f-blue" x="550" y="88" width="176" height="54" rx="12"/><text x="638" y="121" text-anchor="middle" class="code on-n">link.text</text><rect class="ink f-blue" x="550" y="162" width="176" height="54" rx="12"/><text x="638" y="195" text-anchor="middle" class="code on-n">tab.active</text>
  <path class="ink" marker-end="url(#arr)" d="M190 115H278"/><path class="ink" marker-end="url(#arr)" d="M458 110Q505 100 546 46"/><path class="ink" marker-end="url(#arr)" d="M458 115H546"/><path class="ink" marker-end="url(#arr)" d="M458 120Q505 132 546 186"/>
  <text x="105" y="184" text-anchor="middle" class="small">1. what is it?</text><text x="370" y="184" text-anchor="middle" class="small">2. what's it for?</text>`, "Three layers: <b>the value → its job → where it's used</b>. In dark mode, only the middle one changes.")}
${UX.codeBox(`
  {
    "color": {
      "pink":   { "600": { "$type": "color", "$value": { "colorSpace": "srgb", "components": [0.788, 0.094, 0.373], "hex": "#c9185f" } } },
      "action": { "$type": "color", "$value": "{color.pink.600}" }
    },
    "space": {
      "m": { "$type": "dimension", "$value": { "value": 16, "unit": "px" } }
    }
  }`, { lang: "json", title: "scoops.tokens.json" })}
<p>This format is now a common one: the <b>Design Tokens</b> specification reached its first stable version in October 2025. Design tools and code can both read it.</p>
<h3>What belongs to a component?</h3>
<div class="grid g2"><div class="card"><h4>🧩 Example: button</h4><ul><li>What it looks like, and all its moods ({{ch:ui-color}})</li><li>Sizes and kinds: primary, secondary, quiet</li><li>When to use it, <b>and when not to</b></li><li>How to write the words on it</li><li>Keyboard and screen reader</li><li>Finished code</li></ul></div><div class="card"><h4>📚 Take a peek at the big ones</h4><ul><li><b>Material Design</b> (Google)</li><li><b>Human Interface Guidelines</b> (Apple)</li><li><b>Carbon</b> (IBM), <b>Polaris</b> (Shopify)</li><li><b>GOV.UK Design System</b>: very clear, very accessible, all reasons explained</li></ul><p>All public. Copying the thinking is allowed!</p></div></div>
<h3>Do you need one?</h3>
${table(["You are…", "Then…"], [["alone, with one app", "a page with colors, sizes and buttons is enough. Use a finished library."], ["a small team", "tokens + 10 components. Grow it when something's needed three times."], ["a company with 20 apps", "yes, with a team that takes care of it. A system is a product, not a project."]])}
${dodont(["Start small: color, type, spacing, button, field", "Tokens named by job", "Document the <b>why</b>", "Look after it like a garden"], ["Build 80 components before anybody's used one", "Let everybody build their own button", "Change a token without telling anyone", "Follow the system when it hurts people"])}
${quiz([
  { q: "The brand color changes. How many files do you touch?", opts: ["412", "One: the token", "All with “pink” in the name"], ok: 1, why: "That's the moment when the system has paid for itself." },
  { q: "What's a better token name?", opts: ["<code>color-light-pink-2</code>", "<code>color-action-hover</code>", "<code>color-nice</code>"], ok: 1, why: "If the brand turns blue one day, “light-pink” is a lie. “action-hover” stays true." },
])}
${recap(["Solve it once, reuse it everywhere.", "Tokens: value → job → place.", "Start small, look after it."])}`,
  });

  UX.add({
    id: "teamwork", part: "pro", level: 2, minutes: 7, short: "Teamwork",
    title: "Design is a team sport",
    tag: "Critique, handoff, saying why: how ideas survive the trip from your head into the world.",
    html: () => `
${stage("teamwork", "The bucket chain")}
${eli5(`<p>Do you know the telephone game? “The cat's sleeping in the sun” becomes “The cap is leaking at noon”. 🙃 Between “idea” and “finished app” there are many ears as well. The more you <b>draw together and talk</b>, the less gets lost.</p>`, "📞")}
<h3>Who's who?</h3>
${flips([
  { e: "🧭", t: "Product manager", s: "why & what", c: "var(--n-yellow)", back: "Decides what gets built, and what doesn't. Asks: is it worth it?" },
  { e: "🔬", t: "UX researcher", s: "who & why", c: "var(--n-blue)", back: "Talks with people, and brings the truth home." },
  { e: "📐", t: "UX designer", s: "how it works", c: "var(--n-green)", back: "Flows, structure, prototypes, tests." },
  { e: "🎨", t: "UI designer", s: "how it looks", c: "var(--n-pink)", back: "Colors, type, components. Often one person does UX and UI: “product designer”." },
  { e: "✍️", t: "UX writer", s: "how it speaks", c: "var(--n-orange)", back: "Finds the words: buttons, errors, help." },
  { e: "👩‍💻", t: "Developer", s: "that it works", c: "var(--n-purple)", back: "Makes it real. Knows best what's easy and what's hard. <b>Ask early!</b>" },
])}
<h3>Say it nicely, say it usefully</h3>
${ba({ t: "Feedback", app: "Comments", bad: `<div class="u-tip bad">“I don't like it.”</div><div class="u-tip bad">“Make it pop more!”</div><div class="u-tip bad">“My wife prefers green.”</div><div class="u-tip bad">“Can you make the logo bigger?”</div>`, good: `<div class="u-tip">“What did you want to achieve with this?”</div><div class="u-tip">“I only noticed the price on the third look. Ella could miss it.”</div><div class="u-tip">“The big picture works well: I know at once what it's about.”</div><div class="u-tip">“Have you tried the button at the bottom?”</div>`, why: ["Ask about the goal first", "Say what you <b>noticed</b>, not what you like", "Talk about the users and the goal, not about taste", "Praise counts as feedback, too: then everybody knows what should stay"] })}
<h3>Say the why</h3>
<p>“I made it green because green's pretty” loses every discussion. Use this sentence:</p>
<div class="formula" style="font-family:var(--f-body);font-size:1.1rem">“We did <b>this</b>, because <b>that's what we saw</b>, so that <b>this gets better</b>.”</div>
<p>“We moved the button to the bottom, because four out of five couldn't reach it with one hand, so that ordering takes less than a minute.” Try to argue with that!</p>
<h3>Handing over to the developers</h3>
${UX.checklist("handoff", ["All states: empty, loading, error, full, done", "What happens on a small and on a huge screen", "What happens with very long and very short text", "Tokens instead of numbers: <code>space.m</code>, not “16 or so”", "Order of the keyboard focus, names for the screen reader", "Motion: how long, which easing", "Real words, no lorem ipsum", "And the most important: <b>I've talked to the person who's building it</b>"])}
<h3>Tools</h3>
<div class="grid g3"><div class="card"><h4>✏️ For thinking</h4><p>Paper, pen, sticky notes. A whiteboard, real or online (FigJam, Miro).</p></div><div class="card"><h4>🖥️ For drawing</h4><p><b>Figma</b> is the most common one by far. <b>Penpot</b> is free and open source. Sketch on the Mac.</p></div><div class="card"><h4>🤖 For trying out</h4><p>AI tools that turn a description into a clickable prototype. In a 2026 survey of about 1,500 people by UX Tools, about half of them used an AI assistant every week.</p></div></div>
<p><b>Tools change every few years. Watching people doesn't.</b></p>
${quiz([
  { q: "“The design isn't modern enough.” What do you ask back?", opts: ["“Which colors are modern?”", "“What should people feel or do that they don't right now?”", "Nothing"], ok: 1, why: "Dig out the problem behind the wish. You can solve problems, but not “modern”." },
  { q: "When do you show the design to the developers for the first time?", opts: ["When it's finished", "While you're still scribbling", "After the release"], ok: 1, why: "“That takes five minutes, and that takes five weeks” is something you want to know on day one." },
])}
${recap(["Ask for the goal first, then give feedback.", "Always say the <b>why</b>.", "Show it early, to everybody who's building it with you."])}`,
  });
})();
