/* Part 1 · Welcome — what-is, everywhere, layers, how-it-works, history, first-blink */
(function () {
  const { stage, eli5, flips, table, quiz, recap, term, comic, flow, sketch, steps, seq, dodont, lab, board, stepper, deeper, bars } = FW;

  FW.add({
    id: "what-is", part: "welcome", level: 1, minutes: 7,
    title: "What is firmware?",
    tag: "The little program that lives inside a thing and tells its parts what to do.",
    html: () => `
    <div class="split">
      <div>
        <p>Take any gadget apart: a toothbrush, a toy robot, a microwave. You'll find <b>parts</b>: a motor, some lights, a button, and one small black square with metal legs. That square is a <b>chip</b>, and inside it lives a program.</p>
        <p>That program is the <b>firmware</b>. It's <span class="hl">software that lives inside a device</span> and controls its parts directly. Nobody clicks an icon to start it. The power comes on, and it runs. Usually forever.</p>
        <p>Without it, the gadget is just plastic and metal. With it, the thing <b>wakes up</b>.</p>
      </div>
      ${stage("what-is", "Lumi, empty and alive", "press a button")}
    </div>
    ${eli5(`<p>Think of a puppet. The puppet has arms and legs (that's the <b>hardware</b>). But a puppet can't move on its own. Now imagine a <b>tiny puppeteer</b> who lives inside and pulls the strings: “Button pressed? Wave the arm!” That puppeteer is the firmware. Same puppet, new puppeteer, and suddenly it can dance.</p>`, "🎭")}
    <div class="block"><h3 class="block-title">🎬 Our story: a lamp called Lumi</h3>
      ${comic([
        { e: "🦔👦🌑", say: "It's too dark!", t: "Hazel's little brother can't sleep. She decides to <b>build him a night light</b>." },
        { e: "🔧🔋💡", say: "All connected!", t: "Battery, light, button, chip. She switches it on and… <b>nothing</b>." },
        { e: "🤖💤", say: "I have no orders.", t: "The chip is fine. It's just <b>empty</b>. Nobody told it what to do." },
        { e: "🦔⌨️", say: "if (dark) light on", t: "She writes a few lines, and sends them down the cable <b>into</b> the chip." },
        { e: "🏮✨", say: "Hello! I'm Lumi.", t: "Now the lamp glows, dims and listens to the button. <b>That's firmware.</b>" },
        { e: "📡🎁", say: "A new trick!", t: "Months later she sends better firmware through the air. Same lamp, <b>new skills</b>." },
      ])}
      <p>By the end of this book, Lumi will blink, feel, sleep, remember, repair herself and keep hackers out. The whole program is waiting in {{ch:project}}, and you'll understand every line.</p>
    </div>
    <div class="block"><h3 class="block-title">🦸 What can firmware do?</h3>
      ${flips([
        { e: "👀", t: "Feel", c: "var(--n-yellow)", back: "<p>Read buttons, temperature, light, movement, sound, fingerprints. A sensor only gives a <b>voltage</b> or a <b>number</b>. Firmware turns it into “somebody is at the door” ({{ch:gpio}}, {{ch:analog}}).</p>" },
        { e: "🧠", t: "Decide", c: "var(--n-blue)", back: "<p>If it's dark <b>and</b> somebody moves, switch on the light. But not at 3 pm. All the cleverness of a gadget is here ({{ch:state-machines}}).</p>" },
        { e: "💪", t: "Act", c: "var(--n-pink)", back: "<p>Turn motors, light LEDs, draw on a screen, open a valve, fire an airbag in <b>15 thousandths</b> of a second ({{ch:interrupts}}).</p>" },
        { e: "💬", t: "Talk", c: "var(--n-green)", back: "<p>To the chip next door over two wires, to your phone over Bluetooth, to the internet over Wi-Fi ({{ch:uart}}, {{ch:radio-buses}}).</p>" },
        { e: "🛌", t: "Save power", c: "var(--n-purple)", back: "<p>Sleep 99.9 % of the time, so a coin battery lasts for <b>years</b> ({{ch:power}}).</p>" },
        { e: "🛡️", t: "Protect", c: "var(--n-orange)", back: "<p>Stop the motor when it jams, refuse a fake update, restart when something hangs ({{ch:watchdog}}, {{ch:secure-boot}}).</p>" },
      ])}
    </div>
    <div class="block"><h3 class="block-title">👀 What does it look like?</h3>
      <p>Most firmware is written in a language called <b>C</b>. This is a real, complete program. You can probably guess what it does:</p>
      ${$c`
        int main(void)
        {
            while (1) {                    // again and again, forever
                if (button_pressed(BTN_A))
                    led_on(0);
                else
                    led_off(0);
            }
        }
      `}
      <p>Look at <code>while (1)</code>: it means “<b>forever</b>”. A normal program ends when its job is done. Firmware has no “done”. A fridge is never finished being a fridge.</p>
    </div>
    <div class="block"><h3 class="block-title">🔤 Why “firm”?</h3>
      ${flow([{ e: "🔨", t: "Hardware", s: "hard to change: you need a screwdriver", c: "var(--n-orange)" }, { e: "🧱", t: "Firmware", s: "in the middle: changed rarely, with care", c: "var(--n-teal)", a: "softer" }, { e: "☁️", t: "Software", s: "easy to change: apps update every week", c: "var(--n-blue)", a: "softer" }], "Hard… firm… soft. It's a joke that became a word, in 1967.")}
    </div>
    ${quiz([
      { q: "What is firmware?", opts: ["The metal case of a gadget", "A program stored inside a device that controls its parts", "An app you download on your phone"], ok: 1, why: "It's software, but it lives <b>inside</b> the device and talks to the hardware directly." },
      { q: "Why does firmware usually contain an endless loop?", opts: ["Because the programmer forgot to stop it", "Because the device has to keep working as long as it has power", "Because loops are faster"], ok: 1, why: "When the program ends, the device has nothing left to do. So it never ends." },
      { q: "Hazel's lamp has good parts but does nothing. What is missing?", opts: ["Firmware in the chip", "A bigger battery", "The internet"], ok: 0, why: "The chip is empty. It needs instructions." },
    ])}
    ${recap(["Firmware is the program inside a device that makes its parts do something useful.", "It starts by itself with the power and normally runs forever.", "It feels, decides, acts, talks, saves power and protects.", "Hard, firm, soft: it sits between the metal and the apps."])}`,
  });

  FW.add({
    id: "everywhere", part: "welcome", level: 1, minutes: 6,
    title: "Firmware is everywhere",
    tag: "You touched about twenty tiny computers today. Let's find them.",
    html: () => `
    <div class="split">
      <div>
        <p>Ask people how many computers they own and they say “two”. Then you start looking. The kettle that stops at 80 °C. The key that opens the car. The battery pack. The charger. <b>The cable</b>, sometimes!</p>
        <p>Nearly everything with a battery or a plug has a chip, and <span class="hl">every one of those chips runs firmware</span>. The world buys roughly <b>30 billion</b> microcontrollers a year. That's about four for every person, every year.</p>
      </div>
      ${stage("everywhere", "Find the hidden chips", "tap the things in the house")}
    </div>
    ${eli5(`<p>Firmware is like <b>ants</b>. You don't notice them, they're tiny, and there are more of them than of anybody else. And if they all stopped working at once, you'd notice <i>very</i> quickly: no lights, no water, no train, no toast.</p>`, "🐜")}
    <div class="block"><h3 class="block-title">🏠 A day with firmware</h3>
      ${table(["When", "The thing", "What its firmware does"], [
        ["☀️ 7:00", "⏰ alarm clock, toothbrush", "counts time, drives the motor, pauses every 30 seconds"],
        ["🥣 7:30", "☕ coffee machine, kettle, fridge", "keeps the temperature, watches the water, beeps"],
        ["🚗 8:00", "🚗 the car", "engine, brakes, airbags, windows, locks: <b>50 to 150</b> little computers"],
        ["🏫 10:00", "💳 card, 🖨️ printer, 📽️ projector", "proves who you are, pushes paper, moves motors"],
        ["🏥 14:00", "🩺 thermometer, ❤️ pacemaker, 💉 insulin pump", "measures, decides and acts. Here a bug can hurt ({{ch:safety}})"],
        ["🎮 17:00", "🎮 controller, 🎧 headphones, ⌨️ keyboard", "reads keys 1,000 times a second, cancels noise, talks Bluetooth"],
        ["🌙 21:00", "💡 lamp, 🌡️ heating, 🚪 door lock", "listens to your phone, saves energy, keeps the door shut"],
      ])}
    </div>
    <div class="block"><h3 class="block-title">🔎 Guess: is there a chip in it?</h3>
      ${quiz([
        { q: "🪥 An electric toothbrush", row: true, opts: ["Yes", "No"], ok: 0, why: "Motor, timer, battery charging, a pressure sensor. A classic tiny microcontroller." },
        { q: "🔦 A 2-euro torch with one switch", row: true, opts: ["Yes", "No"], ok: 1, why: "Battery, switch, lamp. No decisions to make, so no firmware. (A torch with five blinking modes does have one!)" },
        { q: "🔌 A USB-C charging plug", row: true, opts: ["Yes", "No"], ok: 0, why: "It negotiates with the phone: “I can give 5, 9 or 20 volts. What would you like?” That talk is firmware." },
        { q: "💾 An SD card", row: true, opts: ["Yes", "No"], ok: 0, why: "Surprise! A small processor inside hides the broken spots of the memory ({{ch:hidden-firmware}})." },
        { q: "🥄 A spoon", row: true, opts: ["Yes", "No"], ok: 1, why: "Not yet…" },
      ], { title: false, numbered: false })}
    </div>
    <div class="block"><h3 class="block-title">📏 From breadcrumb to rocket</h3>
      ${bars([
        { label: "🎵 Birthday card", v: 6, text: "~4 KB", c: "var(--yellow)" },
        { label: "🪥 Toothbrush", v: 14, text: "~16 KB", c: "var(--lime)" },
        { label: "⌨️ Keyboard", v: 22, text: "~64 KB", c: "var(--green)" },
        { label: "💡 Smart bulb", v: 42, text: "~1 MB", c: "var(--teal)" },
        { label: "💻 PC firmware", v: 60, text: "~32 MB", c: "var(--blue)" },
        { label: "📶 Wi-Fi router", v: 72, text: "~128 MB", c: "var(--purple)" },
        { label: "🚗 Whole car", v: 98, text: "100 million lines of code", c: "var(--pink)" },
      ], "Typical sizes, not to scale. The smallest chips have less memory than this one sentence needs as a photo.")}
      <p>The computer that flew Apollo 11 to the Moon had about <b>72 KB</b> of fixed memory and 4 KB of RAM. Your washing machine is probably better equipped.</p>
    </div>
    ${recap(["Anything with a plug or battery that makes a <b>decision</b> has firmware.", "Cars have dozens to over a hundred chips. Even SD cards and chargers have one.", "Sizes go from a few kilobytes to hundreds of megabytes."])}`,
  });

  FW.add({
    id: "layers", part: "welcome", level: 1, minutes: 7,
    title: "Hardware, firmware, software",
    tag: "A layered cake. Every layer only talks to its neighbours.",
    html: () => `
    <div class="split">
      <div>
        <p>When you tap “play” on your phone, your tap travels <b>down</b> through several layers until some electrons move, and then back <b>up</b> again.</p>
        <p>At the bottom: <b>hardware</b>, things you can drop on your foot. On top of it: <b>firmware</b>, which knows every wire by name. Above that, on big computers: an <b>operating system</b>. And on the very top: <b>apps</b>.</p>
        <p>Small gadgets skip the middle. In a toothbrush, <span class="hl">the firmware is everything</span>.</p>
      </div>
      ${stage("layers", "The cake", "send a tap down")}
    </div>
    ${eli5(`<p>A restaurant! The <b>guest</b> (you) talks to the <b>waiter</b> (the app). The waiter talks to the <b>kitchen chief</b> (the operating system). The chief talks to the <b>cook</b> (the firmware). And only the cook touches the <b>stove</b> (the hardware). If the cook is asleep, nobody eats, however friendly the waiter is.</p>`, "👩‍🍳")}
    <div class="block"><h3 class="block-title">⚖️ Side by side</h3>
      ${table(["", "🔨 Hardware", "🧱 Firmware", "☁️ App software"], [
        ["What is it?", "metal, plastic, silicon", "a program inside the device", "a program on top of an operating system"],
        ["Example", "the motor, the chip", "“turn the motor 3 times”", "the app with the picture of a motor"],
        ["Where does it live?", "on your desk", "in <b>flash memory</b> in the chip", "on a disk, loaded into RAM"],
        ["Changing it", { c: "no", t: "new parts" }, { c: "mid", t: "an update, with care" }, { c: "yes", t: "any day" }],
        ["If it's broken", "repair or replace", "may be a <b>brick</b> until somebody rescues it", "reinstall it"],
        ["Memory it gets", "none", "kilobytes", "gigabytes"],
        ["Who wrote it?", "electronics engineers", "firmware engineers (soon: you)", "app developers"],
      ])}
    </div>
    <div class="block"><h3 class="block-title">🤔 Cousins that get mixed up</h3>
      ${term([
        ["Embedded software", "Nearly a synonym for firmware: the software of a device that isn't “a computer”.", "var(--n-yellow)"],
        ["Driver", "A piece that teaches an operating system (or your firmware) to use <b>one</b> part ({{ch:drivers}}).", "var(--n-pink)"],
        ["BIOS / UEFI", "The firmware of a PC: wakes the parts up, then starts Windows or Linux ({{ch:pc-firmware}}).", "var(--n-blue)"],
        ["Bootloader", "A tiny firmware that starts (and updates) the real one ({{ch:bootloader}}).", "var(--n-green)"],
        ["Operating system", "Manages many programs at once. Small gadgets have none, or a mini one called RTOS ({{ch:rtos}}).", "var(--n-purple)"],
        ["Microcode", "Firmware <b>inside</b> a big processor, below everything else ({{ch:hidden-firmware}}).", "var(--n-orange)"],
      ])}
    </div>
    <div class="block"><h3 class="block-title">👣 One tap, all the way down</h3>
      ${seq({ title: "You tap “light on” in the app", actors: [{ e: "📱", n: "App", c: "var(--n-blue)" }, { e: "🐧", n: "Phone OS", c: "var(--n-purple)" }, { e: "🧱", n: "Lamp firmware", c: "var(--n-teal)" }, { e: "💡", n: "Hardware", c: "var(--n-orange)" }], steps: [
        { f: 0, t: 1, l: "send “on”", n: "The app has no idea how a radio works. It asks the operating system politely." },
        { f: 1, t: 2, l: "radio packet", n: "The phone's OS uses its Bluetooth driver (and the Bluetooth chip's own firmware!). The message flies through the room." },
        { at: 2, l: "check it", n: "Lumi's firmware wakes up: Is this really for me? Is the sender allowed? Is the value sensible?" },
        { f: 2, t: 3, l: "pin 5 = 1", n: "One bit changes in one register. That is the moment where software becomes electricity ({{ch:registers}})." },
        { at: 3, l: "✨ light!", n: "3.3 volts appear on a metal leg, current flows, and the LED glows." },
        { f: 2, t: 0, l: "“I'm on”", n: "And a short answer goes back up, so the app can show a yellow lamp." },
      ] })}
    </div>
    ${quiz([
      { q: "Which layer touches the hardware directly?", opts: ["The app", "The firmware", "The website"], ok: 1, why: "Firmware is the only layer that knows “LED = pin 5”." },
      { q: "What does “bricked” mean?", opts: ["The firmware is broken, so the device is as useful as a brick", "The case is made of stone", "It's waterproof"], ok: 0, why: "No working firmware = no life. Good designs always keep a way back ({{ch:ota}})." },
    ])}
    ${recap(["Hardware can be touched, firmware wakes it up, apps sit on top.", "Every layer only talks to its neighbours, which keeps things simple.", "In small gadgets there's no operating system: firmware is all there is."])}`,
  });

  FW.add({
    id: "how-it-works", part: "welcome", level: 1, minutes: 8,
    title: "How it works, in one picture",
    tag: "Wake up. Get ready. Then: feel, think, act, again and again and again.",
    html: () => `
    <div class="split">
      <div>
        <p>All firmware in the world, from birthday cards to Mars rovers, has the same shape:</p>
        <p><b>1. Wake up.</b> Power arrives. The chip starts at a fixed place in its memory.<br><b>2. Set up.</b> “This pin is a light, that pin is a button.”<br><b>3. Loop.</b> <span class="hl">Feel → think → act</span>, forever.</p>
        <p>The loop of a small chip can go round <b>hundreds of thousands of times a second</b>. That's why it feels like magic: it's simply very, very quick.</p>
      </div>
      ${stage("how-it-works", "Feel, think, act", "press a button")}
    </div>
    ${eli5(`<p>You're the goalkeeper. <b>Feel:</b> where's the ball? <b>Think:</b> is it coming at me? <b>Act:</b> jump! Then you look again. And again. You never say “I looked at the ball once this morning, that's enough”. Firmware is a goalkeeper that looks 100,000 times a second.</p>`, "🥅")}
    <div class="block"><h3 class="block-title">🗺️ The big picture</h3>
      ${sketch(820, 340, `
        <rect x="255" y="60" width="300" height="190" rx="16" class="f-teal ink"/><text x="405" y="50" text-anchor="middle" class="big">the chip</text>
        ${[0, 1, 2, 3, 4].map((i) => `<rect x="${285 + i * 54}" y="250" width="22" height="20" class="f-card thin"/>`).join("")}
        <rect x="280" y="85" width="110" height="60" rx="10" class="f-yellow ink"/><text x="335" y="112" text-anchor="middle" class="on-n">📚 flash</text><text x="335" y="133" text-anchor="middle" class="on-n small">the program</text>
        <rect x="420" y="85" width="110" height="60" rx="10" class="f-pink ink"/><text x="475" y="112" text-anchor="middle" class="on-n">🧠 CPU</text><text x="475" y="133" text-anchor="middle" class="on-n small">does the steps</text>
        <rect x="280" y="175" width="110" height="60" rx="10" class="f-blue ink"/><text x="335" y="202" text-anchor="middle" class="on-n">📝 RAM</text><text x="335" y="223" text-anchor="middle" class="on-n small">scribble pad</text>
        <rect x="420" y="175" width="110" height="60" rx="10" class="f-green ink"/><text x="475" y="202" text-anchor="middle" class="on-n">🎛️ pins</text><text x="475" y="223" text-anchor="middle" class="on-n small">and helpers</text>
        <path d="M392 115 H416" class="ink" marker-end="url(#arr)"/><path d="M475 147 V171" class="ink" marker-start="url(#arr)" marker-end="url(#arr)"/><path d="M425 150 L385 173" class="ink" marker-start="url(#arr)" marker-end="url(#arr)"/>
        <text x="95" y="90" text-anchor="middle" font-size="34">🌡️ 🔘</text><text x="95" y="125" text-anchor="middle">feel (inputs)</text><path d="M165 105 C210 105 205 205 248 205" class="ink s-accent" marker-end="url(#arrA)"/>
        <text x="715" y="90" text-anchor="middle" font-size="34">💡 ⚙️</text><text x="715" y="125" text-anchor="middle">act (outputs)</text><path d="M560 205 C605 205 600 105 648 105" class="ink s-accent" marker-end="url(#arrA)"/>
        <text x="95" y="235" text-anchor="middle" font-size="34">🦔💻</text><text x="95" y="270" text-anchor="middle">you, once</text><path d="M160 235 C200 235 200 115 274 115" class="dash" marker-end="url(#arr)"/><text x="190" y="182" class="small">the cable</text>
        <text x="715" y="235" text-anchor="middle" font-size="34">🔋</text><text x="715" y="270" text-anchor="middle">power = go!</text><path d="M675 232 H560" class="dash" marker-end="url(#arr)"/>
        <text x="405" y="315" text-anchor="middle">🫀 a clock ticks millions of times a second, and every tick is one tiny step</text>`, "You'll open every one of these boxes in Part 2.")}
    </div>
    <div class="block"><h3 class="block-title">👣 The shape of every firmware</h3>
      ${stepper({ title: "Setup once, then loop forever", code: `
        int main(void)
        {
            // --- set up: once ---
            pin_is_output(LED);
            pin_is_input(BUTTON);

            // --- loop: forever ---
            while (1) {
                bool pressed = read(BUTTON);   // feel
                bool light   = pressed;        // think
                write(LED, light);             // act
            }
        }`, steps: [
        { line: 1, note: "⚡ Power! After a few chores ({{ch:boot}}), Chip arrives at a function called <code>main</code>. That's <b>your</b> front door." },
        { lines: [4, 5], note: "🪛 <b>Setup.</b> A pin doesn't know whether it's an ear or a mouth. You have to say it, once." },
        { line: 8, note: "🔁 <code>while (1)</code>: from here on we go in circles until the battery is empty." },
        { line: 9, note: "👀 <b>Feel.</b> Is the button down right now? The answer is one bit: yes or no." },
        { line: 10, note: "🧠 <b>Think.</b> Very easy here. In a real product, this one line grows to 50,000." },
        { line: 11, note: "💪 <b>Act.</b> Electricity goes to the light, or not." },
        { line: 12, note: "↩️ Back up to the top. That took about <b>a millionth of a second</b>. Next round!" },
      ] })}
    </div>
    <div class="block"><h3 class="block-title">🎯 Same shape, different costumes</h3>
      ${table(["Gadget", "👀 Feel", "🧠 Think", "💪 Act"], [
        ["🌡️ Heating", "it's 18.5 °C", "that's below 21", "open the valve"],
        ["🚗 Airbag", "very sudden stop!", "a crash, not a pothole", "fire within 15 ms"],
        ["🐁 Mouse", "the picture under me moved", "3 steps left, 1 up", "tell the PC"],
        ["🚁 Drone", "tilting left by 2°", "lean right, gently", "left motors faster, <b>500× a second</b>"],
        ["🏮 Lumi", "dark, and somebody touched me", "glow time", "fade up to 60 %"],
      ])}
    </div>
    ${quiz([
      { q: "In which order does firmware live its life?", opts: ["Loop, set up, wake up", "Wake up, set up, loop forever", "Set up, loop once, switch off"], ok: 1, why: "Set up happens once. The loop never ends." },
      { q: "Where is the program kept while the power is off?", opts: ["In flash memory", "In RAM", "In the battery"], ok: 0, why: "Flash remembers without power. RAM forgets everything ({{ch:memory}})." },
    ])}
    ${recap(["Wake up → set up → loop: feel, think, act.", "The program sits in flash, the CPU works through it, RAM is the scribble pad, pins are ears and hands.", "It feels instant because the loop runs thousands of times a second."])}`,
  });

  FW.add({
    id: "history", part: "welcome", level: 1, minutes: 6,
    title: "From wires to over-the-air",
    tag: "Once you changed a program with a soldering iron. Now it flies in while you sleep.",
    html: () => `
    <div class="split">
      <div>
        <p>The first machines had their program <b>built in</b>: gears, then wires. A new trick meant a new machine. The whole history of firmware is one wish: <span class="hl">change what a thing does without rebuilding it</span>.</p>
        <p>Every invention below made that a bit easier, and the last one made it a bit dangerous, because now anybody on the internet might try it ({{ch:security}}).</p>
      </div>
      ${stage("history", "The memory road", "press a button")}
    </div>
    <div class="block"><h3 class="block-title">🕰️ The timeline</h3>
      <div class="timeline">
        <div><b>1801 · The punched-card loom 🧵</b><p>Cards with holes tell a weaving machine the pattern. Swap the cards, get a new pattern. A program, without electricity!</p></div>
        <div><b>1967 · The word “firmware” 🔤</b><p>Ascher Opler invents it in an article, for the code <i>inside</i> a processor that sits between hardware and software.</p></div>
        <div><b>1969 · Rope memory 🚀</b><p>The Apollo computer's program is literally <b>woven</b>: a wire through a ring is a 1, around it a 0. A bug fix took weeks and a needle.</p></div>
        <div><b>1971 · The EPROM ☀️</b><p>A chip with a little window. Put it under ultraviolet light for 20 minutes and it forgets. Then write it again.</p></div>
        <div><b>1976 · A computer on one chip 🧩</b><p>Intel's 8048, then the famous 8051 (1980): CPU, memory and pins in one package. The microcontroller spreads into keyboards and toys.</p></div>
        <div><b>1984 · Flash memory ⚡</b><p>Fujio Masuoka at Toshiba presents a memory that is erased electrically, whole blocks at once, “like a camera flash”.</p></div>
        <div><b>1990s · Updates at home 💾</b><p>Microcontrollers and PCs get flash. You can now repair (or ruin) your computer's BIOS from a floppy disk.</p></div>
        <div><b>2005 · Arduino 🧑‍🎨</b><p>An Italian design school wants artists to use chips. A cheap board plus friendly code: millions of people start blinking lights.</p></div>
        <div><b>2010s · Over the air 📡</b><p>Phones, lamps, then cars get new firmware by radio, overnight. In 2016 the Mirai worm shows the other side: hundreds of thousands of cameras with default passwords, hijacked.</p></div>
        <div><b>2020s · Open cores, safe languages, laws 🦀⚖️</b><p>RISC-V chips, Rust in firmware, small AI models in sensors, and laws that <b>demand</b> security updates ({{ch:law}}).</p></div>
      </div>
    </div>
    <div class="block"><h3 class="block-title">🧵 Where the program lived</h3>
      ${flow([{ e: "🧵", t: "Wires & rope", s: "change: weeks", c: "var(--n-orange)" }, { e: "🧱", t: "Mask ROM", s: "change: a new chip", c: "var(--n-red)" }, { e: "☀️", t: "EPROM", s: "change: 20 min of UV", c: "var(--n-yellow)" }, { e: "⚡", t: "Flash", s: "change: seconds, by cable", c: "var(--n-green)" }, { e: "📡", t: "Flash + radio", s: "change: overnight, from anywhere", c: "var(--n-blue)" }])}
    </div>
    ${eli5(`<p>First, a toy could only play the one song that was <b>scratched into it</b>. Then you could swap the record. Then you could record over the tape. And now the toy downloads a new song at night. Same toy!</p>`, "🎵")}
    ${quiz([{ q: "Why is it called flash memory?", opts: ["It's very bright", "A whole block is erased at once, like a camera flash", "It was invented by a photographer"], ok: 1, why: "That detail still matters today: you can't erase a single byte, only a whole block ({{ch:storage}})." }])}
    ${recap(["Programs moved from gears and wires to rope, ROM, EPROM and flash.", "Flash made updates easy; radios made them happen by themselves.", "Easier updates also mean more responsibility."])}`,
  });

  FW.add({
    id: "first-blink", part: "welcome", level: 1, minutes: 10,
    title: "Your first firmware: blink",
    tag: "Every firmware engineer on Earth started with a blinking light. Your turn!",
    html: () => `
    <div class="split">
      <div>
        <p>App programmers say hello with the words “Hello, world!”. A chip has no screen, so we say hello with a <b>light</b>. If it blinks, you know that everything works: power, chip, tools, cable and code.</p>
        <p>An <b>LED</b> is a tiny lamp on a pin. Write a <b>1</b> to the pin and it glows. Write a <b>0</b> and it's dark. Do that again and again and you have a <span class="hl">heartbeat</span>.</p>
      </div>
      ${stage("first-blink", "One pin, one light", "press a button")}
    </div>
    <div class="block"><h3 class="block-title">🔌 Try it for real (well, nearly)</h3>
      <p>Below is a pretend board. But the C code is <b>really</b> compiled into machine instructions, and a <b>simulated chip</b> really executes them, one after the other. You can't break anything, so change whatever you like!</p>
      ${board("blink", "Blink!", "Press ⚡ Flash & run. Then change a number and press it again.", { pick: ["blink", "chaser"] })}
      <div class="grid g3">
        <div class="note"><h4>🎯 Mission 1</h4><p>Make it blink <b>five times faster</b>. Which numbers do you change?</p></div>
        <div class="note pink"><h4>🎯 Mission 2</h4><p>Use LED <b>6</b> instead of LED 0. Then blink two LEDs in turn, like a police car.</p></div>
        <div class="note blue"><h4>🎯 Mission 3</h4><p>Blink <b>SOS</b>: three short, three long, three short, pause.</p></div>
      </div>
    </div>
    <div class="block"><h3 class="block-title">🔍 Line by line</h3>
      ${stepper({ title: "What does Chip do?", code: `
        int main(void)
        {
            while (1) {
                led_on(0);
                delay_ms(500);
                led_off(0);
                delay_ms(500);
            }
        }`, steps: [
        { line: 1, note: "🚪 The front door. After power-on, Chip ends up here." },
        { line: 3, note: "♾️ “As long as 1 is true.” 1 is always true. So: forever." },
        { line: 4, note: "💡 Pin 0 goes to 3.3 volts. Current flows through the LED, and it glows." },
        { line: 5, note: "⏳ 500 milliseconds = half a second. Chip could do <b>millions</b> of things now, but this line makes it twiddle its thumbs. We'll do better in {{ch:super-loop}}." },
        { line: 6, note: "🌑 Pin 0 goes to 0 volts. Dark." },
        { line: 7, note: "⏳ Why wait again? <b>Try it without!</b> The LED would be off for a microsecond only, and your eye would see a light that's always on." },
        { line: 8, note: "↩️ Back to the top. On, off, on, off… that's the whole program." },
      ] })}
    </div>
    <div class="block"><h3 class="block-title">🛠️ From keyboard to light</h3>
      ${flow([{ e: "⌨️", t: "Write", s: "text in C", c: "var(--n-yellow)" }, { e: "🏭", t: "Compile", s: "text → numbers", c: "var(--n-pink)" }, { e: "⚡", t: "Flash", s: "numbers → chip", c: "var(--n-orange)" }, { e: "🤖", t: "Run", s: "the chip starts", c: "var(--n-green)" }, { e: "👀", t: "Look", s: "does it blink?", c: "var(--n-blue)" }], "You'll walk round this circle thousands of times. Details in the toolchain and flashing chapters.")}
    </div>
    <div class="block"><h3 class="block-title">🧰 Want a real board?</h3>
      ${table(["Board", "Good for", "Costs about"], [
        ["🟢 Arduino Uno", "the gentlest start, huge community, 5 volt parts", "€ 10–28"],
        ["🍓 Raspberry Pi Pico / Pico 2", "fun and cheap, drag-and-drop flashing, C or Python", "€ 5–8"],
        ["📶 ESP32", "Wi-Fi and Bluetooth built in: smart-home things", "€ 5–12"],
        ["💙 STM32 Nucleo", "how it's done in companies: built-in debugger", "€ 15–25"],
        ["🎒 BBC micro:bit", "kids: LEDs, buttons, sensors already on it, block coding", "€ 18"],
      ])}
      <p class="muted">No money, no problem: the playground ({{ch:playground}}) and free online simulators like Wokwi can take you surprisingly far.</p>
      ${deeper([["🔌 IoT Sketchbook: circuits & sensors", "../IOT/index.html"]])}
    </div>
    ${quiz([
      { q: "You delete both <code>delay_ms</code> lines. What do you see?", opts: ["The LED blinks super fast and looks always on, a bit dimmer", "The chip explodes", "Nothing, it's a compile error"], ok: 0, why: "It switches hundreds of thousands of times a second. Your eye only sees the average. That trick has a name: PWM ({{ch:analog}})." },
      { q: "The LED on a new board doesn't blink. What's the smartest first step?", opts: ["Rewrite everything", "Check the simple things: power, cable, right pin, really flashed?", "Buy a new board"], ok: 1, why: "Nine out of ten times it's the cable or the wrong pin. Firmware people learn to suspect everything, simple things first." },
    ])}
    ${recap(["Blink is the “hello world” of firmware: it proves that the whole chain works.", "1 = light on, 0 = off, and the waiting makes it visible.", "Write → compile → flash → run → look. Repeat."])}`,
  });
})();
