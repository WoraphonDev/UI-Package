/* @gecko-ui-kit/icons — 24×24 stroke icons as inline SVG strings.
   icon('search') → '<svg …>' ; ICONS → every name ; register(name, pathData) to add your own.
   setIconMode('sprite') + iconSprite() once in the page: each icon points at one shared copy (smaller pages). */
export const PATHS = {
  logo: '<path d="M7 17c3-1 5-4 5-10 0 6 2 9 5 10"/><circle cx="12" cy="12" r="9.5"/>',
  today: '<rect x="3" y="3" width="7.5" height="7.5" rx="2"/><rect x="13.5" y="3" width="7.5" height="7.5" rx="2"/><rect x="3" y="13.5" width="7.5" height="7.5" rx="2"/><rect x="13.5" y="13.5" width="7.5" height="7.5" rx="2"/>',
  rota: '<rect x="3" y="4.5" width="18" height="16.5" rx="3"/><path d="M3 9.5h18M8 2.5v4M16 2.5v4M7.5 14h4M7.5 17.5h7"/>',
  people: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.6-3.6 3.2-5.5 6.5-5.5s5.9 1.9 6.5 5.5"/><path d="M16 4.8a3.3 3.3 0 0 1 0 6.4M18.2 14.8c1.8.7 3 2.4 3.3 5.2"/>',
  hiring: '<circle cx="10" cy="8" r="3.6"/><path d="M3 20c.7-3.6 3.4-5.6 7-5.6 1.6 0 3 .4 4.1 1.1M18.5 14v6M15.5 17h6"/>',
  pay: '<rect x="2.5" y="5.5" width="19" height="14" rx="3"/><path d="M2.5 10h19M6.5 15h3"/>',
  reviews: '<path d="m12 3 2.7 5.6 6.1.8-4.5 4.2 1.1 6.1L12 16.8l-5.4 2.9 1.1-6.1-4.5-4.2 6.1-.8z"/>',
  kit: '<rect x="4" y="4.5" width="16" height="11" rx="2"/><path d="M2 19.5h20"/>',
  tools: '<rect x="3" y="3" width="7.5" height="7.5" rx="2"/><rect x="3" y="13.5" width="7.5" height="7.5" rx="2"/><rect x="13.5" y="13.5" width="7.5" height="7.5" rx="2"/><path d="M17.2 3v7.5M13.5 6.7H21"/>',
  settings: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
  help: '<circle cx="12" cy="12" r="9.5"/><path d="M9.3 9.2a2.8 2.8 0 0 1 5.4 1c0 1.9-2.7 2.4-2.7 4M12 17.6h.01"/>',
  panel: '<rect x="3" y="3.5" width="18" height="17" rx="3"/><path d="M9 3.5v17M14 10l2 2-2 2"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="m20.5 20.5-4.5-4.5"/>',
  bell: '<path d="M6 9a6 6 0 1 1 12 0c0 6 2.5 7.5 2.5 7.5h-17S6 15 6 9M10 20.5a2.2 2.2 0 0 0 4 0"/>',
  moon: '<path d="M20.5 14.5A8.5 8.5 0 1 1 9.5 3.5a6.6 6.6 0 0 0 11 11z"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  plus: '<path d="M12 5v14M5 12h14"/>', check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>', close: '<path d="M6 6l12 12M18 6 6 18"/>',
  chevR: '<path d="m9.5 6 6 6-6 6"/>', chevL: '<path d="m14.5 6-6 6 6 6"/>', down: '<path d="m6 9.5 6 6 6-6"/>', arrowR: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  sort: '<path d="m8 9 4-4 4 4M8 15l4 4 4-4"/>', plane: '<path d="M21 15.5 13.5 11V5a1.5 1.5 0 0 0-3 0v6L3 15.5V17l7.5-2.3v4.1L8.5 20.5V22l3.5-1 3.5 1v-1.5l-2-1.7v-4.1L21 17z"/>',
  alert: '<path d="M10.3 3.9 2.4 17.6A2 2 0 0 0 4.1 20.5h15.8a2 2 0 0 0 1.7-2.9L13.7 3.9a2 2 0 0 0-3.4 0zM12 9.5v4M12 17h.01"/>',
  mail: '<rect x="2.5" y="4.5" width="19" height="15" rx="2.5"/><path d="m3 6.5 9 6.5 9-6.5"/>', user: '<circle cx="12" cy="8" r="4"/><path d="M4 20.5c.9-4 4-6 8-6s7.1 2 8 6"/>',
  coffee: '<path d="M4 9h13v5.5a5.5 5.5 0 0 1-5.5 5.5h-2A5.5 5.5 0 0 1 4 14.5zM17 10.5h1.5a2.5 2.5 0 0 1 0 5H17M8 2.5v3M12 2.5v3"/>',
  heart: '<path d="M20.4 5.6a5 5 0 0 0-7.1 0L12 6.9l-1.3-1.3a5 5 0 0 0-7.1 7.1L12 21l8.4-8.3a5 5 0 0 0 0-7.1z"/>',
  book: '<path d="M4 19.5V5a2.5 2.5 0 0 1 2.5-2.5H20v15H6.5A2.5 2.5 0 0 0 4 20a2.5 2.5 0 0 0 2.5 2H20"/>',
  bike: '<circle cx="5.5" cy="16.5" r="3.5"/><circle cx="18.5" cy="16.5" r="3.5"/><path d="M5.5 16.5 9 9h6l3.5 7.5M9 9 12 16.5h4M13.5 5.5H16"/>',
  piggy: '<path d="M19 9.5c.8.3 1.5 1 1.5 2v1.5H19l-1.5 3v3h-3v-2h-4v2h-3v-3A6 6 0 0 1 11 5h3a6 6 0 0 1 5 4.5zM15.5 10h.01M2.5 9.5a2 2 0 0 0 2.5 2"/>',
  card: '<rect x="2.5" y="5" width="19" height="14" rx="2.5"/><path d="M2.5 9.5h19M6 15h4"/>', chat: '<path d="M21 12a8.5 8.5 0 0 1-12.4 7.5L3 21l1.5-5.4A8.5 8.5 0 1 1 21 12z"/>',
  box: '<path d="M21 8 12 3 3 8v8l9 5 9-5zM3 8l9 5 9-5M12 13v8"/>', thermo: '<path d="M14 14.8V4.5a2 2 0 0 0-4 0v10.3a4 4 0 1 0 4 0zM12 9v6"/>',
  edit: '<path d="M4 20h4L19 9a2.8 2.8 0 0 0-4-4L4 16zM13.5 6.5l4 4"/>', eye: '<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
  send: '<path d="m21.5 2.5-19 7.5 7.5 3 3 7.5zM21.5 2.5 10 13"/>', play: '<path d="M7 4.5v15l12-7.5z"/>', pause: '<path d="M8 4.5v15M16 4.5v15"/>',
  list: '<path d="M8 6h13M8 12h13M8 18h13M3.5 6h.01M3.5 12h.01M3.5 18h.01"/>', cards: '<rect x="3" y="3" width="7.5" height="7.5" rx="2"/><rect x="13.5" y="3" width="7.5" height="7.5" rx="2"/><rect x="3" y="13.5" width="7.5" height="7.5" rx="2"/><rect x="13.5" y="13.5" width="7.5" height="7.5" rx="2"/>',
  table: '<rect x="3" y="4" width="18" height="16" rx="2.5"/><path d="M3 10h18M3 15h18M9 4v16"/>', clock: '<circle cx="12" cy="12" r="9.5"/><path d="M12 6.5V12l3.5 2"/>',
  phone: '<path d="M21.5 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 1.6 4.2 2 2 0 0 1 3.6 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L7.6 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2z"/>',
  pin: '<path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 0 1 16 0z"/><circle cx="12" cy="10" r="3"/>', trash: '<path d="M3.5 6h17M8.5 6V4h7v2M6 6l1 14.5h10L18 6"/>',
  download: '<path d="M12 3.5v12M7 10.5l5 5 5-5M4 20.5h16"/>', printer: '<path d="M6.5 9V2.5h11V9M6.5 17.5H4.5a2 2 0 0 1-2-2V11a2 2 0 0 1 2-2h15a2 2 0 0 1 2 2v4.5a2 2 0 0 1-2 2h-2"/><rect x="6.5" y="14" width="11" height="7.5" rx="1"/>',
  refresh: '<path d="M21 4v6h-6M3 20v-6h6"/><path d="M20 10a8.5 8.5 0 0 0-15-3.5L3 9M4 14a8.5 8.5 0 0 0 15 3.5L21 15"/>', key: '<circle cx="7.5" cy="15.5" r="4.5"/><path d="m10.7 12.3 9.8-9.8M17 6l3 3M14.5 8.5l2.5 2.5"/>',
  wrench: '<path d="M14.7 6.3a4 4 0 0 0 5 5L22 9a6 6 0 0 1-8.6 6.3L6.6 22.1a2.1 2.1 0 0 1-3-3l6.9-6.8A6 6 0 0 1 16.9 2z"/>',
  clap: '<path d="M8 13 4.5 9.5a1.6 1.6 0 0 1 2.3-2.3L10.5 11M7 6.6 6.2 5.8A1.6 1.6 0 0 1 8.5 3.5l5 5M11 5.2a1.6 1.6 0 0 1 2.3-2.3l5.2 5.2c2.8 2.8 2.8 7.4 0 10.2s-7.4 2.8-10.2 0l-4-4a1.6 1.6 0 0 1 2.3-2.3l2.6 2.6"/>',
  flag: '<path d="M4.5 21.5V4M4.5 4.5c4-2.5 7 2.5 15 0V14c-8 2.5-11-2.5-15 0"/>', store: '<path d="M3.5 9.5 5 3.5h14l1.5 6M3.5 9.5v11h17v-11M3.5 9.5a3 3 0 0 0 5.7 1.2 3 3 0 0 0 5.6 0 3 3 0 0 0 5.7-1.2M9.5 20.5v-5h5v5"/>',
  cake: '<path d="M4 21.5v-9h16v9M2.5 21.5h19M4 16c2 1.5 4 1.5 6 0s4-1.5 6 0 4 1.5 4 0M12 12.5v-4M12 5.5c.8-.8.8-2 0-3-.8 1-.8 2.2 0 3z"/>',
  tag: '<path d="M20.6 13.4 13.4 20.6a2 2 0 0 1-2.8 0L2.5 12.5V2.5h10l8.1 8.1a2 2 0 0 1 0 2.8zM7.5 7.5h.01"/>', menu: '<path d="M3.5 6h17M3.5 12h17M3.5 18h17"/>',
  filter: '<path d="M3 4.5h18l-7 8.3V19l-4 2v-8.2z"/>', grip: '<circle cx="9" cy="6" r="1"/><circle cx="15" cy="6" r="1"/><circle cx="9" cy="12" r="1"/><circle cx="15" cy="12" r="1"/><circle cx="9" cy="18" r="1"/><circle cx="15" cy="18" r="1"/>',
  wallet: '<path d="M19 7.5V5a1.5 1.5 0 0 0-1.5-1.5H5A2.5 2.5 0 0 0 2.5 6v12A2.5 2.5 0 0 0 5 20.5h14.5A1.5 1.5 0 0 0 21 19v-3M21 10.5h-4.5a2.3 2.3 0 0 0 0 4.5H21z"/>',
  sparkle: '<path d="M12 3c.6 4.6 2.4 6.4 7 7-4.6.6-6.4 2.4-7 7-.6-4.6-2.4-6.4-7-7 4.6-.6 6.4-2.4 7-7z"/>', laptop: '<rect x="4" y="4.5" width="16" height="11" rx="2"/><path d="M2 19.5h20"/>',
  tablet: '<rect x="4.5" y="2.5" width="15" height="19" rx="2.5"/><path d="M11 18.5h2"/>', knife: '<path d="M3 21 14.5 9.5 18 13 7 21zM14.5 9.5 19 5a2.1 2.1 0 0 1 3 3l-4 5"/>', shirt: '<path d="m8 3 4 2 4-2 5 3-2 4.5-2.5-1V21h-9V8.5l-2.5 1L3 6z"/>',
  moto: '<circle cx="5.5" cy="17.5" r="3"/><circle cx="18.5" cy="17.5" r="3"/><path d="M2.5 15c0-2.8 2.2-4.5 5-4.5h3.5l1.5 4.5h4.5M16.5 7.5l2 10M14.5 6.5h4M5.5 10.5V8.5h4"/>',
  qr: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><path d="M14 14h3v3h-3zM20.5 14v.01M20.5 20.5v.01M17 20.5v.01M14 20.5v.01M20.5 17.2v.01"/>',
  scan: '<path d="M3 8V5.5A2.5 2.5 0 0 1 5.5 3H8M16 3h2.5A2.5 2.5 0 0 1 21 5.5V8M21 16v2.5a2.5 2.5 0 0 1-2.5 2.5H16M8 21H5.5A2.5 2.5 0 0 1 3 18.5V16M3 12h18"/>',
  coffeeBean: '<ellipse cx="12" cy="12" rx="6.5" ry="9" transform="rotate(30 12 12)"/><path d="M8.5 18c3-3 4-8 7-12"/>',
  home: '<path d="M3.5 10.5 12 3.5l8.5 7V20a1 1 0 0 1-1 1h-5v-6h-5v6h-5a1 1 0 0 1-1-1z"/>',
  calendar: '<rect x="3" y="4.5" width="18" height="16.5" rx="3"/><path d="M3 9.5h18M8 2.5v4M16 2.5v4"/>',
  layers: '<path d="m12 3 9 5-9 5-9-5zM3 13l9 5 9-5"/>',
  zap: '<path d="M13 2.5 4 14h7l-1 7.5L19 10h-7z"/>',
  lock: '<rect x="4" y="10.5" width="16" height="10.5" rx="2.5"/><path d="M8 10.5V7a4 4 0 0 1 8 0v3.5"/>',
  globe: '<circle cx="12" cy="12" r="9.5"/><path d="M2.5 12h19M12 2.5c2.6 2.6 3.8 6 3.8 9.5S14.6 18.9 12 21.5C9.4 18.9 8.2 15.5 8.2 12S9.4 5.1 12 2.5z"/>',
  code: '<path d="m8.5 7-5 5 5 5M15.5 7l5 5-5 5"/>',
  copy: '<rect x="8.5" y="8.5" width="12.5" height="12.5" rx="2.5"/><path d="M15.5 8.5V5.5a2.5 2.5 0 0 0-2.5-2.5H5.5A2.5 2.5 0 0 0 3 5.5V13a2.5 2.5 0 0 0 2.5 2.5h3"/>',
  external: '<path d="M14 3.5h6.5V10M20.5 3.5 11 13M18 14v5a1.5 1.5 0 0 1-1.5 1.5h-11A1.5 1.5 0 0 1 4 19V7.5A1.5 1.5 0 0 1 5.5 6h5"/>',
  sliders: '<path d="M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12M20 18h0"/><circle cx="16" cy="6" r="2"/><circle cx="10" cy="12" r="2"/><circle cx="18" cy="18" r="2"/>',
  move: '<path d="M12 2.5v19M2.5 12h19M9 5.5l3-3 3 3M9 18.5l3 3 3-3M5.5 9l-3 3 3 3M18.5 9l3 3-3 3"/>',
  type: '<path d="M4.5 7V4.5h15V7M12 4.5v15M9 19.5h6"/>',
  droplet: '<path d="M12 2.5s7 7.2 7 12a7 7 0 0 1-14 0c0-4.8 7-12 7-12z"/>',
  star: '<path d="m12 3 2.7 5.6 6.1.8-4.5 4.2 1.1 6.1L12 16.8l-5.4 2.9 1.1-6.1-4.5-4.2 6.1-.8z"/>',
  image: '<rect x="3" y="3.5" width="18" height="17" rx="3"/><circle cx="9" cy="9.5" r="2"/><path d="m21 16-5-5-9 9.5"/>',
  cursor: '<path d="M4.5 3.5 19 10l-6 2-2 6z"/>',
  bolt: '<path d="M13 2.5 4 14h7l-1 7.5L19 10h-7z"/>',
  minus: '<path d="M5 12h14"/>',
  dots: '<circle cx="5.5" cy="12" r="1.2"/><circle cx="12" cy="12" r="1.2"/><circle cx="18.5" cy="12" r="1.2"/>',
  info: '<circle cx="12" cy="12" r="9.5"/><path d="M12 11v6M12 7.5h.01"/>',
  window: '<rect x="2.5" y="4" width="19" height="16" rx="3"/><path d="M2.5 8.5h19M6 6.3h.01M8.5 6.3h.01"/>',
  sidebar: '<rect x="3" y="3.5" width="18" height="17" rx="3"/><path d="M9 3.5v17"/>',
  mobile: '<rect x="6.5" y="2.5" width="11" height="19" rx="2.5"/><path d="M11 18.5h2"/>',
  desktop: '<rect x="2.5" y="3.5" width="19" height="13" rx="2.5"/><path d="M8 20.5h8M12 16.5v4"/>',
  folder: '<path d="M3 7.5A2.5 2.5 0 0 1 5.5 5H9l2 2.5h7.5A2.5 2.5 0 0 1 21 10v7.5a2.5 2.5 0 0 1-2.5 2.5h-13A2.5 2.5 0 0 1 3 17.5z"/>',
  folderOpen: '<path d="M3 17V7.5A2.5 2.5 0 0 1 5.5 5H9l2 2.5h6a2.5 2.5 0 0 1 2.5 2.5v.8"/><path d="M3 17.3 5.5 12a2 2 0 0 1 1.8-1.2H21a.8.8 0 0 1 .7 1.1l-2.6 6.6a2.3 2.3 0 0 1-2.1 1.5H5.3A2.3 2.3 0 0 1 3 17.3z"/>',
  file: '<path d="M14 3H7a2.5 2.5 0 0 0-2.5 2.5v13A2.5 2.5 0 0 0 7 21h10a2.5 2.5 0 0 0 2.5-2.5V8.5z"/><path d="M14 3v5.5h5.5M8.5 13h7M8.5 16.5h4.5"/>',
  upload: '<path d="M12 15.5v-12M7 8.5l5-5 5 5M4 15.5v2.5a2.5 2.5 0 0 0 2.5 2.5h11a2.5 2.5 0 0 0 2.5-2.5v-2.5"/>',
};
/** Every icon name, for pickers and docs. */
export const ICONS = Object.keys(PATHS);

