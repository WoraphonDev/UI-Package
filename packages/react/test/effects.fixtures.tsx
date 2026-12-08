import { useState } from 'react';
import {
  Indicator, PageSwap, useFeedback, useFlash, useTick, ConfettiButton, Sortable, ThemeToggle, useTheme,
  SendButton, DeleteButton, DownloadButton, HoldButton, ExpandSearch, LiquidTabs, Burger,
} from '@gecko-ui-kit/react';
import type { Fixture, Tools } from './fixture';

type Log = (...a: unknown[]) => void;
const center = (el: Element) => { const r = el.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; };
/** Drag `from` onto `to` with mouse pointer events, the way drag() listens for them. */
async function dragTo(t: Tools, from: Element, to: Element) {
  const a = center(from), b = center(to);
  from.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, button: 0, pointerType: 'mouse', clientX: a.x, clientY: a.y }));
  for (let i = 1; i <= 6; i++) {
    dispatchEvent(new PointerEvent('pointermove', { bubbles: true, cancelable: true, pointerType: 'mouse', clientX: a.x + ((b.x - a.x) * i) / 6, clientY: a.y + ((b.y - a.y) * i) / 6 }));
    await t.sleep(16);
  }
  dispatchEvent(new PointerEvent('pointerup', { bubbles: true, pointerType: 'mouse', clientX: b.x, clientY: b.y }));
  await t.sleep(700);
}
const keysOf = (t: Tools, sel = '[data-sort-item]') => t.$$(sel).map((e) => e.getAttribute('data-sort-item')).join(',');

/* ---------------------------------------------------------------- indicator */
function IndicatorDemo() {
  const [cur, setCur] = useState('home');
  return <Indicator as="nav" active={cur} radius={99} className="demo-ind" style={{ display: 'flex', gap: 4 }}>
    {['home', 'bikes', 'bookings'].map((k) => <button key={k} type="button" className={'it-' + k} aria-current={cur === k ? 'page' : undefined} onClick={() => setCur(k)}>{k}</button>)}
  </Indicator>;
}

/* ---------------------------------------------------------------- page swap */
const PAGES = ['Today', 'Bikes', 'Returns'];
function SwapDemo({ log }: { log: Log }) {
  const [p, setP] = useState(0);
  return <>
    <button type="button" className="next" onClick={() => setP((x) => (x + 1) % PAGES.length)}>Next</button>
    <PageSwap swapKey={p} dir={1} className="gk-view" onSwap={() => log('swapped', p)} timing={{ out: 0.1, in: 0.3 }}>
      <div className="gk-card" data-swap><h3 className="page-title">{PAGES[p]}</h3></div>
    </PageSwap>
  </>;
}

/* ---------------------------------------------------------------- feedback */
function FeedbackDemo() {
  const fb = useFeedback<HTMLFormElement>();
  const [n, setN] = useState(2);
  const flashRef = useFlash<HTMLElement>(n * 320);
  const tickRef = useTick<HTMLElement>(n);
  return <form ref={fb.ref} className="fb" onSubmit={(e) => { e.preventDefault(); fb.shake(); }}>
    <button type="button" className="plus" onClick={(e) => { fb.pop(e); setN(n + 1); }}>+</button>
    <button type="button" className="minus" onClick={() => setN(n - 1)}>-</button>
    <b className="qty" ref={tickRef}>{n}</b>
    <b className="total" ref={flashRef}>฿{n * 320}</b>
    <button type="submit" className="no">Confirm</button>
  </form>;
}

/* ---------------------------------------------------------------- sortable */
type Task = { id: string; title: string };
const TASKS: Task[] = [{ id: 'a', title: 'Check brakes' }, { id: 'b', title: 'Wash scooter' }, { id: 'c', title: 'Charge e-bike' }];
function SortDemo({ log }: { log: Log }) {
  const [tasks, setTasks] = useState(TASKS);
  return <Sortable items={tasks} getKey={(t) => t.id} className="list" style={{ display: 'grid', gap: 8, width: 240 }}
    itemClassName="kcard" onReorder={(next, info) => { setTasks(next); log(next.map((t) => t.id).join(','), info.from, info.to); }}
    renderItem={(t) => <div style={{ padding: 10, border: '1px solid var(--gk-line, #ccc)' }}>{t.title}</div>} />;
}
function BoardDemo({ log }: { log: Log }) {
  const [lanes, setLanes] = useState<Record<string, Task[]>>({ todo: TASKS.slice(0, 2), done: TASKS.slice(2) });
  return <div style={{ display: 'flex', gap: 12 }}>
    {Object.keys(lanes).map((id) => (
      <Sortable key={id} group="board" items={lanes[id]} getKey={(t) => t.id} className={'lane lane-' + id} style={{ display: 'grid', gap: 8, width: 150, minHeight: 160, padding: 8 }}
        onReorder={(next) => { setLanes((l) => ({ ...l, [id]: next })); log(id, next.map((t) => t.id).join(',')); }}
        renderItem={(t) => <div style={{ padding: 10 }}>{t.title}</div>}>
        <b className="lane__title">{id}</b>
      </Sortable>
    ))}
  </div>;
}

