import { forwardRef, type HTMLAttributes } from 'react';
import { clsx } from 'clsx';
import { Badge } from '../Badge';
import { MediaBadge } from '../MediaBadge';
import { Text } from '../Text';
import styles from '@orvain/styles/components/ChapterMarker/ChapterMarker.module.css';

export interface ChapterMarkerProps extends Omit<HTMLAttributes<HTMLSpanElement>, 'children'> {
  /** The chapter's number (1 is the first). */
  number: number;
  /** The chapter's name. */
  label: string;
  /** The chapter playing now: ink, with a filled number. */
  current?: boolean | undefined;
  /** Sits on a picture: the number is a MediaBadge on the glass. */
  onMedia?: boolean | undefined;
}

/**
 * ChapterMarker — a chapter's number bubble and name. One part for the wave's
 * markers, the video chapter chip, the chapter cards and the scrubber names.
 */
export const ChapterMarker = forwardRef<HTMLSpanElement, ChapterMarkerProps>(({ number, label, current = false, onMedia = false, className, ...rest }, ref) => (
  <span ref={ref} aria-current={current ? 'step' : undefined} data-current={current ? '' : undefined} {...rest} className={clsx(styles.root, className)}>
    {onMedia ? (
      <MediaBadge strong={current}>{number}</MediaBadge>
    ) : (
      <Badge appearance={current ? 'fill' : 'soft'} intent={current ? 'black' : 'neutral'} pill size="2xs" type="numberOnly" label={number} />
    )}
    <Text as="span" size={12} weight={current ? 'medium' : 'regular'} tone={onMedia ? 'inherit' : current ? 'primary' : 'secondary'} truncate>
      {label}
    </Text>
  </span>
));
ChapterMarker.displayName = 'ChapterMarker';
