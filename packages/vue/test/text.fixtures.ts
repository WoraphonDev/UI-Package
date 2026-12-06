import { ref } from 'vue';
import type { Fixture } from './fixture';

const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
/** Wait until fn() is true (or give up after ms). */
const until = async (fn: () => boolean, ms = 4000) => { for (let t = 0; t < ms && !fn(); t += 50) await new Promise((r) => setTimeout(r, 50)); return fn(); };
const show = (root: HTMLElement) => root.scrollIntoView({ block: 'center' });

export default [
  {
    name: 'TextReveal · new slot text in place',
    template: `<TextReveal as="h2" class="hl-title" :class="{ big }" :stagger="0.01" :duration="0.3">{{ text }}</TextReveal>
      <button type="button" class="next" @click="text = 'Back by sunset'; big = true">next</button>`,
    setup: () => ({ text: ref('Bikes for every trip'), big: ref(false) }),
    async check(root, t) {
      const h = t.$('h2.hl-title')!;
      if (!(await until(() => h.querySelectorAll('.gk-word .gk-ch').length > 10))) return 'not split into .gk-word .gk-ch like title()';
      if (h.getAttribute('aria-label') !== 'Bikes for every trip') return 'aria-label missing';
      await t.click('.next'); await t.tick(); await t.sleep(80);
      if (t.$('h2.hl-title') !== h) return 'remounted';
      if (!h.classList.contains('big')) return 'class not updated';
      if (h.getAttribute('aria-label') !== 'Back by sunset' || h.textContent !== 'Back by sunset') return 'new text not shown: ' + h.textContent;
    },
  },
  {
    name: 'TextReveal · text prop',
    template: `<TextReveal text="Open every day" />`,
    async check(root, t) {
      const s = t.$('span')!;
      if (!(await until(() => s.querySelectorAll('.gk-ch').length === 12))) return 'text prop not split: ' + s.innerHTML.slice(0, 80);
    },
  },
  {
    name: 'Typewriter · phrases + set',
    template: `<p>We rent <Typewriter ref="tw" :phrases="list" :speed="0.01" :delay="0" :hold="0.2" :erase-speed="0.01" @phrase="(i, x) => log('phrase', i, x)" /></p>
      <button type="button" class="swap" @click="list = ['e-bikes', 'helmets']">swap</button>
      <button type="button" class="pause" @click="log('paused', tw.pause().phrase)">pause</button>`,
    setup: () => ({ list: ref(['scooters', 'city bikes']), tw: ref<any>(null) }),
    async check(root, t) {
      show(root);
      const el = t.$('.gk-tw')!;
      if (!el.classList.contains('gk-tw--bar') || !t.$('.gk-tw > .gk-tw__sr') || !t.$('.gk-tw__vis[aria-hidden="true"] .gk-tw__caret')) return 'markup differs from typewriter()';
      if (!/scooters/.test(t.$('.gk-tw__sr')!.textContent!) || !/city bikes/.test(t.$('.gk-tw__sr')!.textContent!)) return 'screen-reader list missing';
      if (!(await until(() => t.$('.gk-tw__text')!.textContent === 'scooters'))) return 'first phrase not typed: ' + t.$('.gk-tw__text')!.textContent;
      if (!t.logged.some((e) => e[0] === 'phrase' && e[2] === 'scooters')) return 'onPhrase not called';
      await t.click('.swap'); await t.tick();
      if (t.$('.gk-tw') !== el) return 'remounted';
      if (!/e-bikes/.test(t.$('.gk-tw__sr')!.textContent!)) return 'new phrases not set';
      if (!(await until(() => t.$('.gk-tw__text')!.textContent === 'e-bikes'))) return 'new phrase not typed: ' + t.$('.gk-tw__text')!.textContent;
      await t.click('.pause');
      if (!t.logged.some((e) => e[0] === 'paused' && typeof e[1] === 'number')) return 'ref.pause() / ref.phrase did not work';
      if (!(t.state.tw.value?.el instanceof HTMLElement)) return 'ref.el';
    },
  },
  {
    name: 'Typewriter · slot text, no caret',
    template: `<Typewriter as="p" :loop="false" :caret="false" :speed="0.01" :delay="0">{{ msg }}</Typewriter>
      <button type="button" class="change" @click="msg = 'See you Friday'">change</button>`,
    setup: () => ({ msg: ref('Booked for Friday!') }),
    async check(root, t) {
      show(root);
      const p = t.$('p.gk-tw.gk-tw--none');
      if (!p) return ':caret="false" should give tw--none';
      if (!(await until(() => t.$('.gk-tw__text')?.textContent === 'Booked for Friday!'))) return 'slot text not typed';
      await t.click('.change'); await t.tick();
      if (t.$('p.gk-tw') !== p) return 'remounted';
      if (!(await until(() => t.$('.gk-tw__text')?.textContent === 'See you Friday'))) return 'new slot text not typed: ' + t.$('.gk-tw__text')?.textContent;
    },
  },
  {
    name: 'Rotator · index, words, ref',
    template: `<h3>Rent a <Rotator ref="r" :words="words" :index="i" :auto="false" pill effect="slide" :duration="0.2" @change="(n, w) => log(n, w)" /> by the hour</h3>
      <button type="button" class="go2" @click="i = 2">2</button>
      <button type="button" class="next" @click="r.next()">next</button>
      <button type="button" class="swap" @click="words = ['kayak', 'tandem']; i = 0">swap</button>`,
    setup: () => ({ words: ref(['scooter', 'city bike', 'e-bike']), i: ref(0), r: ref<any>(null) }),
    async check(root, t) {
      show(root);
      const el = t.$('.gk-rot')!;
      if (!el.classList.contains('gk-rot--pill') || !t.$('.gk-rot > .gk-rot__sr') || !t.$('.gk-rot__box[aria-hidden="true"] .gk-rot__w')) return 'markup differs from rotator()';
      await t.click('.go2'); await t.tick(); await t.sleep(400);
      if (t.$$('.gk-rot__w').at(-1)!.textContent !== 'e-bike') return 'index did not show the word';
      if (!t.logged.some((e) => e[0] === 2 && e[1] === 'e-bike')) return 'onChange(2, word) not called';
      await t.click('.next'); await t.sleep(400);
      if (t.$$('.gk-rot__w').at(-1)!.textContent !== 'scooter') return 'ref.next() did not work';
      await t.click('.swap'); await t.tick(); await t.sleep(400);
      if (t.$('.gk-rot') !== el) return 'remounted';
      if (t.$$('.gk-rot__w').at(-1)!.textContent !== 'kayak' || !/tandem/.test(t.$('.gk-rot__sr')!.textContent!)) return 'new words not set';
    },
  },
  {
    name: 'Shine · look changes',
    template: `<Shine as="h2" :look="look" trigger="hover" :angle="100" class="mine">Fresh roast, every morning</Shine>
      <button type="button" class="ink" @click="look = 'ink'">ink</button>`,
    setup: () => ({ look: ref('gradient') }),
    async check(root, t) {
      const h = t.$('h2.gk-shine.mine')!;
      if (!h || !h.classList.contains('gk-shine--gradient') || h.style.getPropertyValue('--gk-shine-angle') !== '100deg') return 'shine() not applied';
      await t.click('.ink'); await t.tick(); await t.sleep(50);
      if (t.$('h2') !== h || !h.classList.contains('gk-shine--ink') || h.classList.contains('gk-shine--gradient') || !h.classList.contains('gk-shine') || !h.classList.contains('mine')) return 'look did not change: ' + h.className;
    },
  },
  {
    name: 'Highlighter · manual + new slot text',
    template: `<Highlighter trigger="manual" :active="on" tone="amber" :duration="0.2">Helmets are <mark>{{ what }}</mark> and locks <mark>cost nothing</mark>.</Highlighter>
      <button type="button" class="draw" @click="on = true">draw</button><button type="button" class="change" @click="what = 'always free'">change</button>`,
    setup: () => ({ on: ref(false), what: ref('free with every rental') }),
    async check(root, t) {
      const marks = t.$$('p mark');
      if (marks.length !== 2 || !marks.every((m) => m.classList.contains('gk-hl') && m.classList.contains('gk-hl--amber') && m.classList.contains('gk-hl--marker'))) return 'marks not styled like highlighter()';
      if (!reduced() && marks[0].style.getPropertyValue('--gk-hl-p') !== '0') return 'manual should wait: ' + marks[0].style.getPropertyValue('--gk-hl-p');
      await t.click('.draw'); await t.tick();
      if (!(await until(() => marks[1].style.getPropertyValue('--gk-hl-p') === '100'))) return 'active did not draw';
      await t.click('.change'); await t.tick();
      const m2 = t.$$('p mark');
      if (m2[0].textContent !== 'always free') return 'new text not shown';
      if (!m2.every((m) => m.classList.contains('gk-hl--amber'))) return 'marks lost their style after a new text';
      if (!(await until(() => m2[0].style.getPropertyValue('--gk-hl-p') === '100'))) return 'new text not drawn again (active stays true)';
    },
  },
  {
    name: 'ScrollReveal · self and items',
    template: `<ScrollReveal :class="cls" effect="fade" :duration="0.2" @enter="(el) => log('enter', el.className)">
        <h4>Pick a bike</h4><p>Any bike in the shop, any day.</p>
      </ScrollReveal>
      <ScrollReveal items=":scope > article" effect="rise" :duration="0.2" :stagger="0.02">
        <article v-for="i in n" :key="i" class="step">Step {{ i }}</article>
      </ScrollReveal>
      <button type="button" class="more" @click="n++">more</button>
      <button type="button" class="cls" @click="cls = 'gk-steps gk-steps--wide'">cls</button>`,
    setup: () => ({ n: ref(2), cls: ref('gk-steps') }),
    async check(root, t) {
      show(root);
      const block = t.$('.gk-steps')!;
      if (!block.hasAttribute('data-reveal')) return 'data-reveal missing (server HTML would flash)';
      if (!(await until(() => block.classList.contains('gk-is-shown')))) return 'block not revealed';
      if (!t.logged.some((e) => e[0] === 'enter')) return 'onEnter not called';
      await t.click('.cls'); await t.tick();
      if (!block.classList.contains('gk-steps--wide') || !block.classList.contains('gk-is-armed')) return 'class change lost the motion classes: ' + block.className;
      if (!(await until(() => t.$$('.step').every((s) => s.classList.contains('gk-is-shown'))))) return 'items not revealed';
      await t.click('.more'); await t.tick();
      if (!(await until(() => t.$$('.step').length === 3 && t.$$('.step')[2].classList.contains('gk-is-armed')))) return 'new item not armed';
    },
  },
  {
    name: 'ScrollReveal · words, new text',
    template: `<ScrollReveal as="p" words effect="blur" :word-stagger="0.01" :duration="0.2" class="split">{{ text }} <a href="#x" @click.prevent="log('link')">map</a></ScrollReveal>
      <button type="button" class="change" @click="text = 'The river path is yours until sunset'">change</button>`,
    setup: () => ({ text: ref('Slow mornings and a bike at the door') }),
    async check(root, t) {
      show(root);
      if (!(await until(() => t.$$('p.split .gk-reveal__w').length >= 8))) return 'words not split';
      await t.click('p.split a');
      if (!t.logged.some((e) => e[0] === 'link')) return 'Vue @click inside the split text lost';
      const p = t.$('p.split');
      await t.click('.change'); await t.tick();
      if (!(await until(() => /river path/.test(t.$('p.split')!.textContent!) && t.$$('p.split .gk-reveal__w').some((w) => w.textContent === 'river')))) return 'new text not shown split: ' + t.$('p.split')!.textContent;
      if (t.$$('p.split').length !== 1 || t.$('p.split') !== p) return 'element replaced or left behind';
      if (/Slow/.test(t.$('p.split')!.textContent!)) return 'old text left: ' + t.$('p.split')!.textContent;
      await t.click('p.split a');
      if (t.logged.filter((e) => e[0] === 'link').length !== 2) return 'link lost after a new text';
    },
  },
  {
    name: 'BlurIn · new text',
    template: `<BlurIn class="blur" :stagger="0.01" :duration="0.2">{{ text }}</BlurIn><button type="button" class="change" @click="text = 'Open every day'">change</button>`,
    setup: () => ({ text: ref('Fresh coffee by the river') }),
    async check(root, t) {
      if (t.$$('p.blur .gk-reveal__w').length !== 5) return 'words not split like blurIn()';
      if (t.$('p.blur')!.hasAttribute('data-reveal')) return 'still hidden';
      await t.click('.change'); await t.tick(); await t.sleep(50);
      const w = t.$$('p.blur .gk-reveal__w').map((x) => x.textContent).join(' ');
      if (w !== 'Open every day') return 'new text not split: ' + w;
      if (t.$('p.blur .gk-reveal__sr')!.textContent !== 'Open every day') return 'screen-reader text: ' + t.$('p.blur .gk-reveal__sr')!.textContent;
    },
  },
  {
    name: 'ScrollProgress',
    template: `<ScrollProgress class="bar" @change="(p) => log(p)" />`,
    check(root, t) {
      const bar = t.$('.gk-scroll-progress.bar')!;
      if (bar.getAttribute('aria-hidden') !== 'true' || bar.style.getPropertyValue('--gk-progress') === '') return '--gk-progress not set';
      if (typeof t.logged[0]?.[0] !== 'number') return 'onChange not called';
    },
  },
  {
    name: 'ScrollProgress · root box',
    template: `<div ref="box" class="box" style="height: 80px; overflow: auto"><div style="height: 400px">long</div></div><ScrollProgress :root="box" class="bar" />`,
    setup: () => ({ box: ref<HTMLElement | null>(null) }),
    async check(root, t) {
      await t.tick();
      const box = t.$('.box')!, bar = t.$('.bar')!;
      box.scrollTop = 160; box.dispatchEvent(new Event('scroll')); await t.sleep(80);
      const p = +bar.style.getPropertyValue('--gk-progress');
      if (!(p > 0.4 && p < 0.6)) return 'did not follow the box: ' + p;
    },
  },
  {
    name: 'Odometer · value rolls in place',
    template: `<Odometer class="price" :value="v" :format="{ style: 'currency', currency: 'THB', minimumFractionDigits: 0, maximumFractionDigits: 0 }" locale="th-TH" :duration="0.2" :stagger="0.01" />
      <button type="button" class="cheaper" @click="v = 1990">cheaper</button>`,
    setup: () => ({ v: ref(2490) }),
    async check(root, t) {
      const el = t.$('.price')!;
      if (!el.classList.contains('gk-odo') || t.$$('.gk-odo__vis .gk-odo__col').length !== 4) return 'not drawn like odometer(): ' + el.innerHTML.slice(0, 80);
      const sr = () => t.$('.gk-odo__sr')!.textContent!.replace(/\s/g, '');
      if (!/2,490/.test(sr())) return 'screen-reader text: ' + sr();
      await t.click('.cheaper'); await t.tick(); await t.sleep(500);
      if (t.$('.price') !== el) return 'remounted';
      if (!/1,990/.test(sr())) return 'value not updated: ' + sr();
    },
  },
  {
    name: 'CountUp · counts and ticks',
    template: `<CountUp class="kpi-n" :value="v" prefix="฿" :duration="0.2" tick /><button type="button" class="up" @click="v = 1500">up</button>`,
    setup: () => ({ v: ref(1284) }),
    async check(root, t) {
      const el = t.$('.kpi-n')!;
      if (!(await until(() => el.textContent === '฿1,284'))) return 'did not count to ฿1,284: ' + el.textContent;
      await t.click('.up'); await t.tick();
      if (t.$('.kpi-n') !== el) return 'remounted';
      if (!el.classList.contains('gk-tick-up')) return 'tick not applied';
      if (!(await until(() => el.textContent === '฿1,500'))) return 'did not count to the new value: ' + el.textContent;
    },
  },
  {
    name: 'CountUp · format',
    template: `<CountUp :value="4.8" :decimals="1" suffix=" / 5" :from="4.8" />`,
    check: (root) => (root.textContent === '4.8 / 5' ? '' : 'wrong text: ' + root.textContent),
  },
] satisfies Fixture[];
