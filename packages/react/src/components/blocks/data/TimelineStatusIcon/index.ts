export { TimelineStatusIcon } from './TimelineStatusIcon';
export type {
  TimelineStatusIconProps,
  TimelineStatusIconState,
  TimelineStatusIconAppearance,
  TimelineStatusIconShape,
  TimelineStatusIconSize,
} from './TimelineStatusIcon';
// The same component with the icon-name lookup installed (see ./TimelineStatusIcon.public.ts);
// the package entries export this one. Library code imports the plain one.
export { TimelineStatusIconWithIconNames } from './TimelineStatusIcon.public';
