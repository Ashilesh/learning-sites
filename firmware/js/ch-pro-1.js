/* Part 8 · Pro skills, first half — optimise, architecture, production, fleet, law */
(function () {
  const { stage, eli5, flips, table, quiz, recap, term, comic, flow, sketch, steps, seq, dodont, lab, board, stepper, deeper, bars, cells, tabs } = FW;

  FW.add({
    id: "optimise", part: "pro", level: 4, minutes: 11,
    title: "Small, fast & cheap",
    tag: "One million lamps × 10 cents for the bigger chip = 100,000 euros. Suddenly 2 KB matter.",
    html: () => `
    <div class="split">
      <div>
        <p>The chip with 64 KB costs a few cents less than the one with 128 KB. For one lamp, who cares. For a million lamps, that's a house.</p>
        <p>But careful! The most famous rule in this craft is: <span class="hl">first make it right, then measure, and only then make it fast</span>. Because the slow spot is nearly never where you think it is.</p>
      </div>
      ${stage("optimise", "Packing the suitcase", "press a button")}
    </div>
    ${eli5(`<p>Packing for a holiday with a small suitcase. First you take out what you <b>don't need at all</b> (three umbrellas). Then you <b>roll</b> the T-shirts. Only at the very end do you saw off the toothbrush handle. Most people start with the toothbrush.</p>`, "🧳")}
    <div class="block"><h3 class="block-title">🧪 Make it fit</h3>
      ${lab("fit", "Fit the flash!", "Lumi needs 92 KB, the chip has 64 KB. Find the savings, and watch what they cost.")}
    </div>
    <div class="block"><h3 class="block-title">🔍 Measure first</h3>
      <div class="grid g2">
        <div>${code({ lang: "sh", title: "what's eating my flash?", out: "   text    data     bss\n  91844    1204   14200\n\n  18432  _dtoa_r          ← printf with %f !\n   9216  font_large\n   4096  sine_table" })`
          arm-none-eabi-size lumi.elf
          arm-none-eabi-nm --size-sort -r lumi.elf | head
        `}</div>
        <div>${code({ title: "how many cycles does it take?" })`
          DWT->CYCCNT = 0;            // cycle counter (Cortex-M3 and up)
          render_frame();
          uint32_t used = DWT->CYCCNT;
          log("frame: %lu cycles", used);
        `}<p>Or: set a pin high before, low after, and measure with a logic analyser. Works on every chip.</p></div>
      </div>
    </div>
    <div class="block"><h3 class="block-title">🎚️ What the compiler does for free</h3>
      ${table(["Switch", "Meaning"], [
        ["<code>-O0</code>", "do everything literally. Big, slow, easy to debug"],
        ["<code>-Og</code>", "a bit tidier, still good for debugging"],
        ["<code>-O2</code>", "fast"],
        ["<code>-Os</code> / <code>-Oz</code>", "small. <b>The usual choice for firmware</b>"],
        ["<code>-ffunction-sections</code> + <code>--gc-sections</code>", "throw away functions nobody calls"],
        ["<code>-flto</code>", "look at the whole program at once when linking: often 5–15 % smaller"],
      ])}
    </div>
    <div class="block"><h3 class="block-title">🍕 Numbers without a decimal point</h3>
      <p>Many small chips have no calculator for decimals (FPU). Each <code>float</code> is done laboriously in software. The trick: <b>calculate in smaller units</b>. Not 23.5 degrees, but 235 tenths. Not € 1.99, but 199 cents.</p>
      <div class="vs">
        ${code({ title: "🐌 float, no FPU: ~100 cycles" })`
          float t = raw * 0.0806f;
          if (t > 23.5f) fan_on();
        `}
        <div class="mid">vs</div>
        ${code({ title: "🐇 integers: ~3 cycles" })`
          int32_t t10 = (raw * 825) >> 10;  // tenths
          if (t10 > 235) fan_on();
        `}
      </div>
    </div>
    <div class="block"><h3 class="block-title">🪄 Tricks that really help</h3>
      ${flips([
        { e: "📋", t: "Look it up", c: "var(--n-yellow)", back: "<p>Don't calculate a sine 1,000 times a second: put 256 values in a <code>const</code> table. Flash for time.</p>" },
        { e: "🚪", t: "Do less", c: "var(--n-green)", back: "<p>Only redraw what has changed. Only send when the value has moved. The fastest code is the code that doesn't run.</p>" },
        { e: "🧺", t: "Let hardware do it", c: "var(--n-blue)", back: "<p>PWM, CRC, AES, DMA, capture: there's a machine for it in the chip. Free of charge, and running beside the CPU.</p>" },
        { e: "📦", t: "Pack structs", c: "var(--n-pink)", back: "<p>Big members first, small ones last. Otherwise there are <b>holes</b> (padding). 24 bytes become 16 just by sorting.</p>" },
        { e: "🔥", t: "Hot code in RAM", c: "var(--n-orange)", back: "<p>Flash is often slower than the CPU. Put the one critical function into RAM.</p>" },
        { e: "🗑️", t: "Cut features", c: "var(--n-purple)", back: "<p>The most powerful trick of all. Ask: does anybody use this? Be brave.</p>" },
      ])}
    </div>
    ${quiz([
      { q: "Your program is too slow. First step?", opts: ["Rewrite everything in assembly", "Measure where the time goes", "Buy a faster chip"], ok: 1, why: "Usually 90 % of the time is spent in 10 % of the code. Find those 10 %." },
      { q: "<code>printf(\"%f\")</code> adds 15 KB. Best idea?", opts: ["Print tenths as whole numbers", "Use a bigger chip", "Shorter text"], ok: 0, why: "<code>printf(\"%d.%d\", t/10, t%10)</code>. (Mind negative numbers!)" },
      { q: "Which gives smaller code?", row: true, opts: ["-O0", "-Os", "-O3"], ok: 1, why: "s for size." },
    ])}
    ${recap(["Right first, then measure, then fast.", "-Os, gc-sections and LTO are free gifts.", "Whole numbers in small units instead of float.", "The best optimisation: do less."])}`,
  });

  FW.add({
    id: "architecture", part: "pro", level: 4, minutes: 12,
    title: "Design patterns that last",
    tag: "Why some firmware is still a joy after ten years, and other firmware is a plate of spaghetti after ten weeks.",
    html: () => `
    <div class="split">
      <div>
        <p>Firmware lives <b>long</b>. Ten, twenty years. You'll leave, the chip will be discontinued, and somebody will curse your code or bless it.</p>
        <p>Good architecture isn't art for art's sake. It answers one question: <span class="hl">if this thing changes, how many files do I have to touch?</span> Best answer: one.</p>
      </div>
      ${stage("architecture", "The sushi belt (a ring buffer)", "press a button")}
    </div>
    ${eli5(`<p>Two toy boxes. In one, everything lies in a heap: Lego, crayons, half a sandwich. In the other there are <b>drawers with labels</b>. In both you can play. But try to find the small blue Lego brick in three months.</p>`, "🧸")}
    <div class="block"><h3 class="block-title">🎂 Pattern 1: layers with one-way streets</h3>
      ${sketch(760, 250, `
        <rect x="150" y="14" width="460" height="46" rx="10" class="ink f-yellow"/><text x="380" y="43" text-anchor="middle">🏮 application: “what should Lumi do?”</text>
        <rect x="150" y="74" width="460" height="46" rx="10" class="ink f-green"/><text x="380" y="103" text-anchor="middle">🧩 services: log, settings, update</text>
        <rect x="150" y="134" width="460" height="46" rx="10" class="ink f-blue"/><text x="380" y="163" text-anchor="middle">🔧 drivers: light sensor, LED, button</text>
        <rect x="150" y="194" width="460" height="46" rx="10" class="ink f-pink"/><text x="380" y="223" text-anchor="middle">🧱 HAL: pins, I²C, timers of THIS chip</text>
        <path d="M90 30 V220 M80 206 L90 222 L100 206" class="ink s-green"/><text x="70" y="130" text-anchor="middle" transform="rotate(-90 60 130)" class="small">may call</text>
        <path d="M680 220 V30 M670 46 L680 30 L690 46" class="ink s-red dash"/><text x="705" y="130" text-anchor="middle" transform="rotate(90 705 130)" class="small">only by callback / event</text>`, "Upper layers know the lower ones, never the other way round. New chip? Swap only the bottom layer.")}
    </div>
    <div class="block"><h3 class="block-title">📬 Pattern 2: events instead of calls</h3>
      <div class="vs">
        ${code({ title: "😬 everyone knows everyone" })`
          void button_pressed(void) {
              light_toggle();
              sound_click();
              radio_send_state();
              log_write("button");
          }   // each new feature changes this file
        `}
        <div class="mid">vs</div>
        ${code({ title: "😌 ring the bell" })`
          void button_pressed(void) {
              event_post(EV_BUTTON);
          }
          // light.c, sound.c, radio.c: each one
          // subscribes by itself
          event_subscribe(EV_BUTTON, light_toggle);
        `}
      </div>
    </div>
    <div class="block"><h3 class="block-title">🍣 Pattern 3: the ring buffer</h3>
      <p>The most useful data structure in firmware. One side puts in (interrupt), the other takes out (main loop). At the end of the belt it simply goes round to the front again.</p>
      ${board("ring", "Watch the belt", "Type something into the serial monitor while the main loop is slow.", {})}
      <div class="formula">one writer moves only <b>head</b>, one reader moves only <b>tail</b> → no lock needed</div>
    </div>
    <div class="block"><h3 class="block-title">🧱 More bricks that have proven themselves</h3>
      ${flips([
        { e: "🚦", t: "State machine", c: "var(--n-green)", back: "<p>Instead of 14 true/false variables. See {{ch:state-machines}}.</p>" },
        { e: "📌", t: "Everything fixed at the start", c: "var(--n-yellow)", s: "static allocation", back: "<p>Reserve all memory when building. Then it can't run out at night. <code>malloc</code> at most once, at the start.</p>" },
        { e: "🧊", t: "Memory pool", c: "var(--n-blue)", back: "<p>20 boxes of the same size. Take one, give it back. Never crumbles (no fragmentation), always equally fast.</p>" },
        { e: "📣", t: "Errors have names", c: "var(--n-red)", back: "<p>Each function returns a status: <code>OK, TIMEOUT, BUSY…</code> And the caller <b>looks at it</b>.</p>" },
        { e: "✋", t: "assert()", c: "var(--n-pink)", back: "<p>“This can't happen.” If it does: save where, restart. Better a loud crash than a quiet lie.</p>" },
        { e: "🗂️", t: "Data, not code", c: "var(--n-purple)", back: "<p>Pins, limits, texts in <b>one table</b>. New variant of the product = new table, same code.</p>" },
        { e: "⏳", t: "Everything has a timeout", c: "var(--n-orange)", back: "<p>Never write <code>while (!ready);</code>. What if it never gets ready? Then Rex barks.</p>" },
        { e: "🎬", t: "One owner", c: "var(--n-teal)", back: "<p>Each piece of hardware and data belongs to exactly one module. Others ask politely.</p>" },
      ])}
    </div>
    <div class="block"><h3 class="block-title">📁 A tidy project</h3>
      ${code({ lang: "text", title: "lumi/" })`
        lumi/
        ├─ app/          what Lumi does (pure logic, testable on a PC)
        ├─ services/     settings, log, update
        ├─ drivers/      bh1750, led, button
        ├─ boards/       lumi_v1/  lumi_v2/      ← pins and clocks
        ├─ third_party/  fixed versions!
        ├─ tests/
        ├─ docs/         why we decided what
        └─ CMakeLists.txt
      `}
    </div>
    ${dodont(["Write down <b>why</b>: short decision notes (ADR) in the repo", "Small modules: a header says what, the .c file hides how", "Same style everywhere: <code>clang-format</code> decides, not people", "Same build for everyone: container or lock files"], ["200 global variables", "Functions with 800 lines", "Copy &amp; paste a driver for the second sensor", "Build a cathedral for a blinking light. Patterns cure pain; no pain, no pattern"])}
    ${quiz([
      { q: "Your chip is no longer produced. In a well-built project you change…", opts: ["everything", "the HAL and the board folder", "only the README"], ok: 1, why: "That's exactly what layers are for. In 2021, with the chip shortage, this saved whole companies." },
      { q: "Why do many teams forbid <code>malloc</code> after the start?", opts: ["It's old-fashioned", "Memory can crumble and run out after weeks, at a moment nobody can predict", "It costs licence fees"], ok: 1, why: "Static memory: if it fits at build time, it fits forever." },
      { q: "When does a ring buffer with one writer and one reader need a lock?", row: true, opts: ["Always", "Never, if each one changes only its own index", "On Sundays"], ok: 1, why: "That's the beauty of it (on one CPU core; with several cores you also need memory barriers)." },
    ])}
    ${recap(["Layers with one-way streets: changes stay local.", "Events instead of direct calls, one owner for everything.", "Ring buffers, pools, state machines, timeouts.", "Reserve memory at the start, check every error, note down why."])}`,
  });

  FW.add({
    id: "production", part: "pro", level: 3, minutes: 10,
    title: "From desk to factory",
    tag: "Building one is a hobby. Building 10,000 that all work is a different profession.",
    html: () => `
    <div class="split">
      <div>
        <p>On your desk, you flash Lumi lovingly by hand. In the factory, there's a new Lumi every <b>20 seconds</b>. Each one has to be flashed, tested, given a number and a key, and packed.</p>
        <p>And who does the testing? <span class="hl">A second firmware</span>, which only exists for the factory. Often it's just as important as the first.</p>
      </div>
      ${stage("production", "The factory line", "press a button")}
    </div>
    ${eli5(`<p>Baking one cake at home: you taste it, add a bit of sugar, done. Baking 10,000 cakes: each needs <b>exactly</b> the same recipe, somebody checks each one, each gets a label with the date, and if one is bad, you must know <b>which flour</b> was in it.</p>`, "🧁")}
    <div class="block"><h3 class="block-title">🏭 The way of a lamp</h3>
      ${flow([
        { e: "🧩", t: "Place & solder", s: "robots", c: "var(--n-yellow)" },
        { e: "👁️", t: "Camera check", s: "AOI", c: "var(--n-blue)" },
        { e: "📌", t: "Bed of nails", s: "measure + flash", c: "var(--n-pink)" },
        { e: "🧪", t: "Self-test", s: "factory firmware", c: "var(--n-orange)" },
        { e: "🎯", t: "Calibrate", s: "this very sensor", c: "var(--n-purple)" },
        { e: "🪪", t: "Identity", s: "number, key", c: "var(--n-red)" },
        { e: "🔒", t: "Lock up", s: "debug off", c: "var(--n-teal)" },
        { e: "📦", t: "Box", c: "var(--n-green)" },
      ], "In total about a minute per device, in 20-second steps. Each second costs money.")}
    </div>
    <div class="block"><h3 class="block-title">🧪 The test firmware talks to the machine</h3>
      ${code({ lang: "text", title: "serial port, at the test station" })`
        > HELLO
        < LUMI FACTORY 1.2  HW=v2.1
        > TEST LED
        < OK 412 lux                  (a light sensor in the test jig looks at it)
        > TEST SENSOR
        < OK addr=0x23 value=187
        > TEST BUTTON                 (a small motor presses it)
        < OK
        > TEST RADIO
        < FAIL rssi=-92               (antenna badly soldered → to the repair table)
        > WRITE SERIAL LM-2026-004711
        < OK
        > LOCK
        < OK bye
      `}
    </div>
    <div class="block"><h3 class="block-title">🪪 Each lamp is someone</h3>
      <div class="grid g2">
        <div class="note yellow"><h4>🔢 Serial number</h4><p>So that later you can say: “All from week 12 have the bad capacitor.”</p></div>
        <div class="note pink"><h4>🔑 Own secret key</h4><p>Best created <b>inside the chip</b> itself, so nobody ever sees it, not even the factory. Only the public half is recorded.</p></div>
        <div class="note blue"><h4>🎯 Calibration</h4><p>Each sensor is a little wrong in its own way. Measure once against a good one, store the correction in protected flash.</p></div>
        <div class="note green"><h4>📋 Birth certificate</h4><p>Hardware version, firmware version, all measured values, date, test station. Stored in a database.</p></div>
      </div>
    </div>
    <div class="block"><h3 class="block-title">🧠 Think of it when designing</h3>
      ${FW.checklist("production", [
        "Test points for power, reset, debug and serial on the board (“design for test”)",
        "Firmware can find out the <b>hardware version</b> (three resistors on three pins are enough)",
        "Factory mode: hard to enter by accident, impossible for attackers",
        "Two sources for important parts, and code that can handle both",
        "Flashing takes seconds, not minutes (chips can also be bought pre-programmed)",
        "The golden sample: one perfect device in the cupboard to compare with",
        "A first small run (50–200) before the big one",
      ])}
      ${term([["EVT", "Engineering validation: does it work at all?", "var(--n-yellow)"], ["DVT", "Design validation: does it also work in cold, heat, rain, when dropped?", "var(--n-blue)"], ["PVT", "Production validation: can the factory make it, quickly and well?", "var(--n-green)"], ["Yield", "How many of 100 are fine the first time. 98 is OK, 85 is an emergency.", "var(--n-pink)"]])}
      ${deeper([["🏭 The BOM Sketchbook: parts, cost, factories", "../BOM/index.html"]])}
    </div>
    ${quiz([
      { q: "Why a special factory firmware?", opts: ["For the factory's logo", "It tests every part quickly and answers a machine", "Because the normal one is secret"], ok: 1, why: "It's small, quick and only there to find faults." },
      { q: "When is the debug port locked?", opts: ["Never", "As the last step, after all tests", "Before flashing"], ok: 1, why: "Otherwise you lock yourself out." },
      { q: "3 % of all lamps fail in the radio test, all on Tuesday afternoon. What helps?", opts: ["The stored test data: which reel, which machine, which station?", "Testing less", "A new logo"], ok: 0, why: "That's why you record everything. Perhaps one test cable was worn out." },
    ])}
    ${recap(["In the factory, seconds and repeatability count.", "A test firmware checks each part; a bed of nails touches the board.", "Each device gets a number, calibration and its own key.", "Plan test points, hardware version and a first small run."])}`,
  });

  FW.add({
    id: "fleet", part: "pro", level: 4, minutes: 10,
    title: "Releases & a million devices",
    tag: "Pressing “publish” is easy. Sleeping well afterwards is the art.",
    html: () => `
    <div class="split">
      <div>
        <p>You've got a new version. A million lamps are out there, in 40 countries, with three kinds of hardware and seven old versions. If there's a bug in it, you'll break <b>a million children's rooms</b>.</p>
        <p>So: never everyone at once. <span class="hl">First 1 %, then watch, then 10 %, then everyone.</span> And always a big red stop button.</p>
      </div>
      ${stage("fleet", "The world of Lumis", "press a button")}
    </div>
    ${eli5(`<p>You've cooked a soup for the whole school. Before you give it to 500 children, <b>you taste it</b>. Then your best friend does. Then one class. If somebody makes a funny face, you stop, and 480 children are still fine.</p>`, "🍲")}
    <div class="block"><h3 class="block-title">🧪 You're the release manager</h3>
      ${lab("rollout", "Roll it out", "Version 1.5 might have a hidden bug. How fast do you dare to go?")}
    </div>
    <div class="block"><h3 class="block-title">🏷️ What's in a version number</h3>
      ${cells([{ cells: [{ v: "2", c: "var(--n-red)", s: "MAJOR: something old no longer works" }, { v: ".4", c: "var(--n-yellow)", s: "MINOR: new feature" }, { v: ".1", c: "var(--n-green)", s: "PATCH: repaired" }, { v: "+g8f3a2c", c: "var(--n-blue)", s: "which commit exactly" }] }], "SemVer. Put it into the binary, print it at each start.")}
      <p><b>Reproducible builds:</b> the same source gives exactly the same bytes, on every computer, even in 10 years. So fixed compiler version, no date in the binary, everything built by CI, <b>never</b> from a laptop.</p>
    </div>
    <div class="block"><h3 class="block-title">📟 Letters from the field</h3>
      <div class="grid g2">
        <div class="note blue"><h4>📊 Telemetry: the pulse</h4><p>Once a day: version, reset cause, battery, free stack, signal. A few bytes. <b>Not</b>: what the family says or when they sleep!</p></div>
        <div class="note pink"><h4>💥 Crash dump: the black box</h4><p>Registers + a piece of stack are saved to flash, sent after the restart. With the ELF file you see the line. Services such as Memfault do it ready-made.</p></div>
        <div class="note green"><h4>🎛️ Feature flags</h4><p>New feature shipped but switched off. Switch it on for 1 % later. And off again in a second, without an update.</p></div>
        <div class="note orange"><h4>🧭 Groups (“rings”)</h4><p>Own team → volunteers → 1 % → 10 % → all. Separate by country and hardware version, too.</p></div>
      </div>
    </div>
    <div class="block"><h3 class="block-title">😱 True stories</h3>
      ${comic([
        { e: "🔒📴", say: "Lock: not available", t: "<b>2017.</b> A smart lock maker sent the update for one model to another model. Hundreds of locks, many at holiday flats, could no longer update themselves and had to be posted back." },
        { e: "🥽🧱", say: "Reboot… reboot…", t: "<b>December 2024.</b> An update put some VR headsets into an endless restart loop. The maker replaced devices." },
        { e: "💻🟦", say: "8.5 million at once", t: "<b>July 2024.</b> CrowdStrike sent one faulty file to everybody <b>at the same time</b>. Airports, hospitals, shops: blue screens worldwide." },
        { e: "🎚️🙂", say: "1 % … stop!", t: "All three would have been <b>small</b> stories with a staged rollout and a check of the hardware version." },
      ])}
    </div>
    <div class="block"><h3 class="block-title">✅ Before you press the button</h3>
      ${FW.checklist("fleet", [
        "Built by CI, tagged in Git, signed, ELF + map file archived",
        "Updated from <b>every</b> old version still out there, not only from the last one",
        "Rollback tried out on real hardware",
        "Changelog that a normal person understands",
        "Dashboard shows: crash rate, rollback rate, “hasn't been heard of since”",
        "Stop button works, and somebody is awake to press it",
        "Not on a Friday",
      ])}
    </div>
    ${quiz([
      { q: "1 % have the update. The number of lamps that no longer report doubles. What now?", opts: ["Keep going, that's only 1 %", "Stop, investigate, fix", "Delete the statistics"], ok: 1, why: "Silent devices are the worst signal: they might no longer be reachable at all." },
      { q: "Why archive the ELF file of each release?", opts: ["For nostalgia", "To turn crash addresses into lines of code", "Because the law says so"], ok: 1, why: "It must be <b>exactly</b> this build." },
      { q: "What does not belong in telemetry?", row: true, opts: ["Reset cause", "Firmware version", "Sound recordings from the bedroom"], ok: 2, why: "Collect as little as possible. What you don't have can't be stolen." },
    ])}
    ${recap(["Roll out in stages with a stop button.", "Semantic versions, reproducible builds, only from CI.", "Telemetry and crash dumps show how the fleet is doing, with respect for privacy.", "Test updates from all old versions, and the rollback."])}`,
  });

  FW.add({
    id: "law", part: "pro", level: 3, minutes: 10,
    title: "Laws, licences & a long life",
    tag: "Boring? It decides whether you may sell your lamp. And since 2026 it's really exciting.",
    html: () => `
    <div class="split">
      <div>
        <p>For a long time, anyone could sell a gadget with the password “admin” and disappear. That's over. In many places, <b>security is now a duty</b>, like the seat belt in a car.</p>
        <p>And there's a second set of rules, from your fellow programmers: <span class="hl">licences</span>. Open code is free, but it isn't without rules.</p>
      </div>
      ${stage("law", "The stamp office", "collect stamps")}
    </div>
    ${eli5(`<p>If you sell lemonade at the garden gate, nobody asks. If you sell it <b>in every supermarket</b>, you must write on it what's inside, how long it keeps, and take it back if it makes people ill. Gadgets are now lemonade in the supermarket.</p>`, "🍋")}
    <div class="block"><h3 class="block-title">🛂 The stamps in your passport</h3>
      ${tabs([
        { label: "🇪🇺 CRA", html: `<p>The <b>Cyber Resilience Act</b> is the big one. It applies to nearly everything with software that's sold in the EU.</p>
          ${cells([{ cells: [{ v: "Dec 2024", c: "var(--n-yellow)", s: "law in force" }, { v: "11 Sep 2026", c: "var(--n-orange)", s: "report attacks: LIVE" }, { v: "11 Dec 2027", c: "var(--n-red)", s: "everything applies" }] }])}
          <ul><li><b>Already today:</b> if a hole in your product is being exploited, you must send an early warning within <b>24 hours</b>, details within 72 hours, and a final report 14 days after there's a fix.</li><li><b>From December 2027:</b> secure by default, free security updates during the support period (as a rule at least 5 years), list of components (SBOM), risk analysis, CE mark.</li><li>Fines: up to € 15 million or 2.5 % of worldwide turnover.</li></ul>` },
        { label: "🇬🇧 PSTI", html: `<p>Since April 2024 in the UK: <b>no common default passwords</b>, an address for reporting holes, and the buyer must be told <b>how long there will be updates</b>.</p>` },
        { label: "📻 Radio", html: `<p>Anything that sends needs permission: <b>RED</b> + CE (EU; with security rules since August 2025), <b>FCC</b> (USA), <b>TELEC</b> (Japan)… Tip: use a <b>certified radio module</b>. And the firmware mustn't allow too much transmitting power.</p>` },
        { label: "🇺🇸 Cyber Trust Mark", html: `<p>A voluntary shield logo for secure gadgets. It's still being set up: a new lead administrator took over in April 2026, and as of December 2026 there are no labels in the shops yet.</p>` },
        { label: "🚗🏥 Special", html: `<p>Cars: UN R155/R156 (security and updates). Medicine: FDA and MDR. Machines: the EU Machinery Regulation from January 2027. See also {{ch:safety}}.</p>` },
      ])}
      <p class="note">Checked in December 2026. This is an overview, not legal advice: laws change, so ask somebody who knows before you sell.</p>
    </div>
    <div class="block"><h3 class="block-title">📜 May I use this code?</h3>
      ${table(["Licence", "You may…", "…but you must"], [
        ["<b>MIT, BSD, Apache 2.0</b>", "nearly everything, also in closed products", "include the licence text and the names"],
        ["<b>LGPL</b>", "link it to closed code", "let people exchange the library: awkward in a chip"],
        ["<b>GPL v2</b> (Linux, U-Boot)", "use and sell it", "give buyers the source of it and of everything built into the same program"],
        ["<b>GPL v3</b>", "like v2", "also let people install their own version on home devices"],
        ["<b>No licence at all</b>", "nothing!", "ask the author"],
      ])}
      <p>Examples: FreeRTOS is MIT, Zephyr is Apache 2.0. Both were chosen so that companies can use them easily.</p>
    </div>
    <div class="block"><h3 class="block-title">🧾 SBOM: the list of ingredients</h3>
      ${code({ lang: "json", title: "lumi-1.5.0.spdx.json (shortened)" })`
        {
          "name": "lumi-firmware",
          "versionInfo": "1.5.0",
          "packages": [
            { "name": "zephyr",  "versionInfo": "4.5.0",  "licenseConcluded": "Apache-2.0" },
            { "name": "mbedtls", "versionInfo": "3.6.2",  "licenseConcluded": "Apache-2.0" },
            { "name": "lvgl",    "versionInfo": "9.2.0",  "licenseConcluded": "MIT" }
          ]
        }
      `}
      <p>When a hole is found in <code>mbedtls</code>, you'll know <b>in a minute</b> which of your products are affected, instead of in three weeks. Formats: SPDX and CycloneDX. Zephyr, ESP-IDF and Yocto create them automatically.</p>
    </div>
    <div class="block"><h3 class="block-title">🌅 The end of a device</h3>
      ${steps([
        ["Say early how long", "“Updates until at least December 2033.” On the box."],
        ["Tell people in time", "One year before the end, not one day."],
        ["Don't turn it into rubbish", "It must keep working <b>without your cloud</b>: at least on, off, dim."],
        ["Open the door", "Publish the interface or the source, so others can continue ({{ch:open-firmware}})."],
        ["Delete cleanly", "A factory reset that <b>really</b> removes Wi-Fi password and keys, before it's sold on."],
      ])}
    </div>
    ${quiz([
      { q: "A hole in your lamp is being exploited, you sell in the EU, it's December 2026. What's the deadline for the early warning?", row: true, opts: ["24 hours", "30 days", "Only from 2027"], ok: 0, why: "The reporting duty has applied since 11 September 2026, also for products sold earlier." },
      { q: "You find great code on the internet without any licence. May you put it in your product?", row: true, opts: ["Yes, it's on the internet", "No, ask first"], ok: 1, why: "Without a licence, all rights belong to the author." },
      { q: "What's an SBOM for?", opts: ["Finding out quickly whether a newly found hole affects you", "The price calculation", "Decoration"], ok: 0, why: "Software bill of materials: the list of ingredients." },
    ])}
    ${recap(["Security is becoming law: EU CRA reporting is live, the rest follows in December 2027.", "Certified radio modules save a lot of trouble.", "Read licences: MIT/Apache easy, GPL with duties, none = forbidden.", "SBOM, update promise, and a decent end of life."])}`,
  });
})();
