/* Part 4 · Talking to the world (1/2) — gpio, analog, timers, interrupts, uart */
(function () {
  const { stage, eli5, flips, table, quiz, recap, term, comic, flow, sketch, steps, seq, dodont, lab, board, stepper, deeper, bars, cells, tabs } = FW;
  /* a digital waveform as an SVG path: bits = "0110", one step = w px */
  const wave = (bits, x, y, w, h) => { let d = "", p = null; [...bits].forEach((b, i) => { const yy = b === "1" ? y : y + h; d += p === null ? `M${x} ${yy}` : p !== yy ? `V${yy}` : ""; d += `H${x + (i + 1) * w}`; p = yy; }); return d; };

  FW.add({
    id: "gpio", part: "world", level: 2, minutes: 11,
    title: "Pins: buttons and lights",
    tag: "Every metal leg can be an ear or a mouth. You decide. And buttons lie to you!",
    html: () => `
    <div class="split">
      <div>
        <p>The legs of a chip are called <b>GPIO</b>: <i>general purpose input/output</i>. As an <b>output</b>, a pin pushes 3.3 V (a 1) or pulls to 0 V (a 0). As an <b>input</b>, it feels which of the two is there.</p>
        <p>Sounds easy. But there are two classic surprises: a pin that's connected to <b>nothing</b> dreams up numbers, and <span class="hl">one press of a button looks like ten presses</span>.</p>
      </div>
      ${stage("gpio", "The bouncing button", "press the button")}
    </div>
    ${eli5(`<p>Drop a rubber ball. It doesn't stop when it hits the floor: <b>boing, boing, boing</b>, and then it's quiet. The tiny metal plates in a button do the same, only much quicker. You felt <b>one</b> press. Chip is so fast that he sees <b>every single boing</b>.</p>`, "🏀")}
    <div class="block"><h3 class="block-title">🎈 The floating pin</h3>
      <p>A button connects the pin to ground when pressed. And when it's <b>not</b> pressed? Then the pin hangs in the air and picks up any electricity around it, like an antenna. The answer is a <b>pull-up resistor</b>: a weak spring that gently pulls the pin to 1 until somebody presses.</p>
      ${sketch(780, 230, `
        <text x="190" y="28" text-anchor="middle" class="big">❌ floating</text><text x="580" y="28" text-anchor="middle" class="big">✅ pull-up</text>
        <rect x="40" y="90" width="90" height="70" rx="8" class="f-teal ink"/><text x="85" y="131" text-anchor="middle" class="on-n">chip</text><path d="M130 125 H220" class="ink"/><path d="M220 125 L252 106 M258 125 H310 V150" class="ink"/><path d="M292 150 H328 M299 158 H321 M306 166 H314" class="ink"/>
        <path d="M150 85 q8 -18 16 0 t16 0 t16 0 t16 0" class="ink s-red"/><text x="185" y="62" text-anchor="middle" class="small">0? 1? 0? 1? ¯\\_(ツ)_/¯</text>
        <rect x="430" y="90" width="90" height="70" rx="8" class="f-teal ink"/><text x="475" y="131" text-anchor="middle" class="on-n">chip</text><path d="M520 125 H610" class="ink"/><path d="M610 125 L642 106 M648 125 H700 V150" class="ink"/><path d="M682 150 H718 M689 158 H711 M696 166 H704" class="ink"/>
        <path d="M565 125 V108 l-9 -5 18 -9 -18 -9 18 -9 -9 -5 V56" class="ink s-green"/><text x="565" y="50" text-anchor="middle" class="small">3.3 V</text><text x="600" y="88" class="small">spring</text>
        <text x="190" y="205" text-anchor="middle" class="small">not pressed = nonsense</text><text x="580" y="205" text-anchor="middle" class="small">not pressed = 1 · pressed = 0</text>`, "With a pull-up, a pressed button reads 0. Upside down, but completely normal: it's called “active low”.")}
      ${board("button", "Take away the spring", "Run it: works. Now delete the GPIO_PULL line and run it again: LED 0 goes crazy.", {})}
    </div>
    <div class="block"><h3 class="block-title">🏀 Debouncing</h3>
      ${lab("bounce", "The bounce microscope", "Press the button and look at the first 30 milliseconds. Then switch on the filter.")}
      <p>The simplest recipe: believe a change only when it has been stable for about <b>20 ms</b>.</p>
      ${$c`
        #define STABLE_MS 20

        bool button_update(bool raw)          // call it every loop
        {
            static bool     stable = false, last_raw = false;
            static uint32_t since  = 0;

            if (raw != last_raw) {            // it moved: start the stopwatch
                last_raw = raw;
                since    = millis();
            }
            if (millis() - since >= STABLE_MS)
                stable = raw;                 // quiet long enough: believe it
            return stable;
        }
      `}
    </div>
    <div class="block"><h3 class="block-title">🎚️ The settings of a pin</h3>
      ${table(["Setting", "Meaning", "Use it for"], [
        ["Output, push-pull", "actively drives 1 <b>and</b> 0", "LEDs, signals: the normal one"],
        ["Output, open-drain", "can only pull down; a resistor does the 1", "shared wires like I²C: nobody can fight"],
        ["Input + pull-up / pull-down", "listens, with a spring to 1 or 0", "buttons, switches"],
        ["Analog", "the digital part is switched off", "ADC, and unused pins (saves power)"],
        ["Alternate function", "the pin belongs to a helper (UART, PWM…)", "everything in the next chapters"],
      ])}
      <p>One pin can deliver about <b>4 to 20 mA</b>: enough for a small LED. A motor needs 100 times more. Then the pin only presses the “doorbell” of a <b>transistor</b>, and the transistor switches the big current.</p>
      ${deeper([["🔌 IoT Sketchbook: transistors, motors, sensors", "../IOT/index.html"]])}
    </div>
    ${quiz([
      { q: "A button with a pull-up reads 0. What does that mean?", row: true, opts: ["Pressed", "Not pressed", "Broken"], ok: 0, why: "Pressed = connected to ground = 0. Active low." },
      { q: "A doorbell sometimes rings three times for one press. Why?", opts: ["Very excited visitors", "The contact bounces and there's no debouncing", "The Wi-Fi is slow"], ok: 1, why: "Metal springs back a few times within milliseconds." },
      { q: "May you connect a motor directly to a pin?", row: true, opts: ["Yes", "No, use a transistor or driver"], ok: 1, why: "The current would kill the pin, and the motor kicks back when you stop it. Add a flyback diode, too." },
    ])}
    ${recap(["GPIO pins are ears (input) or mouths (output).", "Never leave an input floating: use a pull-up or pull-down.", "Buttons bounce. Wait until the signal has been stable for ~20 ms.", "Pins are weak: transistors do the heavy lifting."])}`,
  });

  FW.add({
    id: "analog", part: "world", level: 2, minutes: 12,
    title: "Smooth things: ADC and PWM",
    tag: "The world is a slide. A chip only has stairs. And it fakes “half” by blinking very fast.",
    html: () => `
    <div class="split">
      <div>
        <p>Temperature, light, sound: the real world has no 0 and 1, it has <b>a bit more</b> and <b>a bit less</b>. The <b>ADC</b> (analog-to-digital converter) measures a voltage and gives you a <b>number</b>. </p>
        <p>The other direction uses a trick called <b>PWM</b>: a pin can only be on or off, but if it's on <b>30 % of the time</b> and switches thousands of times a second, <span class="hl">your eye sees 30 % brightness</span>.</p>
      </div>
      ${stage("analog", "Slide to stairs", "press a button")}
    </div>
    ${eli5(`<p><b>ADC:</b> measure your height against a door frame with marks. With 4 marks you're “about 1 metre”. With 4,096 marks you're “1 metre, 13 centimetres and a hair”. <b>PWM:</b> open and close the tap very quickly. Open half the time? Half a glass of water!</p>`, "📏")}
    <div class="block"><h3 class="block-title">📐 ADC: how fine are the stairs?</h3>
      ${lab("adc", "The stair maker", "More bits = finer stairs. More samples = more often. Try too few samples and see a ghost wave!")}
      <div class="formula">millivolts = raw × 3300 / 4095 &nbsp;&nbsp;&nbsp;&nbsp; raw 2048 → 1650 mV</div>
      <p>If you sample too rarely, you see a wave that <b>isn't there</b> (<b>aliasing</b>), like a car wheel in a film that seems to turn backwards. The rule of Nyquist: sample <b>more than twice</b> as fast as the fastest thing you want to see.</p>
    </div>
    <div class="block"><h3 class="block-title">🧹 Real signals are dirty</h3>
      <div class="grid g3">
        <div class="note"><h4>➗ Average</h4><p>Measure 16 times, add, divide by 16. Noise goes down to a quarter. Cheap and great.</p></div>
        <div class="note pink"><h4>🧈 Low-pass</h4><p><code>value += (raw - value) / 8;</code> One line that butters over every bump. More in {{ch:control}}.</p></div>
        <div class="note blue"><h4>🥇 Median</h4><p>Take 5 values, sort them, use the middle one. Single crazy spikes simply vanish.</p></div>
      </div>
      <p class="muted">Also: give the ADC time to charge its little input capacitor, calibrate it, and know your reference voltage. If the battery is the reference, all numbers drift as it empties.</p>
    </div>
    <div class="block"><h3 class="block-title">💡 PWM: lying with light</h3>
      ${lab("pwm", "The flicker trick", "Change how long (duty) and how often (frequency).")}
      ${table(["What", "Typical frequency", "Why"], [
        ["💡 LED", "500 Hz – 20 kHz", "above ~200 Hz you don't see it, but cameras do"],
        ["⚙️ DC motor", "20 kHz", "above what you can hear, otherwise it whistles"],
        ["🦾 Hobby servo", "50 Hz", "the pulse length (1–2 ms) is the angle"],
        ["🔊 Sound", "40 kHz and up", "then a filter makes it smooth"],
      ])}
    </div>
    <div class="block"><h3 class="block-title">🎛️ Both together: a dimmer</h3>
      ${board("dimmer", "Knob in, light out", "Turn the 🎛️ knob. Then look at Lumi breathing.", { pick: ["dimmer", "breathe"] })}
      <p>Why <code>level * level / 255</code>? Your eye isn't linear: from 1 % to 2 % looks like a big step, from 98 % to 99 % like nothing. Squaring makes fading look smooth. It's called <b>gamma correction</b>, and it's the difference between a cheap and a beautiful lamp.</p>
    </div>
    ${quiz([
      { q: "How many steps does a 12-bit ADC have?", row: true, opts: ["12", "120", "4096", "65536"], ok: 2, why: "2 to the power of 12 = 4096 steps, numbered 0 to 4095." },
      { q: "A pin is on for 2 ms and off for 8 ms, again and again. What's the duty cycle?", row: true, opts: ["2 %", "20 %", "25 %"], ok: 1, why: "2 of 10 ms." },
      { q: "You want to record sounds up to 8 kHz. Sample at least…", row: true, opts: ["4 kHz", "8 kHz", "more than 16 kHz"], ok: 2, why: "More than twice the highest frequency, plus a filter that removes everything above." },
    ])}
    ${recap(["ADC: voltage → number. Bits = how fine, sample rate = how often.", "Sample more than twice as fast as the signal, or you'll see ghosts.", "Average, low-pass or median against noise.", "PWM: on/off so quickly that only the average counts."])}`,
  });

  FW.add({
    id: "timers", part: "world", level: 2, minutes: 9,
    title: "Timers: tireless little helpers",
    tag: "A counter that counts by itself. It never gets bored, never gets distracted, and never asks for a break.",
    html: () => `
    <div class="split">
      <div>
        <p>You <i>could</i> count ticks in a loop. But then Chip can't do anything else. So every microcontroller has several <b>hardware timers</b>: counters that go up by one at each clock tick, <span class="hl">without the CPU lifting a finger</span>.</p>
        <p>When one is full it starts again at zero and raises a <b>flag</b>, or rings the CPU's bell. This one idea gives you clocks, PWM, speed measuring, sound and exact sampling.</p>
      </div>
      ${stage("timers", "Egg timers", "press a button")}
    </div>
    ${eli5(`<p>Instead of counting “one Mississippi, two Mississippi…” yourself, you turn the <b>egg timer</b> and go and play. <b>Ding!</b> The egg is ready. You have a whole shelf of egg timers, and each one counts on its own.</p>`, "🥚")}
    <div class="block"><h3 class="block-title">🧮 The only formula</h3>
      <div class="formula">time = prescaler × top / clock &nbsp;&nbsp;&nbsp; 1000 × 250 / 1,000,000 Hz = 0.25 s</div>
      ${sketch(800, 210, `
        <path d="M60 180 H770" class="ink" marker-end="url(#arr)"/><path d="M60 180 V30" class="ink" marker-end="url(#arr)"/><text x="30" y="24" class="small">counter</text><text x="740" y="203" class="small">time</text>
        <path d="M60 60 H760" class="dash"/><text x="765" y="56" text-anchor="end" class="small">TOP</text>
        ${[0, 1, 2, 3].map((i) => `<path d="M${60 + i * 165} 180 L${225 + i * 165} 60 V180" class="ink s-accent"/><text x="${225 + i * 165}" y="46" text-anchor="middle" font-size="22">🔔</text>`).join("")}
        <path d="M60 130 H760" class="dash s-red"/><text x="765" y="126" text-anchor="end" class="small">COMPARE</text>
        ${[0, 1, 2, 3].map((i) => `<rect x="${60 + i * 165}" y="184" width="69" height="10" class="f-yellow thin"/>`).join("")}`, "Count up, ring, start again. Below COMPARE the pin is 1, above it's 0: that's how the hardware makes PWM, all by itself.")}
    </div>
    <div class="block"><h3 class="block-title">🔌 One flag, no waiting</h3>
      ${board("timer", "A blink without delay()", "The hardware counts. Chip only looks at the flag.", { pick: ["timer", "irq"] })}
    </div>
    <div class="block"><h3 class="block-title">🧰 Four jobs for a timer</h3>
      ${flips([
        { e: "🥁", t: "Beat", c: "var(--n-yellow)", back: "<p><b>Periodic.</b> “Ring every 1 ms.” The heartbeat of nearly every firmware, called <b>SysTick</b> on Arm chips.</p>" },
        { e: "💡", t: "PWM", c: "var(--n-pink)", back: "<p><b>Compare.</b> Pin on at 0, off at COMPARE. Dim lights, drive motors, with zero CPU time.</p>" },
        { e: "📏", t: "Stopwatch", c: "var(--n-blue)", back: "<p><b>Capture.</b> When a pin changes, the counter is photographed. Measure distance with ultrasound, or the speed of a wheel, to the microsecond.</p>" },
        { e: "🔢", t: "Counter", c: "var(--n-green)", back: "<p><b>External clock.</b> Count pulses from outside: turns of a knob, litres of water, bottles on a belt.</p>" },
      ], "g4")}
    </div>
    <div class="block"><h3 class="block-title">🎡 When the counter runs over</h3>
      <p>Every counter has an end. An 8-bit one after 256 ticks, a 32-bit millisecond counter after <b>49.7 days</b>. Forgetting this is one of the most famous bugs in the world:</p>
      <div class="grid g3">
        <div class="card c-top" style="border-top-color:var(--pink)"><span class="e">✈️</span><h4>248 days</h4><p>Boeing 787, 2015: after 248 days without a restart, a counter of 1/100 seconds overflowed and the generators could switch off. First aid: turn the plane off and on again.</p></div>
        <div class="card c-top" style="border-top-color:var(--teal)"><span class="e">🪟</span><h4>49.7 days</h4><p>Windows 95 could freeze after 49.7 days. Hardly anyone noticed: nobody's Windows 95 ran that long.</p></div>
        <div class="card c-top" style="border-top-color:var(--orange)"><span class="e">📅</span><h4>19 January 2038</h4><p>Clocks that count seconds since 1970 in a signed 32-bit number jump back to 1901. Devices built today will still be running!</p></div>
      </div>
      <p>The cure is the subtraction from {{ch:super-loop}}: <code>now - last</code> is right even across the wrap.</p>
    </div>
    ${quiz([
      { q: "The clock is 1 MHz, the prescaler 1000. How long is one timer tick?", row: true, opts: ["1 µs", "1 ms", "1 s"], ok: 1, why: "1,000,000 / 1000 = 1000 ticks per second." },
      { q: "What is input capture good for?", opts: ["Taking photos", "Noting the exact moment when a pin changes", "Catching errors"], ok: 1, why: "The hardware writes down the counter value, so it doesn't matter if the CPU is a bit late." },
      { q: "How do you test a 49-day overflow before lunch?", opts: ["You can't", "Start the counter just before its end in a test", "Set the clock to 2038"], ok: 1, why: "Start at 0xFFFFFF00 and watch what happens a quarter of a second later. Every good team does this." },
    ])}
    ${recap(["A timer is a counter in hardware that works without the CPU.", "time = prescaler × top / clock.", "Beat, PWM, stopwatch, counter: four jobs, one machine.", "Counters overflow. Subtract, and test it."])}`,
  });

  FW.add({
    id: "interrupts", part: "world", level: 3, minutes: 13,
    title: "Interrupts: the doorbell",
    tag: "Don't look out of the window every second. Wait for the bell. But be quick at the door!",
    html: () => `
    <div class="split">
      <div>
        <p>How do you notice a visitor? Either you run to the door <b>every ten seconds</b> (that's <b>polling</b>). Or you have a <b>doorbell</b>. The hardware version is the <b>interrupt</b>: the CPU drops what it's doing, runs a special function, and then <span class="hl">continues exactly where it was</span>.</p>
        <p>That function is called an <b>ISR</b> (interrupt service routine). Interrupts make firmware fast and thrifty, and they're also the source of its trickiest bugs.</p>
      </div>
      ${stage("interrupts", "Ding dong!", "press a button")}
    </div>
    ${eli5(`<p>You're reading a thrilling book. <b>Ding dong!</b> You put in a <b>bookmark</b>, open the door, take the parcel, put it on the table, and go <b>straight back</b> to your book, to exactly the same word. You don't unpack the parcel at the door with the cold coming in. You do that later.</p>`, "📖")}
    <div class="block"><h3 class="block-title">👣 What happens in 12 clock ticks</h3>
      ${seq({ title: "Somebody presses the button", actors: [{ e: "🔘", n: "Pin", c: "var(--n-yellow)" }, { e: "🛎️", n: "NVIC (reception)", c: "var(--n-orange)" }, { e: "🧠", n: "CPU", c: "var(--n-pink)" }, { e: "🥞", n: "Stack", c: "var(--n-blue)" }], steps: [
        { f: 0, t: 1, l: "1 → 0!", n: "The pin changed. Its helper circuit reports this to the interrupt controller, on Arm chips called NVIC." },
        { at: 1, l: "important enough?", n: "Is this interrupt switched on? Is something more important running right now? If so, it waits politely (“pending”)." },
        { f: 1, t: 2, l: "ding dong", n: "The CPU finishes its current instruction. Not the line of C: only the one instruction!" },
        { f: 2, t: 3, l: "push bookmark", n: "Eight registers go onto the stack automatically, so nothing is lost. That's the bookmark." },
        { at: 2, l: "run the ISR", n: "The address comes from the vector table ({{ch:boot}}). Your function runs." },
        { f: 3, t: 2, l: "pop bookmark", n: "The registers come back." },
        { at: 2, l: "…where was I?", n: "The main program continues and has no idea that anything happened." },
      ] })}
    </div>
    <div class="block"><h3 class="block-title">🔌 Try it</h3>
      ${board("irq", "Two bells", "A timer rings every second, button A rings when you press it. In between, Chip sleeps. Look at “awake”!", { pick: ["irq", "sleepy"] })}
    </div>
    <div class="block"><h3 class="block-title">📜 The house rules of an ISR</h3>
      ${dodont(["Be <b>short</b>: take the byte, set a flag, go", "Mark shared variables <code>volatile</code>", "Clear the interrupt flag, or the bell rings forever", "Do the real work later, in the main loop"], ["<code>delay()</code> in an ISR. Never. Ever", "<code>printf</code>: takes milliseconds, and may hang", "<code>malloc</code>, waiting for another interrupt, floating-point maths", "Trust a variable that two sides change"])}
    </div>
    <div class="block"><h3 class="block-title">🍪 The vanished cookies: race conditions</h3>
      <p>Remember from {{ch:cpu}}: <code>cookies++</code> is really <b>three</b> steps: load, add, store. What if the doorbell rings <b>between</b> them?</p>
      ${stepper({ title: "How a cookie disappears", code: `
        cookies++;            // main program

        ldr r0, [cookies]     // r0 = 5
        add r0, r0, #1        // r0 = 6
                              // 🔔 ISR: cookies++ → 6 in RAM
        str r0, [cookies]     // writes 6. Should be 7!`, steps: [
        { line: 1, note: "There are 5 cookies in RAM. Main wants to add one." },
        { line: 3, note: "Main reads: <b>5</b>. The number is now in its hand (a register)." },
        { line: 4, note: "Main calculates: 5 + 1 = <b>6</b>. Still in its hand!" },
        { line: 5, note: "🔔 <b>Interrupt!</b> The ISR reads 5 from RAM, adds one, writes <b>6</b>. Correct so far." },
        { line: 6, note: "Main comes back and writes its 6. <b>One cookie is gone</b>, and nobody will ever know why. It happens once in a hundred thousand times. Good luck finding that." },
      ] })}
      ${board("race", "Catch the thief", "Both sides count cookies for two seconds. Compare the numbers. Then take the // away and try again.", {})}
      <p>The cure is a <b>critical section</b>: hang a “please don't disturb” sign on the door, do the three steps, take it down again. Keep it as short as possible, because the whole house is deaf in the meantime.</p>
      ${$c`
        uint32_t s = save_and_disable_irq();   // 🚫 sign up
        cookies++;                             //    the tiny dangerous part
        restore_irq(s);                        // ✅ sign down (only if it was down before)
      `}
    </div>
    <div class="block"><h3 class="block-title">🥇 Who may interrupt whom?</h3>
      <p>Interrupts have <b>priorities</b>. “Emergency stop” may interrupt “button”, but not the other way round. On Arm Cortex-M, careful: a <b>smaller</b> number is <b>more</b> important.</p>
      <p><b>Latency</b> is the time from ring to first instruction: around 12 ticks at best. Long ISRs and long critical sections make it worse. <b>Jitter</b> is how much it varies.</p>
      ${table(["", "👀 Polling", "🔔 Interrupt"], [
        ["Reaction", "depends on the loop", { c: "yes", t: "microseconds" }],
        ["Sleep in between?", { c: "no", t: "no" }, { c: "yes", t: "yes!" }],
        ["Complexity", { c: "yes", t: "easy" }, { c: "mid", t: "races, priorities" }],
        ["Best for", "slow things, very busy things", "rare and urgent things"],
      ])}
    </div>
    ${quiz([
      { q: "What belongs in an ISR?", opts: ["Printing a long report", "Saving the received byte and setting a flag", "Waiting until the user lets go"], ok: 1, why: "In and out. The main loop unpacks the parcel." },
      { q: "Why can <code>counter++</code> go wrong although it's only one line?", opts: ["It's three instructions, and an interrupt can come in between", "++ is outdated", "Counters are slow"], ok: 0, why: "One line of C isn't one step of the CPU." },
      { q: "After switching on an interrupt, the program does nothing else any more. Likely reason?", opts: ["The ISR never clears its flag, so it's called again immediately", "Too little flash", "The LED is broken"], ok: 0, why: "The bell keeps ringing, and main never gets a turn." },
    ])}
    ${recap(["An interrupt is a doorbell: bookmark, ISR, back to the same word.", "Keep ISRs very short: flag up, real work later.", "Shared data needs <code>volatile</code> <b>and</b> a short critical section.", "Interrupts let the chip sleep until something happens."])}`,
  });

  FW.add({
    id: "uart", part: "world", level: 2, minutes: 9,
    title: "UART: two wires and a promise",
    tag: "The oldest, simplest way for chips to talk. And your best friend when something doesn't work.",
    html: () => `
    <div class="split">
      <div>
        <p>A <b>UART</b> sends letters one bit after the other over <b>one wire</b> (plus one for the way back). There's no clock wire. Both sides only <b>promise</b>: <span class="hl">“we speak at exactly 115,200 bits a second”</span>.</p>
        <p>Because it's so simple, nearly every chip has one, and nearly every gadget whispers its secrets over it: “booting… sensor ok… error 12…”. Firmware people find those pins first.</p>
      </div>
      ${stage("uart", "Letters on a wire", "press a button")}
    </div>
    ${eli5(`<p>Two friends with torches, at night. They agreed: <b>one flash per second</b>. Light on = 1, light off = 0. First a wake-up signal (“attention, letter coming!”), then eight flashes, then a pause. If one of them counts too fast, the letters turn into <b>§ÿ&amp;%</b>.</p>`, "🔦")}
    <div class="block"><h3 class="block-title">🔬 The letter on the wire</h3>
      ${lab("uart", "Type a letter, see the wave", "Then make the receiver too slow and watch the message rot.")}
      <p>The wire rests at <b>1</b>. A <b>start bit</b> (0) says “here it comes”. Then 8 data bits, <b>the smallest first</b>. Then a <b>stop bit</b> (1). That's “8N1”: 8 data bits, <b>N</b>o parity, <b>1</b> stop bit. Ten bits per letter, so 115,200 baud ≈ 11,520 letters a second.</p>
    </div>
    <div class="block"><h3 class="block-title">🔁 Three wires, always crossed</h3>
      ${sketch(720, 190, `
        <rect x="60" y="40" width="150" height="120" rx="10" class="f-teal ink"/><text x="135" y="106" text-anchor="middle" class="on-n big">Lumi</text><rect x="510" y="40" width="150" height="120" rx="10" class="f-purple ink"/><text x="585" y="106" text-anchor="middle" class="on-n big">PC</text>
        <text x="200" y="68" text-anchor="end" class="on-n small">TX</text><text x="200" y="106" text-anchor="end" class="on-n small">RX</text><text x="200" y="146" text-anchor="end" class="on-n small">GND</text><text x="520" y="68" class="on-n small">TX</text><text x="520" y="106" class="on-n small">RX</text><text x="520" y="146" class="on-n small">GND</text>
        <path d="M210 62 C330 62 390 100 508 100" class="ink s-accent" marker-end="url(#arrA)"/><path d="M510 62 C390 62 330 100 212 100" class="ink s-red" marker-end="url(#arr)"/><path d="M210 140 H510" class="ink"/>`, "My mouth (TX) goes to your ear (RX). Forgetting the shared ground is mistake number one, forgetting to cross is number two.")}
    </div>
    <div class="block"><h3 class="block-title">🔌 Talk to the chip</h3>
      ${board("uart", "Say something", "Press Flash & run, then type 3 or x into the serial monitor", {})}
    </div>
    <div class="block"><h3 class="block-title">⚠️ Good manners</h3>
      ${table(["Problem", "What you see", "What helps"], [
        ["Different speed", "<code>ÿ¢#ÿ</code>", "same baud rate on both sides, a good clock (under 2 % error)"],
        ["Letters get lost", "<code>hlo wrld</code>", "receive with interrupt or DMA into a ring buffer ({{ch:architecture}})"],
        ["Other side is too slow", "missing pieces", "flow control wires RTS/CTS: “wait a moment!”"],
        ["Where does a message end?", "two glued together", "a frame: start byte, length, data, <b>checksum</b>"],
        ["Long cable", "errors near motors", "RS-485: two twisted wires, up to 1,200 metres"],
      ])}
      <p><b>RS-232</b>, the old PC plug, uses the same bits but ±12 volts: it <b>kills</b> a 3.3 V pin. Use a level converter.</p>
    </div>
    <div class="block"><h3 class="block-title">📜 A log that helps at 3 am</h3>
      ${code({ lang: "text", title: "serial monitor" })`
        [    0.012] I boot    Lumi 1.4.2 (git 9f3c1a) reset=watchdog
        [    0.014] I power   battery 3712 mV
        [    0.031] W sensor  no answer at 0x44, retry 1/3
        [    0.052] I sensor  23.5 C, 41 %
        [   12.480] I mode    GLOW -> BREATHE (touch)
      `}
      <p>Time, level, who, what. And always the version and the <b>reset cause</b> in the first line. In the finished product: switch off secrets and, ideally, the whole console ({{ch:security}}).</p>
    </div>
    ${quiz([
      { q: "Why does a UART need no clock wire?", opts: ["It guesses", "Both sides agreed on the speed and re-synchronise at every start bit", "The clock is in the ground wire"], ok: 1, why: "A for “asynchronous” in UART." },
      { q: "You see only garbage in the serial monitor. First idea?", row: true, opts: ["Wrong baud rate", "Broken chip", "Too much light"], ok: 0, why: "Try 115200, then 9600. Garbage with the right rhythm = wrong speed." },
      { q: "TX of chip A goes to…", row: true, opts: ["TX of chip B", "RX of chip B", "GND"], ok: 1, why: "Mouth to ear." },
    ])}
    ${recap(["UART: start bit, 8 data bits (smallest first), stop bit. No clock, only an agreed speed.", "TX → RX, RX → TX, and share the ground.", "Garbage means wrong baud rate.", "Good logs: time, level, module, message, version, reset cause."])}`,
  });
  FW.wave = wave;
})();
