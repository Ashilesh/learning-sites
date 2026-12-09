/* Part 1 · Welcome — chapters 1-3 */
(function () {
  const { stage, eli5, flips, tabs, table, quiz, recap, checklist, bars } = RS;

  /* ================= 1. What is Rust? ================= */
  RS.add({
    id: "what-is-rust", part: "welcome", num: 1, level: 1, minutes: 10,
    title: "What is Rust?",
    tag: "A language for telling computers what to do: fast like a race car, safe like a seat belt.",
    html: () => `
    <div class="split">
      ${stage("what", "Ferris and the things Rust builds")}
      <div>
        <p>A <b>programming language</b> is a way of writing instructions for a computer. Computers are super fast, but they do <i>exactly</i> what you say, even when what you said was silly.</p>
        <p><b>Rust</b> is one of those languages. It was made so you can write programs that are:</p>
        <ul>
          <li>⚡ <b>Fast</b>: as quick as C and C++, the languages operating systems and games are written in.</li>
          <li>🛡️ <b>Safe</b>: a whole class of crashes and security holes simply <i>can't compile</i>.</li>
          <li>🤝 <b>Friendly</b>: great error messages, one standard tool (Cargo) for everything, and a kind community.</li>
        </ul>
        ${eli5(`<p>A computer is a robot chef that cooks <b>billions of steps per second</b> but never thinks. Most languages let you hand it any recipe, even one that says “pour the soup into a bowl you already threw away”. Rust has a <b>very careful kitchen inspector</b> (the compiler) that reads your whole recipe <b>before</b> cooking and says “nope, that bowl is gone!”</p>`)}
      </div>
    </div>

    <div class="block">
      <h3 class="block-title">👋 Your first Rust program</h3>
      <p>Every Rust program starts at a function called <code>main</code>. Press <b>▶ Run it</b> to run it in the official Rust Playground, right in your browser.</p>
      ${code({ title: "main.rs", run: true, out: "Hello, world! 🦀" })`
        fn main() {
            println!("Hello, world! 🦀");
        }`}
      <p>Tap each card to see what every piece means:</p>
      ${flips([
        { e: "🔧", t: "fn", c: "var(--n-orange)", back: "<p><b>fn</b> is short for <b>function</b>: a named bundle of steps. “Here comes a recipe called…”</p>" },
        { e: "🚪", t: "main", c: "var(--n-yellow)", back: "<p><b>main</b> is the front door. When you start the program, Rust walks in here first.</p>" },
        { e: "📣", t: "println!", c: "var(--n-pink)", back: "<p>Prints a line of text. The <b>!</b> means it's a <b>macro</b> (code that writes code). You'll meet macros in {{ch:macros}}.</p>" },
        { e: "🧱", t: "{ }", c: "var(--n-blue)", back: "<p>Curly braces wrap a <b>block</b>: the body of the function. Everything inside belongs to <code>main</code>.</p>" },
        { e: "💬", t: "\"…\"", c: "var(--n-green)", back: "<p>Text in double quotes is a <b>string</b>. Rust strings are UTF-8, so emoji 🦀 and every language work.</p>" },
        { e: "🔚", t: ";", c: "var(--n-purple)", back: "<p>A semicolon ends a <b>statement</b>, like a full stop ends a sentence. (Leaving it off sometimes means “this is the answer”, see {{ch:control-flow}}.)</p>" },
      ])}
    </div>

    <div class="block">
      <h3 class="block-title">✏️ How your code becomes a running program</h3>
      <figure class="sketch-box scroll-x">
        <svg class="sketch" viewBox="0 0 900 250" role="img" aria-label="main.rs goes into the compiler, which checks it and produces a program file that the computer runs directly">
          <g class="rough">
            <rect x="20" y="70" width="170" height="110" rx="12" class="ink f-yellow"/>
            <rect x="310" y="40" width="250" height="170" rx="20" class="ink f-orange"/>
            <rect x="690" y="70" width="190" height="110" rx="12" class="ink f-green"/>
          </g>
          <text x="105" y="115" text-anchor="middle" class="big on-n">main.rs</text>
          <text x="105" y="150" text-anchor="middle" class="small on-n">text you write</text>
          <text x="435" y="90" text-anchor="middle" class="big on-n">rustc 🦀</text>
          <text x="435" y="125" text-anchor="middle" class="small on-n">1. checks types &amp; ownership</text>
          <text x="435" y="150" text-anchor="middle" class="small on-n">2. optimises</text>
          <text x="435" y="175" text-anchor="middle" class="small on-n">3. writes machine code</text>
          <text x="785" y="115" text-anchor="middle" class="big on-n">hello</text>
          <text x="785" y="150" text-anchor="middle" class="small on-n">a real program (.exe)</text>
          <path d="M195 125 L300 125" class="ink" marker-end="url(#arr)"/>
          <path d="M565 125 L680 125" class="ink" marker-end="url(#arr)"/>
          <text x="620" y="105" text-anchor="middle" class="small">✅ only if</text>
          <text x="620" y="155" text-anchor="middle" class="small">all checks pass</text>
          <text x="450" y="238" text-anchor="middle" class="small">The finished program runs straight on the CPU. No interpreter, no virtual machine, no garbage collector.</text>
        </svg>
      </figure>
    </div>

    <div class="block">
      <h3 class="block-title">📜 A tiny history</h3>
      <div class="timeline">
        <div><b>2006</b> · Graydon Hoare, a programmer at Mozilla, starts Rust as a side project. Legend says a broken lift (elevator) whose software kept crashing annoyed him into it.</div>
        <div><b>2009</b> · Mozilla (the Firefox people) starts sponsoring it.</div>
        <div><b>2015</b> · <b>Rust 1.0</b> is released, with a promise: code that compiles today keeps compiling on future versions.</div>
        <div><b>2016 →</b> · Developers vote it the “most loved / admired” language in Stack Overflow's survey, year after year.</div>
        <div><b>2017</b> · Firefox ships Rust code (the Stylo CSS engine) to millions of people.</div>
        <div><b>2021</b> · The <b>Rust Foundation</b> is formed by AWS, Google, Huawei, Microsoft and Mozilla.</div>
        <div><b>2022</b> · Rust becomes the second language ever allowed in the <b>Linux kernel</b> (Linux 6.1).</div>
        <div><b>2025</b> · The <b>2024 edition</b> ships (Rust 1.85). Rust is now in Windows, Android, cloud servers and browsers.</div>
      </div>
    </div>

    <div class="block">
      <h3 class="block-title">🧰 What can you build with Rust?</h3>
      <div class="grid g4">
        <div class="card"><span class="e">⌨️</span><h4>Command-line tools</h4><p>ripgrep, bat, fd, uv, ruff: tiny, lightning-fast tools.</p></div>
        <div class="card"><span class="e">🌐</span><h4>Web servers</h4><p>APIs and services with axum or actix-web that handle huge traffic on little hardware.</p></div>
        <div class="card"><span class="e">🧩</span><h4>Websites (WASM)</h4><p>Run Rust <i>inside the browser</i> with WebAssembly. See {{ch:wasm}}.</p></div>
        <div class="card"><span class="e">🎮</span><h4>Games</h4><p>The Bevy engine, game servers, physics, and tools for game studios.</p></div>
        <div class="card"><span class="e">🖥️</span><h4>Operating systems</h4><p>Drivers in Linux, parts of Windows and Android, whole hobby OSes.</p></div>
        <div class="card"><span class="e">🤖</span><h4>Robots &amp; gadgets</h4><p>Microcontrollers with no OS at all (<code>no_std</code>), drones, keyboards.</p></div>
        <div class="card"><span class="e">☁️</span><h4>Cloud infrastructure</h4><p>AWS Firecracker runs Lambda; Cloudflare's proxies serve a big slice of the web.</p></div>
        <div class="card"><span class="e">🗄️</span><h4>Databases &amp; data</h4><p>Storage engines, search engines, Polars data frames, vector databases.</p></div>
      </div>
    </div>

    <div class="block grid g2">
      <div class="note orange"><h4>🦀 Who is Ferris?</h4><p>Ferris is the crab that is Rust's <b>unofficial mascot</b>. Rust programmers call themselves <b>Rustaceans</b> (like crustaceans). Crabs have a hard shell (safety!) and are surprisingly quick (speed!).</p></div>
      <div class="note green"><h4>🤔 Why is it called Rust?</h4><p>Graydon Hoare has said he named it after <b>rust fungi</b>: tough, very resilient little organisms. It's also a nice nod to being “close to the metal”.</p></div>
    </div>

    <div class="block">
      <h3 class="block-title">🧠 Quick check</h3>
      ${quiz([
        { q: "Where does every Rust program start running?", opts: ["At the top of the file", "In the function called <code>main</code>", "In <code>println!</code>"], ok: 1, why: "The program's front door is <code>fn main()</code>." },
        { q: "What does the <b>!</b> in <code>println!</code> tell you?", opts: ["It's shouting", "It's a macro", "It can fail"], ok: 1, why: "A name followed by <b>!</b> is a macro call: code that expands into more code at compile time." },
        { q: "Rust programs run…", opts: ["inside a virtual machine", "through an interpreter, line by line", "directly on the CPU as machine code"], ok: 2, why: "<code>rustc</code> compiles ahead of time into native machine code. No VM, no garbage collector." },
      ])}
    </div>
    ${recap([
      "Rust is a <b>compiled</b> language that aims to be <b>fast</b>, <b>memory-safe</b> and <b>productive</b> at the same time.",
      "The compiler checks your program <b>before</b> it runs and refuses code with memory or data-race bugs.",
      "It's used for CLIs, servers, browsers, OS kernels, embedded devices, games and WebAssembly.",
      "Programs start at <code>fn main()</code>; <code>println!</code> is a macro.",
    ])}
    `,
  });

  /* ================= 2. Why Rust? ================= */
  RS.add({
    id: "why-rust", part: "welcome", num: 2, level: 1, minutes: 14,
    title: "How Rust is different",
    tag: "For 40 years you had to pick: fast OR safe. Rust said: why not both?",
    html: () => `
    <div class="split">
      <div>
        <p>Every programming language makes a deal with you. Roughly, there have been two kinds of deals:</p>
        <div class="card" style="margin-bottom:14px"><h4>🏎️ Deal 1: “You're in charge” (C, C++)</h4><p>Super fast and tiny. But <b>you</b> must remember to clean up every byte of memory. Forget once and you get crashes, or worse, security holes.</p></div>
        <div class="card" style="margin-bottom:14px"><h4>🧹 Deal 2: “I'll clean up for you” (Java, Go, Python, JS, C#)</h4><p>A <b>garbage collector</b> walks around tidying memory while your program runs. Safe and easy, but it costs extra memory, CPU and surprise pauses.</p></div>
        <div class="card" style="border-color:var(--rust);border-width:4px"><h4>🦀 Rust's deal: “Follow the rules, I'll check them”</h4><p>Rust has a few simple <b>ownership rules</b>. The compiler checks them <b>before</b> the program runs, then cleans up memory automatically at exactly the right moment. Speed of Deal 1, safety of Deal 2.</p></div>
      </div>
      ${stage("why", "The speed · safety · ease triangle")}
    </div>

    ${eli5(`<p>Imagine three kids sharing a toy room. <b>C</b>: no rules, toys everywhere, someone trips. <b>Java</b>: a grown-up follows them around picking things up, sometimes saying “everybody FREEZE while I tidy”. <b>Rust</b>: every toy has one owner and you must ask to borrow it. When the owner leaves, their toys go back in the box automatically. No grown-up needed, no tripping.</p>`)}

    <div class="block">
      <h3 class="block-title">🐛 The bugs Rust makes impossible (in safe code)</h3>
      <p>Microsoft and Google have both reported that around <b>70% of their serious security bugs</b> are <b>memory-safety</b> bugs. These are exactly the ones Rust's compiler catches:</p>
      ${flips([
        { e: "👻", t: "Use after free", c: "var(--n-pink)", back: "<p>Using memory after it was given back. Like reading a letter you already shredded. <b>Rust:</b> ownership + borrow checker refuse it.</p>" },
        { e: "✌️", t: "Double free", c: "var(--n-orange)", back: "<p>Giving the same memory back twice, corrupting the allocator. <b>Rust:</b> only the single owner frees, exactly once.</p>" },
        { e: "🕳️", t: "Null pointer", c: "var(--n-yellow)", back: "<p>Following an arrow that points at nothing. Tony Hoare called null his “billion-dollar mistake”. <b>Rust:</b> there is no null; you use <code>Option</code>.</p>" },
        { e: "🌊", t: "Buffer overflow", c: "var(--n-blue)", back: "<p>Writing past the end of a list into someone else's memory. <b>Rust:</b> every index is checked; slices know their length.</p>" },
        { e: "🏁", t: "Data race", c: "var(--n-green)", back: "<p>Two threads writing the same data at the same time. <b>Rust:</b> the <code>Send</code>/<code>Sync</code> rules make it a compile error.</p>" },
        { e: "🔀", t: "Iterator invalidation", c: "var(--n-purple)", back: "<p>Changing a list while looping over it. <b>Rust:</b> you can't hold a reading borrow and a writing borrow at once.</p>" },
      ])}
    </div>

    <div class="block">
      <h3 class="block-title">🔍 Same bug, four languages</h3>
      <p>Let's keep a pointer to the first item of a list, then add to the list. Adding can <b>move the list</b> to a bigger spot in memory, leaving our pointer pointing at the old, freed spot.</p>
      ${tabs([
        { label: "C++ 💥", html: code({ title: "main.cpp" })`
          std::vector<int> v = {1, 2, 3};
          int& first = v[0];      // a reference into the vector
          v.push_back(4);         // may move the whole vector!
          std::cout << first;     // 💥 undefined behaviour: may print junk or crash
          ` + `<p>Compiles happily. Might work on your laptop and crash in production.</p>` },
        { label: "Java / Go 🧹", html: code({ title: "Main.java" })`
          List<Integer> v = new ArrayList<>(List.of(1, 2, 3));
          Integer first = v.get(0);
          v.add(4);
          System.out.println(first);   // ✅ 1, the garbage collector keeps it alive
          ` + `<p>Safe, because a garbage collector keeps old objects alive. The price: a runtime and GC pauses.</p>` },
        { label: "Python 🐍", html: code({ title: "main.py" })`
          v = [1, 2, 3]
          first = v[0]
          v.append(4)
          print(first)   # ✅ 1, safe, but each number is a heap object and it's ~10-100x slower
          ` + `<p>Easy and safe, but interpreted and much slower for heavy work.</p>` },
        { label: "Rust 🦀", html: rs`
          let mut v = vec![1, 2, 3];
          let first = &v[0];        // borrow: "I'm reading v"
          v.push(4);                // ❌ can't change v while it's borrowed
          println!("{first}");
          ` + err`
          error[E0502]: cannot borrow \`v\` as mutable because it is also borrowed as immutable
           --> src/main.rs:3:1
            |
          2 | let first = &v[0];
            |              - immutable borrow occurs here
          3 | v.push(4);
            | ^^^^^^^^^ mutable borrow occurs here
          4 | println!("{first}");
            |           ------- immutable borrow later used here` + `<p>Caught <b>before</b> the program ever runs, with no garbage collector. Fix: copy the number out (<code>let first = v[0];</code>) or print before pushing.</p>` },
      ])}
    </div>

    <div class="block">
      <h3 class="block-title">📊 Rust next to its friends</h3>
      ${table(["Language", "Memory managed by", "Speed", "Memory safe?", "Null?", "Data races caught?", "Runtime needed"], [
        ["C", "you (malloc/free)", { c: "yes", t: "⚡ fastest" }, { c: "no", t: "no" }, "yes", { c: "no", t: "no" }, "none"],
        ["C++", "you + RAII/smart pointers", { c: "yes", t: "⚡ fastest" }, { c: "mid", t: "partly" }, "yes", { c: "no", t: "no" }, "tiny"],
        ["Java / C#", "garbage collector", { c: "mid", t: "fast (JIT)" }, { c: "yes", t: "yes" }, "yes", { c: "no", t: "no" }, "JVM / .NET"],
        ["Go", "garbage collector", { c: "mid", t: "fast" }, { c: "yes", t: "yes" }, "yes (nil)", { c: "mid", t: "race detector at test time" }, "Go runtime"],
        ["Python / JS", "GC / ref counting", { c: "no", t: "slower" }, { c: "yes", t: "yes" }, "yes (None/null)", { c: "mid", t: "GIL / single thread" }, "interpreter / VM"],
        { cls: "rust-row", cells: ["Rust 🦀", "ownership, checked at compile time", { c: "yes", t: "⚡ fastest" }, { c: "yes", t: "yes (safe Rust)" }, { c: "yes", t: "no, uses Option" }, { c: "yes", t: "yes, at compile time" }, "none"] },
      ])}
    </div>

    <div class="block">
      <h3 class="block-title">⚖️ Nothing is free: what Rust costs you</h3>
      <div class="grid g3">
        <div class="note pink"><h4>📈 Learning curve</h4><p>Ownership, borrowing and lifetimes are new ideas. Most people “fight the borrow checker” for a few weeks, then it clicks and they write better code in every language.</p></div>
        <div class="note yellow"><h4>⏳ Compile times</h4><p>The compiler does a lot of checking and optimising, so big projects build slower than Go. <code>cargo check</code> and incremental builds help a lot.</p></div>
        <div class="note blue"><h4>🧩 More upfront thinking</h4><p>You must decide who owns what. That feels slow at first, but it's the design work that prevents bugs later.</p></div>
      </div>
      <div class="note green block" style="margin-top:20px"><h4>😌 “If it compiles, it usually works”</h4><p>Rust programmers often say this. It's not magic (logic bugs still exist), but so many mistakes are caught by the compiler that refactoring big programs feels much less scary.</p></div>
    </div>

    <div class="block">
      <h3 class="block-title">🧠 Quick check</h3>
      ${quiz([
        { q: "How does Rust free memory?", opts: ["A garbage collector runs in the background", "You call free() yourself", "Automatically when the owner goes out of scope, decided at compile time"], ok: 2, why: "Rust inserts the clean-up (called <b>drop</b>) at compile time, exactly where the owner's scope ends." },
        { q: "Which of these is a <b>memory-safety</b> bug Rust prevents?", opts: ["Use-after-free", "Wrong maths formula", "Slow algorithm"], ok: 0, why: "Rust stops memory bugs, not logic bugs. A wrong formula still compiles." },
        { q: "Instead of <code>null</code>, Rust uses…", opts: ["<code>0</code>", "<code>Option&lt;T&gt;</code>", "exceptions"], ok: 1, why: "<code>Option</code> is either <code>Some(value)</code> or <code>None</code>, and the compiler makes you handle both." },
      ])}
    </div>
    ${recap([
      "Old choice: <b>manual memory</b> (fast, risky) or <b>garbage collection</b> (safe, extra runtime cost).",
      "Rust uses <b>ownership rules checked at compile time</b>: speed of C, safety of a GC language.",
      "Safe Rust has no use-after-free, double free, null, buffer overflows or data races.",
      "The price: a steeper learning curve and slower compiles.",
    ])}
    `,
  });

  /* ================= 3. Setup ================= */
  RS.add({
    id: "setup", part: "welcome", num: 3, level: 1, minutes: 10,
    title: "Getting Rust on your computer",
    tag: "rustup installs it, rustc compiles it, cargo runs the whole show.",
    html: () => `
    <div class="split rev">
      ${stage("setup", "The Rust toolbox")}
      <div>
        <p>You get Rust with one installer called <b>rustup</b>. It puts a little toolbox on your computer:</p>
        <ul>
          <li>🧰 <b>rustup</b>: installs and updates Rust, switches versions.</li>
          <li>🔨 <b>rustc</b>: the compiler. Turns <code>.rs</code> files into programs.</li>
          <li>📦 <b>cargo</b>: the build tool and package manager. You'll use this 99% of the time.</li>
          <li>💅 <b>rustfmt</b>: formats your code neatly (<code>cargo fmt</code>).</li>
          <li>📎 <b>clippy</b>: a friendly linter with 700+ tips (<code>cargo clippy</code>).</li>
          <li>📚 <b>rustdoc</b>: builds documentation websites (<code>cargo doc</code>).</li>
        </ul>
        <p class="muted">Don't want to install anything yet? Every <b>▶ Run it</b> button in this book opens the free online <a href="https://play.rust-lang.org" target="_blank" rel="noopener">Rust Playground</a>.</p>
      </div>
    </div>

    <div class="block">
      <h3 class="block-title">⬇️ Install in one line</h3>
      ${tabs([
        { label: "macOS / Linux", html: sh`
          $ curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs | sh
          # then open a new terminal and check:
          $ rustc --version
          $ cargo --version` },
        { label: "Windows", html: `<p>Download and run <b>rustup-init.exe</b> from <a href="https://rustup.rs" target="_blank" rel="noopener">rustup.rs</a>. It may ask you to install the Visual Studio C++ build tools (Rust uses their linker). Then in a new terminal:</p>` + sh`
          $ rustc --version
          $ cargo --version` },
        { label: "Keeping it fresh", html: sh`
          $ rustup update            # get the newest stable Rust (every 6 weeks)
          $ rustup toolchain list    # what's installed
          $ rustup component add clippy rustfmt rust-analyzer
          $ rustup target add wasm32-unknown-unknown   # compile for the browser
          $ rustup doc --book        # the official book, offline!` },
      ])}
    </div>

    <div class="block">
      <h3 class="block-title">🚀 Your first project, step by step</h3>
      ${sh`
        $ cargo new hello
        $ cd hello
        $ cargo run
           Compiling hello v0.1.0 (/home/you/hello)
            Finished \`dev\` profile [unoptimized + debuginfo] target(s) in 0.6s
             Running \`target/debug/hello\`
        Hello, world!`}
      <figure class="sketch-box scroll-x">
        <svg class="sketch" viewBox="0 0 860 260" role="img" aria-label="Folder created by cargo new: Cargo.toml, src/main.rs, and after building, a target folder and Cargo.lock">
          <g class="rough">
            <rect x="30" y="20" width="360" height="220" rx="14" class="ink f-yellow"/>
          </g>
          <text x="50" y="55" class="big on-n">📁 hello/</text>
          <text x="80" y="95" class="code on-n">📄 Cargo.toml</text>
          <text x="80" y="128" class="code on-n">📁 src/</text>
          <text x="115" y="158" class="code on-n">📄 main.rs</text>
          <text x="80" y="191" class="code on-n">📄 Cargo.lock</text>
          <text x="80" y="222" class="code on-n">📁 target/</text>
          <path d="M395 90 L470 70" class="thin" marker-end="url(#arr)"/>
          <text x="480" y="75">the project's ID card: name, version, dependencies</text>
          <path d="M395 155 L470 140" class="thin" marker-end="url(#arr)"/>
          <text x="480" y="145">your code (fn main lives here)</text>
          <path d="M395 188 L470 190" class="thin" marker-end="url(#arr)"/>
          <text x="480" y="195">exact versions used (made automatically)</text>
          <path d="M395 220 L470 235" class="thin" marker-end="url(#arr)"/>
          <text x="480" y="240">build output: never edit, never commit</text>
        </svg>
      </figure>
    </div>

    <div class="block">
      <h3 class="block-title">🚂 Release trains &amp; editions</h3>
      <div class="grid g2">
        <div class="card">
          <h4>🚂 Three trains</h4>
          <p>A new Rust version leaves the station <b>every 6 weeks</b>.</p>
          <ul><li><b>stable</b>: what you use. Rock solid.</li><li><b>beta</b>: the next stable, being tested.</li><li><b>nightly</b>: built every night, has experimental features behind <code>#![feature(...)]</code>.</li></ul>
          <p>Stable code keeps compiling on newer stable versions. That's the <b>stability promise</b>.</p>
        </div>
        <div class="card">
          <h4>📘 Editions</h4>
          <p>Every few years Rust bundles small breaking changes into an <b>edition</b>: <b>2015</b>, <b>2018</b>, <b>2021</b>, <b>2024</b>. You pick one per crate in <code>Cargo.toml</code>.</p>
          <p>The magic: crates on <b>different editions work together</b> in one program. Nobody is forced to upgrade, and <code>cargo fix --edition</code> does most of the work when you want to.</p>
        </div>
      </div>
    </div>

    <div class="block">
      <h3 class="block-title">🛠️ A comfy editor setup</h3>
      <div class="grid g3">
        <div class="note blue"><h4>rust-analyzer</h4><p>The official language server. In VS Code, Zed, Neovim, Helix, JetBrains RustRover… It shows types inline, autocompletes, jumps to definitions and shows errors as you type.</p></div>
        <div class="note green"><h4>Format on save</h4><p>Turn on <b>format on save</b> with rustfmt. Every Rust project in the world then looks the same, so reading other people's code is easy.</p></div>
        <div class="note pink"><h4>Read the error</h4><p>Rust errors are famous for being helpful. They point at the exact spot, explain why, and often suggest the fix. Run <code>rustc --explain E0502</code> for a long story about any error code.</p></div>
      </div>
    </div>

    <div class="block">
      <h3 class="block-title">✅ Setup checklist</h3>
      ${checklist("setup", [
        "Installed Rust with rustup (or bookmarked the Playground)",
        "<code>rustc --version</code> prints a version",
        "Made a project with <code>cargo new hello</code>",
        "Ran it with <code>cargo run</code>",
        "Installed rust-analyzer in my editor",
        "Turned on format-on-save",
      ])}
    </div>
    ${recap([
      "<b>rustup</b> installs/updates Rust; <b>rustc</b> compiles; <b>cargo</b> builds, runs, tests and manages packages.",
      "New stable Rust every 6 weeks; <b>editions</b> (2015/2018/2021/2024) allow small breaking changes without splitting the ecosystem.",
      "<code>cargo new</code> → <code>Cargo.toml</code> + <code>src/main.rs</code>; <code>cargo run</code> builds into <code>target/</code> and runs.",
    ])}
    `,
  });
})();
