import { useState } from 'react';
import type { LinkAccess, LinkRole } from '@orvain/utils';
import { IconBase } from '../../../Icon/IconBase';
import { ListRow } from '../../../ListRow';
import { AccessSquare } from './AccessSquare';
import { iconChevronDown } from './icons';
import { accessRows } from './rows';
import { ShareListbox } from './ShareListbox';
import { styles } from './styles';
import type { LinksWords } from './useLinksWords';

export interface AccessRowProps {
  value: LinkAccess;
  onChange: (value: LinkAccess) => void;
  words: LinksWords;
  /** Who the link opens for, when only the invited can: "Only Maya, Jonas and Rina can open it". */
  invitedNames: readonly string[];
  /** The role shown after the meta line ("Can view"). */
  linkRole: LinkRole;
}

/** The access setting as one Card-style row that opens a listbox: "Who can open the link". */
export function AccessRow({ value, onChange, words, invitedNames, linkRole }: AccessRowProps) {
  const { t } = words;
  const [trigger, setTrigger] = useState<HTMLElement | null>(null);
  const [open, setOpen] = useState(false);
  const rows = accessRows(words, value);
  return (
    <>
      <ListRow
        ref={setTrigger}
        className={styles.acc}
        leading={<AccessSquare access={value} />}
        title={words.accessTitle(value)}
        description={value === 'invited' ? words.onlyNames(invitedNames) : t('popovers.links.accessWithRole', { meta: words.accessMeta(value), role: words.roleText(linkRole) })}
        trailing={<IconBase icon={iconChevronDown} size={16} className={styles.chev} />}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-description={`${t('popovers.links.accessLabel')}: ${words.accessTitle(value)}`}
        onClick={() => setOpen((o) => !o)}
        onKeyDown={(e) => {
          if ((e.key === 'ArrowDown' || e.key === 'ArrowUp') && !open) {
            e.preventDefault();
            setOpen(true);
          }
        }}
      />
      <ShareListbox
        open={open}
        anchor={trigger}
        label={t('popovers.links.accessLabel')}
        rows={rows}
        onPick={(id) => onChange(id as LinkAccess)}
        onClose={(back) => {
          setOpen(false);
          if (back) trigger?.focus({ preventScroll: true });
        }}
      />
    </>
  );
}
