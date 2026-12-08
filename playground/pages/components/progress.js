/* Progress pages: the Components section 'progress' in nav.js. Each key is one of its sub-page ids.
   Helpers every Components page uses come from ./shared.js; the data below is only for these pages.
   See kit.js for the page definition format. */
import { M, C, O, icon, esc, people, q } from '../../kit.js';
import { lit, tabsOf, say, loadTone } from './shared.js';

/* Skeleton demo data */
const SK_STATUS = [['On shift', 'good'], ['Break', 'warn'], ['Off today', 'plain'], ['On shift', 'good'], ['On shift', 'good'], ['Off today', 'plain']];
const SK_HOURS = [38, 24, 32, 40, 16, 30];
const SK_COUNTS = [5, 3, 6];

/** The team as the real content for each look (n people). */
const skTeam = (look, avatar, n = 5) => {
  const ps = people.slice(0, n), st = (i) => C.tag(...SK_STATUS[i]);
  const who = (p) => (avatar ? C.cell(p, p.role) : `<span class="gk-cell__text"><b>${esc(p.name)}</b><small>${esc(p.role)}</small></span>`);
  if (look === 'table') {
    return `<table class="gk-table cp-sk-table"><thead><tr><th>Name</th><th>Status</th><th class="gk-r">Hours</th></tr></thead><tbody>${ps.map((p, i) => `<tr><td>${who(p)}</td><td>${st(i)}</td><td class="gk-r">${SK_HOURS[i]} h</td></tr>`).join('')}</tbody></table>`;
  }
  if (look === 'card') {
    return `<div class="cp-sk-people">${ps.map((p, i) => `<div class="cp-sk-person">${avatar ? C.av(p, 'lg') : ''}<b>${esc(p.name)}</b><small>${esc(p.role)}</small>${st(i)}</div>`).join('')}</div>`;
  }
  return `<ul class="cp-sk-list">${ps.map((p, i) => `<li>${who(p)}${st(i)}</li>`).join('')}</ul>`;
};

/** The row template shown in the code tab, per look. */
const SK_AV = 'const avatar = (p) => `<span class="gk-av">${p.initials}</span>`\n';
const skTeamCode = (look, avatar) => {
  const av = avatar ? '${avatar(p)}' : '';
  if (look === 'table') return { row: '(p) => `<tr><td>' + av + '${p.name}</td><td>${p.status}</td><td>${p.hours} h</td></tr>`', wrap: '`<table class="gk-table"><tbody>${rows}</tbody></table>`' };
  if (look === 'card') return { row: '(p) => `<div class="person">' + av + '<b>${p.name}</b><small>${p.role}</small></div>`', wrap: '`<div class="people">${rows}</div>`' };
  return { row: '(p) => `<li>' + av + '<b>${p.name}</b> <small>${p.role}</small></li>`', wrap: '`<ul class="team">${rows}</ul>`' };
};
const SK_SHOP = {
  en: { title: 'New in', add: 'Add', sample: 'Product name here', words: null, items: [['Canvas tote', 390, 'shirt', 'accent'], ['Ceramic mug', 250, 'coffee', 'warn'], ['Linen notebook', 180, 'book', 'good'], ['Scented candle', 320, 'sparkle', 'bad']] },
  th: { title: 'สินค้าใหม่', add: 'ใส่ตะกร้า', sample: 'ชื่อสินค้าตัวอย่าง', words: { loading: 'กำลังโหลดสินค้า…', loaded: 'โหลดสินค้าแล้ว' },
    items: [['กระเป๋าผ้าแคนวาส', 390, 'shirt', 'accent'], ['แก้วเซรามิก', 250, 'coffee', 'warn'], ['สมุดปกผ้าลินิน', 180, 'book', 'good'], ['เทียนหอม', 320, 'sparkle', 'bad']] },
};

/** One product card. With no item it is the template the custom skeleton reads (sample text keeps the shape). */
const skProd = (T, it, media) => `<article class="cp-sk-prod">${media ? `<div class="cp-sk-prod__img${it ? ` cp-sk-prod__img--${it[3]}` : ''}" data-sk>${it ? icon(it[2]) : ''}</div>` : ''}`
  + `<h4 data-sk>${esc(it ? it[0] : T.sample)}</h4><p data-sk>${it ? `฿${it[1]}` : '฿000'}</p>`
  + `<button type="button" class="gk-btn gk-btn--sm">${icon('plus')}<span>${esc(T.add)}</span></button></article>`;

/** The shop grid: a shuffled order each load so "Load again" shows a change. */
const skShop = (T, media, k = 0, template = false) => `<div class="cp-sk-grid">${T.items.map((_, i) => skProd(T, template ? null : T.items[(i + k) % T.items.length], media)).join('')}</div>`;

/** Put new products into the cards already on screen (the custom look keeps the markup). */
const skFill = (box, T, k) => box.querySelectorAll('.cp-sk-prod').forEach((el, i) => {
  const it = T.items[(i + k) % T.items.length], im = el.querySelector('.cp-sk-prod__img');
  el.querySelector('h4').textContent = it[0];
  el.querySelector('p').textContent = `฿${it[1]}`;
  if (im) { im.className = `cp-sk-prod__img cp-sk-prod__img--${it[3]}`; im.innerHTML = icon(it[2]); }
});

/* Alert demo data */
const AL_MSG = {
  info: { title: 'Unsaved changes', body: 'Save to publish them on your shop page.' },
  good: { title: 'Saved', body: 'Your changes are live.' },
  warn: { title: 'Almost out of space', body: 'You have used 90% of your photo storage. <a href="#">See plans</a>' },
  bad: { title: 'Couldn’t save', body: 'Check your connection and try again.' },
};

/** Buttons per tone: [label, primary] (the demo wires run). */
const AL_ACTS = { info: [['Save now', true], ['Discard', false]], good: [['Undo', false]], warn: [['Free up space', true]], bad: [['Try again', true]] };

/** Pretend server. */
const alWait = (ms = 900) => new Promise((ok) => setTimeout(ok, ms));

/** The actions for a tone, with demo run() handlers. */
const alActions = (tone, on) => (on ? AL_ACTS[tone].map(([label, primary]) => ({ label, primary, run: (a) => {
  if (label === 'Try again' || label === 'Save now') return alWait().then(() => a.update({ tone: 'good', ...AL_MSG.good, actions: alActions('good', true) }));
  if (label === 'Undo') { a.update({ tone: 'info', ...AL_MSG.info, actions: alActions('info', true) }); return null; }
  O.toast(label, { icon: 'info' }); return null;
} })) : []);
const AL_NET = {
  en: { app: 'Bookings', off: { title: 'You’re offline.', body: 'Changes will sync when you’re back online.' }, on: { title: 'Back online.', body: 'All changes synced.' }, retry: 'Retry now', words: null, close: 'Close',
    rows: ['Room 2 · 10:00 – 11:30', 'Studio · 13:00 – 14:00', 'Room 1 · 15:30 – 17:00'] },
  th: { app: 'การจอง', off: { title: 'ออฟไลน์อยู่', body: 'การเปลี่ยนแปลงจะซิงก์เมื่อกลับมาออนไลน์' }, on: { title: 'กลับมาออนไลน์แล้ว', body: 'ซิงก์การเปลี่ยนแปลงครบแล้ว' }, retry: 'ลองเชื่อมต่อ', words: { close: 'ปิด' }, close: 'ปิด',
    rows: ['ห้อง 2 · 10:00 – 11:30', 'สตูดิโอ · 13:00 – 14:00', 'ห้อง 1 · 15:30 – 17:00'] },
};

/** Demo buttons: show a tone (update in place, grow back if closed, a nudge if it is already showing). */
const alSay = (stage, c, tone) => {
  const a = stage.querySelector('.cp-al-slot').__al; if (!a) return;
  const same = a.open && a.tone === tone;
  a.update({ tone, ...AL_MSG[tone], ...(same ? {} : { actions: alActions(tone, c.acts) }) });
  if (!a.open) a.show(); else if (same) a.shake();
};

/** The actions as code lines, per tone. */
const AL_RUN = { 'Save now': 'save()', Discard: 'reset()', Undo: 'undo()', 'Free up space': "go('/storage')", 'Try again': 'save()' };
const alActsCode = (tone, pad = '  ') => AL_ACTS[tone].map(([l, p]) => `${pad}  { label: '${l}',${p ? ' primary: true,' : ''} run: () => ${AL_RUN[l]} },`).join('\n');

/* Wizard demo data */
const WZ_CART = [['qty1', 'Linen shirt', 'Size M · Sand', 890, '1', 'shirt'], ['qty2', 'Canvas tote', 'One size · Natural', 350, '2', 'tag']];
const WZ_PAY = [['transfer', 'wallet', 'Bank transfer', 'Pay from your banking app'], ['qr', 'phone', 'QR code', 'Scan it when you place the order'], ['cod', 'box', 'Pay on delivery', 'Cash or card at the door']];
const wzBaht = (n) => `฿${n.toLocaleString('en-US')}`;

/** Radio choice cards: a native radio group drawn as cards ([data-field] lets the wizard mark the group). */
const wzChoices = (name, opts, label) => `<div class="cp-wizard-choices" data-field role="radiogroup" aria-label="${esc(label)}">${opts.map(([v, ic, t, s]) => `<label class="cp-wizard-choice"><input type="radio" name="${name}" value="${esc(v)}" required><span class="cp-wizard-choice__ic">${icon(ic)}</span><span class="cp-wizard-choice__t"><b>${esc(t)}</b>${s ? `<small>${esc(s)}</small>` : ''}</span><i class="cp-wizard-choice__dot" aria-hidden="true"></i></label>`).join('')}</div>`;
const wzCheckoutSteps = (c, later) => [
  { id: 'cart', title: 'Cart', sub: '2 items',
    content: `<div class="cp-wizard-cart">${WZ_CART.map(([name, t, s, price, qty, ic]) => `<div class="cp-wizard-item"><span class="cp-wizard-item__ic">${icon(ic)}</span><span class="cp-wizard-item__t"><b>${t}</b><small>${s} · ${wzBaht(price)}</small></span>${C.select(['0', '1', '2', '3', '4'], qty, `name="${name}" aria-label="Quantity of ${t}"`)}</div>`).join('')}
      <label class="cp-wizard-opt">${C.chk(false, 'Gift wrap', 'data-name="gift"')}<span>Gift wrap <small>+ ฿40</small></span></label></div>`,
    validate: (p) => {
      const qty = [...p.querySelectorAll('select')];
      if (qty.some((s) => +s.value > 0)) return true;
      qty[0].setAttribute('aria-invalid', 'true');
      return 'Your cart is empty — pick at least one item.';
    } },
  { id: 'delivery', title: 'Delivery', sub: 'Where it goes',
    content: C.field('Full name', C.input({ value: 'Pim Wong', a: 'name="name" autocomplete="name"' }))
      + C.field('Phone', C.input({ type: 'tel', placeholder: '081 234 5678', a: 'name="phone" autocomplete="tel" inputmode="tel"' }), 'We text you when it ships.')
      + `<div class="cp-wizard-row">${C.field('Address', C.input({ value: '12 Garden Road, Floor 3', a: 'name="address" autocomplete="street-address"' }))}${C.field('Postcode', C.input({ value: '10110', a: 'name="postcode" inputmode="numeric" maxlength="5" autocomplete="postal-code"' }))}</div>`,
    validate: (p) => {
      const rules = [['name', (v) => v.trim().length > 1, 'Enter the name for the parcel.'], ['phone', (v) => /^0\d{8,9}$/.test(v.replace(/\D/g, '')), 'Enter a phone number like 081 234 5678.'],
        ['address', (v) => v.trim().length > 5, 'Enter the delivery address.'], ['postcode', (v) => /^\d{5}$/.test(v.trim()), 'A postcode has 5 digits.']];
      for (const [name, ok, msg] of rules) { const f = p.querySelector(`[name="${name}"]`); if (!ok(f.value)) { f.setAttribute('aria-invalid', 'true'); return msg; } }
      if (!c.fail) return true;
      return new Promise((done) => later(() => { p.querySelector('[name="postcode"]').setAttribute('aria-invalid', 'true'); done('Sorry — we don’t deliver to this postcode yet.'); }, 1100));
    } },
  { id: 'payment', title: 'Payment', sub: 'How you pay', content: wzChoices('pay', WZ_PAY, 'Payment method') },   // no validate: the browser checks “required”
  { id: 'review', title: 'Review', sub: 'Check and place', content: '<div class="cp-wizard-review"></div>' },
];

/** Fill the review step from what was typed. */
const wzReview = (box, v) => {
  const items = WZ_CART.map(([name, t, , price]) => [t, +v[name] || 0, price]).filter(([, q]) => q);
  const total = items.reduce((a, [, q, p]) => a + q * p, 0) + (v.gift ? 40 : 0);
  const pay = WZ_PAY.find(([id]) => id === v.pay);
  box.innerHTML = `<dl><div><dt>Items</dt><dd>${items.map(([t, q]) => `${q} × ${esc(t)}`).join('<br>')}${v.gift ? '<br>Gift wrap' : ''}</dd></div>`
    + `<div><dt>Deliver to</dt><dd>${esc(v.name)}<br>${esc(v.address)} ${esc(v.postcode)}<br>${esc(v.phone)}</dd></div>`
    + `<div><dt>Pay by</dt><dd>${pay ? esc(pay[2]) : '—'}</dd></div>`
    + `<div class="cp-wizard-total"><dt>Total</dt><dd>${wzBaht(total)}</dd></div></dl>`;
};
const WZ_T = {
  en: { email: 'Email', emailHint: 'Try taken@example.com to see a server error.', display: 'Display name', displayPh: 'What should we call you?',
    role: 'What do you do?', roles: [['owner', 'store', 'I run the place', ''], ['lead', 'people', 'I lead a team', ''], ['staff', 'user', 'I work shifts', '']],
    weekly: 'Weekly summary by email', bookings: 'A message for every new booking',
    badEmail: 'That email doesn’t look right.', noName: 'Pick a name to show to your team.', taken: 'That email already has an account.', noRole: 'Pick the one closest to you.',
    steps: [['Account', 'Email and name'], ['About you', 'So we can set things up'], ['Updates', '']], words: { finish: 'Create account', done: 'You’re in', doneText: 'We sent a link to your email — open it to confirm.' } },
  th: { email: 'อีเมล', emailHint: 'ลองพิมพ์ taken@example.com เพื่อดูข้อความจากเซิร์ฟเวอร์', display: 'ชื่อที่แสดง', displayPh: 'ให้ทีมเรียกคุณว่าอะไร',
    role: 'คุณทำหน้าที่อะไร', roles: [['owner', 'store', 'เจ้าของร้าน', ''], ['lead', 'people', 'หัวหน้าทีม', ''], ['staff', 'user', 'พนักงานเข้ากะ', '']],
    weekly: 'สรุปรายสัปดาห์ทางอีเมล', bookings: 'แจ้งเตือนทุกครั้งที่มีการจองใหม่',
    badEmail: 'รูปแบบอีเมลยังไม่ถูกต้อง', noName: 'ตั้งชื่อที่จะให้ทีมเห็นก่อนนะ', taken: 'อีเมลนี้มีบัญชีอยู่แล้ว', noRole: 'เลือกข้อที่ใกล้เคียงกับคุณที่สุด',
    steps: [['บัญชี', 'อีเมลและชื่อ'], ['เกี่ยวกับคุณ', 'เพื่อจัดหน้าให้เหมาะกับคุณ'], ['การแจ้งเตือน', '']],
    words: { next: 'ถัดไป', back: 'ย้อนกลับ', finish: 'สมัครสมาชิก', step: (i, n) => `ขั้นที่ ${i} จาก ${n}`, done: 'สมัครเรียบร้อย', doneText: 'เราส่งลิงก์ยืนยันไปที่อีเมลของคุณแล้ว เปิดเพื่อยืนยันได้เลย',
      optional: 'ไม่บังคับ', completed: 'เสร็จแล้ว', locked: 'ยังไปไม่ได้', busy: 'กำลังตรวจสอบ…', invalid: 'กรุณาตรวจสอบข้อมูลในขั้นนี้', label: 'ขั้นตอนการสมัคร' } },
};
const wzSignupSteps = (T, c, later) => [
  { id: 'account', title: T.steps[0][0], sub: T.steps[0][1],
    content: C.field(T.email, C.input({ type: 'email', placeholder: 'you@example.com', a: 'name="email" autocomplete="email"' }), T.emailHint)
      + C.field(T.display, C.input({ placeholder: T.displayPh, a: 'name="display" autocomplete="nickname"' })),
    validate: (p) => {
      const email = p.querySelector('[name="email"]'), name = p.querySelector('[name="display"]');
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim())) { email.setAttribute('aria-invalid', 'true'); return T.badEmail; }
      if (!name.value.trim()) { name.setAttribute('aria-invalid', 'true'); return T.noName; }
      if (!c.check) return true;
      return new Promise((done) => later(() => {
        if (/^taken@/i.test(email.value.trim())) { email.setAttribute('aria-invalid', 'true'); done(T.taken); } else done(true);
      }, 1000));
    } },
  { id: 'about', title: T.steps[1][0], sub: T.steps[1][1],
    content: `<p class="cp-wizard-q">${esc(T.role)}</p>${wzChoices('role', T.roles, T.role)}`,
    validate: (p) => { if (p.querySelector('[name="role"]:checked')) return true; p.querySelector('[name="role"]').setAttribute('aria-invalid', 'true'); return T.noRole; } },
  { id: 'updates', title: T.steps[2][0], optional: true,
    content: `<label class="cp-wizard-opt cp-wizard-opt--sw">${C.sw(true, T.weekly, 'data-name="weekly"')}<span>${esc(T.weekly)}</span></label>`
      + `<label class="cp-wizard-opt cp-wizard-opt--sw">${C.sw(false, T.bookings, 'data-name="bookings"')}<span>${esc(T.bookings)}</span></label>` },
];

/* ---------------- spinner: a bookings list that reloads, in two languages ---------------- */
const SPN_T = {
  en: { title: 'Today’s bookings', refresh: 'Refresh', refreshing: 'Refreshing…', loading: 'Loading bookings…', short: 'Loading…', done: 'Up to date',
    rows: [['09:00', 'Scooter 125', 'Somchai'], ['10:30', 'City bike', 'Anna K.'], ['13:00', 'Scooter 160', 'Nok'], ['16:15', 'Step-through 110', 'Tom']] },
  th: { title: 'การจองวันนี้', refresh: 'รีเฟรช', refreshing: 'กำลังรีเฟรช…', loading: 'กำลังโหลดรายการจอง…', short: 'กำลังโหลด…', done: 'อัปเดตแล้ว',
    rows: [['09:00', 'สกู๊ตเตอร์ 125', 'สมชาย'], ['10:30', 'จักรยาน', 'แอนนา'], ['13:00', 'สกู๊ตเตอร์ 160', 'นก'], ['16:15', 'รถครอบครัว 110', 'ต้อม']] },
};

/** Three or four of the rows (in time order), different each time so a refresh visibly changes something. */
const spnRows = (T, drop = (Math.random() * (T.rows.length + 1)) | 0) => T.rows.filter((r, i) => i !== drop).map(([t, what, who]) => `<li><b>${t}</b><span>${esc(what)}</span><small>${esc(who)}</small></li>`).join('');
const SPN_LABEL = { hidden: '', beside: 'Loading…', under: 'Loading…' };

