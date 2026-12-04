import styles from '@orvain/styles/components/blocks/nav/NavbarParts/NavbarParts.module.css';
import type { NavbarPreviewKey } from '@orvain/utils';
import { clsx } from 'clsx';
import { type CSSProperties, useEffect, useRef, useState } from 'react';
import { MiniIcons } from './MiniIcons';

/** The brand ramp, read from the colour tokens so the bars follow the theme. */
const TOKEN_STEPS = [100, 200, 300, 400, 500, 600, 700, 800];
const SHOWN_STEP = 600;
const stepVar = (n: number) => `--orvain-color-brand-primary-${n}`;

/** The token bars, with the name and the live value of one step under them. */
function MiniTokens() {
  const el = useRef<HTMLDivElement>(null);
  const [value, setValue] = useState('');
  useEffect(() => {
    if (el.current) setValue(getComputedStyle(el.current).getPropertyValue(stepVar(SHOWN_STEP)).trim().toUpperCase());
  }, []);
  return (
    <div ref={el} className={styles.mtW}>
      <div className={styles.mt}>
        {TOKEN_STEPS.map((n, i) => (
          <i key={n} style={{ '--c': `var(${stepVar(n)})`, '--d': `${(i * 0.09).toFixed(2)}s` } as CSSProperties} />
        ))}
      </div>
      <div className={styles.mtL}>
        <span>brand.{SHOWN_STEP}</span>
        <span className={styles.tn}>{value}</span>
      </div>
    </div>
  );
}

export interface MiniProps {
  kind: NavbarPreviewKey;
}

export function Mini({ kind }: MiniProps) {
  const d = (s: number): CSSProperties => ({ '--d': `${s}s` }) as CSSProperties;
  switch (kind) {
    case 'blocks':
      return (
        <div className={styles.mb}>
          {Array.from({ length: 9 }, (_, i) => (
            <i key={i} style={d(+(i * 0.45).toFixed(2))}>
              <b />
              <s />
              <s />
            </i>
          ))}
        </div>
      );
    case 'icons':
      return <MiniIcons />;
    case 'tokens':
      return <MiniTokens />;
    case 'themes':
      return (
        <div className={styles.mth}>
          <div className={styles.card3}>
            {(['l', 'd'] as const).map((c) => (
              <div key={c} className={clsx(styles.f, styles[c])}>
                <div className={styles.r}>
                  <i className={styles.a} />
                  <span>
                    <s />
                    <s className={styles.s2} />
                  </span>
                </div>
                <s />
                <s className={styles.l2} />
                <span className={styles.b} />
              </div>
            ))}
          </div>
        </div>
      );
    case 'figma':
      return (
        <div className={styles.mfg}>
          <div className={styles.lay}>
            <span className={styles.sel} />
            {[0, 8, 8, 16, 8, 0].map((p, i) => (
              <i key={i} style={{ '--p': `${p}px` } as CSSProperties} />
            ))}
          </div>
          <div className={styles.cv}>
            <span className={clsx(styles.fr, styles.f1)} />
            <span className={clsx(styles.fr, styles.f2)} />
            <span className={clsx(styles.fr, styles.f3)} />
            <span className={styles.selbox} />
          </div>
        </div>
      );
    case 'templates':
      return (
        <div className={styles.mtp}>
          <div className={styles.top}>
            <i />
            <i />
            <i />
          </div>
          <div className={styles.vp}>
            <div className={styles.pg}>
              <span className={styles.hero} />
              <s />
              <s className={styles.s2} />
              <span className={styles.g2}>
                <i />
                <i />
                <i />
                <i />
              </span>
              <s />
              <s className={styles.s2} />
              <span className={clsx(styles.hero, styles.h2)} />
              <s />
              <s className={styles.s2} />
            </div>
          </div>
        </div>
      );
  }
}
