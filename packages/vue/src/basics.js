/* Markup pieces from @gecko-ui-kit/components as Vue components: they draw the same HTML as the
   vanilla builders (btn(), tag(), card()…), so the same CSS styles them. Progress bits (Meter, Ring, Steps,
   Bars) animate with the motion helpers from @gecko-ui-kit/motion when they appear and when the value changes. */
import { defineComponent, ref, computed, watch, onMounted, onUpdated, onBeforeUnmount, withDirectives, vModelText, normalizeClass } from 'vue';
import * as M from '@gecko-ui-kit/motion';
import * as C from '@gecko-ui-kit/components';
import { iconSprite } from '@gecko-ui-kit/icons';
import { h, B, ANY, iconNode, useMotion, useModel, modelProps, slotOr, hasContent } from './core.js';

const has = (x) => x != null && x !== false && x !== '';

/* ---------------- spinner ---------------- */
const SPIN_TONES = ['accent', 'ink', 'muted', 'good', 'warn', 'bad', 'current'];
/**
 * <Spinner :size="28" tone="accent" label="Loading bookings…" stack />
 * Same markup as spinner({ size, tone, speed, track, label, stack, words, decorative }): an orbit loader.
 */
export const Spinner = defineComponent({
  name: 'Spinner',
  props: { size: ANY, tone: { type: String, default: 'accent' }, speed: { type: [Number, String], default: 1 }, track: { type: Boolean, default: true }, label: ANY, stack: B, words: ANY, decorative: B },
  setup(props) {
    // reduceMotion(true) forced from code: the CSS media query covers the OS setting, this covers the rest (after mount, so the server HTML matches)
    const still = ref(false);
    onMounted(() => { if (M.RM()) still.value = true; });
    return () => {
      const t = SPIN_TONES.includes(props.tone) ? props.tone : 'accent';
      const st = {};
      if (has(props.size)) st.fontSize = typeof props.size === 'number' ? props.size + 'px' : props.size;
      if (+props.speed && +props.speed !== 1) st['--gk-orb-speed'] = +props.speed + 's';
      const text = has(props.label) ? h('span', { class: 'gk-orb__label' }, props.label)
        : props.decorative ? null : h('span', { class: 'gk-orb__sr' }, props.words?.loading ?? 'Loading…');
      return h('span', {
        ...(props.decorative ? { 'aria-hidden': 'true' } : { role: 'status' }), style: st,
        class: ['gk-orb', 'gk-orb--' + t, props.track === false && 'gk-orb--bare', props.stack && has(props.label) && 'gk-orb--stack', still.value && 'gk-orb--still'],
      }, [h('span', { class: 'gk-orb__dial', 'aria-hidden': 'true' }, [h('span', { class: 'gk-orb__spin' })]), text]);
    };
  },
});

/* ---------------- buttons ---------------- */
/**
 * <Button variant="primary" size="sm" icon="check" @click="save">Save</Button>
 * Same as btn('Save', { variant, size, icon, iconRight, block, magnetic }). Any other attribute goes on the <button>.
 * busy: locks the button (disabled + aria-busy), swaps the icon for a spinner and the label for busyText.
 */
export const Button = defineComponent({
  name: 'Button',
  props: { variant: String, size: String, icon: ANY, iconRight: ANY, block: B, magnetic: B, busy: B, busyText: String, type: { type: String, default: 'button' }, disabled: B },
  setup(props, { slots }) {
    const el = useMotion((n) => (props.magnetic ? M.magnetic(n) : undefined), () => !!props.magnetic);
    return () => {
      const busy = !!props.busy;
      const label = busy && has(props.busyText) ? props.busyText : slots.default?.();
      const spin = busy ? h(Spinner, { size: '1.15em', tone: 'current', decorative: true }) : null;
      return h('button', {
        ref: el, type: props.type, disabled: props.disabled || busy || undefined, 'aria-busy': busy ? 'true' : undefined,
        class: ['gk-btn', props.variant && 'gk-btn--' + props.variant, props.size && 'gk-btn--' + props.size, props.block && 'gk-btn--block', props.magnetic && 'gk-magnetic'],
      }, [
        busy ? (props.icon || !props.iconRight ? spin : null) : iconNode(props.icon),
        label != null && label !== false ? h('span', null, label) : null,
        busy && !props.icon && props.iconRight ? spin : iconNode(props.iconRight),
      ]);
    };
  },
});

