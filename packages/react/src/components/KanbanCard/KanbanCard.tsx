import { forwardRef, type FormHTMLAttributes, type HTMLAttributes, type ReactNode, type Ref } from 'react';
import { clsx } from 'clsx';
import { iconGripVertical } from '@orvain/icons';
import { IconBase } from '../Icon/IconBase';
import styles from '@orvain/styles/components/KanbanCard/KanbanCard.module.css';

/**
 * KanbanCard: the card a board moves around. It draws the surface (fill, top highlight, resting
 * lift), the hover tint, the focus ring, the picked-up and finished states, the blocked hatch, the
 * cover, the quick actions pill with its touch grip, and the slim line on the bottom edge. What is
 * written on the card is the caller's. Used by the Task board and the Deal board.
 */
/** The corner: `lg` 12 (compact cards), `lgPlus` 14 (roomier cards). */
export type KanbanCardRadius = 'lg' | 'lgPlus';
/** `raised`: a white card with a resting lift. `tinted`: a flat grey card for a white board. */
export type KanbanCardSurface = 'raised' | 'tinted';
/** Where the quick actions pill sits: the top or the bottom right corner. */
export type KanbanCardActionsPlacement = 'top' | 'bottom';

/** The class names the shared drag code (`attachTaskBoardDrag`) needs from the card. */
export const kanbanCardDragClasses = {
  layer: styles.layer!,
  ghost: styles.ghost!,
  tilt: styles.tilt!,
  small: styles.small!,
  source: styles.source!,
  dragging: styles.dragging!,
} as const;

export interface KanbanCardProps extends HTMLAttributes<HTMLElement>, Pick<FormHTMLAttributes<HTMLFormElement>, 'autoComplete' | 'noValidate'> {
  /** The element: a `div` (default), or a `form` for a draft card you type into. */
  as?: 'div' | 'form' | 'article' | 'li' | undefined;
  /** The card's id for the shared drag code (`data-tb-card`). Leave it out on a card that does not move. */
  cardId?: string | undefined;
  /** Default `lg`. */
  radius?: KanbanCardRadius | undefined;
  /** Default `raised`. */
  surface?: KanbanCardSurface | undefined;
  /** A finished card (done, won): flat, no highlight and no lift. */
  quiet?: boolean | undefined;
  /** Picked up with the keyboard: a ring, a deep shadow and a slight scale. */
  lifted?: boolean | undefined;
  /** A hatched left edge: the card is blocked. */
  blocked?: boolean | undefined;
  /** A card you type into: text can be selected, no grab cursor, no hover tint; the ring shows while a field inside has focus. */
  draft?: boolean | undefined;
  /** The card pads and stacks its content itself (12 / 14px, 6px apart). Leave it off when the content brings its own layout. */
  padded?: boolean | undefined;
  /** An image across the top that bleeds to the edges and fades into the card. */
  cover?: ReactNode | undefined;
  /** The quick actions (Icon Buttons, menus): a tiny pill shown on hover or focus. Mark the ones touch can do without with `data-kanban-optional`. */
  actions?: ReactNode | undefined;
  /** The name of the quick actions group. */
  actionsLabel?: string | undefined;
  /** Default `top`. */
  actionsPlacement?: KanbanCardActionsPlacement | undefined;
  /** The drag handle shown inside the actions on touch screens. Default on. */
  grip?: boolean | undefined;
  /** A slim line flush with the bottom edge: a Progress Bar or a segmented line. */
  edge?: ReactNode | undefined;
}

export const KanbanCard = forwardRef<HTMLElement, KanbanCardProps>(function KanbanCard(
  {
    as = 'div',
    cardId,
    radius = 'lg',
    surface = 'raised',
    quiet = false,
    lifted = false,
    blocked = false,
    draft = false,
    padded = false,
    cover,
    actions,
    actionsLabel,
    actionsPlacement = 'top',
    grip = true,
    edge,
    className,
    children,
    ...rest
  },
  ref,
) {
  const Tag = as as 'div';
  return (
    <Tag
      ref={ref as Ref<HTMLDivElement>}
      className={clsx(styles.card, radius === 'lgPlus' && styles.radiusLgPlus, surface === 'tinted' && styles.tinted, className)}
      {...(cardId !== undefined ? { 'data-tb-card': cardId } : {})}
      data-quiet={quiet ? '' : undefined}
      data-lifted={lifted ? '' : undefined}
      data-blocked={blocked ? '' : undefined}
      data-draft={draft ? '' : undefined}
      {...rest}
    >
      {cover != null && cover !== false && <span className={styles.cover}>{cover}</span>}
      {padded ? <div className={styles.body}>{children}</div> : children}
      {actions != null && actions !== false && (
        <div className={clsx(styles.actions, actionsPlacement === 'bottom' && styles.actionsBottom)} role="group" aria-label={actionsLabel}>
          {grip && (
            <span className={styles.grip} data-tb-grip="" aria-hidden="true">
              <IconBase icon={iconGripVertical} size={16} strokeWidth={1.6} />
            </span>
          )}
          {actions}
        </div>
      )}
      {edge != null && edge !== false && (
        <span className={styles.edge} aria-hidden="true">
          {edge}
        </span>
      )}
    </Tag>
  );
});
