/* Part 8 · Pro skills, second half — project, decisions, golden-rules, next */
(function () {
  const { stage, eli5, flips, table, quiz, recap, term, comic, flow, sketch, steps, seq, dodont, lab, board, stepper, deeper, bars, cells, tabs } = FW;

  FW.add({
    id: "project", part: "pro", level: 3, minutes: 14,
    title: "Build Lumi, complete",
    tag: "Everything from the last chapters, in about 60 lines. And little brother sleeps.",
    html: () => `
    <div class="split">
      <div>
        <p>Now we'll put it all together: button, light sensor, PWM, timer, interrupt, state machine, memory, sleep, watchdog. <b>One real product</b>, small enough to understand completely.</p>
        <p>The finished firmware needs <b>less than 1 KB</b> of flash and sleeps more than 99 % of the time. <span class="hl">Small doesn't mean simple-minded.</span></p>
      </div>
      ${stage("project", "Lumi, finished", "press a button")}
    </div>
    <div class="block"><h3 class="block-title">📝 First: what should she do?</h3>
      <div class="grid g2">
        <div class="note yellow"><h4>✅ What we want</h4><ul><li>Touch → next mode: off, glow, breathe, automatic</li><li>Automatic: only on when the room is dark</li><li>Light never jumps, it always fades</li><li>After a power cut: same mode as before</li></ul></div>
        <div class="note pink"><h4>🛟 What must never happen</h4><ul><li>Flicker at dusk</li><li>Hang in the dark: at most 0.5 s</li><li>Start blinding bright at night</li><li>Crash because the memory has rubbish in it</li></ul></div>
      </div>
      <p>Writing down the second box is what makes a professional.</p>
    </div>
    <div class="block"><h3 class="block-title">🧩 The plan on a napkin</h3>
      ${sketch(800, 270, `
        <rect x="20" y="30" width="130" height="54" rx="12" class="ink f-yellow"/><text x="85" y="62" text-anchor="middle">👆 button</text>
        <rect x="20" y="108" width="130" height="54" rx="12" class="ink f-yellow"/><text x="85" y="140" text-anchor="middle">🌞 light</text>
        <rect x="20" y="186" width="130" height="54" rx="12" class="ink f-yellow"/><text x="85" y="218" text-anchor="middle">⏰ timer 50 Hz</text>
        <rect x="300" y="84" width="200" height="104" rx="14" class="ink f-green"/><text x="400" y="122" text-anchor="middle">🚦 state machine</text><text x="400" y="150" text-anchor="middle" class="small">OFF · GLOW · BREATHE · AUTO</text>
        <rect x="640" y="30" width="140" height="54" rx="12" class="ink f-pink"/><text x="710" y="62" text-anchor="middle">🏮 fade, PWM</text>
        <rect x="640" y="108" width="140" height="54" rx="12" class="ink f-blue"/><text x="710" y="140" text-anchor="middle">💾 memory</text>
        <rect x="640" y="186" width="140" height="54" rx="12" class="ink f-orange"/><text x="710" y="218" text-anchor="middle">🐶 watchdog</text>
        <path d="M150 57 L296 112 M150 135 H296 M150 213 L296 160" class="ink"/><path d="M500 112 L636 57 M500 135 H636 M500 160 L636 213" class="ink"/>
        <text x="222" y="72" class="small" text-anchor="middle">interrupt</text><text x="222" y="128" class="small" text-anchor="middle">ADC</text><text x="205" y="208" class="small" text-anchor="middle">wakes up</text>`, "Sense → think → act, exactly as in the very first part.")}
    </div>
    <div class="block"><h3 class="block-title">🏮 The real thing, running</h3>
      ${board("lumi", "Lumi 1.0", "Press A for the next mode. Turn the ☀️ light down in automatic mode. Pull the plug. It's all real.", {})}
    </div>
    <div class="block"><h3 class="block-title">🔎 Which line comes from which chapter?</h3>
      ${table(["Line", "What's behind it", "Chapter"], [
        ["<code>volatile bool touched</code>", "The interrupt only raises a flag. The work is done in main.", "{{ch:interrupts}}"],
        ["<code>nvm_read(ADDR_MODE)</code>", "Which mode was it yesterday?", "{{ch:storage}}"],
        ["<code>if (mode > AUTO) mode = AUTO;</code>", "Never trust what comes from memory. Empty flash is 0xFF.", "{{ch:storage}}"],
        ["<code>__WFI();</code>", "Sleep until the next 20 ms tick or a touch.", "{{ch:power}}"],
        ["<code>watchdog_feed();</code>", "In exactly one place.", "{{ch:watchdog}}"],
        ["<code>millis() - last_touch > 150</code>", "Debounce. Survives even the overflow after 49 days.", "{{ch:gpio}}"],
        ["<code>DARK</code> and <code>BRIGHT</code>", "Two limits (hysteresis): no flicker at dusk.", "{{ch:analog}}"],
        ["<code>x * x / 255</code>", "Eyes don't see brightness in a straight line: gamma.", "{{ch:analog}}"],
        ["<code>switch (mode)</code>", "One state, one behaviour.", "{{ch:state-machines}}"],
      ])}
    </div>
    <div class="block"><h3 class="block-title">🛒 Build it for real</h3>
      ${table(["Part", "About", "For"], [
        ["ESP32-C3, Raspberry Pi Pico or Arduino Nano", "€ 4–10", "the brain"],
        ["Warm white LED or NeoPixel ring", "€ 1–5", "the light"],
        ["Transistor (e.g. AO3400) + 100 Ω", "€ 0.20", "when the LED needs more than a pin can give"],
        ["Light-dependent resistor + 10 kΩ", "€ 0.30", "feels the dark"],
        ["Push button or a copper pad for touch", "€ 0.20", "hello!"],
        ["USB power supply, jam jar, baking paper", "€ 3", "case and soft light"],
      ])}
      ${code({ lang: "c", title: "Lumi as an Arduino sketch (the short version)" })`
        const int LAMP = 5, BTN = 2, LDR = A0;
        int mode = 3, level = 0;

        void setup() {
          pinMode(BTN, INPUT_PULLUP);
          pinMode(LAMP, OUTPUT);
        }

        void loop() {
          static unsigned long last = 0;
          if (digitalRead(BTN) == LOW && millis() - last > 300) {
            last = millis();
            mode = (mode + 1) % 4;
          }
          static bool dark = false;
          int light = analogRead(LDR);
          if (light < 300) dark = true;
          if (light > 400) dark = false;

          int target = 0;
          if (mode == 1) target = 160;
          if (mode == 2) target = 80 + 70 * sin(millis() / 800.0);
          if (mode == 3) target = dark ? 160 : 0;

          level += (target > level) - (target < level);
          analogWrite(LAMP, level);
          delay(5);
        }
      `}
    </div>
    <div class="block"><h3 class="block-title">🚀 Homework for brave ones</h3>
      ${FW.checklist("project", [
        "Long press (1 s) = off straight away",
        "Sunset: in automatic mode, get darker over 20 minutes and then off",
        "SOS: five quick touches = blink red",
        "Count how often Rex had to bark, and store it",
        "Turn the knob = brightness, and save it only after 3 quiet seconds",
        "Build it in a jam jar and give it to someone",
      ])}
    </div>
    ${recap(["A real product: 60 lines, under 1 KB, asleep 99 % of the time.", "First write down what it should do, and what must never happen.", "Every line has a reason, and you know them all now.", "Now build it out of real parts!"])}`,
  });

  FW.add({
    id: "decisions", part: "pro", level: 4, minutes: 12,
    title: "Design decisions",
    tag: "There's hardly ever a right answer. But there are good questions.",
    html: () => `
    <div class="split">
      <div>
        <p>Beginners ask: “What's the <b>best</b> chip?” Professionals ask: “Best <b>for what</b>? What does it cost, how long does the battery have to last, how many will we build, who looks after it in 2035?”</p>
        <p>This chapter collects the forks in the road you'll meet in each project, <span class="hl">from simple to tricky</span>, with a rule of thumb for each.</p>
      </div>
      ${stage("decisions", "The crossroads", "choose a path")}
    </div>
    ${eli5(`<p>Which shoes are the best? Rubber boots for puddles, sandals for the beach, climbing shoes for the mountain. Whoever says “always sandals!” hasn't been in the snow yet.</p>`, "👢")}
    <div class="block"><h3 class="block-title">🧪 Ask the advisor</h3>
      ${lab("advisor", "What should I build it with?", "Six questions about your gadget, one suggestion with reasons.")}
    </div>
    <div class="block"><h3 class="block-title">🟢 Simple forks</h3>
      ${table(["Question", "Option A", "Option B", "Rule of thumb"], [
        ["Wait for something?", "keep asking (polling)", "interrupt", "Rare or urgent → interrupt. Slow things like buttons → ask every 5 ms"],
        ["Which number type?", "<code>int</code>", "<code>uint8_t, int32_t…</code>", "Fixed width for registers, protocols and storage"],
        ["Decimals?", "float", "fixed point", "Chip has an FPU: float is fine. Money, counters: never float"],
        ["I²C or SPI?", "I²C: 2 wires, slow", "SPI: 4+ wires, fast", "Sensors: I²C. Display, flash, SD card: SPI"],
        ["Log text?", "a lot", "little", "Levels. A lot in debug, in the product only warnings + crash data"],
        ["Pull-up?", "internal", "external", "Button next to the chip: internal. Long cable or I²C: external"],
      ])}
    </div>
    <div class="block"><h3 class="block-title">🟡 Medium forks</h3>
      ${table(["Question", "Option A", "Option B", "Rule of thumb"], [
        ["Super-loop or RTOS?", "super-loop", "RTOS", "Up to ~3 quick jobs: loop. Network, or several independent rhythms: RTOS"],
        ["Vendor HAL or own drivers?", "HAL: quick start", "own: small and exact", "Start with the HAL. Replace only what's measurably too slow or too big"],
        ["Memory", "static", "malloc", "Static. If dynamic at all, then pools, or only at the start"],
        ["Bigger chip or optimise?", "+20 cents", "+3 weeks of work", "Under ~10,000 pieces: take the bigger chip. Your time costs more"],
        ["Store settings", "two slots + CRC", "NVS / LittleFS", "A few bytes: slots. More than a dozen values: NVS. Files: LittleFS"],
        ["Radio", "ready-made module", "own antenna design", "Under ~50,000 pieces: certified module"],
        ["Update", "overwrite + rescue mode", "A/B", "If nobody can press a button there: A/B. Always signed"],
      ])}
    </div>
    <div class="block"><h3 class="block-title">🔴 Tricky forks</h3>
      ${tabs([
        { label: "🦀 C or Rust?", html: `<div class="grid g2"><div class="note blue"><h4>C when…</h4><p>the team knows it, the vendor only delivers C, certification demands known tools, lots of old code exists.</p></div><div class="note orange"><h4>Rust when…</h4><p>it's a new project that takes data from the network, the chip is well supported (STM32, nRF, ESP32, RP2040/2350), and the team wants to learn.</p></div></div><p>It doesn't have to be all or nothing: write the <b>parser</b> in Rust (that's where the holes are) and leave the rest in C.</p>` },
        { label: "🧠 One chip or two?", html: `<div class="grid g2"><div class="note blue"><h4>One chip</h4><p>Cheaper, smaller, one firmware, one update. But the radio can disturb the motor control.</p></div><div class="note orange"><h4>Two chips</h4><p>One does Linux/radio, one does real time and safety. Independent, easier to certify. But: two firmwares that have to fit together, also halfway through an update!</p></div></div>` },
        { label: "☁️ Cloud or local?", html: `<div class="grid g2"><div class="note blue"><h4>Local</h4><p>Works without internet, quick, private, works in 15 years. Harder: access from outside.</p></div><div class="note orange"><h4>Cloud</h4><p>Access from anywhere, learning from many devices. But monthly costs forever, and if the cloud dies, the device dies.</p></div></div><p><b>Rule:</b> the main function must always work without the cloud. Matter and Bluetooth make “local first” easy.</p>` },
        { label: "🔐 How much security?", html: `<p>Not “everything” and not “nothing”: go by the <b>damage</b>.</p>${table(["Device", "Minimum"], [["Blinking toy without radio", "lock the debug port"], ["Anything with radio", "signed updates, own key per device, TLS"], ["Camera, lock, heater", "+ secure boot, flash encryption, anti-rollback"], ["Payment, medicine, car", "+ secure element, outside testers, certification"]])}` },
        { label: "⏳ Ship or polish?", html: `<p>Can it be updated later? Then you may ship without feature X. But these four things <b>can't be added later</b>, so do them first:</p><ol><li>Bootloader and partition table</li><li>Keys and secure boot</li><li>Hardware version recognition</li><li>Test points and the debug connector</li></ol>` },
      ])}
    </div>
    <div class="block"><h3 class="block-title">📓 Write the decision down</h3>
      ${code({ lang: "text", title: "docs/adr/007-two-update-slots.md" })`
        # 7. Two update slots (A/B)                          2026-12-13, accepted

        Situation:   Lumi hangs on ceilings. Nobody can press a rescue button.
        Decision:    A/B with MCUboot. Costs 180 KB more flash (+ € 0.08).
        Rejected:    Overwrite with rescue mode. Cheaper, but a power cut = visit by a ladder.
        Consequence: The app may be 220 KB at most. CI checks it.
      `}
      <p>Five lines. In three years, they'll save somebody three weeks. Possibly you.</p>
    </div>
    ${quiz([
      { q: "You're building 200 devices. Firmware is 3 KB too big. What's sensible?", opts: ["Three weeks of optimising", "The next bigger chip for a few cents", "Leave out the watchdog"], ok: 1, why: "200 × € 0.20 = € 40. Three weeks cost rather more." },
      { q: "Which of these can't be added later by update?", opts: ["A new light pattern", "Better texts", "The partition table and the bootloader"], ok: 2, why: "At least not without great danger. That's why it comes first." },
      { q: "What belongs in a decision note?", opts: ["Only the result", "Situation, decision, what was rejected, consequences", "The names of the guilty"], ok: 1, why: "The <b>why</b> is worth gold when circumstances change." },
    ])}
    ${recap(["“Best” doesn't exist, only “best for this”.", "Simple first. More complicated only when you can name the pain.", "Quantity decides: few pieces → save time, many → save cents.", "Bootloader, keys, hardware version, test points: first, because they can't be added later."])}`,
  });

  FW.add({
    id: "golden-rules", part: "pro", level: 2, minutes: 8,
    title: "The golden rules",
    tag: "If you only read one page twice, let it be this one.",
    html: () => `
    <div class="split">
      <div>
        <p>Every rule here has a story behind it, mostly with smoke, a night shift, or a very long phone call. You can make all these mistakes yourself. Or you can <b>borrow</b> other people's.</p>
        <p>Tick them off. <span class="hl">Your ticks stay saved in this browser.</span></p>
      </div>
      ${stage("golden-rules", "The trophy shelf", "tap a trophy")}
    </div>
    <div class="block"><h3 class="block-title">🥇 The top ten</h3>
      ${FW.checklist("gold", [
        "<b>Never block.</b> No long <code>delay()</code>, every wait has a timeout ({{ch:super-loop}})",
        "<b>Keep interrupts short.</b> Raise a flag, go home ({{ch:interrupts}})",
        "<b><code>volatile</code></b> for everything that changes behind your back ({{ch:registers}})",
        "<b>Debounce</b> every button, <b>filter</b> every sensor ({{ch:gpio}}, {{ch:control}})",
        "<b>Pat Rex in one place</b>, only if everything's fine ({{ch:watchdog}})",
        "<b>Check lengths</b> and all input. Everything from outside is a lie until proven otherwise ({{ch:security}})",
        "<b>Expect the power cut</b> in the middle of any line ({{ch:storage}})",
        "<b>Always leave a way back</b>: bootloader, second slot, rescue button ({{ch:ota}})",
        "<b>Sign updates</b> and keep the key in a safe ({{ch:secure-boot}})",
        "<b>Separate thinking from touching</b>, then you can test ({{ch:testing}})",
      ])}
    </div>
    <div class="block"><h3 class="block-title">✅❌ By subject</h3>
      ${tabs([
        { label: "✍️ Code", html: dodont(["Switch on all warnings: <code>-Wall -Wextra -Werror</code>", "<code>uint32_t</code> and friends instead of <code>int</code>", "<code>const</code> for everything that doesn't change: saves RAM", "Units in names: <code>timeout_ms</code>, <code>voltage_mV</code>", "Look at each return value"], ["Magic numbers in the middle of the code", "Clever one-liners nobody understands at 3 a.m.", "Recursion on a 1 KB stack", "Comments that say <b>what</b> instead of <b>why</b>"]) },
        { label: "🔌 Hardware", html: dodont(["Capacitor (100 nF) next to each chip's power pin", "Resistor for each LED", "Common ground for everything", "Read the <b>errata sheet</b>: the list of known mistakes in the chip"], ["5 V on 3.3 V pins", "Motor or relay directly on a pin", "Unconnected inputs", "Plug things in with the power on"]) },
        { label: "🔋 Power", html: dodont(["Sleep by default, wake up for a reason", "Measure the sleep current with the final hardware", "Switch off sensors between measurements"], ["Trust the datasheet number alone", "Forget pull-ups and the regulator", "Send each value separately"]) },
        { label: "🧪 Process", html: dodont(["Version control from the first day", "CI builds and tests each change", "Archive ELF and map file of each release", "Code review: four eyes see more than two"], ["Release builds from somebody's laptop", "“I'll just quickly…” on a Friday afternoon", "Two changes at once", "Fix the symptom and leave the cause"]) },
        { label: "💛 People", html: dodont(["Show the user what's going on: a light, a sound", "Think of colour-blind people: pattern <b>and</b> colour", "Sensible behaviour without internet", "Make the factory reset easy to find"], ["A blinding blue LED in the bedroom", "Updates in the middle of use", "Collect data “just in case”", "Beeps that can't be switched off"]) },
      ])}
    </div>
    <div class="block"><h3 class="block-title">🦥 Numbers worth knowing by heart</h3>
      ${table(["Thing", "About", "If that were a child's day…"], [
        ["One instruction (100 MHz)", "10 ns", "1 second"],
        ["Enter an interrupt", "120 ns", "12 seconds"],
        ["One letter by UART (115200)", "87 µs", "2½ hours"],
        ["I²C: read one sensor value", "200 µs", "5½ hours"],
        ["Button bounces", "5 ms", "6 days"],
        ["Erase a flash block", "50 ms", "2 months"],
        ["Blink of an eye", "150 ms", "half a year"],
        ["Connect to Wi-Fi", "2 s", "6 years"],
      ])}
      <p>That's why you never wait. While you're connecting to Wi-Fi, Chip could finish school.</p>
    </div>
    ${quiz([
      { q: "Which rule prevents bricked devices on the ceiling?", opts: ["Always leave a way back", "Units in names", "-Wall"], ok: 0, why: "Second slot + self-test + rollback." },
      { q: "Best name for a variable?", row: true, opts: ["t", "timeout", "timeout_ms"], ok: 2, why: "A Mars probe was lost in 1999 because two teams used different units." },
    ])}
    ${recap(["Never block, keep interrupts short, trust nobody, expect the power cut.", "Always leave a way back.", "Good names, all warnings on, everything in version control.", "And think of the person who'll live with the thing."])}`,
  });

  FW.add({
    id: "next", part: "pro", level: 2, minutes: 9,
    title: "What's next?",
    tag: "Chips that listen, chips you design yourself, and your very own first project.",
    html: () => `
    <div class="split">
      <div>
        <p>You've come all the way from “what is firmware?” to secure boot. <b>That's really a lot.</b> Most people who carry twenty of these computers around don't know any of it.</p>
        <p>Where's the journey going? Chips are getting smarter, languages safer, and the tools friendlier. <span class="hl">There's never been a better time to begin.</span></p>
      </div>
      ${stage("next", "Lift-off!", "3 … 2 … 1 …")}
    </div>
    <div class="block"><h3 class="block-title">🔭 What's coming</h3>
      ${flips([
        { e: "🧠", t: "AI on the crumb", c: "var(--n-purple)", s: "TinyML / edge AI", back: "<p>A neural net with 20 KB recognises “Hey Lumi!” or hears that a motor is about to break. Without internet, for a milliwatt. Many new MCUs have a small AI accelerator (NPU) on board.</p>" },
        { e: "🦀", t: "Rust everywhere", c: "var(--n-orange)", back: "<p>Whole classes of mistakes are impossible. In Linux, Android, and more and more vendor kits. See <a href=\"../rust/index.html\">The Rust Sketchbook</a>.</p>" },
        { e: "🆓", t: "RISC-V", c: "var(--n-blue)", back: "<p>An instruction set that belongs to nobody. Already in billions of small controllers, even inside other chips.</p>" },
        { e: "🧩", t: "Chiplets", c: "var(--n-pink)", back: "<p>Big chips are put together like Lego. Each brick brings its own little firmware that has to be started and checked.</p>" },
        { e: "⚛️", t: "Quantum-safe signatures", c: "var(--n-teal)", back: "<p>A device built today may still run in 2045. New signatures (ML-DSA, LMS) protect its updates. More in <a href=\"../PQC/secret-journey.html\">the PQC pages</a>.</p>" },
        { e: "🤝", t: "AI helps with writing", c: "var(--n-green)", back: "<p>AI writes drivers quickly, reads datasheets with you and finds bugs. But it also invents registers that don't exist. <b>You</b> check it against the datasheet and on the hardware. That's why you need to know all this.</p>" },
      ])}
    </div>
    <div class="block"><h3 class="block-title">🪜 Your path</h3>
      ${steps([
        ["This weekend: blink for real", "Buy a board for 5–15 euros (ESP32-C3, Raspberry Pi Pico 2, Arduino Uno). Or without buying anything: the <b>Wokwi</b> simulator in your browser."],
        ["First month: one thing you need", "A plant that says when it's thirsty. A doorbell for the cat. <b>A real wish</b> beats each tutorial."],
        ["Third month: without training wheels", "The same thing with the vendor kit instead of Arduino. Read the datasheet. Use a debug probe."],
        ["Half a year: RTOS and radio", "Zephyr or ESP-IDF. Bluetooth. An update over the air. Measure the sleep current."],
        ["One year: give something back", "A small fix for an open project. Design your own board in KiCad. Write down what you've learnt."],
      ])}
    </div>
    <div class="block"><h3 class="block-title">🧰 A starter toolbox</h3>
      ${table(["Thing", "About", "Why"], [
        ["Dev board", "€ 5–15", "with USB, so that you can start right away"],
        ["Breadboard, wires, LEDs, resistors, buttons", "€ 10", "plug instead of solder"],
        ["Multimeter", "€ 15–30", "“Is there any voltage at all?”"],
        ["Logic analyser (8 channels)", "€ 10–15", "sees I²C, SPI, UART. With the free PulseView or sigrok"],
        ["Debug probe", "€ 5–20", "Raspberry Pi Debug Probe, ST-Link. Saves weeks of your life"],
        ["Later: power profiler", "from € 90", "for battery devices"],
      ])}
    </div>
    <div class="block"><h3 class="block-title">💼 Can you make a living from it?</h3>
      <div class="grid g3">
        <div class="note yellow"><h4>🔧 Firmware engineer</h4><p>Drivers, RTOS, radio, power. The classic.</p></div>
        <div class="note blue"><h4>🐧 Embedded Linux</h4><p>Yocto, kernel, boot, device trees.</p></div>
        <div class="note pink"><h4>🚗 Functional safety</h4><p>Cars, planes, medicine.</p></div>
        <div class="note green"><h4>🕵️ Device security</h4><p>Breaks things by order, then helps to repair them.</p></div>
        <div class="note orange"><h4>🧪 Test &amp; tools</h4><p>Test racks, CI, simulators.</p></div>
        <div class="note purple"><h4>🖥️ Platform firmware</h4><p>UEFI, BMC, servers, SSDs.</p></div>
      </div>
      <p><b>Good to show at interviews:</b> one small finished project with a photo, clean code, and a page about what went wrong.</p>
    </div>
    <div class="block"><h3 class="block-title">📚 Read on</h3>
      ${deeper([["🔌 IoT Sketchbook", "../IOT/index.html"], ["🐧 OS Sketchbook", "../OS/index.html"], ["🦀 Rust Sketchbook", "../rust/index.html"], ["🏭 BOM Sketchbook", "../BOM/index.html"], ["🔐 Security Sketchbook", "../security/index.html"]])}
      <p>Books many people recommend: <i>Making Embedded Systems</i> (Elecia White), <i>The Art of Electronics</i> (Horowitz &amp; Hill), <i>Mastering the FreeRTOS Real Time Kernel</i> (free PDF). And always: <b>the reference manual of your chip</b>.</p>
    </div>
    <div class="note yellow big"><h4>🏮 One last thing</h4><p>It's night. The light goes out. A touch, and Lumi begins to glow softly. A thousand lines of thought, a crumb of silicon, and a little hedgehog who isn't afraid any more.</p><p><b>That's what firmware is for.</b></p></div>
    ${recap(["Small chips learn to listen and see. Languages become safer, chips more open.", "Start with a board and a real wish, not with the perfect plan.", "Multimeter, logic analyser and debug probe are your best friends.", "You know more than you think. Build something!"])}`,
  });
})();
