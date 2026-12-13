/* Part 5 · Taking things apart (for good) */
(function () {
  const { stage, eli5, comic, flow, seq, flips, tabs, term, steps, table, bars, dodont, stepper, quiz, recap, lab, deeper, sketch, B, N, notes } = SK;

  SK.add({ id: "reverse", part: "reverse", level: 3, minutes: 22, title: "Reverse engineering", tag: "Unbaking the cake: how to understand a thing without its recipe.", html: () => `
    ${eli5("<p>You get a toy robot and wonder: <b>how does it know when to turn round?</b> There are no instructions. So you watch it, listen to it, open the back, follow the wires and draw a plan. That's <b>reverse engineering</b>: from the finished thing back to the idea.</p>")}
    ${stage("reverse", "unfolding the toy robot")}
    ${B("🎯 Who does that, and why?", flips([{ e: "🦠", t: "Malware analysts", s: "what does it do?", c: "var(--n-red)", back: "<p>Take a virus apart in a glass box to stop it. In 2017 one researcher found a strange web address inside WannaCry, registered it, and the worm stopped.</p>" }, { e: "🕳️", t: "Bug hunters", s: "where's the hole?", c: "var(--n-pink)", back: "<p>Look for holes in programs whose source nobody publishes, so they get fixed.</p>" }, { e: "🔌", t: "Compatibility", s: "make things talk", c: "var(--n-blue)", back: "<p>Samba learned to speak Windows file sharing by listening to it. Open drivers for old printers come from the same craft.</p>" }, { e: "🏺", t: "Archaeologists", s: "the source is lost", c: "var(--n-yellow)", back: "<p>A 30-year-old machine in the factory. The company is gone, the program must live on.</p>" }, { e: "🕹️", t: "Game preservers", s: "keep it alive", c: "var(--n-green)", back: "<p>Fans rebuilt classic console games line by line, so they run on modern computers.</p>" }, { e: "🩹", t: "Patch readers", s: "what changed?", c: "var(--n-purple)", back: "<p><b>Patch diffing:</b> compare before and after an update, and you see the hole. Rocky does it too. That's why you should update <b>quickly</b>.</p>" }]))}
    ${N("orange", "⚖️ Is it allowed?", "<p>Often yes, but it depends on country, contract and purpose. In the EU, for example, decompiling for <b>interoperability</b> is allowed under conditions; the US has exceptions for security research. Copying, breaking copy protection or attacking other people's systems isn't. <b>Golden rule:</b> practise on your own things, on <b>crackmes</b> and CTF puzzles made for it. At work, ask the lawyer. (This is not legal advice.)</p>")}
    ${B("🎂 What gets lost in baking", `${flow([{ e: "📝", t: "Source code", s: "names, comments, ideas", c: "var(--n-yellow)" }, { e: "⚙️", t: "Compiler", s: "mixes, shortens, throws names away", c: "var(--n-orange)" }, { e: "🧱", t: "Machine code", s: "48 83 ec 18 …", c: "var(--n-pink)" }, { e: "🔍", t: "Disassembler", s: "bytes → instructions, exact", c: "var(--n-blue)" }, { e: "🧩", t: "Decompiler", s: "instructions → C-like, a guess", c: "var(--n-green)" }])}
    ${tabs([{ label: "1 · What was written", html: c`
      // 10% off for members who buy more than 3 cookies
      int total_price(int count, int price, bool member) {
          int total = count * price;
          if (member && count > 3)
              total = total * 90 / 100;
          return total;
      }
      ` }, { label: "2 · What the CPU gets", html: asm`
      imul  esi, edi            ; price * count
      mov   eax, esi
      test  dl, dl              ; member?
      je    done
      cmp   edi, 3
      jle   done
      imul  eax, esi, 90
      cdq
      mov   ecx, 100
      idiv  ecx                 ; / 100
      done:
      ret
      ` }, { label: "3 · What the decompiler gives you", html: c`
      int FUN_00101149(int param_1, int param_2, char param_3) {
          int iVar1;
          iVar1 = param_2 * param_1;
          if ((param_3 != '\0') && (3 < param_1)) {
              iVar1 = (iVar1 * 0x5a) / 100;
          }
          return iVar1;
      }
      ` }, { label: "4 · After your work", html: c`
      // you renamed things, and suddenly you can read it
      int price_with_discount(int count, int price, char is_member) {
          int total = price * count;
          if (is_member && count > 3)
              total = total * 90 / 100;   // 0x5a = 90 → 10% off
          return total;
      }
      ` }])}<p>Names and comments are gone for good; the <b>logic</b> is all there. Reverse engineering is mostly <b>giving good names again</b>. And it depends on the language: Java, C# and Android apps come back almost perfectly; C, C++, Rust and Go are harder.</p>`)}
    ${B("🔬 Two ways to look", `<div class="vs"><div class="card"><h4>🧊 Static: look, don't run</h4><p>Read it like a frozen clockwork.</p><ul><li>sees <b>all</b> paths, even rare ones</li><li>safe with malware</li><li>hard when it's scrambled</li></ul><p><b>Tools:</b> file, strings, Ghidra, IDA, Binary Ninja, radare2</p></div><div class="mid">+</div><div class="card"><h4>🏃 Dynamic: run and watch</h4><p>Wind it up and see what moves.</p><ul><li>sees the <b>real</b> values</li><li>sees only what happens today</li><li>only in a sealed-off lab!</li></ul><p><b>Tools:</b> gdb, x64dbg, strace, Wireshark, Frida</p></div></div><p>Good reversers switch back and forth: guess while reading, check while running.</p>`)}
    ${B("🪜 The method: from outside to inside", steps(["<b>Ask one question.</b> Not \"what does it all do?\" but \"where does it check the password?\" Otherwise you'll drown.", "<b>Look from outside.</b> Which file type? Which size? Signed? Packed?", "<b>Collect clues.</b> Texts, names of imported functions, icons, web addresses.", "<b>Watch it.</b> Which files does it open, whom does it call?", "<b>Find the spot.</b> Who uses the text \"Wrong password\"? (a <b>cross-reference</b>)", "<b>Read and rename.</b> Every understood function gets a name. Like a jigsaw: edges first.", "<b>Check your theory</b> with the debugger or a small program of your own.", "<b>Write it down.</b> Otherwise you'll start again next week."]))}
    ${lab("crackme", "Crack your first program", "Use the five tools, find the secret word. Everything you need is on the screen.")}
    ${B("🧰 The toolbox", table(["Tool", "What it does", "Free?"], [["<code>file</code>, <code>strings</code>, <code>xxd</code>", "type, texts, raw bytes. Always start here", { t: "yes, on every Linux/Mac", c: "yes" }], ["<b>Ghidra</b>", "disassembler + decompiler, made by the NSA", { t: "yes, open source", c: "yes" }], ["<b>IDA</b>, <b>Binary Ninja</b>", "the professional classics", { t: "limited free versions", c: "mid" }], ["<b>gdb</b> (+ pwndbg), <b>x64dbg</b>", "debuggers: stop, look, go on", { t: "yes", c: "yes" }], ["<b>strace</b>, <b>Process Monitor</b>", "watch talking to the operating system", { t: "yes", c: "yes" }], ["<b>Wireshark</b>, <b>mitmproxy</b>", "listen in on the network", { t: "yes", c: "yes" }], ["<b>Frida</b>", "hang little scripts onto a running program", { t: "yes", c: "yes" }], ["<b>jadx</b>, <b>ILSpy</b>", "Android / .NET back to readable code", { t: "yes", c: "yes" }], ["<b>binwalk</b>", "unpack firmware of routers & cameras", { t: "yes", c: "yes" }]]))}
    ${B("🪄 Files have a secret handshake", `<p>The first bytes of a file tell what it really is, no matter what it's called:</p>${table(["First bytes", "As text", "It is…"], [["<code>7f 45 4c 46</code>", "<code>.ELF</code>", "a Linux program"], ["<code>4d 5a</code>", "<code>MZ</code>", "a Windows program (initials of its inventor, Mark Zbikowski)"], ["<code>cf fa ed fe</code>", "", "a Mac program (Mach-O)"], ["<code>50 4b 03 04</code>", "<code>PK</code>", "a zip. And so are .docx, .apk and .jar!"], ["<code>89 50 4e 47</code>", "<code>.PNG</code>", "a picture"], ["<code>25 50 44 46</code>", "<code>%PDF</code>", "a PDF"]])}${sh`
      $ file holiday.jpg
      holiday.jpg: PE32+ executable (GUI) x86-64, for MS Windows    # 🦝 aha!
      `}`)}
    ${quiz([{ q: "Why can't you get the original source back exactly?", opts: ["It's encrypted", "Names, comments and structure were thrown away when compiling"], ok: 1, why: "The logic remains. The names you must invent." }, { q: "You have suspected malware. What first?", opts: ["Double-click and see", "Static look + sandbox in a separate lab", "Mail it to a colleague"], ok: 1, why: "Never run it on a normal computer." }, { q: "Where do you start in a big unknown program?", opts: ["At the first byte", "With one question and the texts in the program"], ok: 1, why: "\"Wrong password\" leads you directly to the check." }])}
    ${recap(["Reverse engineering = from the finished thing back to the idea. Used mostly by defenders.", "Compiling loses names, not logic. Decompilers give a good guess.", "Static shows everything that's possible; dynamic shows what really happens.", "Ask one question, start with strings, rename, check, write down.", "Only on things you may take apart."])}
  ` });

  SK.add({ id: "reverse2", part: "reverse", level: 4, minutes: 24, title: "Reading machine code", tag: "Registers, jumps, debuggers, and looking a virus in the eye.", html: () => `
    ${eli5("<p>Deep down, a computer is a very fast, very stupid cook. It knows only tiny steps: <b>\"take the number. Add one. Is it 10? If not, go back to step 2.\"</b> Assembly language is that recipe in writing. If you can read ten words of it, you can read almost everything.</p>")}
    ${stage("reverse2", "a tiny CPU")}
    ${B("🎒 What you need to know about the machine", `<div class="grid g3"><div class="card"><span class="e">👖</span><h4>Registers</h4><p>The cook's trouser pockets: 16 tiny, super-fast places. <code>rax</code>, <code>rbx</code>, <code>rdi</code>, … <code>eax</code> is the lower half of <code>rax</code>.</p></div><div class="card"><span class="e">🥞</span><h4>Stack</h4><p>A pile of plates. <code>push</code> puts one on top, <code>pop</code> takes the top one. <code>rsp</code> points at the top.</p></div><div class="card"><span class="e">🚩</span><h4>Flags</h4><p>Little memos: \"the last comparison was equal\".</p></div></div>${sketch(760, 120, `${[["rdi", "1st input", "f-yellow"], ["rsi", "2nd input", "f-yellow"], ["rdx", "3rd", "f-yellow"], ["rcx", "4th", "f-yellow"], ["rax", "the answer", "f-green"], ["rsp", "top of stack", "f-blue"], ["rip", "where am I?", "f-pink"]].map(([t, s, c], i) => `<rect x="${12 + i * 106}" y="16" width="96" height="58" rx="10" class="${c}"/><rect x="${12 + i * 106}" y="16" width="96" height="58" rx="10" class="ink"/><text x="${60 + i * 106}" y="53" text-anchor="middle" class="on-n big">${t}</text><text x="${60 + i * 106}" y="100" text-anchor="middle" class="small">${s}</text>`).join("")}`, "How functions get their inputs on Linux and Mac (x86-64). Windows uses rcx, rdx, r8, r9. ARM chips (phones, newer Macs): x0, x1, x2…")}`)}
    ${B("📖 Ten words are enough", table(["Word", "Meaning", "In plain words"], [["<code>mov a, b</code>", "a = b", "copy"], ["<code>lea a, [b+4]</code>", "a = address b+4", "calculate an address (or just do maths)"], ["<code>add / sub / imul</code>", "+ − ×", ""], ["<code>xor a, b</code>", "a = a ^ b", "<code>xor eax, eax</code> = set to 0"], ["<code>cmp a, b</code>", "compare, set flags", "\"are they equal?\""], ["<code>test a, a</code>", "", "\"is it zero?\""], ["<code>je / jne</code>", "jump if (not) equal", "if …"], ["<code>jl / jg / jb / ja</code>", "jump if less / greater", "signed / unsigned"], ["<code>call f</code>", "", "do f, then come back"], ["<code>ret</code>", "", "return; the answer is in rax"]]))}
    ${B("👣 Read along: the password check from the lab", stepper({ title: "check_password, in assembly", lang: "asm", code: `
check_password:
    push  rbx
    mov   rbx, rdi
    call  strlen
    cmp   eax, 6
    jne   fail
    xor   ecx, ecx
next:
    movzx eax, byte [rbx+rcx]
    xor   eax, 7
    cmp   al, byte [secret+rcx]
    jne   fail
    inc   ecx
    cmp   ecx, 6
    jl    next
    mov   eax, 1
    pop   rbx
    ret
fail:
    xor   eax, eax
    pop   rbx
    ret`, steps: [
      { line: 1, note: "A function begins. The disassembler found its name because the program wasn't <b>stripped</b>. Otherwise it'd be called <code>FUN_00101189</code>." },
      { lines: [2, 3], note: "<code>rdi</code> holds the first input: the address of what you typed. It's put aside in <code>rbx</code>." },
      { lines: [4, 5, 6], note: "How long is it? If not <b>6</b>, go to fail. First clue: six letters." },
      { line: 7, note: "<code>xor ecx, ecx</code> = 0. A counter! <code>i = 0</code>." },
      { line: 9, note: "Fetch letter number <code>i</code>. Base + counter in square brackets nearly always means: <b>walking along a text or list</b>." },
      { line: 10, note: "Scramble it: letter <b>XOR 7</b>. There's the secret ingredient." },
      { lines: [11, 12], note: "Compare with letter <code>i</code> of the scrambled secret. Wrong? Fail." },
      { lines: [13, 14, 15], note: "<code>i++</code>, and while i < 6 jump <b>back up</b>. A jump upwards = a loop." },
      { lines: [16, 17, 18], note: "All fine: answer 1 (true)." },
      { lines: [20, 21, 22], note: "Fail: answer 0. You've just turned 20 lines of assembly back into: <i>for each letter: if (in[i] ^ 7) ≠ secret[i], return false</i>. 🎉" }] }))}
    ${B("🧩 Patterns you'll soon see at a glance", `<div class="grid g3">${[["if", "cmp  eax, 3\njle  skip\n…\nskip:", "a jump over something"], ["loop", "top:\n …\ninc  ecx\ncmp  ecx, 10\njl   top", "a jump back up"], ["switch", "jmp  [table+rax*8]", "a jump through a table"], ["list element", "mov  eax, [rbx+rcx*4]", "base + index × size"], ["object field", "mov  eax, [rdi+0x10]", "base + fixed number"], ["object method", "mov  rax, [rdi]\ncall [rax+0x18]", "a C++ virtual call"]].map(([t, c, d]) => `<div class="card"><h4>${t}</h4><pre class="mono" style="margin:0 0 8px;white-space:pre">${c}</pre><p>${d}</p></div>`).join("")}</div>`)}
    ${B("🐞 The debugger: a pause button for programs", `${sh`
      $ gdb ./crackme
      (gdb) break check_password      # stop here
      (gdb) run
      (gdb) info registers rdi        # what came in?
      (gdb) x/s $rdi                  # show it as text
      (gdb) x/5i $rip                 # the next 5 instructions
      (gdb) stepi                     # exactly one step
      (gdb) finish                    # run to the end, show the answer
      (gdb) watch *0x404040           # tell me when this memory changes
      `}<div class="grid g3"><div class="card"><span class="e">⏸️</span><h4>Breakpoint</h4><p>\"Wake me when you get here.\"</p></div><div class="card"><span class="e">👁️</span><h4>Watchpoint</h4><p>\"Wake me when someone touches this.\"</p></div><div class="card"><span class="e">✂️</span><h4>Patch</h4><p>Turn <code>jne</code> into <code>nop</code> and the check is gone. Lesson for builders: <b>every check on a foreign computer can be cut out.</b> The important one belongs on the server.</p></div></div>`)}
    ${B("🙈 How programs hide", `${flips([{ e: "📦", t: "Packer", s: "a suitcase", c: "var(--n-yellow)", back: "<p>The real program is compressed or encrypted inside and unpacks itself in memory. <b>Sign:</b> almost no texts, very high <b>entropy</b> (looks like noise). <b>Answer:</b> let it unpack, then save the memory.</p>" }, { e: "🍝", t: "Obfuscation", s: "spaghetti on purpose", c: "var(--n-orange)", back: "<p>Meaningless names, useless sums, logic cut into a thousand pieces. Costs time, isn't a wall.</p>" }, { e: "🕵️", t: "Anti-debugging", s: "\"am I being watched?\"", c: "var(--n-pink)", back: "<p>Checks for debuggers, measures time. Answer: hide the debugger or skip the check.</p>" }, { e: "🖥️", t: "VM detection", s: "\"is this a lab?\"", c: "var(--n-blue)", back: "<p>Malware looks for traces of virtual machines and plays innocent. Answer: make the lab look lived-in.</p>" }, { e: "🔤", t: "Hidden strings", s: "FLOSS finds them", c: "var(--n-green)", back: "<p>Texts are assembled only when running. Like our XOR 7.</p>" }, { e: "🤖", t: "Custom VM", s: "a language of its own", c: "var(--n-purple)", back: "<p>The program brings its own little CPU. First understand the CPU, then the program. The master class.</p>" }])}`)}
    ${B("🧪 A malware lab, safely", `${sketch(760, 240, `<rect x="20" y="30" width="200" height="170" rx="16" class="f-green"/><rect x="20" y="30" width="200" height="170" rx="16" class="ink rough"/><text x="120" y="66" text-anchor="middle" class="on-n">💻 your computer</text><text x="120" y="100" text-anchor="middle" class="on-n small">no shared folders</text><text x="120" y="124" text-anchor="middle" class="on-n small">no shared clipboard</text><text x="120" y="170" text-anchor="middle" class="on-n">😌</text>
      <rect x="300" y="20" width="440" height="200" rx="20" class="dash s-red"/><text x="520" y="14" text-anchor="middle" class="small">virtual, no internet</text>
      <rect x="325" y="50" width="180" height="140" rx="12" class="f-red"/><rect x="325" y="50" width="180" height="140" rx="12" class="ink"/><text x="415" y="82" text-anchor="middle" class="on-n">🦠 victim VM</text><text x="415" y="112" text-anchor="middle" class="on-n small">debugger, monitors</text><text x="415" y="136" text-anchor="middle" class="on-n small">📸 snapshot → undo</text>
      <rect x="560" y="50" width="160" height="140" rx="12" class="f-yellow"/><rect x="560" y="50" width="160" height="140" rx="12" class="ink"/><text x="640" y="82" text-anchor="middle" class="on-n">🎭 fake internet</text><text x="640" y="112" text-anchor="middle" class="on-n small">INetSim answers</text><text x="640" y="136" text-anchor="middle" class="on-n small">everything</text><path d="M507 120h46" class="ink" marker-end="url(#arr)"/>`, "Take a snapshot, let it run, observe, roll back. Pass samples round only in password-protected zips.")}${table(["Question", "Where to look"], [["How does it stay after a restart?", "autostart, services, scheduled tasks, registry"], ["Whom does it call?", "DNS, web addresses, certificate"], ["What does it want?", "opens password files? encrypts? takes screenshots?"], ["How do I recognise it elsewhere?", "hashes, file names, mutexes: <b>IOCs</b>, and a YARA rule"]])}`)}
    ${B("🐕 YARA: teach the sniffer dog", `<p>A YARA rule describes a family by its features, not by one exact hash:</p>${code({ lang: "text", title: "cookie_thief.yar" })`
      rule CookieThief {
        meta:
          author = "Olive"
          description = "steals cookies, leaves crumbs"
        strings:
          $msg  = "all your cookies are belong to us" nocase
          $xor7 = { 48 50 4B 2A 33 35 }        // the scrambled secret
          $api  = "InternetOpenUrlA"
        condition:
          uint16(0) == 0x5A4D and              // a Windows program (MZ)
          filesize < 2MB and 2 of them
      }
      `}`)}
    ${B("📟 Not just PC programs", tabs([{ label: "📡 Firmware", html: `<p>The software inside routers, cameras, toys. Download the update and unpack it:</p>${sh`
      $ binwalk -e router-update.bin          # find and unpack the file system
      $ grep -rn "password" _router-update.bin.extracted/
      $ strings usr/sbin/httpd | grep -i debug
      `}<p>Typical finds: fixed passwords, forgotten debug doors, ten-year-old libraries. On the board itself, <b>UART</b> and <b>JTAG</b> pins often offer a direct line.</p>` }, { label: "📱 Apps", html: `<p>An Android app is a zip. <code>jadx</code> turns it back into nearly the original Java/Kotlin.</p>${sh`
      $ jadx -d out cookie-app.apk
      $ grep -rniE "api[_-]?key|secret" out/sources | head
      `}<p>So: <b>never put a secret in an app.</b> With Frida you can change functions while it's running. That's why OAuth needs PKCE in apps ({{ch:oauth}}).</p>` }, { label: "🌐 Protocols", html: "<p>Two devices chat in an unknown language. Record with Wireshark, change <b>one</b> thing (turn the lamp on, then off) and compare the packets. What changes is the switch; what always changes is a counter or checksum; what's always the same is the header. Your own device only!</p>" }, { label: "🕸️ Web", html: "<p>JavaScript and WebAssembly come right into your browser: developer tools, \"pretty print\", breakpoints. See also the WebAssembly book in this library.</p>" }, { label: "🤖 AI help", html: "<p>Language models are good at explaining and naming decompiled functions. A super intern: fast, hard-working, and sometimes confidently wrong. <b>Check</b> with the debugger. And watch out: malware may contain texts aimed at your AI ({{ch:ai}}).</p>" }]))}
    ${B("🛡️ Can you protect your own program from this?", `<p>You can make it <b>tedious</b>, not impossible: strip names, obfuscate, check integrity. It buys time (useful in games). But design so that it doesn't matter: secrets and decisions on the server, and keys in hardware.</p>`)}
    ${quiz([{ q: "<code>xor eax, eax</code> does what?", opts: ["Encrypts eax", "Sets eax to 0", "Crashes"], ok: 1, why: "Anything XOR itself is zero. Short and fast, you'll see it everywhere." }, { q: "A conditional jump <b>upwards</b> usually means…", opts: ["a loop", "an error", "the end"], ok: 0, why: "Back to the start of the loop, as long as the condition holds." }, { q: "<code>strings</code> shows almost nothing and the file looks like pure noise. Probably…", opts: ["a broken file", "packed or encrypted"], ok: 1, why: "High entropy + few texts = a packer." }, { q: "Your app checks on the phone: \"has the user paid?\"", opts: ["Safe, it's compiled", "One patched jump and it's free. Check on the server too"], ok: 1, why: "Never trust a check that runs on somebody else's computer." }])}
    ${recap(["Ten instructions cover most of what you'll read.", "Down-jump = if, up-jump = loop, [base+index] = list.", "Debugger: stop, look, step. Best friend of the static view.", "Packing and obfuscation cost time but don't protect.", "Malware only in a sealed lab with snapshots.", "Secrets and decisions belong on the server."])}
    ${deeper([["💻 OS Sketchbook", "../OS/index.html"], ["🧩 WebAssembly", "../wasm/index.html"], ["📟 IoT Sketchbook", "../IOT/index.html"]])}
  ` });

  SK.add({ id: "ethical", part: "reverse", level: 2, minutes: 13, title: "Ethical hacking", tag: "Breaking in with permission, so nobody else can.", html: () => `
    ${eli5("<p>You ask your friend: \"Try to get into my treehouse. Tell me how you did it, and <b>don't touch my comics</b>.\" Your friend finds a loose plank, you nail it down. That's ethical hacking. The magic word is: <b>you asked</b>.</p>")}
    ${stage("ethical", "a house with permission")}
    ${N("pink", "📜 Rule number one", "<p><b>No written permission, no testing.</b> Not \"just a look\", not \"I only wanted to help\". In nearly every country that's a crime. Practise on your own machines and on sites made for it ({{ch:next}}).</p>")}
    ${B("🪜 How a penetration test goes", flow([{ e: "📜", t: "Scope", s: "what, when, how far, who to call", c: "var(--n-green)" }, { e: "🔭", t: "Look around", s: "public traces, names, servers", c: "var(--n-yellow)" }, { e: "🗺️", t: "Scan", s: "open ports, versions", c: "var(--n-blue)" }, { e: "💥", t: "Try", s: "does the hole really work?", c: "var(--n-red)" }, { e: "🧗", t: "How far?", s: "what could an attacker reach?", c: "var(--n-pink)" }, { e: "📋", t: "Report", s: "the actual product", c: "var(--n-purple)" }, { e: "🔁", t: "Re-test", s: "really fixed?", c: "var(--n-green)" }]))}
    ${B("🎨 The teams", `<div class="grid g3"><div class="card c-top" style="border-top-color:var(--red)"><span class="e">🔴</span><h4>Red</h4><p>Plays the attacker for weeks, quietly, with a goal: \"Get to the payroll data.\"</p></div><div class="card c-top" style="border-top-color:var(--blue)"><span class="e">🔵</span><h4>Blue</h4><p>Defends: sees, stops, cleans up. Often isn't told about the test.</p></div><div class="card c-top" style="border-top-color:var(--purple)"><span class="e">🟣</span><h4>Purple</h4><p>Both at one table: \"I'm doing this now. Can you see it?\" The fastest way to learn.</p></div></div>${table(["", "Looks for", "Takes"], [["<b>Vulnerability scan</b>", "known holes, automatically", "hours, every week"], ["<b>Pentest</b>", "as many real holes as possible in one thing", "1-3 weeks"], ["<b>Red team</b>", "would we notice at all?", "weeks to months"], ["<b>Bug bounty</b>", "whatever thousands of curious people find", "always on"]])}`)}
    ${B("📣 You found a hole. What now?", `${comic([{ e: "🧑‍💻🕳️", say: "Uh, I can see other people's orders.", t: "<b>Stop.</b> Don't look at any more, don't download anything." }, { e: "📄🔎", say: "/.well-known/security.txt", t: "Look for the contact: <b>security.txt</b> or a disclosure page." }, { e: "✉️🦉", say: "Steps 1, 2, 3, here's why it's bad.", t: "Write kindly and exactly. No threats, no \"pay or else\": that'd be blackmail." }, { e: "🗓️🤝", say: "Public in 90 days", t: "Give time to fix it, then tell the world so that all can learn. <b>Coordinated disclosure.</b>" }])}${code({ lang: "text", title: "https://example.com/.well-known/security.txt" })`
      Contact: mailto:security@example.com
      Expires: 2027-12-31T23:59:00.000Z
      Policy: https://example.com/security-policy
      Preferred-Languages: en, de
      `}`)}
    ${B("🎲 Fuzzing: a monkey at the keyboard", `<p>Throw millions of slightly broken inputs at a program and see when it crashes. A clever fuzzer notices which inputs reach <b>new</b> places in the code and keeps playing with those. Google's OSS-Fuzz has found tens of thousands of bugs in open-source software like this.</p>${flow([{ e: "🌱", t: "Seed", s: "a valid file", c: "var(--n-green)" }, { e: "🔀", t: "Mutate", s: "flip bits, cut, double", c: "var(--n-yellow)" }, { e: "🏃", t: "Run", s: "thousands per second", c: "var(--n-blue)" }, { e: "🗺️", t: "New code reached?", s: "keep it", c: "var(--n-purple)" }, { e: "💥", t: "Crash?", s: "bug found!", c: "var(--n-red)" }])}`)}
    ${lab("ctf", "Capture five flags", "The sport of hackers: puzzles with hidden flags. All legal, all right here.")}
    ${B("🧰 Tools you'll hear about", table(["Tool", "For", "Kid version"], [["<b>nmap</b>", "which doors are open?", "knock on every door of the street"], ["<b>Burp Suite / ZAP</b>", "stop and change web requests", "open letters, change them, send them on"], ["<b>Metasploit</b>", "a collection of known tricks", "box of old skeleton keys"], ["<b>Nuclei</b>", "check for thousands of known holes", "a very long checklist"], ["<b>Kali Linux</b>", "a system with everything on it", "the complete toolbox"]]))}
    ${quiz([{ q: "You notice your school's website has a hole. Right?", opts: ["Test how far you get", "Stop, and report it politely", "Post it on social media"], ok: 1, why: "Good intentions don't replace permission." }, { q: "What's the most valuable part of a pentest?", opts: ["The spectacular break-in", "The report that helps fix things"], ok: 1, why: "Including: how bad, how to repeat it, how to fix it." }])}
    ${recap(["Same skills as Rocky, plus permission. That's the whole difference.", "Scope → look → scan → try → report → re-test.", "Scan weekly, pentest regularly, red team when you're grown-up.", "Every site should have a security.txt.", "Found something? Stop, report, give time."])}
  ` });
})();
