import { highlightParts } from '@orvain/utils';
import { Highlight } from '../Highlight';

/** The title with the matched run of `query` in bold. */
export interface CommandMenuMatchProps {
  /** The text. */
  text: string;
  /** The search text whose first match is set in bold. */
  query?: string | undefined;
}

export function CommandMenuMatch({ text, query }: CommandMenuMatchProps) {
  return (
    <>
      {highlightParts(text, query ?? '').map((p, i) =>
        p.match ? (
          <Highlight key={i} tone="strong">
            {p.text}
          </Highlight>
        ) : (
          <span key={i}>{p.text}</span>
        ),
      )}
    </>
  );
}
