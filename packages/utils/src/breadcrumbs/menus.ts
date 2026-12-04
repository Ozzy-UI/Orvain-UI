/**
 * The models of the breadcrumb menu blocks: a chevron that opens the level it follows,
 * the sibling switcher (an APG combobox in a card), the editor path with a copy morph,
 * and the peek card with its delay. Plain TypeScript, no DOM and no markup: the views
 * (React and Vue) draw from these descriptors and follow the controllers' snapshots.
 */
import { COPY_DONE_MS, writeClipboard } from '../copy';
import { DDStore, highlightParts, wrapIndex, type DDHighlightPart, type DDKey, type DDKeyResult } from '../dropdowns/store';

/* ───────────────────────── shared descriptors ───────────────────────── */

/** The block-local glyphs a lead can draw. */
export type BcLeadGlyph =
  | 'home'
  | 'book'
  | 'file'
  | 'globe'
  | 'computer'
  | 'grid'
  | 'star'
  | 'branch'
  | 'help'
  | 'credit';

/** The hue of an avatar or an icon square. */
export type BcTone = 'blue' | 'violet' | 'green' | 'orange' | 'teal';

/** What leads a crumb or a row: a glyph, a circle avatar, an icon square, a file icon or a symbol badge. */
export type BcLead =
  | { kind: 'glyph'; glyph: BcLeadGlyph }
  | { kind: 'avatar'; initials: string; tone: BcTone }
  | { kind: 'square'; glyph: BcLeadGlyph; tone: BcTone }
  | { kind: 'file'; name: string }
  | { kind: 'symbol'; symbol: 'component' | 'function' };

/** One row of a menu card. */
export interface BcMenuRow {
  id: string;
  label: string;
  /** A short line under the name. */
  meta?: string | undefined;
  lead?: BcLead | undefined;
  /** A dot-tag after the name ("Live"). */
  tag?: string | undefined;
}

/** Filters rows by what you typed (case-insensitive, anywhere in the name). */
function bcFilterRows(rows: readonly BcMenuRow[], query: string): BcMenuRow[] {
  const q = query.trim().toLowerCase();
  return q ? rows.filter((r) => r.label.toLowerCase().includes(q)) : rows.slice();
}

/** A name split around the typed letters (the match is inked). */
export function bcMatchParts(text: string, query: string): DDHighlightPart[] {
  return highlightParts(text, query);
}

/* ───────────────────────── the switcher's combobox ───────────────────────── */

export interface BcComboState {
  open: boolean;
  query: string;
  /** The row the highlight and `aria-activedescendant` sit on; -1 when nothing matches. */
  active: number;
  /** Arrow keys were used: the active row shows the focus ring. */
  kb: boolean;
  /** Counts up whenever the search field should take focus. */
  focusTick: number;
  /** Counts up whenever focus should go back to the selector button. */
  restore: number;
}

export interface BcComboOptions {
  rows: () => readonly BcMenuRow[];
  /** The id of the checked row. */
  current: () => string;
  /** A row was picked. */
  onPick: (row: BcMenuRow) => void;
}

/**
 * The model of a switcher card (WAI-ARIA APG combobox with a listbox popup): the
 * field filters the rows as you type, the arrows move the active row, Enter picks it,
 * and Escape clears the field first and closes second (focus returns to the button).
 */
export class BcComboController extends DDStore<BcComboState> {
  options: BcComboOptions;

  constructor(options: BcComboOptions) {
    super({ open: false, query: '', active: 0, kb: false, focusTick: 0, restore: 0 });
    this.options = options;
  }

  /** The rows the field lets through. */
  view(): BcMenuRow[] {
    return bcFilterRows(this.options.rows(), this.state.query);
  }

  open() {
    if (this.state.open) return;
    const rows = this.options.rows();
    const at = rows.findIndex((r) => r.id === this.options.current());
    this.set({
      open: true,
      query: '',
      active: Math.max(0, at),
      kb: false,
      focusTick: this.state.focusTick + 1,
    });
  }

