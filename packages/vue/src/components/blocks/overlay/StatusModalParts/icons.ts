import {
  iconCalendar,
  iconComponent,
  iconRocket,
  iconStatusError,
  iconStatusInfo,
  iconStatusSuccess,
  iconStatusWarning,
  iconUserGroup,
} from '@orvain/icons';
import type { StatusKey, StatusScene } from '@orvain/utils';

/** Definitions, never name strings: the glyph of each status and of each demo page. */
export const STATUS_ICON = {
  error: iconStatusError,
  warning: iconStatusWarning,
  success: iconStatusSuccess,
  info: iconStatusInfo,
} satisfies Record<StatusKey, unknown>;

export const SCENE_ICON = {
  'user-group': iconUserGroup,
  component: iconComponent,
  rocket: iconRocket,
  calendar: iconCalendar,
} satisfies Record<StatusScene['icon'], unknown>;
