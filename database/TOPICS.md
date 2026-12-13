# The Database Sketchbook — topic outline & build notes

Working file for `database/`. Lists every chapter, its 3D scene and its interactive bits, and how the site
is put together. Keep "Build status" at the bottom current (it is what survives a context compaction).

**Running story:** Hazel the squirrel 🐿️ opens the **Acorn Shop**. Squirrels hide nuts and must *find them again*:
that is exactly what a database does. The shop grows from one notebook to a planet-wide shop, and every
chapter solves the next problem.
- 🐿️ **Hazel** owner / the app / the DBA · 🐻 **Bruno** customer, big orders · 🦊 **Fern** customer, always in a hurry
- 🐢 **Tilda** the tortoise = a slow disk / slow query · 🐦‍⬛ **Mags** the magpie = every attacker (steals shiny things)
- Product mascots: 🐘 Postgres, 🍃 MongoDB, 🚀 Aerospike, 🐙 ScyllaDB (sea monster)

**Shop data** (same in every example): `animals(id,name,species,town)`, `snacks(id,name,kind,price,stock)`,
`orders(id,animal_id,snack_id,qty,day)`.

## How the site is built (no build step)
- `index.html` shell → three.js r128 (CDN) → js files in order → `DB.boot()`. css/js loaded with `?v=N`: bump on change.
- `js/kit.js` 3D engine, `js/world.js` autumn-forest landscape (both from kafka/, palette changed),
  `js/core.js` router + widgets (`DB.*`), `js/minisql.js` a tiny real SQL engine (`MiniSQL`) for the SQL playground,
  `js/labs.js` hands-on labs: `DB.labs.<id> = (el) => …`, placed with `DB.lab("<id>", "title", "sub")`.
- Chapters: `DB.add({id, part, level 1-4, minutes, title, tag, html})` in `js/ch-*.js`. Order = part order, then
  file order. Numbers are by position: write `{{ch:<id>}}`, never "chapter N".
- 3D scenes: `Kit.register("<chapter-id>", x => …)` in `js/scenes-1..4.js`; builders `Kit.*` (animal, db, row, blk, …) at the top of scenes-1.js, mascots in scenes-3.js.
- Content helpers: stage, eli5, comic, flow, seq, flips, tabs, term, steps, table, bars, dodont, stepper, quiz,
  checklist, recap, deeper, sketch (inline SVG), pages (row-of-cells diagram).

## Chapters (54 + 3 bonus)

### Part 1 · Welcome
1. `what-is` What is a database? — data, database, DBMS; what it can do; where you met one today; 4 superpowers. 3D: the acorn library
2. `why-not-files` Why not just a file? — spreadsheet troubles: lost update, crash mid-write, search, duplicates, size, security. 3D: notebook chaos. 
3. `family` The database family — relational, document, key-value, wide-column, graph, time-series, search, vector, in-memory, columnar; OLTP/OLAP; timeline 1960s→now. 3D: islands
4. `query-life` A query's journey — client, driver, connection, parser, planner, executor, buffer pool, disk; result. 3D: conveyor. Stepper.

### Part 2 · Talking SQL
5. `tables` Tables, rows & keys — types, PK, FK, NULL, constraints, DDL; schema. 3D: table of blocks
6. `sql` Your first SQL — SELECT/WHERE/ORDER/LIMIT, INSERT/UPDATE/DELETE, logical order. 3D: filter machine. **Lab: SQL playground**
7. `joins` Joins — inner, left, right, full, cross, self, anti; 3D: puzzle friends. Lab: join explorer
8. `power-sql` Power SQL — GROUP BY, HAVING, subquery, CTE, recursive, window functions, views, matviews, functions, triggers, upsert. 3D: sorting buckets. Lab: playground preset
9. `modelling` Modelling & normal forms — ER, 1:1/1:N/M:N, 1NF-3NF/BCNF, denormalise, anomalies. 3D: untangling. Stepper.

