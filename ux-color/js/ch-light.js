/* Part 4: How color works */
(function () {
  const { stage, eli5, comic, flow, seq, sketch, flips, table, quiz, recap, lab, ba, phone, phones, swatches, steps, term, hunt, bars, dodont, deeper } = UX;
  const P = Math.PI;

  UX.add({
    id: "light", part: "light", level: 1, minutes: 7, short: "Light & rainbow",
    title: "Where does color come from?",
    tag: "Light, waves and rainbows. And why a banana isn't actually yellow at night.",
    html: () => `
${stage("light", "The prism")}
${eli5(`<p>White light is a <b>box of crayons</b> with all the colors squeezed together. A raindrop opens the box, and out comes a rainbow! 🌈 A banana eats all the crayons except one. The yellow one it spits out again, right into your eye.</p>`, "🍌")}
<h3>Light is a wave</h3>
${sketch(740, 260, `
  ${[["#ff3b30", 640, 46, "red: long, lazy waves", 46], ["#2fb457", 530, 120, "green: medium", 32], ["#4b4bff", 450, 194, "blue: short, hectic waves", 21]].map(([c, n, y, t, w]) => `<path d="M20 ${y}${Array.from({ length: Math.floor(430 / w) }, (_, i) => `q${w / 4} ${-34} ${w / 2} 0t${w / 2} 0`).join("")}" fill="none" stroke="${c}" stroke-width="6"/><text x="480" y="${y - 2}">${t}</text><text x="480" y="${y + 22}" class="small">about ${n} nanometers</text>`).join("")}`, "A nanometer is tiny: your hair is about 80,000 of them wide. Your eyes can tell waves apart that differ by one or two.")}
${lab("spectrum", "Walk through the spectrum", "From violet to red: which wave makes which color?")}
<h3>Why is the banana yellow?</h3>
${comic([
  { e: "☀️", say: "Here, all colors!", t: "White light hits the banana." },
  { e: "🍌", say: "Yum: blue!", t: "Its skin swallows the blue and violet waves." },
  { e: "🍌💛", say: "Don't want these", t: "The long and middle waves bounce off." },
  { e: "👁️🧠", say: "Yellow!", t: "Your eye catches them, and your brain calls it “yellow”." },
])}
<p>And at night, without light? Then the banana has <b>no color at all</b>. Color isn't <i>in</i> things. It's a story told by three: <b>light, thing and eye</b>.</p>
<h3>Change the light, change the color</h3>
<div class="pics s">${[["Sunshine", "#ffffff", "#ffd92e", "#e8334a"], ["Candle", "#ffb765", "#f7a61b", "#d7421a"], ["Blue hour", "#7f9fe0", "#9fae58", "#7a3d74"], ["Red light", "#ff3a2a", "#ff3a1a", "#f03022"]].map(([n, b, a, c]) => `<div><div class="p" style="--pbg:${b}"><svg viewBox="0 0 200 110"><path d="M40 34q14 50 80 46-74 34-96-38z" fill="${a}" stroke="#1d1830" stroke-width="3"/><circle cx="148" cy="66" r="25" fill="${c}" stroke="#1d1830" stroke-width="3"/><path d="M148 42q2-14 12-18" fill="none" stroke="#1d1830" stroke-width="4"/></svg></div><div class="b"><h4>${n}</h4></div></div>`).join("")}</div>
<p>In red light, a red apple and white paper look almost the same. That's why you should look at your design on <b>several screens</b>: in the sun, in bed at night, on an old laptop.</p>
<h3>Not every color is in the rainbow</h3>
<p>Try to find <b>pink</b> in a rainbow. Or <b>brown</b>. They're not there! Magenta is what your brain invents when red and blue arrive at the same time, with nothing in the middle. And brown is just dark orange in bright company.</p>
<div class="vs"><div class="card center" style="background:#1d1830;color:#fff"><div style="width:90px;height:90px;border-radius:50%;background:#8a4b12;margin:8px auto"></div>On black it looks <b>orange</b></div><div class="mid">=</div><div class="card center" style="background:#ffffff;color:#1d1830"><div style="width:90px;height:90px;border-radius:50%;background:#8a4b12;margin:8px auto"></div>On white it looks <b>brown</b></div></div>
${quiz([
  { q: "A red car drives into a tunnel that has only green light. What color does it look?", opts: ["Red", "Almost black", "Green"], ok: 1, why: "Red paint only bounces back red waves. There aren't any. It swallows the green." },
  { q: "Which of these isn't in the rainbow?", opts: ["Green", "Pink", "Orange"], ok: 1, why: "Your brain mixes pink by itself. What a wonderful organ." },
])}
${recap(["Color = <b>light + thing + eye</b>.", "Things show the colors they <b>don't</b> swallow.", "Other light, other color. So test on different screens."])}`,
  });

  UX.add({
    id: "eyes", part: "light", level: 2, minutes: 8, short: "How eyes see",
    title: "Three little helpers in your eye",
    tag: "Cones, rods, and a brain that cheats: how you see millions of colors with only three sensors.",
    html: () => `
${stage("eyes", "Inside the eyeball")}
${eli5(`<p>At the back of your eye live millions of tiny helpers. One sort shouts at <b>reddish</b> light, one at <b>greenish</b>, one at <b>bluish</b>. When the red and the green ones shout at the same time, the brain says: “Aha, yellow!” It's an orchestra with three instruments that can play every song.</p>`, "👁️")}
<h3>Three cones and a rod</h3>
${sketch(740, 300, `
  <path d="M40 250C110 250 130 60 180 60S260 250 340 250" fill="#4b6bff" opacity=".75"/><path d="M170 250C290 250 330 40 400 40S500 250 590 250" fill="#2fb457" opacity=".6"/><path d="M200 250C340 250 370 46 450 46S570 250 690 250" fill="#ff4a3d" opacity=".5"/>
  <path class="ink" d="M30 250H710"/><text x="180" y="46" text-anchor="middle" class="small">S: short</text><text x="372" y="26" text-anchor="middle" class="small">M: medium</text><text x="480" y="32" text-anchor="middle" class="small">L: long</text>
  <text x="60" y="280" class="small">violet</text><text x="190" y="280" text-anchor="middle" class="small">blue</text><text x="360" y="280" text-anchor="middle" class="small">green</text><text x="460" y="280" text-anchor="middle" class="small">yellow</text><text x="680" y="280" text-anchor="end" class="small">red</text>`, "The three <b>cones</b> overlap a lot, especially M and L. When one of them is missing or different, people are color-blind: {{ch:color-blind}}.")}
<div class="grid g2"><div class="note"><h4>🎨 Cones: about 6 million</h4><p>For color and sharpness, in good light. Most of them sit in the very middle of your view.</p></div><div class="note blue"><h4>🌙 Rods: about 120 million</h4><p>Only light and dark, but super sensitive. That's why <b>at night all cats are gray</b>.</p></div></div>
<h3>You're sharp only in the middle</h3>
<p>Stretch out your arm and look at your thumbnail. <b>That's</b> how big the sharp part of your view is. Everything around it is blurry. The brain fills it in and doesn't tell you. So: put messages <b>where people are looking</b>, not up in the far corner.</p>
${phones([
  { ok: false, t: "Checkout", h: `<div class="u-tip bad" style="font-size:.7rem;padding:3px 8px;align-self:flex-end">Wrong number</div><div class="u-h">Pay</div><span class="u-lb">Card number</span><div class="u-in foc">1234 5678 9</div><span class="u-sp"></span><span class="u-btn">Pay</span>`, cap: "You're looking at the field. The message is somewhere else." },
  { ok: true, t: "Checkout", h: `<div class="u-h">Pay</div><span class="u-lb">Card number</span><div class="u-in err">1234 5678 9</div><p class="u-e">⚠ 7 digits are missing</p><span class="u-sp"></span><span class="u-btn">Pay</span>`, cap: "Right next to it. Impossible to miss." },
])}
<h3>Tired helpers make ghosts</h3>
${lab("afterimage", "Ghost colors", "Stare for 20 seconds, and you'll see a color that isn't there")}
<p>What happened? The helpers for one color got tired. When you look at white, the others shout louder, and you see the <b>opposite color</b>. Surgeons wear green or blue for this reason: after looking at a lot of red, they don't see green ghosts on white coats.</p>
<h3>Three pairs of opposites</h3>
<p>After the eye, the brain sorts everything into three tug-of-wars. That's why there's no “reddish green” and no “yellowish blue”. Try to imagine one!</p>
${flow([{ e: "🔴⚔️🟢", t: "red / green", c: "var(--n-pink)" }, { e: "🔵⚔️🟡", t: "blue / yellow", c: "var(--n-yellow)" }, { e: "⚫⚔️⚪", t: "dark / light", c: "var(--n-purple)" }], "The last one is the most important: we read <b>shapes and letters</b> almost only with light and dark.")}
${quiz([
  { q: "Why can a screen show every color with only red, green and blue dots?", opts: ["Because those are the only colors in the world", "Because the eye only has three kinds of color helpers", "Because it's cheaper"], ok: 1, why: "A screen doesn't make yellow light. It just tickles your helpers the same way yellow would." },
  { q: "Thin blue letters on black are hard to read. Why?", opts: ["Blue is dark, and we have the fewest blue helpers", "Blue is too bright", "The screen's broken"], ok: 0, why: "Only a few percent of the cones are for blue, and there are none in the very center." },
])}
${recap(["Three kinds of cones make <b>millions</b> of colors.", "You only see sharply in the middle.", "Shapes are read by <b>light and dark</b>, not by hue."])}`,
  });

  UX.add({
    id: "mixing", part: "light", level: 1, minutes: 7, short: "Mixing colors",
    title: "Mixing: light or paint?",
    tag: "RGB and CMYK. All together make white, or all together make mud.",
    html: () => `
${stage("mixing", "Three lamps, three paints")}
${eli5(`<p>Mix all the <b>paints</b> in your box, and you get brown mud. 💩 Mix all the colors of <b>light</b>, and you get shiny white. ✨ Same colors, opposite result! Because paint <b>takes away</b> light, and lamps <b>add</b> it.</p>`, "🎨")}
${lab("mix", "Mixing station", "Lamps on the left, ink on the right")}
<div class="grid g2">
  <div class="card c-top" style="--c:#22c983"><h4>💡 Light: RGB (adding)</h4><svg viewBox="0 0 300 220" class="sketch"><rect width="300" height="220" rx="14" fill="#14122a"/><g style="mix-blend-mode:screen"><circle cx="118" cy="84" r="66" fill="#f00" style="mix-blend-mode:screen"/><circle cx="182" cy="84" r="66" fill="#0f0" style="mix-blend-mode:screen"/><circle cx="150" cy="140" r="66" fill="#00f" style="mix-blend-mode:screen"/></g></svg><p>Screens, lamps, projectors. Starts at <b>black</b>. Red + green = <b>yellow</b> (really!). All of them = white.</p></div>
  <div class="card c-top" style="--c:#ff5aa5"><h4>🖨️ Ink: CMYK (taking away)</h4><svg viewBox="0 0 300 220" class="sketch"><rect width="300" height="220" rx="14" fill="#fff"/><g style="isolation:isolate"><circle cx="118" cy="84" r="66" fill="#0ff" style="mix-blend-mode:multiply"/><circle cx="182" cy="84" r="66" fill="#f0f" style="mix-blend-mode:multiply"/><circle cx="150" cy="140" r="66" fill="#ff0" style="mix-blend-mode:multiply"/></g></svg><p>Paper, print. Starts at <b>white</b>. <b>C</b>yan, <b>m</b>agenta, <b>y</b>ellow, plus blac<b>k</b>, because the three together only make dark brown.</p></div>
</div>
<h3>And what about red, yellow and blue?</h3>
<p>That's the painter's box from school (<b>RYB</b>). It works okay with paint, and it's hundreds of years old. But it was never quite right: with cyan, magenta and yellow you can mix far more colors. Painters still use the RYB <b>wheel</b>, because its opposites look nice together. You'll meet it in {{ch:wheel}}.</p>
<h3>Look closely: your screen is cheating</h3>
${sketch(720, 220, `
  ${[...Array(5)].map((_, r) => [...Array(7)].map((_, c) => `<g transform="translate(${30 + c * 34} ${18 + r * 36})"><rect width="9" height="30" rx="2" fill="#ff2a2a"/><rect x="10.5" width="9" height="30" rx="2" fill="#19d24a"/><rect x="21" width="9" height="30" rx="2" fill="#2a3bff" opacity=".18"/></g>`).join("")).join("")}
  <path class="ink" marker-end="url(#arr)" d="M290 106H380"/><text x="336" y="92" text-anchor="middle" class="small">step back</text><rect class="ink" x="404" y="22" width="170" height="170" rx="18" fill="#ffe81c"/><text class="on-n big" x="489" y="116" text-anchor="middle">yellow!</text><text x="596" y="90" class="small">There's no</text><text x="596" y="112" class="small">yellow lamp</text><text x="596" y="134" class="small">in your</text><text x="596" y="156" class="small">phone.</text>`, "Each pixel has three little lamps. Red and green on, blue off: your brain says “yellow”. Put a drop of water on your phone, and you can see them!")}
<h3>Why does the print look duller?</h3>
<p>Screens shine, paper doesn't. The set of all colors a device can show is called its <b>gamut</b>. Glowing green and hot pink on a screen simply don't exist in normal ink. For those, printers buy a ready-mixed pot: a <b>spot color</b>, for example from <b>Pantone</b>.</p>
${swatches([["#00ff5a", "screen green", "can't be printed"], ["#00a651", "the same in ink"], ["#ff00a8", "screen pink", "can't be printed"], ["#ec008c", "the same in ink"], ["#0000ff", "screen blue", "turns violet in print"], ["#2e3192", "the same in ink"]])}
${quiz([
  { q: "Red light + green light = ?", opts: ["Brown", "Yellow", "Purple"], ok: 1, why: "With paint it would be brown. With light: yellow." },
  { q: "Why does a printer need black ink as well?", opts: ["Because C + M + Y together only make a muddy dark brown", "Because black looks elegant", "It doesn't"], ok: 0, why: "It also saves ink, and makes letters crisp." },
  { q: "You design a poster on screen in glowing green. What do you do before printing?", opts: ["Nothing", "Check it in CMYK, or print a proof", "Make it even brighter"], ok: 1, why: "Better a small surprise today than 5,000 dull posters tomorrow." },
])}
${recap(["<b>Screen</b> = light = RGB = adds up to white.", "<b>Print</b> = ink = CMYK = adds up to dark.", "Not every color on screen can be printed."])}`,
  });

  UX.add({
    id: "wheel", part: "light", level: 1, minutes: 7, short: "The color wheel",
    title: "The color wheel",
    tag: "The rainbow bent into a circle. The most useful tool in this whole book.",
    html: () => `
${stage("wheel", "The giant wheel")}
${eli5(`<p>Take a rainbow and bend it until the ends touch. Violet and red are neighbors, as if it were planned! Now you have a <b>map of all the colors</b>. Neighbors are friends. Those on opposite sides are like cat and dog: they make each other louder.</p>`, "🎡")}
${lab("wheel", "Explore the wheel", "Turn it, tap a color, meet its family")}
<h3>Built in three steps</h3>
<div class="grid g3">
  ${[["1. Three primaries", "Everything else is mixed from them.", [0, 4, 8]], ["2. Three secondaries", "Two primaries mixed half and half.", [0, 2, 4, 6, 8, 10]], ["3. Six tertiaries", "What's in between. Twelve in all!", [...Array(12)].map((_, i) => i)]].map(([t, d, on]) => `<div class="card center"><svg viewBox="-60 -60 120 120" style="width:170px;max-width:100%">${[...Array(12)].map((_, i) => { const a = (i - 0.5) / 12 * 2 * P, b = (i + 0.5) / 12 * 2 * P, X = (r, w) => `${(Math.sin(w) * r).toFixed(1)} ${(-Math.cos(w) * r).toFixed(1)}`; return `<path d="M${X(54, a)}A54 54 0 0 1 ${X(54, b)}L${X(24, b)}A24 24 0 0 0 ${X(24, a)}z" fill="${on.includes(i) ? `hsl(${i * 30} 92% 55%)` : "transparent"}" stroke="var(--ink)" stroke-width="1.5"/>`; }).join("")}</svg><h4>${t}</h4><p>${d}</p></div>`).join("")}
</div>
<p>This is the <b>light</b> wheel (red, green, blue). On the painter's wheel, the primaries are red, yellow and blue, and the opposite of red is green instead of cyan. <b>Neither is wrong</b>: one is for lamps, the other is for paint. You can switch between them in the lab.</p>
<h3>Warm side, cool side</h3>
<div class="grid g2">
  <div class="note" style="background:#ffd9b8"><h4 style="color:#1d1830">🔥 Warm: red, orange, yellow</h4><p>Fire and sun. Comes <b>toward</b> you, looks near, loud, cozy.</p></div>
  <div class="note blue"><h4>🧊 Cool: green, blue, violet</h4><p>Water and shade. Moves <b>back</b>, looks far, quiet, calm.</p></div>
</div>
${sketch(720, 200, `
  <defs><linearGradient id="wh-sky" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#b9d4f5"/><stop offset="1" stop-color="#e3edfb"/></linearGradient></defs><rect width="720" height="186" rx="14" fill="url(#wh-sky)"/><path d="M0 110L110 50L210 108L330 36L460 112L590 56L720 104V186H0z" fill="#a9bfe4"/><path d="M0 138L160 88L300 138L440 94L600 140L720 112V186H0z" fill="#7f9ec4"/><path d="M0 160Q180 120 360 154T720 146V186H0z" fill="#5e9a6b"/><path d="M0 176Q200 150 420 174T720 168V186H0z" fill="#e0802c"/><circle cx="130" cy="156" r="16" fill="#d8301c"/><circle cx="168" cy="162" r="12" fill="#d8301c"/>`, "The old painters' trick: warm in front, cool and pale in the back. Suddenly a flat picture has <b>depth</b>.")}
<h3>Four words from the wheel</h3>
${term([["Hue", "The name of the color: where it is on the wheel, from 0° to 360°.", "var(--n-red)"], ["Tint", "The color plus <b>white</b>. Pastel!", "var(--n-pink)"], ["Shade", "The color plus <b>black</b>. Dark and serious.", "var(--n-purple)"], ["Tone", "The color plus <b>gray</b>. Muted, grown-up.", "var(--n-blue)"]])}
<div class="card">${[["Tints", "#fff"], ["Pure hue", null], ["Tones", "#808080"], ["Shades", "#000"]].map(([n, w]) => `<div style="display:grid;grid-template-columns:86px repeat(8,1fr);gap:3px;align-items:center;margin-bottom:4px"><b class="hand">${n}</b>${[350, 25, 50, 90, 150, 200, 240, 290].map((h) => { const x = Hue.rgbHex(Hue.hslRgb([h, 90, 52])); return `<i style="height:34px;border-radius:7px;border:1.5px solid var(--ink);background:${w ? Hue.mix(x, w === "#fff" ? "#ffffff" : w === "#000" ? "#000000" : w, 0.5, "srgb") : x}"></i>`; }).join("")}</div>`).join("")}</div>
${quiz([
  { q: "What's opposite of blue on the light wheel?", opts: ["Yellow", "Red", "Violet"], ok: 0, why: "Blue light + yellow light = white. Opposites cancel each other out." },
  { q: "You want a button that jumps out of a cool blue page. Which color?", opts: ["A slightly lighter blue", "Orange", "Gray"], ok: 1, why: "Warm on cool, and almost exactly opposite on the wheel. Jump!" },
  { q: "Pastel pink is…", opts: ["a shade of red", "a tint of red", "a tone of red"], ok: 1, why: "Red plus white = tint." },
])}
${recap(["The wheel is the rainbow with its ends tied together.", "Warm comes forward, cool steps back.", "<b>Tint</b> +white, <b>shade</b> +black, <b>tone</b> +gray."])}`,
  });

  UX.add({
    id: "hsl", part: "light", level: 1, minutes: 7, short: "Three knobs",
    title: "Every color has three knobs",
    tag: "Hue, saturation, lightness: once you can hear the three apart, you can make any color.",
    html: () => `
${stage("hsl", "The color tower")}
${eli5(`<p>A song has three things: <b>which note</b>, <b>how strong</b>, and <b>how high</b>. A color has three, too. <b>Which</b> one? (Red? Green?) <b>How strong?</b> (Screaming or shy?) <b>How light?</b> (Noon or midnight?) Turn three knobs, and you have every color in the world.</p>`, "🎛️")}
${lab("hsl", "Guess the color", "Turn three knobs until your color matches")}
<h3>The three knobs, one at a time</h3>
${[["🎨 Hue", "Which color? Once around the wheel, 0° to 360°.", (i) => `hsl(${i * 30} 85% 55%)`], ["🔊 Saturation", "How strong? From gray to screaming.", (i) => `hsl(340 ${i * 9}% 55%)`], ["☀️ Lightness", "How light? From black through the color to white.", (i) => `hsl(340 85% ${4 + i * 8.4}%)`]].map(([n, d, f]) => `<div class="card" style="margin-bottom:12px"><h4 style="margin:0">${n}</h4><p style="margin:2px 0 8px">${d}</p><div style="display:grid;grid-template-columns:repeat(12,1fr);gap:3px">${[...Array(12)].map((_, i) => `<i style="height:44px;border-radius:8px;border:1.5px solid var(--ink);background:${f(i)}"></i>`).join("")}</div></div>`).join("")}
<h3>What you can do with it</h3>
${comic([
  { e: "🟥", say: "One red", t: "You have one color, and need a whole app full." },
  { e: "🟥🔆", say: "L up", t: "Lighter for backgrounds, darker for text." },
  { e: "🟥🤫", say: "S down", t: "Less strong for the things that shouldn't shout." },
  { e: "🟥➡️🟧", say: "Turn H a little", t: "Its neighbor for the accent. Done: a family!" },
])}
<h3>The beginner's mistake: everything at 100%</h3>
${phones([
  { ok: false, t: "Scoops", h: `<div style="background:#ff0000;color:#ffff00;padding:10px;font-weight:800">HELLO ELLA</div><div style="background:#00ff00;color:#0000ff;padding:10px;font-weight:700">Cherry is back</div><div style="background:#ff00ff;color:#00ffff;padding:10px;font-weight:700">Order now</div><div style="background:#0000ff;color:#ff0000;padding:10px;font-weight:700">Your orders</div>`, cap: "Saturation 100%. Your eyes are begging for mercy." },
  { ok: true, t: "Scoops", h: `<div style="background:#ffe1e6;color:#5b1025;padding:10px;font-weight:800;border-radius:10px">Hello Ella</div><div style="background:#fff4ee;color:#5b1025;padding:10px;border-radius:10px">Cherry is back</div><span class="u-btn" style="--u-a:#c41f45">Order now</span><div style="color:#8a5360;padding:4px 2px">Your orders</div>`, cap: "One strong spot. The rest is light and quiet, but from the same family." },
])}
<h3>Three relatives: HSL, HSV, HSB</h3>
${table(["", "The third knob", "At the maximum", "Where you find it"], [["<b>HSL</b>", "lightness", "is <b>white</b>", "CSS: <code>hsl(340 85% 55%)</code>"], ["<b>HSV = HSB</b>", "value / brightness", "is the <b>pure color</b>", "the color picker in Figma, Photoshop…"]])}
<p>So “50%” means something different in each of them. If your numbers don't match: that's why.</p>
<div class="note"><h4>🤥 Little white lie</h4><p>HSL says yellow and blue at 50% are equally light. Your eyes say: never! That's fixed in {{ch:oklch}}.</p></div>
${quiz([
  { q: "You have a strong green and want a quiet background from the same family. Which knobs?", opts: ["Hue", "Lightness up, saturation down a bit", "Only saturation up"], ok: 1, why: "Keep the hue: it's the family name." },
  { q: "hsl(120 0% 50%): which color is this?", opts: ["Green", "Gray", "Black"], ok: 1, why: "Zero saturation = gray. It doesn't matter at all what the hue says." },
])}
${recap(["<b>Hue</b> = which, <b>saturation</b> = how strong, <b>lightness</b> = how light.", "Keep the hue, and turn the other two: there's your color family.", "Strong colors are spices. Don't serve a plate of pepper."])}`,
  });

  UX.add({
    id: "codes", part: "light", level: 2, minutes: 8, short: "Color codes",
    title: "Secret codes: #FF5FA2",
    tag: "Hex, RGB, HSL, CMYK, Pantone: six addresses for the same color.",
    html: () => `
${stage("codes", "The color safe")}
${eli5(`<p>Your house has an address. You can also say “the third one after the bakery”, or point to it on a map. <b>It's always the same house.</b> Colors also have several addresses. #FF5FA2 looks like a secret code, but you can crack it in two minutes.</p>`, "🕵️")}
<h3>Crack the hex code</h3>
<div class="hexrow" style="display:grid;grid-template-columns:auto repeat(3,minmax(0,1fr));gap:8px;align-items:stretch">
  <div class="card center" style="display:grid;place-items:center;font:800 2rem var(--f-code)">#</div>
  ${[["FF", "#ff0000", "red", "255", "all the way up"], ["5F", "#005f00", "green", "95", "about a third"], ["A2", "#0000a2", "blue", "162", "almost two thirds"]].map(([h, c, n, v, t]) => `<div class="card center" style="border-top:12px solid ${c}"><b style="font:800 1.9rem var(--f-code)">${h}</b><div>${n}: <b>${v}</b></div><div class="muted">${t}</div></div>`).join("")}
</div>
<p style="margin-top:12px">Three lamps, each from <b>00</b> (off) to <b>FF</b> (full blast). People count to 9 because they've ten fingers. Computers like to count to <b>F</b>: 0 1 2 3 4 5 6 7 8 9 A B C D E F. Two digits make 16 × 16 = <b>256</b> steps. And 256 × 256 × 256 = <b>16.7 million</b> colors!</p>
${lab("convert", "The translator", "One color, all its addresses")}
<h3>Learn to read it without a calculator</h3>
${swatches([["#ff0000", "only red"], ["#ffff00", "red + green = yellow"], ["#ffffff", "all on = white"], ["#000000", "all off = black"], ["#808080", "all the same = gray"], ["#1a1a2e", "all low = dark"], ["#ffd6e8", "all high = pastel"], ["#c0392b", "R is the biggest = reddish"]])}
<h3>Which code for what?</h3>
${table(["Code", "Looks like", "Made for", "Good to know"], [
  ["<b>Hex</b>", "<code>#FF5FA2</code>", "web, apps, everyday", "two more digits = see-through: <code>#FF5FA280</code>"],
  ["<b>RGB</b>", "<code>rgb(255 95 162)</code>", "screens", "the same as hex, with normal numbers"],
  ["<b>HSL</b>", "<code>hsl(335 100% 69%)</code>", "making variations by hand", "three understandable knobs"],
  ["<b>OKLCH</b>", "<code>oklch(0.71 0.20 358)</code>", "palettes, modern CSS", "lightness that's true. {{ch:oklch}}!"],
  ["<b>CMYK</b>", "<code>0 63 36 0</code>", "printing", "depends on paper and ink"],
  ["<b>Pantone</b>", "<code>PMS 212 C</code>", "logos on mugs, shirts, flags", "a real pot of paint with a number"],
  ["<b>Name</b>", "<code>hotpink</code>", "trying things out", "CSS knows 148 of them, even <code>papayawhip</code>"],
])}
${UX.codeBox(`
  .button {
    background: #FF5FA2;              /* hex */
    background: rgb(255 95 162);      /* the same */
    background: hsl(335 100% 69%);    /* the same */
    background: oklch(0.71 0.20 358); /* the same, almost */
    border: 2px solid rgb(0 0 0 / 20%); /* see-through black */
  }`, { lang: "css", title: "button.css" })}
<div class="note pink"><h4>🦄 The story behind one code</h4><p><code>#663399</code> is called <b>rebeccapurple</b>. It was added to CSS in 2014 in memory of Rebecca, the six-year-old daughter of web pioneer Eric Meyer. Purple was her favorite color.</p></div>
${quiz([
  { q: "#00FF00 is…", opts: ["pure green", "pure blue", "dark gray"], ok: 0, why: "Red off, green at full blast, blue off." },
  { q: "#E8E8E8 is…", opts: ["a bright red", "a light gray", "a dark blue"], ok: 1, why: "Three equal pairs always make a gray. And E8 is high, so it's light." },
  { q: "The logo should look exactly the same on a mug, a T-shirt and a truck. What do you use?", opts: ["The hex code", "A Pantone color", "A screenshot"], ok: 1, why: "Ready-mixed paint with a number. Every printer in the world knows it." },
])}
${recap(["Hex = three lamps, 00 to FF: <b>RRGGBB</b>.", "Different codes, same house.", "Screen: hex, RGB, OKLCH. Print: CMYK, Pantone."])}`,
  });

  UX.add({
    id: "oklch", part: "light", level: 3, minutes: 8, short: "True lightness",
    title: "The ruler that tells the truth",
    tag: "Perceptual color spaces: why HSL lies about lightness, and how OKLCH fixes it.",
    html: () => `
${stage("oklch", "HSL's bumpy road, OKLCH's smooth road")}
${eli5(`<p>Two kids both say they are “50% tall”. But one is a giant and one is a gnome! They used <b>different rulers</b>. HSL gives each color its own ruler. <b>OKLCH gives them all the same one</b>, made for human eyes.</p>`, "📏")}
<h3>See the lie</h3>
<p>All of these have <b>the same lightness</b>: 50%, says HSL. Really? Now look at them without color:</p>
<div class="card">${[["HSL 50%", (h) => `hsl(${h} 100% 50%)`, 0], ["in gray", (h) => `hsl(${h} 100% 50%)`, 1], ["OKLCH 0.7", (h) => Hue.oklch(0.7, 0.14, h), 0], ["in gray", (h) => Hue.oklch(0.7, 0.14, h), 2]].map(([n, f, g]) => `<div style="display:grid;grid-template-columns:86px repeat(8,1fr);gap:3px;align-items:center;margin-bottom:${g ? 14 : 4}px"><b class="hand">${n}</b>${[0, 45, 60, 120, 180, 225, 240, 300].map((h) => { const x = g === 1 || n === "HSL 50%" ? Hue.rgbHex(Hue.hslRgb([h, 100, 50])) : f(h); return `<i style="height:40px;border-radius:7px;border:1.5px solid var(--ink);background:${g ? Hue.cvd(x, "mono") : x}"></i>`; }).join("")}</div>`).join("")}<p class="muted" style="margin:0">Above, yellow shines and blue is almost black. Below, all have nearly the same gray. <b>That's</b> equal lightness.</p></div>
${lab("perceptual", "HSL against OKLCH", "Turn the hue, and watch the lightness")}
<h3>Three honest knobs</h3>
${term([["L: lightness", "0 = black, 1 = white. 0.7 looks equally light in <b>every</b> color.", "var(--n-yellow)"], ["C: chroma", "How strong. 0 = gray. The limit is different for every hue: there's no such thing as a dark, glowing yellow.", "var(--n-pink)"], ["H: hue", "0° to 360°, as you know it. (Red is at about 29°, not at 0.)", "var(--n-blue)"]])}
<h3>What's it good for?</h3>
<div class="grid g3">
  <div class="note"><h4>🪜 Even steps</h4><p>Palettes from light to dark where each step is equally big. {{ch:palette}}</p></div>
  <div class="note green"><h4>👓 Safe contrast</h4><p>Change the hue, and the text still stays readable.</p></div>
  <div class="note pink"><h4>🌈 Clean gradients</h4><p>No gray mud in the middle. {{ch:gradients}}</p></div>
</div>
<h3>This book does it, too</h3>
<p>Have you noticed? <b>Every chapter has its own color.</b> The book walks once around the wheel. We only change <b>one number</b>, the hue. Lightness and chroma stay the same, so you can read everything everywhere. Try it:</p>
<div class="card"><div class="chips">${[[20, "20°"], [80, "80°"], [145, "145°"], [210, "210°"], [265, "265°"], [330, "330°"]].map(([h, t]) => `<button type="button" class="chip" style="background:${Hue.oklch(0.79, 0.16, h)};color:#1d1830;min-height:44px" onclick="document.documentElement.style.setProperty('--h',${h})">${t}</button>`).join("")}<button type="button" class="chip" style="min-height:44px" onclick="UX.paintPage()">↺ back</button></div></div>
${UX.codeBox(`
  :root { --h: 145; }                        /* the only thing that changes */

  .heading { color:      oklch(0.50 0.16 var(--h)); }  /* dark: for text */
  .sticker { background: oklch(0.79 0.16 var(--h)); }  /* vivid: for big spots */
  .wash    { background: oklch(0.95 0.04 var(--h)); }  /* pale: for paper */`, { lang: "css", title: "the trick of this book" })}
<p class="muted">OKLCH was built on <b>OKLab</b>, published in 2020 by Björn Ottosson. All big browsers have understood it since 2023. Older relatives: CIELAB (1976) and LCH.</p>
<details class="fold"><summary><span>🤓</span><b>For experts: gamuts and P3</b></summary><div><p>Not every combination of L, C and H can be shown on a screen. Classic screens know <b>sRGB</b>; newer phones and laptops know <b>Display P3</b>, with roughly a quarter more colors: redder reds, greener greens. OKLCH can name them all. If a color is out of reach, the browser picks one that's close. Always check your strongest colors on an ordinary screen.</p></div></details>
${quiz([
  { q: "White text is readable on your blue button. You only change the hue to yellow in HSL. And now?", opts: ["It stays readable, the lightness is the same", "It's unreadable: yellow is really much lighter", "The text turns yellow"], ok: 1, why: "HSL's “50%” fooled you. In OKLCH, the lightness would have stayed." },
  { q: "Why is there no dark, glowing yellow?", opts: ["Because nobody's invented it yet", "Because a yellow that gets darker can't be strong anymore: it turns into olive or brown", "It does exist"], ok: 1, why: "Every hue has its own point where it's strongest. For yellow it's way up, for blue way down." },
])}
${recap(["HSL's lightness is a guess, <b>OKLCH's is measured on eyes</b>.", "Same L = equally light, for every hue.", "Change the hue, keep L: the contrast stays."])}`,
  });

  UX.add({
    id: "illusions", part: "light", level: 2, minutes: 7, short: "Color illusions",
    title: "Colors lie!",
    tag: "Simultaneous contrast and other illusions: a color looks different depending on who's standing next to it.",
    html: () => `
${stage("illusions", "The same gray, twice")}
${eli5(`<p>Put one hand in cold water and one in hot water. Then put both in <b>lukewarm</b> water. One hand says “warm!”, the other says “cold!”. <b>The water is the same.</b> Your eyes do this with colors all the time.</p>`, "🖐️")}
<h3>Are the two small squares the same?</h3>
<div class="grid g2" style="gap:0"><div style="background:#ffb000;padding:40px;display:grid;place-items:center"><i style="width:84px;height:84px;background:#b5763a"></i></div><div style="background:#5a1e8a;padding:40px;display:grid;place-items:center"><i style="width:84px;height:84px;background:#b5763a"></i></div></div>
<p style="margin-top:10px">Yes. <b>Exactly the same.</b> You don't believe it? Prove it yourself:</p>
${lab("illusion", "The proof machine", "Pull the neighbors away, and see the truth")}
<h3>Four tricks colors play</h3>
<div class="pics">
  <div><div class="p" style="padding:0"><svg viewBox="0 0 200 120"><rect width="100" height="120" fill="#16142a"/><rect x="100" width="100" height="120" fill="#f5f2ff"/><rect x="32" y="42" width="36" height="36" fill="#8a88a0"/><rect x="132" y="42" width="36" height="36" fill="#8a88a0"/></svg></div><div class="b"><h4>Light and dark</h4>The same gray looks lighter on black, and darker on white.</div></div>
  <div><div class="p" style="padding:0"><svg viewBox="0 0 200 120"><rect width="100" height="120" fill="#e2203a"/><rect x="100" width="100" height="120" fill="#12a577"/><rect x="32" y="42" width="36" height="36" fill="#a9977a"/><rect x="132" y="42" width="36" height="36" fill="#a9977a"/></svg></div><div class="b"><h4>Hue</h4>On red it looks greenish, on green it looks reddish.</div></div>
  <div><div class="p" style="padding:0"><svg viewBox="0 0 200 120"><rect width="200" height="120" fill="#e00022"/><path d="M0 12h200M0 32h200M0 52h200M0 72h200M0 92h200M0 112h200" stroke="#0a55ff" stroke-width="7"/></svg></div><div class="b"><h4>Flickering edges</h4>Strong red next to strong blue seems to <b>wobble</b>. Never use it for text!</div></div>
  <div><div class="p" style="padding:0"><svg viewBox="0 0 200 120"><rect width="200" height="120" fill="#fff"/><rect x="18" y="24" width="72" height="72" fill="#2f5bea"/><rect x="146" y="52" width="14" height="14" fill="#2f5bea"/></svg></div><div class="b"><h4>Size</h4>A big surface looks stronger than a small one. So a <b>tiny</b> icon needs more color than a wall.</div></div>
</div>
<h3>The dress that split the internet</h3>
<p>In February 2015 there was a photo of a dress. Millions of people argued: <b>blue and black</b>? Or <b>white and gold</b>? It was blue and black. But the photo didn't tell you what light it was in, so every brain guessed. One guessed “shade”, one “sunshine”, and each was totally sure.</p>
<h3>What to do about it</h3>
${dodont(["Always judge a color <b>where it will live</b>, never alone", "Look at small icons at their real size", "Give grays a tiny bit of your brand's hue", "When in doubt: measure, don't guess ({{ch:contrast}})"], ["Pick a color from a white page and put it on black", "Red text on blue, or green on red", "Trust a color after staring at it for an hour"])}
${ba({ t: "The gray that turns green", app: "Night", bad: `<div style="background:#5a1230;margin:-14px;padding:16px;flex:1;color:#fff"><b>Cherry night</b><p style="color:#8c8c8c;margin:8px 0">This gray looks greenish and sad, although it's perfectly neutral.</p><p style="color:#8c8c8c">Open until 11 pm</p></div>`, good: `<div style="background:#5a1230;margin:-14px;padding:16px;flex:1;color:#fff"><b>Cherry night</b><p style="color:#eebfce;margin:8px 0">A gray with a drop of pink feels neutral here. And it can be read.</p><p style="color:#eebfce">Open until 11 pm</p></div>`, why: ["On a colored background, pure gray looks dirty", "Use a light tint of the <b>background color</b> instead", "This also fixed the contrast"] })}
${quiz([
  { q: "Two charts use the same green, but in one it looks much lighter. Why?", opts: ["One screen's broken", "The background is darker there", "The file was saved wrong"], ok: 1, why: "The neighbors decide. That's called simultaneous contrast." },
  { q: "What helps when you can't trust your eyes?", opts: ["Look harder", "Measure with the color picker", "Ask the boss"], ok: 1, why: "The number doesn't lie. But also remember: people see with eyes, not with numbers. You need both." },
])}
${recap(["A color is never alone. Its <b>neighbors</b> change it.", "Red and blue side by side flicker.", "Judge colors in place, and measure when in doubt."])}
${deeper([["Josef Albers, Interaction of Color (the classic)", "https://interactionofcolor.com/"]])}`,
  });
})();
