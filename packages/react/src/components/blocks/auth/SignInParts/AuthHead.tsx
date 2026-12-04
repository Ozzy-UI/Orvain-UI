import { forwardRef, useImperativeHandle, useRef, type ReactNode } from 'react';
import { clsx } from 'clsx';
import { BrandTile } from './BrandTile';
import { styles } from './shell';

export interface AuthHeadHandle {
  focus: () => void;
}
export interface AuthHeadProps {
  title: string;
  /** The line under the title. */
  sub?: ReactNode;
  center?: boolean;
  /** A custom tile (the channel square); the brand tile when omitted. */
  tile?: ReactNode;
  /** No tile at all. */
  noTile?: boolean;
}

/** The card header: a tile (the brand mark by default), the title and one line. */
export const AuthHead = forwardRef<AuthHeadHandle, AuthHeadProps>(function AuthHead({ title, sub, center = false, tile, noTile = false }, ref) {
  const h = useRef<HTMLHeadingElement>(null);
  useImperativeHandle(ref, () => ({ focus: () => h.current?.focus({ preventScroll: true }) }));
  return (
    <div className={clsx(styles.ah, center && styles.ahC)}>
      {noTile ? null : (tile ?? <BrandTile />)}
      <div className={styles.tt}>
        <h4 ref={h} tabIndex={-1}>
          {title}
        </h4>
        {sub ? <p>{sub}</p> : null}
      </div>
    </div>
  );
});
