---
title: Safe HTML
description: Put user text into pages safely with html`` and esc(), and turn on strictHtml() so overlay options can never become markup.
sidebar:
  order: 6
---

Names, messages and reviews come from users. If someone types `<img src=x onerror=…>` as their name and it goes into
the page as HTML, it runs. Gecko gives you two ways to stop that.

## html`` and raw()

`html` escapes every value you put in it:

```js
import { html, raw } from '@gecko-ui-kit/components'
import { icon } from '@gecko-ui-kit/icons'

el.innerHTML = html`<p><b>${user.name}</b> ${raw(icon('star'))}</p>`
```

- `${value}` is escaped. `raw(markup)` and a nested `html` go in as they are.
- Never put user text in `raw()`.

## Text options and HTML options

- **Text options** are escaped by Gecko: labels, names, titles and texts of the pieces you build on an element
  (`listingCard`, `chat`, `notifications`, `kanban`…), and `tag()`, `tabs()`, `chips()`, `seg()`, `select()`.
- **HTML options** go in as they are: `btn(label)`, `card({ title, body })`, `kpi()`, `empty()`, and in overlays
  `toast(text)`, `popover(html)` and the `title`, `body`, `foot` of `modal()`, `drawer()` and `confirm()`. Pass user
  text to them through `esc()` or `html`.

## Strict mode: strictHtml()

It's easy to forget `esc()` once. Turn on strict mode at start, and overlay options can never turn into markup:

```js
import { strictHtml, html, raw } from '@gecko-ui-kit/components'
strictHtml()

toast(review.author)                                         // shows as text, whatever the user typed
modal({ title: user.name, body: html`<p>${review.text}</p>` })  // html`` still makes markup
```

With it on, a plain string given to `toast()`, `popover()`, a tour step, a hover card, or a modal's, drawer's or
confirm's `title`, `sub`, `body`, `foot`, `head` shows as text. Markup goes in only through `html` or `raw()`. Gecko's
own menus, dropdowns and dialogs keep working.

React and Vue already pass text as text: there, user content is React nodes or slots, never HTML strings.

<p>Read more: <a href="../../packages/components/#safe-html-html-and-raw">Safe HTML in the components package</a>.</p>