/**
 * <IconButton icon="bell" label="Notifications" size="sm" @click="openInbox" />
 * <IconButton icon="heart" label="Favourite bike" v-model:pressed="fav" />   (or default-pressed)
 * Same as iconBtn(icon, label, { size }). With v-model:pressed (or default-pressed) it is an on/off button
 * (aria-pressed, pops when pressed): @change(pressed, event). Slot content goes after the icon.
 */
export const IconButton = defineComponent({
  name: 'IconButton',
  props: { icon: ANY, label: String, size: String, pressed: B, defaultPressed: B, 'onUpdate:pressed': Function, onChange: Function, onClick: Function, type: { type: String, default: 'button' } },
  setup(props, { slots }) {
    const [on, set] = useModel(props, { prop: 'pressed', def: 'defaultPressed', initial: false });
    const toggle = () => props.pressed !== undefined || props.defaultPressed !== undefined;
    return () => h('button', {
      type: props.type, 'aria-label': props.label, 'aria-pressed': toggle() ? String(!!on.value) : undefined,
      class: ['gk-iconbtn', props.size && 'gk-iconbtn--' + props.size],
      onClick: (e) => {
        props.onClick?.(e);
        if (!toggle() || e.defaultPrevented) return;
        M.pop(e.currentTarget); set(!on.value, e);
      },
    }, [iconNode(props.icon), slots.default?.()]);
  },
});

/* ---------------- labels ---------------- */
/** <Tag tone="good">Paid</Tag> — same as tag('Paid', 'good', dot). tone: good | warn | bad | accent | plain */
export const Tag = defineComponent({
  name: 'Tag',
  props: { tone: { type: String, default: 'plain' }, dot: { type: Boolean, default: true }, icon: ANY },
  setup(props, { slots }) {
    return () => h('span', { class: ['gk-tag', 'gk-tag--' + (props.tone || 'plain')] },
      [props.dot && !props.icon ? h('i') : null, iconNode(props.icon), slots.default?.()]);
  },
});

/** <Badge tone="accent">3</Badge> — same as badge(3, 'accent'). */
export const Badge = defineComponent({
  name: 'Badge',
  props: { tone: String },
  setup(props, { slots }) {
    return () => h('span', { class: ['gk-badge', props.tone && 'gk-badge--' + props.tone] }, slots.default?.());
  },
});

/* ---------------- people ---------------- */
/**
 * <Avatar name="Pim Wong" tone="teal" size="sm" online />
 * Same as av({ name, ini, tone }, size, online). No name and no ini: an empty "open slot" circle with a plus.
 */
export const Avatar = defineComponent({
  name: 'Avatar',
  props: { name: String, ini: String, tone: String, size: String, online: B },
  setup(props) {
    return () => {
      if (!has(props.name) && !has(props.ini)) return h('span', { class: ['gk-av', 'gk-av--open', props.size && 'gk-av--' + props.size] }, [iconNode('plus')]);
      return h('span', { title: props.name, class: ['gk-av', 'gk-av--' + (props.tone || 'indigo'), props.size && 'gk-av--' + props.size] },
        [props.ini ?? C.initials(props.name || ''), props.online ? h('i', { class: 'gk-av__on' }) : null]);
    };
  },
});

