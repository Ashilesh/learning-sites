# The Rust Sketchbook — topic outline & build notes

Working file for building `rust/`. Lists every chapter, what it covers, its 3D scene and
its interactive bits, plus how the site is put together. Keep the "Build status" list current.

## How the site is built (no build step)

```
rust/index.html        shell: top bar (dashed .home-link first in .topbar-in), drawer, <main id="app">
rust/css/style.css     theme (light = paper, dark = desk at night), all components
rust/js/kit.js         tiny 3D engine on three.js r128 (copied/adapted from BOM/js/kit.js);
                       Kit.scan(el) mounts every .stage[data-scene] inside el, Kit.clear() tears down
rust/js/core.js        window.RS: chapter registry (RS.add), router (#/home, #/<chapter-id>),
                       helpers used by chapter files:
                         rs`code` / code({title, run})`code`   highlighted Rust block (+ Playground link)
                         err`text`                              rustc-style error box
                         RS.mem(spec)                           stack/heap SVG sketch
                         RS.stage(id, tag)                      a 3D stage placeholder
                         RS.stepper(spec)                       step-through code + state panel
                       widgets: flip cards, quizzes, checklists, tabs, glossary filter, steppers
rust/js/ch-*.js        chapters, each RS.add({ id, part, num, title, short, tag, level, color, html })
rust/js/scenes-*.js    3D scenes, Kit.register("<id>", (x) => { ... })
```
Theme key: `rust-theme`; done chapters: `rust-done` (localStorage).
Chapter html is a template literal; code inside uses the raw tagged templates, so `\n` stays literal.
Escape a backtick inside rs`` / err`` as \` (the tags strip the backslash).

## Chapters

### Part 1 · Welcome (why Rust?)
1. **what-is-rust** — What is Rust? Story (Graydon Hoare 2006, Mozilla 2009, 1.0 in 2015, Rust Foundation 2021), Ferris, hello world, what you can build, who uses it. 3D: Ferris + islands of things Rust builds.
2. **why-rust** — How Rust is different: the speed/safety/ease triangle; compare with C, C++, Java, Go, Python, JS; no GC, no null, no data races; "if it compiles it usually works"; costs (learning curve, compile time). 3D: triangle with language balls.
3. **setup** — rustup, rustc, cargo, toolchains (stable/beta/nightly), editions (2015/2018/2021/2024), Playground, rust-analyzer, compiling hello world, what a binary is. 3D: toolbox.

### Part 2 · Basics
4. **cargo** — Cargo & crates: cargo new/build/run/check/test/fmt/clippy/doc/add, Cargo.toml, Cargo.lock, crates.io, semver, features, dev-dependencies, workspaces, profiles (debug vs release), target/. 3D: conveyor packing crates.
5. **variables** — let, immutable by default, mut, shadowing, const, static, type annotations, inference, `_` names. 3D: locked/unlocked boxes.
6. **types** — integers (i8..i128, u8..u128, isize/usize), floats, bool, char (4 bytes, Unicode), tuples, arrays, unit (), overflow (debug panic / release wrap, wrapping_/checked_/saturating_), casting with `as`. 3D: boxes sized by bits.
7. **control-flow** — functions, parameters, return types, statements vs expressions (no semicolon = value), if as expression, loop/while/for, ranges, break with value, labels, comments & doc comments. 3D: train track with switches/loop.
8. **stack-heap** — How a computer remembers: stack (fast, fixed size, LIFO) vs heap (flexible, via pointer); what goes where; pointers; why it matters for ownership. 3D: plate stack + warehouse.

### Part 3 · Ownership: Rust's superpower
9. **ownership** — The 3 rules; scope & drop; move; Copy vs Clone; ownership and functions; returning ownership. 3D: owner boxes passing a ball.
10. **borrowing** — & and &mut; many readers OR one writer; dangling references impossible; auto-deref; reborrowing. 3D: book with readers and one writer.
11. **slices-strings** — String vs &str, string literals, slices of arrays, UTF-8 (bytes vs chars), why s[0] fails, common string ops, format!. 3D: letter beads + slice window.
12. **lifetimes** — what a lifetime is, 'a syntax, when you need annotations, elision rules, structs holding refs, 'static, lifetime bounds. 3D: timeline bars.
13. **borrow-checker** — how it thinks (NLL), common errors E0382/E0499/E0502/E0505/E0597/E0106 with fixes, "fighting the borrow checker" tips; compiles-or-not game. 3D: guard at a gate.

### Part 4 · Building blocks
14. **structs** — struct, field init shorthand, update syntax, tuple/unit structs, impl blocks, self/&self/&mut self, associated fns (new), #[derive(Debug, Clone, ...)]. 3D: blueprint stamping objects.
15. **enums-match** — enums with data, match (exhaustive), patterns (literals, ranges, |, bindings @, guards, destructuring), if let, let-else, while let, matches!. 3D: shape-sorting machine.
16. **option-result** — no null: Option<T>; Result<T,E>; unwrap/expect; ?; combinators map/and_then/unwrap_or/ok_or; converting between them. 3D: gift boxes.
17. **errors** — panic! vs Result; when to panic; custom error enums; Display + Error; From for ?; Box<dyn Error>; thiserror (libraries) & anyhow (apps); backtraces. 3D: two roads (recover vs panic).
18. **collections** — Vec (push/pop/capacity/growth), VecDeque, HashMap (entry API), HashSet, BTreeMap/BTreeSet, BinaryHeap, String; choosing one; iteration. 3D: Vec growing and reallocating.
19. **modules** — packages, crates (lib/bin), mod, files & folders, pub/pub(crate), use, paths (crate::, super::, self::), re-exports, prelude. 3D: nested rooms with locks.

### Part 5 · Abstractions
20. **generics** — <T>, generic fns/structs/enums/impl, trait bounds, where clauses, monomorphization, const generics, PhantomData mention, turbofish ::<>. 3D: cookie cutter stamping types.
21. **traits** — defining & implementing, default methods, trait bounds & impl Trait, std traits tour (Debug, Display, Clone, Copy, PartialEq/Eq, PartialOrd/Ord, Hash, Default, From/Into, AsRef, Iterator, Drop, Deref, Add…), derive, orphan rule, associated types, supertraits, blanket impls, operator overloading. 3D: plugs & sockets.
22. **trait-objects** — dyn Trait, Box<dyn T>, &dyn T, fat pointers, vtables, static vs dynamic dispatch trade-off, dyn compatibility (object safety), enums vs trait objects. 3D: vtable lookup.
23. **closures** — |x| syntax, capturing (borrow, mut borrow, move), Fn/FnMut/FnOnce, move closures, returning closures, fn pointers. 3D: backpack capturing.
24. **iterators** — Iterator trait & next(), iter/iter_mut/into_iter, adapters (map, filter, enumerate, zip, take, skip, chain, flat_map, rev, windows, chunks), consumers (collect, sum, count, fold, any, all, find, min/max), laziness, zero-cost, writing your own. 3D: conveyor belt stations.
25. **smart-pointers** — Box (heap, recursive types), Deref/Drop, Rc & Weak, Arc, Cell/RefCell (interior mutability), Mutex as the threaded version, Cow, choosing chart, reference cycles. 3D: Rc counter.
26. **macros** — what macros are (code that writes code), common ones, macro_rules! with patterns & repetition, hygiene, procedural macros (derive, attribute, function-like), serde derive example, cargo expand. 3D: stamping machine expanding code.

27. **advanced-types** — Advanced types, traits & attributes: Sized/?Sized, DSTs & fat pointers, ZSTs & PhantomData, never type ! & Infallible, type aliases, associated consts, const fn & const blocks, conversion traits (From/TryFrom/FromStr/AsRef/Borrow/Deref coercion/IntoIterator/Any), operator overloading, HRTBs for<'a>, variance, GATs (lending iterator), attributes & #[cfg]/cfg!. 3D: the type zoo (sized / unsized cloud / zero-sized ghost / never unicorn).

### Part 6 · Doing many things at once
28. **concurrency** — threads (spawn/join), move closures, channels (mpsc), Mutex, Arc<Mutex<T>>, RwLock, atomics, Send & Sync, scoped threads, rayon, deadlocks still possible, "fearless concurrency". 3D: workers sharing a locked box + channel.
29. **async** — what async solves (waiting), futures are lazy, async fn/.await, executors & runtimes (tokio), state machines, join!/select!, spawn, Send bounds, Pin (light), async vs threads chart, blocking pitfalls. 3D: one chef, many pots.

### Part 7 · Under the hood
30. **why-fast** — zero-cost abstractions, no GC pauses, compiled AOT with LLVM, monomorphization & inlining, data layout control, no runtime, iterators -> tight loops, bounds-check elimination, release profile, LTO/codegen-units; the compile pipeline (tokens → AST → HIR → THIR → MIR (borrowck) → LLVM IR → machine code). 3D: compiler factory.
31. **memory** — memory management compared: manual (C), GC (Java/Go/JS/Python), ref counting (Swift/Python), ownership (Rust); RAII & Drop order; memory layout of String/Vec/Box/&str/&[T]/Option<Box<T>> (niche), size_of, alignment & padding, repr(C), leaks are "safe". 3D: three towns cleaning up.
32. **unsafe-ffi** — the 5 unsafe superpowers, raw pointers, unsafe fn/blocks, safe wrappers around unsafe, UB, calling C (extern "C"), being called from C, bindgen/cbindgen, PyO3, Miri. 3D: fenced caution zone.

### Part 8 · Rust in the real world
33. **cli-io** — Files, input & a real CLI tool: std::env/io/fs/path/process/time/net map, args & stdin, files & folders, Path/PathBuf/OsString/CString, env vars (set_var unsafe in 2024), Command, stdout vs stderr, exit codes, BufWriter, broken pipes, full crabgrep tool with clap + anyhow, CLI crates. 3D: program in a pipeline (args/stdin → crabgrep → stdout/stderr, exit sign).
34. **testing-tooling** — #[test], assert!/assert_eq!/#[should_panic], unit vs integration tests (tests/), doc tests, cargo test, benchmarks (criterion), clippy, rustfmt, rust-analyzer, cargo doc, cargo-audit/deny, miri, CI. 3D: test lab tubes.
35. **wasm** — WebAssembly recap, wasm32 targets, wasm-bindgen, wasm-pack, js-sys/web-sys, frameworks (Leptos, Yew, Dioxus), WASI & server-side wasm, size tips. 3D: Rust → wasm → browser.
36. **systems** — high-performance & systems Rust: OS kernels (Linux, Windows, Android), browsers (Firefox), databases & storage, networking/proxies, game engines (Bevy), embedded & no_std (embedded-hal, Embassy), CLI tools (ripgrep, fd, bat), blockchain, HPC (rayon, SIMD). 3D: mini city.
37. **production** — web services (axum, actix-web), the tokio stack (tower, hyper, tonic), serde, sqlx/diesel, tracing & metrics, config, graceful shutdown, deploying (static binaries, tiny containers, cross-compiling), real stories (Discord, Cloudflare, AWS Firecracker, Dropbox, Microsoft, Google/Android, Meta, npm, 1Password, Figma), adoption tips. 3D: server rack with requests.

### Part 9 · Thinking in Rust
38. **best-practices** — idioms & patterns: borrow over own, &str/&[T] params, Option/Result over sentinels, ? propagation, iterators over indexes, newtype, builder, typestate, RAII guards, From/Into conversions, enums for states, small traits, derive generously, clippy & fmt, no unwrap in libraries, document & test; anti-patterns (clone everywhere, Rc<RefCell> soup, needless lifetimes, unsafe for speed, giant God structs, stringly-typed). 3D: typestate traffic light.
39. **design-decisions** — why Rust chose: no null, no exceptions, no GC, no inheritance (composition + traits), immutable by default, move by default, explicit conversions, expressions everywhere, editions & stability, zero-cost; trade-offs (compile time, learning curve, orphan rule, async complexity). 3D: balance scale.
40. **reading-rust** — field guide to reading any Rust: symbol decoder (& &mut * ' :: ? ! <> |x| -> => .. ..= _ # #[] 'a dyn impl where as r#"" b"" ...), reading signatures, reading a real program line by line, reading errors. 3D: magnifying glass on tokens.

### Bonus
41. **cheatsheet** — one-page cheat sheet.
42. **glossary** — searchable glossary.
43. **final-quiz** — big quiz.
44. **next-steps** — learning roadmap & resources (The Book, Rust by Example, Rustlings, Exercism, std docs, Rustonomicon, Async book, This Week in Rust).

## Build status (update as you go)
- [x] shell (index.html, css, kit.js, core.js)
- [x] ch 1-3   js/ch-welcome.js
- [x] ch 4-8   js/ch-basics.js
- [x] ch 9-13  js/ch-ownership.js
- [x] ch 14-19 js/ch-blocks.js
- [x] ch 20-26 js/ch-abstractions.js
- [x] ch 27-28 js/ch-concurrency.js
- [x] ch 29-31 js/ch-under-hood.js
- [x] ch 32-35 js/ch-real-world.js
- [x] ch 36-38 js/ch-thinking.js
- [x] bonus    js/ch-bonus.js
- [x] scenes   js/scenes-1.js (hero, 1-13), scenes-2.js (14-26), scenes-3.js (27-38)
- [x] catalog entry in assets/sites.js, ?v bump, noscript link, CLAUDE.md layout line
- [x] verified 1280/720/375, light/dark, console clean

## Added later (gap fill, 2026-12-10)
- New chapters: 27 advanced-types (scene `advtypes`), 33 cli-io (scene `cli`). Chapter numbers are now
  assigned automatically by position (RS.number in core.js); refer to chapters in text as {{ch:<id>}}.
- New sections: cargo (publishing, build.rs), errors (panics: unwinding/abort/catch_unwind/poisoning),
  concurrency (OnceLock/LazyLock, thread_local!, Condvar, Barrier, memory orderings), async (streams,
  JoinSet, cancellation, Pin ELI5), unsafe-ffi (UnsafeCell, MaybeUninit, ManuallyDrop, NonNull, union,
  asm!, global_allocator, C++ via cxx), testing-tooling (debuggers, profilers), systems (GUI/desktop),
  best-practices (linked lists, graphs, arenas, self-referential structs), design-decisions (RFCs,
  release train, editions, governance). Cheat sheet, glossary (+38 terms), final quiz (26 Qs), symbol decoder updated.
- Second gap fill: design-decisions (2024 edition + recent releases: let chains, trait upcasting…),
  collections (retain/dedup/sort_unstable/binary_search/total_cmp), errors (Error::source chains),
  cargo (MSRV, [lints], rustfmt/clippy/rust-toolchain.toml; dependency supply-chain checklist),
  testing-tooling (mockall, cargo fuzz, loom, Miri, Kani), slices-strings (graphemes, normalisation),
  cli-io (time & dates: Instant/SystemTime, jiff/chrono). Glossary 128 terms, final quiz 28 Qs.
