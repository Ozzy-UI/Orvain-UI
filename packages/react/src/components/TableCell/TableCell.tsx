import {
  forwardRef,
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type CSSProperties,
  type HTMLAttributes,
  type KeyboardEvent as ReactKeyboardEvent,
  type ReactNode,
} from 'react';
import { clsx } from 'clsx';
import { handleMenuKeydown } from '@orvain/utils';
import type { IconSource } from '@orvain/icons';
import type { IconProps } from '../Icon';
import { IconBase } from '../Icon/IconBase';
import { iconEdit, iconTrash } from '@orvain/icons';
import { SkeuomorphicButton, type SkeuomorphicButtonProps } from '../SkeuomorphicButton';
import { DropdownMenuItem } from '../DropdownMenuItem';
import { usePresence } from '../../internal/usePresence';
import { floatingClass, useFloating } from '../../internal/useFloating';
import { useDismiss } from '../../internal/useDismiss';
import { Switch, type SwitchProps } from '../Switch';
import { AvatarGroup, type AvatarGroupProps } from '../AvatarGroup';
import { avatarPersonasList } from '../Avatar';
import { useInTableRow } from '../Table/TableContext';
import type { TableCellAlign } from '../TableHeaderCell';
import styles from '@orvain/styles/components/TableCell/TableCell.module.css';

/** A single row in the `button` widget's options menu. */
export interface TableCellMoreMenuItem {
  /** Stable identity for the row; falls back to array index if omitted. */
  key?: string;
  label: ReactNode;
  onSelect?: () => void;
}

/** Figma "Skeuomorphic Buttons" instance used for row actions (node 8483:4869)
 *  is 28px / radius-12 with a 20px glyph — off SkeuomorphicButton's own
 *  viewport-driven ladder (24 → 32 → …), so it's pinned via the CSS custom
 *  properties the button exposes. Shared by the `button` (More) and
 *  `buttonGroup` (Delete / Edit) widgets. */
const ROW_ACTION_BUTTON_STYLE = {
  '--skb-only-icon-size': '28px',
  '--skb-radius': '12px',
  '--skb-icon-size': '20px',
} as CSSProperties;

/**
 * Figma "State" axis. `active` is pixel-identical to `default` in Figma (the
 * pressed/selected treatment is applied at the row level, not the cell), so it
 * shares the default background; `hover` paints the Light x2 overlay.
 */
export type TableCellState = 'default' | 'hover' | 'active';

/**
 * Figma "Priority" axis — drives title emphasis in a content cell:
 * - `leading` / `regular` → title in Content/Primary (identical in Figma)
 * - `passive`            → title muted to Content/Secondary
 * - `none`               → Figma's value for every Misc (widget) cell: no
 *                          title emphasis. A content cell renders it like
 *                          `leading` (Figma has no None + text variant).
 * A cell with `misc` set always reports `data-priority="none"`, whatever
 * `priority` says (the cell then renders the centered widget).
 */
export type TableCellPriority = 'leading' | 'regular' | 'passive' | 'none';

/**
 * Figma "Misc" axis — selects an embedded trailing widget. `none` renders the
 * normal content cell (leading visual + title/description). Any other value
 * switches the cell to the centered misc layout and renders that widget with
 * its Figma-default content.
 */
export type TableCellMisc =
  | 'none'
  | 'button'
  | 'buttonGroup'
  | 'toggle'
  | 'rating'
  | 'progressBar'
  | 'statusBadge'
  | 'badgeGroup'
  | 'avatarGroup';

/** Figma "Border Direction" axis (labels map directly to the rendered edges). */
export type TableCellBorderDirection =
  | 'none'
  | 'top'
  | 'bottom'
  | 'top-left'
  | 'top-right'
  | 'bottom-left'
  | 'bottom-right'
  | 'full';

/**
 * Figma "Size" axis — row height. `xl` = X-Large, 64px, title + description;
 * `lg` = Large, 48px, title only (Figma pairs it with 32px leading avatars).
 */