/** <AvatarGroup :people="team" :max="4" /> — same as avs(people, max): small overlapping avatars, then "+N". */
export const AvatarGroup = defineComponent({
  name: 'AvatarGroup',
  props: { people: { type: Array, default: () => [] }, max: { type: Number, default: 4 } },
  setup(props) {
    return () => {
      const { people, max } = props;
      return h('span', { class: 'gk-avs' }, [
        ...people.slice(0, max).map((p, i) => h(Avatar, { key: p.id ?? p.name ?? i, name: p.name, ini: p.ini, tone: p.tone, size: 'sm' })),
        people.length > max ? h('span', { class: 'gk-av gk-av--sm gk-av--more' }, '+' + (people.length - max)) : null,
      ]);
    };
  },
});

/** <Cell name="Pim Wong" tone="teal" sub="Mechanic" online /> — same as cell(person, sub): avatar + name + small line (or a #sub slot). */
export const Cell = defineComponent({
  name: 'Cell',
  props: { name: String, ini: String, tone: String, sub: ANY, online: B },
  setup(props, { slots }) {
    return () => h('span', { class: 'gk-cell' }, [
      h(Avatar, { name: props.name, ini: props.ini, tone: props.tone, online: props.online }),
      h('span', { class: 'gk-cell__text' }, [h('b', null, props.name ?? ''), slots.sub || props.sub != null ? h('small', null, slotOr(slots.sub, props.sub)) : null]),
    ]);
  },
});

/* ---------------- cards ---------------- */
const headParts = (props, slots) => [
  h('div', { class: 'gk-chead__text' }, [h('h2', null, slotOr(slots.title, props.title)), slots.sub || has(props.sub) ? h('p', null, slotOr(slots.sub, props.sub)) : null]),
  slots.right || has(props.right) ? h('div', { class: 'gk-chead__right' }, slotOr(slots.right, props.right)) : null,
];
/**
 * <CardHead title="Today" sub="12 bookings"><template #right><Button size="sm">See all</Button></template></CardHead>
 * Same as chead(title, sub, right). title / sub / right: text props or #title / #sub / #right slots.
 */
export const CardHead = defineComponent({
  name: 'CardHead',
  props: { title: ANY, sub: ANY, right: ANY },
  setup(props, { slots }) {
    return () => h('div', { class: 'gk-chead' }, headParts(props, slots));
  },
});

/**
 * <Card title="Today" sub="12 bookings" lift flush>…body…<template #right>…</template></Card>
 * Same as card({ title, sub, right, body, flush, lift }): a <section class="gk-card">; the head shows when there is a
 * title (prop or #title slot). The default slot is the body.
 */
export const Card = defineComponent({
  name: 'Card',
  props: { title: ANY, sub: ANY, right: ANY, flush: B, lift: B },
  setup(props, { slots }) {
    const el = useMotion((n) => (props.lift ? M.lift(n) : undefined), () => !!props.lift);
    return () => h('section', { ref: el, 'data-lift': props.lift ? '' : undefined, class: ['gk-card', props.flush && 'gk-card--flush'] }, [
      slots.title || has(props.title) ? h('div', { class: 'gk-chead' }, headParts(props, slots)) : null,
      slots.default?.(),
    ]);
  },
});

/** <Kpi label="Revenue" value="฿48,250" sub="This month" tone="good" /> — same as kpi(label, value, sub, cls). Each text also has a slot (#label, #value, #sub). */
export const Kpi = defineComponent({
  name: 'Kpi',
  props: { label: ANY, value: ANY, sub: ANY, tone: String },
  setup(props, { slots }) {
    return () => h('div', { class: ['gk-kpi', props.tone && 'gk-kpi--' + props.tone] }, [
      h('small', null, slotOr(slots.label, props.label)), h('b', null, slotOr(slots.value, props.value)),
      slots.sub || has(props.sub) ? h('span', { class: 'gk-kpi__sub' }, slotOr(slots.sub, props.sub)) : null,
    ]);
  },
});

