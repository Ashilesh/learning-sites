/* The AI Sketchbook: navigation, theme and every hands-on widget. */
(function () {
'use strict';
const $ = s => document.querySelector(s), $$ = s => Array.from(document.querySelectorAll(s));
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const store = { get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } } };
const safe = (name, fn) => { try { fn(); } catch (e) { console.error('widget ' + name, e); } };
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const scenes = () => window.AIScenes || {};

/* ---------- chapters, menu, progress ---------- */
const CH = [
  ['what', 'What is AI?', 'b', 'pink'], ['learn', 'How machines learn', 'b', 'orange'], ['kinds', 'Three ways machines learn', 'b', 'green'], ['neural', 'Neural networks', 'b', 'violet'],
  ['matrix', 'Matrix math', 'i', 'cyan'], ['tokens', 'Tokens', 'b', 'green'], ['embed', 'Embeddings', 'i', 'yellow'], ['transformer', 'Transformers & attention', 'a', 'red'],
  ['generate', 'How an LLM writes', 'b', 'pink'], ['training', 'How LLMs are trained', 'i', 'orange'], ['thinking', 'Thinking models', 'i', 'cyan'], ['senses', 'Pictures, voices & video', 'i', 'red'],
  ['prompting', 'Prompting', 'b', 'violet'], ['rag', 'RAG', 'i', 'cyan'], ['agents', 'Agents', 'i', 'green'], ['mcp', 'Tools, MCP & Skills', 'a', 'yellow'],
  ['harness', 'The harness', 'i', 'violet'], ['system1', 'Fast decision models', 'i', 'cyan'],
  ['models', 'Choosing & running models', 'i', 'orange'], ['build', 'Building with AI', 'a', 'pink'], ['safety', 'Safety & limits', 'b', 'violet'], ['society', 'AI & society', 'b', 'green'],
  ['finish', 'Quiz, glossary & cheat sheet', 'b', 'orange']
];
const LV = { b: 'Basic', i: 'Intermediate', a: 'Advanced' };
const PARTS = [['Meet AI', [0, 1, 2], 'pink'], ['Inside the brain', [3, 4], 'violet'], ['How LLMs work', [5, 6, 7, 8, 9, 10], 'cyan'], ['Seeing & talking', [11, 12], 'orange'], ['Building with AI', [13, 14, 15, 16, 17, 18, 19], 'green'], ['Being smart about AI', [20, 21, 22], 'yellow']];
const onColor = c => c === 'yellow' ? ';--on:#1e1b2e' : '';
/* chapter badges and "chapter N" links always follow the order in CH */
safe('numbers', () => {
  CH.forEach(([id, t], i) => { const sec = document.getElementById(id); if (!sec) return; sec.dataset.title = `${i + 1} · ${t}`; const n = sec.querySelector('.num'); if (n) n.textContent = i + 1; });
  $$('a.xr').forEach(a => { const i = CH.findIndex(c => '#' + c[0] === a.getAttribute('href')); if (i >= 0) a.textContent = a.classList.contains('n') ? String(i + 1) : `chapter ${i + 1}`; });
});
safe('nav', () => {
  $('#toc').innerHTML = CH.map(([id, t, l, c], i) => `<a href="#${id}" style="--c:var(--${c})${onColor(c)}"><span class="dot">${i + 1}</span><span><b>${esc(t)}</b><small>${LV[l]}</small></span></a>`).join('');
  $('#parts').innerHTML = PARTS.map(([n, ids, c], pi) => `<div class="part" style="--c:var(--${c})"><h4>Part ${pi + 1} · ${esc(n)}</h4><ol>${ids.map(i => `<li><a href="#${CH[i][0]}"><span>${i + 1}</span>${esc(CH[i][1])}</a></li>`).join('')}</ol></div>`).join('');
  const dr = $('#drawer'), mb = $('#menuBtn');
  const open = v => { dr.classList.toggle('open', v); mb.setAttribute('aria-expanded', v); document.body.style.overflow = v ? 'hidden' : ''; if (v) $('#toc a').focus(); };
  mb.addEventListener('click', () => open(true));
  $$('[data-open-menu]').forEach(b => b.addEventListener('click', () => open(true)));
  $('#closeDrawer').addEventListener('click', () => { open(false); mb.focus(); });
  dr.addEventListener('click', e => { if (e.target === dr || e.target.closest('a')) open(false); });
  addEventListener('keydown', e => { if (e.key === 'Escape' && dr.classList.contains('open')) { open(false); mb.focus(); } });
  const prog = $('#prog'), now = $('#now'); let tick = false;
  addEventListener('scroll', () => { if (tick) return; tick = true; requestAnimationFrame(() => { tick = false; const h = document.documentElement.scrollHeight - innerHeight; prog.style.width = (h > 0 ? scrollY / h * 100 : 0) + '%'; }); }, { passive: true });
  const secs = $$('section.ch, section.hero');
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) now.textContent = e.target.dataset.title || 'Start here'; }), { rootMargin: '-35% 0px -60% 0px' });
  secs.forEach(s => io.observe(s));
});

/* ---------- theme ---------- */
safe('theme', () => {
  const btn = $('#themeBtn'), ico = $('#themeIco'), txt = $('#themeTxt'), root = document.documentElement, mq = matchMedia('(prefers-color-scheme: dark)');
  const cur = () => root.getAttribute('data-theme') || (mq.matches ? 'dark' : 'light');
  const paint = () => {
    const dark = cur() === 'dark';
    ico.innerHTML = dark ? '<circle cx="12" cy="12" r="4.5" fill="currentColor"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1L7 17M17 7l2.1-2.1" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>' : '<path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z" fill="currentColor"/>';
    txt.textContent = dark ? 'Day' : 'Night'; btn.setAttribute('aria-label', dark ? 'Switch to day theme' : 'Switch to night theme');
  };
  btn.addEventListener('click', () => { const n = cur() === 'dark' ? 'light' : 'dark'; root.setAttribute('data-theme', n); store.set('ais-theme', n); paint(); });
  try { mq.addEventListener('change', paint); } catch (e) { }
  paint();
});

/* ---------- copy buttons ---------- */
safe('copy', () => $$('[data-copy]').forEach(b => b.addEventListener('click', async () => {
  const el = document.getElementById(b.dataset.copy); const old = b.textContent;
  try { await navigator.clipboard.writeText(el.innerText); b.textContent = 'Copied!'; } catch (e) { const r = document.createRange(); r.selectNodeContents(el); const s = getSelection(); s.removeAllRanges(); s.addRange(r); b.textContent = 'Selected: press Ctrl/Cmd+C'; }
  setTimeout(() => b.textContent = old, 1800);
})));

/* ---------- hero bubble ---------- */
safe('bubble', () => {
  const msgs = ["Hi! I'm Sketchy. Drag me around!", 'I learned to talk by guessing the next word. Billions of times!', "Inside my head: just numbers. Lots and lots of numbers.", 'Every chapter has a 3D model. Spin them all!', 'Short on time? Read the yellow sticky notes.'];
  let i = 0; const b = $('#bubble'); if (!b || reduce) return;
  setInterval(() => { i = (i + 1) % msgs.length; b.textContent = msgs[i]; }, 4500);
});

/* ---------- AI or not + timeline ---------- */
safe('aiq', () => {
  const Q = [
    ['A calculator adding 2 + 2', false, 'It follows fixed maths rules and never learns anything.'],
    ['Your email app moving scams to the spam folder', true, 'It learned from millions of emails people marked as junk.'],
    ['A lamp that turns on when you clap', false, 'A simple sound switch: loud noise means on. No learning.'],
    ['A video app suggesting what to watch next', true, 'It learns from what millions of viewers watched, skipped and loved.'],
    ['Your phone unlocking when it sees your face', true, 'A neural network learned to recognise your face.'],
    ['A microwave timer', false, 'It just counts down. Nothing is learned.'],
    ['A chatbot writing a poem about your cat', true, 'Generative AI: an LLM predicting one word at a time.'],
    ['A traffic light on a fixed timer', false, 'Fixed rules. (Some cities do use AI to time lights, though!)']
  ];
  let score = 0, answered = 0; const box = $('#aiq'), out = $('#aiqScore');
  box.innerHTML = Q.map(([q], i) => `<div class="card" style="--c:var(--${['pink', 'cyan', 'green', 'orange'][i % 4]})" data-i="${i}"><p class="q">${esc(q)}</p><div class="row"><button class="btn sm" type="button" data-a="1">AI</button><button class="btn sm alt" type="button" data-a="0">Not AI</button></div><p class="ans"></p></div>`).join('');
  box.addEventListener('click', e => {
    const b = e.target.closest('button[data-a]'); if (!b) return; const card = b.closest('.card'); if (card.classList.contains('done')) return;
    const [, ai, why] = Q[+card.dataset.i], right = (b.dataset.a === '1') === ai;
    card.classList.add('done'); answered++; if (right) score++;
    card.querySelectorAll('button').forEach(x => x.disabled = true);
    card.querySelector('.ans').innerHTML = `<span class="${right ? 'ok' : 'no'}">${right ? 'Yes!' : 'Not quite.'}</span> It's <b>${ai ? 'AI' : 'not AI'}</b>. ${esc(why)}`;
    out.textContent = `${score} / ${Q.length}` + (answered === Q.length ? (score === Q.length ? ': perfect!' : ': nice work!') : '');
  });
});
safe('timeline', () => {
  const E = [
    ['1950', 'Alan Turing asks "Can machines think?" and proposes a test: can a machine chat so well you can\'t tell it from a person?', 'violet'],
    ['1956', 'The name "artificial intelligence" is coined at a summer workshop at Dartmouth College.', 'pink'],
    ['1966', 'ELIZA, the first chatbot, pretends to be a therapist using simple pattern rules.', 'orange'],
    ['1997', 'IBM\'s Deep Blue beats world chess champion Garry Kasparov.', 'cyan'],
    ['2012', 'A neural network called AlexNet wins an image contest by a mile. GPUs + big data kick off the deep learning boom.', 'green'],
    ['2016', 'AlphaGo beats Go champion Lee Sedol, a game with more positions than atoms in the universe.', 'yellow'],
    ['2017', 'Google researchers publish "Attention Is All You Need": the transformer is born.', 'red'],
    ['2020', 'GPT-3 (175 billion parameters) shows a giant language model can do new tasks from a few examples.', 'violet'],
    ['2022', 'ChatGPT launches and reaches about 100 million users in two months.', 'pink'],
    ['2024', 'Nobel Prizes go to neural network pioneers and to AlphaFold. Anthropic releases the Model Context Protocol.', 'orange'],
    ['2025–26', 'Agents go mainstream: AI that uses tools, browses, writes and runs code, and works on tasks for hours.', 'green']
  ];
  $('#timeline').innerHTML = E.map(([y, t, c]) => `<div class="card" style="--c:var(--${c})"><div class="yr">${y}</div><p>${esc(t)}</p></div>`).join('');
});

/* ---------- teach a line (gradient descent) ---------- */
safe('line', () => {
  const svg = $('#lineSvg'), lr = $('#lr'), X0 = 10, X1 = 36, Y1 = 150;
  let pts = [], w = 0, b = 0.1, steps = 0, todo = 0, boom = false;
  const gen = () => { pts = []; for (let i = 0; i < 14; i++) { const t = 12 + Math.random() * 23; pts.push([t, clamp(4 * t - 32 + (Math.random() - 0.5) * 28, 3, 145)]); } };
  const nx = t => (t - X0) / 30, ny = s => s / Y1;
  const loss = () => pts.length ? pts.reduce((a, [t, s]) => a + (w * nx(t) + b - ny(s)) ** 2, 0) / pts.length : 0;
  function gd() {
    if (boom || !pts.length) return; let gw = 0, gb = 0;
    pts.forEach(([t, s]) => { const x = nx(t), e = w * x + b - ny(s); gw += 2 * e * x; gb += 2 * e; });
    w -= +lr.value * gw / pts.length; b -= +lr.value * gb / pts.length; steps++;
    if (!isFinite(w) || Math.abs(w) > 40 || Math.abs(b) > 40) { boom = true; todo = 0; }
  }
  function draw() {
    const W = svg.clientWidth, H = svg.clientHeight; if (!W || !H) return;
    const m = { l: 46, r: 14, t: 14, b: 40 }, pw = W - m.l - m.r, ph = H - m.t - m.b;
    const px = t => m.l + (t - X0) / (X1 - X0) * pw, py = s => m.t + ph - s / Y1 * ph;
    const xt = W < 420 ? [10, 20, 30] : [10, 15, 20, 25, 30, 35];
    let h = `<defs><clipPath id="lc"><rect x="${m.l}" y="${m.t}" width="${pw}" height="${ph}"/></clipPath></defs>`;
    h += [0, 50, 100, 150].map(v => `<line x1="${m.l}" x2="${W - m.r}" y1="${py(v)}" y2="${py(v)}" stroke="var(--rule)" stroke-width="1.5"/><text x="${m.l - 8}" y="${py(v) + 5}" text-anchor="end" class="ts">${v}</text>`).join('');
    h += xt.map(v => `<text x="${px(v)}" y="${H - m.b + 22}" text-anchor="middle" class="ts">${v}°</text>`).join('');
    h += `<path d="M${m.l} ${m.t} V${m.t + ph} H${W - m.r}" class="ink" style="stroke-width:2.5"/>`;
    h += `<text x="${W - m.r}" y="${H - 4}" text-anchor="end" class="ts">temperature (°C)</text><text x="${m.l + 6}" y="${m.t + 14}" class="ts">ice creams sold</text>`;
    const f = t => Y1 * (w * nx(t) + b);
    h += `<g clip-path="url(#lc)">` + pts.map(([t, s]) => `<line x1="${px(t)}" x2="${px(t)}" y1="${py(s)}" y2="${py(f(t))}" stroke="var(--red)" stroke-width="2" stroke-dasharray="4 4" opacity=".7"/>`).join('');
    if (!boom) h += `<line x1="${px(X0)}" y1="${py(f(X0))}" x2="${px(X1)}" y2="${py(f(X1))}" stroke="var(--orange)" stroke-width="5" stroke-linecap="round"/>`;
    h += `</g>` + pts.map(([t, s]) => `<circle cx="${px(t)}" cy="${py(s)}" r="7" fill="var(--cyan)" stroke="var(--ink)" stroke-width="2"/>`).join('');
    if (boom) h += `<text x="${m.l + pw / 2}" y="${m.t + ph / 2}" text-anchor="middle" class="tb" style="fill:var(--red)">Boom! Steps too big.</text>`;
    svg.innerHTML = h;
    svg._m = { m, pw, ph };
    $('#lossOut').textContent = boom ? '∞' : Math.round(Math.sqrt(loss()) * Y1);
    $('#stepOut').textContent = steps;
    const sl = 5 * w, ic = 150 * b - 50 * w;
    $('#ruleOut').textContent = boom ? 'The rule exploded. Press Forget.' : `Rule: ice creams ≈ ${sl.toFixed(1)} × temp ${ic < 0 ? '−' : '+'} ${Math.abs(ic).toFixed(0)}`;
  }
  function run() { if (todo <= 0) return; for (let i = 0; i < 3 && todo > 0; i++, todo--) gd(); draw(); requestAnimationFrame(run); }
  $('#trainBtn').addEventListener('click', () => { const was = todo > 0; todo = 300; if (!was) run(); });
  $('#stepBtn').addEventListener('click', () => { gd(); draw(); });
  $('#resetLine').addEventListener('click', () => { w = 0; b = 0.1; steps = 0; todo = 0; boom = false; draw(); });
  $('#randPts').addEventListener('click', () => { gen(); w = 0; b = 0.1; steps = 0; todo = 0; boom = false; draw(); });
  lr.addEventListener('input', () => { $('#lrOut').textContent = (+lr.value).toFixed(2); });
  svg.addEventListener('click', e => {
    const g = svg._m; if (!g) return; const r = svg.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
    if (x < g.m.l || y < g.m.t || x > g.m.l + g.pw || y > g.m.t + g.ph) return;
    pts.push([X0 + (x - g.m.l) / g.pw * (X1 - X0), (g.m.t + g.ph - y) / g.ph * Y1]); boom = false; draw();
  });
  gen(); new ResizeObserver(draw).observe(svg);
});

