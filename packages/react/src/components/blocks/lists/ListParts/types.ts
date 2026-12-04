import type { ReactNode } from 'react';
import type { IconSource } from '@orvain/icons';

/** Colour of an icon square. */
export type ListTone = 'ink' | 'grey' | 'brand' | 'success' | 'danger';

/** The leading element of a row: a face (image URL) or an icon in a square. */
export interface ListLead {
  /** A face: image URL (a memoji is cropped to a circle). Wins over `icon`. */
  face?: string;
  icon?: IconSource;
  tone?: ListTone;
}

/** A file under an inbox row: the approved file icon, a name and a line. */
export interface InboxFile {
  name: string;
  /** Glyph type or a file name ("fig", "pdf", "report.xlsx"). */
  type: string;
  /** "Figma · 4.2 MB". */
  meta?: string;
  /** A picture to show in the thumb instead of the type's glyph. */
  src?: string;
}

/**
 * One inbox entry, as the inbox rows draw it. The same row is reused by the
 * activity feed: it owns no state, the block hands it `unread` and the events.
 */
export interface InboxRowData {
  id: string;
  lead: ListLead;
  /** Who or what: set in bold ("Ethan Cole", "Deployment succeeded"). */
  who: string;
  /** What they did, after the name ("mentioned you in #design"). */
  what?: string;
  /** The second line ("feat/command-menu → main", a quote). */
  line?: string;
  /** The part of `line` drawn in brand ink ("@Ana"): marks you in a mention. */
  mention?: string;
  /** When it happened; the row shows it relative and the full date in a tooltip. */
  at: Date;
  unread: boolean;
  /** Counts under the Mentions tab. */
  mentions?: boolean;
  files?: InboxFile[];
}

/** A source whose notices fold into one stack ("GitHub · 3 updates"). */
export interface InboxStackData {
  id: string;
  lead: ListLead;
  title: string;
  /** The line under the title ("Ava merged feat/command-menu, and 2 more"). */
  summary: string;
  rows: InboxRowData[];
}

/** A day group of the stacked inbox: single rows and stacks, in order. */
export interface InboxDayData {
  label: string;
  entries: ({ row: InboxRowData } | { stack: InboxStackData })[];
}

/** A row of the settings list. */
export interface SettingsRowData {
  id: string;
  icon: IconSource;
  /** Colour of the icon square. Default `grey`; `brand` and `danger` are solid. */
  tone?: 'grey' | 'brand' | 'danger';
  title: string;
  /** The line under the title. */
  description?: string;
  /** The current value, muted on the trailing edge ("English (US)", "6 connected"). */
  value?: string;
  /**
   * `link` (default) shows the value and a chevron and opens its page; `switch`
   * makes the whole row the switch; `danger` opens an inline confirmation in a red wash.
   */
  kind?: 'link' | 'switch' | 'danger';
  /** Switch rows: the initial state. */
  defaultChecked?: boolean;
  /** Switch rows: the line while on and while off ("Email, push and in-app"). */
  descriptionOn?: string;
  descriptionOff?: string;
  /** Danger rows: what the confirmation says, its confirm button, and the line and toast after it. */
  confirmText?: string;
  confirmLabel?: string;
  doneDescription?: string;
  doneMessage?: string;
}

export interface SettingsGroupData {
  /** The group label ("General"), set as a small overline. */
  label: string;
  items: SettingsRowData[];
}

/** A row of the searchable settings list. */
export interface SettingsFindRowData {
  id: string;
  icon: IconSource;
  tone?: 'grey' | 'brand' | 'danger';
  title: string;
  description?: string;
  /** Words the search also finds ("dark mode theme light colour"). */
  keywords?: string;
  /**
   * `link` (default): value and chevron. `switch`: the row is a switch.
   * `choice`: the value cycles through `options` on Enter or click.
   * `danger`: red title, no value.
   */
  kind?: 'link' | 'switch' | 'choice' | 'danger';
  value?: string;
  defaultChecked?: boolean;
  options?: string[];
}

export interface SettingsFindGroupData {
  label: string;
  items: SettingsFindRowData[];
}

/** A step of a getting-started checklist. */
export interface GettingStartedStepData {
  id: string;
  title: string;
  /** How long it takes, in minutes: shown on the step and summed in the header. */
  minutes: number;
  /** A sentence about the step (the open step of the next-step look, the line of the rail look). */
  description: string;
  /** The step's own button ("Invite people"). */
  actionLabel: string;
}

/** A task of the plain look of the getting-started checklist. */
export interface GettingStartedTaskData {
  id: string;
  title: string;
  /** A sentence under the title. */
  description?: string;
  /** A muted line under the title, e.g. when the task is due. */
  meta?: ReactNode;
  /** Content at the end of the row, e.g. a status `Badge`. Shown for done tasks too. */
  trailing?: ReactNode;
}

/** How progress shows in the plain look: a `bar` (default), a `count` ("3/6") in the header, or `none`. */
export type GettingStartedProgress = 'bar' | 'count' | 'none';
