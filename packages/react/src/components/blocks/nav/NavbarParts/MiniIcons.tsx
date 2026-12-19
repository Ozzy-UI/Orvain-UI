import { NAV_MS, usePrefersReducedMotion } from './hooks';
import styles from '@orvain/styles/components/blocks/nav/NavbarParts/NavbarParts.module.css';
import { clsx } from 'clsx';
import { useEffect, useState } from 'react';
import { Ic } from './Ic';

const ICON_POOL = ['heart', 'globe', 'lock', 'cloud', 'cal', 'bookmark', 'music', 'map', 'pin', 'crown', 'fire', 'leaf', 'cube', 'mic', 'activity', 'star', 'bell', 'mail', 'home', 'chat', 'settings', 'search', 'user', 'swatch'];

const INITIAL_ICONS = ICON_POOL.slice(0, 16);

export function MiniIcons() {
  const rm = usePrefersReducedMotion();
  const [cells, setCells] = useState(() => INITIAL_ICONS.map((icon, i) => ({ icon, hot: i === 5, sw: false })));
  useEffect(() => {
    if (rm) return;
    const timers = new Set<ReturnType<typeof setTimeout>>();
    const id = setInterval(() => {
      for (let n = 0; n < 2; n++) {
        const at = Math.floor(Math.random() * INITIAL_ICONS.length);
        setCells((c) => c.map((x, i) => (i === at ? { ...x, sw: true } : x)));
        const tm = setTimeout(() => {
          setCells((c) => c.map((x, i) => (i === at ? { icon: ICON_POOL[Math.floor(Math.random() * ICON_POOL.length)]!, hot: Math.random() < 0.35, sw: false } : x)));
          timers.delete(tm);
        }, NAV_MS.iconSwap);
        timers.add(tm);
      }
    }, NAV_MS.iconTick);
    return () => {
      clearInterval(id);
      timers.forEach(clearTimeout);
    };
  }, [rm]);
  return (
    <div className={styles.mi4}>
      {cells.map((c, i) => (
        <span key={i} className={clsx(c.hot && styles.hot, c.sw && styles.sw)}>
          <Ic n={c.icon} />
        </span>
      ))}
    </div>
  );
}
