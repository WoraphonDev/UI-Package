import { ref } from 'vue';
import { confirm, useConfirm, toast, useLoadingBar, useBgTask } from '@gecko-ui-kit/vue';
import type { Fixture } from './fixture';

const $ = <E extends Element = HTMLElement>(s: string) => document.querySelector<E>(s);
const $$ = (s: string) => [...document.querySelectorAll<HTMLElement>(s)];
const esc = (key = 'Escape') => window.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }));
const IMG = (fill: string) => `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="40" height="30"><rect width="40" height="30" fill="${fill}"/></svg>`)}`;
const BIKES = [{ name: 'Honda Click', plate: 'กข 1234' }, { name: 'Yamaha NMAX', plate: 'กข 5678' }, { name: 'Vespa <Primavera>', plate: 'คง 9' }];

export default [
  {
    name: 'Modal · v-model:open, slots',
    template: `<button id="open" @click="open = true">Edit</button>
      <Modal v-model:open="open" title="Edit bike" sub="Honda Click" size="sm" @close="log('close')">
        <input id="plate" :value="plate" />
        <template #footer><Button id="save" variant="primary" @click="open = false">Save</Button></template>
      </Modal>`,
    setup: () => ({ open: ref(false), plate: ref('1กข 123') }),
    async check(root, t) {
      if (document.querySelector('.gk-modal')) return 'open before asked';
      await t.click('#open'); await t.sleep(500);
      const m = document.querySelector('.gk-modal.gk-modal--sm');
      if (!m) return 'did not open';
      if (m.getAttribute('aria-label') !== 'Edit bike' || !m.querySelector('.gk-modal__head p')?.textContent?.includes('Honda Click')) return 'title/sub';
      if ((m.querySelector('#plate') as HTMLInputElement)?.value !== '1กข 123') return 'body slot not inside';
      if (document.activeElement?.id !== 'plate') return 'focus not on the first field';
      await t.click(m.querySelector('#save')); await t.sleep(700);
      if (document.querySelector('.gk-modal')) return 'did not close';
      if (t.logged.length) return 'close fired when the app closed it';
      await t.click('#open'); await t.sleep(500);
      await t.key(document.body, 'Escape'); await t.sleep(700);
      if (document.querySelector('.gk-modal')) return 'Esc did not close';
      if (t.state.open.value !== false) return 'v-model:open not set to false';
      if (JSON.stringify(t.logged) !== '[["close"]]') return 'close: ' + JSON.stringify(t.logged);
    },
  },
  {
    name: 'Reader · v-model:open, footer, contents link',
    template: `<button id="open" @click="open = true">Privacy</button>
      <Reader v-model:open="open" title="Privacy policy" sub="Updated 1 December 2026" progress @close="log('close')">
        <div class="gk-prose">
          <ol><li><a href="#v-rights" class="toc">Your rights</a></li></ol>
          <p v-for="i in 14" :key="'a' + i">We keep only what we need to run your booking and to help if something goes wrong.</p>
          <h3 id="v-rights">Your rights</h3>
          <p v-for="i in 40" :key="'b' + i">You can ask to see, fix or remove what we keep about you.</p>
          <p class="last">The end.</p>
        </div>
        <template #footer><a href="#full" class="full">Open as a full page</a><Button id="done" @click="open = false">Close</Button></template>
      </Reader>`,
    setup: () => ({ open: ref(false) }),
    async check(root, t) {
      await t.click('#open'); await t.sleep(700);
      const m = $('.gk-modal.gk-modal--reader');
      if (!m) return 'did not open as a reader';
      if (m.getAttribute('aria-label') !== 'Privacy policy') return 'title not its name';
      if (!m.querySelector('.gk-modal__body .last')) return 'slot not inside';
      if (!m.querySelector('.gk-modal__foot #done') || !m.querySelector('.gk-modal__foot .full')) return 'footer not inside';
      if (document.activeElement !== m.querySelector('h3')) return 'focus did not start on the title';
      const body = m.querySelector<HTMLElement>('.gk-modal__body')!, bar = m.querySelector<HTMLElement>('.gk-reader__bar i');
      if (!bar) return 'no reading bar';
      body.scrollTop = 1e6; await t.sleep(250);
      if (!m.classList.contains('gk-is-scrolled')) return 'no line under the head after scrolling';
      if (bar.style.getPropertyValue('--gk-read') !== '1') return 'bar not full at the end';
      body.scrollTop = 0; await t.sleep(100);
      const before = location.hash;
      await t.click(m.querySelector('.toc')); await t.sleep(900);
      if (location.hash !== before) return 'contents link changed the address';
      const gap = $('#v-rights')!.getBoundingClientRect().top - body.getBoundingClientRect().top;
      if (Math.abs(gap - 16) > 3) return 'contents link did not bring the heading under the head: ' + gap;
      await t.key(document.body, 'Escape'); await t.sleep(700);
      if ($('.gk-modal')) return 'Esc did not close';
      if (t.state.open.value !== false) return 'v-model:open not set to false';
      if (JSON.stringify(t.logged) !== '[["close"]]') return 'close: ' + JSON.stringify(t.logged);
    },
  },
  {
    name: 'Modal · changes while open',
    template: `<Button class="open" @click="open = true">Open</Button>
      <Modal v-model:open="open" :title="title" :sub="title === 'Edit bike' ? 'Honda Click' : ''">
        <p class="inside">Hello from Vue</p>
        <button type="button" class="retitle" @click="title = 'Edit scooter'">Rename</button>
        <button type="button" class="nofoot" @click="foot = false">No footer</button>
        <template v-if="foot" #footer><Button class="ok" @click="open = false">Done</Button></template>
      </Modal>`,
    setup: () => ({ open: ref(false), title: ref('Edit bike'), foot: ref(true) }),
    async check(root, t) {
      await t.click('.open'); await t.sleep(700);
      const box = $('.gk-modal');
      if (!box?.querySelector('.gk-modal__body .inside') || !box.querySelector('.gk-modal__foot .ok')) return 'slots not inside';
      await t.click($('.gk-modal .retitle')); await t.tick();
      if ($('.gk-modal') !== box) return 'modal was rebuilt on a title change';
      if (box.querySelector('h3')?.textContent !== 'Edit scooter' || box.getAttribute('aria-label') !== 'Edit scooter') return 'title did not change while open';
      if (!box.querySelector<HTMLElement>('.gk-modal__head p')?.hidden) return 'empty sub still shown';
      await t.click($('.gk-modal .nofoot')); await t.tick();
      if (box.querySelector<HTMLElement>('.gk-modal__foot')?.style.display !== 'none') return 'footer did not go';
      ($('.gk-modal [data-close]') as HTMLElement).click(); await t.sleep(700);
      if ($('.gk-modal')) return '✕ did not close';
      if (t.state.open.value !== false) return 'v-model:open not set to false';
    },
  },
  {
    name: 'Modal · #title slot',
    template: `<Button class="open" @click="open = true">Open</Button>
      <Modal v-model:open="open" size="lg"><template #title><span class="node-title">Rider <b>Somchai</b></span></template><p class="inside2">Body</p></Modal>`,
    setup: () => ({ open: ref(false) }),
    async check(root, t) {
      await t.click('.open'); await t.sleep(600);
      const m = $('.gk-modal');
      if (!m?.classList.contains('gk-modal--lg')) return 'size not applied';
      if (!m.querySelector('h3 .node-title b')) return 'title slot not inside h3';
      const id = m.getAttribute('aria-labelledby');
      if (!id || document.getElementById(id) !== m.querySelector('h3')) return 'not labelled by its title';
      if (m.querySelector('.gk-modal__foot')?.getAttribute('style')?.includes('none') !== true) return 'empty footer shown';
      ($('.gk-scrim') as HTMLElement).click(); await t.sleep(700);
      if ($('.gk-modal')) return 'scrim did not close';
      if (document.querySelector('.inside2')) return 'slot content left behind';
    },
  },
  {
    name: 'Drawer · v-model:open, slots',
    template: `<Button class="open" @click="open = true">Open</Button>
      <Drawer v-model:open="open" title="Somchai K." sub="Customer since 2023" side="left" @close="log('close')">
        <template #head><span class="gk-av gk-av--teal head-av">SK</span></template>
        <section class="gk-card d-card">Bookings: 12</section>
        <section class="gk-card d-card">Rating: 4.8</section>
        <template #footer><Button class="msg">Message</Button></template>
      </Drawer>`,
    setup: () => ({ open: ref(false) }),
    async check(root, t) {
      await t.click('.open'); await t.sleep(800);
      const d = $('.gk-drawer');
      if (!d?.classList.contains('gk-drawer--left')) return 'side not applied';
      if (d.querySelectorAll('.gk-drawer__body .d-card').length !== 2) return 'default slot not inside the body';
      if (!d.querySelector('.gk-drawer__title .head-av')) return 'head not before the title';
      if (d.querySelector('h3')?.textContent !== 'Somchai K.' || d.querySelector('.gk-drawer__head p')?.textContent !== 'Customer since 2023') return 'title / sub wrong';
      if (d.getAttribute('aria-label') !== 'Somchai K.') return 'aria-label wrong';
      if (!d.querySelector('.gk-drawer__foot .msg')) return 'footer missing';
      (d.querySelector('[data-close]') as HTMLElement).click(); await t.sleep(800);
      if ($('.gk-drawer')) return 'did not close';
      if (t.state.open.value !== false) return 'v-model:open not set to false';
      if (JSON.stringify(t.logged) !== '[["close"]]') return '@close not called once: ' + JSON.stringify(t.logged);
      if (document.querySelector('.d-card')) return 'slot content left behind';
    },
  },
  {
    name: 'confirm · useConfirm',
    template: `<Button class="ask" @click="askHook">Ask</Button><Button class="ask2" @click="askPlain">Ask</Button>`,
    setup: ({ log }) => {
      const ask = useConfirm();
      return {
        askHook: async () => log('hook', await ask({ title: 'Cancel <b>booking</b>?', body: 'The rider gets a refund.', ok: 'Cancel booking', danger: true })),
        askPlain: async () => log('plain', await confirm({ title: 'Delete bike?' })),
      };
    },
    async check(root, t) {
      await t.click('.ask'); await t.sleep(600);
      const m = $('.gk-modal');
      if (!m) return 'no dialog';
      if (m.querySelector('h3')?.textContent !== 'Cancel <b>booking</b>?' || m.querySelector('h3 b')) return 'title not shown as plain text';
      if (m.getAttribute('aria-label') !== 'Cancel <b>booking</b>?') return 'aria-label wrong';
      if (!m.querySelector('.gk-btn--danger')) return 'danger button missing';
      (m.querySelector('[data-ok]') as HTMLElement).click(); await t.sleep(700);
      if (JSON.stringify(t.logged) !== '[["hook",true]]') return 'OK did not resolve true: ' + JSON.stringify(t.logged);
      await t.click('.ask2'); await t.sleep(600);
      esc(); await t.sleep(700);
      if ($('.gk-modal')) return 'Esc did not close';
      if (JSON.stringify(t.logged[1]) !== '["plain",false]') return 'Esc did not resolve false';
      await t.click('.ask'); await t.sleep(300);   // left open: the unmount must close it
    },
  },
  {
    name: 'Popover · #content, template ref',
    template: `<Popover ref="pop" align="end" label="Share" class-name="gk-pop--wide" @open-change="(o) => log('open', o)">
        <Button class="trigger">Share</Button>
        <template #content="{ close }"><div class="share"><b>Share this booking</b><button type="button" class="copy" @click="close">Copy link</button></div></template>
      </Popover>
      <button type="button" class="byref" @click="pop.open()">open</button>`,
    setup: () => ({ pop: ref<any>(null) }),
    async check(root, t) {
      const trig = t.$('.trigger')!;
      if (trig.parentElement?.getAttribute('data-gecko') !== 'Popover') return 'trigger not wrapped';
      await t.click(trig); await t.sleep(500);
      const p = $('.gk-pop.gk-pop--wide');
      if (!p?.querySelector('.share b')) return 'slot content not inside the popover';
      if (p.getAttribute('aria-label') !== 'Share') return 'label not applied';
      if (trig.getAttribute('aria-expanded') !== 'true') return 'trigger not marked expanded';
      if (!t.state.pop.value.isOpen || t.state.pop.value.el !== p) return 'handle isOpen / el wrong';
      if (parseFloat(p.style.left) + p.offsetWidth > innerWidth - 7) return 'placed off screen';
      if (document.activeElement !== p.querySelector('.copy')) return 'focus did not go in';
      await t.click(p.querySelector('.copy')); await t.sleep(500);
      if ($('.gk-pop')) return 'close() from the content did not close it';
      if (JSON.stringify(t.logged) !== '[["open",true],["open",false]]') return 'open-change wrong: ' + JSON.stringify(t.logged);
      if (document.querySelector('.share')) return 'slot content left behind';
      await t.click('.byref'); await t.sleep(400);
      if (!$('.gk-pop .share')) return 'ref.open() did not open';
      await t.click(trig); await t.sleep(500);
      if ($('.gk-pop')) return 'trigger click did not close it';
    },
  },
  {
    name: 'Popover · v-model:open',
    template: `<Popover v-model:open="open" content="Controlled" @open-change="(o) => log(o)"><Button class="trigger">Filters</Button></Popover>
      <button type="button" class="shut" @click="open = false">shut</button>`,
    setup: () => ({ open: ref(false) }),
    async check(root, t) {
      await t.click('.trigger'); await t.sleep(400);
      if ($('.gk-pop')?.textContent !== 'Controlled') return 'did not open with the text content';
      if (t.state.open.value !== true) return 'v-model:open not set';
      await t.click('.shut'); await t.sleep(400);
      if ($('.gk-pop')) return 'open=false did not close';
      await t.click('.trigger'); await t.sleep(400);
      esc(); await t.sleep(500);
      if ($('.gk-pop')) return 'Esc did not close';
      if (t.state.open.value !== false) return 'v-model:open not set to false';
      if (JSON.stringify(t.logged) !== '[[true],[true],[false]]') return 'open-change wrong: ' + JSON.stringify(t.logged);
    },
  },
  {
    name: 'Popover · default-open',
    template: `<Popover default-open content="Hi"><button type="button" class="trigger">Filters</button></Popover>`,
    async check(root, t) {
      await t.sleep(400);
      if ($('.gk-pop')?.textContent !== 'Hi') return 'default-open did not open it';
      await t.click('.trigger'); await t.sleep(400);
      if ($('.gk-pop')) return 'did not toggle on its own';
    },
  },
  {
    name: 'Menu',
    template: `<Menu ref="m" align="end" :items="items" @select="(it, i) => log('select', it.label, i)"><Button class="trigger" icon="more">More</Button></Menu>`,
    setup: ({ log }) => ({
      m: ref<any>(null),
      items: [
        { section: 'Booking' },
        { icon: 'edit', label: 'Edit', kbd: '<E>', run: () => log('run', 'edit') },
        '-',
        { icon: 'trash', label: 'Cancel <b>booking</b>', danger: true },
      ],
    }),
    async check(root, t) {
      await t.click('.trigger'); await t.sleep(400);
      const p = $('.gk-pop.gk-pop--menu');
      if (!p) return 'menu did not open';
      if (!t.state.m.value.isOpen) return 'handle isOpen';
      if (p.querySelector('.gk-menu__label')?.textContent !== 'Booking') return 'section heading missing';
      const rows = p.querySelectorAll<HTMLElement>('.gk-menu__item');
      if (rows.length !== 2 || !p.querySelector('hr')) return 'rows / line wrong';
      if (rows[0].querySelector('kbd')?.textContent !== '<E>') return 'kbd not shown as text';
      if (rows[1].textContent !== 'Cancel <b>booking</b>' || !rows[1].classList.contains('gk-is-danger')) return 'danger row wrong';
      rows[0].click(); await t.sleep(400);
      if ($('.gk-pop')) return 'did not close after picking';
      if (JSON.stringify(t.logged) !== '[["run","edit"],["select","Edit",1]]') return 'run / select wrong: ' + JSON.stringify(t.logged);
      await t.click('.trigger'); await t.sleep(300);
      await t.click('.trigger'); await t.sleep(400);
      if ($('.gk-pop')) return 'second click on the trigger did not close it';
      t.state.m.value.open(); await t.sleep(300);
      if (!$('.gk-pop.gk-pop--menu')) return 'ref.open() did not open';
      t.state.m.value.close(); await t.sleep(400);
      if ($('.gk-pop')) return 'ref.close() did not close';
    },
  },
  {
    name: 'Menu · v-model:open',
    template: `<Menu v-model:open="open" :items="[{ label: 'Edit' }, { label: 'Delete' }]"><Button class="trigger">More</Button></Menu><output>{{ open }}</output>`,
    setup: () => ({ open: ref(false) }),
    async check(root, t) {
      await t.click('.trigger'); await t.sleep(400);
      if (!$('.gk-pop.gk-pop--menu') || t.state.open.value !== true || t.$('output')!.textContent !== 'true') return 'a click did not set v-model:open to true';
      $$('.gk-pop--menu .gk-menu__item')[0].click(); await t.sleep(400);
      if ($('.gk-pop') || t.state.open.value !== false) return 'a pick did not set v-model:open to false';
      t.state.open.value = true; await t.tick(); await t.sleep(400);
      if (!$('.gk-pop.gk-pop--menu')) return 'open = true did not open it';
      t.state.open.value = false; await t.tick(); await t.sleep(400);
      if ($('.gk-pop')) return 'open = false did not close it';
    },
  },
  {
    name: 'ContextMenu',
    template: `<ContextMenu ref="cm" as="ul" class="rows" selector="[data-row]" :items="items" @select="(it, el) => log('select', it.label, el.dataset.row, it.checked)">
        <li data-row="1">Honda Click</li><li data-row="2">Yamaha NMAX</li>
      </ContextMenu>`,
    setup: ({ log }) => {
      const rowItems = [{ label: 'Dark rows', checked: false }];
      return {
        cm: ref<any>(null), rowItems,
        items: (_e: Event | null, el: HTMLElement) => [
          { section: 'Bike ' + el.dataset.row },
          { icon: 'edit', label: 'Rename', kbd: 'F2', run: (target: HTMLElement) => log('run', target.dataset.row) },
          { label: 'View', items: [{ label: 'Compact' }, { label: 'Roomy' }] },
          ...rowItems,
          '-',
          { icon: 'trash', label: 'Delete', danger: true, disabled: true },
        ],
      };
    },
    async check(root, t) {
      if (!t.$('ul.rows > li[data-row="2"]')) return 'wrapper / children wrong';
      if (t.state.cm.value.el !== t.$('ul.rows')) return 'handle el wrong';
      const row = t.$('li[data-row="2"]')!, r = row.getBoundingClientRect();
      row.dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, cancelable: true, clientX: r.left + 10, clientY: r.top + 5 }));
      await t.sleep(400);
      const m = $('.gk-pop.gk-ctx');
      if (!m) return 'right-click did not open it';
      if (!t.state.cm.value.isOpen || t.state.cm.value.menu !== m) return 'handle isOpen / menu wrong';
      if (m.querySelector('.gk-ctx__label')?.textContent !== 'Bike 2') return 'items function did not get the row';
      const items = [...m.querySelectorAll<HTMLElement>('.gk-ctx__item')];
      const tick = items.find((b) => b.textContent?.includes('Dark rows'))!;
      if (tick.getAttribute('aria-checked') !== 'false') return 'checked item not drawn';
      tick.click(); await t.sleep(500);
      if ($('.gk-pop.gk-ctx')) return 'did not close after picking';
      if (JSON.stringify(t.logged) !== '[["select","Dark rows","2",true]]') return 'select wrong: ' + JSON.stringify(t.logged);
      if (t.state.rowItems[0].checked !== false) return 'changed the app’s own item';
      row.dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, cancelable: true, clientX: r.left + 10, clientY: r.top + 5 }));
      await t.sleep(400);
      [...document.querySelectorAll<HTMLElement>('.gk-pop.gk-ctx .gk-ctx__item')].find((b) => b.textContent?.includes('Rename'))!.click(); await t.sleep(500);
      if (JSON.stringify(t.logged.slice(1)) !== '[["run","2"],["select","Rename","2",null]]') return 'run wrong: ' + JSON.stringify(t.logged);
    },
  },
  {
    name: 'Tooltip',
    template: `<div class="tips">
        <Tooltip text="Edit booking"><button type="button" class="t1">Edit</button></Tooltip>
        <Tooltip side="right"><template #text><span class="tip-node">Somchai<br />Mechanic</span></template><button type="button" class="t2">SK</button></Tooltip>
        <Tooltip text="Off" disabled><button type="button" class="t3">Off</button></Tooltip>
      </div>`,
    async check(root, t) {
      const b1 = t.$('.t1')!, b2 = t.$('.t2')!;
      if (b1.parentElement?.getAttribute('data-gecko') !== 'Tooltip') return 'child not wrapped';
      b1.dispatchEvent(new PointerEvent('pointerenter')); await t.sleep(300);
      const phone = innerWidth <= 760;
      const tip = $('.gk-tip[role="tooltip"][id]');
      if (phone) { if (tip) return 'tooltip shown on a phone'; return; }
      if (!tip || tip.textContent !== 'Edit booking') return 'tooltip did not show';
      if (b1.getAttribute('aria-describedby') !== tip.id) return 'not described by the tooltip';
      const r = b1.getBoundingClientRect(), tr = tip.getBoundingClientRect();
      if (tr.top < r.bottom || Math.abs(tr.left + tr.width / 2 - (r.left + r.width / 2)) > 2) return 'not centred under its element';
      b1.dispatchEvent(new PointerEvent('pointerleave')); await t.sleep(100);
      if ($('.gk-tip[role="tooltip"][id]')) return 'did not hide';
      if (b1.hasAttribute('aria-describedby')) return 'aria-describedby left on';
      b2.dispatchEvent(new FocusEvent('focusin', { bubbles: true })); await t.sleep(300);
      const t2 = $('.gk-tip.gk-is-side');
      if (!t2?.querySelector('.tip-node br')) return '#text slot / right side wrong';
      b2.dispatchEvent(new PointerEvent('pointerdown')); await t.sleep(100);
      if ($('.gk-tip.gk-is-side')) return 'pointerdown did not hide';
      t.$('.t3')!.dispatchEvent(new PointerEvent('pointerenter')); await t.sleep(200);
      if ($('.gk-tip[role="tooltip"][id]')) return 'disabled tooltip shown';
      b1.dispatchEvent(new PointerEvent('pointerenter')); await t.sleep(100);   // left showing: the unmount must remove it
    },
  },
  {
    name: 'toast',
    template: `<Button class="say" @click="say">Save</Button><Button class="hush" @click="hush">Hush</Button>`,
    setup: ({ log }) => {
      let close: (() => void) | null = null;
      return {
        say: () => { close = toast('Saved <b>booking</b>', { tone: 'good', undo: () => log('undo'), undoneText: 'Back <i>again</i>' }); },
        hush: () => close?.(),
      };
    },
    async check(root, t) {
      await t.click('.say'); await t.sleep(300);
      const el = $('.gk-toasts .gk-toast.gk-is-good');
      if (!el || el.querySelector('span')?.textContent !== 'Saved <b>booking</b>') return 'text not shown as plain text';
      (el.querySelector('.gk-toast__undo') as HTMLElement).click(); await t.sleep(300);
      if (JSON.stringify(t.logged) !== '[["undo"]]') return 'undo not called';
      const again = [...document.querySelectorAll('.gk-toasts .gk-toast span')].find((s) => s.textContent === 'Back <i>again</i>');
      if (!again) return 'undoneText not shown as plain text';
      document.querySelectorAll<HTMLElement>('.gk-toasts .gk-toast').forEach((x) => { x.style.display = 'none'; });
      await t.click('.hush'); await t.sleep(400);
    },
  },
  {
    name: 'CookieBanner',
    template: `<CookieBanner ref="cookies" :show="false" storage-key="" policy="/privacy" :words="{ title: 'Cookies at MotoRent' }" @change="(c, info) => log(info.action, c)" />
      <Button class="settings" @click="cookies.open({ settings: true })">Cookie settings</Button>`,
    setup: () => ({ cookies: ref<any>(null) }),
    async check(root, t) {
      const el = $('section.gk-cookie');
      if (!el || !el.hidden) return 'banner missing or shown although :show="false"';
      if (el.querySelector('.gk-cookie__title')?.textContent !== 'Cookies at MotoRent' || !el.querySelector('a[href="/privacy"]')) return 'words / policy not applied';
      if (t.state.cookies.value.el !== el || t.state.cookies.value.visible) return 'handle el / visible wrong';
      await t.click('.settings'); await t.sleep(800);
      if (el.hidden || el.querySelector<HTMLElement>('.gk-cookie__settings')!.hidden) return 'open({ settings: true }) did not show the switches';
      el.querySelector<HTMLElement>('.gk-switch[data-cat="analytics"]')!.click(); await t.sleep(50);
      el.querySelector<HTMLElement>('[data-act="save"]')!.click(); await t.sleep(600);
      if (JSON.stringify(t.logged) !== '[["save",{"necessary":true,"analytics":true,"marketing":false}]]') return 'change wrong: ' + JSON.stringify(t.logged);
      if (!t.state.cookies.value.allowed('analytics') || t.state.cookies.value.allowed('marketing')) return 'allowed() wrong';
    },
  },
  {
    name: 'LoadingBar · active',
    template: `<LoadingBar ref="bar" :active="busy" :delay="0" color="var(--gk-good)" label="Saving" />
      <Button class="go" @click="busy = true">Go</Button>
      <Button class="stop" @click="busy = false; log(bar.loads)">Stop</Button>`,
    setup: () => ({ busy: ref(false), bar: ref<any>(null) }),
    async check(root, t) {
      await t.click('.go'); await t.sleep(200);
      const on = [...document.querySelectorAll<HTMLElement>('.gk-lbar')].find((b) => b.getAttribute('aria-label') === 'Saving');
      if (!on) return 'label not applied';
      if (on.getAttribute('aria-hidden') === 'true') return 'active did not start it';
      if (t.state.bar.value.el !== on || !t.state.bar.value.active) return 'handle el / active wrong';
      await t.click('.stop'); await t.sleep(900);
      if (JSON.stringify(t.logged) !== '[[1]]') return 'not one load while active: ' + JSON.stringify(t.logged);
    },
  },
  {
    name: 'useLoadingBar',
    template: `<Button class="go" @click="bar.start(); log('active', bar.active)">Load</Button>
      <Button class="stop" @click="bar.done(); log('active', bar.active)">Done</Button>`,
    setup: () => ({ bar: useLoadingBar({ delay: 0, height: 4 }) }),
    async check(root, t) {
      await t.click('.go'); await t.sleep(100);
      await t.click('.stop'); await t.sleep(900);
      if (JSON.stringify(t.logged) !== '[["active",true],["active",false]]') return 'start / done wrong: ' + JSON.stringify(t.logged);
      await t.click('.go'); await t.sleep(100);   // left running: the unmount must remove it
    },
  },
  {
    name: 'CommandPalette',
    template: `<Button class="open" @click="open = true">Search</Button>
      <CommandPalette v-model:open="open" placeholder="Search bikes…" :search="search" @close="log('close')" @select="(it) => log('select', it.title)" />`,
    setup: ({ log }) => ({
      open: ref(false),
      search: (q: string) => [{ label: 'Bikes', items: BIKES.filter((b) => !q || b.name.toLowerCase().includes(q)).map((b) => ({ title: b.name, sub: b.plate, icon: 'bike', run: () => log('run', b.plate) })) }],
    }),
    async check(root, t) {
      await t.click('.open'); await t.sleep(500);
      const p = $('.gk-palette');
      if (!p) return 'did not open';
      const input = p.querySelector('input')!;
      if (input.placeholder !== 'Search bikes…') return 'placeholder wrong';
      if (p.querySelectorAll('.gk-palette__row').length !== 3) return 'rows wrong';
      if (![...p.querySelectorAll('.gk-palette__row b')].some((b) => b.textContent === 'Vespa <Primavera>')) return 'title not plain text';
      await t.type(input, 'nmax'); await t.sleep(100);
      if (p.querySelectorAll('.gk-palette__row').length !== 1) return 'search did not filter';
      await t.key(input, 'Enter'); await t.sleep(600);
      if ($('.gk-palette')) return 'did not close';
      if (t.state.open.value !== false) return 'v-model:open not set to false';
      const got = JSON.stringify(t.logged.filter((l) => l[0] !== 'close')), closed = t.logged.filter((l) => l[0] === 'close').length;
      if (got !== '[["run","กข 5678"],["select","Yamaha NMAX"]]' || closed !== 1) return 'run / select / close wrong: ' + JSON.stringify(t.logged);
      t.state.open.value = true; await t.tick(); await t.sleep(300);
      if (!$('.gk-palette')) return 'did not open from the model';
      t.state.open.value = false; await t.tick(); await t.sleep(500);
      if ($('.gk-palette')) return 'open=false did not close';
      if (t.logged.filter((l) => l[0] === 'close').length !== 1) return 'close fired when the app closed it';
    },
  },
  {
    name: 'Tour · v-model:open, step slot',
    template: `<Button class="start" @click="open = true">Tour</Button>
      <button type="button" ref="tgt" class="target">Search</button>
      <Tour ref="tour" v-model:open="open" :steps="steps" @end="(f) => log('end', f)" @step="(i) => log('step', i)">
        <template #find><p class="tour-inside">Search by <b>name</b> or plate.</p></template>
      </Tour>`,
    setup: () => {
      const tgt = ref<HTMLElement | null>(null);
      return {
        open: ref(false), tgt, tour: ref<any>(null),
        steps: [
          { title: 'Welcome', text: 'A quick look around.' },
          { target: tgt, title: 'Find a bike', slot: 'find' },
          { target: '#nothing-here', title: 'Skipped' },
          { target: '.target', title: 'Last', text: 'Done soon.' },
        ],
      };
    },
    async check(root, t) {
      await t.click('.start'); await t.sleep(900);
      if (!$('.gk-tour')) return 'did not open';
      if ($('.gk-tour .gk-tour__title')?.textContent !== 'Welcome') return 'first step wrong';
      if (t.state.tour.value.index !== 0 || !t.state.tour.value.active) return 'handle index / active wrong';
      ($('.gk-tour .gk-tour__next') as HTMLElement).click(); await t.sleep(1500);
      if (!$('.gk-tour .gk-tour__text .tour-inside b')) return 'slot content not in the bubble';
      if (!/Step 2 of 3/.test($('.gk-tour .gk-tour__step')?.textContent || '')) return 'missing target not skipped';
      ($('.gk-tour .gk-tour__next') as HTMLElement).click(); await t.sleep(1200);
      if ($('.gk-tour .gk-tour__title')?.textContent !== 'Last') return 'did not reach the last step';
      ($('.gk-tour .gk-tour__next') as HTMLElement).click(); await t.sleep(900);
      if ($('.gk-tour')) return 'Done did not end it';
      if (t.state.open.value !== false) return 'v-model:open not set to false';
      if (JSON.stringify(t.logged) !== '[["step",0],["step",1],["step",3],["end",true]]') return 'step / end wrong: ' + JSON.stringify(t.logged);
      await t.click('.start'); await t.sleep(700);
      esc(); await t.sleep(900);
      if ($('.gk-tour')) return 'Esc did not end it';
      if (JSON.stringify(t.logged.slice(-1)) !== '[["end",false]]') return 'end(false) not called';
      await t.click('.start'); await t.sleep(700);
      t.state.open.value = false; await t.tick(); await t.sleep(900);
      if ($('.gk-tour')) return 'open=false did not end it';
      if (t.logged.filter((l) => l[0] === 'end').length !== 2) return 'end fired when the app ended it';
    },
  },
  {
    name: 'Lightbox · v-model:open, v-model:index',
    template: `<img ref="thumb" class="thumb" :src="img1" alt="Honda Click" width="40" height="30" @click="i = 0; open = true" />
      <Lightbox v-model:open="open" v-model:index="i" :items="[{ src: img1, alt: 'Honda Click', caption: 'Honda Click', from: thumb }, { src: img2, alt: 'NMAX', caption: 'Yamaha NMAX' }]"
        @change="(n) => log('change', n)" @close="(n) => log('close', n)" />`,
    setup: () => ({ open: ref(false), i: ref(0), thumb: ref(null), img1: IMG('#5b4cf0'), img2: IMG('#e25577') }),
    async check(root, t) {
      await t.click('.thumb'); await t.sleep(900);
      const lb = $('.gk-lb');
      if (!lb) return 'did not open';
      if (lb.querySelectorAll('.gk-lb__slide').length !== 2 || lb.querySelector('.gk-lb__cap')?.textContent !== 'Honda Click') return 'items wrong';
      ($('.gk-lb .gk-lb__nav--next') as HTMLElement).click(); await t.sleep(700);
      if (JSON.stringify(t.logged) !== '[["change",1]]') return 'change wrong: ' + JSON.stringify(t.logged);
      if (t.state.i.value !== 1) return 'v-model:index not set';
      if ($('.gk-lb') !== lb) return 'reopened on an index change';
      t.state.i.value = 0; await t.tick(); await t.sleep(600);
      if ($('.gk-lb') !== lb || lb.querySelector('.gk-lb__cap')?.textContent !== 'Honda Click') return 'index change did not move it';
      ($('.gk-lb .gk-lb__close') as HTMLElement).click(); await t.sleep(900);
      if ($('.gk-lb')) return 'did not close';
      if (t.state.open.value !== false) return 'v-model:open not set to false';
      if (JSON.stringify(t.logged.slice(-1)) !== '[["close",0]]') return 'close wrong: ' + JSON.stringify(t.logged);
    },
  },
  {
    name: 'LightboxGallery',
    template: `<LightboxGallery class="gal" @close="(n) => log('close', n)">
        <a :href="a" data-lightbox="bikes" data-caption="Click"><img :src="a" alt="Click" width="40" height="30" /></a>
        <a :href="b" data-lightbox="bikes"><img :src="b" alt="NMAX" width="40" height="30" /></a>
      </LightboxGallery>`,
    setup: () => ({ a: IMG('#0a8'), b: IMG('#a80') }),
    async check(root, t) {
      if (!t.$('div.gal > a[data-lightbox]')) return 'wrapper wrong';
      await t.click(t.$$('a[data-lightbox]')[1]); await t.sleep(900);
      if ($('.gk-lb')?.querySelectorAll('.gk-lb__slide').length !== 2) return 'did not open the group';
      ($('.gk-lb .gk-lb__close') as HTMLElement).click(); await t.sleep(900);
      if ($('.gk-lb')) return 'did not close';
      if (JSON.stringify(t.logged) !== '[["close",1]]') return 'close wrong: ' + JSON.stringify(t.logged);
    },
  },
  {
    name: 'ContextMenu · v-model:open',
    template: `<ContextMenu v-model:open="open" class="rows" :items="[{ label: 'Rename' }, { label: 'Delete' }]" @close="log('close')"><p>Honda Click</p></ContextMenu><output>{{ open }}</output>`,
    setup: () => ({ open: ref(false) }),
    async check(root, t) {
      const box = t.$('.rows')!, r = box.getBoundingClientRect();
      box.dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, cancelable: true, clientX: r.left + 10, clientY: r.top + 5 }));
      await t.sleep(400);
      if (!$('.gk-pop.gk-ctx') || t.state.open.value !== true) return 'right-click did not set v-model:open to true';
      t.state.open.value = false; await t.tick(); await t.sleep(500);
      if ($('.gk-pop.gk-ctx')) return 'open = false did not close it';
      if (JSON.stringify(t.logged) !== '[["close"]]') return 'close: ' + JSON.stringify(t.logged);
      t.state.open.value = true; await t.tick(); await t.sleep(400);
      const m = $('.gk-pop.gk-ctx');
      if (!m) return 'open = true did not open it';
      m.querySelector<HTMLElement>('.gk-ctx__item')!.click(); await t.sleep(500);
      if ($('.gk-pop.gk-ctx') || t.state.open.value !== false) return 'a pick did not set v-model:open to false';
    },
  },
  {
    name: 'HoverCard · open by ref, card slot',
    template: `<p>Booked by <HoverCard ref="hc" @open="log('open')" @close="log('close')"><a href="#pim" class="who">Pim Wong</a>
        <template #card><HoverCardBody title="Pim Wong" sub="Design lead" tone="rose" :meta="[['Rides', '12']]" /></template></HoverCard>
      <button type="button" class="open" @click="hc.open()">open</button><button type="button" class="close" @click="hc.close()">close</button></p>`,
    setup: () => ({ hc: ref<any>(null) }),
    async check(root, t) {
      if (!t.$('[data-gecko="HoverCard"] a.who')) return 'trigger missing';
      await t.click('.open'); await t.sleep(500);
      const card = document.querySelector('.gk-hcard');
      if (!card || !/Pim Wong/.test(card.textContent || '') || !/Rides/.test(card.textContent || '')) return 'card did not open with its content';
      if (t.logged[0]?.[0] !== 'open') return 'open: ' + JSON.stringify(t.logged);
      await t.click('.close'); await t.sleep(500);
      const c2 = document.querySelector<HTMLElement>('.gk-hcard');
      if (c2 && c2.offsetParent && getComputedStyle(c2).visibility !== 'hidden') return 'did not close';
    },
  },

  {
    name: 'HoverCard · v-model:open',
    template: `<p>Booked by <HoverCard v-model:open="open" @close="log('close')"><a href="#pim" class="who">Pim Wong</a>
        <template #card><b class="in-card">Pim Wong</b></template></HoverCard></p><output>{{ open }}</output>`,
    setup: () => ({ open: ref(false) }),
    async check(root, t) {
      t.state.open.value = true; await t.tick(); await t.sleep(500);
      if (!document.querySelector('.gk-hcard .in-card')) return 'open = true did not open the card with its content';
      document.body.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }));
      await t.sleep(500);
      if (t.state.open.value !== false || t.$('output')!.textContent !== 'false') return 'closing did not set v-model:open to false';
      if (JSON.stringify(t.logged) !== '[["close"]]') return 'close: ' + JSON.stringify(t.logged);
    },
  },

  /* ---------- marketplace ---------- */
  {
    name: 'ShareButton · panel, live url, server markup',
    template: `<ShareButton :url="url" title="Honda Click 125" variant="primary" :native="false" :targets="['line', 'email', 'copy']" class="mine"
        @open="log('open')" @close="log('close')" />`,
    setup: () => ({ url: ref('https://rent.example/bikes/7') }),
    async check(root, t) {
      const btn = t.$<HTMLButtonElement>('button.gk-btn.gk-btn--primary.gk-share-btn.mine[data-share]');
      if (!btn || btn.getAttribute('data-share-url') !== 'https://rent.example/bikes/7' || btn.textContent !== 'Share') return 'markup differs from shareBtn()';
      await t.click(btn); await t.sleep(400);
      if (!$('.gk-share') || t.logged[0]?.[0] !== 'open') return 'panel did not open';
      if ($$('.gk-share__t').length !== 2 || !$('.gk-share__copy')) return 'targets wrong: ' + $$('.gk-share__t').length;
      if (!$('.gk-share__t--email')!.getAttribute('href')!.includes(encodeURIComponent('https://rent.example/bikes/7'))) return 'email link has no url';
      await t.click(btn); await t.sleep(500);
      if ($('.gk-share') || t.logged[1]?.[0] !== 'close') return 'second click did not close: ' + JSON.stringify(t.logged);
      t.state.url.value = 'https://rent.example/bikes/8'; await t.tick();
      if (btn.getAttribute('data-share-url') !== 'https://rent.example/bikes/8') return 'new url not on the button';
      await t.click(btn); await t.sleep(400);
      if (!$('.gk-share__t--email')?.getAttribute('href')!.includes(encodeURIComponent('https://rent.example/bikes/8'))) return 'panel did not use the new url';
      $<HTMLElement>('.gk-share__t--line')!.focus(); await t.key($('.gk-share__t--line'), 'Escape'); await t.sleep(500);
      if ($('.gk-share')) return 'Esc did not close';
    },
  },
  {
    name: 'ShareButton · v-model:open',
    template: `<ShareButton v-model:open="open" url="https://rent.example/bikes/7" :native="false" :targets="['line', 'copy']" @close="log('close')" /><output>{{ open }}</output>`,
    setup: () => ({ open: ref(false) }),
    async check(root, t) {
      await t.click('button[data-share]'); await t.sleep(400);
      if (!$('.gk-share') || t.state.open.value !== true) return 'a click did not set v-model:open to true';
      t.state.open.value = false; await t.tick(); await t.sleep(500);
      if ($('.gk-share')) return 'open = false did not close it';
      if (JSON.stringify(t.logged) !== '[["close"]]') return 'close: ' + JSON.stringify(t.logged);
      t.state.open.value = true; await t.tick(); await t.sleep(400);
      if (!$('.gk-share')) return 'open = true did not open it';
      $<HTMLElement>('.gk-share__t--line')!.focus(); await t.key($('.gk-share__t--line'), 'Escape'); await t.sleep(500);
      if ($('.gk-share') || t.state.open.value !== false) return 'Esc did not set v-model:open to false';
    },
  },
  {
    name: 'FilterBar · v-model, chips',
    template: `<FilterBar ref="fb" v-model="filters" :filters="defs" :count="(v) => 40 - Object.keys(v).length * 10" :delay="20"
        @change="(v) => log('change', Object.keys(v).join())" @apply="log('apply')" /><output>{{ JSON.stringify(filters) }}</output>`,
    setup: () => ({
      fb: ref<any>(null),
      filters: ref<any>({ type: ['bike', 'car'] }),
      defs: [
        { id: 'type', type: 'options', label: 'Category', options: [{ value: 'bike', label: 'Motorbikes', count: 84 }, { value: 'car', label: 'Cars', count: 21 }, { value: 'van', label: 'Vans', count: 4 }] },
        { id: 'price', type: 'range', label: 'Price', min: 0, max: 2000, step: 50 },
        { id: 'deliver', type: 'toggle', label: 'Free delivery', hint: 'They bring it to you' },
      ],
    }),
    async check(root, t) {
      await t.sleep(200);
      const box = t.$('.gk-fbar');
      if (!box || t.$$('.gk-fbar__chip').length !== 2) return 'chips not drawn: ' + t.$$('.gk-fbar__chip').length;
      await t.click('.gk-fbar__chip[data-key="type:car"]'); await t.sleep(300); await t.tick();
      if (t.$('output')!.textContent !== '{"type":["bike"]}') return 'removing a chip did not reach v-model: ' + t.$('output')!.textContent;
      const n = t.logged.length;
      t.state.filters.value = { type: ['van'], deliver: true }; await t.tick(); await t.sleep(300);
      if (!t.$('.gk-fbar__chip[data-key="type:van"]') || t.$$('.gk-fbar__chip:not(.gk-is-gone)').length !== 2) return 'a new v-model did not show its chips';
      if (t.logged.length !== n) return 'change fired for a v-model change';
      if (t.$('.gk-fbar') !== box) return 'mounted again for a v-model change';
      await t.sleep(200);
      if (t.state.fb.value?.count !== 20) return 'count not asked again: ' + t.state.fb.value?.count;
      if (t.$('.gk-fbar__all')) {   // phone: one sheet with every filter
        await t.click('.gk-fbar__all'); await t.sleep(500);
        const sw = $('.gk-fbar-tg .gk-switch');
        if (!sw) return 'sheet did not open';
        await t.click(sw); await t.sleep(200);
        await t.click('[data-fb-apply]'); await t.sleep(500);
        if (!t.logged.some((x) => x[0] === 'apply')) return 'apply not emitted';
      } else {
        await t.click('.gk-fbar__btn[data-id="deliver"]'); await t.sleep(200);
      }
      await t.tick();
      if (t.$('output')!.textContent !== '{"type":["van"]}') return 'turning the toggle off did not reach v-model: ' + t.$('output')!.textContent;
    },
  },
  {
    name: 'ReportButton · report once',
    template: `<ReportButton subject="Honda Click 125 · Chiang Mai" once :require-details="false" :auto-close="300" :on-submit="send" @result="(r) => log('result', r && r.reason)" />`,
    setup: ({ log }) => ({ send: (r: { reason: string }) => { log('sent', r.reason); return Promise.resolve(); } }),
    async check(root, t) {
      const btn = t.$<HTMLButtonElement>('button.gk-rptbtn.gk-rptbtn--link');
      if (!btn || btn.textContent !== 'Report listing' || !btn.querySelector('svg')) return 'button markup wrong';
      await t.click(btn); await t.sleep(500);
      if (!$('.gk-rpt-modal') || !$('.gk-rpt__subject')?.textContent?.includes('Honda Click')) return 'dialog did not open';
      await t.click($('.gk-rpt__reason[data-id="photos"]')); await t.click($('.gk-rpt__next')); await t.sleep(500);
      if ($('.gk-rpt')?.getAttribute('data-step') !== '2') return 'did not go to step 2';
      await t.click($('.gk-rpt__next')); await t.sleep(300);
      if (JSON.stringify(t.logged.slice(0, 2)) !== '[["sent","photos"],["result","photos"]]') return 'not sent: ' + JSON.stringify(t.logged);
      await t.sleep(900);
      if ($('.gk-rpt-modal')) return 'thank-you did not close by itself';
      if (!btn.disabled || !btn.classList.contains('gk-is-reported') || btn.querySelector('span')?.textContent !== 'Reported') return 'once did not mark it reported';
    },
  },
  {
    name: 'ReportDialog · v-model:open, refused then sent',
    template: `<button type="button" class="open" @click="open = true">Report review</button>
      <ReportDialog v-model:open="open" subject="Review by Pim" :reasons="['spam', 'other']" :min-length="10" :auto-close="0" :on-submit="send" @result="(r) => log('result', r && r.reason, r && r.details)" />
      <output>{{ open }}</output>`,
    setup: () => {
      let tries = 0;
      return { open: ref(false), send: () => (++tries === 1 ? Promise.reject('Server busy, try again') : Promise.resolve()) };
    },
    async check(root, t) {
      if ($('.gk-rpt-modal')) return 'open before asked';
      await t.click('.open'); await t.sleep(500);
      if (!$('.gk-rpt-modal') || $$('.gk-rpt__reason').length !== 2) return 'did not open with two reasons';
      await t.click($('.gk-rpt__reason[data-id="other"]')); await t.click($('.gk-rpt__next')); await t.sleep(500);
      await t.type($('.gk-rpt-modal textarea'), 'Spam'); await t.click($('.gk-rpt__next')); await t.sleep(300);
      if (!$('.gk-rpt__fdet.gk-is-bad')) return 'too short details not refused';
      await t.type($('.gk-rpt-modal textarea'), ' link to another site'); await t.click($('.gk-rpt__next')); await t.sleep(400);
      if (!$('.gk-rpt__panel[data-p="2"] > .gk-rpt__err')?.textContent?.includes('Server busy')) return 'refusal text not shown';
      if (t.logged.length) return 'result before it was sent';
      await t.click($('.gk-rpt__next')); await t.sleep(500); await t.tick();
      if (JSON.stringify(t.logged[0]) !== '["result","other","Spam link to another site"]') return 'result wrong: ' + JSON.stringify(t.logged);
      if (t.$('output')!.textContent !== 'false') return 'v-model:open not false after sending';
      if (!$('.gk-rpt-modal')) return 'thank-you should stay (auto-close 0)';
      await t.click($('.gk-rpt__next')); await t.sleep(600);
      if ($('.gk-rpt-modal')) return 'Close did not close';
      t.state.open.value = true; await t.tick(); await t.sleep(500);
      if (!$('.gk-rpt-modal')) return 'open = true did not open it again';
      t.state.open.value = false; await t.tick(); await t.sleep(600);
      if ($('.gk-rpt-modal')) return 'open = false did not close it';
      if (t.logged.length !== 1) return 'result fired when the app closed it: ' + JSON.stringify(t.logged);
    },
  },
  {
    name: 'SplitButton · remember + v-model',
    template: `<SplitButton ref="s" v-model="last" label="Save" main-id="save" icon="check" remember variant="primary" :items="items" class="mine"
        @click="(a) => log('click', a.id)" @select="(it) => log('select', it.id)" @change="(id) => log('change', id)" /><output>{{ last }}</output>`,
    setup: () => ({ s: ref<any>(null), last: ref<string | null>(null), items: [{ id: 'draft', label: 'Save as draft', icon: 'edit' }, '-', { id: 'send', label: 'Save and send', icon: 'send' }] }),
    async check(root, t) {
      const g = t.$('div.gk-splitbtn.gk-splitbtn--primary.mine[role="group"]')!;
      const main = t.$<HTMLButtonElement>('.gk-splitbtn__main.gk-btn--primary')!, more = t.$<HTMLButtonElement>('.gk-splitbtn__more')!;
      if (!g || !main || !more || g.getAttribute('aria-label') !== 'Save' || more.getAttribute('aria-haspopup') !== 'menu') return 'markup differs from splitBtn()';
      if (t.$('.gk-splitbtn__label')!.textContent !== 'Save' || !t.$('.gk-splitbtn__icon svg')) return 'label / icon wrong';
      await t.click(main);
      if (String(t.logged[0]) !== 'click,save') return 'main click: ' + JSON.stringify(t.logged);
      await t.click(more); await t.sleep(350);
      const items = [...document.querySelectorAll<HTMLElement>('.gk-pop--split .gk-menu__item')];
      if (items.length !== 2 || more.getAttribute('aria-expanded') !== 'true' || t.state.s.value?.isOpen !== true) return 'menu did not open: ' + items.length;
      items[1].click(); await t.sleep(400);
      if (!t.logged.some((l) => l[0] === 'select' && l[1] === 'send') || !t.logged.some((l) => l[0] === 'change' && l[1] === 'send')) return 'pick not reported: ' + JSON.stringify(t.logged);
      if (t.$('output')!.textContent !== 'send' || t.$('.gk-splitbtn__label')!.textContent !== 'Save and send') return 'v-model / label after the pick: ' + t.$('output')!.textContent;
      await t.click(main);
      if (String(t.logged[t.logged.length - 1]) !== 'click,send') return 'main half does not repeat the pick';
      t.state.last.value = null; await t.tick(); await t.sleep(500);
      if (t.$('div.gk-splitbtn') !== g) return 'remounted';
      if (t.$('.gk-splitbtn__label')!.textContent !== 'Save' || t.state.s.value.value !== null) return 'v-model null did not bring back the main action';
    },
  },
  {
    name: 'SplitButton · plain menu, props in place',
    template: `<SplitButton label="Book" :size="size" :items="[{ id: 'hold', label: 'Hold for 24 h' }, { id: 'quote', label: 'Send a quote' }]" @select="(it) => log(it.id)" />
      <button type="button" class="sm" @click="size = 'sm'">sm</button>`,
    setup: () => ({ size: ref('') }),
    async check(root, t) {
      const g = t.$('div.gk-splitbtn')!;
      await t.click('.gk-splitbtn__more'); await t.sleep(350);
      const items = [...document.querySelectorAll<HTMLElement>('.gk-pop--split .gk-menu__item')];
      if (items.length !== 2) return 'menu items: ' + items.length;
      items[0].click(); await t.sleep(400);
      if (t.logged[0]?.[0] !== 'hold') return 'select: ' + JSON.stringify(t.logged);
      if (t.$('.gk-splitbtn__label')!.textContent !== 'Book') return 'without remember the label changed';
      await t.click('.sm'); await t.tick();
      if (t.$('div.gk-splitbtn') !== g || !t.$('.gk-splitbtn__main.gk-btn--sm')) return 'size not changed in place';
    },
  },
  {
    name: 'SplitButton · v-model:open',
    template: `<SplitButton v-model:open="open" label="Book" :items="[{ id: 'hold', label: 'Hold for 24 h' }, { id: 'quote', label: 'Send a quote' }]" @close="log('close')" /><output>{{ open }}</output>`,
    setup: () => ({ open: ref(false) }),
    async check(root, t) {
      await t.click('.gk-splitbtn__more'); await t.sleep(350);
      if (!$('.gk-pop--split') || t.state.open.value !== true) return 'the ▾ did not set v-model:open to true';
      $$('.gk-pop--split .gk-menu__item')[0].click(); await t.sleep(400);
      if ($('.gk-pop--split') || t.state.open.value !== false) return 'a pick did not set v-model:open to false';
      if (t.logged.filter((l) => l[0] === 'close').length !== 1) return 'close: ' + JSON.stringify(t.logged);
      t.state.open.value = true; await t.tick(); await t.sleep(350);
      if (!$('.gk-pop--split')) return 'open = true did not open it';
      t.state.open.value = false; await t.tick(); await t.sleep(400);
      if ($('.gk-pop--split')) return 'open = false did not close it';
    },
  },
  {
    name: 'BgTask · progress, v-model:minimized, done, v-model:open',
    template: `<BgTask ref="task" v-model:open="show" v-model:minimized="small" title="Exporting report…" :progress="p" :sub="sub" :status="status" action="Open file" :auto-hide="0"
        @action="log('action')" @done="log('done')" @close="log('close')" />
      <output>{{ show }} {{ small }}</output>`,
    setup: () => ({ task: ref<any>(null), show: ref(true), small: ref(false), p: ref<number | null>(0.2), sub: ref('2 of 10 pages'), status: ref('running') }),
    async check(root, t) {
      await t.sleep(300);
      const card = $('#gk-layers .gk-bgts--end .gk-bgt');
      if (!card || card.querySelector('.gk-bgt__title')?.textContent !== 'Exporting report…' || card.querySelector('.gk-bgt__pct')?.textContent !== '20%') return 'card not opened with its props';
      if (root.querySelector('.gk-bgt')) return 'drew something in place';
      if (t.state.task.value.el !== card || t.state.task.value.status !== 'running') return 'template ref is not the task';
      t.state.p.value = 0.6; t.state.sub.value = '6 of 10 pages'; await t.tick(); await t.sleep(100);
      if (card.querySelector('.gk-bgt__pct')?.textContent !== '60%' || !card.querySelector('.gk-bgt__sub')?.textContent?.startsWith('6 of 10 pages')) return 'progress / sub not followed';
      t.state.p.value = null; await t.tick();
      if (!card.querySelector('.gk-bgt__bar.gk-is-indet')) return 'progress null did not show the stripe';
      (card.querySelector('[data-a="min"]') as HTMLElement).click(); await t.sleep(100); await t.tick();
      if (!card.classList.contains('gk-is-min') || t.$('output')!.textContent !== 'true true') return 'minimise did not reach v-model:minimized: ' + t.$('output')!.textContent;
      t.state.small.value = false; await t.tick(); await t.sleep(500);
      if (card.classList.contains('gk-is-min')) return 'minimized = false did not expand it';
      t.state.status.value = 'done'; await t.tick(); await t.sleep(200);
      const act = card.querySelector<HTMLElement>('[data-a="action"]');
      if (card.dataset.s !== 'done' || !t.logged.some((x) => x[0] === 'done') || !act || act.hidden || act.textContent !== 'Open file') return 'status done not applied';
      act.click(); await t.sleep(100); await t.tick();
      if (t.$('output')!.textContent !== 'false false' || JSON.stringify(t.logged.slice(-2)) !== '[["action"],["close"]]') return 'the action did not close it through v-model:open: ' + JSON.stringify(t.logged);
      await t.sleep(600);
      if (card.isConnected) return 'card not removed after closing';
      t.state.status.value = 'running'; t.state.show.value = true; await t.tick(); await t.sleep(300);
      const again = $('.gk-bgt');
      if (!again || again === card || again.dataset.s !== 'running') return 'open = true did not start a new card';
      // left open: the unmount must remove it
    },
  },
  {
    name: 'BgTask · useBgTask(), run and fail',
    template: `<button type="button" class="go" @click="go">Export</button>`,
    setup: ({ log }) => {
      const start = useBgTask();
      let tries = 0;
      return {
        go: () => start({
          title: 'Building invoice PDF…', place: 'start', eta: false,
          run: (task: any) => new Promise<void>((res, rej) => {
            task.progress(0.5, 'Half way');
            setTimeout(() => (++tries === 1 ? rej(new Error('Server busy')) : res()), 150);
          }),
          onFail: (msg: string) => log('fail', msg), onDone: () => log('done'),
        }),
      };
    },
    async check(root, t) {
      await t.click('.go'); await t.sleep(80);
      const card = $('.gk-bgts--start .gk-bgt');
      if (!card || card.querySelector('.gk-bgt__sub')?.textContent !== 'Half way') return 'useBgTask() did not open a card';
      await t.sleep(300);
      if (card.dataset.s !== 'error' || JSON.stringify(t.logged) !== '[["fail","Server busy"]]') return 'a failed run did not fail the card: ' + JSON.stringify(t.logged);
      const retry = card.querySelector<HTMLElement>('[data-a="retry"]');
      if (!retry || retry.hidden) return 'no Retry with run';
      retry.click(); await t.sleep(400);
      if (card.getAttribute('data-s') !== 'done' || JSON.stringify(t.logged[1]) !== '["done"]') return 'retry did not run again: ' + JSON.stringify(t.logged);
      await t.click('.go'); await t.sleep(50);   // left running: the unmount must remove it
    },
  },
] satisfies Fixture[];
