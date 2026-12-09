/* Image: one <img> done right for a page full of photos.
   - width + height (or ratio) keep its space before it arrives, so the page does not jump.
   - With an image loader (your image CDN), the browser gets a list of sizes (srcset) and picks the one that fits the
     screen: a phone downloads a 480 px photo, not the 2000 px original. Set it once: setImageLoader(loaders.cloudflare()).
   - priority: the first big photo of a page (the one Google measures for "largest contentful paint") loads at once
     with high priority; every other image waits until it is near the screen (loading="lazy").
   - placeholder: a colour or a tiny picture (a data: URL) shown until the photo arrives. Works without JavaScript.
   Pieces that show photos (listing card, seller badge, booking request, ad slot, compare tray, hover card, lightbox)
   use the same loader, so one setImageLoader() call makes every photo in the kit responsive.
   Runs anywhere: returns HTML strings, reads no window or document. */
import { styleAttr } from '@gecko-ui-kit/motion';
import { esc } from './core.js';

/** Widths offered to the browser when none are given (CSS pixels × screen density are covered by the larger ones). */
export const IMG_WIDTHS = [160, 320, 480, 640, 768, 960, 1280, 1600, 2048];
let LOADER = null;
/** The files to offer for an image shown w px wide: w, 2× w (sharp screens) and the standard widths between. */
const around = (w) => [w, w * 2, ...IMG_WIDTHS.filter((x) => x > w && x < w * 2)].sort((a, b) => a - b);

/** Use an image CDN for every image of the kit: loader({ src, width, quality }) → URL. null turns it off. */
export const setImageLoader = (loader) => { LOADER = typeof loader === 'function' ? loader : null; };
export const getImageLoader = () => LOADER;

const withQuery = (src, params) => {
  const [base, hash = ''] = String(src).split('#');
  const q = Object.entries(params).filter(([, v]) => v != null && v !== '').map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(v)}`).join('&');
  return q ? `${base}${base.includes('?') ? '&' : '?'}${q}${hash ? '#' + hash : ''}` : src;
};

/** Ready-made loaders for common image services. Each returns loader({ src, width, quality }) → URL. */
export const loaders = {
  /** Cloudflare Image Resizing on your own zone: /cdn-cgi/image/width=640,quality=75,format=auto/<src>.
      zone: 'https://img.example.com' (empty = the same site). */
  cloudflare: ({ zone = '', fit = 'scale-down', format = 'auto' } = {}) => ({ src, width, quality }) =>
    `${zone.replace(/\/$/, '')}/cdn-cgi/image/${[`width=${width}`, quality ? `quality=${quality}` : '', fit ? `fit=${fit}` : '', format ? `format=${format}` : ''].filter(Boolean).join(',')}/${String(src).replace(/^\/(?!\/)/, '')}`,
  /** imgix (or any service that reads w / q / auto=format from the address). domain: 'example.imgix.net'. */
  imgix: ({ domain = '' } = {}) => ({ src, width, quality }) => {
    const path = /^https?:\/\//.test(src) && domain ? new URL(src).pathname : src;
    return withQuery(domain ? `https://${domain.replace(/^https?:\/\//, '').replace(/\/$/, '')}/${String(path).replace(/^\//, '')}` : path, { w: width, q: quality, auto: 'format' });
  },
  /** Any service that takes the width (and quality) as query parameters: query({ width: 'w', quality: 'q', extra: { fm: 'webp' } }). */
  query: ({ width: wk = 'w', quality: qk = 'q', extra = {} } = {}) => ({ src, width, quality }) => withQuery(src, { [wk]: width, [qk]: quality, ...extra }),
};

