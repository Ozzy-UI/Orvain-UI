import {
  forwardRef,
  type ButtonHTMLAttributes,
  type MouseEvent,
  type ReactNode,
} from 'react';
import { clsx } from 'clsx';
import { Avatar, type AvatarProps } from '../Avatar';
import { IconBase } from '../Icon/IconBase';
import { iconCheckBadge, iconCheckStraight, iconInfoCircle, iconKbdChevronRight } from '@orvain/icons';
import { KbdKey, type KbdKeyArrow } from '../KbdKey';
import styles from '@orvain/styles/components/DropdownMenuItem/DropdownMenuItem.module.css';

/** Figma "🧩 Type" axis — the leading visual. */
export type DropdownMenuItemType = 'icon' | 'iconContainer' | 'avatar';

/** Figma "🌼 Style" axis (sans Pill) — single-line vs two-line + inline badge. */
export type DropdownMenuItemVariant = 'basic' | 'description';

/**
 * Figma "🖱️ State" axis (sans Disabled, which is the native `disabled` prop).
 * `hover` / `focused` also light up from real pointer / keyboard interaction.
 */
export type DropdownMenuItemState =
  | 'default'
  | 'hover'
  | 'focused'
  | 'activeNeutral'
  | 'activeBrand';

/** Selection List [1.0] "🎨 Application" axis — tints the leading icon / label. */
export type DropdownMenuItemApplication = 'primary' | 'secondary' | 'error';

/** Selection List [1.0] "🧩 Type" axis (sm - Space / md - Space). */
export type DropdownMenuItemSpacing = 'sm' | 'md';

export interface DropdownMenuItemProps
  extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'type'> {
  /** Figma editTitleLabel — primary label. */
  label?: ReactNode;
  /** Figma subLabel — inline secondary text (Basic style). */
  subLabel?: ReactNode;
  /** Figma showSubLabel — render the inline sub-label (Basic style). */
  showSubLabel?: boolean;
  /** Figma editDescriptions — second-line text (Description style). */
  description?: ReactNode;
  /** Figma "Style" axis. */
  variant?: DropdownMenuItemVariant;
  /** Figma "Type" axis — leading visual. */
  type?: DropdownMenuItemType;
  /** Figma "Pill" axis — full-radius surfaces. */
  pill?: boolean;
  /** Figma "State" axis — forces the visual state (Storybook / controlled). */
  state?: DropdownMenuItemState;
  /** Native `disabled` (Figma State=Disabled). */
  disabled?: boolean;
  /** Figma swapRightIcon — leading content. Defaults to a verified seal / Avatar. */
  leading?: ReactNode;
  /** Figma showRightIcons — render the leading visual. */
  showLeading?: boolean;
  /** Figma titleShowBadge — render the inline badge next to the label (Description style). */
  showTitleBadge?: boolean;
  /** Figma rightBadge — render a trailing badge chip. */
  showBadge?: boolean;
  /** Badge chip text (inline + trailing). */
  badgeLabel?: ReactNode;
  /** Figma rightShowArrow — render the trailing chevron. */
  showArrow?: boolean;
  /** Figma swapRightArrow — replace the trailing chevron. */
  swapArrow?: ReactNode | null;
  /** Figma showCheckBox — render the trailing checkbox indicator. */
  showCheckbox?: boolean;
  /** Trailing checkbox checked state (drives `aria-checked`). */
  checked?: boolean;
  /** Figma swapCheckBox — replace the trailing checkbox. */
  swapCheckbox?: ReactNode | null;
  /** Figma showShortcut — render the keyboard shortcut chips. */
  showShortcut?: boolean;
  /** Shortcut chip glyphs. */
  shortcuts?: ReactNode[];
  /** Renders the row as a link (`<a href>`) for menu items that navigate.
   *  A disabled link drops its `href` and is marked `aria-disabled`. */
  href?: string;
  /** Figma Selection List "Application" — Primary (brand icon), Secondary (grey
   *  icon + label) or Error (red icon + label, pink hover). Omit for the
   *  Dropdown Items [1.0] colours. */
  application?: DropdownMenuItemApplication;
  /** Figma Selection List "Type" (sm / md - Space). Opts the row into the
   *  Selection List geometry: 32px icon slot, 8 / 12px padding, 16px radius,
   *  shortcuts drawn as one outlined `<KbdKey>` cap, muted chevron. */
  spacing?: DropdownMenuItemSpacing;
  /** Figma Selection List "Shadow?" — square outlined card with a light shadow. */
  shadow?: boolean;
  /** Directional glyph inside the Selection List `<KbdKey>` cap (e.g. `left` for "‹ ⌘R"). */
  shortcutArrow?: KbdKeyArrow;
  /** Replaces the inline title badge (Description style), e.g. a `<Badge>` in another tone. */
  swapBadge?: ReactNode | null;
  /** Figma "Skeuomorphic Buttons" info button (24px, before the checkbox), drawn
   *  on the Disabled rows of Type=Icon Container / Avatars. Opt-in. It stays
   *  focusable and clickable while the row is disabled, and is a sibling
   *  `menuitem` of the row (keeps the APG menu valid). Opens nothing itself:
   *  it calls `onInfo`. */
  showInfo?: boolean;
  /** Accessible name of the info button. The row label is appended when it is
   *  a string ("More information: Label"). */
  infoLabel?: string;
  /** Called when the info button is activated. */
  onInfo?: (event: MouseEvent<HTMLButtonElement>) => void;
  /** Overrides forwarded to the inner `<Avatar>`.
   *  @example <DropdownMenuItem avatarProps={{ variant: 'image' }} /> */
  avatarProps?: Partial<AvatarProps>;
}

