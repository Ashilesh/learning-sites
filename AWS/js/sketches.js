/* Hand-drawn sketches (rough.js) – one "explain like I'm 5" drawing per chapter.
   Ink uses the sentinel #010101 and card-white #fefefe; CSS swaps them per theme. */
(function () {
  'use strict';
  const K = { pink: '#ff3d8b', orange: '#ff8a1f', yellow: '#ffd23f', green: '#14c27a', blue: '#2f7bff', purple: '#8b5cf6', teal: '#00b8d9', red: '#ff4d4d', sky: '#9ad7ff', grey: '#b3b7c4', white: '#fefefe', ink: '#010101', brown: '#c68a55', ice: '#bfeaff', lime: '#9be34a', sand: '#f6dca6', none: 'none' };
  const NS = 'http://www.w3.org/2000/svg';

  function cloudPath(cx, cy, s) {
    const P = [[-50, 25], ['Q', -72, 22, -62, 2], ['Q', -60, -18, -36, -16], ['Q', -28, -42, 0, -36], ['Q', 22, -48, 40, -22], ['Q', 66, -24, 62, 4], ['Q', 72, 26, 48, 25]];
    const f = (x, y) => (cx + x * s).toFixed(1) + ' ' + (cy + y * s).toFixed(1);
    let d = 'M ' + f(P[0][0], P[0][1]);
    for (let i = 1; i < P.length; i++) d += ' Q ' + f(P[i][1], P[i][2]) + ' ' + f(P[i][3], P[i][4]);
    return d + ' Z';
  }

  const D = {
    rent: [
      ['t', 120, 36, 'Buy & babysit', 26], ['t', 362, 36, 'Rent & relax', 26],
      ['l', 240, 20, 240, 285, { dash: true }],
      ['poly', [[30, 120], [120, 60], [210, 120]], 'red'], ['r', 40, 120, 160, 140, 'yellow'],
      ['r', 62, 150, 52, 30, 'grey'], ['r', 62, 184, 52, 30, 'grey'], ['r', 62, 218, 52, 30, 'grey'],
      ['E', 160, 190, '😩', 40], ['E', 160, 240, '💸', 28], ['t', 120, 284, 'expensive, gets old, sits idle', 19],
      ['cl', 362, 118, 1.55, 'sky'], ['E', 362, 122, '🖥️🖥️🖥️', 26],
      ['a', 362, 206, 362, 168], ['E', 362, 238, '🧒💻', 34], ['E', 440, 230, '😎', 32], ['t', 362, 284, 'pay only while you use it', 19]
    ],
    regions: [
      ['e', 160, 150, 290, 200, 'sky'], ['e', 95, 120, 90, 60, 'lime'], ['e', 200, 105, 110, 55, 'lime'], ['e', 210, 195, 70, 60, 'lime'],
      ['c', 95, 115, 18, 'orange'], ['c', 205, 100, 18, 'orange'], ['c', 215, 195, 18, 'orange'],
      ['t', 95, 92, 'Region', 18], ['t', 205, 78, 'Region', 18],
      ['l', 214, 108, 330, 50, { dash: true }], ['l', 214, 108, 330, 210, { dash: true }],
      ['c', 390, 130, 170, 'white'], ['t', 390, 68, 'inside a Region', 20],
      ['E', 350, 125, '🏢', 34], ['E', 430, 125, '🏢', 34], ['E', 390, 190, '🏢', 34],
      ['l', 365, 118, 415, 118], ['l', 358, 132, 380, 172], ['l', 422, 132, 400, 172],
      ['t', 350, 150, 'AZ A', 16], ['t', 430, 150, 'AZ B', 16], ['t', 390, 214, 'AZ C', 16],
      ['E', 90, 272, '🍦🚚', 30], ['t', 175, 278, '← edge location near you', 18, 'start']
    ],
    kitchen: [
      ['r', 14, 40, 144, 200, 'orange', { op: true }], ['r', 168, 40, 144, 200, 'teal', { op: true }], ['r', 322, 40, 144, 200, 'yellow', { op: true }],
      ['E', 86, 130, '🍳', 56], ['E', 86, 190, '🧽🧹', 30], ['t', 86, 270, 'EC2: whole kitchen', 21], ['t', 86, 72, 'you clean it too', 18],
      ['E', 240, 120, '🍱', 52], ['E', 240, 185, '🍱🍱🍱', 28], ['t', 240, 270, 'Containers: lunchboxes', 21], ['t', 240, 72, 'same taste anywhere', 18],
      ['E', 394, 130, '🧑‍🍳', 56], ['E', 430, 90, '✨', 26], ['E', 394, 192, '🛎️', 30], ['t', 394, 270, 'Lambda: magic chef', 21], ['t', 394, 72, 'appears per order', 18]
    ],
    storage: [
      ['r', 14, 16, 216, 128, 'red', { op: true }], ['r', 250, 16, 216, 128, 'purple', { op: true }], ['r', 14, 158, 216, 128, 'green', { op: true }], ['r', 250, 158, 216, 128, 'sky', { op: true }],
      ['E', 70, 82, '🎒', 52], ['t', 160, 70, 'S3', 28], ['t', 160, 104, 'never-full backpack', 18],
      ['E', 300, 82, '🖥️', 44], ['E', 350, 98, '💽', 30], ['l', 318, 90, 338, 96], ['t', 412, 70, 'EBS', 28], ['t', 412, 104, 'drive for ONE PC', 18],
      ['E', 70, 222, '🗄️', 50], ['E', 150, 210, '🧒🧒🧒', 24], ['t', 150, 250, 'EFS: shared cupboard', 18],
      ['E', 300, 222, '🧊', 50], ['E', 345, 228, '❄️', 26], ['t', 410, 212, 'Glacier', 28], ['t', 410, 246, 'cheap, slow to thaw', 18]
    ],
    db: [
      ['r', 18, 50, 180, 170, 'purple', { op: true }], ['l', 18, 95, 198, 95], ['l', 18, 135, 198, 135], ['l', 18, 175, 198, 175], ['l', 78, 50, 78, 220], ['l', 138, 50, 138, 220],
      ['E', 108, 36, '📚', 30], ['t', 108, 252, 'SQL: tidy library', 22], ['t', 108, 278, 'rows & columns', 17],
      ['r', 222, 50, 46, 46, 'blue'], ['r', 272, 50, 46, 46, 'blue'], ['r', 322, 50, 46, 46, 'blue'], ['r', 222, 100, 46, 46, 'blue'], ['r', 272, 100, 46, 46, 'yellow'], ['r', 322, 100, 46, 46, 'blue'],
      ['t', 245, 80, '#1', 17], ['t', 295, 80, '#2', 17], ['t', 345, 80, '#3', 17], ['t', 245, 130, '#4', 17], ['t', 295, 130, '🔑', 20], ['t', 345, 130, '#6', 17],
      ['t', 295, 182, 'NoSQL: lockers by key', 21],
      ['poly', [[380, 170], [466, 160], [470, 246], [386, 256]], 'yellow'], ['t', 426, 205, '⚡ answer!', 19], ['t', 426, 284, 'cache: sticky note', 19]
    ],
    vpc: [
      ['cl', 240, 40, 0.9, 'white'], ['t', 240, 46, 'internet', 18],
      ['r', 30, 80, 420, 200, 'none', { dash: true }], ['t', 70, 102, 'VPC', 22, 'start'],
      ['E', 240, 92, '🚪', 30], ['t', 300, 98, 'gateway', 17, 'start'],
      ['r', 50, 118, 380, 60, 'green', { op: true }], ['t', 64, 140, 'public street', 17, 'start'],
      ['E', 150, 160, '⚖️', 28], ['E', 330, 160, '📮', 28], ['t', 368, 140, 'NAT', 17, 'start'],
      ['r', 50, 196, 380, 70, 'blue', { op: true }], ['t', 64, 218, 'private street', 17, 'start'],
      ['E', 180, 240, '🏠', 32], ['E', 215, 246, '💂', 24], ['E', 300, 240, '🏦', 32], ['t', 380, 252, 'bouncers = security groups', 16, 'middle']
    ],
    checkout: [
      ['r', 40, 60, 60, 160, 'yellow'], ['r', 130, 60, 60, 160, 'yellow'], ['r', 220, 60, 60, 160, 'none', { dash: true }],
      ['E', 70, 90, '🧑‍💼', 28], ['E', 160, 90, '🧑‍💼', 28], ['E', 250, 90, '🆕', 26],
      ['E', 70, 150, '🧍🧍', 22], ['E', 70, 190, '🧍🧍', 22], ['E', 160, 160, '🧍', 22], ['E', 250, 160, '🧍🧍', 22],
      ['E', 380, 120, '👮', 56], ['a', 350, 120, 290, 150], ['a', 350, 150, 200, 190], ['t', 380, 190, 'load balancer', 21],
      ['t', 380, 222, 'points to free lanes', 17], ['t', 160, 260, 'busy? open more lanes = Auto Scaling', 20]
    ],
    castle: [
      ['e', 240, 230, 440, 80, 'sky'], ['t', 430, 288, 'moat = Shield', 18, 'end'],
      ['r', 140, 110, 200, 120, 'grey'], ['r', 120, 80, 40, 150, 'grey'], ['r', 320, 80, 40, 150, 'grey'],
      ['r', 120, 66, 12, 16, 'grey'], ['r', 148, 66, 12, 16, 'grey'], ['r', 320, 66, 12, 16, 'grey'], ['r', 348, 66, 12, 16, 'grey'],
      ['r', 215, 170, 50, 60, 'brown'], ['E', 190, 212, '💂', 28], ['t', 70, 206, 'WAF guard', 18],
      ['E', 240, 140, '🔐', 30], ['t', 240, 50, 'KMS locks the treasure', 18],
      ['E', 420, 130, '🪪', 34], ['t', 420, 168, 'IAM keycards', 18], ['E', 60, 130, '🏨', 34], ['t', 60, 168, 'AWS: the building', 16]
    ],
    bakery: [
      ['r', 16, 40, 210, 110, 'orange', { op: true }], ['E', 52, 104, '🧍🧍🧍', 26], ['a', 128, 98, 160, 98], ['E', 190, 100, '👩‍🍳', 36], ['t', 120, 136, 'SQS: ticket line 🎫', 19],
      ['r', 250, 40, 214, 110, 'pink', { op: true }], ['E', 290, 100, '📣', 40], ['a', 320, 90, 370, 64], ['a', 320, 100, 370, 100], ['a', 320, 110, 370, 136], ['E', 410, 100, '🏫🏫🏫', 18], ['t', 356, 136, 'SNS: loudspeaker', 19],
      ['r', 16, 166, 210, 116, 'yellow', { op: true }], ['E', 60, 230, '📮', 40], ['a', 92, 220, 150, 196], ['a', 92, 236, 150, 260], ['E', 180, 196, '🏠', 22], ['E', 180, 262, '🏢', 22], ['t', 120, 274, 'EventBridge: by rules', 18],
      ['r', 250, 166, 214, 116, 'teal', { op: true }], ['E', 300, 226, '🧁', 40], ['t', 395, 200, '1 mix', 18], ['t', 395, 222, '2 bake', 18], ['t', 395, 244, '3 frost', 18], ['t', 356, 274, 'Step Functions: recipe', 18]
    ],
    plug: [
      ['r', 20, 60, 190, 170, 'grey', { op: true }], ['E', 115, 140, '🏭', 64], ['l', 40, 80, 190, 210, { w: 5, c: 'red' }], ['l', 190, 80, 40, 210, { w: 5, c: 'red' }],
      ['t', 115, 260, 'own power plant? no thanks', 19],
      ['E', 300, 150, '🔌', 52], ['l', 330, 150, 380, 150, { w: 3 }], ['E', 410, 140, '💡', 56], ['E', 440, 90, '✨', 26],
      ['t', 360, 230, 'just plug in', 22], ['t', 360, 260, 'pay for what you use', 19]
    ],
    factory: [
      ['E', 50, 90, '📜', 46], ['t', 50, 136, 'blueprint', 18], ['a', 86, 90, 150, 90], ['E', 190, 90, '🤖', 46], ['a', 226, 90, 290, 90], ['E', 340, 84, '🏰', 50], ['t', 340, 136, 'same castle every time', 17],
      ['r', 30, 190, 420, 40, 'grey'], ['c', 70, 236, 22, 'white'], ['c', 150, 236, 22, 'white'], ['c', 230, 236, 22, 'white'], ['c', 310, 236, 22, 'white'], ['c', 390, 236, 22, 'white'],
      ['E', 90, 196, '📦', 26], ['E', 200, 196, '⚙️', 26], ['E', 300, 196, '🧪', 26], ['E', 410, 196, '🚀', 26],
      ['t', 90, 176, 'code', 17], ['t', 200, 176, 'build', 17], ['t', 300, 176, 'test', 17], ['t', 410, 176, 'ship', 17], ['t', 240, 282, 'CI/CD conveyor belt', 21]
    ],
    dashboard: [
      ['p', 'M 40 190 A 100 100 0 0 1 240 190', 'none', { w: 4 }], ['p', 'M 40 190 A 100 100 0 0 1 90 104 L 140 190 Z', 'green'], ['p', 'M 90 104 A 100 100 0 0 1 190 104 L 140 190 Z', 'yellow'], ['p', 'M 190 104 A 100 100 0 0 1 240 190 L 140 190 Z', 'red'],
      ['l', 140, 190, 205, 125, { w: 5 }], ['c', 140, 190, 18, 'ink'], ['t', 140, 230, 'CloudWatch: gauges & alarms', 19],
      ['E', 360, 80, '🎥', 46], ['t', 360, 124, 'CloudTrail: who did what', 18],
      ['E', 360, 196, '🩻', 46], ['t', 360, 244, 'X-Ray: where it hurts', 18]
    ],
    lake: [
      ['E', 60, 40, '🌧️', 36], ['E', 150, 36, '🌧️', 30], ['E', 240, 40, '🌧️', 34],
      ['p', 'M 60 70 Q 80 120 150 150 Q 200 170 220 200', 'none', { c: 'blue', w: 6 }], ['p', 'M 150 64 Q 160 120 210 190', 'none', { c: 'blue', w: 6 }], ['p', 'M 240 70 Q 250 130 230 196', 'none', { c: 'blue', w: 6 }],
      ['e', 230, 240, 260, 80, 'blue'], ['t', 230, 246, 'data lake', 24],
      ['E', 400, 80, '🧽', 36], ['t', 400, 120, 'Glue cleans', 17], ['E', 400, 170, '🎣', 36], ['t', 400, 210, 'Athena asks', 17], ['E', 420, 262, '🤖', 34], ['t', 360, 280, 'AI learns', 17]
    ],
    taxi: [
      ['r', 14, 40, 106, 200, 'orange', { op: true }], ['r', 128, 40, 106, 200, 'blue', { op: true }], ['r', 242, 40, 106, 200, 'green', { op: true }], ['r', 356, 40, 106, 200, 'purple', { op: true }],
      ['E', 67, 120, '🚕', 48], ['t', 67, 180, 'On-Demand', 18], ['t', 67, 210, '$$$$', 22],
      ['E', 181, 120, '🚌', 48], ['t', 181, 180, 'Savings Plan', 18], ['t', 181, 210, '$$', 22],
      ['E', 295, 120, '🎟️', 48], ['t', 295, 180, 'Spot', 18], ['t', 295, 210, '$ (maybe bumped)', 15],
      ['E', 409, 120, '🚶', 48], ['t', 409, 180, 'turn it off', 18], ['t', 409, 210, 'free!', 22], ['t', 240, 280, 'same trip, very different prices', 21]
    ],
    temple: [
      ['poly', [[60, 92], [240, 30], [420, 92]], 'white'], ['r', 50, 92, 380, 26, 'white'],
      ['r', 70, 122, 34, 120, 'teal'], ['r', 130, 122, 34, 120, 'red'], ['r', 190, 122, 34, 120, 'blue'], ['r', 256, 122, 34, 120, 'orange'], ['r', 316, 122, 34, 120, 'yellow'], ['r', 376, 122, 34, 120, 'green'],
      ['r', 40, 244, 400, 18, 'white'], ['r', 24, 262, 432, 18, 'white'], ['t', 240, 78, 'your app', 20],
      ['t', 87, 296, 'Ops', 15], ['t', 147, 296, 'Sec', 15], ['t', 207, 296, 'Rel', 15], ['t', 273, 296, 'Perf', 15], ['t', 333, 296, 'Cost', 15], ['t', 393, 296, 'Sus', 15]
    ],
    shop: [
      ['poly', [[30, 90], [240, 30], [450, 90]], 'red'], ['r', 40, 90, 400, 190, 'sand'],
      ['r', 60, 210, 70, 70, 'brown'], ['E', 95, 186, '🛰️', 24], ['t', 95, 300, 'CloudFront door', 15],
      ['E', 160, 250, '💂', 30], ['t', 160, 200, 'WAF', 16],
      ['E', 260, 150, '🧑‍💼🧑‍💼🧑‍💼', 26], ['t', 260, 120, 'cashiers = containers', 16],
      ['E', 260, 245, '📦', 34], ['t', 260, 284, 'Aurora ledger', 15],
      ['E', 390, 150, '📺', 32], ['t', 390, 120, 'CloudWatch', 16], ['E', 390, 245, '📬', 32], ['t', 390, 284, 'SQS mailroom', 15]
    ],
    parrot: [
      ['t', 240, 36, 'Read this page first, then answer!', 22],
      ['r', 46, 92, 110, 26, 'red'], ['r', 38, 118, 126, 26, 'blue'], ['r', 44, 144, 116, 26, 'yellow'], ['r', 34, 170, 132, 26, 'green'],
      ['t', 100, 222, 'read every book', 18],
      ['l', 196, 196, 290, 196, { w: 4 }], ['E', 244, 150, '🦜', 74],
      ['e', 392, 112, 166, 86, 'white'], ['l', 330, 140, 296, 156], ['t', 392, 106, '"Returns? 30', 18], ['t', 392, 128, 'days, free!"', 18],
      ['E', 150, 262, '📄', 36], ['a', 176, 252, 216, 206], ['t', 92, 290, 'your page (RAG)', 17],
      ['t', 392, 204, '✅ answer from YOUR facts', 17]
    ],
    farm: [
      ['t', 130, 40, '🌱 "I\'m thirsty!"', 22],
      ['r', 20, 196, 270, 80, 'lime'],
      ['E', 58, 226, '🌱', 26], ['E', 118, 232, '🌽', 26], ['E', 178, 226, '🌱', 26], ['E', 240, 232, '🌽', 26],
      ['l', 92, 196, 92, 160], ['r', 80, 140, 24, 20, 'teal'], ['l', 212, 196, 212, 160], ['r', 200, 140, 24, 20, 'teal'],
      ['l', 98, 134, 322, 96, { dash: true }], ['l', 216, 134, 326, 104, { dash: true }],
      ['cl', 384, 80, 0.95, 'sky'], ['t', 384, 88, 'IoT Core', 19],
      ['a', 400, 122, 418, 176],
      ['r', 394, 182, 62, 98, 'white'], ['E', 425, 222, '📳', 30], ['t', 425, 264, 'Field 3', 14],
      ['E', 332, 244, '👩‍🌾', 42]
    ],
    moving: [
      ['t', 240, 34, 'Pack ➜ move ➜ unpack', 24],
      ['poly', [[14, 116], [80, 76], [146, 116]], 'orange'], ['r', 22, 116, 116, 140, 'grey'],
      ['E', 56, 154, '🖥️', 26], ['E', 104, 154, '🗄️', 26], ['E', 80, 214, '📦📦', 26],
      ['t', 80, 286, 'old data center', 18],
      ['a', 156, 92, 324, 92, { dash: true }], ['t', 240, 78, 'internet: slow 🐢', 17],
      ['l', 168, 206, 194, 206], ['l', 162, 222, 190, 222], ['l', 170, 238, 194, 238], ['E', 244, 222, '🚚', 58, { flip: true }],
      ['t', 244, 286, '80 TB by truck', 18],
      ['cl', 396, 150, 1.05, 'sky'], ['t', 396, 160, 'AWS', 26], ['E', 396, 236, '🏡', 38], ['t', 396, 286, 'new home', 18]
    ],
    stairs: [
      ['poly', [[30, 270], [30, 230], [140, 230], [140, 180], [250, 180], [250, 130], [360, 130], [360, 80], [460, 80], [460, 270]], 'sand'],
      ['E', 85, 220, '⛺', 38], ['E', 195, 170, '🏠', 38], ['E', 305, 120, '🏢', 38], ['E', 410, 70, '🏙️', 40],
      ['t', 85, 258, '1 server', 17], ['t', 195, 210, 'Multi-AZ', 17], ['t', 305, 160, 'scaled', 17], ['t', 410, 112, 'global', 17],
      ['a', 60, 120, 200, 60], ['t', 90, 150, 'grow when needed', 19, 'start']
    ]
  };

  function seedOf(id) { let s = 7; for (const ch of id) s = (s * 31 + ch.charCodeAt(0)) % 100000; return s + 1; }

  function el(tag, attrs, text) {
    const e = document.createElementNS(NS, tag);
    for (const k in attrs) e.setAttribute(k, attrs[k]);
    if (text !== undefined) e.textContent = text;
    return e;
  }

  window.Sketch = {
    has: id => !!D[id],
    make(id, title) {
      const svg = el('svg', { viewBox: '0 0 480 300', class: 'rk', role: 'img', 'aria-label': title || id });
      const cmds = D[id] || [];
      const rc = window.rough ? window.rough.svg(svg) : null;
      const seed = seedOf(id);
      const base = (fill, o) => {
        o = o || {};
        const f = K[fill] || fill;
        return {
          seed, stroke: o.c ? K[o.c] : K.ink, strokeWidth: o.w || 2.2, roughness: 1.3, bowing: 1.2,
          fill: f === 'none' ? undefined : f, fillStyle: o.op ? 'hachure' : 'solid', hachureGap: 8, fillWeight: 1.4,
          strokeLineDash: o.dash ? [8, 7] : undefined
        };
      };
      const add = n => { if (n) svg.appendChild(n); };
      for (const c of cmds) {
        const t = c[0];
        if (t === 't') { add(el('text', { x: c[1], y: c[2], 'font-size': c[4] || 20, 'text-anchor': c[5] || 'middle' }, c[3])); continue; }
        if (t === 'E') { const fl = c[5] && c[5].flip; add(el('text', Object.assign({ x: fl ? -c[1] : c[1], y: c[2], 'font-size': c[4] || 30, 'text-anchor': 'middle', 'dominant-baseline': 'middle', class: 'emo' }, fl ? { transform: 'scale(-1,1)' } : {}), c[3])); continue; }
        if (rc) {
          if (t === 'r') add(rc.rectangle(c[1], c[2], c[3], c[4], base(c[5], c[6])));
          else if (t === 'c') add(rc.circle(c[1], c[2], c[3], base(c[4], c[5])));
          else if (t === 'e') add(rc.ellipse(c[1], c[2], c[3], c[4], base(c[5], c[6])));
          else if (t === 'l') add(rc.line(c[1], c[2], c[3], c[4], base('none', c[5])));
          else if (t === 'poly') add(rc.polygon(c[1], base(c[2], c[3])));
          else if (t === 'p') add(rc.path(c[1], base(c[2], c[3])));
          else if (t === 'cl') add(rc.path(cloudPath(c[1], c[2], c[3]), base(c[4], c[5])));
          else if (t === 'a') {
            const o = base('none', c[5]); add(rc.line(c[1], c[2], c[3], c[4], o));
            const ang = Math.atan2(c[4] - c[2], c[3] - c[1]);
            [-0.45, 0.45].forEach(d => add(rc.line(c[3], c[4], c[3] - 13 * Math.cos(ang + d), c[4] - 13 * Math.sin(ang + d), o)));
          }
        } else {
          const st = { stroke: K.ink, 'stroke-width': 2.2, fill: 'none', 'stroke-linejoin': 'round', 'stroke-linecap': 'round' };
          const fill = c => (c && c !== 'none' ? K[c] || c : 'none');
          if (t === 'r') add(el('rect', Object.assign({}, st, { x: c[1], y: c[2], width: c[3], height: c[4], rx: 6, fill: fill(c[5]), 'fill-opacity': c[6] && c[6].op ? 0.35 : 1 })));
          else if (t === 'c') add(el('circle', Object.assign({}, st, { cx: c[1], cy: c[2], r: c[3] / 2, fill: fill(c[4]) })));
          else if (t === 'e') add(el('ellipse', Object.assign({}, st, { cx: c[1], cy: c[2], rx: c[3] / 2, ry: c[4] / 2, fill: fill(c[5]) })));
          else if (t === 'l' || t === 'a') add(el('line', Object.assign({}, st, { x1: c[1], y1: c[2], x2: c[3], y2: c[4] })));
          else if (t === 'poly') add(el('polygon', Object.assign({}, st, { points: c[1].map(p => p.join(',')).join(' '), fill: fill(c[2]) })));
          else if (t === 'p') add(el('path', Object.assign({}, st, { d: c[1], fill: fill(c[2]) })));
          else if (t === 'cl') add(el('path', Object.assign({}, st, { d: cloudPath(c[1], c[2], c[3]), fill: fill(c[4]) })));
        }
      }
      // move text & emoji above shapes
      svg.querySelectorAll('text').forEach(n => svg.appendChild(n));
      return svg;
    },
    /* service connection map for the sticker album */
    map(center, links, color) {
      const svg = el('svg', { viewBox: '0 0 480 300', class: 'rk', role: 'img', 'aria-label': center + ' connections' });
      const rc = window.rough ? window.rough.svg(svg) : null;
      const n = links.length, cx = 240, cy = 150;
      links.forEach((l, i) => {
        const a = (i / Math.max(1, n)) * Math.PI * 2 - Math.PI / 2;
        const x = cx + Math.cos(a) * 170, y = cy + Math.sin(a) * 105;
        if (rc) { svg.appendChild(rc.line(cx, cy, x, y, { seed: 3 + i, stroke: K.ink, strokeWidth: 1.6, roughness: 1.5 })); svg.appendChild(rc.ellipse(x, y, 104, 40, { seed: 9 + i, stroke: K.ink, fill: K.white, fillStyle: 'solid', roughness: 1.2 })); }
        else { svg.appendChild(el('line', { x1: cx, y1: cy, x2: x, y2: y, stroke: K.ink })); svg.appendChild(el('ellipse', { cx: x, cy: y, rx: 52, ry: 20, fill: K.white, stroke: K.ink })); }
        svg.appendChild(el('text', { x, y: y + 6, 'font-size': l.length > 12 ? 14 : 17, 'text-anchor': 'middle' }, l));
      });
      if (rc) svg.appendChild(rc.ellipse(cx, cy, 150, 64, { seed: 2, stroke: K.ink, strokeWidth: 2.5, fill: color || K.yellow, fillStyle: 'solid', roughness: 1.1 }));
      else svg.appendChild(el('ellipse', { cx, cy, rx: 75, ry: 32, fill: color || K.yellow, stroke: K.ink, 'stroke-width': 2.5 }));
      svg.appendChild(el('text', { x: cx, y: cy + 8, 'font-size': 24, 'text-anchor': 'middle', class: 'big', style: 'fill:#24243a' }, center));
      return svg;
    },
    K
  };
})();
