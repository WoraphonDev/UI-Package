import { useRef, useState } from 'react';
import { TextReveal, Typewriter, Rotator, Shine, Highlighter, ScrollReveal, BlurIn, ScrollProgress, Odometer, CountUp } from '@gecko-ui-kit/react';
import type { TypewriterHandle, RotatorHandle } from '@gecko-ui-kit/react';
import type { Fixture } from './fixture';

type Log = (...a: unknown[]) => void;
const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
/** Wait until fn() is true (or give up after ms). */
const until = async (fn: () => boolean, ms = 4000) => { for (let t = 0; t < ms && !fn(); t += 50) await new Promise((r) => setTimeout(r, 50)); return fn(); };
const show = (root: HTMLElement) => root.scrollIntoView({ block: 'center' });

function Headline() {
  const [text, setText] = useState('Bikes for every trip');
  return <><TextReveal as="h2" className="hl-title" stagger={0.01} duration={0.3}>{text}</TextReveal>
    <button type="button" className="next" onClick={() => setText('Back by sunset')}>next</button></>;
}

function Words({ log }: { log: Log }) {
  const [list, setList] = useState(['scooters', 'city bikes']);
  const tw = useRef<TypewriterHandle>(null);
  return <><p>We rent <Typewriter ref={tw} phrases={list} speed={0.01} delay={0} hold={0.2} eraseSpeed={0.01} onPhrase={(i, t) => log('phrase', i, t)} /></p>
    <button type="button" className="swap" onClick={() => setList(['e-bikes', 'helmets'])}>swap</button>
    <button type="button" className="pause" onClick={() => log('paused', tw.current?.pause().phrase)}>pause</button></>;
}

function Rot({ log }: { log: Log }) {
  const [words, setWords] = useState(['scooter', 'city bike', 'e-bike']);
  const [i, setI] = useState(0);
  const r = useRef<RotatorHandle>(null);
  return <><h3>Rent a <Rotator ref={r} words={words} index={i} auto={false} pill effect="slide" duration={0.2} onChange={(n, w) => log(n, w)} /> by the hour</h3>
    <button type="button" className="go2" onClick={() => setI(2)}>2</button>
    <button type="button" className="next" onClick={() => r.current?.next()}>next</button>
    <button type="button" className="swap" onClick={() => { setWords(['kayak', 'tandem']); setI(0); }}>swap</button></>;
}

function Shiny() {
  const [look, setLook] = useState<'gradient' | 'ink'>('gradient');
  return <><Shine as="h2" look={look} trigger="hover" angle={100}>Fresh roast, every morning</Shine>
    <button type="button" className="ink" onClick={() => setLook('ink')}>ink</button></>;
}

function Marker() {
  const [on, setOn] = useState(false);
  return <><Highlighter trigger="manual" active={on} tone="amber" duration={0.2}>Helmets are <mark>free with every rental</mark> and locks <mark>cost nothing</mark>.</Highlighter>
    <button type="button" className="draw" onClick={() => setOn(true)}>draw</button></>;
}

function Steps({ log }: { log: Log }) {
  const [n, setN] = useState(2);
  const [cls, setCls] = useState('gk-steps');
  return <>
    <ScrollReveal className={cls} effect="fade" duration={0.2} onEnter={(el) => log('enter', el.className)}>
      <h4>Pick a bike</h4><p>Any bike in the shop, any day.</p>
    </ScrollReveal>
    <ScrollReveal items=":scope > article" effect="rise" duration={0.2} stagger={0.02}>
      {Array.from({ length: n }, (_, i) => <article key={i} className="step">Step {i + 1}</article>)}
    </ScrollReveal>
    <button type="button" className="more" onClick={() => setN(n + 1)}>more</button>
    <button type="button" className="cls" onClick={() => setCls('gk-steps gk-steps--wide')}>cls</button>
  </>;
}

function SplitWords({ log }: { log: Log }) {
  const [text, setText] = useState('Slow mornings and a bike at the door');
  return <>
    <ScrollReveal as="p" words effect="blur" wordStagger={0.01} duration={0.2} className="split">{text} <a href="#x" onClick={(e) => { e.preventDefault(); log('link'); }}>map</a></ScrollReveal>
    <button type="button" className="change" onClick={() => setText('The river path is yours until sunset')}>change</button>
  </>;
}

function Blur() {
  const [text, setText] = useState('Fresh coffee by the river');
  return <><BlurIn className="blur" stagger={0.01} duration={0.2}>{text}</BlurIn><button type="button" className="change" onClick={() => setText('Open every day')}>change</button></>;
}

function Price({ log }: { log: Log }) {
  const [v, setV] = useState(2490);
  return <><Odometer className="price" value={v} format={{ style: 'currency', currency: 'THB', minimumFractionDigits: 0, maximumFractionDigits: 0 }} locale="th-TH" duration={0.2} stagger={0.01} />
    <button type="button" className="cheaper" onClick={() => { setV(1990); log(1990); }}>cheaper</button></>;
}