const typeClass: Record<DropdownMenuItemType, string | undefined> = {
  icon:          undefined,
  iconContainer: styles.typeIconContainer,
  avatar:        styles.typeAvatar,
};

const applicationClass: Record<DropdownMenuItemApplication, string | undefined> = {
  primary:   styles.appPrimary,
  secondary: styles.appSecondary,
  error:     styles.appError,
};

const spacingClass: Record<DropdownMenuItemSpacing, string | undefined> = {
  sm: styles.spacingSm,
  md: styles.spacingMd,
};

const stateClass: Record<DropdownMenuItemState, string | undefined> = {
  default:       undefined,
  hover:         styles.stateHover,
  focused:       styles.stateFocused,
  activeNeutral: styles.stateActiveNeutral,
  activeBrand:   styles.stateActiveBrand,
};

/** Default leading glyph — Figma "Icons/check-badge" (outline seal + tick),
 *  20px @ 1.5px stroke (24-grid → strokeWidth 1.8). */
const VerifiedSeal = <IconBase icon={iconCheckBadge} size={20} strokeWidth={1.8} />;

/** Trailing chevron — Figma "Icons/arrow-right", 16px @ 1px stroke. */
const ChevronRight = <IconBase icon={iconKbdChevronRight} size={16} strokeWidth={1} />;

