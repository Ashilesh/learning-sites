/* World 3 · Magic maths — vectors, transforms, rotations, curves, random */
(function () {
  const { stage, eli5, flips, table, quiz, recap, term, flow, sketch, lab, play, deeper, dodont, cells } = GE;

  GE.add({
    id: "vectors", part: "maths", level: 1, minutes: 9,
    title: "Vectors: arrows that run the world", short: "Vectors",
    tag: "One idea, the arrow, answers: where? how fast? which way? how far? can he see me?",
    html: () => `
    <div class="split">
      <div>
        <p>If you learn <b>one</b> piece of maths for games, take this one. A <b>vector</b> is an arrow: “3 steps right, 2 steps up”. Written down it's just a small list of numbers: <code>(3, 2)</code>. In 3D: <code>(3, 2, 5)</code>.</p>
        <p>The same arrow can mean a <b>place</b>, a <b>speed</b>, a <b>push</b> or a <b>direction</b>. <span class="hl">Nearly everything that moves in a game is arrows being added.</span></p>
      </div>
      ${stage("vectors", "Arrow playground", "press a button")}
    </div>
    ${eli5(`<p>A treasure map! “From the old tree, 3 steps east and 2 steps north.” That's a vector. Follow a second one from there and you've <b>added</b> them. And if you want to know how to walk <i>from</i> here <i>to</i> the treasure: <b>there minus here</b>. Remember that one, you'll need it every day.</p>`, "🏴‍☠️")}
    ${lab("vectors", "Drag the arrows", "Pull the tips. Watch length, dot product, and who can see whom.")}
    <div class="block"><h3 class="block-title">🧰 The five tools</h3>
      ${flips([
        { e: "➕", t: "Add", c: "var(--n-yellow)", back: "<p><code>place + speed × dt</code><br>One arrow after the other. Wind + swimming = where you really go.</p>" },
        { e: "➖", t: "Subtract", c: "var(--n-pink)", back: "<p><code>goal − me</code><br>= the arrow from me to the goal. How ghosts find frogs.</p>" },
        { e: "📏", t: "Length", c: "var(--n-blue)", back: "<p>√(x² + y²). Old Pythagoras. How far is the star? How fast am I?</p>" },
        { e: "1️⃣", t: "Normalise", c: "var(--n-green)", back: "<p>Shrink the arrow to length 1. Now it's a pure <b>direction</b>. Multiply by the speed you want.</p>" },
        { e: "👀", t: "Dot product", c: "var(--n-purple)", back: "<p>How much do two arrows agree? 1 = same way, 0 = right angle, −1 = opposite. Field of view, brightness of light, sliding on walls.</p>" },
        { e: "✖️", t: "Cross product", c: "var(--n-orange)", back: "<p>Only in 3D: two arrows in, and out comes one that stands at a <b>right angle</b> to both. “Which way does this triangle face?”</p>" },
      ])}
    </div>
    <div class="block"><h3 class="block-title">🍳 Recipes you'll really use</h3>
      ${$js`
        // 1. chase: the ghost runs to the frog at a steady speed
        const to   = sub(frog.pos, ghost.pos);       // there minus here
        const dir  = normalize(to);                  // only the direction
        ghost.pos  = add(ghost.pos, mul(dir, speed * dt));

        // 2. is the frog near? (no square root needed: compare the squares)
        const near = dot(to, to) < 60 * 60;

        // 3. can the ghost SEE the frog? it looks along "face"
        const sees = dot(face, dir) > 0.7;           // about 45° to each side
      `}
    </div>
    <div class="block"><h3 class="block-title">🏃 The famous diagonal bug</h3>
      ${sketch(700, 220, `
        <path d="M80 180 L80 60" class="ink s-blue" marker-end="url(#arr)"/><path d="M80 180 L200 180" class="ink s-blue" marker-end="url(#arr)"/><path d="M80 180 L196 64" class="ink s-red" marker-end="url(#arrA)"/>
        <text x="50" y="120">1</text><text x="136" y="204">1</text><text x="150" y="104">1.41!</text><text x="140" y="36" text-anchor="middle" class="big">😈 too fast</text>
        <path d="M420 180 A120 120 0 0 1 540 60" class="dash"/><path d="M420 180 L420 64" class="ink s-blue" marker-end="url(#arr)"/><path d="M420 180 L536 180" class="ink s-blue" marker-end="url(#arr)"/><path d="M420 180 L502 98" class="ink s-accent" marker-end="url(#arrA)"/>
        <circle cx="420" cy="180" r="118" class="dash" opacity=".5"/><text x="470" y="112" text-anchor="middle">1</text><text x="500" y="36" text-anchor="middle" class="big">😇 normalised</text>
      `, "Right + up together = 41 % faster. In many old games, running diagonally really was a trick!")}
      <p>Fix: if the arrow is longer than 1, normalise it. Keep shorter ones as they are, so gentle stick movements stay gentle.</p>
    </div>
    ${quiz([
      { q: "The frog is at (2, 3), the star is at (10, 5). Which arrow leads from frog to star?", opts: ["(12, 8)", "(8, 2)", "(−8, −2)"], ok: 1, why: "There minus here: (10 − 2, 5 − 3)." },
      { q: "The dot product of “where the guard looks” and “direction to you” is −0.9. Can you steal the cake?", opts: ["Yes! He looks the other way", "No, he's staring at you"], ok: 0, why: "Negative means opposite directions. You're behind him. 🍰" },
      { q: "Why compare squared distances?", opts: ["Squares are prettier", "It saves the slow square root, and the answer is the same"], ok: 1, why: "If a² < b² then a < b (for lengths). A classic little optimisation." },
    ])}
    ${recap(["A vector is an arrow: place, speed, push or direction.", "From A to B = <b>B − A</b>.", "Normalise for a direction, then multiply by speed.", "Dot product = “how much do they agree?”"])}`,
  });

  GE.add({
    id: "transforms", part: "maths", level: 2, minutes: 9,
    title: "Move, turn, stretch: transforms", short: "Transforms",
    tag: "Every object carries three answers: where am I, which way do I look, and how big am I?",
    html: () => `
    <div class="split">
      <div>
        <p>Every thing in every engine has a <b>transform</b>: <b>position</b>, <b>rotation</b> and <b>scale</b>. Three little boxes in every inspector.</p>
        <p>The clever bit: the numbers are <span class="hl">relative to the parent</span>. The moon doesn't say “I'm at 4,000,017”. It says “I'm 3 steps away from Earth”. If Earth moves, the moon comes along, for free.</p>
      </div>
      ${stage("transforms", "Sun, earth, moon", "switch parts on")}
    </div>
    ${eli5(`<p>You're sitting on a train, in seat 12. For your friends on the train you're always “in seat 12”. For the cow outside you're racing past. Both are true! <b>Local</b> = seen from the train. <b>World</b> = seen from the cow.</p>`, "🐄")}
    ${lab("transforms", "Order matters!", "Turn, then walk. Or walk, then turn? Not the same at all.")}
    <div class="block"><h3 class="block-title">🧮 The matrix: one box for everything</h3>
      <p>Move, turn and stretch fit into <b>one</b> little table of 4 × 4 numbers: a <b>matrix</b>. You don't have to calculate it yourself, ever. But it helps to know what it's good for:</p>
      ${flow([{ e: "📐", t: "Model point", s: "“tip of the frog's nose”", c: "var(--n-green)" }, { e: "🌍", t: "World", s: "× model matrix", c: "var(--n-yellow)" }, { e: "🎥", t: "Camera", s: "× view matrix", c: "var(--n-blue)" }, { e: "🖥️", t: "Screen", s: "× projection matrix", c: "var(--n-purple)" }], "The journey of every single point. Multiply the matrices once, then apply the result to a million points ({{ch:pipeline}}).")}
      ${cells([
        { label: "", cells: [{ v: "R S", c: "var(--n-pink)", s: "turn & size" }, { v: "R S", c: "var(--n-pink)" }, { v: "R S", c: "var(--n-pink)" }, { v: "x", c: "var(--n-yellow)", s: "place" }] },
        { label: "", cells: [{ v: "R S", c: "var(--n-pink)" }, { v: "R S", c: "var(--n-pink)" }, { v: "R S", c: "var(--n-pink)" }, { v: "y", c: "var(--n-yellow)" }] },
        { label: "", cells: [{ v: "R S", c: "var(--n-pink)" }, { v: "R S", c: "var(--n-pink)" }, { v: "R S", c: "var(--n-pink)" }, { v: "z", c: "var(--n-yellow)" }] },
        { label: "", cells: [{ v: "0" }, { v: "0" }, { v: "0" }, { v: "1" }] },
      ], "A 4×4 matrix. Pink: rotation and scale. Yellow: position. The last row makes it all work out.")}
      <div class="formula">world(moon) = world(sun) × local(earth) × local(moon)</div>
    </div>
    <div class="block"><h3 class="block-title">🧭 Which way is up?</h3>
      <p>Sadly, nobody agreed. When you move a model from one program to another and it lies on its face, this is why:</p>
      ${table(["Program", "Up is", "Forward is", "1 unit is"], [
        ["Unity", "Y", "+Z", "1 metre"],
        ["Godot, three.js, OpenGL style", "Y", "−Z", "1 metre"],
        ["Unreal", "Z", "+X", "1 centimetre!"],
        ["Blender", "Z", "−Y", "1 metre"],
        ["2D screens", "y goes <b>down</b>", "–", "1 pixel"],
      ])}
    </div>
    ${dodont(["Model everything in real sizes (a door is 2 metres)", "Use empty parents as <b>pivots</b>: a door turns around its hinge, not its middle", "Cache world positions if you need them often"], ["Scale parents unevenly (2, 1, 1) and then turn the children: they get <b>squashed and skewed</b>", "Change physics objects by setting their position. Push them, or use the physics functions", "Mix local and world numbers"])}
    ${quiz([
      { q: "The frog holds a lantern as a child at local position (1, 0). The frog walks to (50, 20). What's the lantern's <b>local</b> position now?", opts: ["(51, 20)", "(1, 0)", "(50, 20)"], ok: 1, why: "Seen from the frog nothing changed. Its <b>world</b> position is (51, 20)." },
      { q: "“Move 5, then turn 90°” and “turn 90°, then move 5”…", opts: ["are the same", "end in different places"], ok: 1, why: "Try it with your own feet. Matrix multiplication cares about order, too." },
    ])}
    ${recap(["Transform = position + rotation + scale, relative to the parent.", "Local: from the train. World: from the cow.", "A matrix packs all three, and chains of parents are just multiplied.", "Order matters. So do units and axes."])}`,
  });

  GE.add({
    id: "rotations", part: "maths", level: 3, minutes: 8,
    title: "Turning in 3D (and why it's weird)", short: "Rotations",
    tag: "Three angles seem enough, until two of them become the same one. Meet gimbal lock, and the quaternion that saves us.",
    html: () => `
    <div class="split">
      <div>
        <p>In 2D turning is easy: one number, the angle. In 3D you have three: <b>pitch</b> (nod “yes”), <b>yaw</b> (shake “no”), <b>roll</b> (“maybe”, head to the shoulder). Together: <b>Euler angles</b>.</p>
        <p>People love them, because “90 degrees to the left” is easy to say. Computers have trouble with them. Nod all the way up, 90°, and suddenly <span class="hl">yaw and roll do the same thing</span>. One direction is simply gone. That's <b>gimbal lock</b>.</p>
      </div>
      ${stage("rotations", "The three rings", "lock them!")}
    </div>
    ${eli5(`<p>Look straight up at the ceiling. Now turn on your heels. And now tilt your head “sideways”. For your eyes, both look the same: the ceiling spins. You've just lost one way of turning! Apollo 11's navigation had the same problem, and the astronauts had to avoid certain positions.</p>`, "🧑‍🚀")}
    <div class="block"><h3 class="block-title">🪄 Quaternions: four numbers, no trouble</h3>
      <p>Instead of three turns one after another, a <b>quaternion</b> stores just <b>one</b> turn: “around <i>this</i> skewer, by <i>this</i> much”. Every possible 3D rotation can be described like that. Four numbers: <code>x, y, z, w</code>.</p>
      ${sketch(700, 230, `
        <ellipse cx="180" cy="130" rx="62" ry="52" class="ink f-green rough"/><circle cx="160" cy="92" r="12" class="ink f-card"/><circle cx="198" cy="92" r="12" class="ink f-card"/><circle cx="160" cy="92" r="4"/><circle cx="198" cy="92" r="4"/>
        <path d="M90 214 L270 40" class="ink s-accent" marker-end="url(#arrA)"/><text x="286" y="46">the skewer (axis)</text><path d="M236 46 A34 34 0 0 1 266 94" class="ink" marker-end="url(#arr)"/><text x="280" y="102">…and the angle</text>
        <rect x="430" y="70" width="240" height="96" rx="10" class="ink f-yellow"/><text x="550" y="104" text-anchor="middle" class="on-n">quaternion =</text><text x="550" y="140" text-anchor="middle" class="on-n">(x, y, z, w)</text><text x="550" y="196" text-anchor="middle" class="small">“skewer + how far” in disguise</text>
      `, "A frog on a skewer. (Don't worry, it's a drawing.)")}
      ${table(["", "📐 Euler angles", "🪄 Quaternion"], [
        ["Can I read it?", { c: "yes", t: "yes: 0, 90, 0" }, { c: "no", t: "no: 0, 0.707, 0, 0.707" }],
        ["Gimbal lock", { c: "no", t: "yes" }, { c: "yes", t: "never" }],
        ["Smooth turn from A to B", { c: "no", t: "wobbly detours" }, { c: "yes", t: "shortest way (<b>slerp</b>)" }],
        ["Chain many turns", { c: "mid", t: "messy" }, { c: "yes", t: "multiply" }],
        ["Where you meet it", "inspector, your own ideas", "inside every engine"],
      ])}
      <p><b>The golden rule:</b> show Euler angles to people, calculate with quaternions, and never change x, y, z, w by hand.</p>
      ${$cs`
        // Unity: look at the star, smoothly
        Quaternion goal = Quaternion.LookRotation(star.position - transform.position);
        transform.rotation = Quaternion.Slerp(transform.rotation, goal, 1 - Mathf.Exp(-8 * Time.deltaTime));
      `}
    </div>
    ${quiz([
      { q: "What is gimbal lock?", opts: ["A door that won't open", "Two of the three turning axes line up, and you lose a direction", "A game that hangs"], ok: 1, why: "It happens with Euler angles when the middle axis is at ±90°." },
      { q: "You want to turn smoothly from one direction to another. Best tool?", opts: ["Slerp between two quaternions", "Change x, y and z angles separately", "Close your eyes"], ok: 0, why: "Slerp takes the shortest way at a steady speed." },
    ])}
    ${recap(["Pitch, yaw, roll: easy for humans, with a trap at 90°.", "Quaternion = one skewer, one angle.", "Use the engine's helpers: look at, slerp, axis-angle."])}`,
  });

  GE.add({
    id: "curves", part: "maths", level: 1, minutes: 8,
    title: "Curves: how to move nicely", short: "Lerp & easing",
    tag: "The distance between “a robot moved it” and “it feels alive” is one little curve.",
    html: () => `
    <div class="split">
      <div>
        <p>A menu slides in. A door opens. A coin flies to your purse. If they start suddenly, move steadily and stop dead, it looks like a <b>printer</b>. Real things speed up and slow down.</p>
        <p>The basic tool is called <b>lerp</b>: “give me the point <i>k</i> of the way from A to B”. 0 is A, 1 is B, 0.5 the middle. And then comes the magic: <span class="hl">bend the k</span>.</p>
      </div>
      ${stage("curves", "The easing race", "ready, steady…")}
    </div>
    <div class="formula">lerp(a, b, k) = a + (b − a) × k</div>
    ${eli5(`<p>Push a toy car: it starts fast and rolls out slowly. A train: starts slowly, then fast. A rubber ball: goes too far and comes back. Those are three <b>curves</b>. Same way, same time, three completely different characters!</p>`, "🚂")}
    ${lab("easing", "The curve kitchen", "Pick a curve and watch what it does to the frog.")}
    <div class="block"><h3 class="block-title">🎯 Which curve when?</h3>
      ${table(["Curve", "Feels like", "Good for"], [
        ["linear", "a conveyor belt", "steady things: clouds, progress bars"],
        ["ease out", "thrown, rolling out", "<b>menus and pop-ups</b>: reacts at once, lands softly"],
        ["ease in", "a heavy lorry starting", "things that leave the screen"],
        ["ease in-out", "a lift", "camera moves, platforms that go back and forth"],
        ["back", "goes a bit too far", "buttons, rewards, funny things"],
        ["elastic / bounce", "jelly / rubber ball", "once per screen, please, or your players get seasick"],
      ])}
    </div>
    <div class="block"><h3 class="block-title">🌊 Follow something that moves</h3>
      <p>With a camera there is no fixed end: the frog keeps running. So each frame you go <b>a part of the remaining way</b>. But “10 % per frame” is faster at 240 fps! This version is right everywhere:</p>
      ${$js`
        // frame-rate independent: "k" = how eager (try 5 to 15)
        camera.x = lerp(camera.x, frog.x, 1 - Math.exp(-k * dt));
      `}
      ${term([
        ["🌀 Spring", "Follows with swing: overshoots a little, comes back. Two knobs: stiffness and damping. Great for scarves, cameras, weapons.", "var(--n-green)"],
        ["🪱 Bézier curve", "Handles pull on a line like magnets. Fonts, paths, animation curves.", "var(--n-pink)"],
        ["🎢 Spline", "Many pieces joined smoothly: roller coasters, roads, camera flights, patrol routes.", "var(--n-blue)"],
      ])}
    </div>
    ${quiz([
      { q: "What is <code>lerp(10, 20, 0.5)</code>?", opts: ["10.5", "15", "30"], ok: 1, why: "Half of the way from 10 to 20." },
      { q: "A menu should feel quick but land softly. Which curve?", opts: ["ease in", "ease out", "linear"], ok: 1, why: "It starts at full speed (so it feels quick) and brakes at the end." },
    ])}
    ${recap(["lerp = “k of the way from A to B”.", "Easing = bending k. Ease out is your best friend.", "To follow: <code>1 − exp(−k·dt)</code>, not “10 % per frame”.", "Splines for paths, springs for wobble."])}`,
  });

  GE.add({
    id: "random", part: "maths", level: 2, minutes: 8,
    title: "Luck, noise & worlds from a number", short: "Random & noise",
    tag: "Computers can't roll dice. They pretend so well that Minecraft builds a whole planet from one number.",
    html: () => `
    <div class="split">
      <div>
        <p>A computer does exactly what it's told, so how can it be random? It uses a <b>recipe that scrambles numbers</b>. You put in a starting number, the <b>seed</b>, and out comes an endless row that <i>looks</i> like dice.</p>
        <p>Same seed → <b>same row</b>. Always. That sounds like a flaw, but it's a superpower: <span class="hl">a whole world fits into one number</span>. Send a friend your seed, and they walk over the same hills.</p>
      </div>
      ${stage("random", "Grow a world", "new seed")}
    </div>
    ${eli5(`<p>A <b>very long book</b> full of dice throws. The seed is the page where you start reading. If we both open page 42, we both “roll” 3, 6, 1, 1, 5… It looks like luck, but the book never changes.</p>`, "📖")}
    ${lab("noise", "The landscape machine", "Turn the knobs: mountains, islands, caves.")}
    <div class="block"><h3 class="block-title">🌫️ Dice versus noise</h3>
      <p>Pure dice give you TV snow: every point jumps wildly. Nature isn't like that. Next to a hill you find more hill. <b>Noise</b> (Perlin, Simplex) is <b>smooth randomness</b>: neighbours are similar.</p>
      ${sketch(700, 200, `
        <text x="170" y="26" text-anchor="middle" class="big">🎲 dice</text><path d="M20 120 ${Array.from({ length: 30 }, (_, i) => `L${20 + i * 10} ${60 + ((i * 7919 + 31) % 113)}`).join(" ")}" class="ink s-red"/>
        <text x="530" y="26" text-anchor="middle" class="big">🌫️ noise</text><path d="M380 130 C410 70 440 60 470 100 S520 170 560 120 S620 50 680 110" class="ink s-green"/>
      `, "Left: a seismograph during a party. Right: hills.")}
      <p>Then add several layers: big slow waves for mountains, small fast ones for bumps. Each layer (an <b>octave</b>) is twice as fine and half as strong. That's how clouds, marble, fire, terrain and wobbling cameras are made.</p>
    </div>
    <div class="block"><h3 class="block-title">🏗️ Procedural generation: the computer as level designer</h3>
      ${flips([
        { e: "⛰️", t: "Terrain", c: "var(--n-green)", back: "<p>Noise = height. Below 0.3 water, above 0.8 snow. A second noise for rain, and you know where the jungle goes.</p>" },
        { e: "🏰", t: "Dungeons", c: "var(--n-purple)", back: "<p>Cut a rectangle again and again (<b>BSP</b>), put a room in each piece, connect them with corridors.</p>" },
        { e: "🧩", t: "Wave function collapse", c: "var(--n-blue)", back: "<p>Like Sudoku with tiles: each tile says who may be its neighbour. The computer solves the puzzle.</p>" },
        { e: "⚔️", t: "Loot", c: "var(--n-yellow)", back: "<p>“Flaming”, “Sword”, “of the Goose”. Three lists with 100 entries: a million items.</p>" },
      ], "g4")}
    </div>
    <div class="block"><h3 class="block-title">🎲 Real luck feels unfair</h3>
      <p>“75 % chance to hit!” You miss three times in a row. It happens in 1 of 64 tries, but players are sure: <b>the game cheats</b>. So good games cheat <i>for</i> you:</p>
      ${term([
        ["🎒 Shuffle bag", "Put 7 blocks in a bag, draw until it's empty, refill. Modern Tetris does this: never wait forever for the long one.", "var(--n-orange)"],
        ["📈 Pity counter", "Each miss raises the chance a little. After 10 misses it's certain.", "var(--n-pink)"],
        ["🧂 Separate dice", "One random generator for the world, another for effects. Otherwise one extra spark changes the whole dungeon.", "var(--n-teal)"],
      ])}
    </div>
    ${quiz([
      { q: "You and a friend enter the same seed in the same version of a game. What do you get?", opts: ["Two different worlds", "The same world"], ok: 1, why: "Same recipe, same start, same result. (A new game version may have a new recipe!)" },
      { q: "Why does terrain use noise instead of plain random numbers?", opts: ["Neighbours should be similar, like in nature", "Noise is louder", "It has more colours"], ok: 0, why: "Pure random would give you a bed of needles." },
    ])}
    ${recap(["Random numbers are a recipe + a seed.", "Noise is smooth randomness. Layers make it look natural.", "Procedural worlds: small rules, endless places. But a boring rule makes endless boredom.", "Make luck <b>feel</b> fair."])}`,
  });
})();
