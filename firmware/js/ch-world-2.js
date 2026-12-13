/* Part 4 · Talking to the world (2/2) — i2c-spi, radio-buses, dma, drivers, control */
(function () {
  const { stage, eli5, flips, table, quiz, recap, term, comic, flow, sketch, steps, seq, dodont, lab, board, stepper, deeper, bars, cells, tabs, wave } = FW;

  FW.add({
    id: "i2c-spi", part: "world", level: 2, minutes: 11,
    title: "I²C and SPI",
    tag: "One is a polite party line for everybody. The other is an express lane for the impatient.",
    html: () => `
    <div class="split">
      <div>
        <p>A UART joins <b>two</b> chips. But Lumi has a thermometer, a light sensor and a display. For many parts on one board there are two famous systems:</p>
        <p><b>I²C</b> (“I squared C”): <b>two wires for everybody</b>. Every part has a <span class="hl">number, and answers only when it's called</span>.<br><b>SPI</b>: four wires or more, but <b>much</b> faster. Each part has its own little “it's your turn” wire.</p>
      </div>
      ${stage("i2c-spi", "The party line", "press a button")}
    </div>
    ${eli5(`<p><b>I²C</b> is a classroom. The teacher calls: “Number 72, what's the temperature?” Everybody hears it, only number 72 answers, all the others stay quiet. <b>SPI</b> is the teacher tapping one child on the shoulder and talking very, very fast with just this one.</p>`, "👩‍🏫")}
    <div class="block"><h3 class="block-title">⚖️ Which one when?</h3>
      ${table(["", "🗣️ I²C", "🏎️ SPI", "🔦 UART"], [
        ["Wires", "2 (SDA data, SCL clock)", "3 + one per part (SCK, MOSI, MISO, CS)", "2"],
        ["Speed", "100 kHz, 400 kHz, 1 MHz", "10 to 80 MHz and more", "115,200 baud is common"],
        ["How many parts?", "up to about 100, by address", "as many as you have CS pins", "1 to 1"],
        ["Both ways at once?", { c: "no", t: "no" }, { c: "yes", t: "yes" }, { c: "yes", t: "yes" }],
        ["Does somebody say “got it”?", { c: "yes", t: "yes: ACK after each byte" }, { c: "no", t: "no" }, { c: "no", t: "no" }],
        ["Typical", "thermometer, clock, battery meter", "display, SD card, flash chip, radio", "log, GPS, modem"],
      ])}
    </div>
    <div class="block"><h3 class="block-title">🔬 Watch the wires</h3>
      ${lab("bus", "Ask the thermometer", "Choose a bus and a byte, and see what really happens on the wires.")}
    </div>
    <div class="block"><h3 class="block-title">👣 An I²C conversation</h3>
      ${seq({ title: "“Number 0x48, how warm is it?”", actors: [{ e: "🤖", n: "Chip (controller)", c: "var(--n-teal)" }, { e: "🌡️", n: "0x48 thermometer", c: "var(--n-orange)" }, { e: "☀️", n: "0x23 light sensor", c: "var(--n-yellow)" }], steps: [
        { at: 0, l: "START", n: "Data falls while the clock is high: that never happens in normal data, so everybody looks up. “Attention!”" },
        { f: 0, t: 1, l: "0x48, write", n: "The address. The light sensor also hears it, shrugs, and goes back to sleep." },
        { f: 1, t: 0, l: "ACK 👍", n: "The thermometer pulls the wire low: “I'm here.” Nobody pulls? Then it's a <b>NACK</b>: wrong address or broken wire." },
        { f: 0, t: 1, l: "register 0", n: "“I want to read your drawer number 0.” Inside, the sensor has registers, too." },
        { at: 0, l: "START again", n: "A “repeated start”: keep the line, but change the direction." },
        { f: 0, t: 1, l: "0x48, read", n: "“And now you talk.”" },
        { f: 1, t: 0, l: "0x17, 0x80", n: "Two bytes: 0x1780 = 6016. The datasheet says: one step = 1/256 °C → <b>23.5 °C</b>." },
        { at: 0, l: "STOP", n: "The line is free again." },
      ] })}
      ${$c`
        uint8_t reg = 0x00, raw[2];

        if (i2c_write_read(0x48, &reg, 1, raw, 2, 10 /* ms timeout */) != OK)
            return SENSOR_MISSING;                      // always check!

        int16_t  value  = (raw[0] << 8) | raw[1];       // big end first
        int32_t  tenths = (value * 10) / 256;           // 235 = 23.5 °C
      `}
    </div>
    <div class="block"><h3 class="block-title">🚑 When I²C hangs</h3>
      <div class="grid g3">
        <div class="note"><h4>🧷 No pull-ups</h4><p>Both wires need a resistor to 3.3 V (about 4.7 kΩ). Without them: silence. The most common reason of all.</p></div>
        <div class="note pink"><h4>👯 Same address</h4><p>Two identical sensors = two children with number 72. Many chips have an address pin to change it.</p></div>
        <div class="note blue"><h4>🥶 Stuck bus</h4><p>The chip restarted in the middle of a byte and the sensor still holds the line. Cure: tick the clock <b>9 times</b> by hand, then STOP.</p></div>
      </div>
      <p>SPI's classic mistake is the <b>mode</b> (0–3): on which edge of the clock is the data read? Wrong mode = everything shifted by one bit. The datasheet has a picture of it.</p>
    </div>
    ${quiz([
      { q: "Ten slow sensors on one board, few pins left. You choose…", row: true, opts: ["I²C", "SPI", "ten UARTs"], ok: 0, why: "Two wires for all of them." },
      { q: "A colour display that needs 60 pictures a second?", row: true, opts: ["I²C", "SPI", "UART"], ok: 1, why: "It needs speed. (Really big ones use parallel buses or MIPI DSI.)" },
      { q: "You get a NACK. What does it mean?", opts: ["“Not now, I'm eating”", "Nobody answered at this address", "The message was too polite"], ok: 1, why: "Check address, wiring, power and pull-ups. An “I²C scanner” program tries all addresses." },
    ])}
    ${recap(["I²C: two wires, addresses, ACK, slow but thrifty. Needs pull-ups.", "SPI: more wires, chip select, very fast.", "Sensors have registers too: first write which one, then read.", "Always use a timeout and check the result."])}`,
  });

  FW.add({
    id: "radio-buses", part: "world", level: 2, minutes: 10,
    title: "CAN, USB, Wi-Fi and the rest",
    tag: "From one end of the car to the other, from the desk to the Moon: pick the right road.",
    html: () => `
    <div class="split">
      <div>
        <p>I²C and SPI are for the <b>same board</b>. As soon as a message has to leave the house, you need something tougher: long cables, noisy motors, or no cable at all.</p>
        <p>You'll rarely write these from scratch. A ready-made <b>stack</b> does it. Your job is to <span class="hl">choose wisely</span>: how far, how fast, how much battery?</p>
      </div>
      ${stage("radio-buses", "The harbour", "press a button")}
    </div>
    ${eli5(`<p>A note to your neighbour at the table? Pass it over. To the next classroom? A paper plane. To grandma in another country? A letter with a stamp. <b>More distance = more effort.</b> Nobody sends a lorry to the neighbour at the table.</p>`, "✈️")}
    <div class="block"><h3 class="block-title">🔌 With a cable</h3>
      ${table(["Name", "Distance", "Speed", "Lives in", "Special"], [
        ["🚗 <b>CAN</b> / CAN FD", "40 m at 1 Mbit/s", "1–8 Mbit/s", "cars, trains, lifts, robots", "two twisted wires; the most important message wins <b>without</b> a collision"],
        ["🏭 <b>RS-485</b> / Modbus", "1,200 m", "up to 10 Mbit/s", "factories, heating, solar", "very robust, very old, everywhere"],
        ["🔌 <b>USB</b>", "a few metres", "12 Mbit/s and much more", "everything on a desk", "power included; the device introduces itself with “descriptors”"],
        ["🌐 <b>Ethernet</b>", "100 m", "10 Mbit/s – 1 Gbit/s", "machines, cameras, cars", "real internet, power over the same cable"],
        ["🎧 <b>I²S</b>", "on the board", "a few Mbit/s", "microphones, loudspeakers", "made for sound"],
      ])}
    </div>
    <div class="block"><h3 class="block-title">🚗 How CAN settles an argument</h3>
      ${cells([
        { label: "Brake (id 0x100)", cells: ["0", "0", "1", "0", "0", { v: "0", c: "var(--n-green)" }, { v: "goes on…", c: "var(--n-green)", w: 3 }] },
        { label: "Radio (id 0x120)", cells: ["0", "0", "1", "0", "0", { v: "1", c: "var(--n-red)" }, { v: "steps back", c: "var(--n-red)", w: 3 }] },
        { label: "on the wire", cells: ["0", "0", "1", "0", "0", { v: "0", c: "var(--n-yellow)" }, { v: "brake wins", c: "var(--n-yellow)", w: 3 }] },
      ], "Both start at the same moment. A 0 is stronger than a 1. Whoever sends a 1 but hears a 0 goes quiet. Smaller number = more important. Brilliant, and from 1986.")}
    </div>
    <div class="block"><h3 class="block-title">📡 Through the air</h3>
      ${table(["Name", "Range", "Speed", "Battery life", "Good for"], [
        ["🔵 <b>Bluetooth LE</b>", "10–50 m", "~1 Mbit/s", { c: "yes", t: "months to years" }, "watches, sensors, things that talk to a phone"],
        ["📶 <b>Wi-Fi</b>", "50 m", "tens of Mbit/s", { c: "no", t: "days" }, "cameras, speakers, things with a plug"],
        ["🕸️ <b>Thread / Zigbee</b>", "10–30 m per hop", "250 kbit/s", { c: "yes", t: "years" }, "smart home: lamps pass messages on (mesh). Matter runs on Thread and Wi-Fi"],
        ["🌾 <b>LoRa</b>", "2–15 km", "a few kbit/s", { c: "yes", t: "up to 10 years" }, "fields, water meters, parking spaces"],
        ["📱 <b>LTE-M / NB-IoT</b>", "everywhere with a phone network", "~1 Mbit/s / 60 kbit/s", { c: "mid", t: "months to years" }, "trackers, vending machines"],
        ["👋 <b>NFC</b>", "4 cm", "424 kbit/s", { c: "yes", t: "the tag needs none!" }, "cards, easy pairing"],
      ])}
      ${lab("link", "Find the right connection", "Move the sliders. What's left over?")}
    </div>
    <div class="block"><h3 class="block-title">🏗️ The stack of a radio message</h3>
      ${flow([{ e: "🏮", t: "Your code", s: "“brightness = 60”", c: "var(--n-yellow)" }, { e: "📨", t: "MQTT, GATT, CoAP", s: "what kind of message?", c: "var(--n-pink)" }, { e: "🔐", t: "TLS / pairing", s: "secret and genuine", c: "var(--n-red)" }, { e: "🌐", t: "TCP/IP, BLE", s: "gets there, in order", c: "var(--n-purple)" }, { e: "📶", t: "Radio", s: "waves", c: "var(--n-blue)" }])}
      <p>The radio part often comes as a closed, certified firmware block from the chip maker. And antennas are picky: no metal near them, keep to the maker's layout, and use a <b>pre-certified module</b> if you can ({{ch:law}}).</p>
      ${deeper([["🌐 Network Sketchbook", "../Networking/index.html"], ["🔌 IoT: MQTT, Wi-Fi, LoRa", "../IOT/index.html"]])}
    </div>
    ${quiz([
      { q: "A soil sensor in a field, 5 km from the farm, one value an hour, small battery:", row: true, opts: ["Wi-Fi", "LoRa", "NFC"], ok: 1, why: "Far, slow, thrifty: LoRa's speciality." },
      { q: "Two nodes on a CAN bus start sending at the same time. What happens?", opts: ["Both messages are destroyed", "The one with the smaller ID simply continues", "The car stops"], ok: 1, why: "0 beats 1 on the wire. No time is lost." },
      { q: "Why does a Wi-Fi gadget with a small battery usually disappoint?", opts: ["Wi-Fi needs a lot of current just to stay connected", "Wi-Fi is too slow", "Batteries block radio waves"], ok: 0, why: "Typically 80 to 300 mA while active. Bluetooth LE needs a fraction of it." },
    ])}
    ${recap(["Same board: I²C, SPI. Machine: CAN, RS-485. Desk: USB. Air: BLE, Wi-Fi, Thread, LoRa, cellular.", "Choose by distance, speed and battery.", "Use a proven stack; don't write your own.", "Certified modules save months."])}`,
  });

  FW.add({
    id: "dma", part: "world", level: 3, minutes: 7,
    title: "DMA: the porter",
    tag: "Why should the professor carry boxes? Give the boring work to somebody else.",
    html: () => `
    <div class="split">
      <div>
        <p>A picture for the display has 100,000 bytes. The CPU could carry them one by one: load, store, load, store… Millions of ticks spent on <b>carrying boxes</b>.</p>
        <p><b>DMA</b> (direct memory access) is a porter built into the chip. You tell it: <span class="hl">from here, to there, this many. Ring when you're done.</span> Then the CPU thinks, or sleeps, while the bytes move by themselves.</p>
      </div>
      ${stage("dma", "The porter", "press a button")}
    </div>
    ${eli5(`<p>You're moving house. You can carry each of your 500 books to the car yourself. Or you say to your big cousin: “Those books, into that car, please. Call me when you're finished.” And then you play the piano.</p>`, "📚")}
    <div class="block"><h3 class="block-title">📝 The order slip</h3>
      ${$c`
        dma_start((dma_job_t){
            .from  = picture,             // RAM, address goes up
            .to    = &SPI->DATA,          // always the same register
            .count = sizeof picture,
            .when  = SPI_TX_EMPTY,        // one byte each time SPI is ready
            .done  = on_picture_sent,     // ring here (an interrupt)
        });

        __WFI();                          // and now: a nap
      `}
      ${bars([
        { label: "CPU carries", v: 96, text: "CPU busy 96 %", c: "var(--red)" },
        { label: "Interrupt each byte", v: 45, text: "45 %", c: "var(--orange)" },
        { label: "DMA", v: 4, text: "1 %", c: "var(--green)" },
      ], "Sending a picture over SPI (an illustration: real numbers depend on the chip)")}
    </div>
    <div class="block"><h3 class="block-title">🔄 The endless ring: double buffer</h3>
      <p>For sound you need a stream that never stops. The trick: one buffer, two halves. While DMA fills the <b>first</b> half, you work on the <b>second</b>. Then you swap. It's also called <b>ping-pong</b>.</p>
      ${sketch(760, 170, `
        <rect x="170" y="50" width="200" height="60" rx="8" class="f-yellow ink"/><rect x="370" y="50" width="200" height="60" rx="8" class="f-blue ink"/><text x="270" y="87" text-anchor="middle" class="on-n">half A</text><text x="470" y="87" text-anchor="middle" class="on-n">half B</text>
        <text x="60" y="90" text-anchor="middle" font-size="36">🎤</text><path d="M95 80 H165" class="ink s-accent" marker-end="url(#arrA)"/><text x="130" y="62" text-anchor="middle" class="small">DMA</text>
        <path d="M470 115 C470 150 600 150 640 110" class="ink" marker-end="url(#arr)"/><text x="680" y="95" text-anchor="middle" font-size="36">🧠</text><text x="560" y="165" class="small">CPU works on the full half</text><text x="270" y="140" text-anchor="middle" class="small">“half full!” 🔔 … “full!” 🔔</text>`, "Sound, motor currents and radio data work like this in nearly every product.")}
    </div>
    <div class="block"><h3 class="block-title">🪤 Porter problems</h3>
      ${dodont(["Keep your hands off the buffer until the bell rings", "On chips with a data cache: <b>clean</b> it before sending, <b>invalidate</b> it after receiving", "Align buffers the way the manual wants it"], ["Use a <b>local</b> variable as a DMA buffer: the function ends, the porter carries on writing into somebody else's stack", "Forget that DMA and CPU share the road. Heavy DMA makes the CPU a bit slower", "Wait in a loop for the end. Then why did you hire a porter?"])}
    </div>
    ${quiz([
      { q: "What does the CPU do while DMA copies 10,000 bytes?", opts: ["Watches", "Whatever it likes, even sleep", "It has to stop"], ok: 1, why: "It only gets a bell at the end." },
      { q: "DMA received new data, but the CPU still sees the old. The chip has a cache. Reason?", opts: ["DMA lied", "The CPU reads its old cached copy instead of RAM", "RAM is full"], ok: 1, why: "Invalidate the cache for that buffer first. A bug that has cost many engineers many weekends." },
    ])}
    ${recap(["DMA moves data without the CPU: from, to, how many, ring when done.", "Double buffers make endless streams possible.", "Beware of local buffers and caches."])}`,
  });

  FW.add({
    id: "drivers", part: "world", level: 2, minutes: 9,
    title: "Drivers and layers",
    tag: "One day the chip is sold out. Will you rewrite everything, or just one file?",
    html: () => `
    <div class="split">
      <div>
        <p>If your lamp logic says <code>GPIOA-&gt;BSRR = 0x20</code> in fifty places, it's glued to one chip forever. If it says <code>led_on()</code>, only <b>one</b> file knows about pin 5.</p>
        <p>That file is a <b>driver</b>: it <span class="hl">hides the messy details of one part behind a few clear words</span>. Good firmware is a neat stack of such layers.</p>
      </div>
      ${stage("drivers", "Sockets and plugs", "press a button")}
    </div>
    ${eli5(`<p>Your lamp has a <b>plug</b>. It fits every socket, and it doesn't care whether the power comes from wind, sun or water. A driver is the plug. Without plugs, an electrician would have to connect each lamp by hand, at every house, every time.</p>`, "🔌")}
    <div class="block"><h3 class="block-title">🎂 The layers of good firmware</h3>
      ${sketch(780, 330, `
        ${[["🏮 Application: “when it's dark, glow”", "f-yellow", "knows nothing about chips"], ["🧰 Services: settings, log, update", "f-orange", "shared helpers"], ["🧩 Drivers: lamp, button, thermometer", "f-pink", "one part each"], ["🪵 HAL: gpio_write, i2c_read, timer_start", "f-purple", "one chip family"], ["⚙️ Registers", "f-blue", "the metal"]].map(([t, c, s], i) => `<rect x="${60 + i * 12}" y="${20 + i * 60}" width="${460 - i * 24 + 0}" height="50" rx="10" class="${c} ink"/><text x="290" y="${51 + i * 60}" text-anchor="middle" class="on-n">${t}</text><text x="545" y="${51 + i * 60}" class="small">${s}</text>`).join("")}
        <path d="M40 40 V290" class="ink s-accent" marker-end="url(#arrA)"/>`, "Arrows only go down. The lamp logic may call the driver, the driver must never call the lamp logic.")}
      ${term([
        ["HAL", "Hardware abstraction layer: the same function names on many chips of one maker.", "var(--n-purple)"],
        ["BSP", "Board support package: what's connected where on <b>this</b> board (LED = pin 5).", "var(--n-green)"],
        ["Device tree", "The board described as <b>data</b>, not code. Used by Linux and Zephyr.", "var(--n-blue)"],
        ["CMSIS", "Arm's common names for registers and core functions on all Cortex-M chips.", "var(--n-yellow)"],
      ])}
    </div>
    <div class="block"><h3 class="block-title">✍️ A driver you'd like to use</h3>
      <div class="vs">
        ${code({ title: "thermo.h: the plug (the promise)" })`
          typedef enum { THERMO_OK, THERMO_NO_ANSWER,
                         THERMO_BAD_CRC } thermo_err_t;

          typedef struct thermo thermo_t;

          thermo_err_t thermo_init(thermo_t *t,
                                   const i2c_bus_t *bus,
                                   uint8_t address);

          /** tenths of a degree, 235 = 23.5 °C */
          thermo_err_t thermo_read(thermo_t *t,
                                   int16_t *tenths);
        `}
        <div class="mid">＋</div>
        ${code({ title: "main.c: the user" })`
          thermo_t room;

          if (thermo_init(&room, &i2c1, 0x48) != THERMO_OK)
              log_warn("no thermometer, going on without");

          int16_t t;
          if (thermo_read(&room, &t) == THERMO_OK)
              show(t);
        `}
      </div>
      <p>Look what's good here: the <b>unit</b> is written down, every function can <b>say that it failed</b>, the bus is handed in from outside (so a test can hand in a <b>fake</b> one, {{ch:testing}}), and you can have two thermometers.</p>
    </div>
    <div class="block"><h3 class="block-title">🌳 The board as data</h3>
      ${code({ lang: "dts", title: "lumi.dts (Zephyr device tree)" })`
        / {
            leds {
                compatible = "gpio-leds";
                glow: led_0 { gpios = <&gpio0 5 GPIO_ACTIVE_HIGH>; };
            };
            aliases { led0 = &glow; };
        };

        &i2c0 {
            status = "okay";
            thermo: tmp112@48 { compatible = "ti,tmp112"; reg = <0x48>; };
        };
      `}
      <p>New board? New text file. Not one line of C changes.</p>
    </div>
    <div class="block"><h3 class="block-title">🤔 How many layers?</h3>
      ${dodont(["Wrap what might change: the chip, the sensor, the radio", "Let a driver do <b>one</b> job", "Return errors, and use timeouts everywhere"], ["Seven layers for a blinking toy: every layer costs flash and time", "Let a driver decide things (“too hot, switch off”). That's the application's job", "Copy vendor code into your files without a note which version it was"])}
    </div>
    ${quiz([
      { q: "The thermometer chip is sold out; you must use another one. With good layers you change…", opts: ["the whole firmware", "one driver", "nothing, they're all the same"], ok: 1, why: "Same plug, new inside. That happened to thousands of companies in the chip shortage of 2021." },
      { q: "Who should decide that 30 °C is too hot?", row: true, opts: ["The driver", "The application", "The HAL"], ok: 1, why: "The driver measures. The application decides." },
    ])}
    ${recap(["A driver hides one part behind a few clear functions.", "Layers: application → services → drivers → HAL → registers. Calls only go down.", "Write down units, return errors, hand in dependencies.", "BSP or device tree: the board as data."])}`,
  });

  FW.add({
    id: "control", part: "world", level: 3, minutes: 11,
    title: "Sensors, filters and PID",
    tag: "How a drone hangs still in the wind, and an oven stays at exactly 180 degrees.",
    html: () => `
    <div class="split">
      <div>
        <p>“Too cold → heater on. Too hot → heater off.” That works, but the temperature swings up and down like a seesaw. For a drone, it would end in the hedge.</p>
        <p>Good control is like riding a bicycle: you don't steer full left or full right. You <span class="hl">correct a little, all the time, depending on how wrong you are</span>. The most used recipe in the world is called <b>PID</b>.</p>
      </div>
      ${stage("control", "Balance the stick", "press a button")}
    </div>
    ${eli5(`<p>You fill the bathtub and want 37 °C. <b>P</b>: far too cold? Open the hot tap wide. Nearly right? Only a little. <b>I</b>: it's been a bit too cold for ten minutes? Open a little more. <b>D</b>: it's getting hot <b>very quickly</b>? Already turn it down now, before it's too late!</p>`, "🛁")}
    <div class="block"><h3 class="block-title">🧪 Tune it yourself</h3>
      ${lab("pid", "The PID tuner", "Bring the drone to 100 cm and keep it there. Then press “wind”.")}
      ${table(["", "Looks at", "Too little", "Too much"], [
        ["<b>P</b> proportional", "how wrong am I <b>now</b>?", "slow and lazy", "swings back and forth"],
        ["<b>I</b> integral", "how long have I <b>been</b> wrong?", "never quite gets there", "overshoots, wobbles slowly"],
        ["<b>D</b> derivative", "how fast is it <b>changing</b>?", "bounces", "nervous: amplifies every bit of noise"],
      ])}
    </div>
    <div class="block"><h3 class="block-title">✍️ PID in a dozen lines</h3>
      ${$c`
        typedef struct { int32_t kp, ki, kd, sum, last; } pid_t;   // gains × 256

        int32_t pid_step(pid_t *p, int32_t want, int32_t is)       // call every 10 ms, exactly!
        {
            int32_t error = want - is;

            p->sum = clamp(p->sum + error, -I_MAX, I_MAX);         // no “wind-up”
            int32_t d = p->last - is;                              // slope of the measurement
            p->last = is;

            int32_t out = (p->kp * error + p->ki * p->sum + p->kd * d) / 256;
            return clamp(out, 0, 255);                             // what the motor can do
        }
      `}
      <p>Two things beginners forget: the <b>rhythm</b> must be exact (use a timer), and the I-part must be <b>limited</b>, or it piles up while the motor is already at full power (“wind-up”) and then overshoots wildly.</p>
    </div>
    <div class="block"><h3 class="block-title">🧈 Clean the signal first</h3>
      ${sketch(780, 200, `
        <path d="M30 110 ${Array.from({ length: 60 }, (_, i) => { const v = 110 - 45 * Math.sin(i / 9) + (((i * 7919) % 23) - 11) * 2 * (i % 13 === 5 ? 3 : 1); return `L${30 + i * 5.4} ${v.toFixed(1)}`; }).join(" ")}" class="thin s-red"/>
        <path d="M420 110 ${Array.from({ length: 60 }, (_, i) => `L${420 + i * 5.4} ${(110 - 43 * Math.sin((i - 2) / 9)).toFixed(1)}`).join(" ")}" class="ink s-green"/>
        <path d="M365 110 H402" class="ink" marker-end="url(#arr)"/><text x="190" y="190" text-anchor="middle">raw sensor: nervous</text><text x="580" y="190" text-anchor="middle">filtered: calm, a bit late</text>`, "Every filter costs a little delay. Too much butter, and the drone reacts too late.")}
      ${term([
        ["Low-pass", "<code>y += (x - y) / 8;</code> Smooth, cheap, everywhere.", "var(--n-yellow)"],
        ["Hysteresis", "On below 20°, off above 21°. No flickering at the border.", "var(--n-green)"],
        ["Complementary filter", "Gyroscope (quick, drifts) + accelerometer (slow, honest) = a good angle.", "var(--n-blue)"],
        ["Kalman filter", "The professional mix: trusts each sensor exactly as much as it deserves. It flew to the Moon with Apollo.", "var(--n-purple)"],
      ])}
    </div>
    ${quiz([
      { q: "The oven stays 3 degrees too cold forever. Which part is too weak?", row: true, opts: ["P", "I", "D"], ok: 1, why: "I adds up the small remaining error until it's gone." },
      { q: "A heating clicks on and off every few seconds at 20.0 °C. What's missing?", row: true, opts: ["Hysteresis", "More power", "Wi-Fi"], ok: 0, why: "Use two limits: on below 19.5, off above 20.5." },
      { q: "Why must the PID loop run in an exact rhythm?", opts: ["It's prettier", "I and D depend on time; if the steps vary, the numbers are wrong", "The sensor likes it"], ok: 1, why: "Use a hardware timer, not “whenever the loop comes round”." },
    ])}
    ${recap(["Feedback: measure, compare, correct a little, repeat.", "P = now, I = past, D = trend.", "Exact rhythm, limited I, filtered sensor.", "For simple things, on/off with hysteresis is perfectly fine."])}`,
  });
})();
