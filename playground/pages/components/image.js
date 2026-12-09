/* Data display → Image: img(), image loaders, and the same loader in every piece that shows photos. */
import { C, codeBlock } from '../../kit.js';

const PHOTO = 'assets/gecko-ui-kit-demo.jpg';
const SRC = '/photos/cb500x.jpg';                 // what the code shows (a path on your own site)
/* A 4 × 3 blur-up picture made of two colours, small enough to send inside the HTML. */
const TINY = 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 4 3"><defs><linearGradient id="g" x2="1" y2="1"><stop offset="0" stop-color="#c7c2f5"/><stop offset="1" stop-color="#f3d9c4"/></linearGradient></defs><rect width="4" height="3" fill="url(#g)"/></svg>');
const LOADERS = {
  none: ['No loader', null, ''],
  cloudflare: ['Cloudflare', () => C.loaders.cloudflare({ zone: 'https://img.example.com' }), "loaders.cloudflare({ zone: 'https://img.example.com' })"],
  imgix: ['imgix', () => C.loaders.imgix({ domain: 'example.imgix.net' }), "loaders.imgix({ domain: 'example.imgix.net' })"],
  query: ['?w=', () => C.loaders.query({ extra: { fm: 'webp' } }), "loaders.query({ width: 'w', quality: 'q', extra: { fm: 'webp' } })"],
};
const PLACE = { none: '', colour: 'var(--gk-bg-2)', tiny: TINY };
const placeCode = (c) => (c.place === 'tiny' ? "'data:image/svg+xml,…'   // a tiny blurred copy, sent inside the HTML" : c.place === 'colour' ? "'#eceff3'" : '');

const opts = (c, forCode = false) => {
  const o = { src: forCode ? SRC : PHOTO, alt: 'Honda CB500X, front three-quarter view', width: c.width, height: Math.round(c.width * 0.75) };
  if (c.priority) o.priority = true;
  if (c.place !== 'none') o.placeholder = forCode ? '§place§' : PLACE[c.place];
  if (c.fit !== 'cover') o.fit = c.fit;
  return o;
};
const js = (o) => '{\n' + Object.entries(o).map(([k, v]) => `  ${k}: ${v === '§place§' ? '§place§' : typeof v === 'string' ? `'${v}'` : v},`).join('\n') + '\n}';
/** The file a screen of this density would download, from the loader's list. */
const picked = (set, shown, dpr) => {
  const list = set.srcset ? set.srcset.split(', ').map((x) => { const [u, w] = x.split(' '); return [u, parseInt(w, 10)]; }) : [];
  return list.find(([, w]) => w >= shown * dpr) || list[list.length - 1];
};

