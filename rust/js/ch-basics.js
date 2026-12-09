/* Part 2 · Basics — chapters 4-8 */
(function () {
  const { stage, eli5, flips, tabs, table, quiz, recap, checklist, mem, stepper, compileGame } = RS;

  /* ================= 4. Cargo ================= */
  RS.add({
    id: "cargo", part: "basics", num: 4, level: 1, minutes: 14,
    title: "Cargo & crates",
    tag: "Cargo is Rust's butler: it builds, runs, tests, documents and fetches libraries for you.",
    html: () => `
    <div class="split">
      <div>
        <p>In many languages you need one tool to build, another to download libraries, another to test, another to format… Rust ships <b>one tool</b> that does it all: <b>Cargo</b>.</p>
        <p>A <b>crate</b> is a package of Rust code: either a <b>binary</b> (a program you run) or a <b>library</b> (code other programs use). Libraries are shared on <a href="https://crates.io" target="_blank" rel="noopener">crates.io</a>, Rust's giant free library shelf with 150,000+ crates.</p>
        ${eli5(`<p>Cargo is like a <b>LEGO butler</b>. You write a list of the LEGO sets you need on a card (<code>Cargo.toml</code>). The butler fetches them from the giant LEGO shop (crates.io), checks they fit together, builds your model, and even tests that it doesn't fall apart.</p>`, "🧱")}
      </div>
      ${stage("cargo", "cargo build: from Cargo.toml to a program")}
    </div>

    <div class="block">
      <h3 class="block-title">📇 Cargo.toml: your project's ID card</h3>
      ${code({ title: "Cargo.toml" })`
        [package]
        name = "pet-shop"          # crate name
        version = "0.1.0"          # your version (semver: MAJOR.MINOR.PATCH)
        edition = "2024"           # which Rust edition

        [dependencies]
        serde = { version = "1", features = ["derive"] }   # turn on optional features
        rand = "0.9"               # "0.9" means >=0.9.0, <0.10.0
        tokio = { version = "1", features = ["full"] }

        [dev-dependencies]          # only for tests & examples
        pretty_assertions = "1"

        [profile.release]           # settings for "cargo build --release"
        lto = true
        codegen-units = 1`}
      <div class="grid g3">
        <div class="note"><h4>🔢 Semver</h4><p><code>1.4.2</code> = MAJOR.MINOR.PATCH. Bug fix → PATCH. New feature → MINOR. Breaking change → MAJOR. <code>"1.4"</code> in Cargo means “any 1.x that's at least 1.4”.</p></div>
        <div class="note pink"><h4>🔒 Cargo.lock</h4><p>Cargo writes the <b>exact</b> versions it picked into <code>Cargo.lock</code>, so everyone builds the same thing. Commit it for apps (and these days for libraries too).</p></div>
        <div class="note blue"><h4>🎛️ Features</h4><p>Optional parts of a crate you switch on, like <code>features = ["derive"]</code>. Keeps builds small: you only compile what you use.</p></div>
      </div>
    </div>

    <div class="block">
      <h3 class="block-title">🎮 The cargo commands you'll use every day</h3>
      ${table(["Command", "What it does", "Think of it as"], [
        ["<code>cargo new app</code> / <code>cargo new --lib mylib</code>", "Create a new binary / library project", "🏗️ new LEGO box"],
        ["<code>cargo check</code>", "Type-check & borrow-check, no machine code. Very fast.", "📝 spell-check"],
        ["<code>cargo build</code>", "Compile a debug build into <code>target/debug/</code>", "🔨 build it"],
        ["<code>cargo build --release</code>", "Optimised build into <code>target/release/</code> (much faster program)", "🏎️ race mode"],
        ["<code>cargo run</code>", "Build + run (add <code>-- args</code> for your program)", "▶ play"],
        ["<code>cargo test</code>", "Run unit, integration and doc tests", "🧪 lab"],
        ["<code>cargo add serde</code>", "Add a dependency to Cargo.toml", "🛒 shopping"],
        ["<code>cargo fmt</code>", "Format all code the standard way", "💅 tidy"],
        ["<code>cargo clippy</code>", "Lint: hundreds of tips for better code", "📎 coach"],
        ["<code>cargo doc --open</code>", "Build HTML docs for you and all dependencies", "📚 library"],
        ["<code>cargo update</code>", "Move to newer compatible versions in Cargo.lock", "🔄 refresh"],
        ["<code>cargo install ripgrep</code>", "Install a Rust program from crates.io", "📥 app store"],
        ["<code>cargo tree</code>", "Show the dependency tree", "🌳 family tree"],
      ])}
    </div>

    <div class="block">
      <h3 class="block-title">🐢 Debug vs 🏎️ release</h3>
      <div class="grid g2">
        <div class="card"><h4>🐢 <code>cargo build</code> (dev profile)</h4><ul><li>Compiles fast, runs slower (no optimisation)</li><li>Integer overflow <b>panics</b> so you notice bugs</li><li>Debug info for debuggers</li></ul></div>
        <div class="card"><h4>🏎️ <code>cargo build --release</code></h4><ul><li>Compiles slower, runs often <b>10-100× faster</b></li><li>Full LLVM optimisation (<code>opt-level = 3</code>)</li><li>Always benchmark and ship this one!</li></ul></div>
      </div>
    </div>

    <div class="block">
      <h3 class="block-title">🏘️ Workspaces: many crates, one repo</h3>
      <div class="split">
        ${code({ title: "Cargo.toml (workspace root)" })`
          [workspace]
          members = ["server", "cli", "shared"]
          resolver = "3"

          [workspace.dependencies]
          serde = "1"     # members say: serde.workspace = true`}
        <div><p>Big projects split code into several crates in one <b>workspace</b>. They share one <code>Cargo.lock</code> and one <code>target/</code> folder, so dependencies compile once. Splitting into crates also makes builds faster, because crates compile in parallel.</p>
        <p class="muted">Folder layout conventions Cargo understands automatically: <code>src/main.rs</code> (binary), <code>src/lib.rs</code> (library), <code>src/bin/*.rs</code> (extra binaries), <code>tests/</code> (integration tests), <code>examples/</code>, <code>benches/</code>, <code>build.rs</code> (a build script run before compiling).</p></div>
      </div>
    </div>

        <div class="block">
      <h3 class="block-title">📦 Publishing a crate, and build scripts</h3>
      <div class="grid g2">
        <div class="card"><h4>🚀 Share it on crates.io</h4>${sh`
          # Cargo.toml needs: description, license, repository (or homepage)
          $ cargo login              # token from crates.io (GitHub sign-in)
          $ cargo package --list     # see exactly which files get uploaded
          $ cargo publish --dry-run
          $ cargo publish            # 🎉 live; docs.rs builds your docs for free
          $ cargo yank --version 1.0.1   # hide a bad version (can't delete it)`}<p>Published versions are <b>permanent</b>, so nobody's build breaks. Follow <b>semver</b>: bump the major number for breaking changes (for <code>0.x</code> crates, the minor). <b>cargo-semver-checks</b> catches accidental breakage.</p></div>
        <div class="card"><h4>🏗️ build.rs</h4>${rs`
          // build.rs (next to Cargo.toml): runs BEFORE your crate compiles
          use std::{env, fs, path::Path};

          fn main() {
              println!("cargo::rerun-if-changed=words.txt");
              let words = fs::read_to_string("words.txt").unwrap();
              let n = words.lines().count();
              let out = Path::new(&env::var("OUT_DIR").unwrap()).join("gen.rs");
              fs::write(out, format!("pub const WORDS: usize = {n};")).unwrap();
          }

          // src/main.rs
          include!(concat!(env!("OUT_DIR"), "/gen.rs"));`}<p>Used to compile C code (<b>cc</b>), generate bindings (<b>bindgen</b>), or turn <code>.proto</code> files into Rust (<b>prost</b>/<b>tonic-build</b>).</p></div>
      </div>
    </div>

    <div class="block">
      <h3 class="block-title">⚙️ Project settings: MSRV, lints and formatting</h3>
      ${code({ title: "Cargo.toml" })`
        [package]
        name = "myapp"
        edition = "2024"
        rust-version = "1.85"        # MSRV: the oldest compiler you promise to support

        [lints.rust]                 # lint levels for the whole crate, no #![...] needed
        unsafe_code = "forbid"
        missing_docs = "warn"

        [lints.clippy]
        unwrap_used = "warn"
        pedantic = { level = "warn", priority = -1 }   # a whole group, lower priority`}
      <div class="grid g3">
        <div class="card"><h4>📌 MSRV</h4><p><b>Minimum Supported Rust Version.</b> Cargo refuses to build on older compilers with a clear message, the 2024-edition resolver picks dependencies that still support it, and clippy won't suggest newer APIs. Check it in CI with <code>cargo +1.85 check</code>.</p></div>
        <div class="card"><h4>🧹 rustfmt.toml / clippy.toml</h4>${code({ title: "rustfmt.toml" })`
          max_width = 100
          style_edition = "2024"`}<p><code>clippy.toml</code> tunes individual lints, e.g. <code>too-many-arguments-threshold = 8</code>.</p></div>
        <div class="card"><h4>🦀 rust-toolchain.toml</h4>${code({ title: "rust-toolchain.toml" })`
          [toolchain]
          channel = "1.88"
          components = ["clippy", "rustfmt"]`}<p>Pins the exact compiler for everyone on the project: rustup switches automatically inside the folder.</p></div>
      </div>
      <p>The same lint levels can also be set in code with <code>#![deny(missing_docs)]</code> at the top of <code>lib.rs</code>, or on one item with <code>#[allow(clippy::too_many_arguments)]</code>. The <code>[lints]</code> table keeps them all in one place, and a workspace can share them with <code>[workspace.lints]</code>.</p>
    </div>

    <div class="block">
      <h3 class="block-title">🛡️ Choosing and trusting dependencies</h3>
      <p>Every crate you add is code you run, and <code>build.rs</code> files and proc macros even run <b>while you compile</b>. A few habits keep your supply chain healthy:</p>
      ${checklist("deps", [
        "Check before adding: recent releases, several maintainers, real download numbers, good docs, a repository you can read.",
        "Watch out for look-alike names (typosquatting): <code>serde_json</code>, not <code>serde-jsonn</code>.",
        "<code>cargo audit</code> in CI: fails on dependencies with known vulnerabilities (the RustSec advisory database).",
        "<code>cargo deny check</code>: bans licences you can't use, duplicate versions and unwanted sources.",
        "<code>cargo vet</code>: record who reviewed each dependency; import audits shared by Mozilla, Google and others.",
        "<code>cargo tree -d</code> shows duplicate versions; <code>cargo geiger</code> counts <code>unsafe</code> in your dependencies.",
        "Commit <code>Cargo.lock</code> for apps, update deliberately (<code>cargo update</code>, Dependabot/Renovate), and prefer fewer, well-known crates.",
      ])}
    </div>

<div class="block">
      <h3 class="block-title">🧠 Quick check</h3>
      ${quiz([
        { q: "Which command is fastest for “does my code compile?”", opts: ["<code>cargo build --release</code>", "<code>cargo check</code>", "<code>cargo run</code>"], ok: 1, why: "<code>cargo check</code> skips generating machine code, so it's the quickest feedback loop." },
        { q: "Where do the exact versions of every dependency get recorded?", opts: ["Cargo.toml", "Cargo.lock", "src/main.rs"], ok: 1, why: "Cargo.toml says what you <i>want</i> (ranges); Cargo.lock records what you <i>got</i> (exact versions)." },
        { q: "You're measuring how fast your program is. Which build?", opts: ["Debug", "Release"], ok: 1, why: "Debug builds aren't optimised. Always benchmark <code>--release</code>." },
      ])}
    </div>
    ${recap([
      "<b>Cargo</b> = build tool + package manager + test runner + doc builder + formatter/linter launcher.",
      "A <b>crate</b> is a unit of compilation: a binary or a library. Libraries live on <b>crates.io</b>.",
      "<code>Cargo.toml</code> declares dependencies (semver ranges); <code>Cargo.lock</code> pins exact versions.",
      "Use <code>cargo check</code> while coding and <code>--release</code> for speed. Workspaces group crates.",
    ])}
    `,
  });

  /* ================= 5. Variables ================= */
  RS.add({
    id: "variables", part: "basics", num: 5, level: 1, minutes: 10,
    title: "Variables & mutability",
    tag: "Boxes with labels. In Rust, boxes come locked 🔒 unless you ask for a key.",
    html: () => `
    <div class="split rev">
      ${stage("vars", "let, mut and shadowing")}
      <div>
        <p>A <b>variable</b> is a labelled box that holds a value. You make one with <code>let</code>:</p>
        ${rs`
          let apples = 5;          // a box called apples holding 5
          let name = "Ferris";     // Rust works out the type itself`}
        <p>Here's the Rust twist: <b>variables can't change by default</b>. They are <b>immutable</b>. If you want to change it later, say so with <code>mut</code> (mutable).</p>
        ${eli5(`<p>A normal <code>let</code> box is a <b>glass box with a lock</b>: everyone can look inside, nobody can swap what's in it. <code>let mut</code> gives you the <b>key</b>. Rust makes you ask for the key on purpose, so you always know which boxes might change.</p>`, "🔒")}
      </div>
    </div>

    <div class="block">
      <h3 class="block-title">🔒 Immutable by default</h3>
      <div class="grid g2">
        <div>${rs`
          let score = 10;
          score = 11;   // ❌ not allowed`}
          ${err`
          error[E0384]: cannot assign twice to immutable variable \`score\`
           --> src/main.rs:2:1
            |
          1 | let score = 10;
            |     ----- first assignment to \`score\`
          2 | score = 11;
            | ^^^^^^^^^^ cannot assign twice to immutable variable
            |
          help: consider making this binding mutable
            |
          1 | let mut score = 10;
            |     +++`}</div>
        <div>${code({ run: true, out: "score is now 11" })`
          fn main() {
              let mut score = 10;   // 🔑 mut = "this box can change"
              score += 1;
              println!("score is now {score}");
          }`}
          <div class="note green"><h4>🤔 Why lock by default?</h4><p>Most values never need to change. When only a few boxes are <code>mut</code>, you can read code and instantly know where things can change. It also lets the compiler optimise and makes sharing between threads safe.</p></div>
        </div>
      </div>
    </div>

    <div class="block">
      <h3 class="block-title">👥 Shadowing: a new box with the same name</h3>
      ${code({ run: true, out: "spaces = 3" })`
        fn main() {
            let spaces = "   ";          // a string
            let spaces = spaces.len();   // a NEW variable, now a number!
            println!("spaces = {spaces}");
        }`}
      <p>The second <code>let</code> makes a <b>brand new box</b> that hides (shadows) the old one. Unlike <code>mut</code>, it can even change the type. Handy for “cleaning” a value step by step: <code>let input = input.trim();</code></p>
      ${table(["", "<code>let mut x</code>", "<code>let x</code> again (shadowing)"], [
        ["Same box?", "Yes, value changes in place", "No, a new box with the same label"],
        ["Can change type?", { c: "no", t: "No" }, { c: "yes", t: "Yes" }],
        ["New box still immutable?", "—", "Yes, unless you write <code>let mut</code>"],
      ])}
    </div>

    <div class="block">
      <h3 class="block-title">🏷️ Constants, statics and type labels</h3>
      ${rs`
        const MAX_PLAYERS: u32 = 100_000;        // compile-time constant, ALWAYS has a type
        static GREETING: &str = "Hi!";           // one fixed place in memory for the whole program

        let x: i32 = 5;                          // you CAN write the type…
        let y = 5;                               // …but Rust usually infers it (i32 by default)
        let guess: u32 = "42".parse().unwrap();  // sometimes you must say which type you want
        let _unused = 3;                         // a leading _ says "I know it's unused"
        let (a, b) = (1, 2);                     // destructure a tuple into two boxes`}
      <div class="grid g3">
        <div class="card"><h4>const</h4><p>Value known at compile time, copied into every place it's used. <code>SCREAMING_SNAKE_CASE</code>. Type required.</p></div>
        <div class="card"><h4>static</h4><p>One fixed address for the whole program run. <code>static mut</code> exists but needs <code>unsafe</code> (prefer atomics or <code>Mutex</code>).</p></div>
        <div class="card"><h4>let</h4><p>A normal local variable. <code>snake_case</code> names. Lives until the end of its <code>{ }</code> block.</p></div>
      </div>
    </div>

    <div class="block">
      <h3 class="block-title">🎮 Compiles or not?</h3>
      ${compileGame([
        { code: rs`
          let x = 5;
          let x = x + 1;
          println!("{x}");`, ok: true, why: "Shadowing! The second <code>let</code> makes a new <code>x</code> = 6." },
        { code: rs`
          let x = 5;
          x = x + 1;`, ok: false, why: "<code>x</code> isn't <code>mut</code>, so it can't be reassigned (E0384)." },
        { code: rs`
          let mut name = "Ferris";
          name = 42;`, ok: false, why: "<code>mut</code> lets the value change, not the <b>type</b>. <code>name</code> is a <code>&str</code> forever (E0308 mismatched types)." },
        { code: rs`
          const LIMIT = 10;`, ok: false, why: "Constants must always have a type: <code>const LIMIT: u32 = 10;</code>" },
      ])}
    </div>
    ${recap([
      "<code>let</code> makes a variable; it's <b>immutable by default</b>. Add <code>mut</code> to allow changes.",
      "<b>Shadowing</b> (<code>let x = …</code> again) creates a new variable and may change the type.",
      "<code>const</code> = compile-time value (type required); <code>static</code> = one fixed memory location.",
      "Types are usually <b>inferred</b>; write them when Rust can't guess (like <code>parse()</code>).",
    ])}
    `,
  });

  /* ================= 6. Types ================= */
  RS.add({
    id: "types", part: "basics", num: 6, level: 1, minutes: 14,
    title: "Data types",
    tag: "Every value has a type: its size, its shape and what you're allowed to do with it.",
    html: () => `
    <div class="split">
      <div>
        <p>Rust is <b>statically typed</b>: every value's type is known when you compile. You don't always write the types (Rust infers most), but they're always there. Types tell the computer <b>how many bytes</b> a value takes and <b>what it means</b>.</p>
        ${eli5(`<p>Types are <b>box sizes</b>. A <code>u8</code> is a tiny box that fits numbers 0 to 255. A <code>u64</code> is a huge box for numbers up to 18 quintillion. You can't squeeze a big number into a tiny box, and Rust won't let you try by accident.</p>`, "📦")}
      </div>
      ${stage("types", "Number boxes: u8 to u128")}
    </div>

    <div class="block">
      <h3 class="block-title">🔢 Whole numbers (integers)</h3>
      <p><b>i</b> = can be negative (signed), <b>u</b> = only zero and up (unsigned). The number is how many <b>bits</b> it uses.</p>
      ${table(["Type", "Size", "Smallest", "Biggest", "Good for"], [
        ["<code>u8</code>", "1 byte", "0", "255", "bytes, colours, raw data"],
        ["<code>i8</code>", "1 byte", "-128", "127", "tiny signed values"],
        ["<code>u16</code> / <code>i16</code>", "2 bytes", "0 / -32,768", "65,535 / 32,767", "ports, audio samples"],
        ["<code>u32</code> / <code>i32</code>", "4 bytes", "0 / ≈ -2.1 billion", "≈ 4.3 / 2.1 billion", "<b>i32 is the default</b>"],
        ["<code>u64</code> / <code>i64</code>", "8 bytes", "0 / ≈ -9.2 × 10¹⁸", "≈ 1.8 / 0.9 × 10¹⁹", "timestamps, file sizes, ids"],
        ["<code>u128</code> / <code>i128</code>", "16 bytes", "…", "≈ 3.4 × 10³⁸", "huge ids, crypto"],
        ["<code>usize</code> / <code>isize</code>", "pointer size (8 bytes on 64-bit)", "", "", "<b>indexes and lengths</b>"],
      ])}
      ${rs`
        let a = 98_222;        // underscores for readability
        let b = 0xff;          // hex       (255)
        let c = 0o77;          // octal     (63)
        let d = 0b1111_0000;   // binary    (240)
        let e = b'A';          // byte literal: u8 65
        let f = 42u64;         // a suffix picks the type`}
    </div>

    <div class="block">
      <h3 class="block-title">💥 Overflow: when the box is too small</h3>
      <p>What's <code>255u8 + 1</code>? It doesn't fit! In a <b>debug</b> build Rust <b>panics</b> (stops with an error) so you find the bug. In <b>release</b> it wraps around to 0 for speed. If you care, say exactly what you want:</p>
      ${code({ run: true, out: "checked: None\nwrapping: 0\nsaturating: 255\noverflowing: (0, true)" })`
        fn main() {
            let x: u8 = 255;
            println!("checked: {:?}", x.checked_add(1));      // None = "didn't fit"
            println!("wrapping: {}", x.wrapping_add(1));      // goes round like a clock
            println!("saturating: {}", x.saturating_add(1));  // sticks at the max
            println!("overflowing: {:?}", x.overflowing_add(1));
        }`}
    </div>

    <div class="block">
      <h3 class="block-title">🎈 The other simple (scalar) types</h3>
      <div class="grid g3">
        <div class="card"><span class="e">🌊</span><h4>Floats</h4><p><code>f64</code> (default) and <code>f32</code>: numbers with a decimal point. <code>let pi = 3.14;</code> Careful: <code>0.1 + 0.2 != 0.3</code> exactly, as in every language.</p></div>
        <div class="card"><span class="e">💡</span><h4>bool</h4><p><code>true</code> or <code>false</code>. 1 byte. Only bools go in <code>if</code>: <code>if 1 { }</code> is an error, unlike C or JS.</p></div>
        <div class="card"><span class="e">🔤</span><h4>char</h4><p>One Unicode character in single quotes: <code>'a'</code>, <code>'ß'</code>, <code>'🦀'</code>. Always <b>4 bytes</b>, so it can hold any character.</p></div>
      </div>
    </div>

    <div class="block">
      <h3 class="block-title">🧺 Grouping values: tuples &amp; arrays</h3>
      <div class="grid g2">
        <div>
          <h4>Tuple: a fixed bag of mixed things</h4>
          ${rs`
            let pet: (&str, u8, bool) = ("Ferris", 7, true);
            let (name, age, happy) = pet;   // unpack it
            println!("{}", pet.1);          // 7: access by position`}
        </div>
        <div>
          <h4>Array: a fixed row of the same thing</h4>
          ${rs`
            let days = ["Mon", "Tue", "Wed"];   // [&str; 3]
            let zeros = [0u8; 1024];             // 1024 zeros
            let first = days[0];
            let oops = days[10];   // compile error or panic: out of bounds!`}
        </div>
      </div>
      ${mem({ stack: [{ name: "pet: (&str, u8, bool)", c: "var(--n-yellow)", cells: [[".0", '"Ferris" (ptr,len)'], [".1", "7"], [".2", "true"]] }, { name: "days: [&str; 3]", c: "var(--n-blue)", cells: [["[0]", '"Mon"'], ["[1]", '"Tue"'], ["[2]", '"Wed"']] }], caption: "Tuples and arrays have a fixed size, so they sit right on the stack. Need a growable list? That's Vec ({{ch:collections}})." })}
      <div class="note purple"><h4>🫥 The unit type <code>()</code></h4><p>An empty tuple <code>()</code> means “nothing useful”. Functions that don't return anything actually return <code>()</code>. It takes zero bytes!</p></div>
    </div>

    <div class="block">
      <h3 class="block-title">🔄 Converting between types</h3>
      ${rs`
        let small: u8 = 200;
        let big: u32 = small.into();          // ✅ always fits: lossless, can't fail
        let back: u8 = u8::try_from(300u32).unwrap_or(255);  // ✅ might not fit: you handle it
        let rough = 3.99_f64 as i32;          // ⚠️ "as" truncates: 3
        let wrap = 300i32 as u8;              // ⚠️ "as" wraps silently: 44
        let n: i32 = "42".parse().unwrap();   // text → number`}
      <div class="note pink"><h4>🚫 No silent conversions</h4><p>Rust never converts numbers behind your back: <code>let x: u64 = some_u32;</code> is an error. Use <code>.into()</code> when it always fits, <code>try_from</code> when it might not, and <code>as</code> only when you really mean “chop it”.</p></div>
    </div>

    <div class="block">
      <h3 class="block-title">🧠 Quick check</h3>
      ${quiz([
        { q: "Which type should you use for an index into a list?", opts: ["<code>i32</code>", "<code>usize</code>", "<code>f64</code>"], ok: 1, why: "Indexes and lengths are <code>usize</code>: the size of a pointer on your machine." },
        { q: "How many bytes is a <code>char</code>?", opts: ["1", "2", "4"], ok: 2, why: "A <code>char</code> is a Unicode scalar value, so it's always 4 bytes. (Strings store UTF-8, which is smaller; see {{ch:slices-strings}}.)" },
        { q: "<code>255u8 + 1</code> in a debug build…", opts: ["gives 256", "panics", "gives 0 silently"], ok: 1, why: "Debug builds check for overflow and panic. Release builds wrap to 0 unless you enable overflow checks." },
      ])}
    </div>
    ${recap([
      "Integers: <code>i8…i128</code>, <code>u8…u128</code>, <code>isize/usize</code>. Default <code>i32</code>; use <code>usize</code> for indexes.",
      "Floats <code>f64/f32</code>, <code>bool</code>, <code>char</code> (4-byte Unicode).",
      "Tuples (mixed, fixed) and arrays <code>[T; N]</code> (same type, fixed). <code>()</code> is “nothing”.",
      "No implicit conversions: <code>into</code>, <code>try_from</code>, <code>as</code>, <code>parse</code>. Overflow panics in debug.",
    ])}
    `,
  });

  /* ================= 7. Functions & control flow ================= */
  RS.add({
    id: "control-flow", part: "basics", num: 7, level: 1, minutes: 14,
    title: "Functions, expressions & loops",
    tag: "In Rust almost everything is an expression: it gives back a value.",
    html: () => `
    <div class="split">
      <div>
        <h4>Functions</h4>
        ${code({ run: true, out: "7 squared is 49\n3 + 4 = 7" })`
          fn square(n: i32) -> i32 {   // takes an i32, gives back an i32
              n * n                    // no semicolon = this is the answer
          }

          fn add(a: i32, b: i32) -> i32 {
              return a + b;            // "return" also works (handy for early exits)
          }

          fn main() {
              println!("7 squared is {}", square(7));
              println!("3 + 4 = {}", add(3, 4));
          }`}
        <p>Parameters <b>always</b> need types (Rust never guesses at function borders, so errors stay local). <code>-> i32</code> is the return type; no arrow means it returns <code>()</code>.</p>
      </div>
      ${stage("flow", "if, loop, while and for on a train track")}
    </div>

    <div class="block">
      <h3 class="block-title">🧮 Statements vs expressions (the semicolon secret)</h3>
      <div class="grid g2">
        <div class="card"><h4>📣 Expression = gives a value</h4><p><code>5</code>, <code>a + b</code>, <code>square(3)</code>, an <code>if</code>, a <code>match</code>, even a <code>{ block }</code>. The <b>last expression</b> of a block, without a semicolon, is the block's value.</p></div>
        <div class="card"><h4>🔇 Statement = does something, no value</h4><p><code>let x = 5;</code> and anything ending in <code>;</code>. A semicolon turns an expression into a statement and throws the value away (leaving <code>()</code>).</p></div>
      </div>
      ${rs`
        let y = {
            let x = 3;
            x + 1          // ← the block's value: y = 4
        };

        let grade = if score >= 50 { "pass" } else { "try again" };   // if gives a value!`}
      ${err`
        error[E0308]: mismatched types
         --> src/main.rs:1:24
          |
        1 | fn square(n: i32) -> i32 {
          |    ------            ^^^ expected \`i32\`, found \`()\`
        2 |     n * n;
          |          - help: remove this semicolon to return this value`}
      <p class="muted">The classic beginner mistake: an extra <code>;</code> at the end turns the answer into nothing. Rust spots it and tells you.</p>
    </div>

    <div class="block">
      <h3 class="block-title">🔀 Choosing with if</h3>
      ${rs`
        if temperature > 30 {
            println!("🥵 hot");
        } else if temperature < 10 {
            println!("🥶 cold");
        } else {
            println!("😎 just right");
        }`}
      <p>No brackets <code>( )</code> needed around the condition, braces <code>{ }</code> always needed, and the condition must be a real <code>bool</code>. Both branches of an <code>if</code> used as a value must have the same type.</p>
    </div>

    <div class="block">
      <h3 class="block-title">🔁 Three kinds of loops</h3>
      ${tabs([
        { label: "loop ♾️", html: code({ run: true, out: "found it after 4 tries" })`
          fn main() {
              let mut tries = 0;
              let result = loop {        // forever, until break
                  tries += 1;
                  if tries == 4 {
                      break tries;       // break can hand back a value!
                  }
              };
              println!("found it after {result} tries");
          }` },
        { label: "while ⏳", html: code({ run: true, out: "3…\n2…\n1…\nLIFTOFF 🚀" })`
          fn main() {
              let mut n = 3;
              while n > 0 {              // repeat while the condition holds
                  println!("{n}…");
                  n -= 1;
              }
              println!("LIFTOFF 🚀");
          }` },
        { label: "for 🎯", html: code({ run: true, out: "1 2 3 4 5 \n🍎 apple\n🍌 banana\n10 8 6 4 2 " })`
          fn main() {
              for i in 1..=5 { print!("{i} "); }          // 1..=5 includes 5, 1..5 doesn't
              println!();
              for fruit in ["🍎 apple", "🍌 banana"] {     // loop over any iterator
                  println!("{fruit}");
              }
              for i in (2..=10).rev().step_by(2) { print!("{i} "); }
          }` + `<p><code>for</code> is the one you'll use most. It works with anything that can be iterated ({{ch:iterators}}), and it can never go out of bounds.</p>` },
        { label: "labels 🏷️", html: rs`
          'outer: for x in 0..10 {
              for y in 0..10 {
                  if x * y == 42 {
                      println!("{x} × {y} = 42");
                      break 'outer;          // jump out of BOTH loops
                  }
                  if y > x { continue 'outer; }
              }
          }` },
      ])}
    </div>

    <div class="block">
      <h3 class="block-title">💬 Comments &amp; doc comments</h3>
      ${rs`
        // a normal comment

        /// A doc comment: becomes documentation for the next item.
        /// Supports **Markdown**, and code examples in it are run as tests!
        fn greet() {}

        //! An inner doc comment: documents the module/crate it's inside.`}
    </div>

    <div class="block">
      <h3 class="block-title">🧠 Quick check</h3>
      ${quiz([
        { q: "What is the value of this block? <code>{ let a = 2; a * 10 }</code>", opts: ["<code>()</code>", "20", "an error"], ok: 1, why: "The last line has no semicolon, so it's the block's value: 20." },
        { q: "Which range includes the number 5?", opts: ["<code>1..5</code>", "<code>1..=5</code>"], ok: 1, why: "<code>..</code> stops before the end; <code>..=</code> includes it." },
        { q: "Can a <code>loop</code> give back a value?", opts: ["No, loops are statements", "Yes, with <code>break value</code>"], ok: 1, why: "<code>let x = loop { break 5; };</code> sets x to 5." },
      ])}
    </div>
    ${recap([
      "Functions: <code>fn name(p: Type) -> Ret { … }</code>. Parameter types are required.",
      "Almost everything is an <b>expression</b>. The last expression without <code>;</code> is the block's value.",
      "<code>if</code> is an expression; conditions must be <code>bool</code>.",
      "<code>loop</code> (forever, <code>break value</code>), <code>while</code>, <code>for x in iter</code>; labels like <code>'outer</code>.",
    ])}
    `,
  });

  /* ================= 8. Stack & heap ================= */
  RS.add({
    id: "stack-heap", part: "basics", num: 8, level: 2, minutes: 14,
    title: "Stack vs heap: how a computer remembers",
    tag: "Two places to keep things: a neat stack of plates, and a big warehouse.",
    html: () => `
    <div class="split rev">
      ${stage("stackheap", "Stack of plates vs warehouse heap")}
      <div>
        <p>Before we learn Rust's superpower (ownership), we need to know <b>where</b> a program keeps its values while it runs. There are two places:</p>
        <div class="card" style="margin-bottom:12px"><h4>🍽️ The stack</h4><p>A neat pile of plates. Each function call puts a plate (a <b>frame</b>) on top with its local variables. When the function ends, the top plate is removed. <b>Super fast</b>, but every value must have a <b>size known at compile time</b>.</p></div>
        <div class="card"><h4>🏭 The heap</h4><p>A big warehouse. You ask for space of any size (<b>allocate</b>), get back an <b>address</b> (a pointer) and keep that address on the stack. Flexible and can grow, but slower, and <b>someone must give the space back</b> later.</p></div>
      </div>
    </div>

    ${eli5(`<p>The stack is your <b>backpack</b>: quick to grab, but only fits things of a known size. The heap is a <b>storage locker</b> across town: fits anything, any size, but you only carry the <b>key with the locker number</b> in your backpack. If you lose the key, the locker stays full forever (a <b>leak</b>). If you hand back the locker but keep using the key, you open someone else's stuff (<b>use-after-free</b>).</p>`, "🎒")}

    <div class="block">
      <h3 class="block-title">🔬 What goes where?</h3>
      ${run`
        fn main() {
            let age: u32 = 7;                     // stack: 4 bytes, size known
            let point = (3, 4);                   // stack: two i32s
            let name = String::from("Ferris");    // stack: ptr+len+cap, heap: the letters
            let scores = vec![10, 20, 30];        // stack: ptr+len+cap, heap: the numbers
            let boxed = Box::new(99);             // stack: ptr, heap: the 99
            println!("{age} {point:?} {name} {scores:?} {boxed}");
        }`}
      ${mem({
        stack: [
          { name: "age: u32", frame: "main()", cells: [["value", "7"]] },
          { name: "name: String", cells: [["ptr", "•", "h1"], ["len", "6"], ["cap", "6"]] },
          { name: "scores: Vec<i32>", c: "var(--n-blue)", cells: [["ptr", "•", "h2"], ["len", "3"], ["cap", "3"]] },
          { name: "boxed: Box<i32>", c: "var(--n-purple)", cells: [["ptr", "•", "h3"]] },
        ],
        heap: [
          { id: "h1", label: "6 bytes of UTF-8", cells: ["F", "e", "r", "r", "i", "s"] },
          { id: "h2", label: "3 × i32", c: "var(--n-teal)", cells: ["10", "20", "30"] },
          { id: "h3", label: "1 × i32", c: "var(--n-pink)", cells: ["99"] },
        ],
        caption: "A String or Vec is a small fixed-size “handle” on the stack (pointer, length, capacity) pointing to its data in the heap.",
      })}
    </div>

    <div class="block">
      <h3 class="block-title">👣 Watch the stack grow and shrink</h3>
      ${stepper({
        title: "Function calls push and pop frames",
        code: `
          fn double(n: i32) -> i32 {
              let result = n * 2;
              result
          }

          fn main() {
              let a = 5;
              let b = double(a);
              println!("{b}");
          }`,
        steps: [
          { line: 7, note: "<b>main</b> starts: its frame goes on the stack with room for <code>a</code> and <code>b</code>.", mem: { stack: [{ name: "a", frame: "main()", cells: [["i32", "5"]] }, { name: "b", cells: [["i32", "?"]] }] } },
          { line: 8, note: "Calling <code>double(a)</code> pushes a <b>new frame</b> on top. The 5 is <b>copied</b> into <code>n</code>.", mem: { stack: [{ name: "a", frame: "main()", cells: [["i32", "5"]] }, { name: "b", cells: [["i32", "?"]] }, { name: "n", frame: "double()", c: "var(--n-yellow)", cells: [["i32", "5"]] }] } },
          { line: 2, note: "Inside <code>double</code>, <code>result</code> is added to its frame.", mem: { stack: [{ name: "a", frame: "main()", cells: [["i32", "5"]] }, { name: "b", cells: [["i32", "?"]] }, { name: "n", frame: "double()", c: "var(--n-yellow)", cells: [["i32", "5"]] }, { name: "result", c: "var(--n-yellow)", cells: [["i32", "10"]] }] } },
          { line: 3, note: "The function returns 10. Its whole frame is <b>popped</b> in one go: freeing stack memory is just moving one pointer. That's why the stack is so fast.", mem: { stack: [{ name: "a", frame: "main()", cells: [["i32", "5"]] }, { name: "b", cells: [["i32", "?"]] }, { name: "n", frame: "double()", gone: true, c: "var(--n-yellow)", cells: [["i32", "5"]] }, { name: "result", gone: true, c: "var(--n-yellow)", cells: [["i32", "10"]] }] } },
          { line: 8, note: "<code>b</code> gets 10. We're back in <code>main</code>.", mem: { stack: [{ name: "a", frame: "main()", cells: [["i32", "5"]] }, { name: "b", cells: [["i32", "10"]] }] } },
          { line: 10, note: "<code>main</code> ends; its frame is popped and the program exits.", mem: { stack: [{ name: "a", frame: "main()", gone: true, cells: [["i32", "5"]] }, { name: "b", gone: true, cells: [["i32", "10"]] }] } },
        ],
      })}
    </div>

    <div class="block">
      <h3 class="block-title">⚖️ Side by side</h3>
      ${table(["", "🍽️ Stack", "🏭 Heap"], [
        ["Speed to get space", { c: "yes", t: "instant (move a pointer)" }, { c: "mid", t: "slower (ask the allocator)" }],
        ["Size", "must be known at compile time", "any size, can grow at runtime"],
        ["Cleaned up", "automatically when the function returns", "someone must free it (in Rust: the owner, automatically)"],
        ["Typical size limit", "small (often 8 MB per thread)", "as much RAM as you have"],
        ["Examples", "<code>i32</code>, <code>bool</code>, <code>(f64, f64)</code>, <code>[u8; 16]</code>, pointers", "the contents of <code>String</code>, <code>Vec</code>, <code>Box</code>, <code>HashMap</code>"],
      ])}
      <div class="note pink"><h4>🎯 Why this matters for Rust</h4><p>Stack memory cleans itself. <b>Heap memory is the hard part</b>: who frees it, and when? C says “you”. Java says “the garbage collector”. Rust says “<b>the owner</b>, at the end of its scope, checked by the compiler”. That's the next part of the book!</p></div>
    </div>
    ${recap([
      "The <b>stack</b> holds fixed-size values in frames that vanish when a function returns. Very fast.",
      "The <b>heap</b> holds values of any size; you keep a <b>pointer</b> to them on the stack.",
      "<code>String</code>, <code>Vec</code>, <code>Box</code> = small handle on the stack + data in the heap.",
      "The big question for heap memory is <b>who frees it and when</b>. Rust's answer: ownership.",
    ])}
    `,
  });
})();
