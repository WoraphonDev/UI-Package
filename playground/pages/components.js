/* Component pages. Each key is a sub-page id from nav.js. The five Components sections
   (Buttons, Forms, Pickers & tabs, Data display, Progress) all read from this one file —
   see `src: 'components'` in nav.js. See kit.js for the definition format.
   Every example shows code tabs: "JS builder" (the call), "HTML" (what the call returns, so the
   markup can be copied into projects that don't use the builders) and "CSS" when the example
   needs a few extra lines of style. The code follows every control. */
import { M, C, O, icon, esc, people, lorem } from '../kit.js';

/* ---------------- helpers ---------------- */
/** A JS string literal in single quotes, for code samples. */
const q = (s) => `'${String(s).replace(/\\/g, '\\\\').replace(/'/g, "\\'")}'`;
/** Any value as a JS literal (strings, numbers, nested arrays). */
const lit = (v) => (Array.isArray(v) ? `[${v.map(lit).join(', ')}]` : typeof v === 'string' ? q(v) : String(v));
/** { a: 1, b: 'x' } as a JS literal, leaving out empty / false values. '' when nothing is left. */
const obj = (o) => {
  const parts = Object.entries(o).filter(([, v]) => v !== '' && v !== false && v !== undefined && v !== null).map(([k, v]) => `${k}: ${lit(v)}`);
  return parts.length ? `{ ${parts.join(', ')} }` : '';
};
const arg = (o) => (obj(o) ? ', ' + obj(o) : '');
const pLit = (p) => `{ name: ${q(p.name)}, ini: ${q(p.ini)}, tone: ${q(p.tone)} }`;

/* dropdown page data */
const DD_OPTS = [['online', 'Online', 'check'], ['busy', 'Busy', 'clock'], ['away', 'Away', 'moon'], ['focus', 'Focus time', 'bolt'], ['off', 'Off today', 'close']];
const ddOptions = (c) => {
  const o = ([v, l, ic]) => `<option value="${v}"${c.icons ? ` data-icon="${ic}"` : ''}${v === 'busy' ? ' selected' : ''}>${l}</option>`;
  return c.groups
    ? `<optgroup label="Working">\n${DD_OPTS.slice(0, 2).map(o).join('\n')}\n</optgroup>\n<optgroup label="Not around">\n${DD_OPTS.slice(2).map(o).join('\n')}\n</optgroup>`
    : DD_OPTS.map(o).join('\n');
};
const ddSelect = (c) => `<select class="gk-input${c.size ? ' gk-input--sm' : ''}"${c.disabled ? ' disabled' : ''}>${ddOptions(c)}</select>`;

/* booking timeline page data: dates are relative to today so the demo always looks current */
const tlFmt = (d, time) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}${time ? `T${time}` : ''}`;
const tlDay = (k, time) => { const d = new Date(); d.setDate(d.getDate() + k); return tlFmt(d, time); };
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

/* Signature pad demo text */
const SIG_T = {
  en: { title: 'Rental agreement', terms: 'I have checked the vehicle, received the keys and agree to return it by the date above in the same condition.', name: 'Full name', agree: 'I agree to the terms', sign: 'Sign below', submit: 'Sign and send', sent: 'Agreement signed', again: 'Sign again', hint: 'Sign here', words: {} },
  th: { title: 'สัญญาเช่า', terms: 'ข้าพเจ้าได้ตรวจสภาพรถ รับกุญแจเรียบร้อย และยินยอมคืนรถตามวันที่ระบุในสภาพเดิม', name: 'ชื่อ–นามสกุล', agree: 'ยอมรับเงื่อนไข', sign: 'เซ็นชื่อด้านล่าง', submit: 'เซ็นและส่ง', sent: 'เซ็นสัญญาแล้ว', again: 'เซ็นใหม่', hint: 'เซ็นชื่อตรงนี้',
    words: { label: 'ลายเซ็น', hint: 'เซ็นชื่อตรงนี้', undo: 'ย้อนเส้นล่าสุด', clear: 'ล้างลายเซ็น', signed: 'เซ็นแล้ว', empty: 'ยังไม่ได้เซ็น', cleared: 'ล้างลายเซ็นแล้ว' } },
};

/* Photo upload demo: sample pictures drawn on a canvas, and a pretend upload */
const PU_SKIES = [['#ffb38a', '#ff6f91', '#845ec2'], ['#9ad0ec', '#5b8def', '#1f3a93'], ['#ffe29a', '#ffa45c', '#e8505b'], ['#b8f2e6', '#5fb49c', '#2a6f62'], ['#d4c1ec', '#9f7aea', '#4c3d8f'], ['#fde2e4', '#f4978e', '#c45b5b']];
const puArt = (seed, w = 640, h = 640) => {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d');
  let r = seed * 9301 + 49297; const rnd = () => ((r = (r * 9301 + 49297) % 233280) / 233280);
  const [a, b, d] = PU_SKIES[seed % PU_SKIES.length];
  const sky = x.createLinearGradient(0, 0, 0, h); sky.addColorStop(0, a); sky.addColorStop(0.65, b); x.fillStyle = sky; x.fillRect(0, 0, w, h);
  x.fillStyle = 'rgba(255,255,255,.85)'; x.beginPath(); x.arc(w * (0.2 + rnd() * 0.6), h * (0.22 + rnd() * 0.2), w * (0.07 + rnd() * 0.05), 0, 7); x.fill();
  [0.55, 0.68, 0.8].forEach((y0, i) => {                     // three rows of hills, darker towards the front
    x.fillStyle = d; x.globalAlpha = 0.35 + i * 0.3; x.beginPath(); x.moveTo(0, h);
    const k = 2 + Math.floor(rnd() * 3), ph = rnd() * 6;
    for (let px = 0; px <= w; px += 8) x.lineTo(px, h * y0 + Math.sin(px / w * Math.PI * k + ph) * h * 0.05);
    x.lineTo(w, h); x.fill();
  });
  x.globalAlpha = 1; return c;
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

/* Time picker demo text */
const TP_TAKEN = ['09:00', '10:30', '11:00', '13:00', '13:30', '16:00', '18:30'];
const TP_T = {
  en: { title: 'Pick-up time', day: 'Friday, 12 December', pick: 'Choose a time', chosen: (t) => `Pick-up at ${t}`, go: 'Confirm', done: (t) => `Booked for ${t}`, words: {} },
  th: { title: 'เวลารับรถ', day: 'วันศุกร์ที่ 12 ธันวาคม', pick: 'เลือกเวลา', chosen: (t) => `รับรถเวลา ${t} น.`, go: 'ยืนยัน', done: (t) => `จองเวลา ${t} น. แล้ว`,
    words: { label: 'เวลา', morning: 'ช่วงเช้า', afternoon: 'ช่วงบ่าย', evening: 'ช่วงเย็น', taken: 'ไม่ว่าง', none: 'ไม่มีเวลาว่างแล้ว' } },
};

/* Number stepper demo text */
const ST_T = {
  en: { title: 'Your booking', days: 'Days', daysSub: '฿350 a day', helmets: 'Extra helmets', helmetsSub: '฿40 a day each', total: 'Total', book: 'Book now', done: (t) => `Booked: ${t}`, day: (n) => (n === 1 ? 'day' : 'days'), words: {} },
  th: { title: 'รายการจอง', days: 'จำนวนวัน', daysSub: 'วันละ ฿350', helmets: 'หมวกกันน็อกเพิ่ม', helmetsSub: 'ใบละ ฿40 ต่อวัน', total: 'รวม', book: 'จองเลย', done: (t) => `จองแล้ว ${t}`, day: () => 'วัน',
    words: { label: 'จำนวน', less: 'ลด', more: 'เพิ่ม', min: (n) => `น้อยสุด ${n}`, max: (n) => `มากสุด ${n}` } },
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

/* Rating demo data */
const RT_T = {
  en: { title: 'How was your ride?', bike: 'Scooter 125 · 3 days', words: ['Bad', 'Poor', 'Okay', 'Good', 'Great'], note: 'Tell us more (optional)', send: 'Send review', pick: 'Pick a score first',
    thanks: 'Thanks for the review!', avg: 'Average', reviews: (n) => `${n.toLocaleString('en-US')} reviews`, a11y: { label: 'Your rating', of: (v, m) => `${v} out of ${m}` } },
  th: { title: 'การเช่ารถครั้งนี้เป็นอย่างไร', bike: 'สกู๊ตเตอร์ 125 · 3 วัน', words: ['แย่', 'พอใช้', 'โอเค', 'ดี', 'ดีมาก'], note: 'เล่าเพิ่มเติม (ไม่บังคับ)', send: 'ส่งรีวิว', pick: 'เลือกจำนวนดาวก่อนนะ',
    thanks: 'ขอบคุณสำหรับรีวิว!', avg: 'คะแนนเฉลี่ย', reviews: (n) => `${n.toLocaleString('th-TH')} รีวิว`, a11y: { label: 'คะแนนของคุณ', of: (v, m) => `${v} จาก ${m} ดาว`, none: 'ยังไม่ให้คะแนน', cleared: 'ล้างคะแนนแล้ว' } },
};
const RT_COUNTS = [212, 64, 21, 8, 5];   // 5★ … 1★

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

/* Pretty-print builder output for the HTML tab: tidy class lists, one element per line. */
const VOID = new Set(['input', 'br', 'img', 'hr', 'meta', 'link', 'source', 'col']);
const escText = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const escAttr = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;');
const openTag = (n) => `<${n.localName}${[...n.attributes].map((a) => (a.value === '' ? ` ${a.name}` : ` ${a.name}="${escAttr(a.value)}"`)).join('')}>`;
const serialize = (n) => (n.nodeType === 3 ? escText(n.textContent) : n.nodeType === 8 ? `<!--${n.data}-->`
  : n.nodeType !== 1 ? '' : VOID.has(n.localName) ? openTag(n) : `${openTag(n)}${[...n.childNodes].map(serialize).join('')}</${n.localName}>`);
function pretty(html) {
  const t = document.createElement('template'); t.innerHTML = html.trim();
  t.content.querySelectorAll('[class]').forEach((el) => {
    const c = el.getAttribute('class').trim().split(/\s+/).filter(Boolean).join(' ');
    c ? el.setAttribute('class', c) : el.removeAttribute('class');
  });
  const lines = [];
  const walk = (n, d) => {
    const pad = '  '.repeat(d);
    if (n.nodeType === 3) { const s = n.textContent.replace(/\s+/g, ' ').trim(); if (s) lines.push(pad + escText(s)); return; }
    if (n.nodeType === 8) { lines.push(pad + serialize(n)); return; }
    if (n.nodeType !== 1) return;
    const one = serialize(n);
    if (n.localName === 'svg' || VOID.has(n.localName) || !n.children.length || one.length <= 90) { lines.push(pad + one); return; }
    lines.push(pad + openTag(n)); n.childNodes.forEach((c) => walk(c, d + 1)); lines.push(`${pad}</${n.localName}>`);
  };
  t.content.childNodes.forEach((c) => walk(c, 0));
  return lines.join('\n');
}
/** The two (or three) code tabs every example uses. */
const tabsOf = (js, html, css) => [
  { label: 'JS builder', lang: 'js', code: js },
  { label: 'HTML', lang: 'html', code: pretty(html) },
  ...(css ? [{ label: 'CSS', lang: 'css', code: css }] : []),
];

/** Call fn(value, el) when a control's value changes. The listener sits on the control itself,
    so it runs after the library's own handler (bindAll) has updated aria-pressed / aria-checked. */
const watch = (els, read, fn) => M.$$(els).forEach((el) => {
  let last = read(el);
  el.addEventListener('click', (e) => { const v = read(el); if (v === last) return; last = v; fn(v, el, e); });
});
const pressed = (el) => el.querySelector('[aria-pressed="true"]')?.dataset.v;
const selected = (el) => el.querySelector('[aria-selected="true"]')?.dataset.v;
const isOn = (el) => el.getAttribute('aria-checked') === 'true';
const chipVals = (el) => M.$$('.gk-chip[aria-pressed="true"]', el).map((x) => x.dataset.v).join(',');
const labelOf = (opts, id) => (opts.find((o) => o[0] === id) || [])[1] ?? id;
const say = (text, opts) => O.toast(esc(text), opts);
/** Clicking the text of a .cp-set row flips the switch / checkbox in it. */
const rowToggle = (stage) => stage.addEventListener('click', (e) => {
  const row = e.target.closest('.cp-set'); if (!row || e.target.closest('.gk-switch, .gk-check, button')) return;
  row.querySelector('.gk-switch:not(:disabled), .gk-check:not(:disabled)')?.click();
});

/* ---------------- shared demo data ---------------- */
const ICONS = [['', 'None'], ['check', 'Check'], ['plus', 'Plus'], ['send', 'Send'], ['download', 'Download'], ['heart', 'Heart'], ['arrowR', 'Arrow']];
const ICON_BTNS = [['bell', 'Notifications'], ['search', 'Search'], ['settings', 'Settings'], ['heart', 'Favourite'], ['edit', 'Edit'], ['trash', 'Delete']];
const TOGGLE_ICONS = [['heart', 'Favourite'], ['star', 'Star'], ['bell', 'Follow'], ['flag', 'Flag']];
const TONES = [['good', 'Paid'], ['warn', 'Pending'], ['bad', 'Overdue'], ['accent', 'New'], ['plain', 'Draft']];
const RANGES = [['day', 'Day', 'sun'], ['week', 'Week', 'calendar'], ['month', 'Month', 'rota'], ['year', 'Year', 'layers']];
const RANGE_COUNTS = [3, 12, 40, 210];
/* segmented demo options: [id, label, icon?, count?] from the controls */
const segOpts = (c) => RANGES.slice(0, +c.count).map(([id, l, i], k) => (c.counts ? [id, l, c.icons ? i : null, RANGE_COUNTS[k]] : c.icons ? [id, l, i] : [id, l]));
const SHIFTS = [['all', 'All shifts', 'list'], ['morning', 'Morning', 'sun'], ['evening', 'Evening', 'coffee'], ['night', 'Night', 'moon']];
const SHIFT_N = { all: 24, morning: 9, evening: 8, night: 7 };
const TASKS = ['Book the venue', 'Send the invites', 'Order snacks', 'Print name tags'];
const TEAMS = [['design', 'Design'], ['eng', 'Engineering'], ['support', 'Support']];
const TEAM_OF = ['design', 'eng', 'eng', 'support', 'design', 'support'];   // one per person in kit.people
const PROJECTS = ['Summer menu', 'Staff handbook', 'Holiday rota', 'Kitchen refit', 'Loyalty cards'];
const loadTone = (f) => (f > 0.9 ? 'bad' : f > 0.75 ? 'warn' : 'good');

/* ---------------- buttons ---------------- */
const actionBtns = (c, demo) => C.btn('Cancel', { variant: 'ghost', size: c.size, attrs: demo ? 'data-cancel' : '' })
  + C.btn(c.danger ? 'Delete' : 'Save', { variant: c.danger ? 'danger' : 'primary', size: c.size, icon: c.danger ? 'trash' : 'check' });
const ACTIONS_CSS = {
  end: '/* buttons sit at the right end of the row */\n.actions { display: flex; justify-content: flex-end; gap: 8px; }',
  start: '/* buttons sit at the left */\n.actions { display: flex; justify-content: flex-start; gap: 8px; }',
  fill: '/* two equal buttons that fill the row (nice on phones) */\n.actions { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }',
};

/* ---------------- forms ---------------- */
const sized = (html, size) => (size ? html.replace('class="gk-input"', 'class="gk-input gk-input--sm"') : html);
const STATE_HINT = { '': 'Click to change it.', readonly: 'You can select and copy it, but not change it.', disabled: 'Locked for now.' };
const SWATCHES = ['#0ea5e9', '#16a34a', '#f59e0b', '#e11d48'];
const brandVars = (v, soft) => `--gk-accent:${v};--gk-accent-2:color-mix(in srgb, ${v} 85%, black);${soft ? `--gk-accent-soft:color-mix(in srgb, ${v} 16%, var(--gk-card));--gk-accent-line:color-mix(in srgb, ${v} 40%, var(--gk-card));` : ''}`;
const MASTER_SUBS = ['New shifts', 'Swap requests', 'Reminders'];
const STRENGTH = [['Too short', 'bad'], ['Weak', 'bad'], ['Okay', 'warn'], ['Strong', 'good'], ['Very strong', 'good']];
const pwScore = (v, min) => (v.length >= min) + /\d/.test(v) + /[A-Z]/.test(v) + (v.length >= min + 4);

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
/* code field page data */
const OTP_RIGHT = { 4: '2468', 6: '135790' };
/** Pretend the phone pasted a code into the first box. */
const otpPaste = (stage, code) => {
  const b = stage.querySelector('.gk-otp__box'); if (!b) return;
  C.otpClear(stage.querySelector('.gk-otp'), { focus: false }); b.focus(); b.value = code;
  b.dispatchEvent(new InputEvent('input', { bubbles: true, inputType: 'insertFromPaste', data: code }));
};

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
/** An option object as a JS literal for the code tabs. */
const rcLit = (x) => `{ ${Object.entries(x).map(([k, v]) => `${k}: ${typeof v === 'string' ? q(v) : v}`).join(', ')} }`;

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

/* ---------------- like / bell / pay / speed dial pages ---------------- */
const LK_TONES = [['', 'Default'], ['accent', 'Accent'], ['teal', 'Teal'], ['violet', 'Violet']];
const LK_T = {
  th: { words: { like: 'ถูกใจ', star: 'ติดดาว', save: 'บันทึก', saved: 'บันทึกแล้ว', withCount: (l, n) => `${l} (${n} คน)` },
    wordsCode: "{ like: 'ถูกใจ', star: 'ติดดาว', save: 'บันทึก', saved: 'บันทึกแล้ว', withCount: (label, n) => `${label} (${n} คน)` }",
    on: { heart: 'ถูกใจแล้ว', star: 'ติดดาวแล้ว', bookmark: 'บันทึกแล้ว' }, off: { heart: 'เลิกถูกใจแล้ว', star: 'เอาดาวออกแล้ว', bookmark: 'เอาออกจากที่บันทึกแล้ว' }, failed: 'เซิร์ฟเวอร์ไม่ตอบ เลยย้อนกลับ' },
  en: { words: undefined, wordsCode: '',
    on: { heart: 'Liked', star: 'Starred', bookmark: 'Saved' }, off: { heart: 'Like removed', star: 'Star removed', bookmark: 'Removed from saved' }, failed: 'The server said no, so it went back' },
};
const BELL_T = {
  th: { title: 'การแจ้งเตือน', words: { on: 'เปิดอยู่', off: 'ปิดอยู่' }, wordsCode: "{ on: 'เปิดอยู่', off: 'ปิดอยู่' }",
    topics: [['bookings', 'การจองใหม่', true], ['returns', 'ใกล้ถึงเวลาคืนรถ', true], ['promo', 'โปรโมชัน', false]],
    on: (l) => `เปิดแจ้งเตือน “${l}” แล้ว`, off: (l) => `ปิดแจ้งเตือน “${l}” แล้ว`, failed: 'บันทึกไม่ได้ เลยย้อนกลับ' },
  en: { title: 'Notifications', words: undefined, wordsCode: '',
    topics: [['bookings', 'New bookings', true], ['returns', 'Returns due soon', true], ['promo', 'Offers', false]],
    on: (l) => `“${l}” turned on`, off: (l) => `“${l}” turned off`, failed: 'Could not save, so it went back' },
};
const PAY_T = {
  en: { label: 'Pay ฿700', item: 'Scooter 125 · 2 days', total: 'Total', words: undefined, wordsCode: '', paid: 'Paid ฿700', failed: 'The card was declined' },
  th: { label: 'ชำระ ฿700', item: 'สกู๊ตเตอร์ 125 · 2 วัน', total: 'ยอดรวม', paid: 'ชำระ ฿700 แล้ว', failed: 'บัตรถูกปฏิเสธ',
    words: { busy: 'กำลังชำระ', done: 'ชำระแล้ว', retry: 'ลองอีกครั้ง', sayBusy: 'กำลังชำระเงิน…', sayDone: 'ชำระเงินเรียบร้อย', sayFail: () => 'ชำระเงินไม่สำเร็จ ลองอีกครั้ง' },
    wordsCode: "{\n    busy: 'กำลังชำระ', done: 'ชำระแล้ว', retry: 'ลองอีกครั้ง',\n    sayBusy: 'กำลังชำระเงิน…', sayDone: 'ชำระเงินเรียบร้อย', sayFail: () => 'ชำระเงินไม่สำเร็จ ลองอีกครั้ง',\n  }" },
};
/** A pretend payment: resolves after `ms`, or throws when `ok` is false. */
const fakePay = (ok, ms = 1200) => new Promise((res, rej) => setTimeout(() => (ok ? res({ id: 'pay_1042' }) : rej(new Error('Card declined'))), ms));
const SD_ACTS = {
  en: [['booking', 'New booking', 'calendar'], ['bike', 'Add a bike', 'bike'], ['note', 'Note', 'edit'], ['photo', 'Photo', 'image'], ['message', 'Message', 'mail']],
  th: [['booking', 'จองใหม่', 'calendar'], ['bike', 'เพิ่มรถ', 'bike'], ['note', 'โน้ต', 'edit'], ['photo', 'รูปภาพ', 'image'], ['message', 'ข้อความ', 'mail']],
};
const SD_ROWS = [['1กข 2041', 'Scooter 125', 'Out now', 'good'], ['3กค 5520', 'Scooter 160', 'Booked', 'accent'], ['1กง 7731', 'Big scooter', 'Service', 'warn'], ['4กข 9014', 'Step-through', 'Free', 'plain']];
const lkPair = (c) => [
  { kind: c.kind, pressed: c.on, count: c.count ? 128 : null, size: c.size, iconOnly: c.icon },
  { kind: 'bookmark', size: c.size, iconOnly: c.icon },
];
const bellOpts = (c) => ({ label: c.label, on: c.on, iconOnly: c.icon, tone: c.tone === 'accent' ? '' : c.tone });
const sdActs = (c) => SD_ACTS[c.lang].slice(0, c.n).map(([id, label, ic]) => ({ id, label, icon: ic }));

/* ---------------- copy, inline edit, mentions, money & phone, chat, countdown, compare plans ---------------- */
const CP_TH = { copy: 'คัดลอก', copied: 'คัดลอกแล้ว', failed: 'คัดลอกไม่ได้', announce: 'คัดลอกไปที่คลิปบอร์ดแล้ว', label: 'คัดลอก' };
const CP_TH_LIT = "{ copy: 'คัดลอก', copied: 'คัดลอกแล้ว', failed: 'คัดลอกไม่ได้', announce: 'คัดลอกไปที่คลิปบอร์ดแล้ว' }";
const cpOpts = (c) => ({
  label: c.icon ? (c.lang === 'th' ? 'คัดลอกรหัสจอง' : 'Copy booking code') : undefined,
  iconOnly: c.icon, size: c.size, variant: c.variant,
});
const cpOptsCode = (c) => {
  const parts = Object.entries(cpOpts(c)).filter(([, v]) => v).map(([k, v]) => `${k}: ${lit(v)}`);
  if (c.lang === 'th') parts.push(`words: ${CP_TH_LIT}`);
  return parts.length ? `, { ${parts.join(', ')} }` : '';
};

const IE_SAY = { taken: 'That name is taken', empty: 'Give it a name' };
const ieWait = (ms) => new Promise((r) => setTimeout(r, ms));

const MN_TEAM = [
  { id: 'pim', name: 'Pim Wong', sub: 'Front desk', tone: 'indigo' }, { id: 'arthit', name: 'Arthit Boon', sub: 'Mechanic', tone: 'teal' },
  { id: 'mali', name: 'Mali Chan', sub: 'Bookings', tone: 'rose' }, { id: 'niran', name: 'Niran Sae', sub: 'Delivery', tone: 'amber' },
  { id: 'kanya', name: 'Kanya Ploy', sub: 'Marketing', tone: 'violet' }, { id: 'tawan', name: 'Tawan Lee', sub: 'Owner', tone: 'green' },
];

const PH_PATTERNS = { mobile: '###-###-####', land: '##-###-####', us: '(###) ###-####' };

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

/* ======================= Marketplace & ads, checklist, Gantt (0.35.0) ======================= */
/* ===================== (a) data constants — paste near the other page data in playground/pages/components.js ===================== */

/* inspection pins page data: two pictures drawn for the demo (an app passes a photo: image: '/photos/….jpg') */
const IP_SCOOTER = `<svg viewBox="0 0 400 250" role="img" aria-label="Scooter, left side">
  <ellipse cx="200" cy="232" rx="170" ry="7" fill="#14161c" opacity=".1"/>
  <rect x="64" y="196" width="66" height="10" rx="5" fill="#9aa1ad"/>
  <circle cx="96" cy="192" r="36" fill="#30343d"/><circle cx="96" cy="192" r="19" fill="#d5d9e0"/><circle cx="96" cy="192" r="6" fill="#6b7280"/>
  <circle cx="306" cy="192" r="36" fill="#30343d"/><circle cx="306" cy="192" r="19" fill="#d5d9e0"/><circle cx="306" cy="192" r="6" fill="#6b7280"/>
  <path d="M284 70 L306 192" stroke="#3b404c" stroke-width="8" stroke-linecap="round"/>
  <path d="M48 152 C50 118 80 104 120 102 L205 102 C222 102 232 112 232 128 L232 160 L150 160 C140 141 120 133 96 133 C74 133 58 142 52 160 Z" fill="#0f9f9a"/>
  <path d="M150 160 L262 160 L268 173 L146 173 Z" fill="#3b404c"/>
  <path d="M232 128 C240 100 262 80 280 62 L293 66 C289 100 282 135 268 173 L256 173 Z" fill="#0f9f9a"/>
  <path d="M276 162 C288 147 326 147 340 166" stroke="#0f9f9a" stroke-width="10" fill="none" stroke-linecap="round"/>
  <path d="M283 64 L277 36 M260 37 L298 32 M291 33 L300 15" stroke="#3b404c" stroke-width="6" stroke-linecap="round" fill="none"/>
  <circle cx="301" cy="12" r="6" fill="#3b404c"/>
  <ellipse cx="297" cy="58" rx="9" ry="7" fill="#f3c34a"/>
  <path d="M108 102 C110 88 128 83 150 83 L202 83 C215 83 221 91 221 102 Z" fill="#1d2027"/>
  <rect x="43" y="133" width="11" height="9" rx="3" fill="#e25577"/>
</svg>`;
const IP_CAMERA = `<svg viewBox="0 0 400 250" role="img" aria-label="Camera, front">
  <ellipse cx="200" cy="230" rx="150" ry="7" fill="#14161c" opacity=".1"/>
  <path d="M148 64 L168 40 H232 L252 64 Z" fill="#30343d"/>
  <rect x="84" y="46" width="42" height="20" rx="6" fill="#3b404c"/>
  <rect x="70" y="60" width="260" height="160" rx="24" fill="#30343d"/>
  <rect x="70" y="96" width="260" height="92" fill="#3b404c"/>
  <circle cx="104" cy="82" r="7" fill="#e25577"/>
  <rect x="282" y="72" width="32" height="16" rx="4" fill="#e6e8ec"/>
  <circle cx="200" cy="142" r="68" fill="#23262d"/>
  <circle cx="200" cy="142" r="52" fill="#14161c" stroke="#5b6170" stroke-width="4"/>
  <circle cx="200" cy="142" r="31" fill="#2b5c8a"/>
  <circle cx="187" cy="128" r="9" fill="#fff" opacity=".35"/>
</svg>`;
const IP_PICS = { scooter: IP_SCOOTER, camera: IP_CAMERA };
const IP_PHOTO = { scooter: "'/photos/scooter-left.jpg'", camera: "'/photos/camera-front.jpg'" };
const IP_ALT = { scooter: 'Scooter, left side', camera: 'Camera, front' };
const IP_START = {
  scooter: [{ id: 'p1', x: 22, y: 52, kind: 'scratch', note: 'Long scratch on the side panel' }, { id: 'p2', x: 74, y: 30, kind: 'dent', note: '' }],
  camera: [{ id: 'p1', x: 44, y: 40, kind: 'scratch', note: 'Hairline mark on the lens hood' }, { id: 'p2', x: 30, y: 24, kind: 'missing', note: 'Hot-shoe cover' }],
};
const IP_KINDS_TH = [
  { id: 'scratch', label: 'รอยขีดข่วน', color: 'var(--gk-hue-amber)' },
  { id: 'dent', label: 'รอยบุบ', color: 'var(--gk-hue-rose)' },
  { id: 'crack', label: 'รอยแตก', color: 'var(--gk-hue-violet)' },
  { id: 'missing', label: 'ชิ้นส่วนหาย', color: 'var(--gk-hue-sky)' },
];
const IP_TH = {
  label: 'รูปสำหรับตรวจสภาพ', hint: 'คลิกหรือแตะรูปเพื่อปักหมุด กด Enter เพื่อเพิ่มหมุดตรงกลาง ใช้ลูกศรเลื่อนหมุดที่เลือก กด Delete เพื่อลบ',
  mark: (n) => `จุดที่ ${n}`, marks: 'จุดที่พบ', empty: 'ยังไม่มีจุดที่พบ แตะรูปตรงที่เห็นรอยเสียหาย', emptyRead: 'ไม่มีจุดเสียหาย',
  kind: 'ประเภท', note: 'บันทึก', notePlaceholder: 'ลักษณะเป็นอย่างไร ขนาดประมาณเท่าไร',
  photo: 'เพิ่มรูป', photoChange: 'เปลี่ยนรูป', photoRemove: 'ลบรูป', photoFailed: 'เพิ่มรูปไม่สำเร็จ',
  remove: 'ลบ', done: 'เสร็จ', close: 'ปิด', earlier: 'จากการตรวจครั้งก่อน แก้ไขไม่ได้',
  stages: { pickup: 'ตอนรับ', return: 'ตอนคืน' },
  added: (n, k) => `เพิ่มจุดที่ ${n}: ${k}`, removed: (n) => `ลบจุดที่ ${n} แล้ว`, moved: (n) => `ย้ายจุดที่ ${n} แล้ว`, full: 'เพิ่มจุดไม่ได้อีกแล้ว',
};
const IP_TH_LIT = "{ mark: (n) => 'จุดที่ ' + n, marks: 'จุดที่พบ', note: 'บันทึก', photo: 'เพิ่มรูป', remove: 'ลบ', done: 'เสร็จ', stages: { pickup: 'ตอนรับ', return: 'ตอนคืน' } /* … */ }";
const IP_RETURN = [
  { id: 'p1', x: 22, y: 52, kind: 'scratch', note: 'Long scratch on the side panel', stage: 'pickup' },
  { id: 'p2', x: 74, y: 30, kind: 'dent', note: '', stage: 'pickup' },
  { id: 'r1', x: 50, y: 67, kind: 'crack', note: 'Floor board cracked', stage: 'return' },
];

/* price summary page data */
const PS_BIKES = { scooter: ['Scooter 125', 250], plus: ['Scooter 160', 320], big: ['Adventure 300', 900] };
const PS_EXTRAS = (th) => [
  { id: 'helmet', label: th ? 'หมวกกันน็อกใบที่สอง' : 'Second helmet', price: 40, per: 'unit', on: true },
  { id: 'ins', label: th ? 'ประกันเต็มรูปแบบ' : 'Full insurance', price: 150, per: 'once', on: false },
  { id: 'phone', label: th ? 'ที่จับมือถือ' : 'Phone holder', price: 20, per: 'unit', on: false },
];
const PS_DISCOUNTS = { none: null, pct: { type: 'percent', value: 10, label: 'Early bird' }, amt: { type: 'amount', value: 100, label: 'Member' } };
const PS_DISCOUNTS_TH = { none: null, pct: { type: 'percent', value: 10, label: 'จองล่วงหน้า' }, amt: { type: 'amount', value: 100, label: 'สมาชิก' } };
const PS_TH = {
  title: 'รายละเอียดราคา', unit: 'วัน', units: 'วัน', base: (r, n, u) => `${r} × ${n} ${u}`, perUnit: (p, u) => `${p} / ${u}`, once: 'ครั้งเดียว',
  extras: 'ของเสริม', discount: 'ส่วนลด', fee: 'ค่าบริการ', deposit: 'มัดจำ', refundable: 'ได้คืน', depositNote: 'จ่ายตอนนี้ ได้คืนหลังตรวจรถตอนคืน',
  total: 'รวม', save: (a) => `ประหยัด ${a}`, coupon: 'โค้ดส่วนลด', apply: 'ใช้โค้ด', couponBad: 'โค้ดนี้ใช้ไม่ได้', couponOk: (c) => `ใช้โค้ด ${c} แล้ว`, removeCoupon: 'เอาโค้ดออก',
};
const PS_TH_LIT = "{ title: 'รายละเอียดราคา', unit: 'วัน', units: 'วัน', fee: 'ค่าบริการ', deposit: 'มัดจำ', refundable: 'ได้คืน', total: 'รวม', save: (a) => 'ประหยัด ' + a /* … */ }";
const psTh = (c) => c.lang === 'th';
const psBaht = (n) => `฿${n.toLocaleString('en-US')}`;
const psCoupon = (code) => new Promise((ok) => setTimeout(() => ok(code.trim().toUpperCase() === 'GECKO10' ? { type: 'percent', value: 10 } : null), 350));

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

/* ===================== (a) data constants — paste near the other page data at the top of components.js ===================== */

/* rental marketplace demo (listing card, ad slot, feed, boost pages). Every picture is drawn here as an SVG
   data URI (a soft gradient, a sun, a hill and a big line icon), so the demos load no outside images.
   The ads are house ads for made-up brands. */
const MK_ART = {
  camera: '<path d="M4 8h3l1.6-2.4h6.8L17 8h3a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1z"/><circle cx="12" cy="13" r="3.6"/>',
  tent: '<path d="M2.5 20h19M12 4.5 3.8 20M12 4.5 20.2 20M9.2 20 12 14.5l2.8 5.5"/>',
  surf: '<path d="M19.5 4.5C15 4 6 10 4.5 19.5 14 18 20 9 19.5 4.5z"/><path d="M7.5 16.5 16.5 7.5"/>',
  kayak: '<path d="M2.5 14c4 2.5 15 2.5 19 0-4-2.5-15-2.5-19 0z"/><path d="M5 8.5l14 9M4 7.5l2 2M18 16.5l2 2"/>',
  drone: '<rect x="9" y="10" width="6" height="4" rx="1.5"/><path d="M9 11 6 8M15 11l3-3M9 13l-3 3M15 13l3 3M3.5 8h5M15.5 8h5M3.5 16h5M15.5 16h5"/>',
};
const MK_HUES = [['#ffb37a', '#e2557a'], ['#8fe3d0', '#2b8fd6'], ['#ffd36e', '#f08a24'], ['#b7e58a', '#2f9e57'], ['#c3b6ff', '#5b4cf0'], ['#a6dcff', '#0f9f9a']];
const mkPaths = (art) => MK_ART[art] || icon(art).replace(/^<svg[^>]*>|<\/svg>\s*$/g, '');
const mkUri = (svg) => `data:image/svg+xml,${encodeURIComponent(svg)}`;
/** A photo for the demo: art = an icon name (moto, bike) or camera / tent / surf / kayak / drone; v = which of its photos. */
const mkPhoto = (art, hue = 0, v = 0) => {
  const [a, b] = MK_HUES[(hue + v) % MK_HUES.length], sun = [[318, 70], [86, 74], [206, 58], [300, 92]][v % 4];
  return mkUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1" gradientTransform="rotate(${v * 35} .5 .5)"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs>`
    + `<rect width="400" height="300" fill="url(#g)"/><circle cx="${sun[0]}" cy="${sun[1]}" r="${34 + v * 4}" fill="#fff" fill-opacity=".3"/>`
    + `<path d="M0 ${236 - v * 6}Q110 ${196 + v * 10} 210 ${232 - v * 4}T400 ${220 + v * 6}V300H0z" fill="#fff" fill-opacity=".18"/>`
    + `<g transform="translate(${140 + [0, -26, 22, -8][v % 4]} ${84 + (v % 2) * 10}) scale(${5 - (v % 3) * 0.35})" fill="none" stroke="#fff" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round">${mkPaths(art)}</g></svg>`);
};
/** A banner creative with words on it (for the display ad sizes). */
const mkBanner = (w, h, brand, line, hue = 0, art = 'sparkle') => {
  const [a, b] = MK_HUES[hue % MK_HUES.length], tall = w / h < 2, s = Math.min(w, h) / 24 * (tall ? 0.38 : 0.62);
  const fs = Math.round(Math.min(tall ? w / 15 : h / 3.2, 34)), fs2 = Math.round(fs * 0.5);
  const tx = tall ? w / 2 : Math.round(h * 1.15), ty = tall ? Math.max(h * 0.6, h * 0.22 + 26 * s) : h / 2 - fs * 0.15, anchor = tall ? 'middle' : 'start';
  return mkUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs>`
    + `<rect width="${w}" height="${h}" fill="url(#g)"/><circle cx="${w * 0.88}" cy="${h * 0.15}" r="${Math.min(w, h) * 0.45}" fill="#fff" fill-opacity=".14"/>`
    + `<g transform="translate(${tall ? w / 2 - 12 * s : h * 0.22} ${tall ? h * 0.22 : h / 2 - 12 * s}) scale(${s})" fill="none" stroke="#fff" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${mkPaths(art)}</g>`
    + `<text x="${tx}" y="${ty}" text-anchor="${anchor}" font-family="system-ui,-apple-system,Segoe UI,sans-serif" font-weight="800" font-size="${fs}" fill="#fff">${esc(brand)}</text>`
    + `<text x="${tx}" y="${ty + fs2 * 1.6}" text-anchor="${anchor}" font-family="system-ui,-apple-system,Segoe UI,sans-serif" font-weight="600" font-size="${fs2}" fill="#fff" fill-opacity=".9">${esc(line)}</text></svg>`);
};
// [id, art, hue, en title, th title, en place, th place, price, rating, reviews, km, badges]
const MK_ROWS = [
  ['scoot-125', 'moto', 0, 'Automatic scooter 125cc', 'สกู๊ตเตอร์ออโต้ 125cc', 'Nimman, Chiang Mai', 'นิมมาน, เชียงใหม่', 250, 4.86, 128, 1.2, ['instant']],
  ['cam-mirror', 'camera', 4, 'Mirrorless camera + 2 lenses', 'กล้องมิเรอร์เลส + เลนส์ 2 ตัว', 'Ari, Bangkok', 'อารีย์, กรุงเทพฯ', 690, 4.93, 54, 3.4, []],
  ['tent-2p', 'tent', 3, 'Two-person tent with mats', 'เต็นท์ 2 คน พร้อมแผ่นรองนอน', 'Old City, Chiang Mai', 'เมืองเก่า, เชียงใหม่', 180, 4.7, 31, 0.8, ['instant']],
  ['surf-8', 'surf', 1, 'Soft-top surfboard 8 ft', 'กระดานโต้คลื่นซอฟต์ท็อป 8 ฟุต', 'Kata, Phuket', 'กะตะ, ภูเก็ต', 300, 4.9, 212, 0.4, []],
  ['adv-300', 'moto', 2, 'Adventure bike 300cc', 'รถแอดเวนเจอร์ 300cc', 'Pai, Mae Hong Son', 'ปาย, แม่ฮ่องสอน', 950, 4.81, 77, 5.6, ['instant']],
  ['kayak-2', 'kayak', 5, 'Kayak for two + paddles', 'เรือคายัค 2 ที่นั่ง + ไม้พาย', 'Ao Nang, Krabi', 'อ่าวนาง, กระบี่', 400, 4.6, 19, 2.1, []],
  ['drone-3b', 'drone', 4, 'Camera drone, three batteries', 'โดรนถ่ายภาพ แบต 3 ก้อน', 'Sukhumvit, Bangkok', 'สุขุมวิท, กรุงเทพฯ', 850, 4.75, 40, 6.3, []],
  ['bike-city', 'bike', 3, 'City bike with basket', 'จักรยานแม่บ้านมีตะกร้า', 'Santitham, Chiang Mai', 'สันติธรรม, เชียงใหม่', 90, 4.5, 63, 1.9, ['instant']],
  ['scoot-160', 'moto', 1, 'Big scooter 160cc', 'สกู๊ตเตอร์ใหญ่ 160cc', 'Patong, Phuket', 'ป่าตอง, ภูเก็ต', 420, 4.88, 96, 2.7, []],
  ['action-cam', 'camera', 0, 'Action camera with mounts', 'กล้องแอคชันพร้อมตัวยึด', 'Kata, Phuket', 'กะตะ, ภูเก็ต', 220, 0, 0, 1.0, ['instant']],
  ['camp-set', 'tent', 2, 'Camping kitchen set', 'ชุดครัวแคมป์ปิ้ง', 'Mae Rim, Chiang Mai', 'แม่ริม, เชียงใหม่', 150, 4.67, 22, 12.5, []],
  ['long-9', 'surf', 5, 'Longboard 9 ft 2 in', 'ลองบอร์ด 9 ฟุต 2 นิ้ว', 'Kalim, Phuket', 'กะหลิม, ภูเก็ต', 380, 4.95, 18, 3.3, []],
];
const MK_TH = {
  save: 'บันทึก', prev: 'รูปก่อนหน้า', next: 'รูปถัดไป', photos: 'รูปภาพ', photo: (i, n) => `รูป ${i} จาก ${n}`,
  promoted: 'โปรโมต', instant: 'จองได้ทันที', new: 'ใหม่', per: (u) => `/ ${u}`, units: { day: 'วัน', week: 'สัปดาห์', month: 'เดือน' },
  rated: (r, n) => `คะแนน ${r} จาก 5${n ? ` จาก ${n} รีวิว` : ''}`, reviews: (n) => `(${n})`, distance: (km) => `ห่าง ${km} กม.`,
};
const MK_TH_LIT = `{
    save: 'บันทึก', promoted: 'โปรโมต', instant: 'จองได้ทันที', new: 'ใหม่',
    per: (u) => \`/ \${u}\`, units: { day: 'วัน' },
    rated: (r, n) => \`คะแนน \${r} จาก 5\`, distance: (km) => \`ห่าง \${km} กม.\`,
  }`;
const mkBaht = (n) => `฿${Number(n).toLocaleString('en-US', { maximumFractionDigits: 0 })}`;
/** One listing as listingCard() options. photos: how many pictures it has. */
const mkItem = (row, lang = 'en', { photos = 4, page = 0 } = {}) => {
  const [id, art, hue, en, th, pen, pth, price, rating, reviews, km, badges] = row;
  return {
    id: page ? `${id}-${page}` : id, href: `/rent/${id}`, title: lang === 'th' ? th : en,
    photos: Array.from({ length: photos }, (_, v) => ({ src: mkPhoto(art, hue, v), alt: v ? '' : (lang === 'th' ? th : en) })),
    price, unit: 'day', rating: rating || undefined, reviews, location: lang === 'th' ? pth : pen, distance: km, badges,
    format: mkBaht, words: lang === 'th' ? MK_TH : undefined,
  };
};
const MK_BRANDS = [
  { brand: 'Tuktik eSIM', line: 'Data in Thailand from ฿99', art: 'globe', hue: 1, text: 'Land, scan the code, you are online. 15 GB for 8 days.', cta: 'Get the eSIM' },
  { brand: 'Ploen Helmets', line: 'Rent a helmet that fits', art: 'moto', hue: 2, text: 'Clean, checked helmets in three sizes, dropped at your door.', cta: 'See sizes' },
  { brand: 'Riverlight Guesthouse', line: 'Quiet rooms by the Ping river', art: 'home', hue: 4, text: 'Breakfast on the deck, bikes to borrow, 10 minutes to the Old City.', cta: 'Check dates' },
  { brand: 'Bamboo Bay Surf School', line: 'First wave or your money back', art: 'surf', hue: 5, text: 'Two-hour lessons for beginners every morning at Kata.', cta: 'Book a lesson' },
];
/** The n-th made-up ad as an adSlot creative (infeed: picture + words; display sizes: a banner picture). */
const mkAd = (n, size = 'infeed') => {
  const b = MK_BRANDS[n % MK_BRANDS.length], dims = { leaderboard: [728, 90], 'mobile-banner': [320, 100], rectangle: [300, 250], skyscraper: [300, 600], billboard: [970, 250] }[size];
  return size === 'infeed'
    ? { image: mkPhoto(b.art, b.hue, 1), alt: '', brand: b.brand, title: b.line, text: b.text, cta: b.cta, href: '#ad' }
    : { image: mkBanner(dims[0], dims[1], b.brand, b.line, b.hue, b.art), alt: `${b.brand}: ${b.line}`, href: '#ad' };
};
const mkWait = (ms) => new Promise((r) => setTimeout(r, ms));
const MK_PLANS = [
  { id: '3d', days: 3, price: 49, note: 'Top of search', reach: 2 },
  { id: '7d', days: 7, price: 99, note: 'Top of search + home', tag: 'Popular', reach: 3 },
  { id: '30d', days: 30, price: 299, note: 'All of that, all month', tag: 'Best value', reach: 4 },
];
const MK_PLANS_TH = [
  { id: '3d', days: 3, price: 49, note: 'ขึ้นบนสุดในผลค้นหา', reach: 2 },
  { id: '7d', days: 7, price: 99, note: 'ผลค้นหา + หน้าแรก', tag: 'ยอดนิยม', reach: 3 },
  { id: '30d', days: 30, price: 299, note: 'ครบทุกอย่าง ทั้งเดือน', tag: 'คุ้มที่สุด', reach: 4 },
];
const BO_TH = {
  plans: 'แพ็กเกจโปรโมต', days: (n) => `${n} วัน`, perDay: (p) => `${p} / วัน`, starts: 'เริ่ม', ends: 'สิ้นสุด', total: 'รวม',
  buy: (p) => `โปรโมตเลย ${p}`, pick: 'เลือกแพ็กเกจ', busy: 'กำลังชำระเงิน…', done: 'โปรโมตแล้ว', failed: 'ชำระเงินไม่สำเร็จ ลองอีกครั้ง',
  preview: 'ตัวอย่าง', reach: (n) => `≈ คนเห็นมากขึ้น ${n} เท่า`, now: 'ตอนนี้', boosted: 'โปรโมต',
};
const BO_TH_LIT = `{
    plans: 'แพ็กเกจโปรโมต', days: (n) => \`\${n} วัน\`, perDay: (p) => \`\${p} / วัน\`,
    starts: 'เริ่ม', ends: 'สิ้นสุด', total: 'รวม',
    buy: (p) => \`โปรโมตเลย \${p}\`, pick: 'เลือกแพ็กเกจ', busy: 'กำลังชำระเงิน…', done: 'โปรโมตแล้ว',
    failed: 'ชำระเงินไม่สำเร็จ ลองอีกครั้ง', preview: 'ตัวอย่าง', reach: (n) => \`≈ คนเห็นมากขึ้น \${n} เท่า\`,
  }`;
const FD_TH = { more: 'โหลดเพิ่ม', loading: 'กำลังโหลด', end: 'ดูครบทุกรายการแล้ว', error: 'โหลดไม่สำเร็จ', retry: 'ลองอีกครั้ง', loaded: (n) => `โหลดเพิ่ม ${n} รายการ`, empty: 'ยังไม่มีรายการ' };
const FD_TH_LIT = "{ more: 'โหลดเพิ่ม', end: 'ดูครบทุกรายการแล้ว', error: 'โหลดไม่สำเร็จ', retry: 'ลองอีกครั้ง', loaded: (n) => `โหลดเพิ่ม ${n} รายการ` }";
const boStart = (k) => { const d = new Date(); d.setHours(0, 0, 0, 0); if (k === 'tomorrow') d.setDate(d.getDate() + 1); if (k === 'monday') d.setDate(d.getDate() + (((8 - d.getDay()) % 7) || 7)); return d; };
const BO_START_CODE = { today: 'new Date()', tomorrow: "addDays(new Date(), 1)", monday: 'nextMonday()' };

/* listing page helpers */
const lsOpts = (c) => ({ ...mkItem(MK_ROWS[0], c.lang, { photos: c.photos }), promoted: c.promoted, badges: c.instant ? ['instant'] : [], rating: c.rating ? 4.86 : undefined, reviews: c.rating ? 128 : 0, layout: c.layout });
const LS_THB = typeof Intl !== 'undefined' ? new Intl.NumberFormat('th-TH', { style: 'currency', currency: 'THB' }) : null;
const lsFmt = (c) => (c.fmt === 'intl' && LS_THB ? (n) => LS_THB.format(n) : mkBaht);
/* ad slot page helpers: a small event log beside the slot, and a hand-made HTML creative */
const adLog = (stage) => {
  const ol = stage.querySelector('.cp-ad-log'), t0 = performance.now();
  return (text, tone = '') => {
    if (!ol) return;
    ol.insertAdjacentHTML('afterbegin', `<li class="${tone ? `cp-ad-log--${tone}` : ''}"><span>${((performance.now() - t0) / 1000).toFixed(1)} s</span>${esc(text)}</li>`);
    M.g.from(ol.firstElementChild, { opacity: 0, y: -6, duration: M.D(0.3), ease: 'power2.out', clearProps: 'all' });
    while (ol.children.length > 6) ol.lastElementChild.remove();
  };
};
const adHouseHTML = () => `<a href="#ad" class="cp-ad-promo"><span class="cp-ad-promo__art">${icon('moto')}</span><small>Ploen Helmets</small><b>Rent a helmet that fits</b><span>Clean, checked helmets in three sizes, dropped at your door.</span><em>See sizes →</em></a>`;

/* ======== (a) data constants: paste above `export default {` in playground/pages/components.js ======== */

/* ---------------- Marketplace & ads: shared demo bits ---------------- */
/** 'YYYY-MM-DD' k days from today, so the demos always look current. */
const mkDay = (k) => { const d = new Date(); d.setDate(d.getDate() + k); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };

/* ad booking page data */
const ADB_SPOTS = {
  en: [
    { id: 'top', label: 'Header banner', price: 1200, size: '728 × 90', area: 'top' },
    { id: 'side', label: 'Side box', price: 650, size: '300 × 250', area: 'side' },
    { id: 'feed', label: 'Between listings', price: 900, size: 'Card', area: 'feed' },
    { id: 'foot', label: 'Footer strip', price: 300, size: '970 × 90', area: 'bottom' },
  ],
  th: [
    { id: 'top', label: 'แบนเนอร์บนสุด', price: 1200, size: '728 × 90', area: 'top' },
    { id: 'side', label: 'กล่องด้านข้าง', price: 650, size: '300 × 250', area: 'side' },
    { id: 'feed', label: 'แทรกในรายการ', price: 900, size: 'การ์ด', area: 'feed' },
    { id: 'foot', label: 'แถบล่าง', price: 300, size: '970 × 90', area: 'bottom' },
  ],
};
// days from today that are sold out (full) or have one ad left (few)
const ADB_SOLD = { top: { full: [3, 4, 5, 12, 13], few: [8, 9] }, side: { full: [1, 2, 9, 10], few: [5, 6] }, feed: { full: [3, 6], few: [2, 7, 8, 14] }, foot: { full: [20], few: [] } };
const adbBooked = (id, cap) => {
  const s = ADB_SOLD[id] || { full: [], few: [] }, out = {};
  s.full.forEach((k) => { out[mkDay(k)] = cap; });
  if (cap > 1) s.few.forEach((k) => { out[mkDay(k)] = cap - 1; });
  return out;
};
const ADB_TH = {
  label: 'จองพื้นที่โฆษณา', map: 'ตำแหน่งที่แสดง', dates: 'ช่วงวันที่ลงโฆษณา', perDay: '/ วัน', prev: 'เดือนก่อน', next: 'เดือนถัดไป', today: 'วันนี้',
  left: (n) => `เหลือ ${n}`, soldOut: 'เต็มแล้ว', past: 'จองไม่ได้', count: (n) => `${n} วัน`, times: (p, d) => `${p} × ${d}`, total: 'รวม',
  pickPlace: 'เลือกตำแหน่งบนหน้า', pickStart: 'เลือกวันแรก', pickEnd: 'เลือกวันสุดท้าย', short: (d) => `อย่างน้อย ${d}`, long: (d) => `ไม่เกิน ${d}`,
  blocked: 'มีวันที่เต็มอยู่ในช่วงนี้', cleared: 'วันที่เลือกไว้ไม่ว่างสำหรับตำแหน่งนี้ เลือกใหม่ได้เลย', loading: 'กำลังเช็กวันว่าง…',
  book: 'จองเลย', booking: 'กำลังจอง…', booked: 'จองแล้ว', failed: 'จองไม่สำเร็จ ลองอีกครั้ง',
};
const ADB_TH_LIT = "{ book: 'จองเลย', total: 'รวม', perDay: '/ วัน', left: (n) => `เหลือ ${n}`, soldOut: 'เต็มแล้ว', count: (n) => `${n} วัน`, … }";
const adbSpotsCode = (lang, ids) => ADB_SPOTS[lang].filter((p) => !ids || ids.includes(p.id))
  .map((p) => `    { id: ${q(p.id)}, label: ${q(p.label)}, price: ${p.price}, size: ${q(p.size)}, area: ${q(p.area)} },`).join('\n');

/* review summary page data */
const RVS_SETS = {
  bike: { counts: { 5: 96, 4: 22, 3: 6, 2: 2, 1: 2 }, aspects: [['Cleanliness', 'ความสะอาด', 4.8], ['Bike condition', 'สภาพรถ', 4.6], ['Communication', 'การติดต่อ', 4.9], ['Value', 'ความคุ้มค่า', 4.4]] },
  camera: { counts: { 5: 31, 4: 14, 3: 5, 2: 1, 1: 1 }, aspects: [['Cleanliness', 'ความสะอาด', 4.7], ['As described', 'ตรงตามรูป', 4.5], ['Communication', 'การติดต่อ', 4.8], ['Value', 'ความคุ้มค่า', 4.6]] },
  fresh: { counts: { 5: 2, 4: 1, 3: 0, 2: 0, 1: 0 }, aspects: [['Cleanliness', 'ความสะอาด', 5], ['As described', 'ตรงตามรูป', 4.7], ['Communication', 'การติดต่อ', 5], ['Value', 'ความคุ้มค่า', 4.7]] },
};
const RVS_REVIEWS = [
  [5, 'Anna K.', 'Clean scooter, full tank, helmet that fits. Pick-up took two minutes.', 'รถสะอาด น้ำมันเต็มถัง หมวกพอดี รับรถไม่ถึงสองนาที'],
  [5, 'Somchai', 'Brought the bike to our hotel in Nimman. Very easy.', 'เอารถมาส่งถึงโรงแรมแถวนิมมาน สะดวกมาก'],
  [4, 'Mark T.', 'Good bike, a small scratch that was already noted. Fair price.', 'รถดี มีรอยเล็กน้อยที่แจ้งไว้แล้ว ราคาโอเค'],
  [4, 'Ploy', 'Friendly owner, answered on LINE within minutes.', 'เจ้าของใจดี ตอบไลน์ไวมาก'],
  [3, 'Ken', 'Fine for the city, brakes a bit soft on the mountain road.', 'ขับในเมืองดี แต่เบรกค่อนข้างอ่อนตอนขึ้นดอย'],
  [2, 'Lee W.', 'Waited 30 minutes at pick-up.', 'รอรับรถ 30 นาที'],
  [1, 'Max B.', 'Battery died on day two.', 'แบตหมดวันที่สอง'],
];
const RVS_TH = {
  label: 'สรุปรีวิว', reviews: (n, t) => `${t} รีวิว`, outOf: (a) => `${a} จาก 5 ดาว`, filterBy: 'ดูรีวิวตามดาว',
  bar: (s, t, p) => `${s} ดาว: ${t} รีวิว (${p}%)`, showing: (s) => `แสดงรีวิว ${s} ดาว`, all: 'แสดงรีวิวทั้งหมด', aspects: 'คะแนนย่อย', aspect: (l, s) => `${l}: ${s} จาก 5`,
};
const RVS_TH_LIT = "{ reviews: (n, t) => `${t} รีวิว`, outOf: (a) => `${a} จาก 5 ดาว`, showing: (s) => `แสดงรีวิว ${s} ดาว`, all: 'แสดงรีวิวทั้งหมด', … }";
const rvsAspects = (set, lang) => RVS_SETS[set].aspects.map(([en, th, score]) => ({ label: lang === 'th' ? th : en, score }));
const rvsList = (box, stars, lang) => {
  const list = RVS_REVIEWS.filter(([s]) => stars == null || s === stars);
  box.innerHTML = list.map(([s, who, en, th]) => `<div class="cp-rvs-item"><b>${'★'.repeat(s)}<span>${'★'.repeat(5 - s)}</span></b><p>${esc(lang === 'th' ? th : en)}</p><small>${esc(who)}</small></div>`).join('')
    || `<p class="cp-rvs-none">${lang === 'th' ? 'ยังไม่มีรีวิวระดับนี้' : 'No reviews with that score yet.'}</p>`;
  if (!M.RM()) M.gsap.fromTo(box.children, { y: 8, opacity: 0 }, { y: 0, opacity: 1, duration: 0.3, stagger: 0.04, ease: 'power2.out', clearProps: 'transform,opacity' });
};

/* share button page data */
const SHR_TARGETS = { all: ['line', 'facebook', 'x', 'email', 'copy'], th: ['line', 'facebook', 'copy'], copy: ['copy'] };
const SHR_TH = { share: 'แชร์', title: 'แชร์ให้เพื่อน', email: 'อีเมล', copy: 'คัดลอกลิงก์', copied: 'คัดลอกแล้ว', failed: 'คัดลอกไม่ได้', announce: 'คัดลอกลิงก์แล้ว' };
const SHR_TH_LIT = "{ share: 'แชร์', title: 'แชร์ให้เพื่อน', email: 'อีเมล', copy: 'คัดลอกลิงก์', copied: 'คัดลอกแล้ว' }";
const SHR_NATIVE = { mobile: 'mobile', always: true, never: false };
const SHR_SMS = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="6.5" y="3" width="11" height="18" rx="2.5"/><path d="M10.5 17.5h3"/></svg>';

/* filter bar page data: 48 made-up listings, so the count is real */
const FBR_NAMES = { bike: ['Honda Click 125', 'Yamaha NMAX 155', 'Honda PCX 160', 'Vespa Sprint 150', 'Honda Wave 110', 'Yamaha Fino 125'], camera: ['Sony A7 III', 'Fujifilm X-T4', 'Canon R6', 'GoPro Hero 12', 'DJI Mini 4 drone'], camp: ['Tent for 4', 'Hammock set', 'Camp stove kit', 'Sleeping bag', 'Cooler box 40 L'] };
const FBR_CITIES = [['chiang-mai', 'Chiang Mai', 'เชียงใหม่'], ['chiang-rai', 'Chiang Rai', 'เชียงราย'], ['pai', 'Pai', 'ปาย'], ['phuket', 'Phuket', 'ภูเก็ต'], ['krabi', 'Krabi', 'กระบี่'], ['samui', 'Koh Samui', 'เกาะสมุย'], ['bangkok', 'Bangkok', 'กรุงเทพฯ'], ['hua-hin', 'Hua Hin', 'หัวหิน']];
const FBR_ITEMS = Array.from({ length: 48 }, (_, i) => {
  const type = ['bike', 'camera', 'camp'][i % 3], names = FBR_NAMES[type];
  const price = { bike: 150, camera: 350, camp: 80 }[type] + ((i * 37) % 9) * { bike: 50, camera: 120, camp: 40 }[type];
  return { i, type, name: names[i % names.length], city: FBR_CITIES[(i * 5) % 8][0], price, deliver: i % 4 === 0, instant: i % 3 !== 1, busy: i % 5 === 0 };
});
const fbrMatch = (v, it) => (!v.type?.length || v.type.includes(it.type)) && (!v.price || (it.price >= v.price[0] && it.price <= v.price[1]))
  && (!v.city || it.city === v.city) && (!v.deliver || it.deliver) && (!v.instant || it.instant) && (!v.when || !it.busy || v.when.start > mkDay(7));
const FBR_T = {
  en: { type: 'Category', types: [['bike', 'Motorbikes'], ['camera', 'Cameras'], ['camp', 'Camping gear']], price: 'Price', city: 'Location', place: 'Search a place', when: 'Dates', deliver: 'Free delivery', deliverHint: 'They bring it to your hotel', instant: 'Instant book', listings: (n) => `${n} listings`, day: '/ day', none: 'Nothing matches. Remove a filter.' },
  th: { type: 'หมวด', types: [['bike', 'มอเตอร์ไซค์'], ['camera', 'กล้อง'], ['camp', 'อุปกรณ์แคมป์']], price: 'ราคา', city: 'สถานที่', place: 'ค้นหาสถานที่', when: 'วันที่', deliver: 'ส่งฟรี', deliverHint: 'ส่งถึงโรงแรม', instant: 'จองได้ทันที', listings: (n) => `${n} รายการ`, day: '/ วัน', none: 'ไม่พบรายการ ลองเอาตัวกรองออก' },
};
const FBR_TH = {
  label: 'ตัวกรอง', filters: 'ตัวกรอง', more: 'เพิ่มเติม', moreTitle: 'ตัวกรองเพิ่มเติม', clear: 'ล้าง', clearAll: 'ล้างทั้งหมด', apply: 'ดูผลลัพธ์',
  show: (n, t) => `ดู ${t} รายการ`, results: (n, t) => `${t} รายการ`, remove: (t) => `เอา ${t} ออก`, search: 'ค้นหา', noMatch: 'ไม่พบ', on: (n) => `เลือกไว้ ${n}`,
};
const FBR_TH_LIT = "{ filters: 'ตัวกรอง', more: 'เพิ่มเติม', clearAll: 'ล้างทั้งหมด', show: (n, t) => `ดู ${t} รายการ`, results: (n, t) => `${t} รายการ`, … }";
const fbrFilters = (lang, multi = true) => {
  const T = FBR_T[lang];
  return [
    { id: 'type', type: 'options', label: T.type, multi, options: T.types.map(([value, label]) => ({ value, label, count: FBR_ITEMS.filter((x) => x.type === value).length })) },
    { id: 'price', type: 'range', label: T.price, min: 0, max: 1500, step: 50, format: mkBaht, histogram: Array.from({ length: 15 }, (_, k) => FBR_ITEMS.filter((x) => x.price >= k * 100 && x.price < k * 100 + 100).length) },
    { id: 'city', type: 'search', label: T.city, placeholder: T.place, options: FBR_CITIES.map(([value, en, th]) => ({ value, label: lang === 'th' ? th : en, sub: T.listings(FBR_ITEMS.filter((x) => x.city === value).length) })) },
    { id: 'when', type: 'dates', label: T.when, min: mkDay(0), locale: lang === 'th' ? 'th-TH' : 'en-GB' },
    { id: 'deliver', type: 'toggle', label: T.deliver, hint: T.deliverHint },
    { id: 'instant', type: 'toggle', label: T.instant },
  ];
};
const fbrGrid = (box, v, lang) => {
  if (!box) return;
  const T = FBR_T[lang], hits = FBR_ITEMS.filter((it) => fbrMatch(v, it)).slice(0, 6);
  const ic = { bike: 'moto', camera: 'image', camp: 'home' };
  box.innerHTML = hits.map((it) => `<div class="cp-fbr-item"><span class="cp-fbr-ico">${icon(ic[it.type])}</span><span><b>${esc(it.name)}</b><small>${esc(FBR_CITIES.find((c) => c[0] === it.city)[lang === 'th' ? 2 : 1])} · ${mkBaht(it.price)} ${T.day}</small></span></div>`).join('')
    || `<p class="cp-fbr-none">${esc(T.none)}</p>`;
  if (!M.RM()) M.gsap.fromTo(box.children, { y: 8, opacity: 0 }, { y: 0, opacity: 1, duration: 0.3, stagger: 0.03, ease: 'power2.out', clearProps: 'transform,opacity' });
};

/* ================= Marketplace & ads (group d): photo order · ad stats · seller badge · report listing =================
   (a) data constants — paste above `export default {` in playground/pages/components.js */

/* --- demo pictures: small inline SVG scenes, no outside images --- */
const PHO_SCENES = {
  bike: (a, b) => `<rect width="400" height="300" fill="url(#s)"/><circle cx="320" cy="70" r="26" fill="#fff" opacity=".55"/><rect y="226" width="400" height="74" fill="${b}" opacity=".35"/><g fill="none" stroke="#1d2233" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"><circle cx="122" cy="214" r="34"/><circle cx="284" cy="214" r="34"/><path d="M122 214l46-6h60l38-62M228 146h34M168 208c4-30 20-48 52-50"/></g><path d="M152 176h84c10 0 16 8 12 18l-8 14h-96z" fill="#1d2233"/><rect x="158" y="150" width="58" height="18" rx="9" fill="#1d2233"/>`,
  camera: (a, b) => `<rect width="400" height="300" fill="url(#s)"/><rect x="92" y="96" width="216" height="140" rx="22" fill="#1d2233"/><rect x="132" y="76" width="70" height="30" rx="8" fill="#1d2233"/><circle cx="200" cy="168" r="50" fill="${b}"/><circle cx="200" cy="168" r="34" fill="#1d2233"/><circle cx="188" cy="156" r="9" fill="#fff" opacity=".6"/><circle cx="272" cy="118" r="8" fill="${a}"/>`,
  tent: (a, b) => `<rect width="400" height="300" fill="url(#s)"/><circle cx="96" cy="70" r="22" fill="#fff" opacity=".6"/><path d="M0 230l90-70 70 50 80-90 160 110v80H0z" fill="${b}" opacity=".45"/><path d="M110 250l90-130 90 130z" fill="#1d2233"/><path d="M200 120l-22 130h44z" fill="${a}"/><rect y="250" width="400" height="50" fill="#1d2233" opacity=".25"/>`,
  hills: (a, b) => `<rect width="400" height="300" fill="url(#s)"/><circle cx="290" cy="96" r="34" fill="#fff" opacity=".65"/><path d="M0 220l80-70 60 40 90-90 90 80 80-40v160H0z" fill="${b}" opacity=".55"/><path d="M0 250l110-60 90 40 80-30 120 50v50H0z" fill="#1d2233" opacity=".55"/>`,
  beach: (a, b) => `<rect width="400" height="300" fill="url(#s)"/><circle cx="200" cy="170" r="46" fill="#fff" opacity=".7"/><rect y="170" width="400" height="60" fill="${b}" opacity=".6"/><path d="M0 230c60-14 120-14 200 0s140 14 200 0v70H0z" fill="#f2d9a6"/><path d="M60 236c6-40 0-70-14-96M46 140c-20-4-34 6-40 18M46 140c18-10 34-6 44 6" fill="none" stroke="#1d2233" stroke-width="6" stroke-linecap="round"/>`,
  city: (a, b) => `<rect width="400" height="300" fill="url(#s)"/><g fill="#1d2233"><rect x="30" y="150" width="50" height="150"/><rect x="90" y="110" width="40" height="190"/><rect x="140" y="170" width="60" height="130"/><path d="M220 300V120l20-40 20 40v180z"/><rect x="280" y="140" width="44" height="160"/><rect x="332" y="180" width="50" height="120"/></g><g fill="${a}" opacity=".7"><rect x="40" y="166" width="8" height="8"/><rect x="60" y="190" width="8" height="8"/><rect x="100" y="130" width="8" height="8"/><rect x="290" y="160" width="8" height="8"/><rect x="300" y="200" width="8" height="8"/></g>`,
};
/** A small picture as a data URI: phoArt('bike', '#ffb37a', '#7a5cff') */
const phoSvg = (kind, a, b) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300"><defs><linearGradient id="s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs>${PHO_SCENES[kind](a, b)}</svg>`;
const phoArt = (kind, a, b) => `data:image/svg+xml,${encodeURIComponent(phoSvg(kind, a, b))}`;
const PHO_LISTING = [
  { id: 'p1', name: 'click-front.jpg', url: phoArt('bike', '#ffcf9e', '#ff8a7a') },
  { id: 'p2', name: 'nimman-road.jpg', url: phoArt('city', '#9ec9ff', '#6c7bff') },
  { id: 'p3', name: 'doi-suthep.jpg', url: phoArt('hills', '#ffe3a3', '#4fb39a') },
  { id: 'p4', name: 'helmet-and-lock.jpg', url: phoArt('camera', '#d7d2ff', '#8a7bff') },
  { id: 'p5', name: 'mae-rim-camp.jpg', url: phoArt('tent', '#bfe8ff', '#5aa0d8') },
];
const PHO_NEW = [['beach', '#ffd6a8', '#3fb4c9', 'patong-sunset.jpg'], ['camera', '#ffe0ef', '#e2558e', 'fuji-xt4.jpg'], ['tent', '#e6f7d7', '#6cbf6a', 'camp-khao-yai.jpg'], ['bike', '#e3e7ff', '#5b6cff', 'pcx-side.jpg'], ['hills', '#fff1c7', '#d98b4a', 'pai-canyon.jpg']];
let phoNext = 0;
/** A new picture as a File, as if it came from the phone's gallery. */
const phoFile = () => { const [k, a, b, name] = PHO_NEW[phoNext++ % PHO_NEW.length]; return new File([phoSvg(k, a, b)], name, { type: 'image/svg+xml' }); };
/** The same kind of picture as a real PNG file (drawn on a canvas), for the accept: JPEG + PNG demo. */
const phoPng = () => new Promise((res) => {
  const [k, a, b, name] = PHO_NEW[phoNext++ % PHO_NEW.length];
  const img = new Image();
  img.onload = () => { const cv = document.createElement('canvas'); cv.width = 400; cv.height = 300; cv.getContext('2d').drawImage(img, 0, 0, 400, 300); cv.toBlob((bl) => res(new File([bl], name.replace('.jpg', '.png'), { type: 'image/png' })), 'image/png'); };
  img.src = phoArt(k, a, b);
});
/** A pretend upload: the bar fills over ~1.5 s; with flaky on, every second new photo fails once. */
const phoTries = new WeakMap();
let phoSeen = 0;
const phoUpload = (flaky) => (file, onProgress, { signal } = {}) => new Promise((res, rej) => {
  if (!phoTries.has(file)) phoTries.set(file, { n: 0, k: phoSeen++ });
  const t0 = phoTries.get(file); t0.n++;
  const fail = flaky && t0.n === 1 && t0.k % 2 === 1;
  let p = 0;
  const t = setInterval(() => {
    if (signal?.aborted) { clearInterval(t); rej(new Error('aborted')); return; }
    p = Math.min(1, p + 0.08 + Math.random() * 0.1); onProgress(p);
    if (fail && p > 0.55) { clearInterval(t); rej(new Error('Network')); return; }
    if (p >= 1) { clearInterval(t); res(URL.createObjectURL(file)); }
  }, 120);
});
const PHO_TH = {
  label: 'รูปภาพ', add: 'เพิ่มรูป', empty: 'เพิ่มรูปของคุณ รูปแรกจะเป็นรูปปก', drop: 'วางรูปที่นี่เพื่อเพิ่ม',
  hint: (o) => [o.maxSize ? `ไม่เกิน ${o.maxSize} MB ต่อรูป` : '', o.max ? `สูงสุด ${o.max} รูป` : ''].filter(Boolean).join(' · '),
  cover: 'รูปปก', makeCover: 'ตั้งเป็นรูปปก', remove: 'ลบ', removed: 'ลบรูปแล้ว', undo: 'เลิกทำ', retry: 'ลองใหม่', failed: 'อัปโหลดไม่สำเร็จ',
  uploading: (p) => `กำลังอัปโหลด ${p}%`, uploaded: (n) => `อัปโหลด ${n} แล้ว`, added: (n) => `เพิ่ม ${n} รูปแล้ว`,
  tooBig: (n, mb) => `“${n}” ใหญ่เกิน ${mb} MB ลองรูปที่เล็กลง`, wrongType: (n) => `“${n}” ไม่ใช่ไฟล์รูปที่ใช้ได้`, tooMany: (m) => `เพิ่มได้สูงสุด ${m} รูป`,
  nowCover: (n) => `${n} เป็นรูปปกแล้ว`, moved: (n, i, t) => `${n}: ลำดับ ${i} จาก ${t}`, photo: (n, i, t) => `${n}, ลำดับ ${i} จาก ${t}`,
  keys: 'ปุ่มลูกศรเพื่อเลือก Alt + ลูกศร หรือ Enter เพื่อย้าย Delete เพื่อลบ',
};
const PHO_TH_LIT = "{ add: 'เพิ่มรูป', cover: 'รูปปก', makeCover: 'ตั้งเป็นรูปปก', removed: 'ลบรูปแล้ว', undo: 'เลิกทำ', /* … */ }";
const phoNames = (list) => list.map((p, i) => `<li${i === 0 ? ' class="cp-pho-cover"' : ''}>${esc(p.name)}</li>`).join('');

/* --- ad stats: numbers made up from a seed, dates around today so the demo always looks current --- */
const adsIso = (k) => { const d = new Date(); d.setDate(d.getDate() + k); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
const adsRand = (seed) => () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
/** len-day campaign, today is about two thirds through; one row per day so far. */
const adsData = (len, seed = 7, lift = 1) => {
  const r = adsRand(seed), day = Math.max(2, Math.round(len * 0.65)), start = -(day - 1);
  const daily = Array.from({ length: day }, (_, i) => {
    const imp = Math.round((520 + i * 38 + r() * 260) * lift);
    return { date: adsIso(start + i), impressions: imp, clicks: Math.round(imp * (0.028 + r() * 0.022)), spend: Math.round(imp * 0.09) };
  });
  const prevImp = Math.round(daily.reduce((a, x) => a + x.impressions, 0) * 0.86);
  return { daily, start: adsIso(start), end: adsIso(start + len - 1), previous: { impressions: prevImp, clicks: Math.round(prevImp * 0.031), spend: Math.round(prevImp * 0.1) } };
};
const ADS_BAHT = (n) => `฿${(+n).toLocaleString('en-US', { maximumFractionDigits: n < 10 ? 2 : 0 })}`;
const ADS_TH = {
  title: 'ผลโฆษณา', impressions: 'การแสดงผล', clicks: 'คลิก', ctr: 'อัตราคลิก', spend: 'ใช้ไป', cpc: 'ต่อคลิก', vs: 'เทียบช่วงก่อน', up: 'เพิ่มขึ้น', down: 'ลดลง', same: 'เท่าเดิม',
  status: { running: 'กำลังแสดง', paused: 'หยุดชั่วคราว', ended: 'จบแล้ว', scheduled: 'ตั้งเวลาไว้' },
  day: (d, n) => `วันที่ ${d} จาก ${n}`, left: (n) => (n <= 0 ? 'วันสุดท้าย' : `เหลืออีก ${n} วัน`), startsIn: (n) => `เริ่มในอีก ${n} วัน`, ran: (n) => `แสดงไป ${n} วัน`,
  progress: 'ความคืบหน้าแคมเปญ', actions: { pause: 'หยุดชั่วคราว', resume: 'แสดงต่อ', extend: 'ขยายเวลา' },
  chart: 'การแสดงผลและคลิกรายวัน', keys: 'ใช้ปุ่มลูกศรซ้ายขวาเพื่ออ่านแต่ละวัน',
  point: (d, i, c, r) => `${d}: แสดงผล ${i} ครั้ง คลิก ${c} ครั้ง อัตราคลิก ${r}`, summary: (n, i, c) => `${n} วัน แสดงผลรวม ${i} ครั้ง คลิก ${c} ครั้ง`,
};
const ADS_TH_DATE = (d) => d.toLocaleDateString('th-TH', { day: 'numeric', month: 'short' });
const ADS_TH_LIT = "{ title: 'ผลโฆษณา', impressions: 'การแสดงผล', clicks: 'คลิก', status: { running: 'กำลังแสดง' }, /* … */ }";

/* --- seller badge --- */
const SLR_PHOTO = `data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 80"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffd3a8"/><stop offset="1" stop-color="#ff8f87"/></linearGradient></defs><rect width="80" height="80" fill="url(#g)"/><circle cx="40" cy="32" r="14" fill="#5a3a2e"/><path d="M14 80c2-18 13-28 26-28s24 10 26 28z" fill="#2f3a66"/><circle cx="40" cy="34" r="11" fill="#f3c39b"/></svg>')}`;
const SLR_ME = { name: 'Somchai P.', initials: 'SP', tone: 'teal', location: 'Chiang Mai', rating: 4.9, reviews: 128, rentals: 312, since: 2021 };
const SLR_REPLY = [['30', 'Within an hour'], ['150', 'A few hours'], ['600', 'Within a day'], ['3000', 'A few days']];
const SLR_TH = {
  verified: 'ยืนยันตัวตนแล้ว', verifiedHint: 'ตรวจบัตรประชาชนและเบอร์โทรแล้ว', levels: { top: 'ผู้ให้เช่ายอดนิยม' }, rating: 'คะแนน',
  reviews: 'รีวิว', rentals: 'ครั้งที่ให้เช่า', since: (y) => `สมาชิกตั้งแต่ปี ${y + 543}`,
  reply: (m) => (m <= 60 ? 'ตอบกลับภายใน 1 ชั่วโมง' : m <= 180 ? 'ตอบกลับภายในไม่กี่ชั่วโมง' : m <= 1440 ? 'ตอบกลับภายใน 1 วัน' : 'ตอบกลับภายในไม่กี่วัน'),
  contact: 'ติดต่อ', follow: 'ติดตาม', following: 'กำลังติดตาม', ratingOf: (r) => `คะแนน ${r} จาก 5`,
};
const SLR_TH_LIT = "{ verified: 'ยืนยันตัวตนแล้ว', levels: { top: 'ผู้ให้เช่ายอดนิยม' }, rentals: 'ครั้งที่ให้เช่า', contact: 'ติดต่อ', /* … */ }";
const slrOpts = (c, layout) => ({
  ...SLR_ME, layout, name: c.lang === 'th' ? 'สมชาย พ.' : SLR_ME.name, location: c.lang === 'th' ? 'เชียงใหม่' : SLR_ME.location,
  photo: c.pic === 'photo' ? SLR_PHOTO : '', verified: c.verified, level: c.level ? 'top' : '', reply: c.reply != null ? +c.reply : 45,
  actions: c.acts === 'none' ? [] : c.acts === 'contact' ? ['contact'] : undefined, words: c.lang === 'th' ? SLR_TH : undefined,
});
/** The options as code lines (only the ones that are set). */
const slrLines = (c, layout) => {
  const th = c.lang === 'th', card = layout === 'card';
  return [
    `name: ${q(th ? 'สมชาย พ.' : SLR_ME.name)}`,
    c.pic === 'photo' ? "photo: '/img/somchai.jpg'" : "initials: 'SP', tone: 'teal'",
    c.verified ? 'verified: true' : '', c.level ? "level: 'top'                 // “Top lender”" : '',
    card ? `location: ${q(th ? 'เชียงใหม่' : 'Chiang Mai')}` : '',
    'rating: 4.9, reviews: 128, rentals: 312',
    `reply: ${c.reply != null ? +c.reply : 30}                    // minutes`,
    card ? 'since: 2021' : '', card ? "layout: 'card'" : '',
    c.acts === 'none' ? 'actions: []' : c.acts === 'contact' ? "actions: ['contact']" : '',
    th ? `words: ${SLR_TH_LIT}` : '',
  ].filter(Boolean);
};
const slrCode = (c, layout, extra = []) => `{\n${[...slrLines(c, layout), ...extra].map((l) => `  ${l.replace(/^(.*?)(\s{2,}\/\/.*)?$/, (m, x, cm) => `${x},${cm || ''}`)}`).join('\n')}\n}`;

/* --- report listing --- */
const RPT_TH = {
  title: 'รายงานประกาศนี้', sub: 'เจ้าของประกาศจะไม่รู้ว่าใครรายงาน', step: (i, n) => `ขั้นที่ ${i} จาก ${n}`, question: 'ประกาศนี้มีปัญหาอะไร',
  reasons: {
    scam: { label: 'หลอกลวง / โกง', hint: 'ขอให้โอนเงินนอกระบบ หรือดูเป็นของปลอม' }, photos: { label: 'รูปไม่ตรงกับของจริง', hint: 'ของจริงดูต่างจากในรูป' },
    price: { label: 'ราคาไม่ถูกต้อง', hint: 'มีค่าใช้จ่ายแอบแฝง หรือราคาเปลี่ยนเมื่อถาม' }, prohibited: { label: 'ของต้องห้าม', hint: 'ของที่ไม่อนุญาตให้ปล่อยเช่า' },
    spam: { label: 'สแปม / ประกาศซ้ำ', hint: 'ลงประกาศเดิมซ้ำหลายครั้ง' }, other: { label: 'อื่น ๆ', hint: 'เล่าให้เราฟังด้วยคำของคุณเอง' },
  },
  pickReason: 'เลือกเหตุผลก่อนไปต่อ', reasonIs: 'เหตุผล', change: 'เปลี่ยน', details: 'เกิดอะไรขึ้น', detailsOptional: 'มีอะไรเพิ่มเติมไหม (ไม่บังคับ)', placeholder: 'รายละเอียดช่วยให้เราตรวจสอบได้เร็วขึ้น',
  minHint: (m) => `อย่างน้อย ${m} ตัวอักษร`, required: 'ช่วยเล่าว่าเกิดอะไรขึ้น', tooShort: (m, n) => `ขอเพิ่มอีกนิด อย่างน้อย ${m} ตัวอักษร (ตอนนี้ ${n})`,
  files: 'ภาพหน้าจอ (ไม่บังคับ)', addFiles: 'เพิ่มภาพหน้าจอ', removeFile: (n) => `ลบ ${n}`, tooMany: (m) => `เพิ่มได้สูงสุด ${m} ภาพ`,
  email: 'อีเมลของคุณ (ไม่บังคับ)', emailHint: 'ใส่ไว้ถ้าอยากให้เราตอบกลับ', badEmail: 'อีเมลนี้ดูไม่ถูกต้อง',
  next: 'ถัดไป', back: 'ย้อนกลับ', cancel: 'ยกเลิก', send: 'ส่งรายงาน', sending: 'กำลังส่ง…', close: 'ปิด', failed: 'ส่งไม่สำเร็จ ลองอีกครั้งนะ',
  doneTitle: 'ขอบคุณที่แจ้งให้เราทราบ', doneText: 'เราจะตรวจสอบภายใน 24 ชั่วโมง', button: 'รายงานประกาศ', reported: 'รายงานแล้ว',
};
const RPT_TH_LIT = "{ title: 'รายงานประกาศนี้', next: 'ถัดไป', send: 'ส่งรายงาน', doneText: 'เราจะตรวจสอบภายใน 24 ชั่วโมง', /* … */ }";
const RPT_RENTER = [
  { id: 'noshow', label: 'Didn’t show up', hint: 'Missed the pick-up and did not answer' },
  { id: 'damage', label: 'Brought it back damaged', hint: 'Scratches, missing parts, a flat tyre' },
  { id: 'late', label: 'Very late return', hint: 'More than a few hours, without a message' },
  { id: 'rude', label: 'Rude or unsafe', hint: 'Threats, insults or pressure' },
  { id: 'other', label: 'Something else' },
];
/** A pretend server: answers after a second; 'fail' refuses the first try. */
let rptTry = 0;
const rptSend = (mode) => () => new Promise((res, rej) => setTimeout(() => (mode === 'fail' && rptTry++ % 2 === 0 ? rej() : res()), 1100));

/* (b) page entries — paste inside `export default {` (a new "Marketplace & ads" section) */

/* ======================= Buttons: quantity, swipe to confirm, toggle group, follow, resend, back to top, glow, split (0.36.0) ======================= */
/* ===================== (a) data constants — paste near the other page data in playground/pages/components.js ===================== */
/* Uses helpers that already live in components.js: q, obj, tabsOf, say (toast) and fakePay (a pretend request). */

/* quantity button page data: rental extras, ฿ per day */
const QB_ITEMS = {
  en: [['helmet', 'Helmet', 'bike', 50, 1], ['poncho', 'Rain poncho', 'droplet', 20, 0], ['holder', 'Phone holder', 'phone', 30, 0], ['camera', 'Action camera', 'image', 250, 0]],
  th: [['helmet', 'หมวกกันน็อก', 'bike', 50, 1], ['poncho', 'เสื้อกันฝน', 'droplet', 20, 0], ['holder', 'ที่วางมือถือ', 'phone', 30, 0], ['camera', 'กล้องแอ็กชัน', 'image', 250, 0]],
};
const QB_T = {
  en: { title: 'Add extras', per: '/ day', total: 'Extras per day', days: (n) => (n === 1 ? '1 day' : `${n} days`), value: 'Extra days', addDay: 'Add a day' },
  th: { title: 'เพิ่มอุปกรณ์เสริม', per: '/ วัน', total: 'ค่าอุปกรณ์ต่อวัน', days: (n) => `${n} วัน`, value: 'วันเพิ่ม', addDay: 'เพิ่มวัน' },
};
const QB_TH = {
  add: 'เพิ่ม', less: 'ลดหนึ่ง', more: 'เพิ่มหนึ่ง', remove: 'เอาออก', label: 'จำนวน',
  addItem: (item) => `เพิ่ม${item}`, itemLabel: (item) => `จำนวน${item}`,
  count: (n) => `ในตะกร้า ${n} ชิ้น`, removed: 'เอาออกแล้ว', max: (n) => `ได้มากสุด ${n} ชิ้น`,
};
const QB_TH_LIT = "{\n    add: 'เพิ่ม', less: 'ลดหนึ่ง', more: 'เพิ่มหนึ่ง', remove: 'เอาออก', label: 'จำนวน',\n    addItem: (item) => `เพิ่ม${item}`, itemLabel: (item) => `จำนวน${item}`,\n    count: (n) => `ในตะกร้า ${n} ชิ้น`, removed: 'เอาออกแล้ว', max: (n) => `ได้มากสุด ${n} ชิ้น`,\n  }";
const qbBaht = (n) => `฿${n.toLocaleString()}`;
/** The options one row's qtyBtn gets (words left out: the code shows them once). */
const qbOpts = (c, name, value) => ({ value, max: c.max, item: name, size: c.size, variant: c.variant === 'primary' ? '' : c.variant });

/* swipe to confirm page data */
const SC_T = {
  en: { bike: 'Honda Click 125 · 1กข 2041', where: 'Return to the Old Town shop · Chiang Mai', deposit: 'Deposit back', label: 'Slide to confirm return', note: 'Drag the handle, or Tab to it and hold Space',
    ok: 'Return confirmed · ฿1,000 back', failed: 'The shop did not answer', words: undefined, wordsCode: '' },
  th: { bike: 'Honda Click 125 · 1กข 2041', where: 'คืนรถที่ร้านเมืองเก่า · เชียงใหม่', deposit: 'คืนเงินมัดจำ', label: 'เลื่อนเพื่อยืนยันการคืนรถ', note: 'ลากปุ่มไปจนสุด หรือกด Tab แล้วกด Space ค้างไว้',
    ok: 'ยืนยันการคืนรถแล้ว คืนมัดจำ ฿1,000', failed: 'ร้านไม่ตอบกลับ',
    words: { busy: 'กำลังยืนยัน…', done: 'ยืนยันแล้ว', failed: 'ยืนยันไม่สำเร็จ ลองอีกครั้ง', hint: 'ลากปุ่มไปจนสุดทาง หรือกด Space ค้างไว้ หรือกดลูกศรขวาจนสุด', value: (p) => `${p}%` },
    wordsCode: "{\n    busy: 'กำลังยืนยัน…', done: 'ยืนยันแล้ว', failed: 'ยืนยันไม่สำเร็จ ลองอีกครั้ง',\n    hint: 'ลากปุ่มไปจนสุดทาง หรือกด Space ค้างไว้ หรือกดลูกศรขวาจนสุด',\n  }" },
};
const SC_CHECKS = [['fuel', 'Fuel tank is full'], ['helmet', 'Both helmets are back'], ['photos', 'Photos of all four sides taken']];

/* toggle group page data */
const TG_PERIODS = {
  en: { label: 'Rent by', items: [['hour', 'Hour'], ['day', 'Day'], ['week', 'Week'], ['month', 'Month']], none: 'Pick how you rent', price: { hour: '฿60 / hour', day: '฿250 / day', week: '฿1,400 / week', month: '฿4,500 / month' } },
  th: { label: 'เช่าแบบ', items: [['hour', 'รายชั่วโมง'], ['day', 'รายวัน'], ['week', 'รายสัปดาห์'], ['month', 'รายเดือน']], none: 'เลือกแบบการเช่า', price: { hour: '฿60 / ชั่วโมง', day: '฿250 / วัน', week: '฿1,400 / สัปดาห์', month: '฿4,500 / เดือน' } },
};
const TG_DAYS = {
  en: { label: 'Pick-up days', items: [['mon', 'Mon'], ['tue', 'Tue'], ['wed', 'Wed'], ['thu', 'Thu'], ['fri', 'Fri'], ['sat', 'Sat'], ['sun', 'Sun']], open: 'Open for pick-up', none: 'Closed all week' },
  th: { label: 'วันรับรถ', items: [['mon', 'จ.'], ['tue', 'อ.'], ['wed', 'พ.'], ['thu', 'พฤ.'], ['fri', 'ศ.'], ['sat', 'ส.'], ['sun', 'อา.']], open: 'เปิดให้รับรถ', none: 'ปิดทั้งสัปดาห์' },
};
const TG_KIT = [['electric', 'Electric', 'zap'], ['lock', 'Lock included', 'lock'], ['holder', 'Phone holder', 'phone'], ['rain', 'Rain gear', 'droplet'], ['night', 'Night return', 'moon']];
const tgLit = (items) => `[\n${items.map(([id, label, ic]) => `    { id: ${q(id)}, label: ${q(label)}${ic ? `, icon: ${q(ic)}` : ''} },`).join('\n')}\n  ]`;

/* follow button page data */
const FB_T = {
  en: { shop: 'Chiang Mai Rentals', sub: 'Scooters & helmets · Nimman', on: (w) => `Following ${w}`, off: (w) => `Unfollowed ${w}`, failed: 'Could not save, so it went back', words: undefined, wordsCode: '' },
  th: { shop: 'เชียงใหม่ เรนทัล', sub: 'สกู๊ตเตอร์และหมวกกันน็อก · นิมมาน', on: (w) => `ติดตาม ${w} แล้ว`, off: (w) => `เลิกติดตาม ${w} แล้ว`, failed: 'บันทึกไม่ได้ เลยย้อนกลับ',
    words: { follow: 'ติดตาม', following: 'กำลังติดตาม', unfollow: 'เลิกติดตาม', name: (w) => `ติดตาม ${w}`, count: (n) => `ผู้ติดตาม ${n} คน` },
    wordsCode: "{\n  follow: 'ติดตาม', following: 'กำลังติดตาม', unfollow: 'เลิกติดตาม',\n  name: (who) => `ติดตาม ${who}`, count: (n) => `ผู้ติดตาม ${n} คน`,\n}" },
};
const FB_LENDERS = [
  { name: 'Phuket Camera Hire', ini: 'PC', tone: 'sky', sub: 'Cameras & drones · Patong', on: false },
  { name: 'Pai Camping Gear', ini: 'PG', tone: 'green', sub: 'Tents, stoves, sleeping bags', on: true },
  { name: 'Old Town Scooters', ini: 'OT', tone: 'amber', sub: 'Scooters · Chiang Mai', on: false },
];
const fbOpts = (c) => ({ count: c.count ? 1280 : undefined, name: FB_T[c.lang].shop, size: c.size, variant: c.variant === 'primary' ? '' : c.variant });

/* ======== (a) data constants: paste above `export default {` in playground/pages/components.js ======== */

/* resend countdown page data */
const RS_CODE = '135790';
const RS_WORDS_TH = {
  label: 'ส่งรหัสอีกครั้ง', wait: 'ส่งใหม่ได้ใน {time}', busy: 'กำลังส่ง…',
  sayWait: (s) => `ขอรหัสใหม่ได้ในอีก ${s} วินาที`, sayReady: 'ขอรหัสใหม่ได้แล้ว', saySent: 'ส่งรหัสใหม่แล้ว', sayFail: 'ส่งรหัสไม่สำเร็จ ลองอีกครั้ง',
};
const RS_WORDS_TH_LIT = `{
    label: 'ส่งรหัสอีกครั้ง', wait: 'ส่งใหม่ได้ใน {time}', busy: 'กำลังส่ง…',
    sayWait: (s) => \`ขอรหัสใหม่ได้ในอีก \${s} วินาที\`, sayReady: 'ขอรหัสใหม่ได้แล้ว',
    saySent: 'ส่งรหัสใหม่แล้ว', sayFail: 'ส่งรหัสไม่สำเร็จ ลองอีกครั้ง',
  }`;
const RS_TEXT = {
  en: { title: 'Enter the code', sent: 'We sent 6 digits to 08•-•••-4521.', right: 'Verified — your bike is booked.', wrong: 'That code didn’t match. Try again.', toast: 'A new code is on its way', fail: 'The text service is down. Try again.' },
  th: { title: 'กรอกรหัสยืนยัน', sent: 'ส่งรหัส 6 หลักไปที่ 08•-•••-4521 แล้ว', right: 'ยืนยันแล้ว — จองรถเรียบร้อย', wrong: 'รหัสไม่ถูกต้อง ลองอีกครั้ง', toast: 'ส่งรหัสใหม่แล้ว', fail: 'ส่ง SMS ไม่สำเร็จ ลองอีกครั้ง' },
};
const rsMailWords = (c) => ({ label: 'Send the link again', wait: 'Send again in {time}', ...(c.fmt === 'secs' ? { time: (s) => `${s}s` } : {}) });
const rsSend = (fail, ms = 900) => new Promise((res, rej) => setTimeout(() => (fail ? rej(new Error('SMS down')) : res()), ms));

/* back to top page data: a long list of things to rent */
const BT_GEAR = [
  ['Honda Click 125', 'ฮอนด้า คลิก 125', 250, 'moto'], ['Yamaha NMAX 155', 'ยามาฮ่า เอ็นแม็กซ์ 155', 350, 'moto'], ['Full-face helmet', 'หมวกกันน็อกเต็มใบ', 40, 'user'],
  ['Mountain bike', 'จักรยานเสือภูเขา', 180, 'bike'], ['Mirrorless camera', 'กล้องมิเรอร์เลส', 600, 'image'], ['Action camera', 'กล้องแอ็กชัน', 300, 'image'],
  ['City bike', 'จักรยานแม่บ้าน', 120, 'bike'], ['Open-face helmet', 'หมวกกันน็อกครึ่งใบ', 30, 'user'], ['Honda PCX 160', 'ฮอนด้า พีซีเอ็กซ์ 160', 400, 'moto'],
  ['Camera tripod', 'ขาตั้งกล้อง', 90, 'image'], ['E-bike', 'จักรยานไฟฟ้า', 280, 'bike'], ['Kids helmet', 'หมวกกันน็อกเด็ก', 30, 'user'],
];
const BT_PLACES = { en: ['Chiang Mai', 'Phuket', 'Pai', 'Krabi'], th: ['เชียงใหม่', 'ภูเก็ต', 'ปาย', 'กระบี่'] };
const BT_T = {
  en: { head: 'For rent near you', count: (n) => `${n} items`, day: '/day', label: 'Back to top', end: 'That’s everything for now.' },
  th: { head: 'ของให้เช่าใกล้คุณ', count: (n) => `${n} รายการ`, day: '/วัน', label: 'กลับขึ้นด้านบน', end: 'มีเท่านี้ก่อนนะ' },
};
const btList = (lang) => {
  const T = BT_T[lang], rows = [];
  for (let i = 0; i < 36; i++) {
    const [en, th, price, ic] = BT_GEAR[i % BT_GEAR.length];
    rows.push(`<li class="cp-btt__row"><span class="cp-btt__ico">${icon(ic)}</span><span class="gk-cell__text"><b>${lang === 'th' ? th : en}</b><small>${BT_PLACES[lang][i % 4]}</small></span><b class="cp-btt__price">฿${(price + (i % 3) * 10).toLocaleString('en-US')}<small>${T.day}</small></b></li>`);
  }
  return `<div class="cp-btt__head"><b>${T.head}</b><small>${T.count(36)}</small></div><ul class="cp-btt__list">${rows.join('')}</ul><p class="cp-btt__end">${T.end}</p>`;
};
const BT_TERMS = [
  ['Picking up', 'Bring the ID or passport you booked with and a driving licence for the bike. The owner checks the bike with you and takes a few photos before you ride off.'],
  ['Fuel', 'Bikes go out with the fuel they have and come back with at least the same. A full tank on a scooter costs about ฿150 at any station.'],
  ['Helmets', 'One helmet comes free with every bike; a second one is ฿40 a day. Wearing one is the law in Thailand, for the rider and the passenger.'],
  ['Deposit', 'The deposit is held on your card, never charged, and let go within three days of the return. Cash deposits are paid back on the spot.'],
  ['Damage', 'Scratches already on the bike are in the pick-up photos. New damage is priced from the owner’s list, shown before you book.'],
  ['Late return', 'Up to one hour late is free. After that each started hour is a tenth of the day price, up to one full day.'],
  ['Insurance', 'Basic cover is included. Full cover (฿60 a day) brings your share of any damage down to zero, theft included.'],
  ['Cancelling', 'Cancel up to 24 hours before pick-up for a full refund. Later than that, the first day is kept.'],
];

/* glow button page data */
const GL_T = {
  en: { bike: 'Yamaha NMAX 155', where: 'Nimman, Chiang Mai · free helmet', book: 'Book now', ask: 'Message owner', day: '/day' },
  th: { bike: 'ยามาฮ่า เอ็นแม็กซ์ 155', where: 'นิมมาน เชียงใหม่ · ฟรีหมวกกันน็อก', book: 'จองเลย', ask: 'ทักเจ้าของ', day: '/วัน' },
};

/* split button page data */
const SP_T = {
  en: {
    title: 'List your camera', name: 'Sony A7 III with 28–70 mm lens', price: '฿600 a day · Phuket',
    label: 'Publish', more: 'More publish options', group: 'Publish',
    items: [{ id: 'draft', label: 'Save as draft', icon: 'edit' }, { id: 'later', label: 'Publish tomorrow 9:00', icon: 'clock' }, { id: 'review', label: 'Send for review', icon: 'send' }, '-', { id: 'discard', label: 'Discard listing', icon: 'trash', danger: true }],
    did: { main: 'Published', draft: 'Saved as a draft', later: 'Set for tomorrow 9:00', review: 'Sent for review', discard: 'Listing discarded' },
  },
  th: {
    title: 'ลงประกาศกล้องของคุณ', name: 'Sony A7 III พร้อมเลนส์ 28–70 มม.', price: '฿600 ต่อวัน · ภูเก็ต',
    label: 'เผยแพร่', more: 'ตัวเลือกการเผยแพร่เพิ่มเติม', group: 'เผยแพร่',
    items: [{ id: 'draft', label: 'บันทึกแบบร่าง', icon: 'edit' }, { id: 'later', label: 'เผยแพร่พรุ่งนี้ 9:00', icon: 'clock' }, { id: 'review', label: 'ส่งให้ตรวจก่อน', icon: 'send' }, '-', { id: 'discard', label: 'ลบประกาศ', icon: 'trash', danger: true }],
    did: { main: 'เผยแพร่แล้ว', draft: 'บันทึกแบบร่างแล้ว', later: 'ตั้งเวลาไว้พรุ่งนี้ 9:00', review: 'ส่งให้ตรวจแล้ว', discard: 'ลบประกาศแล้ว' },
  },
};
const SP_EXPORT = [{ id: 'csv', label: 'Export CSV', icon: 'table' }, { id: 'pdf', label: 'Export PDF', icon: 'file' }, { id: 'print', label: 'Print', icon: 'printer' }, '-', { label: 'Share', section: true }, { id: 'mail', label: 'Email to owner', icon: 'mail' }];
const spItemsCode = (items, pad = '    ') => `[\n${items.map((it) => (it === '-' ? `${pad}'-',` : `${pad}${obj(it)},`)).join('\n')}\n${pad.slice(2)}]`;

/* ======================= Progress: tracker, segmented, completeness, goal, background task, upload queue, usage, time left (0.38.0) ======================= */
/* ======== (a) data constants: paste above `export default {` in playground/pages/components.js ======== */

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

/* ================= Progress (group i): background task · upload queue · usage bar · time left =================
   (a) data constants — paste above `export default {` in playground/pages/components.js */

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

export default {
  /* ======================================================================= buttons › button */
  button: {
    title: 'Button',
    lead: 'Buttons start an action. Pick a look (variant), a size and an optional icon. Each builder returns plain HTML, so if you don\'t use the builders you can copy the markup from the HTML tab.',
    examples: [
      {
        title: 'Variants, sizes & icons',
        desc: 'Change the controls, then click the button. Turn on Magnetic and move your mouse near it.',
        stage: { height: 200 },
        controls: [
          { type: 'seg', key: 'variant', label: 'Variant', options: [['', 'Default'], ['primary', 'Primary'], ['dark', 'Dark'], ['ghost', 'Ghost'], ['danger', 'Danger']], value: 'primary' },
          { type: 'seg', key: 'size', label: 'Size', options: [['sm', 'Small'], ['', 'Medium'], ['lg', 'Large']], value: '' },
          { type: 'select', key: 'icon', label: 'Icon', options: ICONS, value: 'check' },
          { type: 'seg', key: 'side', label: 'Icon side', options: [['left', 'Left'], ['right', 'Right']], value: 'left' },
          { type: 'text', key: 'label', label: 'Label', value: 'Save changes' },
          { type: 'switch', key: 'disabled', label: 'Disabled', value: false },
          { type: 'switch', key: 'magnetic', label: 'Magnetic', value: false },
        ],
        html: (c) => C.btn(esc(c.label), { variant: c.variant, size: c.size, [c.side === 'right' ? 'iconRight' : 'icon']: c.icon || undefined, magnetic: c.magnetic, attrs: c.disabled ? 'disabled' : '' }),
        mount: (stage, c) => {
          const b = stage.querySelector('.gk-btn');
          b.addEventListener('click', () => { M.pop(b); say(`Clicked “${c.label}”`); });
        },
        code: (c) => {
          const o = { variant: c.variant, size: c.size, [c.side === 'right' ? 'iconRight' : 'icon']: c.icon, magnetic: c.magnetic, attrs: c.disabled ? 'disabled' : '' };
          return tabsOf(`import { btn, bindAll } from '@gecko-ui-kit/components'

const box = document.querySelector('#actions')
box.innerHTML = btn(${q(c.label)}${arg(o)})
bindAll(box)   // wires the magnetic hover (and every other behaviour inside box)

box.querySelector('.gk-btn').addEventListener('click', save)`,
          C.btn(esc(c.label), { variant: c.variant, size: c.size, [c.side === 'right' ? 'iconRight' : 'icon']: c.icon || undefined, magnetic: c.magnetic, attrs: c.disabled ? 'disabled' : '' }));
        },
      },
      {
        title: 'Action row',
        desc: 'The end of a form or a dialog: a quiet “Cancel” next to one strong main action. Turn on “Deletes something” to see the red version.',
        stage: { height: 220 },
        controls: [
          { type: 'seg', key: 'align', label: 'Line up', options: [['end', 'Right'], ['start', 'Left'], ['fill', 'Full width']], value: 'end' },
          { type: 'seg', key: 'size', label: 'Size', options: [['sm', 'Small'], ['', 'Medium']], value: '' },
          { type: 'switch', key: 'danger', label: 'Deletes something', value: false },
        ],
        html: (c) => `<div class="cp-box"><p class="cp-muted">${c.danger ? 'Delete “Summer menu”? This cannot be undone.' : 'Save your changes to “Summer menu”?'}</p><div class="cp-actions cp-actions--${c.align}">${actionBtns(c, true)}</div></div>`,
        mount: (stage, c) => stage.addEventListener('click', (e) => {
          const b = e.target.closest('.gk-btn'); if (!b) return;
          M.pop(b);
          if (b.hasAttribute('data-cancel')) say('Cancelled', { icon: 'close' });
          else say(c.danger ? 'Deleted “Summer menu”' : 'Changes saved', { tone: c.danger ? 'warn' : 'good' });
        }),
        code: (c) => tabsOf(`import { btn } from '@gecko-ui-kit/components'

footer.innerHTML =
  btn('Cancel'${arg({ variant: 'ghost', size: c.size })}) +
  btn(${q(c.danger ? 'Delete' : 'Save')}${arg({ variant: c.danger ? 'danger' : 'primary', size: c.size, icon: c.danger ? 'trash' : 'check' })})

const [cancel, main] = footer.querySelectorAll('.gk-btn')
cancel.addEventListener('click', close)
main.addEventListener('click', ${c.danger ? 'removeItem' : 'save'})`,
        `<div class="actions">${actionBtns(c)}</div>`, ACTIONS_CSS[c.align]),
      },
    ],
    api: [
      ['btn(label, opts)', 'A button. Options: <code>variant</code> (<code>primary</code> <code>dark</code> <code>ghost</code> <code>danger</code>), <code>size</code> (<code>sm</code> <code>lg</code>), <code>icon</code>, <code>iconRight</code>, <code>block</code>, <code>magnetic</code>, <code>type</code>, <code>cls</code>, <code>attrs</code>. The label is HTML, so escape text from users.'],
      ['bindAll(root)', 'Turns on the magnetic hover for <code>.gk-magnetic</code> buttons (and every other behaviour inside root).'],
      ['.gk-btn:disabled', 'Add the <code>disabled</code> attribute (<code>attrs: \'disabled\'</code>) and the button fades and ignores clicks.'],
    ],
  },

  /* ======================================================================= buttons › iconbtn */
  iconbtn: {
    title: 'Icon button',
    lead: 'A square button that shows only an icon — handy in toolbars and headers. You still give it a label: screen readers read it out, so everyone knows what it does.',
    examples: [
      {
        title: 'Icon buttons',
        desc: 'Square buttons with only an icon. The label is still there for screen readers (<code>aria-label</code>). Click them.',
        stage: { height: 160 },
        controls: [
          { type: 'select', key: 'icon', label: 'First icon', options: ICON_BTNS, value: 'bell' },
          { type: 'seg', key: 'size', label: 'Size', options: [['', 'Regular'], ['sm', 'Small']], value: '' },
        ],
        html: (c) => {
          const list = [[c.icon, labelOf(ICON_BTNS, c.icon)], ...ICON_BTNS.filter(([i]) => i !== c.icon).slice(0, 3)];
          return list.map(([i, l]) => C.iconBtn(i, l, { size: c.size, attrs: `data-i="${i}"` })).join('');
        },
        mount: (stage) => stage.addEventListener('click', (e) => {
          const b = e.target.closest('.gk-iconbtn'); if (!b) return;
          b.dataset.i === 'bell' ? M.wiggle(b.querySelector('svg')) : M.pop(b);
          say(b.getAttribute('aria-label'), { icon: b.dataset.i });
        }),
        code: (c) => tabsOf(`import { iconBtn } from '@gecko-ui-kit/components'

toolbar.innerHTML = iconBtn(${q(c.icon)}, ${q(labelOf(ICON_BTNS, c.icon))}${arg({ size: c.size })})`,
        C.iconBtn(c.icon, labelOf(ICON_BTNS, c.icon), { size: c.size })),
      },
      {
        title: 'On / off icon button',
        desc: 'Click it to switch between on and off, like a “favourite” heart. The state lives in <code>aria-pressed</code>, so screen readers announce it too.',
        stage: { height: 180 },
        controls: [
          { type: 'select', key: 'icon', label: 'Icon', options: TOGGLE_ICONS, value: 'heart' },
          { type: 'seg', key: 'size', label: 'Size', options: [['', 'Regular'], ['sm', 'Small']], value: '' },
          { type: 'switch', key: 'on', label: 'Starts on', value: false },
        ],
        html: (c) => `<div class="cp-col">${C.iconBtn(c.icon, labelOf(TOGGLE_ICONS, c.icon), { size: c.size, cls: 'cp-ibt', attrs: `aria-pressed="${c.on}"` })}<small class="cp-note">${esc(labelOf(TOGGLE_ICONS, c.icon))}: <b class="cp-out">${c.on ? 'on' : 'off'}</b></small></div>`,
        mount: (stage) => {
          const b = stage.querySelector('.gk-iconbtn'), out = stage.querySelector('.cp-out');
          b.addEventListener('click', () => {
            const on = b.getAttribute('aria-pressed') !== 'true';
            b.setAttribute('aria-pressed', on); M.pop(b);
            out.textContent = on ? 'on' : 'off'; M.flash(out);
          });
        },
        code: (c) => tabsOf(`import { iconBtn } from '@gecko-ui-kit/components'
import { pop } from '@gecko-ui-kit/motion'

el.innerHTML = iconBtn(${q(c.icon)}, ${q(labelOf(TOGGLE_ICONS, c.icon))}, { ${c.size ? "size: 'sm', " : ''}attrs: 'aria-pressed="${c.on}"' })
const b = el.querySelector('.gk-iconbtn')

b.addEventListener('click', () => {
  const on = b.getAttribute('aria-pressed') !== 'true'
  b.setAttribute('aria-pressed', on)   // the CSS tab colours the “on” state
  pop(b)
  save(on)
})`, C.iconBtn(c.icon, labelOf(TOGGLE_ICONS, c.icon), { size: c.size, attrs: `aria-pressed="${c.on}"` }), `/* the “on” look */
.gk-iconbtn[aria-pressed="true"] { color: var(--gk-accent); background: var(--gk-accent-soft); border-color: var(--gk-accent-line); }
.gk-iconbtn[aria-pressed="true"] svg { fill: currentColor; }`),
      },
    ],
    api: [
      ['iconBtn(icon, label, opts)', 'A square icon-only button. <code>label</code> becomes the <code>aria-label</code>. Options: <code>size: \'sm\'</code>, <code>cls</code>, <code>attrs</code>.'],
      ['aria-pressed', 'For on / off buttons. Set it to <code>"true"</code> or <code>"false"</code> and style the “on” look with <code>.gk-iconbtn[aria-pressed="true"]</code>.'],
      ['pop(el) / wiggle(el)', 'From <code>@gecko-ui-kit/motion</code>: a small bounce, or a bell-like wiggle, when the button is pressed.'],
    ],
  },

  /* ======================================================================= buttons › busy */
  busy: {
    title: 'Busy state',
    lead: 'Show people that something is happening after they click: lock the button, change its text while it works, then say how it went.',
    examples: [
      {
        title: 'Busy state',
        desc: 'A full-width button that shows progress while it works. Turn on “Fail” to see the error shake.',
        stage: { height: 180 },
        controls: [
          { type: 'seg', key: 'variant', label: 'Variant', options: [['primary', 'Primary'], ['dark', 'Dark']], value: 'dark' },
          { type: 'switch', key: 'fail', label: 'Fail', value: false },
        ],
        html: (c) => `<div class="cp-narrow">${C.btn('Publish', { variant: c.variant, icon: 'send', block: true })}</div>`,
        mount: (stage, c) => {
          const b = stage.querySelector('.gk-btn'), txt = b.querySelector('span'); const timers = [];
          const later = (ms, fn) => timers.push(setTimeout(fn, ms));
          b.addEventListener('click', () => {
            b.disabled = true; txt.textContent = 'Publishing…';
            later(900, () => {
              b.disabled = false;
              if (c.fail) { txt.textContent = 'Publish'; M.shake(b); say('Could not publish. Try again.', { tone: 'warn' }); return; }
              b.querySelector('svg').outerHTML = icon('check'); txt.textContent = 'Published'; M.pop(b);
              say('Published', { tone: 'good' });
              later(1600, () => { b.querySelector('svg').outerHTML = icon('send'); txt.textContent = 'Publish'; });
            });
          });
          return () => timers.forEach(clearTimeout);
        },
        code: (c) => tabsOf(`import { btn } from '@gecko-ui-kit/components'
import { pop, shake } from '@gecko-ui-kit/motion'
import { toast } from '@gecko-ui-kit/overlays'

box.innerHTML = btn('Publish', { variant: ${q(c.variant)}, icon: 'send', block: true })
const b = box.querySelector('.gk-btn'), text = b.querySelector('span')

b.addEventListener('click', async () => {
  b.disabled = true                 // .gk-btn:disabled fades and ignores clicks
  text.textContent = 'Publishing…'
  const ok = await publish()        // true when it worked
  b.disabled = false
  if (ok) {${c.fail ? '' : '                         // ← the demo takes this path'}
    text.textContent = 'Published'
    pop(b)
  } else {${c.fail ? '                         // ← “Fail” is on, so the demo takes this path' : ''}
    text.textContent = 'Publish'
    shake(b)
    toast('Could not publish. Try again.', { tone: 'warn' })
  }
})`, C.btn('Publish', { variant: c.variant, icon: 'send', block: true })),
      },
      {
        title: '“Copied!” feedback',
        desc: 'A button that says it worked for a moment, then goes back to normal. Click it, then click again before it resets.',
        stage: { height: 170 },
        controls: [
          { type: 'text', key: 'label', label: 'Label', value: 'Copy link' },
          { type: 'seg', key: 'variant', label: 'Variant', options: [['', 'Default'], ['primary', 'Primary'], ['ghost', 'Ghost']], value: '' },
          { type: 'range', key: 'wait', label: 'Reset after', min: 1, max: 4, step: 0.5, value: 2, unit: ' s' },
        ],
        html: (c) => C.btn(esc(c.label), { variant: c.variant, icon: 'copy' }),
        mount: (stage, c) => {
          const b = stage.querySelector('.gk-btn'), txt = b.querySelector('span'); let timer;
          b.addEventListener('click', () => {
            b.querySelector('svg').outerHTML = icon('check'); txt.textContent = 'Copied'; M.pop(b);
            clearTimeout(timer);
            timer = setTimeout(() => { if (!b.isConnected) return; b.querySelector('svg').outerHTML = icon('copy'); txt.textContent = c.label; }, c.wait * 1000);
          });
          return () => clearTimeout(timer);
        },
        code: (c) => tabsOf(`import { btn, icon } from '@gecko-ui-kit/components'
import { pop } from '@gecko-ui-kit/motion'

box.innerHTML = btn(${q(c.label)}${arg({ variant: c.variant, icon: 'copy' })})
const b = box.querySelector('.gk-btn'), text = b.querySelector('span')
let timer

b.addEventListener('click', async () => {
  await navigator.clipboard.writeText(link)
  b.querySelector('svg').outerHTML = icon('check')
  text.textContent = 'Copied'
  pop(b)
  clearTimeout(timer)               // clicked again? start the wait over
  timer = setTimeout(() => {        // back to normal after ${c.wait} s
    b.querySelector('svg').outerHTML = icon('copy')
    text.textContent = ${q(c.label)}
  }, ${Math.round(c.wait * 1000)})
})`, C.btn(esc(c.label), { variant: c.variant, icon: 'copy' })),
      },
    ],
    api: [
      ['btn(label, { block: true })', '<code>block</code> makes the button fill its row, which suits a single main action.'],
      ['button.disabled = true', 'Locks the button while it works, so it can’t be clicked twice. <code>.gk-btn:disabled</code> fades it.'],
      ['pop(el) / shake(el)', 'From <code>@gecko-ui-kit/motion</code>: a happy bounce when it worked, a “no” shake when it didn’t.'],
      ['toast(text, { tone })', 'From <code>@gecko-ui-kit/overlays</code>: a short message at the bottom of the screen.'],
    ],
  },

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

  /* ======================================================================= forms › slider */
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

  /* ======================================================================= forms › validation */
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

  /* ======================================================================= data › empty */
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
import { toast${c.edit ? '' : ''} } from '@gecko-ui-kit/overlays'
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
  /* ======================================================================= forms › radio cards */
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

  /* ======================================================================= pickers › pricing toggle */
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

  /* ======================================================================= forms › email subscribe */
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
  /* ======================================================================= buttons › like */
  copy: {
    title: 'Copy button',
    lead: 'Press it and the text goes to the clipboard. The copy icon <b>tips away while a tick draws itself in</b>, the button gives a small pop and its word <b>rolls up</b> from “Copy” to “Copied”, then everything rolls back. If the clipboard says no, it shakes and says so.',
    examples: [
      {
        title: 'Button',
        desc: 'A booking code with its copy button. Try each style; the icon-only one keeps a name for screen readers.',
        stage: { height: 170, center: true },
        controls: [
          { type: 'text', key: 'text', label: 'Text to copy', value: 'GK-2041' },
          { type: 'seg', key: 'variant', label: 'Style', options: [['', 'Soft'], ['ghost', 'Ghost'], ['primary', 'Primary']], value: '' },
          { type: 'seg', key: 'size', label: 'Size', options: [['sm', 'Small'], ['', 'Medium']], value: '' },
          { type: 'switch', key: 'icon', label: 'Icon only', value: false },
          { type: 'seg', key: 'lang', label: 'Language', options: [['en', 'English'], ['th', 'ไทย']], value: 'en' },
        ],
        html: (c) => `<div class="cp-copy-row"><span class="cp-copy-code">${esc(c.text)}</span>${C.copyBtn(c.text, { ...cpOpts(c), words: c.lang === 'th' ? CP_TH : undefined })}</div>`,
        code: (c) => tabsOf(`import { copyBtn, bindAll } from '@gecko-ui-kit/components'

box.innerHTML = copyBtn(${q(c.text)}${cpOptsCode(c)})
bindAll(box)   // wires every .gk-copy inside (or copyButton(el) for one)`,
        C.copyBtn(c.text, { ...cpOpts(c), words: c.lang === 'th' ? CP_TH : undefined })),
      },
      {
        title: 'Copy field',
        desc: 'The text in a quiet box with an icon button at its end: bank accounts, booking codes, promo codes, API keys.',
        stage: { height: 170, center: true },
        controls: [
          { type: 'text', key: 'text', label: 'Text', value: '123-4-56789-0' },
          { type: 'switch', key: 'mono', label: 'Monospaced digits', value: true },
          { type: 'text', key: 'label', label: 'Button name (screen readers)', value: 'Copy account number' },
        ],
        html: (c) => `<div class="cp-copy-field"><small>Kasikorn Bank · Gecko Rentals Co.</small>${C.copyField(c.text, { mono: c.mono, label: c.label })}</div>`,
        code: (c) => tabsOf(`import { copyField, bindAll } from '@gecko-ui-kit/components'

box.innerHTML = copyField(${q(c.text)}${[c.mono ? '' : 'mono: false', c.label ? `label: ${q(c.label)}` : ''].filter(Boolean).join(', ').replace(/^(.+)$/, ', { $1 }')})
bindAll(box)`, C.copyField(c.text, { mono: c.mono, label: c.label })),
      },
      {
        title: 'Your own button',
        desc: '<code>copyButton(el)</code> gives any plain button the icon and the roll. Here the text is worked out when pressed (a share link with today’s date).',
        stage: { height: 170, center: true },
        controls: [
          { type: 'range', key: 'reset', label: 'Rolls back after', min: 0, max: 4000, step: 200, value: 1600, unit: ' ms' },
          { type: 'switch', key: 'toast', label: 'Toast too', value: false },
        ],
        html: () => '<button type="button" class="gk-btn gk-btn--primary cp-share">Copy share link</button>',
        mount: (stage, c) => {
          const b = C.copyButton(stage.querySelector('.cp-share'), {
            reset: c.reset,
            text: () => `https://gecko.example/b/2041?d=${new Date().toISOString().slice(0, 10)}`,
            onCopy: () => { if (c.toast) O.toast('Link copied', { tone: 'good' }); },
          });
          return () => b.destroy();
        },
        code: (c) => tabsOf(`import { copyButton } from '@gecko-ui-kit/components'${c.toast ? "\nimport { toast } from '@gecko-ui-kit/overlays'" : ''}

copyButton(document.querySelector('#share'), {
  text: () => shareLink(booking),   // worked out when pressed${c.reset !== 1600 ? `\n  reset: ${c.reset},${c.reset === 0 ? '                        // stays “Copied”' : ''}` : ''}${c.toast ? "\n  onCopy: () => toast('Link copied', { tone: 'good' })," : ''}
})`, '<button type="button" id="share" class="gk-btn gk-btn--primary">Copy share link</button>'),
      },
    ],
    api: [
      ['copyBtn(text, { label, iconOnly, size, variant, words }) → HTML', 'A copy button. <code>variant</code>: <code>\'\'</code> (soft), <code>ghost</code> or <code>primary</code>. <code>size</code>: <code>sm</code>. With <code>iconOnly</code> the label becomes its <code>aria-label</code>.'],
      ['copyField(text, { label, mono, words }) → HTML', 'The text in a box with a copy icon button at its end.'],
      ['copyButton(el, { text, reset, words, onCopy, onError })', 'Wire one button. <code>text</code>: a string or a function called when pressed (else <code>data-copy</code>, or the text of <code>data-copy-target</code>). <code>reset</code> (1600 ms; 0 = stays). Returns <code>{ copy(), state, set(text), destroy() }</code>.'],
      ['bindAll(root) · bindCopies(root)', 'Wire every <code>.gk-copy</code> inside <code>root</code>.'],
      ['writeClipboard(text) → Promise&lt;boolean&gt;', 'The clipboard write on its own, with a fallback for older browsers.'],
      ['words: { copy, copied, failed, announce, label }', 'Every text, for other languages.'],
    ],
    notes: '<p>The button’s own name never changes under a screen reader; a polite <code>role="status"</code> says “Copied to clipboard” (or that it failed) once. Browsers only let a page write to the clipboard from a real press, so call <code>copy()</code> from a click. With reduced motion the icon and the word just swap.</p>',
  },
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

  inspect: {
    title: 'Inspection pins',
    lead: 'Mark damage on a picture at pickup and return. <b>Tap the picture</b> and a numbered pin <b>drops in with a bounce</b> and a ring; pick what it is, write a note, add a photo. Drag a pin to the exact spot; delete one and the other numbers <b>roll</b> to their new places. On a return check the pickup pins sit <b>faded</b> so new damage stands out.',
    examples: [
      {
        title: 'Pickup check',
        desc: 'Tap or click the bike where you see damage. Click a pin to change it, drag it to move it. Keyboard: focus the picture and press Enter, then arrow keys move the pin.',
        stage: { height: 520, pad: true },
        controls: [
          { type: 'seg', key: 'pic', label: 'Picture', options: [['scooter', 'Scooter'], ['camera', 'Camera']], value: 'scooter' },
          { type: 'seg', key: 'lang', label: 'Language', options: [['en', 'English'], ['th', 'ไทย']], value: 'en' },
          { type: 'switch', key: 'photos', label: 'Photos on pins', value: true },
          { type: 'switch', key: 'list', label: 'List of marks', value: true },
          { type: 'seg', key: 'max', label: 'Most pins', options: [['0', 'No limit'], ['3', '3'], ['6', '6']], value: '0' },
          { type: 'button', key: 'clear', label: 'Clear all', icon: 'refresh', run: (stage) => stage.__ins?.set([]) },
        ],
        html: () => '<div class="cp-ip"></div>',
        mount: (stage, c) => {
          const ins = C.inspectPins(stage.querySelector('.cp-ip'), {
            backdrop: IP_PICS[c.pic], ratio: '8 / 5', value: IP_START[c.pic].map((p) => ({ ...p })),
            photos: c.photos, list: c.list, max: +c.max || Infinity,
            kinds: c.lang === 'th' ? IP_KINDS_TH : undefined, words: c.lang === 'th' ? IP_TH : undefined,
          });
          stage.__ins = ins;
          return () => { ins.destroy(); delete stage.__ins; };
        },
        code: (c) => tabsOf(`import { inspectPins } from '@gecko-ui-kit/components'

const check = inspectPins(document.querySelector('#check'), {
  image: ${IP_PHOTO[c.pic]}, alt: ${q(IP_ALT[c.pic])},
  value: booking.pickupMarks,                 // [{ id, x, y, kind, note, photo, stage }] — x, y in %
  stage: 'pickup',${c.photos ? `
  onPhoto: async (file) => (await api.upload(file)).url,   // keep the photo; return its URL` : `
  photos: false,`}${c.list ? '' : `
  list: false,                                // only the picture, no list beside it`}${+c.max ? `
  max: ${c.max},` : ''}${c.lang === 'th' ? `
  kinds: [{ id: 'scratch', label: 'รอยขีดข่วน', color: '#e39a14' }, { id: 'dent', label: 'รอยบุบ', color: '#e25577' } /* … */],
  words: ${IP_TH_LIT},` : `
  kinds: [{ id: 'scratch', label: 'Scratch', color: '#e39a14' }, { id: 'dent', label: 'Dent', color: '#e25577' } /* … */],`}
  onChange: (pins) => saveDraft(booking.id, pins),
})

// check.value · check.set(pins) · check.add({ x: 40, y: 60, kind: 'dent' }) · check.remove(id)`, '<div id="check"></div>'),
      },
      {
        title: 'Return check',
        desc: 'The same bike coming back. The two pickup marks are faded and locked; only the crack is new. Switch the check to “Pickup” to edit the old ones instead.',
        stage: { height: 480, pad: true },
        controls: [
          { type: 'seg', key: 'stage', label: 'Check now', options: [['return', 'Return'], ['pickup', 'Pickup']], value: 'return' },
          { type: 'switch', key: 'compare', label: 'Fade the other check', value: true },
          { type: 'switch', key: 'ro', label: 'Read only', value: false },
        ],
        html: () => '<div class="cp-ip"></div>',
        mount: (stage, c) => {
          const ins = C.inspectPins(stage.querySelector('.cp-ip'), { backdrop: IP_SCOOTER, ratio: '8 / 5', value: IP_RETURN.map((p) => ({ ...p })), stage: c.stage, compare: c.compare, readOnly: c.ro });
          return () => ins.destroy();
        },
        code: (c) => tabsOf(`import { inspectPins } from '@gecko-ui-kit/components'

inspectPins(document.querySelector('#return-check'), {
  image: '/photos/scooter-left.jpg',
  value: [...booking.pickupMarks, ...booking.returnMarks],   // each pin has stage: 'pickup' | 'return'
  stage: '${c.stage}',${c.compare ? `                             // pins from the other check are faded and locked` : `
  compare: false,                              // every pin looks the same and can be changed`}${c.ro ? `
  readOnly: true,                              // show only (e.g. in the booking history)` : `
  onChange: (pins) => saveMarks(booking.id, pins.filter((p) => p.stage === '${c.stage}')),`}
})`, '<div id="return-check"></div>'),
      },
    ],
    api: [
      ['inspectPins(el, { image, alt, backdrop, ratio, value, kinds, stage, compare, readOnly, photos, onPhoto, max, list, words, onChange, onSelect })', '<code>image</code>: a photo URL (pins sit on it in %), or <code>backdrop</code>: HTML / an element with <code>ratio</code> (16 / 10). <code>value</code>: <code>{ id, x, y, kind, note, photo, stage }</code>. <code>kinds</code>: <code>{ id, label, color }</code>. <code>stage</code> (<code>pickup</code>): new pins get it; with <code>compare</code> pins from another stage are faded and locked. <code>onPhoto(file, pin)</code> returns the photo URL (default: a local object URL).'],
      ['ins.value · ins.set(pins) · ins.add({ x, y, kind, note }) · ins.remove(id) · ins.select(id) · ins.update(opts) · ins.picture · ins.destroy()', '<code>set</code> keeps pins that are still there and drops in new ones; <code>update</code> changes any option.'],
      ['words: { label, hint, mark(n), marks, empty, kind, note, photo, remove, done, close, earlier, stages, added(n, kind), removed(n), moved(n), full, … }', 'Every text, for other languages.'],
    ],
    notes: '<p>The picture is one focusable box: <b>Enter</b> drops a pin in the middle, <b>arrow keys</b> move the selected pin (Shift for bigger steps), <b>Delete</b> removes it and <b>Escape</b> closes the panel. Pins are buttons that say their number, kind and note; the kind picker is a radio group. Changes are spoken through a polite status line. With reduced motion pins appear and numbers change without rolling.</p>',
  },
  price: {
    title: 'Price summary',
    lead: 'The breakdown under a booking: rate × days, extras, discount, fee, deposit and total. Change anything and every amount <b>rolls digit by digit</b> to its new value, lines <b>grow in and fold away</b>, and a “You save” tag pops up while there is a discount.',
    examples: [
      {
        title: 'Bike rental',
        desc: 'Move the days slider, tick extras inside the summary, or try the coupon <code>GECKO10</code>.',
        stage: { height: 520, pad: true, center: true },
        controls: [
          { type: 'range', key: 'days', label: 'Days', min: 1, max: 14, step: 1, value: 3 },
          { type: 'select', key: 'bike', label: 'Bike', options: [['scooter', 'Scooter 125 · ฿250'], ['plus', 'Scooter 160 · ฿320'], ['big', 'Adventure 300 · ฿900']], value: 'plus' },
          { type: 'seg', key: 'disc', label: 'Discount', options: [['none', 'None'], ['pct', '10%'], ['amt', '฿100']], value: 'none' },
          { type: 'seg', key: 'dep', label: 'Deposit', options: [['separate', 'Apart'], ['included', 'In total']], value: 'separate' },
          { type: 'switch', key: 'tick', label: 'Tick extras here', value: true },
          { type: 'switch', key: 'coupon', label: 'Coupon field', value: true },
          { type: 'seg', key: 'lang', label: 'Language', options: [['en', 'English'], ['th', 'ไทย']], value: 'en' },
        ],
        html: () => '<div class="cp-ps"></div>',
        mount: (stage, c) => {
          const th = c.lang === 'th';
          const ps = C.priceSummary(stage.querySelector('.cp-ps'), {
            rate: PS_BIKES[c.bike][1], units: c.days, extras: PS_EXTRAS(th), toggleExtras: c.tick,
            discount: (th ? PS_DISCOUNTS_TH : PS_DISCOUNTS)[c.disc], fee: 30, deposit: 2000, depositMode: c.dep,
            coupon: c.coupon ? psCoupon : null, format: psBaht, words: th ? PS_TH : undefined,
          });
          stage.__ps = ps;
          return () => { ps.destroy(); delete stage.__ps; };
        },
        update: (stage, c, k) => {
          const ps = stage.__ps; if (!ps) return;
          const th = c.lang === 'th';
          if (k === 'days') ps.update({ units: c.days });
          else if (k === 'bike') ps.update({ rate: PS_BIKES[c.bike][1] });
          else if (k === 'disc') ps.update({ discount: (th ? PS_DISCOUNTS_TH : PS_DISCOUNTS)[c.disc] });
          else if (k === 'dep') ps.update({ depositMode: c.dep });
          else if (k === 'tick') ps.update({ toggleExtras: c.tick });
          else if (k === 'coupon') ps.update({ coupon: c.coupon ? psCoupon : null });
          else if (k === 'lang') ps.update({ words: th ? PS_TH : {}, extras: PS_EXTRAS(th).map((x) => ({ ...x, on: ps.extras.find((y) => y.id === x.id)?.on ?? x.on })), discount: (th ? PS_DISCOUNTS_TH : PS_DISCOUNTS)[c.disc] });
        },
        code: (c) => tabsOf(`import { priceSummary } from '@gecko-ui-kit/components'

const sum = priceSummary(document.querySelector('#price'), {
  rate: ${PS_BIKES[c.bike][1]}, units: ${c.days},                     // ${PS_BIKES[c.bike][0]} × ${c.days} ${c.days === 1 ? 'day' : 'days'}
  extras: [
    { id: 'helmet', label: ${q(psTh(c) ? 'หมวกกันน็อกใบที่สอง' : 'Second helmet')}, price: 40, per: 'unit', on: true },
    { id: 'ins', label: ${q(psTh(c) ? 'ประกันเต็มรูปแบบ' : 'Full insurance')}, price: 150, per: 'once', on: false },
  ],${c.tick ? `
  toggleExtras: true,                       // tick boxes inside the summary` : ''}${c.disc !== 'none' ? `
  discount: ${c.disc === 'pct' ? `{ type: 'percent', value: 10, label: ${q(psTh(c) ? 'จองล่วงหน้า' : 'Early bird')} }` : `{ type: 'amount', value: 100, label: ${q(psTh(c) ? 'สมาชิก' : 'Member')} }`},` : ''}
  fee: 30,
  deposit: 2000,${c.dep === 'included' ? ` depositMode: 'included',      // counted in the total` : `                           // shown apart as refundable`}${c.coupon ? `
  coupon: async (code) => (await api.checkCoupon(code)) ?? null,   // → { type: 'percent', value: 10 } or null` : ''}
  format: (n) => '฿' + n.toLocaleString(),${psTh(c) ? `
  words: ${PS_TH_LIT},` : ''}
  onChange: ({ total, extras }) => form.setTotal(total, extras),
})

dates.onChange((days) => sum.update({ units: days }))   // amounts roll to the new values`, '<div id="price"></div>'),
      },
      {
        title: 'Camping gear by the night',
        desc: 'Other units, a card fee in %, and a different way of writing money.',
        stage: { height: 400, pad: true, center: true },
        controls: [
          { type: 'range', key: 'nights', label: 'Nights', min: 1, max: 10, step: 1, value: 2 },
          { type: 'seg', key: 'fee', label: 'Fee', options: [['amt', '฿50'], ['pct', '3% card fee'], ['none', 'None']], value: 'pct' },
          { type: 'seg', key: 'money', label: 'Money', options: [['sign', '฿1,234'], ['word', '1,234 THB']], value: 'sign' },
          { type: 'switch', key: 'title', label: 'Heading', value: true },
        ],
        html: () => '<div class="cp-ps"></div>',
        mount: (stage, c) => {
          const ps = C.priceSummary(stage.querySelector('.cp-ps'), {
            rate: 450, units: c.nights, words: { unit: 'night', units: 'nights', title: 'Tent for two' }, title: c.title,
            extras: [{ id: 'mat', label: 'Sleeping mats', price: 60, per: 'unit' }, { id: 'stove', label: 'Gas stove', price: 120, per: 'once' }],
            fee: c.fee === 'none' ? 0 : c.fee === 'pct' ? { value: 3, type: 'percent', label: 'Card fee' } : 50,
            format: c.money === 'sign' ? psBaht : (n) => `${n.toLocaleString('en-US', { maximumFractionDigits: 2 })} THB`,
          });
          stage.__ps = ps;
          return () => { ps.destroy(); delete stage.__ps; };
        },
        update: (stage, c, k) => {
          const ps = stage.__ps; if (!ps) return;
          if (k === 'nights') ps.update({ units: c.nights });
          else if (k === 'fee') ps.update({ fee: c.fee === 'none' ? 0 : c.fee === 'pct' ? { value: 3, type: 'percent', label: 'Card fee' } : 50 });
          else if (k === 'money') ps.update({ format: c.money === 'sign' ? psBaht : (n) => `${n.toLocaleString('en-US', { maximumFractionDigits: 2 })} THB` });
          else if (k === 'title') ps.update({ title: c.title });
        },
        code: (c) => tabsOf(`import { priceSummary } from '@gecko-ui-kit/components'

priceSummary(document.querySelector('#gear-price'), {
  rate: 450, units: ${c.nights},
  words: { unit: 'night', units: 'nights', title: 'Tent for two' },${c.title ? '' : `
  title: false,                             // no heading`}
  extras: [
    { id: 'mat', label: 'Sleeping mats', price: 60, per: 'unit' },   // × nights
    { id: 'stove', label: 'Gas stove', price: 120, per: 'once' },    // once per booking
  ],${c.fee === 'none' ? '' : c.fee === 'pct' ? `
  fee: { value: 3, type: 'percent', label: 'Card fee' },` : `
  fee: 50,`}
  format: ${c.money === 'sign' ? "(n) => '฿' + n.toLocaleString()" : "(n) => n.toLocaleString() + ' THB'"},
})`, '<div id="gear-price"></div>'),
      },
    ],
    api: [
      ['priceSummary(el, { rate, units, extras, toggleExtras, discount, fee, deposit, depositMode, coupon, format, round, title, saving, words, onChange })', '<code>extras</code>: <code>{ id, label, price, per: \'unit\' | \'once\', on }</code>. <code>discount</code>: <code>{ type: \'percent\' | \'amount\', value, label }</code>. <code>fee</code>: a number or <code>{ value, type, label }</code>. <code>depositMode</code>: <code>separate</code> (refundable, not in the total) or <code>included</code>. <code>coupon(code)</code> returns a discount or null.'],
      ['sum.total · sum.lines · sum.extras · sum.update(opts) · sum.toggle(id, on) · sum.destroy()', '<code>update</code> takes any option; amounts roll to the new values. <code>onChange({ total, lines, extras, discount })</code>.'],
      ['words: { title, unit, units, base(rate, n, unit), perUnit(price, unit), once, discount, fee, deposit, refundable, depositNote, total, save(amount), coupon, apply, couponBad, couponOk(code), removeCoupon }', 'Every text, for other languages.'],
    ],
    notes: '<p>Amounts roll with the odometer from <code>@gecko-ui-kit/motion</code> (screen readers only get the final text), and a polite status line says the new total. The extra tick boxes are real <code>role="checkbox"</code> buttons. With reduced motion the numbers just change.</p>',
  },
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


  listing: {
    title: 'Listing card',
    lead: 'One thing for rent in a marketplace. <b>Swipe or drag the photos</b> inside the card (they glide on and settle), point at it for arrows, <b>tap the heart</b> to save it. The whole card is one link, yet the heart and arrows stay their own buttons. A promoted listing wears a tag that <b>arrives with a shine</b>.',
    examples: [
      {
        title: 'Card',
        desc: 'Drag the photos with the mouse (or swipe on a phone), use the arrows, save it. Clicking anywhere else on the card opens the listing.',
        stage: { height: 460, center: true },
        controls: [
          { type: 'seg', key: 'layout', label: 'Layout', options: [['grid', 'Grid'], ['row', 'Row']], value: 'grid' },
          { type: 'range', key: 'photos', label: 'Photos', min: 1, max: 6, step: 1, value: 4 },
          { type: 'switch', key: 'promoted', label: 'Promoted', value: true },
          { type: 'switch', key: 'instant', label: 'Instant book badge', value: true },
          { type: 'switch', key: 'rating', label: 'Rating', value: true },
          { type: 'seg', key: 'lang', label: 'Language', options: [['en', 'English'], ['th', 'ไทย']], value: 'en' },
        ],
        html: (c) => `<div class="cp-lst-one cp-lst-one--${c.layout}">${C.listingCard(lsOpts(c))}</div>`,
        mount: (stage, c) => {
          const card = C.bindListing(stage.querySelector('.gk-lst'), {
            onSave: (saved) => O.toast(saved ? (c.lang === 'th' ? 'บันทึกแล้ว' : 'Saved to your list') : (c.lang === 'th' ? 'เอาออกแล้ว' : 'Removed from your list'), { tone: saved ? 'good' : '' }),
            onOpen: (id, e) => { e.preventDefault(); O.toast(`${c.lang === 'th' ? 'เปิด' : 'Open'} ${id}`); },
          });
          return () => card.destroy();
        },
        code: (c) => tabsOf(`import { listingCard, bindListing } from '@gecko-ui-kit/components'

box.innerHTML = listingCard({
  id: 'scoot-125',
  href: '/rent/scoot-125',
  title: ${q(lsOpts(c).title)},
  photos: [${Array.from({ length: c.photos }, (_, i) => `'/img/scoot-${i + 1}.jpg'`).join(', ')}],
  price: 250,
  format: (n) => '฿' + n.toLocaleString(),${c.rating ? '\n  rating: 4.86,\n  reviews: 128,' : ''}
  location: ${q(lsOpts(c).location)},
  distance: 1.2,${c.instant ? "\n  badges: ['instant']," : ''}${c.promoted ? '\n  promoted: true,' : ''}${c.layout === 'row' ? "\n  layout: 'row'," : ''}${c.lang === 'th' ? `\n  words: ${MK_TH_LIT},` : ''}
})
bindListing(box.firstElementChild, {
  onSave: (saved, id) => api.save(id, saved),      // a failed promise puts the heart back
  onOpen: (id, e) => { e.preventDefault(); router.push('/rent/' + id) },
})`, C.listingCard({ ...lsOpts(c), photos: Array.from({ length: c.photos }, (_, i) => `/img/scoot-${i + 1}.jpg`) })),
      },
      {
        title: 'A list of results',
        desc: 'Row cards stacked for a search page. The money goes through your <code>format</code>; the unit word is yours too.',
        stage: { height: 560, center: true },
        controls: [
          { type: 'seg', key: 'fmt', label: 'Money', options: [['baht', '฿350'], ['intl', 'Intl (THB)']], value: 'baht' },
          { type: 'seg', key: 'unit', label: 'Per', options: [['day', 'Day'], ['week', 'Week']], value: 'day' },
          { type: 'switch', key: 'saved', label: 'First one saved', value: false },
        ],
        html: (c) => `<div class="cp-lst-rows">${MK_ROWS.slice(1, 4).map((r, i) => C.listingCard({ ...mkItem(r, 'en', { photos: 3 }), layout: 'row', unit: c.unit, price: c.unit === 'week' ? r[7] * 6 : r[7], format: lsFmt(c), saved: i === 0 && c.saved, promoted: i === 0 })).join('')}</div>`,
        mount: (stage) => {
          const cards = [...stage.querySelectorAll('.gk-lst')].map((el) => C.bindListing(el, { onOpen: (id, e) => { e.preventDefault(); O.toast(`Open ${id}`); } }));
          return () => cards.forEach((x) => x.destroy());
        },
        code: (c) => tabsOf(`import { listingCard, bindAll } from '@gecko-ui-kit/components'
${c.fmt === 'intl' ? "\nconst thb = new Intl.NumberFormat('th-TH', { style: 'currency', currency: 'THB' })\n" : ''}
list.innerHTML = results.map((item) => listingCard({
  ...item,                       // id, href, title, photos, price, rating, reviews, location…
  layout: 'row',${c.unit !== 'day' ? `\n  unit: '${c.unit}',` : ''}
  format: ${c.fmt === 'intl' ? '(n) => thb.format(n)' : "(n) => '฿' + n.toLocaleString()"},${c.saved ? '\n  saved: savedIds.has(item.id),' : ''}
})).join('')
bindAll(list)   // wires every .gk-lst inside (hearts, photos, arrows)`, C.listingCard({ ...mkItem(MK_ROWS[1], 'en', { photos: 1 }), photos: ['/img/camera-1.jpg'], layout: 'row', unit: c.unit, price: c.unit === 'week' ? MK_ROWS[1][7] * 6 : MK_ROWS[1][7], format: lsFmt(c), saved: c.saved, promoted: true })),
      },
    ],
    api: [
      ['listingCard(opts) → HTML', 'Options: <code>id, href, title, photos, price, unit, rating, reviews, location, distance, badges, promoted, saved, layout, heading, ratio, format, words, cls, attrs</code>. <code>photos</code>: URLs or <code>{ src, alt }</code>. <code>unit</code>: <code>day</code> (default), <code>hour</code>, <code>week</code>… (a key of <code>words.units</code> or any word). <code>badges</code>: <code>\'instant\'</code>, <code>\'new\'</code>, any text or <code>{ text, icon, tone }</code>. <code>layout</code>: <code>grid</code> or <code>row</code>. No <code>href</code>: the title is a button (use <code>onOpen</code>).'],
      ['bindListing(el, { onSave, onOpen, onPhoto, words })', 'Wire one card (or build it into an empty <code>el</code> from the same options). <code>onSave(saved, id)</code> may return a promise; if it fails the heart goes back. <code>onOpen(id, event)</code>: call <code>event.preventDefault()</code> to route yourself.'],
      ['card.saved · card.setSaved(on) · card.promoted', '<code>card.setPromoted(on)</code> pops the tag in with its shine (or takes it away).'],
      ['card.index · card.go(i) · card.next() · card.prev() · card.destroy()', 'Move between the photos (they glide), or unwire the card.'],
      ['bindAll(root) · bindListings(root)', 'Wire every <code>.gk-lst</code> inside <code>root</code>.'],
      ['words', '<code>{ save, prev, next, photos, photo, promoted, instant, new, per, units, rated, reviews, distance }</code>: every text, for other languages (<code>per(unit)</code> → “/ day”, <code>distance(km)</code> → “1.2 km away”).'],
      ['--gk-lst-ratio', 'The photo’s shape (<code>4/3</code>).'],
    ],
    notes: '<p>The card is an <code>&lt;article&gt;</code> with a heading; the title is the one real link (stretched over the card with <code>::after</code>), so screen readers hear one link per card instead of one per photo. The photo copies of the link are hidden from them and skipped by Tab. The arrows say which photo they go to (“Next photo (Photo 3 of 5)”) and ← → move while one has focus. The heart is the like button (a <code>aria-pressed</code> toggle named “Save”). Stars read as “Rated 4.86 out of 5, 128 reviews”. With reduced motion the photos jump and the card does not lift.</p>',
  },
  adslot: {
    title: 'Ad slot',
    lead: 'A place on a page where an ad shows. It <b>keeps its space from the start</b> so nothing jumps, waits until you scroll near before asking for the ad, shows a <b>calm shimmer</b>, then the ad <b>fades and rises in</b>. No ad? A house ad (“Advertise here”) or the slot folds away. It counts an impression once half of it has been seen for a second.',
    examples: [
      {
        title: 'Standard sizes',
        desc: 'Each size reserves its box before the ad arrives. Make the window narrow: the leaderboard turns into a 320×100 phone banner. The log shows the load and the impression.',
        stage: { height: 420, center: true },
        controls: [
          { type: 'select', key: 'size', label: 'Size', options: [['leaderboard', 'Leaderboard 728×90'], ['rectangle', 'Rectangle 300×250'], ['skyscraper', 'Skyscraper 300×600'], ['billboard', 'Billboard 970×250'], ['mobile-banner', 'Mobile banner 320×100'], ['custom', 'Your own 468×60']], value: 'rectangle' },
          { type: 'range', key: 'delay', label: 'Ad server takes', min: 0, max: 3000, step: 250, value: 1000, unit: ' ms' },
          { type: 'seg', key: 'label', label: 'Tag', options: [['ad', 'Ad'], ['sponsored', 'Sponsored'], ['none', 'None']], value: 'ad' },
          { type: 'button', key: 'reload', label: 'New ad', icon: 'refresh', primary: true, run: (stage) => stage.__ad?.reload() },
        ],
        html: () => '<div class="cp-ad-wrap"><div class="cp-ad-slot"></div><ol class="cp-ad-log" aria-label="Ad events"></ol></div>',
        mount: (stage, c) => {
          const log = adLog(stage);
          let n = 0;
          const slot = C.adSlot(stage.querySelector('.cp-ad-slot'), {
            size: c.size === 'custom' ? { w: 468, h: 60 } : c.size,
            label: c.label === 'none' ? false : c.label === 'sponsored' ? 'Sponsored' : true,
            load: async (info) => { log('Asked for an ad'); await mkWait(c.delay); return c.size === 'custom' ? { title: MK_BRANDS[n % 4].brand, text: MK_BRANDS[n++ % 4].line, href: '#ad' } : mkAd(n++, info.fit); },
            onLoad: (info) => log(`Shown (${info.fit})`),
            onImpression: () => log('Impression counted (½ seen for 1 s)', 'good'),
            onClick: (info) => { info.event.preventDefault(); log(`Clicked → ${info.href}`, 'accent'); },
          });
          stage.__ad = slot;
          return () => { slot.destroy(); delete stage.__ad; };
        },
        code: (c) => tabsOf(`import { adSlot } from '@gecko-ui-kit/components'

const slot = adSlot(document.querySelector('#ad-top'), {
  size: ${c.size === 'custom' ? '{ w: 468, h: 60 }' : q(c.size)},${c.label === 'sponsored' ? "\n  label: 'Sponsored'," : c.label === 'none' ? '\n  label: false,' : ''}
  load: async ({ size, fit }) => {          // fit: what fits now (a narrow leaderboard → 'mobile-banner')
    const res = await fetch('/api/ads?size=' + fit)   // your ad server (about ${c.delay} ms here)
    return res.ok ? res.json() : null       // { image, href, title, alt } · { html } · null = no ad
  },
  onImpression: (info) => track('ad_view', info.creative.id),
  onClick: (info) => track('ad_click', info.creative.id),
})

slot.reload()   // ask for a new one`, '<div id="ad-top"></div>'),
      },
      {
        title: 'When there is no ad',
        desc: 'The ad server answers “nothing today”. Show your own house ad, or let the slot fold away smoothly so the text below moves up once.',
        stage: { height: 400, center: true },
        controls: [
          { type: 'seg', key: 'fallback', label: 'No ad', options: [['house', 'House ad'], ['collapse', 'Fold away']], value: 'house' },
          { type: 'seg', key: 'size', label: 'Size', options: [['rectangle', 'Rectangle'], ['leaderboard', 'Leaderboard']], value: 'rectangle' },
          { type: 'button', key: 'again', label: 'Ask again', icon: 'refresh', primary: true, run: (stage) => stage.__ad?.reload() },
        ],
        html: () => `<div class="cp-ad-col"><p class="cp-ad-text">${'Above the slot. '.repeat(3)}</p><div class="cp-ad-slot"></div><p class="cp-ad-text">Below the slot: this line moves up when the slot folds away.</p></div>`,
        mount: (stage, c) => {
          const slot = C.adSlot(stage.querySelector('.cp-ad-slot'), {
            size: c.size, load: () => mkWait(900).then(() => null),
            fallback: c.fallback === 'house' ? { href: '#advertise', text: 'Advertise here', sub: 'Put your shop in front of riders in Chiang Mai' } : null,
            onClick: (info) => { info.event.preventDefault(); O.toast('Opens your “advertise with us” page'); },
          });
          stage.__ad = slot;
          return () => { slot.destroy(); delete stage.__ad; };
        },
        code: (c) => tabsOf(`import { adSlot } from '@gecko-ui-kit/components'

adSlot(document.querySelector('#ad-side'), {
  size: '${c.size}',
  load: () => getAd('${c.size}'),              // resolves null: nothing to show
  fallback: ${c.fallback === 'house' ? "{ href: '/advertise', text: 'Advertise here', sub: 'Put your shop in front of riders' }," : 'null,                           // fold away'}
})`, '<div id="ad-side"></div>'),
      },
      {
        title: 'In a feed',
        desc: 'An <code>infeed</code> ad is a card the same size as the listing cards beside it, with a “Sponsored” tag. Use your own HTML if you like.',
        stage: { height: 480, pad: true, center: false },
        controls: [
          { type: 'seg', key: 'kind', label: 'Creative', options: [['card', 'Picture + words'], ['html', 'Your own HTML']], value: 'card' },
          { type: 'switch', key: 'lazy', label: 'Wait until near', value: true },
        ],
        html: () => `<div class="cp-ad-feed"><div>${C.listingCard(mkItem(MK_ROWS[0], 'en', { photos: 2 }))}</div><div class="cp-ad-slot"></div><div>${C.listingCard(mkItem(MK_ROWS[3], 'en', { photos: 2 }))}</div></div>`,
        mount: (stage, c) => {
          const cards = [...stage.querySelectorAll('.gk-lst')].map((el) => C.bindListing(el, { onOpen: (id, e) => e.preventDefault() }));
          const slot = C.adSlot(stage.querySelector('.cp-ad-slot'), {
            size: 'infeed', lazy: c.lazy,
            load: () => mkWait(800).then(() => (c.kind === 'html' ? { html: adHouseHTML() } : mkAd(3))),
            onClick: (info) => { info.event.preventDefault(); O.toast(`Ad clicked: ${info.creative.brand || 'your HTML'}`); },
          });
          return () => { slot.destroy(); cards.forEach((x) => x.destroy()); };
        },
        code: (c) => tabsOf(`import { adSlot } from '@gecko-ui-kit/components'

adSlot(cell, {
  size: 'infeed',${c.lazy ? '' : '\n  lazy: false,                    // ask right away'}
  load: () => ${c.kind === 'html'
    ? "({ html: '<a href=\"/promo/surf\" class=\"my-promo\">…</a>' }),   // links get rel=\"sponsored noopener\""
    : `({
    image: '/ads/surf-school.jpg', href: '/go/surf-school',
    brand: 'Bamboo Bay Surf School', title: 'First wave or your money back',
    text: 'Two-hour lessons for beginners every morning at Kata.', cta: 'Book a lesson',
  })`},
})`, '<div class="cell"></div>'),
      },
    ],
    api: [
      ['adSlot(el, opts)', 'Options: <code>size, load, fallback, lazy, margin, label, target, index, words, onImpression, onClick, onLoad, onError</code>. <code>size</code>: <code>leaderboard</code>, <code>mobile-banner</code>, <code>rectangle</code> (default), <code>skyscraper</code>, <code>billboard</code>, <code>infeed</code> or <code>{ w, h }</code>. <code>load(info)</code> returns (or resolves to) <code>{ html }</code>, <code>{ image, href, title, alt, text, brand, cta }</code> or <code>null</code>. <code>fallback</code>: <code>null</code> (fold away), a creative, or <code>{ href, text, sub }</code> for the house panel. <code>margin</code>: how near before it asks (<code>200px</code>).'],
      ['slot.loaded · slot.state · slot.creative', '<code>state</code>: <code>waiting</code>, <code>loading</code>, <code>shown</code>, <code>fallback</code> or <code>empty</code>.'],
      ['slot.reload() · slot.update(opts) · slot.destroy()', '<code>reload()</code> asks for a new ad (its impression can count again).'],
      ['info', '<code>{ size, fit, index, creative, house, slot, href, event }</code> is Passed to every callback. <code>fit</code> is the size shown now (<code>mobile-banner</code> for a narrow leaderboard, <code>fluid</code> for a narrow billboard).'],
      ['words', '<code>{ ad, sponsored, loading, advertise, advertiseSub }</code>: every text, for other languages.'],
      ['--gk-ad-min', 'The smallest height of an infeed card (260px).'],
    ],
    notes: '<p>The “Ad” / “Sponsored” tag is real text, so everyone can tell an ad from the listings. Every link in an ad gets <code>rel="sponsored noopener"</code> (also links inside your own <code>html</code>). The impression follows the common viewability rule: at least half of the ad on screen for one second without a break, not counted while the tab is hidden, and only once per ad (again after <code>reload()</code>). A polite status says “Loading ad” while it waits. With reduced motion the shimmer stands still and the ad simply appears.</p>',
  },
  feed: {
    title: 'Listings with ads',
    lead: 'A grid of listing cards that <b>fits any screen</b>, with an ad card after the first few and then every few cards. Scroll to the end and the next page loads behind <b>skeleton cards</b>, then the new cards <b>rise in one after another</b>.',
    examples: [
      {
        title: 'Rentals near you',
        desc: 'Scroll down inside the page: four pages of listings, then the end. Turn “Load on scroll” off for a button.',
        stage: { height: 640, pad: true, center: false },
        controls: [
          { type: 'switch', key: 'auto', label: 'Load on scroll', value: true },
          { type: 'range', key: 'first', label: 'First ad after', min: 1, max: 8, step: 1, value: 3, unit: ' cards' },
          { type: 'range', key: 'every', label: 'Then an ad every', min: 0, max: 12, step: 1, value: 6, unit: ' cards' },
          { type: 'seg', key: 'layout', label: 'Layout', options: [['grid', 'Grid'], ['row', 'Rows']], value: 'grid' },
          { type: 'switch', key: 'fail', label: 'Page 2 fails once', value: false },
          { type: 'seg', key: 'lang', label: 'Language', options: [['en', 'English'], ['th', 'ไทย']], value: 'en' },
          { type: 'button', key: 'reset', label: 'Start again', icon: 'refresh', primary: true, run: (stage) => stage.__feed?.reset() },
        ],
        html: () => '<div class="cp-feed"></div>',
        mount: (stage, c) => {
          let failed = false;
          const feed = C.listingGrid(stage.querySelector('.cp-feed'), {
            auto: c.auto, adFirst: c.first, adEvery: c.every, layout: c.layout, min: 230,
            words: c.lang === 'th' ? FD_TH : undefined,
            load: async (page) => {
              await mkWait(900);
              if (c.fail && page === 2 && !failed) { failed = true; throw new Error('offline'); }
              if (page > 4) return [];
              return MK_ROWS.slice(0, 8).map((_, i) => MK_ROWS[(i + (page - 1) * 5) % MK_ROWS.length]).map((r) => ({ ...mkItem(r, c.lang, { photos: 3, page }), promoted: page === 1 && r[0] === 'surf-8' }));
            },
            loadAd: (n) => mkWait(600).then(() => mkAd(n)),
            ad: { fallback: { href: '#advertise', text: c.lang === 'th' ? 'ลงโฆษณาที่นี่' : 'Advertise here' } },
            onOpen: (id, e) => { e.preventDefault(); O.toast(`Open ${id}`); },
            onSave: (saved, id) => O.toast(saved ? `Saved ${id}` : `Removed ${id}`),
            onAdClick: (info) => { info.event.preventDefault(); O.toast(`Ad clicked: ${info.creative?.brand ?? 'house ad'}`); },
          });
          stage.__feed = feed;
          return () => { feed.destroy(); delete stage.__feed; };
        },
        code: (c) => tabsOf(`import { listingGrid } from '@gecko-ui-kit/components'

const feed = listingGrid(document.querySelector('#feed'), {
  load: async (page) => {                       // 1, 2, 3… ; [] = the end
    const res = await fetch(\`/api/listings?near=me&page=\${page}\`)
    if (!res.ok) throw new Error()              // shows “${c.lang === 'th' ? FD_TH.retry : 'Try again'}”
    return res.json()                           // [{ id, href, title, photos, price, rating… }]
  },${c.auto ? '' : '\n  auto: false,                                 // a “Load more” button'}${c.layout === 'row' ? "\n  layout: 'row'," : ''}
  card: { format: (n) => '฿' + n.toLocaleString() },
  loadAd: (n) => getAd('infeed', n),            // the n-th ad in the feed${c.first !== 3 ? `\n  adFirst: ${c.first},` : ''}${c.every !== 6 ? `\n  adEvery: ${c.every},${c.every === 0 ? '                                 // only one ad' : ''}` : ''}
  ad: { fallback: { href: '/advertise', text: 'Advertise here' } },${c.lang === 'th' ? `\n  words: ${FD_TH_LIT},` : ''}${c.fail ? '\n  // a failed page shows a message with “Try again”' : ''}
  onOpen: (id, e) => { e.preventDefault(); router.push('/rent/' + id) },
  onSave: (saved, id) => api.save(id, saved),
  onAdImpression: (info) => track('ad_view', info.index),
})

feed.reset()   // new search: start from page 1`, '<div id="feed"></div>'),
      },
    ],
    api: [
      ['listingGrid(el, opts)', 'Options: <code>items, load, auto, margin, skeletons, layout, min, card, render, loadAd, adFirst, adEvery, ad, words, onSave, onOpen, onLoad, onAdImpression, onAdClick</code>. <code>items</code>: listings on hand (page 1). <code>load(page)</code> → a promise of the next page’s listings (<code>[]</code> = the end). <code>auto</code> (on): load near the end, else a “Load more” button. <code>min</code>: smallest card width (240). <code>card</code>: options for every <code>listingCard</code>; <code>render(item, i)</code>: your own markup. <code>loadAd(n)</code>: the n-th ad (see Ad slot); <code>adFirst</code> (3), <code>adEvery</code> (6; 0 = one ad).'],
      ['feed.items · feed.page · feed.loading · feed.done · feed.cards · feed.ads', 'Read what is on screen.'],
      ['feed.more() · feed.append(items) · feed.reset(items?) · feed.destroy()', '<code>reset()</code> empties it and loads page 1 again (or shows the items you pass).'],
      ['words', '<code>{ more, loading, end, error, retry, loaded, empty }</code>: every text, for other languages.'],
      ['--gk-lgrid-gap', 'The space between cards (16px).'],
    ],
    notes: '<p>The grid is a list (<code>role="list"</code>); each card and ad is a list item, so screen readers can say how many there are. While a page loads the grid is <code>aria-busy</code> and the skeleton cards are hidden from them; when it arrives a polite status says “8 more listings loaded”, and at the end “You have seen everything”. Focus never moves on its own. With reduced motion the cards appear without rising and the skeletons stand still.</p>',
  },
  boost: {
    title: 'Boost a listing',
    lead: 'A seller pays to promote a listing. Pick a package and a coloured rim <b>stretches across to it</b>; the preview card gains its <b>Promoted tag with a shine</b>, two bars grow to show the extra views, and the button becomes “Boost for ฿99”. Paying shows busy, then done.',
    examples: [
      {
        title: 'Promote your scooter',
        desc: 'Choose a package (← → work too), then pay. Switch the payment to fail to see it come back.',
        stage: { height: 620, pad: true, center: false },
        controls: [
          { type: 'seg', key: 'value', label: 'Chosen at first', options: [['', 'None'], ['7d', '7 days']], value: '7d' },
          { type: 'seg', key: 'start', label: 'Starts', options: [['today', 'Today'], ['tomorrow', 'Tomorrow'], ['monday', 'Next Monday']], value: 'today' },
          { type: 'switch', key: 'preview', label: 'Preview card', value: true },
          { type: 'seg', key: 'pay', label: 'Payment', options: [['ok', 'Goes through'], ['fail', 'Fails']], value: 'ok' },
          { type: 'seg', key: 'lang', label: 'Language', options: [['en', 'English'], ['th', 'ไทย']], value: 'en' },
        ],
        html: () => '<div class="cp-bo"></div>',
        mount: (stage, c) => {
          const th = c.lang === 'th';
          const b = C.boostPicker(stage.querySelector('.cp-bo'), {
            plans: th ? MK_PLANS_TH : MK_PLANS, value: c.value || null, start: boStart(c.start), format: mkBaht,
            locale: th ? 'th-TH' : 'en-GB', words: th ? BO_TH : undefined,
            listing: c.preview ? { ...mkItem(MK_ROWS[0], c.lang, { photos: 3 }), badges: [] } : null,
            onBuy: async () => { await mkWait(1400); if (c.pay === 'fail') throw new Error('declined'); O.toast(th ? 'โปรโมตแล้ว' : 'Your listing is promoted', { tone: 'good' }); },
          });
          return () => b.destroy();
        },
        code: (c) => tabsOf(`import { boostPicker } from '@gecko-ui-kit/components'

boostPicker(document.querySelector('#boost'), {
  plans: [
    { id: '3d', days: 3, price: 49, note: ${q(c.lang === 'th' ? MK_PLANS_TH[0].note : MK_PLANS[0].note)}, reach: 2 },
    { id: '7d', days: 7, price: 99, note: ${q(c.lang === 'th' ? MK_PLANS_TH[1].note : MK_PLANS[1].note)}, tag: ${q(c.lang === 'th' ? 'ยอดนิยม' : 'Popular')}, reach: 3 },
    { id: '30d', days: 30, price: 299, note: ${q(c.lang === 'th' ? MK_PLANS_TH[2].note : MK_PLANS[2].note)}, tag: ${q(c.lang === 'th' ? 'คุ้มที่สุด' : 'Best value')}, reach: 4 },
  ],${c.value ? `\n  value: '${c.value}',` : ''}
  start: ${BO_START_CODE[c.start]},${c.preview ? '\n  listing: myListing,                  // listingCard() options for the preview' : ''}
  format: (n) => '฿' + n.toLocaleString(),${c.lang === 'th' ? `\n  locale: 'th-TH',\n  words: ${BO_TH_LIT},` : ''}
  onChange: (id) => console.log('plan', id),
  onBuy: async (plan) => {                // busy until it settles
    const res = await fetch('/api/boost', { method: 'POST', body: JSON.stringify({ listing: myListing.id, plan: plan.id }) })
    if (!res.ok) throw new Error()        // ${c.pay === 'fail' ? 'like now: ' : ''}the button shakes, “${c.lang === 'th' ? BO_TH.failed : 'That did not go through. Try again.'}”
  },
})`, '<div id="boost"></div>'),
      },
    ],
    api: [
      ['boostPicker(el, opts)', 'Options: <code>plans, value, listing, start, format, locale, formatDate, words, onChange, onBuy</code>. <code>plans</code>: <code>[{ id, days, price, note, tag, reach }]</code> (<code>reach</code>: how many times more views, for the bars). <code>value</code>: the chosen id (<code>null</code> = none yet). <code>listing</code>: <code>listingCard()</code> options for the preview (leave out for no preview). <code>start</code>: a Date or <code>\'2026-12-08\'</code> (today).'],
      ['boost.value · boost.plan · boost.set(id)', '<code>set</code> does not call <code>onChange</code> (pass <code>{ silent: false }</code> to).'],
      ['boost.setStart(date) · boost.update(opts) · boost.card · boost.destroy()', '<code>update</code> takes new plans, listing or words. <code>card</code> is the preview’s <code>bindListing</code> handle.'],
      ['onChange(id, plan) · onBuy(plan)', '<code>onBuy</code> may return a promise: the button is busy until it settles; throwing, rejecting or <code>false</code> means it failed.'],
      ['words', '<code>{ plans, days, perDay, starts, ends, total, buy, pick, busy, done, failed, preview, reach, now, boosted }</code>: every text, for other languages.'],
    ],
    notes: '<p>The packages are a <code>radiogroup</code> of real buttons with <code>role="radio"</code>: Tab reaches the chosen one, the arrow keys (and Home / End) move the choice, and each one’s price per day and note are its description. The pay button stays focusable while busy (<code>aria-busy</code>, <code>aria-disabled</code>) and a status says “Processing…”, then “Boosted” or why it failed. With reduced motion the rim jumps, the bars and the tag simply appear.</p>',
  },


  adbook: {
    title: 'Ad booking',
    lead: 'An advertiser books a spot on your site in three steps on one card: <b>tap a spot on a small map of the page</b> (a soft highlight glides to it and it glows), <b>pick the days</b> on a calendar where sold-out days are struck through and nearly-full days say “1 left”, and watch the <b>total roll</b> to days × price before pressing Book.',
    examples: [
      {
        title: 'Book a spot on the listings site',
        desc: 'Pick a spot, then a first and a last day. A range may not run over a sold-out day and must be at least the minimum. Make the window narrow: the map moves above the calendar.',
        stage: { height: 560, pad: true, center: false },
        controls: [
          { type: 'range', key: 'min', label: 'Minimum days', min: 1, max: 7, step: 1, value: 3 },
          { type: 'seg', key: 'cap', label: 'Ads per spot per day', options: [['1', 'One'], ['3', 'Three']], value: '3' },
          { type: 'switch', key: 'server', label: 'Free days come from a server (slow)', value: false },
          { type: 'seg', key: 'lang', label: 'Language', options: [['en', 'English'], ['th', 'ไทย']], value: 'en' },
        ],
        html: () => '<div class="cp-adb"></div>',
        mount: (stage, c) => {
          const cap = +c.cap, th = c.lang === 'th';
          const ab = C.adBooking(stage.querySelector('.cp-adb'), {
            placements: ADB_SPOTS[c.lang], capacity: cap, minDays: c.min, format: mkBaht,
            booked: c.server ? (id) => mkWait(700).then(() => adbBooked(id, cap)) : (id) => adbBooked(id, cap),
            value: { placement: 'feed' }, locale: th ? 'th-TH' : 'en-GB', words: th ? ADB_TH : undefined,
            onBook: async (d) => { await mkWait(900); O.toast(th ? `จอง ${d.placement.label} ${d.days} วันแล้ว · ${mkBaht(d.total)}` : `${d.placement.label} booked for ${d.days} days · ${mkBaht(d.total)}`, { tone: 'good' }); },
          });
          return () => ab.destroy();
        },
        code: (c) => tabsOf(`import { adBooking } from '@gecko-ui-kit/components'

adBooking(document.querySelector('#ad-space'), {
  placements: [
${adbSpotsCode(c.lang)}
  ],
  booked: ${c.server ? '(spot) => fetch(`/api/ads/${spot}/sold`).then((r) => r.json()),' : '(spot) => soldDays[spot],'}   // ['2026-12-12', …] or { '2026-12-12': 2 }${c.cap !== '1' ? `\n  capacity: ${c.cap},                    // ads that can share a spot on one day` : ''}${c.min !== 1 ? `\n  minDays: ${c.min},` : ''}
  value: { placement: 'feed' },
  format: (n) => '฿' + n.toLocaleString(),${c.lang === 'th' ? `\n  locale: 'th-TH',\n  words: ${ADB_TH_LIT},` : ''}
  onBook: (order) => fetch('/api/ads/book', { method: 'POST', body: JSON.stringify(order) }),
  // order = { placement, from, to, days, total }
})`, '<div id="ad-space"></div>'),
      },
      {
        title: 'Two spots, set from code',
        desc: 'Only the spots you pass are drawn. The buttons call <code>set()</code>; turn on “Server says no” to see a booking fail.',
        stage: { height: 540, pad: true, center: false },
        controls: [
          { type: 'switch', key: 'fail', label: 'Server says no', value: false },
          { type: 'button', key: 'week', label: 'Banner, next week', icon: 'calendar', primary: true, run: (stage) => stage.__ab?.set({ placement: 'top', from: mkDay(14), to: mkDay(18) }) },
          { type: 'button', key: 'clear', label: 'Clear', icon: 'close', run: (stage) => stage.__ab?.set(null) },
        ],
        html: () => '<div class="cp-adb"></div><p class="cp-adb-out"></p>',
        mount: (stage, c) => {
          const out = stage.querySelector('.cp-adb-out');
          const show = (v, x) => { out.textContent = `value: ${JSON.stringify(v)}${x ? ` · ${x.days} days · ${mkBaht(x.total)}` : ''}`; };
          const ab = C.adBooking(stage.querySelector('.cp-adb'), {
            placements: ADB_SPOTS.en.filter((p) => p.id === 'top' || p.id === 'feed'), booked: (id) => adbBooked(id, 1), format: mkBaht,
            onChange: show,
            onBook: async () => { await mkWait(800); return !c.fail; },
          });
          show(ab.value);
          stage.__ab = ab;
          return () => { ab.destroy(); delete stage.__ab; };
        },
        code: (c) => tabsOf(`import { adBooking } from '@gecko-ui-kit/components'

const ab = adBooking(document.querySelector('#ad-space'), {
  placements: [
${adbSpotsCode('en', ['top', 'feed'])}
  ],
  booked: (spot) => soldDays[spot],
  format: (n) => '฿' + n.toLocaleString(),
  onChange: (value, { days, total }) => showSummary(value, days, total),
  onBook: async (order) => {
    const res = await fetch('/api/ads/book', { method: 'POST', body: JSON.stringify(order) })
    return res.ok${c.fail ? '                       // false → the button shakes and says it failed' : ''}
  },
})

ab.set({ placement: 'top', from: '2026-12-22', to: '2026-12-26' })
ab.value   // { placement: 'top', from: '2026-12-22', to: '2026-12-26' }
ab.total   // 6000
ab.set(null)`, '<div id="ad-space"></div>'),
      },
    ],
    api: [
      ['adBooking(el, { placements, value, booked, capacity, minDays, maxDays, min, max, locale, weekStart, format, words, onChange, onBook })', '<code>placements</code>: <code>{ id, label, price, size, area, capacity }</code>, <code>area</code> is <code>top</code>, <code>side</code>, <code>feed</code> or <code>bottom</code>. <code>booked(id)</code> returns the sold dates as an array (a date twice = 2 sold) or a map <code>{ date: n }</code>, or a promise of either. <code>capacity</code> (1): ads per spot per day. <code>min</code> (today) / <code>max</code>: days that can be booked.'],
      ['onChange(value, { days, total, placement }) · onBook({ placement, from, to, days, total })', '<code>value</code> is <code>{ placement, from, to }</code> (dates as <code>YYYY-MM-DD</code>). <code>onBook</code> may return a promise; <code>false</code> or a rejection shows the failed state.'],
      ['ab.value · ab.total · ab.days · ab.set(value) · ab.update(opts) · ab.refresh() · ab.go(month | ±1) · ab.destroy()', '<code>set</code> does not call <code>onChange</code>; <code>set(null)</code> clears. <code>refresh()</code> asks <code>booked()</code> again.'],
      ['words: { label, map, dates, perDay, left, soldOut, count, times, total, pickPlace, pickStart, pickEnd, short, long, blocked, cleared, loading, book, booking, booked, failed, … }', 'Every text, for other languages.'],
    ],
    notes: '<p>The spots are toggle buttons with their price in their name; arrow keys walk between them. The calendar days are buttons too: arrow keys move day by day, Page Up / Page Down month by month, and a sold-out day says so to screen readers. The hint under the total is a polite status. With reduced motion the highlight jumps, the band and the total just change.</p>',
  },
  reviews: {
    title: 'Review summary',
    lead: 'The big average with stars <b>filled to the exact fraction</b>, how many reviews there are and five bars that <b>grow to their share</b> when they scroll into view. Each bar is a button: <b>tap it to show only those reviews</b>, tap it again to show all. Optional sub-scores sit under it as small meters.',
    examples: [
      {
        title: 'Reviews of a listing',
        desc: 'Tap a bar to filter the reviews under it; the other bars dim. Tap it again to clear.',
        stage: { height: 560, pad: true, center: false },
        controls: [
          { type: 'seg', key: 'set', label: 'Listing', options: [['bike', 'Scooter shop'], ['camera', 'Camera rental'], ['fresh', 'New listing']], value: 'bike' },
          { type: 'switch', key: 'aspects', label: 'Sub-scores', value: true },
          { type: 'seg', key: 'bar', label: 'Numbers', options: [['count', 'Count'], ['percent', 'Percent']], value: 'count' },
          { type: 'switch', key: 'filter', label: 'Bars filter', value: true },
          { type: 'seg', key: 'lang', label: 'Language', options: [['en', 'English'], ['th', 'ไทย']], value: 'en' },
        ],
        html: () => '<div class="cp-rvs"><div class="cp-rvs-sum"></div><div class="cp-rvs-list"></div></div>',
        mount: (stage, c) => {
          const list = stage.querySelector('.cp-rvs-list');
          const rs = C.reviewSummary(stage.querySelector('.cp-rvs-sum'), {
            counts: RVS_SETS[c.set].counts, aspects: c.aspects ? rvsAspects(c.set, c.lang) : [], barText: c.bar, filterable: c.filter,
            words: c.lang === 'th' ? RVS_TH : undefined, onFilter: (s) => rvsList(list, s, c.lang),
          });
          rvsList(list, null, c.lang);
          return () => rs.destroy();
        },
        code: (c) => {
          const a = RVS_SETS[c.set].aspects;
          return tabsOf(`import { reviewSummary } from '@gecko-ui-kit/components'

reviewSummary(document.querySelector('#reviews'), {
  counts: { ${[5, 4, 3, 2, 1].map((k) => `${k}: ${RVS_SETS[c.set].counts[k]}`).join(', ')} },   // or reviews: [{ stars: 5 }, …]${c.aspects ? `\n  aspects: [\n${a.map(([en, th, s]) => `    { label: ${q(c.lang === 'th' ? th : en)}, score: ${s} },`).join('\n')}\n  ],` : ''}${c.bar !== 'count' ? "\n  barText: 'percent'," : ''}${c.filter ? '\n  onFilter: (stars) => showReviews(stars),   // null = all' : '\n  filterable: false,'}${c.lang === 'th' ? `\n  words: ${RVS_TH_LIT},` : ''}
})`, '<div id="reviews"></div>');
        },
      },
      {
        title: 'New reviews come in',
        desc: 'Add a review: the bars glide to their new share, the average counts to its new number and the stars refill.',
        stage: { height: 300, pad: true, center: false },
        controls: [
          { type: 'range', key: 'stars', label: 'Stars of the new review', min: 1, max: 5, step: 1, value: 5, unit: '★' },
          { type: 'button', key: 'add', label: 'Add a review', icon: 'plus', primary: true, run: (stage, c) => { const r = stage.__rs; if (!r) return; stage.__counts = { ...stage.__counts, [c.stars]: stage.__counts[c.stars] + 1 }; r.update({ counts: stage.__counts }); } },
          { type: 'button', key: 'reset', label: 'Start again', icon: 'refresh', run: (stage) => { stage.__counts = { 5: 3, 4: 2, 3: 1, 2: 0, 1: 1 }; stage.__rs?.update({ counts: stage.__counts }); } },
        ],
        html: () => '<div class="cp-rvs-sum"></div>',
        mount: (stage) => {
          stage.__counts = { 5: 3, 4: 2, 3: 1, 2: 0, 1: 1 };
          const rs = C.reviewSummary(stage.querySelector('.cp-rvs-sum'), { counts: stage.__counts });
          stage.__rs = rs;
          return () => { rs.destroy(); delete stage.__rs; };
        },
        code: (c) => tabsOf(`import { reviewSummary } from '@gecko-ui-kit/components'

const rs = reviewSummary(document.querySelector('#reviews'), { counts })

// a ${c.stars}★ review was posted
counts[${c.stars}] += 1
rs.update({ counts })`, '<div id="reviews"></div>'),
      },
    ],
    api: [
      ['reviewSummary(el, { counts | reviews, average, aspects, aspectMax, filter, filterable, barText, locale, words, onFilter })', '<code>counts</code>: <code>{ 5: n, 4: n, … }</code>, or <code>reviews</code>: <code>[{ stars }]</code>. <code>average</code>: your own (default: from the counts). <code>aspects</code>: <code>[{ label, score }]</code> out of <code>aspectMax</code> (5). <code>barText</code>: <code>count</code> or <code>percent</code>. <code>filterable</code> (on): bars are buttons.'],
      ['rs.filter · rs.value · rs.setFilter(n | null) · rs.update(opts) · rs.average · rs.total · rs.destroy()', '<code>setFilter</code> does not call <code>onFilter</code>. <code>update</code> glides to new numbers.'],
      ['words: { label, reviews, outOf, filterBy, bar, showing, all, aspects, aspect }', 'Every text, for other languages.'],
    ],
    notes: '<p>The stars are one image named “4.7 out of 5 stars”. The bars are toggle buttons (<code>aria-pressed</code>) named like “4 stars: 22 (17%)”; arrow keys move between them and a polite status says which reviews show. A bar with no reviews cannot be picked. The bars grow the first time the summary is on screen; with reduced motion they are just there.</p>',
  },
  share: {
    title: 'Share button',
    lead: 'On a phone it opens the <b>phone’s own share sheet</b>. Elsewhere a small panel pops out of the button: round buttons for LINE, Facebook, X and email <b>pop in one after another</b>, and under them the link with “Copy link”, whose icon <b>turns into a tick</b> as the word rolls to “Copied”.',
    examples: [
      {
        title: 'Share a listing',
        desc: 'Press Share. On a touch phone (with “On phones”) the system sheet opens instead of the panel.',
        stage: { height: 300, center: true, replay: false },
        controls: [
          { type: 'seg', key: 'look', label: 'Button', options: [['', 'Soft'], ['primary', 'Primary'], ['icon', 'Icon only']], value: '' },
          { type: 'seg', key: 'native', label: 'Phone share sheet', options: [['mobile', 'On phones'], ['always', 'Wherever it exists'], ['never', 'Never']], value: 'mobile' },
          { type: 'select', key: 'targets', label: 'Targets', options: [['all', 'All five'], ['th', 'LINE, Facebook, copy'], ['copy', 'Copy link only']], value: 'all' },
          { type: 'seg', key: 'align', label: 'Panel', options: [['start', 'Start'], ['center', 'Center'], ['end', 'End']], value: 'start' },
          { type: 'seg', key: 'lang', label: 'Language', options: [['en', 'English'], ['th', 'ไทย']], value: 'en' },
        ],
        html: (c) => `<div class="cp-shr-card"><span class="cp-shr-img">${icon('moto')}</span><span class="cp-shr-txt"><b>Honda Click 125</b><small>${c.lang === 'th' ? 'เชียงใหม่ · ฿250 / วัน' : 'Chiang Mai · ฿250 / day'}</small></span>`
          + `${O.shareBtn({ iconOnly: c.look === 'icon', variant: c.look === 'icon' ? '' : c.look, words: c.lang === 'th' ? SHR_TH : undefined })}</div>`,
        mount: (stage, c) => {
          const th = c.lang === 'th';
          const sh = O.shareButton(stage.querySelector('[data-share]'), {
            url: 'https://gecko.example/l/honda-click-125', title: th ? 'Honda Click 125 ให้เช่าที่เชียงใหม่' : 'Honda Click 125 for rent in Chiang Mai',
            text: th ? 'คันนี้น่าเช่า ฿250 / วัน' : 'Found this one, ฿250 a day',
            targets: SHR_TARGETS[c.targets], native: SHR_NATIVE[c.native], align: c.align, words: th ? SHR_TH : undefined,
            onShare: (t) => { if (t !== 'copy') O.toast(th ? `แชร์ไปที่ ${t}` : `Shared to ${t}`, { icon: 'send' }); },
          });
          return () => sh.destroy();
        },
        code: (c) => {
          const btn = `shareBtn(${obj({ iconOnly: c.look === 'icon', variant: c.look === 'icon' ? '' : c.look }) || ''})`;
          return tabsOf(`import { shareBtn, shareButton } from '@gecko-ui-kit/overlays'

box.innerHTML = ${btn}
shareButton(box.querySelector('[data-share]'), {
  url: \`https://gecko.example/l/honda-click-125\`,
  title: ${q(c.lang === 'th' ? 'Honda Click 125 ให้เช่าที่เชียงใหม่' : 'Honda Click 125 for rent in Chiang Mai')},${c.targets !== 'all' ? `\n  targets: ${lit(SHR_TARGETS[c.targets])},` : ''}${c.native !== 'mobile' ? `\n  native: ${c.native === 'always' ? 'true,               // the system sheet wherever the browser has one' : 'false,              // always the panel'}` : ''}${c.align !== 'start' ? `\n  align: '${c.align}',` : ''}${c.lang === 'th' ? `\n  words: ${SHR_TH_LIT},` : ''}
  onShare: (target) => track('share', target),   // 'line' | 'facebook' | 'x' | 'email' | 'copy' | 'native'
})`, O.shareBtn({ iconOnly: c.look === 'icon', variant: c.look === 'icon' ? '' : c.look, words: c.lang === 'th' ? SHR_TH : undefined }));
        },
      },
      {
        title: 'Your own target',
        desc: 'Add a target with its own link and glyph, here “Text message” with an <code>sms:</code> link. The page link and title come from the boxes.',
        stage: { height: 300, center: true, replay: false },
        controls: [
          { type: 'text', key: 'url', label: 'Link', value: 'https://gecko.example/l/tent-for-4' },
          { type: 'text', key: 'title', label: 'Title', value: 'Tent for 4 · Pai' },
          { type: 'switch', key: 'copy', label: 'Copy link row', value: true },
        ],
        html: () => `<div class="cp-shr-card"><span class="cp-shr-img">${icon('home')}</span><span class="cp-shr-txt"><b>Tent for 4</b><small>Pai · ฿120 / night</small></span>${O.shareBtn({ variant: 'primary' })}</div>`,
        mount: (stage, c) => {
          const sh = O.shareButton(stage.querySelector('[data-share]'), {
            url: c.url, title: c.title, native: false,
            targets: ['line', { id: 'sms', label: 'Text message', icon: SHR_SMS, href: (d) => `sms:?&body=${encodeURIComponent(`${d.title} ${d.url}`)}` }, 'email', ...(c.copy ? ['copy'] : [])],
          });
          return () => sh.destroy();
        },
        code: (c) => tabsOf(`import { shareBtn, shareButton } from '@gecko-ui-kit/overlays'

box.innerHTML = shareBtn({ variant: 'primary' })
shareButton(box.querySelector('[data-share]'), {
  url: \`${c.url.replace(/[\x60$\\]/g, '')}\`,
  title: ${q(c.title)},
  targets: [
    'line',
    { id: 'sms', label: 'Text message', icon: phoneSVG,
      href: (d) => 'sms:?&body=' + encodeURIComponent(d.title + ' ' + d.url) },
    'email',${c.copy ? "\n    'copy'," : ''}
  ],
})`, O.shareBtn({ variant: 'primary' })),
      },
    ],
    api: [
      ['shareBtn({ url, title, text, label, iconOnly, variant, size, words }) → HTML', 'A share button. <code>bindAll(root)</code> / <code>bindShares(root)</code> wires every <code>[data-share]</code> inside (the link rides on <code>data-share-url</code>).'],
      ['shareButton(el, { url, title, text, targets, native, align, reset, words, onShare, onOpen, onClose })', '<code>url</code> / <code>title</code> / <code>text</code>: strings or functions (default: this page). <code>targets</code>: <code>line</code>, <code>facebook</code>, <code>x</code>, <code>email</code>, <code>copy</code> in your order, or your own <code>{ id, label, href, icon }</code>. <code>native</code>: <code>\'mobile\'</code> (touch screens), <code>true</code> or <code>false</code>.'],
      ['sh.open({ native }) · sh.close() · sh.isOpen · sh.update(opts) · sh.destroy()', '<code>open({ native: false })</code> always opens the panel.'],
      ['SHARE_TARGETS · SHARE_GLYPHS', 'The link builders and the glyphs, to reuse or extend.'],
      ['words: { share, title, line, facebook, x, email, copy, copied, failed, announce }', 'Every text, for other languages.'],
    ],
    notes: '<p>The panel is a labelled dialog; the targets are real links (they open in a new tab; email opens the mail app), arrow keys move between them and Esc closes. “Copied” is said once by a polite status. The glyphs are simple drawings of our own, not the brands’ logos. With reduced motion the panel just appears.</p>',
  },
  filters: {
    title: 'Filter bar',
    lead: 'Filters for search results: each button <b>opens a small panel</b> (a tick list, a price range, a place search, a calendar) and then <b>says its value</b> (“Price · ฿200–800”). Chosen values become <b>chips that shrink away</b> when removed, and the result count <b>rolls digit by digit</b>. On a phone it is one “Filters (3)” button that opens <b>one bottom sheet</b> with everything.',
    examples: [
      {
        title: 'Rentals in Thailand',
        desc: 'Open a filter, change it and watch the count roll. Remove chips to undo. Make the window narrow (760px or less) for the phone sheet.',
        stage: { height: 460, pad: true, center: false, replay: false },
        controls: [
          { type: 'range', key: 'inline', label: 'Buttons before “More”', min: 2, max: 6, step: 1, value: 4 },
          { type: 'switch', key: 'chips', label: 'Chips', value: true },
          { type: 'switch', key: 'count', label: 'Live result count', value: true },
          { type: 'seg', key: 'lang', label: 'Language', options: [['en', 'English'], ['th', 'ไทย']], value: 'en' },
        ],
        html: () => '<div class="cp-fbr"><div class="cp-fbr-bar"></div><div class="cp-fbr-grid"></div></div>',
        mount: (stage, c) => {
          const grid = stage.querySelector('.cp-fbr-grid'), th = c.lang === 'th';
          const start = { price: [200, 800], city: 'chiang-mai' };
          const fb = O.filterBar(stage.querySelector('.cp-fbr-bar'), {
            filters: fbrFilters(c.lang), value: start, inline: c.inline, chips: c.chips, locale: th ? 'th-TH' : 'en-GB',
            count: c.count ? async (v) => { await mkWait(350); return FBR_ITEMS.filter((it) => fbrMatch(v, it)).length; } : null,
            words: th ? FBR_TH : undefined,
            onChange: (v) => fbrGrid(grid, v, c.lang),
            onApply: (v) => O.toast(th ? `ใช้ตัวกรอง ${Object.keys(v).length} อย่าง` : `${Object.keys(v).length} filters applied`, { icon: 'filter' }),
          });
          fbrGrid(grid, fb.value, c.lang);
          return () => fb.destroy();
        },
        code: (c) => tabsOf(`import { filterBar } from '@gecko-ui-kit/overlays'

filterBar(document.querySelector('#filters'), {
  filters: [
    { id: 'type', type: 'options', label: ${q(FBR_T[c.lang].type)}, options: [{ value: 'bike', label: ${q(FBR_T[c.lang].types[0][1])}, count: 16 }, …] },
    { id: 'price', type: 'range', label: ${q(FBR_T[c.lang].price)}, min: 0, max: 1500, step: 50, format: (n) => '฿' + n, histogram: […] },
    { id: 'city', type: 'search', label: ${q(FBR_T[c.lang].city)}, options: [{ value: 'chiang-mai', label: ${q(c.lang === 'th' ? 'เชียงใหม่' : 'Chiang Mai')} }, …] },
    { id: 'when', type: 'dates', label: ${q(FBR_T[c.lang].when)}, min: today },
    { id: 'deliver', type: 'toggle', label: ${q(FBR_T[c.lang].deliver)} },
    { id: 'instant', type: 'toggle', label: ${q(FBR_T[c.lang].instant)} },
  ],
  value: { price: [200, 800], city: 'chiang-mai' },${c.inline !== 4 ? `\n  inline: ${c.inline},                      // the rest go under “More”` : ''}${c.chips ? '' : '\n  chips: false,'}${c.count ? "\n  count: (filters) => fetch('/api/search/count?' + toQuery(filters)).then((r) => r.json()),   // → 128" : ''}${c.lang === 'th' ? `\n  locale: 'th-TH',\n  words: ${FBR_TH_LIT},` : ''}
  onChange: (filters) => loadResults(filters),
  onApply: (filters) => scrollToResults(),       // the “Show … results” button
})`, '<div id="filters"></div>'),
      },
      {
        title: 'Set from code',
        desc: 'Fill the filters from a saved search or a link with <code>set()</code>, and empty them with <code>clear()</code>.',
        stage: { height: 300, pad: true, center: false, replay: false },
        controls: [
          { type: 'seg', key: 'multi', label: 'Category', options: [['multi', 'Tick several'], ['one', 'Pick one']], value: 'multi' },
          { type: 'button', key: 'saved', label: 'Bikes in Chiang Mai under ฿400', icon: 'filter', primary: true, run: (stage) => stage.__fb?.set({ type: stage.__multi ? ['bike'] : 'bike', city: 'chiang-mai', price: [0, 400] }) },
          { type: 'button', key: 'clear', label: 'Clear', icon: 'close', run: (stage) => stage.__fb?.clear() },
        ],
        html: () => '<div class="cp-fbr"><div class="cp-fbr-bar"></div><p class="cp-fbr-out"></p></div>',
        mount: (stage, c) => {
          const out = stage.querySelector('.cp-fbr-out'), multi = c.multi === 'multi';
          const show = (v) => { out.textContent = `value: ${JSON.stringify(v)}`; };
          const fb = O.filterBar(stage.querySelector('.cp-fbr-bar'), {
            filters: fbrFilters('en', multi),
            count: async (v) => { await mkWait(300); return FBR_ITEMS.filter((it) => fbrMatch({ ...v, type: v.type == null ? undefined : [].concat(v.type) }, it)).length; },
            onChange: show,
          });
          stage.__fb = fb; stage.__multi = multi; show(fb.value);
          return () => { fb.destroy(); delete stage.__fb; };
        },
        code: (c) => tabsOf(`import { filterBar } from '@gecko-ui-kit/overlays'

const fb = filterBar(document.querySelector('#filters'), {
  filters: [
    { id: 'type', type: 'options', label: 'Category', options: [/* … */]${c.multi === 'one' ? ', multi: false' : ''} },
    // …
  ],
  count: (filters) => countResults(filters),
})

fb.set({ type: ${c.multi === 'one' ? "'bike'" : "['bike']"}, city: 'chiang-mai', price: [0, 400] })   // no onChange
fb.value   // { type: ${c.multi === 'one' ? "'bike'" : "['bike']"}, price: [0, 400], city: 'chiang-mai' }
fb.clear()                                                   // calls onChange({})`, '<div id="filters"></div>'),
      },
    ],
    api: [
      ['filterBar(el, { filters, value, inline, count, delay, chips, locale, words, onChange, onApply })', '<code>filters</code>: <code>{ id, type, label, … }</code> with <code>type</code> <code>options</code> (<code>options</code>, <code>multi</code>), <code>range</code> (<code>min</code>, <code>max</code>, <code>step</code>, <code>format</code>, <code>histogram</code>), <code>search</code> (<code>options</code> with <code>sub</code>, <code>placeholder</code>), <code>dates</code> (<code>min</code>, <code>max</code>, <code>minDays</code>) or <code>toggle</code> (<code>hint</code>); <code>picker</code> passes extra options to the range slider or the calendar. <code>inline</code> (4): buttons before “More”. <code>count(value)</code> → a number or a promise, asked <code>delay</code> (300) ms after the last change.'],
      ['value: { [id]: value }', 'Only filters with a value: <code>options</code> → an array (or one value with <code>multi: false</code>), <code>range</code> → <code>[low, high]</code>, <code>search</code> → the option value, <code>dates</code> → <code>{ start, end }</code>, <code>toggle</code> → <code>true</code>.'],
      ['fb.value · fb.set(value) · fb.clear() · fb.open(id?) · fb.close() · fb.refresh() · fb.count · fb.update(opts) · fb.destroy()', '<code>set</code> does not call <code>onChange</code>; <code>clear</code> does. <code>open()</code> with no id opens the sheet.'],
      ['words: { label, filters, more, moreTitle, clear, clearAll, apply, show, results, remove, search, noMatch, on }', 'Every text, for other languages.'],
    ],
    notes: '<p>Each filter button says its value and whether its panel is open (<code>aria-expanded</code>); toggles are toggle buttons. Panels are labelled dialogs: tick lists are checkboxes, the place search is a combobox with arrow keys and Enter, and Esc closes. Each chip is a button named “Remove ฿200–฿800”; focus moves to the next one. The count is a polite live region. The phone switch follows <code>config.mobile</code> from <code>@gecko-ui-kit/overlays</code>. With reduced motion chips and numbers just change.</p>',
  },

  photos: {
    title: 'Photo order',
    lead: 'The photos of one listing in a grid you arrange. <b>Drag a photo</b> and the others glide out of its way; the first one is the <b>cover</b>, and “Make cover” <b>flies</b> any photo there. Removing one <b>shrinks it away</b> with an Undo chip. New photos show a <b>progress bar</b> on their tile while they upload, and a Retry button if it fails.',
    examples: [
      {
        title: 'Listing photos',
        desc: 'A scooter for rent in Chiang Mai. Drag to reorder (long-press on a phone), press the star to make a cover, the bin to remove (then Undo). Add photos with the + tile or the button. Keyboard: arrows, Alt + arrows, or Enter to pick up.',
        stage: { height: 400, pad: true, center: false },
        controls: [
          { type: 'range', key: 'max', label: 'Most photos', min: 4, max: 12, step: 1, value: 8 },
          { type: 'seg', key: 'up', label: 'Upload', options: [['ok', 'Works'], ['flaky', 'Fails once'], ['none', 'None']], value: 'ok' },
          { type: 'range', key: 'undo', label: 'Undo for', min: 0, max: 8, step: 1, value: 5, unit: ' s' },
          { type: 'switch', key: 'cover', label: 'First is the cover', value: true },
          { type: 'seg', key: 'lang', label: 'Language', options: [['en', 'English'], ['th', 'ไทย']], value: 'en' },
          { type: 'button', key: 'add', label: 'Add a photo', icon: 'image', primary: true, run: (stage) => stage.__po?.add([phoFile()]) },
          { type: 'button', key: 'many', label: 'Add three', icon: 'plus', run: (stage) => stage.__po?.add([phoFile(), phoFile(), phoFile()]) },
        ],
        html: () => '<div class="cp-pho"><div class="cp-pho-grid"></div><div class="cp-pho-val"><small>Value (in order)</small><ol></ol></div></div>',
        mount: (stage, c) => {
          const out = stage.querySelector('.cp-pho-val ol');
          const po = C.photoOrder(stage.querySelector('.cp-pho-grid'), {
            value: PHO_LISTING, max: c.max, undo: c.undo * 1000, cover: c.cover,
            upload: c.up === 'none' ? null : phoUpload(c.up === 'flaky'),
            words: c.lang === 'th' ? PHO_TH : undefined,
            onChange: (list) => { out.innerHTML = phoNames(list); },
          });
          out.innerHTML = phoNames(po.photos);
          stage.__po = po;
          return () => { po.destroy(); delete stage.__po; };
        },
        code: (c) => tabsOf(`import { photoOrder } from '@gecko-ui-kit/components'

const photos = photoOrder(document.querySelector('#photos'), {
  value: listing.photos,            // [{ id, url, name }] — [0] is the cover${c.max !== 10 ? `\n  max: ${c.max},` : ''}${c.up === 'none' ? '\n  // no upload: new photos keep a local URL until you save the form' : `\n  upload: (file, onProgress) => api.uploadPhoto(file, onProgress),   // → Promise<url>${c.up === 'flaky' ? '\n  onError: (photo) => console.warn(photo.name, \'failed\'),   // its tile shows Retry' : ''}`}${c.undo !== 5 ? `\n  undo: ${c.undo * 1000},${c.undo === 0 ? '                         // no Undo chip' : ''}` : ''}${c.cover ? '' : '\n  cover: false,                     // no cover badge or “Make cover”'}${c.lang === 'th' ? `\n  words: ${PHO_TH_LIT},` : ''}
  onChange: (list) => save({ photos: list }),
})

photos.add(fileList)   // e.g. from your own button
photos.photos          // the value, in order`, '<div id="photos"></div>'),
      },
      {
        title: 'Limits and friendly errors',
        desc: 'Starts empty. Only JPEG or PNG up to 2 MB, at most 3 photos. Try the buttons: the + tile shakes and a sentence says why.',
        stage: { height: 300, pad: true, center: false },
        controls: [
          { type: 'range', key: 'size', label: 'Biggest file', min: 1, max: 10, step: 1, value: 2, unit: ' MB' },
          { type: 'seg', key: 'accept', label: 'Accept', options: [['image/jpeg,image/png', 'JPEG + PNG'], ['image/*', 'Any picture']], value: 'image/jpeg,image/png' },
          { type: 'seg', key: 'ratio', label: 'Tile shape', options: [['4 / 3', '4:3'], ['1', 'Square']], value: '4 / 3' },
          { type: 'button', key: 'big', label: 'A 12 MB photo', icon: 'image', run: (stage) => stage.__po?.add([new File([new Uint8Array(12 * 1024 * 1024)], 'IMG_4031.jpg', { type: 'image/jpeg' })]) },
          { type: 'button', key: 'pdf', label: 'A PDF', icon: 'file', run: (stage) => stage.__po?.add([new File(['%PDF'], 'rental-contract.pdf', { type: 'application/pdf' })]) },
          { type: 'button', key: 'ok', label: 'A good photo', icon: 'check', primary: true, run: async (stage) => { const f = await phoPng(); stage.__po?.add([f]); } },
        ],
        html: () => '<div class="cp-pho-grid"></div>',
        mount: (stage, c) => {
          const po = C.photoOrder(stage.querySelector('.cp-pho-grid'), { max: 3, maxSize: c.size, accept: c.accept, upload: phoUpload(false) });
          po.el.style.setProperty('--gk-pord-ratio', c.ratio);
          stage.__po = po;
          return () => { po.destroy(); delete stage.__po; };
        },
        code: (c) => tabsOf(`import { photoOrder } from '@gecko-ui-kit/components'

photoOrder(document.querySelector('#photos'), {
  max: 3,
  maxSize: ${c.size},                       // MB${c.accept !== 'image/*' ? `\n  accept: ${q(c.accept)},` : ''}
  upload: uploadPhoto,
  onReject: (file, reason) => track('photo_rejected', reason),   // 'type' | 'size' | 'count'
})`, '<div id="photos"></div>', c.ratio !== '4 / 3' ? `#photos { --gk-pord-ratio: ${c.ratio}; }   /* square tiles */` : ''),
      },
    ],
    api: [
      ['photoOrder(el, { value, max, accept, maxSize, upload, undo, cover, words, onChange, onReject, onError })', '<code>value</code>: <code>[{ id, url, name }]</code> in order, <code>[0]</code> is the cover (other keys are kept). <code>max</code> (10), <code>accept</code> (<code>image/*</code>), <code>maxSize</code> (10 MB). <code>upload(file, onProgress, { signal })</code> → a promise of the URL (or <code>{ url, id }</code>); none keeps a local URL. <code>undo</code> (5000 ms; 0 = none). <code>cover</code> (on).'],
      ['po.photos · po.items · po.busy', '<code>photos</code>: the value (uploaded ones, in order). <code>items</code>: every tile with <code>status</code> (uploading, done, error) and <code>progress</code>.'],
      ['po.set(photos) · po.add(files) · po.remove(id) · po.move(id, index) · po.makeCover(id) · po.retry(id) · po.undo() · po.open() · po.destroy()', '<code>set</code> with the same list does nothing, so a framework can pass the value back in.'],
      ['--gk-pord-size · --gk-pord-ratio · --gk-pord-gap', 'Smallest tile width (120px), tile shape (4 / 3), gap (10px).'],
      ['words: { add, empty, hint, cover, makeCover, remove, removed, undo, retry, failed, uploading, tooBig, wrongType, tooMany, … }', 'Every text, for other languages.'],
    ],
    notes: '<p>The grid is a list with one tab stop: arrow keys move between photos, <b>Alt + arrows</b> move the photo, <b>Enter</b> picks it up and puts it down (Esc puts it back), <b>Delete</b> removes it. A polite status line says what happened (“moved to 2 of 5”, “now the cover”, upload done or failed). On touch screens a long press picks a photo up, so the page still scrolls. With reduced motion photos jump to their place.</p>',
  },
  adstats: {
    title: 'Ad stats',
    lead: 'How a promoted listing is doing, on one card: impressions, clicks, click rate and spend <b>count up</b> with a <b>▲ / ▼ change</b> against the last period, a small chart whose line <b>draws itself in</b> (point at it for each day), and the campaign’s days on a bar that <b>fills</b>.',
    examples: [
      {
        title: 'Promoted listing',
        desc: 'A boosted scooter listing in Phuket. Point at the chart (or Tab to it and use the arrows). Try Pause, and “New numbers” to watch the counts and the chart morph.',
        stage: { height: 520, pad: true },
        controls: [
          { type: 'seg', key: 'len', label: 'Campaign', options: [['7', '7 days'], ['14', '14 days'], ['30', '30 days']], value: '14' },
          { type: 'seg', key: 'clicks', label: 'Clicks as', options: [['bars', 'Bars'], ['line', 'Line']], value: 'bars' },
          { type: 'switch', key: 'money', label: 'Spend and cost per click', value: true },
          { type: 'switch', key: 'prev', label: 'Compare with last period', value: true },
          { type: 'seg', key: 'lang', label: 'Language', options: [['en', 'English'], ['th', 'ไทย']], value: 'en' },
          { type: 'button', key: 'again', label: 'New numbers', icon: 'refresh', primary: true, run: (stage) => { const s = stage.__ad; if (!s) return; s.seed = (s.seed * 7 + 3) % 97 + 1; const d = adsData(s.len, s.seed, 0.7 + Math.random() * 0.7); s.api.update({ daily: d.daily }); } },
        ],
        html: () => '<div class="cp-ads"></div>',
        mount: (stage, c) => {
          const d = adsData(+c.len);
          const daily = c.money ? d.daily : d.daily.map(({ spend, ...r }) => r);
          const api = C.adStats(stage.querySelector('.cp-ads'), {
            title: c.lang === 'th' ? 'บูสต์: Honda Click 125' : 'Boost: Honda Click 125', sub: c.lang === 'th' ? 'ภูเก็ต · ป่าตอง' : 'Phuket · Patong',
            daily, previous: c.prev ? (c.money ? d.previous : { impressions: d.previous.impressions, clicks: d.previous.clicks }) : null,
            start: d.start, end: d.end, clicksAs: c.clicks, format: ADS_BAHT, actions: ['pause', 'extend'],
            words: c.lang === 'th' ? ADS_TH : undefined, date: c.lang === 'th' ? ADS_TH_DATE : undefined,
            onAction: (id, ad) => {
              if (id === 'extend') { const e = new Date(`${ad.opts.end}T00:00`); e.setDate(e.getDate() + 3); const end = `${e.getFullYear()}-${String(e.getMonth() + 1).padStart(2, '0')}-${String(e.getDate()).padStart(2, '0')}`; return new Promise((r) => setTimeout(r, 700)).then(() => { ad.update({ end }); O.toast(c.lang === 'th' ? 'ขยายเวลาอีก 3 วัน' : 'Extended by 3 days', { tone: 'good' }); }); }
              return new Promise((r) => setTimeout(r, 600));
            },
          });
          stage.__ad = { api, len: +c.len, seed: 7 };
          return () => { api.destroy(); delete stage.__ad; };
        },
        code: (c) => tabsOf(`import { adStats } from '@gecko-ui-kit/components'

const ad = adStats(document.querySelector('#boost'), {
  title: ${q(c.lang === 'th' ? 'บูสต์: Honda Click 125' : 'Boost: Honda Click 125')}, sub: ${q(c.lang === 'th' ? 'ภูเก็ต · ป่าตอง' : 'Phuket · Patong')},
  daily: stats.daily,              // [{ date: '2026-12-01', impressions: 820, clicks: 31${c.money ? ', spend: 74' : ''} }, …]${c.prev ? `\n  previous: { impressions: 9480, clicks: 294${c.money ? ', spend: 948' : ''} },   // the ${c.len} days before` : ''}
  start: '${adsData(+c.len).start}', end: '${adsData(+c.len).end}',   // ${c.len} days${c.clicks !== 'bars' ? "\n  clicksAs: 'line'," : ''}${c.money ? "\n  format: (n) => '฿' + n.toLocaleString(),   // money" : ''}
  actions: ['pause', 'extend'],
  onAction: (id) => api.campaign(boost.id, id),   // a promise: the button waits; pause ↔ resume flips the status${c.lang === 'th' ? `\n  date: (d) => d.toLocaleDateString('th-TH', { day: 'numeric', month: 'short' }),\n  words: ${ADS_TH_LIT},` : ''}
})

ad.update({ daily: fresh.daily })   // counts from where it was, the chart morphs`, '<div id="boost"></div>'),
      },
      {
        title: 'Every status',
        desc: 'Before it starts, while it runs, when it is paused and after it ends. The money tiles leave when there is no spend; the chart can go too.',
        stage: { height: 380, pad: true },
        controls: [
          { type: 'seg', key: 'st', label: 'Status', options: [['scheduled', 'Scheduled'], ['running', 'Running'], ['paused', 'Paused'], ['ended', 'Ended']], value: 'running' },
          { type: 'switch', key: 'chart', label: 'Chart', value: false },
        ],
        html: () => '<div class="cp-ads cp-ads--sm"></div>',
        mount: (stage, c) => {
          const base = adsData(7, 11);
          const shift = { scheduled: 3 + 4, running: 0, paused: 0, ended: -9 }[c.st];
          const move = (iso, k) => { const d = new Date(`${iso}T00:00`); d.setDate(d.getDate() + k); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
          const api = C.adStats(stage.querySelector('.cp-ads'), {
            title: 'Camping set · Khao Yai', daily: c.st === 'scheduled' ? [] : base.daily.map(({ spend, ...r }) => r), chart: c.chart,
            start: move(base.start, shift), end: move(base.end, shift), status: c.st === 'paused' ? 'paused' : null, actions: ['pause'],
          });
          return () => api.destroy();
        },
        code: (c) => tabsOf(`import { adStats } from '@gecko-ui-kit/components'

adStats(document.querySelector('#camp'), {
  title: 'Camping set · Khao Yai',
  daily: ${c.st === 'scheduled' ? '[],                    // nothing yet' : 'stats.daily,'}${c.chart ? '' : '\n  chart: false,'}
  start: campaign.start, end: campaign.end,   // ${c.st === 'paused' ? 'running dates…' : `today is ${c.st === 'scheduled' ? 'before the start' : c.st === 'ended' ? 'after the end' : 'in between'}: “${{ scheduled: 'Scheduled', running: 'Running', ended: 'Ended' }[c.st]}”`}${c.st === 'paused' ? "\n  status: 'paused',             // …but you paused it" : ''}
  actions: ['pause'],              // Pause / Resume (hidden when scheduled or ended)
})`, '<div id="camp"></div>'),
      },
    ],
    api: [
      ['adStats(el, { title, sub, daily, previous | compare, spend, start, end, today, status, actions, clicksAs, chart, format, number, date, words, onAction })', '<code>daily</code>: <code>[{ date, impressions, clicks, spend? }]</code>. <code>previous</code>: totals of the period before (or <code>compare</code>: rows like <code>daily</code>). <code>spend</code>: a total (else the sum of daily spend). <code>status</code>: <code>running</code>, <code>paused</code>, <code>ended</code>, <code>scheduled</code> (null = from the dates). <code>actions</code>: <code>pause</code>, <code>extend</code> or <code>{ id, label, icon, primary }</code>. <code>clicksAs</code>: <code>bars</code> or <code>line</code>. <code>format(n)</code>: money.'],
      ['onAction(id, ad)', 'May return a promise: the button shows a spinner and waits (a refusal shakes it). After <code>pause</code> / <code>resume</code> the status flips unless it returns <code>false</code>.'],
      ['ad.totals · ad.status · ad.update(opts) · ad.destroy()', '<code>totals</code>: <code>{ impressions, clicks, ctr, spend?, cpc? }</code>. <code>update</code> counts numbers from where they were and morphs the chart.'],
      ['--gk-ads-c · --gk-ads-c2 · --gk-ads-h', 'Impressions colour (accent), clicks colour (teal), chart height (120px).'],
      ['words: { title, impressions, clicks, ctr, spend, cpc, vs, status: {…}, day, left, startsIn, ran, actions: {…}, point, summary }', 'Every text, for other languages.'],
    ],
    notes: '<p>The numbers are a description list; each change says “up 12% vs previous period” to screen readers, not just an arrow. The chart is one tab stop with a summary as its name; the arrow keys read each day aloud. The campaign bar is a <code>progressbar</code> with “Day 4 of 7, 3 days left” as its text. Cost per click is the one number where going down is green. With reduced motion the numbers and the chart are simply there.</p>',
  },
  seller: {
    title: 'Seller badge',
    lead: 'Who you would rent from, at a glance: photo or initials, a <b>Verified</b> mark that explains itself, a <b>“Top lender”</b> tag, rating, rentals and how fast they reply. When it comes into view the <b>tick draws itself</b> and the <b>numbers count up</b>, once.',
    examples: [
      {
        title: 'On a listing page',
        desc: 'The compact row under a listing’s title. Point at (or Tab to) the blue seal for what was checked.',
        stage: { height: 220, center: true },
        controls: [
          { type: 'switch', key: 'verified', label: 'Verified', value: true },
          { type: 'switch', key: 'level', label: 'Top lender', value: true },
          { type: 'seg', key: 'pic', label: 'Picture', options: [['initials', 'Initials'], ['photo', 'Photo']], value: 'initials' },
          { type: 'select', key: 'reply', label: 'Replies', options: SLR_REPLY, value: '30' },
          { type: 'seg', key: 'lang', label: 'Language', options: [['en', 'English'], ['th', 'ไทย']], value: 'en' },
        ],
        html: (c) => `<div class="cp-slr-listing"><small>${c.lang === 'th' ? 'ให้เช่าโดย' : 'Rented out by'}</small>${C.sellerBadge(slrOpts(c, 'row'))}</div>`,
        mount: (stage) => { const s = C.bindSellers(stage); return () => s.forEach((x) => x.destroy()); },
        code: (c) => tabsOf(`import { sellerBadge, bindAll } from '@gecko-ui-kit/components'

box.innerHTML = sellerBadge(${slrCode(c, 'row')})
bindAll(box)   // the tick draws and the numbers count when it comes into view`, C.sellerBadge(slrOpts(c, 'row'))),
      },
      {
        title: 'Profile card',
        desc: 'Bigger, with a Contact button and a Follow heart (its server call may fail: the heart goes back).',
        stage: { height: 400, center: true },
        controls: [
          { type: 'seg', key: 'acts', label: 'Buttons', options: [['both', 'Contact + Follow'], ['contact', 'Contact'], ['none', 'None']], value: 'both' },
          { type: 'switch', key: 'level', label: 'Top lender', value: true },
          { type: 'switch', key: 'verified', label: 'Verified', value: true },
          { type: 'seg', key: 'pic', label: 'Picture', options: [['initials', 'Initials'], ['photo', 'Photo']], value: 'photo' },
        ],
        html: () => '<div class="cp-slr-card"></div>',
        mount: (stage, c) => {
          const s = C.bindSeller(stage.querySelector('.cp-slr-card'), {
            ...slrOpts({ ...c, reply: 30, lang: 'en' }, 'card'),
            onContact: () => O.toast('Opening a chat with Somchai', { icon: 'chat' }),
            onFollow: (on) => new Promise((r) => setTimeout(r, 300)).then(() => { if (on) O.toast('You follow Somchai now', { icon: 'heart' }); }),
          });
          return () => s.destroy();
        },
        code: (c) => tabsOf(`import { bindSeller } from '@gecko-ui-kit/components'

bindSeller(document.querySelector('#owner'), ${slrCode({ ...c, reply: 30, lang: 'en' }, 'card', [
  ...(c.acts !== 'none' ? ['onContact: () => openChat(owner.id)'] : []),
  ...(c.acts === 'both' ? ['onFollow: (on) => api.follow(owner.id, on)   // a failed promise puts the heart back'] : []),
])})`, C.sellerBadge(slrOpts({ ...c, reply: 30, lang: 'en' }, 'card'))),
      },
    ],
    api: [
      ['sellerBadge({ name, photo, initials, tone, href, verified, level, location, rating, reviews, rentals, reply, since, layout, actions, following, words, cls }) → HTML', '<code>layout</code>: <code>row</code> or <code>card</code>. <code>level</code>: <code>top</code> (or any key you add to <code>words.levels</code>). <code>reply</code>: minutes (60 → “Replies within an hour”) or your own text. <code>since</code>: a year or a date. <code>actions</code> (card): <code>[\'contact\', \'follow\']</code> by default, or <code>{ id, label, icon, primary }</code>.'],
      ['bindSeller(el, { …badge options, onContact, onFollow, onAction })', 'Wires one badge (or builds it in an empty element). <code>onFollow(on)</code> may return a promise; if it fails the heart goes back. Returns <code>{ following, setFollowing(on), update(opts), destroy() }</code>.'],
      ['bindAll(root) · bindSellers(root)', 'Wire every <code>.gk-slr</code> inside <code>root</code>. Buttons also send a bubbling <code>seller:action</code> event (<code>detail: { id, on }</code>).'],
      ['--gk-slr-c · --gk-slr-lvl', 'Seal colour (accent) and level colour (amber).'],
      ['words: { verified, verifiedHint, levels: { top }, rating, reviews, rentals, since, reply, contact, follow, following, ratingOf }', 'Every text, for other languages; <code>reviews</code> / <code>rentals</code> may be functions of the number (plurals).'],
    ],
    notes: '<p>The builder is a pure function (it works on a server); the numbers are already there in the HTML and only count up after <code>bindAll</code>, so nothing is lost without JavaScript. The seal is one tab stop whose name is “Verified: Identity and phone number checked”; its card shows on hover and on keyboard focus. The rating reads “Rated 4.9 out of 5, 128 reviews”. With reduced motion nothing moves.</p>',
  },
  report: {
    title: 'Report listing',
    lead: 'A calm two-step dialog to report a listing. Pick a reason (the card <b>lights up</b> and its <b>tick draws</b>), add details, screenshots and an email if you like, and send. The panels <b>slide</b> and the dialog’s <b>height glides</b> between steps; a refusal <b>shakes</b>; success <b>draws a tick</b> and says thank you.',
    examples: [
      {
        title: 'Report a listing',
        desc: 'A listing card with a quiet “Report listing” link. Try sending without a reason, “Something else” with too few words, and the server that fails once.',
        stage: { height: 260, center: true },
        controls: [
          { type: 'seg', key: 'look', label: 'Look', options: [['link', 'Link'], ['button', 'Button']], value: 'link' },
          { type: 'seg', key: 'need', label: 'Details needed for', options: [['other', '“Something else”'], ['all', 'Every reason'], ['none', 'Never']], value: 'other' },
          { type: 'switch', key: 'files', label: 'Screenshots', value: true },
          { type: 'switch', key: 'email', label: 'Ask for an email', value: false },
          { type: 'seg', key: 'server', label: 'Server', options: [['ok', 'Answers'], ['fail', 'Fails once']], value: 'ok' },
          { type: 'switch', key: 'once', label: 'Becomes “Reported”', value: true },
          { type: 'seg', key: 'lang', label: 'Language', options: [['en', 'English'], ['th', 'ไทย']], value: 'en' },
        ],
        html: (c) => `<article class="cp-rpt-card"><img src="${PHO_LISTING[0].url}" alt=""><div><b>Honda Click 125</b><small>${c.lang === 'th' ? 'เชียงใหม่ · ฿250 / วัน' : 'Chiang Mai · ฿250 / day'}</small><span class="cp-rpt-slot"></span></div></article>`,
        mount: (stage, c) => {
          const rb = O.reportButton(stage.querySelector('.cp-rpt-slot'), {
            look: c.look, once: c.once, subject: 'Honda Click 125 · Chiang Mai',
            requireDetails: c.need === 'all' ? true : c.need === 'none' ? false : ['other'],
            allowFiles: c.files, askEmail: c.email, onSubmit: rptSend(c.server),
            words: c.lang === 'th' ? RPT_TH : undefined,
            onResult: (r) => { if (r) O.toast(`${c.lang === 'th' ? 'ส่งแล้ว' : 'Sent'}: ${r.reason}${r.files?.length ? ` + ${r.files.length} ${c.lang === 'th' ? 'ภาพ' : r.files.length === 1 ? 'screenshot' : 'screenshots'}` : ''}`, { tone: 'good' }); },
          });
          return () => rb.destroy();
        },
        code: (c) => tabsOf(`import { reportButton } from '@gecko-ui-kit/overlays'

reportButton(document.querySelector('#report'), {${c.look !== 'link' ? "\n  look: 'button'," : ''}
  subject: 'Honda Click 125 · Chiang Mai',${c.need === 'all' ? '\n  requireDetails: true,          // every reason needs a description' : c.need === 'none' ? '\n  requireDetails: false,         // details are always optional' : ''}${c.files ? '\n  allowFiles: true,              // up to 3 screenshots' : ''}${c.email ? '\n  askEmail: true,' : ''}${c.once ? '\n  once: true,                    // then a disabled “Reported”' : ''}
  onSubmit: ${c.server === 'fail' ? `async (data) => {                 // a failed send keeps the dialog open
    const res = await fetch('/api/reports', { method: 'POST', body: JSON.stringify({ listing: listing.id, ...data }) })
    if (!res.ok) throw 'Could not send it. Please try again.'   // a string is shown as the error
  },` : `(data) => api.report(listing.id, data),   // { reason, details${c.files ? ', files' : ''}${c.email ? ', email' : ''} }; a rejection shows an error`}${c.lang === 'th' ? `\n  words: ${RPT_TH_LIT},` : ''}
})`, `<div id="report"></div>\n<!-- or your own: <button id="report" type="button">Report listing</button> -->`),
      },
      {
        title: 'Your own reasons',
        desc: 'The same dialog for a lender reporting a renter, opened from code; the promise gives you what was sent (or null).',
        stage: { height: 230, center: true },
        controls: [
          { type: 'range', key: 'min', label: 'Shortest description', min: 0, max: 60, step: 10, value: 20, unit: ' chars' },
          { type: 'range', key: 'close', label: 'Thank-you stays', min: 0, max: 5, step: 1, value: 3, unit: ' s' },
        ],
        html: () => `<div class="cp-rpt-own"><button type="button" class="gk-btn">${icon('flag')}<span>Report renter</span></button><pre class="cp-rpt-out">result: –</pre></div>`,
        mount: (stage, c) => {
          const b = stage.querySelector('button'), outEl = stage.querySelector('pre');
          const open = async () => {
            const r = await O.reportDialog({
              anchor: b, reasons: RPT_RENTER, minLength: c.min, autoClose: c.close * 1000,
              words: { title: 'Report a renter', sub: 'Booking #GK-2041 · Anna K.' },
            });
            outEl.textContent = `result: ${r ? JSON.stringify(r, null, 1).replace(/\n\s*/g, ' ') : 'null'}`;
          };
          b.addEventListener('click', open);
          return () => b.removeEventListener('click', open);
        },
        code: (c) => tabsOf(`import { reportDialog } from '@gecko-ui-kit/overlays'

const result = await reportDialog({
  anchor: button,
  reasons: [
    { id: 'noshow', label: 'Didn’t show up', hint: 'Missed the pick-up and did not answer' },
    { id: 'damage', label: 'Brought it back damaged' },
    { id: 'late', label: 'Very late return' },
    { id: 'rude', label: 'Rude or unsafe' },
    { id: 'other', label: 'Something else' },
  ],${c.min !== 20 ? `\n  minLength: ${c.min},` : ''}${c.close !== 3 ? `\n  autoClose: ${c.close * 1000},${c.close === 0 ? '               // stays until Close' : ''}` : '\n  autoClose: 3000,'}
  words: { title: 'Report a renter', sub: 'Booking #GK-2041 · Anna K.' },
})
// → { reason: 'damage', details: '…' } or null when closed`, '<button type="button" class="gk-btn">Report renter</button>'),
      },
    ],
    api: [
      ['reportDialog({ reasons, subject, reason, details, requireDetails, minLength, maxLength, allowFiles, maxFiles, accept, maxSize, askEmail, email, onSubmit, autoClose, anchor, words }) → Promise', 'Resolves with <code>{ reason, details, files?, email? }</code> once sent, or <code>null</code> when closed. <code>reasons</code>: <code>[{ id, label, hint }]</code> (default: scam, photos, price, prohibited, spam, other). <code>requireDetails</code> (<code>[\'other\']</code>; <code>true</code> = all). <code>minLength</code> (20), <code>maxLength</code> (500). <code>onSubmit(data)</code> may return a promise (reject with a string to show your own words). <code>autoClose</code> (2600 ms; 0 = stays). The promise has <code>.close()</code>.'],
      ['reportButton(el, { look, once, onResult, …dialog options })', 'A “Report listing” link (<code>look: \'button\'</code> for a button) that opens it; <code>once</code> turns it into “Reported”. Returns <code>{ open(), reported, destroy() }</code>.'],
      ['words: { title, sub, question, reasons: { scam: { label, hint } … }, details, minHint, tooShort, files, email, next, back, send, sending, failed, doneTitle, doneText, button, reported, … }', 'Every text, for other languages.'],
    ],
    notes: '<p>The reasons are a real <code>radiogroup</code>: arrow keys move and choose, Enter on the chosen one goes on. Errors are written next to the field (<code>aria-invalid</code>, <code>role="alert"</code>), not only shaken. Back keeps everything typed. Ctrl / ⌘ + Enter in the box sends. Esc or the scrim closes it (with <code>bindEscape()</code>); a report already on its way still finishes. On phones it is a bottom sheet. With reduced motion steps switch without sliding.</p>',
  },

  /* ======================================================================= buttons › qty */
  qty: {
    title: 'Add → quantity',
    lead: 'The add-to-cart button that <b>stretches open</b> into <b>− 1 +</b> when you press it: the word fades, the − slides out, the + spins in and the number <b>rolls</b> like a meter. At the lowest amount the − <b>turns into a bin</b>, and pressing it folds the box back into “Add”.',
    examples: [
      {
        title: 'Rental extras',
        desc: 'Press “Add”, then − and +. The total rolls with the odometer. With the keyboard: Enter on “Add”, then the arrow keys (or + and −). Screen readers hear “2 in cart” after each change.',
        stage: { height: 360 },
        controls: [
          { type: 'seg', key: 'variant', label: 'Style', options: [['primary', 'Primary'], ['dark', 'Dark'], ['soft', 'Soft']], value: 'primary' },
          { type: 'seg', key: 'size', label: 'Size', options: [['sm', 'Small'], ['', 'Medium'], ['lg', 'Large']], value: 'sm' },
          { type: 'range', key: 'max', label: 'Most per item', min: 1, max: 9, step: 1, value: 4 },
          { type: 'switch', key: 'bin', label: 'Bin at the last one', value: true },
          { type: 'seg', key: 'lang', label: 'Language', options: [['en', 'English'], ['th', 'ไทย']], value: 'en' },
          { type: 'switch', key: 'rm', label: 'Reduced motion', value: false },
        ],
        html: (c) => `<div class="cp-qb"><b class="cp-qb__title">${esc(QB_T[c.lang].title)}</b>${QB_ITEMS[c.lang].map(([id, name, ic, price, n]) => `<div class="cp-qb__row" data-price="${price}"><span class="cp-qb__ico">${icon(ic)}</span><span class="cp-qb__text"><b>${esc(name)}</b><small>${qbBaht(price)} ${esc(QB_T[c.lang].per)}</small></span>${C.qtyBtn({ ...qbOpts(c, name, n), bin: c.bin, words: c.lang === 'th' ? QB_TH : undefined })}</div>`).join('')}<div class="cp-qb__total"><span>${esc(QB_T[c.lang].total)}</span><b class="cp-qb__sum">${qbBaht(50)}</b></div></div>`,
        mount: (stage, c) => {
          M.reduceMotion(c.rm ? true : null);
          const sum = stage.querySelector('.cp-qb__sum');
          const rows = [...stage.querySelectorAll('.cp-qb__row')];
          const total = () => rows.reduce((t, r) => t + (+r.dataset.price) * (r.querySelector('.gk-qty').__qty?.value || 0), 0);
          M.odometer(sum, total(), { format: qbBaht });
          const list = rows.map((r) => C.qtyButton(r.querySelector('.gk-qty'), { onChange: () => M.odometer(sum, total()) }));
          return () => { list.forEach((x) => x.destroy()); M.reduceMotion(null); };
        },
        code: (c) => {
          const [first] = QB_ITEMS.en, one = { ...qbOpts(c, first[1], first[4]) };
          return tabsOf(`import { qtyBtn, qtyButton, bindAll } from '@gecko-ui-kit/components'
import { odometer } from '@gecko-ui-kit/motion'
${c.rm ? "import { reduceMotion } from '@gecko-ui-kit/motion'\n\nreduceMotion(true)   // the faces swap and the number changes without rolling\n" : ''}${c.lang === 'th' ? `\nconst words = ${QB_TH_LIT.replace(/\n {2}/g, '\n')}\n` : ''}
const extras = [
  { id: 'helmet', name: 'Helmet', price: 50, qty: 1 },
  { id: 'poncho', name: 'Rain poncho', price: 20, qty: 0 },
  { id: 'holder', name: 'Phone holder', price: 30, qty: 0 },
  { id: 'camera', name: 'Action camera', price: 250, qty: 0 },
]
list.innerHTML = extras.map((x) => \`<div class="row">
  <b>\${x.name}</b> <small>฿\${x.price} / day</small>
  \${qtyBtn({ value: x.qty, item: x.name${obj({ max: c.max, size: c.size, variant: one.variant }) ? ', ' + obj({ max: c.max, size: c.size, variant: one.variant }).slice(2, -2) : ''}${c.bin ? '' : ', bin: false'}${c.lang === 'th' ? ', words' : ''} })}
</div>\`).join('')
bindAll(list)   // wires every .gk-qty inside

const showTotal = () => odometer(total, extras.reduce((t, x) => t + x.price * x.qty, 0), { format: (n) => '฿' + n.toLocaleString() })
list.querySelectorAll('.gk-qty').forEach((el, i) => qtyButton(el, {
  onChange: (n) => { extras[i].qty = n; showTotal() },
}))`, C.qtyBtn({ ...one, bin: c.bin, words: c.lang === 'th' ? QB_TH : undefined }));
        },
      },
      {
        title: 'Built in an empty element',
        desc: '<code>qtyButton(el, options)</code> builds it for you. <code>start</code> is what “Add” puts in, <code>step</code> how much each press moves it, and <code>format</code> writes the number (here “3 days”).',
        stage: { height: 220 },
        controls: [
          { type: 'text', key: 'label', label: 'Label', value: 'Add a day' },
          { type: 'range', key: 'start', label: 'Add puts in', min: 1, max: 3, step: 1, value: 1 },
          { type: 'range', key: 'max', label: 'Most', min: 3, max: 14, step: 1, value: 7 },
          { type: 'seg', key: 'unit', label: 'Number', options: [['', 'Plain'], ['days', '“3 days”']], value: 'days' },
          { type: 'switch', key: 'block', label: 'Full width', value: false },
        ],
        html: () => '<div class="cp-qb cp-qb--one"><div class="cp-qb__days"></div><small class="cp-note"></small></div>',
        mount: (stage, c) => {
          const note = stage.querySelector('.cp-note');
          const show = (n) => { note.textContent = `value: ${n}`; };
          const qb = C.qtyButton(stage.querySelector('.cp-qb__days'), {
            label: c.label, icon: 'calendar', start: c.start, max: c.max, block: c.block, variant: 'dark', size: 'lg',
            format: c.unit ? QB_T.en.days : undefined, onChange: show,
          });
          show(qb.value);
          return () => qb.destroy();
        },
        code: (c) => tabsOf(`import { qtyButton } from '@gecko-ui-kit/components'

const days = qtyButton(document.querySelector('#extra-days'), {
  label: ${q(c.label)}, icon: 'calendar', variant: 'dark', size: 'lg',
  start: ${c.start}, max: ${c.max},${c.block ? '\n  block: true,                 // fills the row' : ''}${c.unit ? "\n  format: (n) => (n === 1 ? '1 day' : `${n} days`)," : ''}
  onChange: (n) => booking.setExtraDays(n),
})
days.set(2)          // from your data (no onChange)
days.update({ max: 3 })   // e.g. the bike is booked again after 3 days`, '<div id="extra-days"></div>'),
      },
    ],
    api: [
      ['qtyBtn({ value, min, max, step, start, label, icon, item, size, variant, block, bin, disabled, format, words, cls, attrs })', "The HTML. <code>value</code> at <code>min</code> (0) shows “Add”. <code>start</code>: what “Add” puts in (<code>min + step</code>). <code>item</code>: names the buttons for screen readers (“Add Helmet”). <code>variant</code>: <code>'primary'</code> (default), <code>'dark'</code> or <code>'soft'</code>. <code>size</code>: <code>'sm'</code> <code>''</code> <code>'lg'</code>. <code>bin</code> (true): the − is a bin at the lowest amount. <code>format(n)</code>: the number's text."],
      ['qtyButton(el, { …same options, onChange })', 'Wires a <code>.gk-qty</code> (state read from the markup) or builds one inside an empty element. Called again on the same element it returns the same handle with the new options applied. <code>onChange(n, q)</code> after each press.'],
      ['q.value · q.open · q.set(n, { silent, animate }) · q.stepBy(±1) · q.update(opts) · q.destroy()', '<code>set()</code> does not call <code>onChange</code> unless <code>silent: false</code>; <code>min</code> folds it back. <code>update()</code> changes options in place (max, label, variant, disabled …).'],
      ['bindQtys(root) · bindAll(root)', '<code>bindAll</code> calls <code>bindQtys</code>, which wires every <code>.gk-qty</code> inside root and returns the handles.'],
      ['words: { add, less, more, remove, label, addItem(item), itemLabel(item), count(n), removed, max(n) }', 'Every text: the button names and what the polite status says.'],
      ['--gk-qty-h · .gk-qty--primary / --dark / --soft · .gk-qty--block', 'The height, the looks, and a full-width box.'],
    ],
    notes: '<p>When closed it is one real button (“Add”, or “Add Helmet” with <code>item</code>); open, it is a <code>role="group"</code> with a − and a + button around the number. The focus moves to + when it opens and back to “Add” when it folds, so the keyboard never lands on nothing. A polite status says “2 in cart” or “Removed”. At <code>max</code> the + is <code>aria-disabled</code> and a press gives a small nudge and says “The most is 4”. With reduced motion the faces swap and the number changes without rolling.</p>'
      + '<p>For a number without the “Add” step (nights, guests, people) use the <a href="#/forms/stepper">number stepper</a>.</p>',
  },

  /* ======================================================================= buttons › swipeconfirm */
  swipeconfirm: {
    title: 'Swipe to confirm',
    lead: 'Drag the handle <b>all the way</b> to confirm. A soft fill follows it and the words <b>fade and drift</b> as you go; let go early and it <b>springs back</b>. At the end it snaps home, a spinner turns while your request runs, then the track <b>floods with colour</b> and a tick draws itself.',
    examples: [
      {
        title: 'Return a bike',
        desc: 'Drag the handle to the end. With the keyboard: Tab to it, then hold Space (or Enter), or press → about five times. Pick what the pretend request does.',
        stage: { height: 300 },
        controls: [
          { type: 'seg', key: 'result', label: 'Request', options: [['ok', 'Goes through'], ['fail', 'Fails']], value: 'ok' },
          { type: 'range', key: 'busy', label: 'Request takes', min: 0, max: 3, step: 0.5, value: 1.5, unit: ' s' },
          { type: 'seg', key: 'tone', label: 'Colour', options: [['accent', 'Accent'], ['good', 'Good'], ['bad', 'Bad']], value: 'good' },
          { type: 'range', key: 'back', label: 'Back to start after', min: 0, max: 6, step: 1, value: 3, unit: ' s' },
          { type: 'seg', key: 'lang', label: 'Language', options: [['en', 'English'], ['th', 'ไทย']], value: 'en' },
          { type: 'switch', key: 'rm', label: 'Reduced motion', value: false },
        ],
        html: (c) => { const T = SC_T[c.lang]; return `<div class="cp-sc"><div class="cp-sc__head"><span class="cp-sc__ico">${icon('moto')}</span><span class="gk-cell__text"><b>${esc(T.bike)}</b><small>${esc(T.where)}</small></span></div><div class="cp-sc__row"><span>${esc(T.deposit)}</span><b>฿1,000</b></div><div class="cp-sc__swipe"></div><small class="cp-note">${esc(T.note)}</small></div>`; },
        mount: (stage, c) => {
          M.reduceMotion(c.rm ? true : null);
          const T = SC_T[c.lang];
          const s = C.swipeConfirm(stage.querySelector('.cp-sc__swipe'), {
            label: T.label, tone: c.tone, resetAfter: c.back * 1000, ...(T.words ? { words: T.words } : {}),
            onConfirm: () => {
              if (!c.busy) { if (c.result === 'ok') { say(T.ok, { tone: 'good', icon: 'check' }); return true; } say(T.failed, { tone: 'warn' }); return false; }
              return fakePay(c.result === 'ok', c.busy * 1000).then(() => say(T.ok, { tone: 'good', icon: 'check' }), (e) => { say(T.failed, { tone: 'warn' }); throw e; });
            },
          });
          return () => { s.destroy(); M.reduceMotion(null); };
        },
        code: (c) => {
          const T = SC_T[c.lang];
          return tabsOf(`import { swipeConfirm } from '@gecko-ui-kit/components'
${c.rm ? "import { reduceMotion } from '@gecko-ui-kit/motion'\n\nreduceMotion(true)   // it still follows your finger, but jumps back instead of springing\n" : ''}
const swipe = swipeConfirm(document.querySelector('#confirm-return'), {
  label: ${q(T.label)},${c.tone !== 'accent' ? `\n  tone: ${q(c.tone)},` : ''}${c.back ? `\n  resetAfter: ${c.back * 1000},          // back to the start after ${c.back} s` : '\n  // resetAfter: 0 → it stays “Confirmed”'}${T.words ? `\n  words: ${T.wordsCode},` : ''}
${c.busy ? `  // a promise: the spinner turns until it settles; throw (or return false) to spring back
  onConfirm: async () => {
    const r = await fetch('/api/rentals/2041/return', { method: 'POST' })   // the demo waits ${c.busy} s here
    if (!r.ok) throw new Error(r.status)${c.result === 'fail' ? '   // ← “Fails” is picked: the demo throws here' : ''}
  },` : `  onConfirm: () => ${c.result === 'ok' ? 'markReturned(rental)' : 'false   // ← “Fails” is picked: false springs back'},   // nothing to wait for: done at once`}
})`, '<div id="confirm-return"></div>');
        },
      },
      {
        title: 'Unlocks after the checks',
        desc: 'The swipe stays disabled until every box is ticked (<code>swipe.update({ disabled })</code>). <code>threshold</code> is how far you must drag before letting go still finishes the trip.',
        stage: { height: 330 },
        controls: [
          { type: 'range', key: 'threshold', label: 'Finishes when let go past', min: 0.6, max: 1, step: 0.05, value: 0.9 },
          { type: 'seg', key: 'h', label: 'Height', options: [['48', '48'], ['56', '56'], ['64', '64']], value: '56' },
          { type: 'button', key: 'reset', label: 'Reset', icon: 'refresh', run: (stage) => stage.querySelector('.cp-sc__swipe')?.__swc?.reset() },
        ],
        html: (c) => `<div class="cp-sc"><div class="cp-sc__checks">${SC_CHECKS.map(([id, label]) => `<label class="cp-sc__check">${C.chk(false, label, `data-c="${id}"`)}<span>${esc(label)}</span></label>`).join('')}</div><div class="cp-sc__swipe" style="--gk-swc-h:${c.h}px"></div></div>`,
        mount: (stage, c) => {
          const s = C.swipeConfirm(stage.querySelector('.cp-sc__swipe'), {
            label: 'Slide to close the rental', disabled: true, threshold: c.threshold,
            onConfirm: () => fakePay(true, 900).then(() => say('Rental closed', { tone: 'good', icon: 'check' })),
          });
          const sync = () => s.update({ disabled: stage.querySelectorAll('.cp-sc__check .gk-check[aria-checked="true"]').length < SC_CHECKS.length });
          C.bindChecks(stage, sync);
          return () => s.destroy();
        },
        code: (c) => tabsOf(`import { swipeConfirm, bindAll } from '@gecko-ui-kit/components'

bindAll(checks)   // the checkboxes
const swipe = swipeConfirm(document.querySelector('#close-rental'), {
  label: 'Slide to close the rental',
  disabled: true,${c.threshold !== 0.9 ? `\n  threshold: ${c.threshold},             // let go past ${Math.round(c.threshold * 100)}% and it finishes the trip` : ''}
  onConfirm: () => api.closeRental(rental.id),
})
checks.addEventListener('click', () => {
  const all = [...checks.querySelectorAll('.gk-check')].every((b) => b.getAttribute('aria-checked') === 'true')
  swipe.update({ disabled: !all })
})`, `<div id="checks">\n${SC_CHECKS.map(([id, label]) => `  <label>${C.chk(false, label)}<span>${label}</span></label>`).join('\n')}\n</div>\n<div id="close-rental"></div>`, c.h !== '56' ? `#close-rental .gk-swc { --gk-swc-h: ${c.h}px; }   /* the track's height (the handle follows) */` : ''),
      },
    ],
    api: [
      ['swipeConfirm(el, { label, onConfirm, resetAfter, threshold, tone, disabled, haptic, words, onCancel })', "Builds the track inside <code>el</code>. <code>onConfirm(s)</code> runs at the end: return a promise to show the spinner; throw, reject or return <code>false</code> and it shakes and springs back. <code>resetAfter</code> (0 = stays “Confirmed”), in ms. <code>threshold</code> (0.9): let go past this share and it finishes. <code>tone</code>: <code>'accent'</code> <code>'good'</code> <code>'bad'</code> <code>'warn'</code>. <code>onCancel(progress, s)</code> when let go early."],
      ['s.state · s.progress · s.confirm() · s.reset() · s.update(opts) · s.destroy()', "<code>state</code> is <code>'idle'</code>, <code>'busy'</code> or <code>'done'</code>; <code>progress</code> 0–1. <code>confirm()</code> finishes as if dragged (runs <code>onConfirm</code>). <code>update()</code> changes label, tone, disabled, words … in place."],
      ['words: { label, busy, done, failed, hint, value(pct) }', 'The words in the track, the hidden keyboard hint and what the handle says as it moves (“40%”).'],
      ['--gk-swc-h · --gk-swc-c · --gk-swc-ink', 'The height, and the colour and text colour once confirmed (set by <code>tone</code>).'],
    ],
    notes: '<p>The handle is a <code>role="slider"</code> named by the label, with <code>aria-valuenow</code> 0–100 and a hidden hint (<code>aria-describedby</code>) that tells keyboard users what to do: <b>hold Space or Enter</b> and it glides to the end in about a second (let go early and it springs back), or press <b>→</b> about five times (<b>←</b> goes back, <b>Esc</b> lets go; left half-way it springs back after two seconds). A polite status says “Confirming…”, “Confirmed” or the failure. The finger can scroll the page up and down from the handle; only a sideways drag moves it.</p>'
      + '<p><b>Swipe or hold?</b> <a href="#/motion/hold">Hold to confirm</a> counts time on a button that stays where it is: good for small destructive buttons in a row. Swipe to confirm counts distance on a wide track: good at the bottom of a phone screen for the one big step (return, hand over, pay out), and it can never fire from a tap or a scroll. With reduced motion the handle still follows your finger but jumps back instead of springing, the words stop shimmering and nothing bounces.</p>',
  },

  /* ======================================================================= buttons › togglegroup */
  togglegroup: {
    title: 'Toggle group',
    lead: 'Joined buttons that <b>stay pressed</b>. One at a time, a tinted highlight <b>slides</b> from the old choice to the new one; with <code>multiple</code> each one turns on by itself, its tint <b>grows in from the middle</b>, and pressed neighbours <b>join into one band</b>.',
    examples: [
      {
        title: 'One at a time',
        desc: 'How the bike is rented. The group is one Tab stop: the arrow keys move along it, Space or Enter presses.',
        stage: { height: 220 },
        controls: [
          { type: 'seg', key: 'size', label: 'Size', options: [['sm', 'Small'], ['', 'Medium'], ['lg', 'Large']], value: '' },
          { type: 'switch', key: 'empty', label: 'Can be left empty', value: false },
          { type: 'switch', key: 'block', label: 'Full width', value: false },
          { type: 'seg', key: 'lang', label: 'Language', options: [['th', 'ไทย'], ['en', 'English']], value: 'th' },
          { type: 'switch', key: 'rm', label: 'Reduced motion', value: false },
        ],
        html: (c) => `<div class="cp-tg"><div class="cp-tg__box"></div><p class="cp-tg__out"></p></div>`,
        mount: (stage, c) => {
          M.reduceMotion(c.rm ? true : null);
          const T = TG_PERIODS[c.lang], out = stage.querySelector('.cp-tg__out');
          const show = (v) => { out.textContent = v ? T.price[v] : T.none; if (!M.RM()) M.g.fromTo(out, { y: 6, opacity: 0 }, { y: 0, opacity: 1, duration: 0.3, ease: 'power2.out', clearProps: 'all' }); };
          const t = C.toggleGroup(stage.querySelector('.cp-tg__box'), { items: T.items, value: 'day', label: T.label, size: c.size, block: c.block, allowEmpty: c.empty, onChange: show });
          show(t.value);
          return () => { t.destroy(); M.reduceMotion(null); };
        },
        code: (c) => {
          const T = TG_PERIODS[c.lang];
          return tabsOf(`import { toggleGroup } from '@gecko-ui-kit/components'
${c.rm ? "import { reduceMotion } from '@gecko-ui-kit/motion'\n\nreduceMotion(true)   // the highlight jumps instead of sliding\n" : ''}
const period = toggleGroup(document.querySelector('#rent-by'), {
  label: ${q(T.label)},             // the group's name for screen readers
  items: ${tgLit(T.items)},
  value: 'day',${c.size ? `\n  size: ${q(c.size)},` : ''}${c.block ? '\n  block: true,                    // the buttons share the row' : ''}${c.empty ? '\n  allowEmpty: true,               // pressing the pressed one lets it go (value → null)' : ''}
  onChange: (id) => showPrice(id),
})`, C.toggleGroupHtml({ items: T.items, value: 'day', label: T.label, size: c.size, block: c.block }));
        },
      },
      {
        title: 'Many at once',
        desc: 'The days a shop hands out bikes. Press a few next to each other: their tints join into one band. With “Keep one” on, the last day cannot be let go and gives a small no-shake.',
        stage: { height: 220 },
        controls: [
          { type: 'switch', key: 'keep', label: 'Keep one', value: true },
          { type: 'switch', key: 'block', label: 'Full width', value: true },
          { type: 'seg', key: 'size', label: 'Size', options: [['sm', 'Small'], ['', 'Medium'], ['lg', 'Large']], value: '' },
          { type: 'seg', key: 'lang', label: 'Language', options: [['en', 'English'], ['th', 'ไทย']], value: 'en' },
        ],
        html: () => '<div class="cp-tg cp-tg--wide"><div class="cp-tg__box"></div><p class="cp-tg__out"></p></div>',
        mount: (stage, c) => {
          const T = TG_DAYS[c.lang], out = stage.querySelector('.cp-tg__out');
          const name = (id) => T.items.find(([x]) => x === id)?.[1];
          const show = (ids) => { out.textContent = ids.length ? `${T.open}: ${ids.map(name).join(' · ')}` : T.none; };
          const t = C.toggleGroup(stage.querySelector('.cp-tg__box'), { items: T.items, value: ['mon', 'tue', 'wed', 'sat'], multiple: true, allowEmpty: !c.keep, label: T.label, size: c.size, block: c.block, onChange: show });
          show(t.value);
          return () => t.destroy();
        },
        code: (c) => {
          const T = TG_DAYS[c.lang];
          return tabsOf(`import { toggleGroup } from '@gecko-ui-kit/components'

const days = toggleGroup(document.querySelector('#pickup-days'), {
  label: ${q(T.label)},
  items: ${tgLit(T.items)},
  multiple: true,
  value: ['mon', 'tue', 'wed', 'sat'],${c.keep ? '\n  allowEmpty: false,          // at least one day stays on' : ''}${c.size ? `\n  size: ${q(c.size)},` : ''}${c.block ? '\n  block: true,' : ''}
  onChange: (ids) => shop.setPickupDays(ids),   // ['mon', 'tue', …] in item order
})`, C.toggleGroupHtml({ items: T.items, value: ['mon', 'tue', 'wed', 'sat'], multiple: true, label: T.label, size: c.size, block: c.block }));
        },
      },
      {
        title: 'Icons',
        desc: 'Filters for a listing. Icon-only buttons keep their label as <code>aria-label</code> and <code>title</code>, so they still say what they are.',
        stage: { height: 200 },
        controls: [
          { type: 'switch', key: 'iconOnly', label: 'Icons only', value: true },
          { type: 'switch', key: 'multiple', label: 'Many at once', value: true },
          { type: 'seg', key: 'size', label: 'Size', options: [['sm', 'Small'], ['', 'Medium'], ['lg', 'Large']], value: 'lg' },
        ],
        html: () => '<div class="cp-tg"><div class="cp-tg__box"></div><p class="cp-tg__out"></p></div>',
        mount: (stage, c) => {
          const out = stage.querySelector('.cp-tg__out');
          const show = (v) => { const ids = [].concat(v ?? []); out.textContent = ids.length ? ids.map((id) => TG_KIT.find(([x]) => x === id)[1]).join(' · ') : 'Any bike'; };
          const t = C.toggleGroup(stage.querySelector('.cp-tg__box'), { items: TG_KIT, value: c.multiple ? ['lock', 'holder'] : 'lock', multiple: c.multiple, iconOnly: c.iconOnly, size: c.size, label: 'Must have', onChange: show });
          show(t.value);
          return () => t.destroy();
        },
        code: (c) => tabsOf(`import { toggleGroup } from '@gecko-ui-kit/components'

toggleGroup(document.querySelector('#must-have'), {
  label: 'Must have',
  items: ${tgLit(TG_KIT)},${c.multiple ? "\n  multiple: true,\n  value: ['lock', 'holder']," : "\n  value: 'lock',"}${c.iconOnly ? '\n  iconOnly: true,              // labels become aria-label + title' : ''}${c.size ? `\n  size: ${q(c.size)},` : ''}
  onChange: (v) => filterListings({ features: v }),
})`, C.toggleGroupHtml({ items: TG_KIT, value: c.multiple ? ['lock', 'holder'] : 'lock', multiple: c.multiple, iconOnly: c.iconOnly, size: c.size, label: 'Must have' })),
      },
    ],
    api: [
      ['toggleGroupHtml({ items, value, multiple, allowEmpty, iconOnly, size, block, label, disabled, words, cls, attrs })', "The HTML (for server rendering or <code>innerHTML</code>; <code>bindAll</code> then wires it). <code>items</code>: <code>[{ id, label, icon, disabled }]</code>, <code>[id, label, icon]</code> or plain ids. <code>value</code>: an id, or an array with <code>multiple</code>. <code>size</code>: <code>'sm'</code> <code>''</code> <code>'lg'</code>. <code>block</code>: the buttons share the row."],
      ['toggleGroup(el, { …same options, onChange })', "Wires a <code>.gk-tg</code> (items and value read from the markup) or builds one in an empty element. <code>allowEmpty</code>: may the last pressed one be let go (default: yes with <code>multiple</code>, no without). <code>onChange(value, t, id)</code>: <code>value</code> is the id (or <code>null</code>) or the array of ids in item order; <code>id</code> is the button pressed."],
      ['t.value · t.set(value, { silent }) · t.toggle(id) · t.update(opts) · t.destroy()', '<code>set()</code> presses exactly these (no <code>onChange</code> unless <code>silent: false</code>). <code>toggle(id)</code> is a click. <code>update()</code> rebuilds for new <code>items</code> / <code>multiple</code> / <code>iconOnly</code>, and changes value, size, block, label and disabled in place.'],
      ['bindToggleGroups(root) · bindAll(root)', '<code>bindAll</code> calls <code>bindToggleGroups</code>, which wires every <code>.gk-tg</code> inside root.'],
      ['--gk-tg-c · --gk-tg-h · .gk-tg--multi · .gk-tg--icon · .gk-tg--block', 'The pressed colour, the height, and the looks.'],
    ],
    notes: '<p>It is a <code>role="group"</code> (named by <code>label</code>) of real <code>&lt;button aria-pressed&gt;</code>, so screen readers say “Week, toggle button, pressed”. Only one button is in the Tab order (the pressed one, or the first); ←/→ (and ↑/↓) move the focus, Home / End jump to the ends, Space or Enter presses. With reduced motion the highlight jumps and the tints appear without growing.</p>'
      + '<p><b>Toggle group or <a href="#/pickers/seg">segmented control</a>?</b> Use the segmented control to <b>switch what you are looking at</b> (List / Cards, Day / Week): always exactly one choice, a pill-shaped switch. Use a toggle group to <b>set options</b>: formatting (B / I / U), days of the week, filters — none, one or many can be on, it looks like a toolbar, and it has the arrow-key focus a toolbar needs.</p>',
  },

  /* ======================================================================= buttons › follow */
  follow: {
    title: 'Follow button',
    lead: '“Follow” → “Following”. The + <b>spins away</b>, a tick <b>draws itself</b> in, the word <b>rolls</b> and the button <b>eases to its new width</b> as it turns into a quiet outlined button. Point at a followed one and it offers <b>“Unfollow”</b> in a warning colour. The follower count rolls a digit at a time.',
    examples: [
      {
        title: 'Follow a shop',
        desc: 'Click it, then move the pointer away and back to see “Unfollow”. Turn on “Saving fails” and click: it goes back and shakes.',
        stage: { height: 230 },
        controls: [
          { type: 'seg', key: 'variant', label: 'Style', options: [['primary', 'Primary'], ['dark', 'Dark'], ['soft', 'Soft']], value: 'primary' },
          { type: 'seg', key: 'size', label: 'Size', options: [['sm', 'Small'], ['', 'Medium'], ['lg', 'Large']], value: '' },
          { type: 'switch', key: 'count', label: 'Follower count', value: true },
          { type: 'switch', key: 'fail', label: 'Saving fails', value: false },
          { type: 'seg', key: 'lang', label: 'Language', options: [['th', 'ไทย'], ['en', 'English']], value: 'th' },
          { type: 'switch', key: 'rm', label: 'Reduced motion', value: false },
        ],
        html: (c) => { const T = FB_T[c.lang]; return `<div class="cp-fb"><div class="cp-fb__who">${C.av({ name: T.shop, ini: 'CM', tone: 'teal' }, 'lg')}<span class="gk-cell__text"><b>${esc(T.shop)}</b><small>${esc(T.sub)}</small></span></div>${C.followBtn({ ...fbOpts(c), ...(T.words ? { words: T.words } : {}) })}</div>`; },
        mount: (stage, c) => {
          M.reduceMotion(c.rm ? true : null);
          const T = FB_T[c.lang];
          const f = C.followButton(stage.querySelector('.gk-fol'), {
            onChange: (on) => fakePay(!c.fail, 600).then(() => say((on ? T.on : T.off)(T.shop), { icon: on ? 'check' : 'minus' }), (e) => { say(T.failed, { tone: 'warn' }); throw e; }),
          });
          return () => { f.destroy(); M.reduceMotion(null); };
        },
        code: (c) => {
          const T = FB_T[c.lang];
          return tabsOf(`import { followBtn, followButton, bindAll } from '@gecko-ui-kit/components'
${c.rm ? "import { reduceMotion } from '@gecko-ui-kit/motion'\n\nreduceMotion(true)   // the word and icon swap at once, the count does not roll\n" : ''}
${T.words ? `const words = ${T.wordsCode}\n` : ''}box.innerHTML = followBtn(${obj(fbOpts(c)).replace(/ }$/, T.words ? ', words }' : ' }')})
bindAll(box)   // wires every .gk-fol inside

followButton(box.querySelector('.gk-fol'), {
  // return the request: if it fails, the button goes back and shakes
  onChange: (on) => fetch('/api/shops/cm-rentals/follow', { method: on ? 'PUT' : 'DELETE' })
    .then((r) => { if (!r.ok) throw new Error(r.status) }),${c.fail ? '   // ← “Saving fails” is on: the demo throws here' : ''}
})`, C.followBtn({ ...fbOpts(c), ...(T.words ? { words: T.words } : {}) }));
        },
      },
      {
        title: 'Lenders to follow',
        desc: 'Small buttons in a list, one already followed. The “Unfollow” colour is a CSS variable.',
        stage: { height: 280 },
        controls: [
          { type: 'seg', key: 'variant', label: 'Style', options: [['primary', 'Primary'], ['dark', 'Dark'], ['soft', 'Soft']], value: 'soft' },
          { type: 'seg', key: 'warn', label: '“Unfollow” colour', options: [['bad', 'Red'], ['warn', 'Amber']], value: 'bad' },
        ],
        html: (c) => `<ul class="cp-fb-list"${c.warn === 'warn' ? ' style="--gk-fol-warn: var(--gk-warn)"' : ''}>${FB_LENDERS.map((p) => `<li>${C.av(p)}<span class="gk-cell__text"><b>${esc(p.name)}</b><small>${esc(p.sub)}</small></span>${C.followBtn({ following: p.on, name: p.name, size: 'sm', variant: c.variant === 'primary' ? '' : c.variant })}</li>`).join('')}</ul>`,
        mount: (stage) => {
          const list = [...stage.querySelectorAll('.gk-fol')].map((b, i) => C.followButton(b, { onChange: (on) => say((on ? FB_T.en.on : FB_T.en.off)(FB_LENDERS[i].name), { icon: on ? 'check' : 'minus' }) }));
          return () => list.forEach((f) => f.destroy());
        },
        code: (c) => tabsOf(`import { followBtn, bindAll } from '@gecko-ui-kit/components'

list.innerHTML = lenders.map((p) => \`<li>
  <b>\${p.name}</b>
  \${followBtn({ following: p.followed, name: p.name, size: 'sm'${c.variant === 'primary' ? '' : `, variant: ${q(c.variant)}`} })}
</li>\`).join('')
bindAll(list)`, `<ul class="lenders">\n${FB_LENDERS.map((p) => `  <li>\n    <b>${p.name}</b>\n    ${C.followBtn({ following: p.on, name: p.name, size: 'sm', variant: c.variant === 'primary' ? '' : c.variant })}\n  </li>`).join('\n')}\n</ul>`,
        `.lenders .gk-fol {\n  --gk-fol-warn: var(--gk-${c.warn});   /* the “Unfollow” colour */\n}`),
      },
    ],
    api: [
      ['followBtn({ following, count, name, size, variant, block, format, words, cls, attrs })', "The button as HTML. <code>count</code>: a number shows a rolling follower count (leave it out for none). <code>name</code>: who is followed, for screen readers (“Follow Chiang Mai Rentals”). <code>variant</code>: the look while off, <code>'primary'</code> (default), <code>'dark'</code> or <code>'soft'</code>. <code>size</code>: <code>'sm'</code> <code>''</code> <code>'lg'</code>. <code>format(n)</code>: the count's text."],
      ['followButton(el, { …same options, onChange })', 'Wires a <code>.gk-fol</code> button (state read from the markup) or builds one in an empty element. Called again it returns the same handle with the new options applied. <code>onChange(following, count, f)</code> — return a promise and the button goes back (with a shake) if it fails.'],
      ['f.following · f.count · f.set(on, { silent, animate }) · f.toggle() · f.setCount(n) · f.update(opts) · f.destroy()', '<code>set()</code> moves the count ±1 like a click but does not call <code>onChange</code> unless <code>silent: false</code>. <code>setCount()</code> rolls to a number from the server.'],
      ['bindFollows(root) · bindAll(root)', '<code>bindAll</code> calls <code>bindFollows</code>, which wires every <code>.gk-fol</code> inside root.'],
      ['words: { follow, following, unfollow, name(who), count(n) }', 'The three faces, the name for screen readers and how the count is read out.'],
      ['--gk-fol-c · --gk-fol-ink · --gk-fol-warn', 'The colour and text colour while off, and the “Unfollow” colour.'],
    ],
    notes: '<p>It is a real <code>&lt;button aria-pressed&gt;</code>; its name stays “Follow Chiang Mai Rentals” (plus “1,280 followers” with a count) and the state is in <code>aria-pressed</code>, so the changing words are never read twice. “Unfollow” shows on hover with a mouse and on keyboard focus, but not straight after you pressed it: it waits until the pointer or focus has left once. With reduced motion the word, icon and colours change at once and the count does not roll.</p>',
  },


  /* ======================================================================= buttons › resend */
  resend: {
    title: 'Resend countdown',
    lead: 'The “Resend code” button under a code field. After a press it <b>rests</b>: it says “Resend in 0:30”, the <b>digits roll</b> down each second and a <b>thin line drains</b> under the words. When the time is up it <b>pops back</b> and can be pressed again. A slow or failed send shows a spinner, then a shake.',
    examples: [
      {
        title: 'With a code field',
        desc: 'The right code is <b>135790</b>. The first code was “just sent”, so the button starts resting. Turn on “Sending fails” and press it when it is ready to see the shake.',
        stage: { height: 360 },
        controls: [
          { type: 'range', key: 'seconds', label: 'Wait', min: 5, max: 60, step: 5, value: 15, unit: ' s' },
          { type: 'seg', key: 'variant', label: 'Look', options: [['link', 'Link'], ['', 'Soft'], ['ghost', 'Ghost'], ['primary', 'Primary']], value: 'link' },
          { type: 'switch', key: 'start', label: 'Start counting', value: true },
          { type: 'switch', key: 'fail', label: 'Sending fails', value: false },
          { type: 'seg', key: 'lang', label: 'Language', options: [['en', 'English'], ['th', 'ไทย']], value: 'en' },
          { type: 'switch', key: 'rm', label: 'Reduced motion', value: false },
          { type: 'button', key: 'restart', label: 'Start the wait', icon: 'refresh', run: (stage) => stage.querySelector('.gk-resend')?.__rs?.start() },
        ],
        html: (c) => {
          const T = RS_TEXT[c.lang];
          return `<div class="cp-box cp-otp cp-rsd">
          <span class="cp-otp__icon">${icon('phone')}</span>
          <b>${T.title}</b>
          <p class="cp-muted">${T.sent}</p>
          ${C.otp({ length: 6, split: true })}
          <p class="cp-note cp-otp__msg" aria-live="polite"></p>
          ${C.resendBtn({ seconds: c.seconds, variant: c.variant, startCounting: c.start, ...(c.lang === 'th' ? { words: RS_WORDS_TH } : {}) })}
        </div>`;
        },
        mount: (stage, c) => {
          M.reduceMotion(c.rm ? true : null);
          const T = RS_TEXT[c.lang], msg = stage.querySelector('.cp-otp__msg'), el = stage.querySelector('.gk-otp');
          C.bindOtp(stage, (code) => {
            const ok = code === RS_CODE;
            C.otpState(el, ok ? 'good' : 'bad');
            msg.innerHTML = ok ? `<b class="cp-ok">${T.right}</b>` : `<b class="cp-bad">${T.wrong}</b>`;
            M.rise(msg.firstChild, { y: 6 });
            if (ok) r.reset();
          });
          const r = C.resendButton(stage.querySelector('.gk-resend'), {
            ...(c.lang === 'th' ? { words: RS_WORDS_TH } : {}),
            onResend: () => rsSend(c.fail).then(() => { C.otpClear(el); msg.textContent = ''; say(T.toast, { icon: 'send' }); }, (e) => { say(T.fail, { tone: 'warn' }); throw e; }),
          });
          return () => { r.destroy(); M.reduceMotion(null); };
        },
        code: (c) => {
          const o = { seconds: c.seconds === 30 ? '' : c.seconds, variant: c.variant === 'link' ? '' : c.variant, startCounting: c.start };
          const opts = obj(o);
          return tabsOf(`import { otp, bindOtp, otpState, otpClear, resendBtn, resendButton } from '@gecko-ui-kit/components'${c.rm ? "\nimport { reduceMotion } from '@gecko-ui-kit/motion'\n\nreduceMotion(true)   // digits and words just swap, the line steps once a second" : ''}

box.innerHTML = otp({ split: true }) + resendBtn(${c.lang === 'th' ? `{ ${opts ? opts.slice(2, -2) + ', ' : ''}words: TH }` : opts})${c.start ? '   // starts resting: the first code was just sent' : ''}
${c.lang === 'th' ? `\nconst TH = ${RS_WORDS_TH_LIT.replace(/\n {2}/g, '\n')}\n` : ''}
const resend = resendButton(box.querySelector('.gk-resend'), {${c.lang === 'th' ? '\n  words: TH,                              // also here: what screen readers hear' : ''}
  onResend: async () => {                 // the spinner shows until this settles
    await api.post('/sms/code', { phone })${c.fail ? '   // ← “Sending fails” is on: this throws, the button shakes' : ''}
    otpClear(box.querySelector('.gk-otp'))
  },                                      // resolved → it rests for ${c.seconds} s again
})
bindOtp(box, async (code, el) => {
  const ok = await checkCode(code)
  otpState(el, ok ? 'good' : 'bad')
  if (ok) resend.reset()
})`, C.otp({ length: 6, split: true }) + C.resendBtn({ seconds: c.seconds, variant: c.variant, startCounting: c.start, ...(c.lang === 'th' ? { words: RS_WORDS_TH } : {}) }));
        },
      },
      {
        title: 'Verify your email',
        desc: 'A bigger button for a “check your inbox” screen, with its own words. The time can read <b>0:45</b> or <b>45s</b> (<code>words.time</code>). “Skip the wait” calls <code>reset()</code>.',
        stage: { height: 280 },
        controls: [
          { type: 'range', key: 'seconds', label: 'Wait', min: 10, max: 90, step: 5, value: 45, unit: ' s' },
          { type: 'seg', key: 'fmt', label: 'Time', options: [['clock', '0:45'], ['secs', '45s']], value: 'clock' },
          { type: 'seg', key: 'size', label: 'Size', options: [['sm', 'Small'], ['', 'Medium'], ['lg', 'Large']], value: 'lg' },
          { type: 'switch', key: 'block', label: 'Full width', value: true },
          { type: 'button', key: 'skip', label: 'Skip the wait', icon: 'zap', run: (stage) => stage.querySelector('.gk-resend')?.__rs?.reset() },
        ],
        html: (c) => `<div class="cp-box cp-rsd-mail"><span class="cp-otp__icon">${icon('mail')}</span><b>Check your inbox</b><p class="cp-muted">We sent a sign-in link to <b>noi@example.com</b>. It works for 15 minutes.</p>
          ${C.resendBtn({ seconds: c.seconds, variant: '', size: c.size, block: c.block, icon: 'send', startCounting: true, words: rsMailWords(c) })}
          <p class="cp-note cp-rsd-tick" aria-hidden="true"></p></div>`,
        mount: (stage, c) => {
          const out = stage.querySelector('.cp-rsd-tick');
          const r = C.resendButton(stage.querySelector('.gk-resend'), {
            words: rsMailWords(c),
            onResend: () => rsSend(false, 700),
            onTick: (s) => { out.textContent = `onTick(${s})`; },
            onReady: () => { out.textContent = 'onReady()'; M.flash(out); },
          });
          return () => r.destroy();
        },
        code: (c) => tabsOf(`import { resendButton } from '@gecko-ui-kit/components'

const r = resendButton(document.querySelector('#again'), {   // an empty element: it builds the button
  seconds: ${c.seconds}, startCounting: true, icon: 'send', variant: ''${c.size ? `, size: ${q(c.size)}` : ''}${c.block ? ', block: true' : ''},
  words: {
    label: 'Send the link again',
    wait: 'Send again in {time}',          // {time} is where the rolling digits go${c.fmt === 'secs' ? '\n    time: (s) => `${s}s`,                 // 45s instead of 0:45' : ''}
  },
  onResend: () => api.post('/auth/magic-link', { email }),
  onTick: (s) => console.log(s),           // every whole second while it rests
  onReady: () => console.log('ready'),
})
r.reset()   // skip the wait`, '<div id="again"></div>'),
      },
    ],
    api: [
      ['resendBtn({ label, seconds, startCounting, variant, size, icon, block, words })', "The button as HTML (a <code>.gk-btn</code>). <code>variant</code>: <code>'link'</code> (default, plain accent text), <code>''</code>, <code>'ghost'</code>, <code>'primary'</code>, <code>'dark'</code>. <code>icon</code>: before the label (<code>'refresh'</code>; <code>''</code> = none)."],
      ['resendButton(el, { seconds, startCounting, onResend, onReady, onTick, words, …resendBtn options })', '<code>seconds</code> (30): how long it rests after each send. <code>startCounting</code>: rest from the start. <code>onResend(r)</code>: send the code; return a promise for the spinner, throw / reject / return <code>false</code> for the shake. <code>el</code> is a <code>.gk-resend</code> button or an empty element to build one in.'],
      ['r.state · r.remaining · r.start(seconds?) · r.reset() · r.resend() · r.update(opts) · r.destroy()', "<code>state</code>: <code>'ready'</code>, <code>'busy'</code> or <code>'counting'</code>. <code>remaining</code>: whole seconds left. <code>start()</code> rests now; <code>reset()</code> makes it ready at once."],
      ['words: { label, wait, busy, time(s), sayWait(s), sayReady, saySent, sayFail }', '<code>wait</code> holds <code>{time}</code> where the digits go. <code>time(s)</code> writes the time (<code>0:30</code>). The <code>say…</code> words are what screen readers hear.'],
      ['bindAll(root) · bindResends(root)', 'Wire every <code>.gk-resend</code> inside <code>root</code> (it counts down even without <code>onResend</code>).'],
    ],
    notes: '<p>While it rests or sends, the button is <code>aria-disabled</code> (not <code>disabled</code>), so the keyboard focus stays on it and presses are ignored. Screen readers are not read the ticking digits: a polite <code>role="status"</code> next to it says “You can ask for a new code in 30 seconds”, then “…now” when it is ready. The wait is measured with the clock, so it stays right after a phone sleeps. With reduced motion the faces swap without sliding and the line steps once a second.</p>',
  },

  /* ======================================================================= buttons › backtotop */
  backtotop: {
    title: 'Back to top',
    lead: 'A round button that <b>springs up</b> in a corner once you have scrolled a long way, with a <b>ring that fills</b> as you go down. Press it and the arrow <b>shoots up</b> while the page glides back to the top; it sinks away again near the top.',
    examples: [
      {
        title: 'A long list in a box',
        desc: 'Scroll the list. Here the button lives in the box (<code>target</code>); without a target it sits fixed in the corner of the window. Touch the wheel during the trip up and it stops where you are.',
        stage: { height: 430 },
        controls: [
          { type: 'range', key: 'offset', label: 'Shows after', min: 100, max: 800, step: 50, value: 250, unit: ' px' },
          { type: 'seg', key: 'side', label: 'Side', options: [['right', 'Right'], ['left', 'Left']], value: 'right' },
          { type: 'seg', key: 'variant', label: 'Look', options: [['card', 'Card'], ['dark', 'Dark'], ['primary', 'Primary']], value: 'card' },
          { type: 'seg', key: 'size', label: 'Size', options: [['sm', 'Small'], ['', 'Medium'], ['lg', 'Large']], value: '' },
          { type: 'switch', key: 'ring', label: 'Progress ring', value: true },
          { type: 'seg', key: 'lang', label: 'Language', options: [['en', 'English'], ['th', 'ไทย']], value: 'en' },
          { type: 'button', key: 'down', label: 'Scroll down', icon: 'down', run: (stage) => { const b = stage.querySelector('.cp-btt__box'); b?.scrollTo({ top: b.scrollHeight, behavior: M.RM() ? 'auto' : 'smooth' }); } },
        ],
        html: (c) => `<div class="cp-btt"><div class="cp-btt__box" tabindex="0" role="region" aria-label="${BT_T[c.lang].head}">${btList(c.lang)}</div></div>`,
        mount: (stage, c) => {
          const t = C.backToTop({ target: stage.querySelector('.cp-btt__box'), offset: c.offset, side: c.side, variant: c.variant, size: c.size, ring: c.ring, bottom: 16, inset: 16, ...(c.lang === 'th' ? { words: { label: BT_T.th.label } } : {}) });
          return () => t.destroy();
        },
        code: (c) => tabsOf(`import { backToTop } from '@gecko-ui-kit/components'

const top = backToTop({
  target: document.querySelector('#list'),   // leave out for the whole window (fixed corner)
  ${[`offset: ${c.offset}`, c.side === 'left' ? "side: 'left'" : '', c.variant !== 'card' ? `variant: ${q(c.variant)}` : '', c.size ? `size: ${q(c.size)}` : '', c.ring ? '' : 'ring: false', 'bottom: 16, inset: 16'].filter(Boolean).join(', ')},${c.lang === 'th' ? `\n  words: { label: ${q(BT_T.th.label)} },     // its name for screen readers and the tooltip` : ''}
})
// later: top.destroy()`, '<div class="list-wrap" style="position: relative">\n  <div id="list" style="height: 360px; overflow: auto">…</div>\n</div>'),
      },
      {
        title: 'Reading the rental terms',
        desc: 'A long text with the button low on the left. After the trip up, a keyboard user’s focus lands on the top of the text (<code>focusTo</code>), so Tab carries on from there.',
        stage: { height: 400 },
        controls: [
          { type: 'range', key: 'bottom', label: 'From the bottom', min: 8, max: 64, step: 4, value: 20, unit: ' px' },
          { type: 'seg', key: 'side', label: 'Side', options: [['left', 'Left'], ['right', 'Right']], value: 'left' },
          { type: 'switch', key: 'rm', label: 'Reduced motion', value: false },
          { type: 'button', key: 'go', label: 'Back to top', icon: 'refresh', run: (stage) => stage.__btt?.toTop() },
        ],
        html: () => `<div class="cp-btt"><article class="cp-btt__box cp-btt__terms" tabindex="0" aria-label="Rental terms"><h3 class="cp-btt__h">Rental terms</h3>${BT_TERMS.map(([h, p], i) => `<h4>${i + 1}. ${h}</h4><p>${p}</p>`).join('')}</article></div>`,
        mount: (stage, c) => {
          M.reduceMotion(c.rm ? true : null);
          const box = stage.querySelector('.cp-btt__box');
          const t = C.backToTop({ target: box, side: c.side, bottom: c.bottom, offset: 200, variant: 'primary', focusTo: box.querySelector('.cp-btt__h'), onTop: () => say('Back at the top', { icon: 'check' }) });
          stage.__btt = t;
          return () => { t.destroy(); delete stage.__btt; M.reduceMotion(null); };
        },
        code: (c) => tabsOf(`import { backToTop } from '@gecko-ui-kit/components'${c.rm ? "\nimport { reduceMotion } from '@gecko-ui-kit/motion'\n\nreduceMotion(true)   // no spring, no glide: the text jumps to the top (the ring still fills)" : ''}

const terms = document.querySelector('#terms')
const top = backToTop({
  target: terms, offset: 200, variant: 'primary',
  side: ${q(c.side)}, bottom: ${c.bottom},
  focusTo: terms.querySelector('h3'),     // where the keyboard focus lands afterwards
  onTop: () => toast('Back at the top'),
})
top.toTop()   // the same trip, from your own code`, '<div style="position: relative">\n  <article id="terms" style="height: 340px; overflow: auto">\n    <h3>Rental terms</h3> …\n  </article>\n</div>'),
      },
    ],
    api: [
      ['backToTop({ target, offset, side, bottom, inset, size, variant, ring, label, words, container, focusTo, onTop })', "<code>target</code>: <code>window</code> (default, a fixed corner) or a scrolling element. <code>offset</code> (400 px): how far down before it shows. <code>side</code>: <code>'right'</code> | <code>'left'</code>. <code>bottom</code> / <code>inset</code> (24 px). <code>size</code>: <code>''</code> (48 px), <code>'sm'</code>, <code>'lg'</code>. <code>variant</code>: <code>'card'</code>, <code>'dark'</code>, <code>'primary'</code>. <code>ring</code> (true)."],
      ['top.show() · top.hide() · top.toTop() · top.visible · top.progress · top.update(opts) · top.destroy()', '<code>toTop()</code> does what a press does. <code>progress</code> is 0 → 1 down the page. <code>update()</code> takes new options (not <code>target</code>).'],
      ['container · focusTo', '<code>container</code>: where the button element goes (default <code>body</code>, or right after the box). <code>focusTo</code>: what gets the keyboard focus after the trip up (default the box, or <code>main</code> / <code>h1</code>).'],
      ['--gk-btt-s · --gk-btt-c · --gk-btt-track', 'Size, ring colour and the ring’s empty track.'],
    ],
    notes: '<p>It is a real <code>&lt;button&gt;</code> named “Back to top” (<code>label</code> / <code>words.label</code>). While hidden it is <code>inert</code>, so Tab skips it. A wheel, touch or arrow key during the trip up stops the glide. GSAP’s ScrollTo plugin is not needed: the trip is a plain tween. With reduced motion the page jumps to the top and the button just appears and disappears; the ring still follows the scroll. Inside a box, the box’s parent should be positioned (<code>position: relative</code>).</p>',
  },

  /* ======================================================================= buttons › glow */
  glow: {
    title: 'Glow button',
    lead: 'For the one button you want people to find. A <b>streak of light travels round its edge</b> and a <b>soft halo</b> that leans towards the streak shows on hover and focus. It is just a class on any <code>.gk-btn</code>, in any variant, light or dark. With reduced motion the edge stays lit but stands still.',
    examples: [
      {
        title: 'Book now',
        desc: 'Hover or Tab to the button to see the halo. Change the look, the colours and how fast one lap is.',
        stage: { height: 250 },
        controls: [
          { type: 'seg', key: 'look', label: 'Look', options: [['glow', 'Streak'], ['soft', 'Soft band']], value: 'glow' },
          { type: 'seg', key: 'variant', label: 'Variant', options: [['', 'Plain'], ['primary', 'Primary'], ['dark', 'Dark'], ['ghost', 'Ghost']], value: '' },
          { type: 'color', key: 'c', label: 'Colour', value: '#5b4cf0' },
          { type: 'color', key: 'c2', label: 'Second colour', value: '#e25577' },
          { type: 'range', key: 'speed', label: 'One lap', min: 1.5, max: 10, step: 0.5, value: 3, unit: ' s' },
          { type: 'range', key: 'w', label: 'Edge', min: 1, max: 3, step: 0.5, value: 1.5, unit: ' px' },
          { type: 'switch', key: 'still', label: 'Still', value: false },
          { type: 'seg', key: 'lang', label: 'Language', options: [['en', 'English'], ['th', 'ไทย']], value: 'en' },
        ],
        html: (c) => {
          const T = GL_T[c.lang];
          return `<div class="cp-glw"><span class="cp-glw__ico">${icon('moto')}</span><span class="gk-cell__text"><b>${T.bike}</b><small>${T.where}</small></span><b class="cp-glw__price">฿350<small>${T.day}</small></b>
          <div class="cp-glw__acts">${C.btn(T.ask, { variant: 'ghost', icon: 'chat' })}${C.glowBtn(T.book, { soft: c.look === 'soft', variant: c.variant, still: c.still, icon: 'calendar', cls: 'cp-glw__cta' })}</div></div>`;
        },
        mount: (stage, c) => {
          const b = stage.querySelector('.cp-glw__cta');
          const set = (k, v) => b.style.setProperty(k, v);
          if (c.c.toLowerCase() !== '#5b4cf0') set('--gk-glow-c', c.c);
          if (c.c2.toLowerCase() !== '#e25577') set('--gk-glow-c2', c.c2);
          if (c.speed !== (c.look === 'soft' ? 6 : 3)) set('--gk-glow-speed', `${c.speed}s`);
          if (c.w !== 1.5) set('--gk-glow-w', `${c.w}px`);
          b.addEventListener('click', () => say(c.lang === 'th' ? 'จองแล้ว!' : 'Booked!', { tone: 'good', icon: 'check' }));
        },
        code: (c) => {
          const T = GL_T[c.lang];
          const vars = [c.c.toLowerCase() !== '#5b4cf0' ? `  --gk-glow-c: ${c.c};` : '', c.c2.toLowerCase() !== '#e25577' ? `  --gk-glow-c2: ${c.c2};` : '', c.speed !== (c.look === 'soft' ? 6 : 3) ? `  --gk-glow-speed: ${c.speed}s;     /* one lap */` : '', c.w !== 1.5 ? `  --gk-glow-w: ${c.w}px;` : ''].filter(Boolean);
          const html = C.glowBtn(T.book, { soft: c.look === 'soft', variant: c.variant, still: c.still, icon: 'calendar', cls: vars.length ? 'book-cta' : '' });
          return tabsOf(`import { glowBtn } from '@gecko-ui-kit/components'

box.innerHTML = glowBtn(${q(T.book)}, ${obj({ soft: c.look === 'soft', variant: c.variant, icon: 'calendar', still: c.still, cls: vars.length ? 'book-cta' : '' })})
// or add the class to any button: <button class="gk-btn ${c.variant ? `gk-btn--${c.variant} ` : ''}${c.look === 'soft' ? 'gk-btn--glow-soft' : 'gk-btn--glow'}">`, html,
          vars.length ? `.book-cta {\n${vars.join('\n')}\n}` : `/* the knobs, on the button or any parent */\n.gk-btn--glow {\n  --gk-glow-c: var(--gk-accent);\n  --gk-glow-c2: var(--gk-hue-rose);\n  --gk-glow-speed: 3s;\n  --gk-glow-w: 1.5px;\n}`);
        },
      },
      {
        title: 'It notices you',
        desc: 'With <code>glow(el)</code> the streak <b>swings round to face the pointer</b> when it comes near, and travels on when it leaves. Each press flashes the halo. (Mouse and trackpad only; touch screens keep the plain lap.)',
        stage: { height: 260, center: true },
        controls: [
          { type: 'switch', key: 'follow', label: 'Face the pointer', value: true },
          { type: 'range', key: 'reach', label: 'Reach', min: 40, max: 240, step: 20, value: 120, unit: ' px' },
          { type: 'switch', key: 'pulse', label: 'Flash on press', value: true },
          { type: 'seg', key: 'variant', label: 'Variant', options: [['primary', 'Primary'], ['dark', 'Dark'], ['', 'Plain']], value: 'primary' },
          { type: 'button', key: 'flash', label: 'Flash', icon: 'sparkle', run: (stage) => stage.querySelector('.gk-btn')?.__glow?.pulse() },
        ],
        html: (c) => `<div class="cp-glw-zone" style="--cp-reach:${c.reach}px">${C.glowBtn('Start free trial', { variant: c.variant, size: 'lg', iconRight: 'arrowR' })}</div>`,
        mount: (stage, c) => {
          const gl = C.glow(stage.querySelector('.gk-btn'), { follow: c.follow, reach: c.reach, pulse: c.pulse });
          return () => gl.destroy();
        },
        code: (c) => tabsOf(`import { glowBtn, glow } from '@gecko-ui-kit/components'

box.innerHTML = glowBtn('Start free trial', ${obj({ variant: c.variant, size: 'lg', iconRight: 'arrowR' })})
const gl = glow(box.querySelector('.gk-btn'), ${((o) => o.length ? `{ ${o.join(', ')} }` : '{}')([!c.follow && 'follow: false', c.follow && c.reach !== 120 && `reach: ${c.reach}`, !c.pulse && 'pulse: false'].filter(Boolean))})${c.follow ? `   // faces a pointer within ${c.reach} px` : '   // follow: false keeps the plain lap'}
gl.pulse()   // flash the halo from your own code`, C.glowBtn('Start free trial', { variant: c.variant, size: 'lg', iconRight: 'arrowR' })),
      },
    ],
    api: [
      ['.gk-btn--glow · .gk-btn--glow-soft · .gk-is-still', 'Add to any <code>.gk-btn</code>. <code>--glow</code>: a bright streak laps the edge, a halo shows on hover / focus. <code>--glow-soft</code>: the whole edge is a slow band of colours with a faint halo always on. <code>.gk-is-still</code>: lit, not moving.'],
      ['glowBtn(label, { soft, still, variant, size, icon, iconRight, block, cls, attrs })', 'The same as <code>btn()</code> with the glow class.'],
      ['glow(el, { follow, reach, pulse })', 'Optional. <code>follow</code> (true): the streak turns to face a pointer within <code>reach</code> (120 px). <code>pulse</code> (true): the halo flashes on each press. Returns <code>{ pulse(), update(opts), destroy() }</code>.'],
      ['--gk-glow-c · --gk-glow-c2 · --gk-glow-speed · --gk-glow-w · --gk-glow-halo', 'The two colours (accent, rose), one lap (3 s; soft 6 s), edge width (1.5 px) and the halo’s strength (0 → 1).'],
    ],
    notes: '<p>The light is drawn by a <code>::before</code> ring cut out with a mask, so the button keeps its own background and text in every variant. The turning angle is a registered CSS property (<code>@property --gk-glow-a</code>) animated by CSS alone; browsers without <code>@property</code> show a still edge. The halo is a <code>box-shadow</code>, so it is never hidden behind a card. <code>prefers-reduced-motion</code> stops the lap and the edge stays lit all round. Use it on one button per screen: everything glowing means nothing stands out.</p>',
  },

  /* ======================================================================= buttons › split */
  split: {
    title: 'Split button',
    lead: 'A main action joined to a small <b>▾</b> that opens <b>related actions</b>: “Publish” ▾ → “Save as draft”, “Send for review”. The ▾ <b>turns over</b> while the menu is open, and with <code>remember</code> the main half <b>takes the last action picked</b>, its words rolling over.',
    examples: [
      {
        title: 'Publish a listing',
        desc: 'Press the main half, or open the ▾ (also with ↓ from the keyboard; Esc or Tab closes it and the focus returns).',
        stage: { height: 300 },
        controls: [
          { type: 'seg', key: 'variant', label: 'Variant', options: [['primary', 'Primary'], ['dark', 'Dark'], ['', 'Plain'], ['ghost', 'Ghost']], value: 'primary' },
          { type: 'seg', key: 'size', label: 'Size', options: [['sm', 'Small'], ['', 'Medium'], ['lg', 'Large']], value: '' },
          { type: 'switch', key: 'remember', label: 'Remember the last action', value: false },
          { type: 'switch', key: 'icon', label: 'Icon', value: true },
          { type: 'seg', key: 'lang', label: 'Language', options: [['en', 'English'], ['th', 'ไทย']], value: 'en' },
        ],
        html: (c) => {
          const T = SP_T[c.lang];
          return `<div class="cp-box cp-spl"><span class="cp-spl__img">${icon('image')}</span><span class="gk-cell__text"><b>${T.name}</b><small>${T.price}</small></span>
          <div class="cp-spl__foot"><span class="cp-note cp-spl__out" aria-live="polite"></span>${C.btn('', { variant: 'ghost', icon: 'eye', attrs: 'aria-label="Preview"' })}${O.splitBtn({ label: T.label, icon: c.icon ? 'upload' : '', variant: c.variant, size: c.size, words: { more: T.more } })}</div></div>`;
        },
        mount: (stage, c) => {
          const T = SP_T[c.lang], out = stage.querySelector('.cp-spl__out');
          const show = (t) => { out.textContent = t; M.flash(out); };
          const s = O.splitButton(stage.querySelector('.gk-splitbtn'), {
            id: 'main', icon: c.icon ? 'upload' : '', items: T.items, remember: c.remember,
            onClick: (a) => { show(T.did[a.id] || a.label); },
            onSelect: (it) => { show(T.did[it.id]); if (it.danger) say(T.did[it.id], { tone: 'warn' }); },
          });
          return () => s.destroy();
        },
        code: (c) => {
          const T = SP_T[c.lang];
          return tabsOf(`import { splitBtn, splitButton } from '@gecko-ui-kit/overlays'

box.innerHTML = splitBtn(${obj({ label: T.label, icon: c.icon ? 'upload' : '', variant: c.variant, size: c.size })})
splitButton(box.querySelector('.gk-splitbtn'), {${c.icon ? "\n  icon: 'upload'," : ''}
  items: ${spItemsCode(T.items)},${c.remember ? '\n  remember: true,     // the main half takes the last action picked' : ''}${c.lang === 'th' ? `\n  words: { more: ${q(T.more)} },   // the ▾'s name for screen readers` : ''}
  onClick: (action) => publish(),          // action = { id: 'main', label: ${q(T.label)} }${c.remember ? ', or the remembered one' : ''}
  onSelect: (item) => run(item.id),        // 'draft' | 'later' | 'review' | 'discard'
})`, O.splitBtn({ label: T.label, icon: c.icon ? 'upload' : '', variant: c.variant, size: c.size, words: { more: T.more } }));
        },
      },
      {
        title: 'Remembers your choice',
        desc: 'Pick “Export PDF” and the main half becomes “Export PDF” for next time; the first action moves to the top of the menu and the current one has a tick. <code>value</code> is the id it does now.',
        stage: { height: 300 },
        controls: [
          { type: 'switch', key: 'block', label: 'Full width', value: false },
          { type: 'seg', key: 'align', label: 'Menu lines up', options: [['end', 'Right edge'], ['start', 'Left edge']], value: 'end' },
          { type: 'select', key: 'value', label: 'Starts as', options: [['', 'Export Excel (main)'], ['csv', 'Export CSV'], ['pdf', 'Export PDF'], ['print', 'Print']], value: '' },
          { type: 'button', key: 'back', label: 'Back to the main action', icon: 'refresh', run: (stage) => stage.querySelector('.gk-splitbtn')?.__split?.set(null) },
        ],
        html: (c) => `<div class="cp-spl-report${c.block ? ' cp-spl-report--block' : ''}"><div class="cp-spl-report__head"><b>March bookings</b><small>128 rentals · ฿184,200</small></div>${O.splitBtn({ label: 'Export Excel', icon: 'download', variant: 'dark', block: c.block })}<p class="cp-note">value: <b class="cp-spl__val">${c.value ? q(c.value) : 'null'}</b></p></div>`,
        mount: (stage, c) => {
          const val = stage.querySelector('.cp-spl__val');
          const s = O.splitButton(stage.querySelector('.gk-splitbtn'), {
            id: 'xlsx', icon: 'download', items: SP_EXPORT, remember: true, value: c.value || null, align: c.align,
            onClick: (a) => say(`${a.label}…`, { icon: a.icon || 'download' }),
            onSelect: (it) => say(`${it.label}…`, { icon: it.icon }),
            onChange: (id) => { val.textContent = id ? q(id) : 'null'; M.flash(val); },
          });
          return () => s.destroy();
        },
        code: (c) => tabsOf(`import { splitButton } from '@gecko-ui-kit/overlays'

const s = splitButton(document.querySelector('#export'), {   // an empty element: it builds the button
  label: 'Export Excel', id: 'xlsx', icon: 'download', variant: 'dark',${c.block ? ' block: true,' : ''}
  items: [
    { id: 'csv', label: 'Export CSV', icon: 'table' },
    { id: 'pdf', label: 'Export PDF', icon: 'file' },
    { id: 'print', label: 'Print', icon: 'printer' },
    '-',
    { label: 'Share', section: true },          // a small heading
    { id: 'mail', label: 'Email to owner', icon: 'mail' },
  ],
  remember: true,${c.value ? `\n  value: ${q(c.value)},                           // starts as this action` : ''}${c.align === 'start' ? "\n  align: 'start',                          // menu under the left edge" : ''}
  onClick: (action) => exportAs(action.id),       // whatever the main half says now
  onChange: (id) => localStorage.setItem('export', id ?? ''),
})
s.set(null)   // back to “Export Excel”`, '<div id="export"></div>'),
      },
    ],
    api: [
      ['splitBtn({ label, icon, variant, size, block, words })', "The two halves as HTML (a <code>role=\"group\"</code> of two <code>.gk-btn</code>). <code>variant</code>: <code>''</code>, <code>'primary'</code>, <code>'dark'</code>, <code>'ghost'</code>."],
      ['splitButton(el, { label, id, icon, items, remember, value, align, words, onClick, onSelect, onChange, onOpen, onClose })', "<code>items</code>: <code>{ id, label, icon, danger, kbd }</code>, <code>'-'</code> for a line, <code>{ label, section: true }</code> for a heading. <code>onClick(action)</code>: the main half (<code>action</code> is what it does now). <code>onSelect(item)</code>: a menu action. <code>remember</code>: the main half takes the last action picked; <code>onChange(id, item)</code> then tells you, <code>value</code> sets it."],
      ['s.value · s.set(id) · s.open() · s.close() · s.isOpen · s.update(opts) · s.destroy()', '<code>set(null)</code> goes back to the main action (no <code>onChange</code>). <code>s.main</code> / <code>s.toggle</code> are the two buttons.'],
      ['words: { more, group }', '<code>more</code>: the ▾’s name (“More actions”). <code>group</code>: the group’s name (default the label).'],
    ],
    notes: '<p>The ▾ has <code>aria-haspopup="menu"</code>, <code>aria-expanded</code> and its own name; the menu has <code>role="menu"</code> and its actions <code>role="menuitem"</code>. ↓ / Enter / Space open it on the first action, ↑ on the last; ↑ ↓ Home End move; Esc or Tab close it and the focus goes back to the ▾. The menu is <code>menu()</code> from overlays, so it slides in and keeps inside the screen on phones. With reduced motion the ▾ and the label change without moving.</p>',
  },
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

  /* ======================================================================= progress › background task */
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

  /* ======================================================================= progress › upload queue */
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

  /* ======================================================================= progress › usage bar */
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

  /* ======================================================================= progress › time left */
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
  like: {
    title: 'Like & bookmark',
    lead: 'On / off icon buttons that celebrate when they turn on. The heart <b>pops</b> with a ring and a <b>burst of dots</b>, the star does the same, and the bookmark <b>fills from the top</b>, dips a little and throws a few sparks. An optional count <b>rolls</b> up — or down when the like is taken back.',
    examples: [
      {
        title: 'Like, star and save',
        desc: 'Click them, then click again to take it back. Each is a real button with <code>aria-pressed</code>; <code>bindAll()</code> wires every <code>.gk-lk</code> button inside it for you.',
        stage: { height: 280 },
        controls: [
          { type: 'seg', key: 'kind', label: 'First button', options: [['heart', 'Heart'], ['star', 'Star']], value: 'heart' },
          { type: 'seg', key: 'size', label: 'Size', options: [['sm', 'Small'], ['', 'Regular'], ['lg', 'Large']], value: '' },
          { type: 'switch', key: 'count', label: 'Count', value: true },
          { type: 'switch', key: 'icon', label: 'Icon only', value: false },
          { type: 'switch', key: 'on', label: 'Starts liked', value: false },
          { type: 'switch', key: 'rm', label: 'Reduced motion', value: false },
        ],
        html: (c) => `<article class="cp-post"><div class="cp-post__pic">${icon('coffee')}</div><div class="cp-post__body"><b>Iced oat latte is back</b><small>Corner Café · 2 h ago</small></div><div class="cp-post__bar">${lkPair(c).map(C.likeBtn).join('')}</div></article>`,
        mount: (stage, c) => {
          M.reduceMotion(c.rm ? true : null);
          stage.querySelectorAll('.gk-lk').forEach((b) => C.likeButton(b, {
            onChange: (on, n) => say(`${LK_T.en[on ? 'on' : 'off'][b.dataset.kind]}${n != null ? ` · ${n.toLocaleString()}` : ''}`, { icon: on ? 'check' : 'minus' }),
          }));
          return () => M.reduceMotion(null);
        },
        code: (c) => {
          const [a, b] = lkPair(c);
          return tabsOf(`import { likeBtn, likeButton, bindAll } from '@gecko-ui-kit/components'
${c.rm ? "import { reduceMotion } from '@gecko-ui-kit/motion'\n\nreduceMotion(true)   // no pop or burst: the colour just changes and the number swaps\n" : ''}
bar.innerHTML =
  likeBtn(${obj(a)}) +
  likeBtn(${obj(b)})
bindAll(bar)   // wires every .gk-lk button inside bar

// likeButton() on a wired button gives you its handle (new options are merged in)
likeButton(bar.querySelector('.gk-lk--${c.kind}'), {
  onChange: (on, count) => api.react(postId, on),   // return the promise: if it fails, the button goes back
})`, lkPair(c).map(C.likeBtn).join('\n'), `/* the "on" colour and the second colour of the burst */
.gk-lk--${c.kind} { --gk-lk-c: var(--gk-hue-${c.kind === 'star' ? 'amber' : 'rose'}); --gk-lk-c2: var(--gk-hue-${c.kind === 'star' ? 'rose' : 'amber'}); }
.gk-lk--bookmark { --gk-lk-c: var(--gk-accent); }`);
        },
      },
      {
        title: 'Thai words, any colour, and a server that says no',
        desc: 'Every text comes from <code>words</code>. When <code>onChange</code> returns a promise that fails, the button goes back the way it was and shakes. Turn on “Server fails” and click it.',
        stage: { height: 200 },
        controls: [
          { type: 'seg', key: 'lang', label: 'Language', options: [['th', 'ไทย'], ['en', 'English']], value: 'th' },
          { type: 'select', key: 'kind', label: 'Kind', options: [['heart', 'Heart'], ['star', 'Star'], ['bookmark', 'Bookmark']], value: 'bookmark' },
          { type: 'select', key: 'tone', label: 'Colour', options: LK_TONES, value: '' },
          { type: 'switch', key: 'fail', label: 'Server fails', value: false },
        ],
        html: () => '<div class="cp-col"><div class="cp-lk2"></div><small class="cp-note">Click it, then click it again</small></div>',
        mount: (stage, c) => {
          const T = LK_T[c.lang];
          const like = C.likeButton(stage.querySelector('.cp-lk2'), {
            kind: c.kind, count: 42, tone: c.tone, size: 'lg', ...(T.words ? { words: T.words } : {}),
            onChange: (on) => fakePay(!c.fail, 500).then(() => say(T[on ? 'on' : 'off'][c.kind], { icon: 'check' }), (e) => { say(T.failed, { tone: 'warn' }); throw e; }),
          });
          return () => like.destroy();
        },
        code: (c) => {
          const T = LK_T[c.lang];
          return tabsOf(`import { likeButton } from '@gecko-ui-kit/components'

const like = likeButton(document.querySelector('#save'), {
  kind: ${q(c.kind)}, count: 42, size: 'lg',${c.tone ? `\n  tone: ${q(c.tone)},                       // the "on" colour (a palette name or any CSS colour)` : ''}${T.words ? `\n  words: ${T.wordsCode},` : ''}
  // return the request: if it fails, the button goes back and shakes
  onChange: (on) => fetch('/api/posts/7/${c.kind === 'bookmark' ? 'save' : c.kind}', { method: on ? 'PUT' : 'DELETE' })
    .then((r) => { if (!r.ok) throw new Error(r.status) }),${c.fail ? '   // ← “Server fails” is on: the demo throws here' : ''}
})`, `<div id="save">\n${C.likeBtn({ kind: c.kind, count: 42, tone: c.tone, size: 'lg', ...(T.words ? { words: T.words } : {}) })}\n</div>`);
        },
      },
    ],
    api: [
      ['likeBtn({ kind, pressed, count, label, onLabel, iconOnly, size, tone, format, words, cls, attrs })', "The button as HTML. <code>kind</code>: <code>'heart'</code> (default), <code>'star'</code> or <code>'bookmark'</code>. <code>count</code>: a number shows a rolling count (leave it out for none). <code>label</code> / <code>onLabel</code>: the text and the text while on (bookmark: Save / Saved). <code>size</code>: <code>'sm'</code> <code>''</code> <code>'lg'</code>. <code>iconOnly</code>: a round button; the label (and count) become its <code>aria-label</code>. <code>tone</code>: <code>'accent'</code>, a palette name or any CSS colour."],
      ['likeButton(el, { …same options, onChange })', 'Wires a <code>.gk-lk</code> button (its state is read from the markup) or builds one inside an empty element. Called again on the same button it returns the same handle with the new options merged in. <code>onChange(pressed, count, like)</code> — return a promise and the button goes back (with a shake) if it fails.'],
      ['like.pressed · like.count · like.set(on, { silent, animate }) · like.toggle() · like.setCount(n) · like.destroy()', '<code>set()</code> counts ±1 like a click but does not call <code>onChange</code> unless <code>silent: false</code>. <code>setCount()</code> rolls to a new number (for example from the server).'],
      ['bindLikes(root) · bindAll(root)', '<code>bindAll</code> calls <code>bindLikes</code>, which wires every <code>.gk-lk</code> inside root and returns the handles.'],
      ['words: { like, star, save, saved, withCount(label, count) }', 'The default labels per kind, and the <code>aria-label</code> of an icon-only button with a count.'],
      ['--gk-lk-c · --gk-lk-c2 · --gk-lk-s', 'The "on" colour, the second burst colour and the icon size.'],
    ],
    notes: '<p>Each one is a real <code>&lt;button aria-pressed&gt;</code>, so screen readers say “Like, toggle button, pressed”. When the text changes (Save → Saved) the name read out stays “Save” and the change is in <code>aria-pressed</code>. The count is real text inside the button; icon-only buttons put it in their <code>aria-label</code>. The ring, dots and sparks are decoration and hidden from screen readers. With reduced motion there is no pop, burst, fill or roll: the colour changes and the number swaps at once.</p>',
  },

  /* ======================================================================= buttons › bell */
  bell: {
    title: 'Notification bell',
    lead: 'A switch for notifications that shows its state with the bell. Turn it on and the bell <b>rings</b> — big swing first, each one smaller, the clapper a beat behind, two little sound waves beside it. Turn it off and a <b>slash draws across</b> the bell.',
    examples: [
      {
        title: 'Notification switch',
        desc: 'Click it to switch. The line under the label rolls to “On” / “Off”. It is a <code>role="switch"</code>, so the label is its name and screen readers hear on / off.',
        stage: { height: 200 },
        controls: [
          { type: 'text', key: 'label', label: 'Label', value: 'Booking alerts' },
          { type: 'switch', key: 'on', label: 'Starts on', value: false },
          { type: 'switch', key: 'icon', label: 'Icon only', value: false },
          { type: 'seg', key: 'tone', label: 'Colour', options: [['accent', 'Accent'], ['good', 'Good'], ['teal', 'Teal']], value: 'accent' },
          { type: 'switch', key: 'rm', label: 'Reduced motion', value: false },
          { type: 'button', key: 'ring', label: 'Ring it', icon: 'bell', run: (stage) => stage.querySelector('.gk-nbell')?.__nbell?.ring() },
        ],
        html: (c) => `<div class="cp-col">${C.bellBtn(bellOpts(c))}</div>`,
        mount: (stage, c) => {
          M.reduceMotion(c.rm ? true : null);
          C.bellSwitch(stage.querySelector('.gk-nbell'), { onChange: (on) => say(on ? `${c.label || 'Notifications'}: on` : `${c.label || 'Notifications'}: off`, { icon: 'bell' }) });
          return () => M.reduceMotion(null);
        },
        code: (c) => tabsOf(`import { bellBtn, bellSwitch, bindAll } from '@gecko-ui-kit/components'
${c.rm ? "import { reduceMotion } from '@gecko-ui-kit/motion'\n\nreduceMotion(true)   // no ring, the slash appears at once\n" : ''}
box.innerHTML = bellBtn(${obj(bellOpts(c))})
bindAll(box)   // wires every .gk-nbell switch inside box

const bell = bellSwitch(box.querySelector('.gk-nbell'), {
  onChange: (on) => saveSetting('booking-alerts', on),   // return a promise: if it fails, it switches back
})
// later, when something new comes in:
bell.ring()`, C.bellBtn(bellOpts(c))),
      },
      {
        title: 'A list of topics (Thai or English)',
        desc: 'One switch per topic. The labels come from your data, the “On / Off” line from <code>words</code>. Turn on “Saving fails” and switch one: it goes back and shakes.',
        stage: { height: 300 },
        controls: [
          { type: 'seg', key: 'lang', label: 'Language', options: [['th', 'ไทย'], ['en', 'English']], value: 'th' },
          { type: 'switch', key: 'fail', label: 'Saving fails', value: false },
        ],
        html: (c) => `<div class="cp-bells"><b class="cp-bells__title">${esc(BELL_T[c.lang].title)}</b>${BELL_T[c.lang].topics.map(([id]) => `<div class="cp-bells__row" data-topic="${id}"></div>`).join('')}</div>`,
        mount: (stage, c) => {
          const T = BELL_T[c.lang];
          const list = T.topics.map(([id, label, on]) => C.bellSwitch(stage.querySelector(`[data-topic="${id}"]`), {
            label, on, ...(T.words ? { words: T.words } : {}),
            onChange: (v) => fakePay(!c.fail, 450).then(() => say(T[v ? 'on' : 'off'](label), { icon: 'bell' }), (e) => { say(T.failed, { tone: 'warn' }); throw e; }),
          }));
          return () => list.forEach((b) => b.destroy());
        },
        code: (c) => {
          const T = BELL_T[c.lang];
          return tabsOf(`import { bellSwitch } from '@gecko-ui-kit/components'

const topics = [
${T.topics.map(([id, l, on]) => `  { id: ${q(id)}, label: ${q(l)}, on: ${on} },`).join('\n')}
]
topics.forEach(({ id, label, on }) => bellSwitch(list.querySelector(\`[data-topic="\${id}"]\`), {
  label, on,${T.words ? `\n  words: ${T.wordsCode},` : ''}
  onChange: (on) => fetch(\`/api/notify/\${id}\`, { method: 'PUT', body: JSON.stringify({ on }) })
    .then((r) => { if (!r.ok) throw new Error(r.status) }),${c.fail ? '   // ← “Saving fails” is on: the demo throws here' : ''}
}))`, `<div id="topics">\n${T.topics.map(([id]) => `  <div data-topic="${id}"></div>`).join('\n')}\n</div>`, `#topics { display: grid; gap: 8px; }
#topics .gk-nbell { width: 100%; }   /* one full-width row each */`);
        },
      },
    ],
    api: [
      ['bellBtn({ on, label, iconOnly, tone, words, cls, attrs })', "The switch as HTML. <code>label</code> is its visible name (default “Notifications”). <code>iconOnly</code>: only the round bell; the label becomes its <code>aria-label</code>. <code>tone</code>: <code>'accent'</code> <code>'good'</code>, a palette name or any CSS colour."],
      ['bellSwitch(el, { …same options, onChange })', 'Wires a <code>.gk-nbell</code> button (state read from the markup) or builds one inside an empty element. Called again on the same button it returns the same handle. <code>onChange(on, bell)</code> — return a promise and it switches back (with a shake) if it fails.'],
      ['bell.on · bell.set(on, { silent, animate }) · bell.toggle() · bell.ring() · bell.destroy()', '<code>set()</code> does not call <code>onChange</code> unless <code>silent: false</code>. <code>ring()</code> rings it again, for example when something new arrives.'],
      ['bindBells(root) · bindAll(root)', '<code>bindAll</code> calls <code>bindBells</code>, which wires every <code>.gk-nbell</code> inside root.'],
      ['words: { label, on, off }', 'The default label and the state line under it.'],
      ['--gk-nb-c · --gk-nb-bg', 'The "on" colour, and the circle behind the bell (the slash cuts through the bell in this colour).'],
    ],
    notes: '<p>It is a <code>&lt;button role="switch" aria-checked&gt;</code> named by its label (<code>aria-labelledby</code>), so screen readers say “Booking alerts, switch, on”. The “On / Off” line is only for the eyes (<code>aria-hidden</code>) so it is not read twice. Space and Enter switch it like any button. With reduced motion the bell does not ring and the slash appears at once.</p>',
  },

  /* ======================================================================= buttons › pay */
  pay: {
    title: 'Pay button',
    lead: 'The <a href="#/buttons/busy">busy-state button</a> made for checkout. Press it and a <b>card swipes</b> through a little reader slot, “Processing” slides in, and when your payment comes back the button <b>turns green</b> and “Paid” springs in with a <b>tick that draws itself</b>. If it fails, it turns red, shakes and offers “Try again”.',
    examples: [
      {
        title: 'Checkout',
        desc: 'Pick what the pretend payment does, then press the button. Screen readers hear “Processing payment…”, then “Payment complete” or the failure.',
        stage: { height: 260 },
        controls: [
          { type: 'seg', key: 'result', label: 'Payment', options: [['ok', 'Goes through'], ['fail', 'Declined']], value: 'ok' },
          { type: 'seg', key: 'variant', label: 'Variant', options: [['dark', 'Dark'], ['primary', 'Primary']], value: 'dark' },
          { type: 'switch', key: 'card', label: 'Card swipe', value: true },
          { type: 'switch', key: 'block', label: 'Full width', value: true },
          { type: 'range', key: 'back', label: 'Back to start after', min: 0, max: 6, step: 1, value: 3, unit: ' s' },
          { type: 'switch', key: 'rm', label: 'Reduced motion', value: false },
        ],
        html: (c) => `<div class="cp-pay"><div class="cp-pay__row"><span>${PAY_T.en.item}</span><b>฿700</b></div><div class="cp-pay__row cp-pay__total"><span>${PAY_T.en.total}</span><b>฿700</b></div>${C.payBtn({ label: PAY_T.en.label, variant: c.variant, block: c.block })}</div>`,
        mount: (stage, c) => {
          M.reduceMotion(c.rm ? true : null);
          const p = C.payButton(stage.querySelector('.gk-pay'), {
            card: c.card, back: c.back, onPay: () => fakePay(c.result === 'ok'),
            onDone: () => say(PAY_T.en.paid, { tone: 'good', icon: 'check' }), onFail: () => say(PAY_T.en.failed, { tone: 'warn' }),
          });
          return () => { p.destroy(); M.reduceMotion(null); };
        },
        code: (c) => tabsOf(`import { payBtn, payButton } from '@gecko-ui-kit/components'
${c.rm ? "import { reduceMotion } from '@gecko-ui-kit/motion'\n\nreduceMotion(true)   // no swipe or slides: the faces simply swap\n" : ''}
box.innerHTML = payBtn(${obj({ label: PAY_T.en.label, variant: c.variant, block: c.block })})

const pay = payButton(box.querySelector('.gk-pay'), {
  onPay: async () => {
    const r = await fetch('/api/checkout', { method: 'POST', body: JSON.stringify(cart) })
    if (!r.ok) throw new Error('Card declined')${c.result === 'fail' ? '   // ← “Declined” is picked: the demo fails here' : ''}
    return r.json()                                // resolves = paid
  },${c.card ? '' : "\n  card: false,                 // no card swipe: the label slides straight to “Processing”"}
  back: ${c.back},${c.back ? `                     // back to “${PAY_T.en.label}” after ${c.back} s` : '                     // stays “Paid”'}
  onDone: (receipt) => showReceipt(receipt),
  onFail: (error) => showCardForm(error),
})`, C.payBtn({ label: PAY_T.en.label, variant: c.variant, block: c.block })),
      },
      {
        title: 'Thai words',
        desc: 'The faces and what screen readers hear come from <code>words</code>. <code>minBusy</code> keeps “Processing” up long enough to be seen, even when the payment comes back at once.',
        stage: { height: 240 },
        controls: [
          { type: 'seg', key: 'lang', label: 'Language', options: [['th', 'ไทย'], ['en', 'English']], value: 'th' },
          { type: 'range', key: 'min', label: 'Shortest busy time', min: 0.5, max: 3, step: 0.5, value: 1.5, unit: ' s' },
        ],
        html: (c) => { const T = PAY_T[c.lang]; return `<div class="cp-pay"><div class="cp-pay__row"><span>${T.item}</span><b>฿700</b></div>${C.payBtn({ label: T.label, variant: 'primary', block: true, ...(T.words ? { words: T.words } : {}) })}</div>`; },
        mount: (stage, c) => {
          const T = PAY_T[c.lang];
          const p = C.payButton(stage.querySelector('.gk-pay'), { minBusy: c.min, back: 3, ...(T.words ? { words: T.words } : {}), onPay: () => fakePay(true, 100) });
          return () => p.destroy();
        },
        code: (c) => {
          const T = PAY_T[c.lang];
          return tabsOf(`import { payButton } from '@gecko-ui-kit/components'

const pay = payButton(document.querySelector('#pay'), {
  label: ${q(T.label)}, variant: 'primary', block: true,
  minBusy: ${c.min},                  // seconds “Processing” shows at least${T.words ? `\n  words: ${T.wordsCode},` : ''}
  onPay: () => chargeCard(order),
})
pay.setLabel(${q(c.lang === 'th' ? 'ชำระ ฿850' : 'Pay ฿850')})   // when the total changes`, `<div id="pay"></div>`);
        },
      },
    ],
    api: [
      ['payBtn({ label, variant, size, block, icon, words, cls, attrs })', "The button as HTML, built on <code>.gk-btn</code>. <code>variant</code>: <code>'dark'</code> (default) or <code>'primary'</code>. <code>size</code>: <code>'lg'</code> (default), <code>''</code> or <code>'sm'</code>. <code>icon</code>: shown before the label (<code>'card'</code>; <code>''</code> for none)."],
      ['payButton(el, { onPay, card, minBusy, back, words, onDone, onFail, …payBtn options })', '<code>onPay(pay)</code> runs while it is busy: resolve to pay, throw / reject / return <code>false</code> to fail. <code>card</code> (true): the card swipe. <code>minBusy</code> (1.4 s): the shortest busy time. <code>back</code> (3 s): when it returns to the start after paying, <code>0</code> = stays “Paid”. <code>el</code> is a <code>.gk-pay</code> button or an empty element to build one in.'],
      ['pay.state · pay.pay() · pay.reset() · pay.setLabel(text) · pay.destroy()', "<code>state</code> is <code>'idle'</code>, <code>'busy'</code>, <code>'done'</code> or <code>'failed'</code>. <code>pay()</code> starts as if pressed and resolves to true / false."],
      ['words: { label, busy, done, retry, sayBusy, sayDone, sayFail(error) }', 'The faces and what the live region says. <code>sayFail</code> gets the error, so you can read out your own message.'],
      ['--gk-pay-card · .gk-pay.gk-is-done · .gk-pay.gk-is-failed', 'The card colour, and the green / red finished looks.'],
    ],
    notes: '<p>While it works the button has <code>aria-busy="true"</code> and <code>aria-disabled="true"</code> and ignores presses, but it is not <code>disabled</code>, so the keyboard focus stays on it. A polite <code>role="status"</code> next to it says “Processing payment…”, then “Payment complete” or the failure. The busy, paid and retry faces are hidden from screen readers (the live region says it instead). With reduced motion there is no swipe, slide or bounce: the faces swap and the dots stand still.</p>',
  },

  /* ======================================================================= buttons › speeddial */
  speeddial: {
    title: 'Speed dial',
    lead: 'A round floating button that opens a few quick actions. The <b>+ turns into an ×</b> and the actions <b>spring out one after another</b>, nearest first, each label sliding in a beat later. Escape, a click outside or tabbing away folds them back.',
    examples: [
      {
        title: 'Quick actions',
        desc: 'Open it with the mouse, or Tab to it and press Enter: the focus moves to the nearest action, and the arrow keys walk along them. Pick one and the focus comes back to the button.',
        stage: { height: 440 },
        controls: [
          { type: 'range', key: 'n', label: 'Actions', min: 2, max: 5, step: 1, value: 4 },
          { type: 'seg', key: 'dir', label: 'Opens', options: [['up', 'Up'], ['down', 'Down']], value: 'up' },
          { type: 'seg', key: 'side', label: 'Side', options: [['right', 'Right'], ['left', 'Left']], value: 'right' },
          { type: 'switch', key: 'labels', label: 'Labels', value: true },
          { type: 'seg', key: 'lang', label: 'Language', options: [['en', 'English'], ['th', 'ไทย']], value: 'en' },
          { type: 'switch', key: 'rm', label: 'Reduced motion', value: false },
        ],
        html: (c) => `<div class="cp-sd${c.dir === 'down' ? ' cp-sd--down' : ''}${c.side === 'left' ? ' cp-sd--left' : ''}"><div class="cp-sd__head"><b>Bikes</b><small>4 of 12</small></div><ul class="cp-sd__list">${SD_ROWS.map(([plate, model, st, tone]) => `<li><span class="gk-cell__text"><b>${plate}</b><small>${model}</small></span>${C.tag(st, tone)}</li>`).join('')}</ul><div class="cp-sd__dial"></div></div>`,
        mount: (stage, c) => {
          M.reduceMotion(c.rm ? true : null);
          const d = C.speedDial(stage.querySelector('.cp-sd__dial'), {
            actions: sdActs(c), direction: c.dir, side: c.side, labels: c.labels, ...(c.lang === 'th' ? { words: { label: 'สร้างใหม่', actions: 'คำสั่งด่วน' } } : {}),
            onSelect: (a) => say(a.label, { icon: a.icon }),
          });
          return () => { d.destroy(); M.reduceMotion(null); };
        },
        code: (c) => tabsOf(`import { speedDial } from '@gecko-ui-kit/components'
${c.rm ? "import { reduceMotion } from '@gecko-ui-kit/motion'\n\nreduceMotion(true)   // the actions appear and go at once\n" : ''}
const dial = speedDial(document.querySelector('#create'), {
  actions: [
${sdActs(c).map((a) => `    { id: ${q(a.id)}, label: ${q(a.label)}, icon: ${q(a.icon)} },`).join('\n')}
  ],${c.dir === 'down' ? "\n  direction: 'down',           // fans out downwards (a button near the top)" : ''}${c.side === 'left' ? "\n  side: 'left',                // the button sits on the left; labels point right" : ''}${c.labels ? '' : '\n  labels: false,               // icons only (each keeps its label as aria-label)'}${c.lang === 'th' ? "\n  words: { label: 'สร้างใหม่', actions: 'คำสั่งด่วน' },   // the button's name and the list's name" : ''}
  onSelect: (action) => openEditor(action.id),
})
// or pin it to the corner of the screen: speedDial(el, { fixed: true, … })`, '<div id="create"></div>', `/* the dial only takes the button's room; the actions float over the page */
#create { position: absolute; ${c.dir === 'down' ? 'top' : 'bottom'}: 16px; ${c.side}: 16px; }`),
      },
    ],
    api: [
      ['speedDial(el, { actions, direction, side, labels, fixed, icon, words, onSelect, onToggle })', "<code>actions</code>: <code>[{ id, label, icon, onClick }]</code> — <code>icon</code> is an icon name or an <code>&lt;svg&gt;</code> string. <code>direction</code>: <code>'up'</code> (default) or <code>'down'</code>. <code>side</code>: <code>'right'</code> (default) or <code>'left'</code>. <code>labels: false</code> shows icons only. <code>fixed: true</code> pins it to the screen corner (<code>--gk-sd-x</code> / <code>--gk-sd-y</code> set the gap). <code>icon</code>: the main button's icon (<code>'plus'</code>)."],
      ['onSelect(action, dial) · onToggle(open, dial)', 'Picking an action closes the dial, gives the focus back to the button, then calls <code>action.onClick</code> and <code>onSelect</code>.'],
      ['dial.isOpen · dial.open({ focus }) · dial.close({ focus }) · dial.toggle() · dial.setActions(list) · dial.destroy()', '<code>focus: true</code> moves the focus to the nearest action (open) or back to the button (close).'],
      ['words: { label, actions }', 'The main button’s name (“Create new”) and the list’s name.'],
      ['--gk-sd-c · .gk-sdial__fab · .gk-sdial__act · .gk-sdial__label', 'The main colour, and the parts to style.'],
    ],
    notes: '<p>The main button has <code>aria-expanded</code> and <code>aria-controls</code> and keeps one name (“Create new”); the open state is in <code>aria-expanded</code>. The actions are a list of real buttons that is <code>hidden</code> while closed, so nobody tabs into buttons they cannot see. Opened from the keyboard, the focus goes to the nearest action; ↑ / ↓ (Home / End) walk along them and back to the button; Escape closes and returns the focus; tabbing out or clicking outside closes it. With reduced motion the actions appear and go at once and the + jumps to ×.</p>',
  },
};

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

/* ---------------- before / after page data ---------------- */
const BA_TH = { before: 'สว่าง', after: 'มืด', label: 'เส้นแบ่งสว่างกับมืด', value: (n) => `ฝั่งสว่าง ${n}%` };
const baScene = (side) => `<div class="cp-ba-scene gk-is-${side}" role="img" aria-label="${side === 'before' ? 'Before: the shop front, grey and unlit' : 'After: the shop front with warm lights, a striped awning and a plant by the door'}">`
  + '<i class="cp-ba-scene__sun"></i><i class="cp-ba-scene__wall"></i><i class="cp-ba-scene__sign"></i><i class="cp-ba-scene__awning"></i><i class="cp-ba-scene__win"></i><i class="cp-ba-scene__door"></i><i class="cp-ba-scene__plant"></i></div>';
const baCard = (theme, th) => `<div class="cp-ba-card" data-theme="${theme}" inert><div class="cp-ba-card__in">`
  + `<div class="cp-ba-card__top">${C.av(th ? ACT_TH_PEOPLE[0] : people[0])}<span class="cp-ba-card__who"><b>${th ? 'พิม' : 'Pim Wong'}</b><small>${th ? 'หัวหน้าทีมออกแบบ' : 'Design lead'}</small></span>${C.tag(th ? 'ออนไลน์' : 'Online', 'good')}</div>`
  + `<div class="cp-ba-card__kpis">${C.kpi(th ? 'งานจอง' : 'Bookings', '128', th ? '+12 วันนี้' : '+12 today')}${C.kpi(th ? 'ยอดขาย' : 'Revenue', '฿42k', th ? 'เดือนนี้' : 'this month')}</div>`
  + `<span class="gk-meter gk-is-good"><i style="transform:scaleX(.68)"></i></span>`
  + `<div class="cp-ba-card__btns">${C.btn(th ? 'ส่งข้อความ' : 'Message', { size: 'sm', icon: 'chat' })}${C.btn(th ? 'ดูโปรไฟล์' : 'View profile', { size: 'sm', variant: 'primary' })}</div></div></div>`;
