<script setup lang="ts">
import { computed, useSlots } from 'vue';
import { clsx } from 'clsx';
import IconBase from '../Icon/IconBase.vue';
import { iconInfoCircle, iconWarning } from '@orvain/icons';
import type { IconProps } from '../Icon/Icon.vue';
import { taCounter } from '@orvain/utils';
import styles from '@orvain/styles/components/FieldHintText/FieldHintText.module.css';

/** Figma "State" axis. `success` and `warning` are code-only (Input; the password blocks' Caps Lock note). */
export type FieldHintTextState = 'default' | 'error' | 'disabled' | 'success' | 'warning';

export interface FieldHintTextProps {
  /** Figma "State" axis — glyph size and colours. */
  state?: FieldHintTextState;
  /** Figma "hintText" — the message next to the glyph. */
  hint?: string;
  /** Figma "infoText" — right-aligned text, e.g. "Info Here" or a count. Hidden when unset. */
  info?: string;
  /** Figma "showLeftIcon" — renders the glyph before the hint text. */
  showIcon?: boolean;
  /** Overrides forwarded to the default glyph `<Icon>` (info circle; warning sign in `state="warning"`). */
  iconProps?: Partial<IconProps>;
  /**
   * Counter (code only): with `countMax` the info slot shows "212 / 280". It turns amber from 90% of the
   * limit and red with "12 over" past it (read out politely once over the limit).
   */
  count?: number | undefined;
  /** The limit of the counter. */
  countMax?: number | undefined;
  /** Share of the limit (0 to 1) below which the counter stays hidden; it keeps its place. Default 0: always shown. */
  countFrom?: number | undefined;
  /** The words shown past the limit in place of "12 over" (for a translated label). */
  countOverText?: string | undefined;
  /** Id of the counter text, for the field's `aria-describedby`. */
  countId?: string | undefined;
  /** Id of the hint text, for the field's `aria-describedby`. */
  id?: string;
  /**
   * The row is a polite live region, so a hint or error that appears or
   * changes while it is mounted is read out. Set `false` when the Hint sits
   * inside a container that is already a live region (no double announcement).
   */
  announce?: boolean;
}

const props = withDefaults(defineProps<FieldHintTextProps>(), {
  state: 'default',
  showIcon: true,
  announce: true,
  count: undefined,
  countMax: undefined,
  countFrom: 0,
  countOverText: undefined,
  countId: undefined,
});

defineSlots<{
  /** Overrides `hint`. */
  hint?(): unknown;
  /** Overrides `info`. */
  info?(): unknown;
  /** Figma "swapLeftIcon" — replaces the default glyph (decorative). */
  icon?(): unknown;
}>();

const slots = useSlots();

const bigIcon = computed(() => props.state === 'error' || props.state === 'disabled');
// Slots are not reactive: read them per render, not in a computed.
const hasHint = () => !!slots.hint || !!props.hint;
const hasInfo = () => !!slots.info || !!props.info;
const counter = computed(() =>
  typeof props.count === 'number' && typeof props.countMax === 'number' ? taCounter(props.count, props.countMax, props.countFrom) : null,
);

const rootClass = computed(() =>
  clsx(
    styles.root,
    props.state === 'error' && styles.error,
    props.state === 'disabled' && styles.disabled,
    props.state === 'success' && styles.success,
    props.state === 'warning' && styles.warning,
  ),
);
</script>

<template>
  <div :class="rootClass" :aria-disabled="state === 'disabled' || undefined" :data-state="state" :aria-live="announce ? 'polite' : undefined">
    <span v-if="hasHint() && showIcon" :class="styles.icon" aria-hidden="true">
      <slot name="icon">
        <!-- 24-unit viewBox: 1.2 × 20/24 = 1.5 × 16/24 = 1px (Button/Icon/Icon Weight) -->
        <IconBase
          :icon="state === 'warning' ? iconWarning : iconInfoCircle"
          :size="bigIcon ? 20 : 16"
          :stroke-width="bigIcon ? 1.2 : 1.5"
          v-bind="iconProps ?? {}"
        />
      </slot>
    </span>
    <p v-if="hasHint()" :id="id" :class="styles.text"><slot name="hint">{{ hint }}</slot></p>
    <!-- A live count here must not speak on every keystroke. -->
    <p
      v-if="counter"
      :id="countId"
      dir="auto"
      :class="clsx(styles.info, styles.count, counter.warn && styles.countWarn, counter.over && styles.countOver, counter.hidden && styles.countHidden)"
      :aria-live="counter.over ? 'polite' : 'off'"
    >
      {{ counter.over && countOverText ? countOverText : counter.text }}
    </p>
    <p v-else-if="hasInfo()" :class="styles.info" :aria-live="announce ? 'off' : undefined">
      <slot name="info">{{ info }}</slot>
    </p>
  </div>
</template>