export type TableCellSize = 'xl' | 'lg';

/**
 * Override bags for the design-system components rendered inside the embedded
 * "Misc" widgets. They live on `TableCellProps` and are threaded down into
 * the private `MiscWidget`, so callers can customise a nested child without
 * forking either component.
 */
export interface TableCellMiscOverrides {
  /** Overrides forwarded to the `<SkeuomorphicButton>` of the `button` widget
   *  (Figma "Skeuomorphic Buttons", node 8483:4869 — a plain icon button, no tooltip).
   *  @example <TableCell moreButtonProps={{ intent: 'brand' }} /> */
  moreButtonProps?: Partial<SkeuomorphicButtonProps> | undefined;
  /** Rows shown in the `button` widget's options menu when it's clicked.
   *  Defaults to Edit / Delete (matches the `buttonGroup` widget's own pair). */
  moreMenuItems?: TableCellMoreMenuItem[] | undefined;
  /** Accessible name for the `button` widget's options menu. */
  moreMenuAriaLabel?: string | undefined;
  /** Overrides forwarded to every `<Icon>` rendered by the misc widgets (the `buttonGroup` pair).
   *  @example <TableCell iconProps={{ size: 32, strokeWidth: 2 }} /> */
  iconProps?: Partial<IconProps> | undefined;
  /** Overrides forwarded to the Delete `<SkeuomorphicButton>` of the `buttonGroup` widget.
   *  @example <TableCell misc="buttonGroup" deleteButtonProps={{ onClick: remove, 'aria-label': 'Delete Arc' }} /> */
  deleteButtonProps?: Partial<SkeuomorphicButtonProps> | undefined;
  /** Overrides forwarded to the Edit `<SkeuomorphicButton>` of the `buttonGroup` widget.
   *  @example <TableCell misc="buttonGroup" editButtonProps={{ onClick: edit, 'aria-label': 'Edit Arc' }} /> */
  editButtonProps?: Partial<SkeuomorphicButtonProps> | undefined;
  /** Glyph of the second `buttonGroup` action. Defaults to Figma's `edit`
   *  pencil; pass e.g. `'share'` for a delete + share pair (website-blocks
   *  tables, design-approved). Rename the button with `editButtonProps['aria-label']`. */
  editIcon?: IconSource | undefined;
  /** Overrides forwarded to the `<Switch>` of the `toggle` widget (Figma
   *  default: Off). Name it by purpose and row via `aria-label`.
   *  @example <TableCell switchToggleProps={{ 'aria-label': 'Share Q3 report', defaultChecked: true }} /> */
  switchToggleProps?: Partial<SwitchProps> | undefined;
  /** Overrides forwarded to the `<AvatarGroup>` of the `avatarGroup` widget.
   *  @example <TableCell avatarGroupProps={{ max: 4, showMore: true }} /> */
  avatarGroupProps?: Partial<AvatarGroupProps> | undefined;
  /** Star value (0–5, halves allowed) of the `rating` widget. Defaults to Figma's `5`. */
  rating?: number | undefined;
}

export interface TableCellProps
  extends Omit<HTMLAttributes<HTMLElement>, 'title' | 'children'>,
    TableCellMiscOverrides {
  /** Figma "Size" axis. Defaults to `'xl'` (64px). */
  size?: TableCellSize;
  /** Figma "State" axis. Defaults to `'default'`. Body rows inside `<Table>`
   *  also get the Hover look on real pointer hover. */
  state?: TableCellState;
  /** Figma "Priority" axis. Defaults to `'leading'`. */
  priority?: TableCellPriority;
  /** Figma "Misc" axis — embedded widget. Defaults to `'none'` (content cell). */
  misc?: TableCellMisc;
  /** Figma "Border Direction" axis. Defaults to `'none'`. */
  borderDirection?: TableCellBorderDirection;
  /** Leading visual for content cells (Avatar, Icon chip, Checkbox, Radio …). */
  leading?: ReactNode;
  /** Primary text (Figma "editTitle"). Truncates
   *  with an ellipsis; string titles get a native tooltip with the full text. */
  title?: ReactNode;
  /** Secondary text (Figma "editDescription"). Rendered at `size="xl"` only. */
  description?: ReactNode;
  /** Plain body text (Figma Projects / Compact "Description" column): 14px
   *  Regular, secondary colour, wraps to 2 lines (1 at `size="lg"`).
   *  Replaces the title + description block. */
  bodyText?: ReactNode;
  /** Content alignment (e.g. `'end'` for numeric columns). Defaults to `'start'`. */
  align?: TableCellAlign;
  /** ARIA role for the cell. Defaults to `'cell'`. */
  role?: string;
  /** Column name shown before the value when `<Table mobileLayout="cards">`
   *  stacks rows into cards on phones (hidden otherwise; `aria-hidden`, the
   *  header cell still names the column). Omit it for the card's head cell. */
  columnLabel?: ReactNode;
}

