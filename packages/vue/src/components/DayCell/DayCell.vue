<script setup lang="ts">
import { computed } from 'vue';
import { clsx } from 'clsx';
import { enCommon } from '@orvain/utils';
import { useMessages } from '../../internal/useMessages';
import VisuallyHidden from '../VisuallyHidden/VisuallyHidden.vue';
import styles from '@orvain/styles/components/DayCell/DayCell.module.css';

export type DayCellType = 'basic' | 'marked' | 'range' | 'today';
export type DayCellState = 'default' | 'hover' | 'active' | 'disabled';
/** Cell edge in px. Unset keeps 40 (or the size a parent calendar sets). */
export type DayCellSize = 32 | 36 | 40;

/** `cell` = the square/round day cell. `bar` = a wide 44px cell that fills its column
 *  (e.g. a month name). `tab` = a day of a week strip: weekday above the cell, a dot or
 *  a tiny progress bar under it. */
export type DayCellLook = 'cell' | 'bar' | 'tab';

/** How a selected (`active`) cell is announced: `pressed` (a toggle, `aria-pressed`, default) or `selected`
 *  (`aria-selected`, for a cell that is an option of a listbox, a tab or a grid cell: give it that `role`). */
export type DayCellSelection = 'pressed' | 'selected';

export interface DayCellProps {
  /** Figma "Type" axis — visual mode of the cell. */
  type?: DayCellType;
  /** Figma "State" axis — `active` = selected, `hover` forces the hover look. */
  state?: DayCellState;
  /** Cell size in px: `32` (compact), `36` or `40`. Unset keeps today's 40 — or the size a
   *  parent calendar sets through `--day-cell-size`. */
  size?: DayCellSize;
  /** Shape of the part: `cell` (default), `bar` or `tab`. */
  look?: DayCellLook;
  /** `tab` look: the weekday shown above the cell, e.g. "Mon". */
  weekday?: string;
  /** `tab` look: share of the day that is done (0–1). Draws a tiny bar under the cell
   *  instead of the dot. */
  progress?: number;
  /** `tab` look: screen-reader text for the dot or bar, e.g. "has events" or "40% done". */
  markLabel?: string;
  /** A day outside the period on screen: quieter text. Today, selected and disabled keep their own colours. */
  muted?: boolean;
  /** How a selected cell is announced. Default `pressed`. */
  selection?: DayCellSelection;
  /** Figma "Pill" axis — full-radius circle when true. */
  pill?: boolean;
  /** Figma "Border" axis — adds 1px Neutrals/Border/Subtle stroke. No-op for `type='today'`. */
  border?: boolean;
  /** Figma "Show Top Mark" — top dot, only rendered when `type='marked'`. */
  showTopMark?: boolean;
  /** Figma "Show Bottom Mark" — bottom dot, only rendered when `type='marked'`. */
  showBottomMark?: boolean;
  /** Show the marker dots on any type, e.g. today when it also has events (website blocks). */
  marked?: boolean;
  /** Neutrals/Surface/Subtle fill, e.g. the bookable days of a booking calendar. */
  filled?: boolean;
  /** Figma "Footer Tag" — render footer area below the cell. */
  footerTag?: boolean;
  /** Footer label string (Figma default; `common.today` "Today"). */
  footerLabel?: string;
  /** Mirrors `<button disabled>` — additionally honoured by `state='disabled'`. */
  disabled?: boolean;
}

const props = withDefaults(defineProps<DayCellProps>(), {
  type: 'basic',
  state: 'default',
  look: 'cell',
  weekday: undefined,
  progress: undefined,
  markLabel: undefined,
  muted: false,
  selection: 'pressed',
  pill: false,
  border: false,
  showTopMark: true,
  showBottomMark: true,
  marked: false,
  filled: false,
  footerTag: false,
  footerLabel: undefined,
  disabled: false,
});

const t = useMessages(enCommon);
const footerText = computed(() => props.footerLabel ?? t('common.today'));