  close(restore = false) {
    if (!this.state.open) return;
    this.set({
      open: false,
      query: '',
      kb: false,
      restore: restore ? this.state.restore + 1 : this.state.restore,
    });
  }

  toggle() {
    if (this.state.open) this.close(true);
    else this.open();
  }

  setQuery(query: string) {
    this.set({ query, active: 0, kb: false });
  }

  /** The pointer is over row `i`. */
  hover(i: number) {
    if (i !== this.state.active || this.state.kb) this.set({ active: i, kb: false });
  }

  pick(i: number) {
    const row = this.view()[i];
    if (!row) return;
    this.close(true);
    this.options.onPick(row);
  }

  /** Keys in the search field. */
  key(e: DDKey): DDKeyResult {
    const { query, active } = this.state;
    const n = this.view().length;
    switch (e.key) {
      case 'ArrowDown':
      case 'ArrowUp':
        if (n) this.set({ active: wrapIndex(active, e.key === 'ArrowDown' ? 1 : -1, n), kb: true });
        return 'prevent';
      case 'Enter':
        if (n && active >= 0) this.pick(active);
        return 'prevent';
      case 'Escape':
        if (query) this.set({ query: '', active: 0, kb: false });
        else this.close(true);
        return 'stop';
      case 'Tab':
        this.close(false);
        return 'none';
      default:
        return 'none';
    }
  }
}

/* ───────────────────────── copy path ───────────────────────── */

export interface BcCopyState {
  /** The button says "Copied" for a moment. */
  done: boolean;
}

/** The copy button's model: copies, then says "Copied" for 1.6 seconds. */
export class BcCopyController extends DDStore<BcCopyState> {
  private timer: ReturnType<typeof setTimeout> | undefined;
  /** How long "Copied" stays, in ms. */
  doneMs = COPY_DONE_MS;

  constructor() {
    super({ done: false });
  }

  copy(text: string) {
    writeClipboard(text);
    if (this.timer) clearTimeout(this.timer);
    this.set({ done: true });
    this.timer = setTimeout(() => this.set({ done: false }), this.doneMs);
  }

  dispose() {
    if (this.timer) clearTimeout(this.timer);
  }
}

/* ───────────────────────── peek ───────────────────────── */

export interface BcPeekState {
  /** The index of the crumb whose card shows; -1 when none. */
  shown: number;
}

/**
 * The peek card's model: a crumb shows its card after a short delay (longer for the
 * pointer than for the keyboard), a pointer leaving hides it unless focus is still in
 * the trail, and Escape dismisses it.
 */
export class BcPeekController extends DDStore<BcPeekState> {
  private timer: ReturnType<typeof setTimeout> | undefined;
  /** Delay before a hover shows the card, in ms. */
  hoverMs = 420;
  /** Delay before keyboard focus shows the card, in ms. */
  focusMs = 200;

  constructor() {
    super({ shown: -1 });
  }

  private clear() {
    if (this.timer) clearTimeout(this.timer);
    this.timer = undefined;
  }

  /** The pointer reached crumb `i`, or focus did (`via`). */
  enter(i: number, via: 'pointer' | 'focus') {
    if (i === this.state.shown) {
      this.clear();
      return;
    }
    this.clear();
    this.timer = setTimeout(
      () => this.set({ shown: i }),
      via === 'pointer' ? this.hoverMs : this.focusMs,
    );
  }

  hide() {
    this.clear();
    if (this.state.shown !== -1) this.set({ shown: -1 });
  }

  /** The pointer left the trail; the card stays while `focusInside()` says focus is on a crumb. */
  leave(focusInside: () => boolean) {
    this.clear();
    this.timer = setTimeout(() => {
      this.timer = undefined;
      if (!focusInside()) this.hide();
    }, 60);
  }

  key(e: DDKey): DDKeyResult {
    if (e.key !== 'Escape' || this.state.shown === -1) return 'none';
    this.hide();
    return 'stop';
  }

  dispose() {
    this.clear();
  }
}

/* ───────────────────────── chevron, opens ───────────────────────── */

