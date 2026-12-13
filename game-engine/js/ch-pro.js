/* World 8 · Pick, build, ship — choose, four-engines, build-own, platforms, ship, fair-play, project, decisions, golden-rules, next */
(function () {
  const { stage, eli5, flips, table, quiz, recap, term, flow, sketch, lab, play, deeper, dodont, steps, bars, tabs, stepper, checklist } = GE;

  /* a complete tiny engine: shown on the page AND run by the lab "mini" (labs-2.js) */
  GE.MINI = {
    engine: `
      // engine.js: knows nothing about frogs
      function Engine(canvas) {
        const pen = canvas.getContext("2d");
        const keys = new Set();                       // 🎮 input: what is held down?
        const things = [];                            // 🌍 the world
        const STEP = 1 / 60;                          // ⏱️ always the same time step
        let last = 0, saved = 0, gravity = 900;

        function tick(game) {                         // 🧠 one step of the world
          for (const t of things) {
            if (t.think) t.think(STEP);               // 📜 the script of the thing
            if (!t.solid) t.vy += gravity * STEP * (t.weight ?? 1);
            move(t, "x", t.vx * STEP);                // 🍎 first left/right …
            move(t, "y", t.vy * STEP);                //    … then up/down
          }
          game.update?.(STEP);
          for (let i = things.length; i--;)           // 🧹 tidy up at the end
            if (things[i].gone) things.splice(i, 1);
        }

        function move(t, axis, by) {                  // 🧱 walls stop you
          t[axis] += by;
          if (axis === "y") t.grounded = false;
          if (t.solid || t.ghost) return;
          for (const wall of things) {
            if (!wall.solid || !touching(t, wall)) continue;
            const size = axis === "x" ? "w" : "h";
            if (by > 0) { t[axis] = wall[axis] - t[size]; if (axis === "y") t.grounded = true; }
            else t[axis] = wall[axis] + wall[size];
            t["v" + axis] = 0;
          }
        }

        const touching = (a, b) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;

        function paint() {                            // 🎨 the renderer
          pen.fillStyle = "#23124d";
          pen.fillRect(0, 0, canvas.width, canvas.height);
          for (const t of things) {
            pen.fillStyle = t.color;
            pen.fillRect(Math.round(t.x), Math.round(t.y), t.w, t.h);
          }
        }

        return {
          keys, things, touching,
          add: (t) => { t = { x: 0, y: 0, w: 16, h: 16, vx: 0, vy: 0, color: "white", ...t }; things.push(t); return t; },
          start(game) {
            game.start();
            const frame = (now) => {                  // 💓 the heartbeat
              if (!canvas.isConnected) return;
              saved += Math.min(0.1, (now - last) / 1000 || 0);
              last = now;
              while (saved >= STEP) { tick(game); saved -= STEP; }
              paint();
              requestAnimationFrame(frame);
            };
            requestAnimationFrame(frame);
          },
        };
      }`,
    game: `
      // game.js: knows nothing about pixels and walls
      const engine = Engine(canvas);
      let frog;

      engine.start({
        start() {
          engine.add({ x: 0,   y: 164, w: 320, h: 16, solid: true, color: "#7dd87d" });   // ground
          engine.add({ x: 90,  y: 128, w: 50,  h: 8,  solid: true, color: "#c58bff" });   // platforms
          engine.add({ x: 180, y: 96,  w: 60,  h: 8,  solid: true, color: "#c58bff" });
          for (const x of [108, 200, 290])
            engine.add({ x, y: 20, w: 10, h: 10, weight: 0.2, color: "#ffd84d", star: true });

          frog = engine.add({
            x: 20, y: 100, color: "#4be38a",
            think() {
              this.vx = (engine.keys.has("right") - engine.keys.has("left")) * 110;
              if (engine.keys.has("jump") && this.grounded) this.vy = -330;
            },
          });
        },
        update() {
          for (const t of engine.things)
            if (t.star && engine.touching(frog, t)) t.gone = true;                         // ⭐ collected!
        },
      });`,
  };

  GE.add({
    id: "choose", part: "pro", level: 1, minutes: 9,
    title: "Which engine should I take?", short: "Choosing an engine",
    tag: "The best engine is the one you finish a game with. But a bit of advice doesn't hurt.",
    html: () => `
    <div class="split">
      <div>
        <p>On the internet people fight about engines as if they were football clubs. Don't join in. All of them have the same organs ({{ch:inside}}), and after your second engine you'll learn the third in a weekend.</p>
        <p>Ask instead: <span class="hl">what do I want to build, with whom, for which device, and what may it cost?</span></p>
      </div>
      ${stage("choose", "The engine test drive", "pick a vehicle")}
    </div>
    ${lab("advisor", "The engine advisor", "Five questions, one honest recommendation.")}
    ${eli5(`<p>What's better: bicycle, camper van or rocket? For the bakery round the corner: bicycle! With the rocket you'd be in space before you've got your bread rolls.</p>`, "🚲")}
    <div class="block"><h3 class="block-title">🏁 The big three</h3>
      ${table(["", "🎲 Unity", "🏔️ Unreal Engine", "🤖 Godot"], [
        ["Feels like", "the all-rounder", "the film studio", "the friendly toolbox"],
        ["Language", "C#", "C++ and Blueprints (visual)", "GDScript, C#, C++"],
        ["Superpower", "phones, 2D + 3D, gigantic asset store", "looks like cinema, open worlds", "free, 100 MB, starts in seconds"],
        ["Not so great", "many ways to do one thing, price changes", "huge, heavy, long builds", "big 3D productions, consoles only via partners"],
        ["Price", "free under $200,000 a year, then Pro from $2,310 per seat and year", "free up to $1 million per game, then 5 %", "free for ever (MIT)"],
        ["Can I see the code?", "no (only with expensive contracts)", "yes, after registering", "yes, and change it, and share it"],
        ["Version in Dec. 2026", "6.6, long-term: 6.3 LTS", "5.9", "4.8"],
      ])}
      <p class="muted">Prices and versions looked up on 13 December 2026. They change; check them before you sign anything.</p>
    </div>
    <div class="block"><h3 class="block-title">📊 What do people actually use?</h3>
      ${bars([{ label: "Unity", v: 51, text: "51 %", c: "var(--blue)" }, { label: "Unreal", v: 28, text: "28 %", c: "var(--purple)" }, { label: "Godot", v: 9, text: "5 %", c: "var(--teal)" }, { label: "GameMaker", v: 8, text: "4 %", c: "var(--orange)" }, { label: "everything else", v: 14, text: "~12 %", c: "var(--pink)" }], "Share of new games on Steam in 2024, estimated by Video Game Insights. Godot's share has been growing since.")}
    </div>
    <div class="block"><h3 class="block-title">🧰 The specialists</h3>
      ${flips([
        { e: "🐱", t: "Scratch", s: "from 6 years", c: "var(--n-orange)", back: "<p>Click colourful blocks together. The best first step ever. Free, in the browser.</p>" },
        { e: "🧩", t: "GDevelop, Construct", s: "without code", c: "var(--n-yellow)", back: "<p>“If star touched → add 1 point.” Great 2D games without typing a line.</p>" },
        { e: "👾", t: "GameMaker", s: "2D classics", c: "var(--n-green)", back: "<p>Undertale and Hotline Miami were made with it.</p>" },
        { e: "🧱", t: "Roblox Studio, UEFN", s: "players included", c: "var(--n-pink)", back: "<p>Build inside an existing world. Friends can play immediately. But you live by the house rules of the owner.</p>" },
        { e: "💬", t: "Ren'Py, Twine", s: "stories", c: "var(--n-purple)", back: "<p>Interactive novels. Write text, add pictures, done.</p>" },
        { e: "🌐", t: "Phaser, three.js, PlayCanvas", s: "for the web", c: "var(--n-blue)", back: "<p>Open a link and play. This page uses three.js, too.</p>" },
        { e: "🦀", t: "Bevy", s: "Rust + ECS", c: "var(--n-orange)", back: "<p>Modern, purely data-driven, code only. Still changes with every version.</p>" },
        { e: "🧪", t: "raylib, LÖVE, pygame, MonoGame", s: "framework", c: "var(--n-teal)", back: "<p>No editor, just code. You learn how everything really works. Stardew Valley was made with XNA, the ancestor of MonoGame.</p>" },
      ], "g4")}
      <p>All of them, and the secret engines of the big studios: <a href="#/engine-zoo">the engine zoo</a>.</p>
    </div>
    <div class="block"><h3 class="block-title">🧭 How pros decide</h3>
      ${steps([
        ["Write down the three riskiest things", "“400 enemies at once”, “online for 4”, “runs on Switch”."],
        ["Build just these in two engines", "One week each. Ugly cubes are enough."],
        ["Look at the small print", "Costs at 10,000 and at 10 million sales. What if the prices change? Which version are you allowed to stay on?"],
        ["Ask the team", "Five people who love Unity are worth more than any table."],
        ["Then stay", "Changing engines in the middle of a project costs about as much as the project."],
      ])}
    </div>
    ${dodont(["Start with a tiny game in any engine", "Use the LTS / stable version for real projects", "Look for games like yours and see what they used"], ["Search for the perfect engine for six months", "Upgrade in the last month before release", "Choose Unreal for a 2D puzzle because of the dragons in the trailer"])}
    ${recap(["All engines have the same organs.", "Unity: all-rounder. Unreal: cinema. Godot: free and light.", "Test the riskiest thing first.", "Finishing beats choosing."])}`,
  });

  GE.add({
    id: "four-engines", part: "pro", level: 2, minutes: 9,
    title: "The same frog in four engines", short: "One frog, four engines",
    tag: "Four languages, four dialects, one and the same jump.",
    html: () => `
    <div class="split">
      <div>
        <p>Hopps should run left and right, and jump when he's on the ground. We write that in Unity, Godot, Unreal and Bevy.</p>
        <p>Play <b>spot the same thing</b>: everywhere there's a “once per step” function, a speed, a question “on the ground?”, and a time step. <span class="hl">Understand it once, and you can read them all.</span></p>
      </div>
      ${stage("four-engines", "Four stages, one jump", "everybody jump!")}
    </div>
    <div class="block"><h3 class="block-title">🐸 Run & jump</h3>
      ${tabs([
        { label: "🤖 Godot", html: $gd`
          extends CharacterBody2D

          @export var speed := 90.0          # @export = knob in the inspector
          @export var jump := 260.0
          @export var gravity := 800.0

          func _physics_process(delta: float) -> void:      # 60 times a second
              velocity.x = Input.get_axis("left", "right") * speed
              velocity.y += gravity * delta                 # 2D: down is +
              if Input.is_action_just_pressed("jump") and is_on_floor():
                  velocity.y = -jump
              move_and_slide()                              # moves and handles walls
        ` + `<p>Short and readable. <code>CharacterBody2D</code> is the character controller from {{ch:character}}, ready-made.</p>` },
        { label: "🎲 Unity", html: $cs`
          using UnityEngine;
          using UnityEngine.InputSystem;

          public class Frog : MonoBehaviour
          {
              [SerializeField] float speed = 5f;            // knob in the inspector
              [SerializeField] float jump = 9f;
              [SerializeField] LayerMask ground;
              [SerializeField] InputActionReference move, jumpKey;

              Rigidbody2D body;
              bool wantsJump;

              void Awake() => body = GetComponent<Rigidbody2D>();

              void Update()                                 // every picture: look at the buttons
              {
                  if (jumpKey.action.WasPressedThisFrame()) wantsJump = true;
              }

              void FixedUpdate()                            // 50 times a second: physics
              {
                  var v = body.linearVelocity;
                  v.x = move.action.ReadValue<float>() * speed;
                  bool grounded = Physics2D.OverlapCircle(transform.position + Vector3.down * 0.5f, 0.1f, ground);
                  if (wantsJump && grounded) v.y = jump;    // up is + here
                  wantsJump = false;
                  body.linearVelocity = v;
              }
          }
        ` + `<p>The classic separation: <b>input in Update, physics in FixedUpdate</b>. Otherwise presses get lost ({{ch:delta-time}}).</p>` },
        { label: "🏔️ Unreal", html: $cpp`
          // Frog.h: ACharacter already brings running, jumping, stairs and network code
          UCLASS()
          class AFrog : public ACharacter
          {
              GENERATED_BODY()
          public:
              UPROPERTY(EditAnywhere) TObjectPtr<UInputAction> MoveAction;   // knob in the editor
              UPROPERTY(EditAnywhere) TObjectPtr<UInputAction> JumpAction;

              virtual void SetupPlayerInputComponent(UInputComponent* Input) override
              {
                  auto* E = CastChecked<UEnhancedInputComponent>(Input);
                  E->BindAction(MoveAction, ETriggerEvent::Triggered, this, &AFrog::Walk);
                  E->BindAction(JumpAction, ETriggerEvent::Started,   this, &ACharacter::Jump);
              }

              void Walk(const FInputActionValue& Value)
              {
                  AddMovementInput(FVector::ForwardVector, Value.Get<float>());
              }
          };
        ` + `<p>Very little code, because <code>ACharacter</code> already contains thousands of lines. Most people click this together as a <b>Blueprint</b> instead. Distances are in centimetres, up is Z.</p>` },
        { label: "🦀 Bevy", html: $rust`
          use bevy::prelude::*;

          #[derive(Component)] struct Frog;                 // just a label
          #[derive(Component)] struct Velocity(Vec2);       // just data
          #[derive(Component)] struct Grounded(bool);

          const SPEED: f32 = 90.0;
          const JUMP: f32 = 260.0;
          const GRAVITY: f32 = 800.0;

          fn control(keys: Res<ButtonInput<KeyCode>>,       // "I need: keys, time, all frogs"
                     time: Res<Time>,
                     mut frogs: Query<(&mut Velocity, &Grounded), With<Frog>>) {
              for (mut v, grounded) in &mut frogs {
                  let right = keys.pressed(KeyCode::ArrowRight) as i8;
                  let left  = keys.pressed(KeyCode::ArrowLeft) as i8;
                  v.0.x = (right - left) as f32 * SPEED;
                  v.0.y -= GRAVITY * time.delta_secs();     // up is + here
                  if keys.just_pressed(KeyCode::Space) && grounded.0 { v.0.y = JUMP; }
              }
          }
        ` + `<p>Pure {{ch:ecs}}: data here, rules there. Movement and collisions are separate systems (often from a plugin such as Avian or Rapier).</p>` },
        { label: "🐣 Tadpole", html: $js`
          frog.update = (dt) => {
            frog.vx = 0;
            if (key("right")) frog.vx = 90;
            if (key("left"))  frog.vx = -90;
            if (pressed("jump") && frog.ground) frog.vy = -260;
          };
        ` + `<p>Our mini engine from this book. Same thoughts, fewer words.</p>` },
      ])}
    </div>
    <div class="block"><h3 class="block-title">📖 Dictionary</h3>
      ${table(["Thing", "Godot", "Unity", "Unreal", "Bevy"], [
        ["A thing in the world", "Node", "GameObject", "Actor", "Entity"],
        ["An ability", "child node / script", "Component", "Component", "Component"],
        ["Reusable template", "PackedScene", "Prefab", "Blueprint class", "Scene / bundle"],
        ["A level", "Scene", "Scene", "Level / Map", "Scene"],
        ["Starts once", "<code>_ready</code>", "<code>Awake</code> / <code>Start</code>", "<code>BeginPlay</code>", "<code>Startup</code> system"],
        ["Every picture", "<code>_process</code>", "<code>Update</code>", "<code>Tick</code>", "<code>Update</code> system"],
        ["Every fixed step", "<code>_physics_process</code>", "<code>FixedUpdate</code>", "physics sub-steps", "<code>FixedUpdate</code> system"],
        ["“It happened!”", "signal", "event / UnityEvent", "delegate", "event, observer"],
        ["Up is…", "2D: −Y, 3D: +Y", "+Y", "+Z", "+Y"],
        ["1 unit =", "1 pixel / 1 m", "1 m", "1 cm", "1 pixel / 1 m"],
      ])}
      <p>This table is worth its weight in gold when you switch or read a tutorial for a different engine.</p>
    </div>
    ${quiz([
      { q: "What do all four versions have in common?", opts: ["The same language", "A function that runs every step, speed, ground check, time step", "The same file size"], ok: 1, why: "The concepts are what you've learnt in this book. The rest is spelling." },
      { q: "A Unity tutorial says “prefab”. What is it in Godot?", opts: ["PackedScene", "Signal", "Shader"], ok: 0, why: "A saved scene that you can stamp into the level as often as you like." },
    ])}
    ${recap(["Same ideas, different words.", "Look for: step function, speed, ground check, delta.", "Watch out: up, units, fixed step.", "Keep the dictionary."])}`,
  });

  GE.add({
    id: "build-own", part: "pro", level: 4, minutes: 12,
    title: "Build your own engine", short: "Build your own",
    tag: "Crazy? A bit. Instructive? Nothing better.",
    html: () => `
    <div class="split">
      <div>
        <p>If you want to <b>finish a game</b>: take a ready-made engine. If you want to <b>understand</b>, or need something that nobody else has: build one.</p>
        <p>And it's smaller than you think. Here's a complete engine with a loop, input, physics, collisions and a renderer. <span class="hl">About 60 lines. It's really running, just below.</span></p>
      </div>
      ${stage("build-own", "Turbo's little brother", "add a part")}
    </div>
    ${lab("mini", "The 60-line engine", "This is the very code that's shown underneath, running live.")}
    <div class="block"><h3 class="block-title">📜 The whole code</h3>
      ${tabs([
        { label: "⚙️ engine.js", html: GE.codeBox(GE.MINI.engine, { title: "engine.js" }) },
        { label: "🐸 game.js", html: GE.codeBox(GE.MINI.game, { title: "game.js" }) },
        { label: "📄 index.html", html: GE.codeBox(`<!doctype html>
<canvas id="c" width="320" height="180" style="width:640px; image-rendering:pixelated"></canvas>
<script src="engine.js"></script>
<script>
  const canvas = document.getElementById("c");
  const names = { ArrowLeft: "left", ArrowRight: "right", " ": "jump" };
  onkeydown = (e) => names[e.key] && engine.keys.add(names[e.key]);
  onkeyup   = (e) => names[e.key] && engine.keys.delete(names[e.key]);
</script>
<script src="game.js"></script>`, { lang: "text", title: "index.html" }) + `<p>Three files in one folder, double click on <code>index.html</code>, done. That's your own engine.</p>` },
      ])}
      <p>Notice the cut: <code>engine.js</code> doesn't know what a frog is. <code>game.js</code> doesn't know how collisions work. <b>That</b> line is what makes it an engine ({{ch:architecture}}).</p>
    </div>
    ${eli5(`<p>You don't have to bake your own bread to eat a sandwich. But if you <b>have</b> baked bread once, you'll always know why a loaf didn't rise.</p>`, "🍞")}
    <div class="block"><h3 class="block-title">🗺️ From 60 lines to a real engine</h3>
      ${steps([
        ["Weekend 1 · Heartbeat", "Window, fixed step, input, coloured boxes. (You've got it!) → Build <b>Pong</b>."],
        ["Month 1 · 2D", "Sprites with an atlas, tilemap, camera, sound, text → a <b>platformer</b>."],
        ["Month 2 · Comfort", "Load levels from files, entities with components, debug drawing, hot reload of scripts."],
        ["Months 3-5 · 3D", "Triangle, then textures, camera, load glTF, light, shadow, PBR. → a <b>room to walk around in</b>."],
        ["Months 6-8 · Life", "Plug in a physics library (please don't write it yourself the first time), animation with a skeleton, particles."],
        ["Months 9-12 · Workshop", "A small editor with Dear ImGui: tree, inspector, gizmos, save & load, undo."],
        ["And then", "Job system, streaming, asset cooking… Or you finish a <b>game</b>. Recommended!"],
      ])}
    </div>
    <div class="block"><h3 class="block-title">🧱 You don't have to write everything</h3>
      ${table(["Job", "C / C++", "Rust", "Web"], [
        ["Window, input", "SDL 3, GLFW", "winit", "the browser"],
        ["Graphics", "bgfx, Vulkan, Sokol, WebGPU (Dawn)", "wgpu", "WebGL 2, WebGPU"],
        ["3D physics", "Jolt, PhysX, Bullet", "Rapier", "Rapier / Jolt (Wasm)"],
        ["2D physics", "Box2D 3", "Rapier 2D, Avian", "planck.js, Matter.js"],
        ["Sound", "miniaudio, FMOD, SoLoud", "kira, rodio", "Web Audio"],
        ["Load models", "cgltf, Assimp, ufbx", "gltf", "three.js loaders"],
        ["Tools UI", "Dear ImGui", "egui", "HTML!"],
        ["Maths", "glm", "glam", "gl-matrix"],
        ["ECS", "EnTT, flecs", "bevy_ecs, hecs", "bitECS"],
        ["Scripting", "Lua, AngelScript, Wasm", "mlua, rhai, Wasm", "JavaScript"],
      ])}
      <p>Great teachers: <a href="https://gameprogrammingpatterns.com/" target="_blank" rel="noopener">Game Programming Patterns</a> (free to read online), <a href="https://learnopengl.com/" target="_blank" rel="noopener">LearnOpenGL</a>, <a href="https://gafferongames.com/" target="_blank" rel="noopener">Gaffer On Games</a>, the book <i>Game Engine Architecture</i> by Jason Gregory, and the source code of Godot.</p>
    </div>
    <div class="block"><h3 class="block-title">🤔 When does it pay off?</h3>
      ${table(["Reason", "Good idea?"], [
        ["“I want to understand how it works”", { c: "yes", t: "Yes! The best reason" }],
        ["“My game needs something very strange” (Noita: every pixel is physics)", { c: "yes", t: "Yes, with care" }],
        ["“Small 2D game, I love to have control”", { c: "mid", t: "Possible, with a framework" }],
        ["“We're 300 people and make ten games with it”", { c: "mid", t: "Maybe. But it costs dozens of people, for ever" }],
        ["“I'd like to release a 3D game next year”", { c: "no", t: "No. You'll release an engine, and no game" }],
        ["“Other engines are bloated”", { c: "no", t: "They are. Because they can do what you'll need in month 7" }],
      ])}
    </div>
    ${dodont(["Always build a real game at the same time", "Use libraries for physics, sound, file formats", "Only build what your game needs <b>today</b>"], ["Start with the editor", "Plan for “all kinds of games”", "Write a perfect maths library for three months"])}
    ${deeper([["Write shaders", "../shaders/index.html"], ["How GPUs work", "../GPU/index.html"], ["Rust", "../rust/index.html"], ["WebAssembly", "../wasm/index.html"]])}
    ${recap(["Loop, input, world, physics, renderer: 60 lines.", "The engine doesn't know the game.", "Grow along with a real game.", "Libraries are not cheating."])}`,
  });

  GE.add({
    id: "platforms", part: "pro", level: 2, minutes: 8,
    title: "PC, console, phone, web, VR", short: "Platforms",
    tag: "“Just press Export.” That's what they said.",
    html: () => `
    <div class="split">
      <div>
        <p>The engine hides the differences between devices ({{ch:inside}}, bottom layer). That's one of its greatest services. But it can't make a phone as strong as a gaming PC, and it can't turn a thumb into a mouse.</p>
        <p><span class="hl">Develop on your PC, but hold the real device in your hand every week.</span></p>
      </div>
      ${stage("platforms", "One game, six homes", "ship it there")}
    </div>
    <div class="block"><h3 class="block-title">🏠 Every home has its own rules</h3>
      ${table(["", "Picture time", "Trap", "Input", "To get in"], [
        ["🖥️ <b>PC</b>", "6.9-16.7 ms", "a million different computers", "mouse, keyboard, pad", "everybody may"],
        ["🎮 <b>Console</b>", "16.7 or 33 ms", "strict tests by the maker", "pad", "contract + devkit, details are secret"],
        ["📱 <b>Phone</b>", "16.7 or 33 ms", "heat! After 10 min. it slows down", "thumbs, they cover the picture", "Apple $99 a year, Google $25 once"],
        ["🌐 <b>Web</b>", "16.7 ms", "download size, memory limits", "everything", "just a link"],
        ["🥽 <b>VR</b>", "<b>11.1 or 8.3 ms</b>", "stutters make you sick", "hands, head", "store check"],
        ["📺 <b>Handheld</b> (Switch, Steam Deck)", "16.7 or 33 ms", "small text, small battery", "pad, touch", "devkit / like PC"],
      ])}
    </div>
    ${eli5(`<p>You're inviting different guests to dinner: a giant, a mouse, and somebody who only eats with chopsticks. You cook <b>the same</b> soup, but serve it in a bucket, in a thimble, and with noodles.</p>`, "🍜")}
    <div class="block"><h3 class="block-title">🎚️ One game, many sizes</h3>
      ${flow([{ e: "🔍", t: "Who are you?", s: "measure at first start", c: "var(--n-yellow)" }, { e: "🎛️", t: "Level", s: "low · medium · high · ultra", c: "var(--n-pink)" }, { e: "📐", t: "Dynamic resolution", s: "too slow? fewer pixels for a moment", c: "var(--n-blue)" }, { e: "✨", t: "Upscaling", s: "DLSS, FSR, XeSS, MetalFX", c: "var(--n-green)" }])}
      ${term([
        ["🥽 VR is different", "Two pictures (one per eye), at 90 or 120 Hz, and <b>never</b> move the player's head for them. No camera shake! Teleporting helps against nausea.", "var(--n-purple)"],
        ["📱 Phone is different", "The GPU paints in small tiles ({{ch:gpu}}). Transparent layers on top of each other and post effects are expensive. Think of the battery: 30 fps can be the polite choice.", "var(--n-pink)"],
        ["🌐 Web is different", "First start under 10 seconds, otherwise people are gone. Sound only after the first click. WebGPU works in all major browsers now, though not yet on every device: keep WebGL 2 as plan B.", "var(--n-blue)"],
        ["🎮 Console is different", "“Certification”: what happens if the pad battery dies? If the user changes during the game? Hundreds of such questions. Plan for weeks.", "var(--n-green)"],
      ])}
    </div>
    ${dodont(["Pick <b>one</b> main platform, the others follow", "Automatic builds every night for all platforms", "Buttons as icons that switch along: Ⓐ, ✕, “Space”"], ["First try it on the phone in the last month", "Tiny text on a TV", "Hard-wired key “Z”: it sits elsewhere on a German keyboard"])}
    ${quiz([
      { q: "Why does a phone game get slow after ten minutes?", opts: ["The game is bored", "The phone gets hot and throttles itself", "The battery is too full"], ok: 1, why: "So test for half an hour, not for half a minute." },
      { q: "What's deadly in VR?", opts: ["Dropped frames and foreign camera movement", "Bright colours", "Music"], ok: 0, why: "Your eyes say “we're moving”, your ears say “we're not”. Your stomach protests." },
    ])}
    ${recap(["Same engine, different budgets.", "Phone: heat. Web: size. VR: 90 fps. Console: certification.", "Quality levels, dynamic resolution, upscaling.", "Test on the real device, early."])}`,
  });

  GE.add({
    id: "ship", part: "pro", level: 2, minutes: 9,
    title: "Finished! Getting it out into the world", short: "Shipping",
    tag: "The first 90 % takes 90 % of the time. The last 10 % takes the other 90 %.",
    html: () => `
    <div class="split">
      <div>
        <p>From idea to release, there are five stations. The most important thing about them: at each one you're <b>allowed to stop</b>. Throwing away a bad prototype after a week isn't a failure. It's a saved year.</p>
        <p>And the most important word of all is <span class="hl"><b>small</b></span>. Nearly everybody plans their first game ten times too big.</p>
      </div>
      ${stage("ship", "The rocket Starfrog 1.0", "countdown")}
    </div>
    <div class="block"><h3 class="block-title">🛤️ Five stations</h3>
      ${flow([{ e: "🧪", t: "Prototype", s: "grey boxes. Is it fun?", c: "var(--n-yellow)" }, { e: "🍰", t: "Vertical slice", s: "5 minutes, completely finished", c: "var(--n-pink)" }, { e: "🏗️", t: "Production", s: "now more of it", c: "var(--n-blue)" }, { e: "🔒", t: "Alpha → beta", s: "everything's in. Only bugs now", c: "var(--n-orange)" }, { e: "🚀", t: "Release", s: "and then patch #1", c: "var(--n-green)" }])}
      ${eli5(`<p>A <b>vertical slice</b> is a slice of cake: sponge, cream, cherry, all layers, but only one piece. Much better than baking the whole sponge first, and noticing in the end that you don't like cherries.</p>`, "🍰")}
    </div>
    <div class="block"><h3 class="block-title">📦 What happens when you “build”?</h3>
      ${stepper({
        title: "From project to game",
        steps: [
          { note: "<b>1 · Compile scripts.</b> C# or C++ becomes machine code. Debug tools and the cheat console stay out." },
          { note: "<b>2 · Collect.</b> Start at the first level, follow all links ({{ch:assets}}). What nobody uses doesn't come along." },
          { note: "<b>3 · Cook.</b> Textures, sounds, shaders for exactly this device." },
          { note: "<b>4 · Pack.</b> A few big files, compressed." },
          { note: "<b>5 · Sign.</b> A digital seal: “this really is from Mika”. Without it Windows, macOS and phones show a scary warning." },
          { note: "<b>6 · Upload & test.</b> On a computer that has <b>never</b> seen an engine. Famous last words: “It works in the editor!”" },
        ],
      })}
      <p>A robot should do all this, each night: <b>CI</b> (continuous integration). Then you always have a fresh version to play.</p>
    </div>
    <div class="block"><h3 class="block-title">🏪 Where can people get it?</h3>
      ${table(["Store", "Entry", "Keeps of each sale", "Good for"], [
        ["itch.io", "free", "you decide (0-100 %)", "first games, jams"],
        ["Steam", "$100 per game (comes back after $1,000 in sales)", "30 %, less for very big sellers", "PC"],
        ["Epic Games Store", "$100", "0 % of the first $1 million a year, then 12 %", "PC"],
        ["App Store / Google Play", "$99 a year / $25 once", "15 % for small, otherwise up to 30 %; new rules in some countries", "phones"],
        ["Your own website", "web space", "only the payment service", "web games"],
      ])}
      <p class="muted">As of 2026, rounded. Plus taxes, plus the engine's share ({{ch:choose}}).</p>
    </div>
    <div class="block"><h3 class="block-title">🗓️ Around the release</h3>
      ${steps([
        ["Open the store page early", "Six months before. Wishlists are your fuel on day one."],
        ["Demo", "Let people try it. Watch where they give up."],
        ["Licences", "List every font, sound and model. Is it really allowed? Also for AI-made things: stores ask for it."],
        ["Age rating", "Often a free questionnaire (IARC) for USK, PEGI, ESRB."],
        ["Day 1", "Don't release on a Friday. Have a fix ready, and somebody who reads the messages."],
        ["After that", "Patches, thank-you notes, maybe new levels. <b>Live ops</b> for online games: events, servers, support, for years."],
      ])}
    </div>
    ${dodont(["Make your first game in <b>one month</b>, finished with a menu and an ending", "Keep backups: Git + a second place", "Let strangers test, not only Mum"], ["MMO as a first project", "Add “just one more” feature (scope creep)", "Crunch: tired people create bugs"])}
    ${quiz([
      { q: "What is a vertical slice?", opts: ["A small part of the game in final quality", "Half of the source code", "A pizza"], ok: 0, why: "It shows whether everything fits together, and how long one level really takes." },
      { q: "Where do you test the finished build?", opts: ["Only in the editor", "On a fresh computer without development tools", "Not at all, it compiled"], ok: 1, why: "Missing files and libraries only show up there." },
    ])}
    ${recap(["Prototype → slice → production → beta → release.", "Build = compile, collect, cook, pack, sign.", "Small, finished, published beats big and never.", "Automate the build."])}`,
  });

  GE.add({
    id: "fair-play", part: "pro", level: 2, minutes: 8,
    title: "Fair play: cheats, safety, games for all", short: "Fair & accessible",
    tag: "A good game is fair, safe, and nobody has to stay outside.",
    html: () => `
    <div class="split">
      <div>
        <p>Oops has put on sunglasses and wants to cheat. In addition, 1 in 12 boys can't tell red from green. And your youngest player is six and just found the shop button.</p>
        <p>Three topics, one idea: <span class="hl">respect for the people who play</span>.</p>
      </div>
      ${stage("fair-play", "Oops at the gate", "let him try")}
    </div>
    <div class="block"><h3 class="block-title">🕶️ How cheaters do it, and what helps</h3>
      ${table(["Trick", "How it works", "What helps"], [
        ["💰 Change memory", "find “gold = 120” in memory and turn it into 999,999", "gold lives <b>on the server</b>"],
        ["🧱 Wallhack", "the game knows where everybody is, the cheat draws it", "only send what the player <b>could</b> see"],
        ["🎯 Aimbot", "a program aims for you", "statistics, replays, anti-cheat software, reports"],
        ["⚡ Speedhack", "“I've already reached the goal!”", "the server checks: is this even possible?"],
        ["📦 Changed files", "walls made transparent", "signatures, compare checksums"],
      ])}
      <p>The golden rule from {{ch:networking}}: <b>never trust the client</b>. You can't make cheating impossible, only boring and expensive. Anti-cheat programs deep in the operating system (kernel level) catch more, but are a big demand on players: weigh it up and say openly what they do.</p>
    </div>
    ${eli5(`<p>When playing cards, you don't let anybody count their own points in secret. One person writes them down for everybody. <b>That person is the server.</b></p>`, "🃏")}
    <div class="block"><h3 class="block-title">♿ Accessibility: more players, nicer game</h3>
      ${flips([
        { e: "🎨", t: "Colours", c: "var(--n-pink)", back: "<p>Never colour alone. Red team = red <b>and</b> triangle. A colour-blind filter in the post effects costs an afternoon.</p>" },
        { e: "💬", t: "Subtitles", c: "var(--n-yellow)", back: "<p>Big, with a dark background, with the speaker's name, and for sounds, too: “[footsteps behind you]”.</p>" },
        { e: "🎮", t: "All buttons free", c: "var(--n-green)", back: "<p>Every key can be changed. Holding instead of hammering. Playable with one hand.</p>" },
        { e: "🌀", t: "Less movement", c: "var(--n-blue)", back: "<p>Camera shake, flashes and motion blur can be switched off. Flashing more than 3 times a second can trigger epileptic seizures!</p>" },
        { e: "🐢", t: "Help mode", c: "var(--n-orange)", back: "<p>Slower time, more hearts, skip a level. Celeste's assist mode is the famous example. Nobody loses anything because of it.</p>" },
        { e: "🔎", t: "Large text", c: "var(--n-purple)", back: "<p>Scalable up to 200 %. And a clear font next to the pretty one.</p>" },
      ])}
      <p>Build it in <b>early</b>: changeable buttons on day 3 are an hour's work, in month 20 they're a week. Good guide: <a href="https://gameaccessibilityguidelines.com/" target="_blank" rel="noopener">gameaccessibilityguidelines.com</a>.</p>
    </div>
    <div class="block"><h3 class="block-title">🛟 Money, children, data</h3>
      ${dodont([
        "Show real prices in real money",
        "Parental controls, spending limits, “undo” for purchases",
        "Collect as little data as possible. For children special laws apply (COPPA in the USA, GDPR in Europe)",
        "Chat: mute, block, report, with one click",
        "A natural end: “Nice round! Maybe a break?”",
      ], [
        "Loot boxes for children. Belgium banned paid ones in 2018, other countries have strict rules",
        "Fake timers: “only 5 minutes left!”",
        "Three kinds of crystals so that nobody understands the price",
        "Punish people for not playing today (“your streak is gone!”)",
        "Upload crash reports with personal data without asking",
      ])}
    </div>
    ${quiz([
      { q: "Best protection against a gold cheat in an online game?", opts: ["Hide the number in memory", "The server keeps the gold", "Write “please don't”"], ok: 1, why: "What's on somebody else's computer belongs to them. What's on your server belongs to you." },
      { q: "Red bombs and green hearts, the same shape. Problem?", opts: ["No", "Yes: many people can't tell these colours apart", "Only at night"], ok: 1, why: "Give them different shapes, too. It helps everybody." },
    ])}
    ${deeper([["Security from scratch", "../security/index.html"]])}
    ${recap(["Never trust the client.", "Accessibility early: colours, subtitles, buttons, motion, text.", "Honest shops, little data, special protection for children."])}`,
  });

  GE.add({
    id: "project", part: "pro", level: 2, minutes: 15,
    title: "Starfrog: the whole game", short: "The finished game",
    tag: "The birthday is here. Mika presses play, and her little sister grabs the keyboard.",
    html: () => `
    <div class="split">
      <div>
        <p>On page one Hopps was a drawing that couldn't move. Now he runs, jumps, collects, bounces on slimes, and there's a title picture and an ending.</p>
        <p>Below is the <b>whole game, about 100 lines</b>. You understand every single one of them now. <span class="hl">So change it!</span></p>
      </div>
      ${stage("project", "Happy birthday!", "touch things")}
    </div>
    ${play("starfrog", "Starfrog", "3 levels. Arrow keys + space. The code is all there.", {})}
    <div class="block"><h3 class="block-title">🧵 Which line comes from which chapter?</h3>
      ${table(["In the code", "What it is", "Chapter"], [
        ["<code>update((dt) =&gt; …)</code>", "heartbeat with time step", "{{ch:game-loop}}, {{ch:delta-time}}"],
        ["<code>key(\"left\")</code>, <code>pressed(\"jump\")</code>", "held, freshly pressed", "{{ch:input}}"],
        ["<code>add(\"frog\", …)</code>", "a thing with abilities", "{{ch:objects}}"],
        ["<code>scene(\"title\")</code>, <code>go(\"play\")</code>", "title, game, end", "{{ch:scenes}}, {{ch:state-machines}}"],
        ["<code>hit(frog, &quot;star&quot;, …)</code>", "event on touch", "{{ch:events}}, {{ch:collision}}"],
        ["<code>frog.vy = -…</code>", "speed upwards + gravity", "{{ch:vectors}}, {{ch:physics}}"],
        ["<code>map([…])</code>", "level from letters", "{{ch:sprites}}"],
        ["<code>camera.follow(frog)</code>", "camera swings along", "{{ch:camera}}, {{ch:curves}}"],
        ["<code>burst</code>, <code>shake</code>, <code>sound</code>", "juice", "{{ch:game-feel}}, {{ch:particles}}, {{ch:audio}}"],
        ["<code>hud(…)</code>", "stars & hearts", "{{ch:ui}}"],
      ])}
    </div>
    <div class="block"><h3 class="block-title">🏋️ Ten missions</h3>
      ${checklist("missions", [
        "⭐ Change the colour of the sky",
        "⭐ Make the frog jump twice as high",
        "⭐ Paint a fourth level",
        "⭐⭐ Give the slimes different speeds",
        "⭐⭐ A key that opens a door",
        "⭐⭐ Double jump (but only once per flight!)",
        "⭐⭐⭐ Save the best time with <code>save()</code> and <code>load()</code>",
        "⭐⭐⭐ A slime that only wakes up when you're near",
        "⭐⭐⭐ Moving platforms",
        "⭐⭐⭐⭐ A final boss with three states: sleeping, angry, dizzy",
      ])}
    </div>
    <div class="block"><h3 class="block-title">🐸 More games to take apart</h3>
      ${tabs([
        { label: "🚀 Space", html: play("space", "Space shooter", "Waves, pools of shots, many small stars.", { code: false }) },
        { label: "🐍 Snake", html: play("snake", "Snake", "Moves in squares, not pixels.", { code: false }) },
        { label: "🐦 Flappy", html: play("flappy", "Flappy", "One button, endless anger.", { code: false }) },
        { label: "🏓 Pong", html: play("pong", "Pong", "Where it all began, with a small AI.", { code: false }) },
        { label: "🌀 Maze", html: play("maze", "Maze", "A new one each time.", { code: false }) },
      ])}
      <p>Open “code” in any of them and rebuild it.</p>
    </div>
    ${recap(["A real game: title, levels, enemies, end.", "About 100 lines, because the engine does the rest.", "Best way to learn: change one thing, watch, laugh, repeat."])}`,
  });

  GE.add({
    id: "decisions", part: "pro", level: 3, minutes: 9,
    title: "Design decisions: there's no free lunch", short: "Design decisions",
    tag: "Two hundred clever people, one question, three right answers. Welcome to engineering.",
    html: () => `
    <div class="split">
      <div>
        <p>“What's better, A or B?” The professional's answer is almost always: <b>“It depends. On what?”</b></p>
        <p>Here are the big decisions of all the worlds on one page. For each one: <span class="hl">when A, when B, and what do beginners take</span>.</p>
      </div>
      ${stage("decisions", "The decision scales", "put weights on")}
    </div>
    ${eli5(`<p>Rain boots or sandals? There's no “best shoe”. There's only “today it's raining”. So first look out of the window, then choose.</p>`, "👢")}
    <div class="block"><h3 class="block-title">🧭 The big table</h3>
      ${table(["Question", "A", "B", "Take A if…", "Start with"], [
        ["Time step ({{ch:delta-time}})", "fixed", "variable", "physics, replay, network", "<b>fixed</b> + smooth drawing"],
        ["World ({{ch:ecs}})", "objects + components", "ECS", "fewer than a few thousand things, quick changes", "<b>objects</b>"],
        ["Inheritance ({{ch:objects}})", "composition", "deep family tree", "always", "<b>composition</b>"],
        ["Logic ({{ch:scripting}})", "visual", "text code", "designers build it, small logic", "what your team can read"],
        ["Physics ({{ch:physics}})", "simulation", "cheated by hand (kinematic)", "crates, cars, ragdolls", "hero <b>by hand</b>, crates simulated"],
        ["Fast things ({{ch:collision}})", "ray / sweep", "normal check", "bullets", "<b>ray</b>"],
        ["Light ({{ch:lighting}})", "baked", "live", "nothing moves, weak device", "<b>mixed</b>"],
        ["Renderer ({{ch:pipeline}})", "forward", "deferred", "phone, VR, much glass", "engine default"],
        ["Enemy brain ({{ch:ai}})", "state machine", "behaviour tree / planner", "up to about 6 states", "<b>state machine</b>"],
        ["Network ({{ch:networking}})", "server decides", "peer to peer", "ranking, strangers, money", "<b>server</b>, or no network"],
        ["Saving ({{ch:saving}})", "text (JSON)", "binary", "small, you want to read it", "<b>text</b> + version"],
        ["Memory ({{ch:memory}})", "pool", "create anew", "many, short-lived", "only for shots, sparks, sounds"],
        ["Loading ({{ch:big-worlds}})", "loading screen", "streaming", "small levels", "<b>loading screen</b>"],
        ["Engine ({{ch:choose}})", "ready-made", "own", "you want to finish a game", "<b>ready-made</b>"],
      ])}
    </div>
    <div class="block"><h3 class="block-title">🎬 Four real cases</h3>
      ${tabs([
        { label: "🐝 10,000 bees", html: `<p><b>Plan:</b> a swarm strategy game. <b>Problem:</b> 10,000 objects with scripts = 40 ms.</p><p><b>Decision:</b> ECS or GPU particles for the bees, normal objects for the 20 buildings, <b>one</b> flow field for the way, instancing for drawing. <b>Price:</b> bees are harder to debug. <b>Lesson:</b> mix! Only the hot part has to be complicated.</p>` },
        { label: "🥊 Online duel", html: `<p><b>Plan:</b> 1 against 1, every frame counts. <b>Problem:</b> 80 ms ping feels like chewing gum.</p><p><b>Decision:</b> rollback. So everything has to be <b>deterministic</b>: fixed step, seeded random, no physics engine for the fighters. <b>Price:</b> must be planned from day one. <b>Lesson:</b> one wish (“online”) decides ten other things.</p>` },
        { label: "📱 Puzzle for Grandma", html: `<p><b>Plan:</b> 2D, phone, old devices. <b>Temptation:</b> Unreal, because of the beautiful light.</p><p><b>Decision:</b> a light 2D engine, 30 fps when nothing moves, app under 100 MB, large buttons. <b>Price:</b> no dragons. <b>Lesson:</b> the player is the measure, not the trailer.</p>` },
        { label: "🏔️ Open world with 5 people", html: `<p><b>Plan:</b> 60 km² by five people. <b>Problem:</b> filling it takes 200 years.</p><p><b>Decision:</b> 2 km², but dense. Procedural grass and stones, handmade places. Streaming from the engine. <b>Price:</b> the number in the advert is smaller. <b>Lesson:</b> content costs more than technology.</p>` },
      ])}
    </div>
    <div class="block"><h3 class="block-title">✍️ How to decide well</h3>
      ${steps([
        ["Is it a one-way door?", "Easily reversible (colour, jump height): decide in 5 minutes. Hard to reverse (engine, network, streaming): test for two weeks."],
        ["Measure instead of believing", "Small test, real numbers, real device."],
        ["Take the boring solution", "Until it has been <b>proven</b> that it isn't enough."],
        ["Write down why", "Half a page: question, options, decision, reason. In a year you'll be grateful to yourself."],
      ])}
    </div>
    ${quiz([
      { q: "Your game has 60 objects. Objects + components or ECS?", opts: ["ECS, it's faster", "Objects + components, it's simpler and more than fast enough", "Neither"], ok: 1, why: "With 60 things you'll never feel the difference. Simple wins." },
      { q: "Which decision is a one-way door?", opts: ["The colour of the hat", "Online multiplayer, yes or no", "How loud the music is"], ok: 1, why: "It reaches into every system. Decide at the start." },
    ])}
    ${recap(["“It depends” is an answer, if you can say <b>on what</b>.", "Start simple, make only the hot part complicated.", "One-way doors: test. Others: decide quickly.", "Write down the why."])}`,
  });

  GE.add({
    id: "golden-rules", part: "pro", level: 1, minutes: 6,
    title: "The golden rules", short: "Golden rules",
    tag: "Everything from this book in one treasure chest. Tick off what your game already does.",
    html: () => `
    <div class="split">
      <div>
        <p>You don't need to know everything by heart. But these rules have saved thousands of games.</p>
        <p>Tick what you already do. <span class="hl">Your ticks stay stored in this browser.</span> Half of them is already better than most first games.</p>
      </div>
      ${stage("golden-rules", "The treasure chest", "open it")}
    </div>
    <div class="grid g2">
      <div class="note yellow"><h4>🎮 Game & feel</h4>${checklist("feel", ["Fun with grey boxes first, then graphics", "Jump reacts in the same frame, with coyote time and buffer ({{ch:character}})", "Every action has a picture, a sound and a movement ({{ch:game-feel}})", "Strangers have tried it, and I kept quiet"])}</div>
      <div class="note pink"><h4>💓 Code & loop</h4>${checklist("code", ["Physics in fixed steps, movement times <code>dt</code> ({{ch:delta-time}})", "Composition instead of family trees ({{ch:objects}})", "Events instead of everybody knowing everybody ({{ch:events}})", "States instead of seven true/false switches ({{ch:state-machines}})", "Numbers as knobs in the inspector, not in the code"])}</div>
      <div class="note blue"><h4>🎨 Picture</h4>${checklist("picture", ["Textures with mipmaps, compressed ({{ch:materials}})", "Same things drawn in one go ({{ch:gpu}})", "Few lamps with shadows", "Shaders compiled in advance, no jerks", "Post effects like salt: a pinch"])}</div>
      <div class="note green"><h4>🚀 Speed</h4>${checklist("speed", ["Measured before optimising ({{ch:performance}})", "Tested on the weakest device", "No rubbish per frame, pools for shots ({{ch:memory}})", "Grid or tree instead of everybody against everybody ({{ch:space}})", "Frame-time spikes hunted, not just the average"])}</div>
      <div class="note orange"><h4>🛠️ Workshop</h4>${checklist("workshop", ["Everything in Git, big files in LFS, backup elsewhere", "One click (or a robot) builds the game ({{ch:ship}})", "Debug drawing and cheat keys exist ({{ch:debugging}})", "Names & folders tidy, licences noted ({{ch:assets}})", "Engine version fixed, upgrade only on purpose"])}</div>
      <div class="note purple"><h4>🤝 Players</h4>${checklist("players", ["Save files with version and safety copy ({{ch:saving}})", "Server decides online ({{ch:networking}})", "Keys changeable, subtitles, large text, less shaking ({{ch:fair-play}})", "No tricks with money", "Pause works. Always."])}</div>
    </div>
    <div class="block"><h3 class="block-title">🕳️ The ten classic beginner traps</h3>
      ${table(["Trap", "Instead"], [
        ["Dream game first", "ten tiny games, then the dream"],
        ["Programming the engine instead of the game", "{{ch:build-own}}: build only what you need today"],
        ["Watching tutorials for months", "after each video: change something without help"],
        ["Graphics before fun", "grey boxes"],
        ["One giant script with 3,000 lines", "small components"],
        ["Forgot <code>dt</code>", "everything that moves times <code>dt</code>"],
        ["No backup", "Git from minute one"],
        ["“I'll optimise everything now”", "measure first"],
        ["Adding network later", "decide at the start"],
        ["Never finishing", "finish small things. Finishing is a skill, and you can practise it"],
      ])}
    </div>
    ${recap(["Fun first. Measure second. Polish third.", "Simple solutions until proven otherwise.", "Small and finished beats big and dreamt."])}`,
  });

  GE.add({
    id: "next", part: "pro", level: 1, minutes: 8,
    title: "What comes next?", short: "The future & you",
    tag: "For engines: pictures that are dreamt. For you: your first own game.",
    html: () => `
    <div class="split">
      <div>
        <p>You've made it through eight worlds! You know more about engines now than most people who play every day.</p>
        <p>Two looks ahead: <span class="hl">where are the engines going, and where are you going?</span></p>
      </div>
      ${stage("next", "The road goes on", "look through the telescope")}
    </div>
    <div class="block"><h3 class="block-title">🔭 Where engines are going (December 2026)</h3>
      ${flips([
        { e: "🎨", t: "Guessed pixels", c: "var(--n-purple)", back: "<p>With modern upscaling up to 23 of 24 pixels are invented by a neural network. Since autumn 2026 (DLSS 5) it also retouches light and material. The argument about “is that still the artist's picture?” is in full swing.</p>" },
        { e: "☀️", t: "Real light everywhere", c: "var(--n-yellow)", back: "<p>Path tracing is moving from tech demo to normal game. Even Bevy has an experimental ray-traced renderer (Solari).</p>" },
        { e: "🌍", t: "World models", c: "var(--n-blue)", back: "<p>AI that dreams a playable world from a sentence, without an engine. Google's Genie 3: 720p, 24 pictures per second, for a few minutes. Fascinating! But it forgets, can't be edited exactly, and rules aren't reliable. More a sketch pad than an engine, so far.</p>" },
        { e: "🏔️", t: "Unreal Engine 6", c: "var(--n-pink)", back: "<p>Early access planned for the end of 2027. New language (Verse) and a new scene graph. Games from UE5 and Fortnite's world are supposed to grow together.</p>" },
        { e: "🎲", t: "Unity changes its heart", c: "var(--n-green)", back: "<p>The old Mono is being replaced by modern .NET (CoreCLR): faster C#, shorter waiting.</p>" },
        { e: "🤖", t: "AI as a helper", c: "var(--n-orange)", back: "<p>Writes scripts, finds bugs, suggests textures, plays test rounds. It speeds up those who understand what they're doing. Lucky you: you do now.</p>" },
      ])}
      <p class="muted">Plans change. Ask again in a year.</p>
    </div>
    <div class="block"><h3 class="block-title">🎒 Your first ten weeks</h3>
      <div class="timeline">
        ${[["Week 1", "Change Starfrog ({{ch:project}}). Do five missions."], ["Week 2", "Install Godot or Unity. Do the official “first game” tutorial."], ["Week 3", "Build <b>Pong</b> without a tutorial. It'll be hard. That's how it should be."], ["Week 4", "A <b>jumping game</b> with three levels. Coyote time!"], ["Week 5-6", "A <b>tiny shooter</b>: pools, waves, highscore, sounds, juice."], ["Week 7", "Take part in a <b>game jam</b> (itch.io). 48 hours, one topic, lots of laughs."], ["Week 8-9", "Your own idea. In three sentences. If it needs more, it's too big."], ["Week 10", "Menu, ending, upload to itch.io. Send the link to five people. <b>You're a game maker.</b>"]].map(([a, b]) => `<div><b>${a}</b><span>${b}</span></div>`).join("")}
      </div>
    </div>
    <div class="block"><h3 class="block-title">👷 What jobs are there?</h3>
      ${term([
        ["🎮 Gameplay programmer", "makes the frog jump. Maths a little, feeling a lot.", "var(--n-green)"],
        ["⚙️ Engine programmer", "memory, threads, platforms. C++ or Rust.", "var(--n-orange)"],
        ["🖌️ Graphics programmer", "shaders, light, GPU. Much linear algebra.", "var(--n-purple)"],
        ["🧰 Tools programmer", "builds the workshop. Loved by everybody in the team.", "var(--n-teal)"],
        ["🧑‍🎨 Technical artist", "half painter, half programmer. Very sought-after.", "var(--n-pink)"],
        ["📐 Game & level designer", "rules, levels, excitement. Lives in the editor.", "var(--n-yellow)"],
        ["🔊 Sound designer", "hits cabbage for a living.", "var(--n-blue)"],
        ["🕵️ Tester / QA", "finds out how to get through the wall.", "var(--n-red)"],
      ])}
      <p>And outside games: films, architecture, cars, medicine, robots ({{ch:beyond}}).</p>
    </div>
    <div class="block"><h3 class="block-title">🔗 Good places</h3>
      ${table(["Where", "For what"], [
        [`<a href="https://docs.godotengine.org/en/stable/getting_started/first_2d_game/index.html" target="_blank" rel="noopener">Godot: your first 2D game</a>`, "the friendliest start"],
        [`<a href="https://learn.unity.com/" target="_blank" rel="noopener">Unity Learn</a>`, "free courses, step by step"],
        [`<a href="https://dev.epicgames.com/community/" target="_blank" rel="noopener">Epic Developer Community</a>`, "Unreal courses and docs"],
        [`<a href="https://itch.io/jams" target="_blank" rel="noopener">itch.io jams</a>`, "there's always one running"],
        [`<a href="https://gameprogrammingpatterns.com/" target="_blank" rel="noopener">Game Programming Patterns</a>`, "the nicest book about game code, free online"],
        [`<a href="https://thebookofshaders.com/" target="_blank" rel="noopener">The Book of Shaders</a>`, "paint with maths"],
        [`<a href="https://gdcvault.com/free" target="_blank" rel="noopener">GDC Vault</a>`, "talks by the people who made the big ones"],
      ])}
    </div>
    <div class="note yellow"><h4>🐸 A letter from Hopps</h4><p class="hand" style="font-size:1.25em">Dear you, on page one I was just a drawing. You gave me legs, gravity, a heartbeat, a voice, enemies and friends. There are thousands more heroes lying in drawers who can't move yet. I think you know what to do. Ribbit! 🌟</p></div>
    <p>Still energy left? The <a href="#/big-quiz">final boss quiz</a> is waiting. Or keep the <a href="#/cheatsheet">cheat sheet</a> open next to your engine.</p>
    ${recap(["Engines: more AI, more real light, new languages.", "The basics in this book stay the same: loop, world, picture, rules.", "Small games, finished, shown to people.", "Ribbit."])}`,
  });
})();
