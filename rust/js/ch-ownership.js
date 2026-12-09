/* Part 3 · Ownership — chapters 9-13 */
(function () {
  const { stage, eli5, flips, tabs, table, quiz, recap, mem, stepper, compileGame } = RS;

  /* ================= 9. Ownership ================= */
  RS.add({
    id: "ownership", part: "ownership", num: 9, level: 2, minutes: 18,
    title: "Ownership",
    tag: "Every value has exactly one owner. When the owner goes away, so does the value.",
    html: () => `
    <div class="split">
      <div>
        <p>This is <b>the</b> idea that makes Rust special. Instead of a garbage collector or manual <code>free()</code>, Rust follows three rules, and the compiler checks them:</p>
        <div class="grid" style="gap:12px">
          <div class="card" style="border-left:10px solid var(--pink)"><h4>Rule 1 · One owner</h4><p>Each value in Rust has a variable that's its <b>owner</b>.</p></div>
          <div class="card" style="border-left:10px solid var(--orange)"><h4>Rule 2 · Only one at a time</h4><p>There can only be <b>one owner at a time</b>.</p></div>
          <div class="card" style="border-left:10px solid var(--green)"><h4>Rule 3 · Owner leaves → value dropped</h4><p>When the owner goes <b>out of scope</b>, the value is <b>dropped</b> (its memory is freed).</p></div>
        </div>
      </div>
      ${stage("own", "One ball, one owner")}
    </div>

    ${eli5(`<p>You have one <b>teddy bear</b>. If you <b>give</b> it to your friend, it's theirs now: you can't hug it any more (that's a <b>move</b>). If you want both of you to have one, you have to make a <b>copy</b> (that's a <b>clone</b>). And when the friend goes home, the bear goes home with them (that's a <b>drop</b>).</p>`, "🧸")}

    <div class="block">
      <h3 class="block-title">🔭 Scope: where a variable lives</h3>
      ${rs`
        {                                   // s doesn't exist yet
            let s = String::from("hello");  // s is valid from here…
            println!("{s}");                // …can use it…
        }                                   // …scope ends: Rust calls drop(s), memory freed ✨
        // println!("{s}");                 // ❌ s doesn't exist out here`}
      <p>That closing <code>}</code> is where the magic happens. Rust automatically inserts the clean-up code there. No garbage collector, no forgetting, no freeing twice. (C++ people know this pattern as <b>RAII</b>.)</p>
    </div>

    <div class="block">
      <h3 class="block-title">📦 Move: giving it away</h3>
      ${stepper({
        title: "let s2 = s1; moves the String",
        code: `
          let s1 = String::from("hi");
          let s2 = s1;
          println!("{s2}");
          // println!("{s1}");  // ❌ error: value moved
        `,
        steps: [
          { line: 1, note: "<code>s1</code> owns a String. The handle (ptr, len, cap) is on the stack; the letters are on the heap.", mem: { stack: [{ name: "s1", cells: [["ptr", "•", "h"], ["len", "2"], ["cap", "2"]] }], heap: [{ id: "h", cells: ["h", "i"] }] } },
          { line: 2, note: "<code>let s2 = s1;</code> copies only the <b>handle</b> (3 numbers), not the heap letters. Now two handles point at the same heap memory. If both could free it, we'd get a <b>double free</b>…", mem: { stack: [{ name: "s1", cells: [["ptr", "•", "h"], ["len", "2"], ["cap", "2"]] }, { name: "s2", c: "var(--n-green)", cells: [["ptr", "•", "h"], ["len", "2"], ["cap", "2"]] }], heap: [{ id: "h", cells: ["h", "i"] }] } },
          { line: 2, note: "…so Rust says <code>s1</code> is <b>moved</b>: it's no longer valid. Ownership passed to <code>s2</code>. Only <code>s2</code> will free the memory. This costs nothing at runtime: it's purely a compile-time rule.", mem: { stack: [{ name: "s1 (moved)", gone: true, cells: [["ptr", "•", "h"], ["len", "2"], ["cap", "2"]] }, { name: "s2", c: "var(--n-green)", cells: [["ptr", "•", "h"], ["len", "2"], ["cap", "2"]] }], heap: [{ id: "h", cells: ["h", "i"] }] } },
          { line: 3, note: "Using <code>s2</code> is fine.", mem: { stack: [{ name: "s1 (moved)", gone: true, cells: [["ptr", "•", "h"], ["len", "2"], ["cap", "2"]] }, { name: "s2", c: "var(--n-green)", cells: [["ptr", "•", "h"], ["len", "2"], ["cap", "2"]] }], heap: [{ id: "h", cells: ["h", "i"] }] } },
          { line: 4, note: "Using <code>s1</code> would be a compile error <b>E0382: borrow of moved value</b>. And at the end of scope only <code>s2</code> drops the heap memory: exactly once. 🎉", mem: { stack: [{ name: "s2", c: "var(--n-green)", gone: true, cells: [["ptr", "•", "h"], ["len", "2"], ["cap", "2"]] }], heap: [{ id: "h", gone: true, cells: ["h", "i"] }] } },
        ],
      })}
      ${err`
        error[E0382]: borrow of moved value: \`s1\`
         --> src/main.rs:4:16
          |
        1 | let s1 = String::from("hi");
          |     -- move occurs because \`s1\` has type \`String\`, which does not implement the \`Copy\` trait
        2 | let s2 = s1;
          |          -- value moved here
        3 | println!("{s2}");
        4 | println!("{s1}");
          |           ^^^^ value borrowed here after move
          |
        help: consider cloning the value if the performance cost is acceptable
          |
        2 | let s2 = s1.clone();
          |            ++++++++`}
    </div>

    <div class="block">
      <h3 class="block-title">🐑 Clone vs 📋 Copy</h3>
      <div class="grid g2">
        <div>
          <h4>Clone: a deep copy, on purpose</h4>
          ${rs`
            let s1 = String::from("hi");
            let s2 = s1.clone();       // copies the heap data too
            println!("{s1} {s2}");      // ✅ both valid`}
          ${mem({ stack: [{ name: "s1", cells: [["ptr", "•", "a"], ["len", "2"], ["cap", "2"]] }, { name: "s2", c: "var(--n-green)", cells: [["ptr", "•", "b"], ["len", "2"], ["cap", "2"]] }], heap: [{ id: "a", cells: ["h", "i"] }, { id: "b", c: "var(--n-teal)", cells: ["h", "i"] }], caption: "Two owners, two separate heap copies." })}
          <p><code>.clone()</code> is visible on purpose: copying heap data can be expensive, so Rust makes you write it.</p>
        </div>
        <div>
          <h4>Copy: tiny stack values just get copied</h4>
          ${rs`
            let x = 5;
            let y = x;               // i32 is Copy: x is still fine
            println!("{x} {y}");      // ✅`}
          <p>Simple values that live entirely on the stack implement the <code>Copy</code> trait. Assigning them copies the bits; there's no heap memory to worry about, so no move happens.</p>
          <div class="note"><h4>📋 Copy types</h4><p>All integers and floats, <code>bool</code>, <code>char</code>, shared references <code>&T</code>, and tuples/arrays made only of Copy types. <b>Not</b> Copy: <code>String</code>, <code>Vec</code>, <code>Box</code>, anything that owns heap memory or has a <code>Drop</code>.</p></div>
        </div>
      </div>
    </div>

    <div class="block">
      <h3 class="block-title">📮 Ownership and functions</h3>
      <p>Passing a value to a function works just like assigning: it <b>moves</b> (or copies, for Copy types). Returning a value moves ownership back out.</p>
      ${code({ run: true, out: "I own: hello\n5\nback: hey" })`
        fn take(s: String) {            // s comes into scope
            println!("I own: {s}");
        }                               // s dropped here, memory freed

        fn make_copy(n: i32) { println!("{n}"); }

        fn give_back(s: String) -> String { s }   // ownership moves out again

        fn main() {
            let s = String::from("hello");
            take(s);                    // s MOVED into take()
            // println!("{s}");         // ❌ s is gone

            let n = 5;
            make_copy(n);               // i32 is Copy: n still usable

            let a = String::from("hey");
            let b = give_back(a);       // moved in, moved back out
            println!("back: {b}");
        }`}
      <div class="note blue"><h4>😩 “Passing things in and out is tiring!”</h4><p>Exactly. Giving a value away just so a function can <i>look</i> at it would be silly. That's why Rust has <b>borrowing</b>: lending a value without giving it away. Next chapter!</p></div>
    </div>

    <div class="block">
      <h3 class="block-title">🎮 Compiles or not?</h3>
      ${compileGame([
        { code: rs`
          let a = vec![1, 2, 3];
          let b = a;
          println!("{:?}", a);`, ok: false, why: "<code>Vec</code> isn't Copy, so <code>let b = a</code> moves it. <code>a</code> can't be used after." },
        { code: rs`
          let a = 3.5;
          let b = a;
          println!("{a} {b}");`, ok: true, why: "<code>f64</code> is Copy. Both are fine." },
        { code: rs`
          let a = String::from("x");
          let b = a.clone();
          println!("{a} {b}");`, ok: true, why: "<code>clone()</code> makes an independent copy, so <code>a</code> is still owned by <code>a</code>." },
        { code: rs`
          let names = vec![String::from("Ann")];
          for n in names { println!("{n}"); }
          println!("{}", names.len());`, ok: false, why: "<code>for n in names</code> <b>consumes</b> (moves) the Vec. Use <code>for n in &names</code> to just borrow it." },
      ])}
    </div>
    ${recap([
      "Three rules: each value has <b>one owner</b>; <b>one at a time</b>; owner out of scope → value <b>dropped</b>.",
      "Assigning or passing a non-Copy value <b>moves</b> it; the old variable can't be used.",
      "<code>.clone()</code> makes an explicit deep copy. Small stack types are <code>Copy</code> and just get duplicated.",
      "Drop happens at the closing <code>}</code>, inserted by the compiler. No GC, no double free, no leaks by forgetting.",
    ])}
    `,
  });

  /* ================= 10. Borrowing ================= */
  RS.add({
    id: "borrowing", part: "ownership", num: 10, level: 2, minutes: 16,
    title: "Borrowing & references",
    tag: "Lend things out without giving them away: many readers, or one writer.",
    html: () => `
    <div class="split rev">
      ${stage("borrow", "Many readers OR one writer")}
      <div>
        <p>A <b>reference</b> lets you use a value <b>without owning it</b>. Making a reference is called <b>borrowing</b>. You write it with <code>&</code>:</p>
        ${code({ run: true, out: "'hello' has 5 letters" })`
          fn length(s: &String) -> usize {   // borrows, doesn't own
              s.len()
          }                                  // nothing dropped: we didn't own it

          fn main() {
              let word = String::from("hello");
              let n = length(&word);          // lend it
              println!("'{word}' has {n} letters");   // still ours!
          }`}
      </div>
    </div>

    ${eli5(`<p>Your favourite <b>book</b> 📕. Lots of friends can <b>read</b> it at the same time (shared borrow, <code>&</code>). But if one friend wants to <b>write</b> in it with a pen (mutable borrow, <code>&mut</code>), nobody else may be reading it at that moment, or they'd see the page change under their nose. And everyone must give it back before you throw it away.</p>`, "📕")}

    <div class="block">
      <h3 class="block-title">✍️ Mutable references: &amp;mut</h3>
      ${code({ run: true, out: "hello, world" })`
        fn add_world(s: &mut String) {
            s.push_str(", world");      // allowed to change it
        }

        fn main() {
            let mut greeting = String::from("hello");   // the owner must be mut too
            add_world(&mut greeting);
            println!("{greeting}");
        }`}
    </div>

    <div class="block">
      <h3 class="block-title">📏 The two borrowing rules</h3>
      <div class="grid g2">
        <div class="card c-top" style="border-top-color:var(--green)"><span class="e">👀👀👀</span><h4>Rule 1: many readers OR one writer</h4><p>At any moment you can have <b>either</b> any number of <code>&T</code> (shared, read-only) <b>or</b> exactly one <code>&mut T</code> (exclusive, read-write). Never both.</p></div>
        <div class="card c-top" style="border-top-color:var(--pink)"><span class="e">⏰</span><h4>Rule 2: references must always be valid</h4><p>A reference can never outlive the value it points to. No dangling pointers, ever.</p></div>
      </div>
      <figure class="sketch-box scroll-x">
        <svg class="sketch" viewBox="0 0 900 230" role="img" aria-label="Allowed: three shared readers, or one exclusive writer. Not allowed: a reader and a writer at the same time.">
          <g class="rough">
            <rect x="20" y="20" width="270" height="190" rx="16" class="ink f-green"/>
            <rect x="315" y="20" width="270" height="190" rx="16" class="ink f-blue"/>
            <rect x="610" y="20" width="270" height="190" rx="16" class="ink f-red"/>
          </g>
          <text x="155" y="55" text-anchor="middle" class="big on-n">✅ OK</text>
          <text x="155" y="105" text-anchor="middle" class="code on-n">&amp;v  &amp;v  &amp;v</text>
          <text x="155" y="140" text-anchor="middle" class="on-n">👀 👀 👀</text>
          <text x="155" y="185" text-anchor="middle" class="small on-n">lots of readers, nobody writes</text>
          <text x="450" y="55" text-anchor="middle" class="big on-n">✅ OK</text>
          <text x="450" y="105" text-anchor="middle" class="code on-n">&amp;mut v</text>
          <text x="450" y="140" text-anchor="middle" class="on-n">✍️</text>
          <text x="450" y="185" text-anchor="middle" class="small on-n">one writer, all alone</text>
          <text x="745" y="55" text-anchor="middle" class="big on-n">❌ NO</text>
          <text x="745" y="105" text-anchor="middle" class="code on-n">&amp;v  +  &amp;mut v</text>
          <text x="745" y="140" text-anchor="middle" class="on-n">👀 ✍️</text>
          <text x="745" y="185" text-anchor="middle" class="small on-n">reader sees things change!</text>
        </svg>
      </figure>
      <p>This one rule prevents <b>data races</b> at compile time, and also bugs like changing a list while looping over it. In other words: <span class="hl">aliasing XOR mutation</span>: things can be shared, or changed, but not both at once.</p>
    </div>

    <div class="block">
      <h3 class="block-title">⏱️ Borrows last until their last use</h3>
      ${code({ run: true, out: "a b\nhello!" })`
        fn main() {
            let mut s = String::from("hello");
            let r1 = &s;
            let r2 = &s;
            println!("{} {}", &r1[..1], &r2[1..2]);   // last use of r1 and r2…
            let r3 = &mut s;                          // …so a &mut is fine now ✅
            r3.push('!');
            println!("{r3}");
        }`}
      <p>The compiler is smart: a borrow lasts until the <b>last place it's used</b>, not until the end of the block. This is called <b>Non-Lexical Lifetimes (NLL)</b> and it removed lots of annoying errors in 2018.</p>
    </div>

    <div class="block">
      <h3 class="block-title">👻 No dangling references</h3>
      <div class="grid g2">
        <div>${rs`
          fn dangle() -> &String {
              let s = String::from("hi");
              &s          // ❌ s is dropped at the }
          }`}
          ${err`
          error[E0106]: missing lifetime specifier
           --> src/main.rs:1:16
            |
          1 | fn dangle() -> &String {
            |                ^ expected named lifetime parameter
            |
            = help: this function's return type contains a borrowed value,
                    but there is no value for it to be borrowed from`}</div>
        <div>
          <p>In C this compiles and returns a pointer to freed memory 💥. Rust refuses. The fix is to give the value away instead of a reference:</p>
          ${rs`
            fn no_dangle() -> String {
                String::from("hi")    // ownership moves out ✅
            }`}
        </div>
      </div>
    </div>

    <div class="block">
      <h3 class="block-title">🪄 Little conveniences</h3>
      <div class="grid g3">
        <div class="card"><h4>Auto-deref with .</h4><p><code>r.len()</code> works whether <code>r</code> is a <code>String</code>, <code>&String</code> or <code>&&String</code>: the dot operator follows references for you.</p></div>
        <div class="card"><h4>* to dereference</h4><p>To change the value behind a <code>&mut i32</code>: <code>*r += 1;</code>. The star means “the thing it points at”.</p></div>
        <div class="card"><h4>Reborrowing</h4><p>Passing <code>r</code> (a <code>&mut</code>) to a function temporarily lends it out again and gives it back after, so you can keep using <code>r</code>.</p></div>
      </div>
      ${run`
        fn main() {
            let mut count = 0;
            let r = &mut count;
            *r += 1;              // change the value through the reference
            *r += 1;
            println!("{count}");  // 2 (r's last use was above)
        }`}
    </div>

    <div class="block">
      <h3 class="block-title">🎮 Compiles or not?</h3>
      ${compileGame([
        { code: rs`
          let mut v = vec![1, 2];
          let a = &v;
          let b = &v;
          println!("{a:?} {b:?}");`, ok: true, why: "Two shared borrows at once: fine." },
        { code: rs`
          let mut v = vec![1, 2];
          let a = &mut v;
          let b = &mut v;
          a.push(3);`, ok: false, why: "Two <code>&mut</code> alive at once (a is used after b was made): E0499." },
        { code: rs`
          let mut v = vec![1, 2];
          for x in &v {
              v.push(*x);
          }`, ok: false, why: "The loop holds a shared borrow of <code>v</code> while <code>push</code> needs <code>&mut v</code>. In C++ this is the classic iterator invalidation crash." },
        { code: rs`
          let mut n = 1;
          let r = &mut n;
          *r += 1;
          println!("{n}");`, ok: true, why: "<code>r</code>'s last use is before <code>println!</code>, so the borrow has ended (NLL)." },
      ])}
    </div>
    ${recap([
      "<code>&T</code> = shared borrow (read only). <code>&mut T</code> = exclusive borrow (read + write).",
      "At any time: <b>many</b> <code>&T</code> <b>or</b> <b>one</b> <code>&mut T</code>. This prevents data races.",
      "References can never dangle: they can't outlive the owner.",
      "Borrows end at their <b>last use</b> (NLL). <code>*r</code> dereferences; <code>.</code> auto-derefs.",
    ])}
    `,
  });

  /* ================= 11. Slices & strings ================= */
  RS.add({
    id: "slices-strings", part: "ownership", num: 11, level: 2, minutes: 15,
    title: "Slices & strings",
    tag: "String owns text. &str borrows a window into text. Slices are windows into anything.",
    html: () => `
    <div class="split">
      <div>
        <p>A <b>slice</b> is a reference to a <b>part</b> of a collection: a window. It doesn't own anything; it's just “start here, this many items”.</p>
        ${code({ run: true, out: "hello\nworld\n[20, 30]" })`
          fn main() {
              let s = String::from("hello world");
              let hello: &str = &s[0..5];    // a window over bytes 0..5
              let world: &str = &s[6..];     // from 6 to the end
              println!("{hello}\n{world}");

              let nums = [10, 20, 30, 40];
              let middle: &[i32] = &nums[1..3];
              println!("{middle:?}");
          }`}
      </div>
      ${stage("slice", "A window sliding over letter beads")}
    </div>
    ${mem({ stack: [{ name: "s: String", cells: [["ptr", "•", "h"], ["len", "11"], ["cap", "11"]] }, { name: "world: &str", c: "var(--n-blue)", cells: [["ptr", "•", "h"], ["len", "5"]] }], heap: [{ id: "h", cells: ["h", "e", "l", "l", "o", " ", { v: "w", c: "var(--n-yellow)" }, { v: "o", c: "var(--n-yellow)" }, { v: "r", c: "var(--n-yellow)" }, { v: "l", c: "var(--n-yellow)" }, { v: "d", c: "var(--n-yellow)" }] }], caption: "A slice is a “fat pointer”: a pointer to where it starts plus a length. No copying!" })}

    <div class="block">
      <h3 class="block-title">🧵 String vs &amp;str: the two string types</h3>
      ${table(["", "<code>String</code>", "<code>&str</code> (string slice)"], [
        ["Owns its text?", { c: "yes", t: "Yes, it's the owner" }, { c: "no", t: "No, it borrows" }],
        ["Can grow / change?", "Yes (if <code>mut</code>)", "No"],
        ["Lives where?", "handle on stack, text on heap", "a window into a String, a literal or any UTF-8 bytes"],
        ["Size of the handle", "3 words (ptr, len, cap)", "2 words (ptr, len)"],
        ["Made with", "<code>String::from(\"hi\")</code>, <code>\"hi\".to_string()</code>, <code>format!()</code>", "<code>\"hi\"</code> (a literal is <code>&'static str</code>), <code>&my_string</code>, <code>&s[1..3]</code>"],
        ["Like in other languages", "a StringBuilder", "a read-only view"],
      ])}
      <div class="note green"><h4>👍 Best practice: take &amp;str, return String</h4><p>Write functions as <code>fn greet(name: &str)</code>. Then callers can pass a literal <code>"Ann"</code>, a <code>&String</code> (it auto-converts thanks to <code>Deref</code>) or a slice. Same for lists: take <code>&[T]</code> instead of <code>&Vec&lt;T&gt;</code>.</p></div>
    </div>

    <div class="block">
      <h3 class="block-title">🌍 UTF-8: why <code>s[0]</code> doesn't work</h3>
      <p>Rust strings are always valid <b>UTF-8</b>. Some characters take 1 byte, some take 2, 3 or 4. So “the 3rd character” can't be found instantly, and slicing in the middle of a character would break it.</p>
      <figure class="sketch-box scroll-x">
        <svg class="sketch" viewBox="0 0 900 200" role="img" aria-label="The word 'hé🦀' is 3 characters but 7 bytes: h is 1 byte, é is 2 bytes, the crab is 4 bytes">
          <g class="rough">
            <rect x="40" y="70" width="80" height="60" class="ink f-green"/>
            <rect x="120" y="70" width="80" height="60" class="ink f-yellow"/><rect x="200" y="70" width="80" height="60" class="ink f-yellow"/>
            <rect x="280" y="70" width="80" height="60" class="ink f-orange"/><rect x="360" y="70" width="80" height="60" class="ink f-orange"/><rect x="440" y="70" width="80" height="60" class="ink f-orange"/><rect x="520" y="70" width="80" height="60" class="ink f-orange"/>
          </g>
          <text x="80" y="55" text-anchor="middle" class="big">h</text><text x="200" y="55" text-anchor="middle" class="big">é</text><text x="440" y="55" text-anchor="middle" class="big">🦀</text>
          <text x="80" y="108" text-anchor="middle" class="code on-n">68</text><text x="160" y="108" text-anchor="middle" class="code on-n">C3</text><text x="240" y="108" text-anchor="middle" class="code on-n">A9</text>
          <text x="320" y="108" text-anchor="middle" class="code on-n">F0</text><text x="400" y="108" text-anchor="middle" class="code on-n">9F</text><text x="480" y="108" text-anchor="middle" class="code on-n">A6</text><text x="560" y="108" text-anchor="middle" class="code on-n">80</text>
          <text x="80" y="160" text-anchor="middle" class="small">1 byte</text><text x="200" y="160" text-anchor="middle" class="small">2 bytes</text><text x="440" y="160" text-anchor="middle" class="small">4 bytes</text>
          <text x="640" y="95" class="small">.chars().count() = 3</text>
          <text x="640" y="125" class="small">.len() = 7 bytes</text>
          <text x="640" y="155" class="small">&amp;s[0..2] → 💥 panic</text>
          <text x="640" y="180" class="small">(cuts é in half)</text>
        </svg>
      </figure>
      ${code({ run: true, out: "7 bytes, 3 chars\nh\né\n🦀\nhé🦀!!\nHÉ🦀" })`
        fn main() {
            let s = String::from("hé🦀");
            println!("{} bytes, {} chars", s.len(), s.chars().count());
            for c in s.chars() { println!("{c}"); }    // walk characters safely

            let mut t = s.clone();
            t.push_str("!!");                         // grow it
            println!("{t}");
            println!("{}", s.to_uppercase());
        }`}
    </div>

    <div class="block">
      <h3 class="block-title">🧰 Handy string toolbox</h3>
      ${rs`
        let name = "Ferris";
        let msg = format!("Hi {name}, you are {} years old", 7);  // build strings
        let s = "  padded  ".trim();               // "padded"
        let parts: Vec<&str> = "a,b,c".split(',').collect();
        let yes = "crab".contains("ra");          // true
        let r = "cat".replace('c', "b");           // "bat"
        let n: i32 = "42".parse().unwrap();        // text → number
        let joined = ["a", "b"].join("-");          // "a-b"
        let shout = name.to_uppercase();
        let starts = name.starts_with("Fe");
        let mut owned = String::with_capacity(16); // pre-reserve space
        owned += "abc";                            // append
        let first: Option<char> = name.chars().next();`}
    </div>

        <div class="block">
      <h3 class="block-title">👨‍👩‍👧 Bytes, chars and “what the reader sees”</h3>
      <p>A <code>char</code> is one Unicode <b>code point</b>, but what a person sees as one character (a <b>grapheme</b>) can be several code points glued together: emoji families, skin tones, flags, letters with accents.</p>
      ${code({ run: true, out: "bytes: 18\nchars: 5\nU+1F468 U+200D U+1F469 U+200D U+1F467 \n1 2 false" })`
        fn main() {
            let family = "\u{1F468}\u{200D}\u{1F469}\u{200D}\u{1F467}"; // 👨‍👩‍👧 = man + ZWJ + woman + ZWJ + girl
            println!("bytes: {}", family.len());
            println!("chars: {}", family.chars().count());
            for c in family.chars() { print!("U+{:04X} ", c as u32); }
            println!();

            let e1 = "é";             // one code point: U+00E9
            let e2 = "e\u{301}";      // two: e + a combining accent. Looks identical!
            println!("{} {} {}", e1.chars().count(), e2.chars().count(), e1 == e2);
        }`}
      ${table(["Question", "Answer with"], [
        ["How much memory?", "<code>s.len()</code>: bytes"],
        ["How many code points?", "<code>s.chars().count()</code>"],
        ["How many characters does a person see?", "<b>unicode-segmentation</b>: <code>s.graphemes(true).count()</code> → 1 for 👨‍👩‍👧"],
        ["Are these two strings “the same text”?", "normalise first with <b>unicode-normalization</b>: <code>a.nfc().eq(b.nfc())</code>"],
        ["How wide is it in a terminal?", "<b>unicode-width</b>: emoji and CJK take two columns"],
      ])}
      ${eli5(`<p>A grapheme is like a <b>LEGO model</b> 🧱: it looks like one thing, but it's several bricks snapped together. <code>len()</code> weighs the bricks, <code>chars()</code> counts them, and only grapheme counting sees the finished model.</p>`, "🧱")}
    </div>

<div class="block">
      <h3 class="block-title">🧠 Quick check</h3>
      ${quiz([
        { q: "What's the best parameter type for a function that only reads text?", opts: ["<code>String</code>", "<code>&String</code>", "<code>&str</code>"], ok: 2, why: "<code>&str</code> accepts literals, Strings and slices, and doesn't take ownership." },
        { q: "<code>\"🦀\".len()</code> is…", opts: ["1", "4"], ok: 1, why: "<code>len()</code> counts <b>bytes</b>. The crab emoji is 4 bytes in UTF-8." },
        { q: "What does a slice <code>&v[1..3]</code> contain?", opts: ["A copy of two items", "A pointer + a length into v"], ok: 1, why: "Slices borrow. They're “fat pointers”: address + length." },
      ])}
    </div>
    ${recap([
      "A <b>slice</b> (<code>&[T]</code>, <code>&str</code>) borrows a contiguous part of something: pointer + length.",
      "<code>String</code> owns growable UTF-8 text; <code>&str</code> borrows text. Literals are <code>&'static str</code>.",
      "Indexing <code>s[i]</code> isn't allowed: characters can be 1-4 bytes. Use <code>.chars()</code>, <code>.bytes()</code> or ranges on char boundaries.",
      "Take <code>&str</code> / <code>&[T]</code> as parameters; it's the most flexible.",
    ])}
    `,
  });

  /* ================= 12. Lifetimes ================= */
  RS.add({
    id: "lifetimes", part: "ownership", num: 12, level: 3, minutes: 18,
    title: "Lifetimes",
    tag: "Labels that tell the compiler “this borrow can't outlive that owner”.",
    html: () => `
    <div class="split rev">
      ${stage("life", "Timelines: a borrow must fit inside its owner")}
      <div>
        <p>Every reference has a <b>lifetime</b>: the stretch of code where it's valid. Most of the time the compiler figures them out by itself and you never see them.</p>
        <p>Sometimes, though, a function takes several references and returns one, and the compiler can't tell <b>which input the output borrows from</b>. Then you add a <b>lifetime annotation</b>: a name starting with an apostrophe, like <code>'a</code>.</p>
        ${eli5(`<p>You borrow a library book 📗 with a <b>due date</b>. A lifetime is that due date. Rust just checks you never keep a borrowed book <b>after</b> the library closes. <code>'a</code> is a way of saying “these two books have the same due date”.</p>`, "📗")}
      </div>
    </div>

    <div class="block">
      <h3 class="block-title">🧐 The classic example: longest()</h3>
      ${rs`
        fn longest(x: &str, y: &str) -> &str {   // ❌ which one does the result borrow?
            if x.len() > y.len() { x } else { y }
        }`}
      ${err`
        error[E0106]: missing lifetime specifier
         --> src/main.rs:1:33
          |
        1 | fn longest(x: &str, y: &str) -> &str {
          |               ----     ----     ^ expected named lifetime parameter
          |
          = help: this function's return type contains a borrowed value, but the signature
                  does not say whether it is borrowed from \`x\` or \`y\`
        help: consider introducing a named lifetime parameter
          |
        1 | fn longest<'a>(x: &'a str, y: &'a str) -> &'a str {
          |           ++++     ++          ++          ++`}
      ${code({ run: true, out: "longest: banana" })`
        fn longest<'a>(x: &'a str, y: &'a str) -> &'a str {
            if x.len() > y.len() { x } else { y }
        }

        fn main() {
            let a = String::from("apple");
            let b = String::from("banana");
            println!("longest: {}", longest(&a, &b));
        }`}
      <div class="note"><h4>🗣️ How to read <code>&lt;'a&gt;</code></h4><p>“For some lifetime <code>'a</code>, both inputs live at least as long as <code>'a</code>, and the result is valid for <code>'a</code> too.” In practice: <b>the result lives as long as the shorter of the two inputs</b>. Lifetimes don't change how long anything lives; they <b>describe</b> relationships so the compiler can check them.</p></div>
    </div>

    <div class="block">
      <h3 class="block-title">📏 Seeing it as timelines</h3>
      <figure class="sketch-box scroll-x">
        <svg class="sketch" viewBox="0 0 900 300" role="img" aria-label="Timelines: string1 lives long, string2 lives in an inner block, result must not be used after string2 dies">
          <text x="20" y="40" class="code">let s1 = String::from("long");</text>
          <text x="40" y="80" class="code">{ let s2 = String::from("xyz");</text>
          <text x="60" y="120" class="code">  result = longest(&amp;s1, &amp;s2);</text>
          <text x="40" y="160" class="code">}  // s2 dropped here</text>
          <text x="20" y="200" class="code">println!("{result}");  ❌</text>
          <g class="rough">
            <rect x="560" y="22" width="40" height="200" rx="8" class="ink f-green"/>
            <rect x="640" y="62" width="40" height="105" rx="8" class="ink f-yellow"/>
            <rect x="720" y="102" width="40" height="110" rx="8" class="ink f-red"/>
          </g>
          <text x="580" y="250" text-anchor="middle" class="small">s1</text>
          <text x="660" y="250" text-anchor="middle" class="small">s2</text>
          <text x="740" y="250" text-anchor="middle" class="small">result</text>
          <path d="M770 170 L820 170" class="dash"/>
          <text x="790" y="200" class="small" style="fill:var(--red)">sticks out!</text>
          <text x="450" y="285" text-anchor="middle" class="small">'a becomes the overlap of s1 and s2. result is used outside it → error E0597 “s2 does not live long enough”.</text>
        </svg>
      </figure>
    </div>

    <div class="block">
      <h3 class="block-title">✂️ Lifetime elision: why you rarely write them</h3>
      <p>The compiler fills in lifetimes for you using three simple rules:</p>
      <div class="grid g3">
        <div class="card"><h4>Rule 1</h4><p>Every reference <b>parameter</b> gets its own lifetime. <code>fn f(a: &str, b: &str)</code> → <code>'a</code>, <code>'b</code>.</p></div>
        <div class="card"><h4>Rule 2</h4><p>If there's exactly <b>one</b> input lifetime, the output gets it. <code>fn first_word(s: &str) -> &str</code> just works.</p></div>
        <div class="card"><h4>Rule 3</h4><p>If one input is <code>&self</code> or <code>&mut self</code>, the output gets <code>self</code>'s lifetime. Methods just work.</p></div>
      </div>
      <p>Only when these rules can't decide (like <code>longest</code>) do you write <code>'a</code> yourself.</p>
    </div>

    <div class="block">
      <h3 class="block-title">🏗️ Structs that hold references</h3>
      ${code({ run: true, out: "first sentence: Call me Ishmael" })`
        struct Excerpt<'a> {
            part: &'a str,        // "an Excerpt can't outlive the text it points into"
        }

        impl<'a> Excerpt<'a> {
            fn text(&self) -> &str { self.part }   // elision rule 3
        }

        fn main() {
            let novel = String::from("Call me Ishmael. Some years ago...");
            let first = novel.split('.').next().unwrap();
            let e = Excerpt { part: first };
            println!("first sentence: {}", e.text());
        }`}
      <div class="note pink"><h4>💡 Tip for beginners</h4><p>Structs holding references are an advanced move. When starting out, let your structs <b>own</b> their data (<code>String</code> instead of <code>&str</code>). You'll write far fewer lifetimes, and it's usually fast enough.</p></div>
    </div>

    <div class="block">
      <h3 class="block-title">♾️ 'static and lifetime bounds</h3>
      <div class="grid g2">
        <div class="card"><h4><code>&'static str</code></h4><p>A reference valid for the <b>whole program</b>. String literals are baked into the program file, so they're <code>&'static str</code>. Don't “fix” errors by sprinkling <code>'static</code> everywhere, though!</p></div>
        <div class="card"><h4><code>T: 'static</code></h4><p>A <b>bound</b> meaning “T contains no short-lived borrows” (it may own data, like <code>String</code>). <code>thread::spawn</code> needs this, because a new thread could outlive the current function.</p></div>
      </div>
      ${rs`
        fn print_all<'a, T>(items: &'a [T]) where T: std::fmt::Debug + 'a { /* … */ }
        struct Parser<'src> { input: &'src str }       // lifetimes can have any name
        fn pick<'a, 'b>(x: &'a str, _y: &'b str) -> &'a str { x }  // only tied to x`}
    </div>

    <div class="block">
      <h3 class="block-title">🧠 Quick check</h3>
      ${quiz([
        { q: "Do lifetime annotations make values live longer?", opts: ["Yes", "No, they only describe relationships for the checker"], ok: 1, why: "They're like labels on a diagram. The owner still decides how long a value lives." },
        { q: "Why does <code>fn first(s: &str) -> &str</code> need no annotation?", opts: ["Elision rule 2: one input lifetime goes to the output", "Strings are special"], ok: 0, why: "With one reference input, the output must borrow from it." },
        { q: "Which type is a string literal like <code>\"hi\"</code>?", opts: ["<code>String</code>", "<code>&'static str</code>"], ok: 1, why: "Literals live in the program binary for its whole run." },
      ])}
    </div>
    ${recap([
      "A <b>lifetime</b> is how long a reference is valid. The compiler checks no reference outlives its owner.",
      "<code>'a</code> annotations connect input and output lifetimes when the compiler can't guess.",
      "Three <b>elision rules</b> mean you rarely write them.",
      "Structs holding references need a lifetime parameter. <code>'static</code> = valid for the whole program.",
    ])}
    `,
  });

  /* ================= 13. The borrow checker ================= */
  RS.add({
    id: "borrow-checker", part: "ownership", num: 13, level: 3, minutes: 18,
    title: "The borrow checker up close",
    tag: "Meet the guard at the gate, learn its favourite error codes, and how to make friends.",
    html: () => `
    <div class="split">
      <div>
        <p>The <b>borrow checker</b> is the part of the compiler that enforces everything from the last four chapters. It runs on a simplified form of your program called <b>MIR</b> and asks, for every line:</p>
        <ul>
          <li>🧸 Is this value still <b>owned</b> by someone (not moved away)?</li>
          <li>👀 Are there <b>readers and a writer</b> at the same time?</li>
          <li>⏰ Does any reference <b>outlive</b> what it points to?</li>
        </ul>
        <p>If any answer is bad, the program doesn't compile. It's not being mean; every error is a bug it saved you from finding at 3 a.m.</p>
      </div>
      ${stage("checker", "The guard at the gate")}
    </div>

    <div class="block">
      <h3 class="block-title">📖 Its six favourite errors (and the fixes)</h3>
      ${tabs([
        { label: "E0382 moved", html: rs`
          let v = vec![1];
          let w = v;
          println!("{:?}", v);   // ❌ use of moved value` + `<p><b>Fix:</b> borrow instead of moving (<code>let w = &v;</code>), or <code>.clone()</code> if you truly need two copies, or restructure so you use it before moving.</p>` },
        { label: "E0499 two &mut", html: rs`
          let mut s = String::new();
          let a = &mut s;
          let b = &mut s;     // ❌ second mutable borrow
          a.push('x');` + `<p><b>Fix:</b> finish using <code>a</code> before making <code>b</code>, or use one reference for both jobs. For struct fields, borrow different fields separately: <code>&mut p.x</code> and <code>&mut p.y</code> is fine!</p>` },
        { label: "E0502 read + write", html: rs`
          let mut v = vec![1, 2, 3];
          let first = &v[0];
          v.push(4);          // ❌ mutable borrow while shared borrow alive
          println!("{first}");` + `<p><b>Fix:</b> copy the value out (<code>let first = v[0];</code>), clone it, or reorder so the read finishes before the write.</p>` },
        { label: "E0505 move while borrowed", html: rs`
          let s = String::from("hi");
          let r = &s;
          let t = s;          // ❌ can't move s while r borrows it
          println!("{r}");` + `<p><b>Fix:</b> use <code>r</code> before moving, or move a clone.</p>` },
        { label: "E0597 too short", html: rs`
          let r;
          {
              let x = 5;
              r = &x;         // ❌ x does not live long enough
          }
          println!("{r}");` + `<p><b>Fix:</b> make the owner live longer (declare it in the outer scope), or store an owned value instead of a reference.</p>` },
        { label: "E0106 missing lifetime", html: rs`
          struct User { name: &str }   // ❌ which lifetime?` + `<p><b>Fix:</b> own the data (<code>name: String</code>) or add a lifetime: <code>struct User&lt;'a&gt; { name: &'a str }</code>.</p>` },
      ])}
    </div>

    <div class="block">
      <h3 class="block-title">🤝 How to stop fighting the borrow checker</h3>
      <div class="grid g3">
        <div class="note"><h4>1. Clone first, optimise later</h4><p>A <code>.clone()</code> on a small String while learning is totally fine. Measure before worrying.</p></div>
        <div class="note pink"><h4>2. Own data in structs</h4><p>Use <code>String</code>, <code>Vec&lt;T&gt;</code> in structs, not references. Lifetimes in structs are for experts and hot paths.</p></div>
        <div class="note blue"><h4>3. Shorter borrows</h4><p>Get what you need, end the borrow, then mutate. Put borrows in small <code>{ }</code> blocks.</p></div>
        <div class="note green"><h4>4. Indexes instead of references</h4><p>For graphs and trees, store items in a <code>Vec</code> and refer to them by <code>usize</code> index (an “arena”).</p></div>
        <div class="note purple"><h4>5. Use the right smart pointer</h4><p>Truly shared ownership? <code>Rc</code>/<code>Arc</code>. Shared and changing? <code>RefCell</code>/<code>Mutex</code> ({{ch:smart-pointers}}).</p></div>
        <div class="note orange"><h4>6. Read the whole error</h4><p>It shows where the borrow started, where the conflict is, where the borrow is used later, and usually suggests a fix.</p></div>
      </div>
    </div>

    <div class="block">
      <h3 class="block-title">🧩 A real fix, step by step</h3>
      <p>We want to add the total to the end of a list of numbers:</p>
      ${tabs([
        { label: "❌ Fighting", html: rs`
          let mut nums = vec![1, 2, 3];
          let total: &i32 = &nums.iter().sum();   // hmm, a reference to a temporary
          for n in &nums {
              if *n > 1 { nums.push(*n * 10); }   // ❌ E0502: changing while looping
          }` },
        { label: "✅ Friends", html: run`
          fn main() {
              let mut nums = vec![1, 2, 3];
              let total: i32 = nums.iter().sum();           // own the result (it's Copy)
              let extra: Vec<i32> = nums.iter()             // 1. read: collect what to add
                  .filter(|&&n| n > 1)
                  .map(|&n| n * 10)
                  .collect();
              nums.extend(extra);                           // 2. write: borrow is over
              nums.push(total);
              println!("{nums:?}");   // [1, 2, 3, 20, 30, 6]
          }` + `<p>Pattern: <b>read phase, then write phase</b>. Collect changes first, apply them after.</p>` },
      ])}
    </div>

    <div class="block">
      <h3 class="block-title">🎮 The big compile-or-not game</h3>
      ${compileGame([
        { code: rs`
          let mut s = String::from("a");
          let len = s.len();
          s.push('b');
          println!("{len}");`, ok: true, why: "<code>len</code> is a plain <code>usize</code> (Copy), not a borrow. No conflict." },
        { code: rs`
          let mut p = (1, 2);
          let a = &mut p.0;
          let b = &mut p.1;
          *a += 1; *b += 1;`, ok: true, why: "Borrowing two <b>different fields</b> mutably at once is fine: they don't overlap." },
        { code: rs`
          let s;
          {
              let t = String::from("x");
              s = &t;
          }
          println!("{s}");`, ok: false, why: "E0597: <code>t</code> is dropped at the inner <code>}</code> but <code>s</code> is used after." },
        { code: rs`
          let v = vec![String::from("a")];
          let first = v[0];`, ok: false, why: "E0507: can't move a <code>String</code> out of a Vec by indexing (it would leave a hole). Use <code>&v[0]</code> or <code>v[0].clone()</code>." },
        { code: rs`
          let mut v = vec![1, 2, 3];
          let last = v.last().copied();
          v.push(4);
          println!("{last:?}");`, ok: true, why: "<code>.copied()</code> turns <code>Option&lt;&i32&gt;</code> into <code>Option&lt;i32&gt;</code>, ending the borrow." },
      ])}
    </div>
    ${recap([
      "The borrow checker enforces ownership, the borrowing rules and lifetimes, on MIR, at compile time.",
      "Know the classics: E0382 (moved), E0499 (two &mut), E0502 (read+write), E0505, E0597 (too short), E0106.",
      "Tips: own data in structs, keep borrows short, read-then-write, use indexes, clone while learning.",
    ])}
    `,
  });
})();
