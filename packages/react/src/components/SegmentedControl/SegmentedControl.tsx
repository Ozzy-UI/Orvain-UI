import { titleWhenCut } from '@orvain/utils';
import {
  forwardRef,
  useId,
  useRef,
  type CSSProperties,
  type HTMLAttributes,
  type KeyboardEvent,
  type MouseEvent,
  type ReactNode,
} from 'react';
import { clsx } from 'clsx';
import type { IconSource } from '@orvain/icons';
import { IconBase } from '../Icon/IconBase';
import { iconInfoCircle, isIconDefinition } from '@orvain/icons';
import { useTabIndicatorSlide } from '../../internal/tabIndicatorSlide';
import { useControllableState } from '../../internal/useControllableState';
import { RollText } from '../RollText';
import { TooltipTrigger } from '../Tooltip/TooltipTrigger';
import { KbdKey } from '../KbdKey';
import { Badge } from '../Badge';
import { rollingCountClass } from '../../internal/rollingCount';
import styles from '@orvain/styles/components/SegmentedControl/SegmentedControl.module.css';

/**
 * Figma "Scale" axis: Lg 52 · Md 48 · Sm 44 · Xs 40 · Xxs 32 (`2xs`) · 28 (`3xs`).
 * `36` is the capsule of the website blocks: a 36px track (3px padding) holding 30px
 * items, fully round, on a quiet track, so the whole control is 36px tall. `40` is the same
 * capsule at field height: 34px items, 16px side padding. `24` is a small inline track: 24px items, radius 9.
 */
export type SegmentedControlSize = 'lg' | 'md' | 'sm' | 'xs' | '2xs' | '3xs' | '36' | '40' | '24';

/** Colour of an item's status dot. `true` is `neutral`. */
/** Look of the track: `default` is the filled grey track; `quiet` an unfilled track with a hairline around it and a flat chip as the thumb; `tinted` a translucent wash of the text colour, so the track still shows on a grey or photographic surface; `bare` no track at all, just the raised thumb behind the chosen label; `ink` a light-on-dark track for the ink header of the agent blocks. */
export type SegmentedControlAppearance = 'default' | 'quiet' | 'tinted' | 'bare' | 'ink';

/** Colour of the thumb: `default` is the white face; `ink` the dark surface with light text, for a bar that is dark itself. */
export type SegmentedControlTone = 'default' | 'ink';

/** How the items share the track: an `equal` share of the width (default) or the width of their `content`. */
export type SegmentedControlFit = 'equal' | 'content';

/** Lift of the thumb: the Figma `full` stack (default), or the `soft` one-pixel lift the capsule sizes use. */
export type SegmentedControlThumbShadow = 'full' | 'soft';

export type SegmentedControlDot = boolean | 'neutral' | 'brand' | 'success' | 'warning' | 'error';

export interface SegmentedControlItem {
  value: string;
  label?: string;
  /** A count after the label, as in "All 141": muted, tabular, one weight lighter. */
  count?: ReactNode;
  /** A small tag after the label ("2 months free"), drawn as a Badge (2xs, neutral outline). */
  tag?: string;
  /**
   * Icon rendered before the label (or alone, for icon-only items). A registry
   * icon name renders through `<Icon>` at the Figma glyph size/stroke (e.g.
   * `'home-rounded'`, Figma "Icons/home"); any other node renders as given.
   */
  icon?: IconSource | ReactNode;
  /** A small second line under the label ("2 of 5"). The item grows to its two lines. */
  note?: string;
  /**
   * A face, a flag or an icon tile shown at its own size before the label (over it in a `stacked`
   * item, alone in an `iconOnly` one). It is decoration: the label (or `aria-label`) names the item.
   */
  media?: ReactNode;
  disabled?: boolean;
  /**
   * A 7px status dot before the label (a status switch: open, merged, closed). It is
   * decoration: the label (or `aria-label`) names the item.
   */
  dot?: SegmentedControlDot;
  /**
   * Text that unfolds after the label only while this item is chosen ("20" then "20 rows"). Give
   * the item an `aria-label` when the unfolded words are part of its name.
   */
  reveal?: string;
  /**
   * The item is being renamed: it draws `renderEditor(item)` (a text field) in place of its button, in the
   * same thumb. The field owns its own keys; the track's arrows skip it.
   */
  editing?: boolean;
  /** Accessible name for icon-only items. */
  'aria-label'?: string;
  /** DOM id of the item's button, so a tab panel can name itself after its tab. */
  id?: string;
  /** With `tabs`: id of the panel this tab controls (`aria-controls`). */
  panelId?: string;
  /** A small dark tooltip over the item (it waits 350ms; keyboard focus shows it at once): its words and
   *  the keys of a shortcut, drawn as keycaps. Handy on icon-only items. */
  tip?: SegmentedControlTip;
  /** Shortcut announced with the item (`aria-keyshortcuts`), e.g. `Meta+1`. */
  keyshortcuts?: string;
  /**
   * Extra `data-*` attributes for the item's button, keys without the `data-` prefix
   * (`{ 'drop-target': 'todo' }` renders `data-drop-target="todo"`). For a block that finds the
   * items in the page, such as a board whose tabs also take drops.
   */
  dataset?: Record<string, string>;
}

