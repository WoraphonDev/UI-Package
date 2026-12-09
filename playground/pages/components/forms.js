/* Forms pages: the Components section 'forms' in nav.js. Each key is one of its sub-page ids.
   Helpers every Components page uses come from ./shared.js; the data below is only for these pages.
   See kit.js for the page definition format. */
import { M, C, O, icon, esc, people, q } from '../../kit.js';
import { lit, obj, puArt, tabsOf, watch, labelOf, say, TEAMS, rcLit } from './shared.js';
import { formPage } from './form.js';

/* dropdown page data */
const DD_OPTS = [['online', 'Online', 'check'], ['busy', 'Busy', 'clock'], ['away', 'Away', 'moon'], ['focus', 'Focus time', 'bolt'], ['off', 'Off today', 'close']];
const ddOptions = (c) => {
  const o = ([v, l, ic]) => `<option value="${v}"${c.icons ? ` data-icon="${ic}"` : ''}${v === 'busy' ? ' selected' : ''}>${l}</option>`;
  return c.groups
    ? `<optgroup label="Working">\n${DD_OPTS.slice(0, 2).map(o).join('\n')}\n</optgroup>\n<optgroup label="Not around">\n${DD_OPTS.slice(2).map(o).join('\n')}\n</optgroup>`
    : DD_OPTS.map(o).join('\n');
};
const ddSelect = (c) => `<select class="gk-input${c.size ? ' gk-input--sm' : ''}"${c.disabled ? ' disabled' : ''}>${ddOptions(c)}</select>`;

/* Signature pad demo text */
const SIG_T = {
  en: { title: 'Rental agreement', terms: 'I have checked the vehicle, received the keys and agree to return it by the date above in the same condition.', name: 'Full name', agree: 'I agree to the terms', sign: 'Sign below', submit: 'Sign and send', sent: 'Agreement signed', again: 'Sign again', hint: 'Sign here', words: {} },
  th: { title: 'สัญญาเช่า', terms: 'ข้าพเจ้าได้ตรวจสภาพรถ รับกุญแจเรียบร้อย และยินยอมคืนรถตามวันที่ระบุในสภาพเดิม', name: 'ชื่อ–นามสกุล', agree: 'ยอมรับเงื่อนไข', sign: 'เซ็นชื่อด้านล่าง', submit: 'เซ็นและส่ง', sent: 'เซ็นสัญญาแล้ว', again: 'เซ็นใหม่', hint: 'เซ็นชื่อตรงนี้',
    words: { label: 'ลายเซ็น', hint: 'เซ็นชื่อตรงนี้', undo: 'ย้อนเส้นล่าสุด', clear: 'ล้างลายเซ็น', signed: 'เซ็นแล้ว', empty: 'ยังไม่ได้เซ็น', cleared: 'ล้างลายเซ็นแล้ว' } },
};
const puFiles = (n, from = 0) => Promise.all(Array.from({ length: n }, (_, i) => new Promise((res) => puArt(from + i).toBlob((b) => res(new File([b], `photo-${from + i + 1}.jpg`, { type: 'image/jpeg' })), 'image/jpeg', 0.86))));

/** A pretend upload: progress in uneven steps; with `fail`, every third one fails. */
let puCount = 0;
const puFake = (fail) => (file, { progress, signal }) => new Promise((ok, no) => {
  const bad = fail && ++puCount % 3 === 0; let p = 0;
  const t = setInterval(() => {
    p += 0.04 + Math.random() * 0.12; progress(Math.min(p, 1));
    if (bad && p > 0.55) { clearInterval(t); no(new Error('Network error')); }
    else if (p >= 1) { clearInterval(t); ok({ url: URL.createObjectURL(file), name: file.name }); }
  }, 140 + Math.random() * 160);
  signal.addEventListener('abort', () => clearInterval(t));
});
const PU_T = {
  en: { title: 'New listing', name: 'Title', ph: 'e.g. Blue city bike', photos: 'Photos', tip: 'Drag to reorder. The first photo is the cover.', save: 'Save listing', saving: 'Waiting for uploads…', saved: (n) => `Saved with ${n} photos`, words: {} },
  th: { title: 'ประกาศใหม่', name: 'ชื่อประกาศ', ph: 'เช่น จักรยานสีฟ้า', photos: 'รูปภาพ', tip: 'ลากเพื่อสลับลำดับ รูปแรกคือรูปปก', save: 'บันทึกประกาศ', saving: 'รออัปโหลดให้เสร็จ…', saved: (n) => `บันทึกแล้ว มี ${n} รูป`,
    words: { label: 'รูปภาพ', title: 'ลากรูปมาวางตรงนี้', browse: 'หรือแตะเพื่อเลือกรูป', add: 'เพิ่มรูป', drop: 'ปล่อยเพื่อเพิ่ม', hint: (o) => `ไม่เกิน ${o.maxSize} MB ต่อรูป · สูงสุด ${o.max} รูป`, cover: 'รูปปก', remove: 'ลบรูป', retry: 'ลองใหม่', failed: 'อัปโหลดไม่สำเร็จ', uploading: 'กำลังอัปโหลด', waiting: 'รอคิว', done: 'อัปโหลดแล้ว',
      tooBig: (n, mb) => `${n} ใหญ่เกิน ${mb} MB`, wrongType: (n) => `${n} ไม่ใช่ไฟล์รูป`, tooMany: (m) => `เพิ่มได้สูงสุด ${m} รูป`, added: (n) => `เพิ่ม ${n} รูปแล้ว`, removed: (n) => `ลบ ${n} แล้ว`, moved: (n, i, t) => `ย้าย ${n} ไปลำดับที่ ${i} จาก ${t}`, keys: 'Alt + ลูกศร เพื่อย้าย, Delete เพื่อลบ' } },
};

/* Multi-select demo data */
const MS_PEOPLE = () => people.map((p) => ({ value: p.ini.toLowerCase(), label: p.name, sub: p.role, person: p }));
const MS_TAGS = [
  { value: 'design', label: 'Design', color: 'indigo', group: 'Work' }, { value: 'frontend', label: 'Front end', color: 'sky', group: 'Work' },
  { value: 'backend', label: 'Back end', color: 'teal', group: 'Work' }, { value: 'research', label: 'Research', color: 'violet', group: 'Work' },
  { value: 'bug', label: 'Bug', color: 'rose', group: 'Type' }, { value: 'feature', label: 'Feature', color: 'green', group: 'Type' },
  { value: 'chore', label: 'Chore', color: 'slate', group: 'Type' }, { value: 'urgent', label: 'Urgent', color: 'amber', group: 'Type' },
];
const MS_PLAIN = ['Helmet', 'Rain jacket', 'Phone holder', 'Lock', 'Child seat', 'Top box', 'Gloves', 'Charger'];
const MS_T = {
  en: { title: 'New task', name: 'Task', task: 'Fix the login page on phones', who: 'Assign to', whoPh: 'Choose people…', tags: 'Labels', tagsPh: 'Add labels…', save: 'Create task', sent: 'Will send', none: 'nothing yet', words: {} },
  th: { title: 'งานใหม่', name: 'ชื่องาน', task: 'แก้หน้าเข้าสู่ระบบบนมือถือ', who: 'มอบหมายให้', whoPh: 'เลือกคน…', tags: 'ป้ายกำกับ', tagsPh: 'เพิ่มป้าย…', save: 'สร้างงาน', sent: 'จะส่ง', none: 'ยังไม่มี',
    words: { more: 'เพิ่มอีก…', empty: 'ไม่พบรายการ', create: (t) => `สร้าง “${t}”`, remove: 'นำออก', clear: 'ล้างทั้งหมด', added: (l) => `เพิ่ม ${l} แล้ว`, removed: (l) => `นำ ${l} ออกแล้ว`, max: (n) => `เลือกได้สูงสุด ${n}`, count: (n) => `เลือกแล้ว ${n}` } },
};

/* Number stepper demo text */
const ST_T = {
  en: { title: 'Your booking', days: 'Days', daysSub: '฿350 a day', helmets: 'Extra helmets', helmetsSub: '฿40 a day each', total: 'Total', book: 'Book now', done: (t) => `Booked: ${t}`, day: (n) => (n === 1 ? 'day' : 'days'), words: {} },
  th: { title: 'รายการจอง', days: 'จำนวนวัน', daysSub: 'วันละ ฿350', helmets: 'หมวกกันน็อกเพิ่ม', helmetsSub: 'ใบละ ฿40 ต่อวัน', total: 'รวม', book: 'จองเลย', done: (t) => `จองแล้ว ${t}`, day: () => 'วัน',
    words: { label: 'จำนวน', less: 'ลด', more: 'เพิ่ม', min: (n) => `น้อยสุด ${n}`, max: (n) => `มากสุด ${n}` } },
};

/* range slider page data */
const RS_HIST = [3, 6, 11, 17, 22, 26, 23, 19, 15, 17, 20, 16, 12, 10, 8, 7, 6, 5, 4, 4, 3, 2, 2, 1, 2];   // stays in each ฿400 band, ฿0 – ฿10,000
const RS_T = {
  en: { label: 'Price per night', show: (n) => `Show ${n} stays`, words: {} },
  th: { label: 'ราคาต่อคืน', show: (n) => `แสดงที่พัก ${n} แห่ง`, words: { min: 'ต่ำสุด', max: 'สูงสุด', to: 'ถึง' } },
};
const rsBaht = (v) => (v >= 10000 ? '฿10,000+' : `฿${v.toLocaleString('en-US')}`);

/** How many stays fall inside the range (a band counts when its middle is inside, like the bars). */
const rsCount = (lo, hi) => RS_HIST.reduce((n, k, i) => { const mid = (i + 0.5) * 400; return mid >= lo && mid <= hi ? n + k : n; }, 0);
const RS_MARKS = { none: null, every: 2500, list: [0, 1000, 5000, 10000] };

/** Minutes after midnight as a clock time: 540 → '09:00' (or '9:00 AM'). */
const rsClock = (h12) => (m) => {
  const h = Math.floor(m / 60), mm = String(m % 60).padStart(2, '0');
  return h12 ? `${h % 12 || 12}:${mm} ${h % 24 < 12 ? 'AM' : 'PM'}` : `${String(h).padStart(2, '0')}:${mm}`;
};

/* tags input page data */
const TI_EMAIL = /^[^\s@,;]+@[^\s@,;]+\.[^\s@,;]{2,}$/;
const TI_T = {
  en: {
    label: 'Topics', ph: 'Add a topic…', title: 'New article', name: 'Headline', head: 'Five small changes that make booking faster', save: 'Publish', saved: (n) => `Published with ${n} topics`,
    topics: ['design', 'mobile'],
    suggest: ['design', 'mobile', 'payments', 'bookings', 'onboarding', 'accessibility', 'performance', 'search', 'notifications', 'dark mode', 'reports', 'testing'],
    words: {},
  },
  th: {
    label: 'หัวข้อ', ph: 'เพิ่มหัวข้อ…', title: 'บทความใหม่', name: 'พาดหัว', head: 'ห้าเรื่องเล็ก ๆ ที่ทำให้จองได้เร็วขึ้น', save: 'เผยแพร่', saved: (n) => `เผยแพร่แล้ว มี ${n} หัวข้อ`,
    topics: ['ออกแบบ', 'มือถือ'],
    suggest: ['ออกแบบ', 'มือถือ', 'การชำระเงิน', 'การจอง', 'ผู้ใช้ใหม่', 'การเข้าถึง', 'ความเร็ว', 'การค้นหา', 'การแจ้งเตือน', 'โหมดมืด', 'รายงาน', 'การทดสอบ'],
    words: {
      label: 'หัวข้อ', hint: 'กด Enter หรือจุลภาคเพื่อเพิ่ม กด Backspace เพื่อลบอันล่าสุด', remove: (t) => `ลบ ${t}`, added: (t) => `เพิ่ม ${t} แล้ว`, removed: (t) => `ลบ ${t} แล้ว`,
      duplicate: (t) => `มี ${t} อยู่แล้ว`, invalid: (t) => `เพิ่ม “${t}” ไม่ได้`, max: (n) => `เพิ่มได้สูงสุด ${n} หัวข้อ`, suggestions: 'หัวข้อแนะนำ',
    },
  },
};

/* Combobox demo data: countries and Thai provinces (grouped), and a pretend people search */
const CB_COUNTRIES = [
  ['th', 'Thailand', 'Bangkok', 'Asia'], ['jp', 'Japan', 'Tokyo', 'Asia'], ['kr', 'South Korea', 'Seoul', 'Asia'], ['sg', 'Singapore', 'Singapore', 'Asia'],
  ['vn', 'Vietnam', 'Hanoi', 'Asia'], ['my', 'Malaysia', 'Kuala Lumpur', 'Asia'], ['id', 'Indonesia', 'Jakarta', 'Asia'], ['ph', 'Philippines', 'Manila', 'Asia'],
  ['la', 'Laos', 'Vientiane', 'Asia'], ['kh', 'Cambodia', 'Phnom Penh', 'Asia'], ['in', 'India', 'New Delhi', 'Asia'],
  ['de', 'Germany', 'Berlin', 'Europe'], ['fr', 'France', 'Paris', 'Europe'], ['gb', 'United Kingdom', 'London', 'Europe'], ['es', 'Spain', 'Madrid', 'Europe'],
  ['it', 'Italy', 'Rome', 'Europe'], ['nl', 'Netherlands', 'Amsterdam', 'Europe'], ['se', 'Sweden', 'Stockholm', 'Europe'], ['pt', 'Portugal', 'Lisbon', 'Europe'], ['is', 'Iceland', 'Reykjavík', 'Europe'],
  ['us', 'United States', 'Washington', 'Americas'], ['ca', 'Canada', 'Ottawa', 'Americas'], ['mx', 'Mexico', 'Mexico City', 'Americas'], ['br', 'Brazil', 'Brasília', 'Americas'], ['pe', 'Peru', 'Lima', 'Americas'],
  ['au', 'Australia', 'Canberra', 'Oceania & Africa'], ['nz', 'New Zealand', 'Wellington', 'Oceania & Africa'], ['za', 'South Africa', 'Pretoria', 'Oceania & Africa'], ['ma', 'Morocco', 'Rabat', 'Oceania & Africa'], ['ke', 'Kenya', 'Nairobi', 'Oceania & Africa'],
  ['aq', 'Antarctica', 'We don’t ship here yet', 'Oceania & Africa', true],
];
const CB_PROVINCES = [
  ['cnx', 'Chiang Mai', 'เชียงใหม่', 'North'], ['cei', 'Chiang Rai', 'เชียงราย', 'North'], ['lpg', 'Lampang', 'ลำปาง', 'North'], ['nan', 'Nan', 'น่าน', 'North'], ['mhs', 'Mae Hong Son', 'แม่ฮ่องสอน', 'North'],
  ['kkn', 'Khon Kaen', 'ขอนแก่น', 'Northeast'], ['udn', 'Udon Thani', 'อุดรธานี', 'Northeast'], ['nma', 'Nakhon Ratchasima', 'นครราชสีมา', 'Northeast'], ['ubn', 'Ubon Ratchathani', 'อุบลราชธานี', 'Northeast'], ['nkp', 'Nong Khai', 'หนองคาย', 'Northeast'],
  ['bkk', 'Bangkok', 'กรุงเทพมหานคร', 'Central'], ['non', 'Nonthaburi', 'นนทบุรี', 'Central'], ['aya', 'Ayutthaya', 'พระนครศรีอยุธยา', 'Central'], ['lri', 'Lopburi', 'ลพบุรี', 'Central'], ['npt', 'Nakhon Pathom', 'นครปฐม', 'Central'],
  ['cbi', 'Chonburi', 'ชลบุรี', 'East'], ['ryg', 'Rayong', 'ระยอง', 'East'], ['cti', 'Chanthaburi', 'จันทบุรี', 'East'], ['trt', 'Trat', 'ตราด', 'East'],
  ['kri', 'Kanchanaburi', 'กาญจนบุรี', 'West'], ['rbr', 'Ratchaburi', 'ราชบุรี', 'West'], ['pbi', 'Phetchaburi', 'เพชรบุรี', 'West'], ['pkn', 'Prachuap Khiri Khan', 'ประจวบคีรีขันธ์', 'West'],
  ['pkt', 'Phuket', 'ภูเก็ต', 'South'], ['kbi', 'Krabi', 'กระบี่', 'South'], ['sni', 'Surat Thani', 'สุราษฎร์ธานี', 'South'], ['ska', 'Songkhla', 'สงขลา', 'South'], ['pna', 'Phang Nga', 'พังงา', 'South'],
];

/** The list for the first example: countries or provinces, with or without groups. */
const cbPlaces = (c) => (c.list === 'countries' ? CB_COUNTRIES : CB_PROVINCES).map(([value, label, sub, group, disabled]) => ({
  value, label, sub, icon: c.list === 'countries' ? 'plane' : 'pin', ...(c.groups ? { group } : {}), ...(disabled ? { disabled: true } : {}),
}));
const CB_PEOPLE = [
  ['p01', 'Somchai Jaidee', 'สมชาย ใจดี', 'Store manager', 'ผู้จัดการร้าน'], ['p02', 'Suda Rakthai', 'สุดา รักไทย', 'Barista', 'บาริสต้า'],
  ['p03', 'Anan Chaiyo', 'อนันต์ ไชโย', 'Delivery', 'พนักงานส่งของ'], ['p04', 'Pimchanok Saelee', 'พิมพ์ชนก แซ่ลี้', 'Cashier', 'แคชเชียร์'],
  ['p05', 'Kittisak Boonmee', 'กิตติศักดิ์ บุญมี', 'Mechanic', 'ช่างซ่อม'], ['p06', 'Nattaya Srisuk', 'ณัฐธยา ศรีสุข', 'Bookkeeper', 'ฝ่ายบัญชี'],
  ['p07', 'Wichai Thongdee', 'วิชัย ทองดี', 'Delivery', 'พนักงานส่งของ'], ['p08', 'Ploy Kaewmanee', 'พลอย แก้วมณี', 'Barista', 'บาริสต้า'],
  ['p09', 'Thanawat Inta', 'ธนวัฒน์ อินตา', 'Store manager', 'ผู้จัดการร้าน'], ['p10', 'Mali Chanthra', 'มะลิ จันทรา', 'Baker', 'คนทำขนม'],
  ['p11', 'Sakda Phromma', 'ศักดา พรหมมา', 'Mechanic', 'ช่างซ่อม'], ['p12', 'Jintana Wongsa', 'จินตนา วงศ์ษา', 'Cashier', 'แคชเชียร์'],
  ['p13', 'Pakorn Meesuk', 'ปกรณ์ มีสุข', 'Support', 'ฝ่ายบริการลูกค้า'], ['p14', 'Rattana Duangdee', 'รัตนา ดวงดี', 'Baker', 'คนทำขนม'],
  ['p15', 'Chaiwat Somsri', 'ชัยวัฒน์ สมศรี', 'Support', 'ฝ่ายบริการลูกค้า'], ['p16', 'Orn Sukjai', 'อร สุขใจ', 'Bookkeeper', 'ฝ่ายบัญชี'],
];
const CB_T = {
  en: { label: 'Assign to', ph: 'Search by name or role…', picked: 'Picked', none: 'nobody yet', words: undefined },
  th: { label: 'มอบหมายให้', ph: 'ค้นหาชื่อหรือตำแหน่ง…', picked: 'เลือก', none: 'ยังไม่ได้เลือก',
    words: { empty: 'ไม่พบรายชื่อ', loading: 'กำลังค้นหา…', error: 'ค้นหาไม่สำเร็จ', retry: 'ลองอีกครั้ง', clear: 'ล้าง', toggle: 'แสดงรายชื่อ',
      custom: (t) => `ใช้ “${t}”`, min: (n) => `พิมพ์อย่างน้อย ${n} ตัวอักษร`, results: (n) => `พบ ${n} คน`, chosen: (l) => `เลือก ${l} แล้ว`, cleared: 'ล้างแล้ว' } },
};

/** A pretend server: answers in 400 ms, cancels when a newer search starts; with fail, every other call fails. */
let cbCalls = 0;
const cbServer = (lang, fail) => (query, { signal }) => new Promise((ok, no) => {
  const bad = fail && ++cbCalls % 2 === 1;
  const t = setTimeout(() => {
    if (bad) { no(new Error('Server error')); return; }
    const q = query.trim().toLowerCase();
    ok(CB_PEOPLE.filter((p) => !q || p.slice(1).some((s) => s.toLowerCase().includes(q))).slice(0, 8)
      .map(([value, en, th, roleEn, roleTh]) => ({ value, label: lang === 'th' ? th : en, sub: lang === 'th' ? roleTh : roleEn, icon: 'user' })));
  }, 400);
  signal.addEventListener('abort', () => { clearTimeout(t); no(new DOMException('Aborted', 'AbortError')); });
});

/* File drop demo: sample files made in the browser, and a pretend uploader */
const FD_MB = 1024 * 1024;

/** A file of about kb kilobytes (the bytes are just zeros). */
const fdFile = (name, kb, type) => new File([new Uint8Array(Math.round(kb * 1024))], name, { type });

/** A receipt drawn on a canvas, as a JPEG file (so the row shows a real preview). */
const fdReceipt = (n = 1) => new Promise((res) => {
  const c = document.createElement('canvas'); c.width = 240; c.height = 320; const x = c.getContext('2d');
  x.fillStyle = ['#fdf6e3', '#eef6ff', '#f3fbef'][n % 3]; x.fillRect(0, 0, 240, 320);
  x.fillStyle = '#2a2f3a'; x.font = 'bold 20px sans-serif'; x.fillText('RECEIPT', 24, 44);
  x.fillStyle = '#9aa1ad';
  for (let i = 0; i < 9; i++) { x.fillRect(24, 74 + i * 22, 110 + ((i * 37 + n * 13) % 60), 8); x.fillRect(176, 74 + i * 22, 40, 8); }
  x.fillStyle = '#2a2f3a'; x.fillRect(24, 286, 192, 3);
  c.toBlob((b) => res(new File([b], `receipt-${n}.jpg`, { type: 'image/jpeg' })), 'image/jpeg', 0.85);
});
let fdBatch = 0;
const fdSamples = async () => {
  const k = ++fdBatch;
  return [fdFile(`invoice-2026-${String(k).padStart(2, '0')}.pdf`, 184 + k * 37, 'application/pdf'), await fdReceipt(k), fdFile(`statement-q${(k % 4) + 1}.pdf`, 1240, 'application/pdf')];
};

/** A pretend upload: a random speed per file; every fifth one fails part way (the third one first). */
let fdCalls = 0;
const fdFake = (file, { progress, signal }) => new Promise((ok, no) => {
  const fail = ++fdCalls % 5 === 3, speed = 0.025 + Math.random() * 0.09, stop = 0.35 + Math.random() * 0.35;
  let p = 0;
  const t = setInterval(() => {
    p = Math.min(1, p + speed * (0.5 + Math.random()));
    progress(p);
    if (fail && p > stop) { clearInterval(t); no(new Error('Network error')); }
    else if (p >= 1) { clearInterval(t); ok({ id: `f${Math.random().toString(36).slice(2, 8)}`, name: file.name }); }
  }, 110);
  signal.addEventListener('abort', () => { clearInterval(t); no(new DOMException('Aborted', 'AbortError')); });
});
const FD_T = {
  en: { title: 'Expense claim', what: 'What for', whatV: 'Team lunch with a client', amount: 'Amount', files: 'Receipts', send: 'Send claim', sending: 'Uploading receipts…', sent: (n) => `Claim sent with ${n} receipts`, samples: 'Add sample receipts', words: undefined },
  th: { title: 'เบิกค่าใช้จ่าย', what: 'รายการ', whatV: 'เลี้ยงข้าวลูกค้ากับทีม', amount: 'จำนวนเงิน', files: 'ใบเสร็จ', send: 'ส่งเรื่องเบิก', sending: 'กำลังอัปโหลดใบเสร็จ…', sent: (n) => `ส่งเรื่องเบิกแล้ว แนบใบเสร็จ ${n} ไฟล์`, samples: 'เพิ่มใบเสร็จตัวอย่าง',
    words: { label: 'ไฟล์แนบ', title: 'ลากไฟล์มาวางที่นี่', browse: 'หรือคลิกเพื่อเลือกไฟล์', compact: 'ลากไฟล์มาวาง หรือคลิกเพื่อเลือก', drop: 'ปล่อยเพื่อเพิ่มไฟล์',
      hint: (x) => `PDF หรือรูปภาพ · ไม่เกิน ${x.size} ต่อไฟล์ · สูงสุด ${x.maxFiles} ไฟล์`,
      queued: 'รอส่ง', done: 'อัปโหลดแล้ว', failed: 'อัปโหลดไม่สำเร็จ', cancelled: 'ยกเลิกแล้ว', retry: 'ลองใหม่', cancel: 'ยกเลิกการอัปโหลด', remove: 'ลบไฟล์',
      tooBig: (max) => `ใหญ่เกินไป (ไม่เกิน ${max})`, wrongType: 'ไม่รองรับไฟล์ประเภทนี้', tooMany: (n) => `แนบได้สูงสุด ${n} ไฟล์`,
      added: (n) => `เพิ่ม ${n} ไฟล์แล้ว`, removed: (name) => `ลบ ${name} แล้ว`, uploaded: (name) => `อัปโหลด ${name} แล้ว` } },
};

/* password strength page data */
const PWM_TH = { empty: 'พิมพ์รหัสผ่าน', tooWeak: 'อ่อนมาก', weak: 'อ่อน', okay: 'พอใช้', strong: 'แข็งแรง',
  strength: (l) => `ความปลอดภัยของรหัสผ่าน: ${l}`, needs: 'รหัสผ่านต้องมี:', met: 'ผ่านแล้ว', unmet: 'ยังไม่ผ่าน', show: 'แสดงรหัสผ่าน', hide: 'ซ่อนรหัสผ่าน' };
const PWM_LEVEL = { empty: 'empty', tooWeak: 'too weak', weak: 'weak', okay: 'okay', strong: 'strong' };
const PWM_NEED = [['2', 'Weak'], ['3', 'Okay'], ['4', 'Strong']];

/* example 2: a team account with its own rules, in Thai or English */
const PWM_TEAM = {
  en: { label: 'Password for the team account', hint: 'The shop tablet signs in with this.', words: null,
    rules: ['10 or more characters', 'Letters and numbers', 'Doesn’t contain your name (Somchai)', 'No spaces'] },
  th: { label: 'รหัสผ่านบัญชีทีม', hint: 'แท็บเล็ตหน้าร้านจะใช้รหัสนี้เข้าระบบ', words: PWM_TH,
    rules: ['อย่างน้อย 10 ตัวอักษร', 'มีทั้งตัวอักษรและตัวเลข', 'ไม่มีชื่อของคุณ (สมชาย)', 'ไม่มีช่องว่าง'] },
};
const PWM_TESTS = [
  (v) => [...v].length >= 10,
  (v) => /\p{L}/u.test(v) && /\p{Nd}/u.test(v),
  (v) => !!v && !/somchai|สมชาย/i.test(v),
  (v) => !!v && !/\s/.test(v),
];
const pwmTeamRules = (T) => ['long', 'mix', 'name', 'space'].map((id, i) => ({ id, test: PWM_TESTS[i], label: T.rules[i] }));

/** Show the live state under a demo: “okay · valid”. */
const pwmShow = (out, s) => { out.innerHTML = `<b>${PWM_LEVEL[s.level]}</b> · score ${s.score} / 4 · ${s.valid ? '<b class="cp-ok">valid</b>' : 'not valid yet'}`; };

/** Type a password into the demo field one key at a time, so the meter can be watched filling up. */
const pwmType = (stage, text) => {
  const input = stage.querySelector('.cp-pwm input'); if (!input) return;
  clearInterval(stage.__pwmT);
  input.value = ''; input.dispatchEvent(new Event('input', { bubbles: true }));
  let i = 0;
  stage.__pwmT = setInterval(() => {
    if (!input.isConnected || i >= text.length) { clearInterval(stage.__pwmT); return; }
    input.value += text[i++]; input.dispatchEvent(new Event('input', { bubbles: true }));
  }, M.RM() ? 0 : 90);
};

/* sign in / create account page data */
const AUTH_RESULTS = [['ok', 'Works'], ['wrong', 'Wrong password'], ['down', 'Server down']];

/** A pretend server: answers after a moment. Nothing is sent anywhere. */
const authFake = (result, later, T) => (values, mode) => new Promise((done, fail) => later(() => {
  if (result === 'down') fail(new Error(''));                                           // no message → words.failed
  else if (result === 'wrong') fail(Object.assign(new Error(mode === 'up' ? T.taken : T.wrong), { field: mode === 'up' ? 'email' : 'password' }));
  else done(mode === 'up' ? T.welcome((values.name || '').split(' ')[0]) : T.signed(values.email));
}, 1200));

/** Fill the demo card with sample values (as if typed). */
const authFill = (stage) => {
  const set = (n, v) => { const i = stage.querySelector(`.gk-auth input[name="${n}"]`); if (!i) return; i.value = v; i.dispatchEvent(new Event('input', { bubbles: true })); };
  set('name', 'Ploy Chan'); set('email', 'ploy@example.com'); set('password', 'Blue-kettle-42'); set('confirm', 'Blue-kettle-42');
};

