import { SuggestedRefined } from './SuggestedRefined';
import { SuggestedAsk } from './SuggestedAsk';
import { SuggestedActions } from './SuggestedActions';

export type CommandMenusSuggestedDirection = 'refined' | 'ask' | 'actions';

export interface CommandMenusSuggestedBlockProps {
  /** Which menu: `refined` (three groups that run), `ask` (type what you want; the sentence becomes the command) or `actions` (→ opens a row's own actions in place). Default `refined`. */
  direction?: CommandMenusSuggestedDirection;
  /** A row ran (its key). */
  onRun?: (key: string) => void;
  /** ⌘ K (Ctrl K) focuses the field of the block nearest the middle of the screen. Default `true`. */
  globalShortcut?: boolean;
  /** Starts with the palette open. Default `true`; a block narrower than 560px starts closed (it would be a sheet). */
  defaultOpen?: boolean;
  className?: string;
}

/**
 * Command menu · Suggested. A modal palette over the app (a real combobox with a listbox,
 * WAI-ARIA APG): three groups, each thing drawn as what it is (a doc file icon, the calendar's
 * app tile, people on circles, actions on flat squares), and every row runs and confirms with
 * Undo. Three directions: Refined, Ask or act (the typed sentence becomes the command, its
 * parts tokens), and Row actions (→ unfolds the highlighted row into its own actions).
 */
export function CommandMenusSuggestedBlock({
  direction = 'refined',
  onRun,
  globalShortcut = true,
  defaultOpen = true,
  className,
}: CommandMenusSuggestedBlockProps) {
  const p = { onRun, globalShortcut, defaultOpen, className };
  return (
    direction === 'ask' ? (
      <SuggestedAsk {...p} />
    ) : direction === 'actions' ? (
      <SuggestedActions {...p} />
    ) : (
      <SuggestedRefined {...p} />
    )
  );
}
