import { enDataProgress, progressTranslator, type ProgressTranslate } from '@orvain/utils';
import { useMessages } from '../../../../internal/useMessages';

/** The `data.progress.*` words, with string keys so the models can build them. */
export function useProgressText(): ProgressTranslate {
  return progressTranslator(useMessages(enDataProgress));
}