/**
 * <Empty icon="inbox" title="No bookings yet" body="New ones show up here."><template #action><Button>New booking</Button></template></Empty>
 * Same as empty(icon, title, body, action). title / body: text props or slots; #action: a button under the text;
 * the default slot goes last.
 */
export const Empty = defineComponent({
  name: 'Empty',
  props: { icon: { type: null, default: 'inbox' }, title: ANY, body: ANY, action: ANY },
  setup(props, { slots }) {
    return () => h('div', { class: 'gk-empty' }, [
      h('span', { class: 'gk-empty__icon' }, [iconNode(props.icon)]), h('b', null, slotOr(slots.title, props.title)),
      slots.body || has(props.body) ? h('p', null, slotOr(slots.body, props.body)) : null,
      slotOr(slots.action, props.action ?? null), slots.default?.(),
    ]);
  },
});

/* ---------------- table ---------------- */
/**
 * A table styled by .gk-table, inside .gk-table-wrap (scrolls sideways on small screens).
 * Data:     <Table :columns="[{ key: 'bike', title: 'Bike' }, { key: 'days', title: 'Days', align: 'right' }]" :rows="bookings" row-key="id" />
 *           cells: #cell-<key>="{ row, column, value, index }" for one column, #cell="{ … }" for any column (when it
 *           renders nothing the plain value shows); heads: #head-<key> / #head="{ column }"; #foot: <tr>s for a <tfoot>.
 * Your own: <Table><thead>…</thead><tbody>…</tbody></Table>
 * slide-rows: rows slide in when they first appear (also rows added later). Attributes go on the <table>.
 */
export const Table = defineComponent({
  name: 'Table',
  inheritAttrs: false,
  props: { columns: Array, rows: Array, rowKey: { type: [String, Function], default: 'id' }, wrap: { type: Boolean, default: true }, slideRows: B },
  setup(props, { slots, attrs }) {
    const el = ref(null);
    let seen = null, tweens = [];
    const slide = () => {
      if (!props.slideRows || !el.value) return;
      seen ||= new WeakSet();
      const fresh = [...el.value.querySelectorAll('tbody > tr')].filter((r) => !seen.has(r));
      fresh.forEach((r) => seen.add(r));
      if (fresh.length) tweens = [...tweens.filter((t) => t.isActive()), M.slide(fresh, { y: 10, stagger: 0.04 })];
    };
    onMounted(slide);
    onUpdated(slide);
    onBeforeUnmount(() => { tweens.forEach((t) => t.progress(1).kill()); tweens = []; seen = null; });
    const key = (r, i) => (typeof props.rowKey === 'function' ? props.rowKey(r, i) : r?.[props.rowKey] ?? i);
    const cls = (c) => { const k = normalizeClass([c.align === 'right' && 'gk-r', c.class]); return k ? { key: c.key, class: k } : { key: c.key }; };
    const fill = (slot, args, fallback) => { if (slot) { const out = slot(args); if (hasContent(out)) return out; } return fallback(); };
    return () => {
      const cols = props.columns;
      const body = cols ? [
        h('thead', null, [h('tr', null, cols.map((c) => h('th', cls(c), fill(slots['head-' + c.key] || slots.head, { column: c }, () => c.title ?? c.key))))]),
        h('tbody', null, (props.rows || []).map((r, i) => h('tr', { key: key(r, i) }, cols.map((c) => h('td', cls(c),
          fill(slots['cell-' + c.key] || slots.cell, { row: r, column: c, value: r?.[c.key], index: i }, () => (c.render ? c.render(r, i) : r?.[c.key]))))))),
        slots.foot ? h('tfoot', null, slots.foot()) : null,
      ] : slots.default?.();
      const table = h('table', { ...attrs, ref: el, class: ['gk-table', attrs.class] }, body);
      return props.wrap ? h('div', { class: 'gk-table-wrap' }, [table]) : table;
    };
  },
});