/** Add or replace an icon: register('rocket', '<path d="…"/>') */
export const register = (name, paths) => { PATHS[name] = paths; if (!ICONS.includes(name)) ICONS.push(name); };

/* Sprite mode: a page with many icons repeats the same paths again and again. With setIconMode('sprite') every
   icon() is a short <svg><use href="#gk-i-name"/></svg> that points at one copy of each icon, which iconSprite()
   writes once near the top of <body>. The page must contain that sprite, or the icons are empty.
   With { url: '/icons.svg' } the icons point at a sprite file instead (save iconSprite() as that file, same site):
   the browser downloads it once and keeps it for every page. */
/* An inline style, or under a strict Content-Security-Policy (strictCsp() from @gecko-ui-kit/motion, which sets
   globalThis.__gkStrictCsp) data-gk-css, which motion's watcher applies through el.style. */
const inline = (css) => (globalThis.__gkStrictCsp ? ` data-gk-css="${css}"` : ` style="${css}"`);
let MODE = 'inline';
let URL_ = '';
/** 'inline' (default: each icon carries its own paths) or 'sprite' (each icon points at iconSprite()).
    { url }: in sprite mode, point at a sprite file ('/icons.svg') instead of a sprite inside the page. */
export const setIconMode = (mode, { url = '' } = {}) => { MODE = mode === 'sprite' ? 'sprite' : 'inline'; URL_ = MODE === 'sprite' ? String(url) : ''; };
export const getIconMode = () => MODE;
/** The id of an icon's <symbol> in the sprite ('gk-i-search'); unknown names point at 'sparkle'. */
export const iconId = (name) => 'gk-i-' + String(PATHS[name] != null ? name : 'sparkle').replace(/[^\w-]/g, '_');

