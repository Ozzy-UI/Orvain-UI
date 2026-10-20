export { default as Tag } from './Tag.vue';
export type { TagProps, TagVariant } from './Tag.vue';

export type {
  TagV1Props,
  TagV1Appearance,
  TagV1State,
  TagV1LeadingType,
} from './variants/TagV1.vue';
export type { TagV2Props, TagV2State } from './variants/TagV2.vue';

/** Skeuomorphic variant exposed through the Tag parent (variant='skeuomorphic'). */
export type {
  SkeuomorphicTagProps,
  SkeuomorphicTagState,
} from '../SkeuomorphicTag/SkeuomorphicTag.vue';

/** Back-compat aliases for previously-exported V1 type names. */
export type {
  TagV1Appearance as TagAppearance,
  TagV1State as TagState,
  TagV1LeadingType as TagLeadingType,
} from './variants/TagV1.vue';
