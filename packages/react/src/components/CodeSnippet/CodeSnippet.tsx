import {
  Fragment,
  forwardRef,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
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
import { IconBase } from '../Icon/IconBase';
import { iconCheck, iconCopySquares } from '@orvain/icons';
import { FlatButton } from '../FlatButton';
import { useMessages } from '../../internal/useMessages';
import { CodeLine } from '../../internal/CodeLine';
import styles from '@orvain/styles/components/CodeSnippet/CodeSnippet.module.css';

export type CodeSnippetTheme = 'light' | 'dark';
export type CodeSnippetRadius = 'rounded' | 'minimal';
/** `framed`: the Figma card (default). `flush`: small monospace rows with no frame, for code inside a block. */
export type CodeSnippetAppearance = 'framed' | 'flush';
/** A row's role in a diff: unchanged, added, removed, or a hunk header (`@@ … @@`). */
export type CodeSnippetLineKind = 'context' | 'add' | 'del' | 'hunk';
export type { CodeLanguage as CodeSnippetLanguage, CodeToken as CodeSnippetToken };

/** One row of `lines`. */
export interface CodeSnippetLine {
  /** The line's text (no newline). Tokenized with the snippet's language, except a hunk header. */
  text: string;
  /** Diff role: `add` / `del` rows take a wash and a +/− sign (with `diff`), a `hunk` row a muted wash. Default `context`. */
  kind?: CodeSnippetLineKind | undefined;
  /** The number in the number column. Unset: counted from `startLineNumber` (hunk headers skipped); `null` leaves the cell empty. */
  number?: number | string | null | undefined;
  /** The old file's number, shown in a second column before `number` with `showOldLineNumbers`. */
  oldNumber?: number | string | null | undefined;
  /** Pre-tokenized text (skips the tokenizer for this line). */
  tokens?: CodeToken[] | undefined;
  /** Custom content for the text cell (e.g. changed words marked); wins over `tokens`. */
  content?: ReactNode | undefined;
}

type DataAttributes = { [key: `data-${string}`]: string | number | boolean | undefined };
/** Props a host puts on an element of the snippet (handlers, roles, data attributes, a class, a ref). */
export type CodeSnippetElementProps<E extends HTMLElement = HTMLElement> = HTMLAttributes<E> & DataAttributes & { ref?: Ref<E> | undefined };

export interface CodeSnippetProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children'> {
  /** Source code shown in the snippet and written to the clipboard by Copy. Optional with `lines` (their text joined by newlines). */
  code?: string | undefined;
  /** `framed` (default): the Figma card. `flush`: no frame, small monospace rows (13 / 22) that take a block's own sizes and colours from the `--cs-*` variables. */
  appearance?: CodeSnippetAppearance | undefined;
  /** Structured rows instead of `code`: per-line diff kind, numbers, custom content and a lead control. */
  lines?: CodeSnippetLine[] | undefined;
  /** Diff lines: a +/− sign column, and the add / delete washes from each line's `kind`. */
  diff?: boolean | undefined;
  /** A second number column with each line's `oldNumber` (a diff's old and new numbers). */
  showOldLineNumbers?: boolean | undefined;
  /** Custom header in place of the file name + Copy row (rendered as given, above the code). */
  header?: ReactNode | undefined;
  /** Extra controls in the built-in header, before Copy. */
  headerActions?: ReactNode | undefined;
  /** A control at a row's start (e.g. a "comment on this line" button), positioned by the host: return a node, or nothing. */
  renderLead?: ((index: number, line: CodeSnippetLine) => ReactNode) | undefined;
  /** An annotation row under a line (a review comment, a composer): return a node, or nothing for no row. */
  renderAnnotation?: ((index: number, line: CodeSnippetLine) => ReactNode) | undefined;
  /** Props for a line's row (a class, handlers, data attributes, a role). */
  lineProps?: ((index: number, line: CodeSnippetLine) => CodeSnippetElementProps | undefined) | undefined;
  /** Props for the scrolling code region (role, label, tab stop, handlers, a class, a ref); they win over the defaults. */
  regionProps?: CodeSnippetElementProps | undefined;
  /** Props for the element that holds the rows (e.g. a listbox role and its keys, a ref). */
  linesProps?: CodeSnippetElementProps | undefined;
  /** Expose the rows as a table (row / cell roles), for a diff read line by line. Give the region `role: 'table'` and a label. */
  table?: boolean | undefined;
  /** Language for the built-in tokenizer. Inferred from `fileName` when omitted. */
  language?: CodeLanguage;
  /** File name shown in the header (Figma "Counter.tsx"). */
  fileName?: string;
  /** Figma "🎨 Theme" axis. Unset (default): follows the page theme (light page = Theme=Light, dark page = Figma's Theme=Dark values); `light` / `dark` fix the look whatever the page theme. */
  theme?: CodeSnippetTheme;
  /** Figma "🧩 Radius" axis — Rounded card with an inset code box, or Minimal full-bleed. */
  radius?: CodeSnippetRadius;
  /** Figma `header` toggle — file name + Copy row. */
  showHeader?: boolean;
  /** Figma `button` toggle — the Copy button. */
  showCopyButton?: boolean;
  /** Pre-tokenized lines (e.g. from Shiki `codeToTokensBase`). Skips the built-in tokenizer. */
  tokens?: CodeToken[][];
  /** Custom highlighter: return token lines for `code` (Shiki, Prism…). Ignored when `tokens` is set. */
  highlight?: (code: string, language: CodeLanguage) => CodeToken[][];
  /** Render prop for one line's content (line numbers stay built in). */
  renderLine?: (tokens: CodeToken[], index: number) => ReactNode;
  /** Copy button label. Default `common.copy` ("Copy"). */
  copyLabel?: string;
  /** Copy button label while the "copied" feedback shows. Default `common.copied` ("Copied"). */
  copiedLabel?: string;
  /** Text announced to screen readers after a successful copy. Default `editor.codeSnippet.copiedAnnouncement` ("Code copied to clipboard"). */
  copiedAnnouncement?: string;
  /** How long the "Copied" feedback stays, in ms. */
  copiedDuration?: number;
  /** Accessible name of the scrollable code region. Default `editor.codeSnippet.fileCode` ("`fileName` code"), or `editor.codeSnippet.code` ("Code") without a file name. */
  codeLabel?: string;
  /** Called after the code was written to the clipboard. */
  onCopyCode?: (code: string) => void;
  /** Fixed-width (monospace) code font so indents line up. Figma's Satoshi stays the default. */
  monospace?: boolean;
  /** Show the line-number column. */
  showLineNumbers?: boolean;
  /** Number of the first line. */
  startLineNumber?: number;
  /** Wrap long lines inside the box instead of scrolling horizontally. */
  wrapLines?: boolean;
  /** The drop shadows Figma draws on the light Copy button and the file dot.
   *  `false` keeps them flat (the Copy button keeps its ring), for pages
   *  without shadows. Default `true`. */
  shadow?: boolean;
}

