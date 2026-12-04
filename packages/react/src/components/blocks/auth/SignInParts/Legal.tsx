import { authSlots } from '@orvain/utils';
import { styles, useShell, useT } from './shell';

export interface LegalProps {
  /** "By creating an account…" instead of "By continuing…". */
  creating?: boolean;
}

/** "By continuing you agree to the Terms and Privacy policy." with real links. */
export function Legal({ creating = false }: LegalProps) {
  const t = useT();
  const { say } = useShell();
  const link = (k: 'terms' | 'privacy') => (
    <a
      href={`#${k}`}
      onClick={(e) => {
        e.preventDefault();
        say(t('data.signIn.wouldOpenTab', { name: t(`data.signIn.${k}`) }));
      }}
    >
      {t(`data.signIn.${k}`)}
    </a>
  );
  return (
    <p className={styles.legal}>
      {authSlots(t(creating ? 'data.signIn.legalCreating' : 'data.signIn.legalContinuing')).map((p, i) => ('slot' in p ? <span key={i} style={{ display: 'contents' }}>{link(p.slot === 'terms' ? 'terms' : 'privacy')}</span> : p.text))}
    </p>
  );
}