defineSlots<{
  /** Day number / cell label. */
  default?(): unknown;
  /** `tab` look: weekday override — falls back to the `weekday` prop. */
  weekday?(): unknown;
  /** `tab` look: your own mark under the cell (e.g. a bar with one part per event). It replaces the dot and
   *  the `progress` bar; hide it from screen readers and say it with `markLabel`. */
  below?(): unknown;
  /** `cell` look: your own mark at the bottom of the cell, where the bottom dot sits (e.g. a small bar that
   *  shows how busy the day is). Decorative: say it in the cell's `aria-label`. */
  bottomMark?(): unknown;
  /** Footer icon — typically an `<Icon :size="12" />`. Decorative. */
  footerIcon?(): unknown;
}>();

defineEmits<{
  (e: 'click', event: MouseEvent): void;
}>();

const typeClassMap: Record<DayCellType, string | undefined> = {
  basic:  undefined,
  marked: undefined,
  range:  styles.typeRange,
  today:  styles.typeToday,
};

const stateClassMap: Record<DayCellState, string | undefined> = {
  default:  undefined,
  hover:    styles.stateHover,
  active:   styles.stateActive,
  disabled: styles.stateDisabled,
};

const isDisabled = computed(
  () => props.disabled || props.state === 'disabled',
);

const isMarked = computed(() => props.marked || props.type === 'marked');
const isTab = computed(() => props.look === 'tab');
const percent = computed(() =>
  props.progress != null ? Math.round(Math.min(1, Math.max(0, props.progress)) * 100) : null,
);

const rootClass = computed(() =>
  clsx(
    styles.root,
    typeClassMap[props.type],
    props.size === 32 && styles.size32,
    props.size === 36 && styles.size36,
    props.look === 'bar' && styles.lookBar,
    isTab.value && styles.lookTab,
    (props.pill || props.look !== 'cell') && styles.pill,
    props.border && styles.bordered,
    props.filled && styles.filled,
    props.muted && styles.muted,
    stateClassMap[props.state],
  ),
);

const ariaPressed = computed(() =>
  props.selection === 'pressed' && props.state === 'active' ? 'true' : undefined,
);
const ariaSelected = computed(() =>
  props.selection === 'selected' ? props.state === 'active' : undefined,
);
const ariaCurrent = computed(() =>
  props.type === 'today' ? 'date' : undefined,
);
</script>

<template>
  <button
    type="button"
    :class="rootClass"
    :disabled="isDisabled"
    :aria-pressed="ariaPressed"
    :aria-selected="ariaSelected"
    :aria-current="ariaCurrent"
    :data-type="type"
    :data-state="state"
    :data-size="size"
    @click="(e) => $emit('click', e)"
  >
    <span v-if="isTab && ($slots.weekday || weekday != null)" :class="styles.weekday">
      <slot name="weekday">{{ weekday }}</slot>
    </span>
    <span :class="styles.cell" data-day-cell="">
      <span :class="styles.cellLabel"><slot /></span>
      <span
        v-if="!isTab && isMarked && showTopMark && !footerTag"
        :class="styles.markTop"
        aria-hidden="true"
      />
      <span
        v-if="!isTab && isMarked && showBottomMark && !footerTag"
        :class="styles.markBottom"
        aria-hidden="true"
      />
      <span v-if="!isTab && $slots.bottomMark" :class="styles.markOwn" aria-hidden="true"><slot name="bottomMark" /></span>
    </span>
    <span v-if="isTab" :class="styles.below">
      <slot v-if="$slots.below" name="below" />
      <span v-else-if="percent != null" :class="styles.progress" :data-day-progress="percent">
        <span :class="styles.progressFill" :style="{ width: `${percent}%` }" />
      </span>
      <span v-else-if="isMarked" :class="styles.dot" />
      <VisuallyHidden v-if="markLabel != null">{{ markLabel }}</VisuallyHidden>
    </span>
    <span v-if="footerTag" :class="styles.footer">
      <span
        v-if="$slots.footerIcon"
        :class="styles.footerIcon"
        aria-hidden="true"
      >
        <slot name="footerIcon" />
      </span>
      <span :class="styles.footerLabel">{{ footerText }}</span>
    </span>
  </button>
</template>
