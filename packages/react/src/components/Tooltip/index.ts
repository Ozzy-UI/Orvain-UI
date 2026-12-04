export { Tooltip } from './Tooltip';
export { TooltipTrigger } from './TooltipTrigger';
export type {
  TooltipProps,
  TooltipPlacement,
  TooltipSize,
  TooltipTheme,
  TooltipAppearance,
} from './Tooltip';
export type { TooltipTriggerProps } from './TooltipTrigger';
export type { TooltipSide, TooltipAlign } from './tooltipPlacement';
// The same components with the icon-name lookup installed (see ./*.public.ts);
// the package entries export these. Library code imports the plain ones.
export { TooltipWithIconNames } from './Tooltip.public';
export { TooltipTriggerWithIconNames } from './TooltipTrigger.public';
