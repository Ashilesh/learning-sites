/* Part 9 · Thinking in Rust — chapters 38-40 */
(function () {
  const { stage, eli5, flips, tabs, table, quiz, recap, stepper, checklist, esc } = RS;

  /* ================= 37. Best practices ================= */
  RS.add({
    id: "best-practices", part: "thinking", num: 38, level: 3, minutes: 22,
    title: "Best practices & design patterns",
    tag: "Idioms experienced Rustaceans reach for, and the traps they avoid.",
    html: () => `
    <div class="split">
      <div>
        <p>Rust code that “feels right” follows a few habits. Most of them come from one idea: <b>let the type system do the work</b>. If a mistake can be turned into a compile error, do it.</p>
        ${eli5(`<p>Good Rust is like a <b>LEGO set designed so pieces only fit the right way</b>. You can't build the car with the wheels on the roof, because those pieces simply don't click there.</p>`, "🧱")}
      </div>
      ${stage("typestate", "Typestate: a door that can't be opened while locked")}
    </div>

    <div class="block">
      <h3 class="block-title">✅ The everyday idioms</h3>
      ${table(["Do this ✅", "Instead of ❌", "Why"], [
        ["Take <code>&str</code>, <code>&[T]</code>, <code>impl AsRef&lt;Path&gt;</code>", "<code>&String</code>, <code>&Vec&lt;T&gt;</code>", "accepts more types, no allocation"],
        ["Borrow by default, own when you store", "cloning everything", "fewer allocations, clearer ownership"],
        ["<code>Option</code> / <code>Result</code>", "magic values like <code>-1</code>, <code>\"\"</code>, null", "the compiler makes callers handle them"],
        ["<code>?</code> to propagate errors", "<code>unwrap()</code> in library code", "callers decide; no surprise crashes"],
        ["Iterators", "<code>for i in 0..v.len()</code>", "no off-by-one, no bounds checks, clearer"],
        ["Enums for states and choices", "booleans + optional fields", "invalid states unrepresentable"],
        ["<code>impl From&lt;A&gt; for B</code>", "ad-hoc <code>to_b()</code> functions", "works with <code>.into()</code> and <code>?</code>"],
        ["<code>#[derive(Debug, Clone, PartialEq, …)]</code> generously", "hand-written boilerplate", "free, correct, expected by users"],
        ["Small, focused traits", "one giant trait", "easier to implement and mock"],
        ["<code>cargo fmt</code> + <code>cargo clippy</code> in CI", "personal style", "consistent code, caught mistakes"],
        ["Document public items with examples", "no docs", "doc tests keep them correct"],
      ])}
    </div>

    <div class="block">
      <h3 class="block-title">🧩 Patterns you'll see in real code</h3>
      ${tabs([
        { label: "Newtype", html: rs`
          struct UserId(u64);            // not just any u64
          struct Email(String);          // validated once, in the constructor

          impl Email {
              pub fn parse(s: &str) -> Result<Self, String> {
                  if s.contains('@') { Ok(Email(s.to_owned())) } else { Err("not an email".into()) }
              }
          }
          fn send(to: &Email, from: UserId) { /* can't mix up arguments any more */ }` + "<p>Wrap a primitive in a tiny struct to give it meaning and rules. Zero runtime cost.</p>" },
        { label: "Builder", html: code({ run: true, out: "Request { url: \"https://crab.rs\", method: \"POST\", timeout: 30, retries: 3 }" })`
          #[derive(Debug)]
          struct Request { url: String, method: String, timeout: u32, retries: u8 }

          struct RequestBuilder { url: String, method: String, timeout: u32, retries: u8 }

          impl RequestBuilder {
              fn new(url: &str) -> Self {
                  Self { url: url.into(), method: "GET".into(), timeout: 10, retries: 0 }
              }
              fn method(mut self, m: &str) -> Self { self.method = m.into(); self }
              fn timeout(mut self, t: u32) -> Self { self.timeout = t; self }
              fn retries(mut self, r: u8) -> Self { self.retries = r; self }
              fn build(self) -> Request {
                  Request { url: self.url, method: self.method, timeout: self.timeout, retries: self.retries }
              }
          }

          fn main() {
              let req = RequestBuilder::new("https://crab.rs").method("POST").timeout(30).retries(3).build();
              println!("{req:?}");
          }` + "<p>Rust has no default arguments or overloading; builders give readable construction with many optional settings.</p>" },
        { label: "Typestate", html: code({ run: true, out: "door is open\ndoor is closed\ndoor is locked" })`
          struct Open; struct Closed; struct Locked;
          struct Door<State> { _s: State }

          impl Door<Closed> {
              fn new() -> Self { Door { _s: Closed } }
              fn open(self) -> Door<Open> { println!("door is open"); Door { _s: Open } }
              fn lock(self) -> Door<Locked> { println!("door is locked"); Door { _s: Locked } }
          }
          impl Door<Open> {
              fn close(self) -> Door<Closed> { println!("door is closed"); Door { _s: Closed } }
          }
          impl Door<Locked> {
              fn unlock(self) -> Door<Closed> { Door { _s: Closed } }
          }

          fn main() {
              let d = Door::new().open().close().lock();
              // d.open();   ❌ compile error: no method "open" on Door<Locked>
              let _ = d;
          }` + "<p>Encode the state in the <b>type</b>. Calling methods in the wrong order doesn't compile. Each transition consumes <code>self</code>, so the old state can't be reused.</p>" },
        { label: "RAII guard", html: rs`
          struct Timer { name: &'static str, start: std::time::Instant }
          impl Drop for Timer {
              fn drop(&mut self) { println!("{} took {:?}", self.name, self.start.elapsed()); }
          }
          fn work() {
              let _t = Timer { name: "work", start: std::time::Instant::now() };
              // … any early return or panic still prints the time …
          }` + "<p>Same trick as <code>MutexGuard</code>: acquire in a constructor, release in <code>Drop</code>.</p>" },
        { label: "Extension trait", html: rs`
          trait StrExt { fn is_shouting(&self) -> bool; }
          impl StrExt for str {
              fn is_shouting(&self) -> bool {
                  self.chars().any(char::is_alphabetic) && self == self.to_uppercase()
              }
          }
          // "HELLO".is_shouting() == true` },
        { label: "Strategy via closures", html: rs`
          fn retry<T, E>(times: u32, mut op: impl FnMut() -> Result<T, E>) -> Result<T, E> {
              let mut last = op();
              for _ in 1..times { if last.is_ok() { break; } last = op(); }
              last
          }` + "<p>Many classic OO patterns (strategy, command, visitor) become a closure, a trait, or an enum + match in Rust.</p>" },
      ])}
    </div>

    <div class="block">
      <h3 class="block-title">🚫 Anti-patterns hall of shame</h3>
      <div class="grid g3">
        <div class="note pink"><h4>🐑 clone() confetti</h4><p>Cloning to silence every borrow error. Fine while learning; in hot code, restructure the ownership instead.</p></div>
        <div class="note pink"><h4>🍝 Rc&lt;RefCell&lt;…&gt;&gt; soup</h4><p>Recreating a garbage-collected object graph. Often an arena with indexes, or clearer ownership, is simpler and faster.</p></div>
        <div class="note pink"><h4>🏷️ Lifetime spaghetti</h4><p><code>'a</code>, <code>'b</code>, <code>'c</code> on everything. Own data in structs unless profiling says otherwise.</p></div>
        <div class="note pink"><h4>💣 unwrap() everywhere</h4><p>Every unwrap is a possible crash. Use <code>?</code>, <code>expect("why")</code>, or handle it.</p></div>
        <div class="note pink"><h4>🏎️ unsafe “for speed”</h4><p>Usually not faster than safe iterators, and now you own the bugs. Benchmark first.</p></div>
        <div class="note pink"><h4>🧵 Stringly-typed</h4><p><code>status: String</code> with “active”/“banned”. Use an enum. Same for ids (newtypes).</p></div>
        <div class="note pink"><h4>🏛️ Inheritance cosplay</h4><p>Deep trait hierarchies and Deref tricks to fake subclasses. Prefer composition: structs containing structs + small traits.</p></div>
        <div class="note pink"><h4>🐌 Blocking in async</h4><p><code>std::thread::sleep</code> or heavy CPU work inside a tokio task freezes others. Use async APIs or <code>spawn_blocking</code>.</p></div>
        <div class="note pink"><h4>📢 Ignoring clippy</h4><p>Clippy knows hundreds of idioms. Read its suggestions; they're free lessons.</p></div>
      </div>
    </div>

    <div class="block">
      <h3 class="block-title">📏 API guidelines in a nutshell</h3>
      ${checklist("api", [
        "Names: <code>snake_case</code> functions, <code>CamelCase</code> types, <code>SCREAMING_SNAKE</code> consts",
        "Conversions: <code>as_</code> (cheap borrow), <code>to_</code> (expensive copy), <code>into_</code> (consumes self)",
        "Getters are named <code>field()</code>, not <code>get_field()</code>",
        "Implement common traits: Debug, Clone, PartialEq, Default, Display where it makes sense",
        "Constructors: <code>new</code>, <code>with_*</code>, <code>from_*</code>; <code>Default</code> if there's a natural empty value",
        "Errors: implement <code>std::error::Error</code>, be specific, and never panic for bad input",
        "Mark structs/enums <code>#[non_exhaustive]</code> if you may add fields/variants later",
        "Every public item has docs; every unsafe fn has a <code># Safety</code> section",
      ])}
    </div>
    <div class="block">
      <h3 class="block-title">🕸️ Linked lists, trees and graphs: the famous hard part</h3>
      <p>In most languages every node just points at its neighbours. In Rust, <b>who owns each node?</b> A tree is easy (parents own children). But a doubly-linked list or a graph has <b>cycles</b>: A points to B and B points back to A, so neither can be “the” owner. You have three good options:</p>
      ${table(["Approach", "How", "Good for"], [
        ["<b>Box</b> children", "<code>struct Node { kids: Vec&lt;Box&lt;Node&gt;&gt; }</code>: parents own children", "trees with no parent links (ASTs, menus)"],
        ["<b>Rc + RefCell + Weak</b>", "<code>Rc&lt;RefCell&lt;Node&gt;&gt;</code> for shared nodes, <code>Weak</code> for back-links so cycles don't leak", "DOM-like trees, small object graphs"],
        [{ c: "yes", t: "<b>Arena + indices</b> ⭐" }, "store all nodes in one <code>Vec</code>; link with <code>usize</code> ids instead of pointers", "graphs, game worlds, compilers: fast and borrow-checker friendly"],
      ])}
      ${code({ run: true, out: "home/docs/cv.pdf\nhome has 2 children" })`
        struct Node { name: &'static str, parent: Option<usize>, children: Vec<usize> }

        struct Tree { nodes: Vec<Node> }       // the arena: everyone lives here

        impl Tree {
            fn add(&mut self, name: &'static str, parent: Option<usize>) -> usize {
                let id = self.nodes.len();
                self.nodes.push(Node { name, parent, children: vec![] });
                if let Some(p) = parent { self.nodes[p].children.push(id); }
                id                                  // a seat number, not a pointer
            }
            fn path(&self, mut id: usize) -> String {
                let mut parts = vec![self.nodes[id].name];
                while let Some(p) = self.nodes[id].parent {   // walking UP is easy too
                    parts.push(self.nodes[p].name);
                    id = p;
                }
                parts.reverse();
                parts.join("/")
            }
        }

        fn main() {
            let mut t = Tree { nodes: vec![] };
            let home = t.add("home", None);
            let docs = t.add("docs", Some(home));
            let cv = t.add("cv.pdf", Some(docs));
            t.add("music", Some(home));
            println!("{}", t.path(cv));
            println!("home has {} children", t.nodes[home].children.len());
        }`}
      ${eli5(`<p>Instead of everyone in class <b>holding hands</b> 🤝 (and nobody can move without tugging someone), everyone gets a <b>numbered seat</b> 💺. “My best friend is in seat 7” works no matter how often you rearrange the room.</p>`, "💺")}
      <div class="note"><h4>🪞 Self-referential structs</h4><p>A struct can't easily hold a reference to <b>its own</b> field: moving the struct would leave the reference pointing at the old spot. Fixes: store an <b>index or offset</b> instead, split it into two structs (owner + borrower), use crates like <b>self_cell</b> / <b>ouroboros</b>, or <code>Pin</code> (how async futures do it). Crates for the graph case: <b>petgraph</b>, <b>slotmap</b>, <b>indextree</b>. Fun read: <i>Learning Rust With Entirely Too Many Linked Lists</i>.</p></div>
    </div>
    ${recap([
      "Let types carry rules: newtypes, enums for states, typestate, <code>Option</code>/<code>Result</code>.",
      "Borrow-friendly signatures (<code>&str</code>, <code>&[T]</code>), iterators, <code>?</code>, <code>From</code>/<code>Into</code>, derives.",
      "Patterns: newtype, builder, typestate, RAII guard, extension trait, closures for strategies.",
      "Avoid: clone confetti, Rc&lt;RefCell&gt; soup, lifetime spaghetti, unwrap everywhere, stringly-typed data, blocking in async.",
    ])}
    `,
  });

  /* ================= 38. Design decisions ================= */
  RS.add({
    id: "design-decisions", part: "thinking", num: 39, level: 3, minutes: 16,
    title: "Rust's big design decisions",
    tag: "Why Rust said no to null, exceptions, garbage collection and inheritance, and what it costs.",
    html: () => `
    <div class="split rev">
      ${stage("scale", "Weighing the trade-offs")}
      <div>
        <p>Every language is a bundle of choices. Knowing <b>why</b> Rust chose what it did makes the whole language click: the rules stop feeling random and start feeling like a design.</p>
        <p>Rust's guiding values: <b>safety</b>, <b>speed</b> (zero-cost), <b>explicitness</b> (no hidden costs or surprises), and <b>stability</b> (your code keeps working).</p>
      </div>
    </div>

    <div class="block">
      <h3 class="block-title">🤔 “Why doesn't Rust have…?” (tap to flip)</h3>
      ${flips([
        { e: "🕳️", t: "…null?", c: "var(--n-yellow)", back: "<p>Null hides inside every pointer type, and forgetting to check it crashes programs. <code>Option&lt;T&gt;</code> makes “maybe missing” <b>visible in the type</b>, and with the niche optimisation it costs nothing extra.</p>" },
        { e: "💥", t: "…exceptions?", c: "var(--n-pink)", back: "<p>Exceptions are invisible control flow: any call might jump out. <code>Result</code> makes failure part of the signature, and <code>?</code> keeps it short. Panics exist, but only for bugs.</p>" },
        { e: "🧹", t: "…a garbage collector?", c: "var(--n-orange)", back: "<p>A GC needs a runtime, extra memory and pauses, which rules out kernels, embedded chips and latency-critical services. Ownership gives memory safety <b>at compile time</b> instead.</p>" },
        { e: "👪", t: "…inheritance?", c: "var(--n-blue)", back: "<p>Class hierarchies get fragile. Rust uses <b>composition</b> (structs inside structs) plus <b>traits</b> for shared behaviour, and generics or <code>dyn</code> for polymorphism.</p>" },
        { e: "🔀", t: "…implicit conversions?", c: "var(--n-green)", back: "<p>Silent <code>int</code>→<code>float</code> or truncation causes subtle bugs. You write <code>into()</code>, <code>try_from</code> or <code>as</code>, so every conversion is visible.</p>" },
        { e: "🎛️", t: "…function overloading & default args?", c: "var(--n-purple)", back: "<p>Overloading + inference + traits would be confusing. Rust uses traits, builders, <code>Option</code> parameters and different names instead.</p>" },
      ], "g3")}
    </div>

    <div class="block">
      <h3 class="block-title">🧭 And the things Rust does by default</h3>
      ${table(["Default", "Why"], [
        ["Immutable variables", "change is the exception; easier reasoning, safe sharing"],
        ["Move semantics", "cheap transfers, a single owner, no hidden deep copies (copying is explicit: <code>.clone()</code>)"],
        ["Private items", "encapsulation by default; you opt in to a public API"],
        ["Expressions everywhere", "<code>if</code>, <code>match</code>, blocks return values: fewer temporary <code>mut</code> variables"],
        ["Exhaustive matching", "adding a variant tells you every place to update"],
        ["Bounds-checked indexing", "out-of-bounds is a panic, never silent memory corruption"],
        ["Monomorphized generics", "speed first; <code>dyn</code> is available when you want smaller code"],
        ["A small standard library", "keep std stable forever; let crates (tokio, serde, regex, rand) evolve fast"],
        ["Editions + 6-week releases", "improve the language without breaking old code"],
        ["<code>unsafe</code> as an explicit escape hatch", "low-level power is available but fenced and greppable"],
      ])}
    </div>

    <div class="block">
      <h3 class="block-title">⚖️ The honest costs</h3>
      <div class="grid g2">
        <div class="note pink"><h4>📈 Learning curve</h4><p>Ownership and lifetimes are new to most people. The compiler is strict up front.</p></div>
        <div class="note yellow"><h4>⏳ Compile times</h4><p>Monomorphization, borrow checking and LLVM optimisation take time. Workarounds: <code>cargo check</code>, splitting crates, faster linkers (mold, lld), the Cranelift backend for debug builds.</p></div>
        <div class="note blue"><h4>🧩 Orphan rule friction</h4><p>You can't implement a foreign trait for a foreign type; newtypes are the workaround.</p></div>
        <div class="note purple"><h4>⚡ Async complexity</h4><p>Choosing a runtime, <code>Send</code> bounds, <code>Pin</code> and cancellation make async Rust the hardest corner of the language (improving every year).</p></div>
        <div class="note green"><h4>🗺️ Some patterns are awkward</h4><p>Graphs with cycles, GUI widget trees and self-referential structs need arenas, indexes, <code>Rc</code>/<code>Weak</code> or special crates.</p></div>
        <div class="note orange"><h4>📦 Young ecosystem in places</h4><p>Some domains (GUI, some enterprise SDKs) are less mature than in Java, C# or Python, though catching up fast.</p></div>
      </div>
    </div>
    <div class="block">
      <h3 class="block-title">🚂 How Rust itself evolves</h3>
      <p>No single company owns Rust. Changes go through an open process, and new versions arrive on a strict timetable:</p>
      ${table(["Piece", "How it works"], [
        ["📝 <b>RFCs</b>", "“Request for Comments”: anyone can propose a change as a design document on GitHub. The community discusses it; the responsible team decides."],
        ["🌙 <b>nightly</b>", "built every night. New features live here behind <code>#![feature(...)]</code> gates until they're ready."],
        ["🧪 <b>beta</b>", "every 6 weeks nightly becomes beta, for one cycle of testing."],
        ["✅ <b>stable</b>", "every <b>6 weeks</b> beta becomes a new stable release (1.80, 1.81, …). <code>rustup update</code> and you have it."],
        ["🛡️ <b>stability promise</b>", "code that compiles on stable Rust 1.x keeps compiling on every later 1.y. <b>Crater</b> test-builds all of crates.io before releases to catch accidents."],
        ["📅 <b>editions</b>", "every ~3 years (2015, 2018, 2021, 2024) an opt-in edition may change small things like keywords. Crates of different editions work together; <code>cargo fix --edition</code> migrates for you."],
        ["👥 <b>teams</b>", "volunteer and sponsored teams (language, compiler, library, cargo, …), coordinated by the <b>Leadership Council</b> (since 2023)."],
        ["🏛️ <b>Rust Foundation</b>", "a non-profit (since 2021, backed by AWS, Google, Microsoft, Huawei, Meta and others) that pays for infrastructure, security work and grants. It doesn't decide the language design."],
      ])}
      ${eli5(`<p>Rust is like a <b>train line</b> 🚂. A new train leaves the station every 6 weeks, on time, whatever's ready gets on board. Things that aren't ready simply catch the next train. And the tracks are built so the old trains still run.</p>`, "🚂", "Stability without stagnation")}
    </div>
    <div class="block">
      <h3 class="block-title">🆕 What's new lately: the 2024 edition and recent releases</h3>
      <p>Rust 1.85 (February 2025) shipped the <b>2024 edition</b>, the biggest one yet. If you read code from before and after, these are the differences you'll notice:</p>
      ${table(["Change", "What it means for you"], [
        ["<code>unsafe extern \"C\" { … }</code>", "extern blocks must say <code>unsafe</code>: declaring a foreign function is a promise you make"],
        ["<code>#[unsafe(no_mangle)]</code>, <code>#[unsafe(export_name)]</code>", "attributes that can break safety are marked unsafe too"],
        ["<code>std::env::set_var</code> is <code>unsafe</code>", "changing env vars isn't thread-safe on every OS"],
        ["<code>-&gt; impl Trait</code> captures all lifetimes in scope", "fewer surprising errors; opt out precisely with <code>+ use&lt;'a, T&gt;</code>"],
        ["temporaries in a block's tail expression drop earlier", "fixes classic “borrowed value does not live long enough” puzzles, e.g. with <code>RefCell</code>"],
        ["<code>gen</code> is a reserved keyword", "making room for future generator blocks"],
        ["<code>Future</code> and <code>IntoFuture</code> in the prelude", "no more <code>use std::future::Future;</code>"],
        ["Cargo resolver v3", "picks dependency versions that still support your <code>rust-version</code>"],
      ])}
      <p>And a few features that arrived in nearby releases, all on stable:</p>
      ${code({ run: true, out: "Rex\nbig number 42" })`
        trait Animal { fn name(&self) -> String; }
        trait Pet: Animal { fn owner(&self) -> String; }

        struct Dog;
        impl Animal for Dog { fn name(&self) -> String { "Rex".into() } }
        impl Pet for Dog { fn owner(&self) -> String { "Ana".into() } }

        fn describe(a: &dyn Animal) -> String { a.name() }

        fn main() {
            let pet: &dyn Pet = &Dog;
            let animal: &dyn Animal = pet;     // trait upcasting (1.86): dyn Pet → dyn Animal
            println!("{}", describe(animal));

            let input = Some("42");
            if let Some(s) = input                 // let chains (1.88, 2024 edition):
                && let Ok(n) = s.parse::<i32>()    // several if-lets and conditions
                && n > 10                          // in one if, no nesting
            {
                println!("big number {n}");
            }
            let _ = pet.owner();
        }`}
      ${table(["Release", "Highlights"], [
        ["1.79", "inline <code>const { }</code> blocks"],
        ["1.80", "<code>LazyLock</code> / <code>LazyCell</code>, exclusive range patterns <code>0..10 =&gt;</code>"],
        ["1.82", "<code>&raw const</code> / <code>&raw mut</code>, precise capturing <code>use&lt;..&gt;</code>"],
        ["1.85", "<b>2024 edition</b>, async closures <code>async || {}</code>"],
        ["1.86", "trait upcasting"],
        ["1.88", "let chains, naked functions"],
      ])}
      <div class="note"><h4>🔔 Keeping up</h4><p>Every stable release gets a short post on the official Rust blog, and <b>This Week in Rust</b> rounds up everything else. <code>rustup update</code> is all it takes to get the new compiler.</p></div>
    </div>
    ${recap([
      "No null (Option), no exceptions (Result), no GC (ownership), no inheritance (traits + composition), no implicit conversions.",
      "Defaults: immutable, move, private, exhaustive, bounds-checked, monomorphized; small std + crates; editions.",
      "Costs: learning curve, compile time, orphan rule, async complexity, awkward cyclic data.",
    ])}
    `,
  });

  /* ================= 39. Reading any Rust code ================= */
  const SYMS = [
    ["&", "var(--n-blue)", "Shared reference / borrow", "<code>&x</code> borrows x read-only. In a type, <code>&T</code> means “a reference to a T”.", "fn len(s: &str) -> usize"],
    ["&mut", "var(--n-pink)", "Mutable (exclusive) reference", "<code>&mut x</code> borrows x so it can be changed. Only one at a time.", "fn push(v: &mut Vec<i32>)"],
    ["*", "var(--n-yellow)", "Dereference (or multiply)", "<code>*r</code> = “the value r points to”. <code>*const T</code> / <code>*mut T</code> are raw pointer types.", "*count += 1;"],
    ["'a", "var(--n-purple)", "Lifetime", "A name for how long a reference is valid. <code>'static</code> = the whole program. (A single <code>'x'</code> with a closing quote is a char.)", "fn f<'a>(x: &'a str) -> &'a str"],
    ["::", "var(--n-green)", "Path separator", "Reach inside modules and types: <code>std::fs::read</code>, <code>String::new()</code>, <code>Ordering::Less</code>.", "let m = HashMap::new();"],
    ["?", "var(--n-orange)", "Try operator", "On <code>Err</code>/<code>None</code>: return it from the function now. On <code>Ok(v)</code>/<code>Some(v)</code>: unwrap to v.", "let n: i32 = s.parse()?;"],
    ["!", "var(--n-red)", "Macro call (or not)", "<code>name!(...)</code> calls a macro. Alone, <code>!x</code> is logical NOT. <code>-> !</code> means “never returns”.", "println!(\"{x}\"); vec![1, 2]"],
    ["<T>", "var(--n-teal)", "Generic parameters", "Type placeholders. <code>Vec&lt;String&gt;</code>, <code>fn f&lt;T: Clone&gt;</code>, turbofish <code>::&lt;T&gt;</code>.", "let v = Vec::<u8>::new();"],
    ["|x|", "var(--n-yellow)", "Closure", "An anonymous function. <code>|a, b| a + b</code>, <code>move || …</code>, <code>|| println!(\"hi\")</code>.", "v.iter().map(|x| x * 2)"],
    ["->", "var(--n-blue)", "Return type", "What a function or closure gives back.", "fn area(&self) -> f64"],
    ["=>", "var(--n-pink)", "Match arm", "Pattern on the left, result on the right.", "Some(x) => x + 1,"],
    ["..", "var(--n-green)", "Range / rest", "<code>0..5</code> (exclusive), <code>0..=5</code> (inclusive), <code>..</code> “the rest” in patterns and struct update.", "let [first, .., last] = arr;"],
    ["_", "var(--n-orange)", "Wildcard / ignore", "Match anything, or “infer this type” (<code>Vec&lt;_&gt;</code>), or an unused name (<code>_x</code>).", "_ => println!(\"other\")"],
    ["#[…]", "var(--n-purple)", "Attribute", "Metadata for the compiler: <code>#[derive]</code>, <code>#[test]</code>, <code>#[cfg(...)]</code>, <code>#[inline]</code>. <code>#![…]</code> applies to the whole module/crate.", "#[derive(Debug, Clone)]"],
    ["impl", "var(--n-teal)", "Implementation", "<code>impl Type { }</code> adds methods; <code>impl Trait for Type</code> implements a trait; <code>impl Trait</code> in a signature = “some type that implements it”.", "impl Display for Point"],
    ["dyn", "var(--n-red)", "Trait object", "A value of some type implementing the trait, chosen at runtime, behind a pointer.", "Box<dyn Error>"],
    ["where", "var(--n-blue)", "Bounds clause", "A tidy place to list trait bounds.", "where T: Debug + Send"],
    ["as", "var(--n-yellow)", "Cast / rename", "Primitive casts <code>x as u8</code>; renaming imports <code>use a::B as C</code>.", "let i = f as i32;"],
    ["Self / self", "var(--n-pink)", "This type / this value", "<code>Self</code> = the type of the current impl; <code>self</code> = the value a method is called on.", "fn new() -> Self"],
    ["r#\"…\"#", "var(--n-green)", "Raw string", "No escapes needed: great for regexes and JSON. <code>b\"…\"</code> is a byte string, <code>c\"…\"</code> a C string.", "let re = r\"\\d+\";"],
    ["&'static str", "var(--n-purple)", "A string literal's type", "A borrowed string that lives for the whole program.", "const NAME: &str = \"Ferris\";"],
    ["::<>", "var(--n-orange)", "Turbofish", "Specify generic types on a call when inference can't.", "\"5\".parse::<u8>()"],
    ["?Sized", "var(--n-teal)", "Maybe sized", "<code>T: ?Sized</code> lets a generic also accept unsized types like <code>str</code>, <code>[T]</code> and <code>dyn Trait</code> (used behind a reference). See {{ch:advanced-types}}.", "fn show<T: ?Sized + Debug>(x: &T)"],
    ["for<'a>", "var(--n-purple)", "For any lifetime", "A higher-ranked bound: the closure or trait must work for <b>every</b> lifetime the caller picks. Elision usually writes it for you.", "where F: for<'a> Fn(&'a str) -> &'a str"],
    ["#![…]", "var(--n-orange)", "Inner attribute", "Like <code>#[…]</code> but applies to the <b>enclosing</b> file, module or crate. Usually at the very top of main.rs/lib.rs.", "#![forbid(unsafe_code)]"],
  ];

  RS.add({
    id: "reading-rust", part: "thinking", num: 40, level: 3, minutes: 25,
    title: "Reading any Rust code",
    tag: "A field guide: decode every symbol, read signatures like sentences, and walk through a real program.",
    html: () => `
    <div class="split">
      <div>
        <p>Rust can look scary at first: <code>&'a mut</code>, <code>impl&lt;T: Fn() -&gt; R&gt;</code>, <code>?</code>, <code>::&lt;&gt;</code>… But there are only a few dozen symbols, and you've now met them all. This chapter is your <b>decoder ring</b>.</p>
        ${eli5(`<p>Reading code is like reading a <b>map</b> 🗺️. Once you know the legend (⛰️ = mountain, 🌊 = lake), any map makes sense. Here's the legend for Rust.</p>`, "🗺️")}
      </div>
      ${stage("lens", "The magnifying glass: tap a token", "↔ drag · tap tokens")}
    </div>

    <div class="block">
      <h3 class="block-title">🔣 The symbol decoder (tap a symbol)</h3>
      <div class="sym-grid" data-out="#symOut">${SYMS.map((s, i) => `<button type="button" data-sym="${i}" style="background:${s[1]}">${esc(s[0])}</button>`).join("")}</div>
      ${SYMS.map((s, i) => `<template data-sym="${i}"><div class="card"><h4><code>${esc(s[0])}</code> · ${s[2]}</h4><p>${s[3]}</p>${RS.hl(s[4]) ? `<div class="codebox"><pre class="rs">${RS.hl(s[4])}</pre></div>` : ""}</div></template>`).join("")}
      <div class="sym-out" id="symOut"></div>
    </div>

    <div class="block">
      <h3 class="block-title">🗣️ Read signatures out loud</h3>
      <p>A function signature tells you almost everything about ownership. Practise translating them into English:</p>
      ${table(["Signature", "Say it like this"], [
        ["<code>fn len(s: &str) -> usize</code>", "“borrows some text, gives back a number”"],
        ["<code>fn push(&mut self, x: T)</code>", "“changes me, and takes ownership of x”"],
        ["<code>fn into_bytes(self) -> Vec&lt;u8&gt;</code>", "“consumes me and gives you my bytes”"],
        ["<code>fn get(&self, i: usize) -> Option&lt;&T&gt;</code>", "“looks inside me; maybe returns a borrow of one item”"],
        ["<code>fn open(p: impl AsRef&lt;Path&gt;) -> io::Result&lt;File&gt;</code>", "“accepts anything path-like; returns a file or an IO error”"],
        ["<code>fn spawn&lt;F, T&gt;(f: F) -> JoinHandle&lt;T&gt; where F: FnOnce() -> T + Send + 'static, T: Send + 'static</code>", "“takes a closure called once, that can move to another thread and borrows nothing short-lived; gives a handle to its result”"],
        ["<code>fn longest&lt;'a&gt;(x: &'a str, y: &'a str) -> &'a str</code>", "“returns a borrow that lives as long as the shorter of x and y”"],
        ["<code>fn iter(&self) -> impl Iterator&lt;Item = &T&gt; + '_</code>", "“returns some iterator of borrows, tied to my lifetime”"],
        ["<code>async fn fetch(url: &str) -> Result&lt;String, Error&gt;</code>", "“returns a future that eventually gives text or an error”"],
      ])}
    </div>

    <div class="block">
      <h3 class="block-title">👣 Walk through a real program</h3>
      <p>A tiny word-count tool. Step through it and every line will make sense:</p>
      ${stepper({
        title: "wordcount.rs, line by line",
        code: `
          use std::collections::HashMap;
          use std::{env, fs, process};

          #[derive(Debug)]
          struct Count<'a> { word: &'a str, n: usize }

          fn count_words(text: &str) -> Vec<Count<'_>> {
              let mut map: HashMap<&str, usize> = HashMap::new();
              for w in text.split_whitespace() {
                  *map.entry(w).or_insert(0) += 1;
              }
              let mut counts: Vec<Count> = map
                  .into_iter()
                  .map(|(word, n)| Count { word, n })
                  .collect();
              counts.sort_by(|a, b| b.n.cmp(&a.n));
              counts
          }

          fn main() -> Result<(), Box<dyn std::error::Error>> {
              let path = env::args().nth(1).unwrap_or_else(|| {
                  eprintln!("usage: wordcount <file>");
                  process::exit(1);
              });
              let text = fs::read_to_string(&path)?;
              for c in count_words(&text).iter().take(3) {
                  println!("{:>5} {}", c.n, c.word);
              }
              Ok(())
          }`,
        steps: [
          { lines: [1, 2], note: "<b>Imports.</b> <code>use</code> brings names into scope. <code>{env, fs, process}</code> imports three modules from <code>std</code> at once." },
          { lines: [4, 5], note: "<b>A struct with a lifetime.</b> <code>Count&lt;'a&gt;</code> holds <code>word: &'a str</code>, a borrowed slice of the original text, so it can't outlive that text. <code>#[derive(Debug)]</code> makes it printable." },
          { line: 7, note: "<b>Signature.</b> Borrows text (<code>&str</code>), returns a <code>Vec</code> of Counts. <code>'_</code> means “the lifetime elision picks”: the Counts borrow from <code>text</code>." },
          { line: 8, note: "<b>A mutable HashMap</b> from word (a borrowed <code>&str</code>, no copying!) to a <code>usize</code> count." },
          { lines: [9, 10, 11], note: "<b>Loop + entry API.</b> <code>split_whitespace()</code> is an iterator of <code>&str</code> slices. <code>entry(w).or_insert(0)</code> returns <code>&mut usize</code>; <code>*</code> dereferences it so <code>+= 1</code> changes the count in the map." },
          { lines: [12, 13, 14, 15], note: "<b>Iterator chain.</b> <code>into_iter()</code> consumes the map giving <code>(word, n)</code> tuples; the closure <code>|(word, n)|</code> destructures each tuple and builds a Count using field-init shorthand; <code>collect()</code> builds the Vec (type from the annotation)." },
          { line: 16, note: "<b>Sort with a closure.</b> <code>sort_by</code> takes a comparison; <code>b.n.cmp(&a.n)</code> (b before a) sorts biggest first." },
          { line: 17, note: "<b>Implicit return.</b> No semicolon: <code>counts</code> is the function's value, moved out to the caller." },
          { line: 20, note: "<b>main returns a Result.</b> <code>Box&lt;dyn Error&gt;</code> = “any error type”, so <code>?</code> works inside main. Returning <code>Err</code> prints it and exits with a failure code." },
          { lines: [21, 22, 23, 24], note: "<b>Option handling.</b> <code>env::args().nth(1)</code> is <code>Option&lt;String&gt;</code> (the first argument). <code>unwrap_or_else</code> runs the closure if it's <code>None</code>: print usage to stderr and exit. <code>process::exit</code> returns <code>!</code> (never), so it fits any type." },
          { line: 25, note: "<b>The ? operator.</b> Reading the file may fail with an <code>io::Error</code>; <code>?</code> converts it into the Box and returns early. On success, <code>text</code> is an owned <code>String</code>." },
          { lines: [26, 27, 28], note: "<b>Borrow, iterate, format.</b> <code>&text</code> lends the String as <code>&str</code>. <code>.iter().take(3)</code> borrows the first three Counts. <code>{:&gt;5}</code> right-aligns in 5 columns." },
          { line: 29, note: "<b>Success.</b> <code>Ok(())</code>: the unit value wrapped in Ok. When main ends, <code>text</code> and the Vec are dropped and their memory freed. 🎉" },
        ],
      })}
    </div>

    <div class="block">
      <h3 class="block-title">🧭 A strategy for unfamiliar Rust code</h3>
      <div class="grid g3">
        <div class="card"><h4>1. Start at the types</h4><p>Read the <code>struct</code>s and <code>enum</code>s first. They're the nouns; the data model tells you most of the story.</p></div>
        <div class="card"><h4>2. Read signatures, not bodies</h4><p>Ownership (<code>self</code>/<code>&self</code>/<code>&mut self</code>), errors (<code>Result</code>), async-ness. Skim bodies later.</p></div>
        <div class="card"><h4>3. Find the entry point</h4><p><code>main.rs</code>, <code>lib.rs</code>, then <code>mod</code> lines to see the module tree. <code>pub use</code> shows the public API.</p></div>
        <div class="card"><h4>4. Follow the traits</h4><p>“Who implements this trait?” and “what does this generic require?” Your IDE's <b>go to implementations</b> is your friend.</p></div>
        <div class="card"><h4>5. Ignore the noise</h4><p>Lifetimes, <code>where</code> clauses and <code>#[derive]</code>s can be skimmed on first read. They're constraints, not logic.</p></div>
        <div class="card"><h4>6. Use the tools</h4><p>Hover types in rust-analyzer, <code>cargo doc --open</code>, <code>cargo expand</code> for macros, and docs.rs for any crate.</p></div>
      </div>
    </div>

    <div class="block">
      <h3 class="block-title">🧠 Decode these!</h3>
      ${quiz([
        { q: "<code>fn take(v: Vec&lt;String&gt;)</code>: after calling <code>take(names)</code>, can you still use <code>names</code>?", opts: ["Yes", "No, it was moved in"], ok: 1, why: "No <code>&</code> = ownership is transferred." },
        { q: "What is <code>Option&lt;&amp;mut Node&gt;</code>?", opts: ["Maybe a mutable borrow of a Node", "A Node that may be null", "A mutable Option"], ok: 0, why: "Read inside-out: an Option holding (maybe) an exclusive reference to a Node." },
        { q: "<code>let x = foo()?.bar()?;</code> means…", opts: ["Call foo; if it failed return the error; else call bar on the value; if that failed return; else x = result", "Ternary operators", "Optional chaining that gives null"], ok: 0, why: "Each <code>?</code> is an early return on failure." },
        { q: "<code>Arc&lt;Mutex&lt;HashMap&lt;String, Vec&lt;u8&gt;&gt;&gt;&gt;</code> is…", opts: ["A thread-shared, lock-protected map from text to bytes", "Something only for unsafe code"], ok: 0, why: "Arc = shared across threads, Mutex = one at a time, HashMap&lt;String, Vec&lt;u8&gt;&gt; = text keys to byte lists." },
        { q: "<code>impl&lt;T: Display&gt; fmt::Debug for Wrapper&lt;T&gt;</code> reads as…", opts: ["For every T that can be displayed, Wrapper&lt;T&gt; implements Debug", "Wrapper inherits from Display"], ok: 0, why: "A generic impl with a trait bound." },
      ])}
    </div>
    ${recap([
      "Learn the ~20 symbols: <code>& &mut * ' :: ? ! &lt;T&gt; |x| -&gt; =&gt; .. _ #[] impl dyn where as Self</code>.",
      "Read signatures as sentences: they tell you ownership, failure and async-ness.",
      "For a new codebase: types first, then signatures, entry points, traits; skim lifetimes and bounds.",
    ])}
    `,
  });
})();
