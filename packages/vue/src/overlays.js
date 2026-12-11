/* Overlays from @gecko-ui-kit/overlays as Vue components. The vanilla code still opens, places, animates,
   stacks and closes them; your slot content is drawn into them with <Teleport>.
   ShareButton, ReportButton and SplitButton draw their button on the server (same HTML as the vanilla builder) and are wired
   after mount; FilterBar is a mounted piece; ReportDialog renders nothing itself (it opens reportDialog()), nor does BgTask (it opens bgTask() in a corner).

   How slot content gets in: each overlay keeps a few empty "holder" elements (display: contents) that Vue
   teleports your content into while they are still off the page. When the overlay opens, the holders are moved
   inside it, so the vanilla code can already measure and focus the real content. Vue never shares an
   element with the vanilla code, so neither one can break the other.

   Open state is `v-model:open`: closing from inside (✕, scrim, Esc, a pick) sets it to false first, then calls
   the callback (@close, @end, @open-change…).

   Esc: the first overlay that opens calls bindEscape() from @gecko-ui-kit/overlays. It installs one listener
   for the whole page (calling it again does nothing), and a single Esc press closes only the newest layer,
   even next to AppShell's or createShell()'s own keys. */
import { defineComponent, ref, shallowRef, watch, toValue, toRaw, isRef, onMounted, onUpdated, onBeforeUnmount, Teleport, useId } from 'vue';
import * as O from '@gecko-ui-kit/overlays';
import { g, RM, D } from '@gecko-ui-kit/motion';
import { esc, raw } from '@gecko-ui-kit/components';
import { icon } from '@gecko-ui-kit/icons';
import { h, B, ANY, anyProps, cx, same, snap, useClient, useModel, hasContent, enhancer, mounted, withDefault, wired, valueOr, handleProxy, toEl, outerOf } from './core.js';


/* ---------------- shared helpers ---------------- */
/** An empty element Vue teleports into while it is off the page; display: contents keeps it out of the layout. */
const holder = (tag = 'div') => { const d = document.createElement(tag); d.style.display = 'contents'; return d; };
const FOCUSABLE = '[data-autofocus], input, button, [href], select, textarea';
/** Slot content (or the text prop) teleported into a holder. */
const into = (el, nodes) => (el && nodes != null && nodes !== false && nodes !== '' ? h(Teleport, { to: el }, Array.isArray(nodes) ? nodes : [nodes]) : null);
/** The wrapper around a trigger: no box of its own, so the trigger lays out as if it were not there. */
const trigger = (wrap, name, onClick, kids) => h('span', { ref: wrap, style: { display: 'contents' }, 'data-gecko': name, onClick }, kids);
/** Only the given options that are set, as plain copies. */
const pick = (props, keys) => { const o = {}; for (const k of keys) { const v = k === 'mount' ? toEl(props[k]) : snap(props[k]); if (v !== undefined) o[k] = v; } return o; };

/* ---------------- modal and drawer ---------------- */
/* What Modal and Drawer share: the vanilla layer opens with empty parts; Vue teleports the slots (or text props) into
   holders placed in it, so app content stays Vue's. kind: 'modal' | 'drawer' (its class names). create(hooks) opens
   the vanilla layer with { onMount, onClose } added. head: the drawer's #head part. landed(el, box): last step of
   onMount (focus, the content's rise). restyle(el): first step of refresh() (things that may change while open). */
function useLayer(props, slots, { kind, create, head = false, landed, restyle }) {
  const client = useClient();
  let box = null, hasFoot = false;
  const layer = { current: null };
  const alive = ref(false);
  const titleId = useId();

  const open = () => {
    const b = box;
    O.bindEscape();
    alive.value = true;
    const l = create({
      onMount: (el) => {
        if (head) el.querySelector(`.gk-${kind}__title`).prepend(b.head);
        const h3 = el.querySelector(`.gk-${kind}__head h3`); h3.id = titleId; h3.append(b.title);
        const p = document.createElement('p'); p.append(b.sub); h3.after(p);
        el.querySelector(`.gk-${kind}__body`).append(b.body);
        const foot = el.querySelector(`.gk-${kind}__foot`); foot.textContent = ''; foot.append(b.foot);
        landed?.(el, b);
      },
      onClose: () => {
        if (layer.current === l) { layer.current = null; props['onUpdate:open']?.(false); props.onClose?.(); }
        if (!layer.current) alive.value = false;
      },
    });
    layer.current = l;
    refresh();
  };
  const close = () => { const l = layer.current; if (l) { layer.current = null; l.close(); } };
  // things that may change while it is open
  const refresh = () => {
    const el = layer.current?.el; if (!el || !box) return;
    restyle?.(el);
    el.querySelector(`.gk-${kind}__head [data-close]`)?.setAttribute('aria-label', props.words?.close ?? 'Close');
    if (!slots.title && props.title != null) { el.setAttribute('aria-label', String(props.title)); el.removeAttribute('aria-labelledby'); }
    else { el.removeAttribute('aria-label'); el.setAttribute('aria-labelledby', titleId); }
    const p = box.sub.parentElement; if (p) p.hidden = !slots.sub && (props.sub == null || props.sub === '' || props.sub === false);
    const foot = box.foot.parentElement; if (foot) foot.style.display = hasFoot ? '' : 'none';
  };

  onMounted(() => { box = { ...(head ? { head: holder('span') } : null), title: holder('span'), sub: holder('span'), body: holder(), foot: holder() }; });
  // after the render that teleported the content into the holders (flush: 'post'), so it is there to focus
  watch(() => client.value && !!props.open, (v) => (v ? open() : close()), { flush: 'post' });
  onUpdated(refresh);
  onBeforeUnmount(close);

  return () => {
    if (!client.value || !box || !(props.open || alive.value)) return null;
    const foot = slots.footer?.();
    hasFoot = hasContent(foot);   // read here (in render), used by refresh() after the patch
    return [
      ...(head ? [into(box.head, slots.head ? slots.head() : props.head)] : []),
      into(box.title, slots.title ? slots.title() : props.title),
      into(box.sub, slots.sub ? slots.sub() : props.sub),
      into(box.body, slots.default?.()),
      into(box.foot, foot),
    ];
  };
}

/**
 * <Modal v-model:open="open" title="Edit bike" sub="Honda Click" size="sm" :anchor="editBtn">
 *   …any content…
 *   <template #footer><Button variant="primary" @click="save">Save</Button></template>
 * </Modal>
 * Opens when `open` turns true (zooms out of `anchor` if given; bottom sheet on phones) and closes, animated,
 * when it turns false. Closing from inside (✕, scrim, Esc) sets v-model:open to false and calls @close.
 * title / sub: text props, or #title / #sub slots for richer content; they may change while it is open.
 * words: { close } — the ✕ button's label (default 'Close'), e.g. :words="{ close: 'ปิด' }".
 */
export const Modal = defineComponent({
  name: 'Modal',
  props: { open: B, title: ANY, sub: ANY, size: { type: String, default: '' }, anchor: ANY, words: Object, onClose: Function, 'onUpdate:open': Function },
  setup(props, { slots }) {
    return useLayer(props, slots, {
      kind: 'modal',
      create: (hooks) => O.modal({ title: '', size: props.size, anchor: toEl(props.anchor), body: '', foot: ' ', words: props.words ?? {}, ...hooks }),
      landed: (el, b) => { b.body.querySelector(FOCUSABLE)?.focus({ preventScroll: true }); },
      restyle: (el) => { el.className = `gk-modal ${props.size ? 'gk-modal--' + props.size : ''}`; },
    });
  },
});

