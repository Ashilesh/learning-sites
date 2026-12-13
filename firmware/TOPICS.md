# The Firmware Sketchbook — topic outline & build notes

Working file for `firmware/`. Lists every chapter, its 3D scene and its interactive bits, and how the site is put
together. Keep "Build status" at the bottom current (it is what survives a context compaction).

**Running story:** Hazel the hedgehog 🦔 builds **Lumi** 🏮, a smart night light for her little brother who is afraid of
the dark. On page one Lumi is a lamp with a chip that can't do anything. By the end it blinks, feels a button, dims, sleeps,
survives power cuts, updates itself through the air and can't be hacked. Every chapter adds one skill.
- 🦔 **Hazel** = you, writes the firmware · 🤖 **Chip** = the microcontroller (a black square with legs and a face): very fast, very obedient, zero imagination
- 🐶 **Rex** = the watchdog (a real dog: pat him regularly or he resets everything) · 🐛 **Glitch** = bugs, noise, power cuts, cosmic rays, attackers

**Facts checked 2026-12-13 (web):** Zephyr **4.5.0** (2026-10-28), LTS is 3.7; FreeRTOS kernel 11.3.x, LTS 202604; ESP-IDF **6.1** (2026-08-26);
MISRA C:2025 (incremental over C:2023); UEFI **2.11** (Dec 2024), ACPI 6.6 (May 2025); EU CRA: reporting duties live since **2026-09-11**,
main obligations from **2027-12-11**, fines up to €15 M or 2.5 %; Microsoft's 2011 Secure Boot certificates expired June 24/27 and Oct 19, 2026
(replaced by 2023 ones); US Cyber Trust Mark: still being set up, no labels in shops yet (new lead administrator ioXt since April 2026).

## How the site is built (no build step)
- `index.html` shell → three.js r128 (CDN) → js files in order → `FW.boot()`. css/js loaded with `?v=N`: bump on change.
- `js/kit.js` 3D engine (from terraform/), `js/world.js` landscape (palette + giant electronic parts among the trees), `js/core.js` router, drawer,
  search, highlighter (c, asm, sh, ld, dts, py, rust, yaml…) and widgets (`FW.*`).
- `js/minimcu.js` (**MiniMCU**): a real small C compiler → Pip-32 assembly → emulator of a pretend microcontroller (GPIO, PWM, ADC, timer, UART,
  interrupts, watchdog, flash page, sleep). No DOM. `js/board.js`: the virtual board UI (LEDs, lamp, buttons, knob, serial monitor, asm, memory).
  Put a board in a chapter with `FW.board("<example id>", title, sub)`; examples are `FW.EX` in board.js.
- `js/labs.js`, `js/labs-2.js`: other hands-on labs `FW.labs.<id> = (el) => …`, placed with `FW.lab("<id>", title, sub)`.
- Chapters: `FW.add({id, part, level 1-4, minutes, title, tag, html})` in `js/ch-*.js`. Order = part order, then file order.
  Numbers are by position: write `{{ch:<id>}}`, never "chapter N". In template literals escape `\n` in C strings as `\\n`… (String.raw is used by code boxes, so plain `\n` is fine there).
- 3D scenes: `Kit.register("<chapter-id>", x => …)` in `js/scenes-1..4.js`; shared builders at the top of scenes-1.js
  (`Kit.hazel, rex, glitch, chip, led, lamp, pcb, wire, battery, button, part…`).

## Chapters (56 + 4 bonus)

### Part 1 · Welcome
1. `what-is` What is firmware? — instructions living inside a thing; superpowers; what can it do. 3D: Lumi with and without firmware
2. `everywhere` Firmware is everywhere — house, car, hospital, space; counting chips. 3D: tap-a-room house
3. `layers` Hardware, firmware, software — cake, who talks to whom, drivers, OS. 3D: layered cake
4. `how-it-works` How it works in one picture — sense, think, act, forever. 3D: the loop. Seq
5. `history` From wires to over-the-air — timeline, where the word comes from (1967). 3D: timeline road
6. `first-blink` Your first firmware: blink — **board**. 3D: LED on a board

