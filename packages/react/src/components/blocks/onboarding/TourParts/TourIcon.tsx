import type { IconSource } from '@orvain/icons';
import { IconBase } from '../../../Icon/IconBase';
import { IconTile, type IconTileIntent } from '../../../IconTile';

/** The step hues of the demo data, drawn as library IconTile tones (blue stays neutral: blue is only the checkbox). */
export type TourTone = 'neutral' | 'blue' | 'violet' | 'green' | 'orange' | 'pink' | 'teal';

const INTENT: Record<TourTone, IconTileIntent> = {
  neutral: 'neutral',
  blue: 'neutral',
  violet: 'purple',
  green: 'success',
  orange: 'warning',
  pink: 'purple',
  teal: 'success',
};

export interface TourIconProps {
  icon: IconSource;
  tone?: TourTone | undefined;
  /** Box size in px: 28 (default) or 32. */
  size?: 28 | 32 | undefined;
}

/** The one icon square of the tour demos (logo, project, checklist row, step lead): an IconTile, soft, rounded. */
export function TourIcon({ icon, tone = 'neutral', size = 28 }: TourIconProps) {
  return (
    <IconTile appearance="soft" intent={INTENT[tone]} shape="rounded" size={size}>
      <IconBase icon={icon} size={16} />
    </IconTile>
  );
}
