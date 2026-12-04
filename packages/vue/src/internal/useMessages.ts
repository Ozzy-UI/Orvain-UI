import { inject, type ComputedRef, type InjectionKey } from 'vue';
import {
  createTranslator,
  type OrvainEnglishGroup,
  type OrvainMessageKey,
  type OrvainMessages,
  type OrvainMessageValues,
  type OrvainTranslate,
} from '@orvain/utils';

export const messagesKey: InjectionKey<ComputedRef<Partial<OrvainMessages> | undefined>> = Symbol('orvain-messages');

/**
 * The translator for the nearest `OrvainProvider`: `t('common.close')`,
 * `t('common.stepOf', { current, total })`. Pass the English groups the
 * component reads (`useMessages(enCommon, enNavigationPagination)`); the words
 * fall back to them without a provider. Call it inside a computed or the
 * template, so the text follows a change of language.
 */
export function useMessages(...english: OrvainEnglishGroup[]): OrvainTranslate {
  const messages = inject(messagesKey, null);
  return (key: OrvainMessageKey, values?: OrvainMessageValues) => createTranslator(messages?.value, ...english)(key, values);
}
