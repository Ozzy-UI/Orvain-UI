import { clsx } from 'clsx';
import { iconFingerprint } from './icons';
import { FlatButton } from '../../../FlatButton';
import { IconBase } from '../../../Icon/IconBase';
import { AppleMark } from './AppleMark';
import { GoogleMark } from './GoogleMark';
import type { ProviderKey} from './glyphs';
import { PV_NAMES, useProviderName } from './glyphs';
import { useT, styles } from './shell';

export interface ProvidersProps {
  up?: boolean;
  kinds?: readonly ProviderKey[];
  /** The provider that is being opened. */
  busy: string | null;
  onPick: (k: ProviderKey) => void;
}

/** Passkey, Google and Apple with their names; the pressed one shows a spinner, then reports. */
export function Providers({ up = false, kinds = ['passkey', 'google', 'apple'], busy, onPick }: ProvidersProps) {
  const t = useT();
  const nameOf = useProviderName();
  const label = (k: ProviderKey) => (k === 'passkey' ? t('data.signIn.passkeyLabel') : PV_NAMES[k]);
  const glyph = (k: ProviderKey) => (k === 'passkey' ? <IconBase icon={iconFingerprint} size={18} /> : k === 'google' ? <GoogleMark /> : <AppleMark />);
  return (
    <div className={clsx(styles.pvs, kinds.length === 2 && styles.pvs2)} role="group" aria-label={t(up ? 'data.signIn.pvGroupUp' : 'data.signIn.pvGroupIn')}>
      {kinds.map((k) => (
        <FlatButton key={k} variant="soft" intent="neutral" size="44" compact rightIcon={false} swapLeftIcon={glyph(k)} loading={busy === k} aria-label={t(up ? 'data.signIn.pvSignUp' : 'data.signIn.pvSignIn', { name: nameOf(k) })} onClick={() => !busy && onPick(k)}>
          {busy === k ? t(k === 'passkey' ? 'data.signIn.waiting' : 'data.signIn.opening') : label(k)}
        </FlatButton>
      ))}
    </div>
  );
}
