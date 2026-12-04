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
const ctxFileRow = (f, T) => `<li class="cp-contextmenu-file${f.starred ? ' is-starred' : ''}" tabindex="0" data-id="${f.id}">`
  + `<span class="ov-file__ico">${icon(f.icon)}</span>`
  + `<span class="cell__text"><b class="cp-contextmenu-name">${esc(f.name)}</b><small>${esc(f.size)} · <span data-folder>${esc(T.folders[f.folder])}</span></small></span>`
  + `<span class="cp-contextmenu-star" aria-hidden="true">${icon('star')}</span>`
  + `<button type="button" class="iconbtn iconbtn--sm" data-more aria-label="${esc(T.more)}">${icon('dots')}</button></li>`;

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
          input.className = 'input input--sm cp-contextmenu-edit'; input.value = f.name; input.setAttribute('aria-label', T.name);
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
          fileOf(row).starred = on; row.classList.toggle('is-starred', on);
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
        return tabsOf(`import { contextMenu } from '@tandem/overlays'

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
    <button class="iconbtn" aria-label="${T.more}">…</button>
  </li>
  …
</ul>`,
        `/* the row whose menu is open gets data-ctx-open */
.file[data-ctx-open] { border-color: var(--accent-line); box-shadow: 0 0 0 3px var(--accent-soft); }`);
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
      html: () => `<div class="cp-contextmenu-demo"><p class="cp-contextmenu-tip">${icon('cursor')}<span>Right-click empty space or a note. Press <kbd>N</kbd> on the board for a new note.</span></p><div class="cp-contextmenu-board is-grid" tabindex="0" aria-label="Board">${CTX_NOTES.map(ctxNote).join('')}</div></div>`,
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
            { label: 'Show grid', checked: grid, run: (b, item) => { grid = item.checked; b.classList.toggle('is-grid', grid); } },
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
      code: (c) => tabsOf(`import { contextMenu } from '@tandem/overlays'${c.rm ? `
import { reduceMotion } from '@tandem/motion'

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
      `<div id="board" class="board grid" tabindex="0" aria-label="Board">
  <div class="note" data-tone="yellow" tabindex="0"><p>Call the flower supplier</p></div>
  …
</div>`,
      `.board { position: relative; height: 320px; }
.board.grid { background-image: radial-gradient(var(--line-2) 1px, transparent 1.4px); background-size: 18px 18px; }
.note { position: absolute; width: 140px; }
.note[data-tone="yellow"] { background: var(--warn-soft); }`),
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

export default { tooltip, popover, modal, drawer, toast, palette: paletteDef, lightbox: lightboxDef, contextmenu: contextMenuDef };
