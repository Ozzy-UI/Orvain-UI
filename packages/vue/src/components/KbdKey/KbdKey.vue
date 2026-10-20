<script setup lang="ts">
import { computed, useSlots } from 'vue';
import { clsx } from 'clsx';
import IconBase from '../Icon/IconBase.vue';
import type { IconProps } from '../Icon/Icon.vue';
import { iconKbdChevronDown, iconKbdChevronLeft, iconKbdChevronRight, iconKbdChevronUp, type IconDefinition } from '@orvain/icons';
import styles from '@orvain/styles/components/KbdKey/KbdKey.module.css';
import { useAriaLabel } from '../../internal/useAriaLabel';

export type KbdKeyArrow = 'left' | 'right' | 'up' | 'down';

export interface KbdKeyProps {
  /** Key text, e.g. "⌘", "⌘R". Overridden by the default slot. Pass "" for an icon-only arrow cap. */
  label?: string;
  /** Directional arrow glyph rendered before the label. Omit for a label-only cap. */
  arrow?: KbdKeyArrow;
  /** Skeuomorphic depth shadow — Figma Shadow=Yes. */
  shadow?: boolean;
  /** Renders the cap inside a `<button>` for a clickable shortcut hint (the
   *  website's ‹ › Navigate pair). `aria-label` then names the button, and
   *  classes / listeners go to it. */
  interactive?: boolean;
  /** Overrides forwarded to the inner `<Icon>`.
   *  @example <KbdKey :icon-props="{ size: 32, strokeWidth: 2 }" /> */
  iconProps?: Partial<IconProps>;
}

const props = withDefaults(defineProps<KbdKeyProps>(), {
  shadow: false,
  interactive: false,
});
const { ariaLabel, restAttrs } = useAriaLabel();
// The name goes on the labelled inner element; the root takes every other attr.
defineOptions({ inheritAttrs: false });

defineSlots<{ default?(): unknown }>();

const slots = useSlots();

// Figma "Icons/arrow-*" — the 16-grid key-cap chevrons (not the 24-grid
// `chevron-*` set, which renders ~40% larger at 16px).
const arrowIconName: Record<KbdKeyArrow, IconDefinition> = {
  left: iconKbdChevronLeft,
  right: iconKbdChevronRight,
  up: iconKbdChevronUp,
  down: iconKbdChevronDown,
};

const hasLabel = computed(() => !!slots.default || props.label !== '');
const iconOnly = computed(() => props.arrow != null && !hasLabel.value);

const classes = computed(() =>
  clsx(styles.root, props.shadow && styles.shadow, iconOnly.value && styles.iconOnly),
);
</script>

<template>
  <button v-if="interactive" type="button" :class="styles.button" :aria-label="ariaLabel" v-bind="restAttrs()">
    <kbd :class="classes">
      <IconBase
        v-if="arrow != null"
        :icon="arrowIconName[arrow]"
        :size="16"
        :stroke-width="1"
        :class="styles.icon"
        aria-hidden="true"
        v-bind="iconProps ?? {}"
      />
      <span v-if="hasLabel" :class="styles.label">
        <slot>{{ label }}</slot>
      </span>
    </kbd>
  </button>
  <kbd v-else :class="classes" v-bind="restAttrs()">
    <IconBase
      v-if="arrow != null"
      :icon="arrowIconName[arrow]"
      :size="16"
      :stroke-width="1"
      :class="styles.icon"
      aria-hidden="true"
      v-bind="iconProps ?? {}"
    />
    <span v-if="hasLabel" :class="styles.label" :aria-hidden="ariaLabel ? 'true' : undefined">
      <slot>{{ label }}</slot>
    </span>
    <span v-if="ariaLabel" :class="styles.srOnly">{{ ariaLabel }}</span>
  </kbd>
</template>
