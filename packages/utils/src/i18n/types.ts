import type { orvainMessagesEn } from './en';

/** One interface word or phrase, by key (`common.close`, `pagination.nextPage`). */
export type OrvainMessageKey = keyof typeof orvainMessagesEn;

/** A complete set of interface words in one language. */
export type OrvainMessages = Record<OrvainMessageKey, string>;

/** Values filled into a message's `{name}` placeholders. */
export type OrvainMessageValues = Record<string, string | number>;

/** Looks a message up by key and fills its placeholders. */
export type OrvainTranslate = (key: OrvainMessageKey, values?: OrvainMessageValues) => string;
