/* Saved search: "tell me when something new matches this search".
   - At first it is a small button with a bell: "Save search".
   - Tapped, the button itself grows into a panel (its surface stretches to the new size while the words cross-fade):
     the filters being saved as chips, how often to hear about new listings (Instant · Daily · Weekly, a segmented
     control) and a name, prefilled from the filters.
   - Save waits for onSave (it may return a promise), then the panel shrinks back into the button, which is now
     filled in: "Alert on · Daily", and the bell gives a little ring. A count of new matches can sit on it.
   - Tapping it again opens the panel to change how often, or "Turn off" (onRemove), which shrinks it back to
     "Save search".
   Escape or Cancel closes the panel without saving. With reduced motion it opens and closes without the stretch. */
import * as M from '@gecko-ui-kit/motion';
import { g, RM, $$, localized } from '@gecko-ui-kit/motion';
import { icon } from '@gecko-ui-kit/icons';
import { esc, seg, bindSeg } from './core.js';
import { runBusy } from './busybtn.js';
import { liveLine, takeOver, own } from './util.js';

const WORDS = localized('savedSearch', {
  save: 'Save search',
  on: (freq) => `Alert on · ${freq}`,
  newCount: (n) => `${n} new`,
  title: 'Get alerts for this search',
  edit: 'Your alert',
  filters: 'Filters',
  often: 'How often',
  frequencies: { instant: 'Instant', daily: 'Daily', weekly: 'Weekly' },
  name: 'Name',
  cancel: 'Cancel',
  confirm: 'Save alert',
  change: 'Save changes',
  saving: 'Saving…',
  saved: 'Saved',
  off: 'Turn off',
  offing: 'Turning off…',
  savedSay: (freq) => `Alert saved, ${freq}`,
  offSay: 'Alert turned off',
  failed: 'That did not go through. Try again.',
  close: 'Close',
});

let uid = 0;

/**
 * const ss = savedSearch(el, {
 *   filters: ['Scooter', 'Chiang Mai', '฿200–800'],   // what is being saved, shown as chips
 *   name: '',                    // the name to suggest (default: the filters joined with " · ")
 *   value: null,                 // null = not saved yet · { frequency: 'daily', name } = an alert is on
 *   frequencies: ['instant', 'daily', 'weekly'],   // which to offer (their words come from words.frequencies)
 *   frequency: 'daily',          // the one picked first
 *   newCount: 0,                 // new matches since last time, shown on the button when the alert is on
 *   words: { … see WORDS },
 *   onSave({ frequency, name }, ss) → Promise | false, onRemove(ss) → Promise | false,
 *   onChange(value, ss), onOpen(ss), onClose(ss)
 * })
 * ss.value · ss.open · ss.show() · ss.hide() · ss.set(value) · ss.update(opts) · ss.el · ss.destroy()
 */
