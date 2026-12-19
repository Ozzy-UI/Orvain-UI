import {
  forwardRef,
  useEffect,
  useRef,
  type ButtonHTMLAttributes,
  type CSSProperties,
  type HTMLAttributes,
  type KeyboardEvent,
  type MouseEvent,
  type ReactNode,
  type Ref,
} from 'react';
import { clsx } from 'clsx';
import { removeClosest } from '../../../internal/removeAnimation';
import { IconBase } from '../../Icon/IconBase';
import { iconCheck, iconChevronDown, iconClose } from '@orvain/icons';
import styles from '@orvain/styles/components/Tag/variants/TagSoft.module.css';
import { enCommon, enGeneralShared, tagColours } from '@orvain/utils';
import { useMessages } from '../../../internal/useMessages';

/** Height of the pill: 24, 28 (default), 30 (a tighter step for chips that lead with a 20px tile) or 32. */
export type TagSoftSize = 'sm' | 'md' | '30' | 'lg';


/** Looks the pill can be held in for a story or a screenshot. Live hover,
 *  press and keyboard focus apply on their own in `default`. */
export type TagSoftState = 'default' | 'hover' | 'pressed' | 'focused';

/** Corner of the chip: `pill` (default) is fully round; `rounded` is a 10px radius, for a chip that sits
 *  beside rectangular surfaces (the file chips of a composer). */
export type TagSoftShape = 'pill' | 'rounded';

/** Colour of the chip: `neutral` (grey, default), `brand`, `success`, `warning`, `error` (a pale
 *  tint with its text colour) or `ink` (the inverse surface). A selected tag is brand-tinted
 *  whatever its tone. */
export type TagSoftTone = 'neutral' | 'brand' | 'success' | 'warning' | 'error' | 'ink';

/** What a selectable tag is: a `toggle` (`<button aria-pressed>`, default) or a choice in a
 *  group, `radio` (`role="radio"`, `aria-checked`) or `menuitemradio`. The group owns the arrow
 *  keys and the roving `tabIndex` (pass `tabIndex` to the tag). */
export type TagSoftSelectionMode = 'toggle' | 'radio' | 'menuitemradio';

