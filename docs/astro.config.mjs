// The Gecko UI Kit docs: Starlight (Astro's docs theme) with Gecko's own pieces live in the pages.
// npm run docs:dev / docs:build in the repo root (they make the package pages from the READMEs first).
import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';
import gecko from '@gecko-ui-kit/astro';

export default defineConfig({
  site: 'https://woraphondev.github.io',
  base: '/UI-Package/docs',
  trailingSlash: 'always',
  integrations: [
    starlight({
      title: 'Gecko UI Kit',
      description: 'Motion, components and an app shell for any website: plain JavaScript, React, Vue and Astro.',
      logo: { src: './public/favicon.svg', alt: '' },
      favicon: '/favicon.svg',
      social: [{ icon: 'github', label: 'GitHub', href: 'https://github.com/WoraphonDev/UI-Package' }],
      defaultLocale: 'root',
      locales: { root: { label: 'English', lang: 'en' }, th: { label: 'ไทย', lang: 'th' } },
      editLink: { baseUrl: 'https://github.com/WoraphonDev/UI-Package/edit/main/docs/' },
      customCss: ['./src/styles/gecko.css'],
      components: { Head: './src/components/Head.astro' },
      sidebar: [
        { label: 'Start', translations: { th: 'เริ่มต้น' }, items: [
          { slug: 'start/install' }, { slug: 'start/concepts' },
        ] },
        { label: 'Your framework', translations: { th: 'ใช้กับเฟรมเวิร์กของคุณ' }, items: [
          { slug: 'guides/astro' }, { slug: 'guides/nextjs' }, { slug: 'guides/vue' }, { slug: 'guides/vanilla' },
        ] },
        { label: 'Guides', translations: { th: 'คู่มือ' }, items: [
          { slug: 'guides/theming' }, { slug: 'guides/motion' }, { slug: 'guides/languages' }, { slug: 'guides/fonts' },
          { slug: 'guides/small-pages' }, { slug: 'guides/safe-html' }, { slug: 'guides/strict-csp' }, { slug: 'guides/rtl' },
          { slug: 'guides/testing' }, { slug: 'guides/devtools' },
        ] },
        { label: 'Packages', translations: { th: 'แพ็กเกจ' }, items: [{ autogenerate: { directory: 'packages' } }] },
        { label: 'Playground ↗', translations: { th: 'Playground ↗' }, link: 'https://woraphondev.github.io/UI-Package/playground/', attrs: { target: '_blank' } },
        { slug: 'changelog' },
      ],
    }),
    // Gecko's CSS and pieces, so the examples in the pages are the real thing (they follow Starlight's dark mode)
    gecko({ css: ['tokens', 'motion', 'components', 'overlays'], locales: ['th'], fonts: true, devtools: false }),
  ],
});
