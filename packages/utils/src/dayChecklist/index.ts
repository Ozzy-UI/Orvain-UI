/**
 * The day checklist engine shared by DayChecklistBlock, DaySoFarBlock and
 * DayBySlotBlock (React and Vue): the day is data (people, and entries on a
 * time rail: notes, task lists, long write-ups, plans and replies) and these
 * pure functions turn it plus a click into the next state. The blocks keep the
 * state; the numbers every look draws (done of total, what is still open,
 * where "now" sits) come from here. Times are minutes after midnight.
 */

/** Someone on the day: authors of notes and write-ups, assignees of tasks. */
export interface DayPerson {
  id: string;
  name: string;
  /** Small role tag after the name, e.g. "Design". */
  role?: string;
  /** Face image. Without one the avatar shows the initials. */
  src?: string;
  /** Presence dot. */
  online?: boolean;
  /** Verified seal on the 28px avatar. */
  verified?: boolean;
}

export interface DaySubtask {
  label: string;
  done?: boolean;
}

export interface DayTask {
  id: string;
  title: string;
  /** Person id of the assignee. */
  assignee?: string;
  /** Due pill: "2 days", "Tomorrow". */
  due?: string;
  /** The due pill in the warning tone: the task due soonest. */
  dueSoon?: boolean;
  /** A time instead of a pill: "3:00 PM · 30 min". */
  meta?: string;
  subtasks?: DaySubtask[];
  done?: boolean;
  /** When it was ticked, shown as "Done · 2:14 PM". */
  doneAt?: string;
}

export interface DayAttachment {
  name: string;
  /** "84 KB" */
  size: string;
}

interface DayEntryBase {
  id: string;
  /** Minutes after midnight: where the entry hangs on the rail. */
  minutes: number;
}

/** A short note with its author. */
export interface DayNoteEntry extends DayEntryBase {
  kind: 'note';
  by: string;
  title: string;
  body: string;
}

/** A list of tasks. */
export interface DayTasksEntry extends DayEntryBase {
  kind: 'tasks';
  /** Names the list for assistive tech ("Release prep, four tasks"). */
  title: string;
  /** Short label of the list ("Release prep"). */
  label?: string;
  tasks: DayTask[];
}

/** A long write-up, folded after its first paragraphs, with an attachment. */
export interface DayDocEntry extends DayEntryBase {
  kind: 'doc';
  by: string;
  title: string;
  paragraphs: string[];
  attachment?: DayAttachment;
}

/** Something planned for later, with the people on it. */
export interface DayPlanEntry extends DayEntryBase {
  kind: 'plan';
  people: string[];
  title: string;
  body: string;
}

/** A one-line reply or a note logged at "now". */
export interface DayReplyEntry extends DayEntryBase {
  kind: 'reply';
  by: string;
  text: string;
  /** Marks the author as the viewer ("You"). */
  you?: boolean;
  /** Wears the brand "New" mark. */
  fresh?: boolean;
}

export type DayEntry = DayNoteEntry | DayTasksEntry | DayDocEntry | DayPlanEntry | DayReplyEntry;

export interface DayChecklistData {
  /** Month and year over the title: "November 2026". */
  overline: string;
  /** "Friday, 6" */
  title: string;
  people: DayPerson[];
  entries: DayEntry[];
}

/** Paragraphs of a write-up that show before "Show N more paragraphs". */
export const DAY_PARAGRAPHS_SHOWN = 2;

/** 125 -> "2:05 AM", 870 -> "2:30 PM". */
export function formatDayClock(minutes: number): string {
  const m = ((Math.round(minutes) % 1440) + 1440) % 1440;
  const h24 = Math.floor(m / 60);
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  return `${h12}:${String(m % 60).padStart(2, '0')} ${h24 < 12 ? 'AM' : 'PM'}`;
}

export interface DayCounts {
  done: number;
  total: number;
}

export const subtaskCounts = (task: DayTask): DayCounts => {
  const list = task.subtasks ?? [];
  return { done: list.filter((s) => s.done).length, total: list.length };
};

/** Every task of the day, in order. */
export const allTasks = (entries: DayEntry[]): DayTask[] =>
  entries.flatMap((e) => (e.kind === 'tasks' ? e.tasks : []));

