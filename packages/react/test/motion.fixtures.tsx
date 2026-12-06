import { useRef, useState } from 'react';
import { Tilt, Rise, Magnetic, Lift, Spotlight, Marquee, Button } from '@gecko-ui-kit/react';
import type { MarqueeHandle } from '@gecko-ui-kit/react';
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
] satisfies Fixture[];
