/* The "Gecko" app in Astro's dev toolbar (astro dev only): the panel of @gecko-ui-kit/devtools, drawn in the
   toolbar's own canvas. The integration adds it when @gecko-ui-kit/devtools is installed. */
import { defineToolbarApp } from 'astro/toolbar';
import { panel } from '@gecko-ui-kit/devtools';

export default defineToolbarApp({
  init(canvas, app) {
    const box = document.createElement('div');
    box.style.setProperty('position', 'fixed');
    box.style.setProperty('left', '50%');
    box.style.setProperty('bottom', '72px');
    box.style.setProperty('transform', 'translateX(-50%)');
    box.style.setProperty('width', 'min(460px, calc(100vw - 24px))');
    box.style.setProperty('z-index', '2147483646');
    box.hidden = true;
    canvas.append(box);
    let p = null;
    app.onToggled(({ state }) => {
      box.hidden = !state;
      if (!state) return;
      p ||= panel(box.attachShadow({ mode: 'open' }), { inline: true });
      p.refresh();
    });
    document.addEventListener('astro:page-load', () => p?.refresh());
  },
});