/** One hidden <svg> holding each icon once, as a <symbol>. Put it once in the page (top of <body>).
    names: only these icons (smaller), or leave out for every icon, including the ones added with register(). */
export const iconSprite = (names) => {
  const list = [...new Set([...(names && names.length ? names : ICONS), 'sparkle'])].filter((n) => PATHS[n] != null);
  return `<svg xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false"${inline('position:absolute;width:0;height:0;overflow:hidden')}>`
    + list.map((n) => `<symbol id="${iconId(n)}" viewBox="0 0 24 24">${PATHS[n]}</symbol>`).join('') + '</svg>';
};

/** Inline SVG string. Unknown names fall back to 'sparkle'. In sprite mode: a <use> pointing at iconSprite(). */
export const icon = (name, cls = '', { size, stroke = 1.7 } = {}) =>
  `<svg class="gk-ico ${cls}" viewBox="0 0 24 24"${size ? ` width="${size}" height="${size}"${inline(`width:${size}px;height:${size}px`)}` : ''} fill="none" stroke="currentColor" stroke-width="${stroke}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${MODE === 'sprite' ? `<use href="${URL_.replace(/"/g, '&quot;')}#${iconId(name)}"/>` : PATHS[name] ?? PATHS.sparkle}</svg>`;

export default icon;
