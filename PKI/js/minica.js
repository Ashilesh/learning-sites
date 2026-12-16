/* =========================================================
   MiniCA: a small but REAL certificate authority that runs in the page.
   - writes and reads DER (ASN.1), so it makes genuine X.509 v3 certificates, CSRs and CRLs
     that OpenSSL accepts, and can read any PEM you paste
   - keys and signatures come from the browser's own WebCrypto (ECDSA P-256/P-384, RSA)
   - validate() walks a chain the way a browser does and explains every step
   For learning only: real authorities keep their keys in hardware, not in a web page.
   Also runs in Node (used to test it against OpenSSL).
   ========================================================= */
(function (root) {
  const M = (root.MiniCA = {});
  const subtle = () => {
    const c = root.crypto && root.crypto.subtle;
    if (!c) throw new Error("This page can't use the browser's crypto here. Open it over https:// or from localhost.");
    return c;
  };
  M.ready = () => !!(root.crypto && root.crypto.subtle);
  const enc = new TextEncoder(), dec = new TextDecoder();
  const cat = (...a) => { const n = a.reduce((s, x) => s + x.length, 0), o = new Uint8Array(n); let i = 0; a.forEach((x) => { o.set(x, i); i += x.length; }); return o; };
  M.cat = cat;
  M.hex = (b, sep = "") => Array.from(b, (x) => x.toString(16).padStart(2, "0")).join(sep);
  M.utf8 = (s) => enc.encode(s);
  const b64 = (b) => { let s = ""; b.forEach((x) => (s += String.fromCharCode(x))); return btoa(s); };
  M.pem = (der, label = "CERTIFICATE") => `-----BEGIN ${label}-----\n${b64(der).match(/.{1,64}/g).join("\n")}\n-----END ${label}-----\n`;
  /** every PEM block in a text: [{label, der}] */
  M.unpem = (text) => {
    const out = [], re = /-----BEGIN ([A-Z0-9 ]+)-----([\s\S]*?)-----END \1-----/g;
    let m;
    while ((m = re.exec(text))) {
      const t = m[2].replace(/[^A-Za-z0-9+/=]/g, "");
      let raw; try { raw = atob(t); } catch (e) { throw new Error("The text between BEGIN and END isn't proper Base64. Is a piece missing?"); }
      out.push({ label: m[1], der: Uint8Array.from(raw, (c) => c.charCodeAt(0)) });
    }
    return out;
  };
  M.sha256 = async (b) => new Uint8Array(await subtle().digest("SHA-256", b));
  M.random = (n) => root.crypto.getRandomValues(new Uint8Array(n));

  /* ---------- writing DER ---------- */
  const len = (n) => (n < 128 ? [n] : n < 256 ? [0x81, n] : n < 65536 ? [0x82, n >> 8, n & 255] : [0x83, n >> 16, (n >> 8) & 255, n & 255]);
  const tlv = (tag, body) => cat(Uint8Array.of(tag, ...len(body.length)), body);
  const seq = (...a) => tlv(0x30, cat(...a)), set = (...a) => tlv(0x31, cat(...a));
  const uint = (b) => { if (typeof b === "number") { const a = []; do { a.unshift(b & 255); b = Math.floor(b / 256); } while (b); b = Uint8Array.from(a); } let i = 0; while (i < b.length - 1 && !b[i]) i++; b = b.slice(i); return tlv(2, b[0] & 128 ? cat(Uint8Array.of(0), b) : b); };
  const oid = (s) => { const p = s.split(".").map(Number), o = [p[0] * 40 + p[1]]; p.slice(2).forEach((n) => { const a = [n & 127]; while ((n = Math.floor(n / 128))) a.unshift((n & 127) | 128); o.push(...a); }); return tlv(6, Uint8Array.from(o)); };
  const bits = (b, unused = 0) => tlv(3, cat(Uint8Array.of(unused), b));
  const oct = (b) => tlv(4, b), bool = (v) => tlv(1, Uint8Array.of(v ? 255 : 0));
  const ctx = (n, body, cons = true) => tlv((cons ? 0xa0 : 0x80) | n, body);
  const p2 = (n) => String(n).padStart(2, "0");
  const time = (d) => { const y = d.getUTCFullYear(), r = p2(d.getUTCMonth() + 1) + p2(d.getUTCDate()) + p2(d.getUTCHours()) + p2(d.getUTCMinutes()) + p2(d.getUTCSeconds()) + "Z"; return y < 2050 ? tlv(0x17, enc.encode(p2(y % 100) + r)) : tlv(0x18, enc.encode(y + r)); };

  const OID = (M.OID = {
    "2.5.4.3": "CN", "2.5.4.6": "C", "2.5.4.7": "L", "2.5.4.8": "ST", "2.5.4.10": "O", "2.5.4.11": "OU", "2.5.4.5": "serialNumber", "1.2.840.113549.1.9.1": "emailAddress", "0.9.2342.19200300.100.1.25": "DC",
    "2.5.29.14": "subjectKeyIdentifier", "2.5.29.15": "keyUsage", "2.5.29.17": "subjectAltName", "2.5.29.19": "basicConstraints", "2.5.29.30": "nameConstraints", "2.5.29.31": "cRLDistributionPoints", "2.5.29.32": "certificatePolicies", "2.5.29.35": "authorityKeyIdentifier", "2.5.29.37": "extendedKeyUsage", "2.5.29.20": "cRLNumber", "2.5.29.21": "reasonCode",
    "1.3.6.1.5.5.7.1.1": "authorityInfoAccess", "1.3.6.1.4.1.11129.2.4.2": "signedCertificateTimestamps", "1.3.6.1.4.1.11129.2.4.3": "ctPoison", "1.3.6.1.5.5.7.1.24": "tlsFeature",
    "1.3.6.1.5.5.7.3.1": "serverAuth", "1.3.6.1.5.5.7.3.2": "clientAuth", "1.3.6.1.5.5.7.3.3": "codeSigning", "1.3.6.1.5.5.7.3.4": "emailProtection", "1.3.6.1.5.5.7.3.8": "timeStamping", "1.3.6.1.5.5.7.3.9": "OCSPSigning", "2.5.29.37.0": "anyExtendedKeyUsage",
    "1.3.6.1.5.5.7.48.1": "OCSP", "1.3.6.1.5.5.7.48.2": "caIssuers", "2.23.140.1.2.1": "domain validated (DV)", "2.23.140.1.2.2": "organization validated (OV)", "2.23.140.1.2.3": "individual validated (IV)", "2.23.140.1.1": "extended validation (EV)",
    "1.2.840.10045.2.1": "id-ecPublicKey", "1.2.840.10045.3.1.7": "P-256", "1.3.132.0.34": "P-384", "1.3.132.0.35": "P-521", "1.2.840.113549.1.1.1": "rsaEncryption", "1.3.101.112": "Ed25519",
    "1.2.840.10045.4.3.2": "ecdsa-with-SHA256", "1.2.840.10045.4.3.3": "ecdsa-with-SHA384", "1.2.840.10045.4.3.4": "ecdsa-with-SHA512", "1.2.840.113549.1.1.5": "sha1WithRSAEncryption", "1.2.840.113549.1.1.11": "sha256WithRSAEncryption", "1.2.840.113549.1.1.12": "sha384WithRSAEncryption", "1.2.840.113549.1.1.13": "sha512WithRSAEncryption", "1.2.840.113549.1.1.10": "rsassaPss",
    "2.16.840.1.101.3.4.3.17": "ML-DSA-44", "2.16.840.1.101.3.4.3.18": "ML-DSA-65", "2.16.840.1.101.3.4.3.19": "ML-DSA-87", "1.2.840.113549.1.9.14": "extensionRequest",
  });
  const byName = Object.fromEntries(Object.entries(OID).map(([k, v]) => [v, k]));
  const KU = ["digitalSignature", "nonRepudiation", "keyEncipherment", "dataEncipherment", "keyAgreement", "keyCertSign", "cRLSign", "encipherOnly", "decipherOnly"];

  /** {C, O, CN, …} → Name */
  const encName = (n) => seq(...["C", "ST", "L", "O", "OU", "CN"].filter((k) => n[k]).map((k) => set(seq(oid(byName[k]), tlv(k === "C" ? 0x13 : 0x0c, enc.encode(n[k]))))));
  const ip4 = (s) => /^\d{1,3}(\.\d{1,3}){3}$/.test(s);
  const genName = (s) => (s.includes("://") ? ctx(6, enc.encode(s), false) : s.includes("@") ? ctx(1, enc.encode(s), false) : ip4(s) ? ctx(7, Uint8Array.from(s.split(".").map(Number)), false) : ctx(2, enc.encode(s.toLowerCase()), false));
  const ext = (name, body, crit) => seq(oid(byName[name]), ...(crit ? [bool(true)] : []), oct(body));
  const kuBits = (list) => { let v = 0; list.forEach((k) => (v |= 0x8000 >> KU.indexOf(k))); const b = v & 255 ? [v >> 8, v & 255] : [v >> 8]; let u = 0; while (!((b[b.length - 1] >> u) & 1)) u++; return bits(Uint8Array.from(b), u); };
  function encExts(o) {
    const e = [];
    if (o.ca !== undefined) e.push(ext("basicConstraints", o.ca ? seq(bool(true), ...(o.pathLen != null ? [uint(o.pathLen)] : [])) : seq(), true));
    if (o.ku && o.ku.length) e.push(ext("keyUsage", kuBits(o.ku), true));
    if (o.eku && o.eku.length) e.push(ext("extendedKeyUsage", seq(...o.eku.map((k) => oid(byName[k])))));
    if (o.san && o.san.length) e.push(ext("subjectAltName", seq(...o.san.map(genName))));
    if (o.ski) e.push(ext("subjectKeyIdentifier", oct(o.ski)));
    if (o.aki) e.push(ext("authorityKeyIdentifier", seq(ctx(0, o.aki, false))));
    if (o.permitted && o.permitted.length) e.push(ext("nameConstraints", seq(ctx(0, cat(...o.permitted.map((d) => seq(ctx(2, enc.encode(d), false)))))), true));
    if (o.policy) e.push(ext("certificatePolicies", seq(seq(oid(byName[o.policy])))));
    if (o.crl) e.push(ext("cRLDistributionPoints", seq(seq(ctx(0, ctx(0, ctx(6, enc.encode(o.crl), false)))))));
    return e;
  }

  /* ---------- keys and signatures ---------- */
  const ALG = {
    "P-256": { gen: { name: "ECDSA", namedCurve: "P-256" }, sig: "ecdsa-with-SHA256", hash: "SHA-256", n: 32 },
    "P-384": { gen: { name: "ECDSA", namedCurve: "P-384" }, sig: "ecdsa-with-SHA384", hash: "SHA-384", n: 48 },
    "RSA-2048": { gen: { name: "RSASSA-PKCS1-v1_5", modulusLength: 2048, publicExponent: Uint8Array.of(1, 0, 1), hash: "SHA-256" }, sig: "sha256WithRSAEncryption", hash: "SHA-256" },
    "RSA-3072": { gen: { name: "RSASSA-PKCS1-v1_5", modulusLength: 3072, publicExponent: Uint8Array.of(1, 0, 1), hash: "SHA-256" }, sig: "sha256WithRSAEncryption", hash: "SHA-256" },
  };
  const algId = (a) => (a.startsWith("P-") ? seq(oid(byName[ALG[a].sig])) : seq(oid(byName[ALG[a].sig]), Uint8Array.of(5, 0)));
  /** a key pair: {alg, priv, pub, spki, ski} */
  M.genKey = async (alg = "P-384") => {
    const k = await subtle().generateKey(ALG[alg].gen, true, ["sign", "verify"]);
    const spki = new Uint8Array(await subtle().exportKey("spki", k.publicKey));
    return { alg, priv: k.privateKey, pub: k.publicKey, spki, ski: await keyId(spki) };
  };
  const keyId = async (spki) => (await M.sha256(M.parse(spki).children[1].value.slice(1))).slice(0, 20);
  M.keyPem = async (k) => M.pem(new Uint8Array(await subtle().exportKey("pkcs8", k.priv)), "PRIVATE KEY");
  const rawToDer = (r) => seq(uint(r.slice(0, r.length / 2)), uint(r.slice(r.length / 2)));
  const derToRaw = (d, n) => { const fit = (b) => { let i = 0; while (i < b.length - 1 && !b[i]) i++; b = b.slice(i); const o = new Uint8Array(n); if (b.length > n) throw new Error("bad signature"); o.set(b, n - b.length); return o; }; const s = M.parse(d); return cat(fit(s.children[0].value), fit(s.children[1].value)); };
  M.sign = async (key, data) => {
    const A = ALG[key.alg], s = new Uint8Array(await subtle().sign(A.n ? { name: "ECDSA", hash: A.hash } : A.gen.name, key.priv, data));
    return A.n ? rawToDer(s) : s;
  };
  /** check a signature; sigAlg is a name such as ecdsa-with-SHA384 */
  M.verify = async (spki, sigAlg, sig, data) => {
    const h = (sigAlg.match(/SHA-?(1|256|384|512)/i) || [])[1], info = M.keyInfo(spki);
    if (!h) throw new Error(sigAlg);
    const hash = "SHA-" + h;
    try {
      if (info.type === "EC") {
        const k = await subtle().importKey("spki", spki, { name: "ECDSA", namedCurve: info.name }, false, ["verify"]);
        return await subtle().verify({ name: "ECDSA", hash }, k, derToRaw(sig, { "P-256": 32, "P-384": 48, "P-521": 66 }[info.name]), data);
      }
      const k = await subtle().importKey("spki", spki, { name: "RSASSA-PKCS1-v1_5", hash }, false, ["verify"]);
      return await subtle().verify("RSASSA-PKCS1-v1_5", k, sig, data);
    } catch (e) { return false; }
  };

  /* ---------- making certificates, requests and revocation lists ---------- */
  const DAY = 864e5;
  M.DAY = DAY;
  /** o: {subject, spki|key, issuer:{name, key, cert}, from, to | days, serial, ca, pathLen, ku, eku, san, permitted, policy, crl}. No issuer = self-signed */
  M.makeCert = async (o) => {
    const spki = o.spki || o.key.spki, signer = o.issuer ? o.issuer.key : o.key, iname = o.issuer ? o.issuer.nameDer : encName(o.subject);
    const from = new Date(Math.floor((o.from || Date.now() - 36e5) / 1000) * 1000), to = new Date(o.to || +from + (o.days || 45) * DAY - 1000);
    const serial = o.serial || (() => { const s = M.random(16); s[0] = (s[0] & 0x7f) | 0x40; return s; })();
    const ski = await keyId(spki), nameDer = encName(o.subject);
    const exts = encExts({ ...o, ski, aki: o.issuer ? signer.ski : undefined });
    const tbs = seq(ctx(0, uint(2)), uint(serial), algId(signer.alg), iname, seq(time(from), time(to)), nameDer, spki, ctx(3, seq(...exts)));
    const der = seq(tbs, algId(signer.alg), bits(await M.sign(signer, tbs)));
    return M.readCert(der);
  };
  /** something that can sign others: pass it as o.issuer */
  M.authority = (cert, key) => ({ cert, key, nameDer: cert.subjectDer });
  M.makeCsr = async (o) => {
    const attrs = ctx(0, seq(oid(byName.extensionRequest), set(seq(...encExts({ san: o.san, ca: o.ca, eku: o.eku })))));
    const info = seq(uint(0), encName(o.subject), o.key.spki, attrs);
    return seq(info, algId(o.key.alg), bits(await M.sign(o.key, info)));
  };
  /** list = [{serial, when, reason}] */
  M.makeCrl = async (ca, list, o = {}) => {
    const now = new Date(Math.floor((o.now || Date.now()) / 1000) * 1000), R = { keyCompromise: 1, superseded: 4, cessationOfOperation: 5 };
    const rows = list.map((r) => seq(uint(r.serial), time(new Date(r.when)), ...(R[r.reason] ? [seq(seq(oid(byName.reasonCode), oct(tlv(10, Uint8Array.of(R[r.reason])))))] : [])));
    const tbs = seq(uint(1), algId(ca.key.alg), ca.nameDer, time(now), time(new Date(+now + (o.days || 7) * DAY)), ...(rows.length ? [seq(...rows)] : []), ctx(0, seq(ext("authorityKeyIdentifier", seq(ctx(0, ca.key.ski, false))), ext("cRLNumber", uint(o.number || 1)))));
    return seq(tbs, algId(ca.key.alg), bits(await M.sign(ca.key, tbs)));
  };

  /* ---------- reading DER ---------- */
  const TAGS = { 1: "BOOLEAN", 2: "INTEGER", 3: "BIT STRING", 4: "OCTET STRING", 5: "NULL", 6: "OBJECT IDENTIFIER", 10: "ENUMERATED", 12: "UTF8String", 16: "SEQUENCE", 17: "SET", 19: "PrintableString", 20: "T61String", 22: "IA5String", 23: "UTCTime", 24: "GeneralizedTime", 30: "BMPString" };
  /** bytes → tree of {tag, name, cons, start, head, end, value, children} */
  M.parse = (b, start = 0, end = b.length, deep = 0) => {
    if (start >= end) throw new Error("The data stops too early.");
    if (deep > 40) throw new Error("This is nested too deeply.");
    const tag = b[start];
    if ((tag & 31) === 31) throw new Error("That isn't a certificate (unknown tag).");
    let i = start + 1, n = b[i++];
    if (n === undefined) throw new Error("The data stops too early.");
    if (n & 128) { let k = n & 127; if (!k || k > 4) throw new Error("That isn't proper DER."); n = 0; while (k--) n = n * 256 + b[i++]; }
    if (!(i + n <= end)) throw new Error("The data stops too early: a length says more bytes follow.");
    const cls = tag >> 6, num = tag & 31, cons = !!(tag & 32);
    const t = { tag, cls, num, cons, start, head: i - start, end: i + n, value: b.slice(i, i + n), raw: b.slice(start, i + n), name: cls === 2 ? `[${num}]` : TAGS[num] || "tag " + tag, children: null };
    if (cons) { t.children = []; let p = i; while (p < i + n) { const c = M.parse(b, p, i + n, deep + 1); t.children.push(c); p = c.end; } }
    return t;
  };
  const rdOid = (v) => { const o = [Math.min(2, Math.floor(v[0] / 40))]; o.push(v[0] - o[0] * 40); let n = 0; for (let i = 1; i < v.length; i++) { n = n * 128 + (v[i] & 127); if (!(v[i] & 128)) { o.push(n); n = 0; } } return o.join("."); };
  M.oidOf = (t) => rdOid(t.value);
  const oname = (t) => { const o = rdOid(t.value); return OID[o] || o; };
  const rdTime = (t) => { const s = dec.decode(t.value), g = t.num === 24, y = g ? +s.slice(0, 4) : (+s.slice(0, 2) >= 50 ? 1900 : 2000) + +s.slice(0, 2), r = s.slice(g ? 4 : 2); return new Date(Date.UTC(y, +r.slice(0, 2) - 1, +r.slice(2, 4), +r.slice(4, 6), +r.slice(6, 8), +r.slice(8, 10) || 0)); };
  const rdStr = (t) => (t.num === 30 ? Array.from({ length: t.value.length / 2 }, (_, i) => String.fromCharCode(t.value[i * 2] * 256 + t.value[i * 2 + 1])).join("") : dec.decode(t.value));
  const rdName = (t) => t.children.map((r) => r.children.map((a) => [oname(a.children[0]), rdStr(a.children[1])])).flat();
  M.nameText = (n) => n.map(([k, v]) => `${k}=${v}`).join(", ");
  const cn = (n) => { const c = [...n].reverse().find((x) => x[0] === "CN"); return c ? c[1] : M.nameText(n); };
  const rdIp = (v) => (v.length === 4 ? [...v].join(".") : v.length === 16 ? Array.from({ length: 8 }, (_, i) => ((v[i * 2] << 8) | v[i * 2 + 1]).toString(16)).join(":") : M.hex(v));
  const rdGen = (g) => (g.num === 2 || g.num === 1 || g.num === 6 ? { t: { 1: "email", 2: "DNS", 6: "URI" }[g.num], v: dec.decode(g.value) } : g.num === 7 ? { t: "IP", v: rdIp(g.value) } : g.num === 4 ? { t: "name", v: M.nameText(rdName(g.children[0])) } : { t: g.name, v: M.hex(g.value) });
  M.keyInfo = (spki) => {
    const t = M.parse(spki), a = oname(t.children[0].children[0]), key = t.children[1].value.slice(1);
    if (a === "id-ecPublicKey") { const c = oname(t.children[0].children[1]); return { type: "EC", name: c, text: `ECDSA ${c}`, bytes: key.length }; }
    if (a === "rsaEncryption") { const m = M.parse(key).children[0].value, n = (m.length - (m[0] ? 0 : 1)) * 8; return { type: "RSA", name: "RSA-" + n, text: `RSA ${n} bit`, bytes: key.length }; }
    return { type: a, name: a, text: a, bytes: key.length };
  };
  function rdExt(e) {
    const c = e.children, crit = c.length > 2 && c[1].num === 1 && c[1].value[0] !== 0, body = c[c.length - 1].value, name = oname(c[0]), x = { name, oid: rdOid(c[0].value), critical: crit, text: "", raw: body };
    let t; try { t = M.parse(body); } catch (er) { t = null; }
    if (!t) { x.text = M.hex(body, " ").slice(0, 80); return x; }
    if (name === "basicConstraints") { const k = t.children; x.ca = !!(k[0] && k[0].num === 1 && k[0].value[0]); const pl = k.find((q) => q.num === 2); x.pathLen = pl ? pl.value[0] : null; x.text = x.ca ? `CA: yes${x.pathLen != null ? `, path length ${x.pathLen}` : ""}` : "CA: no"; }
    else if (name === "keyUsage") { const v = (t.value[1] << 8) | (t.value[2] || 0); x.list = KU.filter((_, i) => v & (0x8000 >> i)); x.text = x.list.join(", "); }
    else if (name === "extendedKeyUsage") { x.list = t.children.map(oname); x.text = x.list.join(", "); }
    else if (name === "subjectAltName") { x.list = t.children.map(rdGen); x.text = x.list.map((g) => `${g.t}:${g.v}`).join(", "); }
    else if (name === "subjectKeyIdentifier") { x.id = M.hex(t.value); x.text = M.hex(t.value, ":"); }
    else if (name === "authorityKeyIdentifier") { const k = t.children.find((q) => q.num === 0); x.id = k ? M.hex(k.value) : null; x.text = k ? M.hex(k.value, ":") : "(no key id)"; }
    else if (name === "nameConstraints") { const pick = (n) => { const s = t.children.find((q) => q.num === n); return s ? s.children.map((q) => rdGen(q.children[0])) : []; }; x.permitted = pick(0); x.excluded = pick(1); x.text = [x.permitted.length ? "only: " + x.permitted.map((g) => g.v).join(", ") : "", x.excluded.length ? "never: " + x.excluded.map((g) => g.v).join(", ") : ""].filter(Boolean).join(" · "); }
    else if (name === "cRLDistributionPoints") { const u = []; const walk = (n) => { if (n.cls === 2 && n.num === 6 && !n.cons) u.push(dec.decode(n.value)); (n.children || []).forEach(walk); }; walk(t); x.list = u; x.text = u.join(", "); }
    else if (name === "authorityInfoAccess") x.text = t.children.map((a) => `${oname(a.children[0])}: ${rdGen(a.children[1]).v}`).join(", ");
    else if (name === "certificatePolicies") x.text = t.children.map((p) => oname(p.children[0])).join(", ");
    else if (name === "signedCertificateTimestamps") { const v = t.value; let i = 2, n = 0; while (i < v.length) { i += 2 + ((v[i] << 8) | v[i + 1]); n++; } x.count = n; x.text = `${n} receipts from public logs`; }
    else x.text = M.hex(body, " ").slice(0, 80);
    return x;
  }
  /** DER → everything worth knowing about a certificate */
  M.readCert = (der) => {
    const t = M.parse(der);
    if (!t.children || t.children.length !== 3 || !t.children[0].children) throw new Error("That's valid DER, but not a certificate.");
    const [tbs, alg, sig] = t.children; let i = 0; const k = tbs.children, c = { der, tbs: tbs.raw, version: 1 };
    if (k[0].cls === 2) { c.version = M.parse(k[0].value).value[0] + 1; i = 1; }
    c.serial = M.hex(k[i].value).replace(/^00(?=.)/, ""); c.serialBytes = k[i].value;
    c.sigAlg = oname(alg.children[0]); c.issuer = rdName(k[i + 2]); c.issuerDer = k[i + 2].raw;
    c.from = rdTime(k[i + 3].children[0]); c.to = rdTime(k[i + 3].children[1]);
    c.subject = rdName(k[i + 4]); c.subjectDer = k[i + 4].raw; c.spki = k[i + 5].raw; c.key = M.keyInfo(c.spki);
    const xt = k.slice(i + 6).find((q) => q.cls === 2 && q.num === 3); c.ext = xt ? xt.children[0].children.map(rdExt) : [];
    c.sig = sig.value.slice(1); c.get = (n) => c.ext.find((e) => e.name === n);
    const bc = c.get("basicConstraints"); c.ca = !!(bc && bc.ca); c.pathLen = bc ? bc.pathLen : null;
    c.san = (c.get("subjectAltName") || { list: [] }).list; c.ku = (c.get("keyUsage") || {}).list; c.eku = (c.get("extendedKeyUsage") || {}).list;
    c.ski = (c.get("subjectKeyIdentifier") || {}).id; c.aki = (c.get("authorityKeyIdentifier") || {}).id;
    c.name = cn(c.subject) || (c.san[0] ? c.san[0].v : "(no name)"); c.issuerName = cn(c.issuer);
    c.self = M.hex(c.issuerDer) === M.hex(c.subjectDer); c.days = Math.round((c.to - c.from + 1000) / DAY * 10) / 10;
    return c;
  };
  M.readCsr = (der) => {
    const t = M.parse(der), k = t.children[0].children; if (k.length < 3 || k[1].num !== 16) throw new Error("That isn't a certificate request.");
    const at = k[3] && k[3].children.find((a) => oname(a.children[0]) === "extensionRequest"), ex = at ? at.children[1].children[0].children.map(rdExt) : [];
    return { subject: rdName(k[1]), spki: k[2].raw, key: M.keyInfo(k[2].raw), ext: ex, san: (ex.find((e) => e.name === "subjectAltName") || { list: [] }).list, info: t.children[0].raw, sig: t.children[2].value.slice(1), sigAlg: oname(t.children[1].children[0]), der };
  };
  M.readCrl = (der) => {
    const t = M.parse(der), k = t.children[0].children.filter((q) => q.cls !== 2), rows = k.slice(5)[0];
    return { issuer: rdName(k[2]), issuerDer: k[2].raw, at: rdTime(k[3]), next: rdTime(k[4]), list: rows && rows.children ? rows.children.map((r) => ({ serial: M.hex(r.children[0].value).replace(/^00(?=.)/, ""), when: rdTime(r.children[1]) })) : [], tbs: t.children[0].raw, sig: t.children[2].value.slice(1), sigAlg: oname(t.children[1].children[0]) };
  };
  M.fingerprint = async (c) => M.hex(await M.sha256(c.der), ":").toUpperCase();

  /* ---------- names ---------- */
  /** does a name on a certificate cover this host? returns {ok, why} */
  M.hostMatch = (pattern, host) => {
    const p = pattern.toLowerCase().replace(/\.$/, ""), h = host.toLowerCase().replace(/\.$/, "");
    if (ip4(h) || ip4(p)) return { ok: p === h, why: p === h ? "same address" : "addresses must match exactly" };
    if (p === h) return { ok: true, why: "exactly the same name" };
    if (!p.startsWith("*.")) { const s = h.endsWith("." + p); return { ok: false, why: s ? "that's a subdomain: a plain name covers only itself" : p.endsWith("." + h) ? "the name is longer than the address" : "a different name" }; }
    if (p.slice(2).split(".").length < 2) return { ok: false, why: "a star directly in front of a top-level domain is not allowed" };
    const pl = p.split("."), hl = h.split(".");
    if (h === p.slice(2)) return { ok: false, why: "the star needs something in its place: the bare domain isn't covered" };
    if (!h.endsWith(p.slice(1))) return { ok: false, why: "a different domain" };
    if (hl.length !== pl.length) return { ok: false, why: "a star stands for exactly one part, never for two" };
    return { ok: true, why: `the star stands for “${hl[0]}”` };
  };

  /* ---------- checking a chain, like a browser does ---------- */
  /** leaf: cert, pool: certs the server sent, roots: trusted certs, o: {host, now, usage, crls: [{issuerDer, list}]}
      → {ok, path, steps: [{id, ok, title, text}]} ; ok is true / false / null (couldn't be checked) */
  M.validate = async (leaf, pool, roots, o = {}) => {
    const now = o.now || Date.now(), usage = o.usage || "serverAuth", steps = [], say = (id, ok, title, text) => { steps.push({ id, ok, title, text }); return ok; };
    const same = (a, b) => M.hex(a.der) === M.hex(b.der), fits = (c, p) => M.hex(c.issuerDer) === M.hex(p.subjectDer) && (!c.aki || !p.ski || c.aki === p.ski);
    // 1. build a path up to a trusted root (try every candidate)
    let best = [leaf];
    const walk = (path) => {
      const c = path[path.length - 1];
      if (roots.some((r) => same(r, c))) return path;
      const r = roots.find((q) => fits(c, q)); if (r) return [...path, r];
      if (path.length > best.length) best = path;
      if (path.length > 8) return null;
      for (const p of pool) if (!path.some((q) => same(q, p)) && fits(c, p)) { const f = walk([...path, p]); if (f) return f; }
      return null;
    };
    const path = walk([leaf]), end = best[best.length - 1];
    const chain = path || best;
    say("chain", !!path, "Is there a path to a root I trust?", path ? path.map((c) => c.name).join(" → ") : end.self ? `The path ends at “${end.name}”, which vouches for itself. I don't know it.` : `“${end.name}” was signed by “${end.issuerName}”, but nobody gave me that certificate, and it isn't in my trust store.`);
    // 2. signatures
    let bad = null, weak = null;
    for (let i = 0; i < chain.length - 1; i++) { if (/sha1|md5/i.test(chain[i].sigAlg)) weak = chain[i]; if (!(await M.verify(chain[i + 1].spki, chain[i].sigAlg, chain[i].sig, chain[i].tbs))) { bad = chain[i]; break; } }
    if (chain.length > 1) say("sig", !bad && !weak, "Is every signature real?", bad ? `The signature on “${bad.name}” doesn't fit its contents. Somebody changed it, or it was signed with another key.` : weak ? `“${weak.name}” uses SHA-1, which can be faked.` : `${chain.length - 1} ${chain.length === 2 ? "signature" : "signatures"} checked, all fit.`);
    else say("sig", null, "Is every signature real?", "Nobody to check the signature with.");
    // 3. dates (roots are trusted by the store, but their dates are looked at too)
    const day = (d) => d.toISOString().slice(0, 10), late = chain.find((c) => now > +c.to), early = chain.find((c) => now < +c.from);
    say("date", !late && !early, "Is it valid today?", late ? `“${late.name}” ran out on ${day(late.to)}.` : early ? `“${early.name}” only starts on ${day(early.from)}. (Or your clock is wrong!)` : `Yes, until ${day(chain.reduce((a, c) => (c.to < a.to ? c : a)).to)}.`);
    // 4. may the issuers issue?
    let why = null;
    chain.slice(1).forEach((c, i) => {
      if (why) return;
      if (!c.ca) why = `“${c.name}” signed a certificate, but it isn't allowed to: it's not a CA.`;
      else if (c.ku && !c.ku.includes("keyCertSign")) why = `“${c.name}” is missing the keyCertSign permission.`;
      else if (c.pathLen != null && i > c.pathLen) why = `“${c.name}” allows only ${c.pathLen} more ${c.pathLen === 1 ? "level" : "levels"} of CAs below it.`;
    });
    say("ca", chain.length > 1 ? !why : null, "Was everybody allowed to sign?", why || (chain.length > 1 ? "Every issuer has CA: yes and keyCertSign." : "No issuer to ask."));
    // 5. purpose
    const eu = chain.slice(0, path ? -1 : undefined).find((c) => c.eku && !c.eku.includes(usage) && !c.eku.includes("anyExtendedKeyUsage")), none = usage === "serverAuth" && !leaf.eku;
    say("use", !eu, "Is it meant for this job?", eu ? `“${eu.name}” is for ${eu.eku.join(", ")}, not for ${usage}.` : none ? "No purpose is written down. Private CAs get away with it, public ones don't." : `Yes: ${usage}.`);
    // 6. host name
    if (o.host) {
      const hits = leaf.san.filter((g) => g.t === "DNS" || g.t === "IP").map((g) => ({ ...M.hostMatch(g.v, o.host), v: g.v })), hit = hits.find((h) => h.ok);
      say("name", !!hit, `Does it belong to ${o.host}?`, hit ? `“${hit.v}” fits: ${hit.why}.` : hits.length ? `It's for ${hits.map((h) => h.v).join(", ")}. ${hits[0].why[0].toUpperCase() + hits[0].why.slice(1)}.` : "There are no names in subjectAltName. (The old CN field doesn't count any more.)");
    }
    // 7. name constraints
    const nc = chain.slice(1).map((c) => ({ c, n: c.get("nameConstraints") })).find(({ n }) => n && leaf.san.some((g) => g.t === "DNS" && ((n.permitted.some((p) => p.t === "DNS") && !n.permitted.some((p) => p.t === "DNS" && (g.v === p.v || g.v.endsWith("." + p.v.replace(/^\./, ""))))) || n.excluded.some((p) => p.t === "DNS" && (g.v === p.v || g.v.endsWith("." + p.v.replace(/^\./, "")))))));
    if (nc || chain.some((c) => c.get("nameConstraints"))) say("nc", !nc, "Is the issuer allowed to speak for this name?", nc ? `“${nc.c.name}” may only sign: ${nc.n.text}.` : "Yes, it's inside the fence (name constraints).");
    // 8. revoked?
    if (o.crls) {
      const r = chain.slice(0, -1).map((c) => ({ c, l: o.crls.find((k) => M.hex(k.issuerDer) === M.hex(c.issuerDer)) })), hit = r.find(({ c, l }) => l && l.list.some((e) => e.serial === c.serial)), known = r.some(({ l }) => l);
      say("rev", hit ? false : known ? true : null, "Has it been cancelled?", hit ? `“${hit.c.name}” is on its issuer's revocation list.` : known ? "It isn't on the revocation list." : "I have no list for this issuer, so I can't tell.");
    }
    return { ok: steps.every((s) => s.ok !== false) && !!path, path: chain, steps };
  };

  /* ---------- a Merkle tree, as used by Certificate Transparency (RFC 6962) ---------- */
  M.leafHash = (b) => M.sha256(cat(Uint8Array.of(0), b));
  M.nodeHash = (l, r) => M.sha256(cat(Uint8Array.of(1), l, r));
  const split = (n) => { let k = 1; while (k * 2 < n) k *= 2; return k; };
  M.treeHash = async (h) => (h.length === 0 ? M.sha256(new Uint8Array()) : h.length === 1 ? h[0] : M.nodeHash(await M.treeHash(h.slice(0, split(h.length))), await M.treeHash(h.slice(split(h.length)))));
  /** the neighbours you need to recompute the root: [{side, hash, span:[a, b]}] */
  M.proof = async (h, i, at = 0) => {
    if (h.length <= 1) return [];
    const k = split(h.length);
    return i < k ? [...(await M.proof(h.slice(0, k), i, at)), { side: "R", hash: await M.treeHash(h.slice(k)), span: [at + k, at + h.length] }] : [...(await M.proof(h.slice(k), i - k, at + k)), { side: "L", hash: await M.treeHash(h.slice(0, k)), span: [at, at + k] }];
  };
  M.climb = async (leaf, proof) => { let x = leaf; for (const p of proof) x = p.side === "R" ? await M.nodeHash(x, p.hash) : await M.nodeHash(p.hash, x); return x; };
})(typeof window !== "undefined" ? window : globalThis);