/** The plain values for one image: { src, srcset, sizes } (srcset '' without a loader). For setting them from JS. */
export const imgSet = (src, { widths, sizes = '', quality, loader = LOADER, max } = {}) => {
  if (!loader || !src || /^(data|blob):/.test(src) || /\.svg(\?|#|$)/i.test(src)) return { src: String(src ?? ''), srcset: '', sizes: '' };
  let list = [...new Set((widths && widths.length ? widths : IMG_WIDTHS).map(Math.round))].filter((w) => w > 0).sort((a, b) => a - b);
  if (max) list = list.filter((w, i) => w <= max || i === 0);
  const url = (w) => loader({ src, width: w, quality });
  const fallback = list[Math.min(list.length - 1, Math.max(0, list.findIndex((w) => w >= 640)))] ?? list[list.length - 1];
  return { src: url(fallback), srcset: list.map((w) => `${url(w)} ${w}w`).join(', '), sizes };
};

/** src + srcset + sizes for one image, as an attribute string. Without a loader only src="…" (nothing changes).
    widths: the sizes to offer; sizes: how wide the image shows ('(max-width: 640px) 100vw, 400px'). */
export const imgSrc = (src, opts = {}) => {
  const v = imgSet(src, opts);
  return `src="${esc(v.src)}"${v.srcset ? ` srcset="${esc(v.srcset)}"${v.sizes ? ` sizes="${esc(v.sizes)}"` : ''}` : ''}`;
};

/**
 * img({
 *   src, alt: '',                 // alt is required for meaning; '' marks a decorative image
 *   width, height,                // the photo's size (or ratio: '4/3'); keeps its space so nothing jumps
 *   sizes: '100vw',               // how wide it shows; with a loader the browser picks the right file
 *   widths,                       // the files to offer (default IMG_WIDTHS, up to 2× width when width is given)
 *   priority: false,              // the page's main photo: load now, high priority
 *   placeholder: '',              // a colour ('#e5e7eb', 'var(--gk-line)') or a tiny picture ('data:image/…')
 *   fit: 'cover',                 // object-fit when width and height are set by CSS
 *   quality, loader,              // per image (default: the one from setImageLoader)
 *   cls: '', attrs: '',
 * }) → '<img …>'
 */
export const img = (opts = {}) => {
  const o = typeof opts === 'string' ? { src: opts } : opts;
  const { src = '', alt = '', width, height, ratio, sizes = '', widths, priority = false, placeholder = '', fit = '', quality, loader = LOADER, cls = '', attrs = '' } = o;
  const w = +width || 0, h = +height || 0;
  const offer = widths || (w ? around(w) : undefined);
  const style = [
    ratio ? `aspect-ratio:${String(ratio).replace(/[^\d./ ]/g, '')}` : '',
    fit ? `object-fit:${String(fit).replace(/[^a-z-]/g, '')}` : '',
    placeholder ? (/^(data:|https?:|\/)/.test(placeholder) ? `background:center/cover no-repeat url("${placeholder.replace(/["\\]/g, '')}")` : `background:${String(placeholder).replace(/[;"<>{}]/g, '')}`) : '',
  ].filter(Boolean).join(';');
  return `<img class="gk-img${cls ? ' ' + cls : ''}" ${imgSrc(src, { widths: offer, sizes: sizes || (w ? `(max-width: ${w}px) 100vw, ${w}px` : ''), quality, loader })}`
    + ` alt="${esc(alt)}"${w ? ` width="${w}"` : ''}${h ? ` height="${h}"` : ''}`
    + (priority ? ' loading="eager" fetchpriority="high"' : ' loading="lazy" decoding="async"')
    + `${style ? `${styleAttr(`${esc(style)}`)}` : ''}${attrs ? ' ' + attrs : ''}>`;
};

/** <link rel="preload"> for the page's main photo, for <head> (pairs with img({ priority: true }) and the same options). */
export const imgPreload = (opts = {}) => {
  const o = typeof opts === 'string' ? { src: opts } : opts;
  const w = +o.width || 0;
  const offer = o.widths || (w ? around(w) : undefined);
  const v = imgSet(o.src, { widths: offer, sizes: o.sizes || (w ? `(max-width: ${w}px) 100vw, ${w}px` : ''), quality: o.quality, loader: o.loader ?? LOADER });
  return `<link rel="preload" as="image" href="${esc(v.src)}"${v.srcset ? ` imagesrcset="${esc(v.srcset)}"${v.sizes ? ` imagesizes="${esc(v.sizes)}"` : ''}` : ''} fetchpriority="high">`;
};
