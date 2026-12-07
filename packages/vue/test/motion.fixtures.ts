import { ref } from 'vue';
import type { Fixture } from './fixture';

const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const fine = () => matchMedia('(hover: hover) and (pointer: fine)').matches;
const until = async (fn: () => boolean, ms = 4000) => { for (let t = 0; t < ms && !fn(); t += 50) await new Promise((r) => setTimeout(r, 50)); return fn(); };
const pointer = (el: Element, type: string, x = 0, y = 0) => {
  const r = el.getBoundingClientRect();
  el.dispatchEvent(new PointerEvent(type, { bubbles: type !== 'pointerenter' && type !== 'pointerleave', clientX: r.left + r.width / 2 + x, clientY: r.top + r.height / 2 + y, pointerType: 'mouse' }));
};

export default [
  {
    name: 'Tilt · wraps content',
    template: `<Tilt :max="10" :glare="false" class="gk-card" :class="{ big }" as="article"><h3 data-depth="20">{{ title }}</h3></Tilt><button id="b" @click="big = !big; title = 'Vespa'">b</button>`,
    setup: () => ({ big: ref(false), title: ref('Honda Click') }),
    async check(root, t) {
      const a = t.$('article.gk-tilt.gk-card')!;
      if (!a) return 'markup';
      a.classList.add('gk-is-mine');
      await t.click('#b'); await t.tick();
      if (t.$('article') !== a) return 'element replaced';
      if (!a.matches('.big.gk-is-mine.gk-tilt')) return 'class change dropped classes: ' + a.className;
      if (a.querySelector('h3')!.textContent !== 'Vespa') return 'slot text not updated';
    },
  },
  {
    name: 'Tilt · glare and pointer',
    template: `<Tilt as="article" class="gk-card" :max="10" glare><h3 data-depth="20">Lamp</h3></Tilt>`,
    async check(root, t) {
      const card = t.$('article.gk-card.gk-tilt');
      if (!card || !t.$('article.gk-card h3')) return 'children missing';
      if (fine() && !t.$('article > .gk-tilt__glare')) return 'glare missing';
      if (fine() && !reduced()) {
        pointer(card, 'pointermove', 40, 20); await t.sleep(200);
        if (!/rotate/.test(card.style.transform)) return 'did not tilt: ' + card.style.transform;
      }
    },
  },
  {
    name: 'Rise · new children arrive',
    template: `<Rise class="gk-grid" :stagger="0.02" :duration="0.4"><div v-for="i in n" :key="i" class="gk-card tile">Bike {{ i }}</div></Rise>
      <button type="button" class="add" @click="n++">add</button>`,
    setup: () => ({ n: ref(3) }),
    async check(root, t) {
      const tiles = () => t.$$('.gk-grid > .tile');
      if (tiles().length !== 3) return 'children missing';
      if (!(await until(() => tiles().every((x) => x.style.opacity === '')))) return 'rise did not finish (inline styles left)';
      await t.click('.add'); await t.tick();
      const last = tiles()[3];
      if (!last) return 'new child not drawn';
      if (!reduced() && !(+getComputedStyle(last).opacity < 1)) return 'new child did not rise';
      if (+getComputedStyle(tiles()[0]).opacity !== 1) return 'old children played again';
      if (!(await until(() => last.style.opacity === ''))) return 'new child did not finish';
    },
  },
  {
    name: 'Rise · slide, deal, reveal',
    template: `<Rise kind="slide" :x="-20" class="rows"><p>Pim</p><p>Arthit</p></Rise>
      <Rise kind="deal" :tilt="4" as="section" class="hand"><span>Morning</span><span>Night</span></Rise>
      <Rise kind="reveal" class="more">Works mornings this week.</Rise>`,
    async check(root, t) {
      if (!t.$('.rows > p') || !t.$('section.hand > span') || !t.$('.more')) return 'children missing';
      if (!(await until(() => [...t.$$('.rows > p'), ...t.$$('.hand > span'), t.$('.more')!].every((x) => x.style.opacity === '')))) return 'did not finish';
    },
  },
  {
    name: 'Magnetic',
    template: `<Magnetic :strength="0.4" :magnet="2"><Button variant="primary">Book a bike</Button></Magnetic>`,
    async check(root, t) {
      const m = t.$('span.gk-magnetic[data-magnet="2"]');
      if (!m || !t.$('span.gk-magnetic > button.gk-btn') || m.style.display !== 'inline-block') return 'markup wrong';
      if (fine() && !reduced()) {
        pointer(m, 'pointermove', 30, 0); await t.sleep(200);
        if (!/translate/.test(m.style.transform)) return 'did not move: ' + m.style.transform;
      }
    },
  },
  {
    name: 'Lift',
    template: `<Lift as="article" :y="-8" class="gk-card"><b>Old town tour</b></Lift>`,
    async check(root, t) {
      const a = t.$('article.gk-card[data-lift="-8"]');
      if (!a) return 'data-lift missing';
      if (fine() && !reduced()) {
        pointer(a, 'pointerenter'); await t.sleep(200);
        if (!/translate/.test(a.style.transform)) return 'did not lift';
      }
    },
  },
  {
    name: 'Spotlight',
    template: `<Spotlight class="plans" :size="300" :fill="false" style="display: grid; grid-template-columns: 1fr 1fr; gap: 12px">
      <div class="gk-card">Day pass</div><div class="gk-card">Week pass</div>
    </Spotlight>`,
    async check(root, t) {
      const g = t.$('.plans')!;
      if (!g.classList.contains('gk-spotlight') || !g.classList.contains('gk-spotlight--no-fill') || t.$$('.gk-spotlight__card').length !== 2) return 'not wired like spotlight(): ' + g.className;
      if (g.style.getPropertyValue('--gk-spot-size') !== '300px') return 'size not applied';
      if (g.style.display !== 'grid') return 'style attribute lost';
      pointer(g, 'pointerenter'); pointer(g, 'pointermove');
      if (!g.classList.contains('gk-is-lit') || !t.$('.gk-spotlight__card')!.style.getPropertyValue('--gk-spot-x')) return 'the light did not follow';
    },
  },
  {
    name: 'Marquee · items, paused, template ref',
    template: `<Marquee ref="m" aria-label="Our partners" :speed="speed" :gap="24" :paused="paused" :button="btn" class="logos">
        <b v-for="l in logos" :key="l" @click="log('item', l)">{{ l }}</b>
      </Marquee>
      <button type="button" ref="btn" class="pause-btn">⏸</button>
      <button type="button" class="add" @click="logos.push('Riverside')">add</button>
      <button type="button" class="stop" @click="paused = true">stop</button>
      <button type="button" class="toggle" @click="m.toggle()">toggle</button>`,
    setup: () => ({ logos: ref(['Lantern', 'Bluefin', 'Orbitly']), paused: ref(false), speed: ref(80), m: ref<any>(null), btn: ref<HTMLButtonElement | null>(null) }),
    async check(root, t) {
      const el = t.$('.logos.gk-marquee')!;
      if (!el || el.getAttribute('aria-label') !== 'Our partners') return 'aria-label lost';
      if (!(await until(() => !!t.$('.gk-marquee__track > ul.gk-marquee__list') || el.classList.contains('gk-is-static')))) return 'marquee() did not run';
      const list = () => t.$<HTMLUListElement>('.gk-marquee__track > ul.gk-marquee__list:not([data-copy])')!;
      if (list().children.length !== 3 || list().firstElementChild!.tagName !== 'LI') return 'items should be <li>';
      if (!reduced() && !t.$('ul[data-copy][aria-hidden="true"]')) return 'no copies for the loop';
      list().querySelector('b')!.click();
      if (t.logged[0]?.[1] !== 'Lantern') return '@click on an item lost';
      if (!reduced() && t.$('.pause-btn')!.getAttribute('aria-label') !== 'Pause scrolling') return 'button not wired';
      await t.click('.add'); await t.tick(); await t.sleep(100);
      if (list().children.length !== 4 || t.$$('.logos ul.gk-marquee__list').length < 1) return 'new item not added';
      if (!reduced() && t.$$('ul[data-copy]').some((c) => c.children.length !== 4)) return 'copies not refreshed';
      await t.click('.stop'); await t.tick();
      if (!reduced() && t.$('.pause-btn')!.getAttribute('aria-pressed') !== 'true') return 'paused prop did not pause';
      await t.click('.toggle'); await t.tick();
      if (!reduced() && t.$('.pause-btn')!.getAttribute('aria-pressed') !== 'false') return 'ref.toggle() did not play';
      if (!(t.state.m.value?.el instanceof HTMLElement) || typeof t.state.m.value?.paused !== 'boolean') return 'template ref handle';
      const track = t.$('.gk-marquee__track');
      t.state.speed.value = 40; await t.tick();
      if (t.$('.logos') !== el || t.$('.gk-marquee__track') !== track) return 'speed change did not apply in place';
      if (!el.classList.contains('gk-marquee')) return 'class lost';
    },
  },
  {
    name: 'CardExpand · v-model, #panel slot, data-close, template ref',
    template: `<CardExpand ref="x" v-model="open" class="bikes" :duration="0.3" panel-class="bike-panel" panel-label="Bike details" @change="(v) => log('change', v)" @closed="(v) => log('closed', v)">
      <button v-for="b in bikes" :key="b.id" type="button" :data-value="b.id" class="gk-card"><b data-expand="name">{{ b.name }}</b></button>
      <template #panel="{ value }">
        <h3 data-expand="name">{{ bikes.find((b) => b.id === value).name }}</h3><p class="price">฿{{ bikes.find((b) => b.id === value).price }}</p>
        <button type="button" data-close @click="log('x')">Close</button>
      </template>
    </CardExpand>
    <button type="button" class="open-b2" @click="open = 'b2'">b2</button>
    <button type="button" class="ref-close" @click="x.close()">close</button>`,
    setup: () => ({ open: ref<string | null>(null), x: ref(), bikes: [{ id: 'b1', name: 'Click 125', price: 350 }, { id: 'b2', name: 'PCX 160', price: 550 }] }),
    async check(root, t) {
      const panel = () => document.querySelector<HTMLElement>('.bike-panel');
      if (!panel() || panel()!.hidden !== true || panel()!.getAttribute('role') !== 'dialog' || panel()!.getAttribute('aria-label') !== 'Bike details') return 'no hidden dialog panel at the end of <body>';
      const cards = t.$$('.bikes > [data-value]');
      if (cards.length !== 2 || cards[0].getAttribute('aria-expanded') !== 'false') return 'cards not wired';
      await t.click(cards[1]);
      if (!(await until(() => panel()!.hidden === false && panel()!.querySelector('h3')?.textContent === 'PCX 160'))) return 'click did not open the right card';
      if (t.state.open.value !== 'b2' || JSON.stringify(t.logged[0]) !== '["change","b2"]') return 'v-model / @change not set: ' + JSON.stringify(t.logged);
      if (!(await until(() => panel()!.contains(document.activeElement)))) return 'focus did not move into the panel';
      panel()!.querySelector<HTMLElement>('[data-close]')!.click();
      if (!t.logged.some((l) => l[0] === 'x')) return 'Vue @click inside the panel lost';
      if (!(await until(() => panel()!.hidden === true))) return '[data-close] did not close it';
      if (t.state.open.value !== null || !t.logged.some((l) => l[0] === 'closed' && l[1] === 'b2')) return 'close not reported: ' + JSON.stringify(t.logged);
      if (document.activeElement !== cards[1]) return 'focus did not go back to the card';
      await t.click('.open-b2'); await t.tick();
      if (!(await until(() => panel()!.hidden === false && panel()!.querySelector('.price')?.textContent === '฿550'))) return 'v-model from outside did not open it';
      await t.click('.ref-close');
      if (!(await until(() => panel()!.hidden === true))) return 'ref.close() did not close it';
      await t.click(cards[0]);
      await until(() => panel()!.hidden === false);
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
      if (!(await until(() => panel()!.hidden === true))) return 'Esc did not close it';
      if (document.querySelector('.gk-expand-backdrop, .gk-expand-fly') || document.documentElement.style.overflow) return 'backdrop or scroll lock left behind';
    },
  },
] satisfies Fixture[];
