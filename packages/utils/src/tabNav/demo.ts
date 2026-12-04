/**
 * Demo content for the tab-menu blocks (a fitness app's sections, a project's
 * sections and a workspace sidebar). Blocks take their own `items`; these are
 * the defaults so a block renders something real with no props. No icons here:
 * the views map `icon` keys to Orvain icon definitions.
 */

export interface TabNavDemoItem {
  id: string;
  label: string;
  /** Key of the glyph the views draw ("home", "chat", ...). */
  icon: string;
  /** True when this item carries the unread count. */
  unread?: boolean;
}

export const tabNavTabs: TabNavDemoItem[] = [
  { id: 'dashboard', label: 'Dashboard', icon: 'home' },
  { id: 'workout', label: 'Workout', icon: 'workout' },
  { id: 'messages', label: 'Messages', icon: 'chat', unread: true },
  { id: 'analytics', label: 'Analytics', icon: 'chart' },
  { id: 'profile', label: 'Profile', icon: 'user' },
];

export const tabNavPills: TabNavDemoItem[] = [
  { id: 'overview', label: 'Overview', icon: 'home' },
  { id: 'messages', label: 'Messages', icon: 'chat', unread: true },
  { id: 'schedule', label: 'Schedule', icon: 'calendar' },
  { id: 'reports', label: 'Reports', icon: 'chart' },
];

/** The three more sections of the "More" direction; Members carries its own count. */
export const tabNavPillsMore: (TabNavDemoItem & { count?: number })[] = [
  { id: 'files', label: 'Files', icon: 'file' },
  { id: 'members', label: 'Members', icon: 'people', count: 2 },
  { id: 'settings', label: 'Settings', icon: 'settings' },
];

export const tabNavUnread = 4;

export interface TabNavPeek {
  title: string;
  subtitle: string;
  stats: [string, string][];
  /** Line under the numbers; the part in `strong` is set heavier. */
  line: string;
  strong: string;
}

export const tabNavPeeks: Record<string, TabNavPeek> = {
  dashboard: { title: 'This week', subtitle: 'Mon 10–Sun 16', stats: [['3', 'workouts'], ['2,140', 'kcal'], ['6 h 20', 'active']], line: 'Next: ', strong: 'Legs and core · Thu 18:00' },
  workout: { title: 'Your plan', subtitle: 'Week 3 of 4', stats: [['12', 'sessions'], ['72%', 'done'], ['4', 'weeks']], line: 'Up next: ', strong: 'Tempo run · 5 km' },
  messages: { title: 'Messages', subtitle: '', stats: [['', 'unread'], ['2', 'coaches'], ['1', 'group']], line: 'Latest: ', strong: 'Ana Ruiz · “Great pace today, keep it”' },
  analytics: { title: 'Analytics', subtitle: 'Last 30 days', stats: [['+8%', 'distance'], ['52', 'rest bpm'], ['7.4', 'sleep h']], line: 'Resting heart rate ', strong: 'down 3 bpm since February' },
  profile: { title: 'Profile', subtitle: 'Gold plan', stats: [['18', 'badges'], ['214', 'day streak'], ['4', 'devices']], line: 'Signed in as ', strong: 'morgan@orvain.dev' },
};

/** The one-line summary the headline direction shows under the page title. */
export const tabNavSummaries: Record<string, string> = {
  dashboard: '3 workouts and 2,140 kcal this week',
  workout: 'Week 3 of 4 · 72% done',
  messages: '4 unread from two coaches',
  analytics: 'Distance up 8% in 30 days',
  profile: 'Gold plan · 18 badges',
};

export interface TabNavSection {
  id: string;
  title: string;
  intro?: string;
  rows: { text: string; value: string; avatar?: string }[];
  outro?: string;
}

