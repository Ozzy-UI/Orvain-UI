import {
  forwardRef,
  type ButtonHTMLAttributes,
  type MouseEvent,
  type ReactNode,
} from 'react';
import { clsx } from 'clsx';
import { Avatar, type AvatarProps } from '../Avatar';
import { Badge } from '../Badge';
import { IconBase } from '../Icon/IconBase';
import { iconCheckBadge, iconCheckStraight, iconChevronRight, iconInfoCircle, iconKbdChevronRight } from '@orvain/icons';
import { KbdKey, type KbdKeyArrow } from '../KbdKey';
import { enCommon, menuMatchParts } from '@orvain/utils';
import { Highlight } from '../Highlight';
import { useMessages } from '../../internal/useMessages';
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

/** Compact row height in px. Leave unset for the standard 48px row; `48` is the
 *  compact row at 48 (no hover stroke, inset focus ring, 20px glyph). */
export type DropdownMenuItemRowSize = 36 | 40 | 44 | 48;

/** Choice row: `single` is a `menuitemradio` with a trailing check, `multiple` a
 *  `menuitemcheckbox`; both show the trailing check on the checked row. */
export type DropdownMenuItemSelection = 'single' | 'multiple';

/** Colour of the resting fill of `highlightSelected`: the grey hover wash or the brand tint. */
export type DropdownMenuItemHighlightTone = 'neutral' | 'brand';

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
  /** Compact row height in px (Basic style): `36`, `40`, `44` (room for a second
   *  line) or `48` (a roomy context menu row: 12px inset, 8px gap, 20px glyph).
   *  Unset keeps the standard 48px row. Hover and pressed change the fill only; focus is an
   *  inset blue ring. */
  rowSize?: DropdownMenuItemRowSize;
  /** Choice row (not in Figma): `single` is a `menuitemradio` (a bare check on the
   *  right of the selected row), `multiple` a `menuitemcheckbox` (the same trailing check). The state is `checked`. The check
   *  slot is always reserved, so rows never jump. Sets `rowSize` to 36 unless given,
   *  and replaces the trailing checkbox (`showCheckbox`) and the default leading
   *  glyph (pass `leading` to keep one). Unset keeps the row as it was. */
  selection?: DropdownMenuItemSelection;
  /** Second muted line under the label (not in Figma). Works on the compact rows;
   *  `rowSize={44}` is the row that fits it. */
  secondLine?: ReactNode;
  /** Trailing slot after the text (not in Figma): a value, a time or any small
   *  node. Muted, tabular figures, never wraps. */
  trailing?: ReactNode;
  /** Round done mark in the trailing slot (not in Figma). `true` fills it with a
   *  tick and mutes the label, `false` draws the empty ring, unset draws nothing.
   *  A done row also says "Done" to screen readers (`common.done`). */
  done?: boolean;
  /** Lets the fill rest on the checked row (`aria-checked="true"`), so a menu
   *  shows its current choice without a sliding highlight. Off by default. */
  highlightSelected?: boolean;
  /** With `highlightSelected`: the colour of the resting fill. `neutral` (default) is the grey
   *  hover wash, `brand` the brand tint (a menu whose current choice is the highlighted one). */
  highlightTone?: DropdownMenuItemHighlightTone;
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
   *  a string ("More information: Label"). Default `common.moreInformation` ("More information"). */
  infoLabel?: string;
  /** Called when the info button is activated. */
  onInfo?: (event: MouseEvent<HTMLButtonElement>) => void;
  /** Armed: a destructive row that asks once. The row turns the error fill with
   *  white text, and shows `armedLabel` (when given) instead of `label`. */
  armed?: boolean;
  /** What an armed row says ("Click again to remove"). */
  armedLabel?: string;
  /** The row's action just succeeded ("Link copied"): the leading glyph turns the
   *  success colour, and `doneLabel` (when given) shows instead of `label` in it.
   *  Not the round `done` mark. */
  success?: boolean;
  /** What a succeeded row says, in the success colour. */
  doneLabel?: string;
  /** Marks the letters of a string `label` (and a string `secondLine`) that
   *  match this query: the first case-insensitive match is drawn bold in ink
   *  (`<Highlight tone="strong">`). Empty or no match draws the plain text. */
  highlight?: string;
  /** The name type-ahead matches (`data-label`). Defaults to a string `label`. */
  typeaheadLabel?: string;
  /** The row opens a flyout (submenu): `aria-haspopup="menu"`, `aria-expanded`
   *  from `expanded`, and a muted chevron that nudges right on hover. */
  flyout?: boolean;
  /** With `flyout`: the flyout is open (the row keeps a soft fill). */
  expanded?: boolean;
  /** Lets the label wrap: long text breaks onto more lines and the row grows
   *  from its `rowSize` height (6px block padding, `--cmp-pb`). */
  wrap?: boolean;
  /** Keeps a long label on one line, cut with an ellipsis before the trailing slot
   *  (a dialling code, a value), instead of running into it. Default false. */
  truncate?: boolean;
  /** The row draws no fill at rest or on hover: the list it sits in draws one
   *  highlight that slides under the pointer or focus. Pressed, expanded, armed
   *  and focus still show. */
  bare?: boolean;
  /** An inline tag after the label (a model name, a status chip), 6px from it. */
  tag?: ReactNode;
  /** The roomier two-line row (opt-in): 9px block padding (`--cmp-roomy-pb`), an 18px
   *  title line, 2px gap and a 12.5/500 second line on 17px, so a row with a
   *  `secondLine` is 55px. Unset keeps the compact rows. */
  roomy?: boolean;
  /** The bolder 16px chevron (`iconChevronRight`) instead of the thin keyboard chevron,
   *  also on compact rows (opt-in). */
  boldChevron?: boolean;
  /** Overrides forwarded to the inner `<Avatar>`.
   *  @example <DropdownMenuItem avatarProps={{ variant: 'image' }} /> */
  avatarProps?: Partial<AvatarProps>;
}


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

