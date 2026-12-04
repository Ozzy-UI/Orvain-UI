import type { HTMLAttributes, ReactNode } from 'react';
import { clsx } from 'clsx';
import { Card } from '../../../Card';
import { styles } from './styles';

const WIDTH = { 400: styles.w400, 440: styles.w440, 460: styles.w460, 480: styles.w480, 540: styles.w540, 560: styles.w560, 580: styles.w580, 760: styles.w760, 776: styles.w776, 420: styles.w420, 524: styles.w524, 600: styles.w600, 620: styles.w620, 683: styles.w683, 780: styles.w780 } as const;
export type PanelWidth = keyof typeof WIDTH;

/** The block's one white panel (a Card): no outer stroke, a top highlight and a quiet lift. */
export interface PanelProps extends HTMLAttributes<HTMLElement> {
  /** Max width of the card, in px. */
  width: 400 | 420 | 440 | 460 | 480 | 524 | 540 | 560 | 580 | 600 | 620 | 683 | 760 | 776 | 780;
  className?: string | undefined;
  children: ReactNode;
}

export function Panel({ width, className, children, ...rest }: PanelProps) {
  return (
    <div className={clsx(styles.root, className)}>
      <Card as="section" variant="flat" padding="none" className={clsx(styles.panel, WIDTH[width])} {...rest}>
        {children}
      </Card>
    </div>
  );
}
