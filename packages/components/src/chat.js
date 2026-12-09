/* Chat: a conversation with bubbles on the left (them) and the right (you), the box to write in at the bottom.
   Messages in a row from the same person hug together and only the last one shows their avatar. A new message
   pops out of its tail corner; yours goes out "Sending…" with a small clock, then a tick draws itself when your
   onSend() promise settles, and a second tick turns blue-ish when it is read. If sending fails the bubble gets a
   red edge and "Not sent · Retry". The list follows new messages when you are at the bottom; if you scrolled up
   to read, a "New messages" pill pops up instead. The box grows as you write (Enter sends, Shift + Enter adds a
   line) and the send button lifts when there is something to send. typing(names) shows the bouncing dots.
   The list is a role="log", so screen readers hear new messages. With reduced motion nothing pops or slides. */
import * as M from '@gecko-ui-kit/motion';
import { g, RM, $$, localized } from '@gecko-ui-kit/motion';
import { icon } from '@gecko-ui-kit/icons';
import { esc, av } from './core.js';
import { typing as typingDots } from './typing.js';
import { uid, takeOver, own } from './util.js';

const WORDS = localized('chat', {
  log: 'Messages', placeholder: 'Write a message…', send: 'Send', newer: 'New messages',
  sending: 'Sending…', sent: 'Sent', read: 'Read', failed: 'Not sent', retry: 'Retry', you: 'You',
});
const TICK = '<svg viewBox="0 0 26 24" aria-hidden="true" focusable="false"><path class="gk-chat__t1" d="m2 12.5 4.5 4.5L16 7.5" pathLength="1"/><path class="gk-chat__t2" d="m10 15.5 1.5 1.5L21 7.5" pathLength="1"/></svg>';

/**
 * const c = chat(el, {
 *   me: 'me',                                     // your id
 *   people: { pim: { name: 'Pim', tone: 'rose' } }, // or an array with id
 *   messages: [{ id, from, text, time, status }],   // status (yours): 'sending' | 'sent' | 'read' | 'failed'
 *   onSend: async (text) => {},                     // return a promise; it may resolve to { id, time }; throw = failed
 *   composer: true,                                 // the box to write in
 *   avatars: true,
 *   time: (date) => '10:24',                        // how times are written
 *   words: { log, placeholder, send, newer, sending, sent, read, failed, retry, you },
 * })
 * c.add(message) · c.set(messages) · c.setItems(messages) · c.status(id, status) · c.typing(names | false) · c.send(text)
 * c.messages · c.scrollToEnd() · c.focus() · c.el · c.destroy()
 */
