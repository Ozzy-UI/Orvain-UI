<script setup lang="ts">
import { computed } from 'vue';
import { clsx } from 'clsx';
import IconBase from '../Icon/IconBase.vue';
import type { IconProps } from '../Icon/Icon.vue';
import { iconChevronLeft, iconChevronRight } from '@orvain/icons';
import styles from '@orvain/styles/components/MonthSwitcher/MonthSwitcher.module.css';

export interface MonthSwitcherProps {
  /** Figma "Edit Date" — the date / period label shown in the centre. */
  label?: string;
  /** Figma "Left Icon" — render the previous (chevron-left) nav button. */
  leftIcon?: boolean;
  /** Figma "Right Icon" — render the next (chevron-right) nav button. */
  rightIcon?: boolean;
  /** Figma "Fill" — container surface uses Neutrals/Surface/Disabled. */
  fill?: boolean;
  /** Figma "Pill" — pill radius (256px) on container + nav buttons. */
  pill?: boolean;
  /** Figma "Shadow" — nav buttons render the skeuomorphic shadow stack instead of a flat outline. */
  shadow?: boolean;
  /** Accessible label for the previous nav button. */
  previousLabel?: string;
  /** Accessible label for the next nav button. */
  nextLabel?: string;
  /** Disable the previous (left) nav button. */
  previousDisabled?: boolean;
  /** Disable the next (right) nav button. */
  nextDisabled?: boolean;
  /** Overrides forwarded to the inner `<Icon>`.
   *  @example <MonthSwitcher :icon-props="{ size: 32, strokeWidth: 2 }" /> */
  iconProps?: Partial<IconProps>;
}

const props = withDefaults(defineProps<MonthSwitcherProps>(), {
  leftIcon: false,
  rightIcon: false,
  fill: false,
  pill: false,
  shadow: false,
  previousLabel: 'Previous',
  nextLabel: 'Next',
  previousDisabled: false,
  nextDisabled: false,
});

defineSlots<{
  /** Label override — falls back to the `label` prop. */
  default?(): unknown;
}>();

defineEmits<{
  (e: 'previous', event: MouseEvent): void;
  (e: 'next', event: MouseEvent): void;
}>();

const hasLeft = computed(() => props.leftIcon);
const hasRight = computed(() => props.rightIcon);
const hasNav = computed(() => hasLeft.value || hasRight.value);
const onlyLeft = computed(() => hasLeft.value && !hasRight.value);
const onlyRight = computed(() => hasRight.value && !hasLeft.value);

const rootClass = computed(() =>
  clsx(
    styles.root,
    props.fill && styles.fill,
    props.pill && styles.pill,
    hasNav.value && styles.hasNav,
    onlyRight.value && styles.padLeftEmpty,
    onlyLeft.value && styles.padRightEmpty,
  ),
);

const navClass = computed(() =>
  clsx(
    styles.navButton,
    props.shadow
      ? styles.navShadow
      : [styles.navFlat, props.fill ? styles.navFilled : styles.navOutlined],
  ),
);
</script>

<template>
  <div :class="rootClass">
    <button
      v-if="hasLeft"
      type="button"
      :class="navClass"
      :aria-label="previousLabel"
      :disabled="previousDisabled"
      @click="(e) => $emit('previous', e)"
    >
      <IconBase
        :icon="iconChevronLeft"
        :size="20"
        :stroke-width="0.96"
        :class="styles.navIcon"
        aria-hidden="true"
        v-bind="iconProps ?? {}"
      />
    </button>
    <p :class="styles.label">
      <slot>{{ label }}</slot>
    </p>
    <button
      v-if="hasRight"
      type="button"
      :class="navClass"
      :aria-label="nextLabel"
      :disabled="nextDisabled"
      @click="(e) => $emit('next', e)"
    >
      <IconBase
        :icon="iconChevronRight"
        :size="20"
        :stroke-width="0.96"
        :class="styles.navIcon"
        aria-hidden="true"
        v-bind="iconProps ?? {}"
      />
    </button>
  </div>
</template>
