export type { AssetDefinition, AssetLoader } from './types';
export { isAssetDefinition, assetMarkup } from './body';

// Every asset as its own named export (`logoGoogle`, `flagUs`, `emojiRedHeart`,
// `fileTypeFig`, `illustrationNoResultsA`): import the ones you render and the
// bundler drops the rest. Generated from src/<kind>/*.svg.
export * from './generated/logos';
export * from './generated/flags';
export * from './generated/emojis';
export * from './generated/file-types';
export * from './generated/illustrations';

// Names, labels and lazy loaders per kind. Loading by name fetches only that asset.
export { logoNames, logoLabels, logoLoaders, logoCategories } from './generated/logos-registry';
export type { LogoName } from './generated/logos-registry';
export { flagNames, flagLabels, flagLoaders } from './generated/flags-registry';
export type { FlagCode } from './generated/flags-registry';
export { emojiNames, emojiLabels, emojiLoaders } from './generated/emojis-registry';
export type { EmojiName } from './generated/emojis-registry';
export { fileTypeNames, fileTypeLabels, fileTypeLoaders } from './generated/file-types-registry';
export type { FileTypeName } from './generated/file-types-registry';
export {
  illustrationNames,
  illustrationLabels,
  illustrationLoaders,
  illustrationAliases,
  // Former `@orvain/icons` names for the same loaders and definitions.
  illustrationLoaders as illustrationRegistry,
} from './generated/illustrations-registry';
export type { IllustrationName } from './generated/illustrations-registry';
export type { AssetLoader as IllustrationLoader, AssetDefinition as IllustrationDefinition } from './types';