export const chat = (el, opts = {}) => {
  el = $$(el)[0];
  if (!el) return null;
  takeOver(el);
  const o = { me: 'me', people: {}, messages: [], onSend: null, composer: true, avatars: true, time: null, words: null, ...opts };
  const W = { ...WORDS, ...o.words };
  const people = Array.isArray(o.people) ? Object.fromEntries(o.people.map((p) => [p.id, p])) : { ...o.people };
  const fmt = o.time || ((d) => d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
  let msgs = [], dead = false;

  el.innerHTML = `<div class="gk-chat${o.avatars ? '' : ' gk-chat--plain'}"><div class="gk-chat__scroll"><ol class="gk-chat__log" role="log" aria-live="polite" aria-label="${esc(W.log)}"></ol>`
    + `<div class="gk-chat__typing"></div></div>`
    + `<button type="button" class="gk-chat__jump" hidden>${icon('down')}<span>${esc(W.newer)}</span></button>`
    + (o.composer ? `<form class="gk-chat__compose"><textarea class="gk-chat__input" rows="1" placeholder="${esc(W.placeholder)}" aria-label="${esc(W.placeholder)}"></textarea>`
      + `<button type="submit" class="gk-chat__send" aria-label="${esc(W.send)}" disabled>${icon('send')}</button></form>` : '') + '</div>';
  const root = el.firstElementChild, scroller = root.querySelector('.gk-chat__scroll'), log = root.querySelector('.gk-chat__log');
  const jump = root.querySelector('.gk-chat__jump'), form = root.querySelector('form'), ta = root.querySelector('textarea'), sendBtn = root.querySelector('.gk-chat__send');
  const dots = typingDots(root.querySelector('.gk-chat__typing'), { names: [] });

  const atEnd = () => scroller.scrollHeight - scroller.scrollTop - scroller.clientHeight < 80;
  const toEnd = (smooth = true) => {
    jump.hidden = true;
    if (smooth && !RM()) g.to(scroller, { scrollTop: scroller.scrollHeight - scroller.clientHeight, duration: 0.5, ease: 'power3.out', overwrite: true });
    else scroller.scrollTop = scroller.scrollHeight;
  };
  const showJump = () => {
    if (!jump.hidden) return;
    jump.hidden = false;
    if (!RM()) g.fromTo(jump, { y: 12, opacity: 0, scale: 0.8 }, { y: 0, opacity: 1, scale: 1, duration: 0.45, ease: 'back.out(2.2)', clearProps: 'transform,opacity' });
  };
  scroller.addEventListener('scroll', () => { if (!jump.hidden && atEnd()) jump.hidden = true; }, { passive: true });
  jump.addEventListener('click', () => toEnd());

  const who = (m) => people[m.from] || { name: m.from === o.me ? W.you : String(m.from ?? ''), tone: 'slate' };
  const mine = (m) => m.from === o.me;
  const when = (m) => (m.time == null ? null : m.time instanceof Date ? m.time : new Date(m.time));
  const statusHTML = (m) => {
    if (!mine(m)) return '';
    const s = m.status || 'sent';
    if (s === 'sending') return `<span class="gk-chat__state gk-is-sending" title="${esc(W.sending)}">${icon('clock')}<span class="gk-chat__sr">${esc(W.sending)}</span></span>`;
    if (s === 'failed') return `<button type="button" class="gk-chat__retry">${icon('alert')}<span>${esc(W.failed)} · ${esc(W.retry)}</span></button>`;
    return `<span class="gk-chat__state gk-is-${s === 'read' ? 'read' : 'sent'}" title="${esc(s === 'read' ? W.read : W.sent)}">${TICK}<span class="gk-chat__sr">${esc(s === 'read' ? W.read : W.sent)}</span></span>`;
  };
  const rowHTML = (m) => {
    const p = who(m), t = when(m);
    const text = esc(m.text ?? '').replace(/\n/g, '<br>');
    return `<li class="gk-chat__row ${mine(m) ? 'gk-is-me' : 'gk-is-them'}${m.status === 'failed' ? ' gk-is-failed' : ''}" data-id="${esc(m.id)}" data-from="${esc(m.from)}">`
      + (mine(m) || !o.avatars ? '' : `<span class="gk-chat__av">${av({ name: p.name, ini: p.ini, tone: p.tone || 'indigo' }, 'sm')}</span>`)
      + `<div class="gk-chat__bubble"><span class="gk-chat__who">${esc(p.name)}</span><span class="gk-chat__text">${text}</span>`
      + `<span class="gk-chat__meta">${t && !Number.isNaN(+t) ? `<time datetime="${t.toISOString()}">${esc(fmt(t))}</time>` : ''}${statusHTML(m)}</span></div></li>`;
  };
  /* first / last of each run from the same person (corners, avatar, name) */
  const group = () => {
    const rows = [...log.children];
    rows.forEach((r, i) => {
      const prev = rows[i - 1], next = rows[i + 1];
      r.classList.toggle('gk-is-first', !prev || prev.dataset.from !== r.dataset.from);
      r.classList.toggle('gk-is-last', !next || next.dataset.from !== r.dataset.from);
    });
  };
  const find = (id) => [...log.children].find((r) => r.dataset.id === String(id));
  const popIn = (row) => {
    if (RM()) return;
    const me = row.classList.contains('gk-is-me');
    const b = row.querySelector('.gk-chat__bubble');
    g.fromTo(b, { scale: 0.55, opacity: 0, transformOrigin: me ? '100% 100%' : '0% 100%' }, { scale: 1, opacity: 1, duration: 0.45, ease: 'back.out(2)', clearProps: 'transform,opacity' });
    const a = row.querySelector('.gk-chat__av');
    if (a) g.fromTo(a, { scale: 0.4, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.4, delay: 0.05, ease: 'back.out(2.4)', clearProps: 'transform,opacity' });
  };

  const add = (m, { animate = true } = {}) => {
    if (dead || !m) return api;
    const msg = { status: m.from === o.me ? 'sent' : undefined, time: new Date(), ...m, id: m.id ?? uid('m') };
    const follow = atEnd() || mine(msg);
    msgs.push(msg);
    log.insertAdjacentHTML('beforeend', rowHTML(msg));
    group();
    if (!mine(msg) && dots.visible) dots.hide();
    if (animate) popIn(log.lastElementChild);
    if (follow) toEnd(animate); else showJump();
    return api;
  };
  const set = (list = []) => {
    msgs = []; log.innerHTML = '';
    list.forEach((m) => add(m, { animate: false }));
    toEnd(false);
    return api;
  };
  const status = (id, s) => {
    const m = msgs.find((x) => String(x.id) === String(id)), row = find(id);
    if (!m || !row) return api;
    const was = m.status;
    m.status = s;
    row.classList.toggle('gk-is-failed', s === 'failed');
    const meta = row.querySelector('.gk-chat__meta');
    meta.querySelector('.gk-chat__state, .gk-chat__retry')?.remove();
    meta.insertAdjacentHTML('beforeend', statusHTML(m));
    const st = meta.querySelector('.gk-chat__state');
    if (!RM() && st && was !== s) {
      if (s === 'sent') g.fromTo(st.querySelector('.gk-chat__t1'), { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.4, ease: 'power2.out', clearProps: 'strokeDashoffset' });
      if (s === 'read') g.fromTo(st.querySelector('.gk-chat__t2'), { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.4, ease: 'power2.out', clearProps: 'strokeDashoffset' });
    }
    if (s === 'failed') M.shake(row.querySelector('.gk-chat__bubble'));
    return api;
  };
  const deliver = async (m) => {
    let res;
    try { res = await o.onSend?.(m.text, m); } catch { if (!dead) status(m.id, 'failed'); return false; }
    if (dead) return false;
    if (res && typeof res === 'object' && res.id != null && res.id !== m.id) {
      const row = find(m.id); if (row) row.dataset.id = String(res.id);
      m.id = res.id;
    }
    status(m.id, res && typeof res === 'object' && res.status ? res.status : 'sent');
    return true;
  };
  const send = (text) => {
    const t = String(text ?? '').trim();
    if (!t || dead) return Promise.resolve(false);
    const m = { id: uid('m'), from: o.me, text: t, time: new Date(), status: o.onSend ? 'sending' : 'sent' };
    add(m);
    return o.onSend ? deliver(msgs[msgs.length - 1]) : Promise.resolve(true);
  };

  /* the box to write in */
  const grow = () => {
    if (!ta) return;
    ta.style.height = 'auto';
    ta.style.height = Math.min(ta.scrollHeight + 2, 132) + 'px';
    const has = ta.value.trim() !== '';
    if (has === sendBtn.disabled) {
      sendBtn.disabled = !has;
      if (has && !RM()) g.fromTo(sendBtn, { scale: 0.7 }, { scale: 1, duration: 0.45, ease: 'back.out(3)', clearProps: 'transform' });
    }
  };
  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const t = ta.value;
      if (!t.trim()) return;
      ta.value = ''; grow();
      if (!RM()) g.fromTo(sendBtn.querySelector('svg'), { x: 0, y: 0 }, { keyframes: [{ x: 6, y: -6, opacity: 0, duration: 0.2, ease: 'power2.in' }, { x: -6, y: 6, duration: 0 }, { x: 0, y: 0, opacity: 1, duration: 0.3, ease: 'back.out(2)' }], clearProps: 'transform,opacity' });
      send(t);
      ta.focus();
    });
    ta.addEventListener('input', grow);
    ta.addEventListener('keydown', (e) => { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); form.requestSubmit(); } });
  }
  log.addEventListener('click', (e) => {
    const b = e.target.closest('.gk-chat__retry'); if (!b) return;
    const id = b.closest('.gk-chat__row').dataset.id, m = msgs.find((x) => String(x.id) === id);
    if (m) { status(m.id, 'sending'); deliver(m); }
  });

  const api = {
    el: root,
    get messages() { return msgs.map((m) => ({ ...m })); },
    add: (m) => add(m), set, status, send,
    setItems: set,
    typing(names) { if (names === false || names == null || (Array.isArray(names) && !names.length)) dots.hide(); else { dots.show((Array.isArray(names) ? names : [names]).map((n) => people[n]?.name || n)); if (atEnd()) toEnd(); } return api; },
    scrollToEnd() { toEnd(); return api; },
    focus() { ta?.focus(); return api; },
    destroy() { dead = true; dots.destroy(); g.killTweensOf(scroller); g.killTweensOf(root.querySelectorAll('*')); el.innerHTML = ''; },
  };
  set(o.messages);
  return own(el, api);
};