/** A per-item tooltip, see `SegmentedControlItem.tip`. */
export interface SegmentedControlTip {
  label: string;
  /** Keys shown as keycaps after the words, e.g. `['⌘', '1']`. */
  keys?: string[];
}

const dataAttributes = (dataset: Record<string, string> | undefined): Record<string, string> | undefined =>
  dataset ? Object.fromEntries(Object.entries(dataset).map(([key, v]) => [`data-${key}`, v])) : undefined;

export interface SegmentedControlProps
  extends Omit<HTMLAttributes<HTMLDivElement>, 'children' | 'onChange'> {
  items: SegmentedControlItem[];
  /** Selected value (controlled). Pair with `onValueChange`. */
  value?: string;
  /** Initially selected value when uncontrolled. Defaults to the first item. */
  defaultValue?: string;
  /** Figma "Scale" axis. Defaults to `2xs` (32px). */
  size?: SegmentedControlSize;
  /** Fully round track and thumb. Defaults to `true`, or `false` when `fullWidth` (a bar spanning its block keeps rounded corners). */
  pill?: boolean;
  shadow?: boolean;
  /** Colour of the thumb, see {@link SegmentedControlTone}. Default `default`. */
  tone?: SegmentedControlTone;
  /** Lift of the thumb while `shadow` is on, see {@link SegmentedControlThumbShadow}. Default `full`. */
  thumbShadow?: SegmentedControlThumbShadow;
  /** Look of the track, see {@link SegmentedControlAppearance}. Default `default`. */
  appearance?: SegmentedControlAppearance;
  /** Sets the item labels in the mono face (values, codes). */
  mono?: boolean;
  /** `36` (radius 9) and `40` (radius 14) only: a rounded-rectangle track and thumb instead of fully round ones. */
  rounded?: boolean;
  /**
   * `content` (default) sizes each item to its own words (a hugging track that wraps when it runs out of
   * room); `equal` gives every item an equal share of the track (the default when `fullWidth`).
   */
  fit?: SegmentedControlFit;
  /**
   * The pointer keeps focus where it is (a field's input beside the control) and the items stay out of
   * the Tab order; the arrow keys still work once an item has focus.
   */
  keepFocus?: boolean;
  disabled?: boolean;
  /**
   * Fills the width of its container (Figma "Segmented Control [1.0]": the track
   * spans the field, items share it equally, rounded not pill corners). Default `false`
   * (`true` with `rounded`): the track hugs its labels and is fully round.
   */
  fullWidth?: boolean;
  /** Phones (viewport ≤ 767px, `breakpoint.mobile.max`): the track wraps into
   *  this many equal columns instead of one row, e.g. `2` lays four tabs out
   *  2 × 2 (orvain.dev "Grouped tabs", design-approved). Unset = one row. */
  mobileColumns?: number;
  /**
   * Switches the semantics from a radio group (a value picker) to the WAI-ARIA
   * tabs pattern (tablist / tab / `aria-selected`), for a track that swaps the
   * panel beneath it. Give each item an `id` and a `panelId`, and label each
   * panel with its tab's id. Keyboard and visuals are unchanged: arrows move
   * focus and select (automatic activation).
   */
  tabs?: boolean;
  /**
   * Item counts roll: each digit slides to its new value when the count changes (a count that
   * follows a search). Screen readers read the plain figure. No motion under `prefers-reduced-motion`.
   */
  rollCount?: boolean;
  /**
   * Items of a `rounded` 36 or 40 track stack their `count` over the label, both left-aligned (a facet bar:
   * "6" over "All"). The item grows to its two lines; the count is the figure, the label the caption.
   */
  stacked?: boolean;
  /**
   * With `stacked`: which line is on top. `count` (default) keeps the figure over its caption; `label`
   * puts the label (and its status dot) over a large figure, the `count` (a totals switch).
   */
  stackOrder?: 'count' | 'label';
  /**
   * Every item is a square the height of the thumb that holds only its icon or `media` (a rail of
   * faces). Give each item an `aria-label`. Use with `fit="content"` to let the squares wrap.
   */
  iconOnly?: boolean;
  /**
   * Only the chosen item shows its label; the others show their icon and count and keep their own
   * width, so the chosen one takes the room that is left (a column switch on a phone). A hidden
   * label still names its item for screen readers.
   */
  labelWhenSelected?: boolean;
  /** Field label rendered above the track. */
  label?: ReactNode;
  /** Hint text rendered below the label row. */
  hint?: ReactNode;
  /** Shows a required asterisk next to the label. */
  required?: boolean;
  /** Shows an "(Optional)" marker next to the label. */
  optional?: boolean;
  /** Fires with the picked value and its item. */
  onValueChange?: (value: string, details: { item: SegmentedControlItem }) => void;
  renderItem?: (item: SegmentedControlItem, isActive: boolean, index: number) => ReactNode;
  /** The field of an item that is `editing` (a rename). */
  renderEditor?: (item: SegmentedControlItem) => ReactNode;
}

