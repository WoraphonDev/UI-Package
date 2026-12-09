# @gecko-ui-kit/create-app

Start a new project with Gecko UI Kit in one line:

```sh
npm create @gecko-ui-kit/app my-shop
```

It asks for a template (or give it: `npm create @gecko-ui-kit/app my-shop -- --template astro`), copies it into
`my-shop`, names the project, and sets the Gecko versions it was made with. Then:

```sh
cd my-shop
npm install
npm run dev
```

| Template | What you get |
| --- | --- |
| `astro` | A storefront in Astro: a grid of item cards, a page per item (photo carousel, rating, date range), a plain page, smooth page changes, and a strict Content-Security-Policy already on. |
| `next` | A back office in Next.js (App Router, TypeScript): the app shell (sidebar, topbar, ⌘K, phone tab bar), an overview with numbers, an orders data grid you can edit, a settings form. |
| `vanilla` | A dashboard in plain JavaScript with Vite: `createShell()` with an overview, an orders grid and settings, no framework. |

Every template has sample data in one file (`src/data/items.js`, `lib/data.ts`, `src/data.js`) to replace with your
own, and a CSS file of its own where your styles always win over Gecko's.

Add the dev panel while you build: `npm install -D @gecko-ui-kit/devtools` (in Astro it joins the dev toolbar by
itself). To test with Vitest, see `@gecko-ui-kit/testing`.

From a script: `import { create } from '@gecko-ui-kit/create-app'; await create({ dir: 'my-shop', template: 'astro' })`.