export const image = {
  title: 'Image',
  lead: 'One <code>&lt;img&gt;</code> done right for a page full of photos: it keeps its space so nothing jumps, waits until it is near the screen, and with an image loader every screen downloads a file that fits it.',
  examples: [
    {
      title: 'A photo that fits every screen',
      desc: 'Pick an image service: the list shows the files the browser can choose from, and which one an ordinary and a sharp (retina) screen would download. The photo itself comes from this site.',
      stage: { height: 420, center: false },
      controls: [
        { type: 'seg', key: 'loader', label: 'Image service', options: Object.entries(LOADERS).map(([k, v]) => [k, v[0]]), value: 'cloudflare' },
        { type: 'range', key: 'width', label: 'Shown width', min: 160, max: 720, step: 40, value: 400, unit: 'px' },
        { type: 'seg', key: 'place', label: 'Until it loads', options: [['none', 'Nothing'], ['colour', 'Colour'], ['tiny', 'Tiny picture']], value: 'tiny' },
        { type: 'seg', key: 'fit', label: 'Fit', options: [['cover', 'Cover'], ['contain', 'Contain']], value: 'cover' },
        { type: 'switch', key: 'priority', label: 'Main photo (load at once)', value: false },
      ],
      html: (c) => {
        const loader = LOADERS[c.loader][1]?.() ?? null;
        const set = C.imgSet(PHOTO, { widths: [c.width, c.width * 2, ...C.IMG_WIDTHS.filter((x) => x > c.width && x < c.width * 2)].sort((a, b) => a - b), loader });
        const one = picked(set, c.width, 1), two = picked(set, c.width, 2);
        const row = (who, p) => `<li><span>${who}</span><b>${p ? `${p[1]} px wide` : 'the original file'}</b></li>`;
        return `<div class="im-demo">
          <figure class="im-demo__fig" style="max-width:${c.width}px">${C.img({ ...opts(c), loader: null, attrs: 'data-im-photo' })}</figure>
          <div class="im-demo__side">
            <small class="im-demo__h">Files offered (srcset)</small>
            ${set.srcset ? `<ol class="im-demo__files">${set.srcset.split(', ').map((x) => `<li><code>${x.split(' ')[1]}</code></li>`).join('')}</ol>` : '<p class="gk-muted">Only the one file: every screen downloads it.</p>'}
            <ul class="im-demo__who">${row('Ordinary screen', one)}${row('Sharp screen (2×)', two)}</ul>
            <span data-im-state>${C.tag('Loading…', 'plain')}</span>
          </div>
        </div>`;
      },
      mount: (stage, c) => {
        // show the placeholder for a moment, as on a slow connection
        const im = stage.querySelector('[data-im-photo]'), state = stage.querySelector('[data-im-state]');
        const src = im.getAttribute('src'); im.removeAttribute('src');
        const t = setTimeout(() => { im.src = src; }, c.priority ? 150 : 900);
        im.addEventListener('load', () => { state.innerHTML = C.tag(c.priority ? 'Loaded at once' : 'Loaded when near the screen', 'good'); }, { once: true });
        return () => clearTimeout(t);
      },
      code: (c) => {
        const o = js(opts(c, true)).replace("'§place§'", placeCode(c)).replace('§place§', placeCode(c));
        const ld = LOADERS[c.loader];
        const html = C.img({ ...opts(c, true), placeholder: c.place === 'none' ? '' : c.place === 'colour' ? '#eceff3' : 'data:…', loader: ld[1]?.() ?? null });
        return [
          { label: 'JS', lang: 'js', code: `import { img${ld[1] ? ', setImageLoader, loaders' : ''} } from '@gecko-ui-kit/components'
${ld[1] ? `\n// once, when the app starts: every image of the kit goes through your image service\nsetImageLoader(${ld[2]})\n` : ''}
box.innerHTML = img(${o})` },
          { label: 'HTML it writes', lang: 'html', code: html.replace(/" (?=[a-z])/g, '"\n     ').replace(/, (?=\S+ \d+w)/g, ',\n             ') },
          { label: 'React', lang: 'jsx', code: `import { Img${ld[1] ? ', setImageLoader, loaders' : ''} } from '@gecko-ui-kit/react'
${ld[1] ? `\nsetImageLoader(${ld[2]})   // once, e.g. in app/layout.tsx\n` : ''}
<Img src="${SRC}" alt="Honda CB500X, front three-quarter view" width={${c.width}} height={${Math.round(c.width * 0.75)}}${c.priority ? ' priority' : ''}${c.place === 'colour' ? ' placeholder="#eceff3"' : c.place === 'tiny' ? ' placeholder={tinyDataUrl}' : ''}${c.fit !== 'cover' ? ` fit="${c.fit}"` : ''} />` },
          { label: 'Vue', lang: 'html', code: `<script setup>
import { Img${ld[1] ? ', setImageLoader, loaders' : ''} } from '@gecko-ui-kit/vue'${ld[1] ? `\nsetImageLoader(${ld[2]})   // once, e.g. in a Nuxt plugin` : ''}
</script>

<Img src="${SRC}" alt="Honda CB500X, front three-quarter view" :width="${c.width}" :height="${Math.round(c.width * 0.75)}"${c.priority ? ' priority' : ''}${c.place === 'colour' ? ' placeholder="#eceff3"' : c.place === 'tiny' ? ' :placeholder="tinyDataUrl"' : ''}${c.fit !== 'cover' ? ` fit="${c.fit}"` : ''} />` },
        ];
      },
    },
    {
      title: 'One loader for every photo of the kit',
      body: `<p>Listing cards, the listing feed, seller badges, booking requests, ad slots, the compare tray, hover cards and the lightbox all use the loader you set, so one line makes every photo responsive. Without a loader they stay exactly as before.</p>
${codeBlock(`import { setImageLoader, loaders, listingGrid } from '@gecko-ui-kit/components'

setImageLoader(loaders.cloudflare())          // or your own: ({ src, width, quality }) => url

listingGrid(feed, {
  items,
  priority: 2,                                 // the first 2 cards load their photo at once (seen without scrolling)
  card: { sizes: '(max-width: 640px) 100vw, 360px' },
})`)}
<p>For the page's main photo, also put <code>imgPreload({ src, width })</code> in <code>&lt;head&gt;</code> so the browser starts on it before the page is read.</p>`,
    },
  ],
  api: [
    ['img({ src, alt, width, height, ratio, sizes, widths, priority, placeholder, fit, quality, loader, cls, attrs })', 'The <code>&lt;img&gt;</code> as HTML. width + height keep its shape; <code>priority</code> loads it at once with high priority; everything else waits (<code>loading="lazy"</code>).'],
    ['setImageLoader(loader) · loaders.cloudflare / imgix / query', 'One image service for the whole kit. A loader is <code>({ src, width, quality }) → url</code>; null turns it off.'],
    ['imgSrc(src, { widths, sizes }) · imgSet(src, …)', '<code>src srcset sizes</code> for your own <code>&lt;img&gt;</code> (as attributes, or as plain values for JS).'],
    ['imgPreload({ src, width })', '<code>&lt;link rel="preload"&gt;</code> for the main photo, for <code>&lt;head&gt;</code>.'],
    ['listingCard({ priority, sizes }) · listingGrid({ priority: n })', 'The first photo(s) load at once; <code>sizes</code> says how wide the card shows.'],
    ['<Img> (React, Vue)', 'The same props as img(); <code>setImageLoader</code> and <code>loaders</code> come from the React and Vue packages too.'],
  ],
};
