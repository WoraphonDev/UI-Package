/* Safe HTML from user data. Write markup with the `html` tag: every ${value} is escaped (so a name like
   "<img onerror=…>" shows as text), unless you wrap it in raw() because you made that HTML yourself.

     html and raw come from @gecko-ui-kit/components:
     el.innerHTML = html`<p class="name">${user.name}</p>${raw(icon('star'))}`
     html`<ul>${items.map((t) => html`<li>${t}</li>`)}</ul>`   // arrays join, nested html`` stays HTML

   Runs anywhere (no window or document). The result is a SafeHtml object; String(result) or `${result}` gives the
   HTML text, so it goes straight into innerHTML or any option that takes HTML. */
import { esc } from './core.js';

class SafeHtml {
  constructor(s) { this.html = s; }
  toString() { return this.html; }
}

/** Marks a string as HTML you trust (your own markup, an icon); it goes in as it is. Never wrap user text in raw(). */
export const raw = (s) => (s instanceof SafeHtml ? s : new SafeHtml(String(s ?? '')));

const part = (v) => (v == null || v === false ? '' : v instanceof SafeHtml ? v.html : Array.isArray(v) ? v.map(part).join('') : esc(v));

/** Tagged template: escapes every ${value} except raw() and other html`` results. Arrays join without commas. */
export const html = (strings, ...values) => {
  let out = strings[0];
  for (let i = 0; i < values.length; i++) out += part(values[i]) + strings[i + 1];
  return new SafeHtml(out);
};

/** True for a value made by html`` or raw(). */
export const isSafeHtml = (v) => v instanceof SafeHtml;

/**
 * strictHtml(on = true): from now on, a plain string given to an option that takes HTML (a modal's title and body, a
 * toast, a popover, a tour step, a hover card) shows as text, never as markup. Markup goes in only through html``
 * or raw(). Turn it on once at start in an app that shows what users typed. Off by default (plain strings are HTML).
 */
export const strictHtml = (on = true) => { globalThis.__gkStrictHtml = !!on; };
/** True while strictHtml() is on. */
export const isStrictHtml = () => !!globalThis.__gkStrictHtml;
/** A value for an option that takes HTML → the HTML to put in: html`` / raw() as they are, a plain string escaped
    while strictHtml() is on (as it is otherwise), nothing for null / false. */
export const htmlIn = (v) => (v == null || v === false ? '' : v instanceof SafeHtml ? v.html
  : typeof v === 'string' && isStrictHtml() ? esc(v) : String(v));
