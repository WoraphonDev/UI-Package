import { useRef, useState } from 'react';
import {
  Button, IconButton, Spinner, Img, IconSprite, Tag, Badge, Avatar, AvatarGroup, Cell, Card, CardHead, Kpi, Empty, Table,
  Meter, Ring, Steps, Bars, Field, Input, Textarea, JsonLd, toNextMetadata,
} from '@gecko-ui-kit/react';
import { schema } from '@gecko-ui-kit/components';
import type { Fixture } from './fixture';

type Log = (...a: unknown[]) => void;

function BusyButton({ log }: { log: Log }) {
  const [busy, setBusy] = useState(false);
  return <><Button variant="dark" icon="send" block busy={busy} busyText="Publishing…" onClick={() => { setBusy(true); log('click'); }}>Publish</Button>
    <button type="button" className="done" onClick={() => setBusy(false)}>done</button></>;
}

function Progress() {
  const [f, setF] = useState(0.3);
  const [now, setNow] = useState(1);
  const [vals, setVals] = useState([12, 30, 22, 8]);
  return <>
    <Meter value={f} tone="good" />
    <Ring value={f} size={80} stroke={8} label={`${Math.round(f * 100)}%`} />
    <Steps labels={['Bike', 'Dates', 'Extras', 'Pay']} now={now} />
    <Bars values={vals} labels={['Mon', 'Tue', 'Wed', 'Thu']} showValues height={140} />
    <button type="button" className="more" onClick={() => { setF(0.8); setNow(2); setVals([5, 10, 40, 20]); }}>more</button>
  </>;
}

const TEAM = [{ name: 'Pim Wong', tone: 'teal' }, { name: 'Tom Lee', tone: 'rose' }, { name: 'Nok Sae', tone: 'amber' }, { name: 'Yui Tan' }, { name: 'Ann Ko', tone: 'sky' }, { name: 'Max Ru', tone: 'green' }];

function Bookings() {
  const [rows, setRows] = useState([{ id: 1, bike: 'Scooter 125', days: 3 }, { id: 2, bike: 'E-bike', days: 1 }]);
  return <>
    <Table slideRows rows={rows} columns={[{ key: 'bike', title: 'Bike' }, { key: 'days', title: 'Days', align: 'right', render: (r) => `${r.days} d` }]}
      foot={<tr><td>Total</td><td className="gk-r">{rows.reduce((s, r) => s + r.days, 0)} d</td></tr>} />
    <button type="button" className="add" onClick={() => setRows((r) => [...r, { id: 3, bike: 'City bike', days: 2 }])}>add</button>
  </>;
}

function Grow() {
  const ref = useRef<HTMLTextAreaElement>(null);
  return <Field label="Message" hint="Grows up to 4 lines"><Textarea ref={ref} rows={1} autoGrow={4} placeholder="Write…" /></Field>;
}

