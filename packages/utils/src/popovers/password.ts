/**
 * State and maths of the Password popover blocks: the four rules, the strength
 * tier and verdict, the footer under the field, the strong password the third
 * look offers and the frames of the roll that writes it into the field.
 * Framework-free and markup-free; the views live in the React and Vue packages.
 * Every random choice reads `crypto.getRandomValues`, never `Math.random`.
 */

/* ── demo data ──────────────────────────────────────────────────────────── */

/** The work email the demo sign-up card starts with, and a long one to see how the layout copes. */
export const PASSWORD_DEMO_EMAIL = 'maya@northwind.co';
export const PASSWORD_DEMO_EMAIL_LONG = 'maximiliana.alvarez-fitzgerald@northwind-logistics.co';

/* ── the rules ──────────────────────────────────────────────────────────── */

export type PasswordRuleKey = 'len' | 'up' | 'num' | 'sym';

export interface PasswordRule {
  key: PasswordRuleKey;
  test: (value: string) => boolean;
}

/** The four requirements, in the order the checklist draws them. */
const PASSWORD_RULES: readonly PasswordRule[] = [
  { key: 'len', test: (v) => v.length >= 8 },
  { key: 'up', test: (v) => /[A-Z]/.test(v) },
  { key: 'num', test: (v) => /\d/.test(v) },
  { key: 'sym', test: (v) => /[^A-Za-z0-9\s]/.test(v) },
];

const PASSWORD_RULE_COUNT = PASSWORD_RULES.length;

/** 0 = nothing typed, 1 to 3 = that many rules met (at least 1), 4 = all four. */
export type PasswordTier = 0 | 1 | 2 | 3 | 4;

export type PasswordVerdictKey = 'notSet' | 'weak' | 'fair' | 'almost' | 'strong';

const VERDICT_KEYS: readonly PasswordVerdictKey[] = ['notSet', 'weak', 'fair', 'almost', 'strong'];

/** How many of the four rules the value meets. */
export function passwordMet(value: string): number {
  return PASSWORD_RULES.filter((r) => r.test(value)).length;
}

/** Rules met, but never below 1 once something is typed (so the bar shows the first red segment). */
export function passwordTier(value: string): PasswordTier {
  return (value ? Math.max(1, passwordMet(value)) : 0) as PasswordTier;
}

export function passwordVerdictKey(tier: PasswordTier): PasswordVerdictKey {
  return VERDICT_KEYS[tier] as PasswordVerdictKey;
}

/** The rules the value does not meet yet, in checklist order. */
export function passwordMissing(value: string): PasswordRuleKey[] {
  return PASSWORD_RULES.filter((r) => !r.test(value)).map((r) => r.key);
}

export function passwordComplete(value: string): boolean {
  return passwordMet(value) === PASSWORD_RULE_COUNT;
}

export interface PasswordRuleState {
  key: PasswordRuleKey;
  met: boolean;
  /** Not met after the field was left with something typed: the mark turns red. */
  miss: boolean;
}

/** Each rule with its state; `left` is true once the field was left with a value. */
export function passwordRuleStates(value: string, left = false): PasswordRuleState[] {
  return PASSWORD_RULES.map((r) => {
    const met = r.test(value);
    return { key: r.key, met, miss: left && !!value && !met };
  });
}

/** "a, b and c": the missing rules as a sentence. `and` is the word between the last two. */
export function passwordJoin(words: readonly string[], and: string): string {
  if (words.length < 2) return words.join('');
  return `${words.slice(0, -1).join(', ')} ${and} ${words[words.length - 1]}`;
}

/* ── the footer under the field ─────────────────────────────────────────── */

export type PasswordFootKind = 'none' | 'err' | 'warn' | 'ok';

export interface PasswordFoot {
  kind: PasswordFootKind;
  /** Rules still missing (for `err`). */
  missing: PasswordRuleKey[];
}

/**
 * What the footer says: after leaving the field the unmet rules turn the box
 * red and are named; otherwise Caps Lock, otherwise "Strong password.".
 */
export function passwordFoot(value: string, left: boolean, caps: boolean): PasswordFoot {
  const missing = passwordMissing(value);
  if (left && value && missing.length) return { kind: 'err', missing };
  if (caps) return { kind: 'warn', missing };
  if (value && !missing.length) return { kind: 'ok', missing };
  return { kind: 'none', missing };
}

