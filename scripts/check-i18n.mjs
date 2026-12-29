// Stops the build when a language that is online lacks a passage, so an edited English guide
// can never put English paragraphs into a translated page. Fix: scripts/translate.mjs.
import { existsSync, readFileSync } from 'node:fs';
import { LOCALES } from '../src/i18n/locales.mjs';
import { passages } from './passages.mjs';

const { ui, segs, articles, countries } = passages();
const metaEn = JSON.parse(readFileSync(new URL('../src/i18n/meta.en.json', import.meta.url), 'utf8'));
let failed = false;
const report = (code, missing) => {
  if (!missing.length) return;
  failed = true;
  console.error(`${code}: ${missing.length} passages missing, e.g. ${missing.slice(0, 3).join(' / ').slice(0, 300)}`);
};

report('en', articles.filter((a) => !metaEn[a.slug]).map((a) => `meta ${a.slug}`));
const online = [];
for (const { code } of LOCALES.filter((l) => l.code !== 'en')) {
  const file = new URL(`../src/i18n/${code}.json`, import.meta.url);
  if (!existsSync(file)) { console.warn(`${code}: not translated yet, no pages built`); continue; }
  const tr = JSON.parse(readFileSync(file, 'utf8'));
  online.push(code);
  report(code, [
    ...Object.keys(ui).filter((k) => !tr.ui[k]),
    ...segs.filter((s) => !tr.seg[s.key]).map((s) => s.text),
    ...articles.filter((a) => !tr.meta[a.slug]).map((a) => `meta ${a.slug}`),
    ...Object.keys(countries).filter((k) => !tr.countries[k]),
  ]);
}
if (failed) {
  console.error('\nRun: node scripts/translate.mjs export, translate .i18n/<code>/*.txt, then node scripts/translate.mjs import');
  process.exit(1);
}
console.log(`Translations complete: en, ${online.join(', ')}`);
