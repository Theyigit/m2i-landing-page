/**
 * Everything a page needs in one language. Pages call `site(lang)` and get the
 * same shape for each: `t` for interface text, localised paths, and the guide
 * categories with every article already translated.
 *
 * English is the source: src/i18n/en.json (interface), src/data/*.json (guides,
 * legal text) and the country templates. src/i18n/<code>.json holds the
 * translations, written by scripts/translate.mjs. A missing passage falls back
 * to English; scripts/check-i18n.mjs fails the build when one is missing.
 */
import en from '../i18n/en.json' with { type: 'json' };
import metaEn from '../i18n/meta.en.json' with { type: 'json' };
import templates from '../data/country-templates.json' with { type: 'json' };
import { LOCALES, DEFAULT_LOCALE } from '../i18n/locales.mjs';
import { hash } from '../i18n/hash.mjs';
import * as guides from './guides';
import type { Article, Category } from './guides';

export { LOCALES, DEFAULT_LOCALE };

/** The year every "in {year}" on the site shows: the year of the build. The deploy workflow rebuilds on 1 January. */
export const YEAR = new Date().getFullYear();
const fillYear = (s: string) =>
  s.replace(/\{year(?:-(\d+))?\}/g, (_, back) => String(YEAR - Number(back ?? 0)));

type Forms = Record<string, string>;
interface Translation {
  ui: Record<string, string>;
  /** hash of the English passage -> translation */
  seg: Record<string, string>;
  /** guide slug -> meta description */
  meta: Record<string, string>;
  /** country guide slug -> the country's name in the cases the templates use */
  countries: Record<string, Forms>;
}
const files = import.meta.glob<Translation>('../i18n/*.json', { eager: true, import: 'default' });
const translation = (code: string): Translation | undefined =>
  code === DEFAULT_LOCALE ? undefined : files[`../i18n/${code}.json`];

export const activeLocales = LOCALES.filter((l) => l.code === DEFAULT_LOCALE || translation(l.code));

type Vars = Record<string, string | number>;
type Key = keyof typeof en;
const fill = (s: string, vars: Vars) => s.replace(/\{(\w+)\}/g, (m, k) => (k in vars ? String(vars[k]) : m));

/** Puts a country's forms into a template, with a capital where one opens a sentence or a block. */
function fillCountry(template: string, forms: Forms, lang: string): string {
  return template.replace(
    /(^|<(?:p|li|td|h\d)>(?:<strong>)?|[.!?]\s+)?\{(\w+)\}/g,
    (m, before, key) => {
      if (!(key in forms)) return m;
      const v = forms[key];
      return before === undefined ? v : before + v.charAt(0).toLocaleUpperCase(lang) + v.slice(1);
    },
  );
}

const strip = (html: string) => html.replace(/<[^>]+>/g, '');
const cells = (row: string) => [...row.matchAll(/<td>([\s\S]*?)<\/td>/g)].map((m) => m[1]);

/** Gives each table header cells and a caption (the heading above it), for screen readers. */
function accessibleTables(blocks: string[]): string[] {
  let heading = '';
  return blocks.map((b) => {
    if (/^<h\d>/.test(b)) heading = strip(b);
    if (!b.includes('<table>')) return b;
    return b.replace(/<table>(<tr>[\s\S]*?<\/tr>)/, (_, first) => {
      const head = cells(first).map((c) => `<th scope="col">${c.replace(/<\/?strong>/g, '')}</th>`).join('');
      return `<table>${heading ? `<caption class="sr-only">${heading}</caption>` : ''}<tr>${head}</tr>`;
    });
  });
}