/** Leaving the field with a value marks the rules; typing it complete clears the mark. */
export function passwordLeftAfterInput(left: boolean, value: string): boolean {
  return left && !passwordComplete(value);
}

/** Caps Lock, from a keyboard event. */
export function passwordCapsLock(event: { getModifierState?: (key: string) => boolean }): boolean {
  return !!event.getModifierState?.('CapsLock');
}

/* ── the ring (the padlock fills a quarter per rule) ────────────────────── */

export const PASSWORD_RING_RADIUS = 10.5;
export const PASSWORD_RING_CIRC = 2 * Math.PI * PASSWORD_RING_RADIUS;

/** `stroke-dashoffset` of the ring's arc for `met` rules. */
export function passwordRingOffset(met: number): number {
  return PASSWORD_RING_CIRC * (1 - Math.max(0, Math.min(PASSWORD_RULE_COUNT, met)) / PASSWORD_RULE_COUNT);
}

/* ── randomness ─────────────────────────────────────────────────────────── */

/** A uniform integer in [0, max) from `crypto.getRandomValues` (rejection sampling, no modulo bias). */
export function passwordRandomInt(max: number): number {
  if (max <= 1) return 0;
  const cryptoApi = (globalThis as { crypto?: Crypto }).crypto;
  if (!cryptoApi?.getRandomValues) throw new Error('crypto.getRandomValues is not available');
  const limit = Math.floor(0x100000000 / max) * max;
  const buf = new Uint32Array(1);
  do cryptoApi.getRandomValues(buf);
  while ((buf[0] as number) >= limit);
  return (buf[0] as number) % max;
}

export type PasswordRandom = (max: number) => number;

/* ── the strong password offered by the third look ──────────────────────── */

const LOWER = 'abcdefghjkmnpqrstuvwxyz';
const UPPER = 'ABCDEFGHJKMNPQRSTUVWXYZ';
const DIGITS = '23456789';
const SYMBOLS = '#$%&*+-=?@';
/** Characters the roll flickers through before each one settles. */
const PASSWORD_ROLL_CHARS = 'abcdefghijkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789#$%&*';

/** The password the card first offers (the demo's fixed suggestion). */
export const PASSWORD_FIRST_SUGGESTION = 'kT7#v-Rq2mL-x9W4';

/**
 * A suggestion in three groups, "kT7#v-Rq2mL-x9W4": ambiguous letters left out,
 * and always an uppercase letter, a number and a symbol, so it meets all four
 * rules. `random` defaults to the crypto source.
 */
export function passwordGenerate(random: PasswordRandom = passwordRandomInt): string {
  const pick = (set: string) => set[random(set.length)] as string;
  const parts = [
    pick(UPPER), pick(LOWER), pick(LOWER), pick(DIGITS), pick(SYMBOLS),
    pick(LOWER), pick(UPPER), pick(LOWER), pick(DIGITS), pick(LOWER),
    pick(SYMBOLS), pick(LOWER), pick(UPPER), pick(DIGITS),
  ];
  const s = parts.join('');
  return `${s.slice(0, 4)}-${s.slice(4, 9)}-${s.slice(9)}`;
}

/* ── the roll that writes the suggestion into the field ─────────────────── */

export const PASSWORD_ROLL_MS = 700;

/** How many characters have settled `elapsed` ms into the roll. */
export function passwordRollSettled(length: number, elapsed: number, duration = PASSWORD_ROLL_MS): number {
  return Math.floor(Math.min(1, Math.max(0, elapsed / duration)) * length);
}

/**
 * One frame of the roll: the settled characters of `target` from the left, the
 * rest flickering. At `settled >= length` it is the target itself.
 */
export function passwordRollFrame(target: string, settled: number, random: PasswordRandom = passwordRandomInt): string {
  if (settled >= target.length) return target;
  let rest = '';
  for (let i = settled; i < target.length; i++) rest += PASSWORD_ROLL_CHARS[random(PASSWORD_ROLL_CHARS.length)];
  return target.slice(0, Math.max(0, settled)) + rest;
}

/** A suggestion read out one character at a time, for the live region. */
export function passwordSpell(value: string): string {
  return value.split('').join(' ');
}

/* ── placement of the card ──────────────────────────────────────────────── */

/**
 * Whether the Ring look's side card fits beside the field: the room to the
 * right of the field, less the gap and a margin, against the card's width.
 */
export function passwordSideFits(roomRight: number, cardWidth: number, gap = 14, margin = 8): boolean {
  return roomRight - gap - margin >= cardWidth;
}
