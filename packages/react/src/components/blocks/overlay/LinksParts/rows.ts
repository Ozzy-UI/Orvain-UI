import { LINK_ACCESS, LINK_ROLES, type LinkAccess, type LinkRole } from '@orvain/utils';
import type { ShareListboxRow } from './ShareListbox';
import type { LinksWords } from './useLinksWords';

/** The three "who can open the link" rows: an icon square, the setting and what it means. */
export function accessRows(words: LinksWords, value: LinkAccess): ShareListboxRow[] {
  return LINK_ACCESS.map((a) => ({ id: a.value, text: words.accessTitle(a.value), selected: a.value === value, title: words.accessTitle(a.value), meta: words.accessMeta(a.value), access: a.value }));
}

/** Can view / Can edit, each with what it allows. */
export function roleRows(words: LinksWords, value: LinkRole): ShareListboxRow[] {
  return LINK_ROLES.map((r) => ({ id: r, text: words.roleText(r), selected: r === value, title: words.roleText(r), meta: words.roleMeta(r) }));
}
