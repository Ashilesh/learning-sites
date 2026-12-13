/* Part 5 · Growing up — rtos, sharing, frameworks, power, watchdog, storage, bootloader, ota */
(function () {
  const { stage, eli5, flips, table, quiz, recap, term, comic, flow, sketch, steps, seq, dodont, lab, board, stepper, deeper, bars, cells, tabs } = FW;

  FW.add({
    id: "rtos", part: "grow", level: 3, minutes: 12,
    title: "RTOS: many jobs, one chip",
    tag: "A tiny conductor that decides, a thousand times a second, who may play next.",
    html: () => `
    <div class="split">
      <div>
        <p>Lumi has to play sound, answer Bluetooth, dim the light and write a log. In one super-loop that becomes a knot. An <b>RTOS</b> (real-time operating system) lets you write each job as its <b>own little program</b> with its own endless loop, called a <b>task</b>.</p>
        <p>There's still only one CPU. The RTOS switches between the tasks so quickly that they <i>seem</i> to run at the same time. And: <span class="hl">the most important one that's ready always goes first</span>.</p>
      </div>
      ${stage("rtos", "The tiny kitchen", "press a button")}
    </div>
    ${eli5(`<p>One teacher, four children with questions. Whoever has the <b>most urgent</b> question is served first. “I'm bleeding!” beats “how do you spell giraffe?”. The teacher puts a finger in the giraffe page, sticks on the plaster, and then comes back to the giraffe.</p>`, "🦒")}
    <div class="block"><h3 class="block-title">👀 What does a task look like?</h3>
      ${$c`
        void light_task(void *arg)                   // important: 50 times a second
        {
            while (1) {
                update_fade();
                vTaskDelay(pdMS_TO_TICKS(20));       // NOT blocking: others may run!
            }
        }

        void radio_task(void *arg)                   // wakes up only for messages
        {
            msg_t m;
            while (1) {
                xQueueReceive(inbox, &m, portMAX_DELAY);   // sleeps until something comes
                handle(&m);
            }
        }

        int main(void)
        {
            xTaskCreate(light_task, "light", 256, NULL, 3, NULL);   // 256 words of stack, priority 3
            xTaskCreate(radio_task, "radio", 512, NULL, 2, NULL);
            vTaskStartScheduler();                   // the conductor takes over
        }
      `}
      <p>(That's <b>FreeRTOS</b>, the most widespread one.) The trick is <code>vTaskDelay</code>: the waiting task goes to sleep and the CPU belongs to the others. If nobody wants anything, the <b>idle task</b> can put the whole chip to sleep.</p>
    </div>
    <div class="block"><h3 class="block-title">🧪 Be the scheduler</h3>
      ${lab("sched", "Who gets the CPU?", "Change priorities and durations, and see who misses the deadline.")}
    </div>
    <div class="block"><h3 class="block-title">⏰ “Real time” doesn't mean fast</h3>
      <p>It means <b>on time, guaranteed</b>. An airbag that fires in 15 ms, every single time, is real time. A laptop that mostly answers in 1 ms, but sometimes in 300 ms, isn't.</p>
      ${table(["", "Too late means…", "Example"], [
        ["🔴 Hard", "catastrophe", "airbag, brakes, pacemaker"],
        ["🟠 Firm", "the result is useless", "a sound sample that comes too late: a click"],
        ["🟢 Soft", "a bit annoying", "the display reacts slowly"],
      ])}
    </div>
    <div class="block"><h3 class="block-title">🥞 The price: every task has its own stack</h3>
      ${cells([
        { label: "RAM", cells: [{ v: "light", c: "var(--n-yellow)", s: "1 KB", w: 1 }, { v: "radio", c: "var(--n-blue)", s: "2 KB", w: 2 }, { v: "sound", c: "var(--n-pink)", s: "2 KB", w: 2 }, { v: "idle", c: "var(--n-green)", s: "0.5 KB", w: 1 }, { v: "kernel", c: "var(--n-purple)", s: "1 KB", w: 1 }, { v: "your variables", s: "the rest", w: 3 }] },
      ], "Ten tasks × 2 KB = 20 KB, gone before you've stored a single value.")}
      ${dodont(["One task per <b>rhythm</b> or per <b>thing you wait for</b>, not per function", "Shortest deadline = highest priority", "Check the stack reserve (“high-water mark”) and switch on overflow checks", "Let tasks <b>sleep on events</b>, not look in a loop"], ["Give every task top priority. Then nobody has it", "Make 25 tasks for a lamp", "Call <code>printf</code> from five tasks at once: the letters mix", "Take an RTOS for a blinking toy: a super-loop is enough"])}
    </div>
    ${quiz([
      { q: "Two tasks are ready, priority 3 and priority 1. Who runs?", row: true, opts: ["Priority 3", "Priority 1", "Both, half speed"], ok: 0, why: "In FreeRTOS a bigger number is more important. (On other systems it's the other way round!)" },
      { q: "What does “real-time” mean?", opts: ["Very fast", "Guaranteed within a known time", "With a clock on the display"], ok: 1, why: "Predictable beats fast." },
      { q: "A task loops <code>while(!ready) {}</code> with the highest priority. What happens?", opts: ["It sleeps", "All the others starve", "Nothing special"], ok: 1, why: "It never gives the CPU away. Wait on an event or a queue instead." },
    ])}
    ${recap(["An RTOS lets you write every job as its own loop.", "The most important ready task runs. Waiting tasks cost nothing.", "Real time = in time, guaranteed.", "Each task needs its own stack. Use as few tasks as make sense."])}`,
  });

  FW.add({
    id: "sharing", part: "grow", level: 3, minutes: 11,
    title: "Sharing without fighting",
    tag: "Two tasks, one display. What could possibly go wrong? (On Mars, quite a lot.)",
    html: () => `
    <div class="split">
      <div>
        <p>As soon as tasks run “at the same time”, they get in each other's way. One writes “HELLO”, the other “WORLD”, and the display says <b>HWEOLRLLOD</b>.</p>
        <p>An RTOS gives you three tools: a <b>queue</b> (put a message in the letterbox), a <b>mutex</b> (the one and only key to the bathroom) and a <b>semaphore</b> (a bell, or a stack of tickets). <span class="hl">Rule of thumb: send, don't share.</span></p>
      </div>
      ${stage("sharing", "Trouble on Mars", "press a button")}
    </div>
    ${eli5(`<p>A bathroom with one <b>key</b> on a hook. Whoever takes the key may go in. The others wait at the hook. Come out, hang it back. If somebody takes the key <b>home</b> with them… well. That's a deadlock.</p>`, "🚿")}
    <div class="block"><h3 class="block-title">🧰 The toolbox</h3>
      ${flips([
        { e: "📬", t: "Queue", c: "var(--n-yellow)", back: "<p>A letterbox. Task A puts messages in, task B takes them out, in order. No shared variable, no fight. <b>Take this first.</b></p>" },
        { e: "🔑", t: "Mutex", c: "var(--n-pink)", back: "<p>One key, one owner. Protects something that only one may use at a time: the I²C bus, the display, the log.</p>" },
        { e: "🎟️", t: "Semaphore", c: "var(--n-blue)", back: "<p>A counter of tickets. An ISR gives one (“there's work!”), a task takes it and wakes up.</p>" },
        { e: "🚩", t: "Event flags", c: "var(--n-green)", back: "<p>Several flags on one pole: “Wi-Fi up <b>and</b> time known? Go!”</p>" },
      ], "g4")}
    </div>
    <div class="block"><h3 class="block-title">🚀 What happened on Mars, 1997</h3>
      <p>The little Pathfinder lander stood on Mars and <b>kept restarting</b>. The whole world watched. The reason has a name: <b>priority inversion</b>.</p>
      ${seq({ title: "How the unimportant one stops the important one", actors: [{ e: "🚨", n: "Bus (HIGH)", c: "var(--n-red)" }, { e: "📡", n: "Radio (MIDDLE)", c: "var(--n-yellow)" }, { e: "🌤️", n: "Weather (LOW)", c: "var(--n-green)" }, { e: "🔑", n: "the key", c: "var(--n-blue)" }], steps: [
        { f: 2, t: 3, l: "takes the key", n: "The little weather task wants to write to the shared memory for a moment and takes the key. All fine." },
        { f: 0, t: 3, l: "I need it!", n: "The very important bus task wakes up and needs the same key. It must wait. Only for a moment, right?" },
        { at: 1, l: "I'm working…", n: "Now the radio task comes. It's more important than weather, so it takes the CPU. For long." },
        { at: 2, l: "can't go on", n: "Weather never gets the CPU, so it can't finish, so it can't give the key back." },
        { at: 0, l: "⏰ too late!", n: "The most important task is waiting for the least important one. The <b>watchdog</b> notices: something's hanging. Restart!" },
        { f: 2, t: 0, l: "borrow my rank", n: "<b>The cure: priority inheritance.</b> While weather holds a key the bus task wants, it's treated as just as important. Quickly done, key returned. NASA switched this on <b>from Earth</b>, with one changed setting, 190 million kilometres away." },
      ] })}
    </div>
    <div class="block"><h3 class="block-title">🤝 Deadlock: after you! No, after you!</h3>
      ${comic([
        { e: "🅰️🔑🔴", say: "I have RED. I need BLUE.", t: "Task A takes the red key and wants the blue one as well." },
        { e: "🅱️🔑🔵", say: "I have BLUE. I need RED.", t: "Task B took blue first and is now waiting for red." },
        { e: "🅰️🧍🧍🅱️", say: "…", t: "Both wait politely. <b>Forever.</b>" },
        { e: "📏🔴➡️🔵", say: "Always red first!", t: "The cure: a fixed <b>order</b> for everybody. And a timeout when waiting." },
      ])}
    </div>
    <div class="block"><h3 class="block-title">✍️ Send, don't share</h3>
      <div class="vs">
        ${code({ title: "😬 shared + key" })`
          // from anywhere in the program
          xSemaphoreTake(lcd_key, portMAX_DELAY);
          lcd_print(0, "23.5");
          xSemaphoreGive(lcd_key);   // never forget!
        `}
        <div class="mid">vs</div>
        ${code({ title: "😌 one owner + letterbox" })`
          // only display_task touches the LCD
          msg_t m = { .line = 0, .text = "23.5" };
          xQueueSend(to_display, &m, 0);
          // done. No key, no waiting.
        `}
      </div>
    </div>
    ${quiz([
      { q: "Which tool passes temperature values from one task to another?", row: true, opts: ["Queue", "Mutex", "delay"], ok: 0, why: "A letterbox for data." },
      { q: "What is priority inversion?", opts: ["Priorities count backwards", "An important task has to wait for an unimportant one that doesn't get the CPU", "Two tasks with the same priority"], ok: 1, why: "Cured by priority inheritance: use a <b>mutex</b>, not a simple semaphore, for locking." },
      { q: "How do you avoid deadlocks?", opts: ["Always take several keys in the same order", "Use more keys", "Use bigger stacks"], ok: 0, why: "Or even better: never hold two at once." },
    ])}
    ${recap(["Queue = letterbox, mutex = key, semaphore = bell or tickets.", "Send messages instead of sharing variables.", "Mutexes with priority inheritance prevent the Mars bug.", "Keys always in the same order, always with a timeout."])}`,
  });

  FW.add({
    id: "frameworks", part: "grow", level: 2, minutes: 9,
    title: "Bare metal, RTOS or Linux?",
    tag: "Tent, house or hotel. All of them keep the rain off.",
    html: () => `
    <div class="split">
      <div>
        <p>Nobody starts from zero. You choose a <b>ground floor</b> and build on it. <b>Bare metal</b>: just you and the chip. <b>RTOS</b>: a small conductor plus drivers. <b>Embedded Linux</b>: a real operating system on a much bigger chip.</p>
        <p>The most common mistake is not the wrong choice but <span class="hl">the too-big choice</span>: a Linux computer to blink a light, with a fan, for 60 euros.</p>
      </div>
      ${stage("frameworks", "Tent, house, hotel", "press a button")}
    </div>
    ${eli5(`<p>For one night in the garden you take a <b>tent</b>. For a family you build a <b>house</b>. For 300 guests you need a <b>hotel</b> with a reception, lifts and a fire brigade plan. You wouldn't sleep better in an empty hotel.</p>`, "⛺")}
    <div class="block"><h3 class="block-title">⚖️ The three floors</h3>
      ${table(["", "⛺ Bare metal", "🏠 RTOS", "🏨 Embedded Linux"], [
        ["RAM needed", "from 1 KB", "from ~10 KB, comfortable from 64 KB", "from 32 MB"],
        ["Starts in", "1 ms", "10 ms", "1–20 seconds"],
        ["Battery for years?", { c: "yes", t: "yes" }, { c: "yes", t: "yes" }, { c: "no", t: "hardly" }],
        ["Exactly on time?", { c: "yes", t: "yes" }, { c: "yes", t: "yes" }, { c: "mid", t: "with PREEMPT_RT, quite well" }],
        ["Wi-Fi, web server, camera", { c: "no", t: "painful" }, { c: "mid", t: "Wi-Fi yes, camera small" }, { c: "yes", t: "everything" }],
        ["Updates and security", "you", "you + community", "lots of packages to look after"],
        ["Chip costs", "€ 0.10–2", "€ 1–8", "€ 5–50 plus RAM and flash"],
      ])}
    </div>
    <div class="block"><h3 class="block-title">🧰 Who's who</h3>
      ${flips([
        { e: "🟢", t: "Arduino", c: "var(--n-green)", back: "<p>The friendliest start. Thousands of libraries. Great for trying things, less so for products (updates, power, testing).</p>" },
        { e: "📶", t: "ESP-IDF", c: "var(--n-pink)", back: "<p>The official kit for ESP32 chips: FreeRTOS + Wi-Fi + Bluetooth + OTA + secure boot. Version 6 since 2026.</p>" },
        { e: "🪁", t: "Zephyr", c: "var(--n-blue)", back: "<p>Open RTOS of the Linux Foundation. One project, 1,000 boards, device tree, Bluetooth, updates. Steep start, then very powerful.</p>" },
        { e: "⏱️", t: "FreeRTOS", c: "var(--n-yellow)", back: "<p>Tiny, everywhere, very easy to understand. Only the conductor: drivers come from the chip maker.</p>" },
        { e: "🏭", t: "STM32Cube, MCUXpresso, nRF Connect", c: "var(--n-purple)", s: "vendor kits", back: "<p>Kits by the chip makers: drivers plus a clickable pin planner that writes the setup code for you.</p>" },
        { e: "🛡️", t: "SafeRTOS, QNX, VxWorks, ThreadX", c: "var(--n-orange)", s: "certified", back: "<p>With certificates for cars, planes, medicine ({{ch:safety}}). ThreadX is open source by now, as Eclipse ThreadX.</p>" },
        { e: "🦀", t: "Embassy, RTIC", c: "var(--n-red)", back: "<p>Frameworks in <b>Rust</b>. Embassy uses async/await: many tasks, one stack, sleeps automatically.</p>" },
        { e: "🐍", t: "MicroPython", c: "var(--n-teal)", back: "<p>Type a line, see it happen. Perfect for learning, prototypes and test jigs.</p>" },
        { e: "🧩", t: "PlatformIO", c: "var(--n-yellow)", back: "<p>Not a framework but a tool: one editor that builds and flashes for hundreds of boards and nearly all of the above.</p>" },
      ])}
    </div>
    <div class="block"><h3 class="block-title">🧭 Which language?</h3>
      ${table(["", "Best when…", "Think about"], [
        ["<b>C</b>", "you want it to work everywhere, with every chip and example", "you have to watch the sharp edges yourself"],
        ["<b>C++</b>", "the project is big and has many similar parts", "agree which features you use (often: no exceptions, no new)"],
        ["<b>Rust</b>", "security and reliability matter, new project", "learning curve; vendor support still varies"],
        ["<b>MicroPython</b>", "ideas must be tested today", "more RAM, slower, pauses for cleaning up"],
        ["<b>Ada / SPARK</b>", "planes, trains: you want to <b>prove</b> it's right", "fewer people know it"],
      ])}
    </div>
    ${quiz([
      { q: "A remote control with 4 buttons and a coin battery for 5 years:", row: true, opts: ["Bare metal or small RTOS", "Embedded Linux", "A laptop"], ok: 0, why: "It sleeps 99.99 % of the time. Linux can't live on a coin cell." },
      { q: "A doorbell with video, face recognition and a web page:", row: true, opts: ["Bare metal", "Embedded Linux", "An 8-bit chip"], ok: 1, why: "Camera, network, storage: Linux brings all of it." },
      { q: "Bluetooth sensor, over-the-air update, 10 products planned on different chips:", row: true, opts: ["Arduino", "Zephyr", "Bare metal"], ok: 1, why: "Portability, radio and update are its strengths." },
    ])}
    ${recap(["Bare metal → RTOS → Linux: choose the <b>smallest</b> that fits.", "Arduino to learn, vendor kit / Zephyr / ESP-IDF for products.", "C is the common language, Rust the safe newcomer, Python the quick try-out."])}`,
  });

  FW.add({
    id: "power", part: "grow", level: 3, minutes: 11,
    title: "Sleeping well",
    tag: "How a sensor lives five years on one coin battery: it's lazy. Professionally lazy.",
    html: () => `
    <div class="split">
      <div>
        <p>A coin battery holds about <b>220 mAh</b>. An awake chip with its radio on eats 10 mA. That's <b>22 hours</b>. Asleep it needs 2 µA, which is 5,000 times less. That would be <b>12 years</b>.</p>
        <p>So the art isn't to run economically. The art is <span class="hl">not to run at all</span>: wake up, measure, send, sleep. As short as possible, as rarely as possible.</p>
      </div>
      ${stage("power", "The bedroom", "press a button")}
    </div>
    ${eli5(`<p>A hedgehog in winter. Heart: 8 beats per minute instead of 180. It wakes up only now and then, has a look around, and goes back to sleep. That's how it gets through <b>months</b> without eating. Hazel knows what she's talking about.</p>`, "🦔")}
    <div class="block"><h3 class="block-title">🛌 How deep do you want to sleep?</h3>
      ${table(["Mode", "What's off", "Wakes up in", "Needs about", "Like…"], [
        ["🏃 Run", "nothing", "—", "5 mA", "playing football"],
        ["😌 Sleep (WFI)", "only the CPU", "1 µs", "1–2 mA", "eyes closed on the sofa"],
        ["😴 Stop / deep sleep", "fast clocks; RAM stays", "5–50 µs", "1–5 µA", "a night's sleep"],
        ["🪦 Standby / hibernate", "nearly everything, RAM too", "ms: starts from zero", "0.1–1 µA", "hibernating, forgets everything"],
      ])}
      <p>Wake-up calls: a timer, a pin (touch!), the real-time clock, a radio packet. Typical numbers; the datasheet of your chip has the true ones.</p>
    </div>
    <div class="block"><h3 class="block-title">🧪 How long does the battery last?</h3>
      ${lab("battery", "The battery calculator", "Four sliders, one answer. Which one matters most?")}
      <div class="formula">average = (awake mA × awake time + asleep mA × asleep time) / period<br>life = capacity / average</div>
    </div>
    <div class="block"><h3 class="block-title">🔌 See it on the board</h3>
      ${board("sleepy", "Awake or asleep?", "Watch the 🔋 number. Then replace __WFI() by delay_ms(500).", { pick: ["sleepy", "blink"] })}
    </div>
    <div class="block"><h3 class="block-title">🕵️ Who's stealing my electrons?</h3>
      <div class="grid g3">
        <div class="note"><h4>📍 Floating pins</h4><p>An unconnected input flickers inside and eats microamps. Set unused pins to analog or give them a pull.</p></div>
        <div class="note pink"><h4>💡 Pull-ups and dividers</h4><p>3.3 V through 10 kΩ = 0.33 mA. <b>All the time.</b> That's 100 times more than your sleeping chip.</p></div>
        <div class="note blue"><h4>🌡️ Sensors left on</h4><p>The chip sleeps, the sensor doesn't. Switch it off with a pin or a small transistor.</p></div>
        <div class="note green"><h4>📶 Radio</h4><p>Sending costs the most. Collect 10 values and send them together.</p></div>
        <div class="note orange"><h4>🔗 Debugger connected</h4><p>Keeps parts of the chip awake. Always measure <b>without</b> the probe.</p></div>
        <div class="note purple"><h4>⚡ The voltage regulator</h4><p>A cheap one needs 5 mA for itself. Choose one with a small “quiescent current”.</p></div>
      </div>
      <p>Don't guess, <b>measure</b>: a power profiler draws the current over time, and suddenly you <i>see</i> every wake-up.</p>
    </div>
    <div class="block"><h3 class="block-title">🏁 Race to sleep</h3>
      ${sketch(780, 190, `
        <path d="M50 160 H370 M50 160 V20" class="ink"/><path d="M50 158 H70 V110 H310 V158 H365" class="ink s-red"/><text x="190" y="100" text-anchor="middle">slow: 8 MHz, long</text>
        <path d="M430 160 H750 M430 160 V20" class="ink"/><path d="M430 158 H450 V40 H505 V158 H745" class="ink s-green"/><text x="620" y="80" text-anchor="middle">fast: 64 MHz, short</text><text x="620" y="145" text-anchor="middle" class="small">💤 asleep much longer</text><text x="35" y="14" class="small">mA</text>`, "The surface under the curve is the energy. The quick one often wins, because everything else (sensor, flash, regulator) can go off sooner, too.")}
    </div>
    ${quiz([
      { q: "What helps most for a sensor that sends once a minute?", opts: ["A faster blinking LED", "Shortening the awake time and lowering the sleep current", "A bigger case"], ok: 1, why: "It's awake 0.1 % of the time. The sleeping 99.9 % count, too!" },
      { q: "The chip sleeps at 2 µA according to the datasheet, but you measure 400 µA. First suspects?", opts: ["Pins, pull-ups, sensors and the debugger", "The datasheet lies", "The battery is too full"], ok: 0, why: "It's nearly always something around the chip." },
      { q: "After waking from “standby”, all variables are zero. Why?", opts: ["A bug in the compiler", "RAM was switched off; the chip started from the beginning", "The battery is empty"], ok: 1, why: "Keep important values in backup registers or flash." },
    ])}
    ${recap(["Battery life = how little you're awake × how little you need asleep.", "Deeper sleep = less power, but slower wake-up and forgotten RAM.", "Look for thieves: pins, pull-ups, sensors, regulator.", "Measure with a power profiler, without the debugger."])}`,
  });

  FW.add({
    id: "watchdog", part: "grow", level: 2, minutes: 9,
    title: "The watchdog",
    tag: "Meet Rex. Pat him regularly. If you stop, he assumes the worst and presses RESET.",
    html: () => `
    <div class="split">
      <div>
        <p>Every program hangs some day: a cosmic ray, a loose cable, a bug nobody found. On your laptop you press Ctrl-Alt-Del. But who does that in a satellite? Or in a lamp on the ceiling?</p>
        <p>The <b>watchdog</b> is a timer that counts down. Your firmware has to <b>reset it again and again</b> (“pat the dog”). If it doesn't, <span class="hl">the dog restarts the whole chip</span>. Simple, brutal, wonderful.</p>
      </div>
      ${stage("watchdog", "Good boy, Rex!", "pat the dog!")}
    </div>
    ${eli5(`<p>Your dog wants to be patted every ten minutes. As long as you pat him, everything's fine. If you fall asleep, he <b>jumps on your bed and barks</b> until you get up and start the day again, with breakfast. Annoying? Perhaps. But the house didn't burn down.</p>`, "🐶")}
    <div class="block"><h3 class="block-title">🔌 Make it hang</h3>
      ${board("watchdog", "Pat, pat, pat…", "Run it, watch the 🐶 bar, then press button B to hang the program. Count to one.", {})}
    </div>
    <div class="block"><h3 class="block-title">🩳 Patting the dog, wrong and right</h3>
      <div class="vs">
        ${code({ title: "❌ a useless dog" })`
          void TIMER_IRQHandler(void)
          {
              watchdog_feed();   // the timer keeps running,
          }                      // even if main() is dead!
        `}
        <div class="mid">vs</div>
        ${code({ title: "✅ a clever dog" })`
          // every task reports in
          if (alive_light && alive_radio && alive_sensor) {
              watchdog_feed();
              alive_light = alive_radio = alive_sensor = false;
          }
        `}
      </div>
      <p>Only pat when <b>all</b> important jobs have shown a sign of life. And only in <b>one</b> place in the code.</p>
    </div>
    <div class="block"><h3 class="block-title">🛟 The other guardian angels</h3>
      ${flips([
        { e: "🪫", t: "Brown-out", c: "var(--n-orange)", back: "<p>If the voltage sags, a chip starts to hallucinate. The <b>brown-out detector</b> holds it in reset until there's enough power again. Switch it on!</p>" },
        { e: "💥", t: "HardFault", c: "var(--n-red)", back: "<p>Forbidden address, bad instruction: the CPU jumps here. <b>Save</b> the program counter and the stack, then restart. That's your black box ({{ch:debugging}}).</p>" },
        { e: "🧱", t: "Stack guard", c: "var(--n-purple)", back: "<p>A forbidden zone (MPU) below the stack. An overflow now crashes <b>immediately</b>, instead of silently eating your variables.</p>" },
        { e: "🧮", t: "ECC, CRC", c: "var(--n-blue)", back: "<p>Cosmic rays really flip bits. Checksums on settings, and error-correcting memory in important devices.</p>" },
        { e: "🛑", t: "Safe state", c: "var(--n-green)", back: "<p>What should the world look like while you restart? Heater <b>off</b>, motor <b>off</b>, valve <b>closed</b>. The hardware should do that by itself.</p>" },
        { e: "🧓", t: "Outside dog", c: "var(--n-yellow)", back: "<p>For really important things: a separate watchdog chip with its own clock. “Windowed” ones even bark if you pat <b>too often</b>.</p>" },
      ])}
    </div>
    <div class="block"><h3 class="block-title">🔁 The restart loop</h3>
      <p>What if the bug is right at the start? Then: start, crash, woof, start, crash, woof… So count the crashes. After the third one in a row: start a <b>simple rescue mode</b>, or go back to the previous firmware ({{ch:ota}}).</p>
      ${$c`
        if (reset_cause() == RESET_WATCHDOG) crashes = crashes + 1;
        else                                 crashes = 0;

        if (crashes >= 3) rescue_mode();     // only light + update, nothing clever
      `}
    </div>
    ${quiz([
      { q: "Where should the watchdog be fed?", opts: ["In a timer interrupt", "In one place, only when all important jobs have reported in", "In every function"], ok: 1, why: "Otherwise the dog is happy while half of the house is on fire." },
      { q: "Your lamp restarts by watchdog twice a week. Is that OK?", opts: ["Yes, that's what it's for", "No: it's a safety net, not a repair. Find the bug", "Switch the watchdog off"], ok: 1, why: "Log the reset cause and hunt it." },
    ])}
    ${recap(["The watchdog restarts a hanging chip.", "Pat it in one place, only when all important jobs are alive.", "Brown-out, fault handler, stack guard and safe state complete the net.", "Count crashes in a row and have a rescue mode."])}`,
  });

  FW.add({
    id: "storage", part: "grow", level: 3, minutes: 11,
    title: "Remembering things",
    tag: "Save a number, pull the plug, find it again. Sounds easy. It isn't.",
    html: () => `
    <div class="split">
      <div>
        <p>Lumi should remember her favourite brightness. RAM forgets, so it has to go into <b>flash</b>. But flash has three strange habits:</p>
        <p><b>1.</b> You can only turn 1s into 0s. Back to 1 is only possible for a <b>whole block</b> (often 4 KB) at once.<br><b>2.</b> Each block <span class="hl">wears out</span> after 10,000 to 100,000 erases.<br><b>3.</b> If the power fails <b>while</b> you're writing, you may be left with neither the old nor the new value.</p>
      </div>
      ${stage("storage", "The old blackboard", "press a button")}
    </div>
    ${eli5(`<p>A blackboard where you can only wipe the <b>whole board</b>, never a single word. And every time you wipe, the board gets a little thinner. So clever people write their numbers <b>one below the other</b> and only wipe when the board is full. The lowest number is the newest.</p>`, "🧑‍🏫")}
    <div class="block"><h3 class="block-title">🧪 Wear it out</h3>
      ${lab("wear", "Kill a flash chip", "Save the brightness 1,000 times a day. Once the naive way, once the clever way.")}
    </div>
    <div class="block"><h3 class="block-title">📜 The clever way: write one below the other</h3>
      ${cells([
        { label: "block A", cells: [{ v: "bright=40", dim: true }, { v: "mode=2", dim: true }, { v: "bright=55", dim: true }, { v: "mode=3", c: "var(--n-green)" }, { v: "bright=60", c: "var(--n-green)" }, { v: "empty", c: "var(--n-yellow)" }, { v: "empty", c: "var(--n-yellow)" }] },
        { label: "block B", cells: [{ v: "empty, waits for the next round", c: "var(--n-blue)", w: 7 }] },
      ], "A log: only append. The last entry of each name counts. Block full? Copy the living entries to B, then erase A. Now the wear is shared: “wear levelling”.")}
      <p>You don't have to build this yourself: <b>NVS</b> (ESP-IDF, Zephyr) stores names and values, <b>LittleFS</b> gives you real files and survives a pulled plug at any moment. SD cards use FAT, which does <b>not</b> survive it so well.</p>
    </div>
    <div class="block"><h3 class="block-title">⚡ Surviving the pulled plug</h3>
      ${stepper({ title: "Two copies, one number", code: `
        typedef struct {
            uint32_t version;      // 1, 2, 3 … bigger = newer
            settings_t data;
            uint32_t crc;          // checksum over all of it
        } slot_t;

        // save: always overwrite the OLDER one
        // load: take the newest one whose crc is right`, steps: [
        { line: 2, note: "Slot A has version 7, slot B has version 8. B is the newest." },
        { line: 7, note: "Save: overwrite the <b>older</b> one (A), with version 9. B stays untouched the whole time!" },
        { line: 4, note: "⚡ The plug is pulled in the middle. A is now half new, half old: its <b>CRC doesn't match</b>." },
        { line: 8, note: "Next start: A is broken, so take B, version 8. You've lost the last change, but <b>never everything</b>." },
      ] })}
      <div class="formula">CRC = a fingerprint of the bytes. One flipped bit → a completely different number.</div>
    </div>
    <div class="block"><h3 class="block-title">🔌 Pull the plug yourself</h3>
      ${board("nvm", "How often did I wake up?", "Run it, then press “power off / on” a few times. RAM forgets, the little memory doesn't.", {})}
    </div>
    <div class="block"><h3 class="block-title">🧭 What goes where?</h3>
      ${table(["What", "How often", "Where"], [
        ["Serial number, calibration, keys", "once, in the factory", "its own protected block or eFuse"],
        ["Settings", "a few times a day", "NVS / two slots"],
        ["Operating hours, counters", "every minute", "collect in RAM, write rarely, or use FRAM"],
        ["Measurements", "every second", "ring of log entries in external flash"],
        ["Crash report", "hopefully never", "reserved block, written from the fault handler"],
      ])}
      ${dodont(["Store a <b>version number</b> with your settings: the next firmware will have more of them", "Have sensible defaults when everything is empty or broken", "Wait a few seconds before saving: the user is still turning the knob"], ["Write to flash in every loop. 100,000 erases are gone in <b>minutes</b>", "Trust data from flash blindly", "Write to flash while the battery is nearly empty"])}
    </div>
    ${quiz([
      { q: "Why not simply overwrite the same flash place every second?", opts: ["It's too slow", "The block would be worn out after a day or so", "It's forbidden"], ok: 1, why: "100,000 erases at one per second = 28 hours." },
      { q: "What does a CRC tell you?", opts: ["Who wrote the data", "Whether the data is damaged", "When it was written"], ok: 1, why: "It finds accidents, but not <b>attackers</b>: they can simply calculate a new CRC. For that you need a signature ({{ch:secure-boot}})." },
      { q: "Empty flash reads as…", row: true, opts: ["0x00", "0xFF", "random"], ok: 1, why: "Erased = all ones. That's why our example checks for 0xFF." },
    ])}
    ${recap(["Flash: erase whole blocks, write 1 → 0, limited number of erases.", "Append instead of overwrite, spread the wear.", "Two slots + version + CRC survive any power cut.", "Use NVS or LittleFS instead of inventing your own."])}`,
  });

  FW.add({
    id: "bootloader", part: "grow", level: 3, minutes: 9,
    title: "The bootloader",
    tag: "The doorman: always there first, checks the papers, and lets the right firmware in.",
    html: () => `
    <div class="split">
      <div>
        <p>How can a program replace <b>itself</b>? It can't saw off the branch it's sitting on. So there are two programs: a small <b>bootloader</b> that (nearly) never changes, and the big <b>application</b> that does.</p>
        <p>At each start the bootloader asks: <span class="hl">Is there something new? Is it complete? Is it genuine?</span> Then it starts the right one and steps aside.</p>
      </div>
      ${stage("bootloader", "The doorman", "press a button")}
    </div>
    ${eli5(`<p>A theatre. The <b>doorman</b> comes first, every evening. He looks: is there a new play today? Does the actor have a proper ticket? If yes: “Please, the stage is yours.” If the new actor is ill, he calls yesterday's actor. <b>The show always goes on.</b></p>`, "🎭")}
    <div class="block"><h3 class="block-title">🗺️ The flash, divided into flats</h3>
      ${cells([
        { label: "flash", cells: [{ v: "bootloader", c: "var(--n-orange)", s: "32 KB · locked", w: 2 }, { v: "slot A", c: "var(--n-green)", s: "running: 1.4", w: 4 }, { v: "slot B", c: "var(--n-blue)", s: "new: 1.5", w: 4 }, { v: "settings", c: "var(--n-yellow)", s: "8 KB", w: 2 }, { v: "keys, ID", c: "var(--n-red)", s: "4 KB · locked", w: 2 }] },
      ], "A partition table. Every flat has its own address, and an update never touches settings or keys.")}
    </div>
    <div class="block"><h3 class="block-title">🧠 What the doorman does</h3>
      ${stepper({ title: "Bootloader in 18 lines", code: `
        int main(void)
        {
            if (button_held_at_start())
                serial_rescue();              // way back, always

            image_t *img = newest_valid(SLOT_A, SLOT_B);

            if (img == NULL)
                serial_rescue();              // nothing usable

            if (!signature_ok(img))
                img = the_other(img);         // fake or broken

            disable_all_interrupts();
            SCB->VTOR = img->address;         // new phone list
            set_stack(img->vectors[0]);
            jump_to(img->vectors[1]);         // good luck!
        }`, steps: [
        { lines: [3, 4], note: "🛟 <b>Emergency exit first.</b> Button held while plugging in? Wait for a new firmware over the cable. This line has saved millions of devices." },
        { line: 6, note: "🔍 Which slot holds the newest <b>complete</b> firmware? Look at version, length and checksum." },
        { lines: [8, 9], note: "🫥 Nothing there? Then wait for rescue instead of jumping into nowhere." },
        { lines: [11, 12], note: "🔏 Is it signed by us? ({{ch:secure-boot}})" },
        { line: 14, note: "🤫 Leave the room as you found it: switch off everything you switched on. A classic source of bugs!" },
        { line: 15, note: "📇 From now on the vector table of the <b>application</b> counts, not ours ({{ch:boot}})." },
        { lines: [16, 17], note: "🚪 Set the stack, jump to its Reset_Handler. The bootloader is gone, the application thinks it was the first." },
      ] })}
    </div>
    <div class="block"><h3 class="block-title">📦 A letter on top of each firmware</h3>
      ${cells([{ label: "image", cells: [{ v: "magic", c: "var(--n-purple)", s: "“I'm a Lumi image”" }, { v: "version", c: "var(--n-yellow)", s: "1.5.0" }, { v: "length", c: "var(--n-yellow)", s: "182,144" }, { v: "the program", c: "var(--n-green)", w: 4 }, { v: "signature", c: "var(--n-red)", s: "from our safe" }] }], "The header tells the bootloader what it's looking at.")}
      <p>Please don't write your own unless you have to. <b>MCUboot</b> (open source, used by Zephyr and many makers) and the ESP-IDF bootloader have been tested on millions of devices.</p>
    </div>
    ${dodont(["Keep it small, boring, and <b>write-protect</b> it", "Always leave one way back: button, cable, second slot", "Test: pull the plug at <b>every</b> possible moment"], ["Put Wi-Fi and features into it. Every line is a risk you can't update away", "Forget to switch off timers and interrupts before the jump", "Ship it without trying the rescue path on a real device"])}
    ${quiz([
      { q: "Why is the bootloader separate from the application?", opts: ["It looks tidier", "So there's always a working program that can repair the other one", "To use more flash"], ok: 1, why: "If the update goes wrong, the doorman is still there." },
      { q: "The application works when flashed by probe, but crashes when started by the bootloader. First suspicion?", opts: ["Interrupts or peripherals left on by the bootloader, or VTOR not set", "The LED", "The case"], ok: 0, why: "The application expects a freshly started chip." },
    ])}
    ${recap(["Small bootloader + exchangeable application.", "It picks the newest valid firmware, checks it, jumps to it.", "Leave a tidy room, set VTOR and stack, jump.", "Use MCUboot or the vendor's one, protect it, always have a way back."])}`,
  });

  FW.add({
    id: "ota", part: "grow", level: 3, minutes: 12,
    title: "Updates through the air",
    tag: "Change the tyres while driving. At night. On 100,000 cars. Without anyone noticing.",
    html: () => `
    <div class="split">
      <div>
        <p>Every firmware has bugs. The question is only whether you can <b>still reach it</b> when you find them. <b>OTA</b> (over the air) means: devices fetch new firmware themselves by radio.</p>
        <p>The golden rule: <span class="hl">at every single moment, there must be one complete, working firmware in the device</span>. Even if the plug is pulled, the battery dies, or the new version is broken.</p>
      </div>
      ${stage("ota", "Two suitcases", "press a button")}
    </div>
    ${eli5(`<p>You have two pairs of shoes. You're wearing the old ones while the new ones are delivered. You put on the new ones and walk <b>once around the block</b>. Comfortable? Keep them. Do they pinch? <b>Back into the old ones.</b> Never throw the old ones away before you've tried the new ones!</p>`, "👟")}
    <div class="block"><h3 class="block-title">🧪 Try to brick it</h3>
      ${lab("ota", "Pull the plug!", "Start an update and cut the power whenever you like. Compare the two strategies.")}
    </div>
    <div class="block"><h3 class="block-title">👣 A good update, step by step</h3>
      ${seq({ title: "Lumi 1.4 becomes Lumi 1.5", actors: [{ e: "☁️", n: "Server", c: "var(--n-blue)" }, { e: "🏮", n: "App 1.4 (slot A)", c: "var(--n-green)" }, { e: "📦", n: "Slot B", c: "var(--n-yellow)" }, { e: "🚪", n: "Bootloader", c: "var(--n-orange)" }], steps: [
        { f: 1, t: 0, l: "anything new?", n: "Lumi asks once a day, at a <b>random</b> time. Otherwise 100,000 lamps would all knock at midnight." },
        { f: 0, t: 1, l: "1.5, 182 KB", n: "The server answers with a <b>manifest</b>: version, size, hash, which hardware it's for." },
        { f: 1, t: 2, l: "store in pieces", n: "The lamp keeps shining while the new version trickles into the other slot. Connection lost? Continue later." },
        { at: 1, l: "signature ok?", n: "Really from Hazel? Right hardware? Newer than mine? Enough battery? Only then go on." },
        { f: 1, t: 3, l: "try B please", n: "A little note for the bootloader: “test, not final”. Then restart, at a moment when nobody is using the lamp." },
        { f: 3, t: 2, l: "starting 1.5…", n: "The bootloader checks the signature itself again, and starts slot B <b>on probation</b>." },
        { at: 2, l: "self-test ✅", n: "Version 1.5 checks: light works? Radio works? <b>Can I reach the server?</b> (Important: otherwise there'll never be another update.)" },
        { f: 2, t: 3, l: "keep me!", n: "Only now is it final. If this message never comes, the watchdog restarts and the bootloader goes <b>back to 1.4</b>." },
        { f: 2, t: 0, l: "I'm on 1.5 🎉", n: "The server counts. 1,000 lamps fine? Then the next 10,000 ({{ch:fleet}})." },
      ] })}
    </div>
    <div class="block"><h3 class="block-title">🧭 Four ways to do it</h3>
      ${table(["Way", "How", "Flash needed", "Pulled plug?"], [
        ["😱 Overwrite", "delete old, write new", "1×", { c: "no", t: "brick!" }],
        ["🅰️🅱️ A/B slots", "write into the other slot, switch", "2×", { c: "yes", t: "safe, with rollback" }],
        ["🔀 Swap", "bootloader swaps the slots piece by piece with a diary", "2× + a bit", { c: "yes", t: "safe, continues" }],
        ["🩹 Delta", "send only the differences", "1–2×", { c: "mid", t: "safe if built on A/B" }],
      ])}
      <p>A <b>delta</b> update is often only 5 % of the size. For LoRa or cellular that's the difference between “possible” and “never”.</p>
    </div>
    <div class="block"><h3 class="block-title">📏 The rules of safe updates</h3>
      ${FW.checklist("ota", [
        "Every image is <b>signed</b>, and the device checks it (not only the server)",
        "The old version stays until the new one has proven itself",
        "The self-test includes: can I still get the <b>next</b> update?",
        "Downgrades to old, insecure versions are refused ({{ch:secure-boot}})",
        "The image knows which <b>hardware</b> it's for",
        "Old settings are understood by the new version, <b>and the other way round</b> after a rollback",
        "Enough battery, and not in the middle of use",
        "First 1 %, then 10 %, then everybody, with an emergency stop button",
      ])}
    </div>
    ${quiz([
      { q: "Why must the new firmware first confirm that it's fine?", opts: ["For the statistics", "So that a broken version is automatically replaced by the old one", "To save energy"], ok: 1, why: "No confirmation = rollback. Nobody has to climb up to the ceiling." },
      { q: "What's the most important part of the self-test after an update?", opts: ["That the light is pretty", "That the device can still reach the update server", "That the log is empty"], ok: 1, why: "Everything else can be repaired with the next update. A device that can't update any more is lost." },
      { q: "Is HTTPS alone enough to protect updates?", opts: ["Yes", "No, the image itself must be signed, too"], ok: 1, why: "If somebody breaks into the server, HTTPS happily delivers the fake. The signature key is <b>not</b> on the server." },
    ])}
    ${recap(["Always keep one complete working firmware.", "Download to the other slot, verify, try, confirm, or roll back.", "Sign the image. Never trust the way it came.", "Roll out in small steps and watch the numbers."])}`,
  });
})();
