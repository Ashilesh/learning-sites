/* Part 8 · Rust in the real world — chapters 33-37 */
(function () {
  const { stage, eli5, flips, tabs, table, quiz, recap, checklist, stepper } = RS;

  /* ================= Files, input & a real CLI tool ================= */
  RS.add({
    id: "cli-io", part: "real", num: 33, level: 2, minutes: 20,
    title: "Files, input & a real CLI tool",
    tag: "Talk to the outside world: arguments, stdin, files, paths, env vars, other programs, exit codes.",
    html: () => `
    <div class="split">
      <div>
        <p>A program that can't read or write anything isn't much use. This chapter covers how Rust talks to the <b>outside world</b>, then puts it all together into a real command-line tool, <code>crabgrep</code>, a tiny <code>grep</code>.</p>
        ${eli5(`<p>Your program is a little factory 🏭. Orders come in at the <b>front door</b> (arguments and stdin), it can open <b>filing cabinets</b> 🗄️ (files), shout results out the <b>shop window</b> (stdout), complain through the <b>back door</b> (stderr), and when it closes it hangs a sign: <b>0 = all good</b>, anything else = something went wrong.</p>`, "🏭")}
      </div>
      ${stage("cli", "Your program in the middle of a pipeline")}
    </div>

    <div class="block">
      <h3 class="block-title">🗺️ The standard library's doors to the outside</h3>
      ${table(["Module", "For", "Star items"], [
        ["<code>std::env</code>", "arguments, environment variables, current dir", "<code>args()</code>, <code>var()</code>, <code>current_dir()</code>"],
        ["<code>std::io</code>", "stdin / stdout / stderr, reading &amp; writing traits", "<code>stdin()</code>, <code>Read</code>, <code>Write</code>, <code>BufRead</code>, <code>BufReader</code>, <code>BufWriter</code>"],
        ["<code>std::fs</code>", "files and folders", "<code>read_to_string</code>, <code>write</code>, <code>File</code>, <code>OpenOptions</code>, <code>read_dir</code>"],
        ["<code>std::path</code>", "file paths that work on every OS", "<code>Path</code>, <code>PathBuf</code>"],
        ["<code>std::process</code>", "run other programs, exit codes", "<code>Command</code>, <code>ExitCode</code>, <code>exit</code>"],
        ["<code>std::time</code>", "measuring time", "<code>Instant</code>, <code>Duration</code>, <code>SystemTime</code>"],
        ["<code>std::net</code>", "plain TCP/UDP sockets", "<code>TcpListener</code>, <code>TcpStream</code>, <code>UdpSocket</code>"],
      ])}
      <p>Nearly every one of these can fail (a missing file, no permission, a broken pipe), so they return <code>io::Result&lt;T&gt;</code>, which is just <code>Result&lt;T, io::Error&gt;</code>. Expect to write a lot of <code>?</code>.</p>
    </div>

    <div class="block">
      <h3 class="block-title">⌨️ Arguments and stdin</h3>
      <div class="grid g2">
        <div class="card"><h4>Command-line arguments</h4>${rs`
          use std::env;

          fn main() {
              // ["./greet", "Ferris", "--loud"]
              let args: Vec<String> = env::args().collect();
              let name = args.get(1).map(String::as_str).unwrap_or("world");
              let loud = args.iter().any(|a| a == "--loud");
              let msg = format!("hello, {name}!");
              println!("{}", if loud { msg.to_uppercase() } else { msg });
          }`}<p>Item 0 is the program's own name. Fine for one or two arguments; for anything more, use <b>clap</b> (below).</p></div>
        <div class="card"><h4>Reading stdin</h4>${rs`
          use std::io::{self, BufRead};

          fn main() -> io::Result<()> {
              let mut total = 0;
              for line in io::stdin().lock().lines() {
                  let line = line?;             // each line can fail
                  total += line.split_whitespace().count();
              }
              println!("{total} words");
              Ok(())
          }`}<p><code>lock()</code> grabs stdin once instead of on every read; <code>lines()</code> strips the line endings. For a single answer: <code>io::stdin().read_line(&mut buf)?</code>.</p></div>
      </div>
      ${sh`
        $ echo "one two three" | cargo run -q
        3 words`}
    </div>

    <div class="block">
      <h3 class="block-title">🗄️ Files and folders</h3>
      ${code({ title: "files.rs", out: "line 1: hello\nline 2: again\nnotes/today.txt is 12 bytes\n  today.txt" })`
        use std::fs::{self, OpenOptions};
        use std::io::{self, BufRead, BufReader, Write};
        use std::path::Path;

        fn main() -> io::Result<()> {
            fs::create_dir_all("notes")?;                      // like mkdir -p
            let path = Path::new("notes").join("today.txt");   // notes/today.txt (or notes\\today.txt on Windows)

            fs::write(&path, "hello\n")?;                      // create or overwrite, all at once
            let mut f = OpenOptions::new().append(true).open(&path)?;
            writeln!(f, "again")?;                             // add to the end

            let reader = BufReader::new(fs::File::open(&path)?); // read big files line by line
            for (i, line) in reader.lines().enumerate() {
                println!("line {}: {}", i + 1, line?);
            }

            println!("{} is {} bytes", path.display(), fs::metadata(&path)?.len());
            for entry in fs::read_dir("notes")? {             // list a folder
                println!("  {}", entry?.file_name().to_string_lossy());
            }
            Ok(())
        }`}
      ${table(["Want to…", "Use"], [
        ["read a whole (small) file as text / bytes", "<code>fs::read_to_string(p)?</code> / <code>fs::read(p)?</code>"],
        ["write a whole file", "<code>fs::write(p, contents)?</code>"],
        ["read a big file line by line", "<code>BufReader::new(File::open(p)?).lines()</code>"],
        ["append", "<code>OpenOptions::new().append(true).create(true).open(p)?</code>"],
        ["copy / rename / delete", "<code>fs::copy</code>, <code>fs::rename</code>, <code>fs::remove_file</code>, <code>fs::remove_dir_all</code>"],
        ["walk a folder tree", "<code>fs::read_dir</code> recursively, or the <b>walkdir</b> / <b>ignore</b> crates"],
      ])}
      <div class="note green"><h4>🧹 Files close themselves</h4><p>There's no <code>close()</code>. A <code>File</code> is closed when its owner goes out of scope (RAII, from {{ch:memory}}). Ownership tidies up files, sockets and locks exactly like memory.</p></div>
    </div>

    <div class="block">
      <h3 class="block-title">🛤️ Paths, OS strings and C strings</h3>
      <p>Why not just use <code>String</code> for paths? Because the operating system doesn't promise valid UTF-8: Linux filenames are any bytes, Windows uses UTF-16. Rust is honest about it with special string types:</p>
      ${table(["Type", "Owned / borrowed", "Holds"], [
        ["<code>String</code> / <code>&str</code>", "owned / borrowed", "always valid UTF-8 text"],
        ["<code>PathBuf</code> / <code>&Path</code>", "owned / borrowed", "a file path (an OS string with path methods)"],
        ["<code>OsString</code> / <code>&OsStr</code>", "owned / borrowed", "whatever the OS uses: filenames, env vars"],
        ["<code>CString</code> / <code>&CStr</code>", "owned / borrowed", "bytes ending in <code>\\0</code>, for talking to C ({{ch:unsafe-ffi}})"],
      ])}
      ${rs`
        let p = Path::new("/home/ferris/photo.final.png");
        p.file_name();        // Some("photo.final.png")
        p.file_stem();        // Some("photo.final")
        p.extension();        // Some("png")
        p.parent();           // Some("/home/ferris")
        p.with_extension("jpg");
        p.to_str();           // Option<&str>: None if it isn't valid UTF-8
        p.to_string_lossy();  // always works; odd bytes become �
        p.display();          // for printing in messages`}
    </div>

    <div class="block">
      <h3 class="block-title">🌱 Environment variables and running other programs</h3>
      <div class="grid g2">
        <div class="card"><h4>Env vars</h4>${rs`
          use std::env;

          let home = env::var("HOME");         // Result<String, VarError>
          let level = env::var("LOG_LEVEL")
              .unwrap_or_else(|_| "info".into());
          let raw = env::var_os("PATH");       // Option<OsString>
          let here = env::current_dir()?;`}<p>In the 2024 edition <code>env::set_var</code> is <code>unsafe</code>: another thread could be reading the environment at the same moment, and C libraries don't guard against that.</p></div>
        <div class="card"><h4>Running a program</h4>${rs`
          use std::process::Command;

          let out = Command::new("git")
              .args(["log", "--oneline", "-3"])
              .current_dir("my-repo")
              .output()?;                    // run, wait, capture
          if out.status.success() {
              print!("{}", String::from_utf8_lossy(&out.stdout));
          } else {
              eprintln!("git failed: {}", out.status);
          }`}<p><code>.status()</code> just runs it; <code>.spawn()</code> starts it in the background and lets you pipe data in and out. Arguments are passed directly, not through a shell, so there's no shell-injection risk.</p></div>
      </div>
    </div>

    <div class="block">
      <h3 class="block-title">🚦 stdout, stderr and exit codes</h3>
      ${flips([
        { e: "📣", t: "println! → stdout", c: "var(--n-green)", back: "<p>The <b>results</b>. This is what <code>|</code> pipes into the next program, or <code>&gt;</code> saves to a file.</p>" },
        { e: "🚨", t: "eprintln! → stderr", c: "var(--n-pink)", back: "<p><b>Errors, progress and logs.</b> Still shows in the terminal even when stdout is piped away, so messages don't pollute the data.</p>" },
        { e: "🔢", t: "exit codes", c: "var(--n-yellow)", back: "<p>0 = success, anything else = failure. Return <code>ExitCode</code> or <code>Result</code> from <code>main</code>. A <code>main</code> returning <code>Err</code> prints it and exits with 1.</p>" },
        { e: "⚡", t: "BufWriter for speed", c: "var(--n-blue)", back: "<p><code>println!</code> locks stdout on every call. Printing millions of lines? Lock once and wrap it: <code>BufWriter::new(io::stdout().lock())</code>, then <code>writeln!</code>.</p>" },
        { e: "🧵", t: "broken pipes", c: "var(--n-purple)", back: "<p><code>mytool | head -1</code> closes the pipe early, and <code>println!</code> then <b>panics</b>. <code>writeln!</code> returns the error instead, so you can stop quietly.</p>" },
        { e: "🛑", t: "process::exit", c: "var(--n-orange)", back: "<p>Stops <b>immediately</b>: destructors don't run, buffers may not flush. Prefer returning from <code>main</code>.</p>" },
      ])}
    </div>

    <div class="block">
      <h3 class="block-title">🦀 Putting it together: <code>crabgrep</code></h3>
      <p>A real tool: search for text in files (or stdin), optionally ignoring case, with proper errors and grep-style exit codes. <b>clap</b> turns a struct into a full argument parser, with <code>--help</code> generated from the doc comments.</p>
      ${code({ title: "Cargo.toml" })`
        [package]
        name = "crabgrep"
        version = "0.1.0"
        edition = "2024"

        [dependencies]
        anyhow = "1"
        clap = { version = "4", features = ["derive"] }`}
      ${code({ title: "src/main.rs" })`
        use std::fs::File;
        use std::io::{self, BufRead, BufReader, BufWriter, Write};
        use std::path::PathBuf;
        use std::process::ExitCode;

        use anyhow::{Context, Result};
        use clap::Parser;

        /// Search for text in files (or stdin) 🦀
        #[derive(Parser)]
        struct Args {
            /// The text to look for
            pattern: String,
            /// Files to search; reads stdin when none are given
            files: Vec<PathBuf>,
            /// Ignore upper/lower case
            #[arg(short, long)]
            ignore_case: bool,
        }

        fn search(reader: impl BufRead, name: &str, args: &Args, out: &mut impl Write) -> Result<usize> {
            let needle = if args.ignore_case { args.pattern.to_lowercase() } else { args.pattern.clone() };
            let mut hits = 0;
            for (n, line) in reader.lines().enumerate() {
                let line = line?;
                let hay = if args.ignore_case { line.to_lowercase() } else { line.clone() };
                if hay.contains(&needle) {
                    hits += 1;
                    writeln!(out, "{name}:{}: {line}", n + 1)?;
                }
            }
            Ok(hits)
        }

        fn run() -> Result<usize> {
            let args = Args::parse();                       // exits with a nice message on bad input
            let mut out = BufWriter::new(io::stdout().lock());
            let mut total = 0;
            if args.files.is_empty() {
                total += search(io::stdin().lock(), "stdin", &args, &mut out)?;
            }
            for path in &args.files {
                let file = File::open(path)
                    .with_context(|| format!("can't open {}", path.display()))?;
                total += search(BufReader::new(file), &path.display().to_string(), &args, &mut out)?;
            }
            out.flush()?;
            Ok(total)
        }

        fn main() -> ExitCode {
            match run() {
                Ok(0) => ExitCode::from(1),                 // like grep: 1 = nothing found
                Ok(_) => ExitCode::SUCCESS,
                Err(e) => {
                    eprintln!("crabgrep: {e:#}");           // {:#} shows the whole error chain
                    ExitCode::from(2)
                }
            }
        }`}
      ${sh`
        $ cargo run -q -- -i ferris notes.txt
        notes.txt:3: Ferris is the Rust mascot
        $ echo "hello rustacean" | cargo run -q -- rust
        stdin:1: hello rustacean
        $ cargo run -q -- crab missing.txt; echo "exit code: $?"
        crabgrep: can't open missing.txt: No such file or directory (os error 2)
        exit code: 2
        $ cargo run -q -- --help
        Search for text in files (or stdin) 🦀

        Usage: crabgrep [OPTIONS] <PATTERN> [FILES]...
        ...
        $ cargo build --release   # one small binary in target/release/crabgrep`}
      ${stepper({
        title: "What happens when you run crabgrep -i ferris notes.txt",
        code: `
          let args = Args::parse();
          let file = File::open(path)?;
          for (n, line) in reader.lines().enumerate() {
          if hay.contains(&needle) { writeln!(out, ...)?; }
          Ok(0) => ExitCode::from(1), Ok(_) => ExitCode::SUCCESS,
        `,
        steps: [
          { line: 1, note: "clap reads <code>env::args()</code> and fills the struct: <code>pattern = \"ferris\"</code>, <code>files = [\"notes.txt\"]</code>, <code>ignore_case = true</code>. A typo like <code>--ignor-case</code> prints a helpful error and exits with code 2, before your code runs." },
          { line: 2, note: "Open the file. If it's missing, <code>with_context</code> adds “can't open notes.txt” to the OS error and <code>?</code> returns early. Nothing panics." },
          { line: 3, note: "<code>BufReader</code> reads the file in big chunks and hands out one line at a time, so even a 10 GB log uses very little memory." },
          { line: 4, note: "Matching lines go into the <code>BufWriter</code>, which only talks to the terminal when its buffer fills (or at <code>flush</code>). Much faster than one write per line." },
          { line: 5, note: "Finally <code>main</code> turns the result into an exit code: 0 if something matched, 1 if nothing did, 2 on error. Scripts and CI can check <code>$?</code>. The file was closed automatically when its owner went out of scope." },
        ],
      })}
      ${table(["Crate", "Adds"], [
        ["<b>clap</b>", "argument parsing, <code>--help</code>, subcommands, shell completions"],
        ["<b>anyhow</b> / <b>thiserror</b>", "easy app errors with context / tidy library error types ({{ch:errors}})"],
        ["<b>indicatif</b>", "progress bars and spinners"],
        ["<b>owo-colors</b> / <b>anstyle</b>", "coloured output"],
        ["<b>dialoguer</b>", "interactive prompts: confirm, select, password"],
        ["<b>walkdir</b> / <b>ignore</b>", "walk folder trees (ignore respects <code>.gitignore</code>, like ripgrep)"],
        ["<b>serde</b> + <b>serde_json</b> / <b>toml</b>", "read and write config and data files"],
        ["<b>directories</b>", "the right config/cache folder on each OS"],
        ["<b>ratatui</b>", "full-screen terminal UIs (TUIs)"],
        ["<b>assert_cmd</b> + <b>predicates</b>", "test your CLI by actually running it"],
      ])}
    </div>

        <div class="block">
      <h3 class="block-title">⏰ Time and dates</h3>
      <div class="grid g2">
        <div class="card"><h4>⏱️ In the standard library</h4>${rs`
          use std::time::{Duration, Instant, SystemTime, UNIX_EPOCH};

          let start = Instant::now();
          do_work();
          println!("took {:?}", start.elapsed());     // e.g. took 12.3ms

          std::thread::sleep(Duration::from_millis(250));

          let secs = SystemTime::now()
              .duration_since(UNIX_EPOCH)?.as_secs(); // Unix timestamp`}<p><code>Instant</code> only goes forward: use it to <b>measure</b>. <code>SystemTime</code> is the wall clock and can jump when the clock is adjusted. The standard library has <b>no calendar</b>: no dates, months or time zones.</p></div>
        <div class="card"><h4>📅 Calendars and time zones: jiff or chrono</h4>${rs`
          use jiff::{ToSpan, Zoned};

          let now = Zoned::now();                     // in your time zone
          let later = now.checked_add(2.weeks())?;    // calendar-aware maths
          println!("{}", later.strftime("%A %-d %B %Y, %H:%M %Z"));

          let day: jiff::civil::Date = "2026-12-10".parse()?;
          let in_tokyo = now.in_tz("Asia/Tokyo")?;`}<p><b>jiff</b> (newer, by the author of ripgrep) gets time zones and daylight-saving right by default. <b>chrono</b> is the long-time favourite you'll see in most existing code; <b>time</b> is a lighter option.</p></div>
      </div>
    </div>

<div class="block">
      <h3 class="block-title">🎯 Check yourself</h3>
      ${quiz([
        { q: "What is <code>env::args().next()</code>?", opts: ["The first argument the user typed", "The program's own name/path"], ok: 1, why: "Item 0 is the program. User arguments start at index 1 (or call <code>.skip(1)</code>)." },
        { q: "Where should a progress message like “Scanning 1,000 files…” go?", opts: ["stdout (println!)", "stderr (eprintln!)"], ok: 1, why: "stdout is for results that may be piped somewhere. Chatter goes to stderr so it never mixes with the data." },
        { q: "Why does <code>Path::to_str()</code> return an <code>Option</code>?", opts: ["Paths might not exist", "A filename might not be valid UTF-8"], ok: 1, why: "It's about text encoding, not existence. Use <code>to_string_lossy()</code> for display." },
        { q: "How do you close a <code>File</code>?", opts: ["Call <code>file.close()</code>", "Let it go out of scope (or <code>drop(file)</code>)"], ok: 1, why: "RAII: <code>Drop</code> closes it. There is no <code>close</code> method to forget." },
      ])}
    </div>
    ${recap([
      "<code>std::env</code> (args, vars), <code>std::io</code> (stdin/stdout/stderr), <code>std::fs</code> (files), <code>std::path</code>, <code>std::process</code> (Command, ExitCode).",
      "I/O can fail, so it returns <code>io::Result</code>: use <code>?</code>, and add context with anyhow.",
      "<code>BufReader</code> for big inputs, <code>BufWriter</code> + <code>writeln!</code> for lots of output. Files close themselves on drop.",
      "Paths are <code>Path</code>/<code>PathBuf</code>; OS text is <code>OsStr</code>; C text is <code>CStr</code>. Not every filename is UTF-8.",
      "Results → stdout, messages → stderr, success → exit code 0. <b>clap</b> gives you a real CLI in a few lines.",
    ])}
    `,
  });

  /* ================= 34. Testing & tooling ================= */
  RS.add({
    id: "testing-tooling", part: "real", num: 34, level: 2, minutes: 16,
    title: "Testing, docs & tooling",
    tag: "Tests, docs, linting and formatting are built in. No setup, no arguments.",
    html: () => `
    <div class="split">
      <div>
        <p>Testing isn't an add-on in Rust. Write a function with <code>#[test]</code> and <code>cargo test</code> finds and runs it.</p>
        ${code({ title: "src/lib.rs" })`
          pub fn add(a: i32, b: i32) -> i32 { a + b }

          pub fn divide(a: i32, b: i32) -> i32 {
              if b == 0 { panic!("divide by zero"); }
              a / b
          }

          #[cfg(test)]                 // only compiled for "cargo test"
          mod tests {
              use super::*;            // see the parent module's items (even private ones)

              #[test]
              fn adds() {
                  assert_eq!(add(2, 2), 4);
              }

              #[test]
              #[should_panic(expected = "divide by zero")]
              fn refuses_zero() {
                  divide(1, 0);
              }

              #[test]
              fn returns_result() -> Result<(), String> {
                  if add(1, 1) == 2 { Ok(()) } else { Err("maths broke".into()) }
              }
          }`}
      </div>
      ${stage("tests", "The test lab: cargo test")}
    </div>
    ${sh`
      $ cargo test
      running 3 tests
      test tests::adds ... ok
      test tests::refuses_zero - should panic ... ok
      test tests::returns_result ... ok

      test result: ok. 3 passed; 0 failed; 0 ignored; finished in 0.00s

         Doc-tests mylib
      running 1 test
      test src/lib.rs - add (line 3) ... ok`}

    <div class="block">
      <h3 class="block-title">🧪 Three kinds of tests</h3>
      <div class="grid g3">
        <div class="card"><h4>🔬 Unit tests</h4><p>In a <code>#[cfg(test)] mod tests</code> next to the code. Can test private functions.</p></div>
        <div class="card"><h4>🔗 Integration tests</h4><p>Files in <code>tests/</code>. Each is a separate crate that uses your library like a stranger would: only the public API.</p></div>
        <div class="card"><h4>📖 Doc tests</h4><p>Code examples in <code>///</code> doc comments are <b>compiled and run</b>. Your docs can never go out of date!</p></div>
      </div>
      ${code({ title: "doc test" })`
        /// Adds two numbers.
        ///
        /// \`\`\`
        /// assert_eq!(mylib::add(2, 3), 5);
        /// \`\`\`
        pub fn add(a: i32, b: i32) -> i32 { a + b }`}
      ${table(["Assertion", "Checks"], [
        ["<code>assert!(cond, \"msg {x}\")</code>", "condition is true"],
        ["<code>assert_eq!(a, b)</code> / <code>assert_ne!</code>", "equal / not equal (prints both values on failure)"],
        ["<code>debug_assert!</code>", "only checked in debug builds"],
        ["<code>#[should_panic]</code>", "the test passes if it panics"],
        ["<code>#[ignore]</code>", "skip unless <code>cargo test -- --ignored</code>"],
      ])}
    </div>

    <div class="block">
      <h3 class="block-title">🧰 The everyday toolbox</h3>
      <div class="grid g4">
        <div class="card"><span class="e">💅</span><h4>rustfmt</h4><p><code>cargo fmt</code>. One official style. End of formatting debates.</p></div>
        <div class="card"><span class="e">📎</span><h4>clippy</h4><p><code>cargo clippy</code>. 750+ lints for bugs, style, performance, idioms.</p></div>
        <div class="card"><span class="e">🧠</span><h4>rust-analyzer</h4><p>IDE brain: types, completion, refactors, inline errors.</p></div>
        <div class="card"><span class="e">📚</span><h4>rustdoc</h4><p><code>cargo doc --open</code>. Every crate on crates.io gets docs at <b>docs.rs</b> automatically.</p></div>
        <div class="card"><span class="e">⏱️</span><h4>criterion / divan</h4><p>Statistically sound benchmarks in <code>benches/</code>.</p></div>
        <div class="card"><span class="e">🧬</span><h4>proptest / quickcheck</h4><p>Property tests: random inputs that try to break your code.</p></div>
        <div class="card"><span class="e">🎲</span><h4>cargo-fuzz</h4><p>Fuzzing with libFuzzer for parsers and anything taking untrusted input.</p></div>
        <div class="card"><span class="e">🔎</span><h4>Miri</h4><p>Detects undefined behaviour in unsafe code.</p></div>
        <div class="card"><span class="e">🛡️</span><h4>cargo-audit / cargo-deny</h4><p>Check dependencies against the RustSec advisory database, licences, duplicates.</p></div>
        <div class="card"><span class="e">🏃</span><h4>cargo-nextest</h4><p>A faster, nicer test runner for big projects.</p></div>
        <div class="card"><span class="e">📸</span><h4>insta</h4><p>Snapshot tests: compare output with a saved “golden” file.</p></div>
        <div class="card"><span class="e">🔥</span><h4>cargo-flamegraph</h4><p>See where your program spends its time.</p></div>
      </div>
    </div>

    <div class="block">
      <h3 class="block-title">🤖 A typical CI pipeline</h3>
      ${code({ title: ".github/workflows/ci.yml (the steps)" })`
        # 1. cargo fmt --check                 → formatted?
        # 2. cargo clippy -- -D warnings       → no lint warnings
        # 3. cargo test --all-features         → tests pass
        # 4. cargo doc --no-deps               → docs build
        # 5. cargo audit / cargo deny check    → no known-vulnerable or banned deps
        # 6. cargo build --release             → ship it`}
    </div>
    <div class="block">
      <h3 class="block-title">🐞 Debugging and profiling</h3>
      <div class="grid g2">
        <div class="card"><h4>🔎 Finding bugs</h4>${sh`
          # print a value and keep going
          #   let total = dbg!(a + b);   → [src/main.rs:4:17] a + b = 7
          $ RUST_BACKTRACE=1 cargo run     # full call stack on panic
          $ rust-lldb target/debug/app     # or rust-gdb: debuggers with Rust pretty-printing
          (lldb) b main.rs:12
          (lldb) run
          (lldb) p my_vec`}<p>In an editor: <b>VS Code + CodeLLDB</b> or <b>RustRover</b> give breakpoints, stepping and variable views. <b>tokio-console</b> shows live async tasks.</p></div>
        <div class="card"><h4>🔥 Finding slow spots</h4>${sh`
          # keep symbols in release builds (Cargo.toml):
          #   [profile.release]
          #   debug = true
          $ cargo install flamegraph
          $ cargo flamegraph --bin app     # flame graph SVG of where time goes
          $ samply record ./target/release/app   # profiler in the browser
          $ cargo bloat --release          # what makes the binary big?`}<p>Always profile <b>release</b> builds: debug builds can be 10-100× slower and point you at the wrong place. Measure before and after with <b>criterion</b>.</p></div>
      </div>
    </div>
    <div class="block">
      <h3 class="block-title">🔬 Testing superpowers: mocks, fuzzing, every thread order, proofs</h3>
      ${table(["Tool", "Finds", "How it works"], [
        ["<b>proptest</b> / <b>quickcheck</b>", "edge cases you didn't think of", "generates hundreds of random inputs, then shrinks a failure to the smallest example"],
        ["<b>mockall</b>", "lets you test code that talks to clocks, networks, databases", "generates a fake (mock) version of a trait"],
        ["<b>cargo fuzz</b>", "crashes and panics on weird input", "libFuzzer mutates bytes for hours, guided by which code paths they reach"],
        ["<b>loom</b>", "rare race conditions in lock-free code", "runs a concurrent test under <b>every possible</b> thread interleaving"],
        ["<b>Miri</b>", "undefined behaviour in unsafe code", "an interpreter that checks every memory access"],
        ["<b>Kani</b>", "proof that an assertion can never fail", "a model checker: reasons about <b>all</b> inputs at once, not samples"],
      ])}
      ${tabs([
        { label: "mockall", html: rs`
          #[cfg_attr(test, mockall::automock)]
          trait Clock { fn hour(&self) -> u32; }

          fn greeting(c: &dyn Clock) -> &'static str {
              if c.hour() < 12 { "good morning" } else { "good afternoon" }
          }

          #[test]
          fn says_morning_at_nine() {
              let mut clock = MockClock::new();          // generated by automock
              clock.expect_hour().return_const(9u32);
              assert_eq!(greeting(&clock), "good morning");
          }` },
        { label: "cargo fuzz", html: rs`
          // $ cargo install cargo-fuzz && cargo fuzz init
          // fuzz/fuzz_targets/parse.rs, run with: cargo +nightly fuzz run parse
          #![no_main]
          use libfuzzer_sys::fuzz_target;

          fuzz_target!(|data: &[u8]| {
              if let Ok(text) = std::str::from_utf8(data) {
                  let _ = my_crate::parse(text);   // must never panic, hang or crash
              }
          });` },
        { label: "loom", html: rs`
          use loom::sync::Arc;
          use loom::sync::atomic::{AtomicUsize, Ordering::SeqCst};

          #[test]
          fn two_increments_always_make_two() {
              loom::model(|| {                     // body runs once per possible interleaving
                  let n = Arc::new(AtomicUsize::new(0));
                  let n2 = n.clone();
                  let t = loom::thread::spawn(move || { n2.fetch_add(1, SeqCst); });
                  n.fetch_add(1, SeqCst);
                  t.join().unwrap();
                  assert_eq!(n.load(SeqCst), 2);
              });
          }` },
        { label: "Kani", html: rs`
          #[cfg(kani)]
          #[kani::proof]
          fn midpoint_stays_between() {
              let a: u32 = kani::any();            // "any u32 at all"
              let b: u32 = kani::any();
              kani::assume(a <= b);
              let m = a + (b - a) / 2;             // no overflow, unlike (a + b) / 2
              assert!(a <= m && m <= b);           // proven for all 2^64 pairs
          }` + "<p>Run with <code>cargo kani</code>. AWS uses it to verify parts of Firecracker and s2n-quic, and there's an effort to verify the standard library itself.</p>" },
      ])}
    </div>
    ${recap([
      "<code>#[test]</code> + <code>cargo test</code>: unit tests (same file), integration tests (<code>tests/</code>), doc tests (examples in docs).",
      "<code>assert!</code>, <code>assert_eq!</code>, <code>#[should_panic]</code>, tests returning <code>Result</code>.",
      "fmt, clippy, rust-analyzer, rustdoc/docs.rs, criterion, proptest, fuzzing, Miri, cargo-audit/deny.",
    ])}
    `,
  });

  /* ================= 35. Rust + WebAssembly ================= */
  RS.add({
    id: "wasm", part: "real", num: 35, level: 3, minutes: 16,
    title: "Rust + WebAssembly",
    tag: "Run Rust at near-native speed inside the browser, at the edge, and in plugins.",
    html: () => `
    <div class="split rev">
      ${stage("wasm", "Rust → .wasm → the browser")}
      <div>
        <p><b>WebAssembly</b> (wasm) is a compact binary format that browsers (and many other hosts) can run safely, at close to native speed. Rust is one of the best languages for it: <b>no garbage collector to ship</b>, tiny output, and first-class tooling.</p>
        ${eli5(`<p>The browser speaks JavaScript. WebAssembly is a <b>universal toy-block language</b> every browser also understands. Rust can be <b>packed into those blocks</b>, so your fast Rust code can run inside a web page, next to JavaScript, in a safe sandbox.</p>`, "🧩")}
        <p class="muted">Want the full story of wasm itself? The <a href="../wasm/index.html">Wasm Sketchbook</a> on this shelf covers it.</p>
      </div>
    </div>

    <div class="block">
      <h3 class="block-title">🛠️ From Rust to a web page</h3>
      <div class="grid g2">
        ${code({ title: "src/lib.rs" })`
          use wasm_bindgen::prelude::*;

          #[wasm_bindgen]
          pub fn greet(name: &str) -> String {
              format!("Hello from Rust, {name}! 🦀")
          }

          #[wasm_bindgen]
          pub fn fib(n: u32) -> u64 {
              let (mut a, mut b) = (0u64, 1u64);
              for _ in 0..n { (a, b) = (b, a + b); }
              a
          }`}
        ${code({ title: "index.js" })`
          import init, { greet, fib } from "./pkg/hello_wasm.js";

          await init();                       // load the .wasm file
          console.log(greet("web"));          // "Hello from Rust, web! 🦀"
          console.log(fib(80));               // 23416728348467685n`}
      </div>
      ${sh`
        $ rustup target add wasm32-unknown-unknown
        $ cargo install wasm-pack
        $ wasm-pack build --target web       # → pkg/ with .wasm + JS glue + TypeScript types`}
      ${code({ title: "Cargo.toml" })`
        [lib]
        crate-type = ["cdylib"]       # produce a .wasm library

        [dependencies]
        wasm-bindgen = "0.2"`}
    </div>

    <div class="block">
      <h3 class="block-title">🗺️ The Rust + wasm map</h3>
      <div class="grid g3">
        <div class="card"><h4>🔗 wasm-bindgen</h4><p>Passes strings, objects, closures and promises between Rust and JS. <b>js-sys</b> (JS built-ins) and <b>web-sys</b> (DOM, canvas, WebGL, fetch) wrap browser APIs.</p></div>
        <div class="card"><h4>📦 wasm-pack / trunk</h4><p>wasm-pack makes npm-ready packages; trunk builds and serves whole Rust web apps.</p></div>
        <div class="card"><h4>🖼️ Frontend frameworks</h4><p><b>Leptos</b>, <b>Yew</b>, <b>Dioxus</b>, <b>Sycamore</b>: write the whole UI in Rust (React-like components, signals).</p></div>
        <div class="card"><h4>🖥️ WASI</h4><p><code>wasm32-wasip2</code>: wasm outside the browser with files, clocks, sockets. Runs in Wasmtime, WasmEdge.</p></div>
        <div class="card"><h4>☁️ Edge &amp; serverless</h4><p>Cloudflare Workers, Fastly Compute, Fermyon Spin run Rust-compiled wasm close to users, starting in microseconds.</p></div>
        <div class="card"><h4>🔌 Plugins</h4><p>Safe sandboxed plugins: Zed editor, Envoy proxy filters, Shopify Functions, game mods. The component model lets languages mix.</p></div>
      </div>
    </div>

    <div class="block">
      <h3 class="block-title">🎯 When does Rust + wasm make sense?</h3>
      ${table(["Great fit ✅", "Probably not ❌"], [
        ["Heavy computation in the browser: image/video/audio editing, compression, physics, CAD", "Simple forms and DOM updates (JS is fine and smaller)"],
        ["Reusing one Rust core on server, desktop, mobile and web", "When bundle size is critical and the work is tiny"],
        ["Games and emulators", "Code that mostly calls browser APIs (each JS↔wasm call has a small cost)"],
        ["Crypto, parsers, data tools (Figma, 1Password and Shopify use wasm in production)", ""],
      ])}
      <div class="note green"><h4>📏 Keep it small</h4><p><code>opt-level = "z"</code>, <code>lto = true</code>, <code>wasm-opt -Oz</code>, avoid pulling in heavy formatting code, and prefer passing big chunks of data rather than many tiny calls across the boundary.</p></div>
    </div>
    ${recap([
      "Rust compiles to wasm (<code>wasm32-unknown-unknown</code>, <code>wasm32-wasip2</code>) with no GC to ship.",
      "<b>wasm-bindgen</b> + <b>wasm-pack</b> connect Rust and JavaScript; js-sys/web-sys wrap browser APIs.",
      "Full-Rust frontends: Leptos, Yew, Dioxus. Outside the browser: WASI, edge platforms, plugins.",
      "Best for compute-heavy work and shared cores; keep binaries small.",
    ])}
    `,
  });

  /* ================= 36. Systems & high performance ================= */
  RS.add({
    id: "systems", part: "real", num: 36, level: 3, minutes: 18,
    title: "Rust in high-performance systems",
    tag: "Kernels, browsers, databases, game engines, network proxies and tiny chips.",
    html: () => `
    <div class="split">
      <div>
        <p>“Systems programming” means writing the software other software stands on: operating systems, browsers, databases, networks, embedded firmware. For decades that meant C and C++. Rust is now a serious third option, and in many new projects the first choice.</p>
        <p>Tap the buildings in the 3D city to visit each area. 👉</p>
      </div>
      ${stage("city", "Rust city: tap a building", "↔ drag · tap buildings")}
    </div>

    <div class="block">
      <h3 class="block-title">🏙️ Where Rust runs today</h3>
      <div class="grid g2">
        <div class="card"><span class="e">🐧</span><h4>Operating systems</h4><p><b>Linux</b> accepts Rust drivers (since 6.1), including GPU drivers like Nova for NVIDIA and Apple Silicon graphics in Asahi Linux. <b>Windows</b> has Rust in its kernel and DirectWrite. <b>Android</b>'s new native code is increasingly Rust, and Google reports memory-safety bugs falling sharply as a result. Whole OSes too: Redox, Theseus, Hubris.</p></div>
        <div class="card"><span class="e">🌐</span><h4>Browsers</h4><p><b>Firefox</b>: the Stylo CSS engine and WebRender graphics. <b>Chrome</b> now accepts Rust and uses it for font and image parsing. New engines like Servo are Rust from scratch.</p></div>
        <div class="card"><span class="e">🗄️</span><h4>Databases &amp; data</h4><p>TiKV, Neon, Materialize, SurrealDB, Qdrant, LanceDB, InfluxDB 3 (DataFusion + Arrow), Polars data frames. Predictable latency without GC pauses matters here.</p></div>
        <div class="card"><span class="e">🛰️</span><h4>Networking</h4><p><b>Cloudflare</b> replaced Nginx with Pingora (Rust), serving a big slice of all web traffic. Linkerd's proxy, AWS's network services, QUIC libraries like quinn.</p></div>
        <div class="card"><span class="e">🎮</span><h4>Games &amp; graphics</h4><p><b>Bevy</b> (data-driven ECS engine), wgpu (the WebGPU implementation in Firefox and Deno), Fyrox, game servers and tooling at studios.</p></div>
        <div class="card"><span class="e">🤖</span><h4>Embedded &amp; IoT</h4><p>No OS, no heap: <code>#![no_std]</code>. <b>embedded-hal</b> traits, <b>Embassy</b> async on microcontrollers, RTIC. Runs on ARM Cortex-M, RISC-V, ESP32. Automotive (Ferrocene is a safety-qualified Rust toolchain).</p></div>
        <div class="card"><span class="e">⌨️</span><h4>Developer tools</h4><p>ripgrep, fd, bat, eza, zoxide, starship, uv &amp; ruff (Python), Biome, SWC, Rspack, Turbopack (JavaScript), Deno, Zed editor, Helix.</p></div>
        <div class="card"><span class="e">🔐</span><h4>Security &amp; crypto</h4><p>rustls (TLS used in production by many companies), sudo-rs, ntpd-rs, 1Password's core, Signal's protocol library, many blockchains (Solana, Polkadot).</p></div>
      </div>
    </div>

    <div class="block">
      <h3 class="block-title">🤖 A taste of no_std embedded Rust</h3>
      ${code({ title: "src/main.rs (microcontroller)" })`
        #![no_std]                      // no standard library: no OS, no heap by default
        #![no_main]                     // no normal main; the chip's reset handler starts us

        use embassy_executor::Spawner;
        use embassy_time::Timer;
        use panic_halt as _;            // on panic: just stop

        #[embassy_executor::main]
        async fn main(_spawner: Spawner) {
            let p = embassy_rp::init(Default::default());     // a Raspberry Pi Pico
            let mut led = embassy_rp::gpio::Output::new(p.PIN_25, embassy_rp::gpio::Level::Low);
            loop {
                led.toggle();                                 // blink! 💡
                Timer::after_millis(500).await;               // async on a chip, no OS
            }
        }`}
      <p><code>core</code> (always available) has Option, Result, iterators, slices, traits. <code>alloc</code> adds Vec/String/Box if you provide an allocator. <code>std</code> adds files, threads, networking.</p>
    </div>

    <div class="block">
      <h3 class="block-title">🏎️ HPC &amp; data-crunching tricks</h3>
      <div class="grid g3">
        <div class="card"><h4>🧵 rayon</h4><p><code>.par_iter()</code> data parallelism across all cores, race-free by construction.</p></div>
        <div class="card"><h4>🧮 SIMD</h4><p>Auto-vectorised loops, <code>std::arch</code> intrinsics, and portable <code>std::simd</code> (nightly) for 4-16 numbers per instruction.</p></div>
        <div class="card"><h4>🎯 Cache-friendly layout</h4><p>Struct-of-arrays, <code>Vec</code> of plain structs, arenas, no hidden boxing.</p></div>
        <div class="card"><h4>🚀 io_uring &amp; zero-copy</h4><p>tokio-uring, glommio, monoio for thread-per-core servers; <code>bytes</code> for zero-copy buffers.</p></div>
        <div class="card"><h4>🎮 GPU</h4><p>wgpu compute shaders, CUDA via cudarc; rust-gpu writes shaders in Rust.</p></div>
        <div class="card"><h4>🤖 ML inference</h4><p>Hugging Face candle, burn, tokenizers; ort for ONNX models; fast and easy to deploy without Python.</p></div>
      </div>
    </div>
    <div class="block">
      <h3 class="block-title">🖥️ Desktop and GUI apps</h3>
      ${flips([
        { e: "🎨", t: "egui", c: "var(--n-yellow)", back: "<p><b>Immediate mode</b>: redraw the UI from your state every frame. Very quick to build tools, debug panels and editors. Runs native and in the browser (wasm).</p>" },
        { e: "🧊", t: "iced", c: "var(--n-blue)", back: "<p>Elm-style: state → view → messages → update. Used by System76's <b>COSMIC</b> desktop.</p>" },
        { e: "🪟", t: "Slint", c: "var(--n-green)", back: "<p>A small declarative UI language with a Rust backend. Popular for <b>embedded</b> screens (cars, appliances) and desktop.</p>" },
        { e: "🌐", t: "Tauri", c: "var(--n-pink)", back: "<p>Web front end (HTML/JS/any framework) + Rust back end, using the OS's own web view. Apps are a few MB instead of Electron's 100+.</p>" },
        { e: "⚛️", t: "Dioxus", c: "var(--n-purple)", back: "<p>React-like components in Rust, targeting desktop, web, mobile and server rendering from one codebase.</p>" },
        { e: "🐧", t: "gtk-rs & more", c: "var(--n-orange)", back: "<p>Bindings to GTK and Qt, plus <b>Zed</b>'s GPU-drawn GPUI. The Zed editor itself is a big, fast Rust GUI.</p>" },
      ])}
    </div>
    ${recap([
      "Rust runs in kernels (Linux, Windows, Android), browsers (Firefox, Chrome), databases, proxies (Pingora), games (Bevy), and microcontrollers.",
      "<code>#![no_std]</code> + <code>core</code> (+ <code>alloc</code>) for bare metal; Embassy brings async to chips.",
      "Performance tools: rayon, SIMD, cache-friendly layouts, io_uring, GPUs, ML inference crates.",
    ])}
    `,
  });

  /* ================= 37. Rust in production ================= */
  RS.add({
    id: "production", part: "real", num: 37, level: 3, minutes: 22,
    title: "Rust in production",
    tag: "Web services, the tokio stack, deploying a single binary, and stories from real companies.",
    html: () => `
    <div class="split rev">
      ${stage("prod", "Requests flowing through a Rust service")}
      <div>
        <p>Thousands of companies run Rust in production. The most common use: <b>backend services</b> where speed, low memory and reliability save money and pager alerts.</p>
        ${eli5(`<p>A restaurant 🍽️ that never drops a plate, needs half the kitchen staff, and never has to stop cooking to tidy up. Customers (requests) get served fast, all night long.</p>`, "🍽️")}
      </div>
    </div>

    <div class="block">
      <h3 class="block-title">🌐 A small but real web API (axum)</h3>
      ${code({ title: "src/main.rs" })`
        use axum::{extract::{Path, State}, http::StatusCode, routing::get, Json, Router};
        use serde::{Deserialize, Serialize};
        use std::sync::Arc;
        use tokio::sync::RwLock;

        #[derive(Clone, Serialize, Deserialize)]
        struct Crab { id: u32, name: String }

        type Db = Arc<RwLock<Vec<Crab>>>;                    // shared state

        async fn list(State(db): State<Db>) -> Json<Vec<Crab>> {
            Json(db.read().await.clone())
        }

        async fn get_one(State(db): State<Db>, Path(id): Path<u32>) -> Result<Json<Crab>, StatusCode> {
            db.read().await.iter().find(|c| c.id == id).cloned()
                .map(Json)
                .ok_or(StatusCode::NOT_FOUND)                  // missing → 404
        }

        #[tokio::main]
        async fn main() {
            tracing_subscriber::fmt::init();                   // structured logs
            let db: Db = Arc::new(RwLock::new(vec![Crab { id: 1, name: "Ferris".into() }]));
            let app = Router::new()
                .route("/crabs", get(list))
                .route("/crabs/{id}", get(get_one))
                .with_state(db);
            let listener = tokio::net::TcpListener::bind("0.0.0.0:3000").await.unwrap();
            axum::serve(listener, app).await.unwrap();
        }`}
      ${sh`
        $ curl localhost:3000/crabs/1
        {"id":1,"name":"Ferris"}`}
    </div>

    <div class="block">
      <h3 class="block-title">🧱 The production toolbox</h3>
      ${table(["Need", "Popular crates"], [
        ["Async runtime", "<b>tokio</b> (the standard), smol"],
        ["Web frameworks", "<b>axum</b>, actix-web, rocket, poem, loco"],
        ["HTTP plumbing / middleware", "hyper, tower, tower-http (timeouts, CORS, compression, tracing)"],
        ["gRPC", "tonic (+ prost for protobuf)"],
        ["Serialisation", "<b>serde</b> + serde_json / toml / yaml, bincode, rkyv (zero-copy)"],
        ["Databases", "sqlx (compile-time checked SQL), diesel, sea-orm; redis, mongodb drivers"],
        ["HTTP client", "reqwest"],
        ["Logs, metrics, traces", "<b>tracing</b>, tracing-subscriber, OpenTelemetry, metrics, prometheus"],
        ["Config & CLI", "figment / config, <b>clap</b> (argument parsing), dotenvy"],
        ["Errors", "thiserror, anyhow, color-eyre"],
        ["Auth & crypto", "rustls, jsonwebtoken, argon2, ring / aws-lc-rs"],
      ])}
    </div>

    <div class="block">
      <h3 class="block-title">🚢 Shipping it: one tiny binary</h3>
      <div class="grid g2">
        ${code({ title: "Dockerfile (multi-stage)" })`
          FROM rust:1 AS build
          WORKDIR /app
          COPY . .
          RUN cargo build --release

          FROM gcr.io/distroless/cc        # or "scratch" with a musl static build
          COPY --from=build /app/target/release/api /api
          EXPOSE 3000
          CMD ["/api"]`}
        <div>
          <ul>
            <li>📦 The output is <b>one self-contained binary</b>: no runtime to install. Images of 10-30 MB are normal.</li>
            <li>🧊 <b>Static linking</b> with <code>x86_64-unknown-linux-musl</code> runs on any Linux, even <code>FROM scratch</code>.</li>
            <li>🌍 <b>Cross-compile</b> for ARM servers, Raspberry Pi, Windows, macOS with <code>cross</code> or <code>cargo-zigbuild</code>.</li>
            <li>⚡ Starts in <b>milliseconds</b>: great for autoscaling and serverless (AWS Lambda has a Rust runtime).</li>
            <li>🛑 Handle <b>graceful shutdown</b> (<code>tokio::signal</code>) so in-flight requests finish.</li>
          </ul>
        </div>
      </div>
    </div>

    <div class="block">
      <h3 class="block-title">📰 Real production stories</h3>
      <div class="grid g3">
        <div class="note"><h4>💬 Discord</h4><p>Rewrote its “Read States” service from Go to Rust. The Go version had latency spikes every couple of minutes from GC; the Rust version removed the spikes and was faster on average.</p></div>
        <div class="note pink"><h4>☁️ AWS</h4><p><b>Firecracker</b>, the micro-VM behind Lambda and Fargate, is Rust. So are parts of S3, EC2, CloudFront and the Bottlerocket OS.</p></div>
        <div class="note blue"><h4>🛰️ Cloudflare</h4><p><b>Pingora</b> (Rust) replaced Nginx in its edge, handling a huge share of internet traffic with less CPU and memory.</p></div>
        <div class="note green"><h4>🪟 Microsoft</h4><p>Rust in the Windows kernel and Azure; it has said that around 70% of its security fixes were memory-safety bugs, a big reason for the move.</p></div>
        <div class="note purple"><h4>🤖 Google</h4><p>Android's Bluetooth stack, keystore and more in Rust. As the share of new memory-safe code grew, Android's memory-safety vulnerabilities fell dramatically.</p></div>
        <div class="note orange"><h4>📦 Dropbox, npm, Figma, Meta…</h4><p>Dropbox's sync engine, npm's authorization service, Figma's multiplayer server, Meta's source control tooling: all Rust.</p></div>
      </div>
    </div>

    <div class="block">
      <h3 class="block-title">🧭 Bringing Rust into a company</h3>
      ${checklist("adopt", [
        "Start with one small, self-contained service or CLI tool, not a rewrite of everything",
        "Pick a hot spot: a slow, memory-hungry or crash-prone component",
        "Or call Rust from existing code (PyO3, napi-rs, FFI) for one hot function",
        "Set up CI with fmt, clippy, tests and cargo-audit from day one",
        "Write team guidelines: error handling (thiserror/anyhow), logging (tracing), async runtime (tokio)",
        "Budget time for learning: pair programming and code review help ownership click",
        "Measure before/after: latency, memory, cost, incidents",
      ])}
    </div>
    ${recap([
      "Backends: tokio + axum/actix + serde + sqlx + tracing is the common stack.",
      "Ship a single static binary in a tiny container; cross-compile easily; fast cold starts.",
      "Real wins: Discord, AWS Firecracker, Cloudflare Pingora, Microsoft, Google Android, Dropbox, Figma.",
      "Adopt gradually: one service or one hot function first, measure the results.",
    ])}
    `,
  });
})();
