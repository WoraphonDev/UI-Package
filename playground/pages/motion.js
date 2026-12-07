/* Motion pages. Each key is a sub-page id from nav.js. See kit.js for the definition format. */
import { M, C, icon, esc, people } from '../kit.js';

/* ---------------- small helpers shared by the demos ---------------- */
const rnd = (a, b) => a + Math.random() * (b - a);
const rint = (a, b) => Math.round(rnd(a, b));
const fmt = (v, dec = 0) => Number(v).toLocaleString('en-US', { minimumFractionDigits: dec, maximumFractionDigits: dec });
/** A formatter that reads data-pre / data-suf / data-dec (the same attributes countAll uses). */
const fmtOf = (el) => (v) => (el.dataset.pre || '') + fmt(v, +(el.dataset.dec || 0)) + (el.dataset.suf || '');
const q = (s) => "'" + String(s).replace(/\\/g, '\\\\').replace(/'/g, "\\'") + "'";
const ms = (s) => Math.round(s * 1000);
const JS = (code) => ({ label: 'JS', lang: 'js', code });
const HTML = (code) => ({ label: 'HTML', lang: 'html', code });
const CSS = (code) => ({ label: 'CSS', lang: 'css', code });
const hoverHint = () => (M.fine.matches ? '' : '<p class="mo-hint">Hover effects need a mouse or trackpad, so they stay still on touch screens.</p>');
/** Force reduced motion for this one call only, then follow the OS again. */
/* hold to confirm: the settings list in two languages */
const HOLD_T = {
  en: { hint: 'Keep holding', rows: [['Archive project', 'Hidden from everyone; you can bring it back.', 'Archive', 'archive', 'accent', 'Archived'], ['Sign out everywhere', 'Every phone and computer has to sign in again.', 'Sign out', 'signout', 'warn', 'Signed out'], ['Delete 12 files', 'They cannot be brought back.', 'Delete', 'delete', 'bad', 'Deleted']] },
  th: { hint: 'กดค้างไว้', rows: [['เก็บโปรเจกต์', 'ซ่อนจากทุกคน เอากลับมาได้', 'เก็บ', 'archive', 'accent', 'เก็บแล้ว'], ['ออกจากระบบทุกเครื่อง', 'ทุกเครื่องต้องเข้าสู่ระบบใหม่', 'ออกจากระบบ', 'signout', 'warn', 'ออกแล้ว'], ['ลบ 12 ไฟล์', 'ลบแล้วเอากลับมาไม่ได้', 'ลบ', 'delete', 'bad', 'ลบแล้ว']] },
};

const scopedRM = (on, fn) => { M.reduceMotion(on ? true : null); try { return fn(); } finally { M.reduceMotion(null); } };

/* ---------------- bin: files for the list demo ---------------- */
const MO_FILES = [['Menu photos.zip', '24 MB · yesterday', 'image'], ['Rota — week 49.pdf', '310 KB · Monday', 'calendar'], ['Supplier prices.xlsx', '88 KB · last week', 'table']];

/* ---------------- download: a pretend download ---------------- */
/* Liquid tab bar demo: the tabs, a fake phone screen per tab, and the colour variables. */
const LQ_TABS = [['Home', 'home'], ['Rota', 'calendar'], ['Inbox', 'mail'], ['Team', 'people'], ['Settings', 'settings']];
const LQ_ICONS = [['Search', 'search'], ['Home', 'home'], ['Saved', 'heart'], ['Profile', 'people']];
const lqScreen = (i) => { const [t, ic] = LQ_TABS[i]; return `<h4>${t}</h4>${Array.from({ length: [3, 4, 2, 3, 4][i] }, (_, k) => `<div class="mo-phone__card"><i>${k ? '' : icon(ic)}</i><span><b style="width:${[70, 52, 64, 46][k % 4]}%"></b><b></b></span></div>`).join('')}`; };
const lqVars = (c) => (c.skin === 'colour' ? `--gk-lq-bg: ${c.color}; --gk-lq-ink: rgba(255, 255, 255, .72); --gk-lq-on: #fff; --gk-lq-on-ink: ${c.color}; --gk-lq-edge: transparent;` : c.color !== '#5b4cf0' ? `--gk-lq-on: ${c.color};` : '');
/* Expanding search demo: a short menu to filter. */
const MO_MENU = [['Green curry', 120], ['Pad thai', 90], ['Mango sticky rice', 80], ['Tom yum soup', 140], ['Som tam', 70], ['Khao soi', 110], ['Massaman curry', 130], ['Thai iced tea', 45]];
const MO_DL = [['Menu photos.zip', 6.4, 'image'], ['Rota — week 49.pdf', 1.2, 'calendar'], ['Supplier prices.xlsx', 3.5, 'table']];
/** Feed edgeProgress() made-up progress for about `secs` seconds. Returns a stop function. */
const fakeDownload = (dl, { secs = 3, unknown = false, failAt = 0, rm = false } = {}) => {
  let p = 0, t = 0, alive = true;
  const step = () => {
    if (!alive) return;
    p = Math.min(1, p + (0.25 / secs) * rnd(0.4, 1.7));
    if (failAt && p >= failAt) { scopedRM(rm, () => dl.fail()); return; }
    scopedRM(rm, () => (p >= 1 ? dl.done() : dl.set(p)));
    if (p < 1) t = setTimeout(step, 250);
  };
  if (unknown) { scopedRM(rm, () => dl.set(null)); t = setTimeout(step, 1300); } else { scopedRM(rm, () => dl.set(0)); t = setTimeout(step, 200); }
  return () => { alive = false; clearTimeout(t); };
};

/* ---------------- swap: a tiny four-page "app" ---------------- */
const SWAP0 = { ...M.swapTiming }; // library defaults, restored after each demo swap
const APP = [
  { id: 'overview', label: 'Overview', title: 'Good morning, team', sub: 'Here is how this week is shaping up.',
    tiles: () => [['calendar', 'Open shifts', '12'], ['clock', 'Hours booked', '318'], ['check', 'Coverage', '94%']]
      .map(([ic, l, v]) => `<div class="mo-tile" data-swap>${icon(ic)}<small>${l}</small><b>${v}</b></div>`).join('') },
  { id: 'team', label: 'Team', title: 'Who is on today', sub: 'Four people on shift, two on leave.',
    tiles: () => people.slice(0, 4).map((p) => `<div class="mo-tile mo-tile--row" data-swap>${C.cell(p, p.role)}</div>`).join('') },
  { id: 'schedule', label: 'Schedule', title: 'Your next shifts', sub: 'Tap a shift to offer it to someone else.',
    tiles: () => [['Mon', '08:00 – 16:00', 'Front desk'], ['Tue', '12:00 – 20:00', 'Kitchen'], ['Thu', '09:00 – 17:00', 'Front desk'], ['Sat', '16:00 – 23:00', 'Bar']]
      .map(([d, t, r]) => `<div class="mo-tile mo-tile--row" data-swap><span class="mo-day">${d}</span><span class="mo-tile__text"><b>${t}</b><small>${r}</small></span></div>`).join('') },
  { id: 'reports', label: 'Reports', title: 'Monthly report', sub: 'The last eight weeks at a glance.',
    tiles: () => ['Hours', 'Overtime', 'Swap requests']
      .map((l) => `<div class="mo-tile" data-swap><small>${l}</small><span class="mo-spark">${Array.from({ length: 8 }, () => `<i style="height:${rint(25, 100)}%"></i>`).join('')}</span></div>`).join('') },
];
const appPage = (i) => `<div class="mo-app__head"><h3>${APP[i].title}</h3><p>${APP[i].sub}</p></div><div class="mo-app__grid">${APP[i].tiles()}</div>`;

/* ---------------- text ---------------- */
const titleOpts = (c) => ({ stagger: c.stagger, tilt: c.tilt, duration: c.duration });
const wordList = (c) => { const w = String(c.words || '').split(',').map((s) => s.trim()).filter(Boolean); return w.length ? w : ['week']; };

/* ---------------- rise / slide / deal ---------------- */
const TILES = [['calendar', 'Schedule', '12 shifts this week'], ['people', 'Team', '8 people on today'], ['clock', 'Hours', '318 booked'], ['chat', 'Messages', '4 unread'], ['star', 'Reviews', '4.8 average'], ['box', 'Orders', '23 to pack']];
const tile = ([ic, t, s]) => `<div class="mo-tile">${icon(ic)}<b class="mo-tile__t">${t}</b><small>${s}</small></div>`;
const STATUS = [['On shift', 'good'], ['On break', 'warn'], ['Off today', 'plain'], ['On shift', 'good'], ['Travelling', 'accent'], ['On shift', 'good']];
const prow = (p, i) => `<div class="mo-row"><div class="mo-row__main">${C.cell(p, p.role)}${C.tag(...STATUS[i % STATUS.length])}</div>
  <p class="mo-row__more" hidden>${esc(p.name.split(' ')[0])} works ${['mornings', 'evenings', 'weekends'][i % 3]} this week · ${3 + (i % 4)} shifts booked.</p></div>`;
const slideXY = (c) => (c.from === 'left' ? { x: -c.dist, y: 0 } : c.from === 'right' ? { x: c.dist, y: 0 } : { x: 0, y: c.dist });
const DEAL = [['sun', 'Morning', 'amber'], ['coffee', 'Break', 'rose'], ['zap', 'Rush hour', 'violet'], ['moon', 'Night', 'indigo'], ['star', 'Weekend', 'teal']];

/* ---------------- count ---------------- */
const KPIS = [
  { label: 'Revenue', v: 48250, pre: '฿', gen: () => rint(30000, 75000) },
  { label: 'Orders', v: 1284, gen: () => rint(800, 2000) },
  { label: 'Rating', v: 4.8, dec: 1, suf: ' / 5', gen: () => +rnd(3.6, 5).toFixed(1) },
  { label: 'Reply time', v: 12, suf: ' min', gen: () => rint(4, 30), lowerIsBetter: true },
];
const randomiseKpis = (stage, c) => stage.querySelectorAll('[data-count]').forEach((el, i) => {
  const k = KPIS[i]; if (!k) return;
  const old = +el.dataset.count; let next = k.gen(); if (next === old) next = k.gen();
  const up = next >= old, better = k.lowerIsBetter ? !up : up;
  el.dataset.count = next;
  M.count(el, next, fmtOf(el), { duration: c.duration, delay: i * 0.06 });
  M.tick(el, better);
  const d = el.closest('.gk-kpi').querySelector('.mo-delta');
  d.textContent = `${up ? '▲' : '▼'} ${Math.abs(Math.round(((next - old) / (old || 1)) * 100))}% vs before`;
  d.classList.toggle('gk-is-up', better); d.classList.toggle('gk-is-down', !better);
  M.flash(d);
});
const LIVE = [['/home', 1204], ['/pricing', 312], ['/docs', 877], ['/blog', 146]];

/* ---------------- charts ---------------- */
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const HIST = Array.from({ length: 24 }, (_, i) => Math.round(14 + 76 * Math.exp(-((i - 13) ** 2) / 28) + (i % 3) * 4));
const CHANNELS = [['Search', 46], ['Direct', 28], ['Social', 17], ['Email', 9]];
const STEPS = ['Plan', 'Design', 'Build', 'Launch'];
const EASES = ['back.out(2)', 'expo.out', 'power3.out', 'elastic.out(1, 0.5)', 'bounce.out', 'power1.inOut'];

/* ---------------- magnetic / lift ---------------- */
const DOCK = [['home', 'Home'], ['calendar', 'Calendar'], ['chat', 'Messages'], ['bell', 'Alerts'], ['settings', 'Settings']];
const PROJECTS = [['Spring menu', 'amber', 'Due Fri', [0, 1, 2]], ['New website', 'indigo', 'Due Mon', [3, 4]], ['Hiring day', 'teal', 'Due 12 May', [5, 0, 3, 1]]];

/* ---------------- drag ---------------- */
const LANES = [['todo', 'To do'], ['doing', 'Doing'], ['done', 'Done']];
const KCARDS = [
  ['Write release notes', 'Docs', 'accent', 0, 'todo'], ['Fix login redirect', 'Bug', 'bad', 1, 'todo'], ['Plan team lunch', 'Team', 'warn', 2, 'todo'],
  ['New pricing page', 'Design', 'accent', 4, 'doing'], ['Speed up search', 'Speed', 'good', 1, 'doing'], ['Onboarding emails', 'Growth', 'plain', 5, 'done'],
];
const NEW_CARDS = [['Reply to reviews', 'Support', 'warn', 3], ['Update menu photos', 'Design', 'accent', 2], ['Order new aprons', 'Team', 'plain', 5], ['Test checkout', 'Bug', 'bad', 1]];
const kcard = ([t, tg, tone, pi]) => `<div class="mo-kcard" data-drag>${C.tag(tg, tone, false)}<b>${esc(t)}</b><span class="mo-kcard__foot">${C.av(people[pi], 'sm')}${icon('grip')}</span></div>`;
const FILES = [['image', 'beach.jpg'], ['image', 'team.png'], ['book', 'plan.pdf'], ['sparkle', 'logo.svg']];

/* ---------------- theme ---------------- */
const THEME_KEY = 'tandem-pg:theme'; // the playground's own key, so the choice is remembered like the top-bar button
const EASINGS = [['cubic-bezier(.65,0,.35,1)', 'In-out (default)'], ['cubic-bezier(.22,1,.36,1)', 'Ease out'], ['ease-in', 'Ease in'], ['linear', 'Linear']];

/* ---------------- odometer: pricing plans (two languages) and KPIs ---------------- */
const ODO_T = {
  en: { locale: 'en-US', currency: 'USD', month: 'Monthly', year: 'Yearly', per: '/mo', popular: 'Popular', label: 'Billing period',
    plans: [['Starter', 12, 9], ['Pro', 29, 23], ['Team', 79, 63]],
    note: (period, y) => (period === 'month' ? 'billed monthly' : `$${y * 12} billed yearly`) },
  th: { locale: 'th-TH', currency: 'THB', month: 'รายเดือน', year: 'รายปี', per: '/เดือน', popular: 'ยอดนิยม', label: 'รอบการชำระเงิน',
    plans: [['เริ่มต้น', 390, 290], ['โปร', 990, 790], ['ทีม', 2490, 1990]],
    note: (period, y) => (period === 'month' ? 'จ่ายรายเดือน' : `จ่ายปีละ ฿${(y * 12).toLocaleString('th-TH')}`) },
};
const odoMoney = (T) => ({ style: 'currency', currency: T.currency, minimumFractionDigits: 0, maximumFractionDigits: 0 });
const odoPlans = (T) => T.plans.map(([name], i) => `<section class="cp-odometer-plan${i === 1 ? ' gk-is-pick' : ''}">
  <h3>${esc(name)}${i === 1 ? `<small>${esc(T.popular)}</small>` : ''}</h3>
  <p class="cp-odometer-price"><b data-plan="${i}"></b><small>${esc(T.per)}</small></p>
  <p class="cp-odometer-note" data-note="${i}"></p>
</section>`).join('');

const ODO_KPIS = [
  { label: 'Revenue today', v: 48250, gen: () => Math.round(20000 + Math.random() * 60000), fmt: "(v) => '฿' + v.toLocaleString('en-US')", f: (v) => '฿' + v.toLocaleString('en-US') },
  { label: 'Orders', v: 1284, gen: () => Math.round(600 + Math.random() * 1500), fmt: '', f: null },
  { label: 'Conversion', v: 0.034, gen: () => +(0.012 + Math.random() * 0.06).toFixed(3), fmt: "{ style: 'percent', minimumFractionDigits: 1, maximumFractionDigits: 1 }", f: { style: 'percent', minimumFractionDigits: 1, maximumFractionDigits: 1 } },
];
/** Roll every KPI to a new value; big = revenue jumps ten times (one more digit, so the width grows). */
const odoKpis = (stage, c, big = false) => stage.querySelectorAll('[data-kpi]').forEach((el, i) => {
  const k = ODO_KPIS[i], old = M.odometer.value(el) ?? k.v;
  let next = big && i === 0 ? (old >= 100000 ? Math.round(old / 10) : old * 10) : k.gen();
  if (next === old) next = k.gen();
  M.odometer(el, next, { duration: c.duration, stagger: c.stagger, direction: c.direction });
  const d = el.closest('.gk-kpi').querySelector('.cp-odometer-delta'), up = next >= old;
  d.textContent = `${up ? '▲' : '▼'} ${Math.abs(Math.round(((next - old) / (old || 1)) * 100))}%`;
  d.classList.toggle('gk-is-up', up); d.classList.toggle('gk-is-down', !up);
});

/* ---------------- confetti: shape and colour sets for the demos ---------------- */
const CF_SHAPES = { mix: ['rect', 'circle', 'strip'], paper: ['rect', 'strip'], dots: ['circle'], stars: ['star', 'circle'] };
const CF_COLORS = { theme: null, warm: ['#ff7a45', '#ffb020', '#ff4d6d', '#ffd166'], accent: ['var(--gk-accent)', 'var(--gk-accent-2)', 'var(--gk-accent-line)'] };
const cfColorsCode = (k) => (k === 'theme' ? '' : `colors: [${CF_COLORS[k].map((x) => `'${x}'`).join(', ')}]`);
/** Where the payment demo fires from: one burst, or a list of [origin, extra options]. */
const cfFrom = (where, btn) => (where === 'corners'
  ? [[{ x: 0, y: innerHeight }, { angle: 60, spread: 50, velocity: 1.35 }], [{ x: innerWidth, y: innerHeight }, { angle: 120, spread: 50, velocity: 1.35 }]]
  : where === 'top' ? [0.1, 0.3, 0.5, 0.7, 0.9].map((f) => [{ x: innerWidth * f, y: -20 }, { angle: 270, spread: 140, velocity: 0.4, count: 40 }])
    : [[btn, {}]]);

/* ---------------- burger: the mobile menu in two languages ---------------- */
const BG_T = {
  en: { brand: 'Riverside Café', links: ['Menu', 'Locations', 'Our story', 'Careers'], cta: 'Book a table', words: null, hello: 'Fresh bread from 7 am', sub: 'Tap the three lines to open the menu.', picked: (l) => `Went to “${l}”` },
  th: { brand: 'ริมน้ำ คาเฟ่', links: ['เมนู', 'สาขา', 'เรื่องราวของเรา', 'ร่วมงานกับเรา'], cta: 'จองโต๊ะ', words: { open: 'เปิดเมนู', close: 'ปิดเมนู' }, hello: 'ขนมปังอบใหม่ทุกเช้า 7 โมง', sub: 'แตะสามขีดเพื่อเปิดเมนู', picked: (l) => `ไปที่ “${l}”` },
};
/** Where each link starts before it arrives. */
const BG_FROM = { rise: { opacity: 0, y: 16 }, slide: { opacity: 0, x: -24 }, fade: { opacity: 0 } };
const bgFromCode = (k) => ({ rise: '{ opacity: 0, y: 16 }', slide: '{ opacity: 0, x: -24 }', fade: '{ opacity: 0 }' }[k]);

/* ---------------- typewriter / rotator / shine / highlighter: demo text (two languages) ---------------- */
const TW_T = {
  en: { lead: 'We design', phrases: ['websites', 'mobile apps', 'online shops', 'brand identities'], reply: 'Your table for four is booked for Friday at 7 pm. We saved you a seat by the window.' },
  th: { lead: 'เราออกแบบ', phrases: ['เว็บไซต์', 'แอปมือถือ', 'ร้านค้าออนไลน์', 'แบรนด์ที่จดจำง่าย'], reply: 'จองโต๊ะสี่ที่วันศุกร์ หนึ่งทุ่มเรียบร้อยแล้ว เราเก็บที่นั่งริมหน้าต่างไว้ให้นะคะ' },
};
const twOpts = (c, extra = []) => [c.caret !== 'bar' ? `caret: ${c.caret === 'none' ? 'false' : q(c.caret)}` : '', c.erase !== 'backspace' ? `erase: '${c.erase}'` : '',
  +c.speed !== 0.06 ? `speed: ${c.speed}` : '', +c.hold !== 1.6 ? `hold: ${c.hold}` : '', c.loop === false ? 'loop: false' : '', ...extra].filter(Boolean);
const RT_T = {
  en: { before: 'Rent a', after: 'by the hour', words: ['scooter', 'city bike', 'e-bike', 'mountain bike'] },
  th: { before: 'เช่า', after: 'รายชั่วโมง', words: ['สกู๊ตเตอร์', 'จักรยาน', 'จักรยานไฟฟ้า', 'เสือภูเขา'] },
};
const listOf = (s, dflt) => { const w = String(s || '').split(',').map((x) => x.trim()).filter(Boolean); return w.length ? w : dflt; };
const HL_TEXT = 'We roast in <mark>small batches</mark> every morning, so the coffee in your cup is <mark>never more than a week old</mark>. Our beans come from <mark>farms we know by name</mark>, and we pay them before the harvest.';

/* Scroll reveal demo: how renting a bike works, and a blur-in line in two languages */
const SR_STEPS = [['01', 'Pick a bike', 'City, cargo or electric. Every bike is checked over each week.'], ['02', 'Choose your days', 'Rent by the hour, the day or the week, and change it any time.'], ['03', 'Grab the key', 'Collect it at the shop or have the bike left at your hotel.'], ['04', 'Ride and return', 'Bring it back to any of our three shops before closing time.']];
const SR_FX = [['fade', 'Fade'], ['rise', 'Rise'], ['slide', 'Slide'], ['zoom', 'Zoom'], ['blur', 'Blur']];
const SR_LINE = {
  en: 'Slow mornings, fresh coffee and a bike waiting at the door. The river path is yours until sunset.',
  th: 'เช้าวันสบาย ๆ กาแฟหอม ๆ และจักรยานที่จอดรออยู่หน้าประตู ทางเลียบแม่น้ำเป็นของคุณจนถึงพระอาทิตย์ตก',
};
/* Marquee demo: made-up shop names, each with a little shape */
const MQ_A = [['Lantern', '50%', 'amber'], ['Bluefin', '4px', 'sky'], ['Paper Kite', '50% 0', 'rose'], ['Oakmoor', '2px 50%', 'green'], ['Saffron', '50%', 'violet'], ['Tallgrass', '0 50%', 'teal']];
const MQ_B = [['Juniper', '0 50%', 'teal'], ['Moonrise', '50%', 'indigo'], ['Copperleaf', '4px', 'amber'], ['Harbor & Co', '50% 0', 'sky'], ['Pebble', '2px 50%', 'rose'], ['Riverside', '50%', 'green']];
const MQ_T = {
  en: { title: 'Trusted by shops and cafés across town', label: 'Our customers', words: null, ticker: ['Open every day', 'Free helmets', 'Drop-off at your hotel', 'Kids’ seats', 'Rain covers'] },
  th: { title: 'ร้านค้าและคาเฟ่ทั่วเมืองไว้ใจเรา', label: 'ลูกค้าของเรา', words: { pause: 'หยุดเลื่อน', play: 'เลื่อนต่อ' }, ticker: ['เปิดทุกวัน', 'หมวกกันน็อกฟรี', 'ส่งถึงโรงแรม', 'มีเบาะเด็ก', 'มีผ้าคลุมกันฝน'] },
};
const mqRow = (list) => `<ul>${list.map(([n, s, h]) => `<li class="mo-mq__logo"><i style="--s:${s};--gk-c:var(--gk-hue-${h})"></i>${esc(n)}</li>`).join('')}</ul>`;
/* Spotlight demo */
const SPOT_FEATURES = [['bike', 'Serviced weekly', 'Brakes, tyres and chain checked every Monday.'], ['lock', 'Lock included', 'A strong lock and a spare key with every bike.'], ['pin', 'Three shops', 'Pick up at one, drop off at another.'], ['clock', 'Open 7 to 7', 'Every day, holidays too.']];
const SPOT_PLANS = [['Hour', '฿80', 'Short trips around town'], ['Day', '฿350', 'The whole river loop'], ['Week', '฿1,900', 'Your bike for the trip']];

/* Card expand demo: bikes (en / th) and tasks */
const XP_BIKES = {
  en: [['Click 125', '฿350', 'amber', 'Free', 'Light, easy scooter for the old town. Fits two helmets under the seat.', ['125 cc', 'Automatic', '2 helmets']],
    ['PCX 160', '฿550', 'teal', 'Free', 'Roomy and smooth on longer rides. USB charger and a big seat box.', ['160 cc', 'Automatic', 'USB charger']],
    ['Wave 110', '฿250', 'rose', 'Rented', 'The thrifty classic: goes all day on one tank of fuel.', ['110 cc', 'Semi-auto', 'Front basket']],
    ['Fino Retro', '฿300', 'violet', 'Free', 'A pretty retro scooter for café hopping and photos.', ['115 cc', 'Automatic', 'Retro mirrors']]],
  th: [['Click 125', '฿350', 'amber', 'ว่าง', 'สกูตเตอร์เบา ขี่ง่ายในเมืองเก่า ใต้เบาะใส่หมวกได้สองใบ', ['125 ซีซี', 'ออโต้', 'หมวก 2 ใบ']],
    ['PCX 160', '฿550', 'teal', 'ว่าง', 'นั่งสบาย นุ่มนวล เหมาะกับทางไกล มีช่องชาร์จ USB และเบาะใหญ่', ['160 ซีซี', 'ออโต้', 'ชาร์จ USB']],
    ['Wave 110', '฿250', 'rose', 'ถูกเช่า', 'รุ่นคลาสสิกประหยัดน้ำมัน เติมถังเดียวขี่ได้ทั้งวัน', ['110 ซีซี', 'กึ่งออโต้', 'ตะกร้าหน้า']],
    ['Fino Retro', '฿300', 'violet', 'ว่าง', 'สกูตเตอร์เรโทรน่ารัก เหมาะตระเวนคาเฟ่และถ่ายรูป', ['115 ซีซี', 'ออโต้', 'กระจกเรโทร']]],
};
const XP_W = { en: { day: '/ day', book: 'Book this bike', close: 'Close', label: 'Bike details', specs: 'What you get' }, th: { day: '/ วัน', book: 'จองคันนี้', close: 'ปิด', label: 'รายละเอียดรถ', specs: 'สิ่งที่ได้' } };
const XP_TASKS = [['Fix the booking calendar', 'Doing', 'sky', 'Bookings that end after midnight show on the wrong day.', 'Today'], ['Write the return checklist', 'To do', 'amber', 'Fuel, scratches, helmets and keys: one list for every return.', 'Fri'], ['New price list', 'Review', 'violet', 'Weekend prices go up by ฿50 from next month.', 'Mon']];
const XP_SPOTS = { centre: '', side: `left: auto; right: 16px; top: 16px; bottom: 16px; transform: none; width: min(420px, calc(100vw - 32px)); max-height: none;`, full: `left: 0; top: 0; transform: none; width: 100%; height: 100%; max-height: none; border-radius: 0;` };
const XP_EASES = [['expo.out', 'Snappy'], ['power3.inOut', 'Smooth'], ['back.out(1.2)', 'Bouncy']];
const xpPanelBike = (w) => `<div class="mo-xp__panel" hidden aria-label="${w.label}">
  <div class="mo-xp__hero" data-expand="photo"><span class="mo-xp__ic">${icon('moto')}</span></div>
  <button type="button" class="gk-iconbtn mo-xp__x" data-close aria-label="${w.close}">${icon('close')}</button>
  <div class="mo-xp__in">
    <div class="mo-xp__headrow"><h3 data-expand="name"></h3><b class="mo-xp__price" data-expand="price"></b></div>
    <p class="mo-xp__desc"></p>
    <h4>${w.specs}</h4><ul class="mo-xp__specs"></ul>
    ${C.btn(w.book, { variant: 'primary', block: true, icon: 'calendar' })}
  </div>
</div>`;

/* Ripple, stack cards and pull to refresh demos */
const RP_ROWS = [['Click 125', 'Today 10:00 → Fri 10:00', 'amber'], ['PCX 160', 'Tomorrow 09:00 → Sun 18:00', 'teal'], ['Wave 110', 'Sat 08:00 → Sat 20:00', 'rose']];
const ST_STEPS = {
  en: [['Choose a bike', 'Scooters, city bikes and e-bikes, all serviced weekly.', 'moto', 'indigo'], ['Pick your dates', 'By the hour, the day or the week. Change them any time.', 'calendar', 'teal'], ['Leave a deposit', 'Cash or card. You get it all back when you return.', 'lock', 'amber'], ['Ride', 'Helmets and a map are in the basket. Enjoy the river path!', 'pin', 'rose']],
  th: [['เลือกรถ', 'สกูตเตอร์ จักรยาน และจักรยานไฟฟ้า ตรวจเช็กทุกสัปดาห์', 'moto', 'indigo'], ['เลือกวัน', 'เช่ารายชั่วโมง รายวัน หรือรายสัปดาห์ เปลี่ยนได้ตลอด', 'calendar', 'teal'], ['วางมัดจำ', 'เงินสดหรือบัตร ได้คืนครบตอนคืนรถ', 'lock', 'amber'], ['ออกเดินทาง', 'หมวกและแผนที่อยู่ในตะกร้า เที่ยวให้สนุก!', 'pin', 'rose']],
};
const PL_W = {
  en: { pull: 'Pull to refresh', release: 'Release to refresh', busy: 'Refreshing…', done: 'Updated', title: 'Bookings', news: ['Fino Retro · new booking', 'Scoopy · new booking', 'PCX 160 · extended 1 day'] },
  th: { pull: 'ดึงลงเพื่อรีเฟรช', release: 'ปล่อยเพื่อรีเฟรช', busy: 'กำลังโหลด…', done: 'อัปเดตแล้ว', title: 'การจอง', news: ['Fino Retro · จองใหม่', 'Scoopy · จองใหม่', 'PCX 160 · ต่อเวลา 1 วัน'] },
};
const plRow = (t, sub, h) => `<li class="mo-pl__row"><i style="--gk-c:var(--gk-hue-${h})">${icon('moto')}</i><span><b>${esc(t)}</b><small>${esc(sub)}</small></span></li>`;

export default {
  indicator: {
    title: 'Stretchy indicator',
    lead: 'A highlight that stretches toward the new item, then snaps into place. The leading edge moves first and the trailing edge follows, so it feels elastic. It powers the sidebar pill, tab lines, segmented thumbs and list selections.',
    examples: [
      {
        title: 'Pill menu',
        desc: 'Click the items. Try the speed and shape controls.',
        stage: { height: 220 },
        controls: [
          { type: 'seg', key: 'shape', label: 'Shape', options: [['pill', 'Pill'], ['line', 'Underline']], value: 'pill' },
          { type: 'range', key: 'lead', label: 'Leading edge', min: 0.1, max: 1.2, step: 0.02, value: 0.36, unit: 's' },
          { type: 'range', key: 'trail', label: 'Trailing edge', min: 0.1, max: 1.5, step: 0.05, value: 0.55, unit: 's' },
          { type: 'button', key: 'auto', label: 'Auto-play', icon: 'play', run: (stage) => {
            const items = [...stage.querySelectorAll('.demo-ind button')]; let i = 0;
            const step = () => { if (!stage.isConnected || i >= items.length * 2) return; items[(i++ * 3) % items.length].click(); setTimeout(step, 650); };
            step();
          } },
        ],
        html: (c) => `<nav class="demo-ind demo-ind--${c.shape}"><span class="demo-ind__pill"></span>${['Home', 'Projects', 'Calendar', 'Reports', 'Settings'].map((l, i) => `<button type="button" ${i === 0 ? 'aria-current="page"' : ''}>${l}</button>`).join('')}</nav>`,
        mount: (stage, c) => {
          const nav = stage.querySelector('.demo-ind'), pill = nav.querySelector('.demo-ind__pill');
          const opts = { radius: c.shape === 'pill' ? 99 : 2, line: c.shape === 'line', lead: c.lead, trail: c.trail };
          const cur = () => nav.querySelector('[aria-current]');
          M.indicator(pill, cur(), { ...opts, animate: false });
          const stop = M.trackIndicator(pill, cur, opts);
          nav.addEventListener('click', (e) => {
            const b = e.target.closest('button'); if (!b) return;
            nav.querySelectorAll('button').forEach((x) => x.toggleAttribute('aria-current', x === b));
            M.indicator(pill, b, opts);
          });
          return stop;
        },
        code: (c) => [
          { label: 'JS', lang: 'js', code: `import { indicator, trackIndicator } from '@gecko-ui-kit/motion'

const nav = document.querySelector('.gk-menu')
const pill = nav.querySelector('.gk-menu__pill')
const current = () => nav.querySelector('[aria-current]')

const opts = { radius: ${c.shape === 'pill' ? 99 : 2}${c.shape === 'line' ? ', line: true' : ''}, lead: ${c.lead}, trail: ${c.trail} }
indicator(pill, current(), { ...opts, animate: false }) // place it without animating
trackIndicator(pill, current, opts)                      // stay glued on resize

nav.addEventListener('click', (e) => {
  const item = e.target.closest('button')
  if (!item) return
  nav.querySelectorAll('button').forEach((b) => b.toggleAttribute('aria-current', b === item))
  indicator(pill, item, opts)                            // stretch + snap
})` },
          { label: 'HTML', lang: 'html', code: `<nav class="gk-menu">
  <span class="gk-menu__pill"></span>
  <button aria-current="page">Home</button>
  <button>Projects</button>
  <button>Calendar</button>
</nav>` },
          { label: 'CSS', lang: 'css', code: `.gk-menu { position: relative; display: flex; gap: 4px; }
/* the pill covers the whole menu; clip-path cuts it down to the active item */
.gk-menu__pill { position: absolute; inset: 0; background: var(--gk-accent); opacity: 0; pointer-events: none; }
.gk-menu button { position: relative; padding: 10px 16px; }
.gk-menu [aria-current] { color: white; }` },
        ],
      },
    ],
    api: [
      ['indicator(pill, target, opts)', 'Move the indicator to <code>target</code>. Options: <code>animate</code>, <code>radius</code>, <code>line</code>, <code>lead</code>, <code>trail</code>, <code>cross</code>.'],
      ['trackIndicator(pill, getTarget, opts)', 'Keep it in place while the layout resizes. Returns <code>stop()</code>.'],
      ['indicatorTiming', 'Change the default timing for every indicator: <code>{ lead, trail, cross }</code>.'],
    ],
  },

  /* ======================================================================= */
  swap: {
    title: 'Page transition',
    lead: 'When the page changes, the old content steps back and fades, then the new page slides in from the side you are heading to. Forward comes in from the right, back comes in from the left.',
    examples: [
      {
        title: 'Mini app',
        desc: 'Use the tabs or the arrows. Going back slides the other way.',
        stage: { height: 380 },
        controls: [
          { type: 'range', key: 'out', label: 'Leave (out)', min: 0.05, max: 0.6, step: 0.01, value: 0.18, unit: 's' },
          { type: 'range', key: 'in', label: 'Enter (in)', min: 0.2, max: 1.6, step: 0.05, value: 0.7, unit: 's' },
          { type: 'range', key: 'enter', label: 'Slide-in distance', min: 0, max: 80, step: 2, value: 26, unit: 'px' },
          { type: 'range', key: 'shift', label: 'Step-back distance', min: 0, max: 40, step: 2, value: 16, unit: 'px' },
          { type: 'switch', key: 'rise', label: 'Rise the new cards', value: true },
          { type: 'button', key: 'next', label: 'Next page', icon: 'chevR', primary: true, run: (stage) => stage.querySelector('[data-go="1"]')?.click() },
          { type: 'button', key: 'auto', label: 'Auto-play', icon: 'play', run: (stage) => {
            let n = 0;
            const step = () => { if (!stage.isConnected || n++ >= APP.length) return; stage.querySelector('[data-go="1"]')?.click(); setTimeout(step, 1100); };
            step();
          } },
        ],
        html: () => `<div class="mo-app">
          <div class="mo-app__bar">${C.tabs(APP.map((p) => [p.id, p.label]), APP[0].id, { name: 'mo-app' })}
            <div class="mo-app__nav">${C.iconBtn('chevL', 'Previous page', { size: 'sm', attrs: 'data-go="-1"' })}${C.iconBtn('chevR', 'Next page', { size: 'sm', attrs: 'data-go="1"' })}</div></div>
          <div class="mo-app__view">${appPage(0)}</div></div>`,
        mount: (stage, c) => {
          const view = stage.querySelector('.mo-app__view'), tabs = stage.querySelector('.gk-tabs');
          const items = () => [...tabs.querySelectorAll('[data-v]')];
          let cur = 0;
          const go = (next, dir, fromTab) => {
            next = (next + APP.length) % APP.length; if (next === cur) return;
            cur = next;
            if (!fromTab) { // the tab bar moves its own line when a tab is clicked
              items().forEach((b, i) => b.setAttribute('aria-selected', i === cur));
              M.indicator(tabs.querySelector('.gk-tabs__line'), items()[cur], { radius: 2, line: true });
            }
            Object.assign(M.swapTiming, { out: c.out, in: c.in, enter: c.enter, shift: c.shift });
            M.swap(view, dir, () => {
              view.innerHTML = appPage(cur);
              if (c.rise) M.rise(view.querySelectorAll('[data-swap]'), { y: 14, stagger: 0.04 });
            }, { head: '.mo-app__head' }).then(() => Object.assign(M.swapTiming, SWAP0));
          };
          tabs.addEventListener('click', (e) => { const b = e.target.closest('[data-v]'); if (!b) return; const i = items().indexOf(b); if (i !== cur) go(i, i > cur ? 1 : -1, true); });
          stage.querySelectorAll('[data-go]').forEach((b) => b.addEventListener('click', () => { M.pop(b); const d = +b.dataset.go; go(cur + d, d); }));
        },
        code: (c) => [
          JS(`import { swap, swapTiming${c.rise ? ', rise' : ''} } from '@gecko-ui-kit/motion'

// timing shared by every swap: seconds for out / in, pixels for shift / enter
Object.assign(swapTiming, { out: ${c.out}, in: ${c.in}, shift: ${c.shift}, enter: ${c.enter} })

const view = document.querySelector('.app__view')
let page = 0

function go(next, dir) {              // dir: 1 = forward, -1 = back
  page = next
  swap(view, dir, () => {
    view.innerHTML = renderPage(page)  // your own template${c.rise ? `
    rise(view.querySelectorAll('[data-swap]'), { y: 14, stagger: 0.04 })` : ''}
  }, { head: '.app__head' })          // the header lifts away, [data-swap] cards drop out
}

nextBtn.addEventListener('click', () => go(page + 1, 1))
prevBtn.addEventListener('click', () => go(page - 1, -1))`),
          HTML(`<div class="app">
  <div class="app__view">
    <div class="app__head">
      <h3>Good morning, team</h3>
      <p>Here is how this week is shaping up.</p>
    </div>
    <div class="app__grid">
      <div class="tile" data-swap>Open shifts <b>12</b></div>
      <div class="tile" data-swap>Hours booked <b>318</b></div>
      <div class="tile" data-swap>Coverage <b>94%</b></div>
    </div>
  </div>
</div>`),
          CSS(`/* clip the sideways slide so it doesn't spill out of the frame */
.app { overflow: hidden; }
.app__grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(160px, 1fr)); gap: 10px; }`),
        ],
      },
    ],
    api: [
      ['swap(view, dir, render, opts)', 'Animate <code>view</code> out, call <code>render()</code> to put the new content in, then slide it in. <code>dir</code>: <code>1</code> forward, <code>-1</code> back. Returns a promise. A call made while a swap is running only keeps the latest <code>render</code>.'],
      ['opts.leave', 'Selector for blocks that fade and drop on the way out. Default <code>.gk-card, .gk-kpi, .lane, [data-swap]</code>.'],
      ['opts.head', 'Selector for header parts that lift away. Default <code>.gk-phead, .gk-tabs, .gk-toolbar, .gk-chips</code>.'],
      ['swapTiming', 'Shared timing for every swap: <code>{ out: 0.18, in: 0.7, shift: 16, enter: 26 }</code>. Change it once at start-up.'],
      ['Reduced motion', 'With reduced motion on (or an empty view) <code>render()</code> runs at once with no animation.'],
    ],
  },

  /* ======================================================================= */
  text: {
    title: 'Text reveal',
    lead: 'Headlines arrive letter by letter: each character rolls up out of a mask with a small tilt. Screen readers still hear the whole sentence in one go.',
    examples: [
      {
        title: 'Headline',
        desc: 'Type a new headline: it plays again with <code>retitle()</code>.',
        stage: { height: 220 },
        controls: [
          { type: 'text', key: 'text', label: 'Headline', value: 'Motion that feels alive' },
          { type: 'range', key: 'stagger', label: 'Stagger', min: 0, max: 0.08, step: 0.002, value: 0.022, unit: 's' },
          { type: 'range', key: 'tilt', label: 'Tilt', min: 0, max: 25, step: 1, value: 6, unit: '°' },
          { type: 'range', key: 'duration', label: 'Duration', min: 0.3, max: 2, step: 0.05, value: 0.85, unit: 's' },
          { type: 'button', key: 'play', label: 'Play', icon: 'play', primary: true, run: (stage, c) => M.title(stage.querySelector('.mo-title'), titleOpts(c)) },
        ],
        html: (c) => `<h2 class="mo-title">${esc(c.text)}</h2>`,
        mount: (stage, c) => { M.title(stage.querySelector('.mo-title'), titleOpts(c)); },
        update: (stage, c, k) => {
          const h = stage.querySelector('.mo-title');
          if (k === 'text') M.retitle(h, c.text, titleOpts(c)); else M.title(h, titleOpts(c));
        },
        code: (c) => [
          JS(`import { title, retitle } from '@gecko-ui-kit/motion'

const h = document.querySelector('.hero')
const opts = { stagger: ${c.stagger}, tilt: ${c.tilt}, duration: ${c.duration} }

title(h, opts)                          // split into letters and roll them up

// later: change the words and play it again
retitle(h, ${q(c.text)}, opts)`),
          HTML(`<h2 class="hero">${esc(c.text)}</h2>

<!-- after title() it becomes (aria-label keeps it readable):
<h2 class="hero" aria-label="…">
  <span class="gk-word" aria-hidden="true"><span class="gk-ch">M</span>…</span> …
</h2> -->`),
          CSS(`/* already in @gecko-ui-kit/motion/motion.css */
.gk-word { display: inline-block; overflow: hidden; padding-bottom: .08em; margin-bottom: -.08em; vertical-align: bottom; }
.gk-ch { display: inline-block; will-change: transform; }`),
        ],
      },
      {
        title: 'Rotating word',
        desc: 'Only the last word changes. Each change is one <code>retitle()</code> call.',
        stage: { height: 200 },
        controls: [
          { type: 'text', key: 'words', label: 'Words (comma separated)', value: 'week, team, launch, budget' },
          { type: 'range', key: 'every', label: 'Change every', min: 0.8, max: 4, step: 0.1, value: 1.8, unit: 's' },
          { type: 'range', key: 'tilt', label: 'Tilt', min: 0, max: 25, step: 1, value: 12, unit: '°' },
        ],
        html: (c) => `<h2 class="mo-title mo-title--md">Plan your <span class="mo-rot">${esc(wordList(c)[0])}</span></h2>`,
        mount: (stage, c) => {
          const el = stage.querySelector('.mo-rot'), list = wordList(c), o = { stagger: 0.03, tilt: c.tilt, duration: 0.7 };
          let i = 0, t = 0;
          M.title(el, o);
          const next = () => {
            if (!stage.isConnected) return;
            i = (i + 1) % list.length;
            if (list[i] !== el.dataset.text) M.retitle(el, list[i], o);
            t = setTimeout(next, ms(c.every));
          };
          if (list.length > 1) t = setTimeout(next, ms(c.every));
          return () => clearTimeout(t);
        },
        code: (c) => [
          JS(`import { title, retitle } from '@gecko-ui-kit/motion'

const word = document.querySelector('.rotating')
const words = [${wordList(c).map(q).join(', ')}]
const opts = { stagger: 0.03, tilt: ${c.tilt}, duration: 0.7 }
let i = 0

title(word, opts)
setInterval(() => {
  i = (i + 1) % words.length
  retitle(word, words[i], opts)
}, ${ms(c.every)})`),
          HTML(`<h2>Plan your <span class="rotating">${esc(wordList(c)[0])}</span></h2>`),
        ],
      },
    ],
    api: [
      ['title(el, opts)', 'Split the text into letters and roll them up. Options: <code>delay</code>, <code>stagger</code> (0.022), <code>tilt</code> (6°), <code>duration</code> (0.85). Returns the tween.'],
      ['retitle(el, text, opts)', 'Replace the text, then play <code>title()</code> again.'],
      ['split(el)', 'Wrap each word in <code>.gk-word</code> and each letter in <code>.gk-ch</code>, and set <code>aria-label</code>. Only splits again when the text changes. Returns the letters.'],
      ['motion.css', '<code>.gk-word</code> is the mask and <code>.gk-ch</code> is the moving letter. Include <code>@gecko-ui-kit/motion/motion.css</code>.'],
    ],
  },

  /* ======================================================================= */
  rise: {
    title: 'Stagger & rise',
    lead: 'Lists and grids arrive one item after another instead of all at once. <code>rise</code> floats cards up, <code>slide</code> brings rows in from a side and <code>deal</code> drops tilted cards like a hand of cards.',
    examples: [
      {
        title: 'rise — cards',
        desc: 'Cards fade in and float up, one after the other.',
        stage: { height: 300 },
        controls: [
          { type: 'range', key: 'y', label: 'Distance', min: 0, max: 80, step: 2, value: 26, unit: 'px' },
          { type: 'range', key: 'stagger', label: 'Stagger', min: 0, max: 0.25, step: 0.01, value: 0.06, unit: 's' },
          { type: 'range', key: 'duration', label: 'Duration', min: 0.2, max: 2, step: 0.05, value: 0.8, unit: 's' },
          { type: 'range', key: 'delay', label: 'Delay', min: 0, max: 1, step: 0.05, value: 0, unit: 's' },
          { type: 'button', key: 'play', label: 'Play', icon: 'play', primary: true, run: (stage, c) => M.rise(stage.querySelectorAll('.mo-tile'), { y: c.y, stagger: c.stagger, duration: c.duration, delay: c.delay }) },
        ],
        html: () => `<div class="mo-grid">${TILES.map(tile).join('')}</div>`,
        mount: (stage, c) => { M.rise(stage.querySelectorAll('.mo-tile'), { y: c.y, stagger: c.stagger, duration: c.duration, delay: c.delay }); },
        code: (c) => [
          JS(`import { rise } from '@gecko-ui-kit/motion'

rise('.gk-grid .tile', { y: ${c.y}, stagger: ${c.stagger}, duration: ${c.duration}, delay: ${c.delay} })`),
          HTML(`<div class="gk-grid">
  <div class="tile">Schedule</div>
  <div class="tile">Team</div>
  <div class="tile">Hours</div>
</div>`),
        ],
      },
      {
        title: 'slide — rows',
        desc: 'Rows glide in from one side. <b>Add row</b> slides in just the new one, and clicking a row opens its details with <code>reveal()</code>.',
        stage: { height: 340 },
        controls: [
          { type: 'seg', key: 'from', label: 'Come from', options: [['below', 'Below'], ['left', 'Left'], ['right', 'Right']], value: 'below' },
          { type: 'range', key: 'dist', label: 'Distance', min: 0, max: 60, step: 2, value: 12, unit: 'px' },
          { type: 'range', key: 'stagger', label: 'Stagger', min: 0, max: 0.15, step: 0.005, value: 0.04, unit: 's' },
          { type: 'button', key: 'add', label: 'Add row', icon: 'plus', primary: true, run: (stage, c) => {
            const list = stage.querySelector('.mo-list'); if (!list) return;
            const n = (stage.__n = (stage.__n ?? 4) + 1) - 1;
            list.insertAdjacentHTML('beforeend', prow(people[n % people.length], n));
            M.slide([list.lastElementChild], slideXY(c));
            if (list.children.length > 5) { const f = list.firstElementChild; M.popOut(f, () => f.remove()); }
          } },
        ],
        html: () => `<div class="mo-list">${people.slice(0, 4).map(prow).join('')}</div>`,
        mount: (stage, c) => {
          const list = stage.querySelector('.mo-list');
          M.slide(list.children, { ...slideXY(c), stagger: c.stagger });
          list.addEventListener('click', (e) => {
            const more = e.target.closest('.mo-row')?.querySelector('.mo-row__more'); if (!more) return;
            more.hidden = !more.hidden; if (!more.hidden) M.reveal(more);
          });
        },
        code: (c) => { const { x, y } = slideXY(c); return [
          JS(`import { slide, reveal } from '@gecko-ui-kit/motion'

slide('.list .gk-row', { x: ${x}, y: ${y}, stagger: ${c.stagger} })

// one new row: slide just that one
list.append(row)
slide([row], { x: ${x}, y: ${y} })

// open the details under a row
more.hidden = false
reveal(more)                     // a small fade-down`),
          HTML(`<div class="list">
  <div class="gk-row">Pim Wong <span class="gk-tag">On shift</span>
    <p class="gk-row__more" hidden>Works mornings this week.</p>
  </div>
  <div class="gk-row">Arthit Boon <span class="gk-tag">On break</span></div>
</div>`),
        ]; },
      },
      {
        title: 'deal — tilted cards',
        desc: 'Cards drop in tilted, odd ones one way and even ones the other, then straighten with a little overshoot.',
        stage: { height: 260 },
        controls: [
          { type: 'range', key: 'tilt', label: 'Tilt', min: 0, max: 15, step: 0.5, value: 2.5, unit: '°' },
          { type: 'range', key: 'stagger', label: 'Stagger', min: 0, max: 0.25, step: 0.01, value: 0.07, unit: 's' },
          { type: 'button', key: 'deal', label: 'Deal again', icon: 'cards', primary: true, run: (stage, c) => M.deal(stage.querySelectorAll('.mo-dealcard'), { tilt: c.tilt, stagger: c.stagger }) },
        ],
        html: () => `<div class="mo-deal">${DEAL.map(([ic, l, h]) => `<div class="mo-dealcard" style="--gk-c:var(--gk-hue-${h})">${icon(ic)}<span><b>${l}</b><small>Shift</small></span></div>`).join('')}</div>`,
        mount: (stage, c) => { M.deal(stage.querySelectorAll('.mo-dealcard'), { tilt: c.tilt, stagger: c.stagger }); },
        code: (c) => [
          JS(`import { deal } from '@gecko-ui-kit/motion'

deal('.hand .gk-card', { tilt: ${c.tilt}, stagger: ${c.stagger} })`),
          HTML(`<div class="hand">
  <div class="gk-card">Morning</div>
  <div class="gk-card">Break</div>
  <div class="gk-card">Night</div>
</div>`),
        ],
      },
    ],
    api: [
      ['rise(els, opts)', 'Fade in and float up. Options: <code>y</code> (26), <code>stagger</code> (0.06), <code>delay</code> (0), <code>duration</code> (0.8). Returns a timeline.'],
      ['slide(els, opts)', 'Fade in from a side. Options: <code>x</code> (0), <code>y</code> (12), <code>stagger</code> (0.04), <code>delay</code>, <code>duration</code> (0.55).'],
      ['deal(els, opts)', 'Drop in tilted and straighten. Options: <code>tilt</code> (2.5°), <code>stagger</code> (0.07), <code>delay</code>.'],
      ['reveal(el, y)', 'A small fade-down (default <code>y = -4</code>) for things that open, like accordion bodies.'],
      ['els', 'A selector, a NodeList, an array or one element. Everything collapses to no motion under reduced motion.'],
    ],
  },

  /* ======================================================================= */
  count: {
    title: 'Count up',
    lead: 'Numbers roll up to their value instead of just appearing. When the value changes later, they roll from the number on screen to the new one.',
    examples: [
      {
        title: 'KPI cards',
        desc: '<b>Randomise</b> counts to new numbers, tints them green or red with <code>tick()</code> and bounces the change with <code>flash()</code>.',
        stage: { height: 220 },
        controls: [
          { type: 'range', key: 'duration', label: 'Count duration', min: 0.2, max: 3, step: 0.1, value: 1.2, unit: 's' },
          { type: 'switch', key: 'auto', label: 'Change by itself', value: false },
          { type: 'button', key: 'rand', label: 'Randomise', icon: 'refresh', primary: true, run: (stage, c) => randomiseKpis(stage, c) },
        ],
        html: () => `<div class="mo-kpis">${KPIS.map((k) => C.kpi(k.label, C.num(k.v, k.pre || '', k.suf || '', k.dec || 0), '<span class="mo-delta">vs last week</span>')).join('')}</div>`,
        mount: (stage, c) => {
          M.countAll(stage);
          if (!c.auto) return;
          let t = 0; const loop = () => { if (!stage.isConnected) return; randomiseKpis(stage, c); t = setTimeout(loop, 2600); };
          t = setTimeout(loop, 2000);
          return () => clearTimeout(t);
        },
        code: (c) => [
          JS(`import { countAll, count, tick, flash } from '@gecko-ui-kit/motion'
import { kpi, num } from '@gecko-ui-kit/components'

grid.innerHTML =
  kpi('Revenue', num(48250, '฿')) +
  kpi('Orders', num(1284)) +
  kpi('Rating', num(4.8, '', ' / 5', 1))
countAll(grid)                     // every [data-count] counts up from 0

// later, when the data changes
const el = grid.querySelector('[data-count]')
function update(next) {
  const up = next >= +el.dataset.count
  el.dataset.count = next
  count(el, next, (v) => '฿' + Math.round(v).toLocaleString('en-US'), { duration: ${c.duration} })
  tick(el, up)                     // green when up, red when down
  flash(deltaEl)                   // a small bounce in the accent colour
}
${c.auto ? `setInterval(() => update(getRevenue()), 2600)   // changes by itself` : `saveButton.addEventListener('click', () => update(51200))   // only when you ask`}`),
          HTML(`<!-- num(48250, '฿') gives -->
<span data-count="48250" data-pre="฿" data-suf="" data-dec="0">฿0</span>`),
        ],
      },
      {
        title: 'Live numbers',
        desc: 'Each change counts from the number already on screen, so updates feel continuous.',
        stage: { height: 300 },
        controls: [
          { type: 'range', key: 'every', label: 'Update every', min: 0.3, max: 3, step: 0.1, value: 1, unit: 's' },
          { type: 'switch', key: 'running', label: 'Running', value: true },
          { type: 'button', key: 'spike', label: 'Traffic spike', icon: 'zap', primary: true, run: (stage) => stage.__spike?.() },
        ],
        html: () => `<div class="mo-live">
          <div class="mo-live__head"><span class="mo-live__dot gk-live"></span><b>Visitors right now</b><span class="mo-live__total" data-total>0</span></div>
          ${LIVE.map(([p, v]) => `<div class="mo-live__row"><code>${p}</code><span class="mo-live__bar"><i style="width:0%"></i></span><b data-v="${v}">0</b></div>`).join('')}
        </div>`,
        mount: (stage, c) => {
          const rows = [...stage.querySelectorAll('[data-v]')], total = stage.querySelector('[data-total]');
          const f = (v) => fmt(v);
          const sum = () => rows.reduce((s, r) => s + +r.dataset.v, 0);
          const bar = (r) => { r.parentElement.querySelector('.mo-live__bar i').style.width = Math.min(100, (+r.dataset.v / 1600) * 100) + '%'; };
          void stage.offsetWidth; // so the bar widths transition from 0
          M.count(total, sum(), f, { from: 0 });
          rows.forEach((r, i) => { M.count(r, +r.dataset.v, f, { from: 0, delay: 0.1 + i * 0.06 }); bar(r); });
          const change = (r, next) => {
            const old = +r.dataset.v; r.dataset.v = Math.max(0, next); bar(r);
            M.count(r, +r.dataset.v, f, { duration: 0.6 }); M.tick(r, +r.dataset.v >= old);
            M.count(total, sum(), f, { duration: 0.6 }); M.tick(total, +r.dataset.v >= old);
          };
          stage.__spike = () => { const r = rows[rint(0, rows.length - 1)]; change(r, +r.dataset.v + rint(200, 500)); M.flash(total); };
          let t = 0;
          const loop = () => { if (!stage.isConnected) return; const r = rows[rint(0, rows.length - 1)]; change(r, +r.dataset.v + rint(-45, 60)); t = setTimeout(loop, ms(c.every)); };
          if (c.running) t = setTimeout(loop, ms(c.every) + 600);
          return () => clearTimeout(t);
        },
        code: (c) => [
          JS(`import { count, tick } from '@gecko-ui-kit/motion'

const fmt = (v) => Math.round(v).toLocaleString('en-US')
count(totalEl, 2539, fmt, { from: 0 })     // first time: count up from 0

function update() {
  const next = getVisitors()                // your data
  const up = next >= +el.dataset.v
  el.dataset.v = next
  count(el, next, fmt, { duration: 0.6 })   // continues from the number on screen
  tick(el, up)                              // green up, red down
}
${c.running ? `const timer = setInterval(update, ${ms(c.every)})   // stop with clearInterval(timer)` : `// paused — start it when you are ready:
// const timer = setInterval(update, ${ms(c.every)})`}`),
          HTML(`<div class="live-row">
  <code>/home</code>
  <b data-v="1204">0</b>
</div>`),
        ],
      },
    ],
    api: [
      ['count(el, to, format, opts)', 'Count the text in <code>el</code> to <code>to</code>, starting from the value it showed last. <code>format(v)</code> turns the number into text (default <code>Math.round</code>). Options: <code>duration</code> (1.2), <code>delay</code>, <code>from</code>.'],
      ['countAll(root, selector)', 'Count up every <code>[data-count]</code> inside <code>root</code> from 0 with a small stagger. Reads <code>data-pre</code>, <code>data-suf</code> and <code>data-dec</code>.'],
      ['num(value, pre, suf, dec)', 'From <code>@gecko-ui-kit/components</code>: the <code>&lt;span data-count&gt;</code> markup that <code>countAll</code> looks for.'],
      ['tick(el, up)', 'Tint the text green (<code>true</code>) or red (<code>false</code>) for a moment.'],
      ['flash(el)', 'A small bounce in the accent colour: “this just changed”.'],
    ],
  },

  /* ======================================================================= */
  charts: {
    title: 'Bars, meter & ring',
    lead: 'Charts and progress bits grow from zero, so the eye follows the data into place. When numbers change they morph instead of jumping.',
    examples: [
      {
        title: 'Bar chart — bars()',
        desc: 'Bars grow up from the baseline. <b>Shuffle</b> morphs them to new values with <code>{ first: false }</code>.',
        stage: { height: 290 },
        controls: [
          { type: 'range', key: 'n', label: 'Bars', min: 4, max: 12, step: 1, value: 12 },
          { type: 'switch', key: 'values', label: 'Show values', value: true },
          { type: 'button', key: 'shuffle', label: 'Shuffle', icon: 'refresh', primary: true, run: (stage) => stage.__shuffle?.() },
        ],
        html: (c) => `<div class="mo-bars ${c.values ? '' : 'no-values'}">${MONTHS.slice(0, c.n).map((m) => `<div class="mo-bars__col"><span class="mo-bars__track"><i class="mo-bars__bar"></i><b class="mo-bars__v">0</b></span><small>${m}</small></div>`).join('')}</div>`,
        mount: (stage) => {
          const cols = [...stage.querySelectorAll('.mo-bars__col')], els = cols.map((x) => x.querySelector('.mo-bars__bar'));
          void stage.offsetWidth; // let the value labels transition from the baseline
          const show = (first) => {
            const vals = cols.map(() => rint(12, 100)), top = Math.max(...vals);
            M.bars(els, vals, 100, { first });
            cols.forEach((col, i) => {
              col.classList.toggle('gk-is-top', vals[i] === top);
              const v = col.querySelector('.mo-bars__v'); v.style.bottom = vals[i] + '%';
              M.count(v, vals[i], undefined, first ? { from: 0, delay: 0.15 + i * 0.04, duration: 1 } : { duration: 0.75 });
            });
          };
          show(true);
          stage.__shuffle = () => show(false);
        },
        code: (c) => [
          JS(`import { bars } from '@gecko-ui-kit/motion'

const els = chart.querySelectorAll('.bar')     // ${c.n} bars
let values = [${MONTHS.slice(0, c.n).map(() => rint(12, 100)).join(', ')}]
bars(els, values, 100)                         // first time: grow up from 0

shuffleBtn.addEventListener('click', () => {
  values = values.map(() => Math.round(12 + Math.random() * 88))
  bars(els, values, 100, { first: false })     // morph from the current heights
})`),
          HTML(`<div class="chart">
  <div class="track"><i class="bar"></i></div>
  <div class="track"><i class="bar"></i></div>
  …
</div>`),
          CSS(`.chart { display: flex; gap: 8px; height: 200px; }
.track { position: relative; flex: 1; }
/* full height, scaled down from the bottom */
.bar { position: absolute; inset: 0; transform: scaleY(0); transform-origin: 50% 100%; border-radius: 7px 7px 3px 3px; background: var(--gk-accent); }`),
        ],
      },
      {
        title: 'Grow — growY() & growX()',
        desc: 'Each bar already has its final height or width in CSS. These helpers grow it from zero, one after another.',
        stage: { height: 280 },
        controls: [
          { type: 'select', key: 'ease', label: 'Ease (growY)', options: EASES, value: 'back.out(2)' },
          { type: 'range', key: 'stagger', label: 'Stagger (growY)', min: 0, max: 0.08, step: 0.002, value: 0.02, unit: 's' },
          { type: 'range', key: 'duration', label: 'Duration', min: 0.2, max: 2, step: 0.05, value: 0.6, unit: 's' },
        ],
        html: () => `<div class="mo-grow">
          <div><small class="mo-cap">Orders per hour</small><div class="mo-hist">${HIST.map((h) => `<i style="height:${h}%"></i>`).join('')}</div></div>
          <div><small class="mo-cap">Top channels</small>${CHANNELS.map(([l, v]) => `<div class="mo-hbar"><span>${l}</span><span class="mo-hbar__track"><i style="width:${v}%"></i></span><b>${v}%</b></div>`).join('')}</div>
        </div>`,
        mount: (stage, c) => {
          M.growY(stage.querySelectorAll('.mo-hist i'), { ease: c.ease, stagger: c.stagger, duration: c.duration });
          M.growX(stage.querySelectorAll('.mo-hbar i'), { duration: c.duration });
        },
        code: (c) => [
          JS(`import { growY, growX } from '@gecko-ui-kit/motion'

growY('.hist i', { ease: ${q(c.ease)}, stagger: ${c.stagger}, duration: ${c.duration} })
growX('.channels i', { duration: ${c.duration} })`),
          HTML(`<div class="hist">
  <i style="height: 40%"></i>
  <i style="height: 72%"></i>
  …
</div>
<div class="channels">
  <span class="track"><i style="width: 46%"></i></span>
</div>`),
        ],
      },
      {
        title: 'Meter, ring & steps',
        desc: 'Move through the steps: the ring sweeps on from its last value, the meters refill and the new step dot pops.',
        stage: { height: 300 },
        controls: [
          { type: 'seg', key: 'tone', label: 'Meter colour', options: [['accent', 'Accent'], ['good', 'Good'], ['warn', 'Warn'], ['bad', 'Bad']], value: 'accent' },
          { type: 'button', key: 'next', label: 'Next step', icon: 'chevR', primary: true, run: (stage) => stage.__step?.(1) },
          { type: 'button', key: 'back', label: 'Back', icon: 'chevL', run: (stage) => stage.__step?.(-1) },
        ],
        html: (c) => `<div class="mo-prog">
          <div class="mo-prog__top">${C.ring(0, 104, 10, '<span data-pct>0</span><small>%</small>')}
            <div class="mo-prog__meters">${['Tasks', 'Reviews', 'Tests'].map((l) => `<div class="mo-prog__m"><span>${l}</span>${C.meter(0, c.tone === 'accent' ? '' : c.tone)}</div>`).join('')}</div></div>
          ${C.steps(STEPS, 1)}
        </div>`,
        mount: (stage) => {
          const s = stage.querySelector('.gk-steps'), circle = stage.querySelector('.gk-ring__fg'), pct = stage.querySelector('[data-pct]');
          let now = 1, f = 0;
          const show = (next, intro) => {
            const prev = now; now = next; const nf = now / STEPS.length;
            s.querySelectorAll('li').forEach((li, i) => { li.classList.toggle('gk-is-done', i < now); li.classList.toggle('gk-is-now', i === now); });
            M.steps(s, now, intro ? now : prev);
            M.ring(circle, nf, { from: f, delay: intro ? 0.2 : 0 });
            M.count(pct, Math.round(nf * 100), undefined, { duration: 1.1, delay: intro ? 0.2 : 0 });
            stage.querySelectorAll('.gk-meter > i').forEach((bar, k) => M.meter(bar, nf + [0.15, 0.05, -0.1][k], 0.1 + k * 0.06));
            f = nf;
          };
          show(1, true);
          stage.__step = (d) => { const n = Math.max(0, Math.min(STEPS.length, now + d)); if (n !== now) show(n); };
        },
        code: (c) => [
          JS(`import { meter, ring, steps, count } from '@gecko-ui-kit/motion'
import { meter as meterHTML, ring as ringHTML, steps as stepsHTML } from '@gecko-ui-kit/components'

box.innerHTML = ringHTML(0, 104, 10, '<span class="pct">0</span>%')
  + meterHTML(0${c.tone === 'accent' ? '' : `, ${q(c.tone)}`})
  + stepsHTML(['Plan', 'Design', 'Build', 'Launch'], 1)

const circle = box.querySelector('.gk-ring__fg')
const stepsEl = box.querySelector('.gk-steps')

// first show
ring(circle, 0.25)                                  // sweep from 0 to 25%
meter(box.querySelector('.gk-meter > i'), 0.4)         // fill to 40%
steps(stepsEl, 1, 1)                                // same now/prev = intro, bars fill one by one

// moving on: update the li classes (gk-is-done / gk-is-now), then
steps(stepsEl, 2, 1)                                // fill up to step 2, pop the new dot
ring(circle, 0.5, { from: 0.25 })                   // carry on from the old value
count(box.querySelector('.pct'), 50)`),
          HTML(`<!-- ring(0.25, 104, 10, '25%') from components -->
<span class="gk-ring" style="width:104px;height:104px">
  <svg viewBox="0 0 104 104">
    <circle class="gk-ring__bg" … />
    <circle class="gk-ring__fg" data-len="295.3" stroke-dasharray="295.3" stroke-dashoffset="295.3" … />
  </svg>
  <b>25%</b>
</span>`),
        ],
      },
    ],
    api: [
      ['bars(els, values, max, { first })', 'Grow each bar to <code>value / max</code> from the baseline. Call again with <code>{ first: false }</code> to morph from the current heights.'],
      ['growY(els, opts)', 'Grow up from 0 to the element’s own height. Options: <code>stagger</code> (0.008), <code>delay</code> (0.1), <code>ease</code> (<code>back.out(2)</code>), <code>duration</code> (0.5).'],
      ['growX(els, opts)', 'Grow from the left to the element’s own width, or to <code>to</code> (a 0–1 scale). Options: <code>stagger</code> (0.05), <code>delay</code> (0.2), <code>duration</code> (0.9), <code>to</code>.'],
      ['meter(bar, fraction, delay)', 'Fill a <code>.gk-meter &gt; i</code> from 0 to <code>fraction</code> (0–1, clamped).'],
      ['ring(circle, fraction, { delay, from })', 'Sweep a <code>.gk-ring__fg</code> circle to <code>fraction</code>. It needs <code>data-len</code> and <code>stroke-dasharray</code>; the <code>ring()</code> builder in components adds them.'],
      ['steps(ol, now, prev)', 'Fill the step bars up to <code>now</code>. Same <code>now</code> and <code>prev</code> plays the intro; different values move and pop the new dot.'],
      ['switchKnob(btn, on, animate)', 'Slide the knob of a <code>.gk-switch</code>. <code>bindSwitches()</code> in components already calls it.'],
      ['animateBits(root)', 'From components: plays every meter, ring, steps and count-up inside <code>root</code> in one call.'],
    ],
  },

  /* ======================================================================= */
  magnetic: {
    title: 'Magnetic',
    lead: 'Buttons lean toward the pointer while it hovers over them and spring back when it leaves. It only runs with a mouse or trackpad, never on touch screens.',
    examples: [
      {
        title: 'Call-to-action buttons',
        desc: 'Move the pointer slowly across the buttons.',
        stage: { height: 220 },
        controls: [
          { type: 'range', key: 'sx', label: 'Strength X', min: 0, max: 0.8, step: 0.02, value: 0.2 },
          { type: 'range', key: 'sy', label: 'Strength Y', min: 0, max: 0.8, step: 0.02, value: 0.28 },
        ],
        // data-mag, not .gk-magnetic: bindAll() would wire .gk-magnetic with the default strength first
        html: () => `<div class="mo-cta">${C.btn('Get started', { variant: 'primary', size: 'lg', iconRight: 'arrowR', attrs: 'data-mag' })}${C.btn('Book a demo', { size: 'lg', attrs: 'data-mag' })}</div>${hoverHint()}`,
        mount: (stage, c) => {
          stage.querySelectorAll('[data-mag]').forEach((b) => b.classList.add('gk-magnetic'));
          M.magnetic(stage, { strength: c.sx, strengthY: c.sy });
        },
        code: (c) => [
          JS(`import { magnetic } from '@gecko-ui-kit/motion'

// call it before bindAll() if you want your own strength:
// each element is wired once and keeps its first settings
magnetic(document, { strength: ${c.sx}, strengthY: ${c.sy} })`),
          HTML(`<button class="gk-btn gk-btn--primary gk-magnetic">Get started</button>
<button class="gk-btn gk-magnetic">Book a demo</button>

<!-- or with the builder: btn('Get started', { magnetic: true }) -->`),
        ],
      },
      {
        title: 'Icon dock',
        desc: '<code>data-magnet</code> multiplies the pull for one element. Here every dock icon gets a stronger pull.',
        stage: { height: 200 },
        controls: [{ type: 'range', key: 'k', label: 'data-magnet', min: 0.5, max: 3, step: 0.1, value: 1.8, unit: '×' }],
        html: (c) => `<div class="mo-dock">${DOCK.map(([ic, l]) => `<button type="button" class="mo-dock__btn" data-mag data-magnet="${c.k}" aria-label="${l}">${icon(ic)}</button>`).join('')}</div>${hoverHint()}`,
        mount: (stage) => {
          stage.querySelectorAll('[data-mag]').forEach((b) => b.classList.add('gk-magnetic'));
          M.magnetic(stage, { strength: 0.25, strengthY: 0.35 });
        },
        code: (c) => [
          JS(`import { magnetic } from '@gecko-ui-kit/motion'

magnetic(document.querySelector('.dock'), { strength: 0.25, strengthY: 0.35 })`),
          HTML(`<nav class="dock">
  <button class="gk-magnetic" data-magnet="${c.k}" aria-label="Home">…</button>
  <button class="gk-magnetic" data-magnet="${c.k}" aria-label="Calendar">…</button>
</nav>`),
          CSS(`/* change colour on hover, not transform: magnetic owns the transform */
.dock button { transition: background .25s, color .25s; }
.dock button:hover { background: var(--gk-accent); color: var(--gk-accent-ink); }`),
        ],
      },
    ],
    api: [
      ['magnetic(root, { strength, strengthY })', 'Wire every <code>.magnetic</code> element inside <code>root</code> (or root itself). The element moves by <code>strength</code> (0.2) and <code>strengthY</code> (0.28) of the pointer’s distance from its centre. Each element is wired only once.'],
      ['data-magnet="1.5"', 'A multiplier for one element.'],
      ['btn(label, { magnetic: true })', 'Components: adds the <code>.gk-magnetic</code> class; <code>bindAll()</code> wires it with the default strength.'],
      ['fine', 'Media query that matches when the pointer can hover precisely. Magnetic and lift do nothing when it doesn’t.'],
    ],
  },

  /* ======================================================================= */
  lift: {
    title: 'Hover lift',
    lead: 'Cards rise a few pixels when the pointer is over them and settle back when it leaves. A small cue that says “you can click this”.',
    examples: [
      {
        title: 'Project cards',
        desc: 'Hover the cards. Pair the lift with a deeper shadow for more depth.',
        stage: { height: 260 },
        controls: [
          { type: 'range', key: 'y', label: 'Lift', min: -20, max: 0, step: 1, value: -6, unit: 'px' },
          { type: 'switch', key: 'shadow', label: 'Deeper shadow', value: true },
        ],
        html: (c) => `<div class="mo-lifts ${c.shadow ? 'gk-has-shadow' : ''}">${PROJECTS.map(([t, h, d, ppl]) => `<article class="mo-liftcard" data-lift="${c.y}"><span class="mo-liftcard__cover" style="--gk-c:var(--gk-hue-${h})"></span><b>${t}</b><span class="mo-liftcard__meta">${C.avs(ppl.map((i) => people[i]))}<small>${d}</small></span></article>`).join('')}</div>${hoverHint()}`,
        mount: (stage, c) => { M.lift(stage, c.y); },
        code: (c) => [
          JS(`import { lift } from '@gecko-ui-kit/motion'

lift(document, ${c.y})        // every [data-lift] inside rises ${Math.abs(c.y)}px on hover`),
          HTML(`<article class="project" data-lift>…</article>
<article class="project" data-lift>…</article>

<!-- or with the builder: card({ title: 'Spring menu', lift: true }) -->`),
          ...(c.shadow ? [CSS(`.project { transition: box-shadow .45s var(--gk-ease); }
.project:hover { box-shadow: var(--gk-shadow-2); }`)] : []),
        ],
      },
      {
        title: 'Each its own height',
        desc: 'A value on <code>data-lift</code> overrides the default for that element.',
        stage: { height: 200 },
        html: () => `<div class="mo-lifts mo-lifts--3 gk-has-shadow">${[[-2, 'Subtle'], [-6, 'Default'], [-12, 'Bold']].map(([y, l]) => `<div class="mo-tile" data-lift="${y}">${icon('cursor')}<b class="mo-tile__t">${l}</b><small>data-lift="${y}"</small></div>`).join('')}</div>${hoverHint()}`,
        mount: (stage) => { M.lift(stage); },
        code: [HTML(`<div data-lift="-2">Subtle</div>
<div data-lift="-6">Default</div>
<div data-lift="-12">Bold</div>`)],
      },
    ],
    api: [
      ['lift(root, y)', 'Every <code>[data-lift]</code> inside <code>root</code> (or root itself) moves by <code>y</code> px on hover (default <code>-4</code>) and settles back on leave.'],
      ['data-lift="-8"', 'Distance for one element; overrides <code>y</code>.'],
      ['card({ lift: true })', 'Components: adds <code>data-lift</code>; <code>bindAll()</code> wires it.'],
      ['ready.v', 'Hover waits while this is <code>false</code>. Set it to <code>false</code> during an intro animation and back to <code>true</code> after, so the two don’t fight.'],
    ],
  },

  /* ======================================================================= */
  feedback: {
    title: 'Pop, shake & flash',
    lead: 'Tiny answers to what the user just did: a pop for a press, a shake for “no”, a wiggle for a new alert, and a flash or tint when a value changes.',
    examples: [
      {
        title: 'Press, alert, refuse',
        desc: 'Click the heart and the bell. In the form, anything other than “yes” shakes.',
        stage: { height: 240 },
        controls: [
          { type: 'switch', key: 'rm', label: 'Reduced motion', value: false },
          { type: 'button', key: 'pop', label: 'Pop', icon: 'heart', run: (stage) => stage.querySelector('.mo-like')?.click() },
          { type: 'button', key: 'wiggle', label: 'Wiggle', icon: 'bell', run: (stage) => stage.querySelector('.mo-bell')?.click() },
          { type: 'button', key: 'shake', label: 'Shake', icon: 'close', run: (stage) => { const i = stage.querySelector('.mo-confirm input'); if (i) { i.value = ''; stage.querySelector('.mo-confirm [type="submit"]').click(); } } },
        ],
        html: () => `<div class="mo-fb">
          <div class="mo-fb__tile"><button type="button" class="mo-like" aria-pressed="false" aria-label="Like">${icon('heart')}<span data-likes>24</span></button><small>pop()</small></div>
          <div class="mo-fb__tile"><button type="button" class="gk-iconbtn mo-bell" aria-label="Notifications">${icon('bell')}<span class="gk-badge gk-badge--accent mo-bell__n">3</span></button><small>wiggle()</small></div>
          <div class="mo-fb__tile mo-fb__tile--wide"><form class="mo-confirm"><input class="gk-input" placeholder="Type yes to confirm" aria-label="Type yes to confirm"><button class="gk-btn gk-btn--primary" type="submit">Confirm</button></form><small data-msg>shake()</small></div>
        </div>`,
        mount: (stage, c) => {
          const like = stage.querySelector('.mo-like'), likes = stage.querySelector('[data-likes]');
          like.addEventListener('click', () => scopedRM(c.rm, () => {
            const on = like.getAttribute('aria-pressed') !== 'true';
            like.setAttribute('aria-pressed', on); likes.textContent = +likes.textContent + (on ? 1 : -1);
            M.pop(like); M.flash(likes);
          }));
          const bell = stage.querySelector('.mo-bell'), n = stage.querySelector('.mo-bell__n');
          bell.addEventListener('click', () => scopedRM(c.rm, () => { n.textContent = +n.textContent + 1; M.wiggle(bell.querySelector('svg')); M.pop(n); }));
          const form = stage.querySelector('.mo-confirm'), input = form.querySelector('input'), msg = stage.querySelector('[data-msg]');
          form.addEventListener('submit', (e) => {
            e.preventDefault();
            scopedRM(c.rm, () => {
              const ok = input.value.trim().toLowerCase() === 'yes';
              msg.textContent = ok ? 'Confirmed' : 'Type “yes” first';
              msg.classList.toggle('gk-is-ok', ok); msg.classList.toggle('gk-is-err', !ok);
              if (ok) M.flash(msg); else { M.shake(form); input.focus(); }
            });
          });
        },
        code: (c) => [
          JS(`import { pop, wiggle, shake, flash${c.rm ? ', reduceMotion' : ''} } from '@gecko-ui-kit/motion'
${c.rm ? `
reduceMotion(true)     // every helper below now skips its motion (null = follow the OS again)
` : ''}
likeBtn.addEventListener('click', () => {
  pop(likeBtn)          // springs the icon inside back from 70%
  flash(countEl)        // the number bounces
})

bellBtn.addEventListener('click', () => wiggle(bellBtn.querySelector('svg')))

form.addEventListener('submit', (e) => {
  e.preventDefault()
  if (input.value.trim() !== 'yes') shake(form)
})`),
          HTML(`<button class="like"><svg>…</svg> <span>24</span></button>
<button class="gk-iconbtn gk-bell"><svg>…</svg></button>
<form class="confirm">
  <input class="gk-input" placeholder="Type yes to confirm">
  <button class="gk-btn gk-btn--primary">Confirm</button>
</form>`),
        ],
      },
      {
        title: 'Value changed',
        desc: 'The quantity tints green or red with <code>tick()</code>; the total counts and bounces with <code>flash()</code>. Going below zero shakes.',
        stage: { height: 220 },
        controls: [
          { type: 'switch', key: 'count', label: 'Count the total', value: true },
          { type: 'button', key: 'plus', label: 'Add one', icon: 'plus', primary: true, run: (stage) => stage.querySelector('[data-d="1"]')?.click() },
          { type: 'button', key: 'minus', label: 'Remove one', icon: 'minus', run: (stage) => stage.querySelector('[data-d="-1"]')?.click() },
        ],
        html: () => `<div class="mo-cart">
          <div class="mo-cart__row"><span class="mo-cart__icon">${icon('coffee')}</span><span class="mo-cart__text"><b>House blend beans</b><small>฿320 per bag</small></span>
            <span class="mo-step"><button type="button" data-d="-1" aria-label="One less">${icon('minus')}</button><b data-qty>2</b><button type="button" data-d="1" aria-label="One more">${icon('plus')}</button></span></div>
          <div class="mo-cart__total"><span>Total</span><b data-total>฿640</b></div>
        </div>`,
        mount: (stage, c) => {
          const qtyEl = stage.querySelector('[data-qty]'), total = stage.querySelector('[data-total]'), stepper = stage.querySelector('.mo-step');
          const money = (v) => '฿' + fmt(v);
          let n = 2;
          M.count(total, n * 320, money, { duration: 0 }); // remember the starting value
          stepper.addEventListener('click', (e) => {
            const b = e.target.closest('[data-d]'); if (!b) return;
            const d = +b.dataset.d;
            if (n + d < 0) { M.shake(stepper); return; }
            n += d; qtyEl.textContent = n;
            M.pop(b); M.tick(qtyEl, d > 0);
            if (c.count) M.count(total, n * 320, money, { duration: 0.5 }); else total.textContent = money(n * 320);
            M.flash(total);
          });
        },
        code: (c) => [
          JS(`import { pop, tick, flash, shake${c.count ? ', count' : ''} } from '@gecko-ui-kit/motion'

const money = (v) => '฿' + Math.round(v).toLocaleString('en-US')
let qty = 2

stepper.addEventListener('click', (e) => {
  const btn = e.target.closest('[data-d]')
  if (!btn) return
  const d = +btn.dataset.d
  if (qty + d < 0) return shake(stepper)    // can't go below zero
  qty += d
  qtyEl.textContent = qty
  pop(btn)
  tick(qtyEl, d > 0)                         // green up, red down
  ${c.count ? 'count(totalEl, qty * 320, money, { duration: 0.5 })' : 'totalEl.textContent = money(qty * 320)'}
  flash(totalEl)
})`),
          CSS(`/* already in @gecko-ui-kit/motion/motion.css */
.gk-is-flash { animation: gk-t-flash 1s var(--gk-ease, ease); display: inline-block; }
.gk-tick-up { animation: gk-t-tick-up 1.1s var(--gk-ease, ease); }
.gk-tick-down { animation: gk-t-tick-down 1.1s var(--gk-ease, ease); }`),
        ],
      },
    ],
    api: [
      ['pop(el)', 'Spring the icon inside <code>el</code> (or el itself) from 70% back to full size. Good for every press.'],
      ['shake(el)', 'A quick side-to-side “no”: wrong input, empty field, limit reached.'],
      ['wiggle(el)', 'A bell-style swing from the top, for new notifications.'],
      ['flash(el)', 'A value just changed: a small bounce plus the accent colour. Uses <code>.gk-is-flash</code> from motion.css.'],
      ['tick(el, up)', 'Tint the text green (<code>true</code>) or red (<code>false</code>) for a moment. CSS only, so it also runs under reduced motion.'],
      ['reduceMotion(v)', 'Force reduced motion for the whole app: <code>true</code>, <code>false</code>, or <code>null</code> to follow the OS setting.'],
      ['RM()', '<code>true</code> when motion should be skipped. Check it in your own animations.'],
      ['D(seconds)', 'A duration that becomes 0 under reduced motion: <code>gsap.to(el, { x: 10, duration: D(0.4) })</code>.'],
    ],
  },

  /* ======================================================================= */
  drag: {
    title: 'Drag & drop',
    lead: 'Pick a card up, carry it and drop it somewhere else: it lifts and tilts while you hold it, then lands with a little squash. With a mouse it starts at once; on touch it starts after a long press.',
    examples: [
      {
        title: 'Mini kanban — sortable()',
        desc: 'Drag cards between the lanes. <b>Move one</b> moves a card from code and lands it with <code>landFrom()</code>.',
        stage: { height: 380, center: false },
        controls: [
          { type: 'button', key: 'move', label: 'Move one', icon: 'move', primary: true, run: (stage) => {
            const board = stage.querySelector('.mo-board'); if (!board) return;
            const lanes = [...board.querySelectorAll('[data-drop]')];
            const cards = [...board.querySelectorAll('[data-drag]')];
            const open = cards.filter((k) => k.parentElement !== lanes[2]);
            const el = (open.length ? open : cards)[rint(0, (open.length ? open : cards).length - 1)]; if (!el) return;
            const rect = el.getBoundingClientRect();
            lanes[(lanes.indexOf(el.parentElement) + 1) % lanes.length].appendChild(el);
            M.landFrom(el, rect, { rotate: 4 });
            stage.__counts?.(true);
          } },
          { type: 'button', key: 'add', label: 'Add card', icon: 'plus', run: (stage) => {
            const lane = stage.querySelector('[data-lane="todo"]'); if (!lane) return;
            const i = (stage.__added = (stage.__added ?? -1) + 1);
            lane.insertAdjacentHTML('beforeend', kcard(NEW_CARDS[i % NEW_CARDS.length]));
            M.popIn(lane.lastElementChild, '50% 0%');
            stage.__counts?.(true);
          } },
        ],
        html: () => `<div class="mo-board">${LANES.map(([id, l]) => `<div class="mo-lane" data-drop data-lane="${id}"><div class="mo-lane__head"><b>${l}</b><span class="gk-badge" data-n>0</span></div>${KCARDS.filter((k) => k[4] === id).map(kcard).join('')}</div>`).join('')}</div>`,
        mount: (stage) => {
          const board = stage.querySelector('.mo-board');
          const counts = (animate) => board.querySelectorAll('[data-drop]').forEach((z) => {
            const b = z.querySelector('[data-n]'), n = String(z.querySelectorAll('[data-drag]').length);
            if (b.textContent !== n) { b.textContent = n; if (animate) M.pop(b); }
          });
          stage.__counts = counts;
          counts(false);
          M.rise(board.querySelectorAll('[data-drag]'), { y: 14, stagger: 0.04 });
          M.sortable(board, { items: '[data-drag]', zones: '[data-drop]', onChange: () => counts(true) });
        },
        code: [
          JS(`import { sortable, landFrom } from '@gecko-ui-kit/motion'

const board = document.querySelector('.board')

// cards with [data-drag] can be dropped into any [data-drop] lane
sortable(board, {
  items: '[data-drag]',
  zones: '[data-drop]',
  onChange: (card, lane) => updateCounts(),   // the card is already in its new lane
})

// moving a card from code: remember where it was, move it, then land it
const from = card.getBoundingClientRect()
doneLane.appendChild(card)
landFrom(card, from, { rotate: 4 })`),
          HTML(`<div class="board">
  <div class="lane" data-drop>
    <h3>To do</h3>
    <div class="kcard" data-drag>Write release notes</div>
    <div class="kcard" data-drag>Fix login redirect</div>
  </div>
  <div class="lane" data-drop><h3>Doing</h3></div>
  <div class="lane" data-drop><h3>Done</h3></div>
</div>`),
          CSS(`.kcard { cursor: grab; user-select: none; }
/* from @gecko-ui-kit/motion/motion.css: the card in your hand and the lane under it */
.gk-is-drag { position: relative; z-index: 50; cursor: grabbing !important; box-shadow: var(--gk-shadow-3) !important; }
.gk-is-target { outline: 2px dashed var(--gk-accent); outline-offset: -2px; background: var(--gk-accent-soft) !important; }`),
        ],
      },
      {
        title: 'Your own drop — drag() + landFrom()',
        desc: 'Sort the files into folders. Dropping back where it came from snaps it home. A click without moving pops it.',
        stage: { height: 280, center: false },
        controls: [
          { type: 'range', key: 'scale', label: 'Lift scale', min: 1, max: 1.2, step: 0.01, value: 1.06, unit: '×' },
          { type: 'range', key: 'rot', label: 'Tilt', min: 0, max: 10, step: 0.5, value: 3, unit: '°' },
          { type: 'switch', key: 'squash', label: 'Squash on landing', value: true },
        ],
        html: () => `<div class="mo-zones">
          <div class="mo-zone"><small>${icon('download')} Inbox</small>${FILES.map(([ic, n]) => `<div class="mo-file">${icon(ic)}<span>${n}</span></div>`).join('')}</div>
          <div class="mo-zone"><small>${icon('heart')} Keep</small></div>
          <div class="mo-zone"><small>${icon('box')} Archive</small></div>
        </div>`,
        mount: (stage, c) => {
          const root = stage.querySelector('.mo-zones');
          root.addEventListener('pointerdown', (e) => {
            const el = e.target.closest('.mo-file'); if (!el) return;
            M.drag(el, e, {
              lift: { scale: c.scale, rotation: c.rot },
              targets: '.mo-zone',
              onDrop: (zone, rect) => {
                if (zone === el.parentElement) return false; // same folder: snap back
                M.gsap.set(el, { clearProps: 'transform' });
                zone.appendChild(el);
                M.landFrom(el, rect, { squash: c.squash, rotate: c.rot });
              },
              onClick: () => M.pop(el),
            });
          });
        },
        code: (c) => [
          JS(`import { drag, landFrom, pop, gsap } from '@gecko-ui-kit/motion'

folders.addEventListener('pointerdown', (e) => {
  const file = e.target.closest('.file')
  if (!file) return
  drag(file, e, {
    lift: { scale: ${c.scale}, rotation: ${c.rot} },   // how it looks in your hand
    targets: '.folder',                       // drop zones (get .gk-is-target while hovered)
    onDrop: (folder, rect) => {
      if (folder === file.parentElement) return false   // false = snap back
      gsap.set(file, { clearProps: 'transform' })
      folder.appendChild(file)
      landFrom(file, rect, { squash: ${c.squash}, rotate: ${c.rot} })
    },
    onClick: () => pop(file),                 // pressed without moving
  })
})`),
          HTML(`<div class="folders">
  <div class="folder">Inbox
    <div class="file">beach.jpg</div>
    <div class="file">plan.pdf</div>
  </div>
  <div class="folder">Keep</div>
  <div class="folder">Archive</div>
</div>`),
        ],
      },
    ],
    api: [
      ['sortable(root, { items, zones, onChange })', 'Make every <code>items</code> element inside <code>root</code> draggable between <code>zones</code> (defaults <code>[data-drag]</code> and <code>[data-drop]</code>). Moves the DOM node and lands it. <code>onChange(el, zone)</code> runs after a move.'],
      ['drag(el, event, opts)', 'Start a drag from a <code>pointerdown</code> event. Options: <code>lift</code> (<code>{ scale: 1.04, rotation: 1.5 }</code>), <code>targets</code>, <code>onStart</code>, <code>onMove</code>, <code>onDrop(zone, rect)</code> (return <code>false</code> to snap back), <code>onCancel</code>, <code>onClick</code>.'],
      ['landFrom(el, rect, { squash, rotate })', 'Animate <code>el</code> from an old position (a <code>getBoundingClientRect()</code>) to where it is now, then squash like it landed.'],
      ['.gk-is-drag · .gk-is-target · body.gk-is-dragging', 'Classes added while dragging. Their styles are in motion.css.'],
    ],
  },

  /* ======================================================================= */
  theme: {
    title: 'Theme reveal',
    lead: 'Switching between light and dark grows the new theme as a circle from the button you pressed. These demos change the theme of this whole page; press again to switch back.',
    examples: [
      {
        title: 'Theme button',
        desc: 'Try a slow duration to watch the circle grow.',
        stage: { height: 220 },
        controls: [
          { type: 'range', key: 'duration', label: 'Duration', min: 150, max: 2000, step: 50, value: 450, unit: 'ms' },
          { type: 'select', key: 'easing', label: 'Easing', options: EASINGS, value: EASINGS[0][0] },
          { type: 'button', key: 'toggle', label: 'Toggle theme', icon: 'moon', primary: true, run: (stage) => stage.querySelector('.mo-theme__btn')?.click() },
        ],
        html: () => `<div class="mo-theme">
          <button type="button" class="mo-theme__btn" aria-label="Switch theme">${icon('moon', 'gk-i-moon')}${icon('sun', 'gk-i-sun')}</button>
          <div class="mo-theme__text"><small>Current theme</small><b data-now>${M.getTheme()}</b></div>
        </div>`,
        mount: (stage, c) => {
          const btn = stage.querySelector('.mo-theme__btn'), now = stage.querySelector('[data-now]');
          btn.addEventListener('click', () => { M.pop(btn); M.toggleTheme(btn, { duration: c.duration, easing: c.easing, storageKey: THEME_KEY }); });
          const on = (e) => { if (!stage.isConnected) return removeEventListener('gk:themechange', on); now.textContent = e.detail; M.flash(now); };
          addEventListener('gk:themechange', on);
          return () => removeEventListener('gk:themechange', on);
        },
        code: (c) => [
          JS(`import { toggleTheme, getTheme, restoreTheme } from '@gecko-ui-kit/motion'

restoreTheme('my-app:theme')       // as early as possible, so the saved theme shows without a flash

const btn = document.querySelector('.theme-btn')
btn.addEventListener('click', () => {
  toggleTheme(btn, {                // the circle grows from this button
    duration: ${c.duration},
    easing: ${q(c.easing)},
    storageKey: 'my-app:theme',
  })
})

window.addEventListener('gk:themechange', (e) => {
  label.textContent = e.detail      // 'light' or 'dark' (same as getTheme())
})`),
          HTML(`<button class="theme-btn" aria-label="Switch theme">
  <svg class="gk-i-moon">…</svg>
  <svg class="gk-i-sun">…</svg>
</button>`),
          CSS(`/* already in @gecko-ui-kit/motion/motion.css: let the circle do the work */
::view-transition-old(root), ::view-transition-new(root) { animation: none; mix-blend-mode: normal; }

/* the theme is just an attribute on <html>; @gecko-ui-kit/tokens swaps the colours */
.theme-btn .gk-i-sun, [data-theme="dark"] .theme-btn .gk-i-moon { display: none; }
[data-theme="dark"] .theme-btn .gk-i-sun { display: block; }`),
        ],
      },
      {
        title: 'From anywhere',
        desc: 'The circle starts wherever the button is. Press a corner, or pick a theme in the middle (picking the current one shakes).',
        stage: { height: 260, center: false },
        html: () => `<div class="mo-corners">
          ${['tl', 'tr', 'bl', 'br'].map((p) => `<button type="button" class="gk-iconbtn gk-iconbtn--sm mo-corner mo-corner--${p}" data-corner aria-label="Switch theme from this corner">${icon('sparkle')}</button>`).join('')}
          <div class="mo-corners__mid">${C.btn('Light', { icon: 'sun', attrs: 'data-theme-to="light"' })}${C.btn('Dark', { icon: 'moon', attrs: 'data-theme-to="dark"' })}</div>
        </div>`,
        mount: (stage) => {
          // listen on the inner box: the stage element itself survives a Replay
          stage.querySelector('.mo-corners').addEventListener('click', (e) => {
            const corner = e.target.closest('[data-corner]'), pick = e.target.closest('[data-theme-to]');
            if (corner) { M.pop(corner); M.toggleTheme(corner, { storageKey: THEME_KEY }); }
            if (pick) {
              const to = pick.dataset.themeTo;
              if (M.getTheme() === to) return M.shake(pick);
              M.pop(pick); M.theme(to, pick, { storageKey: THEME_KEY });
            }
          });
        },
        code: `import { theme, getTheme, shake } from '@gecko-ui-kit/motion'

lightBtn.addEventListener('click', () => {
  if (getTheme() === 'light') return shake(lightBtn)   // already light
  theme('light', lightBtn)
})
darkBtn.addEventListener('click', () => {
  if (getTheme() === 'dark') return shake(darkBtn)
  theme('dark', darkBtn)
})`,
      },
    ],
    api: [
      ['theme(name, fromEl, opts)', 'Switch to <code>"light"</code> or <code>"dark"</code> with a circle growing from <code>fromEl</code>. Options: <code>duration</code> (450 ms), <code>easing</code>, <code>storageKey</code> (<code>"gecko:theme"</code>; <code>null</code> = don’t save). Returns a promise. Does nothing if it is already that theme.'],
      ['toggleTheme(fromEl, opts)', 'The same, flipping to the other theme.'],
      ['getTheme()', 'The current theme, read from <code>&lt;html data-theme&gt;</code>.'],
      ['restoreTheme(storageKey)', 'Apply the saved theme on page load. Call it early.'],
      ['gk:themechange', 'Event fired on <code>window</code>; <code>e.detail</code> is the new theme.'],
    ],
    notes: '<p>The circle uses the View Transitions API. In browsers without it, or with reduced motion on, the theme switches instantly.</p>',
  },

  /* ======================================================================= send */
  send: {
    title: 'Send button',
    lead: 'A send button with a little story: the plane winds back, then flies off along its path, turning to face the way it goes and leaving a dotted trail. The label lifts away and “Sent” rolls in with a tick that draws itself.',
    examples: [
      {
        title: 'Message box',
        desc: 'Type something and press Send (or Enter). Pick a flight path and how long the button stays green.',
        stage: { height: 300 },
        controls: [
          { type: 'seg', key: 'path', label: 'Flight path', options: [['up', 'Climb'], ['straight', 'Straight'], ['loop', 'Loop']], value: 'up' },
          { type: 'switch', key: 'trail', label: 'Dotted trail', value: true },
          { type: 'text', key: 'done', label: 'Done text', value: 'Sent' },
          { type: 'range', key: 'back', label: 'Comes back after', min: 0, max: 5, step: 0.5, value: 2.5, unit: ' s' },
          { type: 'seg', key: 'variant', label: 'Button', options: [['primary', 'Brand'], ['dark', 'Dark']], value: 'primary' },
          { type: 'switch', key: 'rm', label: 'Reduced motion', value: false },
          { type: 'button', key: 'go', label: 'Send', icon: 'send', primary: true, run: (stage) => stage.querySelector('.mo-send')?.requestSubmit() },
          { type: 'button', key: 'reset', label: 'Reset', icon: 'refresh', run: (stage) => M.sendOff.reset(stage.querySelector('.mo-send .gk-btn')) },
        ],
        html: (c) => `<form class="mo-send">
          <input class="gk-input" placeholder="Write a message…" aria-label="Message" value="See you at 9!">
          ${C.btn('Send', { variant: c.variant, icon: 'send', type: 'submit' })}
        </form>
        <p class="mo-hint mo-send__log" aria-live="polite"></p>`,
        mount: (stage, c) => {
          const form = stage.querySelector('.mo-send'), input = form.querySelector('input'), btn = form.querySelector('.gk-btn'), log = stage.querySelector('.mo-send__log');
          form.addEventListener('submit', (e) => {
            e.preventDefault();
            if (btn.__flying) return;
            if (!input.value.trim()) { M.shake(form); input.focus(); return; }
            const text = input.value.trim(); input.value = '';
            scopedRM(c.rm, () => M.sendOff(btn, { path: c.path, trail: c.trail, done: c.done, back: c.back,
              onDone: () => { log.textContent = `“${text}” was sent.`; } }));
          });
        },
        code: (c) => {
          const opts = [`path: ${q(c.path)}`, c.trail ? '' : 'trail: false', c.done !== 'Sent' ? `done: ${q(c.done)}` : '', `back: ${c.back}`].filter(Boolean);
          return [
            JS(`import { btn } from '@gecko-ui-kit/components'
import { sendOff${c.rm ? ', reduceMotion' : ''}, shake } from '@gecko-ui-kit/motion'
${c.rm ? `
reduceMotion(true)   // the button just switches to "${c.done}" — no flight
` : ''}
form.insertAdjacentHTML('beforeend', btn('Send', { variant: '${c.variant}', icon: 'send', type: 'submit' }))
const button = form.querySelector('.gk-btn')

form.addEventListener('submit', async (e) => {
  e.preventDefault()
  if (!input.value.trim()) return shake(form)
  sendOff(button, { ${opts.join(', ')} })${+c.back === 0 ? '\n  // back: 0 keeps it green — call sendOff.reset(button) when you are ready' : `   // resets after ${c.back} s`}
  await sendMessage(input.value)   // your own code
  input.value = ''
})`),
            HTML(`<form class="send">
  <input class="gk-input" placeholder="Write a message…">
  <!-- any button with an <svg> plane and a <span> label works -->
  <button type="submit" class="gk-btn gk-btn--${c.variant}"><svg>…send icon…</svg><span>Send</span></button>
</form>`),
            CSS(`/* sendOff() needs the CSS in @gecko-ui-kit/motion/motion.css:
   .gk-fly (lets the plane leave the button), .gk-fly__done, .gk-fly__dot and .gk-fly.gk-is-sent.
   change the "sent" colour with the token: */
:root { --gk-good: #16a36a; }
${c.trail ? '/* trail dots use --gk-accent */\n.fly__dot { background: var(--gk-accent); }' : '/* trail: false — no dots are made */'}`),
          ];
        },
      },
      {
        title: 'Round chat button',
        desc: 'With no label, only the tick comes back. The same call works on any icon button.',
        stage: { height: 260 },
        controls: [
          { type: 'seg', key: 'path', label: 'Flight path', options: [['up', 'Climb'], ['straight', 'Straight'], ['loop', 'Loop']], value: 'loop' },
          { type: 'switch', key: 'trail', label: 'Dotted trail', value: true },
        ],
        html: () => `<div class="mo-chat">
          <div class="mo-chat__bubbles"></div>
          <form class="mo-chat__bar"><input class="gk-input" placeholder="Message" aria-label="Message" value="On my way 🚲"><button type="submit" class="gk-iconbtn mo-chat__go" aria-label="Send">${icon('send')}</button></form>
        </div>`,
        mount: (stage, c) => {
          const form = stage.querySelector('form'), input = form.querySelector('input'), go = form.querySelector('.mo-chat__go'), list = stage.querySelector('.mo-chat__bubbles');
          form.addEventListener('submit', (e) => {
            e.preventDefault();
            if (go.__flying || !input.value.trim()) return input.value.trim() || M.shake(form);
            const b = document.createElement('p'); b.className = 'mo-chat__msg'; b.textContent = input.value.trim(); input.value = '';
            M.sendOff(go, { path: c.path, trail: c.trail, done: '', back: 1.2 });
            setTimeout(() => { list.append(b); M.rise(b, { y: 14 }); while (list.children.length > 3) list.firstElementChild.remove(); }, 450);
          });
        },
        code: (c) => [
          JS(`import { sendOff } from '@gecko-ui-kit/motion'

form.addEventListener('submit', (e) => {
  e.preventDefault()
  // done: '' → only the tick comes back (there is no label to swap)
  sendOff(sendBtn, { path: '${c.path}', done: ''${c.trail ? '' : ', trail: false'}, back: 1.2 })
})`),
          HTML(`<form class="chat-bar">
  <input class="gk-input" placeholder="Message">
  <button type="submit" class="gk-iconbtn" aria-label="Send"><svg>…send icon…</svg></button>
</form>`),
        ],
      },
    ],
    api: [
      ['sendOff(button, options)', 'Plays the send story and returns the GSAP timeline. Needs an <code>&lt;svg&gt;</code> (the plane) in the button; a <code>&lt;span&gt;</code> label is optional.'],
      ['path', "<code>'up'</code> climbs away, <code>'straight'</code> shoots right, <code>'loop'</code> does a loop-the-loop first."],
      ['done · back · trail', 'The text that rolls in (<code>\'\'</code> = tick only), seconds before it resets (<code>0</code> = stay), and the dotted trail on/off.'],
      ['onDone(button) · duration', 'Runs when “Sent” has landed. <code>duration</code> sets how long the flight takes.'],
      ['sendOff.reset(button)', 'Brings the plane and label back. Called for you after <code>back</code> seconds.'],
    ],
    notes: '<p>While it flies the button gets <code>aria-disabled</code>, so a second press does nothing, and “Sent” is read out by screen readers. With reduced motion the button simply switches to “Sent”.</p>',
  },

  /* ======================================================================= bin */
  bin: {
    title: 'Delete button',
    lead: 'The bin on the button opens its lid and eats its own label: each letter hops in, the bin gulps as it lands, the lid snaps shut and the bin chews before “Deleted” rises in.',
    examples: [
      {
        title: 'The bin eats the word',
        desc: 'Press Delete. Change which letter jumps first, whether the bin chews, and what it says afterwards.',
        stage: { height: 220 },
        controls: [
          { type: 'seg', key: 'order', label: 'First to jump', options: [['first', 'Nearest letter'], ['last', 'Last letter']], value: 'first' },
          { type: 'switch', key: 'chew', label: 'Chew after', value: true },
          { type: 'text', key: 'done', label: 'Done text', value: 'Deleted' },
          { type: 'range', key: 'back', label: 'Comes back after', min: 0, max: 5, step: 0.5, value: 2.5, unit: ' s' },
          { type: 'seg', key: 'variant', label: 'Button', options: [['danger', 'Red'], ['ghost', 'Quiet'], ['dark', 'Dark']], value: 'danger' },
          { type: 'switch', key: 'rm', label: 'Reduced motion', value: false },
          { type: 'button', key: 'go', label: 'Delete', icon: 'trash', primary: true, run: (stage) => stage.querySelector('.mo-bin .gk-btn')?.click() },
          { type: 'button', key: 'reset', label: 'Reset', icon: 'refresh', run: (stage) => M.binEat.reset(stage.querySelector('.mo-bin .gk-btn')) },
        ],
        html: (c) => `<div class="mo-bin">${C.btn('Delete', { variant: c.variant, icon: 'trash', cls: 'mo-bin__btn' })}</div>`,
        mount: (stage, c) => {
          const b = stage.querySelector('.mo-bin .gk-btn');
          b.addEventListener('click', () => scopedRM(c.rm, () => M.binEat(b, { order: c.order, chew: c.chew, done: c.done, back: c.back })));
        },
        code: (c) => {
          const opts = [c.order === 'last' ? "order: 'last'" : '', c.chew ? '' : 'chew: false', c.done !== 'Deleted' ? `done: ${q(c.done)}` : '', `back: ${c.back}`].filter(Boolean);
          return [
            JS(`import { btn } from '@gecko-ui-kit/components'
import { binEat${c.rm ? ', reduceMotion' : ''} } from '@gecko-ui-kit/motion'
${c.rm ? `
reduceMotion(true)   // the label just changes to "${c.done}"
` : ''}
box.innerHTML = btn('Delete', { variant: '${c.variant}', icon: 'trash' })
const del = box.querySelector('.gk-btn')

del.addEventListener('click', () => {
  binEat(del, { ${opts.join(', ')} })${+c.back === 0 ? '\n  // back: 0 keeps "' + c.done + '" — call binEat.reset(del) to bring the word back' : ''}
})`),
            HTML(`<!-- any button with a <span> label works; its icon is swapped for a bin with a lid -->
<button type="button" class="gk-btn gk-btn--${c.variant}"><svg>…trash icon…</svg><span>Delete</span></button>`),
            CSS(`/* binEat() uses .gk-bin-eat, .gk-bin__ch and .gk-is-eaten from @gecko-ui-kit/motion/motion.css */
${c.variant === 'danger' ? '.gk-btn--danger.gk-is-eaten { background: color-mix(in srgb, var(--gk-bad) 78%, #000); }   /* a darker red once eaten */' : `.gk-bin-eat:not(.gk-btn--danger).gk-is-eaten { color: var(--gk-bad); }   /* the ${c.variant} button turns red once eaten */`}`),
          ];
        },
      },
      {
        title: 'File list',
        desc: 'A real use: the bin eats the word, then the row folds away. With “Ask first”, the first press asks “Sure?”.',
        stage: { height: 320 },
        controls: [
          { type: 'switch', key: 'ask', label: 'Ask first', value: true },
          { type: 'switch', key: 'fold', label: 'Remove the row', value: true },
          { type: 'button', key: 'again', label: 'Bring files back', icon: 'refresh', run: (stage) => stage.dispatchEvent(new Event('mo-refill')) },
        ],
        html: () => `<div class="mo-docs">${MO_FILES.map(([n, s, ic]) => `<div class="mo-doc"><span class="mo-doc__ic">${icon(ic)}</span><span class="mo-doc__text"><b>${n}</b><small>${s}</small></span>${C.btn('Delete', { variant: 'ghost', size: 'sm', icon: 'trash' })}</div>`).join('')}</div>`,
        mount: (stage, c) => {
          const list = stage.querySelector('.mo-docs');
          const refill = () => { list.innerHTML = MO_FILES.map(([n, s, ic]) => `<div class="mo-doc"><span class="mo-doc__ic">${icon(ic)}</span><span class="mo-doc__text"><b>${n}</b><small>${s}</small></span>${C.btn('Delete', { variant: 'ghost', size: 'sm', icon: 'trash' })}</div>`).join(''); M.slide(list.children, { y: 8 }); };
          stage.addEventListener('mo-refill', refill);
          list.addEventListener('click', (e) => {
            const b = e.target.closest('.gk-btn'); if (!b || b.__eating) return;
            const row = b.closest('.mo-doc'), label = b.querySelector(':scope > span');
            if (c.ask && !b.__sure) {
              b.__sure = true; M.pop(b); label.textContent = 'Sure?'; b.classList.add('gk-btn--danger');
              b.__t = setTimeout(() => { b.__sure = false; label.textContent = 'Delete'; b.classList.remove('gk-btn--danger'); }, 2500);
              return;
            }
            clearTimeout(b.__t); label.textContent = 'Delete'; b.classList.add('gk-btn--danger');
            M.binEat(b, { back: c.fold ? 0 : 2, onDone: () => {
              if (!c.fold) { setTimeout(() => b.classList.remove('gk-btn--danger'), 2400); return; }
              M.g.timeline({ delay: 0.35, onComplete: () => { row.remove(); if (!list.children.length) list.innerHTML = '<p class="mo-hint">All clean. Press “Bring files back”.</p>'; } })
                .to(row, { opacity: 0, x: 30, duration: 0.3, ease: 'power2.in' })
                .to(row, { height: 0, paddingTop: 0, paddingBottom: 0, marginTop: 0, marginBottom: 0, duration: 0.3, ease: 'power2.inOut' });
            } });
          });
          return () => stage.removeEventListener('mo-refill', refill);
        },
        code: (c) => [
          JS(`import { binEat${c.fold ? ', g' : ''} } from '@gecko-ui-kit/motion'

list.addEventListener('click', (e) => {
  const del = e.target.closest('.gk-btn')
  if (!del) return
  const label = del.querySelector('span')
${c.ask ? `
  // first press asks, second press deletes
  if (!del.dataset.sure) {
    del.dataset.sure = '1'; label.textContent = 'Sure?'
    setTimeout(() => { delete del.dataset.sure; label.textContent = 'Delete' }, 2500)
    return
  }
` : ''}
  binEat(del, { ${c.fold ? `back: 0, onDone: () => {
    // then the row slides out and folds away
    const row = del.closest('.file')
    g.timeline({ delay: 0.35, onComplete: () => row.remove() })
      .to(row, { opacity: 0, x: 30, duration: 0.3 })
      .to(row, { height: 0, paddingTop: 0, paddingBottom: 0, duration: 0.3 })
  } ` : 'back: 2 '}})
  deleteFile(del.closest('.file').dataset.id)   // your own code
})`),
          HTML(`<div class="files">
  <div class="file" data-id="1">
    <span class="file__icon"><svg>…</svg></span>
    <span><b>Menu photos.zip</b><small>24 MB</small></span>
    <button type="button" class="gk-btn gk-btn--ghost gk-btn--sm"><svg>…</svg><span>Delete</span></button>
  </div>
  …
</div>`),
        ],
      },
    ],
    api: [
      ['binEat(button, options)', 'Plays the story and returns the GSAP timeline. The button needs a <code>&lt;span&gt;</code> label; its icon is swapped for a bin with a lid.'],
      ['order', "<code>'first'</code>: the letter next to the bin jumps first. <code>'last'</code>: the far end goes first."],
      ['done · chew · back', 'The text that rises in afterwards, whether the bin chews, and seconds before the word comes back (<code>0</code> = stay).'],
      ['onDone(button)', 'Runs when the new label is in — remove the row, show an undo toast…'],
      ['binEat.reset(button)', 'Brings the word back. Called for you after <code>back</code> seconds.'],
      ['binIcon', 'The two-part bin SVG as a string, if you want it in your own markup.'],
    ],
    notes: '<p>While it plays, the button gets <code>aria-disabled</code>, and the label keeps the full word for screen readers. With reduced motion the label simply changes.</p>',
  },

  /* ======================================================================= download */
  download: {
    title: 'Download button',
    lead: 'The button’s own outline is the progress bar: a line grows round the edge from the top centre while the label counts up and the arrow bobs. When it finishes the button fills, the arrow drops into the tray and a tick draws itself.',
    examples: [
      {
        title: 'Download with progress',
        desc: 'Press Download. Turn on “Size unknown” to see the segment chase round the edge first, or “Fail at 60%” to see the error.',
        stage: { height: 220 },
        controls: [
          { type: 'range', key: 'secs', label: 'Download takes', min: 1, max: 8, step: 0.5, value: 3, unit: ' s' },
          { type: 'switch', key: 'unknown', label: 'Size unknown at first', value: false },
          { type: 'switch', key: 'fail', label: 'Fail at 60%', value: false },
          { type: 'text', key: 'done', label: 'Done text', value: 'Done' },
          { type: 'range', key: 'back', label: 'Comes back after', min: 0, max: 5, step: 0.5, value: 2.5, unit: ' s' },
          { type: 'seg', key: 'variant', label: 'Button', options: [['primary', 'Brand'], ['plain', 'Plain']], value: 'primary' },
          { type: 'switch', key: 'rm', label: 'Reduced motion', value: false },
          { type: 'button', key: 'go', label: 'Start', icon: 'download', primary: true, run: (stage) => stage.querySelector('.mo-dl .gk-btn')?.click() },
          { type: 'button', key: 'reset', label: 'Reset', icon: 'refresh', run: (stage) => { stage.__stop?.(); stage.querySelector('.mo-dl .gk-btn')?.__edge?.reset(); } },
        ],
        html: (c) => `<div class="mo-dl">${C.btn('Download', { variant: c.variant === 'plain' ? '' : 'primary', icon: 'download', cls: 'mo-dl__btn' })}<small class="mo-hint">report-2026.pdf · 4.8 MB</small></div>`,
        mount: (stage, c) => {
          const b = stage.querySelector('.mo-dl .gk-btn');
          const dl = M.edgeProgress(b, { done: c.done, back: c.back });
          b.addEventListener('click', () => {
            if (dl.state === 'loading' || dl.state === 'done') return;
            stage.__stop?.();
            scopedRM(c.rm, () => { stage.__stop = fakeDownload(dl, { secs: c.secs, unknown: c.unknown, failAt: c.fail ? 0.6 : 0, rm: c.rm }); });
          });
          return () => { stage.__stop?.(); stage.__stop = null; };
        },
        code: (c) => {
          const opts = [c.done !== 'Done' ? `done: ${q(c.done)}` : '', +c.back ? `back: ${c.back}` : ''].filter(Boolean);
          return [
            JS(`import { btn } from '@gecko-ui-kit/components'
import { edgeProgress${c.rm ? ', reduceMotion' : ''} } from '@gecko-ui-kit/motion'
${c.rm ? `
reduceMotion(true)   // the outline and label just jump to each value
` : ''}
box.innerHTML = btn('Download', { ${c.variant === 'plain' ? '' : "variant: 'primary', "}icon: 'download' })
const dl = edgeProgress(box.querySelector('.gk-btn')${opts.length ? `, { ${opts.join(', ')} }` : ''})${+c.back ? '' : '   // back: 0 → stays "' + c.done + '" until dl.reset()'}

box.querySelector('.gk-btn').addEventListener('click', async () => {${c.unknown ? `
  dl.set(null)                       // size not known yet: a segment chases round the edge` : ''}
  const res = await fetch('/files/report-2026.pdf')
  const total = +res.headers.get('content-length')
  const reader = res.body.getReader()
  let got = 0
  try {
    for (;;) {
      const { done, value } = await reader.read()
      if (done) break
      got += value.length
      dl.set(got / total)            // the outline grows, the label shows the percent
    }
    dl.done()                        // glow, fill, arrow into the tray, tick
  } catch {
    dl.fail(${c.fail ? "'Try again'" : ''})${c.fail ? '                 // red outline + shake (the demo fails at 60%)' : '                   // red outline + shake'}
  }
})
// the demo fakes the download: it takes about ${c.secs} s`),
            HTML(`<!-- any button with a <span> label; the icon becomes an arrow-and-tray -->
<button type="button" class="gk-btn${c.variant === 'plain' ? '' : ' gk-btn--primary'}"><svg>…download icon…</svg><span>Download</span></button>`),
            CSS(`/* edgeProgress() uses .gk-edge, .gk-edge__ring, .gk-edge__line, .gk-is-done and .gk-is-failed from @gecko-ui-kit/motion/motion.css */
${c.variant === 'plain' ? '.gk-edge__line { stroke: var(--gk-accent); }   /* the growing line on a plain button */' : '.gk-btn--primary.gk-edge .gk-edge__line { stroke: #fff; }   /* white line on the brand button */'}
.gk-edge.gk-is-done { background: var(--gk-good); }`),
          ];
        },
      },
      {
        title: 'Several files',
        desc: 'Each button keeps its own progress. The label can say anything — here, megabytes instead of a percent.',
        stage: { height: 300 },
        controls: [
          { type: 'seg', key: 'label', label: 'Label shows', options: [['percent', 'Percent'], ['size', 'Megabytes']], value: 'size' },
          { type: 'range', key: 'width', label: 'Outline thickness', min: 1.5, max: 4, step: 0.5, value: 2.5, unit: ' px' },
          { type: 'button', key: 'all', label: 'Download all', icon: 'download', primary: true, run: (stage) => stage.querySelectorAll('.mo-dlrow .gk-btn').forEach((b, i) => setTimeout(() => b.click(), i * 250)) },
        ],
        html: () => `<div class="mo-dlrows">${MO_DL.map(([n, mb, ic]) => `<div class="mo-dlrow"><span class="mo-doc__ic">${icon(ic)}</span><span class="mo-doc__text"><b>${n}</b><small>${mb} MB</small></span>${C.btn('Get', { size: 'sm', icon: 'download' })}</div>`).join('')}</div>`,
        mount: (stage, c) => {
          const stops = [];
          stage.querySelectorAll('.mo-dlrow').forEach((row, i) => {
            const b = row.querySelector('.gk-btn'), mb = MO_DL[i][1];
            const label = c.label === 'size' ? (p) => `${(p * mb).toFixed(1)} / ${mb}` : undefined;
            const dl = M.edgeProgress(b, { width: c.width, back: 3, done: 'Saved', ...(label ? { label } : {}) });
            b.addEventListener('click', () => { if (dl.state === 'idle' || dl.state === 'failed') stops.push(fakeDownload(dl, { secs: 1.5 + mb / 3 })); });
          });
          return () => stops.forEach((f) => f());
        },
        code: (c) => [
          JS(`import { edgeProgress } from '@gecko-ui-kit/motion'

document.querySelectorAll('.file .gk-btn').forEach((button) => {
  const mb = +button.dataset.mb
  const dl = edgeProgress(button, {
    width: ${c.width},${+c.width === 2.5 ? '                       // outline thickness (default 2.5)' : '                         // outline thickness in px'}${c.label === 'size' ? `
    label: (p) => (p * mb).toFixed(1) + ' / ' + mb,   // "1.2 / 4.8" instead of "25%"` : `
    // label: (p) => …  — leave it out for "25%"`}
    done: 'Saved', back: 3,
  })
  button.addEventListener('click', () => download(button.dataset.url, (p) => dl.set(p)).then(() => dl.done(), () => dl.fail()))
})`),
          HTML(`<div class="file">
  <span><b>Menu photos.zip</b><small>24 MB</small></span>
  <button type="button" class="gk-btn gk-btn--sm" data-mb="24" data-url="/files/menu-photos.zip"><svg>…</svg><span>Get</span></button>
</div>`),
        ],
      },
    ],
    api: [
      ['const dl = edgeProgress(button, options)', 'Sets the button up and returns a controller. Options: <code>label(p)</code> (default “25%”), <code>wait</code> (text while the size is unknown), <code>done</code>, <code>fail</code>, <code>back</code> (seconds before it resets, 0 = stay), <code>width</code> (outline thickness).'],
      ['dl.set(p)', 'Grow the outline to <code>p</code> (0–1); the label counts with it. <code>dl.set(null)</code>: size unknown, a short segment chases round the edge.'],
      ['dl.done(text?)', 'The outline closes and glows, the button turns green, the arrow drops into the tray and a tick draws itself.'],
      ['dl.fail(text?)', 'Red outline and a shake; the label asks to try again. Calling <code>dl.set()</code> again starts over.'],
      ['dl.reset() · dl.state · dl.progress', 'Back to the start; read <code>idle loading done failed</code> and the current 0–1 value.'],
      ['downloadIcon', 'The arrow-and-tray SVG (with its hidden tick) as a string.'],
    ],
    notes: '<p>While it loads the button has <code>aria-busy</code>, and a hidden status line reads out every 10% and the result. The button keeps its width so the outline always fits. With reduced motion, the outline and label just jump to each value.</p>',
  },
  search: {
    title: 'Expanding search',
    lead: 'A round magnifier that opens into a search field: it stretches out with a little overshoot, the magnifier swings like it is looking around, the hint types itself in and a close × draws itself.',
    examples: [
      {
        title: 'Search in a top bar',
        desc: 'Click the magnifier, type, press Enter. Escape clears the text, then closes; click away from an empty field and it closes on its own.',
        stage: { height: 200 },
        controls: [
          { type: 'range', key: 'width', label: 'Open width', min: 180, max: 360, step: 10, value: 260, unit: ' px' },
          { type: 'text', key: 'ph', label: 'Hint text', value: 'Search recipes…' },
          { type: 'switch', key: 'typing', label: 'Type the hint in', value: true },
          { type: 'switch', key: 'auto', label: 'Close when you click away', value: true },
          { type: 'seg', key: 'look', label: 'Look when closed', options: [['outline', 'Outline'], ['quiet', 'Quiet']], value: 'outline' },
          { type: 'seg', key: 'size', label: 'Size', options: [['md', 'Normal'], ['sm', 'Small']], value: 'md' },
          { type: 'switch', key: 'key', label: 'Open with the / key', value: true },
          { type: 'switch', key: 'rm', label: 'Reduced motion', value: false },
          { type: 'button', key: 'open', label: 'Open', icon: 'search', primary: true, run: (stage, c) => scopedRM(c.rm, () => stage.querySelector('.gk-xs')?.__xs?.open()) },
          { type: 'button', key: 'close', label: 'Close', icon: 'minus', run: (stage, c) => scopedRM(c.rm, () => stage.querySelector('.gk-xs')?.__xs?.close()) },
        ],
        html: (c) => `<div class="mo-xsbar"><span class="mo-xsbar__brand">${icon('coffee')}<b>Kitchen</b></span><span class="mo-xsbar__sp"></span>${M.searchField({ placeholder: c.ph, look: c.look, size: c.size })}<button type="button" class="gk-iconbtn gk-iconbtn--sm" aria-label="Notifications">${icon('bell')}</button></div><p class="mo-hint mo-xsout">Click the magnifier${c.key ? ' or press <kbd>/</kbd>' : ''}, then press Enter.</p>`,
        mount: (stage, c) => {
          const out = stage.querySelector('.mo-xsout');
          // the Reduced motion switch: hold motion off just while this demo handles an event
          const hold = () => { if (c.rm) { M.reduceMotion(true); setTimeout(() => M.reduceMotion(null)); } };
          const evs = ['pointerdown', 'click', 'keydown', 'focusout', 'submit'];
          evs.forEach((t) => stage.addEventListener(t, hold, true)); document.addEventListener('keydown', hold, true);
          const s = M.expandSearch(stage.querySelector('.gk-xs'), {
            width: c.width, typing: c.typing, autoClose: c.auto, key: c.key ? '/' : '',
            onSearch: (text) => { out.innerHTML = `You searched for <b>${esc(text)}</b>`; M.pop(out); },
            onClose: () => { out.textContent = 'Closed. Click the magnifier to open it again.'; },
          });
          return () => { s.destroy(); evs.forEach((t) => stage.removeEventListener(t, hold, true)); document.removeEventListener('keydown', hold, true); };
        },
        code: (c) => {
          const field = [`placeholder: ${q(c.ph)}`, c.look === 'quiet' ? "look: 'quiet'" : '', c.size === 'sm' ? "size: 'sm'" : ''].filter(Boolean).join(', ');
          const opts = [`width: ${c.width}`, c.typing ? '' : 'typing: false', c.auto ? '' : 'autoClose: false', c.key ? "key: '/'" : ''].filter(Boolean);
          return [
            JS(`import { expandSearch, searchField${c.rm ? ', reduceMotion' : ''} } from '@gecko-ui-kit/motion'
${c.rm ? `
reduceMotion(true)   // it just appears open or closed, no stretching
` : ''}
bar.querySelector('.slot').outerHTML = searchField({ ${field} })

const search = expandSearch(bar.querySelector('.gk-xs'), {
  ${opts.join(', ')},
  onSearch: (text) => showResults(text),   // Enter, or the magnifier while open
  onInput: (text) => suggest(text),        // every keystroke
})
${c.key ? '\n// press / anywhere on the page to open it (not while typing in another field)' : ''}
// search.open() · search.close() · search.clear() · search.isOpen`),
            HTML(`<!-- what searchField() writes -->
<form class="gk-xs${c.look === 'quiet' ? ' gk-xs--quiet' : ''}${c.size === 'sm' ? ' gk-xs--sm' : ''}" role="search">
  <button type="button" class="gk-xs__btn" aria-label="Search" aria-expanded="false"><svg>…magnifier…</svg></button>
  <input class="gk-xs__input" type="search" name="q" aria-label="Search" placeholder="${esc(c.ph)}">
  <button type="button" class="gk-xs__close" aria-label="Close search"><svg>…×…</svg></button>
</form>`),
            CSS(`/* expandSearch() uses .gk-xs, .gk-xs__btn, .gk-xs__input, .gk-xs__close and .gk-is-open from @gecko-ui-kit/motion/motion.css */
.gk-xs { --gk-xs-h: ${c.size === 'sm' ? 36 : 44}px; }   /* height of the round button${c.size === 'sm' ? ' (xs--sm)' : ''} */
${c.look === 'quiet' ? '.gk-xs--quiet:not(.gk-is-open) { background: transparent; border-color: transparent; }   /* just the icon until it opens */' : '.gk-xs.gk-is-open:focus-within { border-color: var(--gk-accent); }   /* the open field gets the accent ring */'}`),
          ];
        },
      },
      {
        title: 'Filter a list',
        desc: 'A real use: the list filters as you type and rows fold away. Press × to clear and close.',
        stage: { height: 420 },
        controls: [
          { type: 'switch', key: 'mark', label: 'Highlight matches', value: true },
          { type: 'switch', key: 'count', label: 'Show how many match', value: true },
        ],
        html: (c) => `<div class="mo-xscard"><div class="mo-xscard__head"><b>Today’s menu</b>${c.count ? `<small class="mo-xscount">${MO_MENU.length} dishes</small>` : ''}<span class="mo-xsbar__sp"></span>${M.searchField({ placeholder: 'Find a dish…', size: 'sm', look: 'quiet' })}</div><ul class="mo-xslist">${MO_MENU.map(([n, p]) => `<li class="mo-xsrow" data-name="${esc(n)}"><div class="mo-xsrow__in"><b>${esc(n)}</b><span>฿${p}</span></div></li>`).join('')}</ul><p class="mo-hint mo-xsempty" hidden>No dish matches.</p></div>`,
        mount: (stage, c) => {
          const rows = [...stage.querySelectorAll('.mo-xsrow')], empty = stage.querySelector('.mo-xsempty'), count = stage.querySelector('.mo-xscount');
          const mark = (name, s) => { const i = name.toLowerCase().indexOf(s); return i < 0 || !c.mark ? esc(name) : `${esc(name.slice(0, i))}<mark>${esc(name.slice(i, i + s.length))}</mark>${esc(name.slice(i + s.length))}`; };
          const apply = (v) => {
            const s = v.trim().toLowerCase();
            rows.forEach((r) => {
              const name = r.dataset.name, show = !s || name.toLowerCase().includes(s);
              r.querySelector('b').innerHTML = mark(name, s);
              if (show === !r.__out) return;
              r.__out = !show; M.g.killTweensOf(r);
              if (show) { r.hidden = false; M.g.fromTo(r, { height: 0, opacity: 0 }, { height: 'auto', opacity: 1, duration: M.D(0.3), ease: 'power2.out', clearProps: 'height,opacity' }); }
              else M.g.to(r, { height: 0, opacity: 0, duration: M.D(0.25), ease: 'power2.in', onComplete: () => { r.hidden = true; } });
            });
            const n = rows.filter((r) => !r.__out).length;
            if (count) count.textContent = s ? `${n} of ${rows.length}` : `${rows.length} dishes`;
            empty.hidden = n > 0;
          };
          const s = M.expandSearch(stage.querySelector('.gk-xs'), { width: 220, onInput: apply });
          return () => s.destroy();
        },
        code: (c) => [
          JS(`import { expandSearch, g, D } from '@gecko-ui-kit/motion'

const rows = [...menu.querySelectorAll('li')]
${c.mark ? `const mark = (name, s) => {   // wrap the matching part in <mark>
  const i = name.toLowerCase().indexOf(s)
  return i < 0 ? name : name.slice(0, i) + '<mark>' + name.slice(i, i + s.length) + '</mark>' + name.slice(i + s.length)
}
` : ''}
expandSearch(menu.querySelector('.gk-xs'), {
  width: 220,
  onInput: (text) => {
    const s = text.trim().toLowerCase()
    rows.forEach((row) => {
      const show = !s || row.dataset.name.toLowerCase().includes(s)${c.mark ? `
      row.querySelector('b').innerHTML = mark(row.dataset.name, s)` : ''}
      if (show === !row.hidden) return
      if (show) { row.hidden = false; g.fromTo(row, { height: 0, opacity: 0 }, { height: 'auto', opacity: 1, duration: D(0.3) }) }
      else g.to(row, { height: 0, opacity: 0, duration: D(0.25), onComplete: () => { row.hidden = true } })
    })${c.count ? `
    const n = rows.filter((r) => !r.hidden).length
    count.textContent = s ? n + ' of ' + rows.length : rows.length + ' dishes'` : ''}
  },
})`),
          HTML(`<div class="gk-menu">
  <header><b>Today’s menu</b>${c.count ? '<small class="count">8 dishes</small>' : ''}
    <!-- searchField({ placeholder: 'Find a dish…', size: 'sm', look: 'quiet' }) -->
  </header>
  <ul>
    <li data-name="Green curry"><b>Green curry</b><span>฿120</span></li>
    …
  </ul>
</div>`),
          CSS(`.gk-menu li { overflow: hidden; }   /* so a row can fold to height 0 */${c.mark ? '\n.menu mark { background: var(--gk-accent-soft); color: var(--gk-accent); border-radius: 4px; }' : ''}`),
        ],
      },
    ],
    api: [
      ['searchField(options)', 'The markup as a string. Options: <code>placeholder</code>, <code>label</code> (read out by screen readers), <code>name</code> (default “q”), <code>look</code> (<code>outline</code> or <code>quiet</code>), <code>size</code> (<code>md</code> or <code>sm</code>).'],
      ['const s = expandSearch(el, options)', 'Wire it up and return a controller. <code>el</code> is the <code>.gk-xs</code> form, or any box (one is built inside). Options: <code>width</code> (px or any CSS width), <code>placeholder</code>, <code>typing</code>, <code>autoClose</code>, <code>key</code> (e.g. <code>\'/\'</code>), <code>onOpen</code>, <code>onClose</code>, <code>onInput(text)</code>, <code>onSearch(text)</code>.'],
      ['s.open() · s.close() · s.toggle()', 'Play the opening or closing. <code>open()</code> puts the cursor in the field straight away, so phones show the keyboard.'],
      ['s.clear() · s.isOpen · s.input · s.destroy()', 'Empty the field, read whether it is open, reach the &lt;input&gt;, or remove every listener.'],
    ],
    notes: '<p>It is a real <code>&lt;form role="search"&gt;</code>, so Enter submits and the phone keyboard shows a Search key. The magnifier button says whether the field is open (<code>aria-expanded</code>); while closed the field cannot be reached with Tab. Escape clears the text first, then closes, and focus goes back to the magnifier. With reduced motion it just appears open or closed.</p>',
  },
  hold: {
    title: 'Hold to confirm',
    lead: 'For actions that should not happen by accident. <b>Press and hold</b>: colour floods the button from the left (the label turns white where it has passed), the button sinks in and the icon trembles harder as it nears the end. Let go early and the colour drains away with a small shake and a reminder. Hold to the end and it bursts, and the icon turns into a tick.',
    examples: [
      {
        title: 'Hold to confirm',
        desc: 'Press and hold the button (or focus it and hold Space). Let go early to see it drain and remind you.',
        stage: { height: 240 },
        controls: [
          { type: 'range', key: 'dur', label: 'Hold for', min: 0.5, max: 3, step: 0.1, value: 1.2, unit: ' s' },
          { type: 'seg', key: 'look', label: 'Look', options: [['fill', 'Colour fills it'], ['ring', 'Ring round it']], value: 'fill' },
          { type: 'seg', key: 'tone', label: 'Colour', options: [['bad', 'Red'], ['accent', 'Brand'], ['good', 'Green']], value: 'bad' },
          { type: 'text', key: 'hint', label: 'Reminder', value: 'Hold to delete' },
          { type: 'text', key: 'done', label: 'Done text', value: 'Deleted' },
          { type: 'range', key: 'back', label: 'Comes back after', min: 0, max: 5, step: 0.5, value: 2.5, unit: ' s' },
          { type: 'switch', key: 'rm', label: 'Reduced motion', value: false },
          { type: 'button', key: 'reset', label: 'Reset', icon: 'refresh', run: (stage) => stage.querySelector('.gk-hold')?.__hold?.reset() },
        ],
        html: (c) => `<div class="mo-hold">${c.look === 'ring' ? C.iconBtn('trash', 'Delete', { cls: 'mo-hold__round' }) : C.btn('Delete account', { icon: 'trash', cls: 'mo-hold__btn' })}<small class="mo-hint" aria-live="polite">Press and hold</small></div>`,
        mount: (stage, c) => {
          const b = stage.querySelector('.mo-hold > button'), out = stage.querySelector('.mo-hold .mo-hint');
          M.reduceMotion(c.rm ? true : null);
          const h = M.holdConfirm(b, {
            duration: c.dur, look: c.look, tone: c.tone, hint: c.hint, done: c.done, back: c.back,
            onConfirm: () => { out.textContent = 'Confirmed'; },
            onCancel: (btn, api, p) => { out.textContent = `Let go at ${Math.round(p * 100)}%`; },
          });
          return () => { h.destroy(); M.reduceMotion(null); };
        },
        code: (c) => {
          const opts = [+c.dur !== 1.2 ? `duration: ${c.dur}` : '', c.look === 'ring' ? "look: 'ring'" : '', c.tone !== 'bad' ? `tone: '${c.tone}'` : '',
            c.hint !== 'Hold to confirm' ? `hint: ${q(c.hint)}` : '', c.done !== 'Done' ? `done: ${q(c.done)}` : '', +c.back ? `back: ${c.back}` : ''].filter(Boolean);
          return [
            JS(`import { ${c.look === 'ring' ? 'iconBtn' : 'btn'} } from '@gecko-ui-kit/components'
import { holdConfirm${c.rm ? ', reduceMotion' : ''} } from '@gecko-ui-kit/motion'
${c.rm ? `
reduceMotion(true)   // the colour still fills (it shows how long to hold), but nothing shakes or bursts
` : ''}
box.innerHTML = ${c.look === 'ring' ? "iconBtn('trash', 'Delete')" : "btn('Delete account', { icon: 'trash' })"}
holdConfirm(box.querySelector('button'), {
  ${opts.length ? opts.join(', ') + ',\n  ' : ''}onConfirm: () => api.deleteAccount(),       // use this instead of a click listener
  onCancel: (button, h, progress) => {},        // let go early (progress 0–1)
})${+c.back ? '' : `

// back: 0 → stays "${c.done}"; call h.reset() to bring the button back`}`),
            HTML(c.look === 'ring' ? `<!-- a round icon button: the circle fills round it -->
<button type="button" class="gk-iconbtn" aria-label="Delete"><svg>…trash…</svg></button>` : `<!-- any button with an icon and a <span> label -->
<button type="button" class="gk-btn"><svg>…trash…</svg><span>Delete account</span></button>`),
            CSS(`/* holdConfirm() uses .gk-hold, .gk-hold__fill, .gk-hold__ring and .gk-is-done from @gecko-ui-kit/motion/motion.css.
   The colour comes from --gk-hold-c (set by tone); your own: */
.gk-hold--${c.tone} { --gk-hold-c: ${c.tone === 'bad' ? '#e0464c' : c.tone === 'good' ? '#16a36a' : '#5b4cf0'}; }${c.look === 'ring' ? `
.gk-iconbtn.gk-hold { width: 64px; height: 64px; border-radius: 50%; }` : ''}`),
          ];
        },
      },
      {
        title: 'Settings list',
        desc: 'Each risky action needs a hold; each one has its own colour and words. Buttons come back after a moment.',
        stage: { height: 300 },
        controls: [
          { type: 'seg', key: 'lang', label: 'Language', options: [['en', 'English'], ['th', 'ไทย']], value: 'en' },
          { type: 'range', key: 'dur', label: 'Hold for', min: 0.6, max: 2.5, step: 0.1, value: 1, unit: ' s' },
        ],
        html: (c) => {
          const T = HOLD_T[c.lang];
          return `<div class="gk-card gk-card--flush mo-hold-list">${T.rows.map(([title, sub, label, ic]) => `<div class="mo-hold-row"><div><b>${esc(title)}</b><small>${esc(sub)}</small></div>${C.btn(label, { icon: { archive: 'box', signout: 'lock', delete: 'trash' }[ic], size: 'sm' })}</div>`).join('')}</div>`;
        },
        mount: (stage, c) => {
          const T = HOLD_T[c.lang];
          const hs = [...stage.querySelectorAll('.mo-hold-row .gk-btn')].map((b, i) => M.holdConfirm(b, { duration: c.dur, tone: T.rows[i][4], hint: T.hint, done: T.rows[i][5], back: 2.5 }));
          return () => hs.forEach((h) => h.destroy());
        },
        code: (c) => {
          const T = HOLD_T[c.lang];
          return [
            JS(`import { holdConfirm } from '@gecko-ui-kit/motion'

const rows = [${T.rows.map((r) => `\n  ['#${r[3]}', '${r[4]}', ${q(r[5])}]`).join(',')},
]
rows.forEach(([selector, tone, done]) => holdConfirm(document.querySelector(selector), {
  tone, done, back: 2.5,${+c.dur !== 1 ? ` duration: ${c.dur},` : ' duration: 1,'}
  hint: ${q(T.hint)},
  onConfirm: (button) => run(button.id),
}))`),
            HTML(`<div class="gk-row"><div><b>${esc(T.rows[0][0])}</b><small>${esc(T.rows[0][1])}</small></div>
  <button type="button" id="${T.rows[0][3]}" class="gk-btn gk-btn--sm"><svg>…</svg><span>${esc(T.rows[0][2])}</span></button>
</div>
<!-- … -->`),
            CSS('/* the buttons keep their own look until held; the colour floods in from --gk-hold-c */'),
          ];
        },
      },
    ],
    api: [
      ['holdConfirm(button, options)', 'Wire a button. It needs an icon and/or a <code>&lt;span&gt;</code> label (a round icon button works with <code>look: \'ring\'</code>). Returns a controller.'],
      ['duration · look · tone', 'Seconds to hold (1.2). <code>fill</code> floods the button with colour, <code>ring</code> fills a circle round it. Tones: bad · accent · good · warn.'],
      ['hint · done · back', 'The reminder after letting go early, the label afterwards, and seconds before it resets (<code>0</code> = stays).'],
      ['onConfirm(button, h) · onCancel(button, h, progress)', 'Use <code>onConfirm</code> instead of a click listener: a normal click does nothing on its own.'],
      ['h.confirm() · h.reset() · h.progress · h.state · h.destroy()', 'Finish or reset from code, read how far it got, or remove it.'],
    ],
    notes: '<p>Holding Space or Enter works the same as holding the pointer, and sliding a finger off the button lets go. The reminder and the done text are read out by screen readers, and the button title explains it needs a hold. Phones that can buzz give a tiny tap at the start and a double tap at the end. With reduced motion the colour still fills (it shows how long to hold), but nothing shakes, trembles or bursts.</p>',
  },
  liquid: {
    title: 'Liquid tab bar',
    lead: 'A phone tab bar where the bar and the bubble over the active tab are one liquid. Pick a tab and the bubble sinks into the bar, flows under the surface and rises at the new tab with a splash, or glides across stretching like a drop.',
    examples: [
      {
        title: 'Phone tab bar',
        desc: 'Tap the tabs (or use the arrow keys). Turn off “Melt shapes together” to see the plain shapes the liquid is made from.',
        stage: { height: 540 },
        controls: [
          { type: 'seg', key: 'mode', label: 'How it moves', options: [['dip', 'Dip & rise'], ['glide', 'Glide']], value: 'dip' },
          { type: 'switch', key: 'splash', label: 'Droplets splash', value: true },
          { type: 'range', key: 'n', label: 'Tabs', min: 3, max: 5, step: 1, value: 5 },
          { type: 'switch', key: 'labels', label: 'Show labels', value: true },
          { type: 'seg', key: 'skin', label: 'Bar', options: [['card', 'Card'], ['colour', 'Colour']], value: 'card' },
          { type: 'color', key: 'color', label: 'Accent', value: '#5b4cf0' },
          { type: 'switch', key: 'goo', label: 'Melt shapes together', value: true },
          { type: 'switch', key: 'rm', label: 'Reduced motion', value: false },
          { type: 'button', key: 'next', label: 'Next tab', icon: 'refresh', primary: true, run: (stage, c) => { const b = stage.querySelector('.gk-lq')?.__lq; if (b) scopedRM(c.rm, () => b.select((b.index + 1) % +c.n)); } },
        ],
        html: (c) => `<div class="mo-phone${c.skin === 'colour' ? ' mo-phone--colour' : ''}" style="${lqVars(c)}"><div class="mo-phone__screen">${lqScreen(0)}</div>${M.liquidBar(LQ_TABS.slice(0, +c.n).map(([label, ic]) => ({ label, icon: icon(ic) })), { label: 'Phone tabs', labels: c.labels, goo: c.goo })}</div>`,
        mount: (stage, c) => {
          const screen = stage.querySelector('.mo-phone__screen');
          let at = 0;
          const bar = M.liquidTabs(stage.querySelector('.gk-lq'), {
            mode: c.mode, splash: c.splash,
            onChange: (i) => {
              const dir = i > at ? 1 : -1; at = i;
              if (M.RM()) { screen.innerHTML = lqScreen(i); return; }
              M.g.timeline()
                .to(screen, { x: -18 * dir, opacity: 0, duration: 0.16, ease: 'power2.in' })
                .add(() => { screen.innerHTML = lqScreen(i); })
                .fromTo(screen, { x: 18 * dir, opacity: 0 }, { x: 0, opacity: 1, duration: 0.35, ease: 'power3.out', clearProps: 'transform,opacity' });
            },
          });
          // the Reduced motion switch: hold motion off just while the bar handles a tap or key
          const nav = stage.querySelector('.gk-lq');
          const hold = () => { if (c.rm) { M.reduceMotion(true); setTimeout(() => M.reduceMotion(null)); } };
          nav.addEventListener('click', hold, true); nav.addEventListener('keydown', hold, true);
          return () => bar.destroy();
        },
        code: (c) => {
          const bar = [c.labels ? '' : 'labels: false', c.goo ? '' : 'goo: false'].filter(Boolean);
          const opts = [c.mode === 'glide' ? "mode: 'glide'" : '', c.splash ? '' : 'splash: false'].filter(Boolean);
          const vars = [c.skin === 'colour' ? `--gk-lq-bg: ${c.color}; --gk-lq-ink: rgba(255, 255, 255, .72); --gk-lq-on: #fff; --gk-lq-on-ink: ${c.color}; --gk-lq-edge: transparent;` : c.color !== '#5b4cf0' ? `--gk-lq-on: ${c.color};` : ''].filter(Boolean);
          return [
            JS(`import { icon } from '@gecko-ui-kit/icons'
import { liquidBar, liquidTabs${c.rm ? ', reduceMotion' : ''} } from '@gecko-ui-kit/motion'
${c.rm ? `
reduceMotion(true)   // the bubble just jumps to the new tab
` : ''}
const tabs = [
${LQ_TABS.slice(0, +c.n).map(([l, ic]) => `  { label: '${l}', icon: icon('${ic}'), href: '#/${l.toLowerCase()}' },`).join('\n')}
]
phone.insertAdjacentHTML('beforeend', liquidBar(tabs, { active: 0${bar.length ? ', ' + bar.join(', ') : ''} }))

liquidTabs(phone.querySelector('.gk-lq'), {
  ${opts.length ? opts.join(', ') + ',\n  ' : ''}onChange: (index, tab) => showPage(index),
})`),
            HTML(`<!-- what liquidBar() writes -->
<nav class="gk-lq${c.labels ? '' : ' gk-lq--icons'}${c.goo ? '' : ' gk-lq--plain'}" aria-label="Phone tabs">
  <svg class="gk-lq__defs">…the goo filter…</svg>
  <span class="gk-lq__goo"><span class="gk-lq__body"></span><span class="gk-lq__drop"></span><span class="gk-lq__drop"></span><span class="gk-lq__bub"></span></span>
  <span class="gk-lq__dot"></span>
  <a class="gk-lq__tab gk-is-on" href="#/home" aria-current="page"><span class="gk-lq__ic"><svg>…</svg></span><span class="gk-lq__lb">Home</span></a>
  …
</nav>`),
            CSS(`/* liquidTabs() uses the .gk-lq classes from @gecko-ui-kit/motion/motion.css. Restyle it with these: */
.gk-lq {
  --gk-lq-h: 64px;      /* bar height */
  --gk-lq-bub: 56px;    /* bubble size */
  --gk-lq-lift: 22px;   /* how far the bubble sticks up */${vars.length ? `\n  ${vars[0].split('; ').join(';\n  ')}` : ''}
}`),
          ];
        },
      },
      {
        title: 'Floating, icons only',
        desc: 'The same bar with icons only, floating over the page. Change the bubble size and how far it sticks up.',
        stage: { height: 260 },
        controls: [
          { type: 'range', key: 'bub', label: 'Bubble size', min: 46, max: 66, step: 2, value: 54, unit: ' px' },
          { type: 'range', key: 'lift', label: 'Sticks up by', min: 10, max: 30, step: 2, value: 20, unit: ' px' },
          { type: 'seg', key: 'mode', label: 'How it moves', options: [['glide', 'Glide'], ['dip', 'Dip & rise']], value: 'glide' },
        ],
        html: (c) => `<div class="mo-lqfloat" style="--gk-lq-bub: ${c.bub}px; --gk-lq-dot: ${c.bub - 14}px; --gk-lq-lift: ${c.lift}px">${M.liquidBar(LQ_ICONS.map(([label, ic]) => ({ label, icon: icon(ic) })), { label: 'Quick tabs', labels: false, active: 1 })}</div>`,
        mount: (stage, c) => { const bar = M.liquidTabs(stage.querySelector('.gk-lq'), { mode: c.mode }); return () => bar.destroy(); },
        code: (c) => [
          JS(`import { liquidBar, liquidTabs } from '@gecko-ui-kit/motion'

box.innerHTML = liquidBar(tabs, { labels: false, active: 1 })   // labels stay for screen readers
liquidTabs(box.querySelector('.gk-lq')${c.mode === 'dip' ? '' : ", { mode: 'glide' }"})`),
          CSS(`.gk-lq {
  --gk-lq-bub: ${c.bub}px;
  --gk-lq-dot: ${c.bub - 14}px;   /* the coloured circle inside the bubble */
  --gk-lq-lift: ${c.lift}px;
}`),
        ],
      },
    ],
    api: [
      ['liquidBar(items, options)', 'The markup as a string. <code>items</code>: <code>[{ label, icon, href? }]</code> (an <code>href</code> makes a link, otherwise a button). Options: <code>active</code>, <code>label</code> (the nav’s name for screen readers), <code>labels</code> (false = icons only), <code>goo</code> (false = plain shapes).'],
      ['const bar = liquidTabs(el, options)', 'Wire it up. Options: <code>mode</code> (<code>dip</code> or <code>glide</code>), <code>splash</code> (droplets), <code>onChange(index, tab)</code>.'],
      ['bar.select(i, { animate })', 'Make tab <code>i</code> active from your own code, e.g. when the page changes some other way.'],
      ['bar.index · bar.place() · bar.destroy()', 'The active tab, put the bubble back in place without animation, remove the listeners.'],
      ['--gk-lq-h --gk-lq-bub --gk-lq-dot --gk-lq-lift --gk-lq-bg --gk-lq-ink --gk-lq-on --gk-lq-on-ink', 'CSS variables for the bar height, bubble size, coloured circle, how far it sticks up and the colours.'],
    ],
    notes: '<p>The liquid look is an SVG “goo” filter: the bar, the bubble and the droplets are blurred together and then sharpened again, so shapes that touch melt into one surface. The active tab has <code>aria-current="page"</code>, the arrow keys and Home/End move between tabs, and icon-only bars keep their labels for screen readers. With reduced motion the bubble just jumps.</p>',
  },
  odometer: {
    title: 'Odometer',
    lead: 'Numbers roll <b>digit by digit</b>, like the meter in a car: each digit is a little reel that spins to its new digit, the reels start one after the other from the right, and digits that stay the same don’t move. When the number gets longer or shorter the width glides; commas, currency signs and suffixes stay put.',
    examples: [
      {
        title: 'Pricing: monthly or yearly',
        desc: 'Switch the billing period and every price rolls to its new digits. Try Thai: ฿2,490 → ฿1,990 rolls three reels and leaves the comma alone.',
        stage: { height: 330 },
        controls: [
          { type: 'seg', key: 'lang', label: 'Language', options: [['en', 'English'], ['th', 'ไทย']], value: 'en' },
          { type: 'seg', key: 'direction', label: 'Direction', options: [['auto', 'Auto'], ['up', 'Always up'], ['down', 'Always down']], value: 'auto' },
          { type: 'range', key: 'duration', label: 'Roll duration', min: 0.3, max: 2, step: 0.1, value: 0.9, unit: ' s' },
          { type: 'range', key: 'stagger', label: 'Delay between digits', min: 0, max: 0.2, step: 0.01, value: 0.06, unit: ' s' },
          { type: 'switch', key: 'rm', label: 'Reduced motion', value: false },
          { type: 'button', key: 'flip', label: 'Switch period', icon: 'refresh', primary: true, run: (stage) => stage.querySelector('.cp-odometer-switch [aria-pressed="false"]')?.click() },
        ],
        html: (c) => {
          const T = ODO_T[c.lang];
          return `<div class="cp-odometer-pricing">
            <div class="cp-odometer-switch" role="group" aria-label="${esc(T.label)}">${C.seg('period', [['month', T.month], ['year', T.year + ' −20%']], 'month')}</div>
            <div class="cp-odometer-plans">${odoPlans(T)}</div>
          </div>`;
        },
        mount: (stage, c) => {
          const T = ODO_T[c.lang];
          M.reduceMotion(c.rm ? true : null);
          const prices = [...stage.querySelectorAll('[data-plan]')], notes = [...stage.querySelectorAll('[data-note]')];
          const show = (period, first) => {
            prices.forEach((el, i) => M.odometer(el, T.plans[i][period === 'month' ? 1 : 2], { format: odoMoney(T), locale: T.locale, duration: c.duration, stagger: c.stagger, direction: c.direction }));
            notes.forEach((n, i) => {
              const text = T.note(period, T.plans[i][2]);
              if (first || M.RM()) { n.textContent = text; return; }
              M.g.to(n, { opacity: 0, y: -4, duration: 0.15, onComplete: () => { n.textContent = text; M.g.fromTo(n, { opacity: 0, y: 4 }, { opacity: 1, y: 0, duration: 0.25 }); } });
            });
          };
          show('month', true);
          C.bindSeg(stage.querySelector('.cp-odometer-switch .gk-seg'), (name, period) => show(period));
          return () => { prices.forEach((el) => M.odometer.clear(el)); M.reduceMotion(null); };
        },
        code: (c) => {
          const T = ODO_T[c.lang];
          const opts = [`format: { style: 'currency', currency: '${T.currency}', minimumFractionDigits: 0, maximumFractionDigits: 0 }`, `locale: '${T.locale}'`,
            +c.duration !== 0.9 ? `duration: ${c.duration}` : '', +c.stagger !== 0.06 ? `stagger: ${c.stagger}` : '', c.direction !== 'auto' ? `direction: '${c.direction}'` : ''].filter(Boolean);
          return [
            JS(`import { odometer${c.rm ? ', reduceMotion' : ''} } from '@gecko-ui-kit/motion'
import { seg, bindSeg } from '@gecko-ui-kit/components'
${c.rm ? `
reduceMotion(true)   // prices change straight away, no rolling
` : ''}
const plans = [${T.plans.map(([name, m, y], i) => `\n  { el: document.querySelector('#plan-${i + 1}'), month: ${m}, year: ${y} },   // ${name}`).join('')}
]

function show(period) {
  plans.forEach((p) => odometer(p.el, p[period], {
    ${opts.join(',\n    ')},
  }))
}
show('month')            // the first call just draws the numbers

periodBox.innerHTML = seg('period', [['month', ${q(T.month)}], ['year', ${q(T.year + ' −20%')}]], 'month')
bindSeg(periodBox, (name, period) => show(period))   // ${c.direction === 'auto' ? 'cheaper → the digits roll down' : c.direction === 'up' ? 'the digits always roll up' : 'the digits always roll down'}`),
            HTML(`<section class="plan">
  <h3>${esc(T.plans[0][0])}</h3>
  <p class="price"><b id="plan-1"></b><small>${esc(T.per)}</small></p>
</section>
<!-- odometer() fills #plan-1 with
  <span class="gk-odo__sr">${esc(new Intl.NumberFormat(T.locale, odoMoney(T)).format(T.plans[0][1]))}</span>   ← what screen readers hear
  <span class="gk-odo__vis" aria-hidden="true">…one column per digit…</span> -->`),
            CSS(`/* .gk-odo, .gk-odo__col and .gk-odo__reel come from @gecko-ui-kit/motion/motion.css */
.price b { font-size: 44px; font-weight: 800; --gk-odo-lh: 1.1; }   /* row height of the reels */
.price small { color: var(--gk-muted); }`),
          ];
        },
      },
      {
        title: 'Numbers that change',
        desc: '<b>Randomise</b> rolls every number at once; <b>Big jump</b> multiplies revenue by ten, so a new column (and a comma) grows in on the left. Each card keeps the format from its first call.',
        stage: { height: 220 },
        controls: [
          { type: 'range', key: 'duration', label: 'Roll duration', min: 0.3, max: 2, step: 0.1, value: 0.9, unit: ' s' },
          { type: 'range', key: 'stagger', label: 'Delay between digits', min: 0, max: 0.2, step: 0.01, value: 0.06, unit: ' s' },
          { type: 'seg', key: 'direction', label: 'Direction', options: [['auto', 'Auto'], ['up', 'Always up'], ['down', 'Always down']], value: 'auto' },
          { type: 'switch', key: 'auto', label: 'Change by itself', value: false },
          { type: 'button', key: 'rand', label: 'Randomise', icon: 'refresh', primary: true, run: (stage, c) => odoKpis(stage, c) },
          { type: 'button', key: 'big', label: 'Big jump', icon: 'zap', run: (stage, c) => odoKpis(stage, c, true) },
        ],
        html: () => `<div class="mo-kpis">${ODO_KPIS.map((k) => C.kpi(k.label, '<span data-kpi></span>', '<span class="cp-odometer-delta">vs yesterday</span>')).join('')}</div>`,
        mount: (stage, c) => {
          const els = [...stage.querySelectorAll('[data-kpi]')];
          els.forEach((el, i) => M.odometer(el, ODO_KPIS[i].v, { format: ODO_KPIS[i].f || undefined, from: 0, duration: c.duration * 1.4, stagger: c.stagger, direction: c.direction }));
          let t = 0;
          if (c.auto) { const loop = () => { if (!stage.isConnected) return; odoKpis(stage, c); t = setTimeout(loop, 2600); }; t = setTimeout(loop, 2000); }
          return () => { clearTimeout(t); els.forEach((el) => M.odometer.clear(el)); };
        },
        code: (c) => {
          const extra = [+c.duration !== 0.9 ? `duration: ${c.duration}` : '', +c.stagger !== 0.06 ? `stagger: ${c.stagger}` : '', c.direction !== 'auto' ? `direction: '${c.direction}'` : ''].filter(Boolean).join(', ');
          return [
            JS(`import { odometer } from '@gecko-ui-kit/motion'
import { kpi } from '@gecko-ui-kit/components'

grid.innerHTML = kpi('Revenue today', '<span id="revenue"></span>') + kpi('Orders', '<span id="orders"></span>') + kpi('Conversion', '<span id="conv"></span>')

// first call: roll in from 0 and set the format once${extra ? ' (and the timing)' : ''}
odometer('#revenue', 48250, { format: ${ODO_KPIS[0].fmt}, from: 0${extra ? ', ' + extra : ''} })
odometer('#orders', 1284, { from: 0${extra ? ', ' + extra : ''} })                       // default: 1,284
odometer('#conv', 0.034, { format: ${ODO_KPIS[2].fmt}, from: 0${extra ? ', ' + extra : ''} })

// later: only the new value — the format and timing are remembered
function update(data) {
  odometer('#revenue', data.revenue)   // 48,250 → 51,900: only the reels that change spin
  odometer('#orders', data.orders)
  odometer('#conv', data.conversion)
}
${c.auto ? 'setInterval(async () => update(await getStats()), 2600)   // changes by itself' : "refreshButton.addEventListener('click', async () => update(await getStats()))"}`),
            HTML(`<div class="gk-kpi"><small>Revenue today</small><b><span id="revenue"></span></b></div>`),
          ];
        },
      },
    ],
    api: [
      ['odometer(el, value, options)', 'Roll <code>el</code> to <code>value</code> (a number, or a ready-made string). Returns the GSAP timeline. The first call draws the number straight away unless you pass <code>from</code>.'],
      ['format · locale', '<code>Intl.NumberFormat</code> options (currency, percent, decimals…) or your own <code>(v) =&gt; text</code>. Only the digits 0–9 roll; everything else stays put.'],
      ['duration · stagger · ease', 'Seconds one reel rolls (0.9), seconds between reels starting from the right (0.06), and the GSAP ease (<code>back.out(1.15)</code>, a small settle).'],
      ['direction', "<code>'auto'</code> rolls up when the number grows and down when it shrinks; <code>'up'</code> / <code>'down'</code> always one way (9 → 0 carries over, like a real meter)."],
      ['odometer.value(el) · odometer.clear(el)', 'The value it shows last, and back to plain text (the remembered options are forgotten).'],
    ],
    notes: '<p>Screen readers get the final text from a hidden copy (“$29”), never the columns, which are <code>aria-hidden</code>. Later calls remember <code>format</code>, <code>locale</code> and the timing from earlier ones. A new call while one is rolling finishes the old roll at once and starts from there. Row height comes from <code>--gk-odo-lh</code> (default 1.15). With reduced motion the new number simply appears.</p>',
  },
  confetti: {
    title: 'Confetti',
    lead: 'A burst of paper shoots up from a button, slows in the air, then <b>flutters down over the page</b>: every piece spins, sways and turns over like real paper before it fades. It draws on one canvas laid over the page that ignores the mouse, and the canvas is removed as soon as the last piece lands.',
    examples: [
      {
        title: 'Celebrate button',
        desc: 'Press the button (press it a few times: the bursts share one canvas). Colours come from the theme, so they follow your brand and dark mode.',
        stage: { height: 260 },
        controls: [
          { type: 'range', key: 'count', label: 'Pieces', min: 20, max: 400, step: 10, value: 120 },
          { type: 'range', key: 'spread', label: 'Spread', min: 20, max: 360, step: 10, value: 100, unit: '°' },
          { type: 'range', key: 'gravity', label: 'Gravity', min: 0.3, max: 2, step: 0.1, value: 1, unit: '×' },
          { type: 'seg', key: 'shapes', label: 'Shapes', options: [['mix', 'Mixed'], ['paper', 'Paper'], ['dots', 'Dots'], ['stars', 'Stars']], value: 'mix' },
          { type: 'seg', key: 'colors', label: 'Colours', options: [['theme', 'Theme'], ['warm', 'Warm'], ['accent', 'Brand only']], value: 'theme' },
          { type: 'switch', key: 'rm', label: 'Reduced motion', value: false },
          { type: 'button', key: 'fire', label: 'Fire', icon: 'sparkle', primary: true, run: (stage) => stage.querySelector('.cp-confetti-btn')?.click() },
        ],
        html: () => `<div class="cp-confetti-hero">${C.btn('Celebrate', { variant: 'primary', icon: 'sparkle', cls: 'cp-confetti-btn' })}<p class="mo-hint" aria-live="polite"></p></div>`,
        mount: (stage, c) => {
          M.reduceMotion(c.rm ? true : null);
          const b = stage.querySelector('.cp-confetti-btn'), out = stage.querySelector('.mo-hint');
          b.addEventListener('click', async () => {
            M.pop(b.querySelector('svg'));
            out.textContent = M.RM() ? 'Reduced motion: a few sparkles at the button instead' : '';
            await M.confetti(b, { count: c.count, spread: c.spread, gravity: c.gravity, shapes: CF_SHAPES[c.shapes], colors: CF_COLORS[c.colors] });
            if (b.isConnected && !M.RM()) out.textContent = 'All landed — the canvas is gone.';
          });
          return () => { M.confetti.clear(); M.reduceMotion(null); };
        },
        code: (c) => {
          const opts = [+c.count !== 120 ? `count: ${c.count}` : '', +c.spread !== 100 ? `spread: ${c.spread}` : '', +c.gravity !== 1 ? `gravity: ${c.gravity}` : '',
            c.shapes !== 'mix' ? `shapes: [${CF_SHAPES[c.shapes].map((x) => `'${x}'`).join(', ')}]` : '', cfColorsCode(c.colors)].filter(Boolean);
          return [
            JS(`import { confetti, pop${c.rm ? ', reduceMotion' : ''} } from '@gecko-ui-kit/motion'
import { btn } from '@gecko-ui-kit/components'
${c.rm ? `
reduceMotion(true)   // nothing flies: a few soft sparkles twinkle at the button for half a second
` : ''}
box.innerHTML = btn('Celebrate', { variant: 'primary', icon: 'sparkle' })
const button = box.querySelector('.gk-btn')

button.addEventListener('click', () => {
  pop(button.querySelector('svg'))
  confetti(button${opts.length ? `, { ${opts.join(', ')} }` : ''})${opts.length ? '' : '   // 120 pieces, theme colours'}
})`),
            HTML(`<button type="button" class="gk-btn gk-btn--primary"><svg>…sparkle…</svg><span>Celebrate</span></button>
<!-- while pieces are in the air confetti() adds this to <body> (and removes it afterwards):
<canvas class="gk-confetti-layer" aria-hidden="true"></canvas> -->`),
            CSS(c.colors === 'theme' ? `/* the default colours are read from the theme where the burst starts:
   --gk-accent, --gk-hue-amber, --gk-hue-teal, --gk-hue-rose, --gk-hue-sky, --gk-hue-violet, --gk-good */
:root { --gk-accent: #5b4cf0; }` : `/* colors: 'var(--gk-accent)' style values are read from the theme where the burst starts */
.gk-confetti-layer { /* from @gecko-ui-kit/motion/motion.css: fixed over the page, ignores the mouse */ }`),
          ];
        },
      },
      {
        title: 'After a payment',
        desc: 'Pay, wait a moment, and the burst says it worked. The promise <code>confetti()</code> returns waits until the last piece has landed, so the button can come back after.',
        stage: { height: 280 },
        controls: [
          { type: 'seg', key: 'from', label: 'Fire from', options: [['button', 'The button'], ['corners', 'Both corners'], ['top', 'Rain from the top']], value: 'button' },
          { type: 'range', key: 'duration', label: 'Pieces live for', min: 1.5, max: 6, step: 0.5, value: 3, unit: ' s' },
          { type: 'switch', key: 'wait', label: 'Wait for it to land', value: true },
        ],
        html: () => `<div class="gk-card cp-confetti-pay">
          <div class="cp-confetti-pay__row"><span>${icon('box')}</span><div><b>Order #1048</b><small>2 items · pick-up Friday</small></div><b class="cp-confetti-pay__sum">฿1,290</b></div>
          ${C.btn('Pay ฿1,290', { variant: 'dark', icon: 'card', block: true, cls: 'cp-confetti-pay__go' })}
          <p class="mo-hint" aria-live="polite">Test card — nothing is charged</p>
        </div>`,
        mount: (stage, c) => {
          const b = stage.querySelector('.cp-confetti-pay__go'), label = b.querySelector('span'), out = stage.querySelector('.mo-hint');
          let t = 0;
          b.addEventListener('click', () => {
            if (b.disabled) return;
            b.disabled = true; label.textContent = 'Paying…';
            t = setTimeout(async () => {
              if (!b.isConnected) return;
              b.querySelector('svg').outerHTML = icon('check'); label.textContent = 'Paid'; M.pop(b); out.textContent = 'Payment received';
              const bursts = cfFrom(c.from, b).map(([at, extra]) => M.confetti(at, { duration: c.duration, ...extra }));
              if (c.wait) await Promise.all(bursts); else await new Promise((r) => { t = setTimeout(r, 600); });
              if (!b.isConnected) return;
              b.disabled = false; b.querySelector('svg').outerHTML = icon('card'); label.textContent = 'Pay ฿1,290'; out.textContent = 'Test card — nothing is charged';
            }, 900);
          });
          return () => { clearTimeout(t); M.confetti.clear(); };
        },
        code: (c) => {
          const d = +c.duration !== 3 ? `duration: ${c.duration}` : '';
          const fire = c.from === 'corners'
            ? `confetti({ x: 0, y: innerHeight }, { angle: 60, spread: 50, velocity: 1.35${d ? ', ' + d : ''} }),     // bottom left, up and right
    confetti({ x: innerWidth, y: innerHeight }, { angle: 120, spread: 50, velocity: 1.35${d ? ', ' + d : ''} }),   // bottom right, up and left`
            : c.from === 'top'
              ? `...[0.1, 0.3, 0.5, 0.7, 0.9].map((f) =>        // five bursts across the top, shooting down
      confetti({ x: innerWidth * f, y: -20 }, { angle: 270, spread: 140, velocity: 0.4, count: 40${d ? ', ' + d : ''} })),`
              : `confetti(payButton${d ? `, { ${d} }` : ''}),`;
          return [
            JS(`import { confetti, pop } from '@gecko-ui-kit/motion'

payButton.addEventListener('click', async () => {
  payButton.disabled = true
  text.textContent = 'Paying…'
  await pay()                          // your own code
  text.textContent = 'Paid'
  pop(payButton)
  const bursts = [
    ${fire}
  ]
${c.wait ? `  await Promise.all(bursts)            // resolves when the last piece has landed
  payButton.disabled = false` : `  payButton.disabled = false           // don't wait: the confetti keeps falling on its own
  // bursts[0].stop() clears a burst early; confetti.clear() clears them all`}
})`),
            HTML(`<button type="button" class="gk-btn gk-btn--dark gk-btn--block"><svg>…card…</svg><span>Pay ฿1,290</span></button>`),
          ];
        },
      },
    ],
    api: [
      ['confetti(origin, options)', 'Fire a burst. <code>origin</code> is an element or selector (from its centre) or <code>{ x, y }</code> in window pixels. Returns a promise that resolves when its last piece is gone.'],
      ['count · spread · angle · velocity', 'Pieces (120, at most 600), width of the burst in degrees (100), which way it shoots (90 = up, 45 = up-right, 270 = down) and how hard (1).'],
      ['colors · shapes', "Default colours: <code>--gk-accent</code> and the theme hues. <code>'var(--name)'</code> values work. Shapes: <code>rect</code>, <code>circle</code>, <code>strip</code>, <code>star</code>."],
      ['gravity · duration · zIndex', 'How fast it falls (1), seconds a piece lives at most (3; it fades at the end), and the canvas layer (9999).'],
      ['reduced', "With reduced motion: <code>'sparkle'</code> (a few soft twinkles at the origin, nothing moves) or <code>'none'</code>."],
      ['party.stop() · confetti.clear()', 'Clear one burst now, or every burst.'],
    ],
    notes: '<p>The canvas is <code>aria-hidden</code> and ignores the mouse, so the page stays usable while it falls; it is sized for sharp screens and follows window resizes. When the last piece lands the animation frame stops and the canvas is removed — nothing keeps running. A hidden tab pauses it without pieces jumping. With reduced motion nothing flies: nine soft sparkles fade in and out around the origin (pass <code>reduced: \'none\'</code> for nothing at all).</p>',
  },
  burger: {
    title: 'Burger menu',
    lead: 'The three-line menu icon turns into an ✕: the top and bottom lines <b>slide to the middle</b> while the middle one shrinks away, then they <b>turn and meet</b> as a cross with a small springy settle. Closing plays it backwards. The button’s <code>aria-expanded</code> and label follow.',
    examples: [
      {
        title: 'Mobile menu',
        desc: 'Tap the three lines: the menu unfolds and its links arrive one by one. Escape or a link closes it and puts focus back on the button.',
        stage: { height: 430 },
        controls: [
          { type: 'seg', key: 'lang', label: 'Language', options: [['en', 'English'], ['th', 'ไทย']], value: 'en' },
          { type: 'seg', key: 'arrive', label: 'Links arrive', options: [['rise', 'Rise'], ['slide', 'Slide in'], ['fade', 'Fade']], value: 'rise' },
          { type: 'range', key: 'stagger', label: 'Delay between links', min: 0, max: 0.15, step: 0.01, value: 0.05, unit: ' s' },
          { type: 'switch', key: 'rm', label: 'Reduced motion', value: false },
          { type: 'button', key: 'toggle', label: 'Open / close', icon: 'menu', primary: true, run: (stage) => stage.querySelector('.cp-burger-btn')?.click() },
        ],
        html: (c) => {
          const T = BG_T[c.lang];
          return `<div class="cp-burger-phone">
            <header class="cp-burger-head"><b>${esc(T.brand)}</b><button type="button" class="gk-iconbtn cp-burger-btn">${M.burgerIcon()}</button></header>
            <div class="cp-burger-panel" id="cp-burger-menu" hidden>
              <nav aria-label="${esc(T.brand)}">${T.links.map((l) => `<a href="#" data-i>${esc(l)}</a>`).join('')}</nav>
              <a href="#" class="gk-btn gk-btn--primary gk-btn--block cp-burger-cta" data-i>${esc(T.cta)}</a>
            </div>
            <div class="cp-burger-body"><h4>${esc(T.hello)}</h4><p>${esc(T.sub)}</p><div class="cp-burger-ph"></div><div class="cp-burger-ph"></div></div>
            <p class="mo-hint cp-burger-out" aria-live="polite"></p>
          </div>`;
        },
        mount: (stage, c) => {
          const T = BG_T[c.lang], g = M.g;
          M.reduceMotion(c.rm ? true : null);
          const btn = stage.querySelector('.cp-burger-btn'), panel = stage.querySelector('.cp-burger-panel'), items = [...panel.querySelectorAll('[data-i]')], out = stage.querySelector('.cp-burger-out');
          const show = (open) => {
            g.killTweensOf([panel, ...items]);
            panel.inert = !open;
            if (M.RM()) { panel.hidden = !open; g.set(items, { clearProps: 'all' }); return; }
            if (open) {
              panel.hidden = false;
              g.fromTo(panel, { height: 0 }, { height: 'auto', duration: 0.45, ease: 'power3.out' });
              g.fromTo(items, BG_FROM[c.arrive], { opacity: 1, x: 0, y: 0, duration: 0.45, ease: 'back.out(1.6)', stagger: c.stagger, delay: 0.1 });
            } else {
              g.to(items, { opacity: 0, duration: 0.15 });
              g.to(panel, { height: 0, duration: 0.35, ease: 'power3.inOut', onComplete: () => { panel.hidden = true; } });
            }
          };
          const menu = M.bindBurger(btn, { controls: 'cp-burger-menu', words: T.words || undefined, onToggle: show });
          items.forEach((a) => a.addEventListener('click', (e) => { e.preventDefault(); out.textContent = T.picked(a.textContent); menu.set(false); btn.focus(); }));
          return () => { menu.destroy(); g.killTweensOf([panel, ...items]); M.reduceMotion(null); };
        },
        code: (c) => {
          const T = BG_T[c.lang];
          return [
            JS(`import { bindBurger, burgerIcon, gsap${c.rm ? ', reduceMotion' : ''} } from '@gecko-ui-kit/motion'
${c.rm ? `
reduceMotion(true)   // the icon swaps at once and the menu just appears
` : ''}
menuButton.innerHTML = burgerIcon()
const links = panel.querySelectorAll('a')

const menu = bindBurger(menuButton, {
  controls: 'main-menu',             // sets aria-controls${T.words ? `\n  words: { open: ${q(T.words.open)}, close: ${q(T.words.close)} },   // the button's label` : ''}
  onToggle(open) {
    panel.hidden = false
    if (open) {
      gsap.fromTo(panel, { height: 0 }, { height: 'auto', duration: 0.45, ease: 'power3.out' })
      gsap.fromTo(links, ${bgFromCode(c.arrive)}, { opacity: 1, x: 0, y: 0, ease: 'back.out(1.6)', stagger: ${c.stagger}, delay: 0.1 })
    } else {
      gsap.to(panel, { height: 0, duration: 0.35, onComplete: () => (panel.hidden = true) })
    }
  },
})
links.forEach((a) => a.addEventListener('click', () => menu.set(false)))   // Escape closes it too`),
            HTML(`<header class="gk-top">
  <b>${esc(T.brand)}</b>
  <button type="button" class="gk-iconbtn" aria-expanded="false" aria-label="${esc(T.words?.open || 'Open menu')}">
    <span class="gk-burger" aria-hidden="true"><i></i><i></i><i></i></span>
  </button>
</header>
<div class="gk-menu" id="main-menu" hidden>
  <nav>${T.links.map((l) => `\n    <a href="/">${esc(l)}</a>`).join('')}
  </nav>
  <a class="gk-btn gk-btn--primary gk-btn--block" href="/book">${esc(T.cta)}</a>
</div>`),
            CSS(`/* .gk-burger comes from @gecko-ui-kit/motion/motion.css */
.gk-menu { overflow: hidden; }   /* so the height can unfold */
.gk-menu nav a { display: block; padding: 12px 0; font-size: 22px; font-weight: 700; }`),
          ];
        },
      },
      {
        title: 'The icon on its own',
        desc: 'Any button can hold it: the lines take the text colour. Change the size, line weight and speed; <code>burger(button, open)</code> morphs it without wiring clicks.',
        stage: { height: 200 },
        controls: [
          { type: 'seg', key: 'size', label: 'Size', options: [['sm', 'Small'], ['md', 'Medium'], ['lg', 'Large']], value: 'md' },
          { type: 'range', key: 't', label: 'Line weight', min: 1.5, max: 3.5, step: 0.25, value: 2, unit: ' px' },
          { type: 'switch', key: 'round', label: 'Rounded ends', value: true },
          { type: 'range', key: 'duration', label: 'Duration', min: 0.2, max: 1.2, step: 0.05, value: 0.45, unit: ' s' },
          { type: 'button', key: 'all', label: 'Toggle all', icon: 'refresh', primary: true, run: (stage) => stage.querySelectorAll('.cp-burger-demo button').forEach((b) => b.click()) },
        ],
        html: (c) => {
          const cls = c.size === 'md' ? '' : `gk-burger--${c.size}`, st = `style="--gk-burger-t:${c.t}px;--gk-burger-r:${c.round ? '2px' : '0'}"`;
          return `<div class="cp-burger-demo" ${st}>
            <button type="button" class="gk-iconbtn">${M.burgerIcon({ cls })}</button>
            <button type="button" class="cp-burger-round">${M.burgerIcon({ cls })}</button>
            <button type="button" class="gk-btn">${M.burgerIcon({ cls })}<span>Menu</span></button>
          </div>`;
        },
        mount: (stage, c) => {
          const menus = [...stage.querySelectorAll('.cp-burger-demo button')].map((b) => M.bindBurger(b, { duration: c.duration, escape: false }));
          return () => menus.forEach((m) => m.destroy());
        },
        code: (c) => {
          const cls = c.size === 'md' ? '' : `{ cls: 'burger--${c.size}' }`;
          return [
            JS(`import { burgerIcon, burger, bindBurger } from '@gecko-ui-kit/motion'

button.innerHTML = burgerIcon(${cls})
bindBurger(button${+c.duration !== 0.45 ? `, { duration: ${c.duration} }` : ''})       // click toggles; label "Open menu" / "Close menu"

// or drive it yourself
burger(button, true${+c.duration !== 0.45 ? `, { duration: ${c.duration} }` : ''})    // ✕  (aria-expanded="true")
burger(button, false)   // ☰`),
            HTML(`<button type="button" class="gk-iconbtn" aria-label="Open menu" aria-expanded="false">
  <span class="gk-burger${c.size === 'md' ? '' : ` gk-burger--${c.size}`}" aria-hidden="true"><i></i><i></i><i></i></span>
</button>`),
            CSS(`.gk-burger {
  --gk-burger-w: ${{ sm: 16, md: 20, lg: 24 }[c.size]}px;   /* width */
  --gk-burger-h: ${{ sm: 11, md: 14, lg: 17 }[c.size]}px;   /* top line to bottom line */
  --gk-burger-t: ${c.t}px;    /* line weight */
  --gk-burger-r: ${c.round ? '2px' : '0'};${c.round ? '    /* rounded ends */' : '      /* square ends */'}
}`),
          ];
        },
      },
    ],
    api: [
      ['burgerIcon({ cls })', 'The icon markup: <code>&lt;span class="gk-burger"&gt;</code> with three lines in <code>currentColor</code>. Put it in any button. <code>burger--sm</code> / <code>burger--lg</code> for other sizes.'],
      ['burger(button, open, { duration, words })', 'Morph to ✕ (<code>true</code>) or ☰ (<code>false</code>); leave <code>open</code> out to toggle. Sets <code>aria-expanded</code> (and <code>aria-label</code> when words are known). Returns the GSAP timeline.'],
      ['bindBurger(button, options)', 'Wire clicks: <code>onToggle(open, button)</code>, <code>open</code>, <code>duration</code> (0.45), <code>words: { open, close }</code> for the label (<code>false</code> leaves it alone), <code>controls</code> (the menu id → <code>aria-controls</code>), <code>escape</code> (true: Escape closes and refocuses the button).'],
      ['menu.open · menu.set(open, { silent }) · menu.toggle() · menu.destroy()', 'Read or change it from code; <code>silent</code> skips <code>onToggle</code>.'],
      ['--gk-burger-w · --gk-burger-h · --gk-burger-t · --gk-burger-r', 'Width, height (top line to bottom line), line weight and corner radius of the lines.'],
    ],
    notes: '<p>The button keeps working as a normal button: Enter and Space toggle it, <code>aria-expanded</code> says whether the menu is open and the label changes between “Open menu” and “Close menu” (any language through <code>words</code>). Escape closes an open menu and puts focus back on the button. Showing and hiding the menu itself is yours, in <code>onToggle</code>. With reduced motion the icon swaps at once.</p>',
  },

  /* ======================================================================= */
  reveal: {
    title: 'Scroll reveal',
    lead: 'Blocks wait out of sight and <b>arrive as they scroll into view</b>: they fade, rise, slide, zoom or come into focus from a blur, one after the other, top to bottom. A paragraph can arrive <b>word by word</b>. It watches with an IntersectionObserver, so nothing runs while you scroll.',
    examples: [
      {
        title: 'How it works',
        desc: 'Scroll inside the box. Each step arrives as it comes into view; the line on top shows how far you have read.',
        stage: { height: 380 },
        controls: [
          { type: 'seg', key: 'effect', label: 'Effect', options: SR_FX, value: 'rise' },
          { type: 'switch', key: 'once', label: 'Only the first time', value: true },
          { type: 'range', key: 'stagger', label: 'Delay between blocks', min: 0, max: 0.3, step: 0.02, value: 0.08, unit: ' s' },
          { type: 'range', key: 'threshold', label: 'Visible before it plays', min: 0.05, max: 0.8, step: 0.05, value: 0.2 },
          { type: 'switch', key: 'bar', label: 'Reading line', value: true },
          { type: 'switch', key: 'rm', label: 'Reduced motion', value: false },
          { type: 'button', key: 'top', label: 'Back to top', icon: 'refresh', primary: true, run: (stage) => stage.querySelector('.mo-reveal__panel')?.scrollTo({ top: 0 }) },
        ],
        html: (c) => `<div class="mo-reveal">
            ${c.bar ? '<div class="gk-scroll-progress mo-reveal__bar" aria-hidden="true"></div>' : ''}
            <div class="mo-reveal__panel" tabindex="0" role="region" aria-label="How renting works">
              <p class="mo-reveal__hint">${icon('down')}Scroll down</p>
              ${SR_STEPS.map(([n, t, d]) => `<article class="mo-reveal__step" data-reveal><b>${n}</b><h4>${t}</h4><p>${d}</p></article>`).join('')}
              <article class="mo-reveal__end" data-reveal><h4>Ready to ride?</h4>${C.btn('Book a bike', { variant: 'primary', iconRight: 'arrowR' })}</article>
            </div>
          </div>`,
        mount: (stage, c) => {
          M.reduceMotion(c.rm ? true : null);
          const panel = stage.querySelector('.mo-reveal__panel');
          const sr = M.scrollReveal(stage.querySelectorAll('[data-reveal]'), { effect: c.effect, once: c.once, stagger: c.stagger, threshold: c.threshold, root: panel });
          const bar = c.bar ? M.scrollProgress(stage.querySelector('.mo-reveal__bar'), { root: panel }) : null;
          return () => { sr.destroy(); bar?.destroy(); M.reduceMotion(null); };
        },
        code: (c) => {
          const opts = [c.effect !== 'rise' ? `effect: '${c.effect}'` : '', !c.once ? 'once: false,          // hide again on leaving, play every time' : '',
            +c.stagger !== 0.08 ? `stagger: ${c.stagger}` : '', +c.threshold !== 0.2 ? `threshold: ${c.threshold}` : '', 'root: panel,          // the box that scrolls (leave out for the page)'].filter(Boolean)
            .map((s) => (s.includes('//') ? s : s + ','));
          return [
            JS(`import { scrollReveal${c.bar ? ', scrollProgress' : ''}${c.rm ? ', reduceMotion' : ''} } from '@gecko-ui-kit/motion'
${c.rm ? `
reduceMotion(true)   // every step is simply there, nothing moves
` : ''}
const panel = document.querySelector('.gk-steps')
scrollReveal('[data-reveal]', {
  ${opts.join('\n  ')}
})${c.bar ? `

// the line on top: --gk-progress goes 0 → 1 as you read
scrollProgress('.gk-scroll-progress', { root: panel })` : ''}`),
            HTML(`${c.bar ? '<div class="gk-scroll-progress" aria-hidden="true"></div>\n' : ''}<div class="gk-steps" tabindex="0" role="region" aria-label="How renting works">
  <!-- data-reveal hides a step before the script runs (motion.css) -->
  <article data-reveal><b>01</b><h4>Pick a bike</h4><p>…</p></article>
  <article data-reveal><b>02</b><h4>Choose your days</h4><p>…</p></article>
  …
</div>`),
            CSS(`.gk-steps { height: 320px; overflow-y: auto; }   /* only when a box scrolls, not the page */${c.bar ? `
.gk-scroll-progress { --gk-scroll-progress-h: 3px; --gk-scroll-progress-c: var(--gk-accent); }` : ''}`),
          ];
        },
      },
      {
        title: 'Blur-in words',
        desc: 'The words come into focus one after another. Screen readers get the sentence once, as normal. Thai has no spaces between words, so it arrives phrase by phrase.',
        stage: { height: 230 },
        controls: [
          { type: 'seg', key: 'lang', label: 'Language', options: [['en', 'English'], ['th', 'ไทย']], value: 'en' },
          { type: 'seg', key: 'when', label: 'Plays', options: [['scroll', 'On scroll'], ['now', 'Right away']], value: 'scroll' },
          { type: 'range', key: 'blur', label: 'Blur', min: 2, max: 20, step: 1, value: 10, unit: ' px' },
          { type: 'range', key: 'ws', label: 'Delay between words', min: 0.01, max: 0.15, step: 0.01, value: 0.04, unit: ' s' },
          { type: 'switch', key: 'rm', label: 'Reduced motion', value: false },
        ],
        html: (c) => `<p class="mo-blurline" lang="${c.lang}">${esc(SR_LINE[c.lang])}</p>`,
        mount: (stage, c) => {
          M.reduceMotion(c.rm ? true : null);
          const p = stage.querySelector('.mo-blurline');
          if (c.when === 'now') { M.blurIn(p, { blur: c.blur, stagger: c.ws }); return () => M.reduceMotion(null); }
          const sr = M.scrollReveal(p, { effect: 'blur', words: true, blur: c.blur, wordStagger: c.ws, threshold: 0.5 });
          return () => { sr.destroy(); M.reduceMotion(null); };
        },
        code: (c) => [
          JS(`import { ${c.when === 'now' ? 'blurIn' : 'scrollReveal'}${c.rm ? ', reduceMotion' : ''} } from '@gecko-ui-kit/motion'
${c.rm ? `
reduceMotion(true)   // the words are simply there
` : ''}
${c.when === 'now'
    ? `// plays straight away (for a hero that is already on screen)
blurIn('.intro', { blur: ${c.blur}, stagger: ${c.ws} })`
    : `// plays when the paragraph is half in view
scrollReveal('.intro', { effect: 'blur', words: true, blur: ${c.blur}, wordStagger: ${c.ws}, threshold: 0.5 })`}`),
          HTML(`<p class="intro"${c.when === 'now' ? '' : ' data-reveal'}>${esc(SR_LINE[c.lang])}</p>
<!-- becomes:
<p class="intro">
  <span class="gk-reveal__sr">…the whole sentence, for screen readers…</span>
  <span aria-hidden="true"><span class="gk-reveal__w">${esc(SR_LINE[c.lang].split(' ')[0])}</span> …</span>
</p> -->`),
        ],
      },
    ],
    api: [
      ['scrollReveal(targets, options)', 'Hide <code>targets</code> and reveal each as it scrolls into view. Returns <code>{ els, show(), reset(), destroy() }</code>: <code>show()</code> reveals everything now, <code>reset()</code> hides it all again for a replay.'],
      ['effect · words', "<code>'fade' | 'rise' | 'slide' | 'zoom' | 'blur'</code> (rise). <code>words: true</code> splits each target into words that arrive one by one."],
      ['y · x · scale · blur', 'Where it starts: px to rise (28) or slide (−32 = from the left), zoom size (0.94), blur in px (10).'],
      ['duration · stagger · wordStagger · delay · ease', 'Seconds per block (0.8) or word (0.7), between blocks that enter together (0.08), between words (0.04); ease <code>expo.out</code> for blocks, <code>power3.out</code> for words.'],
      ['once · threshold · root · rootMargin', '<code>once: false</code> hides a block again when it leaves so it plays every time. <code>threshold</code> = share visible before it plays (0.2). <code>root</code> = the scrolling box (default the page).'],
      ['onEnter(el) · onLeave(el)', 'Called as a block is revealed or hidden again. Revealed blocks also get <code>.gk-is-shown</code>.'],
      ['blurIn(targets, { blur, y, duration, stagger, delay, ease })', 'The word-by-word blur, right now. Returns the GSAP tween.'],
      ['scrollProgress(bar, { root, onChange })', 'Sets <code>--gk-progress</code> (0 → 1) on <code>bar</code> as the page or box is read. <code>.gk-scroll-progress</code> draws it as a line; <code>--gk-scroll-progress-h</code>, <code>--gk-scroll-progress-c</code>.'],
      ['data-reveal', 'Put it on the targets in your HTML so they are hidden before the script runs (no flash). Without scripts, or with reduced motion, they show.'],
    ],
    notes: '<p>Blocks that arrive together play top to bottom. A block taller than the window still plays once a good part of it shows. Split words sit in an <code>aria-hidden</code> copy beside a hidden plain one, so screen readers read the sentence once, normally; if the block holds links or buttons it is split in place instead, so they stay reachable. <code>destroy()</code> puts the original HTML back. With reduced motion everything is simply visible (the reading line still follows the scroll: it moves only when you do).</p>',
  },

  /* ======================================================================= */
  marquee: {
    title: 'Logo marquee',
    lead: 'An <b>endless strip</b> of logos or items sliding sideways. The list is copied just enough times to fill the strip and the loop has no seam. Hover or focus it and it <b>slows to a gentle stop</b>; it also stops while it is off screen. With reduced motion it becomes a still row you can scroll by hand.',
    examples: [
      {
        title: 'Trusted by',
        desc: 'Two rows sliding in opposite directions, the lower one a little slower. Hover a row, or use the pause button.',
        stage: { height: 300, center: true },
        controls: [
          { type: 'seg', key: 'lang', label: 'Language', options: [['en', 'English'], ['th', 'ไทย']], value: 'en' },
          { type: 'range', key: 'speed', label: 'Speed', min: 10, max: 160, step: 5, value: 50, unit: ' px/s' },
          { type: 'seg', key: 'dir', label: 'Top row goes', options: [['left', 'Left'], ['right', 'Right']], value: 'left' },
          { type: 'range', key: 'gap', label: 'Gap', min: 16, max: 96, step: 4, value: 40, unit: ' px' },
          { type: 'switch', key: 'hover', label: 'Slow down on hover', value: true },
          { type: 'switch', key: 'fade', label: 'Soft edges', value: true },
          { type: 'switch', key: 'rm', label: 'Reduced motion', value: false },
        ],
        html: (c) => {
          const T = MQ_T[c.lang];
          return `<section class="mo-mq" aria-label="${esc(T.label)}">
            <p class="mo-mq__title">${esc(T.title)}</p>
            <div class="mo-mq__row" data-row="a">${mqRow(MQ_A)}</div>
            <div class="mo-mq__row mo-mq__row--b" data-row="b">${mqRow(MQ_B)}</div>
            <button type="button" class="gk-btn gk-btn--sm mo-mq__pause">${icon('pause')}${icon('play')}</button>
          </section>`;
        },
        mount: (stage, c) => {
          const T = MQ_T[c.lang];
          M.reduceMotion(c.rm ? true : null);
          const other = c.dir === 'left' ? 'right' : 'left';
          const btn = stage.querySelector('.mo-mq__pause'), words = T.words || undefined;
          // the same button drives both rows
          const a = M.marquee(stage.querySelector('[data-row="a"]'), { speed: c.speed, direction: c.dir, gap: c.gap, fade: c.fade, pauseOnHover: c.hover, button: btn, words });
          const b = M.marquee(stage.querySelector('[data-row="b"]'), { speed: c.speed * 0.8, direction: other, gap: c.gap, fade: c.fade, pauseOnHover: c.hover, button: btn, words });
          return () => { a.destroy(); b.destroy(); M.reduceMotion(null); };
        },
        code: (c) => {
          const T = MQ_T[c.lang], other = c.dir === 'left' ? 'right' : 'left';
          const extra = [+c.gap !== 40 ? `gap: ${c.gap}` : '', !c.fade ? 'fade: false' : '', !c.hover ? 'pauseOnHover: false' : ''].filter(Boolean);
          const tail = extra.length ? ', ' + extra.join(', ') : '';
          return [
            JS(`import { marquee${c.rm ? ', reduceMotion' : ''} } from '@gecko-ui-kit/motion'
${c.rm ? `
reduceMotion(true)   // a still row you can scroll sideways
` : ''}
marquee('#logos-top', { speed: ${c.speed}, direction: '${c.dir}'${tail}, button: '#pause-logos'${T.words ? `,\n  words: { pause: ${q(T.words.pause)}, play: ${q(T.words.play)} }` : ''} })
marquee('#logos-bottom', { speed: ${Math.round(c.speed * 0.8)}, direction: '${other}'${tail}, button: '#pause-logos'${T.words ? `,\n  words: { pause: ${q(T.words.pause)}, play: ${q(T.words.play)} }` : ''} })
// one button can drive both rows; it is hidden while nothing moves (reduced motion)`),
            HTML(`<section aria-label="${esc(T.label)}">
  <p>${esc(T.title)}</p>
  <div class="gk-marquee" id="logos-top">
    <ul>
      <li><img src="lantern.svg" alt="Lantern"></li>
      <li><img src="bluefin.svg" alt="Bluefin"></li>
      …enough to fill about half the strip
    </ul>
  </div>
  <div class="gk-marquee" id="logos-bottom"><ul>…</ul></div>
  <button type="button" id="pause-logos">⏸</button>   <!-- gets aria-pressed and its label -->
</section>`),
            CSS(`.gk-marquee { --gk-marquee-gap: ${c.gap}px; --gk-marquee-fade: 12%; }${c.fade ? '' : '\n/* fade: false drops the soft edges (.gk-marquee--fade) */'}
.gk-marquee li { font-size: 22px; font-weight: 800; }`),
          ];
        },
      },
      {
        title: 'Ticker',
        desc: 'Any items work, not only logos: here a line of big words with a little star between them.',
        stage: { height: 180, pad: false },
        controls: [
          { type: 'range', key: 'speed', label: 'Speed', min: 10, max: 200, step: 5, value: 70, unit: ' px/s' },
          { type: 'seg', key: 'dir', label: 'Direction', options: [['left', 'Left'], ['right', 'Right']], value: 'right' },
          { type: 'seg', key: 'lang', label: 'Language', options: [['en', 'English'], ['th', 'ไทย']], value: 'en' },
        ],
        html: (c) => `<div class="mo-ticker" aria-label="${c.lang === 'th' ? 'บริการของเรา' : 'What you get'}"><ul>${MQ_T[c.lang].ticker.map((t) => `<li>${esc(t)}</li><li class="mo-ticker__star" aria-hidden="true">${icon('sparkle')}</li>`).join('')}</ul></div>`,
        mount: (stage, c) => { const m = M.marquee(stage.querySelector('.mo-ticker'), { speed: c.speed, direction: c.dir, gap: 28 }); return () => m.destroy(); },
        code: (c) => [
          JS(`import { marquee } from '@gecko-ui-kit/motion'

marquee('.ticker', { speed: ${c.speed}, direction: '${c.dir}', gap: 28 })`),
          HTML(`<div class="ticker" aria-label="${c.lang === 'th' ? 'บริการของเรา' : 'What you get'}">
  <ul>${MQ_T[c.lang].ticker.slice(0, 2).map((t) => `\n    <li>${esc(t)}</li>\n    <li aria-hidden="true">✦</li>`).join('')}
    …
  </ul>
</div>`),
        ],
      },
    ],
    api: [
      ['marquee(el, options)', 'Make <code>el</code> an endless strip. Its one child is the list (several children are wrapped into one). Returns <code>{ play(), pause(), toggle(), paused, set(options), refresh(), destroy() }</code>.'],
      ['speed · direction', "Pixels per second (50) and <code>'left'</code> or <code>'right'</code>. <code>set({ speed })</code> changes them without a jump."],
      ['pauseOnHover · button · words', 'Hover or keyboard focus slows the strip to a stop (true). <code>button</code>: a button that pauses and plays, given <code>aria-pressed</code> and a label (<code>words: { pause, play }</code>).'],
      ['gap · fade', 'Space between items (number = px; default <code>--gk-marquee-gap</code>, 40px) and soft edges (true; width <code>--gk-marquee-fade</code>).'],
      ['refresh()', 'Measure again after you change the items. Resizing is followed by itself.'],
    ],
    notes: '<p>The copies that fill the loop are <code>aria-hidden</code> and <code>inert</code>, so screen readers read each item once and Tab never lands in a copy. Hover and keyboard focus slow the strip down to a stop, and a <code>button</code> lets anyone pause it for good: moving content should always be stoppable. With reduced motion there are no copies and nothing moves: the row can be scrolled by hand (and with the arrow keys once focused).</p>',
  },

  /* ======================================================================= */
  tilt: {
    title: 'Tilt card',
    lead: 'The card <b>leans toward the pointer in 3D</b> and grows a touch. A soft glare slides across it, and layers marked <code>data-depth</code> float above the card and drift against the tilt. When the pointer leaves it <b>springs back</b> with a small wobble. Mouse and trackpad only.',
    examples: [
      {
        title: 'Product card',
        desc: 'Move the pointer over the card, then off it.',
        stage: { height: 420 },
        controls: [
          { type: 'range', key: 'max', label: 'Tilt', min: 2, max: 30, step: 1, value: 12, unit: '°' },
          { type: 'range', key: 'scale', label: 'Grow', min: 1, max: 1.1, step: 0.01, value: 1.03, unit: '×' },
          { type: 'range', key: 'persp', label: 'Perspective', min: 400, max: 1800, step: 100, value: 900, unit: ' px' },
          { type: 'range', key: 'parallax', label: 'Layer drift', min: 0, max: 0.8, step: 0.05, value: 0.25 },
          { type: 'switch', key: 'glare', label: 'Glare', value: true },
        ],
        html: () => `<div class="mo-tiltstage"><article class="mo-tiltcard">
            <div class="mo-tiltcard__art" data-depth="22"><span class="mo-tiltcard__sun" aria-hidden="true"></span><span class="mo-tiltcard__ic" data-depth="26">${icon('bike')}</span></div>
            <div class="mo-tiltcard__body" data-depth="14">
              <small>New this season</small><h4>City e-bike</h4><p>60 km on one charge, a front basket and lights for evening rides.</p>
              <div class="mo-tiltcard__row"><b>฿350<small> / day</small></b>${C.btn('Book', { variant: 'primary', size: 'sm' })}</div>
            </div>
          </article></div>${hoverHint()}`,
        mount: (stage, c) => { const t = M.tilt(stage.querySelector('.mo-tiltcard'), { max: c.max, scale: c.scale, perspective: c.persp, parallax: c.parallax, glare: c.glare }); return () => t.destroy(); },
        code: (c) => {
          const opts = [+c.max !== 12 ? `max: ${c.max}` : '', +c.scale !== 1.03 ? `scale: ${c.scale}` : '', +c.persp !== 900 ? `perspective: ${c.persp}` : '', +c.parallax !== 0.25 ? `parallax: ${c.parallax}` : '', !c.glare ? 'glare: false' : ''].filter(Boolean);
          return [
            JS(`import { tilt } from '@gecko-ui-kit/motion'

tilt('.product'${opts.length ? `, { ${opts.join(', ')} }` : ''})`),
            HTML(`<article class="product">
  <div class="product__art" data-depth="22">          <!-- floats 22px above the card -->
    <img data-depth="26" src="e-bike.png" alt="">      <!-- and this 26px above the art -->
  </div>
  <div data-depth="14">
    <h4>City e-bike</h4>
    <p>60 km on one charge…</p>
    <button class="gk-btn gk-btn--primary gk-btn--sm">Book</button>
  </div>
</article>`),
            CSS(`/* no overflow: hidden on the card or around the layers: it would flatten them */
.product { border-radius: 22px; background: var(--gk-card); }${c.glare ? `
.product .gk-tilt__glare { --gk-tilt-glare: rgba(255, 255, 255, .38); }   /* the glare tilt() adds */` : ''}`),
          ];
        },
      },
      {
        title: 'A row of tiles',
        desc: 'Each tile tilts on its own. Smaller cards look best with a gentler tilt.',
        stage: { height: 240 },
        controls: [{ type: 'seg', key: 'max', label: 'Tilt', options: [['6', 'Gentle'], ['12', 'Default'], ['20', 'Strong']], value: '6' }],
        html: () => `<div class="mo-tiles">${[['Old town', 'amber', 'pin'], ['River loop', 'teal', 'bike'], ['Night market', 'violet', 'store']].map(([t, h, ic]) => `<button type="button" class="mo-tile3" style="--gk-c:var(--gk-hue-${h})"><span data-depth="24">${icon(ic)}</span><b data-depth="16">${t}</b></button>`).join('')}</div>${hoverHint()}`,
        mount: (stage, c) => { const t = M.tilt(stage.querySelectorAll('.mo-tile3'), { max: +c.max, scale: 1.04 }); return () => t.destroy(); },
        code: (c) => [JS(`import { tilt } from '@gecko-ui-kit/motion'

tilt('.tour-tile', { max: ${c.max}, scale: 1.04 })   // every tile tilts on its own`)],
      },
    ],
    api: [
      ['tilt(targets, options)', 'Make each target lean toward the pointer. Returns <code>{ els, reset(), destroy() }</code>; <code>reset()</code> springs them flat.'],
      ['max · scale · perspective', 'Degrees at the edge (12), size while hovered (1.03), and the 3D depth in px (900; smaller = stronger).'],
      ['glare', 'A soft light that follows the pointer (true). Colour: <code>--gk-tilt-glare</code>.'],
      ['data-depth="20" · parallax', 'Layers float that many px above the card and drift against the tilt by <code>parallax</code> × depth (0.25).'],
      ['follow · spring', 'Seconds to catch up with the pointer (0.35) and to settle back with a wobble (1).'],
    ],
    notes: '<p>Only a mouse or trackpad tilts the card; on touch screens it stays flat and scrolling works as normal. Nothing changes for keyboard users and links or buttons inside keep working. With reduced motion the card stays flat. Keep <code>overflow</code> visible on the card and on anything between it and a <code>data-depth</code> layer, or the browser flattens the layers.</p>',
  },

  /* ======================================================================= */
  spotlight: {
    title: 'Spotlight cards',
    lead: 'A soft light <b>follows the pointer across a group of cards</b>. The edges of every card it touches light up and a faint glow fills them, so it feels like one light sliding behind the whole grid. Tabbing to a card brings the light to it.',
    examples: [
      {
        title: 'Feature grid',
        desc: 'Move the pointer across the cards, including the gaps between them.',
        stage: { height: 340 },
        controls: [
          { type: 'range', key: 'size', label: 'Light size', min: 120, max: 480, step: 20, value: 240, unit: ' px' },
          { type: 'range', key: 'follow', label: 'Glide', min: 0, max: 0.6, step: 0.05, value: 0.2, unit: ' s' },
          { type: 'switch', key: 'border', label: 'Light the edges', value: true },
          { type: 'switch', key: 'fill', label: 'Glow inside', value: true },
          { type: 'color', key: 'color', label: 'Colour', value: '#5b4cf0' },
        ],
        html: (c) => `<div class="mo-spot"${c.color !== '#5b4cf0' ? ` style="--gk-spot-c:${c.color}"` : ''}>${SPOT_FEATURES.map(([ic, t, d]) => `<div class="gk-card mo-spot__card"><span class="mo-spot__ic">${icon(ic)}</span><b>${t}</b><p>${d}</p></div>`).join('')}</div>${hoverHint()}`,
        mount: (stage, c) => { const s = M.spotlight(stage.querySelector('.mo-spot'), { size: c.size, follow: c.follow, border: c.border, fill: c.fill }); return () => s.destroy(); },
        code: (c) => {
          const opts = [+c.size !== 240 ? `size: ${c.size}` : '', +c.follow !== 0.2 ? `follow: ${c.follow}` : '', !c.border ? 'border: false' : '', !c.fill ? 'fill: false' : ''].filter(Boolean);
          return [
            JS(`import { spotlight } from '@gecko-ui-kit/motion'

spotlight('.features'${opts.length ? `, { ${opts.join(', ')} }` : ''})   // every child is a card`),
            HTML(`<div class="features">
  <div class="gk-card">…Serviced weekly…</div>
  <div class="gk-card">…Lock included…</div>
  <div class="gk-card">…Three shops…</div>
  <div class="gk-card">…Open 7 to 7…</div>
</div>`),
            CSS(`.features { display: grid; grid-template-columns: repeat(2, 1fr); gap: 12px;${c.color !== '#5b4cf0' ? `\n  --gk-spot-c: ${c.color};     /* the light (default: --gk-accent) */` : ''}
  --gk-spot-ring: 1.5px;   /* how thick the lit edge is */
}`),
          ];
        },
      },
      {
        title: 'Pricing plans',
        desc: 'Press Tab to move through the buttons: the light comes to the card that has focus.',
        stage: { height: 260 },
        controls: [{ type: 'switch', key: 'focus', label: 'Follow keyboard focus', value: true }],
        html: () => `<div class="mo-spot mo-spot--plans">${SPOT_PLANS.map(([t, p, d], i) => `<div class="gk-card mo-spot__card ${i === 1 ? 'gk-is-pick' : ''}"><small>${t}</small><b class="mo-spot__price">${p}</b><p>${d}</p>${C.btn('Choose', { variant: i === 1 ? 'primary' : '', size: 'sm', block: true })}</div>`).join('')}</div>`,
        mount: (stage, c) => { const s = M.spotlight(stage.querySelector('.mo-spot'), { size: 300, focus: c.focus }); return () => s.destroy(); },
        code: (c) => [JS(`import { spotlight } from '@gecko-ui-kit/motion'

spotlight('.plans', { size: 300${c.focus ? '' : ', focus: false'} })${c.focus ? '   // Tab to a button: the light moves to its card' : '   // only the pointer moves the light'}`)],
      },
    ],
    api: [
      ['spotlight(group, options)', 'A light that follows the pointer across the cards in <code>group</code>. Returns <code>{ moveTo(x, y), destroy() }</code>.'],
      ['items', 'The cards: a selector inside the group, or elements. Default: the group’s children. They get <code>.gk-spotlight__card</code>.'],
      ['size · follow', 'Light size in px (240) and seconds it glides behind the pointer (0.2; 0 = glued to it).'],
      ['border · fill · focus', 'Light the edges (true), a faint glow inside (true), and move the light to a card that gets keyboard focus (true).'],
      ['--gk-spot-c · --gk-spot-ring', 'Colour of the light (default <code>--gk-accent</code>) and thickness of the lit edge (1.5px).'],
    ],
    notes: '<p>The light is drawn with the cards’ <code>::before</code> (the edge) and <code>::after</code> (the glow), so those two are taken; the cards get <code>position: relative</code>. It is decoration only: nothing is announced and nothing in the cards changes. Touch is ignored, since there is no hover there. With reduced motion the light sits right on the pointer with no glide and no fade.</p>',
  },
  expand: {
    title: 'Card expand',
    lead: 'Tap a card and it <b>grows into its detail view</b>. The photo, name and price fly from the card to their place in the panel, the rest of the details rise in, and closing shrinks it back into the card. Made for lists on phones: bikes, tasks, orders, people.',
    examples: [
      {
        title: 'Bike list',
        desc: 'Tap a bike. Close with ✕, Esc or a tap on the dimmed page.',
        stage: { height: 400 },
        controls: [
          { type: 'seg', key: 'lang', label: 'Language', options: [['en', 'English'], ['th', 'ไทย']], value: 'en' },
          { type: 'range', key: 'dur', label: 'Duration', min: 0.3, max: 1.4, step: 0.05, value: 0.6, unit: ' s' },
          { type: 'seg', key: 'ease', label: 'Feel', options: XP_EASES, value: 'expo.out' },
          { type: 'switch', key: 'shared', label: 'Fly the shared parts', value: true },
          { type: 'switch', key: 'backdrop', label: 'Dim the page', value: true },
        ],
        html: (c) => {
          const w = XP_W[c.lang];
          return `<div class="mo-xp">${XP_BIKES[c.lang].map(([n, p, h, st], i) => `<button type="button" class="gk-card mo-xp__card" data-i="${i}" style="--gk-c:var(--gk-hue-${h})">
            <span class="mo-xp__photo" data-expand="photo"><span class="mo-xp__ic">${icon('moto')}</span></span>
            <span class="mo-xp__meta"><b data-expand="name">${n}</b><span><b class="mo-xp__price" data-expand="price">${p}</b> <small>${w.day}</small></span></span>
            ${C.tag(st, i === 2 ? 'warn' : 'good')}
          </button>`).join('')}</div>${xpPanelBike(w)}`;
        },
        mount: (stage, c) => {
          const panel = stage.querySelector('.mo-xp__panel'), w = XP_W[c.lang];
          document.body.append(panel);
          const ex = M.expand(stage.querySelectorAll('.mo-xp__card'), panel, {
            duration: c.dur, ease: c.ease, shared: c.shared, backdrop: c.backdrop,
            fill: (p, card) => {
              const [n, pr, h, , d, specs] = XP_BIKES[c.lang][+card.dataset.i];
              p.style.setProperty('--gk-c', `var(--gk-hue-${h})`);
              p.querySelector('h3').textContent = n;
              p.querySelector('.mo-xp__price').innerHTML = `${pr} <small>${w.day}</small>`;
              p.querySelector('.mo-xp__desc').textContent = d;
              p.querySelector('.mo-xp__specs').innerHTML = specs.map((x) => `<li>${icon('check')}${esc(x)}</li>`).join('');
            },
          });
          return () => { ex.destroy(); panel.remove(); };
        },
        code: (c) => {
          const w = XP_W[c.lang];
          const opts = [+c.dur !== 0.6 ? `duration: ${c.dur}` : '', c.ease !== 'expo.out' ? `ease: '${c.ease}'` : '', !c.shared ? 'shared: false' : '', !c.backdrop ? 'backdrop: false' : ''];
          return [
            JS(`import { expand } from '@gecko-ui-kit/motion'

expand('.bike', '.bike-panel', {${opts.filter(Boolean).map((x) => `\n  ${x},`).join('')}
  // one panel for every card: put this card's details in before it opens
  fill: (panel, card) => {
    const bike = bikes[card.dataset.i]
    panel.querySelector('h3').textContent = bike.name
    panel.querySelector('.price').textContent = bike.price
    panel.querySelector('img').src = bike.photo
  },
})`),
            HTML(`<button class="bike" data-i="0">${c.shared ? `
  <img data-expand="photo" src="click-125.jpg" alt="">   <!-- same data-expand = flies across -->
  <b data-expand="name">Click 125</b>
  <b class="price" data-expand="price">฿350</b>` : `
  <img src="click-125.jpg" alt="">
  <b>Click 125</b>
  <b class="price">฿350</b>`}
</button>
…

<!-- the detail panel: put it at the end of <body> -->
<div class="bike-panel" hidden aria-label="${w.label}">
  <img${c.shared ? ' data-expand="photo"' : ''} alt="">
  <button data-close aria-label="${w.close}">✕</button>
  <h3${c.shared ? ' data-expand="name"' : ''}></h3>
  <b class="price"${c.shared ? ' data-expand="price"' : ''}></b>
  <p>…</p>
  <button class="gk-btn gk-btn--primary">${w.book}</button>
</div>`),
            CSS(`/* photos need a size before they load, so the panel can be measured */
.bike-panel img { width: 100%; aspect-ratio: 16 / 9; object-fit: cover; }${c.backdrop ? '' : `
/* backdrop: false — nothing dims, the page stays visible around the panel */`}`),
          ];
        },
      },
      {
        title: 'Where the panel sits',
        desc: 'The card grows to wherever the panel is placed: a centred sheet, a side panel or the full screen. On phones it is full screen by default.',
        stage: { height: 320 },
        controls: [{ type: 'seg', key: 'spot', label: 'Panel', options: [['centre', 'Centre'], ['side', 'Side'], ['full', 'Full screen']], value: 'side' }],
        html: (c) => `<div class="mo-xp mo-xp--tasks">${XP_TASKS.map(([t, st, h, , due]) => `<article class="gk-card mo-xp__task" style="--gk-c:var(--gk-hue-${h})">
            <span class="mo-xp__dot" data-expand="dot"></span><b data-expand="title">${t}</b><small>${icon('clock')} ${due}</small><span class="mo-xp__st">${st}</span></article>`).join('')}</div>
          <div class="mo-xp__panel mo-xp__panel--task" hidden aria-label="Task" style="${XP_SPOTS[c.spot]}">
            <div class="mo-xp__in"><div class="mo-xp__headrow"><span class="mo-xp__dot" data-expand="dot"></span><h3 data-expand="title"></h3><button type="button" class="gk-iconbtn gk-iconbtn--sm" data-close aria-label="Close">${icon('close')}</button></div>
            <p class="mo-xp__desc"></p><p class="mo-xp__due"></p>${C.btn('Mark as done', { icon: 'check', block: true })}</div>
          </div>`,
        mount: (stage) => {
          const panel = stage.querySelector('.mo-xp__panel');
          document.body.append(panel);
          const ex = M.expand(stage.querySelectorAll('.mo-xp__task'), panel, {
            fill: (p, card) => {
              const [t, st, h, d, due] = XP_TASKS[[...card.parentNode.children].indexOf(card)];
              p.style.setProperty('--gk-c', `var(--gk-hue-${h})`);
              p.querySelector('h3').textContent = t;
              p.querySelector('.mo-xp__desc').textContent = d;
              p.querySelector('.mo-xp__due').innerHTML = `${icon('clock')} ${due} · ${st}`;
            },
          });
          return () => { ex.destroy(); panel.remove(); };
        },
        code: (c) => [
          JS(`import { expand } from '@gecko-ui-kit/motion'

expand('.task', '.task-panel', { fill: (panel, card) => { … } })   // cards that are not buttons get role="button"`),
          CSS(c.spot === 'centre' ? `/* the default: a centred sheet (full screen on phones) */
.task-panel { --gk-expand-w: 640px; }` : c.spot === 'side' ? `/* a side panel instead of the centred sheet */
.task-panel { left: auto; right: 16px; top: 16px; bottom: 16px; transform: none;
  width: min(420px, calc(100vw - 32px)); max-height: none; }` : `/* full screen on every screen size */
.task-panel { left: 0; top: 0; transform: none; width: 100%; height: 100%;
  max-height: none; border-radius: 0; }`),
        ],
      },
    ],
    api: [
      ['expand(cards, panel, options)', 'A click (or Enter / Space) on one of <code>cards</code> grows it into <code>panel</code>. Returns <code>{ open(card), close(), toggle(card), isOpen, card, refresh(), destroy() }</code>.'],
      ['fill(panel, card)', 'Called just before it opens: put that card’s details into the panel, so one panel serves every card.'],
      ['data-expand="name"', 'Parts with the same name in the card and the panel fly between the two. Photos and boxes stretch; text grows to its new size.'],
      ['duration · ease', 'Seconds to open (0.6; closing takes 0.8 of it) and how the surface grows (<code>\'expo.out\'</code>).'],
      ['shared · backdrop · lock · trigger · content', 'Fly the shared parts (true), dim the page (true), stop the page scrolling (true), open on click (true; false = call <code>open(card)</code> yourself), what rises in (default the panel’s children).'],
      ['onOpen · onClose · onOpened · onClosed', 'Called with the card when it starts to open or close, and when the animation has finished.'],
    ],
    notes: '<p>The panel is a dialog: it gets <code>role="dialog"</code> and <code>aria-modal</code>, focus moves into it, Tab stays inside, and Esc, a click on the dimmed page or any <code>[data-close]</code> closes it; focus then returns to the card. Cards that are not buttons or links become keyboard buttons. Put the panel at the end of <code>&lt;body&gt;</code> (not inside anything with a transform), and give photos a size before they load. With reduced motion the panel just appears and goes.</p>',
  },
  ripple: {
    title: 'Ripple',
    lead: 'Press a button, a row or a card and <b>a ring of colour spreads out from the spot you touched</b>, filling it, then fades as you let go. Keep holding and it stays filled until you release. It makes every tap feel answered, which matters most on phones.',
    examples: [
      {
        title: 'Buttons',
        desc: 'Press and hold, or tap quickly. Tab to a button and press Enter or Space: the ripple starts from the middle.',
        stage: { height: 200 },
        controls: [
          { type: 'seg', key: 'tone', label: 'Colour', options: [['text', 'Text colour'], ['accent', 'Accent'], ['custom', 'Custom']], value: 'text' },
          { type: 'color', key: 'color', label: 'Custom colour', value: '#e25577' },
          { type: 'range', key: 'opacity', label: 'Strength', min: 0.08, max: 0.5, step: 0.02, value: 0.22 },
          { type: 'range', key: 'dur', label: 'Spread', min: 0.25, max: 1.2, step: 0.05, value: 0.55, unit: ' s' },
          { type: 'switch', key: 'center', label: 'Always from the middle', value: false },
        ],
        html: () => `<div class="mo-rp">${C.btn('Book a bike', { variant: 'primary', icon: 'moto' })}${C.btn('Add to list', { icon: 'plus' })}${C.btn('Share', { variant: 'ghost', icon: 'external' })}<button type="button" class="gk-iconbtn" aria-label="Favourite">${icon('heart')}</button></div>`,
        mount: (stage, c) => {
          const color = c.tone === 'accent' ? 'var(--gk-accent)' : c.tone === 'custom' ? c.color : null;
          const r = M.ripple(stage.querySelectorAll('.mo-rp > *'), { color, opacity: +c.opacity, duration: +c.dur, center: c.center });
          return () => r.destroy();
        },
        code: (c) => {
          const color = c.tone === 'accent' ? "'var(--gk-accent)'" : c.tone === 'custom' ? `'${c.color}'` : '';
          const opts = [color ? `color: ${color}` : '', +c.opacity !== 0.22 ? `opacity: ${c.opacity}` : '', +c.dur !== 0.55 ? `duration: ${c.dur}` : '', c.center ? 'center: true' : ''].filter(Boolean);
          return [
            JS(`import { ripple } from '@gecko-ui-kit/motion'

ripple('.gk-btn, .gk-iconbtn'${opts.length ? `, { ${opts.join(', ')} }` : ''})`),
            CSS(`/* or set the colour once for the whole app */
.gk-btn { --gk-ripple-c: ${c.tone === 'accent' ? 'var(--gk-accent)' : c.tone === 'custom' ? c.color : 'currentColor'}; }${c.tone !== 'custom' ? `   /* or your own: ${c.color} */` : ''}`),
          ];
        },
      },
      {
        title: 'List rows',
        desc: 'One call covers every row in the list, also rows added later. Add a row, then press it.',
        stage: { height: 330 },
        controls: [
          { type: 'seg', key: 'tone', label: 'Colour', options: [['text', 'Text colour'], ['accent', 'Accent']], value: 'accent' },
          { type: 'button', key: 'add', label: 'Add a row', icon: 'plus', run: (stage) => {
            const ul = stage.querySelector('.mo-rp-list'), n = ul.children.length;
            ul.insertAdjacentHTML('beforeend', `<li><button type="button" class="mo-rp-row"><i style="--gk-c:var(--gk-hue-violet)">${icon('moto')}</i><span><b>Fino Retro ${n - 2}</b><small>New booking</small></span>${icon('chevR')}</button></li>`);
            M.rise(ul.lastElementChild);
          } },
        ],
        html: () => `<ul class="mo-rp-list">${RP_ROWS.map(([t, d, h]) => `<li><button type="button" class="mo-rp-row"><i style="--gk-c:var(--gk-hue-${h})">${icon('moto')}</i><span><b>${t}</b><small>${d}</small></span>${icon('chevR')}</button></li>`).join('')}</ul>`,
        mount: (stage, c) => { const r = M.ripple(stage.querySelector('.mo-rp-list'), { items: '.mo-rp-row', color: c.tone === 'accent' ? 'var(--gk-accent)' : null, opacity: 0.14 }); return () => r.destroy(); },
        code: (c) => [JS(`import { ripple } from '@gecko-ui-kit/motion'

// rows inside the list ripple, including rows you add later
ripple('.bookings', { items: '.row', ${c.tone === 'accent' ? "color: 'var(--gk-accent)', " : ''}opacity: 0.14 })`)],
      },
    ],
    api: [
      ['ripple(targets, options)', 'Pressing a target (or an <code>items</code> match inside it) spreads a ripple from the pointer. Returns <code>{ els, play(el, x, y), destroy() }</code>; <code>play()</code> starts one yourself and returns a function that lets it fade.'],
      ['items', 'A selector inside each target: matches ripple, including ones added later.'],
      ['color · opacity · duration', 'Colour (default the text colour, or <code>--gk-ripple-c</code>), strength (0.22) and seconds to fill (0.55).'],
      ['center · keys', 'Always start from the middle (false). Enter / Space start a ripple from the middle (true).'],
    ],
    notes: '<p>The ripple is drawn in its own layer (<code>.gk-ripple</code>) that copies the element’s rounded corners, so the element keeps its own overflow, shadows and badges. An element with <code>position: static</code> gets <code>position: relative</code>. Disabled elements do not ripple. It is decoration only: screen readers hear nothing. With reduced motion nothing spreads.</p>',
  },
  stack: {
    title: 'Stack cards',
    lead: 'As you scroll, <b>each card slides up and settles on top of the one before it</b>, like a deck being dealt onto a pile. A thin edge of every earlier card stays visible, and the cards underneath shrink back and dim the more cards cover them. It follows your scroll exactly.',
    examples: [
      {
        title: 'How it works',
        desc: 'Scroll inside the box.',
        stage: { height: 440, pad: false },
        controls: [
          { type: 'seg', key: 'lang', label: 'Language', options: [['en', 'English'], ['th', 'ไทย']], value: 'en' },
          { type: 'range', key: 'top', label: 'Stops at', min: 0, max: 80, step: 4, value: 24, unit: ' px' },
          { type: 'range', key: 'peek', label: 'Edge that shows', min: 0, max: 30, step: 2, value: 12, unit: ' px' },
          { type: 'range', key: 'shrink', label: 'Shrink', min: 0, max: 0.1, step: 0.01, value: 0.04 },
          { type: 'range', key: 'dim', label: 'Dim', min: 0, max: 0.6, step: 0.05, value: 0.25 },
        ],
        html: (c) => `<div class="mo-st"><p class="mo-st__hint">${c.lang === 'th' ? 'เลื่อนลง ↓' : 'Scroll down ↓'}</p><div class="mo-st__list">${ST_STEPS[c.lang].map(([t, d, ic, h], i) => `<article class="gk-card mo-st__card" style="--gk-c:var(--gk-hue-${h})"><span class="mo-st__n">${i + 1}</span><span class="mo-st__ic">${icon(ic)}</span><h4>${t}</h4><p>${d}</p></article>`).join('')}</div><p class="mo-st__end">${c.lang === 'th' ? 'พร้อมแล้ว ไปกันเลย' : 'That’s all. See you on the road!'}</p></div>`,
        mount: (stage, c) => { const s = M.stackCards(stage.querySelector('.mo-st__list'), { top: +c.top, peek: +c.peek, shrink: +c.shrink, dim: +c.dim }); return () => s.destroy(); },
        code: (c) => {
          const opts = [+c.top !== 24 ? `top: ${c.top}` : '', +c.peek !== 12 ? `peek: ${c.peek}` : '', +c.shrink !== 0.04 ? `shrink: ${c.shrink}` : '', +c.dim !== 0.25 ? `dim: ${c.dim}` : ''].filter(Boolean);
          return [
            JS(`import { stackCards } from '@gecko-ui-kit/motion'

stackCards('.steps'${opts.length ? `, { ${opts.join(', ')} }` : ''})`),
            HTML(`<div class="steps">
${ST_STEPS[c.lang].map(([t]) => `  <article class="gk-card">${t}…</article>`).join('\n')}
</div>`),
            CSS(`/* cards stack inside whatever scrolls: the page or a box */
.steps { display: grid; gap: 24px; padding-bottom: 40vh; }   /* room to scroll the last card up */`),
          ];
        },
      },
    ],
    api: [
      ['stackCards(list, options)', 'Cards in <code>list</code> stick one above the other as you scroll. Returns <code>{ els, refresh(), destroy() }</code>; <code>refresh()</code> after you add or remove cards.'],
      ['items', 'The cards: a selector inside the list, or elements. Default: the list’s children.'],
      ['top · peek', 'Where the first card stops, in px from the top of the scrolling area (24; add your header’s height), and how much of each earlier card stays visible (12).'],
      ['shrink · dim', 'How much smaller (0.04) and darker (0.25) a card gets for each card lying on it.'],
    ],
    notes: '<p>It uses <code>position: sticky</code>, so it works in the page or in any box that scrolls, and nothing runs between scrolls. Do not put <code>overflow: hidden</code> on anything between the cards and the scrolling box, or sticky stops working. Give the list room below the last card. With reduced motion the cards still stack but do not shrink or dim.</p>',
  },
  pull: {
    title: 'Pull to refresh',
    lead: 'At the top of a list, <b>drag down</b>: the list follows with a growing resistance while a round badge fills. Past the line it pops and says “Release”; let go and it spins while your data loads, shows a tick, and slides back. Made for phone lists like bookings and tasks.',
    examples: [
      {
        title: 'Bookings',
        desc: 'Drag the list down with the mouse (on a phone, with your finger) and let go past the line. Or press <b>Refresh</b>.',
        stage: { height: 460 },
        controls: [
          { type: 'seg', key: 'lang', label: 'Language', options: [['en', 'English'], ['th', 'ไทย']], value: 'en' },
          { type: 'range', key: 'distance', label: 'Pull needed', min: 50, max: 140, step: 5, value: 80, unit: ' px' },
          { type: 'range', key: 'wait', label: 'Pretend loading', min: 0.3, max: 3, step: 0.1, value: 1.2, unit: ' s' },
          { type: 'color', key: 'color', label: 'Colour', value: '#5b4cf0' },
          { type: 'button', key: 'refresh', label: 'Refresh', icon: 'refresh', run: (stage) => stage.__pull?.refresh() },
        ],
        html: (c) => `<div class="mo-pl"${c.color !== '#5b4cf0' ? ` style="--gk-pull-c:${c.color}"` : ''}><div class="mo-pl__bar"><b>${PL_W[c.lang].title}</b></div><div class="mo-pl__scroll"><ul class="mo-pl__list">${RP_ROWS.map(([t, d, h]) => plRow(t, d, h)).join('')}${RP_ROWS.map(([t, d, h]) => plRow(t, d, h)).join('')}</ul></div></div>`,
        mount: (stage, c) => {
          const w = PL_W[c.lang], list = stage.querySelector('.mo-pl__list');
          let n = 0;
          const p = M.pullRefresh(list, {
            mouse: true, distance: +c.distance, words: { pull: w.pull, release: w.release, busy: w.busy, done: w.done },
            onRefresh: () => new Promise((r) => setTimeout(() => {
              list.querySelector('.gk-pull').insertAdjacentHTML('afterend', plRow(w.news[n++ % w.news.length], c.lang === 'th' ? 'เมื่อสักครู่' : 'Just now', 'violet'));
              M.rise(list.children[1]);
              r();
            }, +c.wait * 1000)),
          });
          stage.__pull = p;
          return () => { p.destroy(); delete stage.__pull; };
        },
        code: (c) => {
          const w = PL_W[c.lang];
          const opts = [+c.distance !== 80 ? `distance: ${c.distance}` : '', c.lang === 'th' ? `words: { pull: '${w.pull}', release: '${w.release}', busy: '${w.busy}', done: '${w.done}' }` : ''].filter(Boolean);
          return [
            JS(`import { pullRefresh } from '@gecko-ui-kit/motion'

const pull = pullRefresh('.bookings', {${opts.map((x) => `\n  ${x},`).join('')}
  // return a promise: the badge spins until it settles (in this demo the "loading" takes ${c.wait} s)
  onRefresh: () => fetch('/api/bookings').then((r) => r.json()).then(render),
})

refreshButton.onclick = () => pull.refresh()   // the same thing without dragging`),
            CSS(`.bookings-box { height: 100%; overflow-y: auto; }   /* the box that scrolls */${c.color !== '#5b4cf0' ? `
.bookings { --gk-pull-c: ${c.color}; }` : ''}`),
          ];
        },
      },
    ],
    api: [
      ['pullRefresh(list, options)', 'Dragging <code>list</code> down while its scrolling box is at the top refreshes it. Returns <code>{ refresh(), busy, destroy() }</code>.'],
      ['onRefresh()', 'Runs when you let go past the line, or on <code>refresh()</code>. Return a promise: the badge spins until it settles (an error ends it too).'],
      ['distance · max · rest', 'Pull needed to refresh (80 px), the furthest the list moves (130) and where it waits while loading (64).'],
      ['mouse · words', 'Also pull with a mouse drag (false; touch always works). Labels: <code>{ pull, release, busy, done }</code>.'],
      ['--gk-pull-c', 'The badge colour (default <code>--gk-accent</code>).'],
    ],
    notes: '<p>The list’s children move down and the badge (<code>.gk-pull</code>) is added inside the list, which gets <code>position: relative</code> and <code>overscroll-behavior: contain</code> so the browser’s own pull-to-refresh does not fire as well. Screen readers hear “Refreshing…” and “Updated”, and <code>aria-busy</code> is set while it loads; give keyboard and screen reader users a Refresh button that calls <code>refresh()</code>. With reduced motion nothing slides or spins.</p>',
  },
  typewriter: {
    title: 'Typewriter',
    lead: 'Text appears <b>letter by letter</b> behind a caret, with a slightly uneven, human rhythm. With several phrases it types one, waits, deletes it and types the next. Thai vowels and tone marks arrive together with their letter, and screen readers hear the whole text once, never single letters.',
    examples: [
      {
        title: 'Hero line',
        desc: 'The last words keep changing. Try <b>Select &amp; clear</b>: the phrase is selected like in an editor, then cleared at once.',
        stage: { height: 220 },
        controls: [
          { type: 'seg', key: 'lang', label: 'Language', options: [['en', 'English'], ['th', 'ไทย']], value: 'en' },
          { type: 'seg', key: 'caret', label: 'Caret', options: [['bar', 'Bar'], ['block', 'Block'], ['underscore', 'Underscore'], ['none', 'None']], value: 'bar' },
          { type: 'seg', key: 'erase', label: 'Delete by', options: [['backspace', 'Backspace'], ['select', 'Select & clear']], value: 'backspace' },
          { type: 'range', key: 'speed', label: 'Seconds per letter', min: 0.02, max: 0.15, step: 0.01, value: 0.06, unit: ' s' },
          { type: 'range', key: 'hold', label: 'Wait before deleting', min: 0.5, max: 3, step: 0.1, value: 1.6, unit: ' s' },
          { type: 'switch', key: 'loop', label: 'Loop', value: true },
          { type: 'switch', key: 'rm', label: 'Reduced motion', value: false },
        ],
        html: (c) => `<p class="cp-tw-hero">${esc(TW_T[c.lang].lead)} <span class="cp-tw-word"></span></p>`,
        mount: (stage, c) => {
          M.reduceMotion(c.rm ? true : null);
          const tw = M.typewriter(stage.querySelector('.cp-tw-word'), { phrases: TW_T[c.lang].phrases, locale: c.lang, caret: c.caret === 'none' ? false : c.caret, erase: c.erase, speed: c.speed, hold: c.hold, loop: c.loop });
          return () => { tw.destroy(); M.reduceMotion(null); };
        },
        code: (c) => {
          const T = TW_T[c.lang], o = twOpts(c, c.lang === 'th' ? ["locale: 'th'"] : []);
          return [
            JS(`import { typewriter${c.rm ? ', reduceMotion' : ''} } from '@gecko-ui-kit/motion'
${c.rm ? `
reduceMotion(true)   // each phrase appears whole, no typing
` : ''}
const tw = typewriter('#what', {
  phrases: [${T.phrases.map(q).join(', ')}],${o.length ? '\n  ' + o.join(',\n  ') + ',' : ''}
})
// tw.pause() · tw.play() · tw.set(['new', 'phrases']) · tw.destroy()`),
            HTML(`<p class="hero">${esc(T.lead)} <span id="what"></span></p>

<!-- typewriter() fills #what with
  <span class="gk-tw__sr">${esc(new Intl.ListFormat(c.lang, { type: 'conjunction' }).format(T.phrases))}</span>   ← what screen readers hear
  <span class="gk-tw__vis" aria-hidden="true">…the typed letters and the caret…</span> -->`),
            CSS(`/* .gk-tw and the caret come from @gecko-ui-kit/motion/motion.css */
.hero { font-size: 34px; font-weight: 800; }
.hero .gk-tw { color: var(--gk-accent); }
.gk-tw { --gk-tw-caret: var(--gk-accent); }${c.erase === 'select' ? '\n.tw { --gk-tw-sel: var(--gk-accent-soft); }   /* the selection before it clears */' : ''}`),
          ];
        },
      },
      {
        title: 'A reply that types itself',
        desc: 'One phrase, typed once, like an assistant answering. Commas and full stops get a short pause. Press <b>Replay</b> to type it again.',
        stage: { height: 230 },
        controls: [
          { type: 'text', key: 'text', label: 'Text', value: TW_T.en.reply },
          { type: 'range', key: 'speed', label: 'Seconds per letter', min: 0.01, max: 0.1, step: 0.005, value: 0.03, unit: ' s' },
          { type: 'range', key: 'jitter', label: 'Uneven rhythm', min: 0, max: 1, step: 0.1, value: 0.6 },
          { type: 'switch', key: 'caret', label: 'Caret', value: true },
        ],
        html: () => `<div class="cp-tw-chat"><span class="cp-tw-chat__av">${icon('sparkle')}</span><p class="cp-tw-chat__msg"></p></div>`,
        mount: (stage, c) => {
          const tw = M.typewriter(stage.querySelector('.cp-tw-chat__msg'), { phrases: [c.text], loop: false, speed: c.speed, jitter: c.jitter, caret: c.caret ? 'block' : false, delay: 0.5 });
          return () => tw.destroy();
        },
        code: (c) => [
          JS(`import { typewriter } from '@gecko-ui-kit/motion'

typewriter(message, {
  phrases: [${q(c.text)}],
  loop: false,            // type once and stay
  speed: ${c.speed},${+c.jitter !== 0.6 ? `\n  jitter: ${c.jitter},          // ${+c.jitter === 0 ? 'an even, machine rhythm' : 'how uneven the rhythm is'}` : ''}
  caret: ${c.caret ? "'block'" : 'false'},
})`),
          HTML(`<p class="message"></p>`),
        ],
      },
    ],
    api: [
      ['typewriter(el, options)', 'Type into <code>el</code>. Returns a handle. Phrases come from <code>phrases</code>, else <code>data-words="a|b|c"</code>, else the element’s own text.'],
      ['speed · jitter · eraseSpeed', 'Seconds per letter while typing (0.06), how uneven the rhythm is (0–1, 0.6) and seconds per letter while deleting (0.03). Runs on the GSAP clock, so <code>speed()</code> from this package scales it too.'],
      ['hold · gap · delay · loop', 'Seconds a finished phrase stays (1.6), seconds of empty caret before the next (0.35), before the first letter (0.3), and whether to start over after the last phrase (true).'],
      ['erase', "<code>'backspace'</code> deletes letter by letter; <code>'select'</code> selects the phrase (<code>--gk-tw-sel</code>) and clears it at once."],
      ['caret', "<code>'bar'</code>, <code>'block'</code>, <code>'underscore'</code> or <code>false</code>. Colour: <code>--gk-tw-caret</code>. It blinks while waiting and stays solid while typing."],
      ['locale · label · whenVisible · onPhrase(i, text)', 'Language for letter splitting and the screen-reader list, your own screen-reader text, pause while off screen (true), and a callback when a phrase is complete.'],
      ['tw.play() · tw.pause() · tw.restart() · tw.set(phrases) · tw.destroy()', 'Control it later. <code>set()</code> deletes the current phrase and types the new list; <code>destroy()</code> puts the original content back.'],
    ],
    notes: '<p>Screen readers hear the text once from a hidden copy (several phrases become a list such as “websites, mobile apps, and online shops”), while the typed letters and caret are <code>aria-hidden</code>. Typing pauses while the element is off screen. With reduced motion each phrase appears whole, the caret stops blinking, and the next phrase replaces it after the same wait.</p>',
  },
  rotator: {
    title: 'Word rotator',
    lead: 'One word in a sentence keeps changing: the old word leaves, the new one <b>rolls into the same slot</b>, and the slot’s <b>width glides</b> to fit with a small overshoot, so the rest of the sentence moves over smoothly instead of jumping.',
    examples: [
      {
        title: 'Headline',
        desc: 'Pick how the word changes. <b>Letters</b> rolls each letter up one after another.',
        stage: { height: 220 },
        controls: [
          { type: 'seg', key: 'lang', label: 'Language', options: [['en', 'English'], ['th', 'ไทย']], value: 'en' },
          { type: 'seg', key: 'effect', label: 'Change', options: [['roll', 'Roll'], ['drop', 'Drop'], ['slide', 'Slide'], ['blur', 'Blur'], ['letters', 'Letters']], value: 'roll' },
          { type: 'switch', key: 'pill', label: 'Highlight box', value: true },
          { type: 'range', key: 'every', label: 'Each word stays', min: 1, max: 5, step: 0.1, value: 2.2, unit: ' s' },
          { type: 'range', key: 'duration', label: 'Change takes', min: 0.2, max: 1.4, step: 0.05, value: 0.6, unit: ' s' },
          { type: 'switch', key: 'rm', label: 'Reduced motion', value: false },
          { type: 'button', key: 'next', label: 'Next word', icon: 'chevR', primary: true, run: (stage) => stage.querySelector('.gk-rot')?.__r?.next() },
        ],
        html: (c) => { const T = RT_T[c.lang]; return `<h2 class="cp-rot-title">${esc(T.before)} <span class="cp-rot-word${c.pill ? ' gk-rot--pill' : ''}"></span> ${esc(T.after)}</h2>`; },
        mount: (stage, c) => {
          M.reduceMotion(c.rm ? true : null);
          const el = stage.querySelector('.cp-rot-word');
          const r = M.rotator(el, { words: RT_T[c.lang].words, effect: c.effect, every: c.every, duration: c.duration, locale: c.lang });
          el.__r = r;
          return () => { r.destroy(); M.reduceMotion(null); };
        },
        code: (c) => {
          const T = RT_T[c.lang];
          const o = [c.effect !== 'roll' ? `effect: '${c.effect}'` : '', +c.every !== 2.2 ? `every: ${c.every}` : '', +c.duration !== 0.6 ? `duration: ${c.duration}` : '', c.lang === 'th' ? "locale: 'th'" : ''].filter(Boolean);
          return [
            JS(`import { rotator${c.rm ? ', reduceMotion' : ''} } from '@gecko-ui-kit/motion'
${c.rm ? `
reduceMotion(true)   // the word just changes, no rolling
` : ''}
const r = rotator('#vehicle', {
  words: [${T.words.map(q).join(', ')}],${o.length ? '\n  ' + o.join(',\n  ') + ',' : ''}
})
nextButton.addEventListener('click', () => r.next())   // r.pause() · r.play() · r.go(2)`),
            HTML(`<h2>${esc(T.before)} <span id="vehicle"${c.pill ? ' class="gk-rot--pill"' : ''}>${esc(T.words[0])}</span> ${esc(T.after)}</h2>

<!-- screen readers hear: "${esc(T.before)} ${esc(new Intl.ListFormat(c.lang, { type: 'conjunction' }).format(T.words))} ${esc(T.after)}" -->`),
            CSS(c.pill ? `/* .gk-rot--pill comes from @gecko-ui-kit/motion/motion.css */
.gk-rot--pill { --gk-rot-bg: var(--gk-accent-soft); --gk-rot-c: var(--gk-accent); }` : `/* .gk-rot comes from @gecko-ui-kit/motion/motion.css; colour the word yourself */
#vehicle { color: var(--gk-accent); }`),
          ];
        },
      },
      {
        title: 'Inside a sentence',
        desc: 'Left-aligned text: the words after the slot slide along as it grows and shrinks. Type your own words, separated by commas.',
        stage: { height: 200 },
        controls: [
          { type: 'text', key: 'words', label: 'Words (comma separated)', value: 'breakfast, lunch, dinner, late-night coffee' },
          { type: 'seg', key: 'effect', label: 'Change', options: [['roll', 'Roll'], ['slide', 'Slide'], ['blur', 'Blur']], value: 'slide' },
          { type: 'range', key: 'every', label: 'Each word stays', min: 1, max: 5, step: 0.1, value: 1.8, unit: ' s' },
        ],
        html: (c) => `<div class="cp-rot-card"><b>Riverside Café</b><p>Open for <span class="cp-rot-inline"></span> every day, right by the river.</p></div>`,
        mount: (stage, c) => {
          const r = M.rotator(stage.querySelector('.cp-rot-inline'), { words: listOf(c.words, ['breakfast']), effect: c.effect, every: c.every });
          return () => r.destroy();
        },
        code: (c) => [
          JS(`import { rotator } from '@gecko-ui-kit/motion'

rotator('#meal', {
  words: [${listOf(c.words, ['breakfast']).map(q).join(', ')}],
  effect: '${c.effect}',
  every: ${c.every},
})`),
          HTML(`<p>Open for <span id="meal"></span> every day, right by the river.</p>`),
        ],
      },
    ],
    api: [
      ['rotator(el, options)', 'Turn <code>el</code> into a changing word. Words come from <code>words</code>, else <code>data-words="a|b|c"</code>, else its child elements’ text. Returns a handle.'],
      ['effect', "<code>'roll'</code> (up), <code>'drop'</code> (down), <code>'slide'</code> (sideways), <code>'blur'</code> (into focus) or <code>'letters'</code> (letter by letter, <code>stagger</code> 0.03)."],
      ['every · duration · ease', 'Seconds each word stays (2.2), seconds the change takes (0.6) and the landing ease (<code>back.out(1.6)</code>, a small overshoot). The width uses its own soft overshoot.'],
      ['auto · whenVisible · locale · label · onChange(i, word)', 'Change by itself (true), pause while off screen (true), the language of the screen-reader list, your own screen-reader text, and a callback.'],
      ['r.next() · r.go(i) · r.play() · r.pause() · r.set(words) · r.destroy()', 'Control it from code. <code>destroy()</code> puts the original content back.'],
      ['rot--pill · --gk-rot-bg · --gk-rot-c · --gk-rot-lh', 'A soft highlight box behind the word and its colours; line height inside the slot (1.2).'],
    ],
    notes: '<p>Screen readers hear the sentence once with every word as a list (“Rent a scooter, city bike, e-bike, and mountain bike by the hour”); the moving words are <code>aria-hidden</code>, so nothing is announced on each change. It pauses while off screen; offer <code>r.pause()</code> if it sits next to text people need to read for a while. With reduced motion the word simply changes.</p>',
  },
  shine: {
    title: 'Shine text',
    lead: 'A slanted <b>band of light</b> sweeps across the letters, like light catching a shiny sign. It can repeat with a rest in between, sweep once when it scrolls into view, or when the pointer arrives. The text stays real text: selectable and read normally.',
    examples: [
      {
        title: 'Headline',
        desc: '<b>Gradient</b> paints the letters in the brand colours with a white glint; <b>Ink</b> is soft grey with a band of full ink; <b>Own colour</b> keeps the text colour.',
        stage: { height: 230 },
        controls: [
          { type: 'seg', key: 'look', label: 'Look', options: [['gradient', 'Gradient'], ['ink', 'Ink'], ['color', 'Own colour']], value: 'gradient' },
          { type: 'seg', key: 'trigger', label: 'When', options: [['loop', 'Repeat'], ['view', 'On view'], ['hover', 'On hover']], value: 'loop' },
          { type: 'range', key: 'duration', label: 'Sweep takes', min: 0.5, max: 3, step: 0.1, value: 1.4, unit: ' s' },
          { type: 'range', key: 'rest', label: 'Rest between', min: 0, max: 4, step: 0.1, value: 1.8, unit: ' s' },
          { type: 'range', key: 'angle', label: 'Slant', min: 70, max: 150, step: 5, value: 110, unit: '°' },
          { type: 'range', key: 'width', label: 'Band width', min: 4, max: 24, step: 1, value: 12, unit: '%' },
          { type: 'switch', key: 'rm', label: 'Reduced motion', value: false },
          { type: 'button', key: 'play', label: 'Sweep now', icon: 'sparkle', primary: true, run: (stage) => stage.querySelector('.cp-shine-title')?.__s?.play() },
        ],
        html: (c) => `<h2 class="cp-shine-title${c.look === 'color' ? ' gk-is-color' : ''}"${c.trigger === 'hover' ? ' tabindex="0"' : ''}>Fresh roast,<br>every morning</h2>`,
        mount: (stage, c) => {
          M.reduceMotion(c.rm ? true : null);
          const el = stage.querySelector('.cp-shine-title');
          el.__s = M.shine(el, { look: c.look, trigger: c.trigger, duration: c.duration, repeatDelay: c.rest, angle: c.angle, width: c.width });
          return () => { el.__s.destroy(); M.reduceMotion(null); };
        },
        code: (c) => {
          const o = [c.look !== 'gradient' ? `look: '${c.look}'` : '', c.trigger !== 'loop' ? `trigger: '${c.trigger}'` : '', +c.duration !== 1.4 ? `duration: ${c.duration}` : '',
            +c.rest !== 1.8 ? `repeatDelay: ${c.rest}${c.trigger === 'loop' ? '' : '   // only used with trigger: \'loop\''}` : '', +c.angle !== 110 ? `angle: ${c.angle}` : '', +c.width !== 12 ? `width: ${c.width}` : ''].filter(Boolean);
          return [
            JS(`import { shine${c.rm ? ', reduceMotion' : ''} } from '@gecko-ui-kit/motion'
${c.rm ? `
reduceMotion(true)   // no sweep: the letters just show the base colour
` : ''}
const s = shine('.hero'${o.length ? `, {\n  ${o.join(',\n  ')},\n}` : ''})
// s.play() sweeps once now · s.pause() · s.destroy()`),
            HTML(`<h2 class="hero"${c.trigger === 'hover' ? ' tabindex="0"' : ''}>Fresh roast,<br>every morning</h2>`),
            CSS(`/* .gk-shine and its looks come from @gecko-ui-kit/motion/motion.css */
.hero { font-size: 44px; font-weight: 800; line-height: 1.05; }${c.look === 'gradient' ? `
.hero.shine--gradient { --gk-shine-base: linear-gradient(135deg, var(--gk-accent), var(--gk-hue-rose) 55%, var(--gk-accent)); }   /* change the letters' gradient */` : c.look === 'color' ? `
.hero { color: var(--gk-hue-teal); }   /* the band is a lighter mix of this colour (--gk-shine-c) */` : `
.hero.shine--ink { color: var(--gk-muted); --gk-shine-c: var(--gk-ink); }   /* letters and band */`}`),
          ];
        },
      },
      {
        title: 'Loading shimmer, CSS only',
        desc: 'The <b>Ink</b> look on a status line. Add the classes <code>shine shine--ink shine--loop</code> and CSS repeats the sweep by itself, no script.',
        stage: { height: 180 },
        controls: [
          { type: 'range', key: 'dur', label: 'One cycle', min: 1, max: 6, step: 0.2, value: 2.4, unit: ' s' },
          { type: 'text', key: 'text', label: 'Text', value: 'Brewing your order…' },
        ],
        html: (c) => `<div class="cp-shine-status">${icon('clock')}<span class="gk-shine gk-shine--ink gk-shine--loop" style="--gk-shine-dur:${c.dur}s">${esc(c.text)}</span></div>`,
        code: (c) => [
          HTML(`<span class="gk-shine gk-shine--ink gk-shine--loop" style="--gk-shine-dur: ${c.dur}s">${esc(c.text)}</span>`),
          CSS(`/* all in @gecko-ui-kit/motion/motion.css — reduced motion turns the loop off */
.gk-shine--loop { animation: gk-shine-sweep var(--gk-shine-dur, 3.2s) ease-in-out infinite; }`),
        ],
      },
    ],
    api: [
      ['shine(el, options)', 'Paint the letters with a sweeping band of light. Returns a handle with the GSAP <code>tween</code>.'],
      ['look', "<code>'gradient'</code> (brand gradient + white glint), <code>'ink'</code> (grey letters, ink band: works in light and dark) or <code>'color'</code> (the text's own colour, a lighter band)."],
      ['trigger', "<code>'loop'</code> repeats (paused off screen), <code>'view'</code> sweeps once each time it scrolls into view, <code>'hover'</code> sweeps on pointer or keyboard focus."],
      ['duration · repeatDelay · delay · ease', 'Seconds one sweep takes (1.4), seconds of rest between sweeps (1.8), before the first, and the GSAP ease (<code>power2.inOut</code>).'],
      ['angle · width · color', 'Slant of the band (110°), its width (12, in percent of the sweep layer) and its colour.'],
      ['s.play() · s.pause() · s.destroy()', 'One sweep now, stop, or back to plain text.'],
      ['shine--loop · --gk-shine-dur · --gk-shine-c · --gk-shine-base', 'CSS-only repeat and its cycle length; the band colour; the bottom layer (any <code>background-image</code>).'],
    ],
    notes: '<p>The text stays real text: screen readers read it normally and it can be selected. Browsers that cannot clip a background to text show the plain colour. With reduced motion there is no sweep (the CSS-only loop is switched off too) and the letters show their base colour.</p>',
  },
  highlight: {
    title: 'Highlighter',
    lead: 'Key words get a <b>marker stroke</b> drawn behind them, left to right and one after another, when the paragraph scrolls into view. The stroke has soft, uneven ends so it looks hand-made, and a phrase that wraps gets a stroke on each line. Wrap the words in <code>&lt;mark&gt;</code>.',
    examples: [
      {
        title: 'Our coffee',
        desc: 'Press <b>Replay</b> to draw the strokes again.',
        stage: { height: 240 },
        controls: [
          { type: 'seg', key: 'look', label: 'Look', options: [['marker', 'Marker'], ['underline', 'Underline']], value: 'marker' },
          { type: 'seg', key: 'tone', label: 'Colour', options: [['accent', 'Accent'], ['amber', 'Amber'], ['green', 'Green'], ['rose', 'Rose'], ['sky', 'Sky']], value: 'accent' },
          { type: 'range', key: 'duration', label: 'One stroke takes', min: 0.2, max: 2, step: 0.05, value: 0.8, unit: ' s' },
          { type: 'range', key: 'stagger', label: 'Delay between strokes', min: 0, max: 1, step: 0.05, value: 0.35, unit: ' s' },
          { type: 'switch', key: 'rm', label: 'Reduced motion', value: false },
        ],
        html: () => `<p class="cp-hl-text">${HL_TEXT}</p>`,
        mount: (stage, c) => {
          M.reduceMotion(c.rm ? true : null);
          const h = M.highlighter(stage.querySelector('.cp-hl-text'), { look: c.look, tone: c.tone, duration: c.duration, stagger: c.stagger });
          return () => { h.destroy(); M.reduceMotion(null); };
        },
        code: (c) => {
          const o = [c.look !== 'marker' ? `look: '${c.look}'` : '', c.tone !== 'accent' ? `tone: '${c.tone}'` : '', +c.duration !== 0.8 ? `duration: ${c.duration}` : '', +c.stagger !== 0.35 ? `stagger: ${c.stagger}` : ''].filter(Boolean);
          return [
            JS(`import { highlighter${c.rm ? ', reduceMotion' : ''} } from '@gecko-ui-kit/motion'
${c.rm ? `
reduceMotion(true)   // the words are simply highlighted
` : ''}
// draws when 60% of the paragraph is on screen, once
const hl = highlighter('.story'${o.length ? `, { ${o.join(', ')} }` : ''})
// hl.reset() then hl.play() draws it again`),
            HTML(`<p class="story">${HL_TEXT}</p>`),
            CSS(`/* .gk-hl comes from @gecko-ui-kit/motion/motion.css */
.story mark { --gk-hl-c: ${c.tone === 'accent' ? 'color-mix(in srgb, var(--gk-accent) 30%, transparent)' : `color-mix(in srgb, var(--gk-hue-${c.tone}) 30%, transparent)`}; }   /* or pass color: '…' */${c.look === 'underline' ? '\n.story mark { --gk-hl-h: .32em; }   /* thickness of the underline stroke */' : ''}`),
          ];
        },
      },
      {
        title: 'Draws when you scroll to it',
        desc: 'Scroll inside the box. With <b>Every time</b> on, the strokes disappear when the paragraph leaves and draw again when it comes back.',
        stage: { height: 260, center: false, pad: false, replay: false },
        controls: [
          { type: 'range', key: 'threshold', label: 'On screen before drawing', min: 0.1, max: 1, step: 0.1, value: 0.6, unit: '' },
          { type: 'switch', key: 'again', label: 'Every time', value: false },
        ],
        html: () => `<div class="cp-hl-scroll"><p class="mo-hint">Scroll down ↓</p><div class="cp-hl-gap"></div><p class="cp-hl-text">${HL_TEXT}</p><div class="cp-hl-gap"></div></div>`,
        mount: (stage, c) => {
          const h = M.highlighter(stage.querySelector('.cp-hl-text'), { threshold: c.threshold, once: !c.again, tone: 'amber' });
          return () => h.destroy();
        },
        code: (c) => [
          JS(`import { highlighter } from '@gecko-ui-kit/motion'

highlighter('.story', {
  tone: 'amber',
  threshold: ${c.threshold},   // how much of the paragraph must be on screen
  once: ${!c.again},${c.again ? '        // draw again each time it comes back' : '         // draw only the first time'}
})`),
        ],
      },
    ],
    api: [
      ['highlighter(el, options)', 'Draw a stroke behind every <code>&lt;mark&gt;</code> inside <code>el</code> (or what <code>selector</code> picks). Returns a handle.'],
      ['look · tone · color', "<code>'marker'</code> (behind the words) or <code>'underline'</code>; a theme tone (<code>accent amber green rose sky violet</code>) or any see-through CSS colour."],
      ['trigger · threshold · once', "<code>'view'</code> (when <code>threshold</code> of it, 0.6, is on screen), <code>'now'</code> or <code>'manual'</code>; <code>once: false</code> draws again each time it comes back."],
      ['duration · stagger · delay · ease', 'Seconds one stroke takes (0.8), seconds between strokes (0.35), before the first, and the ease (<code>power2.inOut</code>).'],
      ['hl.play() · hl.reset() · hl.destroy()', 'Draw now, clear the strokes, or remove everything.'],
      ['.gk-hl · --gk-hl-c · --gk-hl-h · --gk-hl-p', 'CSS only: <code>&lt;mark class="gk-hl"&gt;</code> is a still highlight. Colour, stroke height (78%) and how much is drawn (0–100).'],
    ],
    notes: '<p><code>&lt;mark&gt;</code> keeps its meaning, and nothing is hidden from screen readers. Pick a see-through colour so the text stays readable in light and dark. Without the script, or with reduced motion, the words are simply highlighted.</p>',
  },
};
