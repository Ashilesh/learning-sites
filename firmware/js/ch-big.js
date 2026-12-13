/* Part 6 · Big machines — pc-firmware, hidden-firmware, embedded-linux, open-firmware */
(function () {
  const { stage, eli5, flips, table, quiz, recap, term, comic, flow, sketch, steps, seq, dodont, lab, board, stepper, deeper, bars, cells, tabs } = FW;

  FW.add({
    id: "pc-firmware", part: "big", level: 3, minutes: 11,
    title: "BIOS & UEFI: waking up a PC",
    tag: "What happens between “click” and the Windows logo? Quite a lot of shouting.",
    html: () => `
    <div class="split">
      <div>
        <p>A PC is a big machine with a little problem: when it's switched on, it <b>doesn't know anything</b>. Not how much RAM it has, not what a disk is, not even how to show a picture.</p>
        <p>So there's a small flash chip on the mainboard with firmware inside. It used to be called <b>BIOS</b>; today it's <b>UEFI</b>. Its job: <span class="hl">wake up every part, check it, find an operating system, hand over the keys</span>.</p>
      </div>
      ${stage("pc-firmware", "Good morning, PC!", "press power")}
    </div>
    ${eli5(`<p>The <b>caretaker</b> of a school. She's there at six in the morning, switches on the light and the heating, checks that all doors open, and unlocks the classroom. Then the teacher comes (Windows, Linux, macOS) and the caretaker goes into the background. Without her, the teacher would be standing in the dark in front of a locked door.</p>`, "🏫")}
    <div class="block"><h3 class="block-title">⏱️ The first five seconds</h3>
      ${stepper({ title: "From click to desktop", code: `
        00.000  power button pressed
        00.100  embedded controller: voltages OK
        00.101  CPU jumps to the reset vector
        00.150  security processor checks the firmware
        00.300  RAM training
        01.800  find devices: PCIe, USB, disk, graphics
        02.500  picture on the screen, "press F2 for setup"
        02.700  boot manager: which disk?
        02.900  bootloader (signed?) -> kernel
        05.000  desktop`, lang: "text", steps: [
        { line: 2, note: "🔌 A <b>tiny helper chip</b> (the embedded controller) is always awake, even when the PC is “off”. It saw your finger and switches the voltages on in the right order." },
        { line: 3, note: "🏁 Like every little microcontroller ({{ch:boot}}): start at a fixed address, in the flash." },
        { line: 4, note: "🔏 A small security processor measures: is this firmware genuine? (Intel Boot Guard, AMD Platform Secure Boot)" },
        { line: 5, note: "🏋️ <b>The strangest part:</b> the CPU has no working RAM yet! It uses its cache as RAM and tries out timings for each wire until the memory answers without mistakes. The first time after installing new RAM this can take minutes." },
        { line: 6, note: "🔎 Roll call: who's there? Every device gets an address. Old name: <b>POST</b> (power-on self-test). Beeps or little lights tell you who's missing." },
        { line: 7, note: "🖥️ Now the graphics chip works, and the setup menu could be opened." },
        { line: 8, note: "📋 UEFI reads its list: first this disk, then USB, then network. It looks for a small FAT partition with a file such as <code>\\EFI\\BOOT\\BOOTX64.EFI</code>." },
        { line: 9, note: "🛡️ <b>Secure Boot</b>: only a signed bootloader may start. It loads the kernel and calls <code>ExitBootServices()</code>: “Thanks, I'll take over.”" },
        { line: 10, note: "👋 Firmware isn't gone: it left a table for the operating system (<b>ACPI</b>) with all the devices, fans, buttons and sleep modes." },
      ] })}
    </div>
    <div class="block"><h3 class="block-title">👴 BIOS vs 🧑 UEFI</h3>
      ${table(["", "👴 BIOS (1981)", "🧑 UEFI (since ~2005)"], [
        ["Looks like", "blue screen, arrow keys", "pictures, mouse, even network"],
        ["Starts in", "16-bit mode, like a PC from 1981", "64-bit"],
        ["Finds the system by", "reading the first 512 bytes of the disk (MBR)", "a real file on a real partition (GPT)"],
        ["Disks over 2 TB", { c: "no", t: "not for booting" }, { c: "yes", t: "yes" }],
        ["Checks signatures", { c: "no", t: "no" }, { c: "yes", t: "Secure Boot" }],
        ["Written in", "assembly, secret", "C, many share the open base <b>EDK II</b>"],
      ])}
      <p>People still say “BIOS” to both. That's fine, everyone knows what you mean. The current UEFI spec is 2.11; it has well over 2,000 pages.</p>
    </div>
    <div class="block"><h3 class="block-title">📰 2026: the keys expired</h3>
      ${comic([
        { e: "🔑2011", say: "I'll hold for 15 years!", t: "In 2011, Microsoft made the Secure Boot certificates that are in nearly every PC." },
        { e: "📅2026", say: "Oh. It's been 15 years.", t: "In June and October 2026 they expired, one after the other." },
        { e: "🔑2023", say: "Here are new ones.", t: "New certificates (2023) came by Windows update <b>and</b> by firmware updates from the makers." },
        { e: "💻😌", say: "I still start!", t: "PCs without new keys keep starting, but get <b>no more fixes</b> for the early boot part." },
      ])}
      <div class="note orange"><h4>💡 Lesson for your own gadget</h4><p>Every key and every certificate in your firmware has a birthday <b>and an expiry date</b>. Plan today how to exchange it in 15 years.</p></div>
    </div>
    <div class="block"><h3 class="block-title">🧩 Words you'll come across</h3>
      ${term([
        ["CMOS battery", "The coin cell on the board. Keeps the clock running and (formerly) the settings.", "var(--n-yellow)"],
        ["ACPI", "The table in which firmware tells the OS what hardware there is and how to sleep.", "var(--n-blue)"],
        ["SMM / SMI", "A secret basement: firmware code that can interrupt the OS at any time. Powerful, so a favourite target.", "var(--n-pink)"],
        ["TPM", "A small safe for keys. Remembers what was started (“measured boot”) and opens your disk only if nothing changed.", "var(--n-green)"],
        ["Capsule update", "The way Windows or Linux (<code>fwupd</code>) hand over a new UEFI. It's installed at the next start.", "var(--n-purple)"],
        ["coreboot", "Open, tiny and fast replacement. Runs in every Chromebook.", "var(--n-orange)"],
      ])}
    </div>
    ${quiz([
      { q: "Why does the firmware have to “train” the RAM?", opts: ["RAM is lazy", "The signals are so fast that the timing has to be found for each board and module", "To delete it"], ok: 1, why: "A few picoseconds decide. That's why new RAM makes the first start so slow." },
      { q: "Your PC beeps three times and stays black. Who's talking?", opts: ["Windows", "The firmware: POST found a problem, e.g. with RAM", "The fan"], ok: 1, why: "Without a picture, beeps and LEDs are all it has." },
      { q: "What does Secure Boot check?", opts: ["Your password", "The signature of the bootloader before starting it", "Whether the disk is full"], ok: 1, why: "More about this in {{ch:secure-boot}}." },
    ])}
    ${recap(["PC firmware wakes RAM, devices and screen, finds an OS and hands over.", "UEFI replaced BIOS: files instead of magic bytes, signatures instead of trust.", "ACPI is the list it leaves behind for the OS.", "Keys expire. Plan for it."])}`,
  });

  FW.add({
    id: "hidden-firmware", part: "big", level: 2, minutes: 9,
    title: "The secret computers",
    tag: "You think you own one laptop? It's about twenty computers in a trench coat.",
    html: () => `
    <div class="split">
      <div>
        <p>Open a laptop and count: not just the big CPU has firmware. The <b>SSD</b> has a small computer inside. So has the <b>keyboard</b>, the <b>touchpad</b>, the <b>camera</b>, the <b>battery</b>, the <b>Wi-Fi card</b>, even the <b>charger</b> and its cable.</p>
        <p>They all start at the same moment, and they all have their own firmware, updates and bugs. <span class="hl">Your operating system only ever talks to other computers.</span></p>
      </div>
      ${stage("hidden-firmware", "X-ray laptop", "tap a part")}
    </div>
    ${eli5(`<p>A ship looks like <b>one</b> thing from the beach. But on board there's a cook, an engineer, a navigator, a radio operator… Each one has a job of their own and their own little book of instructions. The captain only says: “Dinner at seven, please.”</p>`, "🚢")}
    <div class="block"><h3 class="block-title">🔬 Who does what in there?</h3>
      ${flips([
        { e: "💾", t: "SSD", c: "var(--n-blue)", s: "several CPU cores", back: "<p>Hides the strange habits of flash: wear levelling, bad blocks, tidying up at night. There were real SSDs that died after exactly 32,768 hours because of a <b>number overflow</b> in their firmware!</p>" },
        { e: "📶", t: "Wi-Fi / Bluetooth", c: "var(--n-green)", s: "ARM or RISC-V", back: "<p>Does the radio work in microseconds. The driver uploads its firmware anew at each start: that's the “linux-firmware” package.</p>" },
        { e: "⌨️", t: "Keyboard", c: "var(--n-yellow)", s: "8-bit or ARM", back: "<p>Scans the keys 1,000 times per second, debounces, sends them by USB ({{ch:radio-buses}}).</p>" },
        { e: "🌡️", t: "Embedded controller", c: "var(--n-orange)", s: "always awake", back: "<p>Power button, fan, lid, charging, keyboard light. Awake even when the laptop is “off”.</p>" },
        { e: "🧬", t: "Microcode", c: "var(--n-purple)", s: "inside the CPU!", back: "<p>Even the CPU has firmware: complicated instructions are small internal programs. Security holes such as Spectre were eased by updating it.</p>" },
        { e: "🕴️", t: "Management engine", c: "var(--n-red)", s: "Intel ME, AMD PSP", back: "<p>A computer in the computer. Starts first, can do a lot, and is hardly documented. That's why many people would like more openness here.</p>" },
        { e: "🔋", t: "Battery", c: "var(--n-pink)", s: "fuel gauge", back: "<p>Counts electrons in and out, learns how old the cells are, and switches off when it's dangerous.</p>" },
        { e: "🔌", t: "Charger & cable", c: "var(--n-teal)", s: "USB-C PD", back: "<p>They <b>negotiate</b>: “I can do 20 volts.” “OK, 20 volts, 5 amps, please.” A phone charger today has more computing power than the Apollo 11 computer.</p>" },
      ])}
    </div>
    <div class="block"><h3 class="block-title">🚗 And outside the laptop?</h3>
      ${bars([
        { label: "🪥 toothbrush", v: 7, text: "1", c: "var(--yellow)" },
        { label: "📱 phone", v: 22, text: "≈ 20", c: "var(--green)" },
        { label: "💻 laptop", v: 24, text: "≈ 15–25", c: "var(--blue)" },
        { label: "🚗 car", v: 96, text: "up to 100+", c: "var(--pink)" },
      ], "Roughly how many chips with firmware of their own")}
      <div class="grid g3">
        <div class="note blue"><h4>📞 Phone: the baseband</h4><p>The mobile radio is its own computer with its own operating system. Android or iOS ask it politely: “Please call Grandma.”</p></div>
        <div class="note pink"><h4>🚗 Car: ECUs</h4><p>Window, brake, engine, seat, airbag: each has its own little box on the CAN bus. New cars bundle them into a few big computers (“zones”).</p></div>
        <div class="note green"><h4>🖥️ Server: the BMC</h4><p>A small computer on the board that can switch the big one on, off and repair it, from anywhere. Open version: <b>OpenBMC</b>.</p></div>
      </div>
    </div>
    <div class="block"><h3 class="block-title">🧼 What that means for you</h3>
      ${dodont(["Update not only the OS, but also <b>firmware</b>: SSD, router, BIOS, headphones", "On Linux: <code>fwupdmgr update</code> does it for many parts at once", "Buy from makers who deliver updates for years", "Change the router's default password today"], ["Interrupt a firmware update", "Take firmware from strange download pages", "Forget devices you haven't touched for years: they have holes, too"])}
    </div>
    ${quiz([
      { q: "Your laptop is “off”. Which chip is still awake?", row: true, opts: ["None", "The embedded controller", "The big CPU"], ok: 1, why: "Somebody has to notice the power button." },
      { q: "What is CPU microcode?", opts: ["Very small source code", "Firmware inside the processor that carries out complicated instructions", "A secret password"], ok: 1, why: "It's loaded again at each start by UEFI or the OS." },
      { q: "Why does an SSD need firmware?", opts: ["To look modern", "To hide wear, bad blocks and block-wise erasing", "To play music"], ok: 1, why: "All the tricks from {{ch:storage}}, just much faster." },
    ])}
    ${recap(["A laptop is a team of about 20 computers, a car up to 100 and more.", "SSD, Wi-Fi, battery, keyboard, even the charger: all have firmware.", "Firmware has security holes, too: update it."])}`,
  });

  FW.add({
    id: "embedded-linux", part: "big", level: 3, minutes: 10,
    title: "Embedded Linux",
    tag: "When your gadget needs a camera, a database and a web page: bring the penguin.",
    html: () => `
    <div class="split">
      <div>
        <p>Router, TV, e-reader, cash desk, e-bike display, Mars helicopter: Linux is hiding in all of them. The moment you need a <b>network, files, a nice screen or a camera</b>, an MCU gets tight, and a chip with lots of RAM running <b>Linux</b> becomes the easy choice.</p>
        <p>But you don't install it from a USB stick. You <span class="hl">cook your own tiny Linux</span>, with only the ingredients your gadget really needs.</p>
      </div>
      ${stage("embedded-linux", "Russian dolls", "open the dolls")}
    </div>
    ${eli5(`<p>A big tour bus instead of a bicycle. More seats, a kitchen, a toilet, a driver. But it needs a minute to get going, drinks a lot more, and has to go to the garage for check-ups. For fetching rolls on Sunday, the bicycle wins.</p>`, "🚌")}
    <div class="block"><h3 class="block-title">🪆 One wakes the next</h3>
      ${flow([
        { e: "🧱", t: "Boot ROM", s: "burnt in", c: "var(--n-red)" },
        { e: "🪜", t: "SPL", s: "wakes the RAM", c: "var(--n-orange)" },
        { e: "⚓", t: "U-Boot", s: "bootloader", c: "var(--n-yellow)" },
        { e: "🐧", t: "Kernel", s: "+ device tree", c: "var(--n-blue)" },
        { e: "📂", t: "Root filesystem", s: "init, libraries", c: "var(--n-purple)" },
        { e: "🏮", t: "Your app", s: "finally!", c: "var(--n-green)" },
      ], "Each stage is bigger than the one before and loads the next one. The big brother of our bootloader.")}
    </div>
    <div class="block"><h3 class="block-title">🌳 Device tree: the list of parts</h3>
      <p>A PC can ask “who's there?” (ACPI, PCIe). A small board can't: an I²C sensor doesn't introduce itself. So you write down <b>what's connected where</b>. The same kernel then runs on hundreds of boards.</p>
      ${code({ lang: "dts", title: "lumi.dts" })`
        / {
            model = "Hazel's Lumi Deluxe";

            leds {
                compatible = "gpio-leds";
                nightlight {
                    gpios = <&gpio1 18 GPIO_ACTIVE_HIGH>;
                    linux,default-trigger = "heartbeat";
                };
            };
        };

        &i2c1 {
            status = "okay";
            light-sensor@23 {                 /* address 0x23 on the bus */
                compatible = "rohm,bh1750";   /* this picks the driver */
                reg = <0x23>;
            };
        };
      `}
      <p><code>compatible</code> is the key word: the kernel searches all its drivers for one that says “that's me!”. Zephyr uses the same idea for microcontrollers ({{ch:drivers}}).</p>
    </div>
    <div class="block"><h3 class="block-title">🍳 Cook your own Linux</h3>
      ${tabs([
        { label: "🥘 Buildroot", html: `<p>Simple and quick. One menu, tick what you want, wait an hour, get <b>one image</b> for the SD card. Great for small products.</p>${$sh`
          make raspberrypi4_64_defconfig
          make menuconfig       # tick: dropbear, python3, my-lumi-app
          make                  # → output/images/sdcard.img
        `}` },
        { label: "🍱 Yocto", html: `<p>The big kitchen: recipes in layers, thousands of packages, licences listed automatically, several products from one base. Steep to learn; the standard in industry.</p>${$sh`
          bitbake-layers add-layer ../meta-lumi
          bitbake lumi-image    # every part built from source, with its licence listed
        `}` },
        { label: "🥡 Ready-made", html: `<p>Raspberry Pi OS, Ubuntu Core, Armbian. Wonderful for the first prototype. For 10,000 devices you soon want: exactly the same image everywhere, read-only, with A/B updates.</p>` },
      ])}
    </div>
    <div class="block"><h3 class="block-title">🔐 Grown-up habits</h3>
      <div class="grid g2">
        <div class="note green"><h4>📕 Read-only system</h4><p>Mount the root filesystem read-only, data on a separate partition. Then a pulled plug can't break the system.</p></div>
        <div class="note blue"><h4>🅰️🅱️ Update the whole image</h4><p>Not <code>apt upgrade</code> on 10,000 devices! Use A/B images with <b>RAUC</b>, <b>SWUpdate</b> or <b>Mender</b>.</p></div>
        <div class="note pink"><h4>🧵 Exactly on time?</h4><p>The kernel has had <b>PREEMPT_RT</b> built in since version 6.12 (2024). For microseconds: put an MCU next to it. Many chips have both inside.</p></div>
        <div class="note orange"><h4>🩹 Look after it</h4><p>Linux + libraries = lots of security fixes. Choose an LTS kernel, and plan time for updates each month.</p></div>
      </div>
    </div>
    ${quiz([
      { q: "Why does a small board need a device tree?", opts: ["For decoration", "Because the chips on it can't introduce themselves", "To save trees"], ok: 1, why: "It tells the kernel what's connected to which pin and address." },
      { q: "What is U-Boot?", row: true, opts: ["A submarine game", "The usual bootloader for embedded Linux", "A shell"], ok: 1, why: "It can load the kernel from SD card, flash, USB or the network." },
      { q: "10,000 devices in the field. How do you update them?", opts: ["Log in by SSH and run apt", "Signed A/B images, staged", "Send USB sticks"], ok: 1, why: "All devices should be <b>identical</b>. Otherwise you'll have 10,000 different ones after a year." },
    ])}
    ${recap(["Linux when you need network, files, screen, camera.", "Boot ROM → SPL → U-Boot → kernel → root filesystem → app.", "The device tree lists the hardware.", "Buildroot or Yocto build one image. Read-only, A/B, signed."])}`,
  });

  FW.add({
    id: "open-firmware", part: "big", level: 2, minutes: 9,
    title: "Open firmware & peeking inside",
    tag: "Some firmware is a locked box. Other firmware comes with the screws, the plan and an invitation.",
    html: () => `
    <div class="split">
      <div>
        <p>You bought the router. Does it belong to you? If its firmware is <b>closed</b>, only the maker can change it, and when they stop, it gets old and leaky.</p>
        <p>With <b>open</b> firmware, thousands of people can read, repair and improve it. <span class="hl">Old devices get new lives</span>, and you can learn from real code that runs on millions of machines.</p>
      </div>
      ${stage("open-firmware", "The open box", "open it")}
    </div>
    ${eli5(`<p>Two cakes. One comes in a sealed box: you may eat it, but nobody tells you what's inside. The other one comes <b>with its recipe</b>. You can leave out the nuts, add cherries, and give your version to your friends. With the second one, you also learn to bake.</p>`, "🍰")}
    <div class="block"><h3 class="block-title">🌟 The hall of fame</h3>
      ${flips([
        { e: "📡", t: "OpenWrt", c: "var(--n-blue)", s: "routers", back: "<p>Turns over 1,000 router models into real little Linux machines. With updates, long after the maker has forgotten them.</p>" },
        { e: "⌨️", t: "QMK & ZMK", c: "var(--n-yellow)", s: "keyboards", back: "<p>Every key does what you want. A great first project: change, flash, try out in two minutes!</p>" },
        { e: "🖨️", t: "Marlin & Klipper", c: "var(--n-orange)", s: "3D printers", back: "<p>Real-time motion control you can read. Klipper moves the thinking to a Linux computer and only leaves the timing to the MCU.</p>" },
        { e: "🚁", t: "PX4, ArduPilot, Betaflight", c: "var(--n-pink)", s: "drones", back: "<p>PID, filters, sensor fusion, all of {{ch:control}} in real life.</p>" },
        { e: "💡", t: "Tasmota, ESPHome, WLED", c: "var(--n-green)", s: "smart home", back: "<p>Frees smart plugs and lamps from the maker's cloud. WLED makes LED strips dance. Very Lumi!</p>" },
        { e: "💻", t: "coreboot, EDK II, U-Boot", c: "var(--n-purple)", s: "computers", back: "<p>Open PC and board firmware. Chromebooks have coreboot inside.</p>" },
        { e: "🚲", t: "VESC", c: "var(--n-teal)", s: "motors", back: "<p>Open motor controller for skateboards, bikes and robots.</p>" },
        { e: "🛰️", t: "cFS, F Prime", c: "var(--n-red)", s: "space!", back: "<p>NASA's own flight software frameworks, on GitHub. F Prime flew on the Mars helicopter Ingenuity.</p>" },
      ])}
    </div>
    <div class="block"><h3 class="block-title">🔍 Peeking inside: reverse engineering</h3>
      <p>No source code? You can still find out a lot. It's detective work: security researchers do it to find holes, repairers to bring dead devices back.</p>
      ${steps([
        ["Get the image", "Download the update from the maker's page. Often that's all you need."],
        ["Is it packed or encrypted?", "Look at the <b>entropy</b>: pure noise everywhere = encrypted. Islands of order = files."],
        ["Look for words", "<code>strings</code> shows texts: error messages, versions, sometimes even passwords."],
        ["Unpack", "<code>binwalk</code> finds known files inside: a kernel, a file system, pictures."],
        ["Read the machine code", "<b>Ghidra</b> (free, made by the NSA!) translates it back into something like C."],
      ])}
      ${code({ lang: "sh", title: "peeking at an update file", out: "DECIMAL   DESCRIPTION\n0         uImage header, \"Linux-5.15\", ARM\n64        LZMA compressed data\n1835072   Squashfs filesystem, 412 files\n\nadmin:admin123        ← oh dear." })`
        binwalk router-update.bin
        strings -n 8 router-update.bin | grep -i admin
      `}
    </div>
    <div class="block"><h3 class="block-title">⚖️ Fair play</h3>
      ${dodont(["Only investigate devices that <b>belong to you</b> or for which you have permission", "Found a hole? Tell the maker first, and give them time (often 90 days): <b>coordinated disclosure</b>", "Keep a backup of the original firmware before flashing", "Respect the licence: whoever uses GPL code must give the source, too ({{ch:law}})"], ["Touch other people's devices or networks", "Change the firmware of medical devices, cars in traffic or smoke detectors for fun", "Flash “something similar”. Wrong model = brick"])}
      <p>Laws differ between countries. In many places, research and repair are allowed, but passing on copied firmware isn't.</p>
    </div>
    ${quiz([
      { q: "What's a great, safe way to start with open firmware?", opts: ["The neighbour's router", "Your own keyboard with QMK or an LED strip with WLED", "Your pacemaker"], ok: 1, why: "Quick, cheap, hard to break, and you see the result at once." },
      { q: "The entropy of an update file is high everywhere. What does that suggest?", opts: ["It's encrypted or compressed", "It's empty", "It's a text"], ok: 0, why: "It looks like noise: no patterns left." },
      { q: "You find a hole in a smart lock. What now?", opts: ["Post it at once", "Tell the maker, agree on a date, then publish", "Open doors with it"], ok: 1, why: "First the fix, then the story. Many makers even pay a reward." },
    ])}
    ${recap(["Open firmware lives longer, can be checked and is the best textbook.", "OpenWrt, QMK, Marlin, coreboot, ESPHome… pick one and look inside.", "binwalk, strings and Ghidra let you look into closed firmware.", "Only your own devices, report holes responsibly."])}`,
  });
})();
