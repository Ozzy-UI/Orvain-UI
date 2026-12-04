import { slotParts } from '@orvain/utils';

/** A translated sentence whose slots (built with `slot()`) are shown bold with the given values. */
export interface SlotTextProps {
  text: string;
  values: Record<string, string>;
}

export function SlotText({ text, values }: SlotTextProps) {
  return (
    <>
      {slotParts(text).map((p, i) => (typeof p === 'string' ? p : <b key={i}>{values[p.slot]}</b>))}
    </>
  );
}
