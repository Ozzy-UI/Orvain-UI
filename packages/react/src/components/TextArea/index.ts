/* TextArea group: dispatcher over V1/V2/V3. V4 lives separately as `TextAreaWithToolbar`. */
export { TextAreaGroup as TextArea } from './TextAreaGroup';
export type {
  TextAreaGroupProps as TextAreaProps,
  TextAreaVariant,
} from './TextAreaGroup';

/* Per-variant components and types, aliased to canonical V-names. */
export { TextArea as TextAreaV1 } from './TextArea';
export type {
  TextAreaProps as TextAreaV1Props,
  TextAreaState as TextAreaV1State,
  TextAreaRadius,
} from './TextArea';

// The same components with the icon-name lookup installed (see ./*.public.ts);
// the package entries export these. Library code imports the plain ones.
export { TextAreaWithIconNames } from './TextArea.public';
