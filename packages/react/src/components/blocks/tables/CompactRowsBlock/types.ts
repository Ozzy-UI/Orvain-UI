/** A person who can own a project in the to-do direction's Assign menu. */
export interface CompactPerson {
  name: string;
  /** Their role, shown small at the end of the menu item. */
  role: string;
}

/**
 * One project row. `null` is a value recorded as none (drawn "—"); a missing
 * key is a field nobody has filled in (drawn "Not set", or a dashed Assign or
 * Set date pill in the to-do direction).
 */
export interface CompactProject {
  id: string;
  name: string;
  description: string;
  /** How many people work on it. */
  team: number;
  /** "2026-11-20", `null` for no deadline, missing for not set. */
  due?: string | null;
  /** The owner's name, `null` for no owner, missing for not set. */
  owner?: string | null;
  active: boolean;
}

export type CompactTab = 'all' | 'active' | 'inactive';

export interface CompactRowsBlockProps {
  rows: CompactProject[];
  /** Shows the loading skeleton rows in place of the projects. */
  loading?: boolean;
  /** The rows could not be loaded: the shared "Couldn't load" state with a Retry pill (`onRetry`). */
  error?: boolean;
  /** Retry was pressed in the could-not-load state. */
  onRetry?: () => void;
  /** The heading. Default "Projects". */
  title?: string;
  /** The tab that is open first. Default `all`. */
  defaultTab?: CompactTab;
  /** A row was deleted (it can still be restored with Undo). */
  onDelete?: (rows: CompactProject[]) => void;
  /** Undo restored deleted rows. */
  onRestore?: (rows: CompactProject[]) => void;
  /** Share was pressed on a row. */
  onShare?: (row: CompactProject) => void;
  className?: string;
}

export interface CompactRowsScanBlockProps {
  rows: CompactProject[];
  /** Shows the loading skeleton rows in place of the projects. */
  loading?: boolean;
  /** The rows could not be loaded: the shared "Couldn't load" state with a Retry pill (`onRetry`). */
  error?: boolean;
  /** Retry was pressed in the could-not-load state. */
  onRetry?: () => void;
  title?: string;
  today?: string;
  /** Rows were deleted (they can still be restored with Undo). */
  onDelete?: (rows: CompactProject[]) => void;
  onRestore?: (rows: CompactProject[]) => void;
  /** Mark done was pressed on the selection. */
  onMarkDone?: (rows: CompactProject[]) => void;
  /** Share link was pressed on the selection. */
  onCopyLinks?: (rows: CompactProject[]) => void;
  className?: string;
}

export interface CompactRowsFillBlockProps {
  rows: CompactProject[];
  /** Shows the loading skeleton rows in place of the projects. */
  loading?: boolean;
  /** The rows could not be loaded: the shared "Couldn't load" state with a Retry pill (`onRetry`). */
  error?: boolean;
  /** Retry was pressed in the could-not-load state. */
  onRetry?: () => void;
  /** The people the Assign menu offers. */
  people: CompactPerson[];
  title?: string;
  today?: string;
  /** An owner was chosen (`null` for "No owner"). */
  onAssign?: (row: CompactProject, owner: string | null) => void;
  /** A deadline was chosen (`null` for "No deadline"). */
  onSetDeadline?: (row: CompactProject, due: string | null) => void;
  className?: string;
}
