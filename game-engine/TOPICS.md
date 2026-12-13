# The Game Engine Sketchbook — topic outline & build notes

Working file for `game-engine/`. Lists every chapter, its 3D scene and its interactive bits, and how the site is put
together. Keep "Build status" at the bottom current (it is what survives a context compaction).

**Running story:** Mika the panda 🐼 makes a game called **Starfrog** for her little sister's birthday: one night all the stars fall out
of the sky, and Hopps the frog has to collect them and put them back. On page one Hopps is a drawing that can't move. By the end he runs,
jumps, splashes, sings, is chased by slimes that think, plays with friends online, and ships on every console.
- 🐼 **Mika** = you, the game maker · 🐸 **Hopps** = the hero of the game (a frog with a red scarf)
- ⚙️ **Turbo** = the game engine (round little robot with a gear heart, does 60 laps a second, never asks why) · 👾 **Oops** = bugs, lag, glitches, cheaters

**Facts checked 2026-12-13 (web):** Unreal **5.9** (Dec 2026; EULA from 2026-12-10: 5 % after the first $1 M lifetime gross per product, 3.5 % under Epic's reduction
programmes; engine source may be shared under the EULA; seat fee only for non-game companies above $10 M revenue); UE **6** early access targeted end of 2027, Verse + Scene Graph,
no Blueprints/Actors according to Epic's Nov 2026 plan. Unity **6.6** (latest update), 6.3 LTS, 6.7 LTS in beta; Personal free under $200 k revenue+funding, Pro from $2,310/seat/yr, runtime fee was cancelled (2024);
CoreCLR replaces Mono around 6.8. Godot **4.8** (2026-12-10), MIT. Bevy **0.20** (2026-10-08), MIT/Apache. Steam 2024 releases: Unity ~51 %, Unreal ~28 %, Godot ~5 %, GameMaker ~4 % (Video Game Insights).
WebGPU: in Chrome, Edge, Safari 26, Firefox (some platforms still in progress). DLSS 5 (neural rendering) shipped autumn 2026. Genie 3 (DeepMind): world model, 720p, 24 fps, a few minutes.

## How the site is built (no build step)
- `index.html` shell → three.js r128 (CDN) → js files in order → `GE.boot()`. css/js loaded with `?v=N`: bump on change.
- `js/kit.js` 3D engine (from firmware/), `js/world.js` landscape (giant coins, crystals, toadstools, pixel blocks; floating islands), `js/core.js` router, drawer, search,
  highlighter (js, cs, gd, cpp, rust, glsl, lua, yaml…) and widgets (`GE.*`).
- `js/tadpole.js` (**Tadpole**): a real small 2D game engine (fixed-step loop, entities, input, AABB + tile physics, camera, particles, synth sound, pixel sprites). Scripts are JavaScript.
  `js/play.js`: the mini editor around it (code, play/pause/step/slow-mo, hitboxes, inspector, touch buttons). Examples are `GE.EX` in `js/games.js`; place one with `GE.play("<id>", title, sub, opts)`.
- `js/labs-1.js`, `js/labs-2.js`: other hands-on labs `GE.labs.<id> = (el) => …`, placed with `GE.lab("<id>", title, sub)`.
- Chapters: `GE.add({id, part, level 1-4, minutes, title, tag, html})` in `js/ch-*.js`. Order = part order, then file order.
  Numbers are by position: write `{{ch:<id>}}`, never "chapter N".
- 3D scenes: `Kit.register("<chapter-id>", x => …)` in `js/scenes-1..5.js`; shared builders at the top of scenes-1.js.

## Chapters (64 + 4 bonus). "Worlds" = parts, like a platform game

### World 1 · Press start (`welcome`, ch-welcome.js)
1. `what-is` What is a game engine? · 2. `who-is-who` Game, engine, library, framework · 3. `inside` The whole machine on one page · 4. `one-frame` The life of one frame (seq)
5. `history` From Pong to Unreal · 6. `beyond` What can it do? (films, cars, surgery, Mars) · 7. `first-game` Your first game (**play: hello**)

### World 2 · The heartbeat (`heart`, ch-heart.js)
8. `game-loop` (lab loop) · 9. `delta-time` Delta time & fixed steps (lab delta) · 10. `input` (lab input) · 11. `objects` Objects, components, the tree (lab compose)
12. `ecs` ECS & data-oriented design (lab cache) · 13. `scenes` Scenes & prefabs · 14. `scripting` (**play**) · 15. `events` · 16. `state-machines` (lab fsm)

### World 3 · Magic maths (`maths`, ch-maths.js)
17. `vectors` (lab vectors) · 18. `transforms` (lab transforms) · 19. `rotations` gimbal lock, quaternions · 20. `curves` lerp, easing, splines (lab easing) · 21. `random` noise & procedural (lab noise)

### World 4 · Painting the picture (`paint`, ch-paint-1/2.js)
22. `sprites` 2D, atlas, tilemap, parallax (lab tiles) · 23. `meshes` triangles, normals, UVs · 24. `camera` projection, frustum · 25. `pipeline` the rendering pipeline (lab raster)
26. `shaders` (lab shader) · 27. `materials` textures & PBR · 28. `lighting` lights & shadows · 29. `ray-tracing` GI, ray/path tracing, upscaling
30. `post` post-processing (lab post) · 31. `particles` (lab particles) · 32. `gpu` draw calls, batching, graphics APIs

### World 5 · Making it move (`move`, ch-move.js)
33. `physics` rigid bodies, integration (lab physics) · 34. `collision` (lab collide) · 35. `space` broad phase: grid, quadtree, BVH (lab quadtree) · 36. `joints` response, stacks, ragdolls, cloth
37. `character` controller (lab jump) · 38. `animation` · 39. `ik` procedural motion (lab ik) · 40. `game-feel` juice (lab juice)

### World 6 · Senses & brains (`sense`, ch-sense.js)
41. `audio` (lab audio) · 42. `ui` · 43. `ai` FSM, behaviour trees, utility, GOAP (lab guard) · 44. `pathfinding` A*, navmesh (lab astar)
45. `big-worlds` streaming, LOD, culling · 46. `saving` serialisation, versions · 47. `networking` (lab netcode)

### World 7 · The workshop (`shop`, ch-shop.js)
48. `editor` (lab leveled) · 49. `assets` pipeline, cooking · 50. `memory` pools, arenas, GC (lab pool) · 51. `threads` jobs (lab jobs) · 52. `architecture` layers, modules, plugins
53. `performance` profiling (lab budget) · 54. `debugging` & testing (lab bughunt)

### World 8 · Pick, build, ship (`pro`, ch-pro.js)
55. `choose` Unity, Unreal, Godot… (lab advisor) · 56. `four-engines` the same frog in four engines · 57. `build-own` an engine in 100 lines + roadmap · 58. `platforms` consoles, mobile, web, VR
59. `ship` builds, stores, money, live ops · 60. `fair-play` cheats, safety, accessibility · 61. `project` Starfrog complete (**play**) · 62. `decisions` design decisions · 63. `golden-rules` · 64. `next`

### Bonus (ch-bonus.js)
`cheatsheet` · `engine-zoo` · `glossary` · `big-quiz`

## Build status
- [x] shell · [x] tadpole + play · [x] chapters · [x] labs (32) · [x] scenes (66) · [x] linked from home · [x] tested 2026-12-14 (every scene button, all pages at 375 px, light + dark; Starfrog's 3 levels, jump & run and the level-editor example can be finished)
