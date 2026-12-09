/* Email: a whole email (booking confirmed, receipt, password reset…) as one HTML string that looks right in Gmail,
   Outlook, Apple Mail and phone mail apps. Mail apps ignore <style> files and most modern CSS, so this writes the old,
   safe way: tables, inline styles, a 600 px column, a button made of a coloured table cell (works in Outlook too).
   The colours and font come from the kit's light theme; pass theme: { accent, … } for your brand.
   Every text you pass is escaped. Use { html } in a block only for markup you wrote yourself.
   Runs on a server (no window, no document): build it where you send the mail.

     const { html, text } = email({
       brand: { name: 'Example Rentals', logo: 'https://example.com/logo.png', href: 'https://example.com' },
       preheader: 'Your bike is booked for 12–15 Dec',        // the grey line mail apps show after the subject
       title: 'Booking confirmed',
       intro: 'Hi Pim, your booking is confirmed. Here are the details.',
       blocks: [
         { image: { src: 'https://…/cb500x.jpg', alt: 'Honda CB500X', width: 552, height: 368 } },
         { rows: [['Bike', 'Honda CB500X'], ['Pick up', 'Fri 12 Dec, 10:00'], ['Return', 'Mon 15 Dec, 10:00']] },
         { total: ['Total paid', '฿1,950'] },
         { button: { label: 'View booking', href: 'https://example.com/b/123' } },
         { note: 'Bring your driving licence and passport.' },
       ],
       footer: 'Example Rentals · 12 Nimman Rd, Chiang Mai',
       lang: 'th',
     })
   → { html, text }: send both (multipart); text is the plain version for apps that show no HTML. */
import { esc } from './core.js';

/** The kit's light theme, as plain colours (mail apps cannot read CSS variables). */
export const EMAIL_THEME = {
  accent: '#5b4cf0', accentInk: '#ffffff', ink: '#14161c', ink2: '#3b404c', muted: '#686e7c',
  line: '#e4e7ec', bg: '#f3f4f6', card: '#ffffff', soft: '#f7f8fa', good: '#0f9f6e', radius: 14,
  font: "-apple-system, BlinkMacSystemFont, 'Segoe UI', 'Sukhumvit Set', 'Leelawadee UI', 'Noto Sans Thai', 'Helvetica Neue', Arial, sans-serif",
};