function build(code: string) {
  const info = LOCALES.find((l) => l.code === code)!;
  const tr = translation(code);
  const isEn = code === DEFAULT_LOCALE;

  const t = (key: Key, vars: Vars = {}): string => fillYear(fill(tr?.ui[key] ?? en[key], vars));
  /** A passage of content, by its English text. Year tokens are filled in later. */
  const raw = (english: string): string => (isEn || !english ? english : (tr?.seg[hash(english)] ?? english));
  const seg = (english: string): string => fillYear(raw(english));

  /** "/guides/" -> "/pt-br/guides/" */
  const path = (p: string): string => (isEn ? p : `/${code}${p}`);
  /** Same-site links inside article text point to the reader's language. */
  const ownLinks = (html: string) =>
    isEn ? html : html.replace(/href="(?:https:\/\/www\.movingtoireland\.co)?(\/(?:guides|tools)\/[^"]*)"/g, (_, p) => `href="${path(p)}"`);

  const block = (html: string) => plainUrls(ownLinks(seg(html)));
  const blocks = (html: string) => (html ? html.split('\n').map(block) : []);

  function article(a: Article): Article {
    const title = seg(a.title);
    if (a.region) {
      const recipe = (templates.countries as Record<string, any>)[a.slug];
      const forms = isEn ? { country: recipe.country } : tr!.countries[a.slug];
      const name = forms.country.charAt(0).toLocaleUpperCase(info.lang) + forms.country.slice(1);
      let body = a.previewHtml.split('\n');
      if (!isEn) {
        const prose = Object.fromEntries(
          Object.entries(recipe.prose as Record<string, string>).map(([k, v]) => [`prose_${k}`, raw(v)]),
        );
        const vars = { ...forms, ...prose };
        body = recipe.blocks.map((i: number) =>
          ownLinks(fillYear(fillCountry(raw(templates.templates[i]), vars, info.lang))),
        );
      }
      return {
        ...a,
        title: fillCountry(t('country.title'), forms, info.lang),
        description: fillCountry(t('country.description'), forms, info.lang),
        metaTitle: fillCountry(t('country.metaTitle'), forms, info.lang),
        previewHtml: accessibleTables(body).join('\n'),
        regionName: seg(a.regionName!),
        country: name,
      };
    }
    const all = headingOrder(accessibleTables([...blocks(a.previewHtml), ...blocks(a.gatedHtml)]));
    const cut = a.previewHtml.split('\n').length;
    return {
      ...a,
      title,
      audience: a.audience.map(seg),
      description: fillYear((isEn ? (metaEn as Record<string, string>)[a.slug] : tr?.meta[a.slug]) ?? a.description),
      previewHtml: all.slice(0, cut).join('\n'),
      gatedHtml: all.slice(cut).join('\n'),
      plainText: fillYear(a.plainText),
      sections: all.slice(cut).filter((b) => /^<h\d>/.test(b)).map(strip),
    };
  }

  const categories: Category[] = guides.categories.map((c) => ({
    ...c,
    name: seg(c.name),
    tagline: seg(c.tagline),
    audience: c.audience.map(seg),
    blurb: seg(guides.CATEGORY_BLURBS[c.slug]),
    articles: c.articles.map(article),
  }));

  const number = (n: number) => n.toLocaleString(info.lang, { numberingSystem: 'latn' });
  return {
    ...info,
    isEn,
    t,
    seg,
    block,
    path,
    categories,
    number,
    euro: (n: number) => (['en', 'ur', 'hi', 'tl', 'zh', 'ar'].includes(code) ? `€${number(n)}` : `${number(n)} €`),
    percent: (rate: number) => (+(rate * 100).toFixed(2)).toLocaleString(info.lang, { numberingSystem: 'latn' }),
    regions: Object.fromEntries(Object.entries(guides.REGIONS).map(([k, v]) => [k, seg(v)])),
    date: (iso: string) =>
      new Intl.DateTimeFormat(info.lang, { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC', numberingSystem: 'latn', calendar: 'gregory' }).format(new Date(`${iso}T12:00:00Z`)),
    categoryPath: (c: Category) => path(guides.categoryPath(c)),
    articlePath: (c: Category, a: Article) => path(guides.articlePath(c, a)),
    findCategory: (slug: string) => categories.find((c) => c.slug === slug),
  };
}

export type Site = ReturnType<typeof build>;
const cache = new Map<string, Site>();

/** `lang` is the [...lang] route parameter: undefined for English. */
export function site(lang: string | undefined): Site {
  const code = lang ?? DEFAULT_LOCALE;
  if (!cache.has(code)) cache.set(code, build(code));
  return cache.get(code)!;
}

/** The page's own language, read from its address. */
export function siteFor(pathname: string): Site {
  const first = pathname.split('/')[1];
  return site(activeLocales.some((l) => l.code === first && l.code !== DEFAULT_LOCALE) ? first : undefined);
}

/** "/pt-br/guides/" -> "/guides/" */
export const barePath = (s: Site, pathname: string) => (s.isEn ? pathname : pathname.slice(s.code.length + 1) || '/');

/** getStaticPaths entries: one per language, times whatever the page adds. */
export const langParams = activeLocales.map((l) => (l.code === DEFAULT_LOCALE ? undefined : l.code));

/** Page titles: the site name is added only where a search result still shows it whole. */
/** Shows a bare address as its host name: "woodies.ie" says more than "https://www.woodies.ie/". */
const plainUrls = (html: string) => html.replace(/>\s*https?:\/\/(?:www\.)?([^\s<\/]+)\/?\s*<\/a>/g, '>$1</a>');

/** Lifts h4 headings that have no h3 above them, so no level is skipped. */
function headingOrder(blocks: string[]): string[] {
  let level = 2;
  return blocks.map((b) => {
    const h = b.match(/^<h([2-4])\b/)?.[1];
    if (!h) return b;
    if (+h <= level + 1) { level = +h; return b; }
    return b.replace(/^<h4\b/, '<h3').replace(/<\/h4>\s*$/, '</h3>');
  });
}

/** Shortens a text to what search results show, at the end of a word. */
export function clip(text: string, max = 155): string {
  const wide = /[\u3040-\u9fff]/.test(text) ? Math.round(max / 2) : max;
  if (text.length <= wide) return text;
  const cut = text.slice(0, wide - 1);
  return `${(/\s/.test(cut) ? cut.replace(/\s+\S*$/, '') : cut).replace(/[\s,;:、，·-]+$/, '')}…`;
}

export function pageTitle(title: string, name: string): string {
  const full = `${title} | ${name}`;
  const width = [...full].reduce((w, c) => w + (/[\u3000-\u9fff\uff00-\uffef]/.test(c) ? 18 : /[A-Z]/.test(c) ? 9.5 : /[a-z0-9]/.test(c) ? 7.5 : /[ .,:;!|]/.test(c) ? 4 : 7.5), 0);
  return full.length <= 60 && width <= 575 && !title.includes(name) ? full : title;
}
