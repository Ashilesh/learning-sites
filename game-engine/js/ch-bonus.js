/* Bonus level — cheatsheet, engine-zoo, glossary, big-quiz */
(function () {
  const { table, quiz, tabs, stage, flips } = GE;

  GE.add({
    id: "cheatsheet", part: "bonus", num: null, level: 1, minutes: 6,
    title: "Cheat sheet", short: "Cheat sheet",
    tag: "The one page next to your keyboard.",
    html: () => `
    <div class="grid g2">
      <div class="note yellow"><h4>⏱️ How much time per picture?</h4>${table(["fps", "ms", "for"], [["30", "33.3", "calm, phone"], ["60", "16.7", "standard"], ["90", "11.1", "VR"], ["120", "8.3", "fast, VR"], ["144", "6.9", "gaming monitor"], ["240", "4.2", "e-sports"]])}</div>
      <div class="note pink"><h4>💓 The loop</h4>${$js`
        saved += min(now - last, 0.1);
        last = now;
        while (saved >= STEP) {
          update(STEP);
          saved -= STEP;
        }
        draw(saved / STEP);   // in between: smooth
      `}</div>
      <div class="note blue"><h4>📐 Maths to copy</h4>${$js`
        lerp    = (a, b, t) => a + (b - a) * t;
        smooth  = (a, b, k, dt) => lerp(a, b, 1 - Math.exp(-k * dt));
        clamp   = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
        length  = (v) => Math.hypot(v.x, v.y);
        dir     = (v) => { const l = length(v) || 1; return { x: v.x / l, y: v.y / l }; };
        dot     = (a, b) => a.x * b.x + a.y * b.y;   // > 0: in front of me
        angle   = (v) => Math.atan2(v.y, v.x);
        easeOut = (t) => 1 - (1 - t) ** 3;
      `}</div>
      <div class="note green"><h4>🦘 The perfect jump</h4>${$js`
        // you want: height h, time up t
        gravity = 2 * h / (t * t);
        jump    = 2 * h / t;

        // feel
        if (falling)             gravity *= 1.8;
        if (!jumpHeld && rising) gravity *= 2.5;
        coyoteTime = 0.1;   // s after the edge
        jumpBuffer = 0.1;   // s before landing
      `}</div>
    </div>
    <div class="block"><h3 class="block-title">💥 Collisions in one line each</h3>
      ${$js`
        boxBox       = (a, b) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
        circleCircle = (a, b) => (a.x - b.x) ** 2 + (a.y - b.y) ** 2 < (a.r + b.r) ** 2;      // no square root!
        pointBox     = (p, b) => p.x > b.x && p.x < b.x + b.w && p.y > b.y && p.y < b.y + b.h;
        circleBox    = (c, b) => circleCircle(c, { x: clamp(c.x, b.x, b.x + b.w), y: clamp(c.y, b.y, b.y + b.h), r: 0 });
        bounce       = (v, n) => { const d = 2 * dot(v, n); return { x: v.x - n.x * d, y: v.y - n.y * d }; };
      `}
    </div>
    <div class="block"><h3 class="block-title">🧮 A budget for 60 fps</h3>
      ${table(["Part", "PC / console", "Phone"], [
        ["Scripts + AI", "3 ms", "3 ms"], ["Physics", "2 ms", "2 ms"], ["Animation", "1.5 ms", "1.5 ms"], ["Prepare drawing", "3 ms", "3 ms"],
        ["GPU (runs in parallel)", "≤ 14 ms", "≤ 12 ms"], ["Draw calls", "a few thousand", "a few hundred"], ["Triangles in view", "millions", "a few 100,000"], ["Shadow lamps", "2-4", "1"],
      ])}
      <p class="muted">Rough starting values, to be corrected by your profiler.</p>
    </div>
    <div class="block"><h3 class="block-title">📖 Dictionary</h3>
      ${table(["Idea", "Godot", "Unity", "Unreal"], [
        ["Thing", "Node", "GameObject", "Actor"], ["Template", "PackedScene", "Prefab", "Blueprint class"], ["Every picture", "<code>_process</code>", "<code>Update</code>", "<code>Tick</code>"], ["Fixed step", "<code>_physics_process</code>", "<code>FixedUpdate</code>", "sub-steps"],
        ["Event", "signal", "event", "delegate"], ["Hero controller", "CharacterBody2D/3D", "CharacterController", "ACharacter"], ["Invisible trigger", "Area2D/3D", "Collider “Is Trigger”", "Overlap volume"], ["Particles", "GPUParticles", "VFX Graph, Particle System", "Niagara"],
        ["Animation graph", "AnimationTree", "Animator", "Anim Blueprint"], ["Navmesh", "NavigationRegion", "NavMesh", "Recast NavMesh"], ["UI", "Control", "UI Toolkit, uGUI", "UMG"], ["Profiler", "Debugger → Profiler", "Profiler", "Unreal Insights"],
      ])}
    </div>
    <div class="block"><h3 class="block-title">🚨 First aid</h3>
      ${table(["Symptom", "Look here"], [
        ["Faster computer = faster frog", "<code>dt</code> forgotten ({{ch:delta-time}})"],
        ["Bullet flies through the wall", "tunnelling: ray or continuous collision ({{ch:collision}})"],
        ["Diagonal is faster", "normalise the vector ({{ch:vectors}})"],
        ["Jump sometimes doesn't react", "read input in the fixed step, or no buffer ({{ch:character}})"],
        ["Hero gets stuck on tile edges", "round collider or merged tiles ({{ch:character}})"],
        ["Everything is black", "no light? normals inside out? camera inside an object?"],
        ["Two surfaces flicker", "z-fighting: move apart, near plane further away ({{ch:camera}})"],
        ["Everything is pink", "shader or material missing"],
        ["Pixel art is blurred", "filter = nearest, whole zoom steps ({{ch:sprites}})"],
        ["Jerk every few seconds", "garbage collector ({{ch:memory}})"],
        ["Crate tower dances", "too few solver iterations, strange scale ({{ch:joints}})"],
        ["Model flips at 90°", "gimbal lock ({{ch:rotations}})"],
        ["Works in the editor only", "file missing in the build, or upper/lower case in the name"],
      ])}
    </div>
    <div class="block"><h3 class="block-title">🐣 Tadpole, all commands</h3>
      ${$js`
        // things: frog star slime ghost spike heart ship alien rock bird apple flag crate key gem cloud panda shot box ball text
        const f = add("frog", 20, 40, { body: true, gravity: 1 });  // body = stops at walls
        f.vx; f.vy; f.ground; f.wall; f.flip; f.scale; f.angle; f.spin; f.bounce; f.color; f.age;
        f.update = (dt) => {};    f.die();    f.say("Ribbit!");
        all("star");   dist(a, b);   angleTo(a, b);   overlap(a, b);
        hit(f, "star", (frog, star) => star.die());                 // called once per touch
        // input: "left" "right" "up" "down" "jump" "fire"
        key("left");   pressed("jump");   released("jump");   mouse.x;   mouse.y;   mouse.down;   mouse.pressed;
        // world: # ground, B bricks, = thin platform, * star, ^ spikes
        map(["..*..", "#####"]);   world.gravity = 600;   camera.follow(f);   camera.zoom = 1.5;   sky("#6fb4ff", "#d6f1ff");
        scene("play", () => {});   go("play");   restart();
        // time and luck
        update((dt) => {});   every(1.5, () => {});   after(2, () => {});   rand(0, 320);   pick([1, 2, 3]);
        // juice
        sound("jump");   shake(4);   freeze(0.05);   flash("white");   burst(x, y, "#ffd21f");
        hud("Stars 3");   label("Hello", 160, 40);   win();   lose();   save("best", 12);   load("best", 0);   log(f.x);
      `}
    </div>`,
  });

  const ZOO = [
    ["🎲", "Unity", "all-rounder", "C#", "2005", "Hollow Knight, Genshin Impact, Among Us, Pokémon GO", "free below a limit", "var(--n-blue)"],
    ["🏔️", "Unreal Engine", "all-rounder", "C++, Blueprints", "1998", "Fortnite, Hellblade II, Black Myth: Wukong", "free below a limit", "var(--n-purple)"],
    ["🤖", "Godot", "all-rounder", "GDScript, C#", "2014 (open source)", "Brotato, Dome Keeper, Cassette Beasts, Buckshot Roulette", "open source", "var(--n-blue)"],
    ["🦀", "Bevy", "all-rounder", "Rust", "2020", "Tiny Glade (parts of it)", "open source", "var(--n-orange)"],
    ["👾", "GameMaker", "2D", "GML", "1999", "Undertale, Hotline Miami, Katana ZERO", "free for hobby", "var(--n-green)"],
    ["🧩", "Construct", "2D · without code", "event sheets, JS", "2007", "school projects, small web games", "subscription", "var(--n-yellow)"],
    ["🧩", "GDevelop", "2D · without code", "events", "2008", "small web and phone games", "open source", "var(--n-yellow)"],
    ["🪶", "Defold", "2D", "Lua", "2016", "small, quick phone and web games", "free, source available", "var(--n-teal)"],
    ["🐱", "Scratch", "for children", "blocks", "2007", "millions of projects by kids", "open source", "var(--n-orange)"],
    ["🧱", "Roblox Studio", "platform", "Luau", "2006", "Adopt Me!, Grow a Garden", "free, shares the income", "var(--n-red)"],
    ["🏝️", "UEFN (Fortnite)", "platform", "Verse", "2023", "Fortnite islands", "free, shares the income", "var(--n-purple)"],
    ["🗡️", "RPG Maker", "specialist", "events, JS", "1992", "To the Moon, OMORI", "buy once", "var(--n-green)"],
    ["💬", "Ren'Py", "specialist", "Python", "2004", "Doki Doki Literature Club", "open source", "var(--n-pink)"],
    ["📜", "Twine", "specialist", "text", "2009", "interactive stories", "open source", "var(--n-yellow)"],
    ["🕹️", "PICO-8", "fantasy console", "Lua", "2015", "the first Celeste", "buy once", "var(--n-pink)"],
    ["🌐", "Phaser", "web", "JavaScript", "2013", "thousands of browser games", "open source", "var(--n-blue)"],
    ["🧊", "three.js", "web · library", "JavaScript", "2010", "the 3D models on this page!", "open source", "var(--n-teal)"],
    ["🏛️", "Babylon.js", "web", "JavaScript", "2013", "3D in the browser", "open source", "var(--n-orange)"],
    ["🎪", "PlayCanvas", "web", "JavaScript", "2011", "3D web games, with an online editor", "engine open source", "var(--n-orange)"],
    ["💖", "LÖVE", "framework", "Lua", "2008", "Balatro", "open source", "var(--n-pink)"],
    ["🏰", "MonoGame", "framework", "C#", "2009", "Celeste, Streets of Rage 4 (as successors of XNA: MonoGame, FNA)", "open source", "var(--n-red)"],
    ["🧪", "raylib", "framework", "C (and 60 others)", "2013", "for learning and jams", "open source", "var(--n-yellow)"],
    ["🐍", "pygame", "framework", "Python", "2000", "first steps at school", "open source", "var(--n-green)"],
    ["🧰", "SDL", "library", "C", "1998", "window + input + sound under countless games", "open source", "var(--n-blue)"],
    ["🥥", "Cocos Creator", "all-rounder", "TypeScript", "2010", "phone and mini games, popular in China", "open source", "var(--n-teal)"],
    ["🧡", "O3DE", "all-rounder", "C++, Lua", "2021", "successor of Amazon Lumberyard", "open source", "var(--n-orange)"],
    ["🏂", "Stride", "all-rounder", "C#", "2018", "open C# engine", "open source", "var(--n-purple)"],
    ["🌴", "CryEngine", "all-rounder", "C++", "2002", "Far Cry, Crysis, Hunt: Showdown", "5 % above a limit", "var(--n-green)"],
    ["🔧", "Source 2", "in-house", "C++", "2015", "Half-Life: Alyx, Counter-Strike 2, Dota 2", "Valve", "var(--n-orange)"],
    ["🔥", "id Tech", "in-house", "C++", "1993", "DOOM, Quake", "id Software", "var(--n-red)"],
    ["❄️", "Frostbite", "in-house", "C++", "2008", "Battlefield, EA Sports FC", "EA", "var(--n-blue)"],
    ["🧟", "RE Engine", "in-house", "C++, C#", "2017", "Resident Evil, Monster Hunter Wilds", "Capcom", "var(--n-purple)"],
    ["🦖", "Decima", "in-house", "C++", "2013", "Horizon, Death Stranding", "Guerrilla", "var(--n-teal)"],
    ["🚗", "RAGE", "in-house", "C++", "2006", "Grand Theft Auto, Red Dead Redemption 2", "Rockstar", "var(--n-yellow)"],
    ["🗡️", "Anvil", "in-house", "C++", "2007", "Assassin's Creed", "Ubisoft", "var(--n-green)"],
    ["🌆", "REDengine", "in-house", "C++", "2011", "The Witcher 3, Cyberpunk 2077 (the next Witcher uses Unreal)", "CD Projekt", "var(--n-red)"],
  ];

  GE.add({
    id: "engine-zoo", part: "bonus", num: null, level: 1, minutes: 8,
    title: "The engine zoo", short: "Engine zoo",
    tag: `${ZOO.length} engines and their relatives. Please don't feed them.`,
    html: () => `
    <p class="big">Type a language, a game or a word such as <b>web</b>, <b>2D</b>, <b>open source</b>, <b>in-house</b>.</p>
    <input class="search" type="search" placeholder="🔎 Lua, web, Celeste, open source…" data-search="#zoo" aria-label="Search engines">
    <div class="gloss wide" id="zoo">${ZOO.map(([e, n, k, l, y, g, p, c]) => `<div style="--c:${c}"><b>${e} ${n}</b><span><i>${k}</i> · ${l} · since ${y}<br>🎮 ${g}<br>💰 ${p}</span></div>`).join("")}</div>
    <div class="block"><h3 class="block-title">🔒 Why do studios still build in-house engines?</h3>
      ${flips([
        { e: "🎯", t: "Made to measure", c: "var(--n-yellow)", back: "<p>RE Engine does exactly what Capcom's games need. No ballast.</p>" },
        { e: "💸", t: "No share", c: "var(--n-green)", back: "<p>5 % of 500 million is a lot of engineers.</p>" },
        { e: "🏋️", t: "But expensive", c: "var(--n-pink)", back: "<p>Dozens to hundreds of people, always. And new colleagues first have to learn it. That's why some switch: CD Projekt and Halo's studio moved to Unreal.</p>" },
      ])}
    </div>`,
  });

  const G = [
    ["A*", "Way-finding that tries the most promising squares first.", "pathfinding"], ["AABB", "Axis-aligned bounding box: a box that's never turned. Very quick to check.", "collision"], ["Actor", "Unreal's word for a thing in the world.", "four-engines"],
    ["Albedo / base colour", "The pure colour of a surface, without light.", "materials"], ["Ambient occlusion (AO)", "Corners and cracks get a bit darker.", "ray-tracing"], ["Animation blending", "Mixing two movements, e.g. walking and running.", "animation"], ["Anti-aliasing", "Smooths the little stairs on edges.", "post"],
    ["API", "The list of commands with which you talk to a program or a chip.", "gpu"], ["Arena allocator", "Memory like a paper roll: write on, and tear everything off at once.", "memory"], ["Asset", "Anything that isn't code: picture, sound, model.", "assets"], ["Atlas", "Many small pictures on one big one.", "sprites"],
    ["Baking", "Calculating something expensive beforehand and saving it.", "lighting"], ["Batching", "Drawing many things with one order.", "gpu"], ["Behaviour tree", "A tree of “try this, otherwise that” for enemies.", "ai"], ["Bloom", "Bright spots glow over their edges.", "post"], ["Blueprint", "Unreal's visual programming.", "scripting"], ["Broad phase", "First rough question: who could touch whom at all?", "space"], ["BVH", "Boxes in boxes in boxes: finds things quickly.", "space"],
    ["Coyote time", "You may still jump for a moment after the edge.", "character"], ["Component", "An ability that you stick onto a thing.", "objects"], ["Compute shader", "A program for the GPU that calculates anything, not just pixels.", "gpu"], ["Cooking", "Turning source files into quick files for a device.", "assets"], ["Culling", "Not drawing what nobody sees.", "big-worlds"],
    ["Deferred rendering", "First collect all surfaces, then light them.", "lighting"], ["Delta time (dt)", "Time since the last step.", "delta-time"], ["Deterministic", "Same input, same result, always.", "debugging"], ["Draw call", "One order to the GPU: “paint this!”", "gpu"],
    ["Easing", "Moving off gently and braking gently.", "curves"], ["ECS", "Entity, component, system: data in neat rows, rules separately.", "ecs"], ["Entity", "A thing in the world, in an ECS just a number.", "ecs"],
    ["Fixed timestep", "The world always advances in equal steps.", "delta-time"], ["Flow field", "Every square knows the direction to the goal.", "pathfinding"], ["FPS", "Pictures per second.", "one-frame"], ["Fragment shader", "Little program that decides the colour of a pixel.", "shaders"], ["Frame", "One picture, and everything that happens for it.", "one-frame"], ["Frustum", "The cut-off pyramid that the camera sees.", "camera"],
    ["Garbage collector", "Tidies up memory automatically, unfortunately whenever it likes.", "memory"], ["G-buffer", "Pictures with depth, colour and direction for deferred rendering.", "lighting"], ["Gimbal lock", "Two turning axes lie on top of each other, one direction is gone.", "rotations"], ["Global illumination (GI)", "Light that bounces from wall to wall.", "ray-tracing"], ["Gizmo", "Coloured arrows for moving things in the editor.", "editor"], ["glTF", "“The JPEG of 3D”: an open file format for models.", "assets"], ["GOAP", "Enemies that make a plan for a goal.", "ai"], ["GPU", "Graphics chip: thousands of simple workers.", "gpu"],
    ["Hitbox", "Invisible shape that decides about hits.", "collision"], ["Hit-stop", "A tiny pause at impact: feels heavy.", "game-feel"], ["Hot reload", "Changing things while the game is running.", "scripting"], ["HUD", "Hearts, map and score on the screen.", "ui"],
    ["Impulse", "A sudden push.", "physics"], ["Instancing", "One model, a thousand times, one order.", "gpu"], ["Interpolation", "A value between two others.", "curves"], ["Inverse kinematics (IK)", "The hand goes to the goal, the elbow calculates itself.", "ik"],
    ["Job system", "Small tasks for all cores.", "threads"], ["Juice", "Wobble, sparks, sound: everything that makes it feel good.", "game-feel"],
    ["Keyframe", "An important pose; the engine calculates those in between.", "animation"],
    ["Lag compensation", "The server looks back in time when you shoot.", "networking"], ["Lerp", "Linear interpolation: “30 % of the way from A to B”.", "curves"], ["Lightmap", "Light baked into a picture.", "lighting"], ["LOD", "Level of detail: far away = fewer triangles.", "big-worlds"],
    ["Material", "What a surface is made of: colour, roughness, metal.", "materials"], ["Matrix", "Table of numbers that moves, turns and scales.", "transforms"], ["Mesh", "A net of triangles.", "meshes"], ["Mipmaps", "Smaller copies of a texture for far away.", "materials"], ["Modding", "Players change the game.", "scripting"],
    ["Nanite", "Unreal's system that automatically picks tiny triangle groups.", "meshes"], ["Navmesh", "A net over all places where one can walk.", "pathfinding"], ["Normal", "Arrow that sticks straight out of a surface.", "meshes"], ["Normal map", "Picture that pretends dents and scratches.", "materials"],
    ["Object pool", "A box of reusable things.", "memory"], ["Occlusion culling", "Not drawing what's hidden behind something.", "big-worlds"], ["Overdraw", "Painting the same pixel many times.", "particles"],
    ["Parallax", "Far things move more slowly than near ones.", "sprites"], ["Particle", "One spark of a thousand.", "particles"], ["Path tracing", "Following light through many bounces.", "ray-tracing"], ["PBR", "Physically based rendering: materials that look right in any light.", "materials"], ["Perlin noise", "Soft random, for hills and clouds.", "random"], ["Prefab", "A saved thing as a stamp.", "scenes"], ["Prediction", "The game already acts before the server answers.", "networking"], ["Procedural", "Created by rules instead of by hand.", "random"], ["Profiler", "Stopwatch for every part of the game.", "performance"],
    ["Quaternion", "Four numbers for a rotation, without gimbal lock.", "rotations"], ["Quadtree", "A square that divides itself into four where it gets crowded.", "space"],
    ["Race condition", "Two jobs want the same thing, and chance decides.", "threads"], ["Ragdoll", "A body that falls like a rag doll.", "joints"], ["Rasterisation", "From triangle to pixels.", "pipeline"], ["Raycast", "Shooting a line and asking what it hits.", "collision"], ["Reflection (code)", "A program that knows its own variables.", "editor"], ["Render target", "A picture that is painted into before it reaches the screen.", "post"], ["Rigid body", "A solid thing that physics moves.", "physics"], ["Rollback", "Guess, and if it was wrong, rewind and recalculate.", "networking"],
    ["Scene graph", "Family tree of all things: the hat hangs on the head.", "transforms"], ["Script", "The part of the code that belongs to the game, not to the engine.", "scripting"], ["Seed", "Starting number for random. Same seed, same world.", "random"], ["Serialisation", "Packing objects into a file.", "saving"], ["Shader", "Small program on the GPU.", "shaders"], ["Shadow map", "Picture from the lamp's point of view.", "lighting"], ["Signal / event", "“It happened!”, and whoever likes may listen.", "events"], ["Skinning", "Skin moves along with the bones.", "animation"], ["Sprite", "A flat picture in the game.", "sprites"], ["State machine", "Always in exactly one mood, with rules for changing.", "state-machines"], ["Streaming", "Loading parts of the world while walking.", "big-worlds"],
    ["Texel", "A pixel of a texture.", "materials"], ["Texture", "Picture that's wrapped around a model.", "materials"], ["Tick", "One step of the simulation.", "game-loop"], ["Tilemap", "World made of little tiles.", "sprites"], ["Transform", "Place, rotation and size.", "transforms"], ["Trigger", "Invisible area that reports when somebody enters.", "collision"], ["Tunnelling", "Something is so fast that it skips the wall.", "collision"],
    ["Upscaling", "Render small, enlarge cleverly (DLSS, FSR, XeSS).", "ray-tracing"], ["UV", "Says which point of the picture belongs where on the model.", "meshes"],
    ["Vector", "An arrow: direction and length.", "vectors"], ["Vertex", "A corner of a triangle.", "meshes"], ["V-Sync", "Waiting for the screen so that the picture doesn't tear.", "one-frame"], ["Voxel", "A pixel with depth: a little cube.", "random"], ["Vulkan / DirectX 12 / Metal / WebGPU", "Languages for talking to the GPU.", "gpu"],
    ["Z-buffer", "Remembers for each pixel how far away it is.", "pipeline"], ["Z-fighting", "Two surfaces at the same depth flicker.", "camera"],
  ];
  const GC = ["var(--n-yellow)", "var(--n-pink)", "var(--n-blue)", "var(--n-green)", "var(--n-purple)", "var(--n-orange)", "var(--n-teal)"];

  GE.add({
    id: "glossary", part: "bonus", num: null, level: 1, minutes: 5,
    title: "Glossary", short: "Glossary",
    tag: `${G.length} strange words, explained in one sentence each.`,
    html: () => `
    <input class="search" type="search" placeholder="🔎 Type a word…" data-search="#gloss" aria-label="Search the glossary">
    <div class="gloss" id="gloss">${G.map(([t, d, id], i) => `<div style="--c:${GC[i % GC.length]}"><b>${t}</b><span>${d} <a href="#/${id}">more →</a></span></div>`).join("")}</div>`,
  });

  GE.add({
    id: "big-quiz", part: "bonus", num: null, level: 3, minutes: 10,
    title: "The final boss: 25 questions", short: "Final boss",
    tag: "Oops has built one last wall. Every right answer knocks out a brick.",
    html: () => `
    <div class="split"><div><p>Turn the music up! 25 questions from all eight worlds. Wrong answers explain themselves, and you may try as often as you like.</p><p><span class="hl">20 right = engine expert. 25 right = Turbo takes a bow.</span></p></div>${stage("big-quiz", "Oops's last wall", "throw stars")}</div>
    ${quiz([
      { q: "What is a game engine?", opts: ["A machine that invents games", "Reusable parts that nearly all games need", "The fan in the console"], ok: 1, why: "Loop, picture, physics, sound, input, and a workshop around it. {{ch:what-is}}" },
      { q: "How long may a picture take at 60 fps?", opts: ["60 ms", "16.7 ms", "1 ms"], ok: 1, why: "1,000 ms / 60. {{ch:one-frame}}" },
      { q: "Order in the game loop?", opts: ["input → update → draw", "draw → sleep → input", "update → save → quit"], ok: 0, why: "Listen, think, paint. {{ch:game-loop}}" },
      { q: "What is <code>dt</code> for?", opts: ["Equal speed on every computer", "Nicer colours", "Saving memory"], ok: 0, why: "Distance = speed × time. {{ch:delta-time}}" },
      { q: "Why composition instead of inheritance?", opts: ["It's newer", "Abilities can be freely combined", "It needs no code"], ok: 1, why: "Flying, swimming, invisible slime? Stick on three components. {{ch:objects}}" },
      { q: "Why is ECS fast?", opts: ["Data lies closely together in memory", "It skips enemies", "It uses the internet"], ok: 0, why: "The cache gets full trays instead of single peas. {{ch:ecs}}" },
      { q: "What is a prefab?", opts: ["A finished house", "A saved template that you can stamp", "A bug"], ok: 1, why: "Change the template, change all copies. {{ch:scenes}}" },
      { q: "How do you get the direction from A to B?", opts: ["B − A, then normalise", "A + B", "A × 2"], ok: 0, why: "Goal minus start, length 1. {{ch:vectors}}" },
      { q: "What are quaternions good for?", opts: ["Compressing sound", "Rotating without gimbal lock", "Four players"], ok: 1, why: "And they can be mixed smoothly. {{ch:rotations}}" },
      { q: "Same seed, same noise. What do you get?", opts: ["The same world", "A different world", "An error"], ok: 0, why: "That's how you share a Minecraft world with one number. {{ch:random}}" },
      { q: "What does the vertex shader do?", opts: ["Colours pixels", "Puts the corners in the right place on the screen", "Loads files"], ok: 1, why: "Afterwards comes rasterisation, then the fragment shader. {{ch:pipeline}}" },
      { q: "What does the z-buffer remember?", opts: ["The distance of every pixel", "The last save", "The highscore"], ok: 0, why: "So near things cover far ones. {{ch:pipeline}}" },
      { q: "How does a shadow map work?", opts: ["You paint shadows by hand", "Photo from the lamp: what it can't see is in the shade", "The GPU guesses"], ok: 1, why: "{{ch:lighting}}" },
      { q: "10,000 equal trees. What helps?", opts: ["10,000 draw calls", "Instancing", "Fewer colours"], ok: 1, why: "One order, 10,000 places. {{ch:gpu}}" },
      { q: "A bullet flies through a thin wall. Name?", opts: ["Tunnelling", "Teleporting", "Blooming"], ok: 0, why: "Check the whole path with a ray or a sweep. {{ch:collision}}" },
      { q: "1,000 things, everybody against everybody: how many pairs?", opts: ["1,000", "about 500,000", "2,000"], ok: 1, why: "n × (n − 1) / 2. Hence grids and trees. {{ch:space}}" },
      { q: "What is coyote time?", opts: ["You may still jump shortly after the edge", "A break for the wolf", "Night in the game"], ok: 0, why: "Feels fair, though nobody notices it. {{ch:character}}" },
      { q: "What does IK calculate?", opts: ["Where the elbow has to be so that the hand reaches its goal", "Income", "Internet speed"], ok: 0, why: "{{ch:ik}}" },
      { q: "Which formula belongs to A*?", opts: ["steps so far + guess to the goal", "speed × time", "n²"], ok: 0, why: "{{ch:pathfinding}}" },
      { q: "Far from the origin the world trembles. Remedy?", opts: ["Floating origin or 64-bit", "More light", "A new mouse"], ok: 0, why: "32-bit floats have only about 7 digits. {{ch:big-worlds}}" },
      { q: "What does an honest game client send to the server?", opts: ["Its result", "Its inputs", "Its password in every packet"], ok: 1, why: "The server decides. {{ch:networking}}" },
      { q: "What cures the jerk of the garbage collector?", opts: ["Object pools, no rubbish per frame", "Bigger textures", "More enemies"], ok: 0, why: "{{ch:memory}}" },
      { q: "Resolution halved, speed unchanged. Who's the bottleneck?", opts: ["GPU", "CPU", "Monitor"], ok: 1, why: "Fewer pixels didn't help, so it wasn't the pixels. {{ch:performance}}" },
      { q: "Which is the best engine?", opts: ["Unity", "Unreal", "Godot", "The one with which you finish your game"], ok: 3, why: "{{ch:choose}}" },
      { q: "What should you do now?", opts: ["Read another ten books", "Build a tiny game", "Found an MMO studio"], ok: 1, why: "Ribbit! {{ch:next}}" },
    ])}`,
  });
})();
