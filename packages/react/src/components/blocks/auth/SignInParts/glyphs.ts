import { iconFingerprint, iconMail, iconMessage, iconSmartphone, iconPhoneCall } from './icons';
import { useT } from './shell';

export type AuthGlyph = 'message' | 'call' | 'mail' | 'passkey' | 'phone';

export const GLYPHS = { message: iconMessage, call: iconPhoneCall, mail: iconMail, passkey: iconFingerprint, phone: iconSmartphone } as const;

export type AuthTone = 'success' | 'info' | 'error';

export type ProviderKey = 'passkey' | 'google' | 'apple';

export const PV_NAMES: Record<'google' | 'apple', string> = { google: 'Google', apple: 'Apple' };

export function useProviderName() {
  const t = useT();
  return (k: string) => (k === 'passkey' ? t('data.signIn.passkeyName') : k === 'google' || k === 'apple' ? PV_NAMES[k] : k === 'phone' ? t('data.signIn.nameYourPhone') : t('data.signIn.nameEmail'));
}
