/* Playground kit — turns a page definition into: live demo + controls + copyable code.

   Page definition (one per sub-page):
   {
     title: 'Stretchy indicator',
     lead: 'One sentence shown under the title (HTML allowed).',
     examples: [{
       title: 'Tabs', desc: 'Optional text',
       controls: [
         { type: 'range',  key: 'speed', label: 'Speed', min: .2, max: 2, step: .1, value: 1, unit: '×' },
         { type: 'seg',    key: 'shape', label: 'Shape', options: [['pill','Pill'], ['line','Line']], value: 'pill' },
         { type: 'switch', key: 'loop',  label: 'Loop', value: false },
         { type: 'select', key: 'ease',  label: 'Ease', options: ['power3.out', 'expo.out'], value: 'expo.out' },
         { type: 'color',  key: 'tint',  label: 'Colour', value: '#5b4cf0' },
         { type: 'text',   key: 'text',  label: 'Text', value: 'Hello' },
       ],
       html: (ctl) => '<div>…</div>',          // stage markup (re-rendered when a control changes)
       mount: (stage, ctl) => cleanup?,        // wire it up / play it
       update: (stage, ctl, key) => {},        // optional: handle a control without re-rendering
       stage: { height: 260, pad: true, center: true, dark: false, replay: true },
       code: (ctl) => 'js…' | [{ label: 'JS', lang: 'js', code }, { label: 'HTML', lang: 'html', code }],
     }],
     api: [['indicator(el, target, opts)', 'What it does']],   // optional reference table
     notes: 'HTML shown at the end (optional)',
   }
   A "prose" example has { title, body: '<p>…</p>' } and no stage. */
import { icon } from '@gecko-ui-kit/icons';
import * as M from '@gecko-ui-kit/motion';
import * as C from '@gecko-ui-kit/components';
import * as O from '@gecko-ui-kit/overlays';

const { esc } = M;

