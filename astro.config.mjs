import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://www.sweetcode.app',
  i18n: {
    defaultLocale: 'es',
    locales: ['es', 'en'],
    routing: { prefixDefaultLocale: true, redirectToDefaultLocale: true },
  },
  redirects: { '/': '/es/' },
  // no module preload helper: keeps every asset path relative (the 3D logo chunk loads on demand)
  vite: { build: { modulePreload: false } },
});
