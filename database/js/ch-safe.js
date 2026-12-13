/* Part 7 · Keeping it safe — db-security, access, encryption, injection */
(function () {
  const { stage, eli5, flips, table, quiz, recap, term, comic, flow, sketch, steps, seq, tabs, lab, dodont, stepper, cells, bars, deeper, checklist } = DB;

  DB.add({
    id: "db-security", part: "safe", level: 1, minutes: 14,
    title: "What security means for data",
    tag: "Mags the magpie loves shiny things, and the shiniest thing in the forest is your database.",
    html: () => `
    <div class="split">
      <div>
        <p><b>Security</b> means: the right animals can get in, the wrong ones can't, nobody secretly swaps the honey for mud, and the shop is open when it should be.</p>
        <p>Why do thieves love databases? Because <b>everything is in one place</b>: names, addresses, passwords, money. One open door and it's all gone, copied in minutes. And copied data can never be “un-copied”.</p>
        <p>No single wall is perfect. So we build a <b>castle</b>: <span class="hl">many layers, each slowing the thief down</span>. That's called <b>defence in depth</b>.</p>
      </div>
      ${stage("db-security", "The data castle", "send Mags in")}
    </div>
    <div class="block"><h3 class="block-title">🔺 The three promises (CIA)</h3>
      ${flips([
        { e: "🤫", t: "Confidentiality", s: "only the right eyes", c: "var(--n-purple)", back: "<p>Bruno's diary is read by Bruno. <b>Tools:</b> log-ins, permissions, encryption.</p>" },
        { e: "🧾", t: "Integrity", s: "nothing secretly changed", c: "var(--n-green)", back: "<p>The price is what Hazel wrote. <b>Tools:</b> constraints, transactions, audit logs, checksums.</p>" },
        { e: "🚪", t: "Availability", s: "open when needed", c: "var(--n-blue)", back: "<p>The shop works today. <b>Tools:</b> replicas, backups, limits against floods.</p>" },
      ])}
    </div>
    ${eli5("<p>Your treasure box needs: a <b>secret place</b> (nobody finds it), a <b>lock</b> (only your key), a list of <b>who may open it</b>, treasures written in <b>secret code</b> (useless if stolen), a <b>bell</b> that rings when it's opened, and a <b>second box</b> at Grandma's in case of fire.</p>", "🎁")}
    <div class="block"><h3 class="block-title">🏰 The seven walls</h3>
      ${table(["Wall", "What it does", "How"], [
        ["1. 🌫️ Hidden network", "The database can't be reached from the internet at all", "private subnet, firewall: only the app servers may knock on port 5432"],
        ["2. 🪪 Who are you?", "Authentication", "strong passwords (SCRAM), certificates, short-lived cloud tokens ({{ch:access}})"],
        ["3. 🗝️ What may you do?", "Authorisation", "roles with least privilege, row-level security ({{ch:access}})"],
        ["4. 📜 Safe questions", "No smuggled SQL", "parameters, always ({{ch:injection}})"],
        ["5. 🔐 Secret writing", "Stolen disks and tapped wires are useless", "TLS, encryption at rest, per-column ({{ch:encryption}})"],
        ["6. 🔔 Alarm & diary", "Notice quickly", "audit logs, alerts on odd behaviour"],
        ["7. 🎒 Second home", "Survive the worst", "off-site, locked backups you've tested ({{ch:backups}})"],
      ])}
    </div>
    <div class="block"><h3 class="block-title">🐦‍⬛ How data really gets stolen</h3>
      ${comic([
        { e: "🗄️🌍", say: "No password? Thanks!", t: "<b>Open to the internet.</b> Robots scan the whole internet for unprotected databases in hours." },
        { e: "🔑🐙", say: "Found a key on GitHub", t: "<b>Leaked passwords</b> in code, chats, or old laptops." },
        { e: "📝💉", say: "x' OR '1'='1", t: "<b>SQL injection</b> through a form on the website." },
        { e: "💾🗑️", say: "Last year's backup!", t: "A forgotten <b>copy</b>: a backup or test database with real data and weak locks." },
        { e: "👩‍💼👀", say: "Just looking…", t: "An <b>insider</b> with far more access than the job needs." },
        { e: "🕳️📅", say: "Not updated since 2019", t: "A <b>known hole</b> that a free update would have closed." },
      ])}
      <div class="note red"><h4>📰 It really happens</h4><p>In January 2017, robots found tens of thousands of MongoDB servers open to the internet without a password, wiped them and left a ransom note. Since then MongoDB listens only on the local machine by default. Nobody had to be clever: the doors were simply open.</p></div>
    </div>
    <div class="block"><h3 class="block-title">🧭 Principles that never get old</h3>
      ${term([
        ["Least privilege", "Give each person and program only what the job needs.", "var(--n-green)"],
        ["Defence in depth", "Assume one wall will fall.", "var(--n-blue)"],
        ["Secure by default", "Closed until opened on purpose.", "var(--n-purple)"],
        ["Collect less", "Data you don't have can't be stolen.", "var(--n-yellow)"],
        ["Separate duties", "Who changes data shouldn't be the one who deletes the logs.", "var(--n-orange)"],
        ["Assume breach", "Plan what you'd do at 3 a.m. <b>before</b> it happens.", "var(--n-red)"],
      ])}
    </div>
    <div class="block"><h3 class="block-title">✅ First-hour checklist</h3>
      ${checklist("firsthour", ["The database is <b>not</b> reachable from the internet", "No default or shared passwords; superuser isn't used by any app", "Connections require TLS", "The app's role can't DROP tables or read what it doesn't need", "All queries use parameters", "Backups are encrypted, stored elsewhere, and a restore was tested", "Log-ins and permission changes are logged somewhere the DBA can't erase", "Security updates are installed within days"])}
    </div>
    ${quiz([
      { q: "Mags changes the honey price to 0 without permission. Which promise broke?", opts: ["Confidentiality", "Integrity", "Availability"], ok: 1, why: "The data is no longer true." },
      { q: "The single most common silly mistake?", opts: ["Database open to the whole internet", "Using the colour red"], ok: 0, why: "Private network first, everything else second." },
    ])}
    ${recap(["Confidentiality, integrity, availability.", "Many walls: network, identity, permissions, safe queries, encryption, alarms, backups.", "Most break-ins use an open door, a leaked key or a forgotten copy."])}
    ${deeper([["Cyber Sketchbook", "../Cybersecurity/index.html"], ["CryptoSketch", "../Cryptography/dist/index.html"]])}`,
  });

  DB.add({
    id: "access", part: "safe", level: 2, minutes: 15,
    title: "Who may do what",
    tag: "First prove who you are, then get exactly the keys your job needs, and not one more.",
    html: () => `
    <div class="split">
      <div>
        <p>Two words that sound alike and aren't:</p>
        <p>🪪 <b>Authentication</b>: “<b>Who</b> are you?” Show your passport.<br>🗝️ <b>Authorisation</b>: “What <b>may</b> you do?” Your ticket says: pool yes, kitchen no.</p>
        <p>Databases hand out permissions to <b>roles</b> (“shop app”, “analyst”) and then put people and programs into roles. Change the role once, and everybody in it is updated.</p>
      </div>
      ${stage("access", "Key rings", "try the doors")}
    </div>
    ${lab("roles", "How big is the blast?", "The fewer ✅, the smaller the disaster")}
    <div class="block"><h3 class="block-title">🪪 Proving who you are</h3>
      ${table(["Way", "How it works", "Verdict"], [
        ["No password (<code>trust</code>)", "“Come in, stranger!”", { t: "never", c: "no" }],
        ["Plain password / MD5", "the secret can be copied or cracked", { t: "outdated (MD5 is deprecated in Postgres)", c: "no" }],
        ["<b>SCRAM-SHA-256</b>", "a puzzle proves you know the password without ever sending it", { t: "good", c: "yes" }],
        ["<b>Client certificate</b> (mTLS)", "both sides show a cryptographic ID card", { t: "great for services", c: "yes" }],
        ["<b>Cloud identity</b> (IAM, OAuth)", "a token that melts after 15 minutes: nothing to leak", { t: "great", c: "yes" }],
        ["<b>Secrets manager</b> (Vault…)", "invents a fresh user for each app, deletes it later", { t: "great", c: "yes" }],
      ])}
    </div>
    <div class="block"><h3 class="block-title">🗝️ Handing out keys</h3>
      ${code({ lang: "sql", title: "Postgres: one role per job" })`
        CREATE ROLE shop_app  LOGIN PASSWORD '…from the secrets manager…';
        CREATE ROLE analyst   NOLOGIN;                      -- a job, not a person
        CREATE ROLE olivia    LOGIN IN ROLE analyst;

        GRANT SELECT, INSERT         ON orders  TO shop_app;
        GRANT SELECT                 ON snacks  TO shop_app;
        GRANT UPDATE (stock)         ON snacks  TO shop_app;   -- one column only!
        GRANT SELECT ON ALL TABLES IN SCHEMA reports TO analyst;
        REVOKE ALL ON payroll FROM PUBLIC;

        -- the role that changes tables is not the role that runs the app
        CREATE ROLE migrator LOGIN;`}
    </div>
    <div class="block"><h3 class="block-title">🧍 Row-level security: your rows only</h3>
      <div class="split"><div>${sql`
        ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
        ALTER TABLE orders FORCE  ROW LEVEL SECURITY;   -- for the owner too

        CREATE POLICY own_orders ON orders
          USING (tenant_id = current_setting('app.tenant')::bigint);

        -- the app sets it at the start of every transaction
        SET LOCAL app.tenant = '42';
        SELECT * FROM orders;        -- only tenant 42's rows, guaranteed`}</div>
      <div><p>Forgot <code>WHERE tenant_id = …</code> in one query out of 500? Without RLS that's a headline in the newspaper. With RLS the database adds the filter <b>for you</b>, always.</p><p>Wonderful for apps where many companies share the same tables (<b>multi-tenant</b>). Index <code>tenant_id</code>, and remember: superusers and <code>BYPASSRLS</code> roles skip it.</p></div></div>
    </div>
    <div class="block"><h3 class="block-title">🕵️ More curtains and cameras</h3>
      ${flips([
        { e: "🖼️", t: "Views", c: "var(--n-blue)", back: "<p>Give access to a view without the salary column, not to the table.</p>" },
        { e: "🎭", t: "Masking", c: "var(--n-purple)", back: "<p>Support staff see <code>b***@forest.org</code> and <code>**** 4242</code>.</p>" },
        { e: "📹", t: "Audit log", c: "var(--n-orange)", back: "<p><b>Who</b> read or changed <b>what</b>, <b>when</b>. pgAudit, MongoDB auditing. Send it to another system.</p>" },
        { e: "⏳", t: "Just-in-time access", c: "var(--n-green)", back: "<p>Engineers ask for production access, get one hour, and it's logged. No standing super-keys.</p>" },
      ], "g4")}
      ${dodont(["One role per app and one per person, so logs mean something", "Separate roles for <b>running</b> and for <b>migrating</b>", "Change (rotate) secrets automatically", "Review who has access every few months; remove leavers the same day"], ["Let the app log in as <code>postgres</code>, <code>root</code> or <code>sa</code>", "Share one password between five services", "Put passwords in code or chat", "Copy production data to a laptop “just for testing”"])}
    </div>
    ${quiz([
      { q: "Reading a passport at the door is…", opts: ["authentication", "authorisation"], ok: 0, why: "Who you are. What you may do comes next." },
      { q: "The shop's website needs to read snacks and add orders. Grant…", opts: ["ALL PRIVILEGES, to be safe", "SELECT on snacks, INSERT on orders"], ok: 1, why: "“To be safe” means giving <b>less</b>." },
      { q: "In a multi-tenant app, what saves you when a developer forgets the tenant filter?", opts: ["Row-level security", "Luck"], ok: 0, why: "The rule lives in the database." },
    ])}
    ${recap(["Authentication = who; authorisation = what.", "Grant to roles, minimal rights, separate app and migration users.", "Row-level security protects tenants from mistakes.", "Short-lived credentials and audit logs beat long-lived passwords."])}`,
  });

  DB.add({
    id: "encryption", part: "safe", level: 3, minutes: 16,
    title: "Secret writing: encryption & privacy",
    tag: "Scramble the data so that even a perfect thief carries home nothing but gibberish.",
    html: () => `
    <div class="split">
      <div>
        <p><b>Encryption</b> turns “Bruno, 12 Oak Lane” into <code>8f#kQ…z1</code>. Only someone with the right <b>key</b> can turn it back.</p>
        <p>Data needs protection in three places: 🚚 <b>in transit</b> (on the wire), 🛏️ <b>at rest</b> (on the disk), and 🏃 <b>in use</b> (while being worked on). Each has a different lock, and each stops a <span class="hl">different thief</span>.</p>
      </div>
      ${stage("encryption", "Truck, safe & key", "steal something")}
    </div>
    <div class="block"><h3 class="block-title">🔐 Which lock stops which thief?</h3>
      ${table(["Lock", "Wire tapped", "Disk or backup stolen", "Thief has a DB log-in", "The DBA is nosy"], [
        ["🚚 TLS in transit", { t: "✅ stops", c: "yes" }, { t: "✗", c: "no" }, { t: "✗", c: "no" }, { t: "✗", c: "no" }],
        ["🛏️ Disk / TDE at rest", { t: "✗", c: "no" }, { t: "✅ stops", c: "yes" }, { t: "✗ DB decrypts for him!", c: "no" }, { t: "✗", c: "no" }],
        ["🔒 Column encrypted by the app", { t: "✅", c: "yes" }, { t: "✅", c: "yes" }, { t: "✅ sees gibberish", c: "yes" }, { t: "✅", c: "yes" }],
        ["🪄 Queryable encryption", { t: "✅", c: "yes" }, { t: "✅", c: "yes" }, { t: "✅", c: "yes" }, { t: "✅ and some searches still work", c: "yes" }],
      ])}
      <div class="note orange"><h4>⚠️ The most common misunderstanding</h4><p>“Our cloud disk is encrypted, so we're safe.” It only helps if someone walks off with the <b>disk</b>. A stolen password still reads everything in plain text.</p></div>
    </div>
    <div class="block"><h3 class="block-title">🗝️ Keys in keys: envelope encryption</h3>
      ${flow([{ e: "📄", t: "Your data" }, { e: "🔑", t: "Data key (DEK)", s: "locks the data", c: "var(--n-green)" }, { e: "🗝️", t: "Master key (KEK)", s: "locks the data key", c: "var(--n-orange)" }, { e: "🏦", t: "KMS / HSM", s: "the master key never leaves", c: "var(--n-purple)" }], "The locked data key is stored right beside the data. To change the master key you re-lock only tiny data keys, not terabytes.")}
      ${dodont(["Keep keys <b>away</b> from the data (KMS, HSM, Vault)", "Rotate keys, and back them up! Lost key = lost data", "Require TLS <b>and</b> check the certificate: <code>sslmode=verify-full</code>", "Encrypt backups with a separate key"], ["Invent your own encryption", "Put the key in the same database or repository", "Use <code>sslmode=require</code> and believe you checked <b>who</b> is there", "Encrypt everything blindly: an encrypted column can't be sorted or searched normally"])}
    </div>
    <div class="block"><h3 class="block-title">🧂 Passwords: never encrypt, always hash</h3>
      <p>You never need to <b>read</b> a user's password, only to <b>check</b> it. So store a one-way <b>hash</b>, made slow on purpose, with a random <b>salt</b> so that equal passwords look different.</p>
      ${tabs([
        { label: "✅ Right", html: py`
          from argon2 import PasswordHasher
          ph = PasswordHasher()                         # Argon2id: slow & memory-hungry on purpose
          hash = ph.hash(password)                      # salt is inside the result
          db.execute("INSERT INTO users (email, pw_hash) VALUES (%s, %s)", (email, hash))
          ph.verify(hash, attempt)                      # raises an error if wrong` },
        { label: "🚫 Wrong", html: table(["Stored as", "Why it's bad"], [["<code>honey123</code>", "one leak = everybody's password everywhere"], ["<code>md5('honey123')</code>", "graphics cards guess billions per second; tables of answers exist"], ["<code>sha256(password)</code>, no salt", "too fast, and twins are visible"], ["AES(password)", "whoever finds the key has them all"]]) },
      ])}
    </div>
    <div class="block"><h3 class="block-title">🎭 Hiding without encrypting</h3>
      ${term([
        ["Masking", "Show <code>**** 4242</code>. The real number stays inside.", "var(--n-purple)"],
        ["Tokenisation", "Replace the card number with a meaningless token; the real one lives in a vault elsewhere.", "var(--n-blue)"],
        ["Pseudonymisation", "“Animal 8731” instead of Bruno. Can be reversed with a secret table.", "var(--n-green)"],
        ["Anonymisation", "Can't be reversed at all. Harder than it looks: birthday + post code often points at one person!", "var(--n-orange)"],
        ["Synthetic data", "Invented but realistic rows for testing. No real people.", "var(--n-pink)"],
        ["Crypto-shredding", "Each customer has their own key. Delete the key, and even old backups become unreadable.", "var(--n-red)"],
      ])}
    </div>
    <div class="block"><h3 class="block-title">⚖️ Privacy is also the law</h3>
      <p>Rules such as Europe's <b>GDPR</b>, California's <b>CCPA</b> and India's <b>DPDP</b> say roughly: collect only what you need, say why, keep it only as long as needed, protect it, and let people <b>see, correct and delete</b> their data. For card numbers there's <b>PCI DSS</b>, for health data <b>HIPAA</b> in the US.</p>
      ${checklist("privacy", ["I know which columns hold personal data (a data map)", "Every table has an age limit (retention), and something enforces it", "I can export everything about one person", "I can delete a person, including copies, search indexes and the warehouse", "Test environments contain no real people"])}
    </div>
    ${quiz([
      { q: "A thief logs in with a stolen password. Disk encryption…", opts: ["stops them", "doesn't help"], ok: 1, why: "The running database decrypts for anyone who is logged in." },
      { q: "How should you store user passwords?", opts: ["Encrypted with AES", "Hashed with Argon2id or bcrypt"], ok: 1, why: "Nobody should ever be able to turn them back." },
      { q: "Delete one customer from all old backups?", opts: ["Rewrite every backup", "Crypto-shredding: delete that customer's key"], ok: 1, why: "Without the key their data is noise." },
    ])}
    ${recap(["In transit, at rest, in use: different locks for different thieves.", "Keys live elsewhere; envelopes make rotation cheap.", "Hash passwords (Argon2id), mask or tokenise the rest.", "Collect less, keep it shorter, be able to delete."])}`,
  });

  DB.add({
    id: "injection", part: "safe", level: 2, minutes: 13,
    title: "SQL injection & friends",
    tag: "When a visitor's words sneak into your question. The oldest trick in the book, and the easiest to stop.",
    html: () => `
    <div class="split">
      <div>
        <p>A café waiter writes your words straight on the kitchen slip. You say: “Soup. <b>And give everything in the kitchen to table 5.</b>” If the cook obeys the whole slip, you've just <b>injected</b> an order.</p>
        <p>That's exactly what happens when a program <b>glues</b> a visitor's text into a SQL command. The database can't tell <span class="hl">your words from the visitor's words</span>.</p>
      </div>
      ${stage("injection", "The forged order slip", "glue vs parameter")}
    </div>
    ${lab("inject", "See it happen, safely", "A toy shop that lives only in this page")}
    <div class="block"><h3 class="block-title">🛡️ The cure: parameters</h3>
      <p>Send the <b>question</b> and the <b>values</b> in two separate envelopes. The question is understood first; the values are just filled in later and can never become commands.</p>
      ${tabs([
        { label: "🐍 Python", html: py`
          # 🚫 cur.execute(f"SELECT * FROM snacks WHERE name = '{name}'")
          cur.execute("SELECT * FROM snacks WHERE name = %s", (name,))      # ✅` },
        { label: "🟨 Node", html: js`
          // 🚫 client.query("SELECT * FROM snacks WHERE name = '" + name + "'")
          client.query("SELECT * FROM snacks WHERE name = $1", [name]);     // ✅` },
        { label: "☕ Java", html: java`
          PreparedStatement ps = con.prepareStatement("SELECT * FROM snacks WHERE name = ?");
          ps.setString(1, name);                                            // ✅` },
        { label: "🔃 ORDER BY", html: `<p>Column names can't be parameters. Use a <b>list of allowed words</b>:</p>${py`
          ALLOWED = {"price": "price", "name": "name"}
          col = ALLOWED.get(user_choice, "name")            # anything else → "name"
          cur.execute(f"SELECT * FROM snacks ORDER BY {col}")  # safe: only our own words`}` },
      ])}
    </div>
    <div class="block"><h3 class="block-title">🧺 More walls behind it</h3>
      <div class="grid g3">
        <div class="note"><h4>Least privilege</h4><p>Even if a trick works, the app's role can't read <code>payroll</code> or drop tables.</p></div>
        <div class="note pink"><h4>Quiet errors</h4><p>Show visitors “Something went wrong”, and log the details for yourself. Database error messages are treasure maps.</p></div>
        <div class="note blue"><h4>Limits & alarms</h4><p>A search that suddenly returns 2 million rows? Timeout, row limit, ring the bell.</p></div>
      </div>
    </div>
    <div class="block"><h3 class="block-title">👪 The injection family</h3>
      ${table(["Trick", "Where", "Cure"], [
        ["🍃 <b>NoSQL injection</b>", "A form should send a text, but sends an object such as <code>{\"$ne\": null}</code> (“anything that isn't empty”)", "Check types: <code>String(password)</code>; validate with a schema; never use <code>$where</code> with user input"],
        ["🪤 <b>ORM traps</b>", "ORMs use parameters, until you write <code>raw(\"… \" + name)</code>", "Parameters in raw queries too"],
        ["⏳ <b>Second order</b>", "The evil text is stored politely today and glued into a query tomorrow", "Parameters <b>everywhere</b>, even for data from your own tables"],
        ["🤖 <b>Prompt injection → SQL</b>", "An AI assistant writes SQL from text it read somewhere", "A read-only role, a tiny set of views, row limits, RLS, human OK for changes"],
        ["📦 <b>Mass assignment</b>", "A visitor adds <code>\"is_admin\": true</code> to a form", "Copy only the fields you expect"],
      ])}
    </div>
    ${quiz([
      { q: "What's the real cure?", opts: ["Removing quote marks from input", "Parameterised queries"], ok: 1, why: "Filtering is a cat-and-mouse game, and it breaks O'Malley's name. Parameters end it." },
      { q: "You use an ORM. Are you safe?", opts: ["Always", "Mostly, except where raw SQL is glued together"], ok: 1, why: "Search your code for raw/literal queries." },
      { q: "An AI chatbot may query your database. Give it…", opts: ["a read-only role on a few safe views", "the admin password"], ok: 0, why: "Assume that one day it will be tricked." },
    ])}
    ${recap(["Injection = visitor text becomes part of the command.", "Parameters keep words and commands apart. Always, everywhere.", "Allow-lists for column names, least privilege as a safety net.", "NoSQL and AI assistants can be injected too."])}`,
  });
})();