/* ---------------------------------------------------------------- theme */
function ThemeDemo({ log }: { log: Log }) {
  const [theme] = useTheme({ storageKey: '' });
  return <><ThemeToggle storageKey="" duration={150} onChange={(t) => log(t)} /><output>{theme}</output></>;
}

/* ---------------------------------------------------------------- buttons */
function SendControlled({ log }: { log: Log }) {
  const [sent, setSent] = useState(false);
  return <><SendButton variant="primary" sent={sent} onDone={() => log('done')}>Send</SendButton>
    <button type="button" className="toggle" onClick={() => setSent(!sent)}>toggle</button></>;
}
function DownloadDemo() {
  const [p, setP] = useState<number | null | undefined>(undefined);
  const [state, setState] = useState<'idle' | 'loading' | 'done' | 'failed' | undefined>(undefined);
  return <><DownloadButton variant="primary" progress={p} state={state} done="Saved">Download</DownloadButton>
    <button type="button" className="half" onClick={() => setP(0.5)}>half</button>
    <button type="button" className="unknown" onClick={() => setP(null)}>unknown</button>
    <button type="button" className="finish" onClick={() => setState('done')}>finish</button>
    <button type="button" className="idle" onClick={() => { setState(undefined); setP(undefined); }}>idle</button></>;
}
function SearchDemo({ log }: { log: Log }) {
  const [q, setQ] = useState('');
  return <><ExpandSearch placeholder="Search bikes…" value={q} onChange={(v) => { setQ(v); log('change', v); }} onSearch={(v) => log('search', v)} onOpen={() => log('open')} />
    <output>{q}</output><button type="button" className="set" onClick={() => setQ('honda')}>set</button></>;
}
const TABS = [{ label: 'Home', icon: 'home' }, { label: 'Bikes', icon: 'box' }, { label: 'Trips', icon: 'calendar' }, { label: 'Me', icon: 'user' }];
function LiquidDemo({ log }: { log: Log }) {
  const [tab, setTab] = useState(1);
  return <div style={{ paddingTop: 40, maxWidth: 360 }}><LiquidTabs items={TABS} value={tab} onChange={(i) => { setTab(i); log(i); }} label="Phone tabs" />
    <button type="button" className="first" onClick={() => setTab(0)}>first</button><output>{tab}</output></div>;
}
function BurgerDemo({ log }: { log: Log }) {
  const [open, setOpen] = useState(false);
  return <><Burger open={open} onToggle={(v) => { setOpen(v); log(v); }} controls="main-menu" />
    <div id="main-menu" hidden={!open}>Menu</div></>;
}