/**
 * <Reader v-model:open="open" title="Privacy policy" sub="Updated 1 December 2026" progress>
 *   <div class="gk-prose">…the document…</div>
 *   <template #footer><a href="/privacy">Open as a full page</a><Button @click="open = false">Close</Button></template>
 * </Reader>
 * A long document to read (reader() from @gecko-ui-kit/overlays): 800px wide, the head and footer stay put while the
 * text scrolls with room under its last line; a sheet up to 92% of the screen on phones. progress: a bar under the
 * head that fills as you read. Links to #id inside scroll the text. Opens with focus on its title. v-model:open,
 * @close, title / sub (props or slots) and words work as in Modal.
 */
export const Reader = defineComponent({
  name: 'Reader',
  props: { open: B, title: ANY, sub: ANY, progress: B, anchor: ANY, words: Object, onClose: Function, 'onUpdate:open': Function },
  setup(props, { slots }) {
    return useLayer(props, slots, {
      kind: 'modal',
      create: (hooks) => O.reader({ title: '', progress: !!props.progress, anchor: toEl(props.anchor), body: '', foot: ' ', words: props.words ?? {}, ...hooks, onMount: (body) => hooks.onMount(body.closest('.gk-modal')) }),
    });
  },
});

/**
 * <Drawer v-model:open="open" title="Somchai K." sub="Customer since 2023" side="right">
 *   <template #head><Avatar name="Somchai K." /></template>
 *   …any content…
 *   <template #footer><Button>Message</Button></template>
 * </Drawer>
 * Slides in from the side (a bottom sheet on phones); its content drifts up as it lands. Opening a drawer
 * closes any other drawer. Closing from inside (✕, scrim, Esc, another drawer) sets v-model:open to false and
 * calls @close. title / sub / head: text props or slots of the same name. words: { close } — the ✕ button's label.
 */
export const Drawer = defineComponent({
  name: 'Drawer',
  props: { open: B, title: ANY, sub: ANY, head: ANY, side: { type: String, default: 'right' }, words: Object, onClose: Function, 'onUpdate:open': Function },
  setup(props, { slots }) {
    return useLayer(props, slots, {
      kind: 'drawer', head: true,
      create: (hooks) => O.drawer({ title: '', side: props.side, body: '', foot: ' ', words: props.words ?? {}, ...hooks }),
      landed: (el, b) => {
        if (!RM() && b.body.children.length) g.fromTo(b.body.children, { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.5, delay: 0.12, stagger: 0.04, ease: 'power3.out', clearProps: 'transform,opacity' });
      },
    });
  },
});

/* ---------------- confirm ---------------- */
function openConfirm({ title = 'Are you sure?', body = '', ok = 'Confirm', cancel = 'Cancel', danger = false, anchor } = {}) {
  let answered = false, layer = null;
  O.bindEscape();
  const promise = new Promise((res) => {
    layer = O.modal({
      title: raw(esc(title)), size: 'sm', anchor: toEl(anchor), body: body ? raw(`<p class="gk-muted">${esc(body)}</p>`) : '',
      foot: raw(`<button type="button" class="gk-btn" data-close>${esc(cancel)}</button><button type="button" class="gk-btn ${danger ? 'gk-btn--danger' : 'gk-btn--primary'}" data-ok>${esc(ok)}</button>`),
      onMount: (el, close) => {
        el.setAttribute('aria-label', String(title));
        el.querySelector('[data-ok]').addEventListener('click', () => { answered = true; res(true); close(); });
      },
      onClose: () => { if (!answered) res(false); },
    });
  });
  return { promise, close: () => layer?.close() };
}
/**
 * const ok = await confirm({ title: 'Cancel this booking?', body: 'The rider gets a refund.', ok: 'Cancel booking', danger: true })
 * The same dialog as confirm() from @gecko-ui-kit/overlays, but title and body are always shown as plain text
 * (safe for your data). Resolves true for OK, false for Cancel / ✕ / scrim / Esc. Call it from an event handler.
 */
export const confirm = (opts) => openConfirm(opts).promise;

/**
 * const confirm = useConfirm();   (in setup)   …   if (await confirm({ title: 'Delete project?', danger: true })) remove()
 * Same as confirm(), and a dialog that is still open when the component unmounts is closed (answer: false).
 */
export function useConfirm() {
  const open = new Set();
  onBeforeUnmount(() => { [...open].forEach((c) => c()); open.clear(); });
  return (opts) => {
    const c = openConfirm(opts);
    open.add(c.close);
    c.promise.finally(() => open.delete(c.close));
    return c.promise;
  };
}

/* ---------------- popover ---------------- */
/**
 * <Popover align="end" label="Share" class-name="pop--wide" ref="share">
 *   <Button icon="send">Share</Button>
 *   <template #content="{ close }"><ShareForm @done="close" /></template>
 * </Popover>
 * A panel that pops out of its trigger (the default slot: one element). Clicking the trigger toggles it; a click
 * outside, Esc or a resize closes it. With v-model:open, or on its own (default-open). @open-change(open) after
 * every change. content: a text prop, or the #content slot (gets { close }).
 * ref → { open(), close(), isOpen, el }.
 */
export const Popover = defineComponent({
  name: 'Popover',
  props: {
    open: B, defaultOpen: B, content: ANY, align: { type: String, default: 'start' }, className: { type: String, default: '' },
    label: { type: String, default: '' }, onOpenChange: Function, 'onUpdate:open': Function,
  },
  setup(props, { slots, expose }) {
    const client = useClient();
    const [isOpen, set] = useModel(props, { prop: 'open', def: 'defaultOpen', event: 'onOpenChange', initial: false });
    const wrap = ref(null);
    let box = null;
    const layer = { current: null };
    const alive = ref(false);
    const showing = () => !!layer.current && !layer.current.closing;
    const closeIt = () => layer.current?.close();
    expose({
      open: () => set(true), close: () => set(false),
      get isOpen() { return showing(); }, get el() { return layer.current?.el ?? null; },
    });

    const show = () => {
      const anchor = wrap.value?.firstElementChild; if (!anchor) return;
      O.bindEscape();
      alive.value = true;
      const l = O.popover(anchor, box, {
        align: props.align, className: props.className, label: props.label, bind: false,
        onClose: () => {
          if (layer.current === l) { layer.current = null; set(false); }
          if (!layer.current) alive.value = false;
        },
      });
      layer.current = l;
    };
    const hide = () => { const l = layer.current; if (l) { layer.current = null; l.close(); } };
    onMounted(() => { box = holder(); });
    watch(() => client.value && !!isOpen.value, (v) => (v ? show() : hide()), { flush: 'post' });
    onBeforeUnmount(hide);

    return () => {
      const body = client.value && box && (isOpen.value || alive.value)
        ? into(box, slots.content ? slots.content({ close: closeIt }) : props.content) : null;
      return trigger(wrap, 'Popover', (e) => { if (!e.defaultPrevented) set(!showing()); }, [...(slots.default?.() ?? []), body]);
    };
  },
});

/* ---------------- menu ---------------- */
const menuItems = (items, onPick) => (items || []).filter((it) => it != null && it !== false).map((it, i) => {
  if (it === '-' || it.sep) return '-';
  if (it.section != null) return { label: String(it.section) };
  return { icon: it.icon, label: String(it.label ?? ''), kbd: it.kbd ? esc(it.kbd) : '', danger: !!it.danger, run: (anchor) => onPick(it, i, anchor) };
});

