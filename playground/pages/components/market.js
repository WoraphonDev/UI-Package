/* Marketplace & ads pages: the Components section 'market' in nav.js. Each key is one of its sub-page ids.
   Helpers every Components page uses come from ./shared.js; the data below is only for these pages.
   See kit.js for the page definition format. */
import { M, C, O, icon, esc, q } from '../../kit.js';
import { lit, obj, tabsOf } from './shared.js';
import { bookingEmail } from './email.js';

/* ======================= Marketplace & ads (0.35.0) ======================= */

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

/* ================= Marketplace & ads (group d): photo order · ad stats · seller badge · report listing ================= */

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

/* ======================= Marketplace, part 2 (0.39.0): book bar, booking request, compare tray, saved search, offer, slot bid ======================= */
/* book bar page */
const BKB_TH = {
  label: 'การจอง', per: (u) => `/ ${u}`, units: { day: 'วัน' }, was: (p) => `ปกติ ${p}`, addDates: 'เลือกวันที่', changeDates: (t) => `เปลี่ยนวันที่ ${t}`,
  book: 'จองเลย', bookTotal: (t) => `จอง · ${t}`, busy: 'กำลังจอง…', done: 'จองแล้ว', failed: 'จองไม่สำเร็จ ลองอีกครั้ง',
};
const BKB_TH_LIT = `{
    per: (u) => \`/ \${u}\`, units: { day: 'วัน' }, addDates: 'เลือกวันที่',
    book: 'จองเลย', bookTotal: (t) => \`จอง · \${t}\`, busy: 'กำลังจอง…', done: 'จองแล้ว',
  }`;

/** the picked dates as a label (Thai) or { start, end } (English: the bar writes it with formatRange) */
const bkbDates = (c) => {
  if (c.dates !== 'picked') return null;
  const v = { start: mkDay(3), end: mkDay(6) };
  return c.lang === 'th' ? C.formatRange(v, { locale: 'th-TH', words: { count: (n) => `${n} วัน` } }) : v;
};
const bkbOpts = (c, extra = {}) => ({
  price: 250, unit: 'day', was: c.deal ? 320 : null, dates: bkbDates(c), total: c.dates === 'picked' ? 1000 : null,
  note: c.note ? (c.lang === 'th' ? 'ยกเลิกฟรีก่อน 24 ชม.' : 'Free cancellation up to 24 h before') : '',
  format: mkBaht, words: c.lang === 'th' ? BKB_TH : undefined, ...extra,
});
const BKB_TEXT = {
  en: ['Automatic scooter 125cc', 'Nimman, Chiang Mai · ★ 4.86 (128)', 'Easy to ride, light and quiet: right for town and the road up to Doi Suthep. Two helmets, a phone holder and a rain cover come with it.',
    'What is included', 'Two clean helmets in your size, a phone holder, a rain poncho, a lock and a full tank. Pick-up at the shop on Nimman soi 7, or we bring it to your hotel for ฿100.',
    'Before you ride', 'Bring a passport or ID card and a driving licence for motorbikes. A ฿2,000 deposit is held and returned when the bike comes back.', 'Price per day', 'Check dates',
    'Where to go', 'Up to Doi Suthep and Wat Phra That at sunrise, the Samoeng loop for a whole day, or the night markets on Wualai Road on a Saturday. Keep the headlights on and fill up at the big stations.'],
  th: ['สกู๊ตเตอร์ออโต้ 125cc', 'นิมมาน, เชียงใหม่ · ★ 4.86 (128)', 'ขับง่าย เบา เงียบ เหมาะกับในเมืองและทางขึ้นดอยสุเทพ มีหมวกกันน็อก 2 ใบ ที่วางมือถือ และผ้าคลุมกันฝนให้',
    'มีอะไรให้บ้าง', 'หมวกสะอาด 2 ใบตามไซซ์ ที่วางมือถือ เสื้อกันฝน กุญแจล็อก และน้ำมันเต็มถัง รับรถที่ร้านนิมมานซอย 7 หรือส่งถึงโรงแรม ฿100',
    'ก่อนออกเดินทาง', 'ใช้พาสปอร์ตหรือบัตรประชาชน และใบขับขี่รถจักรยานยนต์ วางมัดจำ ฿2,000 ได้คืนเมื่อคืนรถ', 'ราคาต่อวัน', 'ดูวันว่าง',
    'ไปเที่ยวไหนดี', 'ขึ้นดอยสุเทพไหว้พระธาตุตอนเช้า วนลูปสะเมิงทั้งวัน หรือเดินตลาดถนนวัวลายคืนวันเสาร์ เปิดไฟหน้าไว้เสมอ และเติมน้ำมันที่ปั๊มใหญ่'],
};
const bkbPhone = (c) => {
  const t = BKB_TEXT[c.lang] || BKB_TEXT.en;
  return `<div class="cp-bkb-phone"><div class="cp-bkb-scroll"><img class="cp-bkb-hero" src="${mkPhoto('moto', 0, 0)}" alt="">`
    + `<div class="cp-bkb-body"><h4>${esc(t[0])}</h4><small>${esc(t[1])}</small><p>${esc(t[2])}</p>`
    + `<div class="cp-bkb-box"><div><small>${esc(t[7])}</small><b>฿250</b></div><button type="button" class="gk-btn gk-btn--primary">${esc(t[8])}</button></div>`
    + `<h5>${esc(t[3])}</h5><p>${esc(t[4])}</p><h5>${esc(t[5])}</h5><p>${esc(t[6])}</p><h5>${esc(t[9])}</h5><p>${esc(t[10])}</p></div></div><div class="cp-bkb-bar"></div></div>`;
};

