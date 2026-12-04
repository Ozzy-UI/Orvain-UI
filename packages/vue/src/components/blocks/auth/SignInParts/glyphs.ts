import { iconFingerprint, iconMail, iconMessage, iconPhoneCall, iconSmartphone } from './icons';

export type AuthGlyph = 'message' | 'call' | 'mail' | 'passkey' | 'phone';
export const GLYPHS = { message: iconMessage, call: iconPhoneCall, mail: iconMail, passkey: iconFingerprint, phone: iconSmartphone } as const;
export type ProviderKey = 'passkey' | 'google' | 'apple';
export type AuthTone = 'success' | 'info' | 'error';
export const PV_NAMES: Record<'google' | 'apple', string> = { google: 'Google', apple: 'Apple' };
