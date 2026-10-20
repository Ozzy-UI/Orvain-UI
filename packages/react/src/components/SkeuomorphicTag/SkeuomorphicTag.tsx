import {
  forwardRef,
  useEffect,
  useRef,
  type HTMLAttributes,
  type MouseEvent,
  type ReactNode,
} from 'react';
import { clsx } from 'clsx';
import { removeClosest } from '../../internal/removeAnimation';
import { useControllableState } from '../../internal/useControllableState';
import styles from '@orvain/styles/components/SkeuomorphicTag/SkeuomorphicTag.module.css';

/** Figma "🖱️ State" axis. `default` allows live :hover / :focus-visible to fire. */
export type SkeuomorphicTagState =
  | 'default'
  | 'hover'
  | 'focused'
  | 'activeGrey'
  | 'activeBrand'
  | 'disabled';

export interface SkeuomorphicTagProps
  extends Omit<HTMLAttributes<HTMLSpanElement>, 'children'> {
  /** Pinned visual state. Defaults to `default`. */
  state?: SkeuomorphicTagState;
  /** Figma "💊 Pill" axis — full-radius pill when true. */
  pill?: boolean;
  /** Show the leading user-circle glyph (or the `swapIcon` override). Default true. */
  showLeftIcon?: boolean;
  /** Show the trailing × glyph (or the `swapCancelIcon` override). Default true. */
  showCancelIcon?: boolean;
  /** Replace the default user-circle leading icon. */
  swapIcon?: ReactNode;
  /** Replace the default × trailing icon. */
  swapCancelIcon?: ReactNode;
  /** Tag label content. */
  children?: ReactNode;
  /**
   * Dismiss handler. When set, the trailing × becomes a `<button>` with
   * keyboard activation; otherwise it renders as a decorative span.
   */
  onDismiss?: (event: MouseEvent<HTMLButtonElement>) => void;
  /**
   * Accessible name for the × button. Defaults to `"Remove <label>"` when
   * the label is plain text, otherwise `"Remove"` — pass it for rich labels.
   */
  dismissAriaLabel?: string;
  /**
   * Controlled selected state. Providing this (or `onSelectedChange`) makes
   * the tag body a toggle button: the icon + label render inside a
   * `<button aria-pressed>` that responds to click, Enter and Space. The ×
   * stays a separate sibling button.
   */
  selected?: boolean;
  /** Initial selected state for uncontrolled use. Ignored when `selected` is set. */
  defaultSelected?: boolean;
  /** Called with the next selected state on toggle (click, Enter, Space). */
  onSelectedChange?: (selected: boolean) => void;
  /** Visual treatment while selected — Figma's Active - Grey or Active - Brand. Default `'grey'`. */
  selectedTone?: 'grey' | 'brand';
}

const STATE_CLASS: Record<SkeuomorphicTagState, string | undefined> = {
  default:     undefined,
  hover:       styles['state-hover'],
  focused:     styles['state-focused'],
  activeGrey:  styles['state-activeGrey'],
  activeBrand: styles['state-activeBrand'],
  disabled:    styles['state-disabled'],
};

/**
 * Figma Icons/user-circle — 16×16 outline, stroke 1px in `currentColor`
 * (recoloured per state via `--skt-icon`).
 */
function UserCircleGlyph() {
  return (
    <svg
      className={styles.glyph}
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth={1}
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      focusable="false"
    >
      <circle cx="8" cy="8" r="6.667" />
      <circle cx="8" cy="7.333" r="2.667" />
      <path
        d="M4.055 13.333C4.373 11.442 6.018 10 8 10s3.627 1.442 3.945 3.333"
        strokeLinecap="round"
      />
    </svg>
  );
}

