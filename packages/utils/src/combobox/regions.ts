/**
 * Framework-free model for the country regions block: countries belong to a
 * region (their option's `end`), a region ticks all of its countries at once,
 * and a region with every country picked shows as one token. It draws nothing.
 */

import type { ComboOption } from './index';

/** The value prefix of a region row and a region token. */
const COMBO_REGION_PREFIX = 'reg:';

export interface ComboRegion {
  /** `reg:` plus the label, the value of its row and its token. */
  value: string;
  label: string;
  /** The values of the countries in it, in list order. */
  members: string[];
}

export type ComboRegionState = 'on' | 'part' | 'off';

export const comboIsRegion = (value: string): boolean => value.startsWith(COMBO_REGION_PREFIX);

/** Regions in first-seen order, from the `end` of each country option. */
export function comboRegions(options: readonly ComboOption[]): ComboRegion[] {
  const out = new Map<string, ComboRegion>();
  for (const o of options) {
    if (!o.end) continue;
    const at = out.get(o.end);
    if (at) at.members.push(o.value);
    else out.set(o.end, { value: `${COMBO_REGION_PREFIX}${o.end}`, label: o.end, members: [o.value] });
  }
  return [...out.values()];
}

/** How many of a region's countries are picked, and whether that is none, some or all. */
export function comboRegionState(region: ComboRegion, picked: readonly string[]): { count: number; total: number; state: ComboRegionState } {
  const set = new Set(picked);
  const count = region.members.filter((m) => set.has(m)).length;
  return { count, total: region.members.length, state: count === 0 ? 'off' : count === region.members.length ? 'on' : 'part' };
}

/** The picks after pressing a region: every country in it is picked, or, when all already are, none. */
export function comboRegionToggle(region: ComboRegion, picked: readonly string[]): string[] {
  if (comboRegionState(region, picked).state === 'on') return picked.filter((v) => !region.members.includes(v));
  const have = new Set(picked);
  return [...picked, ...region.members.filter((m) => !have.has(m))];
}

/** The token values for the picks: a token per full region (in region order), then each other pick in pick order. */
export function comboRegionTokens(regions: readonly ComboRegion[], picked: readonly string[]): string[] {
  const full = regions.filter((r) => comboRegionState(r, picked).state === 'on');
  const inFull = new Set(full.flatMap((r) => r.members));
  return [...full.map((r) => r.value), ...picked.filter((v) => !inFull.has(v))];
}

/** The picks after removing a token: a region token takes all of its countries out. */
export function comboRegionRemove(regions: readonly ComboRegion[], picked: readonly string[], token: string): string[] {
  const r = regions.find((x) => x.value === token);
  return r ? picked.filter((v) => !r.members.includes(v)) : picked.filter((v) => v !== token);
}
