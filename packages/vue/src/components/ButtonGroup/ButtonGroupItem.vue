<script setup lang="ts">
import { computed, inject, useSlots } from 'vue';
import { buttonGroupAppearanceKey, buttonGroupDisabledKey } from './keys';
import { clsx } from 'clsx';
import styles from '@orvain/styles/components/ButtonGroup/ButtonGroup.module.css';

/**
 * Figma "Type" axis of Button Group Items v2 (5166:1089), plus the group's end actions.
 * - `default` — Label / Icon + Label / Icon Only (picked by the icon slots).
 * - `number` — "Numbers": a page-number cell, at least 36px wide.
 * - `contentLabel` — "Content Label": static text (not a button), e.g. "Page".
 * - `collapsed` — "Collapsed": static "..." gap marker (not a button).
 * - `secondaryAction` / `primaryAction` — the v2 group's "Previous" (light) and
 *   "Next" (dark) Flat / Skeuomorphic buttons; place them in the `start` / `end` slots.
 */
export type ButtonGroupItemKind =
  | 'default'
  | 'number'
  | 'contentLabel'
  | 'collapsed'
  | 'secondaryAction'
  | 'primaryAction';

export interface ButtonGroupItemProps {
  /** Native button disabled. */
  disabled?: boolean;
  /** Native button type — defaults to `button` to prevent unintended form submission. */
  type?: 'button' | 'submit' | 'reset';
  /** Figma "Active" state — persistent selection, exposed as `aria-pressed`.
   *  Leave unset for a plain (non-toggle) action button. */
  selected?: boolean;
  /** Figma "Type". Defaults to `default`. `contentLabel` and `collapsed` render a
   *  non-interactive `<span>`. Styled in `variant="v2"` groups. */
  kind?: ButtonGroupItemKind;
  /** `v2` only — Figma "Neutral Grey/Dark". Defaults to the group's `neutral`. */
  neutral?: boolean;
  /** `v2` only — Figma "Fancy". Defaults to the group's `fancy`. */
  fancy?: boolean;
}

const props = withDefaults(defineProps<ButtonGroupItemProps>(), {
  disabled: false,
  type: 'button',
  selected: undefined,
  kind: 'default',
  neutral: undefined,
  fancy: undefined,
});

const groupDisabled = inject(buttonGroupDisabledKey, computed(() => false));
const appearance = inject(
  buttonGroupAppearanceKey,
  computed(() => ({ variant: 'default' as const, neutral: false, fancy: false })),
);
const isDisabled = computed(() => props.disabled || groupDisabled.value);
const isV2 = computed(() => appearance.value.variant === 'v2');
const isStatic = computed(() => props.kind === 'contentLabel' || props.kind === 'collapsed');

defineSlots<{
  /** Label. Ignored when the `icon` slot is used. */
  default?(): unknown;
  /** Icon rendered before the label (decorative). */
  leftIcon?(): unknown;
  /** Icon rendered after the label (decorative). */
  rightIcon?(): unknown;
  /** Icon-only item — replaces the label. `aria-label` is REQUIRED. */
  icon?(): unknown;
}>();

const slots = useSlots();

// Plain function (not computed): slot presence is not reactive, so it is
// re-read on every render to track slots added/removed by the parent.
const itemClass = () => {
  const iconOnly = !isStatic.value && !!slots.icon;
  const neutral = isV2.value && (props.neutral ?? appearance.value.neutral);
  const fancy = isV2.value && (props.fancy ?? appearance.value.fancy);
  return clsx(
    isV2.value ? styles.v2Item : styles.item,
    isDisabled.value && styles.itemDisabled,
    iconOnly && styles.iconOnly,
    !iconOnly && !isStatic.value && !!slots.leftIcon && styles.hasLeftIcon,
    !iconOnly && !isStatic.value && !!slots.rightIcon && styles.hasRightIcon,
    props.kind === 'number' && styles.kindNumber,
    props.kind === 'contentLabel' && styles.kindContentLabel,
    props.kind === 'collapsed' && styles.kindCollapsed,
    props.kind === 'secondaryAction' && styles.kindSecondaryAction,
    props.kind === 'primaryAction' && styles.kindPrimaryAction,
    neutral && styles.neutral,
    fancy && styles.fancy,
  );
};
</script>

<template>
  <!-- Figma "Content Label" / "Collapsed" have no interactive states — plain text.
       A disabled one still says so, like the buttons around it. -->
  <span v-if="isStatic" :class="itemClass()" :aria-disabled="isDisabled || undefined">
    <span :class="styles.itemLabel"><slot>{{ kind === 'collapsed' ? '...' : '' }}</slot></span>
  </span>
  <button
    v-else
    :type="type"
    :disabled="isDisabled"
    :aria-pressed="selected"
    :class="itemClass()"
  >
    <span v-if="appearance.slide && selected" :class="styles.selectedFace" data-tab-indicator="" aria-hidden="true" />
    <span v-if="$slots.icon" :class="styles.icon" aria-hidden="true"><slot name="icon" /></span>
    <template v-else>
      <span v-if="$slots.leftIcon" :class="styles.icon" aria-hidden="true"><slot name="leftIcon" /></span>
      <span :class="styles.itemLabel"><slot /></span>
      <span v-if="$slots.rightIcon" :class="styles.icon" aria-hidden="true"><slot name="rightIcon" /></span>
    </template>
  </button>
</template>
