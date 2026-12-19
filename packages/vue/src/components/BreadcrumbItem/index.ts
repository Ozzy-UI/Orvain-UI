export { default as BreadcrumbItem } from './variants/BreadcrumbItemTrail.vue';
export type { BreadcrumbItemTrailProps, BreadcrumbItemTrailProps as BreadcrumbItemProps } from './variants/BreadcrumbItemTrail.vue';
// The same components with the icon-name lookup installed (see ./*.public.ts);
// the package entries export these. Library code imports the plain ones.
export { default as BreadcrumbItemWithIconNames } from './BreadcrumbItem.public';
