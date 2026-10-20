import {
  forwardRef,
  useEffect,
  useRef,
  type HTMLAttributes,
  type MouseEvent,
  type ReactNode,
  type Ref,
} from 'react';
import { clsx } from 'clsx';
import { removeClosest } from '../../../internal/removeAnimation';
import type { IconProps } from '../../Icon';
import { IconBase } from '../../Icon/IconBase';
import { iconTagStar } from '@orvain/icons';
import styles from '@orvain/styles/components/Tag/variants/TagV2.module.css';

export type TagV2State =
  | 'default'
  | 'hover'
  | 'focused'
  | 'selected'
  | 'readOnly'
  | 'disabled';

export interface TagV2Props
  extends Omit<HTMLAttributes<HTMLElement>, 'children'> {
  /** Figma "State" axis — `default` allows live :hover. */
  state?: TagV2State;
  /** Figma "Pill" axis — full-radius pill when true. */
  pill?: boolean;
  /** Figma "Only Icon?" axis — 32×32 square with no label / sub-label / dismiss. */
  onlyIcon?: boolean;
  /** Tag label. Ignored when `onlyIcon` is true. */
  children?: ReactNode;
  /** Muted sub-label suffix (e.g. "(4)"). Ignored when `onlyIcon` is true. */
  subLabel?: ReactNode;
  /** Custom leading glyph inside the icon-square. Falls back to an outline smiley. */
  leading?: ReactNode;
  /** Figma "× close" — renders the trailing × button (ignored when `onlyIcon` is true). */
  dismissible?: boolean;
  onDismiss?: (event: MouseEvent<HTMLButtonElement>) => void;
  /** Accessible name for the × button. Defaults to "Remove {label}" when the label is plain text. */
  dismissAriaLabel?: string;
  /**
   * Makes the tag a toggle (filter chip): rendered as a `<button aria-pressed>`
   * (or, when `dismissible`, a toggle button + × button side by side).
   * Drives the Active/Selected look — `state` still controls hover/disabled.
   * Ignored when `state="readOnly"`. Omit for a static tag.
   */
  selected?: boolean;
  /** Called with the next value when a selectable tag is toggled. */
  onSelectedChange?: (selected: boolean) => void;
  /** Renders the tag as a plain `<button>` for a one-shot action (e.g. "Add
   *  reaction"), handled with `onClick`. Ignored on a selectable tag. */
  action?: boolean;
  /** Overrides forwarded to the inner `<Icon>`.
   *  @example <TagV2 iconProps={{ size: 32, strokeWidth: 2 }} /> */
  iconProps?: Partial<IconProps>;
}

const STATE_CLASS: Record<TagV2State, string> = {
  default:  styles.stateDefault!,
  hover:    styles.stateHover!,
  focused:  styles.stateFocused!,
  selected: styles.stateSelected!,
  readOnly: styles.stateReadOnly!,
  disabled: styles.stateDisabled!,
};

