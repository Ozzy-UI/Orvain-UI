/**
 * Demo content of the dropdown blocks (Dropdown field, Pop-up list, Take action,
 * Action menu filter, Command menu and the three Model pickers). Every block
 * takes its own content as a prop; these are the defaults, in a short and a long
 * copy (the long one stress-tests wrapping). Glyph names are the keys of the
 * blocks' internal glyph map, never icon-registry names.
 */

export type DDGlyph =
  | 'share'
  | 'link'
  | 'search'
  | 'fsearch'
  | 'task'
  | 'download'
  | 'info'
  | 'warn'
  | 'undo'
  | 'check'
  | 'tick'
  | 'right'
  | 'chev'
  | 'auto'
  | 'wand'
  | 'slack'
  | 'notion'
  | 'figma'
  | 'x'
  | 'bubble'
  | 'layers';

/** The solid hue behind an app square: `q` is the quiet grey one. */
export type DDTone = 'ink' | 'blue' | 'violet' | 'green' | 'orange' | 'quiet';

/** A row of the Dropdown field and the Pop-up list. */
export interface DDOption {
  key: string;
  glyph: DDGlyph;
  title: string;
  /** A dot-tag after the title (for example "New tab"). */
  tag?: string;
  description: string;
}

/** The words around the Dropdown field's box. */
export interface DDFieldContent {
  label: string;
  hint: string;
  /** The tooltip of the info button. */
  tip: string;
  /** The footer line while nothing is wrong. */
  footer: string;
  /** The footer line after the list closed with nothing picked. */
  error: string;
  placeholder: string;
}

/** A Take action / Action menu row: an action or an app. */
export interface DDAction {
  key: string;
  glyph: DDGlyph;
  tone: DDTone;
  title: string;
  tag?: string;
  description?: string;
  /** What the confirmation under the button says after it ran. */
  done: string;
  /** The confirmation carries an Undo. */
  undo?: boolean;
}

export interface DDActionGroup {
  key: string;
  title: string;
  items: DDAction[];
}

/** A Command menu row. `keys` are the keycaps; `alt` says the chord also holds ⌥. */
export interface DDCommand {
  key: string;
  group: string;
  glyph: DDGlyph;
  tone: DDTone;
  title: string;
  keys: string[];
  /** `KeyboardEvent.code` of the chord's letter. */
  code: string;
  alt: boolean;
  /** Words that match besides the title. */
  keywords: string;
  /** What the confirmation says after it ran. */
  done: string;
}

/** The mark drawn on a model's tile. */
export type DDMark = 'auto' | 'gpt' | 'claude' | 'gemini';

export interface DDModel {
  key: string;
  name: string;
  mark: DDMark;
  /** A dot-tag: its text and tint (`acc`, `ok`, `or` or none). */
  tag: [string, string] | null;
  description: string;
  /** Credits a message costs; Auto costs a range. */
  credits: number | [number, number];
  provider: string;
  context: string;
  speed: string;
}

export interface DDListsContent {
  field: DDFieldContent;
  options: DDOption[];
  actions: DDAction[];
  apps: DDAction[];
  /** Group titles of the Take action blocks. */
  groups: { actions: string; apps: string };
}

export interface DDCommandContent {
  commands: DDCommand[];
  placeholder: string;
}

export interface DDModelsContent {
  /** Auto, GPT, Opus, Gemini: the four of the refined picker. */
  models: DDModel[];
  title: string;
  subtitle: string;
  /** The five of the compare picker. */
  compareModels: DDModel[];
  /** The eight of the search picker. */
  searchModels: DDModel[];
  searchLabel: string;
  searchHint: string;
  /** Credits are multiplied by this in the long copy. */
  creditUnit: number;
}

export interface DDDemo {
  lists: DDListsContent;
  command: DDCommandContent;
  models: DDModelsContent;
}

