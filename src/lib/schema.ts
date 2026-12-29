/**
 * Builders for structured data. Base.astro publishes the Organization and
 * WebSite nodes on every page, so everything here references them by @id.
 */

import { SITE_URL, WEBSITE_ID } from './site';
import { generated } from './guides';
import type { Site } from './i18n';

type Crumb = { name: string; path?: string };

/** `path` is omitted on the last crumb: the current page is not a link. Paths are already localised. */
export function breadcrumbs(s: Site, trail: Crumb[]) {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: [{ name: s.t('nav.home'), path: s.path('/') }, ...trail].map((crumb, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: crumb.name,
      ...(crumb.path ? { item: `${SITE_URL}${crumb.path}` } : {}),
    })),
  };
}

export function collectionPage(s: Site, opts: { path: string; name: string; description: string }) {
  return {
    '@type': 'CollectionPage',
    '@id': `${SITE_URL}${opts.path}#webpage`,
    url: `${SITE_URL}${opts.path}`,
    name: opts.name,
    description: opts.description,
    inLanguage: s.lang,
    isPartOf: { '@id': WEBSITE_ID },
    dateModified: generated,
  };
}

export function itemList(name: string, items: { name: string; path: string }[]) {
  return {
    '@type': 'ItemList',
    name,
    numberOfItems: items.length,
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      url: `${SITE_URL}${item.path}`,
    })),
  };
}
