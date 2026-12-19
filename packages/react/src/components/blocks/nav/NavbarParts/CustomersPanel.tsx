import { useNavbarEnv } from './context';
import { NAV_MS, usePrefersReducedMotion } from './hooks';
import styles from '@orvain/styles/components/blocks/nav/NavbarParts/NavbarParts.module.css';
import { clsx } from 'clsx';
import { useCallback, useEffect, useRef, useState } from 'react';
import { DotPicker } from '../../../DotPicker';
import { Avatar } from '../../../Avatar';
import { Card } from '../../../Card';
import { ProgressBar } from '../../../ProgressBar';
import { Text } from '../../../Text';
import { GlideBox } from './GlideBox';
import { Ic } from './Ic';
import { MediaTile } from '../../../MediaTile';

/** How long a quote stays up before the next one (the bar under it counts it). */

export function CustomersPanel() {
  const { content, t, src } = useNavbarEnv();
  const c = content.panels.customers;
  const rm = usePrefersReducedMotion();
  const [at, setAt] = useState(0);
  const [shown, setShown] = useState(0);
  const [fade, setFade] = useState(false);
  const [held, setHeld] = useState(false);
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
        rm ? 0 : NAV_MS.quoteFade,
      );
    },
    [c.quotes.length, rm],
  );
  const q = c.quotes[shown]!;
  const face = src(q.image);
  return (
    <div className={styles.cup}>
      <div>
        <Text as="p" size={14} weight="semiBold" tone="muted" className={styles.cuLabel}>{c.label}</Text>
        <GlideBox className={clsx(styles.logos, styles.hlh)}>
          {c.logos.map((l) => (
            <MediaTile key={l.name} as="button" layout="row" align="center" surface="card" size="lg" sharedHighlight className={styles.lg} media={<Ic n={l.icon} size={18} />} label={l.name} data-pl data-gi data-go={l.name} />
          ))}
        </GlideBox>
      </div>
      <Card
        variant="soft"
        radius="xl"
        padding="lg"
        className={styles.quote}
        onMouseEnter={() => setHeld(true)}
        onMouseLeave={() => setHeld(false)}
        onFocus={() => setHeld(true)}
        onBlur={() => setHeld(false)}
      >
        <div className={clsx(styles.qb, fade && styles.fade)}>
          <Text as="blockquote" size={14} weight="medium" leading={1.6} tone="primary" className={styles.qText}>
            {`\u201C${q.quote}\u201D`}
          </Text>
          <div className={styles.quoteWho}>
            <Avatar size={28} variant={face ? 'imageWithBg' : 'text'} name={q.name} {...(face ? { src: face, alt: '' } : {})} />
            <span>
              <Text as="span" size={12} weight="semiBold" tone="primary">{q.name}</Text>
              <Text as="span" size={12} weight="medium" tone="muted">{q.role}</Text>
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
        {rm ? null : <ProgressBar key={at} size="2" track="soft" intent="neutral" value={0} duration={NAV_MS.quote} timerDirection="up" paused={held} onComplete={() => go(at + 1)} aria-label={t('data.navbar.quotes')} />}
      </Card>
    </div>
  );
}