/** The pages under each page of the demo docs site. */
export const BC_DOCS: Readonly<Record<string, readonly string[]>> = {
  Home: ['Docs', 'Blog', 'Changelog', 'Pricing'],
  Docs: ['Getting started', 'Foundations', 'Components', 'Patterns', 'Resources'],
  Components: ['General', 'Forms', 'Data display', 'Navigation', 'Feedback', 'Overlays'],
  Navigation: ['Breadcrumbs', 'Navbar', 'Pagination', 'Sidebar', 'Stepper', 'Tabs'],
  Forms: ['Input', 'Select', 'Checkbox', 'Radio', 'Switch', 'Date picker'],
  Foundations: ['Colour', 'Typography', 'Spacing', 'Icons', 'Motion'],
  General: ['Button', 'Badge', 'Avatar', 'Tag'],
  Patterns: ['Empty states', 'Onboarding', 'Settings pages'],
  'Getting started': ['Installation', 'Theming', 'Dark mode'],
};

/** The trail the Opens block starts on. */
export const BC_OPENS_TRAIL: readonly string[] = ['Home', 'Docs', 'Components', 'Navigation', 'Breadcrumbs'];

/** What the chevron after crumb `level` lists: the pages under that crumb, as menu rows. */
export function bcOpensRows(
  tree: Readonly<Record<string, readonly string[]>>,
  parent: string,
): BcMenuRow[] {
  return (tree[parent] ?? []).map((name) => {
    const kids = tree[name];
    return {
      id: name,
      label: name,
      meta: kids ? `${kids.length} pages` : undefined,
      lead: { kind: 'glyph', glyph: kids ? 'book' : 'file' } as BcLead,
    };
  });
}

/** Picking `name` from the chevron after crumb `level`: the trail continues from there. */
export function bcOpensPick(trail: readonly string[], level: number, name: string): string[] {
  return [...trail.slice(0, level + 1), name];
}

/* ───────────────────────── forward slash, switcher ───────────────────────── */

/** What is chosen at each level of the slash trail (indices into the lists below). */
export interface BcSlashState {
  workspace: number;
  project: number;
  branch: number;
}

interface Workspace {
  id: string;
  label: string;
  initials: string;
  tone: BcTone;
  meta: string;
}

const WORKSPACES: readonly Workspace[] = [
  { id: 'acme', label: 'Acme', initials: 'AC', tone: 'blue', meta: '4 projects' },
  { id: 'northwind', label: 'Northwind', initials: 'NW', tone: 'green', meta: '2 projects' },
  { id: 'maya', label: 'Maya Singh', initials: 'MS', tone: 'violet', meta: 'Personal · 1 project' },
];

interface Project {
  label: string;
  tone: BcTone;
  glyph: BcLeadGlyph;
  meta: string;
}

const PROJECTS: Readonly<Record<string, readonly Project[]>> = {
  acme: [
    { label: 'Website', tone: 'blue', glyph: 'globe', meta: 'orvain.dev' },
    { label: 'Mobile app', tone: 'violet', glyph: 'computer', meta: 'iOS and Android' },
    { label: 'Docs', tone: 'green', glyph: 'book', meta: 'docs.orvain.dev' },
    { label: 'Design system', tone: 'orange', glyph: 'grid', meta: 'Storybook' },
  ],
  northwind: [
    { label: 'Storefront', tone: 'teal', glyph: 'globe', meta: 'shop.northwind.com' },
    { label: 'Warehouse', tone: 'violet', glyph: 'grid', meta: 'Internal' },
  ],
  maya: [{ label: 'Portfolio', tone: 'orange', glyph: 'star', meta: 'maya.design' }],
};

const BRANCHES: readonly { label: string; meta: string; live?: boolean }[] = [
  { label: 'main', meta: 'Production', live: true },
  { label: 'develop', meta: 'Preview · 2 hours ago' },
  { label: 'feat/breadcrumb-switcher', meta: 'Preview · 12 minutes ago' },
  { label: 'fix/focus-ring', meta: 'Preview · yesterday' },
];

