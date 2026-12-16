/* Bonus: cheatsheet, color-stories, museum, glossary, big-quiz */
(function () {
  const { table, quiz, flips, swatches } = UX;

  UX.add({
    id: "cheatsheet", part: "bonus", num: null, level: 1, minutes: 5,
    title: "Cheat sheet",
    tag: "All the numbers on one page. Print it, and pin it above your desk.",
    html: () => `
<div class="grid g3">
  <div class="note"><h4>🔤 Text</h4><p><b>16 px</b> or more · line height <b>1.5</b><br>headings <b>1.1–1.3</b> · <b>45–75</b> letters per line<br>1 or 2 fonts · sizes: 13 16 20 25 31 39</p></div>
  <div class="note blue"><h4>📐 Space</h4><p>4 · 8 · 16 · 24 · 32 · 48 · 64<br>More around a group than inside it<br>12 columns on big screens, 4 on phones</p></div>
  <div class="note green"><h4>👆 Tap areas</h4><p><b>44 px</b> good (iOS) · <b>48</b> (Android)<br><b>24 px</b> legal minimum (WCAG AA)<br>8 px in between</p></div>
  <div class="note pink"><h4>👓 Contrast</h4><p>Text <b>4.5 : 1</b> · large text <b>3 : 1</b><br>Icons, borders, focus ring <b>3 : 1</b><br>Gold medal <b>7 : 1</b></p></div>
  <div class="note"><h4>⏱️ Time</h4><p><b>0.1 s</b> instant · <b>1 s</b> noticeable · <b>10 s</b> gone<br>Animation <b>200–300 ms</b>, ease-out<br>Flashing: never more than 3 × per second</p></div>
  <div class="note blue"><h4>🧠 Head</h4><p>About <b>4</b> things in working memory<br><b>3 to 5</b> menu items on the phone<br><b>5</b> people per usability test</p></div>
</div>
<h3>Color in one minute</h3>
${table(["You want…", "Take…"], [["calm", "neighbors on the wheel, low saturation"], ["punch", "opposites: one big and pale, one small and strong"], ["order", "60% quiet, 30% support, 10% accent"], ["a family from one color", "same hue, 11 steps of lightness in OKLCH"], ["readable text", "change the lightness, not the hue"], ["safe for color-blind people", "blue + orange, different lightness, plus a sign or word"], ["dark mode", "dark gray, lighter = closer, softer colors"], ["a good chart", "gray for all, one color for the story"], ["a fresh gradient", "<code>linear-gradient(in oklch, …)</code>"]])}
<h3>Laws and rules in one line</h3>
${table(["Name", "Says", "So…"], [["Fitts", "big and near is fast", "big buttons, close to the thumb"], ["Hick", "more choice, more time", "fewer, grouped, with a recommendation"], ["Jakob", "people know other apps", "do it like the others"], ["Miller / Cowan", "the head holds a few chunks", "group, don't make people remember"], ["Von Restorff", "the odd one out sticks", "one accent"], ["Peak-end", "the peak and the end stay", "fix the valley, end nicely"], ["Goal gradient", "near the goal we speed up", "show progress"], ["Tesler", "complexity doesn't vanish", "the app carries it, not the person"], ["Postel", "be generous with input", "accept spaces, dashes, typos"], ["Gestalt", "close, alike, framed = one group", "space first, then lines"]])}
<h3>The ten heuristics</h3>
<div class="chips">${["1 Show status", "2 Speak human", "3 Exit & undo", "4 Be consistent", "5 Prevent errors", "6 Show, don't make me remember", "7 Shortcuts", "8 Less is more", "9 Help with errors", "10 Help & docs"].map((t) => `<span class="chip" style="min-height:38px">${t}</span>`).join("")}</div>
<h3>Sentences to borrow</h3>
<div class="grid g2"><div class="card"><h4>🎯 The problem</h4><p>“<b>[Ella]</b> needs to <b>[order with one hand]</b>, because <b>[she's carrying bags]</b>.”</p></div><div class="card"><h4>💡 The question</h4><p>“How might we <b>[…]</b>, so that <b>[…]</b>?”</p></div><div class="card"><h4>🗣️ The reason</h4><p>“We did <b>[this]</b>, because <b>[we saw that]</b>, so that <b>[this improves]</b>.”</p></div><div class="card"><h4>⚠️ The error</h4><p>“<b>[What happened]</b>. <b>[Why]</b>. <b>[What you can do now]</b>.”</p></div></div>
<p style="margin-top:16px"><button type="button" class="btn" onclick="window.print()">🖨️ Print this page</button></p>`,
  });

  const ST = [
    ["#66023c", "Tyrian purple", "ancient times", "Thousands of sea snails for a single robe. It stank terribly while it was made, and only the very powerful could wear it."],
    ["#1b3bab", "Ultramarine", "Middle Ages", "“From beyond the sea”: ground from lapis lazuli from Afghanistan. At times dearer than gold, so it was saved for Mary's cloak."],
    ["#a3122a", "Carmine", "for centuries", "Comes from the <b>cochineal</b>, a tiny insect on cactuses. Still found in some sweets and lipsticks today (E 120)."],
    ["#003153", "Prussian blue", "about 1706", "An accident! A Berlin paint maker wanted red, used dirty potash, and got the first modern synthetic blue."],
    ["#3c8c4a", "Scheele's green", "1775", "A gorgeous green for wallpapers and dresses, full of <b>arsenic</b>. Beautiful and poisonous."],
    ["#b784d9", "Mauve", "1856", "William Perkin was 18, and looking for a malaria medicine. Purple gunk was left in the flask. It made him rich, and started the age of synthetic dyes."],
    ["#6b4a2f", "Mummy brown", "until the 1900s", "Yes, really: made of ground-up Egyptian mummies. When the painter Burne-Jones found out, he buried his tube in the garden."],
    ["#c0362c", "International orange", "1937", "The Golden Gate Bridge wears it. The Navy wanted black and yellow stripes! The architect liked the red primer so much that it stayed."],
    ["#ffd800", "School bus yellow", "1939", "American teachers and engineers chose it at a conference: you see it out of the corner of your eye, even at dawn."],
    ["#002fa7", "Klein blue", "1960", "Yves Klein found a binder that kept the powder glowing, and painted whole pictures in nothing but blue."],
    ["#2e5090", "YInMn blue", "2009", "Another accident: chemists in Oregon were researching electronics, and took the first new blue pigment in 200 years out of the oven."],
    ["#050505", "Vantablack", "2014", "Swallows 99.96% of the light. Crumpled foil with it on looks like a flat hole. One artist got exclusive rights to use it in art, and all the others were furious."],
  ];
  UX.add({
    id: "color-stories", part: "bonus", num: null, level: 1, minutes: 6,
    title: "Crazy color stories",
    tag: "Snails, mummies, poison and lucky accidents: where colors came from.",
    html: () => `
<p class="big-q">Today you get any color with one click. People used to die for them.</p>
<div class="museum">${ST.map(([c, n, y, t]) => `<div style="--c:${c}"><div style="height:74px;margin:0 0 10px;border-radius:12px;background:${c};border:2px solid var(--ink)"></div><span class="yr">${y}</span><h4>${n}</h4><p style="margin:0">${t}</p></div>`).join("")}</div>
<h3>Funny, but true</h3>
${flips([
  { e: "🥕", t: "Were carrots always orange?", c: "var(--n-orange)", back: "No! For a long time they were mostly purple, white and yellow. Orange ones spread in the 17th century, from the Netherlands." },
  { e: "🍊", t: "Fruit or color first?", c: "var(--n-yellow)", back: "The <b>fruit</b>. Before that, English called the color “yellow-red” (geoluread). That's why robins have a “red” breast, although it's orange." },
  { e: "🚽", t: "Why is the soap blue?", c: "var(--n-blue)", back: "White foam, whatever the soap's color. Blue simply tells your brain “fresh”. Color is marketing, in the bathroom as well." },
  { e: "🦐", t: "Who sees the most?", c: "var(--n-pink)", back: "The mantis shrimp has 12 or more kinds of color receptors. We have 3. But it isn't actually better at telling colors apart than we are." },
  { e: "🐂", t: "Do bulls hate red?", c: "var(--n-red)", back: "They can hardly see red at all. It's the waving that annoys them." },
  { e: "🌌", t: "What color is the universe?", c: "var(--n-purple)", back: "Astronomers took the average in 2002: a light beige. They named it <b>cosmic latte</b>." },
])}
<h3>How the words for colors arose</h3>
<p>In 1969, two researchers compared dozens of languages. Most of them invented words in roughly the same order: first <b>black and white</b>, then <b>red</b>, then <b>green or yellow</b>, then <b>blue</b>. Old texts such as Homer's therefore speak of a “wine-dark sea”. Later studies found exceptions, but the rough pattern holds.</p>
<div class="card"><div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center">${[["#1d1830", "1"], ["#ffffff", "1"], ["#d8283a", "2"], ["#2fa84f", "3"], ["#f5c518", "3"], ["#2f5bea", "4"], ["#7a4a24", "5"], ["#8a3fd0", "6"], ["#ff8fb8", "6"], ["#ff8a1f", "6"], ["#8c8a98", "6"]].map(([c, n]) => `<span style="flex:1;min-width:46px;height:64px;border-radius:12px;border:2px solid var(--ink);background:${c};color:${Hue.ink(c)};display:grid;place-items:center;font:800 1.2rem var(--f-head)">${n}</span>`).join("")}</div></div>`,
  });

  const MU = [
    ["💣", "The twin levers", "1940s", "#7f93b8", "In B-17 bombers, the switches for landing gear and flaps sat side by side, and felt the same. After landing, pilots folded in the <b>wheels</b>.", "Psychologist Alphonse Chapanis stuck a little rubber wheel on one and a wedge on the other. The crashes stopped. Planes still have it like that today."],
    ["🚇", "The Tube map", "1933", "#e0353a", "London's lines grew into spaghetti on the map. Harry Beck, an electrical draftsman, drew it like a circuit diagram: only straight lines, 45° angles, one color per line.", "People don't need the truth, they need the way. Nearly every subway map in the world copies it."],
    ["☢️", "The lying lamp", "1979", "#c9a400", "At the Three Mile Island nuclear plant, a lamp went out: “valve closed”. But it only showed that the <b>command</b> had been given. The valve was open.", "Show what <b>is</b>, not what's been ordered."],
    ["🥔", "The good peeler", "1990", "#2f9e62", "Sam Farber's wife had arthritis, and kitchen tools hurt her hands. So he made thick, soft handles: OXO Good Grips.", "Designed for the edge, loved by everybody."],
    ["🗳️", "The butterfly ballot", "2000", "#3f78d8", "In Palm Beach County, Florida, the names were on both sides and the holes in the middle. Thousands probably punched the wrong one. The election was decided by 537 votes.", "Mapping can change history."],
    ["💸", "The 500-million-dollar screen", "2020", "#8a4fc7", "A Citibank employee wanted to pay interest. The old software needed three checkmarks; they only set one. Nearly 900 million dollars went out, and the lawsuit over about 500 million took two years.", "Three people had checked it. If three people overlook it, it's the screen."],
    ["📱", "The false missile alarm", "2018", "#e07a1f", "In Hawaii, phones said: “Ballistic missile threat. This is not a drill.” It wasn't true. It took 38 minutes to take it back.", "Keep the real thing and the drill far apart, and plan for undoing mistakes."],
    ["🎬", "The wrong envelope", "2017", "#b8952e", "At the Oscars, the wrong film was announced. On the card, the category was printed tiny at the very bottom, and the most important thing wasn't the biggest.", "Hierarchy! The presenters were nervous, and read what they saw first."],
    ["🖱️", "41 shades of blue", "2009", "#2f5bea", "Google tested 41 blues for its links. The winner was said to bring in 200 million dollars a year. A famous designer quit: he didn't want to argue about pixels any more.", "Data can polish. It can't dream."],
    ["🍟", "The kiosk", "2010s", "#d94f2a", "At a touchscreen, nobody's looking over your shoulder and nobody sighs. People take their time, and often order more than at the counter.", "The medium changes behavior, not only the buttons."],
    ["🫖", "The impossible teapot", "1960s", "#4aa0a8", "Jacques Carelman drew a coffeepot with the handle and spout on the <b>same</b> side. Don Norman put it on the cover of his book.", "A joke that explains in one second what usability is."],
    ["🚲", "Dutch color", "since the 1970s", "#c9483b", "In the Netherlands, bike paths are often red. Nobody needs a sign: red means bike.", "One color, one job, in the whole country."],
  ];
  UX.add({
    id: "museum", part: "bonus", num: null, level: 2, minutes: 8,
    title: "The museum of good and bad design",
    tag: "True stories: what a lamp, a lever and a checkmark can do.",
    html: () => `
<p class="big-q">Walk right in! Please do touch the exhibits.</p>
<div class="museum">${MU.map(([e, n, y, c, t, l]) => `<div style="--c:${c}"><div class="center" style="font-size:3.4rem;line-height:1.2">${e}</div><span class="yr">${y}</span><h4>${n}</h4><p>${t}</p><p class="l">💡 ${l}</p></div>`).join("")}</div>
<h3>Open your own wing</h3>
<p>The best museum is your day. Collect doors, remotes, forms, shampoo bottles. One photo, two sentences: <b>what's wrong, and how would it be better?</b></p>
${UX.checklist("museum", ["I've found a Norman door", "I've found a button that lies", "I've found something I didn't notice because it works so well", "I've found a color that has a job", "I've found text I couldn't read"])}`,
  });

  const G = [
    ["A/B test", "Two versions at the same time; chance decides who sees which. {{ch:metrics}}"], ["Accent color", "The one color that calls “here!”. {{ch:proportion}}"], ["Accessibility (a11y)", "Everybody can use it, also with a screen reader or keyboard. {{ch:accessibility}}"], ["Affinity map", "Sorting sticky notes into piles that feel alike. {{ch:research}}"], ["Affordance", "What a thing lets you do. {{ch:norman}}"], ["Alt text", "A description for people who can't see the picture. {{ch:icons}}"], ["Analogous", "Neighboring colors on the wheel. {{ch:harmony}}"], ["APCA", "A newer way to calculate contrast. An idea, not a standard. {{ch:contrast}}"], ["ARIA", "Extra hints in HTML for screen readers. {{ch:accessibility}}"],
    ["Breadcrumbs", "Home › Cakes › Birthday. {{ch:navigation}}"], ["Card sorting", "Let people sort cards into piles. {{ch:ia}}"], ["Chroma", "How strong a color is, measured honestly. {{ch:oklch}}"], ["CMYK", "Cyan, magenta, yellow, black: printer's ink. {{ch:mixing}}"], ["Cognitive load", "How much the head has to carry. {{ch:brain}}"], ["Complementary", "Opposite each other on the wheel. {{ch:harmony}}"], ["Component", "A reusable brick, such as a button. {{ch:systems}}"], ["Cones and rods", "The light sensors in your eye. {{ch:eyes}}"], ["Contrast", "How much lighter or darker than the background. {{ch:contrast}}"], ["Conversion", "Somebody does what the page is for. {{ch:metrics}}"], ["CTA", "Call to action: the most important button. {{ch:buttons}}"],
    ["Dark pattern", "Design that tricks people. {{ch:ethics}}"], ["Design system", "The box of bricks with instructions. {{ch:systems}}"], ["Design token", "A design decision with a name. {{ch:systems}}"], ["Double diamond", "Open, narrow, open, narrow. {{ch:process}}"], ["Easing", "How something speeds up and slows down. {{ch:motion}}"], ["Empathy map", "What somebody thinks, sees, hears, does. {{ch:personas}}"], ["Empty state", "What's there when nothing's there. {{ch:feedback}}"], ["Fitts's law", "Big and near is faster. {{ch:fitts-hick}}"], ["Focus ring", "Shows where the keyboard is. {{ch:accessibility}}"], ["Friction", "Everything that slows people down. {{ch:journeys}}"], ["Funnel", "How many are left after each step. {{ch:metrics}}"],
    ["Gamut", "All the colors a device can show. {{ch:mixing}}"], ["Gestalt", "How the brain groups things. {{ch:gestalt}}"], ["Gradient", "A smooth transition between colors. {{ch:gradients}}"], ["Grid", "Invisible lines that keep order. {{ch:layout}}"], ["Hamburger menu", "☰ Tidy, but hidden. {{ch:navigation}}"], ["Heuristic", "A rule of thumb. {{ch:heuristics}}"], ["Hex code", "#RRGGBB. {{ch:codes}}"], ["Hick's law", "More choices take longer. {{ch:fitts-hick}}"], ["Hierarchy", "What you see first, second, third. {{ch:hierarchy}}"], ["HSL", "Hue, saturation, lightness. {{ch:hsl}}"], ["Hue", "The name of a color: red, green… {{ch:wheel}}"],
    ["Inclusive design", "Thinking of those who are left out otherwise. {{ch:inclusive}}"], ["Information architecture", "Sorting, grouping, naming. {{ch:ia}}"], ["Iteration", "Another round: build, test, improve. {{ch:process}}"], ["Job to be done", "What people “hire” a thing for. {{ch:personas}}"], ["Journey map", "The whole trip, with ups and downs. {{ch:journeys}}"], ["Kano model", "Must-have, more is better, surprise. {{ch:emotion}}"], ["Line height", "The distance between lines. {{ch:typography}}"], ["Luminance", "How much light a color gives off. {{ch:contrast}}"],
    ["Mapping", "Which control belongs to what. {{ch:norman}}"], ["Mental model", "How I think it works. {{ch:norman}}"], ["Microcopy", "The small helping sentences. {{ch:words}}"], ["Mockup", "A picture that looks finished. {{ch:wireframes}}"], ["Modal", "A window that stops everything. {{ch:patterns}}"], ["Monochromatic", "One hue in many steps. {{ch:harmony}}"], ["MVP", "The smallest version that really helps. {{ch:process}}"], ["Neutrals", "White, gray, black. {{ch:palette}}"], ["OKLCH", "Lightness, chroma, hue, made for human eyes. {{ch:oklch}}"], ["Onboarding", "The first few minutes in an app. {{ch:patterns}}"],
    ["Palette", "The packed pencil case. {{ch:palette}}"], ["Persona", "A made-up person based on real research. {{ch:personas}}"], ["Primary colors", "The ones you mix the others from. {{ch:mixing}}"], ["Progressive disclosure", "Simple first, more on request. {{ch:decisions}}"], ["Prototype", "Looks real, you can tap it, but nothing's behind it. {{ch:wireframes}}"], ["Responsive", "Fits every screen. {{ch:layout}}"], ["RGB", "Red, green, blue: light. {{ch:mixing}}"], ["Saturation", "How strong a color is. {{ch:hsl}}"], ["Screen reader", "Reads the page aloud. {{ch:accessibility}}"], ["Scrim", "A dark veil between photo and text. {{ch:gradients}}"], ["Serif", "The little feet on letters. {{ch:typography}}"], ["Shade", "Color + black. {{ch:wheel}}"], ["Signifier", "A hint where to do something. {{ch:norman}}"], ["Simultaneous contrast", "Neighbors change a color. {{ch:illusions}}"], ["Skeleton", "Gray shapes while loading. {{ch:feedback}}"], ["SUS", "Ten questions, one usability score. {{ch:metrics}}"],
    ["Tint", "Color + white. {{ch:wheel}}"], ["Toast", "A short message that goes away by itself. {{ch:patterns}}"], ["Tone", "Color + gray. {{ch:wheel}}"], ["Touchpoint", "Every place where people meet you. {{ch:journeys}}"], ["Triadic", "Three colors in a triangle. {{ch:harmony}}"], ["UI", "The surface: what you see and tap. {{ch:ux-vs-ui}}"], ["Usability", "How easily people reach their goal. {{ch:good-bad}}"], ["User flow", "The path through the app, as a drawing. {{ch:journeys}}"], ["UX", "Everything people experience with a thing. {{ch:what-is-ux}}"], ["WCAG", "The worldwide rules for accessible websites. {{ch:accessibility}}"], ["White space", "The space in between. It's not empty, it's working. {{ch:layout}}"], ["Wireframe", "The bare bones in gray boxes. {{ch:wireframes}}"], ["x-height", "The height of the small letters. {{ch:typography}}"],
  ];
  UX.add({
    id: "glossary", part: "bonus", num: null, level: 1, minutes: 6,
    title: "Glossary",
    tag: G.length + " words, one line each. Type to search.",
    html: () => `
<div class="lab"><div class="lab-body"><label for="gq">🔎 Find a word</label><input id="gq" type="text" data-search="#glist" placeholder="e.g. tint" autocomplete="off"></div></div>
<div class="terms" id="glist">${G.map(([t, d], i) => `<div class="term" style="--c:var(--n-${["yellow", "pink", "blue", "green", "purple", "orange", "teal"][i % 7]})"><b>${t}</b><span>${d}</span></div>`).join("")}</div>`,
  });

  UX.add({
    id: "big-quiz", part: "bonus", num: null, level: 3, minutes: 12,
    title: "The big quiz",
    tag: "Thirty questions from the whole book. Over 24 right? Cami takes her hat off to you.",
    html: () => `
<p>Every answer tells you where to read about it. No clock, no grades, and you can start over as often as you like.</p>
${quiz([
      { q: "Half of all visitors don't find the button. Who has to change?", opts: ["The visitors", "The design"], ok: 1, why: "{{ch:what-is-ux}}" },
      { q: "UI without UX is like…", opts: ["icing without a cake", "a cake without a plate"], ok: 0, why: "{{ch:ux-vs-ui}}" },
      { q: "Which question is best in an interview?", opts: ["“Would you use this?”", "“Tell me about the last time.”", "“Isn't this nice?”"], ok: 1, why: "{{ch:research}}" },
      { q: "What do people remember about a trip?", opts: ["The average", "The peak and the end", "The beginning"], ok: 1, why: "{{ch:laws}}" },
      { q: "How many things fit on the little desk in your head?", opts: ["About 4", "About 15", "As many as you like"], ok: 0, why: "{{ch:brain}}" },
      { q: "What makes a button faster to hit?", opts: ["Bigger and closer", "Redder", "Rounder"], ok: 0, why: "Fitts! {{ch:fitts-hick}}" },
      { q: "A handle on a door you have to push is a…", opts: ["Norman door", "Gestalt door", "Fitts door"], ok: 0, why: "{{ch:norman}}" },
      { q: "“Error 0x80004005” breaks which rule?", opts: ["Speak human", "Shortcuts for pros", "None"], ok: 0, why: "{{ch:heuristics}}" },
      { q: "Best way to find out where people would look for something?", opts: ["Alphabetical order", "Card sorting", "Ask the boss"], ok: 1, why: "{{ch:ia}}" },
      { q: "How do you show that two things belong together, before adding any lines?", opts: ["Put them close together", "Make them bold", "Number them"], ok: 0, why: "{{ch:gestalt}}" },
      { q: "A comfortable line of text has about…", opts: ["20 letters", "65 letters", "150 letters"], ok: 1, why: "{{ch:typography}}" },
      { q: "Why is a banana yellow?", opts: ["It makes yellow light", "It swallows blue light and bounces back the rest", "Because of the peel's temperature"], ok: 1, why: "{{ch:light}}" },
      { q: "Red light + green light =", opts: ["brown", "yellow", "black"], ok: 1, why: "{{ch:mixing}}" },
      { q: "Pink is red with white. That's called a…", opts: ["tint", "shade", "tone"], ok: 0, why: "{{ch:wheel}}" },
      { q: "#0000FF is…", opts: ["red", "green", "blue"], ok: 2, why: "RRGGBB. {{ch:codes}}" },
      { q: "What's better about OKLCH than HSL?", opts: ["It has more colors", "Same lightness number = looks equally light", "It's shorter"], ok: 1, why: "{{ch:oklch}}" },
      { q: "The same gray on black and on white…", opts: ["looks the same", "looks lighter on black", "looks lighter on white"], ok: 1, why: "{{ch:illusions}}" },
      { q: "Calm page for a spa. Which harmony?", opts: ["Neighbors (analogous)", "Triangle at full strength", "Opposites 50:50"], ok: 0, why: "{{ch:harmony}}" },
      { q: "60-30-10: what are the 10?", opts: ["The background", "The accent", "The text"], ok: 1, why: "{{ch:proportion}}" },
      { q: "Minimum contrast for normal text?", opts: ["3 : 1", "4.5 : 1", "21 : 1"], ok: 1, why: "{{ch:contrast}}" },
      { q: "Safest pair for color-blind people?", opts: ["Red and green", "Blue and orange", "Green and brown"], ok: 1, why: "{{ch:color-blind}}" },
      { q: "In dark mode, something closer to you is…", opts: ["lighter", "darker", "redder"], ok: 0, why: "{{ch:dark-mode}}" },
      { q: "Temperature map from −20 to +40. Which scale?", opts: ["Diverging: two hues with a quiet middle", "Categorical", "Rainbow"], ok: 0, why: "{{ch:data-color}}" },
      { q: "Best text on the button?", opts: ["Submit", "Order for 7.30", "OK"], ok: 1, why: "{{ch:buttons}}" },
      { q: "A list loads in 0.4 seconds. You show…", opts: ["a spinner", "nothing special", "a progress bar"], ok: 1, why: "{{ch:feedback}}" },
      { q: "A menu slides in. How long?", opts: ["about 250 ms", "about 2 s", "5 ms"], ok: 0, why: "{{ch:motion}}" },
      { q: "Where does the main button go on a phone?", opts: ["Top left", "Within reach of the thumb", "In the menu"], ok: 1, why: "{{ch:mobile}}" },
      { q: "How many testers per round find most of the problems?", opts: ["1", "5", "100"], ok: 1, why: "{{ch:testing}}" },
      { q: "“No thanks, I don't like saving money” is…", opts: ["funny", "a dark pattern (shaming)", "good microcopy"], ok: 1, why: "{{ch:ethics}}" },
      { q: "A rule and real people contradict each other. Who wins?", opts: ["The rule", "The people"], ok: 1, why: "Always. {{ch:golden-rules}}" },
    ])}
<div class="note green center" style="margin-top:18px"><h4>🏆 Over 24 right?</h4><p>Then go outside, and watch how people open doors. From now on, you won't be able to stop.</p></div>`,
  });
})();