const color = (c, fallback) => (/^#[0-9a-f]{3,8}$/i.test(String(c || '')) ? c : fallback);
const url = (u) => (/^(https?:|mailto:|tel:)/i.test(String(u || '').trim()) ? String(u).trim() : '');

/** One block → [html, text]. */
const block = (b, t) => {
  const p = `margin:0 0 16px;font-size:15px;line-height:1.65;color:${t.ink2};`;
  if (b == null || b === false) return ['', ''];
  if (typeof b === 'string') return [`<p style="${p}">${esc(b)}</p>`, b];
  if (b.html != null) return [String(b.html), b.text ?? ''];
  if (b.text != null) return [`<p style="${p}">${esc(b.text)}</p>`, String(b.text)];
  if (b.heading != null) return [`<h2 style="margin:8px 0 12px;font-size:18px;line-height:1.4;color:${t.ink};font-weight:700;">${esc(b.heading)}</h2>`, `\n${b.heading}\n`];
  if (b.note != null) return [`<p style="margin:0 0 16px;padding:12px 14px;border-radius:10px;background:${t.soft};font-size:14px;line-height:1.6;color:${t.muted};">${esc(b.note)}</p>`, String(b.note)];
  if (b.divider) return [`<hr style="border:0;border-top:1px solid ${t.line};margin:8px 0 20px;">`, '---'];
  if (b.image) {
    const im = b.image, src = url(im.src); if (!src) return ['', ''];
    const w = Math.min(+im.width || 552, 552), h = +im.height ? Math.round((+im.height * w) / (+im.width || w)) : 0;
    return [`<img src="${esc(src)}" alt="${esc(im.alt ?? '')}" width="${w}"${h ? ` height="${h}"` : ''} style="display:block;width:100%;max-width:${w}px;height:auto;border:0;border-radius:${Math.max(0, t.radius - 4)}px;margin:0 0 20px;">`, ''];
  }
  if (b.rows) {
    const rows = b.rows.filter(Boolean);
    return [`<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse;margin:0 0 16px;">${rows.map(([k, v], i) =>
      `<tr><td style="padding:10px 0;${i ? `border-top:1px solid ${t.line};` : ''}font-size:14px;color:${t.muted};vertical-align:top;">${esc(k)}</td><td align="right" style="padding:10px 0 10px 16px;${i ? `border-top:1px solid ${t.line};` : ''}font-size:14px;color:${t.ink};font-weight:600;text-align:right;vertical-align:top;">${esc(v)}</td></tr>`).join('')}</table>`,
      rows.map(([k, v]) => `${k}: ${v}`).join('\n')];
  }
  if (b.total) {
    const [k, v] = b.total;
    return [`<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse;margin:0 0 20px;"><tr><td style="padding:14px 0;border-top:2px solid ${t.ink};font-size:15px;color:${t.ink};font-weight:700;">${esc(k)}</td><td align="right" style="padding:14px 0 14px 16px;border-top:2px solid ${t.ink};font-size:18px;color:${t.ink};font-weight:800;text-align:right;">${esc(v)}</td></tr></table>`, `${k}: ${v}`];
  }
  if (b.button) {
    const href = url(b.button.href); if (!href) return ['', ''];
    const bg = color(b.button.color, t.accent);
    return [`<table role="presentation" cellpadding="0" cellspacing="0" style="margin:4px 0 24px;${b.button.block ? 'width:100%;' : ''}"><tr><td align="center" bgcolor="${bg}" style="border-radius:999px;background:${bg};">`
      + `<a href="${esc(href)}" target="_blank" style="display:block;padding:13px 28px;font-size:15px;font-weight:700;line-height:1.2;color:${t.accentInk};text-decoration:none;border-radius:999px;">${esc(b.button.label)}</a></td></tr></table>`,
      `${b.button.label}: ${href}`];
  }
  return ['', ''];
};

/**
 * email({ brand: { name, logo, href }, preheader, title, intro, blocks: [...], footer, lang, dir, theme })
 * Blocks: 'text' | { text } | { heading } | { rows: [[label, value]] } | { total: [label, value] }
 *         | { button: { label, href, color, block } } | { image: { src, alt, width, height } } | { note } | { divider: true }
 *         | { html, text } (your own markup, not escaped).
 * → { html, text }
 */
export const email = (opts = {}) => {
  const t = { ...EMAIL_THEME, ...opts.theme };
  t.accent = color(t.accent, EMAIL_THEME.accent);
  const brand = opts.brand || {};
  const lang = String(opts.lang || 'en').replace(/[^\w-]/g, '');
  const dir = opts.dir === 'rtl' ? 'rtl' : 'ltr';
  const parts = (opts.blocks || []).map((b) => block(b, t));
  const logo = url(brand.logo);
  const head = logo
    ? `<img src="${esc(logo)}" alt="${esc(brand.name ?? '')}" height="${+brand.logoHeight || 32}" style="display:block;height:${+brand.logoHeight || 32}px;width:auto;border:0;">`
    : brand.name ? `<span style="font-size:17px;font-weight:800;color:${t.ink};">${esc(brand.name)}</span>` : '';
  const brandLink = url(brand.href);
  const html = `<!DOCTYPE html>
<html lang="${lang}" dir="${dir}" xmlns="http://www.w3.org/1999/xhtml">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="x-apple-disable-message-reformatting">
<meta name="color-scheme" content="light">
<meta name="supported-color-schemes" content="light">
<title>${esc(opts.title ?? brand.name ?? '')}</title>
</head>
<body style="margin:0;padding:0;background:${t.bg};-webkit-text-size-adjust:100%;">
${opts.preheader ? `<div style="display:none;max-height:0;overflow:hidden;opacity:0;color:transparent;">${esc(opts.preheader)}${'&#8199;&#65279;&#847; '.repeat(30)}</div>\n` : ''}<table role="presentation" width="100%" cellpadding="0" cellspacing="0" bgcolor="${t.bg}" style="background:${t.bg};">
<tr><td align="center" style="padding:24px 12px;font-family:${t.font};">
<table role="presentation" width="600" cellpadding="0" cellspacing="0" style="width:100%;max-width:600px;">
${head ? `<tr><td style="padding:4px 8px 18px;">${brandLink ? `<a href="${esc(brandLink)}" target="_blank" style="text-decoration:none;">${head}</a>` : head}</td></tr>\n` : ''}<tr><td bgcolor="${t.card}" style="background:${t.card};border-radius:${t.radius}px;padding:32px 24px;border:1px solid ${t.line};">
${opts.title ? `<h1 style="margin:0 0 12px;font-size:24px;line-height:1.3;color:${t.ink};font-weight:800;">${esc(opts.title)}</h1>\n` : ''}${opts.intro ? `<p style="margin:0 0 22px;font-size:16px;line-height:1.65;color:${t.ink2};">${esc(opts.intro)}</p>\n` : ''}${parts.map((x) => x[0]).filter(Boolean).join('\n')}
</td></tr>
${opts.footer ? `<tr><td style="padding:18px 8px 0;font-size:12px;line-height:1.6;color:${t.muted};text-align:center;">${esc(opts.footer)}</td></tr>\n` : ''}</table>
</td></tr>
</table>
</body>
</html>`;
  const text = [opts.title, opts.intro, ...parts.map((x) => x[1])].filter((x) => x != null && x !== '').join('\n\n')
    + (opts.footer ? `\n\n--\n${opts.footer}` : '');
  return { html, text: text.replace(/\n{3,}/g, '\n\n').trim() + '\n' };
};
