import { forwardRef, useId, type CSSProperties, type HTMLAttributes, type ReactNode } from 'react';
import { clsx } from 'clsx';
import { enCommon } from '@orvain/utils';
import { useMessages } from '../../../../internal/useMessages';
import { FlatButton } from '../../../FlatButton';
import { useControllableState } from '../../../../internal/useControllableState';
import { MentionChip } from './MentionChip';
import styles from '@orvain/styles/components/blocks/data/TimelineParts/QuoteBlock.module.css';

/** A piece of a quote: text, or `{ mention }` for an inline @name. */
export type QuotePart = string | { mention: string };

export interface QuoteBlockProps extends Omit<HTMLAttributes<HTMLQuoteElement>, 'children'> {
  /** The quote as text and mentions. Use `children` for anything else. */
  parts?: QuotePart[];
  children?: ReactNode;
  /** Who said it, under the text. */
  cite?: ReactNode;
  /** Adds a "Show more" toggle that clamps the text to `lines`. Default false. */
  expandable?: boolean;
  /** Lines kept while closed. Default 3. */
  lines?: number;
  /** Controlled: the full text shows. */
  expanded?: boolean | undefined;
  /** Uncontrolled starting state. Default false. */
  defaultExpanded?: boolean;
  onExpandedChange?: (expanded: boolean) => void;
  moreLabel?: string;
  lessLabel?: string;
}

/**
 * QuoteBlock — a quoted message on a surface-softer panel with a neutral bar at the start.
 * Mentions inside are MentionChips; an optional "Show more" opens a clamped text.
 */
export const QuoteBlock = forwardRef<HTMLQuoteElement, QuoteBlockProps>(
  (
    {
      parts,
      children,
      cite,
      expandable = false,
      lines = 3,
      expanded: expandedProp,
      defaultExpanded = false,
      onExpandedChange,
      moreLabel,
      lessLabel,
      className,
      style,
      ...rest
    },
    ref,
  ) => {
    const t = useMessages(enCommon);
    const textId = useId();
    const [expanded, setExpanded] = useControllableState({
      value: expandedProp,
      defaultValue: defaultExpanded,
      onChange: onExpandedChange,
      name: 'QuoteBlock expanded',
    });
    const clamped = expandable && !expanded;
    return (
      <blockquote
        ref={ref}
        {...rest}
        className={clsx(styles.root, className)}
        style={{ '--quote-lines': lines, ...style } as CSSProperties}
      >
        <p id={textId} className={clsx(styles.text, clamped && styles.clamped)}>
          {parts?.map((part, i) =>
            typeof part === 'string' ? part : <MentionChip key={i} name={part.mention} />,
          )}
          {children}
        </p>
        {cite ? <cite className={styles.cite}>{cite}</cite> : null}
        {expandable ? (
          <FlatButton
            variant="quiet"
            intent="neutral"
            size="3xs"
            pill
            leftIcon={false}
            rightIcon={false}
            aria-expanded={expanded}
            aria-controls={textId}
            onClick={() => setExpanded(!expanded)}
          >
            {expanded ? (lessLabel ?? t('common.showLess')) : (moreLabel ?? t('common.showMore'))}
          </FlatButton>
        ) : null}
      </blockquote>
    );
  },
);
QuoteBlock.displayName = 'QuoteBlock';
