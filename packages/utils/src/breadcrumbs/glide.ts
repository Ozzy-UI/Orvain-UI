/**
 * The models of the six glide-family breadcrumb blocks: the drive walk (Path), the
 * trails the capsule, sticky and back blocks show, the grow state of a trail that
 * unrolls on hover or focus (Sticky, Back), where a truncation tooltip sits, and the
 * address field (Forward slash · Address) with its path rules and keyboard model.
 * No DOM, no markup, no framework.
 */
import { DDStore, wrapIndex, type DDKey, type DDKeyResult } from '../dropdowns/store';
import type { BcCrumb } from './index';

/** A glyph that leads a crumb (a house is also what `home` draws). */
export type BcGlideLead = 'home' | 'settings' | 'book' | 'folder';

/** A crumb that can lead with a glyph. */
export interface BcGlideCrumb extends BcCrumb {
  lead?: BcGlideLead;
}

const crumb = (id: string, label: string, extra: Partial<BcGlideCrumb> = {}): BcGlideCrumb => ({
  id,
  label,
  href: `#${id}`,
  ...extra,
});

/** The trail of the capsule ("Right arrow head, glide"). The last crumb is the current page. */
export const BC_GLIDE_TRAIL: readonly BcGlideCrumb[] = [
  crumb('settings', 'Settings', { lead: 'settings' }),
  crumb('workspace', 'Workspace'),
  crumb('members', 'Members'),
  crumb('roles', 'Roles'),
  { id: 'billing-admin', label: 'Billing admin' },
];

/** The trail of the capsule in a toolbar ("More vertical, glide toolbar"). */
export const BC_GLIDE_TOOLBAR_TRAIL: readonly BcGlideCrumb[] = [
  crumb('orvain', 'Orvain', { home: true, lead: 'home' }),
  crumb('design', 'Design'),
  crumb('q4-roadmap', 'Q4 roadmap'),
  crumb('specs', 'Specs'),
  crumb('navigation', 'Navigation'),
  { id: 'breadcrumb-spec', label: 'Breadcrumb spec' },
];

/** The trail of the sticky block: the compact pill shows the first, the one before the last, and the last. */
export const BC_STICKY_TRAIL: readonly BcGlideCrumb[] = [
  crumb('docs', 'Docs', { lead: 'book' }),
  crumb('foundations', 'Foundations'),
  crumb('layout', 'Layout'),
  { id: 'spacing', label: 'Spacing' },
];

/** The trail of the back block: the parent first, the whole path on request. */
export const BC_BACK_TRAIL: readonly BcGlideCrumb[] = [
  crumb('home', 'Home', { home: true, lead: 'home' }),
  crumb('projects', 'Projects'),
  crumb('q3-launch', 'Q3 launch'),
  crumb('website-redesign', 'Website redesign'),
  { id: 'homepage-hero', label: 'Homepage hero' },
];

/** Which crumbs of a sticky trail the compact pill folds away until it grows (all but the first and the last two). */
export function bcGlideStickyFolded(count: number, i: number): boolean {
  return i > 0 && i < count - 2;
}

/** The first crumb that keeps the way back at rest (the parent), or -1 for a one-crumb trail. */
export function bcGlideBackParent(count: number): number {
  return count > 1 ? count - 2 : -1;
}

/** The crumbs the back block hides at rest: every one but the parent (with the parent, the title stands in for the last). */
export function bcGlideBackFolded(count: number, i: number): boolean {
  return count > 1 && i !== count - 2;
}

/* ── the grow state of a trail that unrolls ─────────────────────────────── */

export interface BcGlideGrowState {
  hover: boolean;
  focus: boolean;
  /** Opened with the "…" toggle (touch, or a key): stays until closed. */
  pinned: boolean;
}

export type BcGlideGrowEvent = 'hoverIn' | 'hoverOut' | 'focusIn' | 'focusOut' | 'toggle' | 'collapse';

export const BC_GLIDE_GROW_REST: BcGlideGrowState = { hover: false, focus: false, pinned: false };

/** Whether the trail shows every crumb. */
export const bcGlideGrown = (s: BcGlideGrowState): boolean => s.hover || s.focus || s.pinned;

