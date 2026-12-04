<script lang="ts">
import cardStyles from '@orvain/styles/components/KanbanCard/KanbanCard.module.css';

/** The class names the shared drag code (`attachTaskBoardDrag`) needs from the card. */
export const kanbanCardDragClasses = {
  layer: cardStyles.layer!,
  ghost: cardStyles.ghost!,
  tilt: cardStyles.tilt!,
  small: cardStyles.small!,
  source: cardStyles.source!,
  dragging: cardStyles.dragging!,
} as const;
</script>

<script setup lang="ts">
import { clsx } from 'clsx';
import { iconGripVertical } from '@orvain/icons';
import IconBase from '../Icon/IconBase.vue';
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

export interface KanbanCardProps {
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
  /** The name of the quick actions group. */
  actionsLabel?: string | undefined;
  /** Default `top`. */
  actionsPlacement?: KanbanCardActionsPlacement | undefined;
  /** The drag handle shown inside the actions on touch screens. Default on. */
  grip?: boolean | undefined;
}

const props = withDefaults(defineProps<KanbanCardProps>(), {
  as: 'div',
  cardId: undefined,
  radius: 'lg',
  surface: 'raised',
  quiet: false,
  lifted: false,
  blocked: false,
  draft: false,
  padded: false,
  actionsLabel: undefined,
  actionsPlacement: 'top',
  grip: true,
});
defineSlots<{
  /** What is written on the card. */
  default?(): unknown;
  /** An image across the top that bleeds to the edges and fades into the card. */
  cover?(): unknown;
  /** The quick actions (Icon Buttons, menus): a tiny pill shown on hover or focus. Mark the ones touch can do without with `data-kanban-optional`. */
  actions?(): unknown;
  /** A slim line flush with the bottom edge: a Progress Bar or a segmented line. */
  edge?(): unknown;
}>();
</script>

<template>
  <component
    :is="props.as"
    :class="clsx(styles.card, props.radius === 'lgPlus' && styles.radiusLgPlus, props.surface === 'tinted' && styles.tinted)"
    :data-tb-card="props.cardId"
    :data-quiet="props.quiet ? '' : undefined"
    :data-lifted="props.lifted ? '' : undefined"
    :data-blocked="props.blocked ? '' : undefined"
    :data-draft="props.draft ? '' : undefined"
  >
    <span v-if="$slots.cover" :class="styles.cover"><slot name="cover" /></span>
    <div v-if="props.padded" :class="styles.body"><slot /></div>
    <slot v-else />
    <div v-if="$slots.actions" :class="clsx(styles.actions, props.actionsPlacement === 'bottom' && styles.actionsBottom)" role="group" :aria-label="props.actionsLabel">
      <span v-if="props.grip" :class="styles.grip" data-tb-grip="" aria-hidden="true">
        <IconBase :icon="iconGripVertical" :size="16" :stroke-width="1.6" />
      </span>
      <slot name="actions" />
    </div>
    <span v-if="$slots.edge" :class="styles.edge" aria-hidden="true"><slot name="edge" /></span>
  </component>
</template>