export const savedSearch = (el, opts = {}) => {
  el = $$(el)[0];
  if (!el) return null;
  takeOver(el);
  let o = { filters: [], name: '', value: null, frequencies: ['instant', 'daily', 'weekly'], frequency: 'daily', newCount: 0, words: null,
    onSave: null, onRemove: null, onChange: null, onOpen: null, onClose: null, ...opts };
  let W = { ...WORDS, ...o.words, frequencies: { ...WORDS.frequencies, ...o.words?.frequencies } };
  let value = o.value ? { ...o.value } : null, open = false, busy = false, dead = false, picked = value?.frequency || o.frequency;
  const id = `gk-svs-${++uid}`;

  const root = document.createElement('div');
  root.className = 'gk-svs';
  root.innerHTML = '<div class="gk-svs__box"></div>';
  el.innerHTML = ''; el.append(root);
  const box = root.firstElementChild;
  const say = liveLine(root);
  const freqName = (f) => W.frequencies[f] ?? f;
  const defName = () => o.name || (o.filters || []).join(' · ');

  const pillHTML = () => {
    const on = !!value;
    return `<button type="button" class="gk-svs__pill${on ? ' gk-is-on' : ''}" aria-expanded="false" aria-controls="${id}">`
      + `<span class="gk-svs__bell">${icon('bell')}</span><span>${esc(on ? W.on(freqName(value.frequency)) : W.save)}</span>`
      + (on && o.newCount > 0 ? `<span class="gk-svs__new">${esc(W.newCount(o.newCount))}</span>` : '')
      + '</button>';
  };
  const panelHTML = () => {
    const freqs = (o.frequencies || []).map((f) => [f, freqName(f)]);
    if (!freqs.some(([f]) => f === picked)) picked = freqs[0]?.[0];
    return `<div class="gk-svs__panel" id="${id}" role="group" aria-labelledby="${id}-t">`
      + `<div class="gk-svs__top"><span class="gk-svs__bell">${icon('bell')}</span><b id="${id}-t">${esc(value ? W.edit : W.title)}</b>`
      + `<button type="button" class="gk-iconbtn gk-iconbtn--sm gk-svs__close" aria-label="${esc(W.close)}">${icon('close')}</button></div>`
      + ((o.filters || []).length ? `<ul class="gk-svs__chips" aria-label="${esc(W.filters)}">${o.filters.map((f) => `<li>${esc(f)}</li>`).join('')}</ul>` : '')
      + (freqs.length > 1 ? `<div class="gk-svs__row"><span class="gk-svs__lab" id="${id}-o">${esc(W.often)}</span>${seg(`${id}-f`, freqs, picked)}</div>` : '')
      + `<label class="gk-svs__row"><span class="gk-svs__lab">${esc(W.name)}</span><input class="gk-input gk-svs__name" value="${esc(value?.name ?? defName())}" maxlength="80"></label>`
      + '<div class="gk-svs__acts">'
      + (value ? `<button type="button" class="gk-btn gk-btn--ghost gk-svs__off"><span class="gk-mkb__face"><span>${esc(W.off)}</span></span></button>` : '')
      + `<span class="gk-svs__gap"></span><button type="button" class="gk-btn gk-btn--ghost gk-svs__cancel">${esc(W.cancel)}</button>`
      + `<button type="button" class="gk-btn gk-btn--primary gk-svs__ok"><span class="gk-mkb__face"><span>${esc(value ? W.change : W.confirm)}</span></span></button>`
      + '</div></div>';
  };

  /** swap the inside of the box; the box's own size stretches from the old to the new one */
  const morph = (html, animate, after) => {
    const r0 = box.getBoundingClientRect();
    const hadFocus = box.contains(document.activeElement);
    [...box.children].forEach((c) => g.killTweensOf(c));
    g.killTweensOf(box);
    box.innerHTML = html;
    if (hadFocus) box.querySelector(open ? '.gk-svs__name' : '.gk-svs__pill')?.focus({ preventScroll: true });   // a redraw keeps the focus inside
    root.append(say.el);
    const seg0 = box.querySelector('.gk-seg');
    if (seg0) {
      seg0.setAttribute('aria-labelledby', `${id}-o`);
      bindSeg(seg0, (_, v) => { picked = v; });
    }
    box.classList.toggle('gk-is-open', open);
    if (animate && !RM() && r0.width) {
      const r1 = box.getBoundingClientRect();
      g.fromTo(box, { width: r0.width, height: r0.height }, { width: r1.width, height: r1.height, duration: 0.5, ease: open ? 'back.out(1.1)' : 'power3.inOut', clearProps: 'width,height', onComplete: after });
      g.fromTo(box.firstElementChild, { opacity: 0 }, { opacity: 1, duration: 0.3, delay: open ? 0.14 : 0.08, ease: 'power1.out', clearProps: 'opacity' });
      if (open) g.from(box.querySelectorAll('.gk-svs__chips li, .gk-svs__row, .gk-svs__acts'), { y: 8, opacity: 0, duration: 0.35, stagger: 0.05, delay: 0.12, ease: 'power3.out', clearProps: 'all' });
    } else after?.();
  };
  const ring = () => M.wiggle(box.querySelector('.gk-svs__bell svg'));
  const draw = (animate = false, { ringBell = false, focus = false } = {}) => {
    morph(open ? panelHTML() : pillHTML(), animate, () => { if (ringBell) ring(); });
    if (focus) (open ? box.querySelector('.gk-svs__name') : box.querySelector('.gk-svs__pill'))?.focus({ preventScroll: true });
  };
  const show = () => { if (open || dead) return; open = true; picked = value?.frequency || picked || o.frequency; draw(true, { focus: true }); o.onOpen?.(api); };
  const hide = (focus = true) => { if (!open || dead) return; open = false; draw(true, { focus }); o.onClose?.(api); };

  root.addEventListener('click', async (e) => {
    const b = e.target.closest('button');
    if (!b || busy) return;
    if (b.classList.contains('gk-svs__pill')) { show(); return; }
    if (b.classList.contains('gk-svs__close') || b.classList.contains('gk-svs__cancel')) { hide(); return; }
    if (b.classList.contains('gk-svs__ok')) {
      const next = { frequency: picked, name: box.querySelector('.gk-svs__name')?.value.trim() || defName() };
      busy = true;
      const ok = await runBusy(b, () => (o.onSave ? o.onSave(next, api) : true), { busy: W.saving, done: W.saved });
      busy = false;
      if (dead) return;
      if (!ok) { say(W.failed); return; }
      value = next;
      say(W.savedSay(freqName(next.frequency)));
      o.onChange?.({ ...value }, api);
      setTimeout(() => { if (dead) return; open = false; draw(true, { ringBell: true, focus: true }); o.onClose?.(api); }, RM() ? 0 : 450);
      return;
    }
    if (b.classList.contains('gk-svs__off')) {
      busy = true;
      const ok = await runBusy(b, () => (o.onRemove ? o.onRemove(api) : true), { busy: W.offing, done: W.offSay });
      busy = false;
      if (dead) return;
      if (!ok) { say(W.failed); return; }
      value = null;
      say(W.offSay);
      o.onChange?.(null, api);
      setTimeout(() => { if (dead) return; open = false; draw(true, { focus: true }); o.onClose?.(api); }, RM() ? 0 : 350);
    }
  });
  root.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && open) { e.stopPropagation(); hide(); }
    if (e.key === 'Enter' && e.target.classList?.contains('gk-svs__name')) { e.preventDefault(); box.querySelector('.gk-svs__ok')?.click(); }
  });

  const api = {
    get el() { return root; },
    get value() { return value ? { ...value } : null; },
    get open() { return open; },
    show() { show(); return api; },
    hide() { hide(false); return api; },
    set(v, { animate = true } = {}) {
      const was = JSON.stringify(value);
      value = v ? { ...v } : null;
      if (JSON.stringify(value) === was) return api;
      if (value?.frequency) picked = value.frequency;
      draw(animate, { ringBell: !!value && animate });
      return api;
    },
    update(next = {}) {
      const v = 'value' in next ? next.value : undefined;
      o = { ...o, ...next };
      W = { ...WORDS, ...o.words, frequencies: { ...WORDS.frequencies, ...o.words?.frequencies } };
      if (v !== undefined) { value = v ? { ...v } : null; if (value?.frequency) picked = value.frequency; }
      if (!open && 'newCount' in next && next.newCount > 0) { draw(false); const n = box.querySelector('.gk-svs__new'); if (n && !RM()) g.from(n, { scale: 0.4, opacity: 0, duration: 0.45, ease: 'back.out(2.5)', clearProps: 'all' }); ring(); return api; }
      draw(false);
      return api;
    },
    destroy() {
      dead = true;
      [root, ...root.querySelectorAll('*')].forEach((x) => g.killTweensOf(x));
      el.innerHTML = '';
    },
  };
  draw(false);
  return own(el, api);
};
