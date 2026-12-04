/* Playground menu. To add a page: add [id, label] here, then a page definition with the same id
   in pages/<section>.js — or pages/<src>.js when the section has a `src` (see kit.js for the format). */
export const SECTIONS = [
  { group: 'Learn', id: 'start', label: 'Getting started', icon: 'zap', blurb: 'What it is, install, theming', subs: [
    ['intro', 'Introduction'], ['install', 'Install'], ['theming', 'Theme & brand'],
  ] },
  { group: 'Design', id: 'foundations', label: 'Foundations', icon: 'droplet', blurb: 'Colours, type, space, icons', subs: [
    ['colors', 'Colours'], ['type', 'Typography'], ['spacing', 'Spacing & radius'], ['shadows', 'Shadows'], ['icons', 'Icons'],
  ] },
  { group: 'Animate', id: 'motion', label: 'Motion', icon: 'sparkle', blurb: 'Every animation helper', subs: [
    ['indicator', 'Stretchy indicator'], ['swap', 'Page transition'], ['text', 'Text reveal'], ['rise', 'Stagger & rise'],
    ['count', 'Count up'], ['odometer', 'Odometer'], ['charts', 'Bars, meter & ring'], ['magnetic', 'Magnetic'], ['lift', 'Hover lift'],
    ['feedback', 'Pop, shake & flash'], ['confetti', 'Confetti'], ['drag', 'Drag & drop'], ['theme', 'Theme reveal'], ['send', 'Send button'], ['bin', 'Delete button'], ['download', 'Download button'], ['search', 'Expanding search'], ['liquid', 'Liquid tab bar'], ['burger', 'Burger menu'], ['hold', 'Hold to confirm'],
  ] },
  /* The five Components sections all read their pages from pages/components.js (src). */
  { group: 'Components', id: 'buttons', src: 'components', label: 'Buttons', icon: 'cursor', blurb: 'Button, icon button, busy state', subs: [
    ['button', 'Button'], ['iconbtn', 'Icon button'], ['busy', 'Busy state'],
  ] },
  { group: 'Components', id: 'forms', src: 'components', label: 'Forms', icon: 'type', blurb: 'Inputs, dropdown, combobox, multi-select, tags, sliders, rating, code field, signature, files…', subs: [
    ['input', 'Text input'], ['textarea', 'Text area'], ['search', 'Search box'], ['dropdown', 'Dropdown'], ['multi', 'Multi-select'], ['combobox', 'Combobox'], ['tags', 'Tags input'], ['slider', 'Slider'], ['rangeslider', 'Range slider'], ['stepper', 'Number stepper'], ['rating', 'Rating'],
    ['color', 'Colour swatch'], ['switch', 'Switch'], ['checkbox', 'Checkbox'], ['validation', 'Validation'], ['password', 'Password strength'], ['auth', 'Sign in / sign up'], ['otp', 'Code field'], ['signature', 'Signature pad'], ['upload', 'Photo upload'], ['filedrop', 'File drop zone'],
  ] },
  { group: 'Components', id: 'pickers', src: 'components', label: 'Pickers & tabs', icon: 'sliders', blurb: 'Segmented, tabs, chips, dates, times, pagination, breadcrumbs', subs: [
    ['seg', 'Segmented'], ['tabs', 'Tabs'], ['chips', 'Chips & filters'], ['date', 'Date range'], ['time', 'Time picker'], ['pagination', 'Pagination'], ['breadcrumbs', 'Breadcrumbs'],
  ] },
  { group: 'Components', id: 'data', src: 'components', label: 'Data display', icon: 'table', blurb: 'Tags, avatars, cards, accordion, carousel, tree view, tables, data grid, virtual list, calendar, line chart, timeline, swipe rows, kanban, notifications', subs: [
    ['tag', 'Tag'], ['badge', 'Badge'], ['avatar', 'Avatar'], ['card', 'Card'], ['accordion', 'Accordion'], ['carousel', 'Carousel'], ['tree', 'Tree view'], ['kpi', 'KPI'], ['linechart', 'Line chart'], ['donut', 'Donut chart'], ['gauge', 'Gauge'], ['table', 'Table'], ['leaderboard', 'Leaderboard'], ['grid', 'Data grid'], ['virtuallist', 'Virtual list'], ['timeline', 'Booking timeline'], ['calendar', 'Calendar'], ['heatmap', 'Heatmap'], ['swipe', 'Swipe actions'], ['kanban', 'Kanban board'], ['notifications', 'Notification feed'], ['empty', 'Empty state'],
  ] },
  { group: 'Components', id: 'progress', src: 'components', label: 'Progress', icon: 'clock', blurb: 'Meter, ring, steps, wizard, skeleton, alerts', subs: [
    ['meter', 'Meter'], ['ring', 'Ring'], ['steps', 'Steps'], ['wizard', 'Wizard'], ['skeleton', 'Skeleton'], ['spinner', 'Spinner'], ['alert', 'Alert & banner'],
  ] },
  { group: 'Build', id: 'overlays', label: 'Overlays', icon: 'window', blurb: 'Things that pop up', subs: [
    ['tooltip', 'Tooltip'], ['popover', 'Popover & menu'], ['contextmenu', 'Context menu'], ['modal', 'Modal'], ['drawer', 'Drawer'], ['toast', 'Toast'], ['loadbar', 'Loading bar'], ['palette', 'Command palette'], ['tour', 'Product tour'], ['lightbox', 'Lightbox'],
  ] },
  { group: 'Build', id: 'layout', label: 'Layout', icon: 'sidebar', blurb: 'Sidebar, navbar, app shell', subs: [
    ['sidebar', 'Sidebar'], ['rail', 'Rail & flyout'], ['topbar', 'Navbar / Topbar'], ['phead', 'Page header'], ['tabbar', 'Mobile tabbar'], ['shell', 'Full app shell'],
  ] },
];
