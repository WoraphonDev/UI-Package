/* hydrate(): bring HTML drawn on a server (Astro, SSR, a CMS) to life in the browser.

   On the server, write a placeholder for each piece that needs JavaScript, with its options as JSON:
     island('carousel', { rewind: true }, { html: slides })   // → <div data-gk="carousel" data-gk-opts="{…}">slides</div>
   or by hand: <div data-gk="dateRange" data-gk-opts='{"months":2}' data-gk-when="visible"></div>

   In the browser, once:
     const islands = hydrate(document, { with: { feed: { load: (page) => fetchPage(page) } } })

   - Each piece's code is fetched only when the page has that piece (bundlers make one small file per piece).
   - data-gk-when: load (default) · idle (when the browser has a quiet moment) · visible (when it scrolls near)
     · media:(max-width: 760px) (when the media query matches). The same idea as Astro's client:* directives.
   - Options JSON cannot hold functions: give an element data-gk-id="feed" and pass with: { feed: { onChange, load } }.
   - Content already inside the element stays (a carousel's slides, an accordion's sections): good for search engines.
   - Your own pieces, or ones from @gecko-ui-kit/overlays / motion: pieces: { filterBar, marquee }.
   - bind (default true) also runs bindAll(root) and animateBits(root) for plain controls (seg, switch, tabs, meters…).
     bind: 'idle' does that in the browser's first quiet moment instead, so a page whose controls are not needed at
     once fetches GSAP later; false never.
   GSAP (the animation library) comes with the first piece or control that moves, not with hydrate() itself; a page
   with nothing to wire (no gk- class, [data-lift], [data-count] or <select>) loads neither the binders nor GSAP.
   The path @gecko-ui-kit/components/hydrate gives this file alone (no package index in between).
   Returns { ready, get(el | id), destroy() }: ready settles when the 'load' pieces are built; get() gives a piece's
   handle; destroy(keep?) stops waiting and destroys every piece it built (but those keep(el) says to leave). Running hydrate() again skips built pieces. */
// its own small esc(): this first file imports nothing, so it never brings GSAP (or a bundler's shared chunk with it)
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

