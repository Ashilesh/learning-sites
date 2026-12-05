/* Shared 3D parts: boards, modules, scenery. Each takes the chapter's ctx. */
(function () {
  const K = (window.KIT = {});
  const C = () => E3D.C;

  function pinApi(g, pins) {
    g.pins = pins;
    g.pin = (name) => pins.find((p) => p.name === name || p.alt === name);
    g.pinWorld = (name, lift = 0) => {
      const p = g.pin(name); g.updateMatrixWorld(true);
      return g.localToWorld(p.pos.clone().add(new THREE.Vector3(0, lift, 0)));
    };
  }

  /* ---------------- ESP32 DevKit V1 (30-pin) ---------------- */
  K.ESP32_A = ['EN', 'VP·36', 'VN·39', 'D34', 'D35', 'D32', 'D33', 'D25', 'D26', 'D27', 'D14', 'D12', 'D13', 'GND', 'VIN'];
  K.ESP32_B = ['D23', 'D22', 'TX0·1', 'RX0·3', 'D21', 'D19', 'D18', 'D5', 'TX2·17', 'RX2·16', 'D4', 'D2', 'D15', 'GND', '3V3'];
  K.esp32 = (ctx, o = {}) => {
    const c = C(), g = ctx.group(o), P = 0.254, N = 15;
    ctx.pcb(5.2, 2.8, o.color || c.pcbBlack, { parent: g, y: 0.06 });
    ctx.box(0.9, 0.04, 1.7, c.pcb, { parent: g, x: -2.1, y: 0.14 }); // antenna area
    const ant = ctx.wire([[-2.45, 0.17, -0.6], [-2.2, 0.17, -0.6], [-2.2, 0.17, -0.2], [-2.45, 0.17, -0.2], [-2.45, 0.17, 0.2], [-2.2, 0.17, 0.2], [-2.2, 0.17, 0.6]], c.gold, { r: 0.025, parent: g });
    ant.name = 'antenna';
    const shield = ctx.box(1.9, 0.26, 1.7, c.silver, { parent: g, x: -0.75, y: 0.25 });
    shield.name = 'module';
    const t = ctx.text('ESP32-WROOM-32', { w: 1.7, h: 0.3, size: 26, color: '#3a3f55', pw: 512, ph: 80 });
    t.rotation.x = -Math.PI / 2; t.position.set(-0.75, 0.385, 0); g.add(t);
    const usb = ctx.box(0.55, 0.22, 0.75, c.silver, { parent: g, x: 2.45, y: 0.23 }); usb.name = 'usb';
    const reg = ctx.box(0.45, 0.16, 0.35, c.black, { parent: g, x: 1.2, y: 0.2, z: 0.55 }); reg.name = 'regulator';
    const uart = ctx.box(0.45, 0.1, 0.45, c.black, { parent: g, x: 1.25, y: 0.17, z: -0.4 }); uart.name = 'usbchip';
    const en = ctx.button({ parent: g, x: 2.0, y: 0.12, z: 0.95 }); en.name = 'EN';
    const boot = ctx.button({ parent: g, x: 2.0, y: 0.12, z: -0.95 }); boot.name = 'BOOT';
    const pwr = ctx.led(c.red, { parent: g, x: 1.7, y: 0.12, z: 0.35, r: 0.06 });
    const blue = ctx.led(c.blue, { parent: g, x: 1.7, y: 0.12, z: -0.05, r: 0.06 });
    g.pwrLed = pwr; g.blueLed = blue; g.shield = shield; g.usb = usb; g.antenna = ant;
    const pins = [];
    [[K.ESP32_A, 1.27], [K.ESP32_B, -1.27]].forEach(([names, z]) => {
      const h = ctx.header(N, { parent: g, pitch: P, z, y: -0.02, down: true, pinH: 0.45 });
      names.forEach((n, i) => pins.push({ name: n.split('·')[0], label: n, row: z > 0 ? 'A' : 'B', i, pos: new THREE.Vector3(h.pinX(i), 0.2, z) }));
      const pads = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.06, 0.06, 0.02, 12), ctx.mat(c.gold), N);
      const m = new THREE.Matrix4();
      names.forEach((_, i) => { m.makeTranslation(h.pinX(i), 0.13, z); pads.setMatrixAt(i, m); });
      g.add(pads);
    });
    pinApi(g, pins);
    return g;
  };

  /* ---------------- Arduino Uno R3 ---------------- */
  K.UNO_TOP = ['SCL', 'SDA', 'AREF', 'GND', 'D13', 'D12', 'D11~', 'D10~', 'D9~', 'D8', null, 'D7', 'D6~', 'D5~', 'D4', 'D3~', 'D2', 'D1 TX', 'D0 RX'];
  K.UNO_BOT = ['NC', 'IOREF', 'RESET', '3.3V', '5V', 'GND', 'GND', 'VIN', null, 'A0', 'A1', 'A2', 'A3', 'A4', 'A5'];
  K.uno = (ctx, o = {}) => {
    const c = C(), g = ctx.group(o), P = 0.254;
    ctx.pcb(6.86, 5.34, 0x0b8f99, { parent: g, y: 0.06 });
    const usb = ctx.box(1.6, 1.05, 1.2, c.silver, { parent: g, x: -3.0, y: 0.62, z: -1.25 }); usb.name = 'usb';
    const jack = ctx.box(1.4, 1.0, 0.9, c.black, { parent: g, x: -3.0, y: 0.6, z: 1.75 }); jack.name = 'jack';
    const mcu = ctx.chip(3.5, 0.75, 'ATMEGA328P', { parent: g, x: 1.3, y: 0.12, z: 1.25, h: 0.3, size: 34 });
    const sock = ctx.box(3.6, 0.12, 0.95, c.black, { parent: g, x: 1.3, y: 0.18, z: 1.25 });
    const xtal = ctx.box(0.45, 0.25, 0.18, c.silver, { parent: g, x: -0.4, y: 0.25, z: 0.6 }); xtal.name = 'crystal';
    const u2 = ctx.chip(0.6, 0.6, '16U2', { parent: g, x: -1.5, y: 0.12, z: -1.2, size: 26 });
    const reset = ctx.button({ parent: g, x: -2.3, y: 0.12, z: -2.2 }); reset.name = 'RESET';
    const reg = ctx.box(0.6, 0.35, 0.5, c.black, { parent: g, x: -2.3, y: 0.3, z: 1.0 }); reg.name = 'regulator';
    const caps = [[-1.9, 1.5], [-1.5, 1.7]].map(([x, z]) => ctx.cyl(0.16, 0.16, 0.5, c.black, { parent: g, x, y: 0.37, z }));
    const l13 = ctx.led(c.orange, { parent: g, x: -0.9, y: 0.12, z: -1.75, r: 0.06 });
    const pwr = ctx.led(c.green, { parent: g, x: 2.7, y: 0.12, z: -0.2, r: 0.06 });
    g.l13 = l13; g.pwrLed = pwr; g.mcu = mcu; g.usb = usb; g.jack = jack; g.reg = reg; g.xtal = xtal;
    const pins = [];
    const row = (names, z, x0) => {
      let x = x0;
      names.forEach((n) => {
        if (!n) { x += P * 0.9; return; }
        pins.push({ name: n.replace('~', '').split(' ')[0], label: n, pos: new THREE.Vector3(x, 0.55, z) });
        x += P;
      });
      const xs = pins.filter((p) => p.pos.z === z).map((p) => p.pos.x);
      // female headers = black blocks with holes
      const segs = []; let s = [xs[0]];
      for (let i = 1; i < xs.length; i++) { if (xs[i] - xs[i - 1] > P * 1.5) { segs.push(s); s = []; } s.push(xs[i]); }
      segs.push(s);
      segs.forEach((sg) => {
        const w = sg[sg.length - 1] - sg[0] + P;
        ctx.box(w, 0.42, 0.26, c.black, { parent: g, x: (sg[0] + sg[sg.length - 1]) / 2, y: 0.33, z });
      });
    };
    row(K.UNO_TOP, -2.47, -1.0);
    row(K.UNO_BOT, 2.47, -0.6);
    pinApi(g, pins);
    return g;
  };

  /* ---------------- Raspberry Pi 4 ---------------- */
  K.PI = ['3V3', '5V', 'GPIO2 SDA', '5V', 'GPIO3 SCL', 'GND', 'GPIO4', 'GPIO14 TXD', 'GND', 'GPIO15 RXD', 'GPIO17', 'GPIO18 PWM', 'GPIO27', 'GND', 'GPIO22', 'GPIO23', '3V3', 'GPIO24', 'GPIO10 MOSI', 'GND', 'GPIO9 MISO', 'GPIO25', 'GPIO11 SCLK', 'GPIO8 CE0', 'GND', 'GPIO7 CE1', 'ID_SD', 'ID_SC', 'GPIO5', 'GND', 'GPIO6', 'GPIO12 PWM', 'GPIO13 PWM', 'GND', 'GPIO19', 'GPIO16', 'GPIO26', 'GPIO20', 'GND', 'GPIO21'];
  K.rpi = (ctx, o = {}) => {
    const c = C(), g = ctx.group(o), P = 0.254;
    ctx.pcb(8.5, 5.6, 0x1c8a4a, { parent: g, y: 0.06 });
    const soc = ctx.box(1.5, 0.16, 1.5, c.silver, { parent: g, x: -1.0, y: 0.2, z: 0.1 }); soc.name = 'soc';
    const st = ctx.text('BCM2711', { w: 1.2, h: 0.3, size: 30, color: '#555' }); st.rotation.x = -Math.PI / 2; st.position.set(-1.0, 0.29, 0.1); g.add(st);
    const ram = ctx.chip(1.1, 1.0, 'RAM', { parent: g, x: 0.8, y: 0.12, z: 0.2 });
    const eth = ctx.box(2.1, 1.35, 1.6, c.silver, { parent: g, x: 3.55, y: 0.75, z: 1.75 }); eth.name = 'ethernet';
    const u1 = ctx.box(1.75, 1.55, 1.3, c.silver, { parent: g, x: 3.75, y: 0.85, z: -0.1 });
    const u2 = ctx.box(1.75, 1.55, 1.3, c.silver, { parent: g, x: 3.75, y: 0.85, z: -1.9 });
    [u1, u2].forEach((u, i) => ctx.box(0.1, 0.5, 1.0, i ? c.blue : c.black, { parent: g, x: 4.64, y: 0.85, z: u.position.z, edges: false }));
    const usbc = ctx.box(0.9, 0.32, 0.75, c.silver, { parent: g, x: -3.1, y: 0.22, z: 2.5 }); usbc.name = 'power';
    [-1.7, -0.4].forEach((x) => ctx.box(0.7, 0.3, 0.75, c.silver, { parent: g, x, y: 0.21, z: 2.5 }));
    ctx.box(0.6, 0.2, 1.2, c.black, { parent: g, x: -1.6, y: 0.16, z: -1.3 }); // wifi module area
    const pins = [];
    const strip = ctx.box(20 * P, 0.25, 2 * P, c.black, { parent: g, x: -3.9 + 10 * P, y: 0.25, z: -2.45 });
    const pinM = new THREE.InstancedMesh(new THREE.BoxGeometry(0.05, 0.55, 0.05), ctx.mat(c.gold), 40);
    const m = new THREE.Matrix4();
    for (let i = 0; i < 40; i++) {
      const col = Math.floor(i / 2), odd = i % 2 === 0; // physical pin i+1
      const x = -3.9 + P / 2 + col * P, z = odd ? -2.45 + P / 2 : -2.45 - P / 2;
      m.makeTranslation(x, 0.45, z); pinM.setMatrixAt(i, m);
      pins.push({ name: 'P' + (i + 1), label: (i + 1) + ' ' + K.PI[i], fn: K.PI[i], pos: new THREE.Vector3(x, 0.74, z) });
    }
    g.add(pinM);
    g.soc = soc; g.eth = eth; g.usbc = usbc; g.strip = strip;
    pinApi(g, pins);
    return g;
  };

  /* ---------------- Raspberry Pi Pico ---------------- */
  K.pico = (ctx, o = {}) => {
    const c = C(), g = ctx.group(o);
    ctx.pcb(5.1, 2.1, c.pcb, { parent: g, y: 0.06 });
    ctx.chip(0.7, 0.7, 'RP2040', { parent: g, x: 0.2, y: 0.12, size: 22 });
    ctx.box(0.6, 0.22, 0.75, c.silver, { parent: g, x: -2.35, y: 0.23 });
    ctx.button({ parent: g, x: -1.3, y: 0.12, z: 0.45 });
    ctx.box(0.5, 0.12, 0.5, c.silver, { parent: g, x: 1.6, y: 0.18, z: 0 });
    [0.93, -0.93].forEach((z) => ctx.header(20, { parent: g, pitch: 0.254, z, y: -0.02, down: true, pinH: 0.45 }));
    return g;
  };

  /* ---------------- breadboard ---------------- */
  K.breadboard = (ctx, o = {}) => {
    const c = C(), g = ctx.group(o), w = o.w || 8.4, d = o.d || 5.6;
    ctx.box(w, 0.35, d, 0xf4f1ea, { parent: g, y: 0.175 });
    const holes = ctx.canvasPlane(w * 0.97, d * 0.95, 1024, Math.round(1024 * d / w), (gx, W, H) => {
      gx.fillStyle = '#f4f1ea'; gx.fillRect(0, 0, W, H);
      const step = W / 64;
      gx.fillStyle = '#5b5f6e';
      for (let x = step; x < W - step / 2; x += step) for (let y = step * 2.2; y < H - step * 2; y += step) {
        if (Math.abs(y - H / 2) < step * 0.9) continue;
        gx.fillRect(x - 3, y - 3, 6, 6);
      }
      gx.fillStyle = '#e5383b'; gx.fillRect(0, step * 0.6, W, 4); gx.fillRect(0, H - step * 0.6, W, 4);
      gx.fillStyle = '#2f6df6'; gx.fillRect(0, step * 1.6, W, 4); gx.fillRect(0, H - step * 1.6, W, 4);
      gx.fillStyle = '#d9d4c8'; gx.fillRect(0, H / 2 - step * 0.4, W, step * 0.8);
    }, { parent: g, y: 0.355, rx: -Math.PI / 2 });
    return g;
  };

  /* ---------------- modules ---------------- */
  K.module = (ctx, o = {}) => {
    const c = C(), g = ctx.group(o), w = o.w || 1.6, d = o.d || 1.3;
    ctx.pcb(w, d, o.pcb ?? c.purple, { parent: g, y: 0.06 });
    const n = o.pins || 4;
    ctx.header(n, { parent: g, pitch: 0.254, z: d / 2 - 0.15, y: -0.02, down: true, pinH: 0.4 });
    if (o.part === 'dht') { const b = ctx.box(w * 0.75, 0.55, d * 0.6, 0xf2f2f2, { parent: g, y: 0.4, z: -0.1 }); for (let i = 0; i < 4; i++) ctx.box(w * 0.6, 0.02, 0.05, c.gray, { parent: g, y: 0.68, z: -0.3 + i * 0.13, edges: false }); g.part = b; }
    else if (o.part === 'pir') { g.part = ctx.mesh(new THREE.SphereGeometry(w * 0.38, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), 0xf4f4f4, { parent: g, y: 0.12 }); }
    else if (o.part === 'chip') { g.part = ctx.box(0.35, 0.12, 0.35, c.silver, { parent: g, y: 0.18 }); }
    else if (o.part === 'relay') { g.part = ctx.box(w * 0.55, 0.7, d * 0.6, c.blue, { parent: g, y: 0.47, x: -0.1 }); ctx.box(0.4, 0.4, 0.6, c.green, { parent: g, x: w / 2 - 0.3, y: 0.3 }); }
    else if (o.part === 'soil') { [-0.25, 0.25].forEach((x) => ctx.box(0.25, 0.04, 2.2, 0xd9b26a, { parent: g, x, y: 0.06, z: -1.6 })); }
    if (o.label) { const t = ctx.text(o.label, { w: w * 0.9, h: 0.22, size: 28, color: '#ffffff' }); t.rotation.x = -Math.PI / 2; t.position.set(0, 0.125, d / 2 - 0.42); g.add(t); }
    return g;
  };
  K.oled = (ctx, o = {}) => {
    const c = C(), g = ctx.group(o);
    ctx.pcb(2.7, 2.7, c.pcbBlue, { parent: g, y: 0.06 });
    ctx.box(2.6, 0.08, 1.45, c.black, { parent: g, y: 0.16, z: 0.1 });
    const scr = ctx.canvasPlane(2.4, 1.2, 256, 128, o.draw || ((gx, W, H) => { gx.fillStyle = '#000'; gx.fillRect(0, 0, W, H); }), { parent: g, y: 0.205, z: 0.1, rx: -Math.PI / 2 });
    ctx.header(4, { parent: g, pitch: 0.254, z: -1.15, y: -0.02, down: true, pinH: 0.4 });
    g.screen = scr; return g;
  };
  K.tft = (ctx, o = {}) => {
    const c = C(), g = ctx.group(o);
    ctx.pcb(5.0, 3.4, 0xc8102e, { parent: g, y: 0.06 });
    ctx.box(4.3, 0.1, 3.2, c.black, { parent: g, y: 0.17, x: 0.25 });
    const scr = ctx.canvasPlane(3.9, 2.9, 320, 240, o.draw || ((gx, W, H) => { gx.fillStyle = '#000'; gx.fillRect(0, 0, W, H); }), { parent: g, y: 0.225, x: 0.25, rx: -Math.PI / 2 });
    const h = ctx.group({ parent: g, x: -2.3, y: 0 }); ctx.header(9, { parent: h, pitch: 0.254, down: true, pinH: 0.4 }); h.rotation.y = Math.PI / 2;
    g.screen = scr; return g;
  };

  /* ---------------- scenery ---------------- */
  K.house = (ctx, o = {}) => {
    const c = C(), g = ctx.group(o), col = o.color || 0xfff3dc;
    ctx.box(3, 2, 2.4, col, { parent: g, y: 1 });
    const roof = ctx.mesh(new THREE.ConeGeometry(2.35, 1.4, 4), o.roof || c.red, { parent: g, y: 2.7, ry: Math.PI / 4, th: 10 });
    roof.scale.set(1, 1, 0.85);
    ctx.box(0.6, 1.1, 0.06, c.brown, { parent: g, y: 0.55, z: 1.22 });
    [-0.9, 0.9].forEach((x) => ctx.box(0.6, 0.55, 0.06, c.sky, { parent: g, x, y: 1.35, z: 1.22 }));
    ctx.box(0.35, 0.9, 0.35, c.brown, { parent: g, x: 0.8, y: 3.0, z: -0.3 });
    return g;
  };
  K.tree = (ctx, o = {}) => {
    const c = C(), g = ctx.group(o);
    ctx.cyl(0.12, 0.16, 0.9, c.brown, { parent: g, y: 0.45 });
    ctx.sphere(0.6, c.green, { parent: g, y: 1.3 }); ctx.sphere(0.45, 0x2fd48b, { parent: g, y: 1.75, x: 0.15 });
    return g;
  };
  K.router = (ctx, o = {}) => {
    const c = C(), g = ctx.group(o);
    ctx.box(1.6, 0.35, 1.0, o.color || c.white, { parent: g, y: 0.18 });
    [-0.6, 0.6].forEach((x) => ctx.cyl(0.04, 0.05, 0.9, c.dark, { parent: g, x, y: 0.75, z: -0.4 }));
    g.leds = [0, 1, 2].map((i) => ctx.sphere(0.05, c.green, { parent: g, x: -0.4 + i * 0.25, y: 0.3, z: 0.51, glow: true }));
    ctx.update((dt, t) => g.leds.forEach((l, i) => (l.visible = Math.sin(t * 9 + i * 2) > -0.3)));
    return g;
  };
  K.server = (ctx, o = {}) => {
    const c = C(), g = ctx.group(o);
    ctx.box(1.2, 2.2, 1.1, o.color || c.dark, { parent: g, y: 1.1 });
    g.leds = [];
    for (let i = 0; i < 4; i++) {
      ctx.box(1.0, 0.36, 0.04, 0x3a3f5c, { parent: g, y: 0.4 + i * 0.48, z: 0.56 });
      g.leds.push(ctx.sphere(0.05, i % 2 ? c.green : c.teal, { parent: g, x: 0.35, y: 0.4 + i * 0.48, z: 0.6, glow: true }));
    }
    ctx.update((dt, t) => g.leds.forEach((l, i) => (l.visible = Math.sin(t * 7 + i * 1.7) > 0)));
    return g;
  };
  K.bulb = (ctx, o = {}) => {
    const c = C(), g = ctx.group(o);
    ctx.cyl(0.18, 0.22, 0.3, c.silver, { parent: g, y: 0.15 });
    g.glass = ctx.sphere(0.42, o.color || c.yellow, { parent: g, y: 0.62, mo: { emissive: 0x000000 } });
    g.set = (on) => g.glass.material.emissive.setHex(on ? 0x886600 : 0);
    return g;
  };
  K.watch = (ctx, o = {}) => {
    const c = C(), g = ctx.group(o);
    ctx.torus(0.45, 0.12, o.band || c.purple, { parent: g, rx: Math.PI / 2, y: 0.45 });
    ctx.box(0.6, 0.2, 0.7, c.ink, { parent: g, y: 0.92 });
    ctx.box(0.5, 0.02, 0.58, c.teal, { parent: g, y: 1.03, glow: true, edges: false });
    return g;
  };
  K.car = (ctx, o = {}) => {
    const c = C(), g = ctx.group(o);
    ctx.box(1.8, 0.5, 0.9, o.color || c.blue, { parent: g, y: 0.45 });
    ctx.box(1.0, 0.4, 0.8, o.color || c.blue, { parent: g, y: 0.88, x: -0.1 });
    [[-0.55, 0.45], [0.55, 0.45], [-0.55, -0.45], [0.55, -0.45]].forEach(([x, z]) => ctx.cyl(0.2, 0.2, 0.15, c.ink, { parent: g, x, y: 0.2, z, rx: Math.PI / 2 }));
    return g;
  };
  K.island = (ctx, r = 6, o = {}) => {
    const c = C();
    const top = ctx.cyl(r, r * 0.97, 0.4, o.color || 0x9be7b4, Object.assign({ y: -0.2, seg: 48 }, o));
    ctx.cyl(r * 0.97, r * 0.8, 0.8, o.dirt || 0xd9a066, Object.assign({ y: -0.8, seg: 48 }, o));
    ctx.onTheme((dark) => top.material.color.setHex(dark ? 0x3e8f63 : (o.color || 0x9be7b4)));
    return top;
  };
})();
