/* Helpers and data the Components pages share. The pages themselves live one file per Components
   section of nav.js (buttons.js, forms.js, pickers.js, data.js, progress.js, market.js), each with
   the helpers and data only its own pages use. See kit.js for the page definition format.
   Every example shows code tabs: "JS builder" (the call), "HTML" (what the call returns, so the
   markup can be copied into projects that don't use the builders) and "CSS" when the example
   needs a few extra lines of style. The code follows every control. */
import { M, O, esc, q, codeTabs } from '../../kit.js';

/** Any value as a JS literal (strings, numbers, nested arrays). */
export const lit = (v) => (Array.isArray(v) ? `[${v.map(lit).join(', ')}]` : typeof v === 'string' ? q(v) : String(v));

/** { a: 1, b: 'x' } as a JS literal, leaving out empty / false values. '' when nothing is left. */
export const obj = (o) => {
  const parts = Object.entries(o).filter(([, v]) => v !== '' && v !== false && v !== undefined && v !== null).map(([k, v]) => `${k}: ${lit(v)}`);
  return parts.length ? `{ ${parts.join(', ')} }` : '';
};
export const arg = (o) => (obj(o) ? ', ' + obj(o) : '');

/* booking timeline page data: dates are relative to today so the demo always looks current */
export const tlFmt = (d, time) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}${time ? `T${time}` : ''}`;
export const tlDay = (k, time) => { const d = new Date(); d.setDate(d.getDate() + k); return tlFmt(d, time); };

/* Photo upload demo: sample pictures drawn on a canvas, and a pretend upload */
export const PU_SKIES = [['#ffb38a', '#ff6f91', '#845ec2'], ['#9ad0ec', '#5b8def', '#1f3a93'], ['#ffe29a', '#ffa45c', '#e8505b'], ['#b8f2e6', '#5fb49c', '#2a6f62'], ['#d4c1ec', '#9f7aea', '#4c3d8f'], ['#fde2e4', '#f4978e', '#c45b5b']];
export const puArt = (seed, w = 640, h = 640) => {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d');
  let r = seed * 9301 + 49297; const rnd = () => ((r = (r * 9301 + 49297) % 233280) / 233280);
  const [a, b, d] = PU_SKIES[seed % PU_SKIES.length];
  const sky = x.createLinearGradient(0, 0, 0, h); sky.addColorStop(0, a); sky.addColorStop(0.65, b); x.fillStyle = sky; x.fillRect(0, 0, w, h);
  x.fillStyle = 'rgba(255,255,255,.85)'; x.beginPath(); x.arc(w * (0.2 + rnd() * 0.6), h * (0.22 + rnd() * 0.2), w * (0.07 + rnd() * 0.05), 0, 7); x.fill();
  [0.55, 0.68, 0.8].forEach((y0, i) => {                     // three rows of hills, darker towards the front
    x.fillStyle = d; x.globalAlpha = 0.35 + i * 0.3; x.beginPath(); x.moveTo(0, h);
    const k = 2 + Math.floor(rnd() * 3), ph = rnd() * 6;
    for (let px = 0; px <= w; px += 8) x.lineTo(px, h * y0 + Math.sin(px / w * Math.PI * k + ph) * h * 0.05);
    x.lineTo(w, h); x.fill();
  });
  x.globalAlpha = 1; return c;
};

/** The two (or three) code tabs every example uses. */
export const tabsOf = (js, html, css) => codeTabs(js, html, css, { label: 'JS builder', tidy: true });

/** Call fn(value, el) when a control's value changes. The listener sits on the control itself,
    so it runs after the library's own handler (bindAll) has updated aria-pressed / aria-checked. */
export const watch = (els, read, fn) => M.$$(els).forEach((el) => {
  let last = read(el);
  el.addEventListener('click', (e) => { const v = read(el); if (v === last) return; last = v; fn(v, el, e); });
});
export const pressed = (el) => el.querySelector('[aria-pressed="true"]')?.dataset.v;
export const labelOf = (opts, id) => (opts.find((o) => o[0] === id) || [])[1] ?? id;
export const say = (text, opts) => O.toast(esc(text), opts);
export const TEAMS = [['design', 'Design'], ['eng', 'Engineering'], ['support', 'Support']];
export const loadTone = (f) => (f > 0.9 ? 'bad' : f > 0.75 ? 'warn' : 'good');

/** An option object as a JS literal for the code tabs. */
export const rcLit = (x) => `{ ${Object.entries(x).map(([k, v]) => `${k}: ${typeof v === 'string' ? q(v) : v}`).join(', ')} }`;
