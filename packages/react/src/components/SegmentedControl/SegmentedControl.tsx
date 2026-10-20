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
import styles from '@orvain/styles/components/SegmentedControl/SegmentedControl.module.css';

/** Figma "Scale" axis: Lg 52 · Md 48 · Sm 44 · Xs 40 · Xxs 32 (`2xs`). */
export type SegmentedControlSize = 'lg' | 'md' | 'sm' | 'xs' | '2xs';

export interface SegmentedControlItem {
  value: string;
  label?: string;
  /**
   * Icon rendered before the label (or alone, for icon-only items). A registry
   * icon name renders through `<Icon>` at the Figma glyph size/stroke (e.g.
   * `'home-rounded'`, Figma "Icons/home"); any other node renders as given.
   */
  icon?: IconSource | ReactNode;
  disabled?: boolean;
  /** Accessible name for icon-only items. */
  'aria-label'?: string;
  /** DOM id of the item's button, so a tab panel can name itself after its tab. */
  id?: string;
  /** With `tabs`: id of the panel this tab controls (`aria-controls`). */
  panelId?: string;
}

export interface SegmentedControlProps
  extends Omit<HTMLAttributes<HTMLDivElement>, 'children' | 'onChange'> {
  items: SegmentedControlItem[];
  /** Selected value (controlled). Pair with `onValueChange`. */
  value?: string;
  /** Initially selected value when uncontrolled. Defaults to the first item. */
  defaultValue?: string;
  /** Figma "Scale" axis. Defaults to `2xs` (32px). */
  size?: SegmentedControlSize;
  pill?: boolean;
  shadow?: boolean;
  disabled?: boolean;
  /**
   * Fills the width of its container (Figma "Segmented Control [1.0]": the track
   * spans the field, items share it equally). `false` hugs the content, as the
   * "Grouped Toggle Button/Tabs" looks do.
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
};

export const SegmentedControl = forwardRef<HTMLDivElement, SegmentedControlProps>(
  (props, ref) => {
    const {
      items,
      value,
      defaultValue,
      size = '2xs',
      pill = false,
      shadow = true,
      disabled = false,
      fullWidth = true,
      mobileColumns,
      tabs = false,
      'aria-label': ariaLabel,
      label,
      hint,
      required = false,
      optional = false,
      onValueChange,
      renderItem,
      className,
      id,
      ...rest
    } = props;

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
          return (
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
              aria-label={item['aria-label']}
              tabIndex={item.value === tabStopValue ? 0 : -1}
              data-value={item.value}
              title={typeof item.label === 'string' ? item.label : undefined}
              className={clsx(
                styles.item,
                isActive && styles.itemActive,
                isDisabled && styles.itemDisabled,
              )}
              onClick={(event) => handleClick(event, item)}
            >
              {isActive && <span className={styles.face} data-tab-indicator="" aria-hidden="true" />}
              {renderItem ? (
                renderItem(item, isActive, index)
              ) : (
                <>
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
                  {item.label ? <span className={styles.itemLabel}>{item.label}</span> : null}
                </>
              )}
            </button>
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
