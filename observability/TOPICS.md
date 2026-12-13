# The Observability Sketchbook — topic outline & build notes

Working file for `observability/`. Lists every chapter, its 3D scene and its interactive bits, and how the site is put
together. Keep "Build status" at the bottom current.

**Running story:** Otto the otter 🦦 runs **Paws & Pizza** 🍕, an online pizza shop made of six small services
(`web`, `gateway`, `orders`, `payments`, `kitchen`, `couriers`, plus a Postgres database and a Kafka topic). Some pizzas are late and nobody knows why.
- 🦦 **Otto** = you · 📮 **Colly** = the Collector, a walking post office · 🐌 **Shelly** = latency, loves hiding in databases · 👾 **Oops** = errors

**Facts checked 2026-12-13 (web, primary sources: opentelemetry.io, the project's GitHub repos, prometheus.io):**
- OpenTelemetry = OpenTracing + OpenCensus, merged May 2019; CNCF **graduated 2026-05-21**; second-highest velocity CNCF project after Kubernetes.
- Traces, metrics, logs: stable. Baggage: stable. **Profiles: public alpha** since March 2026, not for critical production.
- Collector **v0.167.0**. Component names are snake_case now, old names are deprecated aliases: `otlp` exporter → `otlp_grpc`, `otlphttp` → `otlp_http`,
  `k8sattributes` → `k8s_attributes` (v1), `resourcedetection` → `resource_detection`, `filelog` → `file_log`, `hostmetrics` → `host_metrics`,
  `spanmetrics` → `span_metrics`, `loadbalancing` → `load_balancing`, `prometheusremotewrite` → `prometheus_remote_write`. The receiver is still `otlp`.
- The **`batch` processor is deprecated since 2026-11-24**: use `sending_queue.batch` on the exporter (default in v0.171.0, Feb 2027; removal planned v0.177.0, May 2027) or `queue_batch`.
- **Span Event API deprecated** (`AddEvent`, `RecordException`): new events go through the Logs API. Old data keeps working.
- OTTL v1 (stable for traces, metrics, logs) since contrib v0.164.0. `filter` uses `trace_conditions` / `metric_conditions` / `log_conditions`.
- Declarative config: schema 1.0 stable, `OTEL_CONFIG_FILE`; C++, Go, Java, JS, PHP have it, .NET and Python in development (as of that post).
- JS SDK 3.x (Node ≥ 22.15, logs stable), OBI (eBPF) 1.0, Go compile-time instrumentation v1, GenAI conventions still "Development" (own repo).
- Metrics SDK default cardinality limit 2000 per stream → `otel.metric.overflow=true`. Tail sampling `decision_wait` default 30s.
- Default sampler `parentbased_always_on`; default propagators `tracecontext,baggage`; ports 4317 gRPC, 4318 HTTP.
- Prometheus 3.x takes OTLP at `/api/v1/otlp` with `--web.enable-otlp-receiver`.

## How the site is built (no build step)
- `index.html` shell → three.js r128 (CDN) → js files in order → `OB.boot()`. css/js loaded with `?v=N`: bump on change.
- `js/kit.js` 3D engine, `js/world.js` landscape (own palette + hot-air balloons), `js/core.js` router, drawer, search, highlighter
  (py, js, java, go, sh, yaml, json, promql, ottl, ql, props) and widgets (`OB.*`).
- `js/labs.js`, `js/labs-2.js`: `OB.labs.<id> = (el) => …`, placed with `OB.lab("<id>", title, sub)`. labs.js also has the trace viewer:
  `OB.trace({title, id, note, spans: [{n, svc, s, d, p, err, at:{…}, t}]})` (s = start ms, d = duration ms, p = index of the parent).
- Chapters: `OB.add({id, part, level 1-4, minutes, title, tag, html})` in `js/ch-*.js`. Order = part order, then file order.
  Numbers are by position: write `{{ch:<id>}}`, never "chapter N". Code boxes: `` $py`…` `` etc., or `` code({lang, title, out})`…` ``.
- 3D scenes: `Kit.register("<chapter-id>", x => …)` in `js/scenes-1..4.js`; shared builders at the top of scenes-1.js
  (`Kit.otto, colly, shelly, oops, svc, letter, span, screen…`).

## Chapters (43 + 4 bonus)
1 Welcome: `what-is` `monitoring` `the-shop` `signals` `what-is-otel` `big-picture` `first-trace`
2 The signals: `metrics` `percentiles` `logs` `traces` `profiles` `cardinality` `correlation`
3 Inside OpenTelemetry: `api-sdk` `context` `attributes` `zero-code` `by-hand` `metrics-code` `logs-code` `async` `otlp`
4 The Collector: `collector` `config` `transform` `sampling` `deploy` `backends`
5 Using what you see: `dashboards` `queries` `slo` `alerts` `mystery`
6 Pro skills: `cost` `privacy` `everywhere` `ai-apps` `watch-watcher` `project` `decisions` `golden-rules` `next`
Bonus: `cheatsheet` `recipes` `glossary` `big-quiz`

## Labs
`logs` `percentile` `flame` `cardinality` `traceparent` `chain` `rate` `pipeline` `doctor` `ottl` `sampling` `slo` `mystery` `cost` `advisor`

## Build status
- [x] All 43 chapters + 4 bonus pages, 44 scenes (one per chapter + the home page), 15 labs, home-page entry. Finished 2026-12-13.
- [x] Every scene button pressed at 1280 and 720 px (dark): no errors. No page scrolls sideways at 375, 720 or 1280 px. Light mode: 12 scenes checked by eye.
- [ ] The Collector YAML, Docker Compose and Kubernetes examples were checked against the docs, but never run for real.
