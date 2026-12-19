import { forwardRef, type HTMLAttributes } from 'react';
import { clsx } from 'clsx';
import type { LogoName } from '@orvain/assets';
import { SourceTile } from '../../../../internal/SourceTile';
import { Badge } from '../../../Badge';
import styles from '@orvain/styles/components/blocks/ai/AiSourceStack/AiSourceStack.module.css';

/** One source in the stack. */
export interface AiSourceStackItem {
  key?: string | undefined;
  /** Its app logo (`github`, `slack`...). */
  app?: LogoName | undefined;
  /** Without an app: the first letter on a light tile (the site or title). */
  monogram?: string | undefined;
}

export interface AiSourceStackProps extends Omit<HTMLAttributes<HTMLSpanElement>, 'children'> {
  /** The sources, in order. */
  sources: ReadonlyArray<AiSourceStackItem>;
  /** How many tiles are lit (read so far); the rest are not drawn yet. Default all. */
  lit?: number | undefined;
  /** Tiles shown before "+N". Default 4. */
  max?: number | undefined;
  /** Tile size: `xs` 18px (in a line) or `sm` 24px (a header). Default `xs`. */
  size?: 'xs' | 'sm' | undefined;
  /** Spread the overlap shut, as on hover (the panel the stack belongs to is open). */
  open?: boolean | undefined;
  /** Names the stack ("6 sites"). Without it the stack is decorative and hidden from assistive tech. */
  label?: string | undefined;
}

/**
 * AiSourceStack — overlapping app or site tiles for the sources an answer used.
 * `lit` adds the tiles one by one as sources are read; the tiles beyond `max`
 * fold into a soft "+N" badge. Hover, focus within or `open` closes the overlap.
 * The stack of the search, tool-call, context and memory blocks.
 */
export const AiSourceStack = forwardRef<HTMLSpanElement, AiSourceStackProps>(
  ({ sources, lit, max = 4, size = 'xs', open, label, className, ...rest }, ref) => {
    const shown = sources.slice(0, max);
    const extra = sources.length - shown.length;
    const on = lit ?? sources.length;
    return (
      <span
        ref={ref}
        className={clsx(styles.root, className)}
        data-size={size}
        data-open={open ? '' : undefined}
        {...(label ? { role: 'img', 'aria-label': label } : { 'aria-hidden': true })}
        {...rest}
      >
        {shown.slice(0, on).map((s, i) => (
          <span key={s.key ?? i} className={styles.slot}>
            <SourceTile app={s.app} monogram={s.monogram} size={size} />
          </span>
        ))}
        {extra > 0 && on > 0 && (
          <Badge className={styles.more} size="2xs" intent="neutral" appearance="soft" pill>
            {`+${extra}`}
          </Badge>
        )}
      </span>
    );
  },
);
AiSourceStack.displayName = 'AiSourceStack';