/* booking request page */
const BRQ_RENTER = { name: 'Anna Keller', tone: 'rose', rating: 4.9, trips: 12, verified: true };
const BRQ_TH = {
  label: (n) => `คำขอจองจาก ${n}`, new: 'คำขอใหม่', trips: (n) => `เช่าแล้ว ${n} ครั้ง`, verified: 'ยืนยันตัวตนแล้ว', rated: (r) => `คะแนน ${r} จาก 5`,
  total: 'ผู้เช่าจ่าย', earn: 'คุณได้รับ', within: (t) => `ตอบภายใน ${t}`, timeLeft: (d, h, m) => (d ? `${d} วัน ${h} ชม.` : h ? `${h} ชม. ${m} นาที` : `${m} นาที`),
  accept: 'ยืนยัน', decline: 'ปฏิเสธ', message: 'แชท', why: 'เหตุผลที่ปฏิเสธ', back: 'กลับ', confirmDecline: 'ปฏิเสธคำขอ',
  accepting: 'กำลังยืนยัน…', declining: 'กำลังปฏิเสธ…', accepted: 'ยืนยันแล้ว', acceptedSub: (n) => `แจ้ง ${n} แล้ว วันเหล่านี้ถูกล็อกไว้ให้`,
  declined: 'ปฏิเสธแล้ว', declinedSub: (r) => (r ? `เหตุผล: ${r}` : 'แจ้งผู้เช่าแล้ว'), expired: 'หมดเวลา', expiredSub: 'ไม่ได้ตอบภายในเวลาที่กำหนด',
  failed: 'ทำรายการไม่สำเร็จ ลองอีกครั้ง', reasons: ['วันนั้นไม่ว่าง', 'เช่าสั้นเกินไป', 'เหตุผลอื่น'],
};
const BRQ_TH_LIT = `{
    new: 'คำขอใหม่', trips: (n) => \`เช่าแล้ว \${n} ครั้ง\`, verified: 'ยืนยันตัวตนแล้ว',
    total: 'ผู้เช่าจ่าย', earn: 'คุณได้รับ', within: (t) => \`ตอบภายใน \${t}\`,
    accept: 'ยืนยัน', decline: 'ปฏิเสธ', accepted: 'ยืนยันแล้ว', declined: 'ปฏิเสธแล้ว', expired: 'หมดเวลา',
    reasons: ['วันนั้นไม่ว่าง', 'เช่าสั้นเกินไป', 'เหตุผลอื่น'],
  }`;
const brqOpts = (c) => {
  const now = Date.now(), win = +c.window * 36e5, left = c.window === '24' ? (9 * 60 + 42) * 6e4 : 9 * 6e4 + 30e3;
  const th = c.lang === 'th';
  return {
    renter: th ? { ...BRQ_RENTER, name: 'อันนา เคลเลอร์' } : BRQ_RENTER,
    listing: { title: th ? MK_ROWS[0][4] : MK_ROWS[0][3], image: mkPhoto('moto', 0, 0) },
    dates: th ? C.formatRange({ start: mkDay(5), end: mkDay(8) }, { locale: 'th-TH', words: { count: (n) => `${n} วัน` } }) : { start: mkDay(5), end: mkDay(8) },
    total: 1000, earn: 900,
    message: c.message ? (th ? 'สวัสดีค่ะ ขอรับรถตอน 9 โมงเช้าได้ไหมคะ จะขึ้นดอยสุเทพค่ะ' : 'Hi! Could I pick it up at 9 in the morning? We are riding up to Doi Suthep.') : '',
    sentAt: now - (win - left), expiresAt: now + left,
    reasons: c.reasons === 'none' ? [] : undefined,
    format: mkBaht, words: th ? BRQ_TH : undefined,
  };
};

/* compare tray page */
const CMP_ROWS = [MK_ROWS[0], MK_ROWS[8], MK_ROWS[4], MK_ROWS[7]];
const CMP_TH = {
  label: 'เทียบรายการ', title: 'เทียบ', count: (n, max) => `${n} จาก ${max}`, empty: (i) => `ช่อง ${i}`, remove: (t) => `เอา ${t} ออก`, clear: 'ล้าง',
  go: (n) => `เทียบ ${n} รายการ`, full: (max) => `เทียบได้สูงสุด ${max} รายการ`, added: (t, n, max) => `เพิ่ม ${t} แล้ว ${n} จาก ${max}`, removed: (t, n, max) => `เอา ${t} ออกแล้ว ${n} จาก ${max}`,
};
const CMP_TH_LIT = `{
    title: 'เทียบ', count: (n, max) => \`\${n} จาก \${max}\`, clear: 'ล้าง',
    go: (n) => \`เทียบ \${n} รายการ\`, full: (max) => \`เทียบได้สูงสุด \${max} รายการ\`,
  }`;
const cmpItem = (row, lang) => ({ id: row[0], title: lang === 'th' ? row[4] : row[3], image: mkPhoto(row[1], row[2], 0), sub: `${mkBaht(row[7])} / ${lang === 'th' ? 'วัน' : 'day'}` });

/* saved search page */
const SVS_FILTERS = { en: ['Scooter', 'Chiang Mai', '฿200–฿500 a day', 'Instant book'], th: ['สกู๊ตเตอร์', 'เชียงใหม่', '฿200–฿500 ต่อวัน', 'จองได้ทันที'] };
const SVS_TH = {
  save: 'บันทึกการค้นหา', on: (f) => `แจ้งเตือน · ${f}`, newCount: (n) => `ใหม่ ${n}`, title: 'แจ้งเตือนเมื่อมีรายการใหม่', edit: 'การแจ้งเตือนของคุณ',
  filters: 'ตัวกรอง', often: 'บ่อยแค่ไหน', frequencies: { instant: 'ทันที', daily: 'วันละครั้ง', weekly: 'สัปดาห์ละครั้ง' }, name: 'ชื่อ',
  cancel: 'ยกเลิก', confirm: 'บันทึก', change: 'บันทึกการแก้ไข', saving: 'กำลังบันทึก…', saved: 'บันทึกแล้ว', off: 'ปิดการแจ้งเตือน', offing: 'กำลังปิด…',
  savedSay: (f) => `บันทึกแล้ว แจ้ง${f}`, offSay: 'ปิดการแจ้งเตือนแล้ว', failed: 'บันทึกไม่สำเร็จ ลองอีกครั้ง', close: 'ปิด',
};
const SVS_TH_LIT = `{
    save: 'บันทึกการค้นหา', on: (f) => \`แจ้งเตือน · \${f}\`, title: 'แจ้งเตือนเมื่อมีรายการใหม่',
    often: 'บ่อยแค่ไหน', frequencies: { instant: 'ทันที', daily: 'วันละครั้ง', weekly: 'สัปดาห์ละครั้ง' },
    name: 'ชื่อ', cancel: 'ยกเลิก', confirm: 'บันทึก', off: 'ปิดการแจ้งเตือน',
  }`;

