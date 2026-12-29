/**
 * Tax parameters by year. The calculator shows the newest year we have figures
 * for, up to the current one. After a Budget, add src/data/tax<year>.json and
 * list it here: the pages name `taxYear` from the data, so they never claim a
 * year whose figures are missing.
 */
import t2026 from '../data/tax2026.json' with { type: 'json' };
import t2027 from '../data/tax2027.json' with { type: 'json' };
import { YEAR } from './i18n';

const all = [t2026, t2027];
export const tax = all.filter((t) => t.taxYear <= YEAR).at(-1) ?? all[0];
