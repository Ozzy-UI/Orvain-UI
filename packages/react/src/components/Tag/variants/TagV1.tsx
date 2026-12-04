import { titleWhenCut } from '@orvain/utils';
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
import { iconCloseSmall, iconTagSmile } from '@orvain/icons';
import styles from '@orvain/styles/components/Tag/variants/TagV1.module.css';
import { enCommon, enGeneralShared } from '@orvain/utils';
import { useMessages } from '../../../internal/useMessages';

export type TagV1Appearance = 'stroke' | 'gray';
export type TagV1State = 'default' | 'hover' | 'selected' | 'disabled';
export type TagV1LeadingType = 'icon' | 'avatar' | 'country' | 'logo';

export interface TagV1Props
  extends Omit<HTMLAttributes<HTMLElement>, 'children'> {
  /** Figma "Appearance" axis — stroke (white bg + subtle border) or gray (translucent fill). */
  appearance?: TagV1Appearance;
  /** Figma "State" axis — `default` allows live :hover. */
  state?: TagV1State;
  /** Figma "Pill" axis — full-radius pill when true. */
  pill?: boolean;
  /** Figma "Type" axis. Omit for Basic (no leading slot). */
  leadingType?: TagV1LeadingType;
  /** Custom leading element. Defaults to a smiley glyph when `leadingType="icon"`. */
  leading?: ReactNode;
  /** Tag label. */
  children?: ReactNode;
  /** Optional muted sub-label suffix (e.g. "(4)"). */
  subLabel?: ReactNode;
  /** Figma "Dismiss Icon" axis — renders the trailing × button. */
  dismissible?: boolean;
  onDismiss?: (event: MouseEvent<HTMLButtonElement>) => void;
  /** Accessible name for the × button. Defaults to "Remove {label}" when the label is plain text. */
  dismissAriaLabel?: string;
  /**
   * Makes the tag a toggle (filter chip): rendered as a `<button aria-pressed>`
   * (or, when `dismissible`, a toggle button + × button side by side).
   * Drives the Selected look — `state` still controls hover/disabled.
   * Omit for a static tag.
   */
  selected?: boolean;
  /** Called with the next value when a selectable tag is toggled. */
  onSelectedChange?: (selected: boolean) => void;
  /** Overrides forwarded to the inner `<Icon>`.
   *  @example <TagV1 iconProps={{ size: 32, strokeWidth: 2 }} /> */
  iconProps?: Partial<IconProps>;
}

const STATE_CLASS: Record<TagV1State, string | undefined> = {
  default:  undefined,
  hover:    styles.stateHover,
  selected: styles.stateSelected,
  disabled: styles.stateDisabled,
};

const APPEARANCE_CLASS: Record<TagV1Appearance, string> = {
  stroke: styles.appearanceStroke!,
  gray:   styles.appearanceGray!,
};

const LEADING_SLOT_CLASS: Record<TagV1LeadingType, string> = {
  icon:    styles.leadingIcon!,
  avatar:  styles.leadingAvatar!,
  country: styles.leadingCountry!,
  logo:    styles.leadingLogo!,
};

/* Round leadings (avatar, country flag) start 4px from the edge. */
const LEADING_TYPE_CLASS: Record<TagV1LeadingType, string | undefined> = {
  icon:    undefined,
  avatar:  styles.leadingTypeAvatar,
  country: styles.leadingTypeAvatar,
  logo:    undefined,
};

function DismissGlyph() {
  // The library's small cross in the 12px box: 4.5px arms, 0.8px stroke.
  return <IconBase className={styles.dismissIcon} icon={iconCloseSmall} size={12} strokeWidth={1.6} />;
}

export const TagV1 = forwardRef<HTMLElement, TagV1Props>(
  (
    {
      appearance = 'stroke',
      state = 'default',
      pill = false,
      leadingType,
      leading,
      subLabel,
      dismissible = false,
      onDismiss,
      dismissAriaLabel,
      selected,
      onSelectedChange,
      children,
      className,
      iconProps,
      ...rest
    },
    ref,
  ) => {
    const t = useMessages(enCommon, enGeneralShared);
    const isDisabled = state === 'disabled';
    const isSelectable = selected !== undefined;
    // A selectable tag's Selected look follows `selected`; disabled always wins.
    const visualState: TagV1State =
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
      if (isDisabled) return;
      cancelRemoval.current = removeClosest(event.currentTarget, styles.root, () => onDismiss?.(event));
    };

    const toggle = () => {
      if (isDisabled) return;
      onSelectedChange?.(!selected);
    };

    const leadingNode =
      leadingType === undefined
        ? null
        : (leading ?? (leadingType === 'icon'
            ? <IconBase icon={iconTagSmile} size={14} strokeWidth={1} {...iconProps} />
            : null));

    const leadingEl = leadingNode !== null && (
      <span
        className={clsx(styles.leading, leadingType && LEADING_SLOT_CLASS[leadingType])}
        aria-hidden="true"
      >
        {leadingNode}
      </span>
    );

    const labelEl = children !== undefined && children !== null && children !== '' && (
      <span className={styles.label} onPointerEnter={titleWhenCut}>{children}</span>
    );

    const subLabelEl = subLabel !== undefined && subLabel !== null && subLabel !== '' && (
      <span className={styles.subLabel}>{subLabel}</span>
    );

    const dismissEl = dismissible && (
      <button
        type="button"
        className={styles.dismiss}
        onClick={handleDismiss}
        disabled={isDisabled}
        aria-label={dismissAriaLabel ?? (labelText ? t('common.removeItem', { label: labelText }) : t('general.shared.removeTag'))}
      >
        <DismissGlyph />
      </button>
    );

    const rootClassName = clsx(
      styles.root,
      APPEARANCE_CLASS[appearance],
      STATE_CLASS[visualState],
      pill && styles.pill,
      leadingType && LEADING_TYPE_CLASS[leadingType],
      isSelectable && (dismissible ? styles.hasToggle : styles.selectable),
      className,
    );

    const dataAttrs = {
      'data-appearance': appearance,
      'data-state': visualState,
      'data-pill': pill || undefined,
      'data-leading-type': leadingType ?? undefined,
    };

    // Selectable, no ×: the whole tag is the toggle button.
    if (isSelectable && !dismissible) {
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
          {leadingEl}
          <span className={styles.text}>
            {labelEl}
            {subLabelEl}
          </span>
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
            {leadingEl}
            <span className={styles.text}>
              {labelEl}
              {subLabelEl}
            </span>
          </button>
          {dismissEl}
        </span>
      );
    }

    return (
      <span
        ref={ref as Ref<HTMLSpanElement>}
        className={rootClassName}
        {...dataAttrs}
        aria-disabled={isDisabled || undefined}
        {...rest}
      >
        {leadingEl}

        <span className={styles.text}>
          {labelEl}
          {subLabelEl}
          {dismissEl}
        </span>
      </span>
    );
  },
);

TagV1.displayName = 'TagV1';