/* ---------------- progress ---------------- */
const clamp01 = (f) => Math.max(0, Math.min(1, +f || 0));
/* Elements GSAP animates keep the SAME style object on every render: Vue re-applies every key of a new style
   object, which would put the bar back to its start. */
const ZERO_X = { transform: 'scaleX(0)' };

/** <Meter :value="0.7" tone="good" /> — same as meter(0.7, 'good'): fills from 0 when it appears, glides when value changes. */
export const Meter = defineComponent({
  name: 'Meter',
  props: { value: { type: [Number, String], default: 0 }, tone: String, delay: { type: Number, default: 0.15 } },
  setup(props) {
    const bar = ref(null);
    const f = computed(() => clamp01(props.value));
    let tw = null, first = true;
    const done = () => { tw?.progress(1); tw?.kill(); tw = null; };
    onMounted(() => {
      watch(f, (v) => {
        done();
        tw = first ? M.meter(bar.value, v, props.delay)
          : M.g.to(bar.value, { scaleX: v, duration: M.D(0.75), ease: 'expo.out', transformOrigin: '0 50%', overwrite: 'auto' });
        first = false;
      }, { immediate: true, flush: 'post' });
    });
    onBeforeUnmount(done);
    return () => h('span', { class: ['gk-meter', props.tone && 'gk-is-' + props.tone] }, [h('i', { ref: bar, 'data-f': f.value, style: ZERO_X })]);
  },
});

/**
 * <Ring :value="0.72" :size="56" :stroke="6" label="72%" /> — same as ring(0.72, 56, 6, label):
 * the circle sweeps on from 0, and from the last value when value changes. #label slot for richer content.
 */
export const Ring = defineComponent({
  name: 'Ring',
  props: { value: { type: [Number, String], default: 0 }, size: { type: Number, default: 56 }, stroke: { type: Number, default: 6 }, label: ANY },
  setup(props, { slots }) {
    const fg = ref(null);
    const f = computed(() => clamp01(props.value));
    const len = computed(() => 2 * Math.PI * ((props.size - props.stroke) / 2));
    let tw = null, prev = null;
    const done = () => { tw?.progress(1); tw?.kill(); tw = null; };
    onMounted(() => {
      watch([f, len], ([v]) => {
        done();
        const from = prev ?? 0, first = prev === null; prev = v;
        tw = M.ring(fg.value, v, { from, delay: first ? 0.2 : 0 });
      }, { immediate: true, flush: 'post' });
    });
    onBeforeUnmount(done);
    return () => {
      const { size, stroke } = props, r = (size - stroke) / 2, c = size / 2, l = len.value;
      return h('span', { class: 'gk-ring', style: { width: size + 'px', height: size + 'px' } }, [
        h('svg', { viewBox: `0 0 ${size} ${size}` }, [
          h('circle', { cx: c, cy: c, r, 'stroke-width': stroke, class: 'gk-ring__bg' }),
          h('circle', { ref: fg, cx: c, cy: c, r, 'stroke-width': stroke, class: 'gk-ring__fg', 'data-len': l, 'data-f': f.value, 'stroke-dasharray': l, 'stroke-dashoffset': l }),
        ]),
        h('b', null, slotOr(slots.label, props.label)),
      ]);
    };
  },
});

/**
 * <Steps :labels="['Bike', 'Dates', 'Pay']" :now="1" /> — same as steps(labels, now): done steps get a tick,
 * the bars fill up to `now`, and the new dot pops when now changes. #label="{ label, index }" draws a label yourself.
 */