/** words as a JS literal for the code tab (functions print as written). */
const authLit = (w, pad = '    ') => Object.entries(w).map(([k, v]) => (v && typeof v === 'object'
  ? `${pad}${k}: {\n${authLit(v, pad + '  ')}\n${pad}},`
  : `${pad}${k}: ${typeof v === 'function' ? String(v) : q(v)},`)).join('\n');
const AUTH_T = {
  en: { lead: 'Sign in to see your bookings.', words: null, wrong: 'That password isn’t right.', taken: 'That email already has an account.',
    welcome: (n) => (n ? `Account created. Welcome, ${n}!` : 'Account created. Welcome!'), signed: (e) => `Signed in as ${e}.`, forgot: (e) => (e ? `A reset link would go to ${e}.` : 'Type your email first, then press “Forgot password?”.') },
  th: { lead: 'เข้าสู่ระบบเพื่อดูการจองของคุณ', wrong: 'รหัสผ่านไม่ถูกต้อง', taken: 'อีเมลนี้มีบัญชีอยู่แล้ว',
    welcome: (n) => `สร้างบัญชีแล้ว ยินดีต้อนรับ${n ? `คุณ${n}` : ''}`, signed: (e) => `เข้าสู่ระบบด้วย ${e} แล้ว`, forgot: (e) => (e ? `ระบบจะส่งลิงก์ตั้งรหัสใหม่ไปที่ ${e}` : 'พิมพ์อีเมลก่อน แล้วกด “ลืมรหัสผ่าน?”'),
    words: {
      signIn: 'เข้าสู่ระบบ', signUp: 'สร้างบัญชี', modes: 'เข้าสู่ระบบหรือสร้างบัญชีใหม่',
      name: 'ชื่อ–นามสกุล', email: 'อีเมล', password: 'รหัสผ่าน', confirm: 'ยืนยันรหัสผ่าน',
      emailPh: 'you@example.com', newPasswordPh: 'อย่างน้อย 8 ตัวอักษร', remember: 'จดจำฉันไว้', forgot: 'ลืมรหัสผ่าน?',
      nameMissing: 'กรุณาใส่ชื่อ', emailMissing: 'กรุณาใส่อีเมล', emailBad: 'อีเมลยังไม่ครบ เช่น name@example.com',
      passwordMissing: 'กรุณาใส่รหัสผ่าน', passwordWeak: 'รหัสผ่านยังไม่ปลอดภัยพอ ดูรายการด้านล่าง', passwordShort: (n) => `ใช้อย่างน้อย ${n} ตัวอักษร`,
      confirmMissing: 'พิมพ์รหัสผ่านอีกครั้ง', confirmBad: 'รหัสผ่านสองช่องไม่ตรงกัน',
      invalid: (n) => `กรุณาตรวจสอบ ${n} ช่องที่มีสีแดง`, busyIn: 'กำลังเข้าสู่ระบบ…', busyUp: 'กำลังสร้างบัญชี…',
      doneIn: 'เข้าสู่ระบบแล้ว', doneUp: 'สร้างบัญชีแล้ว', failed: 'มีบางอย่างผิดพลาด ลองอีกครั้งนะ',
      show: 'แสดงรหัสผ่าน', hide: 'ซ่อนรหัสผ่าน',
      meter: { empty: 'พิมพ์รหัสผ่าน', tooWeak: 'อ่อนมาก', weak: 'อ่อน', okay: 'พอใช้', strong: 'แข็งแรง',
        strength: (l) => `ความปลอดภัยของรหัสผ่าน: ${l}`, needs: 'รหัสผ่านต้องมี:', length: (n) => `อย่างน้อย ${n} ตัวอักษร`,
        case: 'ตัวพิมพ์ใหญ่และตัวพิมพ์เล็ก', number: 'ตัวเลขอย่างน้อย 1 ตัว', symbol: 'สัญลักษณ์อย่างน้อย 1 ตัว เช่น ! หรือ #', met: 'ผ่านแล้ว', unmet: 'ยังไม่ผ่าน' },
    } },
};

/* Rating demo data */
const RT_T = {
  en: { title: 'How was your ride?', bike: 'Scooter 125 · 3 days', words: ['Bad', 'Poor', 'Okay', 'Good', 'Great'], note: 'Tell us more (optional)', send: 'Send review', pick: 'Pick a score first',
    thanks: 'Thanks for the review!', avg: 'Average', reviews: (n) => `${n.toLocaleString('en-US')} reviews`, a11y: { label: 'Your rating', of: (v, m) => `${v} out of ${m}` } },
  th: { title: 'การเช่ารถครั้งนี้เป็นอย่างไร', bike: 'สกู๊ตเตอร์ 125 · 3 วัน', words: ['แย่', 'พอใช้', 'โอเค', 'ดี', 'ดีมาก'], note: 'เล่าเพิ่มเติม (ไม่บังคับ)', send: 'ส่งรีวิว', pick: 'เลือกจำนวนดาวก่อนนะ',
    thanks: 'ขอบคุณสำหรับรีวิว!', avg: 'คะแนนเฉลี่ย', reviews: (n) => `${n.toLocaleString('th-TH')} รีวิว`, a11y: { label: 'คะแนนของคุณ', of: (v, m) => `${v} จาก ${m} ดาว`, none: 'ยังไม่ให้คะแนน', cleared: 'ล้างคะแนนแล้ว' } },
};
const RT_COUNTS = [212, 64, 21, 8, 5];   // 5★ … 1★
const isOn = (el) => el.getAttribute('aria-checked') === 'true';

/** Clicking the text of a .cp-set row flips the switch / checkbox in it. */
const rowToggle = (stage) => stage.addEventListener('click', (e) => {
  const row = e.target.closest('.cp-set'); if (!row || e.target.closest('.gk-switch, .gk-check, button')) return;
  row.querySelector('.gk-switch:not(:disabled), .gk-check:not(:disabled)')?.click();
});
const TASKS = ['Book the venue', 'Send the invites', 'Order snacks', 'Print name tags'];

/* ---------------- forms ---------------- */
const sized = (html, size) => (size ? html.replace('class="gk-input"', 'class="gk-input gk-input--sm"') : html);
const STATE_HINT = { '': 'Click to change it.', readonly: 'You can select and copy it, but not change it.', disabled: 'Locked for now.' };
const SWATCHES = ['#0ea5e9', '#16a34a', '#f59e0b', '#e11d48'];
const brandVars = (v, soft) => `--gk-accent:${v};--gk-accent-2:color-mix(in srgb, ${v} 85%, black);${soft ? `--gk-accent-soft:color-mix(in srgb, ${v} 16%, var(--gk-card));--gk-accent-line:color-mix(in srgb, ${v} 40%, var(--gk-card));` : ''}`;
const MASTER_SUBS = ['New shifts', 'Swap requests', 'Reminders'];
const STRENGTH = [['Too short', 'bad'], ['Weak', 'bad'], ['Okay', 'warn'], ['Strong', 'good'], ['Very strong', 'good']];
const pwScore = (v, min) => (v.length >= min) + /\d/.test(v) + /[A-Z]/.test(v) + (v.length >= min + 4);

/* code field page data */
const OTP_RIGHT = { 4: '2468', 6: '135790' };

/** Pretend the phone pasted a code into the first box. */
const otpPaste = (stage, code) => {
  const b = stage.querySelector('.gk-otp__box'); if (!b) return;
  C.otpClear(stage.querySelector('.gk-otp'), { focus: false }); b.focus(); b.value = code;
  b.dispatchEvent(new InputEvent('input', { bubbles: true, inputType: 'insertFromPaste', data: code }));
};

/* radio cards page data */
const RC_SHIP = [
  { value: 'standard', title: 'Standard', desc: '3–5 working days', price: 'Free', icon: 'box' },
  { value: 'express', title: 'Express', desc: 'Arrives tomorrow', price: '$9', icon: 'zap', badge: 'Popular' },
  { value: 'pickup', title: 'Pick up in store', desc: 'Ready in 2 hours', price: 'Free', icon: 'store' },
];
const rcShip = (c) => RC_SHIP.map((x, i) => ({
  value: x.value, title: x.title, desc: x.desc,
  ...(c.price ? { price: x.price } : {}), ...(c.icons ? { icon: x.icon } : {}), ...(c.badge && x.badge ? { badge: x.badge } : {}), ...(c.off && i === 2 ? { disabled: true } : {}),
}));
const RC_T = {
  en: { label: 'Choose a bike', out: 'Picked', bikes: [['scoot', 'Scooter 125', 'Easy in town, 2 helmets', '$12 / day', 'moto', ''], ['big', 'Big scooter 160', 'For two, with a top box', '$18 / day', 'moto', 'Popular'], ['ebike', 'E-bike', 'Quiet, 60 km per charge', '$9 / day', 'bike', ''], ['city', 'City bike', 'Basket and lock', '$4 / day', 'bike', '']] },
  th: { label: 'เลือกรุ่นรถ', out: 'เลือก', bikes: [['scoot', 'สกู๊ตเตอร์ 125', 'ขับง่ายในเมือง หมวก 2 ใบ', '฿350 / วัน', 'moto', ''], ['big', 'สกู๊ตเตอร์ 160', 'นั่งสองคนสบาย มีกล่องท้าย', '฿550 / วัน', 'moto', 'ยอดนิยม'], ['ebike', 'จักรยานไฟฟ้า', 'เงียบ ไปได้ 60 กม. ต่อการชาร์จ', '฿250 / วัน', 'bike', ''], ['city', 'จักรยาน', 'มีตะกร้าและกุญแจล็อก', '฿100 / วัน', 'bike', '']] },
};
const rcBikes = (lang) => RC_T[lang].bikes.map(([value, title, desc, price, ic, badge]) => ({ value, title, desc, price, icon: ic, ...(badge ? { badge } : {}) }));

/* subscribe page data */
const SUB_RESULTS = [['ok', 'Works'], ['taken', 'Already on it'], ['down', 'Server down']];
const SUB_T = {
  en: { title: 'The Monday brew', lead: 'New beans, the week’s pastries and one recipe. Every Monday at 7.', taken: 'That address is already on the list.', words: null },
  th: { title: 'จดหมายข่าวร้านกาแฟ', lead: 'เมล็ดใหม่ ขนมประจำสัปดาห์ และสูตรเด็ดหนึ่งสูตร ส่งทุกวันจันทร์ 7 โมง', taken: 'อีเมลนี้สมัครไว้แล้ว',
    words: { label: 'อีเมลของคุณ', button: 'สมัครรับข่าว', hint: 'เดือนละไม่กี่ฉบับ ไม่มีสแปม', missing: 'กรอกอีเมลก่อนนะ', bad: 'อีเมลยังไม่ครบ ลองตรวจอีกครั้ง',
      busy: 'กำลังสมัคร…', done: 'สมัครเรียบร้อย!', doneText: 'ไปกดยืนยันในอีเมลได้เลย', failed: 'มีบางอย่างผิดพลาด ลองอีกครั้งนะ' } },
};

/** A pretend mailing list: answers after a moment. Nothing is sent anywhere. */
const subFake = (result, later, T) => (email) => new Promise((ok, no) => later(() => {
  if (result === 'down') no(new Error(''));          // no message → words.failed
  else if (result === 'taken' || email === 'taken@example.com') no(new Error(T.taken));
  else ok();
}, 1100));
const IE_SAY = { taken: 'That name is taken', empty: 'Give it a name' };
const ieWait = (ms) => new Promise((r) => setTimeout(r, ms));
const MN_TEAM = [
  { id: 'pim', name: 'Pim Wong', sub: 'Front desk', tone: 'indigo' }, { id: 'arthit', name: 'Arthit Boon', sub: 'Mechanic', tone: 'teal' },
  { id: 'mali', name: 'Mali Chan', sub: 'Bookings', tone: 'rose' }, { id: 'niran', name: 'Niran Sae', sub: 'Delivery', tone: 'amber' },
  { id: 'kanya', name: 'Kanya Ploy', sub: 'Marketing', tone: 'violet' }, { id: 'tawan', name: 'Tawan Lee', sub: 'Owner', tone: 'green' },
];
const PH_PATTERNS = { mobile: '###-###-####', land: '##-###-####', us: '(###) ###-####' };

