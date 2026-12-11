/* Overlay pages. Each key is a sub-page id from nav.js. See kit.js for the definition format.
   Every demo opens real overlays from buttons in the stage, so what you see is the library itself. */
import { M, C, O, icon, esc, people, codeTabs } from '../kit.js';

const IMPORT = "import * as O from '@gecko-ui-kit/overlays'";
const say = (text, opts) => O.toast(esc(text), opts);

/* ======================================================================= */
/* Tooltip                                                                 */
/* ======================================================================= */
const toolbarBtns = [['edit', 'Edit'], ['copy', 'Duplicate'], ['download', 'Download'], ['trash', 'Delete']];

const tooltip = {
  title: 'Tooltip',
  lead: 'Small labels that fade in next to an element on hover or keyboard focus. Add <code>data-tip</code> to any element and call <code>initTips()</code> once. On touch screens they stay hidden.',
  examples: [
    {
      title: 'Hover hints',
      desc: 'Hover or tab to the buttons. Change the side and the text.',
      stage: { height: 220, replay: false },
      controls: [
        { type: 'seg', key: 'side', label: 'Side', options: [['below', 'Below'], ['right', 'Right']], value: 'below' },
        { type: 'text', key: 'text', label: 'Text on the big button', value: 'Saves a copy for later' },
      ],
      html: (c) => {
        const side = c.side === 'right' ? ' data-tip-side="right"' : '';
        return `<div class="ov-tipdemo">
          <button type="button" class="gk-btn gk-btn--primary" data-tip="${esc(c.text)}"${side}>${icon('download')}<span>Hover me</span></button>
          <div class="ov-toolbar">${toolbarBtns.map(([ic, l]) => `<button type="button" class="gk-iconbtn gk-iconbtn--sm" aria-label="${l}" data-tip="${l}"${side}>${icon(ic)}</button>`).join('')}</div>
        </div>`;
      },
      code: (c) => [
        { label: 'HTML', lang: 'html', code: `<button class="gk-btn" data-tip="${c.text}"${c.side === 'right' ? ' data-tip-side="right"' : ''}>Hover me</button>

<!-- icon-only buttons need a label for screen readers too -->
<button class="gk-iconbtn" aria-label="Edit" data-tip="Edit"${c.side === 'right' ? ' data-tip-side="right"' : ''}>…</button>` },
        { label: 'JS', lang: 'js', code: `import { initTips } from '@gecko-ui-kit/overlays'

// once, when the app starts. It listens on the whole document,
// so elements added later get tooltips too.
initTips()` },
      ],
    },
    {
      title: 'Side tips and two-line tips',
      desc: 'Put <code>data-tips-right</code> on a container (like a collapsed sidebar) and every tip inside opens to the right. A line break in the text (<code>&amp;#10;</code>) makes a second line.',
      stage: { height: 260, replay: false },
      html: () => `<div class="ov-tipdemo">
        <nav class="ov-rail" data-tips-right aria-label="Demo rail">${[['home', 'Home'], ['calendar', 'Calendar'], ['people', 'People'], ['settings', 'Settings']].map(([ic, l], i) => `<button type="button" class="ov-rail__btn ${i === 0 ? 'gk-is-on' : ''}" aria-label="${l}" data-tip="${l}">${icon(ic)}</button>`).join('')}</nav>
        <div class="ov-people">${people.slice(0, 4).map((p) => `<span tabindex="0" data-tip="${esc(p.name)}&#10;${esc(p.role)}">${C.av(p)}</span>`).join('')}</div>
      </div>`,
      code: [
        { label: 'HTML', lang: 'html', code: `<!-- every tip inside opens to the right -->
<nav class="rail" data-tips-right>
  <button aria-label="Home" data-tip="Home">…</button>
  <button aria-label="Calendar" data-tip="Calendar">…</button>
</nav>

<!-- &#10; is a line break inside an attribute -->
<span tabindex="0" data-tip="Pim Wong&#10;Design lead">PW</span>` },
      ],
    },
  ],
  api: [
    ['initTips({ selector })', 'Call once. Shows a tooltip for every element that matches <code>selector</code> (default <code>[data-tip]</code>), now or later.'],
    ['data-tip="Text"', 'The tooltip text. Leave it empty to turn the tip off for that element.'],
    ['data-tip-side="right"', 'Open to the right of the element instead of below it.'],
    ['data-tips-right', 'On a container: every tip inside opens to the right.'],
    ['config.mobile', 'Below this width (default <code>760</code>) tooltips stay hidden, because there is no hover on touch screens.'],
  ],
};

/* ======================================================================= */
/* Popover & menu                                                          */
/* ======================================================================= */
const shareHTML = `<div class="ov-share">
  <b>Share this board</b>
  <p class="gk-muted">Anyone with the link can view it.</p>
  <div class="ov-share__row"><input class="gk-input" value="https://example.com/b/2481" readonly aria-label="Link"><button type="button" class="gk-btn gk-btn--primary gk-btn--sm" data-copy>${icon('copy')}<span>Copy</span></button></div>
  <div class="ov-share__row ov-share__opt"><span>Allow comments</span>${C.sw(true, 'Allow comments')}</div>
  <div class="ov-share__row ov-share__opt"><span>Show to the whole team</span>${C.sw(false, 'Show to the whole team')}</div>
</div>`;

const boardMenu = () => [
  { label: 'Board' },
  { icon: 'edit', label: 'Rename', kbd: 'R', run: () => say('Rename picked', { icon: 'edit' }) },
  { icon: 'copy', label: 'Duplicate', kbd: '⌘D', run: () => say('Board duplicated', { icon: 'copy' }) },
  { icon: 'star', label: 'Add to favourites', run: () => say('Added to favourites', { icon: 'star' }) },
  '-',
  { label: 'Share' },
  { icon: 'send', label: 'Send to a teammate', run: () => say('Sent', { icon: 'send' }) },
  { icon: 'download', label: 'Export as CSV', kbd: '⌘E', run: () => say('Export started', { icon: 'download' }) },
  '-',
  { icon: 'trash', label: 'Delete board', danger: true, run: async (anchor) => {
    const ok = await O.confirm({ title: 'Delete this board?', body: 'All cards on it will be removed. This cannot be undone.', ok: 'Delete', danger: true, anchor });
    say(ok ? 'Board deleted' : 'Kept the board', { tone: ok ? 'bad' : '', icon: ok ? 'trash' : 'check' });
  } },
];

const files = [['Spring launch plan', 'Edited 2 hours ago', 'book'], ['Team budget', 'Edited yesterday', 'table'], ['Photo shoot ideas', 'Edited on Monday', 'image']];

const popover = {
  title: 'Popover & menu',
  lead: 'A small panel that pops out of the button that opened it, with its origin pointing back at the button. A click outside, Esc or a resize closes it. <code>menu()</code> is a popover with a ready-made list of actions.',
  examples: [
    {
      title: 'Popover',
      desc: 'Any HTML goes inside. Switches and buttons in it work straight away.',
      stage: { height: 260, replay: false },
      controls: [
        { type: 'seg', key: 'align', label: 'Align to button', options: [['start', 'Start'], ['center', 'Center'], ['end', 'End']], value: 'start' },
        { type: 'seg', key: 'wide', label: 'Width', options: [['auto', 'Fit'], ['wide', 'Wide']], value: 'wide' },
      ],
      html: () => `<button type="button" class="gk-btn" data-open>${icon('send')}<span>Share</span></button>`,
      mount: (stage, c) => {
        stage.querySelector('[data-open]').addEventListener('click', (e) => {
          M.pop(e.currentTarget);
          O.popover(e.currentTarget, shareHTML, {
            align: c.align, label: 'Share', className: c.wide === 'wide' ? 'gk-pop--wide' : '',
            onMount: (el, close) => el.querySelector('[data-copy]').addEventListener('click', () => { close(); say('Link copied', { icon: 'copy' }); }),
          });
        });
      },
      code: (c) => `${IMPORT}

button.addEventListener('click', () => {
  O.popover(button, \`
    <b>Share this board</b>
    <input class="gk-input" value="https://example.com/b/2481" readonly>
    <button class="gk-btn gk-btn--primary" data-copy>Copy</button>\`, {
    align: '${c.align}',${c.wide === 'wide' ? `
    className: 'pop--wide',     // 380px wide` : ''}
    label: 'Share',              // read out by screen readers
    onMount: (el, close) => {
      el.querySelector('[data-copy]').addEventListener('click', () => {
        close()
        O.toast('Link copied', { icon: 'copy' })
      })
    },
  })
})`,
    },
    {
      title: 'Menu',
      desc: 'Section labels, icons, shortcut hints, a divider and a red item that asks first. Arrow keys move between items.',
      stage: { height: 300, replay: false },
      controls: [
        { type: 'seg', key: 'align', label: 'Align to button', options: [['start', 'Start'], ['center', 'Center'], ['end', 'End']], value: 'start' },
      ],
      html: () => `<div class="ov-menudemo">
        <button type="button" class="gk-btn" data-open>${icon('dots')}<span>Board actions</span>${icon('down')}</button>
        <div class="ov-files">${files.map(([t, s, ic], i) => `<div class="ov-file"><span class="ov-file__ico">${icon(ic)}</span><span class="gk-cell__text"><b>${t}</b><small>${s}</small></span><button type="button" class="gk-iconbtn gk-iconbtn--sm" aria-label="More for ${t}" data-row="${i}">${icon('dots')}</button></div>`).join('')}</div>
      </div>`,
      mount: (stage, c) => {
        stage.querySelector('[data-open]').addEventListener('click', (e) => O.menu(e.currentTarget, boardMenu(), { align: c.align }));
        stage.querySelectorAll('[data-row]').forEach((b) => b.addEventListener('click', () => {
          const name = files[+b.dataset.row][0];
          O.menu(b, [
            { icon: 'external', label: 'Open', run: () => say(`Opened “${name}”`, { icon: 'external' }) },
            { icon: 'edit', label: 'Rename', run: () => say('Rename picked', { icon: 'edit' }) },
            '-',
            { icon: 'trash', label: 'Move to bin', danger: true, run: () => say(`“${name}” moved to bin`, { tone: 'bad', icon: 'trash' }) },
          ], { align: 'end' });
        }));
      },
      code: (c) => `${IMPORT}

button.addEventListener('click', () => O.menu(button, [
  { label: 'Board' },                                   // a label has no run()
  { icon: 'edit', label: 'Rename', kbd: 'R', run: rename },
  { icon: 'copy', label: 'Duplicate', kbd: '⌘D', run: duplicate },
  '-',                                                  // divider
  { label: 'Share' },
  { icon: 'download', label: 'Export as CSV', run: exportCsv },
  '-',
  { icon: 'trash', label: 'Delete board', danger: true, run: async (anchor) => {
    const ok = await O.confirm({ title: 'Delete this board?', ok: 'Delete', danger: true, anchor })
    if (ok) deleteBoard()
  } },
], { align: '${c.align}' }))

// kbd is only a hint shown on the right — bind the real shortcut yourself`,
    },
  ],
  api: [
    ['popover(anchor, html, opts)', '<code>html</code> is a string or <code>(close) => string</code>. Returns the layer <code>{ el, close() }</code>.'],
    ['opts.align', '<code>start</code> · <code>center</code> · <code>end</code> — which edge of the button it lines up with. It flips above the button when there is no room below.'],
    ['opts.className / opts.label', 'Extra class (<code>pop--wide</code> = 380px) and an accessible name.'],
    ['opts.onMount(el, close)', 'Wire up the content after it is in the page.'],
    ['menu(anchor, items, opts)', 'Items: <code>{ label }</code> section label · <code>{ icon, label, kbd, danger, run(anchor) }</code> action · <code>\'-\'</code> divider.'],
    ['closeAll(\'pop\')', 'Close every open popover and menu. Opening a new popover closes the old one by itself.'],
  ],
};

/* ======================================================================= */
/* Modal                                                                   */
/* ======================================================================= */
const modalBody = (size) => `<p class="gk-muted">The new plan starts next Monday. Here is where it stands.</p>
  <div class="ov-mbody">
    ${C.steps(['Draft', 'Review', 'Approve', 'Live'], 2)}
    <div class="ov-mrow"><span>Budget used</span>${C.meter(0.64)}<b>64%</b></div>
    <div class="ov-mrow"><span>Seats filled</span>${C.meter(0.82, 'good')}<b>82%</b></div>
    ${size === 'lg' ? `<div class="gk-kpis gk-kpis--3">${C.kpi('Teams', C.num(6))}${C.kpi('People', C.num(48))}${C.kpi('Hours a week', C.num(1520))}</div>` : ''}
  </div>`;

const modal = {
  title: 'Modal',
  lead: 'A dialog that grows out of the button that opened it, over a blurred backdrop. Esc, the close button or a click on the backdrop closes it. On phones it becomes a bottom sheet that slides up.',
  examples: [
    {
      title: 'Sizes and zoom',
      desc: 'Meters, steps and numbers inside play as the modal opens.',
      stage: { height: 220, replay: false },
      controls: [
        { type: 'seg', key: 'size', label: 'Size', options: [['sm', 'Small'], ['md', 'Medium'], ['lg', 'Large']], value: 'md' },
        { type: 'switch', key: 'zoom', label: 'Grow from the button', value: true },
      ],
      html: () => `<button type="button" class="gk-btn gk-btn--primary" data-open>${icon('window')}<span>Open modal</span></button>`,
      mount: (stage, c) => {
        stage.querySelector('[data-open]').addEventListener('click', (e) => O.modal({
          title: 'Spring rollout', sub: 'Updated 10 minutes ago', size: c.size === 'md' ? '' : c.size, anchor: c.zoom ? e.currentTarget : undefined,
          body: modalBody(c.size),
          foot: `<button type="button" class="gk-btn" data-close>Close</button><button type="button" class="gk-btn gk-btn--primary" data-close>Got it</button>`,
        }));
      },
      code: (c) => `${IMPORT}

button.addEventListener('click', () => O.modal({
  title: 'Spring rollout',
  sub: 'Updated 10 minutes ago',${c.size !== 'md' ? `
  size: '${c.size}',                 // 'sm' 420px · default 540px · 'lg' 760px` : ''}${c.zoom ? `
  anchor: button,              // grows out of the button` : `
  // no anchor: it grows from its own centre`}
  body: '<p>…</p>',
  // any element with data-close closes the modal
  foot: '<button class="gk-btn" data-close>Close</button>',
}))`,
    },
    {
      title: 'Form with checks',
      desc: 'Press Create with the name empty: the field shakes and says what is missing. Fill it in and the modal closes with a toast.',
      stage: { height: 200, replay: false },
      html: () => `<button type="button" class="gk-btn gk-btn--primary" data-open>${icon('plus')}<span>New project</span></button>`,
      mount: (stage) => {
        stage.querySelector('[data-open]').addEventListener('click', (e) => O.modal({
          title: 'New project', sub: 'You can change all of this later.', anchor: e.currentTarget,
          body: `<form class="ov-form" novalidate>
            <label class="gk-field" data-f="name"><span>Project name</span><input class="gk-input" name="name" placeholder="For example: Summer menu" autocomplete="off" data-autofocus><small class="gk-field__hint" data-hint>At least 3 letters.</small></label>
            <div class="gk-grid2">
              <label class="gk-field"><span>Owner</span>${C.select(people.slice(0, 4).map((p) => [p.ini, p.name]), 'PW')}</label>
              <label class="gk-field"><span>Due date</span><input class="gk-input" type="date"></label>
            </div>
            <div class="gk-field"><span>Who can see it</span>${C.seg('vis', [['team', 'My team'], ['all', 'Everyone'], ['me', 'Only me']], 'team')}</div>
          </form>`,
          foot: `<button type="button" class="gk-btn" data-close>Cancel</button><button type="button" class="gk-btn gk-btn--primary" data-submit>Create</button>`,
          onMount: (el, close) => {
            const form = el.querySelector('form'), input = form.querySelector('[name="name"]'), box = form.querySelector('[data-f="name"]'), hint = form.querySelector('[data-hint]');
            const submit = () => {
              const v = input.value.trim();
              if (v.length < 3) {
                box.classList.add('gk-is-bad'); hint.textContent = v ? 'Too short — at least 3 letters.' : 'Please give the project a name.';
                M.shake(input); input.focus(); return;
              }
              close(); say(`Project “${v}” created`, { tone: 'good' });
            };
            input.addEventListener('input', () => { box.classList.remove('gk-is-bad'); hint.textContent = 'At least 3 letters.'; });
            form.addEventListener('submit', (ev) => { ev.preventDefault(); submit(); });
            el.querySelector('[data-submit]').addEventListener('click', submit);
          },
        }));
      },
      code: [
        { label: 'JS', lang: 'js', code: `${IMPORT}
