/** Site-wide constants. Change the domain here and in astro.config.mjs. */

export const SITE_URL = 'https://www.movingtoireland.co';
export const SITE_NAME = 'Moving to Ireland';
export const APP_NAME = 'Moving to Ireland';

/** Stable schema.org node ids, emitted once per page by Base.astro. */
export const ORG_ID = `${SITE_URL}/#organization`;
export const WEBSITE_ID = `${SITE_URL}/#website`;

export const APP_ID = 'id6446055261';
export const APP_STORE_URL = `https://apps.apple.com/app/moving-to-ireland/${APP_ID}`;

/** As reported by the App Store lookup API. Update when it moves. */
export const APP_RATING = { value: 4.9, count: 11 };

/**
 * Google tag ids loaded on every page: the Google Ads tag the old site carried.
 * Add a GA4 measurement id (G-…) here to get page analytics too. An empty list
 * disables the tag entirely.
 */
export const GTAG_IDS = ['G-WK0QYDDV6X', 'AW-930149183'];

export const CONTACT_EMAIL = 'support@movingtoireland.co';
/** Legal entity behind the app and the site. */
export const PUBLISHER = 'Vavien Technology Limited';
export const SOCIAL = {
  instagram: 'https://instagram.com/movingtoirelandapp',
  twitter: 'https://twitter.com/MovingIreland',
};

/** Main menu: paths (without the language) and the key of the label in src/i18n. */
export const NAV = [
  { href: '/guides/', label: 'nav.guides' },
  { href: '/guides/cost-of-living/', label: 'nav.cost' },
  { href: '/guides/visas-and-permits/', label: 'nav.visas' },
  { href: '/guides/accommodation/', label: 'nav.housing' },
  { href: '/tools/take-home-pay-calculator/', label: 'nav.calculator' },
] as const;
