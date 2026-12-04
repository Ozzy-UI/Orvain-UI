import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties, type HTMLAttributes, type ReactNode } from 'react';
import { clsx } from 'clsx';
import { enDataNavbar, type FitState, type NavbarContent, type NavbarImages } from '@orvain/utils';
import { useMessages } from '../../../../internal/useMessages';
import { NavbarEnvContext, type NavbarEnv } from './context';
import styles from '@orvain/styles/components/blocks/nav/NavbarParts/NavbarParts.module.css';
import { VisuallyHidden } from '../../../VisuallyHidden';

export type NavbarLook = 'm0' | 'm1' | 'm2' | 'c0' | 'c1' | 'c2' | 'a0' | 'a1' | 'a2';

export interface NavbarRootProps extends Omit<HTMLAttributes<HTMLDivElement>, 'content' | 'children'> {
  look: NavbarLook;
  content: NavbarContent;
  images: NavbarImages;
  /** The stage under the bar: room for the panels. */
  minHeight: number;
  children: ReactNode;
}

/**
 * The container of a navbar block: a size container (`nb`) so the collapse levels
 * and the panels follow the room the block has, not the window; the shared
 * environment (words, announcements, pictures); and the polite live region.
 * Internal to the navbar blocks.
 */
export function NavbarRoot({ look, content, images, minHeight, className, style, children, ...rest }: NavbarRootProps) {
  const t = useMessages(enDataNavbar);
  const root = useRef<HTMLDivElement>(null);
  const [message, setMessage] = useState('');
  const [fit, setFit] = useState<FitState>({ level: '', width: 0, phone: false, sheet: false });
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  const say = useCallback((m: string) => {
    setMessage('');
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setMessage(m), 30);
  }, []);
  useEffect(() => () => clearTimeout(timer.current), []);

  const env = useMemo<NavbarEnv>(
    () => ({ t, say, content, images, src: (k) => (k ? images[k] : undefined), root, fit, setFit }),
    [t, say, content, images, fit],
  );

  const rootStyle = { '--nb-stage': `${minHeight}px`, ...style } as CSSProperties;
  return (
    <NavbarEnvContext.Provider value={env}>
      <div ref={root} className={clsx(styles.root, styles[look], className)} style={rootStyle} {...rest}>
        {children}
        <VisuallyHidden live role={null}>
          {message}
        </VisuallyHidden>
      </div>
    </NavbarEnvContext.Provider>
  );
}
