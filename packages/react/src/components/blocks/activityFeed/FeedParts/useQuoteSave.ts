import { useState, type RefObject } from 'react';
import { iconNoteAdd, iconUndo, type IconSource } from '@orvain/icons';
import type { useQuoteState } from './useQuoteState';

export interface UseQuoteSaveOptions {
  /** The block's `useQuoteState()`: the toast and the screen-reader line. */
  quote: ReturnType<typeof useQuoteState>;
  /** Save was pressed (true) or undone (false). */
  onSave?: ((saved: boolean) => void) | undefined;
  /** The words, already translated. */
  text: {
    /** Said when it is saved ("Saved to library"). */
    saved: string;
    /** Said when it is removed ("Removed from library"). */
    removed: string;
    /** The toast's message ("Saved to Design notes"). */
    toast: string;
    undo: string;
    view: string;
    /** Said when View is pressed ("Opening Design notes"). */
    viewing: string;
  };
  /** The save button (or the element holding it): Undo hands focus back to it. */
  focusRef?: RefObject<HTMLElement | null> | undefined;
  /** The toast's glyph. Default a note with a plus. */
  icon?: IconSource | undefined;
  /** How long the toast stays, in ms. Default 4200. */
  ms?: number | undefined;
}

/**
 * useQuoteSave: what the three quoted blocks share: a saved state, the screen-reader line, and one ink toast with Undo and View.
 * `toggle` saves or removes; `set(false)` is the Undo. View focuses the saved item. Internal to the activity feed blocks.
 */
export function useQuoteSave({ quote, onSave, text, focusRef, icon = iconNoteAdd, ms = 4200 }: UseQuoteSaveOptions) {
  const [saved, setSaved] = useState(false);
  const set = (on: boolean) => {
    setSaved(on);
    onSave?.(on);
  };
  /** The saved item: bring the save button into view and put focus on it (so focus never falls to the page). */
  const focusSaved = (scroll = false) => {
    const host = focusRef?.current;
    const button = host instanceof HTMLButtonElement ? host : host?.querySelector('button');
    if (scroll) button?.scrollIntoView({ block: 'nearest' });
    button?.focus();
  };
  const toggle = () => {
    const on = !saved;
    set(on);
    quote.say(on ? text.saved : text.removed);
    if (!on) {
      quote.closeToast();
      return;
    }
    quote.show({
      message: text.toast,
      icon,
      ms,
      actions: [
        {
          label: text.undo,
          icon: iconUndo,
          // The toast folds itself shut after the action.
          onClick: () => {
            set(false);
            focusSaved();
          },
        },
        {
          label: text.view,
          onClick: () => {
            quote.say(text.viewing);
            focusSaved(true);
          },
        },
      ],
    });
  };
  return { saved, toggle, set };
}
