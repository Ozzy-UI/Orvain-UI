import { describe, expect, it } from 'vitest';
import { comboTypeAhead } from './select';
import {
  shareCoveredBy,
  shareGrant,
  shareIsEmail,
  shareIsTeam,
  shareReachSentence,
  shareReconcilePending,
  shareRestore,
  shareRevoke,
  shareSend,
  shareSentence,
  shareSetLevel,
  shareTeamId,
  shareTeamValue,
  shareWithout,
  type ShareAccess,
  type ShareTeam,
} from './share';

const base: ShareAccess[] = [
  { id: 'sam', level: 'owner' },
  { id: 'maya', level: 'edit' },
  { id: 'liam', level: 'view' },
];

describe('share model', () => {
  it('knows a full address from a half one', () => {
    expect(shareIsEmail('tom@orvain.dev')).toBe(true);
    expect(shareIsEmail(' tom@orvain.dev ')).toBe(true);
    expect(shareIsEmail('tom@orvain')).toBe(false);
    expect(shareIsEmail('tom orvain.dev')).toBe(false);
    expect(shareIsEmail('a@b.c')).toBe(false);
  });

  it('grants in order, once, and keeps what someone already has', () => {
    const next = shareGrant(base, ['tom', 'maya', 'tom', 'mei'], 'comment');
    expect(next.map((a) => `${a.id}:${a.level}`)).toEqual(['sam:owner', 'maya:edit', 'liam:view', 'tom:comment', 'mei:comment']);
  });

  it('removes a person and puts them back where they sat', () => {
    const r = shareRevoke(base, 'maya');
    expect(r?.next.map((a) => a.id)).toEqual(['sam', 'liam']);
    expect(r?.index).toBe(1);
    expect(shareRestore(r!.next, r!.entry, r!.index).map((a) => a.id)).toEqual(['sam', 'maya', 'liam']);
    expect(shareRestore(base, { id: 'maya', level: 'edit' }, 1)).toHaveLength(3);
    expect(shareRestore([base[0]!], { id: 'liam', level: 'view' }, 5).map((a) => a.id)).toEqual(['sam', 'liam']);
  });

  it('never removes or changes the owner', () => {
    expect(shareRevoke(base, 'sam')).toBeNull();
    expect(shareRevoke(base, 'nobody')).toBeNull();
    expect(shareSetLevel(base, 'sam', 'view')[0]?.level).toBe('owner');
    expect(shareSetLevel(base, 'liam', 'edit')[2]?.level).toBe('edit');
    expect(shareWithout(base, ['sam', 'liam']).map((a) => a.id)).toEqual(['sam', 'maya']);
  });

  it('words the general access truthfully', () => {
    expect(shareSentence('restricted', 'view', 3)).toBe('data.combobox.shareSentenceRestricted');
    expect(shareSentence('restricted', 'edit', 1)).toBe('data.combobox.shareSentenceRestrictedOne');
    expect(shareSentence('link', 'edit', 3)).toBe('data.combobox.shareSentenceEdit');
    expect(shareSentence('link', 'comment', 3)).toBe('data.combobox.shareSentenceComment');
    expect(shareSentence('link', 'view', 1)).toBe('data.combobox.shareSentenceView');
  });
});

describe('select-only type-ahead', () => {
  const labels = ['Can edit', 'Can comment', 'Can view', 'Remove access'];
  it('walks the rows that share a letter and narrows with more letters', () => {
    expect(comboTypeAhead(labels, 0, 'c')).toBe(1);
    expect(comboTypeAhead(labels, 1, 'c')).toBe(2);
    expect(comboTypeAhead(labels, 2, 'c')).toBe(0);
    expect(comboTypeAhead(labels, 0, 'can v')).toBe(2);
    expect(comboTypeAhead(labels, 0, 'r')).toBe(3);
    expect(comboTypeAhead(labels, 0, 'z')).toBe(-1);
    expect(comboTypeAhead([], 0, 'a')).toBe(-1);
  });
});

describe('pending invites and teams', () => {
  it('keeps a pending role while the person stays picked and starts newcomers at the default', () => {
    const pending: ShareAccess[] = [{ id: 'mei', level: 'edit' }];
    const next = shareReconcilePending(pending, ['mei', 'tom', 'tom'], 'view');
    expect(next).toEqual([
      { id: 'mei', level: 'edit' },
      { id: 'tom', level: 'view' },
    ]);
    expect(shareReconcilePending(next, ['tom'], 'view')).toEqual([{ id: 'tom', level: 'view' }]);
  });

  it('sends each pending person at their own role, once', () => {
    const sent = shareSend(base, [
      { id: 'mei', level: 'edit' },
      { id: 'maya', level: 'view' },
      { id: 'tom', level: 'comment' },
    ]);
    expect(sent.map((a) => `${a.id}:${a.level}`)).toEqual(['sam:owner', 'maya:edit', 'liam:view', 'mei:edit', 'tom:comment']);
  });

  it('says who a team already covers', () => {
    const teams: ShareTeam[] = [{ id: 'design', name: 'Design', members: ['priya', 'sofia'] }];
    expect(shareIsTeam(shareTeamValue('design'))).toBe(true);
    expect(shareTeamId('team:design')).toBe('design');
    expect(shareCoveredBy(teams, ['team:design'], 'priya')?.name).toBe('Design');
    expect(shareCoveredBy(teams, ['maya'], 'priya')).toBeUndefined();
    expect(shareCoveredBy(teams, ['team:design'], 'tom')).toBeUndefined();
  });

  it('words the capsule line from the capsule and the link role', () => {
    expect(shareReachSentence('invited', 'edit')).toBe('data.combobox.shareReachInvited');
    expect(shareReachSentence('workspace', 'comment')).toBe('data.combobox.shareReachWorkspaceComment');
    expect(shareReachSentence('anyone', 'view')).toBe('data.combobox.shareSentenceView');
  });
});
