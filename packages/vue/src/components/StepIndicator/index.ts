export { default as StepIndicator } from './StepIndicator.vue';
export type {
  StepIndicatorProps,
  StepIndicatorStep,
  StepIndicatorShape,
  StepIndicatorOrientation,
  StepIndicatorStepState,
  StepIndicatorDotSize,
  StepIndicatorVariant,
  StepIndicatorSize,
  StepIndicatorLabelPosition,
} from './StepIndicator.vue';
// The same components with the icon-name lookup installed (see ./*.public.ts);
// the package entries export these. Library code imports the plain ones.
export { default as StepIndicatorWithIconNames } from './StepIndicator.public';
