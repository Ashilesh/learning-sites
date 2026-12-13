/* Part 6 · Going pro (2/2) — project, decisions, golden-rules, next */
(function () {
  const { stage, eli5, flips, table, quiz, recap, term, comic, flow, sketch, cells, steps, seq, dodont, tabs, stepper, lab, trace, checklist, deeper } = OB;

  OB.add({
    id: "project", part: "pro", level: 2, minutes: 15,
    title: "Your turn: the whole shop",
    tag: "Two services, a Collector and a telescope, on your own computer. In about an hour.",
    html: () => `
    <div class="split">
      <div>
        <p>Enough reading! We build a tiny Paws &amp; Pizza: <code>orders</code> calls <code>payments</code>. In front of the backend stands your own Collector.</p>
        <p>You need <b>Docker</b> and nothing else. Make a folder called <code>pizza</code> and put four files into it.</p>
        <p>At the end you'll have a trace across two programs, metrics, logs with trace numbers, and <span class="hl">a snail that you'll find yourself</span>.</p>
      </div>
      ${stage("project", "Build the shop", "put it together")}
    </div>
    <div class="block"><h3 class="block-title">🗺️ The plan</h3>
      ${flow([{ e: "📝", t: "orders", s: "Python, port 8000", c: "var(--n-yellow)" }, { e: "💳", t: "payments", s: "Python, sometimes slow", c: "var(--n-pink)", a: "HTTP" }, { e: "📮", t: "Collector", s: "your config", c: "var(--n-green)", a: "OTLP" }, { e: "🔭", t: "otel-lgtm", s: "Grafana, port 3000", c: "var(--n-purple)", a: "OTLP" }])}
    </div>
    <div class="block"><h3 class="block-title">📄 The four files</h3>
      ${tabs([
        { label: "1 · app.py", html: code({ lang: "py", title: "pizza/app.py: one file, two roles" })`
          import logging, os, random, time
          import requests
          from flask import Flask, jsonify
          from opentelemetry import metrics, trace

          ROLE = os.environ["OTEL_SERVICE_NAME"]
          app = Flask(__name__)
          logging.basicConfig(level=logging.INFO)
          log = logging.getLogger(ROLE)
          tracer = trace.get_tracer("pizza")
          orders = metrics.get_meter("pizza").create_counter("pizza.orders", unit="{order}")

          @app.get("/order/<size>")
          def order(size):
              trace.get_current_span().set_attribute("pizza.order.size", size)
              with tracer.start_as_current_span("check stock"):
                  time.sleep(0.02)
              r = requests.get(f"http://payments:8000/charge/{size}", timeout=5)
              ok = r.status_code == 200
              orders.add(1, {"pizza.order.size": size, "outcome": "ok" if ok else "failed"})
              (log.info if ok else log.error)("order %s", "done" if ok else "failed")
              return jsonify(ok=ok), 200 if ok else 502

          @app.get("/charge/<size>")
          def charge(size):
              with tracer.start_as_current_span("ask the bank") as span:
                  if size == "XL":                      # 🐌 psst…
                      span.set_attribute("bank.route", "old-mainframe")
                      time.sleep(1.5)
                  if random.random() < 0.1:
                      log.error("card declined")
                      return jsonify(error="declined"), 402
              return jsonify(ok=True)
        ` },
        { label: "2 · Dockerfile", html: code({ lang: "text", title: "pizza/Dockerfile" })`
          FROM python:3.13-slim
          WORKDIR /app
          RUN pip install flask requests opentelemetry-distro opentelemetry-exporter-otlp \
                          opentelemetry-instrumentation-logging
          RUN opentelemetry-bootstrap -a install
          COPY app.py .
          CMD ["opentelemetry-instrument", "flask", "--app", "app", "run", "--host", "0.0.0.0", "--port", "8000"]
        ` },
        { label: "3 · collector.yaml", html: $yaml`
          receivers:
            otlp:
              protocols:
                grpc: { endpoint: 0.0.0.0:4317 }
                http: { endpoint: 0.0.0.0:4318 }
          processors:
            memory_limiter: { check_interval: 1s, limit_mib: 400 }
            resource:
              attributes:
                - { key: deployment.environment.name, value: my-laptop, action: upsert }
          exporters:
            otlp_http:
              endpoint: http://lgtm:4318
              sending_queue: { enabled: true, batch: { enabled: true } }
            debug: {}
          service:
            pipelines:
              traces:  { receivers: [otlp], processors: [memory_limiter, resource], exporters: [otlp_http, debug] }
              metrics: { receivers: [otlp], processors: [memory_limiter, resource], exporters: [otlp_http] }
              logs:    { receivers: [otlp], processors: [memory_limiter, resource], exporters: [otlp_http] }
        ` },
        { label: "4 · compose.yaml", html: $yaml`
          x-otel: &otel
            OTEL_EXPORTER_OTLP_ENDPOINT: http://collector:4317
            OTEL_EXPORTER_OTLP_PROTOCOL: grpc
            OTEL_PYTHON_LOGGING_AUTO_INSTRUMENTATION_ENABLED: "true"
            OTEL_METRIC_EXPORT_INTERVAL: "10000"       # every 10 s instead of 60, for impatient people

          services:
            orders:
              build: .
              environment: { <<: *otel, OTEL_SERVICE_NAME: orders }
              ports: ["8000:8000"]
            payments:
              build: .
              environment: { <<: *otel, OTEL_SERVICE_NAME: payments }
            collector:
              image: otel/opentelemetry-collector-contrib:0.167.0
              command: ["--config=/etc/collector.yaml"]
              volumes: ["./collector.yaml:/etc/collector.yaml:ro"]
            lgtm:
              image: grafana/otel-lgtm:0.43.0
              ports: ["3000:3000"]
        ` },
      ])}
    </div>
    <div class="block"><h3 class="block-title">🚀 Start it and order pizza</h3>
      ${$sh`
        $ docker compose up --build -d
        $ for i in $(seq 1 60); do for s in S M L XL; do curl -s localhost:8000/order/$s; done; done
        # then open http://localhost:3000 (admin / admin) → Explore → Tempo
      `}
    </div>
    <div class="block"><h3 class="block-title">🎯 Your missions</h3>
      ${checklist("project", [
        "Find a trace with spans from <b>both</b> services",
        "Find the snail: which size is slow, and which attribute gives it away?",
        "Draw the p95 of the orders per second in Prometheus, grouped by route",
        "Find the log line of a failed order, and jump from it to the trace",
        "Remove <code>traceparent</code> on purpose: set <code>OTEL_PROPAGATORS=none</code> for <code>orders</code>. What happens to the traces?",
        "Add <code>tail_sampling</code>: keep errors and everything above 1 s, 10 % of the rest",
        "Black out <code>bank.route</code> in the Collector with <code>transform</code>",
        "Bonus: build an alert for “more than 5 % of orders fail”",
      ])}
      <p>Stuck? {{ch:watch-watcher}} has the list for “where are my spans?”. When you're finished: <code>docker compose down</code>.</p>
    </div>
    ${quiz([
      { q: "<code>orders</code> gets a 402 from <code>payments</code>. Which of the two spans turns red on its own?", opts: ["The client span in orders", "The server span in payments", "Both"], ok: 0, why: "4xx counts as an error for whoever <b>called</b>. The server did its job correctly." },
      { q: "Why send to the Collector and not straight to lgtm?", opts: ["It's required", "So you can filter, sample and switch backends without touching the apps", "It's faster"], ok: 1, why: "In this tiny example it would work without. In real life you'll be glad you have it." },
    ])}
    ${recap(["Two services, one Collector, one backend: that's already the complete architecture.", "Automatic first, then a few spans of your own.", "Break things on purpose. You learn most from that."])}`,
  });

  OB.add({
    id: "decisions", part: "pro", level: 2, minutes: 9,
    title: "Which way should I go?",
    tag: "Answer a few questions, and Otto suggests a setup.",
    html: () => `
    <div class="split">
      <div>
        <p>There's no “best” setup. A hobby project with a 40-node Collector fleet is just as silly as a bank that sends everything by hand.</p>
        <p>The right question is never “what do the big ones do?” but <span class="hl">“what hurts us right now?”</span> Solve that. Then look again.</p>
      </div>
      ${stage("decisions", "The signpost", "choose a road")}
    </div>
    ${eli5(`<p>To cross the pond you need a <b>rubber dinghy</b>. To cross the ocean you need a <b>ship</b>. Somebody who takes a cruise ship onto the pond is stuck, too. 🚣🚢</p>`, "🚣")}
    <div class="block"><h3 class="block-title">🦦 Ask Otto</h3>
      ${lab("advisor", "The setup advisor", "Five questions, one suggestion with reasons")}
    </div>
    <div class="block"><h3 class="block-title">🪜 The ladder: which step are you on?</h3>
      ${table(["Step", "You have", "Next"], [
        ["0️⃣", "<code>print</code> and hope", "structured logs + a health check"],
        ["1️⃣", "logs and a few charts", "automatic instrumentation, <code>service.name</code>, one Collector"],
        ["2️⃣", "traces across all services", "trace_id in logs, your own attributes, RED dashboard"],
        ["3️⃣", "everything linked", "SLOs, burn-rate alerts, runbooks, sampling"],
        ["4️⃣", "SLOs that people decide by", "self-service for teams, cost per team, conventions checked automatically"],
      ])}
      <p>From 0 to 1 takes a day. From 3 to 4 takes a year, and it's mostly about <b>people</b>, not about tools.</p>
    </div>
    <div class="block"><h3 class="block-title">🚚 Moving house: from the old agent to OTel</h3>
      ${steps([
        ["Put the Collector in between", "Many speak old dialects: there are receivers for Jaeger, Zipkin, Prometheus, StatsD, Datadog…"],
        ["Two exporters at once", "Old and new side by side. Nobody loses their dashboard."],
        ["Service by service", "Begin with a harmless one. Watch out for the propagation format: for a while, speak both."],
        ["Rebuild the five most important dashboards and alerts", "Not all 200. Nobody will miss the others."],
        ["Switch the old one off", "With a date! Otherwise you'll be paying twice in three years' time."],
      ])}
    </div>
    <div class="block"><h3 class="block-title">🤷 Often asked</h3>
      ${flips([
        { e: "🆚", t: "OpenTelemetry or Prometheus?", c: "var(--n-orange)", back: "<p><b>Both.</b> Prometheus stores and queries metrics superbly. OTel creates and carries all signals. They get along very well.</p>" },
        { e: "🏷️", t: "OTel SDK or vendor SDK?", c: "var(--n-blue)", back: "<p>OTel, unless you need something only the vendor has (session recordings, for instance). Then have both, but keep your own spans in OTel.</p>" },
        { e: "🕸️", t: "I have a service mesh. Do I still need it?", c: "var(--n-purple)", back: "<p>Yes. A mesh sees the calls <b>between</b> services, but not inside. And without your app passing on the headers, even the mesh's traces tear.</p>" },
        { e: "👴", t: "Is it worth it for a monolith?", c: "var(--n-green)", back: "<p>Yes! Database queries, outside calls, slow functions: all of that is there, too. And when you split it up later, you're ready.</p>" },
      ])}
    </div>
    ${quiz([
      { q: "Three people, one monolith, one database. What's enough?", opts: ["Agents, gateways, tail sampling", "Automatic instrumentation + a bought backend with a free tier", "Nothing at all"], ok: 1, why: "An afternoon's work, and you see nearly everything." },
      { q: "Moving from an old agent to OTel. What's the riskiest way?", opts: ["Service by service, both in parallel", "Everything on one weekend"], ok: 1, why: "If something's missing then, you're blind everywhere at the same time." },
    ])}
    ${recap(["Solve what hurts now, one step at a time.", "OTel <b>and</b> Prometheus, not either/or.", "Move with a Collector in between, both side by side, and an end date."])}`,
  });

  OB.add({
    id: "golden-rules", part: "pro", level: 2, minutes: 6,
    title: "The golden rules",
    tag: "Everything from this book on one wall.",
    html: () => `
    <div class="split">
      <div>
        <p>If you forget everything else, keep these twelve sentences. Every one of them has cost somebody a night's sleep.</p>
        <p>Print them, stick them up, argue about them. <span class="hl">And when you break one, do it on purpose.</span></p>
      </div>
      ${stage("golden-rules", "The hall of rules", "tap a tablet")}
    </div>
    <div class="block"><h3 class="block-title">🏛️ Twelve sentences</h3>
      ${term([
        ["1 · Begin at the customer", "Measure what people notice. Servers come second. {{ch:dashboards}}", "var(--n-yellow)"],
        ["2 · Every service has a name", "<code>service.name</code>, <code>service.version</code>, environment. Always, everywhere the same. {{ch:attributes}}", "var(--n-pink)"],
        ["3 · Never drop the baton", "Pass on <code>traceparent</code> through every proxy, queue and thread. {{ch:context}}", "var(--n-blue)"],
        ["4 · Automatic first, then by hand", "80 % for free, and then the 20 % only you know. {{ch:zero-code}}", "var(--n-green)"],
        ["5 · IDs on spans, never on metrics", "Or the monster will eat your memory. {{ch:cardinality}}", "var(--n-red)"],
        ["6 · Never trust an average", "p50 and p95, side by side. {{ch:percentiles}}", "var(--n-purple)"],
        ["7 · Logs are for machines, too", "Constant message, attributes, <code>trace_id</code>. {{ch:logs}}", "var(--n-orange)"],
        ["8 · Keep the strange ones", "All errors, all slow ones, a few normal ones. {{ch:sampling}}", "var(--n-teal)"],
        ["9 · Secrets stay at home", "Never collected = never leaked. {{ch:privacy}}", "var(--n-pink)"],
        ["10 · Wake people only for pain", "Burn rate, runbook, delete the rest. {{ch:alerts}}", "var(--n-yellow)"],
        ["11 · Silence isn't good news", "Watch the watcher. {{ch:watch-watcher}}", "var(--n-blue)"],
        ["12 · Telemetry mustn't hurt the app", "Better to lose a span than a customer. {{ch:otlp}}", "var(--n-green)"],
      ])}
    </div>
    <div class="block"><h3 class="block-title">😅 And the twelve opposites</h3>
      <p>Tick what you've already seen. Nobody's watching.</p>
      ${checklist("sins", [
        "A dashboard nobody understands, made by somebody who's left",
        "An alert everybody has muted",
        "<code>unknown_service</code> in production",
        "Three names for the same environment",
        "A password in the logs",
        "DEBUG left on since the last incident",
        "A trace that ends at the proxy",
        "A processor that isn't in any pipeline",
        "Port 4317 with HTTP",
        "<code>customer.id</code> as a metric label",
        "“We'll do observability after the launch”",
        "Green dashboard, angry customers",
      ])}
    </div>
    ${quiz([
      { q: "All charts are green, and the phone won't stop ringing. Who's right?", opts: ["The charts", "The customers"], ok: 1, why: "Always. Then your charts are measuring the wrong thing." },
    ])}
    ${recap(["Customers first, names always, pass on the baton.", "Keep the strange, protect the secret, wake for pain only.", "And above all: be curious."])}`,
  });

  OB.add({
    id: "next", part: "pro", level: 1, minutes: 7,
    title: "What's next?",
    tag: "Where OpenTelemetry is heading, and where you could go now.",
    html: () => `
    <div class="split">
      <div>
        <p>You started with “What is observability?” and now you can read a waterfall, build a Collector, choose samples and calm down an alert. <b>That's a lot!</b></p>
        <p>In May 2026 OpenTelemetry <b>graduated</b> at the CNCF, the foundation that also looks after Kubernetes. It's the second busiest project there. <span class="hl">What you've learned here is going to last.</span></p>
      </div>
      ${stage("next", "Up into the night sky", "look through the telescope")}
    </div>
    <div class="block"><h3 class="block-title">🔭 On the horizon</h3>
      ${flips([
        { e: "🔥", t: "Profiles", c: "var(--n-red)", back: "<p>The fourth signal has been in public alpha since March 2026. One day: from a slow span to the guilty line of code in one click. {{ch:profiles}}</p>" },
        { e: "🐝", t: "eBPF", c: "var(--n-yellow)", back: "<p>OBI 1.0 is out: telemetry without touching the program. For the first time, “just switch it on” is nearly true.</p>" },
        { e: "📄", t: "One config file", c: "var(--n-blue)", back: "<p>The declarative configuration is stable, and more languages are joining. Goodbye to twenty environment variables.</p>" },
        { e: "📡", t: "OpAMP", c: "var(--n-green)", back: "<p>A protocol for looking after thousands of Collectors from afar: health, config, updates.</p>" },
        { e: "🧶", t: "Weaver", c: "var(--n-pink)", back: "<p>Your own attribute dictionary as a file, with checks in CI and generated code. Conventions you can't forget.</p>" },
        { e: "🤖", t: "AI that searches with you", c: "var(--n-purple)", back: "<p>Assistants that read traces and suggest causes. Very helpful, sometimes confidently wrong. The better your names and attributes, the better their guesses. <b>You</b> check with the curve.</p>" },
      ])}
    </div>
    <div class="block"><h3 class="block-title">🪜 Your path</h3>
      ${steps([
        ["Today: see your first own trace", "{{ch:first-trace}} if you've skipped it, otherwise {{ch:project}}."],
        ["This week: one real service", "Automatic instrumentation on something you work on. Show your colleagues one surprising trace. There's always one."],
        ["This month: one SLO", "One. For the most important thing your customers do."],
        ["This quarter: a Collector and shared names", "And a page in the wiki: “This is how we do it here.”"],
        ["After that: give something back", "Correct a sentence in the docs, answer a question, improve a plug-in. The project is friendly, and newcomers are welcome."],
      ])}
    </div>
    <div class="block"><h3 class="block-title">📚 Good sources</h3>
      ${table(["What", "Why"], [
        ["<a href=\"https://opentelemetry.io/docs/\" target=\"_blank\" rel=\"noopener\">opentelemetry.io/docs</a>", "the source. Always check versions there"],
        ["<a href=\"https://opentelemetry.io/docs/demo/\" target=\"_blank\" rel=\"noopener\">The OpenTelemetry Demo</a>", "a whole shop in many languages, ready to explore"],
        ["<a href=\"https://sre.google/books/\" target=\"_blank\" rel=\"noopener\">Google's SRE books</a>", "free online. SLOs, alerts, incidents"],
        ["<a href=\"https://www.w3.org/TR/trace-context/\" target=\"_blank\" rel=\"noopener\">W3C Trace Context</a>", "the original text about <code>traceparent</code>. Surprisingly readable"],
        ["CNCF Slack, channel <code>#opentelemetry</code>", "people who like to help"],
      ])}
    </div>
    <div class="block"><h3 class="block-title">🧭 Other books on this shelf</h3>
      ${deeper([["🐝 eBPF: look inside the kernel", "../eBPF/index.html"], ["☸️ Kubernetes", "../helm-k8/index.html"], ["📬 Kafka", "../kafka/index.html"], ["🏛️ System Design", "../System%20Design/index.html"], ["🔧 DevOps", "../Devops/index.html"], ["🗄️ Databases", "../database/index.html"]])}
    </div>
    ${eli5(`<p>The universe is dark and huge. But someone built a telescope, pointed it up, and suddenly there were <b>rings around Saturn</b>. 🪐</p><p>They'd always been there. Somebody only had to look. Your system is full of rings like that. <b>Go and look!</b></p>`, "🪐")}
    ${recap(["OpenTelemetry has graduated and is here to stay.", "Coming: profiles, eBPF, one config file, AI helpers.", "Start small, start today, show somebody a trace."])}`,
  });
})();