/** The card a crumb's selector opens. */
export interface BcSwitcher {
  /** The selector button's accessible name. */
  label: string;
  /** The listbox's name and the sheet title. */
  list: string;
  /** The card's overline. */
  title: string;
  /** The search field's placeholder and name. */
  search: string;
  rows: BcMenuRow[];
  /** The id of the checked row. */
  current: string;
}

/** One crumb of a switcher trail: its look, and the card its selector opens (none: a plain link). */
export interface BcSwitchCrumb {
  id: string;
  label: string;
  lead?: BcLead | undefined;
  switcher?: BcSwitcher | undefined;
}

/** The slash trail's start: Acme / Website / feat/breadcrumb-switcher. */
export const BC_SLASH_START: BcSlashState = { workspace: 0, project: 0, branch: 2 };

/** The three crumbs of the slash trail for a state. */
export function bcSlashCrumbs(s: BcSlashState): BcSwitchCrumb[] {
  const ws = WORKSPACES[s.workspace] ?? WORKSPACES[0]!;
  const projects = PROJECTS[ws.id] ?? [];
  const pj = projects[s.project] ?? projects[0]!;
  const br = BRANCHES[s.branch] ?? BRANCHES[0]!;
  return [
    {
      id: `ws-${ws.id}`,
      label: ws.label,
      lead: { kind: 'avatar', initials: ws.initials, tone: ws.tone },
      switcher: {
        label: 'Switch workspace',
        list: 'Workspaces',
        title: 'Workspaces',
        search: 'Find a workspace',
        current: ws.id,
        rows: WORKSPACES.map((w) => ({
          id: w.id,
          label: w.label,
          meta: w.meta,
          lead: { kind: 'avatar', initials: w.initials, tone: w.tone } as BcLead,
        })),
      },
    },
    {
      id: `pj-${pj.label}`,
      label: pj.label,
      lead: { kind: 'square', glyph: pj.glyph, tone: pj.tone },
      switcher: {
        label: 'Switch project',
        list: 'Projects',
        title: `Projects in ${ws.label}`,
        search: 'Find a project',
        current: pj.label,
        rows: projects.map((p) => ({
          id: p.label,
          label: p.label,
          meta: p.meta,
          lead: { kind: 'square', glyph: p.glyph, tone: p.tone } as BcLead,
        })),
      },
    },
    {
      id: `br-${br.label}`,
      label: br.label,
      lead: { kind: 'glyph', glyph: 'branch' },
      switcher: {
        label: 'Switch branch',
        list: 'Branches',
        title: 'Branches',
        search: 'Find a branch',
        current: br.label,
        rows: BRANCHES.map((b) => ({
          id: b.label,
          label: b.label,
          meta: b.meta,
          lead: { kind: 'glyph', glyph: 'branch' } as BcLead,
          ...(b.live ? { tag: 'Live' } : null),
        })),
      },
    },
  ];
}

/** Choosing row `id` at `level`: the levels below it go back to their first choice. */
export function bcSlashPick(s: BcSlashState, level: number, id: string): BcSlashState {
  if (level === 0) {
    const workspace = Math.max(0, WORKSPACES.findIndex((w) => w.id === id));
    return { workspace, project: 0, branch: 0 };
  }
  if (level === 1) {
    const ws = WORKSPACES[s.workspace] ?? WORKSPACES[0]!;
    const project = Math.max(0, (PROJECTS[ws.id] ?? []).findIndex((p) => p.label === id));
    return { ...s, project, branch: 0 };
  }
  return { ...s, branch: Math.max(0, BRANCHES.findIndex((b) => b.label === id)) };
}

/* ───────────────────────── double dot, switcher ───────────────────────── */

/** What is chosen in the help centre trail. */
export interface BcHelpState {
  section: number;
  article: number;
}

