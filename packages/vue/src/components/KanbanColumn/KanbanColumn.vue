<script lang="ts">
import columnStyles from '@orvain/styles/components/KanbanColumn/KanbanColumn.module.css';

/** The class names the shared drag code (`attachTaskBoardDrag`) needs from the column. */
export const kanbanColumnDragClasses = {
  placeholder: columnStyles.placeholder!,
  over: columnStyles.over!,
  hot: columnStyles.hot!,
} as const;
</script>

<script setup lang="ts">
import { clsx } from 'clsx';
import Text from '../Text/Text.vue';
import type { KanbanCardRadius } from '../KanbanCard';
import styles from '@orvain/styles/components/KanbanColumn/KanbanColumn.module.css';

/**
 * KanbanColumn: one column of a board. A header (glyph, title, count, actions), an optional line
 * under it, the list of Kanban Cards with a one-line empty state, and a footer (the add row, or a
 * draft card). It also draws the drop placeholder and the tint while a card is dragged over it.
 * Used by the Task board and the Deal board.
 */
/** `plain`: no fill (the board's frame shows). `filled`: a soft grey fill. `outlined`: the grey fill with a hairline. `divided`: no fill, a hairline between columns. */
export type KanbanColumnLook = 'plain' | 'filled' | 'outlined' | 'divided';

export interface KanbanColumnProps {
  /** The column's id for the shared drag code (`data-tb-col` on the column, `data-tb-list` on the list). */
  columnId?: string | undefined;
  /** Default `plain`. */
  look?: KanbanColumnLook | undefined;
  /** The column's name. The `title` slot can hold richer words. */
  title?: string | undefined;
  /** The id of the heading (the column is labelled by it). */
  titleId?: string | undefined;
  /** The heading's level. Default 3. */
  headingLevel?: 2 | 3 | 4 | 5 | undefined;
  /** A class for the header (a block can size it or hide parts of it on a phone). */
  headerClassName?: string | undefined;
  /** The name of the list for screen readers. Default: `title`. */
  listLabel?: string | undefined;
  /** The column's status, written on the list as `data-status` (a block can colour by it). */
  status?: string | undefined;
  /** A class for the list. */
  listClassName?: string | undefined;
  /** The one line shown while the column has no cards. Also a slot. */
  empty?: string | undefined;
  /** The corner of the cards in this column, so the drop placeholder matches. Default `lg`. */
  cardRadius?: KanbanCardRadius | undefined;
}

const props = withDefaults(defineProps<KanbanColumnProps>(), {
  columnId: undefined,
  look: 'plain',
  title: undefined,
  titleId: undefined,
  headingLevel: 3,
  headerClassName: undefined,
  listLabel: undefined,
  status: undefined,
  listClassName: undefined,
  empty: undefined,
  cardRadius: 'lg',
});
defineSlots<{
  /** The cards. */
  default?(): unknown;
  /** Replaces `title`. */
  title?(): unknown;
  /** In front of the title: a status or stage glyph. */
  glyph?(): unknown;
  /** After the title: how many cards (a Badge, a count pill). */
  count?(): unknown;
  /** At the end of the header: the add button, a menu. */
  headerEnd?(): unknown;
  /** A line under the header: a total, a limit warning. */
  summary?(): unknown;
  /** Above the list: a draft card at the top. */
  top?(): unknown;
  /** Replaces `empty`. */
  empty?(): unknown;
  /** A small button after the empty line ("Show all"). */
  emptyAction?(): unknown;
  /** Under the list: the Kanban Add Row, or a draft card. */
  footer?(): unknown;
}>();
</script>

<template>
  <section
    :class="
      clsx(
        styles.column,
        props.look === 'filled' && styles.filled,
        props.look === 'outlined' && styles.outlined,
        props.look === 'divided' && styles.divided,
        props.cardRadius === 'lgPlus' && styles.radiusLgPlus,
      )
    "
    :data-tb-col="props.columnId"
    :aria-labelledby="props.titleId"
  >
    <header :class="clsx(styles.head, props.headerClassName)">
      <slot name="glyph" />
      <component :is="`h${props.headingLevel}`" :id="props.titleId" :class="styles.title">
        <slot name="title">{{ props.title }}</slot>
      </component>
      <slot name="count" />
      <span :class="styles.spacer" />
      <slot name="headerEnd" />
    </header>
    <slot name="summary" />
    <slot name="top" />
    <div
      :class="clsx(styles.list, props.listClassName)"
      :data-tb-list="props.columnId"
      :data-status="props.status"
      role="list"
      :aria-label="props.listLabel ?? props.title"
    >
      <slot />
      <div v-if="$slots.empty || props.empty != null" :class="styles.empty">
        <Text as="span" size="inherit" weight="inherit" leading="inherit" tone="inherit" family="inherit" numeric :class="styles.emptyText">
          <slot name="empty">{{ props.empty }}</slot>
        </Text>
        <span v-if="$slots.emptyAction" :class="styles.emptyAction"><slot name="emptyAction" /></span>
      </div>
    </div>
    <slot name="footer" />
  </section>
</template>
