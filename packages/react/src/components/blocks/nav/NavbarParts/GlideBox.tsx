import { useGlide } from './hooks';
import styles from '@orvain/styles/components/blocks/nav/NavbarParts/NavbarParts.module.css';
import { type ReactNode, useEffect, useRef } from 'react';

export interface GlideBoxProps {
  className?: string | undefined;
  home?: string | undefined;
  /** Hides the highlight when this changes (a filter). */ resetKey?: string | undefined;
  children: ReactNode;
}

/** A box whose `[data-gi]` items share one highlight that slides to what is pointed at. */
export function GlideBox({ className, home, resetKey, children, ...rest }: GlideBoxProps & React.HTMLAttributes<HTMLElement>) {
  const host = useRef<HTMLElement>(null);
  const g = useRef<HTMLSpanElement>(null);
  const glide = useGlide(host, g, home);
  useEffect(() => {
    glide.current?.hide();
  }, [resetKey, glide]);
    return (
    <div ref={host as React.RefObject<HTMLDivElement>} className={className} {...rest}>
      <span ref={g} className={styles.gl} aria-hidden="true" />
      {children}
    </div>
  );
}