import { shake } from '@gecko-ui-kit/motion'

O.modal({
  title: 'New project',
  anchor: button,
  body: \`<form novalidate>
    <label class="gk-field"><span>Project name</span>
      <input class="gk-input" name="name" data-autofocus>
      <small class="gk-field__hint">At least 3 letters.</small></label>
  </form>\`,
  foot: '<button class="gk-btn" data-close>Cancel</button><button class="gk-btn gk-btn--primary" data-submit>Create</button>',
  onMount: (el, close) => {
    const input = el.querySelector('[name="name"]')
    const submit = () => {
      if (input.value.trim().length < 3) {
        input.closest('.gk-field').classList.add('gk-is-bad')   // the red border and hint come with the components CSS
        shake(input)                 // a quick "no"
        input.focus()
        return
      }
      close()
      O.toast('Project created', { tone: 'good' })
    }
    el.querySelector('[data-submit]').addEventListener('click', submit)
    el.querySelector('form').addEventListener('submit', (e) => { e.preventDefault(); submit() })
  },
})` },
      ],
    },
    {
      title: 'Confirm',
      desc: '<code>confirm()</code> opens a small modal and gives back a promise: <code>true</code> for the main button, <code>false</code> for Cancel, Esc or a click outside.',
      stage: { height: 220, replay: false },
      controls: [
        { type: 'switch', key: 'danger', label: 'Red main button', value: true },
        { type: 'text', key: 'ok', label: 'Main button text', value: 'Remove' },
      ],
      html: () => `<div class="ov-confirm">${C.cell(people[1], 'Engineer')}<button type="button" class="gk-btn" data-open>${icon('trash')}<span>Remove from team</span></button><p class="ov-out" aria-live="polite">No answer yet.</p></div>`,
      mount: (stage, c) => {
        const out = stage.querySelector('.ov-out');
        stage.querySelector('[data-open]').addEventListener('click', async (e) => {
          const ok = await O.confirm({ title: 'Remove Arthit from the team?', body: 'He will lose access to the team boards. You can add him back later.', ok: c.ok || 'Confirm', danger: c.danger, anchor: e.currentTarget });
          if (!stage.isConnected) return;
          out.innerHTML = `Answer: <b>${ok ? 'true' : 'false'}</b> — ${ok ? 'removed' : 'kept'}`;
          out.classList.toggle('gk-is-yes', ok); M.flash(out.querySelector('b'));
        });
      },
      code: (c) => `${IMPORT}

const ok = await O.confirm({
  title: 'Remove Arthit from the team?',
  body: 'He will lose access to the team boards.',
  ok: '${c.ok || 'Confirm'}',
  cancel: 'Cancel',${c.danger ? `
  danger: true,                // red main button` : ''}
  anchor: button,
})
if (ok) removeMember()`,
    },
  ],
  api: [
    ['modal({ title, sub, body, foot, anchor, size, onMount, onClose })', 'Opens a modal and returns the layer <code>{ el, close() }</code>. <code>body</code> and <code>foot</code> are HTML strings.'],
    ['anchor', 'The element it grows out of. Leave it out to grow from the centre.'],
    ['size', '<code>\'sm\'</code> (420px) · default (540px) · <code>\'lg\'</code> (760px).'],
    ['data-close', 'Any element with this attribute closes the modal when clicked.'],
    ['data-autofocus', 'The element that gets focus when it opens (otherwise the first input or button).'],
    ['onMount(el, close) / onClose()', 'Wire up the content; run something after it has closed.'],
    ['confirm({ title, body, ok, cancel, danger, anchor })', 'Returns <code>Promise&lt;boolean&gt;</code>.'],
    ['closeTop() / bindEscape()', 'Close the newest overlay. <code>bindEscape()</code> makes Esc do that (the app shell does it for you).'],
  ],
};

/* ======================================================================= */
/* Reader                                                                  */
/* ======================================================================= */
const policy = [
  ['collect', 'What we collect', 'Your name, phone number and the booking details you type in. When you pay, the payment company handles the card number; we only see that the payment went through.'],
  ['use', 'How we use it', 'To hold your booking, to reach you if plans change on the day, and to help if something goes wrong on the road. We do not sell it, and we do not use it for ads on other sites.'],
  ['share', 'Who we share it with', 'Only the shop you book with gets your name and phone number, so they can hand over the bike. Our hosting and payment partners keep data for us under contract and may not use it for anything else.'],
  ['keep', 'How long we keep it', 'Bookings stay for two years so we can answer questions about them, then they are removed. Messages to support stay for one year.'],
  ['rights', 'Your rights', 'You can ask to see what we keep about you, to fix it or to remove it. Write to us from the address on your account and we answer within 30 days.'],
  ['contact', 'Contact us', 'Questions about this policy go to the support team from the Help page. We read every message.'],
];
const policyBody = (toc) => `<div class="gk-prose">
  <p>This page says what we keep about you when you book, why, and what you can ask us to do with it. It is written to be read, not skimmed past.</p>
  ${toc ? `<ol>${policy.map(([id, h]) => `<li><a href="#pol-${id}">${h}</a></li>`).join('')}</ol>` : ''}
  ${policy.map(([id, h, p], i) => `<h3 id="pol-${id}">${i + 1}. ${h}</h3><p>${p}</p><p>${p}</p>`).join('')}
  <p class="gk-muted">Last line of the document: there is room under it even with no footer.</p>
</div>`;

const reader = {
  title: 'Reader',
  lead: 'For a long document read in place: a privacy policy, terms of use, a shop\'s rules. Wider than a modal, the head and footer stay put while the text scrolls between them with room under its last line. On phones it is a sheet up to 92% of the screen high.',
  examples: [
    {
      title: 'Privacy policy',
      desc: 'Scroll the text: a thin line shows under the head, and the bar under it fills as you read. The contents links scroll the text, not the page. Focus starts on the title; Esc or the backdrop closes it.',
      stage: { height: 200, replay: false },
      controls: [
        { type: 'switch', key: 'progress', label: 'Reading bar', value: true },
        { type: 'switch', key: 'footer', label: 'Footer', value: true },
        { type: 'switch', key: 'toc', label: 'Contents links', value: true },
      ],
      html: () => `<p class="gk-muted">By booking you agree to the <a href="#" data-open>privacy policy</a>.</p>`,
      mount: (stage, c) => {
        stage.querySelector('[data-open]').addEventListener('click', (e) => {
          e.preventDefault();
          O.reader({
            title: 'Privacy policy', sub: 'Updated 1 December 2026', anchor: e.currentTarget, progress: c.progress,
            body: policyBody(c.toc),
            footer: c.footer ? `<a href="#" data-full>Open as a full page</a><button type="button" class="gk-btn" data-close>Close</button>` : '',
            onMount: (body, close) => body.closest('.gk-modal').querySelector('[data-full]')?.addEventListener('click', (ev) => { ev.preventDefault(); close(); say('This would open the full page'); }),
          });
        });
      },
      code: (c) => `${IMPORT}
import '@gecko-ui-kit/tokens/prose.css'   // article spacing for the text

link.addEventListener('click', (e) => {
  e.preventDefault()
  O.reader({
    title: 'Privacy policy',
    sub: 'Updated 1 December 2026',
    anchor: link,                // grows out of the link; focus goes back to it
    body: \`<div class="gk-prose">${c.toc ? `
      <ol><li><a href="#collect">What we collect</a></li>…</ol>   <!-- scrolls the text -->` : ''}
      <h3 id="collect">What we collect</h3><p>…</p>
    </div>\`,${c.footer ? `
    footer: '<a href="/privacy">Open as a full page</a>'
          + '<button class="gk-btn" data-close>Close</button>',` : `
    // no footer: the text still ends with room under it`}${c.progress ? `
    progress: true,              // a bar under the head that fills as you read` : ''}
  })
})`,
    },
  ],
  api: [
    ['reader({ title, sub, body, footer, progress, anchor, words, onMount, onClose })', 'Opens the reader and returns the layer <code>{ el, close() }</code>. <code>title</code>, <code>sub</code>, <code>body</code> and <code>footer</code> are HTML strings.'],
    ['footer', 'Optional; stays at the bottom over a line. Its last child sits on the end side, so a link first and a button last fall on either side. Any <code>data-close</code> closes the reader.'],
    ['progress', '<code>true</code> adds a thin bar under the head that fills as the text is read.'],
    ['links to #id', 'Scroll the text to that heading, a little under the head, and leave the address alone (safe with a hash router).'],
    ['onMount(body, close)', 'Gets the element that scrolls. <code>body.closest(\'.gk-modal\')</code> is the whole box.'],
    ['Width', '800px, 92% of the screen high on phones. Wrap the text in <code>.gk-prose</code> (tokens/prose.css) for article spacing.'],
  ],
};

/* ======================================================================= */
/* Drawer                                                                  */
/* ======================================================================= */
const stats = [
  { team: 'Studio', hours: 38, shifts: 5, ontime: 98, goal: 0.8, skills: ['Figma', 'Workshops', 'Icons'], since: 'March 2022' },
  { team: 'Platform', hours: 41, shifts: 6, ontime: 95, goal: 0.62, skills: ['JavaScript', 'Testing', 'CI'], since: 'June 2021' },
  { team: 'Product', hours: 35, shifts: 5, ontime: 100, goal: 0.9, skills: ['Research', 'Roadmaps'], since: 'January 2023' },
  { team: 'Support', hours: 32, shifts: 4, ontime: 91, goal: 0.45, skills: ['Live chat', 'Help docs', 'Thai', 'English'], since: 'August 2023' },
  { team: 'Growth', hours: 36, shifts: 5, ontime: 96, goal: 0.7, skills: ['Email', 'Copywriting'], since: 'May 2022' },
  { team: 'Sales', hours: 40, shifts: 6, ontime: 93, goal: 0.55, skills: ['Demos', 'Pricing'], since: 'October 2020' },
];
const openProfile = (p, s, side) => O.drawer({
  title: p.name, sub: `${p.role} · ${s.team}`, side,
  head: C.av(p, 'lg', true),
  body: `<div class="gk-kpis gk-kpis--3 ov-dkpis">${C.kpi('Hours this week', C.num(s.hours, '', 'h'))}${C.kpi('Shifts', C.num(s.shifts))}${C.kpi('On time', C.num(s.ontime, '', '%'), '', 'gk-kpi--good')}</div>
    <div class="gk-dsec"><h4>Details</h4><dl class="gk-dl">
      <dt>Email</dt><dd>${p.ini.toLowerCase()}@example.com</dd>
      <dt>Team</dt><dd>${C.tag(s.team, 'accent')}</dd>
      <dt>Joined</dt><dd>${s.since}</dd>
      <dt>Status</dt><dd>${C.tag('Working today', 'good')}</dd>
    </dl></div>
    <div class="gk-dsec"><h4>Goal for this quarter</h4><div class="ov-mrow"><span>Progress</span>${C.meter(s.goal, s.goal > 0.6 ? 'good' : 'warn')}<b>${Math.round(s.goal * 100)}%</b></div></div>
    <div class="gk-dsec"><h4>Skills</h4><div class="gk-tags">${s.skills.map((k) => C.tag(k, 'plain', false)).join('')}</div></div>`,
  foot: `<button type="button" class="gk-btn" data-close>Close</button><button type="button" class="gk-btn gk-btn--primary" data-msg>${icon('send')}<span>Message</span></button>`,
  onMount: (el, close) => el.querySelector('[data-msg]').addEventListener('click', () => { close(); say(`Message sent to ${p.name.split(' ')[0]}`, { icon: 'send' }); }),
});

const drawer = {
  title: 'Drawer',
  lead: 'A tall panel that slides in from the side for details you want next to the page, like a profile or a record. Its contents rise in one after another, and numbers count up. On phones it slides up from the bottom.',
  examples: [
    {
      title: 'Profile drawer',
      desc: 'Click a person.',
      stage: { height: 320, center: false },
      controls: [
        { type: 'seg', key: 'side', label: 'Side', options: [['right', 'Right'], ['left', 'Left']], value: 'right' },
      ],
      html: () => `<div class="ov-team">${people.map((p, i) => `<button type="button" class="ov-person" data-p="${i}">${C.av(p, '', i < 3)}<span class="gk-cell__text"><b>${esc(p.name)}</b><small>${esc(p.role)} · ${stats[i].team}</small></span>${icon('chevR')}</button>`).join('')}</div>`,
      mount: (stage, c) => {
        M.rise(stage.querySelectorAll('.ov-person'), { y: 14, stagger: 0.04 });
        // listen on the inner element: the stage itself survives re-renders
        stage.firstElementChild.addEventListener('click', (e) => { const b = e.target.closest('[data-p]'); if (b) openProfile(people[+b.dataset.p], stats[+b.dataset.p], c.side); });
      },
      code: (c) => `${IMPORT}
import * as C from '@gecko-ui-kit/components'

O.drawer({
  title: person.name,
  sub: person.role,
  side: '${c.side}',
  head: C.av(person, 'lg', true),        // shown left of the title
  body: \`
    <div class="gk-kpis gk-kpis--3">
      \${C.kpi('Hours this week', C.num(38, '', 'h'))}   <!-- counts up -->
      \${C.kpi('Shifts', C.num(5))}
      \${C.kpi('On time', C.num(98, '', '%'))}
    </div>
    <div class="gk-dsec"><h4>Details</h4>
      <dl class="gk-dl"><dt>Team</dt><dd>Studio</dd></dl>
    </div>
    <div class="gk-dsec"><h4>Goal</h4>\${C.meter(0.8, 'good')}</div>\`,
  foot: '<button class="gk-btn" data-close>Close</button><button class="gk-btn gk-btn--primary" data-msg>Message</button>',
  onMount: (el, close) => {
    el.querySelector('[data-msg]').addEventListener('click', () => { close(); sendMessage() })
  },
})`,
    },
  ],
  api: [
    ['drawer({ title, sub, head, body, foot, side, onMount, onClose })', 'Opens a drawer and returns the layer <code>{ el, close() }</code>. Opening a second drawer closes the first.'],
    ['side', '<code>\'right\'</code> (default) or <code>\'left\'</code>. Below 760px it is always a bottom sheet.'],
    ['head', 'HTML placed before the title, e.g. a large avatar.'],
    ['.gk-dsec / .gk-dl', 'Ready-made styles for a titled section and a two-column list of details.'],
    ['C.num(), C.meter(), C.ring(), C.steps()', 'Played automatically when the drawer opens.'],
  ],
};

/* ======================================================================= */
/* Toast                                                                   */
/* ======================================================================= */
const TONES = [['', 'Default', 'check'], ['good', 'Success', 'check'], ['warn', 'Warning', 'alert'], ['bad', 'Error', 'close']];
const inbox = [['Weekly report is ready', 'mail'], ['Mali asked to swap Friday', 'calendar'], ['New comment on “Budget”', 'chat'], ['Kanya joined Marketing', 'people']];
const stackMsgs = [['Three new sign-ups', 'people'], ['Invoice paid', 'wallet'], ['Backup finished', 'check'], ['Reminder: stand-up at 10:00', 'clock'], ['You got a new review', 'star']];

