export { IconTile } from './IconTile';
export type {
  IconTileProps,
  IconTileAppearance,
  IconTileIntent,
  IconTileSize,
  IconTileShape,
  IconTileIconSize,
} from './IconTile';
// The same components with the icon-name lookup installed (see ./*.public.ts);
// the package entries export these. Library code imports the plain ones.
export { IconTileWithIconNames } from './IconTile.public';
