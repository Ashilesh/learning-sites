/* Part 3 · Writing firmware — c-language, toolchain, flashing, boot, playground, super-loop, state-machines */
(function () {
  const { stage, eli5, flips, table, quiz, recap, term, comic, flow, sketch, steps, seq, dodont, lab, board, stepper, deeper, bars, cells, tabs } = FW;

  FW.add({
    id: "c-language", part: "write", level: 2, minutes: 13,
    title: "C in one sitting",
    tag: "An old, small, sharp language. Like a good kitchen knife: wonderful, and it won't stop you cutting yourself.",
    html: () => `
    <div class="split">
      <div>
        <p>Most firmware is written in <b>C</b>, a language from 1972. It's small (you can learn all its words in an afternoon), quick, and it lets you touch <b>every address</b> directly. That's what firmware needs.</p>
        <p>The price: <span class="hl">C trusts you completely</span>. Write past the end of an array? “You're the boss.” So this chapter shows the useful bits <b>and</b> the sharp edges.</p>
      </div>
      ${stage("c-language", "Boxes and arrows", "press a button")}
    </div>
    ${eli5(`<p>A <b>variable</b> is a box with a label. A <b>pointer</b> is a note that says “look in box number 7”. If you copy the note, you don't get a second box, just a second note about the <b>same</b> box. And if the note says “box 0”, there's no box: you walk into a wall.</p>`, "📦")}
    <div class="block"><h3 class="block-title">📏 Boxes with a known size</h3>
      <p>On a small chip every byte counts, so say exactly how big the box should be:</p>
      ${table(["Type", "Bytes", "Range", "Use it for"], [
        ["<code>uint8_t</code>", "1", "0 … 255", "a byte, a pin number, a small counter"],
        ["<code>int8_t</code>", "1", "−128 … 127", "a small temperature"],
        ["<code>uint16_t</code>", "2", "0 … 65,535", "ADC values, milliseconds up to a minute"],
        ["<code>int32_t</code>", "4", "± 2.1 billion", "calculating in between"],
        ["<code>uint32_t</code>", "4", "0 … 4.29 billion", "registers, time in ms (wraps after <b>49.7 days</b>!)"],
        ["<code>bool</code>", "1", "true / false", "flags"],
        ["<code>float</code>", "4", "about 7 digits", "only if the chip has an FPU, or you have time"],
      ])}
      <p class="muted">The letters mean: <b>u</b>nsigned <b>int</b>eger, <b>8</b> bits, <b>t</b>ype. Plain <code>int</code> has a different size on different chips. That's why firmware people avoid it for anything that's stored or sent.</p>
    </div>
    <div class="block"><h3 class="block-title">👣 The tour in 12 lines</h3>
      ${stepper({ title: "A thermometer, line by line", code: `
        #define SENSOR_COUNT 3

        typedef struct {
            uint8_t  pin;
            int16_t  tenths;     // 235 = 23.5 °C
        } sensor_t;

        static sensor_t sensors[SENSOR_COUNT];

        bool too_hot(const sensor_t *s)
        {
            return s->tenths > 300;
        }`, steps: [
        { line: 1, note: "<b>#define</b>: a name for a number. Before compiling, the text is simply swapped. Now nobody has to ask what that 3 means." },
        { lines: [3, 4, 5, 6], note: "<b>struct</b>: several boxes glued together under one name. One sensor = its pin <b>and</b> its value." },
        { line: 5, note: "Whole numbers instead of decimals: store <b>tenths</b> of a degree. Cheap, exact and fast. A classic firmware habit." },
        { line: 8, note: "An <b>array</b>: three sensors in a row, numbered 0, 1, 2. There is no number 3! <b>static</b>: only this file may see it." },
        { line: 10, note: "A <b>pointer</b>: “<code>*s</code>” is not a copy of the sensor, only a note with its address. <b>const</b> is a promise: I'll look, but not touch." },
        { line: 12, note: "<code>s-&gt;tenths</code>: follow the arrow, open the box, take out “tenths”." },
      ] })}
    </div>
    <div class="block"><h3 class="block-title">🔑 Four words with special powers</h3>
      ${flips([
        { e: "👻", t: "volatile", c: "var(--n-pink)", back: "<p>“This can change behind your back.” For hardware registers and for anything an interrupt writes ({{ch:registers}}).</p>" },
        { e: "🗿", t: "const", c: "var(--n-yellow)", back: "<p>“Never changes.” Big tables marked <code>const</code> stay in flash and cost no RAM.</p>" },
        { e: "🤫", t: "static", c: "var(--n-blue)", back: "<p>On a function or global: private to this file. On a local variable: it <b>remembers</b> its value between calls.</p>" },
        { e: "🧷", t: "static_assert", c: "var(--n-green)", back: "<p>A check while compiling: <code>static_assert(sizeof(packet_t) == 12);</code> If somebody breaks it, it won't even build.</p>" },
      ], "g4")}
    </div>
    <div class="block"><h3 class="block-title">🔪 The sharp edges</h3>
      ${table(["Bug", "What it looks like", "What happens", "Protection"], [
        ["🏃 Off by one", "<code>for (i = 0; i &lt;= 8; i++) buf[i]</code> with 8 places", "scribbles over the neighbour variable", "<code>i &lt; sizeof buf</code>"],
        ["🕳️ NULL pointer", "<code>*p = 5;</code> when p is 0", "HardFault, if you're lucky", "check pointers that come from outside"],
        ["🧻 Local address", "<code>return &amp;local;</code>", "a note about a box that's gone", "compiler warnings on"],
        ["🧊 Uninitialised", "<code>int x; if (x) …</code>", "whatever was in RAM: different every day", "always give a start value"],
        ["🧮 Overflow", "<code>uint8_t c = a + b;</code>", "250 + 10 = 4", "calculate in a bigger type"],
        ["🧾 One equals sign", "<code>if (mode = 3)</code>", "sets mode to 3, always true", "<code>-Wall -Wextra -Werror</code>"],
      ])}
      <p>The most dangerous phrase in C is <b>undefined behaviour</b>: for some mistakes the language doesn't promise an error, or <i>anything at all</i>. It may work for months and fail after you update the compiler.</p>
      ${board("crash", "Step on a sharp edge", "Crash the pretend chip. Then fix it: give p a real address, for example &amp;box.", { pick: ["crash", "overflow"] })}
    </div>
    <div class="block"><h3 class="block-title">🦀 Is it always C?</h3>
      ${tabs([
        { label: "C", html: $c`
          while (1) {
              gpio_toggle(LED);
              delay_ms(500);
          }` },
        { label: "Rust", html: $rust`
          loop {
              led.toggle().unwrap();
              Timer::after_millis(500).await;   // sleeps meanwhile
          }` },
        { label: "MicroPython", html: $py`
          from machine import Pin
          import time

          led = Pin("LED", Pin.OUT)
          while True:
              led.toggle()
              time.sleep(0.5)` },
        { label: "Arduino C++", html: $c`
          void setup() { pinMode(LED_BUILTIN, OUTPUT); }

          void loop() {
              digitalWrite(LED_BUILTIN, !digitalRead(LED_BUILTIN));
              delay(500);
          }` },
      ])}
      <p><b>C</b> is everywhere. <b>C++</b> adds tools for big projects. <b>Rust</b> catches most of the sharp edges <i>while compiling</i>, at the same speed. <b>MicroPython</b> is the quickest way to try an idea, but needs more memory and is slower. Choosing is a topic of {{ch:frameworks}}.</p>
      ${deeper([["🦀 The Rust Sketchbook", "../rust/index.html"]])}
    </div>
    ${quiz([
      { q: "An array has 8 elements. Which is the last valid index?", row: true, opts: ["8", "7", "9"], ok: 1, why: "We start counting at 0. <code>buf[8]</code> belongs to somebody else." },
      { q: "Why do firmware people write <code>uint16_t</code> instead of <code>int</code>?", opts: ["It looks professional", "The size is exactly known on every chip", "It's faster to type"], ok: 1, why: "Especially important for registers, files and messages between devices." },
      { q: "How do you store 23.5 °C without decimals?", opts: ["As 23", "As 235 tenths", "As the text “23.5”"], ok: 1, why: "It's called fixed point. Simple, exact and quick." },
    ])}
    ${recap(["C is small, quick and lets you touch any address. It also trusts you blindly.", "Use types with a known size, names instead of magic numbers, and whole numbers.", "A pointer is a note with an address.", "Turn on all warnings and treat them as errors."])}`,
  });

  FW.add({
    id: "toolchain", part: "write", level: 2, minutes: 10,
    title: "From text to bits: the toolchain",
    tag: "Four machines in a row turn your words into the numbers a chip can eat.",
    html: () => `
    <div class="split">
      <div>
        <p>Chip can't read C. He only reads numbers. So a row of programs translates for him: the <b>toolchain</b>. Text goes in at one end, a file of bytes comes out at the other.</p>
        <p>You do this on your <b>PC</b>, for a completely <b>different</b> processor. That's why it's called a <span class="hl">cross-compiler</span>. The most common one has the poetic name <code>arm-none-eabi-gcc</code>.</p>
      </div>
      ${stage("toolchain", "The bit factory", "start the conveyor")}
    </div>
    ${eli5(`<p>You write a letter to a friend in Japan. First somebody fixes your abbreviations (<b>preprocessor</b>). Then a translator writes it in Japanese (<b>compiler</b>). Then it's written in neat characters (<b>assembler</b>). In the end, all pages are sorted, numbered and stapled together (<b>linker</b>). Now your friend can read it.</p>`, "💌")}
    <div class="block"><h3 class="block-title">🏭 Station by station</h3>
      ${flow([{ e: "📝", t: "main.c", s: "your text", c: "var(--n-yellow)" }, { e: "✂️", t: "Preprocessor", s: "#include, #define", c: "var(--n-orange)" }, { e: "🧠", t: "Compiler", s: "C → assembly", c: "var(--n-pink)" }, { e: "🔢", t: "Assembler", s: "assembly → main.o", c: "var(--n-purple)" }, { e: "📎", t: "Linker", s: "all .o files → one", c: "var(--n-blue)" }, { e: "📦", t: "firmware.bin", s: "ready to flash", c: "var(--n-green)" }])}
      ${lab("compiler", "Peek into the translator", "Type C on the left and see what Chip gets to read. It's the real compiler of our playground.")}
    </div>
    <div class="block"><h3 class="block-title">🧭 The linker script: who moves in where?</h3>
      <p>The linker must know the street plan of <b>this</b> chip. You tell it in a small file. Looks scary, says only: “flash starts here, RAM starts there; code goes to flash, variables to RAM”.</p>
      ${code({ lang: "ld", title: "linker.ld (simplified)" })`
        MEMORY {
            FLASH (rx)  : ORIGIN = 0x00000000, LENGTH = 64K
            RAM   (rwx) : ORIGIN = 0x20000000, LENGTH = 8K
        }

        SECTIONS {
            .vectors : { *(.vectors) } > FLASH          /* must come first */
            .text    : { *(.text*) *(.rodata*) } > FLASH /* code and constants */
            .data    : { *(.data*) } > RAM AT > FLASH    /* lives in RAM, born in flash */
            .bss     : { *(.bss*)  } > RAM               /* zeros */
        }
      `}
    </div>
    <div class="block"><h3 class="block-title">📦 What comes out?</h3>
      ${term([
        [".elf", "Everything: bytes, addresses, names, line numbers. For the <b>debugger</b>.", "var(--n-yellow)"],
        [".bin", "Only the naked bytes. The smallest one, good for updates.", "var(--n-green)"],
        [".hex", "The bytes as readable text with addresses and checksums. For flashing tools.", "var(--n-blue)"],
        [".uf2", "Made for drag and drop: copy it onto the USB drive “RPI-RP2”, done.", "var(--n-pink)"],
        [".map", "The table of contents: who takes how much space. Open it when flash is full!", "var(--n-orange)"],
      ])}
      ${$sh`
        $ make
        arm-none-eabi-gcc -mcpu=cortex-m4 -Os -Wall -Wextra -Werror -g3 -c main.c -o main.o
        arm-none-eabi-gcc -T linker.ld main.o startup.o -Wl,-Map=lumi.map -o lumi.elf
        arm-none-eabi-size lumi.elf
           text    data     bss     dec     hex filename
          14212     108    2204   16524    408c lumi.elf
      `}
      <div class="formula">flash used = text + data &nbsp; (14,320 bytes)<br>RAM used &nbsp; = data + bss &nbsp;&nbsp; (2,312 bytes) + stack</div>
    </div>
    <div class="block"><h3 class="block-title">🎚️ The magic switches</h3>
      ${table(["Switch", "Meaning"], [
        ["<code>-O0</code>", "Translate word by word. Slow and big, but easy to debug"],
        ["<code>-Og</code>", "A little clever, still debuggable: good for every day"],
        ["<code>-Os</code> / <code>-O2</code>", "As small / as quick as possible: good for the product"],
        ["<code>-Wall -Wextra -Werror</code>", "Tell me everything that looks fishy, and refuse to build"],
        ["<code>-g3</code>", "Add notes for the debugger. They stay in the .elf and cost <b>no</b> flash"],
        ["<code>-ffunction-sections</code> + <code>--gc-sections</code>", "Throw away functions that nobody calls"],
      ])}
      <p>“Works with -O0, breaks with -O2”? That's nearly never a compiler bug. It's usually a missing <code>volatile</code> or undefined behaviour in <b>your</b> code.</p>
    </div>
    ${quiz([
      { q: "What is a cross-compiler?", opts: ["An angry compiler", "It runs on one kind of computer and makes programs for another", "It translates C into Rust"], ok: 1, why: "Your PC compiles, the tiny chip runs." },
      { q: "“undefined reference to lamp_init”. Who is complaining?", row: true, opts: ["The preprocessor", "The compiler", "The linker"], ok: 2, why: "Every file was fine on its own, but when stapling them together, nobody had a page called lamp_init." },
      { q: "Flash is 100 % full. Where do you look first?", row: true, opts: ["The .map file", "The .bin file", "The schematic"], ok: 0, why: "It lists every function with its size. The villain is usually printf or a float library." },
    ])}
    ${recap(["Preprocess → compile → assemble → link.", "The linker script tells where flash and RAM are on this chip.", "ELF for debugging, BIN/HEX/UF2 for flashing, MAP for finding space hogs.", "Warnings on, always."])}`,
  });

  FW.add({
    id: "flashing", part: "write", level: 2, minutes: 8,
    title: "Getting it into the chip",
    tag: "A special cable, a secret handshake, and 14,320 bytes move house.",
    html: () => `
    <div class="split">
      <div>
        <p>Your program is a file on your PC. Writing it into the chip's flash is called <b>flashing</b> (or programming, or burning, from the days when it really burned).</p>
        <p>There are two ways. <b>The surgeon:</b> a <b>debug probe</b> grabs the chip from outside and writes its memory, even if the chip is empty. <b>The helper inside:</b> a small <span class="hl">bootloader</span> already in the chip receives the bytes and stores them itself.</p>
      </div>
      ${stage("flashing", "Feed the chip", "press a button")}
    </div>
    ${eli5(`<p>How do you teach a sleeping robot a new song? Either you <b>open the hatch</b> on its back and put in a new tape (the probe). Or the robot has a <b>little ear</b> that's always awake: “I'm listening, sing it to me, I'll write it down” (the bootloader).</p>`, "📼")}
    <div class="block"><h3 class="block-title">🚪 Five doors into a chip</h3>
      ${table(["Door", "What you need", "Feels like", "Can also debug?"], [
        ["🩺 <b>SWD</b> (2 wires) / <b>JTAG</b> (4–5 wires)", "a probe: ST-Link, J-Link, Debug Probe…", "the professional way: always works", { c: "yes", t: "yes! ({{ch:debugging}})" }],
        ["💬 <b>UART</b> bootloader", "a USB-serial adapter", "hold BOOT, press RESET, go", { c: "no", t: "no" }],
        ["🔌 <b>USB</b> (DFU or UF2)", "just the USB cable", "drag a file onto a little USB stick", { c: "no", t: "no" }],
        ["📡 <b>Over the air</b>", "a radio and your own updater", "happens at night ({{ch:ota}})", { c: "no", t: "no" }],
        ["🏭 <b>Gang programmer</b>", "a machine with many sockets", "8 to 100 chips at once ({{ch:production}})", { c: "no", t: "no" }],
      ])}
    </div>
    <div class="block"><h3 class="block-title">👣 What happens during those 3 seconds</h3>
      ${seq({ title: "Flashing with a probe", actors: [{ e: "💻", n: "PC", c: "var(--n-blue)" }, { e: "🩺", n: "Probe", c: "var(--n-yellow)" }, { e: "🤖", n: "Chip", c: "var(--n-teal)" }, { e: "📚", n: "Flash", c: "var(--n-orange)" }], steps: [
        { f: 0, t: 1, l: "here's lumi.hex", n: "Your tool (OpenOCD, pyOCD, probe-rs, the IDE) opens the file and talks to the probe over USB." },
        { f: 1, t: 2, l: "who are you?", n: "The probe wakes the debug door of the chip over two wires: SWDIO and SWCLK." },
        { f: 2, t: 1, l: "I'm an STM32G0", n: "The chip answers with its ID. Wrong chip selected? Stop here, before something breaks." },
        { f: 1, t: 2, l: "freeze!", n: "The CPU is halted in the middle of whatever it was doing." },
        { f: 2, t: 3, l: "erase blocks", n: "Flash can only be erased in whole blocks. Everything becomes 0xFF." },
        { f: 1, t: 3, l: "write bytes", n: "The new program moves in, page by page." },
        { f: 3, t: 1, l: "read back ✔", n: "<b>Verify:</b> is every byte really right? Cheap and worth it." },
        { f: 1, t: 2, l: "reset & run", n: "The chip wakes up as somebody new." },
      ] })}
    </div>
    <div class="block"><h3 class="block-title">⌨️ In the terminal</h3>
      ${tabs([
        { label: "Arm + probe", html: $sh`
          $ openocd -f interface/stlink.cfg -f target/stm32g0x.cfg \
                    -c "program lumi.elf verify reset exit"
          ** Programming Finished **
          ** Verified OK **` },
        { label: "ESP32", html: $sh`
          $ idf.py -p /dev/ttyUSB0 flash monitor
          Connecting....
          Wrote 182144 bytes at 0x00010000 in 2.4 seconds
          Hash of data verified.` },
        { label: "Zephyr", html: $sh`
          $ west build -b nucleo_g0b1re app
          $ west flash` },
        { label: "Rust", html: $sh`
          $ cargo embed --release
          # or, with probe-rs as the runner:
          $ cargo run --release` },
        { label: "Pico", html: $sh`
          # hold BOOTSEL, plug in the USB cable, then:
          $ cp lumi.uf2 /Volumes/RPI-RP2/` },
      ])}
    </div>
    <div class="block"><h3 class="block-title">😱 “It doesn't connect!”</h3>
      ${dodont(["Try another USB <b>cable</b>: many are for charging only and have no data wires", "Use “connect under reset”: it catches the chip before its program does something silly", "Check power and ground first; every probe needs a shared ground", "Keep a board that works, to compare with"], ["Use the debug pins (SWDIO/SWCLK) for an LED. You'll lock yourself out", "Let the firmware go to deep sleep in its first millisecond. No probe is that quick", "Enable <b>read-out protection</b> for fun: the highest level can't be undone, ever"])}
    </div>
    ${quiz([
      { q: "What can a debug probe do that a UART bootloader can't?", opts: ["Write firmware", "Freeze the running chip and look inside", "Use a cable"], ok: 1, why: "A probe controls the CPU itself, so it also works on an empty or crashed chip." },
      { q: "Why is flash erased before writing?", opts: ["For privacy", "Writing can only turn 1s into 0s; only an erase brings back the 1s", "To make it lighter"], ok: 1, why: "That's how flash works, and it will matter again when we save settings ({{ch:storage}})." },
    ])}
    ${recap(["Flashing = erase, write, verify, reset.", "A probe (SWD/JTAG) works always and can debug. A bootloader needs only a simple cable.", "Cable, power, ground, pins: suspect them in this order.", "Don't lock yourself out of the debug pins."])}`,
  });

  FW.add({
    id: "boot", part: "write", level: 3, minutes: 10,
    title: "From power-on to main()",
    tag: "Before your first line runs, a lot has already happened. Let's watch it in super slow motion.",
    html: () => `
    <div class="split">
      <div>
        <p>You thought <code>main()</code> comes first? Not at all. When the power rises, RAM is full of rubbish, the clock has barely started, and <b>nobody</b> has put the number 3 into <code>int lives = 3;</code>.</p>
        <p>A little piece of code called the <b>startup code</b> tidies the room first. It's about 30 lines, you'll rarely change it, and <span class="hl">understanding it makes you the person others ask</span>.</p>
      </div>
      ${stage("boot", "Domino morning", "push the first one")}
    </div>
    ${eli5(`<p>You wake up. Before you can play, you have to open your eyes, find your glasses, put on your clothes and eat breakfast. Nobody calls that “playing”, but without it you'd run into a door in your pyjamas. The startup code is the chip's <b>morning routine</b>.</p>`, "🥣")}
    <div class="block"><h3 class="block-title">👣 The first millisecond</h3>
      ${stepper({ title: "Reset_Handler, the hidden main", lang: "c", code: `
        // the vector table: at the very start of flash
        const void *vectors[] = {
            &_stack_top,        // 0: where the stack begins
            Reset_Handler,      // 1: where to start
            NMI_Handler,
            HardFault_Handler,
            // … one entry per interrupt
        };

        void Reset_Handler(void)
        {
            // copy the start values from flash to RAM
            for (d = &_data, s = &_flash_data; d < &_edata; )
                *d++ = *s++;

            // fill the rest with zeros
            for (d = &_bss; d < &_ebss; )
                *d++ = 0;

            SystemInit();       // clocks
            main();             // finally: you!
            while (1) { }       // main should never return
        }`, steps: [
        { line: 1, note: "⚡ <b>0 µs.</b> The voltage rises. A guard circuit (power-on reset) holds the chip still until it's high enough." },
        { line: 3, note: "🥞 <b>1 µs.</b> The CPU reads the first 4 bytes of flash: “put the stack <b>here</b>”. Hardware does this, not code!" },
        { line: 4, note: "👉 It reads the next 4 bytes: the address of the very first function. And jumps there." },
        { lines: [13, 14], note: "📋 <b>.data</b>: <code>int lives = 3;</code> The 3 sleeps in flash. Now it's copied into RAM, where it can change." },
        { lines: [17, 18], note: "🧽 <b>.bss</b>: all variables without a start value become 0. In C you can rely on that, and this loop is the reason." },
        { line: 20, note: "🫀 <b>SystemInit</b>: start the crystal, switch to full speed, set the flash wait states." },
        { line: 21, note: "🚪 <b>~500 µs.</b> Finally: <code>main()</code>. Welcome home." },
        { line: 22, note: "♾️ If <code>main</code> ever returns, the chip would run into the wild. This last loop catches it." },
      ] })}
    </div>
    <div class="block"><h3 class="block-title">📇 The vector table: an emergency phone list</h3>
      ${cells([
        { label: "0x0000", cells: [{ v: "0x2000_2000", c: "var(--n-blue)", s: "start of the stack" }] },
        { label: "0x0004", cells: [{ v: "Reset", c: "var(--n-green)", s: "power on, reset button" }] },
        { label: "0x000C", cells: [{ v: "HardFault", c: "var(--n-red)", s: "something terrible happened" }] },
        { label: "0x003C", cells: [{ v: "SysTick", c: "var(--n-yellow)", s: "every millisecond" }] },
        { label: "0x0040…", cells: [{ v: "Timer, UART, pins…", c: "var(--n-purple)", s: "one number per interrupt" }] },
      ], "“If X happens, call Y.” The chip looks up the address here, all by itself ({{ch:interrupts}}).")}
    </div>
    <div class="block"><h3 class="block-title">🪜 Often there's more than one stage</h3>
      ${flow([{ e: "🧱", t: "Boot ROM", s: "burnt in by the chip maker", c: "var(--n-orange)" }, { e: "🚪", t: "Bootloader", s: "checks & updates", c: "var(--n-yellow)" }, { e: "🏮", t: "Application", s: "your Lumi code", c: "var(--n-green)" }], "Each one checks the next and hands over the keys ({{ch:bootloader}}, {{ch:secure-boot}}).")}
    </div>
    <div class="block"><h3 class="block-title">❓ Why did you wake up?</h3>
      <p>Good firmware asks this question first. A chip remembers the <b>reset cause</b>: power on, button, watchdog, low voltage, or a restart that you asked for yourself. Write it into the log. If a customer's lamp shows “watchdog” 40 times a day, you have a bug to find.</p>
      ${$c`
        switch (reset_cause()) {
            case RESET_POWER:    log("good morning");               break;
            case RESET_WATCHDOG: log("Rex woke me!"); crashes++;    break;
            case RESET_SOFTWARE: log("restarted after an update");  break;
        }
      `}
    </div>
    ${quiz([
      { q: "Who puts the 3 into <code>int lives = 3;</code> on a microcontroller?", opts: ["The compiler writes it into RAM", "The startup code copies it from flash to RAM at every start", "main()"], ok: 1, why: "RAM is empty at power-on, so somebody has to bring the value every time." },
      { q: "What are the very first things the CPU reads from flash (Cortex-M)?", opts: ["The word “Hello”", "The stack address and the address of Reset_Handler", "The Wi-Fi password"], ok: 1, why: "Entry 0 and entry 1 of the vector table." },
    ])}
    ${recap(["Reset → vector table → startup code → main().", "Startup copies .data, clears .bss and sets the clocks.", "The vector table is a phone list: event → function address.", "Always ask for the reset cause, and log it."])}`,
  });

  FW.add({
    id: "playground", part: "write", level: 1, minutes: 20,
    title: "The firmware playground",
    tag: "A pretend board, a real compiler, 22 programs to play with. Break everything.",
    html: () => `
    <div class="split">
      <div>
        <p>Everything on one board: 8 LEDs, Lumi, two buttons, a knob, a light sensor, a buzzer, a serial monitor, a timer, a watchdog and a little memory that survives power cuts.</p>
        <p>Choose an example, press <b>⚡</b>, and then <span class="hl">change something</span>. Reading code teaches you a bit. Breaking code teaches you a lot.</p>
        <p class="muted">Keys: <kbd>Ctrl</kbd>/<kbd>⌘</kbd> + <kbd>Enter</kbd> = flash &amp; run. <kbd>Esc</kbd> then <kbd>Tab</kbd> leaves the editor.</p>
      </div>
      ${stage("playground", "The big board", "press a button")}
    </div>
    ${board("blink", "The playground", "Pick an example, or write your own", { pick: ["all"] })}
    <div class="block"><h3 class="block-title">📋 What this chip can do</h3>
      ${table(["Function", "What it does", "Or with bare registers"], [
        ["<code>led_on(n)</code> <code>led_off(n)</code> <code>led_toggle(n)</code>", "one LED, n = 0…7", "<code>GPIO_SET</code> <code>GPIO_CLR</code> <code>GPIO_TGL</code>"],
        ["<code>led_write(bits)</code>", "all eight at once", "<code>GPIO_OUT</code>"],
        ["<code>button_pressed(BTN_A)</code>", "1 while it's held down", "<code>GPIO_IN</code>, pins 8 and 9, <b>0 = pressed</b>"],
        ["<code>delay_ms(n)</code> <code>millis()</code>", "wait / what time is it?", "<code>SYS_MS</code>"],
        ["<code>lamp(0…255)</code> <code>lamp_color(r,g,b)</code>", "Lumi's brightness and colour", "<code>PWM_DUTY</code> <code>PWM_RGB</code>"],
        ["<code>tone(hz)</code>", "the buzzer (switch the 🔇 on)", "<code>PWM_TONE</code>"],
        ["<code>adc_read(KNOB)</code> <code>(LIGHT)</code> <code>(TEMP)</code>", "0…4095", "<code>ADC_CHANNEL</code> <code>ADC_DATA</code>"],
        ["<code>print(text)</code> <code>printf(…)</code> <code>uart_getc()</code>", "serial monitor (%d %u %x %c %s)", "<code>UART_DATA</code> <code>UART_STATUS</code>"],
        ["<code>timer_start(ms)</code>", "calls <code>TIMER_IRQHandler()</code>", "<code>TIMER_CTRL</code> <code>_PRESC</code> <code>_TOP</code> <code>_CNT</code> <code>_FLAG</code>"],
        ["<code>button_irq(BTN_A)</code>", "calls <code>BUTTON_IRQHandler()</code>", "<code>GPIO_IRQ</code>"],
        ["<code>watchdog_start(ms)</code> <code>watchdog_feed()</code>", "Rex ({{ch:watchdog}})", "<code>WDT_TIMEOUT</code> <code>WDT_FEED</code>"],
        ["<code>nvm_read(a)</code> <code>nvm_write(a, v)</code>", "64 bytes that survive power cuts", "—"],
        ["<code>reset_cause()</code> <code>reboot()</code>", "why did I wake up? / restart", "<code>SYS_CAUSE</code> <code>SYS_REBOOT</code>"],
        ["<code>__WFI()</code> <code>__disable_irq()</code> <code>__enable_irq()</code>", "sleep / don't disturb / listen again", "—"],
      ])}
      <p class="muted">The language: C with int types, pointers, arrays, structs, enums, switch, #define and functions (up to 4 parameters). No float, no malloc, no #ifdef. 1 instruction = 1 µs.</p>
    </div>
    <div class="block"><h3 class="block-title">🏅 Challenges</h3>
      ${FW.checklist("playground", [
        "🐣 Blink LEDs 0 and 7 alternately",
        "🐣 Light the LED only while button A <b>and</b> B are pressed",
        "🐥 A binary counter on the 8 LEDs: 0, 1, 2 … 255",
        "🐥 Knight Rider: the light runs to the right and back to the left",
        "🐥 The knob sets the speed of the running light",
        "🦅 A reaction game: LED on after a random-ish time, print the milliseconds until A is pressed",
        "🦅 A code lock: A, B, B, A opens it (lamp on). Anything else starts again",
        "🦅 Send Morse code: type a letter, the lamp blinks it",
        "🐉 Two lamps of your own: breathing <b>and</b> reacting to the button, using only <code>__WFI()</code> and a timer, awake less than 5 %",
      ])}
    </div>
    ${recap(["You have a chip to play with. Nothing can break.", "Change one thing at a time, and guess the result before you press ⚡."])}`,
  });

  FW.add({
    id: "super-loop", part: "write", level: 2, minutes: 10,
    title: "Don't sleepwalk: blocking or not",
    tag: "The step that turns a beginner into a firmware developer: get rid of delay().",
    html: () => `
    <div class="split">
      <div>
        <p><code>delay_ms(2000)</code> means: stand still for two seconds with your eyes closed. During that time Chip doesn't see a button, doesn't hear a message, does <b>nothing</b>. That's called <b>blocking</b>.</p>
        <p>The cure: never <i>wait</i>, always <i>ask</i>. <span class="hl">“Is it time yet? No? Then I'll do something else.”</span> Suddenly one little loop can do ten jobs at once.</p>
      </div>
      ${stage("super-loop", "The juggler", "press a button")}
    </div>
    ${eli5(`<p>You put a cake in the oven for 40 minutes. The <b>blocking</b> cook stands in front of the oven and stares at it for 40 minutes, while the phone rings and the cat eats the cheese. The <b>non-blocking</b> cook looks at the <b>clock</b> now and then, and does the dishes, answers the phone and rescues the cheese.</p>`, "🎂")}
    <div class="block"><h3 class="block-title">🔌 Feel the difference</h3>
      <p>Both programs blink LED 0 slowly, and button <b>A</b> should switch LED 7. Run 😴 <b>Blocking</b> first and tap A a few times quickly. Annoying, isn't it? Now 🤹 <b>Non-blocking</b>.</p>
      ${board("blocking", "Sleepwalker or juggler?", "Tap A quickly in both versions", { pick: ["blocking", "nonblocking"] })}
    </div>
    <div class="block"><h3 class="block-title">⏰ The pattern to remember for life</h3>
      ${$c`
        uint32_t last = 0;

        while (1) {
            uint32_t now = millis();

            if (now - last >= 500) {     // half a second over?
                last += 500;             // plan the next one
                led_toggle(0);
            }

            read_buttons();              // all of these
            update_lamp();               // run thousands of times
            check_messages();            // per second
        }
      `}
      <div class="grid g3">
        <div class="note"><h4>➖ Why subtract?</h4><p><code>now - last &gt;= 500</code> still works when the counter <b>wraps around</b> after 49.7 days. <code>now &gt;= last + 500</code> doesn't. A famous airliner had to be restarted regularly because of such a counter ({{ch:timers}})!</p></div>
        <div class="note pink"><h4>📈 Why += ?</h4><p><code>last += 500</code> keeps the beat even if one round was late. <code>last = now</code> drifts a little more each time.</p></div>
        <div class="note blue"><h4>🤏 Short turns</h4><p>Every job must do a <b>small step</b> and return. One job that takes 300 ms makes all the others late.</p></div>
      </div>
    </div>
    <div class="block"><h3 class="block-title">🕰️ One loop, many rhythms</h3>
      ${sketch(800, 210, `
        <path d="M110 180 H780" class="ink" marker-end="url(#arr)"/><text x="770" y="205" class="small">time</text>
        ${[["🔘 buttons", 40, 14, "f-yellow"], ["🏮 fade", 80, 34, "f-orange"], ["🌡️ measure", 120, 130, "f-blue"]].map(([t, y, step, c]) => `<text x="10" y="${y + 18}">${t}</text>` + Array.from({ length: Math.floor(650 / step) }, (_, i) => `<rect x="${115 + i * step}" y="${y}" width="${Math.min(9, step - 4)}" height="26" rx="3" class="${c} thin"/>`).join("")).join("")}
        <text x="10" y="172" class="small">every 1, 20, 500 ms</text>`, "Cooperative multitasking: nobody is interrupted, everybody is polite. For many products this is all you ever need.")}
      <p>This design is called a <b>super-loop</b>. It's simple, easy to test, and has no nasty surprises. If it stops being enough, there are interrupts ({{ch:interrupts}}) and an RTOS ({{ch:rtos}}).</p>
    </div>
    ${quiz([
      { q: "Why doesn't the button react during <code>delay_ms(2000)</code>?", opts: ["The button is asleep", "The CPU is busy doing nothing, so nobody looks at the pin", "The LED uses up all the electricity"], ok: 1, why: "Blocking code blinds the whole program." },
      { q: "Which check survives the overflow of the millisecond counter?", opts: ["<code>if (now >= last + 500)</code>", "<code>if (now - last >= 500)</code>", "Both"], ok: 1, why: "With unsigned numbers, the subtraction gives the right distance even across the wrap." },
      { q: "One task in your super-loop takes 400 ms to write to a display. What now?", opts: ["Cut it into small steps, one per round", "Remove the other tasks", "Press the button longer"], ok: 0, why: "One line of pixels per round, and everybody stays happy." },
    ])}
    ${recap(["Blocking = eyes closed. Non-blocking = keep asking the clock.", "Pattern: <code>if (now - last >= period) { last += period; … }</code>", "Keep every step short. One slow job makes all others late.", "A super-loop is enough for a great many products."])}`,
  });

  FW.add({
    id: "state-machines", part: "write", level: 2, minutes: 10,
    title: "State machines",
    tag: "“What am I doing right now, and what could happen next?” The most useful idea in this book.",
    html: () => `
    <div class="split">
      <div>
        <p>A lamp with one button: touch it and it glows, touch again and it breathes, again and it's off. The <b>same</b> button does <b>different</b> things. So Lumi must know: <i>in which mood am I?</i> That mood is called a <b>state</b>.</p>
        <p>A <b>state machine</b> is a small map: bubbles are states, arrows are events. <span class="hl">You're always in exactly one bubble.</span> Draw it first, and the code writes itself.</p>
      </div>
      ${stage("state-machines", "The traffic light", "press a button")}
    </div>
    ${eli5(`<p>You are a state machine! States: <b>asleep</b>, <b>playing</b>, <b>eating</b>. Event “alarm clock”: asleep → playing. Event “pizza!”: playing → eating. But “pizza!” while asleep? Nothing happens. The same event means something different in a different state.</p>`, "🍕")}
    <div class="block"><h3 class="block-title">🗺️ Lumi's map</h3>
      ${sketch(800, 290, `
        ${[[110, 140, "OFF 🌑", "f-purple"], [330, 70, "GLOW 💡", "f-yellow"], [560, 70, "BREATHE 🌬️", "f-blue"], [690, 215, "AUTO 🌗", "f-green"]].map(([x, y, t, c]) => `<ellipse cx="${x}" cy="${y}" rx="82" ry="40" class="${c} ink"/><text x="${x}" y="${y + 6}" text-anchor="middle" class="on-n">${t}</text>`).join("")}
        <path d="M170 110 C210 80 225 72 242 70" class="ink" marker-end="url(#arr)"/><text x="180" y="72">touch</text>
        <path d="M414 65 H472" class="ink" marker-end="url(#arr)"/><text x="425" y="52">touch</text>
        <path d="M620 100 C660 130 675 150 682 170" class="ink" marker-end="url(#arr)"/><text x="675" y="125">touch</text>
        <path d="M606 225 C400 270 230 250 135 182" class="ink" marker-end="url(#arr)"/><text x="370" y="240">touch</text>
        <path d="M290 108 C260 160 220 165 190 155" class="dash" marker-end="url(#arr)"/><text x="262" y="180" class="small">1 hour over</text>
        <path d="M25 140 h-2" class="ink"/><circle cx="14" cy="140" r="8" class="f-accent"/><path d="M22 140 H27" class="ink" marker-end="url(#arr)"/>`, "Bubbles = states. Arrows = events. The black dot = where we start.")}
      ${lab("fsm", "Be the event", "Press the events and watch which arrow is taken. Some events do nothing in some states. That's a feature!")}
    </div>
    <div class="block"><h3 class="block-title">✍️ From map to code</h3>
      ${tabs([
        { label: "switch (classic)", html: $c`
          typedef enum { OFF, GLOW, BREATHE, AUTO } state_t;
          typedef enum { TOUCH, HOUR_OVER } event_t;

          static state_t state = OFF;

          void on_event(event_t e)
          {
              switch (state) {
              case OFF:
                  if (e == TOUCH)     state = GLOW;
                  break;
              case GLOW:
                  if (e == TOUCH)     state = BREATHE;
                  if (e == HOUR_OVER) state = OFF;
                  break;
              case BREATHE:
                  if (e == TOUCH)     state = AUTO;
                  break;
              case AUTO:
                  if (e == TOUCH)     state = OFF;
                  break;
              }
          }` },
        { label: "table (tidy)", html: $c`
          // the map itself, as data in flash
          static const struct { state_t from; event_t on; state_t to; } map[] = {
              { OFF,     TOUCH,     GLOW    },
              { GLOW,    TOUCH,     BREATHE },
              { GLOW,    HOUR_OVER, OFF     },
              { BREATHE, TOUCH,     AUTO    },
              { AUTO,    TOUCH,     OFF     },
          };

          void on_event(event_t e)
          {
              for (size_t i = 0; i < sizeof map / sizeof map[0]; i++)
                  if (map[i].from == state && map[i].on == e) {
                      leave(state);
                      state = map[i].to;
                      enter(state);
                      return;
                  }
              // no arrow? then nothing happens
          }` },
      ])}
    </div>
    <div class="block"><h3 class="block-title">🚦 A state machine with a clock</h3>
      ${board("traffic", "Red, red+yellow, green, yellow", "Change the order or the times. Add a button for pedestrians!", {})}
    </div>
    <div class="block"><h3 class="block-title">🍝 Why bother? Because of flags</h3>
      <p>Without a state machine people write <code>is_on</code>, <code>is_breathing</code>, <code>was_pressed</code>, <code>auto_mode</code>… Four yes/no flags give <b>16</b> combinations, and 12 of them are nonsense. Is the lamp off <i>and</i> breathing? One day it will be. With one <code>state</code> variable, nonsense can't even be written down.</p>
      ${dodont(["Draw the map on paper first", "Handle <b>time</b> as an event, too (“10 seconds are over”)", "Give every state an <b>exit</b>, also for errors", "Log every change: <code>GLOW → OFF (hour over)</code>. Debugging becomes reading"], ["A pile of booleans", "Block inside a state with <code>delay</code>", "Forget the event “nothing comes”: every wait needs a <b>timeout</b>"])}
    </div>
    ${quiz([
      { q: "How many states is a state machine in at one moment?", row: true, opts: ["None", "Exactly one", "As many as it likes"], ok: 1, why: "That's what makes it so easy to understand." },
      { q: "A washing machine waits for “door locked”. The sensor is broken and the event never comes. What's missing?", opts: ["A bigger drum", "A timeout that leads to an error state", "More flags"], ok: 1, why: "Every state where you wait for something needs a way out." },
    ])}
    ${recap(["State = what am I doing now. Event = what just happened. Arrow = what comes next.", "Draw it, then write it as a switch or a table.", "One state variable replaces a jungle of flags.", "Every waiting state needs a timeout."])}`,
  });
})();
