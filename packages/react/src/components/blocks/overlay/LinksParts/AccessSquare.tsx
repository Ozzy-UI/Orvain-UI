import { LINK_ACCESS, type LinkAccess } from '@orvain/utils';
import { IconBase } from '../../../Icon/IconBase';
import { IconTile, type IconTileIntent } from '../../../IconTile';
import { ACCESS_ICONS } from './icons';

const INTENT: Record<'blue' | 'purple' | 'ink' | 'green' | 'orange', IconTileIntent> = { blue: 'brand', purple: 'purple', ink: 'neutral', green: 'success', orange: 'warning' };

/** The icon square of an access setting: the shared IconTile `tone` look, a hue and a white glyph. */
export interface AccessSquareProps {
  access: LinkAccess;
}

export function AccessSquare({ access }: AccessSquareProps) {
  const tone = LINK_ACCESS.find((a) => a.value === access)!.tone;
  return (
    <IconTile appearance="tone" intent={INTENT[tone]} size={28}>
      <IconBase icon={ACCESS_ICONS[access]} size={15} />
    </IconTile>
  );
}
