/* Part 4 · The Collector — collector, config, transform, sampling, deploy, backends */
(function () {
  const { stage, eli5, flips, table, quiz, recap, term, comic, flow, sketch, cells, steps, seq, dodont, tabs, stepper, lab, trace, deeper } = OB;

  OB.add({
    id: "collector", part: "collector", level: 1, minutes: 8,
    title: "The Collector: the post office",
    tag: "One program in the middle that takes everything in, tidies it up and passes it on.",
    html: () => `
    <div class="split">
      <div>
        <p>Your services could send their data straight to the backend. It works. Until you have 30 services and want to change <b>one thing</b>: a new address, a secret that has to be removed, less data…</p>
        <p>So we put a <b>post office</b> in the middle: the <b>OpenTelemetry Collector</b>. Services hand in their envelopes next door and go back to work at once. <span class="hl">Everything else is the post office's problem.</span></p>
        <p>It's one single program, free, written in Go, and it speaks about a hundred dialects.</p>
      </div>
      ${stage("collector", "Colly's post office", "press a button")}
    </div>
    ${eli5(`<p>Imagine you had to carry every postcard to Australia yourself. ✈️ No thanks!</p><p>You throw it into the box at the corner. The post office sorts it, sticks on what's missing, throws out junk mail, waits if the plane is late, and sends it off in a big bag together with others. <b>You're back home after two minutes.</b></p>`, "📮")}
    <div class="block"><h3 class="block-title">🏤 The rooms of the post office</h3>
      ${flow([{ e: "📥", t: "Receivers", s: "the counters where mail comes in", c: "var(--n-blue)" }, { e: "🧹", t: "Processors", s: "sort, stamp, throw away", c: "var(--n-yellow)" }, { e: "📤", t: "Exporters", s: "the vans outside", c: "var(--n-green)" }], "One such line is called a <b>pipeline</b>. There's at least one per signal.")}
      ${term([
        ["📥 Receiver", "Gets data: waits for it (<code>otlp</code>) or goes and fetches it (<code>prometheus</code>, <code>host_metrics</code>, <code>file_log</code>).", "var(--n-blue)"],
        ["🧹 Processor", "Changes data on the way: adds, deletes, filters, samples. <b>The order matters!</b>", "var(--n-yellow)"],
        ["📤 Exporter", "Sends data on: <code>otlp_http</code>, <code>otlp_grpc</code>, <code>debug</code> (prints to the screen), and many vendors.", "var(--n-green)"],
        ["🔀 Connector", "An exporter for one pipeline and a receiver for the next. <code>span_metrics</code> counts spans and turns them into metrics.", "var(--n-pink)"],
        ["🧩 Extension", "Not about data, but about the building: <code>health_check</code>, login, disk storage.", "var(--n-purple)"],
      ])}
    </div>
    <div class="block"><h3 class="block-title">🧱 Build one yourself</h3>
      ${lab("pipeline", "The pipeline builder", "Put the parts into the rooms and send some mail through")}
    </div>
    <div class="block"><h3 class="block-title">📦 Which one do I download?</h3>
      ${table(["Distribution", "What's inside", "For"], [
        ["<code>otelcol</code> (core)", "the essentials: OTLP and a few more", "small and simple"],
        ["<code>otelcol-contrib</code>", "nearly everything anybody ever wrote", "learning and trying out"],
        ["<code>otelcol-k8s</code>", "what you need on Kubernetes", "clusters"],
        ["your own, built with <b>OCB</b>", "exactly what you use", "production: smaller, fewer security holes"],
        ["from a vendor", "theirs, with support", "if you're with them anyway"],
      ])}
      ${$sh`
        $ docker run --rm -p 4317:4317 -p 4318:4318 \
            -v ./config.yaml:/etc/otelcol-contrib/config.yaml \
            otel/opentelemetry-collector-contrib:0.167.0
      `}
      <p class="muted">The Collector is still at version 0.x, although thousands of companies rely on it every day. Every part has its <b>own</b> stability badge. Read the changelog before you update.</p>
    </div>
    <div class="block"><h3 class="block-title">🤔 Do I need one?</h3>
      ${dodont(["more than a handful of services", "you want to remove secrets, filter or sample in one place", "data comes from files, hosts or Prometheus pages too", "the keys for the backend shouldn't be in every app"], ["you have one little service and one backend: send directly and be happy", "you're just trying things out: the <code>otel-lgtm</code> container already has one inside"])}
    </div>
    ${quiz([
      { q: "The backend moves to a new address. You have 40 services and a Collector. What do you change?", opts: ["40 services", "One exporter line in the Collector", "Nothing is possible"], ok: 1, why: "That's the whole point of the post office." },
      { q: "Which part turns spans into metrics?", row: true, opts: ["A receiver", "A connector", "An extension"], ok: 1, why: "<code>span_metrics</code>: end of the trace pipeline, start of the metrics pipeline." },
    ])}
    ${recap(["Receiver → processor → exporter = a pipeline.", "Services hand in their data quickly and forget about it. Retries, secrets and routes live in the Collector.", "Core to keep it small, contrib to try things, your own build for production."])}`,
  });

  OB.add({
    id: "config", part: "collector", level: 2, minutes: 10,
    title: "Writing the Collector config",
    tag: "One YAML file, two halves. And the mistake everyone makes the first time.",
    html: () => `
    <div class="split">
      <div>
        <p>The whole post office is described in <b>one YAML file</b>. It has two halves:</p>
        <p>In the first you <b>hire</b> people: receivers, processors, exporters. In the second, <code>service</code>, you make the <b>duty roster</b>: who works in which pipeline, and in what order.</p>
        <p><span class="hl">Hired but not on the roster = sits at home.</span> No error, no warning, simply no effect. That's the mistake everyone makes once.</p>
      </div>
      ${stage("config", "The duty roster", "press a button")}
    </div>
    ${eli5(`<p>The football coach has 20 players in the squad. But only those whose names are on the <b>team sheet</b> are allowed on the pitch. ⚽</p><p>“Coach, why am I not playing?” “You're in the squad, but you're not on the sheet!”</p>`, "📋")}
    <div class="block"><h3 class="block-title">📄 A solid basic config</h3>
      ${$yaml`
        receivers:
          otlp:
            protocols:
              grpc:
                endpoint: 0.0.0.0:4317
              http:
                endpoint: 0.0.0.0:4318

        processors:
          memory_limiter:            # emergency brake, always first
            check_interval: 1s
            limit_percentage: 80
            spike_limit_percentage: 20
          resource:                  # stamp on every envelope
            attributes:
              - key: deployment.environment.name
                value: production
                action: upsert

        exporters:
          otlp_http:
            endpoint: https://backend.example:4318
            headers:
              api-key: \${env:BACKEND_KEY}
            sending_queue:           # waiting room + big bags
              enabled: true
              batch:
                enabled: true
            retry_on_failure:
              enabled: true
          debug:                     # prints to the screen, for testing

        extensions:
          health_check:
            endpoint: 0.0.0.0:13133

        service:                     # ← the duty roster
          extensions: [health_check]
          pipelines:
            traces:
              receivers: [otlp]
              processors: [memory_limiter, resource]
              exporters: [otlp_http]
            metrics:
              receivers: [otlp]
              processors: [memory_limiter, resource]
              exporters: [otlp_http]
            logs:
              receivers: [otlp]
              processors: [memory_limiter, resource]
              exporters: [otlp_http, debug]
      `}
      ${$sh`
        $ otelcol-contrib validate --config=config.yaml     # check before you start it
      `}
    </div>
    <div class="block"><h3 class="block-title">🩺 Config doctor</h3>
      <p>Five configs, five mistakes. They're the ones that really turn up in every forum.</p>
      ${lab("doctor", "Find the mistake", "Tap the line that's wrong")}
    </div>
    <div class="block"><h3 class="block-title">🆕 “My tutorial looks different!”</h3>
      ${table(["You read", "Today", "What's going on"], [
        ["<code>processors: [batch]</code> everywhere", "<code>sending_queue</code> with <code>batch</code> on the exporter", "the <code>batch</code> processor was <b>deprecated in November 2026</b>. It still works, removal is planned for spring 2027"],
        ["<code>otlphttp</code>, <code>otlp</code> (exporter)", "<code>otlp_http</code>, <code>otlp_grpc</code>", "parts now have names_with_underscores. The old ones still work as nicknames"],
        ["<code>filelog</code>, <code>hostmetrics</code>, <code>k8sattributes</code>", "<code>file_log</code>, <code>host_metrics</code>, <code>k8s_attributes</code>", "same thing"],
        ["<code>logging</code> exporter", "<code>debug</code>", "removed long ago"],
        ["<code>jaeger</code> exporter", "<code>otlp_grpc</code>", "Jaeger understands OTLP itself"],
      ])}
      <p>Why did <code>batch</code> have to go? It said “got it!” to the sender and only <b>then</b> collected in memory. If the Collector died at that moment, the data was lost and nobody knew. The queue on the exporter does better, and can even live <b>on disk</b>:</p>
      ${$yaml`
        extensions:
          file_storage:
            directory: /var/lib/otelcol

        exporters:
          otlp_http:
            endpoint: https://backend.example:4318
            sending_queue:
              enabled: true
              storage: file_storage     # survives a restart
              batch:
                enabled: true
      `}
    </div>
    <div class="block"><h3 class="block-title">🔢 The right order of processors</h3>
      ${flow([{ e: "🛑", t: "memory_limiter", s: "brake first", c: "var(--n-red)" }, { e: "🏷️", t: "k8s_attributes, resource", s: "who is it?", c: "var(--n-yellow)" }, { e: "🗑️", t: "filter", s: "throw out junk early", c: "var(--n-orange)" }, { e: "✂️", t: "transform, redaction", s: "tidy up, remove secrets", c: "var(--n-pink)" }, { e: "🎲", t: "tail_sampling", s: "choose at the end", c: "var(--n-purple)" }], "The order in the <code>processors: […]</code> list is the order in which the mail walks through.")}
    </div>
    ${quiz([
      { q: "You wrote a <code>filter</code> processor, but nothing gets filtered. First thing to check:", opts: ["Is it listed in service.pipelines?", "Is the disk full?", "Is the Collector too old?"], ok: 0, why: "Hired, but not on the roster." },
      { q: "Where does <code>memory_limiter</code> belong?", row: true, opts: ["First", "Last", "Doesn't matter"], ok: 0, why: "It must be able to say “stop!” before other processors do work and fill the memory." },
      { q: "Receiver listens on <code>localhost:4317</code> inside a container. Other containers get “connection refused”. Why?", opts: ["localhost means only this container: use 0.0.0.0", "The port is wrong", "gRPC is forbidden"], ok: 0, why: "Since 2024 the default is localhost, for safety. In containers you open it on purpose." },
    ])}
    ${recap(["First define the parts, then list them under <code>service.pipelines</code>. Both!", "<code>memory_limiter</code> first. Batching lives in the exporter's <code>sending_queue</code>, no longer in the <code>batch</code> processor.", "<code>otelcol validate</code> before every start, <code>debug</code> exporter when in doubt."])}`,
  });

  OB.add({
    id: "transform", part: "collector", level: 3, minutes: 9,
    title: "Tidying up on the way: OTTL",
    tag: "A tiny language for “if this, then change that”. Throw away noise, rename, hide secrets.",
    html: () => `
    <div class="split">
      <div>
        <p>Data is never as tidy as you'd like. Health checks by the thousand. A team that writes <code>enviroment</code>. A card number in a URL.</p>
        <p>You could ask 30 teams to fix it. Or you do it <b>once, in the Collector</b>, with a small language called <b>OTTL</b> (OpenTelemetry Transformation Language). It's been stable (1.0) since 2026.</p>
        <p>Two processors use it: <span class="hl"><code>filter</code> throws away, <code>transform</code> changes</span>.</p>
      </div>
      ${stage("transform", "The sorting belt", "press a button")}
    </div>
    ${eli5(`<p>At the post office stands a very precise robot. 🤖 You give it notes such as:</p><p>“If the letter is an <b>advert</b>: into the bin.”<br>“If it says ‘Grt. Britain’: write ‘Great Britain’.”<br>“If you see a <b>PIN</b>: black marker over it!”</p><p>It reads every note for every letter, and never gets bored.</p>`, "🤖")}
    <div class="block"><h3 class="block-title">🧪 Try it</h3>
      ${lab("ottl", "OTTL playground", "A small interpreter: write rules and see what they do to three spans")}
    </div>
    <div class="block"><h3 class="block-title">🗑️ filter: a match means “away with it”</h3>
      ${$yaml`
        processors:
          filter/noise:
            trace_conditions:
              - span.attributes["url.path"] == "/healthz"
              - span.attributes["http.route"] == "/metrics"
            log_conditions:
              - log.severity_number < SEVERITY_NUMBER_INFO
            metric_conditions:
              - IsMatch(metric.name, "^noisy\\.library\\..*")
      `}
      <p>⚠️ Read it as “<b>drop if…</b>”. Several lines are joined with <b>or</b>. And think of the family: drop a span in the middle, and its children have lost their parent.</p>
    </div>
    <div class="block"><h3 class="block-title">✂️ transform: function(…) where condition</h3>
      ${$yaml`
        processors:
          transform/tidy:
            error_mode: ignore           # one strange span mustn't stop the rest
            trace_statements:
              # card numbers in addresses → ****
              - replace_pattern(span.attributes["url.full"], "card=[0-9]+", "card=****")
              # fix a typo from team B
              - set(resource.attributes["deployment.environment.name"], resource.attributes["enviroment"]) where resource.attributes["enviroment"] != nil
              - delete_key(resource.attributes, "enviroment")
              # IDs in span names → groups
              - replace_pattern(span.name, "/orders/[0-9]+", "/orders/{id}")
            metric_statements:
              # one label less = many series less
              - delete_key(datapoint.attributes, "customer.id")
      `}
      ${table(["Path", "Is"], [
        ["<code>resource.attributes[\"…\"]</code>", "who's sending"],
        ["<code>span.name</code>, <code>span.attributes[\"…\"]</code>, <code>span.status.code</code>", "a span"],
        ["<code>log.body</code>, <code>log.attributes[\"…\"]</code>, <code>log.severity_number</code>", "a log record"],
        ["<code>metric.name</code>, <code>datapoint.attributes[\"…\"]</code>", "a metric and its points"],
      ])}
      <p class="muted">Careful with deleting labels from metrics: two lines that now look the same have to be <b>added up</b>, or they collide. There's a function for it: <code>aggregate_on_attributes("sum", …)</code>. Even better: drop the label at the source with a view ({{ch:metrics-code}}).</p>
    </div>
    <div class="block"><h3 class="block-title">🧰 For the common jobs there are ready-made helpers</h3>
      ${flips([
        { e: "☸️", t: "k8s_attributes", c: "var(--n-blue)", back: "<p>Looks at the sender's IP, asks Kubernetes “who's that?”, and stamps pod, namespace and deployment on everything. Needs permission to ask (RBAC).</p>" },
        { e: "🔍", t: "resource_detection", c: "var(--n-green)", back: "<p>“Where am I?” Finds out host name, cloud provider, region and zone by itself.</p>" },
        { e: "🖍️", t: "redaction", c: "var(--n-pink)", back: "<p>Lets only listed attributes through, and blacks out values that look like card numbers. More in {{ch:privacy}}.</p>" },
        { e: "🔀", t: "routing (connector)", c: "var(--n-yellow)", back: "<p>Sends team A's data here, team B's there.</p>" },
      ])}
    </div>
    ${quiz([
      { q: "<code>filter</code> with <code>span.attributes[\"url.path\"] == \"/healthz\"</code>. What's left over?", opts: ["Only the health checks", "Everything except the health checks", "Nothing"], ok: 1, why: "Match = drop. The most common mix-up." },
      { q: "Where should a secret be removed, if at all possible?", opts: ["In the dashboard", "As early as possible: in the app, with the Collector as a safety net", "In the backend, at night"], ok: 1, why: "What was never sent can't leak." },
    ])}
    ${recap(["<b>filter</b>: match = drop. <b>transform</b>: change something, <code>where</code> a condition holds.", "Paths say what you mean: <code>resource.</code>, <code>span.</code>, <code>log.</code>, <code>datapoint.</code>", "Tidy up in one place, but tell the teams. The best fix is at the source."])}`,
  });

  OB.add({
    id: "sampling", part: "collector", level: 3, minutes: 10,
    title: "Sampling: which traces do we keep?",
    tag: "Ten thousand boring traces and one exciting one. Guess which one you should keep.",
    html: () => `
    <div class="split">
      <div>
        <p>10,000 orders an hour. 9,950 look the same: green, quick, boring. You don't need to keep them all, and it would cost a fortune.</p>
        <p><b>Sampling</b> means: keep some, drop the rest. The question is <b>when</b> you decide:</p>
        <ul><li>🎲 <b>Head</b>: right at the start, by rolling dice.</li><li>🔎 <b>Tail</b>: at the end, when you know <span class="hl">how the story turned out</span>.</li></ul>
      </div>
      ${stage("sampling", "Fishing for the red one", "press a button")}
    </div>
    ${eli5(`<p>You're back from your holiday with 2,000 photos. Nobody wants to see them all.</p><p><b>Head:</b> before pressing the button you roll a dice. Six? Take the picture. Cheap, but maybe you miss the whale. 🐋</p><p><b>Tail:</b> you take all the pictures, look at them in the evening, and keep whales, sunsets and three random ones. Much better, but you need a big memory card.</p>`, "📸")}
    <div class="block"><h3 class="block-title">⚖️ Head against tail</h3>
      ${lab("sampling", "The sampling machine", "The same 400 traces, two ways of choosing")}
      ${table(["", "🎲 Head", "🔎 Tail"], [
        ["Decides", "in the SDK, at the first span", "in the Collector, after about 30 s"],
        ["Knows about errors and slowness", { c: "no", t: "no" }, { c: "yes", t: "yes" }],
        ["Costs", { c: "yes", t: "almost nothing" }, { c: "no", t: "memory, and everything travels to the Collector" }],
        ["Is", "one environment variable", "a system you have to look after"],
      ])}
    </div>
    <div class="block"><h3 class="block-title">🎲 Head: two lines</h3>
      ${code({ lang: "props", title: "in the first service of the chain" })`
        OTEL_TRACES_SAMPLER=parentbased_traceidratio
        OTEL_TRACES_SAMPLER_ARG=0.10
      `}
      <p><b>parentbased</b> is the important word: “If somebody called me, I do what <b>they</b> decided. Only if I'm the first do I roll the dice.” The decision travels in the last two digits of <code>traceparent</code> ({{ch:context}}). Without it, every service would roll its own dice, and you'd get traces full of holes.</p>
      <p>Not set at all? The default is <code>parentbased_always_on</code>: keep everything. Perfect for starting out.</p>
    </div>
    <div class="block"><h3 class="block-title">🔎 Tail: policies in the Collector</h3>
      ${$yaml`
        processors:
          tail_sampling:
            decision_wait: 30s          # wait for latecomers
            num_traces: 50000           # how many fit into memory
            policies:
              - name: errors            # all the red ones
                type: status_code
                status_code: { status_codes: [ERROR] }
              - name: slow              # all the snails
                type: latency
                latency: { threshold_ms: 2000 }
              - name: rest              # and 5 % of the normal ones, for comparison
                type: probabilistic
                probabilistic: { sampling_percentage: 5 }
      `}
      <p>One policy says yes → the trace stays. In the trace view you'll then see plenty of errors. Don't be shocked, you chose them!</p>
    </div>
    <div class="block"><h3 class="block-title">🪤 Two traps</h3>
      ${sketch(660, 250, `
        <rect x="14" y="30" width="100" height="50" rx="10" fill="var(--n-yellow)" stroke="var(--ink)" stroke-width="2.5"/><text x="64" y="60" text-anchor="middle" style="fill:#14233f">gateway</text>
        <rect x="14" y="100" width="100" height="50" rx="10" fill="var(--n-blue)" stroke="var(--ink)" stroke-width="2.5"/><text x="64" y="130" text-anchor="middle" style="fill:#14233f">orders</text>
        <rect x="14" y="170" width="100" height="50" rx="10" fill="var(--n-pink)" stroke="var(--ink)" stroke-width="2.5"/><text x="64" y="200" text-anchor="middle" style="fill:#14233f">payments</text>
        <rect x="210" y="80" width="150" height="90" rx="12" fill="var(--n-green)" stroke="var(--ink)" stroke-width="2.5"/><text x="285" y="110" text-anchor="middle" style="fill:#14233f">Layer 1</text><text x="285" y="132" text-anchor="middle" font-size="13" style="fill:#14233f">load_balancing</text><text x="285" y="152" text-anchor="middle" font-size="13" style="fill:#14233f">sorts by trace_id</text>
        <rect x="470" y="30" width="170" height="80" rx="12" fill="var(--n-purple)" stroke="var(--ink)" stroke-width="2.5"/><text x="555" y="62" text-anchor="middle" style="fill:#14233f">Layer 2 · A</text><text x="555" y="86" text-anchor="middle" font-size="13" style="fill:#14233f">all of trace 4bf9…</text>
        <rect x="470" y="140" width="170" height="80" rx="12" fill="var(--n-purple)" stroke="var(--ink)" stroke-width="2.5"/><text x="555" y="172" text-anchor="middle" style="fill:#14233f">Layer 2 · B</text><text x="555" y="196" text-anchor="middle" font-size="13" style="fill:#14233f">all of trace 9c1f…</text>
        <path d="M116 55 L206 110 M116 125 H206 M116 195 L206 145 M362 112 L466 72 M362 140 L466 180" stroke="var(--ink)" stroke-width="2.5" marker-end="url(#arr)"/>`, "Trap 1: all spans of one trace have to reach the <b>same</b> Collector. With several, you need a sorting layer in front.")}
      ${sketch(640, 170, `
        <rect x="14" y="60" width="100" height="50" rx="10" fill="var(--n-yellow)" stroke="var(--ink)" stroke-width="2.5"/><text x="64" y="90" text-anchor="middle" style="fill:#14233f">spans</text>
        <rect x="190" y="18" width="190" height="50" rx="10" fill="var(--n-green)" stroke="var(--ink)" stroke-width="2.5"/><text x="285" y="48" text-anchor="middle" style="fill:#14233f">① count all of them</text>
        <rect x="190" y="104" width="190" height="50" rx="10" fill="var(--n-purple)" stroke="var(--ink)" stroke-width="2.5"/><text x="285" y="134" text-anchor="middle" style="fill:#14233f">② then sample</text>
        <path d="M116 78 L186 46 M116 94 L186 126 M382 43 H470 M382 129 H470" stroke="var(--ink)" stroke-width="2.5" marker-end="url(#arr)"/>
        <text x="480" y="48">📈 true numbers</text><text x="480" y="134">🧵 a few examples</text>`, "Trap 2: if you turn spans into metrics, count <b>before</b> sampling. Otherwise your chart says “half of all orders fail”.")}
    </div>
    ${quiz([
      { q: "Which kind can keep <b>all</b> failed orders?", row: true, opts: ["Head", "Tail", "Both"], ok: 1, why: "At the start nobody knows how it will end." },
      { q: "Three Collectors with tail sampling behind an ordinary load balancer. What goes wrong?", opts: ["Nothing", "Each sees only part of a trace and decides on half the story", "They're too slow"], ok: 1, why: "First sort by trace_id (the <code>load_balancing</code> exporter), then decide." },
      { q: "You keep 10 % of traces. How many orders did the shop get?", opts: ["Count the traces", "Look at the metric: it counts all of them", "Impossible to say"], ok: 1, why: "Metrics aren't sampled. That's why they belong together." },
    ])}
    ${recap(["<b>Head</b>: cheap, blind. <b>Tail</b>: clever, needs memory and care.", "Always <code>parentbased</code>, otherwise traces get holes.", "Tail: keep errors, slow ones and a few normal ones. All spans of a trace to the same Collector.", "Count first, sample after."])}`,
  });

  OB.add({
    id: "deploy", part: "collector", level: 3, minutes: 8,
    title: "Where does the Collector live?",
    tag: "Next door, in the centre, or both. With a tour of Kubernetes.",
    html: () => `
    <div class="split">
      <div>
        <p>One post office for the whole country? Or a letter box on every corner? Most teams end up with <b>both</b>:</p>
        <ul><li>🏘️ <b>Agent</b>: a small Collector on <b>every machine</b>. Takes data from the neighbours, also collects host numbers and log files.</li><li>🏢 <b>Gateway</b>: a few bigger ones <b>in the middle</b>. They do the thinking: tail sampling, secrets, routes.</li></ul>
        <p>Start small. <span class="hl">One gateway is enough for a surprisingly long time.</span></p>
      </div>
      ${stage("deploy", "Letter boxes and the sorting centre", "press a button")}
    </div>
    ${eli5(`<p>On every corner there's a <b>letter box</b>. It's close by, so you get rid of your letter quickly. In the evening everything goes to the <b>big sorting centre</b> at the edge of town, where the clever machines are. 📮 → 🏢</p>`, "🏘️")}
    <div class="block"><h3 class="block-title">🗺️ The patterns</h3>
      ${tabs([
        { label: "1 · None", html: flow([{ e: "📦", t: "App", s: "", c: "var(--n-yellow)" }, { e: "🗄️", t: "Backend", s: "", c: "var(--n-purple)" }], "For trying out and for tiny projects. Every app knows the key and the address.") },
        { label: "2 · Gateway", html: flow([{ e: "📦", t: "Apps", s: "", c: "var(--n-yellow)" }, { e: "🏢", t: "Gateway", s: "2 or 3 replicas", c: "var(--n-green)" }, { e: "🗄️", t: "Backend", s: "", c: "var(--n-purple)" }], "The best first step. One place for everything. What's missing: log files and host metrics.") },
        { label: "3 · Agent + gateway", html: flow([{ e: "📦", t: "Apps", s: "", c: "var(--n-yellow)" }, { e: "🏘️", t: "Agent", s: "one per node", c: "var(--n-blue)" }, { e: "🏢", t: "Gateway", s: "", c: "var(--n-green)" }, { e: "🗄️", t: "Backend", s: "", c: "var(--n-purple)" }], "The classic for production. Short ways, host data included, thinking in the centre.") },
        { label: "4 · Sidecar", html: flow([{ e: "📦", t: "App", s: "", c: "var(--n-yellow)" }, { e: "🛵", t: "Collector in the same pod", s: "", c: "var(--n-blue)" }, { e: "🗄️", t: "Backend", s: "", c: "var(--n-purple)" }], "One per pod. Costs the most. Useful where you aren't allowed on the node (serverless containers), or to separate teams strictly.") },
      ])}
    </div>
    <div class="block"><h3 class="block-title">☸️ On Kubernetes</h3>
      ${table(["Job", "Kind", "Because"], [
        ["logs, host and kubelet metrics, OTLP from the neighbours", "<b>DaemonSet</b>", "exactly one per node"],
        ["gateway", "<b>Deployment</b> + autoscaler", "can grow"],
        ["tail sampling", "second layer behind <code>load_balancing</code>", "all spans of a trace in one place"],
        ["cluster metrics and events", "<b>Deployment with 1 replica</b>", "two of them would count everything twice"],
      ])}
      ${$sh`
        $ helm repo add open-telemetry https://open-telemetry.github.io/opentelemetry-helm-charts
        $ helm install otel-agent open-telemetry/opentelemetry-collector -f agent-values.yaml
      `}
      ${$yaml`
        # agent-values.yaml
        mode: daemonset
        image:
          repository: otel/opentelemetry-collector-k8s
        presets:
          logsCollection:       { enabled: true }   # reads the container logs
          kubernetesAttributes: { enabled: true }   # stamps pod, namespace, deployment
          hostMetrics:          { enabled: true }
          kubeletMetrics:       { enabled: true }
      `}
      <p>How does an app find the Collector <b>on its own node</b>? It asks Kubernetes for the node's address:</p>
      ${$yaml`
        env:
          - name: NODE_IP
            valueFrom: { fieldRef: { fieldPath: status.hostIP } }
          - name: OTEL_EXPORTER_OTLP_ENDPOINT
            value: http://$(NODE_IP):4317
      `}
      <p>The <b>OpenTelemetry Operator</b> goes a step further: it manages Collectors as Kubernetes objects, and puts the instrumentation into your pods ({{ch:zero-code}}).</p>
      ${deeper([["☸️ DaemonSets, probes and more", "../helm-k8/index.html"]])}
    </div>
    <div class="block"><h3 class="block-title">📏 How big?</h3>
      <p>There's no table that's always right, so measure. Some good habits:</p>
      ${dodont(["set a memory limit for the container <b>and</b> the <code>memory_limiter</code> (80 % of it)", "at least 2 gateway replicas, on different nodes", "watch the Collector itself ({{ch:watch-watcher}})", "roll out agent changes on one node first"], ["one giant Collector for everything", "tail sampling on the agents: they only see their own node's spans", "open ports 4317 and 4318 to the internet without a login"])}
      <p>You aren't alone with this: in the project's own survey, 65 % of the participants ran more than ten Collectors, and 81 % ran them on Kubernetes.</p>
    </div>
    ${quiz([
      { q: "Reading container logs on every node. Which workload?", row: true, opts: ["Deployment", "DaemonSet", "CronJob"], ok: 1, why: "The log files are on the node, so every node needs one." },
      { q: "The receiver for cluster metrics runs with 3 replicas. What do you see?", opts: ["Nothing special", "Every number three times", "Faster charts"], ok: 1, why: "All three ask the same Kubernetes API. One is enough." },
    ])}
    ${recap(["Agent = close by, one per machine. Gateway = central, does the thinking.", "Start with one gateway. Add agents when you want logs and host metrics.", "DaemonSet, Deployment, and exactly 1 replica for cluster metrics."])}`,
  });

  OB.add({
    id: "backends", part: "collector", level: 2, minutes: 8,
    title: "Where does it all end up?",
    tag: "OpenTelemetry collects but doesn't store. Here's the other half of the world.",
    html: () => `
    <div class="split">
      <div>
        <p>OpenTelemetry has no database and no dashboards. <b>On purpose!</b> It collects and delivers. Where to is up to you.</p>
        <p>That's a bit like electricity: the socket is standardised, and you choose the lamp. Want a different one tomorrow? Unplug, plug in.</p>
        <p>You can even use two at once. <span class="hl">Try the new one for a month while the old one keeps running.</span></p>
      </div>
      ${stage("backends", "The harbour", "send a ship")}
    </div>
    ${eli5(`<p>The postman brings the postcards. Whether you put them in a <b>shoebox</b>, in an <b>album</b> or on the <b>fridge</b> is none of his business. 🗃️</p>`, "🗃️")}
    <div class="block"><h3 class="block-title">🏠 Open source, run it yourself</h3>
      ${table(["Name", "Stores", "Good to know"], [
        ["🔥 <b>Prometheus</b>", "metrics", "the standard. Takes OTLP when started with <code>--web.enable-otlp-receiver</code>"],
        ["🪵 <b>Loki</b>", "logs", "keeps only a few labels in the index, cheap to store"],
        ["🧵 <b>Tempo</b>", "traces", "stores in cheap object storage"],
        ["📏 <b>Mimir</b>, <b>Thanos</b>, <b>VictoriaMetrics</b>", "metrics, lots of them", "for when one Prometheus isn't enough"],
        ["🕵️ <b>Jaeger</b>", "traces", "CNCF. Version 2 is built on the OTel Collector"],
        ["🖼️ <b>Grafana</b>", "nothing! It <b>shows</b>", "one window for all of them"],
        ["🧰 <b>SigNoz</b>, <b>Uptrace</b>, <b>OpenObserve</b>", "all in one", "one database, one interface"],
        ["🔎 <b>OpenSearch</b>, <b>Elastic</b>, <b>ClickHouse</b>", "logs and more", "often there already"],
      ])}
    </div>
    <div class="block"><h3 class="block-title">☁️ Or let somebody else do it</h3>
      <p>Grafana Cloud, Datadog, Honeycomb, New Relic, Dynatrace, Splunk, Elastic Cloud, and the tools of the big clouds (CloudWatch, Azure Monitor, Google Cloud Observability). All of them accept OTLP, either directly or through their own distribution.</p>
      ${table(["", "🏠 Run it yourself", "☁️ Buy it"], [
        ["Bill", "servers, disks, <b>your time</b>", "per GB, per host or per event"],
        ["Getting started", "days to weeks", "an afternoon"],
        ["At night", "you also look after the thing that looks after everything", "somebody else does"],
        ["Data stays with you", { c: "yes", t: "yes" }, { c: "mid", t: "read the contract (region, retention)" }],
      ])}
      <p>Honest advice for small teams: <b>buy it, or take a free tier</b>, and spend your time on your product. With OpenTelemetry you can always leave.</p>
    </div>
    <div class="block"><h3 class="block-title">🔌 Connecting: usually ten lines</h3>
      ${$yaml`
        exporters:
          otlp_http/metrics:
            endpoint: http://prometheus:9090/api/v1/otlp     # /v1/metrics is added
          otlp_http/logs:
            endpoint: http://loki:3100/otlp                  # /v1/logs is added
          otlp_grpc/traces:
            endpoint: tempo:4317
            tls: { insecure: true }                          # only inside your own network!
      `}
      <p>The slash gives a part a <b>second name</b>, so you can have several of the same kind.</p>
      <p>Prometheus writes a few things differently: <code>http.server.request.duration</code> in seconds becomes <code>http_server_request_duration_seconds</code>. And resource attributes go into a separate metric, <code>target_info</code>, unless you list them under <code>otlp.promote_resource_attributes</code>.</p>
    </div>
    <div class="block"><h3 class="block-title">🧭 Five questions before you choose</h3>
      ${steps([
        ["Can it take OTLP directly?", "If it wants its own agent everywhere, you're back in the cage."],
        ["What does it cost at <b>five times</b> the data?", "Because that's what you'll have in two years."],
        ["Can I search by <b>any</b> attribute?", "That's the difference between monitoring and observability."],
        ["One click from metric to trace to log?", "See {{ch:correlation}}."],
        ["How do I get out?", "Can dashboards and alerts be exported as files?"],
      ])}
    </div>
    ${quiz([
      { q: "Can you look at charts with OpenTelemetry alone?", opts: ["Yes, it has its own interface", "No, you need a backend", "Only on Linux"], ok: 1, why: "It collects and delivers. Storing and showing is somebody else's job." },
      { q: "You want to compare two vendors. Cleverest way?", opts: ["Instrument everything twice", "Two exporters in the Collector", "Change over on a Friday"], ok: 1, why: "The same data to both, and compare calmly." },
    ])}
    ${recap(["OTel = collect and deliver. Backend = store and show.", "Open source: Prometheus + Loki + Tempo + Grafana, Jaeger, SigNoz… or buy it.", "Two exporters side by side make a switch painless."])}`,
  });
})();
