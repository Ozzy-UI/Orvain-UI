<script setup lang="ts">
import { computed, useSlots } from 'vue';
import { clsx } from 'clsx';
import IconBase from '../Icon/IconBase.vue';
import { iconInfoCircle } from '@orvain/icons';
import type { IconProps } from '../Icon/Icon.vue';
import styles from '@orvain/styles/components/FieldHintText/FieldHintText.module.css';

/** Figma "State" axis. `success` is code-only (used by Input). */
export type FieldHintTextState = 'default' | 'error' | 'disabled' | 'success';

export interface FieldHintTextProps {
  /** Figma "State" axis — glyph size and colours. */
  state?: FieldHintTextState;
  /** Figma "hintText" — the message next to the glyph. */
  hint?: string;
  /** Figma "infoText" — right-aligned text, e.g. "Info Here" or a count. Hidden when unset. */
  info?: string;
  /** Figma "showLeftIcon" — renders the glyph before the hint text. */
  showIcon?: boolean;
  /** Overrides forwarded to the default info-circle `<Icon>`. */
  iconProps?: Partial<IconProps>;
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
});

defineSlots<{
  /** Overrides `hint`. */
  hint?(): unknown;
  /** Overrides `info`. */
  info?(): unknown;
  /** Figma "swapLeftIcon" — replaces the info-circle glyph (decorative). */
  icon?(): unknown;
}>();

const slots = useSlots();

const bigIcon = computed(() => props.state === 'error' || props.state === 'disabled');
// Slots are not reactive: read them per render, not in a computed.
const hasHint = () => !!slots.hint || !!props.hint;
const hasInfo = () => !!slots.info || !!props.info;

const rootClass = computed(() =>
  clsx(
    styles.root,
    props.state === 'error' && styles.error,
    props.state === 'disabled' && styles.disabled,
    props.state === 'success' && styles.success,
  ),
);
</script>

<template>
  <div :class="rootClass" :aria-disabled="state === 'disabled' || undefined" :data-state="state" :aria-live="announce ? 'polite' : undefined">
    <span v-if="hasHint() && showIcon" :class="styles.icon" aria-hidden="true">
      <slot name="icon">
        <!-- 24-unit viewBox: 1.2 × 20/24 = 1.5 × 16/24 = 1px (Button/Icon/Icon Weight) -->
        <IconBase
          :icon="iconInfoCircle"
          :size="bigIcon ? 20 : 16"
          :stroke-width="bigIcon ? 1.2 : 1.5"
          v-bind="iconProps ?? {}"
        />
      </slot>
    </span>
    <p v-if="hasHint()" :id="id" :class="styles.text"><slot name="hint">{{ hint }}</slot></p>
    <!-- A live count here must not speak on every keystroke. -->
    <p v-if="hasInfo()" :class="styles.info" :aria-live="announce ? 'off' : undefined">
      <slot name="info">{{ info }}</slot>
    </p>
  </div>
</template>
