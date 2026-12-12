import { ref } from 'vue';
import type { Fixture } from './fixture';

const exp = (el: Element | null | undefined) => el?.getAttribute('aria-expanded');

const FAQ = [
  { id: 'helmet', title: 'Is a helmet included?', answer: 'Yes, two helmets come with every bike.' },
  { id: 'fuel', title: 'Fuel policy', sub: 'Full to full', answer: 'Bring it back with a full tank.' },
  { id: 'deposit', title: 'Deposit', answer: '฿3,000, returned at drop-off.' },
];
const COLS = [{ id: 'todo', title: 'To do' }, { id: 'doing', title: 'Doing', limit: 3 }, { id: 'done', title: 'Done' }];
const TASKS = [
  { id: 't1', column: 'todo', title: 'Service Honda Click' },
  { id: 't2', column: 'todo', title: 'Replace NMAX tyres' },
  { id: 't3', column: 'doing', title: 'Wash Vespa' },
];
const RIDERS = Array.from({ length: 2000 }, (_, i) => ({ id: i + 1, name: `Rider ${i + 1}` }));

const DOT = 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="8" height="6"><rect width="8" height="6" fill="#5b4cf0"/></svg>');
const setField = (el: HTMLInputElement | HTMLTextAreaElement, v: string) => { el.value = v; el.setSelectionRange(v.length, v.length); el.dispatchEvent(new Event('input', { bubbles: true })); };

