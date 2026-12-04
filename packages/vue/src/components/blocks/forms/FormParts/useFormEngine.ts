import { onBeforeUnmount } from 'vue';
import { FormEngine, type FormFieldDef } from '@orvain/utils';
import { useStore } from '../../textareas/TextAreaParts/hooks';

/** One form engine per block, followed as a snapshot. */
export function useFormEngine(fields: readonly FormFieldDef[], initial?: Record<string, string>) {
  const engine = new FormEngine(fields, initial);
  const snap = useStore(engine);
  onBeforeUnmount(() => engine.dispose());
  return { engine, snap };
}