/* make an offer page */
const OFR_TH = {
  title: 'ยื่นข้อเสนอราคา', asking: 'ราคาตั้ง', per: (u) => `/ ${u}`, units: { day: 'วัน' }, times: (n, u) => `${n} ${u}`, yours: (u) => `ราคาที่คุณเสนอต่อ${u}`,
  less: 'ลดลง', more: 'เพิ่มขึ้น', asked: 'ราคาตั้ง', off: (p) => `−${p}%`,
  zones: { great: 'มีโอกาสสูงมาก', good: 'มีโอกาสดี', low: 'เจ้าของอาจต่อรอง', tooLow: 'ต่ำกว่าราคาที่เจ้าของรับได้' },
  below: (a, p) => `ต่ำกว่าราคาตั้ง ${a} (−${p}%)`, same: 'เท่าราคาตั้ง', above: (a) => `สูงกว่าราคาตั้ง ${a}`, total: (t) => `รวม ${t}`,
  chance: 'โอกาสที่เจ้าของจะตกลง', message: 'ข้อความ (ไม่บังคับ)', messageHint: 'บอกเหตุผล เช่น "เช่าทั้งสัปดาห์ รับ-คืนที่ร้าน"',
  send: 'ส่งข้อเสนอ', sending: 'กำลังส่ง…', sent: 'ส่งข้อเสนอแล้ว', waiting: 'รอเจ้าของตอบกลับ',
  countered: (p) => `เจ้าของเสนอ ${p}`, counteredSub: 'ตกลงราคานี้ หรือเสนอใหม่', acceptCounter: (p) => `ตกลง ${p}`, accepting: 'กำลังตกลง…', again: 'เสนอใหม่',
  accepted: 'เจ้าของตกลงแล้ว', acceptedSub: (p) => `คุณจ่าย ${p} จองเลยเพื่อล็อกราคา`, declined: 'เจ้าของไม่รับข้อเสนอ', declinedSub: 'เจ้าของขอใช้ราคาตั้ง', failed: 'ส่งไม่สำเร็จ ลองอีกครั้ง',
};
const OFR_TH_LIT = `{
    title: 'ยื่นข้อเสนอราคา', asking: 'ราคาตั้ง', per: (u) => \`/ \${u}\`, units: { day: 'วัน' },
    zones: { great: 'มีโอกาสสูงมาก', good: 'มีโอกาสดี', low: 'เจ้าของอาจต่อรอง', tooLow: 'ต่ำกว่าราคาที่เจ้าของรับได้' },
    send: 'ส่งข้อเสนอ', sent: 'ส่งข้อเสนอแล้ว', countered: (p) => \`เจ้าของเสนอ \${p}\`, accepted: 'เจ้าของตกลงแล้ว',
  }`;

/* slot bid page */
const SBD_BIDS = [140, 115, 95, 80, 60, 45];
const SBD_VIEWS = [2400, 1500, 950, 600, 380];
const SBD_TH = {
  title: 'ประมูลตำแหน่งโฆษณา', place: 'อันดับ', bid: 'ราคาต่อวัน', views: 'คนเห็นต่อวัน', other: (n) => `ผู้ลงโฆษณา ${n}`, you: 'คุณ', notShown: 'ไม่แสดง',
  yours: 'ราคาที่คุณเสนอต่อวัน', less: 'ลดลง', more: 'เพิ่มขึ้น', youdBe: (n) => `คุณจะได้อันดับ ${n}`, out: 'ต่ำเกินไป โฆษณาจะไม่แสดง',
  viewsDay: (n) => `≈ ${n} ครั้งต่อวัน`, toNext: (a, n) => `เพิ่มอีก ${a} ได้อันดับ ${n}`, toIn: (a) => `เพิ่มอีก ${a} เพื่อให้แสดง`, bump: (a) => `เสนอ ${a}`,
  top: 'คุณอยู่อันดับ 1', days: 'จำนวนวัน', dayCount: (n) => `${n} วัน`, total: 'รวม', submit: 'ยืนยันการประมูล', sending: 'กำลังส่ง…', done: 'ส่งแล้ว',
  failed: 'ส่งไม่สำเร็จ ลองอีกครั้ง', moved: (n) => `ตอนนี้อยู่อันดับ ${n}`, movedOut: 'ตอนนี้ต่ำเกินไป โฆษณาจะไม่แสดง',
};
const SBD_TH_LIT = `{
    title: 'ประมูลตำแหน่งโฆษณา', place: 'อันดับ', bid: 'ราคาต่อวัน', views: 'คนเห็นต่อวัน', you: 'คุณ',
    youdBe: (n) => \`คุณจะได้อันดับ \${n}\`, toNext: (a, n) => \`เพิ่มอีก \${a} ได้อันดับ \${n}\`,
    dayCount: (n) => \`\${n} วัน\`, total: 'รวม', submit: 'ยืนยันการประมูล',
  }`;

