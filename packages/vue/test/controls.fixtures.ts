import { ref } from 'vue';
import type { Fixture } from './fixture';

const setValue = (el: HTMLInputElement, v: string) => Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!.call(el, v);

export default [
  {
    name: 'Switch · v-model',
    template: `<Switch v-model="on" label="Wi-Fi" @change="(v) => log('change', v)" /><b id="out">{{ on }}</b>`,
    setup: () => ({ on: ref(false) }),
    async check(root, t) {
      const s = t.$('button[role="switch"].switch')!;
      if (s.getAttribute('aria-checked') !== 'false' || s.getAttribute('aria-label') !== 'Wi-Fi') return 'markup: ' + s.outerHTML;
      await t.click(s); await t.tick();
      if (t.$('#out')!.textContent !== 'true' || s.getAttribute('aria-checked') !== 'true') return 'v-model not updated';
      if (JSON.stringify(t.logged) !== '[["change",true]]') return 'change: ' + JSON.stringify(t.logged);
      t.state.on.value = false; await t.tick();
      if (s.getAttribute('aria-checked') !== 'false') return 'model change not shown';
    },
  },
  {
    name: 'Switch · uncontrolled',
    template: `<Switch :default-value="true" label="Lights" />`,
    async check(root, t) {
      const s = t.$('button[role="switch"]')!;
      if (s.getAttribute('aria-checked') !== 'true') return 'defaultValue';
      await t.click(s); await t.tick();
      if (s.getAttribute('aria-checked') !== 'false') return 'does not toggle on its own';
    },
  },
  {
    name: 'Segmented · v-model',
    template: `<Segmented v-model="view" :options="[['list', 'List', 'list'], ['grid', 'Grid', 'cards'], 'map']" size="sm" @change="(v) => log(v)" /><b id="out">{{ view }}</b>`,
    setup: () => ({ view: ref('grid') }),
    async check(root, t) {
      const seg = t.$('.seg.seg--sm[role="group"]')!;
      if (!seg || !seg.querySelector('.seg__thumb')) return 'markup';
      const btns = t.$$('.seg button');
      if (btns.length !== 3 || btns[1].getAttribute('aria-pressed') !== 'true') return 'pressed state';
      await t.click(btns[2]); await t.tick();
      if (t.$('#out')!.textContent !== 'map' || btns[2].getAttribute('aria-pressed') !== 'true') return 'v-model';
      t.state.view.value = 'list'; await t.tick();
      if (btns[0].getAttribute('aria-pressed') !== 'true') return 'model change not shown';
      if (JSON.stringify(t.logged) !== '[["map"]]') return 'change: ' + JSON.stringify(t.logged);
    },
  },
  {
    name: 'Checkbox · v-model',
    template: `<Checkbox v-model="done" label="Helmet returned" @change="(v) => log(v)" /><button type="button" class="ext" @click="done = true">tick</button><b id="out">{{ done }}</b>`,
    setup: () => ({ done: ref(false) }),
    async check(root, t) {
      const c = t.$('button.check[role="checkbox"]')!;
      if (c.getAttribute('aria-label') !== 'Helmet returned' || !c.querySelector('svg') || c.getAttribute('aria-checked') !== 'false') return 'markup differs from chk()';
      await t.click(c); await t.tick();
      if (c.getAttribute('aria-checked') !== 'true' || t.logged[0]?.[0] !== true || t.$('#out')!.textContent !== 'true') return 'click did not tick it';
      await t.click(c); await t.tick();
      if (c.getAttribute('aria-checked') !== 'false') return 'second click did not clear it';
      await t.click('.ext'); await t.tick();
      if (c.getAttribute('aria-checked') !== 'true' || t.$('.check') !== c) return 'v-model did not update in place';
    },
  },
  {
    name: 'Checkbox · uncontrolled',
    template: `<Checkbox :default-value="true" label="Done" />`,
    async check(root, t) {
      const c = t.$('.check')!;
      if (c.getAttribute('aria-checked') !== 'true') return 'default-value ignored';
      await t.click(c); await t.tick();
      if (c.getAttribute('aria-checked') !== 'false') return 'click did not clear it';
    },
  },
  {
    name: 'Tabs · v-model',
    template: `<Tabs v-model="tab" :items="[['all', 'All bookings'], ['late', 'Late', 3], { value: 'done', label: 'Done' }]" name="bookings" @change="(v) => log(v)" />
      <button type="button" class="ext" @click="tab = 'done'">done</button><b id="out">{{ tab }}</b>`,
    setup: () => ({ tab: ref('all') }),
    async check(root, t) {
      const tabs = t.$$<HTMLButtonElement>('.tabs[role="tablist"][data-tabs="bookings"] > button[role="tab"]');
      if (tabs.length !== 3 || !t.$('.tabs > .tabs__line') || tabs[1].querySelector('.badge')?.textContent !== '3') return 'markup differs from tabs()';
      if (tabs[0].getAttribute('aria-selected') !== 'true') return 'value not selected';
      await t.click(tabs[1]); await t.tick();
      if (tabs[1].getAttribute('aria-selected') !== 'true' || t.logged[0]?.[0] !== 'late' || t.$('#out')!.textContent !== 'late') return 'click did not select';
      await t.click('.ext'); await t.sleep(600);
      if (tabs[2].getAttribute('aria-selected') !== 'true' || t.$('.tabs button') !== tabs[0]) return 'v-model did not update in place';
      const edge = (t.$('.tabs__line') as any).__e;   // where indicator() put the line (clip-path insets)
      if (!edge || Math.abs(edge.l - tabs[2].offsetLeft) > 2) return 'line did not move under the tab';
    },
  },
  {
    name: 'Tabs · uncontrolled',
    template: `<Tabs :items="['Overview', 'Activity']" default-value="Activity" />`,
    async check(root, t) {
      const tabs = t.$$('.tabs button');
      if (t.$('.tabs')!.getAttribute('data-tabs') !== 'tabs') return 'default name';
      if (tabs[1].getAttribute('aria-selected') !== 'true') return 'default-value ignored';
      await t.click(tabs[0]); await t.tick();
      if (tabs[0].getAttribute('aria-selected') !== 'true') return 'click did not select';
    },
  },
  {
    name: 'Chips · single',
    template: `<Chips name="kind" :options="[['all', 'All'], ['scooter', 'Scooters', 'moto'], 'bikes']" default-value="all" @change="(v) => log(v)" />`,
    async check(root, t) {
      const cs = t.$$('.chips[data-chips="kind"] > button.chip[data-v]');
      if (cs.length !== 3 || t.$('.chips[data-multi]') || !cs[1].querySelector('svg') || cs[0].getAttribute('aria-pressed') !== 'true') return 'markup differs from chips()';
      await t.click(cs[2]); await t.tick();
      if (cs[2].getAttribute('aria-pressed') !== 'true' || cs[0].getAttribute('aria-pressed') !== 'false' || t.logged[0]?.[0] !== 'bikes') return 'click did not pick it';
    },
  },
  {
    name: 'Chips · multi, v-model',
    template: `<Chips v-model="shifts" multi :options="['morning', 'day', 'late']" @change="(v) => log(v)" /><b id="out">{{ shifts.join() }}</b>`,
    setup: () => ({ shifts: ref(['late']) }),
    async check(root, t) {
      const cs = t.$$('.chips[data-multi] .chip');
      await t.click(cs[0]); await t.tick();
      if (JSON.stringify(t.logged[0]?.[0]) !== '["morning","late"]' || t.$('#out')!.textContent !== 'morning,late') return 'multi value wrong: ' + JSON.stringify(t.logged[0]?.[0]);
      await t.click(cs[2]); await t.tick();
      if (JSON.stringify(t.logged[1]?.[0]) !== '["morning"]' || cs[2].getAttribute('aria-pressed') !== 'false') return 'multi un-pick wrong';
      t.state.shifts.value = ['day']; await t.tick();
      if (cs[1].getAttribute('aria-pressed') !== 'true' || cs[0].getAttribute('aria-pressed') !== 'false') return 'model change not shown';
    },
  },
  {
    name: 'Range · v-model',
    template: `<Range v-model="days" :min="1" :max="11" aria-label="Days" @change="(v) => log(v)" /><button type="button" class="ext" @click="days = 11">max</button><b id="out">{{ days }}</b>`,
    setup: () => ({ days: ref(3) }),
    async check(root, t) {
      const r = t.$<HTMLInputElement>('input.range[type="range"]')!;
      if (r.min !== '1' || r.max !== '11' || r.value !== '3' || r.getAttribute('aria-label') !== 'Days') return 'range() markup differs';
      await t.sleep(1000);
      if (r.style.getPropertyValue('--p').trim() !== '20%') return 'fill not 20%: ' + r.style.getPropertyValue('--p');
      setValue(r, '6'); r.dispatchEvent(new Event('input', { bubbles: true })); await t.tick();
      if (t.logged[0]?.[0] !== 6 || t.$('#out')!.textContent !== '6' || r.style.getPropertyValue('--p').trim() !== '50%') return 'input did not change it';
      await t.click('.ext'); await t.tick();
      if ((r.value as string) !== '11' || r.style.getPropertyValue('--p').trim() !== '100%' || t.$('input.range') !== r) return 'v-model did not update in place';
    },
  },
  {
    name: 'Range · uncontrolled',
    template: `<Range />`,
    check: (root, t) => (t.$<HTMLInputElement>('.range')!.value === '50' ? '' : 'default should be halfway'),
  },
  {
    name: 'Swatch',
    template: `<Swatch default-value="#0ea5e9" aria-label="Label colour" @change="(v) => log(v)" /><Swatch v-model="colour" class="two" /><b id="out">{{ colour }}</b>`,
    setup: () => ({ colour: ref('#22c55e') }),
    async check(root, t) {
      const [s, s2] = t.$$<HTMLInputElement>('input.swatch[type="color"]');
      if (s.value !== '#0ea5e9' || s.getAttribute('aria-label') !== 'Label colour') return 'default-value ignored';
      setValue(s, '#ff0000'); s.dispatchEvent(new Event('input', { bubbles: true })); s.dispatchEvent(new Event('change', { bubbles: true })); await t.tick();
      if (t.logged[0]?.[0] !== '#ff0000' || (s.value as string) !== '#ff0000') return '@change did not run';
      if (s2.value !== '#22c55e') return 'v-model start';
      setValue(s2, '#000000'); s2.dispatchEvent(new Event('input', { bubbles: true })); await t.tick();
      if (t.$('#out')!.textContent !== '#000000') return 'v-model not updated';
      t.state.colour.value = '#ffffff'; await t.tick();
      if ((s2.value as string) !== '#ffffff') return 'model change not shown';
    },
  },
  {
    name: 'SearchBox',
    template: `<SearchBox placeholder="Search bikes…" class="mine" name="q" @change="(v) => log('change', v)" @search="(q) => log('search', q)" />`,
    async check(root, t) {
      const box = t.$('label.searchbox.mine')!, i = t.$<HTMLInputElement>('label.searchbox > input.input')!;
      if (!box.querySelector(':scope > svg') || i.placeholder !== 'Search bikes…' || i.getAttribute('aria-label') !== 'Search bikes…' || i.name !== 'q' || i.classList.contains('mine')) return 'markup differs from searchbox()';
      await t.key(i, 'Enter');
      if (t.logged.length) return 'empty Enter should not search';
      await t.type(i, 'helmet');
      if (t.logged.at(-1)?.[1] !== 'helmet') return '@change did not run';
      await t.key(i, 'Enter');
      if (JSON.stringify(t.logged.at(-1)) !== '["search","helmet"]') return '@search did not run';
    },
  },
  {
    name: 'SearchBox · v-model',
    template: `<SearchBox v-model="q" size="sm" @keydown="(e) => e.key === 'Escape' && log('esc')" /><b id="out">{{ q }}</b>`,
    setup: () => ({ q: ref('honda') }),
    async check(root, t) {
      const i = t.$<HTMLInputElement>('input.input.input--sm')!;
      if (i.value !== 'honda' || i.placeholder !== 'Search…') return 'start value / default placeholder';
      await t.type(i, ' click'); await t.tick();
      if (t.$('#out')!.textContent !== 'honda click') return 'v-model not updated';
      t.state.q.value = 'yamaha'; await t.tick();
      if ((i.value as string) !== 'yamaha' || t.$('input.input') !== i) return 'model change not shown in place';
      await t.key(i, 'Escape');
      if (t.logged[0]?.[0] !== 'esc') return '@keydown not passed to the input';
    },
  },
  {
    name: 'Select · v-model',
    template: `<Field label="Bike"><Select v-model="bike" name="bike" @change="(v) => log(v)"
        :options="[{ group: 'Motor', options: [['scooter', 'Scooter 125', 'moto'], ['big', 'Big scooter 160']] }, { group: 'Pedal', options: [['ebike', 'E-bike', 'bike'], ['city', 'City bike']] }]" /></Field>
      <button type="button" class="ext" @click="bike = 'city'">city</button><b id="out">{{ bike }}</b>`,
    setup: () => ({ bike: ref('ebike') }),
    async check(root, t) {
      const sel = t.$<HTMLSelectElement>('label.field select.input[name="bike"]')!;
      const btn = t.$<HTMLButtonElement>('label.field button.dd[aria-haspopup="listbox"]');
      if (!btn || !sel.classList.contains('dd__native') || sel.getAttribute('aria-hidden') !== 'true' || sel.tabIndex !== -1) return 'dropdown() did not upgrade the select';
      if (t.$$('button.dd').length !== 1) return 'more than one dropdown button';
      if (sel.value !== 'ebike' || btn.querySelector('.dd__val')?.textContent !== 'E-bike' || sel.querySelectorAll('optgroup').length !== 2 || sel.querySelector('option[data-icon="moto"]') === null) return 'value / groups / icons wrong';
      if (!btn.getAttribute('aria-label')?.startsWith('Bike')) return 'label not read from the Field';
      await t.click(btn); await t.sleep(250);
      const opts = [...document.querySelectorAll<HTMLButtonElement>('.pop--dd .dd__opt')];
      if (opts.length !== 4 || !document.querySelector('.pop--dd .dd__group')) return 'list did not open with groups';
      await t.click(opts[1]); await t.sleep(500);
      if (t.logged[0]?.[0] !== 'big' || t.$('#out')!.textContent !== 'big' || (sel.value as string) !== 'big') return 'picking did not update v-model';
      if (btn.querySelector('.dd__val')?.textContent !== 'Big scooter 160') return 'button text did not roll in';
      await t.click('.ext'); await t.sleep(500);
      if ((sel.value as string) !== 'city' || btn.querySelector('.dd__val')?.textContent !== 'City bike' || t.$('button.dd') !== btn || t.$('select') !== sel) return 'v-model did not update in place';
    },
  },
  {
    name: 'Select · uncontrolled, small',
    template: `<Select size="sm" aria-label="Status" :options="['Open', 'Closed']" disabled />`,
    check(root, t) {
      const btn = t.$<HTMLButtonElement>('button.dd.dd--sm');
      if (!btn || !btn.disabled || btn.textContent !== 'Open' || !t.$('select.input.input--sm[aria-label="Status"]')) return 'small / disabled / default wrong';
    },
  },
  {
    name: 'Select · value the app keeps',
    template: `<Select :model-value="'ebike'" :options="[['scooter', 'Scooter 125'], ['ebike', 'E-bike']]" @change="(v) => log(v)" />`,
    async check(root, t) {
      const sel = t.$<HTMLSelectElement>('select')!, btn = t.$<HTMLButtonElement>('button.dd')!;
      await t.click(btn); await t.sleep(250);
      await t.click(document.querySelector('.pop--dd .dd__opt')); await t.sleep(500);
      if (t.logged[0]?.[0] !== 'scooter') return '@change not called';
      if (sel.value !== 'ebike' || btn.querySelector('.dd__val')?.textContent !== 'E-bike') return 'pick not undone when the app kept its value';
    },
  },
  {
    name: 'Otp · v-model',
    template: `<Otp v-model="code" :length="4" :gather="false" @change="(c) => log('change', c)" @complete="(c) => { log('done', c); return c === '2468'; }" />
      <button type="button" class="ext" @click="code = '13'">13</button><b id="out">{{ code }}</b>`,
    setup: () => ({ code: ref('') }),
    async check(root, t) {
      const el = t.$('.otp[role="group"][data-otp="code"][data-len="4"]')!;
      const boxes = t.$$<HTMLInputElement>('.otp > input.otp__box');
      if (!el || boxes.length !== 4 || !el.querySelector('.otp__done svg path') || boxes[0].autocomplete !== 'one-time-code' || boxes[1].getAttribute('aria-label') !== 'Verification code, 2 of 4' || boxes[0].inputMode !== 'numeric') return 'markup differs from otp()';
      await t.click('.ext'); await t.tick();
      if (boxes[0].value !== '1' || boxes[1].value !== '3' || boxes[2].value !== '') return 'v-model not written into the boxes';
      boxes.forEach((b) => { b.value = ''; });
      await t.type(boxes[0], '1'); await t.type(boxes[1], '3'); await t.type(boxes[2], '5'); await t.type(boxes[3], '7');
      await t.sleep(50);
      if (!t.logged.some((l) => l[0] === 'done' && l[1] === '1357')) return '@complete did not run';
      if (!t.logged.some((l) => l[0] === 'change' && l[1] === '1357')) return '@change did not follow typing';
      await t.sleep(2000);
      if (el.classList.contains('is-good')) return 'a false answer turned it green';
      if (boxes.some((b) => b.value) || t.$('#out')!.textContent !== '') return 'bad code did not clear (or v-model missed it)';
      const paste = new Event('paste', { bubbles: true, cancelable: true }) as any;
      paste.clipboardData = { getData: () => '2468' };
      boxes[0].dispatchEvent(paste); await t.sleep(100);
      if (t.$('#out')!.textContent !== '2468' || !el.classList.contains('is-good')) return 'paste of the right code did not turn it green';
      if (t.$('.otp') !== el) return 'remounted';
    },
  },
  {
    name: 'Otp · letters, split',
    template: `<Otp :length="6" letters split mask label="Invite code" name="invite" default-value="ab12" />`,
    check(root, t) {
      const el = t.$('.otp.otp--letters[data-letters][data-otp="invite"]');
      if (!el || !t.$('.otp > .otp__dash') || t.$$('.otp__box')[3]?.previousElementSibling?.className !== 'otp__dash') return 'letters / split markup differs';
      const b = t.$$<HTMLInputElement>('.otp__box');
      if (b[0].type !== 'password' || b[0].inputMode !== 'text' || b[0].value !== 'A' || b[3].value !== '2' || !b[1].classList.contains('is-filled') || b[0].hasAttribute('pattern')) return 'mask / default-value wrong';
    },
  },
] satisfies Fixture[];