/** Physical edges Figma paints for each named Border Direction variant. */
const BORDER_EDGES: Record<
  TableCellBorderDirection,
  { top?: boolean; right?: boolean; bottom?: boolean; left?: boolean }
> = {
  none: {},
  top: { top: true },
  bottom: { bottom: true },
  'top-left': { top: true, left: true },
  'top-right': { top: true, right: true },
  'bottom-left': { bottom: true, left: true },
  'bottom-right': { bottom: true, right: true },
  full: { top: true, right: true, bottom: true, left: true },
};

/** Figma star glyph (24×24 viewBox), used by the Rating misc widget. */
const STAR_PATH =
  'M12 1.5L15.09 7.75L21.99 8.76L16.99 13.62L18.17 20.5L12 17.25L5.83 20.5L7.01 13.62L2.01 8.76L8.91 7.75Z';

type StarFill = 'full' | 'half' | 'empty';

/** Fill of each of the 5 stars for a 0–5 value (halves rounded down to .5). */
function ratingStars(value: number): StarFill[] {
  const v = Math.max(0, Math.min(5, value));
  return Array.from({ length: 5 }, (_, i) =>
    v >= i + 1 ? 'full' : v >= i + 0.5 ? 'half' : 'empty',
  );
}

/** Rating widget — 5 stars (#ff9000), Figma default 5 full; halves supported. */
function RatingMisc({ value = 5 }: { value?: number | undefined }) {
  const gid = useId().replace(/[:]/g, '');
  const stars = ratingStars(value);
  return (
    <span
      className={styles.rating}
      role="img"
      aria-label={`Rated ${Math.max(0, Math.min(5, value))} out of 5`}
    >
      {stars.map((fill, i) => (
        <svg key={i} width={24} height={24} viewBox="0 0 24 24" aria-hidden focusable="false">
          {fill === 'half' && (
            <linearGradient id={gid}>
              {/* token: tableRowCell.misc.ratingStarFill — Warning/Surface/Base */}
              <stop offset="50%" stopColor="#ff9000" />
              <stop offset="50%" stopColor="var(--orvain-color-surface-light)" />
            </linearGradient>
          )}
          <path
            d={STAR_PATH}
            fill={fill === 'full' ? '#ff9000' : fill === 'half' ? `url(#${gid})` : 'var(--orvain-color-surface-light)'}
            stroke="#ff9000" /* tableRowCell.misc.ratingStarFill */
            strokeWidth={2.5} /* tableRowCell.misc.ratingStarCorner — rounds the points */
            strokeLinejoin="round"
            strokeLinecap="round"
          />
        </svg>
      ))}
    </span>
  );
}

/** Figma "Icons/more-vertical" glyph — three outlined dots
 *  on a 12-unit viewBox, 0.8 stroke. Scoped to this widget (not the shared
 *  `Icon` registry) so the global icon set stays untouched. */
