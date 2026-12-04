import { type CSSProperties, type ReactNode } from 'react';
import { clsx } from 'clsx';
import { ColorRoot } from './ColorRoot';
import styles from '@orvain/styles/components/blocks/color/ColorKit/ColorKit.module.css';

export interface PanelProps { width: number; className?: string | undefined; children: ReactNode }

/** The outer panel every colour block sits in (radius 20, no stroke, a top highlight and a quiet lift). Internal. */
export function Panel({ width, className, children, ...rest }: PanelProps & React.HTMLAttributes<HTMLDivElement>) {
  return (
    <ColorRoot {...rest}>
      <div className={clsx(styles.panel, className)} style={{ ['--ck-width' as string]: `${width}px` } as CSSProperties}>
        {children}
      </div>
    </ColorRoot>
  );
}
