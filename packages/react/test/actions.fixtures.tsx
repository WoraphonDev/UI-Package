import { useRef, useState } from 'react';
import { LikeButton, BellSwitch, BellButton, PayButton, SpeedDial, Typing, CopyButton, CopyField } from '@gecko-ui-kit/react';
import type { CopyButtonHandle } from '@gecko-ui-kit/react';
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
] satisfies Fixture[];
