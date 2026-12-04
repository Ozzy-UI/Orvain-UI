/**
 * Framework-free model for the share block: who has access and at which level,
 * how a grant, a removal and its undo change that list, which words the
 * general-access sentence needs, and what counts as an email address. It
 * draws nothing; React and Vue render from it.
 */

export type ShareRole = 'edit' | 'comment' | 'view';
/** A person's level: the owner cannot be changed or removed. */
export type ShareLevel = 'owner' | ShareRole;
export type ShareGeneral = 'restricted' | 'link';

export interface ShareAccess {
  /** The person's id, or the address of someone invited by email. */
  id: string;
  level: ShareLevel;
}

const EMAIL = /^[^\s@,;]+@[^\s@,;]+\.[a-z]{2,}$/i;

/** A full address: something, an @, a domain and a dot-ending of two letters or more. */
export function shareIsEmail(text: string): boolean {
  return EMAIL.test(text.trim());
}

/** Adds each id at `role`, in order; someone who already has access keeps what they have. */
export function shareGrant(access: readonly ShareAccess[], ids: readonly string[], role: ShareRole): ShareAccess[] {
  const have = new Set(access.map((a) => a.id));
  const fresh = ids.filter((id, i) => !have.has(id) && ids.indexOf(id) === i).map((id): ShareAccess => ({ id, level: role }));
  return [...access, ...fresh];
}

/** Takes `ids` out of the list (the owner stays). */
export function shareWithout(access: readonly ShareAccess[], ids: readonly string[]): ShareAccess[] {
  const gone = new Set(ids);
  return access.filter((a) => a.level === 'owner' || !gone.has(a.id));
}

export interface ShareRemoval {
  next: ShareAccess[];
  /** What was removed and where it sat, so an undo can put it back. */
  entry: ShareAccess;
  index: number;
}

/** Removes one person; `null` for the owner or someone not in the list. */
export function shareRevoke(access: readonly ShareAccess[], id: string): ShareRemoval | null {
  const index = access.findIndex((a) => a.id === id);
  const entry = access[index];
  if (!entry || entry.level === 'owner') return null;
  return { next: access.filter((_, i) => i !== index), entry, index };
}

/** Puts a removed person back where they were (at the end when the list is shorter now). */
export function shareRestore(access: readonly ShareAccess[], entry: ShareAccess, index: number): ShareAccess[] {
  if (access.some((a) => a.id === entry.id)) return [...access];
  const next = [...access];
  next.splice(Math.min(index, next.length), 0, entry);
  return next;
}

/** Changes one person's level (never the owner's). */
export function shareSetLevel(access: readonly ShareAccess[], id: string, role: ShareRole): ShareAccess[] {
  return access.map((a) => (a.id === id && a.level !== 'owner' ? { ...a, level: role } : a));
}

export type ShareSentence =
  | 'data.combobox.shareSentenceRestricted'
  | 'data.combobox.shareSentenceRestrictedOne'
  | 'data.combobox.shareSentenceEdit'
  | 'data.combobox.shareSentenceComment'
  | 'data.combobox.shareSentenceView';

/**
 * The key of the sentence under General access. It always follows the state:
 * restricted names how many people can open it; a link names what a stranger
 * with it can do.
 */
export function shareSentence(general: ShareGeneral, linkRole: ShareRole, people: number): ShareSentence {
  if (general === 'restricted') return people === 1 ? 'data.combobox.shareSentenceRestrictedOne' : 'data.combobox.shareSentenceRestricted';
  return linkRole === 'edit' ? 'data.combobox.shareSentenceEdit' : linkRole === 'comment' ? 'data.combobox.shareSentenceComment' : 'data.combobox.shareSentenceView';
}

/* ─── Pending invites: picks wait in the access list with their own role until one Send ─── */

/**
 * Reconciles the pending list with the picks the field now holds: someone
 * still picked keeps the role already set for them, someone new starts at
 * `role`, someone no longer picked is dropped. Order follows the picks.
 */
export function shareReconcilePending(pending: readonly ShareAccess[], ids: readonly string[], role: ShareRole): ShareAccess[] {
  return ids.filter((id, i) => ids.indexOf(id) === i).map((id) => pending.find((p) => p.id === id) ?? { id, level: role });
}

/** What Send does: every pending person joins the access list at their own role (someone already in keeps what they have). */
export function shareSend(access: readonly ShareAccess[], pending: readonly ShareAccess[]): ShareAccess[] {
  const have = new Set(access.map((a) => a.id));
  return [...access, ...pending.filter((p, i) => !have.has(p.id) && pending.findIndex((q) => q.id === p.id) === i).map((p): ShareAccess => ({ id: p.id, level: p.level }))];
}

/* ─── Teams: one pick shares with everyone in the team ─── */

/** A team's value in a picker and in the access list: its id behind this prefix, so it never collides with a person's id. */
const SHARE_TEAM_PREFIX = 'team:';

export interface ShareTeam {
  id: string;
  name: string;
  /** The ids of the people in the team. */
  members: readonly string[];
}

export const shareTeamValue = (teamId: string): string => `${SHARE_TEAM_PREFIX}${teamId}`;
export const shareIsTeam = (id: string): boolean => id.startsWith(SHARE_TEAM_PREFIX);
export const shareTeamId = (value: string): string => (shareIsTeam(value) ? value.slice(SHARE_TEAM_PREFIX.length) : value);

/**
 * The team that already covers this person: one of `holders` (ids in the
 * access list or picked in the field) that is a team with the person in it. A
 * covered person is shown as "in Design" and is never invited a second time.
 */
export function shareCoveredBy(teams: readonly ShareTeam[], holders: readonly string[], personId: string): ShareTeam | undefined {
  return teams.find((t) => holders.includes(shareTeamValue(t.id)) && t.members.includes(personId));
}

export type ShareReach = 'invited' | 'workspace' | 'anyone';
export const SHARE_REACHES: readonly ShareReach[] = ['invited', 'workspace', 'anyone'];

export type ShareReachSentence =
  | 'data.combobox.shareReachInvited'
  | 'data.combobox.shareReachWorkspaceEdit'
  | 'data.combobox.shareReachWorkspaceComment'
  | 'data.combobox.shareReachWorkspaceView'
  | 'data.combobox.shareSentenceEdit'
  | 'data.combobox.shareSentenceComment'
  | 'data.combobox.shareSentenceView';

/** The key of the line under the General access capsule; it always follows the capsule and the link role. */
export function shareReachSentence(reach: ShareReach, linkRole: ShareRole): ShareReachSentence {
  if (reach === 'invited') return 'data.combobox.shareReachInvited';
  if (reach === 'workspace') return linkRole === 'edit' ? 'data.combobox.shareReachWorkspaceEdit' : linkRole === 'comment' ? 'data.combobox.shareReachWorkspaceComment' : 'data.combobox.shareReachWorkspaceView';
  return linkRole === 'edit' ? 'data.combobox.shareSentenceEdit' : linkRole === 'comment' ? 'data.combobox.shareSentenceComment' : 'data.combobox.shareSentenceView';
}