/**
 * <Menu align="end" :items="[{ section: 'Booking' }, { icon: 'edit', label: 'Edit', kbd: 'E', run: edit }, '-',
 *                            { icon: 'trash', label: 'Cancel booking', danger: true, run: cancel }]" @select="…">
 *   <IconButton icon="more" label="More" />
 * </Menu>
 * A popover with a list of actions that slide in; ↑ ↓ move between them. Picking one closes the menu, then
 * calls item.run(trigger) and @select(item, index). { section } is a heading, '-' a line.
 * v-model:open (optional): opens / closes it, and turns true / false when it opens or closes (a click, a pick, Esc).
 * ref → { open(), close(), isOpen, el }  (el: the open panel, or null).
 */
export const Menu = defineComponent({
  name: 'Menu',
  props: { items: { type: Array, default: () => [] }, onSelect: Function, align: { type: String, default: 'start' }, className: { type: String, default: '' }, label: { type: String, default: '' }, open: B, 'onUpdate:open': Function },
  setup(props, { slots, expose }) {
    const wrap = ref(null);
    let layer = null;
    const emit = (v) => { if (props.open !== v) props['onUpdate:open']?.(v); };
    const show = () => {
      const anchor = wrap.value?.firstElementChild; if (!anchor) return;
      O.bindEscape();
      const l = O.menu(anchor, menuItems(props.items, (it, i, a) => { it.run?.(a); props.onSelect?.(it, i); }), {
        align: props.align, className: props.className, label: props.label, onClose: () => { if (layer === l) { layer = null; emit(false); } },
      });
      layer = l;
      emit(true);
    };
    const hide = (quiet) => { const l = layer; layer = null; l?.close(); if (l && quiet !== true) emit(false); };
    const isOpen = () => !!layer && !layer.closing;
    expose({ open: () => { if (!isOpen()) show(); }, close: () => hide(), get isOpen() { return isOpen(); }, get el() { return layer?.el ?? null; } });
    onMounted(() => {
      watch(() => props.open, (v) => { if (v === undefined || v === isOpen()) return; v ? show() : hide(); }, { immediate: true, flush: 'post' });
    });
    onBeforeUnmount(() => hide(true));
    return () => trigger(wrap, 'Menu', (e) => { if (e.defaultPrevented) return; isOpen() ? hide() : show(); }, slots.default?.());
  },
});

/* ---------------- context menu ---------------- */
/* Copies of the items on every open, so checked items flip on the copy (never on your data), and run()
   is always the latest one. */
const ctxCopy = (list, onPick) => (list || []).map((it) => {
  if (it == null || it === false || it === '-' || it.sep || it.section != null) return it;
  const c = { ...it };
  if (Array.isArray(it.items)) c.items = ctxCopy(it.items, onPick);
  else c.run = (el, item) => onPick(it, item, el);
  return c;
});
const CTX_OPTS = ['selector', 'longPress', 'nativeOnShift', 'icons', 'shortcuts', 'words'];

/**
 * <ContextMenu as="ul" selector="[data-row]" :items="(event, el) => [{ icon: 'edit', label: 'Rename', kbd: 'F2', run: rename }, '-', …]"
 *              @select="(item, el) => …">
 *   <li v-for="b in bikes" :key="b.id" :data-row="b.id">{{ b.name }}</li>
 * </ContextMenu>
 * Right-click, long-press (touch) or Shift+F10 inside it opens a menu that grows from the pointer, with
 * submenus ({ items }), ticks ({ checked }), sections ({ section }) and lines ('-'). items may be a list or
 * (event, el) => list (return [] for the browser's own menu). Picking calls item.run(el, item) and
 * @select(item, el); for a checked item, item.checked is already flipped (on a copy).
 * as="tbody" changes the wrapper element. v-model:open (optional): turns true / false as the menu opens and closes
 * (before @open / @close); setting it to false closes it, true opens it at the top of the element.
 * ref → { open(x, y, el?), close(), isOpen, menu, el }.
 */
export const ContextMenu = defineComponent({
  name: 'ContextMenu',
  props: {
    items: ANY, onSelect: Function, onOpen: Function, onClose: Function, ...anyProps('selector', 'longPress', 'words'),
    nativeOnShift: B, icons: B, shortcuts: B, as: { type: String, default: 'div' }, open: B, 'onUpdate:open': Function,
  },
  setup(props, { slots, expose }) {
    const el = ref(null);
    let cur = null, last = null, quiet = false;
    const emit = (v) => { if (!quiet && props.open !== v) props['onUpdate:open']?.(v); };
    expose({
      open: (x, y, target) => cur?.open(x, y, target),
      close: () => cur?.close(),
      get isOpen() { return !!cur?.isOpen; },
      get menu() { return cur?.el ?? null; },
      get el() { return el.value; },
    });
    const create = () => {
      const pickIt = (orig, copy, target) => { orig.run?.(target, copy); props.onSelect?.(copy, target); };
      const source = (event, target) => { const it = props.items; return ctxCopy(typeof it === 'function' ? it(event, target) : it, pickIt); };
      last = pick(props, CTX_OPTS);
      cur = O.contextMenu(el.value, source, { ...last, onOpen: (x) => { emit(true); props.onOpen?.(x); }, onClose: (x) => { emit(false); props.onClose?.(x); } });
    };
    const destroy = () => { const c = cur; cur = null; c?.destroy(); };
    /* open: true opens it where Shift+F10 would (the top of the element); a list with nothing to pick stays closed */
    const follow = (v) => {
      const c = cur; if (!c || v === undefined || v === c.isOpen) return;
      if (!v) { c.close(); return; }
      const r = el.value.getBoundingClientRect();
      c.open(Math.max(8, r.left + Math.min(20, r.width / 2)), Math.max(8, r.top + Math.min(r.height, 40)));
      if (!c.isOpen) emit(false);
    };
    onMounted(() => {
      create();
      watch(() => pick(props, CTX_OPTS), (n) => { if (!same(n, last)) { destroy(); create(); } });
      watch(() => props.open, follow, { immediate: true, flush: 'post' });
    });
    onBeforeUnmount(() => { quiet = true; destroy(); });
    return () => h(props.as, { ref: el }, slots.default?.());
  },
});

/* ---------------- tooltip ---------------- */
/**
 * <Tooltip text="Edit booking"><IconButton icon="edit" label="Edit" /></Tooltip>
 * <Tooltip side="right"><template #text>Somchai K.<br />Mechanic</template><Avatar … /></Tooltip>
 * The same small label as data-tip + initTips(): it fades in under its child (side="right": beside it) on
 * hover or keyboard focus, and stays hidden on touch screens (narrower than config.mobile).
 * text: a text prop or the #text slot. Inside an element with data-tips-right it opens to the right.
 */
