/* World 6 · Senses & brains — audio, ui, ai, pathfinding, big-worlds, saving, networking */
(function () {
  const { stage, eli5, flips, table, quiz, recap, term, flow, sketch, lab, play, deeper, dodont, steps, bars, seq, tabs, stepper } = GE;

  GE.add({
    id: "audio", part: "sense", level: 2, minutes: 8,
    title: "Sound: half of the magic", short: "Audio",
    tag: "Close your eyes: you still know that rain is falling, that a monster is behind you, and that you're on wood.",
    html: () => `
    <div class="split">
      <div>
        <p>A sound is air that wobbles. A computer stores the wobble as a long list of numbers: <b>48,000 per second</b>. Playing = sending the numbers to the loudspeaker. Mixing two sounds = <b>adding</b> their numbers.</p>
        <p>The audio engine does that for hundreds of sounds at once, and asks of each one: <span class="hl">how far away, from which side, through which wall?</span></p>
      </div>
      ${stage("audio", "The ears of the world", "walk around")}
    </div>
    ${eli5(`<p>A bee flies past. First left loud and right quiet, then the other way round. With your eyes closed you could point at it! The game does the same trick: a bit louder in the left headphone = “the bee is on the left”.</p>`, "🐝")}
    ${lab("audio", "The sound kitchen", "Cook effects without a single sound file. Then move the bee.")}
    <div class="block"><h3 class="block-title">🎛️ The way to your ear</h3>
      ${flow([{ e: "💥", t: "Event", s: "“foot on wood”", c: "var(--n-yellow)" }, { e: "🎲", t: "Variation", s: "1 of 6 recordings, pitch ± 5 %", c: "var(--n-orange)" }, { e: "📍", t: "3D place", s: "distance, direction", c: "var(--n-blue)" }, { e: "🏛️", t: "Room", s: "echo, muffled behind walls", c: "var(--n-purple)" }, { e: "🎚️", t: "Buses", s: "music, effects, voices", c: "var(--n-green)" }, { e: "🎧", t: "You", c: "var(--n-pink)" }])}
      ${flips([
        { e: "🎲", t: "Never twice the same", c: "var(--n-yellow)", back: "<p>The same step sound 100 times = machine gun. Six recordings, random order, small pitch changes = real steps.</p>" },
        { e: "🦆", t: "Ducking", c: "var(--n-green)", back: "<p>Somebody speaks → the music ducks down by itself. You understand every word.</p>" },
        { e: "🎼", t: "Adaptive music", c: "var(--n-pink)", back: "<p>The same song in layers: calm, drums, choir. Enemy near → drums join in, exactly on the beat.</p>" },
        { e: "🧱", t: "Occlusion", c: "var(--n-orange)", back: "<p>Wall in between? Take the high tones away. It instantly sounds like “next door”.</p>" },
        { e: "🏛️", t: "Reverb", c: "var(--n-blue)", back: "<p>Cave, bathroom, forest: only the echo changes, and you know where you are.</p>" },
        { e: "🧍", t: "Voice limit", c: "var(--n-purple)", back: "<p>200 goblins shout. Play the 30 nearest and most important. Nobody misses the rest.</p>" },
      ])}
    </div>
    <div class="block"><h3 class="block-title">⏱️ Never late</h3>
      <p>If a picture comes late, it stutters a bit. If <b>sound</b> data comes late, it goes <b>CRACK</b>. So audio runs on its own thread with a small buffer of, say, 10 milliseconds. Iron rule there: <b>no waiting, no loading, no asking for memory</b> ({{ch:threads}}).</p>
      ${table(["File", "Use it for", "Why"], [
        ["WAV / ADPCM, in memory", "short effects: jump, shot", "must start immediately"],
        ["Ogg Vorbis / Opus, streamed", "music, long speech", "ten times smaller, read bit by bit from the disk"],
      ])}
    </div>
    ${dodont(["Add sound early. It makes the prototype feel twice as good", "Separate sliders for music, effects, voices", "Subtitles, and show important sounds <b>visually</b> too"], ["10 sounds at full volume (it distorts): leave some headroom", "A loop with a click at the seam", "Start 50 identical sounds in the same frame"])}
    ${quiz([
      { q: "How does an engine mix two sounds?", opts: ["It plays them one after another", "It adds their numbers", "It picks the louder one"], ok: 1, why: "Waves simply add up. That's why too many get too loud." },
      { q: "How do you make a monster sound like it's behind a wall?", opts: ["Remove high tones and make it quieter", "Play it backwards", "More echo only"], ok: 0, why: "Walls swallow high tones first. Think of the party next door: only “boom boom”." },
    ])}
    ${recap(["Sound = 48,000 numbers per second. Mixing = adding.", "Volume, left/right, filter and echo make the place.", "Variation against boredom, ducking for clarity.", "Own thread, never late."])}`,
  });

  GE.add({
    id: "ui", part: "sense", level: 2, minutes: 7,
    title: "Menus & HUD", short: "UI & HUD",
    tag: "Hearts, maps, buttons. The part that everybody forgets until two weeks before release.",
    html: () => `
    <div class="split">
      <div>
        <p>The <b>HUD</b> (heads-up display) is what you see while playing: hearts, score, map. The <b>UI</b> is everything you can press: menus, inventory, shop.</p>
        <p>It lies like a glass plate in front of the world. Sounds harmless, but it has to work on a <span class="hl">phone, a TV three metres away, and an ultra-wide monitor</span>, with mouse, thumb and controller, in 14 languages.</p>
      </div>
      ${stage("ui", "The glass plate", "change the screen")}
    </div>
    ${eli5(`<p>Stick your hearts to the <b>top left corner</b> of the window, and not “30 steps from the left door”. If the window gets bigger, they're still in the corner. That's an <b>anchor</b>.</p>`, "📌")}
    <div class="block"><h3 class="block-title">📌 Anchors, boxes, safe areas</h3>
      ${sketch(720, 220, `
        <rect x="20" y="20" width="250" height="140" rx="10" class="ink f-blue"/><text x="34" y="48" class="on-n">❤️❤️❤️</text><text x="256" y="48" text-anchor="end" class="on-n">⭐ 12</text><text x="145" y="150" text-anchor="middle" class="on-n small">[ press A ]</text><text x="145" y="190" text-anchor="middle">16 : 9</text>
        <rect x="310" y="20" width="84" height="170" rx="14" class="ink f-green"/><text x="318" y="60" class="on-n small">❤️❤️❤️</text><text x="386" y="82" text-anchor="end" class="on-n small">⭐ 12</text><rect x="334" y="22" width="36" height="10" rx="5"/><text x="352" y="178" text-anchor="middle" class="on-n small">[ A ]</text><text x="352" y="212" text-anchor="middle">phone</text>
        <rect x="430" y="50" width="270" height="90" rx="10" class="ink f-pink"/><text x="442" y="74" class="on-n">❤️❤️❤️</text><text x="690" y="74" text-anchor="end" class="on-n">⭐ 12</text><text x="565" y="132" text-anchor="middle" class="on-n small">[ press A ]</text><text x="565" y="170" text-anchor="middle">ultra-wide</text>
      `, "Same rules, three screens: hearts stick top left, stars top right, hint bottom middle. And mind the camera hole!")}
      ${term([
        ["📌 Anchor", "Which corner or edge does it stick to?", "var(--n-yellow)"],
        ["📦 Container", "“Put these in a row, 8 pixels apart.” Then long German words don't break the layout.", "var(--n-green)"],
        ["📺 Safe area", "Keep 5 % away from the edge: TVs cut off, phones have holes and round corners.", "var(--n-blue)"],
        ["🎮 Focus", "With a controller there's no mouse: one button is always “lit”, and the stick jumps to the nearest one.", "var(--n-pink)"],
      ])}
    </div>
    <div class="block"><h3 class="block-title">🧠 Two ways to build UI</h3>
      ${table(["", "🏛️ Retained", "⚡ Immediate"], [
        ["Idea", "build a tree of buttons once, change it when needed", "describe the whole UI again each frame"],
        ["Code", "<code>button.onClick(start)</code>", "<code>if (button(\"Start\")) start();</code>"],
        ["Good for", "the menus of your game", "debug tools, editors (<b>Dear ImGui</b>)"],
        ["Examples", "Unity UI Toolkit, Godot Control nodes, Unreal UMG", "Dear ImGui, egui"],
      ])}
      <p>For data the rule is: the UI <b>listens</b> (“hearts changed!”, {{ch:events}}) and never asks every frame. And it never decides game rules. If you delete the whole HUD, the game must still work.</p>
    </div>
    <div class="block"><h3 class="block-title">🌍 All languages</h3>
      ${steps([
        ["Never write text into the code", "Use keys: <code>menu.start</code> → “Start”, “Los geht's”, “始める”."],
        ["Leave 30-40 % room", "“Options” becomes “Einstellungen”."],
        ["Never glue sentences together", "“You have ” + n + “ stars” breaks in languages with other orders and plural forms."],
        ["Fonts", "Chinese needs thousands of characters. Arabic and Hebrew run from right to left."],
      ])}
    </div>
    ${dodont(["Show only what's needed right now, hide the rest", "Text size adjustable, at least 28 px at 1080p for TV", "Test on the sofa, 3 metres away"], ["Use colour alone to tell things apart ({{ch:fair-play}})", "“Are you sure?” for everything", "Let the pause menu run on slowed-down game time"])}
    ${recap(["Anchors and containers instead of fixed positions.", "Listen to events, never decide rules.", "Plan for languages, controllers and big text from the start."])}`,
  });

  GE.add({
    id: "ai", part: "sense", level: 2, minutes: 10,
    title: "Brains for slimes: game AI", short: "Enemy AI",
    tag: "Game AI doesn't have to be clever. It has to be fun to outsmart.",
    html: () => `
    <div class="split">
      <div>
        <p>Careful, two things share a name! ChatGPT-style AI <b>learns</b> from mountains of data. Classic <b>game AI</b> is mostly a handful of hand-written rules. And that's on purpose: the designer wants to decide what the slime does.</p>
        <p>An unbeatable enemy is easy to build: perfect aim, zero reaction time. And no fun at all. Good enemies <span class="hl">make mistakes you can read</span>.</p>
      </div>
      ${stage("ai", "The guard and the cake", "sneak past")}
    </div>
    ${eli5(`<p>When Dad plays tag with you, he could catch you immediately. But he puffs, looks in the wrong direction and shouts “I'm coming!”. He isn't playing to <b>win</b>, he's playing so that it's <b>exciting</b>. Good game AI is a good dad.</p>`, "🏃")}
    ${lab("guard", "Outsmart the guard", "Steal the cake. And watch how his brain changes state.")}
    <div class="block"><h3 class="block-title">🔁 Every brain: sense, think, act</h3>
      ${flow([{ e: "👀", t: "Sense", s: "cone of view, hearing, memory. Cheap: 5 times a second is enough", c: "var(--n-yellow)" }, { e: "🧠", t: "Think", s: "pick what to do", c: "var(--n-pink)" }, { e: "🦶", t: "Act", s: "walk ({{ch:pathfinding}}), bite, shout", c: "var(--n-green)" }])}
      <p><b>Let him sense, don't let him know.</b> The AI could read your position directly. But then it feels like cheating. Give him eyes with a limited view and a moment of surprise (“Huh?”), and players think he's smart.</p>
    </div>
    <div class="block"><h3 class="block-title">🧠 Five kinds of brains</h3>
      ${tabs([
        { label: "🚦 State machine", html: `<p>Patrol → sees you → chase → lost you → search → patrol ({{ch:state-machines}}). Simple, clear, enough for most enemies. Already Pac-Man's ghosts (1980) had modes: hunt, scatter, flee. And each ghost has its own little rule for where it aims.</p>` },
        { label: "🌳 Behaviour tree", html: `<p>A tree read from left to right, again and again. A <b>selector (?)</b> tries its children until one works. A <b>sequence (→)</b> needs all of them in order.</p><div class="tree">? what now?
├─ → <b>fight</b>:    sees enemy?  →  close enough?  →  bite
├─ → <b>chase</b>:    sees enemy?  →  run there
├─ → <b>search</b>:   heard something?  →  go there  →  look around
└─ <b>patrol</b>      <i>if nothing else works</i></div><p>Easy to read, easy to extend. The standard in big games (Halo 2 made them famous in 2004). Built into Unreal and available for Unity and Godot.</p>` },
        { label: "📊 Utility", html: `${bars([{ label: "🍎 eat", v: 72, text: "hunger 0.9 × apple near 0.8 = 0.72", c: "var(--green)" }, { label: "😴 sleep", v: 35, text: "0.35", c: "var(--blue)" }, { label: "🏃 flee", v: 10, text: "0.1", c: "var(--pink)" }])}<p>Every wish gets <b>points</b>, the highest wins. Feels very alive. The Sims work like this: hunger, fun, bladder…</p>` },
        { label: "🗺️ Planner (GOAP)", html: `<p>Tell the guard only the <b>goal</b>: “frog caught”. And a box of actions, each with “needs…” and “gives…”. He builds the plan himself: <i>get key → open door → catch frog</i>. Door gone? New plan. Famous from F.E.A.R. (2005).</p>` },
        { label: "🎓 Machine learning", html: `<p>The agent practises a million rounds and is rewarded. Superb for racing cars, animation, testing. But hard to direct: it finds tricks nobody wanted. And language models now give some characters free conversation. Exciting, but slow, costly and hard to keep in character. Most games combine: rules decide, learning polishes.</p>` },
      ])}
    </div>
    <div class="block"><h3 class="block-title">🎭 Making him look smart</h3>
      ${flips([
        { e: "💬", t: "Say it aloud", c: "var(--n-yellow)", back: "<p>“He went over there!” Suddenly everybody notices the AI. Without words, nobody would see what's going on in his head.</p>" },
        { e: "🎟️", t: "Tickets", c: "var(--n-pink)", back: "<p>Ten ninjas around you, but only two may attack: the others need a <b>ticket</b>. Feels like an epic fight and is fair.</p>" },
        { e: "⏳", t: "Reaction time", c: "var(--n-blue)", back: "<p>0.2 to 0.5 s of surprise. People are like that.</p>" },
        { e: "🎬", t: "A director", c: "var(--n-purple)", back: "<p>An invisible AI watches <b>you</b>: too relaxed? Send zombies. Nearly dead? Put a medkit there. (Left 4 Dead)</p>" },
        { e: "🎯", t: "Miss on purpose", c: "var(--n-orange)", back: "<p>In many shooters the first shot always misses. It's a warning, not a mistake.</p>" },
        { e: "🐑", t: "Flocking", c: "var(--n-green)", back: "<p>Three rules: don't bump, fly like your neighbours, stay together. Out comes a flock of birds (Boids, 1986).</p>" },
      ])}
    </div>
    ${quiz([
      { q: "What is the goal of enemy AI in most games?", opts: ["To beat the player", "To make an exciting, fair challenge", "To save electricity"], ok: 1, why: "The player should win in the end, and feel brilliant." },
      { q: "In a behaviour tree, what does a <b>selector</b> do?", opts: ["Tries its children until one succeeds", "Runs all its children", "Selects a colour"], ok: 0, why: "Like “plan A, otherwise B, otherwise C”. A sequence needs all of them." },
    ])}
    ${deeper([["The other kind of AI", "../AI/index.html"]])}
    ${recap(["Sense, think, act. And sense with limits.", "State machine → behaviour tree → utility → planner: from simple to flexible.", "Being fun beats being clever.", "Show what he's thinking."])}`,
  });

  GE.add({
    id: "pathfinding", part: "sense", level: 2, minutes: 8,
    title: "Finding the way: A*", short: "Pathfinding",
    tag: "The ghost wants to get to you. There's a wall. How does he find the door?",
    html: () => `
    <div class="split">
      <div>
        <p>“Walk towards the frog” works until there's a wall. Then the ghost runs against it forever, like a fly on a window.</p>
        <p>The answer is called <b>A*</b> (“A star”), from 1968, built for a wobbly robot named Shakey. Idea: explore the squares step by step, but <span class="hl">always try the most promising one first</span>.</p>
      </div>
      ${stage("pathfinding", "The maze robot", "find the star")}
    </div>
    <div class="formula">score = steps so far + guess how far it still is</div>
    ${eli5(`<p>You're looking for the playground in a strange town. You could search <b>every</b> street (that always works, but takes forever). Or always go <b>towards</b> the slide that you can see above the roofs (quick, but you may end in a dead end). A* does both: “How far have I walked <b>plus</b> how far does it look?”</p>`, "🛝")}
    ${lab("astar", "Maze painter", "Draw walls. Compare three ways of searching.")}
    <div class="block"><h3 class="block-title">🕸️ From squares to real worlds</h3>
      ${flips([
        { e: "🏁", t: "Grid", c: "var(--n-yellow)", back: "<p>Squares or hexagons. Perfect for strategy and 2D. Mud costs 3, road costs 1: he'll take the road.</p>" },
        { e: "📍", t: "Waypoints", c: "var(--n-orange)", back: "<p>Dots placed by hand, joined by lines. Simple, but he walks as if on rails.</p>" },
        { e: "🗺️", t: "Navmesh", c: "var(--n-green)", back: "<p>The walkable floor as a net of big flat pieces. A whole hall = one piece. The 3D standard in Unity, Unreal and Godot. The engine builds it for you.</p>" },
        { e: "🌊", t: "Flow field", c: "var(--n-blue)", back: "<p>1,000 units with the same goal? Calculate <b>once</b> for each square: “which way from here?” Everybody just follows the arrows.</p>" },
      ], "g4")}
      ${steps([
        ["Global: the route", "A* on the navmesh: hall → corridor → kitchen."],
        ["Pull the string tight", "The raw path zigzags. Straighten it (the <b>funnel</b> algorithm)."],
        ["Local: the next step", "<b>Steering</b>: arrive softly, don't bump into colleagues (RVO), walk around the crate that just fell."],
      ])}
    </div>
    ${dodont(["Spread the searching over several frames, and reuse paths", "If there's no way: go as near as possible", "Find a new path only when something has changed or the goal has moved far"], ["Search again for each enemy in each frame", "Let the guess be too pessimistic: then A* no longer finds the shortest way", "Forget about doors that close"])}
    ${quiz([
      { q: "What makes A* faster than searching everywhere?", opts: ["It guesses the remaining distance and tries promising squares first", "It can walk through walls", "It uses more colours"], ok: 0, why: "The guess (the <b>heuristic</b>) pulls the search towards the goal." },
      { q: "500 zombies all want to reach you. Best idea?", opts: ["500 × A*", "One flow field for all", "Teleport"], ok: 1, why: "Calculate the directions once, everybody reads them." },
    ])}
    ${recap(["A* = way so far + guess of the rest.", "Grid for 2D, navmesh for 3D, flow field for crowds.", "Route first, then steering around small things."])}`,
  });

  GE.add({
    id: "big-worlds", part: "sense", level: 3, minutes: 9,
    title: "Huge worlds in a small memory", short: "Big worlds",
    tag: "The world is 100 km wide. Your memory isn't. So the engine builds it around you, and tidies up behind you.",
    html: () => `
    <div class="split">
      <div>
        <p>A big open world has 100 gigabytes of data. Your console has 16 gigabytes of memory. How does that fit?</p>
        <p>It doesn't. The world is cut into <b>tiles</b> (chunks). Those near you are loaded, those far behind are thrown away. <span class="hl">You're walking through a tiny film set that's being rebuilt around you all the time.</span></p>
      </div>
      ${stage("big-worlds", "The world around Hopps", "take a walk")}
    </div>
    ${eli5(`<p>A model railway on a small table. The train drives and drives, and two very quick helpers take the track away at the back and put it down again at the front. For the train, the world is endless!</p>`, "🚂")}
    <div class="block"><h3 class="block-title">🎩 The four big tricks</h3>
      ${flips([
        { e: "🧩", t: "Streaming", c: "var(--n-green)", back: "<p>Load and drop pieces <b>in the background</b>, while you're playing. Lifts, narrow gaps and long corridors are often hidden loading times.</p>" },
        { e: "🪆", t: "LOD", c: "var(--n-yellow)", back: "<p><b>Level of detail:</b> near 50,000 triangles, then 5,000, then 500, and at the horizon a flat cardboard picture (impostor).</p>" },
        { e: "🙈", t: "Culling", c: "var(--n-pink)", back: "<p>Don't draw: what's outside the view (<b>frustum</b>), what's hidden behind a house (<b>occlusion</b>), what's too tiny.</p>" },
        { e: "🌫️", t: "Fog & horizon", c: "var(--n-blue)", back: "<p>The oldest trick: fog hides where the world ends. The thick fog of the first Silent Hill was also a technical solution. And became its trademark!</p>" },
      ], "g4")}
      ${bars([
        { label: "all objects", v: 98, text: "1,000,000", c: "var(--red)" },
        { label: "loaded tiles", v: 46, text: "80,000", c: "var(--orange)" },
        { label: "in the view", v: 24, text: "18,000", c: "var(--yellow)" },
        { label: "not hidden", v: 12, text: "5,000", c: "var(--green)" },
        { label: "draw calls", v: 5, text: "~800", c: "var(--teal)" },
      ], "An example. Each trick takes away most of what's left.")}
    </div>
    <div class="block"><h3 class="block-title">🔢 When numbers become fuzzy</h3>
      <p>Computers store places with about <b>7 digits</b> (32-bit float). Near 0 that's finer than a hair. But 100 km away only steps of about 8 mm are left, and the hero starts to <b>tremble</b>: his fingers jump from step to step. Early Minecraft had the “Far Lands” at 12.5 million blocks, where the terrain went mad.</p>
      ${table(["Distance from zero", "Smallest step (32 bit)", "Feels like"], [
        ["10 m", "0.000001 m", "perfect"], ["1 km", "0.00006 m", "perfect"], ["10 km", "0.001 m", "shadows begin to flicker"], ["100 km", "0.008 m", "trembling hands"], ["10,000 km", "1 m (!)", "chaos"],
      ])}
      <p>Cures: <b>floating origin</b> (every few kilometres the whole world is moved so that the player is near zero again) or <b>64-bit</b> positions (Unreal 5 does that, Godot as a build option).</p>
    </div>
    <div class="block"><h3 class="block-title">🧰 In the engines</h3>
      ${term([
        ["Unreal", "World Partition (automatic tiles), HLOD, Nanite, PCG for plants", "var(--n-blue)"],
        ["Unity", "Addressables, scene streaming, LOD Group, GPU occlusion culling", "var(--n-green)"],
        ["Godot", "background loading, visibility ranges, automatic mesh LOD, occluders", "var(--n-yellow)"],
      ])}
    </div>
    ${dodont(["Decide <b>early</b> if your world is streamed. Later it hurts", "Set a budget per tile", "Load a bit ahead in the direction of travel"], ["Load with a jerk on the main thread", "A visible “plop” when LODs change: fade them instead", "Build big just to be big. A small, dense world is more fun"])}
    ${quiz([
      { q: "Why does a lift ride in a game often take suspiciously long?", opts: ["Realism", "The next area is being loaded behind the doors", "The motor is weak"], ok: 1, why: "A loading screen with buttons." },
      { q: "Far from the origin the hero trembles. Why?", opts: ["He's afraid", "Floating-point numbers have too few digits there", "The GPU is cold"], ok: 1, why: "Move the world back to zero (floating origin), or use 64-bit numbers." },
    ])}
    ${recap(["Only a small piece around you exists.", "Streaming, LOD, culling, fog.", "Far from zero, numbers get coarse.", "Plan streaming from day one."])}`,
  });

  GE.add({
    id: "saving", part: "sense", level: 2, minutes: 7,
    title: "Saving the game", short: "Saving",
    tag: "Forty hours of play, squeezed into a small file. Please don't lose it.",
    html: () => `
    <div class="split">
      <div>
        <p>You can't save the whole world. You don't have to! A fresh level 3 is already on the disk. So you only save <b>what's different</b>: which stars are missing, which door is open, where Hopps is standing.</p>
        <p>Turning living objects into a row of bytes is called <b>serialisation</b>. Reading them back: <b>deserialisation</b>. <span class="hl">Pack the suitcase, unpack the suitcase.</span></p>
      </div>
      ${stage("saving", "Pack the suitcase", "save & load")}
    </div>
    ${eli5(`<p>You have to stop playing with your bricks, dinner's ready. You don't freeze the whole room. You write a note: “Castle has 3 towers. Dragon on the left one. I'm on the bridge.” Tomorrow you can rebuild everything from the note.</p>`, "🏰")}
    <div class="block"><h3 class="block-title">📝 The note</h3>
      ${code({ lang: "json", title: "save-1.json" })`
        {
          "version": 3,
          "time": "2026-12-13T18:22:05Z",
          "level": "swamp",
          "frog": { "x": 412, "y": 96, "hearts": 2 },
          "stars": ["s-01", "s-02", "s-07"],
          "doors": { "cave-gate": "open" },
          "seed": 8472
        }
      `}
      <p>Look: stars are saved by <b>name</b> (a stable ID), not as “the third in the list”. If you add a star next month, the list moves, but the names stay right.</p>
    </div>
    <div class="block"><h3 class="block-title">🧳 The four famous accidents</h3>
      ${table(["Accident", "How it happens", "Protection"], [
        ["🔌 Power cut while saving", "half a file, all gone", "write to a <b>new</b> file, check it, then swap the names. Keep the last 2-3 saves"],
        ["📅 The game got an update", "the old save doesn't know “mana”", "<b>version number</b> in every save + small steps: v1→v2→v3"],
        ["☁️ Two devices, one cloud", "which one is newer?", "show both: “Laptop, level 7” or “Phone, level 5”?"],
        ["🕳️ Saved in an impossible place", "falling into the abyss, for ever", "save only at safe moments, remember the last firm ground"],
      ])}
      ${$js`
        function load(text) {
          let s = JSON.parse(text);
          if (s.version === 1) { s.hearts = 3;              s.version = 2; }  // hearts are new
          if (s.version === 2) { s.frog.hearts = s.hearts;  s.version = 3; }  // they have moved
          return s;                              // every old save finds its way up the stairs
        }
      `}
    </div>
    <div class="block"><h3 class="block-title">🔐 Cheaters and strangers' files</h3>
      <p>In a single-player game: let them cheat! It's their fun. Online: the important things (money, rank) live on <b>your server</b>, never in a file at the player's home ({{ch:fair-play}}).</p>
      <p>But one thing matters always: never load saves with a tool that can <b>run code</b> (like Python's <code>pickle</code>, C#'s old <code>BinaryFormatter</code>, or Godot resource files from strangers). A “100 % save” from the internet could otherwise be a Trojan.</p>
    </div>
    ${quiz([
      { q: "What belongs in every save file from day one?", opts: ["A version number", "A picture of the frog", "The source code"], ok: 0, why: "The day your format changes will come. Sooner than you think." },
      { q: "The power fails while saving. How is the old save protected?", opts: ["It isn't", "Write a new file first and swap at the very end", "By saving very quickly"], ok: 1, why: "At every moment at least one complete file exists." },
    ])}
    ${recap(["Save the differences, with stable names.", "Version number + migrations.", "Write new, check, swap. Keep several.", "Never run code from a save file."])}`,
  });

  GE.add({
    id: "networking", part: "sense", level: 4, minutes: 11,
    title: "Playing together: networking", short: "Multiplayer",
    tag: "Your friend lives 0.05 seconds in the past. How to play tag with a ghost.",
    html: () => `
    <div class="split">
      <div>
        <p>You press jump. The message travels through cables to the server and then to your friend. That takes time: the <b>ping</b>. 50 milliseconds are already 3 frames.</p>
        <p>So in an online game <span class="hl">nobody sees the same world at the same moment</span>. You see your friend where they <i>were</i>. The art of networking is to hide that so well that nobody notices.</p>
      </div>
      ${stage("networking", "Who decides?", "press jump")}
    </div>
    ${eli5(`<p>You play tag with somebody on the <b>Moon</b>, over the radio. “I've got you!” – “No, I've been somewhere else for a second already!” Who's right? You need a <b>referee</b>. In online games that's the server.</p>`, "🌕")}
    ${lab("netcode", "Make your own lag", "Turn the ping up. Then switch on the three magic tricks.")}
    <div class="block"><h3 class="block-title">🏛️ Who's the boss?</h3>
      ${table(["Model", "How", "Good", "Bad", "Examples"], [
        ["👑 <b>Dedicated server</b>", "a computer in a data centre decides everything", "fair, safe", "costs money every month", "Fortnite, Counter-Strike"],
        ["🏠 <b>Listen server / host</b>", "one player's computer is the boss", "free", "the host has an advantage; host leaves = game over", "many co-op games"],
        ["🤝 <b>Lockstep / rollback</b>", "everybody calculates the same, only button presses are sent", "tiny messages", "everything must be <b>exactly</b> deterministic", "strategy, fighting games"],
      ])}
    </div>
    <div class="block"><h3 class="block-title">🎩 The three magic tricks</h3>
      ${seq({
        title: "One jump, ping 100 ms",
        actors: [{ e: "🐸", n: "You", c: "var(--n-green)" }, { e: "🖥️", n: "Server", c: "var(--n-blue)" }, { e: "🦊", n: "Friend", c: "var(--n-orange)" }],
        steps: [
          { at: 0, l: "jump at once!", n: "<b>Trick 1 · Prediction.</b> Your game doesn't wait for permission. It knows the rules, so it jumps immediately." },
          { f: 0, t: 1, l: "input #812: jump", n: "Only the <b>button</b> is sent, with a number. Never “I'm now at the goal”. Otherwise cheating would be too easy." },
          { at: 1, l: "check & do it", n: "The server runs the same jump with its world. It's the only truth." },
          { f: 1, t: 0, l: "after #812: you're at (40, 12)", n: "<b>Trick 2 · Reconciliation.</b> You compare. Nearly always the same. If not: go back to the server's position and quickly replay your newest inputs (#813, #814…)." },
          { f: 1, t: 2, l: "frog is at (40, 12)", n: "Your friend gets about 20 to 60 such snapshots per second." },
          { at: 2, l: "glide between two snapshots", n: "<b>Trick 3 · Interpolation.</b> They show you about 100 ms late, but silky smooth, from one snapshot to the next." },
        ],
      })}
      ${term([
        ["⏪ Lag compensation", "You hit an enemy on your screen. The server <b>turns back time</b> to the moment that you saw, and checks there. That's why you're sometimes hit when you're already behind the wall.", "var(--n-pink)"],
        ["🔄 Rollback", "For fighting games: guess your opponent's buttons. Wrong? Rewind a few frames and calculate again, all within one frame. (GGPO)", "var(--n-purple)"],
        ["🗜️ Saving bytes", "Send only what has changed, only to those who can see it, with few decimals.", "var(--n-yellow)"],
        ["📮 UDP", "“Better new than complete.” A lost position doesn't matter, the next one is on its way. Important things (chat, “you win”) are confirmed.", "var(--n-teal)"],
      ])}
    </div>
    <div class="block"><h3 class="block-title">📋 Before you start</h3>
      ${steps([
        ["Decide on day one", "Adding multiplayer to a finished single-player game means rewriting half of it."],
        ["The server never trusts", "“I have 999 hearts” → “No, you don't.”"],
        ["Test with bad internet", "Simulate 150 ms ping and 3 % lost packets while developing. On your own network everything is wonderful."],
        ["Start smaller", "Couch co-op, highscores, or asynchronous (“play against my ghost”) are 100 times easier."],
      ])}
    </div>
    ${quiz([
      { q: "Why does your own frog jump immediately, in spite of 100 ms ping?", opts: ["The internet is faster for jumps", "Client-side prediction", "It's a recording"], ok: 1, why: "Your game calculates ahead, and the server confirms or corrects." },
      { q: "What should a client send?", opts: ["“I'm standing at the goal and I've won”", "“I pressed jump”", "Its whole memory"], ok: 1, why: "Wishes, not facts. The server decides about facts." },
      { q: "Opponents suddenly jump back a few steps. What's that called?", opts: ["Rubber-banding: the prediction was wrong and is corrected", "Breakdancing", "V-Sync"], ok: 0, why: "Lost packets or jumping ping. Correct it softly, not with a jerk." },
    ])}
    ${deeper([["How packets travel", "../Networking/index.html"], ["QUIC", "../QUIC/index.html"]])}
    ${recap(["Everybody sees a different moment.", "The server is the referee, clients only send wishes.", "Prediction, reconciliation, interpolation.", "Multiplayer is a day-one decision."])}`,
  });
})();
