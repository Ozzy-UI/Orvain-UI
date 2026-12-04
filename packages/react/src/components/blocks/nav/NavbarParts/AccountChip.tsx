import { forwardRef } from 'react';
import styles from '@orvain/styles/components/blocks/nav/NavbarParts/NavbarParts.module.css';
import { clsx } from 'clsx';
import { Avatar } from '../../../Avatar';
import { IdentityTrigger } from '../../../IdentityTrigger';
import { useNavbarEnv } from './context';
import { Ic } from './Ic';

export interface AccountChipProps {
  person: { name: string; first?: string | undefined; image?: string | undefined };
  expanded: boolean;
  label: string;
  flat?: boolean | undefined;
  /** The chip sits on the ink bar. */
  ink?: boolean | undefined;
  /** Just signed up: the check fades over the avatar. */
  fresh?: boolean | undefined;
  /** A second line under the name (role, email). */
  sub?: string | undefined;
  /** Keep the name at every width (the app bar's chip). */
  showName?: boolean | undefined;
  /** Fill the line (the sheet's chip). */
  block?: boolean | undefined;
  onClick: () => void;
  /** Arrow Down (first item) or Arrow Up (last item) while the menu is closed. */
  onOpenMenu: (last: boolean) => void;
}

/** The account chip: avatar, first name, chevron. An Identity Trigger in its pill look. */
export const AccountChip = forwardRef<HTMLButtonElement, AccountChipProps>(function AccountChip({ person, expanded, label, flat, ink, fresh, sub, showName, block, onClick, onOpenMenu }, ref) {
  const { src } = useNavbarEnv();
  const url = src(person.image);
  return (
    <IdentityTrigger
      ref={ref}
      size="md"
      shape="pill"
      look={flat && !ink ? 'plain' : 'filled'}
      tone={ink ? 'inverted' : 'default'}
      block={block}
      className={clsx(styles.chip, !showName && styles.chipFold, fresh && styles.me)}
      open={expanded}
      aria-label={label}
      onClick={onClick}
      onKeyDown={(e) => {
        if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
          e.preventDefault();
          if (!expanded) onOpenMenu(e.key === 'ArrowUp');
        }
      }}
      leading={
        <span className={styles.avWrap}>
          <Avatar size={32} variant={url ? 'imageWithBg' : 'text'} tone="brand" name={person.name} {...(url ? { src: url, alt: '' } : {})} />
          {fresh ? (
            <span className={styles.okB}>
              <Ic n="check" />
            </span>
          ) : null}
        </span>
      }
      name={showName || sub ? person.name : (person.first ?? person.name)}
      description={sub}
    />
  );
});
