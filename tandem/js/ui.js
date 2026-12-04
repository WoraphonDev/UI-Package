/* ==========================================================================
   Tandem · ui.js — icons, small components, overlays
   ========================================================================== */
(function () {
  const { g, D, RM, $$ } = M;

  /* ---------------- icons (24×24, stroke) ---------------- */
  const P = {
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
    moto: '<circle cx="5.5" cy="17" r="3.5"/><circle cx="18.5" cy="17" r="3.5"/><path d="M5.5 17h6l3-5.5h-5M14.5 11.5 13 7.5h3M18.5 17 16 11.5"/>',
    coffeeBean: '<ellipse cx="12" cy="12" rx="6.5" ry="9" transform="rotate(30 12 12)"/><path d="M8.5 18c3-3 4-8 7-12"/>',
  };
  const kindIcon = { Laptop: 'laptop', Tablet: 'tablet', Phone: 'phone', 'Card reader': 'card', Keys: 'key', 'Knife roll': 'knife', Uniform: 'shirt', Motorbike: 'moto' };
  const icon = (n, cls = '') => `<svg class="ico ${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[n] ?? P.sparkle}</svg>`;

  /* ---------------- tiny builders ---------------- */
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const av = (p, size = '', online = false) => p ? `<span class="av av--${p.tone} ${size ? 'av--' + size : ''}" title="${esc(p.name)}">${esc(p.ini)}${online ? '<i class="av__on"></i>' : ''}</span>` : `<span class="av av--open ${size ? 'av--' + size : ''}">${icon('plus')}</span>`;
  const avs = (ids, max = 4) => `<span class="avs">${ids.slice(0, max).map((id) => av(DB.p(id), 'sm')).join('')}${ids.length > max ? `<span class="av av--sm av--more">+${ids.length - max}</span>` : ''}</span>`;
  const tag = (txt, tone = 'plain', dot = true) => `<span class="tag tag--${tone}">${dot ? '<i></i>' : ''}${esc(txt)}</span>`;
  const btn = (label, { cls = '', ic, attrs = '' } = {}) => `<button type="button" class="btn ${cls}" ${attrs}>${ic ? icon(ic) : ''}${label ? `<span>${label}</span>` : ''}</button>`;
  const cell = (p, sub) => `<span class="cell">${av(p)}<span class="cell__text"><b>${esc(p?.name ?? 'Open shift')}</b>${sub !== undefined ? `<small>${esc(sub)}</small>` : ''}</span></span>`;
  const chead = (title, sub, right = '') => `<div class="chead"><div class="chead__text"><h2>${title}</h2>${sub ? `<p>${sub}</p>` : ''}</div>${right ? `<div class="chead__right">${right}</div>` : ''}</div>`;
  const sitedot = (id) => `<i class="sitedot site--${DB.site(id)?.hue}"></i>`;
  const seg = (name, opts, value) => `<div class="seg" data-seg="${name}" role="group"><span class="seg__thumb"></span>${opts.map((o) => { const [id, label, ic] = Array.isArray(o) ? o : [o, o]; return `<button type="button" data-v="${esc(id)}" aria-pressed="${id === value}">${ic ? icon(ic) : ''}${esc(label)}</button>`; }).join('')}</div>`;
  const sw = (on, label = '', attrs = '') => `<button type="button" class="switch" role="switch" aria-checked="${!!on}" aria-label="${esc(label)}" ${attrs}><i></i></button>`;
  const chk = (on, label = '', attrs = '') => `<button type="button" class="check" role="checkbox" aria-checked="${!!on}" aria-label="${esc(label)}" ${attrs}>${icon('check')}</button>`;
  const meter = (f, tone = '') => `<span class="meter ${tone ? 'is-' + tone : ''}"><i data-f="${f}" style="transform:scaleX(0)"></i></span>`;
  const ring = (f, size = 56, stroke = 6, label = '') => { const r = (size - stroke) / 2, len = 2 * Math.PI * r; return `<span class="ring" style="width:${size}px;height:${size}px"><svg viewBox="0 0 ${size} ${size}"><circle cx="${size / 2}" cy="${size / 2}" r="${r}" stroke-width="${stroke}" class="ring__bg"/><circle cx="${size / 2}" cy="${size / 2}" r="${r}" stroke-width="${stroke}" class="ring__fg" data-len="${len}" data-f="${f}" stroke-dasharray="${len}" stroke-dashoffset="${len}"/></svg><b>${label}</b></span>`; };
  const steps = (labels, now, compact = false) => `<ol class="steps ${compact ? 'steps--compact' : ''}">${labels.map((l, i) => `<li class="${i < now ? 'is-done' : i === now ? 'is-now' : ''}"><span class="steps__dot">${i < now ? icon('check') : ''}</span>${i < labels.length - 1 ? '<span class="steps__bar"><i class="steps__fill" style="transform:scaleX(0)"></i></span>' : ''}<small>${esc(l)}</small></li>`).join('')}</ol>`;
  const empty = (ic, title, body) => `<div class="empty"><span class="empty__icon">${icon(ic)}</span><b>${title}</b><p>${body}</p></div>`;
  const kpi = (label, value, sub = '', cls = '') => `<div class="kpi ${cls}"><small>${label}</small><b>${value}</b>${sub ? `<span class="kpi__sub">${sub}</span>` : ''}</div>`;
  const num = (v, pre = '', suf = '', dec = 0) => `<span data-count="${v}" data-pre="${pre}" data-suf="${suf}" data-dec="${dec}">${pre}0${suf}</span>`;
  const baht = (v) => '฿' + Math.round(v).toLocaleString('en-US');
  const hm = (h) => { const hh = Math.floor(h), mm = Math.round((h - hh) * 60); return `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}`; };
  const hrs = (h) => `${Math.floor(h)}h ${String(Math.round((h % 1) * 60)).padStart(2, '0')}m`;

  /* behaviours for the components above — call after inserting HTML */
  const bindSeg = (root, onChange) => $$('.seg', root).forEach((s) => {
    if (s.__seg) return; s.__seg = true;
    const th = s.querySelector('.seg__thumb'); const cur = () => s.querySelector('[aria-pressed="true"]');
    M.indicator(th, cur(), { animate: false, radius: 99 }); M.trackIndicator(th, cur, { radius: 99 });
    s.addEventListener('click', (e) => {
      const b = e.target.closest('button[data-v]'); if (!b || b.getAttribute('aria-pressed') === 'true') return;
      s.querySelectorAll('button[data-v]').forEach((x) => x.setAttribute('aria-pressed', x === b));
      M.pop(b); M.indicator(th, b, { radius: 99 }); onChange?.(s.dataset.seg, b.dataset.v, b);
    });
  });
  const bindSwitches = (root, onChange) => $$('.switch', root).forEach((b) => {
    if (b.__sw) return; b.__sw = true; M.switchKnob(b, b.getAttribute('aria-checked') === 'true', false);
    b.addEventListener('click', () => { const on = b.getAttribute('aria-checked') !== 'true'; b.setAttribute('aria-checked', on); M.switchKnob(b, on); onChange?.(b, on); });
  });
  const bindChecks = (root, onChange) => $$('.check', root).forEach((b) => {
    if (b.__ck) return; b.__ck = true;
    b.addEventListener('click', (e) => { e.stopPropagation(); const on = b.getAttribute('aria-checked') !== 'true'; b.setAttribute('aria-checked', on); M.pop(b); onChange?.(b, on); });
  });
  const animateBits = (root) => {
    $$('.meter > i', root).forEach((i, k) => M.meter(i, +i.dataset.f, 0.15 + k * 0.03));
    $$('.ring__fg', root).forEach((c) => M.ring(c, +c.dataset.f));
    $$('.steps', root).forEach((s) => M.steps(s, $$('li.is-done', s).length, -1));
    M.countAll(root);
  };
  const bindAll = (root, h = {}) => { bindSeg(root, h.seg); bindSwitches(root, h.sw); bindChecks(root, h.chk); M.lift(root); M.magnetic(root); };

  /* ---------------- layers: scrim / popover / modal / drawer ---------------- */
  const layers = () => document.getElementById('layers');
  const stack = [];
  const trapFocus = (el) => { const f = el.querySelector('[data-autofocus], input, button, [href], select, textarea'); f?.focus({ preventScroll: true }); };
  const lockScroll = () => document.documentElement.classList.toggle('is-locked', stack.some((l) => l.lock));
  const mobile = () => innerWidth <= 760;

  function popover(anchor, html, { align = 'start', className = '', label = '', onMount } = {}) {
    closeAll('pop');
    const el = document.createElement('div');
    el.className = `pop ${className}`; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', label);
    el.innerHTML = typeof html === 'function' ? '' : html;
    layers().appendChild(el);
    const layer = { kind: 'pop', el, anchor, close: () => close() };
    if (typeof html === 'function') el.innerHTML = html(() => close());
    // place
    const a = anchor.getBoundingClientRect(), r = el.getBoundingClientRect();
    let left = align === 'end' ? a.right - r.width : align === 'center' ? a.left + a.width / 2 - r.width / 2 : a.left;
    left = Math.max(8, Math.min(left, innerWidth - r.width - 8));
    let top = a.bottom + 8, up = false;
    if (top + r.height > innerHeight - 8 && a.top - r.height - 8 > 10) { top = a.top - r.height - 8; up = true; }
    Object.assign(el.style, { left: left + 'px', top: top + 'px' });
    M.popIn(el, `${a.left + a.width / 2 - left}px ${up ? '100%' : '0%'}`);
    anchor.setAttribute('aria-expanded', 'true');
    const out = (e) => { if (!el.contains(e.target) && !anchor.contains(e.target)) close(); };
    setTimeout(() => document.addEventListener('pointerdown', out), 0);
    addEventListener('resize', close, { once: true });
    function close() {
      if (layer.closing) return; layer.closing = true;
      document.removeEventListener('pointerdown', out); anchor.setAttribute('aria-expanded', 'false');
      stack.splice(stack.indexOf(layer), 1);
      M.popOut(el, () => el.remove());
    }
    stack.push(layer); onMount?.(el, close); trapFocus(el);
    return layer;
  }

  function menu(anchor, items, opts = {}) {
    return popover(anchor, (close) => `<div class="menu">${items.map((it) => it.label && !it.run ? `<div class="menu__label">${it.label}</div>` : it === '-' ? '<hr>' : `<button type="button" class="menu__item" data-i="${items.indexOf(it)}">${icon(it.icon)}<span>${it.label}</span>${it.kbd ? `<kbd>${it.kbd}</kbd>` : ''}</button>`).join('')}</div>`,
      { ...opts, className: 'pop--menu ' + (opts.className || ''), onMount: (el, close) => {
        M.slide(el.querySelectorAll('.menu__item'), { x: -6, y: 0, stagger: 0.025, delay: 0.04 });
        el.addEventListener('click', (e) => { const b = e.target.closest('.menu__item'); if (!b) return; close(); setTimeout(() => items[+b.dataset.i].run?.(anchor), 120); });
      } });
  }

  function scrimLayer(kind, build) {
    const scrim = document.createElement('div'); scrim.className = 'scrim';
    const el = document.createElement('div');
    layers().append(scrim, el);
    const layer = { kind, el, scrim, lock: true };
    stack.push(layer); lockScroll();
    build(el, layer);
    scrim.addEventListener('click', () => layer.close());
    return layer;
  }

  function modal({ title, sub = '', body = '', foot = '', anchor, size = '', onMount } = {}) {
    return scrimLayer('modal', (el, layer) => {
      el.className = `modal ${size ? 'modal--' + size : ''}`; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', title);
      el.innerHTML = `<div class="modal__head"><div><h3>${title}</h3>${sub ? `<p>${sub}</p>` : ''}</div><button type="button" class="iconbtn" data-close aria-label="Close">${icon('close')}</button></div><div class="modal__body">${body}</div>${foot ? `<div class="modal__foot">${foot}</div>` : ''}`;
      g.fromTo(layer.scrim, { opacity: 0 }, { opacity: 1, duration: D(0.3) });
      if (mobile()) g.fromTo(el, { yPercent: 100 }, { yPercent: 0, duration: D(0.55), ease: 'expo.out', clearProps: 'transform' });
      else {
        const a = anchor?.getBoundingClientRect(), r = el.getBoundingClientRect();
        const ox = a && a.width ? a.left + a.width / 2 - r.left : r.width / 2, oy = a && a.width ? a.top + a.height / 2 - r.top : r.height / 2;
        g.fromTo(el, { scale: 0.86, opacity: 0, transformOrigin: `${ox}px ${oy}px` }, { scale: 1, opacity: 1, duration: D(0.5), ease: 'back.out(1.5)', clearProps: 'transform,opacity' });
      }
      layer.close = () => {
        if (layer.closing) return; layer.closing = true; stack.splice(stack.indexOf(layer), 1); lockScroll();
        const done = () => { el.remove(); layer.scrim.remove(); };
        if (RM()) return done();
        g.to(layer.scrim, { opacity: 0, duration: 0.22 });
        g.to(el, mobile() ? { yPercent: 100, duration: 0.3, ease: 'power3.in', onComplete: done } : { scale: 0.94, opacity: 0, duration: 0.2, ease: 'power2.in', onComplete: done });
      };
      el.addEventListener('click', (e) => { if (e.target.closest('[data-close]')) layer.close(); });
      bindAll(el); trapFocus(el.querySelector('.modal__body') || el);
      onMount?.(el, layer.close);
    });
  }

  function drawer({ title, sub = '', head = '', body = '', foot = '', onMount } = {}) {
    closeAll('drawer');
    return scrimLayer('drawer', (el, layer) => {
      el.className = 'drawer'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', title); el.tabIndex = -1;
      el.innerHTML = `<div class="drawer__head"><div class="drawer__title">${head}<div><h3>${title}</h3>${sub ? `<p>${sub}</p>` : ''}</div></div><button type="button" class="iconbtn" data-close aria-label="Close">${icon('close')}</button></div><div class="drawer__body">${body}</div>${foot ? `<div class="drawer__foot">${foot}</div>` : ''}`;
      g.fromTo(layer.scrim, { opacity: 0 }, { opacity: 1, duration: D(0.3) });
      g.fromTo(el, mobile() ? { yPercent: 100 } : { xPercent: 104 }, { xPercent: 0, yPercent: 0, duration: D(0.6), ease: 'expo.out', clearProps: 'transform' });
      if (!RM()) g.fromTo(el.querySelectorAll('.drawer__body > *'), { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.5, delay: 0.12, stagger: 0.04, ease: 'power3.out', clearProps: 'transform,opacity' });
      layer.close = () => {
        if (layer.closing) return; layer.closing = true; stack.splice(stack.indexOf(layer), 1); lockScroll();
        const done = () => { el.remove(); layer.scrim.remove(); };
        if (RM()) return done();
        g.to(layer.scrim, { opacity: 0, duration: 0.25 });
        g.to(el, { ...(mobile() ? { yPercent: 100 } : { xPercent: 104 }), duration: 0.32, ease: 'power3.in', onComplete: done });
      };
      el.addEventListener('click', (e) => { if (e.target.closest('[data-close]')) layer.close(); });
      bindAll(el); animateBits(el); el.focus({ preventScroll: true });
      onMount?.(el, layer.close);
    });
  }

  function closeAll(kind) { [...stack].reverse().forEach((l) => (!kind || l.kind === kind) && l.close()); }
  function closeTop() { const l = stack[stack.length - 1]; if (l) { l.close(); return true; } return false; }

  /* ---------------- toasts ---------------- */
  function toast(text, { undo, warn = false, ic } = {}) {
    let box = document.querySelector('.toasts'); if (!box) { box = document.createElement('div'); box.className = 'toasts'; document.body.appendChild(box); }
    const el = document.createElement('div'); el.className = `toast ${warn ? 'is-warn' : ''}`; el.setAttribute('role', 'status');
    el.innerHTML = `${icon(ic || (warn ? 'alert' : 'check'))}<span>${text}</span>${undo ? '<button type="button" class="toast__undo">Undo</button>' : ''}`;
    box.appendChild(el);
    g.fromTo(el, { y: 30, opacity: 0, scale: 0.94 }, { y: 0, opacity: 1, scale: 1, duration: D(0.5), ease: 'back.out(1.8)', clearProps: 'transform,opacity' });
    const close = () => { if (el.__c) return; el.__c = true; RM() ? el.remove() : g.to(el, { y: 16, opacity: 0, duration: 0.25, ease: 'power2.in', onComplete: () => el.remove() }); };
    el.querySelector('.toast__undo')?.addEventListener('click', () => { undo(); close(); toast('Undone', { ic: 'refresh' }); });
    setTimeout(close, 4200);
    return close;
  }

  /* ---------------- tooltip ([data-tip] inside .side / .top) ---------------- */
  function initTips() {
    const tip = document.createElement('div'); tip.className = 'tip'; tip.setAttribute('role', 'tooltip'); document.body.appendChild(tip);
    let cur = null;
    const show = (e) => {
      const t = e.target.closest?.('.side [data-tip], .top [data-tip]');
      if (!t || innerWidth <= 760 || t === cur) return; cur = t;
      const r = t.getBoundingClientRect(), side = !!t.closest('.side');
      tip.textContent = t.dataset.tip; tip.classList.toggle('is-side', side); tip.style.display = 'block';
      if (side) Object.assign(tip.style, { left: r.right + 12 + 'px', top: r.top + r.height / 2 + 'px', transform: 'translate(0,-50%)' });
      else Object.assign(tip.style, { left: r.left + r.width / 2 + 'px', top: r.bottom + 10 + 'px', transform: 'translate(-50%,0)' });
      g.fromTo(tip, { opacity: 0, x: side ? -4 : 0, y: side ? 0 : -4 }, { opacity: 1, x: 0, y: 0, duration: D(0.25), ease: 'power3.out', overwrite: true });
    };
    const hide = () => { cur = null; g.killTweensOf(tip); tip.style.display = 'none'; };
    document.addEventListener('pointerover', show); document.addEventListener('focusin', show);
    document.addEventListener('pointerout', (e) => { if (cur && !cur.contains(e.relatedTarget)) hide(); }); document.addEventListener('focusout', hide);
    document.addEventListener('pointerdown', hide);
  }

  /* ---------------- ⌘K palette ---------------- */
  function palette() {
    if (stack.some((l) => l.kind === 'palette')) return;
    const goto = [['today', 'Today', 'Your day at a glance'], ['rota', 'Rota', 'Day · Week · Time off · Timesheets'], ['people', 'People', 'Directory · Shops & teams · Onboarding'], ['hiring', 'Hiring', 'Pipeline · Openings · Interviews'], ['pay', 'Pay', 'Pay run · Pay bands · Benefits'], ['reviews', 'Reviews', 'Check-ins · Goals · Kudos'], ['kit', 'Kit', 'Issued · By shop · Requests'], ['tools', 'Tools', 'Apps · Who has what'], ['settings', 'Settings', 'Company · Roles · Notifications · Data'], ['help', 'Help', 'Answers and a person']];
    return scrimLayer('palette', (el, layer) => {
      el.className = 'palette'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'Search');
      el.innerHTML = `<div class="palette__in">${icon('search')}<input placeholder="Search people, shifts, pages…" aria-label="Search" data-autofocus><kbd>esc</kbd></div><div class="palette__list"><span class="palette__sel"></span></div><div class="palette__foot"><span><kbd>↑</kbd><kbd>↓</kbd> move</span><span><kbd>↵</kbd> open</span><span><kbd>esc</kbd> close</span></div>`;
      const input = el.querySelector('input'), list = el.querySelector('.palette__list'), sel = el.querySelector('.palette__sel');
      let idx = 0, rows = [];
      const draw = () => {
        const q = input.value.trim().toLowerCase();
        const ppl = DB.people.filter((p) => !q || (p.name + p.role + DB.site(p.site).name).toLowerCase().includes(q)).slice(0, q ? 8 : 4);
        const pages = goto.filter(([, l, s]) => !q || (l + s).toLowerCase().includes(q)).slice(0, q ? 10 : 4);
        list.innerHTML = '<span class="palette__sel"></span>' +
          (ppl.length ? `<div class="palette__group">People</div>` + ppl.map((p) => `<button type="button" class="palette__row" data-p="${p.id}">${av(p, 'sm')}<span class="cell__text"><b>${esc(p.name)}</b><small>${esc(p.role)} · ${DB.site(p.site).short}</small></span>${icon('arrowR')}</button>`).join('') : '') +
          (pages.length ? `<div class="palette__group">Go to</div>` + pages.map(([id, l, s]) => `<button type="button" class="palette__row" data-go="${id}"><span class="palette__ico">${icon(id)}</span><span class="cell__text"><b>${l}</b><small>${s}</small></span>${icon('arrowR')}</button>`).join('') : '') +
          (!ppl.length && !pages.length ? empty('search', 'Nothing found', 'Try a name, a role or a page.') : '');
        rows = $$('.palette__row', list); idx = 0; mark(false);
        M.slide(rows, { y: 6, stagger: 0.015 });
      };
      const mark = (anim = true) => { const s = list.querySelector('.palette__sel'); rows.forEach((r, i) => r.classList.toggle('is-on', i === idx)); M.indicator(s, rows[idx], { animate: anim, radius: 10 }); rows[idx]?.scrollIntoView({ block: 'nearest' }); };
      const open = (r) => { if (!r) return; layer.close(); if (r.dataset.go) location.hash = '#/' + r.dataset.go; else setTimeout(() => window.Shell.person(r.dataset.p), 200); };
      input.addEventListener('input', draw);
      input.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowDown') { e.preventDefault(); idx = Math.min(rows.length - 1, idx + 1); mark(); }
        else if (e.key === 'ArrowUp') { e.preventDefault(); idx = Math.max(0, idx - 1); mark(); }
        else if (e.key === 'Enter') open(rows[idx]);
      });
      list.addEventListener('pointermove', (e) => { const r = e.target.closest('.palette__row'); if (r && rows.indexOf(r) !== idx) { idx = rows.indexOf(r); mark(); } });
      list.addEventListener('click', (e) => open(e.target.closest('.palette__row')));
      g.fromTo(layer.scrim, { opacity: 0 }, { opacity: 1, duration: D(0.25) });
      g.fromTo(el, { y: -18, scale: 0.97, opacity: 0 }, { y: 0, scale: 1, opacity: 1, duration: D(0.45), ease: 'back.out(1.6)', clearProps: 'transform,opacity' });
      layer.close = () => {
        if (layer.closing) return; layer.closing = true; stack.splice(stack.indexOf(layer), 1); lockScroll();
        const done = () => { el.remove(); layer.scrim.remove(); };
        if (RM()) return done();
        g.to(el, { y: -10, scale: 0.97, opacity: 0, duration: 0.18, ease: 'power2.in', onComplete: done }); g.to(layer.scrim, { opacity: 0, duration: 0.18 });
      };
      draw(); input.focus();
    });
  }

  window.UI = { icon, kindIcon, esc, av, avs, tag, btn, cell, chead, sitedot, seg, sw, chk, meter, ring, steps, empty, kpi, num, baht, hm, hrs,
    bindSeg, bindSwitches, bindChecks, animateBits, bindAll, popover, menu, modal, drawer, toast, palette, initTips, closeAll, closeTop, stack };
})();