const toast = {
  title: 'Toast',
  lead: 'A short message that springs up at the bottom of the screen and leaves by itself. Use it to confirm that something happened — and to offer Undo instead of asking first.',
  examples: [
    {
      title: 'Tones',
      desc: 'Click a button. Change the message and how long it stays.',
      stage: { height: 200, replay: false },
      controls: [
        { type: 'text', key: 'text', label: 'Message', value: 'Changes saved' },
        { type: 'range', key: 'dur', label: 'Stays for', min: 1.5, max: 8, step: 0.5, value: 4, unit: 's' },
      ],
      html: () => `<div class="ov-row">${TONES.map(([t, l]) => `<button type="button" class="gk-btn" data-tone="${t}"><i class="ov-dot ov-dot--${t || 'plain'}"></i><span>${l}</span></button>`).join('')}</div>`,
      mount: (stage, c) => {
        stage.firstElementChild.addEventListener('click', (e) => {
          const b = e.target.closest('[data-tone]'); if (!b) return;
          const t = TONES.find(([x]) => x === b.dataset.tone);
          M.pop(b); say(c.text || 'Done', { tone: t[0], icon: t[2], duration: c.dur * 1000 });
        });
      },
      code: (c) => `${IMPORT}

O.toast('${c.text}')                                   // default
O.toast('${c.text}', { tone: 'good' })
O.toast('Could not reach the server', { tone: 'warn' })   // alert icon
O.toast('Upload failed', { tone: 'bad', icon: 'close' })

O.toast('${c.text}', { duration: ${c.dur * 1000} })              // ms, default 4200`,
    },
    {
      title: 'Undo',
      desc: 'Archive a row. The toast offers Undo for a few seconds — a kinder pattern than an "Are you sure?" box for things that are easy to reverse.',
      stage: { height: 300, center: false, replay: false },
      controls: [
        { type: 'button', key: 'reset', label: 'Bring all back', icon: 'refresh', run: (stage) => stage.querySelectorAll('.ov-inbox__row[hidden]').forEach((r) => { r.hidden = false; M.slide([r], { y: 8 }); }) },
      ],
      html: () => `<div class="ov-inbox">${inbox.map(([t, ic], i) => `<div class="ov-inbox__row" data-i="${i}"><span class="ov-file__ico">${icon(ic)}</span><b>${t}</b><button type="button" class="gk-btn gk-btn--sm gk-btn--ghost" data-arch>${icon('box')}<span>Archive</span></button></div>`).join('')}</div>`,
      mount: (stage) => {
        stage.firstElementChild.addEventListener('click', (e) => {
          const b = e.target.closest('[data-arch]'); if (!b) return;
          const row = b.closest('.ov-inbox__row');
          const hide = () => { row.hidden = true; M.g.set(row, { clearProps: 'all' }); };
          M.RM() ? hide() : M.g.to(row, { height: 0, opacity: 0, paddingTop: 0, paddingBottom: 0, marginTop: 0, x: 30, duration: 0.32, ease: 'power3.in', onComplete: hide });
          say('Archived', { icon: 'box', undo: () => { row.hidden = false; M.slide([row], { y: 8 }); M.flash(row.querySelector('b')); } });
        });
      },
      code: `${IMPORT}

function archive(row) {
  row.hidden = true
  O.toast('Archived', {
    icon: 'box',
    undo: () => { row.hidden = false },  // adds an Undo button
    undoLabel: 'Undo',                   // button text
    undoneText: 'Undone',                // the toast shown after Undo
  })
}`,
    },
    {
      title: 'Custom icon and stacking',
      desc: 'Any icon name works. Several toasts stack up and leave one by one.',
      stage: { height: 200, replay: false },
      controls: [
        { type: 'select', key: 'icon', label: 'Icon', options: ['star', 'heart', 'bell', 'mail', 'coffee', 'flag', 'cake', 'zap'], value: 'heart' },
        { type: 'range', key: 'n', label: 'How many in a row', min: 2, max: 5, value: 3 },
      ],
      html: () => `<div class="ov-row"><button type="button" class="gk-btn" data-one>${icon('sparkle')}<span>One toast</span></button><button type="button" class="gk-btn gk-btn--primary" data-many>${icon('layers')}<span>Several at once</span></button></div>`,
      mount: (stage, c) => {
        stage.querySelector('[data-one]').addEventListener('click', (e) => { M.pop(e.currentTarget); say('Saved to favourites', { icon: c.icon }); });
        stage.querySelector('[data-many]').addEventListener('click', (e) => {
          M.pop(e.currentTarget);
          stackMsgs.slice(0, c.n).forEach(([t, ic], i) => setTimeout(() => say(t, { icon: ic, duration: 3600 + i * 500 }), i * 220));
        });
      },
      code: (c) => `${IMPORT}

O.toast('Saved to favourites', { icon: '${c.icon}' })

// several in a row — each one closes on its own timer
const messages = ['Three new sign-ups', 'Invoice paid', 'Backup finished']
messages.slice(0, ${c.n}).forEach((text, i) => setTimeout(() => O.toast(text), i * 220))

// toast() returns close() if you need to take one away early
const close = O.toast('Uploading…', { duration: 60000 })
upload().then(close)`,
    },
  ],
  api: [
    ['toast(text, opts) → close()', 'Shows a toast. <code>text</code> may contain simple HTML, so escape anything a user typed.'],
    ['opts.tone', '<code>\'good\'</code> · <code>\'warn\'</code> · <code>\'bad\'</code> — colours the icon.'],
    ['opts.icon', 'Any icon name. Default <code>check</code> (or <code>alert</code> for warn).'],
    ['opts.duration', 'How long it stays, in ms. Default <code>4200</code>.'],
    ['opts.undo / undoLabel / undoneText', 'Adds an Undo button that runs <code>undo()</code>, then shows a short "Undone" toast.'],
  ],
};

/* ======================================================================= */
/* Command palette                                                         */
/* ======================================================================= */
const ACTIONS = [
  { title: 'New task', sub: 'Add a task to this board', icon: 'plus' },
  { title: 'Invite a teammate', sub: 'Send an invite by email', icon: 'mail' },
  { title: 'Start a timer', sub: 'Track time on the current task', icon: 'clock' },
  { title: 'Copy link to this page', icon: 'copy' },
];
const RECENT = [
  { title: 'Spring launch plan', sub: 'Board · edited today', icon: 'book' },
  { title: 'Team budget', sub: 'Sheet · edited yesterday', icon: 'table' },
  { title: 'Photo shoot ideas', sub: 'Board · edited Monday', icon: 'image' },
];
const isMac = typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent);
const MOD = isMac ? '⌘' : 'Ctrl';

const paletteDef = {
  title: 'Command palette',
  lead: 'A search box over the page that finds pages, people and actions as you type. A stretchy highlight follows the arrow keys; Enter runs the item. You decide the groups and what each item does.',
  examples: [
    {
      title: 'Custom groups',
      desc: `Click the button or press <kbd>${MOD}</kbd> <kbd>J</kbd> while this page is open. Try typing “an”, or something that matches nothing.`,
      stage: { height: 220, replay: false },
      controls: [
        { type: 'switch', key: 'people', label: 'People group', value: true },
        { type: 'switch', key: 'recent', label: 'Recent group', value: true },
        { type: 'text', key: 'ph', label: 'Placeholder', value: 'Search tasks, people, files…' },
        { type: 'text', key: 'empty', label: 'When nothing matches', value: 'No matches' },
      ],
      html: () => `<div class="ov-palhint"><button type="button" class="gk-search ov-palbtn" data-open>${icon('search')}<span>Search…</span><kbd>${MOD} J</kbd></button><small class="gk-muted">or press <kbd>${MOD}</kbd> <kbd>J</kbd> anywhere on this page</small></div>`,
      mount: (stage, c) => {
        const run = (what) => () => say(what, { icon: 'arrowR' });
        const match = (q) => (it) => !q || `${it.title} ${it.sub || ''}`.toLowerCase().includes(q);
        const open = () => O.palette({
          placeholder: c.ph || 'Search…', emptyTitle: esc(c.empty || 'Nothing found'), emptyBody: 'Try a shorter word.',
          search: (q) => [
            { label: 'Actions', items: ACTIONS.filter(match(q)).map((a) => ({ ...a, run: run(a.title) })) },
            ...(c.people ? [{ label: 'People', items: people.map((p) => ({ title: p.name, sub: p.role, html: C.av(p, 'sm'), run: run(`Opened ${p.name}`) })).filter(match(q)) }] : []),
            ...(c.recent ? [{ label: 'Recent', items: RECENT.filter(match(q)).map((r) => ({ ...r, run: run(`Opened “${r.title}”`) })) }] : []),
          ],
        });
        stage.querySelector('[data-open]').addEventListener('click', (e) => { M.pop(e.currentTarget); open(); });
        const onKey = (e) => {
          if (!stage.isConnected) { removeEventListener('keydown', onKey); return; }
          if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'j') { e.preventDefault(); open(); }
        };
        addEventListener('keydown', onKey);
        return () => removeEventListener('keydown', onKey);
      },
      code: (c) => `${IMPORT}

const actions = [{ title: 'New task', sub: 'Add a task to this board', icon: 'plus', run: newTask }, …]
const match = (q) => (it) => !q || (it.title + ' ' + (it.sub || '')).toLowerCase().includes(q)

function openPalette() {
  O.palette({
    placeholder: '${c.ph}',
    emptyTitle: '${c.empty}',
    emptyBody: 'Try a shorter word.',
    // q arrives trimmed and lower-case. Return groups; empty groups are hidden.
    search: (q) => [
      { label: 'Actions', items: actions.filter(match(q)) },${c.people ? `
      { label: 'People', items: people.filter(match(q)).map((p) => ({
          title: p.name, sub: p.role,
          html: C.av(p, 'sm'),          // replaces the icon
          run: () => openProfile(p),
        })) },` : ''}${c.recent ? `
      { label: 'Recent', items: recent.filter(match(q)) },` : ''}
    ],
  })
}

// your own shortcut
addEventListener('keydown', (e) => {
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'j') { e.preventDefault(); openPalette() }
})`,
    },
  ],
  api: [
    ['palette({ placeholder, search, emptyTitle, emptyBody })', 'Opens the palette (only one at a time). <code>search(q)</code> runs on every key press.'],
    ['search(q) → [{ label, items }]', 'Groups to show. <code>q</code> is trimmed and lower-case; filter however you like.'],
    ['item', '<code>{ title, sub, icon, html, run }</code> — <code>html</code> replaces the icon (e.g. an avatar). <code>run()</code> is called after the palette closes.'],
    ['Keys', '<kbd>↑</kbd> <kbd>↓</kbd> move · <kbd>↵</kbd> run · <kbd>Esc</kbd> close. The app shell opens its own palette with <kbd>⌘K</kbd> or <kbd>/</kbd> and adds your <code>search</code> groups to it.'],
  ],
};

/* ======================================================================= */
/* Lightbox                                                                */
/* ======================================================================= */
const LB_SKIES = [['#ffd3a5', '#fd6585', '#5f2c82'], ['#a1c4fd', '#4f7cff', '#1c2e7a'], ['#fbe7a1', '#f7a35c', '#c0392b'], ['#c2f0e3', '#43b692', '#1f5f4c'], ['#e3d0ff', '#9b6bff', '#3d2a7a'], ['#ffe0e9', '#ff8fab', '#7a2849'], ['#d4f1ff', '#3fb2e0', '#124b66'], ['#fff1c1', '#f2b134', '#7a4b06']];
const LB_SHOTS = [[0, 1200, 800, 'Sunrise over the bay'], [1, 800, 1100, 'The road up the hill'], [2, 1200, 800, 'Old town at dusk'], [3, 1000, 1000, 'Rice fields after rain'], [4, 1200, 760, 'Night market lights'], [5, 820, 1100, 'Temple gate'], [6, 1200, 800, 'Lagoon from the pier'], [7, 1100, 820, 'Last light on the ridge']];
const tabsOf = (js, html, css) => codeTabs(js, html, css);
const lbCache = {};
const lbArt = (k, w, h) => {
  const key = `${k}-${w}-${h}`; if (lbCache[key]) return lbCache[key];
  const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d');
  let r = k * 7919 + 104729; const rnd = () => ((r = (r * 9301 + 49297) % 233280) / 233280);
  const [a, b, d] = LB_SKIES[k % LB_SKIES.length];
  const sky = x.createLinearGradient(0, 0, 0, h); sky.addColorStop(0, a); sky.addColorStop(0.7, b); x.fillStyle = sky; x.fillRect(0, 0, w, h);
  x.fillStyle = 'rgba(255,255,255,.8)'; x.beginPath(); x.arc(w * (0.25 + rnd() * 0.5), h * (0.25 + rnd() * 0.15), Math.min(w, h) * (0.07 + rnd() * 0.04), 0, 7); x.fill();
  [0.58, 0.7, 0.82].forEach((y0, i) => {
    x.fillStyle = d; x.globalAlpha = 0.35 + i * 0.3; x.beginPath(); x.moveTo(0, h);
    const f = 2 + Math.floor(rnd() * 3), ph = rnd() * 6;
    for (let px = 0; px <= w; px += 8) x.lineTo(px, h * y0 + Math.sin(px / w * Math.PI * f + ph) * h * 0.05);
    x.lineTo(w, h); x.fill();
  });
  x.globalAlpha = 1;
  return (lbCache[key] = c.toDataURL('image/jpeg', 0.84));
};
const LB_T = {
  en: { words: {}, open: 'View photos', all: (n) => `All ${n} photos`, caps: ['Front', 'Side', 'Seat and storage', 'Dashboard', 'Back'] },
  th: { words: { label: 'ดูรูป', close: 'ปิด', prev: 'รูปก่อนหน้า', next: 'รูปถัดไป', zoomIn: 'ขยาย', zoomOut: 'ย่อ', image: (i, n, cap) => `รูปที่ ${i} จาก ${n}${cap ? `: ${cap}` : ''}` },
    open: 'ดูรูปทั้งหมด', all: (n) => `ดูรูปทั้ง ${n} รูป`, caps: ['ด้านหน้า', 'ด้านข้าง', 'เบาะและที่เก็บของ', 'หน้าปัด', 'ด้านหลัง'] },
};

