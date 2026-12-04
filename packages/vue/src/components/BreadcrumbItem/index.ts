export { default as BreadcrumbItem } from './BreadcrumbItem.vue';
export type {
  BreadcrumbItemProps,
  BreadcrumbItemVariant,
} from './BreadcrumbItem.vue';

export type {
  BreadcrumbItemV1Props,
  BreadcrumbItemV1State,
} from './variants/BreadcrumbItemV1.vue';
export type { BreadcrumbItemTrailProps } from './variants/BreadcrumbItemTrail.vue';
export type {
  BreadcrumbItemV2Props,
  BreadcrumbItemV2State,
} from './variants/BreadcrumbItemV2.vue';

/** Back-compat: previously meant V1's state type. */
export type { BreadcrumbItemV1State as BreadcrumbItemState } from './variants/BreadcrumbItemV1.vue';
// The same components with the icon-name lookup installed (see ./*.public.ts);
// the package entries export these. Library code imports the plain ones.
export { default as BreadcrumbItemWithIconNames } from './BreadcrumbItem.public';
