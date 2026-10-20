import { forwardRef, type HTMLAttributes, type ReactNode } from 'react';
import { clsx } from 'clsx';
import { useControllableState } from '../../internal/useControllableState';
import type { IconSource } from '@orvain/icons';
import { IconBase } from '../Icon/IconBase';
import { iconProfile } from '@orvain/icons';
import { Avatar, type AvatarProps } from '../Avatar';
import { Switch } from '../Switch';
import styles from '@orvain/styles/components/ContentLabel/ContentLabel.module.css';

/**
 * Figma "🧩 Type" axis on Content Label [1.0] (node 5270:712) — drives the
 * leading visual. `basic` has none; `leftIcon` wraps a glyph in a
 * bordered/shadowed circular chip; `avatar` renders an `<Avatar>`; `brand`
 * and `company` are plain (unwrapped) swap slots, sized the same as the
 * other leading visuals. `cardProvider` is the Content Card [1.0]
 * (node 5270:801) "Card Provider" type — a 37.33×28 payment-brand slot
 * (Figma default: Apple Pay).
 */
export type ContentLabelType =
  | 'basic'
  | 'leftIcon'
  | 'avatar'
  | 'brand'
  | 'company'
  | 'cardProvider';

/** Figma "📏 Size" axis — `md` = Medium (40), `lg` = Large (48). */
export type ContentLabelSize = 'md' | 'lg';

/** One trailing 40px round icon button of the interactive row (Figma
 *  popover-row "Actions": more / open). */
export interface ContentLabelAction {
  /** Passed back to `onAction`. */
  id: string;
  /** Registry icon (Figma: `popover-row-more`, `popover-row-arrow-up-right`). */
  icon: IconSource;
  /** Accessible name of the icon-only button. */
  label: string;
}

export interface ContentLabelProps
  extends Omit<HTMLAttributes<HTMLDivElement>, 'children' | 'title'> {
  /** Figma "🧩 Type" axis. */
  type?: ContentLabelType;
  /** Figma "📏 Size" axis. */
  size?: ContentLabelSize;
  /** Primary label text (Figma "Label"). */
  label: string;
  /** Optional sub-label rendered next to the label, e.g. "(Sublabel)". Hidden when omitted. */
  subLabel?: string;
  /** Description line under the title row (Figma "Insert the content description here.").
   *  On the `interactive` row it is optional (Figma's popover row hides it). */
  description: string;
  /**
   * Figma "Type=📂 Basic" et al. also ship a bordered/shadowed card
   * presentation (a separate component in Figma, colloquially "Content
   * Card") with a Close button instead of a Toggle, and a darker sublabel
   * colour. `false` (default) renders the plain, unwrapped row used in the
   * Type/Size comparison grid; `true` renders the card. Defaults to `false`.
   */
  card?: boolean;
  /** Show the pill badge. Defaults to `card` (Figma: off in the plain row,
   *  on in the card). On the card it sits in the title row; on the plain row
   *  it sits after the text column, before the toggle (Figma). */
  showBadge?: boolean;
  /** Custom badge node. Renders inside the default pill styling unless the
   *  node is already styled. */
  badge?: ReactNode;
  /** Icon rendered inside the `leftIcon` type's circular chip. Defaults to
   *  the "profile" glyph (Figma's own default). */
  icon?: ReactNode;
  /** Props forwarded to the inner `<Avatar>` for `type="avatar"`. */
  avatarProps?: Partial<AvatarProps>;
  /** Leading visual for `type="brand"` / `type="company"` /
   *  `type="cardProvider"` — Figma ships these as designer-swappable slots
   *  (Music, Major Brand Logos, Card Providers); no default asset is bundled. */
  leadingVisual?: ReactNode;
  /** Show the trailing switch (only rendered when `card` is `false`). Off by default. */
  showToggle?: boolean;
  /** Controlled toggle state. Use with `onToggleChange`. */
  toggleChecked?: boolean;
  /** Uncontrolled initial toggle state. Ignored when `toggleChecked` is provided. */
  defaultToggleChecked?: boolean;
  /** Fires with the next checked value when the toggle is clicked. */
  onToggleChange?: (checked: boolean) => void;
  /** Accessible label for the toggle switch. Defaults to `Toggle ${label}`. */
  toggleLabel?: string;
  /** Show the trailing Close (×) button (only rendered when `card` is `true`).
   *  Defaults to `card`. */
  showClose?: boolean;
  /** Close button click handler. */
  onClose?: () => void;
  /** Accessible label for the close button. Defaults to `Close`. */
  closeLabel?: string;
  /**
   * Interactive row — Figma "Content Label [1.0]" on the Popover page
   * (5275:8200): 12px padding / radius (16 on Large), a rounded-square icon
   * tile, a 12px visual-to-text gap and the 🖱️ Hover=Yes state (row tint,
   * dark action buttons) on pointer hover. Opt-in; defaults to `false`, so
   * the static row is unchanged.
   */
  interactive?: boolean;
  /** Force Figma 🖱️ Hover=Yes on the `interactive` row (static showcases). */
  hovered?: boolean;
  /** What turns the actions dark on the `interactive` row: `row` (Figma
   *  Hover=Yes, both while the row is hovered) or `button` (only the one under
   *  the pointer; the row still tints). Default `row`. */
  actionHover?: 'row' | 'button';
  /** Trailing 40px round icon buttons (Figma "Actions"). */
  actions?: ContentLabelAction[];
  /** Fires with the action's `id` when one of `actions` is clicked. */
  onAction?: (id: string) => void;
}