/** Every piece hydrate() can build by name, each fetched on first use. check:packages keeps this list complete. */
const LOAD = {
  accordion: () => import('./accordion.js').then((m) => m.accordion),
  activity: () => import('./activity.js').then((m) => m.activity),
  adBooking: () => import('./adbooking.js').then((m) => m.adBooking),
  adSlot: () => import('./adslot.js').then((m) => m.adSlot),
  adStats: () => import('./adstats.js').then((m) => m.adStats),
  alert: () => import('./alert.js').then((m) => m.alert),
  authForm: () => import('./authform.js').then((m) => m.authForm),
  form: () => import('./form.js').then((m) => m.form),
  beforeAfter: () => import('./beforeafter.js').then((m) => m.beforeAfter),
  bellSwitch: () => import('./bell.js').then((m) => m.bellSwitch),
  bookBar: () => import('./bookbar.js').then((m) => m.bookBar),
  bookingRequest: () => import('./bookingrequest.js').then((m) => m.bookingRequest),
  boostPicker: () => import('./boost.js').then((m) => m.boostPicker),
  breadcrumbs: () => import('./breadcrumbs.js').then((m) => m.breadcrumbs),
  calendar: () => import('./calendar.js').then((m) => m.calendar),
  carousel: () => import('./carousel.js').then((m) => m.carousel),
  chat: () => import('./chat.js').then((m) => m.chat),
  checklist: () => import('./checklist.js').then((m) => m.checklist),
  combobox: () => import('./combobox.js').then((m) => m.combobox),
  compareTable: () => import('./compare.js').then((m) => m.compareTable),
  compareTray: () => import('./comparetray.js').then((m) => m.compareTray),
  completeness: () => import('./completeness.js').then((m) => m.completeness),
  copyButton: () => import('./copy.js').then((m) => m.copyButton),
  countdown: () => import('./countdown.js').then((m) => m.countdown),
  dateRange: () => import('./daterange.js').then((m) => m.dateRange),
  donut: () => import('./donut.js').then((m) => m.donut),
  fileDrop: () => import('./filedrop.js').then((m) => m.fileDrop),
  followButton: () => import('./follow.js').then((m) => m.followButton),
  gantt: () => import('./gantt.js').then((m) => m.gantt),
  gauge: () => import('./gauge.js').then((m) => m.gauge),
  glow: () => import('./glow.js').then((m) => m.glow),
  goalBar: () => import('./goalbar.js').then((m) => m.goalBar),
  grid: () => import('./grid.js').then((m) => m.grid),
  heatmap: () => import('./heatmap.js').then((m) => m.heatmap),
  inlineEdit: () => import('./inlineedit.js').then((m) => m.inlineEdit),
  inspectPins: () => import('./inspect.js').then((m) => m.inspectPins),
  kanban: () => import('./kanban.js').then((m) => m.kanban),
  leaderboard: () => import('./leaderboard.js').then((m) => m.leaderboard),
  likeButton: () => import('./like.js').then((m) => m.likeButton),
  lineChart: () => import('./linechart.js').then((m) => m.lineChart),
  listingGrid: () => import('./listinggrid.js').then((m) => m.listingGrid),
  mentionInput: () => import('./mention.js').then((m) => m.mentionInput),
  moneyInput: () => import('./formatinput.js').then((m) => m.moneyInput),
  multiSelect: () => import('./multiselect.js').then((m) => m.multiSelect),
  navbar: () => import('./navbar.js').then((m) => m.navbar),
  notifications: () => import('./notifications.js').then((m) => m.notifications),
  offerBox: () => import('./offer.js').then((m) => m.offerBox),
  pagination: () => import('./pagination.js').then((m) => m.pagination),
  passwordMeter: () => import('./password.js').then((m) => m.passwordMeter),
  passwordToggle: () => import('./password.js').then((m) => m.passwordToggle),
  payButton: () => import('./pay.js').then((m) => m.payButton),
  phoneInput: () => import('./formatinput.js').then((m) => m.phoneInput),
  photoOrder: () => import('./photoorder.js').then((m) => m.photoOrder),
  photoUpload: () => import('./upload.js').then((m) => m.photoUpload),
  priceSummary: () => import('./pricesummary.js').then((m) => m.priceSummary),
  pricingToggle: () => import('./pricing.js').then((m) => m.pricingToggle),
  qtyButton: () => import('./qtybutton.js').then((m) => m.qtyButton),
  radioCards: () => import('./radiocards.js').then((m) => m.radioCards),
  rangeSlider: () => import('./rangeslider.js').then((m) => m.rangeSlider),
  rating: () => import('./rating.js').then((m) => m.rating),
  resendButton: () => import('./resend.js').then((m) => m.resendButton),
  reviewSummary: () => import('./reviews.js').then((m) => m.reviewSummary),
  savedSearch: () => import('./savedsearch.js').then((m) => m.savedSearch),
  segProgress: () => import('./segprogress.js').then((m) => m.segProgress),
  signaturePad: () => import('./signature.js').then((m) => m.signaturePad),
  skeleton: () => import('./skeleton.js').then((m) => m.skeleton),
  slotBid: () => import('./slotbid.js').then((m) => m.slotBid),
  speedDial: () => import('./speeddial.js').then((m) => m.speedDial),
  stepper: () => import('./stepper.js').then((m) => m.stepper),
  subscribeForm: () => import('./subscribe.js').then((m) => m.subscribeForm),
  swipeConfirm: () => import('./swipeconfirm.js').then((m) => m.swipeConfirm),
  tagsInput: () => import('./tagsinput.js').then((m) => m.tagsInput),
  timeLeft: () => import('./timeleft.js').then((m) => m.timeLeft),
  timeline: () => import('./timeline.js').then((m) => m.timeline),
  timePicker: () => import('./timepicker.js').then((m) => m.timePicker),
  toggleGroup: () => import('./togglegroup.js').then((m) => m.toggleGroup),
  tracker: () => import('./tracker.js').then((m) => m.tracker),
  tree: () => import('./tree.js').then((m) => m.tree),
  typing: () => import('./typing.js').then((m) => m.typing),
  uploadQueue: () => import('./uploadqueue.js').then((m) => m.uploadQueue),
  usageBar: () => import('./usagebar.js').then((m) => m.usageBar),
  virtualList: () => import('./virtuallist.js').then((m) => m.virtualList),
  wizard: () => import('./wizard.js').then((m) => m.wizard),
};
/** The names hydrate() knows. */
export const HYDRATE_NAMES = Object.keys(LOAD);

/** The placeholder a server writes for one piece. html: what to show before it is built (kept for pieces that read
    their content, replaced by the others). when, id: data-gk-when / data-gk-id. tag: 'div' by default. */
