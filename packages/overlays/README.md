# @tandem/overlays

```js
import '@tandem/overlays/style.css'
import { toast, modal, drawer, menu, popover, confirm, palette, initTips, bindEscape } from '@tandem/overlays'

initTips(); bindEscape()
toast('Saved', { undo: () => restore() })
modal({ title: 'Invite people', body: '…', foot: '…', anchor: button })   // zooms out of the button
drawer({ title: 'Pim Wong', body: '…' })                                  // slides in, bottom sheet on mobile
if (await confirm({ title: 'Delete?', danger: true, ok: 'Delete' })) remove()
menu(button, [{ label: 'Actions' }, { icon: 'edit', label: 'Rename', run: rename }, '-', { icon: 'trash', label: 'Delete', danger: true, run: del }])
palette({ search: (q) => [{ label: 'Pages', items: [{ title: 'Home', icon: 'home', run: () => go('#/') }] }] })
```

## Lightbox
Images full screen that grow out of their thumbnails and shrink back into them.
```js
import { lightbox, lightboxAll } from '@tandem/overlays'

lightboxAll(document.querySelector('#gallery'))   // <a href="big.jpg" data-lightbox="trip" data-caption="…"><img src="small.jpg"></a>
lightbox([{ src: 'big.jpg', caption: 'Front', from: thumbImg }, 'second.jpg'], { start: 0, onChange: (i) => … })
```
Swipe or ← →, double-tap or pinch to zoom, drag down or Esc to close. `words` for other languages.

## Context menu
A right-click menu (also a long-press on touch screens and Shift+F10 / the Menu key) that grows out of the
point you clicked. Rows can have icons, shortcut hints, ticks, a red “danger” look and submenus; the menu stays
inside the screen and submenus flip near the edges. Full ARIA menu keyboard; Esc closes the top submenu first.
```js
import { contextMenu } from '@tandem/overlays'

const menu = contextMenu('#files', (event, row) => [
  { label: 'Rename', icon: 'edit', kbd: 'F2', run: (row) => rename(row) },
  { label: 'Move to', icon: 'folder', items: folders.map((f) => ({ label: f.name, run: (row) => move(row, f) })) },
  { label: 'Star', checked: isStarred(row), run: (row, item) => star(row, item.checked) },
  { sep: true },
  { label: 'Delete', icon: 'trash', danger: true, run: (row) => remove(row) },
], { selector: '.file', longPress: 500, words: { label: 'File actions' } })
// menu.open(x, y, el) · menu.close() · menu.setItems(items) · menu.destroy()
```
Shift + right-click still shows the browser's own menu (`nativeOnShift: false` to change that).

## Dropdown
Write a normal `<select>`. Once `@tandem/overlays` is imported, `bindAll(root)` from `@tandem/components`
turns every `<select>` inside `root` into an animated dropdown. You can also upgrade by hand:

```js
import { dropdown, dropdowns } from '@tandem/overlays'
dropdowns(form)                              // every <select> in form (add data-native to skip one)
const dd = dropdown(select, { size: 'sm' })  // → { button, open, close, sync }
```
The real `<select>` stays (hidden) and keeps the value, so `change` listeners and forms keep working.
Add `data-icon="name"` to an `<option>` for an icon; `<optgroup label>` becomes a group heading.

