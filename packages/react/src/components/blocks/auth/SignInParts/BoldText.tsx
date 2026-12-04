import { authSlots } from '@orvain/utils';

export interface BoldTextProps {
  /** A message that holds `{name}` slots. */
  text: string;
  /** What each slot says: it is drawn in bold. */
  values: Record<string, string>;
}

/** A message with some of its words in bold: `We texted a code to {num}.` with `{ num: '+44 …' }`. */
export function BoldText({ text, values }: BoldTextProps) {
  return (
    <>
      {authSlots(text).map((p, i) => ('slot' in p ? <b key={i}>{values[p.slot] ?? ''}</b> : p.text))}
    </>
  );
}
