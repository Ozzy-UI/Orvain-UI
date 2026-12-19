import type { InjectionKey, Ref } from 'vue';
import type { KeyValueContent } from './KeyValueRender';

/** What a `KeyValueList` provides its items: the list-wide loading state and empty placeholder. */
export interface KeyValueListContext {
  loading: Ref<boolean>;
  emptyValue: Ref<KeyValueContent>;
  /** Inline layout: string labels are one line with an ellipsis and the full text on hover. */
  truncateLabels?: Ref<boolean>;
}

export const KEY_VALUE_LIST_CONTEXT: InjectionKey<KeyValueListContext> = Symbol('KeyValueList');
