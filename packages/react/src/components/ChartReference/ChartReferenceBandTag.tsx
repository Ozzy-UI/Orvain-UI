import type { ChartPaint } from '@orvain/utils';
import { Badge } from '../Badge';
import { tagIntent, tagVars } from '../AverageLine/tagTone';
import styles from '@orvain/styles/components/ChartReference/ChartReference.module.css';

/**
 * The tag of a ChartReferenceBand. Its own module so the band (which shares the
 * texture stylesheet with the bars and lines) does not drag Badge's CSS in front of it.
 */
export interface ChartReferenceBandTagProps {
  label: string;
  color: ChartPaint;
}

export function ChartReferenceBandTag({ label, color }: ChartReferenceBandTagProps) {
  return (
    <span className={styles.bandLabel}>
      <Badge appearance="soft" pill size="2xs" intent={tagIntent(color)} label={label} style={tagVars(color)} />
    </span>
  );
}
