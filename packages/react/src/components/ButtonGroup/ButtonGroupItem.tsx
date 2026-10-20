import { forwardRef, useContext, type ButtonHTMLAttributes, type ReactNode, type Ref } from 'react';
import { clsx } from 'clsx';
import styles from '@orvain/styles/components/ButtonGroup/ButtonGroup.module.css';
import { ButtonGroupAppearanceContext, ButtonGroupDisabledContext } from './ButtonGroup';

/**
 * Figma "Type" axis of Button Group Items v2 (5166:1089), plus the group's end actions.
 * - `default` — Label / Icon + Label / Icon Only (picked by the icon props).
 * - `number` — "Numbers": a page-number cell, at least 36px wide.
 * - `contentLabel` — "Content Label": static text (not a button), e.g. "Page".
 * - `collapsed` — "Collapsed": static "..." gap marker (not a button).
 * - `secondaryAction` / `primaryAction` — the v2 group's "Previous" (light) and
 *   "Next" (dark) Flat / Skeuomorphic buttons; place them in `start` / `end`.
 */
export type ButtonGroupItemKind =
  | 'default'
  | 'number'
  | 'contentLabel'
  | 'collapsed'
  | 'secondaryAction'
  | 'primaryAction';

export interface ButtonGroupItemProps
  extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children'> {
  /** Figma "Active" state — persistent selection, exposed as `aria-pressed`.
   *  Leave `undefined` for a plain (non-toggle) action button. */
  selected?: boolean;
  /** Icon rendered before the label (decorative). */
  leftIcon?: ReactNode;
  /** Icon rendered after the label (decorative). */
  rightIcon?: ReactNode;
  /** Icon-only item — replaces the label. `aria-label` is REQUIRED. */
  icon?: ReactNode;
  /** Figma "Type". Defaults to `default`. `contentLabel` and `collapsed` render a
   *  non-interactive `<span>`. Styled in `variant="v2"` groups. */
  kind?: ButtonGroupItemKind;
  /** `v2` only — Figma "Neutral Grey/Dark". Defaults to the group's `neutral`. */
  neutral?: boolean;
  /** `v2` only — Figma "Fancy". Defaults to the group's `fancy`. */
  fancy?: boolean;
  children?: ReactNode;
}

export const ButtonGroupItem = forwardRef<HTMLButtonElement, ButtonGroupItemProps>(
  (
    {
      selected,
      leftIcon,
      rightIcon,
      icon,
      kind = 'default',
      neutral: neutralProp,
      fancy: fancyProp,
      className,
      children,
      type = 'button',
      disabled: disabledProp,
      ...rest
    },
    ref,
  ) => {
    const groupDisabled = useContext(ButtonGroupDisabledContext);
    const appearance = useContext(ButtonGroupAppearanceContext);
    const disabled = disabledProp || groupDisabled;
    const isV2 = appearance.variant === 'v2';
    const neutral = isV2 && (neutralProp ?? appearance.neutral);
    const fancy = isV2 && (fancyProp ?? appearance.fancy);
    const iconOnly = icon != null;
    const hasLeft = !iconOnly && leftIcon != null;
    const hasRight = !iconOnly && rightIcon != null;
    const isStatic = kind === 'contentLabel' || kind === 'collapsed';

    const classes = clsx(
      isV2 ? styles.v2Item : styles.item,
      disabled && styles.itemDisabled,
      iconOnly && styles.iconOnly,
      hasLeft && styles.hasLeftIcon,
      hasRight && styles.hasRightIcon,
      kind === 'number' && styles.kindNumber,
      kind === 'contentLabel' && styles.kindContentLabel,
      kind === 'collapsed' && styles.kindCollapsed,
      kind === 'secondaryAction' && styles.kindSecondaryAction,
      kind === 'primaryAction' && styles.kindPrimaryAction,
      neutral && styles.neutral,
      fancy && styles.fancy,
      className,
    );

    if (isStatic) {
      // Figma "Content Label" / "Collapsed" have no interactive states — plain text.
      // A disabled one still says so, like the buttons around it.
      const { id, title, style, 'aria-label': ariaLabel } = rest;
      return (
        <span
          ref={ref as unknown as Ref<HTMLSpanElement>}
          id={id}
          title={title}
          style={style}
          aria-label={ariaLabel}
          aria-disabled={disabled || undefined}
          className={classes}
        >
          <span className={styles.itemLabel}>{children ?? (kind === 'collapsed' ? '...' : null)}</span>
        </span>
      );
    }

    return (
      <button
        ref={ref}
        type={type}
        disabled={disabled}
        aria-pressed={selected}
        className={classes}
        {...rest}
      >
        {appearance.slide && selected && (
          <span className={styles.selectedFace} data-tab-indicator="" aria-hidden="true" />
        )}
        {iconOnly ? (
          <span className={styles.icon} aria-hidden="true">
            {icon}
          </span>
        ) : (
          <>
            {hasLeft && (
              <span className={styles.icon} aria-hidden="true">
                {leftIcon}
              </span>
            )}
            <span className={styles.itemLabel}>{children}</span>
            {hasRight && (
              <span className={styles.icon} aria-hidden="true">
                {rightIcon}
              </span>
            )}
          </>
        )}
      </button>
    );
  },
);

ButtonGroupItem.displayName = 'ButtonGroupItem';
