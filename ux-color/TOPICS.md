# The UX & Color Sketchbook — topic outline & build notes

Working file for `ux-color/`. Lists every chapter, its 3D scene and its interactive bits, and how the site is put
together. Keep "Build status" at the bottom current. American spelling ("color") everywhere.

**Running story:** Pip the penguin 🐧 owns **Scoops** 🍦, an ice-cream shop, and makes an ordering app for it. Version 1 is ugly and confusing.
Every chapter fixes one thing; chapter `project` puts it all together.
- 🐧 **Pip** = you · 🦎 **Cami** the chameleon = knows everything about color (changes color herself) ·
  🐘 **Ella** = the customer: big thumbs, weak eyes, little patience · 🌀 **Muddle** = a gray tangle that moves in wherever a design makes people think too hard

**The site practices what it preaches (keep it that way):**
- Every chapter has its own hue: the book walks once round the color wheel (`--h`, set by core.js `hueOf`). `--accent`, pastels and vivid fills are `oklch()`
  with fixed lightness, so contrast is the same for every hue (accent on paper ≥ 4.5:1 in both themes).
- Body font Atkinson Hyperlegible Next (made for low vision), headings Shantell Sans, small labels Patrick Hand, code Fira Code.
- Targets ≥ 44 px, visible focus, keyboard works everywhere, `prefers-reduced-motion` respected, never color alone.

**Facts checked 2026-12-14 (web):**
- WCAG 2.2 (W3C Rec Oct 2023) = **ISO/IEC 40500:2025** (Oct 2025). Text 4.5:1 (large 3:1), AAA 7:1, non-text 3:1, target size min 24×24 px (AA), 44×44 (AAA).
- **WCAG 3.0** still a Working Draft (10 Sep 2026); its contrast algorithm is *not chosen yet*. APCA = one candidate idea, not a standard.
- WebAIM Million 2026 (Feb 2026): 95.9% of home pages had detectable WCAG failures, **83.9% low-contrast text**, 53.1% missing alt text, 51% missing form labels, 56.1 errors/page.
- European Accessibility Act applies since 28 June 2025. US ADA Title II web rule (WCAG 2.1 AA) dates moved to 26 Apr 2027 (≥50k people) / 26 Apr 2028.
- Dark patterns: EU DSA bans them on platforms; **Digital Fairness Act proposed 11 Nov 2026** (ten blacklisted patterns, not law yet). FTC v. Amazon Prime: $2.5 B settlement, Sept 2025.
- Design Tokens spec (DTCG) first stable version **2025.10** (28 Oct 2025), a W3C Community Group report.
- Pantone Color of the Year: 2026 Cloud Dancer (a white), **2027 Aqua Splash** (14-4812). Program runs since 1999/2000.
- UX Tools survey spring 2026 (1,478 answers): weekly use Figma ~83%, Claude ~51%, ChatGPT ~48%, Figma Make ~35%.

## How the site is built (no build step)
- `index.html` shell → three.js r128 (CDN) → js files in order → `UX.boot()`. css/js loaded with `?v=N`: bump on change.
- `js/color.js` `Hue`: conversions (hex, rgb, hsl, hsv, cmyk, oklab, oklch), WCAG contrast, APCA-style Lc, color-blind simulation, harmonies, ramps, nearest name.
- `js/kit.js` 3D engine · `js/world.js` "Art-supply land" backdrop (pencil trees, crayon fence, paint hills in the chapter's hue, color-wheel sun).
- `js/core.js` router, drawer, search, highlighter, chapter wheel on the home page, and widgets (`UX.*`): the usual ones (comic, flow, seq, flips, quiz, stepper, sketch,
  tabs, term, steps, dodont, recap, checklist…) plus:
  - `UX.phone(html, {t, cls})` a phone frame; inside it use the mini UI kit classes (`.u-*` in style.css)
  - `UX.ba({t, bad, good, why})` before/after phones with a "fix it" switch · `UX.swatches([[hex, name, note]])`
  - `UX.hunt({t, html, spots:[{sel, why}]})` "tap what's wrong" game
- `js/labs-1.js` (color labs), `js/labs-2.js`, `js/labs-3.js` (UX labs): `UX.labs.<id> = (el) => …`, placed with `UX.lab("<id>", title, sub)`.
- Chapters: `UX.add({id, part, level 1-4, minutes, title, tag, html})` in `js/ch-*.js`. Order = part order, then file order.
  Numbers are by position: write `{{ch:<id>}}`, never "chapter N".
- 3D scenes: `Kit.register("<chapter-id>", x => …)` in `js/scenes-1..5.js`; shared builders at the top of scenes-1.js.

## Chapters (61 + 5 bonus)
1 Hello, design: `what-is-ux` `what-is-color` `ux-vs-ui` `good-bad` `process`
2 Know your people: `research` `personas` `journeys` `brain` `fitts-hick` `laws` `emotion`
3 Build the bones: `norman` `heuristics` `ia` `navigation` `wireframes` `layout` `gestalt` `hierarchy` `typography`
4 How color works: `light` `eyes` `mixing` `wheel` `hsl` `codes` `oklch` `illusions`
5 Using color: `harmony` `proportion` `feelings` `culture` `palette` `contrast` `color-blind` `dark-mode` `ui-color` `data-color` `gradients` `brand`
6 Details people feel: `buttons` `forms` `feedback` `words` `motion` `icons` `mobile` `patterns` `accessibility` `inclusive`
7 Go pro: `testing` `metrics` `ethics` `systems` `teamwork` `beyond` `project` `decisions` `golden-rules` `next`
Bonus: `cheatsheet` `color-stories` `museum` `glossary` `big-quiz`

## Labs
Color (labs-1): `paint` (repaint the book) `spectrum` `afterimage` `mix` `wheel` `hsl` `convert` `perceptual` `illusion` `harmony` `sixty` `moods` `ramp` `contrast` `cvd` `dark` `chart` `gradient` `states`
UX (labs-2/3): `layers` `questions` `journey` `memory` `fitts` `hick` `doors` `heuristics` `cardsort` `fidelity` `spacing` `gestalt` `squint` `type` `button` `form` `loading` `words` `easing` `thumb` `pattern` `keyboard` `fivetests` `ab` `trick` `tokens` `scoops` (capstone) `advisor`

## Build status
- [x] done 2026-12-14: 61 chapters + 5 bonus pages, 47 labs, 62 scenes (one per chapter + hero), linked from the home page.
- Checked: every scene button and every lab control, light and dark, no sideways scroll at 375 px.