const lightboxDef = {
  title: 'Lightbox',
  lead: 'Look at images full screen. The picture <b>grows out of the thumbnail</b> you clicked — cropped the same way, then opening up to the whole image — and shrinks back into it when you close. Swipe between images, double-tap or pinch to zoom, and <b>drag down to close</b>.',
  examples: [
    {
      title: 'Photo grid',
      desc: 'Click a photo. Then: ← → or swipe, double-click / double-tap to zoom (drag to look around), Ctrl/⌘ + wheel or pinch, drag down or Esc to close. Tap the image to hide the buttons.',
      stage: { height: 420, pad: true, center: false, replay: false },
      controls: [
        { type: 'seg', key: 'round', label: 'Thumbnail corners', options: [['0', 'Square'], ['12', 'Rounded'], ['99', 'Round']], value: '12' },
        { type: 'switch', key: 'caps', label: 'Captions', value: true },
        { type: 'seg', key: 'zoom', label: 'Double-tap zoom', options: [['2', '2×'], ['2.5', '2.5×'], ['3.5', '3.5×']], value: '2.5' },
        { type: 'switch', key: 'rm', label: 'Reduced motion', value: false },
      ],
      html: (c) => `<div class="ov-lb-grid" style="--gk-r:${c.round === '99' ? '50%' : `${c.round}px`}">${LB_SHOTS.map(([k, w, h, cap]) => `<a href="${lbArt(k, w, h)}" data-lightbox="trip"${c.caps ? ` data-caption="${esc(cap)}"` : ''}><img src="${lbArt(k, Math.round(w / 4), Math.round(h / 4))}" alt="${esc(cap)}"></a>`).join('')}</div>`,
      mount: (stage, c) => {
        M.reduceMotion(c.rm ? true : null);
        const stop = O.lightboxAll(stage, { zoom: +c.zoom });
        return () => { stop(); O.closeAll('lightbox'); M.reduceMotion(null); };
      },
      code: (c) => tabsOf(`import { lightboxAll } from '@gecko-ui-kit/overlays'
${c.rm ? "import { reduceMotion } from '@gecko-ui-kit/motion'\n\nreduceMotion(true)   // opens and closes at once, no growing\n" : ''}
// every link with the same data-lightbox opens as one gallery
lightboxAll(document.querySelector('#trip')${c.zoom !== '2.5' ? `, { zoom: ${c.zoom} }` : ''})

// or open one yourself:
// lightbox([{ src: 'big.jpg', caption: '…', from: thumbEl }, …], { start: 2 })`,
        `<div id="trip">
  <a href="photos/bay.jpg" data-lightbox="trip"${c.caps ? ' data-caption="Sunrise over the bay"' : ''}>
    <img src="photos/bay-small.jpg" alt="Sunrise over the bay">
  </a>
  …
</div>`,
        `#trip { display: grid; grid-template-columns: repeat(auto-fill, minmax(120px, 1fr)); gap: 8px; }
#trip img { width: 100%; aspect-ratio: 1; object-fit: cover; border-radius: ${c.round === '99' ? '50%' : `${c.round}px`}; }
/* the open image starts with the same crop and corners as its thumbnail */`),
    },
    {
      title: 'From a carousel',
      desc: 'Click a slide of the carousel to open it full screen. When you close, the carousel is on the photo you ended on, and the image shrinks back into it.',
      stage: { height: 420, pad: true, center: false, replay: false },
      controls: [
        { type: 'seg', key: 'lang', label: 'Language', options: [['th', 'ไทย'], ['en', 'English']], value: 'th' },
      ],
      html: (c) => `<div class="ov-lb-car"><div class="ov-lb-slides"></div><button type="button" class="gk-btn gk-btn--sm ov-lb-all">${icon('image')}<span>${esc(LB_T[c.lang].all(5))}</span></button></div>`,
      mount: (stage, c) => {
        const T = LB_T[c.lang], shots = [3, 1, 6, 0, 4];
        const cr = C.carousel(stage.querySelector('.ov-lb-slides'), { slides: shots.map((k, i) => `<button type="button" class="ov-lb-slide" aria-label="${esc(T.open)}"><img src="${lbArt(k, 900, 600)}" alt="${esc(T.caps[i])}"></button>`), gap: 0, label: T.open });
        const open = (start) => {
          const imgs = [...stage.querySelectorAll('.ov-lb-slide img')];
          O.lightbox(shots.map((k, i) => ({ src: lbArt(k, 1200, 800), alt: T.caps[i], caption: T.caps[i], from: imgs[i] })), { start, words: T.words, onChange: (i) => cr.go(i), onClose: (i) => cr.go(i) });
        };
        stage.querySelector('.ov-lb-slides').addEventListener('click', (e) => { const b = e.target.closest('.ov-lb-slide'); if (b) open(cr.index); });
        stage.querySelector('.ov-lb-all').addEventListener('click', () => open(0));
        return () => { O.closeAll('lightbox'); cr.destroy(); };
      },
      code: (c) => {
        const th = c.lang === 'th';
        return tabsOf(`import { carousel } from '@gecko-ui-kit/components'
import { lightbox } from '@gecko-ui-kit/overlays'

const slider = carousel(el, { slides: photos.map((p) => \`<button><img src="\${p.small}" alt="\${p.name}"></button>\`) })

el.addEventListener('click', (e) => {
  if (!e.target.closest('button')) return
  const imgs = [...el.querySelectorAll('img')]
  lightbox(photos.map((p, i) => ({ src: p.large, caption: p.name, from: imgs[i] })), {
    start: slider.index,${th ? "\n    words: { close: 'ปิด', prev: 'รูปก่อนหน้า', next: 'รูปถัดไป', image: (i, n) => `รูปที่ ${i} จาก ${n}` }," : ''}
    onChange: (i) => slider.go(i),   // the carousel follows, so the image closes back into the right slide
  })
})`,
          `<div id="bike-photos"></div>`,
          `#bike-photos .gk-cr__vp { aspect-ratio: 3 / 2; }
#bike-photos img { width: 100%; height: 100%; object-fit: cover; }`);
      },
    },
  ],
  api: [
    ['lightbox(items, { start, zoom, maxZoom, words, onChange, onClose })', 'An item is a URL or <code>{ src, alt, caption, w, h, from }</code>. <code>from</code> is the thumbnail (element or selector) the image grows out of and shrinks back into. Returns <code>{ index, go, next, prev, zoomTo, close }</code>.'],
    ["lightboxAll(root, { selector: '[data-lightbox]', … })", 'Clicking an element opens every element with the same <code>data-lightbox</code> value as one gallery. The image is the <code>href</code>, <code>data-src</code> or inner <code>&lt;img&gt;</code>; the caption is <code>data-caption</code> or <code>title</code>. Returns a function that stops listening.'],
    ['words: { label, close, prev, next, zoomIn, zoomOut, count, image }', 'Text for buttons and for screen readers (“Image 2 of 5: caption”).'],
  ],
  notes: '<p>The viewer is a modal dialog: focus moves into it and back to the thumbnail when it closes, Tab stays inside, Esc closes (it joins the same layer stack as the other overlays). ← → move, + − 0 zoom. On phones: swipe, double-tap, pinch, and drag down to close. Images next to the one on screen load ahead. With reduced motion it opens and closes at once.</p>',
};

/* ======================================================================= */
/* Context menu                                                            */
/* ======================================================================= */
const CTX_MAC = typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent);
const CTX_KEYS = CTX_MAC ? { dup: '⌘D', copy: '⌘C', paste: '⌘V', del: '⌫' } : { dup: 'Ctrl+D', copy: 'Ctrl+C', paste: 'Ctrl+V', del: 'Del' };
const CTX_FILES = [
  { id: 'f1', name: 'Spring menu.pdf', icon: 'file', size: '2.4 MB', folder: 'docs', starred: false },
  { id: 'f2', name: 'Shop photos', icon: 'image', size: '48 photos', folder: 'photos', starred: true },
  { id: 'f3', name: 'Budget 2027.xlsx', icon: 'table', size: '86 KB', folder: 'docs', starred: false },
  { id: 'f4', name: 'Opening checklist.docx', icon: 'list', size: '24 KB', folder: 'team', starred: false },
];
const CTX_T = {
  en: {
    label: 'File actions', list: 'Files', more: 'More actions', name: 'File name',
    open: 'Open', rename: 'Rename', duplicate: 'Duplicate', move: 'Move to', star: 'Star', del: 'Delete', here: 'It is here now', copy: 'copy',
    folders: { docs: 'Documents', photos: 'Photos', archive: 'Archive', team: 'Shared with team' },
    tip: 'Right-click a file. On a phone, press and hold. With the keyboard, Tab to a file and press Shift+F10.',
    opened: (n) => `Opened “${n}”`, moved: (n, f) => `Moved “${n}” to ${f}`, made: (n) => `Made “${n}”`, deleted: (n) => `Deleted “${n}”`,
    undo: 'Undo', undone: 'Back again',
  },
  th: {
    label: 'เมนูไฟล์', list: 'ไฟล์', more: 'คำสั่งเพิ่มเติม', name: 'ชื่อไฟล์',
    open: 'เปิด', rename: 'เปลี่ยนชื่อ', duplicate: 'ทำสำเนา', move: 'ย้ายไปที่', star: 'ติดดาว', del: 'ลบ', here: 'อยู่ที่นี่แล้ว', copy: 'สำเนา',
    folders: { docs: 'เอกสาร', photos: 'รูปภาพ', archive: 'เก็บถาวร', team: 'แชร์กับทีม' },
    tip: 'คลิกขวาที่ไฟล์ บนมือถือให้กดค้าง ถ้าใช้คีย์บอร์ด กด Tab ไปที่ไฟล์แล้วกด Shift+F10',
    opened: (n) => `เปิด “${n}” แล้ว`, moved: (n, f) => `ย้าย “${n}” ไปที่ ${f} แล้ว`, made: (n) => `สร้าง “${n}” แล้ว`, deleted: (n) => `ลบ “${n}” แล้ว`,
    undo: 'เลิกทำ', undone: 'กลับมาแล้ว',
  },
};
const ctxCopyName = (name, word) => { const d = name.lastIndexOf('.'); return d > 0 ? `${name.slice(0, d)} (${word})${name.slice(d)}` : `${name} (${word})`; };
const ctxFileRow = (f, T) => `<li class="cp-contextmenu-file${f.starred ? ' gk-is-starred' : ''}" tabindex="0" data-id="${f.id}">`
  + `<span class="ov-file__ico">${icon(f.icon)}</span>`
  + `<span class="gk-cell__text"><b class="cp-contextmenu-name">${esc(f.name)}</b><small>${esc(f.size)} · <span data-folder>${esc(T.folders[f.folder])}</span></small></span>`
  + `<span class="cp-contextmenu-star" aria-hidden="true">${icon('star')}</span>`
  + `<button type="button" class="gk-iconbtn gk-iconbtn--sm" data-more aria-label="${esc(T.more)}">${icon('dots')}</button></li>`;

const CTX_TONES = [['yellow', 'Yellow'], ['blue', 'Blue'], ['green', 'Green'], ['pink', 'Pink']];
const CTX_NOTES = [
  { text: 'Call the flower supplier', tone: 'yellow', x: 6, y: 10 },
  { text: 'New menu photos on Friday', tone: 'blue', x: 38, y: 42 },
  { text: 'Team lunch at 12:30', tone: 'green', x: 66, y: 8 },
];
const ctxNote = (n) => `<div class="cp-contextmenu-note" data-tone="${n.tone}" tabindex="0" style="left:min(${n.x}%, calc(100% - 150px));top:${n.y}%"><p>${esc(n.text)}</p></div>`;

