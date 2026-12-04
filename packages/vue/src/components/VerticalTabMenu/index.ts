export { default as VerticalTabMenu } from './VerticalTabMenu.vue';
export type {
  VerticalTabMenuProps,
  VerticalTabMenuType,
  VerticalTabMenuAs,
  VerticalTabMenuAppearance,
  VerticalTabMenuEntry,
} from './VerticalTabMenu.vue';
// The same components with the icon-name lookup installed (see ./*.public.ts);
// the package entries export these. Library code imports the plain ones.
export { default as VerticalTabMenuWithIconNames } from './VerticalTabMenu.public';
