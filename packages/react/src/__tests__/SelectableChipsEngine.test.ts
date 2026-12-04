import { describe, expect, it } from 'vitest';
import {
  SELECTABLE_ANY,
  SELECTABLE_INITIAL,
  SELECTABLE_SIZES,
  createSelectableKit,
  selectableActive,
  selectableClear,
  selectableCount,
  selectableMoveSize,
  selectableResults,
  selectableSizeCount,
  selectableTeamCount,
  selectableToggleTeam,
} from '@orvain/utils';

describe('selectable chips engine', () => {
  const kit = createSelectableKit();

  it('builds the same kit every time', () => {
    expect(createSelectableKit()).toEqual(kit);
    expect(kit).toHaveLength(340);
    expect(kit.every((k) => (SELECTABLE_SIZES as readonly string[]).includes(k.size))).toBe(true);
  });

  it('counts a size and teams, any when none is chosen', () => {
    expect(selectableCount(kit, null, [])).toBe(340);
    const m = selectableCount(kit, 'M', []);
    expect(m).toBeGreaterThan(0);
    expect(selectableCount(kit, 'M', ['Design']) + selectableCount(kit, 'M', ['Engineering', 'Marketing', 'Sales', 'Support', 'Finance', 'Operations'])).toBe(m);
    expect(selectableResults(kit, SELECTABLE_INITIAL as never)).toBe(selectableCount(kit, 'M', ['Design', 'Support']));
  });

  it('reads what a chip would show', () => {
    const state = { size: 'M', teams: ['Design'] };
    expect(selectableSizeCount(kit, state, SELECTABLE_ANY)).toBe(selectableCount(kit, null, ['Design']));
    expect(selectableTeamCount(kit, state, 'Sales')).toEqual({ count: selectableCount(kit, 'M', ['Sales']), adds: true });
    expect(selectableTeamCount(kit, state, 'Design').adds).toBe(false);
    expect(selectableTeamCount(kit, { size: 'M', teams: [] }, 'Sales').adds).toBe(false);
  });

  it('toggles teams, counts choices and clears', () => {
    const s = selectableToggleTeam({ size: 'M', teams: ['Design'] }, 'Sales');
    expect(s.teams).toEqual(['Design', 'Sales']);
    expect(selectableToggleTeam(s, 'Design').teams).toEqual(['Sales']);
    expect(selectableActive(s)).toBe(3);
    expect(selectableActive(selectableClear())).toBe(0);
  });

  it('moves a radio group with the arrows, wrapping, Home and End', () => {
    const sizes = [SELECTABLE_ANY, ...SELECTABLE_SIZES];
    expect(selectableMoveSize(sizes, 'M', 'ArrowRight')).toBe('L');
    expect(selectableMoveSize(sizes, 'XL', 'ArrowDown')).toBe(SELECTABLE_ANY);
    expect(selectableMoveSize(sizes, SELECTABLE_ANY, 'ArrowLeft')).toBe('XL');
    expect(selectableMoveSize(sizes, 'M', 'Home')).toBe(SELECTABLE_ANY);
    expect(selectableMoveSize(sizes, 'M', 'End')).toBe('XL');
    expect(selectableMoveSize(sizes, 'M', 'a')).toBeNull();
  });
});
