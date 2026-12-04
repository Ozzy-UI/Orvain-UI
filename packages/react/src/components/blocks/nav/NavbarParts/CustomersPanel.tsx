import { useNavbarEnv } from './context';
import { usePrefersReducedMotion } from './hooks';
import styles from '@orvain/styles/components/blocks/nav/NavbarParts/NavbarParts.module.css';
import { clsx } from 'clsx';
import { useCallback, useEffect, useRef, useState } from 'react';
import { DotPicker } from '../../../DotPicker';
import { Av } from './Av';
import { GlideBox } from './GlideBox';
import { Ic } from './Ic';
import { MediaTile } from '../../../MediaTile';

export function CustomersPanel() {
  const { content, t } = useNavbarEnv();
  const c = content.panels.customers;
  const rm = usePrefersReducedMotion();
  const [at, setAt] = useState(0);
  const [shown, setShown] = useState(0);
  const [fade, setFade] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  const go = useCallback(
    (n: number) => {
      const i = (n + c.quotes.length) % c.quotes.length;
      setAt(i);
      setFade(true);
      clearTimeout(timer.current);
      timer.current = setTimeout(
        () => {
          setShown(i);
          setFade(false);
        },
        rm ? 0 : 180,
      );
    },
    [c.quotes.length, rm],
  );
  const q = c.quotes[shown]!;
  return (
    <div className={styles.cup}>
      <div>
        <p className={styles.ovl}>{c.label}</p>
        <GlideBox className={clsx(styles.logos, styles.hlh)}>
          {c.logos.map((l) => (
            <MediaTile key={l.name} as="button" layout="row" align="center" surface="card" size="lg" sharedHighlight className={styles.lg} media={<Ic n={l.icon} size={18} />} label={l.name} data-pl data-gi data-go={l.name} />
          ))}
        </GlideBox>
      </div>
      <div className={clsx(styles.qc, rm && styles.still)}>
        <div className={clsx(styles.qb, fade && styles.fade)}>
          <blockquote>{q.quote}</blockquote>
          <div className={styles.who}>
            <Av image={q.image} name={q.name} size="sm" />
            <span>
              <b>{q.name}</b>
              <span>{q.role}</span>
            </span>
          </div>
        </div>
        <DotPicker
          className={styles.qd}
          aria-label={t('data.navbar.quotes')}
          labels={c.quotes.map((_, i) => t('data.navbar.quoteOf', { index: i + 1, count: c.quotes.length }))}
          value={at}
          onPick={go}
        />
        <span className={styles.qhl} aria-hidden="true">
          <i key={at} onAnimationEnd={() => !rm && go(at + 1)} />
        </span>
      </div>
    </div>
  );
}