/**
 * Hover (a mouse) or keyboard focus unrolls the trail; leaving settles it back unless it
 * was pinned open; the toggle opens it pinned, or closes it whatever opened it; going
 * to a crumb collapses it.
 */
export function bcGlideGrowReduce(s: BcGlideGrowState, e: BcGlideGrowEvent): BcGlideGrowState {
  switch (e) {
    case 'hoverIn':
      return s.hover ? s : { ...s, hover: true };
    case 'hoverOut':
      return s.hover ? { ...s, hover: false } : s;
    case 'focusIn':
      return s.focus ? s : { ...s, focus: true };
    case 'focusOut':
      return s.focus ? { ...s, focus: false } : s;
    case 'toggle':
      return bcGlideGrown(s) ? BC_GLIDE_GROW_REST : { ...s, pinned: true };
    case 'collapse':
      return BC_GLIDE_GROW_REST;
  }
}

/* ── the drive (Right arrow head, path) ─────────────────────────────────── */

export interface BcDriveItem {
  name: string;
  folder: boolean;
  /** A file's size ("1.2 MB"). */
  size?: string;
}

const folder = (name: string): BcDriveItem => ({ name, folder: true });
const file = (name: string, size: string): BcDriveItem => ({ name, folder: false, size });

/** What each folder holds. */
const BC_DRIVE: Readonly<Record<string, readonly BcDriveItem[]>> = {
  'My drive': [folder('Marketing'), folder('Finance'), folder('Brand assets'), file('Team handbook.pdf', '1.2 MB')],
  Marketing: [folder('Q3 launch'), file('Campaign brief.docx', '86 KB'), file('Budget 2025.xlsx', '214 KB')],
  'Q3 launch': [folder('Assets'), folder('Press kit'), file('Launch plan.pdf', '3.4 MB'), file('Timeline.xlsx', '48 KB')],
  Assets: [
    file('hero-banner.png', '2.4 MB'),
    file('product-shot-01.jpg', '4.1 MB'),
    file('launch-film.mp4', '128 MB'),
    file('logo-lockup.svg', '12 KB'),
  ],
  'Press kit': [file('Press release.docx', '64 KB'), file('Fact sheet.pdf', '540 KB')],
  Finance: [folder('Invoices'), file('Forecast.xlsx', '320 KB')],
  Invoices: [file('Invoice 2041.pdf', '92 KB'), file('Invoice 2042.pdf', '88 KB')],
  'Brand assets': [file('Logo.ai', '1.8 MB'), file('Guidelines.pdf', '6.2 MB'), file('Brand film.mp4', '96 MB')],
};

/** Where the drive demo starts: the folders from the root down. */
export const BC_DRIVE_START: readonly string[] = ['My drive', 'Marketing', 'Q3 launch', 'Assets'];

/** When each row was last edited (the demo cycles through these). */
export const BC_DRIVE_EDITED: readonly string[] = [
  'Edited 2 Nov',
  'Edited 31 Oct',
  'Edited today',
  'Edited 28 Oct',
  'Edited 4 Nov',
];

/** What a folder holds (empty for an unknown name). */
export const bcDriveItems = (name: string): readonly BcDriveItem[] => BC_DRIVE[name] ?? [];

/** How many items a folder holds. */
export const bcDriveCount = (name: string): number => bcDriveItems(name).length;

/** The path as text, to copy: "My drive / Marketing / Q3 launch". */
export const bcPathText = (parts: readonly string[], sep = ' / '): string => parts.join(sep);

/** An in-page anchor for a folder of the drive trail (the demo links nowhere else). */
function bcDriveHref(parts: readonly string[]): string {
  return `#${parts.map((p) => p.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')).join('/')}`;
}

/** The crumbs of a drive path: every folder links to its own level. */
export function bcDriveTrail(parts: readonly string[]): BcCrumb[] {
  return parts.map((name, i) => ({
    id: parts.slice(0, i + 1).join('/'),
    label: name,
    href: bcDriveHref(parts.slice(0, i + 1)),
  }));
}

/* ── a truncation tooltip ───────────────────────────────────────────────── */

export interface BcGlideRect {
  left: number;
  top: number;
  right: number;
  bottom: number;
}

export interface BcGlideTipPlace {
  left: number;
  top: number;
  below: boolean;
}

