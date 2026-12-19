import {
  Fragment,
  forwardRef,
  useMemo,
  type HTMLAttributes,
  type ReactNode,
  type Ref,
} from 'react';
import { clsx } from 'clsx';
import {
  inferCodeLanguage,
  tokenizeCode,
  type CodeLanguage,
  type CodeToken,
  enCommon,
  enEditorCodeSnippet,
} from '@orvain/utils';
import { ChartState } from '../Chart/ChartState';
import { Skeleton } from '../Skeleton';
import { VisuallyHidden } from '../VisuallyHidden';
import { CodeHeader, type CodeHeaderProps } from '../CodeHeader';
import type { CSSProperties } from 'react';
import { useMessages } from '../../internal/useMessages';
import { CodeLine } from '../../internal/CodeLine';
import styles from '@orvain/styles/components/CodeSnippet/CodeSnippet.module.css';

export type CodeSnippetTheme = 'light' | 'dark';
/** Code size for every appearance: `sm` 12px on 20px rows, `md` 13px on 22px rows. */
export type CodeSnippetSize = 'sm' | 'md';
/** `framed`: one white card (default). `flush`: rows with no frame and no fill, for code inside a block. */
export type CodeSnippetAppearance = 'framed' | 'flush';
/** A row's role in a diff: unchanged, added, removed, or a hunk header (`@@ … @@`). */
export type CodeSnippetLineKind = 'context' | 'add' | 'del' | 'hunk';
/** A row's state (`data-state`): `hover` is the hover wash held on (the keyboard-active row), `selected` and `highlighted` add the soft wash, a 2px ink bar in the gutter and the number in ink. */
export type CodeSnippetLineState = 'hover' | 'selected' | 'highlighted';
export type { CodeLanguage as CodeSnippetLanguage, CodeToken as CodeSnippetToken };

/** One row of `lines`. */
export interface CodeSnippetLine {
  /** The line's text (no newline). Tokenized with the snippet's language, except a hunk header. */
  text: string;
  /** Diff role: `add` / `del` rows take a wash and a +/− sign (with `diff`), a `hunk` row a muted wash. Default `context`. */
  kind?: CodeSnippetLineKind | undefined;
  /** The number in the number column. Unset: counted from `startLineNumber` (hunk headers skipped); `null` leaves the cell empty. */
  number?: number | string | null | undefined;
  /** The old file's number: with `diff`, a line that has one adds a second column before `number`. */
  oldNumber?: number | string | null | undefined;
  /** Pre-tokenized text (skips the tokenizer for this line). */
  tokens?: CodeToken[] | undefined;
  /** Custom content for the text cell (e.g. changed words marked); wins over `tokens`. */
  content?: ReactNode | undefined;
}

type DataAttributes = { [key: `data-${string}`]: string | number | boolean | undefined };
/** Props a host puts on an element of the snippet (handlers, roles, data attributes, a class, a ref). */
export type CodeSnippetElementProps<E extends HTMLElement = HTMLElement> = HTMLAttributes<E> & DataAttributes & { ref?: Ref<E> | undefined };

/** Parts of the built-in header: language badge, diff stat, Code / Diff switch, extra actions. See {@link CodeHeaderProps}. */
export type CodeSnippetHeaderProps = Pick<
  CodeHeaderProps,
  'language' | 'additions' | 'deletions' | 'hideIcon' | 'views' | 'view' | 'defaultView' | 'viewsLabel'
>;