const HELP_SECTIONS: readonly string[] = ['Invoices', 'Payment methods', 'Plans and seats', 'Refunds'];
const HELP_ARTICLES: readonly (readonly string[])[] = [
  ['Download an invoice', 'Change the billing email', 'Add a VAT or GST number', 'Understand your invoice'],
  ['Add a card', 'Pay by bank transfer', 'Update an expired card'],
  ['Add seats', 'Switch to annual billing', 'Downgrade your plan'],
  ['Request a refund', 'Refund timelines'],
];
const READ_TIMES: readonly string[] = ['4 min read', '2 min read', '3 min read', '5 min read'];

export const BC_HELP_START: BcHelpState = { section: 0, article: 0 };

/** The four crumbs of the help centre trail for a state. */
export function bcHelpCrumbs(s: BcHelpState): BcSwitchCrumb[] {
  const section = HELP_SECTIONS[s.section] ?? HELP_SECTIONS[0]!;
  const articles = HELP_ARTICLES[s.section] ?? [];
  const article = articles[s.article] ?? articles[0] ?? '';
  return [
    { id: 'help', label: 'Help center', lead: { kind: 'glyph', glyph: 'help' } },
    { id: 'billing', label: 'Billing' },
    {
      id: `sec-${section}`,
      label: section,
      switcher: {
        label: 'Other sections in Billing',
        list: 'Sections',
        title: 'Billing',
        search: 'Find a section',
        current: section,
        rows: HELP_SECTIONS.map((x, k) => ({
          id: x,
          label: x,
          meta: `${HELP_ARTICLES[k]!.length} articles`,
          lead: { kind: 'glyph', glyph: 'book' } as BcLead,
        })),
      },
    },
    {
      id: `art-${article}`,
      label: article,
      switcher: {
        label: 'Other articles in this section',
        list: 'Articles',
        title: section,
        search: 'Find an article',
        current: article,
        rows: articles.map((x, k) => ({
          id: x,
          label: x,
          meta: READ_TIMES[k % READ_TIMES.length],
          lead: { kind: 'glyph', glyph: 'file' } as BcLead,
        })),
      },
    },
  ];
}

/** Choosing row `id` at `level` (2 = section, 3 = article); a new section opens on its first article. */
export function bcHelpPick(s: BcHelpState, level: number, id: string): BcHelpState {
  if (level === 2) return { section: Math.max(0, HELP_SECTIONS.indexOf(id)), article: 0 };
  const articles = HELP_ARTICLES[s.section] ?? [];
  return { ...s, article: Math.max(0, articles.indexOf(id)) };
}

/* ───────────────────────── arrow head, editor path ───────────────────────── */

/** The family of a file icon. */
export type BcFileKind = 'folder' | 'code' | 'doc' | 'file';

const CODE_EXT = /\.(?:tsx?|jsx?|vue|css|json|html|py|go|rs|sh)$/i;
const DOC_EXT = /\.(?:md|mdx|txt)$/i;

/** A name with an extension is a file. */
const bcIsFile = (name: string) => /\.\w+$/.test(name);

/** Which file icon a name gets. */
export function bcFileKind(name: string): BcFileKind {
  if (!bcIsFile(name)) return 'folder';
  if (CODE_EXT.test(name)) return 'code';
  if (DOC_EXT.test(name)) return 'doc';
  return 'file';
}

/** The folders and files of the demo repository. */
const BC_REPO: Readonly<Record<string, readonly string[]>> = {
  website: ['src', 'public', 'package.json', 'README.md'],
  src: ['app', 'components', 'lib'],
  components: ['blocks', 'ui', 'Breadcrumbs.tsx', 'Navbar.tsx', 'Pagination.tsx'],
  app: ['layout.tsx', 'page.tsx', 'globals.css'],
  lib: ['icons.ts', 'utils.ts'],
  blocks: ['live.tsx', 'lazy.tsx'],
  ui: ['Button.tsx', 'Popover.tsx'],
};

export interface BcSymbol {
  name: string;
  symbol: 'component' | 'function';
}

