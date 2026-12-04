import { describe, expect, it } from 'vitest';
import {
  tableAriaSort,
  tableGridMove,
  tableNextSort,
  tablePrune,
  tableSpan,
  tableToggle,
  tableToggleAll,
  tableTri,
  tableVisible,
} from '@orvain/utils';

interface Row {
  k: string;
  name: string;
  status: string;
  n: number;
}
const rows: Row[] = [
  { k: 'a', name: 'Linear', status: 'Active', n: 3 },
  { k: 'b', name: 'Notion', status: 'Pending', n: 1 },
  { k: 'c', name: 'Figma', status: 'Active', n: 2 },
  { k: 'd', name: 'Asana', status: 'Inactive', n: 4 },
];
const find = { text: (r: Row) => `${r.name} ${r.status}`, tabOf: (r: Row) => r.status, sorts: { name: (r: Row) => r.name, n: (r: Row) => r.n } };

describe('table engine', () => {
  it('filters by tab and query, then sorts', () => {
    expect(tableVisible(rows, { ...find, tab: 'Active' }).map((r) => r.k)).toEqual(['a', 'c']);
    expect(tableVisible(rows, { ...find, query: 'IO' }).map((r) => r.k)).toEqual(['b']);
    expect(tableVisible(rows, { ...find, sort: { key: 'name', dir: 'asc' } }).map((r) => r.k)).toEqual(['d', 'c', 'a', 'b']);
    expect(tableVisible(rows, { ...find, sort: { key: 'n', dir: 'desc' } }).map((r) => r.k)).toEqual(['d', 'a', 'c', 'b']);
  });
  it('flips the sort on the same header', () => {
    const s = tableNextSort(null, 'name');
    expect(s).toEqual({ key: 'name', dir: 'asc' });
    expect(tableNextSort(s, 'name').dir).toBe('desc');
    expect(tableAriaSort(s, 'name')).toBe('ascending');
    expect(tableAriaSort(s, 'n')).toBeUndefined();
  });
  it('selects a Shift range and drops hidden rows', () => {
    const shown = ['a', 'b', 'c', 'd'];
    let sel = tableToggle({ keys: new Set(), anchor: null }, shown, 'a');
    sel = tableToggle(sel, shown, 'c', true);
    expect([...sel.keys]).toEqual(['a', 'b', 'c']);
    sel = tableToggle(sel, shown, 'a', true);
    expect([...sel.keys]).toEqual([]);
    sel = tableToggle(sel, shown, 'b');
    expect([...tablePrune(sel, ['a', 'c']).keys]).toEqual([]);
  });
  it('turns select-all mixed, on and off', () => {
    const shown = ['a', 'b'];
    expect(tableTri(shown, new Set(['a']))).toBe('mixed');
    const all = tableToggleAll({ keys: new Set(['a']), anchor: null }, shown);
    expect(tableTri(shown, all.keys)).toBe(true);
    expect(tableTri(shown, tableToggleAll(all, shown).keys)).toBe(false);
  });
  it('moves the grid focus and clamps', () => {
    const cols = (r: number) => (r === 0 ? 5 : 3);
    expect(tableGridMove({ row: 0, col: 4 }, 'ArrowDown', 4, cols)).toEqual({ row: 1, col: 2 });
    expect(tableGridMove({ row: 3, col: 0 }, 'ArrowDown', 4, cols)).toEqual({ row: 3, col: 0 });
    expect(tableGridMove({ row: 1, col: 1 }, 'End', 4, cols)).toEqual({ row: 1, col: 2 });
    expect(tableGridMove({ row: 1, col: 1 }, 'End', 4, cols, true)).toEqual({ row: 3, col: 2 });
    expect(tableGridMove({ row: 2, col: 2 }, 'Home', 4, cols, true)).toEqual({ row: 0, col: 0 });
  });
  it('writes a span with the narrow en dash', () => {
    expect(tableSpan('2022-08', '2024')).toBe('Aug 2022 – 2024');
  });
});