export const Steps = defineComponent({
  name: 'Steps',
  props: { labels: { type: Array, default: () => [] }, now: { type: Number, default: 0 } },
  setup(props, { slots }) {
    const el = ref(null);
    let prev = null, parts = [];
    const done = () => { M.g.getTweensOf(parts).forEach((t) => t.progress(1).kill()); parts = []; };
    onMounted(() => {
      watch([() => props.now, () => props.labels.length], ([now]) => {
        done();
        const p = prev === null ? now : prev; prev = now;
        M.steps(el.value, now, p);
        parts = [...el.value.querySelectorAll('.gk-steps__fill, .gk-steps__dot')];
      }, { immediate: true, flush: 'post' });
    });
    onBeforeUnmount(done);
    return () => {
      const { labels, now } = props;
      return h('ol', { ref: el, class: 'gk-steps' }, labels.map((l, i) => h('li', { key: i, ...(i < now ? { class: 'gk-is-done' } : i === now ? { class: 'gk-is-now', 'aria-current': 'step' } : null) }, [
        h('span', { class: 'gk-steps__dot' }, [iconNode('check')]),
        i < labels.length - 1 ? h('span', { class: 'gk-steps__bar' }, [h('i', { class: 'gk-steps__fill', style: ZERO_X })]) : null,
        h('small', null, slotOr(slots.label, l, { label: l, index: i })),
      ])));
    };
  },
});

/* Bars has no stylesheet of its own in the library yet, so its look is written inline (same look as the
   playground's "Bars, meter & ring" chart). The class names are there for your own CSS. The bar colour comes in
   through --gk-bar-c on its column, so the bar itself keeps one style object (see ZERO_X). */