/* ---------------- progress ---------------- */
const STEP_SETS = { 3: ['Details', 'Review', 'Done'], 4: ['Account', 'Team', 'Plan', 'Done'], 5: ['Account', 'Team', 'Plan', 'Billing', 'Done'] };
const STEP_ROW = { long: ['Cart', 'Details', 'Delivery', 'Payment', 'Done'], short: ['Details', 'Review', 'Done'] };
const gb = (v) => `${(v * 0.2).toFixed(1)} GB of 20 GB`;
const meterBox = (c) => `<div class="cp-box"><div class="cp-meter__top"><span>Storage used</span><b>${C.num(c.value, '', '%')}</b></div>${C.meter(c.value / 100, c.tone)}<small class="cp-note cp-gb">${gb(c.value)}</small></div>`;
const ringBox = (c) => `<div class="cp-col">${C.ring(c.value / 100, c.size, c.stroke, C.num(c.value, '', '%'))}<small class="cp-note">Profile complete</small></div>`;
const BUDGET = [['Kitchen', 0.42], ['Bar', 0.78], ['Floor', 0.93], ['Delivery', 0.61]];
const budgetRow = ([n, f], c, cls) => `<div class="${cls}"><span>${n}</span>${C.meter(f, c.auto ? loadTone(f) : '')}${c.label === 'pct' ? `<small>${Math.round(f * 100)}%</small>` : ''}</div>`;
const GOALS = [['Shifts filled', 0.92], ['Training', 0.6], ['Reviews', 0.35]];
const ringStroke = (size) => Math.max(3, Math.round(size / 9));

/* ======================= Progress: tracker, segmented, completeness, goal, background task, upload queue, usage, time left (0.38.0) ======================= */

/* progress pages (tracker, segbar, completeness, goal): small helpers */
const hWordsLit = (w, pad = '  ') => `{\n${pad}  ${Object.entries(w).map(([k, v]) => `${k}: ${q(v)}`).join(`,\n${pad}  `)},\n${pad}}`;
const hBaht = (n) => `฿${Math.round(n).toLocaleString('en-US')}`;

/* status tracker page data */
const TK_TH = { label: 'สถานะการเช่า', done: 'เสร็จแล้ว', now: 'ตอนนี้', todo: 'ยังไม่ถึง', warn: 'ล่าช้า', bad: 'มีปัญหา', expected: 'คาดว่าภายใน {time}', moved: 'ตอนนี้: {label}' };
const TK_RENT = {
  en: [['booked', 'Booked', 'Mon 3 Dec, 10:24', 'Honda Click 125'], ['out', 'Picked up', 'Tue 4 Dec, 09:12', 'Nimman shop, Chiang Mai'], ['use', 'In use', 'Since Tue 09:12', '3 days left'], ['back', 'Returned', 'Due Fri 7 Dec, 18:00', 'Same shop']],
  th: [['booked', 'จองแล้ว', 'จ. 3 ธ.ค. 10:24', 'ฮอนด้า คลิก 125'], ['out', 'รับรถแล้ว', 'อ. 4 ธ.ค. 09:12', 'ร้านนิมมาน เชียงใหม่'], ['use', 'กำลังใช้งาน', 'ตั้งแต่ อ. 09:12', 'เหลืออีก 3 วัน'], ['back', 'คืนรถแล้ว', 'กำหนด ศ. 7 ธ.ค. 18:00', 'ร้านเดิม']],
};
const TK_LATE = { en: '25 min late', th: 'ช้าไป 25 นาที' };
const tkRent = (c) => TK_RENT[c.lang].map(([id, label, time, sub]) => ({ id, label, time, sub, ...(c.late && id === 'out' ? { flag: 'warn', note: TK_LATE[c.lang] } : {}) }));
const TK_SHIP = [
  { id: 'ordered', label: 'Ordered', time: 'Sat 10:02', sub: 'Sony A7 IV kit, 5 days' },
  { id: 'packed', label: 'Packed', time: 'Sat 14:40', sub: 'Phuket Camera Rent' },
  { id: 'out', label: 'Out for delivery', time: 'Sun 08:15', expected: 'Sun 12:00' },
  { id: 'done', label: 'Delivered', expected: 'Sun 12:00', sub: 'Patong, Phuket' },
];
const TK_ISSUE = { warn: 'Rain on the road: about 30 min late', bad: 'Address not found: call the rider' };
const tkShip = (c) => TK_SHIP.map((s) => {
  const t = { ...s };
  if (!c.expected) delete t.expected;
  if (s.id === 'out' && c.issue) { t.flag = c.issue; t.note = TK_ISSUE[c.issue]; }
  return t;
});

/* segmented progress page data */
const SGB_SLIDES = [
  { en: 'Honda Click 125 · front', th: 'ฮอนด้า คลิก 125 · ด้านหน้า', ic: 'moto', bg: 'linear-gradient(135deg,#2b5876,#4e4376)' },
  { en: 'Under-seat storage fits a helmet', th: 'ใต้เบาะใส่หมวกได้หนึ่งใบ', ic: 'box', bg: 'linear-gradient(135deg,#355c4a,#0f9f9a)' },
  { en: 'Two helmets come with it', th: 'มีหมวกกันน็อกให้สองใบ', ic: 'user', bg: 'linear-gradient(135deg,#8e3b5f,#e25577)' },
  { en: 'Pick up in Nimman, Chiang Mai', th: 'รับรถที่นิมมาน เชียงใหม่', ic: 'pin', bg: 'linear-gradient(135deg,#7a4b12,#e39a14)' },
  { en: '฿250 a day, deposit ฿1,000', th: 'วันละ ฿250 มัดจำ ฿1,000', ic: 'wallet', bg: 'linear-gradient(135deg,#3b3f8f,#5b4cf0)' },
];
const SGB_STEPS = { en: ['Bike', 'Dates', 'Extras', 'Pay'], th: ['เลือกรถ', 'วันที่', 'ของเสริม', 'ชำระเงิน'] };
const SGB_TH = { step: 'ขั้นที่ {n} จาก {total}', label: 'ความคืบหน้าการจอง', steps: 'ขั้นตอน', goTo: 'ไปขั้นที่ {n}', pause: 'หยุด', play: 'เล่น' };
const sgbSlide = (stage, i, lang = 'en') => {
  const s = SGB_SLIDES[i], box = stage.querySelector('.cp-sgb-story'); if (!box || !s) return;
  box.style.background = s.bg;
  box.querySelector('.cp-sgb-story__pic').innerHTML = icon(s.ic);
  box.querySelector('.cp-sgb-story__cap').textContent = s[lang];
  if (!M.RM()) M.gsap.fromTo(box.querySelector('.cp-sgb-story__pic'), { scale: 0.85, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.4, ease: 'back.out(1.8)', clearProps: 'all' });
};

/* completeness page data */
const CPL_OWNER = {
  en: [['phone', 'Verify your phone', 15, true], ['photo', 'Add a profile photo', 25, false, 'Renters book faces they can see'], ['id', 'Upload your ID card', 30, false], ['bank', 'Add a bank account for payouts', 20, true], ['bio', 'Write a short bio', 10, false]],
  th: [['phone', 'ยืนยันเบอร์โทร', 15, true], ['photo', 'ใส่รูปโปรไฟล์', 25, false, 'ผู้เช่ามักจองกับเจ้าของที่เห็นหน้า'], ['id', 'อัปโหลดบัตรประชาชน', 30, false], ['bank', 'เพิ่มบัญชีรับเงิน', 20, true], ['bio', 'เขียนแนะนำตัวสั้น ๆ', 10, false]],
};
const cplOwner = (lang) => CPL_OWNER[lang].map(([id, label, weight, done, sub]) => ({ id, label, weight, done, ...(sub ? { sub } : {}) }));
const CPL_TH = { title: 'โปรไฟล์เจ้าของรถ', pct: 'ครบ {p}%', next: '{label}: +{p}%', gain: '+{p}%', done: 'ทำแล้ว', todo: 'ยังไม่ได้ทำ', complete: 'โปรไฟล์ครบแล้ว', allDone: 'กรอกข้อมูลครบทุกอย่าง', show: 'ดูรายละเอียด', hide: 'ซ่อนรายละเอียด' };
const CPL_LISTING = [['photos', 'Add 4 photos of the bike', 30], ['price', 'Set the day price', 20], ['desc', 'Describe the bike', 20], ['pickup', 'Choose a pickup point', 15], ['docs', 'Upload the insurance papers', 15]];
const CPL_STATE = { start: ['price'], half: ['price', 'desc', 'pickup'], done: ['photos', 'price', 'desc', 'pickup', 'docs'] };
const cplListing = (state) => CPL_LISTING.map(([id, label, weight]) => ({ id, label, weight, done: CPL_STATE[state].includes(id) }));

/* goal bar page data */
const GB_TH = { label: 'รายได้ค่าเช่า', of: 'จาก {target}', toGo: 'อีก {amount}', reached: 'ถึงเป้าแล้ว', overGoal: 'เกินเป้า {amount}', left: 'เหลือ {amount}', overBudget: 'เกินงบ {amount}', target: 'เป้า', budget: 'งบ', expected: 'ควรถึง', ahead: 'นำแผน {amount}', behind: 'ช้ากว่าแผน {amount}', onPlan: 'ตามแผน' };
const GB_MILES = { en: [{ at: 20000, label: 'Bronze' }, { at: 40000, label: 'Silver' }], th: [{ at: 20000, label: 'ทองแดง' }, { at: 40000, label: 'เงิน' }] };

/* ================= Progress (group i): background task · upload queue · usage bar · time left ================= */

/* --- background task --- */
const BGT_TH = {
  working: 'กำลังทำงาน…', cancel: 'ยกเลิก', minimize: 'ย่อ', close: 'ปิด', done: 'เสร็จแล้ว', failed: 'มีบางอย่างผิดพลาด', failedShort: 'ไม่สำเร็จ', retry: 'ลองใหม่',
  left: (t) => `เหลืออีกประมาณ ${t}`, sec: (n) => `${n} วินาที`, min: (n) => `${n} นาที`, hour: (h, m) => `${h} ชม. ${m} นาที`,
  show: (t, s) => `${t}, ${s} แสดงรายละเอียด`, sayStart: (t) => `เริ่ม${t}`, sayAt: (t, p) => `${t}: ${p}%`, sayDone: (t) => `${t}: เสร็จแล้ว`, sayFailed: (t, w) => `${t} ไม่สำเร็จ ${w}`,
};
const BGT_TH_LIT = `{
    cancel: 'ยกเลิก', minimize: 'ย่อ', close: 'ปิด', done: 'เสร็จแล้ว', retry: 'ลองใหม่',
    left: (t) => \`เหลืออีกประมาณ \${t}\`, min: (n) => \`\${n} นาที\`, sec: (n) => \`\${n} วินาที\`,
    // … every word is listed in the README
  }`;

/** waits ms, or stops at once when the task is cancelled */
const bgtWait = (ms, signal) => new Promise((ok, no) => {
  const t = setTimeout(ok, ms);
  signal?.addEventListener('abort', () => { clearTimeout(t); no(new Error('cancelled')); }, { once: true });
});
const BGT_JOBS = [
  { title: 'Uploading 24 photos of Honda Click…', icon: 'image', n: 24, unit: 'photos', speed: 260, action: 'View album' },
  { title: 'Syncing bookings with Google Calendar…', icon: 'calendar', n: 0, unit: '', speed: 0, action: '' },
  { title: 'Building invoice INV-2041 (PDF)…', icon: 'file', n: 12, unit: 'pages', speed: 380, action: 'Open file' },
  { title: 'Backing up camera rentals…', icon: 'box', n: 30, unit: 'records', speed: 180, action: '', fail: true },
];
let bgtNext = 0;
const bgtRun = (job, words) => async (task) => {
  const fail = job.fail ? Math.floor(job.n * 0.6) : -1;
  if (!job.n) { await bgtWait(3600, task.signal); return; }    // can't tell how far: just wait
  for (let i = 1; i <= job.n; i++) {
    await bgtWait(job.speed * (0.6 + Math.random() * 0.8), task.signal);
    if (i === fail) { job.fail = false; throw new Error('The server did not answer'); }
    task.progress(i / job.n, words ? `${i} จาก ${job.n}` : `${i} of ${job.n} ${job.unit}`);
  }
};