/** The symbols of the files that have any (the first is the file's own component). */
const BC_SYMBOLS: Readonly<Record<string, readonly BcSymbol[]>> = {
  'Breadcrumbs.tsx': [
    { name: 'Breadcrumbs', symbol: 'component' },
    { name: 'handleKey', symbol: 'function' },
    { name: 'collapse', symbol: 'function' },
  ],
  'Navbar.tsx': [
    { name: 'Navbar', symbol: 'component' },
    { name: 'useScroll', symbol: 'function' },
  ],
  'Pagination.tsx': [
    { name: 'Pagination', symbol: 'component' },
    { name: 'pages', symbol: 'function' },
  ],
};

/** Where the editor starts: website / src / components / Breadcrumbs.tsx, in `handleKey`. */
export interface BcEditorState {
  trail: readonly string[];
  /** Index into the file's symbols. */
  symbol: number;
}

export const BC_EDITOR_START: BcEditorState = {
  trail: ['website', 'src', 'components', 'Breadcrumbs.tsx'],
  symbol: 1,
};

/** One part of the editor bar. */
export interface BcEditorItem {
  id: string;
  label: string;
  lead: BcLead;
  kind: 'path' | 'symbol' | 'member';
  /** For a path part, its depth in the trail. */
  depth: number;
  /** The last part is where you are. */
  current: boolean;
  /** Whether it opens a menu of its siblings. */
  menu: boolean;
}

/** The parts of the bar: every folder and the file, the file's component, and the chosen member. */
export function bcEditorItems(s: BcEditorState): BcEditorItem[] {
  const out: BcEditorItem[] = s.trail.map((name, depth) => ({
    id: `path-${depth}-${name}`,
    label: name,
    lead: { kind: 'file', name } as BcLead,
    kind: 'path' as const,
    depth,
    current: false,
    menu: true,
  }));
  const file = s.trail[s.trail.length - 1] ?? '';
  const syms = bcIsFile(file) ? (BC_SYMBOLS[file] ?? [{ name: 'default', symbol: 'component' as const }]) : [];
  const first = syms[0];
  if (first) {
    out.push({
      id: 'symbol',
      label: first.name,
      lead: { kind: 'symbol', symbol: first.symbol },
      kind: 'symbol',
      depth: s.trail.length,
      current: false,
      menu: syms.length > 1,
    });
  }
  const chosen = syms[s.symbol];
  if (chosen && s.symbol > 0) {
    out.push({
      id: 'member',
      label: chosen.name,
      lead: { kind: 'symbol', symbol: chosen.symbol },
      kind: 'member',
      depth: s.trail.length,
      current: true,
      menu: false,
    });
  }
  const last = out[out.length - 1];
  if (last) last.current = true;
  return out;
}

/** What a part's menu lists, titled by its parent. */
export function bcEditorMenu(
  s: BcEditorState,
  item: BcEditorItem,
): { label: string; title: string; rows: BcMenuRow[]; current: string } {
  if (item.kind === 'path') {
    const parent = item.depth ? s.trail[item.depth - 1]! : null;
    const names = parent ? (BC_REPO[parent] ?? []) : ['website'];
    return {
      label: parent ? `In ${parent}` : 'Repository',
      title: parent ?? 'Repository',
      current: s.trail[item.depth]!,
      rows: names.map((name) => ({
        id: name,
        label: name,
        lead: { kind: 'file', name } as BcLead,
        meta: bcIsFile(name) ? undefined : `${(BC_REPO[name] ?? []).length} items`,
      })),
    };
  }
  const file = s.trail[s.trail.length - 1] ?? '';
  const syms = BC_SYMBOLS[file] ?? [];
  return {
    label: 'Symbols',
    title: 'Symbols',
    current: syms[s.symbol]?.name ?? '',
    rows: syms.map((x) => ({
      id: x.name,
      label: x.name,
      lead: { kind: 'symbol', symbol: x.symbol } as BcLead,
      meta: x.symbol === 'function' ? 'Function' : 'Component',
    })),
  };
}

