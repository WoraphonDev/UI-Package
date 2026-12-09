/* Getting started → Astro & server pages: island() on the server, hydrate() in the browser. */
import { C, codeBlock } from '../kit.js';

/* What each piece looks like as server HTML: [options, content already inside, label] */
const PIECES = {
  carousel: [{ perView: 1, rewind: true }, ['Morning', 'Noon', 'Evening', 'Night'].map((t, i) => `<div style="height:120px;border-radius:var(--gk-r);display:grid;place-items:center;font-weight:700;background:var(--gk-accent-soft);color:var(--gk-accent);opacity:${1 - i * 0.12}">${t}</div>`).join(''), 'Carousel (keeps its slides)'],
  accordion: [{ look: 'cards' }, [['Is it free?', 'Yes, MIT.'], ['Does it work with Astro?', 'Yes, this page shows how.'], ['Can I turn the motion off?', 'It follows the reduced-motion setting.']].map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join(''), 'Accordion (keeps its sections)'],
  rating: [{ value: 4 }, '', 'Rating'],
  stepper: [{ value: 2, min: 0, max: 9 }, '', 'Number stepper'],
};
const WHEN = [['load', 'Load'], ['idle', 'Idle'], ['visible', 'Visible'], ['media', 'Phone only']];
const whenOf = (c) => (c.when === 'load' ? '' : c.when === 'media' ? 'media:(max-width: 760px)' : c.when);
const optsJs = (o) => JSON.stringify(o).replace(/"(\w+)":/g, '$1: ').replace(/,/g, ', ').replace(/^\{/, '{ ').replace(/\}$/, ' }');

export const server = {
  title: 'Astro & server pages',
  lead: 'When a server (Astro, PHP, a CMS) draws the HTML, the page only needs JavaScript for the pieces that move. <code>island()</code> writes a placeholder on the server; <code>hydrate()</code> brings it to life in the browser and fetches each piece\'s code only when the page has it.',
  examples: [
    {
      title: 'Bring server HTML to life',
      desc: 'The box below starts as plain HTML, like a server would send it. Pick a piece and when it should wake up; the tag shows when its code arrived.',
      stage: { height: 330, center: false },
      controls: [
        { type: 'select', key: 'piece', label: 'Piece', options: Object.entries(PIECES).map(([k, v]) => [k, v[2]]), value: 'carousel' },
        { type: 'seg', key: 'when', label: 'Wake up', options: WHEN, value: 'load' },
        { type: 'switch', key: 'bind', label: 'Also wire plain controls', value: true },
      ],
      html: (c) => {
        const [opts, inner] = PIECES[c.piece];
        return `<div style="display:grid;grid-template-columns:minmax(0,1fr);gap:12px">
          <div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap">
            ${C.seg('view', [['day', 'Day'], ['week', 'Week']], 'day', { size: 'sm' })}
            <span data-hy-state>${C.tag('Plain HTML: waiting', 'plain')}</span>
          </div>
          ${C.island(c.piece, opts, { html: inner, when: whenOf(c) })}
        </div>`;
      },
      mount: (stage, c) => {
        const state = stage.querySelector('[data-hy-state]');
        const t0 = performance.now();
        const h = C.hydrate(stage, {
          bind: c.bind,
          onReady: (_, el, name) => { state.innerHTML = C.tag(`${name} built in ${Math.round(performance.now() - t0)} ms`, 'good'); },
        });
        return () => h.destroy();
      },
      code: (c) => {
        const [opts, inner] = PIECES[c.piece];
        const w = whenOf(c);
        const extra = [w && `when: '${w}'`, inner && 'html: inner'].filter(Boolean).join(', ');
        return [
          { label: 'Astro', lang: 'html', code: `---
// runs on the server: island() is a plain string, no browser needed
import { island${c.bind ? ', seg' : ''} } from '@gecko-ui-kit/components'
${inner ? `const inner = ${c.piece === 'carousel' ? 'photos.map((p) => `<img src="${p}" alt="">`).join(\'\')' : 'faq.map((f) => `<details><summary>${f.q}</summary><p>${f.a}</p></details>`).join(\'\')'}\n` : ''}---
${c.bind ? `<Fragment set:html={seg('view', [['day', 'Day'], ['week', 'Week']], 'day')} />\n` : ''}<Fragment set:html={island('${c.piece}', ${optsJs(opts)}${extra ? `, { ${extra} }` : ''})} />

<script>
  import { hydrate } from '@gecko-ui-kit/components/hydrate'   // this file alone: about 3 kB, no GSAP
  hydrate(document${c.bind ? '' : ', { bind: false }'})
</script>` },
          { label: 'HTML it writes', lang: 'html', code: `${c.bind ? '<div class="gk-seg" data-seg="view" role="group">…</div>   <!-- a plain control: bindAll wires it -->\n' : ''}${C.island(c.piece, opts, { html: inner ? `\n  …${c.piece === 'carousel' ? 'the slides' : 'the <details> sections'}…\n` : '', when: w })}` },
          { label: 'JS', lang: 'js', code: `import { hydrate } from '@gecko-ui-kit/components/hydrate'

// builds every [data-gk] inside document; each piece's code is fetched the first time it is needed
const page = hydrate(document, {${c.bind ? '' : '\n  bind: false,                       // leave plain controls (seg, switch, tabs…) alone'}
  onReady: (handle, el, name) => console.log(name, 'is alive'),
})
await page.ready                       // the 'load' pieces are built
page.destroy()                         // when the page goes away` },
        ];
      },
    },
    {
      title: 'Options that are functions',
      body: `<p>Options travel as JSON, so a function (<code>onChange</code>, a loader) cannot be written into the HTML. Give the element an id and pass the functions to <code>hydrate()</code>:</p>
${codeBlock(`// server
island('dateRange', { months: 2 }, { id: 'dates', when: 'visible' })

// browser
const page = hydrate(document, { with: { dates: { onChange: (v) => save(v) } } })
page.get('dates').set({ start: '2027-01-04', end: '2027-01-08' })`)}
<p>Your own pieces, or ones from <code>@gecko-ui-kit/overlays</code> and <code>@gecko-ui-kit/motion</code>, go in <code>pieces: { filterBar, marquee }</code>. React and Vue apps don't need any of this: Next.js and Nuxt hydrate their own components.</p>`,
    },
  ],
  api: [
    ['island(name, opts?, { html, when, id, tag, cls })', 'The placeholder HTML for one piece. Runs anywhere (server or browser). Options become JSON in <code>data-gk-opts</code>.'],
    ['data-gk-when', '<code>load</code> (default) · <code>idle</code> · <code>visible</code> (when it scrolls near) · <code>media:(max-width: 760px)</code>.'],
    ['hydrate(root, { with, pieces, bind, onReady, onError })', 'Builds every <code>[data-gk]</code> inside root. Returns <code>{ ready, get(el | id), destroy() }</code>; running it again skips pieces already built.'],
    ['HYDRATE_NAMES', 'Every piece name hydrate() knows (all the components that are built on an element).'],
  ],
};
