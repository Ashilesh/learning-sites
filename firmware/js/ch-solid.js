/* Part 7 · Safe & solid — security, secure-boot, debugging, testing, safety */
(function () {
  const { stage, eli5, flips, table, quiz, recap, term, comic, flow, sketch, steps, seq, dodont, lab, board, stepper, deeper, bars, cells, tabs } = FW;

  FW.add({
    id: "security", part: "solid", level: 3, minutes: 11,
    title: "How gadgets get hacked",
    tag: "Nobody wants to steal your night light. They want what it's connected to.",
    html: () => `
    <div class="split">
      <div>
        <p>“Who'd hack a lamp?” Everybody, because it's easy! A lamp knows your <b>Wi-Fi password</b>. It's on day and night. Nobody ever looks at it. A hundred thousand lamps together can knock down half the internet, as <b>Mirai</b> did with cameras in 2016.</p>
        <p>You don't have to be a genius to defend yourself. Nearly all attacks use <span class="hl">the same eight silly mistakes</span>. Let's find them, so that you don't make them.</p>
      </div>
      ${stage("security", "Lumi Castle", "tap a hole")}
    </div>
    ${eli5(`<p>A castle with a huge gate and five locks. And a <b>kitchen window</b> that's open, because the cook likes fresh air. Glitch doesn't look at the gate. Glitch walks around the castle and tries every window.</p>`, "🏰")}
    <div class="block"><h3 class="block-title">🚪 All the ways in</h3>
      ${flips([
        { e: "🔑", t: "Password: admin", c: "var(--n-red)", s: "the number one", back: "<p>The same password in every device. Mirai simply tried <b>about 60 pairs</b>. Cure: a random password for each device, or a setup with a button press.</p>" },
        { e: "🔌", t: "Open debug port", c: "var(--n-orange)", s: "needs a screwdriver", back: "<p>Three little pads, SWD or UART, and the whole firmware can be read out. Cure: <b>lock</b> debug in the factory.</p>" },
        { e: "📦", t: "Unsigned update", c: "var(--n-yellow)", back: "<p>If the device takes any file as an update, it soon runs anybody's software. Cure: signatures ({{ch:secure-boot}}).</p>" },
        { e: "📏", t: "No length check", c: "var(--n-pink)", s: "buffer overflow", back: "<p>A name with 500 letters in a field for 32. The rest overwrites the return address, and the attacker decides where the CPU goes on.</p>" },
        { e: "🧠", t: "Secrets in the code", c: "var(--n-purple)", back: "<p>Cloud key in the firmware? <code>strings</code> finds it in 3 seconds. Cure: <b>one key per device</b>, in a safe place.</p>" },
        { e: "📡", t: "Talking in clear text", c: "var(--n-blue)", back: "<p>Anyone nearby can listen and send the same thing again (“replay”). Cure: TLS, and fresh random numbers in each message.</p>" },
        { e: "⚡", t: "Glitching", c: "var(--n-teal)", s: "for professionals", back: "<p>Take the voltage away for a <b>billionth of a second</b>, and the CPU skips an instruction. For example the one that says “password wrong”.</p>" },
        { e: "🧟", t: "No updates", c: "var(--n-green)", back: "<p>A known hole, forever open. The saddest of them all, because it would be so easy to avoid.</p>" },
      ])}
    </div>
    <div class="block"><h3 class="block-title">🧪 Be the burglar</h3>
      ${lab("hole", "Spot the hole", "Six short pieces of firmware. Tap the line through which Glitch gets in.")}
    </div>
    <div class="block"><h3 class="block-title">📏 The classic: a name that's too long</h3>
      ${stepper({ title: "Buffer overflow", code: `
        void on_name(const char *text)
        {
            char name[8];
            strcpy(name, text);     // copies until the text ends
            show(name);
        }

        // the cure
        strncpy(name, text, sizeof(name) - 1);
        name[sizeof(name) - 1] = '\\0';`, steps: [
        { line: 3, note: "8 letters of space on the stack. Right behind them: the note <b>“where do I go back to?”</b> (return address)." , html: cells([{ cells: [{ v: "name[8]", c: "var(--n-green)", w: 3 }, { v: "return to: main", c: "var(--n-yellow)", w: 2 }] }]) },
        { line: 4, note: "“Lumi” fits in. No problem. The tests are all green.", html: cells([{ cells: [{ v: "L" , c: "var(--n-green)" }, { v: "u", c: "var(--n-green)" }, { v: "m", c: "var(--n-green)" }, { v: "i", c: "var(--n-green)" }, { v: "·" }, { v: "·" }, { v: "·" }, { v: "·" }, { v: "main", c: "var(--n-yellow)", w: 2 }] }]) },
        { line: 4, note: "😈 Glitch sends 12 letters. <code>strcpy</code> doesn't count. It writes <b>over the return address</b>.", html: cells([{ cells: [..."AAAAAAAA"].map((v) => ({ v, c: "var(--n-red)" })).concat([{ v: "→ evil", c: "var(--n-red)", w: 2 }]) }]) },
        { line: 6, note: "The function ends and “returns”… to where Glitch wants. Game over." },
        { lines: [9, 10], note: "🛡️ The cure: <b>never</b> copy without a limit, and always put the end mark yourself. Even better: check the length first and refuse the message. Rust would have refused to compile or stopped safely." },
      ] })}
    </div>
    <div class="block"><h3 class="block-title">🧅 Defence is an onion</h3>
      <div class="grid g2">
        <div class="note green"><h4>🎯 Ask first: who, what, how?</h4><p><b>Threat model</b>, one page: What's valuable? (Wi-Fi password, privacy, camera.) Who wants it? What can they touch? Then protect <b>that</b>.</p></div>
        <div class="note blue"><h4>🚪 Less is safer</h4><p>Each open port, each feature, each test command is a window. Remove everything that isn't needed in the product.</p></div>
        <div class="note pink"><h4>🧱 Several walls</h4><p>If one falls, the next one stands: length check <b>+</b> stack canary <b>+</b> MPU (“no running code from RAM”) <b>+</b> signed firmware.</p></div>
        <div class="note orange"><h4>🕵️ One key per device</h4><p>If somebody cracks <b>one</b> lamp, they should have one lamp. Not all of them.</p></div>
      </div>
    </div>
    ${FW.checklist("security", [
      "No default password that's the same everywhere",
      "Every piece of input has its length checked: UART, Bluetooth, network, files",
      "Updates are signed and checked in the device",
      "Debug port locked in the finished product, test commands removed",
      "One secret key per device, from a real random generator",
      "Encrypted connection, and the server's certificate is really checked",
      "Known libraries, known versions (SBOM, {{ch:law}})",
      "An address where people can report holes, and somebody who reads it",
    ])}
    ${deeper([["🔐 The Security Sketchbook", "../security/index.html"], ["🕵️ Cyber Sketchbook", "../Cybersecurity/index.html"]])}
    ${quiz([
      { q: "How did Mirai get into hundreds of thousands of devices?", opts: ["With a supercomputer", "It tried a short list of factory passwords", "By post"], ok: 1, why: "admin/admin, root/12345… That's all." },
      { q: "Why is one common key for all devices a bad idea?", opts: ["It uses more flash", "Whoever opens one device has the key to all of them", "It's slower"], ok: 1, why: "And somebody will open one. Guaranteed." },
      { q: "“We've invented our own encryption.” Good idea?", row: true, opts: ["Yes, nobody knows it", "No, take tested ones"], ok: 1, why: "Use AES, ChaCha20, SHA-256, Ed25519 from a library like Mbed TLS, or use the chip's hardware." },
    ])}
    ${recap(["Gadgets are attractive: always on, never watched, on your network.", "Same mistakes every time: passwords, open ports, missing checks, unsigned updates.", "Think like a burglar: threat model first.", "Several walls, few windows, one key per device."])}`,
  });

  FW.add({
    id: "secure-boot", part: "solid", level: 4, minutes: 13,
    title: "Secure boot & keys",
    tag: "How a chip with the brain of a toaster can tell a real update from a forgery.",
    html: () => `
    <div class="split">
      <div>
        <p>Glitch writes a fake Lumi firmware. It looks perfect. How can Lumi notice? With a <b>wax seal</b> that only Hazel can make, but that <b>everybody can check</b>.</p>
        <p>In computer language, this is a <b>digital signature</b>. And when each stage checks the seal of the next one, starting with something that nobody can change, you've got a <span class="hl">chain of trust</span>.</p>
      </div>
      ${stage("secure-boot", "The seal", "press a button")}
    </div>
    ${eli5(`<p>The king has <b>one</b> ring with which he presses his mark into hot wax. Every child in the country knows the mark from coins. So everybody can <b>check</b> it, but only the king can <b>make</b> it. And if somebody opens the letter and changes one word, the seal is broken.</p>`, "👑")}
    <div class="block"><h3 class="block-title">🧂 Two ingredients</h3>
      <div class="grid g2">
        <div class="note yellow"><h4>1️⃣ The hash: a fingerprint</h4><p>SHA-256 turns a file of any size into <b>32 bytes</b>. One changed letter → a completely different fingerprint. And you can't build a file that fits a given fingerprint.</p></div>
        <div class="note pink"><h4>2️⃣ The key pair</h4><p>A <b>private</b> key (the ring, in the safe) signs. The <b>public</b> key (the picture on the coin, in each device) checks. You may show it to everyone.</p></div>
      </div>
      ${flow([{ e: "📦", t: "firmware", c: "var(--n-green)" }, { e: "🖐️", t: "SHA-256", s: "32 bytes", c: "var(--n-yellow)" }, { e: "💍", t: "private key", s: "in the safe", c: "var(--n-red)" }, { e: "📜", t: "signature", s: "64 bytes", c: "var(--n-purple)" }, { e: "🏮", t: "Lumi checks", s: "public key", c: "var(--n-blue)" }], "Signing happens once at Hazel's place. Checking happens in each lamp at each start.")}
    </div>
    <div class="block"><h3 class="block-title">🧪 Sign it, then cheat</h3>
      ${lab("sign", "Sign & tamper", "Real SHA-256, tiny toy keys. Change one letter and see what Lumi says.")}
    </div>
    <div class="block"><h3 class="block-title">⛓️ The chain of trust</h3>
      ${seq({ title: "Who checks whom?", actors: [{ e: "🪨", n: "Boot ROM", c: "var(--n-red)" }, { e: "🚪", n: "Bootloader", c: "var(--n-orange)" }, { e: "🏮", n: "Lumi app", c: "var(--n-green)" }, { e: "🔥", n: "eFuses", c: "var(--n-purple)" }], steps: [
        { f: 0, t: 3, l: "which key?", n: "The boot ROM is cast in silicon. <b>Nobody</b> can change it. That's the “root of trust”. It reads the fingerprint of Hazel's public key from the eFuses: tiny fuses that can be burnt once and never mended." },
        { f: 0, t: 1, l: "seal ok?", n: "It checks the signature of the bootloader. Wrong? Then stop here, full stop." },
        { f: 1, t: 2, l: "seal ok?", n: "Now the bootloader can be trusted. It checks the application in the same way." },
        { f: 1, t: 3, l: "version ≥ 7?", n: "<b>Anti-rollback:</b> a counter in the fuses. Otherwise Glitch would install an <b>old, genuine</b> version with a known hole. Its seal would be perfect!" },
        { at: 2, l: "I'm real 🎉", n: "Every stage has been checked by the one before. The chain holds, as long as the first link does." },
      ] })}
    </div>
    <div class="block"><h3 class="block-title">🔒 Checking isn't hiding</h3>
      ${table(["Tool", "Protects against", "Doesn't protect against"], [
        ["<b>Signature</b> (secure boot)", "foreign or changed firmware", "curious people reading it"],
        ["<b>Encryption</b> (flash encryption)", "reading and copying", "alone: not against changes!"],
        ["<b>CRC</b>", "accidents, broken cables", "attackers: anyone can calculate it"],
        ["<b>Readout protection</b>", "screwdriver and probe", "very determined laboratories"],
        ["<b>TrustZone</b>", "a hacked app reading the keys: there's a second, secret room in the same chip", "bugs in the secret room itself"],
        ["<b>Secure element / TPM</b>", "keys being read at all: they never leave the little safe", "somebody who may <b>use</b> the safe"],
      ])}
    </div>
    <div class="block"><h3 class="block-title">🗝️ Looking after the ring</h3>
      ${dodont(["Keep the private key in a <b>hardware safe (HSM)</b>, two people needed for signing", "Separate keys for development and for products", "Put a <b>second</b> public key into the device, for the day the first one is lost", "Test the burning of fuses on a few chips first. There's no undo!", "Think of quantum computers for long-lived devices: ML-DSA or LMS/XMSS signatures"], ["Put the private key into Git. (Happens every week.)", "Email it, or leave it on the build laptop of a colleague who's leaving", "Write your own crypto, or compare secrets with <code>memcmp</code>: its running time gives away how many letters are right", "Switch on secure boot without a plan for repairs"])}
    </div>
    ${quiz([
      { q: "Which key is in the lamp?", row: true, opts: ["The public one", "The private one", "Both"], ok: 0, why: "The private one never leaves the safe. The public one may be known to all, it just mustn't be <b>exchanged</b>. That's why its fingerprint is in the fuses." },
      { q: "Why isn't a CRC enough?", opts: ["It's too short to look pretty", "An attacker can simply calculate a matching CRC for their fake", "It's too slow"], ok: 1, why: "You need something only Hazel can do: a signature." },
      { q: "Glitch installs the genuine, signed version 1.0 with a known hole. What stops that?", opts: ["The signature", "Anti-rollback", "Encryption"], ok: 1, why: "The seal is genuine! Only a counter of the lowest allowed version helps." },
    ])}
    ${recap(["Hash = fingerprint, signature = seal only you can make and everybody can check.", "The chain starts in unchangeable ROM and fuses.", "Anti-rollback blocks old, leaky versions.", "Signing protects from changes, encryption from reading. The private key belongs in a safe."])}`,
  });

  FW.add({
    id: "debugging", part: "solid", level: 3, minutes: 12,
    title: "Debugging: be a detective",
    tag: "The program is never wrong. It does exactly what you wrote. That's the problem.",
    html: () => `
    <div class="split">
      <div>
        <p>On a PC you get an error message. A chip just… <b>stops</b>. Or it blinks twice instead of once, every other Tuesday, if it's warm.</p>
        <p>Debugging isn't guessing and it isn't luck. It's <span class="hl">detective work</span>: look at the clues, make <b>one</b> guess, test it, cross it off. And you've got great tools: magnifying glasses for code, for wires and for time.</p>
      </div>
      ${stage("debugging", "The detective", "find Glitch")}
    </div>
    ${eli5(`<p>The biscuits are gone. A bad detective shouts: “It was the cat!” A good one looks: crumbs on the floor. They lead to the sofa. Cats don't like cinnamon. Little brother has cinnamon on his nose. <b>Case solved</b>, without one wrong accusation.</p>`, "🍪")}
    <div class="block"><h3 class="block-title">🧰 What's in the detective's bag?</h3>
      ${flips([
        { e: "💡", t: "An LED", c: "var(--n-yellow)", s: "always works", back: "<p>Switch it on at point X. Lights up? Then the code got this far. Ugly, and unbeatable when nothing else works yet.</p>" },
        { e: "🖨️", t: "printf / log", c: "var(--n-green)", s: "tells a story", back: "<p>With levels (error, warning, info, debug) and time. Careful: printing takes time and changes the timing. Faster: <b>RTT</b> over the debug probe.</p>" },
        { e: "⏸️", t: "Debug probe", c: "var(--n-blue)", s: "stops time", back: "<p>Breakpoints, step by step, look into variables and registers. With GDB or in VS Code. <b>Learn this first!</b></p>" },
        { e: "👁️", t: "Watchpoint", c: "var(--n-purple)", s: "underrated", back: "<p>“Stop as soon as <b>somebody</b> writes to this variable!” Catches memory pranksters in the act.</p>" },
        { e: "📊", t: "Logic analyser", c: "var(--n-pink)", s: "from € 10", back: "<p>Sees the wires: 8 lines at once, and translates I²C, SPI and UART into readable text.</p>" },
        { e: "📈", t: "Oscilloscope", c: "var(--n-orange)", s: "sees the truth", back: "<p>Shows real voltages: edges that are too slow, dips in the supply, noise. If the logic is right and it still doesn't work: look here.</p>" },
        { e: "🧵", t: "Trace", c: "var(--n-teal)", s: "a film", back: "<p>Records which task ran when (SystemView, Tracealyzer, Perfetto). Perfect for RTOS puzzles.</p>" },
        { e: "🦆", t: "The rubber duck", c: "var(--n-red)", s: "really!", back: "<p>Explain your code line by line to a rubber duck. Halfway through you say “…oh.”</p>" },
      ])}
    </div>
    <div class="block"><h3 class="block-title">🧪 Solve a case</h3>
      ${lab("bughunt", "Bug hunt", "Five broken programs. Read the symptom, find the culprit line.")}
    </div>
    <div class="block"><h3 class="block-title">💥 HardFault: reading the scene of the crime</h3>
      <p>The CPU did something impossible. Just before stopping, it put <b>eight registers on the stack</b>. Among them is the address of the guilty line.</p>
      ${board("crash", "Crash it yourself", "Run it and read the report. Which line was it?", { tab: "c" })}
      ${code({ lang: "sh", title: "from the address to the line", out: "light_set at lumi.c:42" })`
        # PC = 0x08001a3c from the crash report
        arm-none-eabi-addr2line -e lumi.elf -f 0x08001a3c
      `}
      <div class="note blue"><h4>💡 Keep the ELF file of each release!</h4><p>Without it, an address is only a number. With it, a customer's crash report from Norway points straight at line 42.</p></div>
    </div>
    <div class="block"><h3 class="block-title">👻 The usual suspects</h3>
      ${table(["What you see", "First suspects"], [
        ["Works in debug, not in release (-O2)", "missing <code>volatile</code>, uninitialised variable, race"],
        ["Works while you debug, not on its own", "“Heisenbug”: timing. Or debug keeps the clocks awake"],
        ["Crashes after hours", "stack overflow, memory leak, counter overflow (<code>millis()</code> after 49.7 days!)"],
        ["Values sometimes nonsense", "data shared with an interrupt, DMA and cache, loose contact"],
        ["I²C hangs", "missing pull-ups, wrong address, sensor without power"],
        ["Restarts when the motor starts", "voltage dip: capacitor, brown-out, separate supply"],
        ["Nothing works at all", "Is it plugged in? <b>Really?</b> Check voltage, ground, clock, reset. In this order."],
      ])}
    </div>
    <div class="block"><h3 class="block-title">🔍 The method</h3>
      ${steps([
        ["Reproduce it", "A bug you can call up at will is half solved. What makes it more frequent?"],
        ["Look, don't guess", "What exactly happens? Write it down. Facts only."],
        ["Cut it in half", "Is it in the hardware or the software? Before or after this line? Which commit? (<code>git bisect</code> halves for you.)"],
        ["Change ONE thing", "Otherwise you won't know what helped."],
        ["Understand it", "“It's gone, no idea why” means: it's <b>coming back</b>."],
        ["Build a trap", "A test that would have caught it ({{ch:testing}}). Then this bug never comes again."],
      ])}
    </div>
    ${quiz([
      { q: "A variable changes although nobody should be writing to it. Which tool?", opts: ["Watchpoint", "Oscilloscope", "More printf"], ok: 0, why: "The CPU stops at the exact instruction that did it." },
      { q: "“The bug disappears as soon as I add a printf.” What does that tell you?", opts: ["Leave the printf in", "It's about timing or memory layout: a race, or an overflow", "The compiler is broken"], ok: 1, why: "A Heisenbug. Use a trace or a pin and a logic analyser: they hardly disturb." },
      { q: "Nothing works. What do you check first?", row: true, opts: ["Power", "The compiler version", "The forum"], ok: 0, why: "Voltage, ground, clock, reset. Every professional has lost an afternoon to a cable." },
    ])}
    ${recap(["Reproduce → look → halve → change one thing → understand → test.", "Learn the debug probe early: breakpoints and watchpoints.", "A logic analyser shows the truth on the wires.", "A HardFault leaves an address: addr2line gives you the line."])}`,
  });

  FW.add({
    id: "testing", part: "solid", level: 3, minutes: 11,
    title: "Testing without tears",
    tag: "You can test a lamp without a lamp. Really.",
    html: () => `
    <div class="split">
      <div>
        <p>“I tried it, it worked.” Once. On your desk. In summer. And what about the 49th day? Or a name with an emoji? Or when the sensor is broken?</p>
        <p>The trick: <span class="hl">separate thinking from touching</span>. The thinking part (“at what brightness do I switch on?”) is pure logic. It runs on your PC too, <b>a thousand tests per second</b>, without any hardware at all.</p>
      </div>
      ${stage("testing", "The test pyramid", "press a button")}
    </div>
    ${eli5(`<p>Before a play there are three rehearsals. First, each one learns their <b>lines alone</b> in their room (quick, as often as you like). Then a few practise a <b>scene together</b>. At the end there's the <b>dress rehearsal</b> with costumes, light and music. That takes a whole evening, so you only do it a few times.</p>`, "🎭")}
    <div class="block"><h3 class="block-title">✂️ Make the code testable</h3>
      <div class="vs">
        ${code({ title: "😬 everything in one pot" })`
          void loop(void) {
              int v = ADC1->DR;         // needs a chip
              if (v < 300)
                  GPIOA->BSRR = 1 << 5; // needs a chip
          }
        `}
        <div class="mid">vs</div>
        ${code({ title: "😌 thinking | touching" })`
          // thinking: runs anywhere, also on a PC
          bool should_glow(int light, bool is_on) {
              if (is_on) return light < 350;
              return light < 300;
          }
          // touching: thin and boring
          led_set(should_glow(light_read(), on));
        `}
      </div>
      ${code({ title: "test_lumi.c: runs on the PC", out: "4 Tests 0 Failures 0 Ignored\nOK" })`
        void test_turns_on_in_the_dark(void)   { TEST_ASSERT_TRUE (should_glow(100, false)); }
        void test_stays_off_in_daylight(void)  { TEST_ASSERT_FALSE(should_glow(900, false)); }
        void test_does_not_flicker(void)       { TEST_ASSERT_TRUE (should_glow(320, true));
                                                 TEST_ASSERT_FALSE(should_glow(320, false)); }
        void test_edge(void)                   { TEST_ASSERT_FALSE(should_glow(300, false)); }
      `}
      <p>Usual tools: <b>Unity</b> + <b>Ceedling</b> (C), <b>GoogleTest</b> (C++), <b>Ztest</b> (Zephyr).</p>
    </div>
    <div class="block"><h3 class="block-title">🎭 Fakes: playing the sensor</h3>
      <p>What does Lumi do if the sensor dies? You can't break a real one for every test. But a <b>fake sensor</b> does whatever you say.</p>
      ${$c`
        int fake_value;
        int light_read(void) { return fake_value; }      // replaces the real driver in the test

        void test_broken_sensor_means_soft_light(void)
        {
            fake_value = -1;                              // "sensor doesn't answer"
            lumi_step();
            TEST_ASSERT_EQUAL(SOFT, lumi_brightness());   // never leave a child in the dark
        }
      `}
    </div>
    <div class="block"><h3 class="block-title">🔺 The whole pyramid</h3>
      ${table(["Level", "What", "How quick", "How often"], [
        ["🧐 Static analysis", "A program reads your code and finds suspicious things: cppcheck, clang-tidy, MISRA checkers. Compiler warnings count, too!", "seconds", "each save"],
        ["🧪 Unit tests on the PC", "pure logic, with fakes", "seconds", "each save"],
        ["🖥️ Simulator", "the real binary in a pretend chip: <b>QEMU</b>, <b>Renode</b>, Wokwi", "minutes", "each commit"],
        ["🔌 Hardware in the loop", "A real board in a rack. A second computer presses buttons, simulates sensors, measures the light", "minutes–hours", "each night"],
        ["🏠 Field test", "real people, real life", "weeks", "before each big release"],
      ])}
    </div>
    <div class="block"><h3 class="block-title">🐒 Fuzzing: let the monkey type</h3>
      <p>A program sends <b>millions of random messages</b> to your parser and watches which ones crash it. It finds holes nobody would ever think of. It runs on the PC, at night, for free: <code>libFuzzer</code>, <code>AFL++</code>. Everything that takes data from outside should go through it.</p>
      ${comic([
        { e: "🐒⌨️", say: "asdf%%%n\\xff", t: "The monkey types rubbish. Millions of times." },
        { e: "📦➡️🏮", say: "?", t: "Your parser has to swallow it all without crashing." },
        { e: "💥", say: "Got one!", t: "Message no. 3,481,220 crashes. The fuzzer makes it as short as possible." },
        { e: "🩹🧪", say: "Never again.", t: "You fix it, and the message becomes a test." },
      ])}
    </div>
    <div class="block"><h3 class="block-title">🤖 And a robot does it all</h3>
      ${code({ lang: "yaml", title: ".github/workflows/firmware.yml" })`
        on: [push]
        jobs:
          check:
            runs-on: ubuntu-latest
            steps:
              - uses: actions/checkout@v4
              - run: cmake --preset host && ctest --preset host     # unit tests on the PC
              - run: cppcheck --error-exitcode=1 src/
              - run: cmake --preset target && cmake --build --preset target
              - run: ./check_size.sh build/lumi.elf 180000          # still fits in flash?
      `}
      <p>Also measure the <b>size</b> each time. Otherwise you'll find out on the last day that it's 2 KB too much.</p>
    </div>
    ${quiz([
      { q: "Where do most of your tests run?", row: true, opts: ["On the PC", "On the real board", "At the customer's"], ok: 0, why: "Quick tests get run. Slow ones get postponed." },
      { q: "How do you test the reaction to a broken sensor?", opts: ["Break 100 sensors", "With a fake that reports an error", "Not at all"], ok: 1, why: "Error paths are the least tested and most needed part of any firmware." },
      { q: "What's hardware in the loop?", opts: ["A round circuit board", "Tests on real hardware, controlled by a computer", "A repair"], ok: 1, why: "The dress rehearsal, at night, without people." },
    ])}
    ${recap(["Separate thinking from touching: then logic can be tested on the PC.", "Fakes simulate broken sensors.", "Many quick tests at the bottom, few slow ones at the top.", "Fuzz everything that comes from outside. Let CI do it with each push."])}`,
  });

  FW.add({
    id: "safety", part: "solid", level: 4, minutes: 11,
    title: "When lives depend on it",
    tag: "Brakes, pacemakers, lifts, planes. Here, “have you tried turning it off and on again” isn't an answer.",
    html: () => `
    <div class="split">
      <div>
        <p>If Lumi crashes, it's dark for a second. If the firmware of a <b>pacemaker</b> crashes… So there are rules for devices that can hurt people. They sound dry. <b>Each one was written because something terrible happened.</b></p>
        <p>The most important idea is surprisingly simple: <span class="hl">assume that everything will break</span>. And then make sure that nobody gets hurt.</p>
      </div>
      ${stage("safety", "Three voters", "break one!")}
    </div>
    ${eli5(`<p>You ask <b>three friends</b> what time it is. Two say “three o'clock”, one says “quarter past nine”. You believe the two. And you tell the third one that their watch needs a new battery. Planes do exactly that, with computers.</p>`, "⌚")}
    <div class="block"><h3 class="block-title">🛟 How machines fail politely</h3>
      ${flips([
        { e: "🛑", t: "Fail safe", c: "var(--n-red)", back: "<p>In doubt: stop. A train without a signal brakes. A heater with a broken sensor goes <b>off</b>.</p>" },
        { e: "✈️", t: "Fail operational", c: "var(--n-blue)", back: "<p>Stopping isn't possible in the air! Then there must be a second or third system that takes over.</p>" },
        { e: "🗳️", t: "Vote: 2 out of 3", c: "var(--n-yellow)", back: "<p>Three computers calculate. The majority wins. The odd one out is switched off.</p>" },
        { e: "👯", t: "Lockstep", c: "var(--n-purple)", back: "<p>Two CPU cores in one chip do exactly the same, a few beats apart. A comparator watches. Different? Alarm! Found in brakes and steering.</p>" },
        { e: "🔀", t: "Different on purpose", c: "var(--n-green)", s: "diversity", back: "<p>Two teams, two chips, two languages. So that both don't make the <b>same</b> mistake.</p>" },
        { e: "🧷", t: "A simple last line", c: "var(--n-orange)", back: "<p>A thermal fuse, a mechanical stop, a separate relay. Something <b>without software</b> that always works.</p>" },
      ])}
    </div>
    <div class="block"><h3 class="block-title">🕯️ Four stories nobody should forget</h3>
      ${tabs([
        { label: "☢️ Therac-25", html: `<p><b>1985–87.</b> A radiation machine for cancer patients. Older models had a <b>mechanical lock</b>. It was replaced by software “because it's enough”. A race condition, plus a counter that overflowed, sometimes gave far too much radiation. At least six people were hurt; some died.</p><p class="note"><b>Lesson:</b> never take away the hardware protection. And take reports from users seriously.</p>` },
        { label: "🚀 Ariane 5", html: `<p><b>1996.</b> A 64-bit number was squeezed into 16 bits. On the older, slower rocket it always fitted. 37 seconds after the start: overflow, both computers off (both had the <b>same</b> software), explosion. Around 370 million dollars.</p><p class="note"><b>Lesson:</b> check old code again in the new situation. Two identical copies fail identically.</p>` },
        { label: "🚗 Toyota", html: `<p><b>2000s.</b> Some cars accelerated without being asked. Experts in a court case looked at the engine firmware and criticised: thousands of global variables, possible stack overflow, a watchdog fed from a timer interrupt. Whether it caused the accidents is disputed to this day; a NASA study found no proof.</p><p class="note"><b>Lesson:</b> messy code can't be proven innocent.</p>` },
        { label: "✈️ 737 MAX", html: `<p><b>2018–19.</b> A control program (MCAS) trusted <b>one single</b> sensor. When it was wrong, the plane kept pushing its nose down. 346 people died in two crashes.</p><p class="note"><b>Lesson:</b> never act strongly on one sensor, and tell people what the machine is doing.</p>` },
      ])}
    </div>
    <div class="block"><h3 class="block-title">📚 The rule books</h3>
      ${table(["For", "Rule book", "Levels"], [
        ["🏭 everything, the “mother”", "IEC 61508", "SIL 1–4"],
        ["🚗 cars", "ISO 26262 (+ ISO 21434 security)", "ASIL A–D"],
        ["✈️ planes", "DO-178C", "DAL E–A"],
        ["🏥 medical software", "IEC 62304", "Class A–C"],
        ["🚆 trains", "EN 50128 / EN 50716", "SIL 0–4"],
        ["🫖 household devices", "IEC 60730 / 60335", "Class A–C"],
      ])}
      <p>They all want the same thing: first think about what can go wrong (<b>hazard analysis</b>, FMEA). Then every requirement ↔ its code ↔ its test, without gaps (<b>traceability</b>). And it's somebody <b>else</b> who checks.</p>
    </div>
    <div class="block"><h3 class="block-title">📏 MISRA C: the seat belt for C</h3>
      <div class="vs">
        ${code({ title: "❌ allowed in C, but…" })`
          if (speed = 0)            // = instead of ==
              stop();
              warn();               // always runs!
          int *p = malloc(20);      // and if there's none left?
        `}
        <div class="mid">vs</div>
        ${code({ title: "✅ MISRA style" })`
          if (speed == 0U) {
              stop();
              warn();
          }
          static int32_t buffer[5]; // fixed, always there
        `}
      </div>
      <p>Over 200 rules; the newest edition is MISRA C:2025. Most are checked by a tool. Even for a lamp, many of them are a good habit: no recursion, no dynamic memory after start, every <code>switch</code> with a <code>default</code>, look at every return value.</p>
    </div>
    ${quiz([
      { q: "A kettle's temperature sensor reports −40 °C. What should the firmware do?", opts: ["Heat! It's cold", "Not believe it: heater off, show an error", "Wait a minute"], ok: 1, why: "A broken wire often looks like “very cold”. Check for plausibility, then fail safe." },
      { q: "Why wasn't a second computer enough for Ariane 5?", opts: ["It was too slow", "It ran the same software with the same bug", "It was switched off"], ok: 1, why: "Redundancy helps against broken parts, not against the same mistake twice." },
      { q: "How many computers do you need at least to find out <b>which one</b> is wrong?", row: true, opts: ["1", "2", "3"], ok: 2, why: "With two you only know <b>that</b> they disagree." },
    ])}
    ${recap(["Assume everything breaks, and plan a safe state.", "Two notice a mistake, three can outvote it.", "Keep a last line of defence without software.", "Standards demand: hazards first, every requirement tested, MISRA rules for C."])}`,
  });
})();