export interface TagSoftProps extends Omit<HTMLAttributes<HTMLElement>, 'children'> {
  /** Tag label. */
  children?: ReactNode;
  /** Height of the pill: `sm` 24, `md` 28 (default), `30`, `lg` 32. */
  size?: TagSoftSize;
  /** Corner of the chip. Default `pill`. */
  shape?: TagSoftShape;
  /** Holds a look (hover, pressed, focused) without the pointer or keyboard. */
  state?: TagSoftState;
  /** Colour of the chip, see {@link TagSoftTone}. Default `neutral`. */
  tone?: TagSoftTone;
  /** A free colour for the chip, as a hex (`#7C4DDB`): the tag takes a tint of it and a text colour in
   *  the same hue that stays readable, in light and in dark. For a tag that shows a colour the person
   *  picked (a label colour). It replaces `tone`. */
  customColor?: string;
  /** What a `selected` tag is, see {@link TagSoftSelectionMode}. Default `toggle`. */
  selectionMode?: TagSoftSelectionMode;
  /** Fill of the tag while `selected`: `brand` tint (default), the `inverse` (ink) surface, or `neutral`: the
   *  tag stays the grey chip while on and turns into a hairline outline with muted text and a hollow dot
   *  while off (a row of category filters that are all on at first). */
  selectedTone?: 'brand' | 'inverse' | 'neutral';
  /** Makes the tag a toggle (filter chip): a `<button aria-pressed>` that turns brand-tinted
   *  while selected. Omit for a static tag. */
  selected?: boolean;
  /** Called with the next value when a selectable tag is toggled. */
  onSelectedChange?: (selected: boolean) => void;
  /** An "add" chip: a dashed hairline and no fill (use with `action`). */
  dashed?: boolean;
  /** A filter chip that sits on a tray: a hairline and no fill; while `selected` it is the page surface with an ink hairline (not the brand tint). */
  outlined?: boolean;
  /** A white chip that sits above its surface: the card fill, a hairline ring and a light shadow.
   *  For a tag that floats over a map or a photo, a chip inside running text or on a grey panel.
   *  A selected raised tag stays white: its label says the state. */
  raised?: boolean;
  /** A ring around the tag that marks it as the one picked out in a strip: armed for removal (Backspace
   *  pressed once in the field) or the current one. The focus ring look, held without focus, and the
   *  fill one step deeper. It is a look only: say the state in words too (a live message). */
  marked?: boolean;
  /** Plays the arrival once: the tag pops in (a short fade and a small spring) when it is added to a row.
   *  Off under reduced motion. */
  entering?: boolean;
  /** The owner plays the exit: while `true` the tag fades and shrinks in place and takes no clicks; the
   *  owner takes it out of the row after `--orvain-motion-duration-exit`. When this prop is passed
   *  (`true` or `false`) the × and the keys report at once, instead of the tag playing its own exit first.
   *  Off under reduced motion. */
  leaving?: boolean;
  /** Disables the tag (and its remove button). */
  disabled?: boolean;
  /** A tick in the leading slot while `selected`. It replaces the dot, icon or avatar. */
  showCheck?: boolean;
  /** Leading 6px dot in the label colour. */
  dot?: boolean;
  /** Colour of the `dot` when it is not the label colour (a status colour). Any CSS colour or colour token. */
  dotColor?: string;
  /** Leading colour swatch: a 12px dot filled with this colour (any CSS colour or colour token) inside a
   *  hairline ring, for a tag that names a colour or carries one the person picked. The chip stays its
   *  own tone (use `customColor` to tint the whole chip instead). */
  swatch?: string;
  /** Shape of the `swatch`: `round` (default) or a small `square`. */
  swatchShape?: 'round' | 'square';
  /** Leading icon, e.g. `<Icon name="sliders" />`. Sized to the pill. */
  leading?: ReactNode;
  /** Leading avatar: an `<img>`, an `<Avatar>` or two initials ("AR"). Sized to the pill. */
  avatar?: ReactNode;
  /** Trailing count in muted text. */
  count?: ReactNode;
  /** Trailing mark after the label and count, in the muted colour: a small arrow, an "opens" glyph. Decorative. */
  trailing?: ReactNode;
  /** Trailing chevron for a tag that opens a menu. Makes it a button; add `aria-haspopup`. */
  menu?: boolean;
  /** Renders the tag as a plain `<button>` for a one-shot action, handled with `onClick`.
   *  Ignored on a selectable tag. */
  action?: boolean;
  /** Trailing remove button (×). */
  dismissible?: boolean;
  /** Called when the tag is removed: by its × or, with `dismissKeys`, by Backspace or Delete (the key event). */
  onDismiss?: (event: MouseEvent<HTMLButtonElement> | KeyboardEvent<HTMLElement>) => void;
  /** One tab stop for a removable tag: the × leaves the tab order, and Backspace or Delete on the focused
   *  tag removes it. The × still takes a click and keeps its name for screen readers. A static tag
   *  becomes focusable (`tabIndex` 0; pass `tabIndex={-1}` when a group roves the focus). Use with `dismissible`. */
  dismissKeys?: boolean;
  /** Accessible name for the × button. Defaults to "Remove {label}" when the label is plain text. */
  dismissAriaLabel?: string;
  /** A filter token (field, operator, value): 36px tall with a 10px corner on the light grey wash.
   *  The text is muted and the value (a `<b>` in the label) is ink. The body and the × are two halves
   *  that tint on their own, and the × calls `onDismiss` at once (the owner animates the token away).
   *  Use with `action` (and `dismissible` or `menu`). */
  token?: boolean;
  /** `token`: the field name, in the secondary ink before the label. */
  tokenKey?: ReactNode;
  /** Attributes for the body button of an interactive tag (`aria-haspopup`, `aria-expanded`, a key
   *  handler): the inner button when the tag also holds a ×, the root button otherwise. */
  mainProps?: Record<string, unknown>;
}

const SIZE_CLASS: Record<TagSoftSize, string | undefined> = {
  sm: styles.sizeSm,
  md: undefined,
  '30': styles.size30,
  lg: styles.sizeLg,
};

const TONE_CLASS: Record<TagSoftTone, string | undefined> = {
  neutral: undefined,
  brand: styles.toneBrand,
  success: styles.toneSuccess,
  warning: styles.toneWarning,
  error: styles.toneError,
  ink: styles.toneInk,
};