/** The page the "follow" direction scrolls through, one section per pill. */
export const tabNavSections: TabNavSection[] = [
  {
    id: 'overview',
    title: 'Overview',
    intro: 'The spring release: tokens, the navigation family and the docs rewrite.',
    rows: [
      { text: 'Progress', value: '64%' },
      { text: 'Due', value: 'Fri 21 March' },
      { text: 'Owner', value: 'Morgan Philips', avatar: 'morgan' },
    ],
  },
  {
    id: 'messages',
    title: 'Messages',
    rows: [
      { text: 'Ana: tokens are ready', value: '09:41', avatar: 'sarah' },
      { text: 'Ethan: pushed the sidebar fixes', value: '08:12', avatar: 'ethan' },
      { text: 'Noah: rail at 64px?', value: 'Yesterday', avatar: 'noah' },
      { text: 'Sarah: shared the file', value: 'Mon', avatar: 'sarah' },
    ],
  },
  {
    id: 'schedule',
    title: 'Schedule',
    rows: [
      { text: 'Design review', value: 'Tue 10:00–11:30' },
      { text: 'Accessibility audit', value: 'Wed 14:00–16:00' },
      { text: 'Release candidate', value: 'Fri 21 March' },
    ],
  },
  {
    id: 'reports',
    title: 'Reports',
    rows: [
      { text: 'Weekly adoption', value: '+12%' },
      { text: 'Open issues', value: '38' },
      { text: 'Bundle size', value: '41.2 kB' },
    ],
    outro: 'Exports run every Monday at 07:00.',
  },
];

export type TabNavMarkTone = 'b' | 'g' | 'o' | 'v';

export interface TabNavSideItem {
  id: string;
  label: string;
  /** Glyph key for plain rows. */
  icon?: string;
  /** A tinted circle for project and team rows: its tone, a letter for fictional orgs, a glyph key or the Figma logo. */
  mark?: { tone: TabNavMarkTone | 'brand'; letter: string; icon?: string; logo?: 'figma' };
  count?: number;
  tone?: 'err';
}

export interface TabNavSideData {
  workspace: { name: string; sub: string };
  /** Names of the three groups of rows. */
  groupTitles: { main: string; projects: string; teams: string };
  /** The seats card of the sidebar with the icon rail. */
  seats: { label: string; value: string; used: number; of: number; action: string; usedLabel: string };
  who: { name: string; email: string; plan: string };
  main: TabNavSideItem[];
  projects: TabNavSideItem[];
  teams: TabNavSideItem[];
}

export const tabNavSide: TabNavSideData = {
  workspace: { name: 'Orvain UI', sub: 'Design system · Pro' },
  groupTitles: { main: 'Main', projects: 'Projects', teams: 'Teams' },
  seats: { label: 'Seats', value: '8 of 10', used: 8, of: 10, action: 'Invite your team', usedLabel: 'Seats used' },
  who: { name: 'Morgan Philips', email: 'morgan@orvain.dev', plan: 'Gold plan' },
  main: [
    { id: 'dashboard', label: 'Dashboard', icon: 'home' },
    { id: 'inbox', label: 'Inbox', icon: 'inbox', count: 12 },
    { id: 'incidents', label: 'Incidents', icon: 'warn', count: 3, tone: 'err' },
    { id: 'reports', label: 'Reports', icon: 'chart' },
  ],
  projects: [
    { id: 'library', label: 'Component library', mark: { tone: 'b', letter: 'C', icon: 'component' }, count: 5 },
    { id: 'docs', label: 'Docs site', mark: { tone: 'g', letter: 'D', icon: 'book' } },
    { id: 'figma', label: 'Figma kit', mark: { tone: 'brand', letter: 'F', logo: 'figma' }, count: 2 },
  ],
  teams: [
    { id: 'design', label: 'Design', mark: { tone: 'v', letter: 'D', icon: 'palette' } },
    { id: 'eng', label: 'Engineering', mark: { tone: 'b', letter: 'E', icon: 'code' }, count: 1 },
  ],
};

export const tabNavWorkspaces = [
  { id: 'orvain', label: 'Orvain UI', current: true },
  { id: 'northwind', label: 'Northwind', mark: { tone: 'b' as const, letter: 'N' } },
  { id: 'acme', label: 'Acme studio', mark: { tone: 'v' as const, letter: 'A' } },
];
