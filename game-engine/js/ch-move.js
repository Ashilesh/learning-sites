/* World 5 · Making it move — physics, collision, space, joints, character, animation, ik, game-feel */
(function () {
  const { stage, eli5, flips, table, quiz, recap, term, flow, sketch, lab, play, deeper, dodont, steps, bars, stepper, cells } = GE;

  GE.add({
    id: "physics", part: "move", level: 2, minutes: 9,
    title: "Physics: apples fall down", short: "Physics & gravity",
    tag: "Newton in three lines of code, repeated 60 times a second.",
    html: () => `
    <div class="split">
      <div>
        <p>How does a crate know how to fall? It doesn't. In each step the physics engine does two tiny sums:</p>
        <ol><li><b>Speed</b> changes a little (gravity pulls).</li><li><b>Place</b> changes a little (by the speed).</li></ol>
        <p>That's it! Repeat, and you get <span class="hl">a perfect arc</span>. Nobody calculated the arc. It just comes out.</p>
      </div>
      ${stage("physics", "Drop things", "Earth, Moon, Jupiter")}
    </div>
    <div class="formula">velocity += gravity × dt &nbsp;·&nbsp; position += velocity × dt</div>
    ${eli5(`<p>Throw a ball and make a film. Between two pictures it always moves nearly like before, just a <b>tiny bit more downwards</b>. The game does the same: “Like last time, plus a tiny bit down.” Sixty times a second.</p>`, "🏀")}
    ${lab("physics", "Build a planet", "Gravity, bounce, air. And watch what happens when the steps get too big.")}
    <div class="block"><h3 class="block-title">🧱 Three kinds of bodies</h3>
      ${flips([
        { e: "🏔️", t: "Static", c: "var(--n-green)", back: "<p>Never moves. Ground, walls, houses. Costs nearly nothing.</p>" },
        { e: "📦", t: "Dynamic", c: "var(--n-orange)", back: "<p>Physics is in charge: it falls, tumbles, gets pushed. You may <b>push</b> it, but not place it.</p>" },
        { e: "🛗", t: "Kinematic", c: "var(--n-blue)", back: "<p><b>You</b> are in charge. Lifts, doors, the hero. It pushes others, but nobody pushes it.</p>" },
      ])}
    </div>
    <div class="block"><h3 class="block-title">🎛️ The words on the knobs</h3>
      ${table(["Knob", "Means", "Example"], [
        ["⚖️ Mass", "how hard is it to push? <b>Not</b>: how fast does it fall!", "feather 0.01, car 1,500"],
        ["🧊 Friction", "how much does it grip?", "ice 0.02, rubber 1"],
        ["🏀 Restitution", "how much does it bounce back?", "mud 0, super ball 0.9"],
        ["🌬️ Drag / damping", "the air brakes a little", "parachute a lot"],
        ["💥 Impulse", "one short kick: changes speed <b>at once</b>", "jump, explosion, golf"],
        ["➡️ Force", "steady pushing, over time", "rocket, wind, car engine"],
      ])}
      <p>In a vacuum a hammer and a feather fall equally fast. An astronaut showed it on the Moon in 1971. In a game it's like that all the time, unless you add drag.</p>
    </div>
    <div class="block"><h3 class="block-title">🧮 Integrators: which sum first?</h3>
      ${table(["Name", "Order", "Result"], [
        ["Explicit Euler", "first place, then speed", { c: "no", t: "gains energy from nowhere: springs explode 💥" }],
        ["<b>Semi-implicit Euler</b>", "first speed, then place", { c: "yes", t: "stable, simple, used nearly everywhere" }],
        ["Verlet", "from the last two places, no speed at all", { c: "yes", t: "great for ropes and cloth ({{ch:joints}})" }],
        ["RK4", "four careful looks per step", { c: "mid", t: "very exact: space flight, science" }],
      ])}
      <p>Swapping two lines makes the difference between “works” and “explodes”. That's programming.</p>
    </div>
    <div class="block"><h3 class="block-title">🏭 Nobody writes it all alone</h3>
      <p>Ready-made physics engines: <b>Box2D</b> (2D, free, behind countless games), <b>Jolt</b> (3D, free, from Horizon Forbidden West; also available in Godot), <b>PhysX</b> (free, in Unity), <b>Havok</b> (in many big productions), <b>Chaos</b> (Unreal), <b>Rapier</b> (Rust).</p>
    </div>
    ${dodont(["Run physics in <b>fixed steps</b> ({{ch:delta-time}})", "Use real sizes: physics engines like things from 0.1 to 10 metres", "Make game gravity <b>stronger</b> than real: jumps feel snappier"], ["Set the position of a dynamic body (teleporting = trouble)", "Stack a mouse under an elephant: extreme mass differences wobble", "Build everything as a physics simulation. A door may just be an animation"])}
    ${quiz([
      { q: "Two balls, 1 kg and 100 kg, fall without air. Which lands first?", opts: ["The heavy one", "Both together", "The light one"], ok: 1, why: "Gravity pulls the heavy one more, but it's also lazier by the same amount." },
      { q: "A lift should move up and down and carry the frog. Which body?", opts: ["Static", "Dynamic", "Kinematic"], ok: 2, why: "You decide where it goes, and the physics knows how fast it is." },
    ])}
    ${recap(["Speed += gravity, place += speed. In this order.", "Static, dynamic, kinematic.", "Force over time, impulse at once.", "Game physics must <b>feel</b> right, not be right."])}`,
  });

  GE.add({
    id: "collision", part: "move", level: 2, minutes: 9,
    title: "Collisions: who bumped into whom?", short: "Collisions",
    tag: "Circles, boxes, and the mystery of the bullet that flew through a wall.",
    html: () => `
    <div class="split">
      <div>
        <p>For a computer, a frog can walk through a wall without any problem. They're both just numbers. Somebody has to <b>check</b>: are these two overlapping?</p>
        <p>But checking each triangle of a frog is far too slow. So every thing wears an invisible <b>simple costume</b>: a ball, a box, a capsule. That's the <span class="hl">collider or hitbox</span>. Players never see it, but they feel it.</p>
      </div>
      ${stage("collision", "Invisible costumes", "show hitboxes")}
    </div>
    ${eli5(`<p>You're in a big <b>cardboard box</b>, your friend as well. Do you touch? No need to look for noses and elbows: you only check if the <b>boxes</b> touch. Much quicker. And if the box is a little too big, you'll say: “Hey, that wasn't a hit!” That's why good games make the player's box a bit <b>smaller</b>.</p>`, "📦")}
    ${lab("collide", "Shape checker", "Drag the shapes together. See the sum behind it.")}
    <div class="block"><h3 class="block-title">📐 The shapes and their tests</h3>
      ${table(["Test", "Question", "Speed"], [
        ["⚪⚪ circle–circle", "is the distance smaller than both radii together?", "🚀🚀🚀"],
        ["⬜⬜ <b>AABB</b> (upright boxes)", "do they overlap in x <b>and</b> in y?", "🚀🚀🚀"],
        ["◇⬜ turned boxes (<b>SAT</b>)", "can I slide a sheet of paper between them? In any direction? Then they don't touch", "🚀🚀"],
        ["🥚 round-ish shapes (<b>GJK</b>)", "a smart search for the closest points, works for every shape without dents", "🚀"],
        ["🗻 triangle mesh", "for ground and caves. Static only!", "🐌"],
        ["➡️ <b>Raycast</b>", "what does this line hit first? Shots, sight, “am I standing?”", "🚀🚀"],
      ])}
      ${$js`
        // the most-used three lines in all of game history
        const hit = Math.abs(a.x - b.x) * 2 < a.w + b.w
                 && Math.abs(a.y - b.y) * 2 < a.h + b.h;
      `}
    </div>
    ${play("maze", "Boxes in action", "Switch the hitboxes on and off", { debug: true, code: false })}
    <div class="block"><h3 class="block-title">👻 Tunnelling: the bullet that wasn't there</h3>
      ${sketch(720, 170, `
        <rect x="345" y="30" width="22" height="110" class="ink f-orange rough"/><text x="356" y="160" text-anchor="middle" class="small">wall</text>
        <circle cx="140" cy="85" r="12" class="ink f-red"/><circle cx="290" cy="85" r="12" class="ink f-red"/><circle cx="440" cy="85" r="12" class="ink f-red"/><circle cx="590" cy="85" r="12" class="ink f-red"/>
        <path d="M156 85 L274 85 M456 85 L574 85" class="dash"/><path d="M306 85 L424 85" class="dash s-red"/><text x="140" y="60" text-anchor="middle">frame 1</text><text x="290" y="60" text-anchor="middle">frame 2</text><text x="440" y="60" text-anchor="middle">frame 3</text><text x="590" y="60" text-anchor="middle">frame 4</text>
      `, "Frame 2: before the wall. Frame 3: behind it. At no moment did they overlap!")}
      <p>Fast things jump over thin walls. Cures: <b>sweep</b> the whole path (continuous collision detection, <b>CCD</b>), treat bullets as rays, make steps smaller, or walls thicker.</p>
    </div>
    <div class="block"><h3 class="block-title">🚧 Solid or sensor? And layers!</h3>
      ${flow([{ e: "🧱", t: "Solid", s: "stops you: wall, crate", c: "var(--n-orange)" }, { e: "🚪", t: "Trigger / area", s: "only reports: star, door sensor, lava", c: "var(--n-green)" }, { e: "🗂️", t: "Layers", s: "who may touch whom at all?", c: "var(--n-blue)" }])}
      ${table(["", "🐸 hero", "👾 enemy", "💥 hero's shot", "⭐ star", "🧱 wall"], [
        ["🐸 hero", "–", { c: "yes", t: "✔" }, { c: "no", t: "✘" }, { c: "yes", t: "✔" }, { c: "yes", t: "✔" }],
        ["👾 enemy", { c: "yes", t: "✔" }, { c: "no", t: "✘" }, { c: "yes", t: "✔" }, { c: "no", t: "✘" }, { c: "yes", t: "✔" }],
      ])}
      <p>A matrix like this saves thousands of checks, and prevents the hero from shooting himself in the foot.</p>
    </div>
    ${quiz([
      { q: "When do two circles touch?", opts: ["Distance between centres < radius A + radius B", "When they have the same colour", "Distance < 10"], ok: 0, why: "One of the simplest and most useful tests there is." },
      { q: "In many bullet-hell games the hero's hitbox is only a few pixels big. Why?", opts: ["Laziness", "So near misses feel heroic and fair", "Pixels were expensive"], ok: 1, why: "When in doubt, decide for the player." },
      { q: "A star should be collected, but not block the way. What's it?", opts: ["Static body", "Trigger", "Dynamic body"], ok: 1, why: "It reports the touch and lets you through." },
    ])}
    ${recap(["Simple invisible shapes instead of beautiful meshes.", "Circle and box tests are one line each.", "Fast things: sweep or ray.", "Triggers report, solids stop, layers decide who plays with whom."])}`,
  });

  GE.add({
    id: "space", part: "move", level: 3, minutes: 7,
    title: "Finding neighbours fast", short: "Space partitioning",
    tag: "1,000 things, 499,500 possible pairs. How to check only the 50 that matter.",
    html: () => `
    <div class="split">
      <div>
        <p>With 10 slimes there are 45 pairs to check. With 100: 4,950. With 1,000: <b>499,500</b>, in each step! Ten times more slimes, <b>a hundred times</b> more work.</p>
        <p>But a slime on the left can't bump into one on the far right. So before the careful test comes a rough one, the <b>broad phase</b>: <span class="hl">who's near enough to be interesting at all?</span></p>
      </div>
      ${stage("space", "Boxes in boxes", "divide the world")}
    </div>
    ${eli5(`<p>You've lost your friend in a huge school. Do you ask each of 1,000 children “are you Tim”? No: which <b>building</b>? Which <b>floor</b>? Which <b>room</b>? Three questions, and then you look at 25 children.</p>`, "🏫")}
    ${lab("quadtree", "Watch the tree grow", "Tap to add slimes. The squares split where it gets crowded.")}
    <div class="block"><h3 class="block-title">🗄️ Four ways to tidy up space</h3>
      ${flips([
        { e: "🏁", t: "Grid", c: "var(--n-yellow)", back: "<p>Chessboard. Only look at your own and the 8 neighbour squares. Simple and fast if all things are about equally big.</p>" },
        { e: "🌳", t: "Quadtree / octree", c: "var(--n-green)", back: "<p>Squares that split into 4 (in 3D: cubes into 8) when they get too full. Good when some places are crowded and others empty.</p>" },
        { e: "📦", t: "BVH", c: "var(--n-blue)", back: "<p>Boxes around things, boxes around boxes. Used in physics engines and in all ray-tracing hardware.</p>" },
        { e: "📏", t: "Sweep & prune", c: "var(--n-pink)", back: "<p>Sort all by their left edge. Only neighbours in the list can touch. And since little changes between frames, the list is nearly sorted already.</p>" },
      ], "g4")}
      <p>The same trick is used everywhere: what does the camera see ({{ch:big-worlds}})? What does the ray hit ({{ch:ray-tracing}})? Who hears the explosion? Which players does the server tell ({{ch:networking}})?</p>
    </div>
    ${bars([
      { label: "all pairs", v: 98, text: "499,500", c: "var(--red)" },
      { label: "after the grid", v: 12, text: "~3,000", c: "var(--orange)" },
      { label: "really touching", v: 3, text: "~60", c: "var(--green)" },
    ], "1,000 slimes: rough numbers, depending on how crowded it is.")}
    ${quiz([
      { q: "Twice as many things, all pairs tested. How much more work?", opts: ["2×", "4×", "8×"], ok: 1, why: "n² growth. That's why “it was fast with 50” says nothing about 500." },
      { q: "What does the broad phase find?", opts: ["Exact hits", "Pairs that might touch", "The exit"], ok: 1, why: "Rough and quick. Then the <b>narrow phase</b> looks closely at the few that are left." },
    ])}
    ${recap(["All pairs = n². Don't.", "Broad phase sorts out, narrow phase looks closely.", "Grid for equal sizes, tree for lumpy worlds, BVH for rays and physics."])}`,
  });

  GE.add({
    id: "joints", part: "move", level: 3, minutes: 8,
    title: "Stacks, ropes, ragdolls & jelly", short: "Joints & soft bodies",
    tag: "They touched. Now what? Pushing apart, holding together, and the art of falling over.",
    html: () => `
    <div class="split">
      <div>
        <p>Two crates overlap. The physics engine now has to <b>push them apart</b> and change their speed so that they bounce or rest. That's the <b>solver</b>.</p>
        <p>A tower of 10 crates is nasty: push the lowest one out, and it presses into the next… So the solver goes through all contacts <span class="hl">again and again, a little each time</span>, until everybody is more or less happy.</p>
      </div>
      ${stage("joints", "The tower and the rope", "pull it")}
    </div>
    ${eli5(`<p>A very full lift. Someone pushes left, so everybody shuffles a bit. Then someone else shuffles. After ten small rounds everyone stands okay. Nobody calculated it, they just <b>negotiated</b>. The solver does the same. If it has too few rounds, the pile wobbles like jelly.</p>`, "🛗")}
    <div class="block"><h3 class="block-title">🔗 Joints: rules between two bodies</h3>
      ${table(["Joint", "Rule", "Makes"], [
        ["🚪 Hinge", "turn around one axis only", "doors, wheels, knees"],
        ["⚽ Ball & socket", "turn in all directions", "shoulders, chains"],
        ["🛤️ Slider", "move along one line only", "lifts, pistons"],
        ["🌀 Spring", "wants to be this long", "shock absorbers, trampolines"],
        ["📏 Distance / rope", "never further than this", "ropes, dog leads"],
        ["🧷 Fixed (breakable)", "stay together, until it's too much", "bridges that collapse dramatically"],
      ])}
    </div>
    <div class="block"><h3 class="block-title">🎪 What you can build from it</h3>
      ${flips([
        { e: "🤸", t: "Ragdoll", c: "var(--n-pink)", back: "<p>About 15 capsules for arms, legs, head, joined like a puppet. Knock out the knight: animation off, ragdoll on. Comedy for free.</p>" },
        { e: "🧣", t: "Cloth & rope", c: "var(--n-red)", back: "<p>Many dots, each with a fixed distance to its neighbours (<b>Verlet</b>). Move the dots, repair the distances, repeat. Hopps' scarf works like that.</p>" },
        { e: "🍮", t: "Soft bodies", c: "var(--n-yellow)", back: "<p>Dots with springs inside, or a mesh with pressure like a balloon.</p>" },
        { e: "🚗", t: "Vehicles", c: "var(--n-blue)", back: "<p>Surprise: most game cars have <b>no wheels</b>! Four rays point down and act as springs. The turning wheels are only for show.</p>" },
        { e: "💧", t: "Water", c: "var(--n-teal)", back: "<p>Real fluid is expensive. Most games use a waving surface plus “push up what's under it”.</p>" },
        { e: "🏚️", t: "Destruction", c: "var(--n-orange)", back: "<p>The wall was broken into pieces <b>in advance</b>. On impact they simply swap whole for broken.</p>" },
      ])}
      ${$js`
        // a rope in 10 lines (Verlet)
        for (const p of points) {                       // 1. everybody keeps going
          const old = { x: p.x, y: p.y };
          p.x += p.x - p.oldx;  p.y += p.y - p.oldy + gravity * dt * dt;
          p.oldx = old.x;       p.oldy = old.y;
        }
        for (let i = 0; i < 10; i++)                    // 2. negotiate ten times
          for (const [a, b] of links) pullTogether(a, b, LENGTH);
      `}
    </div>
    <div class="block"><h3 class="block-title">😴 Sleeping saves the day</h3>
      <p>200 crates lie still. Why calculate them? Bodies that haven't moved for half a second are <b>put to sleep</b> and cost nothing, until somebody bumps into them. A level may contain thousands, as long as most of them snore.</p>
    </div>
    ${quiz([
      { q: "Your tower of crates wobbles. What helps most?", opts: ["More solver rounds or smaller steps", "Prettier crates", "Less light"], ok: 0, why: "More negotiating rounds = stiffer stacks. And keep masses similar." },
      { q: "How is cloth simulated in most games?", opts: ["Every thread is calculated", "Dots with fixed distances, repaired again and again", "With a fan"], ok: 1, why: "Verlet or position-based dynamics: simple, stable, pretty." },
    ])}
    ${recap(["The solver negotiates in many small rounds.", "Joints are rules between bodies.", "Rope, cloth, ragdoll: dots or capsules plus distances.", "Let things sleep."])}`,
  });

  GE.add({
    id: "character", part: "move", level: 2, minutes: 9,
    title: "The hero's body: character controllers", short: "Character controller",
    tag: "Why Hopps is not a physics object, and why that makes him feel so good.",
    html: () => `
    <div class="split">
      <div>
        <p>Obvious idea: make Hopps a physics body, push him with forces. Result: he slides like soap, tips over on stairs and gets stuck on every edge. <b>Physically correct, horrible to play.</b></p>
        <p>So the hero gets his own rules: a <b>character controller</b>. You say: “I <i>want</i> to go this far.” It answers: “This far is possible, then you slide along the wall.” <span class="hl">Not real, but obedient.</span></p>
      </div>
      ${stage("character", "The obstacle course", "walk!")}
    </div>
    ${eli5(`<p>A real person can't stop or turn in the air. Mario can! If he fell like a real plumber, nobody would play. Game heroes follow <b>the rules of your wishes</b>, not the rules of nature.</p>`, "🍄")}
    ${lab("jump", "The jump workshop", "Six sliders between “brick” and “brilliant”. Find your jump!")}
    <div class="block"><h3 class="block-title">🦘 Secrets of a great jump</h3>
      ${sketch(720, 230, `
        <path d="M40 190 L680 190" class="ink"/><path d="M80 190 Q170 -10 250 190" class="dash"/><text x="165" y="218" text-anchor="middle" class="small">physics book: up = down</text>
        <path d="M380 190 Q440 20 490 40 Q540 60 560 190" class="ink s-accent"/><text x="470" y="218" text-anchor="middle" class="small">game: floats at the top, falls fast</text><text x="500" y="26" class="small">hang time</text><text x="566" y="120" class="small">heavier gravity</text><path d="M380 190 Q412 110 436 130 Q450 140 456 190" class="dash s-green"/><text x="392" y="112" text-anchor="end" class="small">short tap</text>
      `, "The dashed green line: let go early, jump lower.")}
      ${table(["Trick", "What", "Typical number"], [
        ["⬇️ Fall faster", "more gravity on the way down", "× 1.5 to 2.5"],
        ["🤏 Variable height", "let go of the button → cut the upward speed", "× 0.4 to 0.5"],
        ["🐺 Coyote time", "you may still jump shortly after the edge", "0.08 to 0.12 s"],
        ["📥 Jump buffer", "pressed just before landing still counts", "0.1 to 0.15 s"],
        ["🎈 Hang time", "less gravity at the very top", "× 0.5 near speed 0"],
        ["↔️ Corner nudge", "head hits the corner by 3 pixels? Push him gently aside", "3 to 6 pixels"],
      ])}
      <p>Don't choose gravity, choose <b>what you want</b>: “3 blocks high, 0.35 seconds to the top”. The formulas do the rest:</p>
      <div class="formula">gravity = 2 × height ÷ time² &nbsp;·&nbsp; jump speed = 2 × height ÷ time</div>
    </div>
    <div class="block"><h3 class="block-title">🧗 The everyday problems in 3D</h3>
      ${term([
        ["💊 Capsule", "The hero is a pill: round at the bottom, so he glides over small edges.", "var(--n-pink)"],
        ["🧱 Move & slide", "Hit a wall at an angle: remove the part of the speed that points into the wall, keep the rest.", "var(--n-blue)"],
        ["🪜 Step height", "Edges up to 30 cm: just step up. Otherwise every kerb is a wall.", "var(--n-yellow)"],
        ["⛷️ Slope limit", "Up to 45° you walk, above you slide.", "var(--n-green)"],
        ["🧲 Ground snap", "Walking downhill, hold him to the ground, or he hops down like a ping-pong ball.", "var(--n-orange)"],
      ])}
    </div>
    ${play("platform", "Try it: jump & run", "Change the jump speed, the gravity, the level", {})}
    ${quiz([
      { q: "Why is Hopps usually a <b>kinematic</b> body and not dynamic?", opts: ["He's lazy", "Because the player's wishes matter more than real physics", "Dynamic bodies can't be green"], ok: 1, why: "Full control: stop at once, turn in the air, never tip over." },
      { q: "The jump feels “floaty”. First thing to try?", opts: ["More gravity when falling", "A bigger level", "New music"], ok: 0, why: "Up normal, down heavy: suddenly he has weight." },
    ])}
    ${recap(["Heroes follow wishes, not Newton.", "Great jumps: fast fall, variable height, coyote time, buffer.", "Choose height and time, calculate gravity.", "3D: capsule, slide, steps, slopes, snap."])}`,
  });

  GE.add({
    id: "animation", part: "move", level: 2, minutes: 9,
    title: "Animation: bones under the skin", short: "Animation",
    tag: "From flip-book to puppet: how a model learns to walk, and changes smoothly into running.",
    html: () => `
    <div class="split">
      <div>
        <p>In 2D it's a flip-book: run picture 1, 2, 3, 4. In 3D, nobody models a new frog for each picture. Instead he gets a <b>skeleton</b>. Turn the thigh bone, and the skin comes along.</p>
        <p>An animator only sets a few important poses, the <b>keyframes</b>. <span class="hl">The computer fills in the pictures between</span>. With curves, of course ({{ch:curves}}).</p>
      </div>
      ${stage("animation", "Skeleton dance", "walk · run · wave")}
    </div>
    ${eli5(`<p>Your hand! Inside are bones, outside skin. You don't think about the skin: you bend the <b>bone</b>, and the skin follows. Near the knuckle, the skin listens <b>half to one bone and half to the other</b>. That's exactly how game characters work. It's called <b>skinning</b>.</p>`, "🖐️")}
    <div class="block"><h3 class="block-title">🦴 The words</h3>
      ${term([
        ["🦴 Skeleton / rig", "A tree of bones: hip → thigh → shin → foot. Children follow parents ({{ch:transforms}}).", "var(--n-yellow)"],
        ["🎚️ Skin weights", "“This corner listens 70 % to the shin and 30 % to the thigh.” Usually up to 4 bones.", "var(--n-pink)"],
        ["📍 Keyframe", "“At 0.3 s the knee is bent by 60°.”", "var(--n-blue)"],
        ["🎬 Clip", "One finished movement: walk, jump, wave. Often <b>looped</b>: the end fits the beginning.", "var(--n-green)"],
        ["😀 Blend shapes", "For faces: “smile” is a second version of the mesh. Mix in 70 % smile.", "var(--n-orange)"],
        ["🕺 Motion capture", "A real dancer with markers (or only a camera) delivers the curves.", "var(--n-purple)"],
      ])}
    </div>
    <div class="block"><h3 class="block-title">🎛️ The animation state machine</h3>
      ${flow([{ e: "🧍", t: "Idle", c: "var(--n-yellow)" }, { e: "🚶", t: "Walk", c: "var(--n-green)", a: "speed > 0.1" }, { e: "🏃", t: "Run", c: "var(--n-orange)", a: "speed > 3" }, { e: "🦘", t: "Jump", c: "var(--n-pink)", a: "jump!" }], "A state machine again ({{ch:state-machines}}), but with soft transitions: 0.15 seconds mixing both.")}
      ${flips([
        { e: "🥤", t: "Cross-fade", c: "var(--n-blue)", back: "<p>For 0.2 s both clips play: walk gets quieter, run gets louder. Like a DJ.</p>" },
        { e: "🎛️", t: "Blend tree", c: "var(--n-green)", back: "<p>One knob “speed” mixes idle, walk and run continuously. A second one for left and right.</p>" },
        { e: "👒", t: "Layers", c: "var(--n-pink)", back: "<p>Legs run, upper body throws. A mask says which bones belong to whom.</p>" },
        { e: "🔔", t: "Animation events", c: "var(--n-yellow)", back: "<p>“At picture 12 the foot lands”: play the step sound, raise dust, deal damage.</p>" },
        { e: "👣", t: "Root motion", c: "var(--n-purple)", back: "<p>The animation moves the hero, not the code. No sliding feet. But less direct control.</p>" },
        { e: "🧲", t: "Motion matching", c: "var(--n-orange)", back: "<p>Hundreds of captured moves and no state machine: the engine looks for the piece that fits best right now, many times a second.</p>" },
      ])}
    </div>
    <div class="block"><h3 class="block-title">🖌️ The old masters' tricks</h3>
      <p>Disney animators wrote down 12 principles in 1981. Three of them help immediately:</p>
      ${steps([
        ["Anticipation", "Before a jump, crouch. Before a punch, wind up. But for the <b>player's</b> own actions keep it very short, or it feels slow."],
        ["Squash & stretch", "Long while flying, flat when landing. Same volume!"],
        ["Follow-through", "The scarf and the ears arrive a little later than the body."],
      ])}
      <p>For enemies it's the opposite: a <b>long</b> wind-up is fair. It tells the player: “dodge now!”</p>
    </div>
    ${quiz([
      { q: "What is stored in a keyframe animation?", opts: ["A new model for each picture", "Bone angles at a few moments", "A film"], ok: 1, why: "The rest is filled in. Tiny files, smooth at any frame rate." },
      { q: "The frog's feet slide over the ground while walking. Why?", opts: ["Too much soap", "Animation speed and real speed don't match", "Too few bones"], ok: 1, why: "Match the play speed to the walking speed, or use root motion or foot IK ({{ch:ik}})." },
    ])}
    ${recap(["Bones move, skin follows by weights.", "Keyframes + curves = clips. Clips + blending = life.", "State machines and blend trees choose.", "Anticipation, squash, follow-through."])}`,
  });

  GE.add({
    id: "ik", part: "move", level: 3, minutes: 7,
    title: "IK: the hand knows where the cup is", short: "Inverse kinematics",
    tag: "Don't turn shoulder, elbow, wrist. Just say where the hand should be.",
    html: () => `
    <div class="split">
      <div>
        <p>Animation says: “shoulder 30°, elbow 50°” and the hand ends up… somewhere. That's <b>forward</b> kinematics. But when Hopps wants to grab a lantern, the lantern isn't always at the same place.</p>
        <p><b>Inverse kinematics</b> (IK) turns it around: <span class="hl">“The hand must be HERE. Arm, how should you bend?”</span></p>
      </div>
      ${stage("ik", "The grabbing arm", "move the star")}
    </div>
    ${eli5(`<p>Reach for a cup. Did you think “elbow 47 degrees”? No. You thought “cup!” and your arm sorted itself out. Your brain does inverse kinematics the whole day.</p>`, "☕")}
    ${lab("ik", "Tentacle toy", "Drag the star. The arm follows, however many joints it has.")}
    <div class="block"><h3 class="block-title">🧠 How does it work? (FABRIK)</h3>
      ${stepper({ title: "Pull from the front, pull from the back", steps: [
        { note: "<b>Start.</b> An arm of four pieces. Goal: the star." },
        { note: "<b>1 · From the hand backwards.</b> Put the hand on the star. Pull the next joint along until its distance is right. Then the next… like pulling a chain." },
        { note: "<b>2 · Oops:</b> now the shoulder has come off the body." },
        { note: "<b>3 · From the shoulder forwards.</b> Put the shoulder back. Pull the next joint along, up to the hand." },
        { note: "<b>4 · Repeat.</b> After 2 or 3 rounds the hand is on the star <b>and</b> the shoulder is in its place. No angles, no sines. Only pulling!" },
      ] })}
      <p>For arms and legs with exactly two bones there's even a direct formula (the law of cosines from school). That's called <b>two-bone IK</b> and every engine has it.</p>
    </div>
    <div class="block"><h3 class="block-title">🎪 Where it's used</h3>
      ${flips([
        { e: "🦶", t: "Feet on stairs", c: "var(--n-yellow)", back: "<p>Rays look for the ground, the feet go exactly there, the knee bends. No more feet floating in the air.</p>" },
        { e: "👀", t: "Look at it", c: "var(--n-blue)", back: "<p>Head and eyes follow the player. With limits, or it becomes a horror game.</p>" },
        { e: "🕷️", t: "Procedural walking", c: "var(--n-green)", back: "<p>A spider without a single animation: each foot sticks to its place until the body is too far away, then it takes a step.</p>" },
        { e: "🔫", t: "Both hands on the handle", c: "var(--n-pink)", back: "<p>Animation moves the right hand, IK glues on the left.</p>" },
      ], "g4")}
    </div>
    ${quiz([
      { q: "What does IK calculate?", opts: ["Where the hand ends up", "How the joints must bend so the hand reaches its goal", "How strong the arm is"], ok: 1, why: "Goal first, angles after." },
      { q: "The goal is out of reach. What should a good IK do?", opts: ["Crash", "Stretch the arm straight towards it", "Make the arm longer"], ok: 1, why: "And perhaps take a step. (Cartoon heroes may make it longer.)" },
    ])}
    ${recap(["Forward: angles → hand. Inverse: hand → angles.", "FABRIK: pull from the front, pull from the back, repeat.", "Use it as the last layer on top of normal animation."])}`,
  });

  GE.add({
    id: "game-feel", part: "move", level: 1, minutes: 8,
    title: "Game feel: the juice", short: "Game feel & juice",
    tag: "Same rules, same level. One version is dead, the other makes you grin. What's the difference?",
    html: () => `
    <div class="split">
      <div>
        <p>A slime disappears when you jump on it. Fine. Correct. <b>Boring.</b></p>
        <p>Now: the slime squashes flat, time stops for a blink, the picture shakes, purple drops fly, “SPLAT!”, and Hopps bounces higher. <span class="hl">The rule is exactly the same</span>, but now you want to do it again. That's called <b>juice</b>.</p>
      </div>
      ${stage("game-feel", "Dry or juicy?", "press both buttons")}
    </div>
    ${eli5(`<p>A dry biscuit and a fresh strawberry both fill your tummy. But only with one of them does juice run down your chin. <b>Small press, big answer</b>: that's juice.</p>`, "🍓")}
    ${lab("juice", "The juicer", "One boring game. Eight switches. Turn them on one after another!")}
    <div class="block"><h3 class="block-title">🧃 The recipe book</h3>
      ${table(["Ingredient", "How", "Careful"], [
        ["🛑 <b>Hit stop</b>", "freeze everything for 0.05-0.1 s on impact", "too long = feels like lag"],
        ["📳 <b>Screen shake</b>", "wobble the camera, fading quickly", "off switch! Small and short"],
        ["🫠 <b>Squash & stretch</b>", "flat on landing, long in flight", "keep the volume"],
        ["🎆 <b>Particles</b>", "dust, sparks, drops, in the direction of the hit", "don't hide what's important"],
        ["🔊 <b>Sound</b>", "one for each action, slightly different pitch each time", "the cheapest and strongest ingredient"],
        ["⚪ <b>Flash</b>", "paint the enemy white for 2 frames", "no fast flicker: it can trigger seizures"],
        ["👣 <b>Traces</b>", "footprints, broken pieces that stay", "clean up at some point"],
        ["📈 <b>Easing</b>", "nothing starts or stops linearly", "menus: max. 0.2 s"],
      ])}
      ${$js`
        // the "SPLAT" in five lines
        freeze(0.05);                          // hit stop
        shake(4);
        burst(slime.x, slime.y, "#8a3ffc", 18);
        sound("boom");
        frog.vy = -270;                        // and up he goes!
      `}
    </div>
    <div class="block"><h3 class="block-title">⚖️ When is it enough?</h3>
      <p>Juice is <b>feedback</b>, not decoration. Ask: does it tell the player something? “Hit!” “Nearly dead!” “Important!” The bigger the event, the bigger the answer. If <i>everything</i> explodes, nothing is special any more.</p>
    </div>
    ${dodont(["First make the <b>grey box</b> version fun, then add juice", "React within the same frame as the press", "Offer “reduce motion” in the options ({{ch:fair-play}})"], ["Use juice to hide boring rules", "Shake the camera for each coin", "Let long animations block the player"])}
    ${quiz([
      { q: "What is hit stop?", opts: ["A very short freeze when something hits", "A pause menu", "A traffic sign"], ok: 0, why: "A few frames of silence make a blow feel heavy." },
      { q: "Best value for little work?", opts: ["Film-quality hair", "Good sounds", "A second moon"], ok: 1, why: "Switch the sound off in your favourite game, and you'll feel how much is missing." },
    ])}
    ${recap(["Small input, big answer.", "Hit stop, shake, squash, sparks, sound.", "Match the size of the answer to the event.", "Give people an off switch."])}`,
  });
})();
