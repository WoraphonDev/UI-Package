import { ref, reactive } from 'vue';
import type { Fixture } from './fixture';

const TEAM = [{ name: 'Pim Wong', tone: 'teal' }, { name: 'Tom Lee', tone: 'rose' }, { name: 'Nok Sae', tone: 'amber' }, { name: 'Yui Tan' }, { name: 'Ann Ko', tone: 'sky' }, { name: 'Max Ru', tone: 'green' }];
const width = (el: Element | null) => el!.getBoundingClientRect().width;

export default [
  {
    name: 'Button · markup and click',
    template: `<Button variant="primary" size="sm" icon="check" class="mine" data-x="1" @click="log('click')">Save</Button>`,
    async check(root, t) {
      const b = t.$('button.gk-btn')!;
      if (!b.matches('.gk-btn--primary.gk-btn--sm.mine[data-x="1"][type="button"]')) return 'classes/attrs: ' + b.outerHTML;
      if (!b.querySelector('svg.gk-ico') || b.querySelector('span')?.textContent !== 'Save') return 'icon or label missing';
      await t.click(b);
      if (t.logged.length !== 1) return 'click not passed through';
    },
  },
  {
    name: 'Button · magnetic, block',
    template: `<Button block magnetic icon-right="arrowR">Next</Button>`,
    check: (root, t) => (t.$('.gk-btn.gk-btn--block.gk-magnetic > span + svg') ? '' : 'markup differs from btn()'),
  },
  {
    name: 'Button · busy',
    template: `<Button :busy="busy" busy-text="Saving…" icon="check" @click="busy = true">Save</Button><button type="button" class="done" @click="busy = false">done</button>`,
    setup: () => ({ busy: ref(false) }),
    async check(root, t) {
      const b = t.$<HTMLButtonElement>('button.gk-btn')!;
      await t.click(b); await t.tick();
      if (t.$('button.gk-btn') !== b) return 'button replaced';
      if (!b.disabled || b.getAttribute('aria-busy') !== 'true') return 'not locked while busy';
      if (!b.querySelector(':scope > .gk-orb.gk-orb--current[aria-hidden="true"]') || b.querySelector(':scope > svg')) return 'spinner did not replace the icon';
      if (b.querySelector(':scope > span:not(.gk-orb)')?.textContent !== 'Saving…') return 'no busy text: ' + b.innerHTML;
      await t.click('.done'); await t.tick();
      if (b.disabled || !b.querySelector(':scope > svg.gk-ico') || b.querySelector('.gk-orb') || t.$('button.gk-btn') !== b) return 'did not come back from busy';
    },
  },
  {
    name: 'IconButton',
    template: `<IconButton icon="bell" label="Notifications" @click="log('bell')" />
      <IconButton icon="heart" label="Favourite" size="sm" :default-pressed="false" @change="(on) => log(on)" />`,
    async check(root, t) {
      const [a, b] = t.$$<HTMLButtonElement>('button.gk-iconbtn');
      if (a.getAttribute('aria-label') !== 'Notifications' || !a.querySelector('svg.gk-ico') || a.hasAttribute('aria-pressed') || a.type !== 'button') return 'markup differs from iconBtn()';
      if (!b.classList.contains('gk-iconbtn--sm') || b.getAttribute('aria-pressed') !== 'false') return 'toggle markup wrong';
      await t.click(b); await t.tick();
      if (b.getAttribute('aria-pressed') !== 'true' || t.logged[0]?.[0] !== true) return 'toggle did not turn on';
      await t.click(a);
      if (t.logged[1]?.[0] !== 'bell') return 'click did not run';
    },
  },
  {
    name: 'IconButton · v-model:pressed',
    template: `<IconButton icon="heart" label="Favourite bike" v-model:pressed="fav" /><b id="out">{{ fav }}</b>`,
    setup: () => ({ fav: ref(false) }),
    async check(root, t) {
      const b = t.$('button.gk-iconbtn')!;
      await t.click(b); await t.tick();
      if (t.$('#out')!.textContent !== 'true' || b.getAttribute('aria-pressed') !== 'true') return 'v-model:pressed not updated';
      t.state.fav.value = false; await t.tick();
      if (b.getAttribute('aria-pressed') !== 'false' || t.$('button.gk-iconbtn') !== b) return 'model change not shown in place';
    },
  },
  {
    name: 'Spinner',
    template: `<Spinner /><Spinner :size="36" tone="good" :speed="2" label="Loading bookings…" stack /><Spinner decorative tone="current" :track="false" />`,
    check(root, t) {
      const [a, b, c] = t.$$('.gk-orb');
      if (!a.matches('.gk-orb.gk-orb--accent[role="status"]') || a.querySelector('.gk-orb__sr')?.textContent !== 'Loading…' || !a.querySelector('.gk-orb__dial > .gk-orb__spin')) return 'default markup differs from spinner()';
      if (!b.matches('.gk-orb--good.gk-orb--stack') || b.style.fontSize !== '36px' || b.style.getPropertyValue('--gk-orb-speed') !== '2s' || b.querySelector('.gk-orb__label')?.textContent !== 'Loading bookings…') return 'options not applied';
      if (c.getAttribute('aria-hidden') !== 'true' || c.hasAttribute('role') || c.querySelector('.gk-orb__sr') || !c.matches('.gk-orb--bare.gk-orb--current')) return 'decorative / track wrong';
    },
  },
  {
    name: 'Img',
    template: `<Img src="/playground/assets/gecko-ui-kit-demo.jpg" alt="Honda" :width="400" :height="300" />`
      + `<Img src="/playground/assets/gecko-ui-kit-demo.jpg?b" alt="" :width="400" :height="300" priority placeholder="#e5e7eb" ratio="4/3" fit="cover" class="extra" :loader="cdn" />`,
    setup: () => ({ cdn: ({ src, width }: { src: string; width: number }) => `${src}&w=${width}` }),
    check(root, t) {
      const [a, b] = t.$$('img.gk-img') as HTMLImageElement[];
      if (!a || a.getAttribute('src') !== '/playground/assets/gecko-ui-kit-demo.jpg' || a.alt !== 'Honda' || a.getAttribute('width') !== '400' || a.getAttribute('loading') !== 'lazy' || a.hasAttribute('srcset')) return 'plain image differs from img()';
      if (!b.matches('.gk-img.extra') || b.getAttribute('loading') !== 'eager' || b.getAttribute('fetchpriority') !== 'high') return 'priority not applied';
      if (!b.getAttribute('srcset')?.includes('/playground/assets/gecko-ui-kit-demo.jpg?b&w=800 800w') || b.getAttribute('sizes') !== '(max-width: 400px) 100vw, 400px') return 'loader srcset wrong';
      if (b.style.aspectRatio.replace(/\s/g, '') !== '4/3' || b.style.objectFit !== 'cover' || !b.style.background) return 'ratio / fit / placeholder not applied';
    },
  },
  {
    name: 'IconSprite',
    template: `<IconSprite :names="['pin', 'star']" />`
      + `<svg class="gk-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" aria-hidden="true"><use href="#gk-i-pin" /></svg>`,
    check(root, t) {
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
    template: `<Tag tone="good">Paid</Tag><Tag :dot="false">Draft</Tag><Tag tone="warn" icon="clock">Late</Tag><Badge tone="accent">3</Badge><Badge>12</Badge>`,
    check(root, t) {
      const tags = t.$$('.gk-tag');
      if (!tags[0].matches('.gk-tag.gk-tag--good') || tags[0].firstElementChild?.tagName !== 'I' || tags[0].textContent !== 'Paid') return 'tag() markup differs';
      if (!tags[1].matches('.gk-tag--plain') || tags[1].querySelector('i')) return ':dot="false" ignored';
      if (tags[2].querySelector('i') || !tags[2].querySelector(':scope > svg.gk-ico')) return 'icon should replace the dot';
      const bs = t.$$('.gk-badge');
      if (!bs[0].matches('.gk-badge.gk-badge--accent') || bs[0].textContent !== '3' || bs[1].className !== 'gk-badge') return 'badge() markup differs';
    },
  },
  {
    name: 'Avatar, AvatarGroup, Cell',
    template: `<Avatar name="Pim Wong" tone="teal" size="lg" online /><Avatar /><AvatarGroup :people="team" :max="4" />
      <Cell name="Tom Lee" tone="rose" sub="Mechanic" /><Cell name="Ann Ko" ini="AK" class="two"><template #sub><a href="#ann">ann@shop.com</a></template></Cell>`,
    setup: () => ({ team: TEAM }),
    check(root, t) {
      const a = t.$(':scope > .gk-av')!;
      if (!a.matches('.gk-av.gk-av--teal.gk-av--lg') || a.title !== 'Pim Wong' || !a.textContent!.startsWith('PW') || !a.querySelector('i.gk-av__on')) return 'av() markup differs';
      if (!t.$(':scope > .gk-av.gk-av--open > svg')) return 'open slot missing';
      const g = t.$$('.gk-avs > .gk-av');
      if (g.length !== 5 || !g[0].matches('.gk-av--sm.gk-av--teal') || !g[3].matches('.gk-av--indigo') || g[4].textContent !== '+2' || !g[4].matches('.gk-av--more')) return 'avs() markup differs';
      const c = t.$('.gk-cell')!;
      if (!c.querySelector(':scope > .gk-av.gk-av--rose') || c.querySelector('.gk-cell__text b')?.textContent !== 'Tom Lee' || c.querySelector('.gk-cell__text small')?.textContent !== 'Mechanic') return 'cell() markup differs';
      const c2 = t.$('.gk-cell.two')!;
      if (c2.querySelector('.gk-av')?.textContent !== 'AK' || !c2.querySelector('.gk-cell__text small > a[href="#ann"]')) return '#sub slot / ini wrong';
    },
  },
  {
    name: 'Card & CardHead',
    template: `<Card title="Today" sub="12 bookings" lift class="mine"><template #right><Button size="sm">See all</Button></template><p class="body">Three bikes go out at 10:00.</p></Card>
      <Card flush><CardHead title="Plain head" /></Card>
      <Card class="slotted"><template #title>Bikes <Badge>4</Badge></template>Body</Card>`,
    check(root, t) {
      const c = t.$('section.gk-card.mine[data-lift]');
      if (!c) return 'no section.gk-card[data-lift]';
      if (c.querySelector('.gk-chead .gk-chead__text h2')?.textContent !== 'Today' || c.querySelector('.gk-chead__text p')?.textContent !== '12 bookings') return 'head differs from chead()';
      if (!c.querySelector('.gk-chead__right > .gk-btn') || !c.querySelector(':scope > p.body')) return 'right or body missing';
      const f = t.$$('section.gk-card')[1];
      if (!f.matches('.gk-card--flush') || f.querySelector('.gk-chead p') || f.querySelector('.gk-chead__right') || f.querySelector('.gk-chead h2')?.textContent !== 'Plain head') return 'flush card wrong';
      if (!t.$('.gk-card.slotted > .gk-chead h2 > .gk-badge')) return '#title slot not in the head';
    },
  },
  {
    name: 'Kpi & Empty',
    template: `<Kpi label="Revenue" value="฿48,250" sub="This month" tone="good" /><Kpi label="Bikes out" :value="12"><template #sub>of <b>20</b></template></Kpi>
      <Empty icon="search" title="No bikes match" body="Try a shorter word."><template #action><Button size="sm" class="clear" @click="log('clear')">Clear search</Button></template></Empty>
      <Empty title="Nothing yet" class="plain" />`,
    async check(root, t) {
      const k = t.$('.gk-kpi.gk-kpi--good');
      if (!k || k.querySelector('small')?.textContent !== 'Revenue' || k.querySelector('b')?.textContent !== '฿48,250' || k.querySelector('.gk-kpi__sub')?.textContent !== 'This month') return 'kpi() markup differs';
      const k2 = t.$$('.gk-kpi')[1];
      if (k2.querySelector(':scope > b')?.textContent !== '12' || k2.querySelector('.gk-kpi__sub > b')?.textContent !== '20') return 'kpi value / #sub slot wrong';
      const e = t.$('.gk-empty');
      if (!e?.querySelector(':scope > .gk-empty__icon > svg') || e.querySelector(':scope > b')?.textContent !== 'No bikes match' || e.querySelector(':scope > p')?.textContent !== 'Try a shorter word.' || !e.querySelector(':scope > .gk-btn.clear')) return 'empty() markup differs';
      const p = t.$('.gk-empty.plain')!;
      if (!p.querySelector('.gk-empty__icon > svg') || p.querySelector('p')) return 'default icon / no body wrong';
      await t.click('.gk-btn.clear');
      if (t.logged[0]?.[0] !== 'clear') return 'action click lost';
    },
  },
  {
    name: 'Table · columns, rows, slots',
    template: `<Table slide-rows :rows="rows" :columns="cols" class="mine">
        <template #cell="{ column, value }"><Tag v-if="column.key === 'status'" :tone="value === 'Paid' ? 'good' : 'warn'">{{ value }}</Tag></template>
        <template #cell-days="{ row }">{{ row.days }} d</template>
        <template #head-days>Days <Badge>Σ</Badge></template>
        <template #foot><tr><td>Total</td><td></td><td class="gk-r">{{ rows.reduce((s, r) => s + r.days, 0) }} d</td></tr></template>
      </Table>
      <button type="button" class="add" @click="rows.push({ id: 3, bike: 'City bike', status: 'Paid', days: 2 })">add</button>`,
    setup: () => ({
      rows: reactive([{ id: 1, bike: 'Scooter 125', status: 'Paid', days: 3 }, { id: 2, bike: 'E-bike', status: 'Unpaid', days: 1 }]),
      cols: [{ key: 'bike', title: 'Bike' }, { key: 'status', title: 'Status' }, { key: 'days', title: 'Days', align: 'right' }],
    }),
    async check(root, t) {
      if (!t.$('.gk-table-wrap > table.gk-table.mine > thead') || t.$$('thead th').length !== 3 || !t.$('thead th.gk-r > .gk-badge')) return 'table markup wrong';
      if (t.$('thead th')!.hasAttribute('class')) return 'empty class attribute on th';
      const tds = t.$$('tbody tr:first-child td');
      if (tds[0].textContent !== 'Scooter 125' || !tds[1].querySelector('.gk-tag.gk-tag--good') || tds[2].textContent !== '3 d' || !tds[2].matches('.gk-r')) return 'cells / slots wrong: ' + t.$('tbody tr')!.innerHTML;
      if (t.$('tfoot td.gk-r')?.textContent !== '4 d') return 'foot wrong';
      const first = t.$('tbody tr');
      await t.click('.add'); await t.sleep(700);
      if (t.$$('tbody tr').length !== 3 || t.$('tbody tr') !== first) return 'new row missing or rows remounted';
      if (getComputedStyle(t.$$('tbody tr')[2]).opacity !== '1') return 'new row did not finish sliding in';
      if (t.$('tfoot td.gk-r')?.textContent !== '6 d') return 'foot did not update';
    },
  },
  {
    name: 'Table · your own markup',
    template: `<Table :wrap="false" class="mine"><thead><tr><th>Day</th><th class="gk-r">Hours</th></tr></thead><tbody><tr><td>Mon</td><td class="gk-r">8 h</td></tr></tbody></Table>`,
    check: (root, t) => (t.$(':scope > table.gk-table.mine tbody td.gk-r')?.textContent === '8 h' && !t.$('.gk-table-wrap') ? '' : 'children table wrong'),
  },
  {
    name: 'Meter, Ring, Steps, Bars',
    template: `<Meter :value="f" tone="good" />
      <Ring :value="f" :size="80" :stroke="8" :label="Math.round(f * 100) + '%'" />
      <Steps :labels="['Bike', 'Dates', 'Extras', 'Pay']" :now="now" />
      <Bars :values="vals" :labels="['Mon', 'Tue', 'Wed', 'Thu']" show-values :height="140" />
      <button type="button" class="more" @click="f = 0.8; now = 2; vals = [5, 10, 40, 20]">more</button>`,
    setup: () => ({ f: ref(0.3), now: ref(1), vals: ref([12, 30, 22, 8]) }),
    async check(root, t) {
      if (!t.$('.gk-meter.gk-is-good > i[data-f]')) return 'meter() markup differs';
      const ring = t.$('.gk-ring')!, fg = t.$<SVGCircleElement>('.gk-ring__fg')!;
      if (ring.style.width !== '80px' || !t.$('.gk-ring svg .gk-ring__bg') || !fg.getAttribute('data-len') || fg.getAttribute('stroke-width') !== '8' || t.$('.gk-ring > b')?.textContent !== '30%') return 'ring() markup differs';
      const lis = t.$$('.gk-steps > li');
      if (lis.length !== 4 || !lis[0].matches('.gk-is-done') || !lis[1].matches('.gk-is-now[aria-current="step"]') || t.$$('.gk-steps__fill').length !== 3 || !lis[0].querySelector('.gk-steps__dot svg')) return 'steps() markup differs';
      if (t.$$('.gk-bars .gk-bars__bar').length !== 4 || t.$$('.gk-bars__v')[1].textContent !== '30' || !t.$$('.gk-bars__col')[1].matches('.gk-is-top') || t.$('.gk-bars')!.style.height !== '140px') return 'gk-bars markup wrong';
      if (t.$('.gk-bars')!.getAttribute('aria-label') !== 'Mon: 12, Tue: 30, Wed: 22, Thu: 8') return 'gk-bars aria-label';
      await t.sleep(1500);
      const meterW = width(t.$('.gk-meter > i')) / width(t.$('.gk-meter'));
      if (Math.abs(meterW - 0.3) > 0.03) return `meter did not fill to 0.3 (${meterW.toFixed(2)})`;
      const len = +fg.getAttribute('data-len')!;
      if (Math.abs(+fg.getAttribute('stroke-dashoffset')! - len * 0.7) > 1) return 'ring did not sweep to 0.3';
      const bar = t.$$('.gk-bars__bar'), track = t.$('.gk-bars__track')!.getBoundingClientRect().height;
      if (Math.abs(bar[1].getBoundingClientRect().height - track) > 2) return 'tallest bar not full height';
      if (getComputedStyle(bar[1]).backgroundColor === getComputedStyle(bar[0]).backgroundColor) return 'top bar not highlighted';
      const [m0, r0, s0] = [t.$('.gk-meter'), ring, t.$('.gk-steps')];
      await t.click('.more'); await t.sleep(1500);
      if (t.$('.gk-meter') !== m0 || t.$('.gk-ring') !== r0 || t.$('.gk-steps') !== s0) return 'remounted';
      const meterW2 = width(t.$('.gk-meter > i')) / width(t.$('.gk-meter'));
      if (Math.abs(meterW2 - 0.8) > 0.03) return 'meter did not glide to 0.8';
      if (Math.abs(+fg.getAttribute('stroke-dashoffset')! - len * 0.2) > 1) return 'ring did not move to 0.8';
      if (t.$('.gk-ring > b')?.textContent !== '80%') return 'ring label';
      if (!t.$$('.gk-steps > li')[1].matches('.gk-is-done') || !t.$$('.gk-steps > li')[2].matches('.gk-is-now')) return 'steps did not move on';
      const fills = t.$$('.gk-steps__fill');
      if (Math.abs(width(fills[1]) - width(fills[1].parentElement)) > 1 || width(fills[2]) > 1) return 'step bars not filled up to now';
      if (!t.$$('.gk-bars__col')[2].matches('.gk-is-top') || Math.abs(t.$$('.gk-bars__bar')[2].getBoundingClientRect().height - track) > 2) return 'gk-bars did not morph';
      if (Math.abs(t.$$('.gk-bars__bar')[0].getBoundingClientRect().height - track / 8) > 2) return 'small bar wrong height';
    },
  },
  {
    name: 'Field, Input, Textarea',
    template: `<Field label="Work email" hint="We only use it for reminders." invalid><Input type="email" size="sm" placeholder="you@shop.com" @input="(e) => log(e.target.value)" /></Field>
      <Field label="Message" hint="Grows up to 4 lines"><Textarea :rows="1" :auto-grow="4" placeholder="Write…" /></Field>
      <Field class="slotted"><template #label>Phone <Badge>required</Badge></template><Input type="tel" /><template #hint>We text the <b>code</b> here.</template></Field>`,
    async check(root, t) {
      const f = t.$('label.gk-field.gk-is-bad')!;
      if (f?.querySelector(':scope > span')?.textContent !== 'Work email' || !f.querySelector(':scope > input.gk-input.gk-input--sm[type="email"]') || f.querySelector('.gk-field__hint')?.textContent !== 'We only use it for reminders.') return 'field()/input() markup differs';
      if (!t.$('.gk-field.slotted > span > .gk-badge') || !t.$('.gk-field.slotted .gk-field__hint > b')) return '#label / #hint slots';
      await t.type('input.gk-input', 'a@b');
      if (t.logged.at(-1)?.[0] !== 'a@b') return '@input did not run';
      const ta = t.$<HTMLTextAreaElement>('textarea.gk-input')!;
      if (ta.style.resize !== 'none') return 'auto-grow box should not be resizable';
      const h0 = ta.offsetHeight;
      await t.type(ta, '1\n2\n3');
      if (ta.offsetHeight <= h0) return 'textarea did not grow';
      await t.type(ta, '\n4\n5\n6\n7');
      if (ta.style.overflowY !== 'auto') return 'textarea did not stop growing at 4 lines';
    },
  },
  {
    name: 'Input & Textarea · v-model',
    template: `<Input v-model="email" class="a" /><Input v-model.trim="name" class="b" /><Input v-model.number="days" type="number" class="c" />
      <Input default-value="Pim" class="d" /><Textarea v-model="note" :auto-grow="true" />
      <b id="out">{{ JSON.stringify([email, name, days, note]) }}</b>`,
    setup: () => ({ email: ref('pim@shop.com'), name: ref(''), days: ref(2), note: ref('Brakes') }),
    async check(root, t) {
      const [a, b, c, d] = t.$$<HTMLInputElement>('input.gk-input');
      const ta = t.$<HTMLTextAreaElement>('textarea')!;
      if (a.value !== 'pim@shop.com' || c.value !== '2' || d.value !== 'Pim' || ta.value !== 'Brakes') return 'start values: ' + [a.value, c.value, d.value, ta.value];
      await t.type(a, 'x'); await t.type(b, '  Tom '); await t.type(c, '1'); await t.type(ta, '!'); await t.type(d, 'a'); await t.tick();
      const out = t.$('#out')!.textContent;
      if (out !== JSON.stringify(['pim@shop.comx', 'Tom', 21, 'Brakes!'])) return 'v-model (with .trim / .number) wrong: ' + out;
      if ((d.value as string) !== 'Pima') return 'default-value box does not keep its own text';
      t.state.email.value = 'ann@shop.com'; t.state.note.value = 'Chain\noil'; await t.tick();
      if ((a.value as string) !== 'ann@shop.com' || (ta.value as string) !== 'Chain\noil' || t.$('input.gk-input') !== a || t.$('textarea') !== ta) return 'model change not shown in place';
    },
  },
] satisfies Fixture[];
