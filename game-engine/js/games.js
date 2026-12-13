/* Example games for Tadpole (js/tadpole.js). GE.EX.<id> = { name, keys, pad: 2|4|0, fire, tip, code } */
(function () {
  const E = (GE.EX = {}), d = (s) => { const l = s.raw[0].replace(/^\s*\n|\s+$/g, "").split("\n"), i = Math.min(...l.filter((x) => x.trim()).map((x) => x.match(/^ */)[0].length)); return l.map((x) => x.slice(i)).join("\n"); };
  const ex = (id, name, o) => (code) => (E[id] = { name, pad: 2, ...o, code: d(code) });

  ex("hello", "👋 Hello, frog", { keys: "arrow keys", pad: 4, tip: "Try it: change <code>90</code> to <code>400</code>. Then turn <code>\"frog\"</code> into <code>\"ghost\"</code>, <code>\"panda\"</code> or <code>\"ship\"</code>." })`
    sky("#7fc4ff", "#e2f7ff");

    // one thing in the world
    const frog = add("frog", 160, 90);
    const speed = 90;             // pixels per second

    // this runs 60 times every second
    update((dt) => {
      if (key("left"))  { frog.x -= speed * dt; frog.flip = true; }
      if (key("right")) { frog.x += speed * dt; frog.flip = false; }
      if (key("up"))    frog.y -= speed * dt;
      if (key("down"))  frog.y += speed * dt;
    });
  `;

  ex("catch", "⭐ Catch the stars", { keys: "◀ ▶ arrow keys", tip: "Make it yours: more stars (<code>every(0.8</code> → <code>every(0.2</code>), a faster frog, or rocks that you must <b>not</b> catch." })`
    sky("#1b1464", "#7a3ffc");
    let score = 0, lives = 3;
    const frog = add("frog", 160, 160, { scale: 1.3 });

    // a new star falls every 0.8 seconds
    every(0.8, () => add("star", rand(15, 305), -10, { vy: rand(50, 110), spin: 2 }));

    update((dt) => {
      if (key("left"))  { frog.x -= 170 * dt; frog.flip = true; }
      if (key("right")) { frog.x += 170 * dt; frog.flip = false; }
      frog.x = clamp(frog.x, 12, 308);

      for (const s of all("star")) {
        if (s.y > 185) {                 // missed it!
          s.die(); lives--; sound("hurt"); shake(5);
          if (lives === 0) lose("Score: " + score);
        }
      }
      hud("Stars " + score + "   Lives " + lives);
    });

    hit(frog, "star", (f, s) => {
      s.die(); score++; sound("coin");
      burst(s.x, s.y, "#ffd21f", 10);
    });
  `;

  ex("bounce", "🏀 Bouncy balls", { keys: "tap to drop a ball", pad: 0, tip: "Two numbers make the whole feeling: <code>bounce</code> (0 = mud, 1 = never stops) and <code>world.gravity</code>. Try <code>-200</code>!" })`
    sky("#ffe9a8", "#ffb3d1");
    world.gravity = 500;
    map(["B..................B", "B..................B", "B..................B", "B..................B",
         "B....==......BB....B", "B..................B", "B..........BBB.....B", "B..BBB.............B",
         "B..................B", "B..................B", "BBBBBBBBBBBBBBBBBBBB"]);

    const colors = ["#ff3d8b", "#3a7bff", "#22c983", "#ffab1f", "#8a3ffc"];

    function drop(x, y) {
      const size = rand(8, 18);
      add("ball", x, y, {
        w: size, h: size, color: pick(colors),
        vx: rand(-90, 90),
        body: true,        // bumps into walls
        gravity: 1,        // feels the world's gravity
        bounce: 0.8,       // keeps 80% of its speed
      });
      sound("bounce");
    }

    for (let i = 0; i < 8; i++) drop(rand(40, 280), 30);
    update(() => { if (mouse.pressed) drop(mouse.x, mouse.y); });
  `;

  ex("loop", "💓 See the loop", { keys: "just watch, then press ⏭", pad: 0, tip: "Pause, then press <b>⏭ 1 frame</b> again and again: every press is one lap of the loop. 60 presses = one second of game." })`
    sky("#12093a", "#3a1a7a");
    let laps = 0;
    const frog = add("frog", 20, 120);

    update((dt) => {              // one lap
      laps++;
      frog.x += 60 * dt;          // 60 pixels per second = 1 pixel per lap
      if (frog.x > 310) frog.x = 10;
      frog.y = 120 - Math.abs(Math.sin(laps / 10)) * 30;
    });

    draw((g) => {
      const a = laps / 60 * Math.PI * 2;
      g.strokeStyle = "#5ee7ff"; g.lineWidth = 4;
      g.beginPath(); g.arc(160, 55, 34, 0, 7); g.stroke();
      g.fillStyle = "#ffd21f";
      g.beginPath(); g.arc(160 + Math.sin(a) * 34, 55 - Math.cos(a) * 34, 6, 0, 7); g.fill();
      g.fillStyle = "#fff"; g.textAlign = "center"; g.font = "16px 'Pixelify Sans'";
      g.fillText(laps, 160, 60);
    });
    hud("laps of the loop");
  `;

  ex("parts", "🧩 Built from parts", { keys: "just watch", pad: 0, tip: "Same slime, different components. Delete <code>wobble(b)</code>, or give <code>c</code> all three. That's composition ({{ch:objects}})." })`
    sky("#b8f5c8", "#fff3c4");
    map(["....................", "....................", "....................", "....................",
         "....................", "....................", "....................", "....................",
         "....................", "####################", "####################"]);

    // Little components: each one adds ONE skill to any thing
    const falls  = (e) => { e.body = true; e.gravity = 1; };
    const hops   = (e) => { every(1, () => { if (e.ground) e.vy = -220; }); };
    const wobble = (e) => { update(() => { e.sx = 1 + Math.sin(world.time * 8) * 0.2; e.sy = 2 - e.sx; }); };
    const walks  = (e, v) => { e.vx = v; update(() => { if (e.x > 300) e.vx = -v; if (e.x < 20) e.vx = v; e.flip = e.vx < 0; }); };

    const a = add("slime", 60, 60);   falls(a);
    const b = add("slime", 150, 60);  falls(b); wobble(b);
    const c = add("slime", 240, 60);  falls(c); hops(c);
    const d = add("frog", 30, 60);    falls(d); walks(d, 60); hops(d);

    label("falls", 60, 110); label("+ wobble", 150, 110); label("+ hops", 240, 110);
  `;

  ex("platform", "🏃 Jump & run", { keys: "◀ ▶ and space", tip: "Draw your own level: <code>#</code> ground, <code>=</code> plank you can jump through, <code>*</code> star, <code>^</code> spikes, <code>s</code> slime, <code>F</code> flag." })`
    sky("#6fb4ff", "#e6f8ff");
    world.gravity = 900;
    let stars = 0;

    const level = map([
      "....................................................",
      "....................................................",
      "....................................................",
      "............*.*.....................*...............",
      "...........=====..........*........===......*.*.....",
      "......................*..===..................=......",
      "........*.......##............==..........====......",
      "......###......###..*......*............*...........",
      "..............####.....s.###.....s...####......s..F.",
      "##########..#######################..###############",
      "##########^^#######################^^###############",
    ], { s: (x, y) => add("slime", x, y, { body: true, gravity: 1, vx: 30 }), F: (x, y) => add("flag", x, y) });

    const frog = add("frog", 30, 120, { body: true, gravity: 1, z: 1 });
    camera.follow(frog);

    update((dt) => {
      frog.vx = 0;
      if (key("left"))  { frog.vx = -110; frog.flip = true; }
      if (key("right")) { frog.vx = 110;  frog.flip = false; }
      if (pressed("jump") && frog.ground) { frog.vy = -330; sound("jump"); }
      frog.look = frog.ground ? "frog" : "frogjump";

      for (const s of all("slime")) if (s.wall) { s.vx = -s.wall * 30; }
      if (frog.y > 200) lose("Splash!");
      hud("Stars " + stars);
    });

    hit(frog, "star", (f, s) => { s.die(); stars++; sound("coin"); burst(s.x, s.y); });
    hit(frog, "spike", () => lose("Ouch!"));
    hit(frog, "flag", () => win("You did it!"));
    hit(frog, "slime", (f, s) => {
      if (f.vy > 40) { s.die(); f.vy = -260; sound("boom"); burst(s.x, s.y, "#8a3ffc", 16); }
      else lose("Slimed!");
    });
  `;

  ex("space", "🚀 Space rocks", { keys: "arrows + X to fire", pad: 4, fire: true, tip: "Bullets, rocks and the ship never know about each other. The <code>hit</code> rules do all the matchmaking ({{ch:events}})." })`
    sky("#05031a", "#1c0f4a");
    let score = 0;
    const stars = Array.from({ length: 60 }, () => ({ x: rand(320), y: rand(180), s: rand(0.3, 1.6) }));
    back((g) => { g.fillStyle = "#fff"; for (const s of stars) { s.y = (s.y + s.s * 0.6) % 180; g.fillRect(s.x, s.y, s.s, s.s); } });

    const ship = add("ship", 160, 150, { drag: 6 });

    every(0.6, () => add("rock", rand(10, 310), -12, { vx: rand(-20, 20), vy: rand(40, 90) + score, spin: rand(-3, 3), scale: rand(0.8, 1.6) }));
    let wait = 0;

    update((dt) => {
      const push = 900 * dt;
      if (key("left"))  ship.vx -= push;
      if (key("right")) ship.vx += push;
      if (key("up"))    ship.vy -= push;
      if (key("down"))  ship.vy += push;
      ship.x = clamp(ship.x, 8, 312); ship.y = clamp(ship.y, 8, 172);

      wait -= dt;
      if ((key("fire") || key("jump")) && wait <= 0) {
        add("shot", ship.x, ship.y - 10, { vy: -260 }); sound("shoot"); wait = 0.18;
      }
      for (const e of all()) if (e.y > 200 || e.y < -20) e.die();     // clean up!
      hud("Score " + score);
    });

    hit("shot", "rock", (s, r) => { s.die(); r.die(); score++; sound("boom"); burst(r.x, r.y, ["#ffab1f", "#fff", "#8a8cb0"], 16); shake(4); });
    hit(ship, "rock", () => { burst(ship.x, ship.y, "#ff3d5e", 40, 160); shake(12); ship.hidden = true; lose("Score: " + score); });
  `;

  ex("flappy", "🐤 Flappy", { keys: "space or tap", tip: "The bird never moves forward! The pipes come to it. Classic trick: move the world, not the hero." })`
    sky("#5ee7ff", "#d9fff2");
    world.gravity = 700;
    let score = 0;
    const bird = add("bird", 80, 80, { gravity: 1, z: 2 });

    every(1.5, () => {
      const gap = rand(45, 125);
      add("box", 340, gap - 125, { tag: "pipe", w: 26, h: 200, vx: -90, color: "#22c983" });
      add("box", 340, gap + 125, { tag: "pipe", w: 26, h: 200, vx: -90, color: "#22c983" });
      after(2.9, () => { score++; sound("coin"); });
    });

    update(() => {
      if (pressed("jump") || mouse.pressed) { bird.vy = -210; sound("jump"); bird.sy = 1.3; }
      bird.sy = lerp(bird.sy, 1, 0.15);
      bird.angle = clamp(bird.vy / 400, -0.5, 1.2);
      if (bird.y > 185 || bird.y < -10) lose("Score: " + score);
      for (const p of all("pipe")) if (p.x < -20) p.die();
      hud(String(score));
    });
    hit(bird, "pipe", () => { shake(8); sound("boom"); lose("Score: " + score); });
  `;

  ex("snake", "🐍 Snake", { keys: "arrow keys", pad: 4, tip: "No physics at all. A snake is just a <b>list of squares</b>: add one at the head, drop one at the tail." })`
    sky("#14203a", "#1f3a4a");
    const N = 10;                       // size of a square
    let body = [[8, 9], [7, 9], [6, 9]], dir = [1, 0], want = [1, 0], food = [20, 9], score = 0;

    update(() => {
      if (key("left")  && dir[0] !== 1)  want = [-1, 0];
      if (key("right") && dir[0] !== -1) want = [1, 0];
      if (key("up")    && dir[1] !== 1)  want = [0, -1];
      if (key("down")  && dir[1] !== -1) want = [0, 1];
    });

    every(0.11, () => {                 // the snake thinks 9 times a second
      dir = want;
      const head = [body[0][0] + dir[0], body[0][1] + dir[1]];
      const crash = head[0] < 0 || head[1] < 0 || head[0] > 31 || head[1] > 17 || body.some((b) => b[0] === head[0] && b[1] === head[1]);
      if (crash) { shake(8); return lose("Length: " + body.length); }
      body.unshift(head);
      if (head[0] === food[0] && head[1] === food[1]) {
        score++; sound("coin"); burst(food[0] * N + 5, food[1] * N + 5, "#ff3d5e");
        food = [Math.floor(rand(32)), Math.floor(rand(18))];
      } else body.pop();
      hud("Apples " + score);
    });

    draw((g) => {
      body.forEach((b, i) => { g.fillStyle = i ? (i % 2 ? "#57d94a" : "#7cea66") : "#ffd21f"; g.fillRect(b[0] * N + 1, b[1] * N + 1, N - 2, N - 2); });
      g.fillStyle = "#ff3d5e"; g.fillRect(food[0] * N + 2, food[1] * N + 2, N - 4, N - 4);
    });
  `;

  ex("pong", "🏓 Pong", { keys: "▲ ▼ arrow keys", pad: 4, tip: "The computer player is one line: “move towards the ball, but not too fast”. Raise <code>70</code> and it becomes unbeatable." })`
    sky("#0d0a24", "#1d1b45");
    let you = 0, cpu = 0;
    const L = add("box", 14, 90, { w: 6, h: 36, color: "#5ee7ff" });
    const R = add("box", 306, 90, { w: 6, h: 36, color: "#ff7ac0" });
    const ball = add("ball", 160, 90, { w: 8, h: 8, color: "#ffd21f", vx: -120, vy: 50 });

    function serve(dir) { ball.x = 160; ball.y = 90; ball.vx = 120 * dir; ball.vy = rand(-70, 70); }

    update((dt) => {
      if (key("up")) L.y -= 150 * dt;
      if (key("down")) L.y += 150 * dt;
      L.y = clamp(L.y, 18, 162);
      R.y += clamp(ball.y - R.y, -70 * dt, 70 * dt);          // the whole "AI"

      if (ball.y < 5 || ball.y > 175) { ball.vy *= -1; ball.y = clamp(ball.y, 5, 175); sound("blip"); }
      if (ball.x < 0)   { cpu++; sound("hurt"); serve(1); }
      if (ball.x > 320) { you++; sound("coin"); serve(-1); }
      hud("You " + you + "   Computer " + cpu);
      if (you === 5) win(); if (cpu === 5) lose();
    });

    hit(ball, "box", (b, p) => {
      b.vx = -b.vx * 1.06;                       // faster every time
      b.vy = (b.y - p.y) * 6;                    // the edge gives spin
      b.x = p.x + Math.sign(b.vx) * 9; sound("bounce");
    });
    draw((g) => { g.fillStyle = "rgba(255,255,255,.25)"; for (let y = 4; y < 180; y += 12) g.fillRect(159, y, 2, 6); });
  `;

  ex("maze", "👻 Ghost maze", { keys: "arrow keys", pad: 4, tip: "The ghosts only use “walk towards the frog if you can see a free way”. For really clever ghosts you need {{ch:pathfinding}}." })`
    sky("#2a1160", "#4a1f7a"); world.gravity = 0;
    const M = map([
      "BBBBBBBBBBBBBBBBBBBB", "B*....*..B....*...*B", "B.BB.BBB...BBB.BB..B", "B.B....B.*.B....B..B",
      "B...BB...BB...B...*B", "B*B....B....B..B.B.B", "B.B.BB.B.BB.BB.B.B.B", "B......*......*....B",
      "B.BB.BBB.BB.BBB.BB.B", "B*......*.....*...*B", "BBBBBBBBBBBBBBBBBBBB"]);
    const frog = add("frog", 168, 120, { body: true, scale: 0.8, w: 10, h: 10 });
    const ghosts = [add("ghost", 24, 24), add("ghost", 296, 24)];
    let left = all("star").length;

    update((dt) => {
      frog.vx = ((key("right") ? 1 : 0) - (key("left") ? 1 : 0)) * 80;
      frog.vy = ((key("down") ? 1 : 0) - (key("up") ? 1 : 0)) * 80;
      for (const g of ghosts) {               // ghosts float through walls, slowly
        const a = angleTo(g, frog);
        g.vx = Math.cos(a) * 26; g.vy = Math.sin(a) * 26;
        g.flip = g.vx < 0; g.sy = 1 + Math.sin(world.time * 6) * 0.08;
        if (dist(g, frog) < 60 && !g.bubbleT) g.say("Boo!", 1);
      }
      hud("Stars left " + left);
    });
    hit(frog, "star", (f, s) => { s.die(); left--; sound("coin"); burst(s.x, s.y); if (!left) win(); });
    hit(frog, "ghost", () => { sound("hurt"); shake(8); lose("Caught!"); });
  `;

  ex("sparks", "🎆 Fireworks", { keys: "tap anywhere", pad: 0, tip: "A particle is nothing but a square with a speed and a short life. Hundreds of them are magic ({{ch:particles}})." })`
    sky("#05031a", "#2a1160");
    const colors = ["#ff3d8b", "#ffd21f", "#5ee7ff", "#57d94a", "#ff8a1f", "#bb9dff"];

    function rocket(x) {
      const r = add("shot", x, 185, { vy: rand(-230, -170) });
      r.update = () => {
        burst(r.x, r.y + 4, "#ffab1f", 1, 10);            // trail
        if (r.age > 0.65) { r.die(); bang(r.x, r.y); }
      };
    }
    function bang(x, y) {
      const c = pick(colors);
      burst(x, y, [c, "#fff", c], 46, 130);
      sound("boom"); shake(2); flash("#443388");
    }
    every(0.9, () => rocket(rand(40, 280)));
    update(() => { if (mouse.pressed) bang(mouse.x, mouse.y); });
  `;

  ex("starfrog", "🐸 Starfrog", { keys: "◀ ▶ and space (hold = higher)", fire: false, tip: "All the skills of this book in about 100 lines. Change a level, invent a fourth one, or make the slimes faster." })`
    // ===== STARFROG, the finished game =====
    const LEVELS = [[
      "..............................................",
      "..............................................",
      "...........................*..................",
      "..............*...........===.................",
      ".............===....*..............*..........",
      ".....*..............==...........====.....*...",
      "....===..................s....................",
      "..................*...#####...*........s....F.",
      "P........s.......###..#####..###...###########",
      "###########..#####################.###########",
      "###########^^#####################^###########",
    ], [
      ".................................................",
      "..................*..............................",
      ".................===......*..........*...........",
      ".......*.................===........===......*...",
      "......===....==................=..............=..",
      "..............................................F..",
      "...==........*......s....*.........s..*......====",
      "..........#######..####.....==..#######....===...",
      "P....s....#######^^####^^.......#######..........",
      "#########.#############################^^########",
      "#########^#############################^^########",
    ], [
      "......................*..........................",
      ".....................===.........*...............",
      "................=...........=...===..............",
      "...........*..............................*......",
      "..........===.........s..............=...===.....",
      "......=.............#####......s..............*..",
      "............*..s....#####.....####..............F",
      "...=......########..#####..*..####..==.....######",
      "P.........########..#####.....####.........######",
      "######....########^^#####^^^^^####^^^^^^^^^######",
      "######^^^^########^^#####^^^^^####^^^^^^^^^######",
    ]];
    let level = 0, stars = 0, hearts = 3, coins0 = 0;
    const SKIES = [["#6fb4ff", "#e6f8ff"], ["#ff9a6a", "#ffe0a8"], ["#1b1464", "#8a3ffc"]];

    scene("title", () => {
      sky("#1b1464", "#8a3ffc"); world.gravity = 300;
      for (let i = 0; i < 14; i++) add("star", rand(320), rand(150), { spin: rand(-1, 1), scale: rand(0.5, 1), alpha: 0.7 });
      label("STARFROG", 160, 60, { size: 34, color: "#ffe14a" });
      label("press jump", 160, 135, { size: 12 });
      label("best: " + load("best", 0) + " stars", 160, 155, { size: 9 });
      const f = add("frog", 160, 100, { scale: 2 });
      update(() => { f.sy = 1 + Math.sin(world.time * 5) * 0.08; if (pressed("jump") || mouse.pressed) { level = stars = 0; hearts = 3; go("play"); } });
    });

    scene("play", () => {
      sky(...SKIES[level]); world.gravity = 900; coins0 = stars;
      let start = { x: 20, y: 120 };
      const M = map(LEVELS[level], {
        P: (x, y) => { start = { x, y }; }, F: (x, y) => add("flag", x, y + 2),
        s: (x, y) => add("slime", x, y, { body: true, gravity: 1, vx: 28 }),
      });
      back((g, c) => {                                  // far hills move slower: parallax
        g.fillStyle = "rgba(255,255,255,.35)";
        for (let i = 0; i < 9; i++) { const x = i * 70 - (c.x * 0.3) % 70; g.beginPath(); g.arc(x, 185, 42 + (i % 3) * 12, 0, 7); g.fill(); }
      });
      const frog = add("frog", start.x, start.y, { body: true, gravity: 1, z: 2 });
      camera.follow(frog);
      let late = 0, early = 0, safe = 0, wasGround = true;

      update((dt) => {
        // run: speed up and slow down smoothly
        const want = ((key("right") ? 1 : 0) - (key("left") ? 1 : 0)) * 125;
        frog.vx = lerp(frog.vx, want, frog.ground ? 0.25 : 0.1);
        if (want) frog.flip = want < 0;

        // jump: forgiving at the edge (late) and just before landing (early)
        late = frog.ground ? 0.1 : late - dt;
        early = pressed("jump") ? 0.12 : early - dt;
        if (early > 0 && late > 0) { frog.vy = -345; late = early = 0; sound("jump"); frog.sx = 0.75; frog.sy = 1.3; burst(frog.x, frog.y + 6, "#fff", 6, 40); }
        if (released("jump") && frog.vy < -120) frog.vy *= 0.45;       // short tap = small hop

        // squash when landing
        if (frog.ground && !wasGround) { frog.sx = 1.3; frog.sy = 0.7; sound("step"); }
        wasGround = frog.ground;
        frog.sx = lerp(frog.sx, 1, 0.18); frog.sy = lerp(frog.sy, 1, 0.18);
        frog.look = frog.ground ? "frog" : "frogjump";

        // slimes turn round at walls and at edges
        for (const s of all("slime")) {
          if (s.wall) { s.vx = -s.wall * 28; }
          else if (s.ground && M.at(s.x + Math.sign(s.vx) * 8, s.y + 12) !== "#") s.vx *= -1;
          s.sy = 1 + Math.sin(world.time * 9 + s.id) * 0.1;
        }
        for (const s of all("star")) s.angle = Math.sin(world.time * 3 + s.x) * 0.3;

        safe -= dt; frog.alpha = safe > 0 && Math.sin(world.time * 40) > 0 ? 0.3 : 1;
        if (frog.y > 190) ouch(true);
        hud("Level " + (level + 1) + "   Stars " + stars + "   Hearts " + hearts);
      });

      function ouch(fell) {
        if (safe > 0 && !fell) return;
        hearts--; sound("hurt"); shake(8); freeze(0.08); flash("#ff3d5e"); safe = 1.2;
        if (hearts <= 0) { save("best", Math.max(stars, load("best", 0))); level = 0; stars = 0; hearts = 3; return lose(); }
        if (fell) { frog.x = start.x; frog.y = start.y - 20; frog.vx = frog.vy = 0; } else { frog.vy = -220; }
      }
      hit(frog, "star", (f, s) => { s.die(); stars++; sound("coin"); burst(s.x, s.y, ["#ffd21f", "#fff"], 14); });
      hit(frog, "spike", () => ouch(false));
      hit(frog, "slime", (f, s) => {
        if (f.vy > 40) { s.die(); f.vy = -270; freeze(0.05); shake(4); sound("boom"); burst(s.x, s.y, "#8a3ffc", 18); }
        else ouch(false);
      });
      hit(frog, "flag", () => {
        sound("win"); level++;
        if (level >= LEVELS.length) { save("best", Math.max(stars, load("best", 0))); const n = stars; level = 0; go("end"); label(n + " stars are back in the sky!", 160, 120, { size: 12 }); }
        else go("play");
      });
    });

    scene("end", () => {
      sky("#1b1464", "#8a3ffc");
      label("THANK YOU!", 160, 50, { size: 28, color: "#ffe14a" });
      add("frog", 140, 90, { scale: 1.6 }); add("panda", 182, 90, { scale: 1.6 });
      every(0.4, () => { burst(rand(30, 290), rand(20, 100), pick(["#ffd21f", "#ff7ac0", "#5ee7ff"]), 26, 100); });
      after(1, () => update(() => { if (pressed("jump") || mouse.pressed) go("title"); }));
    });

    go("title");
  `;
})();
