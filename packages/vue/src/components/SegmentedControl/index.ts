export { default as SegmentedControl } from './SegmentedControl.vue';
export type {
  SegmentedControlProps,
  SegmentedControlSize,
  SegmentedControlItem,
} from './SegmentedControl.vue';
// The same components with the icon-name lookup installed (see ./*.public.ts);
// the package entries export these. Library code imports the plain ones.
export { default as SegmentedControlWithIconNames } from './SegmentedControl.public';
