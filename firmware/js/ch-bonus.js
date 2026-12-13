/* Bonus — cheatsheet, recipes, glossary, big-quiz */
(function () {
  const { table, quiz, tabs } = FW;

  FW.add({
    id: "cheatsheet", part: "bonus", num: null, level: 1, minutes: 6,
    title: "Cheat sheet",
    tag: "One page to pin above your desk.",
    html: () => `
    <div class="grid g2">
      <div class="note yellow"><h4>🧮 Bit tricks</h4>${$c`
        reg |=  (1u << n);        // set bit n
        reg &= ~(1u << n);        // clear bit n
        reg ^=  (1u << n);        // toggle bit n
        if (reg & (1u << n)) {}   // is bit n set?
        v = (reg >> 4) & 0x0F;    // read bits 4..7
      `}</div>
      <div class="note blue"><h4>🔢 Hex in your head</h4>${table(["hex", "binary", "dec"], [["0x1", "0001", "1"], ["0x5", "0101", "5"], ["0xA", "1010", "10"], ["0xF", "1111", "15"], ["0x10", "1 0000", "16"], ["0x80", "1000 0000", "128"], ["0xFF", "1111 1111", "255"], ["0x400", "—", "1,024"], ["0xFFFF", "—", "65,535"]])}</div>
    </div>
    <div class="block"><h3 class="block-title">📦 How much fits in?</h3>
      ${table(["Type", "Bytes", "From", "To"], [
        ["<code>uint8_t</code>", "1", "0", "255"], ["<code>int8_t</code>", "1", "−128", "127"],
        ["<code>uint16_t</code>", "2", "0", "65,535"], ["<code>int16_t</code>", "2", "−32,768", "32,767"],
        ["<code>uint32_t</code>", "4", "0", "4,294,967,295"], ["<code>int32_t</code>", "4", "−2.1 billion", "+2.1 billion"],
        ["<code>float</code>", "4", "about 7 digits", ""], ["<code>pointer</code>", "4 (32-bit chip)", "", ""],
      ])}
    </div>
    <div class="block"><h3 class="block-title">🔌 Which bus?</h3>
      ${table(["Bus", "Wires", "Speed", "Devices", "Good for"], [
        ["UART", "2 (TX, RX) + GND", "9,600–3 M bit/s", "1 ↔ 1", "log, GPS, modules"],
        ["I²C", "2 (SDA, SCL) + pull-ups", "100 k–1 M", "up to ~100, by address", "sensors, small displays"],
        ["SPI", "3 + one per device", "1–80 M", "one CS pin each", "flash, display, SD card"],
        ["CAN", "2 (twisted)", "1 M, FD up to 8 M", "dozens", "cars, machines"],
        ["USB", "2 + power", "12 M–many G", "tree", "computers"],
        ["RS-485", "2 (twisted)", "up to 10 M", "32+", "1 km through a factory"],
      ])}
    </div>
    <div class="block"><h3 class="block-title">🧮 Formulas</h3>
      <div class="grid g2">
        <div class="note green"><h4>💡 LED resistor</h4><div class="formula">R = (V − V<sub>LED</sub>) / I</div><p>(3.3 − 2.0) V / 5 mA = 260 Ω → take 270 Ω</p></div>
        <div class="note pink"><h4>⏱️ Timer</h4><div class="formula">f = clock / (PSC + 1) / (ARR + 1)</div><p>64 MHz / 6,400 / 10,000 = 1 Hz</p></div>
        <div class="note blue"><h4>📏 ADC → volts</h4><div class="formula">V = raw × V<sub>ref</sub> / (2ᴺ − 1)</div><p>2048 × 3.3 / 4095 = 1.65 V</p></div>
        <div class="note orange"><h4>🔋 Battery life</h4><div class="formula">hours = mAh / average mA</div><p>220 mAh / 0.01 mA = 22,000 h = 2.5 years</p></div>
        <div class="note purple"><h4>📡 UART</h4><div class="formula">letters/s = baud / 10</div><p>115,200 baud = 11,520 letters per second</p></div>
        <div class="note"><h4>📻 Sampling</h4><div class="formula">f<sub>sample</sub> > 2 × f<sub>signal</sub></div><p>Better 5–10 times</p></div>
      </div>
    </div>
    <div class="block"><h3 class="block-title">🚨 First aid</h3>
      ${table(["Symptom", "Check this"], [
        ["Nothing at all", "voltage → ground → reset pin → clock → boot pin"],
        ["Probe doesn't find the chip", "SWDIO/SWCLK swapped? “Connect under reset”. Is the port locked?"],
        ["UART prints rubbish", "baud rate, then the clock setting"],
        ["UART stays silent", "TX ↔ RX crossed? Common ground?"],
        ["I²C: no answer", "pull-ups? address shifted by one bit (0x3C / 0x78)? power?"],
        ["HardFault", "NULL pointer, array index, stack too small"],
        ["Restarts again and again", "read the reset cause: watchdog? brown-out?"],
        ["Button presses double", "debounce"],
      ])}
    </div>
    <div class="block"><h3 class="block-title">🛠️ Commands</h3>
      ${code({ lang: "sh", title: "the ones you'll need all the time" })`
        arm-none-eabi-gcc -mcpu=cortex-m4 -Os -g -Wall -Wextra -c main.c
        arm-none-eabi-size app.elf                   # flash and RAM used
        arm-none-eabi-objdump -d app.elf | less      # show the assembly
        arm-none-eabi-objcopy -O binary app.elf app.bin
        arm-none-eabi-addr2line -e app.elf 0x08001a3c
        openocd -f interface/cmsis-dap.cfg -f target/rp2040.cfg
        west build -b nrf52840dk/nrf52840 && west flash      # Zephyr
        idf.py set-target esp32c3 build flash monitor        # ESP-IDF
        arduino-cli compile -b arduino:avr:uno --upload -p /dev/ttyACM0
        picocom -b 115200 /dev/ttyUSB0               # read the serial port
      `}
    </div>
    <div class="block"><h3 class="block-title">🗂️ File endings</h3>
      ${table(["File", "What is it?"], [[".c / .h", "source code / announcement"], [".s", "assembly"], [".o", "compiled, not joined yet"], [".a", "a box of .o files (library)"], [".ld", "linker script: the map"], [".elf", "finished program + names and lines for debugging"], [".map", "who lives where, and how big?"], [".bin", "bare bytes"], [".hex / .srec", "bytes as text with addresses"], [".uf2", "drag it onto the USB drive"], [".svd", "names of all registers, for the debugger"], [".dts / .overlay", "device tree"]])}
    </div>`,
  });

  FW.add({
    id: "recipes", part: "bonus", num: null, level: 3, minutes: 10,
    title: "Copy-paste recipes",
    tag: "Twelve small pieces of C that turn up in nearly every project.",
    html: () => `
    <p>Short, tested ideas in plain C. Change the names, keep the thinking.</p>
    ${tabs([
      { label: "⏱️ Time", html: `<h4>Do something every X ms, without waiting</h4>${$c`
        static uint32_t last;
        if (millis() - last >= 500) {     // correct even after the overflow
            last += 500;                  // += : doesn't drift
            blink();
        }
      `}<h4>Wait for something, but not forever</h4>${$c`
        uint32_t start = millis();
        while (!sensor_ready()) {
            if (millis() - start > 100) return ERR_TIMEOUT;
        }
      `}` },
      { label: "👆 Button", html: `<h4>Debounce with a counter (call every 5 ms)</h4>${$c`
        bool button_pressed(void)         // true exactly once per press
        {
            static uint8_t history = 0;
            history = (history << 1) | read_pin();
            return history == 0x7F;       // 0 followed by seven ones: stable!
        }
      `}<h4>Short or long?</h4>${$c`
        if (down && !was_down) t0 = millis();
        if (!down && was_down) {
            if (millis() - t0 > 800) on_long();
            else                     on_short();
        }
        was_down = down;
      `}` },
      { label: "📈 Sensor", html: `<h4>Smooth it (low-pass, no float)</h4>${$c`
        static int32_t avg;               // 16 times the value, so nothing gets lost
        avg += raw - (avg >> 4);
        int32_t smooth = avg >> 4;
      `}<h4>Throw out the odd one (median of 3)</h4>${$c`
        int median3(int a, int b, int c)
        {
            if (a > b) { int t = a; a = b; b = t; }
            if (b > c) { b = c; }
            return a > b ? a : b;
        }
      `}<h4>No flicker at the threshold (hysteresis)</h4>${$c`
        if (light < 300) lamp = true;
        if (light > 400) lamp = false;    // in between: leave it as it is
      `}` },
      { label: "🍣 Buffer", html: `<h4>Ring buffer: interrupt in, main out</h4>${$c`
        #define SIZE 64                   // a power of two!
        static volatile uint8_t  buf[SIZE];
        static volatile uint16_t head, tail;

        bool put(uint8_t b)               // only from the interrupt
        {
            uint16_t next = (head + 1) & (SIZE - 1);
            if (next == tail) return false;   // full
            buf[head] = b;
            head = next;                  // publish LAST
            return true;
        }

        bool get(uint8_t *b)              // only from main
        {
            if (head == tail) return false;   // empty
            *b = buf[tail];
            tail = (tail + 1) & (SIZE - 1);
            return true;
        }
      `}` },
      { label: "🧮 CRC", html: `<h4>CRC-32, small and slow</h4>${$c`
        uint32_t crc32(const uint8_t *p, size_t n)
        {
            uint32_t crc = 0xFFFFFFFFu;
            while (n--) {
                crc ^= *p++;
                for (int i = 0; i < 8; i++)
                    crc = (crc >> 1) ^ (0xEDB88320u & -(crc & 1u));
            }
            return ~crc;
        }
      `}<p>Many chips have a CRC machine built in. Then it's nearly free.</p>` },
      { label: "💾 Settings", html: `<h4>Load safely, with a plan B</h4>${$c`
        typedef struct {
            uint16_t version;
            uint8_t  brightness, mode;
            uint32_t crc;                 // always the last member
        } settings_t;

        settings_t settings_load(void)
        {
            settings_t s;
            flash_read(SETTINGS_ADDR, &s, sizeof s);
            bool ok = s.crc == crc32((uint8_t *)&s, offsetof(settings_t, crc))
                   && s.version == SETTINGS_VERSION;
            return ok ? s : DEFAULTS;
        }
      `}` },
      { label: "🛡️ Protect", html: `<h4>Briefly undisturbed</h4>${$c`
        uint32_t state = __get_PRIMASK();
        __disable_irq();
        shared = shared + 1;              // a few lines at most!
        if (!state) __enable_irq();       // only if they were on before
      `}<h4>Compare secrets without giving hints</h4>${$c`
        bool same(const uint8_t *a, const uint8_t *b, size_t n)
        {
            uint8_t diff = 0;
            while (n--) diff |= *a++ ^ *b++;   // always equally long
            return diff == 0;
        }
      `}` },
      { label: "💥 Crash", html: `<h4>Save the scene of the crime (Cortex-M3/M4/M7)</h4>${$c`
        __attribute__((naked)) void HardFault_Handler(void)
        {
            __asm volatile(
                "tst lr, #4        \n"
                "ite eq            \n"
                "mrseq r0, msp     \n"
                "mrsne r0, psp     \n"
                "b crash_save      \n");
        }

        void crash_save(uint32_t *stack)
        {
            noinit_crash.magic = 0xDEADBEEF;   // RAM that isn't cleared at start
            noinit_crash.lr = stack[5];
            noinit_crash.pc = stack[6];        // ← the guilty line
            NVIC_SystemReset();
        }
      `}` },
    ])}`,
  });

  const G = [
    ["ABI", "Agreement on which register carries which argument."], ["ACPI", "Table in which PC firmware describes the hardware to the OS."], ["ADC", "Turns a voltage into a number."], ["Aliasing", "Measured too slowly: you see a wave that isn't there."], ["Anti-rollback", "Prevents old, leaky versions from being installed."], ["ASIL", "Safety level for cars, A to D."], ["Bare metal", "Firmware without an operating system."], ["Baud", "Signals per second on a serial wire."], ["BIOS", "Old PC firmware, predecessor of UEFI."], ["BMC", "Small helper computer in a server."], ["Bootloader", "Small program that checks and starts the big one."], ["Brick", "A device that's only good as a paperweight."], ["Brown-out", "Voltage too low. The chip is better held in reset."], ["BSP", "Board support package: what's special about this board."], [".bss", "Variables that start at zero."],
    ["CAN", "Robust two-wire bus in cars and machines."], ["CI", "Robot that builds and tests each change."], ["CRA", "EU law for secure products with software."], ["CRC", "Checksum that finds accidental damage."], ["Critical section", "A few lines that nobody may interrupt."], ["Cross compiler", "Runs on your PC, produces code for the chip."], ["DAC", "Turns a number into a voltage."], [".data", "Variables with a starting value. Copied from flash to RAM."], ["Deadlock", "Two wait for each other. Forever."], ["Debounce", "Ignore the trembling of a button."], ["Device tree", "Text file that lists which hardware is where."], ["DMA", "Porter that carries data without the CPU."], ["Driver", "Code that knows how to talk to one device."], ["Duty cycle", "What part of the time is “on”."], ["ECU", "Control unit in a car."], ["eFuse", "Bit that can only be burnt once."], ["ELF", "Program file with names and line numbers."], ["Endianness", "Which byte of a number comes first."], ["Errata", "List of mistakes in the chip. Read it!"], ["FPU", "Calculator for decimals."], ["Flash", "Memory that keeps its contents without power."], ["Fuzzing", "Throwing random input at it until it breaks."],
    ["GPIO", "Pin you can switch or read."], ["HAL", "Layer that hides the details of the chip."], ["HardFault", "The CPU was asked to do something impossible."], ["Hash", "Fingerprint of data."], ["Heap", "Memory that's borrowed on demand."], ["HIL", "Testing with real hardware, controlled by a computer."], ["Hysteresis", "Two limits instead of one. Prevents flicker."], ["I²C", "Two wires, many devices, each with an address."], ["Idle task", "Runs when nobody else wants to."], ["Interrupt", "Doorbell for the CPU."], ["ISR", "Function that's called when the bell rings."], ["JTAG", "Debug interface with four or five wires."], ["Jitter", "The beat wobbles."], ["Latency", "Time from the event to the reaction."], ["Linker", "Joins all the parts and gives out addresses."], ["LTO", "Optimising the whole program at once."], ["MCU", "Microcontroller: a whole computer in a chip."], ["Microcode", "Firmware inside the CPU."], ["MISRA C", "Rules for safe C."], ["MMU / MPU", "Guards of the memory."], ["MPU (processor)", "Processor that needs RAM and flash next to it."], ["Mutex", "One key, one owner."], ["NVIC", "Manages interrupts in ARM Cortex-M."], ["NVS", "Small storage for names and values in flash."], ["Open drain", "Pin that can only pull down."], ["OTA", "Update over the air."],
    ["Peripheral", "Helper machine inside the chip: timer, UART…"], ["PID", "Controller: present, past and future error."], ["PLL", "Makes a fast beat out of a slow one."], ["Polling", "Asking again and again."], ["POST", "Roll call when a PC starts."], ["Prescaler", "Divides the beat."], ["Priority inversion", "The important one waits for the unimportant one."], ["Pull-up", "Resistor that gives a pin a calm “1”."], ["PWM", "Switching quickly to look half bright."], ["Queue", "Letterbox between tasks."], ["Race condition", "The result depends on who's quicker."], ["RAM", "Quick notepad. Forgets everything without power."], ["Register", "Switch box at a fixed address, or the CPU's hand."], ["Reset vector", "First address the CPU looks at."], ["RISC-V", "Open instruction set."], ["Rollback", "Back to the previous version."], ["Root of trust", "The first link, which nobody can change."], ["RTOS", "Small operating system that keeps its deadlines."], ["SBOM", "List of software ingredients."], ["Secure boot", "Only starts signed firmware."], ["Semaphore", "Counter of tickets."], ["SoC", "Computer with everything in one chip."], ["SPI", "Fast bus with a select wire for each device."], ["Stack", "Pile of notes for function calls."], ["Startup code", "Runs before main() and tidies up."], ["SWD", "Debugging with two wires (ARM)."], ["Super-loop", "One endless loop does everything."],
    ["Task", "One job with its own loop and stack."], ["TinyML", "AI on a microcontroller."], ["TPM", "Little safe for keys in a PC."], ["TrustZone", "Secret room in the same chip."], ["UART", "Simple serial connection, two wires."], ["UEFI", "Today's PC firmware."], ["UF2", "Firmware you drag onto a USB drive."], ["Undefined behaviour", "C says: anything may happen. And it will."], ["Vector table", "Phone list: which event, which function."], ["volatile", "“Really look, every time!”"], ["Watchdog", "Restarts the chip if nobody pats it."], ["Watchpoint", "Stops when a certain variable is touched."], ["Wear levelling", "Share the wear so that no block dies early."], ["WFI", "“Wait for interrupt”: sleep until something happens."], ["XIP", "Running code directly from flash."], ["Yocto", "Kit for building your own Linux."],
  ];
  FW.add({
    id: "glossary", part: "bonus", num: null, level: 1, minutes: 6,
    title: "Glossary",
    tag: G.length + " words, one line each. Type to search.",
    html: () => `
    <div class="lab"><div class="lab-body"><label for="gq">🔎 Find a word</label><input id="gq" type="text" data-search="#glist" placeholder="e.g. watchdog" autocomplete="off"></div></div>
    <div class="terms" id="glist">${G.map(([t, d], i) => `<div class="term" style="--c:var(--n-${["yellow", "pink", "blue", "green", "purple", "orange", "teal"][i % 7]})"><b>${t}</b><span>${d}</span></div>`).join("")}</div>`,
  });

  FW.add({
    id: "big-quiz", part: "bonus", num: null, level: 3, minutes: 12,
    title: "The big quiz",
    tag: "Twenty-five questions from the whole book. Over twenty right? Hazel would hire you.",
    html: () => `
    <p>Each answer tells you which chapter explains it. No timer, no grades, and you can start again as often as you like.</p>
    ${quiz([
      { q: "Where does firmware live when the power is off?", opts: ["In RAM", "In flash"], ok: 1, why: "{{ch:memory}}" },
      { q: "What's 0xA in decimal?", opts: ["10", "16", "100"], ok: 0, why: "{{ch:bits}}" },
      { q: "Which register says what comes next?", opts: ["The stack pointer", "The program counter"], ok: 1, why: "{{ch:cpu}}" },
      { q: "<code>REG |= (1 << 3)</code> does what?", opts: ["Sets bit 3, leaves the others alone", "Writes the number 3"], ok: 0, why: "{{ch:registers}}" },
      { q: "What does a PLL do?", opts: ["Makes a faster beat from a slow one", "Saves the program"], ok: 0, why: "{{ch:clocks}}" },
      { q: "Who joins all .o files and gives out addresses?", opts: ["The compiler", "The linker"], ok: 1, why: "{{ch:toolchain}}" },
      { q: "Who copies .data from flash to RAM?", opts: ["The startup code, before main()", "The user"], ok: 0, why: "{{ch:boot}}" },
      { q: "How do you wait 500 ms without blocking?", opts: ["<code>delay(500)</code>", "Compare <code>millis()</code> with a remembered time"], ok: 1, why: "{{ch:super-loop}}" },
      { q: "A button counts three presses instead of one. What's missing?", opts: ["Debouncing", "A stronger finger"], ok: 0, why: "{{ch:gpio}}" },
      { q: "How do you make a digital pin look “half bright”?", opts: ["PWM", "ADC"], ok: 0, why: "{{ch:analog}}" },
      { q: "What belongs in an interrupt?", opts: ["All the work", "Raise a flag or store a byte, then leave"], ok: 1, why: "{{ch:interrupts}}" },
      { q: "Ten sensors on only two wires:", opts: ["I²C", "UART"], ok: 0, why: "{{ch:i2c-spi}}" },
      { q: "Who carries data without troubling the CPU?", opts: ["DMA", "HAL"], ok: 0, why: "{{ch:dma}}" },
      { q: "What does the D in PID do?", opts: ["Doubles everything", "Brakes when it changes quickly"], ok: 1, why: "{{ch:control}}" },
      { q: "Real time means:", opts: ["very fast", "guaranteed on time"], ok: 1, why: "{{ch:rtos}}" },
      { q: "What stopped the Mars Pathfinder again and again?", opts: ["Priority inversion", "Aliens"], ok: 0, why: "{{ch:sharing}}" },
      { q: "Best way to save battery?", opts: ["Sleep nearly all the time", "Type more slowly"], ok: 0, why: "{{ch:power}}" },
      { q: "Where do you pat the watchdog?", opts: ["In a timer interrupt", "In one place, when all is well"], ok: 1, why: "{{ch:watchdog}}" },
      { q: "What does erased flash look like?", opts: ["all 0xFF", "all 0x00"], ok: 0, why: "{{ch:storage}}" },
      { q: "When is a new firmware version final?", opts: ["After the download", "After it has passed its self-test"], ok: 1, why: "{{ch:ota}}" },
      { q: "Which key is in the device for checking updates?", opts: ["The public one", "The private one"], ok: 0, why: "{{ch:secure-boot}}" },
      { q: "A variable changes by magic. Which tool catches the culprit?", opts: ["A watchpoint", "A multimeter"], ok: 0, why: "{{ch:debugging}}" },
      { q: "How many computers do you need for a majority vote?", opts: ["Two", "Three"], ok: 1, why: "{{ch:safety}}" },
      { q: "First step when something's too slow?", opts: ["Measure", "Assembly"], ok: 0, why: "{{ch:optimise}}" },
      { q: "A new version for a million devices. How many first?", opts: ["All of them", "1 %"], ok: 1, why: "{{ch:fleet}}" },
    ])}
    <div class="note green big"><h4>🎓 Done?</h4><p>Then close the book, buy a board for five euros, and make something blink. <b>That's the moment when it really starts.</b></p></div>`,
  });
})();