export const Tooltip = defineComponent({
  name: 'Tooltip',
  props: { text: ANY, side: { type: String, default: 'below' }, disabled: B },
  setup(props, { slots }) {
    const wrap = ref(null), tipEl = ref(null);
    const tip = shallowRef(null);
    const id = useId();
    let off = null, bound = null, tw = null;
    const hasText = () => !!slots.text || !(props.text == null || props.text === '' || props.text === false);
    /* listen on the first child; when Vue swaps it for another element (v-if, a new key), move to the new one */
    const bind = () => {
      const t = wrap.value?.firstElementChild ?? null;
      if (t === bound) return;
      off?.(); off = null; bound = t;
      if (tip.value) tip.value = null;
      if (!t) return;
      const show = () => {
        if (props.disabled || !hasText() || innerWidth <= O.config.mobile) return;
        const r = t.getBoundingClientRect(), right = props.side === 'right' || !!t.closest('[data-tips-right]');
        t.setAttribute('aria-describedby', id);
        tip.value = right ? { right, left: r.right + 12, top: r.top + r.height / 2 } : { right, left: r.left + r.width / 2, top: r.bottom + 10 };
      };
      const hide = () => { t.removeAttribute('aria-describedby'); tip.value = null; };
      const out = (e) => { if (!t.contains(e.relatedTarget)) hide(); };
      t.addEventListener('pointerenter', show); t.addEventListener('focusin', show);
      t.addEventListener('pointerleave', out); t.addEventListener('focusout', out); t.addEventListener('pointerdown', hide);
      off = () => {
        t.removeEventListener('pointerenter', show); t.removeEventListener('focusin', show);
        t.removeEventListener('pointerleave', out); t.removeEventListener('focusout', out); t.removeEventListener('pointerdown', hide);
        t.removeAttribute('aria-describedby');
      };
    };
    onMounted(bind);
    onUpdated(bind);
    // the fade-in, after the tip is drawn; centred on its element with xPercent / yPercent (GSAP owns the transform)
    watch(tip, (s) => {
      tw?.kill(); tw = null;
      const el = tipEl.value; if (!s || !el) return;
      const at = s.right ? { xPercent: 0, yPercent: -50 } : { xPercent: -50, yPercent: 0 };
      tw = g.fromTo(el, { ...at, opacity: 0, x: s.right ? -4 : 0, y: s.right ? 0 : -4 }, { ...at, opacity: 1, x: 0, y: 0, duration: D(0.25), ease: 'power3.out', overwrite: true });
    }, { flush: 'post' });
    watch(() => props.disabled, (d) => { if (d && tip.value) { wrap.value?.firstElementChild?.removeAttribute('aria-describedby'); tip.value = null; } });
    onBeforeUnmount(() => { off?.(); off = null; bound = null; tw?.kill(); tw = null; });

    return () => {
      const s = tip.value;
      const node = s ? h(Teleport, { to: 'body' }, [h('div', {
        ref: tipEl, id, role: 'tooltip', class: cx('gk-tip', s.right && 'gk-is-side'),
        style: { display: 'block', left: s.left + 'px', top: s.top + 'px' },
      }, slots.text ? slots.text() : props.text)]) : null;
      return trigger(wrap, 'Tooltip', undefined, [...(slots.default?.() ?? []), node]);
    };
  },
});

/* ---------------- toast ---------------- */
/**
 * toast('Booking saved', { tone: 'good', icon: 'check', undo: () => restore(), duration: 4200 }) → close()
 * The vanilla toast, callable from anywhere in the browser (event handlers, onMounted, after a fetch); no
 * plugin or provider needed. The text is shown as plain text (safe for your data). tone: '' | 'good' | 'warn' | 'bad'.
 */
export const toast = (text, opts = {}) => O.toast(raw(esc(text == null ? '' : String(text))), { ...opts, ...(opts.undoneText != null ? { undoneText: raw(esc(String(opts.undoneText))) } : null) });

/* ---------------- cookie banner ---------------- */
const COOKIE_OPTS = ['categories', 'storageKey', 'version', 'show', 'position', 'mount', 'policy', 'words'];
/**
 * <CookieBanner ref="cookies" policy="/privacy" @change="(choices) => choices.analytics && loadAnalytics()" />
 * Slides up from the bottom (position="start" | "end": a card in a corner) with Reject all / Accept all /
 * Settings, remembers the answer in localStorage, and stays away on later visits until `version` goes up.
 * Draws nothing where it is placed. ref → { choices, allowed(id), open({ settings }), close(), reset(), visible, el }
 * (cookies.open() from a "Cookie settings" link brings it back). Changing an option builds it again.
 */
export const CookieBanner = defineComponent({
  name: 'CookieBanner',
  inheritAttrs: false,
  props: { ...anyProps(...COOKIE_OPTS), onChange: Function },
  setup(props, { expose }) {
    let cur = null, last = null;
    expose({
      get choices() { return cur?.choices ?? null; },
      get visible() { return !!cur?.visible; },
      get el() { return cur?.el ?? null; },
      allowed: (id) => !!cur?.allowed(id),
      open: (o) => { cur?.open(o); },
      close: () => { cur?.close(); },
      reset: () => { cur?.reset(); },
    });
    const create = () => { last = pick(props, COOKIE_OPTS); cur = O.cookieBanner({ ...last, onChange: (c, info) => props.onChange?.(c, info) }); };
    const destroy = () => { const b = cur; cur = null; b?.destroy(); };
    onMounted(() => {
      create();
      watch(() => pick(props, COOKIE_OPTS), (n) => { if (!same(n, last)) { destroy(); create(); } });
    });
    onBeforeUnmount(destroy);
    return () => null;
  },
});

/* ---------------- loading bar ---------------- */
/**
 * const bar = useLoadingBar({ color: 'var(--gk-good)' });   (in setup)   …   bar.start(); await save(); bar.done()
 * The thin loading line along the top of the page (or along the top of `mount`: an element, template ref or
 * selector). options: an object, a ref or a getter; when they change the bar is made again. Returns a handle that
 * stays the same for the component's life: start() · done() · done(true) · fail() · set(0..1) · inc(n) · value ·
 * loads · active · el. Every start() needs its done(); quick loads never show it. Removed on unmount.
 */
export function useLoadingBar(options = {}) {
  let cur = null, live = false, last = null;
  const read = () => { const src = toValue(options) || {}; return pick(src, Object.keys(src)); };
  // the bar is made on the first start() / set() / inc(), so nothing is added to the page until it is needed
  const make = () => { if (!cur && live) cur = O.loadingBar(read()); return cur; };
  const call = (k, create) => (...a) => { (create ? make() : cur)?.[k](...a); return api; };
  const api = {
    start: call('start', true), done: call('done'), fail: call('fail', true), set: call('set', true), inc: call('inc', true),
    get value() { return cur?.value ?? 0; }, get loads() { return cur?.loads ?? 0; },
    get active() { return !!cur?.active; }, get el() { return cur?.el ?? null; },
  };
  const drop = () => { const b = cur; cur = null; b?.destroy(); };
  onMounted(() => {
    live = true; last = read();
    watch(read, (n) => { if (same(n, last)) return; last = n; drop(); });
  });
  onBeforeUnmount(() => { live = false; drop(); });
  return api;
}

const BAR_OPTS = ['mount', 'height', 'color', 'trickle', 'delay', 'label', 'words'];
/**
 * <LoadingBar :active="saving" />   (or a template ref: bar.value.start() / done())
 * The same bar as a component: it starts when `active` turns true and finishes when it turns false.
 * Every option of loadingBar() is a prop (mount, height, color, trickle, delay, label, words).
 */
export const LoadingBar = defineComponent({
  name: 'LoadingBar',
  inheritAttrs: false,
  props: { ...anyProps('mount', 'height', 'color', 'delay', 'label', 'words'), trickle: { type: [Boolean, Number], default: undefined }, active: B },
  setup(props, { expose }) {
    const bar = useLoadingBar(() => { const o = {}; for (const k of BAR_OPTS) if (props[k] !== undefined) o[k] = props[k]; return o; });
    expose(bar);
    let was = false;
    onMounted(() => {
      watch(() => props.active, (a) => {
        if (a === undefined) return;
        if (a && !was) bar.start();
        else if (!a && was) bar.done();
        was = !!a;
      }, { immediate: true });
    });
    return () => null;
  },
});

