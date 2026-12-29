// Every English passage the site (and the app) needs in the other languages.
import { readFileSync } from 'node:fs';
import { hash } from '../src/i18n/hash.mjs';

const json = (p) => JSON.parse(readFileSync(new URL(`../${p}`, import.meta.url), 'utf8'));
export const wordCount = (s) => s.replace(/<[^>]+>/g, ' ').split(/\s+/).filter(Boolean).length;

/** Text the app shows that the site does not: scripts/app-strings.json, exported by the app repo. */
function appPassages() {
  try { return json('scripts/app-strings.json'); } catch { return []; }
}

export function passages() {
  const guides = json('src/data/guides.json');
  const templates = json('src/data/country-templates.json');
  const legal = json('src/data/legal.json');
  const blurbs = [...readFileSync(new URL('../src/lib/guides.ts', import.meta.url), 'utf8')
    .match(/CATEGORY_BLURBS[^{]*\{([\s\S]*?)\n\};/)[1].matchAll(/:\s*(['"])((?:\\.|(?!\1).)*)\1/g)].map((m) => m[2].replace(/\\'/g, "'"));

  const seen = new Set();
  const segs = [];
  const add = (text, group, kind = 'text') => {
    if (!text || !/\p{L}/u.test(text.replace(/<[^>]+>|\{\w+\}/g, ''))) return; // tags, numbers, or prose slots only
    const key = hash(text);
    if (seen.has(key)) return;
    seen.add(key);
    segs.push({ key, text, group, kind });
  };

  for (const c of guides.categories) {
    add(c.name, 'sections', 'label');
    add(c.tagline, 'sections', 'label');
    c.audience.forEach((a) => add(a, 'sections', 'label'));
  }
  blurbs.forEach((b) => add(b, 'sections'));
  Object.values(json('src/data/country-guides.json').regions).forEach((r) => add(r, 'sections', 'label'));
  for (const c of guides.categories) for (const a of c.articles) {
    const group = `${c.name}: ${a.title}`;
    add(a.title, group, 'title');
    add(a.note, group, 'label');
    a.audience.forEach((x) => add(x, 'sections', 'label'));
    [...a.previewHtml.split('\n'), ...a.gatedHtml.split('\n')].forEach((b) => add(b, group));
  }
  templates.templates.forEach((t) => add(t, 'country templates', 'template'));
  for (const c of Object.values(templates.countries))
    Object.values(c.prose).forEach((p) => add(p, `Moving to Ireland from ${c.country}`));
  for (const [k, blocks] of Object.entries(legal)) blocks.forEach((b) => add(b, `legal: ${k}`));
  appPassages().forEach((s) => add(s, 'app interface', 'label'));

  const articles = guides.categories.flatMap((c) => c.articles.map((a) => ({
    slug: a.slug, title: a.title,
    opening: (a.previewHtml.split('\n').find((b) => b.startsWith('<p>')) ?? '').replace(/<[^>]+>/g, ''),
    sections: [...(a.previewHtml + a.gatedHtml).matchAll(/<h\d>(.*?)<\/h\d>/g)].map((m) => m[1].replace(/<[^>]+>/g, '')).filter((h) => !h.includes('★')),
  })));
  return { ui: json('src/i18n/en.json'), segs, articles, countries: templates.countries };
}
