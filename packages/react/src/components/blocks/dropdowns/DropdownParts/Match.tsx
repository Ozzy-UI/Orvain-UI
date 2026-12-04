import { highlightParts } from '@orvain/utils';
import { Highlight } from '../../../Highlight';

export interface MatchProps {
  text: string;
  query: string;
  /** `mark` (default): the match underlined in blue (Highlight `underline`). `b`: a plain `<b>`
   *  that the row's own type sets (bold in a command row, extra bold in a model row). */
  as?: 'mark' | 'b';
}

/** Text with the matched part underlined (Highlight), or a `<b>` for the command and model rows. */
export function Match({ text, query, as = 'mark' }: MatchProps) {
  const parts = highlightParts(text, query);
  return (
    <>
      {parts.map((p, i) =>
        p.match ? (
          as === 'b' ? (
            <b key={i}>{p.text}</b>
          ) : (
            <Highlight key={i} tone="underline">
              {p.text}
            </Highlight>
          )
        ) : (
          <span key={i}>{p.text}</span>
        ),
      )}
    </>
  );
}
