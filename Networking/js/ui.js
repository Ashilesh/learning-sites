/* =========================================================
   UI helpers: chapter registry, HTML building blocks, mascot
   ========================================================= */
(function () {
  'use strict';
  const NET = (window.NET = window.NET || {});
  NET.chapters = [];
  NET.chapter = def => { NET.chapters.push(def); return def; };

  const cv = c => (c && /^[a-z]+$/.test(c) ? `var(--${c})` : c || 'var(--yellow)');
  NET.cv = cv;

  // Pip — the packet mascot
  NET.pip = (mood = 'happy') => `
  <svg viewBox="0 0 130 125" aria-hidden="true">
    <ellipse cx="62" cy="117" rx="36" ry="6" fill="rgba(0,0,0,.15)"/>
    <path d="M46 94 v15 h-9" stroke="#26243a" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M78 94 v15 h9" stroke="#26243a" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M104 62 q16 -6 14 -24" stroke="#26243a" stroke-width="5" fill="none" stroke-linecap="round"><animateTransform attributeName="transform" type="rotate" values="0 104 62; -14 104 62; 0 104 62" dur="1.2s" repeatCount="indefinite"/></path>
    <path d="M20 62 q-12 8 -8 22" stroke="#26243a" stroke-width="5" fill="none" stroke-linecap="round"/>
    <rect x="20" y="32" width="84" height="64" rx="12" fill="#ffd23f" stroke="#26243a" stroke-width="4"/>
    <path d="M20 46 h84" stroke="#e8b923" stroke-width="3"/>
    <rect x="56" y="32" width="12" height="64" fill="#ff5d8f" stroke="#26243a" stroke-width="3"/>
    <path d="M62 33 C46 12 32 28 59 33 Z" fill="#ff5d8f" stroke="#26243a" stroke-width="3" stroke-linejoin="round"/>
    <path d="M62 33 C78 12 92 28 65 33 Z" fill="#ff5d8f" stroke="#26243a" stroke-width="3" stroke-linejoin="round"/>
    <circle cx="41" cy="62" r="9.5" fill="#fff" stroke="#26243a" stroke-width="3"/>
    <circle cx="83" cy="62" r="9.5" fill="#fff" stroke="#26243a" stroke-width="3"/>
    <circle cx="43" cy="63" r="4.2" fill="#26243a"><animate attributeName="r" values="4.2;4.2;0.6;4.2" keyTimes="0;0.9;0.95;1" dur="4s" repeatCount="indefinite"/></circle>
    <circle cx="85" cy="63" r="4.2" fill="#26243a"><animate attributeName="r" values="4.2;4.2;0.6;4.2" keyTimes="0;0.9;0.95;1" dur="4s" repeatCount="indefinite"/></circle>
    <circle cx="32" cy="78" r="5" fill="#ff5d8f" opacity=".55"/><circle cx="92" cy="78" r="5" fill="#ff5d8f" opacity=".55"/>
    ${mood === 'wow'
      ? '<ellipse cx="62" cy="80" rx="6" ry="7" fill="#26243a"/>'
      : '<path d="M49 77 q13 12 26 0" stroke="#26243a" stroke-width="4" fill="#fff" stroke-linecap="round"/>'}
  </svg>`;

  const H = (NET.H = {
    eli5: (text, mood) => `<div class="eli5"><div class="pip-wrap">${NET.pip(mood)}</div><div class="bubble"><span class="tag">Explain like I'm 5</span><p>${text}</p></div></div>`,
    h2: (emoji, text, sub) => `<h2 class="sec"><span class="sec-emoji">${emoji}</span><span>${text}</span></h2>${sub ? `<p class="sec-sub">${sub}</p>` : ''}`,
    section: (emoji, title, sub, inner) => `<section class="block">${H.h2(emoji, title, sub)}${inner || ''}</section>`,
    scene: (title, sub) => `<section class="block" id="model">${H.h2('🎬', title || 'Watch it in 3D', sub || 'Drag to spin the model. Press <b>Next ▶</b> or <b>Play tour</b> to follow the story step by step.')}<div class="stage" data-stage></div></section>`,
    cards: (items, cls) => `<div class="cards ${cls || ''}">${items.map(([e, t, txt, c]) => `<div class="card" style="--c:${cv(c)}"><span class="tape"></span><div class="card-emoji">${e}</div><h3>${t}</h3><p>${txt}</p></div>`).join('')}</div>`,
    story: (title, sk, vb, html, o = {}) => `<div class="story ${o.flip ? 'flip' : ''}"><div class="story-art"><svg class="sk" data-sk="${sk}" viewBox="${vb}" role="img" aria-label="${title.replace(/"/g, '')}"></svg></div><div class="story-text"><h3>${title}</h3>${html}</div></div>`,
    sketch: (sk, vb, caption, label) => `<figure class="sketch"><svg class="sk" data-sk="${sk}" viewBox="${vb}" role="img" aria-label="${(label || caption || sk).replace(/<[^>]+>/g, '').replace(/"/g, '')}"></svg>${caption ? `<figcaption>${caption}</figcaption>` : ''}</figure>`,
    flow: (items, c) => `<ol class="flow-strip" style="--c:${cv(c || 'sky')}">${items.map(([e, b, t]) => `<li><span class="fe">${e}</span><b>${b}</b>${t ? `<span class="t">${t}</span>` : ''}</li>`).join('')}</ol>`,
    tips: (title, items, warn) => `<div class="tips ${warn ? 'warn' : ''}"><h3>${title}</h3><ul>${items.map(i => `<li>${i}</li>`).join('')}</ul></div>`,
    nerd: (title, html) => `<details class="nerd"><summary>🤓 Nerd corner: ${title}</summary><div class="nerd-body">${html}</div></details>`,
    fact: text => `<div class="fact"><b>🤯 Fun fact!</b> ${text}</div>`,
    table: (head, rows, c) => `<div class="table-wrap" style="--c:${cv(c || 'blue')}"><table class="tbl"><thead><tr>${head.map(h => `<th>${h}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map(x => `<td>${x}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`,
    vs: (title, a, b) => `${title ? `<h3 class="vs-title">${title}</h3>` : ''}<div class="vs">
      <div class="vs-side" style="--c:${cv(a.c || 'sky')}"><h4>${a.t}</h4><p>${a.d}</p>${a.pick ? `<span class="pick">👉 <b>Pick it when:</b> ${a.pick}</span>` : ''}</div>
      <div class="vs-mid">VS</div>
      <div class="vs-side" style="--c:${cv(b.c || 'pink')}"><h4>${b.t}</h4><p>${b.d}</p>${b.pick ? `<span class="pick">👉 <b>Pick it when:</b> ${b.pick}</span>` : ''}</div></div>`,
    widget: (title, inner, chip) => `<div class="widget">${title ? `<h3>${title}${chip ? ` <span class="chip">${chip}</span>` : ''}</h3>` : ''}${inner}</div>`,
    p: t => `<p>${t}</p>`
  });
})();
