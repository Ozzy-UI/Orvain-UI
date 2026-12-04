/* TextArea group: dispatcher over V1/V2/V3. V4 lives separately as `TextAreaWithToolbar`. */
export { default as TextArea } from './TextAreaGroup.vue';
export type {
  TextAreaGroupProps as TextAreaProps,
  TextAreaVariant,
} from './TextAreaGroup.vue';

/* Per-variant components and types, aliased to canonical V-names. */
export { default as TextAreaV1 } from './TextArea.vue';
export type {
  TextAreaProps as TextAreaV1Props,
  TextAreaState as TextAreaV1State,
  TextAreaRadius,
} from './TextArea.vue';

// The same components with the icon-name lookup installed (see ./*.public.ts);
// the package entries export these. Library code imports the plain ones.
export { default as TextAreaWithIconNames } from './TextArea.public';