export default {
  /* ======================================================================= market › listing */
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
  /* ======================================================================= market › feed */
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
  /* ======================================================================= market › filters */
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
  /* ======================================================================= market › savedsearch */
  savedsearch: {
    title: 'Saved search',
    lead: '“Tell me when something new matches.” A bell button that <b>stretches into a small panel</b> (the filters, how often, a name), then <b>shrinks back</b> into a filled-in “Alert on · Daily” with <b>a ring of the bell</b>.',
    examples: [
      {
        title: 'Above search results',
        desc: 'Save it, then tap it again to change how often or turn it off. Escape closes the panel.',
        stage: { height: 420, pad: true },
        controls: [
          { type: 'seg', key: 'often', label: 'Choices', options: [['3', 'Instant · Daily · Weekly'], ['2', 'Daily · Weekly']], value: '3' },
          { type: 'seg', key: 'start', label: 'At first', options: [['off', 'Not saved'], ['on', 'Alert on']], value: 'off' },
          { type: 'switch', key: 'fresh', label: 'New matches arrive', value: true },
          { type: 'seg', key: 'lang', label: 'Language', options: [['en', 'English'], ['th', 'ไทย']], value: 'en' },
        ],
        html: (c) => `<div class="cp-svs"><div class="cp-svs-head"><b>${c.lang === 'th' ? 'สกู๊ตเตอร์ให้เช่า 128 คัน' : '128 scooters for rent'}</b><small>${c.lang === 'th' ? 'เชียงใหม่ · เรียงตามความนิยม' : 'Chiang Mai · Most popular first'}</small></div><div class="cp-svs-box"></div>${[0, 8].map((i) => { const r = MK_ROWS[i]; return `<div class="cp-svs-row"><img src="${mkPhoto(r[1], r[2], 0)}" alt=""><div><b>${esc(c.lang === 'th' ? r[4] : r[3])}</b><small>${mkBaht(r[7])} / ${c.lang === 'th' ? 'วัน' : 'day'}</small></div></div>`; }).join('')}</div>`,
        mount: (stage, c) => {
          let t = 0;
          const ss = C.savedSearch(stage.querySelector('.cp-svs-box'), {
            filters: SVS_FILTERS[c.lang], frequencies: c.often === '3' ? ['instant', 'daily', 'weekly'] : ['daily', 'weekly'],
            value: c.start === 'on' ? { frequency: 'daily', name: SVS_FILTERS[c.lang].join(' · ') } : null,
            words: c.lang === 'th' ? SVS_TH : undefined,
            onSave: () => mkWait(700),
            onRemove: () => mkWait(500),
            onChange: (v) => { clearTimeout(t); if (v && c.fresh) t = setTimeout(() => ss.update({ newCount: 3 }), 2200); },
          });
          return () => { clearTimeout(t); ss.destroy(); };
        },
        code: (c) => tabsOf(`import { savedSearch } from '@gecko-ui-kit/components'

const ss = savedSearch(document.querySelector('#alerts'), {
  filters: ${c.lang === 'th' ? "['สกู๊ตเตอร์', 'เชียงใหม่', '฿200–฿500 ต่อวัน', 'จองได้ทันที']" : "['Scooter', 'Chiang Mai', '฿200–฿500 a day', 'Instant book']"},${c.often === '2' ? "\n  frequencies: ['daily', 'weekly']," : ''}${c.start === 'on' ? "\n  value: { frequency: 'daily', name: 'Scooters in Chiang Mai' },   // already saved" : ''}${c.lang === 'th' ? `\n  words: ${SVS_TH_LIT},` : ''}
  onSave: ({ frequency, name }) => api.saveSearch({ query, frequency, name }),
  onRemove: () => api.deleteSearch(savedId),
})${c.fresh ? '\n\n// later, when new listings match: a small red count pops onto the button\nss.update({ newCount: 3 })' : ''}`, '<div id="alerts"></div>'),
      },
    ],
    api: [
      ['savedSearch(el, { filters, name, value, frequencies, frequency, newCount, words, onSave, onRemove, onChange, onOpen, onClose })', '<code>filters</code>: words shown as chips. <code>value</code>: <code>null</code> or <code>{ frequency, name }</code>. <code>frequencies</code>: <code>instant</code>, <code>daily</code>, <code>weekly</code> (or your own, named in <code>words.frequencies</code>). <code>onSave</code> / <code>onRemove</code> may return a promise.'],
      ['ss.value · ss.open · ss.show() · ss.hide() · ss.set(value) · ss.update({ newCount, … }) · ss.destroy()', '<code>update({ newCount: 3 })</code> pops a count onto the button and rings the bell.'],
    ],
    notes: '<p>The button says whether it opens the panel (<code>aria-expanded</code>); the panel is a named group whose name field gets the focus, Enter saves and Escape closes it, and focus goes back to the button. Saving and turning off are said aloud. With reduced motion it opens and closes without the stretch.</p>',
  },
  /* ======================================================================= market › comparetray */
  comparetray: {
    title: 'Compare tray',
    lead: 'Pick a few listings while browsing and compare them side by side. The tray <b>rises from the bottom</b> with the first one; each photo <b>flies in an arc</b> from its card into the next place and <b>lands with a squash</b>. One too many and the tray <b>shakes</b>.',
    examples: [
      {
        title: 'While browsing',
        desc: 'Tap “Compare” on a few cards. Take one out with its × and the others slide along.',
        stage: { height: 480 },
        controls: [
          { type: 'seg', key: 'max', label: 'Places', options: [['2', '2'], ['3', '3'], ['4', '4']], value: '3' },
          { type: 'seg', key: 'lang', label: 'Language', options: [['en', 'English'], ['th', 'ไทย']], value: 'en' },
        ],
        html: (c) => `<div class="cp-cmp"><div class="cp-cmp-grid">${CMP_ROWS.map((r) => `<article class="cp-cmp-card" data-id="${r[0]}"><img src="${mkPhoto(r[1], r[2], 0)}" alt=""><b>${esc(c.lang === 'th' ? r[4] : r[3])}</b><small>${mkBaht(r[7])} / ${c.lang === 'th' ? 'วัน' : 'day'}</small><button type="button" class="gk-chip cp-cmp-add" aria-pressed="false">${icon('plus')}<span>${c.lang === 'th' ? 'เทียบ' : 'Compare'}</span></button></article>`).join('')}</div><div class="cp-cmp-tray"></div></div>`,
        mount: (stage, c) => {
          const sync = (items) => stage.querySelectorAll('.cp-cmp-card').forEach((card) => {
            const on = items.some((x) => x.id === card.dataset.id), b = card.querySelector('.cp-cmp-add');
            b.setAttribute('aria-pressed', String(on)); b.querySelector('svg').outerHTML = icon(on ? 'check' : 'plus');
          });
          const tray = C.compareTray(stage.querySelector('.cp-cmp-tray'), {
            max: +c.max, fixed: false, words: c.lang === 'th' ? CMP_TH : undefined,
            onChange: sync,
            onCompare: (items) => O.toast(c.lang === 'th' ? `เปิดหน้าเทียบ ${items.length} รายการ` : `Opening ${items.length} listings side by side`, { icon: 'table' }),
          });
          const onClick = (e) => {
            const b = e.target.closest('.cp-cmp-add'); if (!b) return;
            const card = b.closest('.cp-cmp-card'), row = CMP_ROWS.find((r) => r[0] === card.dataset.id);
            tray.toggle(cmpItem(row, c.lang), card.querySelector('img'));
          };
          stage.addEventListener('click', onClick);
          return () => { stage.removeEventListener('click', onClick); tray.destroy(); };
        },
        code: (c) => tabsOf(`import { compareTray } from '@gecko-ui-kit/components'

const tray = compareTray(document.querySelector('#compare'), {
  max: ${c.max},                         // places in the tray${c.lang === 'th' ? `\n  words: ${CMP_TH_LIT},` : ''}
  onChange: (items) => markCards(items),
  onCompare: (items) => router.push('/compare?ids=' + items.map((x) => x.id).join(',')),
})

// on each card's “Compare” button — the photo flies from the card into the tray
button.onclick = () => tray.toggle(
  { id: listing.id, title: listing.title, image: listing.photo, sub: '฿250 / day' },
  card.querySelector('img'),
)`, '<div id="compare"></div>'),
      },
    ],
    api: [
      ['compareTray(el, { items, max, minimum, fixed, words, onChange, onCompare, onFull })', '<code>items</code>: <code>[{ id, title, image, sub }]</code>. <code>max</code>: places (3). <code>minimum</code>: the Compare button turns on from this many (2). <code>fixed: false</code> keeps it inside its parent.'],
      ['tray.add(item, fromEl) · tray.remove(id) · tray.toggle(item, fromEl) · tray.has(id) · tray.clear() · tray.set(items) · tray.items', '<code>fromEl</code>: the card or its photo, where the flying copy starts. <code>add</code> returns <code>false</code> when full (the tray shakes) or already in.'],
    ],
    notes: '<p>The tray is a <code>region</code> named “Compare listings”; what goes in or out is said aloud (“Big scooter 160cc added to compare, 2 of 3”), and the × buttons are named after their listing. A fixed tray sits above the <a href="#/market/bookbar">Book bar</a> when both show. With reduced motion nothing flies.</p>',
  },
  /* ======================================================================= market › reviews */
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
  /* ======================================================================= market › seller */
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
  /* ======================================================================= market › share */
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
  /* ======================================================================= market › report */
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
  /* ======================================================================= market › photos */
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
  /* ======================================================================= market › price */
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
  /* ======================================================================= market › bookbar */
  bookbar: {
    title: 'Book bar',
    lead: 'The bar that keeps <b>“Book” one tap away</b> on a phone: the price, the dates and the button. It <b>rises from the bottom</b> the moment the booking box scrolls out of sight and <b>sinks away</b> when it comes back, so the two never show at once. New prices and totals <b>roll digit by digit</b>.',
    examples: [
      {
        title: 'On a listing page',
        desc: '<b>Scroll inside the phone</b>: the bar arrives once the price box has gone past, and leaves when you scroll back up to it.',
        stage: { height: 480, center: true },
        controls: [
          { type: 'seg', key: 'dates', label: 'Dates', options: [['picked', 'Picked'], ['none', 'Not yet']], value: 'picked' },
          { type: 'switch', key: 'deal', label: 'Old price struck through', value: false },
          { type: 'switch', key: 'note', label: 'Small note', value: true },
          { type: 'seg', key: 'lang', label: 'Language', options: [['en', 'English'], ['th', 'ไทย']], value: 'en' },
        ],
        html: (c) => bkbPhone(c),
        mount: (stage, c) => {
          const phone = stage.querySelector('.cp-bkb-phone');
          const bar = C.bookBar(phone.querySelector('.cp-bkb-bar'), bkbOpts(c, {
            watch: phone.querySelector('.cp-bkb-box'), root: phone.querySelector('.cp-bkb-scroll'), below: 0, fixed: false,
            onDates: () => O.toast(c.lang === 'th' ? 'เปิดปฏิทินเลือกวัน' : 'Opening the date picker', { icon: 'calendar' }),
            onBook: () => mkWait(900),
          }));
          return () => bar.destroy();
        },
        code: (c) => tabsOf(`import { bookBar } from '@gecko-ui-kit/components'

const bar = bookBar(document.querySelector('#book-bar'), {
  price: 250, unit: 'day',${c.deal ? '\n  was: 320,                       // struck through' : ''}
  dates: ${c.dates === 'picked' ? (c.lang === 'th' ? "formatRange(range, { locale: 'th-TH' })" : '{ start: pickup, end: dropoff }') : 'null                     // shows “Add dates”'},${c.dates === 'picked' ? '\n  total: 1000,' : ''}${c.note ? `\n  note: ${q(c.lang === 'th' ? 'ยกเลิกฟรีก่อน 24 ชม.' : 'Free cancellation up to 24 h before')},` : ''}
  watch: '#booking-box',          // show the bar only while this is out of sight
  below: 768,                     // phones and small tablets only
  format: (n) => '฿' + n.toLocaleString(),${c.lang === 'th' ? `\n  words: ${BKB_TH_LIT},` : ''}
  onDates: () => openDatePicker(),
  onBook: () => api.book(listing.id, range),   // the button waits, then shows a tick
})

// pad the page so the bar never covers the end of it
// main { padding-bottom: var(--gk-bookbar-h, 0px) }`, '<div id="book-bar"></div>'),
      },
      {
        title: 'Always there',
        desc: 'No <code>watch</code>: it simply stays. Press the button: it waits for the booking, then shows a tick (or shakes when it fails).',
        stage: { height: 200 },
        controls: [
          { type: 'seg', key: 'result', label: 'Booking', options: [['ok', 'Goes through'], ['fail', 'Fails']], value: 'ok' },
          { type: 'switch', key: 'total', label: 'Total on the button', value: true },
          { type: 'button', key: 'more', label: '+1 day', icon: 'plus', run: (stage) => stage.__more?.() },
        ],
        html: () => '<div class="cp-bkb-flat"><p>Page content…</p><div class="cp-bkb-bar"></div></div>',
        mount: (stage, c) => {
          let days = 4;
          const bar = C.bookBar(stage.querySelector('.cp-bkb-bar'), {
            price: 250, unit: 'day', dates: { start: mkDay(3), end: mkDay(3 + days - 1) }, total: c.total ? 250 * days : null,
            below: 0, fixed: false, format: mkBaht,
            onBook: () => mkWait(900).then(() => c.result === 'ok'),
          });
          stage.__more = () => { days++; bar.update({ dates: { start: mkDay(3), end: mkDay(3 + days - 1) }, total: c.total ? 250 * days : null }); };
          return () => { bar.destroy(); delete stage.__more; };
        },
        code: (c) => tabsOf(`import { bookBar } from '@gecko-ui-kit/components'

const bar = bookBar(document.querySelector('#book-bar'), {
  price: 250, unit: 'day',
  dates: { start: '2026-12-11', end: '2026-12-14' },${c.total ? '\n  total: 1000,                    // “Book · ฿1,000”' : ''}
  below: 0,                       // on every screen
  onBook: () => api.book(listing.id)${c.result === 'fail' ? '   // a rejected promise (or false) shakes the button' : ''},
})

// one more day: the dates slide in${c.total ? ' and the total rolls' : ''}
bar.update({ dates: { start: '2026-12-11', end: '2026-12-15' }${c.total ? ', total: 1250' : ''} })`, '<div id="book-bar"></div>'),
      },
    ],
    api: [
      ['bookBar(el, { price, unit, was, dates, count, total, note, cta, watch, root, below, fixed, open, format, locale, words, onBook, onDates, onShow, onHide })', '<code>dates</code>: a label or <code>{ start, end }</code> (written with <code>formatRange</code>), <code>null</code> = “Add dates”. <code>watch</code>: the booking box; the bar shows while it is out of sight. <code>below</code>: only under this width (768; 0 = always). <code>onBook</code> may return a promise.'],
      ['bar.update({ … }) · bar.show() · bar.hide() · bar.shown · bar.destroy()', '<code>show</code> / <code>hide</code> are for a bar without <code>watch</code>.'],
      ['--gk-bookbar-h', 'Set on <code>&lt;html&gt;</code> while a fixed bar shows (its height), to pad the end of the page.'],
    ],
    notes: '<p>The bar is a <code>region</code> named “Booking”; the dates are a real button (“Change dates, 12–15 Dec · 4 days”) and the waiting, done and failed states are said aloud. It keeps clear of the iPhone home bar. With reduced motion it appears and goes without moving. Next to it: <a href="#/market/price">Price summary</a> for the full breakdown and <a href="#/pickers/date">Date range</a> for picking the dates.</p>',
  },
  /* ======================================================================= market › offer */
  offer: {
    title: 'Make an offer',
    lead: 'A renter suggests their own price. A big number with − and + and <b>quick % chips</b>; a bar from unlikely to likely with a <b>marker that glides</b> to where the offer sits, said in words. After sending, the form <b>folds into a status line</b>: sent, countered, accepted or declined.',
    examples: [
      {
        title: 'For a week-long rental',
        desc: 'Move the price, send it, and watch the owner answer (made up here, after a second or two).',
        stage: { height: 560, center: true, pad: true },
        controls: [
          { type: 'seg', key: 'units', label: 'Rental', options: [['1', '1 day'], ['7', '7 days'], ['30', '30 days']], value: '7' },
          { type: 'switch', key: 'floor', label: 'Owner’s lowest price', value: true },
          { type: 'seg', key: 'reply', label: 'Owner', options: [['auto', 'Decides'], ['counter', 'Counters'], ['decline', 'Declines']], value: 'auto' },
          { type: 'switch', key: 'message', label: 'Message box', value: true },
          { type: 'seg', key: 'lang', label: 'Language', options: [['en', 'English'], ['th', 'ไทย']], value: 'en' },
        ],
        html: () => '<div class="cp-ofr"></div>',
        mount: (stage, c) => {
          let t = 0;
          const of = C.offerBox(stage.querySelector('.cp-ofr'), {
            asking: 250, unit: 'day', units: +c.units, value: 225, min: c.floor ? 200 : null, message: c.message,
            format: mkBaht, words: c.lang === 'th' ? OFR_TH : undefined,
            onSend: ({ amount }) => mkWait(700).then(() => {
              t = setTimeout(() => {
                const z = of.zone;
                if (c.reply === 'decline') of.setStatus('declined');
                else if (c.reply === 'counter' || z === 'low') of.setStatus('countered', { amount: Math.round((250 + amount) / 2 / 5) * 5 });
                else of.setStatus('accepted');
              }, 1600);
            }),
            onAccept: () => mkWait(600),
          });
          return () => { clearTimeout(t); of.destroy(); };
        },
        code: (c) => tabsOf(`import { offerBox } from '@gecko-ui-kit/components'

const offer = offerBox(document.querySelector('#offer'), {
  asking: 250, unit: 'day',${c.units !== '1' ? ` units: ${c.units},             // the total = offer × ${c.units}` : ''}
  value: 225,${c.floor ? '\n  min: 200,                       // below this: red, and Send stays off (never shown as a number)' : ''}${c.message ? '' : '\n  message: false,'}
  format: (n) => '฿' + n.toLocaleString(),${c.lang === 'th' ? `\n  words: ${OFR_TH_LIT},` : ''}
  onSend: ({ amount, total, message }) => api.sendOffer(listing.id, amount, message),
  onAccept: (amount) => api.acceptCounter(offerId, amount),
})

// when the owner answers (a push message, a websocket…)
${c.reply === 'decline' ? "offer.setStatus('declined')" : c.reply === 'counter' ? "offer.setStatus('countered', { amount: 240 })" : "offer.setStatus(answer.ok ? 'accepted' : 'countered', { amount: answer.price })"}`, '<div id="offer"></div>'),
      },
    ],
    api: [
      ['offerBox(el, { asking, unit, units, value, min, strict, step, chips, message, status, counter, format, locale, words, onChange, onSend, onAccept, onAgain })', '<code>asking</code>: the price per <code>unit</code>; <code>units</code> &gt; 1 adds a total. <code>min</code>: the owner’s lowest (only its effect shows). <code>chips</code>: <code>[5, 10, 15]</code> (% off). <code>onSend</code> / <code>onAccept</code> may return a promise.'],
      ['offer.value · offer.zone · offer.status · offer.set(amount) · offer.setStatus(status, { amount }) · offer.update(opts) · offer.destroy()', '<code>zone</code>: <code>great</code>, <code>good</code>, <code>low</code> or <code>tooLow</code>. <code>status</code>: <code>draft</code>, <code>sent</code>, <code>countered</code> (with the owner’s <code>amount</code>), <code>accepted</code>, <code>declined</code>.'],
    ],
    notes: '<p>The number field reads its zone as its description (“Good chance · ฿20 below asking (−8%)”), arrow keys move it by <code>step</code>, Enter sends. Each status is said aloud. The likely / unlikely line is a rule of thumb (97% and 88% of asking); pass your own words if your owners behave differently.</p>',
  },
  /* ======================================================================= market › request */
  request: {
    title: 'Booking request',
    lead: 'What an owner sees when someone asks to rent: <b>who, what, when, how much</b> and their message, with a bar that <b>drains to the answer-by time</b>. Accept and a <b>green band sweeps across</b> with a drawn tick; Decline turns the buttons into <b>reason chips</b>.',
    examples: [
      {
        title: 'A new request',
        desc: 'Try Decline (pick a reason, or Back), or Accept. “Start again” brings the request back.',
        stage: { height: 470, center: true, pad: true },
        controls: [
          { type: 'seg', key: 'window', label: 'Time to answer', options: [['24', '24 hours'], ['2', '2 hours']], value: '24' },
          { type: 'switch', key: 'message', label: 'Renter’s message', value: true },
          { type: 'seg', key: 'reasons', label: 'Decline', options: [['ask', 'Ask why'], ['none', 'At once']], value: 'ask' },
          { type: 'seg', key: 'result', label: 'Server', options: [['ok', 'Works'], ['fail', 'Fails']], value: 'ok' },
          { type: 'seg', key: 'lang', label: 'Language', options: [['en', 'English'], ['th', 'ไทย']], value: 'en' },
          { type: 'button', key: 'again', label: 'Start again', icon: 'refresh', run: (stage) => stage.__again?.() },
        ],
        html: () => '<div class="cp-brq"></div>',
        mount: (stage, c) => {
          const box = stage.querySelector('.cp-brq');
          const answer = () => mkWait(800).then(() => c.result === 'ok');
          const make = () => C.bookingRequest(box, {
            ...brqOpts(c),
            onAccept: answer, onDecline: answer,
            onMessage: () => O.toast(c.lang === 'th' ? 'เปิดแชทกับผู้เช่า' : 'Opening a chat with Anna', { icon: 'chat' }),
            onChange: (s) => O.toast(s === 'accepted' ? (c.lang === 'th' ? 'ยืนยันการจองแล้ว' : 'Booking confirmed') : (c.lang === 'th' ? 'ปฏิเสธคำขอแล้ว' : 'Request declined'), { tone: s === 'accepted' ? 'good' : undefined }),
          });
          let r = make();
          stage.__again = () => { r.destroy(); r = make(); };
          return () => { r.destroy(); delete stage.__again; };
        },
        code: (c) => tabsOf(`import { bookingRequest } from '@gecko-ui-kit/components'

bookingRequest(document.querySelector('#request'), {
  renter: { name: request.renter.name, rating: 4.9, trips: 12, verified: true },
  listing: { title: bike.model, image: bike.photo },
  dates: { start: request.startAt, end: request.dueAt },
  total: request.total, earn: request.total - fee,${c.message ? '\n  message: request.message,' : ''}
  sentAt: request.createdAt,
  expiresAt: addHours(request.createdAt, ${c.window}),   // the bar drains to this${c.reasons === 'none' ? '\n  reasons: [],                    // decline without asking why' : ''}
  format: (n) => '฿' + n.toLocaleString(),${c.lang === 'th' ? `\n  locale: 'th-TH',\n  words: ${BRQ_TH_LIT},` : ''}
  onAccept: () => api.accept(request.id),${c.result === 'fail' ? '   // rejects in this demo: the button shakes' : ''}
  onDecline: (reason) => api.decline(request.id, reason),
  onMessage: () => openChat(request.renter.id),
  onExpire: () => refreshInbox(),
})`, '<div id="request"></div>'),
      },
    ],
    api: [
      ['bookingRequest(el, { renter, listing, dates, count, total, earn, message, sentAt, expiresAt, now, warnAt, reasons, status, format, locale, words, onAccept, onDecline, onMessage, onExpire, onChange })', '<code>renter</code>: <code>{ name, tone, rating, trips, verified }</code>. <code>listing</code>: <code>{ title, image }</code>. <code>expiresAt</code>: when the answer is due (none = no bar). <code>reasons</code>: the chips for Decline (<code>[]</code> = decline at once). <code>onAccept</code> / <code>onDecline</code> may return a promise.'],
      ['req.status · req.reason · req.set(status, { reason }) · req.update(opts) · req.destroy()', '<code>status</code>: <code>pending</code>, <code>accepted</code>, <code>declined</code> or <code>expired</code>. <code>set</code> shows an answer given somewhere else (another device).'],
    ],
    notes: '<p>The card is an <code>article</code> named “Booking request from Anna Keller”; the reason chips are a radio group (arrow keys move between them). The time left changes its name at most once a minute and becomes m:ss in the last ten minutes. Next to it: <a href="#/progress/timeleft">Time left</a> for the rental once it starts.</p>',
  },
  /* ======================================================================= market › inspect */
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
  /* ======================================================================= market › adslot */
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
  /* ======================================================================= market › boost */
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
  /* ======================================================================= market › adbook */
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
  /* ======================================================================= market › slotbid */
  slotbid: {
    title: 'Slot bid',
    lead: 'For selling ranked ad spots: an advertiser bids per day for a place in search results or on the home page. Change the bid and <b>your row slides past the others</b> into the place it would win; “฿21 more for #1” with <b>a one-tap bump</b>; the total <b>rolls</b>.',
    examples: [
      {
        title: 'Top of search results',
        desc: 'Drag the slider (or use − / +, or type). An equal bid goes below the one already there.',
        stage: { height: 640, center: true, pad: true },
        controls: [
          { type: 'seg', key: 'spots', label: 'Places shown', options: [['3', '3'], ['5', '5']], value: '5' },
          { type: 'seg', key: 'days', label: 'Days', options: [['pick', 'Pick'], ['fixed', 'Fixed 7']], value: 'pick' },
          { type: 'seg', key: 'lang', label: 'Language', options: [['en', 'English'], ['th', 'ไทย']], value: 'en' },
        ],
        html: () => '<div class="cp-sbd"></div>',
        mount: (stage, c) => {
          const sb = C.slotBid(stage.querySelector('.cp-sbd'), {
            bids: SBD_BIDS, spots: +c.spots, views: SBD_VIEWS, value: 100, min: 20, max: 250, step: 5,
            days: 7, dayChoices: c.days === 'pick' ? [3, 7, 14, 30] : [],
            label: c.lang === 'th' ? 'ผลค้นหา · "สกู๊ตเตอร์" · เชียงใหม่' : 'Search results · “scooter” · Chiang Mai',
            format: mkBaht, words: c.lang === 'th' ? SBD_TH : undefined,
            onSubmit: () => mkWait(800),
          });
          return () => sb.destroy();
        },
        code: (c) => tabsOf(`import { slotBid } from '@gecko-ui-kit/components'

slotBid(document.querySelector('#bid'), {
  bids: [140, 115, 95, 80, 60, 45],       // the other daily bids (no names shown)
  spots: ${c.spots},${c.spots === '3' ? '                               // only #1–#3 are shown' : ''}
  views: [2400, 1500, 950, 600, 380],     // views a day at #1, #2, …
  value: 100, min: 20, max: 250, step: 5,
  days: 7,${c.days === 'fixed' ? ' dayChoices: [],          // fixed: no choice' : ' dayChoices: [3, 7, 14, 30],'}
  label: ${q(c.lang === 'th' ? 'ผลค้นหา · "สกู๊ตเตอร์" · เชียงใหม่' : 'Search results · “scooter” · Chiang Mai')},
  format: (n) => '฿' + n.toLocaleString(),${c.lang === 'th' ? `\n  words: ${SBD_TH_LIT},` : ''}
  onChange: (bid, { rank, views, total }) => saveDraft({ bid }),
  onSubmit: ({ bid, days, total }) => api.placeBid(slot.id, bid, days),
})`, '<div id="bid"></div>'),
      },
    ],
    api: [
      ['slotBid(el, { bids, spots, views, value, min, max, step, days, dayChoices, label, format, locale, words, onChange, onSubmit })', '<code>bids</code>: the other daily bids. <code>spots</code>: places shown (the rest “Not shown”). <code>views</code>: an array by place or <code>(rank) =&gt; n</code>. <code>days: null</code> hides the days and total. <code>onSubmit</code> may return a promise.'],
      ['sb.value · sb.rank · sb.days · sb.set(bid) · sb.update(opts) · sb.destroy()', '<code>rank</code> is 0 when the bid is too low to be shown. <code>update({ bids })</code> when other bids change.'],
    ],
    notes: '<p>Pairs with <a href="#/market/adbook">Ad booking</a> (a fixed price per day) and <a href="#/market/adstats">Ad stats</a> (how it went). The number field’s description says the place and views; a change of place is said aloud. With reduced motion the rows jump to their places.</p>',
  },
  /* ======================================================================= market › adstats */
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
  email: bookingEmail,
};