function DismissGlyph() {
  // Figma Tag [2.0] × — 14px box, 5.25px cross, 1px stroke.
  return (
    <svg
      className={styles.dismissIcon}
      viewBox="0 0 14 14"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      focusable="false"
    >
      <path
        d="M4.375 4.375 L9.625 9.625 M9.625 4.375 L4.375 9.625"
        stroke="currentColor"
        strokeWidth={1}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export const TagV2 = forwardRef<HTMLElement, TagV2Props>(
  (
    {
      state = 'default',
      pill = false,
      onlyIcon = false,
      children,
      subLabel,
      leading,
      dismissible = false,
      onDismiss,
      dismissAriaLabel,
      selected,
      onSelectedChange,
      action = false,
      className,
      iconProps,
      ...rest
    },
    ref,
  ) => {
    const isDisabled = state === 'disabled';
    const isInactive = isDisabled || state === 'readOnly';
    // Read-only tags are static — never a toggle.
    const isSelectable = selected !== undefined && state !== 'readOnly';
    const showDismiss = dismissible && !onlyIcon;
    const isAction = action && !isSelectable && !showDismiss;
    // A selectable tag's Selected look follows `selected`; disabled always wins.
    const visualState: TagV2State =
      !isSelectable || isDisabled
        ? state
        : selected
          ? 'selected'
          : state === 'selected' ? 'default' : state;

    const labelText =
      typeof children === 'string' || typeof children === 'number'
        ? String(children)
        : undefined;

    // The tag shrinks, fades and closes its gap before `onDismiss` runs.
    const cancelRemoval = useRef<(() => void) | undefined>(undefined);
    useEffect(() => () => cancelRemoval.current?.(), []);
    const handleDismiss = (event: MouseEvent<HTMLButtonElement>) => {
      event.stopPropagation();
      if (isInactive) return;
      cancelRemoval.current = removeClosest(event.currentTarget, styles.root, () => onDismiss?.(event));
    };

    const toggle = () => {
      if (isDisabled) return;
      onSelectedChange?.(!selected);
    };

    const leadingNode =
      leading ?? <IconBase icon={iconTagStar} size={16} strokeWidth={1} {...iconProps} />;

    const iconSquareEl = (
      <span className={styles.iconSquare} aria-hidden="true">
        {leadingNode}
      </span>
    );

    const labelEl = children !== undefined && children !== null && children !== '' && (
      <span className={styles.label} title={labelText}>{children}</span>
    );

    const subLabelEl = subLabel !== undefined && subLabel !== null && subLabel !== '' && (
      <span className={styles.subLabel}>{subLabel}</span>
    );

    const dismissEl = showDismiss && (
      <button
        type="button"
        className={styles.dismiss}
        onClick={handleDismiss}
        disabled={isInactive}
        aria-label={dismissAriaLabel ?? `Remove ${labelText ?? 'tag'}`}
      >
        <DismissGlyph />
      </button>
    );

    const rootClassName = clsx(
      styles.root,
      STATE_CLASS[visualState],
      pill && styles.pill,
      onlyIcon && styles.onlyIcon,
      (isSelectable || isAction) && (showDismiss ? styles.hasToggle : styles.selectable),
      className,
    );

    const dataAttrs = {
      'data-state': visualState,
      'data-pill': pill || undefined,
      'data-only-icon': onlyIcon || undefined,
    };

    // Selectable, no ×: the whole tag is the toggle button (icon-only takes
    // its name from `aria-label`).
    if (isSelectable && !showDismiss) {
      return (
        <button
          ref={ref as Ref<HTMLButtonElement>}
          type="button"
          className={rootClassName}
          {...dataAttrs}
          aria-pressed={selected}
          disabled={isDisabled}
          {...rest}
          onClick={(event) => {
            rest.onClick?.(event);
            toggle();
          }}
        >
          {iconSquareEl}
          {!onlyIcon && (
            <span className={styles.text}>
              {labelEl}
              {subLabelEl}
            </span>
          )}
        </button>
      );
    }

    // Action: the whole tag is a plain button (icon-only takes its name from `aria-label`).
    if (isAction) {
      return (
        <button
          ref={ref as Ref<HTMLButtonElement>}
          type="button"
          className={rootClassName}
          {...dataAttrs}
          disabled={isInactive}
          {...rest}
        >
          {iconSquareEl}
          {!onlyIcon && (
            <span className={styles.text}>
              {labelEl}
              {subLabelEl}
            </span>
          )}
        </button>
      );
    }

    // Selectable + ×: two sibling buttons (never a button inside a button).
    if (isSelectable) {
      return (
        <span
          ref={ref as Ref<HTMLSpanElement>}
          className={rootClassName}
          {...dataAttrs}
          aria-disabled={isDisabled || undefined}
          {...rest}
        >
          <button
            type="button"
            className={styles.toggle}
            aria-pressed={selected}
            disabled={isDisabled}
            onClick={toggle}
          >
            {iconSquareEl}
            <span className={styles.text}>
              {labelEl}
              {subLabelEl}
            </span>
          </button>
          {dismissEl}
        </span>
      );
    }

    // Static tag. Icon-only needs role="img" for its aria-label to be
    // announced (a role-less span can't be named). Read-only is not
    // disabled, so it gets no aria-disabled.
    const namedIcon = onlyIcon && rest['aria-label'] !== undefined;
    return (
      <span
        ref={ref as Ref<HTMLSpanElement>}
        className={rootClassName}
        {...dataAttrs}
        role={namedIcon ? 'img' : undefined}
        aria-disabled={isDisabled || undefined}
        {...rest}
      >
        {iconSquareEl}

        {!onlyIcon && (
          <span className={styles.text}>
            {labelEl}
            {subLabelEl}
            {dismissEl}
          </span>
        )}
      </span>
    );
  },
);

TagV2.displayName = 'TagV2';
