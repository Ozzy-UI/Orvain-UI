/**
 * Small shared maths of the sign-in blocks: the password rules and their strength, the demo code
 * check, the resend clock and the pieces of a message that holds `{slot}` names. Plain TypeScript.
 */

const AUTH_EMAIL_RE = /^[^\s@,;]+@[^\s@,;]+\.[a-z]{2,}$/i;
export const authIsEmail = (s: string) => AUTH_EMAIL_RE.test(s);

export interface AuthRule {
  key: 'len' | 'up' | 'num' | 'sym';
  test: (v: string) => boolean;
}
export const AUTH_RULES: readonly AuthRule[] = [
  { key: 'len', test: (v) => v.length >= 8 },
  { key: 'up', test: (v) => /[A-Z]/.test(v) },
  { key: 'num', test: (v) => /\d/.test(v) },
  { key: 'sym', test: (v) => /[^A-Za-z0-9\s]/.test(v) },
];
/** 0 for nothing typed, otherwise 1 to 4: how many rules are met (never below 1). */
export const authTier = (v: string) => (v ? Math.max(1, AUTH_RULES.filter((r) => r.test(v)).length) : 0);
export const authStrong = (v: string) => AUTH_RULES.every((r) => r.test(v));
export const authMissingRules = (v: string) => AUTH_RULES.filter((r) => !r.test(v)).map((r) => r.key);

/** Demo: 000000 is the wrong code, any other six digits pass. */
const AUTH_WRONG_CODE = '000000';
export const authCodeOk = (code: string) => code !== AUTH_WRONG_CODE;
export const AUTH_RESEND_SECS = 30;
/** 28 becomes "0:28". */
export const authClock = (n: number) => `0:${String(n).padStart(2, '0')}`;

/** Counts down once a second. Returns a stop function; `done` fires at zero. */
export function authCountdown(secs: number, onTick: (left: number) => void, onDone: () => void): () => void {
  let left = secs;
  onTick(left);
  const iv = setInterval(() => {
    left -= 1;
    if (left <= 0) {
      clearInterval(iv);
      onDone();
    } else onTick(left);
  }, 1000);
  return () => clearInterval(iv);
}

/** Splits a message that holds `{name}`-style slots into text and slot parts, in order. */
export function authSlots(template: string): Array<{ slot: string } | { text: string }> {
  return template
    .split(/(\{[a-zA-Z]+\})/)
    .filter(Boolean)
    .map((p) => (/^\{[a-zA-Z]+\}$/.test(p) ? { slot: p.slice(1, -1) } : { text: p }));
}

export const authInitials = (name: string) =>
  name
    .split(' ')
    .map((w) => w[0] ?? '')
    .slice(0, 2)
    .join('');

/** "a, b and c" with the word for "and" given by the language. */
export const authListWords = (a: readonly string[], and: string) => (a.length < 2 ? a.join('') : `${a.slice(0, -1).join(', ')} ${and} ${a[a.length - 1]}`);

