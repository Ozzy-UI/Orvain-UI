import { forwardRef, type HTMLAttributes, type ReactNode } from 'react';
import { clsx } from 'clsx';
import { enCommon, enEditorCodeSnippet } from '@orvain/utils';
import { iconCopySquares } from '@orvain/icons';
import { Badge } from '../Badge';
import { DiffStat } from '../DiffStat';
import { FileTypeIcon } from '../FileTypeIcon';
import { FlatButton } from '../FlatButton';
import { IconBase } from '../Icon/IconBase';
import { SegmentedControl } from '../SegmentedControl';
import { Text } from '../Text';
import { useMessages } from '../../internal/useMessages';
import styles from '@orvain/styles/components/CodeHeader/CodeHeader.module.css';

/** One option of the header's switch (Code / Diff). */
export interface CodeHeaderView {
  value: string;
  label: string;
}

export interface CodeHeaderProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children'> {
  /** File name beside the icon ("Counter.tsx"). The icon follows its extension. */
  fileName?: string | undefined;
  /** Language shown as a soft pill badge ("TypeScript"), in normal case. */
  language?: string | undefined;
  /** With `deletions`: the diff stat (`+N −M`) after the name. Give either or both. */
  additions?: number | undefined;
  /** With `additions`: lines removed. */
  deletions?: number | undefined;
  /** Hides the file icon. */
  hideIcon?: boolean | undefined;
  /** Options of a pill switch at the end of the bar (Code / Diff). Fewer than two draws no switch. */
  views?: CodeHeaderView[] | undefined;
  /** The selected view (controlled). Pair with `onViewChange`. */
  view?: string | undefined;
  /** The view selected at first when uncontrolled. Defaults to the first. */
  defaultView?: string | undefined;
  /** The reader picked another view. */
  onViewChange?: ((value: string) => void) | undefined;
  /** Accessible name of the switch. Default `editor.codeSnippet.view` ("View"). */
  viewsLabel?: string | undefined;
  /** Extra controls, after the switch and before Copy. */
  actions?: ReactNode | undefined;
  /** Text the Copy button puts on the clipboard (a function is read at click time). Unset: no Copy button. */
  copy?: string | (() => string) | undefined;
  /** Copy button label. Default `common.copy` ("Copy"). */
  copyLabel?: string | undefined;
  /** Accessible name of the Copy button, when the label alone is not enough ("Copy Counter.tsx"). Default: the label, with the file name when there is one. */
  copyAriaLabel?: string | undefined;
  /** Copy button label while the copy shows. Default `common.copied` ("Copied"). */
  copiedLabel?: string | undefined;
  /** After the text went to the clipboard. */
  onCopied?: ((value: string) => void) | undefined;
}

/**
 * CodeHeader — the bar on top of a code view: file icon, file name, language
 * badge, diff stat, then a Code / Diff pill switch, extra actions and the Copy
 * button. Used by CodeSnippet and the Snippet code block. Sizes, padding and
 * ink can be set through the `--code-header-*` variables on `className`.
 */
export const CodeHeader = forwardRef<HTMLDivElement, CodeHeaderProps>(
  (
    {
      fileName,
      language,
      additions,
      deletions,
      hideIcon = false,
      views,
      view,
      defaultView,
      onViewChange,
      viewsLabel,
      actions,
      copy,
      copyLabel,
      copyAriaLabel,
      copiedLabel,
      onCopied,
      className,
      ...rest
    },
    ref,
  ) => {
    const t = useMessages(enCommon, enEditorCodeSnippet);
    const label = copyLabel ?? t('common.copy');
    const doneLabel = copiedLabel ?? t('common.copied');
    const hasStat = additions !== undefined || deletions !== undefined;
    const hasViews = !!views && views.length > 1;
    const hasEnd = hasViews || actions != null || copy !== undefined;
    return (
      <div ref={ref} className={clsx(styles.root, className)} {...rest}>
        <div className={styles.title}>
          {fileName && !hideIcon && <FileTypeIcon className={styles.icon} type={fileName} size={20} />}
          {fileName && (
            <Text as="p" size="inherit" weight="inherit" leading="inherit" tone="inherit" family="inherit" truncate fullTextOnHover className={styles.fileName}>
              {fileName}
            </Text>
          )}
          {language && <Badge className={styles.language} appearance="soft" intent="neutral" pill size="2xs" label={language} />}
          {hasStat && <DiffStat className={styles.stat} additions={additions ?? 0} deletions={deletions ?? 0} />}
        </div>
        {hasEnd && (
          <div className={styles.actions}>
            {hasViews && (
              <SegmentedControl
                size="2xs"
                pill
                fit="content"
                fullWidth={false}
                aria-label={viewsLabel ?? t('editor.codeSnippet.view')}
                items={views.map((v) => ({ value: v.value, label: v.label }))}
                {...(view !== undefined ? { value: view } : {})}
                {...(defaultView !== undefined ? { defaultValue: defaultView } : {})}
                onValueChange={(next) => onViewChange?.(next)}
              />
            )}
            {actions}
            {copy !== undefined && (
              <FlatButton
                className={styles.copy}
                variant="secondary"
                intent="neutral"
                size="xs"
                pill
                leftIcon={false}
                rightIcon={false}
                swapLeftIcon={<IconBase icon={iconCopySquares} size={14} />}
                copy={copy}
                doneLabel={doneLabel}
                {...(onCopied ? { onCopied } : {})}
                {...(copyAriaLabel ? { 'aria-label': copyAriaLabel } : fileName ? { 'aria-label': t('editor.codeSnippet.labelWithFile', { label, fileName }) } : {})}
              >
                {label}
              </FlatButton>
            )}
          </div>
        )}
      </div>
    );
  },
);

CodeHeader.displayName = 'CodeHeader';
