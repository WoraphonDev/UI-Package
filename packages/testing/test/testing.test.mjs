/* npm run check:testing: @gecko-ui-kit/testing in jsdom, the way an app's Vitest / Jest tests use it. */
import { test, before, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { JSDOM } from 'jsdom';

let G;   // the package, imported once the fake browser is up
before(async () => {
  const { window } = new JSDOM('<!doctype html><html><body></body></html>', { pretendToBeVisual: true, url: 'http://localhost/' });
  // like Vitest's jsdom environment: the page's globals, with jsdom's own AbortController / AbortSignal (it only
  // accepts its own in addEventListener)
  for (const k of ['AbortController', 'AbortSignal', 'window', 'document', 'navigator', 'Node', 'Element', 'HTMLElement', 'SVGElement', 'Event', 'KeyboardEvent', 'MouseEvent',
    'PointerEvent', 'InputEvent', 'CustomEvent', 'MutationObserver', 'getComputedStyle', 'requestAnimationFrame', 'cancelAnimationFrame',
    'DocumentFragment', 'HTMLInputElement', 'HTMLSelectElement', 'HTMLButtonElement', 'CSS', 'DOMRect', 'localStorage', 'sessionStorage']) {
    if (window[k] !== undefined && !(k in globalThis && k === 'navigator')) Object.defineProperty(globalThis, k, { value: window[k], configurable: true, writable: true });
  }
  if (!window.CSS) globalThis.CSS = window.CSS = { escape: (s) => String(s).replace(/[^\w-]/g, (c) => `\\${c}`) };
  G = await import('@gecko-ui-kit/testing');
  G.setupGecko();
});
afterEach(() => G.cleanup());

test('a piece written as an island is built after settle()', async () => {
  const { el } = G.mount(`<div data-gk="rating" data-gk-id="stars" data-gk-opts='{"value":3}'></div>`);
  await G.settle();
  const box = el.querySelector('[data-gk-id="stars"]');
  assert.ok(box.hasAttribute('data-gk-ready'), 'the rating is built');
  assert.ok(box.querySelector('[aria-checked="true"], [aria-pressed="true"], [aria-valuenow]'), 'it shows a value');
});

test('plain controls are wired: a switch turns off with a click', async () => {
  const { sw } = await import('@gecko-ui-kit/components');
  const { el } = G.mount(sw(true, 'Alerts'));
  await G.settle();
  const b = el.querySelector('.gk-switch');
  b.click();
  assert.equal(b.getAttribute('aria-checked'), 'false');
});

test('a piece that waits to be seen is built at once (IntersectionObserver stand-in)', async () => {
  const { el } = G.mount(`<div data-gk="countdown" data-gk-when="visible" data-gk-opts='{"to":"2099-01-01"}'></div>`);
  await G.settle();
  assert.ok(el.firstElementChild.hasAttribute('data-gk-ready'));
});

test('a meter is at its value: no waiting for the animation', async () => {
  const { meter } = await import('@gecko-ui-kit/components');
  const { el } = G.mount(meter(0.6));
  await G.settle();
  // jsdom does not keep CSS transforms, so read the value GSAP set
  const { gsap } = await import('@gecko-ui-kit/motion');
  assert.equal(gsap.getProperty(el.querySelector('.gk-meter > i'), 'scaleX'), 0.6);
});

test('finishMotion() puts a long animation at its end', async () => {
  const { gsap } = await import('@gecko-ui-kit/motion');
  const box = document.createElement('div');
  document.body.append(box);
  gsap.to(box, { opacity: 0.25, duration: 30 });
  G.finishMotion();
  assert.equal(box.style.opacity, '0.25');
  box.remove();
});

test('cleanup() takes everything mount() put up away', async () => {
  G.mount('<p>one</p>');
  G.mount('<p>two</p>');
  G.cleanup();
  assert.equal(document.querySelectorAll('[data-gk-test]').length, 0);
});

test('a function option goes in with, by id', async () => {
  let changed = null;
  const { el } = G.mount(`<div data-gk="rating" data-gk-id="r"></div>`, { with: { r: { onChange: (v) => { changed = v; } } } });
  await G.settle();
  const row = el.querySelector('[data-gk-id="r"] [tabindex]');
  row.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
  await G.settle();
  assert.notEqual(changed, null, 'onChange ran');
});
