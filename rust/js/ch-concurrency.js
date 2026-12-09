/* Part 6 · Many things at once — chapters 28-29 */
(function () {
  const { stage, eli5, flips, tabs, table, quiz, recap, mem, stepper, compileGame } = RS;

  /* ================= 28. Fearless concurrency ================= */
  RS.add({
    id: "concurrency", part: "concurrency", num: 28, level: 3, minutes: 22,
    title: "Fearless concurrency",
    tag: "Many workers at once, and the compiler makes sure they never trip over each other.",
    html: () => `
    <div class="split">
      <div>
        <p>Modern CPUs have many cores. To use them you run several <b>threads</b> at once. In most languages that's where the scariest bugs live: <b>data races</b>, where two threads touch the same memory at the same time and the result depends on luck.</p>
        <p>Rust's ownership and borrowing rules extend to threads, so <b>data races are compile errors</b>. The Rust community calls this <b>fearless concurrency</b>.</p>
        ${eli5(`<p>Several chefs 👩‍🍳👨‍🍳 share one kitchen. Rust's rules: each chef either brings their <b>own</b> ingredients (move), or uses the shared <b>spice jar with a lock</b> (Mutex): only the chef holding the key can open it. Chefs can also pass <b>notes through a hatch</b> (channels). No two chefs ever grab the same knife at once.</p>`, "👩‍🍳")}
      </div>
      ${stage("threads", "Worker threads and one locked box")}
    </div>

    <div class="block">
      <h3 class="block-title">🧵 Spawning threads</h3>
      ${code({ run: true, out: "hello from the main thread\nworker 0 says hi\nworker 1 says hi\nworker 2 says hi\nall done (order may vary!)" })`
        use std::thread;

        fn main() {
            let mut handles = Vec::new();
            for id in 0..3 {
                handles.push(thread::spawn(move || {     // move: each thread owns its id
                    println!("worker {id} says hi");
                }));
            }
            println!("hello from the main thread");
            for h in handles { h.join().unwrap(); }     // wait for each to finish
            println!("all done (order may vary!)");
        }`}
    </div>

    <div class="block">
      <h3 class="block-title">📬 Channels: share by sending messages</h3>
      <p>“Don't communicate by sharing memory; share memory by communicating.” A channel has a <b>sender</b> (<code>tx</code>) and a <b>receiver</b> (<code>rx</code>). Sending a value <b>moves</b> it, so the sender can't touch it afterwards.</p>
      ${code({ run: true, out: "got: job 1 from worker A\ngot: job 1 from worker B\n… (6 messages, order varies)" })`
        use std::sync::mpsc;      // multi-producer, single-consumer
        use std::thread;

        fn main() {
            let (tx, rx) = mpsc::channel();
            for name in ["A", "B"] {
                let tx = tx.clone();                       // one sender per producer
                thread::spawn(move || {
                    for job in 1..=3 {
                        tx.send(format!("job {job} from worker {name}")).unwrap();
                    }
                });
            }
            drop(tx);                                      // close our own copy
            for msg in rx {                                // ends when all senders are gone
                println!("got: {msg}");
            }
        }`}
    </div>

    <div class="block">
      <h3 class="block-title">🔐 Shared state: Arc&lt;Mutex&lt;T&gt;&gt;</h3>
      ${code({ run: true, out: "final count = 10" })`
        use std::sync::{Arc, Mutex};
        use std::thread;

        fn main() {
            let counter = Arc::new(Mutex::new(0));        // Arc: shared owner; Mutex: one at a time
            let mut handles = vec![];
            for _ in 0..10 {
                let counter = Arc::clone(&counter);
                handles.push(thread::spawn(move || {
                    let mut n = counter.lock().unwrap();   // wait for the key 🔑
                    *n += 1;
                }));                                      // guard dropped → unlocked automatically
            }
            for h in handles { h.join().unwrap(); }
            println!("final count = {}", *counter.lock().unwrap());
        }`}
      <div class="grid g3">
        <div class="card"><h4>Arc</h4><p><b>A</b>tomically <b>R</b>eference <b>C</b>ounted: the thread-safe <code>Rc</code>. Lets many threads own the same value.</p></div>
        <div class="card"><h4>Mutex</h4><p><b>Mut</b>ual <b>ex</b>clusion. <code>lock()</code> returns a <b>guard</b>; the data is reachable <b>only</b> through it, and the lock is released when the guard drops. You can't forget to unlock!</p></div>
        <div class="card"><h4>RwLock</h4><p>Many readers OR one writer, at runtime. Good when reads vastly outnumber writes.</p></div>
      </div>
      <div class="note"><h4>🔒 The data lives INSIDE the lock</h4><p>In C or Java the lock and the data are separate, and nothing stops you touching the data without locking. In Rust the <code>Mutex&lt;T&gt;</code> <b>owns</b> the <code>T</code>, so the only way in is through <code>lock()</code>. The compiler enforces the locking protocol.</p></div>
    </div>

    <div class="block">
      <h3 class="block-title">🏷️ Send &amp; Sync: the two marker traits behind it all</h3>
      <div class="grid g2">
        <div class="card c-top" style="border-top-color:var(--blue)"><span class="e">📦➡️</span><h4>Send</h4><p>“Safe to <b>move</b> to another thread.” Almost everything is Send. <b>Not Send:</b> <code>Rc</code> (its counter isn't atomic), raw pointers.</p></div>
        <div class="card c-top" style="border-top-color:var(--purple)"><span class="e">👀👀</span><h4>Sync</h4><p>“Safe to <b>share</b> (<code>&T</code>) between threads.” <b>Not Sync:</b> <code>Cell</code>, <code>RefCell</code> (their borrow tracking isn't thread-safe). <code>Mutex&lt;T&gt;</code> makes a T Sync.</p></div>
      </div>
      ${rs`
        let rc = std::rc::Rc::new(5);
        std::thread::spawn(move || println!("{rc}"));   // ❌`}
      ${err`
        error[E0277]: \`Rc<i32>\` cannot be sent between threads safely
         --> src/main.rs:2:24
          |
        2 | std::thread::spawn(move || println!("{rc}"));
          | ------------------ ^^^^^^^ \`Rc<i32>\` cannot be sent between threads safely
          | |
          | required by a bound introduced by this call
          |
          = help: within \`{closure}\`, the trait \`Send\` is not implemented for \`Rc<i32>\`
        help: consider using \`Arc\` instead`}
      <p>The compiler figures out Send and Sync automatically from what a type contains. You almost never implement them yourself (doing so needs <code>unsafe</code>).</p>
    </div>

    <div class="block">
      <h3 class="block-title">🧰 More tools</h3>
      ${tabs([
        { label: "Scoped threads", html: code({ run: true, out: "sum of left = 6, sum of right = 15" })`
          fn main() {
              let data = vec![1, 2, 3, 4, 5, 6];
              let (left, right) = data.split_at(3);
              let (a, b) = std::thread::scope(|s| {          // threads can BORROW local data
                  let h1 = s.spawn(|| left.iter().sum::<i32>());
                  let h2 = s.spawn(|| right.iter().sum::<i32>());
                  (h1.join().unwrap(), h2.join().unwrap())
              });                                           // all joined here, guaranteed
              println!("sum of left = {a}, sum of right = {b}");
          }` },
        { label: "Atomics", html: rs`
          use std::sync::atomic::{AtomicUsize, Ordering};
          static HITS: AtomicUsize = AtomicUsize::new(0);
          HITS.fetch_add(1, Ordering::Relaxed);     // lock-free counter, no Mutex needed` },
        { label: "rayon 🚀", html: rs`
          use rayon::prelude::*;
          let total: u64 = (1..=1_000_000u64)
              .into_par_iter()          // just add "par_": spreads work over all cores
              .map(|n| n * n)
              .sum();` + "<p>The <b>rayon</b> crate turns iterator chains parallel with one word, and the borrow checker guarantees it's still race-free.</p>" },
        { label: "Other crates", html: "<p><b>crossbeam</b> (fast channels, scoped utilities), <b>parking_lot</b> (smaller, faster locks), <b>dashmap</b> (concurrent HashMap), <b>flume</b> and <b>tokio::sync</b> (channels for async).</p>" },
      ])}
      <div class="note pink"><h4>⚠️ What Rust does NOT prevent</h4><p><b>Deadlocks</b> (two threads each waiting for the other's lock) and general <b>race conditions</b> in your logic (e.g. check-then-act) are still possible. Tips: lock in a consistent order, hold locks briefly, never <code>.await</code> or call unknown code while holding a lock.</p></div>
    </div>
    <div class="block">
      <h3 class="block-title">🧰 Even more sync tools: once-only values, per-thread data, waiting together</h3>
      ${table(["Tool", "Use it when", "Picture"], [
        ["<code>OnceLock&lt;T&gt;</code> / <code>LazyLock&lt;T&gt;</code>", "a global or shared value built <b>once</b>, on first use (config, regex, lookup tables)", "🍞 the first person in bakes the bread; everyone after just takes a slice"],
        ["<code>thread_local!</code>", "each thread needs its <b>own private copy</b> (scratch buffers, random generators)", "🎒 every worker has their own backpack"],
        ["<code>Condvar</code>", "sleep until another thread says “something changed” (with a Mutex)", "🔔 a bell over the shop counter"],
        ["<code>Barrier</code>", "N threads must all reach a point before any continues", "🏁 the race starts when every runner is at the line"],
        ["<code>RwLock&lt;T&gt;</code>", "many readers, occasional writer", "📖 many can read the noticeboard, one at a time may pin up a note"],
      ])}
      ${code({ run: true, out: "(building config once)\nall 3 threads passed the barrier\nhits = 3\nmain's own CALLS = 0" })`
        use std::cell::Cell;
        use std::collections::HashMap;
        use std::sync::atomic::{AtomicU64, Ordering};
        use std::sync::{Arc, Barrier, LazyLock};
        use std::thread;

        static CONFIG: LazyLock<HashMap<&'static str, u32>> = LazyLock::new(|| {
            println!("(building config once)");          // runs on first use only
            HashMap::from([("workers", 3)])
        });
        static HITS: AtomicU64 = AtomicU64::new(0);

        thread_local! {
            static CALLS: Cell<u32> = const { Cell::new(0) }; // one per thread
        }

        fn main() {
            let n = CONFIG["workers"] as usize;
            let barrier = Arc::new(Barrier::new(n));
            let handles: Vec<_> = (0..n).map(|i| {
                let b = Arc::clone(&barrier);
                thread::spawn(move || {
                    CALLS.with(|c| c.set(c.get() + 1));     // touches only THIS thread's counter
                    HITS.fetch_add(1, Ordering::Relaxed);
                    b.wait();                              // wait until all n threads arrive
                    if i == 0 { println!("all {n} threads passed the barrier"); }
                })
            }).collect();
            for h in handles { h.join().unwrap(); }
            println!("hits = {}", HITS.load(Ordering::Relaxed));
            println!("main's own CALLS = {}", CALLS.with(|c| c.get()));
        }`}
      <div class="grid g2">
        <div class="card"><h4>🔔 Condvar: sleep until told</h4>${rs`
          let pair = Arc::new((Mutex::new(false), Condvar::new()));
          // waiting thread:
          let (lock, bell) = &*pair;
          let mut ready = lock.lock().unwrap();
          while !*ready {
              ready = bell.wait(ready).unwrap(); // unlocks, sleeps, relocks
          }
          // other thread:
          *lock.lock().unwrap() = true;
          bell.notify_one();`}<p>Always re-check in a <code>while</code> loop: threads can wake up by accident (“spurious wakeups”). Most of the time a <b>channel</b> is simpler.</p></div>
        <div class="card"><h4>⚛️ Atomic memory orderings</h4>${table(["Ordering", "Promise"], [
          ["<code>Relaxed</code>", "only this one number is safe; no promise about other memory. Counters, stats."],
          ["<code>Release</code> (store)", "everything I wrote before this is <b>published</b> with it"],
          ["<code>Acquire</code> (load)", "if I see the value, I also see everything published before it"],
          ["<code>AcqRel</code>", "both, for read-modify-write like <code>fetch_add</code>"],
          ["<code>SeqCst</code>", "one global order every thread agrees on. Simplest to reason about"],
        ])}<p>📦 Release/Acquire is like packing a box, <i>then</i> raising a flag: whoever sees the flag finds the box full. Not sure? Use <code>SeqCst</code>, or better, a Mutex or channel.</p></div>
      </div>
    </div>
    ${recap([
      "<code>thread::spawn(move || …)</code> + <code>join()</code>; <code>thread::scope</code> to borrow local data.",
      "Channels (<code>mpsc</code>) move messages between threads.",
      "<code>Arc&lt;Mutex&lt;T&gt;&gt;</code> for shared mutable state; the data is only reachable through the lock guard.",
      "<b>Send</b> (movable across threads) and <b>Sync</b> (shareable) make data races compile errors. Deadlocks are still on you.",
    ])}
    `,
  });

  /* ================= 29. Async ================= */
  RS.add({
    id: "async", part: "concurrency", num: 29, level: 4, minutes: 24,
    title: "Async / await",
    tag: "Doing thousands of waiting jobs with a handful of threads: one chef, many pots.",
    html: () => `
    <div class="split rev">
      ${stage("async", "One chef (executor), many pots (futures)")}
      <div>
        <p>Threads are great for heavy <b>computing</b>. But many programs mostly <b>wait</b>: for the network, a database, a timer. A web server might have 50,000 connections, each idle most of the time. 50,000 threads would waste lots of memory.</p>
        <p><b>Async</b> lets one thread juggle many tasks: when a task has to wait, it <b>steps aside</b> so another can run.</p>
        ${eli5(`<p>A chef 👨‍🍳 boils pasta. Instead of <b>staring at the pot</b> for 10 minutes (a blocked thread), he sets a timer, chops salad, stirs sauce, and comes back when the pasta timer rings. One chef, many dishes, nothing burns. <code>.await</code> means “I'll wait here, chef, go do something else meanwhile”.</p>`, "🍝")}
      </div>
    </div>

    <div class="block">
      <h3 class="block-title">✍️ What async code looks like</h3>
      ${code({ title: "main.rs (with the tokio crate)" })`
        use tokio::time::{sleep, Duration};

        async fn make_tea() -> &'static str {
            sleep(Duration::from_secs(3)).await;      // waiting… lets others run
            "🍵 tea"
        }

        async fn make_toast() -> &'static str {
            sleep(Duration::from_secs(2)).await;
            "🍞 toast"
        }

        #[tokio::main]                                 // starts the runtime (the executor)
        async fn main() {
            // run both at the same time: total ≈ 3s, not 5s
            let (tea, toast) = tokio::join!(make_tea(), make_toast());
            println!("breakfast: {tea} + {toast}");
        }`}
      <div class="out">breakfast: 🍵 tea + 🍞 toast     (after about 3 seconds)</div>
    </div>

    <div class="block">
      <h3 class="block-title">😴 Futures are lazy</h3>
      <p>Calling an <code>async fn</code> doesn't run it. It returns a <b>future</b>: a value describing work that <i>will</i> happen. Nothing runs until something <b>polls</b> it, usually by <code>.await</code>-ing it or handing it to a runtime.</p>
      ${rs`
        let fut = make_tea();      // nothing happens yet! fut is a Future<Output = &str>
        let tea = fut.await;       // NOW it runs (inside another async fn)`}
      <figure class="sketch-box scroll-x">
        <svg class="sketch" viewBox="0 0 900 260" role="img" aria-label="The executor polls futures; a future returns Pending and registers a waker; when the IO is ready the waker tells the executor to poll again; then it returns Ready">
          <g class="rough">
            <rect x="30" y="90" width="200" height="80" rx="16" class="ink f-orange"/>
            <rect x="350" y="20" width="220" height="70" rx="14" class="ink f-blue"/>
            <rect x="350" y="170" width="220" height="70" rx="14" class="ink f-green"/>
            <rect x="690" y="90" width="180" height="80" rx="16" class="ink f-purple"/>
          </g>
          <text x="130" y="128" text-anchor="middle" class="big on-n">executor</text><text x="130" y="155" text-anchor="middle" class="small on-n">(tokio)</text>
          <text x="460" y="52" text-anchor="middle" class="on-n">future.poll()</text><text x="460" y="76" text-anchor="middle" class="small on-n">→ Pending ⏳</text>
          <text x="460" y="202" text-anchor="middle" class="on-n">future.poll() again</text><text x="460" y="226" text-anchor="middle" class="small on-n">→ Ready(value) ✅</text>
          <text x="780" y="128" text-anchor="middle" class="big on-n">OS / IO</text><text x="780" y="155" text-anchor="middle" class="small on-n">socket, timer</text>
          <path d="M235 110 C 280 70, 300 55, 343 55" class="ink" marker-end="url(#arr)"/>
          <path d="M575 55 C 640 55, 660 90, 690 105" class="ink" marker-end="url(#arr)"/>
          <text x="640" y="40" class="small">register waker</text>
          <path d="M690 160 C 600 250, 300 260, 200 175" class="ink s-rust" marker-end="url(#arrR)"/>
          <text x="560" y="255" class="small">“data ready!” waker.wake()</text>
        </svg>
      </figure>
      <p>Under the hood, the compiler turns every <code>async fn</code> into a <b>state machine</b> (an enum of “where I paused”). The executor polls it; if it returns <code>Pending</code>, it's parked until a <b>waker</b> says it can make progress. No hidden threads, no garbage collector: <b>zero-cost</b>, just like iterators.</p>
    </div>

    <div class="block">
      <h3 class="block-title">🧰 The async toolbox (tokio)</h3>
      ${tabs([
        { label: "spawn", html: rs`
          let handle = tokio::spawn(async move {     // a lightweight "green" task
              fetch("https://example.com").await
          });
          let page = handle.await?;                 // JoinHandle is a future too` + "<p>Tasks are tiny (a few hundred bytes). You can have <b>millions</b>. Like threads, spawned tasks need <code>'static</code> + <code>Send</code> data, so <code>move</code> and <code>Arc</code> show up here too.</p>" },
        { label: "join! / select!", html: rs`
          let (a, b) = tokio::join!(task_a(), task_b());      // wait for BOTH

          tokio::select! {                                    // wait for the FIRST
              msg = rx.recv() => println!("message: {msg:?}"),
              _ = tokio::time::sleep(Duration::from_secs(5)) => println!("timeout!"),
          }` },
        { label: "channels & locks", html: rs`
          let (tx, mut rx) = tokio::sync::mpsc::channel(100);  // async channel with backpressure
          let state = Arc::new(tokio::sync::Mutex::new(0));    // async-aware lock (ok across .await)` },
        { label: "async traits & closures", html: rs`
          trait Store {
              async fn get(&self, key: &str) -> Option<String>;   // async fn in traits: stable since 1.75
          }
          let f = async |x: u32| x * 2;                        // async closures: stable since 1.85` },
      ])}
    </div>

    <div class="block">
      <h3 class="block-title">🧭 Threads or async?</h3>
      ${table(["", "🧵 Threads", "⚡ Async tasks"], [
        ["Best for", "CPU-heavy work (maths, compression, images)", "lots of waiting (network, files, timers)"],
        ["Cost each", "~ MBs of stack, OS-managed", "~ hundreds of bytes, runtime-managed"],
        ["How many", "dozens to thousands", "up to millions"],
        ["Switching", "OS decides, preemptive", "only at <code>.await</code> points (cooperative)"],
        ["Needs a runtime crate", "no", "yes (tokio, smol, embassy…)"],
      ])}
      <div class="grid g2">
        <div class="note pink"><h4>🚫 Don't block the executor</h4><p>Inside async code never call slow blocking things (<code>std::thread::sleep</code>, heavy CPU loops, blocking file IO). They freeze every other task on that thread. Use the async versions, or <code>tokio::task::spawn_blocking</code>.</p></div>
        <div class="note blue"><h4>📌 Pin, briefly</h4><p>A paused future may hold references into itself, so it must not move in memory once polled. <code>Pin&lt;&amp;mut T&gt;</code> is the type that promises “won't move”. You meet it when writing executors or manual futures; <code>.await</code> handles it for you.</p></div>
      </div>
    </div>

        <div class="block">
      <h3 class="block-title">🌊 Streams, task sets and cancellation</h3>
      <div class="grid g3">
        <div class="card"><h4>🌊 Streams</h4>${rs`
          use tokio_stream::{self as stream, StreamExt};

          let mut s = stream::iter(["a", "b", "c"])
              .map(str::to_uppercase);
          while let Some(x) = s.next().await {
              println!("{x}");      // A, B, C
          }`}<p>A <b>Stream</b> is the async version of an Iterator: values that arrive <i>over time</i> (messages, WebSocket frames, rows from a database). Loop with <code>while let Some(x) = s.next().await</code>.</p></div>
        <div class="card"><h4>🧺 JoinSet</h4>${rs`
          let mut set = tokio::task::JoinSet::new();
          for url in urls {
              set.spawn(fetch(url));
          }
          while let Some(res) = set.join_next().await {
              println!("one finished: {:?}", res?);
          }`}<p>Spawn many tasks and collect results <b>as each one finishes</b>. Dropping the set cancels whatever is still running.</p></div>
        <div class="card"><h4>✂️ Cancellation</h4>${rs`
          match tokio::time::timeout(
              Duration::from_secs(2), slow_call()
          ).await {
              Ok(v) => println!("got {v:?}"),
              Err(_) => println!("gave up"), // slow_call was dropped
          }`}<p>To cancel a future, just <b>drop it</b>. It stops at its current <code>.await</code> and its destructors run. <code>select!</code> and <code>timeout</code> work this way, so make sure work can safely stop at any <code>.await</code>.</p></div>
      </div>
      ${eli5(`<p>A future is a <b>recipe card with a bookmark</b> 🔖 saying where the cook stopped. Some recipes keep notes that point at <i>other lines on the same card</i>. If you moved the card, those notes would point at the wrong place. <b><code>Pin</code></b> is a paperclip 📎 that holds the card in place once cooking starts. You mostly meet it as <code>Pin&lt;Box&lt;dyn Future&gt;&gt;</code> or the <code>pin!</code> macro, and the runtime handles the rest.</p>`, "📎", "Why Pin exists")}
    </div>

<div class="block">
      <h3 class="block-title">🧠 Quick check</h3>
      ${quiz([
        { q: "What happens when you call an async fn without .await?", opts: ["It runs in the background", "Nothing: you get a lazy future", "It blocks"], ok: 1, why: "Futures do nothing until polled. The compiler warns: “futures do nothing unless you .await or poll them”." },
        { q: "Which is better for resizing 10,000 photos?", opts: ["Async tasks", "Threads (or rayon)"], ok: 1, why: "That's CPU-bound work. Async shines for waiting, not computing." },
        { q: "Who actually runs futures in Rust?", opts: ["The language itself", "A runtime/executor crate like tokio"], ok: 1, why: "Rust ships the async syntax and the Future trait; you choose the runtime." },
      ])}
    </div>
    ${recap([
      "<code>async fn</code> returns a lazy <b>Future</b>; <code>.await</code> runs it and yields while waiting.",
      "An <b>executor</b> (tokio, smol, embassy) polls futures; <b>wakers</b> say when to poll again.",
      "Async fns compile to state machines: zero-cost, no GC. <code>join!</code>, <code>select!</code>, <code>spawn</code>.",
      "Threads for CPU work, async for IO-heavy work. Never block inside async code.",
    ])}
    `,
  });
})();
