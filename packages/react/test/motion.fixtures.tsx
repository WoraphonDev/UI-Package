import { useRef, useState } from 'react';
import { Tilt, Rise, Magnetic, Lift, Spotlight, Marquee, CardExpand, Ripple, StackCards, PullRefresh, Button } from '@gecko-ui-kit/react';
import type { MarqueeHandle, CardExpandHandle, PullRefreshHandle } from '@gecko-ui-kit/react';
import type { Fixture } from './fixture';

type Log = (...a: unknown[]) => void;
const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const fine = () => matchMedia('(hover: hover) and (pointer: fine)').matches;
const until = async (fn: () => boolean, ms = 4000) => { for (let t = 0; t < ms && !fn(); t += 50) await new Promise((r) => setTimeout(r, 50)); return fn(); };
const pointer = (el: Element, type: string, x = 0, y = 0) => {
  const r = el.getBoundingClientRect();
  el.dispatchEvent(new PointerEvent(type, { bubbles: type !== 'pointerenter' && type !== 'pointerleave', clientX: r.left + r.width / 2 + x, clientY: r.top + r.height / 2 + y, pointerType: 'mouse' }));
};

function Cards() {
  const [n, setN] = useState(3);
  return <><Rise className="gk-grid" stagger={0.02} duration={0.4}>{Array.from({ length: n }, (_, i) => <div key={i} className="gk-card tile">Bike {i + 1}</div>)}</Rise>
    <button type="button" className="add" onClick={() => setN(n + 1)}>add</button></>;
}

function Strip({ log }: { log: Log }) {
  const [logos, setLogos] = useState(['Lantern', 'Bluefin', 'Orbitly']);
  const [paused, setPaused] = useState(false);
  const m = useRef<MarqueeHandle>(null);
  const btn = useRef<HTMLButtonElement>(null);
  return <>
    <Marquee ref={m} aria-label="Our partners" speed={80} gap={24} paused={paused} button={btn} className="logos">
      {logos.map((l) => <b key={l} onClick={() => log('item', l)}>{l}</b>)}
    </Marquee>
    <button type="button" ref={btn} className="pause-btn">⏸</button>
    <button type="button" className="add" onClick={() => setLogos([...logos, 'Riverside'])}>add</button>
    <button type="button" className="stop" onClick={() => setPaused(true)}>stop</button>
    <button type="button" className="toggle" onClick={() => m.current?.toggle()}>toggle</button>
  </>;
}

const XP = [{ id: 'b1', name: 'Click 125', price: 350 }, { id: 'b2', name: 'PCX 160', price: 550 }];
function Bikes({ log }: { log: Log }) {
  const [open, setOpen] = useState<string | null>(null);
  const x = useRef<CardExpandHandle>(null);
  return <>
    <CardExpand ref={x} className="bikes" value={open} onChange={(v) => { log('change', v); setOpen(v); }} onClosed={(v) => log('closed', v)}
      duration={0.3} panelClassName="bike-panel" panelLabel="Bike details"
      panel={(id) => { const b = XP.find((y) => y.id === id)!; return <>
        <h3 data-expand="name">{b.name}</h3><p className="price">฿{b.price}</p>
        <button type="button" data-close onClick={() => log('x')}>Close</button></>; }}>
      {XP.map((b) => <button type="button" key={b.id} data-value={b.id} className="gk-card"><b data-expand="name">{b.name}</b></button>)}
    </CardExpand>
    <button type="button" className="open-b2" onClick={() => setOpen('b2')}>b2</button>
    <button type="button" className="ref-close" onClick={() => x.current?.close()}>close</button>
  </>;
}

function Rows({ log }: { log: Log }) {
  const [n, setN] = useState(2);
  return <>
    <Ripple as="ul" className="rows" items=".row" color="rgb(255, 0, 0)" opacity={0.3}>
      {Array.from({ length: n }, (_, i) => <li key={i} className="row" onClick={() => log('row', i)}>Row {i + 1}</li>)}
    </Ripple>
    <button type="button" className="add" onClick={() => setN(n + 1)}>add</button>
  </>;
}

