<script setup lang="ts">
import { computed } from 'vue';
import { clsx } from 'clsx';
import IconBase from '../Icon/IconBase.vue';
import IconButton from '../IconButton/IconButton.vue';
import type { IconProps } from '../Icon/Icon.vue';
import { iconChevronLeft, iconChevronRight } from '@orvain/icons';
import { enCommon } from '@orvain/utils';
import { useMessages } from '../../internal/useMessages';
import styles from '@orvain/styles/components/MonthSwitcher/MonthSwitcher.module.css';

export interface MonthSwitcherProps {
  /** Figma "Edit Date" — the date / period label shown in the centre. */
  label?: string;
  /** Figma "Left Icon" — render the previous (chevron-left) nav button. */
  leftIcon?: boolean;
  /** Figma "Right Icon" — render the next (chevron-right) nav button. */
  rightIcon?: boolean;
  /** Figma "Fill" — container surface uses Neutrals/Surface/Softer. */
  fill?: boolean;
  /** Figma "Pill" — pill radius on the container. The nav buttons are always round. */
  pill?: boolean;
  /** @deprecated No effect: the nav buttons are DS IconButtons (secondary, round) and carry their own look. */
  shadow?: boolean;
  /** Accessible label for the previous nav button. Default `common.previous` ("Previous"). */
  previousLabel?: string;
  /** Accessible label for the next nav button. Default `common.next` ("Next"). */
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
  previousLabel: undefined,
  nextLabel: undefined,
  previousDisabled: false,
  nextDisabled: false,
});

const t = useMessages(enCommon);
const previousText = computed(() => props.previousLabel ?? t('common.previous'));
const nextText = computed(() => props.nextLabel ?? t('common.next'));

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
const onlyLeft = computed(() => hasLeft.value && !hasRight.value);
const onlyRight = computed(() => hasRight.value && !hasLeft.value);

const rootClass = computed(() =>
  clsx(
    styles.root,
    props.fill && styles.fill,
    props.pill && styles.pill,
    onlyRight.value && styles.padLeftEmpty,
    onlyLeft.value && styles.padRightEmpty,
  ),
);
</script>

<template>
  <div :class="rootClass">
    <IconButton
      v-if="hasLeft"
      look="secondary"
      shape="round"
      :size="32"
      :aria-label="previousText"
      :disabled="previousDisabled"
      @click="(e: MouseEvent) => $emit('previous', e)"
    >
      <IconBase
        :icon="iconChevronLeft"
        :size="16"
        aria-hidden="true"
        v-bind="iconProps ?? {}"
      />
    </IconButton>
    <p :class="styles.label">
      <slot>{{ label }}</slot>
    </p>
    <IconButton
      v-if="hasRight"
      look="secondary"
      shape="round"
      :size="32"
      :aria-label="nextText"
      :disabled="nextDisabled"
      @click="(e: MouseEvent) => $emit('next', e)"
    >
      <IconBase
        :icon="iconChevronRight"
        :size="16"
        aria-hidden="true"
        v-bind="iconProps ?? {}"
      />
    </IconButton>
  </div>
</template>
