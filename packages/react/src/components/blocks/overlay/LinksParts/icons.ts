import { iconCalendar03, iconChevronDown, iconCheck, iconClose, iconCode, iconCopy, iconDownload, iconGlobe, iconLink, iconLock, iconMail, iconUserGroup, type IconDefinition } from '@orvain/icons';
import type { LinkAccess, LinkTone } from '@orvain/utils';
import type { AvatarTone } from '../../../Avatar';

export { iconGlobe, iconCalendar03, iconChevronDown, iconCheck, iconClose, iconCode, iconCopy, iconDownload, iconLink };

/** The icon of each access setting. */
export const ACCESS_ICONS: Record<LinkAccess, IconDefinition> = { link: iconGlobe, org: iconUserGroup, invited: iconLock };

/** The icon of a channel that is not a brand mark. */
export const EMAIL_ICON = iconMail;

/** The Avatar fill of each person's tone, so the initials always sit on a disc. */
export const PERSON_TONE: Record<LinkTone, AvatarTone> = { blue: 'brand', purple: 'violet', ink: 'brand', green: 'success', orange: 'warning' };
