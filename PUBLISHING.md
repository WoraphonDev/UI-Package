# Publishing to npm

The six packages (`tokens`, `icons`, `motion`, `components`, `overlays`, `shell`) are ready to publish:
each has `files`, `exports`, a repository link, the playground as homepage, `publishConfig.access: public` and the
MIT licence (`LICENSE` in the repo root and a copy in every package folder, since npm only packs the package's own).
`npm run pack:check` shows exactly what each package will contain.

## Before the first publish (once)

1. **Pick the scope** (done: `@gecko-ui-kit`, the owner's npm organization). `@tandem` on npm belongs to someone else, so the packages need a scope you own:
   your npm user name (`@your-name`) or an npm organization you create (free for public packages).
   Rename everything in one go, then check the playground still works (`npm run dev`):
   ```bash
   npm run rename-scope -- @your-name --dry   # show what would change
   npm run rename-scope -- @your-name         # do it
   ```
   It renames the packages, their imports, the playground (import map and the code shown on every page),
   the READMEs and CLAUDE.md. CHANGELOG.md keeps the old names, with a note at the top.
2. **Sign in to npm** in a terminal: `npm login` (opens the browser), then `npm whoami` to check.
   Turn on two-factor authentication in your npm account settings.

## Each release

1. Bump the version of every package that changed (`packages/*/package.json`) and the ranges other
   packages use for it (on 0.x a caret only allows patch updates: `^0.19.0` will not take 0.20.0).
   Then run `npm install` once so `package-lock.json` follows. `npm run check:packages` tells you if a range was missed.
2. Add a CHANGELOG entry.
3. Check, then publish (and make sure the latest commit has a green ✓ on GitHub):
   ```bash
   npm test
   npm run pack:check
   npm run release:dry
   npm run release
   ```
   npm asks you to confirm **each package** in the browser ("Authenticate your account at …" → security key /
   Touch ID). Do it straight away: the link expires after a few minutes, and then the publish stops with
   `E404 … /-/v1/done` and nothing is sent (just run it again). Ticking "Do not challenge … for the next 5 minutes"
   can save the second confirmation.
   `npm run release` publishes, one at a time, every package whose version is not on npm yet, and skips the
   rest (npm refuses a version that is already published). If one fails, it stops there: fix it and run it again,
   and what was already sent is skipped. It checks you are signed in first: when you are not, npm only says
   `404 Not Found`, so run `npm login` and try again. `npm run release:dry` shows what it would send.
4. Commit, tag (`git tag v0.27.0`, the next CHANGELOG version) and push the commit and the tag (`git push --follow-tags`).

## Using the published packages

```bash
npm install gsap @gecko-ui-kit/motion @gecko-ui-kit/components
```
Works with any bundler (Vite, webpack, esbuild…) or with a plain `<script type="importmap">` pointing at a CDN
such as jsdelivr (`https://cdn.jsdelivr.net/npm/@gecko-ui-kit/motion@0.8/index.js`).
