/* Data display pages: the Components section 'data' in nav.js. Each key is one of its sub-page ids.
   Helpers every Components page uses come from ./shared.js; the data below is only for these pages.
   See kit.js for the page definition format. */
import { M, C, O, icon, esc, people, lorem, q } from '../../kit.js';
import { lit, tlFmt, tlDay, puArt, tabsOf, watch, pressed, labelOf, say, loadTone } from './shared.js';
import { image } from './image.js';

const pLit = (p) => `{ name: ${q(p.name)}, ini: ${q(p.ini)}, tone: ${q(p.tone)} }`;

/* booking timeline page data: dates are relative to today so the demo always looks current */
const tlShift = (s, k) => { const d = new Date(s.length > 10 ? s : `${s}T00:00`); d.setDate(d.getDate() + k); return tlFmt(d, s.length > 10 ? s.slice(11, 16) : ''); };
const TL_BIKES = [['b1', '1กข 2041', 'Scooter 125'], ['b2', '2กข 1187', 'Scooter 125'], ['b3', '3กค 5520', 'Scooter 160'], ['b4', '1กง 7731', 'Big scooter 160'],
  ['b5', '4กข 9014', 'Step-through 110'], ['b6', '2กจ 3365', 'Step-through 110'], ['b7', '5กค 4408', 'Adventure 160'], ['b8', '1กฉ 6612', 'Scooter 125']];

// [id, bike, from day, from time, to day, to time, customer, status]
const TL_RENT = [
  ['r1', 'b1', -2, '10:00', 1, '10:00', 'Somchai', 'out'], ['r2', 'b1', 2, '09:00', 5, '09:00', 'Anna K.', 'booked'],
  ['r3', 'b2', -4, '09:00', -1, '18:00', 'Mark T.', 'out'], ['r4', 'b2', 3, '10:00', 6, '10:00', 'Ploy', 'booked'],
  ['r5', 'b3', -6, '11:00', -3, '11:00', 'Ken', 'done'], ['r6', 'b3', -1, '14:00', 4, '14:00', 'Nok', 'out'],
  ['r7', 'b4', -1, '08:00', 1, '17:00', '', 'service'], ['r8', 'b4', 4, '10:00', 9, '10:00', 'Lee W.', 'booked'],
  ['r9', 'b5', 0, '15:00', 2, '15:00', 'Sara', 'booked'], ['r10', 'b6', -3, '11:00', 3, '11:00', 'Tom', 'out'],
  ['r11', 'b7', 1, '09:00', 3, '09:00', 'Yui', 'booked'], ['r12', 'b7', 6, '10:00', 8, '10:00', 'Max B.', 'booked'],
  ['r13', 'b8', -5, '10:00', -2, '10:00', 'Jun', 'done'], ['r14', 'b8', 2, '13:00', 7, '13:00', 'Mei', 'booked'],
];
const TL_T = {
  th: { title: 'ปฏิทินรถ', locale: 'th-TH', day: 'วัน', days: 'วัน', service: 'ซ่อม: น้ำมันเครื่อง + ยาง', newOne: 'จองใหม่', added: 'เพิ่มการจองแล้ว (2 วัน)', undo: 'ย้อนกลับ', undone: 'ย้อนกลับแล้ว', nothing: 'ไม่มีอะไรให้ย้อนกลับ',
    moved: (n) => `ย้าย ${n} แล้ว`, clash: (n) => `ชนกับ ${n} เลยไม่ได้ย้าย`,
    legend: [['booked', 'จองแล้ว'], ['out', 'เช่าอยู่'], ['late', 'เลยกำหนด'], ['done', 'คืนแล้ว'], ['service', 'ซ่อม']],
    act: { extend: 'ต่อ 1 วัน', returned: 'คืนรถแล้ว', picked: 'รับรถแล้ว', cancel: 'ยกเลิกการจอง', bike: 'รถ', from: 'รับ', to: 'คืน' },
    words: { day: 'วัน', days: 'วัน', clash: (n) => `ชนกับ ${n}`, clashBack: (n) => `ชนกับ ${n} เลยกลับที่เดิม`, picked: (n) => `หยิบ ${n} แล้ว ลากไปวางได้เลย`, undone: (n) => `ย้อนกลับ ${n} แล้ว`, booking: 'การจอง' } },
  en: { title: 'Bikes', locale: 'en-GB', day: 'day', days: 'days', service: 'Service: oil + tyres', newOne: 'New booking', added: 'Booking added (2 days)', undo: 'Undo', undone: 'Undone', nothing: 'Nothing to undo',
    moved: (n) => `${n} moved`, clash: (n) => `That clashes with ${n}, so it stayed put`,
    legend: [['booked', 'Booked'], ['out', 'Out now'], ['late', 'Late'], ['done', 'Returned'], ['service', 'Service']],
    act: { extend: 'Extend 1 day', returned: 'Returned', picked: 'Picked up', cancel: 'Cancel booking', bike: 'Bike', from: 'Pick-up', to: 'Return' },
    words: undefined },
};
const tlBookings = (lang) => TL_RENT.map(([id, row, a, ta, b, tb, who, status]) => ({ id, row, start: tlDay(a, ta), end: tlDay(b, tb), label: status === 'service' ? TL_T[lang].service : who, status, edit: status === 'out' ? 'end' : undefined }));
const tlLegend = (lang) => `<div class="cp-tl-legend">${TL_T[lang].legend.map(([k, l]) => `<span><i class="gk-is-${k}"></i>${l}</span>`).join('')}</div>`;

/** Click on a bar: a drawer (a bottom sheet on phones) with what you can do next. */
const tlOpen = (tl, it, T) => {
  const A = T.act, out = it.status === 'out' || it.status === 'late', when = (s) => new Date(s.length > 10 ? s : `${s}T00:00`).toLocaleString(T.locale, { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
  const acts = out ? [['extend', A.extend, 'plus', 'primary'], ['returned', A.returned, 'check', '']] : it.status === 'booked' ? [['picked', A.picked, 'bike', 'primary'], ['cancel', A.cancel, 'close', 'ghost']] : [];
  O.drawer({
    title: it.label || T.title, sub: `${A.bike} ${TL_BIKES.find((b) => b[0] === it.row)?.[1] ?? ''}`,
    body: `<dl class="cp-tl-dl"><dt>${A.from}</dt><dd>${when(it.start)}</dd><dt>${A.to}</dt><dd>${when(it.end)}</dd></dl>`,
    foot: acts.map(([k, l, ic, v]) => C.btn(l, { icon: ic, variant: v, attrs: `data-act="${k}"` })).join(''),
    onMount: (el, close) => el.addEventListener('click', (e) => {
      const k = e.target.closest('[data-act]')?.dataset.act; if (!k) return;
      if (k === 'extend') tl.update(it.id, { end: tlShift(it.end, 1) });
      if (k === 'returned') tl.update(it.id, { status: 'done', edit: false });
      if (k === 'picked') tl.update(it.id, { status: 'out', edit: 'end' });
      if (k === 'cancel') tl.remove(it.id);
      close();
    }),
  });
};
const TL_MOD = { Booking: '#5b4cf0', Payments: '#16a36a', Mobile: '#d97706', Ops: '#e0464c' };

// [id, person, from day, to day, task, module]
const TL_TASKS = [['t1', 'PW', -3, 1, 'Booking screens', 'Booking'], ['t2', 'PW', 2, 6, 'Calendar polish', 'Booking'], ['t3', 'AB', -2, 3, 'API: rentals', 'Booking'], ['t4', 'AB', 4, 9, 'Payment links', 'Payments'],
  ['t5', 'MC', -1, 2, 'Write specs', 'Ops'], ['t6', 'MC', 3, 5, 'Review round 3', 'Ops'], ['t7', 'NS', 0, 4, 'Phone tab bar', 'Mobile'], ['t8', 'NS', 6, 10, 'Offline mode', 'Mobile'], ['t9', 'KP', 1, 7, 'Receipts', 'Payments']];

/* Kanban demo data */
const KB_COLS = [['todo', 'To do', '#94a3b8'], ['doing', 'In progress', '#5b4cf0'], ['review', 'Review', '#d97706'], ['done', 'Done', '#16a36a']];
const KB_CARDS = [
  ['k1', 'todo', 'Booking screen: empty state', 'Mobile', 0, 3], ['k2', 'todo', 'Export invoices as PDF', 'Payments', 1, 6], ['k3', 'todo', 'Reminder email the day before', 'Ops', 2, 8],
  ['k4', 'doing', 'Calendar: drag to move a booking', 'Mobile', 3, 1], ['k5', 'doing', 'Refunds for cancelled orders', 'Payments', 1, 2],
  ['k6', 'review', 'Sign-in with a one-time code', 'Ops', 0, 0], ['k7', 'review', 'Dark mode for reports', 'Mobile', 2, -1],
  ['k8', 'done', 'Search across customers', 'Ops', 3, -3], ['k9', 'done', 'Price per day by season', 'Payments', 0, -5],
];
const KB_TONE = { Mobile: 'accent', Payments: 'good', Ops: 'warn' };
const kbCard = (c) => `<div class="gk-kb__tags">${C.tag(c.module, KB_TONE[c.module], false)}</div><b class="gk-kb__title">${esc(c.title)}</b><div class="gk-kb__meta">${C.av(people[c.who % people.length], 'sm')}<span class="cp-kb-due${c.due < 0 ? ' gk-is-done' : c.due <= 1 ? ' gk-is-soon' : ''}">${icon('clock')}${c.due < 0 ? 'Done' : c.due === 0 ? 'Today' : c.due === 1 ? 'Tomorrow' : `In ${c.due} days`}</span></div>`;
const KB_SHOP = {
  th: { cols: [['wait', 'รอรับรถ'], ['out', 'กำลังเช่า'], ['check', 'รอตรวจสภาพ'], ['ready', 'พร้อมให้เช่า']], cards: [['s1', 'wait', '1กข 2041 · Somchai', 'นัดรับ 10:00'], ['s2', 'wait', '2กจ 3365 · Tom', 'นัดรับ 14:30'], ['s3', 'out', '3กค 5520 · Nok', 'คืน พรุ่งนี้'], ['s4', 'out', '5กค 4408 · Yui', 'คืน ศ.'], ['s5', 'check', '1กง 7731', 'ล้างรถ + เช็กยาง'], ['s6', 'ready', '4กข 9014', 'Scooter 125'], ['s7', 'ready', '1กฉ 6612', 'Scooter 125']],
    words: { empty: 'ยังไม่มีรายการ', add: 'เพิ่มรายการ', hint: 'กด Space เพื่อหยิบ ลูกศรเพื่อย้าย Space เพื่อวาง Esc เพื่อยกเลิก', grabbed: (t, c, p, n) => `หยิบ ${t} แล้ว อยู่ที่ ${c} ลำดับ ${p} จาก ${n}`, moving: (c, p, n) => `${c} ลำดับ ${p} จาก ${n}`, dropped: (t, c, p) => `วาง ${t} ที่ ${c} ลำดับ ${p}`, cancelled: (t) => `วาง ${t} คืนที่เดิม`, refused: (c) => `${c} รับรายการนี้ไม่ได้`, full: (c) => `${c} เต็มแล้ว` }, moved: (t, c) => `ย้าย ${t} ไป ${c} แล้ว` },
  en: { cols: [['wait', 'Waiting for pick-up'], ['out', 'Out now'], ['check', 'Being checked'], ['ready', 'Ready']], cards: [['s1', 'wait', 'Bike 1 · Somchai', 'Pick-up 10:00'], ['s2', 'wait', 'Bike 6 · Tom', 'Pick-up 14:30'], ['s3', 'out', 'Bike 3 · Nok', 'Back tomorrow'], ['s4', 'out', 'Bike 7 · Yui', 'Back Fri'], ['s5', 'check', 'Bike 4', 'Wash + tyres'], ['s6', 'ready', 'Bike 5', 'Scooter 125'], ['s7', 'ready', 'Bike 8', 'Scooter 125']],
    words: {}, moved: (t, c) => `${t} moved to ${c}` },
};

/* Notification feed demo data */
const nfAgo = (min) => new Date(Date.now() - min * 60000);
const nfDay = (k, hh, mm) => { const d = new Date(); d.setDate(d.getDate() + k); d.setHours(hh, mm, 0, 0); return d; };
const NF_EN = () => [
  { id: 'a1', time: nfAgo(4), person: people[0], icon: 'chat', title: 'commented on “Roadmap”', body: 'Looks good. Should the mobile work come first?', meta: 'Roadmap' },
  { id: 'a2', time: nfAgo(26), person: people[1], icon: 'calendar', tone: 'sky', title: 'invited you to “Design review”', body: 'Thursday 15:00 – 16:00 · Room 2',
    actions: [{ id: 'yes', label: 'Accept', variant: 'primary', done: 'Accepted' }, { id: 'no', label: 'Decline', done: 'Declined' }] },
  { id: 'a3', time: nfAgo(130), icon: 'wallet', tone: 'good', title: 'Payment received', body: '฿4,200 for order #2041.' },
  { id: 'a4', time: nfAgo(300), person: people[2], icon: 'user', tone: 'teal', title: 'mentioned you in “Q1 plan”', body: 'Can you check the numbers in the second table?', read: true },
  { id: 'a5', time: nfDay(-1, 16, 20), icon: 'alert', tone: 'warn', title: 'Storage is almost full', body: '92% of 10 GB used. Old exports can be removed.', read: true },
  { id: 'a6', time: nfDay(-1, 9, 10), person: people[4], icon: 'image', tone: 'violet', title: 'shared 3 photos with you', meta: 'Brand kit', read: true },
  { id: 'a7', time: nfDay(-3, 8, 0), icon: 'book', tone: 'plain', title: 'Your weekly report is ready', body: '12 tasks done, 3 moved to next week.', read: true },
  { id: 'a8', time: nfDay(-6, 19, 45), icon: 'lock', tone: 'bad', title: 'Your password was changed', body: 'If this wasn’t you, reset it from the sign-in page.', read: true },
];
const NF_NEW_EN = [
  { person: people[3], icon: 'chat', title: 'replied to your comment', body: 'Done — I moved it to Friday.' },
  { icon: 'check', tone: 'good', title: 'Export finished', body: 'customers-december.csv is ready to download.' },
  { person: people[5], icon: 'heart', tone: 'rose', title: 'liked your post', meta: 'Team news' },
  { person: people[0], icon: 'calendar', tone: 'sky', title: 'asked to move “Standup”', body: 'Tomorrow 09:30 instead of 09:00?', actions: [{ id: 'ok', label: 'Move it', variant: 'primary', done: 'Moved' }, { id: 'keep', label: 'Keep', done: 'Kept at 09:00' }] },
];
const NF_TH_PEOPLE = [{ name: 'นิดา', ini: 'น', tone: 'rose' }, { name: 'ต้น', ini: 'ต', tone: 'teal' }, { name: 'มะลิ', ini: 'ม', tone: 'amber' }, { name: 'ก้อง', ini: 'ก', tone: 'indigo' }];
const NF_T = {
  en: {
    brand: 'Ride & Co.', bell: 'Notifications', open: (t) => `Open: ${t}`, words: {}, locale: 'en-GB',
    items: () => [
      { id: 'b1', time: nfAgo(3), person: { name: 'Nida', ini: 'N', tone: 'rose' }, icon: 'calendar', tone: 'sky', title: 'wants to book a Scooter 125', body: '12 – 14 Dec · 3 days · ฿1,050',
        actions: [{ id: 'ok', label: 'Confirm', variant: 'primary', done: 'Confirmed' }, { id: 'no', label: 'Decline', done: 'Declined' }] },
      { id: 'b2', time: nfAgo(42), icon: 'wallet', tone: 'good', title: 'Payment received', body: '฿1,050 for booking #2041.' },
      { id: 'b3', time: nfAgo(150), person: { name: 'Ton', ini: 'T', tone: 'teal' }, icon: 'image', tone: 'violet', title: 'sent return photos', body: 'Bike 4 · no new scratches' },
      { id: 'b4', time: nfDay(-1, 17, 5), icon: 'wrench', tone: 'warn', title: 'Bike 2 is due for an oil change', body: 'Last change 3,000 km ago.', read: true },
      { id: 'b5', time: nfDay(-1, 11, 30), person: { name: 'Mali', ini: 'M', tone: 'amber' }, icon: 'star', tone: 'amber', title: 'left a 5-star review', body: '“New bikes, very clean, easy return.”', read: true },
      { id: 'b6', time: nfDay(-4, 8, 0), icon: 'book', tone: 'plain', title: 'Weekly summary is ready', body: '18 bookings · ฿21,400', read: true },
    ],
    fresh: [
      { person: { name: 'Kong', ini: 'K', tone: 'indigo' }, icon: 'calendar', tone: 'sky', title: 'wants to book a Big scooter 160', body: 'Tomorrow · 1 day · ฿550', actions: [{ id: 'ok', label: 'Confirm', variant: 'primary', done: 'Confirmed' }, { id: 'no', label: 'Decline', done: 'Declined' }] },
      { icon: 'wallet', tone: 'good', title: 'Payment received', body: '฿550 for booking #2042.' },
      { icon: 'clock', tone: 'warn', title: 'Bike 3 is due back in 30 minutes', body: 'Nida · Scooter 125' },
    ],
  },
  th: {
    brand: 'ร้านเช่ารถ', bell: 'การแจ้งเตือน', open: (t) => `เปิด: ${t}`, locale: 'th-TH',
    words: { title: 'การแจ้งเตือน', all: 'ทั้งหมด', unread: 'ยังไม่อ่าน', markAll: 'อ่านแล้วทั้งหมด', today: 'วันนี้', yesterday: 'เมื่อวาน', earlier: 'ก่อนหน้านี้', now: 'เมื่อสักครู่',
      empty: 'ยังไม่มีการแจ้งเตือน', emptyBody: 'เรื่องใหม่จะขึ้นที่นี่', emptyUnread: 'อ่านครบหมดแล้ว', emptyUnreadBody: 'ไม่มีเรื่องที่ยังไม่อ่าน',
      newer: (n) => `ใหม่ ${n} รายการ`, dismiss: 'ซ่อน', unreadMark: 'ยังไม่อ่าน', fresh: (t) => `แจ้งเตือนใหม่: ${t}`, allRead: 'อ่านทั้งหมดแล้ว', dismissed: 'ซ่อนแล้ว', failed: 'ทำไม่สำเร็จ ลองอีกครั้ง' },
    items: () => [
      { id: 'b1', time: nfAgo(3), person: NF_TH_PEOPLE[0], icon: 'calendar', tone: 'sky', title: 'ขอจองสกู๊ตเตอร์ 125', body: '12 – 14 ธ.ค. · 3 วัน · ฿1,050',
        actions: [{ id: 'ok', label: 'ยืนยัน', variant: 'primary', done: 'ยืนยันแล้ว' }, { id: 'no', label: 'ปฏิเสธ', done: 'ปฏิเสธแล้ว' }] },
      { id: 'b2', time: nfAgo(42), icon: 'wallet', tone: 'good', title: 'ได้รับเงินแล้ว', body: '฿1,050 จากการจอง #2041' },
      { id: 'b3', time: nfAgo(150), person: NF_TH_PEOPLE[1], icon: 'image', tone: 'violet', title: 'ส่งรูปตอนคืนรถแล้ว', body: 'รถคันที่ 4 · ไม่มีรอยใหม่' },
      { id: 'b4', time: nfDay(-1, 17, 5), icon: 'wrench', tone: 'warn', title: 'รถคันที่ 2 ถึงรอบเปลี่ยนน้ำมันเครื่อง', body: 'เปลี่ยนครั้งล่าสุดเมื่อ 3,000 กม. ก่อน', read: true },
      { id: 'b5', time: nfDay(-1, 11, 30), person: NF_TH_PEOPLE[2], icon: 'star', tone: 'amber', title: 'ให้รีวิว 5 ดาว', body: '“รถใหม่ สะอาด คืนรถง่ายมาก”', read: true },
      { id: 'b6', time: nfDay(-4, 8, 0), icon: 'book', tone: 'plain', title: 'สรุปประจำสัปดาห์พร้อมแล้ว', body: 'จอง 18 ครั้ง · ฿21,400', read: true },
    ],
    fresh: [
      { person: NF_TH_PEOPLE[3], icon: 'calendar', tone: 'sky', title: 'ขอจองบิ๊กสกู๊ตเตอร์ 160', body: 'พรุ่งนี้ · 1 วัน · ฿550', actions: [{ id: 'ok', label: 'ยืนยัน', variant: 'primary', done: 'ยืนยันแล้ว' }, { id: 'no', label: 'ปฏิเสธ', done: 'ปฏิเสธแล้ว' }] },
      { icon: 'wallet', tone: 'good', title: 'ได้รับเงินแล้ว', body: '฿550 จากการจอง #2042' },
      { icon: 'clock', tone: 'warn', title: 'รถคันที่ 3 ใกล้ถึงเวลาคืนใน 30 นาที', body: 'นิดา · สกู๊ตเตอร์ 125' },
    ],
  },
};

/** Pretend server: answers after a short wait. */
const nfServer = (ms = 900) => () => new Promise((ok) => setTimeout(ok, ms));

/* Tree view demo data */
const TV_EXT = { css: 'droplet', svg: 'image', png: 'image', json: 'code', md: 'book', html: 'window', txt: 'type' };
const tvFile = (dir, name, extra = {}) => ({ id: dir ? `${dir}/${name}` : name, label: name, icon: TV_EXT[name.split('.').pop()], ...extra });
const tvFiles = () => [
  { id: 'src', label: 'src', open: true, children: [
    { id: 'src/components', label: 'components', open: true, children: [
      tvFile('src/components', 'Button.js'), tvFile('src/components', 'Card.js'), tvFile('src/components', 'Modal.js'), tvFile('src/components', 'Tree.js', { badge: 'new' }),
    ] },
    { id: 'src/pages', label: 'pages', children: ['Home.js', 'Settings.js', 'Reports.js'].map((f) => tvFile('src/pages', f)) },
    { id: 'src/styles', label: 'styles', children: ['base.css', 'theme.css'].map((f) => tvFile('src/styles', f)) },
    tvFile('src', 'main.js'),
  ] },
  { id: 'public', label: 'public', children: ['favicon.svg', 'logo.png', 'robots.txt'].map((f) => tvFile('public', f)) },
  { id: 'docs', label: 'docs', children: [] },
  tvFile('', 'index.html'), tvFile('', 'package.json'), tvFile('', 'README.md'),
];
const TV_PERMS = {
  en: { label: 'Permissions', count: (n, all) => `${n} of ${all} allowed`,
    words: {},
    groups: [
      ['bookings', 'Bookings', 'calendar', ['View bookings', 'Create bookings', 'Edit bookings', 'Cancel bookings']],
      ['customers', 'Customers', 'people', ['View customers', 'Edit details', 'Export the list', 'Delete customers']],
      ['reports', 'Reports', 'table', ['Sales', 'Staff hours']],
      ['settings', 'Settings', 'settings', ['Billing', 'Team members', 'Integrations']],
    ] },
  th: { label: 'สิทธิ์การใช้งาน', count: (n, all) => `อนุญาต ${n} จาก ${all} สิทธิ์`,
    words: { label: 'สิทธิ์การใช้งาน', loading: 'กำลังโหลด…', empty: 'ว่าง', error: 'โหลดไม่สำเร็จ', retry: 'ลองอีกครั้ง', loaded: (n) => `โหลดแล้ว ${n} รายการ` },
    groups: [
      ['bookings', 'การจอง', 'calendar', ['ดูการจอง', 'สร้างการจอง', 'แก้ไขการจอง', 'ยกเลิกการจอง']],
      ['customers', 'ลูกค้า', 'people', ['ดูข้อมูลลูกค้า', 'แก้ไขข้อมูล', 'ส่งออกรายชื่อ', 'ลบลูกค้า']],
      ['reports', 'รายงาน', 'table', ['ยอดขาย', 'ชั่วโมงทำงาน']],
      ['settings', 'ตั้งค่า', 'settings', ['การเรียกเก็บเงิน', 'สมาชิกในทีม', 'การเชื่อมต่อ']],
    ] },
};
const tvPermItems = (T, pre) => T.groups.map(([id, label, ic, perms]) => ({ id, label, icon: ic, open: id !== 'settings',
  children: perms.map((p, i) => ({ id: `${id}.${i + 1}`, label: p, disabled: id === 'customers' && i === 3, checked: pre && id === 'bookings' })) }));
const TV_ORG = [
  ['design', 'Design', [['brand', 'Brand'], ['product', 'Product design']]],
  ['eng', 'Engineering', [['web', 'Web'], ['mobile', 'Mobile'], ['platform', 'Platform']]],
  ['ops', 'Operations', [['support', 'Support'], ['finance', 'Finance']]],
];

/** Pretend server for the org chart: teams of a department, or people in a team. */
const tvOrgLoad = (ms, failOnce) => {
  const failed = new Set();
  return (item) => new Promise((ok, no) => setTimeout(() => {
    if (failOnce && !failed.has(item.id)) { failed.add(item.id); no(new Error('offline')); return; }
    const dep = TV_ORG.find(([id]) => id === item.id);
    if (dep) { ok(dep[2].map(([id, label]) => ({ id: `${item.id}/${id}`, label, icon: 'people', children: true }))); return; }
    const seed = [...item.id].reduce((a, ch) => a + ch.charCodeAt(0), 0);
    ok(Array.from({ length: 2 + (seed % 3) }, (_, i) => people[(seed + i * 2) % people.length])
      .map((p) => ({ id: `${item.id}/${p.ini}`, label: p.name, icon: 'user', badge: p.role })));
  }, ms));
};

/* line chart page data */
const LC_MONTHS = {
  en: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
  th: ['ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.', 'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.'],
};
const LC_THIS = [42800, 47100, 45300, 53900, 61200, 58400, 66700, 72300, 69800, null, null, null];   // null: not yet
const LC_LAST = [38200, 36900, 41500, 44100, 47800, 52600, 50300, 55900, 57400, 60200, 64800, 71500];
const LC_GOAL = [45000, 47000, 49000, 51000, 53000, 55000, 57000, 59000, 61000, 63000, 65000, 67000];
const lcJiggle = (data) => data.map((v) => (v == null ? null : Math.round((v * (0.7 + Math.random() * 0.6)) / 100) * 100));
const lcUsd = (v) => '$' + Math.round(v).toLocaleString('en-US');
const lcUsdK = (v) => (v ? '$' + v / 1000 + 'k' : '$0');
const lcSum = (a) => a.reduce((t, v) => t + (v ?? 0), 0);
const LC_DOTS = { hover: 'hover', always: true, off: false };
const LC_SHOP = {
  shop: [86400, 79200, 91800, 104500, 98300, 72600, 68900, 70400, 75800, 96200, 118700, 142300],
  online: [32100, 35800, 41200, 52600, 58900, 49300, 51800, 55200, 60400, 71900, 88300, 109600],
};
const LC_T = {
  en: { title: 'Rental income by month', shop: 'Walk-in', online: 'Booked online', label: 'Rental income by month', locale: 'en-US',
    words: { x: 'Month' } },
  th: { title: 'รายได้ค่าเช่ารายเดือน', shop: 'หน้าร้าน', online: 'จองออนไลน์', label: 'รายได้ค่าเช่ารายเดือน', locale: 'th-TH',
    words: {
      label: 'กราฟ', keys: 'กดลูกศรซ้ายหรือขวาเพื่ออ่านค่าแต่ละเดือน', x: 'เดือน', total: 'รวม', none: 'ไม่มีข้อมูล',
      shown: (name) => `แสดง${name}แล้ว`, hidden: (name) => `ซ่อน${name}แล้ว`,
      point: (label, parts) => `${label}: ${parts.join(', ')}`,
      range: (name, first, last, lo, hi) => `${name} เริ่มที่ ${first} จบที่ ${last} ต่ำสุด ${lo} สูงสุด ${hi}`,
      summary: (label, n, parts) => `${label} ${n} เดือน ${parts.join(' · ')}`,
    } },
};
const lcBaht = (locale) => (v) => '฿' + Math.round(v).toLocaleString(locale);
const lcBahtK = (v) => (v ? '฿' + v / 1000 + 'K' : '฿0');

/* virtual list page data: 10,000 made-up contacts (same every time) and 5,000 bookings */
const VL_FIRST = ['Anan', 'Ben', 'Chloe', 'Dao', 'Ella', 'Finn', 'Grace', 'Hugo', 'Isla', 'Jira', 'Kai', 'Lamai', 'Mia', 'Nok', 'Omar', 'Pim', 'Quinn', 'Ravi', 'Suda', 'Tom', 'Uma', 'Vee', 'Will', 'Yui', 'Zoe'];
const VL_LAST = ['Arun', 'Boon', 'Chan', 'Dee', 'Evans', 'Fong', 'Gray', 'Hale', 'Ito', 'Jaidee', 'Kim', 'Lee', 'Moss', 'Nair', 'Ong', 'Park', 'Reyes', 'Sae', 'Tan', 'Vale', 'Wong'];
const VL_ROLES = ['Designer', 'Engineer', 'Product', 'Support', 'Marketing', 'Sales', 'Finance', 'Operations'];
const VL_CITIES = ['Bangkok', 'Chiang Mai', 'Phuket', 'Khon Kaen', 'Hat Yai', 'London', 'Berlin', 'Tokyo', 'Sydney', 'Toronto'];
const VL_NOTES = ['Prefers email.', 'Call after 2 pm — away on Fridays.', 'Looks after the spring campaign and the weekly numbers.', 'New this month.',
  'Back from leave on Monday. Ask about the shop refit and the new opening hours before booking anything for next week.', 'Speaks Thai and English.'];
const VL_TONES = ['indigo', 'teal', 'rose', 'amber', 'violet', 'green', 'slate', 'sky'];
let vlPeople = null;
const vlContacts = () => (vlPeople ||= (() => {
  let seed = 11;
  const r = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296), pick = (a) => a[Math.floor(r() * a.length)];
  return Array.from({ length: 10000 }, (_, i) => {
    const f = pick(VL_FIRST), l = pick(VL_LAST);
    return { id: i + 1, name: `${f} ${l}`, ini: f[0] + l[0], tone: pick(VL_TONES), role: pick(VL_ROLES), city: pick(VL_CITIES), note: r() < 0.35 ? pick(VL_NOTES) : '' };
  });
})());
const vlRow = (p, notes) => `${C.av(p)}<span class="cp-vl-t"><b>${esc(p.name)}</b><small>${esc(p.role)} · ${esc(p.city)}</small>${notes && p.note ? `<em>${esc(p.note)}</em>` : ''}</span><span class="cp-vl-id">#${String(p.id).padStart(5, '0')}</span>`;
const VL_BIKES = { en: ['Scooter 125', 'Scooter 160', 'City bike', 'E-bike', 'Big scooter'], th: ['สกู๊ตเตอร์ 125', 'สกู๊ตเตอร์ 160', 'จักรยาน', 'จักรยานไฟฟ้า', 'บิ๊กสกู๊ตเตอร์'] };
const VL_PRICE = [350, 450, 150, 250, 600];
let vlBook = null;
const vlBookings = () => (vlBook ||= Array.from({ length: 5000 }, (_, i) => ({ id: 10001 + i, bike: (i * 7) % 5, days: 1 + ((i * 13) % 7) })));
const VL_T = {
  en: { label: 'Bookings', row: 'Row', of: 'of 5,000', go: 'Go', booking: 'Booking', locale: 'en-US', days: (d) => (d === 1 ? '1 day' : `${d} days`),
    picked: (b) => `Booking #${b.id}`, words: { label: 'Bookings', empty: 'No bookings yet', count: (n) => `${n.toLocaleString('en-US')} bookings` } },
  th: { label: 'รายการจอง', row: 'แถวที่', of: 'จาก 5,000', go: 'ไป', booking: 'การจอง', locale: 'th-TH', days: (d) => `${d} วัน`,
    picked: (b) => `การจอง #${b.id}`, words: { label: 'รายการจอง', empty: 'ยังไม่มีการจอง', count: (n) => `${n.toLocaleString('th-TH')} รายการ` } },
};
const vlBookingRow = (b, i, T, lang) => `<span class="cp-vl-n">${(i + 1).toLocaleString(T.locale)}</span><span class="cp-vl-t"><b>${T.booking} #${b.id}</b><small>${esc(VL_BIKES[lang][b.bike])} · ${T.days(b.days)}</small></span><span class="cp-vl-id">฿${(VL_PRICE[b.bike] * b.days).toLocaleString(T.locale)}</span>`;

/* Month calendar demo data (days relative to today, so the demo always looks current) */
const calDay = (k) => { const d = new Date(); d.setDate(d.getDate() + k); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };

// [id, first day (from today), days, tone, time ('' = all day), English, Thai]
const CAL_TEAM = [
  ['e1', -14, 1, 'slate', '', 'Budget review', 'ทบทวนงบประมาณ'],
  ['e2', -9, 1, 'accent', '09:30', 'Sprint planning', 'วางแผนสปรินต์'],
  ['e3', -6, 3, 'teal', '', 'Design sprint', 'ดีไซน์สปรินต์'],
  ['e4', -2, 1, 'rose', '14:00', 'Customer call', 'โทรคุยกับลูกค้า'],
  ['e5', 0, 1, 'accent', '10:00', 'Stand-up', 'ประชุมเช้า'],
  ['e6', 0, 1, 'amber', '13:30', 'Interview: designer', 'สัมภาษณ์ดีไซเนอร์'],
  ['e7', 0, 1, 'good', '16:00', 'Release 2.4', 'ปล่อยเวอร์ชัน 2.4'],
  ['e8', 0, 1, 'violet', '18:00', 'Team dinner', 'กินข้าวทีม'],
  ['e9', 2, 5, 'warn', '', 'Leave: Mali', 'ลาพักร้อน: มะลิ'],
  ['e10', 3, 1, 'sky', '11:00', 'Workshop', 'เวิร์กช็อป'],
  ['e11', 3, 1, 'rose', '15:30', '1:1 with Pim', 'คุยเดี่ยวกับพิม'],
  ['e12', 9, 2, 'indigo', '', 'Team offsite', 'ทริปทีม'],
  ['e13', 12, 1, 'bad', '', 'Payroll cut-off', 'ปิดรอบเงินเดือน'],
  ['e14', 16, 1, 'green', '15:00', 'Demo day', 'วันโชว์ผลงาน'],
];
const calTeam = (lang) => CAL_TEAM.map(([id, a, len, tone, time, en, th]) => ({
  id, title: lang === 'th' ? th : en, start: calDay(a), ...(len > 1 ? { end: calDay(a + len - 1) } : {}), tone, ...(time ? { allDay: false, time } : {}),
}));
const CAL_T = {
  en: { locale: 'en-GB', label: 'Team schedule', added: 'Added “Coffee chat”', moved: (t, d) => `${t} → ${d}`, newOne: 'Coffee chat', words: {} },
  th: { locale: 'th', label: 'ตารางงานทีม', added: 'เพิ่ม “นั่งคุยกาแฟ” แล้ว', moved: (t, d) => `${t} → ${d}`, newOne: 'นั่งคุยกาแฟ',
    words: { label: 'ตารางงานทีม', prev: 'เดือนก่อน', next: 'เดือนถัดไป', today: 'วันนี้', todayMark: 'วันนี้',
      count: (n) => (n ? `${n} รายการ` : 'ไม่มีนัด'), more: (n) => `อีก ${n} รายการ`, moreLabel: (n, day) => `ดูอีก ${n} รายการของ${day}`,
      close: 'ปิด', moveHint: 'กด Alt + ลูกศร เพื่อย้ายไปวันอื่น', moved: (t, day) => `ย้าย ${t} ไป${day}แล้ว` } },
};

// a small studio: [first day (from today), time, room, person index, tone]
const CAL_BOOK = [
  [0, '09:00', 'Studio A', 0, 'teal'], [0, '13:00', 'Studio B', 2, 'rose'], [0, '17:30', 'Studio A', 4, 'teal'],
  [1, '10:00', 'Studio B', 1, 'rose'], [3, '08:30', 'Studio A', 3, 'teal'], [3, '12:00', 'Studio A', 5, 'teal'],
  [5, '15:00', 'Studio B', 0, 'rose'], [6, '', 'Closed for cleaning', -1, 'slate'], [8, '11:00', 'Studio A', 2, 'teal'],
  [10, '09:30', 'Studio B', 4, 'rose'], [10, '14:00', 'Studio A', 1, 'teal'], [10, '18:00', 'Studio B', 3, 'rose'],
  [-3, '10:00', 'Studio A', 5, 'teal'], [-5, '16:00', 'Studio B', 0, 'rose'],
];
const calBookings = () => CAL_BOOK.map(([k, time, room, who, tone], i) => ({
  id: `b${i + 1}`, start: calDay(k), tone, title: who < 0 ? room : `${room} · ${people[who % people.length].name}`,
  ...(time ? { allDay: false, time } : {}), room, who: who < 0 ? null : people[who % people.length],
}));

/** The list under the booking calendar. */
const calBookList = (box, date, events) => {
  const day = new Intl.DateTimeFormat('en-GB', { weekday: 'long', day: 'numeric', month: 'long' }).format(date);
  box.innerHTML = `<div class="cp-cal-list__h"><b>${esc(day)}</b><small>${events.length ? `${events.length} booking${events.length === 1 ? '' : 's'}` : 'Free all day'}</small></div>`
    + (events.length ? `<ul>${events.map((e) => `<li class="cp-cal-list__row" style="--gk-c: var(--gk-hue-${e.tone})"><time>${esc(e.time || 'All day')}</time><span><b>${esc(e.room)}</b>${e.who ? `<small>${esc(e.who.name)}</small>` : ''}</span>${e.who ? C.av(e.who, 'sm') : ''}</li>`).join('')}</ul>`
      : `<p class="cp-cal-list__empty">${icon('calendar')}Nothing booked — both studios are free.</p>`);
  M.slide(box.querySelectorAll('.cp-cal-list__h, li, .cp-cal-list__empty'), { y: 8, stagger: 0.04 });
};

/* donut chart page data */
const DNT_SALES = [['Coffee', 2480], ['Pastries', 1320], ['Sandwiches', 940], ['Tea', 760], ['Merch', 410]];
const DNT_EXTRA = ['Gift cards', 380];                  // "New data" adds / removes this one
const dntUsd = (v) => '$' + Math.round(v).toLocaleString('en-US');
const dntJiggle = (rows) => rows.map(([label, v]) => ({ label, value: Math.round((v * (0.55 + Math.random() * 0.9)) / 10) * 10 }));
const DNT_SORT = { none: false, desc: 'desc', asc: 'asc' };
const DNT_TEAM = [[164, 'Kitchen', 'ครัว'], [212, 'Front of house', 'หน้าร้าน'], [96, 'Delivery', 'ส่งของ'], [72, 'Office', 'ออฟฟิศ'], [48, 'Cleaning', 'ทำความสะอาด']];
const DNT_T = {
  en: { title: 'Hours by team this week', label: 'Hours by team this week', unit: (v) => `${v.toLocaleString('en-US')} h`, centre: 'This week', words: null },
  th: { title: 'ชั่วโมงทำงานแต่ละทีม สัปดาห์นี้', label: 'ชั่วโมงทำงานแต่ละทีม สัปดาห์นี้', unit: (v) => `${v.toLocaleString('th-TH')} ชม.`, centre: 'สัปดาห์นี้',
    words: {
      label: 'กราฟ', total: 'รวม', keys: 'กดลูกศรเพื่อไปทีละส่วน กด Enter เพื่อเลือก',
      slice: (label, value, pct) => `${label}: ${value}, ${pct}`,
      summary: (label, total, n) => `${label} มี ${n} ทีม รวม ${total}`,
      selected: (label) => `เลือก${label}แล้ว`, cleared: 'ยกเลิกการเลือกแล้ว',
      part: 'ทีม', value: 'ชั่วโมง', share: 'สัดส่วน',
    } },
};
const dntTeam = (lang) => DNT_TEAM.map(([value, en, th]) => ({ label: lang === 'th' ? th : en, value }));

/* gauge page data */
const GGE_SALES = { value: 864, max: 1500, goal: 1200 };
const ggeUsd = (v) => '$' + Math.round(v).toLocaleString('en-US');
const ggeRandom = (lo, hi) => Math.round((lo + Math.random() * (hi - lo)) / 2) * 2;
const GGE_T = {
  en: { title: 'Customer score this month', label: 'Out of 100', zones: ['Low', 'Fair', 'Great'], words: null },
  th: { title: 'คะแนนความพอใจของลูกค้าเดือนนี้', label: 'เต็ม 100', zones: ['ต่ำ', 'พอใช้', 'ดีมาก'],
    words: {
      label: 'มาตรวัด', goal: (goal) => `เป้า ${goal}`, reached: 'ถึงเป้าแล้ว',
      valuetext: (value, goal, zone) => `${value}${zone ? ` (${zone})` : ''}${goal ? ` เป้า ${goal}` : ''}`,
    } },
};
const ggeZones = (lang) => [[50, 'bad'], [75, 'warn'], [100, 'good']].map(([to, tone], k) => ({ to, tone, label: GGE_T[lang].zones[k] }));

/* heatmap demo data (days relative to today, so the demo always looks current) */
const hmapIso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const hmapDay = (k) => { const d = new Date(); d.setDate(d.getDate() + k); return hmapIso(d); };

/** A small repeatable random generator, so “New data” gives new numbers but each mount looks the same. */
const hmapRand = (seed) => () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };

// how busy each weekday is (Sun … Sat) for a small studio: weekends are busiest
const HMAP_WEEK = [17, 6, 8, 9, 10, 15, 22];

/** One { date, value } per day for the last 53 weeks; it gets busier towards today, a few days are closed. */
const hmapBookings = (seed = 7) => {
  const r = hmapRand(seed), out = [];
  for (let k = -371; k <= 0; k++) {
    const d = new Date(); d.setDate(d.getDate() + k);
    const trend = 0.65 + 0.5 * ((k + 371) / 371), quiet = r() < 0.04;
    out.push({ date: hmapIso(d), value: quiet ? 0 : Math.round(HMAP_WEEK[d.getDay()] * trend * (0.45 + r() * 1.1)) });
  }
  return out;
};

/** Shop orders as a function of the date (the heatmap asks for every day on show). */
const hmapOrders = (seed, closedMondays) => (date) => {
  if (closedMondays && date.getDay() === 1) return null;
  const x = Math.sin(date.getFullYear() * 7.1 + date.getMonth() * 31.7 + date.getDate() * 3.3 + seed * 11.9) * 10000;
  const r = x - Math.floor(x);
  return Math.round([24, 9, 11, 12, 14, 19, 30][date.getDay()] * (0.5 + r));
};
const hmapBaht = (v) => `฿${Math.round(v * 180).toLocaleString('en-US')}`;   // about ฿180 an order
const HMAP_T = {
  en: { locale: 'en-GB', title: 'Bookings per day', sub: (w) => `Last ${w} weeks`, hint: 'Click a day, or Tab in and use the arrow keys.',
    picked: (day, count) => `${day} — ${count}`, fmtDay: { weekday: 'long', day: 'numeric', month: 'long' },
    words: { label: 'Bookings per day', count: (v, t) => (v == null ? 'No data' : `${t} ${v === 1 ? 'booking' : 'bookings'}`) } },
  th: { locale: 'th-TH', title: 'การจองรายวัน', sub: (w) => `${w} สัปดาห์ล่าสุด`, hint: 'คลิกวันที่ หรือกด Tab แล้วใช้ลูกศร',
    picked: (day, count) => `${day} — ${count}`, fmtDay: { weekday: 'long', day: 'numeric', month: 'long' },
    words: { label: 'การจองรายวัน', keys: 'ลูกศรเลื่อนทีละวันหรือทีละสัปดาห์ Page Up / Page Down ทีละเดือน กด Enter เพื่อเลือกวัน',
      less: 'น้อย', more: 'มาก', count: (v, t) => (v == null ? 'ไม่มีข้อมูล' : `${t} การจอง`),
      summary: (label, from, to, total, best) => `${label} ${from} ถึง ${to} รวม ${total}${best ? ` วันที่ยุ่งที่สุด ${best}` : ''}`,
      selected: (day) => `เลือก${day}แล้ว` } },
};

/* leaderboard demo data */
// the team: [person index in people, Thai name, English role, Thai role]
const LBD_TEAM = [[0, 'พิม', 'Design lead', 'หัวหน้าดีไซน์'], [1, 'อาทิตย์', 'Engineer', 'วิศวกร'], [2, 'มะลิ', 'Product', 'โปรดักต์'],
  [3, 'นิรันดร์', 'Support', 'ซัพพอร์ต'], [4, 'กันยา', 'Marketing', 'การตลาด'], [5, 'ตะวัน', 'Sales', 'ฝ่ายขาย']];

// tasks done per person, one row per week (same order as LBD_TEAM)
const LBD_WEEKS = [[24, 31, 18, 27, 12, 20], [26, 29, 34, 22, 19, 28], [21, 33, 36, 30, 27, 17], [30, 25, 29, 35, 22, 24]];
const lbdTeam = (lang, values) => LBD_TEAM.map(([p, th, role, thRole], i) => ({
  id: `p${p}`, label: lang === 'th' ? th : people[p].name.split(' ')[0], sub: lang === 'th' ? thRole : role, value: values[i], avatar: people[p],
}));
const lbdShuffle = () => LBD_TEAM.map(() => 10 + Math.round(Math.random() * 30));
const LBD_T = {
  en: { title: 'Tasks done this week', week: (n) => `Week ${n}`,
    words: { label: 'Tasks done this week' } },
  th: { title: 'งานที่เสร็จสัปดาห์นี้', week: (n) => `สัปดาห์ที่ ${n}`,
    words: { label: 'งานที่เสร็จสัปดาห์นี้', place: (n) => `อันดับ ${n}`, rank: (n) => `อันดับ ${n}:`,
      up: (n) => `ขึ้น ${n} อันดับ`, down: (n) => `ลง ${n} อันดับ`, fresh: 'ใหม่', freshSr: 'เข้ามาใหม่',
      movedUp: (label, place) => `${label} ขึ้นมา${place}`, joined: (label, place) => `${label} เข้ามาที่${place}`,
      dropped: (label) => `${label} หลุดจากตาราง`, more: (n) => `และอีก ${n} รายการ` } },
};

// the shop: [id, name, category, units sold, price ฿]
const LBD_SHOP = [
  ['tote', 'Canvas tote', 'Bags', 64, 390], ['mug', 'Ceramic mug', 'Kitchen', 88, 250], ['note', 'Linen notebook', 'Paper', 52, 180],
  ['candle', 'Scented candle', 'Home', 41, 320], ['cap', 'Cotton cap', 'Clothing', 37, 290], ['pen', 'Brass pen', 'Paper', 29, 450],
  ['bottle', 'Steel bottle', 'Kitchen', 46, 420], ['socks', 'Wool socks', 'Clothing', 23, 160],
];
const LBD_EXTRA = ['lamp', 'Desk lamp', 'Home', 0, 890];   // “Add product” brings it in with a rush of sales
const lbdShop = (units, show) => Object.entries(units).map(([id, n]) => {
  const [, name, cat, , price] = [...LBD_SHOP, LBD_EXTRA].find((p) => p[0] === id);
  return { id, label: name, sub: cat, value: show === 'baht' ? n * price : n };
});
const lbdBaht = (v) => `฿${v.toLocaleString('en-US')}`;

/* Accordion demo data */
const AC_SETTINGS = [
  { id: 'account', icon: 'user', title: 'Account', sub: 'Name, email and sign-in', body: '<p>Change the name people see, the email you sign in with, and turn on two-step sign-in.</p><p><a href="#">Edit account →</a></p>' },
  { id: 'alerts', icon: 'bell', title: 'Notifications', sub: 'What we tell you, and where', badge: 3, body: '<p>Choose which updates reach you by email, by push, or not at all. Quiet hours keep the phone still at night.</p>' },
  { id: 'privacy', icon: 'lock', title: 'Privacy', sub: 'Who can see your work', body: '<p>Pick who can find you, see when you are online, and mention you. Download everything we keep about you at any time.</p>' },
  { id: 'billing', icon: 'card', title: 'Billing', sub: 'Plan, invoices and card', body: '<p>You are on the Team plan. Invoices are sent on the 1st of each month to the billing email.</p>' },
  { id: 'danger', icon: 'trash', title: 'Delete workspace', sub: 'Ask an owner', disabled: true, body: '' },
];
const AC_FAQ = {
  en: { search: 'Search questions…', count: (n) => (n === 1 ? '1 answer' : `${n} answers`), none: 'No answers match. Try another word.', items: [
    ['What do I need to rent a bike?', '<p>A driving licence that covers motorbikes and a passport or ID card. We take a photo of both; we never keep the passport.</p>'],
    ['Is a helmet included?', '<p>Yes, one helmet comes with every bike. A second helmet is ฿40 a day.</p>'],
    ['Can I return the bike somewhere else?', '<p>Yes, at either of our two shops. Returning to a hotel costs ฿150 and must be booked the day before.</p>'],
    ['What happens if it rains?', '<p>Every bike has two rain jackets under the seat. If you would rather not ride, you can move your booking for free up to 2 hours before.</p>'],
    ['How do I pay the deposit?', '<p>By card or QR. The deposit is ฿3,000 and goes back the moment the bike is checked on return.</p>'],
    ['What if the bike breaks down?', '<p>Call the number on the key tag. Inside the city we bring a new bike within an hour, day or night.</p>'],
  ] },
  th: { search: 'ค้นหาคำถาม…', count: (n) => `พบ ${n} คำตอบ`, none: 'ไม่พบคำตอบที่ตรงกัน ลองคำอื่นดูนะ', items: [
    ['เช่ารถต้องใช้อะไรบ้าง', '<p>ใบขับขี่รถจักรยานยนต์ และบัตรประชาชนหรือพาสปอร์ต เราถ่ายรูปไว้เท่านั้น ไม่เก็บพาสปอร์ตตัวจริง</p>'],
    ['มีหมวกกันน็อกให้ไหม', '<p>มีให้ 1 ใบกับรถทุกคัน ถ้าต้องการใบที่สองคิดวันละ ฿40</p>'],
    ['คืนรถที่อื่นได้ไหม', '<p>ได้ที่ร้านทั้งสองสาขา ถ้าให้ไปรับที่โรงแรมคิด ฿150 และต้องแจ้งล่วงหน้า 1 วัน</p>'],
    ['ถ้าฝนตกทำอย่างไร', '<p>ใต้เบาะมีเสื้อกันฝน 2 ตัว ถ้าไม่อยากขี่ เลื่อนการจองได้ฟรีก่อนเวลารับรถ 2 ชั่วโมง</p>'],
    ['จ่ายเงินมัดจำอย่างไร', '<p>จ่ายด้วยบัตรหรือสแกน QR มัดจำ ฿3,000 คืนทันทีหลังตรวจรถตอนคืน</p>'],
    ['ถ้ารถเสียระหว่างทาง', '<p>โทรเบอร์ที่ติดอยู่กับพวงกุญแจ ในเมืองเราเอารถคันใหม่ไปให้ภายใน 1 ชั่วโมง ทั้งกลางวันและกลางคืน</p>'],
  ] },
};

/* Carousel demo data */
const CR_CARDS = [['indigo', 'Plan the week', 'calendar'], ['teal', 'Cover the gaps', 'people'], ['rose', 'Keep in touch', 'chat'], ['amber', 'Count the money', 'wallet'], ['violet', 'Ship it', 'send'], ['sky', 'Take a break', 'coffee'], ['green', 'Grow the team', 'sparkle']];
const crCard = ([tone, title, ic], i) => `<div class="cp-cr-card" style="--gk-c: var(--gk-hue-${tone})"><span>${icon(ic)}</span><b>${String(i + 1).padStart(2, '0')}</b><h4>${esc(title)}</h4><small>Slide ${i + 1} of ${CR_CARDS.length}</small></div>`;
let crPhotos = null;
const crPics = () => (crPhotos ||= [7, 2, 9, 4, 11].map((k) => puArt(k, 800, 560).toDataURL('image/jpeg', 0.82)));
const CR_T = {
  en: { name: 'Scooter 125', sub: 'Automatic · 2 helmets · phone holder', per: '/ day', book: 'Book this bike', booked: 'Added to your booking', alt: (i) => `Photo ${i} of the scooter`,
    words: {}, rate: { label: 'Rating', of: (v, m) => `${v} out of ${m}` }, reviews: '128 reviews' },
  th: { name: 'สกู๊ตเตอร์ 125', sub: 'ออโต้ · หมวก 2 ใบ · ที่วางมือถือ', per: '/ วัน', book: 'จองคันนี้', booked: 'เพิ่มลงรายการจองแล้ว', alt: (i) => `รูปที่ ${i} ของสกู๊ตเตอร์`,
    words: { label: 'รูปรถ', prev: 'รูปก่อนหน้า', next: 'รูปถัดไป', slide: (i, n) => `${i} จาก ${n}`, goTo: (i) => `ไปรูปที่ ${i}`, pause: 'หยุด', play: 'เล่น' },
    rate: { label: 'คะแนน', of: (v, m) => `${v} จาก ${m} ดาว` }, reviews: '128 รีวิว' },
};

/* Swipe actions demo data */
const SW_MAIL = [
  ['m1', 0, 'Your order has shipped', 'It should arrive on Friday. Track it any time from your account.', '09:41', true],
  ['m2', 1, 'Design review moved', 'Can we meet at 3pm instead? The room is booked until 2.', '08:15', true],
  ['m3', 2, 'Invoice #2041', 'Thanks for your payment. A copy of the receipt is attached.', 'Mon', false],
  ['m4', 3, 'Weekend shifts', 'Two people still need to confirm their Saturday shift.', 'Mon', false],
  ['m5', 4, 'New comment on “Roadmap”', 'Looks good. Should the mobile work come first?', 'Sun', false],
  ['m6', 5, 'Password changed', 'If this was not you, reset it from the sign-in page.', 'Sat', false],
];
const SW_TASKS = {
  th: [['t1', 'โทรยืนยันลูกค้า 3 ราย', 'วันนี้ 10:00'], ['t2', 'เช็กน้ำมันเครื่องรถคันที่ 4', 'วันนี้'], ['t3', 'ส่งใบเสร็จเดือนนี้', 'พรุ่งนี้'], ['t4', 'ถ่ายรูปรถคันใหม่ลงเว็บ', 'ศ.'], ['t5', 'ต่อประกันรถ 2 คัน', 'สัปดาห์หน้า']],
  en: [['t1', 'Call back three customers', 'Today 10:00'], ['t2', 'Check the oil on bike 4', 'Today'], ['t3', 'Send this month’s receipts', 'Tomorrow'], ['t4', 'Photos of the new bike', 'Fri'], ['t5', 'Renew insurance for 2 bikes', 'Next week']],
};
const SW_T = {
  th: { done: 'เสร็จ', undo: 'ทำใหม่', later: 'ไว้ก่อน', del: 'ลบ', deleted: 'ลบแล้ว', undoBtn: 'ย้อนกลับ', undone: 'คืนให้แล้ว', snoozed: 'เลื่อนไปพรุ่งนี้', title: 'งานวันนี้' },
  en: { done: 'Done', undo: 'Not done', later: 'Later', del: 'Delete', deleted: 'Deleted', undoBtn: 'Undo', undone: 'Restored', snoozed: 'Moved to tomorrow', title: 'Today' },
};
const swMailRow = ([id, who, subj, text, time, unread]) => `<div class="cp-sw-mail${unread ? ' gk-is-unread' : ''}">${C.av(people[who % people.length])}<div class="cp-sw-mail__t"><b>${esc(people[who % people.length].name)}<i class="cp-sw-flag" aria-hidden="true">${icon('flag')}</i><time>${esc(time)}</time></b><span>${esc(subj)}</span><small>${esc(text)}</small></div></div>`;
const TONES = [['good', 'Paid'], ['warn', 'Pending'], ['bad', 'Overdue'], ['accent', 'New'], ['plain', 'Draft']];
const PROJECTS = ['Summer menu', 'Staff handbook', 'Holiday rota', 'Kitchen refit', 'Loyalty cards'];

/* ---------------- data display ---------------- */
const INVOICES = [['#1042', 'Lotus Café', 'paid'], ['#1043', 'Green Fork', 'pending'], ['#1044', 'Blue Door Bakery', 'overdue'], ['#1045', 'Noodle Corner', 'draft']];
const INV_STATUS = { paid: ['Paid', 'good', 'check'], pending: ['Pending', 'warn', 'clock'], overdue: ['Overdue', 'bad', 'alert'], draft: ['Draft', 'plain', 'edit'] };

/** tag() escapes its text, so a tag with an icon is built by hand with the same classes. */
const iconTag = (label, tone, ic) => `<span class="gk-tag gk-tag--${tone}">${icon(ic)}${esc(label)}</span>`;
const invTag = (s, c) => { const [l, t, ic] = INV_STATUS[s]; return c.icons ? iconTag(l, t, ic) : C.tag(l, t, c.dot); };
const MENU = [['inbox', 'Inbox', 'mail', 12], ['mentions', 'Mentions', 'chat', 3], ['saved', 'Saved', 'heart', 0], ['done', 'Done', 'check', 0]];
const menuItem = ([, l, ic, n], c, cls) => `<button type="button" class="${cls}">${icon(ic)}<span>${l}</span>${n || c.zero ? C.badge(n, c.tone) : ''}</button>`;

/* table data */
const TEAM = [
  { p: people[0], status: 'active', load: 0.86, hours: 38 },
  { p: people[1], status: 'active', load: 0.64, hours: 32 },
  { p: people[2], status: 'away', load: 0.3, hours: 12 },
  { p: people[3], status: 'active', load: 0.95, hours: 41 },
  { p: people[4], status: 'off', load: 0, hours: 0 },
  { p: people[5], status: 'away', load: 0.52, hours: 24 },
];
const STATUS = { active: ['Active', 'good'], away: ['Away', 'warn'], off: ['Off today', 'plain'] };
const STATUS_CHIPS = [['all', 'All'], ['active', 'Active'], ['away', 'Away'], ['off', 'Off']];
const COLS = [['name', 'Person'], ['status', 'Status'], ['load', 'Load'], ['hours', 'Hours']];
const sortBy = (list, key, dir) => [...list].sort((a, b) => {
  const va = key === 'name' ? a.p.name : a[key], vb = key === 'name' ? b.p.name : b[key];
  return (va > vb ? 1 : va < vb ? -1 : 0) * dir;
});
const teamRow = (r, c) => `<tr>
  <td>${c.avatars ? C.cell(r.p, r.p.role) : `<b>${esc(r.p.name)}</b>`}</td>
  <td>${C.tag(...STATUS[r.status])}</td>
  <td>${c.meters ? `<span class="cp-load">${C.meter(r.load, loadTone(r.load))}<small>${Math.round(r.load * 100)}%</small></span>` : `${Math.round(r.load * 100)}%`}</td>
  <td class="gk-r">${r.hours} h</td></tr>`;
const teamRows = (list, c) => (list.length ? list.map((r) => teamRow(r, c)).join('')
  : `<tr><td colspan="4">${C.empty('people', 'Nobody here', 'Try another filter.')}</td></tr>`);
const teamTable = (c, rows) => `<table class="gk-table"><thead><tr>${COLS.map(([k, l]) => `<th class="${k === 'hours' ? 'gk-r' : ''}"><button type="button" class="cp-sort ${k === 'name' ? 'gk-is-on' : ''}" data-sort="${k}">${l}${icon('sort')}</button></th>`).join('')}</tr></thead><tbody>${teamRows(rows, c)}</tbody></table>`;

/* data grid page data */
const CATS = [['coffee', 'Coffee'], ['tea', 'Tea'], ['gear', 'Gear'], ['cups', 'Cups']];
const STOCK = [
  ['House blend, 250 g', 'CF-001', 'coffee', 412, 14, true], ['House blend, 1 kg', 'CF-002', 'coffee', 96, 46, true],
  ['Night owl decaf', 'CF-010', 'coffee', 0, 15, false], ['Single origin Doi Chang', 'CF-021', 'coffee', 38, 19, true],
  ['Jasmine green tea', 'TE-004', 'tea', 120, 9, true], ['Thai milk tea mix', 'TE-008', 'tea', 22, 11, true],
  ['Ceramic dripper', 'GR-002', 'gear', 15, 28, true], ['Paper filters ×100', 'GR-011', 'gear', 240, 6, true],
  ['Gooseneck kettle', 'GR-015', 'gear', 9, 64, true], ['Hand grinder', 'GR-020', 'gear', 4, 89, false],
  ['Glass mug, 350 ml', 'CU-001', 'cups', 58, 12, true], ['Travel cup', 'CU-006', 'cups', 31, 24, true],
].map(([name, sku, cat, stock, price, active], i) => ({ id: i + 1, name, sku, cat, stock, price, active }));
const stockOpts = (c) => ({
  rows: STOCK,
  columns: [
    { key: 'name', label: 'Product', edit: c.edit, validate: (v) => (String(v).trim() ? '' : 'Give it a name') },
    { key: 'sku', label: 'SKU', wrap: false },
    { key: 'cat', label: 'Category', type: 'select', options: CATS, edit: c.edit, filter: c.filter },
    { key: 'stock', label: 'In stock', type: 'number', align: 'right', edit: c.edit, min: 0, validate: (v) => (v < 0 ? 'Stock can’t be below 0' : '') },
    { key: 'price', label: 'Price', type: 'number', align: 'right', edit: c.edit, min: 0, step: 0.5, format: (v) => '$' + Number(v || 0).toFixed(2) },
    { key: 'active', label: 'On sale', type: 'bool', edit: c.edit },
  ],
  search: c.search, searchPlaceholder: 'Search products…', pageSize: +c.page,
  select: c.select, remove: c.select, add: c.add, addLabel: 'Add product',
  newRow: () => ({ name: '', sku: 'NEW-' + String(Math.floor(Math.random() * 900) + 100), cat: 'coffee', stock: 0, price: 0, active: true }),
  density: c.density, stripes: c.stripes,
  onChange: (row, key, v) => say(`Saved ${row.name || 'new product'}`, { icon: 'check' }),
  onRemove: (rows) => say(`Deleted ${rows.length} ${rows.length === 1 ? 'product' : 'products'}`, { icon: 'trash' }),
});
const ROTA_SHIFTS = [['early', 'Early 07–15'], ['day', 'Day 09–17'], ['late', 'Late 14–22'], ['off', 'Off']];
const ROTA = [[0, 'day', 40, false], [1, 'early', 36, true], [2, 'late', 32, false], [3, 'early', 40, false], [4, 'off', 0, false], [5, 'day', 24, true]]
  .map(([who, shift, hours, oncall], i) => ({ id: i + 1, who, shift, hours, oncall }));
const DAYS = [['Monday', 3, 24], ['Tuesday', 4, 30], ['Wednesday', 4, 31], ['Thursday', 5, 38], ['Friday', 6, 46]];
const dayTable = (c, rows = DAYS) => {
  const r = c.right ? ' class="gk-r"' : '';
  const sum = (k) => DAYS.reduce((s, d) => s + d[k], 0);
  return `<table class="gk-table${c.stripes ? ' gk-table--striped' : ''}"><thead><tr><th>Day</th><th${r}>People</th><th${r}>Hours</th></tr></thead>`
    + `<tbody>${rows.map(([d, p, h]) => `<tr><td>${d}</td><td${r}>${p}</td><td${r}>${h} h</td></tr>`).join('')}${rows.length < DAYS.length ? '<!-- more rows -->' : ''}</tbody>`
    + `${c.total ? `<tfoot><tr><td>Total</td><td${r}>${sum(1)}</td><td${r}>${sum(2)} h</td></tr></tfoot>` : ''}</table>`;
};

/* card / kpi */
const KPIS = [
  ['Hours booked', 1284, '', 'h', 0, '+8% on last week', ''],
  ['Revenue', 48250, '$', '', 0, 'This month', ''],
  ['Fill rate', 92.4, '', '%', 1, '3 gaps left', 'gk-kpi--good'],
  ['Open shifts', 7, '', '', 0, 'Need cover', 'gk-kpi--bad'],
];
const KPI_COLS = { 4: '', 3: 'kpis--3', 2: 'kpis--2' };
const kpiCls = (c, i, cls) => (i === 0 && c.accent ? 'gk-kpi--accent' : cls);

/** num(1284, '', 'h') as code, leaving off trailing defaults. */
const numCall = (v, pre, suf, dec) => `num(${[v, ...(pre || suf || dec ? [q(pre)] : []), ...(suf || dec ? [q(suf)] : []), ...(dec ? [dec] : [])].join(', ')})`;
const TREND = { up: ['+12% on last week', 'good', 'gk-kpi--good'], down: ['−8% on last week', 'bad', 'gk-kpi--bad'], flat: ['Same as last week', 'plain', ''] };
const cardRight = (c) => (c.right === 'button' ? C.btn('Open', { size: 'sm', iconRight: 'arrowR' }) : c.right === 'tag' ? C.tag('On track', 'good') : '');
const cardBody = `<p class="cp-muted">${lorem(1)}</p><div class="cp-row cp-row--start cp-mt">${C.avs(people, 3)}<span class="cp-grow">${C.meter(0.68, 'good')}</span><small class="cp-note">68%</small></div>`;
const SHIFT_LIST = [[people[0], '7:00 – 15:00', 'Confirmed', 'good'], [people[1], '9:00 – 17:00', 'Confirmed', 'good'], [people[2], '12:00 – 20:00', 'Swap asked', 'warn'], [people[3], '14:00 – 22:00', 'Confirmed', 'good'], [people[5], '16:00 – 23:00', 'Draft', 'plain']];
const shiftRows = (n, cls = '') => SHIFT_LIST.slice(0, n).map(([p, t, l, tone]) => `<div${cls ? ` class="${cls}"` : ''}>${C.cell(p, t)}${C.tag(l, tone)}</div>`).join('');

/* empty */
const emptyOf = (c) => C.empty(c.icon, esc(c.title), esc(c.body), c.action ? C.btn(esc(c.actionLabel), { variant: 'primary', icon: 'plus', attrs: 'data-act' }) : '');
const projectList = (list) => list.map((n) => `<div class="cp-file"><span class="cp-file__icon">${icon('layers')}</span><span class="gk-cell__text"><b>${esc(n)}</b><small>Updated this week</small></span></div>`).join('');
const CH_PEOPLE = { pim: { name: 'Pim Wong', tone: 'rose' } };
const CH_T = {
  en: {
    start: [['pim', 'Hi! Is the Click 125 free tomorrow?'], ['pim', 'From 9 in the morning to 6.'], ['me', 'Yes, it is. Shall I book it for you?']],
    replies: ['Yes please! Can I pick it up at 8:45?', 'Do you have a second helmet?', 'Great, thank you 🙏', 'See you tomorrow!'],
  },
  th: {
    start: [['pim', 'สวัสดีค่ะ พรุ่งนี้ Click 125 ว่างไหมคะ'], ['pim', 'ตั้งแต่ 9 โมงถึง 6 โมงเย็นค่ะ'], ['me', 'ว่างครับ ให้จองไว้เลยไหมครับ']],
    replies: ['จองเลยค่ะ มารับ 8:45 ได้ไหมคะ', 'มีหมวกกันน็อกใบที่สองไหมคะ', 'ขอบคุณมากค่ะ 🙏', 'เจอกันพรุ่งนี้ค่ะ'],
  },
};
const CH_WORDS_TH = { log: 'แชท', placeholder: 'พิมพ์ข้อความ…', send: 'ส่ง', newer: 'ข้อความใหม่', sending: 'กำลังส่ง', sent: 'ส่งแล้ว', read: 'อ่านแล้ว', failed: 'ส่งไม่สำเร็จ', retry: 'ส่งอีกครั้ง', you: 'คุณ' };
const CH_WORDS_TH_LIT = "{ placeholder: 'พิมพ์ข้อความ…', send: 'ส่ง', sent: 'ส่งแล้ว', read: 'อ่านแล้ว', failed: 'ส่งไม่สำเร็จ', retry: 'ส่งอีกครั้ง' /* … */ }";
const CD_TH = { d: 'วัน', h: 'ชั่วโมง', m: 'นาที', s: 'วินาที', label: 'เหลือเวลา', ended: 'หมดเวลาแล้ว' };
const CD_TH_LIT = "{ d: 'วัน', h: 'ชั่วโมง', m: 'นาที', s: 'วินาที', label: 'เหลือเวลา', ended: 'หมดเวลาแล้ว' }";
const CD_UNITS = { dhms: ['d', 'h', 'm', 's'], hms: ['h', 'm', 's'], dhm: ['d', 'h', 'm'] };
const cdAhead = () => Date.now() + ((2 * 24 + 3) * 3600 + 4 * 60 + 30) * 1000;
const PL_PLANS = [
  { id: 'city', name: 'City', price: '฿250', period: '/ day', note: 'Scooter 125' },
  { id: 'plus', name: 'Plus', price: '฿320', period: '/ day', note: 'Scooter 160' },
  { id: 'tour', name: 'Tour', price: '฿450', period: '/ day', note: 'Adventure 160' },
];
const PL_FEATURES = [
  { group: 'Ride' },
  { label: 'Helmet', values: { city: true, plus: true, tour: true } },
  { label: 'Second helmet', values: { city: false, plus: true, tour: true } },
  { label: 'Phone holder', values: { city: false, plus: true, tour: true } },
  { label: 'Free km a day', values: { city: '100', plus: '200', tour: 'No limit' } },
  { group: 'Care' },
  { label: 'Insurance', hint: 'Theft and damage', values: { city: false, plus: 'Basic', tour: 'Full' } },
  { label: 'Roadside help', values: { city: false, plus: false, tour: true } },
  { label: 'Delivery to your hotel', values: { city: false, plus: true, tour: true } },
];
const plFeatures = (groups) => (groups ? PL_FEATURES : PL_FEATURES.filter((f) => !f.group));

/* checklist page data */
const CL_ITEMS = {
  en: [['c1', 'Write the home page words', true], ['c2', 'Pick photos for the shop cards', true], ['c3', 'Set up the payment account', false], ['c4', 'Test ad slot booking on a phone', false], ['c5', 'Invite the first ten shops', false]],
  th: [['c1', 'เขียนข้อความหน้าแรก', true], ['c2', 'เลือกรูปการ์ดร้านค้า', true], ['c3', 'เปิดบัญชีรับเงิน', false], ['c4', 'ทดสอบจองพื้นที่โฆษณาบนมือถือ', false], ['c5', 'ชวนร้านค้า 10 ร้านแรก', false]],
};
const clItems = (lang) => CL_ITEMS[lang].map(([id, text, done]) => ({ id, text, done }));
const CL_TH = {
  title: 'รายการย่อย', add: 'เพิ่มรายการ', addButton: 'เพิ่ม', remove: 'ลบ', edit: 'แก้ข้อความ', move: 'ลากเพื่อย้าย',
  done: (n) => `เสร็จแล้ว (${n})`, allDone: 'ครบแล้ว', progress: (d, t) => `เสร็จ ${d} จาก ${t}`,
  hint: 'กด Alt กับลูกศรขึ้นลงเพื่อย้าย กด Enter เพื่อแก้ข้อความ',
  added: (t) => `เพิ่ม ${t} แล้ว`, removed: (t) => `ลบ ${t} แล้ว`, moved: (t, p, n) => `${t}: ลำดับ ${p} จาก ${n}`, empty: 'ยังไม่มีรายการ',
};
const CL_TH_LIT = "{ title: 'รายการย่อย', add: 'เพิ่มรายการ', done: (n) => 'เสร็จแล้ว (' + n + ')', allDone: 'ครบแล้ว' /* … */ }";
const CL_CARD = [['k1', 'Measure the stand', true], ['k2', 'Order the banner', true], ['k3', 'Book the van', false]];

/* gantt page data: "Launch the marketplace website", dates counted from today */
const gtDay = (k) => { const d = new Date(); d.setDate(d.getDate() + k); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
const GT_COLORS = { Plan: 'var(--gk-hue-indigo)', Design: 'var(--gk-hue-rose)', Build: 'var(--gk-hue-teal)', Launch: 'var(--gk-hue-amber)' };
const GT_GROUPS_TH = { Plan: 'วางแผน', Design: 'ออกแบบ', Build: 'สร้าง', Launch: 'เปิดตัว' };
const GT_TASKS = [
  // id, name, Thai name, from, to (days from today), progress, waits for, group, who, milestone
  ['brief', 'Write the brief', 'เขียนบรีฟ', -8, -4, 100, [], 'Plan', 'Ploy'],
  ['flows', 'Sitemap and flows', 'ผังเว็บและขั้นตอน', -3, 0, 80, ['brief'], 'Plan', 'Ploy'],
  ['brand', 'Logo and colours', 'โลโก้และสี', -2, 3, 50, [], 'Design', 'Mint'],
  ['ui', 'Page designs', 'ออกแบบหน้าเว็บ', 1, 6, 10, ['flows'], 'Design', 'Mint'],
  ['front', 'Front end', 'หน้าบ้าน', 7, 14, 0, ['ui'], 'Build', 'Ton'],
  ['pay', 'Payments', 'ระบบชำระเงิน', 8, 12, 0, ['flows'], 'Build', 'Beam'],
  ['ads', 'Ad slot booking', 'ระบบจองโฆษณา', 9, 16, 0, ['ui'], 'Build', 'Ton'],
  ['qa', 'Testing', 'ทดสอบ', 17, 20, 0, ['front', 'pay', 'ads'], 'Launch', 'Ploy'],
  ['live', 'Go live', 'เปิดเว็บ', 21, 21, 0, ['qa'], 'Launch', '', true],
];
const gtTasks = (lang = 'en', groups = true) => GT_TASKS.map(([id, name, th, a, b, progress, deps, group, who, milestone]) => ({
  id, name: lang === 'th' ? th : name, start: gtDay(a), end: gtDay(b), progress, deps, who, color: GT_COLORS[group],
  ...(groups ? { group: lang === 'th' ? GT_GROUPS_TH[group] : group } : {}), ...(milestone ? { milestone: true } : {}),
}));
const GT_TH = {
  chart: 'แผนงาน', task: 'งาน', today: 'วันนี้', milestone: 'หมุดหมาย', day: 'วัน', days: 'วัน', done: 'เสร็จ',
  tasks: (n) => `${n} งาน`, pushed: (n) => `เลื่อนงานอื่น ${n} งาน`, late: (name) => `เริ่มก่อน ${name} เสร็จ`,
  hint: 'กดลูกศรซ้ายขวาเพื่อเลื่อนทีละวัน กด Shift กับลูกศรเพื่อเปลี่ยนวันจบ',
};
const GT_TH_LIT = "{ task: 'งาน', today: 'วันนี้', milestone: 'หมุดหมาย', day: 'วัน', days: 'วัน', tasks: (n) => n + ' งาน', pushed: (n) => 'เลื่อนงานอื่น ' + n + ' งาน' /* … */ }";
const GT_SMALL = [['s1', 'Shoot the bike photos', 0, 2, 60, []], ['s2', 'Edit the photos', 3, 4, 0, ['s1']], ['s3', 'Upload to the shop page', 5, 5, 0, ['s2']], ['s4', 'Photos live', 6, 6, 0, ['s3'], true]];

/* ---------------- activity timeline page data ---------------- */
const actAgo = (min) => new Date(Date.now() - min * 60000);
const actItems = (items) => items.map((it) => ({ ...it, time: actAgo(it.min) }));
const ACT_TH_PEOPLE = [{ name: 'พิม', ini: 'พ', tone: 'indigo' }, { name: 'อาทิตย์', ini: 'อ', tone: 'teal' }, { name: 'มะลิ', ini: 'ม', tone: 'rose' }, { name: 'นิรันดร์', ini: 'น', tone: 'amber' }, { name: 'กัญญา', ini: 'ก', tone: 'violet' }, { name: 'ตะวัน', ini: 'ต', tone: 'green' }];
const ACT_T = {
  en: {
    title: 'Shop activity', sub: 'Corner Café',
    items: [
      { id: 'e1', min: 3, who: people[0], what: 'approved the refund for order #1042', detail: '฿180 back to the card', icon: 'check', tone: 'good' },
      { id: 'e2', min: 18, who: people[3], what: 'replied to a review', detail: '“Thank you — see you again soon!”', icon: 'chat', tone: 'sky' },
      { id: 'e3', min: 42, who: 'Online shop', what: 'received order #1042', detail: 'Flat white × 2 · Almond croissant', icon: 'box', tone: 'accent' },
      { id: 'e4', min: 130, who: people[1], what: 'restocked oat milk', detail: '12 cartons', icon: 'tag', tone: 'amber' },
      { id: 'e5', min: 60 * 26, who: people[2], what: 'changed the opening hours', detail: 'Saturday 8:00–18:00', icon: 'clock', tone: 'violet' },
      { id: 'e6', min: 60 * 74, who: 'System', what: 'backed up the menu', icon: 'download', tone: 'plain' },
    ],
    fresh: [
      { who: people[4], what: 'posted a new offer', detail: 'Buy 2 cold brews, get 1 free', icon: 'sparkle', tone: 'rose' },
      { who: 'Online shop', what: 'received order #1043', detail: 'Iced latte × 1', icon: 'box', tone: 'accent' },
      { who: people[3], what: 'marked order #1043 ready', icon: 'check', tone: 'good' },
      { who: people[5], what: 'closed the till', detail: '฿12,480 today', icon: 'wallet', tone: 'green' },
    ],
  },
  th: {
    title: 'ความเคลื่อนไหวของร้าน', sub: 'ร้านกาแฟหัวมุม',
    words: { label: 'ความเคลื่อนไหว', now: 'เมื่อสักครู่', added: (t) => `ใหม่: ${t}`, more: (n) => `และอีก ${n} รายการ` },
    items: [
      { id: 'e1', min: 3, who: ACT_TH_PEOPLE[0], what: 'อนุมัติคืนเงินออเดอร์ #1042', detail: 'คืน ฿180 เข้าบัตร', icon: 'check', tone: 'good' },
      { id: 'e2', min: 18, who: ACT_TH_PEOPLE[3], what: 'ตอบรีวิวลูกค้า', detail: '“ขอบคุณค่ะ แล้วแวะมาใหม่นะคะ”', icon: 'chat', tone: 'sky' },
      { id: 'e3', min: 42, who: 'ร้านออนไลน์', what: 'ได้รับออเดอร์ #1042', detail: 'แฟลตไวท์ × 2 · ครัวซองต์อัลมอนด์', icon: 'box', tone: 'accent' },
      { id: 'e4', min: 130, who: ACT_TH_PEOPLE[1], what: 'เติมสต็อกนมโอ๊ต', detail: '12 กล่อง', icon: 'tag', tone: 'amber' },
      { id: 'e5', min: 60 * 26, who: ACT_TH_PEOPLE[2], what: 'เปลี่ยนเวลาเปิดร้าน', detail: 'วันเสาร์ 8:00–18:00', icon: 'clock', tone: 'violet' },
      { id: 'e6', min: 60 * 74, who: 'ระบบ', what: 'สำรองข้อมูลเมนู', icon: 'download', tone: 'plain' },
    ],
    fresh: [
      { who: ACT_TH_PEOPLE[4], what: 'ลงโปรโมชันใหม่', detail: 'โคลด์บรูว์ซื้อ 2 แถม 1', icon: 'sparkle', tone: 'rose' },
      { who: 'ร้านออนไลน์', what: 'ได้รับออเดอร์ #1043', detail: 'ลาเต้เย็น × 1', icon: 'box', tone: 'accent' },
      { who: ACT_TH_PEOPLE[3], what: 'ทำออเดอร์ #1043 เสร็จแล้ว', icon: 'check', tone: 'good' },
      { who: ACT_TH_PEOPLE[5], what: 'ปิดยอดเงินสด', detail: 'วันนี้ ฿12,480', icon: 'wallet', tone: 'green' },
    ],
  },
};
const ACT_ORDER = [['Order placed', 'Flat white × 2 · Almond croissant'], ['Payment received', '฿145 by card'], ['Barista started', 'Nok is making your drinks'], ['Out for delivery', 'Rider is 1.2 km away'], ['Delivered', 'Left at the front desk']];

/* ---------------- before / after page data ---------------- */
const BA_TH = { before: 'สว่าง', after: 'มืด', label: 'เส้นแบ่งสว่างกับมืด', value: (n) => `ฝั่งสว่าง ${n}%` };
const baScene = (side) => `<div class="cp-ba-scene gk-is-${side}" role="img" aria-label="${side === 'before' ? 'Before: the shop front, grey and unlit' : 'After: the shop front with warm lights, a striped awning and a plant by the door'}">`
  + '<i class="cp-ba-scene__sun"></i><i class="cp-ba-scene__wall"></i><i class="cp-ba-scene__sign"></i><i class="cp-ba-scene__awning"></i><i class="cp-ba-scene__win"></i><i class="cp-ba-scene__door"></i><i class="cp-ba-scene__plant"></i></div>';
const baCard = (theme, th) => `<div class="cp-ba-card" data-theme="${theme}" inert><div class="cp-ba-card__in">`
  + `<div class="cp-ba-card__top">${C.av(th ? ACT_TH_PEOPLE[0] : people[0])}<span class="cp-ba-card__who"><b>${th ? 'พิม' : 'Pim Wong'}</b><small>${th ? 'หัวหน้าทีมออกแบบ' : 'Design lead'}</small></span>${C.tag(th ? 'ออนไลน์' : 'Online', 'good')}</div>`
  + `<div class="cp-ba-card__kpis">${C.kpi(th ? 'งานจอง' : 'Bookings', '128', th ? '+12 วันนี้' : '+12 today')}${C.kpi(th ? 'ยอดขาย' : 'Revenue', '฿42k', th ? 'เดือนนี้' : 'this month')}</div>`
  + `<span class="gk-meter gk-is-good"><i style="transform:scaleX(.68)"></i></span>`
  + `<div class="cp-ba-card__btns">${C.btn(th ? 'ส่งข้อความ' : 'Message', { size: 'sm', icon: 'chat' })}${C.btn(th ? 'ดูโปรไฟล์' : 'View profile', { size: 'sm', variant: 'primary' })}</div></div></div>`;

export default {
  image,
  /* ======================================================================= data › tag */
  tag: {
    title: 'Tag',
    lead: 'A tag is a small coloured label for a status, like “Paid” or “Overdue”. Five tones cover the usual kinds of status.',
    examples: [
      {
        title: 'Tags',
        desc: 'Five tones for five kinds of status. Type your own text.',
        stage: { height: 190 },
        controls: [
          { type: 'text', key: 'text', label: 'Text', value: 'Active' },
          { type: 'seg', key: 'tone', label: 'Tone', options: TONES.map(([t]) => [t, t[0].toUpperCase() + t.slice(1)]), value: 'good' },
          { type: 'switch', key: 'dot', label: 'Dot', value: true },
        ],
        html: (c) => `<div class="cp-col"><div class="cp-zoom">${C.tag(c.text, c.tone, c.dot)}</div><div class="cp-row">${TONES.map(([t, l]) => C.tag(l, t, c.dot)).join('')}</div></div>`,
        mount: (stage) => stage.addEventListener('click', (e) => { const t = e.target.closest('.gk-tag'); if (t) M.pop(t); }),
        code: (c) => tabsOf(`import { tag } from '@gecko-ui-kit/components'

cell.innerHTML = tag(${q(c.text)}, ${q(c.tone)}${c.dot ? '' : ', false'})`, C.tag(c.text, c.tone, c.dot)),
      },
      {
        title: 'Status column',
        desc: 'Map each status to a tone once, then every row gets the right colour. Icons make the status clear even without colour.',
        stage: { height: 260 },
        controls: [
          { type: 'switch', key: 'dot', label: 'Dot', value: true },
          { type: 'switch', key: 'icons', label: 'Icons instead of dots', value: false },
        ],
        html: (c) => `<div class="cp-box cp-list">${INVOICES.map(([n, who, s]) => `<div class="cp-set cp-inv"><span><b>${n}</b> <small class="cp-note">${esc(who)}</small></span>${invTag(s, c)}</div>`).join('')}</div>`,
        mount: (stage) => stage.addEventListener('click', (e) => { const t = e.target.closest('.gk-tag'); if (t) M.pop(t); }),
        code: (c) => tabsOf(c.icons ? `import { icon, esc } from '@gecko-ui-kit/components'

const status = {
  paid: ['Paid', 'good', 'check'],
  pending: ['Pending', 'warn', 'clock'],
  overdue: ['Overdue', 'bad', 'alert'],
  draft: ['Draft', 'plain', 'edit'],
}
// tag() escapes its text, so a tag with an icon is built by hand with the same classes
const statusTag = (s) => {
  const [label, tone, name] = status[s]
  return \`<span class="gk-tag gk-tag--\${tone}">\${icon(name)}\${esc(label)}</span>\`
}
cell.innerHTML = statusTag(invoice.status)` : `import { tag } from '@gecko-ui-kit/components'

const status = {
  paid: ['Paid', 'good'],
  pending: ['Pending', 'warn'],
  overdue: ['Overdue', 'bad'],
  draft: ['Draft', 'plain'],
}
const statusTag = (s) => tag(...status[s]${c.dot ? '' : ', false'})   // ${c.dot ? 'with the dot' : 'false = no dot'}
cell.innerHTML = statusTag(invoice.status)`, INVOICES.slice(0, 2).map(([, , s]) => invTag(s, c)).join('')),
      },
    ],
    api: [
      ['tag(text, tone, dot)', 'A status label. Tones: <code>good</code> <code>warn</code> <code>bad</code> <code>accent</code> <code>plain</code>. <code>dot = false</code> hides the dot. The text is escaped for you.'],
      ['<span class="gk-tag gk-tag--good">', 'The same markup by hand — put an <code>icon()</code> inside it for a tag with an icon.'],
    ],
  },
  /* ======================================================================= data › badge */
  badge: {
    title: 'Badge',
    lead: 'A badge is a small round count — 3 new messages, 12 open tasks. Pin it to an icon, or put it after a label.',
    examples: [
      {
        title: 'Badges',
        desc: 'Add messages to watch the count flash. Click the bell to clear it.',
        stage: { height: 170 },
        controls: [
          { type: 'seg', key: 'tone', label: 'Tone', options: [['', 'Plain'], ['accent', 'Accent']], value: 'accent' },
          { type: 'range', key: 'n', label: 'Start count', min: 0, max: 120, step: 1, value: 3 },
        ],
        html: (c) => {
          const n = c.n > 99 ? '99+' : c.n;
          return `<div class="cp-row"><span class="cp-notify">${C.iconBtn('bell', 'Notifications')}${C.badge(n, c.tone)}</span>
            ${C.btn(`Inbox ${C.badge(n, c.tone)}`, { variant: 'ghost' })}
            ${C.btn('New message', { size: 'sm', icon: 'plus', attrs: 'data-add' })}</div>`;
        },
        mount: (stage, c) => {
          let n = c.n; const badges = M.$$('.gk-badge', stage);
          const show = () => badges.forEach((b) => { b.textContent = n > 99 ? '99+' : n; b.style.display = n ? '' : 'none'; });
          show();
          stage.querySelector('[data-add]').addEventListener('click', (e) => { n++; show(); badges.forEach(M.flash); M.wiggle(stage.querySelector('.gk-iconbtn svg')); M.pop(e.currentTarget); });
          stage.querySelector('.gk-iconbtn').addEventListener('click', () => { if (!n) return; n = 0; show(); say('All caught up', { icon: 'bell' }); });
        },
        code: (c) => tabsOf(`import { iconBtn, btn, badge } from '@gecko-ui-kit/components'
import { flash } from '@gecko-ui-kit/motion'

// bell is a <span class="notify"> (see the CSS tab)
bell.innerHTML = iconBtn('bell', 'Notifications') + badge(${c.n > 99 ? "'99+'" : c.n}${c.tone ? `, ${q(c.tone)}` : ''})
inbox.innerHTML = btn(\`Inbox \${badge(${c.n > 99 ? "'99+'" : c.n}${c.tone ? `, ${q(c.tone)}` : ''})}\`, { variant: 'ghost' })

// when the number changes
const b = bell.querySelector('.gk-badge')
b.textContent = count
flash(b)`, `<span class="notify">${C.iconBtn('bell', 'Notifications')}${C.badge(c.n > 99 ? '99+' : c.n, c.tone)}</span>`, `/* pin the badge to the corner of the icon button */
.notify { position: relative; display: inline-flex; }
.notify .gk-badge { position: absolute; top: -6px; right: -6px; border: 2px solid var(--gk-card); }`),
      },
      {
        title: 'Counts in a menu',
        desc: 'A side menu with a count after each item. Click an item to “read” it and its badge goes away.',
        stage: { height: 260 },
        controls: [
          { type: 'seg', key: 'tone', label: 'Tone', options: [['', 'Plain'], ['accent', 'Accent']], value: '' },
          { type: 'switch', key: 'zero', label: 'Show zero counts', value: false },
        ],
        html: (c) => `<div class="cp-box cp-menu">${MENU.map((m) => menuItem(m, c, 'cp-menu__item')).join('')}</div>`,
        mount: (stage, c) => stage.addEventListener('click', (e) => {
          const b = e.target.closest('.cp-menu__item'); if (!b) return;
          M.pop(b.querySelector('svg'));
          const badge = b.querySelector('.gk-badge'), name = b.querySelector('span').textContent;
          if (badge && badge.textContent !== '0') {
            if (c.zero) { badge.textContent = '0'; M.flash(badge); }
            else M.g.to(badge, { scale: 0, opacity: 0, duration: M.D(0.25), ease: 'power2.in', onComplete: () => badge.remove() });
          }
          say(`Opened ${name}`, { icon: 'check' });
        }),
        code: (c) => tabsOf(`import { badge, icon } from '@gecko-ui-kit/components'

const items = [
${MENU.map(([, l, ic, n]) => `  { label: ${q(l)}, icon: ${q(ic)}, count: ${n} },`).join('\n')}
]
// ${c.zero ? 'every item shows its count, even 0' : 'no badge when the count is 0'}
menu.innerHTML = items.map((it) => \`<button type="button" class="menu-item">
  \${icon(it.icon)}<span>\${it.label}</span>${c.zero ? `\${badge(it.count${c.tone ? `, ${q(c.tone)}` : ''})}` : `\${it.count ? badge(it.count${c.tone ? `, ${q(c.tone)}` : ''}) : ''}`}
</button>\`).join('')`, MENU.slice(0, 3).map((m) => menuItem(m, c, 'menu-item')).join(''), `/* the badge sits at the right end of the row */
.menu-item { display: flex; align-items: center; gap: 10px; width: 100%; padding: 8px 10px; border-radius: 10px; }
.menu-item:hover { background: var(--gk-card-2); }
.menu-item .gk-badge { margin-left: auto; }`),
      },
    ],
    api: [
      ['badge(n, tone)', 'A small round count. <code>tone: \'accent\'</code> for the brand colour. <code>n</code> can be text, like <code>\'99+\'</code>.'],
      ['tabs([[id, label, count]])', 'Tabs add a badge for you when you give them a count — see <a href="#/pickers/tabs">Tabs</a>.'],
      ['flash(el)', 'From <code>@gecko-ui-kit/motion</code>: a quick bump when a number changes.'],
    ],
  },
  /* ======================================================================= data › avatar */
  avatar: {
    title: 'Avatar',
    lead: 'Round initials in a soft colour stand in for a person. Stack them to show a team, or pair one with a name in a <code>cell</code>.',
    examples: [
      {
        title: 'Avatar',
        desc: 'Pick a person, a size, and whether the green “online” dot shows.',
        stage: { height: 200 },
        controls: [
          { type: 'select', key: 'who', label: 'Person', options: people.map((p, i) => [String(i), p.name]), value: '0' },
          { type: 'seg', key: 'size', label: 'Size', options: [['sm', 'Small'], ['', 'Regular'], ['lg', 'Large']], value: 'lg' },
          { type: 'switch', key: 'online', label: 'Online dot', value: true },
          { type: 'switch', key: 'open', label: 'Empty slot', value: false },
        ],
        html: (c) => {
          const p = people[+c.who];
          return `<div class="cp-col"><button type="button" class="cp-plain">${c.open ? C.av(null, c.size) : C.av(p, c.size, c.online)}</button><small class="cp-note">${c.open ? 'Open slot' : esc(p.name)}</small></div>`;
        },
        mount: (stage, c) => stage.querySelector('.cp-plain').addEventListener('click', (e) => {
          M.pop(e.currentTarget.firstElementChild);
          const p = people[+c.who]; say(c.open ? 'Invite someone to this slot' : `${p.name} · ${p.role}`, { icon: c.open ? 'plus' : 'user' });
        }),
        code: (c) => {
          const p = people[+c.who];
          const call = c.open ? `av(null${c.size ? `, ${q(c.size)}` : ''})` : `av(${pLit(p)}${c.size || c.online ? `, ${q(c.size)}` : ''}${c.online ? ', true' : ''})`;
          return tabsOf(`import { av, initials } from '@gecko-ui-kit/components'

el.innerHTML = ${call}
${c.open ? '// null = an empty “open slot” with a plus' : `// no ini? it is worked out from the name: initials(${q(p.name)}) → ${q(p.ini)}`}`,
          c.open ? C.av(null, c.size) : C.av(p, c.size, c.online));
        },
      },
      {
        title: 'Avatar stack',
        desc: 'A team in a small space. Extra people collapse into “+N”.',
        stage: { height: 170 },
        controls: [
          { type: 'range', key: 'count', label: 'People', min: 1, max: 6, step: 1, value: 6 },
          { type: 'range', key: 'max', label: 'Show at most', min: 2, max: 6, step: 1, value: 4 },
        ],
        html: (c) => `<div class="cp-col"><div class="cp-zoom">${C.avs(people.slice(0, c.count), c.max)}</div><small class="cp-note">${c.count} ${c.count === 1 ? 'person' : 'people'} · showing ${Math.min(c.count, c.max)}</small></div>`,
        mount: (stage) => { M.slide(stage.querySelectorAll('.gk-avs .gk-av'), { x: -10, y: 0, stagger: 0.05 }); },
        code: (c) => tabsOf(`import { avs } from '@gecko-ui-kit/components'

// people = [{ name, ini, tone }, …] — here ${c.count} ${c.count === 1 ? 'person' : 'people'}
el.innerHTML = avs(people, ${c.max})${c.count > c.max ? `   // shows ${c.max}, then “+${c.count - c.max}”` : ''}`, C.avs(people.slice(0, c.count), c.max)),
      },
      {
        title: 'Person cell',
        desc: 'Avatar + name + a second line, as used in tables and lists. Click a row.',
        stage: { height: 300 },
        controls: [
          { type: 'seg', key: 'sub', label: 'Second line', options: [['role', 'Role'], ['status', 'Status'], ['none', 'None']], value: 'role' },
          { type: 'switch', key: 'online', label: 'Online dots', value: false },
        ],
        html: (c) => {
          const sub = (p, i) => (c.sub === 'role' ? p.role : c.sub === 'status' ? (i % 3 ? 'Online' : 'Away') : undefined);
          // cell() has no online option — with dots on, the same markup is built with av(p, '', true)
          const cellOf = (p, i) => (c.online
            ? `<span class="gk-cell">${C.av(p, '', i % 3 !== 0)}<span class="gk-cell__text"><b>${esc(p.name)}</b>${sub(p, i) !== undefined ? `<small>${esc(sub(p, i))}</small>` : ''}</span></span>`
            : C.cell(p, sub(p, i)));
          return `<div class="cp-box cp-list">${people.slice(0, 4).map((p, i) => `<button type="button" class="cp-person" data-i="${i}">${cellOf(p, i)}${icon('chevR')}</button>`).join('')}</div>`;
        },
        mount: (stage) => {
          M.slide(stage.querySelectorAll('.cp-person'), { y: 8 });
          stage.addEventListener('click', (e) => { const b = e.target.closest('.cp-person'); if (!b) return; M.pop(b.querySelector('.gk-av')); say(`Opened ${people[+b.dataset.i].name}`, { icon: 'user' }); });
        },
        code: (c) => {
          const p = people[0], sub = c.sub === 'role' ? p.role : c.sub === 'status' ? 'Away' : undefined;
          const js = c.online
            ? `import { av, esc } from '@gecko-ui-kit/components'

// cell() has no online dot, so build the same markup around av(person, '', true)
row.innerHTML = \`<span class="gk-cell">\${av(person, '', true)}<span class="gk-cell__text">
  <b>\${esc(person.name)}</b>${sub ? `<small>${sub}</small>` : ''}
</span></span>\``
            : `import { cell } from '@gecko-ui-kit/components'

row.innerHTML = cell(${pLit(p)}${sub ? `, ${q(sub)}` : ''})`;
          const html = c.online
            ? `<span class="gk-cell">${C.av(p, '', true)}<span class="gk-cell__text"><b>${esc(p.name)}</b>${sub ? `<small>${esc(sub)}</small>` : ''}</span></span>`
            : C.cell(p, sub);
          return tabsOf(js, html);
        },
      },
    ],
    api: [
      ['av(person, size, online)', '<code>person = { name, ini, tone }</code>. Sizes: <code>sm</code>, <code>\'\'</code>, <code>lg</code>. Tones: indigo teal rose amber violet green slate sky. <code>av(null)</code> is an empty slot.'],
      ['avs(people, max = 4)', 'Overlapping small avatars with a “+N” for the rest.'],
      ['cell(person, sub)', 'Avatar, bold name and an optional second line.'],
      ['initials(name)', '<code>\'Pim Wong\'</code> → <code>\'PW\'</code>. Used when a person has no <code>ini</code>.'],
    ],
  },
  /* ======================================================================= data › card */
  card: {
    title: 'Card',
    lead: 'A card is the white box that holds one piece of the page, with an optional title row on top. Most screens are a few cards side by side.',
    examples: [
      {
        title: 'Card',
        desc: 'Hover the card with “Lift” on. Click the button in the header.',
        stage: { height: 280 },
        controls: [
          { type: 'text', key: 'title', label: 'Title', value: 'Weekly rota' },
          { type: 'text', key: 'sub', label: 'Subtitle', value: 'Next 7 days' },
          { type: 'seg', key: 'right', label: 'Right side', options: [['none', 'None'], ['button', 'Button'], ['tag', 'Tag']], value: 'button' },
          { type: 'switch', key: 'lift', label: 'Lift on hover', value: true },
        ],
        html: (c) => `<div class="cp-cardwrap">${C.card({ title: esc(c.title), sub: esc(c.sub), right: cardRight(c), body: cardBody, lift: c.lift })}</div>`,
        mount: (stage, c) => {
          C.animateBits(stage);
          stage.querySelector('.gk-chead .gk-btn')?.addEventListener('click', (e) => { M.pop(e.currentTarget); say(`Opening ${c.title}`, { icon: 'arrowR' }); });
        },
        code: (c) => {
          const right = c.right === 'button' ? `btn('Open', { size: 'sm', iconRight: 'arrowR' })` : c.right === 'tag' ? `tag('On track', 'good')` : '';
          return tabsOf(`import { card, btn, tag, bindAll } from '@gecko-ui-kit/components'

box.innerHTML = card({
  title: ${q(c.title)},${c.sub ? `\n  sub: ${q(c.sub)},` : ''}${right ? `\n  right: ${right},` : ''}
  body: '<p>Plan the week, cover the gaps…</p>',${c.lift ? '\n  lift: true,            // adds data-lift' : ''}
})
bindAll(box)   // ${c.lift ? 'turns on the hover lift' : 'wires behaviours inside'}`,
          C.card({ title: esc(c.title), sub: esc(c.sub), right: cardRight(c), body: `<p>${lorem(1)}</p>`, lift: c.lift }));
        },
      },
      {
        title: 'Card with a list',
        desc: 'A “flush” card has no inner padding, so list rows and their divider lines reach the edges. Turn Flush off to see the difference.',
        stage: { height: 360 },
        controls: [
          { type: 'switch', key: 'flush', label: 'Flush', value: true },
          { type: 'switch', key: 'head', label: 'Title row', value: true },
          { type: 'range', key: 'count', label: 'Rows', min: 2, max: 5, step: 1, value: 3 },
        ],
        html: (c) => `<div class="cp-cardwrap">${C.card({
          title: c.head ? 'Today' : '', sub: `${c.count} shifts`, right: C.btn('See all', { size: 'sm', variant: 'ghost', iconRight: 'arrowR' }),
          flush: c.flush, cls: 'cp-listcard', body: `<div class="cp-rows">${shiftRows(c.count)}</div>`,
        })}</div>`,
        mount: (stage) => {
          M.slide(stage.querySelectorAll('.cp-rows > div'), { y: 8, stagger: 0.04 });
          stage.querySelector('.gk-chead .gk-btn')?.addEventListener('click', (e) => { M.pop(e.currentTarget); say('Opening all shifts', { icon: 'arrowR' }); });
        },
        code: (c) => tabsOf(`import { card, cell, tag, btn } from '@gecko-ui-kit/components'

// shifts = [{ person, time, status, tone }, …] — here ${c.count}
const row = (s) => \`<div class="list-row">\${cell(s.person, s.time)}\${tag(s.status, s.tone)}</div>\`

box.innerHTML = card({${c.head ? `
  title: 'Today',
  sub: \`\${shifts.length} shifts\`,
  right: btn('See all', { size: 'sm', variant: 'ghost', iconRight: 'arrowR' }),` : ''}${c.flush ? `
  flush: true,              // no padding: the rows reach the edges` : ''}
  body: shifts.map(row).join(''),
})`, C.card({ title: c.head ? 'Today' : '', sub: `${c.count} shifts`, right: C.btn('See all', { size: 'sm', variant: 'ghost', iconRight: 'arrowR' }), flush: c.flush, body: `${shiftRows(Math.min(c.count, 2), 'list-row')}${c.count > 2 ? '<!-- more rows -->' : ''}` }),
        `/* one row: person on the left, status on the right, a line between rows */
.list-row { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 12px ${c.flush ? '18px' : '0'}; border-top: 1px solid var(--gk-line); }${c.head ? '' : `
.list-row:first-child { border-top: 0; }`}`),
      },
    ],
    api: [
      ['card({ title, sub, right, body, flush, lift, cls })', 'A card. <code>right</code> is HTML for the header’s right side. <code>flush</code> removes the padding (for lists and tables). <code>lift</code> adds <code>data-lift</code>.'],
      ['chead(title, sub, right)', 'Just the title row, if you build the card yourself.'],
      ['bindAll(root)', 'Turns on the hover lift for cards with <code>data-lift</code>.'],
      ['.gk-grid .gk-grid--2 / --3 / --4', 'Put cards side by side. They stack into one column on phones.'],
    ],
  },
  /* ======================================================================= data › accordion */
  accordion: {
    title: 'Accordion',
    lead: 'Headings that open to show more. The panel grows while its content drops in, and the chevron turns with a small overshoot (or a plus folds into a minus). With <b>one at a time</b>, the open one closes as the next opens — and the heading you clicked <b>stays where it was</b> instead of jumping up the page.',
    examples: [
      {
        title: 'Accordion',
        desc: 'Open one, then another further down: the first closes and the second stays under your pointer. Keyboard: ↑ ↓ Home End between headings, Enter or Space to open.',
        stage: { height: 420, pad: true },
        controls: [
          { type: 'switch', key: 'one', label: 'One at a time', value: true },
          { type: 'switch', key: 'always', label: 'Always one open', value: false },
          { type: 'seg', key: 'look', label: 'Look', options: [['lines', 'Lines'], ['cards', 'Cards']], value: 'lines' },
          { type: 'seg', key: 'marker', label: 'Marker', options: [['chevron', 'Chevron'], ['plus', 'Plus']], value: 'chevron' },
          { type: 'switch', key: 'icons', label: 'Icons & subtitles', value: true },
          { type: 'switch', key: 'rm', label: 'Reduced motion', value: false },
          { type: 'button', key: 'all', label: 'Open all', icon: 'layers', run: (stage, c, b) => { const a = stage.querySelector('.cp-acc').__acc; if (!a?.openAll()) { M.shake(b); O.toast('Open all needs “One at a time” off', { icon: 'info' }); } } },
          { type: 'button', key: 'none', label: 'Close all', icon: 'minus', run: (stage) => stage.querySelector('.cp-acc').__acc?.closeAll() },
        ],
        html: () => '<div class="cp-acc-wrap"><div class="cp-acc"></div></div>',
        mount: (stage, c) => {
          const box = stage.querySelector('.cp-acc');
          M.reduceMotion(c.rm ? true : null);
          const items = AC_SETTINGS.map((it, i) => ({ ...it, ...(c.icons ? {} : { icon: undefined, sub: undefined }), open: i === 0 }));
          box.__acc = C.accordion(box, { items, multiple: !c.one, collapsible: !c.always, look: c.look, marker: c.marker });
          return () => { box.__acc.destroy(); M.reduceMotion(null); };
        },
        code: (c) => {
          const opts = [
            "items,                    // [{ id, title, sub, icon, badge, body, open, disabled }]",
            !c.one ? 'multiple: true,           // open as many as you like' : '',
            c.always ? 'collapsible: false,       // one always stays open' : '',
            c.look !== 'lines' ? `look: '${c.look}',` : '',
            c.marker !== 'chevron' ? `marker: '${c.marker}',` : '',
            "onToggle: (id, open) => save(id, open),",
          ].filter(Boolean);
          const item = c.icons
            ? "{ id: 'account', icon: 'user', title: 'Account', sub: 'Name, email and sign-in', body: '<p>…</p>', open: true }"
            : "{ id: 'account', title: 'Account', body: '<p>…</p>', open: true }";
          return tabsOf(`import { accordion } from '@gecko-ui-kit/components'
${c.rm ? "import { reduceMotion } from '@gecko-ui-kit/motion'\n\nreduceMotion(true)   // panels open at once, no sliding\n" : ''}
const items = [
  ${item},
  { id: 'billing', title: 'Billing', body: '<p>…</p>' },
  { id: 'danger', title: 'Delete workspace', disabled: true },
]
const acc = accordion(document.querySelector('#settings'), {
  ${opts.join('\n  ')}
})
// acc.open('billing') · acc.close(id) · acc.toggle(id) · acc.value${!c.one ? ' · acc.openAll()' : ''} · acc.closeAll()`,
          `<div id="settings"></div>`,
          `#settings { max-width: 560px; }
#settings .gk-acc { --gk-acc-pad: 16px; }   /* side padding */${c.look === 'cards' ? '\n/* cards: each item is its own card; the open one is lifted */' : ''}`);
        },
      },
      {
        title: 'FAQ with search',
        desc: 'Type to keep only the questions that match; the words are marked in the questions and answers. With “Open matches” on, the first match opens as you type.',
        stage: { height: 520, pad: true },
        controls: [
          { type: 'seg', key: 'lang', label: 'Language', options: [['th', 'ไทย'], ['en', 'English']], value: 'th' },
          { type: 'switch', key: 'auto', label: 'Open matches', value: true },
          { type: 'seg', key: 'marker', label: 'Marker', options: [['plus', 'Plus'], ['chevron', 'Chevron']], value: 'plus' },
        ],
        html: (c) => { const T = AC_FAQ[c.lang]; return `<div class="cp-acc-wrap cp-acc-faq">${C.searchbox(T.search)}<p class="cp-acc-count" aria-live="polite"></p><div class="cp-acc"></div></div>`; },
        mount: (stage, c) => {
          const T = AC_FAQ[c.lang], box = stage.querySelector('.cp-acc'), input = stage.querySelector('.gk-searchbox input'), count = stage.querySelector('.cp-acc-count');
          const acc = C.accordion(box, { items: T.items.map(([title, body], i) => ({ id: `q${i + 1}`, title, body })), look: 'cards', marker: c.marker });
          let t = 0;
          const run = () => {
            const q = input.value.trim(), n = acc.filter(q, { open: c.auto && q.length > 1 });
            count.textContent = q ? (n ? T.count(n) : T.none) : '';
            count.classList.toggle('gk-is-none', !!q && !n);
          };
          input.addEventListener('input', () => { clearTimeout(t); t = setTimeout(run, 120); });
          return () => { clearTimeout(t); acc.destroy(); };
        },
        code: (c) => {
          const th = c.lang === 'th';
          return tabsOf(`import { accordion } from '@gecko-ui-kit/components'

const faq = accordion(document.querySelector('#faq'), {
  items: questions.map((q) => ({ id: q.slug, title: q.question, body: q.answerHtml })),
  look: 'cards',${c.marker !== 'chevron' ? `\n  marker: '${c.marker}',` : ''}
})

search.addEventListener('input', () => {
  const text = search.value.trim()
  const found = faq.filter(text${c.auto ? ', { open: text.length > 1 }' : ''})   // hides the rest, marks the words${c.auto ? ', opens the first match' : ''}
  count.textContent = text ? (found ? ${th ? '`พบ ${found} คำตอบ`' : '`${found} answers`'} : ${th ? "'ไม่พบคำตอบที่ตรงกัน'" : "'No answers match'"}) : ''
})`,
          `<input id="search" class="gk-input" placeholder="${th ? 'ค้นหาคำถาม…' : 'Search questions…'}">
<p id="count" aria-live="polite"></p>
<div id="faq"></div>`,
          `/* the marked words */
#faq .gk-acc__hit { background: color-mix(in oklab, var(--gk-warn) 30%, transparent); }`);
        },
      },
      {
        title: 'From existing HTML',
        desc: 'No items? Plain <code>&lt;details&gt;</code> already in the page are turned into an accordion — the page still works if the script never runs.',
        stage: { height: 300, pad: true },
        controls: [
          { type: 'seg', key: 'look', label: 'Look', options: [['lines', 'Lines'], ['cards', 'Cards']], value: 'lines' },
          { type: 'switch', key: 'many', label: 'Many open', value: false },
        ],
        html: () => `<div class="cp-acc-wrap"><div class="cp-acc">
<details open><summary>Opening hours</summary><p>Every day, 08:00 – 20:00. Public holidays 09:00 – 17:00.</p></details>
<details><summary>Where to park</summary><p>Free parking behind the shop for up to two hours.</p></details>
<details><summary>Can I bring my dog?</summary><p>Yes — water bowls are by the door.</p></details></div></div>`,
        mount: (stage, c) => { const box = stage.querySelector('.cp-acc'); const a = C.accordion(box, { look: c.look, multiple: c.many }); return () => a.destroy(); },
        code: (c) => tabsOf(`import { accordion } from '@gecko-ui-kit/components'

// reads the <details> inside #info — their <summary> becomes the heading
accordion(document.querySelector('#info')${c.look !== 'lines' || c.many ? `, { ${[c.look !== 'lines' ? `look: '${c.look}'` : '', c.many ? 'multiple: true' : ''].filter(Boolean).join(', ')} }` : ''})`,
        `<div id="info">
  <details open><summary>Opening hours</summary><p>Every day, 08:00 – 20:00.</p></details>
  <details><summary>Where to park</summary><p>Free parking behind the shop.</p></details>
  <details><summary>Can I bring my dog?</summary><p>Yes — water bowls are by the door.</p></details>
</div>`,
        `/* nothing to add${c.look === 'cards' ? ' — look: \'cards\' gives each item its own card' : ''} */`),
      },
    ],
    api: [
      ["accordion(el, { items, multiple, collapsible, look, marker, level, onToggle })", "An item is <code>{ id, title, sub, icon, badge, body, content, open, disabled }</code>. <code>body</code> is HTML (trusted); <code>content</code> is a Node moved in. Without <code>items</code>, the <code>&lt;details&gt;</code> inside <code>el</code> are used. <code>look: 'lines' | 'cards'</code>, <code>marker: 'chevron' | 'plus'</code>, <code>level</code> is the heading level (3)."],
      ['acc.value · acc.isOpen(id) · acc.open(id) · acc.close(id) · acc.toggle(id) · acc.openAll() · acc.closeAll()', '<code>openAll</code> needs <code>multiple: true</code>. With <code>collapsible: false</code> the last open item will not close (its marker gives a small shake).'],
      ['acc.filter(text, { open })', 'Hides items that do not contain the text, marks the hits with <code>&lt;mark class="gk-acc__hit"&gt;</code> and returns how many match. <code>open: true</code> opens the matches (the first one when one at a time). An empty text shows everything again.'],
      ['--gk-acc-pad', 'Side padding of headings and panels (16px).'],
    ],
    notes: '<p>Each heading is a real heading with a button inside (<code>aria-expanded</code>, <code>aria-controls</code>); each panel is a region named by its heading. ↑ ↓ Home End move between headings. Closed panels use <code>hidden="until-found"</code> where the browser supports it, so Ctrl/⌘ F finds text inside and opens the panel. With reduced motion panels open at once.</p>',
  },
  /* ======================================================================= data › carousel */
  carousel: {
    title: 'Carousel',
    lead: 'Slides you swipe, drag or step through. A flick carries on to the next slide, and past the ends the track gives like a rubber band. The current dot <b>stretches into a pill</b> — with autoplay it fills up like a progress bar until the next slide.',
    examples: [
      {
        title: 'Carousel',
        desc: 'Drag or flick the slides (or use the arrows, dots, or ← → after clicking them). Try “By width” and make the window narrower. Autoplay pauses while you hover, focus or drag.',
        stage: { height: 380, pad: true, center: false },
        controls: [
          { type: 'seg', key: 'view', label: 'In view', options: [['1', 'One'], ['2', 'Two'], ['auto', 'By width']], value: '1' },
          { type: 'switch', key: 'peek', label: 'Peek at the next', value: true },
          { type: 'switch', key: 'focus', label: 'Focus look', value: true },
          { type: 'switch', key: 'rewind', label: 'Rewind at the end', value: false },
          { type: 'seg', key: 'auto', label: 'Autoplay', options: [['0', 'Off'], ['3000', '3 s'], ['5000', '5 s']], value: '0' },
          { type: 'switch', key: 'arrows', label: 'Arrows', value: true },
          { type: 'switch', key: 'dots', label: 'Dots', value: true },
          { type: 'switch', key: 'rm', label: 'Reduced motion', value: false },
        ],
        html: () => '<div class="cp-cr"></div>',
        mount: (stage, c) => {
          const box = stage.querySelector('.cp-cr');
          M.reduceMotion(c.rm ? true : null);
          const cr = C.carousel(box, { slides: CR_CARDS.map(crCard), perView: c.view === 'auto' ? { 0: 1, 560: 2, 860: 3 } : +c.view, peek: c.peek ? 48 : 0, focus: c.focus, rewind: c.rewind, autoplay: +c.auto, arrows: c.arrows, dots: c.dots });
          return () => { cr.destroy(); M.reduceMotion(null); };
        },
        code: (c) => {
          const opts = [
            "slides: cards,                 // HTML strings or nodes — or leave out to use the children",
            c.view === 'auto' ? 'perView: { 0: 1, 560: 2, 860: 3 },   // by the carousel\'s own width' : c.view !== '1' ? `perView: ${c.view},` : '',
            c.peek ? 'peek: 48,                      // px of the next slide left showing' : '',
            c.focus ? 'focus: true,                   // the slides beside the current one shrink back' : '',
            c.rewind ? 'rewind: true,                  // next on the last slide goes back to the first' : '',
            c.auto !== '0' ? `autoplay: ${c.auto},               // ms per slide; pauses on hover, focus and drag` : '',
            !c.arrows ? 'arrows: false,' : '',
            !c.dots ? 'dots: false,' : '',
            'onChange: (i) => track(i),',
          ].filter(Boolean);
          return tabsOf(`import { carousel } from '@gecko-ui-kit/components'
${c.rm ? "import { reduceMotion } from '@gecko-ui-kit/motion'\n\nreduceMotion(true)   // slides change at once; autoplay stays off\n" : ''}
const slider = carousel(document.querySelector('#tips'), {
  ${opts.join('\n  ')}
})
// slider.go(2) · slider.next() · slider.prev() · slider.index${c.auto !== '0' ? ' · slider.pause() · slider.play()' : ''}`,
          `<div id="tips"></div>`,
          `#tips .gk-cr__slide > * { height: 220px; border-radius: 16px; }${c.focus ? '\n/* focus look: .gk-cr--focus — the scale comes from the script */' : ''}`);
        },
      },
      {
        title: 'Bike gallery',
        desc: 'A photo carousel on a product card. The thumbnails follow the carousel, and clicking one jumps there.',
        stage: { height: 560, pad: true, center: false },
        controls: [
          { type: 'seg', key: 'lang', label: 'Language', options: [['th', 'ไทย'], ['en', 'English']], value: 'th' },
          { type: 'switch', key: 'thumbs', label: 'Thumbnails', value: true },
          { type: 'switch', key: 'auto', label: 'Autoplay', value: false },
        ],
        html: (c) => {
          const T = CR_T[c.lang];
          return `<div class="gk-card cp-cr-shop"><div class="cp-cr-photos"></div>${c.thumbs ? `<div class="cp-cr-thumbs">${crPics().map((u, i) => `<button type="button" aria-label="${esc(T.alt(i + 1))}"><img src="${u}" alt=""></button>`).join('')}</div>` : ''}`
            + `<div class="cp-cr-info"><div><h3>${esc(T.name)}</h3><small>${esc(T.sub)}</small><div class="cp-cr-rate"><span class="cp-cr-stars"></span><small>4.8 · ${esc(T.reviews)}</small></div></div>`
            + `<div class="cp-cr-price"><b>฿350</b><small>${esc(T.per)}</small></div></div>${C.btn(T.book, { variant: 'primary', icon: 'calendar', block: true })}</div>`;
        },
        mount: (stage, c) => {
          const T = CR_T[c.lang], thumbs = [...stage.querySelectorAll('.cp-cr-thumbs button')];
          const mark = (i) => thumbs.forEach((b, k) => { b.classList.toggle('gk-is-on', k === i); if (k === i) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); });
          const cr = C.carousel(stage.querySelector('.cp-cr-photos'), { slides: crPics().map((u, i) => `<img src="${u}" alt="${esc(T.alt(i + 1))}">`), gap: 0, autoplay: c.auto ? 4000 : 0, dots: !c.thumbs || c.auto, label: T.name, words: T.words, onChange: (i) => { mark(i); thumbs[i]?.scrollIntoView({ block: 'nearest', inline: 'nearest' }); } });
          thumbs.forEach((b, i) => b.addEventListener('click', () => { M.pop(b); cr.go(i); }));
          mark(0);
          const stars = C.rating(stage.querySelector('.cp-cr-stars'), { readOnly: true, value: 4.8, size: 'sm', words: T.rate });
          stage.querySelector('.cp-cr-shop > .gk-btn').addEventListener('click', () => O.toast(T.booked, { icon: 'check' }));
          return () => { cr.destroy(); stars.destroy(); };
        },
        code: (c) => {
          const th = c.lang === 'th';
          return tabsOf(`import { carousel } from '@gecko-ui-kit/components'

const thumbs = [...card.querySelectorAll('.thumbs button')]
const photos = carousel(card.querySelector('.photos'), {
  slides: bike.photos.map((url, i) => \`<img src="\${url}" alt="${th ? 'รูปที่ ${i + 1}' : 'Photo ${i + 1}'}">\`),
  gap: 0,${c.auto ? '\n  autoplay: 4000,' : ''}${c.thumbs && !c.auto ? '\n  dots: false,                       // the thumbnails do that job' : ''}
  label: ${th ? "'สกู๊ตเตอร์ 125'" : "'Scooter 125'"},${th ? "\n  words: { prev: 'รูปก่อนหน้า', next: 'รูปถัดไป', slide: (i, n) => `${i} จาก ${n}`, goTo: (i) => `ไปรูปที่ ${i}` }," : ''}
  onChange: (i) => thumbs.forEach((b, k) => b.classList.toggle('gk-is-on', k === i)),
})${c.thumbs ? "\nthumbs.forEach((b, i) => b.addEventListener('click', () => photos.go(i)))" : ''}`,
          `<div class="gk-card">
  <div class="photos"></div>${c.thumbs ? `
  <div class="thumbs">
    <button aria-label="${th ? 'รูปที่ 1' : 'Photo 1'}"><img src="…" alt=""></button>
    …
  </div>` : ''}
</div>`,
          `.photos .gk-cr__vp { border-radius: 14px; aspect-ratio: 10 / 7; }
.photos img { width: 100%; height: 100%; object-fit: cover; }${c.thumbs ? '\n.thumbs button.gk-is-on { outline: 2px solid var(--gk-accent); }' : ''}`);
        },
      },
    ],
    api: [
      ['carousel(el, { slides, perView, gap, peek, focus, rewind, autoplay, arrows, dots, start, label, words, onChange })', "<code>slides</code> are HTML strings or nodes; leave it out and the children of <code>el</code> are used. <code>perView</code> is a number or <code>{ minWidth: count }</code> by the carousel's own width. More than 12 positions show “3 / 20” instead of dots."],
      ['c.index · c.count · c.positions · c.go(i) · c.next() · c.prev() · c.play() · c.pause() · c.update()', '<code>next</code>/<code>prev</code> return false at an end (after a small nudge) unless <code>rewind</code>. <code>update()</code> measures again after you change the layout yourself.'],
      ['.gk-cr__vp · .gk-cr__slide · .gk-cr__dot', 'Style the frame, the slides and the dots; slide width is set by the script.'],
    ],
    notes: '<p>The carousel is a region with slide groups (“2 of 5”); slides out of view are <code>inert</code>, so Tab skips them. ← → Home End work when the slides have focus. Autoplay pauses on hover, focus, drag and hidden tabs, has a pause button, and stays off with reduced motion. Vertical swipes scroll the page as usual; a drag that moved does not click links inside the slide.</p>',
  },
  /* ======================================================================= data › compare */
  compare: {
    title: 'Before / after',
    lead: 'Two pictures — or any two pieces of content — on top of each other, with a <b>divider you drag</b> to wipe from one to the other. It works with a mouse, a finger or the keyboard, can <b>follow the mouse</b> without pressing, and can <b>sweep once</b> when it scrolls into view so people see it moves.',
    examples: [
      {
        title: 'Shop front',
        desc: 'Drag anywhere on the picture, click to jump, or Tab to the handle and use ← → (Shift for big steps), Home and End. Here the two “photos” are drawn with CSS; use <code>&lt;img&gt;</code> in your own.',
        stage: { height: 420, pad: true },
        controls: [
          { type: 'range', key: 'start', label: 'Start at', min: 0, max: 100, step: 5, value: 50, unit: '%' },
          { type: 'switch', key: 'hover', label: 'Follow the mouse', value: false },
          { type: 'switch', key: 'hint', label: 'Sweep once to show it moves', value: true },
          { type: 'switch', key: 'labels', label: 'Before / After tags', value: true },
          { type: 'seg', key: 'ratio', label: 'Shape', options: [['4/3', '4:3'], ['16/9', '16:9'], ['1/1', 'Square']], value: '4/3' },
        ],
        html: () => '<div class="cp-ba"><div class="cp-ba__frame"></div><p class="cp-ba__out">value: <b>50</b></p></div>',
        mount: (stage, c) => {
          const out = stage.querySelector('.cp-ba__out b');
          const ba = C.beforeAfter(stage.querySelector('.cp-ba__frame'), {
            before: baScene('before'), after: baScene('after'), start: c.start, hover: c.hover, hint: c.hint, labels: c.labels, ratio: c.ratio,
            onChange: (v) => { out.textContent = v; },
          });
          out.textContent = ba.value;
          return () => ba.destroy();
        },
        code: (c) => {
          const opts = [c.start !== 50 ? `start: ${c.start},                 // % of the before picture shown at first` : '', c.hover ? 'hover: true,               // the divider follows the mouse (touch still drags)' : '',
            c.hint ? 'hint: true,                // one sweep when it scrolls into view' : '', c.labels ? '' : 'labels: false,', c.ratio !== '4/3' ? `ratio: '${c.ratio}',` : ''].filter(Boolean);
          return tabsOf(`import { beforeAfter } from '@gecko-ui-kit/components'

const ba = beforeAfter(document.querySelector('#shop'), {
  before: '<img src="shop-2019.jpg" alt="The shop front in 2019, grey and unlit">',
  after: '<img src="shop-2026.jpg" alt="The shop front today, with warm lights and a striped awning">',${opts.length ? `\n  ${opts.join('\n  ')}` : ''}
  onChange: (v) => console.log(v),   // 0–100 while it moves
})

ba.set(30)   // glide there · ba.value`,
          `<!-- or put the two pictures inside and leave out before / after -->
<div id="shop">
  <img src="shop-2019.jpg" alt="The shop front in 2019, grey and unlit">
  <img src="shop-2026.jpg" alt="The shop front today, with warm lights and a striped awning">
</div>`);
        },
      },
      {
        title: 'Any content: light and dark',
        desc: 'The two sides can be anything — here the same card in the light and the dark theme. The tags and the handle’s name follow the language.',
        stage: { height: 360, pad: true },
        controls: [
          { type: 'seg', key: 'lang', label: 'Language', options: [['en', 'English'], ['th', 'ไทย']], value: 'en' },
          { type: 'seg', key: 'step', label: 'Arrow-key step', options: [['1', '1%'], ['5', '5%'], ['10', '10%']], value: '5' },
        ],
        html: () => '<div class="cp-ba cp-ba--ui"><div class="cp-ba__frame"></div></div>',
        mount: (stage, c) => {
          const th = c.lang === 'th';
          const ba = C.beforeAfter(stage.querySelector('.cp-ba__frame'), {
            before: baCard('light', th), after: baCard('dark', th), ratio: '', step: +c.step, start: 55,
            words: th ? BA_TH : { before: 'Light', after: 'Dark', label: 'Light and dark divider', value: (n) => `${n}% light` },
          });
          return () => ba.destroy();
        },
        code: (c) => tabsOf(`import { beforeAfter } from '@gecko-ui-kit/components'

beforeAfter(document.querySelector('#themes'), {
  ratio: '',                  // as tall as the content
  start: 55,${c.step !== '5' ? `\n  step: ${c.step},                    // arrow keys move ${c.step}% (Shift: ${+c.step * 4}%)` : ''}
  words: ${c.lang === 'th' ? "{ before: 'สว่าง', after: 'มืด', label: 'เส้นแบ่งสว่างกับมืด', value: (n) => 'ฝั่งสว่าง ' + n + '%' }" : "{ before: 'Light', after: 'Dark', label: 'Light and dark divider', value: (n) => n + '% light' }"},
})`,
        `<div id="themes">
  <div data-theme="light">…the card…</div>
  <div data-theme="dark">…the same card…</div>
</div>`),
      },
    ],
    api: [
      ['beforeAfter(el, { before, after, start, hover, hint, labels, ratio, step, words, onChange })', '<code>before</code> / <code>after</code>: an HTML string or an element (leave both out to use the first two children of <code>el</code>). <code>start</code>: 0–100 (50). <code>hover</code>: the divider follows a mouse without pressing. <code>hint</code>: one sweep when it first scrolls into view. <code>labels</code> (on): the tags. <code>ratio</code>: the frame’s shape (<code>\'4/3\'</code>; <code>\'\'</code> = as tall as the content). <code>step</code>: arrow-key step in % (5; Shift × 4).'],
      ['ba.set(v, animate = true) · ba.value · ba.root · ba.destroy()', '<code>set</code> glides the divider (or jumps with <code>false</code>).'],
      ['onChange(value, ba)', 'Called with 0–100 while the divider moves.'],
      ['words: { before, after, label, value(n) }', 'The two tags, the slider’s name and what it reads out (“50% before”).'],
      ['--gk-ba-line · --gk-ba-knob', 'Divider and knob colour (<code>var(--gk-card)</code>) and knob size (44px).'],
    ],
    notes: '<p>The handle is an ARIA <code>slider</code> (0–100) with a name and a spoken value: ← → ↑ ↓ move it, Shift for bigger steps, Page Up / Page Down 20, Home and End to the ends. Give your pictures real <code>alt</code> text that says which is which. Dragging works with mouse, pen and touch; a vertical swipe on a phone still scrolls the page. Pictures inside cannot be dragged out by accident. With reduced motion the divider jumps instead of gliding and there is no sweep.</p>',
  },
  /* ======================================================================= data › tree */
  tree: {
    title: 'Tree view',
    lead: 'Nested items that open and close — folders and files, categories, an org chart. A branch <b>grows open</b> while its rows drop in, the chevron turns with a small overshoot and the folder opens. The selection highlight <b>stretches from row to row</b>, the same motion as the sidebar.',
    examples: [
      {
        title: 'Files',
        desc: 'Click a folder to open it, a file to pick it; double-click or Enter “opens” a file. Keyboard: ↑ ↓ to move, → to open or step in, ← to close or step out, * opens the folders beside it, and typing a name jumps to it. Try “New file” and “Delete” too.',
        stage: { height: 470, pad: true, center: false },
        controls: [
          { type: 'seg', key: 'sel', label: 'Pick', options: [['single', 'One'], ['multiple', 'Many']], value: 'single' },
          { type: 'switch', key: 'search', label: 'Search box', value: true },
          { type: 'switch', key: 'lines', label: 'Guide lines', value: true },
          { type: 'switch', key: 'icons', label: 'Folder & file icons', value: true },
          { type: 'switch', key: 'click', label: 'Open folders on click', value: true },
          { type: 'switch', key: 'rm', label: 'Reduced motion', value: false },
          { type: 'button', key: 'all', label: 'Expand all', icon: 'layers', run: (stage) => stage.querySelector('.cp-tv__tree').__tv?.expandAll() },
          { type: 'button', key: 'none', label: 'Collapse all', icon: 'minus', run: (stage) => stage.querySelector('.cp-tv__tree').__tv?.collapseAll() },
          { type: 'button', key: 'add', label: 'New file', icon: 'plus', run: (stage) => {
            const t = stage.querySelector('.cp-tv__tree').__tv; if (!t) return;
            const at = t.get(t.value[t.value.length - 1]);
            const dir = at ? (at.branch ? at.id : at.parent) : null;
            const n = (stage.__tvN = (stage.__tvN || 0) + 1);
            const id = t.add(dir, tvFile(dir, `untitled-${n}.js`));
            if (id) t.reveal(id, { focus: false });
          } },
          { type: 'button', key: 'del', label: 'Delete', icon: 'trash', run: (stage, c, b) => {
            const t = stage.querySelector('.cp-tv__tree').__tv; if (!t) return;
            if (!t.value.length) { M.shake(b); O.toast('Pick something to delete first', { icon: 'info' }); return; }
            t.value.forEach((id) => t.remove(id));
          } },
        ],
        html: (c) => `<div class="cp-tv"><div class="cp-tv__side">${c.search ? C.searchbox('Search files…') : ''}<div class="cp-tv__tree"></div></div>`
          + '<div class="cp-tv__info"><small>Selected</small><b class="cp-tv__path"></b><p>Double-click a file, or press Enter, to open it.</p></div></div>',
        mount: (stage, c) => {
          M.reduceMotion(c.rm ? true : null);
          const box = stage.querySelector('.cp-tv__tree'), path = stage.querySelector('.cp-tv__path'), input = stage.querySelector('.gk-searchbox input');
          const show = (ids) => { path.textContent = !ids.length ? '—' : ids.length === 1 ? ids[0] : `${ids.length} items: ${ids.join(', ')}`; };
          const t = box.__tv = C.tree(box, {
            items: tvFiles(), label: 'Files', select: c.sel, lines: c.lines, icons: c.icons, openOnClick: c.click,
            value: 'src/components/Tree.js',
            onSelect: (ids) => show(ids),
            onActivate: (item) => O.toast(`Open ${item.label}`, { icon: item.icon || 'file' }),
          });
          show(t.value);
          let tm = 0;
          input?.addEventListener('input', () => { clearTimeout(tm); tm = setTimeout(() => t.filter(input.value), 100); });
          return () => { clearTimeout(tm); t.destroy(); M.reduceMotion(null); };
        },
        code: (c) => {
          const opts = [
            'items,',
            "label: 'Files',                    // what screen readers call it",
            c.sel !== 'single' ? "select: 'multiple',                // Ctrl/⌘-click adds, Shift-click picks a range" : '',
            !c.lines ? 'lines: false,' : '',
            !c.icons ? 'icons: false,                       // no folder / file icons' : '',
            !c.click ? 'openOnClick: false,                 // only the chevron opens a folder' : '',
            "value: 'src/components/Tree.js',",
            'onSelect: (ids) => showPath(ids),',
            'onActivate: (item) => openFile(item.id),  // double-click or Enter on a file',
          ].filter(Boolean);
          return tabsOf(`import { tree } from '@gecko-ui-kit/components'
${c.rm ? "import { reduceMotion } from '@gecko-ui-kit/motion'\n\nreduceMotion(true)   // branches open at once, the pill jumps\n" : ''}
const items = [
  { id: 'src', label: 'src', open: true, children: [
    { id: 'src/components', label: 'components', children: [
      { id: 'src/components/Tree.js', label: 'Tree.js', badge: 'new' },
    ] },
    { id: 'src/theme.css', label: 'theme.css', icon: 'droplet' },
  ] },
  { id: 'docs', label: 'docs', children: [] },          // an empty folder
  { id: 'README.md', label: 'README.md', icon: 'book' },
]
const files = tree(document.querySelector('#files'), {
  ${opts.join('\n  ')}
})
${c.search ? "\nsearch.addEventListener('input', () => files.filter(search.value))   // keeps matches and the folders above them\n" : ''}
// files.add('src', { id: 'src/new.js', label: 'new.js' }) · files.remove(id) · files.rename(id, label)
// files.reveal(id) · files.expandAll() · files.collapseAll() · files.value`,
          `${c.search ? '<input id="search" class="gk-input" placeholder="Search files…">\n' : ''}<div id="files"></div>`,
          `#files { max-width: 320px; max-height: 360px; overflow: auto; }
#files .gk-tv { --gk-tv-indent: 18px; --gk-tv-row: 32px; }   /* step per level, row height */`);
        },
      },
      {
        title: 'Permissions with checkboxes',
        desc: 'Tick a group to allow everything in it; a group with only some ticked shows a dash. A locked item keeps its state. Clicking a row ticks it; the chevron opens and closes.',
        stage: { height: 520, pad: true, center: false },
        controls: [
          { type: 'seg', key: 'lang', label: 'Language', options: [['th', 'ไทย'], ['en', 'English']], value: 'th' },
          { type: 'switch', key: 'pre', label: 'Start with Bookings ticked', value: true },
          { type: 'switch', key: 'lines', label: 'Guide lines', value: false },
        ],
        html: () => '<div class="cp-tv-perm"><p class="cp-tv-count" aria-live="polite"></p><div class="cp-tv__tree"></div></div>',
        mount: (stage, c) => {
          const T = TV_PERMS[c.lang], box = stage.querySelector('.cp-tv__tree'), count = stage.querySelector('.cp-tv-count');
          const total = T.groups.reduce((a, g) => a + g[3].length, 0);
          const t = C.tree(box, {
            items: tvPermItems(T, c.pre), select: 'none', checkable: true, icons: false, lines: c.lines, label: T.label, words: T.words,
            onCheck: () => { count.textContent = T.count(t.checkedLeaves.length, total); },
          });
          count.textContent = T.count(t.checkedLeaves.length, total);
          return () => t.destroy();
        },
        code: (c) => {
          const th = c.lang === 'th', T = TV_PERMS[c.lang], [gid, glabel, gic, perms] = T.groups[0];
          return tabsOf(`import { tree } from '@gecko-ui-kit/components'

const perms = tree(document.querySelector('#perms'), {
  items: [
    { id: '${gid}', label: '${glabel}', icon: '${gic}', open: true, children: [
      ${perms.slice(0, 2).map((p, i) => `{ id: '${gid}.${i + 1}', label: '${p}'${c.pre ? ', checked: true' : ''} },`).join('\n      ')}
    ] },
    { id: 'customers', label: '${T.groups[1][1]}', icon: 'people', children: [
      { id: 'customers.4', label: '${T.groups[1][3][3]}', disabled: true },   // locked
    ] },
  ],
  select: 'none',
  checkable: true,
  icons: false,${c.lines ? '' : '\n  lines: false,'}
  label: '${T.label}',${th ? `
  words: { label: 'สิทธิ์การใช้งาน', loading: 'กำลังโหลด…', empty: 'ว่าง', error: 'โหลดไม่สำเร็จ', retry: 'ลองอีกครั้ง' },` : ''}
  onCheck: () => save(perms.checkedLeaves),   // ['${gid}.1', '${gid}.2', …]
})
// perms.checked (groups too) · perms.checkedLeaves · perms.check('reports', true)`,
          '<p id="count" aria-live="polite"></p>\n<div id="perms"></div>',
          `#perms { max-width: 420px; }
#perms .gk-tv { --gk-tv-row: 36px; }   /* roomier rows for touch */`);
        },
      },
      {
        title: 'Loads as you open',
        desc: 'Departments load their teams, and teams their people, the first time you open them — a spinner shows while it waits. With “Fail the first time”, each branch shows an error with “Try again”.',
        stage: { height: 460, pad: true, center: false },
        controls: [
          { type: 'seg', key: 'speed', label: 'Server', options: [['fast', 'Fast'], ['slow', 'Slow']], value: 'fast' },
          { type: 'switch', key: 'fail', label: 'Fail the first time', value: false },
        ],
        html: () => '<div class="cp-tv-perm"><div class="cp-tv__tree"></div></div>',
        mount: (stage, c) => {
          const box = stage.querySelector('.cp-tv__tree');
          const t = C.tree(box, {
            items: TV_ORG.map(([id, label]) => ({ id, label, icon: 'layers', children: true })),
            label: 'Organisation', icons: false, load: tvOrgLoad(c.speed === 'slow' ? 1600 : 450, c.fail),
          });
          return () => t.destroy();
        },
        code: (c) => tabsOf(`import { tree } from '@gecko-ui-kit/components'

const org = tree(document.querySelector('#org'), {
  items: departments.map((d) => ({ id: d.id, label: d.name, icon: 'layers', children: true })),   // true → load later
  label: 'Organisation',
  icons: false,
  load: async (item) => {
    const res = await fetch(\`/api/org/\${item.id}\`)   // ${c.speed === 'slow' ? 'a slow server: the spinner shows longer' : 'answers quickly'}
    if (!res.ok) throw new Error()${c.fail ? '            // a failed load shows the error with “Try again”' : ''}
    const rows = await res.json()
    return rows.map((r) => r.team
      ? { id: r.id, label: r.name, icon: 'people', children: true }
      : { id: r.id, label: r.name, icon: 'user', badge: r.role })
  },
})`,
        '<div id="org"></div>',
        `#org { max-width: 420px; }
/* the badge beside each person */
#org .gk-tv__bd { font-weight: 500; }`),
      },
    ],
    api: [
      ['tree(el, { items, select, checkable, lines, icons, openOnClick, indent, value, checked, load, label, words, onSelect, onCheck, onToggle, onActivate })', "An item is <code>{ id, label, icon, iconOpen, badge, children, open, selected, checked, disabled }</code>. <code>children: [...]</code> makes a branch (an empty array is an empty folder); <code>children: true</code> loads them with <code>load(item)</code> the first time it opens. <code>select: 'single' | 'multiple' | 'none'</code>."],
      ['t.value · t.checked · t.checkedLeaves · t.get(id)', '<code>value</code> is the picked ids in tree order. <code>checked</code> includes ticked groups; <code>checkedLeaves</code> only the items at the ends. <code>get</code> gives <code>{ id, label, item, depth, parent, open, selected, checked, branch }</code>.'],
      ['t.select(id | ids) · t.check(id, on) · t.open(id) · t.close(id) · t.toggle(id) · t.expandAll() · t.collapseAll()', '<code>select(null)</code> clears. <code>expandAll</code> skips branches that have not loaded yet.'],
      ['t.reveal(id, { select, focus }) · t.filter(text) → matches', '<code>reveal</code> opens the branches above an item, picks it and scrolls to it. <code>filter</code> keeps the matches (marked with <code>&lt;mark class="gk-tv__hit"&gt;</code>) and the branches that lead to them; an empty text puts back what was open before.'],
      ['t.add(parentId, item, index) · t.remove(id) · t.rename(id, label)', '<code>parentId</code> <code>null</code> adds at the top. New rows grow in and glow for a moment; removed rows fold away.'],
      ['--gk-tv-indent · --gk-tv-row', 'Step per level (18px) and row height (32px).'],
    ],
    notes: '<p>The list is an ARIA <code>tree</code>: items are <code>treeitem</code>s with <code>aria-expanded</code>, <code>aria-selected</code> or <code>aria-checked</code> (with “mixed” for part-ticked groups), and only one item is in the Tab order. ↑ ↓ Home End move, → opens or steps in, ← closes or steps out, Enter opens a file, Space picks or ticks, * opens the branches beside, typing jumps to a name, and with many Shift + ↑ ↓ extends and Ctrl/⌘ A picks all. With reduced motion branches open at once and the highlight jumps.</p>',
  },
  /* ======================================================================= data › kpi */
  kpi: {
    title: 'KPI',
    lead: 'A KPI tile shows one big number with a short label, like hours booked or money made. The numbers count up from zero when they appear.',
    examples: [
      {
        title: 'KPI tiles',
        desc: 'Numbers count up from zero. “New numbers” counts from the old value to a new one.',
        stage: { height: 200, center: false },
        controls: [
          { type: 'seg', key: 'cols', label: 'Columns', options: [['4', '4'], ['3', '3'], ['2', '2']], value: '4' },
          { type: 'switch', key: 'accent', label: 'Accent first tile', value: true },
          { type: 'button', key: 'shuffle', label: 'New numbers', icon: 'refresh', run: (stage) => {
            M.$$('[data-count]', stage).forEach((el) => {
              const old = +el.dataset.count, dec = +(el.dataset.dec || 0), pre = el.dataset.pre || '', suf = el.dataset.suf || '';
              let nv = +(old * (0.8 + Math.random() * 0.4)).toFixed(dec); if (suf === '%') nv = Math.min(nv, 100);
              el.dataset.count = nv;
              M.count(el, nv, (v) => pre + Number(v).toLocaleString('en-US', { minimumFractionDigits: dec, maximumFractionDigits: dec }) + suf, { duration: 0.9 });
              M.tick(el.closest('b'), nv >= old);
            });
          } },
        ],
        html: (c) => `<div class="gk-kpis ${KPI_COLS[c.cols]}">${KPIS.slice(0, +c.cols).map(([l, v, pre, suf, dec, sub, cls], i) => C.kpi(l, C.num(v, pre, suf, dec), sub, kpiCls(c, i, cls))).join('')}</div>`,
        mount: (stage) => { C.animateBits(stage); M.rise(stage.querySelectorAll('.gk-kpi'), { y: 14 }); },
        code: (c) => {
          const list = KPIS.slice(0, +c.cols);
          const tiles = list.map(([l, v, pre, suf, dec, sub, cls], i) => { const k = kpiCls(c, i, cls); return `  \${kpi(${q(l)}, ${numCall(v, pre, suf, dec)}, ${q(sub)}${k ? `, ${q(k)}` : ''})}`; }).join('\n');
          return tabsOf(`import { kpi, num, animateBits } from '@gecko-ui-kit/components'

row.innerHTML = \`<div class="gk-kpis${KPI_COLS[c.cols] ? ' ' + KPI_COLS[c.cols] : ''}">
${tiles}
</div>\`
animateBits(row)   // every num() counts up from 0`,
          `<div class="gk-kpis ${KPI_COLS[c.cols]}">${list.map(([l, v, pre, suf, dec, sub, cls], i) => C.kpi(l, C.num(v, pre, suf, dec), sub, kpiCls(c, i, cls))).join('')}</div>`);
        },
      },
      {
        title: 'One number with a trend',
        desc: 'A single tile with a small tag that says which way the number is going. Drag the value to see it count again.',
        stage: { height: 200 },
        controls: [
          { type: 'range', key: 'value', label: 'Value', min: 1000, max: 9000, step: 10, value: 4820 },
          { type: 'text', key: 'pre', label: 'In front of the number', value: '$' },
          { type: 'seg', key: 'trend', label: 'Trend', options: [['up', 'Up'], ['down', 'Down'], ['flat', 'Flat']], value: 'up' },
        ],
        html: (c) => `<div class="cp-kpione">${C.kpi('Sales today', C.num(c.value, c.pre), C.tag(TREND[c.trend][0], TREND[c.trend][1]), TREND[c.trend][2])}</div>`,
        mount: (stage) => { C.animateBits(stage); },
        code: (c) => {
          const [t, tone, cls] = TREND[c.trend];
          return tabsOf(`import { kpi, num, tag, animateBits } from '@gecko-ui-kit/components'

tile.innerHTML = kpi(
  'Sales today',
  num(${c.value}${c.pre ? `, ${q(c.pre)}` : ''}),${' '.repeat(Math.max(1, 22 - String(c.value).length - (c.pre ? q(c.pre).length + 2 : 0)))}// counts up from 0
  tag(${q(t)}, ${q(tone)}),   // which way it is going${cls ? `\n  ${q(cls)},${' '.repeat(Math.max(1, 30 - cls.length))}// colours the big number` : ''}
)
animateBits(tile)`, C.kpi('Sales today', C.num(c.value, c.pre), C.tag(t, tone), cls));
        },
      },
    ],
    api: [
      ['kpi(label, value, sub, cls)', 'A number tile. <code>sub</code> is HTML (text or a <code>tag()</code>). <code>cls</code>: <code>kpi--accent</code>, <code>kpi--good</code>, <code>kpi--bad</code>.'],
      ['.gk-kpis / .gk-kpis--3 / .gk-kpis--2', 'Wrap tiles in <code>.gk-kpis</code> for 4 columns, or add <code>kpis--3</code> / <code>kpis--2</code>. On phones they fall to 2 columns.'],
      ['num(value, prefix, suffix, decimals)', 'A number that counts up when <code>animateBits</code> runs.'],
      ['animateBits(root)', 'Plays count-ups, meters, rings and steps inside root.'],
      ['count(el, to, format)', 'From <code>@gecko-ui-kit/motion</code>: count an element from its current value to a new one.'],
    ],
  },
  /* ======================================================================= data › linechart */
  linechart: {
    title: 'Line chart',
    lead: 'Numbers over time — this year against last, income by channel. Each line <b>draws itself in</b> from left to right and the area under it rises. Move over it and a crosshair <b>snaps to the nearest month</b> while a small card follows. New data <b>morphs</b> every point to its new value, and hiding a series rescales the axis smoothly.',
    examples: [
      {
        title: 'Revenue: this year and last year',
        desc: 'Hover, drag a finger, or click the chart and use ← → to read each month (the number above follows). Click a legend key to hide that line — the y-axis rescales. “New data” morphs every point; “Target line” adds or removes a third series. This year stops at September: missing months are <code>null</code>.',
        stage: { height: 390, pad: true, center: false },
        controls: [
          { type: 'switch', key: 'area', label: 'Area', value: true },
          { type: 'switch', key: 'smooth', label: 'Smooth', value: true },
          { type: 'switch', key: 'stacked', label: 'Stacked', value: false },
          { type: 'seg', key: 'dots', label: 'Dots', options: [['hover', 'On hover'], ['always', 'Always'], ['off', 'Off']], value: 'hover' },
          { type: 'switch', key: 'legend', label: 'Legend', value: true },
          { type: 'switch', key: 'rm', label: 'Reduced motion', value: false },
          { type: 'button', key: 'new', label: 'New data', icon: 'refresh', primary: true, run: (stage) => stage.__lcNew?.() },
          { type: 'button', key: 'goal', label: 'Target line', icon: 'flag', run: (stage) => stage.__lcGoal?.() },
        ],
        html: () => '<div class="cp-lc"><div class="cp-lc__head"><small>Revenue</small><b class="cp-lc__val">—</b><span class="cp-lc__sub"></span></div><div class="cp-lc__chart"></div></div>',
        mount: (stage, c) => {
          M.reduceMotion(c.rm ? true : null);
          const box = stage.querySelector('.cp-lc__chart'), val = stage.querySelector('.cp-lc__val'), sub = stage.querySelector('.cp-lc__sub');
          let now = LC_THIS, last = LC_LAST;
          const series = () => [
            { name: 'This year', data: now, tone: 'accent' },
            { name: 'Last year', data: last, tone: 'teal' },
            ...(stage.__lcGoalOn ? [{ name: 'Target', data: LC_GOAL, tone: 'amber' }] : []),
          ];
          const idle = () => { val.textContent = lcUsd(lcSum(now)); sub.textContent = 'This year so far'; };
          const chart = C.lineChart(box, {
            labels: LC_MONTHS.en, series: series(), area: c.area, smooth: c.smooth, stacked: c.stacked, dots: LC_DOTS[c.dots], legend: c.legend,
            height: 260, format: lcUsd, axisFormat: lcUsdK, label: 'Revenue this year and last year',
            onPoint: (i, info) => {
              if (i < 0) { idle(); return; }
              const v = info.values['This year'];
              val.textContent = v == null ? '—' : lcUsd(v);
              sub.textContent = `This year · ${info.label}`;
            },
          });
          stage.__lcNew = () => { now = lcJiggle(LC_THIS); last = lcJiggle(LC_LAST); chart.update({ series: series() }); idle(); M.flash(val); };
          stage.__lcGoal = () => { stage.__lcGoalOn = !stage.__lcGoalOn; chart.update({ series: series() }); };
          idle();
          return () => { chart.destroy(); M.reduceMotion(null); };
        },
        code: (c) => {
          const opts = [
            !c.area ? 'area: false,                         // lines only' : '',
            !c.smooth ? 'smooth: false,                       // straight lines between points' : '',
            c.stacked ? 'stacked: true,                       // each series sits on top of the one before' : '',
            c.dots === 'always' ? 'dots: true,                          // a dot on every point' : c.dots === 'off' ? 'dots: false,                         // no dots, even on hover' : '',
            !c.legend ? "legend: false,                       // hide / show from code: chart.toggle('Last year')" : '',
          ].filter(Boolean);
          return tabsOf(`import { lineChart } from '@gecko-ui-kit/components'
${c.rm ? "import { reduceMotion } from '@gecko-ui-kit/motion'\n\nreduceMotion(true)   // lines appear at once, the crosshair jumps\n" : ''}
const usd = (v) => '$' + v.toLocaleString('en-US')

const chart = lineChart(document.querySelector('#revenue'), {
  labels: ${lit(LC_MONTHS.en)},
  series: [
    { name: 'This year', tone: 'accent', data: ${lit(LC_THIS)} },   // null = no data yet
    { name: 'Last year', tone: 'teal', data: ${lit(LC_LAST)} },
  ],${opts.length ? '\n  ' + opts.join('\n  ') : ''}
  height: 260,
  format: usd,                                // tooltip, hidden table, screen readers
  axisFormat: (v) => '$' + v / 1000 + 'k',    // y-axis labels
  label: 'Revenue this year and last year',
  onPoint: (i, info) => showMonth(info),      // i is -1 when the crosshair hides
})

// New data: every point morphs to its new value and the axis rescales
chart.update({ series: [
  { name: 'This year', data: thisYear },
  { name: 'Last year', data: lastYear },
  { name: 'Target', data: target, tone: 'amber' },   // a new series fades in; leave one out and it fades away
] })
// chart.toggle('Last year') · chart.highlight(3) · chart.destroy()`,
          '<div id="revenue"></div>',
          `#revenue { max-width: 760px; }
#revenue .gk-lc__line { stroke-width: 2.5; }      /* thicker lines */`);
        },
      },
      {
        title: 'Income by channel (Thai or English)',
        desc: 'Every text comes from <code>words</code>, the months from <code>labels</code> and the money from <code>format</code>. Stacked areas add up: the card shows each channel and the total.',
        stage: { height: 380, pad: true, center: false },
        controls: [
          { type: 'seg', key: 'lang', label: 'Language', options: [['th', 'ไทย'], ['en', 'English']], value: 'th' },
          { type: 'switch', key: 'stacked', label: 'Stacked', value: true },
          { type: 'range', key: 'ticks', label: 'Y-axis steps (about)', min: 2, max: 8, step: 1, value: 4 },
          { type: 'switch', key: 'grid', label: 'Grid lines', value: true },
        ],
        html: (c) => `<div class="cp-lc"><h4 class="cp-lc__title">${esc(LC_T[c.lang].title)}</h4><div class="cp-lc__chart"></div></div>`,
        mount: (stage, c) => {
          const T = LC_T[c.lang];
          const chart = C.lineChart(stage.querySelector('.cp-lc__chart'), {
            labels: LC_MONTHS[c.lang],
            series: [{ name: T.shop, data: LC_SHOP.shop, tone: 'accent' }, { name: T.online, data: LC_SHOP.online, tone: 'rose' }],
            stacked: c.stacked, ticks: c.ticks, grid: c.grid, height: 250,
            format: lcBaht(T.locale), axisFormat: lcBahtK, label: T.label, words: T.words,
          });
          return () => chart.destroy();
        },
        code: (c) => {
          const th = c.lang === 'th', T = LC_T[c.lang];
          return tabsOf(`import { lineChart } from '@gecko-ui-kit/components'

const income = lineChart(document.querySelector('#income'), {
  labels: ${lit(LC_MONTHS[c.lang])},
  series: [
    { name: ${q(T.shop)}, tone: 'accent', data: shop },
    { name: ${q(T.online)}, tone: 'rose', data: online },
  ],${c.stacked ? '\n  stacked: true,                 // online sits on top of walk-in; the card adds a total' : ''}
  ticks: ${c.ticks},                      // about ${c.ticks} steps, rounded to 1, 2 or 5 × 10ⁿ${c.grid ? '' : '\n  grid: false,                   // no horizontal guide lines'}
  height: 250,
  format: (v) => '฿' + v.toLocaleString(${q(T.locale)}),
  axisFormat: (v) => '฿' + v / 1000 + 'K',
  label: ${q(T.label)},${th ? `
  words: {
    label: 'กราฟ', keys: 'กดลูกศรซ้ายหรือขวาเพื่ออ่านค่าแต่ละเดือน', x: 'เดือน', total: 'รวม', none: 'ไม่มีข้อมูล',
    shown: (name) => \`แสดง\${name}แล้ว\`, hidden: (name) => \`ซ่อน\${name}แล้ว\`,
    range: (name, first, last, lo, hi) => \`\${name} เริ่มที่ \${first} จบที่ \${last} ต่ำสุด \${lo} สูงสุด \${hi}\`,
    summary: (label, n, parts) => \`\${label} \${n} เดือน \${parts.join(' · ')}\`,
  },` : `
  words: { x: 'Month' },          // heading of the label column in the hidden data table`}
})`,
          '<div id="income"></div>',
          `#income { max-width: 760px; }
#income .gk-lc__tip { min-width: 170px; }   /* a wider card for long names */`);
        },
      },
    ],
    api: [
      ['lineChart(el, { labels, series, area, smooth, stacked, height, yMin, yMax, ticks, format, axisFormat, grid, dots, tooltip, legend, label, words, onPoint })', "A series is <code>{ name, data, tone, hidden }</code>: <code>data</code> lines up with <code>labels</code>, and <code>null</code> leaves a gap. <code>tone</code> is <code>'accent' | 'good' | 'warn' | 'bad'</code>, a palette name (<code>'teal'</code>, <code>'rose'</code>, <code>'amber'</code>, <code>'violet'</code>, <code>'sky'</code>, <code>'green'</code>, <code>'slate'</code>, <code>'indigo'</code>) or any CSS colour. <code>dots: 'hover' | true | false</code>. The width follows the element; <code>height</code> is in px."],
      ['chart.update({ labels, series })', 'Points morph from the old values to the new ones and the axis rescales. Series are matched by <code>name</code>: a new one fades in, a missing one fades out.'],
      ['chart.toggle(name, on?) → shown · chart.highlight(index | -1)', '<code>toggle</code> hides or shows a series like its legend key (the last one shown stays). <code>highlight</code> moves the crosshair from code.'],
      ['onPoint(index, { label, values }, chart)', 'Runs when the crosshair moves to another label; <code>index</code> is <code>-1</code> when it hides. <code>values</code> is <code>{ [series name]: value }</code>.'],
      ['words: { label, keys, x, total, none, shown, hidden, point, range, summary }', 'Every text a person can see or hear. <code>point(label, parts)</code>, <code>range(name, first, last, lo, hi)</code> and <code>summary(label, n, parts)</code> are functions.'],
      ['.gk-lc__line · .gk-lc__area · .gk-lc__tip · --gk-c', 'Style the parts with CSS; each series sets <code>--gk-c</code> to its colour.'],
    ],
    notes: '<p>The drawing is an <code>svg</code> with <code>role="img"</code> and a spoken summary (the first, last, lowest and highest value of each series), and the full data is in a visually hidden <code>&lt;table&gt;</code>. The chart can take focus: ← → (and Home / End) move the crosshair and each month is read out; Esc hides it. Legend keys are buttons with <code>aria-pressed</code>. Smooth lines use a monotone curve, so a line never bulges above or below the points it joins. With reduced motion the lines appear at once, changes jump to the new values and the crosshair jumps.</p>',
  },
  /* ======================================================================= data › donut */
  donut: {
    title: 'Donut chart',
    lead: 'Parts of a whole — sales by category, hours by team. The slices <b>draw in one after another</b> and the total counts up in the middle. Point at a slice or its legend row and it <b>lifts out</b> while the middle shows its value and share. New data <b>morphs</b> the slices to their new shares instead of drawing again from zero.',
    examples: [
      {
        title: 'Sales by category',
        desc: 'Hover a slice or a legend row, or Tab to the ring and use the arrow keys. Click (or Enter) keeps a slice picked; click it again or press Esc to let go. “New data” morphs to a new week — and adds or removes “Gift cards”, which grows out of its neighbour or shrinks away.',
        stage: { height: 380, pad: true, center: false },
        controls: [
          { type: 'seg', key: 'legend', label: 'Legend', options: [['right', 'Right'], ['bottom', 'Bottom'], ['off', 'Off']], value: 'right' },
          { type: 'seg', key: 'sort', label: 'Sort', options: [['none', 'As given'], ['desc', 'Biggest first'], ['asc', 'Smallest first']], value: 'none' },
          { type: 'range', key: 'thickness', label: 'Thickness', min: 10, max: 60, step: 2, value: 26, unit: 'px' },
          { type: 'range', key: 'gap', label: 'Gap', min: 0, max: 8, step: 1, value: 3, unit: 'px' },
          { type: 'switch', key: 'rm', label: 'Reduced motion', value: false },
          { type: 'button', key: 'new', label: 'New data', icon: 'refresh', primary: true, run: (stage) => stage.__dntNew?.() },
        ],
        html: () => '<div class="cp-dnt"><h4 class="cp-dnt__title">Sales by category<small>This week</small></h4><div class="cp-dnt__chart"></div><div class="cp-dnt__out">Picked: <b>nothing</b></div></div>',
        mount: (stage, c) => {
          M.reduceMotion(c.rm ? true : null);
          const out = stage.querySelector('.cp-dnt__out b');
          let extra = false;
          const chart = C.donut(stage.querySelector('.cp-dnt__chart'), {
            data: DNT_SALES.map(([label, value]) => ({ label, value })),
            thickness: c.thickness, gap: c.gap, legend: c.legend === 'off' ? false : c.legend, sort: DNT_SORT[c.sort],
            format: dntUsd, label: 'Sales by category this week',
            onSelect: (i, item) => { out.textContent = i < 0 ? 'nothing' : `${item.label} · ${dntUsd(item.value)} (${Math.round(item.share * 100)}%)`; },
          });
          stage.__dntNew = () => { extra = !extra; chart.set(dntJiggle(extra ? [...DNT_SALES, DNT_EXTRA] : DNT_SALES)); };
          return () => { chart.destroy(); M.reduceMotion(null); };
        },
        code: (c) => {
          const opts = [
            `thickness: ${c.thickness},${c.thickness >= 50 ? '                  // a fat ring, close to a pie' : ''}`,
            `gap: ${c.gap},${c.gap ? '' : '                         // slices touch'}`,
            c.legend === 'off' ? 'legend: false,                  // no legend: point at the ring' : c.legend === 'bottom' ? "legend: 'bottom',               // rows under the ring" : "legend: 'right',                // drops under the ring when there is no room",
            c.sort !== 'none' ? `sort: ${q(DNT_SORT[c.sort])},${c.sort === 'desc' ? '                  // biggest slice first' : '                   // smallest slice first'}` : '',
          ].filter(Boolean);
          return tabsOf(`import { donut } from '@gecko-ui-kit/components'
${c.rm ? "import { reduceMotion } from '@gecko-ui-kit/motion'\n\nreduceMotion(true)   // slices appear at once, changes jump\n" : ''}
const chart = donut(document.querySelector('#sales'), {
  data: [
${DNT_SALES.map(([l, v]) => `    { label: ${q(l)}, value: ${v} },`).join('\n')}
  ],
  ${opts.join('\n  ')}
  format: (v) => '$' + v.toLocaleString('en-US'),
  label: 'Sales by category this week',
  onSelect: (i, item) => showPicked(item),   // i is -1 when nothing is picked
})

// New data: slices morph to the new shares (matched by label)
chart.set([
  { label: 'Coffee', value: 2710 },
  // …
  { label: 'Gift cards', value: 380 },   // new: grows out of its neighbour; leave one out and it shrinks away
])
// chart.select('Tea') · chart.select(-1) · chart.data · chart.total · chart.destroy()`,
          '<div id="sales"></div>',
          `#sales { max-width: 620px; }
#sales .gk-dnt__slice { cursor: default; }   /* style the parts with CSS; each slice sets --gk-c */`);
        },
      },
      {
        title: 'Hours by team (Thai or English)',
        desc: 'Every text comes from <code>words</code>, the hours from <code>format</code>. <code>centre</code> sets the line under the total (or hides the middle). With the legend at the bottom the rows sit in a grid under the ring.',
        stage: { height: 420, pad: true, center: false },
        controls: [
          { type: 'seg', key: 'lang', label: 'Language', options: [['th', 'ไทย'], ['en', 'English']], value: 'th' },
          { type: 'seg', key: 'centre', label: 'Middle text', options: [['total', 'Total'], ['custom', 'This week'], ['off', 'None']], value: 'custom' },
          { type: 'range', key: 'size', label: 'Size', min: 140, max: 260, step: 10, value: 200, unit: 'px' },
        ],
        html: (c) => `<div class="cp-dnt"><h4 class="cp-dnt__title">${esc(DNT_T[c.lang].title)}</h4><div class="cp-dnt__chart"></div></div>`,
        mount: (stage, c) => {
          const T = DNT_T[c.lang];
          const chart = C.donut(stage.querySelector('.cp-dnt__chart'), {
            data: dntTeam(c.lang), size: c.size, legend: 'bottom', sort: 'desc',
            centre: c.centre === 'off' ? false : c.centre === 'custom' ? T.centre : undefined,
            format: T.unit, label: T.label, ...(T.words ? { words: T.words } : {}),
          });
          return () => chart.destroy();
        },
        code: (c) => {
          const th = c.lang === 'th', T = DNT_T[c.lang];
          const centre = c.centre === 'off' ? '\n  centre: false,                 // nothing in the middle' : c.centre === 'custom' ? `\n  centre: ${q(T.centre)},          // the line under the total` : '';
          return tabsOf(`import { donut } from '@gecko-ui-kit/components'

donut(document.querySelector('#hours'), {
  data: [
${dntTeam(c.lang).map((d) => `    { label: ${q(d.label)}, value: ${d.value} },`).join('\n')}
  ],
  size: ${c.size},                       // px; shrinks with a narrow parent
  legend: 'bottom',
  sort: 'desc',${centre}
  format: (v) => \`\${v.toLocaleString(${q(th ? 'th-TH' : 'en-US')})} ${th ? 'ชม.' : 'h'}\`,
  label: ${q(T.label)},${th ? `
  words: {
    label: 'กราฟ', total: 'รวม', keys: 'กดลูกศรเพื่อไปทีละส่วน กด Enter เพื่อเลือก',
    summary: (label, total, n) => \`\${label} มี \${n} ทีม รวม \${total}\`,
    selected: (label) => \`เลือก\${label}แล้ว\`, cleared: 'ยกเลิกการเลือกแล้ว',
    part: 'ทีม', value: 'ชั่วโมง', share: 'สัดส่วน',   // headings of the hidden table
  },` : ''}
})`,
          '<div id="hours"></div>',
          `#hours { max-width: 620px; }${c.size < 170 ? '\n#hours .gk-dnt__val { font-size: 15px; }   /* a smaller number in a small ring */' : ''}`);
        },
      },
    ],
    api: [
      ['donut(el, { data, size, thickness, gap, legend, sort, format, centre, label, words, onSelect })', "Each item is <code>{ label, value, tone }</code>. <code>tone</code> is <code>'accent' | 'good' | 'warn' | 'bad'</code>, a palette name (<code>'teal'</code>, <code>'rose'</code>, <code>'amber'</code>, <code>'sky'</code>, <code>'green'</code>, <code>'violet'</code>, <code>'slate'</code>, <code>'indigo'</code>) or any CSS colour; without one the colours follow the palette. <code>legend: 'right' | 'bottom' | false</code>, <code>sort: 'desc' | 'asc' | false</code>. <code>size</code>, <code>thickness</code> and <code>gap</code> are px. <code>centre</code> is the line under the total (<code>false</code> = nothing in the middle)."],
      ['chart.set(data)', 'Slices morph from the shares on screen to the new ones and the total counts to its new value. Items are matched by <code>label</code>: a new one grows out of its neighbour, a missing one shrinks away.'],
      ['chart.select(index | label | -1) · chart.data · chart.total · chart.selected', '<code>select</code> picks a slice from code (it does not call <code>onSelect</code>). <code>data</code> is <code>[{ label, value, share }]</code> with <code>share</code> from 0 to 1.'],
      ['onSelect(index, { label, value, share }, chart)', 'Runs when someone picks a slice (click, Enter or a legend row); <code>index</code> is <code>-1</code> and the item <code>null</code> when nothing is picked.'],
      ['words: { label, total, keys, pct, slice, summary, selected, cleared, part, value, share }', 'Every text a person can see or hear. <code>pct(n)</code>, <code>slice(label, value, pct)</code>, <code>summary(label, total, n)</code> and <code>selected(label)</code> are functions.'],
      ['.gk-dnt__slice · .gk-dnt__key · .gk-dnt__val · --gk-c', 'Style the parts with CSS; each slice and legend row sets <code>--gk-c</code> to its colour.'],
    ],
    notes: '<p>The slices are a <code>listbox</code> with one tab stop: ← → (and Home / End) move between them, Enter or Space picks one and Esc lets go. Each slice is read as “Coffee: $2,480, 43%”. Legend rows are buttons with <code>aria-pressed</code>. The full data, with a total row, is in a visually hidden <code>&lt;table&gt;</code>, and picking is announced. Colours come from the tone tokens, so they follow light and dark mode. With reduced motion the ring appears at once, the total does not count and changes jump to the new shares.</p>',
  },
  /* ======================================================================= data › gauge */
  gauge: {
    title: 'Gauge',
    lead: 'One number against a goal — today’s sales, a customer score. The arc <b>fills</b>, the needle <b>swings to the value</b> and settles with a small overshoot, and the number <b>counts up</b>. A new value swings from where the needle is now, never from zero.',
    examples: [
      {
        title: 'Daily sales goal',
        desc: '“New value” swings to a random amount; “Reach the goal” goes past the tick, which pops while the line under the number turns to “Goal reached”. Turn the needle off and the number moves inside the arc.',
        stage: { height: 340, pad: true, center: true },
        controls: [
          { type: 'switch', key: 'needle', label: 'Needle', value: true },
          { type: 'switch', key: 'goal', label: 'Goal tick', value: true },
          { type: 'switch', key: 'ends', label: 'Min / max labels', value: true },
          { type: 'range', key: 'size', label: 'Size', min: 160, max: 320, step: 10, value: 260, unit: 'px' },
          { type: 'switch', key: 'rm', label: 'Reduced motion', value: false },
          { type: 'button', key: 'new', label: 'New value', icon: 'refresh', primary: true, run: (stage) => stage.__gge?.set(ggeRandom(150, 1150)) },
          { type: 'button', key: 'hit', label: 'Reach the goal', icon: 'flag', run: (stage) => stage.__gge?.set(1248) },
        ],
        html: () => '<div class="cp-gge"><div class="cp-gge__chart"></div></div>',
        mount: (stage, c) => {
          M.reduceMotion(c.rm ? true : null);
          const chart = C.gauge(stage.querySelector('.cp-gge__chart'), {
            value: GGE_SALES.value, min: 0, max: GGE_SALES.max, goal: c.goal ? GGE_SALES.goal : null,
            needle: c.needle, ends: c.ends, size: c.size, format: ggeUsd, label: 'Sales today',
          });
          stage.__gge = chart;
          return () => { chart.destroy(); stage.__gge = null; M.reduceMotion(null); };
        },
        code: (c) => {
          const opts = [
            c.goal ? 'goal: 1200,                 // a tick on the arc + "Goal $1,200" under the number' : '',
            !c.needle ? 'needle: false,              // no needle: the number sits inside the arc' : '',
            !c.ends ? 'ends: false,                // no $0 / $1,500 under the ends' : '',
            `size: ${c.size},                   // px; shrinks with a narrow parent`,
          ].filter(Boolean);
          return tabsOf(`import { gauge } from '@gecko-ui-kit/components'
${c.rm ? "import { reduceMotion } from '@gecko-ui-kit/motion'\n\nreduceMotion(true)   // the arc, needle and number jump to the value\n" : ''}
const sales = gauge(document.querySelector('#today'), {
  value: ${GGE_SALES.value}, min: 0, max: ${GGE_SALES.max},
  ${opts.join('\n  ')}
  format: (v) => '$' + Math.round(v).toLocaleString('en-US'),
  label: 'Sales today',
})

// later, when a sale comes in: swings from where the needle is now
sales.set(${c.goal ? 1248 : 1040})${c.goal ? '   // past the goal: the tick pops, "Goal reached"' : ''}`,
          '<div id="today"></div>',
          `#today { max-width: ${c.size}px; margin: 0 auto; }
#today .gk-gge__fill { stroke: var(--gk-good); }   /* style the parts; the fill uses --gk-c */`);
        },
      },
      {
        title: 'Customer score with zones (Thai or English)',
        desc: 'Coloured <code>zones</code> tint the track, and the filled arc takes the colour of the zone it reaches. Zone labels go into what screen readers hear. Every text comes from <code>words</code>.',
        stage: { height: 360, pad: true, center: true },
        controls: [
          { type: 'seg', key: 'lang', label: 'Language', options: [['th', 'ไทย'], ['en', 'English']], value: 'th' },
          { type: 'switch', key: 'zones', label: 'Zones', value: true },
          { type: 'seg', key: 'tone', label: 'Fill (no zones)', options: [['accent', 'Accent'], ['teal', 'Teal'], ['good', 'Good']], value: 'accent' },
          { type: 'button', key: 'new', label: 'New score', icon: 'refresh', primary: true, run: (stage) => stage.__gge?.set(ggeRandom(20, 98)) },
        ],
        html: (c) => `<div class="cp-gge"><h4 class="cp-gge__title">${esc(GGE_T[c.lang].title)}</h4><div class="cp-gge__chart"></div></div>`,
        mount: (stage, c) => {
          const T = GGE_T[c.lang];
          const chart = C.gauge(stage.querySelector('.cp-gge__chart'), {
            value: 82, min: 0, max: 100, goal: 80, zones: c.zones ? ggeZones(c.lang) : null, tone: c.tone,
            size: 280, label: T.label, ...(T.words ? { words: T.words } : {}),
          });
          stage.__gge = chart;
          return () => { chart.destroy(); stage.__gge = null; };
        },
        code: (c) => {
          const th = c.lang === 'th', T = GGE_T[c.lang], z = ggeZones(c.lang);
          return tabsOf(`import { gauge } from '@gecko-ui-kit/components'

const score = gauge(document.querySelector('#score'), {
  value: 82, min: 0, max: 100, goal: 80,${c.zones ? `
  zones: [                                       // each runs from the one before (or min) up to 'to'
${z.map((x) => `    { to: ${x.to}, tone: ${q(x.tone)}, label: ${q(x.label)} },`).join('\n')}
  ],` : ''}${c.tone !== 'accent' ? `\n  tone: ${q(c.tone)},${c.zones ? '                                 // only used where no zone covers the value' : '                                 // colour of the filled arc'}` : ''}
  size: 280,
  label: ${q(T.label)},${th ? `
  words: {
    label: 'มาตรวัด', goal: (goal) => \`เป้า \${goal}\`, reached: 'ถึงเป้าแล้ว',
    valuetext: (value, goal, zone) => \`\${value}\${zone ? \` (\${zone})\` : ''}\${goal ? \` เป้า \${goal}\` : ''}\`,
  },` : ''}
})
score.set(64)   // swings back${c.zones ? ' and the arc turns to the warn colour' : ''}`,
          '<div id="score"></div>',
          `#score .gk-gge__zone { stroke-opacity: .3; }   /* stronger zone tints */`);
        },
      },
    ],
    api: [
      ['gauge(el, { value, min, max, goal, zones, tone, format, label, size, needle, ends, words })', "<code>zones</code> is <code>[{ to, tone, label }]</code>: each runs from the one before (or <code>min</code>) up to <code>to</code>. <code>tone</code> is <code>'accent' | 'good' | 'warn' | 'bad'</code>, a palette name (<code>'teal'</code>, <code>'rose'</code>, <code>'amber'</code>…) or any CSS colour. <code>goal</code> adds a tick and a line under the number. <code>needle: false</code> puts the number inside the arc; <code>ends: false</code> hides the min / max labels. <code>size</code> is the largest width in px."],
      ['gg.set(value) · gg.value', 'Swings from where the needle is now: the arc fills or empties, the needle overshoots a little and settles, the number counts. Above <code>max</code> the arc stays full and the number keeps counting.'],
      ['words: { label, goal, reached, valuetext }', '<code>goal(formattedGoal)</code> and <code>valuetext(value, goal, zone)</code> are functions; <code>reached</code> replaces the goal line once the value gets there.'],
      ['gg.destroy()', 'Stops the motion and empties the element.'],
      ['.gk-gge__fill · .gk-gge__zone · .gk-gge__needle · .gk-gge__num · --gk-c', 'Style the parts with CSS; the filled arc and each zone set <code>--gk-c</code>.'],
    ],
    notes: '<p>The dial is a <code>role="meter"</code> with <code>aria-valuemin</code>, <code>aria-valuemax</code>, <code>aria-valuenow</code> (kept inside the range) and <code>aria-valuetext</code> that says the formatted value, its zone and the goal. Each <code>set()</code> is read out by a polite live region. The drawing itself is hidden from screen readers. With reduced motion the arc, needle and number jump straight to the value.</p>',
  },
  /* ======================================================================= data › table */
  table: {
    title: 'Table',
    lead: 'A plain HTML table styled by <code>.gk-table</code>. Fill the cells with other builders — people cells, status tags, load meters — and rows can slide in each time the list changes.',
    examples: [
      {
        title: 'Team table',
        desc: 'Filter by status with the chips, or click a column title to sort. Click it again to flip the order.',
        stage: { height: 420, center: false },
        controls: [
          { type: 'switch', key: 'avatars', label: 'Avatars', value: true },
          { type: 'switch', key: 'meters', label: 'Load meters', value: true },
          { type: 'seg', key: 'density', label: 'Density', options: [['comfy', 'Comfortable'], ['compact', 'Compact']], value: 'comfy' },
        ],
        html: (c) => C.card({
          title: 'Team this week', sub: `${TEAM.length} people`, flush: true,
          cls: `cp-table ${c.density === 'compact' ? 'cp-table--compact' : ''}`,
          right: C.chips(STATUS_CHIPS, 'all', { name: 'status' }),
          body: `<div class="gk-table-wrap">${teamTable(c, sortBy(TEAM, 'name', 1))}</div>`,
        }),
        mount: (stage, c) => {
          const tbody = stage.querySelector('tbody'), sub = stage.querySelector('.gk-chead p');
          let filter = 'all', key = 'name', dir = 1;
          const render = () => {
            const list = sortBy(TEAM.filter((r) => filter === 'all' || r.status === filter), key, dir);
            tbody.innerHTML = teamRows(list, c);
            sub.textContent = `${list.length} ${list.length === 1 ? 'person' : 'people'}`;
            M.slide(tbody.rows, { y: 10, stagger: 0.04 }); C.animateBits(tbody);
            return list.length;
          };
          M.slide(tbody.rows, { y: 10, stagger: 0.04 }); C.animateBits(stage);
          watch(stage.querySelector('.gk-chips'), pressed, (v) => { filter = v; const n = render(); say(`${labelOf(STATUS_CHIPS, v)}: ${n} ${n === 1 ? 'person' : 'people'}`, { icon: 'filter' }); });
          stage.querySelector('thead').addEventListener('click', (e) => {
            const b = e.target.closest('[data-sort]'); if (!b) return;
            if (key === b.dataset.sort) dir = -dir; else { key = b.dataset.sort; dir = 1; }
            M.$$('[data-sort]', stage).forEach((x) => x.classList.toggle('gk-is-on', x === b));
            M.pop(b); render();
          });
        },
        code: (c) => {
          const compact = c.density === 'compact';
          return tabsOf(`import { card, chips, cell, tag, meter, bindAll, animateBits } from '@gecko-ui-kit/components'
import { slide } from '@gecko-ui-kit/motion'

const tones = { active: 'good', away: 'warn', off: 'plain' }
const row = (r) => \`<tr>
  <td>\${${c.avatars ? 'cell(r.person, r.role)' : '`<b>${r.person.name}</b>`'}}</td>
  <td>\${tag(r.statusLabel, tones[r.status])}</td>
  <td>\${${c.meters ? 'meter(r.load)' : '`${Math.round(r.load * 100)}%`'}}</td>
  <td class="gk-r">\${r.hours} h</td>
</tr>\`

box.innerHTML = card({
  title: 'Team this week', flush: true,
  right: chips([['all', 'All'], ['active', 'Active'], ['away', 'Away'], ['off', 'Off']], 'all', { name: 'status' }),
  body: '<div class="gk-table-wrap"><table class="gk-table${compact ? ' gk-table--compact' : ''}"><thead>…</thead><tbody></tbody></table></div>',${compact ? '   // tighter rows (CSS tab)' : ''}
})
const tbody = box.querySelector('tbody')

const render = (status) => {
  tbody.innerHTML = rows.filter((r) => status === 'all' || r.status === status).map(row).join('')
  slide(tbody.rows, { y: 10 })   // rows slide in
  animateBits(tbody)             // meters fill
}
bindAll(box, { chips: (name, status) => render(status) })
render('all')`,
          `<div class="gk-table-wrap"><table class="gk-table${compact ? ' gk-table--compact' : ''}"><thead><tr><th>Person</th><th>Status</th><th>Load</th><th class="gk-r">Hours</th></tr></thead><tbody>${sortBy(TEAM, 'name', 1).slice(0, 2).map((r) => teamRow(r, c)).join('')}<!-- more rows --></tbody></table></div>`,
          compact ? `/* compact density: tighter rows */
.gk-table--compact td { padding-top: 6px; padding-bottom: 6px; }` : `/* comfortable is the default — no extra CSS needed.
   for tighter rows, add .gk-table--compact to the table and: */
/* .gk-table--compact td { padding-top: 6px; padding-bottom: 6px; } */`);
        },
      },
      {
        title: 'Simple data table',
        desc: 'Just numbers: people and hours per day. Right-aligned numbers are easier to compare, and a total row sums them up.',
        stage: { height: 340 },
        controls: [
          { type: 'switch', key: 'right', label: 'Right-align numbers', value: true },
          { type: 'switch', key: 'total', label: 'Total row', value: true },
          { type: 'switch', key: 'stripes', label: 'Striped rows', value: false },
        ],
        html: (c) => `<div class="cp-box cp-box--flush cp-simple"><div class="gk-table-wrap">${dayTable(c)}</div></div>`,
        mount: (stage) => { M.slide(stage.querySelectorAll('tbody tr'), { y: 8, stagger: 0.04 }); },
        code: (c) => {
          const r = c.right ? ' class="gk-r"' : '';
          const css = [c.stripes && '/* every second row gets a light background */\n.table--striped tbody tr:nth-child(even) { background: var(--gk-card-2); }',
            c.total && '/* the total row stands out */\n.table tfoot td { font-weight: 700; border-top: 1px solid var(--gk-line-2); }'].filter(Boolean).join('\n');
          return tabsOf(`// no builder needed: .gk-table styles a normal <table>
const days = ${lit(DAYS.slice(0, 2))} // …${c.total ? `
const sum = (i) => days.reduce((total, d) => total + d[i], 0)` : ''}

table.className = 'gk-table${c.stripes ? ' gk-table--striped' : ''}'
table.innerHTML = \`
  <thead><tr><th>Day</th><th${r}>People</th><th${r}>Hours</th></tr></thead>
  <tbody>\${days.map(([day, people, hours]) =>
    \`<tr><td>\${day}</td><td${r}>\${people}</td><td${r}>\${hours} h</td></tr>\`).join('')}</tbody>${c.total ? `
  <tfoot><tr><td>Total</td><td${r}>\${sum(1)}</td><td${r}>\${sum(2)} h</td></tr></tfoot>` : ''}\`${c.right ? '\n// class="gk-r" right-aligns a cell' : ''}`,
          `<div class="gk-table-wrap">${dayTable(c, DAYS.slice(0, 2))}</div>`, css);
        },
      },
    ],
    api: [
      ['<table class="gk-table">', 'The table style. Wrap it in <code>.gk-table-wrap</code> so it scrolls sideways on small screens. <code>td.gk-r</code> / <code>th.gk-r</code> right-aligns numbers.'],
      ['card({ flush: true })', 'A card without padding, so the table reaches the edges.'],
      ['cell / tag / meter', 'The person, status and load columns. See their own pages.'],
      ['slide(els, { x, y, stagger })', 'From <code>@gecko-ui-kit/motion</code>: rows fade and slide into place.'],
      ['bindAll(root, { chips })', 'Pass handlers by name: <code>{ seg, tabs, chips, sw, chk }</code>.'],
    ],
  },
  /* ======================================================================= data › leaderboard */
  leaderboard: {
    title: 'Leaderboard',
    lead: 'A ranked list with a bar for each value — best sellers, the team’s week, the busiest rooms. When the numbers change every row <b>glides to its new place</b>, the bars stretch, the numbers <b>count</b> to their new value, rows that climbed <b>flash</b> and show “▲2”, new rows slide in and the ones that drop out fade away.',
    examples: [
      {
        title: 'Team: tasks done this week',
        desc: '“Next week” plays the next week’s numbers; “Shuffle” makes some up. Watch the climbers flash. Screen readers hear a short summary of what changed — it shows here as a toast too.',
        stage: { height: 470, pad: true, center: false },
        controls: [
          { type: 'seg', key: 'lang', label: 'Language', options: [['en', 'English'], ['th', 'ไทย']], value: 'en' },
          { type: 'seg', key: 'rows', label: 'Rows shown', options: [['0', 'All'], ['4', 'Top 4']], value: '0' },
          { type: 'switch', key: 'medals', label: 'Medals', value: true },
          { type: 'switch', key: 'bars', label: 'Bars', value: true },
          { type: 'switch', key: 'rm', label: 'Reduced motion', value: false },
          { type: 'button', key: 'next', label: 'Next week', icon: 'arrowR', primary: true, run: (stage) => stage.__lbdNext?.() },
          { type: 'button', key: 'shuffle', label: 'Shuffle', icon: 'refresh', run: (stage) => stage.__lbdShuffle?.() },
        ],
        html: (c) => `<div class="cp-lbd"><div class="cp-lbd__head"><b>${esc(LBD_T[c.lang].title)}</b><small class="cp-lbd__week">${esc(LBD_T[c.lang].week(1))}</small></div><div class="cp-lbd__board"></div></div>`,
        mount: (stage, c) => {
          M.reduceMotion(c.rm ? true : null);
          const T = LBD_T[c.lang], weekEl = stage.querySelector('.cp-lbd__week');
          let w = 0;
          const lb = C.leaderboard(stage.querySelector('.cp-lbd__board'), {
            items: lbdTeam(c.lang, LBD_WEEKS[0]), max: +c.rows, medals: c.medals, bars: c.bars, words: T.words,
          });
          const tell = () => { const t = lb.root.querySelector('[role="status"]').textContent; if (t) say(t, { icon: 'sort' }); };
          stage.__lbdNext = () => {
            w = (w + 1) % LBD_WEEKS.length;
            lb.set(lbdTeam(c.lang, LBD_WEEKS[w]));
            weekEl.textContent = T.week(w + 1); M.flash(weekEl); tell();
          };
          stage.__lbdShuffle = () => { lb.set(lbdTeam(c.lang, lbdShuffle())); tell(); };
          return () => { lb.destroy(); delete stage.__lbdNext; delete stage.__lbdShuffle; M.reduceMotion(null); };
        },
        code: (c) => {
          const th = c.lang === 'th';
          const items = LBD_TEAM.slice(0, 3).map(([p, thName, role, thRole], i) => `    { id: 'p${p}', label: ${q(th ? thName : people[p].name.split(' ')[0])}, sub: ${q(th ? thRole : role)}, value: ${LBD_WEEKS[0][i]}, avatar: ${pLit(people[p])} },`).join('\n');
          const opts = [
            c.rows !== '0' ? `max: ${c.rows},                       // only the top ${c.rows}; a climber from below slides in` : '',
            c.medals ? '' : 'medals: false,                // plain numbers for the top three',
            c.bars ? '' : 'bars: false,',
            th ? `words: {
    label: 'งานที่เสร็จสัปดาห์นี้',
    place: (n) => 'อันดับ ' + n, rank: (n) => 'อันดับ ' + n + ':',
    up: (n) => 'ขึ้น ' + n + ' อันดับ', down: (n) => 'ลง ' + n + ' อันดับ',
    fresh: 'ใหม่', freshSr: 'เข้ามาใหม่',
    movedUp: (label, place) => label + ' ขึ้นมา' + place,     // read out after set()
    joined: (label, place) => label + ' เข้ามาที่' + place,
    dropped: (label) => label + ' หลุดจากตาราง',
    more: (n) => 'และอีก ' + n + ' รายการ',
  },` : "words: { label: 'Tasks done this week' },   // name for screen readers",
          ].filter(Boolean);
          return tabsOf(`import { leaderboard } from '@gecko-ui-kit/components'
${c.rm ? "import { reduceMotion } from '@gecko-ui-kit/motion'\n\nreduceMotion(true)   // rows jump to their new place, numbers change at once\n" : ''}
const team = leaderboard(document.querySelector('#team'), {
  items: [
${items}
    // …
  ],
  ${opts.join('\n  ')}
})

// a new week: rows glide to their new ranks, numbers count, climbers flash and show ▲
team.set(nextWeek)   // same shape; matched by id
team.items           // [{ …item, rank }] in rank order`,
          `<h3>${LBD_T[c.lang].title}</h3>\n<div id="team"></div>`);
        },
      },
      {
        title: 'Best sellers',
        desc: '“New sales” adds to every product, so the order shifts. “Desk lamp” brings a new product in with a rush of sales (it slides in marked “New”) or takes it out again. With a <code>max</code>, a product pushed below the line fades out and one that climbs above it slides in.',
        stage: { height: 470, pad: true, center: false },
        controls: [
          { type: 'seg', key: 'show', label: 'Show', options: [['units', 'Units'], ['baht', 'Sales (฿)']], value: 'units' },
          { type: 'seg', key: 'rows', label: 'Rows shown', options: [['5', 'Top 5'], ['8', 'Top 8']], value: '5' },
          { type: 'button', key: 'sales', label: 'New sales', icon: 'plus', primary: true, run: (stage) => stage.__lbdSales?.() },
          { type: 'button', key: 'lamp', label: 'Desk lamp in / out', icon: 'sparkle', run: (stage) => stage.__lbdLamp?.() },
        ],
        html: () => '<div class="cp-lbd gk-is-shop"><div class="cp-lbd__head"><b>Best sellers</b><small>This month</small></div><div class="cp-lbd__board"></div></div>',
        mount: (stage, c) => {
          const units = Object.fromEntries(LBD_SHOP.map((p) => [p[0], p[3]]));
          const lb = C.leaderboard(stage.querySelector('.cp-lbd__board'), {
            items: lbdShop(units, c.show), max: +c.rows, format: c.show === 'baht' ? lbdBaht : undefined, words: { label: 'Best sellers this month' },
          });
          stage.__lbdSales = () => { Object.keys(units).forEach((id) => { units[id] += Math.round(Math.random() * 34); }); lb.set(lbdShop(units, c.show)); };
          stage.__lbdLamp = () => {
            if ('lamp' in units) delete units.lamp; else units.lamp = Math.max(...Object.values(units)) - 6;
            lb.set(lbdShop(units, c.show));
          };
          return () => { lb.destroy(); delete stage.__lbdSales; delete stage.__lbdLamp; };
        },
        code: (c) => tabsOf(`import { leaderboard } from '@gecko-ui-kit/components'

const best = leaderboard(document.querySelector('#best'), {
  items: products.map((p) => ({
    id: p.sku, label: p.name, sub: p.category,
    value: ${c.show === 'baht' ? 'p.unitsSold * p.price,      // sales in baht' : 'p.unitsSold,'}
  })),
  max: ${c.rows},${c.rows === '5' ? '                     // the top 5; one that climbs in slides in marked “New”' : ''}${c.show === 'baht' ? "\n  format: (v) => '฿' + v.toLocaleString('en-US'),   // also gets in-between values while counting" : ''}
  words: { label: 'Best sellers this month' },
})

// when new orders come in
best.set(products.map(toItem))`,
        '<div id="best"></div>',
        '#best .gk-lbd { --gk-lbd-c: var(--gk-hue-teal); }   /* bar colour (default var(--gk-accent)) */'),
      },
    ],
    api: [
      ['leaderboard(el, { items, max, format, bars, medals, label, words })', 'An item is <code>{ id, label, value, sub, avatar }</code>; <code>avatar</code> is a person for <code>av()</code> — <code>{ name, ini, tone }</code>. Items are ranked by value (ties keep their last order). <code>max</code>: rows shown (0 = all). <code>format(v)</code> writes the number (it also gets the in-between values while counting, rounded to the decimals of the target). <code>bars</code> (default on): a bar under each row, the leader at full width. <code>medals</code> (default on): gold, silver and bronze marks on ranks 1–3.'],
      ['lb.set(items)', 'Rows are matched by <code>id</code>. Each glides to its new rank (FLIP), bars stretch, numbers count; climbers flash and show “▲2”, fallers a quiet “▼1”, new rows slide in marked “New” and rows that drop out fade where they stood. A polite status sums it up (“Malee moved up to 1st”).'],
      ['lb.items · lb.root · lb.destroy()', '<code>items</code>: every item in rank order with its <code>rank</code> (rows beyond <code>max</code> included).'],
      ['words: { label, place, rank, up, down, fresh, freshSr, movedUp, joined, dropped, more }', '<code>place(n)</code> “1st” in announcements, <code>rank(n)</code> the hidden “1st place:” read before each row, <code>up(n)</code> / <code>down(n)</code> the hidden text beside ▲ / ▼, <code>fresh</code> / <code>freshSr</code> the visible and read “New” mark, <code>movedUp(label, place)</code>, <code>joined(label, place)</code>, <code>dropped(label)</code>, <code>more(n)</code> for the summary.'],
      ['--gk-lbd-c', 'Bar colour (default <code>var(--gk-accent)</code>). Medal colours come from <code>--gk-hue-amber</code> and <code>--gk-hue-slate</code>.'],
    ],
    notes: '<p>The rows are an ordered list (<code>role="list"</code> is set, since the list style is removed). Each row reads as “1st place: Malee, Product, up 2, 36” — the rank, ▲ / ▼ and “New” marks have hidden text, and the bar is hidden from screen readers. After <code>set()</code> a polite status names who moved up, who joined and who dropped out (the first three, then “2 more changes”); it says nothing when only the numbers changed. With reduced motion rows jump to their place and numbers change at once.</p>',
  },
  /* ======================================================================= data › grid */
  grid: {
    title: 'Data grid',
    lead: 'A table people can work in: search it, filter it, sort it, page through it and <b>edit cells in place</b>. Rows glide to their new spot when the order changes, new rows slide in, deleted rows fold away and a saved cell flashes green.',
    examples: [
      {
        title: 'Stock list',
        desc: 'Click a cell (or press Enter on it) to edit. Enter saves and moves down, Tab moves right, Esc cancels. Arrow keys walk between cells, and typing on a cell starts editing straight away. Try a stock below zero to see the check.',
        stage: { height: 620, center: false, pad: true },
        controls: [
          { type: 'switch', key: 'edit', label: 'Edit in place', value: true },
          { type: 'switch', key: 'search', label: 'Search box', value: true },
          { type: 'switch', key: 'filter', label: 'Category filter', value: true },
          { type: 'switch', key: 'select', label: 'Row checkboxes', value: true },
          { type: 'switch', key: 'add', label: 'Add row button', value: true },
          { type: 'select', key: 'page', label: 'Rows per page', options: [['5', '5'], ['8', '8'], ['0', 'All (no pages)']], value: '5' },
          { type: 'seg', key: 'density', label: 'Density', options: [['comfy', 'Comfortable'], ['compact', 'Compact']], value: 'comfy' },
          { type: 'switch', key: 'stripes', label: 'Striped rows', value: false },
        ],
        html: () => '<div class="gk-card gk-card--flush cp-grid"></div>',
        mount: (stage, c) => {
          const g = C.grid(stage.querySelector('.cp-grid'), stockOpts(c));
          return () => g.destroy();
        },
        code: (c) => tabsOf(`import { grid } from '@gecko-ui-kit/components'
import '@gecko-ui-kit/components/style.css'
// optional: import '@gecko-ui-kit/overlays' to turn the filter into the animated dropdown

const products = [
  { id: 1, name: 'House blend, 250 g', sku: 'CF-001', cat: 'coffee', stock: 412, price: 14, active: true },
  { id: 2, name: 'Paper filters', sku: 'AC-011', cat: 'gear', stock: 0, price: 6, active: false },
  // …
]

const stock = grid(document.querySelector('#stock'), {
  rows: products,
  columns: [
    { key: 'name', label: 'Product'${c.edit ? ", edit: true, validate: (v) => (v.trim() ? '' : 'Give it a name')" : ''} },
    { key: 'sku', label: 'SKU', wrap: false },   // text wraps by default
    { key: 'cat', label: 'Category', type: 'select', options: ${lit(CATS)}${c.edit ? ', edit: true' : ''}${c.filter ? ', filter: true' : ''} },
    { key: 'stock', label: 'In stock', type: 'number', align: 'right'${c.edit ? ", edit: true, validate: (v) => (v < 0 ? 'Stock can’t be below 0' : '')" : ''} },
    { key: 'price', label: 'Price', type: 'number', align: 'right', format: (v) => '$' + v.toFixed(2)${c.edit ? ', edit: true' : ''} },
    { key: 'active', label: 'On sale', type: 'bool'${c.edit ? ', edit: true' : ''} },
  ],
${[
  c.search ? "  search: true, searchPlaceholder: 'Search products…'," : '  search: false,',
  `  pageSize: ${+c.page},${+c.page ? '' : '              // 0 = one long list, no pages'}`,
  c.select ? '  select: true, remove: true,       // checkboxes + a Delete bar' : '',
  c.add ? "  add: true, addLabel: 'Add product', newRow: () => ({ cat: 'coffee', stock: 0, price: 0, active: true })," : '',
  c.density === 'compact' ? "  density: 'compact'," : '',
  c.stripes ? '  stripes: true,' : '',
].filter(Boolean).join('\n')}${c.edit ? `
  onChange: (row, key, value, old) => save(row),   // send it to your server` : ''}
})

// later: stock.rows(), stock.visible(), stock.search('mug'), stock.filter('cat', 'gear'), stock.sort('price', -1)`,
        `<!-- grid() fills an empty element; a flush card gives it a frame -->
<div id="stock" class="gk-card gk-card--flush"></div>`,
        c.density === 'compact' || c.stripes
          ? `/* nothing to add: ${[c.density === 'compact' && "density: 'compact'", c.stripes && 'stripes: true'].filter(Boolean).join(' and ')} come${c.density === 'compact' && c.stripes ? '' : 's'} from @gecko-ui-kit/components/style.css.
   to tune them in your own CSS: */
${c.density === 'compact' ? '.gk-gd--compact .gk-table td { padding-top: 7px; padding-bottom: 7px; }\n' : ''}${c.stripes ? '.gk-gd--stripes tbody tr:nth-child(even) { background: var(--gk-card-2); }\n' : ''}`
          : `/* no extra CSS: the grid's look comes with @gecko-ui-kit/components/style.css.
   recolour it with the tokens, e.g. */
:root { --gk-accent: #5b4cf0; }`),
      },
      {
        title: 'Rota with a running total',
        desc: 'Cells can hold any HTML: here the person column shows an avatar. Each change updates the total under the grid, and hours above the limit are refused with a shake.',
        stage: { height: 520, center: false, pad: true },
        controls: [
          { type: 'range', key: 'max', label: 'Most hours a week', min: 20, max: 60, step: 5, value: 40, unit: ' h' },
          { type: 'switch', key: 'total', label: 'Running total', value: true },
          { type: 'switch', key: 'remove', label: 'Delete buttons', value: true },
        ],
        html: (c) => `<div class="cp-rota"><div class="gk-card gk-card--flush cp-grid"></div>${c.total ? `<p class="cp-note cp-rota__total">Total this week: <b class="cp-out">0 h</b></p>` : ''}</div>`,
        mount: (stage, c) => {
          const out = stage.querySelector('.cp-rota__total b');
          const showSum = (n) => M.count(out, n, (v) => `${Math.round(v)} h`, { duration: 0.6 });
          const sum = (rows) => rows.reduce((t, r) => t + (+r.hours || 0), 0);
          const g = C.grid(stage.querySelector('.cp-grid'), {
            rows: ROTA, search: false, pageSize: 0, remove: c.remove,
            columns: [
              { key: 'who', label: 'Person', render: (v) => C.cell(people[v], people[v].role) },
              { key: 'shift', label: 'Shift', type: 'select', options: ROTA_SHIFTS, edit: true },
              { key: 'hours', label: 'Hours', type: 'number', align: 'right', edit: true, min: 0, max: c.max,
                format: (v) => `${v} h`, validate: (v) => (v > c.max ? `${c.max} h at most` : v < 0 ? 'Not below 0' : '') },
              { key: 'oncall', label: 'On call', type: 'bool', edit: true },
            ],
            onChange: (row, key, v) => { if (out) showSum(sum(g.rows())); if (key !== 'oncall') say(`${people[row.who].name}: ${key === 'hours' ? v + ' h' : labelOf(ROTA_SHIFTS, v)}`, { icon: 'check' }); },
            onRemove: () => { if (out) showSum(sum(g.rows())); },
          });
          if (out) M.count(out, sum(ROTA), (v) => `${Math.round(v)} h`, { from: 0 });
          return () => g.destroy();
        },
        code: (c) => tabsOf(`import { grid, cell } from '@gecko-ui-kit/components'${c.total ? `
import { flash } from '@gecko-ui-kit/motion'` : ''}

const MAX = ${c.max}   // most hours a week
${c.total ? `const total = document.querySelector('#total')
const sum = (rows) => rows.reduce((t, r) => t + r.hours, 0)
const showTotal = () => { total.textContent = sum(rota.rows()) + ' h'; flash(total) }

` : ''}const rota = grid(document.querySelector('#rota'), {
  rows: shifts,   // [{ id, who, shift: 'early', hours: 32, oncall: false }, …]
  search: false, pageSize: 0,${c.remove ? `
  remove: true,   // a bin button on each row` : ''}
  columns: [
    // render() can return any HTML: here an avatar with the person's role
    { key: 'who', label: 'Person', render: (id) => cell(people[id], people[id].role) },
    { key: 'shift', label: 'Shift', type: 'select', options: ${lit(ROTA_SHIFTS)}, edit: true },
    { key: 'hours', label: 'Hours', type: 'number', align: 'right', edit: true, max: MAX,
      format: (v) => v + ' h',
      validate: (v) => (v > MAX ? MAX + ' h at most' : '') },   // a message refuses the value
    { key: 'oncall', label: 'On call', type: 'bool', edit: true },
  ],${c.total ? `
  onChange: showTotal,${c.remove ? `
  onRemove: showTotal,` : ''}` : ''}
})${c.total ? '\nshowTotal()' : ''}`,
        `<div id="rota" class="gk-card gk-card--flush"></div>${c.total ? '\n<p>Total this week: <b id="total">0 h</b></p>' : ''}`),
      },
    ],
    api: [
      ['grid(el, options)', 'Draws the grid into an empty element and returns the API below. Options: <code>columns</code>, <code>rows</code>, <code>id</code> (row key, default <code>\'id\'</code>), <code>search</code>, <code>pageSize</code> (0 = no pages), <code>select</code>, <code>add</code>, <code>remove</code>, <code>density</code>, <code>stripes</code>, <code>newRow()</code>, <code>emptyText</code>.'],
      ['columns: [{ … }]', '<code>key</code>, <code>label</code>, <code>type</code> (<code>text number select bool date</code>), <code>options</code> for select, <code>edit</code>, <code>filter</code> (adds a dropdown above), <code>align: \'right\'</code>, <code>width</code>, <code>wrap</code> (text wraps by default), <code>sort: false</code>, <code>format(v, row)</code>, <code>render(v, row)</code> → HTML, <code>validate(v, row)</code> → a message to refuse.'],
      ['onChange(row, key, value, old)', 'Runs after a cell is saved. Also <code>onAdd(row)</code>, <code>onRemove(rows)</code>, <code>onView({ rows, total })</code>.'],
      ['.rows() · .visible() · .selected()', 'Every row, the rows that pass the search and filters, or the ticked ones (copies, after edits).'],
      ['.gk-search(q) · .filter(key, v) · .sort(key, dir)', 'Drive it from your own controls. <code>.reset()</code> clears them all, <code>.page(n)</code> jumps to a page.'],
      ['.add(row) · .remove(ids) · .setRows(rows)', 'Change the data from code. New rows open their first cell for editing.'],
      ['Keyboard', 'Enter or F2 edits, Enter saves and moves down, Tab saves and moves right, Esc cancels, arrows move, typing starts editing.'],
    ],
    notes: '<p>The grid keeps its own copy of your rows. Use <code>onChange</code> to save to a server, and <code>.setRows()</code> when new data arrives. For thousands of rows, page them (<code>pageSize</code>) or fetch them from the server page by page.</p>',
  },
  /* ======================================================================= data › virtuallist */
  virtuallist: {
    title: 'Virtual list',
    lead: 'Thousands of rows, but only the ones you can see are in the page — row elements are <b>reused as you scroll</b>, so 10,000 rows feel as light as 20. The first screen of rows <b>rises in</b>, <code>scrollTo</code> <b>glides</b> to any row, and the active-row highlight <b>slides</b> from row to row.',
    examples: [
      {
        title: '10,000 contacts',
        desc: 'Scroll fast and watch the counter: the number of rows in the page stays small. Search filters all 10,000 as you type. With “Auto” row height, contacts with a note get taller rows; each row is measured the first time it shows. Turn on “Pick a row” and use ↑ ↓ PageUp PageDown Home End, then Enter.',
        stage: { height: 470, pad: true, center: false },
        controls: [
          { type: 'seg', key: 'rowh', label: 'Row height', options: [['fixed', 'Fixed 56px'], ['auto', 'Auto (measured)']], value: 'fixed' },
          { type: 'switch', key: 'sel', label: 'Pick a row (listbox)', value: false },
          { type: 'range', key: 'over', label: 'Extra rows above & below', min: 0, max: 20, step: 1, value: 6 },
        ],
        html: () => `<div class="cp-vl"><div class="cp-vl__bar">${C.searchbox('Search 10,000 contacts…')}<span class="cp-vl__count" aria-hidden="true"></span></div><div class="cp-vl__list"></div></div>`,
        mount: (stage, c) => {
          const all = vlContacts(), auto = c.rowh === 'auto';
          const count = stage.querySelector('.cp-vl__count'), input = stage.querySelector('.gk-searchbox input');
          const list = C.virtualList(stage.querySelector('.cp-vl__list'), {
            items: all, rowHeight: auto ? 'auto' : 56, estimate: 64, height: 380, overscan: c.over, selectable: c.sel,
            label: 'Contacts', words: { empty: 'No contacts match' },
            render: (p) => vlRow(p, auto), key: (p) => p.id,
            onRange: ({ count: n, rendered }) => { count.innerHTML = `Showing <b>${n.toLocaleString('en-US')}</b> · <b>${rendered}</b> in the DOM`; },
            onSelect: (p) => say(`Open ${p.name}`, { icon: 'user' }),
          });
          let tm = 0;
          input.addEventListener('input', () => {
            clearTimeout(tm);
            tm = setTimeout(() => {
              const q = input.value.trim().toLowerCase();
              list.update(q ? all.filter((p) => p.name.toLowerCase().includes(q) || p.city.toLowerCase().includes(q)) : all);
            }, 60);
          });
          return () => { clearTimeout(tm); list.destroy(); };
        },
        code: (c) => {
          const auto = c.rowh === 'auto';
          return tabsOf(`import { virtualList } from '@gecko-ui-kit/components'

const row = (p) => \`<span class="gk-av">\${p.ini}</span>
  <span class="who"><b>\${p.name}</b><small>\${p.role} · \${p.city}</small>${auto ? "${p.note ? `<em>${p.note}</em>` : ''}" : ''}</span>\`

const list = virtualList(document.querySelector('#contacts'), {
  items: contacts,                      // 10,000 objects — only about ${auto ? 'a dozen' : 8 + 2 * c.over} rows are ever in the page
  ${auto ? "rowHeight: 'auto',                    // each row is measured the first time it shows\n  estimate: 64,                         // the guess for rows not measured yet" : 'rowHeight: 56,'}
  height: 380,
  overscan: ${c.over},${c.over === 6 ? '                          // (the default)' : c.over < 3 ? '                          // fewer rows, but blank edges on a fast flick' : '                         // extra rows kept above and below the view'}${c.sel ? "\n  selectable: true,                     // a listbox: ↑ ↓ PageUp PageDown Home End, Enter picks" : ''}
  label: 'Contacts',
  words: { empty: 'No contacts match' },
  render: (p) => row(p),
  key: (p) => p.id,                     // keeps measured sizes and your place across update()
  onRange: ({ count, rendered }) => {
    counter.textContent = \`Showing \${count.toLocaleString()} · \${rendered} in the DOM\`
  },${c.sel ? '\n  onSelect: (p) => openContact(p.id),' : ''}
})

search.addEventListener('input', () => {
  const q = search.value.trim().toLowerCase()
  list.update(contacts.filter((p) => p.name.toLowerCase().includes(q)))   // stays on the same row when it can
})`,
          '<input id="search" class="gk-input" placeholder="Search 10,000 contacts…">\n<span id="counter"></span>\n<div id="contacts"></div>',
          `#contacts { border: 1px solid var(--gk-line); border-radius: 16px; }
#contacts .gk-vl__row { border-bottom: 1px solid var(--gk-line); }${auto ? '\n#contacts .gk-vl__row { padding-block: 10px; }   /* auto rows: padding counts in the measured height */' : ''}`);
        },
      },
      {
        title: 'Jump to a row',
        desc: 'Type a row number and press Go: the list glides there (or jumps, with “Smooth” off) and the highlight slides onto the row. “Auto” only scrolls when the row is out of view. Text in Thai or English through <code>words</code>.',
        stage: { height: 450, pad: true, center: false },
        controls: [
          { type: 'seg', key: 'lang', label: 'Language', options: [['th', 'ไทย'], ['en', 'English']], value: 'th' },
          { type: 'seg', key: 'align', label: 'Line the row up', options: [['auto', 'Auto'], ['start', 'Top'], ['center', 'Middle'], ['end', 'Bottom']], value: 'center' },
          { type: 'switch', key: 'smooth', label: 'Smooth', value: true },
          { type: 'switch', key: 'rm', label: 'Reduced motion', value: false },
          { type: 'button', key: 'first', label: 'First row', icon: 'chevL', run: (stage, c) => stage.__vlGo?.(0) },
          { type: 'button', key: 'last', label: 'Last row', icon: 'chevR', run: (stage, c) => stage.__vlGo?.(4999) },
        ],
        html: (c) => {
          const T = VL_T[c.lang];
          return `<div class="cp-vl"><form class="cp-vl__bar cp-vl__jump"><label>${esc(T.row)}<input class="gk-input gk-input--sm" type="number" min="1" max="5000" value="2500" inputmode="numeric"></label>`
            + `<span class="cp-vl__of">${esc(T.of)}</span>${C.btn(esc(T.go), { variant: 'primary', size: 'sm', type: 'submit', iconRight: 'arrowR' })}</form><div class="cp-vl__list"></div></div>`;
        },
        mount: (stage, c) => {
          M.reduceMotion(c.rm ? true : null);
          const T = VL_T[c.lang], form = stage.querySelector('form'), input = form.querySelector('input');
          const list = C.virtualList(stage.querySelector('.cp-vl__list'), {
            items: vlBookings(), rowHeight: 52, height: 340, selectable: true, label: T.label, words: T.words,
            render: (b, i) => vlBookingRow(b, i, T, c.lang), key: (b) => b.id,
            onSelect: (b) => say(T.picked(b), { icon: 'bike' }),
          });
          const go = stage.__vlGo = (i) => {
            i = Math.max(0, Math.min(4999, i));
            input.value = i + 1;
            list.scrollTo(i, { align: c.align, smooth: c.smooth }).then((ok) => { if (ok) list.select(i, { scroll: false }); });
          };
          form.addEventListener('submit', (e) => { e.preventDefault(); const v = parseInt(input.value, 10); if (Number.isFinite(v)) go(v - 1); else M.shake(input); });
          return () => { list.destroy(); M.reduceMotion(null); };
        },
        code: (c) => {
          const th = c.lang === 'th', T = VL_T[c.lang];
          return tabsOf(`import { virtualList } from '@gecko-ui-kit/components'
${c.rm ? "import { reduceMotion } from '@gecko-ui-kit/motion'\n\nreduceMotion(true)   // scrollTo jumps, the rows and the highlight appear at once\n" : ''}
const list = virtualList(document.querySelector('#bookings'), {
  items: bookings,                      // 5,000 rows
  rowHeight: 52,
  height: 340,
  selectable: true,                     // the highlight slides to the active row
  label: ${q(T.label)},${th ? `
  words: { label: 'รายการจอง', empty: 'ยังไม่มีการจอง', count: (n) => n.toLocaleString('th-TH') + ' รายการ' },` : ''}
  render: (b, i) => \`<span>\${i + 1}</span><b>${T.booking} #\${b.id}</b><small>\${b.bike}</small>\`,
  key: (b) => b.id,
})

jumpForm.addEventListener('submit', async (e) => {
  e.preventDefault()
  const i = Number(rowInput.value) - 1
  await list.scrollTo(i, { align: ${q(c.align)}${c.smooth ? ', smooth: true' : ''} })   // ${c.align === 'auto' ? 'only scrolls when the row is out of view' : c.align === 'start' ? 'the row lands at the top' : c.align === 'center' ? 'the row lands in the middle' : 'the row lands at the bottom'}${c.smooth ? ', gliding there' : ''}
  list.select(i, { scroll: false })     // pick it: the highlight slides onto it
})`,
          `<form id="jumpForm">
  <label>${esc(T.row)} <input id="rowInput" class="gk-input" type="number" min="1" max="5000" value="2500"></label>
  <button class="gk-btn gk-btn--primary">${esc(T.go)}</button>
</form>
<div id="bookings"></div>`);
        },
      },
    ],
    api: [
      ["virtualList(el, { items, rowHeight, estimate, height, overscan, render, key, selectable, value, label, words, onSelect, onRange })", "<code>items</code> is an array, or a number (then <code>render</code> gets the index). <code>rowHeight</code> is px for every row, or <code>'auto'</code>: rows are measured the first time they show (<code>estimate</code> is the guess until then). Leave out <code>height</code> and the list fills <code>el</code>. <code>render(item, index)</code> returns HTML or a Node."],
      ['list.update(items)', 'New items (after a search, a sort, new data). The row at the top of the view stays put if it is still there, matched by <code>key</code>; so do the picked row and measured heights.'],
      ["list.scrollTo(index, { align, smooth }) → Promise", "<code>align: 'auto' | 'start' | 'center' | 'end'</code> — <code>'auto'</code> only scrolls when the row is out of view. <code>smooth</code> glides there. The promise resolves <code>true</code> when it arrives, <code>false</code> if a wheel or touch stopped it."],
      ['list.select(index, { scroll }) · list.selected · list.active', 'Pick a row from code (selectable). <code>selected</code> is the picked row’s index (-1 when none), <code>active</code> the row with the highlight.'],
      ['list.range → { start, end, rendered, count } · list.count · list.item(i) · list.refresh() · list.destroy()', '<code>start</code> / <code>end</code> are the first and last rows in view, <code>rendered</code> the rows in the page. <code>refresh()</code> draws the visible rows again (after you change an item in place).'],
      ['words: { label, empty, count } · --gk-vl-h · --gk-vl-row', '<code>count(n)</code> is announced when <code>update</code> changes the number of rows. <code>--gk-vl-h</code> and <code>--gk-vl-row</code> are the viewport and row heights.'],
    ],
    notes: '<p>The rows carry <code>aria-setsize</code> and <code>aria-posinset</code>, so screen readers say “row 2,500 of 5,000” even though only a few rows exist. A plain list is a focusable <code>list</code> you can scroll with the keyboard. With <code>selectable</code> it is a <code>listbox</code>: focus stays on the list and <code>aria-activedescendant</code> points at the active <code>option</code>; ↑ ↓ PageUp PageDown Home End move it and keep it in view, Enter or Space picks it (<code>aria-selected</code>). Row elements are reused, so keep state in your items, not in the row elements. With reduced motion rows appear at once, <code>scrollTo</code> jumps and the highlight moves without sliding.</p>',
  },
  /* ======================================================================= data › timeline */
  timeline: {
    title: 'Booking timeline',
    lead: 'Rows of things people book (bikes, rooms, staff) against days. <b>Drag a booking</b> to another day or bike, <b>stretch it</b> from either end, and it snaps to whole days. A dashed outline shows where it will land and turns red on a clash, which springs the bar back. Every change can be undone. On a phone, hold a bar for a moment to pick it up.',
    examples: [
      {
        title: 'Bike calendar',
        desc: 'Drag a future booking to another day or bike. A bike that is already out can only be made longer (drag its right end). Click a bar for its actions, click an empty day to add a booking. Arrow keys move a focused bar, Shift + arrows change its length.',
        stage: { height: 620, center: false, pad: true },
        controls: [
          { type: 'seg', key: 'lang', label: 'Language', options: [['th', 'ไทย'], ['en', 'English']], value: 'th' },
          { type: 'seg', key: 'days', label: 'Days shown', options: [['7', '7'], ['14', '14']], value: '14' },
          { type: 'range', key: 'w', label: 'Day width', min: 40, max: 72, step: 2, value: 56, unit: ' px' },
          { type: 'switch', key: 'edit', label: 'Drag to change', value: true },
          { type: 'switch', key: 'now', label: '“Now” line', value: true },
          { type: 'switch', key: 'rm', label: 'Reduced motion', value: false },
          { type: 'button', key: 'prev', label: '‹ 7 days', run: (stage) => stage.querySelector('.cp-tl').__tl?.go(-7) },
          { type: 'button', key: 'today', label: 'Today', icon: 'calendar', run: (stage) => stage.querySelector('.cp-tl').__tl?.today() },
          { type: 'button', key: 'next', label: '7 days ›', run: (stage) => stage.querySelector('.cp-tl').__tl?.go(7) },
          { type: 'button', key: 'undo', label: 'Undo', icon: 'refresh', primary: true, run: (stage, c) => { const t = stage.querySelector('.cp-tl').__tl; if (t && !t.undo()) O.toast(TL_T[c.lang].nothing, { icon: 'info' }); } },
        ],
        html: (c) => `${tlLegend(c.lang)}<div class="gk-card gk-card--flush cp-tl"></div>`,
        mount: (stage, c) => {
          const T = TL_T[c.lang], box = stage.querySelector('.cp-tl');
          M.reduceMotion(c.rm ? true : null);
          const tl = C.timeline(box, {
            title: T.title, locale: T.locale, days: +c.days, dayWidth: c.w, edit: c.edit, now: c.now, from: tlDay(-2),
            rows: TL_BIKES.map(([id, plate, model]) => ({ id, label: plate, sub: model, icon: icon('bike') })),
            items: tlBookings(c.lang),
            sub: (it, n) => `${n} ${n === 1 ? T.day : T.days}`, words: T.words,
            onChange: (it, before) => O.toast(T.moved(esc(it.label)), { undo: () => tl.undo(), undoLabel: T.undo, undoneText: T.undone }),
            onClash: (it, other) => O.toast(T.clash(esc(other.label)), { warn: true }),
            onOpen: (it) => tlOpen(tl, it, T),
            onAdd: ({ row, start }) => { const added = tl.add({ id: `n${Date.now()}`, row, start, end: tlShift(start, 2), label: T.newOne, status: 'booked' }); if (added) O.toast(T.added); },
          });
          box.__tl = tl;
          return () => { tl.destroy(); M.reduceMotion(null); };
        },
        code: (c) => {
          const T = TL_T[c.lang];
          const opts = [
            `title: ${q(T.title)}`, c.lang === 'th' ? "locale: 'th-TH'" : '', +c.days !== 14 ? `days: ${c.days}` : '', c.w !== 56 ? `dayWidth: ${c.w}` : '',
            c.edit ? '' : 'edit: false', c.now ? '' : 'now: false',
          ].filter(Boolean);
          return tabsOf(`import { timeline } from '@gecko-ui-kit/components'
import { toast } from '@gecko-ui-kit/overlays'
${c.rm ? "import { reduceMotion } from '@gecko-ui-kit/motion'\n\nreduceMotion(true)   // bars jump instead of gliding\n" : ''}
const cal = timeline(document.querySelector('#bikes'), {
  ${opts.join(', ')},
  rows: bikes.map((b) => ({ id: b.id, label: b.plate, sub: b.model })),
  items: rentals.map((r) => ({
    id: r.id, row: r.assetId, label: r.customerName,
    start: r.startAt, end: r.dueAt,                       // '2026-12-04T10:00' (times are kept)
    status: r.returnedAt ? 'done' : r.pickedUp ? 'out' : 'booked',   // 'out' past its end turns red by itself
    edit: r.pickedUp ? 'end' : true,                      // a bike already out can only be extended
  })),${c.lang === 'th' ? `
  sub: (item, days) => days + ' วัน',
  words: { clash: (name) => 'ชนกับ ' + name, booking: 'การจอง' /* … */ },` : ''}${c.edit ? `
  onChange: async (item, before) => {
    await api.patch('/rentals/' + item.id, { assetId: item.row, startAt: item.start, dueAt: item.end })
    toast(item.label + ' ${c.lang === 'th' ? 'ย้ายแล้ว' : 'moved'}', { undo: () => cal.undo() })
  },
  onClash: (item, other) => toast('${c.lang === 'th' ? 'ชนกับ' : 'Clashes with'} ' + other.label, { warn: true }),
  onAdd: ({ row, start }) => openNewBooking(row, start),` : ''}
  onOpen: (item) => openRental(item.id),
})

// cal.go(7) · cal.today() · cal.undo() · cal.update(id, { status: 'done' }) · cal.add({ … }) · cal.items()`,
          `<!-- timeline() fills an empty element; a flush card gives it a frame -->
<div id="bikes" class="gk-card gk-card--flush"></div>`,
          c.w !== 56
            ? `/* dayWidth: ${c.w} sets --gk-tl-day on this timeline. To size every timeline at once: */
.gk-tl { --gk-tl-day: ${c.w}px; }
@media (max-width: 640px) { .gk-tl { --gk-tl-day: 46px; } }   /* phones: narrower days */`
            : `/* the look comes with @gecko-ui-kit/components/style.css. Tune it with: */
.gk-tl { --gk-tl-day: 56px; --gk-tl-row: 58px; --gk-tl-label: 172px; }
.gk-tl__bar.gk-is-out { --gk-tl-c: var(--gk-accent); }   /* colour of a bike that is out */`);
        },
      },
      {
        title: 'Team plan',
        desc: 'The same timeline for a project team: one row per person, one bar per task, coloured by module. Dates only, no times.',
        stage: { height: 420, center: false, pad: true },
        controls: [
          { type: 'switch', key: 'edit', label: 'Drag to change', value: true },
          { type: 'seg', key: 'days', label: 'Days shown', options: [['14', '14'], ['21', '21']], value: '14' },
          { type: 'seg', key: 'colour', label: 'Colour', options: [['module', 'By module'], ['one', 'One colour']], value: 'module' },
        ],
        html: () => '<div class="gk-card gk-card--flush cp-tl2"></div>',
        mount: (stage, c) => {
          const tl = C.timeline(stage.querySelector('.cp-tl2'), {
            title: 'Team', days: +c.days, edit: c.edit, from: tlDay(-3),
            rows: people.slice(0, 5).map((p) => ({ id: p.ini, label: p.name, sub: p.role, icon: `<b>${p.ini}</b>` })),
            items: TL_TASKS.map(([id, row, a, b, label, mod]) => ({ id, row, start: tlDay(a), end: tlDay(b), label, sub: mod, color: c.colour === 'module' ? TL_MOD[mod] : undefined })),
            sub: (it, n) => `${it.sub} · ${n}d`,
            onChange: (it) => O.toast(`${esc(it.label)} → ${it.start}`, { undo: () => tl.undo() }),
          });
          return () => tl.destroy();
        },
        code: (c) => tabsOf(`import { timeline } from '@gecko-ui-kit/components'

timeline(document.querySelector('#plan'), {
  title: 'Team'${+c.days !== 14 ? `, days: ${c.days}` : ''}${c.edit ? '' : ', edit: false'},
  rows: members.map((m) => ({ id: m.id, label: m.name, sub: m.role })),
  items: tasks.map((t) => ({
    id: t.id, row: t.assigneeId, label: t.title, start: t.startDate, end: t.dueDate,   // dates only${c.colour === 'module' ? `
    color: moduleColour[t.module],                     // any CSS colour` : ''}
  })),
  sub: (item, days) => item.module + ' · ' + days + 'd',${c.edit ? `
  onChange: (item) => api.patch('/tasks/' + item.id, { assigneeId: item.row, startDate: item.start, dueDate: item.end }),` : ''}
})`, '<div id="plan" class="gk-card gk-card--flush"></div>', c.colour === 'module' ? `/* item.color sets --gk-tl-c on that bar; the tint and border follow it */
const moduleColour = { Booking: '#5b4cf0', Payments: '#16a36a', Mobile: '#d97706', Ops: '#e0464c' }` : ''),
      },
    ],
    api: [
      ['const tl = timeline(el, options)', 'Draws the timeline into <code>el</code>. Options: <code>rows</code> <code>[{ id, label, sub, icon }]</code>, <code>items</code> <code>[{ id, row, start, end, label, status, color, edit }]</code>, <code>from</code>, <code>days</code>, <code>locale</code> (<code>th-TH</code> shows Thai dates), <code>title</code>, <code>edit</code>, <code>overlap</code>, <code>minDays</code>, <code>now</code>, <code>late</code>, <code>dayWidth</code>, <code>rowHeight</code>, <code>labelWidth</code>, <code>sub(item, days)</code>, <code>words</code>.'],
      ['start / end', '<code>\'2026-12-04\'</code> or <code>\'2026-12-04T10:00\'</code>. The end is when it comes back, so 4 → 7 is three days. Times are kept when a booking moves a whole day.'],
      ['status · edit (per item)', 'Status <code>booked</code>, <code>out</code> (in use now), <code>late</code>, <code>done</code>, <code>service</code>; <code>out</code> past its end shows as late by itself. <code>edit: \'end\'</code> = can only be made longer; <code>false</code> = locked (done bookings are locked unless you say otherwise).'],
      ['onChange(item, before) · onClash(item, other)', 'After a drag or arrow-key move, and when a move was refused because it would clash.'],
      ['onOpen(item, bar) · onAdd({ row, start })', 'A click on a bar, and a click on an empty day.'],
      ['tl.go(+7 | date) · tl.today() · tl.undo()', 'Move the days shown (the days slide), and put the last change back.'],
      ['tl.add(item) · tl.update(id, patch) · tl.remove(id) · tl.items() · tl.setItems(list)', 'Change bookings from your code; <code>update</code> glides the bar to its new place.'],
    ],
    notes: '<p>Every bar is a button: Tab reaches it, Enter opens it, the arrow keys move it and a hidden status line reads out each change. The names column and the day header stay in place while you scroll. On a phone a quick swipe scrolls the timeline; hold a bar for a moment to pick it up. With reduced motion, bars jump instead of gliding.</p>',
  },
  /* ======================================================================= data › calendar */
  calendar: {
    title: 'Calendar',
    lead: 'A month with its events: chips on each day, and a bar across the days for anything that runs longer. Changing month <b>slides the weeks</b> the way you go while the title ticks over; the chips drop in one after another and today wears a ring. With dragging on, an event <b>lifts</b>, the days it would cover light up, and it <b>lands</b> on its new day with a small squash.',
    examples: [
      {
        title: 'Team schedule',
        desc: 'Drag an event to another day (on a phone: press and hold, then drag). A day with more than fit shows “+1 more” — click it for the full list. Keyboard: arrow keys move day by day (and into the next month), Page Up / Page Down change month, Enter picks a day, and Alt + arrow keys move a focused event.',
        stage: { height: 820, pad: true, center: false },
        controls: [
          { type: 'seg', key: 'lang', label: 'Language', options: [['en', 'English'], ['th', 'ไทย']], value: 'en' },
          { type: 'seg', key: 'week', label: 'Week starts', options: [['1', 'Monday'], ['0', 'Sunday']], value: '1' },
          { type: 'seg', key: 'max', label: 'Events per day', options: [['2', '2'], ['3', '3'], ['4', '4']], value: '3' },
          { type: 'switch', key: 'drag', label: 'Drag to move', value: true },
          { type: 'switch', key: 'rm', label: 'Reduced motion', value: false },
          { type: 'button', key: 'add', label: 'Add event', icon: 'plus', run: (stage, c) => {
            const cal = stage.querySelector('.cp-cal').__cal; if (!cal) return;
            const n = (stage.__calN = (stage.__calN || 0) + 1);
            cal.addEvent({ id: `new${n}`, title: CAL_T[c.lang].newOne, start: calDay(n % 5 + 1), tone: 'teal', allDay: false, time: '10:30' });
            say(CAL_T[c.lang].added, { icon: 'calendar' });
          } },
          { type: 'button', key: 'today', label: 'Back to today', icon: 'today', run: (stage) => stage.querySelector('.cp-cal').__cal?.today() },
        ],
        html: () => '<div class="cp-cal"></div>',
        mount: (stage, c) => {
          M.reduceMotion(c.rm ? true : null);
          const T = CAL_T[c.lang], box = stage.querySelector('.cp-cal');
          const fmtDay = (d) => new Intl.DateTimeFormat(T.locale, { weekday: 'short', day: 'numeric', month: 'short' }).format(d);
          box.__cal = C.calendar(box, {
            events: calTeam(c.lang), locale: T.locale, weekStart: +c.week, maxPerDay: +c.max, draggable: c.drag,
            label: T.label, words: T.words,
            onEvent: (e) => say(`${e.title}${e.time ? ` · ${e.time}` : ''}`, { icon: 'calendar' }),
            onMove: (e, start) => { say(T.moved(e.title, fmtDay(start)), { icon: 'move' }); },
          });
          return () => { box.__cal?.destroy(); M.reduceMotion(null); };
        },
        code: (c) => {
          const th = c.lang === 'th';
          const opts = [
            'events,',
            th ? "locale: 'th',                      // Thai month and day names, Buddhist year" : "locale: 'en-GB',",
            c.week === '0' ? 'weekStart: 0,                       // weeks start on Sunday' : 'weekStart: 1,                       // weeks start on Monday',
            c.max !== '3' ? `maxPerDay: ${c.max},                       // a busier day shows ${c.max} and “+2 more”` : '',
            c.drag ? 'draggable: true,                    // touch: press and hold, then drag' : '',
            `label: '${CAL_T[c.lang].label}',`,
            th ? `words: {
    prev: 'เดือนก่อน', next: 'เดือนถัดไป', today: 'วันนี้', todayMark: 'วันนี้', close: 'ปิด',
    count: (n) => (n ? n + ' รายการ' : 'ไม่มีนัด'),
    more: (n) => 'อีก ' + n + ' รายการ',
    moreLabel: (n, day) => 'ดูอีก ' + n + ' รายการของ' + day,
    moveHint: 'กด Alt + ลูกศร เพื่อย้ายไปวันอื่น',
    moved: (title, day) => 'ย้าย ' + title + ' ไป' + day + 'แล้ว',
  },` : '',
            'onEvent: (event) => openDetails(event.id),',
            c.drag ? 'onMove: (event, start, end) => save(event.id, start, end),   // return false to put it back' : '',
          ].filter(Boolean);
          return tabsOf(`import { calendar } from '@gecko-ui-kit/components'
${c.rm ? "import { reduceMotion } from '@gecko-ui-kit/motion'\n\nreduceMotion(true)   // months swap at once, events land without the bounce\n" : ''}
const events = [
  { id: 'e3', title: '${th ? 'ดีไซน์สปรินต์' : 'Design sprint'}', start: '2026-12-01', end: '2026-12-03', tone: 'teal' },   // a bar across 3 days
  { id: 'e5', title: '${th ? 'ประชุมเช้า' : 'Stand-up'}', start: '2026-12-07', allDay: false, time: '10:00' },          // a dot and the time
  { id: 'e9', title: '${th ? 'ลาพักร้อน: มะลิ' : 'Leave: Mali'}', start: new Date(2026, 11, 9), end: new Date(2026, 11, 13), tone: 'warn' },
]
const team = calendar(document.querySelector('#team'), {
  ${opts.join('\n  ')}
})
// team.next() · team.prev() · team.today() · team.go('2027-01-01')
// team.addEvent({ id, title, start }) · team.removeEvent(id) · team.setEvents(list) · team.events`,
          '<div id="team"></div>',
          `#team { max-width: 900px; }
#team .gk-cal { --gk-cal-lane: 23px; --gk-cal-head: 32px; }   /* height of each event row, room for the date */`);
        },
      },
      {
        title: 'Bookings for a day',
        desc: 'A small calendar for two studios: each booking is a thin bar under its date. Click a day (or move with the arrow keys and press Enter) and its bookings are listed below.',
        stage: { height: 640, pad: true, center: false },
        controls: [
          { type: 'seg', key: 'size', label: 'Size', options: [['sm', 'Small'], ['md', 'Regular']], value: 'sm' },
          { type: 'seg', key: 'max', label: 'Bars per day', options: [['3', '3'], ['4', '4']], value: '3' },
          { type: 'switch', key: 'rm', label: 'Reduced motion', value: false },
        ],
        html: (c) => `<div class="cp-cal-book${c.size === 'sm' ? '' : ' gk-is-wide'}"><div class="cp-cal-book__cal"></div><div class="cp-cal-list" aria-live="polite"></div></div>`,
        mount: (stage, c) => {
          M.reduceMotion(c.rm ? true : null);
          const box = stage.querySelector('.cp-cal-book__cal'), list = stage.querySelector('.cp-cal-list');
          const cal = C.calendar(box, {
            events: calBookings(), locale: 'en-GB', size: c.size === 'sm' ? 'sm' : '', maxPerDay: +c.max, value: new Date(), label: 'Studio bookings',
            onDay: (date, events) => calBookList(list, date, events),
          });
          const today = new Date(); today.setHours(0, 0, 0, 0);
          calBookList(list, today, cal.events.filter((e) => e.start === calDay(0)).sort((x, y) => (x.time || '').localeCompare(y.time || '')));
          return () => { cal.destroy(); M.reduceMotion(null); };
        },
        code: (c) => tabsOf(`import { calendar } from '@gecko-ui-kit/components'
${c.rm ? "import { reduceMotion } from '@gecko-ui-kit/motion'\n\nreduceMotion(true)\n" : ''}
const studio = calendar(document.querySelector('#studio'), {
  events: bookings,              // [{ id, title, start: '2026-12-04', allDay: false, time: '09:00', tone: 'teal' }, …]
  locale: 'en-GB',${c.size === 'sm' ? "\n  size: 'sm',                    // short days with thin bars (also when the calendar is narrow)" : ''}${c.max !== '3' ? `\n  maxPerDay: ${c.max},` : ''}
  value: new Date(),             // today starts picked
  label: 'Studio bookings',
  onDay: (date, events) => {     // a click, or Enter on a focused day
    list.innerHTML = events.length
      ? events.map((e) => \`<li><time>\${e.time}</time> \${e.title}</li>\`).join('')
      : '<li>Free all day</li>'
  },
})`,
        '<div id="studio"></div>\n<ul id="list" aria-live="polite"></ul>',
        `#studio { max-width: ${c.size === 'sm' ? '360px' : '640px'}; }`),
      },
    ],
    api: [
      ['calendar(el, { month, events, weekStart, locale, today, maxPerDay, selectable, draggable, size, value, label, words, onMonth, onDay, onEvent, onMove })', "An event is <code>{ id, title, start, end, tone, allDay, time }</code>; <code>start</code> / <code>end</code> are Dates or <code>'YYYY-MM-DD'</code> (<code>end</code> is the last day, included). <code>tone</code>: <code>accent good warn bad indigo teal rose amber violet green slate sky</code> or any CSS colour. <code>allDay: false</code> draws a dot and the time instead of a filled chip. <code>size: 'sm'</code> gives short days with thin bars — the calendar does this on its own when it is narrower than 520px."],
      ['onMonth(date) · onDay(date, events) · onEvent(event) · onMove(event, newStart, newEnd)', '<code>onDay</code> runs on a click or Enter on a day, with the events on it. <code>onMove</code> runs after a drag or Alt + arrow move; return <code>false</code> to put the event back. Dates come back as local <code>Date</code>s at midnight.'],
      ['cal.month · cal.value · cal.events', 'The first day of the month on show, the picked day, and the events as they are now (a moved event keeps the shape of its dates: a string stays a string, a Date keeps its time).'],
      ['cal.go(date) · cal.next() · cal.prev() · cal.today() · cal.select(date)', 'Change month (the weeks slide the way you go) or pick a day from code. <code>select(null)</code> clears.'],
      ['cal.setEvents(events) · cal.addEvent(event) · cal.removeEvent(id) · cal.destroy()', 'New events pop in; removed ones shrink away.'],
      ['--gk-cal-lane · --gk-cal-head · --gk-cal-more', 'Height of each event row (23px), of the space for the date (32px) and of the “+2 more” row (20px).'],
    ],
    notes: '<p>The month is an ARIA <code>grid</code>: weeks are rows, days are <code>gridcell</code>s with a date button (only one day is in the Tab order, and Tab goes on into that day’s events). ← → ↑ ↓ move a day or a week and cross into the next or last month, Home / End go to the start or end of the week, Page Up / Page Down a month (with Shift a year), Enter picks the day. Events are buttons; with <code>draggable</code>, Alt + arrow keys move the focused one. “+2 more” opens a small dialog with every event of that day; Esc closes it. With reduced motion months swap at once and events land without the bounce.</p>',
  },
  /* ======================================================================= data › heatmap */
  heatmap: {
    title: 'Heatmap',
    lead: 'Busy days at a glance: one square per day, weeks across and weekdays down, the darker the busier. When it scrolls into view the squares <b>grow in week by week</b>; a small card <b>glides</b> from square to square as you hover or use the arrow keys, and new numbers <b>re-shade in a ripple</b> that spreads out from the day you are on.',
    examples: [
      {
        title: 'Bookings per day',
        desc: 'Hover a square, or Tab in and use the arrow keys: ↑ ↓ a day, ← → a week, Page Up / Page Down a month. Click or press Enter to pick a day. “New data” re-shades every square from the focused (or picked) day outwards.',
        stage: { height: 330, pad: true, center: false },
        controls: [
          { type: 'seg', key: 'lang', label: 'Language', options: [['en', 'English'], ['th', 'ไทย']], value: 'en' },
          { type: 'seg', key: 'weeks', label: 'Weeks', options: [['12', '12'], ['26', '26'], ['52', '52']], value: '26' },
          { type: 'seg', key: 'week', label: 'Week starts', options: [['1', 'Monday'], ['0', 'Sunday']], value: '1' },
          { type: 'switch', key: 'rm', label: 'Reduced motion', value: false },
          { type: 'button', key: 'new', label: 'New data', icon: 'refresh', primary: true, run: (stage) => stage.__hmNew?.() },
        ],
        html: (c) => {
          const T = HMAP_T[c.lang];
          return `<div class="cp-heatmap"><div class="cp-heatmap__head"><b>${esc(T.title)}</b><small>${esc(T.sub(c.weeks))}</small></div>`
            + `<div class="cp-heatmap__map"></div><p class="cp-heatmap__out" aria-live="polite">${esc(T.hint)}</p></div>`;
        },
        mount: (stage, c) => {
          M.reduceMotion(c.rm ? true : null);
          const T = HMAP_T[c.lang], out = stage.querySelector('.cp-heatmap__out');
          const nf = new Intl.NumberFormat(T.locale), day = new Intl.DateTimeFormat(T.locale, T.fmtDay);
          let seed = 7;
          const hm = C.heatmap(stage.querySelector('.cp-heatmap__map'), {
            data: hmapBookings(seed), weeks: +c.weeks, weekStart: +c.week, locale: T.locale, words: T.words,
            onSelect: (d) => { out.textContent = T.picked(day.format(d.date), T.words.count(d.value, d.value == null ? '' : nf.format(d.value))); M.flash(out); },
          });
          stage.__hmNew = () => { seed = (seed * 31 + 11) % 997 || 5; hm.set(hmapBookings(seed)); };
          return () => { hm.destroy(); delete stage.__hmNew; M.reduceMotion(null); };
        },
        code: (c) => {
          const th = c.lang === 'th';
          const words = th ? `words: {
    label: 'การจองรายวัน', less: 'น้อย', more: 'มาก',
    keys: 'ลูกศรเลื่อนทีละวันหรือทีละสัปดาห์ Page Up / Page Down ทีละเดือน กด Enter เพื่อเลือกวัน',
    count: (v, text) => (v == null ? 'ไม่มีข้อมูล' : text + ' การจอง'),
    summary: (label, from, to, total, best) => label + ' ' + from + ' ถึง ' + to + ' รวม ' + total,
    selected: (day) => 'เลือก' + day + 'แล้ว',
  },` : `words: {
    label: 'Bookings per day',
    count: (v, text) => (v == null ? 'No data' : text + (v === 1 ? ' booking' : ' bookings')),   // “14 bookings”
  },`;
          return tabsOf(`import { heatmap } from '@gecko-ui-kit/components'
${c.rm ? "import { reduceMotion } from '@gecko-ui-kit/motion'\n\nreduceMotion(true)   // squares show at once, new data re-shades without the ripple\n" : ''}
const bookings = [
  { date: '${hmapDay(-2)}', value: 14 },
  { date: '${hmapDay(-1)}', value: 9 },
  { date: '${hmapDay(0)}', value: 21 },
  // … one entry per day (a missing day counts as 0, value: null = no data)
]
const busy = heatmap(document.querySelector('#busy'), {
  data: bookings,
  weeks: ${c.weeks},                          // columns, ending with this week${c.weeks === '52' ? ' (scrolls sideways on a phone)' : ''}
  weekStart: ${c.week},                       // ${c.week === '1' ? 'Monday' : 'Sunday'} is the top row
  locale: '${HMAP_T[c.lang].locale}',${th ? '                 // Thai day and month names' : ''}
  ${words}
  onSelect: (day) => showDay(day.date, day.value),   // { date, value, level }
})
// busy.set(newBookings)   → every square re-shades in a ripple
// busy.select('${hmapDay(0)}') · busy.value · busy.destroy()`,
          `<h3>${HMAP_T[c.lang].title}</h3>\n<div id="busy"></div>`);
        },
      },
      {
        title: 'Shop orders: a function, a tone and fixed levels',
        desc: '<code>data</code> can be a function that gets each day on show. Return <code>null</code> for “no data” (here: the shop is closed on Mondays) — those squares are drawn as outlines. Fixed <code>levels</code> keep the same shade for the same number whatever the busiest day is.',
        stage: { height: 300, pad: true, center: false },
        controls: [
          { type: 'seg', key: 'tone', label: 'Tone', options: [['accent', 'Accent'], ['teal', 'Teal'], ['good', 'Good'], ['rose', 'Rose']], value: 'teal' },
          { type: 'seg', key: 'levels', label: 'Levels', options: [['auto', '4 (auto)'], ['fixed', '[1, 10, 20, 30]']], value: 'auto' },
          { type: 'seg', key: 'show', label: 'Show', options: [['orders', 'Orders'], ['baht', 'Sales (฿)']], value: 'orders' },
          { type: 'switch', key: 'closed', label: 'Closed on Mondays', value: true },
          { type: 'button', key: 'shuffle', label: 'Shuffle', icon: 'refresh', run: (stage) => stage.__hmShuffle?.() },
        ],
        html: () => '<div class="cp-heatmap gk-is-narrow"><div class="cp-heatmap__head"><b>Shop orders</b><small>Last 16 weeks</small></div><div class="cp-heatmap__map"></div></div>',
        mount: (stage, c) => {
          let seed = 3;
          const opts = (s) => ({ data: hmapOrders(s, c.closed), weeks: 16, tone: c.tone, locale: 'en-GB',
            levels: c.levels === 'fixed' ? [1, 10, 20, 30] : 4,
            format: c.show === 'baht' ? hmapBaht : undefined,
            words: { label: c.show === 'baht' ? 'Sales per day' : 'Orders per day', count: (v, t) => (v == null ? 'Closed' : c.show === 'baht' ? t : `${t} ${v === 1 ? 'order' : 'orders'}`) } });
          const hm = C.heatmap(stage.querySelector('.cp-heatmap__map'), opts(seed));
          stage.__hmShuffle = () => { seed += 1; hm.set(hmapOrders(seed, c.closed)); };
          return () => { hm.destroy(); delete stage.__hmShuffle; };
        },
        code: (c) => tabsOf(`import { heatmap } from '@gecko-ui-kit/components'

// asked once for every day on show
const orders = (date) => ${c.closed ? '(date.getDay() === 1 ? null : countOrders(date))   // closed on Mondays → no data' : 'countOrders(date)'}

heatmap(document.querySelector('#orders'), {
  data: orders,
  weeks: 16,
  tone: '${c.tone}',${c.tone === 'accent' ? '                     // the default' : ''}
  ${c.levels === 'fixed' ? 'levels: [1, 10, 20, 30],           // shade 1 from 1, 2 from 10, 3 from 20, 4 from 30' : 'levels: 4,                         // split up to the busiest day'}${c.show === 'baht' ? "\n  format: (v) => '฿' + (v * 180).toLocaleString('en-US'),   // about ฿180 an order" : ''}
  locale: 'en-GB',
  words: {
    label: '${c.show === 'baht' ? 'Sales per day' : 'Orders per day'}',
    count: (v, text) => (v == null ? 'Closed' : ${c.show === 'baht' ? 'text' : "text + (v === 1 ? ' order' : ' orders')"}),
  },
})`,
        '<div id="orders"></div>',
        `#orders .gk-hmap { --gk-hm-max: 18px; }   /* bigger squares (default 16px) */${c.tone === 'rose' ? '\n/* any CSS colour works too: tone: \'#e25577\' */' : ''}`),
      },
    ],
    api: [
      ['heatmap(el, { data, end, weeks, weekStart, levels, tone, format, locale, words, onSelect })', "<code>data</code> is a list of <code>{ date, value }</code> (a Date or <code>'YYYY-MM-DD'</code>; a missing day counts as 0, two entries on one day add up, <code>value: null</code> means no data) or a function <code>(date) =&gt; number | null</code>. <code>end</code> is the last day (default today); <code>weeks</code> columns lead up to it (default 26). <code>weekStart</code>: 1 = Monday on top (default), 0 = Sunday. <code>levels</code>: how many shades (default 4, split up to the busiest day) or thresholds like <code>[1, 10, 20, 30]</code>. <code>tone</code>: <code>accent good warn bad indigo teal rose amber violet green slate sky</code> or any CSS colour."],
      ['words: { label, keys, less, more, count, tip, cell, range, summary, selected }', "<code>count(value, text)</code> turns a number into “14 bookings” (text is the formatted number); <code>tip(day, count)</code> is the hover card, <code>cell(day, count)</code> what a screen reader reads for a square, <code>summary(label, from, to, total, best)</code> the description of the whole grid, <code>range(lo, hi)</code> the hover text on the key squares."],
      ['onSelect(day) · hm.select(date) · hm.value', 'A click, Enter or Space picks a day and calls <code>onSelect({ date, value, level })</code>. <code>select(date)</code> picks from code without calling it; <code>select(null)</code> clears. <code>value</code> is the picked day as a Date.'],
      ['hm.set(data) · hm.destroy()', 'New numbers re-shade every square in a ripple from the focused (or picked, or last) day; squares that changed level pop.'],
      ['--gk-hm-c · --gk-hm-max · --gk-hm-min · --gk-hm-gap · --gk-hm-lab · --gk-hm-empty', 'Colour, the largest (16px) and smallest (9px) square, the space between (3px), the width of the weekday names (30px) and the colour of an empty day. Squares shrink to fit the width; below <code>--gk-hm-min</code> the weeks scroll sideways (the latest week starts in view).'],
    ],
    notes: '<p>The squares are an ARIA <code>grid</code>: weekdays are rows, each day a <code>gridcell</code> with its full date and count as its label, and only one day is in the Tab order. ↑ ↓ move a day, ← → a week, Home / End go to the start or end of that week, Ctrl + Home / End to the first or last day, Page Up / Page Down a month; Enter or Space picks the day and a polite status says so. The grid is described by a summary (dates, total, busiest day). The intro waits until the heatmap scrolls into view. With reduced motion the squares are there at once and new data re-shades without the ripple.</p>',
  },
  /* ======================================================================= data › swipe */
  swipe: {
    title: 'Swipe actions',
    lead: 'Slide a row sideways to show the buttons behind it. They fan out from under each other as the row moves, and each icon grows as it comes into view. Let go past half way and the row stays open. <b>Pull further</b> and the edge button stretches over the whole row: let go there and it runs straight away. An action can remove the row, and the row can be put back. Up-and-down scrolling still works; only a sideways move picks up a row.',
    examples: [
      {
        title: 'Inbox',
        desc: 'Pull a message left to flag or delete it, right to mark it read. A long pull left deletes it (with Undo). With the keyboard: focus a row, then ← or →; Escape shuts it.',
        stage: { height: 560, center: false, pad: true },
        controls: [
          { type: 'seg', key: 'sides', label: 'Sides', options: [['both', 'Both'], ['end', 'Left pull only']], value: 'both' },
          { type: 'switch', key: 'full', label: 'Long swipe runs the edge action', value: true },
          { type: 'seg', key: 'look', label: 'Buttons show', options: [['both', 'Icon + label'], ['icons', 'Icons'], ['labels', 'Labels']], value: 'both' },
          { type: 'range', key: 'w', label: 'Button width', min: 60, max: 96, step: 2, value: 76, unit: ' px' },
          { type: 'switch', key: 'single', label: 'One open at a time', value: true },
          { type: 'switch', key: 'rm', label: 'Reduced motion', value: false },
          { type: 'button', key: 'peek', label: 'Show the hint', icon: 'sparkle', run: (stage) => stage.querySelector('.cp-sw-list').__swp?.peek() },
          { type: 'button', key: 'reset', label: 'Reset list', icon: 'refresh', primary: true, run: (stage) => stage.querySelector('.cp-sw-list').__reset?.() },
        ],
        html: (c) => `<div class="gk-card gk-card--flush cp-sw-list"${c.w !== 76 ? ` style="--gk-swp-w:${c.w}px"` : ''}>${SW_MAIL.map((m) => C.swipeItem({
          id: m[0], look: c.look, body: swMailRow(m),
          start: c.sides === 'both' ? [{ id: 'read', label: m[5] ? 'Read' : 'Unread', icon: 'mail', tone: 'accent' }] : [],
          end: [{ id: 'delete', label: 'Delete', icon: 'trash', tone: 'bad', remove: true }, { id: 'flag', label: 'Flag', icon: 'flag', tone: 'warn' }],
        })).join('')}</div>`,
        mount: (stage, c) => {
          const list = stage.querySelector('.cp-sw-list');
          M.reduceMotion(c.rm ? true : null);
          const sw = C.swipeActions(list, {
            full: c.full, single: c.single,
            onAction: (id, ctx) => {
              const box = ctx.row.querySelector('.cp-sw-mail');
              if (id === 'read') { const unread = box.classList.toggle('gk-is-unread'); ctx.row.querySelector('[data-act="read"] .gk-swp__lb').textContent = unread ? 'Read' : 'Unread'; }
              if (id === 'flag') box.classList.toggle('gk-is-flagged');
              if (id === 'delete') O.toast('Message deleted', { undo: () => ctx.undo() });
            },
          });
          const t = setTimeout(() => sw.peek(), 700);
          const fresh = list.innerHTML;
          list.__reset = () => { sw.close(); list.innerHTML = fresh; if (!M.RM()) M.g.from(list.children, { opacity: 0, y: 10, duration: 0.35, stagger: 0.04, ease: 'power2.out', clearProps: 'all' }); };
          return () => { clearTimeout(t); sw.destroy(); M.reduceMotion(null); };
        },
        code: (c) => {
          const opts = [c.full ? '' : 'full: false', c.single ? '' : 'single: false'].filter(Boolean);
          return tabsOf(`import { swipeItem, swipeActions } from '@gecko-ui-kit/components'
import { toast } from '@gecko-ui-kit/overlays'
${c.rm ? "import { reduceMotion } from '@gecko-ui-kit/motion'\n\nreduceMotion(true)   // rows jump open and shut instead of gliding\n" : ''}
const list = document.querySelector('#inbox')
list.innerHTML = messages.map((m) => swipeItem({
  id: m.id,${c.look !== 'both' ? `\n  look: '${c.look}',` : ''}
  body: renderMessage(m),                       // your own row HTML
  ${c.sides === 'both' ? `start: [{ id: 'read', label: 'Read', icon: 'mail', tone: 'accent' }],   // pull right
  ` : ''}end: [                                        // pull left; the first one sits at the edge
    { id: 'delete', label: 'Delete', icon: 'trash', tone: 'bad', remove: true },
    { id: 'flag', label: 'Flag', icon: 'flag', tone: 'warn' },
  ],
})).join('')

const sw = swipeActions(list, {${opts.length ? `\n  ${opts.join(', ')},` : ''}
  onAction: (action, ctx) => {                  // ctx: { row, id, action, undo }
    if (action === 'delete') {
      api.delete(ctx.id)
      toast('Message deleted', { undo: () => { api.restore(ctx.id); ctx.undo() } })
    }
    if (action === 'flag') api.flag(ctx.id)
    // return false to keep a row that has remove: true
  },
})
sw.peek()   // a small nudge the first time, so people know rows can be swiped`,
          `<div id="inbox" class="gk-card gk-card--flush"></div>

<!-- each row swipeItem() makes: -->
<div class="gk-swp${c.look !== 'both' ? ` gk-swp--${c.look}` : ''}" data-id="m1">
  <div class="gk-swp__main" tabindex="0">…your row…</div>
  <div class="gk-swp__acts gk-swp__acts--start">…</div>
  <div class="gk-swp__acts gk-swp__acts--end">…</div>
</div>`,
          c.w !== 76 ? `/* every button ${c.w}px wide (set it on the list or any parent) */
#inbox { --gk-swp-w: ${c.w}px; }` : `/* the defaults; change them on the list or any parent */
#inbox { --gk-swp-w: 76px; --gk-swp-bg: var(--gk-card); }`);
        },
      },
      {
        title: 'Phone task list',
        desc: 'Pull right to tick a task done (pull it again to undo), left to put it off or delete it. Rows that are not removed spring back by themselves.',
        stage: { height: 520, center: true, pad: true },
        controls: [
          { type: 'seg', key: 'lang', label: 'Language', options: [['th', 'ไทย'], ['en', 'English']], value: 'th' },
          { type: 'switch', key: 'full', label: 'Long swipe runs the edge action', value: true },
          { type: 'seg', key: 'look', label: 'Buttons show', options: [['icons', 'Icons'], ['both', 'Icon + label']], value: 'icons' },
        ],
        html: (c) => { const T = SW_T[c.lang]; return `<div class="cp-sw-phone"><div class="cp-sw-phone__head"><b>${esc(T.title)}</b><small>${SW_TASKS[c.lang].length}</small></div><div class="cp-sw-tasks">${SW_TASKS[c.lang].map(([id, text, when]) => C.swipeItem({
          id, look: c.look, label: text,
          body: `<div class="cp-sw-task"><span class="cp-sw-task__tick">${icon('check')}</span><span><b>${esc(text)}</b><small>${icon('clock')}${esc(when)}</small></span></div>`,
          start: [{ id: 'done', label: T.done, icon: 'check', tone: 'good' }],
          end: [{ id: 'delete', label: T.del, icon: 'trash', tone: 'bad', remove: true }, { id: 'later', label: T.later, icon: 'clock', tone: 'neutral' }],
        })).join('')}</div></div>`; },
        mount: (stage, c) => {
          const T = SW_T[c.lang], list = stage.querySelector('.cp-sw-tasks');
          const sw = C.swipeActions(list, {
            full: c.full,
            onAction: (id, ctx) => {
              const task = ctx.row.querySelector('.cp-sw-task');
              if (id === 'done') {
                const on = task.classList.toggle('gk-is-done');
                ctx.row.querySelector('[data-act="done"] .gk-swp__lb').textContent = on ? T.undo : T.done;
                if (on && !M.RM()) M.g.fromTo(task.querySelector('.cp-sw-task__tick'), { scale: 0.4 }, { scale: 1, duration: 0.5, ease: 'back.out(3)', delay: 0.2, clearProps: 'transform' });
              }
              if (id === 'later') O.toast(T.snoozed, { icon: 'clock' });
              if (id === 'delete') O.toast(T.deleted, { undo: () => ctx.undo(), undoLabel: T.undoBtn, undoneText: T.undone });
            },
          });
          return () => sw.destroy();
        },
        code: (c) => {
          const T = SW_T[c.lang];
          return tabsOf(`import { swipeItem, swipeActions } from '@gecko-ui-kit/components'

list.innerHTML = tasks.map((t) => swipeItem({
  id: t.id, label: t.title,${c.look !== 'both' ? ` look: '${c.look}',          // labels stay for screen readers` : ''}
  body: renderTask(t),
  start: [{ id: 'done', label: ${q(T.done)}, icon: 'check', tone: 'good' }],
  end: [
    { id: 'delete', label: ${q(T.del)}, icon: 'trash', tone: 'bad', remove: true },
    { id: 'later', label: ${q(T.later)}, icon: 'clock' },          // tone 'neutral' by default
  ],
})).join('')

swipeActions(list, {${c.full ? '' : '\n  full: false,                                  // only open; never run on a long pull'}
  onAction: (action, ctx) => {
    if (action === 'done') markDone(ctx.id)       // not removed: the row springs back
    if (action === 'later') snooze(ctx.id)
    if (action === 'delete') remove(ctx.id)       // remove: true slides it off; ctx.undo() brings it back
  },
})`,
          `<div class="tasks">…rows from swipeItem()…</div>`,
          `/* icons only on a phone, a little narrower */
.tasks { --gk-swp-w: 68px; }`);
        },
      },
    ],
    api: [
      ['swipeItem({ body, start, end, id, look, label })', 'HTML for one row. <code>start</code> shows when the row is pulled right, <code>end</code> when it is pulled left. List actions from the screen edge inward: the first sits at the edge and is the one a long swipe runs.'],
      ['action: { id, label, icon, tone, remove }', '<code>tone</code>: good · bad · warn · accent · neutral. <code>remove: true</code> slides the row off and closes the gap.'],
      ['swipeActions(list, { full, fullAt, single, haptic, onAction, onOpen, onClose })', 'Wires every row inside <code>list</code> (rows added later too). <code>fullAt</code>: how far a long swipe must go (0.55 of the row). <code>haptic</code>: a tiny buzz on phones that support it.'],
      ['onAction(id, ctx) · ctx.undo()', '<code>ctx</code> = { row, id, action, undo }. Return <code>false</code> to keep a row that would be removed. <code>ctx.undo()</code> slides a removed row back in.'],
      ['sw.open(row, side) · sw.close(row?) · sw.peek(row?, side) · sw.openRow', 'Open or shut from code. <code>peek</code> nudges a row so people learn it can be swiped. A row can be an element, its <code>data-id</code> or a selector.'],
      ['--gk-swp-w · --gk-swp-bg', 'Button width (76px) and row colour, on the list or any parent.'],
    ],
    notes: '<p>Every action is a real button. With the keyboard, focus a row and press ← or → to open it; the buttons join the Tab order, and Escape shuts the row again. Screen readers can reach the buttons without swiping. Rows use <code>touch-action: pan-y</code>, so the page still scrolls up and down. With reduced motion, rows open and shut without gliding.</p>',
  },
  /* ======================================================================= data › kanban */
  kanban: {
    title: 'Kanban board',
    lead: 'Columns of cards you drag from one column to another, or up and down. A picked-up card lifts off the board and <b>hangs from where you hold it</b>, swinging a little as you move. A dashed gap opens where it will land and the other cards slide aside. Columns can have a limit. On a phone, hold a card for a moment to pick it up; a plain swipe still scrolls the board.',
    examples: [
      {
        title: 'Team board',
        desc: 'Drag cards between columns. “In progress” has a limit. With the keyboard: focus a card, Space picks it up, the arrows move it, Space drops it, Escape puts it back.',
        stage: { height: 560, center: false, pad: true },
        controls: [
          { type: 'range', key: 'limit', label: '“In progress” limit', min: 0, max: 5, step: 1, value: 3 },
          { type: 'switch', key: 'strict', label: 'Full columns refuse cards', value: false },
          { type: 'switch', key: 'rule', label: 'Done only from Review', value: false },
          { type: 'switch', key: 'add', label: '“Add card” buttons', value: true },
          { type: 'range', key: 'col', label: 'Column width', min: 220, max: 320, step: 10, value: 260, unit: ' px' },
          { type: 'switch', key: 'rm', label: 'Reduced motion', value: false },
          { type: 'button', key: 'move', label: 'Move a card from code', icon: 'move', run: (stage) => { const kb = stage.querySelector('.cp-kb').__kb; const c = kb?.cards().find((x) => x.column === 'todo'); if (c) kb.move(c.id, 'doing', 0); } },
          { type: 'button', key: 'reset', label: 'Reset board', icon: 'refresh', primary: true, run: (stage) => stage.querySelector('.cp-kb').__reset?.() },
        ],
        html: (c) => `<div class="cp-kb"${c.col !== 260 ? ` style="--gk-kb-col:${c.col}px"` : ''}></div>`,
        mount: (stage, c) => {
          const box = stage.querySelector('.cp-kb');
          M.reduceMotion(c.rm ? true : null);
          const cards = () => KB_CARDS.map(([id, column, title, module, who, due]) => ({ id, column, title, module, who, due, color: { Mobile: '#5b4cf0', Payments: '#16a36a', Ops: '#d97706' }[module] }));
          let n = 0;
          const kb = C.kanban(box, {
            columns: KB_COLS.map(([id, title, color]) => ({ id, title, color, limit: id === 'doing' && c.limit ? c.limit : undefined })),
            cards: cards(), render: kbCard, strictLimit: c.strict,
            canDrop: c.rule ? (card, to) => to !== 'done' || card.column === 'review' || card.column === 'done' : undefined,
            onMove: (card, m) => { if (m.from !== m.to) O.toast(`“${esc(card.title)}” → ${esc(KB_COLS.find((x) => x[0] === m.to)[1])}`, { undo: () => kb.move(card.id, m.from, m.fromIndex) }); },
            onOpen: (card) => O.toast(`Open “${esc(card.title)}”`, { icon: 'eye' }),
            onAdd: c.add ? (col) => kb.add({ id: `new${++n}`, column: col, title: `New task ${n}`, module: 'Ops', who: n, due: 7, color: '#d97706' }, 0) : undefined,
          });
          box.__kb = kb; box.__reset = () => kb.setCards(cards());
          return () => { kb.destroy(); M.reduceMotion(null); };
        },
        code: (c) => tabsOf(`import { kanban } from '@gecko-ui-kit/components'
import { toast } from '@gecko-ui-kit/overlays'
${c.rm ? "import { reduceMotion } from '@gecko-ui-kit/motion'\n\nreduceMotion(true)   // cards jump instead of flying\n" : ''}
const board = kanban(document.querySelector('#board'), {
  columns: [
    { id: 'todo', title: 'To do', color: '#94a3b8' },
    { id: 'doing', title: 'In progress', color: '#5b4cf0'${c.limit ? `, limit: ${c.limit}` : ''} },
    { id: 'review', title: 'Review', color: '#d97706' },
    { id: 'done', title: 'Done', color: '#16a36a' },
  ],
  cards: tasks.map((t) => ({ id: t.id, column: t.status, title: t.title, module: t.module, who: t.owner, due: t.due })),
  render: (card) => \`<b class="gk-kb__title">\${card.title}</b><div class="gk-kb__meta">\${avatar(card.who)} \${dueLabel(card.due)}</div>\`,${c.strict ? '\n  strictLimit: true,                        // a full column takes no more cards' : ''}${c.rule ? `
  canDrop: (card, to) => to !== 'done' || card.column === 'review',   // Done only from Review` : ''}
  onMove: async (card, { from, to, index }) => {
    await api.patch('/tasks/' + card.id, { status: to, order: index })
    toast(card.title + ' moved', { undo: () => board.move(card.id, from) })
    // return false to put the card back
  },
  onOpen: (card) => openTask(card.id),${c.add ? `
  onAdd: (column) => board.add({ id: newId(), column, title: 'New task' }, 0),` : ''}
})

// board.cards() · board.add(card, index) · board.update(id, patch) · board.move(id, column, index) · board.remove(id)`,
          `<!-- give the board a height; columns scroll on their own -->
<div id="board" style="height: 520px"></div>`,
          c.col !== 260 ? `#board { --gk-kb-col: ${c.col}px; }   /* phones: most of the screen, one column at a time */` : `#board { --gk-kb-col: 260px; }   /* default 280px; phones: most of the screen */`),
      },
      {
        title: 'Plain cards',
        desc: 'No render function: the board draws a title, a line of text and tags. Every word it says (empty column, keyboard help, what a screen reader hears) can be changed.',
        stage: { height: 420, center: false, pad: true },
        controls: [
          { type: 'seg', key: 'lang', label: 'Language', options: [['th', 'ไทย'], ['en', 'English']], value: 'th' },
          { type: 'switch', key: 'tags', label: 'Tags', value: true },
        ],
        html: () => '<div class="cp-kb cp-kb--plain"></div>',
        mount: (stage, c) => {
          const T = KB_SHOP[c.lang], box = stage.querySelector('.cp-kb');
          const kb = C.kanban(box, {
            columns: T.cols.map(([id, title], i) => ({ id, title, color: ['#94a3b8', '#5b4cf0', '#d97706', '#16a36a'][i] })),
            cards: T.cards.map(([id, column, title, text]) => ({ id, column, title, text, tags: c.tags && column === 'out' ? [{ label: c.lang === 'th' ? 'เช่าอยู่' : 'Out', tone: 'accent' }] : c.tags && column === 'check' ? [{ label: c.lang === 'th' ? 'ซ่อม' : 'Service', tone: 'warn' }] : [] })),
            words: T.words,
            onMove: (card, m) => { if (m.from !== m.to) O.toast(T.moved(esc(card.title), esc(T.cols.find((x) => x[0] === m.to)[1]))); },
          });
          return () => kb.destroy();
        },
        code: (c) => {
          const th = c.lang === 'th';
          return tabsOf(`import { kanban } from '@gecko-ui-kit/components'

kanban(document.querySelector('#bikes'), {
  columns: [{ id: 'wait', title: '${th ? 'รอรับรถ' : 'Waiting for pick-up'}' }, { id: 'out', title: '${th ? 'กำลังเช่า' : 'Out now'}' } /* … */],
  cards: [
    { id: 's1', column: 'wait', title: '${th ? '1กข 2041 · Somchai' : 'Bike 1 · Somchai'}', text: '${th ? 'นัดรับ 10:00' : 'Pick-up 10:00'}'${c.tags ? `, tags: [{ label: '${th ? 'เช่าอยู่' : 'Out'}', tone: 'accent' }]` : ''} },
    // …
  ],${th ? `
  words: { empty: 'ยังไม่มีรายการ', add: 'เพิ่มรายการ', full: (col) => col + ' เต็มแล้ว' /* … every text */ },` : ''}
  onMove: (card, { to }) => save(card.id, to),
})`,
          `<div id="bikes" style="height: 380px"></div>`,
          `/* tags: good · warn · bad · accent · plain */`);
        },
      },
    ],
    api: [
      ['kanban(el, { columns, cards, render, strictLimit, canDrop, onMove, onOpen, onAdd, words })', '<code>columns</code>: [{ id, title, color, limit }]. <code>cards</code>: [{ id, column, … }] in the order they show. <code>render(card)</code> draws your own card; the default shows <code>tags</code>, <code>title</code>, <code>text</code> and <code>meta</code>.'],
      ['canDrop(card, columnId) · strictLimit', 'Your own rules; a column that says no tints red and the gap stays where it was. <code>strictLimit</code> makes a full column refuse cards (otherwise the count just turns amber, then red).'],
      ['onMove(card, { from, to, index, fromIndex })', 'After a drop. Return <code>false</code> to slide it back (for example when saving fails).'],
      ['board.cards() · add(card, index) · update(id, patch) · move(id, column, index) · remove(id) · setCards(list)', 'Read or change the board from code; every change slides into place.'],
      ['--gk-kb-col', 'Column width (280px). On phones a column takes most of the screen and the board snaps one column at a time.'],
    ],
    notes: '<p>Cards are focusable. Space picks one up, the arrow keys move it within and between columns (skipping columns that refuse it), Space drops it and Escape puts it back, and a hidden status line reads out every step. Links and buttons inside a card still work and never start a drag. With reduced motion, cards jump instead of flying.</p>',
  },
  /* ======================================================================= data › notifications */
  notifications: {
    title: 'Notification feed',
    lead: 'A list of notifications, newest first, grouped by day. Unread ones carry a dot; opening one or <b>Mark all as read</b> lets the dots go, one after another. New ones <b>slide in at the top</b> — or, if you have scrolled down, wait behind a “2 new” pill so the list never jumps under you. Rows can carry buttons that show their own progress, and can be dismissed.',
    examples: [
      {
        title: 'Notification list',
        desc: 'Click a row to read it, try Accept on the invite, hover a row for ✕. Press “New notification” — then scroll down a little and press it again to see the pill. Keyboard: ↑ ↓ between rows, Delete dismisses.',
        stage: { height: 640, pad: true },
        controls: [
          { type: 'switch', key: 'group', label: 'Group by day', value: true },
          { type: 'switch', key: 'tabs', label: 'All / Unread tabs', value: true },
          { type: 'switch', key: 'dismiss', label: 'Dismiss button', value: true },
          { type: 'seg', key: 'h', label: 'List height', options: [['320', '320px'], ['460', '460px']], value: '460' },
          { type: 'switch', key: 'rm', label: 'Reduced motion', value: false },
          { type: 'button', key: 'new', label: 'New notification', icon: 'bell', primary: true, run: (stage) => { const nf = stage.querySelector('.cp-nf').__nf; if (!nf) return; const k = (nf.__k = (nf.__k || 0) + 1); nf.add({ ...NF_NEW_EN[(k - 1) % NF_NEW_EN.length], id: `new${k}`, time: new Date() }); } },
          { type: 'button', key: 'all', label: 'Mark all as read', icon: 'check', run: (stage) => stage.querySelector('.cp-nf').__nf?.readAll() },
        ],
        html: () => '<div class="cp-nf-wrap"><div class="cp-nf"></div></div>',
        mount: (stage, c) => {
          const box = stage.querySelector('.cp-nf');
          M.reduceMotion(c.rm ? true : null);
          const nf = C.notifications(box, {
            items: NF_EN(), group: c.group, tabs: c.tabs, dismissible: c.dismiss, height: +c.h,
            onOpen: (it) => O.toast(`Open: ${it.person ? `${it.person.name} ` : ''}${it.title}`, { icon: 'external' }),
            onAction: nfServer(),
          });
          box.__nf = nf;
          return () => { nf.destroy(); M.reduceMotion(null); };
        },
        code: (c) => {
          const opts = [
            'items,                       // [{ id, time, person, icon, tone, title, body, meta, actions, read }]',
            !c.group ? 'group: false,                // one list, no Today / Yesterday headings' : '',
            !c.tabs ? 'tabs: false,' : '',
            !c.dismiss ? 'dismissible: false,' : '',
            `height: ${c.h},                 // scrolls past this`,
            'onOpen: (item) => router.go(item.href),',
            "onAction: (item, action) => api.answer(item.id, action),   // a Promise; the button spins until it settles",
            'onChange: (unread) => bell.setCount(unread),',
          ].filter(Boolean);
          return tabsOf(`import { notifications } from '@gecko-ui-kit/components'
${c.rm ? "import { reduceMotion } from '@gecko-ui-kit/motion'\n\nreduceMotion(true)   // rows appear and go without sliding\n" : ''}
const nf = notifications(document.querySelector('#inbox'), {
  ${opts.join('\n  ')}
})

// a new one arrives (from a socket, polling…)
nf.add({
  person: { name: 'Niran Sae' }, icon: 'chat',
  title: 'replied to your comment', body: 'Done — I moved it to Friday.',
})
// nf.readAll() · nf.read(id) · nf.remove(id) · nf.setFilter('unread') · nf.unread`,
          `<div id="inbox"></div>`,
          `#inbox { max-width: 440px; }
#inbox .gk-nf { --gk-nf-h: ${c.h}px; }${!c.dismiss ? '' : '\n/* the ✕ shows on hover; on touch screens it is always there */'}`);
        },
      },
      {
        title: 'Bell in the top bar',
        desc: 'Open the bell to see the feed in a popover; the badge follows the unread count. “Simulate a new one” rings the bell — with the popover open, it slides into the list.',
        stage: { height: 560, pad: true, center: false },
        controls: [
          { type: 'seg', key: 'lang', label: 'Language', options: [['th', 'ไทย'], ['en', 'English']], value: 'th' },
          { type: 'seg', key: 'badge', label: 'Badge', options: [['count', 'Number'], ['dot', 'Dot']], value: 'count' },
          { type: 'button', key: 'ring', label: 'Simulate a new one', icon: 'bell', primary: true, run: (stage) => stage.querySelector('.cp-nf-bar').__ring?.() },
        ],
        html: (c) => { const T = NF_T[c.lang]; return `<div class="cp-nf-bar"><b class="cp-nf-brand">${icon('moto')}${esc(T.brand)}</b><button type="button" class="gk-iconbtn cp-nf-bell" aria-label="${esc(T.bell)}" aria-haspopup="dialog" aria-expanded="false">${icon('bell')}<span class="cp-nf-n${c.badge === 'dot' ? ' gk-is-dot' : ''}" hidden></span></button></div><div class="cp-nf-page">${'<i></i>'.repeat(6)}</div>`; },
        mount: (stage, c) => {
          const T = NF_T[c.lang], bar = stage.querySelector('.cp-nf-bar'), bell = bar.querySelector('.cp-nf-bell'), n = bell.querySelector('.cp-nf-n');
          let store = T.items(), live = null, layer = null, k = 0, last = null;
          const drop = () => { if (live) { store = live.items; live.destroy(); live = null; } };
          const setBadge = (count) => {
            n.hidden = !count; n.textContent = c.badge === 'dot' ? '' : count > 9 ? '9+' : count;
            bell.setAttribute('aria-label', count ? `${T.bell} (${count})` : T.bell);
            if (count > (last ?? count)) M.pop(n);
            last = count;
          };
          const open = () => {
            if (layer && !layer.closing) { layer.close(); return; }
            drop();
            layer = O.popover(bell, '<div class="cp-nf-pop"></div>', { align: 'end', className: 'cp-nf-popover', label: T.bell, onMount: (el) => {
              live = C.notifications(el.querySelector('.cp-nf-pop'), { items: store, plain: true, height: 380, locale: T.locale, words: T.words, onChange: setBadge, onAction: nfServer(), onOpen: (it) => O.toast(T.open(it.title), { icon: 'external' }) });
            } });
          };
          bell.addEventListener('click', open);
          bar.__ring = () => {
            const it = { ...T.fresh[k % T.fresh.length], id: `f${++k}`, time: new Date() };
            M.wiggle(bell.querySelector('svg'));
            if (live && layer && !layer.closing) live.add(it);
            else { drop(); store = [it, ...store]; setBadge(store.filter((x) => !x.read).length); }
          };
          setBadge(store.filter((x) => !x.read).length);
          return () => { layer?.close(); drop(); };
        },
        code: (c) => {
          const th = c.lang === 'th';
          return tabsOf(`import { notifications } from '@gecko-ui-kit/components'
import { popover } from '@gecko-ui-kit/overlays'
import { wiggle } from '@gecko-ui-kit/motion'

let items = await api.notifications(), feed = null
${th ? `const words = {
  title: 'การแจ้งเตือน', all: 'ทั้งหมด', unread: 'ยังไม่อ่าน', markAll: 'อ่านแล้วทั้งหมด',
  today: 'วันนี้', yesterday: 'เมื่อวาน', earlier: 'ก่อนหน้านี้', now: 'เมื่อสักครู่',
  empty: 'ยังไม่มีการแจ้งเตือน', emptyUnread: 'อ่านครบหมดแล้ว', newer: (n) => \`ใหม่ \${n} รายการ\`,
}
` : ''}
bell.addEventListener('click', () => popover(bell, '<div class="feed"></div>', {
  align: 'end',
  onMount: (el) => {
    feed = notifications(el.querySelector('.feed'), {
      items, plain: true, height: 380,${th ? " locale: 'th-TH', words," : ''}
      onChange: setBadge,
      onAction: (item, action) => api.answer(item.id, action),
    })
  },
}))

socket.on('notification', (item) => {
  wiggle(bell.querySelector('svg'))
  if (feed?.root.isConnected) feed.add(item)          // popover open: it slides in
  else { items = [item, ...(feed?.items ?? items)]; feed = null; setBadge(items.filter((x) => !x.read).length) }
})

function setBadge(count) {
  badge.hidden = !count
  ${c.badge === 'dot' ? "badge.textContent = ''            // just a dot" : "badge.textContent = count > 9 ? '9+' : count"}
}`,
          `<button class="gk-iconbtn gk-bell" aria-label="${th ? 'การแจ้งเตือน' : 'Notifications'}" aria-haspopup="dialog">
  <svg>…bell…</svg>
  <span class="gk-badge"${c.badge === 'dot' ? ' data-dot' : ''} hidden></span>
</button>`,
          `.gk-bell { position: relative; }
.gk-bell .gk-badge { position: absolute; top: -5px; right: -5px; border: 2px solid var(--gk-bg); }${c.badge === 'dot' ? '\n.bell .gk-badge[data-dot] { min-width: 0; width: 12px; height: 12px; padding: 0; top: -2px; right: -2px; }' : ''}
/* the popover: */
.gk-pop:has(.feed) { width: min(400px, calc(100vw - 16px)); padding: 0; }`);
        },
      },
    ],
    api: [
      ['notifications(el, { items, group, filter, header, tabs, markAll, dismissible, height, plain, locale, when, words, onOpen, onAction, onDismiss, onChange })', 'An item is <code>{ id, time, title, body, meta, person, icon, tone, href, read, actions, dismissible }</code>. <code>person</code> adds an avatar and the name in bold; <code>icon</code> without a person draws a coloured tile. <code>html</code> replaces the title with your own (trusted) markup.'],
      ['actions: [{ id, label, variant, done }]', '<code>onAction(item, id)</code> may return a Promise. The button spins until it settles; then the buttons turn into <code>done</code> (or the string the Promise gives). A rejected Promise shakes the button; <code>false</code> leaves things as they were.'],
      ["nf.add(item | items) · nf.update(id, patch) · nf.read(id | ids, read = true) · nf.readAll() · nf.remove(id) · nf.setFilter('all' | 'unread') · nf.setItems(items)", '<code>nf.items</code>, <code>nf.unread</code> and <code>nf.filter</code> read the state. <code>onChange(unread)</code> runs when the unread count changes — handy for a bell badge.'],
      ['--gk-nf-h · .gk-nf--plain', 'Height of the scrolling list (or <code>height</code>); <code>plain: true</code> drops the border and background for use inside a popover or card.'],
    ],
    notes: '<p>Times are written for the <code>locale</code> (“5 min ago”, “Yesterday 16:20”) and stay fresh while the page is open; pass <code>when(date)</code> for your own. Each row is one button (or a link with <code>href</code>) whose label starts with “Unread:” while it is unread, so screen readers hear it. ↑ ↓ Home End move between rows and Delete dismisses. A hidden status line announces new notifications, dismissals and results. With reduced motion rows appear and go without sliding.</p>',
  },
  /* ======================================================================= data › activity */
  activity: {
    title: 'Activity timeline',
    lead: 'A list of what happened — who did what, and when — newest at the top. When it first shows, the <b>line draws down</b> from mark to mark and each event <b>rises in</b> just after it. A new event <b>pushes the others down</b> and pops in at the top, and times like “5 min ago” keep themselves up to date in any language.',
    examples: [
      {
        title: 'Shop activity',
        desc: 'Press “New event” a few times: the list makes room, the new mark pops in and its line grows down to the next one. Screen readers hear “New: …” — it shows here as a toast too.',
        stage: { height: 520, pad: true, center: false },
        controls: [
          { type: 'seg', key: 'lang', label: 'Language', options: [['en', 'English'], ['th', 'ไทย']], value: 'en' },
          { type: 'seg', key: 'marks', label: 'Marks', options: [['auto', 'Auto'], ['icon', 'Icons'], ['avatar', 'Avatars'], ['dot', 'Dots']], value: 'auto' },
          { type: 'seg', key: 'max', label: 'Keep', options: [['0', 'All'], ['5', 'Newest 5']], value: '0' },
          { type: 'switch', key: 'latest', label: 'Halo on the newest', value: true },
          { type: 'switch', key: 'rm', label: 'Reduced motion', value: false },
          { type: 'button', key: 'add', label: 'New event', icon: 'plus', primary: true, run: (stage) => stage.__actAdd?.() },
        ],
        html: (c) => `<div class="cp-act"><div class="cp-act__head"><b>${esc(ACT_T[c.lang].title)}</b><small>${esc(ACT_T[c.lang].sub)}</small></div><div class="cp-act__feed"></div></div>`,
        mount: (stage, c) => {
          M.reduceMotion(c.rm ? true : null);
          const T = ACT_T[c.lang];
          const feed = C.activity(stage.querySelector('.cp-act__feed'), {
            items: actItems(T.items), marks: c.marks, latest: c.latest, max: +c.max, intro: true,
            locale: c.lang === 'th' ? 'th' : undefined, words: c.lang === 'th' ? T.words : undefined,
          });
          let k = 0;
          stage.__actAdd = () => {
            const it = T.fresh[k++ % T.fresh.length];
            feed.add({ ...it, id: `new${k}`, time: new Date() });
            const t = feed.root.querySelector('[role="status"]');
            requestAnimationFrame(() => requestAnimationFrame(() => { if (t.textContent) say(t.textContent, { icon: 'bell' }); }));
          };
          return () => { feed.destroy(); delete stage.__actAdd; M.reduceMotion(null); };
        },
        code: (c) => {
          const th = c.lang === 'th', T = ACT_T[c.lang];
          const row = (it, t) => `    { id: '${it.id}', who: ${typeof it.who === 'object' ? pLit(it.who) : q(it.who)}, what: ${q(it.what)},${it.detail ? `\n      detail: ${q(it.detail)},` : ''} icon: ${q(it.icon)}, tone: ${q(it.tone)}, time: ${q(t)} },`;
          const opts = [
            c.marks !== 'auto' ? `marks: '${c.marks}',${' '.repeat(Math.max(1, 15 - c.marks.length))}// ${c.marks === 'icon' ? 'an icon for every event' : c.marks === 'avatar' ? 'the person’s avatar (an icon when there is no person)' : 'a small dot on the line'}` : '',
            c.max !== '0' ? `max: ${c.max},                  // the oldest fade out at the bottom` : '',
            c.latest ? '' : 'latest: false,             // no halo on the newest mark',
            th ? `locale: 'th',              // “5 นาทีที่แล้ว”
  words: { label: 'ความเคลื่อนไหว', now: 'เมื่อสักครู่', added: (t) => 'ใหม่: ' + t, more: (n) => 'และอีก ' + n + ' รายการ' },` : '',
          ].filter(Boolean);
          return tabsOf(`import { activity } from '@gecko-ui-kit/components'${c.rm ? "\nimport { reduceMotion } from '@gecko-ui-kit/motion'\n\nreduceMotion(true)   // no line drawing or sliding: everything is simply there" : ''}

const feed = activity(document.querySelector('#activity'), {
  items: [
${row(T.items[0], '2026-12-04T09:41')}
${row(T.items[2], '2026-12-04T09:05')}
    // …
  ],${opts.length ? `\n  ${opts.join('\n  ')}` : ''}
})

// something new happened: it slides in at the top and the others move down
feed.add({ who: ${q(T.fresh[1].who)}, what: ${q(T.fresh[1].what)}, icon: 'box', time: new Date() })`,
          `<h3>${T.title}</h3>\n<div id="activity"></div>`);
        },
      },
      {
        title: 'Order tracking',
        desc: 'Plain dots and a bold status for each step (<code>title</code> instead of a person). “Next step” moves the order along; at the end it starts over.',
        stage: { height: 420, pad: true, center: false },
        controls: [
          { type: 'seg', key: 'time', label: 'Time', options: [['rel', '5 min ago'], ['clock', '09:41']], value: 'clock' },
          { type: 'range', key: 'gap', label: 'Space between', min: 6, max: 30, step: 2, value: 18, unit: ' px' },
          { type: 'seg', key: 'line', label: 'Line', options: [['plain', 'Grey'], ['accent', 'Brand']], value: 'plain' },
          { type: 'button', key: 'next', label: 'Next step', icon: 'arrowR', primary: true, run: (stage) => stage.__actNext?.() },
        ],
        html: (c) => `<div class="cp-act cp-act--order${c.line === 'accent' ? ' gk-is-accent' : ''}" style="--cp-gap:${c.gap}px"><div class="cp-act__head"><b>Order #1042</b><small>Flat white × 2 · Almond croissant</small></div><div class="cp-act__feed"></div></div>`,
        mount: (stage, c) => {
          const clock = (d) => d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
          const mk = (n) => ACT_ORDER.slice(0, n).map((s, i) => ({ id: `s${i}`, title: s[0], detail: s[1], tone: i === n - 1 && n === ACT_ORDER.length ? 'good' : 'accent', time: new Date(Date.now() - (n - i) * 7 * 60000) }));
          let n = 2;
          const feed = C.activity(stage.querySelector('.cp-act__feed'), { items: mk(n), marks: 'dot', format: c.time === 'clock' ? clock : undefined, label: 'Order #1042' });
          stage.__actNext = () => {
            if (n >= ACT_ORDER.length) { n = 2; feed.set(mk(n)).play(); return; }
            const s = ACT_ORDER[n];
            feed.add({ id: `s${n}`, title: s[0], detail: s[1], tone: n === ACT_ORDER.length - 1 ? 'good' : 'accent', time: new Date() });
            n += 1;
          };
          return () => { feed.destroy(); delete stage.__actNext; };
        },
        code: (c) => tabsOf(`import { activity } from '@gecko-ui-kit/components'

const track = activity(document.querySelector('#order'), {
  items: [
    { id: 'paid', title: 'Payment received', detail: '฿145 by card', time: '2026-12-04T09:13' },
    { id: 'placed', title: 'Order placed', detail: 'Flat white × 2 · Almond croissant', time: '2026-12-04T09:12' },
  ],
  marks: 'dot',${c.time === 'clock' ? `
  format: (d) => d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }),   // “09:41” instead of “5 min ago”` : ''}
  label: 'Order #1042',
})

// when the order moves on
track.add({ id: 'out', title: 'Out for delivery', detail: 'Rider is 1.2 km away', time: new Date() })
track.add({ id: 'done', title: 'Delivered', tone: 'good' })   // tone colours the mark`,
        '<div id="order" class="order-track"></div>',
        `.order-track .gk-act {
  --gk-act-gap: ${c.gap}px;            /* space between events (default 18px) */${c.line === 'accent' ? `
  --gk-act-line: var(--gk-accent-line);   /* the line (default var(--gk-line-2)) */` : ''}
}`),
      },
    ],
    api: [
      ['activity(el, { items, marks, latest, max, intro, locale, format, refresh, label, words })', 'An item is <code>{ id, time, who, what, title, detail, icon, tone, html }</code>. <code>who</code> is a name or a person <code>{ name, ini, tone }</code> (then it can show as an avatar); <code>title</code> is bold text without a person. <code>marks</code>: <code>auto</code> (icon, else avatar, else dot), <code>icon</code>, <code>avatar</code> or <code>dot</code>. <code>tone</code>: accent good warn bad plain indigo teal rose amber violet green slate sky. Events are shown newest first.'],
      ['intro: \'view\' | true | false', 'The line draws down and events rise in when the list scrolls into view (default), straight away, or not at all.'],
      ['feed.add(item | items)', 'Puts new events at the top: the others glide down, the new mark pops in and its line grows to the next one. With <code>max</code>, the oldest fade out at the bottom. Announced politely (“New: Pim approved the refund”). An item with an <code>id</code> that is already there replaces it.'],
      ['feed.remove(id) · feed.set(items) · feed.play()', '<code>set</code> swaps the whole list without motion; <code>play()</code> draws it again.'],
      ['feed.items · feed.root · feed.destroy()', '<code>items</code>: the events, newest first.'],
      ['locale · format(date) · refresh', 'Times use <code>Intl.RelativeTimeFormat</code> in <code>locale</code> (“5 min ago”, “5 นาทีที่แล้ว”) and are refreshed every <code>refresh</code> seconds (30). <code>format(date)</code> writes your own. Hovering a time shows the full date.'],
      ['words: { label, now, added, more }', '<code>label</code> names the list, <code>now</code> is “Just now”, <code>added(text)</code> and <code>more(n)</code> make the announcement.'],
      ['--gk-act-mark · --gk-act-gap · --gk-act-line · --gk-act-bg', 'Mark size (30px), space between events (18px), line colour, and the surface colour the marks use to cut a gap in the line (set it if the list is not on a card).'],
    ],
    notes: '<p>The events are an ordered list (<code>role="list"</code> is set, since the list style is removed) with a name. Marks and the line are hidden from screen readers; each event reads as its text, then the time (a real <code>&lt;time datetime&gt;</code>). New events are announced in a polite live region. With reduced motion (the OS setting, or <code>reduceMotion(true)</code>) everything is simply there: no drawing, rising or sliding.</p>',
  },
  /* ======================================================================= data › chat */
  chat: {
    title: 'Chat',
    lead: 'A conversation: <b>bubbles that pop in</b> from their corner, your messages with <b>ticks for sent and read</b>, “Not sent · Retry” when it fails, the typing dots while they write, and a box that grows as you type. Scroll up and a “New messages” pill waits for you.',
    examples: [
      {
        title: 'Conversation',
        desc: 'Write something and send it (Enter). Turn on “Sending fails” to see the retry, or let Pim reply.',
        stage: { height: 470, pad: true },
        controls: [
          { type: 'seg', key: 'lang', label: 'Language', options: [['en', 'English'], ['th', 'ไทย']], value: 'en' },
          { type: 'switch', key: 'avatars', label: 'Avatars', value: true },
          { type: 'switch', key: 'fail', label: 'Sending fails', value: false },
          { type: 'button', key: 'reply', label: 'Pim replies', icon: 'chat', primary: true, run: (stage) => stage.__chReply?.() },
          { type: 'button', key: 'read', label: 'Mark as read', icon: 'check', run: (stage) => stage.__chRead?.() },
        ],
        html: () => '<div class="cp-chatbox"></div>',
        mount: (stage, c) => {
          const T = CH_T[c.lang], timers = [];
          let n = 0, turn = 0;
          const ch = C.chat(stage.querySelector('.cp-chatbox'), {
            me: 'me', people: CH_PEOPLE, avatars: c.avatars, words: c.lang === 'th' ? CH_WORDS_TH : undefined,
            messages: T.start.map(([from, text], i) => ({ id: 'm' + i, from, text, time: new Date(Date.now() - (5 - i) * 60000), status: from === 'me' ? 'read' : undefined })),
            onSend: () => new Promise((ok, no) => timers.push(setTimeout(() => (c.fail ? no(new Error('offline')) : ok({ id: 'x' + n++ })), 800))),
          });
          stage.__chReply = () => {
            ch.typing(['pim']);
            timers.push(setTimeout(() => { ch.typing(false); ch.add({ id: 'r' + turn, from: 'pim', text: T.replies[turn++ % T.replies.length], time: new Date() }); }, 1600));
          };
          stage.__chRead = () => ch.messages.filter((m) => m.from === 'me' && m.status === 'sent').forEach((m) => ch.status(m.id, 'read'));
          return () => { timers.forEach(clearTimeout); ch.destroy(); delete stage.__chReply; delete stage.__chRead; };
        },
        code: (c) => tabsOf(`import { chat } from '@gecko-ui-kit/components'

const room = chat(document.querySelector('#chat'), {
  me: user.id,
  people: { pim: { name: 'Pim Wong', tone: 'rose' } },
  messages: history,                          // [{ id, from, text, time, status }]${c.avatars ? '' : '\n  avatars: false,'}${c.lang === 'th' ? `\n  words: ${CH_WORDS_TH_LIT},` : ''}
  onSend: async (text) => {
    const res = await fetch('/api/chat', { method: 'POST', body: JSON.stringify({ text }) })
    if (!res.ok) throw new Error()            // ${c.fail ? '“Not sent · Retry” (as in the demo)' : '“Not sent · Retry”'}
    return res.json()                         // { id, time } → ✓ sent
  },
})

socket.on('message', (m) => room.add(m))
socket.on('typing', (who) => room.typing(who))     // ['pim'] or false
socket.on('read', (id) => room.status(id, 'read'))`, '<div id="chat" style="height: 480px"></div>'),
      },
    ],
    api: [
      ['chat(el, { me, people, messages, onSend, composer, avatars, time, words })', '<code>people</code>: <code>{ id: { name, tone, ini } }</code> or a list with ids. <code>messages</code>: <code>{ id, from, text, time, status }</code>. <code>onSend(text)</code> returns a promise (it may resolve to <code>{ id, time }</code>); throw and the message shows “Not sent · Retry”. <code>composer</code> (on): the box to write in.'],
      ['room.add(m) · room.set(list) · room.status(id, s) · room.typing(names | false) · room.send(text)', '<code>status</code>: <code>sending</code>, <code>sent</code>, <code>read</code> or <code>failed</code>.'],
      ['room.messages · room.scrollToEnd() · room.focus() · room.destroy()', ''],
      ['words: { log, placeholder, send, newer, sending, sent, read, failed, retry, you }', 'Every text, for other languages.'],
    ],
    notes: '<p>The list is a <code>role="log"</code>, so screen readers read new messages from the other side as they arrive (not your own). Each tick has words (“Sent”, “Read”) for screen readers, and the typing dots speak once from a polite status. It only scrolls to a new message when you are already at the bottom; otherwise the “New messages” pill appears. With reduced motion bubbles appear without popping.</p>',
  },
  /* ======================================================================= data › countdown */
  countdown: {
    title: 'Countdown',
    lead: 'Time left until a moment: a return time, a sale, a launch. Each digit <b>drops in like a station board</b> as it changes, the tiles <b>warm up</b> in the last minute, and it says when it is over.',
    examples: [
      {
        title: 'Until the bike is due back',
        desc: 'Two days ahead. The biggest unit you leave out is carried by the next one (no days: 51 hours).',
        stage: { height: 200, center: true },
        controls: [
          { type: 'seg', key: 'look', label: 'Look', options: [['cards', 'Tiles'], ['plain', 'Plain']], value: 'cards' },
          { type: 'seg', key: 'labels', label: 'Labels', options: [['long', 'days'], ['short', 'd'], ['none', 'None']], value: 'long' },
          { type: 'select', key: 'units', label: 'Units', options: [['dhms', 'Days to seconds'], ['hms', 'Hours to seconds'], ['dhm', 'Days to minutes']], value: 'dhms' },
          { type: 'seg', key: 'size', label: 'Size', options: [['sm', 'Small'], ['', 'Medium'], ['lg', 'Large']], value: '' },
          { type: 'seg', key: 'lang', label: 'Language', options: [['en', 'English'], ['th', 'ไทย']], value: 'en' },
        ],
        html: () => '<div class="cp-cd"></div>',
        mount: (stage, c) => {
          const cd = C.countdown(stage.querySelector('.cp-cd'), { to: cdAhead(), look: c.look, labels: c.labels, units: CD_UNITS[c.units], size: c.size, words: c.lang === 'th' ? CD_TH : undefined });
          return () => cd.destroy();
        },
        code: (c) => tabsOf(`import { countdown } from '@gecko-ui-kit/components'

countdown(document.querySelector('#due'), {
  to: booking.returnAt,                    // a Date, '2026-12-31T18:00' or a timestamp${c.units !== 'dhms' ? `\n  units: ${lit(CD_UNITS[c.units])},` : ''}${c.look !== 'cards' ? `\n  look: '${c.look}',` : ''}${c.labels !== 'long' ? `\n  labels: '${c.labels}',` : ''}${c.size ? `\n  size: '${c.size}',` : ''}${c.lang === 'th' ? `\n  words: ${CD_TH_LIT},` : ''}
})`, '<div id="due"></div>'),
      },
      {
        title: 'Last minute',
        desc: 'Seventy-five seconds left: watch the tiles warm up when it gets close, then the end.',
        stage: { height: 200, center: true },
        controls: [
          { type: 'range', key: 'urgent', label: 'Warm up at', min: 0, max: 120, step: 15, value: 60, unit: ' s' },
          { type: 'switch', key: 'toast', label: 'Toast at the end', value: true },
          { type: 'button', key: 'again', label: 'Start again', icon: 'refresh', primary: true, run: (stage) => stage.__cd?.set(Date.now() + 75000) },
        ],
        html: () => '<div class="cp-cd"></div>',
        mount: (stage, c) => {
          const cd = C.countdown(stage.querySelector('.cp-cd'), { to: Date.now() + 75000, units: ['m', 's'], hideZero: false, urgent: c.urgent, onEnd: () => { if (c.toast) O.toast('Time is up', { tone: 'warn' }); } });
          stage.__cd = cd;
          return () => { cd.destroy(); delete stage.__cd; };
        },
        code: (c) => tabsOf(`import { countdown } from '@gecko-ui-kit/components'${c.toast ? "\nimport { toast } from '@gecko-ui-kit/overlays'" : ''}

const cd = countdown(document.querySelector('#hold'), {
  to: Date.now() + 75 * 1000,
  units: ['m', 's'],
  hideZero: false,${c.urgent !== 60 ? `\n  urgent: ${c.urgent},${c.urgent === 0 ? '                  // never warms up' : ''}` : ''}${c.toast ? "\n  onEnd: () => toast('Time is up', { tone: 'warn' })," : ''}
})

cd.set(Date.now() + 75 * 1000)   // start again`, '<div id="hold"></div>'),
      },
    ],
    api: [
      ['countdown(el, { to, units, hideZero, labels, look, size, urgent, words, onEnd, onTick })', '<code>to</code>: a Date, a date string or ms. <code>units</code> ([d, h, m, s]). <code>hideZero</code> (on): hide leading units at 0. <code>labels</code>: <code>long</code>, <code>short</code> or <code>none</code>. <code>look</code>: <code>cards</code> or <code>plain</code>. <code>urgent</code> (60 s; 0 = never).'],
      ['cd.left · cd.ended · cd.set(to) · cd.stop() · cd.start() · cd.destroy()', '<code>left</code>: ms to go.'],
      ['words: { d, h, m, s, label, ended }', 'Every text, for other languages.'],
    ],
    notes: '<p>It is a <code>role="timer"</code> whose name says the time left in words, updated once a minute (not every second, so screen readers are not flooded), and “Time is up” at the end. It counts from the real clock, so it stays right when the tab sleeps. With reduced motion the digits change without dropping.</p>',
  },
  /* ======================================================================= data › plans */
  plans: {
    title: 'Compare plans',
    lead: 'Plans side by side, features down the rows. A soft band <b>glides behind the column</b> under your pointer so your eye stays in one column, the <b>ticks draw themselves in</b> row by row, and the chosen plan’s button turns into “Chosen ✓”. On a phone it shows one plan at a time.',
    examples: [
      {
        title: 'Rental packages',
        desc: 'Move the pointer across the columns, then choose one. Make the window narrow (or pick “One at a time”) for the phone layout.',
        stage: { height: 560, pad: true },
        controls: [
          { type: 'seg', key: 'hi', label: 'Recommended', options: [['', 'None'], ['city', 'City'], ['plus', 'Plus'], ['tour', 'Tour']], value: 'plus' },
          { type: 'switch', key: 'groups', label: 'Section rows', value: true },
          { type: 'seg', key: 'layout', label: 'Layout', options: [['auto', 'By width'], ['one', 'One at a time']], value: 'auto' },
        ],
        html: () => '<div class="cp-plans"></div>',
        mount: (stage, c) => {
          const t = C.compareTable(stage.querySelector('.cp-plans'), {
            plans: PL_PLANS, features: plFeatures(c.groups), highlight: c.hi || null, narrow: c.layout === 'one' ? 99999 : 620,
            onSelect: (p) => O.toast(`${p.name} chosen`, { tone: 'good' }),
          });
          return () => t.destroy();
        },
        code: (c) => tabsOf(`import { compareTable } from '@gecko-ui-kit/components'

compareTable(document.querySelector('#plans'), {
  plans: [
    { id: 'city', name: 'City', price: '฿250', period: '/ day', note: 'Scooter 125' },
    { id: 'plus', name: 'Plus', price: '฿320', period: '/ day', note: 'Scooter 160' },
    { id: 'tour', name: 'Tour', price: '฿450', period: '/ day', note: 'Adventure 160' },
  ],
  features: [${c.groups ? "\n    { group: 'Ride' }," : ''}
    { label: 'Helmet', values: { city: true, plus: true, tour: true } },     // true ✓ · false – · text
    { label: 'Free km a day', values: { city: '100', plus: '200', tour: 'No limit' } },${c.groups ? "\n    { group: 'Care' }," : ''}
    { label: 'Insurance', hint: 'Theft and damage', values: [false, 'Basic', 'Full'] },   // or in plan order
    // …
  ],${c.hi ? `\n  highlight: '${c.hi}',                 // the band rests here; badge “Popular”` : ''}${c.layout === 'one' ? '\n  narrow: Infinity,                   // always one plan at a time' : ''}
  onSelect: (plan) => startBooking(plan.id),
})`, '<div id="plans"></div>'),
      },
    ],
    api: [
      ['compareTable(el, { plans, features, highlight, value, narrow, onSelect, words })', '<code>plans</code>: <code>{ id, name, price, period, note, badge, cta }</code>. <code>features</code>: <code>{ label, hint, values }</code> rows (values by plan id or in plan order: <code>true</code>, <code>false</code>, a text) and <code>{ group }</code> section rows. <code>highlight</code>: the recommended plan. <code>narrow</code> (620 px): below it, one plan at a time.'],
      ['t.value · t.select(id) · t.destroy()', '<code>select</code> chooses a plan without calling <code>onSelect</code>.'],
      ['words: { yes, no, choose, chosen, recommended, plans }', 'Every text, for other languages.'],
    ],
    notes: '<p>It is a real <code>&lt;table&gt;</code> with column and row headers, so a screen reader reads “Plus, Helmet: Included”. The ticks and dashes have words for screen readers. The choose buttons are toggle buttons (<code>aria-pressed</code>). With reduced motion the band jumps, the ticks are just there and the phone layout switches without sliding.</p>',
  },
  /* ======================================================================= data › checklist */
  checklist: {
    title: 'Checklist',
    lead: 'The small steps inside a task. Tick one and a line is <b>drawn through it</b> while the bar fills and the count <b>rolls</b>. Drag the handle to reorder (the others <b>slide out of the way</b>), add at the bottom, double-click to edit, and when everything is ticked the bar <b>turns green and glows</b>.',
    examples: [
      {
        title: 'Sub-tasks of a task',
        desc: 'Tick, drag by the dots, double-click to change the words, or type a new step and press Enter. Keyboard: Alt + arrow up / down moves the focused item.',
        stage: { height: 420, pad: true, center: true },
        controls: [
          { type: 'seg', key: 'lang', label: 'Language', options: [['en', 'English'], ['th', 'ไทย']], value: 'en' },
          { type: 'switch', key: 'hide', label: 'Fold done items', value: false },
          { type: 'seg', key: 'party', label: 'All done', options: [['glow', 'Glow'], ['confetti', 'Confetti'], ['', 'Nothing']], value: 'glow' },
          { type: 'switch', key: 'sort', label: 'Drag to reorder', value: true },
          { type: 'button', key: 'all', label: 'Tick all', icon: 'check', primary: true, run: (stage) => { const l = stage.__cl; if (l) l.set(l.items.map((x) => ({ ...x, done: true }))); } },
        ],
        html: () => '<div class="gk-card cp-cl"></div>',
        mount: (stage, c) => {
          const l = C.checklist(stage.querySelector('.cp-cl'), { items: clItems(c.lang), hideDone: c.hide, celebrate: c.party || false, sort: c.sort, words: c.lang === 'th' ? CL_TH : undefined });
          stage.__cl = l;
          return () => { l.destroy(); delete stage.__cl; };
        },
        code: (c) => tabsOf(`import { checklist } from '@gecko-ui-kit/components'

const steps = checklist(document.querySelector('#steps'), {
  items: task.subtasks,                     // [{ id, text, done }]${c.hide ? `
  hideDone: true,                           // ticked items fold into “Done (n)”` : ''}${c.party !== 'glow' ? `
  celebrate: ${c.party ? `'${c.party}'` : 'false'},` : ''}${c.sort ? '' : `
  sort: false,                              // no drag handles`}${c.lang === 'th' ? `
  words: ${CL_TH_LIT},` : ''}
  onChange: (items) => api.patch('/tasks/' + task.id, { subtasks: items }),
})

// steps.items · steps.add('Order the banner') · steps.toggle(id, true) · steps.set(items)`, '<div id="steps" class="gk-card"></div>'),
      },
      {
        title: 'On a task card',
        desc: 'A smaller list inside a card, without a heading. Read only shows the ticks but changes nothing.',
        stage: { height: 300, pad: true, center: true },
        controls: [
          { type: 'switch', key: 'ro', label: 'Read only', value: false },
          { type: 'switch', key: 'add', label: 'Add box', value: true },
          { type: 'switch', key: 'title', label: 'Heading', value: false },
        ],
        html: () => '<div class="gk-card cp-cl cp-cl--card"><div class="cp-cl__task"><span class="gk-tag gk-tag--accent"><i></i>Market day</span><b>Set up the stall at Chiang Mai Sunday Walking Street</b></div><div class="cp-cl__box"></div></div>',
        mount: (stage, c) => {
          const l = C.checklist(stage.querySelector('.cp-cl__box'), { items: CL_CARD.map(([id, text, done]) => ({ id, text, done })), readOnly: c.ro, add: c.add, title: c.title ? 'Checklist' : false });
          return () => l.destroy();
        },
        code: (c) => tabsOf(`import { checklist } from '@gecko-ui-kit/components'

checklist(card.querySelector('.steps'), {
  items: task.subtasks,${c.title ? `
  title: 'Checklist',` : `
  title: false,                             // the card already says what it is`}${c.ro ? `
  readOnly: true,                           // e.g. for people who can only look` : ''}${c.add ? '' : `
  add: false,                               // no “Add an item” box`}
})`, `<article class="gk-card">
  <b>Set up the stall at Chiang Mai Sunday Walking Street</b>
  <div class="steps"></div>
</article>`),
      },
    ],
    api: [
      ['checklist(el, { items, title, hideDone, add, edit, remove, sort, readOnly, celebrate, words, onChange })', '<code>items</code>: <code>{ id, text, done }</code>. <code>hideDone</code>: ticked items fold into “Done (n)”. <code>celebrate</code>: <code>glow</code> (default), <code>confetti</code> or <code>false</code>. <code>add</code> / <code>edit</code> / <code>remove</code> / <code>sort</code>: what people may do (all on).'],
      ['list.items · list.add(text) · list.set(items) · list.toggle(id, done) · list.remove(id) · list.update(opts) · list.destroy()', '<code>set</code> with the same ids updates ticks and words in place (with the strike motion).'],
      ['words: { title, add, addButton, remove, edit, move, done(n), allDone, progress(done, total), hint, added(t), removed(t), moved(t, pos, total), empty }', 'Every text, for other languages.'],
    ],
    notes: '<p>Each tick is a <code>role="checkbox"</code> button named by the item; the bar is a <code>progressbar</code> (“3 of 5 done”). <b>Enter</b> on an item edits it, <b>Space</b> ticks it, <b>Alt + ↑ / ↓</b> moves it; moves, adds and deletes are spoken. With reduced motion the line, the bar and the moves happen at once.</p>',
  },
  /* ======================================================================= data › gantt */
  gantt: {
    title: 'Gantt chart',
    lead: 'A project plan against days. <b>Drag a bar</b> to move a task or pull an end to change its length; it snaps to whole days with the new dates on a tag. Arrows join tasks that wait for each other and <b>follow the bars live</b>; move a task later and the ones waiting for it are <b>pushed along</b> (or the arrow turns red). Long plans scroll sideways inside the chart.',
    examples: [
      {
        title: 'Launch the marketplace website',
        desc: 'Drag “Page designs” to the right and watch the build tasks move with it. Pull an end to make a task longer. Keyboard: Tab to a bar, arrows move it a day, Shift + arrows change its end.',
        stage: { height: 560, pad: true },
        controls: [
          { type: 'seg', key: 'conflict', label: 'When a task is in the way', options: [['push', 'Push it'], ['warn', 'Red arrow']], value: 'push' },
          { type: 'range', key: 'w', label: 'Day width', min: 20, max: 48, step: 2, value: 34, unit: ' px' },
          { type: 'switch', key: 'groups', label: 'Groups', value: true },
          { type: 'switch', key: 'ro', label: 'Read only', value: false },
          { type: 'seg', key: 'lang', label: 'Language', options: [['en', 'English'], ['th', 'ไทย']], value: 'en' },
          { type: 'button', key: 'today', label: 'Today', icon: 'calendar', run: (stage) => stage.__gt?.scrollTo(gtDay(-2)) },
        ],
        html: () => '<div class="gk-card gk-card--flush cp-gt"></div>',
        mount: (stage, c) => {
          const th = c.lang === 'th';
          const gt = C.gantt(stage.querySelector('.cp-gt'), {
            tasks: gtTasks(c.lang, c.groups), onConflict: c.conflict, dayWidth: c.w, readOnly: c.ro,
            locale: th ? 'th-TH' : 'en-GB', words: th ? GT_TH : undefined,
            onChange: (all, t) => O.toast(th ? `${esc(t.name)}: ${t.start} ถึง ${t.end}` : `${esc(t.name)}: ${t.start} to ${t.end}`, { icon: 'calendar' }),
            onOpen: (t) => O.toast(`${esc(t.name)} · ${t.progress}%`, { icon: 'info' }),
          });
          stage.__gt = gt;
          return () => { gt.destroy(); delete stage.__gt; };
        },
        update: (stage, c, k) => {
          const gt = stage.__gt; if (!gt) return;
          const th = c.lang === 'th';
          if (k === 'conflict') gt.update({ onConflict: c.conflict });
          else if (k === 'w') gt.update({ dayWidth: c.w });
          else if (k === 'ro') gt.update({ readOnly: c.ro });
          else if (k === 'groups' || k === 'lang') {
            const keep = new Map(gt.tasks.map((t) => [t.id, t]));
            gt.update({ tasks: gtTasks(c.lang, c.groups).map((t) => ({ ...t, start: keep.get(t.id)?.start ?? t.start, end: keep.get(t.id)?.end ?? t.end })), locale: th ? 'th-TH' : 'en-GB', words: th ? GT_TH : {} });
          }
        },
        code: (c) => tabsOf(`import { gantt } from '@gecko-ui-kit/components'
import { toast } from '@gecko-ui-kit/overlays'

const plan = gantt(document.querySelector('#plan'), {
  tasks: [
    { id: 'flows', name: ${q(c.lang === 'th' ? 'ผังเว็บและขั้นตอน' : 'Sitemap and flows')}, start: '2026-12-05', end: '2026-12-08', progress: 80,${c.groups ? ` group: ${q(c.lang === 'th' ? 'วางแผน' : 'Plan')},` : ''} who: 'Ploy' },
    { id: 'ui', name: ${q(c.lang === 'th' ? 'ออกแบบหน้าเว็บ' : 'Page designs')}, start: '2026-12-09', end: '2026-12-14', deps: ['flows'],${c.groups ? ` group: ${q(c.lang === 'th' ? 'ออกแบบ' : 'Design')},` : ''} color: '#e25577' },
    { id: 'live', name: ${q(c.lang === 'th' ? 'เปิดเว็บ' : 'Go live')}, start: '2026-12-29', milestone: true, deps: ['qa'] },
    // …
  ],${c.conflict === 'warn' ? `
  onConflict: 'warn',                       // don't move other tasks, just turn the arrow red` : `
  onConflict: 'push',                       // tasks that wait are pushed along`}${c.w !== 34 ? `
  dayWidth: ${c.w},                            // zoom` : ''}${c.ro ? `
  readOnly: true,` : ''}${c.lang === 'th' ? `
  locale: 'th-TH',
  words: ${GT_TH_LIT},` : ''}${c.ro ? '' : `
  onChange: (tasks, moved) => api.patch('/plans/launch', { tasks }),`}
  onOpen: (task) => openTask(task.id),
})

plan.scrollTo('2026-12-06')   // plan.tasks · plan.set(tasks) · plan.update({ dayWidth: 24 })`, `<!-- gantt() fills an empty element; it scrolls sideways inside, never the page -->
<div id="plan" class="gk-card gk-card--flush"></div>`,
          c.w !== 34 ? `/* dayWidth: ${c.w} sets --gk-gt-day on this chart. For every chart: */
.gk-gt { --gk-gt-day: ${c.w}px; }
@media (max-width: 640px) { .gk-gt { --gk-gt-day: 30px; --gk-gt-label: 128px; } }` : ''),
      },
      {
        title: 'A short plan',
        desc: 'Four tasks, no groups, a fixed range of two weeks. Turn the arrows off for a plain timeline.',
        stage: { height: 300, pad: true },
        controls: [
          { type: 'switch', key: 'links', label: 'Arrows', value: true },
          { type: 'switch', key: 'today', label: 'Today line', value: true },
        ],
        html: () => '<div class="gk-card gk-card--flush cp-gt"></div>',
        mount: (stage, c) => {
          const gt = C.gantt(stage.querySelector('.cp-gt'), {
            tasks: GT_SMALL.map(([id, name, a, b, progress, deps, milestone]) => ({ id, name, start: gtDay(a), end: gtDay(b), progress, deps, ...(milestone ? { milestone: true } : {}), color: milestone ? 'var(--gk-hue-amber)' : undefined })),
            from: gtDay(-3), to: gtDay(10), links: c.links, today: c.today ? new Date() : false,
          });
          return () => gt.destroy();
        },
        code: (c) => tabsOf(`import { gantt } from '@gecko-ui-kit/components'

gantt(document.querySelector('#photos-plan'), {
  tasks: [
    { id: 's1', name: 'Shoot the bike photos', start: '2026-12-08', end: '2026-12-10', progress: 60 },
    { id: 's2', name: 'Edit the photos', start: '2026-12-11', end: '2026-12-12', deps: ['s1'] },
    { id: 's3', name: 'Upload to the shop page', start: '2026-12-13', end: '2026-12-13', deps: ['s2'] },
    { id: 's4', name: 'Photos live', start: '2026-12-14', milestone: true, deps: ['s3'] },
  ],
  from: '2026-12-05', to: '2026-12-18',      // a fixed range (default: from the tasks)${c.links ? '' : `
  links: false,                             // no arrows`}${c.today ? '' : `
  today: false,                             // no red line`}
})`, '<div id="photos-plan" class="gk-card gk-card--flush"></div>'),
      },
    ],
    api: [
      ['gantt(el, { tasks, from, to, dayWidth, readOnly, onConflict, groups, links, today, scrollToToday, locale, sub, words, onChange, onOpen })', '<code>tasks</code>: <code>{ id, name, start, end, progress, deps, group, who, color, milestone }</code> with dates as <code>YYYY-MM-DD</code> (both days count). <code>deps</code>: ids this task waits for (finish → start). <code>onConflict</code>: <code>push</code> or <code>warn</code>. <code>dayWidth</code>: zoom in px. <code>onChange(tasks, changedTask)</code>.'],
      ['plan.tasks · plan.set(tasks) · plan.update(opts) · plan.scrollTo(date) · plan.from · plan.to · plan.destroy()', '<code>set</code> with the same tasks glides bars to their new days; <code>update</code> changes any option.'],
      ['words: { chart, task, today, milestone, day, days, done, tasks(n), pushed(n), late(name), hint }', 'Every text, for other languages.'],
    ],
    notes: '<p>Bars are buttons that say their name, dates, length and progress (and when they start before a task they wait for ends). <b>← / →</b> move a focused bar a day, <b>Shift + ← / →</b> change its end, <b>Enter</b> opens it. On a phone a sideways drag on a bar moves it and an up-and-down swipe scrolls the page. With reduced motion bars jump and the arrows are drawn at once.</p>',
  },
  /* ======================================================================= data › empty */
  empty: {
    title: 'Empty state',
    lead: 'What to show when a list has nothing in it yet: an icon, a short title, one line of help and, if it makes sense, a button to fix it.',
    examples: [
      {
        title: 'Empty state with an action',
        desc: 'Click the button to “create” the first item. The toast has an Undo that brings the empty state back.',
        stage: { height: 280 },
        controls: [
          { type: 'select', key: 'icon', label: 'Icon', options: [['box', 'Box'], ['calendar', 'Calendar'], ['people', 'People'], ['mail', 'Mail'], ['layers', 'Layers']], value: 'box' },
          { type: 'text', key: 'title', label: 'Title', value: 'No projects yet' },
          { type: 'text', key: 'body', label: 'Help text', value: 'Projects you create will show up here.' },
          { type: 'switch', key: 'action', label: 'Action button', value: true },
          { type: 'text', key: 'actionLabel', label: 'Button text', value: 'New project' },
        ],
        html: (c) => `<div class="cp-box cp-emptybox">${emptyOf(c)}</div>`,
        mount: (stage, c) => {
          const box = stage.querySelector('.cp-emptybox');
          box.addEventListener('click', (e) => {
            const b = e.target.closest('[data-act]'); if (!b) return;
            M.pop(b);
            box.innerHTML = projectList(['Untitled project']);
            M.rise(box.children, { y: 12 });
            O.toast('Project created', { undo: () => { if (!box.isConnected) return; box.innerHTML = emptyOf(c); M.rise(box.children, { y: 12 }); } });
          });
        },
        code: (c) => tabsOf(`import { empty, btn } from '@gecko-ui-kit/components'

list.innerHTML = empty(
  ${q(c.icon)},
  ${q(c.title)},
  ${q(c.body)},${c.action ? `\n  btn(${q(c.actionLabel)}, { variant: 'primary', icon: 'plus' }),` : ''}
)${c.action ? `\n\nlist.querySelector('.gk-btn').addEventListener('click', createProject)` : ''}`,
        C.empty(c.icon, esc(c.title), esc(c.body), c.action ? C.btn(esc(c.actionLabel), { variant: 'primary', icon: 'plus' }) : '')),
      },
      {
        title: 'No search results',
        desc: 'Type something that isn’t in the list, like “pizza”.',
        stage: { height: 340 },
        controls: [
          { type: 'switch', key: 'clear', label: '“Clear search” button', value: true },
        ],
        html: () => `<div class="cp-box"><div class="cp-form cp-form--full">${C.searchbox('Search projects…')}</div><div class="cp-results">${projectList(PROJECTS)}</div></div>`,
        mount: (stage, c) => {
          const input = stage.querySelector('.gk-searchbox input'), out = stage.querySelector('.cp-results');
          let wasEmpty = false;
          const filter = () => {
            const v = input.value.trim(), hits = PROJECTS.filter((p) => p.toLowerCase().includes(v.toLowerCase()));
            out.innerHTML = hits.length ? projectList(hits)
              : C.empty('search', `No projects match “${esc(v)}”`, 'Check the spelling or try a shorter word.', c.clear ? C.btn('Clear search', { size: 'sm', icon: 'close', attrs: 'data-clear' }) : '');
            if (!hits.length !== wasEmpty) M.rise(out.children, { y: 10, stagger: 0.03, duration: 0.5 });
            wasEmpty = !hits.length;
          };
          input.addEventListener('input', filter);
          out.addEventListener('click', (e) => { if (!e.target.closest('[data-clear]')) return; input.value = ''; filter(); input.focus(); say('Search cleared', { icon: 'refresh' }); });
        },
        code: (c) => tabsOf(`import { empty, btn } from '@gecko-ui-kit/components'

input.addEventListener('input', () => {
  const hits = projects.filter((p) => p.includes(input.value))
  list.innerHTML = hits.length
    ? hits.map(renderProject).join('')
    : empty('search', 'No projects match', 'Check the spelling or try a shorter word.'${c.clear ? `,
        btn('Clear search', { size: 'sm', icon: 'close' }))` : ')'}
})`, C.empty('search', 'No projects match', 'Check the spelling or try a shorter word.', c.clear ? C.btn('Clear search', { size: 'sm', icon: 'close' }) : '')),
      },
    ],
    api: [
      ['empty(icon, title, body, action)', 'A centred empty state. <code>title</code> and <code>body</code> are HTML (escape user text). <code>action</code> is any HTML, usually a <code>btn()</code>.'],
      ['rise(els, { y })', 'From <code>@gecko-ui-kit/motion</code>: bring the new content in gently when the list fills.'],
    ],
  },
};
