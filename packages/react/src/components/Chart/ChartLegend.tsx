import type { ChartLegendEntry } from '@orvain/utils';
import { LegendItem } from '../LegendItem';
import type { LegendMarkerType } from '../LegendMarker';
import { ChartNodeView } from './ChartNodeView';
import { ChartPatterns } from './ChartPatterns';
import { TONE_PAINT } from './tonePaint';
import styles from '@orvain/styles/components/Chart/Chart.module.css';

const NO_HIDDEN: ReadonlySet<string> = new Set();

/** The LegendMarker key of each legend texture (a plain disc when unset). */
const TEXTURE_MARKER: Record<NonNullable<ChartLegendEntry['texture']>, LegendMarkerType | 'none'> = {
  solid: 'flat-dot',
  text: 'none',
  none: 'none',
  target: 'flat-target',
  soft: 'flat-soft',
  box: 'flat-box',
  tick: 'flat-tick',
  hatch: 'flat-hatch',
  dot: 'flat-dots',
  ring: 'flat-ring',
  dash: 'flat-dash',
  line: 'flat-line',
};

function Art({ art }: { art: NonNullable<ChartLegendEntry['art']> }) {
  return (
    <svg className={styles.legendArt} width={art.w} height={art.h} viewBox={`0 0 ${art.w} ${art.h}`} aria-hidden="true" focusable="false">
      <defs>
        <ChartPatterns patterns={art.patterns} />
      </defs>
      {art.nodes.map((n, i) => (
        <ChartNodeView key={i} node={n} hidden={NO_HIDDEN} />
      ))}
    </svg>
  );
}

export interface ChartLegendProps {
  entries: readonly ChartLegendEntry[];
  hidden: ReadonlySet<string>;
  onToggle: (key: string) => void;
}

/** The chart's key, built from LegendItem: entries with a series hide and show it. */
export function ChartLegend({ entries, hidden, onToggle }: ChartLegendProps) {
  return (
    <ul className={styles.legend}>
      {entries.map((e, i) => (
        <li key={`${e.label}-${i}`} className={e.key ? undefined : styles.legendNote}>
          <LegendItem
            size="xs"
            label={e.label}
            marker={e.tone === 'none' ? 'none' : TEXTURE_MARKER[e.texture ?? 'solid']}
            color={e.tone === 'none' ? 'grey' : TONE_PAINT[e.tone]}
            art={e.art ? <Art art={e.art} /> : undefined}
            pressed={e.key ? !hidden.has(e.key) : undefined}
            onPressedChange={e.key ? () => onToggle(e.key!) : undefined}
          />
        </li>
      ))}
    </ul>
  );
}