const STATE_CLASS: Record<TagSoftState, string | undefined> = {
  default: undefined,
  hover: styles.stateHover,
  pressed: styles.statePressed,
  focused: styles.stateFocused,
};

export const TagSoft = forwardRef<HTMLElement, TagSoftProps>(
  (
    {
      children,
      size = 'md',
      shape = 'pill',
      state = 'default',
      tone = 'neutral',
      customColor,
      selectionMode = 'toggle',
      selectedTone = 'brand',
      selected,
      onSelectedChange,
      disabled = false,
      dashed = false,
      outlined = false,
      raised = false,
      marked = false,
      entering = false,
      leaving,
      showCheck = false,
      dot = false,
      dotColor,
      swatch,
      swatchShape = 'round',
      leading,
      avatar,
      count,
      trailing,
      menu = false,
      action = false,
      dismissible = false,
      dismissKeys = false,
      onDismiss,
      dismissAriaLabel,
      token = false,
      tokenKey,
      mainProps: mainPropsIn,
      className,
      style,
      ...rest
    },
    ref,
  ) => {
    const t = useMessages(enCommon, enGeneralShared);
    const mainProps = mainPropsIn as ButtonHTMLAttributes<HTMLButtonElement> | undefined;
    const custom = customColor ? tagColours(customColor) : null;
    const rootStyle = custom
      ? ({ ...style, '--tag-custom-bg': custom.bg, '--tag-custom-bg-dark': custom.bgDark, '--tag-custom-fg': custom.ink, '--tag-custom-fg-dark': custom.inkDark } as CSSProperties)
      : style;
    const isSelectable = selected !== undefined;
    const isAction = (action || menu) && !isSelectable;
    const isInteractive = isSelectable || isAction;
    const isSelected = isSelectable && !!selected;
    // A toggle is pressed; a choice in a group is checked.
    const selectionAttrs = !isSelectable
      ? {}
      : selectionMode === 'toggle'
        ? { 'aria-pressed': selected }
        : { role: selectionMode, 'aria-checked': selected };

    const cancelRemoval = useRef<(() => void) | undefined>(undefined);
    useEffect(() => () => cancelRemoval.current?.(), []);
    const dismiss = (event: MouseEvent<HTMLButtonElement> | KeyboardEvent<HTMLElement>) => {
      if (disabled) return;
      // A token, or a tag whose owner drives `leaving`, leaves under its owner's animation: report at once.
      if (token || leaving !== undefined) {
        onDismiss?.(event);
        return;
      }
      cancelRemoval.current = removeClosest(event.currentTarget, styles.root, () => onDismiss?.(event));
    };
    // A click on the × never reaches a click handler around the tag.
    const handleDismiss = (event: MouseEvent<HTMLButtonElement>) => {
      event.stopPropagation();
      dismiss(event);
    };
    // dismissKeys: Backspace or Delete on the focused tag removes it. The key still bubbles, so a
    // strip that roves the focus can move it to a neighbour.
    const handleKeyDown = (event: KeyboardEvent<HTMLElement>) => {
      rest.onKeyDown?.(event);
      if (!dismissKeys || event.defaultPrevented) return;
      if (event.key !== 'Backspace' && event.key !== 'Delete') return;
      event.preventDefault();
      dismiss(event);
    };

    const toggle = () => {
      if (disabled) return;
      onSelectedChange?.(!selected);
    };

    const labelText =
      typeof children === 'string' || typeof children === 'number' ? String(children) : undefined;
    const hasLabel = children !== undefined && children !== null && children !== '';

    const leadingEl =
      showCheck && isSelected ? (
        <span className={styles.check} aria-hidden="true">
          <IconBase icon={iconCheck} size={16} strokeWidth={2} />
        </span>
      ) : avatar !== undefined && avatar !== null ? (
        <span className={styles.avatar} aria-hidden="true">{avatar}</span>
      ) : leading !== undefined && leading !== null ? (
        <span className={styles.icon} aria-hidden="true">{leading}</span>
      ) : swatch ? (
        <span className={clsx(styles.swatch, swatchShape === 'square' && styles.swatchSquare)} style={{ '--tag-swatch': swatch } as CSSProperties} aria-hidden="true" />
      ) : dot ? (
        <span className={styles.dot} style={dotColor ? ({ '--tag-dot-color': dotColor } as CSSProperties) : undefined} aria-hidden="true" />
      ) : null;

    const content = (
      <>
        {leadingEl}
        {token && tokenKey !== undefined && tokenKey !== null && <span className={styles.tokenKey}>{tokenKey}</span>}
        {hasLabel && <span className={styles.label} title={labelText}>{children}</span>}
        {count !== undefined && count !== null && count !== '' && (
          <span className={styles.count}>{count}</span>
        )}
        {trailing !== undefined && trailing !== null && (
          <span className={styles.trailing} aria-hidden="true">{trailing}</span>
        )}
        {menu && (
          <IconBase className={styles.chevron} icon={iconChevronDown} size={16} strokeWidth={1.5} aria-hidden="true" />
        )}
      </>
    );

    const rootClassName = clsx(
      styles.root,
      SIZE_CLASS[size],
      shape === 'rounded' && styles.shapeRounded,
      STATE_CLASS[state],
      dashed && styles.dashed,
      outlined && styles.outlined,
      token && styles.token,
      raised && styles.raised,
      custom ? styles.toneCustom : TONE_CLASS[tone],
      (custom || tone !== 'neutral') && styles.toned,
      isSelected && styles.selected,
      isSelected && selectedTone === 'inverse' && styles.selectedInverse,
      isSelectable && selectedTone === 'neutral' && styles.selectedNeutral,
      isInteractive && styles.interactive,
      marked && styles.marked,
      entering && styles.entering,
      disabled && styles.disabled,
      leadingEl && styles.hasLeading,
      dismissible && styles.hasRemove,
      className,
    );
    const dataAttrs = { 'data-size': size, 'data-selected': isSelected || undefined, 'data-marked': marked || undefined, 'data-leaving': leaving ? '' : undefined };

    const dismissEl = dismissible && (
      <button
        type="button"
        className={styles.remove}
        onClick={handleDismiss}
        disabled={disabled}
        tabIndex={dismissKeys ? -1 : undefined}
        aria-label={dismissAriaLabel ?? (labelText ? t('common.removeItem', { label: labelText }) : t('general.shared.removeTag'))}
      >
        <IconBase icon={iconClose} size={token ? 14 : 12} strokeWidth={1.5} aria-hidden="true" />
      </button>
    );

    // A button with a × beside it: two sibling buttons, never one inside the other.
    if (dismissible) {
      return (
        // eslint-disable-next-line jsx-a11y/no-static-element-interactions -- dismissKeys: the tag is the one tab stop of a removable tag and takes Backspace / Delete; the owner gives it its role (a listitem of its strip)
        <span
          ref={ref as Ref<HTMLSpanElement>}
          className={rootClassName}
          style={rootStyle}
          {...dataAttrs}
          aria-disabled={disabled || undefined}
          tabIndex={dismissKeys && !isInteractive && !disabled ? 0 : undefined}
          {...rest}
          onKeyDown={dismissKeys ? handleKeyDown : rest.onKeyDown}
        >
          {isInteractive ? (
            <button
              type="button"
              className={styles.main}
              {...selectionAttrs}
              disabled={disabled}
              {...mainProps}
              onClick={(event) => {
                mainProps?.onClick?.(event);
                if (isSelectable) toggle();
              }}
            >
              {content}
            </button>
          ) : (
            <span className={styles.main}>{content}</span>
          )}
          {dismissEl}
        </span>
      );
    }

    if (isInteractive) {
      return (
        <button
          ref={ref as Ref<HTMLButtonElement>}
          type="button"
          className={rootClassName}
          style={rootStyle}
          {...dataAttrs}
          {...selectionAttrs}
          disabled={disabled}
          {...rest}
          {...mainProps}
          onClick={(event) => {
            rest.onClick?.(event);
            mainProps?.onClick?.(event);
            if (isSelectable) toggle();
          }}
        >
          {content}
        </button>
      );
    }

    return (
      <span
        ref={ref as Ref<HTMLSpanElement>}
        className={rootClassName}
        style={rootStyle}
        {...dataAttrs}
        aria-disabled={disabled || undefined}
        {...rest}
      >
        {content}
      </span>
    );
  },
);

TagSoft.displayName = 'TagSoft';
