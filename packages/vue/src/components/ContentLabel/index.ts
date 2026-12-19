export { default as ContentLabel } from './ContentLabel.vue';
export type {
  ContentLabelProps,
  ContentLabelType,
  ContentLabelAction,
} from './ContentLabel.vue';
// The same components with the icon-name lookup installed (see ./*.public.ts);
// the package entries export these. Library code imports the plain ones.
export { default as ContentLabelWithIconNames } from './ContentLabel.public';