/* ---------------- command palette ---------------- */
/**
 * <CommandPalette v-model:open="open" placeholder="Search bikes, riders…"
 *   :search="(q) => [{ label: 'Bikes', items: bikes.filter(…).map((b) => ({ title: b.name, sub: b.plate, icon: 'bike', run: () => openBike(b) })) }]"
 *   @select="(item) => …" />
 * The ⌘K search window: arrow keys move a stretchy highlight, Enter picks, Esc closes. search(q) gets the
 * lowercased text and returns groups; picking an item closes the palette, then calls item.run() and @select(item).
 * Closing by itself sets v-model:open to false and calls @close.
 */
export const CommandPalette = defineComponent({
  name: 'CommandPalette',
  inheritAttrs: false,
  props: {
    open: B, search: Function, placeholder: { type: String, default: 'Search…' }, emptyTitle: String, emptyBody: String,
    onClose: Function, onSelect: Function, 'onUpdate:open': Function,
  },
  setup(props) {
    let layer = null;
    const show = () => {
      O.bindEscape();
      const opts = {
        placeholder: props.placeholder,
        search: (q) => (props.search?.(q) || []).map((gr) => ({
          label: gr.label ?? '',
          items: (gr.items || []).map((it) => { const { html, ...safe } = it; return { ...safe, run: () => { it.run?.(); props.onSelect?.(it); } }; }),
        })),
      };
      if (props.emptyTitle != null) opts.emptyTitle = props.emptyTitle;
      if (props.emptyBody != null) opts.emptyBody = props.emptyBody;
      const l = O.palette(opts);
      if (!l) return;     // another palette is open
      l.onClose = () => { if (layer === l) { layer = null; props['onUpdate:open']?.(false); props.onClose?.(); } };
      layer = l;
    };
    const hide = () => { const l = layer; if (l) { layer = null; l.close(); } };
    onMounted(() => { watch(() => !!props.open, (v) => (v ? show() : hide()), { immediate: true }); });
    onBeforeUnmount(hide);
    return () => null;
  },
});

/* ---------------- tour ---------------- */
const TOUR_OPTS = ['placement', 'padding', 'radius', 'backdrop', 'scroll', 'words'];
/** A step's target → what the vanilla tour wants: a selector, an element, false (a ref not on the page: skipped)
    or undefined (no target: the bubble in the middle). */
const targetOf = (t) => (isRef(t) || (t && typeof t === 'object' && '$el' in t) ? toEl(t) ?? false : t);

/**
 * <Tour v-model:open="touring" :steps="[
 *   { title: 'Welcome', text: 'A quick look around.' },          // no target: in the middle
 *   { target: searchBtn, title: 'Find a bike', text: 'Search by name or plate.' },
 *   { target: '#calendar', title: 'Bookings', slot: 'drag' },     // content from the #drag slot
 * ]" @end="(finished) => …">
 *   <template #drag><p>Drag a booking to <b>move</b> it.</p></template>
 * </Tour>
 * Dims the page except a spotlight around each stop; a bubble explains it. ← → move, Esc ends.
 * target: a template ref, an element, a component or a selector (not on the page → skipped).
 * slot: the name of a slot to show instead of text (it gets { step, index }).
 * @step(index, step) · @end(finished) (finished = Done on the last step; v-model:open turns false first).
 * Setting open to false ends it without @end. ref → { start(i), next(), prev(), go(i), stop(), index, active }.
 */
export const Tour = defineComponent({
  name: 'Tour',
  inheritAttrs: false,
  props: {
    steps: { type: Array, default: () => [] }, open: B, start: { type: Number, default: 0 },
    onStep: Function, onEnd: Function, 'onUpdate:open': Function,
    ...anyProps('placement', 'padding', 'radius', 'words'), backdrop: B, scroll: B,
  },
  setup(props, { slots, expose }) {
    const client = useClient();
    const holders = [];
    const holderFor = (i) => holders[i] || (holders[i] = holder());
    const slotOf = (s) => (s && typeof s === 'object' && s.slot != null && slots[s.slot] ? slots[s.slot] : null);
    let cur = null, quiet = false, last = null;
    expose({
      start: (i) => cur?.start(i ?? props.start) ?? false, next: () => cur?.next(), prev: () => cur?.prev(),
      go: (i) => cur?.go(i), stop: () => cur?.stop(),
      get index() { return cur?.index ?? -1; }, get active() { return !!cur?.active; },
    });

    // what makes the tour be built again: the steps (targets only by kind: an element may arrive later) and options
    const key = () => ({
      steps: props.steps.map((s) => {
        if (!s || typeof s !== 'object') return s;
        const { target, ...x } = s;
        const t = toRaw(s).target;
        return { ...snap(x), target: t === undefined ? undefined : t === null ? null : typeof t === 'string' ? t : 'el' };
      }),
      o: pick(props, TOUR_OPTS),
    });
    const create = () => {
      last = key();
      const list = props.steps.map((s, i) => {
        if (!s || typeof s !== 'object') return s;
        const { target, slot, ...x } = s;
        const step = snap(x);
        // read when the tour gets there, so a template ref filled in later still counts
        Object.defineProperty(step, 'target', { enumerable: true, get: () => targetOf(toRaw(props.steps[i] ?? {}).target) });
        if (slotOf(s)) step.html = holderFor(i);
        return step;
      });
      cur = O.tour(list, {
        ...last.o, start: false,
        onStep: (i) => props.onStep?.(i, props.steps[i]),
        onEnd: (finished) => { if (!quiet) { props['onUpdate:open']?.(false); props.onEnd?.(finished); } },
      });
    };
    const destroy = () => { const t = cur; cur = null; t?.destroy(); };
    const sync = () => {
      const t = cur; if (!t || !client.value) return;
      if (props.open && !t.active) t.start(props.start);
      else if (!props.open && t.active) { quiet = true; t.stop(); quiet = false; }
    };

    onMounted(() => {
      create();
      watch(key, (n) => { if (same(n, last)) return; destroy(); create(); sync(); }, { flush: 'post' });
    });
    // after the render that teleported the step slots into their holders
    watch(() => client.value && !!props.open, sync, { flush: 'post' });
    onBeforeUnmount(() => { quiet = true; destroy(); });

    return () => {
      if (!client.value) return null;
      return props.steps.map((s, i) => { const sl = slotOf(s); return sl ? h(Teleport, { key: i, to: holderFor(i) }, sl({ step: s, index: i })) : null; }).filter(Boolean);
    };
  },
});

/* ---------------- lightbox ---------------- */
const lbItems = (items) => (items || []).map((it) => {
  if (typeof it === 'string') return it;
  const { from, ...x } = it;
  const raw = toRaw(it).from;
  return raw === undefined ? snap(x) : { ...snap(x), from: toEl(raw) };
});

/**
 * <Lightbox v-model:open="shown" v-model:index="photo"
 *   :items="photos.map((p, k) => ({ src: p.big, alt: p.alt, caption: p.caption, from: thumbs[k] }))" />
 * Full-screen images that grow out of their thumbnail (`from`: an element, a template ref or a selector) and
 * shrink back on close. Swipe or ← → between them; double-tap, pinch or Ctrl + wheel zooms; drag down closes.
 * @change(index) (v-model:index first) · @close(index) (✕, Esc, drag down; v-model:open turns false first).
 * Changing index while open moves there.
 */