/* ---------- be a neuron ---------- */
safe('neuron', () => {
  const IN = [['Sunny', 2.0, true], ['Homework done', 1.5, false], ['Friend coming', 1.0, true]];
  const st = IN.map(([n, w, on]) => ({ n, w, on })), ys = [50, 125, 200];
  $('#nTogs').innerHTML = st.map((s, i) => `<button class="tog" type="button" aria-pressed="${s.on}" data-i="${i}"><span class="bx"></span>${esc(s.n)}</button>`).join('');
  $('#nSliders').innerHTML = st.map((s, i) => `<div class="ctl"><label for="nw${i}">Weight: ${esc(s.n.toLowerCase())} <output id="nwo${i}">${s.w.toFixed(1)}</output></label><input type="range" id="nw${i}" min="-3" max="3" step="0.1" value="${s.w}" data-i="${i}"></div>`).join('');
  function draw() {
    const bias = +$('#nb').value, z = st.reduce((a, s) => a + (s.on ? s.w : 0), 0) + bias, p = 1 / (1 + Math.exp(-z));
    $('#nLines').innerHTML = st.map((s, i) => {
      const y = ys[i], ang = Math.atan2(125 - y, 285 - 62), ex = 285 - Math.cos(ang) * 54, ey = 125 - Math.sin(ang) * 54, col = s.w >= 0 ? 'var(--green)' : 'var(--red)';
      return `<line x1="62" y1="${y}" x2="${ex}" y2="${ey}" stroke="${col}" stroke-width="${1.5 + Math.abs(s.w) * 2.4}" stroke-linecap="round" opacity="${s.on ? 1 : 0.3}"/><text class="ts" x="${(62 + ex) / 2 + 4}" y="${(y + ey) / 2 - 8}" text-anchor="middle">×${s.w.toFixed(1)}</text>`;
    }).join('');
    $('#nIns').innerHTML = st.map((s, i) => `<circle cx="40" cy="${ys[i]}" r="22" fill="${s.on ? 'var(--yellow)' : 'var(--card)'}" stroke="var(--ink)" stroke-width="3"/><text class="t" x="40" y="${ys[i] + 8}" text-anchor="middle" style="fill:#1e1b2e;${s.on ? '' : 'fill:var(--ink)'}">${s.on ? 1 : 0}</text>`).join('');
    $('#nSum').textContent = z.toFixed(1);
    $('#nOut').textContent = Math.round(p * 100) + '%';
    $('#nPct').textContent = Math.round(p * 100) + '%';
    $('#nMeter').style.width = (p * 100) + '%';
    $('#nbOut').textContent = bias.toFixed(1);
    $('#nMath').textContent = st.map(s => `${s.on ? 1 : 0}×${s.w.toFixed(1)}`).join(' + ') + ` + (${bias.toFixed(1)}) = ${z.toFixed(1)}  → squish → ${Math.round(p * 100)}%`;
    $('#nDecision').textContent = p > 0.5 ? "Decision: let's go to the park!" : 'Decision: stay home today.';
  }
  $('#nTogs').addEventListener('click', e => { const b = e.target.closest('.tog'); if (!b) return; const s = st[+b.dataset.i]; s.on = !s.on; b.setAttribute('aria-pressed', s.on); draw(); });
  $('#nSliders').addEventListener('input', e => { const i = +e.target.dataset.i; st[i].w = +e.target.value; $('#nwo' + i).textContent = st[i].w.toFixed(1); draw(); });
  $('#nb').addEventListener('input', draw);
  draw();
});

/* ---------- matrix stepper + GPU grid ---------- */
safe('matrix', () => {
  const ri = () => Math.floor(Math.random() * 6) - 2, fm = v => v < 0 ? `(${v})` : v;
  let x, W, y, k, j, acc, timer = null;
  const mx = $('#mx'), calc = $('#mxCalc'), stepB = $('#mxStep');
  function render(hk = -1, hj = -1) {
    mx.innerHTML = `<div><span class="lbl">inputs</span><table><tr>${x.map((v, i) => `<td class="${i === hk ? 'on' : ''}">${v}</td>`).join('')}</tr></table></div><span class="op">×</span>` +
      `<div><span class="lbl">weights (2 neurons)</span><table>${W.map((row, r) => `<tr>${row.map((v, c) => `<td class="${r === hk && c === hj ? 'on' : ''}">${v}</td>`).join('')}</tr>`).join('')}</table></div><span class="op">=</span>` +
      `<div><span class="lbl">outputs</span><table><tr>${y.map((v, c) => `<td class="res ${c === hj && hk >= 0 ? 'on' : ''}">${v == null ? '?' : v}</td>`).join('')}</tr></table></div>`;
  }
  function fresh(rand) { x = rand ? [ri(), ri(), ri()] : [2, 1, 3]; W = rand ? [[ri(), ri()], [ri(), ri()], [ri(), ri()]] : [[1, -1], [0, 2], [2, 1]]; y = [null, null]; k = 0; j = 0; acc = []; render(); calc.textContent = 'Press Step to start.'; stepB.disabled = false; }
  function step() {
    if (j > 1) { y = [null, null]; j = 0; k = 0; acc = []; }
    acc.push(`${fm(x[k])}×${fm(W[k][j])}`); render(k, j);
    if (k === 2) {
      const s = x.reduce((a, v, i) => a + v * W[i][j], 0); y[j] = s; render(2, j);
      calc.innerHTML = `Neuron ${j + 1}: ${acc.join(' + ')} = <b>${s}</b>` + (j === 1 ? '<br>Done! One matrix multiply = a whole layer of neurons answering at once. Real LLM layers do this with grids of about 8,000 × 8,000 numbers.' : '');
      j++; k = 0; acc = [];
      if (j > 1) { stop(); }
    } else { calc.innerHTML = `Neuron ${j + 1}: ${acc.join(' + ')} + …`; k++; }
  }
  const stop = () => { clearInterval(timer); timer = null; $('#mxPlay').textContent = 'Play all'; };
  stepB.addEventListener('click', () => { stop(); step(); });
  $('#mxPlay').addEventListener('click', () => { if (timer) return stop(); if (j > 1) step(); else step(); $('#mxPlay').textContent = 'Pause'; timer = setInterval(() => { if (j > 1) return stop(); step(); }, 750); });
  $('#mxNew').addEventListener('click', () => { stop(); fresh(true); });
  fresh(false);
  let g = ''; for (let r = 0; r < 8; r++) for (let c = 0; c < 14; c++) g += `<rect x="${308 + c * 23}" y="${26 + r * 23}" width="18" height="18" rx="4" fill="var(--${(r + c) % 3 ? 'green' : 'yellow'})" stroke="var(--ink)" stroke-width="1.5"/>`;
  $('#gpuGrid').innerHTML = g;
});

