/* Marketplace & ads → Booking email: email() builds a whole email (tables + inline styles) for Gmail, Outlook and phones.
   The rental words and the bike are demo data only; the builder itself is generic. */
import { C, codeBlock } from '../../kit.js';

const PHOTO = new URL('../../assets/gecko-ui-kit-demo.jpg', import.meta.url).href;
const WORDS = {
  en: {
    confirmed: { preheader: 'Your bike is booked for 12–15 Dec', title: 'Booking confirmed', intro: 'Hi Pim, your booking is confirmed. Here is everything you need for pick-up.' },
    reminder: { preheader: 'Pick up tomorrow at 10:00', title: 'See you tomorrow', intro: 'Hi Pim, your bike is ready. A quick reminder before you pick it up.' },
    cancelled: { preheader: 'Your refund is on its way', title: 'Booking cancelled', intro: 'Hi Pim, your booking was cancelled and the full amount is on its way back to you.' },
    rows: [['Bike', 'Honda CB500X'], ['Pick up', 'Fri 12 Dec, 10:00'], ['Return', 'Mon 15 Dec, 10:00'], ['Where', 'Nimman Rd, Chiang Mai']],
    paid: 'Total paid', refund: 'Refund', view: 'View booking', note: 'Bring your driving licence and passport.',
    footer: 'Example Rentals · 12 Nimman Rd, Chiang Mai · You get this email because you booked with us.',
  },
  th: {
    confirmed: { preheader: 'จองรถไว้แล้ว 12–15 ธ.ค.', title: 'ยืนยันการจองแล้ว', intro: 'สวัสดีคุณพิม การจองของคุณได้รับการยืนยันแล้ว รายละเอียดสำหรับรับรถอยู่ด้านล่าง' },
    reminder: { preheader: 'รับรถพรุ่งนี้ 10:00 น.', title: 'พบกันพรุ่งนี้', intro: 'สวัสดีคุณพิม รถพร้อมแล้ว ขอเตือนก่อนวันรับรถนิดหนึ่ง' },
    cancelled: { preheader: 'กำลังคืนเงินให้คุณ', title: 'ยกเลิกการจองแล้ว', intro: 'สวัสดีคุณพิม การจองถูกยกเลิกแล้ว และเรากำลังคืนเงินเต็มจำนวนให้คุณ' },
    rows: [['รถ', 'Honda CB500X'], ['รับรถ', 'ศ. 12 ธ.ค. 10:00 น.'], ['คืนรถ', 'จ. 15 ธ.ค. 10:00 น.'], ['สถานที่', 'ถ.นิมมานฯ เชียงใหม่']],
    paid: 'ชำระแล้ว', refund: 'คืนเงิน', view: 'ดูการจอง', note: 'นำใบขับขี่และพาสปอร์ตมาด้วย',
    footer: 'Example Rentals · 12 ถ.นิมมานฯ เชียงใหม่ · คุณได้รับอีเมลนี้เพราะจองกับเรา',
  },
};

const options = (c, photo) => {
  const w = WORDS[c.lang], k = w[c.kind];
  const blocks = [];
  if (c.photo && c.kind !== 'cancelled') blocks.push({ image: { src: photo, alt: 'Honda CB500X', width: 1200, height: 630 } });
  blocks.push({ rows: w.rows });
  blocks.push({ total: [c.kind === 'cancelled' ? w.refund : w.paid, '฿1,950'] });
  if (c.button) blocks.push({ button: { label: w.view, href: 'https://example.com/b/123' } });
  if (c.kind !== 'cancelled') blocks.push({ note: w.note });
  return {
    brand: { name: 'Example Rentals', href: 'https://example.com' },
    ...k, blocks, footer: w.footer, lang: c.lang,
    ...(c.accent.toLowerCase() !== C.EMAIL_THEME.accent ? { theme: { accent: c.accent } } : null),
  };
};

/** The options as code: short and readable, the words as the reader would type them. */
const asCode = (c) => {
  const o = options(c, 'https://example.com/photos/cb500x.jpg'), q = (s) => `'${String(s).replace(/'/g, "\\'")}'`;
  const block = (b) => b.image ? `{ image: { src: ${q(b.image.src)}, alt: ${q(b.image.alt)}, width: 1200, height: 630 } }`
    : b.rows ? `{ rows: [\n${b.rows.map(([a, v]) => `      [${q(a)}, ${q(v)}],`).join('\n')}\n    ] }`
    : b.total ? `{ total: [${q(b.total[0])}, ${q(b.total[1])}] }`
    : b.button ? `{ button: { label: ${q(b.button.label)}, href: ${q(b.button.href)} } }`
    : `{ note: ${q(b.note)} }`;
  return `{
  brand: { name: 'Example Rentals', href: 'https://example.com' },
  preheader: ${q(o.preheader)},
  title: ${q(o.title)},
  intro: ${q(o.intro)},
  blocks: [
    ${o.blocks.map(block).join(',\n    ')},
  ],
  footer: ${q(o.footer)},
  lang: '${c.lang}',${o.theme ? `\n  theme: { accent: '${o.theme.accent}' },` : ''}
}`;
};

