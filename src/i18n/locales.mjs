/**
 * The languages of the site. English lives at the root, every other one under
 * /<code>/ with the same English slugs. A language gets pages once
 * src/i18n/<code>.json exists (scripts/translate.mjs writes it).
 */
export const DEFAULT_LOCALE = 'en';

export const LOCALES = [
  { code: 'en', lang: 'en-IE', hreflang: 'en', og: 'en_IE', dir: 'ltr', name: 'English', english: 'English' },
  { code: 'pt-br', lang: 'pt-BR', hreflang: 'pt-BR', og: 'pt_BR', dir: 'ltr', name: 'Português (Brasil)', english: 'Brazilian Portuguese' },
  { code: 'es', lang: 'es', hreflang: 'es', og: 'es_ES', dir: 'ltr', name: 'Español', english: 'Spanish' },
  { code: 'ro', lang: 'ro', hreflang: 'ro', og: 'ro_RO', dir: 'ltr', name: 'Română', english: 'Romanian' },
  { code: 'pl', lang: 'pl', hreflang: 'pl', og: 'pl_PL', dir: 'ltr', name: 'Polski', english: 'Polish' },
  { code: 'it', lang: 'it', hreflang: 'it', og: 'it_IT', dir: 'ltr', name: 'Italiano', english: 'Italian' },
  { code: 'tr', lang: 'tr', hreflang: 'tr', og: 'tr_TR', dir: 'ltr', name: 'Türkçe', english: 'Turkish' },
  { code: 'ru', lang: 'ru', hreflang: 'ru', og: 'ru_RU', dir: 'ltr', name: 'Русский', english: 'Russian' },
  { code: 'uk', lang: 'uk', hreflang: 'uk', og: 'uk_UA', dir: 'ltr', name: 'Українська', english: 'Ukrainian' },
  { code: 'hi', lang: 'hi', hreflang: 'hi', og: 'hi_IN', dir: 'ltr', name: 'हिन्दी', english: 'Hindi' },
  { code: 'ur', lang: 'ur', hreflang: 'ur', og: 'ur_PK', dir: 'rtl', name: 'اردو', english: 'Urdu' },
  { code: 'ar', lang: 'ar', hreflang: 'ar', og: 'ar_AR', dir: 'rtl', name: 'العربية', english: 'Modern Standard Arabic' },
  { code: 'tl', lang: 'tl', hreflang: 'tl', og: 'tl_PH', dir: 'ltr', name: 'Filipino', english: 'Filipino (Tagalog)' },
  { code: 'vi', lang: 'vi', hreflang: 'vi', og: 'vi_VN', dir: 'ltr', name: 'Tiếng Việt', english: 'Vietnamese' },
  { code: 'zh', lang: 'zh-Hans', hreflang: 'zh-Hans', og: 'zh_CN', dir: 'ltr', name: '简体中文', english: 'Simplified Chinese' },
];
