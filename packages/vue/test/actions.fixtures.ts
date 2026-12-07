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
] satisfies Fixture[];
