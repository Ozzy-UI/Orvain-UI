export { default as Tag } from './Tag.vue';
export type { TagProps, TagVariant } from './Tag.vue';

export type {
  TagV1Props,
  TagV1Appearance,
  TagV1State,
  TagV1LeadingType,
} from './variants/TagV1.vue';
export type { TagSoftProps, TagSoftShape, TagSoftSize, TagSoftState, TagSoftTone, TagSoftSelectionMode } from './variants/TagSoft.vue';

/** Back-compat aliases for previously-exported V1 type names. */
export type {
  TagV1Appearance as TagAppearance,
  TagV1State as TagState,
  TagV1LeadingType as TagLeadingType,
} from './variants/TagV1.vue';