export const bookingEmail = {
  title: 'Booking email',
  lead: 'A whole email (booking confirmed, reminder, receipt) that looks right in <b>Gmail, Outlook, Apple Mail and phone mail apps</b>. Mail apps ignore most modern CSS, so <code>email()</code> writes it the old, safe way: tables and inline styles, a 600 px column, and a button Outlook can draw. You also get the plain-text version to send with it.',
  examples: [
    {
      title: 'Email from one object',
      desc: 'This frame shows the email the way a mail app would. Every text you pass is escaped, so a guest\'s name cannot break it.',
      stage: { height: 300, center: false },
      controls: [
        { type: 'seg', key: 'kind', label: 'Email', options: [['confirmed', 'Confirmed'], ['reminder', 'Reminder'], ['cancelled', 'Cancelled']], value: 'confirmed' },
        { type: 'seg', key: 'lang', label: 'Language', options: [['en', 'English'], ['th', 'ไทย']], value: 'en' },
        { type: 'color', key: 'accent', label: 'Brand colour', value: '#5b4cf0' },
        { type: 'switch', key: 'photo', label: 'Photo', value: true },
        { type: 'switch', key: 'button', label: 'Button', value: true },
      ],
      html: () => '<iframe class="em-demo" title="Email preview" loading="lazy"></iframe>',
      mount: (stage, c) => {
        const f = stage.querySelector('iframe');
        const fit = () => { try { f.style.height = f.contentDocument.documentElement.scrollHeight + 'px'; } catch { /* not ready */ } };
        f.addEventListener('load', () => { fit(); f.contentDocument.querySelectorAll('img').forEach((i) => i.addEventListener('load', fit)); });
        f.srcdoc = C.email(options(c, PHOTO)).html;
        const ro = new ResizeObserver(fit); ro.observe(stage);
        return () => ro.disconnect();
      },
      code: (c) => [
        { label: 'JS', lang: 'js', code: `import { email } from '@gecko-ui-kit/components'

// on your server, where you send the mail
const { html, text } = email(${asCode(c)})

await mailer.send({ to: guest.email, subject: ${`'${options(c, '').title.replace(/'/g, "\\'")}'`}, html, text })` },
        { label: 'Plain text', lang: 'text', code: C.email(options(c, 'https://example.com/photos/cb500x.jpg')).text },
      ],
    },
    {
      title: 'Your own blocks',
      body: `<p>Blocks are plain objects. Texts are escaped; <code>{ html }</code> is for markup you wrote yourself (keep it to tables and inline styles).</p>
${codeBlock(`blocks: [
  'A plain paragraph',
  { heading: 'What to bring' },
  { rows: [['Helmet', 'Included'], ['Phone holder', 'Included']] },
  { divider: true },
  { button: { label: 'Get directions', href: mapUrl, color: '#0f9f6e', block: true } },
  { html: '<p style="margin:0">Your own markup</p>', text: 'Your own markup' },
]`)}`,
    },
  ],
  api: [
    ['email({ brand, preheader, title, intro, blocks, footer, lang, dir, theme })', 'The whole email → <code>{ html, text }</code>. Send both (multipart). Runs on a server: no <code>window</code>.'],
    ['blocks', '<code>\'text\'</code> · <code>{ heading }</code> · <code>{ rows: [[label, value]] }</code> · <code>{ total: [label, value] }</code> · <code>{ button: { label, href, color, block } }</code> · <code>{ image: { src, alt, width, height } }</code> · <code>{ note }</code> · <code>{ divider: true }</code> · <code>{ html, text }</code>'],
    ['brand: { name, logo, logoHeight, href }', 'Top of the email. A logo must be a full https:// address (mail apps cannot load your site\'s paths).'],
    ['theme: { accent, ink, bg, card, radius, font… }', 'Plain colours (mail apps cannot read CSS variables). Defaults: <code>EMAIL_THEME</code>, the kit\'s light theme.'],
  ],
};
