/* Part 2 · Inside the chip — mcu, bits, cpu, memory, registers, clocks, datasheet */
(function () {
  const { stage, eli5, flips, table, quiz, recap, term, comic, flow, sketch, steps, seq, dodont, lab, board, stepper, deeper, bars, cells, tabs } = FW;

  FW.add({
    id: "mcu", part: "chip", level: 1, minutes: 9,
    title: "A whole computer in one crumb",
    tag: "Open the little black square and find a brain, a library, a notepad and a dozen tiny helpers.",
    html: () => `
    <div class="split">
      <div>
        <p>Your laptop has a processor here, memory there, a disk over there. A <b>microcontroller</b> (MCU for short) squeezes all of that into <span class="hl">one chip smaller than a fingernail</span>, often for less than the price of a chewing gum.</p>
        <p>It isn't strong. A laptop is a thousand times faster. But it's tiny, cheap, wakes up in a moment, and can live on a coin battery for years. Perfect for a lamp.</p>
      </div>
      ${stage("mcu", "Lift the lid", "press a button, or tap a block")}
    </div>
    ${eli5(`<p>A laptop is a big <b>hotel kitchen</b>: many cooks, huge fridges, deliveries. A microcontroller is a <b>camping stove</b>: one flame, one pot, everything in one bag. You wouldn't cook for 500 guests on it. But you can take it anywhere, and it's perfect for one good soup.</p>`, "🏕️")}
    <div class="block"><h3 class="block-title">🗺️ Who lives inside?</h3>
      ${flips([
        { e: "🧠", t: "CPU", c: "var(--n-pink)", back: "<p>The worker. Takes one instruction, does it, takes the next. Millions per second ({{ch:cpu}}).</p>" },
        { e: "📚", t: "Flash", c: "var(--n-yellow)", back: "<p>The library. Your firmware is stored here, and stays without power. 16 KB to 4 MB ({{ch:memory}}).</p>" },
        { e: "📝", t: "RAM", c: "var(--n-blue)", back: "<p>The notepad. Very fast, very small (2 KB to 1 MB), empty after every restart.</p>" },
        { e: "📍", t: "GPIO pins", c: "var(--n-green)", back: "<p>Legs that can be an ear or a mouth: read a button, drive an LED ({{ch:gpio}}).</p>" },
        { e: "⏱️", t: "Timers", c: "var(--n-orange)", back: "<p>Little stopwatches that count all by themselves while the CPU does something else ({{ch:timers}}).</p>" },
        { e: "🌡️", t: "ADC", c: "var(--n-purple)", back: "<p>Turns a voltage into a number, so the chip can read knobs, light and temperature ({{ch:analog}}).</p>" },
        { e: "💬", t: "UART, I²C, SPI", c: "var(--n-teal)", back: "<p>Three languages for talking to other chips ({{ch:uart}}, {{ch:i2c-spi}}).</p>" },
        { e: "🐶", t: "Watchdog", c: "var(--n-red)", back: "<p>Restarts everything when the program hangs ({{ch:watchdog}}).</p>" },
        { e: "📶", t: "Radio", c: "var(--n-yellow)", back: "<p>Some chips have Wi-Fi, Bluetooth or Thread built in ({{ch:radio-buses}}).</p>" },
      ])}
      <p>The helpers around the CPU are called <b>peripherals</b>. Firmware is, for the most part, the art of setting them up and then letting them work.</p>
    </div>
    <div class="block"><h3 class="block-title">🔬 How small is “small”?</h3>
      ${table(["", "🏮 Tiny MCU", "💙 Typical MCU", "📶 Wi-Fi MCU", "🍓 Small Linux computer", "💻 Laptop"], [
        ["Example", "ATtiny, CH32V003", "STM32, RP2350", "ESP32-S3, nRF54", "Raspberry Pi 5", "—"],
        ["Speed", "8–48 MHz", "64–600 MHz", "160–240 MHz", "2,400 MHz × 4", "5,000 MHz × 12"],
        ["Flash / disk", "8–16 KB", "128 KB–2 MB", "4–16 MB", "SD card, 32 GB", "1,000 GB"],
        ["RAM", "1–2 KB", "32 KB–1 MB", "512 KB (+8 MB)", "2–16 GB", "32 GB"],
        ["Price", "€ 0.10–0.50", "€ 1–8", "€ 2–4", "€ 50+", "€ 1,000"],
        ["Asleep on", "a millionth of an amp", "microamps", "microamps", "can't really sleep", "—"],
      ])}
    </div>
    <div class="block"><h3 class="block-title">🧬 The family names</h3>
      ${term([
        ["MCU · microcontroller", "CPU + flash + RAM + helpers in one chip. The hero of this book.", "var(--n-yellow)"],
        ["MPU · microprocessor", "Only the brain (with caches): memory sits outside. Usually runs Linux ({{ch:embedded-linux}}).", "var(--n-pink)"],
        ["SoC · system on chip", "A big one with everything: your phone's chip with CPU, GPU, radio, camera helper.", "var(--n-blue)"],
        ["DSP", "A CPU that's brilliant at repeated maths: sound, radio, motors.", "var(--n-green)"],
        ["FPGA", "A box of blank logic bricks. You don't write steps, you <b>wire up a circuit</b> with code.", "var(--n-purple)"],
        ["ASIC", "A chip made for exactly one job. Unbeatable, and unchangeable.", "var(--n-orange)"],
      ])}
      <p>The CPU inside comes in “dialects” too: <b>Arm Cortex-M</b> is the most common, <b>RISC-V</b> is the open newcomer that grows fast, and good old <b>AVR</b> and <b>8051</b> refuse to retire. Your C code hardly notices the difference; the compiler translates.</p>
    </div>
    ${quiz([
      { q: "What makes a microcontroller different from a laptop's processor?", opts: ["It's always faster", "CPU, memory and helpers are all in one small chip", "It can't be programmed"], ok: 1, why: "Everything in one package. That's why a lamp can have one." },
      { q: "What is a peripheral?", opts: ["A helper circuit next to the CPU, such as a timer", "The plastic case", "A computer mouse"], ok: 0, why: "Timers, ADC, UART… They work by themselves once your firmware has set them up." },
      { q: "You need a chip for a toy that must cost 20 cents and blink. What do you take?", opts: ["A Raspberry Pi 5", "A tiny 8-pin MCU", "An FPGA"], ok: 1, why: "Smallest thing that does the job. {{ch:decisions}} has more of these choices." },
    ])}
    ${recap(["A microcontroller is a complete little computer on one chip.", "Flash = library, RAM = notepad, CPU = worker, peripherals = helpers.", "Weak, but tiny, cheap, instant and thrifty."])}`,
  });

  FW.add({
    id: "bits", part: "chip", level: 1, minutes: 11,
    title: "Bits, bytes and hex",
    tag: "A chip only knows “on” and “off”. Eight little switches are enough for a surprising amount.",
    html: () => `
    <div class="split">
      <div>
        <p>A <b>bit</b> is one switch: 0 or 1. <b>Eight</b> bits are a <b>byte</b>, and a byte can be set in 256 different ways. That's enough for a number from 0 to 255, or a letter, or… <span class="hl">eight light switches</span>.</p>
        <p>That last idea is the special one. In apps, a byte is usually a number. In firmware it's very often <b>a row of switches</b>, where every bit has its own job: bit 3 is the red LED, bit 5 is the motor.</p>
      </div>
      ${stage("bits", "Eight switches", "tap a switch!")}
    </div>
    ${eli5(`<p>Count with your fingers, but cleverly. The thumb is worth <b>1</b>, the next finger <b>2</b>, then <b>4</b>, <b>8</b>, <b>16</b>. Thumb + middle finger = 1 + 4 = 5. With one hand you can count to <b>31</b>, with two hands to <b>1023</b>! (Careful with the number 4 in public.)</p>`, "🖐️")}
    <div class="block"><h3 class="block-title">🧪 Flip some bits</h3>
      ${lab("bits", "The bit flipper", "Tap the switches. Watch the same byte as binary, decimal, hex, a letter and a signed number.")}
    </div>
    <div class="block"><h3 class="block-title">🔢 Why everybody writes 0x…</h3>
      <p><b>Hex</b> is counting with 16 digits: 0–9, then A–F. One hex digit is <b>exactly four bits</b>, so two digits are a byte. After a while you see the switches through the number.</p>
      ${cells([
        { label: "binary", cells: [{ v: "1010", c: "var(--n-yellow)" }, { v: "0011", c: "var(--n-blue)" }, { v: "1111", c: "var(--n-pink)" }, { v: "0000", c: "var(--n-green)" }] },
        { label: "hex", cells: [{ v: "A", c: "var(--n-yellow)" }, { v: "3", c: "var(--n-blue)" }, { v: "F", c: "var(--n-pink)" }, { v: "0", c: "var(--n-green)" }] },
      ], "0b1010001111110000 = 0xA3F0. Which one would you rather read out on the phone?")}
    </div>
    <div class="block"><h3 class="block-title">🪄 The four spells every firmware uses</h3>
      ${$c`
        reg |=  BIT(3);      // SET:    switch 3 on,  leave the others alone
        reg &= ~BIT(3);      // CLEAR:  switch 3 off, leave the others alone
        reg ^=  BIT(3);      // TOGGLE: flip switch 3
        if (reg & BIT(3))    // TEST:   is switch 3 on?
      `}
      ${cells([
        { label: "reg", cells: ["0", "1", "0", "0", { v: "0", c: "var(--n-yellow)" }, "0", "1", "0"] },
        { label: "BIT(3)", cells: ["0", "0", "0", "0", { v: "1", c: "var(--n-yellow)" }, "0", "0", "0"] },
        { label: "reg | BIT(3)", cells: ["0", "1", "0", "0", { v: "1", c: "var(--n-green)" }, "0", "1", "0"] },
      ], "BIT(3) is 1 << 3: a 1, pushed three places to the left. OR keeps everything and adds the 1. Bits are counted from 0, on the right.")}
      <p>The bit you hold up to the others is called a <b>mask</b>, like the stencil you spray paint through. Never write <code>reg = BIT(3)</code> when you mean <code>reg |= BIT(3)</code>: that switches <b>all the others off</b>. It's the classic first-week bug.</p>
    </div>
    <div class="block"><h3 class="block-title">🚧 Three traps with small numbers</h3>
      <div class="grid g3">
        <div class="card c-top" style="border-top-color:var(--pink)"><span class="e">🎡</span><h4>Overflow</h4><p>A byte holds 0–255. Add 1 to 255 and you get <b>0</b>, like a car's kilometre counter. Pac-Man's level 256 is broken for this reason!</p></div>
        <div class="card c-top" style="border-top-color:var(--teal)"><span class="e">➖</span><h4>Signed or not</h4><p>The same eight bits <code>0xFF</code> are <b>255</b> as <code>uint8_t</code> and <b>−1</b> as <code>int8_t</code>. The bits don't know. You have to.</p></div>
        <div class="card c-top" style="border-top-color:var(--orange)"><span class="e">🥚</span><h4>Endianness</h4><p><code>0x1234</code> needs two bytes. Which comes first? Most chips: <b>34</b>, then 12 (little-endian). Most networks: 12 first. Swap them by mistake and 1 °C becomes 256 °C.</p></div>
      </div>
      <p class="muted">The name comes from Gulliver's Travels, where two countries fight about which end of the egg to break.</p>
    </div>
    ${quiz([
      { q: "What is binary <code>00000110</code> in decimal?", row: true, opts: ["6", "110", "12", "3"], ok: 0, why: "4 + 2 = 6." },
      { q: "Switch on bit 5 of <code>reg</code> and leave the rest alone:", opts: ["<code>reg = BIT(5);</code>", "<code>reg |= BIT(5);</code>", "<code>reg &= BIT(5);</code>"], ok: 1, why: "The first one would also switch off all the others. The third one switches off all <i>but</i> bit 5." },
      { q: "A <code>uint8_t</code> holds 250. You add 10. What's in it?", row: true, opts: ["260", "255", "4", "An error"], ok: 2, why: "260 − 256 = 4. It silently wraps around. No error, no beep." },
    ])}
    ${recap(["A bit is a switch, a byte is eight of them: 0–255.", "One hex digit = four bits, so hex is binary for lazy people.", "Set with |=, clear with &= ~, toggle with ^=, test with &.", "Small numbers wrap around silently."])}`,
  });

  FW.add({
    id: "cpu", part: "chip", level: 2, minutes: 10,
    title: "How the CPU thinks",
    tag: "It can't think at all. It can only fetch, decode, execute. But oh, how quickly!",
    html: () => `
    <div class="split">
      <div>
        <p>The CPU knows maybe a hundred very simple instructions: copy this number, add these two, jump over there if that was zero. That's all. <span class="hl">Everything clever is a long chain of silly little steps.</span></p>
        <p>It does three things, forever: <b>fetch</b> the next instruction from flash, <b>decode</b> what it means, <b>execute</b> it. One round is often a single tick of the clock.</p>
      </div>
      ${stage("cpu", "Fetch, decode, execute", "step through it")}
    </div>
    ${eli5(`<p>A robot cook with a recipe book, who can only read <b>one line at a time</b> and has only <b>a few bowls</b> on the table. “Take apples into bowl 1.” “Take pears into bowl 2.” “Pour 2 into 1.” “Put bowl 1 in the fridge.” A finger on the page shows which line comes next. The bowls are the <b>registers</b>, the finger is the <b>program counter</b>.</p>`, "👩‍🍳")}
    <div class="block"><h3 class="block-title">🥣 The bowls on the table</h3>
      ${cells([
        { label: "work", cells: [{ v: "r0", c: "var(--n-yellow)" }, { v: "r1", c: "var(--n-yellow)" }, { v: "r2", c: "var(--n-yellow)" }, { v: "…", c: "var(--n-yellow)" }, { v: "r12", c: "var(--n-yellow)", s: "numbers in use right now" }] },
        { label: "special", cells: [{ v: "sp", c: "var(--n-blue)", s: "stack pointer: top of the paper pile" }, { v: "lr", c: "var(--n-green)", s: "link register: where to return to" }, { v: "pc", c: "var(--n-pink)", s: "program counter: the finger on the page" }] },
      ], "The 16 registers of an Arm Cortex-M chip. A CPU can only calculate with what's in a register.")}
    </div>
    <div class="block"><h3 class="block-title">🔬 Watch Chip add apples and pears</h3>
      <p>This is one line of C: <code>fruit = apples + pears;</code>. Press <b>⚡ Flash &amp; run</b> and watch in slow motion, or press <b>👣 Step</b> and go at your own speed. Then open <b>🔬 Inside the chip</b> and watch the registers.</p>
      ${board("cpu", "Slow-motion CPU", "Load, load, add, store: that's how one line of C really happens.", { tab: "asm", speed: "0.002" })}
      <p>Why so many steps? Because the numbers live in RAM, and the CPU can't add in RAM. It has to <b>load</b> them into registers, <b>add</b>, and <b>store</b> the result. Remember this: it will explain a very sneaky bug in {{ch:interrupts}}.</p>
    </div>
    <div class="block"><h3 class="block-title">📖 A tiny dictionary</h3>
      ${table(["Instruction", "In plain words", "Like in C"], [
        ["<code>ldr r0, [r1]</code>", "go to the address in r1, bring the number into r0", "<code>x = *p;</code>"],
        ["<code>str r0, [r1]</code>", "carry r0 to the address in r1", "<code>*p = x;</code>"],
        ["<code>add r0, r0, r2</code>", "pour bowl 2 into bowl 0", "<code>x = x + y;</code>"],
        ["<code>cmp r0, #10</code>", "compare, and remember how it went", "<code>x &lt; 10 ?</code>"],
        ["<code>blt loop</code>", "if it was less: put the finger on “loop”", "<code>while (x &lt; 10)</code>"],
        ["<code>bl blink</code>", "note where we are, then jump to blink", "<code>blink();</code>"],
      ])}
      <p class="muted">Nobody writes whole products in assembly any more. But reading it helps enormously when you debug or when every microsecond counts.</p>
    </div>
    <div class="block"><h3 class="block-title">🏎️ Tricks for more speed</h3>
      <div class="grid g3">
        <div class="note"><h4>🏭 Pipeline</h4><p>While one instruction is executed, the next is decoded and the one after that is fetched. Like a laundry: wash, dry and fold at the same time.</p></div>
        <div class="note pink"><h4>📌 Cache</h4><p>Flash is slow. Bigger chips keep the last few pages on the desk instead of walking to the library each time.</p></div>
        <div class="note blue"><h4>🧮 FPU</h4><p>A special calculator for numbers with a decimal point. Chips without one must do it in software: <b>10 to 50 times slower</b> ({{ch:optimise}}).</p></div>
      </div>
    </div>
    ${quiz([
      { q: "What does the program counter hold?", opts: ["How many programs are installed", "The address of the next instruction", "The battery level"], ok: 1, why: "It's the finger on the page. A jump simply puts a new address into it." },
      { q: "Why does <code>a = b + c</code> need about four instructions?", opts: ["The compiler is bad", "The numbers must be loaded into registers, added, and stored back", "C is slow"], ok: 1, why: "Load b, load c, add, store a. CPUs calculate in registers, not in RAM." },
      { q: "A chip runs at 100 MHz. How long is one clock tick?", row: true, opts: ["1 second", "1 millisecond", "10 nanoseconds"], ok: 2, why: "100 million ticks a second = 10 billionths of a second each. Light travels 3 metres in that time." },
    ])}
    ${recap(["Fetch, decode, execute: the CPU does millions of tiny, silly steps.", "It calculates only in registers: load, work, store.", "The program counter points at the next instruction. Jumps change it."])}`,
  });

  FW.add({
    id: "memory", part: "chip", level: 2, minutes: 11,
    title: "Flash, RAM and friends",
    tag: "A library, a notepad and a very long street with house numbers.",
    html: () => `
    <div class="split">
      <div>
        <p>A chip has two main memories. <b>Flash</b> remembers without power, but is slow to change: your <b>program</b> lives there. <b>RAM</b> is quick and easy to change, but <span class="hl">forgets everything when the power goes</span>: your <b>variables</b> live there.</p>
        <p>Everything has a <b>house number</b>, called an <b>address</b>. One long street: first the library, then the notepads, then (surprise!) the lights and motors.</p>
      </div>
      ${stage("memory", "Memory Street", "press a button")}
    </div>
    ${eli5(`<p><b>Flash</b> is a book, printed with ink. It's still there tomorrow, but you can't change a word without printing the page again. <b>RAM</b> is a whiteboard: write, wipe, write, wipe. But when the light goes out, a cleaning fairy comes and scribbles nonsense on it.</p>`, "📖")}
    <div class="block"><h3 class="block-title">🏘️ The street plan (memory map)</h3>
      ${sketch(820, 250, `
        <path d="M20 190 H800" class="ink"/>
        <rect x="40" y="90" width="200" height="100" rx="8" class="f-yellow ink"/><text x="140" y="125" text-anchor="middle" class="on-n">📚 FLASH</text><text x="140" y="148" text-anchor="middle" class="on-n small">program, fixed texts</text><text x="140" y="168" text-anchor="middle" class="on-n small">64 KB</text><text x="40" y="215" class="code">0x0000_0000</text>
        <rect x="310" y="120" width="120" height="70" rx="8" class="f-blue ink"/><text x="370" y="148" text-anchor="middle" class="on-n">📝 RAM</text><text x="370" y="170" text-anchor="middle" class="on-n small">variables, 8 KB</text><text x="310" y="215" class="code">0x2000_0000</text>
        ${["💡", "⏱️", "🌡️", "💬"].map((e, i) => `<rect x="${500 + i * 68}" y="135" width="58" height="55" rx="8" class="f-green ink"/><text x="${529 + i * 68}" y="171" text-anchor="middle" font-size="24">${e}</text>`).join("")}<text x="500" y="215" class="code">0x4000_0000</text><text x="636" y="122" text-anchor="middle">peripherals: houses that DO things</text>
        <text x="275" y="165" text-anchor="middle" font-size="26">🌳</text><text x="465" y="165" text-anchor="middle" font-size="26">🌳</text>
        <text x="410" y="45" text-anchor="middle" class="big">One street, every house has a number</text><text x="410" y="240" text-anchor="middle" class="small">between the blocks: empty land. Knock there and the chip faints (a HardFault)</text>`, "The memory map of our playground chip. Real chips look the same, only longer.")}
    </div>
    <div class="block"><h3 class="block-title">🧪 Where does it live?</h3>
      ${lab("where", "Sort the variables", "Every line of code gets a home. Tap the right one.")}
    </div>
    <div class="block"><h3 class="block-title">🥞 Inside RAM: the pile and the shelf</h3>
      <div class="split">
        <div>
          <p>RAM is shared by four tenants:</p>
          <ul><li><b>.data</b>: global variables with a start value (<code>int lives = 3;</code>). The value is <b>copied</b> from flash at the start.</li>
          <li><b>.bss</b>: global variables that start at zero.</li>
          <li><b>Heap</b>: things you ask for while running (<code>malloc</code>). Small firmware avoids it.</li>
          <li><b>Stack</b>: a pile of paper. Every function call puts a sheet with its local variables on top, and takes it away at the end.</li></ul>
          <p>The stack grows <b>down</b>, the rest grows <b>up</b>. If they meet: <b>stack overflow</b>, one of the nastiest bugs there is, because it silently scribbles over your variables.</p>
        </div>
        ${sketch(360, 330, `
          <rect x="90" y="20" width="180" height="290" rx="10" class="f-card ink"/>
          <rect x="90" y="20" width="180" height="80" rx="10" class="f-pink ink"/><text x="180" y="55" text-anchor="middle" class="on-n">🥞 stack</text><text x="180" y="78" text-anchor="middle" class="on-n small">local variables</text>
          <path d="M180 104 V146" class="ink s-red" marker-end="url(#arr)"/><text x="235" y="132" class="small">grows ↓</text>
          <text x="180" y="168" text-anchor="middle" class="small">free space</text>
          <path d="M180 205 V180" class="ink s-green" marker-end="url(#arr)"/>
          <rect x="90" y="208" width="180" height="32" class="f-green ink"/><text x="180" y="230" text-anchor="middle" class="on-n small">heap (if you must)</text>
          <rect x="90" y="240" width="180" height="34" class="f-blue ink"/><text x="180" y="263" text-anchor="middle" class="on-n small">.bss: zeros</text>
          <rect x="90" y="274" width="180" height="36" rx="8" class="f-yellow ink"/><text x="180" y="298" text-anchor="middle" class="on-n small">.data: start values</text>
          <text x="80" y="34" text-anchor="end" class="small">high</text><text x="80" y="306" text-anchor="end" class="small">low</text>`, "The RAM of a small chip", { narrow: true })}
      </div>
      ${board("overflow", "Pile it up until it falls", "Every call puts 40+ bytes on the stack. Open 🔬 Inside the chip and watch the 🥞 gauge.", { tab: "mem" })}
    </div>
    <div class="block"><h3 class="block-title">🗃️ The whole memory family</h3>
      ${table(["Memory", "Without power?", "Change it", "Used for"], [
        ["📝 SRAM", { c: "no", t: "forgets" }, "instantly, as often as you like", "variables, stack"],
        ["📚 NOR flash", { c: "yes", t: "remembers" }, "erase a whole block first; ~10,000–100,000 times", "the program"],
        ["💾 EEPROM", { c: "yes", t: "remembers" }, "byte by byte, slow; ~1 million times", "settings"],
        ["🧱 ROM", { c: "yes", t: "remembers" }, "never: made in the factory", "the chip maker's first bootloader"],
        ["🔥 eFuse / OTP", { c: "yes", t: "remembers" }, "once! You burn it", "keys, serial numbers ({{ch:secure-boot}})"],
        ["🧲 FRAM, MRAM", { c: "yes", t: "remembers" }, "instantly, practically without wear", "data loggers; costs more"],
        ["🗄️ NAND, eMMC", { c: "yes", t: "remembers" }, "big blocks, needs error correction", "photos, Linux systems"],
      ])}
    </div>
    ${quiz([
      { q: "Where does your program live while the lamp is unplugged?", row: true, opts: ["RAM", "Flash", "The stack"], ok: 1, why: "Flash keeps its contents without power." },
      { q: "Why do small firmwares avoid <code>malloc</code>?", opts: ["It's not allowed in C", "After weeks of running, the heap can end up full of small holes, and one day a request fails", "It's too new"], ok: 1, why: "That's called fragmentation. A lamp runs for years, so “usually fine” isn't enough. Use fixed buffers ({{ch:architecture}})." },
      { q: "What does <code>const</code> do to a big table in many embedded compilers?", opts: ["Keeps it in flash, so it costs no RAM", "Makes it faster", "Encrypts it"], ok: 0, why: "RAM is the scarce thing. Pictures, fonts and tables belong in flash." },
    ])}
    ${recap(["Flash: big, permanent, holds the program. RAM: small, quick, forgetful, holds the variables.", "Everything has an address on one long street, even the lights.", "The stack grows down and must never meet the rest.", "RAM is usually what you run out of first."])}`,
  });

  FW.add({
    id: "registers", part: "chip", level: 2, minutes: 11,
    title: "Registers: magic light switches",
    tag: "Write a number to a certain address, and a lamp goes on. This is the secret of all firmware.",
    html: () => `
    <div class="split">
      <div>
        <p>Remember the street with house numbers? Some houses aren't memory at all. They're <b>control panels</b>. If you write a <code>1</code> to address <code>0x4000_0004</code>, nothing is “saved”. Instead, <span class="hl">a metal leg of the chip jumps to 3.3 volts and a light goes on</span>.</p>
        <p>Such a magic address is called a <b>hardware register</b>. The whole trick is named <b>memory-mapped I/O</b>: hardware that looks like memory. There's no other magic. Wi-Fi, motors, screens: in the end, all of it is somebody writing numbers to special addresses.</p>
      </div>
      ${stage("registers", "The switchboard", "press a button")}
    </div>
    ${eli5(`<p>A wall with 32 light switches in a row, but the wall is on the <b>Moon</b>. You can't touch it. You can only send a postcard: “To house number 0x40000004: please set the switches to <b>0000 1000</b>.” The moment the card arrives, lamp number 3 lights up.</p>`, "📮")}
    <div class="block"><h3 class="block-title">🔢 A register, bit by bit</h3>
      ${cells([
        { label: "bit", cells: ["7", "6", "5", "4", "3", "2", "1", "0"] },
        { label: "GPIO_DIR", cells: [{ v: "0", c: "var(--n-blue)", s: "ear" }, { v: "0", c: "var(--n-blue)", s: "ear" }, { v: "1", c: "var(--n-orange)", s: "mouth" }, { v: "0", c: "var(--n-blue)", s: "ear" }, { v: "0", c: "var(--n-blue)", s: "ear" }, { v: "0", c: "var(--n-blue)", s: "ear" }, { v: "0", c: "var(--n-blue)", s: "ear" }, { v: "1", c: "var(--n-orange)", s: "mouth" }] },
        { label: "GPIO_OUT", cells: ["0", "0", { v: "1", c: "var(--n-yellow)", s: "💡" }, "0", "0", "0", "0", { v: "1", c: "var(--n-yellow)", s: "💡" }] },
      ], "One register sets the direction of every pin, another one the value. LED 0 and LED 5 are on.")}
      ${table(["Register", "Address", "What it does"], [
        ["<code>GPIO_DIR</code>", "<code>0x4000_0000</code>", "1 = this pin is an output"],
        ["<code>GPIO_OUT</code>", "<code>0x4000_0004</code>", "the value of every output pin"],
        ["<code>GPIO_SET</code>", "<code>0x4000_0008</code>", "write 1s: those pins go on, the rest stays"],
        ["<code>GPIO_CLR</code>", "<code>0x4000_000C</code>", "write 1s: those pins go off"],
        ["<code>GPIO_TGL</code>", "<code>0x4000_0010</code>", "write 1s: those pins flip"],
        ["<code>GPIO_IN</code>", "<code>0x4000_0014</code>", "read: what do the pins feel?"],
      ])}
      <p class="muted">These belong to our playground chip. On a real one the names differ (<code>GPIOA-&gt;BSRR</code>, <code>GPIO.out_w1ts</code>…), but the idea is the same everywhere.</p>
    </div>
    <div class="block"><h3 class="block-title">🔌 Now without any helper functions</h3>
      ${board("regs", "Bare metal", "No led_on() any more. Just numbers written to addresses. Step through it and watch GPIO_OUT.", { pick: ["regs", "blink"] })}
      <div class="grid g3">
        <div class="note"><h4>🎯 Mission 1</h4><p>Remove the <code>GPIO_DIR</code> line. Why does nothing glow any more?</p></div>
        <div class="note pink"><h4>🎯 Mission 2</h4><p>Replace <code>GPIO_SET = LED0;</code> by <code>*(volatile uint32_t *)0x40000008 = 1;</code>. It's <b>exactly</b> the same!</p></div>
        <div class="note blue"><h4>🎯 Mission 3</h4><p>Write to <code>0x40000777</code>. Meet the HardFault.</p></div>
      </div>
    </div>
    <div class="block"><h3 class="block-title">👻 volatile: “don't be clever here!”</h3>
      <p>The compiler loves shortcuts. “You read the same address twice? I'll remember the first answer!” That's fine for memory, and <b>terrible</b> for a register that changes by itself. The word <code>volatile</code> says: <span class="hl">really go there, every single time</span>.</p>
      <div class="vs">
        ${code({ title: "❌ without volatile" })`
          uint32_t *in = (uint32_t *)0x40000014;

          while (*in & 1) { }
          // The compiler reads it once.
          // Still 1? Then loop forever.
        `}
        <div class="mid">vs</div>
        ${code({ title: "✅ with volatile" })`
          volatile uint32_t *in =
              (volatile uint32_t *)0x40000014;

          while (*in & 1) { }
          // Looks at the pin every round.
        `}
      </div>
      <p>Use <code>volatile</code> for hardware registers and for variables that an interrupt changes. It does <b>not</b> make things safe to share between tasks; that needs more ({{ch:sharing}}).</p>
    </div>
    <div class="block"><h3 class="block-title">🧨 Registers with strange manners</h3>
      ${flips([
        { e: "🧹", t: "Write 1 to clear", c: "var(--n-pink)", back: "<p>To switch a flag <b>off</b>, you write a <b>1</b>. Sounds crazy, but it lets you clear one flag without touching its neighbours.</p>" },
        { e: "🫧", t: "Read to clear", c: "var(--n-blue)", back: "<p>Just <b>looking</b> changes it: after reading, the received letter is gone. Even your debugger can steal data this way!</p>" },
        { e: "🔐", t: "Locked", c: "var(--n-yellow)", back: "<p>Some registers ignore you until you have written a secret key first, so that a wild bug can't switch off the watchdog.</p>" },
        { e: "😴", t: "Asleep", c: "var(--n-purple)", back: "<p>On many chips a peripheral has no clock until you switch it on. Writing to it does… nothing. <b>The</b> most popular beginner trap on STM32.</p>" },
        { e: "🚫", t: "Reserved bits", c: "var(--n-orange)", back: "<p>“Do not change.” Really, don't. Read the register, change only your bits, write it back.</p>" },
        { e: "⚛️", t: "Set/clear twins", c: "var(--n-green)", back: "<p>Separate SET and CLR registers change bits in <b>one</b> step, so no interrupt can sneak in between ({{ch:interrupts}}).</p>" },
      ])}
    </div>
    ${quiz([
      { q: "What happens when you write to a hardware register?", opts: ["The number is stored for later, like in RAM", "Something in the hardware changes right away", "The program gets bigger"], ok: 1, why: "It's a control panel that looks like memory." },
      { q: "A loop waits for a register bit, but never notices the change. What is probably missing?", row: true, opts: ["<code>static</code>", "<code>volatile</code>", "<code>const</code>"], ok: 1, why: "Without volatile the compiler may read the register only once." },
      { q: "You configured the UART perfectly, but it's dead. First suspicion on many chips?", opts: ["Its clock isn't switched on", "The UART is broken", "The battery is upside down"], ok: 0, why: "Peripherals sleep to save power. Enable their clock first." },
    ])}
    ${recap(["Hardware is controlled by writing numbers to special addresses: memory-mapped I/O.", "Each bit of a register is a switch with its own meaning. The datasheet explains them.", "<code>volatile</code> forces the compiler to really look every time.", "Registers can behave strangely: read the fine print."])}`,
  });

  FW.add({
    id: "clocks", part: "chip", level: 2, minutes: 8,
    title: "The heartbeat",
    tag: "Tick, tick, tick. Without a clock, a chip is a photograph of itself.",
    html: () => `
    <div class="split">
      <div>
        <p>Inside every chip, a signal goes up and down, up and down, millions of times a second: the <b>clock</b>. Every “up” means <span class="hl">“everybody, take one step!”</span></p>
        <p>The beat comes from a slice of <b>quartz crystal</b> that really vibrates when you put electricity on it, or from a cheap little circuit inside the chip. It's then made faster or slower for each part of the chip.</p>
      </div>
      ${stage("clocks", "Gears of time", "press a button")}
    </div>
    ${eli5(`<p>A rowing boat! The drummer goes <b>boom… boom… boom…</b> and everybody rows on the beat. Faster drum, faster boat, but the rowers get tired sooner (and eat more!). No drum? Chaos.</p>`, "🥁")}
    <div class="block"><h3 class="block-title">🎼 Where the beat comes from</h3>
      ${table(["Source", "How exact?", "Good for"], [
        ["🔩 Internal RC oscillator", "±1–2 %: half an hour a day wrong!", "starting up, simple toys. Free, inside the chip."],
        ["💎 Quartz crystal", "±0.002 %: about 2 seconds a day", "USB, radio, good serial connections"],
        ["🕰️ 32.768 kHz watch crystal", "the same, and needs almost no power", "telling the time while everything else sleeps"],
        ["🌡️ TCXO (temperature-corrected)", "±0.0001 %", "GPS, LoRa, measuring"],
      ])}
      <p>Why 32,768? Halve it 15 times and you get <b>exactly 1</b>. So fifteen tiny dividers turn the crystal into one tick per second. Every quartz watch does this.</p>
    </div>
    <div class="block"><h3 class="block-title">⚙️ Faster with a PLL, slower with a divider</h3>
      ${flow([{ e: "💎", t: "Crystal", s: "8 MHz", c: "var(--n-yellow)" }, { e: "🎚️", t: "PLL", s: "× 9 = 72 MHz", c: "var(--n-pink)", a: "" }, { e: "🧠", t: "CPU", s: "72 MHz", c: "var(--n-blue)", a: "÷ 1" }, { e: "💬", t: "UART, I²C", s: "36 MHz", c: "var(--n-green)", a: "÷ 2" }, { e: "⏱️", t: "Timer", s: "1 MHz", c: "var(--n-orange)", a: "÷ 36" }], "A clock tree: one beat goes in, every part of the chip gets its own speed.")}
      ${lab("clock", "The clock mixer", "Choose a crystal, a multiplier and a timer setting. How often does the LED blink, and how hungry is the chip?")}
    </div>
    <div class="block"><h3 class="block-title">🔋 Speed costs energy</h3>
      <p>Twice the clock, roughly twice the current. So why not always go slowly? Because a fast chip is <b>finished sooner</b> and can go back to sleep. This is called <b>race to sleep</b>, and it often wins ({{ch:power}}).</p>
      ${dodont(["Start on the safe internal clock, then switch to the crystal and <b>check</b> that it's running", "Have a plan B: if the crystal is broken, continue on the internal clock", "Change timers and UART settings whenever you change the clock"], ["Wait forever for a crystal that never starts", "Run at full speed “just because it's possible”", "Forget flash wait states: at high speed flash needs a little pause per read"])}
    </div>
    ${quiz([
      { q: "Why does a watch crystal run at 32,768 Hz?", opts: ["It's a lucky number", "Halving it 15 times gives exactly one tick per second", "It's the fastest possible"], ok: 1, why: "2 to the power of 15 = 32,768." },
      { q: "Your serial text suddenly arrives as garbage after you made the chip faster. Why?", opts: ["The cable got hot", "The UART's speed is derived from the clock, so it changed too", "Letters can't go that fast"], ok: 1, why: "Everything that counts ticks must be recalculated ({{ch:uart}})." },
    ])}
    ${recap(["The clock is the drum beat: each tick, the chip takes one step.", "RC = cheap and sloppy, crystal = exact.", "A PLL multiplies, prescalers divide, so every part gets its own beat.", "More speed means more power, but also more sleep."])}`,
  });

  FW.add({
    id: "datasheet", part: "chip", level: 2, minutes: 10,
    title: "Datasheets, schematics and boards",
    tag: "1,400 pages. Nobody reads them all. Here's how to find the treasure.",
    html: () => `
    <div class="split">
      <div>
        <p>How do you know that address <code>0x4000_0004</code> is a light switch? Somebody wrote it down. Every chip comes with a <b>datasheet</b> (what it can do, how much voltage it survives) and a <b>reference manual</b> (every single register).</p>
        <p>They look terrifying. But they are <span class="hl">dictionaries, not novels</span>. You look up one word and close them again.</p>
      </div>
      ${stage("datasheet", "The treasure map", "press a button")}
    </div>
    ${eli5(`<p>You get a giant LEGO set. The <b>datasheet</b> is the note on the box: “4,000 pieces, for ages 9+, don't eat”. The <b>reference manual</b> explains what every special piece does. The <b>schematic</b> is the drawing of what your friend has already built with it. And the <b>errata</b> sheet says: “Sorry, piece 17 is a bit crooked. Turn it round.”</p>`, "🧱")}
    <div class="block"><h3 class="block-title">🗂️ Which paper tells me what?</h3>
      ${term([
        ["📄 Datasheet", "Voltages, currents, pins, speeds, sizes. Read this <b>before</b> you buy.", "var(--n-yellow)"],
        ["📘 Reference manual", "All registers and how each peripheral works. Open it <b>while</b> you program.", "var(--n-blue)"],
        ["🐞 Errata sheet", "The list of mistakes <b>in the chip itself</b>. Read it before you doubt your sanity.", "var(--n-red)"],
        ["🗺️ Schematic", "Which pin goes where on <b>this board</b>. LED on pin 5? It's written here.", "var(--n-green)"],
        ["🧪 Application note", "“How to measure a battery properly”: recipes by the chip maker.", "var(--n-purple)"],
        ["💻 SDK examples", "Working code to copy from. Start here, then read the manual to understand it.", "var(--n-orange)"],
      ])}
    </div>
    <div class="block"><h3 class="block-title">🧭 Five pages that matter most</h3>
      ${steps([
        "<b>Absolute maximum ratings.</b> Go above these and it smokes. Not “works less well”. <b>Smokes.</b>",
        "<b>Recommended operating conditions.</b> Where it feels well. Typically 1.8–3.6 volts. <b>5 volts on a 3.3 volt pin</b> is how most chips die.",
        "<b>Pinout and alternate functions.</b> One leg can be a UART, a timer or an ADC. Check that two things don't need the same leg!",
        "<b>The block diagram.</b> One picture of everything inside. Print it.",
        "<b>The register table</b> of the one thing you need today. Ignore the rest.",
      ])}
    </div>
    <div class="block"><h3 class="block-title">🗺️ Reading a tiny schematic</h3>
      ${sketch(780, 260, `
        <rect x="60" y="50" width="170" height="160" rx="10" class="f-teal ink"/><text x="145" y="120" text-anchor="middle" class="on-n big">chip</text>
        <text x="222" y="95" text-anchor="end" class="on-n small">PIN 5</text><text x="222" y="175" text-anchor="end" class="on-n small">PIN 8</text>
        <path d="M230 90 H300 l8 -12 12 24 12 -24 12 24 12 -24 8 12 H430" class="ink"/><text x="332" y="65" text-anchor="middle">330 Ω</text><text x="332" y="125" text-anchor="middle" class="small">resistor: “slow down!”</text>
        <path d="M430 70 L430 110 L465 90 Z" class="f-yellow ink"/><path d="M465 70 V110" class="ink"/><path d="M448 62 l10 -14 m4 18 l10 -14" class="ink s-accent" marker-end="url(#arrA)"/><text x="450" y="135" text-anchor="middle">LED</text>
        <path d="M465 90 H560 V112" class="ink"/><path d="M540 112 H580 M547 120 H573 M554 128 H566" class="ink"/><text x="605" y="125">GND, 0 volt</text>
        <path d="M230 170 H470" class="ink"/><path d="M470 170 L505 152 M510 170 H560 V190" class="ink"/><circle cx="470" cy="170" r="4" class="f-accent"/><circle cx="510" cy="170" r="4" class="f-accent"/><path d="M540 190 H580 M547 198 H573 M554 206 H566" class="ink"/><text x="490" y="205" text-anchor="middle">button</text>
        <path d="M340 170 V158" class="ink"/><text x="640" y="60" class="small">➜ firmware needs to know:</text><text x="640" y="82" class="small">LED = pin 5, 1 = on</text><text x="640" y="180" class="small">button = pin 8, 0 = pressed</text>`, "Zigzag = resistor, triangle = LED, three lines = ground. With these three you can already read half of a lamp.")}
      ${lab("resistor", "How big must the resistor be?", "Too small: the LED dies. Too big: it's dark. Ohm's law decides.")}
    </div>
    <div class="block"><h3 class="block-title">🪜 From toy to product</h3>
      ${flow([{ e: "🟢", t: "Dev board", s: "everything on it, plug in and go", c: "var(--n-green)" }, { e: "🍞", t: "Breadboard", s: "add sensors with wires", c: "var(--n-yellow)" }, { e: "🧩", t: "Own PCB", s: "your shape, only what's needed", c: "var(--n-blue)" }, { e: "🏭", t: "Product", s: "10,000 of them", c: "var(--n-pink)" }])}
    </div>
    ${deeper([["🔌 IoT Sketchbook: Ohm's law, PCBs, soldering", "../IOT/index.html"]])}
    ${quiz([
      { q: "Your code is right, the wiring is right, and the timer still misbehaves. Which paper do you open?", opts: ["The errata sheet", "The guarantee card", "The box"], ok: 0, why: "Chips have bugs too, and the makers list them, often with a workaround." },
      { q: "A pin says “absolute maximum 3.6 V”. You connect 5 V.", opts: ["It runs faster", "You may destroy the chip, right now or slowly", "The firmware corrects it"], ok: 1, why: "Use a level shifter or a voltage divider." },
      { q: "Where do you find out that the LED on your board is on pin 13?", row: true, opts: ["Datasheet of the chip", "Schematic of the board", "Errata"], ok: 1, why: "The chip maker doesn't know what somebody soldered to it." },
    ])}
    ${recap(["Datasheet = limits, reference manual = registers, schematic = what's connected, errata = known mistakes.", "Look things up, don't read front to back.", "Absolute maximum means smoke.", "Start with a dev board, finish with your own."])}`,
  });
})();