/**
 * Where a tooltip sits (all rects in the same space, the result relative to `root`): above
 * the whole trail so a wrapped row is never covered, below it when there is no room above,
 * centred on the crumb and kept 8px inside the root.
 */
export function bcGlideTipPlace(anchor: BcGlideRect, trail: BcGlideRect, root: BcGlideRect, tip: { w: number; h: number }): BcGlideTipPlace {
  let top = Math.min(anchor.top, trail.top) - root.top - tip.h - 8;
  let below = false;
  if (top < 6) {
    top = Math.max(anchor.bottom, trail.bottom) - root.top + 8;
    below = true;
  }
  const rootW = root.right - root.left;
  const centre = anchor.left - root.left + (anchor.right - anchor.left) / 2 - tip.w / 2;
  const left = Math.max(8, Math.min(centre, rootW - tip.w - 8));
  return { left, top, below };
}

/* ── the address (Forward slash, address) ───────────────────────────────── */

/** The folders of the demo site, by folder name. A name that is not a key is a page. */
const BC_ADDRESS_FS: Readonly<Record<string, readonly string[]>> = {
  website: ['src', 'public', 'docs'],
  src: ['app', 'components', 'lib', 'styles'],
  app: ['blocks', 'docs', 'pricing', 'api'],
  blocks: ['navigation', 'forms', 'overlays', 'feedback'],
  navigation: ['breadcrumbs', 'navbars', 'pagination', 'tabs'],
  forms: ['inputs', 'selects', 'switches'],
  components: ['ui', 'blocks', 'layout'],
  docs: ['getting-started', 'components'],
  public: ['images', 'fonts'],
};

/** Where the address demo starts. */
export const BC_ADDRESS_START: readonly string[] = ['website', 'src', 'app', 'blocks', 'navigation', 'breadcrumbs'];

/** One folder offered under the caret. */
export interface BcAddressRow {
  name: string;
  /** How many folders it holds; `null` for a page. */
  folders: number | null;
}

export interface BcAddressSuggestion {
  rows: BcAddressRow[];
  /** The text before the segment being typed ("website/src/"). */
  base: string;
}

const hasChildren = (name: string): boolean => BC_ADDRESS_FS[name] !== undefined;

/** Whether `segs` is a real path: the first is the root, each next one lives in the one before. */
function validPrefix(segs: readonly string[]): boolean {
  return segs.every((s, i) => (i === 0 ? s === 'website' : (BC_ADDRESS_FS[segs[i - 1]!] ?? []).includes(s)));
}

/** The folders that complete the last segment of `text`. */
export function bcAddressSuggest(text: string): BcAddressSuggestion {
  const segs = text.split('/');
  const last = segs.pop() ?? '';
  const base = segs.length ? `${segs.join('/')}/` : '';
  const row = (name: string): BcAddressRow => ({ name, folders: BC_ADDRESS_FS[name]?.length ?? null });
  if (!segs.length) return { rows: ['website'].filter((x) => x.startsWith(last)).map(row), base };
  if (!validPrefix(segs)) return { rows: [], base };
  const dir = segs[segs.length - 1]!;
  return { rows: (BC_ADDRESS_FS[dir] ?? []).filter((x) => x.startsWith(last)).map(row), base };
}

/** The text after completing the last segment with `name` (a folder gets its slash). */
export function bcAddressComplete(base: string, name: string): string {
  return `${base}${name}${hasChildren(name) ? '/' : ''}`;
}

export type BcAddressResult =
  | { ok: true; path: string[] }
  | { ok: false; name: string; parent: string | null };

/** Whether the typed path leads somewhere, and which folder it is that does not exist. */
export function bcAddressResolve(text: string): BcAddressResult {
  const segs = text.replace(/\/+$/, '').split('/');
  let bad = -1;
  segs.forEach((s, i) => {
    if (bad >= 0) return;
    if (i === 0 ? s !== 'website' : !(BC_ADDRESS_FS[segs[i - 1]!] ?? []).includes(s)) bad = i;
  });
  if (bad >= 0 || !segs[0]) {
    const at = bad < 0 ? 0 : bad;
    return { ok: false, name: segs[at] ?? '', parent: at > 0 ? (segs[at - 1] ?? null) : null };
  }
  return { ok: true, path: segs };
}