const SIZE_CLASS: Record<ContentLabelSize, string | undefined> = {
  md: undefined,
  lg: styles.sizeLarge,
};

/**
 * `Switch` sizes itself off `--swt-w`/`--swt-h`/`--swt-pad`/`--swt-thumb`,
 * which its `size` prop sets together (default md = pad 3 + thumb 18 when on).
 * Pinning only `--swt-w`/`--swt-h` here (to match Figma's 32×20 "Toggle [1.0]"
 * asset) would leave pad/thumb at the md values — 24px, taller than the
 * pinned 20px track, so the thumb would overflow and get clipped by this
 * component's `overflow: hidden`. All four vars must be pinned together;
 * these reuse size="sm"'s pad/thumb (2 + 16 + 2 = 20, consistent with a
 * 20px-tall track) at the custom 32px width.
 */
const TOGGLE_STYLE = {
  ['--swt-w' as string]: '32px',
  ['--swt-h' as string]: '20px',
  ['--swt-pad' as string]: '2px',
  ['--swt-thumb' as string]: '16px',
};

export const ContentLabel = forwardRef<HTMLDivElement, ContentLabelProps>(
  (
    {
      type = 'basic',
      size = 'md',
      label,
      subLabel,
      description,
      card = false,
      showBadge = card,
      badge,
      icon,
      avatarProps,
      leadingVisual,
      showToggle = false,
      toggleChecked,
      defaultToggleChecked = false,
      onToggleChange,
      toggleLabel,
      showClose = card,
      onClose,
      closeLabel = 'Close',
      'aria-label': ariaLabel,
      interactive = false,
      hovered = false,
      actionHover = 'row',
      actions,
      onAction,
      className,
      style,
      ...rest
    },
    ref,
  ) => {
    const [isToggleChecked, setToggleChecked] = useControllableState({
      value: toggleChecked,
      defaultValue: defaultToggleChecked,
      onChange: onToggleChange,
      name: 'ContentLabel toggleChecked',
    });

    const badgeNode = showBadge
      ? badge !== undefined
        ? badge
        : <span className={styles.badge}>Badge</span>
      : null;

    return (
      <div
        ref={ref}
        className={clsx(
          styles.root,
          card && styles.card,
          SIZE_CLASS[size],
          interactive && styles.interactive,
          interactive && hovered && styles.hovered,
          interactive && actionHover === 'button' && styles.actionHoverButton,
          className,
        )}
        data-type={type}
        data-size={size}
        data-card={card || undefined}
        role="group"
        aria-label={ariaLabel ?? label}
        style={style}
        {...rest}
      >
        {type === 'leftIcon' && (
          <span className={styles.iconChip} aria-hidden="true">
            {icon ?? (
              <IconBase
                icon={iconProfile}
                className={styles.defaultIcon}
                size={size === 'lg' ? 24 : 20}
                strokeWidth={1.5}
              />
            )}
          </span>
        )}

        {type === 'avatar' && (
          // Figma keeps the avatar at 40px in both sizes (Large only grows the
          // text), unlike the chip / brand / company visuals (40 / 48).
          <Avatar
            variant="image"
            size={40}
            {...avatarProps}
          />
        )}

        {(type === 'brand' || type === 'company') && (
          <span className={styles.plainVisual} aria-hidden="true">
            {leadingVisual}
          </span>
        )}

        {type === 'cardProvider' && (
          <span className={styles.providerVisual} aria-hidden="true">
            {leadingVisual}
          </span>
        )}

        <div className={styles.content}>
          <div className={styles.text}>
            <div className={styles.title}>
              {/* `title` keeps truncated (ellipsis) text readable on hover. */}
              <p className={styles.label} title={label}>{label}</p>
              {subLabel && <p className={styles.subLabel} title={subLabel}>{subLabel}</p>}
              {card && badgeNode}
            </div>
            {(!interactive || description) && <p className={styles.description}>{description}</p>}
          </div>
        </div>

        {!card && badgeNode}

        {actions && actions.length > 0 && (
          <div className={styles.actions}>
            {actions.map((action) => (
              <button
                key={action.id}
                type="button"
                className={styles.action}
                aria-label={action.label}
                data-action={action.id}
                onClick={() => onAction?.(action.id)}
              >
                <IconBase icon={action.icon} size={16} />
              </button>
            ))}
          </div>
        )}

        {card
          ? showClose && (
              <button
                type="button"
                className={styles.close}
                aria-label={closeLabel}
                onClick={onClose}
              >
                {/* Figma close glyph: X spans 10.5px of the 16px box, 1px stroke
                    (the registry "close" X is 8px wide). */}
                <svg
                  width={16}
                  height={16}
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={1.5}
                  strokeLinecap="round"
                  aria-hidden="true"
                  focusable="false"
                >
                  <path d="M4.125 4.125L19.875 19.875M19.875 4.125L4.125 19.875" />
                </svg>
              </button>
            )
          : showToggle && (
              <Switch
                checked={isToggleChecked}
                onCheckedChange={setToggleChecked}
                aria-label={toggleLabel ?? `Toggle ${label}`}
                style={TOGGLE_STYLE}
              />
            )}
      </div>
    );
  },
);

ContentLabel.displayName = 'ContentLabel';