const contextMenuDef = {
  title: 'Context menu',
  lead: 'The menu you get with a <b>right-click</b> — or a <b>long-press</b> on a phone, or <kbd>Shift</kbd> <kbd>F10</kbd> on a keyboard. It grows out of the exact point you clicked while its rows drop in; a soft highlight stretches from row to row, submenus slide out of their row, and the row you pick blinks once before the menu closes.',
  examples: [
    {
      title: 'Files',
      desc: 'Right-click a file (or press and hold on a phone). Open, Rename, Duplicate, Move to, Star and Delete really happen. The ⋯ button opens the same menu with <code>open()</code>. Try the arrow keys, typing a letter, and moving diagonally into the “Move to” submenu.',
      stage: { height: 330, pad: true, center: false, replay: false },
      controls: [
        { type: 'switch', key: 'icons', label: 'Icons', value: true },
        { type: 'switch', key: 'kbd', label: 'Shortcut hints', value: true },
        { type: 'seg', key: 'lang', label: 'Language', options: [['th', 'ไทย'], ['en', 'English']], value: 'th' },
      ],
      html: (c) => {
        const T = CTX_T[c.lang];
        return `<div class="cp-contextmenu-demo"><p class="cp-contextmenu-tip">${icon('cursor')}<span>${esc(T.tip)}</span></p><ul class="cp-contextmenu-files" aria-label="${esc(T.list)}">${CTX_FILES.map((f) => ctxFileRow(f, T)).join('')}</ul></div>`;
      },
      mount: (stage, c) => {
        const T = CTX_T[c.lang], list = stage.querySelector('.cp-contextmenu-files');
        const files = new Map(CTX_FILES.map((f) => [f.id, { ...f }]));
        let made = 0;
        const fileOf = (row) => files.get(row.dataset.id);
        const openFile = (row) => O.toast(esc(T.opened(fileOf(row).name)), { icon: 'external' });
        const rename = (row) => {
          const f = fileOf(row), b = row.querySelector('.cp-contextmenu-name');
          if (!b) return;
          const input = document.createElement('input');
          input.className = 'gk-input gk-input--sm cp-contextmenu-edit'; input.value = f.name; input.setAttribute('aria-label', T.name);
          b.replaceWith(input); input.focus();
          const dot = f.name.lastIndexOf('.'); input.setSelectionRange(0, dot > 0 ? dot : f.name.length);
          let done = false;
          const finish = (keep) => {
            if (done) return; done = true;
            const v = input.value.trim(), changed = keep && v && v !== f.name;
            if (changed) { f.name = v; b.textContent = v; }
            input.replaceWith(b); row.focus({ preventScroll: true });
            if (changed) M.flash(b);
          };
          input.addEventListener('keydown', (e) => {
            e.stopPropagation();
            if (e.key === 'Enter') { e.preventDefault(); finish(true); } else if (e.key === 'Escape') { e.preventDefault(); finish(false); }
          });
          input.addEventListener('blur', () => finish(true));
        };
        const duplicate = (row) => {
          const f = fileOf(row), copy = { ...f, id: `c${++made}`, name: ctxCopyName(f.name, T.copy), starred: false };
          files.set(copy.id, copy);
          row.insertAdjacentHTML('afterend', ctxFileRow(copy, T));
          M.slide([row.nextElementSibling], { y: -8 });
          O.toast(esc(T.made(copy.name)), { icon: 'copy' });
        };
        const moveTo = (row, k) => {
          const f = fileOf(row), s = row.querySelector('[data-folder]');
          f.folder = k; s.textContent = T.folders[k]; M.flash(s);
          O.toast(esc(T.moved(f.name, T.folders[k])), { icon: 'folder' });
        };
        const star = (row, on) => {
          fileOf(row).starred = on; row.classList.toggle('gk-is-starred', on);
          if (on) M.pop(row.querySelector('.cp-contextmenu-star'));
        };
        const remove = (row) => {
          const f = fileOf(row), next = row.nextElementSibling;
          (next || row.previousElementSibling)?.focus({ preventScroll: true });
          const gone = () => { row.remove(); M.g.set(row, { clearProps: 'all' }); };
          if (M.RM()) gone();
          else M.g.to(row, { height: 0, opacity: 0, paddingTop: 0, paddingBottom: 0, marginTop: 0, x: 28, duration: 0.32, ease: 'power3.in', onComplete: gone });
          O.toast(esc(T.deleted(f.name)), {
            icon: 'trash', tone: 'bad', undoLabel: T.undo, undoneText: T.undone,
            undo: () => { if (!list.isConnected) return; list.insertBefore(row, next?.parentNode === list ? next : null); M.slide([row], { y: 8 }); },
          });
        };
        const cm = O.contextMenu(list, (event, row) => {
          const f = fileOf(row);
          return [
            { label: T.open, icon: 'external', kbd: '↵', run: openFile },
            { label: T.rename, icon: 'edit', kbd: 'F2', run: rename },
            { label: T.duplicate, icon: 'copy', kbd: CTX_KEYS.dup, run: duplicate },
            { label: T.move, icon: 'folder', items: Object.entries(T.folders).map(([k, name]) => ({
              label: name, icon: k === f.folder ? 'folderOpen' : 'folder', disabled: k === f.folder, hint: k === f.folder ? T.here : '', run: (r) => moveTo(r, k),
            })) },
            { sep: true },
            { label: T.star, icon: 'star', checked: f.starred, run: (r, item) => star(r, item.checked) },
            { sep: true },
            { label: T.del, icon: 'trash', kbd: CTX_KEYS.del, danger: true, run: remove },
          ];
        }, { selector: '.cp-contextmenu-file', icons: c.icons, shortcuts: c.kbd, words: { label: T.label } });
        // the ⋯ button opens the same menu under itself
        list.addEventListener('click', (e) => {
          const b = e.target.closest('[data-more]'); if (!b) return;
          const r = b.getBoundingClientRect();
          cm.open(r.left, r.bottom + 4, b.closest('.cp-contextmenu-file'));
        });
        // the shortcut hints are only hints: the demo binds the real keys itself
        list.addEventListener('keydown', (e) => {
          const row = e.target.closest?.('.cp-contextmenu-file');
          if (!row || e.target !== row) return;
          const k = e.key, mod = e.metaKey || e.ctrlKey;
          if (k === 'Enter') { e.preventDefault(); openFile(row); }
          else if (k === 'F2') { e.preventDefault(); rename(row); }
          else if (k === 'Delete' || k === 'Backspace') { e.preventDefault(); remove(row); }
          else if (mod && k.toLowerCase() === 'd') { e.preventDefault(); duplicate(row); }
        });
        return () => cm.destroy();
      },
      code: (c) => {
        const T = CTX_T[c.lang], th = c.lang === 'th', q = (s) => `'${s}'`;
        return tabsOf(`import { contextMenu } from '@gecko-ui-kit/overlays'

const list = document.querySelector('#files')

// items can be a function: it runs each time the menu opens,
// with the row that was right-clicked, so every file gets its own menu
const menu = contextMenu(list, (event, row) => {
  const file = files.get(row.dataset.id)
  return [
    { label: ${q(T.open)}, icon: 'external', kbd: '↵', run: openFile },
    { label: ${q(T.rename)}, icon: 'edit', kbd: 'F2', run: startRename },
    { label: ${q(T.duplicate)}, icon: 'copy', kbd: '⌘D', run: duplicateFile },
    { label: ${q(T.move)}, icon: 'folder', items: folders.map((folder) => ({    // a submenu
        label: folder.name, icon: 'folder',
        disabled: folder.id === file.folder,
        hint: folder.id === file.folder ? ${q(T.here)} : '',
        run: (row) => moveFile(row, folder.id),
      })) },
    { sep: true },
    { label: ${q(T.star)}, icon: 'star', checked: file.starred,          // a tick column
      run: (row, item) => setStar(row, item.checked) },               // item.checked is already flipped
    { sep: true },
    { label: ${q(T.del)}, icon: 'trash', kbd: '⌫', danger: true, run: deleteFile },
  ]
}, {
  selector: '.file',        // only rows open it; row = the one you clicked
  longPress: 500,           // press and hold on touch screens${c.icons ? '' : `
  icons: false,             // no icons in front of the labels`}${c.kbd ? '' : `
  shortcuts: false,         // hide the kbd hints on the right`}${th ? `
  words: { label: 'เมนูไฟล์' },   // read out by screen readers` : ''}
})

// open it from a ⋯ button too
moreButton.addEventListener('click', () => {
  const r = moreButton.getBoundingClientRect()
  menu.open(r.left, r.bottom + 4, moreButton.closest('.file'))
})
// kbd is only a hint shown on the right — bind the real shortcut yourself`,
        `<ul id="files" aria-label="${T.list}">
  <li class="file" tabindex="0" data-id="f1">
    <b>Spring menu.pdf</b>
    <small>2.4 MB · ${T.folders.docs}</small>
    <button class="gk-iconbtn" aria-label="${T.more}">…</button>
  </li>
  …
</ul>`,
        `/* the row whose menu is open gets data-ctx-open */
.file[data-ctx-open] { border-color: var(--gk-accent-line); box-shadow: 0 0 0 3px var(--gk-accent-soft); }`);
      },
    },
    {
      title: 'Board',
      desc: 'One board, two menus: right-click empty space for New note, Paste and Show grid, or right-click a note for Edit, Colour, Copy and Delete. The items come from a function that looks at what was clicked. A new note lands where you clicked.',
      stage: { height: 400, pad: true, center: false, replay: false },
      controls: [
        { type: 'seg', key: 'press', label: 'Long-press on touch', options: [['350', '0.35 s'], ['500', '0.5 s'], ['800', '0.8 s']], value: '500' },
        { type: 'switch', key: 'shift', label: 'Shift + right-click shows the browser menu', value: true },
        { type: 'switch', key: 'rm', label: 'Reduced motion', value: false },
      ],
      html: () => `<div class="cp-contextmenu-demo"><p class="cp-contextmenu-tip">${icon('cursor')}<span>Right-click empty space or a note. Press <kbd>N</kbd> on the board for a new note.</span></p><div class="cp-contextmenu-board gk-is-grid" tabindex="0" aria-label="Board">${CTX_NOTES.map(ctxNote).join('')}</div></div>`,
      mount: (stage, c) => {
        M.reduceMotion(c.rm ? true : null);
        const board = stage.querySelector('.cp-contextmenu-board');
        let clip = null, grid = true, z = 10;
        const notes = () => [...board.querySelectorAll('.cp-contextmenu-note')];
        const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
        const pointOn = (e) => {
          const r = board.getBoundingClientRect();
          return e && (e.clientX || e.clientY) ? { x: e.clientX - r.left, y: e.clientY - r.top } : { x: r.width / 2 - 60, y: r.height / 2 - 30 };
        };
        const read = (n) => ({ text: n.textContent.trim(), tone: n.dataset.tone });
        const edit = (n) => {
          const p = n.querySelector('p');
          p.contentEditable = 'true'; p.focus();
          const range = document.createRange(); range.selectNodeContents(p);
          const sel = getSelection(); sel.removeAllRanges(); sel.addRange(range);
          const stop = (keep = true) => {
            p.removeEventListener('keydown', onKey); p.removeEventListener('blur', onBlur);
            p.contentEditable = 'false';
            if (!keep || !p.textContent.trim()) p.textContent = p.dataset.was || 'Note';
            n.focus({ preventScroll: true });
          };
          const onKey = (e) => {
            e.stopPropagation();
            if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); stop(); } else if (e.key === 'Escape') { e.preventDefault(); stop(false); }
          };
          const onBlur = () => stop();
          p.dataset.was = p.textContent;
          p.addEventListener('keydown', onKey); p.addEventListener('blur', onBlur);
        };
        const add = (at, d = null) => {
          const n = document.createElement('div');
          n.className = 'cp-contextmenu-note'; n.tabIndex = 0; n.dataset.tone = d?.tone || 'yellow';
          n.innerHTML = `<p>${esc(d?.text || 'New note')}</p>`;
          n.style.left = `${clamp(at.x - 12, 6, board.clientWidth - 146)}px`;
          n.style.top = `${clamp(at.y - 12, 6, board.clientHeight - 86)}px`;
          n.style.zIndex = ++z;
          board.append(n);
          if (!M.RM()) M.g.fromTo(n, { scale: 0.4, opacity: 0, rotation: -8 }, { scale: 1, opacity: 1, rotation: 0, duration: 0.5, ease: 'back.out(1.8)', clearProps: 'transform,opacity' });
          if (d) n.focus({ preventScroll: true }); else edit(n);
        };
        const del = (n) => {
          board.focus({ preventScroll: true });
          if (M.RM()) n.remove(); else M.g.to(n, { scale: 0.6, opacity: 0, duration: 0.22, ease: 'power2.in', onComplete: () => n.remove() });
        };
        const front = (n) => { n.style.zIndex = ++z; if (!M.RM()) M.g.fromTo(n, { y: -8 }, { y: 0, duration: 0.45, ease: 'back.out(3)', clearProps: 'transform' }); };
        const copy = (n) => { clip = read(n); O.toast('Note copied — right-click the board to paste it', { icon: 'copy' }); };
        const tidy = () => {
          const per = Math.max(1, Math.floor((board.clientWidth - 12) / 156));
          notes().forEach((n, i) => {
            const to = { left: 12 + (i % per) * 156, top: 12 + Math.floor(i / per) * 96 };
            if (M.RM()) { n.style.left = `${to.left}px`; n.style.top = `${to.top}px`; } else M.g.to(n, { ...to, duration: 0.6, delay: i * 0.04, ease: 'power3.inOut' });
          });
        };
        const clear = () => { const all = notes(); board.focus({ preventScroll: true }); if (M.RM()) all.forEach((n) => n.remove()); else M.g.to(all, { scale: 0.6, opacity: 0, duration: 0.22, stagger: 0.04, ease: 'power2.in', onComplete: () => all.forEach((n) => n.remove()) }); };
        const cm = O.contextMenu(board, (event, el) => {
          const note = event?.target?.closest?.('.cp-contextmenu-note');
          if (note) return [
            { label: 'Edit text', icon: 'edit', kbd: '↵', run: () => edit(note) },
            { label: 'Colour', icon: 'droplet', items: CTX_TONES.map(([k, l]) => ({ label: l, checked: note.dataset.tone === k, run: () => { note.dataset.tone = k; } })) },
            { label: 'Bring to front', icon: 'layers', run: () => front(note) },
            { label: 'Copy', icon: 'copy', kbd: CTX_KEYS.copy, run: () => copy(note) },
            { label: 'Duplicate', icon: 'plus', kbd: CTX_KEYS.dup, run: () => add({ x: note.offsetLeft + 36, y: note.offsetTop + 36 }, read(note)) },
            { sep: true },
            { label: 'Delete note', icon: 'trash', kbd: CTX_KEYS.del, danger: true, run: () => del(note) },
          ];
          const at = pointOn(event), count = notes().length;
          return [
            { label: 'New note here', icon: 'plus', kbd: 'N', run: () => add(at) },
            { label: 'Paste', icon: 'copy', kbd: CTX_KEYS.paste, disabled: !clip, hint: clip ? '' : 'Copy a note first', run: () => add(at, clip) },
            { sep: true },
            { label: 'Show grid', checked: grid, run: (b, item) => { grid = item.checked; b.classList.toggle('gk-is-grid', grid); } },
            { label: 'Tidy up', icon: 'layers', disabled: count < 2, run: tidy },
            { sep: true },
            { label: 'Clear board', icon: 'trash', danger: true, disabled: !count, run: clear },
          ];
        }, { longPress: +c.press, nativeOnShift: c.shift });
        board.addEventListener('keydown', (e) => {
          const note = e.target.closest?.('.cp-contextmenu-note'), mod = e.metaKey || e.ctrlKey, k = e.key.toLowerCase();
          if (note && e.target === note) {
            if (k === 'enter') { e.preventDefault(); edit(note); }
            else if (k === 'delete' || k === 'backspace') { e.preventDefault(); del(note); }
            else if (mod && k === 'c') { e.preventDefault(); copy(note); }
            else if (mod && k === 'd') { e.preventDefault(); add({ x: note.offsetLeft + 36, y: note.offsetTop + 36 }, read(note)); }
          } else if (e.target === board) {
            if (k === 'n' && !mod) { e.preventDefault(); add(pointOn(null)); }
            else if (mod && k === 'v' && clip) { e.preventDefault(); add(pointOn(null), clip); }
          }
        });
        return () => { cm.destroy(); M.reduceMotion(null); };
      },
      code: (c) => tabsOf(`import { contextMenu } from '@gecko-ui-kit/overlays'${c.rm ? `
import { reduceMotion } from '@gecko-ui-kit/motion'

reduceMotion(true)   // the menu appears and goes at once, no growing or sliding` : ''}

let clipboard = null

contextMenu(board, (event, board) => {
  // right-click on a note: the note's menu
  const note = event?.target.closest('.note')     // event is null when you call open() yourself
  if (note) return [
    { label: 'Edit text', icon: 'edit', run: () => editNote(note) },
    { label: 'Colour', icon: 'droplet', items: colours.map((colour) => ({
        label: colour.name,
        checked: note.dataset.tone === colour.id,
        run: () => { note.dataset.tone = colour.id },
      })) },
    { label: 'Bring to front', icon: 'layers', run: () => bringToFront(note) },
    { label: 'Copy', icon: 'copy', kbd: '⌘C', run: () => { clipboard = readNote(note) } },
    { sep: true },
    { label: 'Delete note', icon: 'trash', danger: true, run: () => deleteNote(note) },
  ]
  // right-click on empty space: the board's menu
  const at = pointOnBoard(event)                  // where you clicked (the middle for the keyboard)
  return [
    { label: 'New note here', icon: 'plus', run: () => addNote(at) },
    { label: 'Paste', icon: 'copy', disabled: !clipboard, hint: clipboard ? '' : 'Copy a note first',
      run: () => addNote(at, clipboard) },
    { sep: true },
    { label: 'Show grid', checked: board.classList.contains('grid'),
      run: (board, item) => board.classList.toggle('grid', item.checked) },
    { label: 'Clear board', icon: 'trash', danger: true, run: clearBoard },
  ]
}, {
  longPress: ${c.press},            // ms to hold a finger still on a touch screen${c.shift ? `
  // Shift + right-click still shows the browser's own menu (nativeOnShift: true)` : `
  nativeOnShift: false,       // Shift + right-click opens this menu too`}
})`,
      `<div id="board" class="board gk-grid" tabindex="0" aria-label="Board">
  <div class="note" data-tone="yellow" tabindex="0"><p>Call the flower supplier</p></div>
  …
</div>`,
      `.board { position: relative; height: 320px; }
.board.grid { background-image: radial-gradient(var(--gk-line-2) 1px, transparent 1.4px); background-size: 18px 18px; }
.note { position: absolute; width: 140px; }
.note[data-tone="yellow"] { background: var(--gk-warn-soft); }`),
    },
  ],
  api: [
    ['contextMenu(target, items, opts)', '<code>target</code> is an element, a list or a selector. Returns <code>{ open, close, setItems, isOpen, el, destroy }</code>.'],
    ['items', '<code>{ label, icon, kbd, hint, run(el, item), disabled, danger, checked, items }</code> · <code>{ sep: true }</code> divider · <code>{ section: \'Heading\' }</code> small heading. <code>kbd</code> is only a hint shown on the right. <code>hint</code> is a second, smaller line.'],
    ['checked: true | false', 'Makes a tick column. Picking the item flips <code>item.checked</code> first, so <code>run(el, item)</code> gets the new value.'],
    ['items: [...] (inside an item)', 'A submenu. It opens on hover after a short pause, with → or Enter, and flips to the other side near the edge of the screen. ← or Esc closes it.'],
    ['items as (event, el) => items', 'Called on every open, so the menu can depend on what was clicked (<code>event.target</code>) and on your state. <code>event</code> is <code>null</code> when you call <code>open()</code>. Return nothing and the browser’s own menu shows instead.'],
    ['opts.selector', 'Only elements inside <code>target</code> that match open the menu; <code>el</code> is the matching element. Without it, <code>el</code> is <code>target</code>.'],
    ['opts.longPress', 'Milliseconds a finger or pen must rest to open it on a touch screen. Default <code>500</code>; <code>0</code> turns it off. Moving more than 8px cancels.'],
    ['opts.nativeOnShift', 'Default <code>true</code>: Shift + right-click shows the browser’s own menu (handy for “Inspect” or copying a link). <code>false</code> opens this menu then too.'],
    ['opts.icons / opts.shortcuts', '<code>false</code> hides the icons / the <code>kbd</code> hints.'],
    ['opts.words: { label }', 'The menu’s name for screen readers (a string or <code>(el) => string</code>). Default “Actions”. A submenu is named after its row.'],
    ['opts.onOpen(el) / onClose(el)', 'Called when the menu opens and after it closes.'],
    ['menu.open(x, y, el) / menu.close()', 'Open it yourself at a point (e.g. under a ⋯ button) for <code>el</code>, or close it.'],
    ['data-ctx-open', 'Set on the element while its menu is open, so you can style it.'],
    ['Keys', '<kbd>↑</kbd> <kbd>↓</kbd> <kbd>Home</kbd> <kbd>End</kbd> move (and wrap) · <kbd>→</kbd> opens a submenu, <kbd>←</kbd> closes it · type a letter to jump · <kbd>↵</kbd> / <kbd>Space</kbd> run · <kbd>Esc</kbd> closes the top submenu first · <kbd>Tab</kbd> closes.'],
  ],
  notes: '<p>The menu is an ARIA <code>menu</code>: rows are <code>menuitem</code> (or <code>menuitemcheckbox</code> with <code>aria-checked</code>), submenu rows have <code>aria-haspopup</code> and <code>aria-expanded</code>. Focus moves to the first item that can be used and goes back to the element when the menu closes. Disabled rows are skipped. A click outside, scrolling, resizing the window or switching to another window closes it. Each menu and submenu joins the same layer stack as the other overlays, so <code>closeTop()</code> and Esc close the newest one first. On touch screens the finger that pressed can lift over the menu without choosing anything. Moving the pointer diagonally towards an open submenu keeps it open (a “safe triangle”). With reduced motion it appears and goes at once.</p>',
};

/* ======================================================================= */
/* Product tour                                                            */
/* ======================================================================= */
const TOUR_T = {
  en: {
    words: {}, shop: 'Corner Shop', start: 'Start the tour', search: 'Search orders', newBtn: 'New order', help: 'Help',
    stats: [['Sales today', '$1,284'], ['Orders', '36'], ['Visitors', '1,204']],
    orders: [['#1042', 'Mali S.', 'Paid', ''], ['#1041', 'Tom K.', 'Paid', ''], ['#1040', 'Ploy N.', 'Waiting', 'warn']],
    steps: [
      { title: 'Welcome to your shop', text: 'A quick look around. It takes half a minute.' },
      { t: 'search', title: 'Search anything', text: 'Find orders, customers and products from one box.' },
      { t: 'new', title: 'Create in one click', text: 'Start a new order or an invoice from here.' },
      { t: 'stats', title: 'Today at a glance', text: 'Sales, orders and visitors since midnight. They update on their own.' },
      { t: 'orders', title: 'Your latest orders', text: 'New orders land here. Open one to see the details.' },
      { t: 'help', title: 'Need a hand?', text: 'You can take this tour again any time from Help.' },
    ],
    finished: 'Tour finished. Nice!', skipped: (n) => `Tour closed on step ${n}`,
  },
  th: {
    words: { label: 'แนะนำการใช้งาน', next: 'ถัดไป', back: 'ย้อนกลับ', skip: 'ข้าม', done: 'เสร็จแล้ว', stepOf: 'ขั้นที่ {n} จาก {total}' },
    shop: 'ร้านหัวมุม', start: 'เริ่มแนะนำการใช้งาน', search: 'ค้นหาออร์เดอร์', newBtn: 'ออร์เดอร์ใหม่', help: 'ช่วยเหลือ',
    stats: [['ยอดขายวันนี้', '฿12,480'], ['ออร์เดอร์', '36'], ['ผู้เข้าชม', '1,204']],
    orders: [['#1042', 'มาลี ส.', 'จ่ายแล้ว', ''], ['#1041', 'ต้น ก.', 'จ่ายแล้ว', ''], ['#1040', 'พลอย น.', 'รอจ่าย', 'warn']],
    steps: [
      { title: 'ยินดีต้อนรับสู่ร้านของคุณ', text: 'พาดูรอบ ๆ สั้น ๆ ใช้เวลาแค่ครึ่งนาที' },
      { t: 'search', title: 'ค้นหาได้ทุกอย่าง', text: 'หาออร์เดอร์ ลูกค้า และสินค้าได้จากช่องเดียว' },
      { t: 'new', title: 'สร้างได้ในคลิกเดียว', text: 'เริ่มออร์เดอร์ใหม่หรือออกใบแจ้งหนี้ได้จากตรงนี้' },
      { t: 'stats', title: 'ภาพรวมของวันนี้', text: 'ยอดขาย ออร์เดอร์ และผู้เข้าชมตั้งแต่เที่ยงคืน ตัวเลขอัปเดตเอง' },
      { t: 'orders', title: 'ออร์เดอร์ล่าสุด', text: 'ออร์เดอร์ใหม่จะเข้ามาตรงนี้ กดเปิดเพื่อดูรายละเอียด' },
      { t: 'help', title: 'ต้องการความช่วยเหลือ?', text: 'เปิดทัวร์นี้ใหม่ได้ทุกเมื่อจากปุ่มช่วยเหลือ' },
    ],
    finished: 'ดูครบทุกขั้นแล้ว เยี่ยมเลย!', skipped: (n) => `ปิดทัวร์ที่ขั้นที่ ${n}`,
  },
};
const tourApp = (T) => `<div class="cp-tour-app">
  <header class="cp-tour-head"><span class="cp-tour-logo" aria-hidden="true">${icon('store')}</span>
    <label class="cp-tour-search" data-tour="search">${icon('search')}<input type="search" placeholder="${esc(T.search)}" aria-label="${esc(T.search)}"></label>
    <button type="button" class="gk-btn gk-btn--primary gk-btn--sm cp-tour-new" data-tour="new">${icon('plus')}<span>${esc(T.newBtn)}</span></button>
    <button type="button" class="gk-iconbtn gk-iconbtn--sm" data-tour="help" aria-label="${esc(T.help)}">${icon('help')}</button></header>
  <div class="cp-tour-stats" data-tour="stats">${T.stats.map(([l, v]) => `<div class="cp-tour-stat"><small>${esc(l)}</small><b>${esc(v)}</b></div>`).join('')}</div>
  <ul class="cp-tour-orders" data-tour="orders">${T.orders.map(([n, who, st, tone]) => `<li><b>${esc(n)}</b><span>${esc(who)}</span><em${tone ? ` class="gk-is-${tone}"` : ''}>${esc(st)}</em></li>`).join('')}</ul>
</div>`;
const tourQ = (s) => String(s).replace(/\\/g, '\\\\').replace(/'/g, "\\'");
const TOUR_TOOLS = [
  ['image', 'photo', 'Add a photo', 'Drop in a picture from your files.'],
  ['type', 'text', 'Write on it', 'Pick a font and type your message.'],
  ['droplet', 'color', 'Pick a colour', 'Change the background in one tap.'],
  ['send', 'share', 'Share it', 'Send a link, or download a copy.'],
];

const tourDef = {
  title: 'Product tour',
  lead: 'Walk someone through a screen one stop at a time. The page dims except for a <b>spotlight</b> around the thing being explained, and a bubble beside it says what it is. On <b>Next</b> the spotlight glides to the next stop with a small spring while the bubble travels along; off-screen stops are scrolled into view first.',
  examples: [
    {
      title: 'Tour a screen',
      desc: 'Press <b>Start the tour</b>. Use the buttons, or ← → and Esc. The first step has no target, so its bubble sits in the middle. Clicking the dimmed page gives the bubble a little nudge.',
      stage: { height: 400, pad: true, center: true, replay: false },
      controls: [
        { type: 'seg', key: 'lang', label: 'Language', options: [['th', 'ไทย'], ['en', 'English']], value: 'th' },
        { type: 'range', key: 'pad', label: 'Space around the target', min: 0, max: 16, step: 2, value: 8, unit: ' px' },
        { type: 'switch', key: 'backdrop', label: 'Dim the page', value: true },
        { type: 'switch', key: 'rm', label: 'Reduced motion', value: false },
        { type: 'button', key: 'go', label: 'Start the tour', icon: 'play', run: (stage) => stage.__tour?.start() },
      ],
      html: (c) => {
        const T = TOUR_T[c.lang];
        return `<div class="cp-tour-demo">${tourApp(T)}<button type="button" class="gk-btn cp-tour-start">${icon('play')}<span>${esc(T.start)}</span></button></div>`;
      },
      mount: (stage, c) => {
        M.reduceMotion(c.rm ? true : null);
        const T = TOUR_T[c.lang], at = (k) => stage.querySelector(`[data-tour="${k}"]`);
        let last = 0;
        const t = O.tour(T.steps.map(({ t: k, ...s }) => (k ? { ...s, target: at(k) } : s)), {
          start: false, padding: c.pad, backdrop: c.backdrop, words: T.words,
          onStep: (i) => { last = i; },
          onEnd: (finished) => O.toast(esc(finished ? T.finished : T.skipped(last + 1)), { icon: finished ? 'check' : 'info' }),
        });
        stage.__tour = t;
        stage.querySelector('.cp-tour-start').addEventListener('click', () => t.start());
        return () => { t.destroy(); delete stage.__tour; M.reduceMotion(null); };
      },
      code: (c) => {
        const T = TOUR_T[c.lang], th = c.lang === 'th';
        const steps = T.steps.map((s) => `  { ${s.t ? `target: '#${s.t}', ` : ''}title: '${tourQ(s.title)}', text: '${tourQ(s.text)}' },${s.t ? '' : th ? '   // ไม่มี target: บับเบิลอยู่กลางจอ' : '   // no target: the bubble sits in the middle'}`).join('\n');
        const W = T.words;
        return tabsOf(`import { tour } from '@gecko-ui-kit/overlays'${c.rm ? `
import { reduceMotion } from '@gecko-ui-kit/motion'

reduceMotion(true)   // the spotlight and the bubble jump from stop to stop` : ''}

const t = tour([
${steps}
], {
  start: false,                   // open it from the button below${c.pad !== 8 ? `
  padding: ${c.pad},                     // space between the target and the spotlight edge` : ''}${c.backdrop ? '' : `
  backdrop: false,                // only a ring; the page stays usable`}${th ? `
  words: { label: '${W.label}', next: '${W.next}', back: '${W.back}', skip: '${W.skip}', done: '${W.done}', stepOf: '${W.stepOf}' },` : ''}
  onEnd: (finished) => localStorage.setItem('shop-tour', finished ? 'done' : 'skipped'),
})

document.querySelector('#tour-btn').addEventListener('click', () => t.start())
// t.next() · t.prev() · t.go(3) · t.stop() · t.index`,
        `<header>
  <label id="search"><input type="search" placeholder="${esc(T.search)}" aria-label="${esc(T.search)}"></label>
  <button id="new" class="gk-btn gk-btn--primary">${esc(T.newBtn)}</button>
  <button id="help" class="gk-iconbtn" aria-label="${esc(T.help)}">…</button>
</header>
<div id="stats">…</div>
<ul id="orders">…</ul>

<button id="tour-btn" class="gk-btn">${esc(T.start)}</button>`);
      },
    },
    {
      title: 'Placement and missing stops',
      desc: 'The bubble goes on the side you ask for when it fits, and picks another side when it doesn’t (try <b>Left</b> on a phone). Turn off the Share button and its stop is skipped: the counter says “of 3”.',
      stage: { height: 330, pad: true, center: true, replay: false },
      controls: [
        { type: 'seg', key: 'side', label: 'Placement', options: [['auto', 'Auto'], ['top', 'Top'], ['bottom', 'Bottom'], ['left', 'Left'], ['right', 'Right']], value: 'auto' },
        { type: 'switch', key: 'share', label: 'Share button on the page', value: true },
        { type: 'button', key: 'go', label: 'Start the tour', icon: 'play', run: (stage) => stage.__tour?.start() },
      ],
      html: (c) => `<div class="cp-tour-tools-demo"><div class="cp-tour-card"><div class="cp-tour-canvas">Happy birthday!</div><div class="cp-tour-tools">${TOUR_TOOLS.filter(([, id]) => c.share || id !== 'share').map(([ic, id, label]) => `<button type="button" class="gk-iconbtn gk-iconbtn--sm" data-tour="${id}" aria-label="${esc(label)}">${icon(ic)}</button>`).join('')}</div></div>`
        + `<div class="cp-tour-row"><button type="button" class="gk-btn gk-btn--sm cp-tour-start">${icon('play')}<span>Start the tour</span></button><span class="cp-tour-now" aria-live="off">t.index = <code>-1</code></span></div></div>`,
      mount: (stage, c) => {
        const now = stage.querySelector('.cp-tour-now code');
        const t = O.tour(TOUR_TOOLS.map(([, id, title, text]) => ({ target: stage.querySelector(`[data-tour="${id}"]`) || `#cp-tour-missing-${id}`, title, text })), {
          start: false, placement: c.side,
          onStep: (i) => { now.textContent = String(i); },
          onEnd: () => { now.textContent = '-1'; },
        });
        stage.__tour = t;
        stage.querySelector('.cp-tour-start').addEventListener('click', () => t.start());
        return () => { t.destroy(); delete stage.__tour; };
      },
      code: (c) => tabsOf(`import { tour } from '@gecko-ui-kit/overlays'

const t = tour([
${TOUR_TOOLS.map(([, id, title, text]) => `  { target: '#${id}', title: '${title}', text: '${text}' },`).join('\n')}${c.share ? '' : '   // #share isn’t on this page: skipped, “Step 3 of 3”'}
], {
  start: false,${c.side === 'auto' ? `
  // placement: 'auto' (the default) picks the side with room: below, above, right, then left` : `
  placement: '${c.side}',${' '.repeat(Math.max(1, 14 - c.side.length))}// tried first for every step; another side when it doesn't fit`}
  onStep: (i, step) => console.log('showing', i, step.title),
})

