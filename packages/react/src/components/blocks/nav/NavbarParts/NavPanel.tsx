import { useIsomorphicLayoutEffect } from '../../../../internal/useIsomorphicLayoutEffect';
import { floatingClass, useFloating } from '../../../../internal/useFloating';
import { inertProps } from '../../../../internal/inert';
import { useNavbarEnv } from './context';
import { NAV_MS, type OpenMenu } from './hooks';
import styles from '@orvain/styles/components/blocks/nav/NavbarParts/NavbarParts.module.css';
import { cssRect } from '@orvain/utils';
import { clsx } from 'clsx';
import { type CSSProperties, forwardRef, type ReactNode, useCallback, useEffect, useId, useImperativeHandle, useRef, useState } from 'react';
import { MegaMenuPanel } from '../../../MegaMenuPanel';
import { CustomersPanel } from './CustomersPanel';
import { IntegrationsPanel } from './IntegrationsPanel';
import { PanelFooter } from './PanelFooter';
import { PricingPanel } from './PricingPanel';
import { ProductsPanel } from './ProductsPanel';
import { ResourcesPanel } from './ResourcesPanel';

const PHASE_CLASS = { 'from-r': styles.fromR, 'from-l': styles.fromL, 'to-l': styles.toL, 'to-r': styles.toR } as const;

/** How wide each panel wants to be, and the width under which it stacks. */
const PANELS: Record<string, { w: number; min: number }> = {
  products: { w: 780, min: 660 },
  resources: { w: 700, min: 600 },
  pricing: { w: 620, min: 560 },
  customers: { w: 660, min: 580 },
  integrations: { w: 580, min: 480 },
};

export interface PanelBodyProps {
  panelKey: string;
}

export function PanelBody({ panelKey }: PanelBodyProps): ReactNode {
  switch (panelKey) {
    case 'products':
      return <ProductsPanel />;
    case 'resources':
      return <ResourcesPanel />;
    case 'pricing':
      return <PricingPanel />;
    case 'customers':
      return <CustomersPanel />;
    case 'integrations':
      return <IntegrationsPanel />;
    default:
      return null;
  }
}

interface Pane {
  id: number;
  key: string;
  width: number;
  narrow: boolean;
  narrow2: boolean;
  phase: '' | 'from-r' | 'from-l' | 'to-l' | 'to-r';
  leaving: boolean;
}

export interface NavPanelProps {
  open: OpenMenu | null;
  /** The bar the panel hangs from. */
  bar: HTMLElement | null;
  onGo: (label: string) => void;
}