export default [
  {
    name: 'Button',
    render: ({ log }) => <Button variant="primary" icon="check" size="sm" onClick={() => log('click')}>Save</Button>,
    check: async (root, t) => {
      const b = t.$('button.gk-btn.gk-btn--primary.gk-btn--sm');
      if (!b) return 'no .gk-btn.gk-btn--primary.gk-btn--sm';
      if (!b.querySelector(':scope > svg.gk-ico') || b.querySelector('span')?.textContent !== 'Save') return 'icon or label missing';
      await t.click(b);
      if (!t.logged.length) return 'onClick did not run';
    },
  },
  {
    name: 'Button · magnetic, block',
    render: () => <Button block magnetic iconRight="arrowR">Next</Button>,
    check: (root, t) => (t.$('.gk-btn.gk-btn--block.gk-magnetic > span + svg') ? '' : 'markup differs from btn()'),
  },
  {
    name: 'Button · busy',
    render: ({ log }) => <BusyButton log={log} />,
    check: async (root, t) => {
      const b = t.$<HTMLButtonElement>('.gk-btn.gk-btn--dark.gk-btn--block')!;
      await t.click(b); await t.sleep(50);
      if (!b.disabled || b.getAttribute('aria-busy') !== 'true') return 'busy did not lock the button';
      if (!b.querySelector(':scope > .gk-orb.gk-orb--current[aria-hidden="true"]') || b.querySelector(':scope > svg')) return 'spinner did not replace the icon';
      if (b.querySelector(':scope > span:not(.gk-orb)')?.textContent !== 'Publishing…') return 'busyText not shown';
      await t.click('.done'); await t.sleep(50);
      if (b.disabled || !b.querySelector(':scope > svg.gk-ico') || b.querySelector('.gk-orb')) return 'did not come back from busy';
      if (t.$('.gk-btn') !== b) return 'remounted';
    },
  },
  {
    name: 'IconButton',
    render: ({ log }) => <><IconButton icon="bell" label="Notifications" onClick={() => log('bell')} /><IconButton icon="heart" label="Favourite" size="sm" defaultPressed={false} onChange={(on) => log(on)} /></>,
    check: async (root, t) => {
      const [a, b] = t.$$<HTMLButtonElement>('button.gk-iconbtn');
      if (a.getAttribute('aria-label') !== 'Notifications' || !a.querySelector('svg.gk-ico') || a.hasAttribute('aria-pressed')) return 'markup differs from iconBtn()';
      if (!b.classList.contains('gk-iconbtn--sm') || b.getAttribute('aria-pressed') !== 'false') return 'toggle markup wrong';
      await t.click(b);
      if (b.getAttribute('aria-pressed') !== 'true' || t.logged[0]?.[0] !== true) return 'toggle did not turn on';
      await t.click(a);
      if (t.logged[1]?.[0] !== 'bell') return 'onClick did not run';
    },
  },
  {
    name: 'Spinner',
    render: () => <><Spinner /><Spinner size={36} tone="good" speed={2} label="Loading bookings…" stack /><Spinner decorative tone="current" track={false} /></>,
    check: (root, t) => {
      const [a, b, c] = t.$$('.gk-orb');
      if (!a.matches('.gk-orb.gk-orb--accent[role="status"]') || a.querySelector('.gk-orb__sr')?.textContent !== 'Loading…' || !a.querySelector('.gk-orb__dial > .gk-orb__spin')) return 'default markup differs from spinner()';
      if (!b.matches('.gk-orb--good.gk-orb--stack') || b.style.fontSize !== '36px' || b.style.getPropertyValue('--gk-orb-speed') !== '2s' || b.querySelector('.gk-orb__label')?.textContent !== 'Loading bookings…') return 'options not applied';
      if (c.getAttribute('aria-hidden') !== 'true' || c.hasAttribute('role') || c.querySelector('.gk-orb__sr') || !c.matches('.gk-orb--bare.gk-orb--current')) return 'decorative / track wrong';
    },
  },
  {
    name: 'Img',
    render: () => <>
      <Img src="/playground/assets/gecko-ui-kit-demo.jpg" alt="Honda" width={400} height={300} />
      <Img src="/playground/assets/gecko-ui-kit-demo.jpg?b" alt="" width={400} height={300} priority placeholder="#e5e7eb" ratio="4/3" fit="cover" className="extra"
        loader={({ src, width }) => `${src}&w=${width}`} />
    </>,
    check: (root, t) => {
      const [a, b] = t.$$('img.gk-img') as HTMLImageElement[];
      if (!a || a.getAttribute('src') !== '/playground/assets/gecko-ui-kit-demo.jpg' || a.alt !== 'Honda' || a.getAttribute('width') !== '400' || a.getAttribute('loading') !== 'lazy' || a.hasAttribute('srcset')) return 'plain image differs from img()';
      if (!b.matches('.gk-img.extra') || b.getAttribute('loading') !== 'eager' || b.getAttribute('fetchpriority') !== 'high') return 'priority not applied';
      if (!b.getAttribute('srcset')?.includes('/playground/assets/gecko-ui-kit-demo.jpg?b&w=800 800w') || b.getAttribute('sizes') !== '(max-width: 400px) 100vw, 400px') return 'loader srcset wrong: ' + b.getAttribute('srcset') + ' | ' + b.getAttribute('sizes');
      if (b.style.aspectRatio.replace(/\s/g, '') !== '4/3' || b.style.objectFit !== 'cover' || !b.style.background) return 'ratio / fit / placeholder not applied';
    },
  },
  {
    name: 'IconSprite',
    render: () => <>
      <IconSprite names={['pin', 'star']} />
      <svg className="gk-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" aria-hidden="true"><use href="#gk-i-pin" /></svg>
    </>,
    check: (root, t) => {
      const sprite = t.$$<SVGSVGElement>('svg[aria-hidden="true"]')[0];
      const ids = [...sprite.querySelectorAll('symbol')].map((s) => s.id);
      if (ids.join() !== 'gk-i-pin,gk-i-star,gk-i-sparkle') return 'symbols differ from iconSprite(): ' + ids.join();
      if (!sprite.querySelector('#gk-i-pin path') || sprite.getBoundingClientRect().width !== 0) return 'sprite should hold the paths and take no space';
      const use = t.$<SVGUseElement>('svg.gk-ico use');
      if (!use || !(use.getBBox().width > 0)) return '<use href="#gk-i-pin"> draws nothing';
    },
  },
  {
    name: 'Tag & Badge',
    render: () => <><Tag tone="good">Paid</Tag><Tag dot={false}>Draft</Tag><Badge tone="accent">3</Badge><Badge>12</Badge></>,
    check: (root, t) => {
      const tags = t.$$('.gk-tag');
      if (!tags[0].matches('.gk-tag.gk-tag--good') || tags[0].firstElementChild?.tagName !== 'I' || tags[0].textContent !== 'Paid') return 'tag() markup differs';
      if (!tags[1].matches('.gk-tag--plain') || tags[1].querySelector('i')) return 'dot={false} ignored';
      const bs = t.$$('.gk-badge');
      if (!bs[0].matches('.gk-badge.gk-badge--accent') || bs[0].textContent !== '3' || bs[1].className !== 'gk-badge') return 'badge() markup differs';
    },
  },
  {
    name: 'Avatar, AvatarGroup, Cell',
    render: () => <><Avatar name="Pim Wong" tone="teal" size="lg" online /><Avatar /><AvatarGroup people={TEAM} max={4} /><Cell name="Tom Lee" tone="rose" sub="Mechanic" /></>,
    check: (root, t) => {
      const a = t.$(':scope > .gk-av')!;
      if (!a.matches('.gk-av.gk-av--teal.gk-av--lg') || a.title !== 'Pim Wong' || !a.textContent!.startsWith('PW') || !a.querySelector('i.gk-av__on')) return 'av() markup differs';
      if (!t.$(':scope > .gk-av.gk-av--open > svg')) return 'open slot missing';
      const g = t.$$('.gk-avs > .gk-av');
      if (g.length !== 5 || !g[0].matches('.gk-av--sm.gk-av--teal') || !g[3].matches('.gk-av--indigo') || g[4].textContent !== '+2' || !g[4].matches('.gk-av--more')) return 'avs() markup differs';
      const c = t.$('.gk-cell')!;
      if (!c.querySelector(':scope > .gk-av.gk-av--rose') || c.querySelector('.gk-cell__text b')?.textContent !== 'Tom Lee' || c.querySelector('.gk-cell__text small')?.textContent !== 'Mechanic') return 'cell() markup differs';
    },
  },
  {
    name: 'Card & CardHead',
    render: () => <><Card title="Today" sub="12 bookings" right={<Button size="sm">See all</Button>} lift className="mine"><p className="body">Three bikes go out at 10:00.</p></Card>
      <Card flush><CardHead title="Plain head" /></Card></>,
    check: (root, t) => {
      const c = t.$('section.gk-card.mine[data-lift]');
      if (!c) return 'no section.gk-card[data-lift]';
      if (c.querySelector('.gk-chead .gk-chead__text h2')?.textContent !== 'Today' || c.querySelector('.gk-chead__text p')?.textContent !== '12 bookings') return 'head differs from chead()';
      if (!c.querySelector('.gk-chead__right > .gk-btn') || !c.querySelector(':scope > p.body')) return 'right or body missing';
      const f = t.$$('section.gk-card')[1];
      if (!f.matches('.gk-card--flush') || f.querySelector('.gk-chead p') || f.querySelector('.gk-chead__right')) return 'flush card wrong';
    },
  },
  {
    name: 'Kpi & Empty',
    render: () => <><Kpi label="Revenue" value="฿48,250" sub="This month" tone="good" />
      <Empty icon="search" title="No bikes match" body="Try a shorter word." action={<Button size="sm" className="clear">Clear search</Button>} /></>,
    check: (root, t) => {
      const k = t.$('.gk-kpi.gk-kpi--good');
      if (!k || k.querySelector('small')?.textContent !== 'Revenue' || k.querySelector('b')?.textContent !== '฿48,250' || k.querySelector('.gk-kpi__sub')?.textContent !== 'This month') return 'kpi() markup differs';
      const e = t.$('.gk-empty');
      if (!e?.querySelector(':scope > .gk-empty__icon > svg') || e.querySelector(':scope > b')?.textContent !== 'No bikes match' || e.querySelector(':scope > p')?.textContent !== 'Try a shorter word.' || !e.querySelector(':scope > .gk-btn.clear')) return 'empty() markup differs';
    },
  },
  {
    name: 'Table',
    render: () => <Bookings />,
    check: async (root, t) => {
      if (!t.$('.gk-table-wrap > table.gk-table > thead') || t.$$('thead th').length !== 2 || !t.$('thead th.gk-r')) return 'table markup wrong';
      if (t.$$('tbody tr').length !== 2 || t.$('tbody tr td.gk-r')?.textContent !== '3 d' || t.$('tfoot td.gk-r')?.textContent !== '4 d') return 'rows / render / foot wrong';
      const first = t.$('tbody tr');
      await t.click('.add'); await t.sleep(700);
      if (t.$$('tbody tr').length !== 3 || t.$('tbody tr') !== first) return 'new row missing or rows remounted';
      if (getComputedStyle(t.$$('tbody tr')[2]).opacity !== '1') return 'new row did not finish sliding in';
    },
  },
  {
    name: 'Table · children',
    render: () => <Table wrap={false} className="mine"><thead><tr><th>Day</th><th className="gk-r">Hours</th></tr></thead><tbody><tr><td>Mon</td><td className="gk-r">8 h</td></tr></tbody></Table>,
    check: (root, t) => (t.$(':scope > table.gk-table.mine tbody td.gk-r')?.textContent === '8 h' && !t.$('.gk-table-wrap') ? '' : 'children table wrong'),
  },
  {
    name: 'Meter, Ring, Steps, Bars',
    render: () => <Progress />,
    check: async (root, t) => {
      if (!t.$('.gk-meter.gk-is-good > i[data-f]')) return 'meter() markup differs';
      const ring = t.$('.gk-ring')!, fg = t.$<SVGCircleElement>('.gk-ring__fg')!;
      if (ring.style.width !== '80px' || !t.$('.gk-ring svg .gk-ring__bg') || !fg.getAttribute('data-len') || t.$('.gk-ring > b')?.textContent !== '30%') return 'ring() markup differs';
      const lis = t.$$('.gk-steps > li');
      if (lis.length !== 4 || !lis[0].matches('.gk-is-done') || !lis[1].matches('.gk-is-now') || t.$$('.gk-steps__fill').length !== 3 || !lis[0].querySelector('.gk-steps__dot svg')) return 'steps() markup differs';
      if (t.$$('.gk-bars .gk-bars__bar').length !== 4 || t.$$('.gk-bars__v')[1].textContent !== '30' || !t.$$('.gk-bars__col')[1].matches('.gk-is-top')) return 'gk-bars markup wrong';
      await t.sleep(1500);
      const meterW = t.$('.gk-meter > i')!.getBoundingClientRect().width / t.$('.gk-meter')!.getBoundingClientRect().width;
      if (Math.abs(meterW - 0.3) > 0.03) return `meter did not fill to 0.3 (${meterW.toFixed(2)})`;
      const len = +fg.getAttribute('data-len')!;
      if (Math.abs(+fg.getAttribute('stroke-dashoffset')! - len * 0.7) > 1) return 'ring did not sweep to 0.3';
      const bar = t.$$('.gk-bars__bar'), track = t.$('.gk-bars__track')!.getBoundingClientRect().height;
      if (Math.abs(bar[1].getBoundingClientRect().height - track) > 2) return 'tallest bar not full height';
      const [m0, r0, s0] = [t.$('.gk-meter'), ring, t.$('.gk-steps')];
      await t.click('.more'); await t.sleep(1500);
      if (t.$('.gk-meter') !== m0 || t.$('.gk-ring') !== ring || t.$('.gk-steps') !== s0) return 'remounted';
      const meterW2 = t.$('.gk-meter > i')!.getBoundingClientRect().width / t.$('.gk-meter')!.getBoundingClientRect().width;
      if (Math.abs(meterW2 - 0.8) > 0.03) return 'meter did not glide to 0.8';
      if (Math.abs(+fg.getAttribute('stroke-dashoffset')! - len * 0.2) > 1) return 'ring did not move to 0.8';
      if (!t.$$('.gk-steps > li')[1].matches('.gk-is-done') || !t.$$('.gk-steps > li')[2].matches('.gk-is-now')) return 'steps did not move on';
      if (!t.$$('.gk-bars__col')[2].matches('.gk-is-top') || Math.abs(t.$$('.gk-bars__bar')[2].getBoundingClientRect().height - track) > 2) return 'gk-bars did not morph';
    },
  },
  {
    name: 'Field, Input, Textarea',
    render: ({ log }) => <><Field label="Work email" hint="We only use it for reminders." invalid><Input type="email" size="sm" placeholder="you@shop.com" onChange={(e) => log(e.target.value)} /></Field><Grow /></>,
    check: async (root, t) => {
      const f = t.$('label.gk-field.gk-is-bad')!;
      if (f?.querySelector(':scope > span')?.textContent !== 'Work email' || !f.querySelector(':scope > input.gk-input.gk-input--sm[type="email"]') || f.querySelector('.gk-field__hint')?.textContent !== 'We only use it for reminders.') return 'field()/input() markup differs';
      await t.type('input.gk-input', 'a@b');
      if (t.logged.at(-1)?.[0] !== 'a@b') return 'onChange did not run';
      const ta = t.$<HTMLTextAreaElement>('textarea.gk-input')!;
      const h0 = ta.offsetHeight;
      await t.type(ta, '1\n2\n3');
      if (ta.offsetHeight <= h0) return 'textarea did not grow';
      await t.type(ta, '\n4\n5\n6\n7');
      if (ta.style.overflowY !== 'auto') return 'textarea did not stop growing at 4 lines';
    },
  },
  {
    name: 'JsonLd · product + breadcrumbs, safe text',
    render: () => <JsonLd data={[
      schema.product({ title: 'Honda </script><b>x</b>', photos: ['/a.jpg'], price: 650, currency: 'THB', unit: 'day', rating: 4.8, reviews: 12 }),
      schema.breadcrumbs([['Home', '/'], ['Bikes']]),
    ]} />,
    check: (root) => {
      const s = [...root.querySelectorAll('script[type="application/ld+json"]')];
      if (s.length !== 2) return `expected 2 scripts, got ${s.length}`;
      if (root.querySelector('b')) return 'the name broke out of the script';
      const p = JSON.parse(s[0].textContent || '{}');
      if (p.name !== 'Honda </script><b>x</b>' || p.offers?.priceCurrency !== 'THB' || p.aggregateRating?.reviewCount !== 12) return 'product JSON-LD is wrong';
      const m = toNextMetadata({ title: 'CB500X', siteName: 'Shop', noindex: true, image: '/a.jpg' });
      if (m.title !== 'CB500X · Shop' || typeof m.robots !== 'object' || m.openGraph?.images?.[0]?.url !== '/a.jpg') return 'toNextMetadata is wrong';
    },
  },
] satisfies Fixture[];