/** `boldChevron`: the context menus' 16px chevron. */
const ChevronBold = <IconBase icon={iconChevronRight} size={16} />;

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
      rowSize: rowSizeProp,
      selection,
      secondLine,
      trailing,
      done,
      highlightSelected = false,
      highlightTone = 'neutral',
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
      infoLabel: infoLabelProp,
      onInfo,
      armed = false,
      armedLabel,
      success = false,
      doneLabel,
      highlight,
      typeaheadLabel,
      flyout = false,
      expanded,
      wrap = false,
      truncate = false,
      bare = false,
      tag,
      roomy = false,
      boldChevron = false,
      role: roleProp,
      'aria-selected': ariaSelectedProp,
      ...rest
    },
    ref,
  ) => {
    const t = useMessages(enCommon);
    const infoLabel = infoLabelProp ?? t('common.moreInformation');
    const isDescription = variant === 'description';
    const rowSize = rowSizeProp ?? (selection ? 36 : undefined);
    const isChoice = selection != null;
    const isOption = roleProp === 'option';
    const marked = (text: ReactNode) =>
      typeof text === 'string' && highlight
        ? menuMatchParts(text, highlight).map((p, i) =>
            p.match ? <Highlight key={i} tone="strong">{p.text}</Highlight> : <span key={i}>{p.text}</span>,
          )
        : text;
    const shownLabel =
      armed && armedLabel != null ? (
        <span className={styles.armedText}>{armedLabel}</span>
      ) : success && doneLabel != null ? (
        <span className={styles.doneText}>{doneLabel}</span>
      ) : (
        marked(label)
      );
    const arrowOn = showArrow || flyout;

    const renderedLeading = !showLeading || (isChoice && leading == null) ? null : type === 'iconContainer' ? (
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
      <Badge intent={disabled ? 'disabled' : 'brand'} appearance="fill" size="xs" pill={pill} label={badgeLabel} />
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
        role={roleProp ?? (selection === 'single' ? 'menuitemradio' : selection === 'multiple' || showCheckbox ? 'menuitemcheckbox' : 'menuitem')}
        aria-checked={!isOption && (isChoice || showCheckbox) ? checked : undefined}
        aria-selected={ariaSelectedProp ?? (isOption ? checked : undefined)}
        aria-haspopup={flyout ? 'menu' : undefined}
        aria-expanded={flyout ? !!expanded : undefined}
        data-label={typeaheadLabel ?? (typeof label === 'string' ? label : undefined)}
        aria-label={ariaLabel}
        data-state={state}
        data-row-size={rowSize}
        className={clsx(
          styles.root,
          isDescription && styles.description,
          rowSize === 36 && styles.rowSize36,
          rowSize === 40 && styles.rowSize40,
          rowSize === 44 && styles.rowSize44,
          rowSize === 48 && styles.rowSize48,
          wrap && styles.wrap,
          truncate && styles.truncate,
          roomy && styles.roomy,
          bare && styles.bare,
          armed && styles.armed,
          success && styles.success,
          secondLine != null && styles.twoLine,
          done && styles.doneRow,
          highlightSelected && styles.restHighlight,
          highlightSelected && highlightTone === 'brand' && styles.restHighlightBrand,
          selection && styles.selection,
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
              <span className={styles.label}>{shownLabel}</span>
              {tag != null && <span className={styles.titleTag}>{tag}</span>}
              {!isDescription && showSubLabel && (
                <span className={styles.subLabel}>{subLabel}</span>
              )}
              {isDescription && showTitleBadge && titleBadge}
            </span>
            {isDescription && description != null && (
              <span className={styles.descriptionText}>{description}</span>
            )}
            {!isDescription && secondLine != null && (
              <span className={styles.secondLine}>{marked(secondLine)}</span>
            )}
          </span>
        </span>

        {(trailing != null || done !== undefined) && (
          <span className={styles.trailing}>
            {trailing}
            {done !== undefined && (
              <span className={clsx(styles.doneMark, done && styles.doneMarkOn)} data-done={done} aria-hidden={done ? undefined : true}>
                <IconBase icon={iconCheckStraight} size={16} strokeWidth={2} />
                {done && <span className={styles.srOnly}>{t('common.done')}</span>}
              </span>
            )}
          </span>
        )}

        {showShortcut && spacing && (
          <KbdKey className={styles.kbd ?? ''} {...(shortcutArrow ? { arrow: shortcutArrow } : {})} aria-hidden="true">
            {shortcuts}
          </KbdKey>
        )}

        {showShortcut && !spacing && (
          <span className={styles.shortcuts} aria-hidden="true">
            {shortcuts.map((key, i) => (
              <KbdKey key={i} className={styles.shortcutKey}>
                {key}
              </KbdKey>
            ))}
          </span>
        )}

        {showBadge && badgeChip}

        {arrowOn &&
          (swapArrow != null ? (
            <span className={styles.arrow} aria-hidden="true">
              {swapArrow}
            </span>
          ) : (
            <span className={clsx(styles.arrow, flyout && styles.flyoutArrow, boldChevron && styles.boldArrow)} aria-hidden="true">
              {boldChevron ? ChevronBold : ChevronRight}
            </span>
          ))}

        {showInfo && <span className={styles.infoSpacer} aria-hidden="true" />}

        {isChoice && (
          <span className={clsx(styles.selectCheck, checked && styles.selectCheckOn)} aria-hidden="true">
            <IconBase icon={iconCheckStraight} size={16} strokeWidth={2} />
          </span>
        )}

        {showCheckbox && !isChoice &&
          (swapCheckbox != null ? (
            <span className={styles.swapSlot}>{swapCheckbox}</span>
          ) : (
            <span className={clsx(styles.checkbox, checked && styles.checkboxChecked)} aria-hidden="true">
              {checked && <IconBase icon={iconCheckStraight} size={16} strokeWidth={2} className={styles.checkboxTick} />}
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
          isDescription && styles.description,
          spacing && spacingClass[spacing],
          (!showCheckbox || isChoice) && styles.infoNoCheckbox,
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
