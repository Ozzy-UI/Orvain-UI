import { resolve } from 'node:path';
import { cwd } from 'node:process';

/** The CSS Modules both packages import as `@orvain/styles/…`. Tests run from packages/<framework>. */
export const stylesSrc = resolve(cwd(), '../styles/src');
