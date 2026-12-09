/* Part 4 · Building blocks — chapters 14-19 */
(function () {
  const { stage, eli5, flips, tabs, table, quiz, recap, mem, stepper, compileGame } = RS;

  /* ================= 14. Structs ================= */
  RS.add({
    id: "structs", part: "blocks", num: 14, level: 1, minutes: 14,
    title: "Structs & methods",
    tag: "Make your own types: a blueprint with named parts, plus the things it can do.",
    html: () => `
    <div class="split">
      <div>
        <p>A <b>struct</b> bundles related values into one named type. Think of it as a <b>form with labelled boxes</b>.</p>
        ${code({ run: true, out: "Ferris is 7 and has 2 claws\nRect { width: 30, height: 50 } area = 1500" })`
          struct Crab {
              name: String,
              age: u8,
              claws: u8,
          }

          #[derive(Debug)]                 // lets us print it with {:?}
          struct Rect { width: u32, height: u32 }

          impl Rect {
              fn area(&self) -> u32 {      // a method: borrows self
                  self.width * self.height
              }
          }

          fn main() {
              let ferris = Crab { name: String::from("Ferris"), age: 7, claws: 2 };
              println!("{} is {} and has {} claws", ferris.name, ferris.age, ferris.claws);

              let r = Rect { width: 30, height: 50 };
              println!("{r:?} area = {}", r.area());
          }`}
      </div>
      ${stage("structs", "A blueprint stamping out crabs")}
    </div>
    ${eli5(`<p>A struct is a <b>cookie recipe card</b> that lists the parts every cookie has (size, flavour, sprinkles). Each actual cookie you bake is an <b>instance</b>. <b>Methods</b> are things a cookie can do, like <code>cookie.crumble()</code>.</p>`, "🍪")}

    <div class="block">
      <h3 class="block-title">🧱 Three flavours of struct</h3>
      ${rs`
        struct User { name: String, active: bool }   // named fields (most common)
        struct Point(i32, i32);                       // tuple struct: fields by position
        struct Meters(f64);                           // newtype: a wrapper that adds meaning
        struct Marker;                                // unit struct: no data at all

        let p = Point(3, 4);
        println!("{}", p.0);                          // access by position
        let height = Meters(1.8);`}
    </div>

    <div class="block">
      <h3 class="block-title">✨ Building structs nicely</h3>
      ${rs`
        fn new_user(name: String) -> User {
            User { name, active: true }          // field init shorthand: name: name
        }

        let u1 = new_user(String::from("ann"));
        let u2 = User { active: false, ..u1 };   // struct update syntax: rest from u1
                                                 // (moves u1.name into u2!)`}
    </div>

    <div class="block">
      <h3 class="block-title">🛠️ impl blocks: methods &amp; associated functions</h3>
      ${code({ run: true, out: "Counter { count: 0 }\nCounter { count: 2 }\nfinal: 2" })`
        #[derive(Debug)]
        struct Counter { count: u32 }

        impl Counter {
            fn new() -> Self {               // associated function (no self): a constructor
                Counter { count: 0 }         // Self = Counter
            }
            fn get(&self) -> u32 { self.count }        // &self: read
            fn tick(&mut self) { self.count += 1; }    // &mut self: change
            fn finish(self) -> u32 { self.count }      // self: consumes (moves) it
        }

        fn main() {
            let mut c = Counter::new();      // call with :: on the type
            println!("{c:?}");
            c.tick();                        // call with . on a value
            c.tick();
            println!("{c:?}");
            println!("final: {}", c.finish());
            // c.tick();                     // ❌ c was moved into finish()
        }`}
      ${table(["First parameter", "Means", "Use when"], [
        ["<code>&self</code>", "borrow the value, read only", "getters, calculations (most methods)"],
        ["<code>&mut self</code>", "borrow mutably", "changing fields"],
        ["<code>self</code>", "take ownership (consume)", "transforming into something else, builders, <code>into_*</code>"],
        ["(none)", "associated function", "constructors like <code>new</code>, <code>from_*</code>, <code>with_capacity</code>"],
      ])}
    </div>

    <div class="block">
      <h3 class="block-title">🪄 #[derive]: free superpowers</h3>
      ${rs`
        #[derive(Debug, Clone, Copy, PartialEq, Eq, Hash, PartialOrd, Ord, Default)]
        struct Pos { x: i32, y: i32 }`}
      ${flips([
        { e: "🔍", t: "Debug", c: "var(--n-yellow)", back: "<p>Print with <code>{:?}</code> or pretty <code>{:#?}</code>. Derive it on almost everything.</p>" },
        { e: "🐑", t: "Clone / Copy", c: "var(--n-pink)", back: "<p><code>Clone</code>: <code>.clone()</code> deep copy. <code>Copy</code>: implicit bit copy, only if every field is Copy.</p>" },
        { e: "⚖️", t: "PartialEq / Eq", c: "var(--n-blue)", back: "<p>Compare with <code>==</code>. <code>Eq</code> adds “equal to itself always” (floats can't: NaN ≠ NaN).</p>" },
        { e: "#️⃣", t: "Hash", c: "var(--n-green)", back: "<p>Use it as a <code>HashMap</code> key or in a <code>HashSet</code> (needs Eq too).</p>" },
        { e: "📶", t: "PartialOrd / Ord", c: "var(--n-purple)", back: "<p>Compare with <code>&lt;</code>, sort, use as <code>BTreeMap</code> key. Fields compared in order.</p>" },
        { e: "0️⃣", t: "Default", c: "var(--n-orange)", back: "<p><code>Pos::default()</code> fills every field with its default (0, \"\", false, empty Vec…).</p>" },
      ])}
    </div>

    <div class="block">
      <h3 class="block-title">🧠 Quick check</h3>
      ${quiz([
        { q: "How do you call an associated function <code>new</code> on type <code>Crab</code>?", opts: ["<code>Crab.new()</code>", "<code>Crab::new()</code>", "<code>new Crab()</code>"], ok: 1, why: "Type-level functions use <code>::</code>. Rust has no <code>new</code> keyword; <code>new</code> is just a naming habit." },
        { q: "A method that changes a field should take…", opts: ["<code>&self</code>", "<code>&mut self</code>", "<code>self</code>"], ok: 1, why: "Changing needs exclusive, mutable access." },
        { q: "What does <code>#[derive(Debug)]</code> give you?", opts: ["Faster code", "Printing with <code>{:?}</code>", "A debugger"], ok: 1, why: "It auto-implements the <code>Debug</code> trait so the value can be formatted for programmers." },
      ])}
    </div>
    ${recap([
      "Structs: named fields, tuple structs, newtypes and unit structs.",
      "<code>impl</code> blocks hold methods (<code>&self</code>, <code>&mut self</code>, <code>self</code>) and associated functions (<code>Type::new()</code>).",
      "<code>#[derive(...)]</code> auto-implements common traits: Debug, Clone, PartialEq, Hash, Default…",
    ])}
    `,
  });

  /* ================= 15. Enums & match ================= */
  RS.add({
    id: "enums-match", part: "blocks", num: 15, level: 2, minutes: 18,
    title: "Enums & pattern matching",
    tag: "A value that is exactly one of several choices, and a machine that sorts them perfectly.",
    html: () => `
    <div class="split rev">
      ${stage("enums", "The shape-sorting machine (match)")}
      <div>
        <p>An <b>enum</b> (enumeration) is a type that can be <b>one of a few variants</b>. In Rust, each variant can also <b>carry its own data</b>. That makes enums one of Rust's most powerful tools.</p>
        ${rs`
          enum Direction { North, East, South, West }

          enum Shape {
              Circle { radius: f64 },          // struct-like variant
              Rect(f64, f64),                  // tuple-like variant
              Dot,                             // no data
          }`}
        ${eli5(`<p>An enum is a <b>traffic light</b>: it's red, OR amber, OR green, never two at once and never purple. <code>match</code> is a <b>coin-sorting machine</b>: every coin drops into exactly one slot, and the machine won't even turn on if you forgot a slot.</p>`, "🚦")}
      </div>
    </div>

    <div class="block">
      <h3 class="block-title">🎰 match: handle every case</h3>
      ${code({ run: true, out: "area = 12.57\narea = 6.00\narea = 0.00" })`
        enum Shape { Circle { radius: f64 }, Rect(f64, f64), Dot }

        fn area(s: &Shape) -> f64 {
            match s {
                Shape::Circle { radius } => 3.14159 * radius * radius,
                Shape::Rect(w, h) => w * h,
                Shape::Dot => 0.0,
            }
        }

        fn main() {
            for s in [Shape::Circle { radius: 2.0 }, Shape::Rect(2.0, 3.0), Shape::Dot] {
                println!("area = {:.2}", area(&s));
            }
        }`}
      <p><code>match</code> is <b>exhaustive</b>: if you add a <code>Triangle</code> variant later, every <code>match</code> that forgot it becomes a compile error, telling you exactly where to update. That's a superpower for big programs.</p>
      ${err`
        error[E0004]: non-exhaustive patterns: \`&Shape::Dot\` not covered
         --> src/main.rs:4:11
          |
        4 |     match s {
          |           ^ pattern \`&Shape::Dot\` not covered
          |
        help: ensure that all possible cases are being handled by adding a match arm`}
    </div>

    <div class="block">
      <h3 class="block-title">🧩 The pattern zoo</h3>
      ${code({ run: true })`
        fn describe(n: i32) -> &'static str {
            match n {
                0 => "zero",
                1 | 2 | 3 => "small",                  // or-patterns
                4..=9 => "medium",                     // ranges
                x if x < 0 => "negative",              // guards
                _ => "big",                            // _ = anything else
            }
        }

        fn main() {
            for n in [0, 2, 7, -5, 100] { println!("{n}: {}", describe(n)); }

            let point = (3, -3);
            match point {
                (0, 0) => println!("origin"),
                (x, 0) | (0, x) => println!("on an axis at {x}"),
                (x, y) if x == -y => println!("on the anti-diagonal"),
                (x, y) => println!("somewhere: {x},{y}"),
            }

            let age = 15;
            match age {
                teen @ 13..=19 => println!("teenager aged {teen}"),   // @ binds while testing
                _ => println!("not a teen"),
            }

            struct P { x: i32, y: i32 }
            let P { x, y: why } = P { x: 1, y: 2 };    // destructure a struct
            let [first, .., last] = [1, 2, 3, 4, 5];   // slice patterns with ..
            println!("{x} {why} {first} {last}");
        }`}
    </div>

    <div class="block">
      <h3 class="block-title">🎯 Shortcuts when you care about one case</h3>
      ${tabs([
        { label: "if let", html: rs`
          let maybe_name: Option<&str> = Some("Ferris");
          if let Some(name) = maybe_name {
              println!("hi {name}");
          } else {
              println!("nobody here");
          }` },
        { label: "let ... else", html: rs`
          fn parse_age(s: &str) -> u8 {
              let Ok(age) = s.parse::<u8>() else {
                  return 0;            // the else must leave (return, break, panic…)
              };
              age                      // age is available for the rest of the function
          }` + `<p>Great for “get this or bail out early”, without nesting.</p>` },
        { label: "while let", html: rs`
          let mut stack = vec![1, 2, 3];
          while let Some(top) = stack.pop() {   // loop until pop() gives None
              println!("{top}");
          }` },
        { label: "matches!", html: rs`
          let is_vowel = matches!(c, 'a' | 'e' | 'i' | 'o' | 'u');
          let big_circle = matches!(shape, Shape::Circle { radius } if *radius > 10.0);` },
      ])}
    </div>

    <div class="block">
      <h3 class="block-title">🧠 Enums model states, perfectly</h3>
      <div class="split">
        ${rs`
          enum Connection {
              Disconnected,
              Connecting { attempt: u32 },
              Connected { session_id: String },
              Failed(String),
          }

          impl Connection {
              fn status(&self) -> String {
                  match self {
                      Self::Disconnected => "offline".into(),
                      Self::Connecting { attempt } => format!("trying (#{attempt})"),
                      Self::Connected { session_id } => format!("online {session_id}"),
                      Self::Failed(why) => format!("failed: {why}"),
                  }
              }
          }`}
        <div>
          <p>Compare with the usual approach in other languages: a class with <code>isConnected</code>, <code>isConnecting</code>, <code>sessionId</code> (maybe null), <code>error</code> (maybe null)… Lots of combinations make no sense (connected <i>and</i> failed?), but nothing stops them.</p>
          <div class="note green"><h4>🏆 Make invalid states unrepresentable</h4><p>With an enum, a <code>session_id</code> only exists while <code>Connected</code>. Impossible combinations <b>can't even be built</b>. Enums can have methods too, just like structs.</p></div>
        </div>
      </div>
      ${mem({ stack: [{ name: "c: Connection", cells: [["tag", "Connected"], ["payload", "session_id ptr", "s"], ["", "len 5, cap 5"]] }], heap: [{ id: "s", cells: ["a", "b", "c", "1", "2"] }], caption: "In memory an enum is a small tag (which variant) plus room for the biggest variant's data." })}
    </div>

    <div class="block">
      <h3 class="block-title">🎮 Compiles or not?</h3>
      ${compileGame([
        { code: rs`
          enum Coin { Penny, Nickel, Dime }
          fn value(c: Coin) -> u8 {
              match c { Coin::Penny => 1, Coin::Nickel => 5 }
          }`, ok: false, why: "Non-exhaustive: <code>Dime</code> isn't handled (E0004). Add it, or a <code>_ =&gt;</code> arm." },
        { code: rs`
          let n = 7;
          let kind = match n { 0 => "zero", _ => "other" };`, ok: true, why: "<code>match</code> is an expression; both arms are <code>&str</code>." },
        { code: rs`
          let n = 7;
          let kind = match n { 0 => "zero", _ => 1 };`, ok: false, why: "All arms must have the same type: <code>&str</code> vs integer (E0308)." },
      ])}
    </div>
    ${recap([
      "Enums are “one of these variants”, and each variant can carry different data.",
      "<code>match</code> is exhaustive and an expression. Patterns: literals, <code>|</code>, ranges, guards, <code>@</code>, destructuring, <code>_</code>, <code>..</code>.",
      "<code>if let</code>, <code>let…else</code>, <code>while let</code>, <code>matches!</code> for single-case handling.",
      "Use enums to make invalid states impossible to represent.",
    ])}
    `,
  });

  /* ================= 16. Option & Result ================= */
  RS.add({
    id: "option-result", part: "blocks", num: 16, level: 2, minutes: 16,
    title: "Option & Result: no null, no exceptions",
    tag: "Maybe-there values and might-fail operations, spelled out in the type.",
    html: () => `
    <div class="split">
      <div>
        <p>Two tiny enums from the standard library do jobs that other languages handle with <b>null</b> and <b>exceptions</b>:</p>
        ${rs`
          enum Option<T> {          // "maybe there is a value"
              Some(T),
              None,
          }

          enum Result<T, E> {       // "this worked, or here's why it failed"
              Ok(T),
              Err(E),
          }`}
        <p>They're so common they're in the <b>prelude</b>: you can write <code>Some</code>, <code>None</code>, <code>Ok</code>, <code>Err</code> directly.</p>
      </div>
      ${stage("option", "Gift boxes: Some, None, Ok, Err")}
    </div>
    ${eli5(`<p><code>Option</code> is a <b>gift box</b> 🎁: it might have a present inside (<code>Some</code>) or be empty (<code>None</code>). You <b>must</b> open it and check before playing. <code>Result</code> is a <b>delivery</b> 📦: either your parcel arrived (<code>Ok</code>) or you get a note saying what went wrong (<code>Err</code>). Nobody is surprised.</p>`, "🎁")}

    <div class="block">
      <h3 class="block-title">🎁 Option in action</h3>
      ${code({ run: true, out: "found Ann at 0\nno Zed\nfirst even: Some(4)\nlength: 0" })`
        fn find(names: &[&str], who: &str) -> Option<usize> {
            for (i, n) in names.iter().enumerate() {
                if *n == who { return Some(i); }
            }
            None
        }

        fn main() {
            let names = ["Ann", "Bob"];
            match find(&names, "Ann") {
                Some(i) => println!("found Ann at {i}"),
                None => println!("no Ann"),
            }
            if find(&names, "Zed").is_none() { println!("no Zed"); }

            let first_even = [3, 4, 5].iter().find(|&&x| x % 2 == 0);
            println!("first even: {first_even:?}");

            let nick: Option<String> = None;
            println!("length: {}", nick.map(|n| n.len()).unwrap_or(0));
        }`}
      <div class="note pink"><h4>🚫 You can't forget the empty case</h4><p>An <code>Option&lt;i32&gt;</code> is <b>not</b> an <code>i32</code>. You can't add 1 to it. The type system forces you to deal with <code>None</code> first. That's how Rust eliminates null-pointer crashes.</p></div>
    </div>

    <div class="block">
      <h3 class="block-title">📦 Result in action</h3>
      ${code({ run: true, out: "42 doubled is 84\nerror: invalid digit found in string" })`
        fn double(text: &str) -> Result<i32, std::num::ParseIntError> {
            let n: i32 = text.parse()?;     // ? = "if Err, return it right now"
            Ok(n * 2)
        }

        fn main() {
            match double("42") {
                Ok(v) => println!("42 doubled is {v}"),
                Err(e) => println!("error: {e}"),
            }
            if let Err(e) = double("4x2") {
                println!("error: {e}");
            }
        }`}
    </div>

    <div class="block">
      <h3 class="block-title">❓ The ? operator: error handling in one character</h3>
      <div class="grid g2">
        <div>${rs`
          // what you write
          let n = text.parse::<i32>()?;`}</div>
        <div>${rs`
          // what it means
          let n = match text.parse::<i32>() {
              Ok(v) => v,
              Err(e) => return Err(e.into()),   // also converts the error type!
          };`}</div>
      </div>
      <figure class="sketch-box scroll-x">
        <svg class="sketch" viewBox="0 0 900 210" role="img" aria-label="A chain of functions; each uses the question mark; an error at the bottom travels straight back up to the caller">
          <g class="rough">
            <rect x="30" y="40" width="190" height="70" rx="14" class="ink f-yellow"/>
            <rect x="260" y="40" width="190" height="70" rx="14" class="ink f-blue"/>
            <rect x="490" y="40" width="190" height="70" rx="14" class="ink f-purple"/>
            <rect x="720" y="40" width="150" height="70" rx="14" class="ink f-red"/>
          </g>
          <text x="125" y="82" text-anchor="middle" class="code on-n">main()</text>
          <text x="355" y="82" text-anchor="middle" class="code on-n">load_config()?</text>
          <text x="585" y="82" text-anchor="middle" class="code on-n">read_file()?</text>
          <text x="795" y="82" text-anchor="middle" class="code on-n">Err(NotFound)</text>
          <path d="M220 60 L255 60" class="thin" marker-end="url(#arr)"/><path d="M450 60 L485 60" class="thin" marker-end="url(#arr)"/><path d="M680 60 L715 60" class="thin" marker-end="url(#arr)"/>
          <path d="M790 115 C 700 190, 300 190, 130 118" class="ink s-red" marker-end="url(#arrR)"/>
          <text x="450" y="195" text-anchor="middle" class="small">each ? passes the Err straight back up, no try/catch needed</text>
        </svg>
      </figure>
      <p><code>?</code> works on <code>Option</code> too (returns <code>None</code> early) inside functions that return <code>Option</code>.</p>
    </div>

    <div class="block">
      <h3 class="block-title">🧰 The Option/Result toolbox</h3>
      ${table(["Method", "What it does", "Example"], [
        ["<code>unwrap()</code>", "Get the value or <b>panic</b>. Fine in tests and quick scripts.", "<code>\"5\".parse::&lt;i32&gt;().unwrap()</code>"],
        ["<code>expect(\"msg\")</code>", "Like unwrap, with your message. Say <b>why</b> it can't fail.", "<code>.expect(\"config must exist\")</code>"],
        ["<code>unwrap_or(x)</code> / <code>unwrap_or_default()</code>", "Value, or a fallback", "<code>port.unwrap_or(8080)</code>"],
        ["<code>unwrap_or_else(|| …)</code>", "Fallback computed lazily", "<code>.unwrap_or_else(|| load())</code>"],
        ["<code>map(|v| …)</code>", "Transform the inside, keep the box", "<code>Some(2).map(|x| x * 10)</code> → <code>Some(20)</code>"],
        ["<code>and_then(|v| …)</code>", "Chain another step that may fail", "<code>s.parse().ok().and_then(half)</code>"],
        ["<code>ok_or(err)</code>", "Option → Result", "<code>user.ok_or(\"no user\")?</code>"],
        ["<code>ok()</code>", "Result → Option (drop the error)", "<code>\"x\".parse::&lt;i32&gt;().ok()</code> → <code>None</code>"],
        ["<code>map_err(|e| …)</code>", "Change the error type", "<code>.map_err(MyError::Io)?</code>"],
        ["<code>is_some()</code> / <code>is_ok()</code>…", "Just check", "<code>if v.is_empty()…</code>"],
        ["<code>as_ref()</code>, <code>as_deref()</code>", "Borrow the inside", "<code>Option&lt;String&gt;</code> → <code>Option&lt;&str&gt;</code>"],
        ["<code>take()</code>", "Move out and leave <code>None</code>", "<code>self.cache.take()</code>"],
      ])}
    </div>

    <div class="block">
      <h3 class="block-title">🧠 Quick check</h3>
      ${quiz([
        { q: "A function might not find a user. Best return type?", opts: ["<code>User</code> (or null)", "<code>Option&lt;User&gt;</code>", "<code>Result&lt;User, ()&gt;</code>"], ok: 1, why: "“Maybe nothing” with no interesting error is exactly what Option is for." },
        { q: "What does <code>?</code> do on an <code>Err</code>?", opts: ["Panics", "Returns the error from the current function (after converting it)", "Ignores it"], ok: 1, why: "It's early return + <code>From</code> conversion." },
        { q: "<code>Some(3).map(|x| x + 1)</code> is…", opts: ["4", "<code>Some(4)</code>", "<code>None</code>"], ok: 1, why: "<code>map</code> transforms the inside but keeps the Option wrapper." },
      ])}
    </div>
    ${recap([
      "<b>Option&lt;T&gt;</b> = <code>Some(T)</code> or <code>None</code>. Replaces null; you must handle None.",
      "<b>Result&lt;T, E&gt;</b> = <code>Ok(T)</code> or <code>Err(E)</code>. Replaces exceptions; errors are values.",
      "<code>?</code> returns early on <code>Err</code>/<code>None</code> and converts the error with <code>From</code>.",
      "Combinators: <code>map</code>, <code>and_then</code>, <code>unwrap_or</code>, <code>ok_or</code>, <code>map_err</code>…",
    ])}
    `,
  });

  /* ================= 17. Error handling ================= */
  RS.add({
    id: "errors", part: "blocks", num: 17, level: 2, minutes: 16,
    title: "Error handling like a pro",
    tag: "Two kinds of trouble: the kind you recover from, and the kind where you stop the train.",
    html: () => `
    <div class="split rev">
      ${stage("errors", "Two roads: recover or panic")}
      <div>
        <div class="card" style="margin-bottom:12px"><h4>🔁 Recoverable → <code>Result</code></h4><p>File not found, bad user input, network timeout. Expected things. Return a <code>Result</code> and let the caller decide.</p></div>
        <div class="card"><h4>🛑 Unrecoverable → <code>panic!</code></h4><p>A bug: an index out of bounds, a broken promise in your own code, “this can never happen” happened. <code>panic!</code> stops the thread, <b>unwinds</b> the stack (dropping everything properly) and prints a message.</p></div>
        ${eli5(`<p>If you spill juice 🧃, you wipe it up and keep playing: that's a <code>Result</code>. If the house is on fire 🔥, you stop everything and leave: that's a <code>panic!</code>.</p>`, "🧃")}
      </div>
    </div>

    <div class="block">
      <h3 class="block-title">🔥 Panics</h3>
      ${code({ run: true })`
        fn main() {
            let v = vec![1, 2, 3];
            println!("about to panic…");
            let x = v[99];                 // index out of bounds → panic
            println!("never printed {x}");
        }`}
      <div class="out">about to panic…
thread 'main' panicked at src/main.rs:4:13:
index out of bounds: the len is 3 but the index is 99
note: run with \`RUST_BACKTRACE=1\` environment variable to display a backtrace</div>
      <p>Other ways to panic on purpose: <code>panic!("msg")</code>, <code>unreachable!()</code>, <code>todo!()</code>, <code>unimplemented!()</code>, <code>assert!(cond)</code>, <code>.unwrap()</code>, <code>.expect()</code>. In <code>Cargo.toml</code> you can choose <code>panic = "abort"</code> for smaller binaries (no unwinding).</p>
    </div>

    <div class="block">
      <h3 class="block-title">🏗️ Your own error type</h3>
      ${code({ run: true, out: "error: config file missing: app.toml\nerror: bad port: invalid digit found in string" })`
        use std::fmt;

        #[derive(Debug)]
        enum ConfigError {
            Missing(String),
            BadPort(std::num::ParseIntError),
        }

        impl fmt::Display for ConfigError {           // how it looks to humans
            fn fmt(&self, f: &mut fmt::Formatter) -> fmt::Result {
                match self {
                    ConfigError::Missing(p) => write!(f, "config file missing: {p}"),
                    ConfigError::BadPort(e) => write!(f, "bad port: {e}"),
                }
            }
        }
        impl std::error::Error for ConfigError {}

        impl From<std::num::ParseIntError> for ConfigError {   // lets ? convert automatically
            fn from(e: std::num::ParseIntError) -> Self { ConfigError::BadPort(e) }
        }

        fn port(text: Option<&str>) -> Result<u16, ConfigError> {
            let t = text.ok_or(ConfigError::Missing("app.toml".into()))?;
            Ok(t.parse::<u16>()?)                     // ParseIntError → ConfigError via From
        }

        fn main() {
            for input in [None, Some("80x")] {
                if let Err(e) = port(input) { println!("error: {e}"); }
            }
        }`}
    </div>

    <div class="block">
      <h3 class="block-title">📦 The two crates everyone uses</h3>
      <div class="grid g2">
        <div>
          <h4>🧱 <code>thiserror</code>: for libraries</h4>
          ${rs`
            #[derive(Debug, thiserror::Error)]
            enum ConfigError {
                #[error("config file missing: {0}")]
                Missing(String),
                #[error("bad port")]
                BadPort(#[from] std::num::ParseIntError),
            }`}
          <p>Writes the <code>Display</code>, <code>Error</code> and <code>From</code> code above for you. Callers get a precise enum they can <code>match</code> on.</p>
        </div>
        <div>
          <h4>🎒 <code>anyhow</code>: for applications</h4>
          ${rs`
            use anyhow::{Context, Result};

            fn main() -> Result<()> {
                let text = std::fs::read_to_string("app.toml")
                    .context("reading app.toml")?;     // add a breadcrumb
                let port: u16 = text.trim().parse()
                    .with_context(|| format!("parsing {text:?}"))?;
                println!("port {port}");
                Ok(())
            }`}
          <p>One catch-all error type with context chains and backtraces. Perfect at the top of an app where you just need a good message.</p>
        </div>
      </div>
      <div class="note"><h4>📦 <code>Box&lt;dyn Error&gt;</code>: the no-crate option</h4><p><code>fn main() -&gt; Result&lt;(), Box&lt;dyn std::error::Error&gt;&gt;</code> accepts any error type through <code>?</code>. Great for small programs and examples.</p></div>
    </div>

    <div class="block">
      <h3 class="block-title">🧭 When to panic, when to Result</h3>
      ${table(["Situation", "Use"], [
        ["User typed something invalid", "<code>Result</code>"],
        ["File / network / database trouble", "<code>Result</code>"],
        ["Your own invariant is broken (a bug)", "<code>panic!</code> / <code>assert!</code> / <code>unreachable!</code>"],
        ["Tests, examples, prototypes", "<code>unwrap()</code> / <code>expect()</code> are fine"],
        ["You know it can't fail (constant input)", "<code>expect(\"why it can't fail\")</code>"],
        ["Library code", "Almost never panic: return <code>Result</code> and document any panics in a <code># Panics</code> doc section"],
      ])}
    </div>
    <div class="block">
      <h3 class="block-title">💥 What actually happens during a panic</h3>
      <p>By default a panic <b>unwinds</b>: Rust walks back up the call stack, running <code>Drop</code> for every value it owns (newest first), so files close and locks release. Then that <b>thread</b> ends. If it was the main thread, the program exits with code 101.</p>
      ${code({ run: true, out: "dropping b\ndropping a\ncaught: true\nworker panicked: true\n(the panic messages themselves go to stderr)" })`
        use std::panic;

        struct Noisy(&'static str);
        impl Drop for Noisy {
            fn drop(&mut self) { println!("dropping {}", self.0); }
        }

        fn main() {
            let result = panic::catch_unwind(|| {
                let _a = Noisy("a");
                let _b = Noisy("b");
                panic!("boom");               // unwinding drops b, then a
            });
            println!("caught: {}", result.is_err());

            let worker = std::thread::spawn(|| { let v: Vec<i32> = vec![]; v[0] }); // index out of bounds
            println!("worker panicked: {}", worker.join().is_err()); // main keeps going
        }`}
      ${table(["Situation", "What happens"], [
        ["panic in a spawned thread", "only that thread stops; <code>join()</code> returns <code>Err</code>"],
        ["panic while holding a <code>Mutex</code>", "the lock becomes <b>poisoned</b>: the next <code>lock()</code> returns <code>Err</code> so you notice the data may be half-updated"],
        ["<code>panic = \"abort\"</code> in <code>[profile.release]</code>", "no unwinding: the process stops instantly. Smaller, slightly faster binaries; destructors don't run"],
        ["a panic during unwinding (panic inside <code>drop</code>)", "the process aborts"],
        ["a panic reaching an <code>extern \"C\"</code> function", "the process aborts (unwinding into C would be undefined behaviour)"],
        ["<code>catch_unwind</code>", "stop a panic at a boundary: FFI callbacks, thread pools, test runners. <b>Not</b> for normal error handling: that's <code>Result</code>"],
      ])}
    </div>
    <div class="block">
      <h3 class="block-title">🔗 Error chains: <code>source()</code></h3>
      <p>Real errors come in layers: “couldn't load config” <b>because</b> “invalid number” <b>because</b> “unexpected letter x”. The standard <code>Error</code> trait links each layer to its cause through <code>source()</code>, so a program can print the whole story.</p>
      ${code({ run: true, out: "error: bad config file app.toml\n  caused by: invalid digit found in string" })`
        use std::error::Error;
        use std::fmt;

        #[derive(Debug)]
        struct ConfigError { path: String, cause: std::num::ParseIntError }

        impl fmt::Display for ConfigError {
            fn fmt(&self, f: &mut fmt::Formatter) -> fmt::Result {
                write!(f, "bad config file {}", self.path)   // only THIS layer's message
            }
        }
        impl Error for ConfigError {
            fn source(&self) -> Option<&(dyn Error + 'static)> { Some(&self.cause) } // the layer below
        }

        fn load() -> Result<u16, ConfigError> {
            "80x".parse::<u16>().map_err(|e| ConfigError { path: "app.toml".into(), cause: e })
        }

        fn main() {
            if let Err(e) = load() {
                println!("error: {e}");
                let mut cause = e.source();
                while let Some(c) = cause {                  // walk down the chain
                    println!("  caused by: {c}");
                    cause = c.source();
                }
            }
        }`}
      <div class="grid g2">
        <div class="note green"><h4>✅ The golden rule</h4><p>Either put the cause in your message <b>or</b> return it from <code>source()</code>, never both, or it gets printed twice. Libraries usually return it from <code>source()</code> and let the app decide how to show it.</p></div>
        <div class="note blue"><h4>🧰 The crates do this for you</h4><p><b>thiserror</b>: mark a field <code>#[source]</code> or <code>#[from]</code>. <b>anyhow</b>: <code>.context("loading config")</code> adds a layer, and printing with <code>{:#}</code> shows the whole chain on one line (<code>{:?}</code> shows it as a list).</p></div>
      </div>
    </div>
    ${recap([
      "<code>panic!</code> for bugs (unrecoverable); <code>Result</code> for expected failures (recoverable).",
      "Custom errors: an enum + <code>Display</code> + <code>Error</code> + <code>From</code> impls so <code>?</code> converts.",
      "<b>thiserror</b> for library error enums; <b>anyhow</b> for application-level errors with context.",
      "<code>main</code> can return <code>Result</code>; <code>Box&lt;dyn Error&gt;</code> accepts any error.",
    ])}
    `,
  });

  /* ================= 18. Collections ================= */
  RS.add({
    id: "collections", part: "blocks", num: 18, level: 2, minutes: 16,
    title: "Collections",
    tag: "Vec, HashMap, HashSet and friends: containers that grow on the heap.",
    html: () => `
    <div class="split">
      <div>
        <h4>📚 Vec&lt;T&gt;: the growable list</h4>
        ${code({ run: true, out: "[10, 20, 30]\nlen 3, cap 4\nSome(30)\n[10, 20, 99]\n2nd: 20\nnone at 9" })`
          fn main() {
              let mut v: Vec<i32> = Vec::new();   // or vec![10, 20, 30]
              v.push(10);
              v.push(20);
              v.push(30);
              println!("{v:?}");
              println!("len {}, cap {}", v.len(), v.capacity());
              println!("{:?}", v.pop());          // removes the last
              v.push(99);
              println!("{v:?}");
              println!("2nd: {}", v[1]);          // panics if out of range
              match v.get(9) {                   // safe: returns Option
                  Some(x) => println!("{x}"),
                  None => println!("none at 9"),
              }
          }`}
      </div>
      ${stage("vec", "Vec growing: push, full, move to a bigger home")}
    </div>

    <div class="block">
      <h3 class="block-title">📈 How a Vec grows</h3>
      <p>A <code>Vec</code> keeps <b>length</b> (items used) and <b>capacity</b> (room reserved). When it's full and you push, it asks for a <b>bigger block</b> (usually double), copies everything over, and frees the old one. Doubling means pushes are fast on average. If you know the size, call <code>Vec::with_capacity(n)</code> to skip the moving.</p>
      ${stepper({
        title: "push past capacity",
        code: `
          let mut v = Vec::with_capacity(2);
          v.push('a');
          v.push('b');
          v.push('c');   // full! reallocate`,
        steps: [
          { line: 1, note: "Room for 2, none used.", mem: { stack: [{ name: "v", cells: [["ptr", "•", "h"], ["len", "0"], ["cap", "2"]] }], heap: [{ id: "h", c: "var(--card)", cells: [" ", " "] }] } },
          { line: 2, note: "Push 'a': fits.", mem: { stack: [{ name: "v", cells: [["ptr", "•", "h"], ["len", "1"], ["cap", "2"]] }], heap: [{ id: "h", cells: ["a", { v: " ", c: "#fffaf0" }] }] } },
          { line: 3, note: "Push 'b': now full.", mem: { stack: [{ name: "v", cells: [["ptr", "•", "h"], ["len", "2"], ["cap", "2"]] }], heap: [{ id: "h", cells: ["a", "b"] }] } },
          { line: 4, note: "Push 'c': no room! Allocate a block twice as big, copy a and b, free the old block, then add c. Any reference into the old block would now dangle: that's why Rust forbids holding <code>&v[0]</code> across a <code>push</code>.", mem: { stack: [{ name: "v", cells: [["ptr", "•", "h2"], ["len", "3"], ["cap", "4"]] }], heap: [{ id: "h", gone: true, label: "old (freed)", cells: ["a", "b"] }, { id: "h2", label: "new home", cells: ["a", "b", "c", { v: " ", c: "#fffaf0" }] }] } },
        ],
      })}
    </div>

    <div class="block">
      <h3 class="block-title">🗂️ HashMap: look things up by key</h3>
      ${code({ run: true, out: "Blue: 10\nYellow: 50\nwords: {\"a\": 2, \"crab\": 2, \"is\": 1}" })`
        use std::collections::{BTreeMap, HashMap};

        fn main() {
            let mut scores = HashMap::new();
            scores.insert("Blue", 10);
            scores.insert("Yellow", 50);
            for name in ["Blue", "Yellow"] {
                println!("{name}: {}", scores[name]);
            }

            // the entry API: "get it, or insert a default, then change it"
            let mut words = BTreeMap::new();         // BTreeMap keeps keys sorted
            for w in "a crab is a crab".split(' ') {
                *words.entry(w).or_insert(0) += 1;
            }
            println!("words: {words:?}");
        }`}
    </div>

    <div class="block">
      <h3 class="block-title">🧭 Which collection should I use?</h3>
      ${table(["Need", "Use", "Notes"], [
        ["A list, add at the end", "<code>Vec&lt;T&gt;</code>", "The default. Fast, compact, cache-friendly."],
        ["Add/remove at both ends (a queue)", "<code>VecDeque&lt;T&gt;</code>", "A ring buffer."],
        ["Find a value by key", "<code>HashMap&lt;K, V&gt;</code>", "Average O(1). Random order. Key needs <code>Hash + Eq</code>."],
        ["Keys in sorted order / ranges", "<code>BTreeMap&lt;K, V&gt;</code>", "O(log n). Key needs <code>Ord</code>."],
        ["Unique items, fast “contains?”", "<code>HashSet&lt;T&gt;</code> / <code>BTreeSet&lt;T&gt;</code>", "Sets: union, intersection, difference."],
        ["Always grab the biggest item", "<code>BinaryHeap&lt;T&gt;</code>", "A priority queue (max-heap; wrap in <code>Reverse</code> for min)."],
        ["Text", "<code>String</code>", "It's really a <code>Vec&lt;u8&gt;</code> that's guaranteed UTF-8."],
        ["Fixed size known at compile time", "<code>[T; N]</code>", "On the stack, no allocation."],
      ])}
      <div class="note blue"><h4>🔁 Three ways to loop over a collection</h4><p><code>for x in &v</code> borrows each item (<code>&T</code>). <code>for x in &mut v</code> lets you change each (<code>&mut T</code>). <code>for x in v</code> <b>consumes</b> the collection and gives you owned items (<code>T</code>). More in {{ch:iterators}}.</p></div>
    </div>
    <div class="block">
      <h3 class="block-title">🧰 The Vec and slice methods you'll use every week</h3>
      ${code({ run: true, out: "[1, 3, 5, 8]\nOk(2) Err(2)\n[-1.0, 0.0, 2.5, NaN]\n[(\"Ana\", 31), (\"Cy\", 31), (\"Bo\", 25)]" })`
        fn main() {
            let mut v = vec![5, 3, 3, 9, 1, 3, 8];
            v.retain(|&x| x != 9);        // keep only items that pass the test
            v.sort_unstable();            // fastest sort; equal items may swap places
            v.dedup();                    // drop CONSECUTIVE duplicates (so sort first)
            println!("{v:?}");

            // binary search needs sorted data: Ok(index) if found, Err(where it would go)
            println!("{:?} {:?}", v.binary_search(&5), v.binary_search(&4));

            // floats aren't Ord (NaN isn't equal to itself), so sort with total_cmp
            let mut f = vec![2.5, f64::NAN, -1.0, 0.0];
            f.sort_by(|a, b| a.total_cmp(b));
            println!("{f:?}");

            // sort by a key; sort_by_key is STABLE, so Ana stays before Cy
            let mut people = vec![("Ana", 31), ("Bo", 25), ("Cy", 31)];
            people.sort_by_key(|p| std::cmp::Reverse(p.1));   // oldest first
            println!("{people:?}");
        }`}
      ${table(["Want to…", "Method"], [
        ["keep / remove items by a test", "<code>retain(|x| …)</code>, <code>retain_mut</code>, <code>extract_if</code> (take them out)"],
        ["remove duplicates", "<code>sort()</code> then <code>dedup()</code>, or <code>dedup_by_key</code>"],
        ["sort", "<code>sort</code> (stable), <code>sort_unstable</code> (faster), <code>sort_by</code>, <code>sort_by_key</code>, <code>sort_by_cached_key</code>"],
        ["find", "<code>contains</code>, <code>iter().position</code>, <code>binary_search</code> (sorted), <code>partition_point</code>"],
        ["take a piece out", "<code>drain(2..5)</code>, <code>split_off(i)</code>, <code>truncate(n)</code>, <code>swap_remove(i)</code> (O(1), changes order)"],
        ["rearrange", "<code>reverse</code>, <code>swap(a, b)</code>, <code>rotate_left(n)</code>, <code>fill(x)</code>"],
        ["look at groups", "<code>chunks(3)</code>, <code>windows(2)</code>, <code>split(|x| …)</code>, <code>first</code> / <code>last</code>"],
        ["combine", "<code>extend</code>, <code>append</code>, <code>concat()</code>, <code>join(\", \")</code>"],
      ])}
      <div class="note"><h4>⚡ Speed tips</h4><p><code>Vec::with_capacity(n)</code> when you know the size; <code>swap_remove</code> instead of <code>remove</code> when order doesn't matter; a <code>HashSet</code> instead of <code>contains</code> in a loop on big data.</p></div>
    </div>
    ${recap([
      "<code>Vec</code> = growable array on the heap (ptr, len, cap). <code>v[i]</code> panics if out of range; <code>v.get(i)</code> returns Option.",
      "Vec reallocates when full (doubling), which is why references into it can't survive a push.",
      "<code>HashMap</code> / <code>BTreeMap</code> for key→value; the <b>entry API</b> for insert-or-update.",
      "Also: <code>VecDeque</code>, <code>HashSet</code>, <code>BTreeSet</code>, <code>BinaryHeap</code>.",
    ])}
    `,
  });

  /* ================= 19. Modules ================= */
  RS.add({
    id: "modules", part: "blocks", num: 19, level: 2, minutes: 14,
    title: "Modules, crates & visibility",
    tag: "Rooms inside houses inside a town: organising code and deciding who may come in.",
    html: () => `
    <div class="split rev">
      ${stage("modules", "Rooms with doors: pub and private")}
      <div>
        <p>As programs grow, you split them up. Rust has a neat hierarchy:</p>
        <ul>
          <li>📦 <b>Package</b>: one <code>Cargo.toml</code>; contains one or more crates.</li>
          <li>🏠 <b>Crate</b>: one compiled unit: a library (<code>src/lib.rs</code>) or a binary (<code>src/main.rs</code>).</li>
          <li>🚪 <b>Module</b>: a named room inside a crate, made with <code>mod</code>. Modules can nest.</li>
          <li>🔑 <b>Visibility</b>: everything is <b>private by default</b>. <code>pub</code> opens the door.</li>
        </ul>
        ${eli5(`<p>Your code is a <b>house</b>. Modules are <b>rooms</b>. Things in a room are private unless you put a <b>“pub” sign</b> on them. Visitors (other modules or crates) can only use what has a sign.</p>`, "🏠")}
      </div>
    </div>

    <div class="block">
      <h3 class="block-title">🗂️ Modules in one file, and across files</h3>
      <div class="grid g2">
        ${code({ title: "src/main.rs" })`
          mod kitchen {                    // a module
              pub fn cook() {              // pub: visible outside
                  chop();                  // private helpers are fine inside
                  println!("🍳 dinner!");
              }
              fn chop() {}                 // private
              pub mod fridge {             // nested module
                  pub const TEMP: i8 = 4;
              }
          }

          use kitchen::fridge::TEMP;       // bring a name into scope

          fn main() {
              kitchen::cook();
              // kitchen::chop();          // ❌ private
              println!("fridge at {TEMP}°C");
          }`}
        <div>
          <p>The same thing split across files:</p>
          <figure class="sketch-box">
            <svg class="sketch narrow" viewBox="0 0 420 260" role="img" aria-label="File tree: src/main.rs, src/kitchen.rs, src/kitchen/fridge.rs">
              <text x="20" y="40" class="code">📁 src/</text>
              <text x="50" y="80" class="code">📄 main.rs</text><text x="200" y="80" class="small">mod kitchen;</text>
              <text x="50" y="120" class="code">📄 kitchen.rs</text><text x="200" y="120" class="small">pub mod fridge; …</text>
              <text x="50" y="160" class="code">📁 kitchen/</text>
              <text x="80" y="200" class="code">📄 fridge.rs</text><text x="220" y="200" class="small">pub const TEMP…</text>
              <text x="20" y="245" class="small">“mod x;” = load x.rs (or x/mod.rs)</text>
            </svg>
          </figure>
        </div>
      </div>
    </div>

    <div class="block">
      <h3 class="block-title">🧭 Paths &amp; use</h3>
      ${rs`
        use std::collections::HashMap;              // a std type
        use std::io::{self, Read, Write};           // several at once (self = std::io)
        use crate::kitchen::cook;                   // crate:: = from the root of THIS crate
        use super::helpers;                         // super:: = the parent module
        use self::inner::thing;                     // self:: = this module
        use serde::{Deserialize, Serialize};        // from a dependency crate
        use std::fmt::Result as FmtResult;          // rename to avoid clashes
        pub use crate::kitchen::fridge::TEMP;       // re-export: make it part of YOUR public API`}
      ${table(["Visibility", "Who can see it"], [
        ["(nothing)", "this module and its children"],
        ["<code>pub</code>", "everyone who can reach the module"],
        ["<code>pub(crate)</code>", "anywhere in this crate, not outside it"],
        ["<code>pub(super)</code>", "the parent module"],
        ["<code>pub(in crate::a::b)</code>", "a specific module path"],
      ])}
      <div class="note"><h4>🧱 Struct fields are private too</h4><p><code>pub struct User { pub name: String, password_hash: String }</code>: other modules can read <code>name</code> but never touch <code>password_hash</code>, and can't build a <code>User</code> with <code>{ }</code> either. They must use your constructor. That's how Rust does encapsulation. (Enum variants of a <code>pub enum</code> are all public.)</p></div>
    </div>

    <div class="block">
      <h3 class="block-title">🧰 Library + binary in one package</h3>
      <div class="grid g2">
        ${code({ title: "src/lib.rs" })`
          //! My pet shop library.
          pub mod pets;
          pub use pets::Pet;      // nice short path for users

          pub fn open_shop() -> Vec<Pet> { vec![] }`}
        ${code({ title: "src/main.rs" })`
          use pet_shop::open_shop;   // the binary uses the library by crate name

          fn main() {
              let pets = open_shop();
              println!("{} pets", pets.len());
          }`}
      </div>
      <p>A common, testable layout: almost all logic in <code>lib.rs</code>, and a thin <code>main.rs</code> that parses arguments and calls it. The <b>prelude</b> (<code>Vec</code>, <code>String</code>, <code>Option</code>, <code>Some</code>, <code>Ok</code>, <code>Clone</code>…) is imported into every module automatically.</p>
    </div>
    ${recap([
      "Package (Cargo.toml) → crates (lib/bin) → modules (<code>mod</code>) → items.",
      "Everything is <b>private by default</b>; <code>pub</code>, <code>pub(crate)</code>, <code>pub(super)</code> open it up.",
      "Paths: <code>crate::</code>, <code>super::</code>, <code>self::</code>; <code>use</code> brings names in; <code>pub use</code> re-exports.",
      "<code>mod x;</code> loads <code>x.rs</code> or <code>x/mod.rs</code>. Private struct fields give encapsulation.",
    ])}
    `,
  });
})();