export const Lightbox = defineComponent({
  name: 'Lightbox',
  inheritAttrs: false,
  props: {
    items: { type: Array, default: () => [] }, open: B, index: { type: Number, default: 0 },
    onClose: Function, onChange: Function, 'onUpdate:open': Function, 'onUpdate:index': Function, ...anyProps('zoom', 'maxZoom', 'words'),
  },
  setup(props) {
    let cur = null;
    const show = () => {
      O.bindEscape();
      const o = {
        start: props.index,
        onChange: (i) => { props['onUpdate:index']?.(i); props.onChange?.(i); },
        onClose: (i) => { if (cur === lb) { cur = null; props['onUpdate:open']?.(false); props.onClose?.(i); } },
        ...pick(props, ['zoom', 'maxZoom', 'words']),
      };
      const lb = O.lightbox(lbItems(props.items), o);
      cur = lb;
    };
    const hide = () => { const lb = cur; if (lb) { cur = null; lb.close(); } };
    onMounted(() => {
      watch(() => !!props.open, (v) => (v ? show() : hide()), { immediate: true });
      watch(() => props.index, (i) => { const lb = cur; if (lb && lb.index !== i) lb.go(i); });
    });
    onBeforeUnmount(hide);
    return () => null;
  },
});

/**
 * <LightboxGallery class="photos">
 *   <a v-for="p in photos" :key="p.id" :href="p.big" data-lightbox="bike" :data-caption="p.caption"><img :src="p.thumb" :alt="p.alt" /></a>
 * </LightboxGallery>
 * Same as lightboxAll(el): clicking an element with data-lightbox opens every element with the same value as
 * one gallery (image: href, data-src or the inner <img>; caption: data-caption or title).
 */
export const LightboxGallery = enhancer('LightboxGallery', (el, o) => O.lightboxAll(el, o), {
  props: { ...anyProps('selector', 'zoom', 'maxZoom', 'words'), onChange: Function, onClose: Function },
});

/* ---------------- hover card ---------------- */

/**
 * <HoverCard><a :href="`/people/${p.id}`">{{ p.name }}</a><template #card><ProfileCard :person="p" /></template></HoverCard>
 * Same as hoverCard(): rest the pointer (or keyboard focus) on the default slot and a small card grows out of it
 * with the #card slot; between two HoverCards the open card glides across. delay (450 ms), hide-delay (220 ms),
 * align ('start' | 'center' | 'end'), width (300), touch (false), card-class, @open, @close.
 * Use HoverCardBody for the ready-made avatar / name / rows layout. v-model:open (optional): opens / closes the card,
 * and turns true / false as it opens and closes (before @open / @close). Template ref → { open(), close(), isOpen, el }.
 */
export const HoverCard = defineComponent({
  name: 'HoverCard',
  props: { as: { type: String, default: 'span' }, ...anyProps('delay', 'hideDelay', 'align', 'width', 'cardClass'), touch: B, onOpen: Function, onClose: Function, open: B, 'onUpdate:open': Function },
  setup(props, { slots, expose }) {
    const client = useClient();
    const wrap = ref(null);
    let box = null, cur = null, quiet = false;
    const emit = (v) => { if (!quiet && props.open !== v) props['onUpdate:open']?.(v); };
    expose({
      open: () => cur?.open(wrap.value), close: () => cur?.close(),
      get isOpen() { return !!cur?.isOpen && cur.trigger === wrap.value; }, get el() { return wrap.value; },
    });
    const start = () => {
      O.bindEscape();
      const o = { content: () => box, onOpen: () => { emit(true); props.onOpen?.(); }, onClose: () => { emit(false); props.onClose?.(); } };
      for (const [k, v] of [['delay', props.delay], ['hideDelay', props.hideDelay], ['align', props.align], ['width', props.width], ['touch', props.touch], ['className', props.cardClass]]) if (v != null && v !== '') o[k] = v;
      cur = O.hoverCard(wrap.value, o);
    };
    const stop = () => { const x = cur; cur = null; x?.destroy(); };
    const isOpen = () => !!cur?.isOpen && cur.trigger === wrap.value;
    onMounted(() => {
      box = holder();
      start();
      watch(() => [props.delay, props.hideDelay, props.align, props.width, props.touch, props.cardClass], () => { stop(); start(); });
      // after the render that teleported the #card slot into its holder
      watch(() => client.value && props.open, (v) => { if (v === undefined || v === isOpen()) return; v ? cur?.open(wrap.value) : cur?.close(); }, { immediate: true, flush: 'post' });
    });
    onBeforeUnmount(() => { quiet = true; stop(); });
    return () => h(props.as, { ref: wrap, 'data-gecko': 'HoverCard' }, [
      ...(slots.default?.() ?? []),
      client.value && box ? into(box, slots.card?.()) : null,
    ]);
  },
});

/**
 * <HoverCardBody title="Pim Wong" sub="Design lead" tone="rose" body="Usually replies within an hour." :meta="[['Bookings', '128']]" />
 * The ready-made card layout of hoverCardHTML(): an avatar (image or initials), a name and a line under it, text
 * and label / value rows. A default slot goes at the end.
 */
export const HoverCardBody = defineComponent({
  name: 'HoverCardBody',
  inheritAttrs: false,
  props: { title: { type: String, default: '' }, sub: String, image: String, initials: String, tone: { type: String, default: 'indigo' }, body: String, meta: { type: Array, default: () => [] }, cover: String },
  setup(props, { slots }) {
    return () => {
      const ini = props.initials || props.title.split(/\s+/).map((w) => w[0] || '').join('').slice(0, 2).toUpperCase();
      return [
        props.cover ? h('div', { class: 'gk-hcard__cover', style: { backgroundImage: `url('${props.cover}')` } }) : null,
        h('div', { class: 'gk-hcard__head' }, [
          props.image ? h('img', { class: 'gk-hcard__img', src: props.image, alt: '' }) : h('span', { class: `gk-av gk-av--lg gk-av--${props.tone}` }, ini),
          h('span', { class: 'gk-hcard__who' }, [h('b', null, props.title), props.sub ? h('small', null, props.sub) : null]),
        ]),
        props.body ? h('p', { class: 'gk-hcard__body' }, props.body) : null,
        props.meta.length ? h('dl', { class: 'gk-hcard__meta' }, props.meta.map(([k, v], i) => h('div', { key: i }, [h('dt', null, k), h('dd', null, v)]))) : null,
        slots.default?.(),
      ];
    };
  },
});

/* ---------------- marketplace: share, filter bar, report ---------------- */

/** A prop that is true / false or a word ('mobile'); `<ShareButton native>` still gives true. */
const BS = { type: [Boolean, String], default: undefined };

const SH_KEYS = ['targets', 'native', 'align', 'reset', 'words'];
/**
 * <ShareButton :url="`https://rent.example/bikes/${bike.id}`" :title="bike.name" variant="primary" @share="(t) => track('share', t)" />
 * Same markup as shareBtn() (drawn on the server), wired by shareButton(): on a phone the device's own share sheet,
 * elsewhere a panel with LINE, Facebook, X, email and "Copy link" (its icon turns into a drawn tick).
 * url / title / text: strings or () => string (default: the page). label, icon-only, variant ('' | 'primary' | 'ghost'),
 * size, targets (ids or { id, label, href, icon }), native ('mobile' | true | false), align, reset, words.
 * @share(target, sh), @open(panel), @close(). v-model:open (optional): the panel is open; it turns true / false as the
 * panel opens and closes (before @open / @close); true opens the panel (never the device's own sheet).
 * Template ref → { open(), close(), isOpen, el }.
 */
