import { forwardRef, type HTMLAttributes, type ReactNode } from 'react';
import { clsx } from 'clsx';
import type { IconSource } from '@orvain/icons';
import { IconBase } from '../Icon/IconBase';
import styles from '@orvain/styles/components/SelectOption/SelectOption.module.css';

/** Figma "Dropdown Items [1.0]" checkmark glyph — reused from Combobox/DropdownMenuItem. */
const CheckGlyph = ({ className }: { className?: string | undefined }) => (
  <svg className={className} viewBox="0 0 12 12" fill="none" aria-hidden="true" focusable="false">
    <path
      d="M2 6.4 L4.7 9.1 L10 3.4"
      stroke="currentColor"
      strokeWidth={1.6}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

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
                {badge != null && <span className={styles.badge}>{badge}</span>}
              </span>
              {description != null && (
                <span className={styles.description}>{description}</span>
              )}
            </span>
            {multiple ? (
              <span
                className={clsx(styles.checkbox, selected && styles.checkboxChecked)}
                aria-hidden="true"
              >
                <span className={styles.checkboxBox} />
                {selected && <CheckGlyph className={styles.checkboxIcon} />}
              </span>
            ) : (
              selected && (
                <span className={styles.check} aria-hidden="true">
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