export default [
  {
    name: 'Indicator',
    render: () => <IndicatorDemo />,
    check: async (root, t) => {
      const pill = t.$('.demo-ind > .gk-indicator__pill');
      if (!pill || pill !== t.$('.demo-ind')!.firstElementChild) return 'pill is not the first child';
      await t.sleep(60);
      if (getComputedStyle(pill).opacity !== '1' || !pill.style.clipPath.includes('inset')) return 'pill not placed on the active item';
      await t.click('.it-bookings'); await t.sleep(800);
      const b = t.$('.it-bookings')!;
      const left = parseFloat(pill.style.clipPath.replace(/^inset\(/, '').split(' ')[3]);
      if (Math.abs(left - b.offsetLeft) > 2) return `pill did not move to the clicked item (left ${left} vs ${b.offsetLeft})`;
    },
  },
  {
    name: 'PageSwap',
    render: ({ log }) => <SwapDemo log={log} />,
    check: async (root, t) => {
      const view = t.$('.gk-view')!;
      if (t.$('.page-title')!.textContent !== 'Today') return 'first page not drawn';
      await t.click('.next'); await t.sleep(700);
      if (t.$('.page-title')!.textContent !== 'Bikes') return 'did not swap to the next page';
      if (t.$('.gk-view') !== view) return 'the view was drawn again instead of swapping in place';
      if (!t.logged.some((e) => e[0] === 'swapped')) return 'onSwap not called';
      if (view.style.transform && !/none|translate\(0px, 0px\)|^$/.test(view.style.transform)) return 'view left shifted: ' + view.style.transform;
    },
  },
  {
    name: 'useFeedback · useFlash · useTick',
    render: () => <FeedbackDemo />,
    check: async (root, t) => {
      await t.click('.plus'); await t.sleep(60);
      if (t.$('.qty')!.textContent !== '3') return 'state did not change';
      if (!t.$('.total')!.classList.contains('gk-is-flash')) return 'useFlash did not flash';
      if (!t.$('.qty')!.classList.contains('gk-tick-up')) return 'useTick did not tick up';
      await t.click('.minus'); await t.sleep(60);
      if (!t.$('.qty')!.classList.contains('gk-tick-down')) return 'useTick did not tick down';
      (t.$('.fb') as HTMLFormElement).requestSubmit(); await t.sleep(60);
    },
  },
  {
    name: 'ConfettiButton',
    render: ({ log }) => <ConfettiButton variant="primary" icon="sparkle" count={40} duration={1.5} onClick={() => log('click')}>Celebrate</ConfettiButton>,
    check: async (root, t) => {
      const b = t.$('button.gk-btn.gk-btn--primary');
      if (!b || !b.querySelector(':scope > svg.gk-ico') || b.querySelector(':scope > span')?.textContent !== 'Celebrate') return 'markup differs from btn()';
      await t.click(b); await t.sleep(80);
      if (t.logged[0]?.[0] !== 'click') return 'onClick not called';
      if (!document.querySelector('canvas.gk-confetti-layer')) return 'no confetti canvas';
      // left flying on purpose: unmount must stop the burst and remove the canvas
    },
  },
  {
    name: 'Sortable · one list',
    render: ({ log }) => <SortDemo log={log} />,
    check: async (root, t) => {
      if (keysOf(t) !== 'a,b,c' || !t.$('.list[data-sort-zone] > .kcard[data-sort-item="a"]')) return 'markup differs';
      const first = t.$('[data-sort-item="a"]')!;
      await dragTo(t, first, t.$('[data-sort-item="c"]')!);
      if (keysOf(t) !== 'b,c,a') return 'order after drag: ' + keysOf(t) + ' log ' + JSON.stringify(t.logged);
      if (JSON.stringify(t.logged[0]) !== '["b,c,a",0,2]') return 'onReorder got ' + JSON.stringify(t.logged[0]);
      if (document.body.classList.contains('gk-is-dragging')) return 'body still dragging';
    },
  },
  {
    name: 'Sortable · board lanes (group)',
    render: ({ log }) => <BoardDemo log={log} />,
    check: async (root, t) => {
      if (!t.$('.lane-todo > .lane__title')) return 'children not drawn in the zone';
      await dragTo(t, t.$('[data-sort-item="a"]')!, t.$('.lane-done')!.querySelector('.lane__title')!);
      if (keysOf(t, '.lane-todo > [data-sort-item]') !== 'b' || keysOf(t, '.lane-done > [data-sort-item]') !== 'c,a') return 'card did not move lanes: ' + JSON.stringify(t.logged);
    },
  },
  {
    name: 'ThemeToggle · useTheme',
    render: ({ log }) => <ThemeDemo log={log} />,
    check: async (root, t) => {
      const html = document.documentElement, start = html.dataset.theme === 'dark' ? 'dark' : 'light';
      const b = t.$('button.gk-iconbtn[aria-label="Switch theme"]')!;
      if (!b) return 'markup differs';
      await t.sleep(30);
      if (t.$('output')!.textContent !== start) return `useTheme says ${t.$('output')!.textContent}, page is ${start}`;
      if (!b.querySelector(start === 'dark' ? 'svg.gk-i-sun' : 'svg.gk-i-moon')) return 'wrong icon for the theme';
      await t.click(b); await t.sleep(500);
      const flipped = start === 'dark' ? 'light' : 'dark';
      const ok = html.dataset.theme === flipped && t.$('output')!.textContent === flipped && t.logged[0]?.[0] === flipped;
      await t.click(t.$('button.gk-iconbtn')); await t.sleep(500);     // put the page back
      if (!ok) return 'toggle did not switch the theme';
      if ((html.dataset.theme || 'light') !== start) return 'second click did not switch back';
    },
  },
  {
    name: 'SendButton · click',
    render: ({ log }) => <SendButton variant="primary" back={0.3} onDone={() => log('done')}>Send</SendButton>,
    check: async (root, t) => {
      const b = t.$('button.gk-btn.gk-btn--primary')!;
      if (!b.querySelector(':scope > svg') || b.querySelector(':scope > span')?.textContent !== 'Send') return 'markup differs from btn("Send", { icon: "send" })';
      await t.click(b); await t.sleep(1400);
      if (t.logged[0]?.[0] !== 'done') return 'onDone not called';
      if (t.$('button.gk-btn') !== b) return 'button drawn again';
      await t.sleep(1200);
      if (b.classList.contains('gk-is-sent') || b.hasAttribute('aria-disabled')) return 'did not come back after `back`';
    },
  },
  {
    name: 'SendButton · controlled',
    render: ({ log }) => <SendControlled log={log} />,
    check: async (root, t) => {
      const b = t.$('button.gk-btn')!;
      await t.click(b); await t.sleep(100);
      if (b.classList.contains('gk-fly')) return 'controlled button flew on its own click';
      await t.click('.toggle'); await t.sleep(1400);
      if (!b.classList.contains('gk-is-sent') || t.logged[0]?.[0] !== 'done') return 'sent=true did not send';
      await t.click('.toggle'); await t.sleep(1000);
      if (b.classList.contains('gk-is-sent')) return 'sent=false did not reset';
    },
  },
  {
    name: 'DeleteButton',
    render: ({ log }) => <DeleteButton variant="danger" back={0} onDone={() => log('done')}>Delete</DeleteButton>,
    check: async (root, t) => {
      const b = t.$('button.gk-btn.gk-btn--danger')!;
      if (!b.querySelector(':scope > svg.gk-bin .gk-bin__lid') || b.querySelector(':scope > span')?.textContent !== 'Delete') return 'markup differs (bin icon + label)';
      await t.click(b); await t.sleep(2400);
      if (t.logged[0]?.[0] !== 'done') return 'onDone not called';
      if (!b.classList.contains('gk-is-eaten') || b.querySelector(':scope > span')!.textContent !== 'Deleted') return 'label not eaten';
    },
  },
  {
    name: 'DownloadButton',
    render: () => <DownloadDemo />,
    check: async (root, t) => {
      const b = t.$('button.gk-btn.gk-btn--primary')!;
      if (!b.querySelector(':scope > svg.gk-dl .gk-dl__arrow')) return 'markup differs (download icon)';
      await t.click('.half'); await t.sleep(600);
      const line = b.querySelector('.gk-edge__ring .gk-edge__line');
      if (!line || b.getAttribute('aria-busy') !== 'true') return 'progress did not start';
      if (b.querySelector(':scope > span')!.textContent !== '50%') return 'label is ' + b.querySelector(':scope > span')!.textContent;
      await t.click('.unknown'); await t.sleep(100);
      if (b.querySelector(':scope > span')!.textContent !== 'Preparing…') return 'unknown size not shown';
      await t.click('.finish'); await t.sleep(1300);
      if (!b.classList.contains('gk-is-done') || b.querySelector(':scope > span')!.textContent !== 'Saved') return 'state done not shown';
      await t.click('.idle'); await t.sleep(600);
      if (b.classList.contains('gk-is-done') || b.querySelector('.gk-edge__ring') || b.querySelector(':scope > span')!.textContent !== 'Download') return 'did not go back to idle';
      if (t.$('button.gk-btn') !== b) return 'button drawn again';
    },
  },
  {
    name: 'HoldButton',
    render: ({ log }) => <HoldButton duration={0.3} hint="Hold to delete" done="Deleted" onConfirm={() => log('confirm')} onCancel={(b, h, p) => log('cancel', typeof p)}>Delete bike</HoldButton>,
    check: async (root, t) => {
      const b = t.$('button.gk-btn.gk-hold.gk-hold--fill.gk-hold--bad')!;
      if (!b || !b.querySelector('.gk-hold__fill .gk-hold__face')) return 'markup differs';
      b.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, button: 0, pointerId: 1, pointerType: 'mouse' }));
      await t.sleep(60);
      b.dispatchEvent(new PointerEvent('pointerup', { bubbles: true, pointerId: 1, pointerType: 'mouse' }));
      await t.sleep(60);
      if (t.logged[0]?.[0] !== 'cancel' || t.logged[0]?.[1] !== 'number') return 'early release: onCancel not called';
      b.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, button: 0, pointerId: 2, pointerType: 'mouse' }));
      await t.sleep(600);
      if (!t.logged.some((e) => e[0] === 'confirm') || !b.classList.contains('gk-is-done')) return 'full hold did not confirm';
      b.dispatchEvent(new PointerEvent('pointerup', { bubbles: true, pointerId: 2, pointerType: 'mouse' }));
    },
  },
  {
    name: 'HoldButton · ring',
    render: () => <HoldButton look="ring" tone="accent" icon="trash">Delete</HoldButton>,
    check: (root, t) => (t.$('button.gk-iconbtn.gk-hold--ring[aria-label="Delete"] > .gk-hold__ring .gk-hold__arc') ? '' : 'ring markup differs'),
  },
  {
    name: 'ExpandSearch',
    render: ({ log }) => <SearchDemo log={log} />,
    check: async (root, t) => {
      const box = t.$('form.gk-xs[role="search"]')!;
      if (!box || !t.$('.gk-xs > .gk-xs__btn') || !t.$('.gk-xs > input.gk-xs__input') || !t.$('.gk-xs > .gk-xs__close')) return 'markup differs from searchField()';
      await t.click('.gk-xs__btn'); await t.sleep(700);
      if (!box.classList.contains('gk-is-open') || !t.logged.some((e) => e[0] === 'open')) return 'did not open';
      await t.type('.gk-xs__input', 'abc'); await t.sleep(50);
      if (t.$('output')!.textContent !== 'abc') return 'typing did not reach onChange';
      (box as HTMLFormElement).requestSubmit(); await t.sleep(50);
      if (!t.logged.some((e) => e[0] === 'search' && e[1] === 'abc')) return 'onSearch not called';
      await t.click('.set'); await t.sleep(50);
      if ((t.$('.gk-xs__input') as HTMLInputElement).value !== 'honda') return 'controlled value not put in the field';
      await t.key('.gk-xs__input', 'Escape'); await t.sleep(400);
      if (t.$('output')!.textContent !== '') return 'Escape did not clear';
      if (t.$('form.gk-xs') !== box) return 'drawn again';
    },
  },
  {
    name: 'LiquidTabs',
    render: ({ log }) => <LiquidDemo log={log} />,
    check: async (root, t) => {
      const nav = t.$('nav.gk-lq[aria-label="Phone tabs"]')!;
      const tabs = t.$$('.gk-lq > .gk-lq__tab');
      if (!nav || tabs.length !== 4 || !t.$('.gk-lq > .gk-lq__goo > .gk-lq__bub') || !t.$('.gk-lq > svg.gk-lq__defs filter')) return 'markup differs from liquidBar()';
      if (tabs[1].getAttribute('aria-current') !== 'page') return 'value not active';
      await t.click(tabs[3]); await t.sleep(900);
      if (t.logged[0]?.[0] !== 3 || tabs[3].getAttribute('aria-current') !== 'page' || !tabs[3].classList.contains('gk-is-on')) return 'click did not select';
      await t.click('.first'); await t.sleep(900);
      if (tabs[0].getAttribute('aria-current') !== 'page' || tabs[3].hasAttribute('aria-current')) return 'value change did not move it';
      if (t.$('nav.gk-lq') !== nav) return 'drawn again';
    },
  },
  {
    name: 'Burger',
    render: ({ log }) => <BurgerDemo log={log} />,
    check: async (root, t) => {
      const b = t.$('button.gk-iconbtn[aria-controls="main-menu"]')!;
      if (!b || t.$$('.gk-burger > i').length !== 3 || b.getAttribute('aria-label') !== 'Open menu') return 'markup differs';
      await t.click(b); await t.sleep(600);
      if (b.getAttribute('aria-expanded') !== 'true' || b.getAttribute('aria-label') !== 'Close menu' || t.logged[0]?.[0] !== true) return 'click did not open';
      if (t.$('#main-menu')!.hidden) return 'menu not shown';
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true })); await t.sleep(600);
      if (b.getAttribute('aria-expanded') !== 'false' || t.logged[1]?.[0] !== false) return 'Escape did not close';
    },
  },
  {
    name: 'Burger · uncontrolled',
    render: ({ log }) => <Burger defaultOpen escape={false} words={{ open: 'เปิดเมนู', close: 'ปิดเมนู' }}
      onToggle={(v) => log('toggle', v)} onOpenChange={(v) => log('openChange', v)} />,
    check: async (root, t) => {
      const b = t.$('button.gk-iconbtn')!;
      if (b.getAttribute('aria-expanded') !== 'true' || b.getAttribute('aria-label') !== 'ปิดเมนู') return 'defaultOpen ignored';
      await t.click(b); await t.sleep(50);
      if (b.getAttribute('aria-expanded') !== 'false') return 'click did not close';
      if (JSON.stringify(t.logged) !== '[["toggle",false],["openChange",false]]') return 'onToggle / onOpenChange wrong: ' + JSON.stringify(t.logged);
    },
  },
] satisfies Fixture[];
