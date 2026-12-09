/* Part 7 · Under the hood — chapters 30-32 */
(function () {
  const { stage, eli5, flips, tabs, table, quiz, recap, mem, stepper, bars } = RS;

  /* ================= 30. Why Rust is fast ================= */
  RS.add({
    id: "why-fast", part: "under", num: 30, level: 3, minutes: 18,
    title: "Why Rust is fast",
    tag: "No garbage collector, no runtime, zero-cost abstractions, and a world-class optimiser.",
    html: () => `
    <div class="split">
      <div>
        <p>Rust programs usually run about as fast as C and C++, and often several times faster than garbage-collected or interpreted languages. Not because of one trick, but many stacked together:</p>
        ${flips([
          { e: "🗑️", t: "No garbage collector", c: "var(--n-pink)", back: "<p>Memory is freed at known points chosen at compile time. No background GC thread, no “stop the world” pauses, smaller memory use.</p>" },
          { e: "🏃", t: "Compiled ahead of time", c: "var(--n-orange)", back: "<p>Turned into native machine code before it runs. No interpreter, no JIT warm-up.</p>" },
          { e: "🆓", t: "Zero-cost abstractions", c: "var(--n-yellow)", back: "<p>Iterators, generics, closures, Option, async… compile down to what you'd write by hand. “What you don't use, you don't pay for.”</p>" },
          { e: "🧮", t: "Monomorphization + inlining", c: "var(--n-green)", back: "<p>Generic code is specialised per type, so the optimiser can inline small functions and see through everything.</p>" },
          { e: "📐", t: "Control over memory layout", c: "var(--n-blue)", back: "<p>Values live on the stack or packed in arrays, not as scattered heap objects. CPU caches love this.</p>" },
          { e: "🐉", t: "LLVM optimiser", c: "var(--n-purple)", back: "<p>The same back-end as Clang (C/C++) and Swift: decades of optimisation work, vectorisation (SIMD), dead-code removal.</p>" },
        ], "g3")}
      </div>
      ${stage("compiler", "The compiler factory: source → machine code")}
    </div>
    ${eli5(`<p>Python is a <b>tour guide</b> who reads your instructions aloud and translates them <b>while</b> you walk. Java has a translator who learns your favourite phrases as you go, and a cleaner who sometimes asks everyone to freeze. Rust <b>translates the whole book before the trip</b>, checks every page, and tidies up as it goes, so the trip itself is non-stop.</p>`, "🚌")}

    <div class="block">
      <h3 class="block-title">🏭 The journey of your code through rustc</h3>
      <figure class="sketch-box scroll-x">
        <svg class="sketch" viewBox="0 0 1000 250" role="img" aria-label="Pipeline: source to tokens, AST, HIR, THIR, MIR where borrow checking happens, LLVM IR, then machine code">
          <g class="rough">
            <rect x="10" y="80" width="105" height="70" rx="12" class="ink f-yellow"/>
            <rect x="140" y="80" width="105" height="70" rx="12" class="ink f-orange"/>
            <rect x="270" y="80" width="105" height="70" rx="12" class="ink f-pink"/>
            <rect x="400" y="80" width="105" height="70" rx="12" class="ink f-purple"/>
            <rect x="530" y="70" width="130" height="90" rx="12" class="ink f-red"/>
            <rect x="690" y="80" width="130" height="70" rx="12" class="ink f-blue"/>
            <rect x="850" y="80" width="135" height="70" rx="12" class="ink f-green"/>
          </g>
          <text x="62" y="121" text-anchor="middle" class="on-n">source</text>
          <text x="192" y="121" text-anchor="middle" class="on-n">tokens</text>
          <text x="322" y="121" text-anchor="middle" class="on-n">AST</text>
          <text x="452" y="113" text-anchor="middle" class="on-n">HIR /</text><text x="452" y="136" text-anchor="middle" class="on-n">THIR</text>
          <text x="595" y="108" text-anchor="middle" class="on-n">MIR</text><text x="595" y="134" text-anchor="middle" class="small on-n">🛂 borrow check</text>
          <text x="755" y="121" text-anchor="middle" class="on-n">LLVM IR</text>
          <text x="917" y="113" text-anchor="middle" class="on-n">machine</text><text x="917" y="136" text-anchor="middle" class="on-n">code</text>
          <path d="M115 115 L136 115" class="thin" marker-end="url(#arr)"/><path d="M245 115 L266 115" class="thin" marker-end="url(#arr)"/><path d="M375 115 L396 115" class="thin" marker-end="url(#arr)"/><path d="M505 115 L526 115" class="thin" marker-end="url(#arr)"/><path d="M660 115 L686 115" class="thin" marker-end="url(#arr)"/><path d="M820 115 L846 115" class="thin" marker-end="url(#arr)"/>
          <text x="192" y="185" text-anchor="middle" class="small">lexing</text>
          <text x="322" y="185" text-anchor="middle" class="small">parsing +</text><text x="322" y="205" text-anchor="middle" class="small">macro expansion</text>
          <text x="452" y="185" text-anchor="middle" class="small">type checking,</text><text x="452" y="205" text-anchor="middle" class="small">trait solving</text>
          <text x="595" y="190" text-anchor="middle" class="small">ownership, borrows,</text><text x="595" y="210" text-anchor="middle" class="small">lifetimes, drops</text>
          <text x="755" y="185" text-anchor="middle" class="small">monomorphized,</text><text x="755" y="205" text-anchor="middle" class="small">optimised (O3)</text>
          <text x="917" y="185" text-anchor="middle" class="small">x86, ARM,</text><text x="917" y="205" text-anchor="middle" class="small">RISC-V, wasm…</text>
          <text x="500" y="40" text-anchor="middle" class="small">All the safety checks finish BEFORE code generation, so they cost nothing at runtime.</text>
        </svg>
      </figure>
    </div>

    <div class="block">
      <h3 class="block-title">🆓 Zero-cost in action</h3>
      <div class="grid g2">
        <div>${rs`
          // high-level, readable
          pub fn sum_even_squares(v: &[u32]) -> u32 {
              v.iter()
               .filter(|&&x| x % 2 == 0)
               .map(|&x| x * x)
               .sum()
          }`}</div>
        <div>${rs`
          // what it optimises into (conceptually)
          pub fn sum_even_squares(v: &[u32]) -> u32 {
              let mut total = 0;
              for i in 0..v.len() {        // no bounds checks: length known
                  let x = v[i];
                  if x & 1 == 0 { total += x * x; }
              }
              total                        // + often unrolled & vectorised (SIMD)
          }`}</div>
      </div>
      <p>No closure objects, no iterator objects, no allocations: the abstractions <b>disappear</b>. You can check yourself on <a href="https://godbolt.org" target="_blank" rel="noopener">Compiler Explorer (godbolt.org)</a>, which shows the assembly for any Rust snippet.</p>
    </div>

    <div class="block">
      <h3 class="block-title">📊 Roughly how fast? (illustrative)</h3>
      <p>Speed depends hugely on the program, but on CPU-heavy benchmarks (like the Benchmarks Game) the typical picture is:</p>
      ${bars([
        { label: "C / C++", v: 100, text: "baseline", c: "var(--teal)" },
        { label: "Rust 🦀", v: 98, text: "≈ same", c: "var(--rust)" },
        { label: "Go", v: 55, text: "~1.5-3× slower", c: "var(--blue)" },
        { label: "Java / C#", v: 50, text: "~1.5-3× slower, more memory", c: "var(--purple)" },
        { label: "JavaScript", v: 28, text: "~2-5× slower", c: "var(--yellow)" },
        { label: "Python", v: 6, text: "~30-100×", c: "var(--pink)" },
      ], "Illustrative bar lengths = relative speed on typical CPU-bound benchmarks. Real programs vary a lot; always measure your own.")}
      <div class="note green" style="margin-top:16px"><h4>🔋 Speed is also memory and energy</h4><p>No GC heap overhead means Rust services often use a fraction of the RAM of equivalent Java or Go services, and studies of language energy use put Rust right next to C. In the cloud, that's real money.</p></div>
    </div>

    <div class="block">
      <h3 class="block-title">⚙️ Turning the speed dial further</h3>
      ${code({ title: "Cargo.toml" })`
        [profile.release]
        opt-level = 3          # max optimisation (default for release)
        lto = "fat"            # link-time optimisation across all crates
        codegen-units = 1      # optimise the crate as one unit (slower build, faster code)
        panic = "abort"        # smaller binary, no unwinding
        debug = false
        # RUSTFLAGS="-C target-cpu=native" cargo build --release   → use your CPU's newest instructions`}
      ${table(["Speed tip", "Why it helps"], [
        ["Always measure <code>--release</code> builds", "debug builds can be 10-100× slower"],
        ["Pre-size: <code>Vec::with_capacity</code>, <code>String::with_capacity</code>", "avoid repeated reallocation"],
        ["Borrow instead of <code>clone()</code> in hot loops", "fewer allocations and copies"],
        ["Iterators over indexing", "bounds checks removed, vectorisation"],
        ["<code>&[T]</code> / <code>&str</code> parameters", "no copying; works with more types"],
        ["Profile first: <code>cargo flamegraph</code>, <code>perf</code>, criterion benches", "optimise the 5% that matters"],
        ["A faster allocator (mimalloc, jemalloc) for allocation-heavy apps", "one line in <code>main.rs</code>"],
      ])}
    </div>
    ${recap([
      "No GC, no runtime, ahead-of-time native code via <b>LLVM</b>.",
      "<b>Zero-cost abstractions</b>: iterators, generics, closures, async compile away.",
      "Safety checks (borrowck on MIR) happen at compile time, so they cost nothing at runtime.",
      "Use <code>--release</code>, LTO, <code>codegen-units = 1</code>, and profile before optimising.",
    ])}
    `,
  });

  /* ================= 31. Memory deep dive ================= */
  RS.add({
    id: "memory", part: "under", num: 31, level: 3, minutes: 22,
    title: "Memory management, deep dive",
    tag: "How C, Java, Python and Rust each clean up, and what Rust values really look like in memory.",
    html: () => `
    <div class="split rev">
      ${stage("towns", "Three towns, three ways to take out the rubbish")}
      <div>
        <p>Every program borrows memory from the computer and must give it back. There are four big strategies:</p>
        <div class="grid" style="gap:10px">
          <div class="card"><h4>✋ Manual (C)</h4><p>You call <code>malloc</code> and <code>free</code>. Fast, but forget = <b>leak</b>; twice = <b>double free</b>; too early = <b>use-after-free</b>.</p></div>
          <div class="card"><h4>🧹 Tracing GC (Java, Go, C#, JS)</h4><p>A collector periodically finds unreachable objects and frees them. Safe, but uses extra memory and CPU, with pauses you don't control.</p></div>
          <div class="card"><h4>🔢 Reference counting (Swift, Python, C++ shared_ptr)</h4><p>Each object counts its owners; frees at 0. Predictable, but every copy updates a counter, and cycles leak.</p></div>
          <div class="card" style="border-color:var(--rust);border-width:4px"><h4>🦀 Ownership (Rust)</h4><p>The compiler knows exactly when the single owner goes away and inserts the free there. As cheap as manual, as safe as GC. Rc/Arc are opt-in when you really need sharing.</p></div>
        </div>
      </div>
    </div>

    <div class="block">
      <h3 class="block-title">🧹 RAII &amp; Drop: clean-up you can't forget</h3>
      ${code({ run: true, out: "made A\nmade B\nin scope\ndropping B\ndropping A\nmade C\ndropped early: dropping C\nend of main" })`
        struct Noisy(&'static str);
        impl Drop for Noisy {
            fn drop(&mut self) { println!("dropping {}", self.0); }
        }

        fn main() {
            {
                let _a = Noisy("A"); println!("made A");
                let _b = Noisy("B"); println!("made B");
                println!("in scope");
            }                              // dropped in REVERSE order: B then A
            let c = Noisy("C"); println!("made C");
            print!("dropped early: ");
            drop(c);                       // std::mem::drop: drop it now
            println!("end of main");
        }`}
      <p>“Resource Acquisition Is Initialization”: the same mechanism closes <b>files</b>, <b>sockets</b> and <b>database connections</b>, and releases <b>locks</b>. Locals drop in reverse order of creation; struct fields drop in declaration order.</p>
    </div>

    <div class="block">
      <h3 class="block-title">📐 What values really look like</h3>
      ${tabs([
        { label: "String / Vec", html: mem({ stack: [{ name: "s: String (24 bytes)", cells: [["ptr", "•", "h"], ["len", "5"], ["cap", "8"]] }], heap: [{ id: "h", cells: ["h", "e", "l", "l", "o", { v: " ", c: "#fffaf0" }, { v: " ", c: "#fffaf0" }, { v: " ", c: "#fffaf0" }] }], caption: "3 words on the stack (on 64-bit: 24 bytes). Capacity may exceed length." }) },
        { label: "&str / &[T]", html: mem({ stack: [{ name: "slice: &str (16 bytes)", c: "var(--n-blue)", cells: [["ptr", "•", "h"], ["len", "3"]] }], heap: [{ id: "h", label: "any UTF-8 bytes (heap, stack or binary)", cells: ["a", "b", "c"] }], caption: "A fat pointer: address + length. No capacity, because it can't grow." }) },
        { label: "Box<T>", html: mem({ stack: [{ name: "b: Box<[i32; 3]> (8 bytes)", c: "var(--n-purple)", cells: [["ptr", "•", "h"]] }], heap: [{ id: "h", cells: ["1", "2", "3"] }], caption: "A thin pointer. Box<dyn Trait> is fat: data ptr + vtable ptr." }) },
        { label: "Option<Box<T>>", html: mem({ stack: [{ name: "Some(box): 8 bytes!", c: "var(--n-green)", cells: [["ptr", "•", "h"]] }, { name: "None: also 8 bytes", c: "var(--n-red)", cells: [["ptr", "0x0 (null)"]] }], heap: [{ id: "h", cells: ["42"] }], caption: "Niche optimisation: a Box can never be null, so Rust uses null to mean None. No extra tag byte!" }) },
        { label: "enum", html: mem({ stack: [{ name: "Shape::Rect(2.0, 3.0)", c: "var(--n-yellow)", cells: [["tag", "1 (Rect)"], ["data", "2.0"], ["", "3.0"]] }], caption: "An enum = tag + space for its largest variant." }) },
      ])}
      ${code({ run: true, out: "u8: 1  u32: 4  u64: 8  char: 4  bool: 1\nString: 24  &str: 16  Vec<u8>: 24\nBox<i32>: 8  Option<Box<i32>>: 8\n&u8: 8  Option<&u8>: 8\n(u8, u32): 8  ()  : 0" })`
        use std::mem::size_of;
        fn main() {
            println!("u8: {}  u32: {}  u64: {}  char: {}  bool: {}",
                size_of::<u8>(), size_of::<u32>(), size_of::<u64>(), size_of::<char>(), size_of::<bool>());
            println!("String: {}  &str: {}  Vec<u8>: {}",
                size_of::<String>(), size_of::<&str>(), size_of::<Vec<u8>>());
            println!("Box<i32>: {}  Option<Box<i32>>: {}",
                size_of::<Box<i32>>(), size_of::<Option<Box<i32>>>());
            println!("&u8: {}  Option<&u8>: {}", size_of::<&u8>(), size_of::<Option<&u8>>());
            println!("(u8, u32): {}  ()  : {}", size_of::<(u8, u32)>(), size_of::<()>());
        }`}
    </div>

    <div class="block">
      <h3 class="block-title">🧱 Alignment, padding &amp; layout</h3>
      <p>CPUs like values at addresses that are multiples of their size (<b>alignment</b>). So a struct with a <code>u8</code> and a <code>u32</code> takes 8 bytes, not 5: 3 bytes of <b>padding</b>. Rust is free to <b>reorder fields</b> to minimise padding (unlike C), unless you ask for C layout:</p>
      ${rs`
        struct A { a: u8, b: u32, c: u8 }          // Rust may reorder → 8 bytes
        #[repr(C)] struct B { a: u8, b: u32, c: u8 }  // C order, exactly → 12 bytes (needed for FFI)
        #[repr(u8)] enum Color { Red = 1, Green = 2 } // choose the tag type`}
    </div>

    <div class="block">
      <h3 class="block-title">💧 Is leaking memory “safe”?</h3>
      <p>Surprisingly: yes. Rust guarantees <b>memory safety</b> (no invalid access), not “no leaks”. Leaks are possible through <code>Rc</code> cycles or on purpose with <code>Box::leak</code> / <code>std::mem::forget</code>. They waste memory but can't corrupt it. In practice, ownership makes accidental leaks rare.</p>
      <div class="grid g2">
        <div class="note"><h4>🔧 Useful std::mem tools</h4><p><code>mem::swap(&mut a, &mut b)</code>, <code>mem::replace(&mut x, new)</code> and <code>mem::take(&mut x)</code> (leave a Default behind) let you move values out of <code>&mut</code> references safely.</p></div>
        <div class="note blue"><h4>🏟️ Arenas</h4><p>For many small objects with the same lifetime (compilers, games), crates like <b>bumpalo</b> allocate from one big block and free it all at once: very fast.</p></div>
      </div>
    </div>
    ${recap([
      "Strategies: manual (C), tracing GC (Java/Go), refcount (Swift/Python), <b>ownership</b> (Rust).",
      "<b>RAII/Drop</b>: memory, files, locks are released at scope end, in reverse order.",
      "Layouts: String/Vec = ptr+len+cap; slices = ptr+len; Box = ptr; <code>Option&lt;Box&gt;</code> uses the null niche.",
      "Rust reorders fields to cut padding; <code>#[repr(C)]</code> for C layout. Leaks are memory-safe but avoidable.",
    ])}
    `,
  });

  /* ================= 32. Unsafe & FFI ================= */
  RS.add({
    id: "unsafe-ffi", part: "under", num: 32, level: 4, minutes: 18,
    title: "Unsafe Rust & talking to C",
    tag: "A fenced area where you promise the compiler “trust me”, and how Rust talks to other languages.",
    html: () => `
    <div class="split">
      <div>
        <p>The compiler is careful, so careful it sometimes rejects code that's actually fine (like talking to hardware, or building a super-fast data structure). For those cases Rust has <code>unsafe</code>: a block where <b>you</b> take responsibility for a few extra powers.</p>
        ${eli5(`<p>A construction site has a <b>fenced zone</b> 🚧 with a sign: “Hard hats only, experts inside”. Most of the city is safe for everyone. Inside the fence, workers use dangerous tools carefully, and build safe <b>bridges</b> that everyone else walks over without worrying.</p>`, "🚧")}
      </div>
      ${stage("unsafe", "The fenced zone inside a safe wrapper")}
    </div>

    <div class="block">
      <h3 class="block-title">🦸 The five unsafe superpowers</h3>
      <p>Inside <code>unsafe { }</code> you may:</p>
      <div class="grid g3">
        <div class="card"><h4>1. Dereference raw pointers</h4><p><code>*const T</code> and <code>*mut T</code>: pointers with no borrow rules, may be null or dangling.</p></div>
        <div class="card"><h4>2. Call unsafe functions</h4><p>Functions marked <code>unsafe fn</code>, including C functions over FFI.</p></div>
        <div class="card"><h4>3. Access/modify <code>static mut</code></h4><p>Global mutable variables (racy across threads).</p></div>
        <div class="card"><h4>4. Implement unsafe traits</h4><p>Like <code>unsafe impl Send for MyType {}</code>.</p></div>
        <div class="card"><h4>5. Access union fields</h4><p>Unions overlay several types in the same bytes (mostly for C interop).</p></div>
        <div class="card" style="background:var(--n-green);color:var(--n-ink)"><h4>✅ Still checked!</h4><p><code>unsafe</code> does <b>not</b> switch off the borrow checker or type checker. It only unlocks these five things.</p></div>
      </div>
      ${code({ run: true, out: "x = 5, through raw pointer = 5\nafter write = 10" })`
        fn main() {
            let mut x = 5;
            let p = &mut x as *mut i32;      // making raw pointers is safe…
            unsafe {
                println!("x = 5, through raw pointer = {}", *p);   // …using them is unsafe
                *p = 10;
            }
            println!("after write = {x}");
        }`}
    </div>

    <div class="block">
      <h3 class="block-title">🌉 Safe abstractions over unsafe code</h3>
      <p>The real pattern: keep <code>unsafe</code> <b>tiny</b>, put it inside a function or type whose <b>public API is safe</b>, and document why it's correct. The standard library does exactly this: <code>Vec</code>, <code>String</code>, <code>HashMap</code>, <code>Mutex</code> are built on unsafe code, but you use them safely.</p>
      ${code({ run: true, out: "[1, 2, 3] | [4, 5, 6]" })`
        /// Split a slice into two mutable halves (like std's split_at_mut).
        fn split_at_mut(v: &mut [i32], mid: usize) -> (&mut [i32], &mut [i32]) {
            let len = v.len();
            let ptr = v.as_mut_ptr();
            assert!(mid <= len);                          // our safety check
            // SAFETY: the two halves don't overlap and both are inside v.
            unsafe {
                (std::slice::from_raw_parts_mut(ptr, mid),
                 std::slice::from_raw_parts_mut(ptr.add(mid), len - mid))
            }
        }

        fn main() {
            let mut v = [1, 2, 3, 4, 5, 6];
            let (a, b) = split_at_mut(&mut v, 3);
            println!("{a:?} | {b:?}");
        }`}
      <div class="note pink"><h4>💥 Undefined behaviour (UB)</h4><p>If unsafe code breaks the rules (dangling pointer, data race, two <code>&mut</code> to the same thing, invalid <code>bool</code>…), the program has <b>UB</b>: anything may happen, including “works on my machine”. Test unsafe code with <b>Miri</b> (<code>cargo +nightly miri test</code>), an interpreter that detects most UB.</p></div>
    </div>

    <div class="block">
      <h3 class="block-title">📞 FFI: calling C, and being called from C</h3>
      ${tabs([
        { label: "Rust → C", html: rs`
          unsafe extern "C" {                 // 2024 edition: extern blocks say "unsafe"
              fn abs(input: i32) -> i32;      // from the C standard library
              fn strlen(s: *const std::ffi::c_char) -> usize;
          }

          fn main() {
              let s = std::ffi::CString::new("hello").unwrap();
              unsafe {
                  println!("{}", abs(-3));
                  println!("{}", strlen(s.as_ptr()));
              }
          }` + "<p>Foreign functions are <code>unsafe</code> to call because Rust can't check what C does. <b>bindgen</b> generates these declarations from C headers automatically.</p>" },
        { label: "C → Rust", html: rs`
          #[unsafe(no_mangle)]                       // keep the symbol name "add" (2024 edition syntax)
          pub extern "C" fn add(a: i32, b: i32) -> i32 {
              a + b
          }
          // Cargo.toml: [lib] crate-type = ["cdylib"]  → a .so / .dll / .dylib C can load` + "<p><b>cbindgen</b> writes the matching C header for you.</p>" },
        { label: "Rust ↔ Python / JS / others", html: `<div class="grid g2"><div class="card"><h4>🐍 PyO3 + maturin</h4><p>Write Python modules in Rust. Used by Pydantic, Polars, ruff, uv, cryptography, tokenizers.</p></div><div class="card"><h4>🟩 napi-rs / neon</h4><p>Node.js native modules in Rust. Used by SWC, Rspack, Biome, Turbopack tooling.</p></div><div class="card"><h4>🧩 wasm-bindgen</h4><p>Rust ↔ JavaScript in the browser ({{ch:wasm}}).</p></div><div class="card"><h4>📱 UniFFI</h4><p>One Rust core, bindings for Kotlin, Swift and Python (used by Mozilla for Firefox mobile).</p></div></div>` },
      ])}
    </div>

    <div class="block">
      <h3 class="block-title">✅ Unsafe checklist</h3>
      ${RS.checklist("unsafe", [
        "Do I really need unsafe? (Is there a safe std function or crate?)",
        "The unsafe block is as small as possible",
        "Every unsafe block has a <code>// SAFETY:</code> comment explaining why it's sound",
        "Every <code>unsafe fn</code> has a <code># Safety</code> doc section listing the caller's duties",
        "The public API around it is safe: no input can cause UB",
        "Tested with Miri (and sanitizers for FFI)",
        "Crate uses <code>#![forbid(unsafe_code)]</code> where unsafe isn't needed",
      ])}
    </div>
    <div class="block">
      <h3 class="block-title">🧱 The building blocks inside unsafe code</h3>
      <p>When you read the source of <code>Vec</code>, <code>RefCell</code> or <code>Mutex</code>, these are the bricks they're made of:</p>
      ${table(["Item", "What it is", "Who uses it"], [
        ["<code>UnsafeCell&lt;T&gt;</code>", "the <b>only</b> legal way to change data behind a shared <code>&</code>", "<code>Cell</code>, <code>RefCell</code>, <code>Mutex</code>, atomics: all interior mutability"],
        ["<code>MaybeUninit&lt;T&gt;</code>", "memory that may not be initialised yet", "fast buffers, arrays filled one slot at a time"],
        ["<code>ManuallyDrop&lt;T&gt;</code>", "turns off the automatic <code>drop</code> for a value", "handing ownership to C, custom containers"],
        ["<code>NonNull&lt;T&gt;</code>", "a raw pointer promised never to be null (and covariant)", "the inside of <code>Box</code>, <code>Vec</code>, linked lists"],
        ["<code>union</code>", "several fields sharing the same bytes; reading one is <code>unsafe</code>", "C interop, bit tricks"],
        ["<code>asm!</code>", "inline assembly for one exact CPU instruction", "kernels, crypto, embedded"],
        ["<code>#[global_allocator]</code>", "swap the memory allocator for the whole program", "mimalloc / jemalloc for speed"],
      ])}
      <div class="grid g3">
        <div class="card"><h4>union</h4>${rs`
          #[repr(C)]
          union Bits { f: f32, u: u32 }

          let b = Bits { f: 1.0 };
          let raw = unsafe { b.u }; // 0x3f80_0000
          // (safe way: 1.0f32.to_bits())`}</div>
        <div class="card"><h4>asm!</h4>${rs`
          use std::arch::asm;

          let x: u64;
          unsafe {
              asm!("mov {}, 42", out(reg) x); // x86-64
          }
          assert_eq!(x, 42);`}</div>
        <div class="card"><h4>global allocator</h4>${rs`
          use mimalloc::MiMalloc;

          #[global_allocator]
          static GLOBAL: MiMalloc = MiMalloc;
          // every Box, Vec, String now
          // allocates with mimalloc`}</div>
      </div>
    </div>

    <div class="block">
      <h3 class="block-title">🤝 Talking to C++ (and why it's harder than C)</h3>
      <p>C has a simple, stable ABI. C++ has templates, overloading, exceptions and classes, with no stable ABI, so Rust can't call it directly. The <b>cxx</b> crate generates a <b>safe bridge</b> on both sides from one description:</p>
      ${rs`
        #[cxx::bridge]
        mod ffi {
            unsafe extern "C++" {
                include!("demo/include/blobstore.h");
                type BlobStore;                                 // an opaque C++ class
                fn new_blobstore() -> UniquePtr<BlobStore>;     // std::unique_ptr, owned safely
                fn put(self: Pin<&mut BlobStore>, data: &[u8]) -> u64;
            }
        }`}
      <p>Chromium, Android and other big C++ codebases add Rust this way, one component at a time. Google's <b>Crubit</b> and the newer <b>autocxx</b> aim to make it even more automatic.</p>
    </div>
    ${recap([
      "<code>unsafe</code> unlocks 5 powers (raw pointer deref, unsafe fns, static mut, unsafe traits, unions); everything else is still checked.",
      "Wrap tiny unsafe cores in safe APIs, with <code>// SAFETY:</code> comments. std does the same.",
      "Breaking the rules = undefined behaviour. Test with <b>Miri</b>.",
      "FFI: <code>extern \"C\"</code>, <code>#[unsafe(no_mangle)]</code>, bindgen/cbindgen, PyO3, napi-rs, UniFFI.",
    ])}
    `,
  });
})();