function Kpi() {
  const [v, setV] = useState(1284);
  return <><CountUp className="kpi-n" value={v} prefix="฿" duration={0.2} tick /><button type="button" className="up" onClick={() => setV(1500)}>up</button></>;
}

export default [
  {
    name: 'TextReveal · new text in place',
    render: () => <Headline />,
    check: async (root, t) => {
      const h = t.$('h2.hl-title')!;
      if (!(await until(() => h.querySelectorAll('.gk-word .gk-ch').length > 10))) return 'not split into .gk-word .gk-ch like title()';
      if (h.getAttribute('aria-label') !== 'Bikes for every trip') return 'aria-label missing';
      await t.click('.next'); await t.sleep(80);
      if (t.$('h2.hl-title') !== h) return 'remounted';
      if (h.getAttribute('aria-label') !== 'Back by sunset' || h.textContent !== 'Back by sunset') return 'new text not shown: ' + h.textContent;
    },
  },
  {
    name: 'Typewriter · phrases + set',
    render: ({ log }) => <Words log={log} />,
    check: async (root, t) => {
      show(root);
      const el = t.$('.gk-tw')!;
      if (!el.classList.contains('gk-tw--bar') || !t.$('.gk-tw > .gk-tw__sr') || !t.$('.gk-tw__vis[aria-hidden="true"] .gk-tw__caret')) return 'markup differs from typewriter()';
      if (!/scooters/.test(t.$('.gk-tw__sr')!.textContent!) || !/city bikes/.test(t.$('.gk-tw__sr')!.textContent!)) return 'screen-reader list missing';
      if (!(await until(() => t.$('.gk-tw__text')!.textContent === 'scooters'))) return 'first phrase not typed: ' + t.$('.gk-tw__text')!.textContent;
      if (!t.logged.some((e) => e[0] === 'phrase' && e[2] === 'scooters')) return 'onPhrase not called';
      await t.click('.swap');
      if (t.$('.gk-tw') !== el) return 'remounted';
      if (!/e-bikes/.test(t.$('.gk-tw__sr')!.textContent!)) return 'new phrases not set';
      if (!(await until(() => t.$('.gk-tw__text')!.textContent === 'e-bikes'))) return 'new phrase not typed: ' + t.$('.gk-tw__text')!.textContent;
      await t.click('.pause');
      if (!t.logged.some((e) => e[0] === 'paused' && typeof e[1] === 'number')) return 'ref.pause() / ref.phrase did not work';
    },
  },
  {
    name: 'Typewriter · children, no caret',
    render: () => <Typewriter as="p" loop={false} caret={false} speed={0.01} delay={0}>Booked for Friday!</Typewriter>,
    check: async (root, t) => {
      show(root);
      if (!t.$('p.gk-tw.gk-tw--none')) return 'caret={false} should give tw--none';
      if (!(await until(() => t.$('.gk-tw__text')?.textContent === 'Booked for Friday!'))) return 'children not typed';
    },
  },
  {
    name: 'Rotator · index, words, ref',
    render: ({ log }) => <Rot log={log} />,
    check: async (root, t) => {
      show(root);
      const el = t.$('.gk-rot')!;
      if (!el.classList.contains('gk-rot--pill') || !t.$('.gk-rot > .gk-rot__sr') || !t.$('.gk-rot__box[aria-hidden="true"] .gk-rot__w')) return 'markup differs from rotator()';
      await t.click('.go2'); await t.sleep(400);
      if (t.$$('.gk-rot__w').at(-1)!.textContent !== 'e-bike') return 'index did not show the word';
      if (!t.logged.some((e) => e[0] === 2 && e[1] === 'e-bike')) return 'onChange(2, word) not called';
      await t.click('.next'); await t.sleep(400);
      if (t.$$('.gk-rot__w').at(-1)!.textContent !== 'scooter') return 'ref.next() did not work';
      await t.click('.swap'); await t.sleep(400);
      if (t.$('.gk-rot') !== el) return 'remounted';
      if (t.$$('.gk-rot__w').at(-1)!.textContent !== 'kayak' || !/tandem/.test(t.$('.gk-rot__sr')!.textContent!)) return 'new words not set';
    },
  },
  {
    name: 'Shine · look changes',
    render: () => <Shiny />,
    check: async (root, t) => {
      const h = t.$('h2.gk-shine')!;
      if (!h.classList.contains('gk-shine--gradient') || h.style.getPropertyValue('--gk-shine-angle') !== '100deg') return 'shine() not applied';
      await t.click('.ink'); await t.sleep(50);
      if (t.$('h2') !== h || !h.classList.contains('gk-shine--ink') || h.classList.contains('gk-shine--gradient') || !h.classList.contains('gk-shine')) return 'look did not change: ' + h.className;
    },
  },
  {
    name: 'Highlighter · manual',
    render: () => <Marker />,
    check: async (root, t) => {
      const marks = t.$$('p mark');
      if (marks.length !== 2 || !marks.every((m) => m.classList.contains('gk-hl') && m.classList.contains('gk-hl--amber') && m.classList.contains('gk-hl--marker'))) return 'marks not styled like highlighter()';
      if (!reduced() && marks[0].style.getPropertyValue('--gk-hl-p') !== '0') return 'manual should wait: ' + marks[0].style.getPropertyValue('--gk-hl-p');
      await t.click('.draw');
      if (!(await until(() => marks[1].style.getPropertyValue('--gk-hl-p') === '100'))) return 'active did not draw';
    },
  },
  {
    name: 'ScrollReveal · self and items',
    render: ({ log }) => <Steps log={log} />,
    check: async (root, t) => {
      show(root);
      const block = t.$('.gk-steps')!;
      if (!block.hasAttribute('data-reveal')) return 'data-reveal missing (server HTML would flash)';
      if (!(await until(() => block.classList.contains('gk-is-shown')))) return 'block not revealed';
      if (!t.logged.some((e) => e[0] === 'enter')) return 'onEnter not called';
      await t.click('.cls'); await t.sleep(50);
      if (!block.classList.contains('gk-steps--wide') || !block.classList.contains('gk-is-armed')) return 'className change lost the motion classes: ' + block.className;
      if (!(await until(() => t.$$('.step').every((s) => s.classList.contains('gk-is-shown'))))) return 'items not revealed';
      await t.click('.more');
      if (!(await until(() => t.$$('.step').length === 3 && t.$$('.step')[2].classList.contains('gk-is-armed')))) return 'new item not armed';
    },
  },
  {
    name: 'ScrollReveal · words, new text',
    render: ({ log }) => <SplitWords log={log} />,
    check: async (root, t) => {
      show(root);
      if (!(await until(() => t.$$('p.split .gk-reveal__w').length >= 8))) return 'words not split';
      await t.click('p.split a');
      if (!t.logged.some((e) => e[0] === 'link')) return 'React onClick inside the split text lost';
      await t.click('.change');
      if (!(await until(() => /river path/.test(t.$('p.split')!.textContent!) && t.$$('p.split .gk-reveal__w').some((w) => w.textContent === 'river')))) return 'new text not shown split: ' + t.$('p.split')!.textContent;
      if (t.$$('p.split').length !== 1) return 'old element left behind';
    },
  },
  {
    name: 'BlurIn · new text',
    render: () => <Blur />,
    check: async (root, t) => {
      if (t.$$('p.blur .gk-reveal__w').length !== 5) return 'words not split like blurIn()';
      if (t.$('p.blur')!.hasAttribute('data-reveal')) return 'still hidden';
      await t.click('.change'); await t.sleep(50);
      const w = t.$$('p.blur .gk-reveal__w').map((x) => x.textContent).join(' ');
      if (w !== 'Open every day') return 'new text not split: ' + w;
    },
  },
  {
    name: 'ScrollProgress',
    render: ({ log }) => <ScrollProgress className="bar" onChange={(p) => log(p)} />,
    check: (root, t) => {
      const bar = t.$('.gk-scroll-progress.bar')!;
      if (bar.getAttribute('aria-hidden') !== 'true' || bar.style.getPropertyValue('--gk-progress') === '') return '--gk-progress not set';
      if (typeof t.logged[0]?.[0] !== 'number') return 'onChange not called';
    },
  },
  {
    name: 'Odometer · value rolls in place',
    render: ({ log }) => <Price log={log} />,
    check: async (root, t) => {
      const el = t.$('.price')!;
      if (!el.classList.contains('gk-odo') || t.$$('.gk-odo__vis .gk-odo__col').length !== 4) return 'not drawn like odometer(): ' + el.innerHTML.slice(0, 80);
      const sr = () => t.$('.gk-odo__sr')!.textContent!.replace(/\s/g, '');
      if (!/2,490/.test(sr())) return 'screen-reader text: ' + sr();
      await t.click('.cheaper'); await t.sleep(500);
      if (t.$('.price') !== el) return 'remounted';
      if (!/1,990/.test(sr())) return 'value not updated: ' + sr();
    },
  },
  {
    name: 'CountUp · counts and ticks',
    render: () => <Kpi />,
    check: async (root, t) => {
      const el = t.$('.kpi-n')!;
      if (!(await until(() => el.textContent === '฿1,284'))) return 'did not count to ฿1,284: ' + el.textContent;
      await t.click('.up');
      if (t.$('.kpi-n') !== el) return 'remounted';
      if (!el.classList.contains('gk-tick-up')) return 'tick not applied';
      if (!(await until(() => el.textContent === '฿1,500'))) return 'did not count to the new value: ' + el.textContent;
    },
  },
  {
    name: 'CountUp · format',
    render: () => <CountUp value={4.8} decimals={1} suffix=" / 5" from={4.8} />,
    check: (root) => (root.textContent === '4.8 / 5' ? '' : 'wrong text: ' + root.textContent),
  },
] satisfies Fixture[];