### Part 3 · Under the hood
10. `storage` Pages, heap & memory — page/slotted page, buffer pool, RAM vs SSD vs HDD, row vs column store, TOAST. 3D: kitchen counter/pantry
11. `indexes` Indexes — the book-index idea, seq scan vs index scan, cost of indexes, selectivity. 3D: guess race. Lab: scan vs index
12. `btree` Inside a B+tree — nodes, fan-out, split, range scan, height maths, fill factor, page split w/ random UUID. 3D: tree. **Lab: B+tree builder**
13. `index-types` The index toolbox — composite + leftmost, covering, partial, expression, unique, hash, GIN, GiST, BRIN, bitmap, bloom, full-text, vector (HNSW). 3D: toolbox
14. `lsm` LSM trees — WAL, memtable, SSTable, bloom filter, compaction (STCS/LCS/TWCS), tombstones, amplification; B-tree vs LSM. 3D: shelves. **Labs: LSM machine, bloom filter**
15. `planner` The planner & EXPLAIN — statistics, cost, scans, join algorithms, reading a plan, when estimates go wrong. 3D: maze of routes. Lab: selectivity crossover
16. `acid` Transactions & ACID — begin/commit/rollback, savepoint, each letter. 3D: two jars on a scale
17. `isolation` Isolation levels — dirty, non-repeatable, phantom, lost update, write skew; levels; SSI. 3D: two painters. **Lab: anomaly simulator**
18. `locks-mvcc` Locks, MVCC & deadlocks — shared/exclusive, row/table, MVCC versions, vacuum, deadlock, optimistic vs pessimistic, SKIP LOCKED. 3D: deadlock bridge. Lab: MVCC versions
19. `wal` The write-ahead log & crash recovery — fsync, WAL, checkpoint, redo/undo (ARIES), group commit, full-page writes. 3D: crash & replay

### Part 4 · Growing big
20. `scaling` Scaling up & out — vertical, horizontal, replicas, pooling, caching, partition, shard; order to try. 3D: shop grows
21. `caching` Caching & Redis — cache-aside, write-through, write-back, TTL, eviction, stampede, invalidation; Redis structures. 3D: counter vs cellar. Lab: LRU
22. `partitioning` Partitioning — range/list/hash, pruning, sub-partitions, drop old data, local/global indexes, vertical partitioning. 3D: drawers by month
23. `sharding` Sharding — shard key, hash/range/directory/geo, router, hot shards, cross-shard queries, resharding, consistent hashing, virtual nodes. 3D: shard towers. **Labs: shard key picker, hash ring**
24. `replication` Replication — leader/follower, sync/async, physical/logical, lag, failover, split brain, multi-leader, leaderless, conflict resolution (LWW, CRDT). 3D: leader + followers
25. `cap` CAP, quorums & consistency — CAP, PACELC, strong → eventual ladder, R+W>N, read-your-writes. 3D: broken bridge. Lab: quorum
26. `distributed` Consensus & distributed transactions — Raft, 2PC, saga, clocks, snowflake ids, NewSQL (Spanner, CockroachDB, YugabyteDB, TiDB). 3D: Raft vote

### Part 5 · NoSQL & four deep dives
27. `nosql` SQL vs NoSQL — why it appeared, BASE, schema-on-read, same data in 5 shapes, myths. 3D: lego vs clay
28. `postgres` Postgres: the elephant — architecture, processes, types, JSONB, extensions, replication, who uses, 19 news. 3D: elephant office
29. `postgres-inside` Postgres inside — tuple header, xmin/xmax, HOT, vacuum, wraparound, TOAST, WAL, shared buffers, EXPLAIN, PgBouncer, tuning. 3D: vacuum. 
30. `mongodb` MongoDB: the leaf — documents, BSON, CRUD, aggregation, embed vs reference, schema patterns, validation. 3D: folders. Lab: find() playground
31. `mongodb-inside` MongoDB inside — WiredTiger, checkpoints, journal, oplog, replica set election, concerns, sharding (mongos, config, chunks, zones), transactions. 3D: cluster
32. `aerospike` Aerospike: the rocket — namespace/set/record/bin, hybrid memory, smart client, CDT, TTL, use cases. 3D: rocket card-catalogue
33. `aerospike-inside` Aerospike inside — digest, 4096 partitions, sprigs, 64-byte index entry, write blocks, defrag, heartbeat/paxos, AP vs SC, transactions (8.0), XDR. 3D: partition wheel. Lab: RAM calculator
34. `scylladb` ScyllaDB: the sea monster — wide-column, CQL, partition + clustering key, query-first, shard-per-core, tunable consistency. 3D: tentacles/cores. Lab: partition key
35. `scylla-inside` ScyllaDB inside — ring/token, vnodes vs tablets, Seastar, write path, read path, compaction (ICS), repair, hints, LWT, Raft, tombstones, large/hot partitions. 3D: write path

