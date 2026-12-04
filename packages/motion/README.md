# @tandem/motion

Every animation helper, built on GSAP 3 (peer dependency). All of them respect
`prefers-reduced-motion`.

```bash
npm install gsap @tandem/motion
```
```js
import '@tandem/motion/motion.css'
import { indicator, rise, title, count, swap, drag, theme } from '@tandem/motion'
```

| Helper | What it does |
|---|---|
| `indicator(pill, target, opts)` / `trackIndicator` | Stretchy highlight: leading edge first, trailing edge follows |
| `swap(view, dir, render)` | Old page leaves, new page slides in from the direction of travel |
| `title(el)` / `retitle(el, text)` | Split a heading into letters that roll up |
| `rise`, `slide`, `deal`, `reveal` | Staggered entrances |
| `count(el, to, fmt)` / `countAll(root)` | Numbers that count up (`[data-count]`) |
| `bars`, `meter`, `ring`, `steps`, `growX`, `growY` | Data motion |
| `magnetic(root)` / `lift(root)` | `.magnetic` buttons follow the cursor, `[data-lift]` floats on hover |
| `pop`, `shake`, `flash`, `tick`, `wiggle` | Feedback |
| `drag(el, e, opts)`, `landFrom(el, rect)`, `sortable(root)` | Drag & drop with elastic landing |
| `theme(next, button)` / `toggleTheme` | Light/dark with a circle reveal from the button |
| `popIn`, `popOut`, `zoomFrom`, `fadeIn` | Overlay motions |
| `liquidTabs(el, opts)` / `liquidBar(items, opts)` | Liquid phone tab bar: the bubble over the active tab sinks and rises (or glides) to the new tab, melting into the bar |
| `expandSearch(el, opts)` / `searchField(opts)` | Search icon that opens into a field: it stretches out, the magnifier swings, the hint types itself in and a close × draws itself |
| `edgeProgress(button, opts)` | Download button: the outline fills round the edge as progress (or chases when the size is unknown), then the button fills and a tick draws |
| `holdConfirm(button, opts)` | Hold to confirm: colour floods the button (or a ring fills round it) while held, drains with a reminder if let go early, bursts into a tick when done |
| `binEat(button, opts)` / `binEat.reset` | Delete button: the bin opens its lid and eats the word letter by letter, then “Deleted” rises in |
| `sendOff(button, opts)` / `sendOff.reset` | Send button: the plane flies off (climb, straight or loop) with a dotted trail, then “Sent” and a drawn tick roll in |
| `speed(x)`, `reduceMotion(bool)` | Global speed / force reduced motion |