function MoreVerticalGlyph() {
  return (
    <svg width={20} height={20} viewBox="0 0 12 12" fill="none" aria-hidden focusable="false">
      <path
        d="M5.5 3C5.5 3.27614 5.72385 3.5 6 3.5C6.27615 3.5 6.5 3.27614 6.5 3C6.5 2.72386 6.27615 2.5 6 2.5C5.72385 2.5 5.5 2.72386 5.5 3Z"
        stroke="currentColor"
        strokeWidth={0.8}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M5.5 6C5.5 6.27615 5.72385 6.5 6 6.5C6.27615 6.5 6.5 6.27615 6.5 6C6.5 5.72385 6.27615 5.5 6 5.5C5.72385 5.5 5.5 5.72385 5.5 6Z"
        stroke="currentColor"
        strokeWidth={0.8}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M5.5 9C5.5 9.27615 5.72385 9.5 6 9.5C6.27615 9.5 6.5 9.27615 6.5 9C6.5 8.72385 6.27615 8.5 6 8.5C5.72385 8.5 5.5 8.72385 5.5 9Z"
        stroke="currentColor"
        strokeWidth={0.8}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** Figma "checkmark-badge-01" seal (24×24 viewBox): green seal + white check. */
const SEAL_PATH =
  'M8.603 3.799A4.49 4.49 0 0112 2.25c1.357 0 2.573.6 3.397 1.549a4.49 4.49 0 013.498 1.307 4.491 4.491 0 011.307 3.497A4.49 4.49 0 0121.75 12a4.49 4.49 0 01-1.549 3.397 4.491 4.491 0 01-1.307 3.497 4.491 4.491 0 01-3.497 1.307A4.49 4.49 0 0112 21.75a4.49 4.49 0 01-3.397-1.549 4.49 4.49 0 01-3.498-1.306 4.491 4.491 0 01-1.307-3.498A4.49 4.49 0 012.25 12c0-1.357.6-2.573 1.549-3.397a4.49 4.49 0 011.307-3.497 4.49 4.49 0 013.497-1.307z';
const SEAL_CHECK_PATH =
  'M15.61 10.186a.75.75 0 10-1.22-.872l-3.236 4.53L9.53 12.22a.75.75 0 00-1.06 1.06l2.25 2.25a.75.75 0 001.14-.094z';

/** Status Badge widget — Figma Badges [1.0] (outline + colored seal, "Completed"). */
function StatusBadgeMisc() {
  return (
    <span className={styles.statusBadge}>
      <svg
        className={styles.statusBadgeIcon}
        viewBox="0 0 24 24"
        aria-hidden
        focusable="false"
      >
        {/* Success/Content/Default seal with a white check carved on top. */}
        <path d={SEAL_PATH} fill="#229a14" />
        <path d={SEAL_CHECK_PATH} fill="#ffffff" />
      </svg>
      <span className={styles.statusBadgeLabel}>Completed</span>
    </span>
  );
}

/** Progress Bar widget — 80% fill, Brand/Surface/Base on a Soft track. */
function ProgressBarMisc() {
  return (
    <span className={styles.progress}>
      <span
        className={styles.progressTrack}
        role="progressbar"
        aria-label="Progress"
        aria-valuenow={80}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        <span className={styles.progressFill} />
      </span>
      <span className={styles.progressLabel}>80%</span>
    </span>
  );
}

/**
 * The `button` misc widget — Figma "Skeuomorphic Buttons" (node 8483:4869)
 * opening a floating options menu of `DropdownMenuItem` rows. Follows the same
 * WAI-ARIA menu-button pattern as `Dropdown`: `aria-haspopup`/`aria-expanded`
 * on the trigger, outside-click + Escape to dismiss, and the menu closes
 * after a row is selected.
 */
function MoreOptionsButton({
  items = [],
  'aria-label': ariaLabel = 'More options',
  buttonProps,
}: {
  items?: TableCellMoreMenuItem[] | undefined;
  'aria-label'?: string | undefined;
  buttonProps?: Partial<SkeuomorphicButtonProps> | undefined;
}) {
  const generatedId = useId();
  const menuId = `${generatedId}-trc-menu`;
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLSpanElement | null>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const menuRef = useRef<HTMLDivElement | null>(null);
  const { present } = usePresence(open, menuRef);
  const close = useCallback(() => setOpen(false), []);
  const closeAndRefocusTrigger = useCallback(() => {
    close();
    triggerRef.current?.focus();
  }, [close]);

  // The cell is `overflow: clip` and the table scrolls, so the menu sits in
  // the top layer: 8px under the button, end-aligned, flipping above it when
  // there is no room below.
  useFloating({ open: present, anchor: triggerRef, floating: menuRef, offset: 8, align: 'end', rtl: false });

  // Move focus into the menu per the WAI-ARIA menu-button pattern.
  useEffect(() => {
    if (open) menuRef.current?.querySelector<HTMLElement>('[role^="menuitem"]')?.focus();
  }, [open]);

  useDismiss({
    open,
    ignore: [rootRef],
    onDismiss: (reason) => (reason === 'escape' ? closeAndRefocusTrigger() : close()),
  });

  function onMenuKeyDown(e: ReactKeyboardEvent<HTMLDivElement>) {
    if (e.key === 'Tab') {
      // APG menu button: Tab closes the menu; focus continues from the trigger.
      closeAndRefocusTrigger();
      return;
    }
    // Arrows (wrapping), Home / End and typeahead over the menu's items.
    if (menuRef.current) handleMenuKeydown(e.nativeEvent, menuRef.current);
  }

  return (
    <span ref={rootRef} className={styles.moreMenuRoot}>
      <SkeuomorphicButton
        ref={triggerRef}
        onlyIcon
        variant="tertiary"
        aria-label={ariaLabel}
        style={ROW_ACTION_BUTTON_STYLE}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={open ? menuId : undefined}
        onClick={() => setOpen((v) => !v)}
        {...buttonProps}
      >
        {/* Figma's own more-vertical glyph, #6D6D6D (CSS). */}
        <MoreVerticalGlyph />
      </SkeuomorphicButton>

      {present && (
        <div
          ref={menuRef}
          id={menuId}
          role="menu"
          tabIndex={-1}
          aria-label={ariaLabel}
          className={clsx(floatingClass, styles.moreMenu)}
          onKeyDown={onMenuKeyDown}
        >
          {items.map((item, i) => (
            <DropdownMenuItem
              key={item.key ?? i}
              label={item.label}
              showSubLabel={false}
              showLeading={false}
              showCheckbox={false}
              tabIndex={-1}
              onClick={() => {
                item.onSelect?.();
                closeAndRefocusTrigger();
              }}
            />
          ))}
        </div>
      )}
    </span>
  );
}

/** Renders the embedded Figma "Misc" widget for the centered misc layout. */
function MiscWidget({
  misc,
  moreButtonProps,
  moreMenuItems,
  moreMenuAriaLabel,
  iconProps,
  deleteButtonProps,
  editButtonProps,
  editIcon,
  switchToggleProps,
  avatarGroupProps,
  rating,
}: { misc: Exclude<TableCellMisc, 'none'> } & TableCellMiscOverrides) {
  switch (misc) {
    case 'button':
      return (
        <MoreOptionsButton
          items={moreMenuItems}
          aria-label={moreMenuAriaLabel}
          buttonProps={moreButtonProps}
        />
      );
    case 'buttonGroup':
      // Figma: two separate 28px tertiary icon buttons (20px glyphs, gap 8),
      // the same "Skeuomorphic Buttons" instance as the More widget.
      return (
        <span className={styles.actionButtons}>
          <SkeuomorphicButton
            onlyIcon
            variant="tertiary"
            aria-label="Delete"
            style={ROW_ACTION_BUTTON_STYLE}
            {...deleteButtonProps}
          >
            <IconBase icon={iconTrash} size={20} aria-hidden {...iconProps} />
          </SkeuomorphicButton>
          <SkeuomorphicButton
            onlyIcon
            variant="tertiary"
            aria-label="Edit"
            style={ROW_ACTION_BUTTON_STYLE}
            {...editButtonProps}
          >
            <IconBase icon={editIcon ?? iconEdit} size={20} aria-hidden {...iconProps} />
          </SkeuomorphicButton>
        </span>
      );
    case 'toggle':
      // Figma default: Off. Track size is pinned from the cell's CSS.
      return <Switch intent="brand" aria-label="Toggle" {...switchToggleProps} />;
    case 'rating':
      return <RatingMisc value={rating} />;
    case 'progressBar':
      return <ProgressBarMisc />;
    case 'statusBadge':
      return <StatusBadgeMisc />;
    case 'badgeGroup':
      return (
        <span className={styles.badgeGroup}>
          <span className={clsx(styles.gbBadge, styles.gbBadgeBlue)}>Badge</span>
          <span className={clsx(styles.gbBadge, styles.gbBadgePurple)}>Badge</span>
          <span className={clsx(styles.gbBadge, styles.gbBadgeNeutral)}>+4</span>
        </span>
      );
    case 'avatarGroup':
      return (
        <AvatarGroup
          max={4}
          avatars={Array.from({ length: 13 }, (_, i) => ({
            variant: 'image' as const,
            persona: avatarPersonasList[i % avatarPersonasList.length]!.id,
            showOnlineStatus: true,
          }))}
          size={24}
          {...avatarGroupProps}
        />
      );
  }
}

export const TableCell = forwardRef<HTMLElement, TableCellProps>(
  (
    {
      size = 'xl',
      state = 'default',
      priority = 'leading',
      misc = 'none',
      borderDirection = 'none',
      leading,
      title,
      description,
      bodyText,
      align = 'start',
      role = 'cell',
      columnLabel,
      className,
      moreButtonProps,
      moreMenuItems,
      moreMenuAriaLabel,
      iconProps,
      deleteButtonProps,
      editButtonProps,
      editIcon,
      // Deprecated no-ops, kept out of `rest` so they don't reach the DOM.
      switchToggleProps,
      avatarGroupProps,
      rating = 5,
      ...rest
    },
    ref,
  ) => {
    // A `<td>` inside `<Table>`, a `role="cell"` `<div>` elsewhere.
    const Tag = useInTableRow() ? 'td' : 'div';
    const isMisc = misc !== 'none';
    const edges = BORDER_EDGES[borderDirection];
    const showDescription = description != null && description !== '';

    return (
      <Tag
        ref={ref as never}
        role={role}
        className={clsx(
          styles.root,
          state === 'hover' && styles.stateHover,
          priority === 'passive' && styles.priorityPassive,
          isMisc && styles.misc,
          className,
        )}
        data-size={size}
        data-state={state}
        data-priority={isMisc ? 'none' : priority}
        data-misc={misc}
        data-align={align}
        data-border-direction={borderDirection}
        data-border-top={edges.top || undefined}
        data-border-right={edges.right || undefined}
        data-border-bottom={edges.bottom || undefined}
        data-border-left={edges.left || undefined}
        {...rest}
      >
        {columnLabel != null && (
          <span className={styles.cardLabel} data-cell-label="" aria-hidden="true">
            {columnLabel}
          </span>
        )}
        {isMisc ? (
          <MiscWidget
            misc={misc}
            {...{
              moreButtonProps,
              moreMenuItems,
              moreMenuAriaLabel,
              iconProps,
              deleteButtonProps,
              editButtonProps,
              editIcon,
              switchToggleProps,
              avatarGroupProps,
              rating,
            }}
          />
        ) : (
          <>
            {leading != null && <span className={styles.leading}>{leading}</span>}
            {bodyText != null ? (
              <span className={styles.bodyText}>{bodyText}</span>
            ) : (
              <span className={styles.text}>
                <span
                  className={styles.title}
                  title={typeof title === 'string' ? title : undefined}
                >
                  {title}
                </span>
                {showDescription && (
                  <span className={styles.description}>{description}</span>
                )}
              </span>
            )}
          </>
        )}
      </Tag>
    );
  },
);

TableCell.displayName = 'TableCell';
