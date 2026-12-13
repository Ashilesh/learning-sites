/* World 2 · The heartbeat — game-loop, delta-time, input, objects, ecs, scenes, scripting, events, state-machines */
(function () {
  const { stage, eli5, flips, table, quiz, recap, term, comic, flow, sketch, steps, seq, lab, play, deeper, bars, dodont, cells, tabs, stepper } = GE;

  GE.add({
    id: "game-loop", part: "heart", level: 1, minutes: 8,
    title: "The game loop",
    tag: "Listen, think, paint. Listen, think, paint. Forever, until you press quit.",
    html: () => `
    <div class="split">
      <div>
        <p>A normal program waits. Your calculator does nothing until you press a key. A game <b>can't</b> wait: the clouds drift, the slime wobbles and the clock ticks even when you touch nothing.</p>
        <p>So at the heart of every game sits an <span class="hl">endless loop</span>. Each round does three things:</p>
        <ol><li>👂 <b>Input</b>: what does the player want?</li><li>🧠 <b>Update</b>: move the world a tiny step.</li><li>🎨 <b>Render</b>: paint the new picture.</li></ol>
      </div>
      ${stage("game-loop", "Turbo's running track", "press a button")}
    </div>
    ${eli5(`<p>It's a <b>merry-go-round</b> with three stops: LISTEN, THINK, PAINT. Turbo jogs round and round. Sixty laps every second. He never gets tired, and he never skips a stop. If one stop takes too long (a very difficult painting!), the whole lap is late, and you see a stutter.</p>`, "🎠")}
    <div class="block"><h3 class="block-title">👣 The loop in code</h3>
      ${stepper({ title: "The smallest loop in the world", lang: "js", code: `
        let running = true;

        while (running) {
          const input = readInput();
          update(world, input);
          render(world);
          waitForScreen();
        }`, steps: [
          { line: 3, note: "<b>Forever</b>, until somebody presses quit. That's the whole secret." },
          { line: 4, note: "<b>Listen.</b> Collect all keys, touches and sticks, once. Everybody in this frame uses the same answer." },
          { line: 5, note: "<b>Think.</b> Scripts, AI, physics, animation. Only numbers change here. Nothing is painted." },
          { line: 6, note: "<b>Paint.</b> Look at the numbers and draw. Nothing changes here. (If drawing changes the world, you'll get very strange bugs.)" },
          { line: 7, note: "<b>Wait</b> until the screen is ready for the next picture. That's <b>VSync</b>. Without it, the top half can show the new picture and the bottom half the old one: <b>tearing</b>." },
        ] })}
    </div>
    ${lab("loop", "Be the loop", "Change how long each job takes. When does it start to stutter?")}
    ${play("loop", "The loop in a real engine", "Pause, then go lap by lap with ⏭", { insp: false })}
    <div class="block"><h3 class="block-title">🪄 In an engine you never see it</h3>
      <p>Engines hide the loop. You only fill in the blanks, and the loop calls you. The names differ, the idea doesn't:</p>
      ${table(["When?", "Unity", "Godot", "Unreal", "Tadpole"], [
        ["once, at the start", "<code>Awake / Start</code>", "<code>_ready()</code>", "<code>BeginPlay</code>", "the script itself"],
        ["every frame", "<code>Update()</code>", "<code>_process(delta)</code>", "<code>Tick(DeltaTime)</code>", "<code>update(dt)</code>"],
        ["every physics step", "<code>FixedUpdate()</code>", "<code>_physics_process(delta)</code>", "physics sub-ticks", "also <code>update</code>"],
        ["after everybody has moved", "<code>LateUpdate()</code>", "order of nodes", "tick groups", "<code>draw(g)</code>"],
        ["at the end", "<code>OnDestroy()</code>", "<code>_exit_tree()</code>", "<code>EndPlay</code>", "<code>die()</code>"],
      ])}
      <p><b>Why “late” update?</b> The camera should follow the frog <i>after</i> the frog has moved. Otherwise it's always one frame behind, and the picture jitters.</p>
    </div>
    ${GE.dodont(["Read input once per frame, at the start", "Keep <b>update</b> (change the world) and <b>render</b> (show the world) strictly apart", "Let the camera move last"], ["Put something slow inside the loop, like loading a file", "Count frames to measure time ({{ch:delta-time}})", "Rely on two objects being updated in a lucky order"])}
    ${quiz([
      { q: "What is the right order?", opts: ["Render → input → update", "Input → update → render", "Update → render → input"], ok: 1, why: "First listen, then change the world, then show it. Any other order shows old news." },
      { q: "What does VSync do?", opts: ["It waits for the screen, so a picture is never half old and half new", "It makes the game louder", "It saves the game"], ok: 0, why: "It prevents tearing. The price is a little waiting, so a little more input delay." },
    ])}
    ${recap(["A game never waits: it loops.", "Input → update → render, 30 to 240 times a second.", "Update changes numbers, render only looks at them.", "Engines run the loop for you and call your functions."])}`,
  });

  GE.add({
    id: "delta-time", part: "heart", level: 2, minutes: 9,
    title: "Delta time & fixed steps", short: "Delta time",
    tag: "Why the frog must not run faster on an expensive computer.",
    html: () => `
    <div class="split">
      <div>
        <p>“Move 2 pixels per frame.” Sounds fine! On your laptop with 60 frames a second the frog runs 120 pixels per second. On your friend's super screen with 240 frames… <b>480</b>. Rocket frog! On Grandma's old tablet: snail frog.</p>
        <p>The fix is one tiny multiplication. Don't say how far per <i>frame</i>. Say how far per <b>second</b>, and multiply by the time that really passed: <span class="hl">delta time</span>, or <code>dt</code>.</p>
      </div>
      ${stage("delta-time", "Three computers, one race", "start the race")}
    </div>
    <div class="formula">position = position + speed × dt</div>
    ${eli5(`<p>You and your grandpa walk to the ice-cream shop. You take many tiny steps, he takes a few big ones. But you <b>arrive together</b>. The number of steps doesn't matter if their sizes fit. <code>dt</code> is the size of the step: slow computers take big steps, fast ones take small steps. Everybody reaches the ice cream at the same time.</p>`, "🍦")}
    ${lab("delta", "Frog race", "Same frog, three computers. Switch delta time on and off.")}
    <div class="block"><h3 class="block-title">🧨 The next trap: big steps are dangerous</h3>
      <p>With <code>dt</code> everybody runs at the same speed. But what if a frame takes very long, say half a second? Then the frog moves half a second's worth <b>in one leap</b>. Right through the wall! And jumps get slightly higher or lower depending on the frame rate. Bad for a platform game, terrible for a multiplayer game.</p>
      ${flow([
        { e: "⏱️", t: "Real time passes", s: "frames: 14 ms, 19 ms, 16 ms, 40 ms…", c: "var(--n-yellow)" },
        { e: "🪣", t: "Pour it in a bucket", s: "the “accumulator”", c: "var(--n-blue)" },
        { e: "🥄", t: "Scoop equal spoons", s: "physics always steps exactly 16.67 ms", c: "var(--n-green)" },
        { e: "🎨", t: "Draw in between", s: "leftover = how far between two steps", c: "var(--n-purple)" },
      ], "The fixed time step. Nearly every physics engine works like this.")}
      ${stepper({ title: "Fix your time step", lang: "js", code: `
        const STEP = 1 / 60;
        let bucket = 0;

        function frame(realTime) {
          bucket += Math.min(realTime, 0.1);
          while (bucket >= STEP) {
            update(STEP);
            bucket -= STEP;
          }
          render(bucket / STEP);
        }`, steps: [
          { line: 1, note: "The world always moves in steps of <b>exactly</b> this size. Always the same maths, so always the same jump." },
          { line: 5, note: "Pour the time that really passed into the bucket. But <b>never more than 0.1 s</b>: if a frame was awful, we'd rather slow the game down for a moment. Otherwise: more steps → even slower frame → even more steps… the <b>spiral of death</b>." },
          { lines: [6, 7, 8], note: "Take out spoonfuls. On a 30 fps computer that's 2 steps per picture, on a 120 fps one it's one step every second picture." },
          { line: 10, note: "A bit is left over, say 40 %. So draw everything 40 % of the way between the last two positions: <b>interpolation</b>. Silky smooth, even at 144 Hz." },
        ] })}
      <p>Tadpole does exactly this. Have a look: it's part 9 of <a href="js/tadpole.js">tadpole.js</a>.</p>
    </div>
    <div class="block"><h3 class="block-title">🎚️ Bonus: time is a toy</h3>
      <p>When everything is multiplied by <code>dt</code>, you can <b>cheat with time</b>: <code>dt × 0.2</code> = slow motion. <code>dt × 0</code> = pause. <code>dt × 2</code> = fast forward. Just leave the menu on real time, or the pause button gets paused too.</p>
    </div>
    ${dodont(["Think in units per <b>second</b>", "Put physics and gameplay in the fixed step", "Cap crazy long frames", "Keep “game time” and “real time” apart (pause, slow motion, menus)"], ["Multiply by dt twice (or forget it once)", "Use <code>x = lerp(x, goal, 0.1)</code> per frame without dt: it's faster at 240 fps. Use <code>1 - exp(-k*dt)</code>", "Test only on your fast computer"])}
    ${quiz([
      { q: "Speed is 100 pixels per second, dt is 0.02. How far does the frog move this frame?", opts: ["100 pixels", "2 pixels", "0.02 pixels"], ok: 1, why: "100 × 0.02 = 2. At 50 frames a second that's 100 pixels per second. 🎯" },
      { q: "Why do engines use a <b>fixed</b> step for physics?", opts: ["To save electricity", "So that the results are always the same, whatever the frame rate", "Because the screen is fixed to the wall"], ok: 1, why: "Same step, same maths, same jump. Also important for replays and networking." },
      { q: "What's the “spiral of death”?", opts: ["A boss level", "Slow frame → more catch-up steps → even slower frame → …", "A shader"], ok: 1, why: "That's why the time you try to catch up on has a limit." },
    ])}
    ${recap(["Speed is per second. Multiply by <code>dt</code>.", "Physics gets a fixed step, fed from a bucket of time.", "Cap the bucket, interpolate the rest.", "Control dt, and you control time itself."])}`,
  });

  GE.add({
    id: "input", part: "heart", level: 1, minutes: 8,
    title: "Input: from thumb to jump", short: "Input",
    tag: "Buttons, sticks, fingers and wobbly thumbs. Good games hear what you meant, not what you did.",
    html: () => `
    <div class="split">
      <div>
        <p>Your thumb presses a button for about <b>a tenth of a second</b>. For Turbo that's an eternity: six whole frames! So he needs to know three different things:</p>
        <ul><li><b>pressed</b>: it went down <i>just now</i> (jump!)</li><li><b>held</b>: it's still down (run…)</li><li><b>released</b>: it just came up (let go of the bow)</li></ul>
        <p>Use “held” for a jump, and the frog bounces like a rubber ball. <span class="hl">Most input bugs are exactly this mix-up.</span></p>
      </div>
      ${stage("input", "A very big controller", "tap the buttons")}
    </div>
    ${eli5(`<p>A <b>doorbell</b>! “Ding” when the finger goes down: that's <b>pressed</b>. As long as the finger stays there: <b>held</b>. Finger away: <b>released</b>. You'd go to the door once for the “ding”, and not sixty times because the finger is still on it.</p>`, "🔔")}
    ${lab("input", "What the engine hears", "Use your keyboard, the buttons here, or plug in a controller and press something.")}
    <div class="block"><h3 class="block-title">🎭 Actions, not buttons</h3>
      <p>Never write “if the space bar is down”. Give it a <b>name</b>: “jump”. Then a table decides which buttons mean jump. Players can change the table, and a controller costs you nothing extra.</p>
      ${flow([{ e: "⌨️🎮📱", t: "Any device", s: "Space · Ⓐ · a tap", c: "var(--n-orange)" }, { e: "🗂️", t: "Action map", s: "“jump” = Space, Ⓐ, tap", c: "var(--n-yellow)" }, { e: "🐸", t: "Game", s: "if (pressed(“jump”)) …", c: "var(--n-green)" }], "Unity: Input System actions · Godot: Input Map · Unreal: Enhanced Input")}
    </div>
    <div class="block"><h3 class="block-title">💝 Kind input: five tricks of great games</h3>
      ${flips([
        { e: "🐺", t: "Coyote time", c: "var(--n-yellow)", back: "<p>You walked off the edge 80 ms ago and <i>then</i> press jump? The game lets you. Like the cartoon coyote who only falls when he looks down.</p>" },
        { e: "📥", t: "Jump buffer", c: "var(--n-pink)", back: "<p>You pressed jump a tiny bit <b>before</b> landing. The game remembers it for 0.1 s and jumps on touchdown.</p>" },
        { e: "🕹️", t: "Dead zone", c: "var(--n-blue)", back: "<p>Old sticks never rest exactly at 0. Ignore the first 10-20 %, or the frog walks away while you get a drink.</p>" },
        { e: "📈", t: "Curves", c: "var(--n-green)", back: "<p>Small stick movement = very fine aiming, full push = fast turning. The line in between is a curve, not a ruler ({{ch:curves}}).</p>" },
        { e: "🎯", t: "Aim assist", c: "var(--n-orange)", back: "<p>On a controller, games gently slow the cross-hair near a target. Done well, nobody notices.</p>" },
        { e: "📳", t: "Answer back", c: "var(--n-purple)", back: "<p>Each press deserves a reaction <b>right away</b>: sound, wiggle, flash. Even “no, that's locked”.</p>" },
      ])}
    </div>
    <div class="block"><h3 class="block-title">🐢 Where does lag come from?</h3>
      ${bars([
        { label: "🎮 controller", v: 12, text: "1-8 ms", c: "var(--yellow)" },
        { label: "⏳ wait for frame", v: 24, text: "0-16 ms", c: "var(--orange)" },
        { label: "⚙️ game + GPU", v: 50, text: "16-33 ms", c: "var(--green)" },
        { label: "📺 TV", v: 70, text: "5-60 ms!", c: "var(--pink)" },
      ], "Typical numbers at 60 fps. Below about 100 ms in total it feels okay, below 50 it feels great. Tip: switch your TV to “game mode”.")}
      ${$js`
        // remember a press for a moment: the jump buffer
        if (pressed("jump")) wish = 0.12;      // seconds
        wish -= dt;

        if (wish > 0 && frog.ground) {
          frog.vy = -330;
          wish = 0;
        }
      `}
    </div>
    ${quiz([
      { q: "The frog should shoot <b>one</b> bubble per press. Which check is right?", opts: ["held", "pressed", "released twice"], ok: 1, why: "“Held” would be true for many frames in a row: 6 bubbles per tap." },
      { q: "A player says: “I <i>did</i> press jump and I still fell!” What helps?", opts: ["Coyote time and a jump buffer", "A bigger frog", "More gravity"], ok: 0, why: "They pressed a few milliseconds too late or too early. Be kind: forgive it." },
      { q: "Why name actions instead of buttons?", opts: ["It looks nicer", "Players can remap keys, and all devices work", "It's faster"], ok: 1, why: "Also important for people who can't reach every key ({{ch:fair-play}})." },
    ])}
    ${recap(["Pressed, held, released: three different questions.", "Map devices to <b>actions</b>.", "Forgive: coyote time, buffers, dead zones.", "Measure the whole chain from thumb to screen."])}`,
  });

  GE.add({
    id: "objects", part: "heart", level: 1, minutes: 8,
    title: "Game objects & components", short: "Objects & components",
    tag: "Everything in the world is an empty box. What you put inside makes it a frog.",
    html: () => `
    <div class="split">
      <div>
        <p>Frog, star, tree, sound of rain, camera: to an engine they're all the same: a <b>thing with a name and a place</b>. Unity says <i>GameObject</i>, Unreal says <i>Actor</i>, Godot says <i>Node</i>, others say <i>entity</i>.</p>
        <p>On its own, a thing can do <b>nothing</b>. You give it abilities by plugging in parts called <span class="hl">components</span>: a picture, a body, a voice, a brain.</p>
      </div>
      ${stage("objects", "Plug it together", "add components")}
    </div>
    ${eli5(`<p><b>Mr. Potato Head!</b> The potato is just a potato. Plug in eyes: it looks. Plug in feet: it walks. Plug in a moustache: it's Uncle Bob. And you can plug the same feet into the next potato, too.</p>`, "🥔")}
    ${lab("compose", "The creature workshop", "Switch components on and off. No code, only parts.")}
    <div class="block"><h3 class="block-title">🌳 Why not a family tree?</h3>
      <p>The old way: <b>inheritance</b>. “A FlyingEnemy <i>is an</i> Enemy <i>is a</i> Character <i>is a</i> Thing.” It starts so tidy… and then the designer wants a <b>flying, swimming treasure chest that bites</b>.</p>
      ${sketch(740, 270, `
        <text x="170" y="28" text-anchor="middle" class="big">😵 Family tree</text>
        <g class="rough"><rect x="120" y="42" width="100" height="36" rx="6" class="ink f-yellow"/><rect x="40" y="112" width="110" height="36" rx="6" class="ink f-pink"/><rect x="190" y="112" width="110" height="36" rx="6" class="ink f-blue"/><rect x="10" y="186" width="100" height="36" rx="6" class="ink f-pink"/><rect x="236" y="186" width="90" height="36" rx="6" class="ink f-blue"/></g>
        <text x="170" y="66" text-anchor="middle" class="on-n">Thing</text><text x="95" y="136" text-anchor="middle" class="on-n">Enemy</text><text x="245" y="136" text-anchor="middle" class="on-n">Chest</text><text x="60" y="210" text-anchor="middle" class="on-n">Flying</text><text x="281" y="210" text-anchor="middle" class="on-n">Locked</text>
        <path d="M150 80 L100 110 M190 80 L240 110 M85 150 L62 184 M255 150 L278 184" class="ink"/>
        <path d="M100 232 Q170 268 236 232" class="dash s-red"/><text x="170" y="222" text-anchor="middle" class="small">flying, biting</text><text x="170" y="240" text-anchor="middle" class="small">chest goes… where?</text>
        <text x="550" y="28" text-anchor="middle" class="big">😌 Box of parts</text>
        <rect x="440" y="46" width="220" height="188" rx="10" class="ink f-card"/><text x="550" y="72" text-anchor="middle">“Biting chest”</text>
        ${[["🖼️ Sprite", "f-purple"], ["🧲 Collider", "f-green"], ["🪽 Flies", "f-blue"], ["🦷 Bites", "f-pink"], ["🔒 Lock", "f-yellow"]].map(([t, c], i) => `<rect x="462" y="${82 + i * 29}" width="176" height="25" rx="6" class="thin ${c}"/><text x="550" y="${100 + i * 29}" text-anchor="middle" class="on-n small">${t}</text>`).join("")}
      `, "“Prefer composition over inheritance”: the most useful sentence in this chapter.")}
    </div>
    ${play("parts", "Components in real code", "Four creatures from three little skills", { insp: false })}
    <div class="block"><h3 class="block-title">🌲 Things inside things: the scene tree</h3>
      <p>The frog holds a lantern. If the frog moves, the lantern must come along. So things can have <b>children</b>. The whole world becomes a tree (the <b>scene graph</b>), and children inherit movement from their parent ({{ch:transforms}}).</p>
      <div class="tree">🌍 World
├─ 🐸 Hopps              <i>position, physics body, script</i>
│  ├─ 🖼️ Picture
│  ├─ 🧣 Scarf           <i>wobbles by itself, but travels with Hopps</i>
│  └─ 🏮 Lantern
│     └─ 💡 Light
├─ 🎥 Camera             <i>follows Hopps</i>
├─ 🟩 Ground
└─ ⭐ Stars
   ├─ star 1
   └─ star 2</div>
      <p>Keep it <b>shallow</b>. A tree 20 levels deep is slow to update and horrible to understand.</p>
    </div>
    ${dodont(["Small components with <b>one</b> job: Health, Mover, Blinker", "Reuse: the same Health for frog, slime and door", "Let components talk through events ({{ch:events}})"], ["One giant <code>PlayerManagerControllerFinal2</code>", "Search the world by name every frame (<code>find(“Frog”)</code>): remember it once", "Deep inheritance trees"])}
    ${quiz([
      { q: "You need a lamp that follows the frog. Simplest way?", opts: ["Update the lamp's position by hand, everywhere", "Make the lamp a child of the frog", "Draw the lamp into the frog picture"], ok: 1, why: "Children travel with their parent. Done." },
      { q: "Slimes, doors and crates should all be breakable. What do you write?", opts: ["One Health component, used three times", "Three classes with copied code", "A BreakableSlimeDoorCrate class"], ok: 0, why: "That's the beauty of composition." },
    ])}
    ${recap(["A game object is an empty box with a name and a place.", "Components are the abilities. Mix them freely.", "Composition beats deep family trees.", "Parents carry their children around."])}`,
  });

  GE.add({
    id: "ecs", part: "heart", level: 3, minutes: 10,
    title: "ECS: ten thousand slimes", short: "ECS & data",
    tag: "When the world gets crowded, don't think about things. Think about lists of numbers.",
    html: () => `
    <div class="split">
      <div>
        <p>Ten slimes? Any design works. <b>Ten thousand</b> slimes? Suddenly it matters how the numbers <b>lie in memory</b>.</p>
        <p>Enter <b>ECS</b>, the Entity Component System:</p>
        <ul><li><b>Entity</b>: just a number. Slime = 4711.</li><li><b>Component</b>: just data. Position = (3, 7). No code!</li><li><b>System</b>: just code. “For everybody who has a position <i>and</i> a speed: move.”</li></ul>
        <p>It's <span class="hl">a spreadsheet instead of a crowd of objects</span>.</p>
      </div>
      ${stage("ecs", "Two ways to deliver post", "press a button")}
    </div>
    ${eli5(`<p>Vaccination day at school. Way one: the doctor runs through the whole school and looks for each child: classroom, playground, toilet, next child… Way two: <b>everybody queues up</b>, and the doctor just goes pik, pik, pik. Same doctor, same children, ten times faster. ECS makes the numbers queue up.</p>`, "💉")}
    <div class="block"><h3 class="block-title">🧠 The real reason: the cache</h3>
      <p>A processor is incredibly fast, but the main memory is far away. So it always fetches a <b>whole tray</b> of neighbours at once (64 bytes, a <b>cache line</b>). If your next number is on the tray: instant. If not: wait about <b>100 times longer</b>.</p>
      ${cells([
        { label: "objects 😵", cells: [{ v: "pos", c: "var(--n-green)" }, { v: "name", c: "var(--n-red)" }, { v: "texture", c: "var(--n-red)" }, { v: "sound", c: "var(--n-red)" }, { v: "pos", c: "var(--n-green)" }, { v: "name", c: "var(--n-red)" }, { v: "texture", c: "var(--n-red)" }, { v: "sound", c: "var(--n-red)" }] },
        { label: "ECS 😌", cells: Array.from({ length: 8 }, () => ({ v: "pos", c: "var(--n-green)" })) },
      ], "One tray of memory. We only need positions (green). Above: 2 useful numbers. Below: 8.")}
    </div>
    ${lab("cache", "Feed the processor", "Move 1,000 slimes. Watch the trays.")}
    <div class="block"><h3 class="block-title">🧾 The spreadsheet</h3>
      ${table(["Entity", "Position", "Velocity", "Sprite", "Health", "Frozen"], [
        ["#1 frog", "10, 4", "2, 0", "🐸", "3", "–"],
        ["#2 slime", "30, 4", "-1, 0", "👾", "1", "–"],
        ["#3 slime", "44, 4", "-1, 0", "👾", "1", "✔"],
        ["#4 tree", "60, 4", "–", "🌳", "–", "–"],
      ])}
      ${$js`
        // systems: plain functions that run over everybody who fits
        function moveSystem(dt) {
          for (const e of query(Position, Velocity, not(Frozen))) {
            e.Position.x += e.Velocity.x * dt;
            e.Position.y += e.Velocity.y * dt;
          }
        }
        function drawSystem() {
          for (const e of query(Position, Sprite)) draw(e.Sprite, e.Position);
        }
      `}
      <p>Want to freeze a slime? <b>Add</b> a <code>Frozen</code> component. Thaw it? <b>Remove</b> it. The tree doesn't move because it has no velocity. No <code>if</code> anywhere.</p>
    </div>
    <div class="block"><h3 class="block-title">⚖️ Objects or ECS?</h3>
      ${table(["", "🧍 Objects + components", "🧾 ECS"], [
        ["Easy to learn", { c: "yes", t: "yes, feels natural" }, { c: "mid", t: "needs a new way of thinking" }],
        ["10,000+ moving things", { c: "no", t: "struggles" }, { c: "yes", t: "made for it" }],
        ["Use all processor cores", { c: "mid", t: "risky" }, { c: "yes", t: "natural: systems say what they read and write ({{ch:threads}})" }],
        ["One complicated boss", { c: "yes", t: "nice" }, { c: "mid", t: "a bit stiff" }],
        ["Who uses it", "Unity GameObjects, Godot nodes, Unreal actors", "Unity DOTS/Entities, Bevy, Flecs, EnTT, Unreal Mass"],
      ])}
      <p>You don't have to choose one for everything. Many games use objects for the hero and ECS for the crowd.</p>
    </div>
    ${quiz([
      { q: "In ECS, where does the code live?", opts: ["In the entity", "In the component", "In the system"], ok: 2, why: "Entities are numbers, components are data, systems are code." },
      { q: "Why is ECS so fast?", opts: ["It uses fewer colours", "The numbers that are needed together lie next to each other", "It skips every second slime"], ok: 1, why: "The processor gets a full tray of useful numbers each time." },
      { q: "You're making a card game with 40 cards. ECS?", opts: ["Definitely, for speed", "Not needed. Choose whatever is easiest for you"], ok: 1, why: "40 things are nothing. Don't buy a truck to fetch one apple." },
    ])}
    ${deeper([["How the CPU cache works", "../OS/index.html"], ["Bevy speaks Rust", "../rust/index.html"]])}
    ${recap(["Entity = number, component = data, system = code.", "Data that's used together should lie together.", "Great for crowds and many cores, unnecessary for small games."])}`,
  });

  GE.add({
    id: "scenes", part: "heart", level: 1, minutes: 7,
    title: "Scenes & prefabs",
    tag: "Build one slime. Stamp it a thousand times. Change them all at once.",
    html: () => `
    <div class="split">
      <div>
        <p>A <b>scene</b> (or level, or map) is a saved piece of world: which things are there, where they stand, what they're made of. Title screen: one scene. Level 1: another one.</p>
        <p>A <b>prefab</b> is a <span class="hl">cookie cutter</span>: one finished slime, saved as a template. You stamp copies into the level. Change the template, and <b>all</b> the slimes change.</p>
      </div>
      ${stage("scenes", "The slime stamp", "stamp some")}
    </div>
    ${eli5(`<p>You cut one star out of cardboard and draw around it 100 times. That's a prefab! And if you decide that stars need six points? Normally: draw 100 stars again. With a prefab: change the cardboard, and all the drawings change <b>by magic</b>.</p>`, "⭐")}
    <div class="block"><h3 class="block-title">🎨 Copies may be a little different</h3>
      <p>One slime should be red and twice as big. So this copy stores only <b>the difference</b> (an <b>override</b>). Everything else still comes from the template.</p>
      ${flow([
        { e: "🟣", t: "Slime template", s: "speed 30 · health 1 · purple", c: "var(--n-purple)" },
        { e: "🟣🟣🟣", t: "Normal copies", s: "no differences", c: "var(--n-blue)", a: "stamp" },
        { e: "🔴", t: "Boss copy", s: "colour red · health 10", c: "var(--n-red)", a: "+ overrides" },
      ], "Change the template's speed to 60: all of them get faster, and the boss stays red.")}
      ${table(["Engine", "Template", "Good to know"], [
        ["Unity", "Prefab, prefab variant", "prefabs can contain prefabs"],
        ["Godot", "Scene", "everything is a scene! Level, frog, button: scenes inside scenes"],
        ["Unreal", "Blueprint class / Actor", "levels can be split into many files so that a team can work at once"],
        ["Bevy", "Scenes in BSN", "since 0.19, a compact text format"],
      ])}
    </div>
    <div class="block"><h3 class="block-title">🚪 Changing scenes without a bump</h3>
      ${steps([
        ["Curtain down", "Fade to black, or show a loading picture. Or be sneaky: a lift, a narrow gap, a long handshake…"],
        ["Load in the background", "While the player looks at the lift, the next level is being loaded ({{ch:big-worlds}})."],
        ["Carry things over", "Score, hearts and inventory must <b>survive</b>. Keep them outside the scene."],
        ["Throw the old one away", "And really free the memory, or the game gets fatter with every door."],
        ["Curtain up", "Place the hero, wait one frame, then show."],
      ])}
      ${$js`
        scene("title", () => {
          label("STARFROG", 160, 60);
          update(() => { if (pressed("jump")) go("level1"); });
        });

        scene("level1", () => {
          map(LEVEL_1);
          spawnFrog(20, 120);          // our own little prefab: a function
        });

        go("title");
      `}
    </div>
    ${quiz([
      { q: "300 trees, and the leaves should be a bit lighter. With a prefab that's…", opts: ["300 changes", "1 change", "impossible"], ok: 1, why: "Change the template. Coffee." },
      { q: "The score is 0 again after each level. Why?", opts: ["It was stored inside the scene that was thrown away", "The computer forgot maths", "The frog ate it"], ok: 0, why: "Things that must survive live outside: an autoload (Godot), a persistent object or a game instance." },
    ])}
    ${recap(["Scene: a saved piece of world. Prefab: a template to stamp.", "Copies store only their differences.", "Keep the score outside the scene."])}`,
  });

  GE.add({
    id: "scripting", part: "heart", level: 1, minutes: 9,
    title: "Scripting: giving orders", short: "Scripting",
    tag: "The engine speaks C++. You don't have to.",
    html: () => `
    <div class="split">
      <div>
        <p>The inside of an engine is usually written in <b>C++</b>: very fast, very strict, and it takes ages to rebuild. Nobody wants to wait five minutes to find out if a jump feels better with 340 instead of 330.</p>
        <p>So engines have a second, friendlier language on top: the <b>scripting language</b>. Change a line, press play, <span class="hl">try it one second later</span>. Speed of <i>ideas</i> beats speed of code.</p>
      </div>
      ${stage("scripting", "The translator", "give an order")}
    </div>
    ${eli5(`<p>In a theatre there are heavy machines behind the stage: lifts, winches, trapdoors. The <b>director</b> doesn't climb down there with a spanner. She says: “Moon up, please!” The stage crew knows how. Scripts are the director's sentences. The engine is the crew.</p>`, "🎭")}
    <div class="block"><h3 class="block-title">🗣️ “If the frog touches a star, pling!” in five languages</h3>
      ${tabs([
        { label: "GDScript (Godot)", html: $gd`
          func _on_star_body_entered(body):
              if body.is_in_group("player"):
                  Game.stars += 1
                  $Pling.play()
                  queue_free()
        ` },
        { label: "C# (Unity)", html: $cs`
          void OnTriggerEnter2D(Collider2D other)
          {
              if (!other.CompareTag("Player")) return;
              Game.Stars++;
              AudioSource.PlayClipAtPoint(pling, transform.position);
              Destroy(gameObject);
          }
        ` },
        { label: "C++ (Unreal)", html: $cpp`
          void AStar::NotifyActorBeginOverlap(AActor* Other)
          {
              if (AFrog* Frog = Cast<AFrog>(Other))
              {
                  Frog->AddStar();
                  UGameplayStatics::PlaySoundAtLocation(this, Pling, GetActorLocation());
                  Destroy();
              }
          }
        ` },
        { label: "Blocks (visual)", html: GE.flow([{ e: "🔴", t: "Event: overlap", s: "other = ?", c: "var(--n-red)" }, { e: "❓", t: "Is it the frog?", c: "var(--n-yellow)" }, { e: "➕", t: "Stars + 1", c: "var(--n-green)", a: "yes" }, { e: "🔊", t: "Play “pling”", c: "var(--n-blue)" }, { e: "💥", t: "Destroy star", c: "var(--n-orange)" }], "Unreal Blueprints, Unity Visual Scripting, Scratch: you connect boxes instead of typing.") },
        { label: "Tadpole", html: $js`
          hit(frog, "star", (f, s) => {
            stars++;
            sound("coin");
            s.die();
          });
        ` },
      ])}
      <p>Different letters, same four thoughts. <b>Learn one, and the others are dialects.</b></p>
    </div>
    ${play("bounce", "Script something", "Change the colours, the bounce, the gravity. Run it again and again.", { pick: ["bounce", "sparks", "flappy"] })}
    <div class="block"><h3 class="block-title">⚖️ Which language for what?</h3>
      ${table(["", "Speed of the code", "Speed of trying things", "Used for"], [
        ["C++ / Rust", { c: "yes", t: "🚀🚀🚀" }, { c: "no", t: "🐌 compile and wait" }, "the engine itself, heavy systems"],
        ["C#", { c: "yes", t: "🚀🚀" }, { c: "mid", t: "a few seconds" }, "Unity, also Godot"],
        ["GDScript, Lua", { c: "mid", t: "🚀" }, { c: "yes", t: "⚡ instantly" }, "Godot; Lua in Roblox, WoW add-ons, many studios"],
        ["Visual blocks", { c: "mid", t: "🚀" }, { c: "yes", t: "⚡ and no typing errors" }, "designers, prototypes, level logic"],
        ["Verse", { c: "mid", t: "🚀" }, { c: "yes", t: "live updates" }, "Fortnite (UEFN), and planned as the main language of Unreal Engine 6"],
      ])}
      <p><b>Scripts are rarely the problem.</b> First make it work in the comfortable language. Then measure. Only move the slow 2 % down into C++ ({{ch:performance}}).</p>
    </div>
    <div class="block"><h3 class="block-title">🔥 Hot reload & a safe sandbox</h3>
      ${term([
        ["🔥 Hot reload", "Change the script <b>while the game runs</b>. The frog keeps its place and simply jumps differently. Addictive.", "var(--n-orange)"],
        ["🏖️ Sandbox", "Player-made mods are strangers' code! A script must not be able to read your files. So it only gets a small, safe list of words.", "var(--n-yellow)"],
        ["🌉 Binding", "The bridge between engine and script. Crossing it costs a little time, so cross it once with a big bag, not 1,000 times with one apple.", "var(--n-blue)"],
        ["⏳ Coroutine", "A script that can pause: “open the door, <b>wait 2 seconds</b>, close the door.” (<code>await</code>, <code>yield</code>). Wonderful for cut-scenes.", "var(--n-green)"],
      ])}
    </div>
    ${recap(["Fast language inside, friendly language outside.", "The most precious thing is a short loop: idea → try → see.", "Text or blocks: the thoughts are the same.", "Measure before you rewrite anything in C++."])}`,
  });

  GE.add({
    id: "events", part: "heart", level: 2, minutes: 7,
    title: "Events: shouting across the room", short: "Events & messages",
    tag: "The star doesn't need to know about the score, the sound and the fireworks. It just yells “I was collected!”",
    html: () => `
    <div class="split">
      <div>
        <p>Frog touches star. Now the score should go up. And a sound play. And sparks fly. And the achievement “first star” pop up. And the door count its stars…</p>
        <p>If the star calls all of them itself, it has to <b>know everybody</b>. Delete the door, and the star breaks. The better way: <span class="hl">the star shouts, and whoever cares listens</span>. That's an <b>event</b> (also: signal, message, observer pattern).</p>
      </div>
      ${stage("events", "“I was collected!”", "touch the star")}
    </div>
    ${eli5(`<p>The <b>school bell</b> rings. It doesn't know who's listening! The children run outside, the teacher closes the book, the cook takes the lid off the soup. If a new pupil joins tomorrow, nobody has to change the bell.</p>`, "🔔")}
    <div class="block"><h3 class="block-title">🕸️ Spaghetti or bell?</h3>
      ${sketch(740, 260, `
        <text x="170" y="28" text-anchor="middle" class="big">🍝 Everybody knows everybody</text>
        ${[[60, 80, "⭐ star", "f-yellow"], [240, 70, "🔢 score", "f-green"], [40, 190, "🔊 sound", "f-orange"], [260, 180, "🚪 door", "f-blue"], [150, 220, "🏆 prize", "f-pink"]].map(([x, y, t, c]) => `<rect x="${x - 44}" y="${y - 18}" width="88" height="36" rx="8" class="ink ${c}"/><text x="${x}" y="${y + 6}" text-anchor="middle" class="on-n">${t}</text>`).join("")}
        <path d="M104 78 L196 72 M60 100 L46 170 M90 98 L220 164 M78 100 L136 200 M240 90 L256 160 M85 190 L214 182 M190 214 L216 190" class="thin s-red"/>
        <text x="560" y="28" text-anchor="middle" class="big">🔔 Event</text>
        <rect x="416" y="112" width="88" height="36" rx="8" class="ink f-yellow"/><text x="460" y="136" text-anchor="middle" class="on-n">⭐ star</text>
        <circle cx="570" cy="130" r="30" class="ink f-purple"/><text x="570" y="138" text-anchor="middle" style="font-size:24px">🔔</text>
        ${[[670, 62, "🔢 score", "f-green"], [680, 108, "🔊 sound", "f-orange"], [680, 154, "🚪 door", "f-blue"], [670, 200, "🏆 prize", "f-pink"]].map(([x, y, t, c]) => `<path d="M600 130 L${x - 46} ${y}" class="thin" marker-end="url(#arr)"/><rect x="${x - 44}" y="${y - 17}" width="88" height="34" rx="8" class="ink ${c}"/><text x="${x}" y="${y + 6}" text-anchor="middle" class="on-n">${t}</text>`).join("")}
        <path d="M506 130 L536 130" class="ink" marker-end="url(#arr)"/>
      `, "Left: seven arrows, and each one can break. Right: the star knows only the bell.")}
      ${$js`
        // somebody listens…
        on("star-collected", (star) => score++);
        on("star-collected", (star) => sound("coin"));
        on("star-collected", (star) => burst(star.x, star.y));

        // …and somewhere else, somebody shouts
        hit(frog, "star", (f, s) => { emit("star-collected", s); s.die(); });
      `}
    </div>
    <div class="block"><h3 class="block-title">⏰ Asking or being told?</h3>
      ${table(["", "🙋 Polling (asking)", "🔔 Event (being told)"], [
        ["How", "“Are we there yet? Are we there yet?” every frame", "“I'll wake you when we're there.”"],
        ["Good for", "things that change all the time: sticks, distances", "things that happen rarely: hit, door opened, level won"],
        ["Danger", "a thousand useless questions per second", "hard to see who reacts, and in which order"],
      ])}
    </div>
    ${dodont(["Name events like things that <b>happened</b>: <code>star-collected</code>, <code>player-died</code>", "<b>Stop listening</b> when you're removed (the classic leak: dead slimes that still react)", "For a direct parent-child talk, simply call the function"], ["Build endless chains: A triggers B triggers C triggers A… 💥", "Hide important game flow in 40 invisible events", "Send an event every frame for every slime"])}
    ${quiz([
      { q: "Mika wants confetti when a star is collected. What has to change in the star?", opts: ["Nothing. The confetti just listens to the event", "The star must call the confetti", "The star needs a new picture"], ok: 0, why: "That's the point: add listeners without touching the sender." },
      { q: "A slime is gone, but its “ouch” sound still plays when the bell rings. What was forgotten?", opts: ["Volume", "Unsubscribing from the event", "More memory"], ok: 1, why: "It was removed from the world, but not from the listener list." },
    ])}
    ${recap(["Sender shouts, listeners react, nobody knows each other.", "Great for rare, important moments.", "Always unsubscribe. Don't build chains.", "Godot: signals · Unity: C# events, UnityEvent · Unreal: delegates, dispatchers."])}`,
  });

  GE.add({
    id: "state-machines", part: "heart", level: 2, minutes: 7,
    title: "State machines: one mood at a time", short: "State machines",
    tag: "Stand, run, jump, fall. A frog can't do all of them at once, and your code should know that.",
    html: () => `
    <div class="split">
      <div>
        <p>It starts with one <code>if</code>. Then: not while jumping. Then: except when swimming. Unless holding a star. Soon you have a jungle of <code>isJumping</code>, <code>isFalling</code>, <code>isAlmostDead</code>, and a frog that swims through the air.</p>
        <p>A <b>state machine</b> tidies up: the frog is always in <span class="hl">exactly one state</span>, and there are clear <b>doors</b> from one to the next.</p>
      </div>
      ${stage("state-machines", "The frog's moods", "open a door")}
    </div>
    ${eli5(`<p>A <b>traffic light</b> is red, or yellow, or green. Never “a bit red and quite green”. And it can't jump from red to anything it likes: the order is fixed. Your frog is a traffic light with legs.</p>`, "🚦")}
    ${lab("fsm", "Drive the frog", "Press the events. Only some doors are open in each state.")}
    <div class="block"><h3 class="block-title">🗺️ The map of doors</h3>
      ${table(["I am…", "and this happens", "then I become…"], [
        ["🧍 idle", "stick moved", "🏃 run"],
        ["🏃 run", "stick let go", "🧍 idle"],
        ["🧍 idle / 🏃 run", "jump pressed", "⬆️ jump"],
        ["⬆️ jump", "speed points down", "⬇️ fall"],
        ["🏃 run", "no ground under the feet", "⬇️ fall"],
        ["⬇️ fall", "feet touch ground", "🧍 idle"],
      ])}
      ${$js`
        const states = {
          idle: { update() { if (moving()) go("run"); if (pressed("jump")) go("jump"); } },
          run:  { update() { walk(); if (!moving()) go("idle"); if (pressed("jump")) go("jump"); } },
          jump: { enter() { frog.vy = -330; sound("jump"); },
                  update() { walk(); if (frog.vy > 0) go("fall"); } },
          fall: { update() { walk(); if (frog.ground) go("idle"); },
                  exit() { squash(); dust(); } },
        };
        function go(next) { states[now].exit?.(); now = next; states[now].enter?.(); }
      `}
      <p><b>enter</b>, <b>update</b>, <b>exit</b>: play the sound when you go in, clean up when you leave. No <code>isJumping</code> anywhere, and double jumps are impossible: state “jump” simply has no door for the jump button.</p>
    </div>
    <div class="block"><h3 class="block-title">🪆 When the list gets long</h3>
      ${flips([
        { e: "🪆", t: "States in states", c: "var(--n-purple)", back: "<p><b>On ground</b> contains idle, run, duck. The rule “no ground → fall” is written once, for the big box. (Hierarchical state machine)</p>" },
        { e: "👯", t: "Two machines", c: "var(--n-blue)", back: "<p>Legs: idle/run/jump. Arms: empty/holding/throwing. Running <b>while</b> throwing? Two small machines side by side.</p>" },
        { e: "📚", t: "A stack", c: "var(--n-green)", back: "<p>Menu opens on top of the game, options on top of the menu. “Back” removes the top one. Perfect for screens.</p>" },
      ])}
      <p>State machines are everywhere: menus, doors, bosses, animations ({{ch:animation}}), enemy brains ({{ch:ai}}), and the whole game: title → play → pause → game over.</p>
    </div>
    ${quiz([
      { q: "Where does the jump sound belong?", opts: ["In <code>update</code> of “jump”", "In <code>enter</code> of “jump”", "In the menu"], ok: 1, why: "In update it would play 60 times a second. Your ears would notice." },
      { q: "With 5 true/false variables, how many combinations exist, sensible or not?", opts: ["5", "10", "32"], ok: 2, why: "2 × 2 × 2 × 2 × 2 = 32, and most are nonsense like “idle and falling and swimming”. A state machine has just 5 states." },
    ])}
    ${recap(["Exactly one state at a time, with clear doors.", "enter / update / exit keep things tidy.", "Nest them or run several side by side when they grow."])}`,
  });
})();
