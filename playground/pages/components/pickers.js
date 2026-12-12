/* Pickers & tabs pages: the Components section 'pickers' in nav.js. Each key is one of its sub-page ids.
   Helpers every Components page uses come from ./shared.js; the data below is only for these pages.
   See kit.js for the page definition format. */
import { M, C, O, icon, esc, people, lorem, q } from '../../kit.js';
import { lit, arg, tlDay, tabsOf, watch, pressed, labelOf, say, TEAMS, rcLit } from './shared.js';

/* Date range picker demo data (relative to today, so the demo always looks current) */
const RP_T = {
  en: { locale: 'en-GB', none: 'Pick a start date', from: 'From', to: 'To', add: 'Add date', clear: 'Clear', apply: 'Apply', title: 'Pick dates',
    presets: [['This weekend', 'wk'], ['Next 3 days', 3], ['Next 7 days', 7], ['Next 30 days', 30]], words: {} },
  th: { locale: 'th-TH', none: 'เลือกวันเริ่มก่อน', from: 'วันรับ', to: 'วันคืน', add: 'เลือกวัน', clear: 'ล้าง', apply: 'ตกลง', title: 'เลือกวัน',
    presets: [['เสาร์–อาทิตย์นี้', 'wk'], ['3 วัน', 3], ['7 วัน', 7], ['30 วัน', 30]],
    words: { prev: 'เดือนก่อน', next: 'เดือนถัดไป', count: (n, u) => `${n} ${u === 'nights' ? 'คืน' : 'วัน'}`, pickEnd: 'เลือกวันสุดท้ายต่อได้เลย', picked: (t) => `เลือก ${t}`,
      blocked: 'มีวันที่ไม่ว่างอยู่ตรงกลาง', tooShort: (t) => `อย่างน้อย ${t}`, tooLong: (t) => `ไม่เกิน ${t}`, off: 'ไม่ว่าง', today: 'วันนี้' } },
};
const rpTaken = () => [tlDay(3), tlDay(4), { start: tlDay(12), end: tlDay(13) }];
const rpPresets = (lang) => RP_T[lang].presets.map(([label, v]) => {
  if (v !== 'wk') return { label, days: v };
  const d = new Date(), sat = (6 - d.getDay() + 7) % 7;
  return { label, start: tlDay(sat), end: tlDay(sat + 1) };
});

/* Time picker demo text */
const TP_TAKEN = ['09:00', '10:30', '11:00', '13:00', '13:30', '16:00', '18:30'];
const TP_T = {
  en: { title: 'Pick-up time', day: 'Friday, 12 December', pick: 'Choose a time', chosen: (t) => `Pick-up at ${t}`, go: 'Confirm', done: (t) => `Booked for ${t}`, words: {} },
  th: { title: 'เวลารับรถ', day: 'วันศุกร์ที่ 12 ธันวาคม', pick: 'เลือกเวลา', chosen: (t) => `รับรถเวลา ${t} น.`, go: 'ยืนยัน', done: (t) => `จองเวลา ${t} น. แล้ว`,
    words: { label: 'เวลา', morning: 'ช่วงเช้า', afternoon: 'ช่วงบ่าย', evening: 'ช่วงเย็น', taken: 'ไม่ว่าง', none: 'ไม่มีเวลาว่างแล้ว' } },
};

/* pagination page data: 240 made-up orders, and a small shop for the Thai example */
const PGN_NAMES = ['Ploy S.', 'Ken W.', 'Anna K.', 'Somchai P.', 'Mei L.', 'Tom R.', 'Nok J.', 'Lee W.', 'Sara M.', 'Jun T.', 'Yui H.', 'Max B.', 'Dao C.', 'Ben O.'];
const PGN_STATUS = [['Paid', 'good'], ['Paid', 'good'], ['Paid', 'good'], ['Pending', 'warn'], ['Refunded', 'plain']];
const PGN_ORDERS = Array.from({ length: 240 }, (_, i) => {
  const r = (k) => ((i + 1) * 7919 * (k + 3)) % 1000 / 1000;   // the same “random” numbers every time
  const d = new Date(2026, 11, 3); d.setDate(d.getDate() - Math.floor(i / 6));
  return { id: `#${10480 - i}`, name: PGN_NAMES[Math.floor(r(1) * PGN_NAMES.length)], date: d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }),
    amount: 180 + Math.round(r(2) * 46) * 50, status: PGN_STATUS[Math.floor(r(3) * PGN_STATUS.length)] };
});
const pgnRows = (page, size) => PGN_ORDERS.slice((page - 1) * size, page * size).map((o) => `<div class="cp-pagination-row"><span>${o.id}</span><b>${esc(o.name)}</b><span>${o.date}</span><span class="num">฿${o.amount.toLocaleString('en-US')}</span><span>${C.tag(o.status[0], o.status[1])}</span></div>`).join('');

/** Swap the rows (or tiles) of a page: the old ones fade, the new ones slide in from the side you went. */
const pgnSwap = (box, html, dir) => {
  box.innerHTML = html;
  if (M.RM() || !dir) return;
  M.g.fromTo(box.children, { x: dir * 14, opacity: 0 }, { x: 0, opacity: 1, duration: 0.36, stagger: 0.025, ease: 'power3.out', clearProps: 'transform,opacity' });
};
const PGN_GOODS = [['Helmet', 'หมวกกันน็อก', 'moto', 890], ['Rain jacket', 'เสื้อกันฝน', 'droplet', 450], ['Phone holder', 'ที่วางมือถือ', 'phone', 290], ['Gloves', 'ถุงมือ', 'heart', 220],
  ['Bike lock', 'กุญแจล็อกล้อ', 'lock', 390], ['Seat cover', 'ผ้าคลุมเบาะ', 'layers', 180], ['Tyre pump', 'ที่สูบลม', 'wrench', 520], ['Head light', 'ไฟหน้า', 'zap', 640], ['Backpack', 'กระเป๋าเป้', 'box', 990]];
const PGN_T = {
  th: { all: 'ทั้งหมด', fewer: 'ผลการค้นหา “หมวก”', none: 'ไม่พบสินค้า', model: (n) => `รุ่น ${n}`,
    words: { label: 'เลขหน้า', prev: 'หน้าก่อน', next: 'หน้าถัดไป', perPage: 'ต่อหน้า', none: 'ไม่พบสินค้า', page: (n) => `หน้า ${n}`, pageOf: (n, p) => `หน้า ${n} จาก ${p}`, info: (a, b, t) => `${a}–${b} จาก ${t} ชิ้น` } },
  en: { all: 'All', fewer: 'Results for “helmet”', none: 'Nothing found', model: (n) => `model ${n}`, words: null },
};
const pgnGood = (i, lang) => { const [en, th, ic, price] = PGN_GOODS[i % PGN_GOODS.length]; return { name: `${lang === 'th' ? th : en} ${PGN_T[lang].model(Math.floor(i / PGN_GOODS.length) + 1)}`, ic, price: price + (i % 4) * 40 }; };
const pgnTiles = (page, size, total, lang) => {
  if (!total) return `<p class="cp-pagination-empty">${esc(PGN_T[lang].none)}</p>`;
  const out = [];
  for (let i = (page - 1) * size; i < Math.min(page * size, total); i++) { const g = pgnGood(i, lang); out.push(`<div class="cp-pagination-tile"><span>${icon(g.ic)}</span><div><b>${esc(g.name)}</b><small>฿${g.price.toLocaleString('en-US')}</small></div></div>`); }
  return out.join('');
};

/* navbar page data: one rental site's bar in Thai or English */
const NB = {
  th: {
    brand: 'Gecko Rent', host: 'ลงทะเบียนร้านเช่า', search: 'ค้นหารถ ร้าน หรือจุดหมาย…', user: { name: 'พิมพ์ ว.', sub: 'สมาชิก' },
    links: [['home', 'หน้าแรก', 'home'], ['find', 'ค้นหารถเช่า', 'search'], ['guide', 'คู่มือจุดหมาย', 'pin'], ['help', 'ช่วยเหลือ', 'help']],
    quick: [['bookings', 'การจองของฉัน', 'การจอง', 'calendar', 2], ['messages', 'ข้อความ', 'ข้อความ', 'chat', 1], ['saved', 'ร้านที่บันทึก', 'บันทึก', 'heart', 0]],
    menu: [['reviews', 'รีวิวของฉัน', 'star'], ['profile', 'ข้อมูลส่วนตัว', 'user'], ['settings', 'การตั้งค่า', 'settings'], null, ['out', 'ออกจากระบบ', 'arrowR', 'bad']],
    words: { account: 'บัญชีของฉัน', menu: 'เมนู', search: 'ค้นหา', bell: 'การแจ้งเตือน', bellShort: 'แจ้งเตือน', theme: 'สลับโหมดสว่าง / มืด', signIn: 'เข้าสู่ระบบ', links: 'เมนูหลัก', locale: 'สกุลเงินและภาษา' },
    msg: 'ข้อความใหม่', went: 'ไปที่',
  },
  en: {
    brand: 'Gecko Rent', host: 'List your shop', search: 'Search bikes, shops or places…', user: { name: 'Pim W.', sub: 'Member' },
    links: [['home', 'Home', 'home'], ['find', 'Find a bike', 'search'], ['guide', 'Guides', 'pin'], ['help', 'Help', 'help']],
    quick: [['bookings', 'My bookings', 'Trips', 'calendar', 2], ['messages', 'Messages', 'Inbox', 'chat', 1], ['saved', 'Saved shops', 'Saved', 'heart', 0]],
    menu: [['reviews', 'My reviews', 'star'], ['profile', 'Profile', 'user'], ['settings', 'Settings', 'settings'], null, ['out', 'Sign out', 'arrowR', 'bad']],
    words: null, msg: 'New message', went: 'Went to',
  },
};
const nbOptions = (c) => {
  const T = NB[c.lang];
  return {
    variant: c.variant, brand: { name: T.brand, href: '#' }, current: 'home', theme: c.theme, sticky: false,
    links: T.links.map(([id, label, ic]) => ({ id, label, icon: ic, href: '#' + id })),
    quick: T.quick.map(([id, label, short, ic, count]) => ({ id, label, short, icon: ic, count, href: '#' + id })),
    search: { placeholder: T.search }, locale: { label: 'THB', flag: c.lang === 'th' ? '🇹🇭' : '🇬🇧' }, bell: { count: 2 },
    action: { label: T.host, icon: 'store', href: '#host' },
    user: c.signedIn ? { ...T.user, menu: T.menu.map((m) => (m ? { id: m[0], label: m[1], icon: m[2], tone: m[3] } : { divider: true })) } : null,
    signIn: { href: '#signin' }, words: T.words,
  };
};