/** Done of total over the tasks of the given entries (the whole day by default). */
export function dayCounts(entries: DayEntry[]): DayCounts {
  const tasks = allTasks(entries);
  return { done: tasks.filter((t) => t.done).length, total: tasks.length };
}

export const tasksCounts = (entry: DayTasksEntry): DayCounts => ({
  done: entry.tasks.filter((t) => t.done).length,
  total: entry.tasks.length,
});

/** The first task not ticked yet. */
export const firstOpenTask = (entries: DayEntry[]): DayTask | undefined => allTasks(entries).find((t) => !t.done);

const mapTasks = (entries: DayEntry[], fn: (tasks: DayTask[]) => DayTask[]): DayEntry[] =>
  entries.map((e) => (e.kind === 'tasks' ? { ...e, tasks: fn(e.tasks) } : e));

const patchTask = (entries: DayEntry[], id: string, fn: (task: DayTask) => DayTask): DayEntry[] =>
  mapTasks(entries, (tasks) => tasks.map((t) => (t.id === id ? fn(t) : t)));

/** Ticks or unticks a task; a ticked one remembers when (`stamp`, e.g. "2:14 PM"). */
export function toggleTask(entries: DayEntry[], id: string, stamp?: string): DayEntry[] {
  return patchTask(entries, id, (t) => {
    const done = !t.done;
    const { doneAt: _drop, ...rest } = t;
    void _drop;
    return done ? { ...rest, done, ...(stamp ? { doneAt: stamp } : {}) } : { ...rest, done };
  });
}

export function toggleSubtask(entries: DayEntry[], id: string, index: number): DayEntry[] {
  return patchTask(entries, id, (t) => ({
    ...t,
    subtasks: (t.subtasks ?? []).map((s, i) => (i === index ? { ...s, done: !s.done } : s)),
  }));
}

/** Moves a task to tomorrow: its due pill becomes `label` and goes quiet, its time line goes. */
export function moveToTomorrow(entries: DayEntry[], id: string, label: string): DayEntry[] {
  return patchTask(entries, id, (t) => {
    const { meta: _meta, ...rest } = t;
    void _meta;
    return { ...rest, due: label, dueSoon: false };
  });
}

export function removeTask(entries: DayEntry[], id: string): DayEntry[] {
  return mapTasks(entries, (tasks) => tasks.filter((t) => t.id !== id));
}

/** Entries by time, ties keeping their order. */
const sortEntries = (entries: DayEntry[]): DayEntry[] =>
  entries.map((e, i) => [e, i] as const).sort((a, b) => a[0].minutes - b[0].minutes || a[1] - b[1]).map(([e]) => e);

/** Adds an entry where its time puts it: after the last entry at or before it. */
export function insertEntry(entries: DayEntry[], entry: DayEntry): DayEntry[] {
  const sorted = sortEntries(entries);
  let at = sorted.length;
  for (let i = sorted.length - 1; i >= 0; i--) {
    if ((sorted[i] as DayEntry).minutes <= entry.minutes) break;
    at = i;
  }
  return [...sorted.slice(0, at), entry, ...sorted.slice(at)];
}

/** Entries at or before `now` (they have happened) and after it (they are planned). */
export function splitAtNow(entries: DayEntry[], now: number): { past: DayEntry[]; planned: DayEntry[] } {
  const sorted = sortEntries(entries);
  return { past: sorted.filter((e) => e.minutes <= now), planned: sorted.filter((e) => e.minutes > now) };
}

/** "Mia Chen" -> "MC". */
export function dayInitials(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean);
  return ((words[0]?.[0] ?? '') + (words.length > 1 ? (words[words.length - 1]?.[0] ?? '') : '')).toUpperCase();
}

/** Minutes after midnight of a date (local time). */
export const dayMinutes = (d: Date) => d.getHours() * 60 + d.getMinutes();

/** The person id behind an entry: its author (a plan has none). */
export const entryAuthor = (entry: DayEntry): string | undefined =>
  entry.kind === 'note' || entry.kind === 'doc' || entry.kind === 'reply' ? entry.by : undefined;