startBtn.addEventListener('click', () => t.start())
// one step can have its own side: { target: '#share', placement: 'top', … }`,
        `<div class="tools">
  <button id="photo" class="gk-iconbtn" aria-label="Add a photo">…</button>
  <button id="text" class="gk-iconbtn" aria-label="Write on it">…</button>
  <button id="color" class="gk-iconbtn" aria-label="Pick a colour">…</button>${c.share ? `
  <button id="share" class="gk-iconbtn" aria-label="Share it">…</button>` : ''}
</div>`),
    },
  ],
  api: [
    ['tour(steps, { start, placement, padding, radius, backdrop, scroll, words, onStep, onEnd })', 'Opens the tour at step <code>start</code> (0), or waits for <code>t.start()</code> with <code>start: false</code>. <code>backdrop: false</code> draws only a ring and leaves the page usable. <code>scroll: false</code> doesn’t scroll targets into view. <code>radius</code> sets the spotlight corners (default: the target’s own corners + padding).'],
    ['steps: [{ target, title, text, html, placement, padding, radius }]', '<code>target</code> is an element or a selector. When it isn’t on the page (or is hidden) the step is skipped and the counter leaves it out. Leave <code>target</code> out for a step whose bubble sits in the middle. <code>html</code> is trusted HTML instead of <code>text</code>. <code>placement</code>: <code>auto</code> · <code>top</code> · <code>bottom</code> · <code>left</code> · <code>right</code>.'],
    ['t.start(i) · t.next() · t.prev() · t.go(i) · t.stop() · t.destroy()', '<code>next()</code> on the last step ends it as finished. <code>stop()</code> ends it as skipped. <code>destroy()</code> closes it at once and for good, without <code>onEnd</code>.'],
    ['t.index · t.active · t.steps', 'The step on screen (<code>-1</code> when closed), whether it is open, and the list of steps.'],
    ['onStep(index, step, t) · onEnd(finished, t)', '<code>finished</code> is <code>true</code> when Done was pressed on the last step, <code>false</code> for Skip, Esc or <code>stop()</code>.'],
    ["words: { label, next, back, skip, done, stepOf: 'Step {n} of {total}' }", 'Button text and the counter. <code>stepOf</code> may also be <code>(n, total) =&gt; text</code>. <code>label</code> names the bubble when a step has no title.'],
  ],
  notes: '<p>The bubble is a dialog: focus moves to its Next button, Tab stays inside it while the page is dimmed, ← → move between steps, Esc ends the tour, and focus goes back to where it was (usually your “Start” button). Each new step is read out politely. The tour joins the same layer stack as the other overlays, so <code>closeTop()</code> ends it. It follows scrolling and resizing, and a step whose target disappears mid-tour keeps its last place. Colour of the dim: <code>.gk-tour { --gk-tour-dim: rgba(10, 12, 18, .55) }</code>. With reduced motion the spotlight and the bubble jump instead of gliding.</p>',
};

/* ======================================================================= */
/* Loading bar                                                             */
/* ======================================================================= */
const LBAR_COLORS = { accent: '', good: 'var(--gk-good)', warn: 'var(--gk-warn)', ink: 'var(--gk-ink)' };
const LBAR_T = {
  en: {
    words: {}, url: 'shop.example', hint: 'Click a page. “Reports” takes the longest.',
    pages: [
      ['home', 'Home', 'home', ['3 new orders since this morning', 'Stock is low on 2 items', 'The weekly report is ready']],
      ['orders', 'Orders', 'box', ['#1042 · Mali S. · $42.00', '#1041 · Tom K. · $18.50', '#1040 · Ploy N. · $63.20']],
      ['customers', 'Customers', 'people', ['Mali S. · 12 orders', 'Tom K. · 4 orders', 'Ploy N. · 9 orders']],
      ['reports', 'Reports', 'table', ['Sales by week', 'Best sellers', 'Refunds this month']],
    ],
    failed: (p) => `Couldn’t load ${p}. Try again.`,
  },
  th: {
    words: { label: 'กำลังโหลดหน้า', loading: 'กำลังโหลด…', failed: 'โหลดไม่สำเร็จ' }, url: 'shop.example', hint: 'กดเปลี่ยนหน้าดู หน้า “รายงาน” โหลดนานที่สุด',
    pages: [
      ['home', 'หน้าแรก', 'home', ['มีออร์เดอร์ใหม่ 3 รายการตั้งแต่เช้า', 'สินค้าใกล้หมด 2 รายการ', 'รายงานประจำสัปดาห์พร้อมแล้ว']],
      ['orders', 'ออร์เดอร์', 'box', ['#1042 · มาลี ส. · ฿420', '#1041 · ต้น ก. · ฿185', '#1040 · พลอย น. · ฿632']],
      ['customers', 'ลูกค้า', 'people', ['มาลี ส. · 12 ออร์เดอร์', 'ต้น ก. · 4 ออร์เดอร์', 'พลอย น. · 9 ออร์เดอร์']],
      ['reports', 'รายงาน', 'table', ['ยอดขายรายสัปดาห์', 'สินค้าขายดี', 'การคืนเงินเดือนนี้']],
    ],
    failed: (p) => `โหลดหน้า${p}ไม่สำเร็จ ลองใหม่อีกครั้ง`,
  },
};
const lbarWin = (url, inner) => `<div class="cp-lbar-win"><div class="cp-lbar-chrome" aria-hidden="true"><i></i><i></i><i></i><span class="cp-lbar-url">${esc(url)}</span></div><div class="cp-lbar-view">${inner}</div></div>`;
const lbarBody = (p) => `<h4>${esc(p[1])}</h4><ul>${p[3].map((x) => `<li>${esc(x)}</li>`).join('')}</ul>`;