const field = (long: boolean): DDFieldContent => ({
  label: long ? 'Default action for the keyboard shortcut on this row' : 'Default action',
  hint: long
    ? 'What the shortcut on this row runs when you press it, in every workspace you belong to, including the ones shared with you by other teams.'
    : 'What the shortcut on this row runs when you press it.',
  tip: long
    ? 'Applies to every row in this table and to rows added later by anyone with edit access to the workspace.'
    : 'Runs when you press the row’s letter with',
  footer: long
    ? 'You can change this later in Settings › Keyboard and shortcuts › Rows.'
    : 'You can change this later in settings.',
  error: long
    ? 'Pick an action to continue. The shortcut on this row stays off until you do.'
    : 'Pick an action to continue.',
  placeholder: long ? 'Pick the action this shortcut should run' : 'Pick an action',
});

const options = (L: boolean): DDOption[] => [
  {
    key: 'share',
    glyph: 'share',
    title: L ? 'Share this screen with everyone on the call' : 'Share screen',
    description: L
      ? 'Hands the whole tab to every person on the call, including the 14 guests who joined from outside your workspace.'
      : 'Hand this tab to everyone on the call.',
  },
  {
    key: 'link',
    glyph: 'link',
    title: L ? 'Open the link in a new browser tab' : 'Open link',
    tag: L ? 'Opens in a new tab' : 'New tab',
    description: L
      ? 'Opens https://orvain.dev/blocks/dropdowns/pop-up-list?variant=refined&theme=dark in a new tab.'
      : 'Open the address in a new tab.',
  },
  {
    key: 'find',
    glyph: 'search',
    title: L ? 'Find a file anywhere in this workspace' : 'Find file',
    description: L
      ? 'Searches every folder, shared drive and archived project in Orvain Design Systems International by name.'
      : 'Search this workspace by name.',
  },
  {
    key: 'task',
    glyph: 'task',
    title: L ? 'Add it to today’s task list with a reminder' : 'Add to task list',
    description: L
      ? 'Sends it to today’s list for Alexandra Konstantinidou-Whitfield, with a reminder at 16:30.'
      : 'Send it to today’s list.',
  },
  {
    key: 'download',
    glyph: 'download',
    title: L ? 'Download a copy of the file to this device' : 'Download file',
    description: L
      ? 'Saves Q4 launch checklist and brand guidelines (final, approved).pdf, 12.4 MB, to Downloads.'
      : 'Save a copy to this device.',
  },
];

const actions = (L: boolean): DDAction[] => [
  {
    key: 'auto',
    glyph: 'auto',
    tone: 'blue',
    title: 'Auto',
    tag: 'GPT-5.3',
    description: L
      ? 'Reads the whole message, picks the tools it needs from the 32 you have connected and runs them in order.'
      : 'Picks the tool this message needs and runs it.',
    done: L
      ? 'Auto ran 2 tools: summarised the file and added it to today’s list'
      : 'Auto ran 2 tools',
    undo: true,
  },
  {
    key: 'link',
    glyph: 'link',
    tone: 'quiet',
    title: L ? 'Open the link in a new browser tab' : 'Open link',
    description: L
      ? 'Opens https://orvain.dev/blocks/dropdowns/take-action?ref=launch-review in a new tab.'
      : 'Open the address in a new tab.',
    done: 'Opened in a new tab',
  },
  {
    key: 'find',
    glyph: 'search',
    tone: 'quiet',
    title: L ? 'Find a file anywhere in this workspace' : 'Find file',
    description: L
      ? 'Searches every folder, shared drive and archived project by name.'
      : 'Search this workspace by name.',
    done: L
      ? 'Found 3 files named “Q4 launch checklist and brand guidelines”'
      : 'Found 3 matching files',
  },
  {
    key: 'task',
    glyph: 'task',
    tone: 'quiet',
    title: L ? 'Add it to today’s task list with a reminder' : 'Add to task list',
    description: L
      ? 'Sends it to today’s list for Alexandra Konstantinidou-Whitfield.'
      : 'Send it to today’s list.',
    done: 'Added to today’s list',
    undo: true,
  },
  {
    key: 'download',
    glyph: 'download',
    tone: 'quiet',
    title: L ? 'Download a copy of the file to this device' : 'Download file',
    description: L
      ? 'Saves Q4 launch checklist and brand guidelines (final, approved).pdf.'
      : 'Save a copy to this device.',
    done: L ? 'Downloading 12.4 MB to Downloads' : 'Download started · 2.4 MB',
  },
];

