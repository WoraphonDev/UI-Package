/* Wizard: a long form split into steps (cart → delivery → payment → review, or a sign-up).
   How it moves: the step panels slide sideways in the direction you travel while the box grows or
   shrinks to the new panel's height. Along the top, the line between the steps fills up to the
   current one, and a finished step's dot fills and draws its tick. With the “bar” header a single
   progress bar fills and the “Step 2 of 4” text ticks over. “Next” checks the step first: a problem
   shows a message in the panel, the field and the button give a shake, and a check that has to wait
   (a server call) shows a spinner on the button. Finishing slides in a success panel whose circle
   and tick draw themselves.
   Each panel is a labelled region; on every step change focus moves to the new heading and a live
   region says “Step 2 of 4: Delivery”. */
import * as M from '@gecko-ui-kit/motion';
import { icon } from '@gecko-ui-kit/icons';
import { esc } from '../index.js';

const { g, RM, $$ } = M;
const WORDS = {
  label: 'Progress',
  next: 'Next', back: 'Back', finish: 'Finish',
  step: (i, n) => `Step ${i} of ${n}`,
  done: 'All done', doneText: '',
  optional: 'Optional',
  completed: 'completed', locked: 'not available yet',
  busy: 'Checking…',
  invalid: 'Please check this step.',
};
let uid = 0;
const FIELDS = 'input:not([type="hidden"]):not([type="button"]):not([type="submit"]), select, textarea';

/**
 * const wz = wizard(el, {
 *   steps: [{ id, title, sub, content: '<html>' | Node, optional: false,
 *             validate: (panel, wz) => true | 'Message' | Promise<true | 'Message'> }],
 *            // no validate: the browser's own checks on the fields in the panel (required, type="email", pattern…)
 *            // a validate that sets aria-invalid="true" on a field gets that field marked, shaken and focused
 *            // (its .gk-field or [data-field] wrapper gets .gk-is-bad; editing the field clears it)
 *   start: 0,
 *   linear: true,              // the header cannot jump past steps that are not finished
 *   header: 'steps' | 'bar' | 'none',
 *   level: 3,                  // heading level of the panel titles
 *   words: { next, back, finish, step: (i, n) => …, done, doneText, optional, completed, locked, busy, invalid, label },
 *   onStep(index, wz),
 *   onFinish(values, wz)       // may return a Promise; false (or a message) keeps the last step open
 * })
 * wz.index · wz.values · wz.finished · wz.go(i) · wz.next() → Promise<boolean> · wz.back() · wz.reset()
 * wz.setBusy(on) · wz.destroy()
 */
