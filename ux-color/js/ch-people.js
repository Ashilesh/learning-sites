/* Part 2: Know your people */
(function () {
  const { stage, eli5, comic, flow, seq, sketch, flips, table, quiz, recap, lab, ba, phone, phones, swatches, steps, term, hunt, bars, dodont, deeper } = UX;

  UX.add({
    id: "research", part: "people", level: 1, minutes: 8, short: "User research",
    title: "Ask, watch, listen",
    tag: "User research: find out what people really need. (It's often not what they say.)",
    html: () => `
${stage("research", "What they say, what they do")}
${eli5(`<p>You want to buy your grandma a present. You could <b>guess</b>. You could <b>ask</b> her (“Oh, you shouldn't!”). Or you could <b>watch</b>: she squints at her newspaper every morning. Aha, a reading lamp!</p>`, "🎁")}
<p class="big-q">You are not your user. Neither is your boss.</p>
<h3>Four ways to find things out</h3>
${sketch(720, 400, `
  <path class="ink" d="M360 26V374M40 200H680"/>
  <text x="360" y="18" text-anchor="middle">what people <tspan font-weight="700">do</tspan></text><text x="360" y="394" text-anchor="middle">what people <tspan font-weight="700">say</tspan></text>
  <text x="46" y="190" class="small">a few people, deeply: WHY?</text><text x="674" y="190" text-anchor="end" class="small">many people: HOW MANY?</text>
  <rect class="ink f-yellow" x="70" y="58" width="236" height="96" rx="14"/><text class="on-n" x="188" y="98" text-anchor="middle">👀 Watching</text><text class="on-n small" x="188" y="126" text-anchor="middle">usability test, field visit</text>
  <rect class="ink f-blue" x="412" y="58" width="236" height="96" rx="14"/><text class="on-n" x="530" y="98" text-anchor="middle">📊 Counting</text><text class="on-n small" x="530" y="126" text-anchor="middle">analytics, A/B tests</text>
  <rect class="ink f-pink" x="70" y="244" width="236" height="96" rx="14"/><text class="on-n" x="188" y="284" text-anchor="middle">💬 Talking</text><text class="on-n small" x="188" y="312" text-anchor="middle">interviews, diaries</text>
  <rect class="ink f-green" x="412" y="244" width="236" height="96" rx="14"/><text class="on-n" x="530" y="284" text-anchor="middle">📋 Asking around</text><text class="on-n small" x="530" y="312" text-anchor="middle">surveys, star ratings</text>`, "Numbers tell you <b>what</b> is happening. People tell you <b>why</b>. You need both.")}
<h3>What people say isn't what they do</h3>
${comic([
  { e: "🐧🎤🐘", say: "Do you eat healthily?", t: "Pip asks his customers." },
  { e: "🐘🥗", say: "Of course!", t: "87 of 100 say: “I'd love a broccoli sorbet.”" },
  { e: "🐧🥦🍨", say: "Broccoli sorbet!", t: "Pip makes 40 liters." },
  { e: "🐘🍫🍫", say: "Double chocolate, please.", t: "Nobody was lying. People just know their <b>wishes</b> better than their <b>habits</b>." },
])}
<h3>Ask better questions</h3>
${lab("questions", "Interview Ella", "Which question gets you the best answer?")}
<div class="grid g2">
  <div class="card do"><h4>✅ Good openers</h4><ul><li>“Tell me about the <b>last time</b> you…”</li><li>“Show me how you do that.”</li><li>“Why?” (And once more: “why?”)</li><li>“What was the hardest part?”</li><li>…and then <b>silence</b>. The best bits come after it.</li></ul></div>
  <div class="card dont"><h4>🚫 Better not</h4><ul><li>“Don't you think that…?”</li><li>“Would you use it if…?”</li><li>“How much would you pay?”</li><li>Explaining your app when they get stuck</li><li>Asking only your friends</li></ul></div>
</div>
<h3>From notes to insights</h3>
${UX.stepper({ title: "Sorting the sticky notes (affinity mapping)", steps: [
  { note: "After five talks the wall is full of notes. A mess!", html: `<div class="chips">${["“text is tiny”", "“which cone?”", "“line too long”", "“hands full”", "“no glasses on”", "“what's a SKU?”", "“I'm in a hurry”", "“sun on my screen”"].map((t, i) => `<span class="chip" style="transform:rotate(${((i * 7) % 9) - 4}deg)">${t}</span>`).join("")}</div>` },
  { note: "Push notes together that <b>feel alike</b>. Don't name the piles yet.", html: `<div class="grid g3">${[["“text is tiny”", "“no glasses on”", "“sun on my screen”"], ["“which cone?”", "“what's a SKU?”"], ["“line too long”", "“hands full”", "“I'm in a hurry”"]].map((g, i) => `<div>${g.map((t) => `<span class="chip" style="background:${["var(--n-blue)", "var(--n-pink)", "var(--n-green)"][i]};display:inline-block;margin:2px">${t}</span>`).join("")}</div>`).join("")}</div>` },
  { note: "Now name each pile with a <b>full sentence</b>. These are your insights.", html: `<ol><li><b>People read the app outdoors, without their glasses.</b></li><li><b>They don't know our words.</b></li><li><b>They only have one hand and one minute.</b></li></ol>` },
  { note: "Turn each one into a <b>“How might we…?”</b> Now the ideas can start.", html: `<div class="note"><h4>How might we…</h4><p>…let people order with one thumb, in bright sun, in under a minute?</p></div>` },
] })}
<h3>Play fair</h3>
<p>Tell people what you're doing, ask before you record, keep names out of your notes, and let them stop whenever they like. You're testing the <b>app</b>, not the person.</p>
${quiz([
  { q: "80% leave at the payment page. What do you need to know now, and how do you find out?", opts: ["How many exactly: more statistics", "Why: watch five people pay", "Nothing, just make the button red"], ok: 1, why: "The numbers have done their job: they showed you <b>where</b>. The <b>why</b> comes from people." },
  { q: "How many people do you need to start?", opts: ["About five", "At least 1,000", "None, I know what they want"], ok: 0, why: "For finding problems, five is plenty. (For <i>counting</i> you need many more. See {{ch:testing}}.)" },
])}
${recap(["<b>Watching</b> beats asking.", "Ask about the last time, not about “would you”.", "Numbers say what, people say why."])}`,
  });

  UX.add({
    id: "personas", part: "people", level: 1, minutes: 7, short: "Personas & jobs",
    title: "Who is it for?",
    tag: "Personas, empathy maps and “jobs to be done”: never design for “everybody”.",
    html: () => `
${stage("personas", "Hats for every customer")}
${eli5(`<p>Cook something that <b>everybody in the world</b> likes. You'll end up with plain rice. Now cook for <b>Grandpa, who loves spicy food and has no teeth</b>. Suddenly you know exactly what to do!</p>`, "🍲")}
<h3>Meet Ella on one page</h3>
<div class="card" style="border-top:12px solid var(--vivid)"><div class="grid g3">
  <div class="center"><div style="font-size:5.5rem;line-height:1.1">🐘</div><h4>Ella, 67</h4><p class="hand">“I don't want to learn an app. I want a cherry scoop.”</p></div>
  <div><h4>🎯 Wants</h4><ul><li>Ice cream for the grandkids on Sunday</li><li>No standing in line (her knee!)</li></ul><h4>🚧 Is annoyed by</h4><ul><li>Tiny letters</li><li>Passwords</li></ul></div>
  <div><h4>🌍 Her world</h4><ul><li>An old phone, a big font</li><li>Bright sun, shopping bags</li><li>Pays with her card, never online</li></ul></div>
</div></div>
<p>That's a <b>persona</b>: a made-up person, built from <b>real</b> conversations. In a meeting you no longer say “the user wants…”, but “Would Ella understand that?”</p>
<h3>The empathy map: climb into her head</h3>
${sketch(720, 340, `
  <path class="ink" d="M40 20L300 130M680 20L420 130M40 320L300 210M680 320L420 210"/><circle class="ink f-yellow" cx="360" cy="170" r="72"/><text x="360" y="196" text-anchor="middle" style="font-size:76px">🐘</text>
  <text class="big" x="360" y="36" text-anchor="middle">thinks</text><text x="360" y="66" text-anchor="middle">“I hope I don't break anything.”</text>
  <text class="big" x="40" y="150">hears</text><text x="40" y="178">“Grandma, it's</text><text x="40" y="200">so easy!”</text>
  <text class="big" x="680" y="150" text-anchor="end">sees</text><text x="680" y="178" text-anchor="end">a gray blur</text><text x="680" y="200" text-anchor="end">in the sun</text>
  <text class="big" x="360" y="290" text-anchor="middle">says and does</text><text x="360" y="318" text-anchor="middle">“Lovely app!” … and calls her nephew.</text>`, "Look for the <b>gaps</b>: she says one thing and does another. That's where the good ideas live.")}
<h3>People hire things to do a job</h3>
<p>Nobody wants a drill. They want a <b>hole in the wall</b>. Actually, they want the <b>picture</b> to hang. This way of thinking is called <b>jobs to be done</b>.</p>
${flow([{ e: "🕒", t: "When…", s: "the grandkids are coming in 20 minutes", c: "var(--n-yellow)" }, { e: "💭", t: "I want to…", s: "have four scoops ready without waiting", c: "var(--n-pink)" }, { e: "🎉", t: "so that…", s: "I'm the best grandma in the world", c: "var(--n-green)" }], "Ice cream is only the tool. The job is being the best grandma.")}
<h3>Don't forget the edges</h3>
<p>Design for the people at the edge, and the middle gets a better product too.</p>
<div class="pics s">
  <div><div class="p">🧑‍🦽🧳👶</div><div class="b"><h4>Ramps</h4>Made for wheelchairs. Used by strollers, suitcases and skateboards.</div></div>
  <div><div class="p">📺💬</div><div class="b"><h4>Captions</h4>Made for deaf people. Used on every noisy train.</div></div>
  <div><div class="p">🥕🔪</div><div class="b"><h4>Fat handles</h4>A peeler made for hands with arthritis. Now everybody wants one.</div></div>
</div>
${dodont(["Build personas from real research", "Keep it to 3 to 5 of them", "Add one who finds it hard", "Hang them where everybody can see them"], ["Invent one in a meeting", "Fill it with stuff that doesn't matter (“likes jazz”)", "Use clichés about age, gender or country", "Make one and put it in a drawer"])}
${quiz([
  { q: "“Our app is for everyone between 8 and 88.” What's the problem?", opts: ["The numbers are wrong", "If it's for everyone, you can't decide anything", "8-year-olds have no phone"], ok: 1, why: "Choosing <b>one</b> main person helps you decide. The others usually come along anyway." },
  { q: "What's Ella's “job to be done”?", opts: ["Use an app", "Buy a cherry scoop", "Surprise the grandkids without pain in her knee"], ok: 2, why: "Keep asking “what for?” until it's about life, and not about your product." },
])}
${recap(["A <b>persona</b> gives the user a face.", "People don't buy things. They <b>hire</b> them for a job.", "Design for the edges, and everybody wins."])}`,
  });

  UX.add({
    id: "journeys", part: "people", level: 2, minutes: 7, short: "Journeys & flows",
    title: "The journey",
    tag: "Journey maps, storyboards and user flows: the app is only one part of the trip.",
    html: () => `
${stage("journeys", "Ella's roller coaster")}
${eli5(`<p>A trip to the zoo isn't only the lions. It's also the traffic jam, the line at the gate, the ice cream that fell on the ground, and the song on the way home. What will you tell your friends about? <b>The best moment, the worst moment, and the end.</b></p>`, "🦁")}
<h3>Ella's mood, step by step</h3>
${lab("journey", "Repair the journey", "The line shows Ella's mood. Where would you start?")}
<h3>A storyboard: your idea as a comic</h3>
${comic([
  { e: "🐘🛍️☀️", say: "So hot!", t: "Ella is standing in the sun, both hands full." },
  { e: "📱👍", say: "One thumb!", t: "She opens Scoops. “The usual?” Yes!" },
  { e: "🐧🍨⏲️", say: "4 minutes…", t: "Pip scoops. The app counts down." },
  { e: "🐘🍒👧👦", say: "Grandma!!!", t: "It's ready when she walks in. No line." },
])}
<p>Four pictures, and everybody in the team sees the same thing. Nobody can do that with a 20-page document.</p>
<h3>The user flow: every path through the app</h3>
${sketch(760, 330, `
  <rect class="ink f-green" x="20" y="128" width="104" height="58" rx="28"/><text class="on-n" x="72" y="163" text-anchor="middle">Open</text>
  <rect class="ink f-blue" x="168" y="128" width="122" height="58" rx="10"/><text class="on-n" x="229" y="163" text-anchor="middle">🍨 Choose</text>
  <path class="ink f-yellow" d="M400 102L470 157L400 212L330 157z"/><text class="on-n small" x="400" y="154" text-anchor="middle">in</text><text class="on-n small" x="400" y="172" text-anchor="middle">stock?</text>
  <rect class="ink f-blue" x="512" y="128" width="100" height="58" rx="10"/><text class="on-n" x="562" y="163" text-anchor="middle">💳 Pay</text>
  <rect class="ink f-green" x="650" y="128" width="96" height="58" rx="28"/><text class="on-n" x="698" y="163" text-anchor="middle">🎉 Done</text>
  <rect class="ink f-pink" x="310" y="256" width="180" height="54" rx="10"/><text class="on-n" x="400" y="289" text-anchor="middle">“How about 🍓?”</text>
  <rect class="ink f-red" x="496" y="28" width="132" height="54" rx="10"/><text class="on-n" x="562" y="61" text-anchor="middle">card failed</text>
  <path class="ink" marker-end="url(#arr)" d="M124 157H164"/><path class="ink" marker-end="url(#arr)" d="M290 157H326"/><path class="ink" marker-end="url(#arr)" d="M470 157H508"/><path class="ink" marker-end="url(#arr)" d="M612 157H646"/>
  <path class="ink s-red" marker-end="url(#arr)" d="M400 212V252"/><path class="ink" marker-end="url(#arr)" d="M310 283H229V190"/><path class="ink s-red" marker-end="url(#arr)" d="M562 128V86"/><path class="ink" marker-end="url(#arr)" d="M496 55H470Q440 60 452 110"/>
  <text x="488" y="146" class="small">yes</text><text x="408" y="238" class="small">no</text>`, "Boxes are screens, diamonds are questions. Beginners draw the sunny path. Pros also draw the <b>rainy</b> ones: sold out, no signal, card failed.")}
<h3>Behind the curtain: the service blueprint</h3>
${table(["", "🚶 Arrives", "📱 Orders", "⏳ Waits", "🍦 Gets it"], [
  ["<b>Ella does</b>", "looks for the door", "taps “Order”", "sits down", "eats!"],
  ["<b>She sees</b>", "a sign", "the app", "“3 minutes”", "Pip's smile"],
  ["<b>Behind the scenes</b>", "cleaning", "a printer rattles", "Pip scoops", "cup with her name"],
  ["<b>Systems</b>", "", "payment, stock", "timer", "loyalty stamp"],
])}
<p>When the printer runs out of paper, the app breaks for Ella, although not one pixel is wrong.</p>
${term([["Touchpoint", "Every place where she meets you: poster, app, door, cup, bill.", "var(--n-blue)"], ["Pain point", "Where it hurts.", "var(--n-red)"], ["Happy path", "When everything goes right.", "var(--n-green)"], ["Edge case", "Rare, but it happens: 40 scoops, no internet, a name with 31 letters.", "var(--n-orange)"], ["Friction", "Everything that slows people down. Sometimes a little is good: “Really delete?”", "var(--n-yellow)"]])}
${quiz([
  { q: "The journey has a happy start, a deep valley at paying, and an OK end. What do you fix first?", opts: ["Make the start even happier", "The valley", "Add a new feature"], ok: 1, why: "People leave in the valleys. And they remember them." },
  { q: "Which path do beginners forget to draw?", opts: ["The happy path", "What happens when something goes wrong", "The logo"], ok: 1, why: "Empty, loading, error, offline, sold out: most screens people swear at are from here." },
])}
${recap(["The app is only <b>one part</b> of the trip.", "Fix the deepest valley first, then make the end nice.", "Draw the rainy paths too."])}`,
  });

  UX.add({
    id: "brain", part: "people", level: 2, minutes: 9, short: "How brains work",
    title: "How brains work (a little)",
    tag: "Lazy, forgetful, and half blind. Wonderful! Design for that brain, and people will love you.",
    html: () => `
${stage("brain", "The tiny desk in your head")}
${eli5(`<p>Inside your head there's a <b>tiny desk</b>. Only about <b>four things</b> fit on it. If somebody puts down a fifth one, something falls off. Good design keeps the desk tidy.</p>`, "🧠")}
<h3>The tiny desk: working memory</h3>
${lab("memory", "How many digits fit in your head?", "One long number, then the same in little groups.")}
<h3>Two brains in one head</h3>
<div class="vs">
  <div class="card c-top" style="border-top-color:var(--n-green)"><span class="e">🐇</span><h4>Fast brain</h4><p>Automatic, effortless, always on. Reads faces, catches balls, taps the big button.</p><p class="hand">2 + 2 = …</p></div>
  <div class="mid">/</div>
  <div class="card c-top" style="border-top-color:var(--n-orange)"><span class="e">🐢</span><h4>Slow brain</h4><p>Careful, clever, quickly tired. Does taxes and reads the small print. It would rather be asleep.</p><p class="hand">17 × 24 = …</p></div>
</div>
<p>(The psychologist Daniel Kahneman made these two famous as <i>System 1</i> and <i>System 2</i>.) <b>Design for the rabbit.</b> Wake up the turtle only when it matters, for example before “Delete everything”.</p>
<h3>People don't read. They scan.</h3>
${phones([
  { t: "heat map", h: `<div style="position:absolute;inset:0;background:radial-gradient(ellipse 150px 46px at 34% 10%,rgba(255,40,40,.65),transparent),radial-gradient(ellipse 120px 40px at 28% 33%,rgba(255,130,0,.6),transparent),radial-gradient(ellipse 46px 190px at 8% 48%,rgba(255,200,0,.6),transparent)"></div><div class="u-h" style="position:relative">Our story and everything about ice</div><p style="position:relative">Ice cream has been made here since the year when the old mill burned down and the</p><p style="position:relative">Later the family bought a machine which could do what nobody had thought</p><p style="position:relative">Today we make 24 flavors and a special one on Sundays only</p>`, cap: "Long text: eyes jump across the top, a bit lower, then down the left side. It's called the <b>F-pattern</b>." },
  { t: "scannable", ok: true, h: `<div class="u-h">Our ice cream</div><p>🥛 <b>Fresh milk</b><br><span class="u-s">from the farm next door</span></p><p>🍓 <b>24 flavors</b><br><span class="u-s">one new every Sunday</span></p><p>🌱 <b>9 are vegan</b><br><span class="u-s">look for the green leaf</span></p>`, cap: "Headings, bold words, short lines. Now scanning is enough." },
])}
<h3>Right in front of your eyes: inattentional blindness</h3>
<p>In a famous experiment (1999), people counted basketball passes in a video. A person in a <b>gorilla suit</b> walked right through the scene. About <b>half of them never saw it</b>! So if your hint sits where nobody's looking, it doesn't exist. And if it looks like an ad, people skip it on purpose (<b>banner blindness</b>).</p>
<h3>Recognizing is easier than remembering</h3>
${ba({ t: "Type it, or pick it?", bad: `<div class="u-h">Flavor</div><div class="u-in ph0">Type the exact name</div><p class="u-e">“Cherri” not found.</p><p class="u-s">What was it called again? Cherry dream? Sour cherry? Cherry no. 2?</p>`, good: `<div class="u-h">Flavor</div><div class="u-in foc">che</div><div class="u-card ln">🍒 <b>Che</b>rry dream</div><div class="u-card ln">🍫 Cho<b>c</b>olate c<b>he</b>rry</div><p class="u-s">You had this last time:</p><span class="u-chip on">🍒 Cherry dream</span>`, why: ["Show options instead of an empty box", "Forgive typing mistakes", "Remember for them: last order, saved address"] })}
<h3>The picture in their head: mental models</h3>
${sketch(720, 220, `
  <circle class="ink f-blue" cx="130" cy="100" r="78"/><text class="on-n" x="130" y="92" text-anchor="middle">what Pip</text><text class="on-n" x="130" y="116" text-anchor="middle">built</text>
  <circle class="ink f-pink" cx="590" cy="100" r="78"/><text class="on-n" x="590" y="92" text-anchor="middle">what Ella</text><text class="on-n" x="590" y="116" text-anchor="middle">thinks it is</text>
  <path class="ink" marker-end="url(#arr)" d="M214 100H290"/><path class="ink" marker-end="url(#arr)" d="M506 100H432"/><rect class="ink f-yellow" x="296" y="58" width="130" height="84" rx="14"/><text class="on-n" x="361" y="106" text-anchor="middle">📱 the screen</text>
  <text x="360" y="204" text-anchor="middle">The screen is the only place where the two can meet.</text>`, "That's why the trash can looks like a trash can, and the basket like a basket: people bring their world with them.")}
<h3>Little traps in our heads</h3>
${flips([
  { e: "⚓", t: "Anchoring", c: "var(--n-yellow)", back: "<p>The first number sticks. If “9.90” stands at the top, 6.90 feels cheap.</p>" },
  { e: "🐑", t: "Social proof", c: "var(--n-green)", back: "<p>We do what others do. “Most popular” helps undecided people. <b>Only if it's true!</b></p>" },
  { e: "💔", t: "Loss aversion", c: "var(--n-pink)", back: "<p>Losing 5 hurts more than winning 5 feels good.</p>" },
  { e: "📌", t: "Default effect", c: "var(--n-blue)", back: "<p>Most people leave a setting as it is. So choose a default that's good for <b>them</b>.</p>" },
  { e: "🖼️", t: "Framing", c: "var(--n-orange)", back: "<p>“90% fat-free” sounds better than “10% fat”. It's the same ice cream.</p>" },
  { e: "🪞", t: "Confirmation bias", c: "var(--n-purple)", back: "<p>This one is <b>yours</b>: you only see what proves your idea right. The cure is testing.</p>" },
])}
<p class="muted">You can help with these, or you can cheat with them. Where's the line? → {{ch:ethics}}</p>
${quiz([
  { q: "Ella has to write down a code on page 1 and type it in on page 3. Why is that bad?", opts: ["Codes are ugly", "It fills up her tiny desk", "Page 2 gets lonely"], ok: 1, why: "Computers are brilliant at remembering, and people aren't. So let the computer carry the code." },
  { q: "Which phone number is easiest to remember?", opts: ["05551234567", "0555 123 45 67", "0 5 5 5 1 2 3 4 5 6 7"], ok: 1, why: "That's <b>chunking</b>: four packets instead of eleven digits." },
])}
${recap(["Only about <b>four things</b> fit in working memory.", "People <b>scan</b>. Headings and bold words are their stepping stones.", "Show, don't ask them to remember.", "People arrive with a picture in their head. Match it."])}`,
  });

  UX.add({
    id: "fitts-hick", part: "people", level: 2, minutes: 7, short: "Fitts & Hick",
    title: "Two laws you can feel in your finger",
    tag: "Fitts: big and close is fast. Hick: more choice is slower. Try both, with a stopwatch.",
    html: () => `
${stage("fitts-hick", "Ring toss, the Fitts way")}
${eli5(`<p>Throw a ball into a <b>big bucket right in front of you</b>. Easy! Now into a <b>teacup at the other end of the room</b>. That's Fitts's law. And Hick's law? Stand in front of 3 kinds of candy, and then in front of 300.</p>`, "🪣")}
<h3>Fitts's law (1954)</h3>
${lab("fitts", "Catch the target", "8 small ones far away, then 8 big ones nearby.")}
${sketch(720, 200, `
  <text x="70" y="126" text-anchor="middle" style="font-size:56px">👆</text><circle class="ink f-red" cx="620" cy="104" r="14"/><path class="dash" marker-end="url(#arr)" d="M112 92H594"/><text x="350" y="76" text-anchor="middle">far + small = slow and shaky</text>
  <circle class="ink f-green" cx="210" cy="160" r="34" opacity=".95"/><path class="ink s-green" marker-end="url(#arr)" d="M104 132L172 152"/><text x="262" y="168">near + big = quick</text>`, "How long it takes depends mainly on two things: the <b>distance</b> and the <b>size</b>.")}
<div class="pics">
  <div><div class="p"><svg viewBox="0 0 200 120"><rect x="60" y="4" width="80" height="112" rx="12" fill="#fff" stroke="#1d1830" stroke-width="4"/><rect x="68" y="84" width="64" height="22" rx="8" fill="#2f5bea"/></svg></div><div class="b"><h4>Make it big</h4>The most important button gets the full width.</div></div>
  <div><div class="p"><svg viewBox="0 0 200 120"><rect x="20" y="10" width="160" height="100" rx="10" fill="#fff" stroke="#1d1830" stroke-width="4"/><circle cx="32" cy="22" r="11" fill="#ff5f6d"/><path d="M96 70L40 30" stroke="#1d1830" stroke-width="3" stroke-dasharray="5 5"/></svg></div><div class="b"><h4>Use the corners</h4>With a mouse, a screen corner is endlessly big: you can't overshoot.</div></div>
  <div><div class="p"><svg viewBox="0 0 200 120"><rect x="30" y="18" width="62" height="32" rx="8" fill="#2f5bea"/><rect x="104" y="18" width="62" height="32" rx="8" fill="#fff" stroke="#2f5bea" stroke-width="3"/><rect x="68" y="84" width="62" height="28" rx="8" fill="#fff" stroke="#c8283a" stroke-width="3"/><path d="M99 54v24" stroke="#1d1830" stroke-width="2" stroke-dasharray="4 4"/></svg></div><div class="b"><h4>Keep danger away</h4>“Delete” stays far from “Save”. Here, slow is good!</div></div>
</div>
<h3>Hick's law (1952)</h3>
${lab("hick", "Find the flavor", "3, 9 or 24 flavors. And 24 sorted ones.")}
<div class="vs">
  <div>${phone(`<div class="u-h">Menu</div><div class="u-row l w">${["Cherry", "Mango", "Cup S", "Lemon", "Cone", "Nuts", "Cup L", "Fig", "Sauce", "Plum", "Mint", "Cup M", "Lime", "Cream", "Melon"].map((x) => `<span class="u-chip">${x}</span>`).join("")}</div>`, { t: "15 at once", cls: "low" })}</div>
  <div class="mid">→</div>
  <div>${phone(`<div class="u-row"><b>1. Flavor</b><span class="u-s">step 1 of 3</span></div><div class="u-grid"><span class="u-chip">🍒 Cherry</span><span class="u-chip">🥭 Mango</span><span class="u-chip">🍋 Lemon</span><span class="u-chip">🌿 Mint</span></div><span class="u-btn ter">Show all 24</span>`, { t: "4, then more", cls: "low" })}</div>
</div>
<p><b>Careful:</b> Hick's law isn't “never more than 7 things”. People who know what they want find it quickly in a long, <b>sorted</b> list. It's the unsorted mess that hurts.</p>
${dodont(["Suggest something: “Most people take…”", "Split big decisions into small steps", "Sort and group long lists", "Make the main button big"], ["Show 15 equal buttons", "Hide everything behind one “…”", "Make links as small as ants", "Put Delete next to Save"])}
${quiz([
  { q: "A “Close ✕” is 12 pixels wide and up in the corner of a phone. Which law is it breaking?", opts: ["Fitts", "Hick", "Both are happy"], ok: 0, row: true, why: "Small and far from the thumb: slow and full of misses." },
  { q: "Pip offers 40 toppings in no order at all. Which law?", opts: ["Fitts", "Hick", "Neither"], ok: 1, row: true, why: "Deciding takes longer with every extra option. Group them: sauces, nuts, fruit." },
])}
${recap(["<b>Fitts</b>: big and near is fast. Small and far is slow.", "<b>Hick</b>: more options, more time to decide.", "Turn both around to <b>slow people down</b> before something dangerous."])}`,
  });

  UX.add({
    id: "laws", part: "people", level: 2, minutes: 8, short: "Laws of UX",
    title: "More laws of UX, in pictures",
    tag: "Jakob, Von Restorff, Peak-end, Zeigarnik and friends. Little rules with funny names.",
    html: () => `
${stage("laws", "The odd one out")}
${eli5(`<p>If you always put your shoes by the door, you'll look for them there, even in somebody else's house. Brains love habits. These “laws” are habits that nearly every brain has.</p>`, "👟")}
<p>They aren't laws of nature, more like good rules of thumb. But they save you a lot of trouble.</p>
<div class="pics">
  <div><div class="p" style="--pbg:#e3ecff"><svg viewBox="0 0 200 110">${[0, 1, 2].map((i) => `<rect x="${14 + i * 62}" y="14" width="48" height="82" rx="8" fill="#fff" stroke="#1d1830" stroke-width="3"/><text x="${50 + i * 62}" y="32" text-anchor="middle" style="font-size:14px">🛒</text>`).join("")}</svg></div><div class="b"><h4>🏠 Jakob's law</h4>People spend most of their time in <b>other</b> apps. Put the basket where the others put it.</div></div>
  <div><div class="p" style="--pbg:#fff3c4"><svg viewBox="0 0 200 110">${[0, 1, 2, 3, 4].map((i) => `<circle cx="${28 + i * 36}" cy="55" r="${i === 3 ? 20 : 13}" fill="${i === 3 ? "#e6397f" : "#b0aebf"}"/>`).join("")}</svg></div><div class="b"><h4>🎈 Von Restorff effect</h4>The odd one out gets remembered. But only if it's <b>one</b>!</div></div>
  <div><div class="p" style="--pbg:#ffe1ea"><svg viewBox="0 0 200 110"><path d="M10 80C40 80 50 20 80 20S110 78 140 76 170 40 190 34" fill="none" stroke="#1d1830" stroke-width="4"/><circle cx="80" cy="20" r="9" fill="#ffc915" stroke="#1d1830" stroke-width="3"/><circle cx="188" cy="34" r="9" fill="#ffc915" stroke="#1d1830" stroke-width="3"/></svg></div><div class="b"><h4>🎢 Peak-end rule</h4>People remember the strongest moment and the <b>end</b>. So make “Thank you” lovely.</div></div>
  <div><div class="p" style="--pbg:#dff7e4"><svg viewBox="0 0 200 110"><rect x="16" y="42" width="168" height="26" rx="13" fill="#fff" stroke="#1d1830" stroke-width="3"/><rect x="19" y="45" width="122" height="20" rx="10" fill="#14ad6c"/><text x="100" y="94" text-anchor="middle" style="fill:#1d1830">8 of 10 stamps</text></svg></div><div class="b"><h4>🏁 Goal gradient</h4>The closer the finish line, the faster we run. Show progress!</div></div>
  <div><div class="p" style="--pbg:#efe6ff"><svg viewBox="0 0 200 110"><circle cx="100" cy="55" r="38" fill="none" stroke="#d5cdf0" stroke-width="13"/><circle cx="100" cy="55" r="38" fill="none" stroke="#7d3cf8" stroke-width="13" stroke-dasharray="190 300" transform="rotate(-90 100 55)"/><text x="100" y="62" text-anchor="middle" style="fill:#1d1830;font-size:19px">80%</text></svg></div><div class="b"><h4>🧩 Zeigarnik effect</h4>Unfinished things won't let go of us. “Your basket is still waiting.”</div></div>
  <div><div class="p" style="--pbg:#ffe8cf"><svg viewBox="0 0 200 110">${["🍎", "🥖", "🧀", "🥚", "🧂", "🍇", "🥛"].map((e, i) => `<text x="${18 + i * 24}" y="62" style="font-size:${i === 0 || i === 6 ? 28 : 18}px;opacity:${i === 0 || i === 6 ? 1 : 0.35}">${e}</text>`).join("")}</svg></div><div class="b"><h4>📋 Serial position</h4>We remember the <b>first</b> and the <b>last</b> thing in a list. The middle goes foggy.</div></div>
  <div><div class="p" style="--pbg:#d9f4f2"><svg viewBox="0 0 200 110"><text x="40" y="70" style="font-size:44px">😖</text><path d="M92 55h28" stroke="#1d1830" stroke-width="4" marker-end="url(#arr)"/><text x="128" y="70" style="font-size:44px">🤖</text></svg></div><div class="b"><h4>⚖️ Tesler's law</h4>Some difficulty never goes away. Somebody has to carry it. Let it be the <b>computer</b>.</div></div>
  <div><div class="p" style="--pbg:#ffe3e4"><svg viewBox="0 0 200 110"><text x="100" y="52" text-anchor="middle" style="fill:#1d1830;font-size:30px;font-weight:700">0.4 s</text><text x="100" y="86" text-anchor="middle" style="fill:#1d1830">👆⚡📱⚡👆⚡📱</text></svg></div><div class="b"><h4>⚡ Doherty threshold</h4>If the answer comes in under 0.4 seconds, people get into a flow.</div></div>
  <div><div class="p" style="--pbg:#f7f3c4"><svg viewBox="0 0 200 110"><rect x="16" y="20" width="34" height="76" fill="#e6397f" stroke="#1d1830" stroke-width="3"/>${[1, 2, 3, 4, 5].map((i) => `<rect x="${32 + i * 26}" y="${88 - 20 / i}" width="20" height="${8 + 20 / i}" fill="#cfcdda" stroke="#1d1830" stroke-width="2"/>`).join("")}</svg></div><div class="b"><h4>📊 Pareto (80/20)</h4>Most people use only a few of the features. Polish <b>those</b>.</div></div>
  <div><div class="p" style="--pbg:#e7f0d8"><svg viewBox="0 0 200 110"><path d="M18 30h60M18 46h50M18 62h60" stroke="#8d8aa0" stroke-width="5"/><path d="M94 46h24" stroke="#1d1830" stroke-width="4" marker-end="url(#arr)"/><rect x="132" y="28" width="52" height="36" rx="6" fill="#fff" stroke="#1d1830" stroke-width="3"/><text x="158" y="52" text-anchor="middle" style="fill:#1d1830">✓</text><text x="100" y="94" text-anchor="middle" style="fill:#1d1830">0170-555 / 0170 555 / +49…</text></svg></div><div class="b"><h4>🤗 Postel's law</h4>Be generous with what you accept, and strict with what you send.</div></div>
  <div><div class="p" style="--pbg:#fff">✨🙂</div><div class="b"><h4>💅 Aesthetic-usability</h4>Pretty things <b>feel</b> easier, and people forgive small mistakes. (So don't be fooled in tests!)</div></div>
  <div><div class="p" style="--pbg:#e4e4ee">🪒</div><div class="b"><h4>🪒 Occam's razor</h4>Two solutions, equally good? Take the <b>simpler</b> one.</div></div>
</div>
<h3>Laws at work in one screen</h3>
${phones([{ t: "Scoops", ok: true, h: `<div class="u-row"><b>Scoops</b><span>🛒</span></div><div class="u-card"><b>Loyalty card: 8 of 10</b><div style="height:12px;border-radius:9px;background:linear-gradient(90deg,#14ad6c 80%,#d5d7e4 80%)"></div><span class="u-s">Two more, and one is free!</span></div><div class="u-card ln">🍒 Cherry dream</div><div class="u-card ln" style="border:3px solid #c9185f">🥭 Mango moon <span class="u-chip on" style="--u-a:#c9185f">New</span></div><div class="u-card ln">🍋 Lemon laugh</div><span class="u-btn">The usual: 🍒 in a cup</span>`, cap: "🏠 basket at the top right · 🏁 progress · 🎈 one thing stands out · 🪒 the usual with one tap" }])}
${quiz([
  { q: "Pip marks 9 of 10 flavors as “NEW!”. What happens?", opts: ["All nine stand out", "Only the tenth stands out", "People buy more"], ok: 1, why: "Von Restorff: only the <b>different</b> one pops out. If everything is special, nothing is." },
  { q: "Who should work out the tax, Ella or the app? And which law says so?", opts: ["Ella, by Hick", "The app, by Tesler", "The app, by Zeigarnik"], ok: 1, why: "The difficulty has to go somewhere. Computers like sums." },
])}
${recap(["Stick to habits (<b>Jakob</b>), and break them once, on purpose (<b>Von Restorff</b>).", "End on a high note (<b>Peak-end</b>).", "Let the computer do the hard part (<b>Tesler</b>)."])}`,
  });

  UX.add({
    id: "emotion", part: "people", level: 2, minutes: 6, short: "Emotion & delight",
    title: "Make them smile",
    tag: "Three levels of feeling, the Kano model, and why delight can't replace a working button.",
    html: () => `
${stage("emotion", "The Kano springs")}
${eli5(`<p>A birthday party. There have to be <b>chairs</b> (nobody claps for them, but try it without!). More <b>cake</b> is better. And then somebody brings a <b>real pony</b>. Chairs, cake, pony: that's the whole chapter.</p>`, "🎂")}
<h3>Three levels of feeling (Don Norman)</h3>
${flow([{ e: "😍", t: "First look", s: "“Ooh, pretty!” Decided in a blink, with colors and shapes.", c: "var(--n-pink)" }, { e: "👍", t: "Using it", s: "“It just works.” The joy of things that run smoothly.", c: "var(--n-blue)" }, { e: "💭", t: "Thinking back", s: "“That's so me.” You tell your friends about it.", c: "var(--n-yellow)" }], "Visceral, behavioral, reflective. The best products get all three.")}
<h3>Chairs, cake and a pony: the Kano model</h3>
${sketch(720, 360, `
  <path class="ink" marker-end="url(#arr)" d="M60 190H690"/><path class="ink" marker-end="url(#arr)" d="M360 340V24"/>
  <text x="686" y="218" text-anchor="end" class="small">well done →</text><text x="66" y="218" class="small">← missing</text><text x="372" y="34" class="small">😍 happy</text><text x="372" y="338" class="small">😡 angry</text>
  <path class="ink s-red" d="M90 330C210 226 330 200 670 196"/><path class="ink s-blue" d="M110 318L620 56"/><path class="ink s-green" d="M60 184C300 180 400 150 560 34"/>
  <text x="130" y="262">🪑 must-haves</text><text x="556" y="118">🍰 the more, the better</text><text x="396" y="62">🐴 surprises</text>`, "Must-haves only make people angry when they're missing. Surprises only make people happy. And after a few years, every pony turns into a chair.")}
${UX.tabs([
  { label: "🪑 Must-have", html: "<p>It doesn't crash. The price is right. Paying works. <b>Do these first.</b> No confetti can make up for a lost order.</p>" },
  { label: "🍰 The more, the better", html: "<p>Speed. Battery life. Number of flavors. People compare these.</p>" },
  { label: "🐴 Surprise", html: "<p>Your name on the cup. A penguin that waves when your ice cream is ready. Cheap to make, and people talk about it.</p>" },
  { label: "🤷 Nobody cares", html: "<p>An animated logo. A letter from the boss. <b>Leave it out.</b></p>" },
])}
<h3>Tiny moments, big smiles</h3>
${phones([
  { t: "empty", h: `<span class="u-sp"></span><div class="u-c" style="font-size:4.4rem;line-height:1">🐧💤</div><div class="u-h u-c">No orders yet</div><p class="u-c u-s">Pip is taking a nap. Wake him up?</p><span class="u-btn">Order the first scoop</span><span class="u-sp"></span>`, cap: "An empty page with a little character" },
  { t: "waiting", h: `<span class="u-sp"></span><div class="u-c" style="font-size:4rem;line-height:1">🍨⬅️🥄🐧</div><div class="u-h u-c">2 minutes to go</div><p class="u-c">Pip is putting the cherry on top.</p><div style="height:14px;border-radius:9px;background:linear-gradient(90deg,#c9185f 70%,#f0dfe6 70%)"></div><span class="u-sp"></span>`, cap: "Waiting with a story" },
  { t: "done", h: `<span class="u-sp"></span><div class="u-c" style="font-size:4.4rem;line-height:1">🎉🍒</div><div class="u-h u-c">Enjoy it, Ella!</div><p class="u-c">Stamp 9 of 10. Next time it's on us… almost.</p><span class="u-btn sec">See you soon</span><span class="u-sp"></span>`, cap: "A happy end (peak-end!)" },
])}
<h3>Trust grows slowly and breaks quickly</h3>
<div class="grid g2"><div class="card do"><h4>🌱 Builds trust</h4><ul><li>Real prices right from the start</li><li>“We'll only use your number for this order.”</li><li>Same look everywhere</li><li>Saying sorry properly</li></ul></div><div class="card dont"><h4>💔 Breaks trust</h4><ul><li>Surprise fees on the last page</li><li>“Fill in your birthday” with no reason given</li><li>Typos and broken pictures</li><li>A joke when the money has gone missing</li></ul></div></div>
${quiz([
  { q: "The app sometimes loses orders. Pip wants to add a dancing penguin. Good idea?", opts: ["Yes, people will forgive everything", "First the chairs, then the pony", "Two penguins!"], ok: 1, why: "Surprises only count once the must-haves work." },
  { q: "Ten years ago, “order on your phone” was a pony. And today?", opts: ["Still a pony", "It has become a chair", "It's gone"], ok: 1, why: "That's how it goes with delight: people get used to it and expect it." },
])}
${recap(["Feelings have three levels: <b>look, use, memory</b>.", "Must-haves first, then performance, then surprises.", "Trust is the feeling that matters most."])}`,
  });
})();
