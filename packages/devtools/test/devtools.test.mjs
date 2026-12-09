/* npm run check:testing also runs this: @gecko-ui-kit/devtools' scan() and panel in jsdom. */
import { test, before } from 'node:test';
import assert from 'node:assert/strict';
import { JSDOM } from 'jsdom';

let D;
before(async () => {
  const { window } = new JSDOM('<!doctype html><html><body></body></html>', { pretendToBeVisual: true, url: 'http://localhost/' });
  for (const k of ['AbortController', 'AbortSignal', 'window', 'document', 'Node', 'Element', 'HTMLElement', 'Event', 'MutationObserver',
    'getComputedStyle', 'requestAnimationFrame', 'cancelAnimationFrame', 'CSSStyleSheet', 'NodeFilter']) {
    if (window[k] !== undefined) Object.defineProperty(globalThis, k, { value: window[k], configurable: true, writable: true });
  }
  globalThis.CSS = window.CSS ||= { escape: (s) => String(s).replace(/[^\w-]/g, (c) => `\\${c}`) };
  D = await import('@gecko-ui-kit/devtools');
});

test('contrast and colours', () => {
  assert.equal(Math.round(D.contrast([0, 0, 0], [255, 255, 255])), 21);
  assert.equal(D.contrast([119, 119, 119], [255, 255, 255]).toFixed(2), '4.48');
  assert.deepEqual(D.parseColor('rgba(10, 20, 30, 0.5)'), [10, 20, 30, 0.5]);
  assert.deepEqual(D.parseColor('rgb(10 20 30 / 50%)'), [10, 20, 30, 0.5]);
  assert.deepEqual(D.parseColor('color(srgb 1 0 0)'), [255, 0, 0, 1]);
  assert.equal(D.parseColor('oklch(0.5 0.1 20)'), null);
});

test('scan() finds pieces, components and accessibility problems', () => {
  document.body.innerHTML = `
    <div data-gk="carousel" data-gk-id="pics" data-gk-opts='{"rewind":true}' data-gk-ready></div>
    <div data-gk="rating" data-gk-when="visible"></div>
    <div data-gk="gauge" data-gk-opts='{bad'></div>
    <button class="gk-btn gk-btn--primary">Save</button>
    <button class="gk-btn"><svg aria-hidden="true"></svg></button>
    <button class="gk-switch" role="switch" aria-label="Alerts"></button>
    <img src="a.png"><img src="b.png" alt="">
    <label>Name <input class="gk-input"></label>
    <input class="gk-input" placeholder="Email">
    <a href="/x"><img src="c.png" alt="Home"></a>
    <div hidden><button></button></div>`;
  const r = D.scan(document, { contrast: false });
  assert.deepEqual(r.islands.map((p) => [p.name, p.id, p.state]), [['carousel', 'pics', 'built'], ['rating', '', 'waiting'], ['gauge', '', 'not built']]);
  assert.deepEqual(r.islands[0].options, { rewind: true });
  assert.match(r.islands[2].error, /not JSON/);
  assert.deepEqual(r.components.find((c) => c.name === 'btn'), { name: 'btn', count: 2 });
  assert.ok(!r.components.some((c) => c.name.includes('--')), 'modifiers are not components');
  const kinds = r.issues.map((x) => x.kind).sort();
  assert.deepEqual(kinds, ['alt', 'label', 'name'], JSON.stringify(r.issues.map((x) => x.message)));
  assert.match(r.issues.find((x) => x.kind === 'label').message, /placeholder is not one/);
});

test('text over a shape slid under it (the sidebar pill) is read against that shape', () => {
  document.body.innerHTML = `
    <nav style="position:relative;background:rgb(255,255,255)">
      <span id="pill" style="position:absolute;background:rgb(20,20,120)"></span>
      <a id="on" href="/a" style="color:rgb(255,255,255)">Home</a>
      <span id="after" style="position:absolute;background:rgb(0,0,0)"></span>
    </nav>`;
  const box = (l, t, w, h) => () => ({ left: l, top: t, width: w, height: h, right: l + w, bottom: t + h });
  document.getElementById('pill').getBoundingClientRect = box(0, 0, 200, 40);
  document.getElementById('on').getBoundingClientRect = box(10, 10, 60, 20);
  document.getElementById('after').getBoundingClientRect = box(0, 0, 200, 40);
  assert.deepEqual(D.scan(document).issues.filter((x) => x.kind === 'contrast'), [], 'white on the dark pill is fine');
  document.getElementById('pill').style.clipPath = 'inset(0px 0px 0px 100px round 14px)';   // cut down to another item
  assert.match(D.scan(document).issues.find((x) => x.kind === 'contrast')?.message || '', /1\.00:1/, 'the cut-away part does not count');
  document.getElementById('pill').style.clipPath = '';
  document.getElementById('pill').getBoundingClientRect = box(0, 100, 200, 40);   // the pill is somewhere else
  assert.match(D.scan(document).issues.find((x) => x.kind === 'contrast')?.message || '', /1\.00:1/, 'white on white is flagged');
});

test('the panel opens, lists and goes away', () => {
  document.body.innerHTML = '<div data-gk="carousel" data-gk-id="pics"></div><button></button>';
  const p = D.devtools();
  const root = document.querySelector('gecko-devtools').shadowRoot;
  assert.equal(root.querySelector('.fab b').textContent, '1');
  p.open();
  assert.match(root.querySelector('.body').textContent, /carousel/);
  root.querySelector('[data-tab="1"]').click();
  assert.match(root.querySelector('.body').textContent, /no name/);
  p.destroy();
  assert.equal(document.querySelector('gecko-devtools'), null);
});
