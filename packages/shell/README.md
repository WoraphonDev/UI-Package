# @gecko-ui-kit/shell

A whole app frame from one config: sidebar with a stretchy pill and sub-menus, collapse to a rail
(`[` key) with hover flyouts, topbar with breadcrumbs / search palette (⌘K) / theme reveal / bell,
page header with a letter-roll title and tabs, hash router with direction-aware page swaps,
mobile tab bar and an intro animation.

```js
import '@gecko-ui-kit/tokens/style.css'
import '@gecko-ui-kit/motion/motion.css'
import '@gecko-ui-kit/components/style.css'
import '@gecko-ui-kit/overlays/style.css'
import '@gecko-ui-kit/shell/style.css'
import { createShell } from '@gecko-ui-kit/shell'

const app = createShell({
  mount: '#app',
  brand: { name: 'Acme', sub: 'Workspace', icon: 'logo' },
  nav: [
    { label: 'Main', items: [
      { id: 'home', label: 'Home', icon: 'home' },
      { id: 'projects', label: 'Projects', icon: 'layers', count: () => 3, subs: [['all', 'All'], ['mine', 'Mine']] },
    ] },
  ],
  end: [{ id: 'settings', label: 'Settings', icon: 'settings' }],
  user: { name: 'Pim Wong', role: 'Design lead', tone: 'indigo' },
  top: { bell: { count: 2 }, primary: { label: 'New', run: (btn) => {} } },
  pages: {
    home: { head: () => ({ title: 'Home', sub: 'Welcome back' }), body: () => '<div class="gk-card">Hi</div>' },
    'projects/all': { head: () => ({ title: 'All projects' }), body: () => '…', mount: (el, sub, app) => {} },
  },
})

app.go('#/projects/mine'); app.setRail(true); app.refresh({ swap: true }); app.setBell(5)
```
The open section's sub-pages fold and unfold when you click the section again (`aria-expanded` on the item);
moving to another section opens that one.
On phones the topbar's menu button is the animated burger from `@gecko-ui-kit/motion` (☰ morphs to ✕ while the sidebar is open,
with `aria-expanded`), and an open product tour closes when the page changes.