export interface BcAddressState {
  /** The path the trail shows. */
  path: readonly string[];
  /** The trail has become the field. */
  editing: boolean;
  text: string;
  rows: readonly BcAddressRow[];
  base: string;
  /** The folder list is showing. */
  listOpen: boolean;
  /** The row the highlight is on (the combobox's active descendant); -1 when none. */
  active: number;
  /** The keys moved the highlight last (it wears the ring), not the pointer. */
  kb: boolean;
  /** The path did not lead anywhere: the folder that does not exist, and the one it was looked for in. */
  error: { name: string; parent: string | null } | null;
  /** Counts up on each error: the field shakes once. */
  shake: number;
  /** Counts up whenever the field should take focus. */
  focusTick: number;
  /** Whether that focus selects the whole path (opening) or keeps the caret (completing). */
  selectAll: boolean;
  /** Counts up whenever focus should go back to the edit button. */
  restore: number;
  /** Counts up whenever focus should go to the last crumb (after going somewhere). */
  landTick: number;
}

export interface BcAddressOptions {
  /** The path was committed. */
  onGo?: (path: string[], previous: readonly string[]) => void;
  /** The text did not lead anywhere. */
  onError?: (error: { name: string; parent: string | null }) => void;
}

/**
 * The model of the address block. The trail becomes a field (the pencil, the empty end of
 * the trail or "/" on a crumb) holding the path, with a combobox list of the folders that
 * complete the segment under the caret (WAI-ARIA APG combobox with list autocomplete): the
 * arrows move the highlight and wrap, Tab completes the highlighted folder, Enter
 * completes it too while that changes the text and otherwise goes, Escape closes the list
 * and then returns to the trail. A path that does not exist shakes the field once and says
 * which folder is missing.
 */
export class BcAddressController extends DDStore<BcAddressState> {
  options: BcAddressOptions;

  constructor(options: BcAddressOptions = {}, start: readonly string[] = BC_ADDRESS_START) {
    super({
      path: start,
      editing: false,
      text: '',
      rows: [],
      base: '',
      listOpen: false,
      active: -1,
      kb: true,
      error: null,
      shake: 0,
      focusTick: 0,
      selectAll: true,
      restore: 0,
      landTick: 0,
    });
    this.options = options;
  }

  /** Opens the field on the current path with every character selected. */
  edit() {
    const text = this.state.path.join('/');
    this.set({
      editing: true,
      error: null,
      focusTick: this.state.focusTick + 1,
      selectAll: true,
      kb: true,
      ...this.suggest(text),
      text,
    });
  }

  /** The text changed (typing). */
  type(text: string) {
    this.set({ text, error: null, ...this.suggest(text) });
  }

  /** The pointer is over row `i`. */
  hover(i: number) {
    if (i !== this.state.active || this.state.kb) this.set({ active: i, kb: false });
  }

  /** Completes with row `i`: the field keeps focus and the list moves on to what is inside. */
  pick(i: number) {
    const row = this.state.rows[i];
    if (!row) return;
    const text = bcAddressComplete(this.state.base, row.name);
    this.set({
      text,
      error: null,
      focusTick: this.state.focusTick + 1,
      selectAll: false,
      ...this.suggest(text),
    });
  }

  /** Goes to the typed path, or shakes and names the missing folder. */
  go(): boolean {
    const r = bcAddressResolve(this.state.text);
    if (!r.ok) {
      const error = { name: r.name, parent: r.parent };
      this.set({ error, shake: this.state.shake + 1, listOpen: false, active: -1 });
      this.options.onError?.(error);
      return false;
    }
    const previous = this.state.path;
    this.set({
      path: r.path,
      editing: false,
      listOpen: false,
      active: -1,
      error: null,
      landTick: this.state.landTick + 1,
    });
    this.options.onGo?.(r.path, previous);
    return true;
  }

  /** The trail goes up to crumb `i` (a click on a crumb). */
  goTo(i: number) {
    const previous = this.state.path;
    const path = previous.slice(0, i + 1);
    this.set({ path, landTick: this.state.landTick + 1 });
    this.options.onGo?.([...path], previous);
  }