export const island = (name, opts = {}, { html = '', when = '', id = '', tag = 'div', cls = '' } = {}) => {
  const json = opts && Object.keys(opts).length ? ` data-gk-opts="${esc(JSON.stringify(opts))}"` : '';
  return `<${tag} data-gk="${esc(name)}"${json}${when ? ` data-gk-when="${esc(when)}"` : ''}${id ? ` data-gk-id="${esc(id)}"` : ''}${cls ? ` class="${esc(cls)}"` : ''}>${html}</${tag}>`;
};

export function hydrate(root = document, { pieces = {}, with: extra = {}, bind = true, onReady, onError } = {}) {
  const scope = typeof root === 'string' ? document.querySelector(root) : root;
  const built = new Map(), stops = [], pending = [];
  const fail = onError || ((err, el, name) => console.error(`[gecko] hydrate ${name}:`, err, el));
  if (!scope) return { ready: Promise.resolve(), get: () => undefined, destroy() {} };
  // bindAll and animateBits bring the binders and GSAP, so they are fetched too, not bundled into the first file
  const wire = () => Promise.all([import('./bindall.js'), import('./core.js')]).then(([b, c]) => { b.bindAll(scope); c.animateBits(scope); });
  // nothing for bindAll on the page (a plain article): no binders, no GSAP. bindAll and animateBits look at gk- classes,
  // [data-lift] and [data-count], and overlays plugs in the <select> upgrade.
  const WIRED = '[class*="gk-"], [data-lift], [data-count], select';
  if (bind && !scope.matches?.(WIRED) && !scope.querySelector?.(WIRED)) bind = false;
  const bound = bind === 'idle' ? new Promise((done) => (window.requestIdleCallback || ((f) => setTimeout(f, 200)))(() => wire().then(done, done), { timeout: 2000 }))
    : bind ? wire() : null;

  async function build(el) {
    if (el.__gkHydrated) return; el.__gkHydrated = true;
    const name = el.dataset.gk;
    try {
      let opts = {};
      if (el.dataset.gkOpts) opts = JSON.parse(el.dataset.gkOpts);
      if (el.dataset.gkId && extra[el.dataset.gkId]) opts = { ...opts, ...extra[el.dataset.gkId] };
      const fn = pieces[name] ?? (await LOAD[name]?.());
      if (typeof fn !== 'function') throw new Error(`no piece called "${name}" (pass it in pieces: { ${name} })`);
      if (!el.isConnected) return;
      const handle = fn(el, opts);
      built.set(el, handle); el.dataset.gkReady = '';
      onReady?.(handle, el, name);
    } catch (err) { fail(err, el, name); }
  }
  const list = [...(scope.matches?.('[data-gk]') ? [scope] : []), ...scope.querySelectorAll('[data-gk]')].filter((el) => !el.__gkHydrated);
  for (const el of list) {
    const when = (el.dataset.gkWhen || 'load').trim();
    if (when === 'visible' && 'IntersectionObserver' in window) {
      const io = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) { io.disconnect(); build(el); } }, { rootMargin: '200px' });
      io.observe(el); stops.push(() => io.disconnect());
    } else if (when === 'idle') {
      const id = (window.requestIdleCallback || ((f) => setTimeout(f, 200)))(() => build(el), { timeout: 2000 });
      stops.push(() => (window.cancelIdleCallback || clearTimeout)(id));
    } else if (when.startsWith('media:')) {
      const mq = matchMedia(when.slice(6).trim());
      if (mq.matches) pending.push(build(el));
      else { const on = () => { if (mq.matches) { mq.removeEventListener('change', on); build(el); } }; mq.addEventListener('change', on); stops.push(() => mq.removeEventListener('change', on)); }
    } else pending.push(build(el));
  }
  return {
    ready: Promise.all([bound, ...pending]).then(() => {}),
    get: (key) => built.get(typeof key === 'string' ? scope.querySelector(`[data-gk-id="${CSS.escape(key)}"]`) : key),
    /** keep(el) → true leaves that piece built (Astro's transition:persist keeps an element across pages). */
    destroy(keep) {
      stops.splice(0).forEach((f) => f());
      for (const [el, h] of built) {
        if (keep?.(el)) continue;
        h?.destroy?.(); delete el.__gkHydrated; delete el.dataset.gkReady; built.delete(el);
      }
    },
  };
}