const BAR_S = {
  root: { display: 'flex', gap: '8px', width: '100%' },
  col: { flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '6px' },
  track: { position: 'relative', flex: 1, width: '100%' },
  bar: { position: 'absolute', inset: 0, borderRadius: '7px 7px 3px 3px', transform: 'scaleY(0)', transformOrigin: '50% 100%', transition: 'background .4s', background: 'var(--gk-bar-c)' },
  v: { position: 'absolute', left: 0, right: 0, paddingBottom: '4px', textAlign: 'center', fontSize: '11px', fontWeight: 'var(--gk-w-bold)', color: 'var(--gk-ink-2)', fontVariantNumeric: 'tabular-nums', transition: 'bottom .75s var(--gk-ease-in-out, ease)' },
  label: { color: 'var(--gk-muted)', fontSize: '11px', fontWeight: 'var(--gk-w-semibold)', maxWidth: '100%', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' },
};
/**
 * <Bars :values="[12, 30, 22]" :labels="['Mon', 'Tue', 'Wed']" :max="40" show-values />
 * A small column chart on bars(els, values, max): the bars grow up from the baseline, then morph when values change.
 */
export const Bars = defineComponent({
  name: 'Bars',
  props: { values: { type: Array, default: () => [] }, max: Number, labels: Array, showValues: B, format: { type: Function, default: (v) => v }, highlightTop: { type: Boolean, default: true }, height: { type: [Number, String], default: 210 }, label: String },
  setup(props) {
    const el = ref(null);
    const top = computed(() => Math.max(0, ...props.values.map((v) => +v || 0)));
    const m = computed(() => props.max ?? (top.value || 1));
    let first = true, bars = [];
    const done = () => { M.g.getTweensOf(bars).forEach((t) => t.progress(1).kill()); };
    onMounted(() => {
      watch(() => props.values.join(',') + '|' + m.value, () => {
        done();
        bars = [...el.value.querySelectorAll('.gk-bars__bar')];
        M.bars(bars, props.values, m.value, { first }); first = false;
      }, { immediate: true, flush: 'post' });
    });
    onBeforeUnmount(done);
    return () => {
      const { values, labels, highlightTop, height } = props;
      return h('div', {
        ref: el, role: 'img', 'aria-label': props.label ?? values.map((v, i) => (labels?.[i] != null ? `${labels[i]}: ${v}` : v)).join(', '),
        class: 'gk-bars', style: { ...BAR_S.root, height: typeof height === 'number' ? height + 'px' : height },
      }, values.map((v, i) => {
        const isTop = highlightTop && +v === top.value && top.value > 0;
        return h('div', { key: i, class: ['gk-bars__col', isTop && 'gk-is-top'], style: { ...BAR_S.col, '--gk-bar-c': isTop || !highlightTop ? 'var(--gk-accent)' : 'color-mix(in oklab, var(--gk-accent) 35%, var(--gk-card))' } }, [
          h('span', { class: 'gk-bars__track', style: BAR_S.track }, [
            h('i', { class: 'gk-bars__bar', style: BAR_S.bar }),
            props.showValues ? h('b', { class: 'gk-bars__v', 'aria-hidden': 'true', style: { ...BAR_S.v, bottom: Math.min(100, ((+v || 0) / m.value) * 100) + '%' } }, props.format(v, i)) : null,
          ]),
          labels?.[i] != null ? h('small', { class: 'gk-bars__label', style: BAR_S.label }, labels[i]) : null,
        ]);
      }));
    };
  },
});

/* ---------------- form fields ---------------- */
/**
 * <Field label="Email" hint="We only use it for reminders."><Input v-model="email" type="email" /></Field>
 * Same as field(label, control, hint). label / hint: text props or #label / #hint slots. invalid: red border + red hint.
 */
export const Field = defineComponent({
  name: 'Field',
  props: { label: ANY, hint: ANY, invalid: B },
  setup(props, { slots }) {
    return () => h('label', { class: ['gk-field', props.invalid && 'gk-is-bad'] }, [
      h('span', null, slotOr(slots.label, props.label)), slots.default?.(),
      slots.hint || has(props.hint) ? h('small', { class: 'gk-field__hint' }, slotOr(slots.hint, props.hint)) : null,
    ]);
  },
});

/* v-model on a text box works exactly like v-model on a native one (Vue's own vModelText: updates on input, waits
   for IME composition to end, .lazy / .trim / .number). Without v-model / default-value the box is left alone. */
const textModel = (props, node, v) => {
  const bound = props.modelValue !== undefined || props.defaultValue !== undefined || !!props['onUpdate:modelValue'];
  return bound ? withDirectives(node, [[vModelText, v, undefined, props.modelModifiers || {}]]) : node;
};

/**
 * <Input v-model="email" type="email" placeholder="you@shop.com" size="sm" />
 * Same as input({ type, value, placeholder }): an <input class="gk-input">. v-model works like on a native input
 * (also .lazy / .trim / .number); every other attribute and listener (@input, @change, @blur…) goes on the <input>.
 */
export const Input = defineComponent({
  name: 'Input',
  props: { ...modelProps(), modelModifiers: Object, size: String, type: { type: String, default: 'text' } },
  setup(props) {
    const [v, set] = useModel(props, { event: null });
    return () => textModel(props, h('input', {
      type: props.type, class: ['gk-input', props.size && 'gk-input--' + props.size], 'onUpdate:modelValue': (x) => set(x),
    }), v.value);
  },
});

/**
 * <Textarea v-model="note" :rows="3" :auto-grow="6" /> — a <textarea class="gk-input">. auto-grow: the box gets taller
 * with each line, up to that many lines (true = 6), then scrolls. v-model works like on a native <textarea>.
 */
export const Textarea = defineComponent({
  name: 'Textarea',
  props: { ...modelProps(), modelModifiers: Object, autoGrow: { type: [Boolean, Number, String], default: false }, size: String },
  setup(props) {
    const [v, set] = useModel(props, { event: null });
    const el = ref(null);
    const lines = () => (props.autoGrow === true || props.autoGrow === '' ? 6 : +props.autoGrow || 0);
    let grown = false;
    const fit = () => {
      const ta = el.value; if (!ta) return;
      const n = lines();
      if (!n) { if (grown) { ta.style.height = ''; ta.style.overflowY = ''; grown = false; } return; }
      grown = true;
      const s = getComputedStyle(ta), line = parseFloat(s.lineHeight) || 20;
      const border = ta.offsetHeight - ta.clientHeight;
      const max = line * n + parseFloat(s.paddingTop) + parseFloat(s.paddingBottom) + border;
      ta.style.height = 'auto';
      const full = ta.scrollHeight + border;
      ta.style.height = Math.min(full, max) + 'px';
      ta.style.overflowY = full > max ? 'auto' : 'hidden';
    };
    onMounted(() => { watch([lines, () => v.value], fit, { immediate: true, flush: 'post' }); });
    return () => textModel(props, h('textarea', {
      ref: el, ...(lines() ? { style: NO_RESIZE } : null), onInput: fit,
      class: ['gk-input', props.size && 'gk-input--' + props.size], 'onUpdate:modelValue': (x) => set(x),
    }), v.value);
  },
});
const NO_RESIZE = { resize: 'none' };

/* ---------------- image ---------------- */
/**
 * <Img src="/bikes/cb500x.jpg" alt="Honda CB500X" :width="800" :height="600" sizes="(max-width: 640px) 100vw, 400px" priority />
 * Same markup as img({ src, alt, width, height, ratio, sizes, widths, priority, placeholder, fit, quality, loader }):
 * keeps its space, loads lazily, and with setImageLoader(loaders.cloudflare()) gets a srcset.
 */
export const Img = defineComponent({
  name: 'Img',
  props: { src: { type: String, default: '' }, alt: { type: String, default: '' }, width: ANY, height: ANY, ratio: ANY, sizes: String, widths: Array, priority: B, placeholder: String, fit: String, quality: ANY, loader: ANY },
  setup(props) {
    return () => {
      const w = +props.width || 0, hh = +props.height || 0;
      const offer = props.widths || (w ? [w, w * 2, ...C.IMG_WIDTHS.filter((x) => x > w && x < w * 2)].sort((a, b) => a - b) : undefined);
      const v = C.imgSet(props.src, { widths: offer, sizes: props.sizes || (w ? `(max-width: ${w}px) 100vw, ${w}px` : ''), quality: props.quality, ...(props.loader !== undefined ? { loader: props.loader } : null) });
      const st = {};
      if (has(props.ratio)) st.aspectRatio = String(props.ratio);
      if (has(props.fit)) st.objectFit = props.fit;
      if (has(props.placeholder)) st.background = /^(data:|https?:|\/)/.test(props.placeholder) ? `center/cover no-repeat url("${props.placeholder.replace(/["\\]/g, '')}")` : props.placeholder;
      return h('img', {
        class: 'gk-img', src: v.src, ...(v.srcset ? { srcset: v.srcset, sizes: v.sizes || undefined } : null),
        alt: props.alt, width: w || undefined, height: hh || undefined, style: Object.keys(st).length ? st : undefined,
        ...(props.priority ? { loading: 'eager', fetchpriority: 'high' } : { loading: 'lazy', decoding: 'async' }),
      });
    };
  },
});

/* ---------- icon sprite ---------- */
const SPRITE_STYLE = { position: 'absolute', width: 0, height: 0, overflow: 'hidden' };
/** The <symbol>s of iconSprite(names), without the outer <svg>. */
const spriteSymbols = (names) => { const s = iconSprite(names); return s.slice(s.indexOf('>') + 1, s.lastIndexOf('</svg>')); };
/**
 * <IconSprite :names="['search', 'pin']" /> once near the top of the page: each icon once, as a hidden <symbol>.
 * With setIconMode('sprite') from @gecko-ui-kit/icons, the icons the vanilla pieces draw point at it (<use href="#gk-i-pin"/>).
 * Leave names out for every icon.
 */
export const IconSprite = defineComponent({
  name: 'IconSprite',
  props: { names: Array },
  setup(props) {
    return () => h('svg', {
      xmlns: 'http://www.w3.org/2000/svg', 'aria-hidden': 'true', focusable: 'false', style: SPRITE_STYLE,
      innerHTML: spriteSymbols(props.names),
    });
  },
});
