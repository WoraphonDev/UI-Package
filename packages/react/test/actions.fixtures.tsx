import { useRef, useState } from 'react';
import { LikeButton, BellSwitch, BellButton, PayButton, SpeedDial, Typing, CopyButton, CopyField,
  QtyButton, SwipeConfirm, ToggleGroup, FollowButton, ResendButton, BackToTop, GlowButton } from '@gecko-ui-kit/react';
import type { CopyButtonHandle, QtyHandle, SwipeConfirmHandle, ResendHandle, GlowHandle } from '@gecko-ui-kit/react';
import type { Mounted, LikeHandle, BellHandle, PayHandle, SpeedDialHandle } from '@gecko-ui-kit/react';
import type { Fixture } from './fixture';

type Log = (...a: unknown[]) => void;

function ControlledLike({ log }: { log: Log }) {
  const [on, setOn] = useState(false);
  const [n, setN] = useState(41);
  return <>
    <LikeButton kind="star" pressed={on} count={n} onChange={(v, c) => { setOn(v); setN(c ?? 0); log(v, c); }} className="mine" />
    <button type="button" className="off" onClick={() => setOn(false)}>off</button>
    <button type="button" className="server" onClick={() => setN(500)}>500</button>
    <output>{String(on)}:{n}</output>
  </>;
}
function StuckLike({ log }: { log: Log }) {
  return <LikeButton pressed={false} label="Like" onChange={(v) => log(v)} />;
}
function FailingSave({ log }: { log: Log }) {
  const r = useRef<Mounted<LikeHandle>>(null);
  return <>
    <LikeButton ref={r} kind="bookmark" count={3} onChange={(v) => { log(v); return Promise.reject(new Error('no')); }} />
    <button type="button" className="ten" onClick={() => r.current?.setCount(10, false)}>10</button>
  </>;
}
function ControlledBell({ log }: { log: Log }) {
  const [on, setOn] = useState(false);
  const r = useRef<Mounted<BellHandle>>(null);
  return <>
    <BellSwitch ref={r} label="Booking alerts" on={on} tone="teal" onChange={(v) => { setOn(v); log(v); }} />
    <button type="button" className="flip" onClick={() => setOn((x) => !x)}>flip</button>
    <button type="button" className="gk-ring" onClick={() => { log('ring', typeof r.current?.ring); r.current?.ring(); }}>ring</button>
  </>;
}
function Pay({ log, ok }: { log: Log; ok: boolean }) {
  const r = useRef<Mounted<PayHandle>>(null);
  const [total, setTotal] = useState(700);
  return <>
    <PayButton ref={r} block minBusy={0.6} back={0} label={<>Pay <b className="amt">฿{total}</b></>}
      onPay={() => (ok ? Promise.resolve({ id: 'r1' }) : Promise.reject(new Error('Card declined')))}
      onDone={(res) => log('done', res)} onFail={(e) => log('fail', (e as Error).message)} />
    <button type="button" className="more" onClick={() => setTotal(850)}>more</button>
  </>;
}
const ACTS = [{ id: 'booking', label: 'New booking', icon: 'calendar' }, { id: 'bike', label: 'Add bike', icon: 'plus' }, { id: 'note', label: 'Note', icon: 'edit' }];
function Dial({ log }: { log: Log }) {
  const [acts, setActs] = useState(ACTS);
  const r = useRef<Mounted<SpeedDialHandle>>(null);
  return <div style={{ position: 'relative', height: 260 }}>
    <SpeedDial ref={r} actions={acts} onSelect={(a) => log(a.id)} words={{ label: 'Create' }} />
    <button type="button" className="two" onClick={() => setActs(ACTS.slice(0, 2))}>two</button>
  </div>;
}
function Chat() {
  const [on, setOn] = useState(false);
  const [who, setWho] = useState(['Pim']);
  return <>
    <Typing visible={on} names={who} />
    <button type="button" className="show" onClick={() => setOn((x) => !x)}>show</button>
    <button type="button" className="two" onClick={() => setWho(['Pim', 'Mali'])}>two</button>
  </>;
}

function CopyWithRef({ log }: { log: Log }) {
  const r = useRef<CopyButtonHandle>(null);
  const [code, setCode] = useState('BK-1042');
  return <>
    <CopyButton ref={r} text={code} variant="ghost" reset={300} className="mine" onCopy={(t) => log('ok', t)} onError={(t) => log('fail', t)} />
    <button type="button" className="next" onClick={() => setCode('BK-2077')}>next</button>
    <button type="button" className="now" onClick={() => { r.current?.copy(); }}>now</button>
  </>;
}

