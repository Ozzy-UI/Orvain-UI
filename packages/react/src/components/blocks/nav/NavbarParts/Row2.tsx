import { useNavbarEnv } from './context';
import type { NavbarPreviewKey, NavbarRow, NavbarTone } from '@orvain/utils';
import { MegaMenuLink, type MegaMenuLinkTile } from '../../../MegaMenuLink';
import { NAV_ICONS } from './icons';
import { NewTag } from './NewTag';

export interface Row2Props {
  row: NavbarRow;
  onPreview?: (k: NavbarPreviewKey) => void;
  tabbable?: boolean;
}

/** The tile intents of the navbar tones (IconTile `tone` fills). */
const TILE_INTENT: Record<Exclude<NavbarTone, ''>, NonNullable<MegaMenuLinkTile['intent']>> = { brand: 'brand', violet: 'purple', success: 'success', warning: 'warning' };

/** A panel row: a compact MegaMenuLink whose hover highlight is the panel's glider. */
export function Row2({ row, onPreview, tabbable = true }: Row2Props) {
  const { t } = useNavbarEnv();
  const pick = () => row.preview && onPreview?.(row.preview);
  const icon = NAV_ICONS[row.icon];
  const tile: Partial<MegaMenuLinkTile> = {
    ...(icon && { icon }),
    ...(row.tone ? { intent: TILE_INTENT[row.tone] } : { color: 'var(--orvain-color-surface-inverse)' }),
    ...(row.color && { color: row.color }),
    ...(row.dark && { ring: true }),
  };
  return (
    <MegaMenuLink
      size="sm"
      as="button"
      sharedHighlight
      label={row.title}
      {...(row.description && { description: row.description })}
      titleEnd={row.isNew ? <NewTag>{t('data.navbar.new')}</NewTag> : null}
      tile={tile}
      data-pl
      data-gi
      data-go={row.title}
      tabIndex={tabbable ? undefined : -1}
      onPointerOver={pick}
      onFocus={pick}
    />
  );
}