const apps = (L: boolean): DDAction[] => [
  {
    key: 'slack',
    glyph: 'slack',
    tone: 'violet',
    title: 'Slack',
    description: L
      ? 'Post to a channel in Orvain Design Systems International'
      : 'Post to a channel',
    done: 'Opened Slack',
  },
  {
    key: 'notion',
    glyph: 'notion',
    tone: 'ink',
    title: 'Notion',
    description: L
      ? 'Add to the Orvain product roadmap and release notes workspace'
      : 'Add to a page or database',
    done: 'Opened Notion',
  },
  {
    key: 'figma',
    glyph: 'figma',
    tone: 'orange',
    title: 'Figma',
    description: L
      ? 'Open or comment on a frame in “orvain UI (Copy)”'
      : 'Open or comment on a frame',
    done: 'Opened Figma',
  },
];

const commands = (L: boolean): DDCommand[] => [
  {
    key: 'share',
    group: 'Suggested',
    glyph: 'share',
    tone: 'blue',
    title: L ? 'Share this screen with everyone on the call' : 'Share screen',
    keys: ['⌥', '⌘', 'S'],
    code: 'KeyS',
    alt: true,
    keywords: 'present call window',
    done: 'Sharing your screen',
  },
  {
    key: 'link',
    group: 'Suggested',
    glyph: 'link',
    tone: 'ink',
    title: L ? 'Open the copied link in a new browser tab' : 'Open link',
    keys: ['⌥', '⌘', 'O'],
    code: 'KeyO',
    alt: true,
    keywords: 'url tab',
    done: L ? 'Opened the link in a new browser tab' : 'Opened in a new tab',
  },
  {
    key: 'find',
    group: 'Suggested',
    glyph: 'fsearch',
    tone: 'violet',
    title: L ? 'Find a file anywhere in this workspace' : 'Find file',
    keys: ['⌘', 'P'],
    code: 'KeyP',
    alt: false,
    keywords: 'search document',
    done: 'File search opened',
  },
  {
    key: 'task',
    group: 'Actions',
    glyph: 'task',
    tone: 'green',
    title: L ? 'Add this to today’s task list for the design team' : 'Add to task list',
    keys: ['⌥', '⌘', 'T'],
    code: 'KeyT',
    alt: true,
    keywords: 'todo',
    done: L ? 'Added to today’s task list for the design team' : 'Added to today',
  },
  {
    key: 'dl',
    group: 'Actions',
    glyph: 'download',
    tone: 'ink',
    title: L ? 'Download the file and every attachment as a zip' : 'Download file',
    keys: ['⌥', '⌘', 'D'],
    code: 'KeyD',
    alt: true,
    keywords: 'save',
    done: L ? 'Downloaded checkout-redesign-final-round-12.zip' : 'Downloaded checkout.fig',
  },
];

const models = (L: boolean): DDModel[] => [
  {
    key: 'auto',
    name: 'Auto',
    mark: 'auto',
    tag: ['Recommended', 'acc'],
    description: L
      ? 'Routes every message to the model that suits it best, and steps aside when one is busy or rate-limited'
      : 'Picks the best model for each message',
    credits: [1, 4],
    provider: 'Orvain',
    context: 'Any context',
    speed: 'Varies',
  },
  {
    key: 'gpt',
    name: L ? 'GPT-5.3 with extended reasoning' : 'GPT-5.3',
    mark: 'gpt',
    tag: ['Fast', 'ok'],
    description: L
      ? 'Quick general reasoning with a 1,000,000-token context window and tool calls'
      : 'Quick general reasoning, long context',
    credits: 2,
    provider: 'OpenAI',
    context: L ? '1,000,000 tokens' : '1M context',
    speed: 'Fast',
  },
  {
    key: 'opus',
    name: L ? 'Opus 4.8 with extended thinking' : 'Opus 4.8',
    mark: 'claude',
    tag: ['Deep', 'or'],
    description: L
      ? 'The deepest reasoning of the four: slower, and worth it on hard, many-step problems'
      : 'Deepest reasoning; slower, worth it on hard problems',
    credits: 4,
    provider: 'Anthropic',
    context: L ? '500,000 tokens' : '500K context',
    speed: 'Slower',
  },
  {
    key: 'gem',
    name: L ? 'Gemini Flash Lite preview' : 'Gemini Flash',
    mark: 'gemini',
    tag: ['Cheap', ''],
    description: L
      ? 'The cheapest and fastest: good for short calls you make thousands of times a day'
      : 'Cheapest and fastest for short calls',
    credits: 1,
    provider: 'Google',
    context: L ? '1,000,000 tokens' : '1M context',
    speed: 'Fastest',
  },
];

