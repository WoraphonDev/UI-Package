/* Overlay pages. Each key is a sub-page id from nav.js. See kit.js for the definition format.
   Every demo opens real overlays from buttons in the stage, so what you see is the library itself. */
import { M, C, O, icon, esc, people } from '../kit.js';

const IMPORT = "import * as O from '@tandem/overlays'";
const say = (text, opts) => O.toast(text, opts);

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
          <button type="button" class="btn btn--primary" data-tip="${esc(c.text)}"${side}>${icon('download')}<span>Hover me</span></button>
          <div class="ov-toolbar">${toolbarBtns.map(([ic, l]) => `<button type="button" class="iconbtn iconbtn--sm" aria-label="${l}" data-tip="${l}"${side}>${icon(ic)}</button>`).join('')}</div>
        </div>`;
      },
      code: (c) => [
        { label: 'HTML', lang: 'html', code: `<button class="btn" data-tip="${c.text}"${c.side === 'right' ? ' data-tip-side="right"' : ''}>Hover me</button>

<!-- icon-only buttons need a label for screen readers too -->
<button class="iconbtn" aria-label="Edit" data-tip="Edit"${c.side === 'right' ? ' data-tip-side="right"' : ''}>…</button>` },
        { label: 'JS', lang: 'js', code: `import { initTips } from '@tandem/overlays'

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
        <nav class="ov-rail" data-tips-right aria-label="Demo rail">${[['home', 'Home'], ['calendar', 'Calendar'], ['people', 'People'], ['settings', 'Settings']].map(([ic, l], i) => `<button type="button" class="ov-rail__btn ${i === 0 ? 'is-on' : ''}" aria-label="${l}" data-tip="${l}">${icon(ic)}</button>`).join('')}</nav>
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
  <p class="muted">Anyone with the link can view it.</p>
  <div class="ov-share__row"><input class="input" value="https://example.com/b/2481" readonly aria-label="Link"><button type="button" class="btn btn--primary btn--sm" data-copy>${icon('copy')}<span>Copy</span></button></div>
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
      html: () => `<button type="button" class="btn" data-open>${icon('send')}<span>Share</span></button>`,
      mount: (stage, c) => {
        stage.querySelector('[data-open]').addEventListener('click', (e) => {
          M.pop(e.currentTarget);
          O.popover(e.currentTarget, shareHTML, {
            align: c.align, label: 'Share', className: c.wide === 'wide' ? 'pop--wide' : '',
            onMount: (el, close) => el.querySelector('[data-copy]').addEventListener('click', () => { close(); say('Link copied', { icon: 'copy' }); }),
          });
        });
      },
      code: (c) => `${IMPORT}

button.addEventListener('click', () => {
  O.popover(button, \`
    <b>Share this board</b>
    <input class="input" value="https://example.com/b/2481" readonly>
    <button class="btn btn--primary" data-copy>Copy</button>\`, {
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
        <button type="button" class="btn" data-open>${icon('dots')}<span>Board actions</span>${icon('down')}</button>
        <div class="ov-files">${files.map(([t, s, ic], i) => `<div class="ov-file"><span class="ov-file__ico">${icon(ic)}</span><span class="cell__text"><b>${t}</b><small>${s}</small></span><button type="button" class="iconbtn iconbtn--sm" aria-label="More for ${t}" data-row="${i}">${icon('dots')}</button></div>`).join('')}</div>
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
const modalBody = (size) => `<p class="muted">The new plan starts next Monday. Here is where it stands.</p>
  <div class="ov-mbody">
    ${C.steps(['Draft', 'Review', 'Approve', 'Live'], 2)}
    <div class="ov-mrow"><span>Budget used</span>${C.meter(0.64)}<b>64%</b></div>
    <div class="ov-mrow"><span>Seats filled</span>${C.meter(0.82, 'good')}<b>82%</b></div>
    ${size === 'lg' ? `<div class="kpis kpis--3">${C.kpi('Teams', C.num(6))}${C.kpi('People', C.num(48))}${C.kpi('Hours a week', C.num(1520))}</div>` : ''}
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
      html: () => `<button type="button" class="btn btn--primary" data-open>${icon('window')}<span>Open modal</span></button>`,
      mount: (stage, c) => {
        stage.querySelector('[data-open]').addEventListener('click', (e) => O.modal({
          title: 'Spring rollout', sub: 'Updated 10 minutes ago', size: c.size === 'md' ? '' : c.size, anchor: c.zoom ? e.currentTarget : undefined,
          body: modalBody(c.size),
          foot: `<button type="button" class="btn" data-close>Close</button><button type="button" class="btn btn--primary" data-close>Got it</button>`,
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
  foot: '<button class="btn" data-close>Close</button>',
}))`,
    },
    {
      title: 'Form with checks',
      desc: 'Press Create with the name empty: the field shakes and says what is missing. Fill it in and the modal closes with a toast.',
      stage: { height: 200, replay: false },
      html: () => `<button type="button" class="btn btn--primary" data-open>${icon('plus')}<span>New project</span></button>`,
      mount: (stage) => {
        stage.querySelector('[data-open]').addEventListener('click', (e) => O.modal({
          title: 'New project', sub: 'You can change all of this later.', anchor: e.currentTarget,
          body: `<form class="ov-form" novalidate>
            <label class="field" data-f="name"><span>Project name</span><input class="input" name="name" placeholder="For example: Summer menu" autocomplete="off" data-autofocus><small class="field__hint" data-hint>At least 3 letters.</small></label>
            <div class="grid2">
              <label class="field"><span>Owner</span>${C.select(people.slice(0, 4).map((p) => [p.ini, p.name]), 'PW')}</label>
              <label class="field"><span>Due date</span><input class="input" type="date"></label>
            </div>
            <div class="field"><span>Who can see it</span>${C.seg('vis', [['team', 'My team'], ['all', 'Everyone'], ['me', 'Only me']], 'team')}</div>
          </form>`,
          foot: `<button type="button" class="btn" data-close>Cancel</button><button type="button" class="btn btn--primary" data-submit>Create</button>`,
          onMount: (el, close) => {
            const form = el.querySelector('form'), input = form.querySelector('[name="name"]'), box = form.querySelector('[data-f="name"]'), hint = form.querySelector('[data-hint]');
            const submit = () => {
              const v = input.value.trim();
              if (v.length < 3) {
                box.classList.add('is-invalid'); hint.textContent = v ? 'Too short — at least 3 letters.' : 'Please give the project a name.';
                M.shake(input); input.focus(); return;
              }
              close(); say(`Project “${esc(v)}” created`, { tone: 'good' });
            };
            input.addEventListener('input', () => { box.classList.remove('is-invalid'); hint.textContent = 'At least 3 letters.'; });
            form.addEventListener('submit', (ev) => { ev.preventDefault(); submit(); });
            el.querySelector('[data-submit]').addEventListener('click', submit);
          },
        }));
      },
      code: [
        { label: 'JS', lang: 'js', code: `${IMPORT}
import { shake } from '@tandem/motion'

O.modal({
  title: 'New project',
  anchor: button,
  body: \`<form novalidate>
    <label class="field"><span>Project name</span>
      <input class="input" name="name" data-autofocus>
      <small class="field__hint">At least 3 letters.</small></label>
  </form>\`,
  foot: '<button class="btn" data-close>Cancel</button><button class="btn btn--primary" data-submit>Create</button>',
  onMount: (el, close) => {
    const input = el.querySelector('[name="name"]')
    const submit = () => {
      if (input.value.trim().length < 3) {
        input.closest('.field').classList.add('is-invalid')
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
        { label: 'CSS', lang: 'css', code: `/* your own error style */
.field.is-invalid .input { border-color: var(--bad); box-shadow: 0 0 0 4px var(--bad-soft); }
.field.is-invalid .field__hint { color: var(--bad); }` },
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
      html: () => `<div class="ov-confirm">${C.cell(people[1], 'Engineer')}<button type="button" class="btn" data-open>${icon('trash')}<span>Remove from team</span></button><p class="ov-out" aria-live="polite">No answer yet.</p></div>`,
      mount: (stage, c) => {
        const out = stage.querySelector('.ov-out');
        stage.querySelector('[data-open]').addEventListener('click', async (e) => {
          const ok = await O.confirm({ title: 'Remove Arthit from the team?', body: 'He will lose access to the team boards. You can add him back later.', ok: c.ok || 'Confirm', danger: c.danger, anchor: e.currentTarget });
          if (!stage.isConnected) return;
          out.innerHTML = `Answer: <b>${ok ? 'true' : 'false'}</b> — ${ok ? 'removed' : 'kept'}`;
          out.classList.toggle('is-yes', ok); M.flash(out.querySelector('b'));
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
  body: `<div class="kpis kpis--3 ov-dkpis">${C.kpi('Hours this week', C.num(s.hours, '', 'h'))}${C.kpi('Shifts', C.num(s.shifts))}${C.kpi('On time', C.num(s.ontime, '', '%'), '', 'kpi--good')}</div>
    <div class="dsec"><h4>Details</h4><dl class="dl">
      <dt>Email</dt><dd>${p.ini.toLowerCase()}@example.com</dd>
      <dt>Team</dt><dd>${C.tag(s.team, 'accent')}</dd>
      <dt>Joined</dt><dd>${s.since}</dd>
      <dt>Status</dt><dd>${C.tag('Working today', 'good')}</dd>
    </dl></div>
    <div class="dsec"><h4>Goal for this quarter</h4><div class="ov-mrow"><span>Progress</span>${C.meter(s.goal, s.goal > 0.6 ? 'good' : 'warn')}<b>${Math.round(s.goal * 100)}%</b></div></div>
    <div class="dsec"><h4>Skills</h4><div class="tags">${s.skills.map((k) => C.tag(k, 'plain', false)).join('')}</div></div>`,
  foot: `<button type="button" class="btn" data-close>Close</button><button type="button" class="btn btn--primary" data-msg>${icon('send')}<span>Message</span></button>`,
  onMount: (el, close) => el.querySelector('[data-msg]').addEventListener('click', () => { close(); say(`Message sent to ${esc(p.name.split(' ')[0])}`, { icon: 'send' }); }),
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
      html: () => `<div class="ov-team">${people.map((p, i) => `<button type="button" class="ov-person" data-p="${i}">${C.av(p, '', i < 3)}<span class="cell__text"><b>${esc(p.name)}</b><small>${esc(p.role)} · ${stats[i].team}</small></span>${icon('chevR')}</button>`).join('')}</div>`,
      mount: (stage, c) => {
        M.rise(stage.querySelectorAll('.ov-person'), { y: 14, stagger: 0.04 });
        // listen on the inner element: the stage itself survives re-renders
        stage.firstElementChild.addEventListener('click', (e) => { const b = e.target.closest('[data-p]'); if (b) openProfile(people[+b.dataset.p], stats[+b.dataset.p], c.side); });
      },
      code: (c) => `${IMPORT}
import * as C from '@tandem/components'

O.drawer({
  title: person.name,
  sub: person.role,
  side: '${c.side}',
  head: C.av(person, 'lg', true),        // shown left of the title
  body: \`
    <div class="kpis kpis--3">
      \${C.kpi('Hours this week', C.num(38, '', 'h'))}   <!-- counts up -->
      \${C.kpi('Shifts', C.num(5))}
      \${C.kpi('On time', C.num(98, '', '%'))}
    </div>
    <div class="dsec"><h4>Details</h4>
      <dl class="dl"><dt>Team</dt><dd>Studio</dd></dl>
    </div>
    <div class="dsec"><h4>Goal</h4>\${C.meter(0.8, 'good')}</div>\`,
  foot: '<button class="btn" data-close>Close</button><button class="btn btn--primary" data-msg>Message</button>',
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
    ['.dsec / .dl', 'Ready-made styles for a titled section and a two-column list of details.'],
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
      html: () => `<div class="ov-row">${TONES.map(([t, l]) => `<button type="button" class="btn" data-tone="${t}"><i class="ov-dot ov-dot--${t || 'plain'}"></i><span>${l}</span></button>`).join('')}</div>`,
      mount: (stage, c) => {
        stage.firstElementChild.addEventListener('click', (e) => {
          const b = e.target.closest('[data-tone]'); if (!b) return;
          const t = TONES.find(([x]) => x === b.dataset.tone);
          M.pop(b); say(esc(c.text || 'Done'), { tone: t[0], icon: t[2], duration: c.dur * 1000 });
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
      html: () => `<div class="ov-inbox">${inbox.map(([t, ic], i) => `<div class="ov-inbox__row" data-i="${i}"><span class="ov-file__ico">${icon(ic)}</span><b>${t}</b><button type="button" class="btn btn--sm btn--ghost" data-arch>${icon('box')}<span>Archive</span></button></div>`).join('')}</div>`,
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
      html: () => `<div class="ov-row"><button type="button" class="btn" data-one>${icon('sparkle')}<span>One toast</span></button><button type="button" class="btn btn--primary" data-many>${icon('layers')}<span>Several at once</span></button></div>`,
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
      html: () => `<div class="ov-palhint"><button type="button" class="search ov-palbtn" data-open>${icon('search')}<span>Search…</span><kbd>${MOD} J</kbd></button><small class="muted">or press <kbd>${MOD}</kbd> <kbd>J</kbd> anywhere on this page</small></div>`,
      mount: (stage, c) => {
        const run = (what) => () => say(esc(what), { icon: 'arrowR' });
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
const tabsOf = (js, html, css) => [{ label: 'JS', lang: 'js', code: js }, { label: 'HTML', lang: 'html', code: html }, ...(css ? [{ label: 'CSS', lang: 'css', code: css }] : [])];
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
      html: (c) => `<div class="ov-lb-grid" style="--r:${c.round === '99' ? '50%' : `${c.round}px`}">${LB_SHOTS.map(([k, w, h, cap]) => `<a href="${lbArt(k, w, h)}" data-lightbox="trip"${c.caps ? ` data-caption="${esc(cap)}"` : ''}><img src="${lbArt(k, Math.round(w / 4), Math.round(h / 4))}" alt="${esc(cap)}"></a>`).join('')}</div>`,
      mount: (stage, c) => {
        M.reduceMotion(c.rm ? true : null);
        const stop = O.lightboxAll(stage, { zoom: +c.zoom });
        return () => { stop(); O.closeAll('lightbox'); M.reduceMotion(null); };
      },
      code: (c) => tabsOf(`import { lightboxAll } from '@tandem/overlays'
${c.rm ? "import { reduceMotion } from '@tandem/motion'\n\nreduceMotion(true)   // opens and closes at once, no growing\n" : ''}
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
      html: (c) => `<div class="ov-lb-car"><div class="ov-lb-slides"></div><button type="button" class="btn btn--sm ov-lb-all">${icon('image')}<span>${esc(LB_T[c.lang].all(5))}</span></button></div>`,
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
        return tabsOf(`import { carousel } from '@tandem/components'
import { lightbox } from '@tandem/overlays'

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
          `#bike-photos .cr__vp { aspect-ratio: 3 / 2; }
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

export default { tooltip, popover, modal, drawer, toast, palette: paletteDef, lightbox: lightboxDef };
