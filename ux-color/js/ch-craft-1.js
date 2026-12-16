/* Part 6: Details people feel (1/2) */
(function () {
  const { stage, eli5, comic, flow, seq, sketch, flips, table, quiz, recap, lab, ba, phone, phones, swatches, steps, term, hunt, bars, dodont, deeper } = UX;

  UX.add({
    id: "buttons", part: "craft", level: 1, minutes: 7, short: "Buttons",
    title: "The perfect button",
    tag: "Size, shape, words, order. The smallest thing with the biggest effect.",
    html: () => `
${stage("buttons", "The button factory")}
${eli5(`<p>An elevator button is just right: it's as big as your finger, it lights up when you press it, and there's a <b>3</b> on it, not “Submit floor request”.</p>`, "🛗")}
${lab("button", "The button workshop", "Build a button that Ella hits and understands")}
<h3>The three loudnesses</h3>
<div class="grid g3">
  <div class="card center"><p style="margin:8px 0 14px"><span style="display:inline-flex;align-items:center;min-height:48px;padding:0 24px;border-radius:12px;background:#c9185f;color:#fff;font-weight:700">Order now</span></p><b>Primary</b><br>The one thing you should do here. <b>One per screen.</b></div>
  <div class="card center"><p style="margin:8px 0 14px"><span style="display:inline-flex;align-items:center;min-height:48px;padding:0 24px;border-radius:12px;border:2.5px solid currentColor;font-weight:700">Keep shopping</span></p><b>Secondary</b><br>Also possible, but quieter.</div>
  <div class="card center"><p style="margin:8px 0 14px"><span style="display:inline-flex;align-items:center;min-height:48px;padding:0 10px;font-weight:700;text-decoration:underline">No, thanks</span></p><b>Tertiary</b><br>A whisper. Still 44 px high to the touch!</div>
</div>
<h3>Say what happens</h3>
${table(["🚫 Vague", "✅ Clear", "Why"], [["Submit", "Order for 7.30", "you know what it costs"], ["OK / Cancel", "Delete photo / Keep photo", "you understand it without reading the text above"], ["Click here", "See all flavors", "also works when read aloud"], ["Next", "Next: payment", "no surprise"], ["Yes", "Yes, remind me", "yes to what?"]])}
<p><b>The trick:</b> a button completes the sentence <i>“I want to …”</i>. “I want to submit”? Nobody says that.</p>
<h3>Danger needs distance</h3>
${ba({ t: "Delete the cake?", bad: `<div class="u-h">Are you sure?</div><p class="u-p">Do you not want to keep your cake?</p><div class="u-row"><span class="u-btn" style="--u-a:#2f5bea">Yes</span><span class="u-btn" style="--u-a:#2f5bea">No</span></div>`, good: `<div class="u-h">Delete “Cherry tower”?</div><p class="u-p">You can bring it back for 30 days.</p><span class="u-btn" style="--u-a:#2f5bea">Keep cake</span><span class="u-btn sec" style="color:#b3202f">🗑 Delete cake</span>`, why: ["The question has no “not” in it. Double negatives make heads smoke", "The buttons say what they do", "The consequence is stated, and it can be undone"] })}
<p>Even better than “Are you sure?”: just do it, and offer <b>Undo</b>. We've all got used to clicking away questions like that anyway.</p>
<h3>Big enough for thumbs</h3>
${sketch(720, 210, `
  <rect class="ink f-red" x="60" y="60" width="26" height="26" rx="5"/><circle cx="73" cy="73" r="38" fill="none" class="s-accent" stroke-dasharray="7 6" stroke-width="3"/><text x="73" y="140" text-anchor="middle">16 px</text><text x="73" y="164" text-anchor="middle" class="small">hopeless</text>
  <rect class="ink f-yellow" x="231" y="54" width="38" height="38" rx="7"/><circle cx="250" cy="73" r="38" fill="none" class="s-accent" stroke-dasharray="7 6" stroke-width="3"/><text x="250" y="140" text-anchor="middle">24 px</text><text x="250" y="164" text-anchor="middle" class="small">the legal minimum (AA)</text>
  <rect class="ink f-green" x="405" y="38" width="70" height="70" rx="12"/><circle cx="440" cy="73" r="38" fill="none" class="s-accent" stroke-dasharray="7 6" stroke-width="3"/><text x="440" y="140" text-anchor="middle">44 px</text><text x="440" y="164" text-anchor="middle" class="small">good! (AAA, Apple)</text>
  <rect class="ink f-blue" x="590" y="35" width="76" height="76" rx="13"/><circle cx="628" cy="73" r="38" fill="none" class="s-accent" stroke-dasharray="7 6" stroke-width="3"/><text x="628" y="140" text-anchor="middle">48 px</text><text x="628" y="164" text-anchor="middle" class="small">Android's advice</text>`, "The dashed circle is a fingertip. The button can <b>look</b> smaller, as long as the area you can tap is big enough.")}
${dodont(["One primary button per screen", "A verb on it, plus the thing", "Answer every press at once", "8 px or more between two buttons"], ["Five buttons with the same loudness", "A disabled button that doesn't say what's missing", "Flat text as a button", "“OK” for everything"])}
${quiz([
  { q: "Best text for the button at the end of the order?", opts: ["Submit", "Order and pay 7.30", "Continue"], ok: 1, why: "What happens, and what it costs. No surprises. (In the EU it even has to be clear by law that you'll have to pay.)" },
  { q: "The design has three filled, colorful buttons side by side. What do you ask?", opts: ["“Which one do 80% of the people want?”", "“Can they be bigger?”", "“Can they blink?”"], ok: 0, why: "That one gets to be loud. The others get quieter." },
])}
${recap(["<b>One</b> loud button per screen.", "It finishes the sentence “I want to …”.", "44 px, an answer right away, and danger far away."])}`,
  });

  UX.add({
    id: "forms", part: "craft", level: 2, minutes: 9, short: "Forms",
    title: "Forms nobody hates",
    tag: "Labels, errors, the right keyboard, and as few questions as possible.",
    html: () => `
${stage("forms", "The ice cream order machine")}
${eli5(`<p>Imagine you meet someone, and they ask: “First name? Last name? Date of birth? Fax? Again, please, your first name was wrong.” You'd run! <b>A form is a conversation.</b> Be polite, ask one thing after the other, and only what you really need.</p>`, "🎤")}
<h3>Every question costs something</h3>
${bars([{ label: "What would you like?", v: 18, text: "needed", c: "var(--n-green)" }, { label: "Your name?", v: 30, text: "for the cup", c: "var(--n-green)" }, { label: "Phone number?", v: 58, text: "“What for?”", c: "var(--n-yellow)" }, { label: "Date of birth?", v: 80, text: "“None of your business!”", c: "var(--n-orange)" }, { label: "Create a password", v: 100, text: "…and she's gone", c: "var(--n-red)" }], "How annoyed is Ella? The best field is the one you leave out.")}
${lab("form", "Repair the form", "Flip the switches, and watch how many people make it to the end")}
<h3>The perfect field</h3>
${sketch(720, 250, `
  <text x="150" y="44" style="font-weight:700">Phone number <tspan style="font-weight:400">(only if something goes wrong)</tspan></text><rect class="ink f-card" x="150" y="58" width="400" height="56" rx="10"/><text x="170" y="93">0151 23</text><path class="ink s-red" d="M234 70v32"/><text x="150" y="142" class="small" style="fill:var(--no-t);font-weight:700">⚠ That's still a bit short. Please add 4 more digits.</text>
  <text x="20" y="30" class="small">label: always</text><text x="20" y="48" class="small">visible, on top</text><path class="ink" marker-end="url(#arr)" d="M112 38H144"/>
  <text x="572" y="60" class="small">why you're</text><text x="572" y="78" class="small">asking</text><path class="ink" marker-end="url(#arr)" d="M568 60Q556 58 548 48"/>
  <text x="572" y="180" class="small">what's wrong, and</text><text x="572" y="198" class="small">how to fix it,</text><text x="572" y="216" class="small">right here</text><path class="ink" marker-end="url(#arr)" d="M566 188Q520 186 500 152"/>
  <text x="20" y="200" class="small">as long as the answer: long field = long answer expected</text><path class="ink" marker-end="url(#arr)" d="M130 184Q134 150 144 112"/>`)}
<h3>A placeholder is not a label</h3>
${phones([
  { ok: false, t: "Delivery", h: `<div class="u-in ph0">First and last name</div><div class="u-in">Ella</div><div class="u-in">12</div><div class="u-in ph0">City</div><span class="u-btn">Next</span><p class="u-s">“12”? What was that field again?</p>`, cap: "The text vanishes as soon as you type. Muddle loves it." },
  { ok: true, t: "Delivery", h: `<div><span class="u-lb">Name</span><div class="u-in">Ella</div></div><div><span class="u-lb">House number</span><div class="u-in" style="width:90px">12</div></div><div><span class="u-lb">City</span><div class="u-in foc">Ice</div></div><span class="u-btn">Next: payment</span>`, cap: "The label stays. And the short field says: “only a few digits, please”." },
])}
<h3>The right tool for each question</h3>
${table(["Question", "Use", "Not"], [["Yes or no", "a switch or checkbox", "a menu with “yes / no”"], ["One out of 2 to 5", "radio buttons: everything's visible", "a dropdown"], ["One out of 200 countries", "a field that suggests while you type", "a list to scroll through"], ["Several things", "checkboxes", "a “hold Ctrl” list"], ["A date close by", "a calendar", "three dropdowns"], ["Your birthday", "three simple fields to type in", "a calendar you click back 600 months in"], ["How many scoops", "− 2 +", "a free text field"]])}
<h3>Help the phone help you</h3>
${UX.codeBox(`
  <label for="tel">Phone</label>
  <input id="tel" type="tel" autocomplete="tel">          <!-- big number keys -->

  <label for="mail">Email</label>
  <input id="mail" type="email" autocomplete="email">     <!-- a keyboard with @ -->

  <label for="code">Code from the text message</label>
  <input id="code" inputmode="numeric" autocomplete="one-time-code">  <!-- fills itself in -->`, { lang: "html", title: "order.html" })}
<p>One word, <code>autocomplete</code>, and the phone fills in the whole address by itself.</p>
<h3>Mistakes happen. Be kind.</h3>
${flow([{ e: "🛟", t: "Prevent", s: "examples, suggestions, limits", c: "var(--n-green)" }, { e: "🤗", t: "Forgive", s: "spaces in the card number? Fine!", c: "var(--n-blue)" }, { e: "⏱️", t: "At the right time", s: "check when they leave the field, not after the first letter", c: "var(--n-yellow)" }, { e: "🩹", t: "Help", s: "say what to do, and keep everything they typed", c: "var(--n-pink)" }])}
${dodont(["One column, from top to bottom", "Put easy questions first", "Mark optional fields with “(optional)”", "Let people paste, and show the password"], ["Two columns zigzag", "Empty the form after an error", "“Password must contain an uppercase rune”", "A captcha with traffic lights, if there's any other way"])}
${quiz([
  { q: "Where does the error message belong?", opts: ["In a pop-up", "Right at the field", "At the top of the page in red"], ok: 1, why: "For long forms: both. A short list at the top with links, plus a sentence at each field." },
  { q: "The form asks for a title, a fax number and a date of birth “just in case”. What do you do?", opts: ["Make them optional", "Leave them out", "Make the fields smaller"], ok: 1, why: "“Just in case” isn't a reason. And what you don't collect can't be stolen." },
])}
${recap(["A form is a <b>conversation</b>. Fewer questions, please.", "The label is always visible, the error sits at the field.", "Forgive, remember, fill in for them."])}`,
  });

  UX.add({
    id: "feedback", part: "craft", level: 2, minutes: 8, short: "Waiting & states",
    title: "Say something!",
    tag: "Loading, empty, error, done: the screens that beginners forget.",
    html: () => `
${stage("feedback", "Waiting in line")}
${eli5(`<p>You ask your mom something. She doesn't answer. Did she hear you? Is she angry? Is she thinking? Just an <b>“Mhm, one moment!”</b> and all is well. Apps should also say “mhm”.</p>`, "👂")}
<h3>How long is long?</h3>
<div class="kv"><div style="--c:var(--n-green)"><b>0.1 s</b><span>feels instant</span></div><div style="--c:var(--n-yellow)"><b>1 s</b><span>you notice it, but your thoughts stay</span></div><div style="--c:var(--n-orange)"><b>10 s</b><span>your thoughts wander off</span></div><div style="--c:var(--n-red)"><b>more</b><span>“I'll go and make some coffee”</span></div></div>
${lab("loading", "Which wait feels shorter?", "All of them take exactly as long. Really!")}
${table(["It takes…", "Show…"], [["under 1 second", "<b>nothing</b>. A flashing spinner is only nervous."], ["1 to 3 seconds", "a <b>skeleton</b> (gray shapes) or a small spinner"], ["3 to 10 seconds", "a <b>progress bar</b>, and a sentence saying what's going on"], ["longer", "let people go: “We'll tell you when it's ready.”"]])}
<h3>The five faces of a screen</h3>
${phones([
  { t: "1 Empty", h: `<span class="u-sp"></span><div class="u-c" style="font-size:3rem">🍨</div><div class="u-h u-c">No orders yet</div><p class="u-s u-c">Your first scoop is waiting for you.</p><span class="u-btn">See flavors</span><span class="u-sp"></span>`, cap: "<b>Empty.</b> Not “0 results”, but an invitation." },
  { t: "2 Loading", h: `<div class="u-sk" style="width:60%;height:22px"></div>${[1, 2, 3].map(() => `<div class="u-row l"><div class="u-sk" style="width:44px;height:44px;border-radius:12px;flex:none"></div><div style="flex:1"><div class="u-sk" style="width:80%"></div><div class="u-sk" style="width:45%;margin-top:7px"></div></div></div>`).join("")}`, cap: "<b>Loading.</b> You can already see what's coming." },
  { t: "3 Error", h: `<div class="u-tip bad"><b>No internet</b><br>Your cart is safe. We'll try again in 5 seconds.</div><span class="u-btn sec">Try again now</span><div class="u-row l" style="opacity:.6"><span class="u-img sm">🍒</span><b>Cherry dream</b></div>`, cap: "<b>Broken.</b> What happened, what's safe, what now." },
  { t: "4 Done", h: `<span class="u-sp"></span><div class="u-c" style="font-size:3.2rem">🎉</div><div class="u-h u-c">It's on its way!</div><p class="u-p u-c">Ready at <b>3:24 pm</b>. We'll ring the bell.</p><span class="u-btn sec">Show the way</span><span class="u-sp"></span>`, cap: "<b>Done.</b> A little party, and what comes next." },
])}
<p>The fifth one is the <b>full</b> one that everybody draws. And then there are the extremes: a name with 60 letters, 999 orders, a photo that's missing. Design those too!</p>
<h3>Progress motivates</h3>
<div class="card"><div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap">${[["🍨 Choose", 2], ["👤 Name", 2], ["💳 Pay", 1], ["🎉 Done", 0]].map(([t, s], i) => `${i ? `<i style="flex:1;min-width:14px;height:5px;border-radius:3px;background:${s ? "var(--vivid)" : "var(--pale)"}"></i>` : ""}<span class="chip" style="min-height:40px;${s === 2 ? "background:var(--n-green);color:#1d1830" : s ? "background:var(--vivid);color:#1d1830;font-weight:700" : ""}">${s === 2 ? "✔ " : ""}${t}</span>`).join("")}</div><p style="margin:10px 0 0">“Step 3 of 4” feels much shorter than a page without an end.</p></div>
<h3>Optimistic is fast</h3>
${UX.seq({ title: "The heart turns red at once", actors: [{ e: "🐘", n: "Ella", c: "var(--n-purple)" }, { e: "📱", n: "App", c: "var(--n-pink)" }, { e: "☁️", n: "Server", c: "var(--n-blue)" }], steps: [{ f: 0, t: 1, l: "taps ♡", n: "Ella likes the cherry cake." }, { f: 1, t: 0, l: "❤️ at once!", n: "0.05 seconds. The app simply <b>assumes</b> that it'll work." }, { f: 1, t: 2, l: "“Ella likes cherry”", n: "Only now does the app tell the server." }, { f: 2, t: 1, l: "OK", n: "1.2 seconds later. Ella didn't notice a thing. If it goes wrong: back to ♡, plus “Didn't work. Try again?”" }] })}
<p>That's called an <b>optimistic</b> interface. Great for hearts and check marks. Please not for bank transfers!</p>
${dodont(["Answer every tap within 0.1 s", "Say what you're doing: “Checking your card…”", "Keep what people typed, always", "Make errors fixable with one tap"], ["A white page with nothing on it", "“Error 0x80004005”", "A spinner that never ends", "“Oopsie woopsie!” when money's gone"])}
${quiz([
  { q: "A list usually takes 0.4 seconds. What do you show?", opts: ["A big spinner", "Nothing, or a soft fade-in", "“Please wait”"], ok: 1, why: "Something flashing for 0.4 seconds feels slower than nothing at all." },
  { q: "What belongs on an empty page?", opts: ["“No data.”", "What could be here, and a button to start", "An ad"], ok: 1, why: "Empty pages are often the <b>first</b> thing new people see!" },
])}
${recap(["0.1 s, 1 s, 10 s: three limits to remember.", "Empty, loading, broken, done, full: design all <b>five faces</b>.", "Say what happened, what's safe, and what to do now."])}`,
  });

  UX.add({
    id: "words", part: "craft", level: 1, minutes: 7, short: "UX writing",
    title: "Words are design, too",
    tag: "UX writing: short, human, helpful. The cheapest way to make an app better.",
    html: () => `
${stage("words", "The word press")}
${eli5(`<p>“The ingestion of the frozen dairy product must be carried out promptly.” Huh? Oh: <b>“Eat up, it's melting!”</b> If you wouldn't say it to a friend, don't write it in an app.</p>`, "💬")}
${lab("words", "The word gym", "Which version would you understand at once?")}
<h3>Short, shorter, right</h3>
${flow([{ e: "📜", t: "“In order to be able to proceed with your order, it's necessary to select a size.”", c: "var(--n-red)" }, { e: "✂️", t: "“Please select a size to continue.”", c: "var(--n-yellow)" }, { e: "💎", t: "“Pick a size”", c: "var(--n-green)" }], "Cross out half of it. Then half of that again. But stop before it gets rude or unclear.")}
<h3>The recipe for error messages</h3>
<div class="grid g3"><div class="note pink"><h4>1. What happened?</h4><p>“We couldn't take the payment.”</p></div><div class="note"><h4>2. Why? (If you know it)</h4><p>“Your card expired in May.”</p></div><div class="note green"><h4>3. What now?</h4><p>“Use another card, or pay at the counter.”</p></div></div>
${table(["🚫 Like a robot", "✅ Like a person"], [["Invalid input", "Please enter a date, such as 24 Dec"], ["Authentication failed", "The password isn't right. Forgot it?"], ["No results for query", "No “chery”. Did you mean <b>cherry</b>?"], ["Your session has expired", "You were away for a while, so we logged you out. Your cart is still here."], ["User must accept cookies", "May we remember your favorite flavor?"]])}
<h3>One voice, many tones</h3>
<p>Your <b>voice</b> stays the same: it's who you are. The <b>tone</b> changes with the situation. You also talk differently at a party and at the doctor's.</p>
${phones([
  { t: "Party", h: `<span class="u-sp"></span><div class="u-c" style="font-size:3rem">🎂</div><div class="u-h u-c">Happy birthday, Ella!</div><p class="u-p u-c">One scoop is on us. Two if you sing.</p><span class="u-sp"></span>`, cap: "<b>Joking</b> is fine here." },
  { t: "Help", h: `<span class="u-sp"></span><div class="u-h">We charged you twice. Sorry.</div><p class="u-p">You'll get 3.50 back by Thursday. You don't need to do anything.</p><span class="u-btn sec">Write to Pip</span><span class="u-sp"></span>`, cap: "<b>Clear and calm.</b> No jokes about money, health or fear." },
])}
<h3>Little helpers: microcopy</h3>
<div class="grid g3">
  <div class="card"><b>Next to the email field</b><p style="margin:6px 0 0">“Only for your receipt. No ads, promise.”</p></div>
  <div class="card"><b>Under the order button</b><p style="margin:6px 0 0">“You can cancel until Pip starts scooping.”</p></div>
  <div class="card"><b>On the password</b><p style="margin:6px 0 0">“Three words you'll remember are enough.”</p></div>
</div>
<p>One sentence at the right spot takes away a fear. That's often worth more than a redesign.</p>
${dodont(["Most important word first: “Delete photo”, not “Would you like to…”", "Simple words, short sentences, “you”", "The same word for the same thing", "Read it out loud"], ["Blame: “You've made a mistake”", "Shame: “No, I hate saving money”", "Insider language and abbreviations", "Lorem ipsum: design with real words"])}
${quiz([
  { q: "Best headline for an empty cart?", opts: ["Cart (0)", "Nothing in here yet. How about cherry?", "ERROR: EMPTY"], ok: 1, why: "It says what's going on, and shows the next step." },
  { q: "Somebody can't pay. Which tone?", opts: ["Funny: “Oopsie, broke again?”", "Calm and helpful", "Strict"], ok: 1, why: "Never make jokes at the expense of someone who's having a bad moment." },
])}
${recap(["Write like you <b>talk to a friend</b>.", "Errors: what happened, why, what now.", "The same voice, but a tone that fits the moment."])}`,
  });

  UX.add({
    id: "motion", part: "craft", level: 3, minutes: 7, short: "Motion",
    title: "When things move",
    tag: "Animation with a purpose: how fast, how bouncy, and when you'd better leave it.",
    html: () => `
${stage("motion", "The great easing race")}
${eli5(`<p>If your teddy was on the bed and is suddenly on the shelf, you're startled. If you <b>see</b> somebody carry it over, all's fine. Motion explains: where does it come from, and where does it go?</p>`, "🧸")}
${lab("easing", "The easing race", "Same distance, same time, totally different feeling")}
<h3>Four good reasons to move</h3>
<div class="pics s">
  <div><div class="p">🧭</div><div class="b"><h4>Show the way</h4>The photo grows out of its thumbnail.</div></div>
  <div><div class="p">👆</div><div class="b"><h4>Answer</h4>The button gives way a bit when you press.</div></div>
  <div><div class="p">👀</div><div class="b"><h4>Point</h4>The cart wiggles: something's new in there.</div></div>
  <div><div class="p">🎉</div><div class="b"><h4>Make happy</h4>Confetti. Once. Not every day.</div></div>
</div>
<p>No reason? Then <b>no animation</b>.</p>
<h3>How fast?</h3>
<div class="card"><style>.mv i{display:block;width:46px;height:34px;border-radius:9px;background:var(--vivid);border:2px solid var(--ink);animation:mvx var(--d) cubic-bezier(.2,.8,.2,1) infinite alternate}@keyframes mvx{0%,12%{transform:none}88%,100%{transform:translateX(min(46vw,380px))}}</style>${[["100–200 ms", "small: switch, hover", "900ms"], ["200–300 ms", "medium: menu, card", "1300ms"], ["300–500 ms", "big: a whole page", "2100ms"], ["over 1 s", "“Are you done yet?”", "4200ms"]].map(([t, d, s]) => `<div class="mv" style="--d:${s};margin-bottom:10px"><b>${t}</b> <span class="muted">${d}</span><i></i></div>`).join("")}<p class="muted" style="margin:0">(In slow motion here, so you can compare them.)</p></div>
<h3>Easing: nothing in nature starts abruptly</h3>
${sketch(720, 230, `
  ${[["linear", "M0 120L130 0", "robot"], ["ease-out", "M0 120C10 10 60 0 130 0", "comes in, brakes softly"], ["ease-in", "M0 120C70 120 120 100 130 0", "leaves, speeding up"], ["spring", "M0 120C20 -30 44 -26 62 8S90 14 104 0S122 -2 130 0", "boing!"]].map(([n, d, t], i) => `<g transform="translate(${34 + i * 176} 34)"><path class="ink" opacity=".4" d="M0 -14V120H140"/><path d="${d}" fill="none" class="s-accent" stroke-width="6" stroke-linecap="round"/><text x="66" y="146" text-anchor="middle" style="font-weight:700">${n}</text><text x="66" y="168" text-anchor="middle" class="small">${t}</text></g>`).join("")}`, "To the right: time. Upward: distance. Steep = fast.")}
<ul><li>Comes in: <b>ease-out</b>. The most useful one of all.</li><li>Goes away: <b>ease-in</b>, and a bit shorter. Nobody wants to wait for a goodbye.</li><li>Moves from A to B: <b>ease-in-out</b>.</li></ul>
<h3>Not everyone can take it</h3>
<div class="note red"><h4>🤢 Motion can make people sick</h4><p>Big zooms, sliding backgrounds and spinning things cause dizziness and nausea in some people. They can turn it off in their system: <b>reduce motion</b>. Respect it! And nothing may flash more than <b>three times per second</b>: that can trigger epileptic seizures.</p></div>
${UX.codeBox(`
  .card { transition: transform 200ms ease-out; }

  @media (prefers-reduced-motion: reduce) {
    .card { transition: none; }     /* fading is fine, flying isn't */
  }`, { lang: "css", title: "kind.css" })}
${dodont(["Short: 200 to 300 ms is usually plenty", "Move only <code>transform</code> and <code>opacity</code>: runs smoothly", "Let people carry on while it's still moving"], ["Animate everything, all the time", "Text that flies in letter by letter", "Videos with sound that start by themselves", "Loops next to something you have to read"])}
${quiz([
  { q: "A menu should slide in. Which timing?", opts: ["1.5 seconds, linear", "250 ms, ease-out", "20 ms"], ok: 1, why: "Fast enough for the hundredth time, slow enough to understand where it came from." },
  { q: "Somebody has turned on “reduce motion”. What do you do?", opts: ["Ignore it, the animation's so nice", "Replace sliding and zooming with a soft fade, or nothing", "Show a message"], ok: 1, why: "They had a reason for switching it on." },
])}
${recap(["Motion <b>explains</b>. If it doesn't, leave it out.", "200 to 300 ms, ease-out.", "Respect “reduce motion”. No flashing."])}`,
  });
})();
