import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';
import sitemap from '@astrojs/sitemap';
import { existsSync } from 'node:fs';
import { LOCALES } from './src/i18n/locales.mjs';
import guides from './src/data/guides.json' with { type: 'json' };

// Every guide is regenerated from the same content build, so one date
// describes them all.
const LAST_MOD = new Date(`${guides.generated}T00:00:00Z`).toISOString();

// Languages that have a translation file, as the pages themselves decide it.
const locales = LOCALES.filter((l) => l.code === 'en' || existsSync(new URL(`./src/i18n/${l.code}.json`, import.meta.url)));
const strip = (path) => path.replace(new RegExp(`^/(${locales.map((l) => l.code).join('|')})(?=/)`), '');

export default defineConfig({
  site: 'https://www.movingtoireland.co',
  output: 'static',
  // Directory output makes the trailing slash the real URL; canonicals and the
  // sitemap follow the same form so the two variants never compete.
  trailingSlash: 'always',
  build: { inlineStylesheets: 'always' },
  // The App Store listing links the legal pages at their old Jekyll paths.
  redirects: {
    '/privacypolicy': '/privacy/',
    '/termsofservice': '/terms/',
    // Addresses that named a year; the pages now follow the current one.
    '/guides/transportation/leap-card-fares-2026': '/guides/transportation/leap-card-fares/',
    '/guides/work-and-tax/minimum-wage-ireland-2026': '/guides/work-and-tax/minimum-wage-ireland/',
    '/guides/visas-and-permits/ireland-immigration-statistics-2026': '/guides/visas-and-permits/ireland-immigration-statistics/',
  },
  integrations: [
    sitemap({
      filter: (page) => !page.includes('/404'),
      serialize(item) {
        const path = strip(new URL(item.url).pathname);
        const priority =
          path.startsWith('/tools/')
            ? 0.9
            :
          path === '/'
            ? 1
            : path === '/guides/'
              ? 0.9
              : ['/privacy/', '/terms/', '/about/'].includes(path)
                ? 0.3
                : path.split('/').filter(Boolean).length === 2
                  ? 0.8 // category hubs
                  : 0.7; // articles
        // Every page exists in every language, so each lists them all.
        const url = (code) => new URL(code === 'en' ? path : `/${code}${path}`, item.url).href;
        return {
          ...item,
          links: [
            ...locales.map((l) => ({ lang: l.hreflang, url: url(l.code) })),
            { lang: 'x-default', url: url('en') },
          ],
          lastmod: LAST_MOD,
          changefreq: priority <= 0.3 ? 'yearly' : 'monthly',
          priority,
        };
      },
    }),
  ],
  vite: {
    plugins: [tailwindcss()],
  },
});
