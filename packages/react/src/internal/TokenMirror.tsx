import { useRef, type ReactNode } from 'react';
import { splitTokenRuns } from '@orvain/utils';

export interface TokenMirrorProps {
  /** The textarea's current text. */
  text: string;
  /** Names to tint when written as `@Name`. Empty or unset: the children render alone. */
  tokens?: readonly string[] | undefined;
  /** Wrapper around the mirror and the textarea (positioning context). */
  wrapClassName?: string | undefined;
  /** The mirror layer. Give it the textarea's own typography class too. */
  mirrorClassName?: string | undefined;
  /** Each tinted token run. */
  tokenClassName?: string | undefined;
  /** The `<textarea>`; give it transparent glyphs while `hasTokens(tokens)`. */
  children: ReactNode;
}

/** Whether a `TokenMirror` with these tokens draws its mirror layer. */
export const hasTokens = (tokens: readonly string[] | undefined): tokens is readonly string[] =>
  tokens != null && tokens.length > 0;

/**
 * Tints `@Name` tokens in a plain `<textarea>`: a mirror of the text, with the
 * tokens wrapped in `tokenClassName`, sits behind the textarea, whose own
 * glyphs the host makes transparent (caret and selection stay visible). The
 * mirror is `aria-hidden`, so assistive tech reads the textarea's plain text,
 * and it follows the textarea's scroll. Used by MessageComposer (`mentions`);
 * the classes come from the host's stylesheet.
 */
export function TokenMirror({ text, tokens, wrapClassName, mirrorClassName, tokenClassName, children }: TokenMirrorProps) {
  const mirrorRef = useRef<HTMLSpanElement | null>(null);
  if (!hasTokens(tokens)) return <>{children}</>;
  return (
    // Scroll does not bubble; the capture listener sees the textarea's own.
    <span
      className={wrapClassName}
      onScrollCapture={(e) => {
        if (mirrorRef.current && e.target !== mirrorRef.current) {
          mirrorRef.current.scrollTop = (e.target as HTMLElement).scrollTop;
        }
      }}
    >
      <span ref={mirrorRef} className={mirrorClassName} aria-hidden="true">
        {splitTokenRuns(text, tokens).map((part, i) =>
          part.token ? (
            <span key={i} className={tokenClassName}>
              {part.text}
            </span>
          ) : (
            part.text
          ),
        )}
        {/* keeps a trailing newline's empty line measurable */}
        {'\u200b'}
      </span>
      {children}
    </span>
  );
}
