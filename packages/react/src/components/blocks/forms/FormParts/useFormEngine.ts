import { useEffect, useState } from 'react';
import { FormEngine, type FormFieldDef } from '@orvain/utils';
import { useStore } from '../../textareas/TextAreaParts/hooks';

/** One form engine per block, followed as a snapshot. */
export function useFormEngine(fields: readonly FormFieldDef[], initial?: Record<string, string>) {
  const [engine] = useState(() => new FormEngine(fields, initial));
  const snap = useStore(engine);
  useEffect(() => () => engine.dispose(), [engine]);
  return { engine, snap };
}