### Part 2 · Inside the chip
7. `mcu` The chip: a computer in one crumb — CPU+flash+RAM+peripherals; MCU/MPU/SoC/FPGA/DSP; families. 3D: open the chip
8. `bits` Bits, bytes & hex — masks, shifts, two's complement, overflow, endian. 3D: eight switches. Lab: bit flipper
9. `cpu` How the CPU thinks — fetch/decode/execute, registers, PC, SP, pipeline, RISC-V/ARM. 3D: reader robot. **Board (asm view)**
10. `memory` Flash, RAM & friends — map, stack, heap, ROM, EEPROM, cache. 3D: the street. Lab: where does it live?
11. `registers` Registers: magic light switches — memory-mapped I/O, set/clear/toggle, volatile. 3D: switchboard. **Board**
12. `clocks` The heartbeat — crystal, RC, PLL, prescaler, drift. 3D: gears. Lab: clock mixer
13. `datasheet` Datasheets, schematics & boards — how to read 1,000 pages, pick a board, absolute max. 3D: the treasure map. Lab: LED resistor

### Part 3 · Writing firmware
14. `c-language` C in one sitting — fixed-width types, pointers, struct, const, volatile, static; undefined behaviour. 3D: pointer arrows
15. `toolchain` From text to bits — preprocess, compile, assemble, link, linker script, map, ELF/HEX/BIN. 3D: factory. Lab: compiler explorer
16. `flashing` Getting it into the chip — SWD/JTAG, UART, USB/UF2, probes, gang programming, fuses. 3D: the injection
17. `boot` From power-on to main() — reset vector, startup code, .data, .bss, clocks. 3D: dominoes. Stepper
18. `playground` The firmware playground — **full board**. 3D: the big board
19. `super-loop` Blocking vs not — delay vs millis. 3D: juggling. **Board ×2**
20. `state-machines` State machines — 3D: traffic light. Lab: FSM

### Part 4 · Talking to the world
21. `gpio` Pins: buttons & lights — in/out, pull-ups, open drain, debounce. 3D: bouncing button. Lab: bounce scope
22. `analog` Smooth things: ADC & PWM — resolution, sampling, aliasing, DAC, duty. 3D: staircase. Lab: ADC, PWM
23. `timers` Timers — counter, compare, capture, overflow (wrap bug). 3D: kitchen timers. **Board**
24. `interrupts` Interrupts — ISR rules, priorities, latency, races, critical sections. 3D: doorbell. **Board**
25. `uart` UART: two wires and a promise — baud, start/stop, RS-232/485, logging. 3D: letters. Lab: waveform
26. `i2c-spi` I²C & SPI — addresses, ACK, chip select, which when. 3D: party line. Lab: bus
27. `radio-buses` CAN, USB, Ethernet, Wi-Fi, BLE… — 3D: harbour. Lab: link picker
28. `dma` DMA — 3D: the porter
29. `drivers` Drivers & layers — HAL, BSP, device tree, porting. 3D: sockets
30. `control` Sensors, filters & PID — 3D: balance. Lab: PID tuner

### Part 5 · Growing up
31. `rtos` RTOS: many jobs, one chip — tasks, scheduler, ticks, stack per task, deadlines. 3D: kitchen. Lab: scheduler
32. `sharing` Sharing without fighting — queue, mutex, semaphore, priority inversion, deadlock. 3D: Mars rover. Seq
33. `frameworks` Bare metal, RTOS or Linux? — Arduino, ESP-IDF, Zephyr, FreeRTOS; C/C++/Rust/MicroPython. 3D: ladder
34. `power` Sleeping well — modes, wake-up, µA, duty cycle. 3D: bedroom. Lab: battery
35. `watchdog` The watchdog — WDT, brown-out, hard fault, safe state. 3D: Rex. **Board**
36. `storage` Remembering things — erase/program, wear, levelling, LittleFS, power loss, CRC. 3D: blackboard. Lab: wear
37. `bootloader` The bootloader — map, slots, jump, recovery. 3D: the doorman
38. `ota` Updates through the air — A/B, rollback, delta, staged. 3D: two suitcases. Lab: pull the plug

