import { ref } from 'vue';
import { useFeedback, useFlash, useTick, useTheme, useIndicator } from '@gecko-ui-kit/vue';
import type { Fixture, Tools } from './fixture';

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
const leftOf = (pill: HTMLElement) => parseFloat(pill.style.clipPath.replace(/^inset\(/, '').split(' ')[3]);

type Task = { id: string; title: string };
const TASKS = (): Task[] => [{ id: 'a', title: 'Check brakes' }, { id: 'b', title: 'Wash scooter' }, { id: 'c', title: 'Charge e-bike' }];
const TABS = [{ label: 'Home', icon: 'home' }, { label: 'Bikes', icon: 'box' }, { label: 'Trips', icon: 'calendar' }, { label: 'Me', icon: 'user' }];

export default [
  {
    name: 'Indicator',
    template: `<Indicator as="nav" :active="cur" :radius="99" class="demo-ind" style="display: flex; gap: 4px">
      <button v-for="k in ['home', 'bikes', 'bookings']" :key="k" type="button" :class="'it-' + k" :aria-current="cur === k ? 'page' : undefined" @click="cur = k">{{ k }}</button>
    </Indicator>`,
    setup: () => ({ cur: ref('home') }),
    async check(root, t) {
      const pill = t.$('.demo-ind > .gk-indicator__pill');
      if (!pill || pill !== t.$('.demo-ind')!.firstElementChild) return 'pill is not the first child';
      await t.sleep(60);
      if (getComputedStyle(pill).opacity !== '1' || !pill.style.clipPath.includes('inset')) return 'pill not placed on the active item';
      await t.click('.it-bookings'); await t.tick();
      if (getComputedStyle(pill).opacity !== '1') return 'a re-render hid the pill';
      await t.sleep(800);
      const b = t.$('.it-bookings')!;
      if (Math.abs(leftOf(pill) - b.offsetLeft) > 2) return `pill did not move to the clicked item (left ${leftOf(pill)} vs ${b.offsetLeft})`;
    },
  },
  {
    name: 'useIndicator',
    template: `<nav class="menu2" style="position: relative; isolation: isolate; display: flex; gap: 4px">
      <span ref="pill" class="menu2__pill" style="position: absolute; inset: 0; opacity: 0; z-index: -1; background: var(--gk-accent)"></span>
      <button v-for="k in ['day', 'week']" :key="k" type="button" :class="'it-' + k" :aria-pressed="String(cur === k)" @click="cur = k">{{ k }}</button>
    </nav>`,
    setup: () => { const cur = ref('day'); return { cur, pill: useIndicator(cur, { radius: 99 }) }; },
    async check(root, t) {
      const pill = t.$('.menu2__pill')!;
      await t.sleep(60);
      if (!pill.style.clipPath.includes('inset')) return 'pill not placed';
      await t.click('.it-week'); await t.sleep(800);
      if (Math.abs(leftOf(pill) - t.$('.it-week')!.offsetLeft) > 2) return 'pill did not follow the ref';
    },
  },
  {
    name: 'PageSwap',
    template: `<button type="button" class="next" @click="p = (p + 1) % 3">Next</button>
      <PageSwap :swap-key="p" :dir="1" class="gk-view" @swap="log('swapped', p)" :timing="{ out: 0.1, in: 0.3 }">
        <div class="gk-card" data-swap><h3 class="page-title">{{ pages[p] }}</h3></div>
      </PageSwap>`,
    setup: () => ({ p: ref(0), pages: ['Today', 'Bikes', 'Returns'] }),
    async check(root, t) {
      const view = t.$('.gk-view')!;
      if (t.$('.page-title')!.textContent !== 'Today') return 'first page not drawn';
      await t.click('.next'); await t.sleep(700);
      if (t.$('.page-title')!.textContent !== 'Bikes') return 'did not swap to the next page';
      if (t.$('.gk-view') !== view) return 'the view was drawn again instead of swapping in place';
      if (!t.logged.some((e) => e[0] === 'swapped')) return 'onSwap not called';
      if (view.style.transform && !/none|translate\(0px, 0px\)|^$/.test(view.style.transform)) return 'view left shifted: ' + view.style.transform;
      if (getComputedStyle(t.$('.gk-card')!).opacity !== '1') return 'the new page is still faded';
    },
  },
  {
    name: 'useFeedback · useFlash · useTick',
    template: `<form :ref="fb.ref" class="fb" @submit.prevent="fb.shake()">
      <button type="button" class="plus" @click="(e) => { fb.pop(e); n++ }">+</button>
      <button type="button" class="minus" @click="n--">-</button>
      <b class="qty" ref="tickEl">{{ n }}</b>
      <b class="total" ref="flashEl">฿{{ n * 320 }}</b>
      <button type="submit" class="no">Confirm</button>
    </form>`,
    setup: () => {
      const n = ref(2);
      return { n, fb: useFeedback(), flashEl: useFlash(() => n.value * 320), tickEl: useTick(n) };
    },
    async check(root, t) {
      await t.click('.plus'); await t.tick(); await t.sleep(40);
      if (t.$('.qty')!.textContent !== '3') return 'state did not change';
      if (!t.$('.total')!.classList.contains('gk-is-flash')) return 'useFlash did not flash';
      if (!t.$('.qty')!.classList.contains('gk-tick-up')) return 'useTick did not tick up';
      await t.click('.minus'); await t.tick(); await t.sleep(40);
      if (!t.$('.qty')!.classList.contains('gk-tick-down')) return 'useTick did not tick down';
      if (!(t.state.fb.ref.value instanceof HTMLFormElement)) return 'fb.ref not set';
      (t.$('.fb') as HTMLFormElement).requestSubmit(); await t.sleep(60);
    },
  },
  {
    name: 'ConfettiButton',
    template: `<ConfettiButton variant="primary" icon="sparkle" :count="40" :duration="1.5" @click="log('click')">Celebrate</ConfettiButton>`,
    async check(root, t) {
      const b = t.$('button.gk-btn.gk-btn--primary');
      if (!b || !b.querySelector(':scope > svg.gk-ico') || b.querySelector(':scope > span')?.textContent !== 'Celebrate') return 'markup differs from btn()';
      await t.click(b); await t.sleep(80);
      if (t.logged[0]?.[0] !== 'click') return 'onClick not called';
      if (!document.querySelector('canvas.gk-confetti-layer')) return 'no confetti canvas';
      // left flying on purpose: unmount must stop the burst and remove the canvas
    },
  },
  {
    name: 'Sortable · one list (v-model)',
    template: `<Sortable v-model="tasks" :get-key="(t) => t.id" class="list" style="display: grid; gap: 8px; width: 240px" item-class="kcard"
        @reorder="(next, info) => log(next.map((t) => t.id).join(','), info.from, info.to)">
      <template #item="{ item, index }"><div style="padding: 10px; border: 1px solid var(--gk-line, #ccc)">{{ index }}. {{ item.title }}</div></template>
    </Sortable><b id="out">{{ tasks.map((t) => t.id).join(',') }}</b>`,
    setup: () => ({ tasks: ref(TASKS()) }),
    async check(root, t) {
      if (keysOf(t) !== 'a,b,c' || !t.$('.list[data-sort-zone] > .kcard[data-sort-item="a"]')) return 'markup differs';
      if (t.$('[data-sort-item="b"]')!.textContent !== '1. Wash scooter') return '#item slot not drawn';
      await dragTo(t, t.$('[data-sort-item="a"]')!, t.$('[data-sort-item="c"]')!);
      if (keysOf(t) !== 'b,c,a') return 'order after drag: ' + keysOf(t) + ' log ' + JSON.stringify(t.logged);
      if (JSON.stringify(t.logged[0]) !== '["b,c,a",0,2]') return 'onReorder got ' + JSON.stringify(t.logged[0]);
      if (t.$('#out')!.textContent !== 'b,c,a') return 'v-model not updated';
      if (document.body.classList.contains('gk-is-dragging')) return 'body still dragging';
      t.state.tasks.value = TASKS(); await t.tick();
      if (keysOf(t) !== 'a,b,c') return 'model change not shown';
    },
  },
  {
    name: 'Sortable · board lanes (group)',
    template: `<div style="display: flex; gap: 12px">
      <Sortable v-for="id in ['todo', 'done']" :key="id" group="board" v-model="lanes[id]" :get-key="(t) => t.id" :class="'lane lane-' + id"
          style="display: grid; gap: 8px; width: 150px; min-height: 160px; padding: 8px" @reorder="(next) => log(id, next.map((t) => t.id).join(','))">
        <b class="lane__title">{{ id }}</b>
        <template #item="{ item }"><div style="padding: 10px">{{ item.title }}</div></template>
      </Sortable>
    </div>`,
    setup: () => { const all = TASKS(); return { lanes: ref<Record<string, Task[]>>({ todo: all.slice(0, 2), done: all.slice(2) }) }; },
    async check(root, t) {
      if (!t.$('.lane-todo > .lane__title')) return 'default slot not drawn in the zone';
      await dragTo(t, t.$('[data-sort-item="a"]')!, t.$('.lane-done')!.querySelector('.lane__title')!);
      if (keysOf(t, '.lane-todo > [data-sort-item]') !== 'b' || keysOf(t, '.lane-done > [data-sort-item]') !== 'c,a') return 'card did not move lanes: ' + JSON.stringify(t.logged);
    },
  },
  {
    name: 'Sortable · without v-model',
    template: `<Sortable :default-value="['Pim', 'Arthit', 'Nok']" as="ul" class="crew" style="display: grid; gap: 8px; width: 200px; list-style: none; padding: 0" @item-click="(n) => log('open', n)" />`,
    async check(root, t) {
      if (keysOf(t) !== 'Pim,Arthit,Nok' || !t.$('ul.crew > li[data-sort-item="Pim"]') || t.$('li[data-sort-item="Pim"]')!.textContent !== 'Pim') return 'markup differs';
      await dragTo(t, t.$('[data-sort-item="Nok"]')!, t.$('[data-sort-item="Pim"]')!);
      if (keysOf(t) !== 'Nok,Pim,Arthit') return 'did not keep its own order: ' + keysOf(t);
      const it = t.$('[data-sort-item="Arthit"]')!, c = center(it);
      it.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, button: 0, pointerType: 'mouse', clientX: c.x, clientY: c.y }));
      dispatchEvent(new PointerEvent('pointerup', { bubbles: true, pointerType: 'mouse', clientX: c.x, clientY: c.y }));
      await t.sleep(30);
      if (JSON.stringify(t.logged[0]) !== '["open","Arthit"]') return 'item-click: ' + JSON.stringify(t.logged);
    },
  },
  {
    name: 'ThemeToggle · useTheme',
    template: `<ThemeToggle storage-key="" :duration="150" @change="(t) => log(t)" /><output>{{ theme }}</output>`,
    setup: () => { const [theme] = useTheme({ storageKey: '' }); return { theme }; },
    async check(root, t) {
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
    template: `<SendButton variant="primary" :back="0.3" @done="log('done')">Send</SendButton>`,
    async check(root, t) {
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
    name: 'SendButton · controlled, new label',
    template: `<SendButton variant="primary" :sent="sent" @done="log('done')">{{ label }}</SendButton>
      <button type="button" class="toggle" @click="sent = !sent">toggle</button>`,
    setup: () => ({ sent: ref(false), label: ref('Send') }),
    async check(root, t) {
      const b = t.$('button.gk-btn')!;
      await t.click(b); await t.sleep(100);
      if (b.classList.contains('gk-fly')) return 'controlled button flew on its own click';
      await t.click('.toggle'); await t.sleep(1400);
      if (!b.classList.contains('gk-is-sent') || t.logged[0]?.[0] !== 'done') return 'sent=true did not send';
      await t.click('.toggle'); await t.sleep(1000);
      if (b.classList.contains('gk-is-sent')) return 'sent=false did not reset';
      t.state.label.value = 'Send again'; await t.tick();
      const nb = t.$('button.gk-btn')!;
      if (nb === b || nb.querySelector(':scope > span')?.textContent !== 'Send again') return 'a new label should draw a new button';
    },
  },
  {
    name: 'DeleteButton',
    template: `<DeleteButton variant="danger" :back="0" @done="log('done')">Delete</DeleteButton>`,
    async check(root, t) {
      const b = t.$('button.gk-btn.gk-btn--danger')!;
      if (!b.querySelector(':scope > svg.gk-bin .gk-bin__lid') || b.querySelector(':scope > span')?.textContent !== 'Delete') return 'markup differs (bin icon + label)';
      await t.click(b); await t.sleep(2400);
      if (t.logged[0]?.[0] !== 'done') return 'onDone not called';
      if (!b.classList.contains('gk-is-eaten') || b.querySelector(':scope > span')!.textContent !== 'Deleted') return 'label not eaten';
    },
  },
  {
    name: 'DownloadButton',
    template: `<DownloadButton variant="primary" :progress="p" :state="state" done="Saved">Download</DownloadButton>
      <button type="button" class="half" @click="p = 0.5">half</button>
      <button type="button" class="unknown" @click="p = null">unknown</button>
      <button type="button" class="finish" @click="state = 'done'">finish</button>
      <button type="button" class="idle" @click="state = undefined; p = undefined">idle</button>`,
    setup: () => ({ p: ref<number | null | undefined>(undefined), state: ref<string | undefined>(undefined) }),
    async check(root, t) {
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
    template: `<HoldButton :duration="0.3" hint="Hold to delete" done="Deleted" @confirm="log('confirm')" @cancel="(b, h, p) => log('cancel', typeof p)">Delete bike</HoldButton>`,
    async check(root, t) {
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
    template: `<HoldButton look="ring" tone="accent" icon="trash">Delete</HoldButton>`,
    check: (root, t) => (t.$('button.gk-iconbtn.gk-hold--ring[aria-label="Delete"] > .gk-hold__ring .gk-hold__arc') ? '' : 'ring markup differs'),
  },
  {
    name: 'ExpandSearch',
    template: `<ExpandSearch v-model="q" v-model:open="isOpen" placeholder="Search bikes…" @change="(v) => log('change', v)" @search="(v) => log('search', v)" @open="log('open')" />
      <output>{{ q }}</output><i class="open">{{ isOpen }}</i><button type="button" class="set" @click="q = 'honda'">set</button>`,
    setup: () => ({ q: ref(''), isOpen: ref(false) }),
    async check(root, t) {
      const box = t.$('form.gk-xs[role="search"]')!;
      if (!box || !t.$('.gk-xs > .gk-xs__btn') || !t.$('.gk-xs > input.gk-xs__input') || !t.$('.gk-xs > .gk-xs__close')) return 'markup differs from searchField()';
      await t.click('.gk-xs__btn'); await t.sleep(700);
      if (!box.classList.contains('gk-is-open') || !t.logged.some((e) => e[0] === 'open')) return 'did not open';
      if (t.$('.open')!.textContent !== 'true') return 'v-model:open not updated';
      await t.type('.gk-xs__input', 'abc'); await t.sleep(50);
      if (t.$('output')!.textContent !== 'abc') return 'typing did not reach v-model';
      if (!t.logged.some((e) => e[0] === 'change' && e[1] === 'abc')) return '@change not called';
      (box as HTMLFormElement).requestSubmit(); await t.sleep(50);
      if (!t.logged.some((e) => e[0] === 'search' && e[1] === 'abc')) return 'onSearch not called';
      await t.click('.set'); await t.tick();
      if ((t.$('.gk-xs__input') as HTMLInputElement).value !== 'honda') return 'v-model value not put in the field';
      await t.key('.gk-xs__input', 'Escape'); await t.sleep(400);
      if (t.$('output')!.textContent !== '') return 'Escape did not clear';
      t.state.isOpen.value = false; await t.tick(); await t.sleep(1100);
      if (box.classList.contains('gk-is-open')) return 'v-model:open = false did not close it';
      if (t.$('form.gk-xs') !== box) return 'drawn again';
    },
  },
  {
    name: 'LiquidTabs',
    template: `<div style="padding-top: 40px; max-width: 360px"><LiquidTabs v-model="tab" :items="tabs" @change="(i) => log(i)" label="Phone tabs" />
      <button type="button" class="first" @click="tab = 0">first</button><output>{{ tab }}</output></div>`,
    setup: () => ({ tab: ref(1), tabs: TABS }),
    async check(root, t) {
      const nav = t.$('nav.gk-lq[aria-label="Phone tabs"]')!;
      const tabs = t.$$('.gk-lq > .gk-lq__tab');
      if (!nav || tabs.length !== 4 || !t.$('.gk-lq > .gk-lq__goo > .gk-lq__bub') || !t.$('.gk-lq > svg.gk-lq__defs filter')) return 'markup differs from liquidBar()';
      if (tabs[1].getAttribute('aria-current') !== 'page') return 'value not active';
      await t.click(tabs[3]); await t.sleep(900);
      if (t.logged[0]?.[0] !== 3 || tabs[3].getAttribute('aria-current') !== 'page' || !tabs[3].classList.contains('gk-is-on')) return 'click did not select';
      if (t.$('output')!.textContent !== '3') return 'v-model not updated';
      await t.click('.first'); await t.sleep(900);
      if (tabs[0].getAttribute('aria-current') !== 'page' || tabs[3].hasAttribute('aria-current')) return 'value change did not move it';
      if (t.$('nav.gk-lq') !== nav) return 'drawn again';
    },
  },
  {
    name: 'LiquidTabs · without v-model',
    template: `<div style="padding-top: 40px; max-width: 360px"><LiquidTabs :items="tabs" :default-value="2" :labels="false" /></div>`,
    setup: () => ({ tabs: TABS }),
    async check(root, t) {
      const tabs = t.$$('.gk-lq.gk-lq--icons > .gk-lq__tab');
      if (tabs.length !== 4 || tabs[2].getAttribute('aria-current') !== 'page') return 'default-value / labels';
      await t.click(tabs[0]); await t.sleep(900);
      if (tabs[0].getAttribute('aria-current') !== 'page') return 'click did not select';
    },
  },
  {
    name: 'Burger',
    template: `<Burger v-model:open="open" @toggle="(v) => log(v)" controls="main-menu" /><div id="main-menu" :hidden="!open">Menu</div>`,
    setup: () => ({ open: ref(false) }),
    async check(root, t) {
      const b = t.$('button.gk-iconbtn[aria-controls="main-menu"]')!;
      if (!b || t.$$('.gk-burger > i').length !== 3 || b.getAttribute('aria-label') !== 'Open menu') return 'markup differs';
      await t.click(b); await t.tick(); await t.sleep(600);
      if (b.getAttribute('aria-expanded') !== 'true' || b.getAttribute('aria-label') !== 'Close menu' || t.logged[0]?.[0] !== true) return 'click did not open';
      if (t.$<HTMLElement>('#main-menu')!.hidden) return 'menu not shown';
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true })); await t.tick(); await t.sleep(600);
      if (b.getAttribute('aria-expanded') !== 'false' || t.logged[1]?.[0] !== false) return 'Escape did not close';
      t.state.open.value = true; await t.tick();
      if (b.getAttribute('aria-expanded') !== 'true' || !b.classList.contains('gk-is-open') || t.$('button.gk-iconbtn') !== b) return 'v-model change not shown in place';
    },
  },
  {
    name: 'Burger · uncontrolled',
    template: `<Burger default-open :escape="false" :words="{ open: 'เปิดเมนู', close: 'ปิดเมนู' }" />`,
    async check(root, t) {
      const b = t.$('button.gk-iconbtn')!;
      if (b.getAttribute('aria-expanded') !== 'true' || b.getAttribute('aria-label') !== 'ปิดเมนู') return 'defaultOpen ignored';
      await t.click(b); await t.tick();
      if (b.getAttribute('aria-expanded') !== 'false') return 'click did not close';
    },
  },
] satisfies Fixture[];