export const ShareButton = defineComponent({
  name: 'ShareButton',
  props: { ...anyProps('url', 'title', 'text', 'label', 'variant', 'size', 'targets', 'align', 'reset', 'words'), native: BS, iconOnly: B, onShare: Function, onOpen: Function, onClose: Function, open: B, 'onUpdate:open': Function },
  setup(props, { expose }) {
    const btn = ref(null);
    let cur = null, quiet = false;
    const emit = (v) => { if (!quiet && props.open !== v) props['onUpdate:open']?.(v); };
    expose(handleProxy(() => cur, { get el() { return btn.value; } }));
    const val = (k) => () => { const v = props[k]; return typeof v === 'function' ? v() : v; };
    onMounted(() => {
      cur = O.shareButton(btn.value, {
        ...pick(props, SH_KEYS), url: val('url'), title: val('title'), text: val('text'),
        onShare: (t, x) => props.onShare?.(t, x), onOpen: (p) => { emit(true); props.onOpen?.(p); }, onClose: () => { emit(false); props.onClose?.(); },
      });
      watch(() => pick(props, SH_KEYS), (o, was) => { if (!same(o, was)) cur?.update(o); }, { deep: true });
      watch(() => props.open, (v) => { const x = cur; if (!x || v === undefined || v === x.isOpen) return; v ? x.open({ native: false }) : x.close(); }, { immediate: true, flush: 'post' });
    });
    onBeforeUnmount(() => { quiet = true; const x = cur; cur = null; x?.destroy(); });
    return () => {
      const str = (k) => (typeof props[k] === 'string' ? props[k] : undefined);
      const v = outerOf(O.shareBtn({ url: str('url'), title: str('title'), text: str('text'), label: props.label, iconOnly: props.iconOnly, variant: props.variant, size: props.size, words: snap(props.words) }));
      return h(v.tag, { ...v.attrs, ref: btn, innerHTML: v.inner });
    };
  },
});

/**
 * <FilterBar v-model="filters" :filters="[{ id: 'type', type: 'options', label: 'Category', options: types }, { id: 'price', type: 'range', label: 'Price', min: 0, max: 2000 }]"
 *            :count="(f) => api.count(f)" @apply="search" />
 * Same as filterBar(el, options): filter buttons with popovers (ticks, price range, place search, dates, toggles),
 * removable chips and a result count that rolls; one bottom sheet on phones. v-model = { id: value } (filters left
 * out are off), applied with set(); other props redraw with update() and keep the values.
 * @change(value, fb), @apply(value, fb). Template ref → { value, count, set, clear(), open(id?), close(), refresh(), el }.
 */
export const FilterBar = mounted('FilterBar', withDefault(O.filterBar), {
  props: { ...anyProps('filters', 'inline', 'count', 'delay', 'locale', 'words'), chips: B, onChange: Function, onApply: Function },
  model: { event: 'onChange' },
  update: valueOr('value', (fb, v) => { if (!same(v ?? {}, fb.value)) fb.set(v ?? {}); }),
});

const RPT_KEYS = ['reasons', 'subject', 'reason', 'details', 'requireDetails', 'minLength', 'maxLength', 'allowFiles', 'maxFiles', 'accept', 'maxSize', 'askEmail', 'email', 'autoClose', 'words'];
const RPT_PROPS = { ...anyProps('reasons', 'subject', 'reason', 'details', 'requireDetails', 'minLength', 'maxLength', 'maxFiles', 'accept', 'maxSize', 'email', 'autoClose', 'words'), allowFiles: B, askEmail: B, onSubmit: Function };
/* The dialog's options from the props; onSubmit (when given) is called through the latest props. */
const rptOptions = (props) => ({ ...pick(props, RPT_KEYS), ...(props.onSubmit ? { onSubmit: (d) => props.onSubmit?.(d) } : null) });

/**
 * <ReportButton :subject="`${bike.name} · ${bike.city}`" once :on-submit="(r) => api.report(bike.id, r)" @result="(r) => r && toast('Thanks')" />
 * A "Report listing" link (look="button": a small button) drawn on the server, wired by reportButton(): it opens the
 * report dialog (see ReportDialog for its options). once: after a sent report it turns into a disabled "Reported".
 * @result(result | null). words.button / words.reported for its own text. Template ref → { open(), reported, el }.
 */
export const ReportButton = defineComponent({
  name: 'ReportButton',
  props: { look: String, once: B, ...RPT_PROPS, onResult: Function },
  setup(props, { expose }) {
    const btn = ref(null);
    let cur = null;
    expose(handleProxy(() => cur, { get el() { return btn.value; } }));
    const start = () => { cur = O.reportButton(btn.value, { ...rptOptions(props), ...pick(props, ['look', 'once']), onResult: (r) => props.onResult?.(r) }); };
    const stop = () => { const x = cur; cur = null; x?.destroy(); };
    onMounted(() => {
      O.bindEscape();
      start();
      // the button copies its options when wired: wire it again when they change
      watch(() => [pick(props, ['look', 'once', ...RPT_KEYS]), !!props.onSubmit], (o, was) => { if (!same(o, was)) { stop(); start(); } }, { deep: true });
    });
    onBeforeUnmount(stop);
    return () => h('button', {
      ref: btn, type: 'button', 'aria-haspopup': 'dialog',
      class: ['gk-rptbtn', props.look === 'button' ? 'gk-rptbtn--button gk-btn gk-btn--sm' : 'gk-rptbtn--link'],
      innerHTML: `${icon('flag')}<span>${esc(props.words?.button ?? 'Report listing')}</span>`,
    });
  },
});

/**
 * <ReportDialog v-model:open="reporting" :subject="bike.name" ask-email :on-submit="(r) => api.report(bike.id, r)" @result="(r) => …" />
 * Same as reportDialog(options): a two-step modal (reason cards → details, screenshots, email) whose height glides
 * between steps; busy while on-submit runs (reject with a string to show your own words), then a drawn thank-you.
 * Opens when `open` turns true; open: false closes it. When it is sent or closed from inside, v-model:open turns
 * false and @result(result | null) runs (result = { reason, details, files?, email? }); the thank-you stays until it
 * closes itself (auto-close, ms). reasons, reason, details, require-details, min-length, max-length, allow-files,
 * max-files, accept, max-size, ask-email, email, anchor (an element or template ref to grow out of), words.
 */
export const ReportDialog = defineComponent({
  name: 'ReportDialog',
  props: { open: B, anchor: ANY, ...RPT_PROPS, onResult: Function, 'onUpdate:open': Function },
  setup(props) {
    const client = useClient();
    let cur = null, waiting = false;
    const start = () => {
      O.bindEscape();
      const me = O.reportDialog({ ...rptOptions(props), anchor: toEl(props.anchor) });
      cur = me; waiting = true;
      me.then((res) => {
        if (cur !== me || !waiting) return;   // closed by the app (open: false) or unmounted
        waiting = false;
        props['onUpdate:open']?.(false);
        props.onResult?.(res);
      });
    };
    const close = () => { if (waiting) { waiting = false; cur?.close(); } };
    watch(() => client.value && !!props.open, (v) => (v ? start() : close()));
    onBeforeUnmount(() => { waiting = false; cur?.close(); cur = null; });
    return () => null;
  },
});

/* ---------------- split button ---------------- */
/**
 * <SplitButton label="Save" variant="primary" :items="[{ id: 'draft', label: 'Save as draft', icon: 'edit' }, '-', { id: 'delete', label: 'Delete', icon: 'trash', danger: true }]"
 *              @click="(a) => run(a.id)" @select="(item) => run(item.id)" />
 * Same markup as splitBtn(options) (drawn on the server), wired by splitButton(): one main action joined to a ▾
 * that opens the kit's menu (in #gk-layers) of related actions. items: { id, label, icon?, danger?, kbd? } | '-' (a
 * line) | { label, section: true }. main-id: the id the main action reports (vanilla `id`, default 'main'); icon.
 * remember: the main half takes the label of the last action picked; then v-model = that action's id (null = the
 * main one; or default-value). align ('end' | 'start'), variant ('' | 'primary' | 'dark' | 'ghost'), size, words
 * { more, group }. A new block draws it again; the rest changes in place.
 * @click(action, handle) (the main half; action = { id, label, icon } it does now), @select(item, handle),
 * @change(id, item, handle), @open(menuEl, handle), @close(handle). v-model:open (optional): the menu is open; it turns
 * true / false when the menu opens or closes by itself (before @open / @close).
 * Template ref → { value, isOpen, set(id), open(), close(), main, toggle, el }.
 */
