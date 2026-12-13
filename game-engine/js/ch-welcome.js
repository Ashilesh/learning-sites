/* World 1 · Press start — what-is, who-is-who, inside, one-frame, history, beyond, first-game */
(function () {
  const { stage, eli5, flips, table, quiz, recap, term, comic, flow, sketch, steps, seq, lab, play, deeper, bars } = GE;

  GE.add({
    id: "what-is", part: "welcome", level: 1, minutes: 7,
    title: "What is a game engine?", short: "What is it?",
    tag: "The machine hidden inside every game. It does the boring 90 %, so you can do the fun 10 %.",
    html: () => `
    <div class="split">
      <div>
        <p>Think of any two games: a racing game and a game about a farming dinosaur. They look totally different. But <b>both</b> have to draw pictures, play sounds, read your thumbs, notice when things bump, and do it all again many times a second.</p>
        <p>Writing all that takes years. So clever people put it in a box that everybody can reuse. That box is a <b>game engine</b>: <span class="hl">the shared machinery under a game</span>.</p>
        <p>You bring the dinosaur. The engine brings gravity.</p>
      </div>
      ${stage("what-is", "Same engine, different games", "press a button")}
    </div>
    ${eli5(`<p>You want to build a <b>car</b>. Do you start by melting metal for the motor? No! You take a finished motor and think about the fun things: the colour, the seats, the flames on the side. A game engine is the <b>motor for a game</b>. It even has the same name.</p>`, "🚗")}
    <div class="block"><h3 class="block-title">🎬 Our story: a game called Starfrog</h3>
      ${comic([
        { e: "🐼🎂", say: "A game for my sister!", t: "Mika draws a frog, some stars and a sky. <b>Beautiful.</b> Then she presses “play”…" },
        { e: "🐸🧊", say: "…", t: "Nothing. It's a <b>picture</b>. Pictures don't jump, fall, or go “boing”." },
        { e: "🐼📚", say: "900 pages of maths?!", t: "To make it move she'd need drawing code, gravity, sound, input… <b>years</b> of work." },
        { e: "⚙️👋", say: "I do that all day.", t: "Along comes <b>Turbo</b>, the engine. Gravity? Built in. Sound? Built in." },
        { e: "🐸⭐", say: "Boing!", t: "Mika only says <i>what</i> should happen: “space means jump”. Turbo does the <i>how</i>." },
        { e: "🐼🐸🎉", say: "It's alive!", t: "By the end of this book <b>you</b> play the finished game, and know how every bit of it works." },
      ])}
      <p>Impatient? The finished game waits in {{ch:project}}. You can play it now and come back.</p>
    </div>
    <div class="block"><h3 class="block-title">🎁 What's in the box?</h3>
      ${flips([
        { e: "🎨", t: "It paints", c: "var(--n-purple)", back: "<p>The <b>renderer</b> turns shapes, colours and lights into a picture. 60 or more times a second ({{ch:pipeline}}).</p>" },
        { e: "🍎", t: "It drops things", c: "var(--n-green)", back: "<p>The <b>physics</b> engine knows gravity, bouncing, friction, and who bumped into whom ({{ch:physics}}).</p>" },
        { e: "🎮", t: "It listens", c: "var(--n-yellow)", back: "<p>Keyboard, controller, touch, motion. You ask “does the player want to jump?” and not “is wire 7 at 3 volts?” ({{ch:input}}).</p>" },
        { e: "🔊", t: "It sings", c: "var(--n-orange)", back: "<p>Plays and mixes hundreds of sounds, so that the waterfall really is on your left ({{ch:audio}}).</p>" },
        { e: "🧠", t: "It thinks", c: "var(--n-pink)", back: "<p>Finds a way through the maze for the ghost, plays the right animation, runs your own rules ({{ch:ai}}, {{ch:scripting}}).</p>" },
        { e: "🛠️", t: "It's a workshop", c: "var(--n-teal)", back: "<p>Most engines bring an <b>editor</b>: you place trees with the mouse and press ▶ to try ({{ch:editor}}).</p>" },
      ])}
    </div>
    <div class="block"><h3 class="block-title">👀 What does using one look like?</h3>
      <p>This is a real, complete program for the little engine in this book. Guess what it does:</p>
      ${$js`
        const frog = add("frog", 160, 90);

        update((dt) => {
          if (key("left"))  frog.x -= 90 * dt;
          if (key("right")) frog.x += 90 * dt;
        });
      `}
      <p>Four lines to walk a frog. Opening a window, loading the picture, drawing it, reading the keyboard, keeping the speed the same on every computer: <b>the engine did all of that</b>. You'll run it yourself in {{ch:first-game}}.</p>
    </div>
    <div class="block"><h3 class="block-title">🤔 Do I really need one?</h3>
      ${table(["You want to make…", "Without an engine", "With an engine"], [
        ["🏓 Pong", "a weekend", "an hour"],
        ["🏃 a jump & run with 20 levels", "months (half of it on tools)", "some weeks, mostly drawing levels"],
        ["🌍 a 3D adventure on PC and console", "a team, for years, before the first level", "start building the world on day one"],
        ["🧠 …to <b>understand</b> how games work", { c: "yes", t: "the best school there is! ({{ch:build-own}})" }, "you can also look inside open-source engines"],
      ])}
    </div>
    ${quiz([
      { q: "What is a game engine?", opts: ["The fastest part of a graphics card", "Reusable software that does the jobs every game needs", "A website where you buy games"], ok: 1, why: "Drawing, physics, sound, input, tools: written once, used by thousands of games." },
      { q: "Mika changes the frog into a dragon and the stars into gold. What happens to the engine?", opts: ["Nothing, it stays the same", "It has to be rewritten", "It becomes a dragon engine"], ok: 0, why: "The engine doesn't know about frogs. That's exactly why it can be reused." },
      { q: "Which of these is the job of the <b>game</b>, not the engine?", opts: ["Drawing triangles quickly", "Deciding that three stars open the door", "Reading the controller"], ok: 1, why: "Rules, story, levels and characters are yours. The rest is machinery." },
    ])}
    ${recap(["A game engine is reusable machinery: drawing, physics, sound, input, tools.", "You describe <b>what</b> should happen. The engine handles <b>how</b>.", "Engine = the motor. Game = the car with flames on the side."])}`,
  });

  GE.add({
    id: "who-is-who", part: "welcome", level: 1, minutes: 6,
    title: "Game, engine, library, editor: who's who?", short: "Who's who?",
    tag: "Five words that everybody mixes up, sorted out with a kitchen.",
    html: () => `
    <div class="split">
      <div>
        <p>“I'm making a game in Unity.” “We built our own engine.” “I only use a library.” What's the difference?</p>
        <p>It's a question of <b>who is in charge</b>. With a <b>library</b>, <i>your</i> code runs and calls the library when it needs help. With an <b>engine</b>, <span class="hl">the engine runs, and calls <i>your</i> code</span> when it's your turn: “Frame 4,312! Anybody want to move?”</p>
        <p>Programmers call this the <b>Hollywood principle</b>: “Don't call us, we call you.”</p>
      </div>
      ${stage("who-is-who", "Who calls whom?", "press a button")}
    </div>
    ${eli5(`<p>A <b>library</b> is a <b>mixer</b>: you're cooking, and you switch it on when you need it. A <b>framework</b> is a <b>recipe box</b>: the steps are fixed, you pick the ingredients. An <b>engine</b> is a <b>restaurant kitchen</b> with cooks, ovens and a head chef who rings the bell. You bring the menu.</p>`, "👩‍🍳")}
    <div class="block"><h3 class="block-title">🗂️ The whole family</h3>
      ${term([
        ["🎮 Game", "Your rules, levels, art, sound and story. The part that nobody else has.", "var(--n-green)"],
        ["⚙️ Engine", "The running machinery (<b>runtime</b>) plus usually the tools. Unity, Unreal, Godot, GameMaker, Bevy.", "var(--n-blue)"],
        ["🛠️ Editor", "The app you click around in. It's <b>not</b> shipped with your game ({{ch:editor}}).", "var(--n-teal)"],
        ["🏗️ Framework", "Gives you a loop and structure, but few tools. MonoGame, LÖVE, Phaser, libGDX.", "var(--n-yellow)"],
        ["📦 Library", "Does one job when asked. SDL (windows, input), Box2D and Jolt (physics), three.js (3D drawing).", "var(--n-orange)"],
        ["🧩 Middleware", "A bought-in specialist inside an engine: FMOD and Wwise for sound, Havok for physics.", "var(--n-pink)"],
        ["🧱 Graphics API", "How software talks to the graphics card: Direct3D 12, Vulkan, Metal, WebGPU ({{ch:gpu}}).", "var(--n-purple)"],
      ])}
    </div>
    <div class="block"><h3 class="block-title">📏 From “do it all yourself” to “just play”</h3>
      ${flow([
        { e: "🧱", t: "Graphics API", s: "you draw every triangle by hand", c: "var(--n-purple)" },
        { e: "📦", t: "Library", s: "SDL, Box2D", c: "var(--n-orange)" },
        { e: "🏗️", t: "Framework", s: "LÖVE, Phaser", c: "var(--n-yellow)" },
        { e: "⚙️", t: "Engine", s: "Godot, Unity, Unreal", c: "var(--n-blue)" },
        { e: "🏰", t: "Game maker", s: "Scratch, Roblox Studio, Mario Maker, UEFN", c: "var(--n-green)" },
      ], "Left: total freedom, lots of work. Right: quick success, but you play by somebody else's rules.")}
    </div>
    <div class="block"><h3 class="block-title">🧅 Who wrote what in a finished game?</h3>
      ${bars([
        { label: "⚙️ engine code", v: 88, text: "millions of lines, shared", c: "var(--blue)" },
        { label: "🎮 game code", v: 30, text: "tens to hundreds of thousands", c: "var(--green)" },
        { label: "🎨 art & sound", v: 98, text: "most gigabytes on your disk", c: "var(--pink)" },
      ], "A feeling for the sizes, not a measurement. It differs a lot from game to game.")}
    </div>
    ${quiz([
      { q: "Your code calls <code>physics.step()</code> whenever it likes. What's that physics thing?", opts: ["A library", "An engine", "A console"], ok: 0, why: "You're in charge and you call it: that's a library." },
      { q: "You write <code>_process(delta)</code> and something else calls it every frame. What are you using?", opts: ["A library", "An engine or framework", "Magic"], ok: 1, why: "It calls you. Hollywood principle! (<code>_process</code> is how Godot does it.)" },
      { q: "Players buy your Unity game. Do they get the Unity editor too?", opts: ["Yes", "No, only the runtime"], ok: 1, why: "The editor stays in your workshop. The game ships with just the running part." },
    ])}
    ${recap(["Library: you call it. Engine: it calls you.", "Runtime = the part that ships with the game. Editor = your workshop.", "More comfort usually means less control. Pick the spot on the ladder that fits your project."])}`,
  });

  GE.add({
    id: "inside", part: "welcome", level: 1, minutes: 8,
    title: "The whole machine on one page", short: "The whole machine",
    tag: "Open the hood. Every engine in the world has roughly these parts.",
    html: () => `
    <div class="split">
      <div>
        <p>Unity, Unreal, Godot, or the secret engine of a big studio: open any of them and you find the <b>same organs</b>. They have different names and different strengths, but the same jobs.</p>
        <p>In the middle beats the <b>game loop</b>. Around it sit the <b>systems</b>. Each does one job and shares one thing with the others: <span class="hl">the world</span>, a big list of everything that exists right now.</p>
      </div>
      ${stage("inside", "Turbo, opened", "tap the parts")}
    </div>
    ${eli5(`<p>Your body works the same way! <b>Eyes and ears</b> (input), <b>brain</b> (game logic and AI), <b>muscles and bones</b> (animation and physics), <b>voice</b> (audio), <b>face</b> (graphics). And the <b>heartbeat</b> keeps them all in step. That's the game loop.</p>`, "🫀")}
    <div class="block"><h3 class="block-title">🗺️ The map of an engine</h3>
      ${sketch(760, 430, `
        <rect x="20" y="14" width="720" height="58" rx="8" class="ink f-green"/><text x="380" y="39" text-anchor="middle" class="big on-n">🎮 Your game: rules, levels, characters</text><text x="380" y="61" text-anchor="middle" class="small on-n">scripts · scenes · prefabs</text>
        <g class="rough"><rect x="20" y="92" width="108" height="76" rx="8" class="ink f-purple"/><rect x="142" y="92" width="108" height="76" rx="8" class="ink f-yellow"/><rect x="264" y="92" width="108" height="76" rx="8" class="ink f-orange"/><rect x="386" y="92" width="108" height="76" rx="8" class="ink f-pink"/><rect x="508" y="92" width="108" height="76" rx="8" class="ink f-teal"/><rect x="630" y="92" width="110" height="76" rx="8" class="ink f-blue"/></g>
        ${[["🎨", "rendering", 74], ["🍎", "physics", 196], ["🔊", "audio", 318], ["🦴", "animation", 440], ["🧠", "AI & paths", 562], ["🌐", "network", 685]].map(([e, t, x]) => `<text x="${x}" y="125" text-anchor="middle" style="font-size:26px">${e}</text><text x="${x}" y="154" text-anchor="middle" class="on-n">${t}</text>`).join("")}
        <rect x="20" y="188" width="720" height="64" rx="8" class="ink f-yellow"/><text x="380" y="214" text-anchor="middle" class="big on-n">💓 The loop and the world (entities, scenes, events)</text><text x="380" y="240" text-anchor="middle" class="small on-n">60+ times a second: input → update → draw</text>
        <rect x="20" y="272" width="720" height="58" rx="8" class="ink f-orange"/><text x="380" y="296" text-anchor="middle" class="on-n">🧰 Core: maths · memory · files & assets · jobs/threads · time · logging</text><text x="380" y="319" text-anchor="middle" class="small on-n">the plumbing nobody sees in a trailer</text>
        <rect x="20" y="350" width="720" height="58" rx="8" class="ink f-card"/><text x="380" y="374" text-anchor="middle">🔌 Platform layer: window · controller · graphics API · sound card</text><text x="380" y="397" text-anchor="middle" class="small">Windows, Linux, macOS, consoles, phones, browser</text>
      `, "Each floor only talks to the floors below it. That's how one game can run on five kinds of machines.")}
    </div>
    <div class="block"><h3 class="block-title">🔎 The parts and where to find them</h3>
      ${table(["Part", "Its question", "In this book"], [
        ["💓 Loop", "Is it time for the next picture?", "{{ch:game-loop}}, {{ch:delta-time}}"],
        ["🧩 World", "What exists, and where?", "{{ch:objects}}, {{ch:ecs}}, {{ch:scenes}}"],
        ["🎮 Input", "What does the player want?", "{{ch:input}}"],
        ["🎨 Renderer", "What does it look like from here?", "{{ch:sprites}} to {{ch:gpu}}"],
        ["🍎 Physics", "What falls, what touches?", "{{ch:physics}} to {{ch:joints}}"],
        ["🦴 Animation", "How does it bend?", "{{ch:animation}}, {{ch:ik}}"],
        ["🔊 Audio", "What can you hear from here?", "{{ch:audio}}"],
        ["🧠 AI", "What would a slime do?", "{{ch:ai}}, {{ch:pathfinding}}"],
        ["🌐 Network", "What do the others see?", "{{ch:networking}}"],
        ["📦 Assets", "Where is that picture, and is it loaded?", "{{ch:assets}}, {{ch:big-worlds}}"],
        ["🛠️ Editor", "How do people build with this?", "{{ch:editor}}"],
      ])}
    </div>
    ${quiz([
      { q: "Which part is the “heartbeat”?", opts: ["The renderer", "The game loop", "The editor"], ok: 1, why: "It decides when everybody gets their turn." },
      { q: "Why is there a separate platform layer at the bottom?", opts: ["So the rest of the engine doesn't care whether it's a phone or a PlayStation", "Because consoles are heavy", "To make it slower"], ok: 0, why: "Only the bottom floor changes per machine. Everything above stays the same." },
    ])}
    ${recap(["Every engine has a loop, a world, and systems around it.", "The systems talk through the world, not directly to each other, whenever possible.", "Layers: your game → systems → core → platform. Arrows only point down."])}`,
  });

  GE.add({
    id: "one-frame", part: "welcome", level: 1, minutes: 7,
    title: "The life of one frame", short: "One frame",
    tag: "You press jump. 16 thousandths of a second later there's a new picture. What happened in between?",
    html: () => `
    <div class="split">
      <div>
        <p>A game is a <b>flip-book</b>. Each page is called a <b>frame</b>. Show 60 pages a second and your brain says: “that moves!”</p>
        <p>But unlike a flip-book, nobody drew the pages in advance. The next page <b>depends on you</b>. So the engine has to think, move and paint each one <span class="hl">just before you see it</span>. At 60 pages a second it has <b>16.7 milliseconds</b> per page. A blink of an eye takes about 150.</p>
      </div>
      ${stage("one-frame", "The frame factory", "run one frame")}
    </div>
    ${eli5(`<p>Imagine you're drawing a flip-book <b>while</b> somebody is already flipping it. “Now the frog should jump!” they shout, and you have to draw that page before their thumb reaches it. If you're too slow, they see the old page twice. Gamers call that <b>lag</b> or a <b>stutter</b>.</p>`, "📖")}
    <div class="block"><h3 class="block-title">👣 Follow your thumb</h3>
      ${seq({
        title: "From button to boing",
        actors: [{ e: "👍", n: "You", c: "var(--n-yellow)" }, { e: "🎮", n: "Input", c: "var(--n-orange)" }, { e: "🧠", n: "Game logic", c: "var(--n-green)" }, { e: "🍎", n: "Physics", c: "var(--n-pink)" }, { e: "🎨", n: "GPU", c: "var(--n-purple)" }],
        steps: [
          { f: 0, t: 1, l: "press A", n: "The controller sends a tiny message. The engine collects everything that happened since the last frame." },
          { at: 1, l: "“jump” = yes", n: "The engine translates the button into an <b>action</b>. The game doesn't care if it was a key, a thumb or an eyebrow." },
          { f: 1, t: 2, l: "jump pressed!", n: "Your script runs: is the frog standing on the ground? Yes → give it speed upwards." },
          { f: 2, t: 3, l: "speed = up!", n: "Physics takes over and moves everything by one little time step: a bit of speed, a bit of gravity." },
          { at: 3, l: "bumps?", n: "Did anything touch? Frog and star: yes! The game is told: “you two met”." },
          { f: 3, t: 2, l: "star touched", n: "Your rule: star disappears, score + 1, play “pling”." },
          { f: 2, t: 4, l: "draw this list", n: "Everything the camera can see goes on a list: frog here, tree there. The graphics card starts painting." },
          { at: 4, l: "millions of pixels", n: "Triangles, textures, light, shadows, glow. Usually the biggest part of the time budget." },
          { f: 4, t: 0, l: "new picture!", n: "The finished picture goes to the screen. 16.7 ms are over. And now: <b>again</b>." },
        ],
      })}
    </div>
    <div class="block"><h3 class="block-title">⏱️ Where do the 16.7 ms go?</h3>
      ${bars([
        { label: "🎮 input", v: 4, text: "", c: "var(--yellow)" },
        { label: "🧠 scripts, AI", v: 26, text: "~3 ms", c: "var(--green)" },
        { label: "🍎 physics", v: 18, text: "~2 ms", c: "var(--pink)" },
        { label: "🦴 animation", v: 12, text: "~1 ms", c: "var(--orange)" },
        { label: "📋 draw list", v: 22, text: "~2.5 ms", c: "var(--teal)" },
        { label: "🎨 GPU paints", v: 88, text: "~12 ms, at the same time", c: "var(--purple)" },
      ], "An example, every game differs. The graphics card works in parallel, often one frame behind ({{ch:threads}}).")}
      ${table(["Frames per second", "Time per frame", "Feels like"], [
        ["24", "41.7 ms", "cinema. Fine for watching, sticky for playing"],
        ["30", "33.3 ms", "okay for slow games"],
        [{ c: "yes", t: "60" }, "16.7 ms", "smooth. The classic goal"],
        ["120", "8.3 ms", "butter. Fast screens and shooters"],
        ["90 in VR", "11.1 ms", "a must: slower makes people feel sick ({{ch:platforms}})"],
      ])}
      <p>Notice: going from 30 to 60 saves 16.7 ms per frame. From 60 to 120 only 8.3. That's why pros talk about <b>milliseconds</b>, not fps.</p>
    </div>
    ${quiz([
      { q: "Your game runs at 60 fps. How long may one frame take?", opts: ["1 second", "60 ms", "16.7 ms"], ok: 2, why: "1,000 ms ÷ 60 = 16.7 ms." },
      { q: "One frame needs 25 ms. What does the player see?", opts: ["A crash", "A stutter: the old picture stays a bit longer", "Wrong colours"], ok: 1, why: "The screen asks for a new page, but it isn't ready, so the old one is shown again." },
    ])}
    ${recap(["A frame is one page of a flip-book that's drawn while you flip.", "Order: input → logic → physics → reactions → draw.", "60 fps means 16.7 ms for everything. Think in milliseconds."])}`,
  });

  GE.add({
    id: "history", part: "welcome", level: 1, minutes: 7,
    title: "From Pong to Unreal", short: "History",
    tag: "How games went from soldered wires to engines that power films and hospitals.",
    html: () => `
    <div class="split">
      <div>
        <p>The first hit game, <b>Pong</b> (1972), had no engine. It didn't even have <b>software</b>! It was wired together from chips: to change the game, you needed a soldering iron.</p>
        <p>For twenty years nearly every game was built <b>from zero</b>. Then, in the early 90s, a small team called <b>id Software</b> split their shooter in two: the <span class="hl">machinery</span> and the <span class="hl">monsters</span>. And other people paid for the machinery. The word “game engine” was born.</p>
      </div>
      ${stage("history", "The road of engines", "walk along")}
    </div>
    ${eli5(`<p>At first every baker built their own <b>oven</b> before baking one cake. Then someone said: “Why don't I sell ovens?” Suddenly thousands of people could bake, and the cakes became much more interesting.</p>`, "🎂")}
    <div class="block"><h3 class="block-title">🕰️ The timeline</h3>
      <div class="timeline">
        <div><b>1972 · Pong</b><br>Pure electronics. No program, no engine.</div>
        <div><b>1980s · Every game from scratch</b><br>In assembly, for one machine, by one or two people. Nintendo's teams reuse scrolling code from game to game: baby engines. 1987: <b>SCUMM</b> runs a whole series of adventure games.</div>
        <div><b>1993 · Doom</b><br>Engine and content are neatly separated (WAD files). Players make their own levels, studios license the engine. <b>“Game engine” becomes a word.</b></div>
        <div><b>1996 · Quake</b><br>Real 3D, with its own scripting language. Its great-grandchildren still run today: Valve's first engine (GoldSrc) grew out of it.</div>
        <div><b>1998 · Unreal</b><br>Tim Sweeney's engine arrives with a lovely editor. Licensing becomes a business.</div>
        <div><b>2005 · Unity</b><br>Three friends in Copenhagen make an engine for everybody. Later: “build once, run on twenty platforms”.</div>
        <div><b>2014 · Godot goes open source</b><br>Born in Argentina, free for everyone, no strings attached. In 2015 Unreal becomes free to start with, too: pay when you succeed.</div>
        <div><b>2022 · Unreal Engine 5</b><br>Nanite and Lumen: film-quality models and live light ({{ch:ray-tracing}}).</div>
        <div><b>2023-24 · The fee that wasn't</b><br>Unity announces a fee per installation. Uproar. Many move to Godot. In 2024 Unity cancels it. Lesson: an engine is also a <b>contract</b> ({{ch:choose}}).</div>
        <div><b>2026 · Today</b><br>Unreal 5.9, Unity 6.6, Godot 4.8. AI paints part of the pixels, and the next generation is being built ({{ch:next}}).</div>
      </div>
    </div>
    <div class="block"><h3 class="block-title">📈 What got bigger?</h3>
      ${table(["Game", "Year", "People", "Size"], [
        ["🏓 Pong", "1972", "1 engineer", "0 bytes of software"],
        ["🍄 Super Mario Bros.", "1985", "a handful", "40 KB"],
        ["👹 Doom", "1993", "a handful", "about 12 MB (full version)"],
        ["🏎️ a big game today", "2020s", "hundreds to thousands", "100+ GB"],
        ["🌱 an indie hit today", "2020s", "often 1 to 5", "thanks to engines!"],
      ])}
      <p>That last line is the real revolution. <b>Stardew Valley</b> and <b>Undertale</b> were made mostly by one person each. Engines (and frameworks) made small teams mighty.</p>
    </div>
    ${quiz([
      { q: "What was so new about Doom's technology?", opts: ["It had sound", "The engine was cleanly separated from levels, monsters and art", "It was the first game ever"], ok: 1, why: "That's the idea behind every engine: swap the content, keep the machinery." },
      { q: "Why did the Unity fee of 2023 matter, even for people who never paid it?", opts: ["It showed that engine licences can change, so check the contract", "It made games bigger", "It was good for frogs"], ok: 0, why: "You'll live with an engine for years. Terms and trust are part of the choice." },
    ])}
    ${recap(["Early games were built from zero, every time.", "The 90s split machinery and content: the engine was born.", "2005-2015: engines became cheap or free, and small teams conquered the world."])}`,
  });

  GE.add({
    id: "beyond", part: "welcome", level: 1, minutes: 6,
    title: "What can you build with it?", short: "What can it do?",
    tag: "Games, of course. And films, cars, surgery training, museums and robots.",
    html: () => `
    <div class="split">
      <div>
        <p>A game engine is really a <b>world simulator with a fast camera</b>. It turned out that plenty of people need one who have never made a game.</p>
        <p>Whenever somebody says <span class="hl">“I want to walk around in it before it exists”</span>, there's probably a game engine behind it.</p>
      </div>
      ${stage("beyond", "One engine, six jobs", "spin the wheel")}
    </div>
    <div class="block"><h3 class="block-title">🌍 Six surprising places</h3>
      ${flips([
        { e: "🎬", t: "Films & series", c: "var(--n-purple)", back: "<p>For <b>The Mandalorian</b> the actors stood in front of a giant LED wall. The desert behind them was drawn live by Unreal Engine and moved with the camera. No green screen, no plane ticket.</p>" },
        { e: "🚗", t: "Cars", c: "var(--n-blue)", back: "<p>Car makers show models that aren't built yet, and some dashboards are drawn by a game engine (Unity and Unreal both have car versions).</p>" },
        { e: "🩺", t: "Medicine", c: "var(--n-pink)", back: "<p>Surgeons practise in VR on patients who can't be hurt. Others use calm game worlds against fear and pain.</p>" },
        { e: "🏛️", t: "Buildings", c: "var(--n-yellow)", back: "<p>Walk through the kitchen before the house exists. “Can the window be bigger?” is cheap now and very expensive later.</p>" },
        { e: "🤖", t: "Robots", c: "var(--n-green)", back: "<p>A robot may fall down 100,000 times in a simulated world, and walks in the real one afterwards. Self-driving cars learn rare situations the same way.</p>" },
        { e: "🚀", t: "Space & school", c: "var(--n-orange)", back: "<p>Astronaut training, flight simulators, museums, virtual experiments that may explode.</p>" },
      ])}
    </div>
    <div class="block"><h3 class="block-title">🎮 And games? What can one person do?</h3>
      ${table(["Dream", "Realistic for…", "What you need from this book"], [
        ["🏓 Pong, Snake, Flappy", "your first weekend", "{{ch:first-game}}, {{ch:game-loop}}"],
        ["🏃 a jump & run", "one person, some months", "{{ch:character}}, {{ch:sprites}}, {{ch:game-feel}}"],
        ["👻 a small 3D horror house", "one person, a year", "{{ch:lighting}}, {{ch:audio}}, {{ch:ai}}"],
        ["🏎️ online racing with friends", "a small team", "{{ch:networking}}, {{ch:physics}}"],
        ["🌍 a giant open world", "hundreds of people, 5+ years", "everything. And a lot of coffee"],
      ])}
      <p><b>Golden tip:</b> your first game should be so small that it feels silly. Finish it. Then make the next one a little bigger.</p>
    </div>
    <div class="block"><h3 class="block-title">🧩 Famous games and their engines</h3>
      ${table(["Engine", "You may know"], [
        ["Unity", "Hollow Knight, Pokémon GO, Genshin Impact, Among Us, Monument Valley"],
        ["Unreal", "Fortnite, Hellblade II, Black Myth: Wukong, Clair Obscur: Expedition 33"],
        ["Godot", "Brotato, Cassette Beasts, Dome Keeper, Buckshot Roulette"],
        ["GameMaker", "Undertale, Hyper Light Drifter, Hotline Miami"],
        ["their own", "Zelda, Minecraft, Red Dead Redemption 2, Doom, Cyberpunk 2077"],
      ])}
      <p>More animals live in the <a href="#/engine-zoo">engine zoo</a>.</p>
    </div>
    ${recap(["An engine is a world simulator with a fast camera.", "Films, cars, medicine, architecture, robots: they all borrow it.", "Start tiny. A finished small game teaches more than a giant unfinished one."])}`,
  });

  GE.add({
    id: "first-game", part: "welcome", level: 1, minutes: 12,
    title: "Your first game", short: "Your first game",
    tag: "A real engine, right here. Press play, then break it. Nothing can explode.",
    html: () => `
    <div class="split">
      <div>
        <p>This book has its own little engine. It's called <b>Tadpole</b> 🐸, it's real, and it's about 300 lines long. You program it in <b>JavaScript</b>, but don't worry: you can start by just <b>changing numbers</b>.</p>
        <p>Touch the game screen, use the arrow keys (or the buttons on a phone), then change the code and press <b>▶ Run my code</b>.</p>
      </div>
      ${stage("first-game", "Three ingredients", "build a game")}
    </div>
    ${play("hello", "Step 1: a frog that walks", "Change a number, press run. That's game development!", { pick: ["hello"], insp: false })}
    <div class="block"><h3 class="block-title">🔍 Read it like a recipe</h3>
      ${GE.stepper({ title: "Hello, frog: line by line", lang: "js", code: `
        const frog = add("frog", 160, 90);
        const speed = 90;

        update((dt) => {
          if (key("left"))  frog.x -= speed * dt;
          if (key("right")) frog.x += speed * dt;
        });`, steps: [
          { line: 1, note: "<b>Put something in the world.</b> A frog at 160 across, 90 down. The screen is 320 wide and 180 high, so that's the middle. Careful: in 2D games <b>y grows downwards</b>!" },
          { line: 2, note: "<b>A name for a number.</b> 90 pixels per second. Change it here and it changes everywhere." },
          { line: 4, note: "<b>Our turn!</b> The engine calls this 60 times a second. <code>dt</code> is the time since the last call: about 0.0167 seconds ({{ch:delta-time}})." },
          { line: 5, note: "<b>Ask, then act.</b> Is the left key down right now? Then x gets a tiny bit smaller: 90 × 0.0167 = 1.5 pixels." },
          { line: 6, note: "Same to the right. There's no “move” command: we just <b>change a number</b>, and the engine draws the frog at the new place." },
        ] })}
    </div>
    <div class="block"><h3 class="block-title">⭐ Step 2: rules, points and a way to lose</h3>
      <p>Walking isn't a game yet. A game needs a <b>goal</b>, a <b>danger</b> and a <b>reward</b>. Here's all three in 30 lines:</p>
      ${play("catch", "Catch the stars", "Three missed stars and it's over", { pick: ["catch", "flappy", "pong", "snake"] })}
      ${GE.steps([
        ["Make it faster", "Find <code>every(0.8</code> and try <code>0.3</code>."],
        ["Make it fairer", "Give yourself 10 <code>lives</code>."],
        ["Make it yours", "Change <code>\"frog\"</code> to <code>\"panda\"</code>. Catch <code>\"apple\"</code>s instead of stars (change it in all three places)."],
        ["Make it evil", `Add this line at the bottom: <code>every(2, () =&gt; add("rock", rand(320), -10, { vy: 120 }));</code> and this one: <code>hit(frog, "rock", () =&gt; lose());</code>`],
      ])}
    </div>
    <div class="block"><h3 class="block-title">🔍 The inspector</h3>
      <p>Under the game you see the <b>inspector</b>: a list of everything in the world and its numbers. Every engine has one. Tap <i>frog</i>, set <code>scale</code> to 5, and enjoy.</p>
    </div>
    <details class="fold"><summary><b>📋 All the words Tadpole understands</b></summary><div>
      ${table(["Word", "Does"], [
        ["<code>add(look, x, y, {…})</code>", "puts a thing in the world. Looks: frog, star, slime, ghost, spike, heart, ship, alien, rock, bird, apple, flag, crate, key, gem, cloud, panda, shot, box, ball"],
        ["<code>update(dt =&gt; …)</code>", "runs 60 times a second"],
        ["<code>key(\"left\")</code>, <code>pressed(\"jump\")</code>", "held down? · just pressed? Names: left, right, up, down, jump, fire"],
        ["<code>hit(a, \"star\", (a, b) =&gt; …)</code>", "runs when two things touch"],
        ["<code>every(sec, fn)</code>, <code>after(sec, fn)</code>", "again and again · once, later"],
        ["<code>map([\"..#\", …])</code>", "a level made of letters: # ground, B brick, = plank, * star, ^ spikes"],
        ["<code>sound(\"jump\")</code>", "jump, coin, hurt, boom, blip, shoot, bounce, win, lose"],
        ["<code>burst(x, y, color, n)</code>, <code>shake(n)</code>, <code>flash()</code>, <code>freeze(sec)</code>", "fireworks and wobble"],
        ["<code>hud(text)</code>, <code>label(text, x, y)</code>, <code>thing.say(text)</code>", "writing on the screen"],
        ["<code>win()</code>, <code>lose()</code>, <code>camera.follow(frog)</code>, <code>world.gravity</code>", "the rest of the magic"],
        ["thing: <code>x y vx vy angle spin scale flip alpha body gravity bounce drag solid ground wall</code>", "numbers you can read and change"],
      ])}</div></details>
    ${recap(["A game = things in a world + a rule that runs again and again.", "Moving means: change x and y a tiny bit, every frame.", "Change one number, look, change it back. That's how everybody learns this."])}`,
  });
})();
