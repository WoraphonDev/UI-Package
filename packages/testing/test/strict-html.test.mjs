/* strictHtml(): plain strings in overlay HTML options show as text; html`` and raw() still go in as markup. */
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { JSDOM } from 'jsdom';

let C, O;
before(async () => {
  const { window } = new JSDOM('<!doctype html><html><body></body></html>', { pretendToBeVisual: true, url: 'http://localhost/' });
  for (const k of ['AbortController', 'AbortSignal', 'window', 'document', 'navigator', 'Node', 'Element', 'HTMLElement', 'SVGElement', 'Event', 'KeyboardEvent',
    'MouseEvent', 'CustomEvent', 'MutationObserver', 'getComputedStyle', 'requestAnimationFrame', 'cancelAnimationFrame', 'DocumentFragment']) {
    if (window[k] !== undefined && k !== 'navigator') Object.defineProperty(globalThis, k, { value: window[k], configurable: true, writable: true });
  }
  // like Vitest's jsdom environment: the rest of the page's globals too (innerWidth, scrollY, …)
  for (const k of Object.getOwnPropertyNames(window)) if (!(k in globalThis)) { try { globalThis[k] = window[k]; } catch {} }
  for (const k of ['addEventListener', 'removeEventListener', 'dispatchEvent']) globalThis[k] = window[k].bind(window);
  globalThis.CSS = window.CSS ||= { escape: (s) => String(s).replace(/[^\w-]/g, (c) => `\\${c}`) };
  (await import('@gecko-ui-kit/testing')).setupGecko();
  C = await import('@gecko-ui-kit/components');
  O = await import('@gecko-ui-kit/overlays');
});
after(() => C.strictHtml(false));

test('htmlIn: off by default, strings are HTML', () => {
  assert.equal(C.htmlIn('<b>x</b>'), '<b>x</b>');
  assert.equal(C.htmlIn(null), '');
});

test('with strictHtml(), user text in a modal and a toast shows as text', async () => {
  C.strictHtml();
  const evil = '<img src=x onerror="alert(1)">';
  const name = 'Somchai';
  O.modal({ title: evil, body: C.html`<p class="who">${name}</p>${evil}` });
  const m = document.querySelector('.gk-modal');
  assert.equal(m.querySelector('img'), null, 'no <img> made from user text');
  assert.equal(m.querySelector('h3').textContent, evil);
  assert.equal(m.querySelector('.who').textContent, name, 'html`` still makes markup');
  O.toast(evil);
  assert.equal(document.querySelector('.gk-toast img'), null);
  assert.match(document.querySelector('.gk-toast').textContent, /onerror/);
  O.closeAll();
});

test("with strictHtml(), Gecko's own markup still works (confirm buttons, menu items)", async () => {
  C.strictHtml();
  const answer = O.confirm({ title: 'Delete <b>it</b>?', ok: 'Delete' });
  const ok = document.querySelector('.gk-modal [data-ok]');
  assert.ok(ok, 'the confirm buttons are buttons');
  assert.equal(document.querySelector('.gk-modal h3').textContent, 'Delete <b>it</b>?');
  ok.click();
  assert.equal(await answer, true);
  const a = document.createElement('button'); document.body.append(a);
  O.menu(a, [{ label: 'Edit', run() {} }]);
  assert.ok(document.querySelector('.gk-menu__item'), 'menu items are drawn');
  O.closeAll();
});
