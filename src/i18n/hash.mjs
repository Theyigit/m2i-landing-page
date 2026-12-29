/** Key of an English passage in src/i18n/<code>.json. Changed English gets a new key, so only it is translated again. */
import { createHash } from 'node:crypto';
export const hash = (text) => createHash('sha1').update(text).digest('hex').slice(0, 12);
