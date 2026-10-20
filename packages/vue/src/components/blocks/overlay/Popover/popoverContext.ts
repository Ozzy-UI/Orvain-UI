import { inject, type InjectionKey } from 'vue';
import type { FloatingAlign, FloatingSide, OverlayCloseReason } from '@orvain/utils';

export interface PopoverContext {
  /** Close the popover; `returnFocus` (default true) moves focus back to the trigger. */
  close: (returnFocus?: boolean, reason?: OverlayCloseReason) => void;
  /** Id of the panel element. */
  panelId: string;
}

export const POPOVER_CONTEXT: InjectionKey<PopoverContext> = Symbol('OrvainPopover');

/** Access the enclosing Popover from its content (e.g. a close button). */
export const usePopover = () => inject(POPOVER_CONTEXT, null);

/** Side of the trigger the panel opens on. */
export type PopoverPlacement = FloatingSide;
/** Edge of the trigger the panel lines up with (and the tail sits at). */
export type PopoverAlign = FloatingAlign;
