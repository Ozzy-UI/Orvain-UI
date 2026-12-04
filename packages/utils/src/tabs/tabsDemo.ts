/**
 * Sample content of the tabs blocks (a project card, an issue list, a sprint). Plain data
 * with no markup, so the React and Vue views share one source. Every block takes its own
 * content as props; these are the defaults.
 */

/** The glyphs the tabs blocks draw; the views map each name to an icon. */
export type TabGlyph = 'layout' | 'activity' | 'members' | 'settings' | 'link' | 'receipt' | 'list' | 'board' | 'timeline';

export type TabTone = '' | 'br' | 'ok' | 'warn' | 'vi';

/* ── grouped tabs ─────────────────────────────────────────── */

export interface GroupedView {
  key: string;
  label: string;
  icon?: TabGlyph;
  /** The panel's heading. */
  heading: string;
  /** The panel's line under it. */
  description: string;
}

export const GROUPED_VIEWS: GroupedView[] = [
  { key: 'overview', label: 'Overview', icon: 'layout', heading: 'Milestone v2.4 ships Friday', description: '68% done · 24 open issues' },
  { key: 'activity', label: 'Activity', icon: 'activity', heading: '37 events this week', description: '9 more than the week before' },
  { key: 'members', label: 'Members', icon: 'members', heading: '4 people', description: '2 online now' },
  { key: 'settings', label: 'Settings', icon: 'settings', heading: 'Workspace settings', description: 'Last changed by Amelia on 2 November' },
];

export const TAB_SCALES = ['lg', 'md', 'sm', 'xs', 'xxs'] as const;
export type TabScale = (typeof TAB_SCALES)[number];

export interface PriorityView {
  key: string;
  label: string;
  icon: TabGlyph;
  heading: string;
  description: string;
}

export const PRIORITY_VIEWS: PriorityView[] = [
  { key: 'overview', label: 'Overview', icon: 'layout', heading: 'Overview', description: 'Milestone v2.4 ships Friday · 68% done' },
  { key: 'activity', label: 'Activity', icon: 'activity', heading: 'Activity', description: '37 events this week, 9 more than last' },
  { key: 'members', label: 'Members', icon: 'members', heading: 'Members', description: '4 people · 2 online' },
  { key: 'integrations', label: 'Integrations', icon: 'link', heading: 'Integrations', description: 'Figma, GitHub and Slack connected' },
  { key: 'settings', label: 'Settings', icon: 'settings', heading: 'Settings', description: 'Last changed on 2 November' },
  { key: 'billing', label: 'Billing', icon: 'receipt', heading: 'Billing', description: 'Pro · renews 1 December' },
];

/* ── counts: issues that move between views ───────────────── */

export interface IssueRow {
  id: number;
  title: string;
  who: string;
}
export type IssueView = 'open' | 'review' | 'closed';
export type IssueSet = Record<IssueView, IssueRow[]>;

export const ISSUES: IssueSet = {
  open: [
    { id: 4182, title: 'Billing rebuild', who: 'Amelia · 2h ago' },
    { id: 4179, title: 'Token audit', who: 'Noah · 5h ago' },
    { id: 4171, title: 'Empty states copy', who: 'Mia · yesterday' },
  ],
  review: [
    { id: 4176, title: 'Dark mode tokens', who: 'Tom · 1h ago' },
    { id: 4174, title: 'Tabs keyboard model', who: 'Amelia · 3h ago' },
  ],
  closed: [
    { id: 4168, title: 'Focus ring audit', who: 'Noah · Monday' },
    { id: 4165, title: 'Pagination thumb', who: 'Mia · Monday' },
    { id: 4161, title: 'Field group popovers', who: 'Tom · Sunday' },
  ],
};

/** Where an issue goes from each view, and what the button says. */
export const ISSUE_MOVES: Record<IssueView, { to: IssueView; verb: 'close' | 'approve' | 'reopen' }> = {
  open: { to: 'closed', verb: 'close' },
  review: { to: 'closed', verb: 'approve' },
  closed: { to: 'open', verb: 'reopen' },
};

/* ── tabs in place: the project card's three views ────────── */

export interface ProjectStat {
  label: string;
  value: string;
  delta: string;
  tone: TabTone;
  was: string;
}
export interface ProjectEvent {
  who: string;
  initials: string;
  avatar?: string;
  what: string;
  ref: string;
  tag: string;
  tone: TabTone;
  when: string;
}
export interface ProjectPerson {
  name: string;
  role: string;
  initials: string;
  avatar?: string;
  tag: string;
  tone: TabTone;
  commits: number;
  online?: boolean;
}
export interface ProjectData {
  milestone: string;
  milestoneTag: string;
  progress: number;
  stats: ProjectStat[];
  eventCount: number;
  eventDelta: string;
  events: ProjectEvent[];
  commits: number;
  people: ProjectPerson[];
}

