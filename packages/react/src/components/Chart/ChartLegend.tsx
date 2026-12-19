import type { ChartLegendEntry } from '@orvain/utils';
import { LegendGroup, type LegendGroupItem } from '../LegendGroup';
import { LegendMarker, type LegendMarkerType } from '../LegendMarker';
import { TONE_PAINT } from './tonePaint';
import styles from '@orvain/styles/components/Chart/Chart.module.css';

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

export interface ChartLegendProps {
  entries: readonly ChartLegendEntry[];
  hidden: ReadonlySet<string>;
  onToggle: (key: string) => void;
}

const markerOf = (e: ChartLegendEntry): LegendMarkerType | 'none' => (e.tone === 'none' ? 'none' : TEXTURE_MARKER[e.texture ?? 'solid']);

/** A scale's steps for LegendMarker: a step's `tone` becomes its paint. */
const stepsOf = (steps: NonNullable<ChartLegendEntry['scale']>['steps']) => steps.map(({ tone, ...s }) => (tone && tone !== 'none' ? { ...s, paint: TONE_PAINT[tone] } : s));

/** The chart's key: ONE LegendGroup list. Entries with a series hide and show it; a note or a drawing with no series is a plain key. */
export function ChartLegend({ entries, hidden, onToggle }: ChartLegendProps) {
  const items = entries.map(
    (e): LegendGroupItem => ({
      key: e.key ?? e.label,
      label: e.label,
      color: e.tone === 'none' ? 'grey' : TONE_PAINT[e.tone],
      marker: markerOf(e),
      art: e.scale ? <LegendMarker type="scale" scaleKind={e.scale.kind} steps={stepsOf(e.scale.steps)} color={e.tone === 'none' ? 'grey' : TONE_PAINT[e.tone]} /> : undefined,
      toggle: !!e.key,
      className: e.key ? undefined : styles.legendNote,
    }),
  );
  return (
    <div className={styles.legend}>
      <LegendGroup size="xs" marker="flat-dot" items={items} hidden={hidden} onToggle={onToggle} />
    </div>
  );
}
