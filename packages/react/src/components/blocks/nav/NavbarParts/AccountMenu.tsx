import { useNavbarEnv } from './context';
import styles from '@orvain/styles/components/blocks/nav/NavbarParts/NavbarParts.module.css';
import type { NavbarPerson } from '@orvain/utils';
import { Avatar } from '../../../Avatar';
import { ListRow } from '../../../ListRow';
import { GlideBox } from './GlideBox';
import { Ic } from './Ic';
import { DropdownMenuItem } from '../../../DropdownMenuItem';
import { glideHostClass } from '../../../../internal/useGlideHighlight';
import { NavPopover } from './NavPopover';
import { Divider } from '../../../Divider';

const MENU_ITEMS = [
  { act: 'profile', icon: 'user', key: 'data.navbar.profile', keys: ['⇧', '⌘', 'P'] },
  { act: 'settings', icon: 'settings', key: 'data.navbar.settings', keys: ['⌘', ','] },
  { act: 'keys', icon: 'keyboard', key: 'data.navbar.shortcuts', keys: ['?'] },
  { act: 'help', icon: 'help', key: 'data.navbar.help', keys: undefined },
] as const;

export interface AccountMenuBodyProps {
  person: NavbarPerson;
  showRole?: boolean | undefined;
}

export function AccountMenuBody({ person, showRole }: AccountMenuBodyProps) {
  const { t, src } = useNavbarEnv();
  const url = src(person.image);
  const item = (act: string, icon: string, text: string, keys?: readonly string[]) => (
    <DropdownMenuItem
      key={act}
      rowSize={40}
      label={text}
      showSubLabel={false}
      showCheckbox={false}
      bare
      leading={<Ic n={icon} className={styles.mic} />}
      showShortcut={!!keys}
      shortcuts={keys ? [...keys] : []}
      tabIndex={-1}
      className={styles.mi}
      data-gi=""
      data-act={act}
      data-name={text}
    />
  );
  return (
    <>
      <ListRow
        as="div"
        size="lg"
        className={styles.acctHead}
        leading={<Avatar size={40} variant={url ? 'imageWithBg' : 'text'} name={person.name} {...(url ? { src: url, alt: '' } : {})} />}
        title={person.name}
        description={
          <>
            {person.email}
            {showRole && person.role ? (
              <>
                <br />
                {person.role}
              </>
            ) : null}
          </>
        }
      />
      <Divider className={styles.sep} />
      <GlideBox className={`${styles.ml} ${styles.mlAcct} ${glideHostClass}`} role="menu" aria-label={t('data.navbar.account')}>
        {MENU_ITEMS.map((m) => item(m.act, m.icon, t(m.key), m.keys))}
        <Divider className={styles.sep} decorative={false} />
        {item('signout', 'logout', t('data.navbar.signOut'), ['⇧', '⌘', 'Q'])}
      </GlideBox>
    </>
  );
}

/** The account chip's menu. `onSignOut` runs for Sign out; every other item announces that it opens in the app. */
export interface AccountMenuProps {
  open: boolean;
  trigger: HTMLElement | null;
  person: NavbarPerson;
  showRole?: boolean | undefined;
  focus?: 'first' | 'last' | undefined;
  onClose: (restore: boolean) => void;
  onSignOut: () => void;
}

export function AccountMenu({ open, trigger, person, showRole, focus, onClose, onSignOut }: AccountMenuProps) {
  const { t, say } = useNavbarEnv();
  return (
    <NavPopover
      open={open}
      trigger={trigger}
      kind="menu"
      label={t('data.navbar.account')}
      width={288}
      focus={focus ?? 'first'}
      onClose={onClose}
      onPick={(it) => {
        const act = it.dataset.act;
        onClose(true);
        if (act === 'signout') onSignOut();
        else say(t('data.navbar.opensInApp', { name: it.dataset.name ?? '' }));
      }}
    >
      <AccountMenuBody person={person} showRole={showRole} />
    </NavPopover>
  );
}
