import { forwardRef, useCallback, useEffect, useRef, useState, type HTMLAttributes, type ReactNode } from 'react';
import { clsx } from 'clsx';
import {
  RAIL_COMET,
  measureRailPaths,
  observeRail,
  placeRailAnchors,
  type BranchRailLayout,
  type BranchRailLink,
  type BranchRailPath,
} from '@orvain/utils';
import { useIsomorphicLayoutEffect } from '../../internal/useIsomorphicLayoutEffect';
import styles from '@orvain/styles/components/BranchRail/BranchRail.module.css';

export type { BranchRailLayout, BranchRailLink, BranchRailLinkState, BranchRailPath } from '@orvain/utils';

export interface BranchRailProps extends HTMLAttributes<HTMLDivElement> {
  /** `rail` (default): one line through the nodes in order, branches hang off
   *  on an elbow. `tree`: each node hangs off its parent. `graph`: links bend
   *  down, across and down. `origin`: links leave one column and enter another.
   *  `course`: the rail on its side, branches peeling off below. */
  layout?: BranchRailLayout;
  /** The links to draw. Without them a `rail` joins its nodes in order, and a
   *  node with `data-rail-node` hangs off that node. */
  links?: BranchRailLink[];
  /** Elbow radius in px. Default 10. */
  radius?: number;
  /** Space between a line's end and its node, in px. Default 4. */
  gap?: number;
  /** `rail` without `links`: the `data-rail-node` id the agent has reached.
   *  The line is solid up to it and dotted beyond, where it has yet to go. */
  reached?: string | null;
  /** `canvas`: wires take the canvas colours (Canvas, Workflow canvas, Flow connector). */
  surface?: 'default' | 'canvas';
  /** Makes each link hoverable and clickable (a 14px invisible hit line). */
  interactive?: boolean;
  /** The pointer enters (key) or leaves (null) a link. Needs `interactive`. */
  onLinkHover?: (key: string | null) => void;
  /** A link is clicked. Needs `interactive`. */
  onLinkClick?: (key: string) => void;
  /** Called with the measured links whenever they change (to place your own
   *  controls on them). */
  onPathsChange?: (paths: BranchRailPath[]) => void;
  children?: ReactNode;
}

const sameAs = (a: BranchRailPath[], b: BranchRailPath[]) =>
  a.length === b.length &&
  a.every((p, i) => p.d === b[i]!.d && p.state === b[i]!.state && p.pulse === b[i]!.pulse && p.comet === b[i]!.comet && p.label === b[i]!.label);

/**
 * BranchRail — draws the lines between an agent's steps, branches and
 * sub-agents. Lay the nodes out as usual and mark each with
 * `data-rail-node="id"`; the rail measures them (and follows them while they
 * move) and draws 1.5px lines with rounded elbows behind them.
 *
 * On a canvas it also joins ports (`anchor: 'center'`), carries a Tag on a
 * line (`label`), shows where work has passed (`reached`, `skipped`) and lets a
 * comet ride a link (`comet`, 0 to 1). Children marked
 * `data-rail-anchor="from>to"` are placed on that link: at its turn, or with
 * `data-rail-where="comet"` riding just above the comet.
 */
export const BranchRail = forwardRef<HTMLDivElement, BranchRailProps>(
  (
    {
      layout = 'rail',
      links,
      radius = 10,
      gap = 4,
      reached,
      surface = 'default',
      interactive = false,
      onLinkHover,
      onLinkClick,
      onPathsChange,
      className,
      children,
      ...rest
    },
    ref,
  ) => {
    const root = useRef<HTMLDivElement | null>(null);
    const svg = useRef<SVGSVGElement | null>(null);
    const [paths, setPaths] = useState<BranchRailPath[]>([]);
    const linksKey = JSON.stringify(links ?? null);
    const update = useCallback(() => {
      const el = root.current;
      if (!el) return;
      const next = measureRailPaths(el, layout, links, { radius, gap, reached });
      setPaths((prev) => (sameAs(prev, next) ? prev : next));
      // links is compared by value through linksKey
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [layout, linksKey, radius, gap, reached]);
    useIsomorphicLayoutEffect(() => {
      update();
    });
    useEffect(() => {
      const el = root.current;
      return el ? observeRail(el, update) : undefined;
    }, [update]);
    // Comets, the ink behind them and anything anchored to a link follow the drawn paths.
    useIsomorphicLayoutEffect(() => {
      if (root.current && svg.current) placeRailAnchors(root.current, svg.current, paths);
    });
    const pathsRef = useRef(onPathsChange);
    pathsRef.current = onPathsChange;
    useEffect(() => {
      pathsRef.current?.(paths);
    }, [paths]);
    const setRef = (el: HTMLDivElement | null) => {
      root.current = el;
      if (typeof ref === 'function') ref(el);
      else if (ref) ref.current = el;
    };
    const emphasis = (key: string) => links?.find((l) => `${l.from}>${l.to}` === key)?.emphasis;
    return (
      <div
        ref={setRef}
        className={clsx(styles.root, className)}
        data-rail-root=""
        data-layout={layout}
        data-surface={surface === 'canvas' ? 'canvas' : undefined}
        {...rest}
      >
        <svg ref={svg} className={styles.svg} aria-hidden="true" focusable="false">
          {paths.map((p) => (
            <g key={p.key}>
              <path className={styles.path} d={p.d} data-state={p.state} data-emphasis={emphasis(p.key)} data-rail-path={p.key} />
              {p.comet != null && (
                <>
                  <path className={styles.ink} d={p.d} data-rail-ink={p.key} />
                  {RAIL_COMET.map((c, i) => (
                    <circle key={i} className={styles.comet} r={c.r} opacity={c.opacity} data-rail-comet={p.key} data-tone={p.state === 'error' ? 'error' : undefined} />
                  ))}
                </>
              )}
              {p.pulse && (
                <circle className={styles.pulse} r="2.5" data-state={p.state}>
                  <animateMotion dur="1.1s" repeatCount="indefinite" path={p.d} />
                </circle>
              )}
              {interactive && (
                <path
                  className={styles.hit}
                  d={p.d}
                  data-rail-hit={p.key}
                  onPointerEnter={() => onLinkHover?.(p.key)}
                  onPointerLeave={() => onLinkHover?.(null)}
                  onClick={() => onLinkClick?.(p.key)}
                />
              )}
            </g>
          ))}
        </svg>
        {paths.map(
          (p) =>
            p.label && (
              <span key={p.key} className={styles.label} data-state={p.state} style={{ left: p.mid.x, top: p.mid.y }}>
                {p.label}
              </span>
            ),
        )}
        {children}
      </div>
    );
  },
);
BranchRail.displayName = 'BranchRail';
