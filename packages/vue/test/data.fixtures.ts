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
      const btns = t.$$('.acc .acc__item .acc__btn');
      if (btns.length !== 3 || !t.$('.acc.acc--lines.acc--chevron')) return 'markup differs from accordion()';
      if (!t.$('[data-gecko="Accordion"] > div.faq > .acc')) return 'class not on the element';
      if (t.$('.acc__item[data-id="helmet"] .acc__body .faq-a')?.textContent !== 'Yes, two helmets come with every bike.') return '#content not inside the panel';
      if (t.$('.acc__item[data-id="fuel"] .acc__title .faq-t')?.textContent !== 'Fuel policy') return '#title not inside the heading';
      if (!t.$('.acc__item[data-id="fuel"] .acc__sub')) return 'sub missing';
      if (exp(btns[0]) !== 'true' || exp(btns[1]) !== 'false') return 'v-model not applied';
      const acc = t.$('.acc');
      await t.click(btns[1]); await t.sleep(80);
      if (t.$('output')!.textContent !== 'fuel' || JSON.stringify(t.logged.at(-1)?.[0]) !== '["fuel"]') return `click: change gave ${JSON.stringify(t.logged)}`;
      t.state.open.value = ['deposit']; await t.tick(); await t.sleep(60);
      if (exp(btns[2]) !== 'true' || exp(btns[1]) !== 'false') return 'v-model change not applied';
      if (t.$('.acc') !== acc) return 'remounted';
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
      if (!t.$('.acc.acc--cards.acc--plus')) return 'look / marker not applied';
      if (t.$('.acc__item[data-id="fuel"] .acc__title')?.textContent !== 'Fuel') return 'text title';
      if (t.$('.acc__item[data-id="fuel"] .acc__body')?.textContent?.trim() !== 'Full to full.') return 'text content not in the panel';
      const b = t.$$('.acc__btn');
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
      const slides = t.$$('.cr .cr__track > .cr__slide');
      if (slides.length !== 3 || slides[1].querySelector('.bike-slide')?.textContent !== 'Yamaha NMAX') return 'children are not the slides';
      if (t.$$('.cr__dot').length !== 3) return 'no dots';
      const track = t.$('.cr__track');
      await t.click('.cr__arrow--next'); await t.sleep(60);
      if (t.$('output')!.textContent !== '1' || t.logged[0]?.[0] !== 1) return 'next did not call @change(1)';
      t.state.i.value = 2; await t.tick(); await t.sleep(60);
      if (!t.$$('.cr__dot')[2].classList.contains('is-on')) return 'v-model change not applied';
      if (t.$('.cr__track') !== track) return 'remounted';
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
      if (t.$('.cr__arrow')) return 'arrows=false ignored';
      if (!t.$$('.cr__dot')[1]?.classList.contains('is-on')) return 'default-value ignored';
      await t.click('.more'); await t.tick(); await t.sleep(60);
      const s = t.$$('.cr__slide');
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
      if (!t.$('.ba .ba__before .old') || !t.$('.ba .ba__after .new')) return 'sides not drawn from the slots';
      const hd = t.$('.ba__handle[role="slider"]')!;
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
      if (t.$('.ba__before')?.textContent?.includes('Scratched') !== true || t.$('.ba__after')?.textContent?.includes('Repaired') !== true) return 'text sides';
      const hd = t.$('.ba__handle')!, ba = t.$('.ba');
      if (hd.getAttribute('aria-valuenow') !== '40') return 'v-model not applied';
      t.state.pos.value = 70; await t.tick(); await t.sleep(450);
      if (hd.getAttribute('aria-valuenow') !== '70') return 'v-model change not applied: ' + hd.getAttribute('aria-valuenow');
      if (t.$('.ba') !== ba) return 'remounted';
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
      if (!t.$('.tv ul.tv__list[role="tree"]')) return 'markup differs from tree()';
      const rows = t.$$('.tv [role="treeitem"]');
      if (rows.length < 3) return `expected items, got ${rows.length}`;
      const item = (txt: string) => t.$$('.tv__lb').find((l) => l.textContent === txt)!.closest('[role="treeitem"]')!;
      if (item('Honda Click').getAttribute('aria-selected') !== 'true') return 'default-value not selected';
      await t.click(item('Yamaha NMAX').querySelector('.tv__row') as HTMLElement); await t.sleep(60);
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
      const item = (txt: string) => t.$$('.tv__lb').find((l) => l.textContent === txt)!.closest('[role="treeitem"]')!;
      const tv = t.$('.tv');
      if (item('Honda Click').getAttribute('aria-selected') !== 'true') return 'v-model not selected';
      await t.click(item('Yamaha NMAX').querySelector('.tv__row') as HTMLElement); await t.sleep(60);
      if (!t.$('output')!.textContent!.startsWith('nmax|')) return 'v-model not updated by a click: ' + t.$('output')!.textContent;
      t.state.picked.value = ['click']; await t.tick();
      if (item('Honda Click').getAttribute('aria-selected') !== 'true' || item('Yamaha NMAX').getAttribute('aria-selected') === 'true') return 'v-model change not applied';
      t.state.ticked.value = ['nmax']; await t.tick();
      if (item('Yamaha NMAX').getAttribute('aria-checked') !== 'true') return 'v-model:checked not applied';
      if (t.logged.length) return 'a v-model:checked change called @check';
      if (t.$('.tv') !== tv) return 'remounted';
      const box = item('Honda Click').querySelector<HTMLElement>('.tv__row .check.tv__ck');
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
      if (!t.$('.gd table.gd__table tbody tr[data-id="a"]')) return 'markup differs from grid()';
      if (t.$('.gd__search, .gd input[type="search"]')) return 'search=false ignored';
      if (t.$$('tbody tr[data-id]').length !== 2) return 'rows missing';
      await t.click('tr[data-id="a"] .check[data-bool]'); await t.sleep(60);
      if (JSON.stringify(t.logged[0]) !== '["a","ok",true]') return `@change gave ${JSON.stringify(t.logged)}`;
      await t.click('th[data-key="rate"] .gd__sort'); await t.sleep(60);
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
      const vp = t.$('.vl .vl__vp[role="listbox"]');
      if (!vp) return 'markup differs from virtualList()';
      const n = t.$$('.vl__row').length;
      if (n < 5 || n > 30) return `expected only visible rows, got ${n}`;
      if (t.$('.vl__row[data-i="0"] .rider')?.textContent !== 'Rider 1') return '#item not drawn';
      if (t.$('.vl__row[data-i="2"]')!.getAttribute('aria-selected') !== 'true') return 'v-model not picked';
      await t.click('.vl__row[data-i="0"]'); await t.sleep(60);
      if (t.logged.at(-1)?.[0] !== 1 || t.$('output')!.textContent !== '1') return `@select gave ${JSON.stringify(t.logged)}, v-model ${t.$('output')!.textContent}`;
      t.state.picked.value = 5; await t.tick(); await t.sleep(60);
      if (t.$('.vl__row[data-i="4"]')!.getAttribute('aria-selected') !== 'true') return 'v-model change not applied';
      if (t.logged.length !== 1) return 'v-model change called @select';
      vp.scrollTop = 4000; vp.dispatchEvent(new Event('scroll')); await t.sleep(120);
      if (!t.$$('.vl__row .rider').some((x) => /Rider 1\d\d/.test(x.textContent || ''))) return 'scrolled rows not drawn';
      t.state.items.value = RIDERS.slice(0, 3); await t.tick(); await t.sleep(80);
      if (t.$$('.vl__row').length !== 3 || t.$('.vl') !== vp.parentElement) return 'items update not in place';
      if (t.$$('.vl__row .rider').map((x) => x.textContent).join() !== 'Rider 1,Rider 2,Rider 3') return 'rows after update';
      if (t.state.r.value.count !== 3) return 'ref count';
    },
  },
  {
    name: 'VirtualList · auto height, string render',
    template: `<VirtualList :items="50" row-height="auto" :height="200" :render="(i) => 'Row ' + (i + 1)" />`,
    check: (root, t) => (t.$('.vl.vl--auto .vl__row')?.textContent === 'Row 1' ? '' : 'string render not drawn'),
  },
  {
    name: 'VirtualList · auto height, #item slot',
    template: `<VirtualList :items="items" row-height="auto" :height="200"><template #item="{ item, index }"><p class="r" style="margin: 0; padding: 12px">{{ index }} · {{ item }}</p></template></VirtualList>`,
    setup: () => ({ items: Array.from({ length: 100 }, (_, i) => `Bike ${i + 1}`) }),
    async check(root, t) {
      await t.sleep(60);
      const r = t.$('.vl.vl--auto .vl__row .r');
      if (r?.textContent !== '0 · Bike 1') return 'slot row not drawn: ' + r?.textContent;
      const row = r.closest('.vl__row') as HTMLElement;
      if (row.getBoundingClientRect().height < 20) return 'auto row not measured after the slot drew it';
    },
  },

  /* ---------- Timeline ---------- */
  {
    name: 'Timeline',
    template: `<Timeline title="Fleet" :rows="[{ id: 'click', label: 'Honda Click' }, { id: 'nmax', label: 'Yamaha NMAX' }]" :items="items" from="2026-12-01" today="2026-12-02" :days="10" />`,
    setup: () => ({ items: ref([{ id: 'b1', row: 'click', start: '2026-12-03', end: '2026-12-06', label: 'Anna' }]) }),
    async check(root, t) {
      if (!t.$('.tl')) return 'markup differs from timeline()';
      if (!t.$('.tl')!.textContent!.includes('Fleet') || t.$('[title="Fleet"]')) return 'title should be the timeline heading, not a tooltip';
      const bars = () => t.$$('.tl__bar');
      if (bars().length !== 1) return `expected 1 bar, got ${bars().length}`;
      const tl = t.$('.tl');
      t.state.items.value = [...t.state.items.value, { id: 'b2', row: 'nmax', start: '2026-12-04', end: '2026-12-05', label: 'Ben' }];
      await t.tick(); await t.sleep(80);
      if (bars().length !== 2) return 'added booking not drawn';
      if (t.$('.tl') !== tl) return 'remounted';
    },
  },

  /* ---------- Calendar ---------- */
  {
    name: 'Calendar · v-model',
    template: `<Calendar v-model="day" v-model:month="month" today="2026-12-05" :events="events" @day="(d) => log(d.getDate())" />`,
    setup: () => ({ day: ref<Date | string>('2026-12-04'), month: ref<Date | string>('2026-12-01'), events: ref([{ id: 'e1', title: 'Pick-up: Click', start: '2026-12-04', tone: 'good' }]) }),
    async check(root, t) {
      if (!t.$('.cal [role="grid"]')) return 'markup differs from calendar()';
      if (!t.$('.cal')!.textContent!.includes('Pick-up: Click')) return 'event not shown';
      const cal = t.$('.cal');
      t.state.events.value = [...t.state.events.value, { id: 'e2', title: 'Return: NMAX', start: '2026-12-10', tone: 'bad' }]; await t.tick(); await t.sleep(80);
      if (!t.$('.cal')!.textContent!.includes('Return: NMAX')) return 'new event not shown';
      if (t.$('.cal') !== cal) return 'remounted';
      t.state.day.value = '2026-12-20'; await t.tick(); await t.sleep(80);
      if (t.$('.cal') !== cal) return 'remounted on v-model';
      const sel = t.$('.cal [aria-selected="true"]');
      if (!sel || !/20/.test(sel.textContent || '')) return 'v-model change not selected';
      if (t.logged.length) return 'a v-model change called @day';
      const d12 = t.$$<HTMLElement>('.cal__cell[role="gridcell"]:not(.is-out)').find((x) => x.querySelector('.cal__dn')?.textContent === '12');
      if (!d12) return 'no day 12';
      await t.click(d12.querySelector('.cal__date')); await t.sleep(60);
      if (!(t.state.day.value instanceof Date) || t.state.day.value.getDate() !== 12) return 'v-model not updated by a click: ' + t.state.day.value;
      await t.click('.cal__next'); await t.sleep(80);
      const m = t.state.month.value;
      if (!(m instanceof Date) || m.getMonth() !== 0) return 'v-model:month not updated: ' + m;
    },
  },

  /* ---------- Swipe ---------- */
  {
    name: 'SwipeActions + SwipeItem',
    template: `<SwipeActions class="card card--flush" @action="(a, ctx) => log(a, ctx.id)">
        <SwipeItem v-for="id in rows" :key="id" :id="id" :start="[{ id: 'read', label: 'Read', icon: 'mail', tone: 'accent' }]"
          :end="[{ id: 'delete', label: 'Delete', icon: 'trash', tone: 'bad', remove: true }, { id: 'flag', label: 'Flag', icon: 'flag', tone: 'warn' }]">
          <div style="padding: 14px" class="row-body">Booking {{ id }}<button type="button" class="drop-row" @click="rows = rows.filter((x) => x !== id)">x</button></div>
        </SwipeItem>
      </SwipeActions>`,
    setup: () => ({ rows: ref(['b1', 'b2']) }),
    async check(root, t) {
      const rows = t.$$('.swp');
      if (!t.$('div.card.card--flush > .swp')) return 'list element / class';
      if (rows.length !== 2 || !t.$('.swp[data-id="b1"] > .swp__main[tabindex="0"] .row-body')) return 'markup differs from swipeItem()';
      if (t.$$('.swp[data-id="b1"] .swp__acts--end .swp__act').map((b) => b.dataset.act).join() !== 'flag,delete') return 'end actions not reversed like swipeItem()';
      if (!t.$('.swp[data-id="b1"] [data-act="delete"].swp__act--bad[data-remove] .swp__in svg.ico + .swp__lb')) return 'action button markup';
      const main = t.$('.swp[data-id="b1"] .swp__main')!;
      await t.key(main, 'ArrowLeft'); await t.sleep(500);
      if (!rows[0].classList.contains('is-open')) return 'ArrowLeft did not open the row';
      await t.click(t.$('.swp[data-id="b1"] [data-act="delete"]')); await t.sleep(900);
      if (JSON.stringify(t.logged[0]) !== '["delete","b1"]') return `@action gave ${JSON.stringify(t.logged)}`;
      if (!rows[0].hidden) return 'removed row should be hidden';
      await t.click('.swp[data-id="b2"] .drop-row'); await t.tick();
      if (t.$$('.swp').length !== 1) return 'Vue could not drop a row';
    },
  },
  {
    name: 'SwipeActions · ref, as="ul"',
    template: `<SwipeActions ref="sw" as="ul" class="plain-list" style="list-style: none; padding: 0">
        <SwipeItem id="x" look="icons" label="Booking X" :end="[{ id: 'del', label: 'Delete', icon: 'trash', tone: 'bad' }]"><p style="margin: 0; padding: 12px">Booking X</p></SwipeItem>
      </SwipeActions>`,
    setup: () => ({ sw: ref<any>(null) }),
    async check(root, t) {
      if (!t.$('ul.plain-list > .swp.swp--icons[data-id="x"] > .swp__main[aria-label="Booking X"]')) return 'as / look / label';
      t.state.sw.value.open('x', 'end'); await t.sleep(500);
      if (!t.$('.swp')!.classList.contains('is-open')) return 'ref open() did nothing';
      if (t.state.sw.value.openRow !== t.$('.swp')) return 'ref openRow';
      t.state.sw.value.close(); await t.sleep(500);
      if (t.$('.swp')!.classList.contains('is-open')) return 'ref close() did nothing';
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
      if (t.$$('.kb .kb__col').length !== 3) return 'markup differs from kanban()';
      if (t.$$('.kb__card .task').length !== 3) return '#card not drawn in the cards';
      const board = t.$('.kb');
      const t1 = t.$('.kb__card[data-id="t1"]');
      await t.click(t1); await t.sleep(60);
      if (JSON.stringify(t.logged[0]) !== '["open","t1"]') return `@open gave ${JSON.stringify(t.logged)}`;
      const cards = t.state.cards;
      cards.value = [...cards.value, { id: 't4', column: 'done', title: 'Insurance renewed' }]; await t.tick(); await t.sleep(500);
      if (!t.$('.kb__col[data-col="done"] .kb__card[data-id="t4"] .task')) return 'added card not drawn';
      cards.value = cards.value.map((c: any) => (c.id === 't1' ? { ...c, column: 'done' } : c)); await t.tick(); await t.sleep(500);
      if (!t.$('.kb__col[data-col="done"] .kb__card[data-id="t1"] .task')) return 'moved card not in its new column';
      if (t.$('.kb__card[data-id="t1"]') !== t1) return 'moved card was drawn again instead of moved';
      cards.value.find((c: any) => c.id === 't2').title = 'Tyres done'; await t.tick(); await t.sleep(100);
      if (t.$('.kb__card[data-id="t2"] .task')?.textContent !== 'Tyres done') return 'card content not updated';
      cards.value = cards.value.filter((c: any) => c.id !== 't3'); await t.tick(); await t.sleep(700);
      if (t.$('.kb__card[data-id="t3"]')) return 'removed card still there';
      if (t.$('.kb') !== board) return 'remounted';
    },
  },
  {
    name: 'Kanban · built-in card',
    template: `<Kanban :columns="cols" :cards="[{ id: 'x', column: 'doing', title: 'Oil change', text: 'Click #12', tags: ['Service'] }]" />`,
    setup: () => ({ cols: COLS }),
    check: (root, t) => (t.$('.kb__card .kb__title')?.textContent === 'Oil change' ? '' : 'built-in card not drawn'),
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
      if (!t.$('.nf .nf__groups')) return 'markup differs from notifications()';
      const nf = t.$('.nf');
      if (!nf!.textContent!.includes('New booking')) return 'items not shown';
      const items = t.state.items;
      items.value = [{ id: 'n3', title: 'Paid', body: '฿1,200 received', time: Date.now() }, ...items.value]; await t.tick(); await t.sleep(600);
      if (!t.$('.nf')!.textContent!.includes('฿1,200 received')) return 'new item not added';
      items.value = items.value.filter((n: any) => n.id !== 'n2'); await t.tick(); await t.sleep(700);
      if (t.$('.nf')!.textContent!.includes('NMAX is 2 hours late')) return 'removed item still there';
      if (t.$('.nf') !== nf) return 'remounted';
    },
  },

  /* ---------- Activity ---------- */
  {
    name: 'Activity',
    template: `<Activity :items="items" intro />`,
    setup: () => ({ items: ref<any[]>([{ id: 'a1', who: 'Pim', what: 'checked the Click in', time: Date.now() - 6e5, icon: 'check', tone: 'good' }]) }),
    async check(root, t) {
      if (!t.$('.act ol.act__list')) return 'markup differs from activity()';
      const ol = t.$('.act__list');
      t.state.items.value = [{ id: 'a2', who: 'Somchai', what: 'took the NMAX out', time: Date.now() }, ...t.state.items.value]; await t.tick(); await t.sleep(600);
      if (!t.$('.act')!.textContent!.includes('took the NMAX out')) return 'new event not added';
      if (t.$('.act__list') !== ol) return 'remounted';
    },
  },

  /* ---------- Pagination ---------- */
  {
    name: 'Pagination · v-model',
    template: `<Pagination ref="p" v-model="page" :total="total" @change="(p) => log(p)" /><output>{{ page }}</output>`,
    setup: () => ({ page: ref(1), total: ref(240), p: ref<any>(null) }),
    async check(root, t) {
      if (!t.$('nav.pgn .pgn__nums .pgn__list')) return 'markup differs from pagination()';
      const nav = t.$('nav.pgn');
      await t.click('.pgn__next'); await t.tick();
      if (t.$('output')!.textContent !== '2' || t.logged[0]?.[0] !== 2) return 'next did not call @change(2)';
      t.state.page.value = 5; await t.tick();
      if (t.$('.pgn__num[aria-current="page"]')?.textContent !== '5') return 'v-model change not applied';
      if (t.logged.length !== 1) return 'v-model change echoed @change';
      t.state.total.value = 25; await t.tick();
      if (t.$('output')!.textContent !== '3') return 'shrinking total did not report the clamped page';
      if (t.$('nav.pgn') !== nav) return 'remounted';
      if (t.state.p.value.pages !== 3) return 'ref pages';
    },
  },
  {
    name: 'Pagination · default-value, v-model:page-size',
    template: `<Pagination :total="240" :default-value="3" v-model:page-size="size" /><output>{{ size }}</output>`,
    setup: () => ({ size: ref(10) }),
    async check(root, t) {
      if (t.$('.pgn__num[aria-current="page"]')?.textContent !== '3') return 'default-value ignored';
      await t.click('.pgn__next'); await t.tick();
      if (t.$('.pgn__num[aria-current="page"]')?.textContent !== '4') return 'does not move on its own';
      const sel = t.$<HTMLSelectElement>('.pgn .pgn__size select');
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
      if (!t.$('nav.bc ol.bc__list')) return 'markup differs from breadcrumbs()';
      if ((t.$('[data-gecko="Breadcrumbs"] > div') as HTMLElement).style.padding !== '3px') return 'style not on the element';
      const nav = t.$('nav.bc');
      t.state.deep.value = true; await t.tick(); await t.sleep(80);
      if (t.$('.bc__cur')?.textContent !== 'Honda Click') return 'items change not applied';
      if (t.$('nav.bc') !== nav) return 'remounted';
      await t.click('button.bc__crumb'); await t.sleep(40);
      if (t.logged[0]?.[0] !== 'Fleet') return `@navigate gave ${JSON.stringify(t.logged)}`;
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
      if (!t.$('.sk.sk--list .sk__ph .sk__item')) return 'placeholders missing';
      if (t.$$('.sk__real .riders li').length !== 3) return 'slot not inside the content box';
      if (t.$('.sk__real')!.hidden !== true) return 'content should wait while loading';
      t.state.loading.value = false; await t.tick(); await t.sleep(900);
      if (t.$('.sk__real')!.hidden || !t.$('.sk__ph')!.hidden) return 'loading=false did not reveal';
      t.state.loading.value = true; await t.tick(); await t.sleep(600);
      if (t.$('.sk__ph')!.hidden) return 'loading=true did not bring placeholders back';
    },
  },
  {
    name: 'Skeleton · loaded from the start',
    template: `<Skeleton look="card" :loading="false"><p class="ready">Ready</p></Skeleton>`,
    async check(root, t) {
      await t.sleep(200);
      if (!t.$('.sk__real .ready') || t.$('.sk__real')!.hidden) return 'content not shown';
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
      if (!t.$('.al.al--soft.al--bad .al__body .msg b')) return 'message not inside the alert';
      if (t.$('[title]')) return 'title should be the heading, not a tooltip';
      const al = t.$('.al');
      await t.click('.al__act'); await t.sleep(40);
      if (t.logged[0]?.[0] !== 'retry') return 'action did not run';
      t.state.tone.value = 'good'; await t.tick(); await t.sleep(700);
      if (!t.$('.al.al--good') || t.$('.al__title')!.textContent !== 'Saved') return 'tone / title not updated';
      if (t.$('.al') !== al || !t.$('.al__body .msg')) return 'remounted or lost the message';
      await t.click('.al__x'); await t.sleep(700);
      if (t.$('.al') || t.logged.at(-1)?.[0] !== 'closed') return 'did not close';
      if (t.state.open.value !== false) return 'v-model:open not set to false';
      t.state.open.value = true; await t.tick(); await t.sleep(700);
      if (!t.$('.al .al__body .msg')) return 'open=true did not bring it back with its message';
      t.state.open.value = false; await t.tick(); await t.sleep(700);
      if (t.$('.al')) return 'open=false did not fold it away';
      if (t.logged.filter((l) => l[0] === 'closed').length !== 1) return '@close fired when the app closed it';
    },
  },
  {
    name: 'Alert · no message',
    template: `<Alert tone="warn" title="Insurance ends in 3 days" look="banner" :icon="false" />`,
    async check(root, t) {
      if (!t.$('.al.al--banner.al--warn')) return 'markup differs from alert()';
      if (t.$('.al__title')?.textContent !== 'Insurance ends in 3 days') return 'title';
    },
  },
] satisfies Fixture[];