export const wizard = (el, opts = {}) => {
  el = $$(el)[0];
  if (!el) return null;
  const o = { steps: [], start: 0, linear: true, header: 'steps', level: 3, label: '', words: null, onStep: null, onFinish: null, ...opts };
  const W = { ...WORDS, ...o.words };
  const steps = o.steps || [], n = steps.length;
  if (!n) { el.innerHTML = ''; return null; }
  const head = ['steps', 'bar', 'none'].includes(o.header) ? o.header : 'steps';
  const hl = Math.min(6, Math.max(1, +o.level || 3));
  const ac = new AbortController(), on = (t, ev, fn, x) => t.addEventListener(ev, fn, { signal: ac.signal, ...x });
  const base = `gk-wz${++uid}`;

  let cur = Math.min(n - 1, Math.max(0, +o.start || 0));
  const done = new Set(Array.from({ length: cur }, (_, i) => i));
  let finished = false, busy = false, moving = null, leaving = null;

  /* ---------- markup ---------- */
  const subOf = (s) => [head === 'steps' ? s.sub : '', s.optional ? W.optional : ''].filter(Boolean).join(' · ');
  const header = head === 'steps'
    ? `<ol class="gk-wz__steps" aria-label="${esc(o.label || W.label)}">${steps.map((s, i) => `<li class="gk-wz__step" data-i="${i}">`
      + `<button type="button" class="gk-wz__sbtn"><span class="gk-wz__dot" aria-hidden="true"><span class="gk-wz__num">${i + 1}</span><svg class="gk-wz__ck" viewBox="0 0 24 24"><path pathLength="1" d="m5.5 12.5 4.2 4.2 8.8-9.2"/></svg></span>`
      + `<span class="gk-wz__lbl"><b>${esc(s.title ?? '')}</b>${subOf(s) ? `<small>${esc(subOf(s))}</small>` : ''}</span><span class="gk-wz__sr gk-wz__st"></span></button>`
      + `${i < n - 1 ? '<span class="gk-wz__line" aria-hidden="true"><i></i></span>' : ''}</li>`).join('')}</ol>`
    : head === 'bar'
      ? `<div class="gk-wz__bar"><div class="gk-wz__meta" aria-hidden="true"><span class="gk-wz__count"></span><b class="gk-wz__name"></b></div><div class="gk-wz__track" role="progressbar" aria-label="${esc(o.label || W.label)}" aria-valuemin="0" aria-valuemax="${n}"><i class="gk-wz__fill"></i></div></div>`
      : '';
  const panel = (s, i) => `<section class="gk-wz__panel" role="region" data-i="${i}" aria-labelledby="${base}-h${i}" hidden>`
    + `<h${hl} class="gk-wz__h" id="${base}-h${i}" tabindex="-1">${esc(s.title ?? '')}</h${hl}>`
    + `${head !== 'steps' && s.sub ? `<p class="gk-wz__sub">${esc(s.sub)}</p>` : ''}<div class="gk-wz__body"></div>`
    + `<p class="gk-wz__err" id="${base}-e${i}" aria-live="polite"></p></section>`;
  const fin = `<section class="gk-wz__panel gk-wz__fin" role="region" aria-labelledby="${base}-hf" hidden>`
    + '<svg class="gk-wz__tick" viewBox="0 0 52 52" aria-hidden="true"><circle class="gk-wz__tick-c" cx="26" cy="26" r="23" pathLength="1"/><path class="gk-wz__tick-p" d="m16 27 7 7 13-15" pathLength="1"/></svg>'
    + `<h${hl} class="gk-wz__h" id="${base}-hf" tabindex="-1">${esc(W.done)}</h${hl}>${W.doneText ? `<p class="gk-wz__sub">${esc(W.doneText)}</p>` : ''}</section>`;

  const root = document.createElement('div');
  root.className = `gk-wz gk-wz--${head}`;
  root.innerHTML = `${header}<div class="gk-wz__vp">${steps.map(panel).join('')}${fin}</div>`
    + `<div class="gk-wz__foot"><button type="button" class="gk-btn gk-wz__back">${icon('chevL')}<span>${esc(W.back)}</span></button>`
    + `<button type="button" class="gk-btn gk-btn--primary gk-wz__next"><span class="gk-wz__spin" aria-hidden="true"></span><span class="gk-wz__nl"></span><span class="gk-wz__ni"></span></button></div>`
    + '<div class="gk-wz__sr" role="status"></div>';
  el.innerHTML = ''; el.append(root);
  const vp = root.querySelector('.gk-wz__vp'), foot = root.querySelector('.gk-wz__foot');
  const backBtn = root.querySelector('.gk-wz__back'), nextBtn = root.querySelector('.gk-wz__next');
  const panels = [...vp.querySelectorAll('.gk-wz__panel:not(.gk-wz__fin)')], finEl = vp.querySelector('.gk-wz__fin');
  const items = [...root.querySelectorAll('.gk-wz__step')];
  steps.forEach((s, i) => {
    const body = panels[i].querySelector('.gk-wz__body');
    if (s.content instanceof Node) body.append(s.content); else if (s.content != null) body.innerHTML = String(s.content);
  });
  const say = (t) => { root.querySelector('.gk-wz__sr[role="status"]').textContent = t; };

  /* ---------- values: every named field in the panels ---------- */
  const values = () => {
    const v = {}, many = {};
    panels.forEach((p) => p.querySelectorAll('input[name][type="checkbox"]').forEach((f) => { many[f.name] = (many[f.name] || 0) + 1; }));
    panels.forEach((p) => {
      p.querySelectorAll('[name]').forEach((f) => {
        if (!('value' in f) || f.disabled || f.type === 'button' || f.type === 'submit') return;
        const k = f.name;
        if (f.type === 'checkbox') { if (many[k] > 1) { v[k] ||= []; if (f.checked) v[k].push(f.value); } else v[k] = f.checked; }
        else if (f.type === 'radio') { if (f.checked) v[k] = f.value; else if (!(k in v)) v[k] = null; }
        else if (f.tagName === 'SELECT' && f.multiple) v[k] = [...f.selectedOptions].map((x) => x.value);
        else if (f.type === 'file') v[k] = f.files;
        else v[k] = f.value;
      });
      // the library's own switches and checkboxes: <button role="switch" data-name="news">
      p.querySelectorAll('[data-name][aria-checked]').forEach((b) => { v[b.dataset.name] = b.getAttribute('aria-checked') === 'true'; });
    });
    return v;
  };

  /* ---------- checking a step ---------- */
  const fieldsOf = (p) => [...p.querySelectorAll(FIELDS)].filter((f) => !f.disabled);
  /** The step's answer: true, or a message. Waits (with the spinner) when validate returns a Promise. */
  const check = async (i) => {
    const s = steps[i], p = panels[i];
    let r;
    try {
      if (typeof s.validate === 'function') r = s.validate(p, api);
      else { const bad = fieldsOf(p).find((f) => f.willValidate && !f.checkValidity()); r = bad ? (bad.setAttribute('aria-invalid', 'true'), bad.validationMessage || W.invalid) : true; }
      if (r && typeof r.then === 'function') { setBusy(true); try { r = await r; } finally { setBusy(false); } }
    } catch (e) { r = e?.message || W.invalid; }
    if (r === false) return W.invalid;
    return typeof r === 'string' && r ? r : true;
  };
  const shake = (t) => { if (t && !RM()) g.fromTo(t, { x: 0 }, { keyframes: { x: [0, -7, 6, -4, 2, 0] }, duration: 0.42, ease: 'power2.out', clearProps: 'transform' }); };
  const fail = (i, msg) => {
    const p = panels[i], err = p.querySelector('.gk-wz__err');
    const had = !!err.textContent;
    err.innerHTML = `${icon('alert')}<span>${esc(msg)}</span>`;
    if (!had && !RM()) g.fromTo(err, { opacity: 0, y: -4 }, { opacity: 1, y: 0, duration: 0.3, ease: 'power3.out', clearProps: 'transform,opacity' });
    const f = p.querySelector('[aria-invalid="true"]');
    if (f) {
      const wrap = f.closest('.gk-field, [data-field]');
      wrap?.classList.add('gk-is-bad');
      const ids = (f.getAttribute('aria-describedby') || '').split(' ').filter(Boolean);
      if (!ids.includes(err.id)) f.setAttribute('aria-describedby', [...ids, err.id].join(' '));
      shake(wrap || f);
      // a <select> upgraded into a dropdown is hidden: focus its button instead
      (f.__dd?.button ?? (f.getAttribute('aria-hidden') === 'true' && f.nextElementSibling?.matches('button') ? f.nextElementSibling : f)).focus({ preventScroll: true });
    } else if (had) shake(err);
    shake(nextBtn);
  };
  const clearBad = (f) => {
    const p = f.closest('.gk-wz__panel'); if (!p || p === finEl) return;
    const err = p.querySelector('.gk-wz__err');
    // a radio group is fixed as a whole: picking any option clears the one that was marked
    const group = f.type === 'radio' && f.name ? [...p.querySelectorAll('input[type="radio"]')].filter((x) => x.name === f.name) : [f];
    group.forEach((x) => {
      if (x.getAttribute('aria-invalid') === 'true') x.removeAttribute('aria-invalid');
      x.closest('.gk-field, [data-field]')?.classList.remove('gk-is-bad');
      const ids = (x.getAttribute('aria-describedby') || '').split(' ').filter((id) => id && id !== err.id);
      if (ids.length) x.setAttribute('aria-describedby', ids.join(' ')); else x.removeAttribute('aria-describedby');
    });
    if (!p.querySelector('[aria-invalid="true"]')) err.textContent = '';
  };
  const clearAll = (p) => {
    p.querySelectorAll('[aria-invalid="true"]').forEach(clearBad);
    p.querySelector('.gk-wz__err') && (p.querySelector('.gk-wz__err').textContent = '');
  };

  /* ---------- painting the header and the buttons ---------- */
  const reachable = (k) => {
    if (!o.linear || k <= cur) return true;
    for (let j = 0; j < k; j++) if (j !== cur && !done.has(j) && !steps[j].optional) return false;
    return true;
  };
  const paintHead = (dir = 0) => {
    if (head === 'steps') {
      items.forEach((li, k) => {
        const isDone = finished || (done.has(k) && k !== cur), now = !finished && k === cur, was = li.classList.contains('gk-is-done');
        const locked = !finished && !reachable(k);
        li.classList.toggle('gk-is-done', isDone); li.classList.toggle('gk-is-now', now); li.classList.toggle('gk-is-locked', locked);
        const b = li.querySelector('.gk-wz__sbtn');
        if (now) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current');
        if (locked || finished) b.setAttribute('aria-disabled', 'true'); else b.removeAttribute('aria-disabled');
        li.querySelector('.gk-wz__st').textContent = isDone ? `, ${W.completed}` : locked ? `, ${W.locked}` : '';
        if (isDone && !was && dir && !RM()) {
          g.fromTo(li.querySelector('.gk-wz__dot'), { scale: 0.6 }, { scale: 1, duration: 0.55, ease: 'back.out(3)', delay: 0.05, clearProps: 'transform' });
          g.fromTo(li.querySelector('.gk-wz__ck path'), { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.38, delay: 0.14, ease: 'power2.out', clearProps: 'strokeDashoffset' });
        } else if (now && dir && !RM()) g.fromTo(li.querySelector('.gk-wz__dot'), { scale: 0.82 }, { scale: 1, duration: 0.5, ease: 'back.out(3)', clearProps: 'transform' });
        const line = li.querySelector('.gk-wz__line i');
        if (line) {
          const to = finished || k < cur ? 1 : 0;
          if (RM() || !dir) g.set(line, { scaleX: to }); else g.to(line, { scaleX: to, duration: 0.55, ease: 'power3.inOut', overwrite: true });
        }
      });
    } else if (head === 'bar') {
      const track = root.querySelector('.gk-wz__track'), fill = root.querySelector('.gk-wz__fill'), meta = root.querySelector('.gk-wz__meta');
      const f = finished ? 1 : (cur + 1) / n;
      root.querySelector('.gk-wz__count').textContent = finished ? W.done : W.step(cur + 1, n);
      root.querySelector('.gk-wz__name').textContent = finished ? '' : steps[cur].title ?? '';
      track.setAttribute('aria-valuenow', finished ? n : cur + 1);
      track.setAttribute('aria-valuetext', finished ? W.done : `${W.step(cur + 1, n)}: ${steps[cur].title ?? ''}`);
      if (RM() || !dir) g.set(fill, { scaleX: f });
      else {
        g.to(fill, { scaleX: f, duration: 0.6, ease: 'power3.inOut', overwrite: true });
        g.fromTo(meta, { y: 8 * dir, opacity: 0 }, { y: 0, opacity: 1, duration: 0.4, ease: 'back.out(1.8)', clearProps: 'transform,opacity' });
      }
    }
  };
  const paintFoot = () => {
    backBtn.disabled = cur === 0;
    const last = cur === n - 1;
    nextBtn.querySelector('.gk-wz__nl').textContent = last ? W.finish : W.next;
    nextBtn.querySelector('.gk-wz__ni').innerHTML = icon(last ? 'check' : 'chevR');
  };

  /* ---------- moving between panels ---------- */
  const endMove = () => {
    moving?.kill(); moving = null;
    if (leaving) { leaving.hidden = true; leaving.classList.remove('gk-is-leaving'); g.set(leaving, { clearProps: 'transform,opacity' }); leaving = null; }
    vp.classList.remove('gk-is-moving');
    g.set(vp, { clearProps: 'height' });
    [...panels, finEl].forEach((p) => { if (!p.hidden) g.set(p, { clearProps: 'transform,opacity' }); });
  };
  const slide = (from, into, dir) => {
    endMove();
    if (from === into) { into.hidden = false; return; }
    const h0 = vp.offsetHeight;
    into.hidden = false;
    if (RM() || !from) { if (from) from.hidden = true; return; }
    from.classList.add('gk-is-leaving');
    leaving = from;
    const h1 = into.offsetHeight;
    vp.classList.add('gk-is-moving');
    moving = g.timeline({ onComplete: endMove })
      .to(from, { xPercent: -dir * 28, opacity: 0, duration: 0.3, ease: 'power2.in' }, 0)
      .fromTo(into, { xPercent: dir * 28, opacity: 0 }, { xPercent: 0, opacity: 1, duration: 0.52, ease: 'power3.out' }, 0.1)
      .fromTo(vp, { height: h0 }, { height: h1, duration: 0.5, ease: 'power3.inOut' }, 0);
  };
  const shown = () => (finished ? finEl : panels[cur]);
  /** Focus a panel's heading without letting the browser scroll the sliding box; bring it into view if it is off screen. */
  const focusHead = (p) => {
    const h = p.querySelector('.gk-wz__h');
    h.focus({ preventScroll: true });
    const r = root.getBoundingClientRect();
    if (r.top < 0 || r.top > innerHeight - 80) root.scrollIntoView({ block: 'start', behavior: RM() ? 'auto' : 'smooth' });
  };
  /** Show step `to`. focus: move focus to its heading (default: when focus is already inside). */
  const show = (to, { focus } = {}) => {
    to = Math.min(n - 1, Math.max(0, to));
    const wasFinished = finished;
    if (to === cur && !wasFinished) return;
    const from = shown(), dir = wasFinished ? -1 : to > cur ? 1 : -1;
    const f = focus ?? root.contains(document.activeElement);
    if (wasFinished) { finished = false; showFoot(); }
    cur = to;
    slide(from, panels[cur], dir);
    paintHead(dir); paintFoot();
    if (f) focusHead(panels[cur]);
    say(`${W.step(cur + 1, n)}: ${steps[cur].title ?? ''}`);
    o.onStep?.(cur, api);
  };
  const hideFoot = () => {
    if (RM()) { foot.hidden = true; return; }
    g.to(foot, { opacity: 0, y: 8, duration: 0.25, ease: 'power2.in', onComplete: () => { foot.hidden = true; g.set(foot, { clearProps: 'transform,opacity' }); } });
  };
  const showFoot = () => {
    g.killTweensOf(foot); foot.hidden = false;
    if (!RM()) g.fromTo(foot, { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: 0.35, ease: 'power3.out', clearProps: 'transform,opacity' });
  };
  const showDone = () => {
    const from = panels[cur];
    finished = true;
    slide(from, finEl, 1);
    paintHead(1);
    hideFoot();
    focusHead(finEl);
    say(W.done);
    if (!RM()) {
      const svg = finEl.querySelector('.gk-wz__tick');
      g.fromTo(svg, { scale: 0.6, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.5, delay: 0.2, ease: 'back.out(2)', clearProps: 'transform,opacity' });
      g.fromTo(svg.querySelector('.gk-wz__tick-c'), { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.6, delay: 0.25, ease: 'power2.inOut', clearProps: 'strokeDashoffset' });
      g.fromTo(svg.querySelector('.gk-wz__tick-p'), { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.35, delay: 0.75, ease: 'power2.out', clearProps: 'strokeDashoffset' });
      g.fromTo(finEl.querySelectorAll('.gk-wz__h, .gk-wz__sub'), { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: 0.45, delay: 0.45, stagger: 0.07, ease: 'power3.out', clearProps: 'transform,opacity' });
    }
  };

  const setBusy = (b) => {
    busy = !!b;
    nextBtn.classList.toggle('gk-is-busy', busy);
    nextBtn.setAttribute('aria-busy', String(busy));
    root.classList.toggle('gk-is-busy', busy);
    if (busy) say(W.busy);
  };
  const finish = async (focus) => {
    // with linear: false, steps you skipped are checked now; the first one with a problem opens
    for (let k = 0; k < n; k++) {
      if (k === cur || done.has(k) || steps[k].optional) continue;
      const r = await check(k);
      if (r === true) { done.add(k); continue; }
      show(k, { focus }); fail(k, r);
      return false;
    }
    let r = true;
    if (o.onFinish) {
      setBusy(true);
      try { r = await o.onFinish(values(), api); } catch (e) { r = e?.message || W.invalid; } finally { setBusy(false); }
    }
    if (r === false) return false;
    if (typeof r === 'string' && r) { fail(cur, r); return false; }
    showDone();
    o.onStep?.(n, api);
    return true;
  };
  const next = async (focus) => {
    if (busy || finished) return false;
    const at = cur;
    const r = await check(at);
    if (r !== true) { if (cur === at && !finished) fail(at, r); return false; }
    clearAll(panels[at]);
    done.add(at);
    if (at < n - 1) { show(at + 1, { focus }); return true; }
    return finish(focus);
  };
  const jump = async (k) => {
    if (busy || finished || k === cur) return;
    if (k < cur || !o.linear) { show(k, { focus: true }); return; }
    if (!reachable(k)) { shake(items[k]?.querySelector('.gk-wz__sbtn')); return; }
    const at = cur, r = await check(at);
    if (r !== true) { fail(at, r); return; }
    clearAll(panels[at]); done.add(at);
    show(k, { focus: true });
  };

  /* ---------- input ---------- */
  on(root, 'click', (ev) => {
    const t = ev.target;
    if (t.closest('.gk-wz__next')) { if (!busy) next(true); return; }
    if (t.closest('.gk-wz__back')) { if (!busy && cur > 0) show(cur - 1, { focus: true }); return; }
    const sb = t.closest('.gk-wz__sbtn');
    if (sb) jump(+sb.closest('.gk-wz__step').dataset.i);
  });
  on(root, 'keydown', (ev) => {
    if (ev.key !== 'Enter' || ev.isComposing || ev.defaultPrevented) return;
    const f = ev.target;
    if (!f.matches?.('input') || /^(checkbox|radio|button|submit|reset|file|range|color)$/.test(f.type)) return;
    if (!f.closest('.gk-wz__panel') || f.closest('.gk-wz__fin')) return;
    ev.preventDefault();
    if (!busy) next(true);
  });
  const edited = (ev) => { const f = ev.target; if (f.matches?.(FIELDS) || f.matches?.('[aria-invalid]')) clearBad(f); };
  on(root, 'input', edited);
  on(root, 'change', edited);

  const api = {
    el: root, opts: o,
    /** The step on show (counted from 0); steps.length once finished. */
    get index() { return finished ? n : cur; },
    get finished() { return finished; },
    /** Every named field in the panels: { name: value }. Checkboxes give true/false (or a list when several share a name). */
    get values() { return values(); },
    /** Show a step without checking the one you are on. */
    go(i) { show(+i || 0); return api; },
    /** Check this step and move on (or finish). Resolves to true when it moved. */
    next: () => next(root.contains(document.activeElement)),
    back() { if (!busy && !finished && cur > 0) show(cur - 1); return api; },
    /** Back to the first step with the fields as they started. */
    reset() {
      endMove();
      panels.forEach((p) => {
        p.querySelectorAll('form').forEach((f) => f.reset());
        p.querySelectorAll('input, textarea').forEach((f) => { if (f.type === 'checkbox' || f.type === 'radio') f.checked = f.defaultChecked; else if (f.type !== 'file') f.value = f.defaultValue; });
        p.querySelectorAll('option').forEach((x) => { x.selected = x.defaultSelected; });
        p.querySelectorAll('select').forEach((x) => x.__dd?.sync?.());
        clearAll(p);
      });
      done.clear();
      if (cur === 0 && !finished) { paintHead(0); paintFoot(); return api; }
      show(0);
      return api;
    },
    setBusy(b) { setBusy(b); return api; },
    destroy() {
      ac.abort();
      moving?.kill();
      g.killTweensOf([root, vp, foot, ...root.querySelectorAll('*')]);
      el.innerHTML = '';
    },
  };

  panels[cur].hidden = false;
  paintHead(0); paintFoot();
  return api;
};