/* breadcrumbs page data: a folder tree to click through, and shop categories in Thai or English */
const bcFolder = (name, kids = []) => ({ name, kids });
const bcTree = () => {
  const t = bcFolder('Home', [
    bcFolder('Projects', [
      bcFolder('2026', [
        bcFolder('Client work', [
          bcFolder('Riverside café — spring menu and opening week', [
            bcFolder('Menus', [bcFolder('Drafts', [bcFolder('Final v3')]), bcFolder('Printed')]),
            bcFolder('Photos'), bcFolder('Invoices'),
          ]),
          bcFolder('Bike rental website'),
        ]),
        bcFolder('Team handbook'),
      ]),
      bcFolder('2025'),
    ]),
    bcFolder('Shared', [bcFolder('Templates'), bcFolder('Brand kit')]),
    bcFolder('Archive'),
  ]);
  const ids = (f, pre) => { f.id = pre ? `${pre}/${f.name}` : 'home'; f.kids.forEach((k) => ids(k, f.id)); };
  ids(t, '');
  return t;
};
const bcCrumbs = (path) => path.map((f, i) => ({ id: f.id, label: f.name, ...(i ? {} : { icon: 'home' }) }));
const bcFiles = (f) => (f.kids.length
  ? f.kids.map((k, i) => `<button type="button" class="cp-breadcrumbs-file" data-i="${i}">${icon('folder')}<span>${esc(k.name)}</span><small>${k.kids.length ? `${k.kids.length} folder${k.kids.length > 1 ? 's' : ''}` : 'Empty'}</small></button>`).join('')
  : `<p class="cp-breadcrumbs-empty">${icon('folderOpen')}<span>This folder is empty</span></p>`);

/** Swap the folder list: going deeper it slides in from the right, going up from the left. */
const bcSwap = (box, html, dir) => {
  box.innerHTML = html;
  if (M.RM() || !dir) return;
  M.g.fromTo(box.children, { x: dir * 16, opacity: 0 }, { x: 0, opacity: 1, duration: 0.36, stagger: 0.03, ease: 'power3.out', clearProps: 'transform,opacity' });
};
const BC_SHOP = {
  th: { home: 'หน้าแรก', shop: 'ร้านค้า', scooters: 'สกู๊ตเตอร์', s125: 'สกู๊ตเตอร์ 125', parts: 'อะไหล่', brakes: 'ผ้าเบรกหน้า–หลัง ชุดใหญ่สำหรับทุกรุ่น', gear: 'อุปกรณ์ขับขี่', helmets: 'หมวกกันน็อก',
    go: 'ไปที่', words: { label: 'เส้นทางของหน้า', more: (n) => `แสดงอีก ${n} ระดับ` } },
  en: { home: 'Home', shop: 'Shop', scooters: 'Scooters', s125: 'Scooter 125', parts: 'Parts', brakes: 'Front and rear brake pads, full set for every model', gear: 'Riding gear', helmets: 'Helmets',
    go: 'Go to', words: null },
};
const BC_ROUTES = { brakes: ['home', 'shop', 'scooters', 's125', 'parts', 'brakes'], helmets: ['home', 'shop', 'gear', 'helmets'], s125: ['home', 'shop', 'scooters', 's125'], home: ['home'] };
const BC_ICONS = { home: 'home', shop: 'store', scooters: 'moto', gear: 'shirt' };
const bcRoute = (keys, lang, icons) => keys.map((k, i) => ({ id: k, label: BC_SHOP[lang][k], href: `#/${keys.slice(1, i + 1).join('/')}`, ...(icons && BC_ICONS[k] ? { icon: BC_ICONS[k] } : {}) }));
const selected = (el) => el.querySelector('[aria-selected="true"]')?.dataset.v;
const chipVals = (el) => M.$$('.gk-chip[aria-pressed="true"]', el).map((x) => x.dataset.v).join(',');
const RANGES = [['day', 'Day', 'sun'], ['week', 'Week', 'calendar'], ['month', 'Month', 'rota'], ['year', 'Year', 'layers']];
const RANGE_COUNTS = [3, 12, 40, 210];

/* segmented demo options: [id, label, icon?, count?] from the controls */
const segOpts = (c) => RANGES.slice(0, +c.count).map(([id, l, i], k) => (c.counts ? [id, l, c.icons ? i : null, RANGE_COUNTS[k]] : c.icons ? [id, l, i] : [id, l]));
const SHIFTS = [['all', 'All shifts', 'list'], ['morning', 'Morning', 'sun'], ['evening', 'Evening', 'coffee'], ['night', 'Night', 'moon']];
const SHIFT_N = { all: 24, morning: 9, evening: 8, night: 7 };
const TEAM_OF = ['design', 'eng', 'eng', 'support', 'design', 'support'];   // one per person in kit.people

/* ---------------- pickers: tabs panels ---------------- */
const TAB_ITEMS = [['overview', 'Overview'], ['activity', 'Activity', 3], ['files', 'Files', 12]];
const PANELS = {
  overview: () => `<p class="cp-muted">${lorem(2)}</p><div class="cp-row cp-row--start">${C.avs(people, 4)}<small class="cp-note">6 people on this project</small></div>`,
  activity: () => `<div class="cp-stack">${[[people[1], 'Moved “Launch plan” to Done'], [people[2], 'Left a comment on the brief'], [people[4], 'Uploaded 3 images']].map(([p, s]) => C.cell(p, s)).join('')}</div>`,
  files: () => `<div class="cp-stack">${[['Project brief', '2 pages'], ['Moodboard', '14 images'], ['Budget', 'Updated today']].map(([n, s]) => `<div class="cp-file"><span class="cp-file__icon">${icon('book')}</span><span class="gk-cell__text"><b>${n}</b><small>${s}</small></span></div>`).join('')}</div>`,
};
const AREAS = [['kitchen', 'Kitchen', 8], ['bar', 'Bar', 5], ['floor', 'Floor', 6], ['delivery', 'Delivery', 3], ['office', 'Office', 2], ['cleaning', 'Cleaning', 4], ['events', 'Events', 1]];
const areaTabs = (c) => {
  const list = AREAS.slice(0, c.n - 1);
  return [['all', 'All', list.reduce((s, a) => s + a[2], 0)], ...list].map(([id, l, n]) => (c.counts ? [id, l, n] : [id, l]));
};

/** Scroll a tab into the middle of its (scrolling) tab row, without moving the page. */
const centerTab = (row, b) => row.scrollTo({ left: b.offsetLeft - (row.clientWidth - b.offsetWidth) / 2, behavior: M.RM() ? 'auto' : 'smooth' });
const teamChips = (c) => [...(c.all ? [['all', 'All']] : []), ...TEAMS]
  .map(([id, l]) => [id, c.counts ? `${l} · ${id === 'all' ? people.length : TEAM_OF.filter((t) => t === id).length}` : l]);
const teamList = (v) => people.filter((_, i) => v === 'all' || TEAM_OF[i] === v).map((p) => `<div class="cp-views__item">${C.cell(p, p.role)}</div>`).join('');

/* pricing page data */
const PR_CUR = {
  usd: { format: { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }, locale: 'en-US', plans: [[0, 0], [12, 9], [29, 23]], year: (v) => `$${v * 12} billed yearly` },
  eur: { format: { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }, locale: 'de-DE', plans: [[0, 0], [11, 9], [27, 22]], year: (v) => `${v * 12} € billed yearly` },
  thb: { format: { style: 'currency', currency: 'THB', maximumFractionDigits: 0 }, locale: 'th-TH', plans: [[0, 0], [390, 290], [990, 790]], year: (v) => `฿${(v * 12).toLocaleString('en-US')} billed yearly` },
};
const PR_PLANS = [
  ['free', 'Free', 'Try it with one bike', ['5 bookings a month', 'Online calendar'], 'Start free'],
  ['shop', 'Shop', 'For a small rental shop', ['Unlimited bookings', 'Deposits and receipts', 'Email support'], 'Choose Shop'],
  ['fleet', 'Fleet', 'Several branches, one team', ['Everything in Shop', 'Branches and staff roles', 'Priority support'], 'Choose Fleet'],
];
const prPlans = (c) => PR_PLANS.map(([id, name, desc, features, action], i) => {
  const [m, y] = PR_CUR[c.cur].plans[i];
  return { id, name, desc, price: { month: m, year: y }, note: { month: m ? 'Billed monthly' : 'Free forever', year: y ? PR_CUR[c.cur].year(y) : 'Free forever' },
    ...(c.features ? { features } : {}), action, ...(i === 1 ? { featured: true, tag: 'Popular' } : {}) };
});
const prPeriods = (c) => [{ id: 'month', label: 'Monthly', per: '/mo' }, { id: 'year', label: 'Yearly', per: '/mo', ...(c.badge ? { badge: 'Save 20%' } : {}) }];
const PR_T = {
  th: {
    periods: [['day', 'รายวัน', '/วัน', ''], ['week', 'รายสัปดาห์', '/วัน', 'ประหยัด 15%'], ['month', 'รายเดือน', '/วัน', 'ประหยัด 35%']],
    plans: [['scoot', 'สกู๊ตเตอร์ 125', [350, 300, 230], 'หมวก 2 ใบ'], ['big', 'สกู๊ตเตอร์ 160', [550, 470, 360], 'มีกล่องท้าย', 'ยอดนิยม'], ['ebike', 'จักรยานไฟฟ้า', [250, 210, 160], 'ชาร์จฟรีที่ร้าน']],
    note: (p, v) => (p === 'day' ? 'จ่ายเป็นวัน' : p === 'week' ? `฿${(v * 7).toLocaleString('en-US')} ต่อสัปดาห์` : `฿${(v * 30).toLocaleString('en-US')} ต่อ 30 วัน`),
    words: { label: 'ระยะเวลาเช่า', showing: (p) => `แสดงราคา${p}`, was: 'ราคาเดิม', features: (name) => `${name} ได้รับ` }, action: 'จองรุ่นนี้', picked: (n, p) => `เลือก ${n} (${p})`,
  },
  en: {
    periods: [['day', 'Daily', '/day', ''], ['week', 'Weekly', '/day', 'Save 15%'], ['month', 'Monthly', '/day', 'Save 35%']],
    plans: [['scoot', 'Scooter 125', [350, 300, 230], '2 helmets'], ['big', 'Big scooter 160', [550, 470, 360], 'Top box included', 'Popular'], ['ebike', 'E-bike', [250, 210, 160], 'Free charging at the shop']],
    note: (p, v) => (p === 'day' ? 'Pay by the day' : p === 'week' ? `฿${(v * 7).toLocaleString('en-US')} a week` : `฿${(v * 30).toLocaleString('en-US')} for 30 days`),
    words: null, action: 'Book this one', picked: (n, p) => `Picked ${n} (${p})`,
  },
};
const prRent = (lang, n) => {
  const T = PR_T[lang], ps = T.periods.slice(0, n);
  return {
    periods: ps.map(([id, label, per, badge]) => ({ id, label, per, ...(badge ? { badge } : {}) })),
    plans: T.plans.map(([id, name, prices, desc, tag]) => ({ id, name, desc, price: Object.fromEntries(ps.map(([p], i) => [p, prices[i]])),
      note: (p) => T.note(p, prices[ps.findIndex(([x]) => x === p)]), action: T.action, ...(tag ? { tag, featured: true } : {}) })),
  };
};

