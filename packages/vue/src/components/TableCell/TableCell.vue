<script setup lang="ts">
import { computed, ref, useId, useSlots } from 'vue';
import { clsx } from 'clsx';
import IconBase from '../Icon/IconBase.vue';
import type { IconProps } from '../Icon/Icon.vue';
import { iconEdit, iconTrash } from '@orvain/icons';
import type { IconSource } from '@orvain/icons';
import MoreOptionsButton, { type TableCellMoreMenuItem } from './MoreOptionsButton.vue';
import { SkeuomorphicButton, type SkeuomorphicButtonProps } from '../SkeuomorphicButton';
import { Switch, type SwitchProps } from '../Switch';
import { AvatarGroup, type AvatarGroupProps } from '../AvatarGroup';
import { avatarPersonasList } from '../Avatar';
import { useInTableRow } from '../Table/tableContext';
import type { TableCellAlign } from '../TableHeaderCell';
import { ROW_ACTION_BUTTON_STYLE } from './rowActionButton';
import styles from '@orvain/styles/components/TableCell/TableCell.module.css';

const avatarGroupMembers = Array.from({ length: 13 }, (_, i) => ({
  variant: 'image' as const,
  persona: avatarPersonasList[i % avatarPersonasList.length]!.id,
  showOnlineStatus: true,
}));

/**
 * Figma "Size" axis — row height. `xl` = X-Large, 64px, title + description;
 * `lg` = Large, 48px, title only (Figma pairs it with 32px leading avatars).
 */
export type TableCellSize = 'xl' | 'lg';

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

export interface TableCellProps {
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
  /** Primary text (Figma "editTitle"). Truncates
   *  with an ellipsis and gets a native tooltip with the full text. */
  title?: string;
  /** Secondary text (Figma "editDescription"). Rendered at `size="xl"` only. */
  description?: string;
  /** Plain body text (Figma Projects / Compact "Description" column): 14px
   *  Regular, secondary colour, wraps to 2 lines (1 at `size="lg"`).
   *  Replaces the title + description block. Also available as a slot. */
  bodyText?: string;
  /** Content alignment (e.g. `'end'` for numeric columns). Defaults to `'start'`. */
  align?: TableCellAlign;
  /** ARIA role for the cell. Defaults to `'cell'`. */
  role?: string;
  /** Column name shown before the value when `<Table mobile-layout="cards">`
   *  stacks rows into cards on phones (hidden otherwise; `aria-hidden`, the
   *  header cell still names the column). Omit it for the card's head cell. */
  columnLabel?: string;
  /** Rows shown in the `button` widget's options menu when it's clicked.
   *  Defaults to Edit / Delete (matches the `buttonGroup` widget's own pair). */
  moreMenuItems?: TableCellMoreMenuItem[];
  /** Accessible name for the `button` widget's options menu. */
  moreMenuAriaLabel?: string;
  /** Overrides forwarded onto the `button` widget's trigger `SkeuomorphicButton`. */
  moreButtonProps?: Partial<SkeuomorphicButtonProps>;
  /** Overrides forwarded to every `<Icon>` rendered by the misc widgets (the `buttonGroup` pair).
   *  @example <TableCell :icon-props="{ size: 32, strokeWidth: 2 }" /> */
  iconProps?: Partial<IconProps>;
  /** Overrides forwarded onto the `buttonGroup` widget's Delete `SkeuomorphicButton`
   *  (e.g. `{ 'aria-label': 'Delete Arc', onClick }`). */
  deleteButtonProps?: Partial<SkeuomorphicButtonProps>;
  /** Overrides forwarded onto the `buttonGroup` widget's Edit `SkeuomorphicButton`. */
  editButtonProps?: Partial<SkeuomorphicButtonProps>;
  /** Glyph of the second `buttonGroup` action. Defaults to Figma's `edit`
   *  pencil; pass e.g. `'share'` for a delete + share pair (website-blocks
   *  tables, design-approved). Rename the button with `editButtonProps['aria-label']`. */
  editIcon?: IconSource;
  /** Overrides forwarded onto the `toggle` widget's `Switch` (Figma
   *  default: Off). Name it by purpose and row via `aria-label`. */
  switchToggleProps?: Partial<SwitchProps>;
  /** Overrides forwarded to the `<AvatarGroup>` of the `avatarGroup` widget.
   *  @example <TableCell :avatar-group-props="{ max: 4, showMore: true }" /> */
  avatarGroupProps?: Partial<AvatarGroupProps>;
  /** Star value (0–5, halves allowed) of the `rating` widget. Defaults to Figma's `5`. */
  rating?: number;
}

