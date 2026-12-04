/* =========================================================
   Sketch — tiny declarative drawing helper on top of rough.js
   (falls back to clean SVG when rough.js is unavailable)
   ========================================================= */
(function () {
  'use strict';
  const NET = (window.NET = window.NET || {});
  const NS = 'http://www.w3.org/2000/svg';
  const PAL = {
    pink: '#ff5d8f', orange: '#ff9f1c', yellow: '#ffd23f', mint: '#2fd6a0', teal: '#00c2c7', blue: '#3a86ff',
    purple: '#8f5cff', red: '#ff4757', sky: '#4cc9f0', lime: '#9be15d', grey: '#b9bdd0', white: '#ffffff', dark: '#3b3f58'
  };
  const col = c => (c && PAL[c]) || c;
  NET.PAL = PAL;

  const el = (tag, attrs) => {
    const n = document.createElementNS(NS, tag);
    for (const k in attrs) if (attrs[k] != null) n.setAttribute(k, attrs[k]);
    return n;
  };

  class Drawer {
    constructor(svg) {
      this.svg = svg; this.parent = svg; this.seed = 11;
      this.rc = window.rough && window.rough.svg ? window.rough.svg(svg) : null;
    }
    o(o = {}) {
      const r = {
        roughness: o.rough ?? 1.25, bowing: o.bow ?? 1, stroke: col(o.stroke) || 'currentColor', strokeWidth: o.sw ?? 2.2,
        seed: this.seed++, fillStyle: o.style || 'hachure', fillWeight: o.fw ?? 2, hachureGap: o.gap ?? 6, hachureAngle: o.angle ?? -41
      };
      if (o.fill) r.fill = col(o.fill);
      if (o.dash) r.strokeLineDash = o.dash;
      return r;
    }
    put(node, cls) { if (cls) node.setAttribute('class', cls); this.parent.appendChild(node); return node; }
    group(cls, fn) {
      const g = el('g', { class: cls || null }); this.parent.appendChild(g);
      const prev = this.parent; this.parent = g; fn && fn(g); this.parent = prev; return g;
    }
    rect(x, y, w, h, o = {}) {
      const n = this.rc ? this.rc.rectangle(x, y, w, h, this.o(o)) : el('rect', { x, y, width: w, height: h, rx: 8, fill: col(o.fill) || 'none', stroke: 'currentColor', 'stroke-width': 2 });
      this.put(n, o.cls);
      if (o.label != null) this.text(x + w / 2, y + h / 2 + (o.ly || 0), o.label, { size: o.size || 18, color: o.tc, bold: o.bold });
      return n;
    }
    circle(cx, cy, d, o = {}) {
      const n = this.rc ? this.rc.circle(cx, cy, d, this.o(o)) : el('circle', { cx, cy, r: d / 2, fill: col(o.fill) || 'none', stroke: 'currentColor', 'stroke-width': 2 });
      this.put(n, o.cls);
      if (o.label != null) this.text(cx, cy + (o.ly || 0), o.label, { size: o.size || 18, color: o.tc, bold: o.bold });
      return n;
    }
    ellipse(cx, cy, w, h, o = {}) {
      const n = this.rc ? this.rc.ellipse(cx, cy, w, h, this.o(o)) : el('ellipse', { cx, cy, rx: w / 2, ry: h / 2, fill: col(o.fill) || 'none', stroke: 'currentColor', 'stroke-width': 2 });
      this.put(n, o.cls);
      if (o.label != null) this.text(cx, cy + (o.ly || 0), o.label, { size: o.size || 18, color: o.tc, bold: o.bold });
      return n;
    }
    line(x1, y1, x2, y2, o = {}) {
      const n = this.rc ? this.rc.line(x1, y1, x2, y2, this.o(o)) : el('line', { x1, y1, x2, y2, stroke: col(o.stroke) || 'currentColor', 'stroke-width': o.sw || 2, 'stroke-dasharray': o.dash ? o.dash.join(' ') : null });
      return this.put(n, o.cls);
    }
    path(d, o = {}) {
      const n = this.rc ? this.rc.path(d, this.o(o)) : el('path', { d, fill: col(o.fill) || 'none', stroke: col(o.stroke) || 'currentColor', 'stroke-width': o.sw || 2 });
      return this.put(n, o.cls);
    }
    poly(pts, o = {}) {
      const n = this.rc ? this.rc.polygon(pts, this.o(o)) : el('polygon', { points: pts.map(p => p.join(',')).join(' '), fill: col(o.fill) || 'none', stroke: 'currentColor', 'stroke-width': 2 });
      return this.put(n, o.cls);
    }
    // arrow with optional bend, animated flow and label
    arrow(x1, y1, x2, y2, o = {}) {
      let d, ax = x1, ay = y1;
      if (o.bend) {
        const mx = (x1 + x2) / 2, my = (y1 + y2) / 2, dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy) || 1;
        const cx = mx - (dy / L) * o.bend, cy = my + (dx / L) * o.bend;
        d = `M${x1} ${y1} Q${cx} ${cy} ${x2} ${y2}`; ax = cx; ay = cy;
      } else d = `M${x1} ${y1} L${x2} ${y2}`;
      const stroke = col(o.color) || 'currentColor';
      this.path(d, { stroke, sw: o.sw ?? 2.4, rough: o.rough ?? 1, cls: o.cls, dash: o.dash });
      if (o.flow) this.put(el('path', { d, fill: 'none', stroke, 'stroke-width': 3, 'stroke-linecap': 'round', opacity: 0.9 }), 'flow');
      const ang = Math.atan2(y2 - ay, x2 - ax), L = o.head ?? 13;
      const h = a => [x2 - L * Math.cos(ang + a), y2 - L * Math.sin(ang + a)];
      const [hx1, hy1] = h(0.45), [hx2, hy2] = h(-0.45);
      this.path(`M${hx1} ${hy1} L${x2} ${y2} L${hx2} ${hy2}`, { stroke, sw: o.sw ?? 2.4, rough: 0.6 });
      if (o.both) {
        const ang2 = Math.atan2(y1 - (o.bend ? ay : y2), x1 - (o.bend ? ax : x2));
        const h2 = a => [x1 - L * Math.cos(ang2 + a), y1 - L * Math.sin(ang2 + a)];
        const [a1, b1] = h2(0.45), [a2, b2] = h2(-0.45);
        this.path(`M${a1} ${b1} L${x1} ${y1} L${a2} ${b2}`, { stroke, sw: o.sw ?? 2.4, rough: 0.6 });
      }
      if (o.label) {
        const mx = o.bend ? (x1 + 2 * ax + x2) / 4 : (x1 + x2) / 2, my = o.bend ? (y1 + 2 * ay + y2) / 4 : (y1 + y2) / 2;
        this.text(mx + (o.lx || 0), my + (o.ly ?? -10), o.label, { size: o.size || 16, color: o.tc || o.color, bg: o.lbg });
      }
      return d;
    }
    text(x, y, str, o = {}) {
      const lines = String(str).split('\n'), size = o.size || 18;
      const t = el('text', {
        x, y: y - ((lines.length - 1) * size * 1.1) / 2, 'font-size': size, 'text-anchor': o.anchor || 'middle', 'dominant-baseline': 'central',
        fill: col(o.color) || 'currentColor', 'font-weight': o.bold ? 700 : null, 'font-family': o.font === 'title' ? 'Permanent Marker, cursive' : o.font === 'mono' ? 'ui-monospace, Menlo, monospace' : null,
        transform: o.rot ? `rotate(${o.rot} ${x} ${y})` : null
      });
      lines.forEach((l, i) => { const s = el('tspan', { x, dy: i ? size * 1.1 : 0 }); s.textContent = l; t.appendChild(s); });
      if (o.bg) {
        const w = Math.max(...lines.map(l => l.length)) * size * 0.5 + 12, h = lines.length * size * 1.15 + 6;
        this.put(el('rect', { x: (o.anchor === 'start' ? x - 6 : x - w / 2), y: y - h / 2, width: w, height: h, rx: 8, fill: col(o.bg), stroke: 'currentColor', 'stroke-width': 1.5 }));
      }
      return this.put(t, o.cls);
    }
    emoji(x, y, e, size = 34, cls) {
      const t = el('text', { x, y, 'font-size': size, 'text-anchor': 'middle', 'dominant-baseline': 'central' });
      t.textContent = e; return this.put(t, cls);
    }
    // something that travels along a path forever (SVG SMIL)
    mover(content, d, dur = 3, o = {}) {
      const g = el('g', {});
      if (o.box) {
        g.appendChild(el('rect', { x: -o.box / 2, y: -o.box * 0.36, width: o.box, height: o.box * 0.72, rx: 5, fill: col(o.fill) || PAL.yellow, stroke: '#26243a', 'stroke-width': 2 }));
      }
      const t = el('text', { x: 0, y: o.box ? 1 : 0, 'font-size': o.size || 26, 'text-anchor': 'middle', 'dominant-baseline': 'central', fill: o.color ? col(o.color) : null });
      t.textContent = content; g.appendChild(t);
      const a = el('animateMotion', { dur: dur + 's', repeatCount: 'indefinite', path: d, begin: (o.delay || 0) + 's', rotate: o.rotate || null, keyPoints: o.keyPoints || null, keyTimes: o.keyTimes || null, calcMode: o.keyPoints ? 'linear' : null });
      g.appendChild(a);
      if (o.delay) { g.setAttribute('opacity', 0); const s = el('set', { attributeName: 'opacity', to: 1, begin: o.delay + 's' }); g.appendChild(s); }
      return this.put(g, o.cls);
    }
    note(x, y, w, h, str, o = {}) {
      this.rect(x, y, w, h, { fill: o.fill || 'yellow', style: 'solid', rough: 1.6 });
      this.text(x + w / 2, y + h / 2, str, { size: o.size || 17, color: '#3b3418' });
    }
    cloud(cx, cy, w, h, o = {}) {
      const x = cx - w / 2, y = cy - h / 2;
      const d = `M${x + w * 0.2} ${y + h * 0.85} C${x - w * 0.05} ${y + h * 0.85} ${x - w * 0.02} ${y + h * 0.4} ${x + w * 0.18} ${y + h * 0.42}
        C${x + w * 0.15} ${y + h * 0.05} ${x + w * 0.5} ${y - h * 0.05} ${x + w * 0.56} ${y + h * 0.25}
        C${x + w * 0.66} ${y + h * 0.02} ${x + w * 0.98} ${y + h * 0.15} ${x + w * 0.86} ${y + h * 0.45}
        C${x + w * 1.06} ${y + h * 0.5} ${x + w * 1.02} ${y + h * 0.9} ${x + w * 0.8} ${y + h * 0.85} Z`;
      this.path(d, Object.assign({ fill: o.fill || 'white', style: o.style || 'solid' }, o));
      if (o.label) this.text(cx, cy + h * 0.12, o.label, { size: o.size || 18, color: o.tc || '#26243a' });
    }
    // a little computer doodle
    pc(x, y, s = 1, o = {}) {
      this.rect(x - 30 * s, y - 26 * s, 60 * s, 40 * s, { fill: o.fill || 'blue', style: 'solid', rough: 0.8 });
      this.rect(x - 24 * s, y - 21 * s, 48 * s, 28 * s, { fill: '#1b2440', style: 'solid', rough: 0.5, sw: 1 });
      this.line(x, y + 14 * s, x, y + 22 * s);
      this.line(x - 14 * s, y + 23 * s, x + 14 * s, y + 23 * s, { sw: 3 });
      if (o.screen) this.emoji(x, y - 7 * s, o.screen, 18 * s);
      if (o.label) this.text(x, y + 38 * s, o.label, { size: (o.size || 16), color: o.tc });
    }
    router(x, y, s = 1, o = {}) {
      this.line(x - 18 * s, y - 10 * s, x - 24 * s, y - 34 * s, { sw: 3 });
      this.line(x + 18 * s, y - 10 * s, x + 24 * s, y - 34 * s, { sw: 3 });
      this.rect(x - 34 * s, y - 10 * s, 68 * s, 24 * s, { fill: o.fill || 'orange', style: 'solid', rough: 0.8 });
      [-18, -6, 6, 18].forEach(dx => this.circle(x + dx * s, y + 2 * s, 5 * s, { fill: 'mint', style: 'solid', rough: 0.3, sw: 1 }));
      if (o.label) this.text(x, y + 30 * s, o.label, { size: o.size || 16, color: o.tc });
    }
    server(x, y, s = 1, o = {}) {
      this.rect(x - 22 * s, y - 40 * s, 44 * s, 80 * s, { fill: o.fill || 'dark', style: 'solid', rough: 0.8 });
      for (let i = 0; i < 4; i++) {
        this.rect(x - 16 * s, y - 33 * s + i * 18 * s, 32 * s, 11 * s, { fill: '#7d849f', style: 'solid', rough: 0.4, sw: 1 });
        this.circle(x + 10 * s, y - 27.5 * s + i * 18 * s, 4 * s, { fill: i % 2 ? 'mint' : 'yellow', style: 'solid', rough: 0.2, sw: 0.5, cls: 'blink' });
      }
      if (o.label) this.text(x, y + 56 * s, o.label, { size: o.size || 16, color: o.tc });
    }
  }

  NET.Sketch = {
    draw(svg, fn) {
      if (!svg || !fn) return;
      svg.innerHTML = '';
      try { fn(new Drawer(svg), PAL); } catch (e) { console.warn('sketch failed', e); }
    }
  };
})();