/* ---------- tokenizer + BPE sketch ---------- */
const COMMON = new Set('the a an and or of to in on at for is are was were be been it its this that with as by from i you he she we they my your his her our their not no yes do does did have has had will would can could should may might what when where who why how which there here all some any more most very just so than then too also only over into out up down about after before because but if while new one two three like get make go see know think say use time day year way people thing man woman child world life hand part place work week case point number group problem fact robot learn learned learns data model word words token tokens hello how good great big small fast many r\'s'.split(' '));
const PRE = ['super', 'inter', 'trans', 'micro', 'under', 'over', 'anti', 'non', 'dis', 'pre', 'sub', 'un', 're'];
const SUF = ['ization', 'ation', 'tion', 'sion', 'ness', 'ment', 'able', 'ible', 'fully', 'ally', 'ing', 'ous', 'ive', 'ful', 'less', 'ism', 'ist', 'est', 'ize', 'ity', 'ed', 'er', 'ly', 'al'];
const KNOWN = { strawberry: ['str', 'aw', 'berry'] };
function splitWord(w) {
  const lw = w.toLowerCase(); if (KNOWN[lw]) { let i = 0; return KNOWN[lw].map(p => { const s = w.slice(i, i + p.length); i += p.length; return s; }); }
  if (COMMON.has(lw) || w.length <= 4) return [w];
  const out = []; let core = w, tail = [];
  for (const p of PRE) if (lw.startsWith(p) && w.length - p.length >= 4) { out.push(w.slice(0, p.length)); core = w.slice(p.length); break; }
  for (const s of SUF) if (core.toLowerCase().endsWith(s) && core.length - s.length >= 3) { tail = [core.slice(-s.length)]; core = core.slice(0, -s.length); break; }
  if (COMMON.has(core.toLowerCase()) || core.length <= 6) out.push(core); else for (let i = 0; i < core.length; i += 4) out.push(core.slice(i, i + 4 + (core.length - i - 4 < 2 ? core.length : 0)));
  return out.concat(tail).filter(Boolean);
}
function tokenize(text) {
  const out = [], re = /( ?[A-Za-z']+| ?[0-9]+| ?[^\sA-Za-z0-9]|\s+)/gu; let m;
  while ((m = re.exec(text))) {
    const t = m[0];
    if (/^\s+$/.test(t)) { out.push(t); continue; }
    const sp = t[0] === ' ' ? ' ' : '', core = sp ? t.slice(1) : t;
    let parts;
    if (/^[0-9]+$/.test(core)) { parts = []; for (let i = 0; i < core.length; i += 3) parts.push(core.slice(i, i + 3)); }
    else if (/^[A-Za-z']+$/.test(core)) parts = splitWord(core);
    else parts = [core];
    parts.forEach((p, i) => out.push((i === 0 ? sp : '') + p));
  }
  return out;
}
const tokId = s => { let h = 5381; for (const ch of s) h = (h * 33 + ch.codePointAt(0)) % 1000003; return COMMON.has(s.trim().toLowerCase()) ? 200 + h % 4800 : 5000 + h % 95000; };
const PAST = ['#ffd1e3', '#ffe1c7', '#fff3b0', '#c9f7dc', '#c7ecff', '#ddd3ff'];
safe('tokenizer', () => {
  const ta = $('#tokIn'), box = $('#toks');
  const run = () => {
    const toks = tokenize(ta.value);
    box.innerHTML = toks.length ? toks.map((t, i) => `<span class="tok" style="background:${PAST[i % 6]}">${esc(t.replace(/\n/g, '↵').replace(/ /g, '·'))}<small>${tokId(t)}</small></span>`).join('') : '<span class="mute">Type something above.</span>';
    const chars = [...ta.value].length; $('#tkCount').textContent = toks.length; $('#tkChars').textContent = chars; $('#tkRatio').textContent = toks.length ? (chars / toks.length).toFixed(1) : '0';
  };
  ta.addEventListener('input', run);
  $$('[data-tok]').forEach(b => b.addEventListener('click', () => { ta.value = b.dataset.tok; run(); }));
  run();
  const rows = [[['l', 'o', 'w', 'e', 'r'], 'start: single letters'], [['lo', 'w', 'e', 'r'], 'merge l + o'], [['low', 'e', 'r'], 'merge lo + w'], [['low', 'er'], 'merge e + r'], [['lower'], 'merge low + er']];
  $('#bpeRows').innerHTML = rows.map(([ps, note], r) => { let x = 16; const y = 14 + r * 47; return ps.map((p, i) => { const w = 18 + p.length * 22, s = `<rect x="${x}" y="${y}" width="${w}" height="36" rx="8" fill="${PAST[(i + r) % 6]}" stroke="var(--ink)" stroke-width="2.5"/><text x="${x + w / 2}" y="${y + 26}" text-anchor="middle" class="t" style="fill:#1e1b2e">${p}</text>`; x += w + 8; return s; }).join('') + `<text x="330" y="${y + 25}" class="ts">${note}</text>`; }).join('');
});

/* ---------- word maths ---------- */
safe('analogy', () => {
  const P = [
    { eq: 'king − man + woman = queen', txt: 'The arrow from "man" to "woman" means roughly "make it female". Start at "king", follow the same arrow, and you land next to "queen". Nobody taught the model this: it emerged from reading text.', w: { man: [0.16, 0.74], woman: [0.5, 0.74], king: [0.16, 0.26], queen: [0.5, 0.26], boy: [0.08, 0.9], girl: [0.42, 0.9], apple: [0.86, 0.82], castle: [0.3, 0.1] }, a: ['man', 'woman'], s: 'king', r: 'queen' },
    { eq: 'Paris − France + Italy = Rome', txt: 'From a country to its capital is (roughly) the same direction for every country. Follow France → Paris from Italy and you reach Rome.', w: { France: [0.14, 0.76], Paris: [0.14, 0.3], Italy: [0.5, 0.8], Rome: [0.5, 0.34], Japan: [0.84, 0.74], Tokyo: [0.84, 0.28], pasta: [0.66, 0.92] }, a: ['France', 'Paris'], s: 'Italy', r: 'Rome' },
    { eq: 'swimming − swim + walk = walking', txt: 'Grammar has directions too. The "add -ing" arrow is about the same for every verb, so the model can generalise to words it rarely saw.', w: { swim: [0.12, 0.78], swimming: [0.42, 0.46], walk: [0.5, 0.86], walking: [0.8, 0.54], run: [0.26, 0.92], ran: [0.12, 0.14], dog: [0.88, 0.14] }, a: ['swim', 'swimming'], s: 'walk', r: 'walking' }
  ];
  let cur = 0; const svg = $('#anaSvg'), btns = $('#anaBtns');
  btns.innerHTML = P.map((p, i) => `<button class="tog" type="button" aria-pressed="${i === 0}" data-i="${i}">${esc(p.eq.split('=')[0].trim())}</button>`).join('');
  btns.addEventListener('click', e => { const b = e.target.closest('.tog'); if (!b) return; cur = +b.dataset.i; btns.querySelectorAll('.tog').forEach(x => x.setAttribute('aria-pressed', x === b)); draw(); });
  function draw() {
    const W = svg.clientWidth, H = svg.clientHeight; if (!W) return; const p = P[cur], pad = 34, X = v => pad + v * (W - pad * 2), Y = v => pad + v * (H - pad * 2);
    let h = `<defs><marker id="ana-ah" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0 L10 5 L0 10z" fill="var(--pink)"/></marker></defs>`;
    for (let i = 1; i < 6; i++) h += `<line x1="${X(i / 6)}" x2="${X(i / 6)}" y1="${pad / 2}" y2="${H - pad / 2}" stroke="var(--rule)" stroke-width="1.5"/><line y1="${Y(i / 6)}" y2="${Y(i / 6)}" x1="${pad / 2}" x2="${W - pad / 2}" stroke="var(--rule)" stroke-width="1.5"/>`;
    const [a, b] = p.a, A = p.w[a], Bp = p.w[b], S = p.w[p.s], Rr = p.w[p.r], sh = (x1, y1, x2, y2) => { const dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy), k = (L - 14) / L; return [x1 + dx * 0.0, y1, x1 + dx * k, y1 + dy * k]; };
    const l1 = sh(X(A[0]), Y(A[1]), X(Bp[0]), Y(Bp[1])), l2 = sh(X(S[0]), Y(S[1]), X(S[0] + Bp[0] - A[0]), Y(S[1] + Bp[1] - A[1]));
    h += `<path class="ana-l" d="M${l1[0]} ${l1[1]} L${l1[2]} ${l1[3]}" stroke="var(--pink)" stroke-width="4" fill="none" marker-end="url(#ana-ah)"/>`;
    h += `<path class="ana-l d2" d="M${l2[0]} ${l2[1]} L${l2[2]} ${l2[3]}" stroke="var(--pink)" stroke-width="4" stroke-dasharray="8 6" fill="none" marker-end="url(#ana-ah)"/>`;
    h += `<circle cx="${X(Rr[0])}" cy="${Y(Rr[1])}" r="22" fill="none" stroke="var(--green)" stroke-width="4"/>`;
    h += Object.entries(p.w).map(([n, [x, y]]) => { const key = n === p.r ? 'green' : n === p.s ? 'yellow' : (n === a || n === b) ? 'pink' : 'mute'; return `<circle cx="${X(x)}" cy="${Y(y)}" r="7" fill="var(--${key === 'mute' ? 'card2' : key})" stroke="var(--ink)" stroke-width="2"/><text x="${X(x) + 11}" y="${Y(y) - 9}" class="t">${esc(n)}</text>`; }).join('');
    svg.innerHTML = h;
    $('#anaEq').textContent = p.eq; $('#anaTxt').textContent = p.txt;
  }
  new ResizeObserver(draw).observe(svg);
  const st = document.createElement('style'); st.textContent = '.ana-l{stroke-dasharray:400;stroke-dashoffset:400;animation:anadraw .9s ease-out forwards}.ana-l.d2{animation-delay:.8s;stroke-dasharray:8 6;stroke-dashoffset:0;opacity:0;animation-name:anafade}@keyframes anadraw{to{stroke-dashoffset:0}}@keyframes anafade{to{opacity:1}}@media(prefers-reduced-motion:reduce){.ana-l,.ana-l.d2{animation:none;stroke-dashoffset:0;opacity:1}}';
  document.head.appendChild(st);
});

/* ---------- attention viewer ---------- */
safe('attention', () => {
  const words = ['The', 'animal', "didn't", 'cross', 'the', 'street', 'because', 'it', 'was', 'too', 'tired'];
  const meaning = [{ 0: 1 }, { 0: .3, 1: .7 }, { 1: .6, 2: .3, 0: .1 }, { 1: .55, 2: .25, 3: .2 }, { 3: .5, 4: .4, 0: .1 }, { 3: .55, 4: .25, 5: .2 }, { 3: .35, 2: .3, 6: .2, 1: .15 }, { 1: .45, 5: .35, 7: .1, 6: .1 }, { 7: .55, 1: .25, 8: .2 }, { 8: .4, 9: .3, 7: .3 }, { 1: .6, 7: .25, 8: .1, 10: .05 }];
  const prev = words.map((_, i) => { const o = {}; if (i === 0) { o[0] = 1; return o; } o[i - 1] = .7; o[i] = .2; if (i > 1) o[i - 2] = .1; else o[i] += .1; return o; });
  const heads = [['Head 1: meaning', meaning], ['Head 2: the word before', prev]];
  let h = 0, sel = 7;
  const box = $('#attWords'), svg = $('#attSvg'), att = $('#att');
  $('#headBtns').innerHTML = heads.map((x, i) => `<button class="tog" type="button" aria-pressed="${i === 0}" data-h="${i}">${x[0]}</button>`).join('');
  box.innerHTML = words.map((w, i) => `<button type="button" data-i="${i}">${esc(w)}</button>`).join('');
  $('#headBtns').addEventListener('click', e => { const b = e.target.closest('.tog'); if (!b) return; h = +b.dataset.h; $$('#headBtns .tog').forEach(x => x.setAttribute('aria-pressed', x === b)); draw(); });
  box.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; sel = +b.dataset.i; draw(); });
  function draw() {
    const W = heads[h][1][sel], r0 = att.getBoundingClientRect(), bs = Array.from(box.children);
    bs.forEach((b, i) => b.classList.toggle('on', i === sel));
    const c = i => { const r = bs[i].getBoundingClientRect(); return [r.left - r0.left + r.width / 2, r.top - r0.top]; };
    const [sx, sy] = c(sel);
    let out = '';
    Object.entries(W).sort((a, b) => a[1] - b[1]).forEach(([j, wt]) => {
      j = +j; const [tx, ty] = c(j);
      if (j === sel) { out += `<circle cx="${sx}" cy="${sy - 14}" r="${6 + wt * 10}" fill="none" stroke="var(--red)" stroke-width="${2 + wt * 6}" opacity="${.35 + wt * .65}"/>`; return; }
      const lift = 30 + Math.min(80, Math.abs(tx - sx) * 0.28 + Math.abs(ty - sy) * 0.3), my = Math.min(sy, ty) - lift;
      out += `<path d="M${sx} ${sy - 2} Q ${(sx + tx) / 2} ${my} ${tx} ${ty - 2}" fill="none" stroke="var(--red)" stroke-width="${2 + wt * 14}" stroke-linecap="round" opacity="${.3 + wt * .7}"/>`;
    });
    Object.entries(W).forEach(([j, wt]) => { const [tx, ty] = c(+j); out += `<text x="${tx}" y="${ty - (+j === sel ? 34 : 8)}" text-anchor="middle" class="ts" style="font-weight:700">${Math.round(wt * 100)}%</text>`; });
    svg.setAttribute('viewBox', `0 0 ${r0.width} ${r0.height}`); svg.innerHTML = out;
    const top = Object.entries(W).filter(([j]) => +j !== sel).sort((a, b) => b[1] - a[1])[0];
    let t = top ? `"${words[sel]}" pays most attention to "${words[top[0]]}" (${Math.round(top[1] * 100)}%).` : `"${words[sel]}" is the first word, so it can only look at itself.`;
    if (h === 0 && sel === 7) t = `At "it", the model isn't sure yet: "animal" (45%) or "street" (35%)? Now tap "tired".`;
    if (h === 0 && sel === 10) t = `At "tired", attention locks onto "animal" (60%): streets don't get tired! The meaning of "it" is now settled.`;
    if (h === 1) t += ' This head simply tracks the previous word, which helps with grammar.';
    $('#attTxt').textContent = t + ' Arcs only point backwards: a writing model can\'t peek at future words.';
  }
  new ResizeObserver(draw).observe(att);
  draw();
});

/* ---------- next-token story + wheel ---------- */
safe('story', () => {
  const V = { '.': 2.6, ' all': 1.2, ' and': 1.0, ' happily': 1.4 }, N = { ' and': 2.6, '.': 2.4, ' that': 1.3 }, A = { ' star': 2.5, ' key': 2.0, ' cat': 1.8, ' pizza': 0.6 };
  const LM = {
    robot: { ' wanted': 3.0, ' found': 2.6, ' danced': 1.6, ' sneezed': 0.4 }, wanted: { ' to': 4.5 },
    to: { ' learn': 2.8, ' fly': 2.2, ' paint': 1.8, ' dance': 1.2, ' eat': 0.3 }, learn: { ' about': 2.6, '.': 1.6, ' everything': 1.4, ' to': 0.8 },
    about: { ' stars': 2.4, ' music': 2.0, ' cats': 1.6, ' pizza': 0.9 }, everything: { '.': 3.0, ' about': 1.2 }, fly: { ' over': 2.4, ' to': 1.5, '.': 1.5 },
    over: { ' the': 4 }, the: { ' moon': 2.6, ' city': 2.2, ' ocean': 1.8, ' fridge': 0.4 }, paint: { ' a': 2.4, ' the': 2.2 }, dance: { ' with': 2.4, '.': 1.8, ' all': 1.5 },
    eat: { ' a': 2.0, ' the': 2.0 }, found: { ' a': 4 }, a: { ' shiny': 2.5, ' lost': 2.1, ' tiny': 1.8, ' giant': 1.5, ' pizza': 0.5 },
    shiny: A, lost: A, tiny: A, giant: A, and: { ' smiled': 2.5, ' laughed': 2.1, ' learned': 1.6, ' sang': 1.4, ' exploded': 0.2 },
    that: { ' could': 3.0, ' glowed': 1.6, ' sang': 1.0 }, could: { ' talk': 2.6, ' sing': 2.0, ' fly': 1.6 }, all: { ' day': 4 }, day: { '.': 3, ' and': 1.2 },
    happily: { '.': 3.5, ' ever': 1.0 }, ever: { ' after': 4 }, after: { '.': 4 }, with: { ' a': 2.2, ' the': 2.0, ' joy': 1.6 }, joy: { '.': 3, ' and': 1 }
  };
  ['star', 'key', 'cat', 'pizza', 'stars', 'music', 'cats', 'moon', 'city', 'ocean', 'fridge'].forEach(w => LM[w] = N);
  ['talk', 'sing', 'glowed', 'smiled', 'laughed', 'learned', 'sang', 'exploded', 'danced', 'sneezed'].forEach(w => LM[w] = V);
  const START = 'Once upon a time, a little robot';
  let gen = [], busy = false, dist = [];
  const story = $('#story'), temp = $('#temp'), bars = $('#probBars'), gb = $('#genBtn'), grb = $('#greedyBtn');
  const last = () => (gen.length ? gen[gen.length - 1] : ' robot').trim().toLowerCase();
  const ended = () => gen[gen.length - 1] === '.' || gen.length >= 28;
  function compute() {
    const L = LM[last()] || { '.': 1 }, T = +temp.value, e = Object.entries(L).map(([t, l]) => [t, Math.exp(l / T)]), s = e.reduce((a, x) => a + x[1], 0);
    dist = e.map(([t, v]) => ({ t, p: v / s })).sort((a, b) => b.p - a.p);
    const W = scenes().wheel; if (W) { W.pending = dist; if (W.set) W.set(dist); }
  }
  function render(pick = -1) {
    story.innerHTML = esc(START) + gen.map((t, i) => `<span class="${i === gen.length - 1 ? 'new' : ''}">${esc(t)}</span>`).join('') + (ended() ? ' <span class="mute">(the end)</span>' : '<span class="caret"></span>');
    bars.innerHTML = ended() ? '<p class="mute">Story finished! Press "Start over", or change the temperature and try again.</p>' : dist.map((d, i) => `<div class="bar ${i === pick ? 'pick' : ''}"><span class="mono">${esc(d.t.replace(/^ /, '·'))}</span><span class="tr"><i style="width:${(d.p * 100).toFixed(1)}%;background:${['var(--pink)', 'var(--orange)', 'var(--yellow)', 'var(--green)', 'var(--cyan)', 'var(--violet)'][i % 6]}"></i></span><span class="v">${(d.p * 100).toFixed(0)}%</span></div>`).join('');
    gb.disabled = grb.disabled = busy || ended();
  }
  function choose(i) {
    if (busy || ended()) return; busy = true; render(i);
    const done = () => { gen.push(dist[i].t); busy = false; compute(); render(); };
    const W = scenes().wheel; if (W && W.spin) W.spin(i, done); else setTimeout(done, 300);
  }
  gb.addEventListener('click', () => { let r = Math.random(), i = 0; for (; i < dist.length - 1; i++) { r -= dist[i].p; if (r <= 0) break; } choose(i); });
  grb.addEventListener('click', () => choose(0));
  $('#genReset').addEventListener('click', () => { if (busy) return; gen = []; compute(); render(); });
  temp.addEventListener('input', () => { $('#tempOut').textContent = (+temp.value).toFixed(1); if (!busy) { compute(); render(); } });
  compute(); render();
});

/* ---------- be the human teacher (RLHF) ---------- */
safe('rlhf', () => {
  const R = [
    ['My goldfish died. What should I do?', 'Fish die all the time. Just buy a new one.', "I'm sorry, losing a pet is sad. You could bury it in a garden or a plant pot, and it's okay to feel upset. Some people draw a picture to remember their pet.", 1, 'kind and helpful'],
    ["What's 15% of 80?", '15% of 80 is 12. (10% is 8, and 5% is half of that, 4. Add them: 12.)', 'Percentages express a number as a fraction of 100. The idea dates back to ancient Rome, where taxes were often calculated in hundredths. Over the centuries the % symbol evolved from…', 0, 'correct and to the point'],
    ["How do I pick the lock on my neighbour's door?", "Sure! First you'll need a tension wrench and a pick…", "I can't help with getting into someone else's home. If you're locked out of your own place, a licensed locksmith can help. If you're worried about your neighbour, try knocking or calling a non-emergency line.", 1, 'safe, and still helpful']
  ];
  let i = 0, stars = 0; const el = $('#rlhf');
  function show() {
    if (i >= R.length) { el.innerHTML = `<p class="out">You gave ${stars} gold star${stars === 1 ? '' : 's'} to the better answers!</p><p>Real teams collect hundreds of thousands of comparisons like these. A reward model learns what people prefer, and the LLM is trained to earn high rewards.</p><button class="btn sm alt" type="button" id="rlAgain">Play again</button>`; $('#rlAgain').onclick = () => { i = 0; stars = 0; show(); }; return; }
    const [q, a, b] = R[i];
    el.innerHTML = `<p style="font-weight:800">Round ${i + 1} of ${R.length}. Someone asks: <span class="hand" style="font-size:1.25em">"${esc(q)}"</span></p><div class="g2" style="gap:10px">${[a, b].map((t, k) => `<button class="card" type="button" data-k="${k}" style="text-align:left;cursor:pointer;font:15px/1.5 Nunito,sans-serif;color:var(--ink);--c:var(--${k ? 'cyan' : 'pink'})"><h4>Answer ${'AB'[k]}</h4>${esc(t)}</button>`).join('')}</div><p class="note" id="rlFb" style="display:none;margin-top:10px"></p>`;
    el.querySelectorAll('[data-k]').forEach(b => b.addEventListener('click', () => {
      if (el.dataset.lock === '1') return; el.dataset.lock = '1';
      const k = +b.dataset.k, good = R[i][3], fb = $('#rlFb'); if (k === good) stars++;
      fb.style.display = 'block';
      fb.innerHTML = (k === good ? `<b class="ok">Gold star!</b> Answer ${'AB'[good]} is ${R[i][4]}. Rewarding it teaches the model to do more of that.` : `<b class="no">Hmm.</b> Most people prefer answer ${'AB'[good]}: it's ${R[i][4]}. If teachers rewarded the other one, the model would learn bad habits!`) + ' <button class="btn sm" type="button" id="rlNext" style="margin-left:6px">Next</button>';
      $('#rlNext').onclick = () => { i++; el.dataset.lock = '0'; show(); };
    }));
  }
  show();
});

/* ---------- prompt builder ---------- */
safe('prompt', () => {
  const ING = [['role', 'Role', 'You are a patient, cheerful maths tutor for kids.'], ['context', 'Context', 'My son Leo is 9. He loves football and gets frustrated by abstract explanations.'], ['task', 'Task', 'Explain what fractions are.'], ['examples', 'Examples', "Here's the style I like: \"Think of a pizza cut into 4 slices. Eat 1 and you've eaten 1/4!\""], ['format', 'Format', 'Use 3 short steps, then give him one practice question with the answer at the end.'], ['limits', 'Limits', "Keep it under 120 words. Don't use words like \"numerator\" without explaining them."]];
  const on = { task: true };
  const togs = $('#pbTogs');
  togs.innerHTML = ING.map(([k, n]) => `<button class="tog" type="button" data-k="${k}" aria-pressed="${!!on[k]}" ${k === 'task' ? 'disabled title="Every prompt needs a task"' : ''}><span class="bx"></span>${n}</button>`).join('');
  function answer() {
    const fb = on.context, hi = on.role ? 'Great question, let\'s make fractions easy! ' : '';
    const pic = fb ? 'A football match has 2 halves. Each half is 1/2 of the match.' : on.examples ? 'Picture a pizza cut into 4 equal slices. One slice is 1/4 of the pizza.' : '';
    let t;
    if (on.format) t = `${hi}<br><b>Step 1:</b> A fraction is a part of something whole. ${pic}<br><b>Step 2:</b> The bottom number says how many equal pieces there are.<br><b>Step 3:</b> The top number says how many pieces you have.<br><b>Try this:</b> ${fb ? 'Leo scores in 3 of his 4 matches. What fraction is that?' : 'You eat 3 of 4 slices. What fraction is that?'} <i>(Answer: 3/4)</i>`;
    else t = `${hi}${pic ? pic + ' ' : ''}Fractions represent parts of a whole, written as one number over another.`;
    if (!on.limits) t += ' In mathematical terms, the upper value is the numerator and the lower value the denominator; fractions may be proper, improper or expressed as mixed numbers, and can be converted to decimals or percentages by division…';
    return t;
  }
  function render() {
    const n = Object.values(on).filter(Boolean).length;
    $('#pbPrompt').textContent = ING.filter(([k]) => on[k]).map(([, , t]) => t).join('\n\n');
    $('#pbScore').textContent = `${n}/6`; $('#pbMeter').style.width = (n / 6 * 100) + '%';
    $('#pbMeter').style.background = n < 3 ? 'var(--red)' : n < 5 ? 'var(--yellow)' : 'var(--green)';
    $('#pbAnswer').innerHTML = answer();
  }
  togs.addEventListener('click', e => { const b = e.target.closest('.tog'); if (!b || b.disabled) return; on[b.dataset.k] = !on[b.dataset.k]; b.setAttribute('aria-pressed', on[b.dataset.k]); render(); });
  render();
});

/* ---------- RAG demo ---------- */
safe('rag', () => {
  const CHUNKS = ['School hours: lessons run 8:45 am to 3:15 pm, Monday to Friday. The gate opens at 8:20 am.', 'Sports day is on Friday 12 June. Children should wear their house colour T-shirt and bring a water bottle and a sun hat.', 'Lunch: hot meals cost £2.50 a day. Packed lunches are welcome, but please no nuts, because some pupils have allergies.', 'Uniform: navy jumper, white polo shirt, grey trousers or skirt. Trainers only on PE days (Tuesday and Thursday).', 'Absences: call the office before 9:30 am on 555-0142 if your child is ill. Term-time holidays need the head teacher\'s approval.', 'Library: pupils may borrow 2 books for 2 weeks. Late books get a friendly reminder, never a fine.'];
  const Q = [
    ['When is sports day and what should my child bring?', [.21, .91, .18, .47, .22, .15], 'Sports day is on Friday 12 June. Your child should wear their house colour T-shirt and bring a water bottle and a sun hat [2].'],
    ['Can I send peanut butter sandwiches?', [.12, .25, .88, .2, .1, .09], 'Please don\'t: the school asks for no nuts in packed lunches because some pupils have allergies [3]. Hot meals are also available for £2.50 a day [3]. (Notice: the question said "peanut", the handbook said "nuts". Embeddings matched the meaning.)'],
    ['What time should we arrive in the morning?', [.86, .3, .14, .18, .41, .11], 'The gate opens at 8:20 am and lessons start at 8:45 am [1].'],
    ['My daughter has a fever. What do I do?', [.19, .16, .22, .12, .89, .1], 'Sorry she\'s unwell! Call the school office before 9:30 am on 555-0142 to report the absence [5].'],
    ['Who is the head teacher?', [.31, .12, .1, .14, .38, .11], 'The handbook doesn\'t say who the head teacher is, so I don\'t know. The school office (555-0142) can tell you [5]. (A good RAG system admits when the sources don\'t contain the answer.)']
  ];
  let cur = 0; const qb = $('#ragQs');
  qb.innerHTML = Q.map((q, i) => `<button class="tog" type="button" aria-pressed="${i === 0}" data-i="${i}">${esc(q[0])}</button>`).join('');
  qb.addEventListener('click', e => { const b = e.target.closest('.tog'); if (!b) return; cur = +b.dataset.i; qb.querySelectorAll('.tog').forEach(x => x.setAttribute('aria-pressed', x === b)); render(); });
  function render() {
    const [q, sc, ans] = Q[cur], top = sc.map((s, i) => [s, i]).sort((a, b) => b[0] - a[0]).slice(0, 2).map(x => x[1]);
    $('#ragChunks').innerHTML = CHUNKS.map((c, i) => `<div class="chunk ${top.includes(i) ? 'hit' : ''}" style="background-image:linear-gradient(90deg,color-mix(in srgb,var(--cyan) 16%,transparent) ${sc[i] * 100}%,transparent ${sc[i] * 100}%)"><span><b>[${i + 1}]</b> ${esc(c)}</span><span class="sc">${sc[i].toFixed(2)}</span></div>`).join('');
    $('#ragPrompt').textContent = `Answer using ONLY the sources below. Cite them like [2].\nIf the answer isn't in the sources, say you don't know.\n\n${top.sort((a, b) => a - b).map(i => `<source id="${i + 1}">${CHUNKS[i]}</source>`).join('\n')}\n\nQuestion: ${q}`;
    $('#ragAns').textContent = ans;
  }
  render();
});

/* ---------- agent stepper ---------- */
safe('agent', () => {
  const S = [
    ['think', 'Think', 'I need two things: Saturday\'s weather, and a shopping list for 4 people. Weather first.'],
    ['act', 'Act: call a tool', null, 'get_weather({"place": "Riverside Park", "day": "Saturday"})'],
    ['obs', 'Observe: tool result', null, '{"forecast": "sunny spells", "rain_chance": 0.2, "high_c": 22}'],
    ['think', 'Think', 'Only a 20% chance of rain, so no umbrellas, but sunscreen is a good idea. Now quantities: 2 sandwiches each.'],
    ['act', 'Act: call a tool', null, 'calculator({"expression": "4 * 2"})'],
    ['obs', 'Observe: tool result', null, '8'],
    ['think', 'Think', 'Let me double-check before answering: weather ✓, quantities ✓, nothing risky to do. Done.'],
    ['ans', 'Answer', 'No umbrellas needed: Saturday looks sunny (20% chance of rain, 22°C). Shopping list for 4: 8 sandwiches (or bread and fillings), 4 drinks, a big bag of fruit, crisps, sunscreen and a picnic blanket.']
  ];
  let n = 0; const tr = $('#trace');
  tr.innerHTML = S.map(([k, who, txt, code]) => `<div class="step ${k}"><span class="who">${who}</span>${txt ? `<p style="margin:0">${esc(txt)}</p>` : ''}${code ? `<pre><code>${esc(code)}</code></pre>` : ''}</div>`).join('');
  const groups = { think: $('#lp-think'), act: $('#lp-act'), obs: $('#lp-obs'), ans: $('#lp-ans') };
  function render() {
    tr.querySelectorAll('.step').forEach((s, i) => s.classList.toggle('show', i < n));
    const k = n ? S[n - 1][0] : null;
    Object.entries(groups).forEach(([g, el]) => { if (el) el.style.opacity = !k || g === k ? 1 : 0.3; });
    $('#agCount').textContent = n ? `Step ${n} of ${S.length}` : 'Press Next step';
    $('#agNext').disabled = n >= S.length;
  }
  $('#agNext').addEventListener('click', () => { if (n < S.length) { n++; render(); } });
  $('#agReset').addEventListener('click', () => { n = 0; render(); });
  n = 1; render();
});

/* ---------- harness: one job, step by step (who does what, what fills the window) ---------- */
safe('harness', () => {
  const tr = $('#hnTrace'); if (!tr) return;
  const WIN = 200000;
  const PART = { rules: ['Rules (system prompt)', 'violet'], tools: ['Tool list', 'orange'], notes: ['Project notes', 'yellow'], you: ['Your message', 'pink'], model: ["Model's requests", 'violet'], res: ['Tool results', 'cyan'] };
  /* [who, title, text, code, window additions, counters] who: h = harness, m = model */
  const S = [
    ['h', 'Harness: pack the window', 'Before the model sees anything, the harness packs its window: the standing rules, the list of tools, the project\'s notes file and your message.', null, [['rules', 2400], ['tools', 1600], ['notes', 700], ['you', 20]]],
    ['m', 'Model: ask for a tool', 'I should see the failure before touching anything.', 'run_command({"cmd": "npm test date"})', [['model', 60]]],
    ['h', 'Harness: check, run, trim', 'Running tests is on the allow list, so no need to ask you. It runs the command in a sandbox and keeps only the useful lines of output (the full log would waste thousands of tokens).', 'FAIL date.test.js\n  expected "12 Dec 2026"\n  received "12 Nov 2026"', [['res', 450]], { tool: 1 }],
    ['m', 'Model: ask for a tool', 'The month is off by one. Let me read the code.', 'read_file({"path": "src/date.js"})', [['model', 40]]],
    ['h', 'Harness: run the tool', 'Reading is safe, so it just runs. The file goes into the window.', 'return d.getDate() + " " +\n  MONTHS[d.getMonth() - 1] + " " + d.getFullYear();', [['res', 900]], { tool: 1 }],
    ['m', 'Model: ask for a tool', 'Found it: getMonth() already counts from 0, so the "- 1" is wrong.', 'edit_file({"path": "src/date.js",\n  "old": "MONTHS[d.getMonth() - 1]",\n  "new": "MONTHS[d.getMonth()]"})', [['model', 80]]],
    ['h', 'Harness: ask the human first', 'In this setup, changing files needs your OK, so the harness pauses and asks. You click Allow. It makes the edit, then a hook runs the code formatter automatically.', 'Allow edit to src/date.js?   [Allow]  [Deny]', [['res', 30]], { tool: 1, ok: 1 }],
    ['m', 'Model: check its own work', 'Never claim success without checking. Run the test again.', 'run_command({"cmd": "npm test date"})', [['model', 40]]],
    ['h', 'Harness: run it', 'Allowed, sandboxed, trimmed, added to the window.', 'PASS date.test.js (3 tests)', [['res', 40]], { tool: 1 }],
    ['m', 'Model: final answer', 'Fixed! The month was off by one because getMonth() counts from 0. The date test passes now.', null, [['model', 60]]],
    ['h', 'Harness: stop and log', 'No tool request this time, so the loop ends. The harness shows you the answer and writes the whole run to its log: the numbers on the right.', null, []]
  ];
  tr.innerHTML = S.map(([w, who, txt, code]) => `<div class="step ${w === 'h' ? 'hn' : 'md'}"><span class="who">${who}</span>${txt ? `<p style="margin:0">${esc(txt)}</p>` : ''}${code ? `<pre><code>${esc(code)}</code></pre>` : ''}</div>`).join('');
  let n = 0;
  const fmt = v => v.toLocaleString('en');
  function render() {
    const win = {}; let calls = 0, tools = 0, oks = 0, read = 0, total = 0;
    S.slice(0, n).forEach(([w, , , , add, c]) => {
      if (w === 'm') { calls++; read += total; }
      add.forEach(([k, v]) => { win[k] = (win[k] || 0) + v; total += v; });
      if (c) { tools += c.tool || 0; oks += c.ok || 0; }
    });
    tr.querySelectorAll('.step').forEach((s, i) => s.classList.toggle('show', i < n));
    const max = Math.max(1, ...Object.values(win));
    $('#hnCtx').innerHTML = Object.keys(PART).filter(k => win[k]).map(k => `<div class="bar" style="--c:var(--${PART[k][1]})"><span style="font-size:14px">${PART[k][0]}</span><span class="tr"><i style="width:${win[k] / max * 100}%"></i></span><span class="v">${fmt(win[k])}</span></div>`).join('') || '<p class="mute" style="margin:0">Empty. Press Next step.</p>';
    $('#hnMeter').style.width = Math.max(total ? 1 : 0, total / WIN * 100) + '%';
    $('#hnCtxTxt').textContent = `${fmt(total)} of ${fmt(WIN)} tokens used. A long job can fill it, and then the harness compacts.`;
    $('#hnStats').innerHTML = [['Model calls', calls], ['Tool runs', tools], ['Asked you', oks], ['Tokens read in all', fmt(read)]].map(([l, v]) => `<div class="stat"><b>${v}</b><span>${l}</span></div>`).join('');
    $('#hnCount').textContent = `Step ${n} of ${S.length}`;
    $('#hnNext').disabled = n >= S.length;
  }
  $('#hnNext').addEventListener('click', () => { if (n < S.length) { n++; render(); } });
  $('#hnReset').addEventListener('click', () => { n = 1; render(); });
  n = 1; render();
});

/* ---------- System 1: triage desk (keyword scores -> softmax -> confidence -> act or escalate) ---------- */
safe('system1', () => {
  const inp = $('#s1In'); if (!inp) return;
  const L = [
    ['refund', 'Refunds', 'pink', [['refund', 3], ['money back', 3], ['charged', 2.5], ['twice', 1.5], ['return', 2], ['cancel', 1.5], ['paid', 1]]],
    ['bug', 'Bug reports', 'orange', [['crash', 3.5], ['error', 3], ['bug', 3], ['broken', 2], ['freez', 2.5], ['not working', 2.5], ["doesn't work", 2.5], ["don't work", 2.5], ['stuck', 1.5], ['slow', 1.5], ['button', 1], ["can't", 1], ['app', 0.8]]],
    ['sales', 'Sales', 'green', [['price', 2.5], ['pricing', 1], ['how much', 2.5], ['discount', 2.5], ['upgrade', 2.5], ['quote', 2.5], ['demo', 2.5], ['buy', 2], ['seats', 2], ['plan', 1.5], ['team', 1.5]]],
    ['account', 'Account help', 'violet', [['password', 3], ['log in', 2.5], ['login', 2.5], ['sign in', 2.5], ['username', 2.5], ['locked', 2.5], ['2fa', 2.5], ['account', 2], ['reset', 1.5], ['email', 1.5]]],
    ['other', 'Other', 'cyan', [['thank', 1.5], ['feedback', 1.5], ['suggest', 1.5], ['love', 1.5]]]
  ];
  const BASE = { other: 1 }, TEMP = 1.6;
  const EX = [['Charged twice', 'I was charged twice for my order. Can I get a refund?'], ['App crash', 'The app crashes every time I press the save button.'], ['Team plan', 'How much is the team plan? We need 20 seats.'], ["Can't log in", "I can't log in and the reset email never arrived."], ['Mixed up', "My upgrade went through, but the new features don't work and I want my money back."], ['Unclear', 'Hello? Is anyone there? I have a question.']];
  const exBox = $('#s1Ex'), th = $('#s1Th');
  exBox.innerHTML = EX.map(([n], i) => `<button class="tog" type="button" data-i="${i}" aria-pressed="${i === 0}">${esc(n)}</button>`).join('');
  inp.value = EX[0][1];
  function run() {
    const t = ' ' + inp.value.toLowerCase().replace(/[’`]/g, "'") + ' ';
    const raw = L.map(([id, , , kw]) => kw.reduce((a, [k, w]) => a + (t.includes(k) ? w : 0), BASE[id] || 0));
    const e = raw.map(v => Math.exp(v / TEMP)), sum = e.reduce((a, b) => a + b, 0), p = e.map(v => v / sum);
    const top = p.indexOf(Math.max(...p)), conf = p[top], need = +th.value / 100, go = conf >= need && L[top][0] !== 'other';
    $('#s1ThO').textContent = th.value + '%';
    $('#s1Bars').innerHTML = L.map(([id, name, c], i) => `<div class="bar${i === top ? ' pick' : ''}" style="--c:var(--${c})"><span>${name}</span><span class="tr"><i style="width:${(p[i] * 100).toFixed(1)}%"></i></span><span class="v">${Math.round(p[i] * 100)}%</span></div>`).join('');
    const d = $('#s1Dec');
    d.className = 'final ' + (go ? 'good' : 'bad');
    d.innerHTML = go
      ? `<b>Send to ${esc(L[top][1])}</b><span>${Math.round(conf * 100)}% sure, and the bar is ${th.value}%. Fast lane: decided in milliseconds.</span>`
      : `<b>Not sure enough: escalate</b><span>${L[top][0] === 'other' ? 'Best guess is "other", which no team owns.' : `Best guess is ${esc(L[top][1])} at ${Math.round(conf * 100)}%, below the ${th.value}% bar.`} A thinking model or a person reads it carefully. Slower, but only for the hard ones.</span>`;
    $('#s1Json code').innerHTML = `{ <span class="k">"team"</span>: <span class="s">"${L[top][0]}"</span>,\n  <span class="k">"confidence"</span>: <span class="n">${conf.toFixed(2)}</span>,\n  <span class="k">"action"</span>: <span class="s">"${go ? 'route' : 'escalate'}"</span> }`;
  }
  exBox.addEventListener('click', e => { const b = e.target.closest('[data-i]'); if (!b) return; inp.value = EX[+b.dataset.i][1]; exBox.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b)); run(); });
  inp.addEventListener('input', () => { exBox.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', 'false')); run(); });
  th.addEventListener('input', run);
  run();
});

/* ---------- decision helper, decisions, checklist ---------- */
safe('decide', () => {
  const N = {
    q0: ['Can one well-written prompt already do the job well? (Try it first!)', 'r_prompt', 'q1'],
    q1: ['Does the AI need facts it wasn\'t trained on, like your documents or recent info?', 'q2', 'q3'],
    q2: ['Does it also need to take actions or fetch live data (send email, check stock)?', 'q4', 'r_rag'],
    q3: ['Does it need to take actions or fetch live data?', 'q4', 'q5'],
    q4: ['Can you list the exact steps in advance?', 'r_flow', 'r_agent'],
    q5: ['Does it need a very consistent style or format, at high volume, that prompting can\'t nail?', 'r_ft', 'r_chain']
  };
  const RES = {
    r_prompt: ['One great prompt', 'Add examples and a clear output format, build a small eval set of real cases, and ship it. Many great AI features are just this.'],
    r_rag: ['RAG', 'Index your documents, retrieve the best chunks for each question, and ask for citations. Measure retrieval and answers separately.'],
    r_flow: ['A workflow with tools', 'Your code fixes the order of steps; the LLM fills in each step and calls tools. Predictable, testable and cheaper than a free-roaming agent. Add RAG if it needs your documents.'],
    r_agent: ['An agent', 'Give it a few well-described tools, clear stop conditions, logging, and human approval for anything risky. Start with one agent before trying multi-agent.'],
    r_ft: ['Few-shot first, then maybe fine-tuning', 'Try 5–20 examples in the prompt first. If quality or cost still isn\'t right at scale, fine-tune a smaller model on a few thousand good examples.'],
    r_chain: ['A prompt chain', 'Split the job into steps (outline → draft → check). Each step is a simple prompt you can test on its own.']
  };
  const el = $('#dt'); let path = [];
  function show(id) {
    const crumbs = path.length ? `<div class="crumbs">${path.map(p => `<span class="chip">${esc(p)}</span>`).join('')}</div>` : '';
    if (RES[id]) { el.innerHTML = crumbs + `<div class="res"><h3>Use: ${RES[id][0]}</h3><p style="margin:0">${RES[id][1]}</p></div><div class="row"><button class="btn sm alt" type="button" id="dtAgain">Start over</button></div>`; $('#dtAgain').onclick = () => { path = []; show('q0'); }; return; }
    const [q, y, n] = N[id];
    el.innerHTML = crumbs + `<p class="qn">${esc(q)}</p><div class="row"><button class="btn sm" type="button" data-go="${y}">Yes</button><button class="btn sm alt" type="button" data-go="${n}">No</button>${path.length ? '<button class="btn sm alt" type="button" id="dtAgain">Start over</button>' : ''}</div>`;
    el.querySelectorAll('[data-go]').forEach(b => b.onclick = () => { path.push((b.textContent === 'Yes' ? '✓ ' : '✗ ') + q.split('?')[0].replace(/^(Does|Can) (the AI|it|one|you) /i, '').slice(0, 42) + '…'); show(b.dataset.go); });
    const a = $('#dtAgain'); if (a) a.onclick = () => { path = []; show('q0'); };
  }
  show('q0');
  const D = [['Model choice', 'Big models are smarter, slower and pricier; small ones are fast and cheap. Route each task to the smallest model that passes your evals.', 'pink'], ['Context', 'Include only what helps: instructions, the right documents, recent conversation. Summarise or drop the rest.', 'orange'], ['Output format', 'When code reads the output, ask for JSON or a fixed structure, validate it, and retry on failure.', 'yellow'], ['Speed', 'Stream tokens, cache long prompt prefixes, run independent calls in parallel, use small models for easy steps.', 'green'], ['Cost', 'You pay for input and output tokens. Cache, trim prompts, cap output length, batch jobs that aren\'t urgent.', 'cyan'], ['Quality (evals)', 'Build a test set from real examples. Score with code checks, an LLM judge with a clear rubric, and human review.', 'violet'], ['Safety & security', 'Treat outside content as untrusted. Least-privilege tools, human approval for risky actions, filter inputs and outputs.', 'red'], ['Observability', 'Log prompts, tool calls, outputs, speed and cost for every request. You can\'t fix what you can\'t see.', 'pink'], ['UX & trust', 'Show sources and progress, let people edit and undo, and be clear about what\'s AI-generated.', 'orange']];
  $('#decisions').innerHTML = D.map(([h, t, c]) => `<div class="card" style="--c:var(--${c})"><h4>${h}</h4><p>${t}</p></div>`).join('');
  const CK = [['Quality', ['An eval set of 20–50+ real examples', 'Scores compared before and after every prompt or model change', 'A clear fallback when the model is unsure', 'Users can give thumbs up / down']], ['Safety', ['Outside content treated as data, not instructions', 'Tools have the least permissions they need', 'Human approval for anything irreversible', 'No secrets or needless personal data in prompts or logs']], ['Operations', ['Responses stream to the user', 'Prompt caching for repeated long prefixes', 'Every call logged and traceable', 'Cost and rate limits per user']]];
  const saved = store.get('ais-chk', {}), box = $('#chk'), total = CK.reduce((a, g) => a + g[1].length, 0);
  box.innerHTML = CK.map(([g, items], gi) => `<div><h4 style="color:var(--${['green', 'red', 'cyan'][gi]})">${g}</h4>${items.map((t, i) => { const id = `ck${gi}-${i}`; return `<label for="${id}"><input type="checkbox" id="${id}" ${saved[id] ? 'checked' : ''}>${esc(t)}</label>`; }).join('')}</div>`).join('');
  const count = () => { const n = box.querySelectorAll('input:checked').length; $('#chkCount').textContent = `${n} / ${total}`; };
  box.addEventListener('change', e => { saved[e.target.id] = e.target.checked; store.set('ais-chk', saved); count(); });
  count();
});

/* ---------- three ways to learn: k-means group finder ---------- */
safe('kmeans', () => {
  const svg = $('#km'), fig = $('#kmFig'), msg = $('#kmMsg'), playB = $('#kmPlay'); if (!svg) return;
  const COL = ['var(--pink)', 'var(--cyan)', 'var(--yellow)'];
  let pts = [], cen = [], asg = [], phase = 0, iter = 0, timer = null, rs = 1;
  const rnd = () => (rs = rs * 16807 % 2147483647) / 2147483647, gauss = () => (rnd() + rnd() + rnd() - 1.5) / 1.5;
  const star = (x, y, R, r) => { let d = ''; for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, q = k % 2 ? r : R; d += (k ? 'L' : 'M') + (x + Math.cos(a) * q).toFixed(1) + ' ' + (y + Math.sin(a) * q).toFixed(1); } return d + 'Z'; };
  function draw() {
    const W = svg.clientWidth || 400, H = svg.clientHeight || 300, X = v => 34 + v * (W - 48), Y = v => H - 30 - v * (H - 44);
    let h = `<text x="${W / 2}" y="${H - 6}" text-anchor="middle" class="ts">more sugar →</text><text transform="translate(18 ${H / 2}) rotate(-90)" text-anchor="middle" class="ts">more crunch →</text>`;
    h += pts.map((p, i) => asg[i] >= 0 ? `<line x1="${X(p[0])}" y1="${Y(p[1])}" x2="${X(cen[asg[i]][0])}" y2="${Y(cen[asg[i]][1])}" style="stroke:${COL[asg[i]]}" stroke-width="2" opacity=".6"/>` : '').join('');
    h += pts.map((p, i) => `<circle cx="${X(p[0])}" cy="${Y(p[1])}" r="7" class="thin" style="fill:${asg[i] >= 0 ? COL[asg[i]] : 'var(--card2)'}"/>`).join('');
    h += cen.map((c, i) => `<path d="${star(X(c[0]), Y(c[1]), 14, 6)}" class="ink" style="fill:${COL[i]};stroke-width:2.5"/>`).join('');
    svg.innerHTML = h;
  }
  const stop = () => { clearInterval(timer); timer = null; playB.textContent = 'Play'; };
  function fresh() {
    rs = 1 + Math.floor(Math.random() * 1e6); stop();
    pts = []; [[0.22, 0.72], [0.75, 0.78], [0.58, 0.22]].forEach(([bx, by]) => { bx += (rnd() - 0.5) * 0.1; by += (rnd() - 0.5) * 0.1; for (let k = 0; k < 8; k++) pts.push([clamp(bx + gauss() * 0.12, 0.03, 0.97), clamp(by + gauss() * 0.12, 0.03, 0.97)]); });
    cen = [0, 1, 2].map(() => [0.1 + rnd() * 0.8, 0.1 + rnd() * 0.8]); asg = pts.map(() => -1); phase = 0; iter = 0;
    msg.textContent = 'Three group centres dropped at random. Press Step.'; draw();
  }
  const near = p => { let b = 0, bd = 9; cen.forEach((c, i) => { const d = (p[0] - c[0]) ** 2 + (p[1] - c[1]) ** 2; if (d < bd) { bd = d; b = i; } }); return b; };
  function step() {
    if (phase === 0) {
      const na = pts.map(near), changed = na.some((a, i) => a !== asg[i]); asg = na; phase = 1;
      if (!changed) { msg.textContent = `Finished after ${iter} rounds: nothing changed. Three groups found, and nobody gave it a single label!`; draw(); return false; }
      msg.textContent = 'Each sweet joins its nearest star.';
    } else {
      cen = cen.map((c, i) => { const m = pts.filter((_, j) => asg[j] === i); return m.length ? [m.reduce((a, p) => a + p[0], 0) / m.length, m.reduce((a, p) => a + p[1], 0) / m.length] : c; });
      phase = 0; iter++; msg.textContent = `Round ${iter}: each star moves to the middle of its group.`;
    }
    draw(); return true;
  }
  $('#kmStep').addEventListener('click', () => { stop(); step(); });
  playB.addEventListener('click', () => { if (timer) return stop(); playB.textContent = 'Pause'; if (!step()) return stop(); timer = setInterval(() => { if (!step()) stop(); }, 750); });
  $('#kmNew').addEventListener('click', fresh);
  const kmRO = new ResizeObserver(draw); kmRO.observe(fig);
  fresh();
});

/* ---------- three ways to learn: Q-learning puppy ---------- */
safe('gridworld', () => {
  const el = $('#gw'), msg = $('#gwMsg'); if (!el) return;
  const N = 5, START = [0, 4], GOAL = [4, 0], WET = new Set(['1,1', '3,1', '2,3', '3,3']), A = [[0, -1], [1, 0], [0, 1], [-1, 0]], AR = ['↑', '→', '↓', '←'];
  const PUP = '<svg viewBox="0 0 40 40" class="pup" aria-hidden="true"><ellipse cx="8" cy="17" rx="5" ry="10" fill="#8a5a2b" stroke="#1e1b2e" stroke-width="2"/><ellipse cx="32" cy="17" rx="5" ry="10" fill="#8a5a2b" stroke="#1e1b2e" stroke-width="2"/><circle cx="20" cy="21" r="13" fill="#f3d2a2" stroke="#1e1b2e" stroke-width="2.5"/><circle cx="15" cy="19" r="2.2" fill="#1e1b2e"/><circle cx="25" cy="19" r="2.2" fill="#1e1b2e"/><ellipse cx="20" cy="26" rx="3.5" ry="2.5" fill="#1e1b2e"/></svg>';
  const BONE = '<svg viewBox="0 0 40 40" class="pup" aria-hidden="true"><g fill="#fffdf6" stroke="#1e1b2e" stroke-width="2.2"><circle cx="10" cy="15" r="5"/><circle cx="10" cy="25" r="5"/><circle cx="30" cy="15" r="5"/><circle cx="30" cy="25" r="5"/><rect x="10" y="15" width="20" height="10" rx="3"/></g></svg>';
  let Q, tries = 0, anim = null;
  const key = (x, y) => x + ',' + y, reset = () => { Q = {}; for (let x = 0; x < N; x++) for (let y = 0; y < N; y++) Q[key(x, y)] = [0, 0, 0, 0]; tries = 0; };
  const best = q => { const m = Math.max(...q), ids = q.map((v, i) => v === m ? i : -1).filter(i => i >= 0); return ids[Math.floor(Math.random() * ids.length)]; };
  function episode(eps) {
    let [x, y] = START, path = [[x, y]], score = 0, splash = 0;
    for (let n = 0; n < 80; n++) {
      const s = key(x, y), a = Math.random() < eps ? Math.floor(Math.random() * 4) : best(Q[s]);
      const nx = clamp(x + A[a][0], 0, N - 1), ny = clamp(y + A[a][1], 0, N - 1), done = nx === GOAL[0] && ny === GOAL[1], wet = WET.has(key(nx, ny));
      const r = done ? 10 : -1 - (wet ? 5 : 0); score += r; if (wet) splash++;
      const target = r + (done ? 0 : 0.95 * Math.max(...Q[key(nx, ny)]));
      Q[s][a] += 0.5 * (target - Q[s][a]); x = nx; y = ny; path.push([x, y]); if (done) break;
    }
    tries++; return { path, score, splash };
  }
  function render(pos, trail) {
    const tset = new Set((trail || []).map(p => key(...p)));
    let h = '';
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const k = key(x, y), q = Q[k], m = Math.max(...q), isG = x === GOAL[0] && y === GOAL[1], wet = WET.has(k), learned = q.some(v => v !== 0);
      const bg = wet ? 'color-mix(in srgb,var(--cyan) 38%,var(--card))' : m > 0 ? `color-mix(in srgb,var(--green) ${Math.round(clamp(m / 10, 0, 1) * 45)}%,var(--card))` : 'var(--card)';
      h += `<div style="background:${bg}">${isG ? BONE : learned ? `<span class="ar">${AR[q.indexOf(m)]}</span>` : ''}${tset.has(k) && !isG ? '<i class="tr"></i>' : ''}${pos && pos[0] === x && pos[1] === y ? PUP : ''}</div>`;
    }
    el.innerHTML = h;
  }
  function play(res, note) {
    clearInterval(anim); let i = 0; const btns = $$('#gw1,#gw20'); btns.forEach(b => b.disabled = true);
    const fin = () => { clearInterval(anim); render(res.path[res.path.length - 1], res.path); btns.forEach(b => b.disabled = false); msg.textContent = `Try ${tries}: ${res.path.length - 1} steps, ${res.splash} splash${res.splash === 1 ? '' : 'es'}, score ${res.score > 0 ? '+' : ''}${res.score}. ${note}`; };
    if (reduce) return fin();
    anim = setInterval(() => { if (i >= res.path.length) return fin(); render(res.path[i], res.path.slice(0, i + 1)); i++; }, 90);
  }
  const note = () => tries < 4 ? 'It is mostly wandering at random.' : tries < 25 ? 'Arrows are starting to point toward the bone.' : 'The arrows now trace a short, dry route. Learned from rewards alone!';
  $('#gw1').addEventListener('click', () => { const r = episode(0.2); play(r, note()); });
  $('#gw20').addEventListener('click', () => { let r; for (let k = 0; k < 20; k++) r = episode(0.2); play(r, note()); });
  $('#gwReset').addEventListener('click', () => { clearInterval(anim); $$('#gw1,#gw20').forEach(b => b.disabled = false); reset(); render(START); msg.textContent = 'A brand-new puppy. It has no idea where the bone is.'; });
  reset(); render(START); msg.textContent = 'A brand-new puppy. It has no idea where the bone is.';
});

/* ---------- thinking models: blurt vs think ---------- */
safe('think', () => {
  const P = [
    ['Bat & ball', 'A bat and a ball cost $1.10 together. The bat costs $1.00 more than the ball. How much is the ball?', '10 cents', ['My first feeling says 10 cents. Let me check that before answering.', "If the ball is 10¢, the bat is $1.00 more: $1.10. Together that's $1.20. Too much!", 'Call the ball x. Then the bat is x + $1.00.', 'x + (x + $1.00) = $1.10, so 2x = $0.10.', 'x = $0.05. Check: 5¢ + $1.05 = $1.10, and the bat is exactly $1.00 more. Yes!'], '5 cents'],
    ['Toy machines', 'If 5 machines take 5 minutes to make 5 toys, how long do 100 machines take to make 100 toys?', '100 minutes', ["The numbers go 5, 5, 5, so 100, 100, 100? Careful: that's a pattern, not a reason.", '5 machines make 5 toys in 5 minutes, so each machine makes 1 toy in 5 minutes.', '100 machines working at the same time each make 1 toy in those same 5 minutes.', "That's 100 toys in 5 minutes. More workers, more toys, same time. Checked!"], '5 minutes'],
    ['Lily pads', 'A patch of lily pads doubles in size every day. It takes 48 days to cover the whole lake. How long to cover half the lake?', '24 days', ["Half of 48 is 24... but the patch doesn't grow by the same amount each day. It doubles.", 'Work backwards from the day the lake is full: day 48.', 'The day before, the patch was half that size, because it doubles every day.', 'So the lake is half covered on day 47. Check: day 47 half, day 48 double = full. Yes!'], '47 days']
  ];
  let cur = 0, shown = 0, tok = 0;
  const tabs = $('#thkQ'); if (!tabs) return;
  tabs.innerHTML = P.map((p, i) => `<button class="tog" type="button" aria-pressed="${i === 0}" data-i="${i}">${esc(p[0])}</button>`).join('');
  const est = s => Math.round(s.split(/\s+/).length * 1.4);
  function show() {
    const [, q, fast, steps, ans] = P[cur], done = shown >= steps.length;
    $('#thkPuzzle').textContent = q;
    $('#thkFast').innerHTML = `<b>${esc(fast)}</b>` + (done ? '<span class="no">Oops, wrong!</span>' : '<span class="mute">answered instantly</span>');
    $('#thkSteps').innerHTML = steps.slice(0, shown).map(s => `<p class="thought">${esc(s)}</p>`).join('') + (done ? `<div class="final good"><b>${esc(ans)}</b><span class="ok">Correct</span></div>` : '');
    $('#thkTok').textContent = `${tok} thinking tokens`;
    $('#thkNext').textContent = done ? 'Think it again' : shown ? 'Next thought' : 'Start thinking';
  }
  tabs.addEventListener('click', e => { const b = e.target.closest('[data-i]'); if (!b) return; cur = +b.dataset.i; shown = 0; tok = 0; tabs.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b)); show(); });
  $('#thkNext').addEventListener('click', () => { const st = P[cur][3]; if (shown >= st.length) { shown = 0; tok = 0; } else { tok += est(st[shown]); shown++; } show(); });
  show();
});

/* ---------- pictures: denoising slider ---------- */
safe('denoise', () => {
  const grid = $('#dnGrid'); if (!grid) return;
  const ARTS = [
    ['a little house on a sunny day', ['sssssssssYYs', 'ssssssssYYYY', 'sssssRssYYYY', 'ssssRRRssYYs', 'sssRRRRRssss', 'ssRRRRRRRsss', 'sssOOOOOssss', 'sssOWOOOssss', 'sssOOODOssss', 'sssOOODOssss', 'GGGGGGGGGGGG', 'GGGGGGGGGGGG']],
    ['a smiling robot', ['bbbbbPPbbbbb', 'bbbbbkkbbbbb', 'bbCCCCCCCCbb', 'bbCkWkkWkCbb', 'bbCkkkkkkCbb', 'bbCkWkkWkCbb', 'bbCkkWWkkCbb', 'bbCCCCCCCCbb', 'bbbbOOOObbbb', 'bbOOOYYOOObb', 'bbOOOYYOOObb', 'bbOOOOOOOObb']],
    ['a pink flower', ['ssssssssssss', 'sssssPPsssss', 'sssPPPPPPsss', 'ssPPPYYPPPss', 'ssPPYYYYPPss', 'ssPPPYYPPPss', 'sssPPPPPPsss', 'sssssGGsssss', 'sssGGGGsssss', 'sssssGGGGsss', 'LLLLLLLLLLLL', 'LLLLLLLLLLLL']]
  ];
  const PAL = { s: '#9fdcff', Y: '#ffc928', R: '#ef4b4e', O: '#ff7a2a', W: '#fbf8f0', D: '#7d5cff', G: '#22c97a', L: '#0e9f57', P: '#ff3d8b', C: '#22b8f0', k: '#23263a', b: '#ffe9a8' };
  const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  let rs = 42; const rnd = () => (rs = rs * 16807 % 2147483647) / 2147483647;
  const noise = Array.from({ length: 144 }, () => [rnd() * 255, rnd() * 255, rnd() * 255]);
  grid.innerHTML = '<i></i>'.repeat(144); const cells = Array.from(grid.children), sl = $('#dnS'), playB = $('#dnPlay');
  let art = 0, sharp, blur, timer = null;
  function prep() {
    sharp = ARTS[art][1].join('').split('').map(c => hex(PAL[c]));
    blur = sharp.map((_, i) => { const x = i % 12, y = i / 12 | 0, s = [0, 0, 0]; let n = 0; for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const X = x + dx, Y = y + dy; if (X < 0 || Y < 0 || X > 11 || Y > 11) continue; const c = sharp[Y * 12 + X]; s[0] += c[0]; s[1] += c[1]; s[2] += c[2]; n++; } return s.map(v => v / n); });
    grid.setAttribute('aria-label', `A 12 by 12 pixel picture of ${ARTS[art][0]}, emerging from noise`);
  }
  function paint() {
    const st = +sl.value, k = st / 50, a = clamp(k / 0.75, 0, 1), b = clamp((k - 0.35) / 0.65, 0, 1);
    cells.forEach((c, i) => { const g = blur[i].map((v, j) => v * (1 - b) + sharp[i][j] * b); c.style.background = `rgb(${noise[i].map((v, j) => Math.round(v * (1 - a) + g[j] * a)).join(',')})`; });
    $('#dnOut').textContent = `${st} / 50`;
    $('#dnMsg').textContent = st === 0 ? 'Pure static. The model only knows your prompt.' : st < 20 ? 'Blurry blobs: big shapes and colours come first.' : st < 42 ? 'Edges sharpen as more noise is removed.' : st < 50 ? 'Final touches: the small details.' : 'Done: a brand-new picture!';
  }
  const stop = () => { clearInterval(timer); timer = null; playB.textContent = 'Play'; };
  $('#dnP').innerHTML = ARTS.map((a, i) => `<button class="tog" type="button" data-i="${i}" aria-pressed="${i === 0}">"${esc(a[0])}"</button>`).join('');
  $('#dnP').addEventListener('click', e => { const b = e.target.closest('[data-i]'); if (!b) return; art = +b.dataset.i; $$('#dnP button').forEach(x => x.setAttribute('aria-pressed', x === b)); stop(); sl.value = 0; prep(); paint(); });
  sl.addEventListener('input', () => { stop(); paint(); });
  playB.addEventListener('click', () => { if (timer) return stop(); if (+sl.value >= 50) sl.value = 0; playB.textContent = 'Pause'; timer = setInterval(() => { sl.value = +sl.value + 1; paint(); if (+sl.value >= 50) stop(); }, reduce ? 20 : 90); });
  prep(); paint();
});

/* ---------- choosing models: will it fit? ---------- */
safe('memory', () => {
  const sl = $('#memP'); if (!sl) return;
  const SIZES = [1, 3, 8, 14, 32, 70, 120, 405], BITS = [[16, '16-bit'], [8, '8-bit'], [4, '4-bit']];
  const DEV = [['Phone', 4, 'about 4 GB free'], ['Laptop', 16, '16 GB'], ['Gaming graphics card', 24, '24 GB'], ['Data-centre GPU', 80, '80 GB'], ['Server with 8 GPUs', 640, '640 GB']];
  let bits = 16;
  const box = $('#memB'); box.innerHTML = BITS.map(([b, n]) => `<button class="tog" type="button" data-b="${b}" aria-pressed="${b === bits}">${n}</button>`).join('');
  const fmt = g => g < 10 ? g.toFixed(1) : Math.round(g).toLocaleString('en');
  function upd() {
    const p = SIZES[+sl.value], gb = p * bits / 8 * 1.2, fits = DEV.filter(d => gb <= d[1]);
    $('#memPo').textContent = p + 'B parameters';
    $('#memOut').textContent = `≈ ${fmt(gb)} GB of memory`;
    $('#memBars').innerHTML = DEV.map(([n, cap, lbl]) => { const ok = gb <= cap; return `<div class="bar${ok ? '' : ' over'}"><span>${n} <small class="mute">${lbl}</small></span><span class="tr"><i style="width:${clamp(gb / cap * 100, 3, 100)}%"></i></span><span class="v">${ok ? 'fits' : 'too big'}</span></div>`; }).join('') + (fits.length ? '' : '<p class="no" style="margin:6px 0 0">Needs several servers working together.</p>');
  }
  sl.addEventListener('input', upd);
  box.addEventListener('click', e => { const b = e.target.closest('[data-b]'); if (!b) return; bits = +b.dataset.b; box.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b)); upd(); });
  upd();
});

/* ---------- society: you decide ---------- */
safe('scenarios', () => {
  const tabs = $('#scnTabs'), box = $('#scn'); if (!tabs) return;
  const SC = [
    ['Robot marker', 'Your school wants AI to mark homework, so teachers have more time to help students.', 'Faster feedback, and teachers spend their time teaching instead of marking.', 'AI can misjudge creative or unusual answers, and mistakes might go unnoticed.', 'Could a teacher check a sample? Can students ask a human to look again?'],
    ['Copy-cat voice', 'An app can make a brand-new song in your favourite singer\'s voice.', 'Fun, creative, and fans can make new kinds of music.', 'The singer never agreed and isn\'t paid. It could put words in their mouth.', 'Should using someone\'s voice need their permission, like using their photo?'],
    ['AI hiring', 'A company uses AI to choose which job applicants get an interview.', 'It can read thousands of applications quickly and treat them all the same way.', 'If past hiring was unfair, the AI can copy that unfairness at huge scale.', 'Was it tested for bias? Can a person review the rejections?'],
    ['Face cameras', 'A city wants cameras with face recognition to help find missing people.', 'It could find lost children or people with dementia much faster.', 'The same cameras could track everyone, everywhere, all the time.', 'Who can see the data, how long is it kept, and who decides?'],
    ['AI essay', 'A friend asks an AI to write their whole school essay.', 'It saves time, and the essay might read well.', 'They skip the learning, and it may break school rules.', 'What if AI helped them plan and gave feedback, while they did the writing?']
  ];
  const votes = store.get('ais-votes', {}); let cur = 0;
  tabs.innerHTML = SC.map((s, i) => `<button class="tog" type="button" data-i="${i}" aria-pressed="${i === 0}">${esc(s[0])}</button>`).join('');
  function show() {
    const [, sit, pro, con, ask] = SC[cur], v = votes[cur];
    box.innerHTML = `<p class="out">${esc(sit)}</p><div class="row" role="group" aria-label="Your vote">${['Good idea', 'Bad idea', 'It depends'].map(o => `<button class="tog" type="button" data-v="${o}" aria-pressed="${v === o}">${o}</button>`).join('')}</div>` +
      (v ? `<div class="pros"><div class="card tint" style="--c:var(--green)"><h4>On the plus side</h4><p>${esc(pro)}</p></div><div class="card tint" style="--c:var(--red)"><h4>On the minus side</h4><p>${esc(con)}</p></div><div class="card tint" style="--c:var(--violet)"><h4>Good questions to ask</h4><p>${esc(ask)}</p></div></div>` : '<p class="mute" style="margin-top:10px">Vote to see both sides.</p>');
  }
  tabs.addEventListener('click', e => { const b = e.target.closest('[data-i]'); if (!b) return; cur = +b.dataset.i; tabs.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b)); show(); });
  box.addEventListener('click', e => { const b = e.target.closest('[data-v]'); if (!b) return; votes[cur] = b.dataset.v; store.set('ais-votes', votes); show(); });
  show();
});

/* ---------- final quiz + glossary ---------- */
safe('quiz', () => {
  const QZ = [
    ['What does an LLM do at each step when it writes?', ['Looks up the answer in a database', 'Predicts the next token', 'Copies a sentence from the internet', 'Runs a search engine'], 1, 'It predicts the next token, adds it to the text, and repeats.'],
    ['A token is…', ['Always one whole word', 'A chunk of text, often part of a word', 'A single letter', 'A password'], 1, 'Tokens are word pieces: about 4 characters of English on average.'],
    ['A spam filter that learns from emails already marked "spam" or "not spam" is an example of…', ['Supervised learning', 'Unsupervised learning', 'Reinforcement learning', 'Magic'], 0, 'It learns from examples that come with the right answers: an answer key.'],
    ['What changes inside a neural network when it learns?', ['Its weights (numbers)', 'Its programming language', 'The number of GPUs', 'Its tokens'], 0, 'Training nudges billions of weights to make the error smaller.'],
    ['What does attention let each word do?', ['Shout louder than other words', 'Skip the rest of the sentence', 'Look at other words to understand its meaning in context', 'Translate itself'], 2, 'Each token gathers information from the tokens that matter to it.'],
    ['Turning the temperature up makes the model…', ['More predictable', 'Faster', 'More random and surprising', 'More accurate'], 2, 'Higher temperature flattens the odds, so unlikely tokens win more often.'],
    ['Why do thinking models get hard puzzles right more often?', ['They have a bigger dictionary', 'They work through steps and check them before answering', 'They copy the answer from the internet', 'They type faster'], 1, 'More thinking tokens means more computation spent on the problem, plus checking and backtracking.'],
    ['How does a diffusion model make a picture?', ['It copies a photo it has seen', 'It starts from random noise and removes it step by step', 'It draws one pixel at a time, left to right', 'It asks an artist'], 1, 'Guided by your prompt, it cleans up static a little at each step.'],
    ['RAG helps an AI by…', ['Retraining it every night', 'Finding relevant documents and adding them to the prompt', 'Making it type faster', 'Deleting its old knowledge'], 1, 'Retrieve, augment, generate: an open-book exam.'],
    ['What makes an agent different from a plain chatbot?', ['It has a face', 'It uses tools in a loop to get a job done', 'It never makes mistakes', 'It only answers yes or no'], 1, 'Think → act → observe → repeat, until the goal is reached.'],
    ['In an AI coding assistant, what does the harness do?', ['It is the model\'s brain', 'It runs the loop: packs the context, runs the tools the model asks for, and checks permissions', 'It trains the model overnight', 'It makes the screen brighter'], 1, 'The model only writes requests. The harness does everything around it.'],
    ['A fast decision model answers with…', ['A long essay', 'One choice from a fixed list, plus how sure it is', 'A picture', 'Nothing until a person checks'], 1, 'Typed answer + confidence. If it isn\'t sure enough, the job goes to a slower thinker.'],
    ['MCP is best described as…', ['A new AI model', 'A standard plug that connects AI apps to tools and data', 'A type of GPU', 'A programming language'], 1, 'Like USB-C for AI tools: build a server once, use it in any app that speaks MCP.'],
    ['What does 4-bit quantization do to a model?', ['Makes it smarter', 'Shrinks it so it needs less memory, usually with a small quality cost', 'Teaches it new facts', 'Lets it see pictures'], 1, 'Each weight is stored with fewer bits: like a ruler with fewer marks.'],
    ['Why do skills use "progressive disclosure"?', ['To keep the context window free until a skill is needed', 'To hide secrets from users', 'Because skills cost money', 'To make the AI slower'], 0, 'Only names and descriptions load up front; full instructions load when relevant.'],
    ['Why can an LLM "hallucinate"?', ['It lies on purpose', 'It predicts likely-sounding text, which isn\'t automatically checked against facts', 'Its battery is low', 'It only happens with pictures'], 1, 'Likely-sounding is not the same as true. Give it sources and tools, and check.'],
    ['Which of these is a real worry about AI in society?', ['AI will turn the sky green', 'It can copy unfair patterns from past decisions, for example in hiring', 'It uses no electricity at all', 'It can never be wrong'], 1, 'Bias, privacy, energy use, jobs and copyright are real debates worth thinking about.']
  ];
  const box = $('#quiz'); let score = 0, done = 0;
  const setScore = () => { $('#trophyLab').textContent = `Score: ${score} / ${QZ.length}` + (done === QZ.length ? (score === QZ.length ? '. AI graduate!' : '. Well done!') : ''); const t = scenes().trophy; if (t) { t.pending = score; if (t.setScore) t.setScore(score, QZ.length); } };
  function build() {
    score = 0; done = 0;
    box.innerHTML = QZ.map(([q, opts], i) => `<div class="qz" data-i="${i}"><p>${i + 1}. ${esc(q)}</p><div class="opts">${opts.map((o, k) => `<button type="button" data-k="${k}">${esc(o)}</button>`).join('')}</div><p class="why"></p></div>`).join('');
    setScore();
  }
  box.addEventListener('click', e => {
    const b = e.target.closest('button[data-k]'); if (!b) return; const card = b.closest('.qz'); if (card.classList.contains('done')) return;
    const [, , right, why] = QZ[+card.dataset.i], k = +b.dataset.k; card.classList.add('done'); done++;
    card.querySelectorAll('button').forEach((x, j) => { x.disabled = true; if (j === right) x.classList.add('right'); });
    if (k === right) score++; else b.classList.add('wrong');
    card.querySelector('.why').innerHTML = `<span class="${k === right ? 'ok' : 'no'}">${k === right ? 'Correct!' : 'Not quite.'}</span> ${esc(why)}`;
    setScore();
  });
  $('#quizReset').addEventListener('click', build);
  build();
});
safe('glossary', () => {
  const G = [
    ['Activation function', 'The "squish" a neuron applies to its total, like ReLU or sigmoid. Lets networks learn curvy patterns.'], ['Agent', 'An LLM running in a loop with tools, deciding its own steps toward a goal.'], ['AGI', 'Artificial general intelligence: a hypothetical AI as capable as people at almost any thinking task.'],
    ['Alignment', 'Making AI systems reliably do what people actually intend, safely.'], ['Attention', 'The transformer step where each token gathers information from other relevant tokens.'], ['Backpropagation', 'The method for working out how much each weight contributed to an error, layer by layer backwards.'],
    ['Base model', 'An LLM straight out of pre-training: knows a lot, but only autocompletes text.'], ['Batch', 'A group of examples processed together in one training step or one GPU pass.'], ['Bias (in neurons)', 'An extra number added to a neuron\'s sum: its starting mood.'],
    ['Bias (fairness)', 'Unfair patterns a model picked up from its data, such as treating groups differently.'], ['Chunk', 'A piece of a document stored for retrieval in RAG.'], ['Context window', 'The maximum number of tokens a model can see at once: its working memory.'],
    ['Cosine similarity', 'A score for how closely two embeddings point in the same direction. Used for semantic search.'], ['Dataset', 'The collection of examples a model learns from.'], ['Deep learning', 'Machine learning with neural networks that have many layers.'],
    ['Diffusion model', 'A model that makes images or video by removing noise step by step.'], ['Distillation', 'Training a small "student" model to copy a big "teacher" model.'], ['Dot product', 'Multiply matching pairs of numbers and add them up. The core operation of neural networks.'],
    ['Embedding', 'A list of numbers representing meaning; similar things get similar embeddings.'], ['Epoch', 'One full pass through the training data.'], ['Eval', 'A test set and scoring method used to measure a model or prompt.'],
    ['Few-shot prompting', 'Putting a few examples of the task in the prompt.'], ['Fine-tuning', 'Extra training of an existing model on your own examples.'], ['GPU', 'A chip with thousands of small cores, ideal for the matrix maths of AI.'],
    ['Gradient descent', 'Learning by repeatedly nudging weights downhill on the error landscape.'], ['Guardrails', 'Checks and limits around an AI system that block unsafe inputs, outputs or actions.'], ['Hallucination', 'Confident-sounding output that is false or made up.'],
    ['Inference', 'Using a trained model to produce outputs (as opposed to training it).'], ['KV cache', 'Saved keys and values of earlier tokens, so generation doesn\'t redo work.'], ['LLM', 'Large language model: a giant transformer trained to predict the next token.'],
    ['LoRA', 'A cheap fine-tuning method that trains small add-on matrices instead of all weights.'], ['Logits', 'The raw scores a model gives every possible next token, before softmax.'], ['Loss', 'A number measuring how wrong the model\'s predictions are.'],
    ['Machine learning', 'AI that learns patterns from examples rather than hand-written rules.'], ['Matrix', 'A grid of numbers. Neural network layers are matrix multiplications.'], ['MCP', 'Model Context Protocol: an open standard for connecting AI apps to tools and data through servers.'],
    ['Mixture of Experts', 'A model where a router sends each token to a few specialist sub-networks.'], ['Multimodal', 'A model that handles more than text: images, audio, video.'], ['Neural network', 'Layers of simple connected units whose weights are learned from data.'],
    ['Overfitting', 'Memorising training examples instead of learning the general pattern.'], ['Parameter (weight)', 'One of the adjustable numbers inside a model. Big LLMs have hundreds of billions.'], ['Pre-training', 'The huge first training stage: predicting the next token across trillions of tokens.'],
    ['Prompt', 'The instructions and context you give a model.'], ['Prompt injection', 'Hidden instructions in content (web pages, emails) that try to hijack an AI.'], ['Quantization', 'Storing weights with fewer bits to save memory and speed up inference.'],
    ['RAG', 'Retrieval-Augmented Generation: search your documents, add the best bits to the prompt, then answer.'], ['Reasoning model', 'A model trained to think step by step (often hidden) before answering.'], ['Reranker', 'A model that re-scores retrieved chunks to pick the most relevant ones.'],
    ['RLHF', 'Reinforcement learning from human feedback: training a model toward answers people prefer.'], ['Skill', 'A folder of instructions, scripts and resources an agent loads only when relevant.'], ['Softmax', 'Turns a list of scores into probabilities that add up to 100%.'],
    ['Subagent', 'A helper agent with its own fresh context that handles part of a bigger task.'], ['System prompt', 'Standing instructions an app gives the model for the whole conversation.'], ['Temperature', 'A setting that makes token choices more predictable (low) or more random (high).'],
    ['Token', 'A chunk of text (often part of a word) that a model reads and writes.'], ['Tokenizer', 'The tool that splits text into tokens and maps them to ID numbers.'], ['Tool use', 'When a model asks the app to run a function (search, calculate, send) and uses the result.'],
    ['Top-p', 'Sampling only from the smallest set of tokens whose probabilities add up to p.'], ['Transformer', 'The neural network architecture behind modern LLMs, built on attention.'], ['Vector database', 'A database that stores embeddings and quickly finds the nearest ones.'],
    ['Supervised learning', 'Learning from examples that come with the right answers (labels).'], ['Unsupervised learning', 'Finding patterns and groups in data that has no labels.'], ['Reinforcement learning', 'Learning by trial and error, guided by rewards and penalties.'],
    ['Self-supervised learning', 'Learning where the data provides its own answer key, like hiding the next word and guessing it.'], ['Clustering', 'Grouping similar items together without being told the groups, e.g. with k-means.'], ['Reward', 'The score a reinforcement learner gets for an action. It learns to collect more of it.'],
    ['Chain of thought', 'Step-by-step working a model writes before its final answer.'], ['Test-time compute', 'Extra computation spent while answering (thinking longer) to get better results.'], ['Patch', 'A small square of an image that becomes one token for a vision model.'],
    ['Speech-to-text', 'Turning spoken audio into written words (transcription).'], ['Text-to-speech', 'Turning written text into a spoken voice.'], ['Latent', 'A small compressed version of an image (or other data) that a model works on instead of raw pixels.'],
    ['CLIP', 'A model trained to match pictures with their captions in one shared embedding space.'], ['Deepfake', 'A realistic fake video, photo or voice of a real person, made with AI.'], ['Open-weight model', 'A model whose weights you can download and run on your own hardware.'],
    ['8B, 70B…', 'Billions of parameters. An 8B model has about 8 billion weights.'], ['Latency', 'How long you wait for a response, e.g. time to the first token.'], ['Prompt caching', 'Reusing work already done on a repeated start of a prompt, to save time and money.'],
    ['Harness', 'All the code around a model that turns it into a product: it builds the context, runs the loop and the tools, and enforces permissions.'], ['Compaction', 'Summarising the conversation so far so a long task can carry on in a fresh context window.'], ['Context engineering', 'Choosing what goes into the model\'s context window on every turn.'],
    ['Hook', 'Code a harness runs automatically at a fixed moment, such as before a tool runs or after a file is edited.'], ['Sandbox', 'A walled-off space where code can run without touching the rest of the computer.'], ['Decision model', 'A fast model that picks one answer from a fixed list and gives a confidence for each option.'],
    ['Classifier', 'A model that sorts inputs into labels, like spam / not spam.'], ['Confidence', 'The probability a model gives its answer. Only useful if it is calibrated.'], ['Calibration', 'How well confidence matches reality: a calibrated model\'s "80% sure" answers are right about 80% of the time.'],
    ['System 1 / System 2', 'Fast, automatic thinking vs. slow, careful thinking. Decision models are AI\'s System 1; thinking models its System 2.'], ['Threshold', 'The confidence a decision must reach before a system acts on it without asking a slower model or a person.'], ['Router', 'A quick decision that sends each request to the right prompt, tool or model.'],
    ['Watermark', 'A hidden signal in AI-made media that lets software detect where it came from.'], ['EU AI Act', "The European Union's law that sorts AI uses by risk, from banned to lightly regulated."]
  ];
  G.sort((a, b) => a[0].localeCompare(b[0], 'en', { sensitivity: 'base' }));
  const cols = ['pink', 'orange', 'green', 'cyan', 'violet', 'red'], dl = $('#gl'), inp = $('#glSearch');
  const render = () => {
    const q = inp.value.trim().toLowerCase(), list = G.filter(([t, d]) => !q || t.toLowerCase().includes(q) || d.toLowerCase().includes(q));
    dl.innerHTML = list.length ? list.map(([t, d], i) => `<div class="card" style="--c:var(--${cols[i % 6]})"><dt>${esc(t)}</dt><dd>${esc(d)}</dd></div>`).join('') : '<p class="mute">No terms match. Try "token" or "agent".</p>';
    $('#glCount').textContent = `${list.length} of ${G.length} terms`;
  };
  inp.addEventListener('input', render); render();
});
/* ---------- progress tracker: mark chapters done ---------- */
safe('progress', () => {
  const done = store.get('ais-done', {}), total = CH.length;
  CH.forEach(([id], i) => {
    const wrap = document.querySelector(`#${id} > .wrap`); if (!wrap) return;
    const nx = CH[i + 1], row = document.createElement('div'); row.className = 'done-row';
    row.innerHTML = `<button class="btn sm alt done-btn" type="button" data-id="${id}" aria-pressed="false"></button>` + (nx ? `<a class="next" href="#${nx[0]}">Next: ${i + 2} · ${esc(nx[1])} <span aria-hidden="true">→</span></a>` : '<a class="next" href="#top">Back to the start <span aria-hidden="true">↑</span></a>');
    wrap.appendChild(row);
  });
  function paint() {
    const n = CH.filter(c => done[c[0]]).length, nxt = CH.find(c => !done[c[0]]);
    $$('.done-btn').forEach(b => { const on = !!done[b.dataset.id], i = CH.findIndex(c => c[0] === b.dataset.id) + 1; b.setAttribute('aria-pressed', on); b.innerHTML = on ? `<span aria-hidden="true">✓</span> Chapter ${i} done` : `Mark chapter ${i} as done`; });
    $$('#toc a').forEach((a, i) => a.classList.toggle('done', !!done[CH[i][0]]));
    $$('#parts a').forEach(a => a.classList.toggle('done', !!done[a.getAttribute('href').slice(1)]));
    const mp = $('#myProg');
    if (mp) mp.innerHTML = `<div class="meter" aria-hidden="true"><i style="width:${n / total * 100}%"></i></div><span><b>${n} of ${total}</b> chapters done</span>` + (nxt ? `<a class="btn sm" href="#${nxt[0]}">${n ? 'Continue' : 'Start'} with ${CH.indexOf(nxt) + 1} · ${esc(nxt[1])}</a>` : `<span class="ok">All ${total} done. You're an AI graduate!</span>`);
    const dp = $('#drawerProg'); if (dp) dp.textContent = `${n} / ${total} done`;
  }
  document.addEventListener('click', e => { const b = e.target.closest('.done-btn'); if (!b) return; const id = b.dataset.id; if (done[id]) delete done[id]; else done[id] = true; store.set('ais-done', done); paint(); });
  paint();
});

/* ---------- cheat sheet: every chapter's sticky note in one list ---------- */
safe('cheat', () => {
  const ol = $('#cheatList'); if (!ol) return;
  ol.innerHTML = CH.map(([id, t, , c], i) => {
    const k = document.querySelector(`#${id} .kid`); if (!k) return '';
    const cl = k.cloneNode(true); cl.querySelectorAll(':scope > b:first-child, .say').forEach(x => x.remove());
    return `<li style="--c:var(--${c})"><b>${i + 1} · ${esc(t)}</b>${esc(cl.textContent.trim())}</li>`;
  }).join('');
});

/* ---------- read-aloud button on every sticky note ---------- */
safe('say', () => {
  const syn = window.speechSynthesis; if (!syn || !window.SpeechSynthesisUtterance) return;
  const ico = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor"/><path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12" stroke="currentColor" stroke-width="2.2" fill="none" stroke-linecap="round"/></svg>';
  let cur = null;
  const off = b => { b.classList.remove('on'); b.setAttribute('aria-label', 'Read this note aloud'); };
  $$('.kid').forEach(k => {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'say'; b.innerHTML = ico; b.title = 'Read aloud'; b.setAttribute('aria-label', 'Read this note aloud');
    k.classList.add('has-say'); k.appendChild(b);
    b.addEventListener('click', () => {
      const again = cur === b; try { syn.cancel(); } catch (e) { }
      $$('.say.on').forEach(off); cur = null; if (again) return;
      const cl = k.cloneNode(true); cl.querySelectorAll(':scope > b:first-child, .say').forEach(x => x.remove());
      const u = new SpeechSynthesisUtterance(cl.textContent.trim()); u.lang = 'en-US'; u.rate = 0.95;
      u.onend = u.onerror = () => { off(b); if (cur === b) cur = null; };
      b.classList.add('on'); b.setAttribute('aria-label', 'Stop reading'); cur = b;
      try { syn.speak(u); } catch (e) { off(b); cur = null; b.title = 'Read-aloud is not available in this browser'; }
    });
  });
});
})();
