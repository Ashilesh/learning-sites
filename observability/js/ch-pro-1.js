/* Part 6 · Going pro (1/2) — cost, privacy, everywhere, ai-apps, watch-watcher */
(function () {
  const { stage, eli5, flips, table, quiz, recap, term, comic, flow, sketch, cells, steps, seq, dodont, tabs, stepper, lab, trace, checklist, deeper } = OB;

  OB.add({
    id: "cost", part: "pro", level: 2, minutes: 8,
    title: "The bill",
    tag: "Telemetry can cost more than the servers it watches. How to keep it small.",
    html: () => `
    <div class="split">
      <div>
        <p>It happens to nearly every team: everything is switched on, everybody's delighted, and after three months the boss comes with the <b>bill</b>.</p>
        <p>Telemetry grows quietly. A new service here, a DEBUG line there, one more label. Nobody decides it, it just <b>happens</b>.</p>
        <p>The good news: usually <span class="hl">a few loud sources make most of the data</span>, and nobody ever looks at them. Find them, and you save half without losing anything.</p>
      </div>
      ${stage("cost", "The coin eater", "press a button")}
    </div>
    ${eli5(`<p>Your phone is full. 📱 Do you delete all photos? No! You look at what's biggest: <b>40 videos of your own trouser pocket</b>, recorded by accident. Delete those, and everything's fine.</p>`, "📱")}
    <div class="block"><h3 class="block-title">💶 What drives the price?</h3>
      ${table(["Signal", "You pay for", "The classic mistake"], [
        ["📈 Metrics", "number of <b>time series</b>", "a label with an ID in it ({{ch:cardinality}})"],
        ["📜 Logs", "<b>gigabytes</b> taken in, and how long they're kept", "DEBUG in production, whole request bodies"],
        ["🧵 Traces", "number of <b>spans</b> or GB", "100 % of the boring ones, health checks"],
        ["☁️ Network", "data leaving the cloud zone", "sending it across regions twice"],
      ])}
      ${lab("cost", "The cost calculator", "Move the sliders. The prices are made up, the proportions are typical")}
    </div>
    <div class="block"><h3 class="block-title">✂️ Saving, in the right order</h3>
      ${steps([
        ["Measure first", "Which service, which metric, which log line makes the most? <code>count_connector</code> or your vendor's usage page shows it."],
        ["Delete what nobody uses", "A metric in no dashboard and no alert? Away with it. Hurts nobody."],
        ["Turn down the loud ones", "Health checks, DEBUG, “entering function…”."],
        ["Sample traces", "All errors, all slow ones, 5 % of the rest ({{ch:sampling}})."],
        ["Turn logs into numbers", "Ten million lines “request done” are one histogram."],
        ["Shorter in the expensive store", "Two weeks fast, the rest in cheap object storage."],
      ])}
      ${comic([
        { e: "🦦", say: "We could keep only errors and save 95 %!", t: "Nice idea…" },
        { e: "🐌", say: "And what do you compare them with?", t: "…without normal ones you don't see what's different." },
        { e: "🦦📏", say: "All errors, and a handful of normal ones.", t: "Deal!" },
      ])}
    </div>
    <div class="block"><h3 class="block-title">⚖️ And what does it cost the app itself?</h3>
      <p>A span costs about a microsecond or a few, plus a bit of memory. With a normal web request you won't notice. You will notice it in loops with a million rounds, so don't make spans in there. <b>Measure it in your own system</b>, before and after, rather than trusting a number from the internet.</p>
    </div>
    ${quiz([
      { q: "Your log bill has doubled. First step?", opts: ["Switch off all logs", "Find out which service and which line make the most", "Change vendor"], ok: 1, why: "It's nearly always two or three loud sources." },
      { q: "Which saves most on <b>metrics</b>?", row: true, opts: ["Shorter names", "Fewer label combinations", "Fewer dashboards"], ok: 1, why: "You pay per time series." },
    ])}
    ${recap(["Metrics: number of series. Logs: GB. Traces: number of spans.", "Measure, delete the unused, turn down the loud, then sample.", "Always keep some normal ones for comparison."])}`,
  });

  OB.add({
    id: "privacy", part: "pro", level: 2, minutes: 8,
    title: "Secrets don't belong in telemetry",
    tag: "Your logs are read by more people than your database. Act accordingly.",
    html: () => `
    <div class="split">
      <div>
        <p>The customer database is locked three times over. And the logs? Half the company can read them, they're copied to a vendor, and kept for a year.</p>
        <p>And then somebody writes <code>log.info("login", request)</code>, <b>with the password inside</b>.</p>
        <p>The rule is simple: <span class="hl">what you never collect can't be stolen.</span> Everything else is a second line of defence.</p>
      </div>
      ${stage("privacy", "The black marker", "press a button")}
    </div>
    ${eli5(`<p>You may keep a diary about your day. But don't write your friend's <b>secret</b> in it, if the diary lies open on the kitchen table. 📖🤫</p>`, "🤫")}
    <div class="block"><h3 class="block-title">🚨 Where secrets like to hide</h3>
      ${table(["Hiding place", "Example", "Better"], [
        ["🔗 Addresses", "<code>/reset?token=8f3a…</code>", "<code>http.route</code> instead of the whole URL, black out the query"],
        ["📨 Headers", "<code>Authorization: Bearer …</code>, cookies", "never record them. Allow single harmless ones"],
        ["🗄️ SQL", "<code>WHERE email='mia@…'</code>", "placeholders: <code>WHERE email=?</code>"],
        ["💥 Error messages", "“card 4111… declined”", "record <code>error.type</code>, shorten the message"],
        ["🧳 Baggage", "<code>user.email=…</code>", "travels to strangers! ({{ch:async}})"],
        ["🤖 AI prompts", "“My illness is…”", "don't record content ({{ch:ai-apps}})"],
      ])}
    </div>
    <div class="block"><h3 class="block-title">🧱 Three walls</h3>
      ${flow([{ e: "✍️", t: "1 · In the code", s: "don't write it in the first place", c: "var(--n-green)" }, { e: "🖍️", t: "2 · In the Collector", s: "allow list + black marker", c: "var(--n-yellow)" }, { e: "🔐", t: "3 · In the backend", s: "who may read? how long?", c: "var(--n-pink)" }])}
      ${$yaml`
        processors:
          redaction:
            allow_all_keys: false            # only what's on the list gets through
            allowed_keys:
              - http.request.method
              - http.route
              - http.response.status_code
              - error.type
              - pizza.order.size
            blocked_values:                  # and even there: no card numbers
              - "4[0-9]{12}(?:[0-9]{3})?"
              - "(5[1-5][0-9]{14})"
            summary: info                    # tells you HOW MANY were removed

          transform/ids:
            trace_statements:
              # a customer number you can still group by, but not read
              - set(span.attributes["customer.hash"], SHA256(Concat([span.attributes["customer.id"], "\${env:SALT}"], ""))) where span.attributes["customer.id"] != nil
              - delete_key(span.attributes, "customer.id")
      `}
      <p class="muted">A hash isn't a magic cloak: whoever has a list of all customer numbers (and the salt) can calculate them back. Lawyers call it <i>pseudonymous</i>, not anonymous. It still counts as personal data under the GDPR.</p>
    </div>
    <div class="block"><h3 class="block-title">🔐 The Collector needs a lock, too</h3>
      ${dodont(["TLS on every road that leaves your own network", "login on the receiver when strangers can reach it (<code>bearertokenauth</code>, <code>oidc</code>, mTLS)", "keys from environment variables or a secret store: <code>\${env:KEY}</code>", "a separate, restricted pipeline for <b>audit logs</b>", "run it as a normal user, with only the parts you need"], ["4317 open to the whole internet: anybody could flood you, and you'd pay", "<code>debug</code> exporter with <code>verbosity: detailed</code> in production: prints everything", "<code>pprof</code> and <code>zpages</code> reachable from outside", "keys in the YAML in Git"])}
      <p>⚠️ And if a secret <b>did</b> slip through: <b>change the secret first</b>, then clean up the logs. Never the other way round.</p>
      ${deeper([["🔐 The Security Sketchbook", "../security/index.html"]])}
    </div>
    ${quiz([
      { q: "An access token turned up in the logs. First thing to do?", opts: ["Delete the log line", "Make the token invalid and issue a new one", "Hope nobody noticed"], ok: 1, why: "You can't know who's already read it. A worthless token is harmless wherever it is." },
      { q: "Allow list or block list?", opts: ["Block list: forbid what's dangerous", "Allow list: let through only what's known to be good"], ok: 1, why: "Nobody can list all dangerous things. The next team invents <code>passwrd_new</code> tomorrow." },
    ])}
    ${recap(["Never collected = never leaked.", "Three walls: code, Collector (<code>redaction</code>, <code>transform</code>), backend.", "Allow list beats block list. Hashes are not anonymous.", "Lock the Collector, too."])}`,
  });

  OB.add({
    id: "everywhere", part: "pro", level: 2, minutes: 9,
    title: "Phones, functions, build pipelines",
    tag: "Not everything is a server. OpenTelemetry in unusual places.",
    html: () => `
    <div class="split">
      <div>
        <p>Your server says: “200 milliseconds, all great!” The customer says: “The page took <b>six seconds</b>.” Both are right.</p>
        <p>In between are the mobile network, a big picture, and a slow phone. If you only look at your own servers, <span class="hl">you see half the story</span>, and not the half the customer sees.</p>
        <p>So let's take the telescope to other places: browsers, apps, functions, databases, build pipelines, machines.</p>
      </div>
      ${stage("everywhere", "A trip around the world", "choose a place")}
    </div>
    ${eli5(`<p>The cook says: “The pizza left my kitchen piping hot!” But at your door it's cold. To find out what happened you have to ride along <b>on the scooter</b>, too. 🛵</p>`, "🛵")}
    <div class="block"><h3 class="block-title">🌍 Place by place</h3>
      ${tabs([
        { label: "🌐 Browser", html: `<p>It starts with the click. The browser makes the first span and sends <code>traceparent</code> along with every <code>fetch</code>.</p>` + code({ lang: "js", title: "tracing.js (JS SDK 3.x)" })`
          import { context, propagation, trace } from "@opentelemetry/api";
          import { TracerProvider, BatchSpanProcessor } from "@opentelemetry/sdk-trace";
          import { OTLPTraceExporter } from "@opentelemetry/exporter-trace-otlp-http";
          import { ZoneContextManager } from "@opentelemetry/context-zone";
          import { W3CTraceContextPropagator } from "@opentelemetry/core";
          import { registerInstrumentations } from "@opentelemetry/instrumentation";
          import { FetchInstrumentation } from "@opentelemetry/instrumentation-fetch";

          const exporter = new OTLPTraceExporter({ url: "https://t.pizza.example/v1/traces" });
          trace.setGlobalTracerProvider(new TracerProvider({
            spanProcessors: [new BatchSpanProcessor({ exporter })],
          }));
          context.setGlobalContextManager(new ZoneContextManager().enable());
          propagation.setGlobalPropagator(new W3CTraceContextPropagator());

          registerInstrumentations({ instrumentations: [
            new FetchInstrumentation({ propagateTraceHeaderCorsUrls: [/api\.pizza\.example/] }),   // only to your own API!
          ] });
        ` + `<ul><li>Still <b>experimental</b>, says the project itself. Works, but expect changes.</li><li>The address is visible to everybody. So <b>no secret key</b> in the code, but your own Collector with CORS, limits and a size cap in between.</li><li>Ask for consent where the law demands it.</li></ul>` },
        { label: "📱 Phone", html: `<p>There are kits for <b>Android</b> and <b>iOS</b> (Swift). What's special: the phone is often <b>offline</b>, the battery is small, and an old version of your app lives for years.</p><ul><li>Store on the device, send later in bigger bunches, preferably on Wi-Fi.</li><li>Interesting: start time, crashes, frozen screens, model, app version.</li><li>You can't repair a mistake quickly. Let the server tell the app how much to send.</li></ul>` },
        { label: "⚡ Functions", html: `<p>AWS Lambda and friends: the program lives for a few milliseconds and is then <b>frozen</b>, along with the unsent batch!</p><ul><li>The OTel layers for Lambda send before the function goes to sleep. A second layer contains a small Collector.</li><li>Measure cold starts separately: <code>faas.coldstart=true</code>.</li><li>Keep it light: every library costs starting time.</li></ul>` },
        { label: "🏗️ CI/CD", html: `<p>“Why does our build take 25 minutes?” A pipeline is a trace, too! Pipeline = root, jobs = children, steps = grandchildren.</p><ul><li>There are ready-made plug-ins for Jenkins and others, receivers for GitHub and GitLab, and <code>otel-cli</code> for shell scripts.</li><li>The note travels in the environment variable <code>TRACEPARENT</code>.</li><li>You'll immediately see which test is the snail.</li></ul>` },
        { label: "🗄️ Databases and co.", html: `<p>PostgreSQL, Redis, Kafka, nginx: you can't change their code, but you can <b>ask</b> them. The Collector has receivers for that.</p>` + $yaml`
          receivers:
            postgresql:
              endpoint: db:5432
              username: otel_readonly
              password: \${env:PG_PASSWORD}
              collection_interval: 30s
            host_metrics:
              collection_interval: 30s
              scrapers: { cpu: {}, memory: {}, disk: {}, filesystem: {}, network: {} }
        ` },
        { label: "🏭 Old machines", html: `<p>A printer, a switch, a machine from 1998? They speak <b>SNMP</b>, <b>syslog</b> or write a file. There's a receiver for each of them: <code>snmp</code>, <code>syslog</code>, <code>file_log</code>. Not pretty, but on the same screen as everything else.</p>` },
      ])}
      ${deeper([["📬 Kafka", "../kafka/index.html"], ["☁️ The Cloud Sketchbook: Lambda and CloudWatch", "../AWS/index.html"], ["🔧 The DevOps Doodle Book", "../Devops/index.html"]])}
    </div>
    <div class="block"><h3 class="block-title">🤖 Visitors who aren't people</h3>
      <p>Every minute a small program orders a test pizza: from outside, with a real browser. That's called a <b>synthetic check</b>. It notices at 4 a.m. that the shop is dead, <b>before</b> the first customer wakes up. Mark its traffic (<code>user_agent.synthetic.type=test</code>), so it doesn't end up in your sales numbers.</p>
    </div>
    ${quiz([
      { q: "The server takes 0.2 s, the customer waits 6 s. Where do you look?", opts: ["Nowhere, the server's fine", "In the browser: network, pictures, scripts", "In the database"], ok: 1, why: "You only see that with telemetry from the customer's side." },
      { q: "Spans from your function are missing now and then. Why?", opts: ["It was frozen before the batch went out", "Functions can't make spans", "Too few attributes"], ok: 0, why: "Flush before returning. The official layers do it for you." },
      { q: "May the vendor's secret key be in the browser code?", opts: ["Yes, it's minified", "No, everybody can read it. Go through your own Collector"], ok: 1, why: "F12, and it's there." },
    ])}
    ${recap(["The customer's view starts in the browser or on the phone.", "Functions: send before sleeping. Phones: store and send later.", "Pipelines are traces, too, via <code>TRACEPARENT</code>.", "Whatever you can't instrument you can ask: with receivers."])}`,
  });

  OB.add({
    id: "ai-apps", part: "pro", level: 3, minutes: 9,
    title: "Watching AI apps",
    tag: "Tokens, tools and agents. A program that answers differently every time really needs a thread.",
    html: () => `
    <div class="split">
      <div>
        <p>Paws &amp; Pizza has a new assistant: “I'd like something with fish, but not too smelly.” Behind it there's a <b>language model</b> that thinks, looks at the menu, checks the oven and answers.</p>
        <p>Normal programs do the same thing every time. An AI agent <b>decides for itself</b> how many steps it takes. Today three, tomorrow nineteen.</p>
        <p>“200 OK, 8 seconds” says nothing here. <span class="hl">Was the answer any good? What did it cost? Why nineteen steps?</span></p>
      </div>
      ${stage("ai-apps", "The thinking robot", "ask it something")}
    </div>
    ${eli5(`<p>You send your little brother to the shop for “something nice”. He comes back after an hour with a cactus. 🌵</p><p>“Why a cactus?!” Without his story you'll never understand. <b>With</b> it: the ice cream was sold out, he asked the lady, she said “this is nice too”… Aha!</p>`, "🌵")}
    <div class="block"><h3 class="block-title">🧵 A trace through an agent</h3>
      ${trace({ title: "“Something with fish, not too smelly”", id: "c5d1e9a73b8f46d2a0c4e6f81b3d5a79", spans: [
        { n: "invoke_agent pizza-helper", svc: "assistant", s: 0, d: 7200, at: { "gen_ai.operation.name": "invoke_agent", "gen_ai.agent.name": "pizza-helper" }, t: "The whole conversation turn." },
        { n: "chat <model>", svc: "llm", s: 20, d: 1900, p: 0, at: { "gen_ai.operation.name": "chat", "gen_ai.usage.input_tokens": "1,240", "gen_ai.usage.output_tokens": "38" }, t: "The model decides: “I need the menu.”" },
        { n: "execute_tool get_menu", svc: "assistant", s: 1930, d: 60, p: 0, at: { "gen_ai.tool.name": "get_menu" }, t: "A normal call to our own service. Fast." },
        { n: "chat <model>", svc: "llm", s: 2000, d: 2100, p: 0, at: { "gen_ai.usage.input_tokens": "4,870", "gen_ai.usage.output_tokens": "41" }, t: "Look at the input: the <b>whole menu</b> came along. Four times as many tokens." },
        { n: "execute_tool check_stock", svc: "assistant", s: 4110, d: 480, p: 0, err: true, at: { "gen_ai.tool.name": "check_stock", "error.type": "timeout" }, t: "The tool didn't answer. So the model has to think again." },
        { n: "execute_tool check_stock", svc: "assistant", s: 4600, d: 90, p: 0, at: { "gen_ai.tool.name": "check_stock" }, t: "Second try." },
        { n: "chat <model>", svc: "llm", s: 4700, d: 2480, p: 0, at: { "gen_ai.usage.input_tokens": "5,120", "gen_ai.usage.output_tokens": "164" }, t: "“How about our tuna pizza with lemon?” 🐟🍋" },
      ], note: "Three model calls, three tool calls. The names come from OpenTelemetry's GenAI conventions." })}
    </div>
    <div class="block"><h3 class="block-title">🏷️ The vocabulary (still growing!)</h3>
      ${table(["Attribute", "Says"], [
        ["<code>gen_ai.operation.name</code>", "<code>chat</code>, <code>embeddings</code>, <code>invoke_agent</code>, <code>execute_tool</code>"],
        ["<code>gen_ai.provider.name</code>, <code>gen_ai.request.model</code>, <code>gen_ai.response.model</code>", "who answered"],
        ["<code>gen_ai.usage.input_tokens</code>, <code>gen_ai.usage.output_tokens</code>", "how much was read and written = the bill"],
        ["<code>gen_ai.usage.cache_read.input_tokens</code>", "how much of it came cheaply from the cache"],
        ["metric <code>gen_ai.client.operation.duration</code>", "how long calls take"],
        ["metric <code>gen_ai.server.time_to_first_token</code>", "how long until the first word appears"],
      ])}
      <p>⚠️ As of December 2026 these conventions are still marked <b>“Development”</b> and live in their own repository (<code>semantic-conventions-genai</code>). Names may change. Pin your library versions, and don't build alerts on them without a plan B.</p>
    </div>
    <div class="block"><h3 class="block-title">📏 What's worth watching</h3>
      ${flips([
        { e: "🪙", t: "Tokens per answer", c: "var(--n-yellow)", back: "<p>Suddenly three times as many? Somebody has put the whole manual into the prompt. Split by feature and by customer plan (not by customer ID on a metric!).</p>" },
        { e: "🔁", t: "Steps per task", c: "var(--n-orange)", back: "<p>An agent going round in circles is expensive and useless. Set an upper limit, and alert when it's reached often.</p>" },
        { e: "⏱️", t: "Time to the first word", c: "var(--n-blue)", back: "<p>People wait patiently once something starts to appear. This number is felt more than the total time.</p>" },
        { e: "👍", t: "Was it any good?", c: "var(--n-green)", back: "<p>Thumbs up or down, “order completed?”, automatic tests with known questions. Tie the result to the <code>trace_id</code>, then you can read exactly the bad ones.</p>" },
        { e: "🛠️", t: "Tool errors", c: "var(--n-pink)", back: "<p>Often it's not the model that's stupid, but a tool that returns rubbish.</p>" },
      ])}
      <p>🔒 <b>Should questions and answers be recorded?</b> By default the conventions say <b>no</b>, and that's good: people tell chatbots a lot. If you need it, then switch it on deliberately, with consent, a short lifetime and few readers ({{ch:privacy}}).</p>
      ${deeper([["🧠 The AI Sketchbook", "../AI/index.html"]])}
    </div>
    ${quiz([
      { q: "Why do agents need traces more than ordinary programs?", opts: ["They're newer", "They choose their own path, and it's different every time", "They have no logs"], ok: 1, why: "You can't look up the path in the source code." },
      { q: "The bill triples, and the number of questions stays the same. What do you check?", opts: ["Input tokens per call and steps per task", "The colour of the dashboard", "The CPU"], ok: 0, why: "Either the prompts have grown or the agent is going in circles." },
    ])}
    ${recap(["An agent's path is different every time: a trace tells its story.", "Watch tokens, steps, time to the first word, tool errors and quality.", "GenAI conventions are still in development.", "Don't record content by default."])}`,
  });

  OB.add({
    id: "watch-watcher", part: "pro", level: 3, minutes: 7,
    title: "Who watches the watcher?",
    tag: "No alarm can mean: all is well. Or: the alarm is broken.",
    html: () => `
    <div class="split">
      <div>
        <p>The dashboard has been quiet since yesterday. No errors! How nice! 🎉</p>
        <p>…then you notice: there are no <b>successes</b> either. The Collector has been down since yesterday. <span class="hl">Silence isn't good news. Silence is no news.</span></p>
        <p>So the watchman needs a watchman of his own. A tiny one is enough.</p>
      </div>
      ${stage("watch-watcher", "The watchman's watchman", "press a button")}
    </div>
    ${eli5(`<p>A smoke detector <b>beeps</b> when its battery is nearly empty. 🔋 Clever, isn't it? It doesn't simply go silent, because then you'd think that everything's fine.</p>`, "🔋")}
    <div class="block"><h3 class="block-title">🩺 The Collector's own pulse</h3>
      <p>The Collector measures itself and shows its numbers on port <b>8888</b>. These are the ones that matter (Prometheus adds <code>_total</code> to the counters):</p>
      ${table(["Number", "Asks", "Worry when"], [
        ["<code>otelcol_receiver_accepted_spans</code>", "how much is coming in?", "suddenly nothing"],
        ["<code>otelcol_receiver_refused_spans</code>", "how much are we refusing?", "more than 0: usually the <code>memory_limiter</code>"],
        ["<code>otelcol_exporter_sent_spans</code>", "how much is going out?", "clearly less than in, without a filter being the reason"],
        ["<code>otelcol_exporter_queue_size</code> ÷ <code>…_queue_capacity</code>", "how full is the waiting room?", "above 80 %"],
        ["<code>otelcol_exporter_enqueue_failed_spans</code>", "how many didn't even fit in?", "more than 0: data is being <b>lost</b>"],
        ["<code>otelcol_exporter_send_failed_spans</code>", "does the backend refuse?", "rising steadily"],
        ["<code>otelcol_process_memory_rss</code>", "memory", "close to the limit"],
      ], "The same names exist for <code>_metric_points</code> and <code>_log_records</code>.")}
      ${$yaml`
        service:
          telemetry:
            metrics:
              level: normal
              readers:
                - pull:
                    exporter:
                      prometheus:
                        host: 0.0.0.0        # default is localhost only
                        port: 8888
      `}
    </div>
    <div class="block"><h3 class="block-title">🫀 The heartbeat alarm</h3>
      <p>Turn it around: one alert that <b>always</b> fires. It goes to a small service outside your own house. If it <b>stops</b> arriving, that service calls you. That's called a <b>dead man's switch</b>.</p>
      ${$yaml`
        - alert: Watchdog
          expr: vector(1)                  # always true
          labels: { severity: heartbeat }
        - alert: NoOrdersAtAll
          expr: absent_over_time(http_server_request_duration_seconds_count{http_route="/orders"}[10m])
          labels: { severity: page }       # the number itself is gone!
      `}
      ${dodont(["monitor your monitoring from <b>outside</b>: other cluster, other provider", "send a test span every minute and check that it can be found at the other end", "alert on “nothing's coming in any more”"], ["let the Collector send its own distress call through itself", "send the Collector's traces into its own pipeline: every span makes a new span, forever 🌀"])}
    </div>
    <div class="block"><h3 class="block-title">🚨 When it's stuck: go along the pipe</h3>
      ${steps([
        ["Does the app send anything?", "Set <code>OTEL_TRACES_EXPORTER=console</code> and look. Nothing? Then it's the SDK or the sampler."],
        ["Does it arrive?", "<code>otelcol_receiver_accepted_spans</code> rises? If not: port, protocol, firewall ({{ch:otlp}})."],
        ["Does it survive the processing?", "Put a <code>debug</code> exporter next to the real one. Missing? Then a filter or sampler is too greedy."],
        ["Does it go out?", "<code>send_failed</code> rises? Key, address, size limit: see the Collector's own log."],
        ["Does the backend take it?", "Old timestamps and wrong clocks like to disappear silently."],
      ])}
    </div>
    ${quiz([
      { q: "The error chart shows a flat 0 since midnight. What do you check?", opts: ["Nothing, how lovely", "Whether any requests are being counted at all", "The weather"], ok: 1, why: "0 of 10,000 is great. 0 of 0 is a dead Collector." },
      { q: "<code>enqueue_failed</code> is rising. What does it mean?", opts: ["The waiting room is full and data is being thrown away", "Faster export", "A login problem"], ok: 0, why: "Bigger queue, more Collectors, less data, or a faster backend." },
    ])}
    ${recap(["Silence isn't good news.", "Watch: accepted, refused, queue size, enqueue_failed, send_failed.", "A heartbeat alarm from outside tells you when the whole system is dead.", "Looking for lost spans? Go along the pipe, step by step."])}`,
  });
})();
