import { useCallback } from 'react';
import { enCommon, enPopoversLinks, linkJoin, type LinkAccess, type LinkRole, type OrvainTranslate } from '@orvain/utils';
import { useMessages } from '../../../../internal/useMessages';

export interface LinksWords {
  t: OrvainTranslate;
  /** "Anyone at Northwind" */
  accessTitle: (a: LinkAccess) => string;
  accessMeta: (a: LinkAccess) => string;
  roleText: (r: LinkRole) => string;
  roleMeta: (r: LinkRole) => string;
  /** "Only Maya, Jonas and Rina can open it" */
  onlyNames: (names: readonly string[]) => string;
}

/** The words of the Links blocks. `org` is the organisation the middle access setting names. */
export function useLinksWords(org: string): LinksWords {
  const t = useMessages(enCommon, enPopoversLinks);
  const accessTitle = useCallback(
    (a: LinkAccess) => (a === 'link' ? t('popovers.links.accessLink') : a === 'org' ? t('popovers.links.accessOrg', { org }) : t('popovers.links.accessInvited')),
    [t, org],
  );
  const accessMeta = useCallback(
    (a: LinkAccess) => (a === 'link' ? t('popovers.links.accessLinkMeta') : a === 'org' ? t('popovers.links.accessOrgMeta') : t('popovers.links.accessInvitedMeta')),
    [t],
  );
  const roleText = useCallback((r: LinkRole) => (r === 'edit' ? t('popovers.links.canEdit') : t('popovers.links.canView')), [t]);
  const roleMeta = useCallback((r: LinkRole) => (r === 'edit' ? t('popovers.links.canEditMeta') : t('popovers.links.canViewMeta')), [t]);
  const onlyNames = useCallback((names: readonly string[]) => t('popovers.links.onlyNamesCanOpen', { names: linkJoin(names, t('popovers.links.and')) }), [t]);
  return { t, accessTitle, accessMeta, roleText, roleMeta, onlyNames };
}
