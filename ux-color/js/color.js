/* =========================================================
   Hue: a small color library used by the labs, the theme and the 3D scenes.
   rgb = [0..255]x3, hsl/hsv = [0..360, 0..100, 0..100], oklch = [0..1, 0..0.4, 0..360]
   ========================================================= */
(function () {
  const H = (window.Hue = {});
  const clamp = (H.clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)));
  const mod = (h) => ((h % 360) + 360) % 360;
  H.mod = mod;

  /* hex ↔ rgb */
  H.hexRgb = (h) => {
    h = String(h).trim().replace(/^#/, "");
    if (/^[0-9a-f]{3}$/i.test(h)) h = h.replace(/./g, "$&$&");
    if (!/^[0-9a-f]{6}$/i.test(h)) return null;
    return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16));
  };
  H.rgbHex = (c) => "#" + c.map((v) => Math.round(clamp(v, 0, 255)).toString(16).padStart(2, "0")).join("");
  H.num = (hex) => parseInt(hex.slice(1), 16); // for three.js

  /* hsl, hsv, cmyk */
  H.hslRgb = ([h, s, l]) => {
    s /= 100; l /= 100;
    const a = s * Math.min(l, 1 - l);
    const f = (n) => { const k = (n + mod(h) / 30) % 12; return 255 * (l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1))); };
    return [f(0), f(8), f(4)];
  };
  H.rgbHsl = (c) => {
    const [r, g, b] = c.map((v) => v / 255), mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn, l = (mx + mn) / 2;
    const h = !d ? 0 : mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
    return [mod(h * 60), d ? (d / (1 - Math.abs(2 * l - 1))) * 100 : 0, l * 100];
  };
  H.hsvRgb = ([h, s, v]) => { s /= 100; v /= 100; const f = (n) => { const k = (n + mod(h) / 60) % 6; return 255 * (v - v * s * Math.max(0, Math.min(k, 4 - k, 1))); }; return [f(5), f(3), f(1)]; };
  H.rgbCmyk = (c) => { const [r, g, b] = c.map((v) => v / 255), k = 1 - Math.max(r, g, b); return k >= 1 ? [0, 0, 0, 100] : [(1 - r - k) / (1 - k), (1 - g - k) / (1 - k), (1 - b - k) / (1 - k), k].map((v) => v * 100); };
  H.cmykRgb = ([c, m, y, k]) => [c, m, y].map((v) => 255 * (1 - v / 100) * (1 - k / 100));

  /* linear light, oklab, oklch (Björn Ottosson's matrices) */
  const lin = (H.lin = (v) => { v /= 255; return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); });
  const gam = (H.gam = (v) => 255 * (v <= 0.0031308 ? 12.92 * v : 1.055 * Math.pow(v, 1 / 2.4) - 0.055));
  H.rgbOklab = (c) => {
    const [r, g, b] = c.map(lin);
    const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b), m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b), s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
    return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s];
  };
  const oklabLin = ([L, a, b]) => {
    const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3, m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3, s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
    return [4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s, -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s];
  };
  H.oklabRgb = (o) => oklabLin(o).map((v) => gam(clamp(v)));
  H.rgbOklch = (c) => { const [L, a, b] = H.rgbOklab(c), C = Math.hypot(a, b); return [L, C, C < 0.002 ? 0 : mod((Math.atan2(b, a) * 180) / Math.PI)]; };
  const lchLab = ([L, C, h]) => [L, C * Math.cos((h * Math.PI) / 180), C * Math.sin((h * Math.PI) / 180)];
  H.inGamut = (lch) => oklabLin(lchLab(lch)).every((v) => v >= -0.0005 && v <= 1.0005);
  /** oklch → rgb; if a screen can't show it, the chroma is lowered until it can (lightness and hue stay) */
  H.oklchRgb = ([L, C, h]) => {
    if (!H.inGamut([L, C, h])) { let a = 0, b = C; for (let i = 0; i < 16; i++) { const m = (a + b) / 2; H.inGamut([L, m, h]) ? (a = m) : (b = m); } C = a; }
    return H.oklabRgb(lchLab([L, C, h]));
  };
  H.oklch = (L, C, h) => H.rgbHex(H.oklchRgb([L, C, h]));
  H.maxC = (L, h) => { let a = 0, b = 0.4; for (let i = 0; i < 16; i++) { const m = (a + b) / 2; H.inGamut([L, m, h]) ? (a = m) : (b = m); } return a; };

  /* contrast */
  H.lum = (c) => { const [r, g, b] = c.map(lin); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
  H.contrast = (a, b) => { const x = H.lum(H.hexRgb(a)), y = H.lum(H.hexRgb(b)); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
  H.ink = (hex, dark = "#1d1830", light = "#ffffff") => (H.contrast(hex, dark) >= H.contrast(hex, light) ? dark : light);
  /** lightness contrast in the style of APCA (0.0.98G-4g constants): text on background, about -108 … 106 */
  H.lc = (txt, bg) => {
    const Y = (hex) => { const [r, g, b] = H.hexRgb(hex).map((v) => Math.pow(v / 255, 2.4)); let y = 0.2126729 * r + 0.7151522 * g + 0.072175 * b; return y < 0.022 ? y + Math.pow(0.022 - y, 1.414) : y; };
    const t = Y(txt), b = Y(bg);
    if (Math.abs(b - t) < 0.0005) return 0;
    const s = b > t ? (Math.pow(b, 0.56) - Math.pow(t, 0.57)) * 1.14 : (Math.pow(b, 0.65) - Math.pow(t, 0.62)) * 1.14;
    return Math.abs(s) < 0.1 ? 0 : (s > 0 ? s - 0.027 : s + 0.027) * 100;
  };

  /* color-blind simulation: Machado, Oliveira & Fernandes 2009 (severity 1.0), on linear light */
  const CVD = {
    protan: [0.152286, 1.052583, -0.204868, 0.114503, 0.786281, 0.099216, -0.003882, -0.048116, 1.051998],
    deutan: [0.367322, 0.860646, -0.227968, 0.280085, 0.672501, 0.047413, -0.01182, 0.04294, 0.968881],
    tritan: [1.255528, -0.076749, -0.178779, -0.078411, 0.930809, 0.147602, 0.004733, 0.691367, 0.3039],
  };
  H.CVD = CVD;
  H.cvd = (hex, type) => {
    if (!type || type === "none") return hex;
    const v = H.hexRgb(hex).map(lin);
    if (type === "mono") { const y = 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2]; return H.rgbHex([y, y, y].map(gam)); }
    const m = CVD[type];
    return H.rgbHex([0, 3, 6].map((i) => gam(clamp(m[i] * v[0] + m[i + 1] * v[1] + m[i + 2] * v[2]))));
  };

  /* mixing */
  H.mix = (a, b, k, space = "oklab") => {
    const x = H.hexRgb(a), y = H.hexRgb(b), lp = (p, q) => p.map((v, i) => v + (q[i] - v) * k);
    if (space === "srgb") return H.rgbHex(lp(x, y));
    if (space === "oklch") { const p = H.rgbOklch(x), q = H.rgbOklch(y); if (p[1] < 0.01) p[2] = q[2]; if (q[1] < 0.01) q[2] = p[2]; let d = q[2] - p[2]; if (d > 180) d -= 360; if (d < -180) d += 360; return H.rgbHex(H.oklchRgb([p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k, mod(p[2] + d * k)])); }
    return H.rgbHex(H.oklabRgb(lp(H.rgbOklab(x), H.rgbOklab(y))));
  };
  /** a rough paint mix: multiply the light each paint reflects */
  H.paint = (a, b) => { const x = H.hexRgb(a).map(lin), y = H.hexRgb(b).map(lin); return H.rgbHex(x.map((v, i) => gam(Math.pow(v * y[i], 0.62)))); };
  H.dist = (a, b) => { const x = H.rgbOklab(H.hexRgb(a)), y = H.rgbOklab(H.hexRgb(b)); return Math.hypot(x[0] - y[0], x[1] - y[1], x[2] - y[2]); };

  /* harmonies: degrees to add to the base hue */
  H.HARMONY = { mono: [0, 0, 0], analogous: [-30, 0, 30], complementary: [0, 180], split: [0, 150, 210], triadic: [0, 120, 240], square: [0, 90, 180, 270] };
  /** the painters' wheel (red-yellow-blue) as screen hues: position 0..360 on the wheel → hsl hue */
  const RYB = [[0, 0], [60, 35], [120, 60], [180, 120], [240, 225], [300, 280], [360, 360]];
  H.rybHue = (p) => { p = mod(p); for (let i = 1; i < RYB.length; i++) if (p <= RYB[i][0]) { const [a, x] = RYB[i - 1], [b, y] = RYB[i]; return x + ((p - a) / (b - a)) * (y - x); } return 0; };

  /** an 11-step ramp (50 … 950) for one color */
  H.STEPS = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950];
  const LS = [0.975, 0.945, 0.89, 0.82, 0.73, 0.64, 0.555, 0.475, 0.4, 0.33, 0.25], CS = [0.18, 0.3, 0.5, 0.72, 0.92, 1, 0.98, 0.88, 0.74, 0.58, 0.42];
  H.ramp = (hex) => { const [, C, h] = H.rgbOklch(H.hexRgb(hex)); return LS.map((L, i) => H.oklch(L, Math.max(C, 0.001) * CS[i], h)); };

  /* names */
  const N = "black #000000,white #ffffff,gray #808080,silver #c0c0c0,charcoal #36454f,red #e0202a,crimson #b3123a,maroon #6e1423,coral #ff7f50,salmon #fa8072,orange #ff8a00,tangerine #ff9f45,peach #ffcba4,brown #7b4a26,chocolate #4a2c17,tan #d2b48c,beige #f0e6d2,amber #ffbf00,gold #e6b422,mustard #d4a017,yellow #ffe000,lemon #fff44f,cream #fff6d5,olive #77801e,lime #a4de02,green #1fa64a,forest green #145a32,mint #a6f0c6,sage #9caf88,emerald #0fa968,teal #0a8f8f,turquoise #30d5c8,cyan #00d5ff,sky blue #87ceeb,baby blue #bfe3ff,blue #1f5bff,royal blue #2b4bd0,navy #14213d,indigo #4b2bb5,violet #7f3ff5,purple #8a2be2,lavender #cdb8ff,plum #8e4585,magenta #ff00c8,hot pink #ff4fa3,pink #ffb3d1,rose #e63970,burgundy #7a1832".split(",").map((s) => { const i = s.lastIndexOf(" "); return [s.slice(0, i), s.slice(i + 1)]; });
  H.name = (hex) => N.map(([n, h]) => [H.dist(h, hex), n]).sort((a, b) => a[0] - b[0])[0][1];

  /** wavelength in nm (380–720) → an approximate screen color */
  H.nm = (w) => {
    let r = 0, g = 0, b = 0;
    if (w < 440) { r = -(w - 440) / 60; b = 1; } else if (w < 490) { g = (w - 440) / 50; b = 1; } else if (w < 510) { g = 1; b = -(w - 510) / 20; } else if (w < 580) { r = (w - 510) / 70; g = 1; } else if (w < 645) { r = 1; g = -(w - 645) / 65; } else r = 1;
    const f = w < 420 ? 0.3 + (0.7 * (w - 380)) / 40 : w > 680 ? 0.3 + (0.7 * (720 - w)) / 40 : 1;
    return H.rgbHex([r, g, b].map((v) => 255 * Math.pow(clamp(v) * clamp(f), 0.8)));
  };

  /** an SVG color wheel made of n slices; fn(i, n) → color */
  H.wheelSvg = (n = 24, o = {}) => {
    const R = o.R || 100, r = o.r ?? 45, cx = o.cx || 0, cy = o.cy || 0, fn = o.fn || ((i) => H.oklch(0.72, 0.17, (i / n) * 360));
    const pt = (a, q) => `${(cx + Math.sin(a) * q).toFixed(2)},${(cy - Math.cos(a) * q).toFixed(2)}`;
    let s = "";
    for (let i = 0; i < n; i++) { const a = ((i - 0.5) / n) * 2 * Math.PI, b = ((i + 0.5) / n) * 2 * Math.PI; s += `<path data-i="${i}" d="M${pt(a, r)} L${pt(a, R)} A${R},${R} 0 0 1 ${pt(b, R)} L${pt(b, r)} A${r},${r} 0 0 0 ${pt(a, r)}Z" fill="${fn(i, n)}" stroke="var(--ink)" stroke-width="${o.sw ?? 1}"/>`; }
    return s;
  };
})();
