/* Bonus — cheat sheet, glossary, final quiz, next steps */
(function () {
  const { table, quiz, checklist, esc } = RS;

  /* ================= Cheat sheet ================= */
  RS.add({
    id: "cheatsheet", part: "bonus", num: null, minutes: 10,
    title: "The one-page cheat sheet",
    tag: "Everything from the book on one page. Bookmark it!",
    html: () => `
    <div class="grid g2">
      <div>
        <h4>🧱 Basics</h4>
        ${rs`
          let x = 5;                 // immutable
          let mut y = 5;             // mutable
          let z: u64 = 5;            // annotated
          const MAX: u32 = 10;       // constant
          let (a, b) = (1, "two");   // tuple destructuring
          let arr = [0u8; 4];        // array
          let v = vec![1, 2, 3];     // Vec
          let s = String::from("hi");
          let t: &str = &s[..1];     // slice
          fn add(a: i32, b: i32) -> i32 { a + b }`}
        <h4>🔁 Control flow</h4>
        ${rs`
          let kind = if n > 0 { "pos" } else { "neg" };
          for i in 0..10 { }         // 0..=10 includes 10
          while cond { }
          let r = loop { break 42; };
          match x { 0 => a(), 1 | 2 => b(), 3..=9 => c(), _ => d() }
          if let Some(v) = opt { }
          let Some(v) = opt else { return };`}
        <h4>🏗️ Types</h4>
        ${rs`
          struct P { x: f64, y: f64 }
          struct Id(u32);
          enum Msg { Quit, Move { x: i32 }, Say(String) }
          impl P {
              fn new(x: f64, y: f64) -> Self { P { x, y } }
              fn len(&self) -> f64 { (self.x * self.x + self.y * self.y).sqrt() }
              fn scale(&mut self, k: f64) { self.x *= k; self.y *= k; }
          }`}
      </div>
      <div>
        <h4>🧸 Ownership &amp; borrowing</h4>
        ${rs`
          let a = s;            // move (s unusable now)
          let b = a.clone();    // deep copy
          f(&b);                // shared borrow  (many allowed)
          g(&mut c);            // mutable borrow (only one, no readers)
          *r += 1;              // deref a &mut
          fn first<'a>(x: &'a str, y: &str) -> &'a str { x }`}
        <h4>❓ Option &amp; Result</h4>
        ${rs`
          let v = maybe.unwrap_or(0);
          let w = maybe.map(|x| x * 2);
          let n: i32 = text.parse()?;          // early-return on Err
          let o = res.ok();  let r = opt.ok_or("missing")?;
          fn main() -> Result<(), Box<dyn std::error::Error>> { Ok(()) }`}
        <h4>🧩 Traits &amp; generics</h4>
        ${rs`
          trait Speak { fn hi(&self) -> String { "hi".into() } }
          impl Speak for P {}
          fn talk(x: &impl Speak) {}
          fn big<T: PartialOrd + Copy>(a: T, b: T) -> T { if a > b { a } else { b } }
          let zoo: Vec<Box<dyn Speak>> = vec![];
          #[derive(Debug, Clone, PartialEq, Default)]`}
        <h4>🔁 Iterators &amp; closures</h4>
        ${rs`
          let evens: Vec<_> = v.iter().filter(|x| *x % 2 == 0).collect();
          let total: i32 = v.iter().map(|x| x * x).sum();
          for (i, x) in v.iter().enumerate() {}
          let add = |a, b| a + b;   let owned = move || data.len();
          v.retain(|x| *x > 0);  v.sort_unstable();  v.dedup();  v.binary_search(&7);`}
      </div>
    </div>
    <div class="grid g2 block">
      <div>
        <h4>🗄️ Files, input &amp; the outside world</h4>
        ${rs`
          let args: Vec<String> = std::env::args().collect();
          let text = std::fs::read_to_string("in.txt")?;
          std::fs::write("out.txt", text.to_uppercase())?;
          for line in BufReader::new(File::open(p)?).lines() { let line = line?; }
          for line in io::stdin().lock().lines() { }
          let home = std::env::var("HOME")?;
          let out = Command::new("git").arg("status").output()?;
          let path = Path::new("dir").join("file.txt");
          eprintln!("errors go to stderr");
          fn main() -> ExitCode { ExitCode::from(2) }`}
      </div>
      <div>
        <h4>🧬 Advanced syntax you'll read</h4>
        ${rs`
          fn show<T: ?Sized + Debug>(x: &T) {}      // also accepts str, [T], dyn
          fn fail() -> ! { panic!() }               // never returns
          type Res<T> = Result<T, MyError>;         // alias (nickname)
          const fn kib(n: usize) -> usize { n * 1024 }
          where F: for<'a> Fn(&'a str) -> &'a str   // any lifetime (HRTB)
          type Item<'a> where Self: 'a;             // GAT
          let n: u8 = u8::try_from(300_u32)?;       // fallible conversion
          #[cfg(test)]  #[cfg(target_os = "linux")]  #[must_use]  #[inline]
          static CONF: LazyLock<Config> = LazyLock::new(load);`}
      </div>
    </div>
    <div class="grid g3 block">
      <div class="card"><h4>🧠 Smart pointers</h4><p><code>Box</code> heap · <code>Rc</code> shared (1 thread) · <code>Arc</code> shared (threads) · <code>RefCell</code> runtime borrow · <code>Mutex</code>/<code>RwLock</code> locked sharing · <code>Weak</code> no-own link · <code>Cow</code> borrow-or-own</p></div>
      <div class="card"><h4>🧵 Concurrency</h4><p><code>thread::spawn(move || …)</code> · <code>thread::scope</code> · <code>mpsc::channel()</code> · <code>Arc&lt;Mutex&lt;T&gt;&gt;</code> · atomics · <code>Send</code>/<code>Sync</code> · <code>OnceLock</code>/<code>LazyLock</code> · <code>Condvar</code> · <code>Barrier</code> · <code>thread_local!</code> · rayon <code>par_iter</code> · tokio <code>async</code>/<code>.await</code>, <code>join!</code>, <code>select!</code>, <code>spawn</code></p></div>
      <div class="card"><h4>📦 Cargo</h4><p><code>new</code> · <code>check</code> · <code>build --release</code> · <code>run</code> · <code>test</code> · <code>add</code> · <code>fmt</code> · <code>clippy</code> · <code>doc --open</code> · <code>update</code> · <code>tree</code> · <code>install</code> · <code>publish</code> · <code>build.rs</code></p></div>
    </div>
    ${table(["You want…", "Reach for"], [
      ["a list", "<code>Vec&lt;T&gt;</code>"], ["key → value", "<code>HashMap</code> (or <code>BTreeMap</code> sorted)"], ["unique items", "<code>HashSet</code>"],
      ["text param", "<code>&str</code>"], ["owned text", "<code>String</code>"], ["maybe a value", "<code>Option&lt;T&gt;</code>"], ["might fail", "<code>Result&lt;T, E&gt;</code>"],
      ["app errors", "<code>anyhow</code>"], ["library errors", "<code>thiserror</code>"], ["JSON", "<code>serde</code> + <code>serde_json</code>"], ["CLI args", "<code>clap</code>"],
      ["HTTP server", "<code>axum</code> + <code>tokio</code>"], ["HTTP client", "<code>reqwest</code>"], ["logging", "<code>tracing</code>"], ["parallel loops", "<code>rayon</code>"], ["random numbers", "<code>rand</code>"],
    ])}
    `,
  });

  /* ================= Glossary ================= */
  const GLOSS = [
    ["Allocation", "Asking for memory on the heap (Box, Vec, String do it)."], ["Arc", "Atomically reference-counted pointer: shared ownership across threads."],
    ["Associated function", "A function in an impl without self, called as Type::name() (e.g. new)."], ["Associated type", "A type chosen by each trait impl, like Iterator::Item."],
    ["async / await", "Syntax for futures: async fn returns a lazy Future; .await runs it, yielding while it waits."], ["Attribute", "#[...] metadata for the compiler: derive, test, cfg, inline…"],
    ["Binary crate", "A crate that builds an executable (has fn main)."], ["Borrow", "Taking a reference (&T or &mut T) to a value without owning it."],
    ["Borrow checker", "The compiler pass (on MIR) that enforces ownership, borrowing and lifetimes."], ["Box", "Smart pointer that owns a value on the heap."],
    ["Cargo", "Rust's build tool and package manager."], ["Clippy", "The official linter with hundreds of helpful lints."],
    ["Clone", "Trait for explicit (often deep) copies via .clone()."], ["Closure", "An anonymous function that can capture variables: |x| x + 1."],
    ["Copy", "Marker trait for types duplicated by simple bit-copy (integers, bool, char, &T)."], ["Crate", "A compilation unit: a library or a binary. Shared on crates.io."],
    ["Data race", "Two threads accessing the same memory at once, at least one writing, without sync. Impossible in safe Rust."], ["Deref", "Trait that lets a type act like a reference (*x, auto-deref, deref coercion)."],
    ["Derive", "#[derive(Trait)]: auto-generate a trait implementation."], ["Drop", "Trait whose drop() runs when a value goes out of scope (RAII)."],
    ["dyn Trait", "A trait object: some type implementing Trait, resolved at runtime via a vtable."], ["Edition", "A language version (2015, 2018, 2021, 2024) chosen per crate; editions interoperate."],
    ["Enum", "A type that is one of several variants, each optionally holding data."], ["Executor / runtime", "Library (e.g. tokio) that polls futures to completion."],
    ["Fat pointer", "A pointer plus extra info: slices (ptr + len) and trait objects (ptr + vtable)."], ["FFI", "Foreign Function Interface: calling C (or being called) across languages."],
    ["Fn / FnMut / FnOnce", "Closure traits: read captures / change captures / consume captures."], ["Future", "A value representing an async computation that will finish later."],
    ["Generics", "Code parameterised by types: fn f<T>(x: T)."], ["Heap", "Memory for values of dynamic size or lifetime, reached via pointers."],
    ["Immutable", "Can't be changed. Rust variables are immutable by default."], ["impl Trait", "“Some type that implements Trait”, in argument or return position."],
    ["Interior mutability", "Changing data through a shared reference using Cell, RefCell, Mutex or atomics."], ["Iterator", "Trait with next() -> Option<Item>; unlocks map, filter, collect…"],
    ["Lifetime", "How long a reference is valid; written 'a when the compiler needs help."], ["Lifetime elision", "Rules that let you omit most lifetime annotations."],
    ["LLVM", "The compiler back-end Rust uses to optimise and generate machine code."], ["Macro", "Code that generates code at compile time; called with name!()."],
    ["match", "Exhaustive pattern matching expression."], ["MIR", "Mid-level Intermediate Representation; where borrow checking happens."],
    ["Module", "A namespace inside a crate, made with mod; items are private by default."], ["Monomorphization", "Generating a specialised copy of generic code for each concrete type."],
    ["Move", "Transferring ownership; the old variable can no longer be used."], ["mut", "Keyword making a variable or reference mutable."],
    ["Mutex", "Mutual-exclusion lock that owns its data; access only via lock()."], ["NLL", "Non-Lexical Lifetimes: borrows end at their last use, not at the end of the block."],
    ["no_std", "Code that runs without the standard library (embedded, kernels)."], ["Option", "Some(T) or None: Rust's replacement for null."],
    ["Orphan rule", "You may implement a trait for a type only if one of them is local to your crate."], ["Ownership", "Each value has one owner; when the owner goes out of scope, the value is dropped."],
    ["Panic", "Unrecoverable error: unwinds (or aborts) the thread with a message."], ["Pattern", "A shape to match or destructure: Some(x), (a, b), Point { x, .. }, 1..=5."],
    ["Pin", "A pointer guaranteeing its target won't move; needed for self-referential futures."], ["Prelude", "Names imported into every module automatically (Vec, Option, Some, Ok, Clone…)."],
    ["Proc macro", "A Rust function that transforms token streams: derive, attribute or function-like."], ["RAII", "Resource Acquisition Is Initialization: release resources in Drop at scope end."],
    ["Rc", "Single-threaded reference-counted pointer for shared ownership."], ["RefCell", "Interior mutability with borrow rules checked at runtime (panics on violation)."],
    ["Reference", "A non-owning pointer: &T (shared) or &mut T (exclusive)."], ["Result", "Ok(T) or Err(E): Rust's way to return errors."],
    ["rustc", "The Rust compiler."], ["rustup", "Installer and toolchain manager."],
    ["Scope", "The region of code where a variable is valid, usually a { } block."], ["Send", "Marker trait: safe to move to another thread."],
    ["Shadowing", "Declaring a new variable with the same name, hiding the old one."], ["Slice", "A view into contiguous data: &[T] or &str."],
    ["Smart pointer", "A struct acting like a pointer with extra behaviour (Box, Rc, Arc, String, Vec)."], ["Stack", "Fast memory for fixed-size locals, organised in frames per function call."],
    ["'static", "Lifetime of the whole program; or a bound meaning “no short-lived borrows”."], ["String / &str", "Owned growable UTF-8 text / borrowed text slice."],
    ["Struct", "A custom type with named (or positional) fields."], ["Sync", "Marker trait: safe to share &T between threads."],
    ["Trait", "A set of methods types can implement; Rust's interfaces."], ["Trait bound", "A requirement on a generic: T: Display + Clone."],
    ["Turbofish", "::<T> syntax to specify generic types on a call: parse::<u8>()."], ["Undefined behaviour", "What happens when unsafe code breaks the rules: anything. Safe Rust can't cause it."],
    ["unsafe", "Block/fn where you may use 5 extra powers and promise soundness yourself."], ["Unit ()", "The empty tuple; the “nothing” value of functions without a return."],
    ["Vec", "Growable array on the heap (ptr, len, capacity)."], ["vtable", "Table of function pointers used for dynamic dispatch with dyn Trait."],
    ["WebAssembly", "Portable binary format; Rust compiles to it for browsers and sandboxes."], ["Zero-cost abstraction", "A high-level feature that compiles to code as fast as hand-written low-level code."],
    ["Arena", "Storing many nodes in one Vec and linking them by index instead of pointers. The easy way to build graphs in Rust."],
    ["Barrier", "Makes N threads wait at a point until all of them have arrived."], ["build.rs", "A build script Cargo runs before compiling your crate: generate code, compile C, set cfg flags."],
    ["cfg", "Conditional compilation: #[cfg(...)] removes code unless a condition (OS, feature, test) holds. cfg!() is the true/false version."],
    ["clap", "The most popular crate for parsing command-line arguments; derive it from a struct."], ["Condvar", "Condition variable: lets a thread sleep until another thread notifies it, used with a Mutex."],
    ["const fn", "A function that can run at compile time, so its result can fill constants or array lengths."], ["crates.io", "The public registry of Rust packages; cargo publish uploads there and docs.rs builds the docs."],
    ["Deref coercion", "Rust automatically turns &String into &str, &Vec<T> into &[T], &Box<T> into &T when a function needs it."],
    ["DST (dynamically sized type)", "A type whose size is only known at runtime: str, [T], dyn Trait. Always used behind a pointer."],
    ["ExitCode", "What main can return to tell the OS how the program ended: 0 = success, anything else = failure."],
    ["GAT (generic associated type)", "An associated type with its own generic parameters, e.g. type Item<'a>. Enables lending iterators."],
    ["HRTB (for<'a>)", "Higher-ranked trait bound: “for any lifetime 'a”. Usually written for you by lifetime elision."],
    ["Infallible", "An enum with no values: Result<T, Infallible> can never be Err."], ["JoinSet", "A tokio collection of spawned tasks you can await one by one as they finish."],
    ["LazyLock / OnceLock", "Values initialised once, on first use, safely across threads. Great for globals."],
    ["ManuallyDrop", "A wrapper that stops Rust from dropping a value automatically."], ["MaybeUninit", "Memory that might not be initialised yet. Used in unsafe code for fast buffers."],
    ["Memory ordering", "Relaxed, Acquire, Release, AcqRel, SeqCst: how much an atomic operation promises about other memory seen by other threads."],
    ["Never type (!)", "The type of expressions that never produce a value (panic!, loop, return, continue). It fits wherever any type is expected."],
    ["OsString / OsStr", "Text the operating system uses (file names, env vars), which may not be valid UTF-8."], ["PathBuf / Path", "Owned / borrowed file paths with methods like join, extension and parent."],
    ["Poisoning", "A Mutex becomes poisoned if a thread panics while holding it, so later users know the data may be inconsistent."],
    ["Release train", "Rust ships a new stable version every 6 weeks: nightly → beta → stable."], ["RFC", "Request for Comments: the public design document process for changing Rust."],
    ["Self-referential struct", "A struct holding a reference to its own data. Hard in Rust because moving it would break the reference."],
    ["stdin / stdout / stderr", "A program's standard input, normal output (results) and error output (messages)."], ["Stream", "The async version of an Iterator: values that arrive over time."],
    ["thread_local!", "Declares a static where every thread gets its own separate copy."], ["TryFrom / TryInto", "Conversions that can fail and return a Result, like u8::try_from(300)."],
    ["Type alias", "type Name = SomeLongType; a nickname, not a new type."], ["union", "Fields that share the same memory; reading one is unsafe. Mostly for C interop."],
    ["UnsafeCell", "The primitive behind all interior mutability: the only legal way to mutate through a shared reference."],
    ["Unwinding", "What a panic does by default: walk back up the stack, dropping every owned value, then end the thread."],
    ["Variance", "Rules for when a type with a longer lifetime can be used where a shorter one is expected (yes for &T, not through &mut T)."],
    ["ZST (zero-sized type)", "A type that takes no memory: (), unit structs, PhantomData. Exists only for the type checker."],
    ["Error source", "The cause one layer down an error chain, returned by Error::source(). Walk it to print “caused by…” lines."],
    ["Fuzzing", "Feeding a program huge amounts of mutated random input to find crashes (cargo fuzz)."],
    ["Grapheme", "What a reader sees as one character; may be several chars glued together (👨‍👩‍👧 is 5 chars, 1 grapheme)."],
    ["Kani", "A model checker that proves assertions hold for every possible input."], ["let chains", "if let A = x && let B = y && cond { } in one if (2024 edition, Rust 1.88)."],
    ["loom", "A testing tool that runs concurrent code under every possible thread interleaving."], ["Mock", "A fake implementation of a trait used in tests (mockall generates them)."],
    ["MSRV", "Minimum Supported Rust Version, set with rust-version in Cargo.toml."], ["Supply chain", "All the code you depend on, and where it comes from. Checked with cargo audit, deny and vet."],
    ["Trait upcasting", "Turning a &dyn SubTrait into a &dyn SuperTrait (stable since Rust 1.86)."],
  ];
  RS.add({
    id: "glossary", part: "bonus", num: null, minutes: 8,
    title: "Glossary",
    tag: "Every Rust word from the book, in plain language. Type to search.",
    html: () => `
      <input class="search" type="search" placeholder="🔍 Search the glossary… (try 'borrow')" data-search="#gloss" aria-label="Search the glossary">
      <div class="gloss" id="gloss">${GLOSS.slice().sort((a, b) => a[0].replace(/^\W+/, "").localeCompare(b[0].replace(/^\W+/, ""), "en", { sensitivity: "base" })).map(([t, d]) => `<div><b>${esc(t)}</b><p>${esc(d)}</p></div>`).join("")}</div>
    `,
  });

  /* ================= Final quiz ================= */
  RS.add({
    id: "final-quiz", part: "bonus", num: null, minutes: 15,
    title: "The big final quiz",
    tag: "28 questions across the whole book. 70% or more = honorary Rustacean 🦀.",
    html: () => `
    <div class="block">
      ${quiz([
        { q: "Which is NOT one of the ownership rules?", opts: ["Each value has one owner", "Only one owner at a time", "Values are freed by a garbage collector", "When the owner goes out of scope, the value is dropped"], ok: 2, why: "Rust has no GC; drop happens at scope end." },
        { q: "After <code>let b = a;</code> where <code>a: String</code>…", opts: ["both are usable", "a is moved and unusable", "a is cloned"], ok: 1, why: "String isn't Copy, so it moves." },
        { q: "The borrowing rule is:", opts: ["many &mut OR one &", "many & OR one &mut", "any mix is fine"], ok: 1, why: "Aliasing XOR mutation." },
        { q: "What does <code>?</code> do?", opts: ["Makes a value optional", "Returns early on Err/None", "Prints debug info"], ok: 1, why: "It's the try operator." },
        { q: "Best type for a function parameter that just reads a list of numbers?", opts: ["<code>Vec&lt;i32&gt;</code>", "<code>&Vec&lt;i32&gt;</code>", "<code>&[i32]</code>"], ok: 2, why: "A slice accepts arrays, Vecs and sub-slices without taking ownership." },
        { q: "Which smart pointer shares ownership across threads?", opts: ["Rc", "Box", "Arc", "RefCell"], ok: 2, why: "Arc uses an atomic counter." },
        { q: "Why does <code>Rc</code> fail to compile with <code>thread::spawn</code>?", opts: ["Rc is not Send", "Rc is too slow", "Rc has no Clone"], ok: 0, why: "Its counter isn't atomic, so it isn't Send." },
        { q: "<code>\"🦀\".len()</code> returns…", opts: ["1", "2", "4"], ok: 2, why: "Bytes of UTF-8." },
        { q: "Monomorphization means…", opts: ["generics get a specialised copy per type", "one shared copy via vtables", "runtime type checks"], ok: 0, why: "That's why generics are zero-cost." },
        { q: "A <code>&dyn Trait</code> is made of…", opts: ["one pointer", "data pointer + vtable pointer", "a copy of the value"], ok: 1, why: "A fat pointer." },
        { q: "Which closure trait can only be called once?", opts: ["Fn", "FnMut", "FnOnce"], ok: 2, why: "It consumes what it captured." },
        { q: "Iterator adapters like <code>map</code> run when…", opts: ["you call them", "a consumer like collect/sum pulls items"], ok: 1, why: "Iterators are lazy." },
        { q: "Calling an <code>async fn</code> without <code>.await</code>…", opts: ["runs it in the background", "creates a future that does nothing yet"], ok: 1, why: "Futures are lazy too." },
        { q: "Which is a good reason for <code>unsafe</code>?", opts: ["Silencing borrow errors", "Calling a C library", "Making code look advanced"], ok: 1, why: "FFI, hardware access and building safe abstractions are the legit uses." },
        { q: "<code>Option&lt;Box&lt;T&gt;&gt;</code> takes how many bytes on 64-bit?", opts: ["8", "16", "9"], ok: 0, why: "Niche optimisation uses the null pointer for None." },
        { q: "What does <code>cargo clippy</code> do?", opts: ["Formats code", "Lints code with helpful suggestions", "Publishes the crate"], ok: 1, why: "fmt formats; clippy lints." },
        { q: "Where do integration tests live?", opts: ["src/tests.rs", "tests/ folder", "Cargo.toml"], ok: 1, why: "Each file in tests/ is its own crate." },
        { q: "Which tool turns Rust into a browser-ready npm package?", opts: ["wasm-pack", "rustup", "Miri"], ok: 0, why: "wasm-pack + wasm-bindgen." },
        { q: "A struct field without <code>pub</code> is…", opts: ["public", "private to its module", "read-only everywhere"], ok: 1, why: "Private by default." },
        { q: "Rust replaces exceptions with…", opts: ["Result and panic", "try/catch", "error codes as integers"], ok: 0, why: "Result for recoverable errors, panic for bugs." },
        { q: "Which of these can you NOT store directly in a local variable?", opts: ["<code>&str</code>", "<code>str</code>", "<code>Box&lt;str&gt;</code>"], ok: 1, why: "<code>str</code> is unsized; the other two are pointers of known size." },
        { q: "A match arm that runs <code>continue</code> has which type?", opts: ["<code>()</code>", "<code>!</code> (never)", "<code>bool</code>"], ok: 1, why: "It never produces a value, so it fits next to arms of any type." },
        { q: "Where should a CLI print its error messages?", opts: ["stdout", "stderr", "a log file only"], ok: 1, why: "stdout is for results that may be piped; messages go to stderr." },
        { q: "The easiest borrow-checker-friendly way to build a graph is…", opts: ["raw pointers everywhere", "a Vec of nodes linked by index (an arena)", "cloning nodes"], ok: 1, why: "Indices don't borrow anything, so cycles are no problem." },
        { q: "What happens to owned values when a panic unwinds?", opts: ["They leak", "They're dropped, newest first", "They're kept for the next thread"], ok: 1, why: "Unwinding runs Drop for everything on the way up." },
        { q: "What does <code>v.dedup()</code> remove?", opts: ["all duplicates anywhere", "only duplicates next to each other"], ok: 1, why: "That's why you usually <code>sort()</code> first." },
        { q: "<code>\"👨‍👩‍👧\".chars().count()</code> is…", opts: ["1", "5", "18"], ok: 1, why: "Five code points (3 people + 2 zero-width joiners), 18 bytes, but just 1 grapheme." },
        { q: "How often does a new stable Rust come out?", opts: ["every 6 weeks", "once a year", "whenever a big feature is ready"], ok: 0, why: "The release train: nightly → beta → stable, every 6 weeks." },
      ])}
    </div>`,
  });

  /* ================= Next steps ================= */
  RS.add({
    id: "next-steps", part: "bonus", num: null, minutes: 8,
    title: "Where to go next",
    tag: "Your roadmap from here to fluent Rustacean, with the best free resources.",
    html: () => `
    <div class="block">
      <h3 class="block-title">🗺️ A 12-week roadmap</h3>
      <div class="timeline">
        <div><b>Weeks 1-2 · Basics</b><br>Variables, types, functions, structs, enums, match. Do the <b>Rustlings</b> exercises alongside.</div>
        <div><b>Weeks 3-4 · Ownership</b><br>Ownership, borrowing, slices, lifetimes. Write small CLI tools (a todo list, a word counter, a guessing game).</div>
        <div><b>Weeks 5-6 · Abstractions</b><br>Traits, generics, closures, iterators, error handling with thiserror/anyhow. Read the std docs for Vec, Option, Iterator.</div>
        <div><b>Weeks 7-8 · Real project</b><br>Build something you care about: a CLI with clap, a JSON tool with serde, a small game with Bevy or macroquad.</div>
        <div><b>Weeks 9-10 · Concurrency &amp; async</b><br>Threads, channels, rayon; then tokio + axum: build a little web API with a database (sqlx).</div>
        <div><b>Weeks 11-12 · Going deeper</b><br>Smart pointers, macros, unsafe basics, wasm or embedded, whichever excites you. Contribute to an open-source crate.</div>
      </div>
    </div>
    <div class="block">
      <h3 class="block-title">📚 The best free resources</h3>
      <div class="grid g3">
        <div class="card"><h4>📕 The Rust Programming Language</h4><p>“The Book”. The official, friendly, complete guide. <a href="https://doc.rust-lang.org/book/" target="_blank" rel="noopener">doc.rust-lang.org/book</a></p></div>
        <div class="card"><h4>🧪 Rust by Example</h4><p>Learn by running small examples. <a href="https://doc.rust-lang.org/rust-by-example/" target="_blank" rel="noopener">rust-by-example</a></p></div>
        <div class="card"><h4>🏋️ Rustlings</h4><p>Small exercises that make you fix compiler errors. <a href="https://github.com/rust-lang/rustlings" target="_blank" rel="noopener">github.com/rust-lang/rustlings</a></p></div>
        <div class="card"><h4>🎯 Exercism Rust track</h4><p>100+ exercises with free mentoring. <a href="https://exercism.org/tracks/rust" target="_blank" rel="noopener">exercism.org/tracks/rust</a></p></div>
        <div class="card"><h4>📖 std docs</h4><p>Some of the best docs of any language, with examples. <a href="https://doc.rust-lang.org/std/" target="_blank" rel="noopener">doc.rust-lang.org/std</a></p></div>
        <div class="card"><h4>⚡ Async Book</h4><p>Futures, executors, Pin. <a href="https://rust-lang.github.io/async-book/" target="_blank" rel="noopener">async-book</a></p></div>
        <div class="card"><h4>☠️ The Rustonomicon</h4><p>The dark arts of unsafe Rust. <a href="https://doc.rust-lang.org/nomicon/" target="_blank" rel="noopener">doc.rust-lang.org/nomicon</a></p></div>
        <div class="card"><h4>📏 API Guidelines</h4><p>How to design crates people love. <a href="https://rust-lang.github.io/api-guidelines/" target="_blank" rel="noopener">api-guidelines</a></p></div>
        <div class="card"><h4>📰 This Week in Rust</h4><p>Weekly news, crates and jobs. <a href="https://this-week-in-rust.org" target="_blank" rel="noopener">this-week-in-rust.org</a></p></div>
        <div class="card"><h4>🔤 Rust Reference</h4><p>The precise language spec-like reference. <a href="https://doc.rust-lang.org/reference/" target="_blank" rel="noopener">reference</a></p></div>
        <div class="card"><h4>🤖 The Embedded Book</h4><p>Rust on microcontrollers. <a href="https://docs.rust-embedded.org/book/" target="_blank" rel="noopener">docs.rust-embedded.org</a></p></div>
        <div class="card"><h4>🕸️ Rust and WebAssembly</h4><p>wasm-bindgen guide. <a href="https://rustwasm.github.io/docs/wasm-bindgen/" target="_blank" rel="noopener">wasm-bindgen docs</a></p></div>
      </div>
    </div>
    <div class="block">
      <h3 class="block-title">🏁 Am I a Rustacean yet?</h3>
      ${checklist("final", [
        "I can explain ownership, moves and drops to a friend",
        "I know when to use &, &mut and owned values in a function signature",
        "I can read a lifetime annotation and say what it means",
        "I model states with enums and handle every case with match",
        "I use Option/Result and ? instead of unwrap in real code",
        "I can write a trait, implement it, and use it as a bound or a dyn",
        "I write iterator chains comfortably",
        "I know Box vs Rc vs Arc vs RefCell vs Mutex",
        "I can spawn threads and share state safely",
        "I've written an async function with tokio",
        "I run fmt, clippy and tests on every project",
        "I can open any Rust repo and find my way around",
      ])}
      <div class="note green center" style="margin-top:20px"><div class="big-emoji">🦀🎉</div><h4>Thanks for reading the Rust Sketchbook!</h4><p>The compiler is strict, but it's on your side. Happy hacking, Rustacean.</p></div>
    </div>
    `,
  });
})();