export const PROJECT: ProjectData = {
  milestone: 'Milestone v2.4',
  milestoneTag: 'Ships Friday',
  progress: 68,
  stats: [
    { label: 'Open issues', value: '24', delta: '+4', tone: 'warn', was: '20 last week' },
    { label: 'In review', value: '6', delta: '−2', tone: '', was: '8 last week' },
    { label: 'Shipped', value: '11', delta: '+7', tone: 'ok', was: '4 last week' },
    { label: 'Cycle time', value: '1.8d', delta: '−0.4', tone: 'ok', was: '2.2d last week' },
    { label: 'Commits', value: '41', delta: '+12', tone: '', was: '29 last week' },
    { label: 'Failed builds', value: '2', delta: '−5', tone: 'ok', was: '7 last week' },
  ],
  eventCount: 37,
  eventDelta: '+9 on the week before',
  events: [
    { who: 'Amelia Lawson', initials: 'AL', what: 'moved Billing rebuild to review', ref: '#4182', tag: 'In review', tone: 'warn', when: '2h ago' },
    { who: 'Noah Raed', initials: 'NR', what: 'closed Design tokens', ref: '#4178', tag: 'Shipped', tone: 'ok', when: '5h ago' },
    { who: 'Mia Chen', initials: 'MC', what: 'added three issues to Support inbox', ref: '#4170', tag: 'Triage', tone: 'vi', when: 'Yesterday' },
  ],
  commits: 41,
  people: [
    { name: 'Amelia Lawson', role: 'Head of design', initials: 'AL', tag: 'Owner', tone: 'br', commits: 18, online: true },
    { name: 'Noah Raed', role: 'Engineering', initials: 'NR', tag: 'Admin', tone: 'vi', commits: 12 },
    { name: 'Mia Chen', role: 'Operations', initials: 'MC', tag: 'Member', tone: '', commits: 7, online: true },
    { name: 'Tom Reyes', role: 'Support', initials: 'TR', tag: 'Member', tone: '', commits: 4 },
  ],
};

export interface ProjectViewDef {
  key: 'overview' | 'activity' | 'members';
  label: string;
  icon: TabGlyph;
  count?: number;
}

export const PROJECT_VIEWS: ProjectViewDef[] = [
  { key: 'overview', label: 'Overview', icon: 'layout' },
  { key: 'activity', label: 'Activity', icon: 'activity', count: 37 },
  { key: 'members', label: 'Members', icon: 'members', count: 4 },
];

/* ── segmented control ────────────────────────────────────── */

export type DefaultView = 'list' | 'board' | 'timeline';

export interface SegmentOption {
  value: DefaultView;
  label: string;
  icon: TabGlyph;
}

export const SEGMENT_OPTIONS: SegmentOption[] = [
  { value: 'list', label: 'List', icon: 'list' },
  { value: 'board', label: 'Board', icon: 'board' },
  { value: 'timeline', label: 'Timeline', icon: 'timeline' },
];

export const SEGMENT_FEET: Record<DefaultView, string> = {
  list: 'Opens as a list, sorted by due date.',
  board: 'Opens as a board, grouped by status.',
  timeline: 'Opens as a timeline, this week first.',
};

export const SKETCH_LABELS = ['To do', 'Doing', 'Done', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri'] as const;

/* ── the sprint ───────────────────────────────────────────── */

export type SprintStatus = 0 | 1 | 2;
export interface SprintTask {
  id: string;
  title: string;
  /** 0 to do, 1 doing, 2 done. */
  status: SprintStatus;
  assignee: { initials: string; avatar?: string; tone?: 1 | 2 };
  priority: 'hi' | 'md' | 'lo';
  due: string;
  /** First and last day (exclusive) on the axis, counted from the first column. */
  start: number;
  end: number;
}

export const SPRINT_TASKS: SprintTask[] = [
  { id: 'ORV-142', title: 'Rebuild the billing panel', status: 0, assignee: { initials: 'AL' }, priority: 'hi', due: 'Fri 13', start: 2, end: 5 },
  { id: 'ORV-138', title: 'Tabs keyboard model', status: 1, assignee: { initials: 'TR' }, priority: 'md', due: 'Thu 12', start: 1, end: 4 },
  { id: 'ORV-139', title: 'Pagination thumb', status: 1, assignee: { initials: 'JK', tone: 1 }, priority: 'lo', due: 'Today', start: 2, end: 3 },
  { id: 'ORV-131', title: 'Field group popovers', status: 2, assignee: { initials: 'MC' }, priority: 'md', due: 'Tue 10', start: 0, end: 2 },
  { id: 'ORV-127', title: 'Dark mode tokens', status: 2, assignee: { initials: 'RS', tone: 2 }, priority: 'hi', due: 'Mon 9', start: 0, end: 1 },
];

/** The seven days on the timeline axis; today is Wednesday 11, midday. */
export const SPRINT_DAYS: [string, number][] = [['Mon', 9], ['Tue', 10], ['Wed', 11], ['Thu', 12], ['Fri', 13], ['Sat', 14], ['Sun', 15]];
export const SPRINT_NOW = 2.5;
