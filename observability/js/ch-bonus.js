/* Bonus — cheatsheet, recipes, glossary, big-quiz */
(function () {
  const { table, quiz, tabs } = OB;

  OB.add({
    id: "cheatsheet", part: "bonus", num: null, level: 1, minutes: 6,
    title: "Cheat sheet",
    tag: "One page to pin above your desk.",
    html: () => `
    <div class="grid g2">
      <div class="note yellow"><h4>🚪 Ports</h4>${table(["Port", "Is"], [["<b>4317</b>", "OTLP over gRPC"], ["<b>4318</b>", "OTLP over HTTP (<code>/v1/traces</code> …)"], ["8888", "the Collector's own metrics"], ["13133", "health_check"], ["55679", "zpages"], ["1777", "pprof"], ["9090 · 3100 · 3200", "Prometheus · Loki · Tempo"], ["16686 · 3000", "Jaeger · Grafana"]])}</div>
      <div class="note blue"><h4>🔗 traceparent</h4><p class="mono">00-<b>4bf92f3577b34da6a3ce929d0e0e4736</b>-00f067aa0ba902b7-<b>01</b></p><p>version · trace ID (32 hex) · parent span ID (16 hex) · flags (01 = sampled)</p><h4>📏 Units</h4><p><code>s</code> seconds · <code>By</code> bytes · <code>1</code> a share · <code>{order}</code> a thing</p></div>
    </div>
    <div class="block"><h3 class="block-title">🧭 Which signal?</h3>
      ${table(["Question", "Look at"], [
        ["Is something wrong? Since when? How bad?", "📈 metric"], ["Where does the time go? Which service?", "🧵 trace"], ["What exactly happened there?", "📜 log"], ["Which line of code burns the CPU?", "🔥 profile"],
      ])}
    </div>
    <div class="block"><h3 class="block-title">🎛️ Environment variables</h3>
      ${table(["Variable", "Default", "Does"], [
        ["<code>OTEL_SERVICE_NAME</code>", "<code>unknown_service</code>", "your name. Always set it!"],
        ["<code>OTEL_RESOURCE_ATTRIBUTES</code>", "", "<code>service.version=2.4.0,deployment.environment.name=prod</code>"],
        ["<code>OTEL_EXPORTER_OTLP_ENDPOINT</code>", "<code>localhost:4317</code> or <code>:4318</code>", "where to"],
        ["<code>OTEL_EXPORTER_OTLP_PROTOCOL</code>", "depends on the SDK", "<code>grpc</code>, <code>http/protobuf</code>"],
        ["<code>OTEL_EXPORTER_OTLP_HEADERS</code>", "", "<code>api-key=…</code>"],
        ["<code>OTEL_TRACES_SAMPLER</code> / <code>_ARG</code>", "<code>parentbased_always_on</code>", "<code>parentbased_traceidratio</code> / <code>0.1</code>"],
        ["<code>OTEL_PROPAGATORS</code>", "<code>tracecontext,baggage</code>", "add <code>b3multi</code> for old friends"],
        ["<code>OTEL_{TRACES,METRICS,LOGS}_EXPORTER</code>", "<code>otlp</code>", "<code>console</code> for debugging, <code>none</code> for off"],
        ["<code>OTEL_METRIC_EXPORT_INTERVAL</code>", "<code>60000</code> ms", "how often metrics go out"],
        ["<code>OTEL_BSP_SCHEDULE_DELAY</code>", "<code>5000</code> ms", "how often spans go out"],
        ["<code>OTEL_LOG_LEVEL</code>", "<code>info</code>", "<code>debug</code> when the SDK puzzles you"],
        ["<code>OTEL_SDK_DISABLED</code>", "<code>false</code>", "the emergency switch"],
        ["<code>OTEL_CONFIG_FILE</code>", "", "everything in one YAML instead"],
      ])}
    </div>
    <div class="block"><h3 class="block-title">🏷️ Old names → new names</h3>
      ${table(["Old", "Stable today"], [
        ["<code>http.method</code>", "<code>http.request.method</code>"], ["<code>http.status_code</code>", "<code>http.response.status_code</code>"], ["<code>http.url</code>", "<code>url.full</code>"], ["<code>http.target</code>", "<code>url.path</code> + <code>url.query</code>"],
        ["<code>http.server.duration</code> (ms)", "<code>http.server.request.duration</code> (<b>s</b>)"], ["<code>net.peer.name</code>", "<code>server.address</code>"], ["<code>db.system</code>", "<code>db.system.name</code>"], ["<code>db.statement</code>", "<code>db.query.text</code>"], ["<code>db.name</code>", "<code>db.namespace</code>"], ["<code>deployment.environment</code>", "<code>deployment.environment.name</code>"],
      ])}
    </div>
    <div class="block"><h3 class="block-title">🚨 First aid</h3>
      ${table(["Symptom", "Check this"], [
        ["No data at all", "<code>OTEL_TRACES_EXPORTER=console</code> → port/protocol → Collector <code>debug</code> → backend"],
        ["“connection refused” in containers", "receiver listening on <code>0.0.0.0</code>? Endpoint not <code>localhost</code>?"],
        ["Strange protocol errors", "4317 is gRPC, 4318 is HTTP"],
        ["404 over HTTP", "<code>/v1/traces</code> missing or there twice"],
        ["Everything is called <code>unknown_service</code>", "<code>OTEL_SERVICE_NAME</code>"],
        ["The trace falls apart", "context lost: proxy, queue, thread, different propagators ({{ch:context}})"],
        ["Short scripts send nothing", "call <code>shutdown()</code> or <code>force_flush()</code>"],
        ["A processor does nothing", "is it under <code>service.pipelines</code>?"],
        ["Metrics stop at a strange level", "<code>otel.metric.overflow</code> ({{ch:cardinality}})"],
        ["Logs without trace_id", "no active span, or the bridge is missing ({{ch:logs-code}})"],
      ])}
    </div>`,
  });

  OB.add({
    id: "recipes", part: "bonus", num: null, level: 2, minutes: 8,
    title: "Copy-paste recipes",
    tag: "Small building blocks for everyday life. Copy, adapt, test.",
    html: () => `
    <p>The component names match Collector <b>v0.167</b> (December 2026). Check each change with <code>otelcol-contrib validate --config=…</code> before it goes live.</p>
    <div class="block"><h3 class="block-title">📮 Collector</h3>
      ${tabs([
        { label: "🗑️ No health checks", html: $yaml`
          processors:
            filter/health:
              trace_conditions:
                - IsMatch(span.attributes["url.path"], "^/(healthz|readyz|livez|metrics)$")
        ` },
        { label: "🔎 Tail sampling", html: $yaml`
          processors:
            tail_sampling:
              decision_wait: 30s
              policies:
                - { name: errors, type: status_code, status_code: { status_codes: [ERROR] } }
                - { name: slow,   type: latency,     latency: { threshold_ms: 2000 } }
                - name: checkout-more
                  type: and
                  and:
                    and_sub_policy:
                      - { name: route, type: string_attribute, string_attribute: { key: http.route, values: [/checkout] } }
                      - { name: half,  type: probabilistic,    probabilistic: { sampling_percentage: 50 } }
                - { name: rest,   type: probabilistic, probabilistic: { sampling_percentage: 5 } }
        ` },
        { label: "⚖️ Sort by trace", html: $yaml`
          # layer 1: every span of a trace goes to the same layer-2 Collector
          exporters:
            load_balancing:
              routing_key: traceID
              protocol:
                otlp:
                  tls: { insecure: true }
              resolver:
                dns:
                  hostname: otel-sampling-headless.observability.svc.cluster.local
        ` },
        { label: "📈 Spans → metrics", html: $yaml`
          connectors:
            span_metrics:
              histogram:
                unit: s
                explicit:
                  buckets: [50ms, 100ms, 300ms, 500ms, 1s, 2s, 5s]
              dimensions:
                - name: http.route
                - name: http.response.status_code
          service:
            pipelines:
              traces/count:  { receivers: [otlp], exporters: [span_metrics] }                    # count all of them…
              traces/keep:   { receivers: [otlp], processors: [tail_sampling], exporters: [otlp_http] } # …then sample
              metrics:       { receivers: [otlp, span_metrics], exporters: [otlp_http] }
        ` },
        { label: "📄 Read log files", html: $yaml`
          receivers:
            file_log:
              include: [/var/log/pizza/*.log]
              start_at: end
              operators:
                - type: json_parser
                  timestamp: { parse_from: attributes.time, layout_type: gotime, layout: "2006-01-02T15:04:05.000Z07:00" }
                  severity:  { parse_from: attributes.level }
                - type: trace_parser                # trace_id and span_id become real fields
                  trace_id: { parse_from: attributes.trace_id }
                  span_id:  { parse_from: attributes.span_id }
        ` },
        { label: "📥 Prometheus pages", html: $yaml`
          receivers:
            prometheus:
              config:
                scrape_configs:
                  - job_name: ovens
                    scrape_interval: 30s
                    static_configs:
                      - targets: ["oven-1:9100", "oven-2:9100"]
        ` },
      ])}
    </div>
    <div class="block"><h3 class="block-title">📈 PromQL</h3>
      ${code({ lang: "promql" })`
        # RED for every service (with promoted resource attributes)
        sum by (service_name) (rate(http_server_request_duration_seconds_count[5m]))
        sum by (service_name) (rate(http_server_request_duration_seconds_count{http_response_status_code=~"5.."}[5m]))
          / sum by (service_name) (rate(http_server_request_duration_seconds_count[5m]))
        histogram_quantile(0.95, sum by (le, service_name) (rate(http_server_request_duration_seconds_bucket[5m])))

        # compared with last week
        sum(rate(pizza_orders_total[5m])) / sum(rate(pizza_orders_total[5m] offset 1w))

        # disk full in four days?
        predict_linear(node_filesystem_avail_bytes[6h], 4 * 24 * 3600) < 0

        # the ten metrics with the most series (heavy query: not every minute!)
        topk(10, count by (__name__) ({__name__=~".+"}))
      `}
    </div>
    <div class="block"><h3 class="block-title">🧵 TraceQL</h3>
      ${code({ lang: "ql" })`
        { status = error && resource.service.name = "payments" }
        { span.http.route = "/orders" && duration > 1s }
        { resource.service.version = "2.4.0" } | rate()
        { name = "SELECT orders" } | count() > 20          # the N+1 staircase
      `}
    </div>
    <div class="block"><h3 class="block-title">🐍 Python: one decorator for spans</h3>
      ${code({ lang: "py" })`
        tracer = trace.get_tracer("pizza")

        @tracer.start_as_current_span("fold box")     # works as a decorator, too
        def fold_box(size):
            ...
      `}
    </div>
    <div class="block"><h3 class="block-title">☸️ Kubernetes: names for free</h3>
      ${$yaml`
        env:
          - name: OTEL_SERVICE_NAME
            valueFrom: { fieldRef: { fieldPath: "metadata.labels['app.kubernetes.io/name']" } }
          - name: POD_NAME
            valueFrom: { fieldRef: { fieldPath: metadata.name } }
          - name: OTEL_RESOURCE_ATTRIBUTES
            value: k8s.pod.name=$(POD_NAME),deployment.environment.name=production
      `}
    </div>`,
  });

  const G = [
    ["Agent", "A Collector close to the app, usually one per machine. Also: the Java agent, a plug-in at start-up."],
    ["Alert fatigue", "So many alarms that nobody listens any more."],
    ["API", "The part of OpenTelemetry you call in your code. Does nothing without an SDK."],
    ["Attribute", "A label key = value on a span, data point or log."],
    ["Backend", "Where telemetry is stored and displayed. Not part of OpenTelemetry."],
    ["Baggage", "Small notes that travel along to all following services."],
    ["Bucket", "A drawer in a histogram: “how many took up to 0.5 s?”"],
    ["Burn rate", "How fast the error budget is being used up. 1 = exactly on plan."],
    ["Cardinality", "The number of different label combinations of a metric."],
    ["CNCF", "The foundation that looks after Kubernetes, Prometheus and OpenTelemetry."],
    ["Collector", "The post office: receives, processes and passes on telemetry."],
    ["Connector", "End of one pipeline and start of the next, e.g. spans → metrics."],
    ["Context propagation", "Passing on “which trace are we in?” from service to service."],
    ["Counter", "A number that only goes up."],
    ["Cumulative", "Reported as “since I started”."],
    ["DaemonSet", "Kubernetes: exactly one pod per node."],
    ["Delta", "Reported as “since the last message”."],
    ["eBPF", "Small safe programs inside the Linux kernel. Can observe without changing the app."],
    ["Error budget", "How much may go wrong without breaking the SLO."],
    ["Event", "In OpenTelemetry: a log record with a name and a fixed shape."],
    ["Exemplar", "An example trace attached to a number in a metric."],
    ["Exporter", "Sends telemetry out, from the SDK or the Collector."],
    ["Flame graph", "A picture of a profile. Wide = uses a lot."],
    ["Gateway", "A central Collector for many apps."],
    ["Gauge", "A number that goes up and down: temperature, fill level."],
    ["Golden signals", "Latency, traffic, errors, saturation."],
    ["Head sampling", "Deciding at the start whether a trace is kept."],
    ["Histogram", "Many values sorted into drawers, for percentiles."],
    ["Instrumentation", "Code that makes telemetry, automatic or handmade."],
    ["Link", "A span's reference to another trace, without being its child."],
    ["Log", "A record: at this time, this happened."],
    ["Metric", "A number measured over time."],
    ["N+1", "One query for the list, then one for every item. The staircase in a trace."],
    ["Observability", "Being able to work out from the outside what's going on inside."],
    ["OBI", "OpenTelemetry eBPF Instrumentation: telemetry without touching the program."],
    ["OCB", "The tool for building your own Collector."],
    ["OpAMP", "A protocol for managing many Collectors and agents from afar."],
    ["Operator", "Looks after Collectors in Kubernetes and puts instrumentation into pods."],
    ["OTLP", "The envelope in which telemetry travels. Ports 4317 and 4318."],
    ["OTTL", "The Collector's small language for changing data."],
    ["Percentile", "p95 = 95 % were faster than this."],
    ["Pipeline", "Receiver → processors → exporter, per signal."],
    ["Processor", "A step in between: filter, change, batch."],
    ["Profile", "Which functions use how much CPU or memory."],
    ["Propagator", "Writes and reads the note (traceparent) in headers."],
    ["Receiver", "The Collector's entrance."],
    ["RED", "Rate, errors, duration. The three charts for every service."],
    ["Resource", "Who's sending: service, version, host, pod."],
    ["Root span", "The first span of a trace. Has no parent."],
    ["Runbook", "Instructions for an alert: what is it, what do I do?"],
    ["Sampling", "Keeping only some of the traces."],
    ["Scrape", "Prometheus comes by and fetches metrics."],
    ["SDK", "The machine behind the API: collects, batches, sends."],
    ["Semantic conventions", "The dictionary of agreed names."],
    ["Signal", "A kind of telemetry: traces, metrics, logs, profiles."],
    ["SLA", "A contract with a penalty."],
    ["SLI", "The measured value: good ÷ all."],
    ["SLO", "The goal for it, e.g. 99.9 %."],
    ["Span", "One step in a trace, with start, end and name."],
    ["Span ID", "Number of one step. 8 bytes."],
    ["Synthetic check", "A robot that regularly tries out your shop."],
    ["Tail sampling", "Deciding at the end, when you know how it turned out."],
    ["Telemetry", "Measurements sent from afar."],
    ["Temporality", "“Since when?” Cumulative or delta."],
    ["Time series", "One line in the chart: metric + exactly one label combination."],
    ["Trace", "The story of one request through all services."],
    ["Trace ID", "Number of the whole story. 16 bytes."],
    ["traceparent", "The HTTP header with the trace ID. A W3C standard."],
    ["USE", "Utilisation, saturation, errors. For machines."],
    ["View", "A rule in the SDK: other buckets, fewer labels."],
    ["Waterfall", "The picture of a trace: bars one below the other."],
    ["Weaver", "A tool for checking and generating your own conventions."],
  ];
  OB.add({
    id: "glossary", part: "bonus", num: null, level: 1, minutes: 6,
    title: "Glossary",
    tag: G.length + " words, one line each. Type to search.",
    html: () => `
    <div class="lab"><div class="lab-body"><label for="gq">🔎 Find a word</label><input id="gq" type="text" data-search="#glist" placeholder="e.g. sampling" autocomplete="off"></div></div>
    <div class="terms" id="glist">${G.map(([t, d], i) => `<div class="term" style="--c:var(--n-${["yellow", "pink", "blue", "green", "purple", "orange", "teal"][i % 7]})"><b>${t}</b><span>${d}</span></div>`).join("")}</div>`,
  });

  OB.add({
    id: "big-quiz", part: "bonus", num: null, level: 3, minutes: 12,
    title: "The big quiz",
    tag: "Twenty-five questions from the whole book. Over twenty right? Otto would hire you.",
    html: () => `
    <p>Each answer tells you which chapter explains it. No timer, no grades, and you can start again as often as you like.</p>
    ${quiz([
      { q: "Monitoring answers questions you knew beforehand. Observability…", opts: ["does the same with more colours", "also answers questions you only think of today"], ok: 1, why: "{{ch:monitoring}}" },
      { q: "What does OpenTelemetry <b>not</b> do?", opts: ["Collect telemetry", "Store it and draw charts", "Transport it"], ok: 1, why: "{{ch:what-is-otel}}" },
      { q: "A number that only ever goes up:", opts: ["Gauge", "Counter", "Histogram"], ok: 1, why: "{{ch:metrics}}" },
      { q: "p99 = 2 s means:", opts: ["99 % were faster than 2 s", "99 requests took 2 s", "the average is 2 s"], ok: 0, why: "{{ch:percentiles}}" },
      { q: "Which log line can be searched best?", opts: ["\"Payment by Otto failed after 3 tries\"", "\"payment failed\" + attributes"], ok: 1, why: "{{ch:logs}}" },
      { q: "What's a root span?", opts: ["The longest one", "The one without a parent", "The broken one"], ok: 1, why: "{{ch:traces}}" },
      { q: "A wide box in a flame graph:", opts: ["uses a lot of time", "ran last", "is important for the customer"], ok: 0, why: "{{ch:profiles}}" },
      { q: "4 labels with 10 values each, worst case:", opts: ["40 series", "10,000 series", "14 series"], ok: 1, why: "{{ch:cardinality}}" },
      { q: "What leads from a spike in a chart to one real trace?", opts: ["An exemplar", "A gauge", "A runbook"], ok: 0, why: "{{ch:correlation}}" },
      { q: "A library author should depend on…", opts: ["the API only", "the SDK", "the Collector"], ok: 0, why: "{{ch:api-sdk}}" },
      { q: "Which header carries the trace ID?", opts: ["<code>x-trace</code>", "<code>traceparent</code>", "<code>authorization</code>"], ok: 1, why: "{{ch:context}}" },
      { q: "<code>service.version</code> is a…", opts: ["resource attribute", "span name", "metric"], ok: 0, why: "{{ch:attributes}}" },
      { q: "Telemetry from a program you can't change or restart?", opts: ["Impossible", "eBPF"], ok: 1, why: "{{ch:zero-code}}" },
      { q: "What's the modern way to record an exception?", opts: ["<code>span.record_exception</code>", "A log with the exception + span status ERROR"], ok: 1, why: "{{ch:by-hand}}" },
      { q: "Prometheus prefers which temporality?", opts: ["Delta", "Cumulative"], ok: 1, why: "{{ch:metrics-code}}" },
      { q: "A batch job handles 100 messages from 100 traces. You use…", opts: ["100 parents", "links"], ok: 1, why: "{{ch:async}}" },
      { q: "Port 4318 speaks…", opts: ["gRPC", "HTTP"], ok: 1, why: "{{ch:otlp}}" },
      { q: "Defined in the Collector config but has no effect. Why?", opts: ["Not listed in a pipeline", "Wrong file name"], ok: 0, why: "{{ch:config}}" },
      { q: "A <code>filter</code> condition is true. What happens to the span?", opts: ["It's kept", "It's dropped"], ok: 1, why: "{{ch:transform}}" },
      { q: "Keep all failed traces: possible with…", opts: ["head sampling", "tail sampling"], ok: 1, why: "{{ch:sampling}}" },
      { q: "Reading container logs on every node needs a…", opts: ["DaemonSet", "Deployment with 1 replica"], ok: 0, why: "{{ch:deploy}}" },
      { q: "RED stands for…", opts: ["Rate, errors, duration", "Read, edit, delete"], ok: 0, why: "{{ch:dashboards}}" },
      { q: "SLO 99.9 %. How much may go wrong in 30 days?", opts: ["about 43 minutes", "about 7 hours", "nothing"], ok: 0, why: "{{ch:slo}}" },
      { q: "What should wake somebody up at night?", opts: ["CPU at 85 %", "Customers can't order"], ok: 1, why: "{{ch:alerts}}" },
      { q: "All quiet on the error chart, not even successes. What now?", opts: ["Celebrate", "Check whether data is still arriving"], ok: 1, why: "{{ch:watch-watcher}}" },
    ])}`,
  });
})();