/* ---------------- tiny syntax highlighter (js / html / css) ---------------- */
const KW = /\b(import|from|export|const|let|var|function|return|if|else|new|await|async|for|of|in|true|false|null|undefined|default|class|this)\b/g;
export function highlight(code, lang = 'js') {
  // matched pieces are parked as private-use characters so later rules can't touch them
  const out = []; let s = esc(code.replace(/^\n+|\s+$/g, ''));
  const keep = (re, cls) => { s = s.replace(re, (m) => { out.push(`<span class="gk-hl-${cls}">${m}</span>`); return String.fromCharCode(0xe000 + out.length - 1); }); };
  if (lang === 'html') {
    keep(/&lt;!--[\s\S]*?--&gt;/g, 'com');
    keep(/&quot;[^&]*?&quot;/g, 'str');
    keep(/&lt;\/?[a-zA-Z][\w-]*/g, 'tag');
    keep(/\s[a-zA-Z-:@]+(?==)/g, 'attr');
  } else if (lang === 'css') {
    keep(/\/\*[\s\S]*?\*\//g, 'com');
    keep(/--[\w-]+/g, 'attr');
    keep(/#[0-9a-fA-F]{3,8}\b/g, 'num');
    keep(/[\w-]+(?=\s*:)/g, 'kw');
    keep(/\b\d+(\.\d+)?(px|ms|s|%|em|rem|deg)?\b/g, 'num');
  } else {
    // comments and strings in one pass, so whichever starts first wins ('https://…' stays a string, // it's stays a comment)
    s = s.replace(/(\/\*[\s\S]*?\*\/|\/\/[^\n]*)|(&#39;|&quot;|`)(?:(?!\2).)*?\2/g, (m, com) => { out.push(`<span class="gk-hl-${com ? 'com' : 'str'}">${m}</span>`); return String.fromCharCode(0xe000 + out.length - 1); });
    keep(KW, 'kw');
    keep(/(?<![#\w])\d+(\.\d+)?\b/g, 'num');
    keep(/\b[a-zA-Z_]\w*(?=\()/g, 'fn');
  }
  return s.replace(/[-]/g, (c) => out[c.charCodeAt(0) - 0xe000]);
}

/** A code block with a copy button. blocks: string or [{ label, lang, code }] */
export function codeBlock(blocks, lang = 'js') {
  const list = typeof blocks === 'string' ? [{ label: lang.toUpperCase(), lang, code: blocks }] : blocks;
  return `<div class="pg-code" data-code>
    <div class="pg-code__bar">${list.length > 1 ? C.tabs(list.map((b, i) => [String(i), b.label]), '0', { name: 'code' }) : `<span class="pg-code__lang">${esc(list[0].label)}</span>`}
      <button type="button" class="gk-btn gk-btn--sm gk-btn--ghost pg-copy">${icon('copy')}<span>Copy</span></button></div>
    ${list.map((b, i) => `<pre class="pg-code__pre" data-i="${i}" ${i ? 'hidden' : ''}><code>${highlight(b.code, b.lang || lang)}</code></pre>`).join('')}
  </div>`;
}
function bindCode(root) {
  M.$$('[data-code]', root).forEach((box) => {
    if (box.__code) return; box.__code = true;
    C.bindTabs(box, (_, v) => box.querySelectorAll('pre').forEach((p) => (p.hidden = p.dataset.i !== v)));
    box.querySelector('.pg-copy').addEventListener('click', async (e) => {
      const pre = box.querySelector('pre:not([hidden])');
      try { await navigator.clipboard.writeText(pre.textContent); } catch { const r = document.createRange(); r.selectNodeContents(pre); getSelection().removeAllRanges(); getSelection().addRange(r); document.execCommand('copy'); }
      const b = e.currentTarget; b.querySelector('span').textContent = 'Copied'; b.querySelector('svg').outerHTML = icon('check'); M.pop(b);
      setTimeout(() => { b.querySelector('span').textContent = 'Copy'; b.querySelector('svg').outerHTML = icon('copy'); }, 1600);
    });
  });
}

/* ---------------- code samples ---------------- */

/** A JS string literal in single quotes, for code samples. */
export const q = (s) => `'${String(s).replace(/\\/g, '\\\\').replace(/'/g, "\\'")}'`;

/* Pretty-print builder output for the HTML tab: tidy class lists, one element per line. */
const VOID = new Set(['input', 'br', 'img', 'hr', 'meta', 'link', 'source', 'col']);
const escText = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const escAttr = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;');
const openTag = (n) => `<${n.localName}${[...n.attributes].map((a) => (a.value === '' ? ` ${a.name}` : ` ${a.name}="${escAttr(a.value)}"`)).join('')}>`;
const serialize = (n) => (n.nodeType === 3 ? escText(n.textContent) : n.nodeType === 8 ? `<!--${n.data}-->`
  : n.nodeType !== 1 ? '' : VOID.has(n.localName) ? openTag(n) : `${openTag(n)}${[...n.childNodes].map(serialize).join('')}</${n.localName}>`);
export function pretty(html) {
  const t = document.createElement('template'); t.innerHTML = html.trim();
  t.content.querySelectorAll('[class]').forEach((el) => {
    const c = el.getAttribute('class').trim().split(/\s+/).filter(Boolean).join(' ');
    c ? el.setAttribute('class', c) : el.removeAttribute('class');
  });
  const lines = [];
  const walk = (n, d) => {
    const pad = '  '.repeat(d);
    if (n.nodeType === 3) { const s = n.textContent.replace(/\s+/g, ' ').trim(); if (s) lines.push(pad + escText(s)); return; }
    if (n.nodeType === 8) { lines.push(pad + serialize(n)); return; }
    if (n.nodeType !== 1) return;
    const one = serialize(n);
    if (n.localName === 'svg' || VOID.has(n.localName) || !n.children.length || one.length <= 90) { lines.push(pad + one); return; }
    lines.push(pad + openTag(n)); n.childNodes.forEach((c) => walk(c, d + 1)); lines.push(`${pad}</${n.localName}>`);
  };
  t.content.childNodes.forEach((c) => walk(c, 0));
  return lines.join('\n');
}

/** The code tabs of an example: JS, HTML and CSS when given. `label` names the JS tab;
    `tidy` pretty-prints the HTML (the Components pages use { label: 'JS builder', tidy: true }). */
export const codeTabs = (js, html, css, { label = 'JS', tidy = false } = {}) => [
  { label, lang: 'js', code: js },
  { label: 'HTML', lang: 'html', code: tidy ? pretty(html) : html },
  ...(css ? [{ label: 'CSS', lang: 'css', code: css }] : []),
];

/* ---------------- controls ---------------- */
const controlHTML = (c) => {
  const v = c.value;
  if (c.type === 'range') return `<label class="pg-ctl"><span>${esc(c.label)}<output>${v}${c.unit || ''}</output></span><input type="range" class="gk-range" data-k="${c.key}" min="${c.min}" max="${c.max}" step="${c.step ?? 1}" value="${v}"></label>`;
  if (c.type === 'seg') return `<div class="pg-ctl"><span>${esc(c.label)}</span>${C.seg(c.key, c.options, v)}</div>`;
  if (c.type === 'switch') return `<div class="pg-ctl pg-ctl--row"><span>${esc(c.label)}</span>${C.sw(v, c.label, `data-k="${c.key}"`)}</div>`;
  if (c.type === 'select') return `<label class="pg-ctl"><span>${esc(c.label)}</span><select class="gk-input" data-k="${c.key}">${c.options.map((o) => { const [id, l] = Array.isArray(o) ? o : [o, o]; return `<option value="${esc(id)}" ${id === v ? 'selected' : ''}>${esc(l)}</option>`; }).join('')}</select></label>`;
  if (c.type === 'color') return `<label class="pg-ctl pg-ctl--row"><span>${esc(c.label)}</span><input type="color" class="gk-swatch" data-k="${c.key}" value="${v}"></label>`;
  if (c.type === 'text') return `<label class="pg-ctl"><span>${esc(c.label)}</span><input class="gk-input" data-k="${c.key}" value="${esc(v)}"></label>`;
  if (c.type === 'button') return `<button type="button" class="gk-btn gk-btn--sm ${c.primary ? 'gk-btn--primary' : ''}" data-btn="${c.key}">${c.icon ? icon(c.icon) : ''}<span>${esc(c.label)}</span></button>`;
  return '';
};

/* ---------------- page ---------------- */
const exampleHTML = (ex, i) => {
  if (ex.body !== undefined) return `<section class="gk-card pg-prose" data-rise>${ex.title ? `<h2 class="pg-h2">${esc(ex.title)}</h2>` : ''}${ex.body}</section>`;
  const st = { height: 240, pad: true, center: true, replay: true, ...(ex.stage || {}) };
  const ctls = ex.controls || [];
  const fields = ctls.filter((c) => c.type !== 'button'), buttons = ctls.filter((c) => c.type === 'button');
  return `<section class="gk-card gk-card--flush pg-ex" data-ex="${i}" data-rise>
    <div class="pg-ex__head"><div><h2>${esc(ex.title || 'Example')}</h2>${ex.desc ? `<p>${ex.desc}</p>` : ''}</div>
      ${st.replay ? `<button type="button" class="gk-btn gk-btn--sm pg-replay" data-tip="Play again">${icon('refresh')}<span>Replay</span></button>` : ''}</div>
    <div class="pg-ex__main ${ctls.length ? '' : 'gk-is-full'}">
      <div class="pg-stage ${st.center ? 'gk-is-center' : ''} ${st.pad ? 'gk-is-pad' : ''} ${st.dots === false ? '' : 'gk-is-dots'}" style="min-height:${st.height}px"></div>
      ${ctls.length ? `<div class="pg-controls">${fields.map(controlHTML).join('')}${buttons.length ? `<div class="pg-ctl__btns">${buttons.map(controlHTML).join('')}</div>` : ''}</div>` : ''}
    </div>
    ${ex.code ? codeBlock(typeof ex.code === 'function' ? ex.code(Object.fromEntries(ctls.map((c) => [c.key, c.value]))) : ex.code) : ''}
  </section>`;
};

/** The API reference card: rows of [what you call (plain text), what it does (HTML)]. */
const apiHTML = (rows) => `<section class="gk-card gk-card--flush" data-rise><div class="pg-ex__head"><div><h2>API</h2><p>What you can call and pass.</p></div></div>`
  + `<div class="gk-table-wrap"><table class="gk-table pg-api"><tbody>${rows.map(([a, b]) => `<tr><td><code>${esc(a)}</code></td><td>${b}</td></tr>`).join('')}</tbody></table></div></section>`;

export const body = (def) => `${(def.examples || []).map(exampleHTML).join('')}
  ${def.api ? apiHTML(def.api) : ''}
  ${def.notes ? `<section class="gk-card pg-prose" data-rise>${def.notes}</section>` : ''}`;

/** Draws every example of a page and returns leave(): it runs each demo's cleanup, so nothing keeps going on the next page. */
export function mount(root, def) {
  bindCode(root);
  const leaves = [];
  (def.examples || []).forEach((ex, i) => {
    const card = root.querySelector(`[data-ex="${i}"]`); if (!card) return;
    const stage = card.querySelector('.pg-stage');
    const ctl = Object.fromEntries((ex.controls || []).filter((c) => c.key).map((c) => [c.key, c.value]));
    let cleanup = null, started = false;
    const run = () => {
      started = true;
      try { cleanup?.(); } catch {}
      M.gsap.killTweensOf(stage.querySelectorAll('*'));
      stage.innerHTML = ex.html ? ex.html(ctl) : '';
      C.bindAll(stage);
      cleanup = ex.mount?.(stage, ctl) || null;
    };
    const recode = () => {
      if (typeof ex.code !== 'function') return;
      const old = card.querySelector('[data-code]'); const active = old?.querySelector('[aria-selected="true"]')?.dataset.v;
      const tmp = document.createElement('div'); tmp.innerHTML = codeBlock(ex.code(ctl)); const fresh = tmp.firstElementChild;
      old.replaceWith(fresh); bindCode(card);
      if (active && active !== '0') fresh.querySelector(`.gk-tabs [data-v="${active}"]`)?.click();
    };
    // before the card has scrolled into view there is nothing to update: the first run() draws it with the new values
    const changed = (k) => { if (!started) { recode(); return; } if (ex.update) ex.update(stage, ctl, k); else run(); recode(); };
    const panel = card.querySelector('.pg-controls');
    if (panel) {
      C.bindSeg(panel, (k, v) => { ctl[k] = v; changed(k); });
      C.bindSwitches(panel, (b, on) => { ctl[b.dataset.k] = on; changed(b.dataset.k); });
      C.bindRanges(panel); C.bindSwatches(panel); O.dropdowns(panel);
      panel.addEventListener('input', (e) => {
        const k = e.target.dataset.k; if (!k) return;
        const c = ex.controls.find((x) => x.key === k);
        ctl[k] = c.type === 'range' ? +e.target.value : e.target.value;
        if (c.type === 'range') e.target.previousElementSibling.querySelector('output').textContent = e.target.value + (c.unit || '');
        changed(k);
      });
      panel.addEventListener('click', (e) => { const b = e.target.closest('[data-btn]'); if (!b) return; M.pop(b); ex.controls.find((x) => x.key === b.dataset.btn)?.run?.(stage, ctl, b); });
    }
    card.querySelector('.pg-replay')?.addEventListener('click', (e) => { M.pop(e.currentTarget); run(); });
    // start when the card scrolls into view, so motions are seen
    const io = new IntersectionObserver((ents) => { if (ents.some((x) => x.isIntersecting)) { io.disconnect(); run(); } }, { threshold: 0.15 });
    io.observe(stage);
    leaves.push(() => { io.disconnect(); try { cleanup?.(); } catch {} cleanup = null; M.gsap.killTweensOf(stage.querySelectorAll('*')); });
  });
  return () => { leaves.forEach((f) => f()); M.reduceMotion(null); };
}

/* ---------------- helpers for page authors ---------------- */
export const people = [
  { name: 'Pim Wong', ini: 'PW', tone: 'indigo', role: 'Design lead' },
  { name: 'Arthit Boon', ini: 'AB', tone: 'teal', role: 'Engineer' },
  { name: 'Mali Chan', ini: 'MC', tone: 'rose', role: 'Product' },
  { name: 'Niran Sae', ini: 'NS', tone: 'amber', role: 'Support' },
  { name: 'Kanya Ploy', ini: 'KP', tone: 'violet', role: 'Marketing' },
  { name: 'Tawan Lee', ini: 'TL', tone: 'green', role: 'Sales' },
];
export const lorem = (n = 1) => ['Plan the week, cover the gaps and keep everyone in the loop.', 'Every number counts up, every list slides in, every highlight stretches.', 'Built from small pieces you can pick one by one.'].slice(0, n).join(' ');
export { M, C, O, icon, esc };
