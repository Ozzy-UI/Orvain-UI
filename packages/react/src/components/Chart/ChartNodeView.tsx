import type { CSSProperties } from 'react';
import { clsx } from 'clsx';
import { nodeView, type ChartNode } from '@orvain/utils';
import styles from '@orvain/styles/components/Chart/Chart.module.css';

const cls = (keys: readonly string[]) => keys.map((k) => (styles as Record<string, string>)[k]);

export interface ChartNodeViewProps {
  node: ChartNode;
  hidden: ReadonlySet<string>;
  /** The active series while the others fade (null: none). */
  dimmed?: string | null | undefined;
}

/** One scene node as an SVG element (shapes, text and groups). */
export function ChartNodeView({ node, hidden, dimmed }: ChartNodeViewProps) {
  const v = nodeView(node);
  const className = clsx(cls(v.keys), v.series && hidden.has(v.series) && styles.off, v.series && dimmed && v.series !== dimmed && styles.dim);
  const style = v.delay != null ? ({ '--dl': `${v.delay}ms` } as CSSProperties) : undefined;
  const attrs = Object.fromEntries(Object.entries(v.attrs).map(([k, val]) => [k.replace(/-([a-z])/g, (_m, c: string) => c.toUpperCase()), val]));
  const common = { className: className || undefined, style, 'data-series': v.series, ...attrs };
  switch (v.tag) {
    case 'rect':
      return <rect {...common} />;
    case 'path':
      return <path {...common} />;
    case 'line':
      return <line {...common} />;
    case 'circle':
      return <circle {...common} />;
    case 'text':
      return (
        <text {...common}>
          {v.text}
          {v.suffix ? <tspan className={styles.suffix}>{v.suffix}</tspan> : null}
          {v.title ? <title>{v.title}</title> : null}
        </text>
      );
    case 'g':
      return (
        <g {...common}>
          {v.children?.map((c, i) => (
            <ChartNodeView key={i} node={c} hidden={hidden} dimmed={dimmed} />
          ))}
        </g>
      );
  }
}
