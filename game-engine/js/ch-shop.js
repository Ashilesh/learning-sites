/* World 7 · The workshop — editor, assets, memory, threads, architecture, performance, debugging */
(function () {
  const { stage, eli5, flips, table, quiz, recap, term, flow, sketch, lab, play, deeper, dodont, steps, bars, seq, tabs, stepper, cells } = GE;

  GE.add({
    id: "editor", part: "shop", level: 1, minutes: 7,
    title: "The editor: a workshop with a play button", short: "The editor",
    tag: "Most of the people who make a game never write code. This is where they live.",
    html: () => `
    <div class="split">
      <div>
        <p>Place trees with the mouse, turn the sun with a slider, press ▶ and jump around in it: that's an <b>editor</b>. For big engines, the editor is <b>more code than the engine itself</b>.</p>
        <p>The most important thing about it isn't how many buttons it has. It's the <span class="hl">time between an idea and seeing it</span>. 2 seconds: you try a hundred things. 2 minutes: you try three.</p>
      </div>
      ${stage("editor", "Mika builds a level", "place things")}
    </div>
    ${lab("leveled", "Your own level editor", "Pick a tile, paint, press play. Then go back and make it meaner.")}
    ${eli5(`<p>A <b>sandpit</b> with a magic button. You build a castle with your hands. Press the button, and you're a tiny person running around in it. Press again: big hands, continue building.</p>`, "🏖️")}
    <div class="block"><h3 class="block-title">🪟 The five windows (the same in every engine)</h3>
      ${sketch(740, 320, `
        <rect x="14" y="14" width="712" height="292" rx="10" class="ink f-card"/><rect x="14" y="14" width="712" height="34" rx="10" class="ink f-yellow"/><text x="370" y="38" text-anchor="middle" class="on-n">⏮ ▶ ⏸ ⏭</text>
        <rect x="24" y="56" width="140" height="160" rx="6" class="ink f-green"/><text x="94" y="78" text-anchor="middle" class="on-n">1 · Scene tree</text>${["🌍 Level", "  🐸 Hopps", "  🌳 Tree", "  ⭐ Star", "  🎥 Camera"].map((t, i) => `<text x="${34 + (i ? 14 : 0)}" y="${102 + i * 22}" class="on-n small">${t.trim()}</text>`).join("")}
        <rect x="172" y="56" width="374" height="160" rx="6" class="ink f-blue"/><text x="359" y="78" text-anchor="middle" class="on-n">2 · Viewport</text><text x="250" y="170" style="font-size:44px">🌳</text><text x="340" y="180" style="font-size:40px">🐸</text><text x="430" y="130" style="font-size:34px">⭐</text><path d="M362 160 L362 104" class="ink s-green" marker-end="url(#arr)"/><path d="M362 160 L420 160" class="ink s-red" marker-end="url(#arr)"/>
        <rect x="554" y="56" width="162" height="160" rx="6" class="ink f-pink"/><text x="635" y="78" text-anchor="middle" class="on-n">3 · Inspector</text><text x="564" y="104" class="on-n small">Position  12 · 4 · 0</text><text x="564" y="128" class="on-n small">Scale  1 · 1 · 1</text><text x="564" y="152" class="on-n small">Speed  ▭▭▭▬▬</text><text x="564" y="176" class="on-n small">☑ can swim</text>
        <rect x="24" y="224" width="430" height="74" rx="6" class="ink f-orange"/><text x="34" y="246" class="on-n">4 · Files</text><text x="60" y="284" style="font-size:26px">🖼️  🔊  🧊  📜  🎬  🎨</text>
        <rect x="462" y="224" width="254" height="74" rx="6" class="ink f-purple"/><text x="472" y="246" class="on-n">5 · Console</text><text x="472" y="268" class="on-n small">⚠ Tree has no shadow</text><text x="472" y="288" class="on-n small">✔ saved</text>
      `, "Unity calls it Hierarchy, Scene, Inspector, Project, Console. Unreal: Outliner, Viewport, Details, Content Browser, Output Log.")}
    </div>
    <div class="block"><h3 class="block-title">🪄 What makes an editor great</h3>
      ${flips([
        { e: "↩️", t: "Undo", c: "var(--n-yellow)", back: "<p>Every action is stored as a small <b>command</b> that knows how to take itself back. Sounds easy. Is one of the hardest parts.</p>" },
        { e: "🎛️", t: "Automatic knobs", c: "var(--n-pink)", back: "<p>You write <code>speed = 90</code> in your script, and a slider appears in the inspector. The trick behind it: <b>reflection</b>, the program knows its own variables.</p>" },
        { e: "🧲", t: "Gizmos & snapping", c: "var(--n-blue)", back: "<p>Coloured arrows to pull, and things click into the grid.</p>" },
        { e: "🔥", t: "Live editing", c: "var(--n-orange)", back: "<p>Change it while the game is running. (In Unity, changes made in play mode are gone afterwards. Everybody cries about it once.)</p>" },
        { e: "🧩", t: "Plugins", c: "var(--n-green)", back: "<p>Your own tools: “scatter 500 flowers”, “check all doors”. One evening of work saves the team weeks.</p>" },
        { e: "🤝", t: "Teamwork", c: "var(--n-purple)", back: "<p>Scenes as readable text files, so that Git can merge them. Or file locks: “Tim is working on this”.</p>" },
      ])}
    </div>
    ${quiz([
      { q: "What matters most for a good editor?", opts: ["Many buttons", "A short time from idea to result", "Dark mode"], ok: 1, why: "Fast trying = better games. (Dark mode is nice, too.)" },
      { q: "Why can the inspector show a slider for a variable that you've only just written?", opts: ["It's guessing", "Reflection: the engine can list the variables of a script", "Tim builds it"], ok: 1, why: "The same trick is used for saving and for networking." },
    ])}
    ${recap(["Tree, viewport, inspector, files, console: the same everywhere.", "The holy number: seconds from idea to play.", "Build small tools for your own game.", "Press ▶ often."])}`,
  });

  GE.add({
    id: "assets", part: "shop", level: 2, minutes: 8,
    title: "The asset pipeline: from artist to player", short: "Asset pipeline",
    tag: "A painting goes in, something a graphics card can eat comes out. The kitchen of the engine.",
    html: () => `
    <div class="split">
      <div>
        <p>An artist saves a huge painting with 60 layers. A console can't do anything with that. In between sits the <b>asset pipeline</b>: it takes the <b>source</b> and cooks the perfect <b>meal</b> for every platform.</p>
        <p>PC: big and compressed as BC7. Phone: half size, ASTC. <span class="hl">One source, many meals</span>, all automatic.</p>
      </div>
      ${stage("assets", "The asset kitchen", "cook something")}
    </div>
    ${eli5(`<p>A cow gives milk, the dairy makes cheese, yoghurt and ice cream. You don't put the cow in your fridge! <b>Source file</b> = cow. <b>Cooked asset</b> = yoghurt. And if you want a different yoghurt, you don't need a new cow.</p>`, "🐄")}
    <div class="block"><h3 class="block-title">🏭 The stations</h3>
      ${flow([{ e: "🎨", t: "Source", s: ".psd .blend .wav", c: "var(--n-pink)" }, { e: "📥", t: "Import", s: "check, settings, give it an ID", c: "var(--n-yellow)" }, { e: "🍳", t: "Cook", s: "compress, mipmaps, LODs, per platform", c: "var(--n-orange)" }, { e: "📦", t: "Pack", s: "a few big files instead of 100,000 small ones", c: "var(--n-blue)" }, { e: "💾", t: "Load", s: "quickly, in the background", c: "var(--n-green)" }])}
      ${table(["Thing", "Comes as", "Becomes"], [
        ["🖼️ Picture", "PNG, PSD, EXR", "BC7 / ASTC with mipmaps ({{ch:materials}})"],
        ["🧊 Model", "<b>glTF</b>, FBX, .blend, USD", "buffers with corners, LODs, collision shape"],
        ["🔊 Sound", "WAV", "ADPCM or Opus/Vorbis ({{ch:audio}})"],
        ["📜 Shader", "HLSL, GLSL", "DXIL, SPIR-V, Metal ({{ch:shaders}})"],
        ["🗺️ Level", "text, easy to merge", "compact binary data"],
      ])}
    </div>
    <div class="block"><h3 class="block-title">🪪 Names change, IDs stay</h3>
      <p>The level says “use <code>frog_green.png</code>”. An artist tidies up and renames it to <code>frog_final_v2.png</code>. Now 300 levels show a pink error. So each asset gets an <b>ID</b> (GUID) that never changes: in Unity in the <code>.meta</code> file, in Godot as <code>uid://</code>. <b>Put those files in Git, too!</b></p>
      ${term([
        ["🕸️ Dependencies", "Level → frog → skin → texture. Load the level, and the engine pulls along everything it needs. And warns you: “This small menu loads the final boss!”", "var(--n-purple)"],
        ["⏳ Async loading", "“Please load it, and tell me when you're done.” The game keeps running.", "var(--n-green)"],
        ["🔢 Handles", "Code holds a ticket, not the thing itself. If it isn't loaded yet, there's a grey placeholder.", "var(--n-yellow)"],
        ["🔥 Hot reload", "The artist presses save, and 1 second later the running game has the new skin.", "var(--n-orange)"],
        ["🏪 Build cache", "Cooked once, shared with the whole team. Saves hours each day.", "var(--n-blue)"],
      ])}
    </div>
    <div class="block"><h3 class="block-title">🗃️ Tidiness that pays off</h3>
      <div class="tree">starfrog/
├─ art/        <i>frog_body_basecolor.png, frog_body_normal.png</i>
├─ audio/      <i>sfx_jump_01.wav … sfx_jump_06.wav, mus_swamp.ogg</i>
├─ levels/     <i>01_meadow, 02_swamp, 03_night</i>
├─ prefabs/    <i>slime, star, flag</i>
├─ scripts/
└─ _sources/   <i>the cows: .psd, .blend (Git LFS or Perforce)</i></div>
      <p>Big binary files make normal Git slow: use <b>Git LFS</b>. Big teams often use <b>Perforce</b>. And note the <b>licence</b> of every asset you didn't make yourself ({{ch:ship}}).</p>
    </div>
    ${quiz([
      { q: "Why isn't the PSD shipped with the game?", opts: ["It's far too big, and the GPU can't read it", "It's secret", "Players don't like Photoshop"], ok: 0, why: "It's cooked into a small format that the graphics card reads directly." },
      { q: "You rename a file <b>outside</b> the editor, and suddenly everything is pink. Why?", opts: ["Pink is in fashion", "The ID file wasn't renamed along with it, so the links are broken", "The GPU is broken"], ok: 1, why: "Rename inside the editor, or move the .meta/.import files along." },
    ])}
    ${recap(["Source → import → cook → pack → load.", "Every platform gets its own meal.", "IDs instead of names.", "Cache, hot reload, tidy folders, clear licences."])}`,
  });

  GE.add({
    id: "memory", part: "shop", level: 3, minutes: 8,
    title: "Memory: tidy up, but not now!", short: "Memory",
    tag: "Why a game stutters every 10 seconds, and how a box of used bullets cures it.",
    html: () => `
    <div class="split">
      <div>
        <p>Each shot, each spark, each text needs memory. Asking the system for it is like going to the <b>office</b>: form, queue, stamp. Fine once. Not fine 10,000 times per second.</p>
        <p>In C# or JavaScript there's also a <b>garbage collector</b>: it tidies up on its own. Nice! But it comes <span class="hl">whenever it likes</span>, says “everybody stop!”, and your 16 ms are gone. That's the mysterious stutter.</p>
      </div>
      ${stage("memory", "The bullet box", "shoot!")}
    </div>
    ${eli5(`<p>Party with paper cups: everybody drinks, throws the cup away, takes a new one. At some point the bin is full and the music stops until somebody has taken it out. With <b>washable cups</b> there's no bin: drink, rinse, back on the shelf, next one. That's an <b>object pool</b>.</p>`, "🥤")}
    ${lab("pool", "Paper cups or washable?", "Fire away. Watch the frame time with and without a pool.")}
    <div class="block"><h3 class="block-title">🧺 Three kinds of shelves</h3>
      ${flips([
        { e: "♻️", t: "Pool", c: "var(--n-green)", back: "<p>200 bullets are made <b>at the start</b>. Shooting = take one and switch it on. Hit = switch it off and put it back. <b>Reset all values</b>, or the old wounds come back!</p>" },
        { e: "🧻", t: "Frame arena", c: "var(--n-yellow)", back: "<p>One big roll of paper. Everything you need only for this frame is written on it, one after the other. At the end of the frame: pointer back to the start. Tidied up in <b>one</b> step.</p>" },
        { e: "🥞", t: "Level stack", c: "var(--n-blue)", back: "<p>Everything for the level is put on the pile. Level over → the whole pile goes away at once.</p>" },
      ])}
      ${$js`
        // a pool in 12 lines
        const free = Array.from({ length: 200 }, () => new Bullet());
        const active = [];

        function shoot(x, y) {
          const b = free.pop();
          if (!b) return;                    // box empty: no shot. Better than a stutter!
          b.reset(x, y);                     // wash the cup
          active.push(b);
        }
        function gone(i) {
          free.push(active[i]);
          active[i] = active[active.length - 1];   // last one moves up: no gaps, no shifting
          active.pop();
        }
      `}
    </div>
    <div class="block"><h3 class="block-title">🗺️ Where does it all go?</h3>
      ${bars([
        { label: "🖼️ textures", v: 92, text: "~50 %", c: "var(--purple)" },
        { label: "🧊 meshes", v: 42, text: "~20 %", c: "var(--blue)" },
        { label: "🔊 audio", v: 22, text: "~8 %", c: "var(--orange)" },
        { label: "🎬 animation", v: 18, text: "~7 %", c: "var(--pink)" },
        { label: "⚙️ engine, code, rest", v: 34, text: "~15 %", c: "var(--teal)" },
      ], "Typical for a 3D game; every game differs. If memory is short, look at the textures first.")}
      ${term([
        ["🕳️ Memory leak", "Borrowed and never given back. After 3 hours the game crashes. Let it run overnight!", "var(--n-red)"],
        ["🧀 Fragmentation", "Enough space in total, but only in small holes. The big texture doesn't fit in.", "var(--n-yellow)"],
        ["🧟 Dangling pointer", "Pointing at a slime that's already gone. Cure: <b>handles</b> with a generation number: “slime 7, 3rd edition”.", "var(--n-purple)"],
      ])}
    </div>
    ${dodont(["Create once, reuse often", "Clean up during loading, when nobody notices", "Set a budget per area: textures 2 GB, sound 200 MB…"], ["<code>new</code>, text gluing or fresh lists inside <code>update()</code>", "Pool <b>everything</b>. Five doors don't need a pool", "Believe that a garbage collector makes leaks impossible: forgotten lists keep things alive"])}
    ${quiz([
      { q: "Your Unity game jerks every few seconds, otherwise it runs smoothly. What do you suspect first?", opts: ["The garbage collector", "The mouse", "Gravity"], ok: 0, why: "Look in the profiler for “GC”, and avoid creating rubbish in each frame." },
      { q: "A bullet from the pool appears with the old speed. What was forgotten?", opts: ["To reset it", "To paint it", "To load it"], ok: 0, why: "Cups must be washed!" },
    ])}
    ${deeper([["Memory in an operating system", "../OS/index.html"], ["No garbage collector: Rust", "../rust/index.html"]])}
    ${recap(["Asking for memory during the game is expensive.", "Pools, arenas, stacks.", "Textures are the biggest eaters.", "No rubbish per frame, no surprise cleaning."])}`,
  });

  GE.add({
    id: "threads", part: "shop", level: 4, minutes: 8,
    title: "Many hands: threads & jobs", short: "Threads & jobs",
    tag: "Your processor has 8 cores. If your game uses one, seven are playing cards.",
    html: () => `
    <div class="split">
      <div>
        <p>A modern processor has 6, 8, 16 <b>cores</b>: little brains that work at the same time. But a normal program uses only one.</p>
        <p>Early engines gave each subsystem its own core: one for sound, one for graphics. Doesn't work well: some sweat, others sleep. Today there's a <b>job system</b>: <span class="hl">cut the work into many small tasks, put them in a basket, and whoever is free takes the next one</span>.</p>
      </div>
      ${stage("threads", "Eight cooks, one basket", "cook a frame")}
    </div>
    ${eli5(`<p>Peeling 100 potatoes: alone 100 minutes. With 4 friends 25. Great! But <b>peeling → cooking → eating</b>: 10 friends can't eat before the potatoes are cooked. Some things can be shared, others have to <b>wait</b>. And if two people reach for the same potato: ouch.</p>`, "🥔")}
    ${lab("jobs", "Plan the kitchen", "How many cores help? And what's slowing everybody down?")}
    <div class="block"><h3 class="block-title">🧺 Jobs and who waits for whom</h3>
      ${sketch(720, 210, `
        ${[[70, 100, "🎮 input", "f-yellow"], [210, 45, "🧠 AI", "f-pink"], [210, 155, "🦴 animation", "f-orange"], [370, 45, "🍎 physics", "f-green"], [370, 155, "✨ particles", "f-blue"], [520, 100, "🙈 culling", "f-teal"], [650, 100, "📋 draw list", "f-purple"]].map(([x, y, t, c]) => `<rect x="${x - 58}" y="${y - 22}" width="116" height="44" rx="10" class="ink ${c}"/><text x="${x}" y="${y + 6}" text-anchor="middle" class="on-n">${t}</text>`).join("")}
        <path d="M128 88 L150 62 M128 112 L150 138 M268 45 L310 45 M268 155 L310 155 M268 70 L318 140 M428 55 L470 82 M428 145 L470 118 M578 100 L590 100" class="ink" marker-end="url(#arr)"/>
      `, "Arrows mean “must be finished first”. What has no arrow between it can run at the same time.")}
      ${table(["Part", "Can it be shared?"], [
        ["✨ 100,000 particles", { c: "yes", t: "perfect: each one for itself" }],
        ["🙈 is object X visible?", { c: "yes", t: "perfect" }],
        ["🦴 50 characters' bones", { c: "yes", t: "very well: one job each" }],
        ["🍎 physics", { c: "mid", t: "well, in “islands” that don't touch each other" }],
        ["📜 your game scripts", { c: "no", t: "hard: everybody touches everything. Usually on the main thread" }],
      ])}
    </div>
    <div class="block"><h3 class="block-title">🎞️ The conveyor belt</h3>
      <p>CPU and GPU work on <b>different frames</b> at the same time: while the GPU is painting frame 7, the CPU is already calculating frame 8. Twice as much gets done, but your input arrives <b>one picture later</b>. Always a trade: throughput against reaction.</p>
      ${cells([
        { label: "game", cells: [{ v: "frame 7", c: "var(--n-green)" }, { v: "frame 8", c: "var(--n-yellow)" }, { v: "frame 9", c: "var(--n-pink)" }, { v: "frame 10", c: "var(--n-blue)" }] },
        { label: "draw list", cells: [{ v: "6", c: "var(--n-purple)" }, { v: "frame 7", c: "var(--n-green)" }, { v: "frame 8", c: "var(--n-yellow)" }, { v: "frame 9", c: "var(--n-pink)" }] },
        { label: "GPU", cells: [{ v: "5", c: "var(--n-orange)" }, { v: "6", c: "var(--n-purple)" }, { v: "frame 7", c: "var(--n-green)" }, { v: "frame 8", c: "var(--n-yellow)" }] },
      ], "Pipelining: time runs from left to right.")}
    </div>
    <div class="block"><h3 class="block-title">🐛 The meanest bugs of all</h3>
      ${term([
        ["🏁 Race condition", "Two jobs change the same number. Who comes first? Differently each time. The bug appears only on Fridays.", "var(--n-red)"],
        ["🔒 Lock", "“Only one at a time, please!” Safe, but the others queue up. Too many locks = one core again.", "var(--n-yellow)"],
        ["🍴 Deadlock", "A waits for B, B waits for A. Forever.", "var(--n-purple)"],
        ["📖 The way out", "Jobs say beforehand what they <b>read</b> and what they <b>write</b>. Then the engine can prevent conflicts. Unity Jobs, Bevy and Unreal's task graph work like that.", "var(--n-green)"],
      ])}
      <p><b>Amdahl's law:</b> if 20 % can't be shared, then with a thousand cores you're at most <b>5 times</b> faster. So don't look for more cores, look for the part that everybody's waiting for.</p>
    </div>
    ${quiz([
      { q: "What is a job system?", opts: ["Many small tasks in a basket, free cores help themselves", "One thread for everything", "A career website"], ok: 0, why: "Nobody sleeps while there's work (job <b>stealing</b>)." },
      { q: "A bug appears once in a hundred starts, and never when you're watching. What do you suspect?", opts: ["A race condition", "A typo", "A ghost"], ok: 0, why: "The order of threads changes every time. And watching changes the timing." },
    ])}
    ${recap(["Small tasks + dependencies instead of one thread per system.", "Particles, culling, animation: easy to share. Scripts: hard.", "CPU and GPU overlap: more output, a little more delay.", "Say what you read and write. Avoid locks."])}`,
  });

  GE.add({
    id: "architecture", part: "shop", level: 3, minutes: 8,
    title: "The building plan of an engine", short: "Architecture",
    tag: "Two million lines of code, and still every plumber finds their pipe.",
    html: () => `
    <div class="split">
      <div>
        <p>An engine grows for 20 years. Hundreds of people work on it. Without a plan it turns into a ball of wool. The most important rule is ancient: <b>layers</b>, and <span class="hl">arrows only point downwards</span>.</p>
        <p>Physics may use maths. Maths must <b>never</b> know that physics exists. Then you can replace, test or throw away each floor without the house falling down.</p>
      </div>
      ${stage("architecture", "The engine as a house", "swap a floor")}
    </div>
    ${eli5(`<p>A house of building bricks: cellar, ground floor, first floor, roof. You can put on a new roof without digging up the cellar. But if the <b>cellar hangs from the roof</b> by a string… don't touch anything!</p>`, "🏠")}
    <div class="block"><h3 class="block-title">🧩 Design decisions inside an engine</h3>
      ${table(["Question", "Option A", "Option B", "Often"], [
        ["How do systems find each other?", "global “singletons”: easy, but tangled", "handed over explicitly: clean, more typing", "a context / registry"],
        ["World of things", "objects + components ({{ch:objects}})", "ECS ({{ch:ecs}})", "both"],
        ["Update order", "each object for itself", "system by system", "fixed phases"],
        ["Scripting", "own language", "existing one (Lua, C#)", "existing + visual"],
        ["Build in or plug in?", "everything inside: comfortable", "small core + plugins: light", "core + modules"],
        ["Data format", "text: readable, mergeable", "binary: fast, small", "text in the workshop, binary for players"],
      ])}
    </div>
    <div class="block"><h3 class="block-title">🏛️ Patterns that you'll meet again and again</h3>
      ${flips([
        { e: "🔌", t: "Interface / backend", c: "var(--n-blue)", back: "<p>“Draw this!” Who's behind it, Vulkan or Metal, only one small layer knows. Godot can even swap its physics engine like this.</p>" },
        { e: "🎮", t: "Command", c: "var(--n-yellow)", back: "<p>Put an action in a box: “move 3 right”. Then you can store it, send it, <b>undo</b> it, replay it.</p>" },
        { e: "📢", t: "Observer", c: "var(--n-pink)", back: "<p>Events and signals ({{ch:events}}).</p>" },
        { e: "🪆", t: "Double buffer", c: "var(--n-green)", back: "<p>Read from the old state, write into the new one, then swap. So nobody sees a half-finished world.</p>" },
        { e: "🏷️", t: "Data-driven", c: "var(--n-orange)", back: "<p>Slime speed isn't in the code, but in a table. The designer changes it without a programmer.</p>" },
        { e: "🪞", t: "Reflection", c: "var(--n-purple)", back: "<p>Code that knows its own variables. Inspector, saving and networking all live from it.</p>" },
      ])}
    </div>
    <div class="block"><h3 class="block-title">🧱 The plan of a small engine</h3>
      <div class="tree">my-engine/
├─ platform/   <i>window, input, files, time      knows only the operating system</i>
├─ core/       <i>maths, memory, jobs, logging</i>
├─ assets/     <i>load, cook, IDs</i>
├─ render/     ├─ rhi/        <i>Vulkan · Metal · WebGPU</i>
│              └─ scene/      <i>meshes, lights, camera</i>
├─ physics/    audio/   anim/  <i>neighbours that don't know each other</i>
├─ world/      <i>entities, scenes, events      brings them all together</i>
├─ script/     <i>the door for game makers</i>
└─ editor/     <i>uses everything; nobody uses it</i></div>
      <p>Test for a clean design: can you run the game <b>without a window</b>, on a server ({{ch:networking}})? Can you delete the <code>audio</code> folder and it still builds? Then it's good.</p>
    </div>
    ${dodont(["Arrows down, sideways only through the world or events", "Small core, everything else optional", "First two games, <b>then</b> pull out the shared parts into an engine"], ["Build a “universal engine for everything” without a game", "Let the renderer know what a “slime” is", "Add layers just because they look clever"])}
    ${quiz([
      { q: "Which dependency is wrong?", opts: ["Physics uses maths", "The maths library asks the HUD for its colour", "The editor uses the renderer"], ok: 1, why: "An arrow pointing up. Now you can't test maths any more without a HUD." },
      { q: "Why should slime speed be in a data file?", opts: ["So designers can tune it without touching code", "Because slimes like files", "For security"], ok: 0, why: "Data-driven design: quick changes, no programmer needed, no rebuild." },
    ])}
    ${deeper([["System design in general", "../System%20Design/index.html"]])}
    ${recap(["Layers, arrows only downwards.", "Backends, commands, events, data-driven.", "The engine doesn't know your game.", "Extract an engine from games, don't invent it in a vacuum."])}`,
  });

  GE.add({
    id: "performance", part: "shop", level: 3, minutes: 9,
    title: "Making it fast", short: "Performance",
    tag: "Measure, find the one slow thing, fix it, measure again. Everything else is superstition.",
    html: () => `
    <div class="split">
      <div>
        <p>“My game is slow.” Why? <b>You don't know.</b> And you'll guess wrong, everybody does. So rule number one: <span class="hl">measure first</span>. The tool for it is called a <b>profiler</b>, and every engine has one.</p>
        <p>The first question is always the same: who's late, the <b>CPU</b> or the <b>GPU</b>? They work at the same time, so only the slower one counts.</p>
      </div>
      ${stage("performance", "The bottleneck", "find it")}
    </div>
    ${eli5(`<p>A bottle with sand and a narrow neck. Shake it, paint it, make the <b>belly</b> bigger: the sand doesn't run any faster. Only a wider <b>neck</b> helps. The whole art is to find the neck.</p>`, "⏳")}
    <div class="block"><h3 class="block-title">🔎 CPU or GPU? The 10-second test</h3>
      ${flow([{ e: "📺", t: "Halve the resolution", s: "nothing else", c: "var(--n-yellow)" }, { e: "🚀", t: "Much faster?", s: "→ the GPU was the neck: pixels, shaders, light", c: "var(--n-purple)" }, { e: "😐", t: "The same?", s: "→ the CPU was the neck: scripts, physics, draw calls", c: "var(--n-green)" }])}
    </div>
    ${lab("budget", "The 16.7 ms puzzle", "Your frame takes 31 ms. Switch on fixes until it fits, but don't ruin the game.")}
    <div class="block"><h3 class="block-title">🩺 Symptom → cure</h3>
      ${table(["Symptom", "Likely cause", "Cure"], [
        ["GPU slow, resolution helps", "too many expensive pixels", "upscaling, simpler shaders, smaller shadows, less overdraw"],
        ["GPU slow, resolution doesn't help", "too many triangles / shadow passes", "LOD, culling, fewer lamps with shadows"],
        ["CPU slow, thousands of draw calls", "too many single orders", "instancing, batching ({{ch:gpu}})"],
        ["CPU slow in scripts", "something runs too often", "not each frame, not for everybody, cache it"],
        ["A jerk every few seconds", "garbage collector, loading", "pools ({{ch:memory}}), load in the background"],
        ["A jerk the first time", "shader compilation", "compile in advance ({{ch:shaders}})"],
        ["Gets slower over time", "leak, or overheating phone", "let it run for a long time and watch"],
      ])}
    </div>
    <div class="block"><h3 class="block-title">🥇 The order of good optimisation</h3>
      ${steps([
        ["Don't do it", "The fastest code is the one that doesn't run. Is the slime on the other side of the world? Let it sleep."],
        ["Do it less often", "AI 5 times a second instead of 60. Nobody notices."],
        ["Do it later, or earlier", "Spread over several frames. Or calculate it beforehand (bake!)."],
        ["Do it better", "n² → grid ({{ch:space}}). Better algorithms beat better tricks."],
        ["Do it side by side", "Threads ({{ch:threads}}), or on the GPU."],
        ["Do it closer together", "Data in neat rows ({{ch:ecs}})."],
        ["And only now: fiddle with the code", "Really the last resort."],
      ])}
    </div>
    <div class="block"><h3 class="block-title">📊 Don't be fooled by averages</h3>
      <p>“60 fps on average!” But every second there's one frame with 80 ms. That feels <b>terrible</b>. So look at the <b>1 % lows</b> (how bad are the worst frames?) and at the frame-time curve. <b>A steady 30 is nicer than a jumpy 55.</b></p>
      ${sketch(700, 150, `<path d="M20 100 L680 100" class="dash"/><text x="684" y="96" text-anchor="end" class="small">16.7 ms</text><path d="M20 108 L110 106 L118 24 L126 108 L250 104 L258 30 L266 106 L400 108 L408 18 L416 106 L560 104 L568 28 L576 108 L680 106" class="ink s-red"/><text x="350" y="140" text-anchor="middle">average: fine. feeling: awful. Hunt the spikes!</text>`)}
    </div>
    ${dodont(["Test on the <b>weakest</b> device you support", "Measure the finished build, not the game in the editor", "Set a budget early: scripts 3 ms, physics 2 ms…", "Change <b>one</b> thing, measure again"], ["Optimise things you haven't measured", "Make the code unreadable for 0.01 ms", "Leave it all to the last month"])}
    ${quiz([
      { q: "You halve the resolution, and the game is exactly as slow as before. Where do you look?", opts: ["Shaders", "Scripts, physics, number of draw calls", "Texture sizes"], ok: 1, why: "Fewer pixels didn't help, so the GPU wasn't the neck." },
      { q: "One function takes 2 % of the time. You make it twice as fast. How much do you gain?", opts: ["50 %", "1 %", "2×"], ok: 1, why: "Nice work, but nobody will ever notice. Fix the big bar." },
    ])}
    ${recap(["Measure, find the neck, fix one thing, measure.", "CPU or GPU? Halve the resolution.", "Don't do it, less often, better, side by side.", "Steady beats fast. Hunt spikes."])}`,
  });

  GE.add({
    id: "debugging", part: "shop", level: 2, minutes: 8,
    title: "Catching Oops: debugging & testing", short: "Debugging & tests",
    tag: "He fell through the floor. Once. Yesterday. Now find out why.",
    html: () => `
    <div class="split">
      <div>
        <p>Game bugs are special. The program doesn't crash, it just does something <b>silly</b>: Hopps hangs in the wall, the horse stands on its head. It only happens at high speed, on a slope, with a cheese in the backpack.</p>
        <p>The best trick: <span class="hl">make the invisible visible</span>. Draw hitboxes, speed arrows, the path of the AI, states above heads. Half of all bugs give up as soon as you can see them.</p>
      </div>
      ${stage("debugging", "X-ray glasses", "put them on")}
    </div>
    ${eli5(`<p>Detective work! Don't ask “who could it have been?” but “<b>when did it last work</b>?” Then halve: was it before lunch or after? Before the soup or after? With each question half of the suspects can go home.</p>`, "🕵️")}
    ${lab("bughunt", "Bug hunt", "Six sick games. What's the diagnosis?")}
    <div class="block"><h3 class="block-title">🧰 The detective's case</h3>
      ${flips([
        { e: "✏️", t: "Debug draw", c: "var(--n-yellow)", back: "<p>Lines, boxes, text in the game world. In Tadpole: the 🔲 button. Unity: Gizmos. Godot: “Visible Collision Shapes”. Unreal: <code>show Collision</code>.</p>" },
        { e: "⏯️", t: "Pause, step, slow", c: "var(--n-green)", back: "<p>Frame by frame through the accident. Use ⏭ in the games of this book!</p>" },
        { e: "⌨️", t: "Cheat console", c: "var(--n-pink)", back: "<p><code>god</code>, <code>give star 99</code>, <code>goto level 7</code>. Otherwise you'll play level 1 five hundred times.</p>" },
        { e: "📼", t: "Replay", c: "var(--n-blue)", back: "<p>Record all inputs + the seed. Same input, same bug, as often as you like. Needs a fixed time step ({{ch:delta-time}}).</p>" },
        { e: "📸", t: "Frame debugger", c: "var(--n-purple)", back: "<p>RenderDoc takes one frame apart, draw call by draw call: “Aha, here the frog turns black!”</p>" },
        { e: "💥", t: "Crash reports", c: "var(--n-orange)", back: "<p>The player's game sends (with permission!) where it crashed. Sort by frequency, fix the first three.</p>" },
      ])}
    </div>
    <div class="block"><h3 class="block-title">✅ Can you test a game automatically?</h3>
      ${table(["What", "How", "Example"], [
        ["🧮 Rules", "small unit tests", "“3 stars open the door”, “damage never goes below 0”"],
        ["🤖 Whole levels", "a bot plays a recorded run", "“can level 4 still be finished?”"],
        ["🖼️ Pictures", "compare screenshots", "“was the frog green yesterday?”"],
        ["⏱️ Speed", "fly through the level every night and measure", "“since Tuesday 3 ms slower!”"],
        ["🐒 Nonsense", "a monkey presses everything", "pause during the loading screen while saving"],
        ["😂 Fun", { c: "no", t: "impossible! You need people" }, "watch them play, <b>and keep your mouth shut</b>"],
      ])}
    </div>
    <div class="block"><h3 class="block-title">🪲 Famous accidents</h3>
      <div class="museum">
        <div style="--c:var(--n-green)"><span class="yr">1980</span><h4>Pac-Man, level 256</h4><p>The level number is one byte. After 255 comes 0, and half the picture turns into letter salad.</p><p class="l">Think about the edges of your numbers.</p></div>
        <div style="--c:var(--n-pink)"><span class="yr">2005</span><h4>The plague in Azeroth</h4><p>In World of Warcraft a boss's disease was carried out of the dungeon by pets. Whole cities died. Scientists later studied it as a model for epidemics.</p><p class="l">What may leave the room?</p></div>
        <div style="--c:var(--n-blue)"><span class="yr">2014</span><h4>Faceless in Paris</h4><p>In Assassin's Creed Unity some faces didn't load: only eyes and teeth. The pictures went around the world.</p><p class="l">Test on real machines, with real players.</p></div>
      </div>
    </div>
    ${dodont(["First <b>repeat</b> the bug reliably, then fix it", "Write down: what, where, how often, which version", "After fixing: a small test, so that it never comes back"], ["Change five things at once “to see what happens”", "Say “works on my computer”", "Ship the cheat console to online players"])}
    ${quiz([
      { q: "Best first step with a strange physics bug?", opts: ["Reinstall the engine", "Draw the hitboxes and go through it in slow motion", "Delete physics"], ok: 1, why: "See first, think second, change third." },
      { q: "Why does a replay of button presses sometimes not show the same result?", opts: ["Because the game isn't deterministic: variable dt, or unseeded random", "Buttons wear out", "It always works"], ok: 0, why: "Fixed step + seed + fixed order = repeatable." },
    ])}
    ${recap(["Make the invisible visible.", "Repeat, halve, fix, test.", "Deterministic games are debuggable games.", "Machines test rules, people test fun."])}`,
  });
})();