function Steps() {
  const [n, setN] = useState(3);
  return <>
    <StackCards className="steps" top={40} peek={10}>{Array.from({ length: n }, (_, i) => <article key={i} className="gk-card">Step {i + 1}</article>)}</StackCards>
    <button type="button" className="add" onClick={() => setN(n + 1)}>add</button>
  </>;
}

function Bookings({ log }: { log: Log }) {
  const [rows, setRows] = useState(['Click 125']);
  const p = useRef<PullRefreshHandle>(null);
  const reload = () => new Promise<void>((r) => setTimeout(() => { setRows((x) => ['PCX 160', ...x]); log('refreshed'); r(); }, 150));
  return <>
    <PullRefresh ref={p} as="ul" className="bookings" onRefresh={reload} words={{ busy: 'Loading…' }} mouse>
      {rows.map((r) => <li key={r} className="b-row">{r}</li>)}
    </PullRefresh>
    <button type="button" className="go" onClick={() => p.current?.refresh()}>refresh</button>
  </>;
}

export default [
  {
    name: 'Tilt',
    render: () => <Tilt as="article" className="gk-card" max={10} glare><h3 data-depth="20">Lamp</h3></Tilt>,
    check: async (root, t) => {
      const card = t.$('article.gk-card.gk-tilt');
      if (!card || !t.$('article.gk-card h3')) return 'children missing';
      if (fine() && !t.$('article > .gk-tilt__glare')) return 'glare missing';
      if (fine() && !reduced()) {
        pointer(card, 'pointermove', 40, 20); await t.sleep(200);
        if (!/rotate/.test(card.style.transform)) return 'did not tilt: ' + card.style.transform;
      }
    },
  },
  {
    name: 'Rise · new children arrive',
    render: () => <Cards />,
    check: async (root, t) => {
      const tiles = () => t.$$('.gk-grid > .tile');
      if (tiles().length !== 3) return 'children missing';
      if (!(await until(() => tiles().every((x) => x.style.opacity === '')))) return 'rise did not finish (inline styles left)';
      await t.click('.add');
      const last = tiles()[3];
      if (!reduced() && !(+getComputedStyle(last).opacity < 1)) return 'new child did not rise';
      if (+getComputedStyle(tiles()[0]).opacity !== 1) return 'old children played again';
      if (!(await until(() => last.style.opacity === ''))) return 'new child did not finish';
    },
  },
  {
    name: 'Rise · slide, deal, reveal',
    render: () => <>
      <Rise kind="slide" x={-20} className="rows"><p>Pim</p><p>Arthit</p></Rise>
      <Rise kind="deal" tilt={4} className="hand"><span>Morning</span><span>Night</span></Rise>
      <Rise kind="reveal" className="more">Works mornings this week.</Rise>
    </>,
    check: async (root, t) => {
      if (!t.$('.rows > p') || !t.$('.hand > span') || !t.$('.more')) return 'children missing';
      if (!(await until(() => [...t.$$('.rows > p'), ...t.$$('.hand > span'), t.$('.more')!].every((x) => x.style.opacity === '')))) return 'did not finish';
    },
  },
  {
    name: 'Magnetic',
    render: () => <Magnetic strength={0.4} magnet={2}><Button variant="primary">Book a bike</Button></Magnetic>,
    check: async (root, t) => {
      const m = t.$('span.gk-magnetic[data-magnet="2"]');
      if (!m || !t.$('span.gk-magnetic > button.gk-btn')) return 'markup wrong';
      if (fine() && !reduced()) {
        pointer(m, 'pointermove', 30, 0); await t.sleep(200);
        if (!/translate/.test(m.style.transform)) return 'did not move: ' + m.style.transform;
      }
    },
  },
  {
    name: 'Lift',
    render: () => <Lift as="article" y={-8} className="gk-card"><b>Old town tour</b></Lift>,
    check: async (root, t) => {
      const a = t.$('article.gk-card[data-lift="-8"]');
      if (!a) return 'data-lift missing';
      if (fine() && !reduced()) {
        pointer(a, 'pointerenter'); await t.sleep(200);
        if (!/translate/.test(a.style.transform)) return 'did not lift';
      }
    },
  },
  {
    name: 'Spotlight',
    render: () => <Spotlight className="plans" size={300} fill={false} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
      <div className="gk-card">Day pass</div><div className="gk-card">Week pass</div>
    </Spotlight>,
    check: async (root, t) => {
      const g = t.$('.plans')!;
      if (!g.classList.contains('gk-spotlight') || !g.classList.contains('gk-spotlight--no-fill') || t.$$('.gk-spotlight__card').length !== 2) return 'not wired like spotlight(): ' + g.className;
      if (g.style.getPropertyValue('--gk-spot-size') !== '300px') return 'size not applied';
      pointer(g, 'pointerenter'); pointer(g, 'pointermove');
      if (!g.classList.contains('gk-is-lit') || !t.$('.gk-spotlight__card')!.style.getPropertyValue('--gk-spot-x')) return 'the light did not follow';
    },
  },
  {
    name: 'Marquee · items, paused, ref',
    render: ({ log }) => <Strip log={log} />,
    check: async (root, t) => {
      const el = t.$('.logos.gk-marquee')!;
      if (el.getAttribute('aria-label') !== 'Our partners') return 'aria-label lost';
      if (!(await until(() => !!t.$('.gk-marquee__track > ul.gk-marquee__list') || el.classList.contains('gk-is-static')))) return 'marquee() did not run';
      const list = () => t.$<HTMLUListElement>('.gk-marquee__track > ul.gk-marquee__list:not([data-copy])')!;
      if (list().children.length !== 3 || list().firstElementChild!.tagName !== 'LI') return 'items should be <li>';
      if (!reduced() && !t.$('ul[data-copy][aria-hidden="true"]')) return 'no copies for the loop';
      list().querySelector('b')!.click();
      if (t.logged[0]?.[1] !== 'Lantern') return 'React onClick on an item lost';
      if (!reduced() && t.$('.pause-btn')!.getAttribute('aria-label') !== 'Pause scrolling') return 'button not wired';
      await t.click('.add'); await t.sleep(100);
      if (list().children.length !== 4 || t.$$('.logos ul.gk-marquee__list').length < 1) return 'new item not added';
      if (!reduced() && t.$$('ul[data-copy]').some((c) => c.children.length !== 4)) return 'copies not refreshed';
      await t.click('.stop'); await t.sleep(50);
      if (!reduced() && t.$('.pause-btn')!.getAttribute('aria-pressed') !== 'true') return 'paused prop did not pause';
      await t.click('.toggle'); await t.sleep(50);
      if (!reduced() && t.$('.pause-btn')!.getAttribute('aria-pressed') !== 'false') return 'ref.toggle() did not play';
    },
  },
  {
    name: 'CardExpand · controlled, panel content, data-close, ref',
    render: ({ log }) => <Bikes log={log} />,
    check: async (root, t) => {
      const panel = () => document.querySelector<HTMLElement>('.bike-panel');
      if (!panel() || !panel()!.hidden || panel()!.getAttribute('role') !== 'dialog' || panel()!.getAttribute('aria-label') !== 'Bike details') return 'no hidden dialog panel at the end of <body>';
      const cards = t.$$('.bikes > [data-value]');
      if (cards.length !== 2 || cards[0].getAttribute('aria-expanded') !== 'false') return 'cards not wired';
      await t.click(cards[1]);
      if (panel()!.hidden || panel()!.querySelector('h3')?.textContent !== 'PCX 160') return 'click did not open the right card';
      if (JSON.stringify(t.logged[0]) !== '["change","b2"]') return 'onChange not called with the value: ' + JSON.stringify(t.logged);
      if (!(await until(() => panel()!.contains(document.activeElement)))) return 'focus did not move into the panel';
      panel()!.querySelector<HTMLElement>('[data-close]')!.click();
      if (!t.logged.some((l) => l[0] === 'x')) return 'React onClick inside the panel lost';
      if (!(await until(() => panel()!.hidden === true))) return '[data-close] did not close it';
      if (!t.logged.some((l) => l[0] === 'change' && l[1] === null) || !t.logged.some((l) => l[0] === 'closed' && l[1] === 'b2')) return 'close not reported: ' + JSON.stringify(t.logged);
      if (document.activeElement !== cards[1]) return 'focus did not go back to the card';
      await t.click('.open-b2');
      if (!(await until(() => !panel()!.hidden && panel()!.querySelector('.price')?.textContent === '฿550'))) return 'value from outside did not open it';
      await t.click('.ref-close');
      if (!(await until(() => panel()!.hidden === true))) return 'ref.close() did not close it';
      await t.click(cards[0]);
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
      if (!(await until(() => panel()!.hidden === true))) return 'Esc did not close it';
      if (document.querySelector('.gk-expand-backdrop, .gk-expand-fly') || document.documentElement.style.overflow) return 'backdrop or scroll lock left behind';
    },
  },
  {
    name: 'Ripple · items, rows added later',
    render: ({ log }) => <Rows log={log} />,
    check: async (root, t) => {
      const rows = () => t.$$<HTMLElement>('.rows > .row');
      if (rows().length !== 2) return 'rows missing';
      pointer(rows()[0], 'pointerdown');
      const dot = rows()[0].querySelector<HTMLElement>('.gk-ripple > .gk-ripple__dot');
      if (reduced()) { if (dot) return 'rippled with reduced motion'; }
      else {
        if (!dot || dot.style.background !== 'rgb(255, 0, 0)') return 'no ripple from the press';
        if (rows()[0].firstElementChild?.getAttribute('aria-hidden') !== 'true') return 'ripple layer not hidden from screen readers';
      }
      window.dispatchEvent(new PointerEvent('pointerup', { pointerType: 'mouse' }));
      rows()[0].click();
      if (t.logged[0]?.[0] !== 'row') return 'React onClick lost';
      if (!reduced() && !(await until(() => !rows()[0].querySelector('.gk-ripple')))) return 'ripple did not fade and clean up';
      await t.click('.add'); await t.sleep(50);
      if (rows().length !== 3) return 'row not added';
      pointer(rows()[2], 'pointerdown');
      if (!reduced() && !rows()[2].querySelector('.gk-ripple__dot')) return 'a row added later does not ripple';
      window.dispatchEvent(new PointerEvent('pointerup', { pointerType: 'mouse' }));
    },
  },
  {
    name: 'StackCards · top, peek, cards added',
    render: () => <Steps />,
    check: async (root, t) => {
      const list = t.$('.steps')!;
      const cards = () => t.$$<HTMLElement>('.steps > article');
      if (!list.classList.contains('gk-stack') || cards().some((c) => !c.classList.contains('gk-stack__card'))) return 'not wired like stackCards()';
      if (cards().map((c) => c.style.top).join() !== '40px,50px,60px') return 'top / peek not applied: ' + cards().map((c) => c.style.top).join();
      if (getComputedStyle(cards()[0]).position !== 'sticky') return 'cards are not sticky';
      await t.click('.add'); await t.sleep(100);
      const c4 = cards()[3];
      if (!c4 || !c4.classList.contains('gk-stack__card') || c4.style.top !== '70px' || c4.style.zIndex !== '4') return 'added card not picked up';
    },
  },
  {
    name: 'PullRefresh · onRefresh, words, ref',
    render: ({ log }) => <Bookings log={log} />,
    check: async (root, t) => {
      const list = t.$('ul.bookings')!;
      const badge = list.querySelector('.gk-pull');
      if (!list.classList.contains('gk-pull-host') || !list.classList.contains('gk-pull-host--mouse') || list.firstElementChild !== badge) return 'not wired like pullRefresh()';
      if (!badge!.querySelector('[role="status"]')) return 'no live region';
      await t.click('.go');
      if (!badge!.classList.contains('gk-is-busy') || list.getAttribute('aria-busy') !== 'true') return 'ref.refresh() did not start';
      if (badge!.querySelector('.gk-pull__label')!.textContent !== 'Loading…') return 'words not used';
      if (!(await until(() => t.logged.some((l) => l[0] === 'refreshed')))) return 'onRefresh not called';
      if (!(await until(() => !list.hasAttribute('aria-busy')))) return 'did not finish';
      const rows = t.$$('ul.bookings > li.b-row').map((r) => r.textContent).join();
      if (rows !== 'PCX 160,Click 125') return 'React rows wrong after refresh: ' + rows;
      if (list.firstElementChild !== badge) return 'badge moved';
    },
  },
] satisfies Fixture[];