/** Figma Icons/close in a 14×14 frame — arms 4.375→9.625 (5.25px), stroke 1px. */
function CloseGlyph() {
  return (
    <svg
      className={styles.glyph}
      viewBox="0 0 14 14"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      focusable="false"
    >
      <path
        d="M9.625 4.375 4.375 9.625M9.625 9.625 4.375 4.375"
        stroke="currentColor"
        strokeWidth={1}
        strokeLinecap="round"
      />
    </svg>
  );
}

export const SkeuomorphicTag = forwardRef<HTMLSpanElement, SkeuomorphicTagProps>(
  (
    {
      state = 'default',
      pill = false,
      showLeftIcon = true,
      showCancelIcon = true,
      swapIcon,
      swapCancelIcon,
      onDismiss,
      dismissAriaLabel,
      children,
      className,
      selected,
      defaultSelected,
      onSelectedChange,
      selectedTone = 'grey',
      ...rest
    },
    ref,
  ) => {
    const interactive = selected !== undefined || onSelectedChange !== undefined;
    const [isSelected, setSelected] = useControllableState({
      value: selected,
      defaultValue: defaultSelected ?? false,
      onChange: onSelectedChange,
      name: 'SkeuomorphicTag selected',
    });

    const visual: SkeuomorphicTagState =
      state === 'disabled'
        ? 'disabled'
        : interactive && isSelected
          ? selectedTone === 'brand'
            ? 'activeBrand'
            : 'activeGrey'
          : state;

    const isDisabled = visual === 'disabled';

    // The tag shrinks, fades and closes its gap before `onDismiss` runs.
    const cancelRemoval = useRef<(() => void) | undefined>(undefined);
    useEffect(() => () => cancelRemoval.current?.(), []);
    const handleDismiss = (event: MouseEvent<HTMLButtonElement>) => {
      event.stopPropagation();
      if (isDisabled) return;
      cancelRemoval.current = removeClosest(event.currentTarget, styles.root, () => onDismiss?.(event));
    };

    const handleToggle = () => setSelected(!isSelected);

    const dismissNode = swapCancelIcon ?? <CloseGlyph />;
    const leadingNode = swapIcon ?? <UserCircleGlyph />;
    // Specific name so a list of tags doesn't read as many identical "Remove".
    const dismissLabel =
      dismissAriaLabel ??
      (typeof children === 'string' || typeof children === 'number'
        ? `Remove ${children}`
        : 'Remove');

    const iconAndLabel = (
      <>
        {showLeftIcon && (
          <span className={styles.iconSlot} aria-hidden="true">
            {leadingNode}
          </span>
        )}
        <span className={styles.label}>{children}</span>
      </>
    );

    // The disabled tag keeps its dimmed colours (an inactive-state contrast
    // exception): the root is aria-disabled so the label reads as part of the
    // inactive tag, and the × / toggle buttons are disabled themselves.
    return (
      <span
        ref={ref}
        className={clsx(
          styles.root,
          pill && styles.pill,
          STATE_CLASS[visual],
          className,
        )}
        data-state={visual}
        data-pill={pill || undefined}
        data-tone={selectedTone === 'brand' ? 'brand' : undefined}
        aria-disabled={isDisabled ? true : undefined}
        {...rest}
      >
        <span className={styles.highlight} aria-hidden="true" />
        {interactive ? (
          <button
            type="button"
            className={styles.toggle}
            aria-pressed={isSelected}
            disabled={isDisabled}
            onClick={handleToggle}
          >
            {iconAndLabel}
          </button>
        ) : (
          iconAndLabel
        )}
        {showCancelIcon &&
          (onDismiss ? (
            <button
              type="button"
              className={styles.dismiss}
              onClick={handleDismiss}
              disabled={isDisabled}
              aria-label={dismissLabel}
            >
              {dismissNode}
            </button>
          ) : (
            <span className={styles.dismiss} aria-hidden="true">
              {dismissNode}
            </span>
          ))}
      </span>
    );
  },
);

SkeuomorphicTag.displayName = 'SkeuomorphicTag';
