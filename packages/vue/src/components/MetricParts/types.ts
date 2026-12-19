import type { ChartStateFamily } from '../Chart/ChartState.vue';
import type { IconDefinition } from '@orvain/icons';

export type MetricAccent = 'blue' | 'purple' | 'orange' | 'green' | 'red';

/** The `periods` shorthand: `MetricPeriod` props plus its listeners. */
export type MetricShellPeriods = MetricPeriodProps & {
  'onUpdate:modelValue'?: (value: string) => void;
  onValueChange?: (value: string) => void;
};
/** The `footerProps` shorthand: `MetricFooter` props plus its link listener. */
export type MetricShellFooter = MetricFooterProps & { onLinkClick?: (event: MouseEvent) => void };

export interface MetricShellProps {
  /** What is measured, in sentence case. Leave the period to the control. */
  title: string;
  /** Heading level of the title (default 3). */
  headingLevel?: 2 | 3 | 4 | 5 | 6;
  /** Icon before the title: a soft round IconTile in the card's accent. */
  icon?: IconDefinition | undefined;
  /** The card's accent, colour for meaning only (default `blue`). */
  accent?: MetricAccent;
  /** Shorthand for the `period` slot: renders a `MetricPeriod` with these props; its listeners go in the same object. */
  periods?: MetricShellPeriods | undefined;
  /** Shorthand for the `footer` slot: renders a `MetricFooter` with these props; its `onLinkClick` goes in the same object. */
  footerProps?: MetricShellFooter | undefined;
  /** Tighter spacing, for cards that sit inside a sheet (gap 12). */
  slim?: boolean;
  /** Replaces the body with a loading, empty or error state (`aria-busy` while loading). */
  state?: 'loading' | 'empty' | 'error' | undefined;
  /** The loading skeleton's shape: `line` (default) for a card that holds a chart, `panel` for a card that holds a figure only. */
  stateFamily?: ChartStateFamily | undefined;
  /** State message (empty, error): what is wrong in plain words. */
  stateTitle?: string | undefined;
  /** State second line (empty, error). */
  stateDescription?: string | undefined;
  /** State action label (empty: the fix; error: default "Retry"). The `stateAction` event fires on click. */
  stateActionLabel?: string | undefined;
}

export interface MetricPeriodOption {
  value: string;
  label: string;
}
export interface MetricPeriodProps {
  /** Names the control for assistive tech ("Revenue period"). Default: the card title. */
  label: string;
  options: MetricPeriodOption[];
  /** The chosen period (`v-model`). */
  modelValue: string;
  /** `segmented` for two or three short periods; `menu` for longer lists or narrow cards (default `segmented`). */
  variant?: 'segmented' | 'menu';
}

export interface MetricValueProps {
  /** The number. From 10,000 up, `compact` shows three significant figures (12.5k). */
  value: number | string;
  /** After the number: ms, dB, %, h. */
  unit?: string | undefined;
  /** Before the number: $, €. */
  currency?: string | undefined;
  /**
   * `sm` 24 · `md` 32 · `lg` 40 (default `lg`; steps down in narrow cards) · `xl` 48.
   * `inherit` takes the type size of where it sits (a hero or section figure sized by its block).
   */
  size?: 'sm' | 'md' | 'lg' | 'xl' | 'inherit';
  /**
   * `metric` (default): weight 600, 1.1 line height, −2% tracking, the figure of
   * the metric cards. `stat`: the Key Value Stat figure, weight 700, −1% tracking,
   * on the type scale's line heights (24/30, 32/38, 40/48). `display`: the big
   * figure of a marketing section, weight 700, one line high, −4% tracking,
   * with a small semi-bold unit beside it.
   */
  variant?: 'metric' | 'stat' | 'display';
  /** Show large numbers as 12.5k, 248k, 1.24M. */
  compact?: boolean;
  /** Roll the digits to the new value when it changes. */
  roll?: boolean;
  /**
   * Count from the last value to the new one (numbers only): `true` takes 900 ms,
   * a number is the time in ms. With reduced motion it jumps.
   */
  count?: boolean | number;
  /** Decimal places of a number (default: as it comes). */
  decimals?: number | undefined;
  /** What a screen reader hears (default: the full value with its unit). */
  label?: string;
}

