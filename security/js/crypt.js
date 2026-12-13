/* =========================================================
   Crypt: tiny, real, synchronous crypto for the labs, so they work everywhere
   (file://, http, https). For learning only: real apps should use WebCrypto or
   a well-known library, never hand-written code like this.
   ========================================================= */
(function () {
  const C = (window.Crypt = {});
  const enc = new TextEncoder();
  C.bytes = (s) => (typeof s === "string" ? enc.encode(s) : s);
  C.hex = (b) => Array.from(b, (x) => x.toString(16).padStart(2, "0")).join("");
  C.b64u = (b) => btoa(String.fromCharCode(...C.bytes(b))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  C.unb64u = (s) => { const t = atob(s.replace(/-/g, "+").replace(/_/g, "/")); return new TextDecoder().decode(Uint8Array.from(t, (c) => c.charCodeAt(0))); };
  C.random = (n) => crypto.getRandomValues(new Uint8Array(n));

  // round constants = fractional parts of cube/square roots of the first primes
  const K = [], H0 = [];
  for (let p = 2; K.length < 64; p++) {
    let prime = true;
    for (let i = 2; i * i <= p; i++) if (p % i === 0) { prime = false; break; }
    if (!prime) continue;
    const frac = (x) => ((x - Math.floor(x)) * 4294967296) >>> 0;
    if (H0.length < 8) H0.push(frac(Math.sqrt(p)));
    K.push(frac(Math.cbrt(p)));
  }
  const rr = (x, n) => (x >>> n) | (x << (32 - n));
  C.sha256 = (msg) => {
    msg = C.bytes(msg);
    const l = msg.length, n = ((l + 8) >> 6) + 1, m = new Uint8Array(n * 64), dv = new DataView(m.buffer);
    m.set(msg); m[l] = 0x80;
    dv.setUint32(n * 64 - 8, Math.floor(l / 536870912)); dv.setUint32(n * 64 - 4, (l << 3) >>> 0);
    const h = H0.slice(), w = new Uint32Array(64);
    for (let o = 0; o < n * 64; o += 64) {
      for (let i = 0; i < 16; i++) w[i] = dv.getUint32(o + i * 4);
      for (let i = 16; i < 64; i++) {
        const a = w[i - 15], b = w[i - 2];
        w[i] = w[i - 16] + (rr(a, 7) ^ rr(a, 18) ^ (a >>> 3)) + w[i - 7] + (rr(b, 17) ^ rr(b, 19) ^ (b >>> 10));
      }
      let [a, b, c, d, e, f, g, k] = h;
      for (let i = 0; i < 64; i++) {
        const t1 = (k + (rr(e, 6) ^ rr(e, 11) ^ rr(e, 25)) + ((e & f) ^ (~e & g)) + K[i] + w[i]) | 0;
        const t2 = ((rr(a, 2) ^ rr(a, 13) ^ rr(a, 22)) + ((a & b) ^ (a & c) ^ (b & c))) | 0;
        k = g; g = f; f = e; e = (d + t1) | 0; d = c; c = b; b = a; a = (t1 + t2) | 0;
      }
      [a, b, c, d, e, f, g, k].forEach((v, i) => (h[i] = (h[i] + v) >>> 0));
    }
    const out = new Uint8Array(32), od = new DataView(out.buffer);
    h.forEach((v, i) => od.setUint32(i * 4, v));
    return out;
  };
  C.hmac = (key, msg) => {
    key = C.bytes(key); msg = C.bytes(msg);
    if (key.length > 64) key = C.sha256(key);
    const a = new Uint8Array(64 + msg.length), b = new Uint8Array(96);
    for (let i = 0; i < 64; i++) { a[i] = (key[i] || 0) ^ 0x36; b[i] = (key[i] || 0) ^ 0x5c; }
    a.set(msg, 64); b.set(C.sha256(a), 64);
    return C.sha256(b);
  };
  /** RFC 6238 with SHA-256, 6 digits */
  C.totp = (key, counter) => {
    const c = new Uint8Array(8); new DataView(c.buffer).setUint32(4, counter);
    const h = C.hmac(key, c), o = h[31] & 15;
    const n = ((h[o] & 127) << 24) | (h[o + 1] << 16) | (h[o + 2] << 8) | h[o + 3];
    return String(n % 1e6).padStart(6, "0");
  };
  C.modpow = (b, e, m) => { let r = 1n; b = BigInt(b) % BigInt(m); e = BigInt(e); m = BigInt(m); while (e > 0n) { if (e & 1n) r = (r * b) % m; b = (b * b) % m; e >>= 1n; } return r; };
  C.randInt = (n) => { const lim = Math.floor(4294967296 / n) * n; let x; do { x = crypto.getRandomValues(new Uint32Array(1))[0]; } while (x >= lim); return x % n; };
})();
