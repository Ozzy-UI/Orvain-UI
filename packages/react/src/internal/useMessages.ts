import { useContext, useMemo } from 'react';
import { createTranslator, type OrvainEnglishGroup, type OrvainTranslate } from '@orvain/utils';
import { MessagesContext } from '../components/OrvainProvider/OrvainProvider';

/**
 * The translator for the nearest `OrvainProvider`: `t('common.close')`,
 * `t('common.stepOf', { current, total })`. Pass the English groups the
 * component reads (`useMessages(enCommon, enNavigationPagination)`); they are
 * module constants, and the words fall back to them without a provider.
 * The translator stays the same function until the language changes.
 */
export function useMessages(...english: OrvainEnglishGroup[]): OrvainTranslate {
  const messages = useContext(MessagesContext);
  // `english` is the same constant groups on every render of a component.
  return useMemo(() => createTranslator(messages, ...english), [messages]);
}
