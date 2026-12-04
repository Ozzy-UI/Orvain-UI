import type { CodeToken } from '@orvain/utils';
import styles from '@orvain/styles/internal/CodeLine.module.css';

/** The class of a token's syntax role (unknown types draw as plain). */
const tokenClass = (token: CodeToken) => (styles as Record<string, string | undefined>)[token.type ?? 'plain'] ?? styles.plain;

/** One line of code tokens, one span per token with its syntax class
 *  (`@orvain/styles/internal/CodeLine.module.css`); a token's own `color`
 *  (from an external highlighter) is set inline and wins. Renders the spans
 *  only, so the host keeps its own line element; the host sets the palette
 *  with the `--code-*` variables. CodeSnippet, SnippetCodeBlock, DiffView,
 *  AiCodeReview and AgentAttempts use it. */
export function CodeLine({ tokens }: { tokens: readonly CodeToken[] }) {
  return (
    <>
      {tokens.map((token, i) => (
        <span key={i} className={tokenClass(token)} style={token.color ? { color: token.color } : undefined}>
          {token.content}
        </span>
      ))}
    </>
  );
}