/* Figma "Icons/home" is a 28-unit vector with a 0.8 stroke; the registry glyph
   is on a 20-unit viewBox, so 0.8 × 20/28 keeps the rendered stroke at 0.8px. */
const ITEM_ICON_SIZE = 28;
const ITEM_ICON_STROKE = (0.8 * 20) / 28;

const sizeClassMap: Record<SegmentedControlSize, string> = {
  lg:  styles.scaleLg!,
  md:  styles.scaleMd!,
  sm:  styles.scaleSm!,
  xs:  styles.scaleXs!,
  '2xs': styles.scaleXxs!,
  '3xs': styles.scale3xs!,
  '36': styles.scale36!,
  '40': styles.scale40!,
  '24': styles.scale24!,
};

const dotToneClass = (dot: SegmentedControlDot | undefined): string | undefined => {
  switch (dot) {
    case 'brand': return styles.dotBrand;
    case 'success': return styles.dotSuccess;
    case 'warning': return styles.dotWarning;
    case 'error': return styles.dotError;
    default: return undefined;
  }
};

export const SegmentedControl = forwardRef<HTMLDivElement, SegmentedControlProps>(
  (props, ref) => {
    const {
      items,
      value,
      defaultValue,
      size = '2xs',
      pill: pillProp,
      shadow = true,
      tone = 'default',
      appearance = 'default',
      mono = false,
      thumbShadow = 'full',
      rounded = false,
      fit: fitProp,
      keepFocus = false,
      disabled = false,
      fullWidth: fullWidthProp,
      mobileColumns,
      tabs = false,
      rollCount = false,
      stacked = false,
      stackOrder = 'count',
      iconOnly = false,
      labelWhenSelected = false,
      'aria-label': ariaLabel,
      label,
      hint,
      required = false,
      optional = false,
      onValueChange,
      renderItem,
      renderEditor,
      className,
      id,
      ...rest
    } = props;
    // Default look (Ozzy 2026-12-09): round and hugging its labels. A bar that spans its block
    // (`fullWidth`, which a `rounded` 36/40 track is by default) keeps rounded corners and equal
    // cells unless it asks otherwise.
    const fullWidth = fullWidthProp ?? rounded;
    const pill = pillProp ?? !(fullWidth || rounded);
    const fit: SegmentedControlFit = fitProp ?? (fullWidth ? 'equal' : 'content');

    const autoId = useId();
    const labelId = label ? `ods-gtb-label-${autoId}` : undefined;
    const hintId = hint ? `ods-gtb-hint-${autoId}` : undefined;
    const trackId = id ?? `ods-gtb-${autoId}`;

    const [selectedValue, setSelectedValue] = useControllableState<string | undefined>({
      value,
      defaultValue,
      onChange: (next) => {
        const item = items.find((it) => it.value === next);
        if (next !== undefined && item) onValueChange?.(next, { item });
      },
      name: 'SegmentedControl value',
    });
    const activeValue = selectedValue ?? items[0]?.value;
    const isItemDisabled = (it: SegmentedControlItem) => disabled || !!it.disabled;
    // Roving tab stop: the checked item, or the first enabled one when it is disabled / missing.
    const tabStopValue =
      items.find((it) => it.value === activeValue && !isItemDisabled(it))?.value ??
      items.find((it) => !isItemDisabled(it))?.value;
    const select = (item: SegmentedControlItem) => setSelectedValue(item.value);
    const itemRefs = useRef(new Map<string, HTMLButtonElement | null>());
    // The same buttons in item order, for sliding the selected face between them.
    const itemEls = useRef<(HTMLButtonElement | null)[]>([]);
    useTabIndicatorSlide(
      itemEls,
      items.findIndex((it) => it.value === activeValue),
    );

    const handleClick = (
      event: MouseEvent<HTMLButtonElement>,
      item: SegmentedControlItem,
    ) => {
      if (disabled || item.disabled) {
        event.preventDefault();
        event.stopPropagation();
        return;
      }
      if (item.value === activeValue) return;
      select(item);
    };

    const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
      const enabled = items.filter((it) => !disabled && !it.disabled);
      if (enabled.length === 0) return;
      const currentIndex = enabled.findIndex((it) => it.value === activeValue);

      let nextIndex: number | null = null;
      if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
        nextIndex = currentIndex === -1 ? 0 : (currentIndex + 1) % enabled.length;
      } else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
        nextIndex =
          currentIndex === -1 ? enabled.length - 1 : (currentIndex - 1 + enabled.length) % enabled.length;
      } else if (event.key === 'Home') {
        nextIndex = 0;
      } else if (event.key === 'End') {
        nextIndex = enabled.length - 1;
      }

      if (nextIndex === null) return;
      event.preventDefault();
      const nextItem = enabled[nextIndex];
      if (!nextItem) return;
      select(nextItem);
      itemRefs.current.get(nextItem.value)?.focus();
    };

    const track = (
      <div
        ref={ref}
        id={trackId}
        role={tabs ? 'tablist' : 'radiogroup'}
        aria-label={ariaLabel}
        aria-labelledby={!ariaLabel ? labelId : undefined}
        aria-describedby={hintId}
        aria-disabled={disabled || undefined}
        onKeyDown={handleKeyDown}
        className={clsx(
          styles.root,
          sizeClassMap[size],
          pill && styles.pill,
          shadow && styles.shadowed,
          tone === 'ink' && styles.toneInk,
          appearance === 'quiet' && styles.appearanceQuiet,
          appearance === 'tinted' && styles.appearanceTinted,
          appearance === 'bare' && styles.appearanceBare,
          appearance === 'ink' && styles.ink,
          mono && styles.mono,
          thumbShadow === 'soft' && styles.thumbSoft,
          rounded && styles.rounded,
          stacked && styles.stacked,
          stacked && stackOrder === 'label' && styles.stackLabel,
          items.some((it) => it.note) && styles.twoLine,
          iconOnly && styles.iconOnly,
          labelWhenSelected && styles.labelWhenSelected,
          fit === 'content' && styles.fitContent,
          disabled && styles.disabled,
          fullWidth && styles.fullWidth,
          mobileColumns != null && styles.mobileWrap,
          className,
        )}
        {...rest}
        style={
          mobileColumns != null
            ? ({ '--gtb-mobile-cols': mobileColumns, ...rest.style } as CSSProperties)
            : rest.style
        }
      >
        {items.map((item, index) => {
          const isActive = item.value === activeValue;
          const isDisabled = disabled || !!item.disabled;
          if (item.editing && renderEditor) {
            return (
              <span key={item.value} role="presentation" className={clsx(styles.item, styles.itemActive, styles.itemEditing)}>
                {isActive && <span className={styles.face} aria-hidden="true" />}
                {renderEditor(item)}
              </span>
            );
          }
          const button = (
            <button
              key={item.value}
              ref={(el) => {
                itemRefs.current.set(item.value, el);
                itemEls.current[index] = el;
              }}
              id={item.id}
              type="button"
              role={tabs ? 'tab' : 'radio'}
              aria-checked={tabs ? undefined : isActive}
              aria-selected={tabs ? isActive : undefined}
              aria-controls={tabs ? item.panelId : undefined}
              aria-disabled={isDisabled || undefined}
              aria-label={item['aria-label'] ?? (labelWhenSelected && !isActive ? item.label : undefined)}
              title={!item.label && item['aria-label'] ? item['aria-label'] : undefined}
              aria-keyshortcuts={item.keyshortcuts}
              tabIndex={!keepFocus && item.value === tabStopValue ? 0 : -1}
              {...dataAttributes(item.dataset)}
              data-value={item.value}
              onPointerEnter={titleWhenCut}
              className={clsx(
                styles.item,
                isActive && styles.itemActive,
                isDisabled && styles.itemDisabled,
              )}
              onClick={(event) => handleClick(event, item)}
              onMouseDown={keepFocus ? (event) => event.preventDefault() : undefined}
            >
              {isActive && <span className={styles.face} data-tab-indicator="" aria-hidden="true" />}
              {renderItem ? (
                renderItem(item, isActive, index)
              ) : (
                <>
                  {item.media ? (
                    <span className={styles.itemMedia} aria-hidden="true">
                      {item.media}
                    </span>
                  ) : null}
                  {item.icon ? (
                    <span className={styles.itemIcon} aria-hidden="true">
                      {(typeof item.icon === 'string' || isIconDefinition(item.icon)) ? (
                        <IconBase
                          icon={item.icon as IconSource}
                          size={ITEM_ICON_SIZE}
                          strokeWidth={ITEM_ICON_STROKE}
                        />
                      ) : (
                        item.icon
                      )}
                    </span>
                  ) : null}
                  {item.dot ? (
                    <span className={clsx(styles.itemDot, dotToneClass(item.dot))} aria-hidden="true" />
                  ) : null}
                  {item.label ? (
                    <span className={styles.itemLabel}>
                      {item.label}
                      {item.reveal ? (
                        <span className={styles.itemReveal} aria-hidden={item['aria-label'] ? true : undefined}>
                          <span>{item.reveal}</span>
                        </span>
                      ) : null}
                    </span>
                  ) : null}
                  {item.note ? <span className={styles.itemNote}>{item.note}</span> : null}
                  {item.tag ? <Badge className={styles.itemTag} size="2xs" appearance="soft" intent="neutral" pill label={item.tag} /> : null}
                  {item.count != null ? ' ' : null}
                  {item.count != null ? (
                    <span className={styles.itemCount}>
                      {rollCount && (typeof item.count === 'number' || typeof item.count === 'string') ? (
                        <RollText look="digits" value={item.count} className={rollingCountClass} />
                      ) : (
                        item.count
                      )}
                    </span>
                  ) : null}
                </>
              )}
            </button>
          );
          return item.tip ? (
            <TooltipTrigger
              key={item.value}
              content={
                <>
                  {item.tip.label}
                  {item.tip.keys?.map((k) => <KbdKey key={k} size="2xs" surface="ink" label={k} className={styles.tipKey} />)}
                </>
              }
              openDelay={350}
              side="top"
              align="center"
              size="xs"
              wrapperClassName={styles.tipWrap}
            >
              {button}
            </TooltipTrigger>
          ) : (
            button
          );
        })}
      </div>
    );

    if (!label && !hint) {
      return track;
    }

    return (
      <div className={styles.field}>
        <div className={styles.header}>
          {label ? (
            <div className={styles.titleRow}>
              <span id={labelId} className={styles.title}>
                {label}
              </span>
              {required ? (
                <span className={styles.required} aria-hidden="true">
                  *
                </span>
              ) : null}
              {optional ? <span className={styles.optional}>(Optional)</span> : null}
              <IconBase
                icon={iconInfoCircle}
                size={16}
                color="var(--orvain-color-content-disabled)" /* Neutrals/Content/Faint */
                className={styles.infoIcon}
              />
            </div>
          ) : null}
          {hint ? (
            <p id={hintId} className={styles.hint}>
              {hint}
            </p>
          ) : null}
        </div>
        {track}
      </div>
    );
  },
);

SegmentedControl.displayName = 'SegmentedControl';
