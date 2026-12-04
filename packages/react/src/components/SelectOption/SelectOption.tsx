import { forwardRef, type HTMLAttributes, type ReactNode } from 'react';
import { clsx } from 'clsx';
import { iconCheckStraight, type IconSource } from '@orvain/icons';
import { Badge } from '../Badge';
import { IconBase } from '../Icon/IconBase';
import styles from '@orvain/styles/components/SelectOption/SelectOption.module.css';

/** The one in-row tick: Icon check. */
const CheckGlyph = ({ className }: { className?: string | undefined }) => (
  <IconBase icon={iconCheckStraight} size={16} strokeWidth={2} {...(className ? { className } : {})} />
);

export type SelectOptionTone = 'brand' | 'neutral';
export type SelectOptionHighlight = 'own' | 'shared';

export interface SelectOptionProps
  extends Omit<HTMLAttributes<HTMLLIElement>, 'onSelect'> {
  /** Stable value used for selection matching + keyboard navigation. */
  value: string;
  /** Visible label. Falls back to `value` when omitted. */
  label?: ReactNode;
  /** Disables the option — skipped during keyboard navigation, unclickable. */
  disabled?: boolean;
  /** Leading glyph (Icon name). Also shown in the trigger once selected (single-select). */
  icon?: IconSource;
  /** Inline grey secondary text after the label (Figma "subLabel", e.g. "(Sublabel)").
   *  Also shown in the trigger once selected (single-select). */
  subLabel?: string;
  /** Secondary line under the label (Figma "Dropdown Items [1.0] / Description"). */
  description?: ReactNode;
  /** Trailing badge chip (Figma "Dropdown Items [1.0]" rightBadge). */
  badge?: ReactNode;
  /** Overrides the default label/description layout with custom content. */
  children?: ReactNode;
  /** Injected by `<DropdownField>` — whether this option is the committed selection. */
  selected?: boolean;
  /** Injected by `<DropdownField>` — whether this option is the keyboard-active row. */
  active?: boolean;
  /** Injected by `<DropdownField>` — renders a checkbox instead of a trailing checkmark. */
  multiple?: boolean;
  /** Highlight and tick: `neutral` (default, the shared menu look: surface-softer fill, dark tick) or `brand` (opt-in brand tint token, brand label and tick). */
  tone?: SelectOptionTone;
  /** `shared` leaves the row unpainted, for a list that slides one highlight behind its rows. */
  highlight?: SelectOptionHighlight;
  /** Content before the tick (a count, a range). The tick then keeps its place on every row. */
  trailing?: ReactNode;
}

/**
 * SelectOption — Figma "Dropdown Items [1.0]" row, scoped to the axes `<DropdownField>`
 * actually drives (leading icon, label + sub-label, description, badge,
 * selected/active/disabled).
 * Renders standalone with sensible defaults so it previews correctly in
 * Storybook; `<DropdownField>` clones it with runtime selection/navigation state.
 */
export const SelectOption = forwardRef<HTMLLIElement, SelectOptionProps>(
  (
    {
      value,
      label,
      disabled = false,
      icon,
      subLabel,
      description,
      badge,
      children,
      selected = false,
      active = false,
      multiple = false,
      tone = 'neutral',
      highlight = 'own',
      trailing,
      className,
      ...rest
    },
    ref,
  ) => {
    return (
      <li
        ref={ref}
        role="option"
        // Focus normally stays on the combobox (aria-activedescendant); the row
        // is focusable only so assistive tech that moves focus onto it can
        // activate it.
        tabIndex={-1}
        aria-selected={selected}
        aria-disabled={disabled || undefined}
        data-value={value}
        className={clsx(
          styles.root,
          active && !disabled && styles.active,
          selected && !disabled && styles.selected,
          tone === 'brand' && styles.brand,
          highlight === 'shared' && styles.sharedHighlight,
          disabled && styles.disabled,
          className,
        )}
        {...rest}
      >
        {children ?? (
          <>
            {icon && (
              <span className={styles.icon} aria-hidden="true">
                <IconBase icon={icon} size={20} />
              </span>
            )}
            <span className={styles.content}>
              <span className={styles.titleRow}>
                <span className={styles.label}>{label ?? value}</span>
                {subLabel != null && <span className={styles.subLabel}>{subLabel}</span>}
                {badge != null && <Badge intent={disabled ? 'disabled' : 'brand'} appearance="lighter" size="xs" pill label={badge} />}
              </span>
              {description != null && (
                <span className={styles.description}>{description}</span>
              )}
            </span>
            {trailing != null && <span className={styles.trailing}>{trailing}</span>}
            {multiple ? (
              <span
                className={clsx(styles.checkbox, selected && styles.checkboxChecked)}
                aria-hidden="true"
              >
                <CheckGlyph className={styles.checkboxIcon} />
              </span>
            ) : (
              (selected || trailing != null) && (
                <span className={clsx(styles.check, !selected && styles.checkHidden)} aria-hidden="true">
                  <CheckGlyph />
                </span>
              )
            )}
          </>
        )}
      </li>
    );
  },
);

SelectOption.displayName = 'SelectOption';