const loadbarDef = {
  title: 'Loading bar',
  lead: 'The thin line along the top of the page while something loads. It <b>creeps forward on its own</b>, in smaller and smaller steps, so it never quite gets there; on <b>done</b> it shoots to the end and fades, and on <b>fail</b> it turns red. Quick loads never show it at all.',
  examples: [
    {
      title: 'Start, done, fail',
      desc: 'Here the bar runs along the top of the little window (in your app it sits at the top of the browser). <b>Start</b>, then <b>Done</b> or <b>Fail</b>. <b>Two loads</b> starts two at once: the bar only finishes when both are done.',
      stage: { height: 300, pad: true, center: false, replay: false },
      controls: [
        { type: 'range', key: 'h', label: 'Height', min: 1, max: 8, step: 1, value: 3, unit: ' px' },
        { type: 'seg', key: 'color', label: 'Colour', options: [['accent', 'Accent'], ['good', 'Green'], ['warn', 'Amber'], ['ink', 'Ink']], value: 'accent' },
        { type: 'seg', key: 'trickle', label: 'Creep on its own', options: [['0', 'Off'], ['0.5', 'Slow'], ['1', 'Normal'], ['2', 'Fast']], value: '1' },
        { type: 'range', key: 'delay', label: 'Wait before showing', min: 0, max: 800, step: 50, value: 150, unit: ' ms' },
        { type: 'button', key: 'start', label: 'Start', icon: 'play', run: (stage) => stage.__lbar?.start() },
        { type: 'button', key: 'done', label: 'Done', icon: 'check', run: (stage) => stage.__lbar?.done() },
        { type: 'button', key: 'fail', label: 'Fail', icon: 'alert', run: (stage) => stage.__lbar?.fail() },
        { type: 'button', key: 'inc', label: '+10%', icon: 'plus', run: (stage) => stage.__lbar?.inc(0.1) },
        { type: 'button', key: 'two', label: 'Two loads', icon: 'layers', run: (stage) => {
          const b = stage.__lbar; if (!b) return;
          b.start(); b.start();
          stage.__lbarT.push(setTimeout(() => b.done(), 900), setTimeout(() => b.done(), 2400));
        } },
      ],
      html: () => lbarWin('shop.example/orders', '<div class="cp-lbar-sk" aria-hidden="true"><i></i><i></i><i></i><i></i></div>'
        + '<p class="cp-lbar-read"><span>bar.value <b class="cp-lbar-v">0%</b></span><span>bar.loads <b class="cp-lbar-n">0</b></span></p>'),
      mount: (stage, c) => {
        const view = stage.querySelector('.cp-lbar-view'), vEl = stage.querySelector('.cp-lbar-v'), nEl = stage.querySelector('.cp-lbar-n');
        const bar = O.loadingBar({ mount: view, height: c.h, color: LBAR_COLORS[c.color], trickle: c.trickle === '0' ? false : +c.trickle, delay: c.delay });
        stage.__lbar = bar; stage.__lbarT = [];
        const read = setInterval(() => { vEl.textContent = `${Math.round(bar.value * 100)}%`; nEl.textContent = String(bar.loads); }, 100);
        return () => { clearInterval(read); stage.__lbarT.forEach(clearTimeout); bar.destroy(); delete stage.__lbar; };
      },
      code: (c) => {
        const col = LBAR_COLORS[c.color];
        return tabsOf(`import { loadingBar } from '@gecko-ui-kit/overlays'

const bar = loadingBar({
  mount: '#page',          // leave out to pin it to the top of the window${c.h !== 3 ? `
  height: ${c.h},` : ''}${col ? `
  color: '${col}',` : ''}${c.trickle === '0' ? `
  trickle: false,          // moves only when you call set() or inc()` : c.trickle !== '1' ? `
  trickle: ${c.trickle},           // creep speed: 0.5 slower, 2 faster` : ''}${c.delay !== 150 ? `
  delay: ${c.delay},${c.delay ? '            // loads faster than this never show the bar' : '              // show it straight away'}` : ''}
})

// around anything that takes a while:
bar.start()
try {
  await saveOrder()
  bar.done()               // shoots to the end and fades
} catch {
  bar.fail()               // turns red, then fades
}

// two loads at once: start() twice, and it finishes after the second done()
// bar.inc(0.1) · bar.set(0.5) · bar.value · bar.loads`,
        `<div id="page">
  <!-- the bar runs along the top edge of #page -->
  …
</div>`);
      },
    },
    {
      title: 'Fake page change',
      desc: 'A tiny app: click the pages. Each click starts the bar and the page appears when its (pretend) data arrives. Click quickly and the loads overlap: the bar waits for the last one.',
      stage: { height: 330, pad: true, center: false, replay: false },
      controls: [
        { type: 'seg', key: 'lang', label: 'Language', options: [['th', 'ไทย'], ['en', 'English']], value: 'th' },
        { type: 'switch', key: 'fail', label: '“Reports” fails to load', value: false },
      ],
      html: (c) => {
        const T = LBAR_T[c.lang];
        return lbarWin(`${T.url}/${T.pages[0][0]}`, `<nav class="cp-lbar-nav">${T.pages.map((p, i) => `<button type="button" data-p="${i}"${i ? '' : ' aria-current="page"'}>${icon(p[2])}<span>${esc(p[1])}</span></button>`).join('')}</nav>`
          + `<div class="cp-lbar-body">${lbarBody(T.pages[0])}</div><p class="cp-lbar-hint">${esc(T.hint)}</p>`);
      },
      mount: (stage, c) => {
        const T = LBAR_T[c.lang], view = stage.querySelector('.cp-lbar-view'), body = stage.querySelector('.cp-lbar-body'), url = stage.querySelector('.cp-lbar-url');
        const bar = O.loadingBar({ mount: view, words: T.words });
        const timers = new Set();
        let seq = 0;
        const show = (html) => {
          body.innerHTML = html; body.classList.remove('gk-is-wait');
          if (!M.RM()) M.g.fromTo(body.children, { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: 0.4, stagger: 0.05, ease: 'power3.out', clearProps: 'transform,opacity' });
        };
        stage.querySelector('.cp-lbar-nav').addEventListener('click', (e) => {
          const b = e.target.closest('button[data-p]'); if (!b) return;
          const p = T.pages[+b.dataset.p], my = ++seq;
          stage.querySelectorAll('.cp-lbar-nav button').forEach((x) => (x === b ? x.setAttribute('aria-current', 'page') : x.removeAttribute('aria-current')));
          url.textContent = `${T.url}/${p[0]}`; body.classList.add('gk-is-wait');
          bar.start();
          const id = setTimeout(() => {
            timers.delete(id);
            const bad = c.fail && p[0] === 'reports';
            if (bad) bar.fail(); else bar.done();
            if (my !== seq) return;          // another page was asked for meanwhile
            show(bad ? `<p class="cp-lbar-err">${icon('alert')}<span>${esc(T.failed(p[1]))}</span></p>` : lbarBody(p));
          }, p[0] === 'reports' ? 1800 + Math.random() * 700 : 450 + Math.random() * 900);
          timers.add(id);
        });
        return () => { timers.forEach(clearTimeout); bar.destroy(); };
      },
      code: (c) => {
        const W = LBAR_T.th.words;
        return tabsOf(`import { createShell } from '@gecko-ui-kit/shell'
import { loadingBar } from '@gecko-ui-kit/overlays'

const bar = loadingBar(${c.lang === 'th' ? `{ words: { label: '${W.label}', loading: '${W.loading}', failed: '${W.failed}' } }` : ''})   // fixed along the top of the window
const app = createShell({ /* brand, nav, pages… */ })

// every page change loads its data; the bar shows while it does
app.on('route', async (route) => {
  bar.start()
${c.fail ? `  try {
    const res = await fetch(\`/api/\${route.page}\`)
    if (!res.ok) throw new Error(res.statusText)
    showPage(route, await res.json())
    bar.done()
  } catch {
    bar.fail()             // turns red, runs to the end and fades
    showError(route)
  }` : `  const data = await fetch(\`/api/\${route.page}\`).then((r) => r.json())
  showPage(route, data)
  bar.done()`}
})`, `<!-- nothing to add: the bar puts itself at the top of <body> -->
<!-- (in this demo it sits inside the preview: loadingBar({ mount: '#preview' })) -->`);
      },
    },
  ],
  api: [
    ['loadingBar({ mount, height, color, trickle, delay, label, words })', '<code>mount</code>: <code>document.body</code> (default) pins it along the top of the window; any other element puts it along that element’s top edge (made <code>position: relative</code> if it was static). <code>height</code> in px (3), <code>color</code> any CSS colour (the accent). <code>trickle</code>: <code>true</code>, a speed (<code>0.5</code>, <code>2</code>) or <code>false</code>. <code>delay</code>: ms to wait before showing (150), so quick loads never show it.'],
    ['bar.start() · bar.done() · bar.fail()', 'Every <code>start()</code> needs a <code>done()</code>: with two loads running it finishes after the second. <code>done(true)</code> finishes at once. <code>fail()</code> turns it red (<code>--gk-bad</code>), runs it to the end and fades it.'],
    ['bar.set(0..1) · bar.inc(n)', 'Move it yourself, e.g. with upload progress. Both start the bar if it isn’t running; <code>set(1)</code> finishes it. <code>inc()</code> without a number takes a small step.'],
    ['bar.value · bar.loads · bar.active · bar.el · bar.destroy()', 'Where it is (0–1), how many loads are running, whether it is running, and the bar element.'],
    ['words: { label, loading, done, failed }', '<code>label</code> names the progress bar. <code>loading</code> is announced once when the bar appears, <code>failed</code> on fail, <code>done</code> on done (empty by default, so nothing is said).'],
  ],
  notes: '<p>To show it on every page change of an app built with <code>createShell</code>, start it in <code>app.on(\'route\', …)</code> and finish it when the new page’s data is in:</p>'
    + `<div class="pg-code"><pre class="pg-code__pre"><code>${esc(`const bar = loadingBar()
const app = createShell({ … })

app.on('route', (route, prev) => {
  bar.start()
  loadPage(route).then(() => bar.done(), () => bar.fail())
})`)}</code></pre></div>`
    + '<p>The bar is a <code>role="progressbar"</code> with <code>aria-valuenow</code> (0–100) while it shows, and hidden from screen readers when idle. “Loading…” is announced politely once per load, not on every step. With reduced motion it still shows progress but jumps instead of gliding.</p>',
};

/* ======================================================================= */
/* Cookie banner                                                           */
/* ======================================================================= */
const CK_T = {
  en: { url: 'cornercafe.example', page: ['Corner Café', 'Fresh coffee, slow mornings.'], saved: (on) => `Saved: necessary${on.length ? ` + ${on.join(' + ')}` : ' only'}`, none: 'No choice saved yet.' },
  th: {
    url: 'cornercafe.example', page: ['ร้านกาแฟหัวมุม', 'กาแฟสด ๆ กับเช้าที่ไม่ต้องรีบ'], saved: (on) => `บันทึกแล้ว: จำเป็น${on.length ? ` + ${on.join(' + ')}` : ' อย่างเดียว'}`, none: 'ยังไม่ได้เลือก',
    words: { label: 'ตั้งค่าคุกกี้', title: 'เว็บนี้ใช้คุกกี้', text: 'คุกกี้บางส่วนจำเป็นต่อการใช้งานเว็บ ถ้าคุณอนุญาต เราจะใช้คุกกี้เพิ่มเพื่อดูว่าหน้าไหนมีคนใช้ และเพื่อแสดงข้อเสนอที่ตรงกับคุณ', accept: 'ยอมรับทั้งหมด', reject: 'ปฏิเสธทั้งหมด', settings: 'ตั้งค่า', save: 'บันทึกตัวเลือก', always: 'เปิดเสมอ', policy: 'นโยบายความเป็นส่วนตัว' },
    categories: [
      { id: 'necessary', label: 'จำเป็น', text: 'การเข้าสู่ระบบ ความปลอดภัย และการจำตัวเลือกนี้', required: true },
      { id: 'analytics', label: 'วิเคราะห์การใช้งาน', text: 'นับการเข้าชมและการคลิก เพื่อปรับหน้าเว็บให้ดีขึ้น' },
      { id: 'marketing', label: 'การตลาด', text: 'แสดงข้อเสนอที่ตรงกับสิ่งที่คุณดู' },
    ],
  },
};
const CK_KEY = 'gecko-demo:consent';
const ckWin = (T, inner) => `<div class="cp-lbar-win cp-ck-win"><div class="cp-lbar-chrome" aria-hidden="true"><i></i><i></i><i></i><span class="cp-lbar-url">${esc(T.url)}</span></div>`
  + `<div class="cp-ck-view"><div class="cp-ck-page"><h4>${esc(T.page[0])}</h4><p>${esc(T.page[1])}</p><div class="cp-lbar-sk" aria-hidden="true"><i></i><i></i><i></i><i></i></div>${inner}</div></div></div>`;
const ckSaved = (T, choices, cats) => (choices ? T.saved(cats.filter((x) => !x.required && choices[x.id]).map((x) => x.label.toLowerCase())) : T.none);
const CK_SCRIPTS = [['analytics', 'Analytics', 'chart.example.js'], ['marketing', 'Marketing', 'ads.example.js'], ['preferences', 'Preferences', 'chat-widget.example.js']];

const cookieDef = {
  title: 'Cookie banner',
  lead: 'Asks once which cookies a visitor allows, then remembers. It <b>slides up</b> from the bottom with three equal choices — <b>Reject all</b> is as easy to press as <b>Accept all</b> — and <b>Settings</b> opens a switch for each type. Everything optional starts <b>off</b>. The page stays usable while it shows.',
  examples: [
    {
      title: 'Consent banner',
      desc: 'Choose something: the banner slides away and the choice is saved (in this demo under <code>gecko-demo:consent</code>). “Cookie settings” brings it back the way a footer link would; “Forget my choice” clears it.',
      stage: { height: 520, pad: true, center: false, replay: false },
      controls: [
        { type: 'seg', key: 'lang', label: 'Language', options: [['en', 'English'], ['th', 'ไทย']], value: 'en' },
        { type: 'seg', key: 'pos', label: 'Where', options: [['bottom', 'Bar'], ['start', 'Left card'], ['end', 'Right card']], value: 'bottom' },
        { type: 'switch', key: 'remember', label: 'Remember the choice', value: true },
        { type: 'switch', key: 'policy', label: 'Privacy policy link', value: true },
        { type: 'switch', key: 'rm', label: 'Reduced motion', value: false },
        { type: 'button', key: 'open', label: 'Cookie settings', icon: 'sliders', primary: true, run: (stage) => stage.__ck?.open({ settings: true }) },
        { type: 'button', key: 'reset', label: 'Forget my choice', icon: 'refresh', run: (stage) => stage.__ckReset?.() },
      ],
      html: (c) => ckWin(CK_T[c.lang], '<p class="cp-ck-out" role="status"></p>'),
      mount: (stage, c) => {
        M.reduceMotion(c.rm ? true : null);
        const T = CK_T[c.lang], out = stage.querySelector('.cp-ck-out');
        const cats = T.categories || [{ id: 'necessary', label: 'Necessary', required: true }, { id: 'analytics', label: 'Analytics' }, { id: 'marketing', label: 'Marketing' }];
        const ck = O.cookieBanner({
          mount: stage.querySelector('.cp-ck-view'), storageKey: c.remember ? CK_KEY : '', position: c.pos, policy: c.policy ? '#/overlays/cookie' : '',
          words: T.words, categories: T.categories, show: false,
          onChange: (choices) => { out.textContent = ckSaved(T, choices, cats); M.flash(out); },
        });
        out.textContent = ckSaved(T, ck.choices, cats);
        const t = setTimeout(() => { if (!ck.choices) ck.open({ focus: false }); }, 350);
        stage.__ck = ck;
        stage.__ckReset = () => { ck.reset(); out.textContent = T.none; ck.open({ focus: false }); };
        return () => { clearTimeout(t); ck.destroy(); delete stage.__ck; delete stage.__ckReset; M.reduceMotion(null); };
      },
      code: (c) => {
        const th = c.lang === 'th', W = CK_T.th.words;
        const opts = [
          c.remember ? '' : "storageKey: '',                 // don't save: ask on every visit",
          c.pos !== 'bottom' ? `position: '${c.pos}',${' '.repeat(Math.max(1, 21 - c.pos.length))}// a card in the bottom-${c.pos === 'start' ? 'left' : 'right'} corner` : '',
          c.policy ? "policy: '/privacy',              // a link after the text" : '',
          th ? `words: { title: '${W.title}', accept: '${W.accept}', reject: '${W.reject}', settings: '${W.settings}', save: '${W.save}', always: '${W.always}' /* … */ },
  categories: [
    { id: 'necessary', label: 'จำเป็น', text: 'การเข้าสู่ระบบ ความปลอดภัย…', required: true },
    { id: 'analytics', label: 'วิเคราะห์การใช้งาน', text: 'นับการเข้าชม…' },
    { id: 'marketing', label: 'การตลาด', text: 'แสดงข้อเสนอ…' },
  ],` : '',
        ].filter(Boolean);
        return tabsOf(`import { cookieBanner } from '@gecko-ui-kit/overlays'${c.rm ? "\nimport { reduceMotion } from '@gecko-ui-kit/motion'\n\nreduceMotion(true)   // it appears and goes at once" : ''}

// shows by itself when there is no saved choice${c.remember ? " (saved under 'gecko:consent')" : ''}
const cookies = cookieBanner({${opts.length ? `\n  ${opts.join('\n  ')}` : ''}
  onChange: (choices) => {         // { necessary: true, analytics: false, marketing: false }
    if (choices.analytics) loadAnalytics()
    if (choices.marketing) loadAds()
  },
})

// on later visits: load only what was allowed
if (cookies.allowed('analytics')) loadAnalytics()

// a “Cookie settings” link in the footer
footerLink.addEventListener('click', () => cookies.open({ settings: true }))`,
        `<footer>
  …
  <button type="button" class="linklike" id="cookie-settings">${th ? 'ตั้งค่าคุกกี้' : 'Cookie settings'}</button>
</footer>
<!-- the banner puts itself first in <body>, fixed to the bottom of the window -->`);
      },
    },
    {
      title: 'Load only what is allowed',
      desc: 'Each “script” below waits until its type is allowed. Try “Settings” and turn on one type only. Raising <code>version</code> asks everyone again, even after a saved choice.',
      stage: { height: 520, pad: true, center: false, replay: false },
      controls: [
        { type: 'seg', key: 'cats', label: 'Types', options: [['2', 'Two'], ['3', 'Three']], value: '2' },
        { type: 'seg', key: 'ver', label: 'version', options: [['1', '1'], ['2', '2']], value: '1' },
        { type: 'button', key: 'open', label: 'Cookie settings', icon: 'sliders', primary: true, run: (stage) => stage.__ck?.open({ settings: true }) },
      ],
      html: (c) => ckWin(CK_T.en, `<ul class="cp-ck-scripts">${CK_SCRIPTS.slice(0, +c.cats).map(([id, label, file]) => `<li data-s="${id}">${icon('code')}<span><b>${label}</b><small>${file}</small></span><em>waiting</em></li>`).join('')}</ul>`),
      mount: (stage, c) => {
        const cats = [{ id: 'necessary', label: 'Necessary', text: 'Sign-in, security and remembering this choice.', required: true },
          { id: 'analytics', label: 'Analytics', text: 'Counts visits so the pages can get better.' },
          { id: 'marketing', label: 'Marketing', text: 'Shows offers that match what you looked at.' },
          ...(c.cats === '3' ? [{ id: 'preferences', label: 'Preferences', text: 'Remembers your settings and turns on the chat window.' }] : [])];
        const paint = (ck) => stage.querySelectorAll('.cp-ck-scripts li').forEach((li) => {
          const on = ck.allowed(li.dataset.s), em = li.querySelector('em'), was = li.classList.contains('gk-is-on');
          li.classList.toggle('gk-is-on', on); em.textContent = on ? 'loaded' : 'waiting';
          if (on && !was) M.pop(li);
        });
        const ck = O.cookieBanner({ mount: stage.querySelector('.cp-ck-view'), storageKey: `${CK_KEY}-2`, version: +c.ver, categories: cats, show: false, onChange: () => paint(ck) });
        paint(ck);
        const t = setTimeout(() => { if (!ck.choices) ck.open({ focus: false }); }, 350);
        stage.__ck = ck;
        return () => { clearTimeout(t); ck.destroy(); delete stage.__ck; };
      },
      code: (c) => tabsOf(`import { cookieBanner } from '@gecko-ui-kit/overlays'

const cookies = cookieBanner({${c.ver !== '1' ? `
  version: ${c.ver},                      // raised: everyone who chose under version 1 is asked again` : ''}
  categories: [                 // required: always on and locked; the rest start OFF
    { id: 'necessary', label: 'Necessary', text: 'Sign-in, security…', required: true },
    { id: 'analytics', label: 'Analytics', text: 'Counts visits…' },
    { id: 'marketing', label: 'Marketing', text: 'Shows offers…' },${c.cats === '3' ? `
    { id: 'preferences', label: 'Preferences', text: 'Remembers your settings…' },` : ''}
  ],
  onChange: load,
})
load(cookies.choices || {})   // what was allowed on an earlier visit

function load(choices) {
  if (choices.analytics) addScript('/js/chart.example.js')
  if (choices.marketing) addScript('/js/ads.example.js')${c.cats === '3' ? `
  if (choices.preferences) addScript('/js/chat-widget.example.js')` : ''}
}`, `<!-- nothing to add: load the scripts from JS once they are allowed,
     not with <script> tags in the page -->`),
    },
  ],
  api: [
    ['cookieBanner({ categories, storageKey, version, show, position, mount, policy, words, onChange })', '<code>categories</code>: <code>{ id, label, text, required }</code> — <code>required</code> ones are always on and locked, every other one starts off. Default: necessary, analytics, marketing. <code>storageKey</code>: where the choice is saved (<code>\'gecko:consent\'</code>; <code>\'\'</code> = not saved). <code>version</code>: raise it to ask everyone again. <code>show</code>: <code>\'auto\'</code> (when nothing is saved) or <code>false</code> (only on <code>open()</code>). <code>position</code>: <code>bottom</code> (bar), <code>start</code> / <code>end</code> (corner card). <code>mount</code>: an element to sit in instead of the window. <code>policy</code>: a link to your privacy policy.'],
    ['onChange(choices, { action, at })', '<code>choices</code>: <code>{ necessary: true, analytics: false, … }</code>; <code>action</code>: <code>accept</code>, <code>reject</code> or <code>save</code>.'],
    ['cookies.allowed(id) · cookies.choices', 'Whether a type is allowed by the saved choice; the saved choice itself, or <code>null</code>.'],
    ['cookies.open({ settings, focus }) · cookies.close()', 'Open it again (for a “Cookie settings” link), with the switches open if <code>settings</code>. It moves focus into the banner unless <code>focus: false</code>, and gives focus back when a choice is made.'],
    ['cookies.reset() · cookies.visible · cookies.el · cookies.destroy()', '<code>reset</code> forgets the saved choice (it does not reopen the banner).'],
    ['words: { label, title, text, accept, reject, settings, save, always, policy }', 'Every text in the banner.'],
    ['--gk-cookie-w · --gk-cookie-gap', 'Width of the corner card (400px) and the space from the edges (12px).'],
  ],
  notes: '<p>It is a named region (<code>&lt;section aria-label="Cookie choices"&gt;</code>), not a modal: the page behind stays usable and nothing is trapped. When it shows by itself it does not take focus, but it is placed first in <code>&lt;body&gt;</code> so the first Tab reaches it; <code>open()</code> from a button moves focus into it and puts it back on that button after the choice. Settings is a disclosure button (<code>aria-expanded</code>); each type is a <code>role="switch"</code> named by its label and described by its text, and the locked one is disabled. Esc closes the settings part. It does not join the overlay stack, so Esc and <code>closeTop()</code> never dismiss it without a choice. With reduced motion it appears and goes at once.</p>'
    + '<p>Privacy: optional types are off until the person turns them on, “Reject all” is as easy as “Accept all”, and the banner does not load anything itself — load your scripts in <code>onChange</code> / <code>allowed()</code>. Check what the law where you work asks of you.</p>',
};

/* ======================================================================= */
/* Hover card                                                              */
/* ======================================================================= */
const HC_ABOUT = ['Usually replies within an hour.', 'Fixes anything with two wheels.', 'Knows every booking by heart.', 'Brings the bike to your hotel.'];
const HC_STATS = [['Bookings', '128'], ['Since', '2023']];
const hcPerson = (i) => ({ title: people[i].name, sub: people[i].role, tone: people[i].tone, initials: people[i].ini, body: HC_ABOUT[i], meta: HC_STATS });
const HC_BIKES = [
  { id: 'b1', name: 'Honda Click 125', plate: '1กข 2041', price: '฿250 / day', km: '12,400 km', state: 'Free today' },
  { id: 'b2', name: 'Yamaha NMAX 160', plate: '3กค 5520', price: '฿320 / day', km: '8,150 km', state: 'Out until Fri' },
  { id: 'b3', name: 'Honda ADV 160', plate: '5กค 4408', price: '฿450 / day', km: '3,900 km', state: 'Free today' },
];
const hovercardDef = {
  title: 'Hover card',
  lead: 'Rest the pointer on a name and, after a short pause, a <b>card rises</b> with more about it: a person’s role and stats, a bike’s plate and price. Move to the next name and the card <b>glides across</b> instead of closing and opening again. Keyboard focus opens it too.',
  examples: [
    {
      title: 'People',
      desc: 'Point at a name (or Tab to it). Turn on “Load from a server” to see the shimmer while it waits.',
      stage: { height: 300, pad: true, replay: false },
      controls: [
        { type: 'range', key: 'delay', label: 'Wait before opening', min: 100, max: 900, step: 50, value: 450, unit: ' ms' },
        { type: 'seg', key: 'align', label: 'Align', options: [['start', 'Start'], ['center', 'Center'], ['end', 'End']], value: 'start' },
        { type: 'range', key: 'width', label: 'Width', min: 240, max: 360, step: 20, value: 300, unit: ' px' },
        { type: 'switch', key: 'slow', label: 'Load from a server', value: false },
        { type: 'switch', key: 'touch', label: 'Tap opens it on phones', value: false },
      ],
      html: () => `<p class="ov-hc-text">Booking <b>#2041</b> was made by <a href="#pim" class="ov-hc-who" data-i="0">${esc(people[0].name)}</a>, the bike was checked by <a href="#arthit" class="ov-hc-who" data-i="1">${esc(people[1].name)}</a> and <a href="#mali" class="ov-hc-who" data-i="2">${esc(people[2].name)}</a> will call the customer the day before.</p>`,
      mount: (stage, c) => {
        stage.querySelectorAll('a').forEach((a) => a.addEventListener('click', (e) => e.preventDefault()));
        const hc = O.hoverCard(stage.querySelectorAll('.ov-hc-who'), {
          delay: c.delay, align: c.align, width: c.width, touch: c.touch,
          content: (a) => {
            const html = O.hoverCardHTML(hcPerson(+a.dataset.i));
            return c.slow ? new Promise((r) => setTimeout(() => r(html), 700)) : html;
          },
        });
        return () => hc.destroy();
      },
      code: (c) => {
        const opts = [c.delay !== 450 ? `delay: ${c.delay},` : '', c.align !== 'start' ? `align: '${c.align}',` : '', c.width !== 300 ? `width: ${c.width},` : '', c.touch ? 'touch: true,                 // a tap opens it instead of following the link' : ''].filter(Boolean);
        return [
          { label: 'JS', lang: 'js', code: `import { hoverCard, hoverCardHTML } from '@gecko-ui-kit/overlays'

hoverCard('.person-link', {${opts.length ? '\n  ' + opts.join('\n  ') : ''}
  content: ${c.slow ? `async (link) => {          // a shimmer shows while it waits
    const p = await fetch('/api/people/' + link.dataset.id).then((r) => r.json())
    return hoverCardHTML({ title: p.name, sub: p.role, image: p.photo, body: p.about, meta: [['Bookings', p.bookings]] })
  },` : `(link) => {
    const p = team[link.dataset.id]
    return hoverCardHTML({ title: p.name, sub: p.role, tone: p.tone, body: p.about, meta: [['Bookings', p.bookings], ['Since', p.since]] })
  },`}
})` },
          { label: 'HTML', lang: 'html', code: '<p>Booking made by <a href="/people/pim" class="person-link" data-id="pim">Pim Wong</a>.</p>' },
        ];
      },
    },
    {
      title: 'Rows in a list',
      desc: 'One call for a whole list: <code>items</code> picks the triggers inside it, including rows added later. Here the card is your own HTML.',
      stage: { height: 300, pad: true, replay: false },
      controls: [
        { type: 'seg', key: 'align', label: 'Align', options: [['start', 'Start'], ['end', 'End']], value: 'start' },
        { type: 'switch', key: 'status', label: 'Show the status', value: true },
      ],
      html: () => `<ul class="ov-hc-list">${HC_BIKES.map((b) => `<li><button type="button" class="ov-hc-bike" data-bike="${b.id}">${icon('bike')}<b>${esc(b.name)}</b><small>${esc(b.plate)}</small></button></li>`).join('')}</ul>`,
      mount: (stage, c) => {
        const hc = O.hoverCard(stage.querySelector('.ov-hc-list'), {
          items: '[data-bike]', align: c.align, delay: 300,
          content: (row) => {
            const b = HC_BIKES.find((x) => x.id === row.dataset.bike);
            return `<div class="ov-hc-card"><b>${esc(b.name)}</b><small>${esc(b.plate)} · ${esc(b.km)}</small><span class="ov-hc-price">${esc(b.price)}</span>${c.status ? `<span class="gk-tag ${b.state.startsWith('Free') ? 'gk-tag--good' : 'gk-tag--warn'}">${esc(b.state)}</span>` : ''}</div>`;
          },
        });
        return () => hc.destroy();
      },
      code: (c) => [
        { label: 'JS', lang: 'js', code: `import { hoverCard } from '@gecko-ui-kit/overlays'

hoverCard('#bikes', {
  items: '[data-bike]',          // rows inside #bikes, now and later
  delay: 300,${c.align !== 'start' ? `\n  align: '${c.align}',` : ''}
  content: (row) => {
    const b = bikes.get(row.dataset.bike)
    return \`<b>\${b.name}</b><small>\${b.plate} · \${b.km}</small><span>\${b.price}</span>${c.status ? '<span class="gk-tag">${b.state}</span>' : ''}\`
  },
})` },
        { label: 'HTML', lang: 'html', code: '<ul id="bikes">\n  <li><button data-bike="b1">Honda Click 125</button></li>\n  …\n</ul>' },
      ],
    },
  ],
  api: [
    ['hoverCard(targets, { content, items, delay, hideDelay, align, width, touch, className, onOpen, onClose })', '<code>content(trigger)</code>: HTML, an element, or a promise of either (a shimmer shows while it waits). <code>items</code>: a selector, so <code>targets</code> are containers. <code>delay</code> (450 ms), <code>hideDelay</code> (220 ms). <code>align</code>: <code>start</code>, <code>center</code> or <code>end</code>. <code>width</code> (300). <code>touch</code> (off): a tap opens it on phones.'],
    ['hoverCardHTML({ title, sub, image, initials, tone, body, meta, cover }) → HTML', 'The ready-made card: an avatar (picture or initials), a name and a line under it, text, <code>[label, value]</code> rows and an optional cover picture.'],
    ['hc.open(trigger) · hc.close() · hc.isOpen · hc.trigger · hc.destroy()', ''],
  ],
  notes: '<p>The card opens on hover and on keyboard focus, and closes on Esc, when the pointer leaves both the name and the card (you can move into the card to click a link in it), or on a click elsewhere. The trigger gets <code>aria-describedby</code> pointing at the card, so screen readers read it after the name. On touch screens it stays out of the way unless <code>touch</code> is on, so links keep working. With reduced motion the card appears and moves without sliding.</p>',
};

export default { tooltip, popover, modal, reader, drawer, toast, palette: paletteDef, lightbox: lightboxDef, contextmenu: contextMenuDef, tour: tourDef, loadbar: loadbarDef, cookie: cookieDef, hovercard: hovercardDef };