export const NavPanel = forwardRef<HTMLDivElement, NavPanelProps>(function NavPanel({ open, bar, onGo }, panelRef) {
  const { root, t } = useNavbarEnv();
  const id = useId();
  const [panes, setPanes] = useState<Pane[]>([]);
  const [on, setOn] = useState(false);
  const [snap, setSnap] = useState(false);
  const [geo, setGeo] = useState({ width: 300, height: 200 });
  const card = useRef<HTMLDivElement>(null);
  useImperativeHandle(panelRef, () => card.current as HTMLDivElement);
  /** The trigger the panel last hung from: it keeps its place while it fades out. */
  const lastTrigger = useRef<HTMLElement | null>(null);
  if (open) lastTrigger.current = open.trigger;
  const barRef = useRef(bar);
  barRef.current = bar;
  const seq = useRef(0);
  const live = useRef<number | null>(null);
  const paneEls = useRef(new Map<number, HTMLDivElement>());
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const leaveTimers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const wasOn = useRef(false);
  useEffect(() => () => leaveTimers.current.forEach(clearTimeout), []);

  // The trigger points at the panel.
  useEffect(() => {
    if (!open) return;
    open.trigger.setAttribute('aria-controls', id);
    return () => open.trigger.removeAttribute('aria-controls');
  }, [open, id]);

  useIsomorphicLayoutEffect(() => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
    if (!open) {
      wasOn.current = false;
      setOn(false);
      timers.current.push(
        setTimeout(() => {
          setPanes([]);
          live.current = null;
        }, NAV_MS.panelOut),
      );
      return;
    }
    const meta = PANELS[open.key];
    const r = root.current;
    const b = bar;
    if (!meta || !r || !b) return;
    const width = Math.min(meta.w, cssRect(b).width);
    const first = !wasOn.current;
    wasOn.current = true;
    const n = ++seq.current;
    const pane: Pane = { id: n, key: open.key, width, narrow: width < meta.min, narrow2: width < 460, phase: first ? '' : open.dir >= 0 ? 'from-r' : 'from-l', leaving: false };
    const prev = live.current;
    live.current = n;
    setSnap(first);
    setGeo((o) => ({ ...o, width }));
    setPanes((all) => {
      const kept = first ? [] : all.map((x) => (x.id === prev ? { ...x, leaving: true, phase: (open.dir >= 0 ? 'to-l' : 'to-r') as Pane['phase'] } : x));
      return [...kept, pane];
    });
    if (first) {
      timers.current.push(setTimeout(() => setOn(true), 0));
      requestAnimationFrame(() => requestAnimationFrame(() => setSnap(false)));
    } else {
      setOn(true);
      if (prev != null) leaveTimers.current.push(setTimeout(() => setPanes((all) => all.filter((x) => x.id !== prev)), NAV_MS.panePass));
      requestAnimationFrame(() => requestAnimationFrame(() => setPanes((all) => all.map((x) => (x.id === n ? { ...x, phase: '' } : x)))));
    }
     
  }, [open]);

  // The card is as tall as the pane being shown, and follows it while it changes (filtering, stacking).
  const measure = useCallback((paneId: number, el: HTMLDivElement | null) => {
    if (!el) {
      paneEls.current.delete(paneId);
      return;
    }
    paneEls.current.set(paneId, el);
  }, []);
  const currentId = panes.find((p) => p.id === live.current)?.id;
  useIsomorphicLayoutEffect(() => {
    if (currentId == null) return;
    const el = paneEls.current.get(currentId);
    if (!el) return;
    const set = () => setGeo((g) => (g.height === el.offsetHeight ? g : { ...g, height: el.offsetHeight }));
    set();
    const ro = new ResizeObserver(set);
    ro.observe(el);
    return () => ro.disconnect();
  }, [currentId]);

  // Centred under its trigger, kept inside the bar; the caret follows the trigger.
  const layout = useFloating({
    open: panes.length > 0,
    anchor: lastTrigger,
    floating: card,
    side: 'bottom',
    align: 'center',
    offset: 8,
    flip: false,
    padding: 0,
    arrowInset: 24,
    measure: () => ({ boundary: barRef.current ?? 'viewport' }),
    updateOn: open?.key,
  });
  const caret = layout?.arrow != null ? layout.arrow - 5.5 : 40;

  const cardStyle = { width: geo.width, height: geo.height, '--ox': `${caret + 5}px` } as CSSProperties;
  return (
    // Clicks on any row bubble here so the block can close the panel and announce where it goes.
    // eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-noninteractive-element-interactions
    <div
      ref={card}
      id={id}
      role="region"
      aria-label={t('data.navbar.menu')}
      className={clsx(floatingClass, styles.mp2, on && styles.on, snap && styles.snap)}
      style={cardStyle}
      onClick={(e) => {
        const go = (e.target as Element).closest<HTMLElement>('[data-go]');
        if (go) onGo(go.dataset.go!);
      }}
    >
      <span className={styles.caret} aria-hidden="true" style={{ left: caret }} />
      <div className={styles.clip}>
        {panes.map((p) => (
          <div
            key={p.id}
            ref={(el) => measure(p.id, el)}
            className={clsx(styles.pane2, p.narrow && styles.narrow, p.narrow2 && styles.narrow2, p.phase && PHASE_CLASS[p.phase])}
            data-pane
            data-leaving={p.leaving ? '' : undefined}
            style={{ width: p.width }}
            {...inertProps(p.leaving)}
          >
            <MegaMenuPanel bare>
              <PanelBody panelKey={p.key} />
              <PanelFooter />
            </MegaMenuPanel>
          </div>
        ))}
      </div>
    </div>
  );
});
