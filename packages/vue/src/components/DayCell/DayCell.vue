<script setup lang="ts">
import { computed } from 'vue';
import { clsx } from 'clsx';
import styles from '@orvain/styles/components/DayCell/DayCell.module.css';

export type DayCellType = 'basic' | 'marked' | 'range' | 'today';
export type DayCellState = 'default' | 'hover' | 'active' | 'disabled';

export interface DayCellProps {
  /** Figma "Type" axis — visual mode of the cell. */
  type?: DayCellType;
  /** Figma "State" axis — `active` = selected, `hover` forces the hover look. */
  state?: DayCellState;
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
  /** Footer label string (Figma default 'Today'). */
  footerLabel?: string;
  /** Mirrors `<button disabled>` — additionally honoured by `state='disabled'`. */
  disabled?: boolean;
}

const props = withDefaults(defineProps<DayCellProps>(), {
  type: 'basic',
  state: 'default',
  pill: false,
  border: false,
  showTopMark: true,
  showBottomMark: true,
  marked: false,
  filled: false,
  footerTag: false,
  footerLabel: 'Today',
  disabled: false,
});

defineSlots<{
  /** Day number / cell label. */
  default?(): unknown;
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

const rootClass = computed(() =>
  clsx(
    styles.root,
    typeClassMap[props.type],
    props.pill && styles.pill,
    props.border && styles.bordered,
    props.filled && styles.filled,
    stateClassMap[props.state],
  ),
);

const ariaPressed = computed(() =>
  props.state === 'active' ? 'true' : undefined,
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
    :aria-current="ariaCurrent"
    :data-type="type"
    :data-state="state"
    @click="(e) => $emit('click', e)"
  >
    <span :class="styles.cell">
      <span :class="styles.cellLabel"><slot /></span>
      <span
        v-if="isMarked && showTopMark && !footerTag"
        :class="styles.markTop"
        aria-hidden="true"
      />
      <span
        v-if="isMarked && showBottomMark && !footerTag"
        :class="styles.markBottom"
        aria-hidden="true"
      />
    </span>
    <span v-if="footerTag" :class="styles.footer">
      <span
        v-if="$slots.footerIcon"
        :class="styles.footerIcon"
        aria-hidden="true"
      >
        <slot name="footerIcon" />
      </span>
      <span :class="styles.footerLabel">{{ footerLabel }}</span>
    </span>
  </button>
</template>
