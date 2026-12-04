export type {
  IconDefinition,
  IconRegistry,
  IconSizeToken,
  IconSize,
  IconStroke,
} from './types';
export {
  iconSizeMap,
  iconSizes,
  iconStrokes,
  resolveIconSize,
  resolveIconStroke,
  defaultIconViewBox,
  defaultIconStrokeWidth,
} from './types';
// Every icon as its own named export (`iconChevronDown`, …): import the ones you
// render and the bundler drops the rest. Generated from ./registry.ts.
export * from './generated/icons';
// All icons by name. Referencing these includes every icon; `<Icon name="…">`
// does not (names resolve through the registered icons, see ./name-store.ts).
export { iconRegistry, iconNames, iconAliases, iconAliasStrokes } from './generated/registry';
export type { IconName } from './generated/registry';
export type { IconSource } from './icon-source';
export { isIconDefinition, iconNameOf } from './is-icon-definition';
export {
  registerIcons,
  lookupIcon,
  getIconsVersion,
  subscribeIcons,
} from './name-store';
export type { IconRegistration } from './name-store';
