export { default as Tooltip } from './Tooltip.vue';
export { default as TooltipTrigger } from './TooltipTrigger.vue';
export type {
  TooltipProps,
  TooltipPlacement,
  TooltipSize,
  TooltipTheme,
  TooltipAppearance,
} from './Tooltip.vue';
export type { TooltipTriggerProps } from './TooltipTrigger.vue';
export type { TooltipSide, TooltipAlign } from './tooltipPlacement';
// The same components with the icon-name lookup installed (see ./*.public.ts);
// the package entries export these. Library code imports the plain ones.
export { default as TooltipWithIconNames } from './Tooltip.public';
export { default as TooltipTriggerWithIconNames } from './TooltipTrigger.public';
