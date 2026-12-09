/* Part 5 · Abstractions — chapters 20-27 */
(function () {
  const { stage, eli5, flips, tabs, table, quiz, recap, mem, stepper, compileGame } = RS;

  /* ================= 20. Generics ================= */
  RS.add({
    id: "generics", part: "abstractions", num: 20, level: 2, minutes: 15,
    title: "Generics",
    tag: "Write it once for any type T, and the compiler stamps out a fast copy for each type you use.",
    html: () => `
    <div class="split">
      <div>
        <p>Say you want the largest item in a list of numbers, and also in a list of letters. Without generics you'd write the same function twice. With <b>generics</b> you write it once, with a placeholder type <code>T</code>:</p>
        ${code({ run: true, out: "100\ny\n3.5" })`
          fn largest<T: PartialOrd + Copy>(list: &[T]) -> T {
              let mut big = list[0];
              for &item in list {
                  if item > big { big = item; }
              }
              big
          }

          fn main() {
              println!("{}", largest(&[34, 50, 25, 100, 65]));
              println!("{}", largest(&['y', 'm', 'a']));
              println!("{}", largest(&[1.5, 3.5, 2.0]));
          }`}
        <p><code>&lt;T: PartialOrd + Copy&gt;</code> reads: “for any type <code>T</code> that can be compared with <code>&gt;</code> and copied”. Those requirements are <b>trait bounds</b> (next chapter).</p>
      </div>
      ${stage("generics", "One cookie cutter, many types")}
    </div>
    ${eli5(`<p>A generic function is a <b>cookie cutter</b> in a star shape. You can press it into chocolate dough, vanilla dough or gingerbread. The shape (your code) is the same; the dough (the type) changes. Rust bakes a separate tray for each dough <b>before</b> the party, so serving is instant.</p>`, "⭐")}

    <div class="block">
      <h3 class="block-title">🧱 Generic structs, enums and impls</h3>
      ${rs`
        struct Point<T> { x: T, y: T }             // both fields the same type
        struct Pair<A, B> { left: A, right: B }    // two different type parameters

        impl<T> Point<T> {                          // methods for every Point<T>
            fn x(&self) -> &T { &self.x }
        }
        impl Point<f64> {                           // only for Point<f64>
            fn distance_from_origin(&self) -> f64 { (self.x * self.x + self.y * self.y).sqrt() }
        }

        let p = Point { x: 5, y: 10 };              // Point<i32>, inferred
        let q: Point<f64> = Point { x: 3.0, y: 4.0 };
        // Option<T> and Result<T, E> are generic enums you already know!`}
    </div>

    <div class="block">
      <h3 class="block-title">🏭 Monomorphization: why generics are free</h3>
      <p>At compile time Rust looks at every type you actually used and generates a <b>specialised copy</b> of the function for each (“mono-morph-ization” = make one shape per type):</p>
      <figure class="sketch-box scroll-x">
        <svg class="sketch" viewBox="0 0 900 230" role="img" aria-label="One generic largest of T becomes three concrete functions: largest_i32, largest_char, largest_f64">
          <g class="rough">
            <rect x="30" y="80" width="230" height="70" rx="14" class="ink f-purple"/>
            <rect x="560" y="20" width="310" height="55" rx="12" class="ink f-yellow"/>
            <rect x="560" y="88" width="310" height="55" rx="12" class="ink f-green"/>
            <rect x="560" y="156" width="310" height="55" rx="12" class="ink f-blue"/>
          </g>
          <text x="145" y="122" text-anchor="middle" class="code on-n">largest&lt;T&gt;</text>
          <path d="M265 115 C 380 115, 420 50, 552 48" class="ink" marker-end="url(#arr)"/>
          <path d="M265 115 L552 115" class="ink" marker-end="url(#arr)"/>
          <path d="M265 115 C 380 115, 420 183, 552 183" class="ink" marker-end="url(#arr)"/>
          <text x="410" y="105" text-anchor="middle" class="small">compiler</text>
          <text x="715" y="53" text-anchor="middle" class="code on-n">largest_i32(&amp;[i32])</text>
          <text x="715" y="121" text-anchor="middle" class="code on-n">largest_char(&amp;[char])</text>
          <text x="715" y="189" text-anchor="middle" class="code on-n">largest_f64(&amp;[f64])</text>
        </svg>
      </figure>
      <div class="grid g2">
        <div class="note green"><h4>👍 The upside</h4><p>Each copy is as fast as hand-written code, and can be inlined and optimised for its type. <b>Zero runtime cost.</b></p></div>
        <div class="note pink"><h4>👎 The trade-off</h4><p>More copies = bigger binaries and longer compile times. When that matters, trait objects (<code>dyn</code>, {{ch:trait-objects}}) use one shared copy instead.</p></div>
      </div>
    </div>

    <div class="block">
      <h3 class="block-title">🔧 More generic tricks</h3>
      ${tabs([
        { label: "where clauses", html: rs`
          fn summarize<T, U>(a: T, b: U) -> String
          where
              T: std::fmt::Display + Clone,       // tidier than putting it all in < >
              U: std::fmt::Debug,
          {
              format!("{a} / {b:?}")
          }` },
        { label: "turbofish ::<>", html: rs`
          let n = "42".parse::<u32>().unwrap();    // tell parse which type you want
          let v = (1..4).collect::<Vec<_>>();      // _ = "you figure out the item type"
          let e = Vec::<String>::new();` + "<p>The <code>::&lt;&gt;</code> is lovingly called the <b>turbofish</b> 🐟💨.</p>" },
        { label: "const generics", html: rs`
          struct Grid<const W: usize, const H: usize> {
              cells: [[u8; W]; H],                 // sizes are part of the type
          }
          fn sum<const N: usize>(arr: [i32; N]) -> i32 { arr.iter().sum() }
          let g: Grid<3, 2> = Grid { cells: [[0; 3]; 2] };` },
        { label: "PhantomData", html: rs`
          use std::marker::PhantomData;
          struct Meters;  struct Feet;
          struct Length<Unit> { value: f64, _unit: PhantomData<Unit> }
          // Length<Meters> and Length<Feet> can't be mixed up, at zero runtime cost` },
      ])}
    </div>
    ${recap([
      "Generics (<code>&lt;T&gt;</code>) let functions, structs, enums and impls work for many types.",
      "<b>Trait bounds</b> (<code>T: Display</code>, <code>where</code>) say what a type must be able to do.",
      "<b>Monomorphization</b> makes a specialised copy per type: zero runtime cost, bigger binaries.",
      "Turbofish <code>::&lt;T&gt;</code>, const generics <code>const N: usize</code>, <code>PhantomData</code> for type tags.",
    ])}
    `,
  });

  /* ================= 21. Traits ================= */
  RS.add({
    id: "traits", part: "abstractions", num: 21, level: 2, minutes: 20,
    title: "Traits",
    tag: "A trait is a promise: “any type with this badge can do these things”.",
    html: () => `
    <div class="split rev">
      ${stage("traits", "Plugs and sockets: types implementing a trait")}
      <div>
        <p>A <b>trait</b> describes <b>behaviour</b> that types can share. It's like an interface in Java or Go, a protocol in Swift, or a type class in Haskell.</p>
        ${code({ run: true, out: "Ferris says: click click 🦀\nRex says: Woof!\nRex is a good animal" })`
          trait Speak {
              fn name(&self) -> String;
              fn sound(&self) -> String;
              fn greet(&self) -> String {          // default method: free for implementors
                  format!("{} says: {}", self.name(), self.sound())
              }
          }

          struct Crab;
          struct Dog { name: String }

          impl Speak for Crab {
              fn name(&self) -> String { "Ferris".into() }
              fn sound(&self) -> String { "click click 🦀".into() }
          }
          impl Speak for Dog {
              fn name(&self) -> String { self.name.clone() }
              fn sound(&self) -> String { "Woof!".into() }
          }

          fn praise(a: &impl Speak) { println!("{} is a good animal", a.name()); }

          fn main() {
              let rex = Dog { name: "Rex".into() };
              println!("{}", Crab.greet());
              println!("{}", rex.greet());
              praise(&rex);
          }`}
      </div>
    </div>
    ${eli5(`<p>A trait is a <b>badge</b> 🏅. The “Can Swim” badge says “you can swim”. A duck, a fish and a kid can all earn it, each in their own way. A swimming pool only cares about the badge, not what animal you are.</p>`, "🏅")}

    <div class="block">
      <h3 class="block-title">🎯 Three ways to ask for “anything that implements Speak”</h3>
      ${rs`
        fn a(x: &impl Speak) { }                    // 1. impl Trait in argument position (short)
        fn b<T: Speak>(x: &T) { }                   // 2. generic with a bound (same thing, more control)
        fn c<T>(x: &T) where T: Speak + Clone { }   // 3. where clause for many bounds
        fn d() -> impl Speak { Crab }               // return "some type that is Speak"
        fn e(x: &dyn Speak) { }                     // dynamic dispatch (trait objects)`}
    </div>

    <div class="block">
      <h3 class="block-title">🗺️ Tour of the standard traits you'll meet everywhere</h3>
      ${flips([
        { e: "🖨️", t: "Display", c: "var(--n-yellow)", back: "<p>How a value prints for <b>users</b> with <code>{}</code>. Implementing it also gives you <code>.to_string()</code>.</p>" },
        { e: "🔍", t: "Debug", c: "var(--n-orange)", back: "<p>How it prints for <b>programmers</b> with <code>{:?}</code>. Usually <code>#[derive(Debug)]</code>.</p>" },
        { e: "🐑", t: "Clone / Copy", c: "var(--n-pink)", back: "<p>Explicit duplicate with <code>.clone()</code> / implicit bitwise copy for small stack types.</p>" },
        { e: "⚖️", t: "PartialEq / Eq / Ord", c: "var(--n-blue)", back: "<p><code>==</code>, <code>&lt;</code>, sorting. <code>Ord</code> gives <code>.cmp()</code>, <code>max()</code>, <code>sort()</code>.</p>" },
        { e: "#️⃣", t: "Hash", c: "var(--n-green)", back: "<p>Turns a value into a number for <code>HashMap</code>/<code>HashSet</code> keys.</p>" },
        { e: "0️⃣", t: "Default", c: "var(--n-purple)", back: "<p>A sensible starting value: <code>T::default()</code>, <code>..Default::default()</code>.</p>" },
        { e: "🔄", t: "From / Into", c: "var(--n-teal)", back: "<p>Conversions. Implement <code>From&lt;A&gt; for B</code> and you get <code>a.into()</code> for free. <code>?</code> uses <code>From</code> to convert errors.</p>" },
        { e: "🪞", t: "AsRef / Borrow", c: "var(--n-yellow)", back: "<p>Cheap reference conversions: a function taking <code>impl AsRef&lt;Path&gt;</code> accepts <code>&str</code>, <code>String</code>, <code>PathBuf</code>…</p>" },
        { e: "🔁", t: "Iterator", c: "var(--n-orange)", back: "<p>Has <code>next()</code>. Unlocks 70+ adapter methods like <code>map</code>, <code>filter</code>, <code>sum</code>. See {{ch:iterators}}.</p>" },
        { e: "🧹", t: "Drop", c: "var(--n-pink)", back: "<p>Code to run when a value is destroyed: closing files, unlocking, freeing. You never call it directly.</p>" },
        { e: "👉", t: "Deref", c: "var(--n-blue)", back: "<p>Lets <code>*x</code> and auto-deref work for smart pointers like <code>Box</code>, <code>String</code> → <code>&str</code>.</p>" },
        { e: "➕", t: "Add, Mul, Index…", c: "var(--n-green)", back: "<p>Operator overloading. <code>impl Add for Point</code> makes <code>p1 + p2</code> work.</p>" },
      ], "g4")}
    </div>

    <div class="block">
      <h3 class="block-title">➕ Operator overloading and associated types</h3>
      ${code({ run: true, out: "Point { x: 4, y: 6 }\n1 2 3" })`
        use std::ops::Add;

        #[derive(Debug, Clone, Copy)]
        struct Point { x: i32, y: i32 }

        impl Add for Point {
            type Output = Point;                  // an associated type
            fn add(self, o: Point) -> Point { Point { x: self.x + o.x, y: self.y + o.y } }
        }

        struct Countdown(u32);
        impl Iterator for Countdown {
            type Item = u32;                      // Iterator's associated type
            fn next(&mut self) -> Option<u32> {
                if self.0 == 0 { return None; }
                self.0 -= 1;
                Some(3 - self.0)
            }
        }

        fn main() {
            println!("{:?}", Point { x: 1, y: 2 } + Point { x: 3, y: 4 });
            for n in Countdown(3) { print!("{n} "); }
        }`}
      <p>An <b>associated type</b> (<code>type Item</code>) is a type the implementor picks once. Unlike a generic parameter, each type can implement <code>Iterator</code> only once, with one <code>Item</code>.</p>
    </div>

    <div class="block">
      <h3 class="block-title">🧬 Advanced trait features</h3>
      ${tabs([
        { label: "Supertraits", html: rs`
          trait Pet: Speak + std::fmt::Debug {   // to be a Pet you must also be Speak and Debug
              fn owner(&self) -> &str;
          }` },
        { label: "Blanket impls", html: rs`
          trait Shout { fn shout(&self) -> String; }
          impl<T: std::fmt::Display> Shout for T {     // EVERY Display type gets shout()
              fn shout(&self) -> String { self.to_string().to_uppercase() }
          }
          // 42.shout() == "42", "hi".shout() == "HI"` + "<p>The standard library does this a lot, e.g. everything with <code>Display</code> gets <code>ToString</code>.</p>" },
        { label: "Orphan rule", html: `<p>You may implement a trait for a type only if <b>the trait or the type is defined in your crate</b>. You can't <code>impl Display for Vec&lt;i32&gt;</code>: both are foreign. This keeps two crates from writing conflicting impls.</p>` + rs`
          struct Wrapper(Vec<String>);                  // the newtype workaround
          impl std::fmt::Display for Wrapper {
              fn fmt(&self, f: &mut std::fmt::Formatter) -> std::fmt::Result {
                  write!(f, "[{}]", self.0.join(", "))
              }
          }` },
        { label: "Generic traits vs associated types", html: rs`
          trait Convert<T> { fn convert(&self) -> T; }   // a type can implement Convert<i32> AND Convert<String>
          trait Container { type Item; fn get(&self) -> Self::Item; }  // only ONE Item per type` },
        { label: "Marker traits", html: `<p>Some traits have no methods; they just <b>label</b> a type: <code>Copy</code>, <code>Send</code> (safe to move to another thread), <code>Sync</code> (safe to share between threads), <code>Sized</code> (size known at compile time), <code>Unpin</code>. The compiler often implements them automatically.</p>` },
      ])}
    </div>

    <div class="block">
      <h3 class="block-title">🧠 Quick check</h3>
      ${quiz([
        { q: "Can you add a <code>fly()</code> method to the built-in <code>i32</code> type?", opts: ["No, never", "Yes: define your own trait and implement it for i32"], ok: 1, why: "Your trait + a foreign type is allowed by the orphan rule. That's called an <b>extension trait</b>." },
        { q: "What's a default method?", opts: ["A method every implementor must write", "A method the trait provides, which implementors may override"], ok: 1, why: "Like <code>greet()</code> above: free unless you want your own version." },
        { q: "Implementing <code>From&lt;A&gt; for B</code> also gives you…", opts: ["<code>a.into()</code> producing a B", "Nothing else"], ok: 0, why: "There's a blanket impl of <code>Into</code> for every <code>From</code>." },
      ])}
    </div>
    ${recap([
      "A <b>trait</b> defines shared behaviour; <code>impl Trait for Type</code> provides it. Default methods are optional to override.",
      "Use traits as bounds: <code>impl Trait</code>, <code>&lt;T: Trait&gt;</code>, <code>where</code>; or return <code>impl Trait</code>.",
      "Know the std traits: Display, Debug, Clone, Copy, PartialEq, Ord, Hash, Default, From/Into, Iterator, Drop, Deref, ops.",
      "Associated types, supertraits, blanket impls, and the orphan rule (newtype to work around it).",
    ])}
    `,
  });

  /* ================= 22. Trait objects ================= */
  RS.add({
    id: "trait-objects", part: "abstractions", num: 22, level: 3, minutes: 15,
    title: "Trait objects & dynamic dispatch",
    tag: "dyn Trait: a mixed bag of different types that all share a trait, decided at runtime.",
    html: () => `
    <div class="split">
      <div>
        <p>Generics pick the type <b>at compile time</b>. But what if you want one list holding <b>different</b> types, like a crab, a dog and a cat, all of which can <code>Speak</code>? A <code>Vec&lt;T&gt;</code> holds just one type. Enter <b>trait objects</b>: <code>dyn Speak</code>.</p>
        ${code({ run: true, out: "click 🦀\nwoof 🐶\nmeow 🐱" })`
          trait Speak { fn sound(&self) -> String; }
          struct Crab; struct Dog; struct Cat;
          impl Speak for Crab { fn sound(&self) -> String { "click 🦀".into() } }
          impl Speak for Dog  { fn sound(&self) -> String { "woof 🐶".into() } }
          impl Speak for Cat  { fn sound(&self) -> String { "meow 🐱".into() } }

          fn main() {
              let zoo: Vec<Box<dyn Speak>> = vec![Box::new(Crab), Box::new(Dog), Box::new(Cat)];
              for animal in &zoo {
                  println!("{}", animal.sound());   // which sound()? decided at runtime
              }
          }`}
      </div>
      ${stage("dyn", "Fat pointer → vtable → the right function")}
    </div>

    <div class="block">
      <h3 class="block-title">🔬 How it works: fat pointers &amp; vtables</h3>
      <p>A <code>&dyn Speak</code> or <code>Box&lt;dyn Speak&gt;</code> is a <b>fat pointer</b>: two addresses. One points to the <b>data</b>; the other to a <b>vtable</b>, a little table the compiler made for each type, listing where its trait methods live.</p>
      ${mem({ stack: [{ name: "zoo[0]: Box<dyn Speak>", cells: [["data", "•", "d"], ["vtable", "•", "vt"]] }], heap: [{ id: "d", label: "the Crab's data (zero bytes here)", c: "var(--n-orange)", cells: ["Crab"] }, { id: "vt", label: "Crab's vtable (in the program)", c: "var(--n-purple)", cells: ["drop", "size", "align", "sound → Crab::sound"] }], caption: "Calling animal.sound() = look up the sound slot in the vtable, then jump there." })}
    </div>

    <div class="block">
      <h3 class="block-title">⚖️ Static vs dynamic dispatch</h3>
      ${table(["", "Generics / <code>impl Trait</code> (static)", "<code>dyn Trait</code> (dynamic)"], [
        ["Which function is called is decided…", "at compile time", "at runtime, via the vtable"],
        ["Speed", { c: "yes", t: "fastest, can inline" }, { c: "mid", t: "one extra pointer jump, no inlining" }],
        ["Binary size", "one copy per type", "one shared copy"],
        ["Mixed types in one collection", { c: "no", t: "no" }, { c: "yes", t: "yes" }],
        ["Typical form", "<code>fn f(x: impl Speak)</code>", "<code>Box&lt;dyn Speak&gt;</code>, <code>&dyn Speak</code>, <code>Arc&lt;dyn Speak&gt;</code>"],
      ])}
      <div class="note blue"><h4>🧭 Rule of thumb</h4><p>Default to generics. Reach for <code>dyn</code> for heterogeneous collections, plugin systems, or to cut compile time/binary size. And if you know the full list of types up front, an <b>enum</b> is often simplest and fastest of all!</p></div>
    </div>

    <div class="block">
      <h3 class="block-title">🚫 Not every trait can be dyn (dyn compatibility)</h3>
      <p>A trait can be used as <code>dyn Trait</code> only if its methods can be put in a vtable. Roughly, methods must not:</p>
      <ul>
        <li>return <code>Self</code> (the caller doesn't know the size), like <code>Clone::clone</code>;</li>
        <li>have their own generic type parameters (infinite possible copies).</li>
      </ul>
      ${rs`
        trait Shape { fn area(&self) -> f64; }                  // ✅ dyn-compatible
        trait Cloner { fn clone_me(&self) -> Self; }             // ❌ returns Self
        trait Shape2 {
            fn area(&self) -> f64;
            fn dup(&self) -> Self where Self: Sized;             // ✅ excluded from the vtable
        }`}
      <p class="muted">You may see this called “object safety” in older material.</p>
    </div>
    ${recap([
      "<code>dyn Trait</code> lets different types share one slot, chosen at runtime. Always behind a pointer: <code>&dyn</code>, <code>Box&lt;dyn&gt;</code>, <code>Arc&lt;dyn&gt;</code>.",
      "It's a <b>fat pointer</b>: data pointer + vtable pointer.",
      "Static dispatch (generics) is faster and inlinable; dynamic dispatch is flexible and smaller.",
      "Only dyn-compatible traits can be trait objects (no <code>Self</code> returns, no generic methods).",
    ])}
    `,
  });

  /* ================= 23. Closures ================= */
  RS.add({
    id: "closures", part: "abstractions", num: 23, level: 2, minutes: 15,
    title: "Closures",
    tag: "Little anonymous functions that can grab things from around them.",
    html: () => `
    <div class="split rev">
      ${stage("closures", "A closure's backpack: borrow or move")}
      <div>
        <p>A <b>closure</b> is a function without a name that you can store in a variable or pass around. Its parameters go between pipes <code>|x|</code>:</p>
        ${code({ run: true, out: "6\n15\nHi, Ferris!" })`
          fn main() {
              let double = |x| x * 2;              // types inferred
              let add = |a: i32, b: i32| -> i32 { a + b };
              println!("{}", double(3));
              println!("{}", add(7, 8));

              let name = String::from("Ferris");
              let greet = || println!("Hi, {name}!");   // captures name from outside!
              greet();
          }`}
        ${eli5(`<p>A closure is a little <b>robot with a backpack</b> 🎒. When you make it, it packs things it sees around it. It can just <b>look</b> at them (borrow), <b>scribble</b> on them (mutable borrow), or <b>take them for keeps</b> (<code>move</code>).</p>`, "🤖")}
      </div>
    </div>

    <div class="block">
      <h3 class="block-title">🎒 How closures capture: Fn, FnMut, FnOnce</h3>
      <p>Rust picks the gentlest capture that works, and the closure gets one of three traits:</p>
      <div class="grid g3">
        <div class="card c-top" style="border-top-color:var(--green)"><h4>👀 Fn</h4><p>Only <b>reads</b> what it captured (borrows <code>&</code>). Can be called any number of times, even at once from many places.</p>${rs`
          let x = 5;
          let show = || println!("{x}");`}</div>
        <div class="card c-top" style="border-top-color:var(--yellow)"><h4>✍️ FnMut</h4><p><b>Changes</b> something it captured (<code>&mut</code>). Can be called many times, but not at the same time.</p>${rs`
          let mut n = 0;
          let mut inc = || n += 1;
          inc(); inc();`}</div>
        <div class="card c-top" style="border-top-color:var(--pink)"><h4>🍽️ FnOnce</h4><p><b>Consumes</b> something it captured (moves it out). Can be called only <b>once</b>.</p>${rs`
          let s = String::from("bye");
          let eat = || drop(s);
          eat();  // eat(); ❌ twice`}</div>
      </div>
      <p>Every <code>Fn</code> is also an <code>FnMut</code>, and every <code>FnMut</code> is also an <code>FnOnce</code>. So when <b>you</b> accept a closure, ask for the most flexible one you can: <code>FnOnce</code> if you call it once, <code>FnMut</code> if many times, <code>Fn</code> if you need shared calls.</p>
    </div>

    <div class="block">
      <h3 class="block-title">🚚 move closures</h3>
      ${code({ run: true, out: "from the thread: [1, 2, 3]" })`
        use std::thread;

        fn main() {
            let data = vec![1, 2, 3];
            let handle = thread::spawn(move || {      // move: the closure OWNS data now
                println!("from the thread: {data:?}");
            });
            handle.join().unwrap();
            // println!("{data:?}");                   // ❌ data moved into the thread
        }`}
      <p><code>move</code> forces the closure to take ownership of everything it uses. You need it when the closure might <b>outlive</b> the current function: threads, async tasks, returned closures. Note: <code>move</code> is about <b>how it captures</b>, not which <code>Fn*</code> trait it gets.</p>
    </div>

    <div class="block">
      <h3 class="block-title">📮 Passing and returning closures</h3>
      ${code({ run: true, out: "11\n[2, 4, 6]\n13" })`
        fn apply_twice<F: Fn(i32) -> i32>(f: F, x: i32) -> i32 { f(f(x)) }

        fn make_adder(n: i32) -> impl Fn(i32) -> i32 {
            move |x| x + n                          // returns a closure
        }

        fn main() {
            println!("{}", apply_twice(|x| x * 2 + 1, 2));   // 2 → 5 → 11
            let doubled: Vec<i32> = vec![1, 2, 3].iter().map(|x| x * 2).collect();
            println!("{doubled:?}");
            let add10 = make_adder(10);
            println!("{}", add10(3));

            let ops: Vec<Box<dyn Fn(i32) -> i32>> = vec![Box::new(|x| x + 1), Box::new(|x| x * x)];
            let _ = ops;   // different closures in one Vec need Box<dyn Fn>
        }`}
      <div class="note"><h4>🧩 Plain functions work too</h4><p>A normal <code>fn</code> can be passed wherever a closure is expected: <code>.map(str::len)</code>, <code>.map(String::from)</code>. Its type is a <b>function pointer</b> <code>fn(i32) -&gt; i32</code>. Each closure has its own unique, unnamed type; that's why you write <code>impl Fn</code> or <code>Box&lt;dyn Fn&gt;</code>.</p></div>
    </div>
    ${recap([
      "Closures: <code>|args| body</code>. They can capture variables from their surroundings.",
      "Capture modes → traits: <b>Fn</b> (read), <b>FnMut</b> (change), <b>FnOnce</b> (consume, call once).",
      "<code>move</code> makes the closure own its captures; needed for threads and returned closures.",
      "Accept with generics <code>F: Fn(..)</code> / <code>impl Fn</code>; store different ones as <code>Box&lt;dyn Fn&gt;</code>.",
    ])}
    `,
  });

  /* ================= 24. Iterators ================= */
  RS.add({
    id: "iterators", part: "abstractions", num: 24, level: 2, minutes: 18,
    title: "Iterators",
    tag: "A conveyor belt of items, with stations that filter and transform. Lazy, and as fast as a hand-written loop.",
    html: () => `
    <div class="split">
      <div>
        <p>An <b>iterator</b> hands you items one at a time. Every iterator implements one tiny trait:</p>
        ${rs`
          trait Iterator {
              type Item;
              fn next(&mut self) -> Option<Self::Item>;   // Some(item)… then None when done
              // + 70 free methods: map, filter, sum, collect, zip, …
          }`}
        ${code({ run: true, out: "sum of squares of even numbers 1..=10: 220" })`
          fn main() {
              let total: u32 = (1..=10)
                  .filter(|n| n % 2 == 0)    // 2 4 6 8 10
                  .map(|n| n * n)            // 4 16 36 64 100
                  .sum();                    // 220
              println!("sum of squares of even numbers 1..=10: {total}");
          }`}
      </div>
      ${stage("iter", "Conveyor belt: filter → map → collect")}
    </div>
    ${eli5(`<p>An iterator is a <b>conveyor belt</b> at a sweet factory 🍬. Stations along the belt remove broken sweets (<code>filter</code>), dip them in chocolate (<code>map</code>), and at the end they drop into a box (<code>collect</code>). The belt is <b>lazy</b>: it doesn't move at all until someone at the end asks for sweets.</p>`, "🍬")}

    <div class="block">
      <h3 class="block-title">😴 Iterators are lazy</h3>
      ${rs`
        let v = vec![1, 2, 3];
        v.iter().map(|x| { println!("visiting {x}"); x * 2 });   // ⚠️ prints NOTHING
        // warning: unused \`Map\` that must be used: iterators are lazy and do nothing unless consumed`}
      <p>Adapters like <code>map</code> and <code>filter</code> just build a recipe. Nothing happens until a <b>consumer</b> pulls items: <code>collect</code>, <code>sum</code>, <code>count</code>, <code>for</code>, <code>last</code>… Laziness means you can even have infinite iterators: <code>(1..).step_by(7).take(3)</code>.</p>
    </div>

    <div class="block">
      <h3 class="block-title">🔑 iter() vs iter_mut() vs into_iter()</h3>
      ${table(["Call", "Gives you", "Collection afterwards", "Same as"], [
        ["<code>v.iter()</code>", "<code>&T</code> (look)", "still usable", "<code>for x in &v</code>"],
        ["<code>v.iter_mut()</code>", "<code>&mut T</code> (change in place)", "still usable, changed", "<code>for x in &mut v</code>"],
        ["<code>v.into_iter()</code>", "<code>T</code> (owned items)", "consumed (moved)", "<code>for x in v</code>"],
      ])}
      ${code({ run: true, out: "[2, 4, 6]\n[\"A!\", \"B!\"]" })`
        fn main() {
            let mut v = vec![1, 2, 3];
            for x in v.iter_mut() { *x *= 2; }
            println!("{v:?}");

            let names = vec![String::from("A"), String::from("B")];
            let loud: Vec<String> = names.into_iter().map(|mut s| { s.push('!'); s }).collect();
            println!("{loud:?}");      // names is gone now; its Strings were reused, not copied
        }`}
    </div>

    <div class="block">
      <h3 class="block-title">🧰 The iterator toolbox</h3>
      <div class="grid g2">
        <div class="card"><h4>🔧 Adapters (make a new iterator)</h4><p><code>map</code> · <code>filter</code> · <code>filter_map</code> · <code>enumerate</code> · <code>zip</code> · <code>chain</code> · <code>take</code> · <code>skip</code> · <code>take_while</code> · <code>skip_while</code> · <code>step_by</code> · <code>rev</code> · <code>flat_map</code> · <code>flatten</code> · <code>peekable</code> · <code>inspect</code> · <code>cloned</code> · <code>copied</code> · <code>windows</code> / <code>chunks</code> (on slices) · <code>scan</code></p></div>
        <div class="card"><h4>🏁 Consumers (pull it all through)</h4><p><code>collect</code> · <code>sum</code> · <code>product</code> · <code>count</code> · <code>fold</code> · <code>reduce</code> · <code>for_each</code> · <code>any</code> · <code>all</code> · <code>find</code> · <code>position</code> · <code>min</code> / <code>max</code> · <code>min_by_key</code> · <code>max_by</code> · <code>last</code> · <code>nth</code> · <code>partition</code> · <code>unzip</code></p></div>
      </div>
      ${code({ run: true })`
        use std::collections::HashMap;

        fn main() {
            let words = ["apple", "bob", "kayak", "rust", "level"];
            let palindromes: Vec<&str> = words.iter().copied()
                .filter(|w| w.chars().eq(w.chars().rev()))
                .collect();
            println!("palindromes: {palindromes:?}");

            for (i, w) in words.iter().enumerate().skip(3) { println!("{i}: {w}"); }

            let pairs: Vec<(char, i32)> = "abc".chars().zip(1..).collect();
            println!("{pairs:?}");

            let lens: HashMap<&str, usize> = words.iter().map(|w| (*w, w.len())).collect();
            println!("rust has {} letters", lens["rust"]);

            let numbers = ["7", "x", "35"];
            let parsed: Vec<i32> = numbers.iter().filter_map(|s| s.parse().ok()).collect();
            let all: Result<Vec<i32>, _> = numbers.iter().map(|s| s.parse::<i32>()).collect();
            println!("{parsed:?} / all ok? {}", all.is_ok());

            let longest = words.iter().max_by_key(|w| w.len()).unwrap();
            let factorial: u64 = (1..=10).product();
            println!("{longest} {factorial}");
            println!("{:?}", [1, 2, 3, 4, 5].windows(2).map(|w| w[1] - w[0]).collect::<Vec<_>>());
        }`}
    </div>

    <div class="block">
      <h3 class="block-title">⚡ Zero-cost: iterators compile to plain loops</h3>
      <p>All those little closures get <b>inlined</b>. The optimiser turns a chain like <code>(1..=n).filter(…).map(…).sum()</code> into the same tight machine-code loop you'd write by hand, often <b>faster</b>, because iterators know their bounds and skip index bounds checks. Sometimes the compiler even uses SIMD (several numbers per instruction).</p>
      <div class="note green"><h4>👍 Best practice</h4><p>Prefer iterator chains over manual index loops (<code>for i in 0..v.len()</code>). They're clearer, can't go out of bounds, and are at least as fast.</p></div>
    </div>
    ${recap([
      "Iterators implement <code>next() -&gt; Option&lt;Item&gt;</code>; that unlocks dozens of methods.",
      "<b>Lazy</b>: adapters do nothing until a consumer (collect, sum, for…) pulls items.",
      "<code>iter()</code> → <code>&T</code>, <code>iter_mut()</code> → <code>&mut T</code>, <code>into_iter()</code> → <code>T</code>.",
      "<code>collect()</code> can build Vec, HashMap, String, even <code>Result&lt;Vec&lt;_&gt;, E&gt;</code>. Zero-cost after optimisation.",
    ])}
    `,
  });

  /* ================= 25. Smart pointers ================= */
  RS.add({
    id: "smart-pointers", part: "abstractions", num: 25, level: 3, minutes: 22,
    title: "Smart pointers",
    tag: "Box, Rc, Arc, RefCell, Cell, Weak, Cow: pointers with extra powers.",
    html: () => `
    <div class="split rev">
      ${stage("rc", "Rc: counting the owners")}
      <div>
        <p>A <b>smart pointer</b> is a struct that acts like a pointer (it implements <code>Deref</code>) but has extra abilities, and usually cleans up after itself (it implements <code>Drop</code>). You've already used two: <code>String</code> and <code>Vec</code>!</p>
        ${eli5(`<p>A normal reference is a <b>sticky note</b> saying “the toy is over there”. Smart pointers are <b>special boxes</b>: one puts the toy in the storage room (<code>Box</code>), one keeps a <b>counter</b> of how many kids are sharing it and only puts it away when the last kid leaves (<code>Rc</code>), and one has a little <b>borrow sign-out sheet</b> checked while you play (<code>RefCell</code>).</p>`, "📦")}
      </div>
    </div>

    <div class="block">
      <h3 class="block-title">📦 Box&lt;T&gt;: put it on the heap</h3>
      ${code({ run: true, out: "Cons(1, Cons(2, Cons(3, Nil)))" })`
        #[derive(Debug)]
        enum List {
            Cons(i32, Box<List>),     // without Box: infinite size! Box has a known size (1 pointer)
            Nil,
        }
        use List::{Cons, Nil};

        fn main() {
            let list = Cons(1, Box::new(Cons(2, Box::new(Cons(3, Box::new(Nil))))));
            println!("{list:?}");
        }`}
      <p>Use <code>Box</code> for: <b>recursive types</b> (trees, lists), <b>big values</b> you want to move cheaply, and <b>trait objects</b> (<code>Box&lt;dyn Trait&gt;</code>). A Box has exactly one owner, like any value.</p>
    </div>

    <div class="block">
      <h3 class="block-title">👨‍👩‍👧 Rc&lt;T&gt;: many owners (one thread)</h3>
      ${code({ run: true, out: "count after a = 1\ncount after b = 2\ncount after c = 3\ncount after c dropped = 2" })`
        use std::rc::Rc;

        fn main() {
            let a = Rc::new(String::from("shared toy"));
            println!("count after a = {}", Rc::strong_count(&a));
            let b = Rc::clone(&a);           // NOT a deep copy: just count += 1
            println!("count after b = {}", Rc::strong_count(&a));
            {
                let c = Rc::clone(&a);
                println!("count after c = {}", Rc::strong_count(&c));
            }                                // c dropped: count -= 1
            println!("count after c dropped = {}", Rc::strong_count(&a));
        }                                    // a, b dropped → count 0 → String freed`}
      ${mem({ stack: [{ name: "a: Rc<String>", cells: [["ptr", "•", "rc"]] }, { name: "b: Rc<String>", c: "var(--n-blue)", cells: [["ptr", "•", "rc"]] }], heap: [{ id: "rc", label: "Rc box", c: "var(--n-purple)", cells: ["strong: 2", "weak: 0", { v: "String", to: "s" }] }, { id: "s", cells: ["s", "h", "a", "r", "e", "d", "…"] }], caption: "Rc keeps a reference count next to the value. Rc gives shared READ access only." })}
    </div>

    <div class="block">
      <h3 class="block-title">🔓 RefCell&lt;T&gt; &amp; Cell&lt;T&gt;: interior mutability</h3>
      <p>Sometimes you need to change something through a shared <code>&</code> reference. <code>RefCell</code> moves the borrow rules from <b>compile time to runtime</b>: it keeps a counter of active borrows and <b>panics</b> if you break the rules.</p>
      ${code({ run: true, out: "log: [\"started\", \"working\"]" })`
        use std::cell::RefCell;
        use std::rc::Rc;

        struct Logger { lines: RefCell<Vec<String>> }

        impl Logger {
            fn log(&self, msg: &str) {                    // only &self…
                self.lines.borrow_mut().push(msg.into()); // …but we can still push!
            }
        }

        fn main() {
            let logger = Rc::new(Logger { lines: RefCell::new(vec![]) });
            let other_owner = Rc::clone(&logger);
            logger.log("started");
            other_owner.log("working");
            println!("log: {:?}", logger.lines.borrow());
        }`}
      <div class="grid g2">
        <div class="note"><h4>🧮 Cell&lt;T&gt;</h4><p>For small <code>Copy</code> values: <code>.get()</code> and <code>.set()</code>, no borrowing at all, no panics. Great for counters and flags.</p></div>
        <div class="note pink"><h4>⚠️ RefCell can panic</h4><p><code>borrow_mut()</code> while another borrow is alive = <b>runtime panic</b> “already borrowed”. Keep borrows short. Use <code>try_borrow_mut()</code> if unsure.</p></div>
      </div>
    </div>

    <div class="block">
      <h3 class="block-title">🔁 Weak&lt;T&gt;: breaking reference cycles</h3>
      <p>If A holds an <code>Rc</code> to B and B holds an <code>Rc</code> to A, their counts never reach 0: a <b>memory leak</b> (safe, but wasteful). Fix: make the “back” link a <code>Weak</code>, which doesn't count as ownership. Classic case: tree nodes own their children (<code>Rc</code>) and point to their parent with <code>Weak</code>.</p>
      ${rs`
        use std::{cell::RefCell, rc::{Rc, Weak}};
        struct Node {
            value: i32,
            parent: RefCell<Weak<Node>>,          // doesn't keep the parent alive
            children: RefCell<Vec<Rc<Node>>>,     // owns the children
        }
        // parent.upgrade() -> Option<Rc<Node>>: Some if it still exists`}
    </div>

    <div class="block">
      <h3 class="block-title">🧭 The smart pointer chooser</h3>
      ${table(["You need…", "Single thread", "Many threads"], [
        ["One owner, value on the heap", "<code>Box&lt;T&gt;</code>", "<code>Box&lt;T&gt;</code>"],
        ["Shared ownership, read only", "<code>Rc&lt;T&gt;</code>", "<code>Arc&lt;T&gt;</code> (atomic counter)"],
        ["Change through a shared reference", "<code>Cell&lt;T&gt;</code> / <code>RefCell&lt;T&gt;</code>", "<code>Mutex&lt;T&gt;</code> / <code>RwLock&lt;T&gt;</code> / atomics"],
        ["Shared + mutable", "<code>Rc&lt;RefCell&lt;T&gt;&gt;</code>", "<code>Arc&lt;Mutex&lt;T&gt;&gt;</code>"],
        ["A non-owning back-pointer", "<code>rc::Weak&lt;T&gt;</code>", "<code>sync::Weak&lt;T&gt;</code>"],
        ["Borrow if possible, own if needed", "<code>Cow&lt;'a, T&gt;</code>", "<code>Cow&lt;'a, T&gt;</code>"],
      ])}
      ${rs`
        use std::borrow::Cow;
        fn clean(input: &str) -> Cow<str> {
            if input.contains(' ') { Cow::Owned(input.replace(' ', "_")) }   // allocate only if needed
            else { Cow::Borrowed(input) }                                     // otherwise zero-copy
        }`}
      <div class="note purple"><h4>🎛️ Deref and Drop make them “smart”</h4><p><code>Deref</code> lets <code>*my_box</code> and method calls reach the inner value (and lets <code>&String</code> become <code>&str</code> automatically: <b>deref coercion</b>). <code>Drop</code> runs clean-up: Box frees memory, Rc decrements the count, a <code>MutexGuard</code> unlocks.</p></div>
    </div>
    ${recap([
      "<code>Box</code>: heap allocation, single owner; for recursive types, big values and <code>dyn Trait</code>.",
      "<code>Rc</code>/<code>Arc</code>: shared ownership via reference counting (Arc is thread-safe).",
      "<code>Cell</code>/<code>RefCell</code>: interior mutability, borrow rules checked at runtime (RefCell can panic).",
      "<code>Weak</code> breaks cycles; <code>Cow</code> borrows or owns. <code>Deref</code> + <code>Drop</code> make pointers smart.",
    ])}
    `,
  });

  /* ================= 26. Macros ================= */
  RS.add({
    id: "macros", part: "abstractions", num: 26, level: 3, minutes: 16,
    title: "Macros",
    tag: "Code that writes code, at compile time. That's what the ! means.",
    html: () => `
    <div class="split">
      <div>
        <p>A <b>macro</b> runs <b>while compiling</b> and expands into ordinary Rust code. Functions can't take a variable number of arguments or generate new types; macros can.</p>
        ${flips([
          { e: "📣", t: "println!", c: "var(--n-yellow)", back: "<p>Formats and prints, checking at compile time that <code>{}</code> placeholders match the arguments.</p>" },
          { e: "📚", t: "vec!", c: "var(--n-pink)", back: "<p><code>vec![1, 2, 3]</code> expands to code that creates a Vec and pushes the items.</p>" },
          { e: "🧵", t: "format!", c: "var(--n-blue)", back: "<p>Like println! but returns a <code>String</code>.</p>" },
          { e: "✅", t: "assert!", c: "var(--n-green)", back: "<p><code>assert!(x)</code>, <code>assert_eq!(a, b)</code>: panic with a helpful message if false. Used in tests.</p>" },
          { e: "🚧", t: "todo!", c: "var(--n-purple)", back: "<p>A placeholder that compiles and panics if reached. <code>unimplemented!</code> and <code>unreachable!</code> too.</p>" },
          { e: "🐛", t: "dbg!", c: "var(--n-orange)", back: "<p><code>dbg!(x * 2)</code> prints the file, line, expression and value, then returns the value. Debugging gold.</p>" },
        ], "g3")}
      </div>
      ${stage("macros", "The macro stamping machine")}
    </div>

    <div class="block">
      <h3 class="block-title">🧰 Declarative macros: macro_rules!</h3>
      <p>These match patterns of <b>code tokens</b> and replace them with a template. Like <code>match</code>, but for source code:</p>
      ${code({ run: true, out: "a + b = 3\nsquare of 7 = 49\n6" })`
        use std::collections::HashMap;

        macro_rules! hashmap {
            ( $( $k:expr => $v:expr ),* $(,)? ) => {{   // repeat "key => value" separated by commas
                let mut m = HashMap::new();
                $( m.insert($k, $v); )*                 // repeat the insert for each pair
                m
            }};
        }

        macro_rules! square {
            ($x:expr) => { $x * $x };
        }

        macro_rules! sum {
            ($($n:expr),+) => { 0 $(+ $n)+ };
        }

        fn main() {
            let m = hashmap! { "a" => 1, "b" => 2 };
            println!("a + b = {}", m["a"] + m["b"]);
            println!("square of 7 = {}", square!(7));
            println!("{}", sum!(1, 2, 3));
        }`}
      ${table(["Fragment", "Matches", "Example"], [
        ["<code>$x:expr</code>", "an expression", "<code>1 + 2</code>, <code>foo()</code>"],
        ["<code>$i:ident</code>", "a name", "<code>my_var</code>"],
        ["<code>$t:ty</code>", "a type", "<code>Vec&lt;u8&gt;</code>"],
        ["<code>$p:pat</code>", "a pattern", "<code>Some(x)</code>"],
        ["<code>$b:block</code> / <code>$s:stmt</code>", "a block / statement", "<code>{ … }</code>"],
        ["<code>$l:literal</code> / <code>$tt:tt</code>", "a literal / any single token tree", "<code>\"hi\"</code>"],
        ["<code>$( … ),*</code> / <code>+</code> / <code>?</code>", "repeat 0+ / 1+ / 0-1 times", ""],
      ])}
      <div class="note green"><h4>🧼 Hygiene</h4><p>Variables a macro creates inside itself can't accidentally clash with your variables of the same name. Rust macros are “hygienic”, unlike C's <code>#define</code> text replacement.</p></div>
    </div>

    <div class="block">
      <h3 class="block-title">🏭 Procedural macros: Rust code that transforms Rust code</h3>
      <p>Proc macros are little Rust programs (in their own crate) that receive your code as a stream of tokens and return new tokens. Three kinds:</p>
      <div class="grid g3">
        <div class="card"><h4>🪄 Derive</h4>${rs`
          #[derive(Serialize, Deserialize)]
          struct User { name: String }`}<p>Generates trait impls. <b>serde</b> uses this to make JSON/YAML/TOML conversion automatic.</p></div>
        <div class="card"><h4>🏷️ Attribute</h4>${rs`
          #[tokio::main]
          async fn main() { }

          #[get("/users")]
          async fn list() { }`}<p>Rewrites the item it's attached to: async runtimes, web routes, tests.</p></div>
        <div class="card"><h4>🔤 Function-like</h4>${rs`
          let q = sqlx::query!(
              "SELECT * FROM users WHERE id = $1", id
          );`}<p>Looks like <code>macro_rules!</code> but can do anything, even check SQL against a database at compile time!</p></div>
      </div>
      <div class="note"><h4>🔍 See the expansion</h4><p>Install <code>cargo-expand</code> and run <code>cargo expand</code> to see exactly what all the macros in your code turn into. Great for learning (and for demystifying <code>#[derive(Debug)]</code>).</p></div>
      <div class="note pink"><h4>⚖️ When to write a macro</h4><p>Only when a function or generic can't do it: variable arguments, generating repetitive impls, small DSLs. Macros are harder to read, debug and compile slower. Functions first!</p></div>
    </div>
    ${recap([
      "Macros (<code>name!</code>) expand into code at compile time.",
      "<code>macro_rules!</code> = pattern → template on tokens, with fragment types and repetition; hygienic.",
      "Proc macros: <b>derive</b>, <b>attribute</b>, <b>function-like</b>. serde, tokio, sqlx use them heavily.",
      "<code>cargo expand</code> shows the result. Prefer functions; use macros when they can't do the job.",
    ])}
    `,
  });

  /* ================= Advanced types, traits & attributes ================= */
  RS.add({
    id: "advanced-types", part: "abstractions", num: 27, level: 4, minutes: 24,
    title: "Advanced types, traits & attributes",
    tag: "The rarer syntax you'll meet in real libraries: ?Sized, !, for<'a>, GATs, #[cfg] and friends.",
    html: () => `
    <div class="split">
      <div>
        <p>You now know the everyday language. This chapter is a <b>field guide to the rarer creatures</b> that show up when you open a real library: types with no size, a type that never exists, lifetimes that say “for any”, and the <code>#[...]</code> attributes sprinkled everywhere.</p>
        ${eli5(`<p>Every box in Rust's toy shop has a <b>size sticker</b> so the compiler knows how much shelf space to save. A few toys are special: some are <b>clouds</b> 🌥️ with no fixed size (you can only hold them by a string), some are <b>ghosts</b> 👻 that take no space at all, and one is a <b>unicorn</b> 🦄: a type that can never actually exist.</p>`, "🧸")}
      </div>
      ${stage("advtypes", "The type zoo: sized, unsized, zero-sized, never")}
    </div>

    <div class="block">
      <h3 class="block-title">📏 Sized, unsized and zero-sized types</h3>
      <p>Almost every type has a size known <b>at compile time</b>: that's the hidden <code>Sized</code> trait, and every generic <code>T</code> quietly requires it. A few types are <b>dynamically sized (DSTs)</b>: their length is only known while running. You can never hold them directly, only <b>behind a pointer</b> that also carries the missing size info (a <b>fat pointer</b>).</p>
      ${table(["Type", "Kind", "Held as", "Pointer carries"], [
        ["<code>str</code>", "unsized: any number of bytes", "<code>&str</code>, <code>Box&lt;str&gt;</code>, <code>String</code>", "address + length"],
        ["<code>[T]</code>", "unsized: any number of items", "<code>&[T]</code>, <code>Box&lt;[T]&gt;</code>, <code>Vec&lt;T&gt;</code>", "address + length"],
        ["<code>dyn Trait</code>", "unsized: could be any type", "<code>&dyn Trait</code>, <code>Box&lt;dyn Trait&gt;</code>", "address + vtable"],
        ["<code>()</code>, <code>struct Unit;</code>, <code>PhantomData&lt;T&gt;</code>", "zero-sized (ZST): 0 bytes", "directly; costs nothing", ""],
      ])}
      ${code({ run: true, out: "u8              1\n&u8             8\n&str            16\n&[u32]          16\nBox<dyn Debug>  16\nOption<&u8>     8\n()              0\nMeters          0\nTagged<String>  4" })`
        use std::fmt::Debug;
        use std::marker::PhantomData;
        use std::mem::size_of;

        struct Meters;                                   // no fields: zero-sized
        struct Tagged<T> { id: u32, kind: PhantomData<T> } // remembers T, stores nothing

        fn main() {
            println!("{:<16}{}", "u8", size_of::<u8>());
            println!("{:<16}{}", "&u8", size_of::<&u8>());          // thin pointer
            println!("{:<16}{}", "&str", size_of::<&str>());        // fat: ptr + len
            println!("{:<16}{}", "&[u32]", size_of::<&[u32]>());    // fat: ptr + len
            println!("{:<16}{}", "Box<dyn Debug>", size_of::<Box<dyn Debug>>()); // ptr + vtable
            println!("{:<16}{}", "Option<&u8>", size_of::<Option<&u8>>()); // None uses the null "niche"
            println!("{:<16}{}", "()", size_of::<()>());
            println!("{:<16}{}", "Meters", size_of::<Meters>());
            println!("{:<16}{}", "Tagged<String>", size_of::<Tagged<String>>());
            let _ = (Meters, Tagged::<String> { id: 1, kind: PhantomData }.id);
        }`}
      <p><b>Opting out with <code>?Sized</code></b> (“maybe sized”) lets a generic accept unsized types too, as long as you only touch them through a reference:</p>
      ${code({ run: true, out: "\"hello\"\n[1, 2, 3]" })`
        use std::fmt::Debug;

        fn show<T: ?Sized + Debug>(x: &T) {   // without ?Sized, T = str would be rejected
            println!("{x:?}");
        }

        fn main() {
            show("hello");          // T = str
            show(&[1, 2, 3][..]);   // T = [i32]
        }`}
      <div class="note"><h4>👻 Why have zero-sized types?</h4><p>They let the <b>type</b> carry meaning for free. <code>PhantomData&lt;T&gt;</code> says “this struct is about T” without storing a T (handy for typestate and unit tags). A <code>HashSet&lt;T&gt;</code> is literally a <code>HashMap&lt;T, ()&gt;</code>: the values take no memory at all.</p></div>
    </div>

    <div class="block">
      <h3 class="block-title">🦄 The never type: <code>!</code></h3>
      <p><code>!</code> is the type of something that <b>never produces a value</b>: <code>panic!</code>, an endless <code>loop</code>, <code>std::process::exit</code>, and also <code>return</code>, <code>break</code> and <code>continue</code> used as expressions. Because a <code>!</code> never arrives, it fits <b>wherever any type is expected</b>. That's why match arms like this type-check:</p>
      ${code({ run: true, out: "port 8080\nskipping \"abc\"\nport 22" })`
        fn fail(msg: &str) -> ! {           // "this function never returns"
            panic!("{msg}");
        }

        fn main() {
            for text in ["8080", "abc", "22"] {
                let port: u16 = match text.parse() {
                    Ok(p) => p,                                     // u16
                    Err(_) => { println!("skipping {text:?}"); continue } // ! fits as u16
                };
                println!("port {port}");
            }
            if false { fail("unreachable"); }
        }`}
      <p>Its library cousin is <code>std::convert::Infallible</code>: an enum with <b>no variants</b>. <code>Result&lt;T, Infallible&gt;</code> means “this can never fail”, so the error branch can be skipped safely.</p>
    </div>

    <div class="block">
      <h3 class="block-title">🏷️ Type aliases, associated consts and <code>const fn</code></h3>
      <div class="grid g3">
        <div class="card"><h4>🏷️ type aliases</h4>${rs`
          type Grid = Vec<Vec<char>>;
          type Result<T> =
              std::result::Result<T, MyError>;
          type Handler =
              Box<dyn Fn(&str) -> String + Send + Sync>;`}<p>Just a <b>nickname</b> for a long type. It's not a new type: a <code>Grid</code> <i>is</i> a <code>Vec&lt;Vec&lt;char&gt;&gt;</code>. Want a truly separate type? Use a newtype <code>struct Km(f64);</code>.</p></div>
        <div class="card"><h4>📌 associated consts</h4>${rs`
          trait Shape {
              const SIDES: u32;
          }
          struct Triangle;
          impl Shape for Triangle {
              const SIDES: u32 = 3;
          }
          // Triangle::SIDES, u8::MAX, f64::EPSILON`}<p>Constants that belong to a type or trait. You already use them: <code>u8::MAX</code>, <code>i32::MIN</code>.</p></div>
        <div class="card"><h4>🧮 const fn</h4>${rs`
          const fn kib(n: usize) -> usize {
              n * 1024
          }
          const BUF: usize = kib(64); // at compile time
          let buf = [0u8; kib(1)];    // array length!
          let slots: [Vec<u8>; 4] =
              [const { Vec::new() }; 4];`}<p>A <code>const fn</code> can run <b>while compiling</b>, so its result can size arrays or fill constants. A <code>const { }</code> block forces compile-time evaluation.</p></div>
      </div>
    </div>

    <div class="block">
      <h3 class="block-title">🔄 The conversion traits, all in one place</h3>
      <p>Library signatures are full of these. Learn to recognise them and you'll know exactly what you can pass in.</p>
      ${table(["Trait", "Means", "You write", "Example"], [
        ["<code>From</code> / <code>Into</code>", "infallible conversion", "<code>x.into()</code>, <code>T::from(x)</code>", "<code>let s: String = \"hi\".into();</code>"],
        ["<code>TryFrom</code> / <code>TryInto</code>", "conversion that can fail → <code>Result</code>", "<code>u8::try_from(x)?</code>", "300 doesn't fit in a u8 → <code>Err</code>"],
        ["<code>FromStr</code>", "parse text into a type", "<code>\"42\".parse::&lt;i32&gt;()</code>", "<code>parse</code> calls <code>FromStr</code>"],
        ["<code>AsRef&lt;T&gt;</code>", "cheaply view as <code>&T</code>", "<code>fn open&lt;P: AsRef&lt;Path&gt;&gt;(p: P)</code>", "accepts <code>&str</code>, <code>String</code>, <code>PathBuf</code>…"],
        ["<code>Borrow&lt;T&gt;</code>", "like AsRef, plus same hash &amp; equality", "(used by maps)", "<code>map.get(\"key\")</code> on a <code>HashMap&lt;String, _&gt;</code>"],
        ["<code>Deref</code>", "a wrapper acting like what it wraps", "<code>*b</code>, or automatic", "<code>&String</code> → <code>&str</code> (deref coercion)"],
        ["<code>IntoIterator</code>", "can be looped over", "<code>for x in thing</code>", "<code>Vec</code>, <code>&Vec</code>, <code>&mut Vec</code>, ranges, maps"],
        ["<code>ToString</code>", "turn into a String", "<code>x.to_string()</code>", "free for every <code>Display</code> type"],
        ["<code>Any</code>", "check the real type at runtime", "<code>v.downcast_ref::&lt;T&gt;()</code>", "rare; plugin systems, panic payloads"],
      ])}
      ${code({ run: true, out: "Rgb(247, 76, 0)\nErr(\"missing #\")\nOk(200) Err(TryFromIntError(()))" })`
        use std::str::FromStr;

        #[derive(Debug)]
        struct Rgb(u8, u8, u8);

        impl FromStr for Rgb {                       // now "...".parse::<Rgb>() works
            type Err = String;
            fn from_str(s: &str) -> Result<Self, Self::Err> {
                let hex = s.strip_prefix('#').ok_or("missing #")?;
                if hex.len() != 6 { return Err("need 6 hex digits".into()); }
                let part = |i: usize| u8::from_str_radix(&hex[i..i + 2], 16).map_err(|e| e.to_string());
                Ok(Rgb(part(0)?, part(2)?, part(4)?))
            }
        }

        fn main() {
            let rust_orange: Rgb = "#f74c00".parse().unwrap();
            println!("{rust_orange:?}");
            println!("{:?}", "f74c00".parse::<Rgb>());
            println!("{:?} {:?}", u8::try_from(200_u32), u8::try_from(300_u32));
        }`}
      <div class="note green"><h4>🪄 Deref coercion</h4><p>When you pass <code>&amp;something</code> and the function wants a different reference, Rust follows <code>Deref</code> as many times as needed: <code>&String</code> → <code>&str</code>, <code>&Vec&lt;T&gt;</code> → <code>&[T]</code>, <code>&Box&lt;String&gt;</code> → <code>&String</code> → <code>&str</code>. That's why a <code>fn greet(name: &str)</code> happily takes <code>&my_string</code>.</p></div>
    </div>

    <div class="block">
      <h3 class="block-title">➕ Operator overloading</h3>
      <p>Every operator is a trait in <code>std::ops</code> or <code>std::cmp</code>. Implement the trait and your type gets the operator.</p>
      ${code({ run: true, out: "V2 { x: 4.0, y: 6.0 }\nV2 { x: -1.0, y: -2.0 }\ntrue" })`
        use std::ops::{Add, Neg};

        #[derive(Debug, Clone, Copy, PartialEq)]   // PartialEq gives us ==
        struct V2 { x: f64, y: f64 }

        impl Add for V2 {
            type Output = V2;
            fn add(self, o: V2) -> V2 { V2 { x: self.x + o.x, y: self.y + o.y } }
        }
        impl Neg for V2 {
            type Output = V2;
            fn neg(self) -> V2 { V2 { x: -self.x, y: -self.y } }
        }

        fn main() {
            let a = V2 { x: 1.0, y: 2.0 };
            let b = V2 { x: 3.0, y: 4.0 };
            println!("{:?}", a + b);
            println!("{:?}", -a);
            println!("{}", a + b == V2 { x: 4.0, y: 6.0 });
        }`}
      ${table(["Operator", "Trait"], [
        ["<code>+ - * / %</code>", "<code>Add Sub Mul Div Rem</code> (and <code>AddAssign</code>… for <code>+=</code>)"],
        ["unary <code>-</code> / <code>!</code>", "<code>Neg</code> / <code>Not</code>"],
        ["<code>== !=</code> / <code>&lt; &gt; &lt;= &gt;=</code>", "<code>PartialEq</code> / <code>PartialOrd</code>"],
        ["<code>a[i]</code>", "<code>Index</code> / <code>IndexMut</code>"],
        ["<code>*x</code>", "<code>Deref</code> / <code>DerefMut</code>"],
        ["<code>&amp; | ^ &lt;&lt; &gt;&gt;</code>", "<code>BitAnd BitOr BitXor Shl Shr</code>"],
      ])}
    </div>

    <div class="block">
      <h3 class="block-title">⏳ Advanced lifetimes: <code>for&lt;'a&gt;</code> and variance</h3>
      <p><b>Higher-ranked trait bounds (HRTBs)</b> say “this works for <b>any</b> lifetime the caller picks”. You need them when a closure is handed a borrow that only exists <i>inside</i> your function:</p>
      ${code({ run: true, out: "6" })`
        fn apply<F>(f: F) -> usize
        where
            F: for<'a> Fn(&'a str) -> &'a str,   // "for ANY lifetime 'a"
        {
            let local = String::from("  padded  ");
            f(&local).len()                        // 'a = a borrow living only in here
        }

        fn main() {
            println!("{}", apply(|s| s.trim()));
        }`}
      <p>Good news: you rarely type it. <code>F: Fn(&str) -&gt; &str</code> means <b>exactly the same thing</b>; lifetime elision writes the <code>for&lt;'a&gt;</code> for you. You'll mostly <i>read</i> it in library docs.</p>
      <p><b>Variance</b> answers: “can a longer-lived thing stand in for a shorter-lived one?” For plain references, yes: a <code>&'static str</code> can be passed where a short <code>&'a str</code> is wanted. But <b>not through <code>&mut</code></b>, because then someone could write a short-lived value into a slot that promises to last forever:</p>
      ${code({ title: "variance.rs" })`
        fn store<'a>(slot: &mut &'a str, s: &'a str) { *slot = s; }

        fn main() {
            let mut kept: &'static str = "static";
            {
                let temp = String::from("temp");
                store(&mut kept, &temp);   // would put a short-lived &str into a 'static slot
            }
            println!("{kept}");
        }`}
      ${err`
        error[E0597]: \`temp\` does not live long enough
          |
        6 |         let temp = String::from("temp");
          |             ---- binding \`temp\` declared here
        7 |         store(&mut kept, &temp);
          |         ------------------^^^^^-
          |         |                 |
          |         |                 borrowed value does not live long enough
          |         argument requires that \`temp\` is borrowed for \`'static\`
        8 |     }
          |     - \`temp\` dropped here while still borrowed`}
      ${eli5(`<p>A ticket that says “valid all year” 🎫 works for a party on Friday. But if the ticket is a <b>blank slip someone can write on</b> ✍️, you can't hand out a “Friday only” slip and let it be stored where “all year” is promised.</p>`, "🎫", "Variance in one picture")}
      ${table(["Type", "Variance (in plain words)"], [
        ["<code>&'a T</code>, <code>Box&lt;T&gt;</code>, <code>Vec&lt;T&gt;</code>", "<b>covariant</b>: longer lifetimes can shrink to fit"],
        ["<code>&'a mut T</code>", "covariant in <code>'a</code>, but <b>invariant</b> in <code>T</code>: T must match exactly"],
        ["<code>Cell&lt;T&gt;</code>, <code>RefCell&lt;T&gt;</code>, <code>UnsafeCell&lt;T&gt;</code>", "<b>invariant</b> (they allow writing)"],
        ["<code>fn(T)</code>", "<b>contravariant</b> in T (rare: it flips the rule for arguments)"],
      ])}
    </div>

    <div class="block">
      <h3 class="block-title">🧬 Generic associated types (GATs)</h3>
      <p>An associated type can have <b>its own generic parameters</b>, often a lifetime. The classic use is a <b>lending iterator</b>: each item borrows <i>from the iterator itself</i>, which a normal <code>Iterator</code> can't express.</p>
      ${code({ run: true, out: "[1, 3, 6, 10]" })`
        trait Lender {
            type Item<'a> where Self: 'a;                  // a GAT: Item depends on 'a
            fn next<'a>(&'a mut self) -> Option<Self::Item<'a>>;
        }

        struct WindowsMut { data: Vec<i32>, pos: usize }

        impl Lender for WindowsMut {
            type Item<'a> = &'a mut [i32];
            fn next<'a>(&'a mut self) -> Option<Self::Item<'a>> {
                let w = self.data.get_mut(self.pos..self.pos + 2)?;  // overlapping mutable windows
                self.pos += 1;
                Some(w)
            }
        }

        fn main() {
            let mut w = WindowsMut { data: vec![1, 2, 3, 4], pos: 0 };
            while let Some(pair) = w.next() {
                pair[1] += pair[0];          // running sum, in place
            }
            println!("{:?}", w.data);
        }`}
    </div>

    <div class="block">
      <h3 class="block-title">🏷️ Attributes and conditional compilation</h3>
      <p>Everything written <code>#[...]</code> is an <b>attribute</b>: a note to the compiler about the next item. <code>#![...]</code> (with <code>!</code>) applies to the whole enclosing file or crate. <code>#[cfg(...)]</code> is special: code that doesn't match is <b>removed before compiling</b>, as if you never wrote it.</p>
      ${code({ run: true, out: "debug build\n/home/me/.config" })`
        #[cfg(target_os = "windows")]
        fn config_dir() -> &'static str { r"C:\Users\me\AppData" }

        #[cfg(not(target_os = "windows"))]
        fn config_dir() -> &'static str { "/home/me/.config" }

        fn main() {
            if cfg!(debug_assertions) {      // cfg! is a true/false you can use in normal code
                println!("debug build");
            }
            println!("{}", config_dir());
        }`}
      ${table(["Attribute", "What it does"], [
        ["<code>#[derive(Debug, Clone)]</code>", "generate trait impls"],
        ["<code>#[test]</code>, <code>#[cfg(test)]</code>", "a test / code compiled only for <code>cargo test</code>"],
        ["<code>#[cfg(target_os = \"linux\")]</code>, <code>#[cfg(unix)]</code>", "only on that platform"],
        ["<code>#[cfg(feature = \"json\")]</code>", "only when that Cargo feature is on"],
        ["<code>#[cfg_attr(feature = \"serde\", derive(Serialize))]</code>", "add an attribute only if the condition holds"],
        ["<code>#[allow(dead_code)]</code>, <code>#[warn]</code>, <code>#[deny]</code>, <code>#[expect(...)]</code>", "tune lints (<code>expect</code> warns if the lint <i>stops</i> firing)"],
        ["<code>#[must_use]</code>", "warn if the caller ignores the return value"],
        ["<code>#[inline]</code>, <code>#[inline(always)]</code>, <code>#[cold]</code>", "hints to the optimiser"],
        ["<code>#[non_exhaustive]</code>", "a pub enum/struct may grow: users must add a <code>_</code> arm"],
        ["<code>#[deprecated(note = \"use v2\")]</code>", "warn people who still call it"],
        ["<code>#[repr(C)]</code>, <code>#[repr(u8)]</code>", "control memory layout (FFI, compact enums)"],
        ["<code>#[track_caller]</code>", "panics report the <i>caller's</i> line, not yours"],
        ["<code>#![no_std]</code>, <code>#![forbid(unsafe_code)]</code>", "crate-wide: no standard library / no unsafe allowed"],
      ])}
    </div>

    <div class="block">
      <h3 class="block-title">🎯 Check yourself</h3>
      ${quiz([
        { q: "Which of these is <b>unsized</b> (can't be stored directly in a variable)?", opts: ["<code>i32</code>", "<code>&str</code>", "<code>str</code>"], ok: 2, why: "<code>str</code> could be any length. <code>&str</code> is a fat pointer of fixed size (address + length)." },
        { q: "What does <code>fn quit() -&gt; !</code> promise?", opts: ["It returns nothing (<code>()</code>)", "It never returns at all"], ok: 1, why: "<code>()</code> is “returns, with nothing useful”. <code>!</code> is “never comes back”: it panics, exits or loops forever." },
        { q: "After <code>type Km = f64;</code>, can you pass a plain <code>f64</code> where a <code>Km</code> is expected?", opts: ["Yes, it's just a nickname", "No, it's a new type"], ok: 0, why: "Aliases don't create new types. For a real, checked distinction write <code>struct Km(f64);</code>." },
        { q: "<code>\"42\".parse::&lt;u8&gt;()</code> works because <code>u8</code> implements…", opts: ["<code>From&lt;&str&gt;</code>", "<code>FromStr</code>", "<code>Display</code>"], ok: 1, why: "<code>str::parse</code> calls <code>FromStr::from_str</code>, which returns a <code>Result</code>." },
        { q: "Code under <code>#[cfg(test)]</code> is…", opts: ["compiled into every build but skipped at runtime", "only compiled when running tests"], ok: 1, why: "<code>cfg</code> removes code before compiling. Release binaries don't contain it at all." },
      ])}
    </div>
    ${recap([
      "Most types are <code>Sized</code>. <code>str</code>, <code>[T]</code> and <code>dyn Trait</code> are not: hold them behind fat pointers. <code>?Sized</code> accepts both.",
      "Zero-sized types (<code>()</code>, unit structs, <code>PhantomData</code>) cost nothing. <code>!</code> never exists, so it fits anywhere.",
      "<code>type</code> = nickname; associated consts live on types; <code>const fn</code> runs at compile time.",
      "Conversions: From/Into, TryFrom, FromStr (<code>parse</code>), AsRef, Borrow, Deref (coercion), IntoIterator.",
      "<code>for&lt;'a&gt;</code> = “for any lifetime”; variance says when lifetimes may shrink (never through <code>&mut</code>); GATs give associated types parameters.",
      "<code>#[...]</code> attributes guide the compiler; <code>#[cfg]</code> removes code per platform, feature or test build.",
    ])}
    `,
  });
})();