export default {
  /* ======================================================================= pickers › seg */
  seg: {
    title: 'Segmented',
    lead: 'A row of options where exactly one is picked. The white thumb stretches toward the new choice, then snaps into place — the same stretchy indicator as the sidebar.',
    examples: [
      {
        title: 'Segmented control',
        desc: 'Click the options. The thumb follows, and the change fires <code>onChange</code>.',
        stage: { height: 190 },
        controls: [
          { type: 'seg', key: 'count', label: 'Options', options: [['2', '2'], ['3', '3'], ['4', '4']], value: '3' },
          { type: 'switch', key: 'icons', label: 'Icons', value: true },
          { type: 'switch', key: 'counts', label: 'Counts', value: false },
          { type: 'seg', key: 'size', label: 'Size', options: [['', 'Regular'], ['lg', 'Large']], value: '' },
        ],
        html: (c) => {
          const opts = segOpts(c);
          return `<div class="cp-col">${C.seg('range', opts, 'week', { size: c.size })}<p class="cp-note">Range: <b class="cp-out">Week</b></p></div>`;
        },
        mount: (stage) => {
          const out = stage.querySelector('.cp-out');
          watch(stage.querySelector('.gk-seg'), pressed, (v) => { out.textContent = labelOf(RANGES, v); M.flash(out); say(`Range: ${labelOf(RANGES, v)}`, { icon: 'calendar' }); });
        },
        code: (c) => {
          const opts = segOpts(c);
          return tabsOf(`import { seg, bindSeg } from '@gecko-ui-kit/components'

bar.innerHTML = seg('range', ${lit(opts)}, 'week'${arg({ size: c.size })})

bindSeg(bar, (name, value, button) => loadRange(value))`, C.seg('range', opts, 'week', { size: c.size }));
        },
      },
      {
        title: 'Switch a layout',
        desc: 'A common use: flip a list between rows and a grid. The items rise into their new places.',
        stage: { height: 330, center: true },
        controls: [
          { type: 'seg', key: 'start', label: 'Start with', options: [['list', 'List'], ['grid', 'Grid']], value: 'list' },
        ],
        html: (c) => `<div class="cp-box cp-box--wide">${C.seg('view', [['list', 'List', 'list'], ['grid', 'Grid', 'cards']], c.start)}
          <div class="cp-views ${c.start === 'grid' ? 'gk-is-grid' : ''}">${people.map((p) => `<div class="cp-views__item">${C.cell(p, p.role)}</div>`).join('')}</div></div>`,
        mount: (stage) => {
          const views = stage.querySelector('.cp-views');
          watch(stage.querySelector('.gk-seg'), pressed, (v) => {
            views.classList.toggle('gk-is-grid', v === 'grid');
            M.rise(views.children, { y: 10, stagger: 0.03, duration: 0.5 });
          });
        },
        code: (c) => tabsOf(`import { seg, bindSeg } from '@gecko-ui-kit/components'
import { rise } from '@gecko-ui-kit/motion'

toolbar.innerHTML = seg('view', [['list', 'List', 'list'], ['grid', 'Grid', 'cards']], ${q(c.start)})

bindSeg(toolbar, (name, value) => {
  items.classList.toggle('gk-is-grid', value === 'grid')
  rise(items.children, { y: 10, stagger: 0.03 })
})`, C.seg('view', [['list', 'List', 'list'], ['grid', 'Grid', 'cards']], c.start)),
      },
    ],
    api: [
      ['seg(name, options, value, { size })', 'Options are <code>\'id\'</code>, <code>[\'id\', \'Label\']</code> or <code>[\'id\', \'Label\', \'icon\']</code>. <code>size: \'lg\'</code> for a taller control.'],
      ['bindSeg(root, onChange)', 'Moves the thumb on click and keeps it in place on resize. <code>onChange(name, value, button)</code>.'],
      ['indicator / trackIndicator', 'The motion behind the thumb — see <a href="#/motion/indicator">Motion › Stretchy indicator</a>.'],
    ],
  },
  /* ======================================================================= pickers › pricing */
  pricing: {
    title: 'Pricing toggle',
    lead: 'Plan cards with a billing-period switch above them. Pick “Yearly” and the switch’s thumb <b>stretches across</b>, every price <b>rolls digit by digit</b> to its new number (or <b>counts</b> to it), the old price shows <b>crossed out</b>, the line under it slides to the new words and the “Save 20%” badge gives a little <b>pop</b>.',
    examples: [
      {
        title: 'Monthly or yearly',
        desc: 'Click the switch, or focus it and use ← →. “Choose …” buttons call <code>onSelect</code>. Change the currency to see <code>format</code> at work.',
        stage: { height: 560, pad: true, center: true },
        controls: [
          { type: 'seg', key: 'motion', label: 'Numbers', options: [['roll', 'Roll'], ['count', 'Count']], value: 'roll' },
          { type: 'seg', key: 'cur', label: 'Currency', options: [['usd', 'USD'], ['eur', 'EUR'], ['thb', 'THB']], value: 'usd' },
          { type: 'switch', key: 'strike', label: 'Old price crossed out', value: true },
          { type: 'switch', key: 'badge', label: '“Save 20%” badge', value: true },
          { type: 'switch', key: 'features', label: 'Feature lists', value: true },
          { type: 'switch', key: 'rm', label: 'Reduced motion', value: false },
          { type: 'button', key: 'flip', label: 'Switch period', icon: 'refresh', primary: true, run: (stage) => { const p = stage.__pr; p?.set(p.period === 'month' ? 'year' : 'month'); } },
        ],
        html: () => '<div class="cp-pr"></div>',
        mount: (stage, c) => {
          M.reduceMotion(c.rm ? true : null);
          const cur = PR_CUR[c.cur];
          const pr = stage.__pr = C.pricingToggle(stage.querySelector('.cp-pr'), {
            periods: prPeriods(c), plans: prPlans(c), value: 'month', format: cur.format, locale: cur.locale, motion: c.motion, strike: c.strike,
            onChange: (p) => say(p === 'year' ? 'Yearly prices' : 'Monthly prices', { icon: 'calendar' }),
            onSelect: (plan, p) => say(`${plan.name}, billed ${p === 'year' ? 'yearly' : 'monthly'}`, { icon: 'check', tone: 'good' }),
          });
          return () => { pr.destroy(); stage.__pr = null; M.reduceMotion(null); };
        },
        code: (c) => {
          const cur = PR_CUR[c.cur], plans = prPlans(c);
          const planLit = (p) => `    {
      id: ${q(p.id)}, name: ${q(p.name)}, desc: ${q(p.desc)},${p.featured ? ` featured: true, tag: ${q(p.tag)},` : ''}
      price: { month: ${p.price.month}, year: ${p.price.year} },
      note: { month: ${q(p.note.month)}, year: ${q(p.note.year)} },${p.features ? `
      features: ${lit(p.features)},` : ''}
      action: ${q(p.action)},
    },`;
          return tabsOf(`import { pricingToggle } from '@gecko-ui-kit/components'
${c.rm ? "import { reduceMotion } from '@gecko-ui-kit/motion'\n\nreduceMotion(true)   // the new prices simply appear\n" : ''}
const prices = pricingToggle(document.querySelector('#prices'), {
  periods: [
    { id: 'month', label: 'Monthly', per: '/mo' },
    { id: 'year', label: 'Yearly', per: '/mo'${c.badge ? ", badge: 'Save 20%'" : ''} },
  ],
  plans: [
${plans.map(planLit).join('\n')}
  ],
  format: { style: 'currency', currency: ${q(cur.format.currency)}, maximumFractionDigits: 0 },   // Intl options, or (value) => text
  locale: ${q(cur.locale)},${c.motion === 'count' ? `
  motion: 'count',                  // count to the new number instead of rolling each digit` : ''}${c.strike ? '' : `
  strike: false,                    // no crossed-out monthly price on “Yearly”`}
  onSelect: (plan, period) => startCheckout(plan.id, period),
})
// prices.period · prices.set('year') · prices.destroy()`,
          '<div id="prices"></div>',
          `/* prices use the odometer: load motion.css too */
@import '@gecko-ui-kit/motion/motion.css';
#prices .gk-pricing { --gk-pr-min: 220px; }          /* narrowest plan card */
#prices .gk-pricing__amount { font-size: 44px; }`);
        },
      },
      {
        title: 'Rent by the day, week or month (Thai or English)',
        desc: 'Any number of periods. Here the price per day drops for longer rentals, each period has its own badge and the note is a function. Every word read out comes from <code>words</code>.',
        stage: { height: 460, pad: true, center: true },
        controls: [
          { type: 'seg', key: 'lang', label: 'Language', options: [['th', 'ไทย'], ['en', 'English']], value: 'th' },
          { type: 'seg', key: 'n', label: 'Periods', options: [['2', '2'], ['3', '3']], value: '3' },
        ],
        html: () => '<div class="cp-pr"></div>',
        mount: (stage, c) => {
          const T = PR_T[c.lang], d = prRent(c.lang, +c.n);
          const pr = C.pricingToggle(stage.querySelector('.cp-pr'), {
            ...d, value: 'day', format: (v) => `฿${v.toLocaleString('en-US')}`, ...(T.words ? { words: T.words } : {}),
            onSelect: (plan, p) => say(T.picked(plan.name, d.periods.find((x) => x.id === p).label), { icon: 'moto', tone: 'good' }),
          });
          return () => pr.destroy();
        },
        code: (c) => {
          const th = c.lang === 'th', T = PR_T[c.lang], d = prRent(c.lang, +c.n);
          return tabsOf(`import { pricingToggle } from '@gecko-ui-kit/components'

const rates = pricingToggle(document.querySelector('#rates'), {
  periods: [
${d.periods.map((p) => `    ${rcLit(p)},`).join('\n')}
  ],
  plans: [
${T.plans.map(([id, name, prices, desc, tag]) => `    { id: ${q(id)}, name: ${q(name)}, desc: ${q(desc)},${tag ? ` tag: ${q(tag)}, featured: true,` : ''} price: { ${d.periods.map((p, i) => `${p.id}: ${prices[i]}`).join(', ')} },
      note: (period, plan) => noteFor(period, plan), action: ${q(T.action)} },`).join('\n')}
  ],
  format: (v) => '฿' + v.toLocaleString('en-US'),${th ? `
  words: {
    label: 'ระยะเวลาเช่า',                        // the switch's name for screen readers
    showing: (period) => 'แสดงราคา' + period,      // read out after a change
    was: 'ราคาเดิม',                               // before the crossed-out price
    features: (plan) => plan + ' ได้รับ',
  },` : ''}
  onSelect: (plan, period) => book(plan.id, period),
})`,
          '<div id="rates"></div>');
        },
      },
    ],
    api: [
      ['pricingToggle(el, { periods, plans, value, format, locale, motion, strike, words, onChange, onSelect })', '<code>periods</code>: <code>[{ id, label, per, badge }]</code> — <code>per</code> is the small text after the price (“/mo”), <code>badge</code> sits in the switch (“Save 20%”). <code>plans</code>: <code>[{ id, name, desc, price: { [periodId]: number | text }, note, features, action, featured, tag }]</code>; <code>note</code> is <code>{ [periodId]: text }</code> or <code>(periodId, plan) =&gt; text</code>. <code>format</code> is Intl.NumberFormat options or <code>(value, periodId, plan) =&gt; text</code>.'],
      ["motion: 'roll' | 'count'", '<code>roll</code> (default) turns each digit like a meter (<a href="#/motion/odometer">odometer</a>); <code>count</code> counts from the old number to the new one (<a href="#/motion/count">count</a>). The cards start one after the other.'],
      ['strike: true', 'On any period after the first, the first period’s price shows crossed out beside the new one when it was higher.'],
      ['onChange(periodId, prices) · onSelect(plan, periodId, prices)', '<code>onSelect</code> runs when a plan’s <code>action</code> button is pressed.'],
      ['prices.period · prices.set(periodId, { silent }) · prices.destroy()', '<code>set</code> switches from code and rolls the prices.'],
      ['words: { label, showing(periodLabel), was, features(planName) }', 'What screen readers hear: the switch’s name, the line read after a change, the word before the old price and the name of each feature list.'],
    ],
    notes: '<p>The switch is a row of buttons with <code>aria-pressed</code> in a labelled group; ← → Home End move between periods. Each plan is a <code>&lt;section&gt;</code> named by its heading. Screen readers get each price as plain text (never the rolling digits), the crossed-out price starts with “Was”, and a polite live region says “Showing yearly prices” after a change. Prices need <code>@gecko-ui-kit/motion/motion.css</code> for the rolling digits. With reduced motion the new prices, notes and badges simply appear.</p>',
  },
  /* ======================================================================= pickers › tabs */
  tabs: {
    title: 'Tabs',
    lead: 'Tabs switch between views of the same thing. The underline stretches to the tab you pick, and tabs can carry a small count badge.',
    examples: [
      {
        title: 'Tabs with a panel',
        desc: 'Click a tab. The line follows, the panel swaps, and <code>onChange</code> shows a toast.',
        stage: { height: 300 },
        controls: [
          { type: 'switch', key: 'counts', label: 'Count badges', value: true },
          { type: 'select', key: 'start', label: 'Start on', options: TAB_ITEMS.map(([id, l]) => [id, l]), value: 'overview' },
        ],
        html: (c) => `<div class="cp-box cp-box--wide">${C.tabs(TAB_ITEMS.map(([id, l, n]) => (c.counts && n ? [id, l, n] : [id, l])), c.start, { name: 'project' })}<div class="cp-tabpanel">${PANELS[c.start]()}</div></div>`,
        mount: (stage) => {
          const panel = stage.querySelector('.cp-tabpanel');
          watch(stage.querySelector('.gk-tabs'), selected, (v) => {
            panel.innerHTML = PANELS[v]();
            M.rise(panel.children, { y: 10, stagger: 0.05, duration: 0.5 });
            say(`Opened ${labelOf(TAB_ITEMS, v)}`, { icon: 'layers' });
          });
        },
        code: (c) => {
          const items = TAB_ITEMS.map(([id, l, n]) => (c.counts && n ? [id, l, n] : [id, l]));
          return tabsOf(`import { tabs, bindTabs } from '@gecko-ui-kit/components'
import { rise } from '@gecko-ui-kit/motion'

head.innerHTML = tabs(${lit(items)}, ${q(c.start)}, { name: 'project' })

bindTabs(head, (name, value) => {
  panel.innerHTML = renderPanel(value)
  rise(panel.children, { y: 10 })
})`, C.tabs(items, c.start, { name: 'project' }));
        },
      },
      {
        title: 'Lots of tabs',
        desc: 'When the tabs don’t fit, the row scrolls sideways (swipe on a phone). The picked tab slides into the middle.',
        stage: { height: 200 },
        controls: [
          { type: 'range', key: 'n', label: 'Tabs', min: 3, max: 8, step: 1, value: 7 },
          { type: 'switch', key: 'counts', label: 'Count badges', value: false },
        ],
        html: (c) => `<div class="cp-box cp-tabsnarrow">${C.tabs(areaTabs(c), 'all', { name: 'area' })}<p class="cp-note">Showing: <b class="cp-out">All areas</b></p></div>`,
        mount: (stage) => {
          const row = stage.querySelector('.gk-tabs'), out = stage.querySelector('.cp-out');
          watch(row, selected, (v) => {
            centerTab(row, row.querySelector(`[data-v="${v}"]`));
            out.textContent = v === 'all' ? 'All areas' : labelOf(AREAS, v); M.flash(out);
          });
        },
        code: (c) => tabsOf(`import { tabs, bindTabs } from '@gecko-ui-kit/components'

// .gk-tabs scrolls sideways by itself when the tabs don't fit (the scrollbar is hidden)
head.innerHTML = tabs(${lit(areaTabs(c))}, 'all', { name: 'area' })
const row = head.querySelector('.gk-tabs')

bindTabs(head, (name, value, button) => {
  // slide the picked tab into the middle of the row (without scrolling the page)
  row.scrollTo({ left: button.offsetLeft - (row.clientWidth - button.offsetWidth) / 2, behavior: 'smooth' })
  showArea(value)
})`, C.tabs(areaTabs(c), 'all', { name: 'area' })),
      },
    ],
    api: [
      ['tabs(items, value, { name })', 'Items are <code>[\'id\', \'Label\']</code> or <code>[\'id\', \'Label\', count]</code>. A count adds a badge.'],
      ['bindTabs(root, onChange)', 'Sets <code>aria-selected</code>, stretches the line, keeps it in place on resize. <code>onChange(name, value, button)</code>.'],
      ['Links as tabs', 'Use <code>&lt;a aria-current="page"&gt;</code> inside <code>.gk-tabs</code> with a <code>.gk-tabs__line</code> for page-level tabs.'],
    ],
  },
  /* ======================================================================= pickers › chips */
  chips: {
    title: 'Chips & filters',
    lead: 'Chips are small buttons that filter a list. Pick one, or turn on “many” so each chip switches on and off by itself.',
    examples: [
      {
        title: 'Chips',
        desc: 'Pick a filter. With “Pick many” on, each chip toggles on its own.',
        stage: { height: 180 },
        controls: [
          { type: 'switch', key: 'multi', label: 'Pick many', value: false },
          { type: 'switch', key: 'icons', label: 'Icons', value: true },
        ],
        html: (c) => {
          const items = (c.multi ? SHIFTS.slice(1) : SHIFTS).map(([id, l, i]) => (c.icons ? [id, l, i] : [id, l]));
          const n = c.multi ? SHIFT_N.morning : SHIFT_N.all;
          return `<div class="cp-col">${C.chips(items, c.multi ? ['morning'] : 'all', { name: 'shift', multi: c.multi })}<p class="cp-note"><b class="cp-out">${n}</b> shifts match</p></div>`;
        },
        mount: (stage) => {
          const out = stage.querySelector('.cp-out');
          watch(stage.querySelector('.gk-chips'), chipVals, (v) => {
            const ids = v ? v.split(',') : [];
            out.textContent = ids.reduce((s, id) => s + SHIFT_N[id], 0); M.flash(out);
            say(ids.length ? `Filter: ${ids.map((id) => labelOf(SHIFTS, id)).join(', ')}` : 'No filter', { icon: 'filter' });
          });
        },
        code: (c) => {
          const items = (c.multi ? SHIFTS.slice(1) : SHIFTS).map(([id, l, i]) => (c.icons ? [id, l, i] : [id, l]));
          const val = c.multi ? ['morning'] : 'all';
          return tabsOf(`import { chips, bindChips } from '@gecko-ui-kit/components'

filters.innerHTML = chips(${lit(items)}, ${lit(val)}, { name: 'shift'${c.multi ? ', multi: true' : ''} })

// value is ${c.multi ? 'an array of ids' : 'one id'}
bindChips(filters, (name, value) => showShifts(value))`, C.chips(items, val, { name: 'shift', multi: c.multi }));
        },
      },
      {
        title: 'Filter a list',
        desc: 'Pick a team and the list below changes, with the new people rising in.',
        stage: { height: 330 },
        controls: [
          { type: 'switch', key: 'all', label: '“All” chip', value: true },
          { type: 'switch', key: 'counts', label: 'Counts on chips', value: false },
        ],
        html: (c) => `<div class="cp-box cp-box--wide">${C.chips(teamChips(c), c.all ? 'all' : 'design', { name: 'team' })}<div class="cp-views cp-chiplist">${teamList(c.all ? 'all' : 'design')}</div></div>`,
        mount: (stage) => {
          const list = stage.querySelector('.cp-chiplist');
          watch(stage.querySelector('.gk-chips'), pressed, (v) => { list.innerHTML = teamList(v); M.rise(list.children, { y: 10, stagger: 0.04, duration: 0.5 }); });
        },
        code: (c) => tabsOf(`import { chips, cell, bindChips } from '@gecko-ui-kit/components'
import { rise } from '@gecko-ui-kit/motion'

bar.innerHTML = chips(${lit(teamChips(c))}, ${q(c.all ? 'all' : 'design')}, { name: 'team' })

// people = [{ name, ini, tone, role, team: 'design' }, …]
bindChips(bar, (name, team) => {
  const shown = people.filter((p) => ${c.all ? "team === 'all' || " : ''}p.team === team)
  list.innerHTML = shown.map((p) => cell(p, p.role)).join('')
  rise(list.children, { y: 10 })   // the new list rises in
})`, C.chips(teamChips(c), c.all ? 'all' : 'design', { name: 'team' })),
      },
    ],
    api: [
      ['chips(items, value, { name, multi })', 'Filter chips. Items are <code>[\'id\', \'Label\']</code> or <code>[\'id\', \'Label\', \'icon\']</code>. With <code>multi</code>, value is an array.'],
      ['bindChips(root, onChange)', 'Toggles <code>aria-pressed</code> with a pop. <code>onChange(name, value, button)</code>.'],
      ['rise(els, { y })', 'From <code>@gecko-ui-kit/motion</code>: bring the filtered items in gently.'],
    ],
  },
  /* ======================================================================= pickers › date */
  date: {
    title: 'Date range',
    lead: 'A month calendar for one date, or a start and an end. Tap a start date, then move over the days: a light band and a small tag follow you and count the days (or nights). Tap the end and the band <b>fills in like ink</b> from start to end. Days that are taken are struck out, and a range cannot run across them: the tag turns red and the day shakes.',
    examples: [
      {
        title: 'Calendar',
        desc: 'Pick a start, then an end. Struck-out days are taken (try a range across one). Keyboard: arrows move a day or a week, Page Up / Page Down a month, Enter picks.',
        stage: { height: 520, center: true, pad: true },
        controls: [
          { type: 'seg', key: 'mode', label: 'Pick', options: [['range', 'Start and end'], ['single', 'One date']], value: 'range' },
          { type: 'seg', key: 'months', label: 'Months shown', options: [['1', '1'], ['2', '2']], value: '2' },
          { type: 'seg', key: 'count', label: 'Count', options: [['days', 'Days'], ['nights', 'Nights']], value: 'days' },
          { type: 'seg', key: 'week', label: 'Week starts', options: [['1', 'Monday'], ['0', 'Sunday']], value: '1' },
          { type: 'seg', key: 'lang', label: 'Language', options: [['en', 'English'], ['th', 'ไทย']], value: 'en' },
          { type: 'switch', key: 'taken', label: 'Some days taken', value: true },
          { type: 'range', key: 'minDays', label: 'Shortest range', min: 1, max: 7, step: 1, value: 1 },
          { type: 'switch', key: 'rm', label: 'Reduced motion', value: false },
          { type: 'button', key: 'clear', label: 'Clear', icon: 'close', run: (stage) => stage.querySelector('.cp-rp').__dp?.clear() },
          { type: 'button', key: 'today', label: 'This month', icon: 'calendar', primary: true, run: (stage) => stage.querySelector('.cp-rp').__dp?.go(tlDay(0)) },
        ],
        html: () => '<div class="cp-rp-wrap"><div class="gk-card cp-rp"></div><p class="cp-rp-out" aria-live="polite"></p></div>',
        mount: (stage, c) => {
          const T = RP_T[c.lang], box = stage.querySelector('.cp-rp'), out = stage.querySelector('.cp-rp-out');
          M.reduceMotion(c.rm ? true : null);
          const show = (v) => { out.textContent = v.start ? C.formatRange(v, { locale: T.locale, count: c.count, words: T.words }) : T.none; };
          const dp = C.dateRange(box, {
            mode: c.mode, months: +c.months, count: c.count, weekStart: +c.week, locale: T.locale, words: T.words, minDays: c.minDays,
            min: tlDay(0), disabled: c.taken ? rpTaken() : [],
            value: c.mode === 'single' ? tlDay(1) : { start: tlDay(6), end: tlDay(9) },
            onChange: show,
          });
          show(dp.value);
          box.__dp = dp;
          return () => { dp.destroy(); M.reduceMotion(null); };
        },
        code: (c) => {
          const T = RP_T[c.lang];
          const opts = [
            c.mode === 'single' ? "mode: 'single'" : '', +c.months !== 1 ? `months: ${c.months}` : '', c.count === 'nights' ? "count: 'nights'" : '',
            +c.week === 0 ? 'weekStart: 0' : '', c.lang === 'th' ? "locale: 'th-TH'" : '', c.minDays > 1 ? `minDays: ${c.minDays}` : '',
          ].filter(Boolean);
          return tabsOf(`import { dateRange, formatRange } from '@gecko-ui-kit/components'
${c.rm ? "import { reduceMotion } from '@gecko-ui-kit/motion'\n\nreduceMotion(true)   // no ink fill or sliding months\n" : ''}
const dp = dateRange(document.querySelector('#dates'), {
  ${opts.length ? opts.join(', ') + ',\n  ' : ''}min: today,                                  // 'YYYY-MM-DD'; earlier days can't be picked${c.taken ? `
  disabled: ['2026-12-07', '2026-12-08', { start: '2026-12-16', end: '2026-12-17' }],   // or (date) => isTaken(date)` : ''}
  value: ${c.mode === 'single' ? "'2026-12-05'" : "{ start: '2026-12-10', end: '2026-12-13' }"},${c.lang === 'th' ? `
  words: { count: (n, unit) => n + (unit === 'nights' ? ' คืน' : ' วัน'), blocked: 'มีวันที่ไม่ว่างอยู่ตรงกลาง' /* … */ },` : ''}
  onChange: (v) => {                            // { start, end, count }; end is null until it is picked
    label.textContent = formatRange(v${c.lang === 'th' || c.count === 'nights' ? `, { ${[c.lang === 'th' ? "locale: 'th-TH'" : '', c.count === 'nights' ? "count: 'nights'" : ''].filter(Boolean).join(', ')} }` : ''})
  },
})

// dp.value · dp.set({ start, end }) · dp.clear() · dp.go(+1 | -1 | '2027-01-01')`,
          `<div id="dates" class="gk-card"></div>
<p id="label"></p>`,
          `/* bigger days (the default is 40px; 44px on phones) */
#dates { --gk-rp-cell: 44px; }`);
        },
      },
      {
        title: 'In a field',
        desc: 'A field that opens the calendar: a pop-over on a computer, a sheet from the bottom on a phone. Quick picks on the side, Apply to keep it.',
        stage: { height: 260, center: true, pad: true },
        controls: [
          { type: 'seg', key: 'lang', label: 'Language', options: [['en', 'English'], ['th', 'ไทย']], value: 'th' },
          { type: 'seg', key: 'count', label: 'Count', options: [['days', 'Days'], ['nights', 'Nights']], value: 'days' },
          { type: 'switch', key: 'presets', label: 'Quick picks', value: true },
        ],
        html: (c) => { const T = RP_T[c.lang]; return `<button type="button" class="cp-rp-field" aria-haspopup="dialog"><span><small>${esc(T.from)}</small><b data-k="s">${esc(T.add)}</b></span>${icon('arrowR')}<span><small>${esc(T.to)}</small><b data-k="e">—</b></span><em></em></button>`; },
        mount: (stage, c) => {
          const T = RP_T[c.lang], field = stage.querySelector('.cp-rp-field');
          let value = { start: tlDay(5), end: tlDay(8) };   // clear of the taken days
          const day = (v) => new Intl.DateTimeFormat(T.locale, { weekday: 'short', day: 'numeric', month: 'short' }).format(new Date(`${v}T00:00`));
          const show = () => {
            field.querySelector('[data-k="s"]').textContent = value.start ? day(value.start) : T.add;
            field.querySelector('[data-k="e"]').textContent = value.end ? day(value.end) : '—';
            const n = value.end ? (c.count === 'nights' ? 0 : 1) + Math.round((new Date(value.end) - new Date(value.start)) / 864e5) : 0;
            field.querySelector('em').textContent = n ? (T.words.count || ((k, u) => `${k} ${u === 'nights' ? (k === 1 ? 'night' : 'nights') : k === 1 ? 'day' : 'days'}`))(n, c.count) : '';
          };
          show();
          const open = () => {
            let dp = null;
            const body = '<div class="cp-rp-pick"></div>';
            const foot = `<button type="button" class="gk-btn" data-x="clear">${esc(T.clear)}</button><button type="button" class="gk-btn gk-btn--primary" data-x="apply">${esc(T.apply)}</button>`;
            const mount = (el, close) => {
              dp = C.dateRange(el.querySelector('.cp-rp-pick'), { months: 2, count: c.count, locale: T.locale, words: T.words, min: tlDay(0), disabled: rpTaken(), value, presets: c.presets ? rpPresets(c.lang) : [] });
              el.querySelector('[data-x="clear"]').addEventListener('click', () => dp.clear());
              el.querySelector('[data-x="apply"]').addEventListener('click', () => { const v = dp.value; if (v.start && v.end) { value = v; show(); M.pop(field); } close(); });
            };
            if (innerWidth < O.config.mobile) O.modal({ title: T.title, body, foot, onMount: mount });
            else O.popover(field, (close) => `<div class="cp-rp-pop">${body}<div class="cp-rp-pop__foot">${foot}</div></div>`, { label: T.title, onMount: mount });
          };
          field.addEventListener('click', open);
          return () => field.removeEventListener('click', open);
        },
        code: (c) => {
          const th = c.lang === 'th';
          return tabsOf(`import { dateRange, formatRange } from '@gecko-ui-kit/components'
import { popover, modal, config } from '@gecko-ui-kit/overlays'

let value = { start: null, end: null }

field.addEventListener('click', () => {
  let dp
  const body = '<div class="pick"></div>'
  const foot = '<button class="gk-btn" data-x="clear">${th ? 'ล้าง' : 'Clear'}</button><button class="gk-btn gk-btn--primary" data-x="apply">${th ? 'ตกลง' : 'Apply'}</button>'
  const onMount = (el, close) => {
    dp = dateRange(el.querySelector('.pick'), {
      months: 2, value, min: today,${c.count === 'nights' ? " count: 'nights'," : ''}${th ? " locale: 'th-TH'," : ''}
      disabled: takenDays,                      // e.g. dates this item is already booked${c.presets ? `
      presets: [{ label: '${th ? '7 วัน' : 'Next 7 days'}', days: 7 }, { label: '${th ? '30 วัน' : 'Next 30 days'}', days: 30 }],` : ''}
    })
    el.querySelector('[data-x="clear"]').onclick = () => dp.clear()
    el.querySelector('[data-x="apply"]').onclick = () => { value = dp.value; field.textContent = formatRange(value${th || c.count === 'nights' ? `, { ${[th ? "locale: 'th-TH'" : '', c.count === 'nights' ? "count: 'nights'" : ''].filter(Boolean).join(', ')} }` : ''}); close() }
  }
  // a pop-over on a computer, a sheet from the bottom on a phone
  if (innerWidth < config.mobile) modal({ title: '${th ? 'เลือกวัน' : 'Pick dates'}', body, foot, onMount })
  else popover(field, body + '<footer>' + foot + '</footer>', { onMount })
})`,
          `<button type="button" id="field" class="gk-input" aria-haspopup="dialog">${th ? 'เลือกวัน' : 'Pick dates'}</button>`,
          `/* the calendar takes any width; two months drop to one when there is no room */
.gk-pop .pick { padding: 12px; }`);
        },
      },
    ],
    api: [
      ['dateRange(el, { mode, value, months, min, max, disabled, count, minDays, maxDays, presets, locale, weekStart, words, onChange, onInvalid })', '<code>mode</code>: range · single. <code>disabled</code>: dates, <code>{ start, end }</code> spans or a function. <code>count</code>: days (4–7 Dec = 4) or nights (= 3); <code>minDays</code> / <code>maxDays</code> use the same unit.'],
      ['blockSpan: true', 'A range may not run across a day that is not free (with nights, the day you leave may be taken).'],
      ['presets: [{ label, days } | { label, start, end }]', 'Quick picks beside the calendar (a row you can scroll on phones). <code>days</code> counts from today.'],
      ['onChange({ start, end, count }) · onInvalid(reason)', 'Dates are <code>YYYY-MM-DD</code> strings. <code>end</code> is null while the end is still to be picked. Reasons: blocked · short · long · off.'],
      ['dp.value · dp.set(v) · dp.clear() · dp.go(+1 | date) · dp.destroy()', 'Read or change it from code; <code>go</code> slides to another month.'],
      ['formatRange(v, { locale, count, words })', 'A short label for a field: “4–7 Dec 2026 · 4 days”.'],
      ['--gk-rp-cell', 'Size of one day (40px, 44px on phones).'],
    ],
    notes: '<p>Every day is a button with its full date as its name (and “not available” when it is taken). Only one day takes Tab; the arrow keys move from there, Page Up / Page Down change month, and a hidden status line says what was picked. Month and weekday names come from the browser for the locale you give, so <code>th-TH</code> shows Thai names and the Buddhist year. With reduced motion there is no fill or sliding.</p>',
  },
  /* ======================================================================= pickers › time */
  time: {
    title: 'Time picker',
    lead: 'Two looks. <b>Wheel</b>: hour and minute columns you scroll, drag or flick like a phone’s clock; the numbers curve away round a drum and it always settles on an allowed time. <b>Slots</b>: a grid of times where the highlight slides from the old one to the new one, and taken times are crossed out.',
    examples: [
      {
        title: 'Wheel',
        desc: 'Scroll, drag or flick a column, or click a number. With the keyboard: Tab to a column, then the arrow keys.',
        stage: { height: 330, center: true, pad: true },
        controls: [
          { type: 'seg', key: 'step', label: 'Minutes go up by', options: [['1', '1'], ['5', '5'], ['15', '15']], value: '5' },
          { type: 'seg', key: 'h12', label: 'Clock', options: [['24', '24-hour'], ['12', '12-hour']], value: '24' },
          { type: 'seg', key: 'hours', label: 'Hours', options: [['all', 'All day'], ['open', '08:00 – 20:00']], value: 'open' },
          { type: 'switch', key: 'lunch', label: 'Lunch break taken (12:00 – 13:00)', value: true },
          { type: 'switch', key: 'rm', label: 'Reduced motion', value: false },
          { type: 'button', key: 'set', label: 'Set to 13:30', icon: 'clock', run: (stage) => stage.querySelector('.cp-tp').__tp?.set('13:30') },
        ],
        html: () => '<div class="cp-tp-wrap"><div class="cp-tp"></div><p class="cp-tp-out"></p></div>',
        mount: (stage, c) => {
          const box = stage.querySelector('.cp-tp'), out = stage.querySelector('.cp-tp-out');
          M.reduceMotion(c.rm ? true : null);
          const show = (v, tp) => { out.innerHTML = `value: <code>${esc(JSON.stringify(v))}</code> · ${esc(tp.format(v))}`; };
          const tp = C.timePicker(box, { value: '09:30', step: +c.step, hour12: c.h12 === '12', ...(c.hours === 'open' ? { min: '08:00', max: '20:00' } : {}), disabled: c.lunch ? (t) => t >= '12:00' && t < '13:00' : null, onChange: show });
          box.__tp = tp; show(tp.value, tp);
          return () => { tp.destroy(); M.reduceMotion(null); };
        },
        code: (c) => {
          const opts = [`value: '09:30',`, +c.step !== 5 ? `step: ${c.step},` : '', c.h12 === '12' ? 'hour12: true,                       // shows 9:30 AM; the value stays 24-hour' : '',
            c.hours === 'open' ? "min: '08:00', max: '20:00'," : '', c.lunch ? "disabled: (t) => t >= '12:00' && t < '13:00',   // or a list: ['12:00', '12:30']" : ''].filter(Boolean);
          return tabsOf(`import { timePicker } from '@gecko-ui-kit/components'
${c.rm ? "import { reduceMotion } from '@gecko-ui-kit/motion'\n\nreduceMotion(true)   // no drum curve, it jumps instead of gliding\n" : ''}
const tp = timePicker(document.querySelector('#time'), {
  ${opts.join('\n  ')}
  onChange: (value) => save(value),   // '09:30'
})
// tp.value · tp.set('13:30') · tp.setDisabled([…]) · tp.format() → '${c.h12 === '12' ? '9:30 AM' : '09:30'}'`,
          `<div id="time"></div>`,
          `/* row height and how many rows show */
#time { --gk-tp-item: 38px; --gk-tp-rows: 5; }`);
        },
      },
      {
        title: 'Time slots',
        desc: 'Choosing a time for a booking: taken times are crossed out and the highlight slides to your choice. Arrow keys move between times.',
        stage: { height: 560, pad: true },
        controls: [
          { type: 'seg', key: 'lang', label: 'Language', options: [['th', 'ไทย'], ['en', 'English']], value: 'th' },
          { type: 'seg', key: 'step', label: 'Every', options: [['30', '30 min'], ['60', 'Hour']], value: '30' },
          { type: 'switch', key: 'taken', label: 'Some times taken', value: true },
          { type: 'switch', key: 'h12', label: '12-hour clock', value: false },
        ],
        html: (c) => { const T = TP_T[c.lang]; return `<div class="gk-card cp-tp-card"><h3>${esc(T.title)}</h3><small>${esc(T.day)}</small><div class="cp-tp-slots"></div><div class="cp-tp-foot"><span class="cp-tp-pick">${esc(T.pick)}</span>${C.btn(T.go, { variant: 'primary', icon: 'check' })}</div></div>`; },
        mount: (stage, c) => {
          const T = TP_T[c.lang], card = stage.querySelector('.cp-tp-card'), pick = card.querySelector('.cp-tp-pick'), go = card.querySelector('.gk-btn');
          go.disabled = true;
          const tp = C.timePicker(card.querySelector('.cp-tp-slots'), { look: 'slots', step: +c.step, min: '08:00', max: '19:00', hour12: c.h12, disabled: c.taken ? TP_TAKEN : null, words: T.words,
            onChange: (v) => { go.disabled = !v; pick.textContent = v ? T.chosen(tp.format(v)) : T.pick; if (v) M.pop(pick); } });
          go.addEventListener('click', () => O.toast(T.done(tp.format()), { icon: 'check' }));
          return () => tp.destroy();
        },
        code: (c) => {
          const th = c.lang === 'th';
          return tabsOf(`import { timePicker } from '@gecko-ui-kit/components'

const tp = timePicker(document.querySelector('#slots'), {
  look: 'slots',
  min: '08:00', max: '19:00',${+c.step !== 30 ? `\n  step: ${c.step},` : ''}${c.h12 ? '\n  hour12: true,' : ''}${c.taken ? `\n  disabled: booked,                     // e.g. ['09:00', '10:30', …] from your server` : ''}${th ? `
  words: { morning: 'ช่วงเช้า', afternoon: 'ช่วงบ่าย', evening: 'ช่วงเย็น', taken: 'ไม่ว่าง', none: 'ไม่มีเวลาว่างแล้ว' },` : ''}
  onChange: (value) => { confirmBtn.disabled = !value },
})

// another day picked? load its bookings and update the grid
tp.setDisabled(await api.bookedTimes(day))`,
          `<div id="slots"></div>
<button class="gk-btn gk-btn--primary" disabled>${th ? 'ยืนยัน' : 'Confirm'}</button>`,
          `/* slots never get narrower than --gk-tp-slot */
#slots { --gk-tp-slot: ${c.h12 ? '92px' : '76px'}; }`);
        },
      },
    ],
    api: [
      ["timePicker(el, { look: 'wheel' | 'slots', value, step, min, max, disabled, hour12, words, onChange })", "Times are <code>'HH:MM'</code> (24-hour) going in and coming out; <code>hour12</code> only changes what is shown. <code>disabled</code>: a list of times, or <code>(time) => true</code>."],
      ['tp.value · tp.set(time) · tp.setDisabled(list | fn) · tp.format(time?)', 'On the wheel, a time that isn’t allowed goes to the nearest one that is. Slots can have nothing picked (<code>null</code>).'],
      ["formatTime('14:30', { hour12 })", "<code>'2:30 PM'</code>, for showing a time somewhere else."],
      ['--gk-tp-item · --gk-tp-rows · --gk-tp-slot', 'Wheel row height (38px) and rows shown (5); the narrowest a slot gets (76px).'],
    ],
    notes: '<p>The wheel columns are spinbuttons: Tab to one, arrows move by one, Page Up/Down by five, Home/End to the ends; taken times are skipped. Touch and trackpads scroll the columns natively; a mouse can drag and flick them. Slots are buttons with arrow-key movement in the grid, and taken ones can’t be picked. With reduced motion the wheel doesn’t curve and the highlight jumps.</p>',
  },
  /* ======================================================================= pickers › pagination */
  pagination: {
    title: 'Pagination',
    lead: 'Page numbers with previous and next. The highlight on the current page <b>stretches from number to number</b>, the same motion as the sidebar. When the “…” moves, the numbers that stay glide to their new place and new ones <b>slide in from the side you are heading</b>; the “21–30 of 240” line rolls along with them.',
    examples: [
      {
        title: 'Orders',
        desc: 'Click a number or the arrows; Home and End jump to the ends while a page button has focus. Try changing “Per page”: the first order you were looking at stays on screen. Make the window narrow and the bar turns compact on its own.',
        stage: { height: 470, pad: true, center: false },
        controls: [
          { type: 'seg', key: 'look', label: 'Look', options: [['numbers', 'Numbers'], ['simple', 'Simple']], value: 'numbers' },
          { type: 'seg', key: 'sib', label: 'Numbers beside', options: [['0', '0'], ['1', '1'], ['2', '2']], value: '1' },
          { type: 'switch', key: 'sizes', label: 'Page-size list', value: true },
          { type: 'switch', key: 'info', label: '“1–5 of 240”', value: true },
          { type: 'switch', key: 'rm', label: 'Reduced motion', value: false },
        ],
        html: () => '<div class="cp-pagination-orders"><div class="cp-pagination-table"><div class="cp-pagination-head"><span>Order</span><span>Customer</span><span>Date</span><span class="num">Amount</span><span>Status</span></div>'
          + '<div class="cp-pagination-body"></div></div><div class="cp-pagination-pager"></div></div>',
        mount: (stage, c) => {
          M.reduceMotion(c.rm ? true : null);
          const body = stage.querySelector('.cp-pagination-body'), box = stage.querySelector('.cp-pagination-pager');
          let last = 1;
          const show = (page, size) => { pgnSwap(body, pgnRows(page, size), Math.sign(page - last)); last = page; };
          const p = C.pagination(box, {
            total: PGN_ORDERS.length, pageSize: 5, look: c.look, siblings: +c.sib, sizes: c.sizes ? [5, 10, 20] : null, info: c.info,
            onChange: (page, size) => show(page, size),
          });
          O.dropdowns(box);
          show(1, 5);
          return () => { p.destroy(); M.reduceMotion(null); };
        },
        code: (c) => {
          const opts = [
            'total: 240,                        // how many orders there are',
            'pageSize: 5,',
            c.look === 'simple' ? "look: 'simple',                    // arrows + “Page 3 of 48”" : '',
            c.sib !== '1' ? `siblings: ${c.sib},                        // numbers either side of the current page` : '',
            c.sizes ? 'sizes: [5, 10, 20],                // the page-size list' : 'sizes: null,                       // no page-size list',
            !c.info ? 'info: false,                       // no “1–5 of 240”' : '',
            'onChange: (page, pageSize) => loadOrders(page, pageSize),',
          ].filter(Boolean);
          return tabsOf(`import { pagination } from '@gecko-ui-kit/components'
${c.sizes ? "import { dropdowns } from '@gecko-ui-kit/overlays'\n" : ''}${c.rm ? "import { reduceMotion } from '@gecko-ui-kit/motion'\n\nreduceMotion(true)   // the highlight jumps and the numbers change at once\n" : ''}
const pager = pagination(document.querySelector('#pager'), {
  ${opts.join('\n  ')}
})${c.sizes ? '\ndropdowns(pager.root)   // optional: the page-size list as an animated dropdown' : ''}

// pager.page · pager.pages · pager.go(3) · pager.next() · pager.prev() · pager.setTotal(180)`,
          '<div id="orders"></div>\n<div id="pager"></div>',
          `#pager .gk-pgn { --gk-pgn-size: 36px; }   /* button size (32px when it turns compact) */`);
        },
      },
      {
        title: 'Shop results',
        desc: 'Thai or English through <code>words</code>. “Fewer results” calls <code>setTotal()</code>: if you were past the last page, it steps back into range and the numbers that are no longer needed slide away.',
        stage: { height: 380, pad: true, center: false },
        controls: [
          { type: 'seg', key: 'lang', label: 'Language', options: [['th', 'ไทย'], ['en', 'English']], value: 'th' },
          { type: 'seg', key: 'bnd', label: 'Numbers at each end', options: [['0', '0'], ['1', '1'], ['2', '2']], value: '1' },
          { type: 'seg', key: 'compact', label: 'Compact', options: [['auto', 'When narrow'], ['on', 'Always']], value: 'auto' },
          { type: 'button', key: 'fewer', label: 'Fewer results', icon: 'filter', run: (stage) => { const p = stage.__pgn; if (!p) return; const was = p.page; p.setTotal(14); if (p.page === was) stage.__pgnPaint(0); } },
          { type: 'button', key: 'all', label: 'All results', icon: 'refresh', run: (stage) => { const p = stage.__pgn; if (!p) return; p.setTotal(96); stage.__pgnPaint(0); } },
        ],
        html: () => '<div class="cp-pagination-shop"><div class="cp-pagination-tiles"></div><div class="cp-pagination-pager"></div></div>',
        mount: (stage, c) => {
          const T = PGN_T[c.lang], tiles = stage.querySelector('.cp-pagination-tiles'), box = stage.querySelector('.cp-pagination-pager');
          let last = 1;
          const paint = (dir) => { pgnSwap(tiles, pgnTiles(p.page, p.pageSize, p.total, c.lang), dir); last = p.page; };
          const p = stage.__pgn = C.pagination(box, {
            total: 96, pageSize: 6, sizes: null, boundaries: +c.bnd, compact: c.compact === 'on' ? true : 'auto', words: T.words,
            onChange: (page) => paint(Math.sign(page - last)),
          });
          stage.__pgnPaint = paint;
          paint(0);
          return () => { p.destroy(); stage.__pgn = null; };
        },
        code: (c) => {
          const th = c.lang === 'th';
          return tabsOf(`import { pagination } from '@gecko-ui-kit/components'

const pager = pagination(document.querySelector('#pager'), {
  total: results.length,
  pageSize: 6,
  sizes: null,${c.bnd !== '1' ? `\n  boundaries: ${c.bnd},                     // numbers always shown at each end` : ''}${c.compact === 'on' ? "\n  compact: true,                    // fewer numbers even on wide screens (default: 'auto')" : ''}${th ? `
  words: {
    label: 'เลขหน้า', prev: 'หน้าก่อน', next: 'หน้าถัดไป', none: 'ไม่พบสินค้า',
    page: (n) => \`หน้า \${n}\`,
    pageOf: (n, pages) => \`หน้า \${n} จาก \${pages}\`,
    info: (from, to, total) => \`\${from}–\${to} จาก \${total} ชิ้น\`,
  },` : ''}
  onChange: (page, pageSize) => showProducts(page, pageSize),
})

// a new search: if the page is now past the end, it steps back and onChange runs
pager.setTotal(newResults.length)`,
          '<div id="products"></div>\n<div id="pager"></div>');
        },
      },
    ],
    api: [
      ["pagination(el, { total, pageSize, page, siblings, boundaries, sizes, info, look, compact, compactAt, words, onChange })", "<code>siblings</code>: numbers either side of the current page (1). <code>boundaries</code>: numbers always shown at each end (1). <code>sizes</code>: a page-size list, a plain <code>&lt;select class=\"input\"&gt;</code> (<code>null</code> for none). <code>look: 'numbers' | 'simple'</code> (“Page 3 of 24” between the arrows). <code>compact: 'auto' | true | false</code>: below <code>compactAt</code> (480px) it drops the side numbers and uses smaller buttons. <code>onChange(page, pageSize, p)</code> runs on every change."],
      ['p.page · p.pageSize · p.pages · p.total', 'Where it is now. <code>pages</code> is never less than 1.'],
      ['p.go(n) · p.next() · p.prev() · p.setTotal(n) · p.destroy()', '<code>go</code> clamps to the range and returns <code>false</code> when nothing changed. <code>setTotal</code> pulls the page back into range when the list gets shorter.'],
      ['words: { label, prev, next, perPage, none, page(n), pageOf(n, pages), info(from, to, total), num(n) }', 'Every word it shows or says. Numbers reach <code>pageOf</code> and <code>info</code> already formatted by <code>num</code> (1,234).'],
      ['--gk-pgn-size', 'Button size (36px; 32px when compact).'],
    ],
    notes: '<p>It is a <code>&lt;nav&gt;</code> with its own label. The numbers are buttons named “Page 4”; the current one has <code>aria-current="page"</code>, and a hidden live region says “Page 4 of 24” after each change. The arrows stay focusable at the ends (marked <code>aria-disabled</code>) so focus never gets lost. Home and End jump to the first and last page. With reduced motion the highlight jumps and the numbers change at once.</p>',
  },
  /* ======================================================================= pickers › breadcrumbs */
  breadcrumbs: {
    title: 'Breadcrumbs',
    lead: 'The path to where you are, each step a way back up. A long path folds its middle steps into “…”, and pressing it <b>grows them open in place</b>. A new path moves like a route change: the steps both paths share <b>stay put</b>, the old ones fade away and the new ones <b>slide in from the right</b>.',
    examples: [
      {
        title: 'Folders',
        desc: 'Open a folder below to go deeper, or click a step in the path to go back up — the steps after it slide away. With more steps than “Fold after”, the middle ones fold into “…”. Make the window narrow and more steps fold on their own; a long name is cut off and shows in full on hover.',
        stage: { height: 340, pad: true, center: false },
        controls: [
          { type: 'seg', key: 'sep', label: 'Separator', options: [['chevron', 'Chevron'], ['slash', 'Slash'], ['dot', 'Dot']], value: 'chevron' },
          { type: 'seg', key: 'max', label: 'Fold after', options: [['3', '3'], ['4', '4'], ['6', '6'], ['0', 'Only if tight']], value: '4' },
          { type: 'seg', key: 'size', label: 'Size', options: [['sm', 'Small'], ['', 'Medium'], ['lg', 'Large']], value: '' },
          { type: 'switch', key: 'rm', label: 'Reduced motion', value: false },
          { type: 'button', key: 'deeper', label: 'Open deeper folder', icon: 'folderOpen', run: (stage) => stage.__bc?.deeper() },
          { type: 'button', key: 'top', label: 'Back to Home', icon: 'home', run: (stage) => stage.__bc?.top() },
        ],
        html: () => '<div class="cp-breadcrumbs-browser"><div class="cp-breadcrumbs-bar"><div class="cp-breadcrumbs-bc"></div></div><div class="cp-breadcrumbs-files"></div></div>',
        mount: (stage, c) => {
          M.reduceMotion(c.rm ? true : null);
          const top = bcTree(), files = stage.querySelector('.cp-breadcrumbs-files');
          let path = [top, top.kids[0], top.kids[0].kids[0], top.kids[0].kids[0].kids[0]], made = 0;
          const bc = C.breadcrumbs(stage.querySelector('.cp-breadcrumbs-bc'), {
            items: bcCrumbs(path), separator: c.sep, max: +c.max, size: c.size,
            onNavigate: (item, i) => go(path.slice(0, i + 1), -1),
          });
          const go = (next, dir) => { path = next; bc.set(bcCrumbs(path)); bcSwap(files, bcFiles(path[path.length - 1]), dir); };
          bcSwap(files, bcFiles(path[path.length - 1]), 0);
          files.addEventListener('click', (e) => { const b = e.target.closest('[data-i]'); if (b) go([...path, path[path.length - 1].kids[+b.dataset.i]], 1); });
          stage.__bc = {
            deeper: () => {
              const f = path[path.length - 1];
              if (!f.kids.length) { const k = bcFolder(`New folder ${++made}`); k.id = `${f.id}/${k.name}`; f.kids.push(k); }
              go([...path, f.kids[0]], 1);
            },
            top: () => { if (path.length > 1) go([top], -1); },
          };
          return () => { bc.destroy(); stage.__bc = null; M.reduceMotion(null); };
        },
        code: (c) => {
          const opts = [
            'items: path,',
            c.sep !== 'chevron' ? `separator: '${c.sep}',` : '',
            c.max === '0' ? 'max: 0,                     // fold only when the row does not fit' : c.max !== '4' ? `max: ${c.max},                     // more steps than this → the middle ones fold into “…”` : '',
            c.size ? `size: '${c.size}',` : '',
            'onNavigate: (item, index) => {   // a click on a step: go back up to it',
            '  path = path.slice(0, index + 1)',
            '  crumbs.set(path)               // the steps after it slide away',
            '  showFolder(item.id)',
            '},',
          ].filter(Boolean);
          return tabsOf(`import { breadcrumbs } from '@gecko-ui-kit/components'
${c.rm ? "import { reduceMotion } from '@gecko-ui-kit/motion'\n\nreduceMotion(true)   // steps appear and go at once\n" : ''}
let path = [
  { id: 'home', label: 'Home', icon: 'home' },   // no href → each step is a button
  { id: 'projects', label: 'Projects' },
  { id: '2026', label: '2026' },
  { id: 'client-work', label: 'Client work' },
]
const crumbs = breadcrumbs(document.querySelector('#path'), {
  ${opts.join('\n  ')}
})

// opening a folder: the new step slides in from the right
function openFolder(folder) {
  path = [...path, { id: folder.id, label: folder.name }]
  crumbs.set(path)
  showFolder(folder.id)
}`,
          '<div id="path"></div>\n<div id="folder"></div>',
          `#path .gk-bc { --gk-bc-max: 200px; }   /* longest label before it is cut off with “…” */`);
        },
      },
      {
        title: 'Shop pages',
        desc: 'Steps with <code>href</code> are real links; here <code>onNavigate</code> calls <code>e.preventDefault()</code> so a router can take over. Jump between the pages below: the steps both pages share stay where they are. Thai or English through <code>words</code>.',
        stage: { height: 300, pad: true, center: false },
        controls: [
          { type: 'seg', key: 'lang', label: 'Language', options: [['th', 'ไทย'], ['en', 'English']], value: 'th' },
          { type: 'switch', key: 'icons', label: 'Icons', value: true },
          { type: 'switch', key: 'narrow', label: 'Narrow space (300px)', value: false },
        ],
        html: (c) => {
          const T = BC_SHOP[c.lang];
          return `<div class="cp-breadcrumbs-shop${c.narrow ? ' gk-is-narrow' : ''}"><div class="cp-breadcrumbs-crumbs"></div><h3 class="cp-breadcrumbs-page"></h3>`
            + `<div class="cp-breadcrumbs-routes"><small>${esc(T.go)}</small>${['brakes', 'helmets', 's125', 'home'].map((k) => C.btn(esc(T[k].length > 22 ? `${T[k].slice(0, 20)}…` : T[k]), { size: 'sm', attrs: `data-route="${k}"` })).join('')}</div></div>`;
        },
        mount: (stage, c) => {
          const T = BC_SHOP[c.lang], title = stage.querySelector('.cp-breadcrumbs-page');
          let keys = BC_ROUTES.brakes;
          const bc = C.breadcrumbs(stage.querySelector('.cp-breadcrumbs-crumbs'), {
            items: bcRoute(keys, c.lang, c.icons), words: T.words,
            onNavigate: (item, i, e) => { e.preventDefault(); go(keys.slice(0, i + 1)); },
          });
          const go = (next) => { keys = next; bc.set(bcRoute(keys, c.lang, c.icons)); title.textContent = T[keys[keys.length - 1]]; };
          title.textContent = T[keys[keys.length - 1]];
          stage.querySelector('.cp-breadcrumbs-routes').addEventListener('click', (e) => { const b = e.target.closest('[data-route]'); if (b) go(BC_ROUTES[b.dataset.route]); });
          return () => bc.destroy();
        },
        code: (c) => {
          const th = c.lang === 'th', T = BC_SHOP[c.lang], keys = BC_ROUTES.brakes;
          const items = keys.map((k, i) => `{ label: ${q(T[k])}, href: '/${keys.slice(1, i + 1).join('/')}'${c.icons && BC_ICONS[k] ? `, icon: '${BC_ICONS[k]}'` : ''} },`);
          return tabsOf(`import { breadcrumbs } from '@gecko-ui-kit/components'

const crumbs = breadcrumbs(document.querySelector('#crumbs'), {
  items: [
    ${items.join('\n    ')}
  ],${th ? "\n  words: { label: 'เส้นทางของหน้า', more: (n) => `แสดงอีก ${n} ระดับ` }," : ''}
  onNavigate: (item, index, e) => {
    e.preventDefault()          // let the router change the page instead of a full reload
    router.go(item.href)
  },
})

// on every route change: shared steps stay, the old ones fade, the new ones slide in
router.on('change', (route) => crumbs.set(route.crumbs))`,
          '<div id="crumbs"></div>\n<h1 id="title"></h1>',
          c.narrow ? '#crumbs { max-width: 300px; }   /* too narrow for every step: the middle ones fold into “…” on their own */'
            : '#crumbs { min-width: 0; }   /* in a flex row, let it shrink so steps can fold */');
        },
      },
    ],
    api: [
      ["breadcrumbs(el, { items, max, separator, size, words, onNavigate })", "An item is <code>{ label, href, icon, id }</code>. With <code>href</code> a step is a link, without it a button; the last item is the current page (<code>aria-current=\"page\"</code>, not a link). <code>max</code> (4): more steps than this fold the middle ones into “…” (<code>0</code>: only when the row does not fit). <code>separator: 'chevron' | 'slash' | 'dot'</code>. <code>size: '' | 'sm' | 'lg'</code>."],
      ['onNavigate(item, index, e)', 'A click on a step that is not the current page. Links still follow their <code>href</code> unless you call <code>e.preventDefault()</code>.'],
      ['bc.items · bc.set(items, { animate }) · bc.expand() · bc.destroy()', '<code>set</code> keeps the steps at the start that match (same <code>id</code>, or the same <code>href</code> and label), slides the rest out and the new ones in. <code>expand</code> opens the folded steps, like pressing “…”.'],
      ['words: { label, more(n) }', 'The name of the <code>&lt;nav&gt;</code> (“Breadcrumb”) and the “…” button (“Show 3 more”).'],
      ['--gk-bc-max', 'Longest label before it is cut off with “…” (200px). The whole label shows on hover.'],
    ],
    notes: '<p>It is a <code>&lt;nav&gt;</code> with an ordered list, so screen readers hear how many steps there are. The separators are hidden from them. The current page is plain text with <code>aria-current="page"</code>. The “…” button says how many steps it hides; after pressing it, focus moves to the first step that appeared. When the row is too narrow, more middle steps fold until it fits (the first step goes last). With reduced motion steps appear and go at once.</p>',
  },
  /* ======================================================================= pickers › navbar */
  navbar: {
    title: 'Navbar',
    lead: 'The bar across the top of a website — a storefront or a booking site, not the app shell’s topbar. The logo, the main links with a <b>pill that stretches</b> from the old page to the new one, and on the right what a signed-in visitor reaches for. One config, <b>three looks</b>: one row, two rows with tabs, or the visitor’s pages as icons with a name under each. When the bar itself gets narrow, everything folds into a <b>menu that unrolls</b>.',
    examples: [
      {
        title: 'Three looks',
        desc: 'Click the links and watch the pill (the line, in Two rows). Open the account menu from the avatar: its rows slide in one after another; Escape or a click outside closes it. “New message” bumps a count wherever it shows. Make the frame narrow to see the name go first, then the call to action, then everything fold into the menu button.',
        stage: { height: 460, pad: true, center: false },
        controls: [
          { type: 'seg', key: 'variant', label: 'Look', options: [['row', 'One row'], ['tabs', 'Two rows'], ['icons', 'Icons']], value: 'row' },
          { type: 'seg', key: 'width', label: 'Frame', options: [['full', 'Full'], ['900', '900px'], ['390', 'Phone']], value: 'full' },
          { type: 'seg', key: 'lang', label: 'Language', options: [['th', 'ไทย'], ['en', 'English']], value: 'th' },
          { type: 'switch', key: 'signedIn', label: 'Signed in', value: true },
          { type: 'switch', key: 'theme', label: 'Theme button', value: true },
          { type: 'button', key: 'msg', label: 'New message', icon: 'chat', run: (stage) => stage.__nb?.msg() },
        ],
        html: (c) => `<div class="cp-navbar-frame" data-w="${c.width}"><div class="cp-navbar-bar"></div><div class="cp-navbar-page"><p class="cp-navbar-log"></p><span></span><span></span><span></span></div></div>`,
        mount: (stage, c) => {
          const T = NB[c.lang], logEl = stage.querySelector('.cp-navbar-log');
          const log = (s) => { logEl.textContent = s; };
          const nb = C.navbar(stage.querySelector('.cp-navbar-bar'), {
            ...nbOptions(c),
            onNavigate: (it, e) => { e.preventDefault(); log(`${T.went}: ${it.label}`); },
            onSearch: () => log(T.words?.search ?? 'Search'), onLocale: () => log('THB · ' + (c.lang === 'th' ? 'ไทย' : 'English')),
            onBell: (b, n) => { n.setCount('bell', 0); log(T.words?.bell ?? 'Notifications'); },
            onAction: (e) => { e.preventDefault(); log(T.host); }, onSignIn: (e) => { e.preventDefault(); log(T.words?.signIn ?? 'Sign in'); },
          });
          stage.__nb = { msg: () => { nb.setCount('messages', nb.count('messages') + 1); log(T.msg); } };
          return () => { nb.destroy(); stage.__nb = null; };
        },
        code: (c) => {
          const T = NB[c.lang], th = c.lang === 'th';
          return tabsOf(`import { navbar } from '@gecko-ui-kit/components'
${th ? "import { setLocale } from '@gecko-ui-kit/motion'\nimport th from '@gecko-ui-kit/components/locales/th.js'\n\nsetLocale('th', th)   // every word in Thai (or pass words: { … })\n" : ''}
const nav = navbar(document.querySelector('#top'), {
  variant: '${c.variant}',${c.variant === 'row' ? '                 // one row: the quick pages sit in the account menu' : c.variant === 'tabs' ? '                // search + tools on top, tabs below' : '               // the quick pages as icons with a name under each'}
  brand: { name: ${q(T.brand)}, href: '/' },
  links: [
    ${T.links.map(([id, label, ic]) => `{ id: '${id}', label: ${q(label)}, icon: '${ic}', href: '/${id === 'home' ? '' : id}' },`).join('\n    ')}
  ],
  current: 'home',
  quick: [                          // the visitor's own pages, with counts
    ${T.quick.map(([id, label, short, ic, n]) => `{ id: '${id}', label: ${q(label)}, short: ${q(short)}, icon: '${ic}', count: ${n} },`).join('\n    ')}
  ],
  search: { placeholder: ${q(T.search)} },
  locale: { label: 'THB', flag: '${c.lang === 'th' ? '🇹🇭' : '🇬🇧'}' },${c.theme ? '\n  theme: true,' : ''}
  bell: { count: 2 },
  action: { label: ${q(T.host)}, icon: 'store', href: '/host' },
  user: ${c.signedIn ? `{
    name: ${q(T.user.name)}, sub: ${q(T.user.sub)},
    menu: [
      ${T.menu.map((m) => (m ? `{ id: '${m[0]}', label: ${q(m[1])}, icon: '${m[2]}'${m[3] ? `, tone: '${m[3]}'` : ''} },` : '{ divider: true },')).join('\n      ')}
    ],
  }` : 'null,                       // nobody signed in: a Sign in button instead'},${c.signedIn ? '' : "\n  signIn: { href: '/signin' },"}
  sticky: true,
  onNavigate: (item, e) => { e.preventDefault(); router.go(item.href) },
  onSearch: () => palette.open(),
  onLocale: (button) => openLocalePicker(button),
})

// later: a new message arrives — the count springs wherever it shows
nav.setCount('messages', 2)
// the router moved: the pill slides to the new page
router.on('change', (route) => nav.setCurrent(route.id))`,
          '<header id="top"></header>',
          c.width === 'full' ? '' : `#top { max-width: ${c.width}px; }   /* the bar folds by its own width (a container query), not the window's */`);
        },
      },
    ],
    api: [
      ["navbar(el, { variant, brand, links, current, quick, search, locale, theme, bell, action, user, signIn, sticky, words })", "<code>variant: 'row' | 'tabs' | 'icons'</code>. A link is <code>{ id, label, href, icon }</code> (no <code>href</code> → a button). <code>quick</code> items add <code>count</code> and <code>short</code> (the name under the icon). <code>user: { name, sub, ini, src, menu }</code>; a menu row may have <code>count</code>, <code>tone: 'bad'</code>, or be <code>{ divider: true }</code>. No user → a Sign in button."],
      ['Where things go', '<b>row</b>: the quick pages are at the top of the account menu. <b>tabs</b>: links and quick pages are tabs on a second row; the search is a wide field. <b>icons</b>: the quick pages are icon buttons; the call to action moves into the account menu.'],
      ['onNavigate(item, e, nav) · onSearch · onLocale(button) · onBell(button) · onAction · onSignIn · onTheme(theme) · onToggle(open)', 'Links still follow their <code>href</code> unless you call <code>e.preventDefault()</code>. Search, locale and bell are only buttons: open your own palette, picker or feed from them.'],
      ['nav.setCurrent(id) · nav.setCount(id | \'bell\', n) · nav.count(id) · nav.open() · nav.close() · nav.openSheet() · nav.set(options) · nav.destroy()', '<code>set</code> moves counts and the current page in place; any other change draws the bar again.'],
      ['--gk-nbar-h · --gk-nbar-pad · --gk-nbar-max', 'Row height (64px), the space at both ends (20px), and the widest the content gets (none) — set <code>--gk-nbar-max: 1200px</code> to line it up with your page.'],
    ],
    notes: '<p>The links are a <code>&lt;nav&gt;</code> and the current one has <code>aria-current="page"</code>. The avatar is a button with <code>aria-expanded</code>; in the menu the arrow keys, Home and End move between rows, Escape closes it and gives focus back, and tabbing out closes it. Icon buttons have names even when their label is hidden. Counts over 99 show “99+”. The bar folds by its own width, so it works in a side panel too. With reduced motion the pill jumps and the menu and sheet appear at once.</p>',
  },
};