async function writeClipboard(text: string): Promise<boolean> {
  try {
    if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    /* fall through to the legacy path */
  }
  if (typeof document === 'undefined') return false;
  const area = document.createElement('textarea');
  area.value = text;
  area.setAttribute('readonly', '');
  area.style.position = 'fixed';
  area.style.opacity = '0';
  document.body.appendChild(area);
  area.select();
  let ok: boolean;
  try {
    ok = document.execCommand('copy');
  } catch {
    ok = false;
  }
  area.remove();
  return ok;
}

export const CodeSnippet = forwardRef<HTMLDivElement, CodeSnippetProps>(
  (
    {
      code: codeProp,
      appearance = 'framed',
      lines: lineItems,
      diff = false,
      showOldLineNumbers = false,
      header,
      headerActions,
      renderLead,
      renderAnnotation,
      lineProps,
      regionProps,
      linesProps,
      table = false,
      language,
      fileName,
      theme,
      radius = 'rounded',
      showHeader = true,
      showCopyButton = true,
      tokens,
      highlight,
      renderLine,
      copyLabel: copyLabelProp,
      copiedLabel: copiedLabelProp,
      copiedAnnouncement: copiedAnnouncementProp,
      copiedDuration = 2000,
      codeLabel,
      onCopyCode,
      monospace = false,
      showLineNumbers = true,
      startLineNumber = 1,
      wrapLines = false,
      shadow = true,
      className,
      style,
      ...rest
    },
    ref,
  ) => {
    const t = useMessages(enCommon, enEditorCodeSnippet);
    const copyLabel = copyLabelProp ?? t('common.copy');
    const copiedLabel = copiedLabelProp ?? t('common.copied');
    const copiedAnnouncement = copiedAnnouncementProp ?? t('editor.codeSnippet.copiedAnnouncement');
    const lang = language ?? inferCodeLanguage(fileName);
    const code = codeProp ?? (lineItems ? lineItems.map((l) => l.text).join('\n') : '');
    const flush = appearance === 'flush';
    const rowsLayout = flush || !!lineItems || diff || !!renderAnnotation;
    const lines = useMemo(() => {
      if (lineItems) return lineItems.map((l) => l.tokens ?? (l.kind === 'hunk' ? [{ content: l.text }] : (tokenizeCode(l.text, lang)[0] ?? [])));
      return tokens ?? (highlight ? highlight(code, lang) : tokenizeCode(code, lang));
    }, [lineItems, tokens, highlight, code, lang]);

    const [copied, setCopied] = useState(false);
    const timer = useRef<ReturnType<typeof setTimeout>>();
    useEffect(() => () => clearTimeout(timer.current), []);

    const handleCopy = useCallback(async () => {
      const ok = await writeClipboard(code);
      if (!ok) return;
      onCopyCode?.(code);
      setCopied(true);
      clearTimeout(timer.current);
      timer.current = setTimeout(() => setCopied(false), copiedDuration);
    }, [code, copiedDuration, onCopyCode]);

    const digits = String(startLineNumber + lines.length - 1).length;
    const regionLabel = codeLabel ?? (fileName ? t('editor.codeSnippet.fileCode', { fileName }) : t('editor.codeSnippet.code'));
    const builtInHeader = header == null && showHeader;
    const copyShown = builtInHeader && showCopyButton;
    /* A flush snippet that wraps has nothing to scroll: no extra tab stop. */
    const scrollable = !(flush && wrapLines);
    const cellRole = table ? 'cell' : undefined;

    const copyButton = showCopyButton ? (
      <FlatButton
                    depth="raised"
                    className={styles.copyButton ?? ''}
                    variant={theme === 'dark' ? 'secondary' : 'primary'}
                    intent={theme === 'dark' ? 'inverseOnDark' : 'neutral'}
                    pill
                    rightIcon={false}
                    swapLeftIcon={
                      <IconBase
                        icon={copied ? iconCheck : iconCopySquares}
                        size={14}
                        strokeWidth={1.6}
                        className={clsx(styles.copyIcon, copied && styles.copyIconDone)}
                      />
                    }
                    {...(fileName ? { 'aria-label': t('editor.codeSnippet.labelWithFile', { label: copied ? copiedLabel : copyLabel, fileName }) } : {})}
                    onClick={handleCopy}
                  >
                    {copied ? copiedLabel : copyLabel}
                  </FlatButton>
    ) : null;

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
              : renderLine
                ? renderLine(lineTokens, index)
                : item.text
                  ? <CodeLine tokens={lineTokens} />
                  : ' ';
        return (
          <Fragment key={index}>
            <span
              role={table ? 'row' : undefined}
              data-kind={kind}
              {...extra}
              className={clsx(styles.row, extra?.className)}
            >
              {renderLead?.(index, item)}
              {showLineNumbers && showOldLineNumbers && (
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
          theme === 'dark' && styles.dark,
          radius === 'minimal' && styles.minimal,
          !showHeader && header == null && styles.headless,
          monospace && styles.monospace,
          wrapLines && styles.wrap,
          !shadow && styles.flat,
          className,
        )}
        style={{ '--cs-digits': Math.max(2, digits), ...style } as CSSProperties}
        data-theme={theme}
        data-radius={radius}
        data-appearance={appearance}
        {...rest}
      >
        {header}
        {builtInHeader && (
          <div className={styles.header}>
            <div className={styles.title}>
              <span className={styles.dot} aria-hidden="true" />
              {fileName && <p className={styles.fileName}>{fileName}</p>}
            </div>
            {headerActions != null ? (
              <div className={styles.headerActions}>
                {headerActions}
                {copyButton}
              </div>
            ) : (
              copyButton
            )}
          </div>
        )}

        <div className={styles.body}>
          <div className={styles.codeBox}>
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
                              {renderLine
                                ? renderLine(line, index)
                                : <CodeLine tokens={line} />}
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
        </div>

        {copyShown && (
          <span className={styles.srOnly} role="status" aria-live="polite">
            {copied ? copiedAnnouncement : ''}
          </span>
        )}
      </div>
    );
  },
);

CodeSnippet.displayName = 'CodeSnippet';