/** Picking `id` from a part's menu. A folder opens its first file; a file starts at its component. */
export function bcEditorPick(s: BcEditorState, item: BcEditorItem, id: string): BcEditorState {
  if (item.kind === 'path') {
    const trail = [...s.trail.slice(0, item.depth), id];
    if (!bcIsFile(id)) {
      const first = (BC_REPO[id] ?? []).find(bcIsFile);
      if (first) trail.push(first);
    }
    return { trail, symbol: 0 };
  }
  const file = s.trail[s.trail.length - 1] ?? '';
  const at = (BC_SYMBOLS[file] ?? []).findIndex((x) => x.name === id);
  return { ...s, symbol: Math.max(0, at) };
}

/** The path the copy button copies. */
export const bcEditorPath = (s: BcEditorState) => s.trail.join('/');

/** A word of the code sample; `sym` ties it to a symbol so a jump highlights it. */
export interface BcCodeToken {
  text: string;
  kind?: 'keyword' | 'string' | 'comment';
  sym?: string;
}

const kw = (text: string): BcCodeToken => ({ text, kind: 'keyword' });
const str = (text: string): BcCodeToken => ({ text, kind: 'string' });
const tx = (text: string): BcCodeToken => ({ text });

const BREADCRUMBS_CODE: readonly (readonly BcCodeToken[])[] = [
  [kw('export function'), tx(' Breadcrumbs({ items }: Props) {')],
  [tx('  '), kw('const'), tx(' [open, setOpen] = useState('), kw('false'), tx(');')],
  [],
  [tx('  '), kw('function'), tx(' '), { text: 'handleKey', sym: 'handleKey' }, tx('(e: KeyboardEvent) {')],
  [tx('    '), kw('if'), tx(' (e.key === '), str('"Escape"'), tx(') setOpen('), kw('false'), tx(');')],
  [tx('  }')],
  [],
  [tx('  '), kw('return'), tx(' <nav aria-label='), str('"Breadcrumb"'), tx('>…</nav>;')],
  [tx('}')],
];

/** The lines of the code sample for the open file (a folder explains itself). */
export function bcEditorCode(s: BcEditorState): readonly (readonly BcCodeToken[])[] {
  const name = s.trail[s.trail.length - 1] ?? '';
  if (!bcIsFile(name)) {
    return [[{ text: `// ${name}/ is a folder. Pick a file from the trail.`, kind: 'comment' }]];
  }
  if (name === 'Breadcrumbs.tsx') return BREADCRUMBS_CODE;
  return [[{ text: `// ${name}`, kind: 'comment' }], [kw('export'), tx(' {};')]];
}

/* ───────────────────────── double dot, peek ───────────────────────── */

/** The card that previews a level: what it is, how many articles, who keeps it. */
export interface BcPeekCard {
  glyph: BcLeadGlyph;
  tone: BcTone;
  description: string;
  meta: string;
  people: readonly { initials: string; tone: BcTone }[];
}

/** The help centre trail of the peek block, with a card for every crumb that is a level. */
export const BC_PEEK_TRAIL: readonly { id: string; label: string; lead?: BcLead; card?: BcPeekCard }[] = [
  {
    id: 'help',
    label: 'Help center',
    lead: { kind: 'glyph', glyph: 'help' },
    card: {
      glyph: 'help',
      tone: 'blue',
      description: 'Answers for every part of Orvain, from setup to billing.',
      meta: '214 articles',
      people: [
        { initials: 'LR', tone: 'blue' },
        { initials: 'TK', tone: 'green' },
        { initials: 'AM', tone: 'violet' },
      ],
    },
  },
  {
    id: 'billing',
    label: 'Billing',
    card: {
      glyph: 'credit',
      tone: 'green',
      description: 'Invoices, payment methods, plans, seats and refunds.',
      meta: '18 articles · updated 2 Nov',
      people: [
        { initials: 'TK', tone: 'green' },
        { initials: 'JS', tone: 'orange' },
      ],
    },
  },
  {
    id: 'invoices',
    label: 'Invoices',
    card: {
      glyph: 'file',
      tone: 'orange',
      description: 'Find, download and forward every invoice your workspace has been sent.',
      meta: '4 articles · updated 31 Oct',
      people: [{ initials: 'JS', tone: 'orange' }],
    },
  },
  { id: 'download', label: 'Download an invoice' },
];