const props = withDefaults(defineProps<TableCellProps>(), {
  size: 'xl',
  state: 'default',
  priority: 'leading',
  misc: 'none',
  borderDirection: 'none',
  align: 'start',
  role: 'cell',
  rating: 5,
});

defineSlots<{
  /** Leading visual (Avatar, Icon chip, Checkbox, Radio …) for content cells. */
  leading?: () => unknown;
  /** Override the title text with rich content. */
  title?: () => unknown;
  /** Override the description text with rich content. */
  description?: () => unknown;
  /** Rich plain body text — see the `bodyText` prop. */
  bodyText?: () => unknown;
  /** Overrides `columnLabel`. */
  columnLabel?: () => unknown;
}>();
const slots = useSlots();

/** A `<td>` inside `<Table>`, a `role="cell"` `<div>` elsewhere. */
const inTableRow = useInTableRow();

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
const ratingGradientId = `trc-star-${useId()}`;

/** Rating widget — clamped value and the fill of each of the 5 stars. */
const ratingValue = computed(() => Math.max(0, Math.min(5, props.rating)));
const ratingStars = computed(() =>
  Array.from({ length: 5 }, (_, i) =>
    ratingValue.value >= i + 1 ? 'full' : ratingValue.value >= i + 0.5 ? 'half' : 'empty',
  ),
);
/** token: tableRowCell.misc.ratingStarFill — Warning/Surface/Base; empty = white. */
const STAR_FILL: Record<string, string> = {
  full: '#ff9000',
  half: `url(#${ratingGradientId})`,
  empty: 'var(--orvain-color-surface-light)',
};

/** Figma "checkmark-badge-01" seal (24×24 viewBox): green seal + white check. */
const SEAL_PATH =
  'M8.603 3.799A4.49 4.49 0 0112 2.25c1.357 0 2.573.6 3.397 1.549a4.49 4.49 0 013.498 1.307 4.491 4.491 0 011.307 3.497A4.49 4.49 0 0121.75 12a4.49 4.49 0 01-1.549 3.397 4.491 4.491 0 01-1.307 3.497 4.491 4.491 0 01-3.497 1.307A4.49 4.49 0 0112 21.75a4.49 4.49 0 01-3.397-1.549 4.49 4.49 0 01-3.498-1.306 4.491 4.491 0 01-1.307-3.498A4.49 4.49 0 012.25 12c0-1.357.6-2.573 1.549-3.397a4.49 4.49 0 011.307-3.497 4.49 4.49 0 013.497-1.307z';
const SEAL_CHECK_PATH =
  'M15.61 10.186a.75.75 0 10-1.22-.872l-3.236 4.53L9.53 12.22a.75.75 0 00-1.06 1.06l2.25 2.25a.75.75 0 001.14-.094z';

/**
 * Local state for the Misc `toggle` widget (Figma default: Off). Switch's
 * Vue prop `checked` is Boolean-typed, so Vue casts an absent value to `false`
 * (never `undefined`), which makes the component's uncontrolled path
 * unreachable here. Drive it as a controlled toggle via `v-model:checked` so
 * it stays interactive; `switchToggleProps` can take over (`checked` + handler).
 */
const miscToggle = ref(false);

const isMisc = computed(() => props.misc !== 'none');
const edges = computed(() => BORDER_EDGES[props.borderDirection]);
const showDescription = computed(
  () => !!slots.description || (props.description != null && props.description !== ''),
);
const showBodyText = computed(() => !!slots.bodyText || props.bodyText != null);

const rootClass = computed(() =>
  clsx(
    styles.root,
    props.state === 'hover' && styles.stateHover,
    props.priority === 'passive' && styles.priorityPassive,
    isMisc.value && styles.misc,
  ),
);
</script>

