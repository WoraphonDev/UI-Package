import { ref } from 'vue';
import type { Fixture } from './fixture';

const ACTS = [{ id: 'booking', label: 'New booking', icon: 'calendar' }, { id: 'bike', label: 'Add bike', icon: 'plus' }, { id: 'note', label: 'Note', icon: 'edit' }];

export default [
  {
    name: 'LikeButton · no v-model',
    template: `<LikeButton :count="128" @change="(v, n) => log(v, n)" />`,
    async check(root, t) {
      const b = t.$('button.gk-lk.gk-lk--heart')!;
      if (!b || b.getAttribute('aria-pressed') !== 'false') return 'markup differs from likeBtn()';
      if (!t.$('.gk-lk__icon > .gk-lk__ring') || t.$$('.gk-lk__bits i').length !== 8 || t.$$('.gk-lk__glyph svg path').length !== 2) return 'icon parts missing';
      if (t.$('.gk-lk__label')!.textContent !== 'Like' || t.$('.gk-lk__num')!.textContent !== '128') return 'label / count wrong';
      if (b.getAttribute('data-count') !== '128' || b.getAttribute('data-label') !== 'Like') return 'data attributes differ';
      await t.click(b); await t.sleep(600);
      if (b.getAttribute('aria-pressed') !== 'true' || t.$('.gk-lk__num')!.textContent !== '129') return 'click did not like it';
      if (String(t.logged[0]) !== 'true,129') return 'onChange got ' + JSON.stringify(t.logged);
      await t.click(b); await t.sleep(600);
      if (b.getAttribute('aria-pressed') !== 'false' || t.$('.gk-lk__num')!.textContent !== '128') return 'second click did not take it back';
    },
  },
  {
    name: 'LikeButton · v-model + v-model:count',
    template: `<LikeButton kind="star" v-model="on" v-model:count="n" class="mine" @change="(v, c) => log(v, c)" /><output>{{ on }}:{{ n }}</output>`,
    setup: () => ({ on: ref(false), n: ref(41) }),
    async check(root, t) {
      const b = t.$('button.gk-lk.gk-lk--star.mine')!;
      if (!b) return 'no star button with the class';
      await t.click(b); await t.sleep(600);
      if (t.$('output')!.textContent !== 'true:42' || b.getAttribute('aria-pressed') !== 'true') return 'click did not reach v-model: ' + t.$('output')!.textContent;
      if (String(t.logged[0]) !== 'true,42') return 'change: ' + JSON.stringify(t.logged);
      t.state.on.value = false; await t.tick(); await t.sleep(500);
      if (t.$('button.gk-lk') !== b) return 'remounted';
      if (b.getAttribute('aria-pressed') !== 'false') return 'v-model false did not turn it off';
      if (t.logged.length !== 1) return 'change fired for a v-model change';
      t.state.n.value = 500; await t.tick(); await t.sleep(600);
      if (t.$('.gk-lk__num')!.textContent !== '500') return 'a new count did not roll in: ' + t.$('.gk-lk__num')!.textContent;
    },
  },
  {
    name: 'LikeButton · parent keeps it off',
    template: `<LikeButton :model-value="false" label="Like" @change="(v) => log(v)" />`,
    async check(root, t) {
      const b = t.$('button.gk-lk')!;
      await t.click(b); await t.sleep(200);
      if (t.logged[0]?.[0] !== true) return 'onChange not called with true';
      if (b.getAttribute('aria-pressed') !== 'false') return 'it should stay off when the parent keeps model-value false';
    },
  },
  {
    name: 'LikeButton · bookmark, server says no',
    template: `<LikeButton ref="r" kind="bookmark" v-model="saved" :count="3" @change="(v) => { log(v); return refuse(); }" />
      <button type="button" class="ten" @click="r.setCount(10, false)">10</button><output>{{ saved }}</output>`,
    setup: () => ({ r: ref<any>(null), saved: ref(false), refuse: () => Promise.reject(new Error('no')) }),
    async check(root, t) {
      const b = t.$('button.gk-lk.gk-lk--bookmark')!;
      if (t.$('.gk-lk__label')!.textContent !== 'Save' || !t.$('.gk-lk__sr') || t.$$('.gk-lk__bits i').length !== 4) return 'bookmark markup differs';
      await t.click(b); await t.sleep(700);
      if (b.getAttribute('aria-pressed') !== 'false' || t.$('.gk-lk__label')!.textContent !== 'Save') return 'did not go back after the promise failed';
      if (t.logged[0]?.[0] !== true) return 'change not called';
      if (t.$('output')!.textContent !== 'false') return 'v-model did not go back: ' + t.$('output')!.textContent;
      await t.click('.ten'); await t.sleep(50);
      if (t.$('.gk-lk__num')!.textContent !== '10') return 'ref.setCount did not work';
      if (!(t.state.r.value?.el instanceof HTMLButtonElement) || t.state.r.value.count !== 10) return 'template ref handle';
    },
  },
  {
    name: 'LikeButton · icon only',
    template: `<LikeButton icon-only :count="1200" size="lg" tone="rose" :default-value="true" />`,
    check(root, t) {
      const b = t.$('button.gk-lk.gk-lk--icon.gk-lk--lg')!;
      if (!b || b.getAttribute('aria-pressed') !== 'true') return 'icon-only markup differs';
      if (b.getAttribute('aria-label') !== 'Like, 1,200') return 'aria-label: ' + b.getAttribute('aria-label');
      if (t.$('.gk-lk__label') || !b.style.getPropertyValue('--gk-lk-c').includes('rose')) return 'label shown or tone missing';
    },
  },
  {
    name: 'LikeButton · kind changes',
    template: `<LikeButton :kind="kind" :default-value="true" :count="5" /><button type="button" class="k" @click="kind = 'bookmark'">k</button>`,
    setup: () => ({ kind: ref('heart') }),
    async check(root, t) {
      const b = t.$('button.gk-lk.gk-lk--heart')!;
      if (!b || b.getAttribute('aria-pressed') !== 'true') return 'markup';
      await t.click('.k'); await t.tick();
      const nb = t.$('button.gk-lk')!;
      if (!nb.classList.contains('gk-lk--bookmark') || nb.getAttribute('aria-pressed') !== 'true' || t.$('.gk-lk__label')!.textContent !== 'Saved') return 'new kind not drawn with the current state: ' + nb.outerHTML.slice(0, 160);
      if (t.$$('button.gk-lk').length !== 1 || t.$$('.gk-lk__bits i').length !== 4) return 'old button left';
      await t.click(nb); await t.sleep(500);
      if (nb.getAttribute('aria-pressed') !== 'false' || t.$('.gk-lk__num')!.textContent !== '4') return 'the new button is not wired';
    },
  },
  {
    name: 'BellSwitch · no v-model',
    template: `<BellSwitch @change="(v) => log(v)" />`,
    async check(root, t) {
      const b = t.$('button.gk-nbell[role="switch"]')!;
      if (!b || b.getAttribute('aria-checked') !== 'false') return 'markup differs from bellBtn()';
      const lab = t.$('.gk-nbell__label')!;
      if (b.getAttribute('aria-labelledby') !== lab.id || lab.textContent !== 'Notifications') return 'not named by its label';
      if (!t.$('.gk-nbell__icon svg .gk-nbell__slash') || t.$('.gk-nbell__state')!.textContent !== 'Off') return 'icon / state line missing';
      await t.click(b); await t.sleep(500);
      if (b.getAttribute('aria-checked') !== 'true' || t.$('.gk-nbell__state')!.textContent !== 'On' || t.logged[0]?.[0] !== true) return 'click did not switch it on';
    },
  },
  {
    name: 'BellSwitch · v-model + ring + label slot',
    template: `<BellSwitch ref="r" v-model="on" tone="teal" @change="(v) => log(v)"><template #label>Booking <b class="x">alerts</b></template></BellSwitch>
      <button type="button" class="gk-ring" @click="log('ring', typeof r.ring); r.ring()">ring</button><output>{{ on }}</output>`,
    setup: () => ({ on: ref(false), r: ref<any>(null) }),
    async check(root, t) {
      const b = t.$('button.gk-nbell')!;
      if (!t.$('.gk-nbell__label .x') || t.$('.gk-nbell__label')!.textContent !== 'Booking alerts') return 'label slot not drawn';
      if (!b.style.getPropertyValue('--gk-nb-c').includes('teal')) return 'tone missing';
      t.state.on.value = true; await t.tick(); await t.sleep(400);
      if (t.$('button.gk-nbell') !== b) return 'remounted';
      if (b.getAttribute('aria-checked') !== 'true' || t.$('.gk-nbell__state')!.textContent !== 'On') return 'v-model true did not switch it';
      if (t.logged.length) return 'change fired for a v-model change';
      await t.click(b); await t.sleep(300);
      if (b.getAttribute('aria-checked') !== 'false' || t.logged[0]?.[0] !== false || t.$('output')!.textContent !== 'false') return 'click did not switch it off';
      await t.click('.gk-ring');
      if (t.logged[1]?.[1] !== 'function') return 'ref.ring missing';
    },
  },
  {
    name: 'BellButton · icon only',
    template: `<BellButton icon-only label="Alerts" :default-value="true" />`,
    check(root, t) {
      const b = t.$('button.gk-nbell.gk-nbell--icon')!;
      if (!b || b.getAttribute('aria-label') !== 'Alerts' || b.getAttribute('aria-checked') !== 'true' || t.$('.gk-nbell__text')) return 'icon-only markup differs';
    },
  },
  {
    name: 'PayButton · paid',
    template: `<PayButton ref="r" block :min-busy="0.6" :back="0" :class="{ wide }" @pay="checkout" @done="(res) => log('done', res)" @fail="(e) => log('fail', e.message)">
        Pay <b class="amt">฿{{ total }}</b>
      </PayButton>
      <button type="button" class="more" @click="total = 850">more</button><button type="button" class="wider" @click="wide = true">wide</button>`,
    setup: () => ({ total: ref(700), wide: ref(false), r: ref<any>(null), checkout: () => Promise.resolve({ id: 'r1' }) }),
    async check(root, t) {
      const b = t.$('button.gk-btn.gk-btn--dark.gk-btn--lg.gk-btn--block.gk-pay')!;
      if (!b) return 'classes differ from payBtn()';
      if (!t.$('.gk-pay__idle svg.gk-ico') || !t.$('.gk-pay__busy .gk-pay__dots') || !t.$('.gk-pay__done .gk-pay__tick') || !t.$('.gk-pay__fail svg.gk-ico') || !t.$('.gk-pay__slot i') || !t.$('.gk-pay__card')) return 'faces missing';
      if (t.$('.gk-pay__label .amt')!.textContent !== '฿700') return 'slot label not drawn';
      await t.click('.more'); await t.sleep(30);
      if (t.$('.gk-pay__label .amt')!.textContent !== '฿850') return 'label did not update';
      await t.click(b); await t.sleep(80);
      if (!b.classList.contains('gk-is-busy') || b.getAttribute('aria-busy') !== 'true') return 'not busy after the press';
      if (t.state.r.value?.state !== 'busy') return 'ref.state: ' + t.state.r.value?.state;
      await t.click('.wider'); await t.sleep(30);
      if (!b.classList.contains('wide') || !b.classList.contains('gk-is-busy')) return 'a class change lost the state class: ' + b.className;
      await t.sleep(1500);
      if (!b.classList.contains('gk-is-done') || t.logged[0]?.[0] !== 'done' || (t.logged[0]?.[1] as any)?.id !== 'r1') return 'not paid: ' + b.className + ' ' + JSON.stringify(t.logged);
      if (!root.querySelector('.gk-pay__sr[role="status"]')) return 'no live region';
    },
  },
  {
    name: 'PayButton · declined',
    template: `<PayButton label="Pay ฿700" variant="primary" size="" :min-busy="0.6" :class="cls" @pay="checkout" @fail="(e) => log('fail', e.message)" />
      <button type="button" class="more" @click="cls = 'x'">more</button>`,
    setup: () => ({ cls: ref(''), checkout: () => Promise.reject(new Error('Card declined')) }),
    async check(root, t) {
      const b = t.$('button.gk-pay.gk-btn--primary')!;
      if (!b || b.classList.contains('gk-btn--lg') || t.$('.gk-pay__label')!.textContent !== 'Pay ฿700') return 'label / size prop: ' + b?.className;
      await t.click(b); await t.sleep(1600);
      if (!b.classList.contains('gk-is-failed') || t.logged[0]?.[1] !== 'Card declined') return 'not failed: ' + b.className + ' ' + JSON.stringify(t.logged);
      await t.click('.more'); await t.sleep(30);
      if (!b.classList.contains('gk-is-failed') || !b.classList.contains('x')) return 'a new render lost the state class';
    },
  },
  {
    name: 'SpeedDial',
    template: `<div style="position: relative; height: 260px">
        <SpeedDial ref="r" :actions="acts" :words="{ label: 'Create' }" @select="(a) => log(a.id)" @toggle="(o) => log('toggle', o)" />
        <button type="button" class="two" @click="acts = acts.slice(0, 2)">two</button>
      </div>`,
    setup: () => ({ acts: ref(ACTS), r: ref<any>(null) }),
    async check(root, t) {
      const fab = t.$('[data-gecko="SpeedDial"] .gk-sdial > button.gk-sdial__fab')!;
      if (!fab || fab.getAttribute('aria-label') !== 'Create') return 'markup differs from speedDial()';
      if (t.$$('.gk-sdial__act').length !== 3 || !t.$<HTMLUListElement>('.gk-sdial__list')!.hidden) return 'actions wrong';
      await t.click(fab); await t.sleep(300);
      if (fab.getAttribute('aria-expanded') !== 'true' || t.$<HTMLUListElement>('.gk-sdial__list')!.hidden) return 'did not open';
      if (t.state.r.value?.isOpen !== true) return 'ref.isOpen';
      await t.click(t.$$('.gk-sdial__act')[1]); await t.sleep(400);
      if (!t.logged.some((l) => l[0] === 'bike') || fab.getAttribute('aria-expanded') !== 'false') return 'onSelect / close failed: ' + JSON.stringify(t.logged);
      if (!t.logged.some((l) => l[0] === 'toggle' && l[1] === true)) return 'onToggle not called';
      const sd = t.$('.gk-sdial');
      await t.click('.two'); await t.tick(); await t.sleep(400);
      if (t.$('.gk-sdial') !== sd) return 'remounted';
      if (t.$$('.gk-sdial__act').length !== 2) return 'new actions not applied';
    },
  },
  {
    name: 'SpeedDial · v-model:open',
    template: `<div style="position: relative; height: 260px">
        <SpeedDial v-model:open="open" :actions="acts" @toggle="(o) => log('toggle', o)" />
        <button type="button" class="shut" @click="open = false">shut</button><output>{{ open }}</output>
      </div>`,
    setup: () => ({ acts: ACTS, open: ref(false) }),
    async check(root, t) {
      const fab = t.$('.gk-sdial__fab')!;
      await t.click(fab); await t.sleep(300);
      if (t.state.open.value !== true || t.$('output')!.textContent !== 'true') return 'opening did not set v-model:open to true';
      if (JSON.stringify(t.logged) !== '[["toggle",true]]') return 'toggle: ' + JSON.stringify(t.logged);
      await t.click('.shut'); await t.tick(); await t.sleep(400);
      if (fab.getAttribute('aria-expanded') !== 'false') return 'open = false did not close it';
      t.state.open.value = true; await t.tick(); await t.sleep(300);
      if (fab.getAttribute('aria-expanded') !== 'true') return 'open = true did not open it';
      await t.click(fab); await t.sleep(400);
      if (t.state.open.value !== false || fab.getAttribute('aria-expanded') !== 'false') return 'closing did not set v-model:open to false';
    },
  },
  {
    name: 'Typing',
    template: `<Typing ref="r" :visible="on" :names="who" />
      <button type="button" class="show" @click="on = !on">show</button><button type="button" class="two" @click="who = ['Pim', 'Mali']">two</button>`,
    setup: () => ({ on: ref(false), who: ref(['Pim']), r: ref<any>(null) }),
    async check(root, t) {
      const ty = t.$<HTMLElement>('[data-gecko="Typing"] .gk-typing')!;
      if (!ty || !ty.hidden || !t.$('.gk-typing__bubble i') || !t.$('[role="status"].gk-typing__sr')) return 'markup differs from typing()';
      await t.click('.show'); await t.tick(); await t.sleep(500);
      if (t.$('.gk-typing') !== ty || ty.hidden) return 'visible did not show it in place';
      if (t.$('.gk-typing__text')!.textContent !== 'Pim is typing…') return 'text: ' + t.$('.gk-typing__text')!.textContent;
      await t.click('.two'); await t.tick(); await t.sleep(100);
      if (t.$('.gk-typing__text')!.textContent !== 'Pim and Mali are typing…') return 'names did not change in place';
      if (t.state.r.value?.text !== 'Pim and Mali are typing…') return 'ref.text';
      t.state.who.value.push('Noi'); await t.tick(); await t.sleep(100);   // a change inside the array
      if (t.$('.gk-typing__text')!.textContent !== 'Several people are typing…') return 'a name pushed into the array did not show: ' + t.$('.gk-typing__text')!.textContent;
      await t.click('.show'); await t.tick(); await t.sleep(700);
      if (!ty.hidden) return 'did not hide';
    },
  },
  {
    name: 'CopyButton · text and ref',
    template: `<CopyButton ref="cp" :text="code" variant="ghost" :reset="300" class="mine" @copy="(t) => log('ok', t)" @error="(t) => log('fail', t)" />
      <button type="button" class="next" @click="code = 'BK-2077'">next</button><button type="button" class="now" @click="cp.copy()">now</button>`,
    setup: () => ({ code: ref('BK-1042'), cp: ref<any>(null) }),
    async check(root, t) {
      const b = t.$('button.gk-copy.gk-copy--ghost.mine')!;
      if (!b) return 'no copy button with variant and class';
      if (!t.$('.gk-copy__icon') || t.$('.gk-copy__label')!.textContent !== 'Copy') return 'markup differs from copyBtn()';
      await t.click(b); await t.sleep(150);
      if (!b.classList.contains('gk-is-done') && !b.classList.contains('gk-is-failed')) return 'pressing it did nothing';
      if (t.logged[0]?.[1] !== 'BK-1042') return 'copied ' + JSON.stringify(t.logged);
      await t.sleep(600);
      if (b.classList.contains('gk-is-done') || b.classList.contains('gk-is-failed')) return 'did not roll back after reset';
      await t.click('.next'); await t.tick();
      await t.click('.now'); await t.sleep(150);
      if (t.logged[1]?.[1] !== 'BK-2077') return 'the new text was not copied: ' + JSON.stringify(t.logged);
    },
  },
  {
    name: 'CopyField · icon button',
    template: `<CopyField text="123-4-56789-0" label="Copy account number" @copy="(t) => log(t)" />`,
    async check(root, t) {
      if (!t.$('.gk-copyfield.gk-copyfield--mono') || t.$('.gk-copyfield__text')!.textContent !== '123-4-56789-0') return 'field markup wrong';
      const b = t.$('button.gk-copy.gk-copy--icon')!;
      if (!b || b.getAttribute('aria-label') !== 'Copy account number') return 'icon button / label wrong';
      await t.click(b); await t.sleep(150);
      if (!b.classList.contains('gk-is-done') && !b.classList.contains('gk-is-failed')) return 'pressing it did nothing';
    },
  },
  {
    name: 'QtyButton · v-model',
    template: `<QtyButton v-model="n" :max="3" item="Helmet" class="mine" @change="(v) => log(v)" /><output>{{ n }}</output>`,
    setup: () => ({ n: ref(0) }),
    async check(root, t) {
      const q = t.$('div.gk-qty.gk-qty--primary.mine[role="group"]')!;
      if (!q || q.getAttribute('aria-label') !== 'Helmet, quantity' || q.getAttribute('data-value') !== '0') return 'markup differs from qtyBtn(): ' + q?.outerHTML.slice(0, 160);
      const add = t.$<HTMLButtonElement>('.gk-qty__add')!;
      if (add.hidden || add.getAttribute('aria-label') !== 'Add Helmet' || !t.$<HTMLElement>('.gk-qty__ctl')!.hidden) return 'closed face wrong';
      await t.click(add); await t.sleep(650);
      if (!q.classList.contains('gk-is-open') || t.$('output')!.textContent !== '1' || t.logged[0]?.[0] !== 1) return 'Add did not open it: ' + t.$('output')!.textContent + ' ' + JSON.stringify(t.logged);
      if (!q.classList.contains('gk-is-last') || t.$('.gk-qty__less')!.getAttribute('aria-label') !== 'Remove') return 'the − is not a bin at 1';
      await t.click('.gk-qty__more'); await t.sleep(80);
      await t.click('.gk-qty__more'); await t.sleep(80);
      await t.click('.gk-qty__more'); await t.sleep(80);   // at max: a nudge, no change
      if (t.$('output')!.textContent !== '3' || !q.classList.contains('gk-is-max') || t.logged.length !== 3) return 'more did not stop at max: ' + JSON.stringify(t.logged);
      await t.key('.gk-qty__more', 'ArrowDown'); await t.sleep(80);
      if (t.$('output')!.textContent !== '2' || q.getAttribute('data-value') !== '2') return 'arrow key did not step down';
      t.state.n.value = 0; await t.tick(); await t.sleep(600);
      if (t.$('div.gk-qty') !== q) return 'remounted';
      if (q.classList.contains('gk-is-open') || q.getAttribute('data-value') !== '0') return 'v-model 0 did not fold it';
      if (Number(t.logged.length) !== 4) return 'change fired for a v-model change: ' + JSON.stringify(t.logged);
      t.state.n.value = 2; await t.tick(); await t.sleep(650);
      if (!q.classList.contains('gk-is-open') || q.getAttribute('data-value') !== '2') return 'v-model 2 did not open it';
    },
  },
  {
    name: 'QtyButton · props in place + ref',
    template: `<QtyButton ref="r" :default-value="2" :variant="look" :disabled="off" label="Rent" :step="2" :max="9" @change="(v) => log(v)" />
      <button type="button" class="look" @click="look = 'dark'">dark</button><button type="button" class="off" @click="off = true">off</button>`,
    setup: () => ({ r: ref<any>(null), look: ref('soft'), off: ref(false) }),
    async check(root, t) {
      const q = t.$('div.gk-qty.gk-qty--soft.gk-is-open')!;
      if (!q || q.getAttribute('data-value') !== '2' || q.getAttribute('data-step') !== '2') return 'default-value / step not drawn: ' + q?.outerHTML.slice(0, 200);
      await t.click('.gk-qty__more'); await t.sleep(100);
      if (q.getAttribute('data-value') !== '4' || t.logged[0]?.[0] !== 4) return 'step 2 not used: ' + JSON.stringify(t.logged);
      await t.click('.look'); await t.tick();
      if (t.$('div.gk-qty') !== q || !q.classList.contains('gk-qty--dark') || q.classList.contains('gk-qty--soft')) return 'variant not changed in place: ' + q.className;
      if (!q.classList.contains('gk-is-open')) return 'a prop change lost the open state';
      await t.click('.off'); await t.tick();
      if (!t.$<HTMLButtonElement>('.gk-qty__more')!.disabled) return 'disabled not applied';
      if (t.state.r.value?.value !== 4 || t.state.r.value?.open !== true || !(t.state.r.value?.el instanceof HTMLElement)) return 'template ref handle';
    },
  },
  {
    name: 'SwipeConfirm · drag to the end',
    template: `<div style="max-width: 340px"><SwipeConfirm ref="r" label="Slide to return the bike" tone="good" :haptic="false" :on-confirm="ok" @cancel="(p) => log('cancel', p > 0)" /></div>`,
    setup: ({ log }) => ({ r: ref<any>(null), ok: () => { log('confirm'); return new Promise((res) => setTimeout(res, 250)); } }),
    async check(root, t) {
      const sw = t.$('[data-gecko="SwipeConfirm"] .gk-swc.gk-swc--good')!;
      const knob = t.$<HTMLElement>('.gk-swc__knob[role="slider"]')!;
      if (!sw || !knob || knob.getAttribute('aria-label') !== 'Slide to return the bike' || t.$('.gk-swc__text')!.textContent !== 'Slide to return the bike') return 'markup differs from swipeConfirm()';
      const k = knob.getBoundingClientRect(), x0 = k.left + k.width / 2, y = k.top + k.height / 2;
      const ev = (type: string, x: number) => knob.dispatchEvent(new PointerEvent(type, { pointerId: 7, clientX: x, clientY: y, button: 0, bubbles: true, cancelable: true }));
      ev('pointerdown', x0); ev('pointermove', x0 + 40); ev('pointerup', x0 + 40);
      await t.sleep(900);
      if (!t.logged.some((l) => l[0] === 'cancel' && l[1] === true) || t.state.r.value?.state !== 'idle') return 'letting go early did not cancel: ' + JSON.stringify(t.logged);
      ev('pointerdown', x0); ev('pointermove', x0 + 120); ev('pointermove', x0 + 2000);
      await t.sleep(60);
      if (!t.logged.some((l) => l[0] === 'confirm') || t.state.r.value?.state !== 'busy' || !sw.classList.contains('gk-is-busy')) return 'reaching the end did not run on-confirm: ' + t.state.r.value?.state;
      await t.sleep(500);
      if (t.state.r.value?.state !== 'done' || !sw.classList.contains('gk-is-done')) return 'not confirmed: ' + sw.className;
      t.state.r.value.reset(); await t.sleep(700);
      if (t.state.r.value.state !== 'idle') return 'ref.reset() did not bring it back';
    },
  },
  {
    name: 'SwipeConfirm · props in place, failure',
    template: `<div style="max-width: 300px"><SwipeConfirm ref="r" :label="text" :disabled="off" :haptic="false" :on-confirm="() => false" /></div>
      <button type="button" class="txt" @click="text = 'Slide to end the rental'">t</button><button type="button" class="off" @click="off = !off">off</button>`,
    setup: () => ({ r: ref<any>(null), text: ref('Slide to confirm'), off: ref(true) }),
    async check(root, t) {
      const sw = t.$('.gk-swc')!;
      const knob = t.$<HTMLElement>('.gk-swc__knob')!;
      if (!sw.classList.contains('gk-is-disabled') || knob.getAttribute('aria-disabled') !== 'true') return 'disabled not drawn';
      await t.click('.txt'); await t.tick();
      if (t.$('.gk-swc') !== sw) return 'remounted for a new label';
      if (knob.getAttribute('aria-label') !== 'Slide to end the rental') return 'label not changed in place';
      await t.click('.off'); await t.tick();
      if (sw.classList.contains('gk-is-disabled')) return 'disabled not turned off';
      t.state.r.value.confirm(); await t.sleep(80);
      if (t.state.r.value.state !== 'idle' || t.$('.gk-swc__text')!.textContent === 'Slide to end the rental') return 'a false from on-confirm did not fail';
    },
  },
  {
    name: 'ToggleGroup · one at a time, v-model',
    template: `<ToggleGroup v-model="view" label="Text style" :items="[{ id: 'b', label: 'Bold', icon: 'type' }, ['i', 'Italic'], 'u']" class="mine" @change="(v, tg, id) => log(v, id)" /><output>{{ view }}</output>`,
    setup: () => ({ view: ref('i') }),
    async check(root, t) {
      const g = t.$('div.gk-tg.mine[role="group"]')!;
      if (!g || g.getAttribute('aria-label') !== 'Text style' || !t.$('.gk-tg__thumb') || t.$$('.gk-tg__btn').length !== 3) return 'markup differs from toggleGroupHtml()';
      const [b, i, u] = t.$$<HTMLButtonElement>('.gk-tg__btn');
      if (i.getAttribute('aria-pressed') !== 'true' || b.getAttribute('aria-pressed') !== 'false' || i.tabIndex !== 0 || !b.querySelector('svg')) return 'first value / tab stop wrong';
      await t.click(u); await t.sleep(100);
      if (u.getAttribute('aria-pressed') !== 'true' || i.getAttribute('aria-pressed') !== 'false' || t.$('output')!.textContent !== 'u') return 'click did not move the value: ' + t.$('output')!.textContent;
      if (String(t.logged[0]) !== 'u,u') return 'change: ' + JSON.stringify(t.logged);
      await t.click(u); await t.sleep(50);
      if (u.getAttribute('aria-pressed') !== 'true' || t.logged.length !== 1) return 'it let go of the only one (allow-empty is off)';
      u.focus(); await t.key(u, 'Home');
      if (document.activeElement !== b) return 'Home did not move the focus';
      t.state.view.value = 'b'; await t.tick(); await t.sleep(300);
      if (t.$('.gk-tg') !== g || b.getAttribute('aria-pressed') !== 'true' || u.getAttribute('aria-pressed') !== 'false') return 'v-model did not press b in place';
      if (t.logged.length !== 1) return 'change fired for a v-model change';
    },
  },
  {
    name: 'ToggleGroup · multiple',
    template: `<ToggleGroup v-model="days" multiple :items="items" size="sm" @change="(v) => log(v)" /><output>{{ days.join() }}</output>
      <button type="button" class="more" @click="items = [...items, ['thu', 'Thu']]">more</button>`,
    setup: () => ({ days: ref(['mon', 'tue']), items: ref([['mon', 'Mon'], ['tue', 'Tue'], ['wed', 'Wed']]) }),
    async check(root, t) {
      const g = t.$('div.gk-tg.gk-tg--multi.gk-tg--sm')!;
      if (!g || t.$('.gk-tg__thumb')) return 'multi markup differs';
      const bs = t.$$<HTMLButtonElement>('.gk-tg__btn');
      if (!bs[0].classList.contains('gk-is-jr') || !bs[1].classList.contains('gk-is-jl')) return 'pressed neighbours do not join';
      await t.click(bs[2]); await t.sleep(80);
      if (t.$('output')!.textContent !== 'mon,tue,wed' || JSON.stringify(t.logged[0]?.[0]) !== '["mon","tue","wed"]') return 'click did not add wed: ' + t.$('output')!.textContent;
      await t.click(bs[0]); await t.sleep(80);
      if (t.$('output')!.textContent !== 'tue,wed') return 'click did not let mon go';
      await t.click('.more'); await t.tick(); await t.sleep(50);
      if (t.$('.gk-tg') !== g || t.$$('.gk-tg__btn').length !== 4) return 'new items not drawn in place';
      if (t.$$('.gk-tg__btn[aria-pressed="true"]').map((x) => (x as HTMLElement).dataset.v).join() !== 'tue,wed') return 'new items lost the value';
      t.state.days.value = []; await t.tick(); await t.sleep(300);
      if (t.$$('.gk-tg__btn[aria-pressed="true"]').length) return 'v-model [] did not clear it';
    },
  },
  {
    name: 'FollowButton · v-model + v-model:count',
    template: `<FollowButton v-model="on" v-model:count="n" name="Chiang Mai Rentals" class="mine" @change="(v, c) => log(v, c)" /><output>{{ on }}:{{ n }}</output>`,
    setup: () => ({ on: ref(false), n: ref(1280) }),
    async check(root, t) {
      const b = t.$('button.gk-fol.gk-fol--primary.mine')!;
      if (!b || b.getAttribute('aria-pressed') !== 'false' || b.getAttribute('data-count') !== '1280') return 'markup differs from followBtn()';
      if (t.$(':scope .gk-fol > .gk-fol__sr')!.textContent !== 'Follow Chiang Mai Rentals' || t.$('.gk-fol__label')!.textContent !== 'Follow') return 'names wrong';
      await t.click(b); await t.sleep(600);
      if (b.getAttribute('aria-pressed') !== 'true' || t.$('.gk-fol__label')!.textContent !== 'Following') return 'click did not follow';
      if (t.$('output')!.textContent !== 'true:1281' || String(t.logged[0]) !== 'true,1281') return 'v-model / count: ' + t.$('output')!.textContent + ' ' + JSON.stringify(t.logged);
      t.state.on.value = false; await t.tick(); await t.sleep(500);
      if (t.$('button.gk-fol') !== b) return 'remounted';
      if (b.getAttribute('aria-pressed') !== 'false' || t.logged.length !== 1) return 'v-model false did not unfollow quietly';
      t.state.n.value = 2000; await t.tick(); await t.sleep(700);
      if (b.getAttribute('data-count') !== '2000') return 'a new count did not roll in: ' + b.getAttribute('data-count');
    },
  },
  {
    name: 'FollowButton · server says no',
    template: `<FollowButton ref="r" v-model="on" :count="5" variant="soft" size="sm" @change="(v) => { log(v); return refuse(); }" /><output>{{ on }}</output>
      <button type="button" class="look" @click="look = 'dark'">x</button>`,
    setup: () => ({ r: ref<any>(null), on: ref(false), look: ref('soft'), refuse: () => Promise.reject(new Error('offline')) }),
    async check(root, t) {
      const b = t.$('button.gk-fol.gk-fol--soft.gk-fol--sm')!;
      if (!b) return 'variant / size not drawn';
      await t.click(b); await t.sleep(700);
      if (t.logged[0]?.[0] !== true) return 'change not called';
      if (b.getAttribute('aria-pressed') !== 'false' || b.getAttribute('data-count') !== '5') return 'did not go back after the promise failed';
      if (t.$('output')!.textContent !== 'false') return 'v-model did not go back: ' + t.$('output')!.textContent;
      t.state.r.value.setCount(9, false); await t.sleep(30);
      if (t.state.r.value.count !== 9 || !(t.state.r.value.el instanceof HTMLButtonElement)) return 'template ref handle';
    },
  },
  {
    name: 'FollowButton · parent keeps it off',
    template: `<FollowButton :model-value="false" :count="10" @change="(v) => log(v)" />`,
    async check(root, t) {
      const b = t.$('button.gk-fol')!;
      await t.click(b); await t.sleep(200);
      if (t.logged[0]?.[0] !== true) return 'onChange not called with true';
      if (b.getAttribute('aria-pressed') !== 'false' || b.getAttribute('data-count') !== '10') return 'it should stay off when the parent keeps model-value false';
    },
  },
  {
    name: 'ResendButton · send, wait, ready',
    template: `<ResendButton ref="r" :seconds="2" class="mine" :variant="look" :on-resend="send" @ready="() => log('ready')" @tick="(s) => log('tick', s)" />
      <button type="button" class="look" @click="look = 'ghost'">x</button>`,
    setup: ({ log }) => ({ r: ref<any>(null), look: ref('link'), send: () => { log('send'); return new Promise((res) => setTimeout(res, 150)); } }),
    async check(root, t) {
      const b = t.$<HTMLButtonElement>('[data-gecko="ResendButton"] > button.gk-btn.gk-resend.gk-resend--link.mine')!;
      if (!b || b.dataset.seconds !== '2' || t.$('.gk-resend__label')!.textContent !== 'Resend code') return 'markup differs from resendBtn()';
      if (!t.$('[data-gecko="ResendButton"] > .gk-resend__sr[role="status"]')) return 'no status next to the button';
      await t.click(b); await t.sleep(60);
      if (t.state.r.value?.state !== 'busy' || t.logged[0]?.[0] !== 'send') return 'press did not send: ' + t.state.r.value?.state;
      await t.sleep(300);
      if (t.state.r.value.state !== 'counting' || b.getAttribute('aria-disabled') !== 'true') return 'not counting after the send';
      await t.click(b); await t.sleep(30);
      if (t.logged.filter((l) => l[0] === 'send').length !== 1) return 'a press while counting sent again';
      await t.sleep(2300);
      if (t.state.r.value.state !== 'ready' || !t.logged.some((l) => l[0] === 'ready')) return 'not ready after the wait: ' + JSON.stringify(t.logged);
      await t.click('.look'); await t.tick();
      const nb = t.$('button.gk-resend')!;
      if (!nb.classList.contains('gk-btn--ghost') || !nb.classList.contains('mine')) return 'new variant not drawn: ' + nb.className;
      if (t.$$('.gk-resend__sr').length !== 1 || t.$$('button.gk-resend').length !== 1) return 'old button or status left';
      t.state.r.value.start(1); await t.sleep(60);
      if (t.state.r.value.state !== 'counting') return 'the new button is not wired';
      t.state.r.value.reset();
    },
  },
  {
    name: 'BackToTop · scrolling box',
    template: `<div class="list-host" style="position: relative">
        <div ref="box" class="list-box" tabindex="-1" style="height: 220px; overflow: auto"><div style="height: 1800px; padding: 12px">Bikes near you</div></div>
        <BackToTop ref="top" :target="box" :offset="120" side="left" label="Back to the top of the list" @top="() => log('top')" />
      </div>`,
    setup: () => ({ box: ref<HTMLElement | null>(null), top: ref<any>(null) }),
    async check(root, t) {
      await t.tick();
      const b = t.$<HTMLButtonElement>('.list-host > button.gk-btt.gk-btt--in.gk-btt--left')!;
      if (!b || b.getAttribute('aria-label') !== 'Back to the top of the list') return 'no button over the box: ' + root.innerHTML.slice(0, 200);
      if (b.classList.contains('gk-is-shown') || !b.hasAttribute('inert')) return 'shown before scrolling';
      const box = t.$<HTMLElement>('.list-box')!;
      box.scrollTop = 700; box.dispatchEvent(new Event('scroll')); await t.sleep(700);
      if (!b.classList.contains('gk-is-shown') || b.hasAttribute('inert') || t.state.top.value?.visible !== true) return 'not shown after scrolling';
      await t.click(b); await t.sleep(1500);
      if (box.scrollTop > 1) return 'the box did not go back to the top: ' + box.scrollTop;
      if (!t.logged.some((l) => l[0] === 'top')) return 'on-top not called';
    },
  },
  {
    name: 'GlowButton · follow + pulse',
    template: `<GlowButton variant="primary" icon="sparkle" :follow="on" :pulse="on" class="mine" @click="log('book')">Book <b>now</b></GlowButton>
      <button type="button" class="off" @click="on = false">off</button>`,
    setup: () => ({ on: ref(true) }),
    async check(root, t) {
      const b = t.$<HTMLButtonElement>('button.gk-btn.gk-btn--primary.gk-btn--glow.mine')!;
      if (!b || b.type !== 'button' || !t.$('button.gk-btn > svg.gk-ico') || t.$('button.gk-btn > span')!.textContent !== 'Book now') return 'markup differs from glowBtn()';
      if (!(b as any).__glow) return 'glow() not run with follow';
      await t.click(b);
      if (t.logged[0]?.[0] !== 'book') return 'click not passed on';
      await t.click('.off'); await t.tick();
      if ((b as any).__glow) return 'glow() not stopped when follow and pulse went off';
    },
  },
  {
    name: 'GlowButton · soft, still, label',
    template: `<GlowButton soft still label="Upgrade" size="sm" block />`,
    check(root, t) {
      const b = t.$('button.gk-btn.gk-btn--sm.gk-btn--block.gk-btn--glow-soft.gk-is-still')!;
      if (!b || b.textContent !== 'Upgrade' || b.classList.contains('gk-btn--glow')) return 'soft / still markup differs';
      if ((b as any).__glow) return 'glow() ran without follow or pulse';
    },
  },
] satisfies Fixture[];
