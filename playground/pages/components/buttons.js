/* Buttons pages: the Components section 'buttons' in nav.js. Each key is one of its sub-page ids.
   Helpers every Components page uses come from ./shared.js; the data below is only for these pages.
   See kit.js for the page definition format. */
import { M, C, O, icon, esc, q } from '../../kit.js';
import { lit, obj, arg, tabsOf, labelOf, say } from './shared.js';

/* ---------------- button demo data ---------------- */
const ICONS = [['', 'None'], ['check', 'Check'], ['plus', 'Plus'], ['send', 'Send'], ['download', 'Download'], ['heart', 'Heart'], ['arrowR', 'Arrow']];
const ICON_BTNS = [['bell', 'Notifications'], ['search', 'Search'], ['settings', 'Settings'], ['heart', 'Favourite'], ['edit', 'Edit'], ['trash', 'Delete']];
const TOGGLE_ICONS = [['heart', 'Favourite'], ['star', 'Star'], ['bell', 'Follow'], ['flag', 'Flag']];

/* ---------------- buttons ---------------- */
const actionBtns = (c, demo) => C.btn('Cancel', { variant: 'ghost', size: c.size, attrs: demo ? 'data-cancel' : '' })
  + C.btn(c.danger ? 'Delete' : 'Save', { variant: c.danger ? 'danger' : 'primary', size: c.size, icon: c.danger ? 'trash' : 'check' });
const ACTIONS_CSS = {
  end: '/* buttons sit at the right end of the row */\n.actions { display: flex; justify-content: flex-end; gap: 8px; }',
  start: '/* buttons sit at the left */\n.actions { display: flex; justify-content: flex-start; gap: 8px; }',
  fill: '/* two equal buttons that fill the row (nice on phones) */\n.actions { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }',
};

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

/* ======================= Buttons: quantity, swipe to confirm, toggle group, follow, resend, back to top, glow, split (0.36.0) ======================= */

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
  /* ======================================================================= buttons › like */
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
  /* ======================================================================= buttons › copy */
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
          // written by hand, not with obj(): "Soft" is variant: '' and has to be shown (the default is 'link')
          const o = [c.seconds === 30 ? '' : `seconds: ${c.seconds}`, c.variant === 'link' ? '' : `variant: ${q(c.variant)}`, c.start ? 'startCounting: true' : ''].filter(Boolean);
          const opts = o.length ? `{ ${o.join(', ')} }` : '';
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
};
