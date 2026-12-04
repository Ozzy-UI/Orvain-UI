import { describe, expect, it } from 'vitest';
import { accountCompletion, accountList, accountFind, accountInitials, accountMove, accountRank, accountRuns, accountSearch, accountTopHits, type AccountRecord, type PersonRecord } from './account';

const acc = (id: string, name: string, industry = 'Retail', city = 'Toronto'): AccountRecord => ({ id, name, industry, city, contacts: 3, arr: 100, deals: 1, status: 'customer', tone: 'blue', owner: 'Ana Ruiz', last: '' });
const accounts = [acc('nwl', 'Northwind Logistics', 'Logistics'), acc('ngp', 'Northgate Partners', 'Consulting', 'Boston'), acc('mfr', 'Meridian Freight', 'Logistics', 'Calgary'), acc('nvh', 'Novara Health', 'Healthcare', 'Halifax')];
const people: PersonRecord[] = [
  { id: 'p-ana', name: 'Ana Ruiz', role: 'Head of operations', company: 'nwl', email: 'ana@x.co', local: 'Toronto · 09:42' },
  { id: 'p-alex', name: 'Alex Nordin', role: 'Chief financial officer', company: 'ngp', email: 'alex@x.co', local: 'Boston · 09:42' },
];

describe('account search model', () => {
  it('prefers a word start to an earlier run inside a word', () => {
    expect(accountFind('Northwind Logistics', 'nor')).toBe(0);
    expect(accountFind('Alex Nordin', 'nor')).toBe(5);
    expect(accountFind('Banorte North', 'nor')).toBe(8);
    expect(accountFind('Anything', 'zzz')).toBe(-1);
    expect(accountRank('Alex Nordin', 'nor')).toBe(1);
    expect(accountRank('Meridian', 'dia')).toBe(2);
  });

  it('marks the typed run', () => {
    expect(accountRuns('Alex Nordin', 'NOR')).toEqual([
      { text: 'Alex ', hit: false },
      { text: 'Nor', hit: true },
      { text: 'din', hit: false },
    ]);
    expect(accountRuns('Alex', '')).toEqual([{ text: 'Alex', hit: false }]);
  });

  it('ranks names first, then the second line, and keeps accounts and people apart', () => {
    const r = accountSearch(accounts, people, 'nor');
    expect(r.accounts.map((h) => h.item.id)).toEqual(['nwl', 'ngp']);
    expect(r.people.map((h) => [h.item.id, h.inMeta])).toEqual([['p-alex', false], ['p-ana', true]]);
    const byCity = accountSearch(accounts, people, 'logistics');
    expect(byCity.accounts.map((h) => [h.item.id, h.inMeta])).toEqual([['nwl', false], ['mfr', true]]);
    expect(byCity.people.map((h) => [h.item.id, h.inMeta])).toEqual([['p-ana', true]]);
    expect(accountSearch(accounts, people, '   ').accounts).toEqual([]);
  });

  it('interleaves accounts and people by how well they match', () => {
    const hits = accountTopHits(accounts, people, 'nor');
    expect(hits.map((h) => h.hit.item.id)).toEqual(['nwl', 'ngp', 'p-alex', 'p-ana']);
    expect(accountTopHits(accounts, people, 'ana')[0]?.hit.item.id).toBe('p-ana');
  });

  it('finishes a name only when it starts with the typed text, keeping the typed case', () => {
    expect(accountCompletion('nor', 'Northwind Logistics')).toBe('northwind Logistics');
    expect(accountCompletion('Northwind Logistics', 'Northwind Logistics')).toBeNull();
    expect(accountCompletion('ord', 'Alex Nordin')).toBeNull();
    expect(accountCompletion('', 'Alex')).toBeNull();
    expect(accountCompletion('a', null)).toBeNull();
  });

  it('wraps the highlighted row at the ends', () => {
    expect(accountMove(3, -1, 1)).toBe(0);
    expect(accountMove(3, -1, -1)).toBe(2);
    expect(accountMove(3, 2, 1)).toBe(0);
    expect(accountMove(3, 0, -1)).toBe(2);
    expect(accountMove(0, 0, 1)).toBe(-1);
  });

  it('takes two capitals for a tile and skips little words and notes', () => {
    expect(accountInitials('Northwind Logistics')).toBe('NL');
    expect(accountInitials('Nordic Supply Co.')).toBe('NS');
    expect(accountInitials('Bank of the North (formerly X)')).toBe('BN');
    expect(accountInitials('123')).toBe('');
  });

  it('lists recent searches and chosen accounts while the field is empty', () => {
    const l = accountList({ accounts, people, query: ' ', layout: 'groups', recent: ['Northwind', 'Nordic'], idle: ['nvh', 'zzz'] });
    expect(l.sections.map((s) => [s.id, s.rows.map((r) => r.key)])).toEqual([
      ['recent', ['recent:Northwind', 'recent:Nordic']],
      ['idle', ['account:nvh']],
    ]);
    expect(accountList({ accounts, people, query: '', layout: 'hits', recent: [], idle: [] }).rows).toEqual([]);
  });

  it('lists accounts and people apart, or together with the best first', () => {
    const base = { accounts, people, query: 'nor', recent: [], idle: [] };
    const groups = accountList({ ...base, layout: 'groups' });
    expect(groups.sections.map((s) => [s.id, s.n, s.rows.length])).toEqual([['accounts', 2, 2], ['people', 2, 2]]);
    const hits = accountList({ ...base, layout: 'hits' });
    expect(hits.sections).toHaveLength(1);
    expect(hits.rows.map((r) => [r.key, r.top ?? false])).toEqual([['account:nwl', true], ['account:ngp', false], ['person:p-alex', false], ['person:p-ana', false]]);
  });

  it('offers to create the account when nothing matches', () => {
    const l = accountList({ accounts, people, query: 'zebra', layout: 'groups', recent: ['x'], idle: ['nwl'] });
    expect(l.empty).toBe(true);
    expect(l.sections).toEqual([]);
    expect(l.create).toMatchObject({ kind: 'create', text: 'zebra' });
    expect(l.rows).toEqual([l.create]);
  });
});