/* --- upload queue --- */
const UQ_FILES = [
  ['click-125-front.jpg', 2.6e6, 'image/jpeg'], ['click-125-side.jpg', 3.1e6, 'image/jpeg'], ['rental-contract.pdf', 1.4e6, 'application/pdf'],
  ['walkaround-video.mp4', 7.8e6, 'video/mp4'], ['price-list.xlsx', 0.4e6, 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'],
  ['insurance-docs.zip', 4.2e6, 'application/zip'], ['fuji-xt4-kit.jpg', 2.2e6, 'image/jpeg'], ['tent-doi-inthanon.jpg', 3.4e6, 'image/jpeg'],
  ['phuket-shop-map.png', 1.1e6, 'image/png'], ['id-card-scan.pdf', 0.9e6, 'application/pdf'],
];
let uqNext = 0;
const uqTake = (n) => Array.from({ length: n }, () => { const [name, size, type] = UQ_FILES[uqNext++ % UQ_FILES.length]; return { name, size, type }; });

/** A pretend upload at about 0.7–1.6 MB/s. With `flaky`, the first try of every 4th file breaks half way. */
const uqFake = (flaky) => {
  const broken = new Set();
  let k = 0;
  return (file, { progress, signal, resumeFrom }) => new Promise((ok, no) => {
    const bps = 7e5 + Math.random() * 9e5, breakAt = flaky && ++k % 4 === 2 && !broken.has(file.name) ? 0.4 + Math.random() * 0.3 : 2;
    let p = resumeFrom || 0;
    const t = setInterval(() => {
      p = Math.min(1, p + (bps * 0.2) / Math.max(1, file.size));
      if (p >= breakAt) { clearInterval(t); broken.add(file.name); no(new Error('Connection lost')); return; }
      progress(p);
      if (p >= 1) { clearInterval(t); ok({ url: `/files/${file.name}` }); }
    }, 200);
    signal.addEventListener('abort', () => { clearInterval(t); no(new Error('aborted')); }, { once: true });
  });
};
const UQ_TH = {
  label: 'อัปโหลด', empty: 'ยังไม่มีไฟล์', uploading: (k, n, p) => `กำลังอัปโหลด ${k} จาก ${n} · ${p}%`, paused: (d, n) => `หยุดไว้ · เสร็จ ${d} จาก ${n}`,
  allDone: (n) => `อัปโหลดครบ ${n} ไฟล์`, someFailed: (d, f) => `สำเร็จ ${d} · ไม่สำเร็จ ${f}`, sizes: (d, t) => `${d} จาก ${t}`, left: (t) => `เหลือ ${t}`,
  sec: (n) => `${n} วินาที`, min: (n) => `${n} นาที`, hour: (h, m) => `${h} ชม. ${m} นาที`, queued: 'รอคิว', pausedRow: 'หยุดไว้', done: 'อัปโหลดแล้ว', failed: 'ไม่สำเร็จ',
  total: 'ไฟล์ทั้งหมด', pauseAll: 'หยุดทั้งหมด', resumeAll: 'ทำต่อทั้งหมด', cancelAll: 'ยกเลิกทั้งหมด', collapse: 'ซ่อนรายการ', expand: 'แสดงรายการ',
  pause: (n) => `หยุด ${n}`, resume: (n) => `ทำต่อ ${n}`, retry: (n) => `ลองใหม่ ${n}`, remove: (n) => `เอา ${n} ออก`, doneGroup: (n) => `เสร็จแล้ว ${n} ไฟล์`,
  sayDone: (n) => `อัปโหลด ${n} แล้ว`, sayFailed: (n, w) => `${n} ไม่สำเร็จ ${w}`, sayAll: (n) => `อัปโหลดครบทั้ง ${n} ไฟล์`, sayAdded: (n) => `เพิ่ม ${n} ไฟล์เข้าคิว`,
};
const UQ_TH_LIT = `{
    uploading: (k, n, pct) => \`กำลังอัปโหลด \${k} จาก \${n} · \${pct}%\`,
    allDone: (n) => \`อัปโหลดครบ \${n} ไฟล์\`, queued: 'รอคิว', done: 'อัปโหลดแล้ว',
    pauseAll: 'หยุดทั้งหมด', resumeAll: 'ทำต่อทั้งหมด', cancelAll: 'ยกเลิกทั้งหมด',
    doneGroup: (n) => \`เสร็จแล้ว \${n} ไฟล์\`,
    // … every word is listed in the README
  }`;
const UQ_XHR = `// your upload: report progress, stop when the signal aborts (pause / remove / cancel)
const upload = (file, { progress, signal }) => new Promise((ok, fail) => {
  const x = new XMLHttpRequest()
  x.open('POST', '/api/listing-files')
  x.upload.onprogress = (e) => progress(e.loaded, e.total)
  x.onload = () => (x.status < 300 ? ok(JSON.parse(x.responseText)) : fail(new Error(x.statusText)))
  x.onerror = () => fail(new Error('Connection lost'))
  signal.addEventListener('abort', () => x.abort())
  const body = new FormData(); body.append('file', file); x.send(body)
})`;

/* --- usage bar --- */
const GBy = 1024 ** 3;
const US_PARTS = [
  { id: 'photos', label: 'Photos', value: 4.6 * GBy },
  { id: 'video', label: 'Video', value: 3.2 * GBy },
  { id: 'docs', label: 'Documents', value: 1.3 * GBy },
  { id: 'other', label: 'Other', value: 0.7 * GBy, color: 'var(--gk-hue-slate)' },
];
const US_TH_LABELS = { photos: 'รูปภาพ', video: 'วิดีโอ', docs: 'เอกสาร', other: 'อื่น ๆ' };
const US_TH = { label: 'พื้นที่จัดเก็บ', used: (u, t) => `ใช้ไป ${u} จาก ${t}`, usedOnly: (u) => `ใช้ไป ${u}`, left: (n) => `เหลือ ${n}`, over: (n) => `เกินโควตา ${n}`, full: 'เต็มแล้ว', free: 'ว่าง', part: (l, a, p) => `${l}: ${a} (${p}%)` };
const US_TH_LIT = `{ label: 'พื้นที่จัดเก็บ', used: (u, t) => \`ใช้ไป \${u} จาก \${t}\`, left: (n) => \`เหลือ \${n}\`,
           over: (n) => \`เกินโควตา \${n}\`, full: 'เต็มแล้ว', free: 'ว่าง' }`;
const usParts = (c, extra = 0) => US_PARTS.map((p) => ({ ...p, label: c.lang === 'th' ? US_TH_LABELS[p.id] : p.label, value: p.value + (p.id === 'video' ? extra : 0) }));
const US_ADS = [
  { id: 'boost', label: 'Boosted listings', value: 1250 },
  { id: 'top', label: 'Top of search', value: 880 },
  { id: 'banner', label: 'Home banner', value: 1600 },
  { id: 'mail', label: 'Newsletter slot', value: 420 },
];
const US_FMT = { credits: (n) => `${Math.round(n).toLocaleString()} credits`, baht: (n) => `฿${Math.round(n).toLocaleString()}` };

/* --- time left --- */
const TLF_TH = {
  units: { d: ' วัน', h: ' ชม.', m: ' น.', s: ' วิ' }, left: 'เหลือ', late: 'เกินเวลา', ended: 'หมดเวลา', label: (t) => `คืนภายใน ${t}`,
  days: (n) => `${n} วัน`, hours: (n) => `${n} ชั่วโมง`, minutes: (n) => `${n} นาที`, lessThanMinute: 'ไม่ถึงนาที',
  leftLong: (t) => `เหลือ ${t}`, lateLong: (t) => `เกินมา ${t}`, warnSay: (t) => `เหลือเวลาอีกแค่ ${t}`, endSay: 'หมดเวลาแล้ว',
};
const TLF_TH_LIT = `{
    units: { d: ' วัน', h: ' ชม.', m: ' น.', s: ' วิ' }, left: 'เหลือ', late: 'เกินเวลา',
    label: (time) => \`คืนภายใน \${time}\`,
    // … every word is listed in the README
  }`;
const TLF_MIN = 6e4;

// [who, what, started (min ago), ends (min from now)]
const TLF_RENTALS = [
  ['Somchai', 'Honda Click 125', 180, 135],
  ['Anna K.', 'Fuji X-T4 kit', 290, 9],
  ['Mark T.', '2-person tent', 1440, -12],
];
const tlfLabel = (c, end) => (c.label === 'none' ? false : c.label === 'text' ? (c.lang === 'th' ? 'คืนที่ร้านนิมมาน' : 'Return at the Nimman shop') : undefined);

/* ---------------- typing indicator page data ---------------- */
const TY_NAMES = ['Pim', 'Mali', 'Arthit'];
const tyText = (n) => (n.length === 0 ? 'Typing…' : n.length === 1 ? `${n[0]} is typing…` : n.length === 2 ? `${n[0]} and ${n[1]} are typing…` : 'Several people are typing…');
const TY_T = {
  en: {
    shop: 'Corner Café', online: 'Replies in minutes', hello: 'Hi! How can we help?',
    chat: [['Are you open today?', 'Yes! 8 am to 6 pm.'], ['Do you have oat milk?', 'We do, at no extra cost.'], ['Can I book a table for 4?', 'Sure — what time works for you?']],
  },
  th: {
    shop: 'ร้านกาแฟหัวมุม', online: 'ตอบภายในไม่กี่นาที', hello: 'สวัสดีค่ะ มีอะไรให้ช่วยไหมคะ',
    chat: [['วันนี้ร้านเปิดไหมคะ', 'เปิดค่ะ 8 โมงเช้าถึง 6 โมงเย็น'], ['มีนมโอ๊ตไหมคะ', 'มีค่ะ ไม่คิดเพิ่มด้วย'], ['จองโต๊ะ 4 คนได้ไหมคะ', 'ได้เลยค่ะ สะดวกกี่โมงคะ']],
    words: { anon: 'กำลังพิมพ์…', one: (n) => `${n} กำลังพิมพ์…`, two: (a, b) => `${a} และ ${b} กำลังพิมพ์…`, many: () => 'หลายคนกำลังพิมพ์…' },
  },
};

export default {
  /* ======================================================================= progress › meter */
  meter: {
    title: 'Meter',
    lead: 'A meter is a bar that shows how full something is — storage used, budget spent, a task half done. It starts empty and fills with motion when <code>animateBits</code> runs.',
    examples: [
      {
        title: 'Meter',
        desc: 'Drag the value. The bar and the number glide to it.',
        stage: { height: 180 },
        controls: [
          { type: 'range', key: 'value', label: 'Value', min: 0, max: 100, step: 1, value: 64, unit: '%' },
          { type: 'seg', key: 'tone', label: 'Tone', options: [['', 'Accent'], ['good', 'Good'], ['warn', 'Warn'], ['bad', 'Bad']], value: '' },
        ],
        html: (c) => meterBox(c),
        mount: (stage) => { C.animateBits(stage); },
        update: (stage, c) => {
          const m = stage.querySelector('.gk-meter'); if (!m) return;
          m.className = `gk-meter ${c.tone ? 'gk-is-' + c.tone : ''}`;
          M.g.to(m.querySelector('i'), { scaleX: c.value / 100, duration: M.D(0.6), ease: 'expo.out', overwrite: true });
          M.count(stage.querySelector('[data-count]'), c.value, (v) => `${Math.round(v)}%`, { duration: 0.6 });
          stage.querySelector('.cp-gb').textContent = gb(c.value);
        },
        code: (c) => tabsOf(`import { meter, animateBits } from '@gecko-ui-kit/components'

bar.innerHTML = meter(${c.value / 100}${c.tone ? `, ${q(c.tone)}` : ''})
animateBits(bar)   // fills from 0 to ${c.value}%`, C.meter(c.value / 100, c.tone)),
      },
      {
        title: 'Budget per team',
        desc: 'A list of bars that fill one after another. With “Colour by level” on, bars turn orange past 75% and red past 90%.',
        stage: { height: 260 },
        controls: [
          { type: 'switch', key: 'auto', label: 'Colour by level', value: true },
          { type: 'seg', key: 'label', label: 'Number', options: [['pct', 'Percent'], ['none', 'None']], value: 'pct' },
        ],
        html: (c) => `<div class="cp-box cp-stack">${BUDGET.map((b) => budgetRow(b, c, 'cp-budget')).join('')}</div>`,
        mount: (stage) => { C.animateBits(stage); },
        code: (c) => tabsOf(`import { meter, animateBits } from '@gecko-ui-kit/components'
${c.auto ? `
const tone = (f) => (f > 0.9 ? 'bad' : f > 0.75 ? 'warn' : 'good')   // colour by level` : ''}
// teams = [{ name: 'Kitchen', used: 0.42 }, …]
list.innerHTML = teams.map((t) => \`<div class="gk-row">
  <span>\${t.name}</span>\${meter(t.used${c.auto ? ', tone(t.used)' : ''})}${c.label === 'pct' ? '<small>${Math.round(t.used * 100)}%</small>' : ''}
</div>\`).join('')
animateBits(list)   // the bars fill one after another`,
        BUDGET.slice(0, 2).map((b) => budgetRow(b, c, 'row')).join(''),
        `/* name | bar | number, lined up in columns */
.gk-row { display: grid; grid-template-columns: 80px 1fr${c.label === 'pct' ? ' 40px' : ''}; align-items: center; gap: 12px; }${c.label === 'pct' ? '\n.row small { text-align: right; color: var(--gk-muted); }' : ''}`),
      },
    ],
    api: [
      ['meter(fraction, tone)', 'A bar from 0 to 1. Tones: <code>good</code> <code>warn</code> <code>bad</code> (default is the accent).'],
      ['animateBits(root)', 'Fills every meter inside root (one after another), and plays count-ups.'],
      ['meter(bar, f) — motion', 'From <code>@gecko-ui-kit/motion</code>: fill one bar yourself, e.g. after the value changes.'],
    ],
  },
  /* ======================================================================= progress › ring */
  ring: {
    title: 'Ring',
    lead: 'A ring is a meter bent into a circle, with room for a number in the middle. Good for one score that matters, like “profile 72% complete”.',
    examples: [
      {
        title: 'Ring',
        desc: 'Drag the value to see the ring sweep. Size and stroke rebuild it.',
        stage: { height: 230 },
        controls: [
          { type: 'range', key: 'value', label: 'Value', min: 0, max: 100, step: 1, value: 72, unit: '%' },
          { type: 'range', key: 'size', label: 'Size', min: 48, max: 140, step: 4, value: 104, unit: 'px' },
          { type: 'range', key: 'stroke', label: 'Stroke', min: 3, max: 16, step: 1, value: 9, unit: 'px' },
        ],
        html: (c) => ringBox(c),
        mount: (stage) => { C.animateBits(stage); },
        update: (stage, c, k) => {
          if (k !== 'value' || !stage.querySelector('.gk-ring__fg')) { stage.innerHTML = ringBox(c); C.animateBits(stage); return; }
          const circ = stage.querySelector('.gk-ring__fg'), prev = +circ.dataset.f;
          circ.dataset.f = c.value / 100;
          M.ring(circ, c.value / 100, { from: prev, delay: 0 });
          M.count(stage.querySelector('[data-count]'), c.value, (v) => `${Math.round(v)}%`, { duration: 0.6 });
        },
        code: (c) => tabsOf(`import { ring, num, animateBits } from '@gecko-ui-kit/components'

// ring(fraction, size, stroke, label)
el.innerHTML = ring(${c.value / 100}, ${c.size}, ${c.stroke}, num(${c.value}, '', '%'))
animateBits(el)   // sweeps the circle and counts the label up`, C.ring(c.value / 100, c.size, c.stroke, C.num(c.value, '', '%'))),
      },
      {
        title: 'Small rings in a row',
        desc: 'Three goals side by side. Each ring sweeps to its own value.',
        stage: { height: 220 },
        controls: [
          { type: 'range', key: 'size', label: 'Size', min: 40, max: 80, step: 4, value: 56, unit: 'px' },
          { type: 'switch', key: 'label', label: 'Number inside', value: true },
        ],
        html: (c) => `<div class="cp-row cp-rings">${GOALS.map(([l, f]) => `<div class="cp-col cp-col--tight">${C.ring(f, c.size, ringStroke(c.size), c.label ? C.num(Math.round(f * 100), '', '%') : '')}<small class="cp-note">${l}</small></div>`).join('')}</div>`,
        mount: (stage) => { C.animateBits(stage); },
        code: (c) => tabsOf(`import { ring, num, animateBits } from '@gecko-ui-kit/components'

// goals = [{ name: 'Shifts filled', done: 0.92 }, …]
row.innerHTML = goals.map((g) => \`<div class="goal">
  \${ring(g.done, ${c.size}, ${ringStroke(c.size)}${c.label ? ", num(Math.round(g.done * 100), '', '%')" : ''})}
  <small>\${g.name}</small>
</div>\`).join('')
animateBits(row)   // every ring sweeps${c.label ? ' and its number counts up' : ''}`,
        GOALS.slice(0, 1).map(([l, f]) => `<div class="goal">${C.ring(f, c.size, ringStroke(c.size), c.label ? C.num(Math.round(f * 100), '', '%') : '')}<small>${l}</small></div>`).join(''),
        `.goal { display: flex; flex-direction: column; align-items: center; gap: 8px; }${c.size < 56 && c.label ? '\n/* small rings: a smaller number */\n.goal .gk-ring b { font-size: 12px; }' : ''}`),
      },
    ],
    api: [
      ['ring(fraction, size = 56, stroke = 6, label)', 'A circular progress. <code>label</code> is HTML in the middle — <code>num()</code> makes it count.'],
      ['animateBits(root)', 'Sweeps every ring inside root and plays count-ups.'],
      ['ring(circle, f, { from }) — motion', 'From <code>@gecko-ui-kit/motion</code>: sweep one ring (<code>.gk-ring__fg</code>) to a new value yourself.'],
    ],
  },
  /* ======================================================================= progress › steps */
  steps: {
    title: 'Steps',
    lead: 'Numbered steps show where someone is in a longer task, like sign-up or checkout. Finished steps get a tick, the current one glows.',
    examples: [
      {
        title: 'Steps',
        desc: 'Click Next and Back. The bar between dots fills, the new dot pops, and the meter below follows.',
        stage: { height: 260 },
        controls: [
          { type: 'seg', key: 'count', label: 'Steps', options: [['3', '3'], ['4', '4'], ['5', '5']], value: '4' },
        ],
        html: (c) => {
          const labels = STEP_SETS[c.count];
          return `<div class="cp-box cp-box--wide cp-wizard">${C.steps(labels, 0)}
            <div class="cp-wizard__meter">${C.meter(0)}</div>
            <p class="cp-note cp-wizard__text">Step 1 of ${labels.length} · ${labels[0]}</p>
            <div class="cp-row cp-row--end">${C.btn('Back', { icon: 'chevL', attrs: 'data-go="-1" disabled' })}${C.btn('Next', { variant: 'primary', iconRight: 'chevR', attrs: 'data-go="1"' })}</div></div>`;
        },
        mount: (stage, c) => {
          const labels = STEP_SETS[c.count], n = labels.length;
          const ol = stage.querySelector('.gk-steps'), box = stage.querySelector('.cp-wizard__meter'), text = stage.querySelector('.cp-wizard__text');
          const back = stage.querySelector('[data-go="-1"]'), next = stage.querySelector('[data-go="1"]');
          let now = 0;
          C.animateBits(stage);
          const go = (to) => {
            const prev = now; now = Math.max(0, Math.min(n, to)); if (now === prev) return;
            M.$$('li', ol).forEach((li, i) => { li.classList.toggle('gk-is-done', i < now); li.classList.toggle('gk-is-now', i === now); });
            M.steps(ol, now, prev);
            // re-render the meter, then glide it from the old fill to the new one
            box.innerHTML = C.meter(now / n, now === n ? 'good' : '');
            M.g.fromTo(box.querySelector('i'), { scaleX: prev / n }, { scaleX: now / n, duration: M.D(0.6), ease: 'expo.out' });
            text.textContent = now === n ? 'All steps complete' : `Step ${now + 1} of ${n} · ${labels[now]}`;
            M.rise(text, { y: 6, duration: 0.4 });
            back.disabled = now === 0;
            next.disabled = now === n;
            next.querySelector('span').textContent = now >= n - 1 ? (now === n ? 'Done' : 'Finish') : 'Next';
            if (now === n) say('All steps complete', { tone: 'good' });
          };
          back.addEventListener('click', () => go(now - 1));
          next.addEventListener('click', () => { M.pop(next); go(now + 1); });
        },
        code: (c) => tabsOf(`import { steps, meter, btn } from '@gecko-ui-kit/components'
import { steps as playSteps, gsap } from '@gecko-ui-kit/motion'

const labels = ${lit(STEP_SETS[c.count])}
let now = 0
box.innerHTML = steps(labels, now) + '<div class="bar"></div>'
const ol = box.querySelector('.gk-steps'), bar = box.querySelector('.bar')

function go(to) {
  const prev = now
  now = Math.max(0, Math.min(labels.length, to))
  ol.querySelectorAll('li').forEach((li, i) => {
    li.classList.toggle('gk-is-done', i < now)
    li.classList.toggle('gk-is-now', i === now)
  })
  playSteps(ol, now, prev)                        // fill the bars, pop the new dot
  bar.innerHTML = meter(now / labels.length)       // re-render the meter…
  gsap.fromTo(bar.querySelector('i'),              // …and glide from the old fill
    { scaleX: prev / labels.length }, { scaleX: now / labels.length, duration: 0.6 })
}
nextButton.addEventListener('click', () => go(now + 1))
backButton.addEventListener('click', () => go(now - 1))`, C.steps(STEP_SETS[c.count], 1)),
      },
      {
        title: 'Show where someone is',
        desc: 'No buttons — just the steps with the current one marked, like the top of a checkout page. Drag “Current step”.',
        stage: { height: 200 },
        controls: [
          { type: 'seg', key: 'set', label: 'Labels', options: [['long', 'Checkout (5)'], ['short', 'Short (3)']], value: 'long' },
          { type: 'range', key: 'now', label: 'Current step', min: 1, max: 5, step: 1, value: 3 },
        ],
        html: (c) => {
          const labels = STEP_ROW[c.set], i = Math.min(c.now, labels.length) - 1;
          return `<div class="cp-box cp-box--wide">${C.steps(labels, i)}<p class="cp-note cp-mt">Step ${i + 1} of ${labels.length}: <b>${labels[i]}</b></p></div>`;
        },
        mount: (stage) => { C.animateBits(stage); },
        code: (c) => {
          const labels = STEP_ROW[c.set], i = Math.min(c.now, labels.length) - 1;
          return tabsOf(`import { steps, animateBits } from '@gecko-ui-kit/components'

// steps(labels, now) — now counts from 0, so ${i} is step ${i + 1} (“${labels[i]}”)
bar.innerHTML = steps(${lit(labels)}, ${i})
animateBits(bar)   // fills the bars up to the current step`, C.steps(labels, i));
        },
      },
    ],
    api: [
      ['steps(labels, now)', 'Numbered steps. Steps before <code>now</code> are done (ticked), <code>now</code> is current. <code>now</code> counts from 0.'],
      ['animateBits(root)', 'Fills the bars between the finished steps.'],
      ['steps(ol, now, prev) — motion', 'From <code>@gecko-ui-kit/motion</code> (import it under another name): animate a step change after you update the <code>gk-is-done</code> / <code>gk-is-now</code> classes.'],
    ],
  },
  /* ======================================================================= progress › wizard */
  wizard: {
    title: 'Wizard',
    lead: 'A long form split into steps. The panels <b>slide sideways</b> the way you go while the box grows or shrinks to fit, the line along the top fills and a finished step <b>draws its tick</b>. “Next” checks the step first: a problem shows a message, the field and the button <b>shake</b>, and a check that waits for a server shows a spinner. Finishing slides in a success panel whose circle and tick draw themselves.',
    examples: [
      {
        title: 'Checkout',
        desc: 'Cart → Delivery → Payment → Review. Clear the phone number and press Next to see a problem; “Fail validation” makes the delivery step ask a (pretend) server that says no. With “Only step forward in order” on, the steps along the top let you go back but not jump ahead. Enter in a field works like Next.',
        stage: { height: 560, pad: true, center: false },
        controls: [
          { type: 'seg', key: 'head', label: 'Header', options: [['steps', 'Steps'], ['bar', 'Bar'], ['none', 'None']], value: 'steps' },
          { type: 'switch', key: 'linear', label: 'Only step forward in order', value: true },
          { type: 'switch', key: 'fail', label: 'Fail validation', value: false },
          { type: 'switch', key: 'rm', label: 'Reduced motion', value: false },
          { type: 'button', key: 'reset', label: 'Start again', icon: 'refresh', run: (stage) => stage.querySelector('.cp-wizard-box').__wz?.reset() },
        ],
        html: () => '<div class="cp-wizard-box"></div>',
        mount: (stage, c) => {
          M.reduceMotion(c.rm ? true : null);
          const timers = new Set(), later = (fn, ms) => { const t = setTimeout(() => { timers.delete(t); fn(); }, ms); timers.add(t); };
          const box = stage.querySelector('.cp-wizard-box');
          const wz = box.__wz = C.wizard(box, {
            steps: wzCheckoutSteps(c, later), header: c.head, linear: c.linear,
            words: { finish: 'Place order', done: 'Order placed', doneText: 'Order #1048 is on its way — we’ll text you when it ships.' },
            onStep: (i, w) => { if (i === 3) wzReview(box.querySelector('.cp-wizard-review'), w.values); },
            onFinish: () => new Promise((done) => later(() => done(true), 900)),   // pretend to send the order
          });
          C.bindAll(box);   // the quantity dropdowns and the gift-wrap checkbox
          return () => { timers.forEach(clearTimeout); wz?.destroy(); M.reduceMotion(null); };
        },
        code: (c) => tabsOf(`import { wizard, field, input } from '@gecko-ui-kit/components'
${c.rm ? "import { reduceMotion } from '@gecko-ui-kit/motion'\n\nreduceMotion(true)   // panels swap at once, ticks appear without drawing\n" : ''}
const checkout = wizard(document.querySelector('#checkout'), {
  steps: [
    { id: 'cart', title: 'Cart', sub: '2 items', content: cartHtml },
    { id: 'delivery', title: 'Delivery', sub: 'Where it goes',
      content: field('Phone', input({ type: 'tel', a: 'name="phone"' })) + addressFields,
      validate: ${c.fail ? 'async ' : ''}(panel) => {
        const phone = panel.querySelector('[name="phone"]')
        if (!/^0\\d{8,9}$/.test(phone.value.replace(/\\D/g, ''))) {
          phone.setAttribute('aria-invalid', 'true')   // this field gets marked, shaken and focused
          return 'Enter a phone number like 081 234 5678.'
        }${c.fail ? `
        const res = await fetch('/api/delivery-area?postcode=' + panel.querySelector('[name="postcode"]').value)
        return res.ok ? true : 'Sorry — we don’t deliver to this postcode yet.'   // Next shows a spinner meanwhile` : `
        return true`}
      } },
    { id: 'payment', title: 'Payment', sub: 'How you pay', content: payChoices },   // radios with required: the browser checks them
    { id: 'review', title: 'Review', sub: 'Check and place', content: '<div id="review"></div>' },
  ],${c.head !== 'steps' ? `\n  header: '${c.head}',${c.head === 'bar' ? '                  // one bar and “Step 2 of 4”' : '                 // no header: the live region still says where you are'}` : ''}${!c.linear ? '\n  linear: false,                   // the steps along the top jump anywhere; Finish checks what was skipped' : ''}
  words: { finish: 'Place order', done: 'Order placed', doneText: 'Order #1048 is on its way.' },
  onStep: (i, w) => { if (i === 3) showReview(w.values) },   // { qty1: '1', gift: false, phone: '…', pay: 'qr', … }
  onFinish: (values) => fetch('/api/orders', { method: 'POST', body: JSON.stringify(values) }).then((r) => r.ok),
})
// checkout.next() · checkout.back() · checkout.go(2) · checkout.reset() · checkout.index`,
        '<div id="checkout"></div>',
        `#checkout { max-width: 560px; }
/* a radio drawn as a card */
.pay-card:has(input:checked) { border-color: var(--gk-accent); background: var(--gk-accent-soft); }`),
      },
      {
        title: 'Sign up (Thai)',
        desc: 'Three steps with one progress bar. The email is checked by a (pretend) server, so Next shows a spinner for a moment — type taken@example.com to get an answer back that it is in use. The last step is optional.',
        stage: { height: 520, pad: true, center: false },
        controls: [
          { type: 'seg', key: 'lang', label: 'Language', options: [['th', 'ไทย'], ['en', 'English']], value: 'th' },
          { type: 'switch', key: 'check', label: 'Check the email on the server', value: true },
          { type: 'seg', key: 'head', label: 'Header', options: [['bar', 'Bar'], ['steps', 'Steps']], value: 'bar' },
        ],
        html: () => '<div class="cp-wizard-box cp-wizard-box--sm"></div>',
        mount: (stage, c) => {
          const timers = new Set(), later = (fn, ms) => { const t = setTimeout(() => { timers.delete(t); fn(); }, ms); timers.add(t); };
          const T = WZ_T[c.lang], box = stage.querySelector('.cp-wizard-box');
          const wz = C.wizard(box, {
            steps: wzSignupSteps(T, c, later), header: c.head, words: T.words,
            onFinish: (v) => { say(`${v.email} · ${v.role}${v.weekly ? ' · weekly' : ''}`, { icon: 'mail' }); return true; },
          });
          C.bindAll(box);   // the switches on the last step
          return () => { timers.forEach(clearTimeout); wz?.destroy(); };
        },
        code: (c) => {
          const th = c.lang === 'th', T = WZ_T[c.lang];
          return tabsOf(`import { wizard, field, input, sw } from '@gecko-ui-kit/components'

const signup = wizard(document.querySelector('#signup'), {
  steps: [
    { id: 'account', title: '${T.steps[0][0]}', sub: '${T.steps[0][1]}',
      content: field('${T.email}', input({ type: 'email', a: 'name="email"' })) + field('${T.display}', input({ a: 'name="display"' })),
      validate: ${c.check ? 'async ' : ''}(panel) => {
        const email = panel.querySelector('[name="email"]')
        if (!email.value.includes('@')) { email.setAttribute('aria-invalid', 'true'); return '${T.badEmail}' }${c.check ? `
        const res = await fetch('/api/email-free?email=' + encodeURIComponent(email.value))   // a spinner on ${th ? '“ถัดไป”' : 'Next'}
        if (!res.ok) { email.setAttribute('aria-invalid', 'true'); return '${T.taken}' }` : ''}
        return true
      } },
    { id: 'about', title: '${T.steps[1][0]}', sub: '${T.steps[1][1]}', content: roleCards },
    { id: 'updates', title: '${T.steps[2][0]}', optional: true,
      content: sw(true, '${T.weekly}', 'data-name="weekly"') },   // data-name: the switch shows up in values
  ],
  header: '${c.head}',${th ? `
  words: {
    next: 'ถัดไป', back: 'ย้อนกลับ', finish: 'สมัครสมาชิก',
    step: (i, n) => 'ขั้นที่ ' + i + ' จาก ' + n,
    done: 'สมัครเรียบร้อย', doneText: 'เราส่งลิงก์ยืนยันไปที่อีเมลของคุณแล้ว',
    optional: 'ไม่บังคับ', completed: 'เสร็จแล้ว', locked: 'ยังไปไม่ได้',
    busy: 'กำลังตรวจสอบ…', invalid: 'กรุณาตรวจสอบข้อมูลในขั้นนี้', label: 'ขั้นตอนการสมัคร',
  },` : "\n  words: { finish: 'Create account', done: 'You’re in', doneText: 'We sent a link to your email.' },"}
  onFinish: (values) => createAccount(values),   // { email, display, role, weekly, bookings }
})`,
          '<div id="signup"></div>',
          '#signup { max-width: 460px; }');
        },
      },
    ],
    api: [
      ['wizard(el, { steps, start, linear, header, level, label, words, onStep, onFinish })', "A step is <code>{ id, title, sub, content, validate, optional }</code>. <code>content</code> is HTML or a Node; fields stay in the page between steps. <code>header: 'steps' | 'bar' | 'none'</code>. <code>linear</code> (default true): the steps along the top can go back, but forward only past finished (or optional) steps. <code>level</code>: heading level of the panel titles (3)."],
      ['validate(panel, wz) → true | \'message\' | Promise', "Runs on Next. A message is shown in the panel and read out; set <code>aria-invalid=\"true\"</code> on the field at fault and it is marked (its <code>.gk-field</code> or <code>[data-field]</code> wrapper gets <code>.gk-is-bad</code>), shaken and focused. A Promise shows a spinner on Next until it settles. Without <code>validate</code> the browser’s own checks run (<code>required</code>, <code>type=\"email\"</code>, <code>pattern</code>…)."],
      ['onStep(index, wz) · onFinish(values, wz)', '<code>onFinish</code> gets every named field — <code>{ name: value }</code>, checkboxes as true / false (a list when several share a name), radios as the picked value, and library switches and checkboxes with <code>data-name</code>. It may return a Promise (spinner on the button); <code>false</code> or a message keeps the last step open.'],
      ['wz.index · wz.values · wz.finished', '<code>index</code> counts from 0 and is <code>steps.length</code> once finished.'],
      ['wz.next() → Promise&lt;boolean&gt; · wz.back() · wz.go(i) · wz.reset() · wz.setBusy(on) · wz.destroy()', '<code>go</code> moves without checking; <code>reset</code> puts the fields back as they started and goes to the first step.'],
    ],
    notes: '<p>Each panel is a <code>region</code> named by its heading. On every step change focus moves to the new heading and a live region says “Step 2 of 4: Delivery”. The steps along the top are buttons with <code>aria-current="step"</code> on the current one and “completed” / “not available yet” read after the name; the bar header is a <code>progressbar</code>. Enter in a text field works like Next (not while typing with an input method). With reduced motion panels swap at once and ticks appear without drawing.</p>',
  },
  /* ======================================================================= progress › skeleton */
  skeleton: {
    title: 'Skeleton',
    lead: 'Grey placeholders in the shape of what is loading, with a soft light that sweeps across <b>all of them together</b>. When the data arrives the placeholders fade row by row while the <b>real rows rise into their place</b>, and the box grows or shrinks to the real height — nothing below it jumps.',
    examples: [
      {
        title: 'Team list',
        desc: 'The list “loads” for a moment, then the people rise in. “Load again” puts the placeholders back over the list at the same height and brings a different number of people, so you can see the height follow.',
        stage: { height: 460, pad: true, center: false },
        controls: [
          { type: 'seg', key: 'look', label: 'Look', options: [['list', 'List'], ['table', 'Table'], ['card', 'Cards']], value: 'list' },
          { type: 'seg', key: 'rows', label: 'Rows', options: [['3', '3'], ['5', '5'], ['8', '8']], value: '5' },
          { type: 'switch', key: 'avatar', label: 'Avatars', value: true },
          { type: 'switch', key: 'shimmer', label: 'Shimmer', value: true },
          { type: 'switch', key: 'rm', label: 'Reduced motion', value: false },
          { type: 'button', key: 'again', label: 'Load again', icon: 'refresh', run: (stage, c) => {
            const sk = stage.querySelector('.cp-sk-box').__sk; if (!sk) return;
            const n = SK_COUNTS[(stage.__skN = ((stage.__skN || 0) + 1) % SK_COUNTS.length)];
            sk.loading(true);
            clearTimeout(stage.__skT);
            stage.__skT = setTimeout(() => sk.reveal(skTeam(c.look, c.avatar, n)), 1500);
          } },
        ],
        html: () => '<div class="cp-sk-wrap"><div class="cp-sk-head"><b>Team</b><small>Who is working today</small></div><div class="cp-sk-box"></div></div>',
        mount: (stage, c) => {
          M.reduceMotion(c.rm ? true : null);
          const box = stage.querySelector('.cp-sk-box');
          const sk = box.__sk = C.skeleton(box, { look: c.look, rows: +c.rows, avatar: c.avatar, shimmer: c.shimmer, label: 'Team' });
          stage.__skN = 0;
          stage.__skT = setTimeout(() => sk.reveal(skTeam(c.look, c.avatar, SK_COUNTS[0])), 1500);
          return () => { clearTimeout(stage.__skT); sk.destroy(); M.reduceMotion(null); };
        },
        code: (c) => {
          const T = skTeamCode(c.look, c.avatar);
          const opts = [
            c.look !== 'list' ? `look: '${c.look}',${c.look === 'card' ? '                  // a grid of placeholder cards' : ''}` : '',
            `rows: ${c.rows},                        // placeholders while it loads`,
            !c.avatar ? 'avatar: false,                  // no round avatar in each row' : '',
            !c.shimmer ? 'shimmer: false,                 // still blocks, no sweeping light' : '',
            "label: 'Team',                   // screen readers hear “Team: Loading…”",
          ].filter(Boolean);
          return tabsOf(`import { skeleton } from '@gecko-ui-kit/components'
${c.rm ? "import { reduceMotion } from '@gecko-ui-kit/motion'\n\nreduceMotion(true)   // no sweep; the content swaps in at once\n" : ''}
const team = skeleton(document.querySelector('#team'), {
  ${opts.join('\n  ')}
})
${c.avatar ? SK_AV : ''}const row = ${T.row}

async function load() {
  const people = await fetch('/api/team').then((r) => r.json())
  const rows = people.map(row).join('')
  await team.reveal(${T.wrap})   // placeholders fade, rows rise in, the height follows
}
load()

// “Load again”: placeholders over the list at the same height, then the new rows
document.querySelector('#reload').addEventListener('click', () => { team.loading(true); load() })`,
          '<button type="button" id="reload" class="gk-btn gk-btn--sm">Load again</button>\n<div id="team"></div>',
          `#team { max-width: 560px; }
#team .gk-sk { --gk-sk-gap: 14px; --gk-sk-speed: 2s;${c.look === 'card' ? ' --gk-sk-card: 150px;' : ''} }   /* space between rows, one sweep${c.look === 'card' ? ', smallest card' : ''} */`);
        },
      },
      {
        title: 'Product grid',
        desc: '“Built-in cards” draws placeholder cards. “From my markup” uses the real cards with sample text: everything marked <code>data-sk</code> turns into a grey block of its own size — one bar per line of text — while the rest of the card (frame, button) stays. Then the real names fill in where the bars were.',
        stage: { height: 500, pad: true, center: false },
        controls: [
          { type: 'seg', key: 'lang', label: 'Language', options: [['th', 'ไทย'], ['en', 'English']], value: 'th' },
          { type: 'seg', key: 'mode', label: 'Placeholders', options: [['card', 'Built-in cards'], ['custom', 'From my markup']], value: 'card' },
          { type: 'switch', key: 'media', label: 'Pictures', value: true },
          { type: 'button', key: 'again', label: 'Load again', icon: 'refresh', run: (stage, c) => {
            const box = stage.querySelector('.cp-sk-box'), sk = box.__sk; if (!sk) return;
            const T = SK_SHOP[c.lang], k = (stage.__skK = (stage.__skK || 0) + 1);
            sk.loading(true);
            clearTimeout(stage.__skT);
            stage.__skT = setTimeout(() => {
              if (c.mode === 'custom') { skFill(sk.content, T, k); sk.reveal(); } else sk.reveal(skShop(T, c.media, k));
            }, 1400);
          } },
        ],
        html: (c) => `<div class="cp-sk-shop"><div class="cp-sk-head"><b>${esc(SK_SHOP[c.lang].title)}</b></div><div class="cp-sk-box"></div></div>`,
        mount: (stage, c) => {
          const T = SK_SHOP[c.lang], box = stage.querySelector('.cp-sk-box');
          stage.__skK = 0;
          let sk;
          if (c.mode === 'custom') {
            box.innerHTML = skShop(T, c.media, 0, true);          // the real cards, with sample text
            sk = C.skeleton(box, { look: 'custom', words: T.words });
            stage.__skT = setTimeout(() => { skFill(sk.content, T, 0); sk.reveal(); }, 1400);
          } else {
            sk = C.skeleton(box, { look: 'card', rows: 4, avatar: false, media: c.media, words: T.words });
            stage.__skT = setTimeout(() => sk.reveal(skShop(T, c.media, 0)), 1400);
          }
          box.__sk = sk;
          return () => { clearTimeout(stage.__skT); sk.destroy(); };
        },
        code: (c) => {
          const th = c.lang === 'th', T = SK_SHOP[c.lang];
          const words = th ? "\n  words: { loading: 'กำลังโหลดสินค้า…', loaded: 'โหลดสินค้าแล้ว' },   // what screen readers hear" : '';
          const css = `#shop .gk-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(150px, 1fr)); gap: 14px; }
#shop .gk-sk { --gk-sk-card: 150px; }   /* placeholder cards as wide as the real ones */`;
          if (c.mode === 'custom') {
            return tabsOf(`import { skeleton } from '@gecko-ui-kit/components'

// #shop already holds the cards with sample text; data-sk marks what turns grey
const shop = skeleton(document.querySelector('#shop'), {
  look: 'custom',${words}
})

const products = await fetch('/api/products').then((r) => r.json())
shop.content.querySelectorAll('.product').forEach((card, i) => {
  card.querySelector('h4').textContent = products[i].name
  card.querySelector('p').textContent = \`฿\${products[i].price}\`
})
shop.reveal()   // the grey bars fade and the real text fades in where they were

// later: shop.loading(true) draws the bars over whatever is there now`,
            `<div id="shop">
  <div class="gk-grid">
    <article class="product">
${c.media ? '      <img data-sk src="product.jpg" alt="" width="300" height="188">\n' : ''}      <h4 data-sk>${T.sample}</h4>
      <p data-sk>฿000</p>
      <button type="button" class="gk-btn gk-btn--sm">${T.add}</button>
    </article>
    <!-- …more cards -->
  </div>
</div>`, css);
          }
          return tabsOf(`import { skeleton } from '@gecko-ui-kit/components'

const shop = skeleton(document.querySelector('#shop'), {
  look: 'card',
  rows: 4,                 // four placeholder cards
  avatar: false,           // no byline on product cards${c.media ? '' : '\n  media: false,            // no picture block'}${words}
})

const products = await fetch('/api/products').then((r) => r.json())
shop.reveal(\`<div class="gk-grid">\${products.map((p) => \`
  <article class="product">${c.media ? '<img src="${p.photo}" alt="">' : ''}<h4>\${p.name}</h4><p>฿\${p.price}</p>
    <button type="button" class="gk-btn gk-btn--sm">${T.add}</button></article>\`).join('')}</div>\`)`,
          '<div id="shop"></div>', css);
        },
      },
    ],
    api: [
      ["skeleton(el, { look, rows, avatar, media, lines, cols, shimmer, label, words })", "<code>look: 'list' | 'card' | 'text' | 'table' | 'custom'</code>. <code>rows</code> (3) is list rows, cards, paragraphs or table rows; <code>lines</code> (2) text lines in each; <code>cols</code> (4) table columns; <code>avatar</code> (true) a round avatar per row; <code>media</code> a picture block (on by default for cards). <code>label</code> is added to what screen readers hear; <code>words: { loading, loaded }</code>."],
      ["look: 'custom' · data-sk", 'The content already inside <code>el</code> stays, and every element marked <code>data-sk</code> becomes a grey block of its own size and corners. Plain text gets one rounded bar per line, as long as the line. <code>data-sk="box"</code> or <code>"circle"</code> forces a shape. Give images a width and height so they keep their size while loading.'],
      ['sk.reveal(content, { stagger }) → Promise', 'Content is an HTML string, a Node, or <code>(box) =&gt; …</code> that fills the box (it may return HTML). The placeholders fade row by row while the real rows rise in (<code>stagger: false</code> fades it in as one), and the height moves from the skeleton’s to the real one. With no content it shows what is already there (for <code>custom</code>: after you filled in the text). Called while content is showing, it swaps old for new.'],
      ['sk.loading(true) → Promise · sk.loading(false)', 'Placeholders over the current content again, keeping its height (enough rows are drawn to fill it). <code>loading(false)</code> is the same as <code>reveal()</code>.'],
      ['sk.busy · sk.content · sk.destroy({ keep })', '<code>content</code> is the element that holds the real content (inside <code>.gk-sk</code>). <code>destroy({ keep: true })</code> leaves the content in <code>el</code> without the wrapper.'],
      ["skeletonHtml(look, { rows, avatar, media, lines, cols, shimmer, label, words })", 'The same placeholder markup as an HTML string, for pages that render HTML themselves (not for <code>custom</code>). Swap it for the content when it arrives.'],
      ['--gk-sk-base · --gk-sk-hi · --gk-sk-speed · --gk-sk-gap · --gk-sk-card', 'Block colour, the sweeping light, one sweep (2s), space between rows (14px), smallest card width (180px).'],
    ],
    notes: '<p>While loading, <code>el</code> has <code>aria-busy="true"</code>, the content is <code>inert</code>, and a hidden status line says “Loading…” (then “Loaded”); the grey blocks are hidden from screen readers. The sweep is one light for the whole screen, so it crosses every block at the same moment. With reduced motion (or <code>shimmer: false</code>) the blocks stay still — no sweep and no pulsing — and the content swaps in at once.</p>',
  },
  /* ======================================================================= progress › spinner */
  spinner: {
    title: 'Spinner',
    lead: 'An orbit loader: a comet sweeps round a faint ring, its tail fading from nothing to full colour behind a small <b>glowing head</b>. It is one CSS rotation, so it keeps turning even while the page is busy, and it is sized by <code>font-size</code>. With reduced motion it stops turning and breathes slowly instead.',
    examples: [
      {
        title: 'Orbit loader',
        desc: 'Size, colour, speed and label. Screen readers hear “Loading…” (or your label) once, from <code>role="status"</code>.',
        stage: { height: 220 },
        controls: [
          { type: 'range', key: 'size', label: 'Size', min: 16, max: 96, step: 4, value: 40, unit: ' px' },
          { type: 'seg', key: 'tone', label: 'Colour', options: [['accent', 'Brand'], ['ink', 'Ink'], ['good', 'Green'], ['warn', 'Amber'], ['bad', 'Red']], value: 'accent' },
          { type: 'range', key: 'speed', label: 'One lap', min: 0.4, max: 3, step: 0.1, value: 1, unit: ' s' },
          { type: 'switch', key: 'track', label: 'Ring behind', value: true },
          { type: 'seg', key: 'label', label: 'Label', options: [['hidden', 'Hidden'], ['beside', 'Beside'], ['under', 'Under']], value: 'hidden' },
          { type: 'switch', key: 'rm', label: 'Reduced motion', value: false },
        ],
        html: (c) => `<div class="cp-spinner-stage">${C.spinner({ size: c.size, tone: c.tone, speed: c.speed, track: c.track, label: SPN_LABEL[c.label], stack: c.label === 'under', cls: c.rm ? 'gk-orb--still' : '' })}</div>`,
        code: (c) => {
          const o = [+c.size !== 28 ? `size: ${c.size}` : '', c.tone !== 'accent' ? `tone: '${c.tone}'` : '', +c.speed !== 1 ? `speed: ${c.speed}` : '', c.track ? '' : 'track: false',
            c.label !== 'hidden' ? `label: 'Loading…'` : '', c.label === 'under' ? 'stack: true' : ''].filter(Boolean);
          const opts = { size: c.size, tone: c.tone, speed: c.speed, track: c.track, label: SPN_LABEL[c.label], stack: c.label === 'under' };
          return tabsOf(`import { spinner } from '@gecko-ui-kit/components'${c.rm ? `
import { reduceMotion } from '@gecko-ui-kit/motion'

reduceMotion(true)   // spinners built after this breathe instead of turning (the OS setting does this on its own)` : ''}

box.innerHTML = spinner(${o.length ? `{ ${o.join(', ')} }` : ''})${c.label === 'hidden' ? '   // a hidden “Loading…” for screen readers' : ''}

// when the data is here, replace it
box.innerHTML = renderList(data)`, C.spinner({ ...opts, cls: c.rm ? 'gk-orb--still' : '' }), `/* .gk-orb comes from @gecko-ui-kit/components/style.css; the ring is 1em across */
.gk-orb {
  --gk-orb-c: var(--gk-${c.tone === 'accent' ? 'accent' : c.tone});      /* set by tone */
  --gk-orb-w: .11em;          /* ring thickness */
  --gk-orb-head: .18em;       /* the glowing head */${c.track ? '' : '\n  /* track: false → .gk-orb--bare, no ring behind */'}
}${c.rm ? '\n/* reduced motion → .gk-orb--still: the comet stays put and the ring breathes */' : ''}`);
        },
      },
      {
        title: 'Loading a list',
        desc: 'Press Refresh: a small spinner takes the icon’s place in the button and a bigger one with a label covers the list until it is back.',
        stage: { height: 340 },
        controls: [
          { type: 'seg', key: 'lang', label: 'Language', options: [['en', 'English'], ['th', 'ไทย']], value: 'en' },
          { type: 'switch', key: 'inBtn', label: 'Spinner in the button', value: true },
          { type: 'range', key: 'wait', label: 'Loading takes', min: 0.5, max: 4, step: 0.5, value: 1.5, unit: ' s' },
          { type: 'button', key: 'go', label: 'Refresh', icon: 'refresh', primary: true, run: (stage) => stage.querySelector('.cp-spinner-refresh')?.click() },
        ],
        html: (c) => {
          const T = SPN_T[c.lang];
          return `<div class="gk-card gk-card--flush cp-spinner-list">
            <div class="cp-spinner-list__head"><b>${esc(T.title)}</b>${C.btn(T.refresh, { size: 'sm', icon: 'refresh', cls: 'cp-spinner-refresh' })}</div>
            <div class="cp-spinner-list__body"><ul>${spnRows(T)}</ul></div>
          </div>`;
        },
        mount: (stage, c) => {
          const T = SPN_T[c.lang];
          const b = stage.querySelector('.cp-spinner-refresh'), body = stage.querySelector('.cp-spinner-list__body');
          let t = 0;
          b.addEventListener('click', () => {
            if (b.disabled) return;
            b.disabled = true; b.querySelector('span').textContent = T.refreshing;
            if (c.inBtn) b.querySelector('svg').outerHTML = C.spinner({ size: '1.15em', tone: 'current', decorative: true });
            body.style.minHeight = body.offsetHeight + 'px';
            body.innerHTML = `<div class="cp-spinner-cover">${C.spinner({ size: 36, label: T.loading, stack: true })}</div>`;
            t = setTimeout(() => {
              if (!b.isConnected) return;
              body.innerHTML = `<ul>${spnRows(T)}</ul>`; body.style.minHeight = '';
              M.rise(body.querySelectorAll('li'), { y: 10 });
              b.disabled = false; b.querySelector('span').textContent = T.refresh;
              b.querySelector('.gk-orb')?.replaceWith(Object.assign(document.createElement('template'), { innerHTML: icon('refresh') }).content);
              say(T.done, { tone: 'good' });
            }, c.wait * 1000);
          });
          return () => clearTimeout(t);
        },
        code: (c) => {
          const T = SPN_T[c.lang];
          return tabsOf(`import { spinner, btn, icon } from '@gecko-ui-kit/components'

const button = box.querySelector('.gk-btn'), list = box.querySelector('.list')

button.addEventListener('click', async () => {
  button.disabled = true
  button.querySelector('span').textContent = ${q(T.refreshing)}${c.inBtn ? `
  // the icon becomes a spinner in the text colour; decorative: the button text already says it
  button.querySelector('svg').outerHTML = spinner({ size: '1.15em', tone: 'current', decorative: true })` : ''}
  list.innerHTML = spinner({ size: 36, label: ${q(T.loading)}, stack: true })   // the label is read out once

  const rows = await loadBookings()          // about ${c.wait} s in this demo
  list.innerHTML = renderRows(rows)
  button.disabled = false
  button.querySelector('span').textContent = ${q(T.refresh)}${c.inBtn ? `
  button.querySelector('.gk-orb').outerHTML = icon('refresh')` : ''}
})`, C.spinner({ size: 36, label: T.loading, stack: true }), c.inBtn ? `/* tone: 'current' takes the button's text colour */
.gk-btn .gk-orb { margin: 0 1px; }` : '');
        },
      },
    ],
    api: [
      ['spinner(options) → HTML', 'The orbit loader as a string for <code>innerHTML</code>: <code>&lt;span class="gk-orb" role="status"&gt;</code>. Remove or replace it when loading is done.'],
      ['size · tone · speed', "Pixels or any CSS length (28; <code>'1.15em'</code> to match the text around it). Tones: accent · ink · muted · good · warn · bad · current (the text colour). Seconds per lap (1)."],
      ['track · label · stack', 'The faint full ring behind (true). Text shown beside it, or under it with <code>stack</code>; without a label a hidden “Loading…” is read out.'],
      ['words · decorative · cls', "<code>words: { loading }</code> for the hidden text. <code>decorative: true</code> hides it from screen readers (inside a button that already says “Saving…”)."],
      ['--gk-orb-c · --gk-orb-track · --gk-orb-w · --gk-orb-head · --gk-orb-speed', 'Colour, ring colour, ring thickness, head size and lap time in CSS.'],
    ],
    notes: '<p>The motion is pure CSS (one rotation for tail and head together), so it needs no JavaScript and keeps going while scripts are busy. With <code>prefers-reduced-motion</code>, or <code>reduceMotion(true)</code> before you build it (it adds <code>.gk-orb--still</code>), the comet stops and the ring breathes slowly. Only one spinner per loading area should be a status; mark the others <code>decorative</code>.</p>',
  },
  /* ======================================================================= progress › typing */
  typing: {
    title: 'Typing indicator',
    lead: 'Three dots that <b>bounce one after another</b> in a little chat bubble while the other side is writing, with optional “Pim is typing…” text. It <b>pops up</b> from its tail corner and shrinks away when they stop, and the row closes up so a chat never keeps an empty gap.',
    examples: [
      {
        title: 'Chat',
        desc: 'Ask the café something: your message goes out, the dots pop up while the reply is “written”, then the answer takes their place.',
        stage: { height: 400, pad: true },
        controls: [
          { type: 'seg', key: 'lang', label: 'Language', options: [['en', 'English'], ['th', 'ไทย']], value: 'en' },
          { type: 'switch', key: 'text', label: 'Name beside the dots', value: true },
          { type: 'seg', key: 'tone', label: 'Dots', options: [['muted', 'Grey'], ['accent', 'Brand'], ['ink', 'Ink']], value: 'muted' },
          { type: 'switch', key: 'rm', label: 'Reduced motion', value: false },
          { type: 'button', key: 'ask', label: 'Ask a question', icon: 'chat', primary: true, run: (stage) => stage.__tyAsk?.() },
        ],
        html: (c) => `<div class="cp-chat"><div class="cp-chat__head">${C.av({ name: 'Café', ini: '☕', tone: 'amber' }, 'sm')}<b>${esc(TY_T[c.lang].shop)}</b><small>${esc(TY_T[c.lang].online)}</small></div><ol class="cp-chat__log" aria-live="polite"></ol><div class="cp-chat__typing"></div></div>`,
        mount: (stage, c) => {
          M.reduceMotion(c.rm ? true : null);
          const T = TY_T[c.lang], log = stage.querySelector('.cp-chat__log'), timers = [];
          const ty = C.typing(stage.querySelector('.cp-chat__typing'), { names: T.shop, text: c.text, tone: c.tone, words: c.lang === 'th' ? T.words : undefined });
          const add = (who, text) => {
            const li = document.createElement('li'); li.className = `cp-chat__msg gk-is-${who}`; li.textContent = text; log.append(li);
            while (log.children.length > 6) log.firstElementChild.remove();
            if (!M.RM()) M.g.fromTo(li, { scale: 0.6, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.4, ease: 'back.out(2.2)', clearProps: 'transform,opacity' });
            log.scrollTop = log.scrollHeight;
          };
          let turn = 0, busy = false;
          add('them', T.hello);
          stage.__tyAsk = () => {
            if (busy) return;
            busy = true;
            const [ask, answer] = T.chat[turn++ % T.chat.length];
            add('me', ask);
            timers.push(setTimeout(() => ty.show(), 450));
            timers.push(setTimeout(() => { ty.hide(); add('them', answer); busy = false; }, 2300));
          };
          return () => { timers.forEach(clearTimeout); ty.destroy(); delete stage.__tyAsk; M.reduceMotion(null); };
        },
        code: (c) => {
          const th = c.lang === 'th', T = TY_T[c.lang];
          const opts = [`names: ${q(T.shop)},`, c.text ? '' : 'text: false,             // only the dots (screen readers still hear the text)', c.tone !== 'muted' ? `tone: '${c.tone}',` : '',
            th ? "words: { anon: 'กำลังพิมพ์…', one: (n) => n + ' กำลังพิมพ์…', two: (a, b) => a + ' และ ' + b + ' กำลังพิมพ์…', many: () => 'หลายคนกำลังพิมพ์…' }," : ''].filter(Boolean);
          return tabsOf(`import { typing } from '@gecko-ui-kit/components'${c.rm ? "\nimport { reduceMotion } from '@gecko-ui-kit/motion'\n\nreduceMotion(true)   // the dots fade in turn instead of bouncing; show / hide fade" : ''}

const dots = typing(document.querySelector('#chat-typing'), {
  ${opts.join('\n  ')}
})

// while the reply is on its way
dots.show()
const reply = await sendMessage(text)
dots.hide()
addMessage(reply)`,
          `<ol id="chat-log">…</ol>\n<div id="chat-typing"></div>   <!-- under the last message -->`);
        },
      },
      {
        title: 'Who is typing',
        desc: 'Show and Hide, with one, two or more people. Each change is read out once from a polite <code>role="status"</code>.',
        stage: { height: 200 },
        controls: [
          { type: 'seg', key: 'who', label: 'People', options: [['0', 'No name'], ['1', 'One'], ['2', 'Two'], ['3', 'Three']], value: '1' },
          { type: 'seg', key: 'size', label: 'Size', options: [['sm', 'Small'], ['', 'Medium'], ['lg', 'Large']], value: '' },
          { type: 'switch', key: 'bubble', label: 'Bubble', value: true },
          { type: 'button', key: 'show', label: 'Show', icon: 'eye', primary: true, run: (stage) => stage.__ty?.show() },
          { type: 'button', key: 'hide', label: 'Hide', icon: 'close', run: (stage) => stage.__ty?.hide() },
        ],
        html: () => '<div class="cp-typing-solo"></div>',
        mount: (stage, c) => {
          const ty = C.typing(stage.querySelector('.cp-typing-solo'), { names: TY_NAMES.slice(0, +c.who), size: c.size, bubble: c.bubble, collapse: false });
          stage.__ty = ty;
          const t = setTimeout(() => ty.show(), 250);
          return () => { clearTimeout(t); ty.destroy(); delete stage.__ty; };
        },
        code: (c) => {
          const names = TY_NAMES.slice(0, +c.who);
          const opts = [c.size ? `size: '${c.size}',` : '', c.bubble ? '' : 'bubble: false,          // only the dots, e.g. in a list row'].filter(Boolean);
          return tabsOf(`import { typing } from '@gecko-ui-kit/components'

const t = typing(document.querySelector('#typing')${opts.length ? `, {\n  ${opts.join('\n  ')}\n}` : ''})

t.show(${names.length ? (names.length === 1 ? q(names[0]) : lit(names)) : ''})${' '.repeat(4)}// “${tyText(names)}”
t.set(['Pim', 'Mali'])   // change who while it shows
t.hide()`, '<div id="typing"></div>');
        },
      },
    ],
    api: [
      ['typing(el, { names, text, bubble, size, tone, collapse, visible, words })', '<code>names</code>: who is typing (a name or a list). <code>text</code> (on): the words beside the bubble. <code>bubble</code> (on): false shows only the dots. <code>size</code>: <code>sm</code>, <code>\'\'</code> or <code>lg</code>. <code>tone</code>: <code>muted</code> (default), <code>accent</code> or <code>ink</code>. <code>collapse</code> (on): the row opens and closes with it. <code>visible</code>: start shown.'],
      ['t.show(names?) · t.hide() · t.toggle(on?)', '<code>show</code> pops the bubble up (and can set who at the same time); <code>hide</code> shrinks it away.'],
      ['t.set(names) · t.visible · t.text · t.root · t.destroy()', '<code>text</code>: what it says right now.'],
      ['words: { anon, one(name), two(a, b), many(names) }', 'The text for no name, one, two and three or more people.'],
      ['--gk-typing-c · --gk-typing-bg · --gk-typing-dot · --gk-typing-speed', 'Dot colour, bubble colour, dot size (7px) and one bounce round (1.2s).'],
    ],
    notes: '<p>The bubble and the visible text are hidden from screen readers; a separate polite <code>role="status"</code> says the same words once when it shows (and when <code>set()</code> changes who), and is emptied when it hides, so nothing is read over and over. The dots bounce with CSS, so they keep going while the page is busy. With reduced motion (the OS setting, or <code>reduceMotion(true)</code> before you build it) the dots fade one after another instead of bouncing, and show / hide is a soft fade.</p>',
  },
  /* ======================================================================= progress › alert */
  alert: {
    title: 'Alert & banner',
    lead: 'A message that sits in the page — saved, couldn’t save, a warning, a notice across the top. It <b>grows open</b> while its icon pops in. When the news changes it changes <b>in place</b>: the colours cross-fade, the icon spins out and the new one pops in, and the old words slide away as the new ones slide in. Closing folds it away smoothly.',
    examples: [
      {
        title: 'Save states',
        desc: 'Press “Save ok”, “Save fails” or “Warning” to change the message in place. Pressing the same one again gives it a nudge. “Try again” and “Save now” wait for a pretend server (the button is disabled meanwhile). Close it, then press any of them to grow it back.',
        stage: { height: 420, pad: true, center: false },
        controls: [
          { type: 'seg', key: 'tone', label: 'Start as', options: [['info', 'Info'], ['good', 'Good'], ['warn', 'Warning'], ['bad', 'Error']], value: 'info' },
          { type: 'seg', key: 'look', label: 'Look', options: [['soft', 'Soft'], ['outline', 'Outline'], ['solid', 'Solid'], ['banner', 'Banner']], value: 'soft' },
          { type: 'switch', key: 'dismiss', label: 'Close button', value: true },
          { type: 'switch', key: 'acts', label: 'Action buttons', value: true },
          { type: 'switch', key: 'rm', label: 'Reduced motion', value: false },
          { type: 'button', key: 'ok', label: 'Save ok', icon: 'check', run: (stage, c) => alSay(stage, c, 'good') },
          { type: 'button', key: 'fail', label: 'Save fails', icon: 'close', run: (stage, c) => alSay(stage, c, 'bad') },
          { type: 'button', key: 'warn', label: 'Warning', icon: 'alert', run: (stage, c) => alSay(stage, c, 'warn') },
        ],
        html: (c) => `<div class="cp-al-form"><div class="cp-al-slot${c.look === 'banner' ? ' cp-al-slot--bar' : ''}"></div>`
          + `${C.field('Shop name', C.input({ value: 'Corner Bakery' }))}${C.field('Contact email', C.input({ value: 'hello@example.com', type: 'email' }))}`
          + `<div class="cp-al-foot">${C.btn('Save', { variant: 'primary', size: 'sm' })}</div></div>`,
        mount: (stage, c) => {
          M.reduceMotion(c.rm ? true : null);
          const slot = stage.querySelector('.cp-al-slot');
          const a = slot.__al = C.alert(slot, { tone: c.tone, look: c.look, ...AL_MSG[c.tone], dismissible: c.dismiss, actions: alActions(c.tone, c.acts) });
          const save = stage.querySelector('.cp-al-foot .gk-btn');
          save.addEventListener('click', () => alSay(stage, c, a.tone === 'good' ? 'bad' : 'good'));
          return () => { a.destroy(); M.reduceMotion(null); };
        },
        code: (c) => {
          const m = AL_MSG[c.tone];
          const opts = [
            `tone: '${c.tone}',`,
            c.look !== 'soft' ? `look: '${c.look}',${c.look === 'banner' ? '                // a full-width bar' : ''}` : '',
            `title: '${m.title}',`,
            `body: '${m.body}',   // HTML`,
            c.dismiss ? 'dismissible: true,               // × button (and Esc)' : '',
            c.acts ? `actions: [                       // a run() that returns a Promise makes its button wait\n${alActsCode(c.tone)}\n  ],` : '',
          ].filter(Boolean);
          return tabsOf(`import { alert } from '@gecko-ui-kit/components'
${c.rm ? "import { reduceMotion } from '@gecko-ui-kit/motion'\n\nreduceMotion(true)   // it changes, opens and closes at once\n" : ''}
const note = alert(document.querySelector('#save-note'), {
  ${opts.join('\n  ')}
})

form.addEventListener('submit', async (e) => {
  e.preventDefault()
  try {
    await save()
    note.update({ tone: 'good', title: '${AL_MSG.good.title}', body: '${AL_MSG.good.body}'${c.acts ? `,\n      actions: [\n${alActsCode('good', '      ')}\n      ]` : ''} })
  } catch {
    note.update({ tone: 'bad', title: '${AL_MSG.bad.title}', body: '${AL_MSG.bad.body}'${c.acts ? `,\n      actions: [\n${alActsCode('bad', '      ')}\n      ]` : ''} })
  }
  if (!note.open) note.show()   // grow it back if it was closed
})
// note.shake() — a nudge when the same message shows again · await note.close()`,
            `<form id="shop-form" class="gk-card">
  <div id="save-note"></div>
  <label class="gk-field"><span>Shop name</span><input class="gk-input" value="Corner Bakery"></label>
  <label class="gk-field"><span>Contact email</span><input class="gk-input" type="email" value="hello@example.com"></label>
  <button class="gk-btn gk-btn--primary gk-btn--sm">Save</button>
</form>`,
            c.look === 'banner'
              ? '#save-note { margin: -18px -18px 16px; }   /* the bar runs edge to edge of the card */\n#save-note .gk-al__box { border-radius: var(--gk-r-lg) var(--gk-r-lg) 0 0; }'
              : '#save-note { margin-bottom: 14px; }\n/* (optional) your own colours for a tone */\n#save-note .gk-al--info { --gk-al-c: #0e7c86; --gk-al-soft: #e0f4f5; --gk-al-on: #fff; }');
        },
      },
      {
        title: 'Offline banner',
        desc: 'A bar across the top of the app. “Go offline” grows it open (or nudges it if it is already there); “Back online” turns it green with a new message, then it folds away by itself.',
        stage: { height: 360, pad: true, center: false },
        controls: [
          { type: 'seg', key: 'lang', label: 'Language', options: [['th', 'ไทย'], ['en', 'English']], value: 'th' },
          { type: 'switch', key: 'dismiss', label: 'Close button', value: true },
          { type: 'switch', key: 'retry', label: 'Retry button', value: true },
          { type: 'button', key: 'off', label: 'Go offline', icon: 'globe', run: (stage, c) => {
            const a = stage.querySelector('.cp-al-net').__al, T = AL_NET[c.lang]; if (!a) return;
            clearTimeout(stage.__alT);
            const was = a.open && a.tone === 'warn';
            a.update({ tone: 'warn', ...T.off, actions: c.retry ? [{ label: T.retry, run: (x) => alWait(1200).then(() => x.shake()) }] : [] });
            if (!a.open) a.show(); else if (was) a.shake();
          } },
          { type: 'button', key: 'on', label: 'Back online', icon: 'check', run: (stage, c) => {
            const a = stage.querySelector('.cp-al-net').__al, T = AL_NET[c.lang]; if (!a || !a.open) return;
            a.update({ tone: 'good', ...T.on, actions: [] });
            clearTimeout(stage.__alT);
            stage.__alT = setTimeout(() => a.close(), 2200);
          } },
        ],
        html: (c) => {
          const T = AL_NET[c.lang];
          return `<div class="cp-al-app"><div class="cp-al-top">${icon('calendar')}<b>${esc(T.app)}</b></div><div class="cp-al-net"></div>`
            + `<div class="cp-al-page">${T.rows.map((r) => `<div class="cp-al-row"><i></i><b>${esc(r)}</b></div>`).join('')}</div></div>`;
        },
        mount: (stage, c) => {
          const T = AL_NET[c.lang], slot = stage.querySelector('.cp-al-net');
          const a = slot.__al = C.alert(slot, {
            tone: 'warn', look: 'banner', ...T.off, dismissible: c.dismiss, words: T.words,
            actions: c.retry ? [{ label: T.retry, run: (x) => alWait(1200).then(() => x.shake()) }] : [],
          });
          return () => { clearTimeout(stage.__alT); a.destroy(); };
        },
        code: (c) => {
          const T = AL_NET[c.lang], th = c.lang === 'th';
          const opts = [
            "tone: 'warn',",
            "look: 'banner',                  // a full-width bar",
            'open: !navigator.onLine,         // hidden until the connection drops',
            `title: '${T.off.title}',`,
            `body: '${T.off.body}',`,
            c.dismiss ? 'dismissible: true,' : '',
            c.retry ? `actions: [{ label: '${T.retry}', run: () => sync() }],   // the button waits for sync()` : '',
            th ? "words: { close: 'ปิด' },          // the close button’s name" : '',
          ].filter(Boolean);
          return tabsOf(`import { alert } from '@gecko-ui-kit/components'

const net = alert(document.querySelector('#net'), {
  ${opts.join('\n  ')}
})

addEventListener('offline', () => {
  net.update({ tone: 'warn', title: '${T.off.title}', body: '${T.off.body}'${c.retry ? `, actions: [{ label: '${T.retry}', run: () => sync() }]` : ''} })
  if (net.open) net.shake(); else net.show()   // grows open from nothing
})
addEventListener('online', () => {
  net.update({ tone: 'good', title: '${T.on.title}', body: '${T.on.body}', actions: [] })   // colours cross-fade, text slides
  setTimeout(() => net.close(), 2200)          // then it folds away
})`,
            '<header class="topbar">…</header>\n<div id="net"></div>\n<main>…</main>',
            '#net { position: sticky; top: 0; z-index: 5; }   /* stays in view while the page scrolls */');
        },
      },
    ],
    api: [
      ["alert(el, { tone, title, body, icon, look, dismissible, actions, open, words, onClose })", "<code>tone: 'info' | 'good' | 'warn' | 'bad'</code>. <code>body</code> is HTML (trusted). <code>icon</code> defaults per tone (info, check, alert, close); <code>false</code> for none. <code>look: 'soft' | 'outline' | 'solid' | 'banner'</code> (banner is a full-width bar). <code>actions: [{ label, primary, run(a, button) }]</code> — a <code>run</code> that returns a Promise keeps its button disabled until it settles. <code>open: false</code> starts closed. <code>words: { close }</code>."],
      ['a.update({ tone, title, body, icon, actions })', 'Changes it in place: colours cross-fade, the icon spins out and the new one pops in, the old text slides up and away while the new text slides in, and the height follows. Only what you pass changes. While closed it just remembers the new message for <code>show()</code>.'],
      ['a.close() → Promise · a.show() → Promise', '<code>close</code> folds it away (the height closes smoothly), then empties <code>el</code> and calls <code>onClose(a)</code>. <code>show</code> grows it back; called while it is closing, it opens again from where it is.'],
      ['a.shake() · a.open · a.tone · a.destroy()', '<code>shake</code> nudges it (and wiggles the icon) — for “it’s still wrong”. Nothing happens with reduced motion.'],
      ['--gk-al-c · --gk-al-soft · --gk-al-on', 'The tone colour, the soft background (soft and banner), and the text on the solid look. Set them on <code>.gk-al</code> or on <code>.gk-al--good</code> etc. to use your own colours.'],
    ],
    notes: '<p>Screen readers: the text is a live region — <code>role="status"</code> (polite) for info and good, <code>role="alert"</code> (assertive) for warn and bad — so an <code>update()</code> is read out. The buttons sit outside it, so they are not read with every change. The close button is a real button named by <code>words.close</code>; Esc closes it while focus is inside. If focus was on the close button, move it somewhere useful in <code>onClose</code>. With reduced motion it opens, changes and closes at once, with no colour fade.</p>',
  },
  /* ======================================================================= progress › tracker */
  tracker: {
    title: 'Status tracker',
    lead: 'Where something is on its way: a rental, a delivery, a repair. Stages behind it are ticked, the current one <b>breathes</b>, and when it moves on the <b>line fills and the dot travels</b> to the next stage. A stage can be <b>late</b> or have a <b>problem</b>, with a short note. A row on wide screens, a list on narrow ones.',
    examples: [
      {
        title: 'Where is my bike?',
        desc: 'Pick a stage and watch the dot travel there, ticking off every stage it passes. Make the window narrow (or pick Vertical) and it stands up as a list.',
        stage: { height: 260, pad: true },
        controls: [
          { type: 'seg', key: 'at', label: 'Now at', options: [['booked', 'Booked'], ['out', 'Picked up'], ['use', 'In use'], ['back', 'Returned']], value: 'use' },
          { type: 'seg', key: 'dir', label: 'Direction', options: [['auto', 'By width'], ['horizontal', 'Row'], ['vertical', 'List']], value: 'auto' },
          { type: 'switch', key: 'late', label: 'Picked up late', value: false },
          { type: 'seg', key: 'lang', label: 'Language', options: [['en', 'English'], ['th', 'ไทย']], value: 'en' },
        ],
        html: () => '<div class="cp-trk"></div>',
        mount: (stage, c) => {
          const t = C.tracker(stage.querySelector('.cp-trk'), { stages: tkRent(c), value: c.at, direction: c.dir, words: c.lang === 'th' ? TK_TH : null });
          stage.__tk = t;
          return () => { t.destroy(); delete stage.__tk; };
        },
        update: (stage, c, k) => {
          const t = stage.__tk; if (!t) return;
          if (k === 'at') t.set(c.at);
          else if (k === 'dir') t.update({ direction: c.dir });
          else t.update({ stages: tkRent(c), words: c.lang === 'th' ? TK_TH : null });
        },
        code: (c) => tabsOf(`import { tracker } from '@gecko-ui-kit/components'

const status = tracker(document.querySelector('#rental-status'), {
  stages: [
${tkRent(c).map((s) => `    { id: ${q(s.id)}, label: ${q(s.label)}, time: ${q(s.time)}, sub: ${q(s.sub)}${s.flag ? `, flag: ${q(s.flag)}, note: ${q(s.note)}` : ''} },`).join('\n')}
  ],
  value: ${q(c.at)},${c.dir !== 'auto' ? `\n  direction: ${q(c.dir)},` : '                          // a row when there is room, a list when narrow'}${c.lang === 'th' ? `\n  words: ${hWordsLit(TK_TH)},` : ''}
})

// later, when the rider brings it back:
status.set('back')`, '<div id="rental-status"></div>'),
      },
      {
        title: 'A delivery with a problem',
        desc: 'A camera on its way to a hotel in Phuket. Mark the current stage late or as a problem, show the expected times, then press Next stage.',
        stage: { height: 260, pad: true },
        controls: [
          { type: 'seg', key: 'issue', label: 'Out for delivery', options: [['', 'On time'], ['warn', 'Late'], ['bad', 'Problem']], value: 'warn' },
          { type: 'switch', key: 'expected', label: 'Expected times', value: true },
          { type: 'seg', key: 'size', label: 'Size', options: [['sm', 'Small'], ['', 'Medium']], value: '' },
          { type: 'button', key: 'next', label: 'Next stage', icon: 'arrowR', primary: true, run: (stage) => stage.__tk?.next() },
          { type: 'button', key: 'again', label: 'Start over', icon: 'refresh', run: (stage) => stage.__tk?.set('ordered') },
        ],
        html: () => '<div class="cp-trk"></div>',
        mount: (stage, c) => {
          const t = C.tracker(stage.querySelector('.cp-trk'), {
            stages: tkShip(c), value: 'out', size: c.size,
            onChange: (id, s) => O.toast(esc(s.label), { tone: id === 'done' ? 'good' : undefined }),
          });
          stage.__tk = t;
          return () => { t.destroy(); delete stage.__tk; };
        },
        update: (stage, c, k) => { const t = stage.__tk; if (!t) return; t.update(k === 'size' ? { size: c.size } : { stages: tkShip(c) }); },
        code: (c) => tabsOf(`import { tracker } from '@gecko-ui-kit/components'

const delivery = tracker(document.querySelector('#delivery'), {
  stages: [
${tkShip(c).map((s) => `    { ${Object.entries(s).map(([k, v]) => `${k}: ${q(v)}`).join(', ')} },`).join('\n')}
  ],
  value: 'out',${c.size ? `\n  size: ${q(c.size)},` : ''}
  onChange: (id, stage) => toast(stage.label),
})

delivery.next()      // Out for delivery → Delivered (calls onChange)`, '<div id="delivery"></div>'),
      },
    ],
    api: [
      ['tracker(el, { stages, value, finish, direction, minStage, size, words, onChange })', '<code>stages</code>: <code>{ id, label, time, sub, expected, flag, note }</code> in order; <code>flag</code> is <code>warn</code> (late) or <code>bad</code> (problem). <code>value</code>: the current stage id. <code>finish</code> (on): the last stage, once reached, is ticked. <code>direction</code>: <code>auto</code>, <code>horizontal</code> or <code>vertical</code>; auto needs <code>minStage</code> (120 px) per stage to stay in a row.'],
      ['t.value · t.index · t.stage · t.set(id, { animate, silent }) · t.next() · t.prev() · t.update(opts) · t.destroy()', '<code>set</code> is quiet; <code>next</code> / <code>prev</code> call <code>onChange(id, stage)</code>.'],
      ['words: { label, done, now, todo, warn, bad, expected, moved }', 'Every text; <code>{time}</code> and <code>{label}</code> are filled in.'],
    ],
    notes: '<p>It is an ordered list: the current stage has <code>aria-current="step"</code>, every stage starts with a hidden “Done:”, “Current:” or “Not yet:”, a late or problem note says so in words (not only in colour), and a move to a new stage is announced politely. It measures itself, so it lies down or stands up inside cards and side panels too. With reduced motion the stages change at once and the dot does not breathe.</p>',
  },
  /* ======================================================================= progress › segbar */
  segbar: {
    title: 'Segmented progress',
    lead: 'A row of short bars, one per step, like the bars on top of a story: finished ones full, <b>the current one filling</b>, the rest empty. It can fill <b>by itself over time</b> (with pause and play), jump when you <b>tap a bar</b>, and its “Step 2 of 4” label <b>rolls</b>.',
    examples: [
      {
        title: 'Photo story of a listing',
        desc: 'Each photo stays a few seconds, then the next bar starts. Tap the right or left side of the photo to skip, tap a bar to jump, or pause.',
        stage: { height: 400, center: true },
        controls: [
          { type: 'range', key: 'dur', label: 'Seconds a photo', min: 2, max: 8, step: 1, value: 4, unit: ' s' },
          { type: 'switch', key: 'jump', label: 'Tap a bar to jump', value: true },
          { type: 'switch', key: 'loop', label: 'Start again at the end', value: true },
        ],
        html: () => `<div class="cp-sgb-story"><div class="cp-sgb-story__bars"></div><div class="cp-sgb-story__pic" aria-hidden="true"></div><p class="cp-sgb-story__cap"></p>
          <button type="button" class="cp-sgb-story__tap cp-sgb-story__tap--prev" aria-label="Previous photo"></button><button type="button" class="cp-sgb-story__tap cp-sgb-story__tap--next" aria-label="Next photo"></button></div>`,
        mount: (stage, c) => {
          const sp = C.segProgress(stage.querySelector('.cp-sgb-story__bars'), {
            count: SGB_SLIDES.length, duration: c.dur, look: 'media', label: false, jump: c.jump, loop: c.loop,
            onStep: (i) => sgbSlide(stage, i),
          });
          sgbSlide(stage, 0);
          stage.querySelector('.cp-sgb-story__tap--prev').onclick = () => sp.prev();
          stage.querySelector('.cp-sgb-story__tap--next').onclick = () => sp.next();
          stage.__sp = sp;
          return () => { sp.destroy(); delete stage.__sp; };
        },
        update: (stage, c, k) => { const sp = stage.__sp; if (!sp) return; sp.update(k === 'dur' ? { duration: c.dur } : k === 'jump' ? { jump: c.jump } : { loop: c.loop }); },
        code: (c) => tabsOf(`import { segProgress } from '@gecko-ui-kit/components'

const story = segProgress(document.querySelector('#story-bars'), {
  count: photos.length,
  duration: ${c.dur},                 // seconds a photo, then the next bar starts
  look: 'media',               // white bars on top of the photo
  label: false,${c.jump ? '\n  jump: true,                  // tap a bar (or use the arrow keys) to go there' : ''}${c.loop ? '\n  loop: true,' : ''}
  onStep: (i) => showPhoto(i),${c.loop ? '' : '\n  onEnd: () => closeStory(),'}
})

nextSide.onclick = () => story.next()
prevSide.onclick = () => story.prev()`, `<div class="story">
  <div id="story-bars"></div>
  <img src="click-125-front.jpg" alt="">
</div>`),
      },
      {
        title: 'Booking steps',
        desc: 'Without a duration you say how full the current bar is (say, how much of this form is filled in). Next and Back roll the label.',
        stage: { height: 180, pad: true, center: true },
        controls: [
          { type: 'range', key: 'fill', label: 'Current step filled', min: 0, max: 100, step: 5, value: 40, unit: '%' },
          { type: 'seg', key: 'size', label: 'Bar', options: [['sm', 'Thin'], ['', 'Medium'], ['lg', 'Thick']], value: '' },
          { type: 'switch', key: 'label', label: '“Step 2 of 4” line', value: true },
          { type: 'seg', key: 'lang', label: 'Language', options: [['en', 'English'], ['th', 'ไทย']], value: 'en' },
          { type: 'button', key: 'back', label: 'Back', icon: 'chevL', run: (stage) => stage.__sp?.prev() },
          { type: 'button', key: 'next', label: 'Next', icon: 'chevR', primary: true, run: (stage) => stage.__sp?.next() },
        ],
        html: () => '<div class="cp-sgb-steps"></div>',
        mount: (stage, c) => {
          const sp = C.segProgress(stage.querySelector('.cp-sgb-steps'), {
            steps: SGB_STEPS[c.lang], value: { index: 1, fraction: c.fill / 100 }, size: c.size, label: c.label, jump: true,
            words: c.lang === 'th' ? SGB_TH : null,
          });
          stage.__sp = sp;
          return () => { sp.destroy(); delete stage.__sp; };
        },
        update: (stage, c, k) => {
          const sp = stage.__sp; if (!sp) return;
          if (k === 'fill') sp.set({ index: sp.index, fraction: c.fill / 100 });
          else if (k === 'size') sp.update({ size: c.size });
          else if (k === 'label') sp.update({ label: c.label });
          else sp.update({ steps: SGB_STEPS[c.lang], words: c.lang === 'th' ? SGB_TH : null });
        },
        code: (c) => tabsOf(`import { segProgress } from '@gecko-ui-kit/components'

const progress = segProgress(document.querySelector('#booking-progress'), {
  steps: ${lit(SGB_STEPS[c.lang])},
  value: { index: 1, fraction: ${c.fill / 100} },   // on step 2, its bar ${c.fill}% full
  jump: true,${c.size ? `\n  size: ${q(c.size)},` : ''}${c.label ? '' : '\n  label: false,'}${c.lang === 'th' ? `\n  words: ${hWordsLit(SGB_TH)},` : ''}
  onChange: ({ index }) => showStep(index),
})

nextButton.onclick = () => progress.next()
backButton.onclick = () => progress.prev()`, '<div id="booking-progress"></div>'),
      },
    ],
    api: [
      ['segProgress(el, { count, steps, value, duration, autoplay, loop, jump, label, toggle, look, size, words, onStep, onEnd, onChange })', '<code>count</code> or <code>steps</code> (names). <code>value</code>: a step index or <code>{ index, fraction }</code>. <code>duration</code> (s): fill by itself like stories (0 = you set the fraction). <code>jump</code>: each bar is a button. <code>toggle</code>: the pause button (shown with a duration). <code>look</code>: <code>media</code> for white bars on a photo. <code>size</code>: <code>sm</code> / <code>lg</code>.'],
      ['sp.value · sp.index · sp.playing · sp.ended · sp.set(v, { animate, silent }) · sp.next() · sp.prev() · sp.play() · sp.pause() · sp.update(opts) · sp.destroy()', '<code>value</code> is <code>{ index, fraction }</code>. <code>onChange</code> runs when the step changes, not on every frame.'],
      ['words: { step, label, steps, goTo, pause, play }', 'Every text; <code>{n}</code> and <code>{total}</code> are filled in.'],
    ],
    notes: '<p>The bars are one <code>role="progressbar"</code> whose text says “Step 2 of 4: Dates”; it changes when the step changes, not on every frame. With <code>jump</code> the bars are buttons in one Tab stop: the arrow keys, Home and End move between steps. Timed playback always has a pause button, so nobody is rushed. With reduced motion the bars still fill over time (that is the information), but the label does not roll.</p>',
  },
  /* ======================================================================= progress › completeness */
  completeness: {
    title: 'Profile completeness',
    lead: '“Your profile is 60% complete”: a ring that <b>fills and counts</b>, the things that make it up with their weight, done ones <b>ticked and struck through</b>, missing ones as buttons, and a hint for the <b>next best thing</b>. At 100% it <b>glows, throws confetti</b> and folds to a small “Complete” badge.',
    examples: [
      {
        title: 'Bike owner profile',
        desc: 'Press a missing item (or the hint): the demo pretends you filled it in and calls complete(id). Fill them all to see the celebration and the fold.',
        stage: { height: 470, pad: true, center: true },
        controls: [
          { type: 'switch', key: 'fold', label: 'Fold when complete', value: true },
          { type: 'switch', key: 'hint', label: 'Next best hint', value: true },
          { type: 'switch', key: 'party', label: 'Confetti at 100%', value: true },
          { type: 'seg', key: 'lang', label: 'Language', options: [['en', 'English'], ['th', 'ไทย']], value: 'en' },
          { type: 'button', key: 'one', label: 'Do the next one', icon: 'check', primary: true, run: (stage) => { const cp = stage.__cp; if (!cp) return; const it = cp.value.filter((x) => !x.done).sort((a, b) => b.weight - a.weight)[0]; if (it) cp.complete(it.id); } },
          { type: 'button', key: 'reset', label: 'Start over', icon: 'refresh', run: (stage, c) => stage.__cp?.set(cplOwner(c.lang)) },
        ],
        html: () => '<div class="cp-cpl"></div>',
        mount: (stage, c) => {
          const cp = C.completeness(stage.querySelector('.cp-cpl'), {
            items: cplOwner(c.lang), fold: c.fold, hint: c.hint, celebrate: c.party, words: c.lang === 'th' ? CPL_TH : null,
            onPick: (item, api) => { O.toast(esc(c.lang === 'th' ? `เปิด: ${item.label}` : `Opening: ${item.label}`)); setTimeout(() => api.complete(item.id), 700); },
          });
          stage.__cp = cp;
          return () => { cp.destroy(); delete stage.__cp; };
        },
        update: (stage, c, k) => {
          const cp = stage.__cp; if (!cp) return;
          if (k === 'lang') cp.update({ words: c.lang === 'th' ? CPL_TH : null, items: cp.value.map((it) => ({ ...it, label: cplOwner(c.lang).find((x) => x.id === it.id).label, sub: cplOwner(c.lang).find((x) => x.id === it.id).sub })) });
          else cp.update(k === 'fold' ? { fold: c.fold } : k === 'hint' ? { hint: c.hint } : { celebrate: c.party });
        },
        code: (c) => tabsOf(`import { completeness } from '@gecko-ui-kit/components'

const profile = completeness(document.querySelector('#profile-progress'), {
  items: [
${cplOwner(c.lang).map((it) => `    { id: ${q(it.id)}, label: ${q(it.label)}, weight: ${it.weight}${it.done ? ', done: true' : ''} },`).join('\n')}
  ],${c.fold ? '' : '\n  fold: false,                 // stay open at 100%'}${c.hint ? '' : '\n  hint: false,'}${c.party ? '' : '\n  celebrate: false,            // no glow or confetti'}${c.lang === 'th' ? `\n  words: ${hWordsLit(CPL_TH)},` : ''}
  onPick: (item) => openForm(item.id),   // a missing item was pressed
})

// when the form is saved:
profile.complete('photo')`, '<div id="profile-progress"></div>'),
      },
      {
        title: 'Listing quality',
        desc: 'Set the whole list at once with set(items): the rows that changed animate and the ring counts to the new share.',
        stage: { height: 440, pad: true, center: true },
        controls: [
          { type: 'seg', key: 'state', label: 'Listing', options: [['start', 'Just started'], ['half', 'Half way'], ['done', 'All done']], value: 'half' },
          { type: 'range', key: 'size', label: 'Ring size', min: 48, max: 96, step: 8, value: 64, unit: ' px' },
        ],
        html: () => '<div class="cp-cpl"></div>',
        mount: (stage, c) => {
          const cp = C.completeness(stage.querySelector('.cp-cpl'), { items: cplListing(c.state), title: 'Your listing', size: c.size, fold: false, words: { complete: 'Listing ready', allDone: 'Renters can book it now' } });
          stage.__cp = cp;
          return () => { cp.destroy(); delete stage.__cp; };
        },
        update: (stage, c, k) => { const cp = stage.__cp; if (!cp) return; if (k === 'state') cp.set(cplListing(c.state)); else cp.update({ size: c.size }); },
        code: (c) => tabsOf(`import { completeness } from '@gecko-ui-kit/components'

const listing = completeness(document.querySelector('#listing-quality'), {
  title: 'Your listing',${c.size !== 64 ? `\n  size: ${c.size},` : ''}
  fold: false,
  words: { complete: 'Listing ready', allDone: 'Renters can book it now' },
  items: [
${cplListing(c.state).map((it) => `    { id: ${q(it.id)}, label: ${q(it.label)}, weight: ${it.weight}${it.done ? ', done: true' : ''} },`).join('\n')}
  ],
})

listing.set(await api.listingChecklist(id))   // rows that changed animate`, '<div id="listing-quality"></div>'),
      },
    ],
    api: [
      ['completeness(el, { items, title, size, hint, celebrate, fold, foldDelay, words, onPick, onChange, onComplete })', '<code>items</code>: <code>{ id, label, weight, done, sub }</code>; weights are shares of the total. <code>size</code>: ring px (64). <code>hint</code> (on): the next best thing. <code>celebrate</code> (on): glow + confetti at 100%. <code>fold</code> (on): fold to a badge at 100%, <code>foldDelay</code> 1.4 s later.'],
      ['cp.value · cp.percent · cp.folded · cp.set(items) · cp.complete(id) · cp.fold(on) · cp.update(opts) · cp.destroy()', '<code>complete</code> marks one done and calls <code>onChange(items)</code>; <code>set</code> is quiet.'],
      ['words: { title, pct, next, gain, done, todo, complete, allDone, show, hide }', 'Every text; <code>{p}</code> and <code>{label}</code> are filled in.'],
    ],
    notes: '<p>The ring is a <code>role="progressbar"</code> named after the title; every item starts with a hidden “Done:” or “To do:”, missing ones are real buttons, and a new percentage is announced politely. When an item you just pressed turns into a done row, the focus moves on to the next missing one. The folded badge has a button to open the list again. With reduced motion there is no confetti, counting or folding animation.</p>',
  },
  /* ======================================================================= progress › goal */
  goal: {
    title: 'Goal & budget bar',
    lead: 'An amount on its way to a target: sales, savings, a budget. The amount <b>counts up</b> while the bar fills, <b>milestones light up</b> as it passes them, a <b>ghost bar</b> shows where you should be by today, and past the target it either <b>celebrates</b> (goal) or turns <b>red with the extra drawn past the line</b> (budget).',
    examples: [
      {
        title: 'December rental income',
        desc: 'Drag the amount. Passing a milestone pops its marker; reaching ฿60,000 turns the bar green with a little confetti; going past it makes room so the extra fits.',
        stage: { height: 230, pad: true, center: true },
        controls: [
          { type: 'range', key: 'amount', label: 'Earned', min: 0, max: 80000, step: 2500, value: 42500, unit: ' ฿' },
          { type: 'switch', key: 'plan', label: 'Where we should be today', value: true },
          { type: 'switch', key: 'party', label: 'Confetti at the goal', value: true },
          { type: 'seg', key: 'lang', label: 'Language', options: [['en', 'English'], ['th', 'ไทย']], value: 'en' },
        ],
        html: () => '<div class="cp-goal"></div>',
        mount: (stage, c) => {
          const gbar = C.goalBar(stage.querySelector('.cp-goal'), {
            value: c.amount, target: 60000, milestones: GB_MILES[c.lang], expected: c.plan ? 30000 : null, format: hBaht,
            title: c.lang === 'th' ? 'รายได้ค่าเช่า ธันวาคม' : 'December rental income', celebrate: c.party, words: c.lang === 'th' ? GB_TH : null,
          });
          stage.__gb = gbar;
          return () => { gbar.destroy(); delete stage.__gb; };
        },
        update: (stage, c, k) => {
          const gbar = stage.__gb; if (!gbar) return;
          if (k === 'amount') gbar.set(c.amount);
          else gbar.update({ expected: c.plan ? 30000 : null, celebrate: c.party, milestones: GB_MILES[c.lang], title: c.lang === 'th' ? 'รายได้ค่าเช่า ธันวาคม' : 'December rental income', words: c.lang === 'th' ? GB_TH : null });
        },
        code: (c) => tabsOf(`import { goalBar } from '@gecko-ui-kit/components'

const income = goalBar(document.querySelector('#income'), {
  title: ${q(c.lang === 'th' ? 'รายได้ค่าเช่า ธันวาคม' : 'December rental income')},
  value: ${c.amount},
  target: 60000,
  milestones: [${GB_MILES[c.lang].map((m) => `{ at: ${m.at}, label: ${q(m.label)} }`).join(', ')}],${c.plan ? '\n  expected: 30000,             // half way through the month' : ''}
  format: (n) => '฿' + Math.round(n).toLocaleString(),${c.party ? '' : '\n  celebrate: false,'}${c.lang === 'th' ? `\n  words: ${hWordsLit(GB_TH)},` : ''}
  onReach: () => toast('Goal reached!'),
})

income.set(${c.amount + 2500})   // a new booking came in: counts and fills`, '<div id="income"></div>'),
      },
      {
        title: 'Repair budget',
        desc: 'Budget mode: amber from the warning line, red past 100%, and the part over budget is striped past the budget line. Here, spending less than planned is the good side.',
        stage: { height: 230, pad: true, center: true },
        controls: [
          { type: 'range', key: 'spent', label: 'Spent', min: 0, max: 20000, step: 500, value: 9500, unit: ' ฿' },
          { type: 'range', key: 'warn', label: 'Warn from', min: 50, max: 95, step: 5, value: 80, unit: '%' },
          { type: 'switch', key: 'plan', label: 'Planned by today', value: true },
        ],
        html: () => '<div class="cp-goal"></div>',
        mount: (stage, c) => {
          const gbar = C.goalBar(stage.querySelector('.cp-goal'), {
            mode: 'budget', value: c.spent, target: 15000, warnAt: c.warn / 100, expected: c.plan ? 10000 : null, format: hBaht,
            title: 'Fleet repairs this quarter', milestones: [{ at: 5000, label: 'Tyres' }],
            onOver: () => O.toast('Over the repair budget', { tone: 'bad' }),
          });
          stage.__gb = gbar;
          return () => { gbar.destroy(); delete stage.__gb; };
        },
        update: (stage, c, k) => {
          const gbar = stage.__gb; if (!gbar) return;
          if (k === 'spent') gbar.set(c.spent); else gbar.update({ warnAt: c.warn / 100, expected: c.plan ? 10000 : null });
        },
        code: (c) => tabsOf(`import { goalBar } from '@gecko-ui-kit/components'
import { toast } from '@gecko-ui-kit/overlays'

const repairs = goalBar(document.querySelector('#repairs'), {
  mode: 'budget',
  title: 'Fleet repairs this quarter',
  value: ${c.spent},
  target: 15000,${c.warn !== 80 ? `\n  warnAt: ${c.warn / 100},                // amber from ${c.warn}% of the budget` : '                     // amber from 80% (warnAt: 0.8)'}
  milestones: [{ at: 5000, label: 'Tyres' }],${c.plan ? '\n  expected: 10000,             // planned spend by today' : ''}
  format: (n) => '฿' + Math.round(n).toLocaleString(),
  onOver: () => toast('Over the repair budget', { tone: 'bad' }),
})`, '<div id="repairs"></div>'),
      },
    ],
    api: [
      ['goalBar(el, { value, target, mode, warnAt, milestones, expected, format, title, showTarget, celebrate, words, onReach, onOver, onMilestone, onChange })', '<code>mode</code>: <code>goal</code> (past the target = good) or <code>budget</code> (amber from <code>warnAt</code> 0.8, red past 100%). <code>milestones</code>: <code>{ at, label }</code>. <code>expected</code>: where you should be today (a ghost bar + ahead / behind). <code>format(n)</code>: money text.'],
      ['gb.value · gb.set(n, { animate, silent }) · gb.update(opts) · gb.destroy()', '<code>set</code> counts and fills to the new amount; <code>update</code> takes new targets, milestones, words…'],
      ['words: { label, of, toGo, reached, overGoal, left, overBudget, target, budget, expected, ahead, behind, onPlan }', 'Every text; <code>{amount}</code> and <code>{target}</code> are filled in.'],
    ],
    notes: '<p>The bar is a <code>role="progressbar"</code> whose text says the amount, the target, the share and the state (“฿17,500 to go”, “฿2,000 over budget”); a new state is announced politely. The labels under the bar never overlap: one that would touch its neighbour moves to a second row. With reduced motion the amount and bar change at once, without counting, gliding or confetti.</p>',
  },
  /* ======================================================================= progress › bgtask */
  bgtask: {
    title: 'Background task',
    lead: 'A card in the corner for a job that keeps running while people go on working: an export, a big upload, a sync. It shows a bar, a line like “12 of 40 pages · about 1 min left” and Cancel. <b>Minimise</b> shrinks the card into a small pill with a ring; several tasks <b>stack up</b>. When it is done a tick <b>draws itself</b> and an action such as “Open file” appears; if it fails it offers Retry.',
    examples: [
      {
        title: 'Export a rentals report',
        desc: 'Press the button. The card slides in at the corner of the window; try Minimise and click the pill to bring it back. “Can’t tell” is for jobs that do not know how far they are.',
        stage: { height: 230, center: true },
        controls: [
          { type: 'seg', key: 'kind', label: 'Progress', options: [['pct', 'Percent'], ['indet', 'Can’t tell']], value: 'pct' },
          { type: 'seg', key: 'place', label: 'Corner', options: [['end', 'Right'], ['start', 'Left']], value: 'end' },
          { type: 'switch', key: 'action', label: '“Open file” when done', value: true },
          { type: 'switch', key: 'min', label: 'Start as a pill', value: false },
          { type: 'seg', key: 'lang', label: 'Language', options: [['en', 'English'], ['th', 'ไทย']], value: 'en' },
          { type: 'button', key: 'go', label: 'Start export', icon: 'download', primary: true, run: (stage) => stage.__start?.(false) },
          { type: 'button', key: 'bad', label: 'Start one that fails', icon: 'alert', run: (stage) => stage.__start?.(true) },
        ],
        html: (c) => `<div class="cp-bgt-demo"><span class="cp-bgt-ico">${icon('file')}</span><div class="cp-bgt-txt"><b>${c.lang === 'th' ? 'รายงานการเช่า เดือนพฤศจิกายน' : 'Rentals report · November'}</b><small>${c.lang === 'th' ? '40 หน้า · เชียงใหม่ และ ภูเก็ต' : '40 pages · Chiang Mai and Phuket shops'}</small></div><button type="button" class="gk-btn gk-btn--primary cp-bgt-go">${icon('download')}${c.lang === 'th' ? 'ส่งออก PDF' : 'Export PDF'}</button></div>`,
        mount: (stage, c) => {
          const tasks = new Set();
          const th = c.lang === 'th';
          stage.__start = (bad) => {
            let broke = !bad;   // the failing one breaks once; Retry then gets through
            const t = O.bgTask({
              title: th ? 'กำลังส่งออกรายงานการเช่า…' : 'Exporting rentals report…', icon: 'download', place: c.place, minimized: c.min,
              progress: c.kind === 'pct' ? 0 : null, action: c.action ? (th ? 'เปิดไฟล์' : 'Open file') : '', words: th ? BGT_TH : undefined,
              onAction: () => O.toast(th ? 'เปิด rentals-nov.pdf' : 'Opening rentals-nov.pdf'),
              onClose: () => tasks.delete(t),
              run: async (task) => {
                for (let i = 1; i <= 40; i++) {
                  await bgtWait(90 + Math.random() * 110, task.signal);
                  if (!broke && i === 23) { broke = true; throw new Error(th ? 'เซิร์ฟเวอร์ไม่ตอบ ลองอีกครั้ง' : 'The PDF service did not answer'); }
                  if (c.kind === 'pct') task.progress(i / 40, th ? `${i} จาก 40 หน้า` : `${i} of 40 pages`);
                  else task.progress(null, th ? `ทำไปแล้ว ${i} หน้า` : `${i} pages so far`);
                }
              },
            });
            tasks.add(t);
          };
          const go = () => stage.__start(false);
          stage.querySelector('.cp-bgt-go').addEventListener('click', go);
          return () => { tasks.forEach((t) => t.destroy()); delete stage.__start; };
        },
        code: (c) => [{ label: 'JS', lang: 'js', code: `import { bgTask } from '@gecko-ui-kit/overlays'

exportBtn.addEventListener('click', () => {
  bgTask({
    title: ${q(c.lang === 'th' ? 'กำลังส่งออกรายงานการเช่า…' : 'Exporting rentals report…')},
    icon: 'download',${c.place === 'start' ? "\n    place: 'start',                    // bottom left" : ''}${c.min ? '\n    minimized: true,                   // starts as the small pill' : ''}${c.action ? `\n    action: ${q(c.lang === 'th' ? 'เปิดไฟล์' : 'Open file')},\n    onAction: () => window.open(report.url),` : ''}${c.lang === 'th' ? `\n    words: ${BGT_TH_LIT},` : ''}
    // finishes when this resolves, fails (with Retry) when it throws; task.signal aborts on Cancel
    run: async (task) => {
      for (let page = 1; page <= 40; page++) {
        await report.renderPage(page, task.signal)
        ${c.kind === 'pct' ? `task.progress(page / 40, ${c.lang === 'th' ? '`${page} จาก 40 หน้า`' : '`${page} of 40 pages`'})` : `task.progress(null, ${c.lang === 'th' ? '`ทำไปแล้ว ${page} หน้า`' : '`${page} pages so far`'})   // null = can’t tell how far`}
      }
    },
  })
})` }],
      },
      {
        title: 'Several at once',
        desc: 'Add a few tasks: they stack in the corner, newest at the bottom. One of them fails part way and offers Retry. A finished card hides itself after a while, but waits while your pointer is on it.',
        stage: { height: 170, center: true },
        controls: [
          { type: 'range', key: 'hide', label: 'Hide when done after', min: 0, max: 15, step: 1, value: 6, unit: ' s' },
          { type: 'switch', key: 'eta', label: 'Time left', value: true },
          { type: 'switch', key: 'cancel', label: 'Cancel button', value: true },
          { type: 'button', key: 'add', label: 'Add a task', icon: 'plus', primary: true, run: (stage) => stage.__add?.() },
          { type: 'button', key: 'mini', label: 'Minimise all', icon: 'minus', run: (stage) => stage.__mini?.() },
        ],
        html: () => `<p class="cp-bgt-note">${icon('layers')}<span>Tasks float above the page, in the kit’s overlay layer.</span></p>`,
        mount: (stage, c) => {
          const tasks = new Set();
          stage.__add = () => {
            const job = { ...BGT_JOBS[bgtNext++ % BGT_JOBS.length] };
            const t = O.bgTask({
              title: job.title, icon: job.icon, progress: job.n ? 0 : null, action: job.action, autoHide: c.hide * 1000, eta: c.eta, cancel: c.cancel,
              onAction: () => O.toast(job.action), onClose: () => tasks.delete(t), run: bgtRun(job),
            });
            tasks.add(t);
          };
          stage.__mini = () => tasks.forEach((t) => t.minimize());
          return () => { tasks.forEach((t) => t.destroy()); delete stage.__add; delete stage.__mini; };
        },
        code: (c) => [{ label: 'JS', lang: 'js', code: `import { bgTask } from '@gecko-ui-kit/overlays'

const task = bgTask({
  title: 'Uploading 24 photos of Honda Click…',
  icon: 'image',
  progress: 0,
  action: 'View album',
  onAction: () => router.go('/album/click-125'),${c.hide !== 6 ? `\n  autoHide: ${c.hide * 1000},${c.hide === 0 ? '                    // stays until closed' : ''}` : ''}${!c.eta ? '\n  eta: false,                     // no “about 1 min left”' : ''}${!c.cancel ? '\n  cancel: false,                  // no Cancel button' : ''}
})

uploader.on('progress', (done, total) => task.progress(done / total, \`\${done} of \${total} photos\`))
uploader.on('done', () => task.done({ title: 'Album ready' }))
uploader.on('error', (e) => task.fail(e.message))   // shows Retry when you give onRetry or run

task.minimize()   // the small pill; task.expand() brings the card back` }],
      },
    ],
    api: [
      ['bgTask({ title, sub, progress, icon, place, minimized, short, eta, cancel, action, doneTitle, doneSub, autoHide, run, words, onCancel, onAction, onRetry, onDone, onFail, onClose })', '<code>progress</code>: 0…1, or <code>null</code> for a sliding stripe. <code>place</code>: <code>end</code> (bottom right) or <code>start</code>. <code>run(task)</code>: finishes or fails on its own. <code>autoHide</code> (6000 ms; 0 = stays).'],
      ['task.progress(n, sub) · task.done({ title, sub, action, onAction }) · task.fail(message)', 'Move the bar and change the line under it; finish with a drawn tick; fail with Retry.'],
      ['task.minimize() · task.expand() · task.close() · task.destroy()', 'Card ↔ pill; close glides it away, destroy removes it at once.'],
      ['task.status · task.value · task.minimized · task.signal · task.el', '<code>status</code>: running, done, error or closed. <code>signal</code> aborts on Cancel.'],
    ],
    notes: '<p>The stack sits above the phone’s home bar (<code>--gk-safe-b</code>). If your app has a bottom tab bar, give the room it needs with <code>--gk-bgt-bottom: 72px</code>. Screen readers hear when a task starts, every quarter of the way (at most every 8 s), and when it is done or fails. With reduced motion the stripe and the ring stand still.</p>',
  },
  /* ======================================================================= progress › uploadq */
  uploadq: {
    title: 'Upload queue',
    lead: 'One panel for many uploads at once, wherever the files come from. It runs a few at a time while the rest <b>wait in line</b>, sums everything up in the header (“Uploading 3 of 8 · 45%”, speed, time left), lets you <b>pause, retry or remove</b> any file, and <b>folds finished rows</b> into a “5 done” group. It is not a drop zone: pair it with <a href="#/forms/filedrop">File drop</a> or any file picker.',
    examples: [
      {
        title: 'Photos and papers for a listing',
        desc: 'Ten files go up two at a time. Pause one, pause them all, remove one, or retry the one that breaks. Fold the list with the arrow in the header.',
        stage: { height: 520, pad: true },
        controls: [
          { type: 'range', key: 'parallel', label: 'At the same time', min: 1, max: 4, step: 1, value: 2 },
          { type: 'switch', key: 'fold', label: 'Fold finished rows', value: true },
          { type: 'switch', key: 'flaky', label: 'Flaky network', value: true },
          { type: 'seg', key: 'lang', label: 'Language', options: [['en', 'English'], ['th', 'ไทย']], value: 'en' },
          { type: 'button', key: 'more', label: 'Add 4 more files', icon: 'plus', primary: true, run: (stage) => stage.__q?.add(uqTake(4)) },
        ],
        html: () => '<div class="cp-uq"></div>',
        mount: (stage, c) => {
          uqNext = 0;
          const qu = C.uploadQueue(stage.querySelector('.cp-uq'), {
            upload: uqFake(c.flaky), parallel: c.parallel, fold: c.fold, words: c.lang === 'th' ? UQ_TH : undefined,
            onError: c.flaky ? (it) => O.toast(c.lang === 'th' ? `${it.name} ไม่สำเร็จ` : `${it.name} failed`, { tone: 'warn' }) : undefined,
          });
          qu.add(uqTake(6));
          stage.__q = qu;
          return () => { qu.destroy(); delete stage.__q; };
        },
        code: (c) => tabsOf(`import { uploadQueue } from '@gecko-ui-kit/components'${c.flaky ? "\nimport { toast } from '@gecko-ui-kit/overlays'" : ''}

${UQ_XHR}

const queue = uploadQueue(document.querySelector('#uploads'), {
  upload,${c.parallel !== 2 ? `\n  parallel: ${c.parallel},${c.parallel === 1 ? '                 // one after another' : ''}` : ''}${!c.fold ? '\n  fold: false,                // finished rows stay in the list' : ''}${c.flaky ? `\n  onError: (item) => toast(${c.lang === 'th' ? '`${item.name} ไม่สำเร็จ`' : '`${item.name} failed`'}, { tone: 'warn' }),   // the row offers Retry` : ''}${c.lang === 'th' ? `\n  words: ${UQ_TH_LIT},` : ''}
  onDone: (items) => saveListing(items.filter((i) => i.status === 'done').map((i) => i.result.url)),
})

// files from anywhere: a picker, a drop zone, the camera…
picker.addEventListener('change', () => queue.add(picker.files))`, '<div id="uploads"></div>\n<input type="file" id="picker" multiple hidden>'),
      },
      {
        title: 'Folded into the header',
        desc: 'Start with only the summary showing, for a small corner of a page. Open the list with the arrow.',
        stage: { height: 420, pad: true },
        controls: [
          { type: 'switch', key: 'collapsed', label: 'Start folded', value: true },
          { type: 'range', key: 'delay', label: 'Fold finished after', min: 0, max: 3000, step: 250, value: 1200, unit: ' ms' },
          { type: 'button', key: 'again', label: 'Import 6 more', icon: 'upload', run: (stage) => stage.__q?.add(uqTake(6)) },
        ],
        html: () => '<div class="cp-uq cp-uq--narrow"></div>',
        mount: (stage, c) => {
          const qu = C.uploadQueue(stage.querySelector('.cp-uq'), { upload: uqFake(false), parallel: 3, collapsed: c.collapsed, foldDelay: c.delay });
          qu.add(uqTake(8));
          stage.__q = qu;
          return () => { qu.destroy(); delete stage.__q; };
        },
        code: (c) => tabsOf(`import { uploadQueue } from '@gecko-ui-kit/components'

const queue = uploadQueue(document.querySelector('#import'), {
  upload,                     // see the first example
  parallel: 3,${c.collapsed ? '\n  collapsed: true,            // only the header until the arrow is pressed' : ''}${c.delay !== 1200 ? `\n  foldDelay: ${c.delay},${c.delay === 0 ? '               // fold the moment a file is done' : ''}` : ''}
})
queue.add(cameraRoll.selected)

queue.collapse(${c.collapsed ? 'false' : 'true'})       // or fold / open it from your own button`, '<div id="import"></div>'),
      },
    ],
    api: [
      ['uploadQueue(el, { upload, parallel, fold, foldDelay, collapsed, format, words, onChange, onProgress, onDone, onError })', '<code>upload(file, { progress, signal, id, resumeFrom, attempt })</code> returns a promise; call <code>progress(0…1)</code> or <code>progress(loaded, total)</code>. <code>parallel</code> (2) uploads at once; the rest are “Queued”.'],
      ['queue.add(files | [{ name, size, type }]) · queue.value', 'Add from any source. <code>value</code>: <code>[{ id, name, size, type, kind, status, progress, error, result, file }]</code>; status is queued, uploading, paused, done or error.'],
      ['queue.pause(id) · resume(id) · retry(id) · remove(id) · pauseAll() · resumeAll() · cancelAll() · clearDone()', 'The same as the buttons. Pausing aborts the upload; resuming starts it again with <code>resumeFrom</code>.'],
      ['queue.progress(id, f) · queue.done(id, result) · queue.fail(id, message)', 'Drive a row yourself when the upload runs somewhere else (no <code>upload</code> given).'],
      ['queue.collapse(on) · queue.busy · queue.update(opts) · queue.destroy()', ''],
    ],
    notes: '<p>The header and every row are real buttons with names (“Pause click-125-front.jpg”). Screen readers hear when a file is done or fails and when everything is finished, not every percent. <code>onChange</code> fires when a file is added, removed or changes status; <code>onProgress</code> at most once a frame while bytes move.</p>',
  },
  /* ======================================================================= progress › usage */
  usage: {
    title: 'Usage bar',
    lead: 'How much of a limit is used, and by what: one bar of <b>coloured parts</b> with a legend and “9.8 GB of 15 GB used · 5.2 GB left”. The parts <b>grow in one after another</b>; point at a legend item (or a part) to <b>light it up</b>. Near the limit the summary turns warm, over it turns red. It works for anything you can count, not only bytes.',
    examples: [
      {
        title: 'Shop storage',
        desc: 'Pick a smaller plan to see the warning and the over-the-limit look. The buttons change the parts and the bar glides to the new sizes.',
        stage: { height: 230, pad: true },
        controls: [
          { type: 'seg', key: 'plan', label: 'Plan', options: [['15', '15 GB'], ['11', '11 GB'], ['8', '8 GB']], value: '15' },
          { type: 'range', key: 'warn', label: 'Warn from', min: 50, max: 100, step: 5, value: 85, unit: '%' },
          { type: 'seg', key: 'size', label: 'Bar', options: [['sm', 'Thin'], ['', 'Medium'], ['lg', 'Thick']], value: '' },
          { type: 'switch', key: 'percent', label: 'Percent in legend', value: false },
          { type: 'seg', key: 'lang', label: 'Language', options: [['en', 'English'], ['th', 'ไทย']], value: 'en' },
          { type: 'button', key: 'add', label: 'Add 1 GB of video', icon: 'plus', primary: true, run: (stage) => stage.__more?.(1) },
          { type: 'button', key: 'free', label: 'Free up 1 GB', icon: 'trash', run: (stage) => stage.__more?.(-1) },
        ],
        html: () => '<div class="cp-us"></div>',
        mount: (stage, c) => {
          let extra = 0;
          const u = C.usageBar(stage.querySelector('.cp-us'), {
            title: c.lang === 'th' ? 'พื้นที่ของร้าน' : 'Shop storage', parts: usParts(c), total: +c.plan * GBy, warnAt: c.warn / 100,
            size: c.size, percent: c.percent, words: c.lang === 'th' ? US_TH : undefined,
          });
          stage.__more = (gb) => { extra = Math.max(-3 * GBy, extra + gb * GBy); u.set(usParts(c, extra)); };
          return () => { u.destroy(); delete stage.__more; };
        },
        code: (c) => tabsOf(`import { usageBar } from '@gecko-ui-kit/components'

const storage = usageBar(document.querySelector('#storage'), {
  title: ${q(c.lang === 'th' ? 'พื้นที่ของร้าน' : 'Shop storage')},
  parts: [                                   // bytes; colours come from the kit's hues in turn
    { id: 'photos', label: ${q(c.lang === 'th' ? 'รูปภาพ' : 'Photos')}, value: 4.6 * GB },
    { id: 'video', label: ${q(c.lang === 'th' ? 'วิดีโอ' : 'Video')}, value: 3.2 * GB },
    { id: 'docs', label: ${q(c.lang === 'th' ? 'เอกสาร' : 'Documents')}, value: 1.3 * GB },
    { id: 'other', label: ${q(c.lang === 'th' ? 'อื่น ๆ' : 'Other')}, value: 0.7 * GB, color: 'var(--gk-hue-slate)' },
  ],
  total: ${c.plan} * GB,${c.warn !== 85 ? `\n  warnAt: ${c.warn / 100},${c.warn === 100 ? '                              // only red, never warm' : ''}` : ''}${c.size ? `\n  size: '${c.size}',` : ''}${c.percent ? '\n  percent: true,' : ''}${c.lang === 'th' ? `\n  words: ${US_TH_LIT},` : ''}
})

storage.set(newParts)   // the parts glide to their new sizes`, '<div id="storage"></div>'),
      },
      {
        title: 'Ad credits this month',
        desc: 'Not bytes: <code>format</code> writes the amounts. Click a legend item to pick that ad type.',
        stage: { height: 210, pad: true },
        controls: [
          { type: 'seg', key: 'unit', label: 'Amounts', options: [['credits', 'Credits'], ['baht', 'Baht']], value: 'credits' },
          { type: 'switch', key: 'pick', label: 'Click to pick', value: true },
          { type: 'switch', key: 'legend', label: 'Legend', value: true },
        ],
        html: () => '<div class="cp-us"></div>',
        mount: (stage, c) => {
          const u = C.usageBar(stage.querySelector('.cp-us'), {
            title: 'Ad credits · December', parts: US_ADS, total: 5000, format: US_FMT[c.unit], legend: c.legend,
            onSelect: c.pick ? (p) => O.toast(`Showing ${p.label}`) : undefined,
          });
          return () => u.destroy();
        },
        code: (c) => tabsOf(`import { usageBar } from '@gecko-ui-kit/components'

usageBar(document.querySelector('#credits'), {
  title: 'Ad credits · December',
  parts: [
    { id: 'boost', label: 'Boosted listings', value: 1250 },
    { id: 'top', label: 'Top of search', value: 880 },
    { id: 'banner', label: 'Home banner', value: 1600 },
    { id: 'mail', label: 'Newsletter slot', value: 420 },
  ],
  total: 5000,
  format: ${c.unit === 'baht' ? '(n) => `฿${Math.round(n).toLocaleString()}`' : '(n) => `${Math.round(n).toLocaleString()} credits`'},${c.pick ? '\n  onSelect: (part) => showAds(part.id),      // legend items become buttons' : ''}${!c.legend ? '\n  legend: false,' : ''}
})`, '<div id="credits"></div>'),
      },
    ],
    api: [
      ['usageBar(el, { parts, total, warnAt, format, title, size, legend, summary, percent, words, onSelect })', '<code>parts</code>: <code>[{ id, label, value, color }]</code> (the value). <code>total</code>: the limit (0 = none). <code>warnAt</code> (0.85). <code>format(n)</code>: bytes → KB/MB/GB by default. <code>size</code>: <code>sm</code> or <code>lg</code>.'],
      ['u.set(parts) · u.update(opts) · u.highlight(id | null)', 'Glide to new parts; change any option; light one part up from your own code.'],
      ['u.value · u.used · u.state · u.el · u.destroy()', '<code>state</code>: <code>ok</code>, <code>warn</code> or <code>over</code>.'],
      ['formatBytes(n)', 'The default format, for your own labels: <code>formatBytes(2.4e9)</code> → “2.2 GB”.'],
    ],
    notes: '<p>The bar has a name that lists every part with its amount and share, for screen readers; the legend items can be reached with Tab and light up their part. When the total goes over the limit, the parts share the whole bar and it gets a red edge. With reduced motion the parts appear at once.</p>',
  },
  /* ======================================================================= progress › timeleft */
  timeleft: {
    title: 'Time left',
    lead: 'A ring that <b>empties as time runs out</b> between a start and an end, with the time left in the middle (“2h 15m”, then “14:59”, then “0:45”). It turns <b>warm near the end</b> and red at the end, then <b>counts the time late</b> (“+12m”) on a red ring that breathes once a minute. Moving the end sweeps the ring back.',
    examples: [
      {
        title: 'Rentals out right now',
        desc: 'Three rentals: plenty of time, nearly due, and late.',
        stage: { height: 290, center: true },
        controls: [
          { type: 'seg', key: 'size', label: 'Size', options: [['sm', 'Small'], ['md', 'Medium'], ['lg', 'Large']], value: 'md' },
          { type: 'range', key: 'warn', label: 'Warn in the last', min: 5, max: 50, step: 5, value: 15, unit: '%' },
          { type: 'seg', key: 'label', label: 'Label', options: [['auto', 'Until time'], ['text', 'Own text'], ['none', 'None']], value: 'auto' },
          { type: 'seg', key: 'lang', label: 'Language', options: [['en', 'English'], ['th', 'ไทย']], value: 'en' },
        ],
        html: () => `<div class="cp-tlf-row">${TLF_RENTALS.map(([who, what]) => `<div class="cp-tlf-cell"><div class="cp-tlf"></div><small class="cp-tlf-who"><b>${esc(who)}</b>${esc(what)}</small></div>`).join('')}</div>`,
        mount: (stage, c) => {
          const now = Date.now();
          const all = M.$$('.cp-tlf', stage).map((box, i) => {
            const [, , ago, ahead] = TLF_RENTALS[i];
            const end = now + ahead * TLF_MIN;
            return C.timeLeft(box, { start: now - ago * TLF_MIN, end, size: c.size, warnAt: c.warn / 100, label: tlfLabel(c, end), words: c.lang === 'th' ? TLF_TH : undefined, locale: c.lang === 'th' ? 'th-TH' : undefined });
          });
          return () => all.forEach((t) => t.destroy());
        },
        code: (c) => tabsOf(`import { timeLeft } from '@gecko-ui-kit/components'

timeLeft(document.querySelector('#due'), {
  start: rental.pickedUpAt,     // a Date, '2026-12-08T09:00' or ms
  end: rental.returnBy,${c.size !== 'md' ? `\n  size: '${c.size}',` : ''}${c.warn !== 15 ? `\n  warnAt: ${c.warn / 100},                 // warm in the last ${c.warn}%` : ''}${c.label === 'text' ? `\n  label: ${q(c.lang === 'th' ? 'คืนที่ร้านนิมมาน' : 'Return at the Nimman shop')},` : c.label === 'none' ? '\n  label: false,' : ''}${c.lang === 'th' ? `\n  locale: 'th-TH',\n  words: ${TLF_TH_LIT},` : ''}
})`, '<div id="due"></div>'),
      },
      {
        title: 'Watch it run out',
        desc: 'A fake clock that runs fast: watch it turn warm, run out and start counting the time late. “Extend 30 min” sweeps the ring back.',
        stage: { height: 290, center: true },
        controls: [
          { type: 'seg', key: 'speed', label: 'Clock', options: [['60', '60× faster'], ['300', '300×'], ['1', 'Real time']], value: '60' },
          { type: 'switch', key: 'overtime', label: 'Count time late', value: true },
          { type: 'switch', key: 'toasts', label: 'Toasts', value: true },
          { type: 'button', key: 'ext', label: 'Extend 30 min', icon: 'plus', primary: true, run: (stage) => stage.__extend?.() },
          { type: 'button', key: 'again', label: 'Start again', icon: 'refresh', run: (stage) => stage.__again?.() },
        ],
        html: () => '<div class="cp-tlf"></div>',
        mount: (stage, c) => {
          const sp = +c.speed;
          let real0 = Date.now(), fake0 = real0;
          const clock = () => fake0 + (Date.now() - real0) * sp;
          let start = 0, end = 0;
          const plan = () => { start = clock() - 12 * TLF_MIN; end = clock() + 8 * TLF_MIN; };
          plan();
          const t = C.timeLeft(stage.querySelector('.cp-tlf'), {
            start, end, now: clock, size: 'lg', overtime: c.overtime, label: undefined,
            onWarn: c.toasts ? () => O.toast('Bike due back soon', { tone: 'warn' }) : undefined,
            onEnd: c.toasts ? () => O.toast('Return time passed', { tone: 'warn', icon: 'clock' }) : undefined,
          });
          stage.__extend = () => { end += 30 * TLF_MIN; t.update({ end }); };
          stage.__again = () => { real0 = Date.now(); fake0 = real0; plan(); t.update({ start, end }); };
          return () => { t.destroy(); delete stage.__extend; delete stage.__again; };
        },
        code: (c) => tabsOf(`import { timeLeft } from '@gecko-ui-kit/components'${c.toasts ? "\nimport { toast } from '@gecko-ui-kit/overlays'" : ''}

const due = timeLeft(document.querySelector('#due'), {
  start: rental.pickedUpAt,
  end: rental.returnBy,
  size: 'lg',${c.speed !== '1' ? `\n  now: fastClock(${c.speed}),           // demo only: a clock ${c.speed}× faster (tests can pass ms too)` : ''}${!c.overtime ? '\n  overtime: false,              // stop at “Time’s up”' : ''}${c.toasts ? "\n  onWarn: () => toast('Bike due back soon', { tone: 'warn' }),\n  onEnd: () => toast('Return time passed', { tone: 'warn' }),\n  onOvertime: (msLate) => chargeLateFee(msLate),   // once a minute while late" : ''}
})

// “Extend rental”: the ring sweeps back
due.update({ end: rental.returnBy + 30 * 60e3 })`, '<div id="due"></div>'),
      },
    ],
    api: [
      ['timeLeft(el, { start, end, now, warnAt, overtime, size, label, locale, timeFormat, words, onWarn, onEnd, onOvertime, onTick })', '<code>start</code> / <code>end</code>: Date, string or ms. <code>now</code>: a function or a moment in ms (for tests). <code>warnAt</code> (0.15 of the span; above 1 = ms left). <code>size</code>: <code>sm</code>, <code>md</code>, <code>lg</code>. <code>label</code>: text, <code>false</code>, or “Until 18:00” by default.'],
      ['tl.update({ end, … }) · tl.stop() · tl.start() · tl.destroy()', '<code>update</code> sweeps the ring to the new value (e.g. after extending a rental).'],
      ['tl.left · tl.state · tl.fraction · tl.el', '<code>left</code> in ms (below 0 when late); <code>state</code>: normal, warn, over or ended.'],
    ],
    notes: '<p>Built on the kit’s <a href="#/progress/ring">Ring</a>; next to <a href="#/data/countdown">Countdown</a> (digits to a moment) this one shows a <b>span</b>: how much of it is used up, and how late it is after the end. It is a <code>role="timer"</code> whose name says the time left in words, changing at most once a minute; turning warm and running out are said once. <code>onWarn</code> and <code>onEnd</code> fire when the time crosses the line, not when it starts past it.</p>',
  },
};
