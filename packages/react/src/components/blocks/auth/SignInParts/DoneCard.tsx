import { useEffect, useRef } from 'react';
import { authInitials } from '@orvain/utils';
import { iconCheck } from './icons';
import { IconBase } from '../../../Icon/IconBase';
import { Avatar } from '../../../Avatar';
import { AuthButton } from './AuthButton';
import { AuthHead, type AuthHeadHandle } from './AuthHead';
import { useShell, useT, styles } from './shell';

export interface DoneCardProps {
  title: string;
  body: string;
  /** The row naming who signed in. */
  who?: { name: string; sub: string } | undefined;
  cta?: string | undefined;
  again?: string | undefined;
  onAgain: () => void;
}

/** The done state: it replaces the card's content and focus goes to its title. */
export function DoneCard({ title, body, who, cta, again, onAgain }: DoneCardProps) {
  const t = useT();
  const { say } = useShell();
  const h = useRef<AuthHeadHandle>(null);
  useEffect(() => {
    h.current?.focus();
    say(`${title}. ${body}`);
    // announced once when it appears
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return (
    <div className={styles.dnv}>
      <span className={styles.big} aria-hidden="true">
        <IconBase icon={iconCheck} size={26} strokeWidth={2} />
      </span>
      <AuthHead ref={h} title={title} sub={body} center noTile />
      {who ? (
        <div className={styles.who}>
          <Avatar variant="soft" size={28} initials={authInitials(who.name)} className={styles.av} aria-hidden="true" />
          <span className={styles.whoTx}>
            <b>{who.name}</b>
            <span>{who.sub}</span>
          </span>
        </div>
      ) : null}
      <div className={styles.acts2}>
        <AuthButton onClick={() => say(t('data.signIn.wouldOpenWorkspace'))}>{cta ?? t('data.signIn.continue')}</AuthButton>
        <AuthButton secondary onClick={onAgain}>
          {again ?? t('data.signIn.startOver')}
        </AuthButton>
      </div>
    </div>
  );
}