  /** Puts the path back (the reset). */
  setPath(path: readonly string[]) {
    this.set({ path, editing: false, listOpen: false, active: -1, error: null });
  }

  /** Back to the trail; `restore` returns focus to the edit button. */
  cancel(restore: boolean) {
    this.set({
      editing: false,
      listOpen: false,
      active: -1,
      error: null,
      restore: restore ? this.state.restore + 1 : this.state.restore,
    });
  }

  /** Keys in the field. */
  key(e: DDKey): DDKeyResult {
    const s = this.state;
    const n = s.rows.length;
    const open = s.listOpen && n > 0;
    switch (e.key) {
      case 'ArrowDown':
      case 'ArrowUp':
        if (!open) return 'none';
        this.set({ active: wrapIndex(s.active < 0 ? 0 : s.active, e.key === 'ArrowDown' ? 1 : -1, n), kb: true });
        return 'prevent';
      case 'Escape':
        if (open) {
          this.set({ listOpen: false, active: -1 });
          return 'stop';
        }
        this.cancel(true);
        return 'stop';
      case 'Enter': {
        const row = open ? s.rows[s.active] : undefined;
        if (row && bcAddressComplete(s.base, row.name) !== s.text) this.pick(s.active);
        else this.go();
        return 'prevent';
      }
      case 'Tab': {
        const row = open ? s.rows[s.active] : undefined;
        if (!row || e.shiftKey) return 'none';
        this.pick(s.active);
        return 'prevent';
      }
      default:
        return 'none';
    }
  }

  private suggest(text: string): Pick<BcAddressState, 'rows' | 'base' | 'listOpen' | 'active'> {
    const { rows, base } = bcAddressSuggest(text);
    return { rows, base, listOpen: rows.length > 0, active: rows.length ? 0 : -1 };
  }
}

/* ── the article under the sticky trail ─────────────────────────────────── */

export interface BcStickySection {
  /** A heading before the paragraphs; the first section has none. */
  heading?: string;
  paragraphs: readonly string[];
}

export interface BcStickyArticle {
  initials: string;
  byline: string;
  sections: readonly BcStickySection[];
}

/** The demo page the sticky trail sits over: long enough to scroll the header away. */
export const BC_STICKY_ARTICLE: BcStickyArticle = {
  initials: 'LR',
  byline: 'Lena Ruiz · 6 min read · updated 3 Nov',
  sections: [
    {
      paragraphs: [
        'Spacing is built from one 4px step. Every gap, inset and margin in the library is a multiple of it, so components line up on the same rhythm wherever they sit.',
      ],
    },
    {
      heading: 'The scale',
      paragraphs: [
        'Twelve steps cover everything from the 2px gap inside a tag to the 96px section padding on marketing pages. The first six steps do almost all of the work in product UI.',
        'Use the smaller steps inside controls and the larger ones between groups. When two values both look right, pick the smaller one and let whitespace come from the layout.',
      ],
    },
    {
      heading: 'Density',
      paragraphs: [
        'Compact and comfortable densities move every step down or up one notch, so a table and its toolbar change together and never drift apart.',
        'Density is set once per surface, not per component, which keeps a page from mixing tight rows with loose ones.',
      ],
    },
    {
      heading: 'Insets',
      paragraphs: [
        'A card’s inset is a multiple of the base step, and anything nested inside it takes the outer radius less that inset, so corners stay concentric.',
        'Hover never changes spacing or adds a shadow; it tints the surface and nothing moves.',
      ],
    },
  ],
};

/** The page a back-block trail ends on: its meta line counts the levels. */
export const BC_BACK_EDITED = '4 Nov';

/** Whether keyboard focus is on `el` (not a pointer press); true where `:focus-visible` is not supported. */
export function bcGlideFocusVisible(el: Element): boolean {
  try {
    return el.matches(':focus-visible');
  } catch {
    return true;
  }
}

/**
 * How much a page scales `el` (1 on a normal page; a block shown inside a scaled canvas reports
 * less): measured rects are in screen pixels, while offsets and `translate()` are in the
 * element's own, unscaled ones.
 */
export function bcGlideScale(el: HTMLElement): number {
  const w = el.offsetWidth;
  const k = w ? el.getBoundingClientRect().width / w : 1;
  return k > 0 ? k : 1;
}