export interface MetricComparisonProps {
  /** The change in percent (12.4, −4.8). Omit to show the text alone. */
  change?: number | undefined;
  /** Lower is better (latency, churn, cost): the colour flips, the glyph follows the number. */
  invert?: boolean;
  /** Neither good nor bad (storage, headcount): neutral colour. */
  neutral?: boolean;
  /** An absolute figure to show instead of the percent ("+$1,240"). */
  absolute?: string | undefined;
  /** No surface, for dense lists and tables: the glyph and figure in the meaning's colour. */
  bare?: boolean;
}

export interface MetricKeyFact {
  label: string;
  value: string | number;
}
export interface MetricKeyProps {
  /** Label and value pairs, set as an inline list on the right. The `value` and `comparison` slots hold the key figure and what it compares with. */
  facts?: MetricKeyFact[] | undefined;
}

export interface MetricTileProps {
  /** What is measured, in sentence case. */
  title: string;
  /** Icon before the title. */
  icon?: IconDefinition | undefined;
  /** `true` (default): a slim `MetricShell`. `false`: no frame, a hairline between neighbours (the figure strip look). */
  framed?: boolean;
  /** Heading level of a framed tile's title (default 3). */
  headingLevel?: 2 | 3 | 4 | 5 | 6;
}

/** The chart greys, darkest first (`n1` to `n4`): the same steps a pie or ring paints its grey slices in. */
export type MetricLegendGrey = 'n1' | 'n2' | 'n3' | 'n4';
export type MetricLegendTexture = 'dot' | 'hatch' | 'tick' | 'dash';
export interface MetricLegendItem {
  key: string;
  label: string;
  /** Right-aligned value ("842 GB"). */
  value?: string | undefined;
  /** Muted share ("59%"). */
  share?: string | undefined;
  /** Swatch colour (default `neutral`). */
  tone?: MetricAccent | MetricLegendGrey | 'neutral';
  /** Swatch texture: a dot for a solid series, the texture itself for hatch, tick and dash fills. */
  texture?: MetricLegendTexture;
}
export interface MetricLegendProps {
  /** Lay the rows out side by side instead of as a table. */
  inline?: boolean;
  items: MetricLegendItem[];
  /** Keys of the hidden series; with a `toggle` listener the rows become buttons. */
  hidden?: ReadonlySet<string> | undefined;
}

export interface MetricFooterProps {
  /** How fresh the number is: "2 min ago" under a day, "8 Nov, 09:40" after that. */
  updated?: string | undefined;
  /** The whole text instead of "Updated …" ("Checked every minute"). */
  text?: string | undefined;
  /** The full timestamp (ISO) of the freshness text. */
  dateTime?: string | undefined;
  /** Where the number comes from ("Stripe"). */
  source?: string | undefined;
  /** One quiet link ("View report"). */
  linkLabel?: string | undefined;
  href?: string | undefined;
}

export interface MetricStateProps {
  /** `loading` Skeleton blocks, `empty` with the one action that fixes it, or `error` with Retry. */
  state: 'loading' | 'empty' | 'error';
  /** The card's title, read while loading ("Loading revenue"). */
  label: string;
  /** Message (empty, error): what is wrong in plain words. */
  title?: string | undefined;
  /** Second line (empty, error). */
  description?: string | undefined;
  /** Action label (empty: the fix; error: default "Retry"). */
  actionLabel?: string | undefined;
  /** Keep the loaded card's height (px, default 200), set as a CSS custom property. */
  height?: number | undefined;
  /** The loading skeleton's shape: `line` (default) for a card that holds a chart, `panel` for a card that holds a figure only. */
  family?: ChartStateFamily | undefined;
}
