import type { TaPerson } from './field';

export interface TaAudienceLabel {
  /** The people whose names the label shows (first names). */
  names: string[];
  /** How many are notified. */
  count: number;
  muted: number;
  /** "none" · "muted" · "one" · "two" · "many". */
  form: 'none' | 'muted' | 'one' | 'two' | 'many';
}

/** Who gets notified: the mentioned people minus the muted ones. */
export function taAudience(mentions: readonly TaPerson[], muted: ReadonlySet<string>): { on: TaPerson[]; muted: TaPerson[]; label: TaAudienceLabel } {
  const on = mentions.filter((p) => !muted.has(p.id));
  const mu = mentions.filter((p) => muted.has(p.id));
  const form: TaAudienceLabel['form'] = !mentions.length ? 'none' : !on.length ? 'muted' : on.length === 1 ? 'one' : on.length === 2 ? 'two' : 'many';
  return { on, muted: mu, label: { names: on.slice(0, 2).map((p) => p.first), count: on.length, muted: mu.length, form } };
}
