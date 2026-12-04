# Changelog

## 0.3.0 — 2026-12-04
- `@tandem/components` 0.3.0: new `grid(el, options)` data grid. Search, category-style filters, click-to-sort
  headers, pages, row checkboxes with a Delete bar, an Add row button, and editing cells in place (text, number,
  select, yes/no, date) with `validate()` messages. Rows glide to their new place when sorted or filtered, new rows
  slide in, deleted rows fold away and a saved cell flashes green. Full keyboard support.
- `@tandem/shell` 0.1.1: fix the hidden phone menu showing a sliver of the brand text at the top-left corner.
- Playground: new Data display › Data grid page with two examples.

## 0.2.0 — 2026-12-04
- `@tandem/overlays` 0.2.0: new `dropdown(select)` / `dropdowns(root)`. A normal `<select>` becomes an animated dropdown:
  the list pops out of the button, options slide in, a stretchy highlight follows the mouse and arrow keys, and the
  chosen text rolls in. Loading overlays plugs it into `bindAll()`, so it happens on its own.
- `@tandem/components` 0.2.0: `range()` slider (filled track, springy thumb), `swatch()` round colour picker,
  `.input--sm`, a styled native `<select>` fallback, and `enhance(fn)` for other packages to add binders.
- Fix: `bindSeg`, `bindTabs`, `bindChips`, `bindSwitches`, `bindChecks` can now be called more than once on the same
  element and every `onChange` runs. Before, a second call was ignored, so code tabs and some playground controls did nothing.
- `@tandem/motion` 0.1.1: `retitle()` plays again when the text is unchanged.
- Playground: Components split into five sections; every control now updates the code shown under it.

## 0.1.0 — 2026-12-04
- First release: `@tandem/tokens`, `icons`, `motion`, `components`, `overlays`, `shell`.
- Playground with Getting started, Foundations, Motion, Components, Overlays and Layout.