export const DropdownMenuItem = forwardRef<HTMLButtonElement, DropdownMenuItemProps>(
  (
    {
      label,
      subLabel,
      showSubLabel = true,
      description,
      variant = 'basic',
      type = 'icon',
      pill = false,
      state = 'default',
      disabled = false,
      leading,
      showLeading = true,
      showTitleBadge = true,
      showBadge = false,
      badgeLabel,
      showArrow = false,
      swapArrow = null,
      showCheckbox = true,
      checked = false,
      swapCheckbox = null,
      showShortcut = false,
      shortcuts = [],
      'aria-label': ariaLabel,
      href,
      className,
      avatarProps,
      application,
      spacing,
      shadow = false,
      shortcutArrow,
      swapBadge = null,
      showInfo = false,
      infoLabel = 'More information',
      onInfo,
      ...rest
    },
    ref,
  ) => {
    const isDescription = variant === 'description';

    const renderedLeading = !showLeading ? null : type === 'iconContainer' ? (
      <span className={styles.iconContainer}>
        <span className={styles.leading}>{leading ?? VerifiedSeal}</span>
      </span>
    ) : type === 'avatar' ? (
      // Figma Avatar [1.0]: 32px on Basic rows, 56px on Description rows.
      leading ?? <Avatar variant="icon" size={isDescription ? 56 : 32} {...avatarProps} />
    ) : (
      <span className={styles.leading}>{leading ?? VerifiedSeal}</span>
    );

    const badgeChip = (
      <span className={styles.badge}>{badgeLabel}</span>
    );
    const titleBadge = swapBadge ?? badgeChip;

    // A navigating row is a link; the rest of the row is the same markup.
    const Row = (href != null ? 'a' : 'button') as 'button';
    const rowTagProps =
      href != null
        ? { href: disabled ? undefined : href, 'aria-disabled': disabled || undefined }
        : { type: 'button' as const, disabled };
    const row = (
      <Row
        ref={ref}
        {...rowTagProps}
        role={showCheckbox ? 'menuitemcheckbox' : 'menuitem'}
        aria-checked={showCheckbox ? checked : undefined}
        aria-label={ariaLabel}
        data-state={state}
        className={clsx(
          styles.root,
          typeClass[type],
          isDescription && styles.description,
          pill && styles.pill,
          spacing && spacingClass[spacing],
          application && applicationClass[application],
          shadow && styles.shadow,
          stateClass[state],
          disabled && styles.disabled,
          className,
        )}
        {...rest}
      >
        <span className={styles.main}>
          {renderedLeading}
          <span className={styles.content}>
            <span className={styles.titleRow}>
              <span className={styles.label}>{label}</span>
              {!isDescription && showSubLabel && (
                <span className={styles.subLabel}>{subLabel}</span>
              )}
              {isDescription && showTitleBadge && titleBadge}
            </span>
            {isDescription && description != null && (
              <span className={styles.descriptionText}>{description}</span>
            )}
          </span>
        </span>

        {showShortcut && spacing && (
          <KbdKey className={styles.kbd ?? ''} {...(shortcutArrow ? { arrow: shortcutArrow } : {})} aria-hidden="true">
            {shortcuts}
          </KbdKey>
        )}

        {showShortcut && !spacing && (
          <span className={styles.shortcuts} aria-hidden="true">
            {shortcuts.map((key, i) => (
              <span key={i} className={styles.shortcutKey}>
                {key}
              </span>
            ))}
          </span>
        )}

        {showBadge && badgeChip}

        {showArrow &&
          (swapArrow != null ? (
            <span className={styles.arrow} aria-hidden="true">
              {swapArrow}
            </span>
          ) : (
            <span className={styles.arrow} aria-hidden="true">
              {ChevronRight}
            </span>
          ))}

        {showInfo && <span className={styles.infoSpacer} aria-hidden="true" />}

        {showCheckbox &&
          (swapCheckbox != null ? (
            <span className={styles.swapSlot}>{swapCheckbox}</span>
          ) : (
            <span className={clsx(styles.checkbox, checked && styles.checkboxChecked)} aria-hidden="true">
              <span className={styles.checkboxBox} />
              {checked && <IconBase icon={iconCheckStraight} size={12} strokeWidth={2.5} className={styles.checkboxTick} />}
            </span>
          ))}
      </Row>
    );

    if (!showInfo) return row;

    return (
      <div
        role="none"
        className={clsx(
          styles.infoWrap,
          typeClass[type],
          isDescription && styles.description,
          spacing && spacingClass[spacing],
          !showCheckbox && styles.infoNoCheckbox,
          disabled && styles.infoDisabled,
        )}
      >
        {row}
        <button
          type="button"
          role="menuitem"
          className={styles.infoButton}
          aria-label={typeof label === 'string' ? `${infoLabel}: ${label}` : infoLabel}
          onClick={onInfo}
        >
          <IconBase icon={iconInfoCircle} size={16} strokeWidth={2.25} />
        </button>
      </div>
    );
  },
);

DropdownMenuItem.displayName = 'DropdownMenuItem';