export interface CodeSnippetProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children'> {
  /** Source code shown in the snippet and written to the clipboard by Copy. Optional with `lines` (their text joined by newlines). */
  code?: string | undefined;
  /** `framed` (default): one white card, a hairline, the code on a soft area. `flush`: no frame and no fill, for code inside a block; it takes a block's own sizes and colours from the `--cs-*` variables. */
  appearance?: CodeSnippetAppearance | undefined;
  /** Code size for every appearance: `sm` 12px on 20px rows, `md` 13px on 22px rows (default). The font is always the mono face. */
  size?: CodeSnippetSize | undefined;
  /** Structured rows instead of `code`: per-line diff kind, numbers, custom content and a lead control. */
  lines?: CodeSnippetLine[] | undefined;
  /** Diff lines: a +/− sign column, and the add / delete washes from each line's `kind`. Lines with an `oldNumber` also get the old number column. */
  diff?: boolean | undefined;
  /** Lines react to the pointer (hover wash) and can take a `selected` / `highlighted` state. Draws the rows layout. */
  selectable?: boolean | undefined;
  /** Numbers (as shown in the number column) of the selected lines: wash, a 2px ink bar in the gutter and the number in ink. A `data-state` from `lineProps` wins. */
  selectedLines?: number[] | undefined;
  /** Numbers of the highlighted lines (same look as selected). */
  highlightedLines?: number[] | undefined;
  /** Custom header in place of the built-in CodeHeader (rendered as given, above the code). */
  header?: ReactNode | undefined;
  /** Parts of the built-in header: language badge, diff stat, Code / Diff switch and extra actions. */
  headerProps?: CodeSnippetHeaderProps | undefined;
  /** Extra controls in the built-in header, after the switch and before Copy. */
  actions?: ReactNode | undefined;
  /** The reader picked another view in the header's Code / Diff switch. */
  onViewChange?: ((value: string) => void) | undefined;
  /** A control at a row's start (e.g. a "comment on this line" button), positioned by the host: return a node, or nothing. */
  renderLead?: ((index: number, line: CodeSnippetLine) => ReactNode) | undefined;
  /** An annotation row under a line (a review comment, a composer): return a node, or nothing for no row. */
  renderAnnotation?: ((index: number, line: CodeSnippetLine) => ReactNode) | undefined;
  /** Props for a line's row (a class, handlers, data attributes, a role). `data-state` sets the row's state. */
  lineProps?: ((index: number, line: CodeSnippetLine) => CodeSnippetElementProps | undefined) | undefined;
  /** Props for the scrolling code region (role, label, tab stop, handlers, a class, a ref); they win over the defaults. */
  regionProps?: CodeSnippetElementProps | undefined;
  /** Props for the element that holds the rows (e.g. a listbox role and its keys, a ref). */
  linesProps?: CodeSnippetElementProps | undefined;
  /** Expose the rows as a table (row / cell roles), for a diff read line by line. Give the region `role: 'table'` and a label. */
  table?: boolean | undefined;
  /** Language for the built-in tokenizer. Inferred from `fileName` when omitted. */
  language?: CodeLanguage;
  /** File name shown in the header ("Counter.tsx"). */
  fileName?: string;
  /** Unset (default): follows the page theme. `light` / `dark` fix the look whatever the page theme (`data-theme` on the root). */
  theme?: CodeSnippetTheme;
  /** The built-in header (CodeHeader: file icon, name, Copy). */
  showHeader?: boolean;
  /** The Copy button of the built-in header. */
  showCopyButton?: boolean;
  /** Pre-tokenized lines (e.g. from Shiki `codeToTokensBase`). Skips the built-in tokenizer. */
  tokens?: CodeToken[][];
  /** Custom highlighter: return token lines for `code` (Shiki, Prism…). Ignored when `tokens` is set. */
  highlight?: (code: string, language: CodeLanguage) => CodeToken[][];
  /** Copy button label. Default `common.copy` ("Copy"). */
  copyLabel?: string;
  /** Accessible name of the Copy button (default: the label with the file name). */
  copyAriaLabel?: string;
  /** Copy button label while the "copied" feedback shows. Default `common.copied` ("Copied"). */
  copiedLabel?: string;
  /** Accessible name of the scrollable code region. Default `editor.codeSnippet.fileCode` ("`fileName` code"), or `editor.codeSnippet.code` ("Code") without a file name. */
  codeLabel?: string;
  /** Called after the code was written to the clipboard. */
  onCopyCode?: (code: string) => void;
  /** Show the line-number column. */
  showLineNumbers?: boolean;
  /** Number of the first line. */
  startLineNumber?: number;
  /** Wrap long lines inside the box instead of scrolling horizontally. */
  wrapLines?: boolean;
  /** `ready` (default), or `loading`, `empty` and `error`: the shared in-block state in place of the code, under the header. */
  state?: 'ready' | 'loading' | 'empty' | 'error' | undefined;
  /** The Retry pill of the `error` and `empty` states shows when this is set. */
  onRetry?: (() => void) | undefined;
}

