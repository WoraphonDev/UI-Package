/* ==========================================================================
   Tandem · pages/help.js — answers + ask a person
   ========================================================================== */
(function () {
  const { g, RM, D } = M;
  const { icon, esc, btn, chead, empty } = UI;
  const Pages = (window.Pages = window.Pages || {});
  const field = (label, input) => `<label class="field"><span>${label}</span>${input}</label>`;

  const faqHTML = () => DB.faqs.map(([area, q, a], i) => `<div class="faq ${i === 0 ? 'is-open' : ''}" data-i="${i}">
      <button type="button" class="faq__q" aria-expanded="${i === 0}" aria-controls="faq-a-${i}"><span class="tag tag--accent">${area}</span><b>${esc(q)}</b>${icon('down', 'faq__chev')}</button>
      <div class="faq__a" id="faq-a-${i}" ${i === 0 ? '' : 'hidden'}><p>${esc(a)}</p></div></div>`).join('');

  const body = () => `<div class="cols help">
    <section class="card help__answers" aria-label="Answers">${chead('Answers', `<span data-faqn>${DB.faqs.length} of ${DB.faqs.length}</span>`)}
      <div class="searchbox help__search">${icon('search')}<input class="input" type="search" placeholder="Search the answers" aria-label="Search the answers" data-faqq></div>
      <div class="faqs">${faqHTML()}</div>
      <div class="faq-empty" hidden>${empty('search', 'No answer for that yet', 'Ask a person — it’s faster than you think.')}</div>
    </section>
    <section class="card help__ask" aria-label="Ask a person">
      ${chead('Ask a person', 'Tandem support · Mon–Sat 08:00–20:00', '<span class="online"><i class="online__dot live"></i>Online</span>')}
      <div class="help__agent"><span class="av av--violet">KS</span><div class="cell__text"><b>Kanokwan from support</b><small>Usually replies in under an hour</small></div></div>
      ${field('Topic', `<select class="input" data-topic>${['Rota', 'Time off', 'Pay', 'Hiring', 'Kit', 'Something else'].map((t) => `<option>${t}</option>`).join('')}</select>`)}
      ${field('Subject', '<input class="input" placeholder="e.g. Overtime not showing on a payslip" data-subj>')}
      ${field('Message', '<textarea class="input" rows="5" placeholder="What happened, and what you expected." data-msg></textarea>')}
      <div class="set-foot">${btn('Send', { cls: 'btn--primary magnetic', ic: 'send', attrs: 'data-send' })}</div>
    </section></div>`;

  function toggle(item, open) {
    const a = item.querySelector('.faq__a'), q = item.querySelector('.faq__q'), chev = item.querySelector('.faq__chev');
    item.classList.toggle('is-open', open); q.setAttribute('aria-expanded', open);
    g.to(chev, { rotation: open ? 180 : 0, duration: D(0.35), ease: 'power3.out' });
    if (open) {
      a.hidden = false;
      if (!RM()) g.fromTo(a, { height: 0 }, { height: 'auto', duration: 0.3, ease: 'power3.out', clearProps: 'height' });
      M.reveal(a, -4);
    } else if (RM()) a.hidden = true;
    else { g.killTweensOf(a); g.to(a, { height: 0, opacity: 0, duration: 0.22, ease: 'power2.in', onComplete: () => { a.hidden = true; g.set(a, { clearProps: 'height,opacity' }); } }); }
  }

  function mount(b) {
    const root = b.firstElementChild; const faqs = root.querySelector('.faqs');
    faqs.querySelectorAll('.faq__chev').forEach((c, i) => g.set(c, { rotation: i === 0 ? 180 : 0 }));
    M.slide(faqs.children, { y: 10, stagger: 0.04, delay: 0.15 });
    M.slide(root.querySelectorAll('.help__ask .field, .help__agent'), { y: 10, stagger: 0.05, delay: 0.25 });
    faqs.addEventListener('click', (e) => {
      const q = e.target.closest('.faq__q'); if (!q) return;
      const item = q.closest('.faq'); const open = !item.classList.contains('is-open');
      faqs.querySelectorAll('.faq.is-open').forEach((o) => o !== item && toggle(o, false));
      toggle(item, open);
    });
    const input = root.querySelector('[data-faqq]'), n = root.querySelector('[data-faqn]'), none = root.querySelector('.faq-empty');
    input.addEventListener('input', () => {
      const ql = input.value.trim().toLowerCase(); const shown = [];
      faqs.querySelectorAll('.faq').forEach((f) => {
        const [area, q, a] = DB.faqs[+f.dataset.i];
        const hit = !ql || (area + ' ' + q + ' ' + a).toLowerCase().includes(ql);
        if (hit && f.hidden) shown.push(f);
        f.hidden = !hit;
      });
      const count = faqs.querySelectorAll('.faq:not([hidden])').length;
      n.textContent = `${count} of ${DB.faqs.length}`; M.flash(n);
      none.hidden = count > 0; if (!count) M.rise(none.children, { y: 12 });
      M.slide(shown, { y: 8, stagger: 0.03 });
    });
    root.querySelector('[data-send]').addEventListener('click', (e) => {
      const subj = root.querySelector('[data-subj]'), msg = root.querySelector('[data-msg]');
      const bad = [subj, msg].filter((x) => !x.value.trim());
      if (bad.length) { bad.forEach((x) => M.shake(x.closest('.field'))); bad[0].focus(); return; }
      M.pop(e.currentTarget);
      UI.toast(`Sent to support · ${esc(root.querySelector('[data-topic]').value)} — we’ll reply in Huddle`, { ic: 'send' });
      subj.value = ''; msg.value = '';
    });
  }

  Pages.help = {
    head: () => ({ title: 'Help', sub: 'Answers to the usual questions, and a person if you need one.' }),
    body,
    mount,
  };
})();