export const SplitButton = wired('SplitButton', {
  props: { ...anyProps('label', 'mainId', 'icon', 'items', 'variant', 'size', 'align', 'words'), block: B, remember: B, onClick: Function, onSelect: Function, onOpen: Function, onClose: Function },
  build: O.splitBtn,
  bind: (el, { mainId, ...o }) => O.splitButton(el, { ...o, ...(mainId != null ? { id: mainId } : null) }),
  model: { key: 'value', read: (s) => s.value, write: (s, v) => s.set(v ?? null) },
  update(s, patch) {
    if ('block' in patch) return false;
    if ('mainId' in patch) { patch.id = patch.mainId ?? 'main'; delete patch.mainId; }
    const defaults = { label: '', icon: '', items: [], align: 'end', remember: false, variant: '', size: '' };
    for (const k in patch) if (patch[k] === undefined && k in defaults) patch[k] = defaults[k];
    s.update(patch);
    return true;
  },
  open: { on: { onOpen: () => true, onClose: () => false }, read: (s) => s.isOpen, set: (s, v) => (v ? s.open() : s.close()) },
});

/* ---------------- background task ---------------- */
const BGT_OPTS = ['title', 'sub', 'progress', 'icon', 'place', 'maxCards', 'short', 'eta', 'cancel', 'action', 'doneTitle', 'doneSub', 'autoHide', 'words'];
const BGT_EVENTS = ['onCancel', 'onAction', 'onRetry', 'onDone', 'onFail'];
/**
 * <BgTask v-if="exporting" title="Exporting report…" :progress="done / total" :sub="`${done} of ${total} pages`"
 *         :status="failed ? 'error' : done === total ? 'done' : 'running'" error="The server is busy" action="Open file"
 *         v-model:minimized="small" @action="openFile" @close="exporting = false" />
 * The card in the corner for a job that keeps running while people go on working (bgTask() from
 * @gecko-ui-kit/overlays): a bar (a percent, or a sliding stripe while `progress` is null), a line under it with the
 * time left, Cancel, a minimise button that shrinks it into a pill. It renders nothing where it is placed: it opens
 * when the component mounts (in the browser) and is removed at once when it unmounts.
 * - progress (0–1 or null) and sub follow the props while it runs.
 * - status: 'running' | 'done' (the tick draws, the action button shows, it hides by itself after auto-hide ms) |
 *   'error' (red, with `error` as the reason, and Retry when there is a @retry or `run`).
 * - v-model:minimized: the pill (also set when the person minimises it, or when too many cards share a corner).
 * - v-model:open (optional, open by default): closing from inside (✕, Cancel, the action, auto-hide) sets it to false
 *   and calls @close(task); open = false closes it (no events); true again starts a new card.
 * - run(task) → promise: finishes or fails on its own when it settles (task.signal aborts on Cancel).
 * - title, icon, place ('end' | 'start'), max-cards, short, eta, cancel, action, done-title, done-sub, auto-hide, words
 *   are read when the card opens.
 * @cancel(task), @action(task), @retry(task), @done(task), @fail(message, task), @close(task).
 * Template ref → { status, value, minimized, signal, progress(n, sub), done(), fail(msg), minimize(), expand(), close(), el }.
 */
export const BgTask = defineComponent({
  name: 'BgTask',
  inheritAttrs: false,
  props: {
    ...anyProps('title', 'sub', 'progress', 'icon', 'place', 'maxCards', 'short', 'action', 'doneTitle', 'doneSub', 'autoHide', 'words', 'status', 'error', 'run'),
    eta: B, cancel: B, minimized: B, open: B,
    onCancel: Function, onAction: Function, onRetry: Function, onDone: Function, onFail: Function, onClose: Function,
    'onUpdate:open': Function, 'onUpdate:minimized': Function,
  },
  setup(props, { expose }) {
    const client = useClient();
    let cur = null, mo = null, min = false;
    expose(handleProxy(() => cur, { get el() { return cur?.el ?? null; } }));
    const finish = (t, s) => {
      if (s === 'done' && t.status === 'running') t.done({ title: props.doneTitle || undefined, sub: props.doneSub, action: props.action, autoHide: props.autoHide });
      else if (s === 'error' && t.status === 'running') t.fail(props.error == null ? '' : String(props.error));
    };
    const start = () => {
      const o = pick(props, BGT_OPTS);
      if (props.minimized !== undefined) o.minimized = props.minimized;
      for (const k of BGT_EVENTS) if (props[k]) o[k] = (...a) => props[k]?.(...a);
      if (props.run) o.run = (t) => props.run?.(t);
      let t = null;
      o.onClose = (task) => {
        if (cur !== task) return;   // closed by the app (open = false) or unmounted: no events
        cur = null; stopWatch();
        props['onUpdate:open']?.(false);
        props.onClose?.(task);
      };
      t = cur = O.bgTask(o);
      min = t.minimized;
      // the vanilla card has no callback for minimise / expand: follow its class
      mo = typeof MutationObserver === 'function' ? new MutationObserver(() => {
        if (cur !== t || t.minimized === min) return;
        min = t.minimized;
        props['onUpdate:minimized']?.(min);
      }) : null;
      mo?.observe(t.el, { attributes: true, attributeFilter: ['class'] });
      finish(t, props.status);
    };
    const stopWatch = () => { mo?.disconnect(); mo = null; };
    const close = () => { const t = cur; cur = null; stopWatch(); t?.close(); };
    const drop = () => { const t = cur; cur = null; stopWatch(); t?.destroy(); };

    watch(() => client.value && props.open !== false, (v) => (v ? (cur || start()) : close()));
    watch(() => [props.progress, props.sub], ([p, s], [p0, s0]) => {
      const t = cur; if (!t || t.status !== 'running') return;
      if (p === p0 && s === s0) return;
      t.progress(p === undefined ? t.value : p, s === s0 ? undefined : (s ?? ''));
    });
    watch(() => props.status, (s) => { if (cur) finish(cur, s); });
    watch(() => props.minimized, (m) => {
      const t = cur; if (!t || m === undefined || m === t.minimized) return;
      min = !!m;
      if (m) t.minimize(); else t.expand();
    });
    onBeforeUnmount(drop);
    return () => null;
  },
});

/**
 * const start = useBgTask();   (in setup)   …   const task = start({ title: 'Exporting report…', run: async (t) => { … t.progress(0.5) } })
 * Opens a background-task card from code (same options and handle as bgTask() from @gecko-ui-kit/overlays; title and
 * texts are shown as plain text). Cards still open when the component unmounts are removed (their signal aborts);
 * for a job that must outlive the component, call bgTask() from @gecko-ui-kit/overlays instead.
 */
export function useBgTask() {
  const open = new Set();
  onBeforeUnmount(() => { [...open].forEach((t) => t.destroy()); open.clear(); });
  return (opts = {}) => {
    const t = O.bgTask({ ...opts, onClose: (task) => { open.delete(task); opts.onClose?.(task); } });
    if (t.status !== 'closed') open.add(t);
    return t;
  };
}