### Part 6 · Big machines
39. `pc-firmware` BIOS & UEFI — POST, boot order, ACPI, SMM, coreboot, Secure Boot certs 2026. 3D: morning. Stepper
40. `hidden-firmware` The secret computers — SSD, keyboard, router, phone baseband, microcode, EC, BMC, car ECUs. 3D: x-ray laptop
41. `embedded-linux` Embedded Linux — U-Boot, device tree, rootfs, Yocto/Buildroot. 3D: Russian dolls
42. `open-firmware` Open firmware & peeking inside — OpenWrt, QMK, Marlin, coreboot; reverse engineering, ethically. 3D: the open box

### Part 7 · Safe & solid
43. `security` How gadgets get hacked — attack surface, defaults, Mirai, dumps, glitching, defence. 3D: castle. Lab: spot the hole
44. `secure-boot` Secure boot & keys — hash, signature, chain of trust, eFuse, anti-rollback, encryption, TrustZone. 3D: seals. Lab: sign & tamper
45. `debugging` Debugging — printf, probe, logic analyser, hard fault, heisenbugs. 3D: detective. Lab: bug hunt
46. `testing` Testing — host tests, mocks, HIL, static analysis, fuzz, CI. 3D: pyramid
47. `safety` When lives depend on it — standards, redundancy, MISRA, famous failures. 3D: three voters

### Part 8 · Pro skills
48. `optimise` Small, fast & cheap — size, speed, fixed point, -Os, LTO. 3D: the suitcase. Lab: fit the flash
49. `architecture` Design patterns — layers, events, ring buffers, static memory, errors. 3D: ring. Lab: ring buffer
50. `production` From desk to factory — DFM, test jigs, serials, calibration, provisioning. 3D: factory line
51. `fleet` Releases, CI & a million devices — semver, reproducible, staged, telemetry, crash dumps. 3D: world map. Lab: rollout
52. `law` Laws, licences & long life — CRA, PSTI, RED, FCC, GPL, SBOM, end of life. 3D: stamps
53. `project` Build Lumi, complete — all files. 3D: Lumi. **Board**
54. `decisions` Design decisions — table of trade-offs. 3D: crossroads. Lab: advisor
55. `golden-rules` Golden rules — checklist, do/don't. 3D: trophies
56. `next` What's next — TinyML, Rust, RISC-V, chiplets; kit list, learning path, jobs. 3D: rocket

### Bonus
`cheatsheet` · `recipes` (copy-paste C) · `glossary` · `big-quiz`

## Build status
- [x] Everything is built: shell, css, minimcu + board, 60 chapters, 23 labs, 57 3D scenes, home link.
- [x] Tested 2026-12-13: every scene button and tappable object, every lab control, all pages at 375/720/1280 px, light and dark, no console errors.

### Helper cheat sheet (for whoever continues)
- Code: `` $c`…` `` `` $sh`…` `` `` $asm`…` `` `` $rust`…` `` `` $py`…` `` or `` code({ lang: "ld", title: "linker.ld", out: "…" })`…` ``; `FW.hl(src, lang)`.
- `stage(id, tag, hint)`, `eli5(html, emoji)`, `flips([{e,t,c,s,back}])`, `comic([{e,say,t}])`, `flow([{e,t,s,c,a}], cap)`, `seq({title, actors:[{e,n,c}], steps:[{f,t,l,n}|{at,l,n}]})`,
  `sketch(w,h,svg,cap)`, `cells([{label,cells:[{v,c,w,s}]}],cap)`, `table(head, rows)` (cell `{c:"yes|no|mid", t}`), `bars`, `tabs([{label,html}])`,
  `stepper({title, code, lang, steps:[{line(s),note,html}]})`, `term([[t,d,c]])`, `dodont`, `steps`, `checklist(key, items)`, `quiz([{q,code,opts,ok,why}])`, `recap`, `deeper([[t,href]])`.
- Board examples: `FW.EX.<id> = [name, code]`; `FW.board("blink", title, sub, { pick: ["blink","chaser"], tab: "c|asm|mem", speed: "1|0.1|0.002" })`.
- Scratch tests: run `MiniMCU.compile` in node (`require("./js/minimcu.js")`).