export const CodeSnippet = forwardRef<HTMLDivElement, CodeSnippetProps>(
  (
    {
      code: codeProp,
      appearance = 'framed',
      size = 'md',
      lines: lineItems,
      diff = false,
      selectable = false,
      selectedLines,
      highlightedLines,
      header,
      headerProps,
      actions,
      onViewChange,
      renderLead,
      renderAnnotation,
      lineProps,
      regionProps,
      linesProps,
      table = false,
      language,
      fileName,
      theme,
      showHeader = true,
      showCopyButton = true,
      tokens,
      highlight,
      copyLabel,
      copyAriaLabel,
      copiedLabel,
      codeLabel,
      onCopyCode,
      showLineNumbers = true,
      startLineNumber = 1,
      wrapLines = false,
      state = 'ready',
      onRetry,
      className,
      style,
      ...rest
    },
    ref,
  ) => {
    const t = useMessages(enCommon, enEditorCodeSnippet);
    const lang = language ?? inferCodeLanguage(fileName);
    const code = codeProp ?? (lineItems ? lineItems.map((l) => l.text).join('\n') : '');
    const flush = appearance === 'flush';
    const rowsLayout = flush || !!lineItems || diff || !!renderAnnotation || selectable || !!selectedLines || !!highlightedLines;
    const lines = useMemo(() => {
      if (lineItems) return lineItems.map((l) => l.tokens ?? (l.kind === 'hunk' ? [{ content: l.text }] : (tokenizeCode(l.text, lang)[0] ?? [])));
      return tokens ?? (highlight ? highlight(code, lang) : tokenizeCode(code, lang));
    }, [lineItems, tokens, highlight, code, lang]);

    const showOld = diff && !!lineItems?.some((l) => l.oldNumber !== undefined && l.oldNumber !== null);
    const digits = useMemo(() => {
      let widest = String(startLineNumber + lines.length - 1).length;
      for (const l of lineItems ?? []) {
        widest = Math.max(widest, String(l.number ?? '').length, String(l.oldNumber ?? '').length);
      }
      return Math.max(2, widest);
    }, [lineItems, lines.length, startLineNumber]);
    const regionLabel = codeLabel ?? (fileName ? t('editor.codeSnippet.fileCode', { fileName }) : t('editor.codeSnippet.code'));
    const builtInHeader = header == null && showHeader;
    /* A flush snippet that wraps has nothing to scroll: no extra tab stop. */
    const scrollable = !(flush && wrapLines);
    const cellRole = table ? 'cell' : undefined;

    const stateOf = (number: number | string | null): CodeSnippetLineState | undefined => {
      if (number === null) return undefined;
      const n = Number(number);
      if (selectedLines?.includes(n)) return 'selected';
      if (highlightedLines?.includes(n)) return 'highlighted';
      return undefined;
    };

    const renderRows = () => {
      let counted = startLineNumber - 1;
      return lines.map((lineTokens, index) => {
        const item: CodeSnippetLine = lineItems?.[index] ?? { text: lineTokens.map((tk) => tk.content).join('') };
        const kind = item.kind ?? 'context';
        if (kind !== 'hunk') counted += 1;
        const number = item.number !== undefined ? item.number : kind === 'hunk' ? null : counted;
        const extra = lineProps?.(index, item);
        const annotation = renderAnnotation?.(index, item);
        const content =
          item.content !== undefined
            ? item.content
            : kind === 'hunk'
              ? item.text
              : item.text
                ? <CodeLine tokens={lineTokens} />
                : ' ';
        return (
          <Fragment key={index}>
            <span
              role={table ? 'row' : undefined}
              data-kind={kind}
              data-state={stateOf(number)}
              {...extra}
              className={clsx(styles.row, extra?.className)}
            >
              {renderLead?.(index, item)}
              {showLineNumbers && showOld && (
                <span className={styles.num} role={cellRole} aria-hidden={table ? undefined : true}>
                  {item.oldNumber ?? ''}
                </span>
              )}
              {showLineNumbers && (
                <span className={styles.num} role={cellRole} aria-hidden={table ? undefined : true}>
                  {number ?? ''}
                </span>
              )}
              {diff && (
                <span className={styles.sign} role={cellRole} aria-hidden="true">
                  {kind === 'add' ? '+' : kind === 'del' ? '−' : ''}
                </span>
              )}
              <span className={styles.text} role={cellRole}>
                {content}
              </span>
            </span>
            {annotation != null && annotation !== false && <span className={styles.annotation}>{annotation}</span>}
          </Fragment>
        );
      });
    };

    return (
      <div
        ref={ref}
        className={clsx(
          styles.root,
          flush && styles.flush,
          rowsLayout && styles.rows,
          selectable && styles.selectable,
          !showHeader && header == null && styles.headless,
          wrapLines && styles.wrap,
          className,
        )}
        style={{ '--cs-digits': digits, ...style } as CSSProperties}
        data-theme={theme}
        data-appearance={appearance}
        data-size={size}
        {...rest}
      >
        {header}
        {builtInHeader && (
          <CodeHeader
            fileName={fileName}
            {...headerProps}
            actions={actions}
            onViewChange={onViewChange}
            {...(showCopyButton && state === 'ready'
              ? {
                  copy: code,
                  copyLabel,
                  copyAriaLabel,
                  copiedLabel,
                  onCopied: (value: string) => onCopyCode?.(value),
                }
              : {})}
          />
        )}

        {state !== 'ready' ? (
          <div className={styles.body}>
            {state === 'loading' ? (
              <div className={clsx(styles.state, styles.loading)} role="status" aria-busy="true">
                <VisuallyHidden>{t('common.loading')}</VisuallyHidden>
                <Skeleton shape="text" lines={6} />
              </div>
            ) : (
              <ChartState illustration="files-filled-floor" className={styles.state} state={state} family="lines" name={fileName} retry={!!onRetry} onRetry={onRetry} />
            )}
          </div>
        ) : (
        <div className={styles.body}>
          <div
            {...(scrollable ? { role: 'region', 'aria-label': regionLabel, tabIndex: 0 } : {})}
            {...(regionProps as CodeSnippetElementProps<HTMLDivElement> | undefined)}
            className={clsx(styles.scroll, regionProps?.className)}
          >
            <pre className={styles.pre} role={table ? 'none' : undefined}>
              <code
                role={table ? 'none' : undefined}
                {...linesProps}
                className={clsx(styles.code, linesProps?.className)}
              >
                {rowsLayout
                  ? renderRows()
                  : lines.map((line, index) => (
                      <Fragment key={index}>
                        <span className={styles.line}>
                          {showLineNumbers && (
                            <span
                              className={styles.lineNumber}
                              data-line={startLineNumber + index}
                              aria-hidden="true"
                            />
                          )}
                          <span className={styles.lineContent}>
                            <CodeLine tokens={line} />
                          </span>
                        </span>
                        {/* Real newline: a manual selection copies the code verbatim. */}
                        {index < lines.length - 1 ? '\n' : null}
                      </Fragment>
                    ))}
              </code>
            </pre>
          </div>
        </div>
        )}
      </div>
    );
  },
);

CodeSnippet.displayName = 'CodeSnippet';