### Part 6 · The rest of the zoo
36. `classics` More classics — MySQL/InnoDB, SQLite, Cassandra, DynamoDB, Redis/Valkey, Oracle, SQL Server, etcd. 3D: zoo
37. `special` Special-purpose — graph, time-series, search, vector (+RAG), geospatial, ledger. 3D: graph + vector space
38. `analytics` Analytics & warehouses — OLTP vs OLAP, columnar, star schema, ETL/ELT, CDC, warehouse/lake/lakehouse, Parquet/Iceberg, DuckDB, ClickHouse. 3D: row vs column
39. `choosing` Choosing the right one — decision rules, "start with Postgres", comparison matrix, polyglot. 3D: signpost. **Lab: chooser**
40. `try-it` Try it for real — SQLite, then Postgres/MongoDB/Aerospike/ScyllaDB with docker compose, shells, app code, CSV, errors, tidy up. 3D: container harbour

### Part 7 · Keeping it safe (security)
41. `db-security` What security means for data — CIA, threats, castle layers, defence in depth, network, famous leaks, principle list. 3D: castle
42. `access` Who may do what — authentication (SCRAM, certs, IAM), roles, GRANT, least privilege, RLS, views, secrets, audit. 3D: key rings. Lab: role matrix
43. `encryption` Secret writing — in transit/at rest/in use, TDE, column, KMS/envelope, hashing passwords, masking, tokenisation, backups, privacy & GDPR, crypto-shredding. 3D: locked mail + safe
44. `injection` SQL injection & friends — how it works, parameters, ORM traps, NoSQL injection, least privilege as net, misconfig, ransomware. 3D: forged order slip. **Lab: injection toy (safe/unsafe)**

### Part 8 · Pro skills
45. `design` Design decisions — ids (bigint/UUIDv7/snowflake), money, time, NULL, enums, soft delete, JSON column, multi-tenant, history, pagination, trees, naming. 3D: fork in the road. Lab: offset vs keyset
46. `sizing` How big will it get? — people → rows → bytes → copies → servers, row anatomy, Little's law, working set, measuring. 3D: nut shed. **Lab: size calculator**
47. `performance` Performance detective — slow query log, EXPLAIN ANALYZE, N+1, missing index, bloat, pool size, batch, ORMs. 3D: tortoise→rocket. 
48. `migrations` Migrations without tears — expand/contract, locks, backfill, concurrent index, tools, rollback. 3D: bridge swap. Stepper.
49. `backups` Backups & recovery — logical/physical, PITR, RPO/RTO, 3-2-1, restore drills, replicas aren't backups. 3D: time machine. Lab: RPO/RTO
50. `operations` Running it — monitoring golden signals, alerts, capacity, upgrades, managed vs self-host, Kubernetes, cost, testing, runbook. 3D: dashboard cockpit
51. `patterns` Patterns — outbox, CDC, CQRS, event sourcing, idempotency key, queue with SKIP LOCKED, saga, optimistic lock, polyglot, DB per service. 3D: outbox mail
52. `case-study` The shop grows 1 → 100M — stage by stage with design + SQL. 3D: town growing. Stepper.
53. `stories` True stories — GitLab 2017, GitHub 2018, Discord, Notion, Figma, Uber, MongoDB ransoms, 2012 Healthcare…; lessons. 3D: museum
54. `golden-rules` Golden rules & checklist — best practices simple→complex, trade-off table, production checklist. 3D: trophy

### Bonus
`cheat-sheet` · `glossary` · `big-quiz` (+ where to go next)

## Build status
- [x] shell/core/css/world  - [x] minisql + labs (22 labs)  - [x] ch files  - [x] scenes (55)  - [x] home link  - [x] QA

Added later: `try-it`, `sizing`; ON DELETE (tables); UNION/INTERSECT/EXCEPT, CASE, dates, temp tables, cursors, full trigger + procedure (power-sql); collation (design); gossip + Merkle trees (replication); data quality, lineage, catalog (analytics); search over the whole book (drawer, `/`).
