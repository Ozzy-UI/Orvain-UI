export { BreadcrumbItem } from './BreadcrumbItem';
export type {
  BreadcrumbItemProps,
  BreadcrumbItemVariant,
} from './BreadcrumbItem';

export type {
  BreadcrumbItemV1Props,
  BreadcrumbItemV1State,
} from './variants/BreadcrumbItemV1';
export type { BreadcrumbItemTrailProps } from './variants/BreadcrumbItemTrail';
export type {
  BreadcrumbItemV2Props,
  BreadcrumbItemV2State,
} from './variants/BreadcrumbItemV2';

/** Back-compat: previously meant V1's state type. */
export type { BreadcrumbItemV1State as BreadcrumbItemState } from './variants/BreadcrumbItemV1';
// The same components with the icon-name lookup installed (see ./*.public.ts);
// the package entries export these. Library code imports the plain ones.
export { BreadcrumbItemWithIconNames } from './BreadcrumbItem.public';
