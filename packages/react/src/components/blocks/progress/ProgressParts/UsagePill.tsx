import { iconFlag02, iconTarget02 } from '@orvain/icons';
import { type ReactNode } from 'react';
import styles from '@orvain/styles/components/blocks/progress/ProgressRanges/ProgressRanges.module.css';
import { Badge } from '../../../Badge';
import { ProgressGlyph } from './ProgressGlyph';

export interface UsagePillProps {
  over: boolean;
  children: ReactNode;
}

/** A status Badge: a flag when over the target, the target mark otherwise. Internal to the usage blocks. */
export function UsagePill({ over, children }: UsagePillProps) {
  if (over)
    return (
      <Badge intent="warning" appearance="soft" pill size="xs" type="leftIcon" leadingIcon={<ProgressGlyph glyph={iconFlag02} size={14} />}>
        {children}
      </Badge>
    );
  return (
    <Badge intent="neutral" appearance="plain" size="xs" type="leftIcon" className={styles.quiet} leadingIcon={<ProgressGlyph glyph={iconTarget02} size={14} />}>
      {children}
    </Badge>
  );
}
