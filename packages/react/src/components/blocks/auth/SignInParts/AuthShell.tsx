import { useCallback, useMemo, useState, type ReactNode } from 'react';
import { clsx } from 'clsx';
import { Ctx, styles } from './shell';
import { VisuallyHidden } from '../../../VisuallyHidden';

export interface AuthShellProps {
  children: ReactNode;
  className?: string | undefined;
}

/** The block root: positions the popover cards, holds the two live regions and shares them with the parts. */
export function AuthShell({ children, className }: AuthShellProps) {
  const [root, setRoot] = useState<HTMLDivElement | null>(null);
  const [live, setLive] = useState('');
  const [alert, setAlert] = useState('');
  const say = useCallback((m: string) => {
    setLive('');
    setTimeout(() => setLive(m), 30);
  }, []);
  const alarm = useCallback((m: string) => {
    setAlert('');
    setTimeout(() => setAlert(m), 30);
  }, []);
  const ctx = useMemo(() => ({ root, say, alarm }), [root, say, alarm]);
  return (
    <div ref={setRoot} className={clsx(styles.root, className)}>
      <Ctx.Provider value={ctx}>{children}</Ctx.Provider>
      <VisuallyHidden as="span" live>
        {live}
      </VisuallyHidden>
      <VisuallyHidden as="span" live="assertive">
        {alert}
      </VisuallyHidden>
    </div>
  );
}
