export { default as Breadcrumbs } from './Breadcrumbs.vue';
export type {
  BreadcrumbsProps,
  BreadcrumbCrumb,
  BreadcrumbMenuItem,
  BreadcrumbChevron,
  BreadcrumbChevronProps,
  BreadcrumbCollapsedInfo,
  BreadcrumbElementProps,
  BreadcrumbLinkProps,
  BreadcrumbsAppearance,
  BreadcrumbsCollapse,
} from './Breadcrumbs.vue';
// The same components with the icon-name lookup installed (see ./*.public.ts);
// the package entries export these. Library code imports the plain ones.
export { default as BreadcrumbsWithIconNames } from './Breadcrumbs.public';