<template>
  <component
    :is="inTableRow ? 'td' : 'div'"
    :role="role"
    :class="rootClass"
    :data-size="size"
    :data-state="state"
    :data-priority="isMisc ? 'none' : priority"
    :data-misc="misc"
    :data-align="align"
    :data-border-direction="borderDirection"
    :data-border-top="edges.top || undefined"
    :data-border-right="edges.right || undefined"
    :data-border-bottom="edges.bottom || undefined"
    :data-border-left="edges.left || undefined"
  >
    <span v-if="columnLabel != null || slots.columnLabel" :class="styles.cardLabel" data-cell-label="" aria-hidden="true">
      <slot name="columnLabel">{{ columnLabel }}</slot>
    </span>
    <!-- ── Misc layout: embedded widget ─────────────────────── -->
    <template v-if="isMisc">
      <MoreOptionsButton
        v-if="misc === 'button'"
        :items="moreMenuItems"
        :aria-label="moreMenuAriaLabel"
        :button-props="moreButtonProps"
      />

      <!-- Figma: two separate 28px tertiary icon buttons (20px glyphs, gap 8),
           the same "Skeuomorphic Buttons" instance as the More widget. -->
      <span v-else-if="misc === 'buttonGroup'" :class="styles.actionButtons">
        <SkeuomorphicButton
          only-icon
          variant="tertiary"
          aria-label="Delete"
          :style="ROW_ACTION_BUTTON_STYLE"
          v-bind="deleteButtonProps"
        >
          <template #swapLeftIcon><IconBase :icon="iconTrash" :size="20" aria-hidden v-bind="iconProps ?? {}" /></template>
        </SkeuomorphicButton>
        <SkeuomorphicButton
          only-icon
          variant="tertiary"
          aria-label="Edit"
          :style="ROW_ACTION_BUTTON_STYLE"
          v-bind="editButtonProps"
        >
          <template #swapLeftIcon><IconBase :icon="editIcon ?? iconEdit" :size="20" aria-hidden v-bind="iconProps ?? {}" /></template>
        </SkeuomorphicButton>
      </span>

      <!-- Figma default: Off. Track size is pinned from the cell's CSS. -->
      <Switch
        v-else-if="misc === 'toggle'"
        v-model:checked="miscToggle"
        intent="brand"
        aria-label="Toggle"
        v-bind="switchToggleProps"
      />

      <span
        v-else-if="misc === 'rating'"
        :class="styles.rating"
        role="img"
        :aria-label="`Rated ${ratingValue} out of 5`"
      >
        <svg
          v-for="(fill, i) in ratingStars"
          :key="i"
          width="24"
          height="24"
          viewBox="0 0 24 24"
          aria-hidden
          focusable="false"
        >
          <linearGradient v-if="fill === 'half'" :id="ratingGradientId">
            <stop offset="50%" stop-color="#ff9000" />
            <stop offset="50%" stop-color="var(--orvain-color-surface-light)" />
          </linearGradient>
          <path
            :d="STAR_PATH"
            :fill="STAR_FILL[fill]"
            stroke="#ff9000"
            :stroke-width="2.5"
            stroke-linejoin="round"
            stroke-linecap="round"
          />
        </svg>
      </span>

      <span v-else-if="misc === 'progressBar'" :class="styles.progress">
        <span
          :class="styles.progressTrack"
          role="progressbar"
          aria-label="Progress"
          :aria-valuenow="80"
          :aria-valuemin="0"
          :aria-valuemax="100"
        >
          <span :class="styles.progressFill" />
        </span>
        <span :class="styles.progressLabel">80%</span>
      </span>

      <span v-else-if="misc === 'statusBadge'" :class="styles.statusBadge">
        <svg :class="styles.statusBadgeIcon" viewBox="0 0 24 24" aria-hidden>
          <path :d="SEAL_PATH" fill="#229a14" />
          <path :d="SEAL_CHECK_PATH" fill="#ffffff" />
        </svg>
        <span :class="styles.statusBadgeLabel">Completed</span>
      </span>

      <span v-else-if="misc === 'badgeGroup'" :class="styles.badgeGroup">
        <span :class="[styles.gbBadge, styles.gbBadgeBlue]">Badge</span>
        <span :class="[styles.gbBadge, styles.gbBadgePurple]">Badge</span>
        <span :class="[styles.gbBadge, styles.gbBadgeNeutral]">+4</span>
      </span>

      <AvatarGroup
        v-else-if="misc === 'avatarGroup'"
        :max="4"
        :avatars="avatarGroupMembers"
        :size="24"
        v-bind="avatarGroupProps ?? {}"
      />
    </template>

    <!-- ── Content layout: leading + title/description (or body text) ── -->
    <template v-else>
      <span v-if="$slots.leading" :class="styles.leading">
        <slot name="leading" />
      </span>
      <span v-if="showBodyText" :class="styles.bodyText">
        <slot name="bodyText">{{ bodyText }}</slot>
      </span>
      <span v-else :class="styles.text">
        <span :class="styles.title" :title="$slots.title ? undefined : title">
          <slot name="title">{{ title }}</slot>
        </span>
        <span v-if="showDescription" :class="styles.description">
          <slot name="description">{{ description }}</slot>
        </span>
      </span>
    </template>
  </component>
</template>
