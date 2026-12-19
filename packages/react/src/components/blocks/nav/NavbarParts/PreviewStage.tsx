import styles from '@orvain/styles/components/blocks/nav/NavbarParts/NavbarParts.module.css';
import type { NavbarPreviewKey } from '@orvain/utils';
import { clsx } from 'clsx';
import { useEffect, useRef, useState } from 'react';
import { NAV_MS } from './hooks';
import { Mini } from './Mini';

export interface PreviewStageProps {
  kind: NavbarPreviewKey;
}

/** The stage: the miniature of the row being pointed at fades in over the last one. */
export function PreviewStage({ kind }: PreviewStageProps) {
  const [layers, setLayers] = useState<{ id: number; kind: NavbarPreviewKey; phase: 'in' | 'out' | '' }[]>([{ id: 0, kind, phase: '' }]);
  const seq = useRef(0);
  const shown = useRef(kind);
  useEffect(() => {
    if (shown.current === kind) return;
    shown.current = kind;
    const id = ++seq.current;
    setLayers((l) => [...l.map((x) => ({ ...x, phase: 'out' as const })), { id, kind, phase: 'in' }]);
    const raf = requestAnimationFrame(() => requestAnimationFrame(() => setLayers((l) => l.map((x) => (x.id === id ? { ...x, phase: '' } : x)))));
    const rm = setTimeout(() => setLayers((l) => l.filter((x) => x.id === id)), NAV_MS.preview);
    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(rm);
    };
  }, [kind]);
  return (
    <div className={styles.pvSt} aria-hidden="true">
      {layers.map((l) => (
        <div key={l.id} className={clsx(styles.pv, l.phase === 'in' && styles.in, l.phase === 'out' && styles.out)}>
          <Mini kind={l.kind} />
        </div>
      ))}
    </div>
  );
}
