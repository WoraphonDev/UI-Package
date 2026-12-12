/* Playground menu. To add a page: add [id, label] here, then a page definition with the same id
   in pages/<section>.js — or pages/components/<section>.js for the Components sections (see kit.js
   for the format). A new section file also needs a line in DEFS in main.js. */
export const SECTIONS = [
  { group: 'Learn', id: 'start', label: 'Getting started', icon: 'zap', blurb: 'What it is, install, React & Next.js, Vue & Nuxt, Astro & server pages, SEO & sharing, theming', subs: [
    ['intro', 'Introduction'], ['install', 'Install'], ['react', 'React & Next.js'], ['vue', 'Vue & Nuxt'], ['server', 'Astro & server pages'], ['seo', 'SEO & sharing'], ['theming', 'Theme & brand'],
  ] },
  { group: 'Design', id: 'foundations', label: 'Foundations', icon: 'droplet', blurb: 'Colours, type, article text, space, shadows, icons, motion & easing, states & focus, breakpoints, contrast, numbers & dates', subs: [
    ['colors', 'Colours'], ['type', 'Typography'], ['prose', 'Article text'], ['spacing', 'Spacing & radius'], ['shadows', 'Shadows'], ['icons', 'Icons'], ['motion', 'Motion & easing'], ['states', 'States & focus'], ['layout', 'Breakpoints & grid'], ['contrast', 'Contrast checker'], ['format', 'Numbers & dates'],
  ] },
  { group: 'Animate', id: 'motion', label: 'Motion', icon: 'sparkle', blurb: 'Every animation helper: text effects, scroll reveal, hover, feedback…', subs: [
    ['indicator', 'Stretchy indicator'], ['swap', 'Page transition'], ['text', 'Text reveal'], ['typewriter', 'Typewriter'], ['rotator', 'Word rotator'], ['shine', 'Shine text'], ['highlight', 'Highlighter'], ['reveal', 'Scroll reveal'],
    ['rise', 'Stagger & rise'], ['count', 'Count up'], ['odometer', 'Odometer'], ['charts', 'Bars, meter & ring'], ['magnetic', 'Magnetic'], ['lift', 'Hover lift'], ['tilt', 'Tilt card'], ['spotlight', 'Spotlight cards'], ['expand', 'Card expand'], ['stack', 'Stack cards'], ['marquee', 'Logo marquee'],
    ['feedback', 'Pop, shake & flash'], ['ripple', 'Ripple'], ['confetti', 'Confetti'], ['drag', 'Drag & drop'], ['theme', 'Theme reveal'], ['send', 'Send button'], ['bin', 'Delete button'], ['download', 'Download button'], ['search', 'Expanding search'], ['liquid', 'Liquid tab bar'], ['burger', 'Burger menu'], ['hold', 'Hold to confirm'], ['pull', 'Pull to refresh'],
  ] },
  /* The six Components sections each read their pages from pages/components/<id>.js (helpers in shared.js). */
  { group: 'Components', id: 'buttons', label: 'Buttons', icon: 'cursor', blurb: 'Button, icon button, busy state, like, bell, pay, speed dial, copy, add → quantity, swipe to confirm, toggle group, follow, split, resend, glow, back to top', subs: [
    ['button', 'Button'], ['iconbtn', 'Icon button'], ['busy', 'Busy state'], ['like', 'Like & bookmark'], ['bell', 'Notification bell'], ['pay', 'Pay button'], ['speeddial', 'Speed dial'], ['copy', 'Copy button'],
    ['qty', 'Add → quantity'], ['swipeconfirm', 'Swipe to confirm'], ['togglegroup', 'Toggle group'], ['follow', 'Follow button'], ['split', 'Split button'], ['resend', 'Resend countdown'], ['glow', 'Glow button'], ['backtotop', 'Back to top'],
  ] },
  { group: 'Components', id: 'forms', label: 'Forms', icon: 'type', blurb: 'Inputs, dropdown, combobox, multi-select, tags, sliders, rating, radio cards, form checks & send, email subscribe, code field, signature, files, inline edit, mentions, money & phone…', subs: [
    ['input', 'Text input'], ['textarea', 'Text area'], ['search', 'Search box'], ['dropdown', 'Dropdown'], ['multi', 'Multi-select'], ['combobox', 'Combobox'], ['tags', 'Tags input'], ['slider', 'Slider'], ['rangeslider', 'Range slider'], ['stepper', 'Number stepper'], ['rating', 'Rating'],
    ['color', 'Colour swatch'], ['switch', 'Switch'], ['checkbox', 'Checkbox'], ['radiocards', 'Radio cards'], ['validation', 'Validation'], ['form', 'Form: check & send'], ['subscribe', 'Email subscribe'], ['password', 'Password strength'], ['auth', 'Sign in / sign up'], ['otp', 'Code field'], ['signature', 'Signature pad'], ['upload', 'Photo upload'], ['filedrop', 'File drop zone'], ['inline', 'Inline edit'], ['mention', 'Mentions'], ['money', 'Money & phone'],
  ] },
  { group: 'Components', id: 'pickers', label: 'Pickers & tabs', icon: 'sliders', blurb: 'Segmented, pricing toggle, tabs, chips, dates, times, pagination, breadcrumbs, site navbar', subs: [
    ['seg', 'Segmented'], ['pricing', 'Pricing toggle'], ['tabs', 'Tabs'], ['chips', 'Chips & filters'], ['date', 'Date range'], ['time', 'Time picker'], ['pagination', 'Pagination'], ['breadcrumbs', 'Breadcrumbs'], ['navbar', 'Navbar'],
  ] },
  { group: 'Components', id: 'data', label: 'Data display', icon: 'table', blurb: 'Tags, avatars, cards, images, accordion, carousel, before / after, tree view, tables, data grid, virtual list, calendar, line chart, timeline, swipe rows, kanban, notifications, activity timeline, chat, countdown, compare plans, checklist, Gantt', subs: [
    ['tag', 'Tag'], ['badge', 'Badge'], ['avatar', 'Avatar'], ['card', 'Card'], ['image', 'Image'], ['accordion', 'Accordion'], ['carousel', 'Carousel'], ['compare', 'Before / after'], ['tree', 'Tree view'], ['kpi', 'KPI'], ['linechart', 'Line chart'], ['donut', 'Donut chart'], ['gauge', 'Gauge'], ['table', 'Table'], ['leaderboard', 'Leaderboard'], ['grid', 'Data grid'], ['virtuallist', 'Virtual list'], ['timeline', 'Booking timeline'], ['calendar', 'Calendar'], ['heatmap', 'Heatmap'], ['swipe', 'Swipe actions'], ['kanban', 'Kanban board'], ['notifications', 'Notification feed'], ['activity', 'Activity timeline'], ['chat', 'Chat'], ['countdown', 'Countdown'], ['plans', 'Compare plans'], ['checklist', 'Checklist'], ['gantt', 'Gantt chart'], ['empty', 'Empty state'],
  ] },
  { group: 'Components', id: 'progress', label: 'Progress', icon: 'clock', blurb: 'Meter, ring, steps, wizard, skeleton, spinner, typing indicator, alerts, status tracker, segmented progress, completeness, goal & budget bar, background task, upload queue, usage bar, time left', subs: [
    ['meter', 'Meter'], ['ring', 'Ring'], ['steps', 'Steps'], ['wizard', 'Wizard'], ['skeleton', 'Skeleton'], ['spinner', 'Spinner'], ['typing', 'Typing indicator'], ['alert', 'Alert & banner'],
    ['tracker', 'Status tracker'], ['segbar', 'Segmented progress'], ['completeness', 'Profile completeness'], ['goal', 'Goal & budget bar'], ['bgtask', 'Background task'], ['uploadq', 'Upload queue'], ['usage', 'Usage bar'], ['timeleft', 'Time left'],
  ] },
  { group: 'Components', id: 'market', label: 'Marketplace & ads', icon: 'store', blurb: 'Listing cards and feed, filters, saved search, compare tray, reviews, seller badge, share, report, photos, price summary, book bar, make an offer, booking request, booking email, inspection pins, ad slots, boost, ad booking, slot bid, ad stats', subs: [
    ['listing', 'Listing card'], ['feed', 'Listings with ads'], ['filters', 'Filter bar'], ['savedsearch', 'Saved search'], ['comparetray', 'Compare tray'], ['reviews', 'Review summary'], ['seller', 'Seller badge'], ['share', 'Share button'], ['report', 'Report listing'], ['photos', 'Photo order'],
    ['price', 'Price summary'], ['bookbar', 'Book bar'], ['offer', 'Make an offer'], ['request', 'Booking request'], ['email', 'Booking email'], ['inspect', 'Inspection pins'], ['adslot', 'Ad slot'], ['boost', 'Boost a listing'], ['adbook', 'Ad booking'], ['slotbid', 'Slot bid'], ['adstats', 'Ad stats'],
  ] },
  { group: 'Build', id: 'overlays', label: 'Overlays', icon: 'window', blurb: 'Things that pop up', subs: [
    ['tooltip', 'Tooltip'], ['popover', 'Popover & menu'], ['contextmenu', 'Context menu'], ['modal', 'Modal'], ['reader', 'Reader'], ['drawer', 'Drawer'], ['toast', 'Toast'], ['cookie', 'Cookie banner'], ['loadbar', 'Loading bar'], ['palette', 'Command palette'], ['tour', 'Product tour'], ['lightbox', 'Lightbox'], ['hovercard', 'Hover card'],
  ] },
  { group: 'Build', id: 'layout', label: 'Layout', icon: 'sidebar', blurb: 'Sidebar, navbar, app shell', subs: [
    ['sidebar', 'Sidebar'], ['rail', 'Rail & flyout'], ['topbar', 'Navbar / Topbar'], ['phead', 'Page header'], ['tabbar', 'Mobile tabbar'], ['shell', 'Full app shell'], ['fast', 'Faster pages'],
  ] },
];