export default {
  /* ======================================================================= forms › input */
  input: {
    title: 'Text input',
    lead: 'A box to type into. Every text field shares one look (<code>.gk-input</code>), and <code>field()</code> adds a label above it and a small hint underneath.',
    examples: [
      {
        title: 'Text field',
        desc: 'A label, the input and a hint. Click the field to see the focus ring.',
        stage: { height: 200 },
        controls: [
          { type: 'text', key: 'label', label: 'Label', value: 'Work email' },
          { type: 'text', key: 'placeholder', label: 'Placeholder', value: 'you@company.com' },
          { type: 'select', key: 'type', label: 'Type', options: ['text', 'email', 'password', 'number', 'date'], value: 'email' },
          { type: 'switch', key: 'hint', label: 'Hint', value: true },
        ],
        html: (c) => `<div class="cp-form">${C.field(esc(c.label), C.input({ type: c.type, placeholder: c.placeholder }), c.hint ? 'We only use it for shift reminders.' : '')}</div>`,
        mount: (stage, c) => stage.querySelector('.gk-input').addEventListener('change', (e) => { if (e.target.value) say(`${c.label} saved`); }),
        code: (c) => tabsOf(`import { field, input } from '@gecko-ui-kit/components'

form.innerHTML = field(
  ${q(c.label)},
  input({ type: ${q(c.type)}, placeholder: ${q(c.placeholder)} }),${c.hint ? `\n  'We only use it for shift reminders.',` : ''}
)

form.querySelector('.gk-input').addEventListener('change', (e) => save(e.target.value))`,
        C.field(esc(c.label), C.input({ type: c.type, placeholder: c.placeholder }), c.hint ? 'We only use it for shift reminders.' : '')),
      },
      {
        title: 'Sizes & states',
        desc: 'A field that already has a value. Make it smaller, read-only (you can copy it but not change it) or disabled (greyed out and skipped by the Tab key).',
        stage: { height: 200 },
        controls: [
          { type: 'text', key: 'value', label: 'Value', value: 'Pim Wong' },
          { type: 'seg', key: 'size', label: 'Size', options: [['', 'Medium'], ['sm', 'Small']], value: '' },
          { type: 'seg', key: 'state', label: 'State', options: [['', 'Normal'], ['readonly', 'Read-only'], ['disabled', 'Disabled']], value: '' },
        ],
        html: (c) => `<div class="cp-form">${C.field('Full name', sized(C.input({ value: c.value, a: c.state }), c.size), STATE_HINT[c.state])}</div>`,
        code: (c) => tabsOf(`import { field, input } from '@gecko-ui-kit/components'

form.innerHTML = field('Full name', input({ value: ${q(c.value)}${c.state ? `, a: ${q(c.state)}` : ''} }), ${q(STATE_HINT[c.state])})
${c.size ? `// the builder has no size option, so add the small class yourself
form.querySelector('.gk-input').classList.add('input--sm')` : `// want it smaller? add the class: form.querySelector('.gk-input').classList.add('input--sm')`}`,
        C.field('Full name', sized(C.input({ value: c.value, a: c.state }), c.size), STATE_HINT[c.state]),
        `/* optional: make read-only and disabled fields easy to tell apart */
.gk-input[readonly] { background: var(--gk-card-2); }
.gk-input:disabled { opacity: .55; cursor: not-allowed; }`),
      },
    ],
    api: [
      ['field(label, control, hint)', 'Wraps any control in a <code>&lt;label class="gk-field"&gt;</code> with a title and an optional hint (<code>.gk-field__hint</code>).'],
      ['input({ value, placeholder, type, a })', 'A text input. <code>a</code> is extra attributes as a string, e.g. <code>\'name="email" required\'</code> or <code>\'readonly\'</code>.'],
      ['.gk-input--sm', 'A smaller field (34px tall). Add the class yourself — the builder always writes <code>class="gk-input"</code>.'],
    ],
  },
  /* ======================================================================= forms › textarea */
  textarea: {
    title: 'Text area',
    lead: 'A bigger box for a few lines of text, like a note or a message. There is no special builder: a normal <code>&lt;textarea class="gk-input"&gt;</code> gets the same look as the other fields.',
    examples: [
      {
        title: 'Text area with a counter',
        desc: 'Type a note and watch the counter. It turns orange when you are close to the limit.',
        stage: { height: 240 },
        controls: [
          { type: 'range', key: 'rows', label: 'Rows', min: 2, max: 6, step: 1, value: 3 },
          { type: 'range', key: 'max', label: 'Most characters', min: 60, max: 280, step: 20, value: 140 },
          { type: 'switch', key: 'counter', label: 'Character count', value: true },
        ],
        html: (c) => `<div class="cp-form">${C.field('Note', `<textarea class="gk-input" rows="${c.rows}" maxlength="${c.max}" placeholder="Anything the team should know?"></textarea>`, c.counter ? `0 / ${c.max}` : '')}</div>`,
        mount: (stage, c) => {
          const ta = stage.querySelector('textarea'), hint = ta.closest('.gk-field').querySelector('.gk-field__hint');
          ta.addEventListener('input', () => { if (!hint) return; hint.textContent = `${ta.value.length} / ${c.max}`; hint.classList.toggle('cp-near', ta.value.length > c.max * 0.85); });
        },
        code: (c) => tabsOf(`import { field } from '@gecko-ui-kit/components'

// there is no textarea builder — the .gk-input class styles <textarea> too
form.innerHTML = field('Note', '<textarea class="gk-input" rows="${c.rows}" maxlength="${c.max}"></textarea>'${c.counter ? `, '0 / ${c.max}'` : ''})${c.counter ? `

const note = form.querySelector('textarea'), count = form.querySelector('.gk-field__hint')
note.addEventListener('input', () => {
  count.textContent = \`\${note.value.length} / ${c.max}\`
})` : ''}`,
        C.field('Note', `<textarea class="gk-input" rows="${c.rows}" maxlength="${c.max}"></textarea>`, c.counter ? `0 / ${c.max}` : '')),
      },
      {
        title: 'Grows as you type',
        desc: 'The box starts small and gets taller with each new line, up to a limit. After that it scrolls. Press Enter a few times.',
        stage: { height: 300 },
        controls: [
          { type: 'range', key: 'min', label: 'Starts at (lines)', min: 1, max: 4, step: 1, value: 1 },
          { type: 'range', key: 'max', label: 'Grows up to (lines)', min: 4, max: 10, step: 1, value: 6 },
        ],
        html: (c) => `<div class="cp-form">${C.field('Message', `<textarea class="gk-input cp-autogrow" rows="${c.min}" placeholder="Write a few lines…"></textarea>`, `Grows up to ${c.max} lines, then scrolls.`)}</div>`,
        mount: (stage, c) => {
          const ta = stage.querySelector('textarea');
          const fit = () => {
            const s = getComputedStyle(ta), line = parseFloat(s.lineHeight) || 20;
            const border = ta.offsetHeight - ta.clientHeight;
            const max = line * c.max + parseFloat(s.paddingTop) + parseFloat(s.paddingBottom) + border;
            ta.style.height = 'auto';
            const full = ta.scrollHeight + border;
            ta.style.height = Math.min(full, max) + 'px';
            ta.style.overflowY = full > max ? 'auto' : 'hidden';
          };
          ta.addEventListener('input', fit); fit();
        },
        code: (c) => tabsOf(`import { field } from '@gecko-ui-kit/components'

form.innerHTML = field('Message', '<textarea class="gk-input" rows="${c.min}" style="resize: none"></textarea>')
const ta = form.querySelector('textarea')
const MAX_LINES = ${c.max}

const fit = () => {
  const s = getComputedStyle(ta), line = parseFloat(s.lineHeight) || 20
  const border = ta.offsetHeight - ta.clientHeight
  const max = line * MAX_LINES + parseFloat(s.paddingTop) + parseFloat(s.paddingBottom) + border
  ta.style.height = 'auto'                       // shrink first, so it can get smaller too
  const full = ta.scrollHeight + border
  ta.style.height = Math.min(full, max) + 'px'
  ta.style.overflowY = full > max ? 'auto' : 'hidden'
}
ta.addEventListener('input', fit)
fit()`, C.field('Message', `<textarea class="gk-input" rows="${c.min}" style="resize: none"></textarea>`)),
      },
    ],
    api: [
      ['<textarea class="gk-input">', 'No builder needed — the <code>.gk-input</code> class styles text areas too. They start 3 lines tall unless you set <code>rows</code>.'],
      ['field(label, control, hint)', 'Put the textarea HTML in as the control to get a label and a hint (handy for a counter).'],
      ['maxlength="140"', 'A normal HTML attribute: the box stops accepting text at that length.'],
    ],
  },
  /* ======================================================================= forms › search */
  search: {
    title: 'Search box',
    lead: 'A text field with a magnifying glass inside. Use it to search on Enter, or to filter a list as people type.',
    examples: [
      {
        title: 'Search box',
        desc: 'Type something and press Enter. Press Enter with the box empty and it shakes.',
        stage: { height: 170 },
        controls: [
          { type: 'text', key: 'ph', label: 'Placeholder', value: 'Search people…' },
          { type: 'switch', key: 'full', label: 'Full width', value: false },
        ],
        html: (c) => `<div class="cp-searchwrap${c.full ? ' gk-is-full' : ''}">${C.searchbox(c.ph)}<small class="cp-note">Press Enter to search.</small></div>`,
        mount: (stage) => {
          const search = stage.querySelector('.gk-searchbox input');
          search.addEventListener('keydown', (e) => {
            if (e.key !== 'Enter') return;
            search.value.trim() ? say(`Searching for “${search.value.trim()}”`, { icon: 'search' }) : M.shake(search.closest('.gk-searchbox'));
          });
        },
        code: (c) => tabsOf(`import { searchbox } from '@gecko-ui-kit/components'
import { shake } from '@gecko-ui-kit/motion'

bar.innerHTML = searchbox(${q(c.ph)})
const input = bar.querySelector('input')

input.addEventListener('keydown', (e) => {
  if (e.key !== 'Enter') return
  const text = input.value.trim()
  text ? search(text) : shake(bar.querySelector('.gk-searchbox'))   // empty? say no
})`, C.searchbox(c.ph), c.full ? `/* the search box stops at 320px wide; let it fill its row */
.gk-searchbox { max-width: none; }` : ''),
      },
      {
        title: 'Filter as you type',
        desc: 'The list shrinks with every letter. Try “a”, then “an”.',
        stage: { height: 420, center: false },
        controls: [
          { type: 'seg', key: 'mode', label: 'Match', options: [['contains', 'Anywhere'], ['starts', 'Start of a word']], value: 'contains' },
          { type: 'range', key: 'min', label: 'Start after (letters)', min: 0, max: 3, step: 1, value: 0 },
        ],
        html: () => `<div class="cp-box cp-filterbox">${C.searchbox('Filter people…')}<p class="cp-note"><b class="cp-out">${people.length}</b> of ${people.length} people</p>
          <div class="cp-stack cp-hits">${people.map((p) => `<div data-name="${esc(p.name)}">${C.cell(p, p.role)}</div>`).join('')}<p class="cp-note" hidden>Nobody matches.</p></div></div>`,
        mount: (stage, c) => {
          const input = stage.querySelector('input'), rows = M.$$('[data-name]', stage), out = stage.querySelector('.cp-out'), none = stage.querySelector('.cp-hits > p');
          input.addEventListener('input', () => {
            const t = input.value.trim().toLowerCase();
            const hit = (name) => (c.mode === 'starts' ? name.split(' ').some((w) => w.startsWith(t)) : name.includes(t));
            let n = 0;
            rows.forEach((r) => { r.hidden = t.length >= c.min && !hit(r.dataset.name.toLowerCase()); if (!r.hidden) n++; });
            if (out.textContent !== String(n)) { out.textContent = n; M.flash(out); }
            none.hidden = n > 0;
          });
        },
        code: (c) => tabsOf(`import { searchbox } from '@gecko-ui-kit/components'

bar.innerHTML = searchbox('Filter people…')
const input = bar.querySelector('input')
const rows = [...list.querySelectorAll('[data-name]')]   // one element per person

input.addEventListener('input', () => {
  const text = input.value.trim().toLowerCase()
  rows.forEach((row) => {
    const name = row.dataset.name.toLowerCase()
    const match = ${c.mode === 'starts' ? "name.split(' ').some((word) => word.startsWith(text))   // start of a word" : 'name.includes(text)                    // anywhere in the name'}
    row.hidden = ${c.min ? `text.length >= ${c.min} && ` : ''}!match${c.min ? `   // fewer than ${c.min} letters? show everyone` : ''}
  })
})`, `${C.searchbox('Filter people…')}<div class="list">${people.slice(0, 2).map((p) => `<div data-name="${esc(p.name)}">${C.cell(p, p.role)}</div>`).join('')}<!-- one row per person --></div>`),
      },
    ],
    api: [
      ['searchbox(placeholder)', 'A <code>&lt;label class="gk-searchbox"&gt;</code> with a search icon and an <code>.gk-input</code> inside. The placeholder is also used as the <code>aria-label</code>.'],
      ['.gk-searchbox', 'Stops at 320px wide. Set <code>max-width: none</code> to let it fill its row.'],
      ['shake(el)', 'From <code>@gecko-ui-kit/motion</code>: a quick “no” shake when there is nothing to search for.'],
      ['el.hidden = true', 'The simplest way to hide rows that don’t match — no extra CSS needed.'],
    ],
  },
  /* ======================================================================= forms › dropdown */
  dropdown: {
    title: 'Dropdown',
    lead: 'Write a normal <code>&lt;select&gt;</code> and it becomes a dropdown that pops out of its button. Options slide in, a highlight stretches to follow the mouse or arrow keys, and the chosen text rolls into place.',
    examples: [
      {
        title: 'Dropdown',
        desc: 'Click it, or focus it and use ↑ ↓, Enter and Esc. Type a letter to jump to an option.',
        stage: { height: 300 },
        controls: [
          { type: 'seg', key: 'size', label: 'Size', options: [['', 'Medium'], ['sm', 'Small']], value: '' },
          { type: 'switch', key: 'icons', label: 'Icons on options', value: true },
          { type: 'switch', key: 'groups', label: 'Groups', value: false },
          { type: 'switch', key: 'disabled', label: 'Disabled', value: false },
        ],
        html: (c) => `<div class="cp-form">${C.field('Status', ddSelect(c), 'Shown to your team')}<p class="cp-dd-out gk-muted">Picked: <b>${DD_OPTS[1][1]}</b></p></div>`,
        mount: (stage) => {
          const sel = stage.querySelector('select'), out = stage.querySelector('.cp-dd-out b');
          sel.addEventListener('change', () => { out.textContent = sel.selectedOptions[0].textContent; M.flash(out); });
        },
        code: (c) => [
          { label: 'HTML', lang: 'html', code: `<label class="gk-field"><span>Status</span>
  <select class="gk-input${c.size ? ' gk-input--sm' : ''}" name="status"${c.disabled ? ' disabled' : ''}>
${ddOptions(c).split('\n').map((l) => '    ' + l).join('\n')}
  </select>
</label>` },
          { label: 'JS', lang: 'js', code: `import { bindAll } from '@gecko-ui-kit/components'
import '@gecko-ui-kit/overlays'          // loading overlays plugs the dropdown into bindAll()

bindAll(form)                      // every <select> inside form becomes a dropdown

// or upgrade by hand
import { dropdown, dropdowns } from '@gecko-ui-kit/overlays'
dropdowns(form)                    // all <select>s inside form (skip one with data-native)
const dd = dropdown(form.querySelector('select')${c.size ? ", { size: 'sm' }" : ''})

// the real <select> keeps the value, so this still works:
form.querySelector('select').addEventListener('change', (e) => save(e.target.value))
// changed the value from code? refresh the button:
dd.sync()` },
        ],
      },
      {
        title: 'In a form',
        desc: 'The real &lt;select&gt; stays in the page (hidden), so form data and labels work as normal. Press Save.',
        stage: { height: 320 },
        controls: [],
        html: () => `<form class="cp-form cp-dd-form">
          <div class="cp-dd-row">${C.field('Team', C.select(TEAMS, 'eng', 'name="team"'))}${C.field('Shift', C.select([['early', 'Early · 7–15'], ['day', 'Day · 9–17'], ['late', 'Late · 14–22']], 'day', 'name="shift"'))}</div>
          ${C.field('Hours a week', C.range({ min: 8, max: 48, step: 1, value: 38, a: 'name="hours"' }), '<output>38</output> h')}
          ${C.btn('Save', { variant: 'primary', icon: 'check', type: 'submit' })}</form>`,
        mount: (stage) => {
          const f = stage.querySelector('form'), r = f.querySelector('.gk-range'), o = f.querySelector('output');
          r.addEventListener('input', () => { o.textContent = r.value; });
          f.addEventListener('submit', (e) => {
            e.preventDefault(); const d = new FormData(f);
            say(`${labelOf(TEAMS, d.get('team'))} · ${d.get('shift')} shift · ${d.get('hours')} h`, { icon: 'check' });
          });
        },
        code: () => tabsOf(`import { field, select, range, btn, bindAll } from '@gecko-ui-kit/components'
import '@gecko-ui-kit/overlays'

form.innerHTML =
  field('Team', select(${lit(TEAMS)}, 'eng', 'name="team"')) +
  field('Hours a week', range({ min: 8, max: 48, value: 38, a: 'name="hours"' })) +
  btn('Save', { variant: 'primary', type: 'submit' })
bindAll(form)

form.addEventListener('submit', (e) => {
  e.preventDefault()
  const data = new FormData(form)   // { team: 'eng', hours: '38' }
})`, `${C.field('Team', C.select(TEAMS, 'eng', 'name="team"'))}${C.field('Hours a week', C.range({ min: 8, max: 48, value: 38, a: 'name="hours"' }))}`),
      },
    ],
    api: [
      ['select(options, value, a)', 'Builds the <code>&lt;select class="gk-input"&gt;</code>. Options are <code>\'id\'</code> or <code>[\'id\', \'Label\']</code>; <code>a</code> is extra attributes, e.g. <code>\'name="team"\'</code>.'],
      ['<select class="gk-input">', 'A normal select. With <code>@gecko-ui-kit/overlays</code> loaded, <code>bindAll()</code> turns it into a dropdown. Without it, it still gets the same look with a chevron.'],
      ['dropdown(select, { size })', 'From <code>@gecko-ui-kit/overlays</code>. Upgrades one select and returns <code>{ button, open, close, sync }</code>. Use <code>sync()</code> after changing the value from code.'],
      ['dropdowns(root)', 'Upgrades every select inside <code>root</code>. Add <code>data-native</code> to a select to leave it as the browser’s own.'],
      ['&lt;option data-icon="sun"&gt;', 'Shows that icon next to the option in the list. <code>&lt;optgroup label="…"&gt;</code> becomes a small group heading.'],
      ['Keys', '<kbd>↑</kbd> <kbd>↓</kbd> open and move · <kbd>↵</kbd> pick · <kbd>Esc</kbd> close · type a letter to jump.'],
    ],
  },
  /* ======================================================================= forms › multi */
  multi: {
    title: 'Multi-select',
    lead: 'Pick several people, tags or options. Type to narrow the list; picking one <b>sends a chip flying up into the field</b> and the others shuffle aside. Backspace in an empty field marks the last chip, a second Backspace removes it. It can create new options, cap how many you pick, and works fully from the keyboard.',
    examples: [
      {
        title: 'Pick several',
        desc: 'Click the field or start typing. Try Backspace twice, the arrow keys, and Left to walk along the chips.',
        stage: { height: 460, pad: true },
        controls: [
          { type: 'seg', key: 'kind', label: 'Options', options: [['people', 'People'], ['tags', 'Coloured tags'], ['plain', 'Plain']], value: 'people' },
          { type: 'range', key: 'max', label: 'Most you can pick (0 = no limit)', min: 0, max: 6, step: 1, value: 0 },
          { type: 'switch', key: 'create', label: 'Can create new ones', value: false },
          { type: 'switch', key: 'close', label: 'Close after each pick', value: false },
          { type: 'switch', key: 'rm', label: 'Reduced motion', value: false },
          { type: 'button', key: 'clear', label: 'Clear', icon: 'refresh', run: (stage) => stage.querySelector('.cp-ms').__ms?.clear() },
        ],
        html: () => '<div class="cp-ms-wrap"><div class="cp-ms"></div><p class="cp-ms-out"></p></div>',
        mount: (stage, c) => {
          const box = stage.querySelector('.cp-ms'), out = stage.querySelector('.cp-ms-out');
          M.reduceMotion(c.rm ? true : null);
          const data = { people: MS_PEOPLE(), tags: MS_TAGS, plain: MS_PLAIN }[c.kind];
          const first = { people: ['pw', 'ab'], tags: ['design', 'bug'], plain: ['Helmet'] }[c.kind];
          const show = (v) => { out.innerHTML = `value: <code>${esc(JSON.stringify(v))}</code>`; };
          const ms = C.multiSelect(box, { options: data, value: +c.max ? first.slice(0, +c.max) : first, max: +c.max, creatable: c.create, closeOnSelect: c.close, placeholder: { people: 'Choose people…', tags: 'Add labels…', plain: 'Choose extras…' }[c.kind], onChange: show });
          box.__ms = ms; show(ms.value);
          return () => { ms.destroy(); M.reduceMotion(null); };
        },
        code: (c) => {
          const data = { people: `team.map((p) => ({ value: p.id, label: p.name, sub: p.role, person: p })),   // p: { name, ini?, tone? }`,
            tags: `[
    { value: 'design', label: 'Design', color: 'indigo', group: 'Work' },
    { value: 'bug', label: 'Bug', color: 'rose', group: 'Type' },
    // …
  ],`, plain: `['Helmet', 'Rain jacket', 'Phone holder', 'Lock'],` }[c.kind];
          const first = { people: "['pw', 'ab']", tags: "['design', 'bug']", plain: "['Helmet']" }[c.kind];
          const extra = [+c.max ? `max: ${c.max},` : '', c.create ? 'creatable: true,                 // or (text) => ({ value, label }), even async' : '', c.close ? 'closeOnSelect: true,' : ''].filter(Boolean);
          return tabsOf(`import { multiSelect } from '@gecko-ui-kit/components'
${c.rm ? "import { reduceMotion } from '@gecko-ui-kit/motion'\n\nreduceMotion(true)   // chips appear and leave without flying\n" : ''}
const ms = multiSelect(document.querySelector('#pick'), {
  options: ${data}
  value: ${first},
  placeholder: '${{ people: 'Choose people…', tags: 'Add labels…', plain: 'Choose extras…' }[c.kind]}',${extra.length ? `\n  ${extra.join('\n  ')}` : ''}
  onChange: (values) => save(values),
})
// ms.value · ms.add('…') · ms.remove('…') · ms.set([…]) · ms.clear()`,
          `<div id="pick"></div>`,
          `/* it fills its box's width; the list is at most --gk-ms-list-h tall */
#pick { max-width: 420px; --gk-ms-list-h: 280px; }`);
        },
      },
      {
        title: 'Task form',
        desc: 'Two in one form: people (up to 3) and labels you can add to. With name set, a plain form sends the values as hidden inputs.',
        stage: { height: 520, pad: true },
        controls: [
          { type: 'seg', key: 'lang', label: 'Language', options: [['th', 'ไทย'], ['en', 'English']], value: 'th' },
        ],
        html: (c) => { const T = MS_T[c.lang]; return `<form class="gk-card cp-ms-form"><h3>${esc(T.title)}</h3><label class="cp-ms-field"><small>${esc(T.name)}</small><input class="gk-input" name="title" value="${esc(T.task)}"></label><div class="cp-ms-field"><small>${esc(T.who)}</small><div class="cp-ms-who"></div></div><div class="cp-ms-field"><small>${esc(T.tags)}</small><div class="cp-ms-tags"></div></div>${C.btn(T.save, { variant: 'primary', icon: 'check', type: 'submit', block: true })}<p class="cp-ms-out"></p></form>`; },
        mount: (stage, c) => {
          const T = MS_T[c.lang], form = stage.querySelector('.cp-ms-form'), out = form.querySelector('.cp-ms-out');
          const show = () => { const d = new FormData(form); out.innerHTML = `${esc(T.sent)}: <code>${esc(JSON.stringify({ who: d.getAll('who'), tags: d.getAll('tags') }))}</code>`; };
          const who = C.multiSelect(form.querySelector('.cp-ms-who'), { options: MS_PEOPLE(), value: ['pw'], max: 3, name: 'who', placeholder: T.whoPh, words: T.words, onChange: show });
          const tags = C.multiSelect(form.querySelector('.cp-ms-tags'), { options: MS_TAGS.map((x) => ({ ...x, group: undefined })), value: ['bug'], creatable: true, name: 'tags', placeholder: T.tagsPh, words: T.words, onChange: show });
          form.addEventListener('submit', (e) => { e.preventDefault(); show(); O.toast(`${T.save} ✓`); });
          show();
          return () => { who.destroy(); tags.destroy(); };
        },
        code: (c) => {
          const th = c.lang === 'th';
          return tabsOf(`import { multiSelect } from '@gecko-ui-kit/components'
${th ? `
const words = { more: 'เพิ่มอีก…', empty: 'ไม่พบรายการ', create: (t) => \`สร้าง “\${t}”\`, remove: 'นำออก',
  clear: 'ล้างทั้งหมด', max: (n) => \`เลือกได้สูงสุด \${n}\`, count: (n) => \`เลือกแล้ว \${n}\` }
` : ''}
multiSelect(form.querySelector('.who'), {
  options: team.map((p) => ({ value: p.id, label: p.name, sub: p.role, person: p })),
  max: 3, name: 'who', placeholder: '${th ? 'เลือกคน…' : 'Choose people…'}',${th ? ' words,' : ''}
})
multiSelect(form.querySelector('.gk-tags'), {
  options: labels,                                  // [{ value, label, color }]
  creatable: (text) => api.createLabel(text),       // → { value, label, color }
  name: 'tags', placeholder: '${th ? 'เพิ่มป้าย…' : 'Add labels…'}',${th ? ' words,' : ''}
})

// name adds hidden inputs, so the values go with the form
const data = new FormData(form)
data.getAll('who')    // ['pw', …]
data.getAll('tags')`,
          `<form>
  <input class="gk-input" name="title">
  <div class="who"></div>
  <div class="gk-tags"></div>
  <button type="submit" class="gk-btn gk-btn--primary">${th ? 'สร้างงาน' : 'Create task'}</button>
</form>`,
          `/* nothing to add: it fills the width of its box */`);
        },
      },
    ],
    api: [
      ['multiSelect(el, { options, value, placeholder, max, creatable, closeOnSelect, name, disabled, words, onChange, onCreate })', 'Options are strings or <code>{ value, label, sub, group, person, color, icon, disabled }</code>. <code>person: true</code> (or <code>{ name, ini, tone }</code>) shows an avatar, <code>color</code> a dot.'],
      ['ms.value · ms.selected · ms.set(values) · ms.add(v) · ms.remove(v) · ms.clear()', '<code>value</code> is the chosen values in the order picked; <code>selected</code> the full options.'],
      ['ms.open() · ms.close() · ms.focus() · ms.setOptions(list) · ms.destroy()', '<code>setOptions</code> swaps the list, e.g. after loading it from a server.'],
      ['--gk-ms-list-h', 'Tallest the list gets (280px). It opens upwards when there is no room below.'],
    ],
    notes: '<p>Keyboard: arrows move through the list, Enter picks, Escape closes, Backspace twice removes the last chip, Left walks along the chips (Delete removes one). Matching ignores accents and upper/lower case. The field is a combobox and the list a multi-select listbox for screen readers, and a hidden status line reads out what was added or removed. With reduced motion the chips appear and leave without flying.</p>',
  },
  /* ======================================================================= forms › combobox */
  combobox: {
    title: 'Combobox',
    lead: 'A text field you type into to find <b>one</b> option — a country, a province, a person. The list <b>opens with a quick scale from the field</b>, the matching letters are marked, the highlight <b>stretches from row to row</b> as you move, and the option you pick <b>settles from its row into the field</b>. The options can come from a list or from your server.',
    examples: [
      {
        title: 'Ship to',
        desc: 'Click the field or start typing (accents don’t matter: try “reykjavik”, or a Thai province name). ↓ ↑ move, Home / End jump, Enter picks, Escape closes and a second Escape clears.',
        stage: { height: 470, pad: true },
        controls: [
          { type: 'seg', key: 'list', label: 'List', options: [['countries', 'Countries'], ['provinces', 'Thai provinces']], value: 'countries' },
          { type: 'switch', key: 'groups', label: 'Groups', value: true },
          { type: 'switch', key: 'clearable', label: 'Clear button', value: true },
          { type: 'switch', key: 'custom', label: 'Allow your own text', value: false },
          { type: 'switch', key: 'rm', label: 'Reduced motion', value: false },
          { type: 'button', key: 'set', label: 'Set from code', icon: 'edit', run: (stage, c) => stage.querySelector('.cp-cb').__cb?.set(c.list === 'countries' ? 'jp' : 'pkt') },
          { type: 'button', key: 'clear', label: 'Clear', icon: 'refresh', run: (stage) => stage.querySelector('.cp-cb').__cb?.clear() },
        ],
        html: () => '<div class="cp-cb-wrap"><div class="cp-cb"></div><p class="cp-cb-out"></p></div>',
        mount: (stage, c) => {
          const box = stage.querySelector('.cp-cb'), out = stage.querySelector('.cp-cb-out');
          M.reduceMotion(c.rm ? true : null);
          const show = (v, x) => { out.innerHTML = `value: <code>${esc(JSON.stringify(v))}</code>${x?.custom ? ' <small>(typed)</small>' : ''}`; };
          const cb = C.combobox(box, {
            label: c.list === 'countries' ? 'Ship to' : 'Province',
            options: cbPlaces(c), value: c.list === 'countries' ? 'th' : 'bkk',
            placeholder: c.list === 'countries' ? 'Search countries…' : 'Search provinces…',
            clearable: c.clearable, allowCustom: c.custom, onChange: show,
          });
          box.__cb = cb; show(cb.value);
          return () => { cb.destroy(); M.reduceMotion(null); };
        },
        code: (c) => {
          const ctry = c.list === 'countries', grp = (g) => (c.groups ? `, group: '${g}'` : '');
          const rows = ctry
            ? `    { value: 'th', label: 'Thailand', sub: 'Bangkok', icon: 'plane'${grp('Asia')} },
    { value: 'jp', label: 'Japan', sub: 'Tokyo', icon: 'plane'${grp('Asia')} },
    { value: 'de', label: 'Germany', sub: 'Berlin', icon: 'plane'${grp('Europe')} },
    // …
    { value: 'aq', label: 'Antarctica', sub: 'We don’t ship here yet', icon: 'plane'${grp('Oceania & Africa')}, disabled: true },`
            : `    { value: 'cnx', label: 'Chiang Mai', sub: 'เชียงใหม่', icon: 'pin'${grp('North')} },
    { value: 'bkk', label: 'Bangkok', sub: 'กรุงเทพมหานคร', icon: 'pin'${grp('Central')} },
    { value: 'pkt', label: 'Phuket', sub: 'ภูเก็ต', icon: 'pin'${grp('South')} },
    // …   (sub is searched too)`;
          const extra = [c.clearable ? '' : 'clearable: false,                 // no × and Escape won’t clear', c.custom ? 'allowCustom: true,                // Enter keeps what was typed (the option gets custom: true)' : ''].filter(Boolean);
          return tabsOf(`import { combobox } from '@gecko-ui-kit/components'
${c.rm ? "import { reduceMotion } from '@gecko-ui-kit/motion'\n\nreduceMotion(true)   // the list appears at once and the highlight jumps\n" : ''}
const place = combobox(document.querySelector('#${ctry ? 'country' : 'province'}'), {
  label: '${ctry ? 'Ship to' : 'Province'}',
  options: [${c.groups ? '                                       // rows with the same group sit under one heading' : ''}
${rows}
  ],
  value: '${ctry ? 'th' : 'bkk'}',
  placeholder: '${ctry ? 'Search countries…' : 'Search provinces…'}',${extra.length ? `\n  ${extra.join('\n  ')}` : ''}
  onChange: (value, option) => save({ ${ctry ? 'country' : 'province'}: value }),
})
// place.value · place.option · place.set('${ctry ? 'jp' : 'pkt'}') · place.clear() · place.open()`,
          `<div id="${ctry ? 'country' : 'province'}"></div>`,
          `/* it fills its box's width; the list is at most --gk-cb-list-h tall */
#${ctry ? 'country' : 'province'} { max-width: 420px; --gk-cb-list-h: 300px; }`);
        },
      },
      {
        title: 'Search people (from a server)',
        desc: 'Each search goes to a pretend server that answers in 400 ms. Type quickly: older searches are cancelled, and the list you see keeps showing (dimmed) until the new answer arrives.',
        stage: { height: 470, pad: true },
        controls: [
          { type: 'seg', key: 'lang', label: 'Language', options: [['th', 'ไทย'], ['en', 'English']], value: 'th' },
          { type: 'seg', key: 'min', label: 'Letters before searching', options: [['0', '0'], ['1', '1'], ['2', '2']], value: '1' },
          { type: 'switch', key: 'fail', label: 'Server fails every other time', value: false },
        ],
        html: (c) => '<div class="cp-cb-wrap"><div class="cp-cb"></div><p class="cp-cb-out"></p></div>',
        mount: (stage, c) => {
          const T = CB_T[c.lang], box = stage.querySelector('.cp-cb'), out = stage.querySelector('.cp-cb-out');
          const show = (v, x) => { out.innerHTML = `${esc(T.picked)}: ${x ? `<b>${esc(x.label)}</b> <code>${esc(v)}</code>` : esc(T.none)}`; };
          const cb = C.combobox(box, { label: T.label, placeholder: T.ph, source: cbServer(c.lang, c.fail), minChars: +c.min, words: T.words, onChange: show });
          show(null, null);
          return () => cb.destroy();
        },
        code: (c) => {
          const th = c.lang === 'th';
          return tabsOf(`import { combobox } from '@gecko-ui-kit/components'
${th ? `
const words = { empty: 'ไม่พบรายชื่อ', loading: 'กำลังค้นหา…', error: 'ค้นหาไม่สำเร็จ', retry: 'ลองอีกครั้ง',
  clear: 'ล้าง', min: (n) => \`พิมพ์อย่างน้อย \${n} ตัวอักษร\`, results: (n) => \`พบ \${n} คน\`,
  chosen: (name) => \`เลือก \${name} แล้ว\`, custom: (t) => \`ใช้ “\${t}”\` }
` : ''}
const who = combobox(document.querySelector('#assignee'), {
  label: '${th ? 'มอบหมายให้' : 'Assign to'}',
  placeholder: '${th ? 'ค้นหาชื่อหรือตำแหน่ง…' : 'Search by name or role…'}',
  source: async (query, { signal }) => {           // signal: a newer search cancels this one
    const res = await fetch(\`/api/people?q=\${encodeURIComponent(query)}\`, { signal })
    if (!res.ok) throw new Error(res.status)${c.fail ? '         // the list shows the error with “Try again”' : ''}
    const people = await res.json()
    return people.map((p) => ({ value: p.id, label: p.name, sub: p.role, icon: 'user' }))
  },
  minChars: ${c.min},${+c.min ? `                                      // ${c.min === '1' ? 'one letter' : 'two letters'} before the first search` : '                                      // empty text asks for everyone'}
  debounce: 150,                                   // waits for a pause in typing${th ? '\n  words,' : ''}
  onChange: (id, person) => assign(id),
})`,
          '<div id="assignee"></div>',
          `#assignee { max-width: 420px; }`);
        },
      },
    ],
    api: [
      ['combobox(el, { options | source, value, placeholder, clearable, allowCustom, minChars, debounce, maxResults, name, disabled, label, words, onChange, onInput })', 'Options are strings or <code>{ value, label, sub, icon, group, disabled }</code>; the label, sub and value are searched. <code>source(query, { signal })</code> returns (a promise of) options instead; pass <code>value</code> as <code>{ value, label }</code> then. <code>name</code> adds a hidden input for plain forms.'],
      ['onChange(value, option, cb) · onInput(text, cb)', '<code>onChange</code> runs when the pick changes (<code>null</code> when cleared). Typed text kept with <code>allowCustom</code> comes as <code>{ value, label, custom: true }</code>.'],
      ['cb.value · cb.option · cb.isOpen · cb.set(value) · cb.clear() · cb.open() · cb.close() · cb.focus() · cb.setOptions(list) · cb.destroy()', '<code>set</code> picks without calling <code>onChange</code>.'],
      ['words: { placeholder, empty, loading, error, retry, clear, toggle, custom, min, results, chosen, cleared }', 'Every text it shows or reads out. <code>custom(text)</code>, <code>min(n)</code>, <code>results(n)</code> and <code>chosen(label)</code> are functions.'],
      ['--gk-cb-list-h', 'Tallest the list gets (300px). It opens upwards when there is no room below.'],
    ],
    notes: '<p>The field is an ARIA 1.2 <code>combobox</code> (<code>aria-expanded</code>, <code>aria-controls</code>, <code>aria-autocomplete="list"</code>, <code>aria-activedescendant</code>) and the list a <code>listbox</code> of <code>option</code>s, with groups as labelled <code>group</code>s; focus never leaves the field. ↓ opens (Alt + ↓ opens without moving), ↑ ↓ move, Home / End jump to the first or last row, Enter picks, Escape closes and puts the pick back, a second Escape clears, Tab just closes. Leaving the field with empty text clears the pick (when <code>clearable</code>); with <code>allowCustom</code> the typed text is kept. Matching ignores accents and upper/lower case. A hidden status line reads out the number of results and the pick. With reduced motion the list appears at once, the highlight jumps and the pick doesn’t travel.</p>',
  },
  /* ======================================================================= forms › tags */
  tags: {
    title: 'Tags input',
    lead: 'Type words — emails, topics, skills — and each one becomes a tag. A comma or Enter makes a tag, and pasting “a, b, c” makes three. New tags <b>pop out of the caret</b>; a removed tag shrinks away and <b>the others slide over</b>. Adding one that is already there makes that tag shake; text that fails the check shakes the field and says why.',
    examples: [
      {
        title: 'Email recipients',
        desc: 'Type an address and press Enter, comma or space — or paste a few at once (“a@shop.com, b@shop.com”). Try a wrong address, one that is already there, and Backspace twice. ← walks back along the tags; Delete removes the one in focus.',
        stage: { height: 380, pad: true },
        controls: [
          { type: 'switch', key: 'validate', label: 'Check the address', value: true },
          { type: 'seg', key: 'max', label: 'Most', options: [['0', 'No limit'], ['3', '3'], ['5', '5']], value: '5' },
          { type: 'switch', key: 'unique', label: 'No repeats', value: true },
          { type: 'button', key: 'clear', label: 'Clear', icon: 'refresh', run: (stage) => stage.querySelector('.cp-ti').__ti?.clear() },
        ],
        html: () => '<div class="cp-ti-wrap"><span class="cp-ti-lab">To</span><div class="cp-ti"></div><p class="cp-ti-out"></p></div>',
        mount: (stage, c) => {
          const box = stage.querySelector('.cp-ti'), out = stage.querySelector('.cp-ti-out');
          const show = (v) => { out.innerHTML = `value: <code>${esc(JSON.stringify(v))}</code>`; };
          const ti = box.__ti = C.tagsInput(box, {
            value: ['nok@example.com', 'ops@example.com'], placeholder: 'Add people by email…',
            separators: [',', ';', ' ', 'Enter', 'Tab'], max: +c.max, unique: c.unique, transform: (t) => t.toLowerCase(),
            validate: c.validate ? (t) => TI_EMAIL.test(t) || 'That doesn’t look like an email address' : null,
            name: 'to', words: { label: 'To', hint: 'Press Enter, a comma or a space to add. Backspace removes the last one.' }, onChange: show,
          });
          show(ti.value);
          return () => ti.destroy();
        },
        code: (c) => {
          const opts = [
            "value: ['nok@example.com', 'ops@example.com'],",
            "placeholder: 'Add people by email…',",
            "separators: [',', ';', ' ', 'Enter', 'Tab'],   // Tab adds too (Shift+Tab still leaves)",
            "transform: (t) => t.toLowerCase(),",
            c.validate ? "validate: (t) => isEmail(t) || 'That doesn’t look like an email address',   // the message shows under the field" : '',
            +c.max ? `max: ${c.max},                                    // a counter shows ${c.max === '3' ? '2/3' : '2/5'} and pulses at the limit` : '',
            !c.unique ? 'unique: false,                              // the same address may go in twice' : '',
            "name: 'to',                                   // a hidden input: 'nok@example.com,ops@example.com'",
            "words: { label: 'To', hint: 'Press Enter, a comma or a space to add.' },",
            'onChange: (emails) => saveDraft({ to: emails }),',
          ].filter(Boolean);
          return tabsOf(`import { tagsInput } from '@gecko-ui-kit/components'
${c.validate ? '\nconst isEmail = (t) => /^[^\\s@]+@[^\\s@]+\\.[^\\s@]{2,}$/.test(t)\n' : ''}
const to = tagsInput(document.querySelector('#to'), {
  ${opts.join('\n  ')}
})
// to.value · to.add('team@example.com') · to.remove(0) · to.remove('ops@example.com') · to.clear() · to.focus()`,
          '<div id="to"></div>',
          `/* it fills its box's width and grows a line at a time */
#to { max-width: 460px; }`);
        },
      },
      {
        title: 'Topics with suggestions',
        desc: 'Start typing and pick from the list under the field with ↑ ↓ and Enter (or a click); ↓ in an empty box shows them all. A topic already added drops out of the list.',
        stage: { height: 460, pad: true },
        controls: [
          { type: 'seg', key: 'lang', label: 'Language', options: [['th', 'ไทย'], ['en', 'English']], value: 'th' },
          { type: 'switch', key: 'sugg', label: 'Suggestions', value: true },
          { type: 'switch', key: 'lower', label: 'Make lowercase', value: true },
          { type: 'switch', key: 'rm', label: 'Reduced motion', value: false },
          { type: 'button', key: 'clear', label: 'Clear all', icon: 'refresh', run: (stage) => stage.querySelector('.cp-ti-topics').__ti?.clear() },
        ],
        html: (c) => { const T = TI_T[c.lang]; return `<form class="gk-card cp-ti-form"><h3>${esc(T.title)}</h3><label class="cp-ti-field"><small>${esc(T.name)}</small><input class="gk-input" name="headline" value="${esc(T.head)}"></label><div class="cp-ti-field"><small>${esc(T.label)}</small><div class="cp-ti-topics"></div></div>${C.btn(T.save, { variant: 'primary', icon: 'send', type: 'submit', block: true })}<p class="cp-ti-out"></p></form>`; },
        mount: (stage, c) => {
          M.reduceMotion(c.rm ? true : null);
          const T = TI_T[c.lang], form = stage.querySelector('.cp-ti-form'), out = form.querySelector('.cp-ti-out');
          const show = () => { out.innerHTML = `topics: <code>${esc(new FormData(form).get('topics'))}</code>`; };
          const ti = form.querySelector('.cp-ti-topics').__ti = C.tagsInput(form.querySelector('.cp-ti-topics'), {
            value: T.topics, placeholder: T.ph, suggestions: c.sugg ? T.suggest : [], max: 6,
            transform: c.lower ? (t) => t.toLowerCase() : null, name: 'topics', words: T.words, onChange: show,
          });
          form.addEventListener('submit', (e) => { e.preventDefault(); O.toast(T.saved(ti.value.length), { icon: 'check' }); });
          show();
          return () => { ti.destroy(); M.reduceMotion(null); };
        },
        code: (c) => {
          const th = c.lang === 'th', T = TI_T[c.lang];
          const opts = [
            `value: ${lit(T.topics)},`,
            `placeholder: '${T.ph}',`,
            c.sugg ? `suggestions: [${T.suggest.slice(0, 4).map(q).join(', ')} /* … */],   // a short list under the field` : '',
            'max: 6,',
            c.lower ? 'transform: (t) => t.toLowerCase(),         // “Design” and “design” become one' : '',
            "name: 'topics',                            // the form sends topics=" + T.topics.join(','),
            th ? 'words,' : '',
            'onChange: (topics) => saveDraft({ topics }),',
          ].filter(Boolean);
          return tabsOf(`import { tagsInput } from '@gecko-ui-kit/components'
${c.rm ? "import { reduceMotion } from '@gecko-ui-kit/motion'\n\nreduceMotion(true)   // tags appear and go without popping or sliding\n" : ''}${th ? `
const words = {
  label: 'หัวข้อ', hint: 'กด Enter หรือจุลภาคเพื่อเพิ่ม กด Backspace เพื่อลบอันล่าสุด',
  remove: (t) => 'ลบ ' + t, added: (t) => 'เพิ่ม ' + t + ' แล้ว', removed: (t) => 'ลบ ' + t + ' แล้ว',
  duplicate: (t) => 'มี ' + t + ' อยู่แล้ว', invalid: (t) => 'เพิ่ม “' + t + '” ไม่ได้',
  max: (n) => 'เพิ่มได้สูงสุด ' + n + ' หัวข้อ', suggestions: 'หัวข้อแนะนำ',
}
` : ''}
const topics = tagsInput(form.querySelector('.topics'), {
  ${opts.join('\n  ')}
})`,
          `<form>
  <input class="gk-input" name="headline">
  <div class="topics"></div>
  <button type="submit" class="gk-btn gk-btn--primary">${esc(T.save)}</button>
</form>`,
          `/* the suggestion list is at most --gk-ti-list-h tall */
.topics { --gk-ti-list-h: 220px; }`);
        },
      },
    ],
    api: [
      ['tagsInput(el, { value, placeholder, suggestions, max, unique, separators, validate, transform, name, disabled, words, onChange })', '<code>separators</code> are single characters or the keys <code>\'Enter\'</code> and <code>\'Tab\'</code> (default <code>[\',\', \'Enter\']</code>); pasted text is also split on new lines. <code>transform</code> runs first, then the repeat check (<code>unique</code> ignores upper/lower case and accents), <code>max</code>, then <code>validate</code>, which returns <code>true</code> or a message to show. <code>name</code> adds one hidden input with the tags joined by commas.'],
      ['ti.value · ti.add(text) · ti.remove(text | index) · ti.clear() · ti.focus() · ti.destroy()', '<code>add</code> goes through the same checks as typing and returns <code>true</code> when the tag went in. <code>onChange(tags, ti)</code> runs after every add and remove.'],
      ['words: { label, placeholder, hint, remove, added, removed, duplicate, invalid, max, count, suggestions }', 'Every text it shows or reads out. <code>remove(t)</code> names each × button (“Remove design”); <code>hint</code> is read with the field, so change it if you change the separators.'],
      ['--gk-ti-list-h', 'Tallest the suggestion list gets (220px).'],
    ],
    notes: '<p>Keyboard: a separator or Enter adds, Backspace in an empty box marks the last tag and a second Backspace removes it, ← at the start of the box steps onto the tags, ← → walk along them, Delete or Backspace removes the one in focus, Escape goes back to the box. With suggestions the box is a combobox: ↑ ↓ move, Enter picks, Escape closes. A hidden status line reads out what was added or removed, and the message under the field (repeat, too many, not valid) is a live region. With reduced motion the tags appear and go at once and nothing shakes; the messages still show.</p>',
  },
  /* ======================================================================= forms › slider */
  slider: {
    title: 'Slider',
    lead: 'Drag to pick a number between a low and a high end. The track fills behind the thumb, and the thumb grows a little while you hold it.',
    examples: [
      {
        title: 'Slider',
        desc: 'Drag the thumb, or click it and use the arrow keys. A bigger step makes it jump.',
        stage: { height: 200 },
        controls: [
          { type: 'range', key: 'step', label: 'Step', min: 1, max: 20, step: 1, value: 5 },
          { type: 'switch', key: 'disabled', label: 'Disabled', value: false },
        ],
        html: (c) => `<div class="cp-form">${C.field('Volume', C.range({ min: 0, max: 100, step: c.step, value: 60, a: c.disabled ? 'disabled' : '' }), '<output>60</output>%')}</div>`,
        mount: (stage) => {
          const r = stage.querySelector('.gk-range'), o = stage.querySelector('output');
          r.addEventListener('input', () => { o.textContent = r.value; });
        },
        code: (c) => tabsOf(`import { field, range, bindAll } from '@gecko-ui-kit/components'

form.innerHTML = field('Volume', range({ min: 0, max: 100, step: ${c.step}, value: 60${c.disabled ? ", a: 'disabled'" : ''} }), '<output>60</output>%')
bindAll(form)   // keeps the filled part of the track in step with the thumb

const slider = form.querySelector('.gk-range'), out = form.querySelector('output')
slider.addEventListener('input', () => { out.textContent = slider.value })

// already have the markup? just add the class: <input type="range" class="gk-range">`,
        C.field('Volume', C.range({ min: 0, max: 100, step: c.step, value: 60, a: c.disabled ? 'disabled' : '' }), '<output>60</output>%')),
      },
      {
        title: 'Slider with a live preview',
        desc: 'The slider changes the size of the text above it as you drag. Set the smallest and largest size.',
        stage: { height: 260 },
        controls: [
          { type: 'range', key: 'min', label: 'Smallest', min: 8, max: 20, step: 1, value: 12, unit: 'px' },
          { type: 'range', key: 'max', label: 'Largest', min: 28, max: 72, step: 2, value: 48, unit: 'px' },
        ],
        html: (c) => {
          const mid = Math.round((c.min + c.max) / 2);
          return `<div class="cp-box"><div class="cp-preview" style="font-size:${mid}px">Hello</div>${C.field('Text size', C.range({ min: c.min, max: c.max, value: mid }), `<output>${mid}</output> px`)}</div>`;
        },
        mount: (stage) => {
          const r = stage.querySelector('.gk-range'), o = stage.querySelector('output'), p = stage.querySelector('.cp-preview');
          r.addEventListener('input', () => { o.textContent = r.value; p.style.fontSize = r.value + 'px'; });
        },
        code: (c) => {
          const mid = Math.round((c.min + c.max) / 2);
          return tabsOf(`import { field, range, bindAll } from '@gecko-ui-kit/components'

box.innerHTML = field('Text size', range({ min: ${c.min}, max: ${c.max}, value: ${mid} }), '<output>${mid}</output> px')
bindAll(box)

const slider = box.querySelector('.gk-range'), out = box.querySelector('output')
slider.addEventListener('input', () => {
  out.textContent = slider.value
  preview.style.fontSize = slider.value + 'px'   // anything can follow the value
})`, C.field('Text size', C.range({ min: c.min, max: c.max, value: mid }), `<output>${mid}</output> px`));
        },
      },
    ],
    api: [
      ['range({ min, max, step, value, a })', 'A slider (<code>&lt;input type="range" class="gk-range"&gt;</code>). <code>a</code> is extra attributes, e.g. <code>\'name="hours"\'</code> or <code>\'disabled\'</code>.'],
      ['bindRanges(root)', 'Keeps the filled part of the track in step with the value, and fills it up from zero when it first shows. <code>bindAll(root)</code> calls it for you.'],
      ['input event', 'Fires on every move while dragging. Use <code>change</code> if you only want the final value.'],
    ],
  },
  /* ======================================================================= forms › rangeslider */
  rangeslider: {
    title: 'Range slider',
    lead: 'Two thumbs on one track pick a low and a high value — a price filter, opening hours. A grabbed thumb <b>grows with a spring</b> and a bubble shows its value; press the track and the nearest thumb <b>glides there</b>, or drag the filled middle to move both. Bars of a histogram behind the track <b>light up as they come inside the range</b>.',
    examples: [
      {
        title: 'Price filter',
        desc: 'Drag a thumb, press the track, or drag the blue middle to slide the whole range. Type a price in a box and press Enter. Keyboard: ← → one step, Page Up/Down ten, Home/End to the ends.',
        stage: { height: 480, pad: true },
        controls: [
          { type: 'seg', key: 'lang', label: 'Language', options: [['th', 'ไทย'], ['en', 'English']], value: 'th' },
          { type: 'switch', key: 'hist', label: 'Histogram', value: true },
          { type: 'switch', key: 'inputs', label: 'Number boxes', value: true },
          { type: 'seg', key: 'marks', label: 'Marks', options: [['none', 'None'], ['every', 'Every ฿2,500'], ['list', 'Chosen values']], value: 'none' },
          { type: 'seg', key: 'step', label: 'Step', options: [['1', '฿1'], ['100', '฿100'], ['500', '฿500']], value: '100' },
          { type: 'button', key: 'set', label: 'Set ฿2,000 – ฿6,000', icon: 'zap', run: (stage) => stage.querySelector('.cp-rs').__rs?.set([2000, 6000]) },
        ],
        html: (c) => `<div class="gk-card cp-rs-card"><div class="cp-rs"></div>${C.btn(RS_T[c.lang].show(rsCount(1200, 4800)), { variant: 'primary', icon: 'search', block: true, cls: 'cp-rs-go' })}<p class="cp-rs-out"></p></div>`,
        mount: (stage, c) => {
          const T = RS_T[c.lang], box = stage.querySelector('.cp-rs'), go = stage.querySelector('.cp-rs-go span'), out = stage.querySelector('.cp-rs-out');
          const show = (v) => { go.textContent = T.show(rsCount(v[0], v[1])); out.innerHTML = `value: <code>${esc(JSON.stringify(v))}</code>`; };
          const rs = box.__rs = C.rangeSlider(box, {
            min: 0, max: 10000, step: +c.step, value: [1200, 4800], minGap: 500, format: rsBaht, label: T.label,
            histogram: c.hist ? RS_HIST : null, inputs: c.inputs, marks: RS_MARKS[c.marks], name: 'price', words: T.words, onInput: show,
          });
          show(rs.value);
          stage.querySelector('.cp-rs-go').addEventListener('click', () => O.toast(go.textContent, { icon: 'search' }));
          return () => rs.destroy();
        },
        code: (c) => {
          const th = c.lang === 'th';
          const opts = [
            `min: 0, max: 10000, step: ${c.step},`,
            'value: [1200, 4800],',
            'minGap: 500,                          // the thumbs stay at least ฿500 apart',
            'format: baht,                         // ฿1,200 – ฿4,800 in the bubble, the heading and the boxes',
            `label: '${RS_T[c.lang].label}',`,
            c.hist ? 'histogram: stays,                     // how many stays in each ฿400 band: [3, 6, 11, …]' : '',
            c.inputs ? 'inputs: true,                         // type a price; Enter or leaving the box applies it' : '',
            c.marks === 'every' ? 'marks: 2500,                           // a tick every ฿2,500' : '',
            c.marks === 'list' ? 'marks: [0, 1000, 5000, 10000],' : '',
            "name: 'price',                        // a <form> sends price_min and price_max",
            th ? "words: { min: 'ต่ำสุด', max: 'สูงสุด', to: 'ถึง' }," : '',
            'onInput: ([lo, hi]) => showCount(lo, hi),   // while dragging',
            'onChange: ([lo, hi]) => search(lo, hi),     // when the thumb is let go',
          ].filter(Boolean);
          return tabsOf(`import { rangeSlider } from '@gecko-ui-kit/components'

const baht = (v) => (v >= 10000 ? '฿10,000+' : '฿' + v.toLocaleString('en-US'))

const price = rangeSlider(document.querySelector('#price'), {
  ${opts.join('\n  ')}
})
// price.value → [1200, 4800] · price.set([2000, 6000]) · price.set([0, 10000], { silent: true })`,
          '<div id="price"></div>',
          `/* it fills its box's width */
#price { max-width: 420px; }
#price .gk-rs { --gk-rs-hist: 56px; --gk-rs-knob: 18px; }   /* histogram height, thumb size */`);
        },
      },
      {
        title: 'Time of day',
        desc: 'The value is minutes after midnight; format writes it as a clock time. The window can’t get shorter than the gap you pick — push one thumb into the other and it stops.',
        stage: { height: 300, pad: true, center: true },
        controls: [
          { type: 'seg', key: 'step', label: 'Step', options: [['15', '15 min'], ['30', '30 min'], ['60', '1 hour']], value: '30' },
          { type: 'seg', key: 'gap', label: 'Shortest window', options: [['0', 'Any'], ['60', '1 hour'], ['120', '2 hours']], value: '60' },
          { type: 'seg', key: 'clock', label: 'Clock', options: [['24', '24-hour'], ['12', '12-hour']], value: '24' },
          { type: 'switch', key: 'disabled', label: 'Disabled', value: false },
          { type: 'switch', key: 'rm', label: 'Reduced motion', value: false },
          { type: 'button', key: 'set', label: 'Set 13:00 – 17:00', icon: 'clock', run: (stage) => stage.querySelector('.cp-rs-t').__rs?.set([780, 1020]) },
        ],
        html: () => '<div class="cp-rs-time"><div class="cp-rs-t"></div><p class="cp-rs-say"></p></div>',
        mount: (stage, c) => {
          M.reduceMotion(c.rm ? true : null);
          const box = stage.querySelector('.cp-rs-t'), say = stage.querySelector('.cp-rs-say'), fmt = rsClock(c.clock === '12');
          const show = ([a, b]) => { say.innerHTML = `Delivered between <b>${fmt(a)}</b> and <b>${fmt(b)}</b> · <code>${esc(JSON.stringify([a, b]))}</code>`; };
          const rs = box.__rs = C.rangeSlider(box, { min: 360, max: 1320, step: +c.step, value: [540, 1080], minGap: +c.gap, format: fmt, marks: 240, label: 'Delivery window', disabled: c.disabled, onInput: show });
          show(rs.value);
          return () => { rs.destroy(); M.reduceMotion(null); };
        },
        code: (c) => {
          const h12 = c.clock === '12';
          const clock = h12
            ? `const clock = (m) => {
  const h = Math.floor(m / 60), mm = String(m % 60).padStart(2, '0')
  return (h % 12 || 12) + ':' + mm + (h < 12 ? ' AM' : ' PM')   // 540 → '9:00 AM'
}`
            : `const clock = (m) => String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0')   // 540 → '09:00'`;
          const opts = [
            `min: 6 * 60, max: 22 * 60, step: ${c.step},          // minutes after midnight: 06:00 – 22:00`,
            'value: [9 * 60, 18 * 60],',
            +c.gap ? `minGap: ${c.gap},                          // at least ${c.gap === '60' ? 'an hour' : 'two hours'}` : '',
            'format: clock,',
            'marks: 240,                             // 06:00, 10:00, 14:00, 18:00, 22:00',
            "label: 'Delivery window',",
            c.disabled ? 'disabled: true,' : '',
            'onChange: ([from, to]) => saveWindow(clock(from), clock(to)),',
          ].filter(Boolean);
          return tabsOf(`import { rangeSlider } from '@gecko-ui-kit/components'
${c.rm ? "import { reduceMotion } from '@gecko-ui-kit/motion'\n\nreduceMotion(true)   // the thumbs jump, no spring, no glide\n" : ''}
${clock}

const hours = rangeSlider(document.querySelector('#hours'), {
  ${opts.join('\n  ')}
})
hours.set([13 * 60, 17 * 60])   // glides to 13:00 – 17:00`,
          '<div id="hours"></div>',
          `#hours { max-width: 460px; }${c.disabled ? '\n/* disabled: .gk-rs.gk-is-disabled fades it and turns the cursor to not-allowed */' : ''}`);
        },
      },
    ],
    api: [
      ['rangeSlider(el, { min, max, step, value, minGap, format, parse, marks, histogram, inputs, name, label, disabled, words, onInput, onChange })', '<code>value</code> is <code>[low, high]</code> (default: the whole track). <code>marks</code> is a list of values or a number (a mark every n). <code>histogram</code> is a list of counts spread evenly from min to max; a bar lights up when its middle is inside the range. <code>inputs: true</code> adds two boxes under the track; <code>parse</code> reads them (default: the digits in the text). <code>name</code> adds two hidden inputs, <code>name_min</code> and <code>name_max</code>.'],
      ['onInput(value, rs) · onChange(value, rs)', '<code>onInput</code> runs on every change while dragging; <code>onChange</code> when a drag ends, a key is pressed, a mark is clicked or a box is committed.'],
      ['rs.value · rs.set([low, high], { silent }) · rs.destroy()', '<code>set</code> snaps to the step, keeps the thumbs <code>minGap</code> apart and glides them there; <code>silent</code> skips the callbacks.'],
      ['words: { min, max, to, range }', 'The thumbs’ names for screen readers and the boxes (“Minimum”, “Maximum”), the word between the boxes, and <code>range: (a, b) => a + \' – \' + b</code> for the heading.'],
      ['--gk-rs-hist · --gk-rs-knob', 'Histogram height (56px) and thumb size (18px).'],
    ],
    notes: '<p>Each thumb is a slider for screen readers, with its own name, limits that follow the other thumb (the low one can only go up to the high one minus <code>minGap</code>) and the formatted value read out. The thumbs never cross; when they sit on top of each other, dragging left takes the low one and dragging right the high one. Clicking inside the range moves the nearest thumb there; dragging there moves both. With reduced motion the thumbs jump, the spring and the bars’ grow-in are skipped, and the bubble appears without moving.</p>',
  },
  /* ======================================================================= forms › stepper */
  stepper: {
    title: 'Number stepper',
    lead: 'A number with − and +. Its digits <b>roll like an odometer</b> — up when it goes up, down when it goes down, only the ones that change. Hold a button and it keeps counting, faster and faster; at the limit the number gives a small elastic nudge. Click the number to type one in.',
    examples: [
      {
        title: 'Stepper',
        desc: 'Click, or hold + to count fast up to the limit. Click the number to type. Keyboard: arrows, Page Up/Down for ten steps, Home/End.',
        stage: { height: 260, center: true, pad: true },
        controls: [
          { type: 'seg', key: 'size', label: 'Size', options: [['sm', 'Small'], ['', 'Medium'], ['lg', 'Large']], value: 'lg' },
          { type: 'seg', key: 'step', label: 'Step', options: [['1', '1'], ['5', '5'], ['0.5', '0.5']], value: '1' },
          { type: 'seg', key: 'range', label: 'Range', options: [['10', '0 – 10'], ['999', '0 – 999'], ['none', 'No limit']], value: '999' },
          { type: 'seg', key: 'unit', label: 'Label', options: [['none', 'None'], ['kg', 'kg after'], ['baht', '฿ before']], value: 'none' },
          { type: 'switch', key: 'rm', label: 'Reduced motion', value: false },
          { type: 'button', key: 'jump', label: 'Set to 98', icon: 'zap', run: (stage) => stage.querySelector('.cp-st').__st?.set(98) },
        ],
        html: () => '<div class="cp-st-wrap"><div class="cp-st"></div><p class="cp-st-out"></p></div>',
        mount: (stage, c) => {
          const box = stage.querySelector('.cp-st'), out = stage.querySelector('.cp-st-out');
          M.reduceMotion(c.rm ? true : null);
          const show = (v) => { out.innerHTML = `value: <code>${esc(JSON.stringify(v))}</code>`; };
          const st = C.stepper(box, { value: 9, step: +c.step, size: c.size, ...(c.range !== 'none' ? { min: 0, max: +c.range } : {}), unit: c.unit === 'kg' ? 'kg' : '', prefix: c.unit === 'baht' ? '฿' : '', onChange: show });
          box.__st = st; show(st.value);
          return () => { st.destroy(); M.reduceMotion(null); };
        },
        code: (c) => {
          const opts = ['value: 9,', c.range !== 'none' ? `min: 0, max: ${c.range},` : '', +c.step !== 1 ? `step: ${c.step},${c.step === '0.5' ? '                 // one decimal shown: 9.5' : ''}` : '', c.unit === 'kg' ? "unit: 'kg',                // or (n) => (n === 1 ? 'day' : 'days')" : '', c.unit === 'baht' ? "prefix: '฿'," : '', c.size ? `size: '${c.size}',` : ''].filter(Boolean);
          return tabsOf(`import { stepper } from '@gecko-ui-kit/components'
${c.rm ? "import { reduceMotion } from '@gecko-ui-kit/motion'\n\nreduceMotion(true)   // digits change without rolling\n" : ''}
const st = stepper(document.querySelector('#qty'), {
  ${opts.join('\n  ')}
  onChange: (value) => save(value),
})
// st.value · st.set(98) · st.stepBy(1) · st.setRange({ max: 5 })`,
          `<div id="qty"></div>`,
          `/* sizes: size: 'sm' | 'lg', or set your own */
#qty .gk-st { --gk-st-h: ${c.size === 'lg' ? 56 : c.size === 'sm' ? 36 : 44}px; --gk-st-fs: ${c.size === 'lg' ? 24 : c.size === 'sm' ? 14 : 17}px; }`);
        },
      },
      {
        title: 'Booking',
        desc: 'Two steppers in a booking summary. The unit changes with the number (1 day, 2 days) and the total counts up.',
        stage: { height: 470, pad: true },
        controls: [
          { type: 'seg', key: 'lang', label: 'Language', options: [['th', 'ไทย'], ['en', 'English']], value: 'th' },
          { type: 'seg', key: 'maxd', label: 'Longest booking', options: [['7', '7 days'], ['30', '30 days']], value: '30' },
        ],
        html: (c) => { const T = ST_T[c.lang]; return `<div class="gk-card cp-st-card"><h3>${esc(T.title)}</h3><div class="cp-st-row"><span><b>${esc(T.days)}</b><small>${esc(T.daysSub)}</small></span><div class="cp-st-days"></div></div><div class="cp-st-row"><span><b>${esc(T.helmets)}</b><small>${esc(T.helmetsSub)}</small></span><div class="cp-st-hel"></div></div><div class="cp-st-total"><span>${esc(T.total)}</span><b class="cp-st-sum">฿0</b></div>${C.btn(T.book, { variant: 'primary', icon: 'check', block: true })}</div>`; },
        mount: (stage, c) => {
          const T = ST_T[c.lang], card = stage.querySelector('.cp-st-card'), sum = card.querySelector('.cp-st-sum');
          const money = (v) => `฿${Math.round(v).toLocaleString('en-US')}`;
          const total = () => days.value * 350 + hel.value * 40 * days.value;
          const update = () => M.count(sum, total(), money, { duration: 0.5 });
          const days = C.stepper(card.querySelector('.cp-st-days'), { value: 3, min: 1, max: +c.maxd, unit: T.day, size: 'sm', words: T.words, onChange: update });
          const hel = C.stepper(card.querySelector('.cp-st-hel'), { value: 0, min: 0, max: 2, size: 'sm', words: T.words, onChange: update });
          M.count(sum, total(), money, { duration: 0.6, from: 0 });
          card.querySelector('.gk-btn').addEventListener('click', () => O.toast(T.done(money(total())), { icon: 'check' }));
          return () => { days.destroy(); hel.destroy(); };
        },
        code: (c) => {
          const th = c.lang === 'th';
          return tabsOf(`import { stepper } from '@gecko-ui-kit/components'
import { count } from '@gecko-ui-kit/motion'

const days = stepper(card.querySelector('.days'), {
  value: 3, min: 1, max: ${c.maxd}, size: 'sm',
  unit: ${th ? "'วัน'" : "(n) => (n === 1 ? 'day' : 'days')"},${th ? `
  words: { less: 'ลด', more: 'เพิ่ม', min: (n) => \`น้อยสุด \${n}\`, max: (n) => \`มากสุด \${n}\` },` : ''}
  onChange: update,
})
const helmets = stepper(card.querySelector('.helmets'), { value: 0, min: 0, max: 2, size: 'sm', onChange: update })

function update() {
  const total = days.value * 350 + helmets.value * 40 * days.value
  count(sumEl, total, (v) => '฿' + Math.round(v).toLocaleString(), { duration: 0.5 })
}`,
          `<div class="days"></div>
<div class="helmets"></div>
<b class="sum">฿0</b>`,
          `/* nothing to add */`);
        },
      },
    ],
    api: [
      ["stepper(el, { value, min, max, step, unit, prefix, format, locale, size, name, disabled, words, onChange })", "<code>unit</code> can be a function: <code>(n) => (n === 1 ? 'day' : 'days')</code>. <code>step: 0.5</code> shows one decimal. <code>format</code> replaces the default grouping (1,250)."],
      ['st.value · st.set(n) · st.stepBy(±1) · st.setRange({ min, max })', '<code>stepBy</code> returns false at the limit (after the nudge). <code>setRange</code> pulls the value inside the new limits.'],
      ['--gk-st-h · --gk-st-fs', 'Height (44px) and number size (17px); <code>size: \'sm\' | \'lg\'</code> sets both.'],
    ],
    notes: '<p>The number is a spinbutton: arrows step, Page Up/Down step ten times, Home/End go to the limits, Enter or typing a digit lets you type a value (Enter keeps it, Escape cancels). The buttons repeat while held. A hidden status line says when a limit is reached. With reduced motion the digits change without rolling.</p>',
  },
  /* ======================================================================= forms › rating */
  rating: {
    title: 'Rating',
    lead: 'Stars (or hearts) to pick a score, or to show one. Moving over them fills a preview; picking <b>pops the stars one after another</b> and throws a few sparks from the last. On a phone, drag along them. Read-only shows any number, so 4.3 fills the fifth star by a third.',
    examples: [
      {
        title: 'Rating',
        desc: 'Hover and click; click the same star again to clear. Keyboard: ← → (or 1–5), Home, End, Delete.',
        stage: { height: 240, center: true, pad: true },
        controls: [
          { type: 'seg', key: 'icon', label: 'Icon', options: [['star', 'Star'], ['heart', 'Heart']], value: 'star' },
          { type: 'seg', key: 'size', label: 'Size', options: [['sm', 'Small'], ['', 'Medium'], ['lg', 'Large']], value: 'lg' },
          { type: 'switch', key: 'half', label: 'Half steps', value: false },
          { type: 'switch', key: 'words', label: 'Words', value: true },
          { type: 'switch', key: 'num', label: 'Number', value: false },
          { type: 'switch', key: 'ro', label: 'Read-only (4.3)', value: false },
          { type: 'switch', key: 'rm', label: 'Reduced motion', value: false },
        ],
        html: () => '<div class="cp-rt-wrap"><div class="cp-rt"></div><p class="cp-rt-out"></p></div>',
        mount: (stage, c) => {
          const box = stage.querySelector('.cp-rt'), out = stage.querySelector('.cp-rt-out');
          M.reduceMotion(c.rm ? true : null);
          const show = (v) => { out.innerHTML = `value: <code>${v}</code>`; };
          const r = C.rating(box, { value: c.ro ? 4.3 : 3, icon: c.icon, size: c.size, half: c.half, readOnly: c.ro, showValue: c.num, labels: c.words ? ['Bad', 'Poor', 'Okay', 'Good', 'Great'] : null, onChange: show });
          show(r.value);
          return () => { r.destroy(); M.reduceMotion(null); };
        },
        code: (c) => {
          const opts = [
            `value: ${c.ro ? 4.3 : 3},`,
            c.icon !== 'star' ? `icon: '${c.icon}',` : '',
            c.size ? `size: '${c.size}',` : '',
            c.half ? 'half: true,               // 3.5, 4.5 …' : '',
            c.ro ? 'readOnly: true,           // shows the score; 4.3 fills the fifth star by a third' : '',
            c.num ? 'showValue: true,' : '',
            c.words ? "labels: ['Bad', 'Poor', 'Okay', 'Good', 'Great'],"
              : '',
            !c.ro ? "name: 'score',            // a hidden input for plain forms" : '',
            !c.ro ? 'onChange: (value) => save(value),' : '',
          ].filter(Boolean);
          return tabsOf(`import { rating } from '@gecko-ui-kit/components'
${c.rm ? "import { reduceMotion } from '@gecko-ui-kit/motion'\n\nreduceMotion(true)   // stars fill without popping\n" : ''}
const stars = rating(document.querySelector('#score'), {
  ${opts.join('\n  ')}
})
// stars.value · stars.set(4)${c.ro ? ' · stars.setReadOnly(false)' : ''}`,
          `<div id="score"></div>`,
          `#score .gk-rt { --gk-rt-size: ${c.size === 'lg' ? 34 : c.size === 'sm' ? 17 : 24}px; --gk-rt-on: var(--gk-hue-${c.icon === 'heart' ? 'rose' : 'amber'}); }`);
        },
      },
      {
        title: 'Review a rental',
        desc: 'Pick a score and send it: the average, its stars and the bars below move to include your review.',
        stage: { height: 560, pad: true },
        controls: [
          { type: 'seg', key: 'lang', label: 'Language', options: [['th', 'ไทย'], ['en', 'English']], value: 'th' },
          { type: 'switch', key: 'half', label: 'Half steps', value: false },
        ],
        html: (c) => {
          const T = RT_T[c.lang];
          return `<div class="cp-rt-grid"><div class="gk-card cp-rt-card"><span class="cp-rt-bike">${icon('moto')}</span><h3>${esc(T.title)}</h3><small>${esc(T.bike)}</small><div class="cp-rt-pick"></div>`
            + `<textarea class="gk-input cp-rt-note" rows="3" placeholder="${esc(T.note)}"></textarea>${C.btn(T.send, { variant: 'primary', icon: 'send', block: true })}</div>`
            + `<div class="gk-card cp-rt-sum"><small>${esc(T.avg)}</small><b class="cp-rt-avg">0</b><div class="cp-rt-avgstars"></div><small class="cp-rt-n"></small>`
            + `<div class="cp-rt-bars">${[5, 4, 3, 2, 1].map((n) => `<div class="cp-rt-bar"><span>${n}${icon('star')}</span>${C.meter(0)}<em>0</em></div>`).join('')}</div></div></div>`;
        },
        mount: (stage, c) => {
          const T = RT_T[c.lang], counts = [...RT_COUNTS];
          const pick = C.rating(stage.querySelector('.cp-rt-pick'), { size: 'lg', half: c.half, labels: T.words, words: T.a11y });
          const avgStars = C.rating(stage.querySelector('.cp-rt-avgstars'), { readOnly: true, size: 'sm', words: T.a11y });
          const avgEl = stage.querySelector('.cp-rt-avg'), nEl = stage.querySelector('.cp-rt-n'), bars = [...stage.querySelectorAll('.cp-rt-bar')];
          let extra = 0;   // sum of half-star reviews beyond the buckets
          const paint = (first) => {
            const total = counts.reduce((a, b) => a + b, 0), sum = counts.reduce((a, n, i) => a + n * (5 - i), 0) + extra;
            const avg = Math.round((sum / total) * 10) / 10, top = Math.max(...counts);
            M.count(avgEl, avg, (v) => v.toFixed(1), { duration: first ? 0.9 : 0.5, ...(first ? { from: 0 } : {}) });
            avgStars.set(avg);
            nEl.textContent = T.reviews(total);
            bars.forEach((b, i) => { M.meter(b.querySelector('.gk-meter > i'), counts[i] / top, first ? 0.15 + i * 0.05 : 0); b.querySelector('em').textContent = counts[i]; });
          };
          paint(true);
          const send = stage.querySelector('.cp-rt-card .gk-btn');
          send.addEventListener('click', () => {
            const v = pick.value;
            if (!v) { M.shake(stage.querySelector('.cp-rt-pick')); O.toast(T.pick, { icon: 'info' }); return; }
            const bucket = Math.round(v); counts[5 - bucket]++; extra += v - bucket;
            paint(false); M.flash(avgEl);
            O.toast(T.thanks, { icon: 'check' });
            pick.set(0, { silent: true }); stage.querySelector('.cp-rt-note').value = '';
          });
          return () => { pick.destroy(); avgStars.destroy(); };
        },
        code: (c) => {
          const th = c.lang === 'th';
          return tabsOf(`import { rating } from '@gecko-ui-kit/components'

const pick = rating(form.querySelector('.stars'), {
  size: 'lg',${c.half ? '\n  half: true,' : ''}
  labels: ${th ? "['แย่', 'พอใช้', 'โอเค', 'ดี', 'ดีมาก']" : "['Bad', 'Poor', 'Okay', 'Good', 'Great']"},${th ? "\n  words: { label: 'คะแนนของคุณ', of: (v, max) => `${v} จาก ${max} ดาว` }," : ''}
  name: 'score',
})

// the average, read-only — 4.6 fills the fifth star most of the way
const average = rating(summary.querySelector('.stars'), { readOnly: true, size: 'sm', value: 4.6 })

form.addEventListener('submit', async (e) => {
  e.preventDefault()
  if (!pick.value) return shake(pick.root)
  const { avg } = await api.review({ score: pick.value, note: form.note.value })
  average.set(avg)
  pick.set(0, { silent: true })
})`,
          `<form>
  <div class="stars"></div>
  <textarea name="note" class="gk-input"></textarea>
  <button class="gk-btn gk-btn--primary">${th ? 'ส่งรีวิว' : 'Send review'}</button>
</form>
<div class="summary"><b>4.6</b><div class="stars"></div></div>`,
          `/* nothing to add */`);
        },
      },
    ],
    api: [
      ["rating(el, { value, max, half, readOnly, clearable, icon, size, labels, showValue, name, disabled, words, onChange })", "<code>icon</code> is any icon name (<code>'star'</code>, <code>'heart'</code>…). <code>labels</code> puts a word beside the stars (one per score). <code>readOnly</code> shows any number with a partial fill."],
      ['r.value · r.set(n, { silent }) · r.setReadOnly(bool)', '<code>set(0)</code> clears. <code>silent</code> skips <code>onChange</code>.'],
      ['--gk-rt-size · --gk-rt-on · --gk-rt-off · --gk-rt-gap', 'Star size (24px), filled colour (amber; rose for hearts), empty colour and the gap.'],
    ],
    notes: '<p>When you can pick, the stars are a slider: ← → step (by halves with <code>half</code>), 1–5 jump, Home/End go to the ends and Delete clears; screen readers hear “3 out of 5 (Okay)”. Read-only stars are one image labelled with the score. On touch screens drag along the stars and lift to pick. With reduced motion the stars fill without popping.</p>',
  },
  /* ======================================================================= forms › color */
  color: {
    title: 'Colour swatch',
    lead: 'A round colour picker. Click it and the browser opens its own colour chooser; the swatch pops a little when a colour is picked.',
    examples: [
      {
        title: 'Colour swatches',
        desc: 'Click a swatch and pick a colour. The label below takes the new colour.',
        stage: { height: 200 },
        controls: [
          { type: 'color', key: 'value', label: 'First colour', value: '#5b4cf0' },
          { type: 'switch', key: 'hex', label: 'Show the colour code', value: true },
        ],
        html: (c) => `<div class="cp-form">
          <div class="cp-dd-swatches">${[c.value, ...SWATCHES].map((v) => C.swatch(v, `aria-label="Colour ${v}"`)).join('')}<span class="gk-muted">Pick a colour</span></div>
          <div class="cp-dd-chip" style="--chip:${c.value}">${icon('droplet')}<span>${c.hex ? c.value : 'Label colour'}</span></div></div>`,
        mount: (stage, c) => {
          const chip = stage.querySelector('.cp-dd-chip');
          stage.querySelectorAll('.gk-swatch').forEach((s) => s.addEventListener('input', () => {
            chip.style.setProperty('--chip', s.value); if (c.hex) chip.querySelector('span').textContent = s.value; M.flash(chip);
          }));
        },
        code: (c) => tabsOf(`import { swatch, bindAll } from '@gecko-ui-kit/components'

box.innerHTML = swatch(${q(c.value)}, 'aria-label="Label colour"')
bindAll(box)   // the swatch pops when a colour is picked

box.querySelector('.gk-swatch').addEventListener('input', (e) => {
  label.style.background = e.target.value${c.hex ? '\n  label.textContent = e.target.value      // show the colour code' : ''}
})

// already have the markup? just add the class: <input type="color" class="gk-swatch">`, C.swatch(c.value, 'aria-label="Label colour"')),
      },
      {
        title: 'Pick the brand colour',
        desc: 'One swatch changes <code>--gk-accent</code> for everything inside the box: the button, the tag, the tick and the bar all follow.',
        stage: { height: 270 },
        controls: [
          { type: 'color', key: 'value', label: 'Start colour', value: '#0ea5e9' },
          { type: 'switch', key: 'soft', label: 'Tint the soft colours too', value: true },
        ],
        html: (c) => `<div class="cp-box cp-brand" style="${brandVars(c.value, c.soft)}">
          <div class="cp-row cp-row--start">${C.swatch(c.value, 'aria-label="Brand colour"')}<b>Brand colour</b><code class="cp-hex">${c.value}</code></div>
          <div class="cp-row cp-row--start cp-mt">${C.btn('Book a shift', { variant: 'primary', icon: 'plus' })}${C.tag('New', 'accent')}${C.chk(true, 'Done')}</div>
          <div class="cp-mt">${C.meter(0.62)}</div></div>`,
        mount: (stage, c) => {
          C.animateBits(stage);
          const box = stage.querySelector('.cp-brand'), hex = stage.querySelector('.cp-hex');
          stage.querySelector('.gk-swatch').addEventListener('input', (e) => { box.style.cssText = brandVars(e.target.value, c.soft); hex.textContent = e.target.value; });
        },
        code: (c) => tabsOf(`import { swatch, bindAll } from '@gecko-ui-kit/components'

picker.innerHTML = swatch(${q(c.value)}, 'aria-label="Brand colour"')
bindAll(picker)

const root = document.documentElement   // or any box: only what is inside it changes
picker.querySelector('.gk-swatch').addEventListener('input', (e) => {
  const c = e.target.value
  root.style.setProperty('--gk-accent', c)
  root.style.setProperty('--gk-accent-2', \`color-mix(in srgb, \${c} 85%, black)\`)   // hover shade${c.soft ? `
  root.style.setProperty('--gk-accent-soft', \`color-mix(in srgb, \${c} 16%, var(--gk-card))\`)
  root.style.setProperty('--gk-accent-line', \`color-mix(in srgb, \${c} 40%, var(--gk-card))\`)` : ''}
})`, C.swatch(c.value, 'aria-label="Brand colour"'), `/* the starting colour, set once for the whole page */
:root {
  --gk-accent: ${c.value};${c.soft ? `
  --gk-accent-soft: color-mix(in srgb, ${c.value} 16%, var(--gk-card));` : ''}
}`),
      },
    ],
    api: [
      ['swatch(value, a)', 'A round colour picker (<code>&lt;input type="color" class="gk-swatch"&gt;</code>). <code>value</code> is a colour like <code>\'#5b4cf0\'</code>; <code>a</code> is extra attributes.'],
      ['bindSwatches(root)', 'Gives each swatch a small pop when a colour is picked. <code>bindAll(root)</code> calls it for you.'],
      ['input / change events', '<code>input</code> fires while the colour is being chosen, <code>change</code> when the chooser closes.'],
      ['--gk-accent', 'The brand colour every component uses. See <a href="#/start/theming">Theme &amp; brand</a>.'],
    ],
  },
  /* ======================================================================= forms › switch */
  switch: {
    title: 'Switch',
    lead: 'A switch turns one setting on or off right away — no Save button needed. It is a real button with <code>role="switch"</code> and <code>aria-checked</code>, so keyboards and screen readers understand it.',
    examples: [
      {
        title: 'Switch',
        desc: 'Click a switch (or its text). The knob springs across and the change shows a toast.',
        stage: { height: 230 },
        controls: [
          { type: 'text', key: 'label', label: 'First label', value: 'Email alerts' },
          { type: 'switch', key: 'on', label: 'First starts on', value: true },
          { type: 'switch', key: 'disabled', label: 'Disable the last one', value: false },
        ],
        html: (c) => `<div class="cp-box cp-list">${[[c.label, c.on], ['Weekly summary', false], ['Show weekends', true]].map(([l, on], i) => `<div class="cp-set"><span>${esc(l)}</span>${C.sw(on, l, i === 2 && c.disabled ? 'disabled' : '')}</div>`).join('')}</div>`,
        mount: (stage) => {
          rowToggle(stage);
          watch(M.$$('.gk-switch', stage), isOn, (on, el) => say(`${el.getAttribute('aria-label')} ${on ? 'on' : 'off'}`, { icon: on ? 'check' : 'minus' }));
        },
        code: (c) => tabsOf(`import { sw, bindSwitches } from '@gecko-ui-kit/components'

list.innerHTML = [
  [${q(c.label)}, ${c.on}],
  ['Weekly summary', false],
  ['Show weekends', true${c.disabled ? ", 'disabled'" : ''}],
].map(([label, on, attrs]) => \`<div class="gk-row"><span>\${label}</span>\${sw(on, label, attrs)}</div>\`).join('')

bindSwitches(list, (button, on) => saveSetting(button.getAttribute('aria-label'), on))`,
        `<div class="gk-row"><span>${esc(c.label)}</span>${C.sw(c.on, c.label)}</div>`),
      },
      {
        title: 'Main switch',
        desc: 'One switch controls the rest: turn “Notifications” off and the rows under it lock.',
        stage: { height: 280 },
        controls: [
          { type: 'switch', key: 'on', label: 'Starts on', value: true },
          { type: 'seg', key: 'hide', label: 'When off', options: [['dim', 'Grey out'], ['hide', 'Fold away']], value: 'dim' },
        ],
        html: (c) => `<div class="cp-box cp-list cp-master${c.on ? '' : ' gk-is-off'}${c.hide === 'dim' ? ' cp-master--dim' : ''}">
          <div class="cp-set cp-set--head"><b>Notifications</b>${C.sw(c.on, 'Notifications', 'data-master')}</div>
          <div class="cp-master__subs"${!c.on && c.hide === 'hide' ? ' style="height:0;opacity:0"' : ''}>${MASTER_SUBS.map((l) => `<div class="cp-set"><span>${l}</span>${C.sw(true, l, c.on ? '' : 'disabled')}</div>`).join('')}</div></div>`,
        mount: (stage, c) => {
          rowToggle(stage);
          const box = stage.querySelector('.cp-master'), master = stage.querySelector('[data-master]'), subs = stage.querySelector('.cp-master__subs');
          watch(master, isOn, (on) => {
            M.$$('.gk-switch', subs).forEach((s) => (s.disabled = !on));
            box.classList.toggle('gk-is-off', !on);
            if (c.hide === 'hide') M.g.to(subs, { height: on ? 'auto' : 0, opacity: on ? 1 : 0, duration: M.D(0.45), ease: 'power3.inOut' });
            say(`Notifications ${on ? 'on' : 'off'}`, { icon: on ? 'bell' : 'minus' });
          });
        },
        code: (c) => tabsOf(`import { sw, bindSwitches } from '@gecko-ui-kit/components'${c.hide === 'hide' ? "\nimport { gsap } from '@gecko-ui-kit/motion'" : ''}

const on = ${c.on}
box.innerHTML = \`
  <div class="gk-row"><b>Notifications</b>\${sw(on, 'Notifications', 'data-main')}</div>
  <div class="subs">\${${lit(MASTER_SUBS)}.map((label) =>
    \`<div class="gk-row"><span>\${label}</span>\${sw(true, label, on ? '' : 'disabled')}</div>\`).join('')}</div>\`
const subs = box.querySelector('.subs')

bindSwitches(box, (button, on) => {
  if (!button.hasAttribute('data-main')) return saveSetting(button.getAttribute('aria-label'), on)
  subs.querySelectorAll('.gk-switch').forEach((s) => (s.disabled = !on))   // lock the rows
  ${c.hide === 'hide' ? 'gsap.to(subs, { height: on ? \'auto\' : 0, opacity: on ? 1 : 0, duration: 0.45 })   // fold away' : 'subs.classList.toggle(\'gk-is-off\', !on)                              // grey out (CSS tab)'}
})`, `<div class="gk-row"><b>Notifications</b>${C.sw(c.on, 'Notifications', 'data-main')}</div><div class="subs">${MASTER_SUBS.slice(0, 1).map((l) => `<div class="gk-row"><span>${l}</span>${C.sw(true, l, c.on ? '' : 'disabled')}</div>`).join('')}<!-- one row per setting --></div>`,
        c.hide === 'dim' ? `/* grey out the rows while the main switch is off */
.subs { transition: opacity .3s; }
.subs.gk-is-off { opacity: .45; }` : `/* needed so the rows can fold away */
.subs { overflow: hidden; }`),
      },
    ],
    api: [
      ['sw(on, label, attrs)', 'A switch. <code>label</code> becomes the <code>aria-label</code>; pass <code>\'disabled\'</code> as attrs to lock it.'],
      ['bindSwitches(root, onChange)', 'Flips <code>aria-checked</code> and springs the knob. <code>onChange(button, on)</code>.'],
      ['switchKnob(button, on, animate)', 'From <code>@gecko-ui-kit/motion</code>: move the knob yourself after changing the state in code.'],
    ],
  },
  /* ======================================================================= forms › checkbox */
  checkbox: {
    title: 'Checkbox',
    lead: 'A checkbox ticks items in a list, or says “yes, I agree”. Like the switch it is a real button with <code>role="checkbox"</code> and <code>aria-checked</code>.',
    examples: [
      {
        title: 'Checkbox list',
        desc: 'Tick tasks one by one, or use the top box to tick them all.',
        stage: { height: 290 },
        controls: [
          { type: 'switch', key: 'all', label: '“Select all” row', value: true },
          { type: 'seg', key: 'start', label: 'Start with', options: [['none', 'Nothing done'], ['some', 'Some done']], value: 'some' },
        ],
        html: (c) => {
          const done = TASKS.map((_, i) => c.start === 'some' && i < 2), n = done.filter(Boolean).length;
          return `<div class="cp-box cp-list cp-checks">
            ${c.all ? `<div class="cp-set cp-set--check cp-set--head">${C.chk(n === TASKS.length, 'Select all', 'data-all')}<b>All tasks</b><small class="cp-note cp-count">${n} of ${TASKS.length} done</small></div>` : ''}
            ${TASKS.map((t, i) => `<div class="cp-set cp-set--check">${C.chk(done[i], t)}<span>${esc(t)}</span></div>`).join('')}</div>`;
        },
        mount: (stage) => {
          rowToggle(stage);
          const items = M.$$('.gk-check:not([data-all])', stage), all = stage.querySelector('[data-all]'), count = stage.querySelector('.cp-count');
          const sync = () => {
            const n = items.filter(isOn).length;
            if (count) { count.textContent = `${n} of ${items.length} done`; M.flash(count); }
            all?.setAttribute('aria-checked', n === items.length);
            return n;
          };
          items.forEach((b) => b.addEventListener('click', () => { if (sync() === items.length) say('Everything is done', { tone: 'good' }); }));
          all?.addEventListener('click', () => {
            const on = isOn(all);
            items.forEach((b, i) => { if (isOn(b) !== on) { b.setAttribute('aria-checked', on); M.g.delayedCall(i * 0.05, () => M.pop(b)); } });
            sync(); say(on ? 'All tasks ticked' : 'All tasks cleared', { icon: on ? 'check' : 'minus' });
          });
        },
        code: (c) => {
          const done = TASKS.map((_, i) => c.start === 'some' && i < 2), n = done.filter(Boolean).length;
          const data = TASKS.map((t, i) => `  { title: ${q(t)}, done: ${done[i]} },`).join('\n');
          const row = '`<div class="gk-row">${chk(t.done, t.title)}<span>${t.title}</span></div>`';
          const js = c.all ? `import { chk, bindChecks } from '@gecko-ui-kit/components'

const tasks = [
${data}
]
const allDone = tasks.every((t) => t.done)

list.innerHTML =
  \`<div class="gk-row">\${chk(allDone, 'Select all', 'data-all')}<b>All tasks</b></div>\` +
  tasks.map((t) => ${row}).join('')

bindChecks(list, (button, on) => {
  const items = [...list.querySelectorAll('.gk-check:not([data-all])')]
  if (button.hasAttribute('data-all')) items.forEach((b) => b.setAttribute('aria-checked', on))   // tick or clear them all
  const done = items.filter((b) => b.getAttribute('aria-checked') === 'true').length
  list.querySelector('[data-all]').setAttribute('aria-checked', done === items.length)
  counter.textContent = \`\${done} of \${items.length} done\`
})` : `import { chk, bindChecks } from '@gecko-ui-kit/components'

const tasks = [
${data}
]
list.innerHTML = tasks.map((t) => ${row}).join('')

bindChecks(list, (button, on) => {
  const done = list.querySelectorAll('.gk-check[aria-checked="true"]').length
  counter.textContent = \`\${done} of \${tasks.length} done\`
})`;
          const html = `${c.all ? `<div class="gk-row">${C.chk(n === TASKS.length, 'Select all', 'data-all')}<b>All tasks</b></div>` : ''}${TASKS.slice(0, 2).map((t, i) => `<div class="gk-row">${C.chk(done[i], t)}<span>${t}</span></div>`).join('')}<!-- one row per task -->`;
          return tabsOf(js, html);
        },
      },
      {
        title: 'Tick to continue',
        desc: 'The button stays locked until the box is ticked — for “I agree” moments. Click the box or its text.',
        stage: { height: 240 },
        controls: [
          { type: 'text', key: 'label', label: 'Checkbox text', value: 'I have read the house rules' },
          { type: 'switch', key: 'hint', label: 'Say why the button is locked', value: true },
        ],
        html: (c) => `<div class="cp-box cp-agree"><div class="cp-set cp-set--check">${C.chk(false, c.label, 'data-agree')}<span>${esc(c.label)}</span></div>
          ${c.hint ? '<small class="cp-note cp-agree__hint">Tick the box to continue.</small>' : ''}${C.btn('Continue', { variant: 'primary', block: true, iconRight: 'arrowR', attrs: 'disabled data-go' })}</div>`,
        mount: (stage) => {
          rowToggle(stage);
          const box = stage.querySelector('[data-agree]'), go = stage.querySelector('[data-go]'), hint = stage.querySelector('.cp-agree__hint');
          box.addEventListener('click', () => {
            const on = isOn(box); go.disabled = !on;
            if (hint) hint.textContent = on ? 'All set.' : 'Tick the box to continue.';
            if (on) M.pop(go);
          });
          go.addEventListener('click', () => { M.pop(go); say('Welcome aboard', { tone: 'good' }); });
        },
        code: (c) => tabsOf(`import { chk, btn, bindChecks } from '@gecko-ui-kit/components'

box.innerHTML =
  \`<div class="gk-row">\${chk(false, ${q(c.label)})}<span>${esc(c.label)}</span></div>\` +${c.hint ? `
  '<small class="hint">Tick the box to continue.</small>' +` : ''}
  btn('Continue', { variant: 'primary', block: true, attrs: 'disabled' })

const go = box.querySelector('.gk-btn')${c.hint ? ", hint = box.querySelector('.hint')" : ''}
bindChecks(box, (button, on) => {
  go.disabled = !on   // the button only works once the box is ticked${c.hint ? "\n  hint.textContent = on ? 'All set.' : 'Tick the box to continue.'" : ''}
})`, `<div class="gk-row">${C.chk(false, c.label)}<span>${esc(c.label)}</span></div>${c.hint ? '<small class="hint">Tick the box to continue.</small>' : ''}${C.btn('Continue', { variant: 'primary', block: true, attrs: 'disabled' })}`),
      },
    ],
    api: [
      ['chk(on, label, attrs)', 'A checkbox button with a tick icon. <code>label</code> becomes the <code>aria-label</code>.'],
      ['bindChecks(root, onChange)', 'Flips <code>aria-checked</code> with a small pop. <code>onChange(button, on)</code>.'],
      ['aria-checked', 'Read it with <code>button.getAttribute(\'aria-checked\') === \'true\'</code>; set it to tick a box from code.'],
    ],
  },
  /* ======================================================================= forms › radiocards */
  radiocards: {
    title: 'Radio cards',
    lead: 'Pick one of a few choices, shown as cards with room for a title, a short description and a price. The picked card gets a <b>ring and a soft tint</b>, its round mark <b>fills and a tick pops in</b> with a little overshoot, and the card gives a small bounce. Underneath they are real radio buttons, so the arrow keys work just like normal radios.',
    examples: [
      {
        title: 'Delivery options',
        desc: 'Click a card, or Tab into the group and use the arrow keys. The line under the cards shows <code>value</code> after each change.',
        stage: { height: 380, pad: true, center: true },
        controls: [
          { type: 'seg', key: 'layout', label: 'Layout', options: [['list', 'List'], ['grid', 'Grid']], value: 'list' },
          { type: 'switch', key: 'icons', label: 'Icons', value: false },
          { type: 'switch', key: 'price', label: 'Prices', value: true },
          { type: 'switch', key: 'badge', label: '“Popular” badge', value: true },
          { type: 'switch', key: 'off', label: 'Last one disabled', value: false },
          { type: 'switch', key: 'rm', label: 'Reduced motion', value: false },
        ],
        html: () => '<div class="cp-rc"><div class="cp-rc__group"></div><p class="cp-note cp-rc-out"></p></div>',
        mount: (stage, c) => {
          M.reduceMotion(c.rm ? true : null);
          const out = stage.querySelector('.cp-rc-out');
          const show = (v) => { out.innerHTML = `delivery.value: <b>'${esc(v)}'</b>`; };
          const rc = C.radioCards(stage.querySelector('.cp-rc__group'), {
            label: 'Delivery', name: 'delivery', options: rcShip(c), value: 'standard', layout: c.layout, min: 150,
            onChange: (v, opt) => { show(v); M.flash(out); say(`${opt.title}${opt.price ? ` · ${opt.price}` : ''}`, { icon: 'check' }); },
          });
          show(rc.value);
          return () => { rc.destroy(); M.reduceMotion(null); };
        },
        code: (c) => {
          const opts = rcShip(c);
          return tabsOf(`import { radioCards } from '@gecko-ui-kit/components'
${c.rm ? "import { reduceMotion } from '@gecko-ui-kit/motion'\n\nreduceMotion(true)   // the mark appears at once, no bounce\n" : ''}
const delivery = radioCards(document.querySelector('#delivery'), {
  label: 'Delivery',
  name: 'delivery',                 // sent with the form like any radio
  options: [
${opts.map((x) => `    ${rcLit(x)},`).join('\n')}
  ],
  value: 'standard',${c.layout === 'grid' ? `
  layout: 'grid', min: 150,         // cards side by side, at least 150px wide` : ''}
  onChange: (value, option) => updateTotal(option),
})
// delivery.value · delivery.set('express') · delivery.focus() · delivery.destroy()`,
          '<form>\n  <div id="delivery"></div>\n</form>',
          `/* the picked colour; every part follows it */
#delivery .gk-rcards { --gk-rc-c: var(--gk-accent); }${c.layout === 'grid' ? `
/* grid cards: price at the bottom */
#delivery .gk-rcards--grid .gk-rcard__price { font-size: 18px; }` : ''}`);
        },
      },
      {
        title: 'Pick a bike (Thai or English)',
        desc: 'A grid of four with icons, a badge and the day rate. The texts are your data, so any language works; <code>words.group</code> only matters when there is no <code>label</code>.',
        stage: { height: 420, pad: true, center: true },
        controls: [
          { type: 'seg', key: 'lang', label: 'Language', options: [['th', 'ไทย'], ['en', 'English']], value: 'th' },
          { type: 'range', key: 'min', label: 'Narrowest card', min: 130, max: 260, step: 10, value: 150, unit: 'px' },
          { type: 'switch', key: 'legend', label: 'Show the label', value: true },
        ],
        html: () => '<div class="cp-rc cp-rc--wide"><div class="cp-rc__group"></div></div>',
        mount: (stage, c) => {
          const T = RC_T[c.lang];
          const rc = C.radioCards(stage.querySelector('.cp-rc__group'), {
            label: T.label, hideLabel: !c.legend, name: 'bike', options: rcBikes(c.lang), value: 'big', layout: 'grid', min: c.min,
            onChange: (v, opt) => say(`${T.out}: ${opt.title} · ${opt.price}`, { icon: opt.icon }),
          });
          return () => rc.destroy();
        },
        code: (c) => {
          const T = RC_T[c.lang];
          return tabsOf(`import { radioCards } from '@gecko-ui-kit/components'

const bike = radioCards(document.querySelector('#bike'), {
  label: ${q(T.label)},${c.legend ? '' : '\n  hideLabel: true,                  // still read out by screen readers'}
  name: 'bike',
  layout: 'grid', min: ${c.min},             // each card at least ${c.min}px wide, as many per row as fit
  options: [
${rcBikes(c.lang).map((x) => `    ${rcLit(x)},`).join('\n')}
  ],
  value: 'big',
  onChange: (value, option) => showBike(value),
})`,
          '<div id="bike"></div>');
        },
      },
    ],
    api: [
      ['radioCards(el, { label, hideLabel, options, value, layout, min, name, required, disabled, words, onChange })', 'Each option is <code>{ value, title, desc, price, icon, badge, disabled }</code> (only <code>value</code> and <code>title</code> are needed; a plain string works too). <code>layout: \'list\'</code> (one per row, mark on the left) or <code>\'grid\'</code> (side by side, mark in the corner; <code>min</code> is the narrowest card in px). <code>name</code> is the radios\' name for forms; <code>required</code> asks the browser to insist on a pick.'],
      ['onChange(value, option, rc)', 'Runs when the person picks a card (click, tap or arrow keys).'],
      ['rc.value · rc.set(value, { silent }) · rc.focus() · rc.destroy()', '<code>set</code> picks from code (no <code>onChange</code> unless <code>silent: false</code>); <code>set(\'\')</code> clears the pick.'],
      ['.gk-rcards · .gk-rcard · .gk-rcard__mark · .gk-rcard__price · --gk-rc-c', 'Style the parts with CSS; <code>--gk-rc-c</code> is the picked colour (the accent by default).'],
    ],
    notes: '<p>The cards are real <code>&lt;input type="radio"&gt;</code> inside a <code>&lt;fieldset&gt;</code> with a <code>&lt;legend&gt;</code>, so the browser handles everything a radio group should: Tab goes to the picked card, the arrow keys move and pick, a form sends the value, and screen readers say “radio button, 2 of 3, checked”. Each radio is named by its title and described by its description and price. The focused card shows a clear outline. With reduced motion the mark and tick appear at once and the cards do not bounce.</p>',
  },
  /* ======================================================================= forms › validation */
  form: formPage,
  validation: {
    title: 'Validation',
    lead: 'Tell people when something they typed is wrong, right next to the field: a red border, a short reason in the hint and a little shake.',
    examples: [
      {
        title: 'Validation',
        desc: 'Press the button with empty or wrong values. Bad fields turn red, explain why, and shake.',
        stage: { height: 300 },
        controls: [
          { type: 'switch', key: 'live', label: 'Clear errors while typing', value: true },
          { type: 'switch', key: 'shake', label: 'Shake on error', value: true },
        ],
        html: () => `<div class="cp-form cp-val">
          ${C.field('Name', C.input({ placeholder: 'Your name', a: 'data-rule="name" autocomplete="off"' }), 'So we know what to call you.')}
          ${C.field('Email', C.input({ type: 'email', placeholder: 'you@company.com', a: 'data-rule="email" autocomplete="off"' }), 'We will send one email when we launch.')}
          ${C.btn('Join the waitlist', { variant: 'primary', block: true, attrs: 'data-submit' })}</div>`,
        mount: (stage, c) => {
          const rules = {
            name: (v) => (v.trim() ? '' : 'Please type your name.'),
            email: (v) => (!v.trim() ? 'Please type your email.' : /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) ? '' : 'That email looks incomplete.'),
          };
          const inputs = M.$$('[data-rule]', stage);
          inputs.forEach((i) => { const h = i.closest('.gk-field').querySelector('.gk-field__hint'); h.dataset.base = h.textContent; });
          const check = (i, loud) => {
            const msg = rules[i.dataset.rule](i.value), f = i.closest('.gk-field'), h = f.querySelector('.gk-field__hint');
            f.classList.toggle('gk-is-bad', !!msg); h.textContent = msg || h.dataset.base;
            if (msg && loud && c.shake) M.shake(i);
            return !msg;
          };
          const submit = () => {
            const ok = inputs.map((i) => check(i, true)).every(Boolean);
            if (!ok) return;
            say(`Thanks, ${inputs[0].value.trim()}! You are on the list.`, { tone: 'good' });
            inputs.forEach((i) => (i.value = ''));
          };
          stage.querySelector('[data-submit]').addEventListener('click', submit);
          stage.addEventListener('keydown', (e) => { if (e.key === 'Enter' && e.target.matches('[data-rule]')) submit(); });
          stage.addEventListener('input', (e) => { const i = e.target; if (c.live && i.matches('[data-rule]') && i.closest('.gk-field').classList.contains('gk-is-bad')) check(i, false); });
        },
        code: (c) => tabsOf(`import { field, input, btn } from '@gecko-ui-kit/components'${c.shake ? "\nimport { shake } from '@gecko-ui-kit/motion'" : ''}

const hint = 'We will send one email when we launch.'
form.innerHTML =
  field('Email', input({ type: 'email', placeholder: 'you@company.com' }), hint) +
  btn('Join the waitlist', { variant: 'primary', block: true })

const email = form.querySelector('.gk-input'), f = email.closest('.gk-field')
const check = (${c.shake ? 'loud' : ''}) => {
  const ok = /^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/.test(email.value)
  f.classList.toggle('gk-is-bad', !ok)          // red border + red hint (see CSS tab)
  f.querySelector('.gk-field__hint').textContent = ok ? hint : 'That email looks incomplete.'${c.shake ? '\n  if (!ok && loud) shake(email)              // only when the button is pressed' : ''}
  return ok
}

form.querySelector('.gk-btn').addEventListener('click', () => check(${c.shake ? 'true' : ''}))
${c.live ? `
// clear the error as soon as it is fixed: re-check a red field on every key
email.addEventListener('input', () => {
  if (f.classList.contains('gk-is-bad')) check(${c.shake ? 'false' : ''})
})` : `
// errors stay red until the button is pressed again`}`,
        `${C.field('Email', C.input({ type: 'email', placeholder: 'you@company.com' }), 'We will send one email when we launch.')}${C.btn('Join the waitlist', { variant: 'primary', block: true })}`,
        `/* error state: add .gk-is-bad to the .gk-field (already in @gecko-ui-kit/components/style.css) */
.gk-field.gk-is-bad .gk-input { border-color: var(--gk-bad); box-shadow: 0 0 0 4px var(--gk-bad-soft); }
.gk-field.gk-is-bad .gk-field__hint { color: var(--gk-bad); }`),
      },
      {
        title: 'Password strength',
        desc: 'A bar under the field fills and changes colour as the password gets stronger. Try “summer”, then “Summer2024”.',
        stage: { height: 260 },
        controls: [
          { type: 'range', key: 'min', label: 'Shortest allowed', min: 6, max: 12, step: 1, value: 8, unit: ' letters' },
          { type: 'switch', key: 'show', label: 'Show / hide button', value: true },
        ],
        html: (c) => `<div class="cp-form">${C.field('New password', `<span class="cp-pw">${C.input({ type: 'password', placeholder: `At least ${c.min} characters`, a: 'autocomplete="new-password"' })}${c.show ? C.iconBtn('eye', 'Show password', { size: 'sm', attrs: 'aria-pressed="false"' }) : ''}</span><span class="cp-pw__meter">${C.meter(0, 'bad')}</span>`, `Use ${c.min}+ characters, a number and a capital letter.`)}</div>`,
        mount: (stage, c) => {
          const pw = stage.querySelector('.gk-input'), bar = stage.querySelector('.gk-meter'), hint = stage.querySelector('.gk-field__hint'), base = hint.textContent;
          pw.addEventListener('input', () => {
            const s = pwScore(pw.value, c.min), [word, tone] = STRENGTH[s];
            bar.className = `gk-meter gk-is-${tone}`;
            M.g.to(bar.firstElementChild, { scaleX: s / 4, duration: M.D(0.4), ease: 'power3.out', overwrite: true });
            hint.textContent = pw.value ? `${word}${s < 4 ? ' — ' + base.charAt(0).toLowerCase() + base.slice(1) : ''}` : base;
          });
          stage.querySelector('.gk-iconbtn')?.addEventListener('click', (e) => {
            const b = e.currentTarget, show = pw.type === 'password';
            pw.type = show ? 'text' : 'password'; b.setAttribute('aria-pressed', show); M.pop(b);
          });
        },
        code: (c) => tabsOf(`import { field, input, meter${c.show ? ', iconBtn' : ''} } from '@gecko-ui-kit/components'
import { gsap } from '@gecko-ui-kit/motion'

form.innerHTML = field('New password',
  '<span class="pw">' + input({ type: 'password' })${c.show ? " + iconBtn('eye', 'Show password', { size: 'sm' })" : ''} + '</span>' + meter(0, 'bad'),
  'Use ${c.min}+ characters, a number and a capital letter.')

const pw = form.querySelector('.gk-input'), bar = form.querySelector('.gk-meter')
pw.addEventListener('input', () => {
  const v = pw.value
  // one point each: long enough, has a number, has a capital, extra long
  const score = (v.length >= ${c.min}) + /\\d/.test(v) + /[A-Z]/.test(v) + (v.length >= ${c.min + 4})   // 0–4
  bar.className = 'gk-meter gk-is-' + (score < 2 ? 'bad' : score < 3 ? 'warn' : 'good')
  gsap.to(bar.firstElementChild, { scaleX: score / 4, duration: 0.4 })
})${c.show ? `

form.querySelector('.gk-iconbtn').addEventListener('click', () => {
  pw.type = pw.type === 'password' ? 'text' : 'password'   // show or hide the letters
})` : ''}`, C.field('New password', `<span class="pw">${C.input({ type: 'password' })}${c.show ? C.iconBtn('eye', 'Show password', { size: 'sm' }) : ''}</span>${C.meter(0, 'bad')}`, `Use ${c.min}+ characters, a number and a capital letter.`),
        `/* space under the field for the bar */
.gk-field .gk-meter { margin-top: 4px; }${c.show ? `
/* the eye button sits inside the field, on the right */
.pw { position: relative; display: block; }
.pw .gk-input { padding-right: 44px; }
.pw .gk-iconbtn { position: absolute; right: 3px; top: 3px; border: 0; background: transparent; }` : ''}`),
      },
    ],
    api: [
      ['.gk-field.gk-is-bad', 'Add this class to a <code>.gk-field</code> to turn its border and hint red. Remove it when the value is fixed.'],
      ['.gk-field__hint', 'The small line under the field. Swap its text for the reason, then put the normal hint back.'],
      ['shake(el)', 'From <code>@gecko-ui-kit/motion</code>: a quick “no” shake for a field with an error.'],
      ['meter(fraction, tone)', 'A bar from 0 to 1. Tones <code>bad</code> <code>warn</code> <code>good</code> — handy for strength.'],
    ],
  },
  /* ======================================================================= forms › subscribe */
  subscribe: {
    title: 'Email subscribe',
    lead: 'An email field and a button for a newsletter or a waitlist. The label <b>floats up</b> as you type and a small <b>tick draws itself</b> once the address looks complete. A wrong one turns red and <b>shakes</b>; a good one makes the button <b>busy</b>, then the button <b>grows across the row</b> and becomes the thank-you message.',
    examples: [
      {
        title: 'Newsletter sign-up',
        desc: 'Nothing is sent anywhere: a pretend list answers after a second. Choose its answer with “Pretend server”, send it empty to see the check, or type <code>taken@example.com</code>.',
        stage: { height: 300, pad: true, center: true },
        controls: [
          { type: 'seg', key: 'result', label: 'Pretend server', options: SUB_RESULTS, value: 'ok' },
          { type: 'seg', key: 'layout', label: 'Button', options: [['row', 'Beside'], ['stack', 'Below']], value: 'row' },
          { type: 'switch', key: 'icon', label: 'Mail icon', value: false },
          { type: 'switch', key: 'again', label: 'Empty again after 4 s', value: false },
          { type: 'switch', key: 'rm', label: 'Reduced motion', value: false },
          { type: 'button', key: 'fill', label: 'Fill in', icon: 'edit', primary: true, run: (stage) => { const i = stage.querySelector('.gk-subscribe__input'); if (!i || i.readOnly) return; i.value = 'ploy@example.com'; i.dispatchEvent(new Event('input', { bubbles: true })); } },
          { type: 'button', key: 'reset', label: 'Reset', icon: 'refresh', run: (stage) => stage.__sub?.reset() },
        ],
        html: () => `<div class="cp-sub"><h4 class="cp-sub__title">${esc(SUB_T.en.title)}</h4><p class="cp-sub__lead">${esc(SUB_T.en.lead)}</p><div class="cp-sub__form"></div></div>`,
        mount: (stage, c) => {
          M.reduceMotion(c.rm ? true : null);
          const timers = [], later = (fn, ms) => timers.push(setTimeout(fn, ms));
          const s = stage.__sub = C.subscribeForm(stage.querySelector('.cp-sub__form'), {
            layout: c.layout, icon: c.icon ? 'mail' : '', resetAfter: c.again ? 4000 : 0,
            onSubmit: subFake(c.result, later, SUB_T.en),
          });
          return () => { timers.forEach(clearTimeout); s.destroy(); stage.__sub = null; M.reduceMotion(null); };
        },
        code: (c) => {
          const answer = {
            ok: "if (!res.ok) throw new Error(await res.text())   // shown in red under the field",
            taken: "if (res.status === 409) throw new Error('That address is already on the list.')",
            down: 'if (!res.ok) throw new Error()                   // no message → words.failed',
          }[c.result];
          return tabsOf(`import { subscribeForm } from '@gecko-ui-kit/components'
${c.rm ? "import { reduceMotion } from '@gecko-ui-kit/motion'\n\nreduceMotion(true)   // the thank-you appears at once, nothing shakes\n" : ''}
const signup = subscribeForm(document.querySelector('#signup'), {${c.layout === 'stack' ? `
  layout: 'stack',                  // the button sits under the field` : ''}${c.icon ? `
  icon: 'mail',                     // an icon inside the field` : ''}${c.again ? `
  resetAfter: 4000,                 // an empty field comes back 4 s after the thank-you` : ''}
  onSubmit: async (email) => {      // a Promise: the button shows a spinner until it settles
    const res = await fetch('/api/subscribe', { method: 'POST', body: JSON.stringify({ email }) })
    ${answer}
  },
})
// signup.value · signup.state · signup.setError('…') · signup.reset() · signup.destroy()`,
          `<h4>${esc(SUB_T.en.title)}</h4>\n<p>${esc(SUB_T.en.lead)}</p>\n<div id="signup"></div>`,
          `/* the form is 440px wide at most */
#signup .gk-subscribe { width: min(${c.layout === 'stack' ? 360 : 440}px, 100%); }
/* the thank-you colours */
#signup .gk-subscribe__done { background: var(--gk-good-soft); color: var(--gk-good); }`);
        },
      },
      {
        title: 'In Thai',
        desc: 'Every word on the form, every error and everything read out comes from <code>words</code>. This one also refuses addresses from one domain with <code>validate</code>: try <code>me@example.org</code>.',
        stage: { height: 300, pad: true, center: true },
        controls: [
          { type: 'seg', key: 'lang', label: 'Language', options: [['th', 'ไทย'], ['en', 'English']], value: 'th' },
          { type: 'switch', key: 'check', label: 'Extra check (validate)', value: true },
          { type: 'button', key: 'reset', label: 'Reset', icon: 'refresh', run: (stage) => stage.__sub?.reset() },
        ],
        html: (c) => `<div class="cp-sub"><h4 class="cp-sub__title">${esc(SUB_T[c.lang].title)}</h4><p class="cp-sub__lead">${esc(SUB_T[c.lang].lead)}</p><div class="cp-sub__form"></div></div>`,
        mount: (stage, c) => {
          const T = SUB_T[c.lang], timers = [], later = (fn, ms) => timers.push(setTimeout(fn, ms));
          const s = stage.__sub = C.subscribeForm(stage.querySelector('.cp-sub__form'), {
            icon: 'mail', ...(T.words ? { words: T.words } : {}),
            ...(c.check ? { validate: (email) => (email.endsWith('@example.org') ? (c.lang === 'th' ? 'ใช้อีเมลอื่นที่ไม่ใช่ example.org นะ' : 'Please use an address outside example.org.') : '') } : {}),
            onSubmit: subFake('ok', later, T),
          });
          return () => { timers.forEach(clearTimeout); s.destroy(); stage.__sub = null; };
        },
        code: (c) => {
          const th = c.lang === 'th', W = SUB_T.th.words;
          return tabsOf(`import { subscribeForm } from '@gecko-ui-kit/components'

const signup = subscribeForm(document.querySelector('#signup'), {
  icon: 'mail',${th ? `
  words: {
${Object.entries(W).map(([k, v]) => `    ${k}: ${q(v)},`).join('\n')}
  },` : `
  // English words are the default; pass words: { … } for any other language`}${c.check ? `
  validate: (email) => email.endsWith('@example.org') ? ${q(th ? 'ใช้อีเมลอื่นที่ไม่ใช่ example.org นะ' : 'Please use an address outside example.org.')} : '',` : ''}
  onSubmit: (email) => mailingList.add(email),   // your own call
})`,
          `<h4>${esc(SUB_T[c.lang].title)}</h4>\n<p>${esc(SUB_T[c.lang].lead)}</p>\n<div id="signup"></div>`);
        },
      },
    ],
    api: [
      ['subscribeForm(el, { value, name, icon, layout, validate, resetAfter, words, onSubmit })', "<code>layout: 'row'</code> (default; the button wraps under the field when it is narrow) or <code>'stack'</code>. <code>icon</code> puts an icon in the field. <code>validate(email)</code> returns a message to refuse an address that passed the format check. <code>resetAfter</code> brings back an empty field so many ms after the thank-you (0 = stay)."],
      ['onSubmit(email, sub)', 'Return a Promise to show the spinner. Resolve to show the thank-you (a string replaces the big line); reject or throw to show the message in red (no message → <code>words.failed</code>). Without <code>onSubmit</code> it thanks straight away.'],
      ['sub.value · sub.state · sub.setError(text) · sub.reset() · sub.destroy()', "<code>state</code> is <code>'idle' | 'bad' | 'busy' | 'done'</code>. <code>setError</code> marks the field from outside (<code>''</code> clears it). <code>reset</code> brings back the empty form after the thank-you."],
      ['words', '<code>label, button, hint, missing, bad, busy, done, doneText, failed</code>'],
      ['.gk-subscribe__input · .gk-subscribe__go · .gk-subscribe__done · .gk-subscribe__hint', 'Style the parts with CSS; the field and button are the kit’s own <code>.gk-input</code> and <code>.gk-btn--primary</code>.'],
    ],
    notes: '<p>It is a real <code>&lt;form&gt;</code> with a labelled <code>type="email"</code> field (<code>autocomplete="email"</code>), so Enter sends it and phones show the email keyboard. The line under the field is linked with <code>aria-describedby</code>; a wrong address sets <code>aria-invalid</code> and puts the focus back in the field. “Subscribing…”, errors from your server and the thank-you are read out by a polite live region, and the thank-you takes the focus so keyboard users are not left on a button that has gone. With reduced motion the thank-you appears at once and nothing shakes. This component sends nothing by itself — <code>onSubmit</code> is where your mailing list goes.</p>',
  },
  /* ======================================================================= forms › password */
  password: {
    title: 'Password strength',
    lead: 'Attach it to a password field and people can see how strong their password is while they type. Four bars <b>fill one after another</b> and change colour together, the word beside them <b>rolls</b> to the new level, each rule in the list <b>ticks itself off</b> with a drawn tick, and a small padlock <b>clicks shut</b> when the password is strong. An eye button can show or hide the letters.',
    examples: [
      {
        title: 'New password',
        desc: 'Type a password, or press “Type a strong one” to watch it fill up. Try “summer”, then “Summer24”, then “Summer-24!”.',
        stage: { height: 360 },
        controls: [
          { type: 'range', key: 'min', label: 'Shortest allowed', min: 6, max: 16, step: 1, value: 8, unit: ' characters' },
          { type: 'seg', key: 'need', label: 'Good enough at', options: PWM_NEED, value: '3' },
          { type: 'switch', key: 'reveal', label: 'Show / hide button', value: true },
          { type: 'switch', key: 'list', label: 'Rules checklist', value: true },
          { type: 'switch', key: 'lock', label: 'Padlock', value: true },
          { type: 'switch', key: 'rm', label: 'Reduced motion', value: false },
          { type: 'button', key: 'type', label: 'Type a strong one', icon: 'key', primary: true, run: (stage) => pwmType(stage, 'Blue-kettle-42') },
          { type: 'button', key: 'clear', label: 'Clear', icon: 'refresh', run: (stage) => pwmType(stage, '') },
        ],
        html: (c) => `<div class="cp-form cp-pwm">
          <div class="gk-field"><label for="cp-pwm-new">New password</label>${C.input({ type: 'password', placeholder: `At least ${c.min} characters`, a: 'id="cp-pwm-new" autocomplete="new-password"' })}</div>
          <p class="cp-note cp-pwm-out"></p></div>`,
        mount: (stage, c) => {
          M.reduceMotion(c.rm ? true : null);
          const out = stage.querySelector('.cp-pwm-out');
          const pw = C.passwordMeter(stage.querySelector('#cp-pwm-new'), {
            min: c.min, minScore: +c.need, reveal: c.reveal, list: c.list, lock: c.lock, onChange: (s) => pwmShow(out, s),
          });
          pwmShow(out, pw.check());
          return () => { clearInterval(stage.__pwmT); pw.destroy(); M.reduceMotion(null); };
        },
        code: (c) => {
          const lvl = { 2: 'weak', 3: 'okay', 4: 'strong' }[c.need];
          const opts = [
            c.min !== 8 ? `min: ${c.min},                          // the first rule: ${c.min} or more characters` : '',
            +c.need !== 3 ? `minScore: ${c.need},                      // pw.valid from “${lvl}” up` : '',
            c.reveal ? 'reveal: true,                     // eye button inside the field' : '',
            !c.list ? 'list: false,                      // no checklist, just the bars' : '',
            !c.lock ? 'lock: false,                      // no padlock' : '',
            'onChange: (s) => { saveBtn.disabled = !s.valid },   // s = { score, level, valid, rules }',
          ].filter(Boolean);
          return tabsOf(`import { passwordMeter } from '@gecko-ui-kit/components'
${c.rm ? "import { reduceMotion } from '@gecko-ui-kit/motion'\n\nreduceMotion(true)   // bars, ticks and the padlock change at once\n" : ''}
const pw = passwordMeter(document.querySelector('#new-password'), {
  ${opts.join('\n  ')}
})
// pw.score (0–4) · pw.level ('tooWeak' … 'strong') · pw.valid · pw.rules
// set input.value yourself? call pw.check()`,
          `<div class="gk-field">
  <label for="new-password">New password</label>
  <input class="gk-input" id="new-password" type="password" autocomplete="new-password" placeholder="At least ${c.min} characters">
</div>`,
          `/* the meter is placed right after the field; colours follow the level */
.gk-pwm[data-level="strong"] { --gk-pwm-c: var(--gk-good); }${c.list ? '\n.pwm__rules { gap: 7px; }        /* space between the rules */' : ''}`);
        },
      },
      {
        title: 'Your own rules, in Thai or English',
        desc: 'A team account with its own rules: try “somchai2024”, then “kettle2024”. Every word on screen and every word read out comes from <code>words</code> and the rule labels.',
        stage: { height: 340 },
        controls: [
          { type: 'seg', key: 'lang', label: 'Language', options: [['th', 'ไทย'], ['en', 'English']], value: 'th' },
          { type: 'switch', key: 'len', label: 'Score by length only', value: false },
        ],
        html: (c) => {
          const T = PWM_TEAM[c.lang];
          return `<div class="cp-form cp-pwm"><div class="gk-field"><label for="cp-pwm-team">${esc(T.label)}</label>${C.input({ type: 'password', a: 'id="cp-pwm-team" autocomplete="new-password"' })}<small class="gk-field__hint">${esc(T.hint)}</small></div></div>`;
        },
        mount: (stage, c) => {
          const T = PWM_TEAM[c.lang];
          const pw = C.passwordMeter(stage.querySelector('#cp-pwm-team'), {
            rules: pwmTeamRules(T), reveal: true, words: T.words,
            score: c.len ? (v) => Math.min(4, Math.floor([...v].length / 4)) : null,
          });
          return () => pw.destroy();
        },
        code: (c) => {
          const T = PWM_TEAM[c.lang], th = c.lang === 'th';
          return tabsOf(`import { passwordMeter } from '@gecko-ui-kit/components'

const pw = passwordMeter(document.querySelector('#team-password'), {
  rules: [
    { id: 'long', test: (v) => [...v].length >= 10, label: ${q(T.rules[0])} },
    { id: 'mix', test: (v) => /\\p{L}/u.test(v) && /\\p{Nd}/u.test(v), label: ${q(T.rules[1])} },
    { id: 'name', test: (v) => !!v && !/somchai|สมชาย/i.test(v), label: ${q(T.rules[2])} },
    { id: 'space', test: (v) => !!v && !/\\s/.test(v), label: ${q(T.rules[3])} },
  ],${c.len ? `
  score: (v) => Math.min(4, Math.floor([...v].length / 4)),   // only length counts: one bar per 4 characters` : `
  // score: share of rules passed, at most 1 bar while the first rule fails`}
  reveal: true,${th ? `
  words: {
    empty: 'พิมพ์รหัสผ่าน', tooWeak: 'อ่อนมาก', weak: 'อ่อน', okay: 'พอใช้', strong: 'แข็งแรง',
    strength: (l) => \`ความปลอดภัยของรหัสผ่าน: \${l}\`,   // read out when the level changes
    needs: 'รหัสผ่านต้องมี:', met: 'ผ่านแล้ว', unmet: 'ยังไม่ผ่าน', show: 'แสดงรหัสผ่าน', hide: 'ซ่อนรหัสผ่าน',
  },` : ''}
})`,
          `<div class="gk-field">
  <label for="team-password">${esc(T.label)}</label>
  <input class="gk-input" id="team-password" type="password" autocomplete="new-password">
  <small class="gk-field__hint">${esc(T.hint)}</small>
</div>`);
        },
      },
      {
        title: 'Show / hide on its own',
        desc: 'Just the eye, for a sign-in field. A slash is drawn across it while the letters are visible; a mouse click keeps the cursor in the field.',
        stage: { height: 200 },
        controls: [
          { type: 'seg', key: 'size', label: 'Field size', options: [['md', 'Regular'], ['sm', 'Small']], value: 'md' },
          { type: 'switch', key: 'shown', label: 'Start with letters visible', value: false },
        ],
        html: (c) => `<div class="cp-form cp-pwm"><div class="gk-field"><label for="cp-pwm-in">Password</label><input class="gk-input${c.size === 'sm' ? ' gk-input--sm' : ''}" id="cp-pwm-in" type="password" autocomplete="current-password" value="kettle-2024"></div><p class="cp-note cp-pwm-out" aria-live="polite"></p></div>`,
        mount: (stage, c) => {
          const out = stage.querySelector('.cp-pwm-out');
          const show = (on) => { out.innerHTML = on ? 'Letters <b>visible</b>' : 'Letters <b>hidden</b>'; };
          const eye = C.passwordToggle(stage.querySelector('#cp-pwm-in'), { onToggle: show });
          if (c.shown) eye.show(true);
          show(eye.shown);
          return () => eye.destroy();
        },
        code: (c) => tabsOf(`import { passwordToggle } from '@gecko-ui-kit/components'

const eye = passwordToggle(document.querySelector('#password'), {
  onToggle: (shown) => console.log(shown ? 'visible' : 'hidden'),
})${c.shown ? `
eye.show(true)          // start with the letters visible (the slash draws in)` : ''}
// eye.shown · eye.show(false) · eye.destroy() puts the field back as it was`,
        `<div class="gk-field">
  <label for="password">Password</label>
  <input class="gk-input${c.size === 'sm' ? ' gk-input--sm' : ''}" id="password" type="password" autocomplete="current-password">
</div>`,
        c.size === 'sm' ? `/* the eye shrinks to fit a small field (already in @gecko-ui-kit/components/style.css) */
.gk-pwm__wrap > .gk-input--sm ~ .gk-pwm__eye { width: 28px; height: 28px; }` : ''),
      },
    ],
    api: [
      ['passwordMeter(input, { rules, min, minScore, score, reveal, list, lock, panel, words, onChange })', 'Puts the meter right after the field (or after its <code>&lt;label&gt;</code> when the input is inside one; <code>panel</code> picks another place). A rule is <code>{ id, test(value), label }</code>; the default four are length (<code>min</code>, 8), upper and lower case, a number and a symbol. <code>score(value, met)</code> returns 0–4 to replace the default scoring (the share of rules passed, at most 1 while the first rule fails). <code>minScore</code> (3) is the score <code>valid</code> needs.'],
      ['pw.score · pw.level · pw.valid · pw.rules', '<code>level</code> is <code>\'empty\'</code>, <code>\'tooWeak\'</code>, <code>\'weak\'</code>, <code>\'okay\'</code> or <code>\'strong\'</code>; <code>rules</code> is <code>{ id: true | false }</code>. <code>onChange(state, pw)</code> gets the same four.'],
      ['pw.check() · pw.reveal(on) · pw.destroy()', '<code>check</code> re-reads the field after you set its value in code (it also runs on the form’s reset). <code>destroy</code> removes the meter and the eye and puts the field back.'],
      ['passwordToggle(input, { words: { show, hide }, onToggle })', 'Only the show / hide eye. Returns <code>{ shown, show(on), button, destroy() }</code>.'],
      ['words', '<code>{ empty, tooWeak, weak, okay, strong, strength(level), needs, length(n), case, number, symbol, met, unmet, show, hide }</code>.'],
      ['--gk-pwm-c · .gk-pwm[data-level]', 'The colour of the bars, word and padlock, set per level (red, amber, amber-green, green). Override it per level in your CSS.'],
    ],
    notes: '<p>The level word and the rules are linked to the field with <code>aria-describedby</code>, so a screen reader reads them when the field gets focus, and each rule says “done” or “not yet”. A polite live region reads the new level only when it changes, a moment after typing stops. The eye is a real button whose name switches between “Show password” and “Hide password”. With reduced motion the bars, ticks, word and padlock change at once.</p>',
  },
  /* ======================================================================= forms › auth */
  auth: {
    title: 'Sign in / sign up',
    lead: 'One card for signing in and creating an account. The switch at the top <b>slides</b> between the two; for a new account the name field <b>grows open</b>, a strength meter grows in under the password and the button’s words <b>roll</b> to “Create account”. Sending checks each field first: a wrong one turns red, says why and the card gives a small <b>shake</b>. While your server answers, the button shows a spinner.',
    examples: [
      {
        title: 'Sign in or create an account',
        desc: 'Nothing is sent anywhere: a pretend server answers after a second. Pick what it says with “Pretend server”, press “Fill in” to skip the typing, or send it empty to see the checks.',
        stage: { height: 640 },
        controls: [
          { type: 'seg', key: 'mode', label: 'Start on', options: [['in', 'Sign in'], ['up', 'Create account']], value: 'in' },
          { type: 'seg', key: 'result', label: 'Pretend server', options: AUTH_RESULTS, value: 'ok' },
          { type: 'switch', key: 'name', label: 'Name field', value: true },
          { type: 'switch', key: 'confirm', label: 'Confirm password', value: false },
          { type: 'switch', key: 'meter', label: 'Strength meter', value: true },
          { type: 'switch', key: 'remember', label: 'Remember me', value: true },
          { type: 'switch', key: 'forgot', label: 'Forgot password link', value: true },
          { type: 'switch', key: 'rm', label: 'Reduced motion', value: false },
          { type: 'button', key: 'fill', label: 'Fill in', icon: 'edit', primary: true, run: (stage) => authFill(stage) },
          { type: 'button', key: 'reset', label: 'Reset', icon: 'refresh', run: (stage) => stage.__auth?.reset() },
        ],
        html: () => '<div class="cp-auth"><div class="cp-auth__card"></div><p class="cp-note cp-auth-out"></p></div>',
        mount: (stage, c) => {
          M.reduceMotion(c.rm ? true : null);
          const timers = [], later = (fn, ms) => timers.push(setTimeout(fn, ms));
          const T = AUTH_T.en, out = stage.querySelector('.cp-auth-out');
          const show = (m) => { out.innerHTML = `auth.mode: <b>'${m}'</b>`; };
          const f = stage.__auth = C.authForm(stage.querySelector('.cp-auth__card'), {
            mode: c.mode, meter: c.meter,
            fields: { name: c.name, confirm: c.confirm, remember: c.remember, forgot: c.forgot },
            onSubmit: authFake(c.result, later, T),
            onModeChange: show,
            onForgot: (email) => say(T.forgot(email), { icon: 'mail' }),
          });
          show(f.mode);
          return () => { timers.forEach(clearTimeout); f.destroy(); stage.__auth = null; M.reduceMotion(null); };
        },
        code: (c) => {
          const fields = [!c.name && 'name: false', c.confirm && 'confirm: true', !c.remember && 'remember: false', !c.forgot && 'forgot: false'].filter(Boolean);
          const answer = {
            ok: `if (!res.ok) throw new Error(await res.text())    // shown in red under the button; the card shakes
    return mode === 'up' ? 'Account created!' : \`Signed in as \${values.email}.\`   // shown in green`,
            wrong: `if (res.status === 401) {
      // name the field and it turns red with the message under it
      throw Object.assign(new Error('That password isn’t right.'), { field: 'password' })
    }`,
            down: 'if (!res.ok) throw new Error()                    // no message → words.failed: “Something went wrong…”',
          }[c.result];
          const opts = [
            c.mode === 'up' ? "mode: 'up',                              // start on “Create account”" : '',
            fields.length ? `fields: { ${fields.join(', ')} },` : '',
            !c.meter ? 'meter: false,                            // sign-up only checks the length (min: 8)' : '',
            `onSubmit: async (values, mode) => {       // values = { ${[c.name && 'name', 'email', 'password', c.remember && 'remember'].filter(Boolean).join(', ')} }
    const res = await fetch(\`/api/\${mode === 'up' ? 'sign-up' : 'sign-in'}\`, { method: 'POST', body: JSON.stringify(values) })
    ${answer}
  },`,
            c.forgot ? 'onForgot: (email) => sendResetLink(email),' : '',
            "onModeChange: (mode) => history.replaceState(null, '', mode === 'up' ? '#sign-up' : '#sign-in'),",
          ].filter(Boolean);
          return tabsOf(`import { authForm } from '@gecko-ui-kit/components'
${c.rm ? "import { reduceMotion } from '@gecko-ui-kit/motion'\n\nreduceMotion(true)   // fields appear at once, no roll, no shake\n" : ''}
const auth = authForm(document.querySelector('#auth'), {
  ${opts.join('\n  ')}
})
// auth.mode · auth.setMode('up') · auth.values · auth.setError('email', '…') · auth.reset() · auth.destroy()`,
          '<div id="auth"></div>',
          `/* the card is 380px wide at most; make it wider or narrower here */
#auth .gk-auth { width: min(${c.confirm ? 400 : 380}px, 100%); }${c.meter ? `
/* the strength meter under the password (see Password strength) */
#auth .gk-pwm[data-level="strong"] { --gk-pwm-c: var(--gk-good); }` : ''}`);
        },
      },
      {
        title: 'In Thai',
        desc: 'Every word on the card, every error and everything read out comes from <code>words</code> (the strength meter has its own <code>words.meter</code>). This one asks for the password twice.',
        stage: { height: 680 },
        controls: [
          { type: 'seg', key: 'lang', label: 'Language', options: [['th', 'ไทย'], ['en', 'English']], value: 'th' },
          { type: 'seg', key: 'mode', label: 'Start on', options: [['in', 'Sign in'], ['up', 'Create account']], value: 'up' },
        ],
        html: (c) => `<div class="cp-auth"><p class="cp-auth-lead">${esc(AUTH_T[c.lang].lead)}</p><div class="cp-auth__card"></div></div>`,
        mount: (stage, c) => {
          const timers = [], later = (fn, ms) => timers.push(setTimeout(fn, ms));
          const T = AUTH_T[c.lang];
          const f = C.authForm(stage.querySelector('.cp-auth__card'), {
            mode: c.mode, words: T.words,
            fields: { name: true, confirm: true, remember: false, forgot: true },
            onSubmit: authFake('ok', later, T),
            onForgot: (email) => say(T.forgot(email), { icon: 'mail' }),
          });
          return () => { timers.forEach(clearTimeout); f.destroy(); };
        },
        code: (c) => {
          const th = c.lang === 'th';
          return tabsOf(`import { authForm } from '@gecko-ui-kit/components'

const auth = authForm(document.querySelector('#auth'), {${c.mode === 'up' ? `
  mode: 'up',` : `
  mode: 'in',                       // the default`}
  fields: { confirm: true, remember: false },   // name and the forgot link stay on${th ? `
  words: {
${authLit(AUTH_T.th.words)}
  },` : `
  // English words are the default; pass words: { … } for any other language`}
  onSubmit: (values, mode) => api.auth(mode, values),   // your own call; a Promise shows the spinner
  onForgot: (email) => sendResetLink(email),
})`,
          `<p>${esc(AUTH_T[c.lang].lead)}</p>\n<div id="auth"></div>`);
        },
      },
    ],
    api: [
      ['authForm(el, { mode, fields, meter, min, values, validate, words, onSubmit, onModeChange, onForgot })', "<code>mode</code> is <code>'in'</code> (default) or <code>'up'</code>. <code>fields</code>: <code>{ name: true, confirm: false, remember: true, forgot: true }</code> — <code>forgot</code> can also be a URL. <code>meter</code>: the strength meter on sign-up (<code>true</code>, <code>false</code>, or passwordMeter options like <code>{ min: 10, minScore: 4 }</code>); without it sign-up checks <code>min</code> characters. <code>values</code> fills in name, email and remember. <code>validate(values, mode)</code> may return <code>{ field: 'message' }</code> for checks of your own."],
      ['onSubmit(values, mode, auth)', '<code>values</code> is <code>{ name, email, password, remember }</code> (name only on sign-up). Return a Promise to show the spinner; resolve with a string to show it in green, reject (or throw) to show the error in red. An error with <code>field: \'email\'</code> marks that field as well.'],
      ['auth.mode · auth.setMode(m) · auth.values · auth.busy', '<code>setMode</code> slides the switch and grows or folds the extra fields; it does nothing while busy. <code>onModeChange(mode, auth)</code> runs when it changes.'],
      ['auth.setError(field, message) · auth.reset() · auth.destroy()', '<code>setError</code> marks a field from outside (an empty message clears it). <code>reset</code> empties the form back to <code>values</code>.'],
      ['words', '<code>signIn, signUp, modes, name, email, password, confirm, emailPh, newPasswordPh, remember, forgot, nameMissing, emailMissing, emailBad, passwordMissing, passwordWeak, passwordShort(n), confirmMissing, confirmBad, invalid(n), busyIn, busyUp, doneIn, doneUp, failed, show, hide, meter: { … }</code>'],
    ],
    notes: '<p>It is a real <code>&lt;form&gt;</code>, so Enter sends it and password managers see the right <code>autocomplete</code> values (<code>current-password</code> on sign in, <code>new-password</code> on sign-up). The switch is two buttons with <code>aria-pressed</code> (← → also move between them). A field with a problem gets <code>aria-invalid</code> and its message through <code>aria-describedby</code>, and the first one is focused; the line under the button is a polite live region for “Signing in…”, success and server errors. Folded fields are <code>inert</code>. With reduced motion the fields appear at once, the label swaps without rolling and the card does not shake. This component sends nothing by itself — <code>onSubmit</code> is where your own sign-in goes.</p>',
  },
  /* ======================================================================= forms › otp */
  otp: {
    title: 'Code field',
    lead: 'One box per character for one-time codes and PINs. Typing jumps to the next box, Backspace goes back, and pasting (or the phone’s “from Messages” suggestion) fills every box at once. A right code turns green in a wave and gathers into a tick; a wrong one shakes red and clears.',
    examples: [
      {
        title: 'Verify your phone',
        desc: 'The right code is <b>2468</b> (4 digits) or <b>135790</b> (6 digits). Try a wrong one too, or press “Paste the code”.',
        stage: { height: 330 },
        controls: [
          { type: 'seg', key: 'length', label: 'Length', options: [['4', '4 digits'], ['6', '6 digits']], value: '6' },
          { type: 'switch', key: 'split', label: 'Split in two', value: true },
          { type: 'switch', key: 'mask', label: 'Hide digits (PIN)', value: false },
          { type: 'switch', key: 'gather', label: 'Gather into a tick', value: true },
          { type: 'button', key: 'paste', label: 'Paste the code', icon: 'copy', primary: true, run: (stage, c) => otpPaste(stage, OTP_RIGHT[c.length]) },
          { type: 'button', key: 'clear', label: 'Clear', icon: 'refresh', run: (stage) => C.otpClear(stage.querySelector('.gk-otp')) },
        ],
        html: (c) => `<div class="cp-box cp-otp">
          <span class="cp-otp__icon">${icon('phone')}</span>
          <b>Enter the code</b>
          <p class="cp-muted">We sent ${c.length} digits to 08•-•••-4521.</p>
          ${C.otp({ length: +c.length, split: c.split, mask: c.mask })}
          <p class="cp-note cp-otp__msg" aria-live="polite">Didn’t get it? <button type="button" class="cp-link">Send again</button></p>
        </div>`,
        mount: (stage, c) => {
          const msg = stage.querySelector('.cp-otp__msg'), el = stage.querySelector('.gk-otp');
          C.bindOtp(stage, (code) => {
            const ok = code === OTP_RIGHT[c.length];
            C.otpState(el, ok ? 'good' : 'bad', { gather: c.gather });
            msg.innerHTML = ok ? '<b class="cp-ok">Verified — welcome back.</b>' : '<b class="cp-bad">That code didn’t match. Try again.</b>';
            M.rise(msg.firstChild, { y: 6 });
          });
          stage.addEventListener('click', (e) => { if (e.target.closest('.cp-link')) { C.otpClear(el); say('A new code is on its way', { icon: 'send' }); } });
        },
        code: (c) => {
          const o = obj({ length: +c.length === 6 ? '' : +c.length, split: c.split, mask: c.mask });
          return tabsOf(`import { otp, bindOtp, otpState } from '@gecko-ui-kit/components'

box.innerHTML = otp(${o})${+c.length === 6 ? '   // 6 boxes unless you pass length' : ''}${c.mask ? '\n// mask: true shows dots, like a PIN pad' : ''}

bindOtp(box, async (code, el) => {      // runs when the last box is filled
  const ok = await checkCode(code)      // your own server call
  otpState(el, ok ? 'good' : 'bad'${c.gather ? '' : ', { gather: false }'})${c.gather ? '   // green wave, then one tick' : '   // stays as green boxes'}
})`, C.otp({ length: +c.length, split: c.split, mask: c.mask }));
        },
      },
      {
        title: 'Invite code',
        desc: 'Letters and numbers, shown in capitals. Any full code is accepted here, so you can watch the green wave.',
        stage: { height: 240 },
        controls: [
          { type: 'seg', key: 'length', label: 'Length', options: [['5', '5'], ['6', '6'], ['8', '8']], value: '6' },
          { type: 'switch', key: 'letters', label: 'Letters allowed', value: true },
          { type: 'switch', key: 'gather', label: 'Gather into a tick', value: false },
          { type: 'button', key: 'again', label: 'Try again', icon: 'refresh', run: (stage) => C.otpClear(stage.querySelector('.gk-otp')) },
        ],
        html: (c) => `<div class="cp-col">${C.otp({ length: +c.length, letters: c.letters, split: +c.length === 8, label: 'Invite code' })}<p class="cp-note cp-otp__msg" aria-live="polite">${c.letters ? 'Try GECKO7 or PLAY42' : 'Numbers only'}</p></div>`,
        mount: (stage, c) => {
          const msg = stage.querySelector('.cp-otp__msg');
          C.bindOtp(stage, (code, el) => { C.otpState(el, 'good', { gather: c.gather }); msg.innerHTML = `Invite <b>${esc(code)}</b> accepted`; M.flash(msg.querySelector('b')); });
        },
        code: (c) => tabsOf(`import { otp, bindOtp, otpState } from '@gecko-ui-kit/components'

box.innerHTML = otp(${obj({ length: +c.length === 6 ? '' : +c.length, letters: c.letters, split: +c.length === 8, label: 'Invite code' })})${c.letters ? '   // A–Z and 0–9, typed letters become capitals' : '   // digits only'}
bindOtp(box, (code, el) => otpState(el, 'good'${c.gather ? '' : ', { gather: false }'}))`,
        C.otp({ length: +c.length, letters: c.letters, split: +c.length === 8, label: 'Invite code' })),
      },
    ],
    api: [
      ['otp({ length, split, mask, letters, label, name })', 'The boxes. <code>length</code> (default 6), <code>split</code> adds a dash in the middle, <code>mask</code> shows dots, <code>letters</code> allows A–Z as well as digits.'],
      ['bindOtp(root, onComplete)', 'Wires typing, Backspace, arrows, paste and phone autofill. <code>onComplete(code, el)</code> runs when every box is filled. <code>bindAll(root, { otp })</code> does the same.'],
      ['otpState(el, \'good\' | \'bad\' | \'\', { gather, clear })', '<code>good</code>: green wave, then the boxes gather into a tick (<code>gather: false</code> keeps them). <code>bad</code>: red and a shake, then they empty (<code>clear: false</code> keeps the text).'],
      ['otpValue(el) · otpClear(el)', 'Read what is typed so far, or empty the boxes and focus the first.'],
    ],
    notes: '<p>The first box has <code>autocomplete="one-time-code"</code>, so phones offer the code from a text message, and it fills all the boxes. Each box has its own label for screen readers (“Verification code, 2 of 6”).</p>',
  },
  /* ======================================================================= forms › signature */
  signature: {
    title: 'Signature pad',
    lead: 'Sign with a finger, a pen or the mouse. The line gets <b>thinner when you move fast</b> and thicker when you slow down (or press harder with a pen), like ink. Undo lifts the last stroke off, Clear dissolves it, and Replay draws it again at the speed it was signed. Save it as a picture, an SVG or as data to load back later.',
    examples: [
      {
        title: 'Sign here',
        desc: 'Sign in the box. The buttons in its corner undo the last stroke or clear it all.',
        stage: { height: 420, center: true, pad: true },
        controls: [
          { type: 'seg', key: 'ink', label: 'Ink', options: [['auto', 'Text colour'], ['#1f3a93', 'Blue'], ['#14161c', 'Black']], value: 'auto' },
          { type: 'range', key: 'max', label: 'Thickest line', min: 2, max: 7, step: 0.5, value: 3.6, unit: ' px' },
          { type: 'switch', key: 'pressure', label: 'Thinner when fast', value: true },
          { type: 'switch', key: 'guide', label: 'Line and ×', value: true },
          { type: 'switch', key: 'tools', label: 'Undo and clear buttons', value: true },
          { type: 'text', key: 'hint', label: 'Hint', value: 'Sign here' },
          { type: 'switch', key: 'rm', label: 'Reduced motion', value: false },
          { type: 'button', key: 'replay', label: 'Replay', icon: 'play', run: (stage) => stage.querySelector('.cp-sig').__sig?.replay() },
          { type: 'button', key: 'save', label: 'Save as image', icon: 'image', primary: true, run: (stage) => {
            const sig = stage.querySelector('.cp-sig').__sig, out = stage.querySelector('.cp-sig-out');
            if (!sig || sig.isEmpty) { O.toast('Sign first', { icon: 'info' }); return; }
            out.innerHTML = `<img alt="Signature" src="${sig.toImage({ background: '#ffffff' })}"><small>PNG · trimmed · white background</small>`; M.pop(out.firstChild);
          } },
        ],
        html: () => '<div class="cp-sig-wrap"><div class="cp-sig"></div><div class="cp-sig-out" aria-live="polite"></div></div>',
        mount: (stage, c) => {
          const box = stage.querySelector('.cp-sig');
          M.reduceMotion(c.rm ? true : null);
          const sig = C.signaturePad(box, { color: c.ink === 'auto' ? 'currentColor' : c.ink, width: [Math.max(0.8, c.max / 3), c.max], pressure: c.pressure, guide: c.guide, tools: c.tools, words: { hint: c.hint } });
          box.__sig = sig;
          return () => { sig.destroy(); M.reduceMotion(null); };
        },
        code: (c) => {
          const opts = [c.ink !== 'auto' ? `color: '${c.ink}'` : '', +c.max !== 3.6 ? `width: [${+(Math.max(0.8, c.max / 3)).toFixed(1)}, ${c.max}]` : '', c.pressure ? '' : 'pressure: false',
            c.guide ? '' : 'guide: false', c.tools ? '' : 'tools: false', c.hint !== 'Sign here' ? `words: { hint: ${q(c.hint)} }` : ''].filter(Boolean);
          return tabsOf(`import { signaturePad } from '@gecko-ui-kit/components'
${c.rm ? "import { reduceMotion } from '@gecko-ui-kit/motion'\n\nreduceMotion(true)   // undo, clear and replay happen at once\n" : ''}
const sig = signaturePad(document.querySelector('#sign'), {${opts.length ? `\n  ${opts.join(',\n  ')},` : ''}
  onChange: (isEmpty) => { sendBtn.disabled = isEmpty },
})

// later
const png = sig.toImage({ background: '#fff' })       // trimmed to the ink; a data URL for an <img> or an upload
const svg = sig.toSVG()                                // crisp at any size, e.g. in a PDF
const data = sig.toJSON()                              // save it…
sig.fromJSON(data, { animate: true })                  // …and show it again later, drawn stroke by stroke
// sig.undo() · sig.clear() · sig.replay() · sig.isEmpty`,
          `<div id="sign"></div>`,
          `/* the pad fills its box's width; its shape comes from --gk-sig-ratio */
#sign { max-width: 520px; --gk-sig-ratio: 3 / 1; }${c.ink === 'auto' ? '\n/* the ink follows the text colour, so it stays readable in dark mode;\n   toImage() and toSVG() use dark ink unless you pass color */' : ''}`);
        },
      },
      {
        title: 'Agreement form',
        desc: 'Send stays off until the box is ticked and the form is signed. After sending, the signature is shown read-only and drawn again from the saved data.',
        stage: { height: 560, center: true, pad: true },
        controls: [
          { type: 'seg', key: 'lang', label: 'Language', options: [['th', 'ไทย'], ['en', 'English']], value: 'th' },
          { type: 'seg', key: 'ratio', label: 'Pad shape', options: [['3 / 1', 'Wide'], ['2 / 1', 'Taller']], value: '2 / 1' },
        ],
        html: (c) => { const T = SIG_T[c.lang]; return `<form class="gk-card cp-sig-form" style="--gk-sig-ratio:${c.ratio}"><h3>${esc(T.title)}</h3><p>${esc(T.terms)}</p><label class="cp-sig-field"><small>${esc(T.name)}</small><input class="gk-input" name="n" autocomplete="name"></label><small class="cp-sig-lab">${esc(T.sign)}</small><div class="cp-sig-pad"></div><label class="cp-sig-agree">${C.chk(false, T.agree)}<span>${esc(T.agree)}</span></label>${C.btn(T.submit, { variant: 'primary', icon: 'check', type: 'submit', block: true })}</form>`; },
        mount: (stage, c) => {
          const T = SIG_T[c.lang], form = stage.querySelector('.cp-sig-form'), send = form.querySelector('button[type="submit"]'), check = form.querySelector('.gk-check');
          let sig = null;
          const ready = () => { send.disabled = !sig || sig.isEmpty || check.getAttribute('aria-checked') !== 'true'; };
          const fresh = () => { sig?.destroy(); sig = C.signaturePad(form.querySelector('.cp-sig-pad'), { words: T.words, onChange: ready }); ready(); };
          fresh();
          check.addEventListener('click', () => setTimeout(ready, 0));
          form.addEventListener('submit', (e) => {
            e.preventDefault(); if (send.disabled) return;
            const data = sig.toJSON(); sig.destroy();
            sig = C.signaturePad(form.querySelector('.cp-sig-pad'), { readOnly: true, tools: false, words: T.words });
            sig.fromJSON(data, { animate: true });
            O.toast(T.sent);
            send.querySelector('span').textContent = T.again; send.type = 'button';
            send.onclick = () => { send.onclick = null; send.type = 'submit'; send.querySelector('span').textContent = T.submit; fresh(); };
          });
          return () => sig?.destroy();
        },
        code: (c) => {
          const th = c.lang === 'th';
          return tabsOf(`import { signaturePad } from '@gecko-ui-kit/components'

// the pad's shape comes from CSS: --gk-sig-ratio: ${c.ratio} (${c.ratio === '2 / 1' ? 'taller, easier on a phone' : 'wide and short'})
const sig = signaturePad(form.querySelector('.pad'), {${th ? `
  words: { label: 'ลายเซ็น', hint: 'เซ็นชื่อตรงนี้', undo: 'ย้อนเส้นล่าสุด', clear: 'ล้างลายเซ็น', signed: 'เซ็นแล้ว', empty: 'ยังไม่ได้เซ็น' },` : ''}
  onChange: () => { send.disabled = sig.isEmpty || !agreed() },
})

form.addEventListener('submit', async (e) => {
  e.preventDefault()
  await api.post('/agreements', {
    name: form.n.value,
    signature: sig.toImage({ background: '#fff' }),   // a picture for the PDF
    strokes: sig.toJSON(),                            // the strokes, to show it again later
  })
})

// show a saved signature, read-only, drawn stroke by stroke
signaturePad(box, { readOnly: true, tools: false }).fromJSON(saved.strokes, { animate: true })`,
          `<form>
  <input class="gk-input" name="n">
  <div class="pad" style="--gk-sig-ratio: ${c.ratio}"></div>
  <button type="submit" class="gk-btn gk-btn--primary" disabled>${th ? 'เซ็นและส่ง' : 'Sign and send'}</button>
</form>`,
          `.pad { --gk-sig-ratio: ${c.ratio}; }   /* ${c.ratio === '2 / 1' ? 'taller: easier on a phone' : 'wide and short'} */`);
        },
      },
    ],
    api: [
      ['signaturePad(el, { color, width, pressure, guide, tools, readOnly, words, onChange, onEnd })', '<code>color</code>: <code>currentColor</code> (default, follows the theme) or any colour. <code>width</code>: [thinnest, thickest] in px. <code>pressure: false</code> draws one even width.'],
      ['sig.undo() · sig.clear() · sig.replay() · sig.isEmpty', 'Undo lifts the last stroke off, clear dissolves it all, replay draws it again (returns a promise).'],
      ['sig.toImage({ type, background, color, trim, scale })', 'A data URL. Trimmed to the ink with a small margin, dark ink and a transparent background unless you say otherwise.'],
      ['sig.toSVG({ color }) · sig.toJSON() · sig.fromJSON(data, { animate })', 'An SVG string, or the strokes as plain data to save and show again later (it scales to any pad size).'],
      ['--gk-sig-ratio', 'The pad’s shape (3 / 1). Taller pads are easier to sign on a phone.'],
    ],
    notes: '<p>The pad stops the page from scrolling only while a finger is on it. A pen’s pressure is used when there is one. The pad has an accessible name that says whether it is signed, and a hidden status line reads out changes; people who cannot draw need another way to sign (a typed name and a checkbox, for example). With reduced motion, undo, clear and replay happen at once.</p>',
  },
  /* ======================================================================= forms › upload */
  upload: {
    title: 'Photo upload',
    lead: 'Drop photos on it, click to choose or paste. Each photo <b>flies in from where you dropped it</b> and sharpens as it loads; while it uploads, a dark veil drains away from the bottom and a ring counts up, and a tick pops when it is done. Drag photos to reorder them — the first one is the cover. You bring the upload function; without one the files are simply kept for your form.',
    examples: [
      {
        title: 'Upload photos',
        desc: 'Add the sample photos (or drop your own), drag them around, remove one while it is still uploading. Turn on failures to see Retry.',
        stage: { height: 460, center: true, pad: true },
        controls: [
          { type: 'seg', key: 'mode', label: 'Upload', options: [['send', 'To a server'], ['keep', 'Keep the files']], value: 'send' },
          { type: 'range', key: 'max', label: 'Most photos', min: 1, max: 12, step: 1, value: 6 },
          { type: 'seg', key: 'size', label: 'Biggest photo', options: [['2', '2 MB'], ['5', '5 MB'], ['10', '10 MB']], value: '10' },
          { type: 'seg', key: 'conc', label: 'Uploads at once', options: [['1', '1'], ['2', '2'], ['3', '3']], value: '2' },
          { type: 'switch', key: 'fail', label: 'Some uploads fail', value: false },
          { type: 'switch', key: 'resize', label: 'Shrink big photos first', value: false },
          { type: 'switch', key: 'cover', label: 'First photo is the cover', value: true },
          { type: 'switch', key: 'sortable', label: 'Drag to reorder', value: true },
          { type: 'switch', key: 'rm', label: 'Reduced motion', value: false },
          { type: 'button', key: 'samples', label: 'Add sample photos', icon: 'image', primary: true, run: async (stage) => {
            const up = stage.querySelector('.cp-up').__up; if (!up) return;
            const b = stage.querySelector('.cp-up .gk-pu__pick').getBoundingClientRect();
            up.add(await puFiles(3, up.items.length + Math.floor(Math.random() * 6)), { x: b.left + b.width / 2, y: b.top + b.height / 2 });
          } },
          { type: 'button', key: 'big', label: 'Try a file that is too big', icon: 'alert', run: (stage, c) => {
            stage.querySelector('.cp-up').__up?.add([new File([new Uint8Array((+c.size + 1) * 1024 * 1024)], 'huge-photo.jpg', { type: 'image/jpeg' })]);
          } },
          { type: 'button', key: 'clear', label: 'Clear', icon: 'refresh', run: (stage) => stage.querySelector('.cp-up').__up?.clear() },
        ],
        html: () => '<div class="cp-up"></div>',
        mount: (stage, c) => {
          const box = stage.querySelector('.cp-up');
          M.reduceMotion(c.rm ? true : null);
          const up = C.photoUpload(box, { max: +c.max, maxSize: +c.size, concurrent: +c.conc, cover: c.cover, sortable: c.sortable, resize: c.resize ? { max: 2000, quality: 0.85 } : null, upload: c.mode === 'send' ? puFake(c.fail) : null });
          box.__up = up;
          return () => { up.destroy(); M.reduceMotion(null); };
        },
        code: (c) => {
          const send = c.mode === 'send';
          const opts = [+c.max !== 8 ? `max: ${c.max}` : '', +c.size !== 10 ? `maxSize: ${c.size},                       // MB` : '', send && +c.conc !== 2 ? `concurrent: ${c.conc},` : '',
            c.resize ? 'resize: { max: 2000, quality: 0.85 },   // big photos are made smaller before they are sent' : '', c.cover ? '' : 'cover: false,', c.sortable ? '' : 'sortable: false,']
            .filter(Boolean).map((x) => (/,|\/\//.test(x) ? x : x + ','));
          return tabsOf(`import { photoUpload } from '@gecko-ui-kit/components'
${c.rm ? "import { reduceMotion } from '@gecko-ui-kit/motion'\n\nreduceMotion(true)   // tiles appear and move without animation\n" : ''}
const up = photoUpload(document.querySelector('#photos'), {${opts.length ? `\n  ${opts.join('\n  ')}` : ''}${send ? `
  upload: (file, { progress, signal }) => new Promise((ok, fail) => {
    const xhr = new XMLHttpRequest()               // fetch can't report upload progress yet
    xhr.open('POST', '/api/photos')
    xhr.upload.onprogress = (e) => progress(e.loaded / e.total)
    xhr.onload = () => (xhr.status < 300 ? ok(JSON.parse(xhr.response)) : fail(xhr.status))
    xhr.onerror = fail
    signal.onabort = () => xhr.abort()             // removing the tile cancels its upload
    const body = new FormData(); body.append('photo', file); xhr.send(body)
  }),${c.fail ? `
  onError: (item, err) => console.warn(item.name, err),   // the tile turns red with a Retry button` : ''}
})

// when saving: wait for the uploads, then save what they returned (first = cover)
const photos = await up.settled()                  // e.g. [{ url, id }, …]` : `
  // no upload function: the files stay in the browser until the form is sent
})

form.addEventListener('submit', (e) => {
  const data = new FormData(form)
  up.value.forEach((file) => data.append('photos', file))   // in the order shown
})`}`,
          `<div id="photos"></div>`,
          `/* tiles fill the width; they are never narrower than --gk-pu-size */
#photos { --gk-pu-size: 112px; --gk-pu-ratio: 1; --gk-pu-gap: 10px; }`);
        },
      },
      {
        title: 'Listing form',
        desc: 'Editing something that already has photos. Save waits until every upload has finished.',
        stage: { height: 600, center: true, pad: true },
        controls: [
          { type: 'seg', key: 'lang', label: 'Language', options: [['th', 'ไทย'], ['en', 'English']], value: 'th' },
          { type: 'seg', key: 'ratio', label: 'Photo shape', options: [['1', 'Square'], ['4 / 3', '4 : 3']], value: '4 / 3' },
        ],
        html: (c) => { const T = PU_T[c.lang]; return `<form class="gk-card cp-up-form" style="--gk-pu-ratio:${c.ratio}"><h3>${esc(T.title)}</h3><label class="cp-up-field"><small>${esc(T.name)}</small><input class="gk-input" name="t" value="${c.lang === 'th' ? 'จักรยานสีฟ้า' : 'Blue city bike'}" placeholder="${esc(T.ph)}"></label><div class="cp-up-field"><small>${esc(T.photos)}</small><div class="cp-up-box"></div><small class="cp-up-tip">${esc(T.tip)}</small></div>${C.btn(T.save, { variant: 'primary', icon: 'check', type: 'submit', block: true })}</form>`; },
        mount: (stage, c) => {
          const T = PU_T[c.lang], form = stage.querySelector('.cp-up-form'), save = form.querySelector('button[type="submit"]');
          const start = [0, 3, 4].map((i) => ({ url: puArt(i + 6, 480, c.ratio === '1' ? 480 : 360).toDataURL('image/jpeg', 0.8), name: `bike-${i + 1}.jpg` }));
          const up = C.photoUpload(form.querySelector('.cp-up-box'), { max: 6, maxSize: 10, value: start, upload: puFake(false), words: T.words });
          form.addEventListener('submit', async (e) => {
            e.preventDefault(); const label = save.querySelector('span');
            if (up.busy) { label.textContent = T.saving; save.disabled = true; }
            const photos = await up.settled();
            label.textContent = T.save; save.disabled = false;
            O.toast(T.saved(photos.length), { icon: 'check' });
          });
          return () => up.destroy();
        },
        code: (c) => {
          const th = c.lang === 'th';
          return tabsOf(`import { photoUpload } from '@gecko-ui-kit/components'

// tile shape comes from CSS: --gk-pu-ratio: ${c.ratio} (${c.ratio === '1' ? 'square' : 'like most phone photos'})
const up = photoUpload(form.querySelector('.photos'), {
  max: 6,
  value: listing.photos,                 // [{ url, … }] already uploaded: shown straight away
  upload: sendPhoto,                     // (file, { progress, signal }) => Promise<{ url, … }>${th ? `
  words: {
    title: 'ลากรูปมาวางตรงนี้', browse: 'หรือแตะเพื่อเลือกรูป', add: 'เพิ่มรูป', cover: 'รูปปก',
    remove: 'ลบรูป', retry: 'ลองใหม่', failed: 'อัปโหลดไม่สำเร็จ',
    hint: (o) => \`ไม่เกิน \${o.maxSize} MB ต่อรูป · สูงสุด \${o.max} รูป\`,
    tooBig: (name, mb) => \`\${name} ใหญ่เกิน \${mb} MB\`, tooMany: (max) => \`เพิ่มได้สูงสุด \${max} รูป\`,
  },` : ''}
})

form.addEventListener('submit', async (e) => {
  e.preventDefault()
  const photos = await up.settled()      // waits for uploads still running
  await api.save({ title: form.t.value, photos })   // in the order shown, the cover first
})`,
          `<form>
  <input class="gk-input" name="t">
  <div class="photos" style="--gk-pu-ratio: ${c.ratio}"></div>
  <button type="submit" class="gk-btn gk-btn--primary">${th ? 'บันทึกประกาศ' : 'Save listing'}</button>
</form>`,
          `.photos { --gk-pu-ratio: ${c.ratio}; }   /* ${c.ratio === '1' ? 'square tiles' : 'a little wider than tall, like most phone photos'} */`);
        },
      },
    ],
    api: [
      ['photoUpload(el, { accept, max, maxSize, value, upload, concurrent, resize, cover, sortable, readOnly, capture, words })', '<code>upload(file, { progress, signal, item })</code> returns a promise of anything (usually <code>{ url }</code>); call <code>progress(0…1)</code> as it goes. Without it, the files are kept as they are.'],
      ['onChange(items, up) · onReject(file, reason, up) · onUploaded(item, up) · onError(item, error, up)', '<code>reason</code> is <code>type</code>, <code>size</code> or <code>count</code>; the box also shakes and says why.'],
      ['up.value · up.items · up.busy · up.settled()', '<code>value</code>: the results in order (the cover first). <code>settled()</code> waits for uploads still running.'],
      ['up.add(files) · up.remove(id) · up.move(id, index) · up.retry(id) · up.clear() · up.open() · up.setValue(list)', 'Removing a photo that is still uploading cancels it (through <code>signal</code>).'],
      ['--gk-pu-size · --gk-pu-ratio · --gk-pu-gap · --gk-pu-empty-h', 'Smallest tile (112px), tile shape (1), gap (10px), height of the empty drop area (180px).'],
    ],
    notes: '<p>On a phone, hold a photo for a moment to pick it up; a quick swipe still scrolls the page. <code>capture: \'environment\'</code> opens the camera instead of the gallery. With the keyboard, arrows move between photos, Alt + arrows move a photo, Delete removes it; a hidden status line reads out what happened. With reduced motion photos appear, move and leave without animation, and the progress still shows.</p>',
  },
  /* ======================================================================= forms › filedrop */
  filedrop: {
    title: 'File drop zone',
    lead: 'Drop files on it, click it or paste. While files are dragged over the page the zone lights up, and right over it <b>it lifts and glows</b>. Each file <b>slides in as a row</b> with an icon for its type (a small preview for pictures), its size and a <b>progress bar that fills smoothly</b>; a tick pops when it is done. Too big, wrong type or too many: the row says why and the zone shakes. You bring the upload function; without one the files are just listed.',
    examples: [
      {
        title: 'Upload invoices',
        desc: 'Add the samples (or drop your own files). The pretend server takes a random time and every fifth upload fails — the third one first — so you can try Retry. The × cancels an upload; the bin removes a row.',
        stage: { height: 560, pad: true },
        controls: [
          { type: 'switch', key: 'multiple', label: 'Several files', value: true },
          { type: 'switch', key: 'images', label: 'Pictures only', value: false },
          { type: 'switch', key: 'max', label: 'Limit 2 MB a file', value: true },
          { type: 'switch', key: 'compact', label: 'Compact', value: false },
          { type: 'switch', key: 'rm', label: 'Reduced motion', value: false },
          { type: 'button', key: 'samples', label: 'Add sample invoices', icon: 'file', primary: true, run: async (stage) => { const fd = stage.querySelector('.cp-fd').__fd; fd?.add(await fdSamples()); } },
          { type: 'button', key: 'big', label: 'Add a 3.4 MB file', icon: 'alert', run: (stage) => stage.querySelector('.cp-fd').__fd?.add([fdFile('scan-full-year.pdf', 3.4 * 1024, 'application/pdf')]) },
          { type: 'button', key: 'zip', label: 'Add a .zip', icon: 'box', run: (stage) => stage.querySelector('.cp-fd').__fd?.add([fdFile('all-invoices.zip', 920, 'application/zip')]) },
          { type: 'button', key: 'clear', label: 'Clear', icon: 'refresh', run: (stage) => stage.querySelector('.cp-fd').__fd?.clear() },
        ],
        html: () => '<div class="cp-fd"></div>',
        mount: (stage, c) => {
          const box = stage.querySelector('.cp-fd');
          M.reduceMotion(c.rm ? true : null);
          const fd = C.fileDrop(box, { accept: c.images ? 'image/*' : '.pdf,image/*', multiple: c.multiple, maxSize: c.max ? 2 * FD_MB : 0, compact: c.compact, upload: fdFake });
          box.__fd = fd;
          return () => { fd.destroy(); M.reduceMotion(null); };
        },
        code: (c) => {
          const opts = [`accept: '${c.images ? 'image/*' : '.pdf,image/*'}',${c.images ? '                   // pictures only' : '              // PDFs and pictures'}`,
            c.multiple ? '' : 'multiple: false,                    // one file: a new one replaces it',
            c.max ? 'maxSize: 2 * 1024 * 1024,           // bytes: 2 MB a file' : '',
            c.compact ? 'compact: true,                      // a slim one-line zone' : ''].filter(Boolean);
          return tabsOf(`import { fileDrop } from '@gecko-ui-kit/components'
${c.rm ? "import { reduceMotion } from '@gecko-ui-kit/motion'\n\nreduceMotion(true)   // rows appear and leave at once; the bar still shows progress\n" : ''}
const invoices = fileDrop(document.querySelector('#invoices'), {
  ${opts.join('\n  ')}
  upload: (file, { progress, signal }) => new Promise((ok, fail) => {
    const xhr = new XMLHttpRequest()               // fetch can't report upload progress yet
    xhr.open('POST', '/api/invoices')
    xhr.upload.onprogress = (e) => progress(e.loaded / e.total)
    xhr.onload = () => (xhr.status < 300 ? ok(JSON.parse(xhr.response)) : fail(new Error(xhr.status)))
    xhr.onerror = () => fail(new Error('Network error'))
    signal.onabort = () => xhr.abort()             // × on the row (or removing it) cancels
    const body = new FormData(); body.append('file', file); xhr.send(body)
  }),
  onError: ({ name, reason }) => console.warn(name, reason),   // 'type' | 'size' | 'count' | 'upload'
  onChange: (files) => save(invoices.value),       // the results of finished uploads
})`,
          '<div id="invoices"></div>',
          `#invoices { max-width: 520px; }${c.compact ? '' : '\n#invoices .gk-fd { --gk-fd-zone-h: 160px; }   /* height of the drop zone */'}`);
        },
      },
      {
        title: 'Expense claim',
        desc: 'A compact zone inside a form. With “Upload when sending”, the files wait in the list and go up when you press Send.',
        stage: { height: 600, pad: true },
        controls: [
          { type: 'seg', key: 'lang', label: 'Language', options: [['th', 'ไทย'], ['en', 'English']], value: 'th' },
          { type: 'seg', key: 'when', label: 'Upload', options: [['add', 'Straight away'], ['send', 'When sending']], value: 'add' },
          { type: 'button', key: 'samples', label: 'Add sample receipts', icon: 'image', run: async (stage) => { const fd = stage.querySelector('.cp-fd-form').__fd; fd?.add([await fdReceipt(7), await fdReceipt(8)]); } },
        ],
        html: (c) => { const T = FD_T[c.lang]; return `<form class="gk-card cp-fd-form"><h3>${esc(T.title)}</h3><label class="cp-fd-field"><small>${esc(T.what)}</small><input class="gk-input" name="what" value="${esc(T.whatV)}"></label><label class="cp-fd-field"><small>${esc(T.amount)}</small><input class="gk-input" name="amount" inputmode="decimal" value="1,280.00"></label><div class="cp-fd-field"><small>${esc(T.files)}</small><div class="cp-fd-box"></div></div>${C.btn(T.send, { variant: 'primary', icon: 'send', type: 'submit', block: true })}</form>`; },
        mount: (stage, c) => {
          const T = FD_T[c.lang], form = stage.querySelector('.cp-fd-form'), save = form.querySelector('button[type="submit"]');
          const fd = C.fileDrop(form.querySelector('.cp-fd-box'), { accept: '.pdf,image/*', maxSize: 5 * FD_MB, maxFiles: 4, compact: true, auto: c.when === 'add', upload: fdFake, words: T.words });
          form.__fd = fd;
          form.addEventListener('submit', async (e) => {
            e.preventDefault();
            const label = save.querySelector('span');
            label.textContent = T.sending; save.disabled = true;
            const done = await fd.upload();
            label.textContent = T.send; save.disabled = false;
            O.toast(T.sent(done.length), { icon: 'check' });
          });
          return () => fd.destroy();
        },
        code: (c) => {
          const th = c.lang === 'th', later = c.when === 'send';
          return tabsOf(`import { fileDrop } from '@gecko-ui-kit/components'

const receipts = fileDrop(form.querySelector('.receipts'), {
  accept: '.pdf,image/*',
  maxSize: 5 * 1024 * 1024,
  maxFiles: 4,
  compact: true,${later ? '\n  auto: false,                         // files wait in the list until receipts.upload()' : ''}
  upload: sendReceipt,                 // (file, { progress, signal }) => Promise<{ id }>${th ? `
  words: {
    title: 'ลากไฟล์มาวางที่นี่', compact: 'ลากไฟล์มาวาง หรือคลิกเพื่อเลือก', drop: 'ปล่อยเพื่อเพิ่มไฟล์',
    hint: (x) => \`PDF หรือรูปภาพ · ไม่เกิน \${x.size} ต่อไฟล์ · สูงสุด \${x.maxFiles} ไฟล์\`,
    queued: 'รอส่ง', done: 'อัปโหลดแล้ว', failed: 'อัปโหลดไม่สำเร็จ', retry: 'ลองใหม่', remove: 'ลบไฟล์',
    tooBig: (max) => \`ใหญ่เกินไป (ไม่เกิน \${max})\`, wrongType: 'ไม่รองรับไฟล์ประเภทนี้',
    tooMany: (n) => \`แนบได้สูงสุด \${n} ไฟล์\`, added: (n) => \`เพิ่ม \${n} ไฟล์แล้ว\`,
  },` : ''}
})

form.addEventListener('submit', async (e) => {
  e.preventDefault()
  const files = await receipts.upload()   // ${later ? 'sends the waiting files, then resolves' : 'waits for uploads still running'}
  await api.sendClaim({ what: form.what.value, amount: form.amount.value, receipts: files.map((f) => f.id) })
})`,
          `<form>
  <input class="gk-input" name="what">
  <input class="gk-input" name="amount" inputmode="decimal">
  <div class="receipts"></div>
  <button type="submit" class="gk-btn gk-btn--primary">${th ? 'ส่งเรื่องเบิก' : 'Send claim'}</button>
</form>`,
          `/* nothing to add: it fills the width of its box */`);
        },
      },
    ],
    api: [
      ['fileDrop(el, { accept, multiple, maxSize, maxFiles, upload, auto, concurrent, compact, words, onChange, onError })', '<code>maxSize</code> is in bytes. <code>upload(file, { progress, signal, id })</code> returns a promise of anything; call <code>progress(0…1)</code> as it goes and stop when <code>signal</code> aborts. Without <code>upload</code> the files are only listed.'],
      ['fd.files · fd.value · fd.busy', 'Each file is <code>{ id, file, name, size, type, status, progress, error, reason, result }</code>; <code>status</code> is <code>queued</code>, <code>uploading</code>, <code>done</code> or <code>error</code>. <code>value</code> is the results of finished uploads (or the <code>File</code>s when there is no upload).'],
      ['fd.add(files) · fd.remove(id) · fd.retry(id) · fd.cancel(id) · fd.clear() · fd.browse() · fd.upload() · fd.destroy()', '<code>upload()</code> starts files that wait (with <code>auto: false</code>) and resolves with <code>value</code> once nothing is left to send.'],
      ['onChange(files, fd) · onError({ id, file, name, reason, message, error }, fd)', '<code>reason</code> is <code>type</code>, <code>size</code>, <code>count</code> or <code>upload</code>. Rejected files get a row that says why; only failed uploads can be retried.'],
      ['words: { title, browse, compact, drop, hint, kinds, queued, uploading, done, ready, failed, cancelled, retry, cancel, remove, tooBig, wrongType, tooMany, added, removed, uploaded, problem, size }', '<code>hint({ types, size, maxSize, maxFiles, multiple, accept })</code> writes the small line under the title; <code>size(bytes)</code> formats sizes (2.4 MB).'],
      ['--gk-fd-zone-h', 'Height of the drop zone (160px; 56px when compact).'],
    ],
    notes: '<p>The zone is a real <code>&lt;button&gt;</code>: Enter or Space opens the file picker, and pasting files works while it (or a row) has focus. Dragging over the page lights it up; the highlight over the zone counts enter and leave events so it never flickers over the text inside. A hidden status line reads out what was added, rejected, uploaded or removed, and each bar is a <code>progressbar</code>. Image previews use object URLs that are released when a row is removed or the zone is destroyed. With reduced motion rows appear and leave at once and the zone doesn’t lift; the bars still show progress.</p>',
  },
  /* ======================================================================= forms › inline */
  inline: {
    title: 'Inline edit',
    lead: 'Text that you <b>click to change right where it is</b>: a bike’s name, a project title, a note. The text turns into a field of the same size, a line <b>draws itself under it</b>, Enter saves with a tick, Esc puts it back. A refused name shakes and says why.',
    examples: [
      {
        title: 'Rename',
        desc: 'Click the name (or Tab to it and press Enter). Try an empty name, or “taken” with the server on.',
        stage: { height: 210, pad: true },
        controls: [
          { type: 'seg', key: 'blur', label: 'Clicking away', options: [['save', 'Saves'], ['cancel', 'Cancels']], value: 'save' },
          { type: 'switch', key: 'check', label: 'Must not be empty', value: true },
          { type: 'switch', key: 'server', label: 'Save to a server (slow)', value: true },
        ],
        html: () => '<div class="cp-ie-card"><small>Bike · 1กข 2041</small><h3 class="cp-ie-h"></h3><p class="cp-ie-saved">Saved name: <b>Honda Click 125</b></p></div>',
        mount: (stage, c) => {
          const out = stage.querySelector('.cp-ie-saved b');
          const ed = C.inlineEdit(stage.querySelector('.cp-ie-h'), {
            value: 'Honda Click 125', label: 'Bike name', blur: c.blur,
            validate: c.check ? (v) => (v.trim() ? '' : IE_SAY.empty) : undefined,
            onSave: c.server ? async (v) => { await ieWait(700); if (v.trim().toLowerCase() === 'taken') return IE_SAY.taken; } : undefined,
            onChange: (v) => { out.textContent = v; },
          });
          return () => ed.destroy();
        },
        code: (c) => tabsOf(`import { inlineEdit } from '@gecko-ui-kit/components'

inlineEdit(document.querySelector('#bike-name'), {
  value: bike.name,
  label: 'Bike name',${c.blur === 'cancel' ? "\n  blur: 'cancel',              // clicking away puts it back" : ''}${c.check ? "\n  validate: (v) => (v.trim() ? '' : 'Give it a name')," : ''}${c.server ? `
  onSave: async (name) => {
    const res = await fetch('/api/bikes/' + bike.id, { method: 'PATCH', body: JSON.stringify({ name }) })
    if (res.status === 409) return 'That name is taken'   // a message = refused, it stays open
    if (!res.ok) throw new Error()                         // “Couldn't save”
  },` : ''}
  onChange: (name) => (bike.name = name),
})`, '<h3 id="bike-name"></h3>'),
      },
      {
        title: 'Notes',
        desc: 'A longer text that grows as you write. <kbd>⌘</kbd>/<kbd>Ctrl</kbd> + <kbd>Enter</kbd> saves, Enter makes a new line.',
        stage: { height: 230, pad: true },
        controls: [
          { type: 'range', key: 'max', label: 'Most letters', min: 60, max: 300, step: 20, value: 200 },
          { type: 'text', key: 'ph', label: 'Placeholder', value: 'Add a note for the customer' },
        ],
        html: () => '<div class="cp-ie-card"><small>Note</small><div class="cp-ie-note"></div></div>',
        mount: (stage, c) => {
          const ed = C.inlineEdit(stage.querySelector('.cp-ie-note'), { value: 'Pick up at the shop.\nBring an ID card or passport.', multiline: true, label: 'Note', maxLength: c.max, placeholder: c.ph });
          return () => ed.destroy();
        },
        code: (c) => tabsOf(`import { inlineEdit } from '@gecko-ui-kit/components'

inlineEdit(document.querySelector('#note'), {
  value: booking.note,
  label: 'Note',
  multiline: true,
  maxLength: ${c.max},
  placeholder: ${q(c.ph)},
  onSave: (note) => api.saveNote(booking.id, note),
})`, '<div id="note"></div>'),
      },
    ],
    api: [
      ['inlineEdit(el, { value, label, placeholder, multiline, blur, maxLength, validate, onSave, onChange, onCancel, words })', '<code>blur</code>: <code>save</code> (default) or <code>cancel</code>. <code>validate(v)</code> returns a message to refuse. <code>onSave(v)</code> may return a promise; throw, or return <code>false</code> or a message, to refuse.'],
      ['ed.value · ed.editing · ed.edit() · ed.save() · ed.cancel() · ed.set(v) · ed.destroy()', '<code>set</code> shows another text without calling <code>onChange</code>.'],
      ['words: { edit, save, cancel, saved, empty, failed }', 'Every text, for other languages.'],
      ['--gk-inline-c', 'The colour of the line and the save button (the brand colour).'],
    ],
    notes: '<p>The text is a real button whose name says the label, the text and “Edit” (“Bike name: Honda Click 125. Edit”), so it can be reached with Tab and opened with Enter or Space. The field has the same name; the save and cancel buttons are named too, and a polite status says “Saved” or why it was refused. Focus goes back to the text after saving. With reduced motion the line and the tick appear without moving.</p>',
  },
  /* ======================================================================= forms › mention */
  mention: {
    title: 'Mentions',
    lead: 'A comment box where typing <b>@</b> opens a list of people <b>right at the caret</b>. Arrow keys pick, Enter or Tab puts the name in, and each name becomes a <b>soft pill</b> inside the text. You get the text and who was mentioned.',
    examples: [
      {
        title: 'Comment',
        desc: 'Type <code>@</code> and a few letters. The list follows the caret, even on the third line.',
        stage: { height: 430, pad: true },
        controls: [
          { type: 'range', key: 'rows', label: 'Starting lines', min: 2, max: 6, value: 3 },
          { type: 'range', key: 'max', label: 'Names in the list', min: 3, max: 8, value: 5 },
          { type: 'switch', key: 'server', label: 'Ask a server for names', value: false },
        ],
        html: () => '<div class="cp-mention"><div class="cp-mention__box"></div><p class="cp-mention__who">Mentioned: <span>nobody yet</span></p></div>',
        mount: (stage, c) => {
          const who = stage.querySelector('.cp-mention__who span');
          const find = (query) => new Promise((r) => setTimeout(() => r(MN_TEAM.filter((p) => p.name.toLowerCase().includes(query.toLowerCase()))), 300));
          const m = C.mentionInput(stage.querySelector('.cp-mention__box'), {
            people: c.server ? find : MN_TEAM, rows: c.rows, max: c.max,
            placeholder: 'Write a comment… type @ to mention someone',
            onChange: (text, list) => { who.textContent = list.length ? list.map((p) => p.name).join(', ') : 'nobody yet'; },
            onSubmit: () => { O.toast('Comment posted', { tone: 'good' }); m.set(''); },
          });
          return () => m.destroy();
        },
        code: (c) => tabsOf(`import { mentionInput } from '@gecko-ui-kit/components'

const box = mentionInput(document.querySelector('#comment'), {
  people: ${c.server ? "(query) => fetch('/api/people?q=' + encodeURIComponent(query)).then((r) => r.json())," : 'team,                         // [{ id, name, sub, tone }]'}${c.rows !== 3 ? `\n  rows: ${c.rows},` : ''}${c.max !== 6 ? `\n  max: ${c.max},` : ''}
  placeholder: 'Write a comment… type @ to mention someone',
  onChange: (text, mentions) => draft.set(text, mentions.map((p) => p.id)),
  onSubmit: (text, mentions) => postComment({ text, notify: mentions.map((p) => p.id) }),   // ⌘ / Ctrl + Enter
})`, '<div id="comment"></div>'),
      },
    ],
    api: [
      ['mentionInput(el, { people, value, placeholder, label, rows, maxRows, trigger, max, onChange, onMention, onSubmit, words })', '<code>people</code>: a list of <code>{ id, name, sub, tone, ini }</code>, or <code>(query) =&gt; list | Promise</code>. <code>trigger</code> (<code>@</code>). <code>max</code> (6) names in the list. <code>rows</code> (3) grows to <code>maxRows</code> (8).'],
      ['onChange(text, mentions) · onMention(person) · onSubmit(text, mentions)', '<code>mentions</code>: the people whose names are still in the text.'],
      ['m.value · m.mentions · m.set(text) · m.insert(person) · m.setPeople(list) · m.focus() · m.close() · m.destroy()', ''],
      ['words: { none, label }', '“No one found” and the list’s name.'],
    ],
    notes: '<p>The box is a <code>textarea</code> with <code>role="combobox"</code>; the list is a <code>listbox</code> and the picked name is <code>aria-activedescendant</code>, so screen readers follow the arrows without focus leaving the text. Esc closes the list. The pills are drawn in a layer behind the text, so the text itself stays plain and copy-paste works as usual.</p>',
  },
  /* ======================================================================= forms › money */
  money: {
    title: 'Money & phone',
    lead: 'Fields that <b>shape the number while you type</b>: a price gets its group commas and currency sign, a phone number gets its dashes. The caret stays where you are, and backspace over a dash just works.',
    examples: [
      {
        title: 'Money',
        desc: 'Type a price. Groups appear as you go; the decimals are filled in when you leave the field.',
        stage: { height: 200, center: true },
        controls: [
          { type: 'select', key: 'cur', label: 'Currency', options: [['฿', '฿ Baht'], ['$', '$ Dollar'], ['€', '€ Euro'], ['', 'None']], value: '฿' },
          { type: 'switch', key: 'after', label: 'Sign after', value: false },
          { type: 'seg', key: 'dec', label: 'Decimals', options: [['0', 'None'], ['2', 'Two']], value: '2' },
          { type: 'select', key: 'locale', label: 'Written as', options: [['en-US', '1,234.50'], ['de-DE', '1.234,50'], ['fr-FR', '1 234,50']], value: 'en-US' },
          { type: 'switch', key: 'max', label: 'At most 100,000', value: false },
        ],
        html: () => '<div class="cp-money"><div class="cp-money__in"></div><p class="cp-money__out">value: <code>1250</code></p></div>',
        mount: (stage, c) => {
          const out = stage.querySelector('.cp-money__out code');
          const m = C.moneyInput(stage.querySelector('.cp-money__in'), {
            value: 1250, currency: c.cur, after: c.after, decimals: +c.dec, locale: c.locale, max: c.max ? 100000 : null, label: 'Price per day',
            onChange: (n) => { out.textContent = String(n); },
          });
          return () => m.destroy();
        },
        code: (c) => tabsOf(`import { moneyInput } from '@gecko-ui-kit/components'

const price = moneyInput(document.querySelector('#price'), {
  value: 1250,${c.cur !== '฿' ? `\n  currency: ${q(c.cur)},` : ''}${c.after ? '\n  after: true,' : ''}${c.dec !== '2' ? `\n  decimals: ${c.dec},` : ''}${c.locale !== 'en-US' ? `\n  locale: ${q(c.locale)},` : ''}${c.max ? '\n  min: 0, max: 100000,           // kept inside on blur (with a shake)' : ''}
  label: 'Price per day',
  onChange: (n) => (form.price = n),   // a number (or null), never the text
})`, '<div id="price"></div>'),
      },
      {
        title: 'Phone',
        desc: 'Type the digits only. A tick pops in when the number is complete.',
        stage: { height: 200, center: true },
        controls: [
          { type: 'select', key: 'pattern', label: 'Pattern', options: [['mobile', '081-234-5678'], ['land', '02-123-4567'], ['us', '(212) 555-0123'], ['auto', 'Mobile or Bangkok line']], value: 'mobile' },
          { type: 'text', key: 'prefix', label: 'Prefix', value: '+66' },
        ],
        html: () => '<div class="cp-money"><div class="cp-money__in"></div><p class="cp-money__out">digits: <code>—</code></p></div>',
        mount: (stage, c) => {
          const out = stage.querySelector('.cp-money__out code');
          const pattern = c.pattern === 'auto' ? (d) => (d.startsWith('02') ? PH_PATTERNS.land : PH_PATTERNS.mobile) : PH_PATTERNS[c.pattern];
          const p = C.phoneInput(stage.querySelector('.cp-money__in'), {
            pattern, prefix: c.prefix, label: 'Phone',
            onChange: (d) => { out.textContent = d || '—'; },
            onComplete: () => queueMicrotask(() => { out.textContent += ' ✓ complete'; }),
          });
          return () => p.destroy();
        },
        code: (c) => tabsOf(`import { phoneInput } from '@gecko-ui-kit/components'

const phone = phoneInput(document.querySelector('#phone'), {
  pattern: ${c.pattern === 'auto' ? "(d) => (d.startsWith('02') ? '##-###-####' : '###-###-####'),   // # = one digit" : `${q(PH_PATTERNS[c.pattern])},`}${c.prefix ? `\n  prefix: ${q(c.prefix)},` : ''}
  label: 'Phone',
  onChange: (digits) => (form.phone = digits),
  onComplete: (digits) => checkNumber(digits),
})`, '<div id="phone"></div>'),
      },
    ],
    api: [
      ['moneyInput(el, { value, currency, after, decimals, locale, min, max, placeholder, label, size, onChange })', '<code>currency</code> (฿; <code>\'\'</code> for none), <code>after</code>: the sign after the number. <code>decimals</code> (2). <code>locale</code>: how groups and the point are written. <code>onChange(number | null, text)</code>.'],
      ['price.value · price.text · price.set(n) · price.focus() · price.destroy()', ''],
      ['phoneInput(el, { value, pattern, prefix, placeholder, label, size, onChange, onComplete })', '<code>pattern</code>: <code>#</code> is one digit (<code>###-###-####</code>), or <code>(digits) =&gt; pattern</code>. <code>onChange(digits, text)</code>; <code>onComplete(digits)</code> when the pattern is full.'],
      ['phone.value (digits) · phone.text · phone.complete · phone.set(digits) · phone.destroy()', ''],
    ],
    notes: '<p>Both are plain text inputs with <code>inputmode="decimal"</code> / <code>"tel"</code>, so phones show the number keyboard. The sign and prefix sit outside the text (hidden from screen readers, which hear the field’s label), so the value you read back is always just the number or the digits.</p>',
  },
};
