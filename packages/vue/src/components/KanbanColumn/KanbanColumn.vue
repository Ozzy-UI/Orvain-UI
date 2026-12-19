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
import Badge from '../Badge/Badge.vue';
import Text from '../Text/Text.vue';
import EmptyState from '../blocks/state/EmptyState/EmptyState.vue';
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
  /** How many cards, drawn as a soft Badge. The `count` slot replaces it. */
  count?: number | string | undefined;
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
  count: undefined,
});
defineSlots<{
  /** The cards. */
  default?(): unknown;
  /** Replaces `title`. */
  title?(): unknown;
  /** In front of the title: a status or stage glyph. */
  glyph?(): unknown;
  /** After the title: how many cards (replaces `count`). */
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
      )
    "
    :data-tb-col="props.columnId"
    :aria-labelledby="props.titleId"
  >
    <header :class="clsx(styles.head, props.headerClassName)">
      <slot name="glyph" />
      <component :is="`h${props.headingLevel}`" :id="props.titleId" :class="styles.title">
        <slot name="title">
          <Text as="span" truncate full-text-on-hover size="inherit" weight="inherit" leading="inherit" tone="inherit" family="inherit">{{ props.title }}</Text>
        </slot>
      </component>
      <slot name="count">
        <Badge v-if="props.count != null" appearance="soft" intent="neutral" size="2xs" pill>{{ props.count }}</Badge>
      </slot>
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
      <EmptyState v-if="$slots.empty || props.empty != null" line compact illustration="tasks-filled-floor" :class="styles.empty">
        <template #title>
          <slot name="empty">{{ props.empty }}</slot>
          <template v-if="$slots.emptyAction">
            {{ ' ' }}<span aria-hidden="true">·</span> <slot name="emptyAction" />
          </template>
        </template>
      </EmptyState>
    </div>
    <slot name="footer" />
  </section>
</template>
