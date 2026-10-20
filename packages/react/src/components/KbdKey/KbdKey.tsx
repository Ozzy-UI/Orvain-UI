import { forwardRef, type ButtonHTMLAttributes, type HTMLAttributes, type ReactNode, type Ref } from 'react';
import { clsx } from 'clsx';
import type { IconProps } from '../Icon';
import { IconBase } from '../Icon/IconBase';
import { iconKbdChevronDown, iconKbdChevronLeft, iconKbdChevronRight, iconKbdChevronUp, type IconDefinition } from '@orvain/icons';
import styles from '@orvain/styles/components/KbdKey/KbdKey.module.css';

export type KbdKeyArrow = 'left' | 'right' | 'up' | 'down';

export interface KbdKeyProps extends Omit<HTMLAttributes<HTMLElement>, 'children'> {
  /** Key text, e.g. "⌘", "⌘R". Overridden by children. Pass "" for an icon-only arrow cap. */
  label?: string;
  children?: ReactNode;
  /** Directional arrow glyph rendered before the label. Omit for a label-only cap. */
  arrow?: KbdKeyArrow;
  /** Skeuomorphic depth shadow — Figma Shadow=Yes. */
  shadow?: boolean;
  className?: string;
  /** Overrides forwarded to the inner `<Icon>`. Defaults to Figma's 16px / 1px
   *  chevron — a larger size breaks the 32px cap.
   *  @example <KbdKey iconProps={{ strokeWidth: 1.5 }} /> */
  iconProps?: Partial<IconProps>;
  /** Renders the cap inside a `<button>` for a clickable shortcut hint (the
   *  website's ‹ › Navigate pair). `aria-label` then names the button, and
   *  `className` / event handlers go to it. */
  interactive?: boolean;
}

// Figma "Icons/arrow-*" — the 16-grid key-cap chevrons (not the 24-grid
// `chevron-*` set, which renders ~40% larger at 16px).
const arrowIconName: Record<KbdKeyArrow, IconDefinition> = {
  left: iconKbdChevronLeft,
  right: iconKbdChevronRight,
  up: iconKbdChevronUp,
  down: iconKbdChevronDown,
};

export const KbdKey = forwardRef<HTMLElement, KbdKeyProps>(
  (
    { label, children, arrow, shadow = false, 'aria-label': ariaLabel, className, iconProps, interactive = false, ...rest },
    ref,
  ) => {
    const content = children ?? (label === '' ? null : label);
    const hasLabel = content != null;
    const iconOnly = arrow != null && !hasLabel;
    const capClass = clsx(styles.root, shadow && styles.shadow, iconOnly && styles.iconOnly);
    const glyph = arrow != null && (
      <IconBase icon={arrowIconName[arrow]} size={16} strokeWidth={1} className={styles.icon} aria-hidden {...iconProps} />
    );

    if (interactive) {
      return (
        <button
          ref={ref as Ref<HTMLButtonElement>}
          type="button"
          className={clsx(styles.button, className)}
          aria-label={ariaLabel}
          {...(rest as ButtonHTMLAttributes<HTMLButtonElement>)}
        >
          <kbd className={capClass}>
            {glyph}
            {hasLabel && <span className={styles.label}>{content}</span>}
          </kbd>
        </button>
      );
    }

    return (
      <kbd ref={ref} className={clsx(capClass, className)} {...rest}>
        {glyph}
        {hasLabel && (
          <span className={styles.label} aria-hidden={ariaLabel ? true : undefined}>
            {content}
          </span>
        )}
        {ariaLabel && <span className={styles.srOnly}>{ariaLabel}</span>}
      </kbd>
    );
  },
);

KbdKey.displayName = 'KbdKey';