const searchModels = (L: boolean, base: DDModel[]): DDModel[] => {
  const by = (k: string) => base.find((x) => x.key === k)!;
  return [
    by('auto'),
    by('gpt'),
    {
      key: 'mini',
      name: L ? 'GPT-5.3 mini for high-volume calls' : 'GPT-5.3 mini',
      mark: 'gpt',
      tag: ['Cheap', ''],
      description: '',
      credits: 1,
      provider: 'OpenAI',
      context: '400K context',
      speed: 'Fastest',
    },
    by('opus'),
    {
      key: 'son',
      name: L ? 'Sonnet 4.8 balanced reasoning' : 'Sonnet 4.8',
      mark: 'claude',
      tag: ['Balanced', ''],
      description: L
        ? 'Balanced reasoning at half the cost of Opus, for everyday drafting and review'
        : 'Balanced reasoning for everyday work',
      credits: 2,
      provider: 'Anthropic',
      context: '1M context',
      speed: 'Fast',
    },
    {
      key: 'hai',
      name: 'Haiku 4.6',
      mark: 'claude',
      tag: null,
      description: '',
      credits: 1,
      provider: 'Anthropic',
      context: '200K context',
      speed: 'Fastest',
    },
    {
      key: 'gpro',
      name: L ? 'Gemini 3 Pro with deep research' : 'Gemini 3 Pro',
      mark: 'gemini',
      tag: ['Deep', 'or'],
      description: '',
      credits: 3,
      provider: 'Google',
      context: '2M context',
      speed: 'Slower',
    },
    by('gem'),
  ];
};

/** All the demo content, short (`false`) or long (`true`, for stress tests). */
export function dropdownDemo(long = false): DDDemo {
  const base = models(long);
  const search = searchModels(long, base);
  return {
    lists: {
      field: field(long),
      options: options(long),
      actions: actions(long),
      apps: apps(long),
      groups: { actions: 'Take action', apps: 'Actions in an app' },
    },
    command: {
      commands: commands(long),
      placeholder: long ? 'Search commands and files' : 'Search commands',
    },
    models: {
      models: base,
      title: long ? 'Use several models at once for this conversation' : 'Use multiple models',
      subtitle: long
        ? 'Each model you tick answers every message; the replies arrive side by side so you can compare them.'
        : 'Each one answers; replies arrive side by side.',
      compareModels: [base[0]!, base[1]!, base[2]!, search.find((m) => m.key === 'son')!, base[3]!],
      searchModels: search,
      searchLabel: 'Models',
      searchHint: long ? 'Pick one or more; each one answers every message' : 'Pick one or more',
      creditUnit: long ? 1250 : 1,
    },
  };
}

/** Formats a message's credits ("2", "1–4"), times the demo's unit. */
export function formatCredits(m: Pick<DDModel, 'credits'>, unit = 1): string {
  const n = (v: number) => (v * unit).toLocaleString('en-US');
  return Array.isArray(m.credits) ? `${n(m.credits[0])}–${n(m.credits[1])}` : n(m.credits);
}

/** "Opus 4.8", "Opus 4.8 and GPT-5.3", "3 models". */
export function modelNames(
  ms: readonly Pick<DDModel, 'name'>[],
  models = 'models',
  and = 'and',
): string {
  if (ms.length === 1) return ms[0]!.name;
  if (ms.length === 2) return `${ms[0]!.name} ${and} ${ms[1]!.name}`;
  return `${ms.length} ${models}`;
}