export default [
  /* ---------- Accordion ---------- */
  {
    name: 'Accordion · v-model, slots',
    template: `<Accordion ref="r" v-model="open" :items="faq" class="faq" @change="(v) => log(v)">
        <template #title="{ item }"><span class="faq-t">{{ item.title }}</span></template>
        <template #content="{ item }"><p class="faq-a">{{ item.answer }}</p></template>
      </Accordion>
      <output>{{ open.join(',') }}</output>`,
    setup: () => ({ open: ref<(string | number)[]>(['helmet']), faq: FAQ, r: ref<any>(null) }),
    async check(root, t) {
      const btns = t.$$('.gk-acc .gk-acc__item .gk-acc__btn');
      if (btns.length !== 3 || !t.$('.gk-acc.gk-acc--lines.gk-acc--chevron')) return 'markup differs from accordion()';
      if (!t.$('[data-gecko="Accordion"] > div.faq > .gk-acc')) return 'class not on the element';
      if (t.$('.gk-acc__item[data-id="helmet"] .gk-acc__body .faq-a')?.textContent !== 'Yes, two helmets come with every bike.') return '#content not inside the panel';
      if (t.$('.gk-acc__item[data-id="fuel"] .gk-acc__title .faq-t')?.textContent !== 'Fuel policy') return '#title not inside the heading';
      if (!t.$('.gk-acc__item[data-id="fuel"] .gk-acc__sub')) return 'sub missing';
      if (exp(btns[0]) !== 'true' || exp(btns[1]) !== 'false') return 'v-model not applied';
      const acc = t.$('.gk-acc');
      await t.click(btns[1]); await t.sleep(80);
      if (t.$('output')!.textContent !== 'fuel' || JSON.stringify(t.logged.at(-1)?.[0]) !== '["fuel"]') return `click: change gave ${JSON.stringify(t.logged)}`;
      t.state.open.value = ['deposit']; await t.tick(); await t.sleep(60);
      if (exp(btns[2]) !== 'true' || exp(btns[1]) !== 'false') return 'v-model change not applied';
      if (t.$('.gk-acc') !== acc) return 'remounted';
      if (t.logged.length !== 1) return 'a v-model change called @change';
      t.state.r.value.closeAll(); await t.sleep(80);
      if (exp(btns[2]) !== 'false') return 'ref closeAll() did nothing';
    },
  },
  {
    name: 'Accordion · default-value, cards, text content',
    template: `<Accordion look="cards" marker="plus" multiple :default-value="['fuel']"
      :items="[{ id: 'helmet', title: 'Helmet?', content: 'Two helmets.' }, { id: 'fuel', title: 'Fuel', content: 'Full to full.' }]" />`,
    async check(root, t) {
      if (!t.$('.gk-acc.gk-acc--cards.gk-acc--plus')) return 'look / marker not applied';
      if (t.$('.gk-acc__item[data-id="fuel"] .gk-acc__title')?.textContent !== 'Fuel') return 'text title';
      if (t.$('.gk-acc__item[data-id="fuel"] .gk-acc__body')?.textContent?.trim() !== 'Full to full.') return 'text content not in the panel';
      const b = t.$$('.gk-acc__btn');
      if (exp(b[1]) !== 'true') return 'default-value ignored';
      await t.click(b[0]); await t.sleep(60);
      if (exp(b[0]) !== 'true' || exp(b[1]) !== 'true') return 'multiple: both should be open';
    },
  },

  /* ---------- Carousel ---------- */
  {
    name: 'Carousel · v-model, slides from the default slot',
    template: `<Carousel ref="r" v-model="i" label="Bikes" @change="(n) => log(n)">
        <div v-for="b in bikes" :key="b" class="bike-slide" style="height: 120px"><b>{{ b }}</b></div>
      </Carousel>
      <output>{{ i }}</output>`,
    setup: () => ({ i: ref(0), bikes: ['Honda Click', 'Yamaha NMAX', 'Vespa Sprint'], r: ref<any>(null) }),
    async check(root, t) {
      const slides = t.$$('.gk-cr .gk-cr__track > .gk-cr__slide');
      if (slides.length !== 3 || slides[1].querySelector('.bike-slide')?.textContent !== 'Yamaha NMAX') return 'children are not the slides';
      if (t.$$('.gk-cr__dot').length !== 3) return 'no dots';
      const track = t.$('.gk-cr__track');
      await t.click('.gk-cr__arrow--next'); await t.sleep(60);
      if (t.$('output')!.textContent !== '1' || t.logged[0]?.[0] !== 1) return 'next did not call @change(1)';
      t.state.i.value = 2; await t.tick(); await t.sleep(60);
      if (!t.$$('.gk-cr__dot')[2].classList.contains('gk-is-on')) return 'v-model change not applied';
      if (t.$('.gk-cr__track') !== track) return 'remounted';
      if (t.logged.length !== 1) return 'v-model change echoed @change';
      if (t.state.r.value.index !== 2 || t.state.r.value.count !== 3) return 'ref handle';
    },
  },
  {
    name: 'Carousel · slides added later',
    template: `<Carousel :default-value="1" :arrows="false"><div v-for="b in bikes" :key="b" class="s">{{ b }}</div></Carousel>
      <button type="button" class="more" @click="bikes.push('PCX')">more</button>`,
    setup: () => ({ bikes: ref(['Click', 'NMAX']) }),
    async check(root, t) {
      if (t.$('.gk-cr__arrow')) return 'arrows=false ignored';
      if (!t.$$('.gk-cr__dot')[1]?.classList.contains('gk-is-on')) return 'default-value ignored';
      await t.click('.more'); await t.tick(); await t.sleep(60);
      const s = t.$$('.gk-cr__slide');
      if (s.length !== 3 || s[2].querySelector('.s')?.textContent !== 'PCX') return 'new slide not drawn: ' + s.length;
    },
  },

  /* ---------- BeforeAfter ---------- */
  {
    name: 'BeforeAfter · slots',
    template: `<BeforeAfter :default-value="30" ratio="16/9" @change="(v) => log(v)">
        <template #before><div class="old" style="background: #999; height: 100%">old</div></template>
        <template #after><div class="new" style="background: #5b4cf0; height: 100%">new</div></template>
      </BeforeAfter>`,
    async check(root, t) {
      if (!t.$('.gk-ba .gk-ba__before .old') || !t.$('.gk-ba .gk-ba__after .new')) return 'sides not drawn from the slots';
      const hd = t.$('.gk-ba__handle[role="slider"]')!;
      if (hd.getAttribute('aria-valuenow') !== '30') return 'default-value ignored';
      await t.key(hd, 'End'); await t.sleep(450);
      if (hd.getAttribute('aria-valuenow') !== '100' || t.logged.at(-1)?.[0] !== 100) return 'End key did not move it';
    },
  },
  {
    name: 'BeforeAfter · v-model, text sides',
    template: `<BeforeAfter v-model="pos" before="Scratched" after="Repaired" :labels="false" /><output>{{ pos }}</output>`,
    setup: () => ({ pos: ref(40) }),
    async check(root, t) {
      if (t.$('.gk-ba__before')?.textContent?.includes('Scratched') !== true || t.$('.gk-ba__after')?.textContent?.includes('Repaired') !== true) return 'text sides';
      const hd = t.$('.gk-ba__handle')!, ba = t.$('.gk-ba');
      if (hd.getAttribute('aria-valuenow') !== '40') return 'v-model not applied';
      t.state.pos.value = 70; await t.tick(); await t.sleep(450);
      if (hd.getAttribute('aria-valuenow') !== '70') return 'v-model change not applied: ' + hd.getAttribute('aria-valuenow');
      if (t.$('.gk-ba') !== ba) return 'remounted';
      await t.key(hd, 'Home'); await t.sleep(450);
      if (t.$('output')!.textContent !== '0') return 'v-model not updated from a key: ' + t.$('output')!.textContent;
    },
  },

  /* ---------- Tree ---------- */
  {
    name: 'Tree · default-value',
    template: `<Tree label="Fleet" default-value="click" @select="(ids) => log(ids)" :items="items" />`,
    setup: () => ({ items: [{ id: 'scooters', label: 'Scooters', open: true, children: [{ id: 'click', label: 'Honda Click' }, { id: 'nmax', label: 'Yamaha NMAX' }] }, { id: 'cars', label: 'Cars', children: [] }] }),
    async check(root, t) {
      if (!t.$('.gk-tv ul.gk-tv__list[role="tree"]')) return 'markup differs from tree()';
      const rows = t.$$('.gk-tv [role="treeitem"]');
      if (rows.length < 3) return `expected items, got ${rows.length}`;
      const item = (txt: string) => t.$$('.gk-tv__lb').find((l) => l.textContent === txt)!.closest('[role="treeitem"]')!;
      if (item('Honda Click').getAttribute('aria-selected') !== 'true') return 'default-value not selected';
      await t.click(item('Yamaha NMAX').querySelector('.gk-tv__row') as HTMLElement); await t.sleep(60);
      if (JSON.stringify(t.logged.at(-1)?.[0]) !== '["nmax"]') return `@select gave ${JSON.stringify(t.logged)}`;
    },
  },
  {
    name: 'Tree · v-model, v-model:checked',
    template: `<Tree v-model="picked" v-model:checked="ticked" checkable :items="items" @check="(ids) => log('check', ids)" />
      <output>{{ picked.join(',') }}|{{ ticked.join(',') }}</output>`,
    setup: () => ({
      picked: ref<string[]>(['click']), ticked: ref<string[]>([]),
      items: [{ id: 'scooters', label: 'Scooters', open: true, children: [{ id: 'click', label: 'Honda Click' }, { id: 'nmax', label: 'Yamaha NMAX' }] }],
    }),
    async check(root, t) {
      const item = (txt: string) => t.$$('.gk-tv__lb').find((l) => l.textContent === txt)!.closest('[role="treeitem"]')!;
      const tv = t.$('.gk-tv');
      if (item('Honda Click').getAttribute('aria-selected') !== 'true') return 'v-model not selected';
      await t.click(item('Yamaha NMAX').querySelector('.gk-tv__row') as HTMLElement); await t.sleep(60);
      if (!t.$('output')!.textContent!.startsWith('nmax|')) return 'v-model not updated by a click: ' + t.$('output')!.textContent;
      t.state.picked.value = ['click']; await t.tick();
      if (item('Honda Click').getAttribute('aria-selected') !== 'true' || item('Yamaha NMAX').getAttribute('aria-selected') === 'true') return 'v-model change not applied';
      t.state.ticked.value = ['nmax']; await t.tick();
      if (item('Yamaha NMAX').getAttribute('aria-checked') !== 'true') return 'v-model:checked not applied';
      if (t.logged.length) return 'a v-model:checked change called @check';
      if (t.$('.gk-tv') !== tv) return 'remounted';
      const box = item('Honda Click').querySelector<HTMLElement>('.gk-tv__row .gk-check.gk-tv__ck');
      if (!box) return 'no checkbox (checkable)';
      await t.click(box); await t.sleep(60);
      const ticked: string[] = t.state.ticked.value;
      if (!ticked.includes('click') || !ticked.includes('nmax')) return 'v-model:checked not updated by a tick: ' + t.$('output')!.textContent;
    },
  },

  /* ---------- DataGrid ---------- */
  {
    name: 'DataGrid',
    template: `<DataGrid :page-size="0" :search="false" @change="(r, k, v) => log(r.id, k, v)" :columns="columns" :rows="rows" />`,
    setup: () => ({
      columns: [{ key: 'plate', label: 'Plate' }, { key: 'rate', label: 'Rate / day', type: 'number', align: 'right' }, { key: 'ok', label: 'Ready', type: 'bool', edit: true }],
      rows: [{ id: 'a', plate: 'กข 1234', rate: 250, ok: false }, { id: 'b', plate: 'ขค 5678', rate: 300, ok: true }],
    }),
    async check(root, t) {
      if (!t.$('.gk-gd table.gk-gd__table tbody tr[data-id="a"]')) return 'markup differs from grid()';
      if (t.$('.gk-gd__search, .gk-gd input[type="search"]')) return 'search=false ignored';
      if (t.$$('tbody tr[data-id]').length !== 2) return 'rows missing';
      await t.click('tr[data-id="a"] .gk-check[data-bool]'); await t.sleep(60);
      if (JSON.stringify(t.logged[0]) !== '["a","ok",true]') return `@change gave ${JSON.stringify(t.logged)}`;
      await t.click('th[data-key="rate"] .gk-gd__sort'); await t.sleep(60);
      if (t.$('th[data-key="rate"]')!.getAttribute('aria-sort') !== 'ascending') return 'sort did not work';
    },
  },
  {
    name: 'DataGrid · rows update in place, row-key',
    template: `<DataGrid ref="g" :search="false" row-key="plate" :columns="[{ key: 'plate', label: 'Plate' }]" :rows="rows" />`,
    setup: () => ({ rows: ref([{ plate: 'A 1' }]), g: ref<any>(null) }),
    async check(root, t) {
      const table = t.$('table');
      if (!t.$('tbody tr[data-id="A 1"]')) return 'row-key not used as the id field';
      t.state.rows.value = [...t.state.rows.value, { plate: 'B 2' }]; await t.tick(); await t.sleep(80);
      if (t.$$('tbody tr[data-id]').length !== 2) return 'new rows not shown';
      if (t.$('table') !== table) return 'remounted';
      if (t.state.g.value.rows().length !== 2) return 'ref rows()';
    },
  },

  /* ---------- VirtualList ---------- */
  {
    name: 'VirtualList · v-model, #item slot',
    template: `<VirtualList ref="r" v-model="picked" :items="items" :height="240" :row-height="40" selectable label="Riders" @select="(it) => log(it.id)">
        <template #item="{ item }"><span class="rider">{{ item.name }}</span></template>
      </VirtualList>
      <output>{{ picked }}</output>`,
    setup: () => ({ items: ref(RIDERS), picked: ref<unknown>(3), r: ref<any>(null) }),
    async check(root, t) {
      const vp = t.$('.gk-vl .gk-vl__vp[role="listbox"]');
      if (!vp) return 'markup differs from virtualList()';
      const n = t.$$('.gk-vl__row').length;
      if (n < 5 || n > 30) return `expected only visible rows, got ${n}`;
      if (t.$('.gk-vl__row[data-i="0"] .rider')?.textContent !== 'Rider 1') return '#item not drawn';
      if (t.$('.gk-vl__row[data-i="2"]')!.getAttribute('aria-selected') !== 'true') return 'v-model not picked';
      await t.click('.gk-vl__row[data-i="0"]'); await t.sleep(60);
      if (t.logged.at(-1)?.[0] !== 1 || t.$('output')!.textContent !== '1') return `@select gave ${JSON.stringify(t.logged)}, v-model ${t.$('output')!.textContent}`;
      t.state.picked.value = 5; await t.tick(); await t.sleep(60);
      if (t.$('.gk-vl__row[data-i="4"]')!.getAttribute('aria-selected') !== 'true') return 'v-model change not applied';
      if (t.logged.length !== 1) return 'v-model change called @select';
      vp.scrollTop = 4000; vp.dispatchEvent(new Event('scroll')); await t.sleep(120);
      if (!t.$$('.gk-vl__row .rider').some((x) => /Rider 1\d\d/.test(x.textContent || ''))) return 'scrolled rows not drawn';
      t.state.items.value = RIDERS.slice(0, 3); await t.tick(); await t.sleep(80);
      if (t.$$('.gk-vl__row').length !== 3 || t.$('.gk-vl') !== vp.parentElement) return 'items update not in place';
      if (t.$$('.gk-vl__row .rider').map((x) => x.textContent).join() !== 'Rider 1,Rider 2,Rider 3') return 'rows after update';
      if (t.state.r.value.count !== 3) return 'ref count';
    },
  },
  {
    name: 'VirtualList · auto height, string render',
    template: `<VirtualList :items="50" row-height="auto" :height="200" :render="(i) => 'Row ' + (i + 1)" />`,
    check: (root, t) => (t.$('.gk-vl.gk-vl--auto .gk-vl__row')?.textContent === 'Row 1' ? '' : 'string render not drawn'),
  },
  {
    name: 'VirtualList · auto height, #item slot',
    template: `<VirtualList :items="items" row-height="auto" :height="200"><template #item="{ item, index }"><p class="gk-r" style="margin: 0; padding: 12px">{{ index }} · {{ item }}</p></template></VirtualList>`,
    setup: () => ({ items: Array.from({ length: 100 }, (_, i) => `Bike ${i + 1}`) }),
    async check(root, t) {
      await t.sleep(60);
      const r = t.$('.gk-vl.gk-vl--auto .gk-vl__row .gk-r');
      if (r?.textContent !== '0 · Bike 1') return 'slot row not drawn: ' + r?.textContent;
      const row = r.closest('.gk-vl__row') as HTMLElement;
      if (row.getBoundingClientRect().height < 20) return 'auto row not measured after the slot drew it';
    },
  },

  /* ---------- Timeline ---------- */
  {
    name: 'Timeline',
    template: `<Timeline title="Fleet" :rows="[{ id: 'click', label: 'Honda Click' }, { id: 'nmax', label: 'Yamaha NMAX' }]" :items="items" from="2026-12-01" today="2026-12-02" :days="10" />`,
    setup: () => ({ items: ref([{ id: 'b1', row: 'click', start: '2026-12-03', end: '2026-12-06', label: 'Anna' }]) }),
    async check(root, t) {
      if (!t.$('.gk-tl')) return 'markup differs from timeline()';
      if (!t.$('.gk-tl')!.textContent!.includes('Fleet') || t.$('[title="Fleet"]')) return 'title should be the timeline heading, not a tooltip';
      const bars = () => t.$$('.gk-tl__bar');
      if (bars().length !== 1) return `expected 1 bar, got ${bars().length}`;
      const tl = t.$('.gk-tl');
      t.state.items.value = [...t.state.items.value, { id: 'b2', row: 'nmax', start: '2026-12-04', end: '2026-12-05', label: 'Ben' }];
      await t.tick(); await t.sleep(80);
      if (bars().length !== 2) return 'added booking not drawn';
      if (t.$('.gk-tl') !== tl) return 'remounted';
    },
  },

  /* ---------- Calendar ---------- */
  {
    name: 'Calendar · v-model',
    template: `<Calendar v-model="day" v-model:month="month" today="2026-12-05" :events="events" @day="(d) => log(d.getDate())" />`,
    setup: () => ({ day: ref<Date | string>('2026-12-04'), month: ref<Date | string>('2026-12-01'), events: ref([{ id: 'e1', title: 'Pick-up: Click', start: '2026-12-04', tone: 'good' }]) }),
    async check(root, t) {
      if (!t.$('.gk-cal [role="grid"]')) return 'markup differs from calendar()';
      if (!t.$('.gk-cal')!.textContent!.includes('Pick-up: Click')) return 'event not shown';
      const cal = t.$('.gk-cal');
      t.state.events.value = [...t.state.events.value, { id: 'e2', title: 'Return: NMAX', start: '2026-12-10', tone: 'bad' }]; await t.tick(); await t.sleep(80);
      if (!t.$('.gk-cal')!.textContent!.includes('Return: NMAX')) return 'new event not shown';
      if (t.$('.gk-cal') !== cal) return 'remounted';
      t.state.day.value = '2026-12-20'; await t.tick(); await t.sleep(80);
      if (t.$('.gk-cal') !== cal) return 'remounted on v-model';
      const sel = t.$('.gk-cal [aria-selected="true"]');
      if (!sel || !/20/.test(sel.textContent || '')) return 'v-model change not selected';
      if (t.logged.length) return 'a v-model change called @day';
      const d12 = t.$$<HTMLElement>('.gk-cal__cell[role="gridcell"]:not(.gk-is-out)').find((x) => x.querySelector('.gk-cal__dn')?.textContent === '12');
      if (!d12) return 'no day 12';
      await t.click(d12.querySelector('.gk-cal__date')); await t.sleep(60);
      if (!(t.state.day.value instanceof Date) || t.state.day.value.getDate() !== 12) return 'v-model not updated by a click: ' + t.state.day.value;
      await t.click('.gk-cal__next'); await t.sleep(80);
      const m = t.state.month.value;
      if (!(m instanceof Date) || m.getMonth() !== 0) return 'v-model:month not updated: ' + m;
    },
  },

  /* ---------- Swipe ---------- */
  {
    name: 'SwipeActions + SwipeItem',
    template: `<SwipeActions class="gk-card gk-card--flush" @action="(a, ctx) => log(a, ctx.id)">
        <SwipeItem v-for="id in rows" :key="id" :id="id" :start="[{ id: 'read', label: 'Read', icon: 'mail', tone: 'accent' }]"
          :end="[{ id: 'delete', label: 'Delete', icon: 'trash', tone: 'bad', remove: true }, { id: 'flag', label: 'Flag', icon: 'flag', tone: 'warn' }]">
          <div style="padding: 14px" class="row-body">Booking {{ id }}<button type="button" class="drop-row" @click="rows = rows.filter((x) => x !== id)">x</button></div>
        </SwipeItem>
      </SwipeActions>`,
    setup: () => ({ rows: ref(['b1', 'b2']) }),
    async check(root, t) {
      const rows = t.$$('.gk-swp');
      if (!t.$('div.gk-card.gk-card--flush > .gk-swp')) return 'list element / class';
      if (rows.length !== 2 || !t.$('.gk-swp[data-id="b1"] > .gk-swp__main[tabindex="0"] .row-body')) return 'markup differs from swipeItem()';
      if (t.$$('.gk-swp[data-id="b1"] .gk-swp__acts--end .gk-swp__act').map((b) => b.dataset.act).join() !== 'flag,delete') return 'end actions not reversed like swipeItem()';
      if (!t.$('.gk-swp[data-id="b1"] [data-act="delete"].gk-swp__act--bad[data-remove] .gk-swp__in svg.gk-ico + .gk-swp__lb')) return 'action button markup';
      const main = t.$('.gk-swp[data-id="b1"] .gk-swp__main')!;
      await t.key(main, 'ArrowLeft'); await t.sleep(500);
      if (!rows[0].classList.contains('gk-is-open')) return 'ArrowLeft did not open the row';
      await t.click(t.$('.gk-swp[data-id="b1"] [data-act="delete"]')); await t.sleep(900);
      if (JSON.stringify(t.logged[0]) !== '["delete","b1"]') return `@action gave ${JSON.stringify(t.logged)}`;
      if (!rows[0].hidden) return 'removed row should be hidden';
      await t.click('.gk-swp[data-id="b2"] .drop-row'); await t.tick();
      if (t.$$('.gk-swp').length !== 1) return 'Vue could not drop a row';
    },
  },
  {
    name: 'SwipeActions · ref, as="ul"',
    template: `<SwipeActions ref="sw" as="ul" class="plain-list" style="list-style: none; padding: 0">
        <SwipeItem id="x" look="icons" label="Booking X" :end="[{ id: 'del', label: 'Delete', icon: 'trash', tone: 'bad' }]"><p style="margin: 0; padding: 12px">Booking X</p></SwipeItem>
      </SwipeActions>`,
    setup: () => ({ sw: ref<any>(null) }),
    async check(root, t) {
      if (!t.$('ul.plain-list > .gk-swp.gk-swp--icons[data-id="x"] > .gk-swp__main[aria-label="Booking X"]')) return 'as / look / label';
      t.state.sw.value.open('x', 'end'); await t.sleep(500);
      if (!t.$('.gk-swp')!.classList.contains('gk-is-open')) return 'ref open() did nothing';
      if (t.state.sw.value.openRow !== t.$('.gk-swp')) return 'ref openRow';
      t.state.sw.value.close(); await t.sleep(500);
      if (t.$('.gk-swp')!.classList.contains('gk-is-open')) return 'ref close() did nothing';
    },
  },

  /* ---------- Kanban ---------- */
  {
    name: 'Kanban · #card slot, in-place updates',
    template: `<Kanban :columns="cols" :cards="cards" @open="(c) => log('open', c.id)">
        <template #card="{ card }"><b class="task">{{ card.title }}</b></template>
      </Kanban>`,
    setup: () => ({ cols: COLS, cards: ref(TASKS.map((c) => ({ ...c }))) }),
    async check(root, t) {
      if (t.$$('.gk-kb .gk-kb__col').length !== 3) return 'markup differs from kanban()';
      if (t.$$('.gk-kb__card .task').length !== 3) return '#card not drawn in the cards';
      const board = t.$('.gk-kb');
      const t1 = t.$('.gk-kb__card[data-id="t1"]');
      await t.click(t1); await t.sleep(60);
      if (JSON.stringify(t.logged[0]) !== '["open","t1"]') return `@open gave ${JSON.stringify(t.logged)}`;
      const cards = t.state.cards;
      cards.value = [...cards.value, { id: 't4', column: 'done', title: 'Insurance renewed' }]; await t.tick(); await t.sleep(500);
      if (!t.$('.gk-kb__col[data-col="done"] .gk-kb__card[data-id="t4"] .task')) return 'added card not drawn';
      cards.value = cards.value.map((c: any) => (c.id === 't1' ? { ...c, column: 'done' } : c)); await t.tick(); await t.sleep(500);
      if (!t.$('.gk-kb__col[data-col="done"] .gk-kb__card[data-id="t1"] .task')) return 'moved card not in its new column';
      if (t.$('.gk-kb__card[data-id="t1"]') !== t1) return 'moved card was drawn again instead of moved';
      cards.value.find((c: any) => c.id === 't2').title = 'Tyres done'; await t.tick(); await t.sleep(100);
      if (t.$('.gk-kb__card[data-id="t2"] .task')?.textContent !== 'Tyres done') return 'card content not updated';
      cards.value = cards.value.filter((c: any) => c.id !== 't3'); await t.tick(); await t.sleep(700);
      if (t.$('.gk-kb__card[data-id="t3"]')) return 'removed card still there';
      if (t.$('.gk-kb') !== board) return 'remounted';
    },
  },
  {
    name: 'Kanban · built-in card',
    template: `<Kanban :columns="cols" :cards="[{ id: 'x', column: 'doing', title: 'Oil change', text: 'Click #12', tags: ['Service'] }]" />`,
    setup: () => ({ cols: COLS }),
    check: (root, t) => (t.$('.gk-kb__card .gk-kb__title')?.textContent === 'Oil change' ? '' : 'built-in card not drawn'),
  },

  /* ---------- Notifications ---------- */
  {
    name: 'Notifications',
    template: `<Notifications :items="items" :height="300" @open="(n) => log('open', n.id)" @change="(n) => log('unread', n)" />`,
    setup: () => ({ items: ref([
      { id: 'n1', title: 'New booking', body: 'Anna booked the Click for 3 days', time: Date.now() - 6e4 },
      { id: 'n2', title: 'Late return', body: 'NMAX is 2 hours late', time: Date.now() - 36e5, read: true },
    ]) }),
    async check(root, t) {
      if (!t.$('.gk-nf .gk-nf__groups')) return 'markup differs from notifications()';
      const nf = t.$('.gk-nf');
      if (!nf!.textContent!.includes('New booking')) return 'items not shown';
      const items = t.state.items;
      items.value = [{ id: 'n3', title: 'Paid', body: '฿1,200 received', time: Date.now() }, ...items.value]; await t.tick(); await t.sleep(600);
      if (!t.$('.gk-nf')!.textContent!.includes('฿1,200 received')) return 'new item not added';
      items.value = items.value.filter((n: any) => n.id !== 'n2'); await t.tick(); await t.sleep(700);
      if (t.$('.gk-nf')!.textContent!.includes('NMAX is 2 hours late')) return 'removed item still there';
      if (t.$('.gk-nf') !== nf) return 'remounted';
    },
  },

  /* ---------- Activity ---------- */
  {
    name: 'Activity',
    template: `<Activity :items="items" intro />`,
    setup: () => ({ items: ref<any[]>([{ id: 'a1', who: 'Pim', what: 'checked the Click in', time: Date.now() - 6e5, icon: 'check', tone: 'good' }]) }),
    async check(root, t) {
      if (!t.$('.gk-act ol.gk-act__list')) return 'markup differs from activity()';
      const ol = t.$('.gk-act__list');
      t.state.items.value = [{ id: 'a2', who: 'Somchai', what: 'took the NMAX out', time: Date.now() }, ...t.state.items.value]; await t.tick(); await t.sleep(600);
      if (!t.$('.gk-act')!.textContent!.includes('took the NMAX out')) return 'new event not added';
      if (t.$('.gk-act__list') !== ol) return 'remounted';
    },
  },

  /* ---------- Pagination ---------- */
  {
    name: 'Pagination · v-model',
    template: `<Pagination ref="p" v-model="page" :total="total" @change="(p) => log(p)" /><output>{{ page }}</output>`,
    setup: () => ({ page: ref(1), total: ref(240), p: ref<any>(null) }),
    async check(root, t) {
      if (!t.$('nav.gk-pgn .gk-pgn__nums .gk-pgn__list')) return 'markup differs from pagination()';
      const nav = t.$('nav.gk-pgn');
      await t.click('.gk-pgn__next'); await t.tick();
      if (t.$('output')!.textContent !== '2' || t.logged[0]?.[0] !== 2) return 'next did not call @change(2)';
      t.state.page.value = 5; await t.tick();
      if (t.$('.gk-pgn__num[aria-current="page"]')?.textContent !== '5') return 'v-model change not applied';
      if (t.logged.length !== 1) return 'v-model change echoed @change';
      t.state.total.value = 25; await t.tick();
      if (t.$('output')!.textContent !== '3') return 'shrinking total did not report the clamped page';
      if (t.$('nav.gk-pgn') !== nav) return 'remounted';
      if (t.state.p.value.pages !== 3) return 'ref pages';
    },
  },
  {
    name: 'Pagination · default-value, v-model:page-size',
    template: `<Pagination :total="240" :default-value="3" v-model:page-size="size" /><output>{{ size }}</output>`,
    setup: () => ({ size: ref(10) }),
    async check(root, t) {
      if (t.$('.gk-pgn__num[aria-current="page"]')?.textContent !== '3') return 'default-value ignored';
      await t.click('.gk-pgn__next'); await t.tick();
      if (t.$('.gk-pgn__num[aria-current="page"]')?.textContent !== '4') return 'does not move on its own';
      const sel = t.$<HTMLSelectElement>('.gk-pgn .gk-pgn__size select');
      if (!sel) return 'no size list';
      sel.value = '20'; sel.dispatchEvent(new Event('change', { bubbles: true })); await t.tick();
      if (t.$('output')!.textContent !== '20') return 'v-model:page-size not updated: ' + t.$('output')!.textContent;
    },
  },

  /* ---------- Breadcrumbs ---------- */
  {
    name: 'Breadcrumbs',
    template: `<Breadcrumbs style="padding: 3px" :items="deep ? [{ label: 'Fleet' }, { label: 'Scooters' }, { label: 'Honda Click' }] : [{ label: 'Fleet' }, { label: 'Scooters' }]"
      @navigate="(it, i) => log(it.label, i)" />`,
    setup: () => ({ deep: ref(false) }),
    async check(root, t) {
      if (!t.$('nav.gk-bc ol.gk-bc__list')) return 'markup differs from breadcrumbs()';
      if ((t.$('[data-gecko="Breadcrumbs"] > div') as HTMLElement).style.padding !== '3px') return 'style not on the element';
      const nav = t.$('nav.gk-bc');
      t.state.deep.value = true; await t.tick(); await t.sleep(80);
      if (t.$('.gk-bc__cur')?.textContent !== 'Honda Click') return 'items change not applied';
      if (t.$('nav.gk-bc') !== nav) return 'remounted';
      await t.click('button.gk-bc__crumb'); await t.sleep(40);
      if (t.logged[0]?.[0] !== 'Fleet') return `@navigate gave ${JSON.stringify(t.logged)}`;
    },
  },

  /* ---------- Navbar ---------- */
  {
    name: 'Navbar',
    template: `<Navbar variant="row" :brand="{ name: 'Rent Easy' }" :links="[{ id: 'home', label: 'Home' }, { id: 'find', label: 'Find a bike' }]" :current="page"
      :quick="[{ id: 'bookings', label: 'My bookings', icon: 'calendar', count: n }]"
      :user="{ name: 'Pim W.', sub: 'Member', menu: [{ divider: true }, { id: 'out', label: 'Sign out', tone: 'bad' }] }"
      @navigate="(it) => log(it.id)" />
      <button type="button" class="go" @click="page = 'find'">go</button>
      <button type="button" class="bump" @click="n = 5">bump</button>`,
    setup: () => ({ page: ref('home'), n: ref(2) }),
    async check(root, t) {
      if (!t.$('header > .gk-nbar.gk-nbar--row')) return 'markup differs from navbar()';
      const bar = t.$('.gk-nbar');
      await t.click('.go'); await t.sleep(80);
      if (t.$('.gk-nbar__links [aria-current]')?.getAttribute('data-id') !== 'find') return 'current change not applied';
      if (t.$('.gk-nbar') !== bar) return 'current change redrew the bar';
      await t.click('.bump'); await t.sleep(80);
      if (t.$('[data-count="bookings"]')?.textContent !== '5') return 'count change not applied';
      if (t.$('.gk-nbar') !== bar) return 'count change redrew the bar';
      await t.click('.gk-nbar__me'); await t.sleep(60);
      if (t.$('.gk-nbar__menu')?.hidden !== false) return 'account menu did not open';
      await t.click('.gk-nbar__menu [data-id="out"]'); await t.sleep(40);
      if (t.logged[0]?.[0] !== 'out') return `onNavigate gave ${JSON.stringify(t.logged)}`;
    },
  },

  /* ---------- Skeleton ---------- */
  {
    name: 'Skeleton',
    template: `<Skeleton look="list" :rows="3" :loading="loading" label="Riders">
        <ul class="riders"><li v-for="r in riders" :key="r">{{ r }}</li></ul>
      </Skeleton>`,
    setup: () => ({ loading: ref(true), riders: ['Pim', 'Somchai', 'Anna'] }),
    async check(root, t) {
      if (!t.$('.gk-sk.gk-sk--list .gk-sk__ph .gk-sk__item')) return 'placeholders missing';
      if (t.$$('.gk-sk__real .riders li').length !== 3) return 'slot not inside the content box';
      if (t.$('.gk-sk__real')!.hidden !== true) return 'content should wait while loading';
      t.state.loading.value = false; await t.tick(); await t.sleep(900);
      if (t.$('.gk-sk__real')!.hidden || !t.$('.gk-sk__ph')!.hidden) return 'loading=false did not reveal';
      t.state.loading.value = true; await t.tick(); await t.sleep(600);
      if (t.$('.gk-sk__ph')!.hidden) return 'loading=true did not bring placeholders back';
    },
  },
  {
    name: 'Skeleton · loaded from the start',
    template: `<Skeleton look="card" :loading="false"><p class="ready">Ready</p></Skeleton>`,
    async check(root, t) {
      await t.sleep(200);
      if (!t.$('.gk-sk__real .ready') || t.$('.gk-sk__real')!.hidden) return 'content not shown';
    },
  },

  /* ---------- Alert ---------- */
  {
    name: 'Alert · v-model:open, message slot',
    template: `<Alert :tone="tone" :title="tone === 'bad' ? 'Could not save' : 'Saved'" dismissible v-model:open="open" @close="log('closed')"
        :actions="[{ label: 'Try again', primary: true, run: () => log('retry') }]">
        <span class="msg">The bike is <b>already booked</b> on those days.</span>
      </Alert>`,
    setup: () => ({ open: ref(true), tone: ref<'bad' | 'good'>('bad') }),
    async check(root, t) {
      if (!t.$('.gk-al.gk-al--soft.gk-al--bad .gk-al__body .msg b')) return 'message not inside the alert';
      if (t.$('[title]')) return 'title should be the heading, not a tooltip';
      const al = t.$('.gk-al');
      await t.click('.gk-al__act'); await t.sleep(40);
      if (t.logged[0]?.[0] !== 'retry') return 'action did not run';
      t.state.tone.value = 'good'; await t.tick(); await t.sleep(700);
      if (!t.$('.gk-al.gk-al--good') || t.$('.gk-al__title')!.textContent !== 'Saved') return 'tone / title not updated';
      if (t.$('.gk-al') !== al || !t.$('.gk-al__body .msg')) return 'remounted or lost the message';
      await t.click('.gk-al__x'); await t.sleep(700);
      if (t.$('.gk-al') || t.logged.at(-1)?.[0] !== 'closed') return 'did not close';
      if (t.state.open.value !== false) return 'v-model:open not set to false';
      t.state.open.value = true; await t.tick(); await t.sleep(700);
      if (!t.$('.gk-al .gk-al__body .msg')) return 'open=true did not bring it back with its message';
      t.state.open.value = false; await t.tick(); await t.sleep(700);
      if (t.$('.gk-al')) return 'open=false did not fold it away';
      if (t.logged.filter((l) => l[0] === 'closed').length !== 1) return '@close fired when the app closed it';
    },
  },
  {
    name: 'Alert · no message',
    template: `<Alert tone="warn" title="Insurance ends in 3 days" look="banner" :icon="false" />`,
    async check(root, t) {
      if (!t.$('.gk-al.gk-al--banner.gk-al--warn')) return 'markup differs from alert()';
      if (t.$('.gk-al__title')?.textContent !== 'Insurance ends in 3 days') return 'title';
    },
  },
  {
    name: 'Chat · messages, send and typing',
    template: `<Chat :messages="msgs" :people="people" :typing="who" :on-send="send" />
      <button type="button" class="reply" @click="msgs = [...msgs, { id: 3, from: 'pim', text: 'Great, see you soon' }]">reply</button>
      <button type="button" class="typing" @click="who = who ? false : ['pim']">typing</button>`,
    setup: ({ log }) => ({
      msgs: ref<any[]>([{ id: 1, from: 'pim', text: 'Hi! Is the bike ready?' }, { id: 2, from: 'me', text: 'Yes, all set.', status: 'read' }]),
      who: ref<any>(false), people: { pim: { name: 'Pim Wong', tone: 'rose' } },
      send: (text: string) => { log(text); return Promise.resolve(); },   // promises are made here: Vue templates cannot use Promise
    }),
    async check(root, t) {
      if (t.$$('.gk-chat__row').length !== 2 || !t.$('.gk-chat__row.gk-is-me')) return 'rows wrong';
      const inp = t.$<HTMLTextAreaElement>('.gk-chat__input')!;
      inp.focus(); setField(inp, 'On my way'); await t.click('.gk-chat__send'); await t.sleep(500);
      if (t.logged[0]?.[0] !== 'On my way' || t.$$('.gk-chat__row').length !== 3) return 'send did not work: ' + JSON.stringify(t.logged);
      await t.click('.reply'); await t.tick(); await t.sleep(400);
      if (!/Great, see you soon/.test(t.$('.gk-chat__log')!.textContent || '')) return 'new prop message not shown';
      await t.click('.typing'); await t.tick(); await t.sleep(500);
      const ty = t.$('.gk-chat__typing > div');
      if (!ty || ty.hidden) return 'typing did not show';
    },
  },
  {
    name: 'Countdown · ends',
    template: `<Countdown :to="to" labels="short" class="mine" @end="log('end')" />`,
    setup: () => ({ to: Date.now() + 1500 }),
    async check(root, t) {
      const cd = t.$('.mine > .gk-cd')!;
      if (!cd || cd.getAttribute('role') !== 'timer' || !t.$('.gk-cd__unit')) return 'no timer';
      await t.sleep(2600);
      if (!cd.classList.contains('gk-is-ended')) return 'not ended';
      if (t.logged.filter((x) => x[0] === 'end').length !== 1) return 'end: ' + JSON.stringify(t.logged);
    },
  },
  {
    name: 'CompareTable · v-model',
    template: `<CompareTable v-model="plan" :plans="plans" :features="feats" highlight="plus" @select="(p) => log(p.id)" /><output>{{ plan }}</output>`,
    setup: () => ({
      plan: ref<any>(null),
      plans: [{ id: 'basic', name: 'Basic', price: '฿250' }, { id: 'plus', name: 'Plus', price: '฿390' }, { id: 'pro', name: 'Pro', price: '฿520' }],
      feats: [{ group: 'Ride' }, { label: 'Helmet', values: { basic: true, plus: true, pro: true } }, { label: 'Insurance', values: [false, 'Basic', 'Full'] }],
    }),
    async check(root, t) {
      if (!t.$('table.gk-cmp__table') || t.$$('th.gk-cmp__plan').length !== 3 || !t.$('th.gk-is-featured[data-plan="plus"]')) return 'table markup wrong';
      await t.click('.gk-cmp__cta[data-plan="pro"]'); await t.sleep(300); await t.tick();
      if (t.$('output')!.textContent !== 'pro') return 'choosing did not reach v-model: ' + t.$('output')!.textContent;
      t.state.plan.value = 'basic'; await t.tick(); await t.sleep(200);
      if (t.$('.gk-cmp__cta[data-plan="basic"]')!.getAttribute('aria-pressed') !== 'true') return 'v-model did not choose';
      if (t.logged.length !== 1) return 'select fired for a v-model change';
    },
  },

  /* ---------- marketplace ---------- */
  {
    name: 'Checklist · v-model, tick and add',
    template: `<Checklist v-model="items" title="Before handover" @change="(list) => log(list.filter((x) => x.done).length)" /><output>{{ items.length }}/{{ items.filter((x) => x.done).length }}</output>`,
    setup: () => ({ items: ref<any[]>([{ id: 'tyres', text: 'Check the tyres', done: true }, { id: 'lights', text: 'Test the lights', done: false }, { id: 'helmet', text: 'Pack two helmets', done: false }]) }),
    async check(root, t) {
      const list = t.$('.gk-cl__list');
      if (!list || t.$$('.gk-cl__item').length !== 3 || t.$$('.gk-cl__item.gk-is-done').length !== 1) return 'items not drawn';
      await t.click('.gk-cl__item[data-id="lights"] .gk-cl__check'); await t.sleep(300); await t.tick();
      if (t.$('output')!.textContent !== '3/2') return 'tick did not reach v-model: ' + t.$('output')!.textContent;
      const inp = t.$<HTMLInputElement>('.gk-cl__input')!;
      inp.focus(); setField(inp, 'Fill the tank'); inp.form!.requestSubmit(); await t.sleep(400); await t.tick();
      if (t.$('output')!.textContent !== '4/2' || t.state.items.value[3]?.text !== 'Fill the tank') return 'add did not reach v-model: ' + t.$('output')!.textContent;
      const n = t.logged.length;
      t.state.items.value = t.state.items.value.map((x: any) => (x.id === 'helmet' ? { ...x, done: true } : x)); await t.tick(); await t.sleep(400);
      if (t.$$('.gk-cl__item.gk-is-done').length !== 3) return 'a new v-model did not tick in place';
      if (t.$('.gk-cl__list') !== list) return 'drawn again for a v-model change with the same ids';
      if (t.logged.length !== n) return 'change fired for a v-model change';
    },
  },
  {
    name: 'Gantt · v-model, move a bar with the keyboard',
    template: `<Gantt v-model="tasks" from="2030-03-01" to="2030-03-31" today="2030-03-05" :scroll-to-today="false" @change="(list, t) => log(t.id, t.start)" />`,
    setup: () => ({
      tasks: ref<any[]>([
        { id: 'svc', name: 'Service fleet', start: '2030-03-02', end: '2030-03-05', progress: 40, group: 'Workshop', who: 'Tom' },
        { id: 'tyre', name: 'New tyres', start: '2030-03-07', end: '2030-03-09', deps: ['svc'], group: 'Workshop' },
        { id: 'open', name: 'Season opens', start: '2030-03-12', milestone: true },
      ]),
    }),
    async check(root, t) {
      await t.sleep(200);
      const body = t.$('.gk-gt__body');
      if (!body || t.$$('.gk-gt__bar').length !== 3 || !t.$('.gk-gt__bar--ms')) return 'bars not drawn';
      const bar = t.$<HTMLElement>('.gk-gt__bar[data-id="svc"]')!;
      bar.focus(); await t.key(bar, 'ArrowRight'); await t.sleep(400); await t.tick();
      const svc = t.state.tasks.value.find((x: any) => x.id === 'svc');
      if (svc.start !== '2030-03-03' || svc.end !== '2030-03-06') return 'move did not reach v-model: ' + JSON.stringify(svc);
      if (t.logged[0]?.[0] !== 'svc') return 'change not emitted: ' + JSON.stringify(t.logged);
      const n = t.logged.length;
      t.state.tasks.value = t.state.tasks.value.map((x: any) => (x.id === 'svc' ? { ...x, progress: 90 } : x)); await t.tick(); await t.sleep(700);
      const fill = t.$<HTMLElement>('.gk-gt__bar[data-id="svc"] .gk-gt__fill');
      if (!fill || Math.round(parseFloat(fill.style.width)) !== 90) return 'a new v-model did not change the progress: ' + fill?.style.width;
      if (t.$('.gk-gt__body') !== body) return 'drawn again for a progress change';
      if (t.logged.length !== n) return 'change fired for a v-model change';
    },
  },
  {
    name: 'PriceSummary · extras and props',
    template: `<PriceSummary ref="ps" :rate="350" :units="units" :extras="[{ id: 'helmet', label: 'Second helmet', price: 40, on: false }, { id: 'clean', label: 'Cleaning', price: 100, per: 'once' }]"
        toggle-extras :format="(n) => '฿' + n.toLocaleString()" @change="(s) => log(s.total)" />`,
    setup: () => ({ units: ref(3), ps: ref<any>(null) }),
    async check(root, t) {
      await t.sleep(200);
      const box = t.$('.gk-ps');
      if (!box || t.state.ps.value?.total !== 1150) return 'first total wrong: ' + t.state.ps.value?.total;
      await t.click('.gk-ps__tick[data-extra="helmet"]'); await t.sleep(300);
      if (t.logged[0]?.[0] !== 1270) return 'ticking an extra did not change the total: ' + JSON.stringify(t.logged);
      t.state.units.value = 4; await t.tick(); await t.sleep(300);
      if (t.state.ps.value.total !== 1660) return 'a new units prop did not update the total: ' + t.state.ps.value.total;
      if (t.$('.gk-ps') !== box) return 'drawn again for a new units prop';
      if (t.logged.length !== 1) return 'change fired for a prop change';
    },
  },
  {
    name: 'ReviewSummary · v-model filter',
    template: `<ReviewSummary v-model="stars" :counts="counts" :aspects="[{ label: 'Cleanliness', score: 4.9 }, { label: 'Value', score: 4.6 }]" @filter="(s) => log(s)" /><output>{{ stars }}</output>`,
    setup: () => ({ stars: ref<number | null>(null), counts: ref<any>({ 5: 120, 4: 31, 3: 6, 2: 0, 1: 2 }) }),
    async check(root, t) {
      await t.sleep(300);
      const box = t.$('.gk-rvs');
      if (!box || t.$$('.gk-rvs__bar').length !== 5 || t.$$('.gk-rvs__asp').length !== 2) return 'markup wrong';
      if (!t.$<HTMLButtonElement>('.gk-rvs__bar[data-s="2"]')!.disabled) return 'an empty bar should be off';
      await t.click('.gk-rvs__bar[data-s="5"]'); await t.tick();
      if (t.$('output')!.textContent !== '5' || t.logged[0]?.[0] !== 5) return 'tap did not filter: ' + t.$('output')!.textContent;
      t.state.stars.value = 4; await t.tick();
      if (t.$('.gk-rvs__bar[data-s="4"]')!.getAttribute('aria-pressed') !== 'true') return 'a new v-model did not filter';
      t.state.counts.value = { 5: 130, 4: 31, 3: 6, 2: 1, 1: 2 }; await t.tick(); await t.sleep(300);
      if (t.$('.gk-rvs') !== box) return 'drawn again for new numbers';
      if (t.$<HTMLButtonElement>('.gk-rvs__bar[data-s="2"]')!.disabled) return 'new numbers not applied';
      if (t.logged.length !== 1) return 'filter fired for a v-model change';
    },
  },
  {
    name: 'ListingCard · v-model:saved, promoted, server markup',
    template: `<ListingCard ref="card" :id="7" :title="title" :photos="[dot, dot, dot]" :price="350" :format="(n) => '฿' + n" :rating="4.86" :reviews="128"
        location="Nimman, Chiang Mai" :distance="2.4" :badges="['instant']" v-model:saved="saved" :promoted="promoted" class="mine"
        @save="(on, id) => log('save', on, id)" @open="(id) => log('open', id)" /><output>{{ saved }}</output>`,
    setup: () => ({ dot: DOT, title: ref('Honda Click 125'), saved: ref(false), promoted: ref(false), card: ref<any>(null) }),
    async check(root, t) {
      const art = t.$('article.gk-lst.gk-lst--grid.mine[data-id="7"]');
      if (!art || t.$('.gk-lst__price b')?.textContent !== '฿350' || !t.$('.gk-lst__badge')) return 'markup differs from listingCard()';
      await t.click('.gk-lst__save'); await t.sleep(300); await t.tick();
      if (t.$('output')!.textContent !== 'true' || JSON.stringify(t.logged[0]) !== '["save",true,"7"]') return 'heart did not reach v-model:saved: ' + JSON.stringify(t.logged);
      await t.click('.gk-lst__nav--next'); await t.sleep(600);
      if (t.state.card.value?.index !== 1) return 'next photo did not move: ' + t.state.card.value?.index;
      t.state.promoted.value = true; await t.tick(); await t.sleep(300);
      if (!t.$('.gk-lst__promo') || !art.classList.contains('gk-lst--promoted')) return 'promoted did not add the tag';
      if (t.$('article.gk-lst') !== art) return 'drawn again for promoted';
      t.state.saved.value = false; await t.tick(); await t.sleep(200);
      if (t.$('.gk-lst__save')!.getAttribute('aria-pressed') !== 'false') return 'v-model:saved false did not empty the heart';
      t.state.title.value = 'Honda Click 160'; await t.tick(); await t.sleep(200);
      if (t.$('.gk-lst__link')?.textContent !== 'Honda Click 160' || t.$$('.gk-lst__promo').length !== 1) return 'a new title did not draw the card again (with its tag)';
      await t.click('.gk-lst__save'); await t.sleep(300); await t.tick();
      if (t.$('output')!.textContent !== 'true') return 'heart not wired after drawing again';
      await t.click('.gk-lst__link'); await t.sleep(50);
      if (!t.logged.some((x) => x[0] === 'open' && x[1] === '7')) return 'open not emitted';
      if (t.logged.filter((x) => x[0] === 'save').length !== 2) return 'save fired for a prop change: ' + JSON.stringify(t.logged);
    },
  },
  {
    name: 'ListingGrid · load more, reset with items',
    template: `<ListingGrid :items="items" :auto="false" :load="load" :card="{ format: (n) => '฿' + n }" :load-ad="(n) => ({ image: dot, href: '#ad', title: 'Helmet sale ' + n })"
        :ad-first="2" :ad-every="0" :ad="{ lazy: false }" @save="(on, id) => log('save', on, id)" @load="(list, page) => log('page', page, list.length)" />`,
    setup: () => {
      const bike = (id: number, title: string) => ({ id, title, price: 300 + id * 10, photos: [DOT], rating: 4.5, reviews: id, location: 'Chiang Mai' });
      return {
        dot: DOT,
        items: ref<any[]>([bike(1, 'Honda Click'), bike(2, 'Yamaha NMAX'), bike(3, 'Vespa Sprint')]),
        load: (page: number) => Promise.resolve(page === 2 ? [bike(4, 'Honda PCX'), bike(5, 'Honda Wave')] : []),
        bike,
      };
    },
    async check(root, t) {
      await t.sleep(300);
      const grid = t.$('.gk-lgrid');
      if (!grid || t.$$('.gk-lst').length !== 3) return 'first page not drawn: ' + t.$$('.gk-lst').length;
      if (!t.$('.gk-lgrid__cell--ad .gk-ad')) return 'no ad after the second card';
      await t.click('.gk-lgrid__more'); await t.sleep(700);
      if (t.$$('.gk-lst').length !== 5 || !t.logged.some((x) => x[0] === 'page' && x[1] === 2)) return 'load more did not add page 2: ' + t.$$('.gk-lst').length;
      await t.click(t.$$('.gk-lst__save')[0]); await t.sleep(200);
      if (!t.logged.some((x) => x[0] === 'save' && x[1] === true)) return 'save not emitted';
      t.state.items.value = [t.state.bike(9, 'Kawasaki Z')]; await t.tick(); await t.sleep(500);
      if (t.$$('.gk-lst').length !== 1 || !/Kawasaki/.test(t.$('.gk-lst__link')!.textContent || '')) return 'new items did not start again: ' + t.$$('.gk-lst').length;
      if (t.$('.gk-lgrid') !== grid) return 'mounted again for new items';
    },
  },
  {
    name: 'SellerBadge · card, v-model:following, server markup',
    template: `<SellerBadge :name="name" verified level="top" location="Chiang Mai" :rating="4.9" :reviews="128" :rentals="312" :reply="45" :since="2021" layout="card"
        v-model:following="following" :on-follow="follow" @contact="log('contact')" /><output>{{ following }}</output>`,
    setup: () => ({
      name: ref('Somchai P.'), following: ref(false),
      // the server takes a follow, but not an unfollow
      follow: (on: boolean) => (on ? Promise.resolve() : Promise.reject(new Error('offline'))),
    }),
    async check(root, t) {
      const box = t.$('.gk-slr.gk-slr--card.gk-is-leveled');
      if (!box || !t.$('.gk-slr__ok') || !t.$('.gk-slr__lvl--top') || t.$('.gk-slr__name')?.textContent !== 'Somchai P.') return 'markup differs from sellerBadge()';
      await t.click('.gk-slr__act[data-act="contact"]');
      if (t.logged[0]?.[0] !== 'contact') return 'contact not emitted';
      await t.click('.gk-slr__follow'); await t.sleep(300); await t.tick();
      if (t.$('output')!.textContent !== 'true') return 'follow did not reach v-model:following';
      if (t.$('.gk-slr__follow')!.getAttribute('aria-pressed') !== 'true') return 'follow did not stay on';
      await t.click('.gk-slr__follow'); await t.sleep(600); await t.tick();
      if (t.$('output')!.textContent !== 'true' || t.$('.gk-slr__follow')!.getAttribute('aria-pressed') !== 'true') return 'a failed unfollow did not go back: ' + t.$('output')!.textContent;
      t.state.following.value = false; await t.tick(); await t.sleep(200);
      if (t.$('.gk-slr__follow')!.getAttribute('aria-pressed') !== 'false') return 'v-model:following false did not empty the heart';
      t.state.name.value = 'Somchai Prasert'; await t.tick(); await t.sleep(200);
      if (t.$('.gk-slr__name')?.textContent !== 'Somchai Prasert') return 'a new name did not draw it again';
      await t.click('.gk-slr__follow'); await t.sleep(300); await t.tick();
      if (t.$('output')!.textContent !== 'true') return 'follow not wired after drawing again';
    },
  },
  {
    name: 'AdSlot · creative, click and size',
    template: `<AdSlot :size="size" :lazy="false" :load="() => ({ image: dot, href: '#helmet-sale', title: 'Helmet sale', text: 'Two for one this week', brand: 'Moto Shop', cta: 'Shop now' })"
        @load="log('load')" @click="(info) => { info.event.preventDefault(); log('click', info.href) }" @impression="log('seen')" />`,
    setup: () => ({ dot: DOT, size: ref<any>('rectangle') }),
    async check(root, t) {
      await t.sleep(400);
      const ad = t.$('.gk-ad.gk-ad--rectangle.gk-is-shown');
      if (!ad || !t.$('.gk-ad__link')) return 'creative not shown';
      await t.click('.gk-ad__link');
      if (!t.logged.some((x) => x[0] === 'click' && x[1] === '#helmet-sale')) return 'click not emitted: ' + JSON.stringify(t.logged);
      await t.sleep(1300);
      if (!t.logged.some((x) => x[0] === 'seen')) return 'impression not counted';
      t.state.size.value = 'infeed'; await t.tick(); await t.sleep(500);
      if (!t.$('.gk-ad.gk-ad--infeed.gk-is-shown')) return 'a new size did not redraw';
    },
  },
  /* ---------- progress pieces ---------- */
  {
    name: 'Tracker · v-model, next(), new stages in place',
    template: `<Tracker ref="tr" v-model="stage" :stages="stages" class="mine" @change="(id, s) => log('change', id, s.label)" /><output>{{ stage }}</output>`,
    setup: () => ({
      tr: ref<any>(null), stage: ref<string | number>('out'),
      stages: ref<any[]>([
        { id: 'booked', label: 'Booked', time: 'Mon 10:00', sub: 'Booking #1042' },
        { id: 'out', label: 'Picked up', time: 'Tue 09:12' },
        { id: 'use', label: 'In use', expected: 'Fri 18:00' },
        { id: 'back', label: 'Returned' },
      ]),
    }),
    async check(root, t) {
      const now = () => t.$('.gk-trk__stage[aria-current="step"] .gk-trk__label')?.textContent;
      if (t.$$('.gk-trk .gk-trk__stage').length !== 4 || !t.$('.gk-trk__exp')) return 'markup differs from tracker()';
      if (!t.$('[data-gecko="Tracker"] > div.mine > .gk-trk')) return 'class not on the element';
      if (now() !== 'Picked up' || !t.$('.gk-trk__stage[data-i="0"].gk-is-done')) return 'v-model not applied: ' + now();
      t.state.tr.value.next(); await t.sleep(1000); await t.tick();
      if (t.$('output')!.textContent !== 'use' || JSON.stringify(t.logged[0]) !== '["change","use","In use"]') return 'next() did not reach v-model: ' + JSON.stringify(t.logged);
      if (now() !== 'In use') return 'next() did not move the dot';
      const box = t.$('.gk-trk');
      t.state.stage.value = 'booked'; await t.tick(); await t.sleep(1000);
      if (now() !== 'Booked' || t.$('.gk-trk') !== box) return 'a new v-model did not move it in place: ' + now();
      if (t.logged.length !== 1) return '@change fired for a v-model change';
      t.state.stages.value = t.state.stages.value.map((s: any) => (s.id === 'out' ? { ...s, flag: 'warn', note: '12 min late' } : s)); await t.tick(); await t.sleep(200);
      if (!t.$('.gk-trk__stage.gk-is-warn .gk-trk__note') || now() !== 'Booked') return 'new stages not drawn, or the stage was lost';
      t.state.stage.value = 'back'; await t.tick(); await t.sleep(1100);
      if (!t.$('.gk-trk.gk-is-finished') || !t.$('.gk-trk__stage[data-i="3"].gk-is-done')) return 'the last stage is not drawn finished';
    },
  },
  {
    name: 'SegProgress · v-model, fraction, tap and arrow keys',
    template: `<SegProgress v-model="step" :steps="['Bike', 'Dates', 'Extras', 'Pay']" jump :fraction="0.5" @step="(i) => log('step', i)" /><output>{{ step }}</output>`,
    setup: () => ({ step: ref(1) }),
    async check(root, t) {
      const segs = () => t.$$('.gk-sgp__seg');
      const track = t.$('.gk-sgp__track');
      if (segs().length !== 4 || t.$$('.gk-sgp__hit').length !== 4) return 'markup differs from segProgress()';
      if (!segs()[0].classList.contains('gk-is-done') || !segs()[1].classList.contains('gk-is-now')) return 'v-model not applied';
      if (track?.getAttribute('aria-valuenow') !== '38') return 'fraction not applied: ' + track?.getAttribute('aria-valuenow');
      await t.click(t.$$('.gk-sgp__hit')[3]); await t.tick();
      if (t.$('output')!.textContent !== '3' || JSON.stringify(t.logged) !== '[["step",3]]') return 'a tap did not reach v-model: ' + JSON.stringify(t.logged);
      await t.key(t.$$('.gk-sgp__hit')[3], 'ArrowLeft'); await t.tick();
      if (t.$('output')!.textContent !== '2' || !segs()[2].classList.contains('gk-is-now')) return 'ArrowLeft did not go back';
      t.state.step.value = 0; await t.tick(); await t.sleep(400);
      if (!segs()[0].classList.contains('gk-is-now') || !/Step 1 of 4: Bike/.test(track!.getAttribute('aria-valuetext') || '')) return 'a new v-model not applied: ' + track!.getAttribute('aria-valuetext');
      if (t.$('.gk-sgp__track') !== track) return 'drawn again for a new value';
      if (t.logged.length !== 2) return '@step fired for a v-model change: ' + JSON.stringify(t.logged);
    },
  },
  {
    name: 'SegProgress · timed, playing prop, @end',
    template: `<SegProgress v-model="i" :count="3" :duration="0.2" :playing="playing" @end="log('end')" /><output>{{ i }}</output>`,
    setup: () => ({ i: ref(0), playing: ref(false) }),
    async check(root, t) {
      if (!t.$('.gk-sgp.gk-is-paused') || !t.$('.gk-sgp__toggle')) return 'playing=false should start paused with a toggle';
      await t.sleep(300);
      if (t.$('output')!.textContent !== '0') return 'it ran while paused';
      t.state.playing.value = true; await t.tick(); await t.sleep(1000);
      if (t.$('output')!.textContent !== '2' || JSON.stringify(t.logged) !== '[["end"]]') return 'did not play to the end: ' + t.$('output')!.textContent + JSON.stringify(t.logged);
      if (!t.$$('.gk-sgp__seg')[2].classList.contains('gk-is-done')) return 'last bar not full';
      await t.click('.gk-sgp__toggle'); await t.tick();
      if (t.$('output')!.textContent !== '0') return 'play after the end did not start again';
    },
  },
  {
    name: 'Completeness · v-model, @pick + complete(), 100 %',
    template: `<Completeness ref="cp" v-model="items" title="Rider profile" :fold-delay="0.2" @pick="pick" @complete="log('complete')" />
      <output>{{ items.filter((x) => x.done).length }}</output>`,
    setup: ({ log }) => ({
      cp: ref<any>(null),
      items: ref<any[]>([
        { id: 'phone', label: 'Verify your phone', weight: 20, done: true },
        { id: 'photo', label: 'Add a photo', weight: 30, sub: 'A clear face helps owners trust you' },
        { id: 'id', label: 'Upload your ID', weight: 50 },
      ]),
      pick: (item: any, cp: any) => { log('pick', item.id); cp.complete(item.id); },
    }),
    async check(root, t) {
      await t.sleep(800);
      if (t.$$('.gk-cpl .gk-cpl__row').length !== 3 || t.$$('button.gk-cpl__go').length !== 2) return 'markup differs from completeness()';
      if (t.$('.gk-cpl__num')?.textContent !== '20') return 'ring not at 20: ' + t.$('.gk-cpl__num')?.textContent;
      if (!/Upload your ID: \+50%/.test(t.$('.gk-cpl__hinttext')?.textContent || '')) return 'hint wrong: ' + t.$('.gk-cpl__hinttext')?.textContent;
      const card = t.$('.gk-cpl');
      await t.click('button.gk-cpl__go[data-id="photo"]'); await t.tick(); await t.sleep(700);
      if (JSON.stringify(t.logged[0]) !== '["pick","photo"]' || t.$('output')!.textContent !== '2') return 'pick + complete() did not reach v-model: ' + JSON.stringify(t.logged);
      if (t.state.cp.value.percent !== 50 || t.$('.gk-cpl__num')?.textContent !== '50') return 'ring not at 50';
      t.state.items.value = t.state.items.value.map((x: any) => ({ ...x, done: true })); await t.tick(); await t.sleep(1300);
      if (t.$('.gk-cpl') !== card) return 'drawn again for a new value';
      if (!t.$('.gk-cpl.gk-is-complete.gk-is-folded')) return 'did not complete and fold';
      if (!t.logged.some((x) => x[0] === 'complete')) return '@complete not called';
      await t.click('.gk-cpl__toggle'); await t.sleep(500);
      if (t.$('.gk-cpl.gk-is-folded')) return 'the badge did not open again';
    },
  },
  {
    name: 'GoalBar · value counts up, milestones, reach',
    template: `<GoalBar :value="sales" :target="60000" :milestones="[{ at: 20000, label: 'Bronze' }, { at: 40000, label: 'Silver' }]" :format="(n) => '฿' + n.toLocaleString('en-US')"
        title="December rentals" @milestone="(m) => log('milestone', m.label)" @reach="(v) => log('reach', v)" />
      <button type="button" class="add" @click="sales += 25000">Add</button>`,
    setup: () => ({ sales: ref(30000) }),
    async check(root, t) {
      await t.sleep(1000);
      const box = t.$('.gk-goal.gk-goal--goal');
      if (!box || t.$$('.gk-goal__pin').length !== 2 || t.$('.gk-goal__title')?.textContent !== 'December rentals') return 'markup differs from goalBar()';
      if (t.$('.gk-goal__amt')?.textContent !== '฿30,000' || t.$$('.gk-goal__pin.gk-is-lit').length !== 1) return 'first value wrong: ' + t.$('.gk-goal__amt')?.textContent;
      if (t.logged.length) return 'callbacks fired on the first count-up';
      await t.click('.add'); await t.tick(); await t.sleep(1100);
      if (t.$('.gk-goal__amt')?.textContent !== '฿55,000' || JSON.stringify(t.logged) !== '[["milestone","Silver"]]') return 'a new value did not count up: ' + JSON.stringify(t.logged);
      await t.click('.add'); await t.tick(); await t.sleep(1100);
      if (JSON.stringify(t.logged[1]) !== '["reach",80000]' || !t.$('.gk-goal__lab--target.gk-is-lit')) return 'reach not fired: ' + JSON.stringify(t.logged);
      if (t.$('.gk-goal') !== box) return 'drawn again for a new value';
    },
  },
  {
    name: 'UploadQueue · add by ref, remove, @change and @done',
    template: `<UploadQueue ref="q" :upload="upload" :parallel="1" :collapsed="small" @change="(items) => log('change', items.map((x) => x.status).join())" @done="(items) => log('done', items.length, items[0].result)" />
      <button type="button" class="add" @click="q.add([{ name: 'contract.pdf', size: 240000, type: 'application/pdf' }, { name: 'bike-front.jpg', size: 1200000, type: 'image/jpeg' }])">Add</button>`,
    setup: () => ({
      q: ref<any>(null), small: ref(false),
      upload: (file: { name: string }, { progress }: { progress: (f: number) => void }) => new Promise((res) => {
        let f = 0;
        const id = setInterval(() => { f += 0.25; progress(f); if (f >= 1) { clearInterval(id); res('/files/' + file.name); } }, 60);
      }),
    }),
    async check(root, t) {
      const panel = t.$('.gk-upq');
      if (!panel || t.$$('.gk-upq__row').length) return 'markup differs from uploadQueue()';
      await t.click('.add'); await t.tick();
      if (t.$$('.gk-upq__list .gk-upq__row').length !== 2) return 'add() did not add two rows';
      if (JSON.stringify(t.logged.slice(0, 2)) !== '[["change","queued,queued"],["change","uploading,queued"]]') return '@change wrong: ' + JSON.stringify(t.logged);
      await t.click(t.$$('.gk-upq__row')[1].querySelector('[data-a="remove"]')); await t.tick();
      if (JSON.stringify(t.logged[2]) !== '["change","uploading"]') return 'remove did not report: ' + JSON.stringify(t.logged);
      await t.sleep(700);
      if (!t.logged.some((x) => x[0] === 'done' && x[1] === 1 && x[2] === '/files/contract.pdf')) return '@done not called with the result: ' + JSON.stringify(t.logged);
      if (t.state.q.value.items[0]?.status !== 'done') return 'ref items wrong';
      t.state.small.value = true; await t.tick(); await t.sleep(500);
      if (t.$('.gk-upq') !== panel || !panel.classList.contains('gk-is-collapsed')) return 'collapsed did not fold it in place';
    },
  },
  {
    name: 'UsageBar · parts glide, @select, warn and over',
    template: `<UsageBar :parts="parts" :total="total" title="Storage" @select="(p) => log('select', p.id)" />`,
    setup: () => ({
      parts: ref<any[]>([{ id: 'photos', label: 'Photos', value: 4e9 }, { id: 'docs', label: 'Documents', value: 1e9 }]),
      total: ref(15e9),
    }),
    async check(root, t) {
      await t.sleep(900);
      const box = t.$('.gk-usage');
      if (!box || t.$$('.gk-usage__seg').length !== 2 || t.$$('button.gk-usage__item').length !== 2) return 'markup differs from usageBar()';
      if (!/4\.7 GB of 14 GB used/.test(t.$('.gk-usage__main')?.textContent || '')) return 'summary wrong: ' + t.$('.gk-usage__main')?.textContent;
      await t.click('button.gk-usage__item[data-id="docs"]');
      if (JSON.stringify(t.logged) !== '[["select","docs"]]') return '@select not called';
      t.state.parts.value = [...t.state.parts.value, { id: 'video', label: 'Video', value: 9e9 }]; await t.tick(); await t.sleep(600);
      if (t.$('.gk-usage') !== box || t.$$('.gk-usage__seg').length !== 3) return 'new parts not applied in place';
      if (!box.classList.contains('gk-is-warn')) return 'not warm near the limit';
      t.state.total.value = 12e9; await t.tick(); await t.sleep(300);
      if (!box.classList.contains('gk-is-over') || !/over the limit/.test(t.$('.gk-usage__tail')?.textContent || '')) return 'a lower total did not turn it over';
    },
  },
  {
    name: 'TimeLeft · fake clock, warn, end, extend',
    template: `<TimeLeft :start="start" :end="end" :now="now" :time-format="() => '18:00'" @warn="log('warn')" @end="log('end')" />`,
    setup: () => {
      const now = Date.UTC(2026, 11, 8, 12);
      return { now, start: ref(now - 50 * 60e3), end: ref(now + 10 * 60e3) };
    },
    async check(root, t) {
      const box = t.$('.gk-tleft.gk-tleft--md');
      if (!box || !t.$('.gk-tleft .gk-ring')) return 'markup differs from timeLeft()';
      if (!/^(10:00|9:5\d)$/.test(t.$('.gk-tleft__time')?.textContent || '') || t.$('.gk-tleft__label')?.textContent !== 'Until 18:00') return 'first paint wrong: ' + t.$('.gk-tleft__time')?.textContent;
      if (box.classList.contains('gk-is-warn') || t.logged.length) return 'should start normal';
      t.state.end.value = t.state.now + 5 * 60e3; await t.tick(); await t.sleep(200);
      if (!box.classList.contains('gk-is-warn') || JSON.stringify(t.logged) !== '[["warn"]]') return 'a nearer end did not warn: ' + JSON.stringify(t.logged);
      t.state.end.value = t.state.now - 2 * 60e3; await t.tick(); await t.sleep(200);
      if (!box.classList.contains('gk-is-over') || t.$('.gk-tleft__time')?.textContent !== '+2m' || JSON.stringify(t.logged[1]) !== '["end"]') return 'a past end did not run late: ' + t.$('.gk-tleft__time')?.textContent;
      t.state.end.value = t.state.now + 30 * 60e3; await t.tick(); await t.sleep(1000);
      if (box.classList.contains('gk-is-over') || box.classList.contains('gk-is-warn') || t.$('.gk-tleft') !== box) return 'extending did not calm it in place';
    },
  },
  {
    name: 'BookBar · inline, total in place, dates and book',
    template: `<div style="position: relative; height: 130px"><button type="button" class="more" @click="total = 1250">more</button>
      <BookBar :price="250" dates="12–15 Dec · 4 days" :total="total" :below="0" :fixed="false" :format="(n) => '฿' + n.toLocaleString('en-US')"
        @book="() => { log('book'); return true }" @dates="log('dates')" /></div>`,
    setup: () => ({ total: ref(1000) }),
    async check(root, t) {
      const bar = t.$('.gk-bkbar');
      if (!bar || bar.hidden || t.$('.gk-bkbar__go')?.textContent !== 'Book · ฿1,000') return 'first paint: ' + t.$('.gk-bkbar__go')?.textContent;
      await t.click('.gk-bkbar__dates');
      await t.click('.more'); await t.tick(); await t.sleep(500);
      if (t.$('.gk-bkbar') !== bar || t.$('.gk-bkbar__go')?.textContent !== 'Book · ฿1,250') return 'a new total: ' + t.$('.gk-bkbar__go')?.textContent;
      await t.click('.gk-bkbar__go'); await t.sleep(400);
      if (JSON.stringify(t.logged) !== '[["dates"],["book"]]' || !t.$('.gk-bkbar__go.gk-is-done')) return 'callbacks: ' + JSON.stringify(t.logged);
    },
  },
  {
    name: 'BookingRequest · v-model status, decline, accept',
    template: `<button type="button" class="reset" @click="status = 'pending'">reset</button>
      <BookingRequest v-model="status" :renter="{ name: 'Anna K.', rating: 4.9, trips: 12, verified: true }" :listing="{ title: 'Scooter 125cc' }"
        dates="12–15 Dec · 4 days" :total="1000" :earn="900" :sent-at="now - 3600e3" :expires-at="now + 3600e3" :now="now" :reasons="['Not free', 'Too short']"
        @accept="() => { log('accept'); return true }" @decline="(r) => { log('decline', r); return true }" />`,
    setup: () => ({ status: ref('pending'), now: Date.UTC(2026, 11, 8, 3) }),
    async check(root, t) {
      const card = t.$('.gk-breq');
      if (!card || !/Answer within 1 h 0 min/.test(t.$('.gk-breq__due')?.textContent || '')) return 'first paint: ' + t.$('.gk-breq__due')?.textContent;
      await t.click('.gk-breq__no'); await t.sleep(500);
      await t.click(t.$$('.gk-breq__reasons .gk-chip')[1]); await t.click('.gk-breq__sure'); await t.sleep(500);
      if (!card.classList.contains('gk-is-declined') || t.state.status.value !== 'declined' || JSON.stringify(t.logged) !== '[["decline","Too short"]]') return 'decline: ' + JSON.stringify(t.logged) + ' ' + t.state.status.value;
      await t.click('.reset'); await t.tick(); await t.sleep(200);
      if (t.$('.gk-breq') !== card || card.classList.contains('gk-is-declined') || !t.$('.gk-breq__yes')) return 'v-model back to pending did not redraw it in place';
      await t.click('.gk-breq__yes'); await t.sleep(500);
      if (t.state.status.value !== 'accepted' || !card.classList.contains('gk-is-accepted')) return 'accept: ' + t.state.status.value;
    },
  },
  {
    name: 'CompareTray · v-model, add from an element, remove',
    template: `<div style="position: relative; height: 150px"><img class="pic" alt="" width="40" height="30" :src="pixel">
      <button type="button" class="add" @click="tray.add({ id: 'b', title: 'Bike', image: pixel }, '.pic')">add</button>
      <CompareTray ref="tray" v-model="items" :max="2" :fixed="false" @compare="(v) => log('compare', v.length)" /></div>`,
    setup: () => ({ items: ref([{ id: 'a', title: 'Scooter', sub: '฿250 / day' }]), tray: ref(), pixel: 'data:image/gif;base64,R0lGODlhAQABAIAAAP///wAAACH5BAEAAAAALAAAAAABAAEAAAICRAEAOw==' }),
    async check(root, t) {
      if (t.$$('.gk-cmpt__slot.gk-is-full').length !== 1 || !t.$<HTMLButtonElement>('.gk-cmpt__go')?.disabled) return 'first paint';
      await t.click('.add'); await t.sleep(1000);
      if (t.state.items.value.length !== 2 || t.$$('.gk-cmpt__slot.gk-is-full').length !== 2) return 'add: ' + t.state.items.value.length;
      if (document.querySelector('.gk-cmpt__ghost')) return 'the flying photo was left behind';
      await t.click('.gk-cmpt__go');
      if (JSON.stringify(t.logged) !== '[["compare",2]]') return 'compare: ' + JSON.stringify(t.logged);
      t.state.items.value = [{ id: 'c', title: 'Kayak' }]; await t.tick(); await t.sleep(200);
      if (t.$$('.gk-cmpt__slot.gk-is-full').length !== 1 || !/Kayak/.test(t.$('.gk-cmpt__slots')?.textContent || '')) return 'a new v-model value';
    },
  },
  {
    name: 'SavedSearch · v-model, save weekly, new count',
    template: `<SavedSearch v-model="alert" :filters="['Scooter', 'Chiang Mai']" :new-count="n" @save="(v) => log('save', v.frequency)" />`,
    setup: () => ({ alert: ref(null), n: ref(0) }),
    async check(root, t) {
      if (t.$('.gk-svs__pill')?.textContent !== 'Save search') return 'pill';
      await t.click('.gk-svs__pill'); await t.sleep(600);
      await t.click('.gk-svs__panel .gk-seg [data-v="weekly"]');
      await t.click('.gk-svs__ok'); await t.sleep(1400);
      if (!/Alert on · Weekly/.test(t.$('.gk-svs__pill.gk-is-on')?.textContent || '') || t.state.alert.value?.frequency !== 'weekly') return 'save: ' + JSON.stringify(t.state.alert.value);
      t.state.n.value = 3; await t.tick(); await t.sleep(300);
      if (t.$('.gk-svs__new')?.textContent !== '3 new') return 'new-count';
      t.state.alert.value = null; await t.tick(); await t.sleep(300);
      if (t.$('.gk-svs__pill')?.textContent !== 'Save search') return 'v-model null did not turn it off';
    },
  },
  {
    name: 'SavedSearch · v-model:open',
    template: `<SavedSearch v-model:open="open" :filters="['Scooter']" @open="log('open')" @close="log('close')" /><output>{{ open }}</output>`,
    setup: () => ({ open: ref(false) }),
    async check(root, t) {
      await t.click('.gk-svs__pill'); await t.sleep(600);
      if (t.state.open.value !== true || t.$('output')!.textContent !== 'true') return 'opening did not set v-model:open to true';
      if (JSON.stringify(t.logged) !== '[["open"]]') return 'open: ' + JSON.stringify(t.logged);
      t.state.open.value = false; await t.tick(); await t.sleep(600);
      if (JSON.stringify(t.logged) !== '[["open"],["close"]]') return 'open = false did not close it: ' + JSON.stringify(t.logged);
      t.state.open.value = true; await t.tick(); await t.sleep(600);
      if (t.logged.length !== 3 || t.logged[2][0] !== 'open') return 'open = true did not open it: ' + JSON.stringify(t.logged);
      t.state.open.value = false; await t.tick(); await t.sleep(600);
    },
  },
  {
    name: 'OfferBox · v-model, chips, send, status prop',
    template: `<OfferBox v-model="offer" :asking="250" :units="7" :min="200" :status="status" :counter="240" :format="(n) => '฿' + n"
      @send="(o) => { log('send', o.amount, o.total); return true }" />`,
    setup: () => ({ offer: ref(225), status: ref('draft') }),
    async check(root, t) {
      const box = t.$('.gk-ofr');
      const zone = () => box?.dataset.zone as string;
      if (!box || zone() !== 'good' || t.$<HTMLInputElement>('.gk-ofr__num')?.value !== '฿225') return 'first paint';
      t.state.offer.value = 150; await t.tick(); await t.sleep(200);
      if (zone() !== 'tooLow' || !t.$<HTMLButtonElement>('.gk-ofr__send')?.disabled) return 'v-model 150 should be too low';
      await t.click('.gk-ofr__chips [data-pct="0"]'); await t.sleep(200);
      if (t.state.offer.value !== 250 || zone() !== 'great') return 'asking chip: ' + t.state.offer.value;
      await t.click('.gk-ofr__send'); await t.sleep(500);
      if (!box.classList.contains('gk-is-sent') || JSON.stringify(t.logged) !== '[["send",250,1750]]') return 'send: ' + JSON.stringify(t.logged);
      t.state.status.value = 'countered'; await t.tick(); await t.sleep(500);
      if (!box.classList.contains('gk-is-countered') || !/฿240/.test(t.$('.gk-ofr__status')?.textContent || '')) return 'status countered';
    },
  },
  {
    name: 'SlotBid · v-model, bump, days, submit',
    template: `<SlotBid v-model="bid" :bids="[140, 115, 95, 80]" :spots="3" :views="[900, 500, 200]" :min="20" :max="200" :step="5" :days="7" :day-choices="[3, 7]"
      :format="(n) => '฿' + n" @submit="(x) => { log('submit', x.bid, x.days, x.total); return true }" />`,
    setup: () => ({ bid: ref(100) }),
    async check(root, t) {
      if (t.$('.gk-sbid__me .gk-sbid__rank')?.textContent !== '#3' || !t.$('.gk-sbid__cut')) return 'first paint';
      await t.click('.gk-sbid__bump'); await t.sleep(300);
      if (t.state.bid.value !== 120 || t.$('.gk-sbid__me .gk-sbid__rank')?.textContent !== '#2') return 'bump: ' + t.state.bid.value;
      t.state.bid.value = 150; await t.tick(); await t.sleep(300);
      if (t.$('.gk-sbid__me .gk-sbid__rank')?.textContent !== '#1') return 'v-model 150';
      await t.click('.gk-sbid__days [data-v="3"]'); await t.click('.gk-sbid__go'); await t.sleep(300);
      if (JSON.stringify(t.logged) !== '[["submit",150,3,450]]') return 'submit: ' + JSON.stringify(t.logged);
    },
  },
] satisfies Fixture[];