/* ---------- the 0.36 buttons ---------- */
function CartQty({ log }: { log: Log }) {
  const [qty, setQty] = useState(2);
  const [dark, setDark] = useState(false);
  return <>
    <QtyButton item="Rain jacket" value={qty} max={5} variant={dark ? 'dark' : 'primary'} format={(n) => `×${n}`}
      onChange={(n) => { setQty(n); log(n); }} className="mine" data-sku="RJ-1" />
    <button type="button" className="clear" onClick={() => setQty(0)}>clear</button>
    <button type="button" className="dark" onClick={() => setDark(true)}>dark</button>
    <output>{qty}</output>
  </>;
}
const ptr = (el: Element, type: string, x: number) => el.dispatchEvent(new PointerEvent(type, { pointerId: 7, pointerType: 'mouse', isPrimary: true, button: 0, buttons: type === 'pointerup' ? 0 : 1, clientX: x, clientY: 10, bubbles: true, cancelable: true }));
function ReturnBike({ log, ok }: { log: Log; ok: boolean }) {
  const r = useRef<Mounted<SwipeConfirmHandle>>(null);
  const [tone, setTone] = useState<'good' | 'bad'>('good');
  return <div style={{ width: 300, maxWidth: '100%' }}>
    <SwipeConfirm ref={r} label="Slide to return the bike" tone={tone} className="mine"
      onConfirm={() => new Promise((res, rej) => setTimeout(() => (ok ? (log('returned'), res(true)) : rej(new Error('offline'))), 250))}
      onCancel={(p) => log('cancel', Math.round(p * 100) > 0)} />
    <button type="button" className="again" onClick={() => r.current?.reset()}>again</button>
    <button type="button" className="bad" onClick={() => setTone('bad')}>bad</button>
  </div>;
}
const PERIODS = [['day', 'Day'], ['week', 'Week'], ['month', 'Month']] as [string, string][];
function Period({ log }: { log: Log }) {
  const [p, setP] = useState<string | null>('week');
  return <>
    <ToggleGroup items={PERIODS} value={p} label="Rental period" onChange={(v, _h, id) => { setP(v as string | null); log(v, id); }} />
    <button type="button" className="day" onClick={() => setP('day')}>day</button>
    <output>{String(p)}</output>
  </>;
}
const DAYS = ['mon', 'tue', 'wed', 'thu', 'fri'].map((id) => ({ id, label: id[0].toUpperCase() + id.slice(1) }));
function Days({ log }: { log: Log }) {
  const [items, setItems] = useState(DAYS);
  return <>
    <ToggleGroup items={items} multiple defaultValue={['mon', 'tue']} size="sm" onChange={(v) => log(v)} />
    <button type="button" className="sat" onClick={() => setItems([...DAYS, { id: 'sat', label: 'Sat' }])}>sat</button>
  </>;
}
function FollowShop({ log }: { log: Log }) {
  const [on, setOn] = useState(false);
  const [n, setN] = useState(1280);
  return <>
    <FollowButton name="Chiang Mai Rentals" following={on} count={n} size="sm" className="mine"
      onChange={(v, c) => { setOn(v); setN(c ?? 0); log(v, c); }} />
    <button type="button" className="unf" onClick={() => setOn(false)}>unfollow</button>
    <button type="button" className="server" onClick={() => setN(2000)}>2000</button>
    <output>{String(on)}:{n}</output>
  </>;
}
function Otp({ log }: { log: Log }) {
  const r = useRef<Mounted<ResendHandle>>(null);
  const [label, setLabel] = useState('Resend code');
  return <>
    <ResendButton ref={r} seconds={2} label={label}
      onResend={() => new Promise((res) => setTimeout(() => { log('sent'); res(true); }, 150))}
      onReady={() => log('ready')} onTick={(s) => log('tick', s)} />
    <button type="button" className="th" onClick={() => setLabel('Send again')}>th</button>
  </>;
}
function LongList({ log }: { log: Log }) {
  const box = useRef<HTMLDivElement>(null);
  return <div style={{ position: 'relative' }}>
    <div ref={box} className="box" style={{ height: 220, overflow: 'auto', border: '1px solid var(--gk-line)' }}>
      {Array.from({ length: 40 }, (_, i) => <p key={i} style={{ margin: 0, padding: '10px 12px' }}>Booking #{1000 + i}</p>)}
    </div>
    <BackToTop target={box} offset={120} size="sm" label="Top of the list" onTop={() => log('top')} />
  </div>;
}
function Glow({ log }: { log: Log }) {
  const r = useRef<GlowHandle>(null);
  return <>
    <GlowButton ref={r} soft follow pulse reach={200} variant="primary" onClick={() => log('click')} className="mine">Upgrade</GlowButton>
    <button type="button" className="ping" onClick={() => { log('el', r.current?.el?.tagName); r.current?.pulse(); }}>ping</button>
  </>;
}

export default [
  {
    name: 'LikeButton · uncontrolled',
    render: ({ log }) => <LikeButton count={128} onChange={(v, n) => log(v, n)} />,
    check: async (root, t) => {
      const b = t.$('button.gk-lk.gk-lk--heart')!;
      if (!b || b.getAttribute('aria-pressed') !== 'false') return 'markup differs from likeBtn()';
      if (!t.$('.gk-lk__icon > .gk-lk__ring') || t.$$('.gk-lk__bits i').length !== 8 || t.$$('.gk-lk__glyph svg path').length !== 2) return 'icon parts missing';
      if (t.$('.gk-lk__label')!.textContent !== 'Like' || t.$('.gk-lk__num')!.textContent !== '128') return 'label / count wrong';
      await t.click(b); await t.sleep(600);
      if (b.getAttribute('aria-pressed') !== 'true' || t.$('.gk-lk__num')!.textContent !== '129') return 'click did not like it';
      if (String(t.logged[0]) !== 'true,129') return 'onChange got ' + JSON.stringify(t.logged);
      await t.click(b); await t.sleep(600);
      if (b.getAttribute('aria-pressed') !== 'false' || t.$('.gk-lk__num')!.textContent !== '128') return 'second click did not take it back';
    },
  },
  {
    name: 'LikeButton · controlled',
    render: ({ log }) => <ControlledLike log={log} />,
    check: async (root, t) => {
      const b = t.$('button.gk-lk.gk-lk--star.mine')!;
      if (!b) return 'no star button with className';
      await t.click(b); await t.sleep(600);
      if (t.$('output')!.textContent !== 'true:42' || b.getAttribute('aria-pressed') !== 'true') return 'click did not reach the state: ' + t.$('output')!.textContent;
      await t.click('.off'); await t.sleep(600);
      if (t.$('button.gk-lk') !== b) return 'remounted';
      if (b.getAttribute('aria-pressed') !== 'false') return 'pressed={false} did not turn it off';
      await t.click('.server'); await t.sleep(700);
      if (t.$('.gk-lk__num')!.textContent !== '500') return 'a new count did not roll in: ' + t.$('.gk-lk__num')!.textContent;
    },
  },
  {
    name: 'LikeButton · controlled, parent ignores',
    render: ({ log }) => <StuckLike log={log} />,
    check: async (root, t) => {
      const b = t.$('button.gk-lk')!;
      await t.click(b); await t.sleep(200);
      if (t.logged[0]?.[0] !== true) return 'onChange not called with true';
      if (b.getAttribute('aria-pressed') !== 'false') return 'it should stay off when the parent keeps pressed={false}';
    },
  },
  {
    name: 'LikeButton · bookmark, server says no',
    render: ({ log }) => <FailingSave log={log} />,
    check: async (root, t) => {
      const b = t.$('button.gk-lk.gk-lk--bookmark')!;
      if (t.$('.gk-lk__label')!.textContent !== 'Save' || !t.$('.gk-lk__sr') || t.$$('.gk-lk__bits i').length !== 4) return 'bookmark markup differs';
      await t.click(b); await t.sleep(700);
      if (b.getAttribute('aria-pressed') !== 'false' || t.$('.gk-lk__label')!.textContent !== 'Save') return 'did not go back after the promise failed';
      await t.click('.ten'); await t.sleep(50);
      if (t.$('.gk-lk__num')!.textContent !== '10') return 'ref.setCount did not work';
    },
  },
  {
    name: 'LikeButton · icon only',
    render: () => <LikeButton iconOnly count={1200} size="lg" tone="rose" defaultPressed />,
    check: (root, t) => {
      const b = t.$('button.gk-lk.gk-lk--icon.gk-lk--lg')!;
      if (!b || b.getAttribute('aria-pressed') !== 'true') return 'icon-only markup differs';
      if (b.getAttribute('aria-label') !== 'Like, 1,200') return 'aria-label: ' + b.getAttribute('aria-label');
      if (t.$('.gk-lk__label') || !b.style.getPropertyValue('--gk-lk-c').includes('rose')) return 'label shown or tone missing';
    },
  },
  {
    name: 'BellSwitch · uncontrolled',
    render: ({ log }) => <BellSwitch onChange={(v) => log(v)} />,
    check: async (root, t) => {
      const b = t.$('button.gk-nbell[role="switch"]')!;
      if (!b || b.getAttribute('aria-checked') !== 'false') return 'markup differs from bellBtn()';
      const lab = t.$('.gk-nbell__label')!;
      if (b.getAttribute('aria-labelledby') !== lab.id || lab.textContent !== 'Notifications') return 'not named by its label';
      if (!t.$('.gk-nbell__icon svg .gk-nbell__slash') || t.$('.gk-nbell__state')!.textContent !== 'Off') return 'icon / state line missing';
      await t.click(b); await t.sleep(500);
      if (b.getAttribute('aria-checked') !== 'true' || t.$('.gk-nbell__state')!.textContent !== 'On' || t.logged[0]?.[0] !== true) return 'click did not switch it on';
    },
  },
  {
    name: 'BellSwitch · controlled + ring',
    render: ({ log }) => <ControlledBell log={log} />,
    check: async (root, t) => {
      const b = t.$('button.gk-nbell')!;
      await t.click('.flip'); await t.sleep(400);
      if (t.$('button.gk-nbell') !== b) return 'remounted';
      if (b.getAttribute('aria-checked') !== 'true' || t.$('.gk-nbell__state')!.textContent !== 'On') return 'on={true} did not switch it';
      await t.click(b); await t.sleep(300);
      if (b.getAttribute('aria-checked') !== 'false' || t.logged[0]?.[0] !== false) return 'click did not switch it off';
      await t.click('.gk-ring');
      if (t.logged[1]?.[1] !== 'function') return 'ref.ring missing';
    },
  },
  {
    name: 'BellButton · icon only',
    render: () => <BellButton iconOnly label="Alerts" defaultOn />,
    check: (root, t) => {
      const b = t.$('button.gk-nbell.gk-nbell--icon')!;
      if (!b || b.getAttribute('aria-label') !== 'Alerts' || b.getAttribute('aria-checked') !== 'true' || t.$('.gk-nbell__text')) return 'icon-only markup differs';
    },
  },
  {
    name: 'PayButton · paid',
    render: ({ log }) => <Pay log={log} ok />,
    check: async (root, t) => {
      const b = t.$('button.gk-btn.gk-btn--dark.gk-btn--lg.gk-btn--block.gk-pay')!;
      if (!b) return 'classes differ from payBtn()';
      if (!t.$('.gk-pay__idle svg.gk-ico') || !t.$('.gk-pay__busy .gk-pay__dots') || !t.$('.gk-pay__done .gk-pay__tick') || !t.$('.gk-pay__fail svg.gk-ico') || !t.$('.gk-pay__slot i') || !t.$('.gk-pay__card')) return 'faces missing';
      if (t.$('.gk-pay__label .amt')!.textContent !== '฿700') return 'React label not drawn';
      await t.click('.more'); await t.sleep(30);
      if (t.$('.gk-pay__label .amt')!.textContent !== '฿850') return 'label did not update';
      await t.click(b); await t.sleep(80);
      if (!b.classList.contains('gk-is-busy') || b.getAttribute('aria-busy') !== 'true') return 'not busy after the press';
      await t.sleep(1500);
      if (!b.classList.contains('gk-is-done') || t.logged[0]?.[0] !== 'done' || (t.logged[0]?.[1] as any)?.id !== 'r1') return 'not paid: ' + b.className + ' ' + JSON.stringify(t.logged);
      if (!root.querySelector('.gk-pay__sr[role="status"]')) return 'no live region';
    },
  },
  {
    name: 'PayButton · declined',
    render: ({ log }) => <Pay log={log} ok={false} />,
    check: async (root, t) => {
      const b = t.$('button.gk-pay')!;
      await t.click(b); await t.sleep(1600);
      if (!b.classList.contains('gk-is-failed') || t.logged[0]?.[1] !== 'Card declined') return 'not failed: ' + b.className + ' ' + JSON.stringify(t.logged);
      await t.click('.more'); await t.sleep(30);
      if (!b.classList.contains('gk-is-failed')) return 'a new render lost the state class';
    },
  },
  {
    name: 'SpeedDial',
    render: ({ log }) => <Dial log={log} />,
    check: async (root, t) => {
      const fab = t.$('[data-gecko="SpeedDial"] .gk-sdial > button.gk-sdial__fab')!;
      if (!fab || fab.getAttribute('aria-label') !== 'Create') return 'markup differs from speedDial()';
      if (t.$$('.gk-sdial__act').length !== 3 || !t.$<HTMLUListElement>('.gk-sdial__list')!.hidden) return 'actions wrong';
      await t.click(fab); await t.sleep(300);
      if (fab.getAttribute('aria-expanded') !== 'true' || t.$<HTMLUListElement>('.gk-sdial__list')!.hidden) return 'did not open';
      await t.click(t.$$('.gk-sdial__act')[1]); await t.sleep(400);
      if (t.logged[0]?.[0] !== 'bike' || fab.getAttribute('aria-expanded') !== 'false') return 'onSelect / close failed';
      const sd = t.$('.gk-sdial');
      await t.click('.two'); await t.sleep(400);
      if (t.$('.gk-sdial') !== sd) return 'remounted';
      if (t.$$('.gk-sdial__act').length !== 2) return 'new actions not applied';
    },
  },
  {
    name: 'Typing',
    render: () => <Chat />,
    check: async (root, t) => {
      const ty = t.$<HTMLElement>('[data-gecko="Typing"] .gk-typing')!;
      if (!ty || !ty.hidden || !t.$('.gk-typing__bubble i') || !t.$('[role="status"].gk-typing__sr')) return 'markup differs from typing()';
      await t.click('.show'); await t.sleep(500);
      if (t.$('.gk-typing') !== ty || ty.hidden) return 'visible did not show it in place';
      if (t.$('.gk-typing__text')!.textContent !== 'Pim is typing…') return 'text: ' + t.$('.gk-typing__text')!.textContent;
      await t.click('.two'); await t.sleep(100);
      if (t.$('.gk-typing__text')!.textContent !== 'Pim and Mali are typing…') return 'names did not change in place';
      await t.click('.show'); await t.sleep(700);
      if (!ty.hidden) return 'did not hide';
    },
  },
  {
    name: 'CopyButton · text, ref and reset',
    render: ({ log }) => <CopyWithRef log={log} />,
    check: async (root, t) => {
      const b = t.$('button.gk-copy.gk-copy--ghost.mine')!;
      if (!b) return 'no copy button with variant and className';
      if (!t.$('.gk-copy__icon') || t.$('.gk-copy__label')!.textContent !== 'Copy') return 'markup differs from copyBtn()';
      await t.click(b); await t.sleep(150);
      if (!b.classList.contains('gk-is-done') && !b.classList.contains('gk-is-failed')) return 'pressing it did nothing';
      if (t.logged[0]?.[1] !== 'BK-1042') return 'copied ' + JSON.stringify(t.logged);
      await t.sleep(600);
      if (b.classList.contains('gk-is-done') || b.classList.contains('gk-is-failed')) return 'did not roll back after reset';
      await t.click('.next'); await t.sleep(50);
      await t.click('.now'); await t.sleep(150);
      if (t.logged[1]?.[1] !== 'BK-2077') return 'the new text was not copied: ' + JSON.stringify(t.logged);
      if (t.$('button.gk-copy') !== b) return 'remounted';
    },
  },
  {
    name: 'CopyField · icon button',
    render: ({ log }) => <CopyField text="123-4-56789-0" label="Copy account number" onCopy={(t) => log(t)} />,
    check: async (root, t) => {
      const f = t.$('.gk-copyfield.gk-copyfield--mono')!;
      if (!f || t.$('.gk-copyfield__text')!.textContent !== '123-4-56789-0') return 'field markup wrong';
      const b = t.$('button.gk-copy.gk-copy--icon')!;
      if (!b || b.getAttribute('aria-label') !== 'Copy account number') return 'icon button / label wrong';
      await t.click(b); await t.sleep(150);
      if (!b.classList.contains('gk-is-done') && !b.classList.contains('gk-is-failed')) return 'pressing it did nothing';
    },
  },
  {
    name: 'QtyButton · uncontrolled',
    render: ({ log }) => <QtyButton item="Helmet" max={3} onChange={(n) => log(n)} />,
    check: async (root, t) => {
      const q = t.$('.gk-qty.gk-qty--primary[role="group"]')!;
      if (!q || q.getAttribute('aria-label') !== 'Helmet, quantity') return 'markup differs from qtyBtn()';
      const add = t.$('.gk-qty__add')!;
      if (add.hidden || add.getAttribute('aria-label') !== 'Add Helmet' || q.classList.contains('gk-is-open')) return 'not folded into "Add" at the start';
      await t.click(add); await t.sleep(650);
      if (!q.classList.contains('gk-is-open') || !add.hidden || q.getAttribute('data-value') !== '1' || t.logged[0]?.[0] !== 1) return 'Add did not open it at 1: ' + q.className + ' ' + JSON.stringify(t.logged);
      await t.click('.gk-qty__more'); await t.click('.gk-qty__more'); await t.sleep(100);
      if (q.getAttribute('data-value') !== '3' || !q.classList.contains('gk-is-max')) return '+ did not count up to the max';
      await t.click('.gk-qty__more'); await t.sleep(50);
      if (q.getAttribute('data-value') !== '3' || t.logged.length !== 3) return '+ went past max';
      await t.key('.gk-qty__more', 'ArrowDown'); await t.key('.gk-qty__more', 'ArrowDown'); await t.sleep(100);
      if (q.getAttribute('data-value') !== '1' || !q.classList.contains('gk-is-last') || t.$('.gk-qty__less')!.getAttribute('aria-label') !== 'Remove') return 'arrow keys / bin wrong';
      await t.click('.gk-qty__less'); await t.sleep(650);
      if (q.classList.contains('gk-is-open') || add.hidden || t.logged[t.logged.length - 1]?.[0] !== 0) return 'the bin did not fold it back';
    },
  },
  {
    name: 'QtyButton · controlled',
    render: ({ log }) => <CartQty log={log} />,
    check: async (root, t) => {
      const q = t.$('.gk-qty.mine[data-sku="RJ-1"]')!;
      if (!q || !q.classList.contains('gk-is-open') || !t.$<HTMLElement>('.gk-qty__add')!.hidden) return 'value={2} did not render open (server HTML)';
      if (!t.$('.gk-qty__num')!.textContent!.includes('×2')) return 'format not used: ' + t.$('.gk-qty__num')!.textContent;
      await t.click('.gk-qty__more'); await t.sleep(100);
      if (t.$('output')!.textContent !== '3' || q.getAttribute('data-value') !== '3') return 'press did not reach the state';
      await t.click('.dark'); await t.sleep(50);
      if (t.$('.gk-qty') !== q || !q.classList.contains('gk-qty--dark') || q.classList.contains('gk-qty--primary')) return 'variant not changed in place';
      await t.click('.clear'); await t.sleep(650);
      if (t.$('.gk-qty') !== q) return 'remounted';
      if (q.classList.contains('gk-is-open') || q.getAttribute('data-value') !== '0') return 'value={0} did not fold it';
      await t.key(q, 'ArrowUp'); await t.sleep(100);
      if (t.$('output')!.textContent !== '1') return 'ArrowUp on "Add" did not add one';
    },
  },
  {
    name: 'SwipeConfirm · drag to the end',
    render: ({ log }) => <ReturnBike log={log} ok />,
    check: async (root, t) => {
      const s = t.$('[data-gecko="SwipeConfirm"] > .mine > .gk-swc.gk-swc--good')!;
      const knob = t.$('.gk-swc__knob[role="slider"]')!;
      if (!s || !knob || knob.getAttribute('aria-label') !== 'Slide to return the bike') return 'markup differs from swipeConfirm()';
      const x0 = knob.getBoundingClientRect().left + 5, w = s.getBoundingClientRect().width;
      ptr(knob, 'pointerdown', x0); ptr(knob, 'pointermove', x0 + 40); ptr(knob, 'pointerup', x0 + 40);
      await t.sleep(100);
      if (String(t.logged[0]) !== 'cancel,true') return 'early release did not call onCancel: ' + JSON.stringify(t.logged);
      await t.sleep(800);
      ptr(knob, 'pointerdown', x0);
      for (let i = 1; i <= 10; i++) { ptr(knob, 'pointermove', x0 + (w * i) / 10); await t.sleep(16); }
      await t.sleep(80);
      if (!s.classList.contains('gk-is-busy') || s.getAttribute('aria-busy') !== 'true') return 'not busy at the end: ' + s.className;
      await t.sleep(700);
      if (!s.classList.contains('gk-is-done') || t.logged[1]?.[0] !== 'returned') return 'not confirmed: ' + s.className + ' ' + JSON.stringify(t.logged);
      await t.click('.bad'); await t.sleep(50);
      if (t.$('.gk-swc') !== s || !s.classList.contains('gk-swc--bad') || !s.classList.contains('gk-is-done')) return 'tone not changed in place';
      await t.click('.again'); await t.sleep(700);
      if (s.classList.contains('gk-is-done') || knob.getAttribute('aria-valuenow') !== '0') return 'ref.reset() did not bring it back';
    },
  },
  {
    name: 'SwipeConfirm · fails',
    render: ({ log }) => <ReturnBike log={log} ok={false} />,
    check: async (root, t) => {
      const s = t.$('.gk-swc')!;
      await t.key('.gk-swc__knob', 'ArrowRight'); await t.sleep(300);
      if (+t.$('.gk-swc__knob')!.getAttribute('aria-valuenow')! < 10) return 'ArrowRight did not move the handle';
      for (let i = 0; i < 5; i++) await t.key('.gk-swc__knob', 'ArrowRight');
      await t.sleep(1000);
      if (s.classList.contains('gk-is-done') || s.classList.contains('gk-is-busy')) return 'a failed confirm should end idle: ' + s.className;
      if (t.logged.some((e) => e[0] === 'returned')) return 'onConfirm should have failed';
    },
  },
  {
    name: 'ToggleGroup · one at a time, controlled',
    render: ({ log }) => <Period log={log} />,
    check: async (root, t) => {
      const g = t.$('[data-gecko="ToggleGroup"] > .gk-tg[role="group"]')!;
      if (!g || g.getAttribute('aria-label') !== 'Rental period' || !t.$('.gk-tg__thumb')) return 'markup differs from toggleGroupHtml()';
      const btn = (id: string) => t.$(`.gk-tg__btn[data-v="${id}"]`)!;
      if (btn('week').getAttribute('aria-pressed') !== 'true' || btn('week').tabIndex !== 0) return 'value={week} not pressed in the server HTML';
      await t.click(btn('month')); await t.sleep(100);
      if (t.$('output')!.textContent !== 'month' || btn('month').getAttribute('aria-pressed') !== 'true' || btn('week').getAttribute('aria-pressed') !== 'false') return 'press did not reach the state';
      if (String(t.logged[0]) !== 'month,month') return 'onChange got ' + JSON.stringify(t.logged);
      await t.click(btn('month')); await t.sleep(50);
      if (btn('month').getAttribute('aria-pressed') !== 'true' || t.logged.length !== 1) return 'pressing the pressed one let it go (allowEmpty is off)';
      await t.click('.day'); await t.sleep(100);
      if (t.$('.gk-tg') !== g) return 'remounted';
      if (btn('day').getAttribute('aria-pressed') !== 'true' || btn('month').getAttribute('aria-pressed') !== 'false') return 'value={day} not applied in place';
      btn('day').focus(); await t.key(btn('day'), 'ArrowRight');
      if (document.activeElement !== btn('week')) return 'ArrowRight did not move the focus';
    },
  },
  {
    name: 'ToggleGroup · multiple',
    render: ({ log }) => <Days log={log} />,
    check: async (root, t) => {
      const g = t.$('.gk-tg.gk-tg--multi.gk-tg--sm')!;
      const btn = (id: string) => t.$(`.gk-tg__btn[data-v="${id}"]`)!;
      if (!g || !btn('mon').classList.contains('gk-is-jr') || !btn('tue').classList.contains('gk-is-jl')) return 'pressed neighbours not joined';
      await t.click(btn('wed')); await t.sleep(100);
      if (JSON.stringify(t.logged[0]?.[0]) !== '["mon","tue","wed"]' || !btn('wed').classList.contains('gk-is-jl')) return 'press: ' + JSON.stringify(t.logged);
      await t.click(btn('mon')); await t.sleep(100);
      if (JSON.stringify(t.logged[1]?.[0]) !== '["tue","wed"]') return 'second press: ' + JSON.stringify(t.logged);
      await t.click('.sat'); await t.sleep(100);
      if (t.$('.gk-tg') !== g || t.$$('.gk-tg__btn').length !== 6) return 'new items not built in place';
      if (btn('tue').getAttribute('aria-pressed') !== 'true' || btn('wed').getAttribute('aria-pressed') !== 'true' || btn('mon').getAttribute('aria-pressed') !== 'false') return 'new items lost the value';
    },
  },
  {
    name: 'FollowButton · uncontrolled',
    render: ({ log }) => <FollowButton name="Chiang Mai Rentals" count={1280} onChange={(on, n) => log(on, n)} />,
    check: async (root, t) => {
      const b = t.$('button.gk-fol.gk-fol--primary')!;
      if (!b || b.getAttribute('aria-pressed') !== 'false' || b.getAttribute('data-count') !== '1280') return 'markup differs from followBtn()';
      if (t.$(':scope button > .gk-fol__sr')!.textContent !== 'Follow Chiang Mai Rentals') return 'screen-reader name wrong';
      await t.click(b); await t.sleep(600);
      if (b.getAttribute('aria-pressed') !== 'true' || b.getAttribute('data-count') !== '1281' || String(t.logged[0]) !== 'true,1281') return 'click did not follow: ' + JSON.stringify(t.logged);
      if (t.$('.gk-fol__label')!.lastElementChild!.textContent !== 'Following') return 'word did not roll to Following';
    },
  },
  {
    name: 'FollowButton · controlled',
    render: ({ log }) => <FollowShop log={log} />,
    check: async (root, t) => {
      const b = t.$('button.gk-fol.gk-fol--sm.mine')!;
      if (!b) return 'no button with size and className';
      await t.click(b); await t.sleep(500);
      if (t.$('output')!.textContent !== 'true:1281' || b.getAttribute('aria-pressed') !== 'true') return 'click did not reach the state: ' + t.$('output')!.textContent;
      await t.click('.unf'); await t.sleep(500);
      if (t.$('button.gk-fol') !== b) return 'remounted';
      if (b.getAttribute('aria-pressed') !== 'false') return 'following={false} did not turn it off';
      await t.click('.server'); await t.sleep(700);
      if (b.getAttribute('data-count') !== '2000') return 'a new count did not roll in: ' + b.getAttribute('data-count');
    },
  },
  {
    name: 'FollowButton · server says no',
    render: ({ log }) => <FollowButton variant="soft" onChange={(on) => { log(on); return Promise.reject(new Error('offline')); }} />,
    check: async (root, t) => {
      const b = t.$('button.gk-fol.gk-fol--soft')!;
      if (!b || t.$('.gk-fol__count')) return 'markup differs (no count expected)';
      await t.click(b); await t.sleep(700);
      if (t.logged[0]?.[0] !== true || b.getAttribute('aria-pressed') !== 'false') return 'did not go back after the promise failed';
    },
  },
  {
    name: 'ResendButton · send and wait',
    render: ({ log }) => <Otp log={log} />,
    check: async (root, t) => {
      const box = t.$('[data-gecko="ResendButton"]')!;
      const b = t.$<HTMLButtonElement>('button.gk-btn.gk-resend.gk-resend--link')!;
      if (!b || b.dataset.seconds !== '2' || !t.$('.gk-resend__ready .gk-resend__icon svg') || t.$('.gk-resend__label')!.textContent !== 'Resend code') return 'markup differs from resendBtn()';
      const sr = b.nextElementSibling;
      if (!sr?.matches('.gk-resend__sr[role="status"]') || sr.parentElement !== box) return 'status line not next to the button inside the component';
      await t.click(b); await t.sleep(60);
      if (!b.classList.contains('gk-is-busy') || b.getAttribute('aria-busy') !== 'true') return 'not busy after the press';
      await t.sleep(300);
      if (!b.classList.contains('gk-is-counting') || b.getAttribute('aria-disabled') !== 'true' || t.logged[0]?.[0] !== 'sent') return 'not counting after sending: ' + b.className;
      await t.click(b); await t.sleep(100);
      if (t.logged.filter((e) => e[0] === 'sent').length !== 1) return 'a press while waiting sent again';
      await t.click('.th'); await t.sleep(50);
      if (t.$('button.gk-resend') !== b || t.$('.gk-resend__label')!.textContent !== 'Send again') return 'label not changed in place';
      await t.sleep(2200);
      if (b.classList.contains('gk-is-counting') || b.hasAttribute('aria-disabled') || !t.logged.some((e) => e[0] === 'ready')) return 'not ready after the wait: ' + JSON.stringify(t.logged);
      if (!t.logged.some((e) => e[0] === 'tick' && e[1] === 1)) return 'onTick not called: ' + JSON.stringify(t.logged);
    },
  },
  {
    name: 'ResendButton · starts counting',
    render: () => <ResendButton startCounting seconds={1} variant="ghost" size="sm" icon="" words={{ wait: 'Again in {time}' }} />,
    check: async (root, t) => {
      const b = t.$('button.gk-btn.gk-btn--ghost.gk-btn--sm.gk-resend')!;
      if (!b || t.$('.gk-resend__icon')) return 'variant / size / icon differ';
      if (!b.classList.contains('gk-is-counting') || !t.$('.gk-resend__wait')!.textContent!.startsWith('Again in')) return 'startCounting did not start it: ' + b.className;
      if (t.$$('.gk-resend__sr').length !== 1) return 'StrictMode left two status lines';
      await t.sleep(1500);
      if (b.classList.contains('gk-is-counting')) return 'still counting after the wait';
    },
  },
  {
    name: 'BackToTop · scrolling box',
    render: ({ log }) => <LongList log={log} />,
    check: async (root, t) => {
      const box = t.$<HTMLDivElement>('.box')!;
      const b = t.$<HTMLButtonElement>('button.gk-btt.gk-btt--in.gk-btt--sm')!;
      if (!b || b.previousElementSibling !== box) return 'no button right after the box';
      if (b.classList.contains('gk-is-shown') || !b.hasAttribute('inert') || b.getAttribute('aria-label') !== 'Top of the list') return 'should be hidden at the top';
      box.scrollTop = 600; box.dispatchEvent(new Event('scroll'));
      await t.sleep(700);
      if (!b.classList.contains('gk-is-shown') || b.hasAttribute('inert')) return 'did not show after scrolling the box';
      const br = b.getBoundingClientRect(), xr = box.getBoundingClientRect();
      if (br.bottom > xr.bottom + 1 || br.top < xr.top || br.right > xr.right + 1) return 'not over the box corner';
      await t.click(b); await t.sleep(1500);
      if (box.scrollTop > 1) return 'the box did not scroll back up: ' + box.scrollTop;
      if (t.logged[0]?.[0] !== 'top') return 'onTop not called';
      await t.sleep(300);
      if (b.classList.contains('gk-is-shown')) return 'still shown at the top';
    },
  },
  {
    name: 'GlowButton · plain CSS',
    render: () => <GlowButton variant="primary" icon="sparkle" size="lg">Book now</GlowButton>,
    check: (root, t) => {
      const b = t.$('button.gk-btn.gk-btn--primary.gk-btn--lg.gk-btn--glow')!;
      if (!b || b.getAttribute('type') !== 'button' || !t.$('button > svg.gk-ico') || t.$('button > span')!.textContent !== 'Book now') return 'markup differs from glowBtn()';
    },
  },
  {
    name: 'GlowButton · follow and pulse',
    render: ({ log }) => <Glow log={log} />,
    check: async (root, t) => {
      const b = t.$('button.gk-btn.gk-btn--glow-soft.mine')!;
      if (!b || b.classList.contains('gk-btn--glow')) return 'soft class wrong';
      if (matchMedia('(hover: hover) and (pointer: fine)').matches) {
        const r = b.getBoundingClientRect();
        window.dispatchEvent(new PointerEvent('pointermove', { clientX: r.right + 30, clientY: r.top + r.height / 2, pointerType: 'mouse' }));
        await t.sleep(120);
        if (!b.classList.contains('gk-is-aimed') || !b.style.getPropertyValue('--gk-glow-a')) return 'the streak did not turn to the pointer';
        window.dispatchEvent(new PointerEvent('pointermove', { clientX: r.right + 600, clientY: r.top + 500, pointerType: 'mouse' }));
        await t.sleep(120);
        if (b.classList.contains('gk-is-aimed')) return 'did not let go when the pointer left';
      }
      await t.click(b);
      if (t.logged[0]?.[0] !== 'click') return 'onClick not passed to the button';
      await t.click('.ping');
      if (t.logged[1]?.[1] !== 'BUTTON') return 'ref.el wrong';
    },
  },
] satisfies Fixture[];
