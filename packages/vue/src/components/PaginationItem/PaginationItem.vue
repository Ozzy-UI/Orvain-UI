<script setup lang="ts">
import { computed } from 'vue';
import { clsx } from 'clsx';
import styles from '@orvain/styles/components/PaginationItem/PaginationItem.module.css';
import { useAriaLabel } from '../../internal/useAriaLabel';

/** Figma "🧩 Type" axis. "Contant Label" → `constantLabel`, "Colapsed" → `collapsed`. */
export type PaginationItemType = 'label' | 'number' | 'constantLabel' | 'collapsed';
/** Figma "🎨 Appearance" axis (chrome types only). */
export type PaginationItemAppearance = 'fillWhite' | 'outline' | 'fillBlack';
/** Figma "📏 Size" — 36 / 32 / 28. Omit it to follow the viewport (28 < 768px, 32 < 1440px, 36 above). */
export type PaginationItemSize = 36 | 32 | 28;
/** Force a transient visual state (stories / design parity). `hover` also fires via real `:hover`. */
export type PaginationItemState = 'default' | 'hover';

export interface PaginationItemProps {
  /** Figma "🧩 Type" — Label / Number / Constant label / Collapsed (ellipsis). */
  type?: PaginationItemType;
  /** Figma "🎨 Appearance" — only affects the chrome types (`label`, `number`). */
  appearance?: PaginationItemAppearance;
  /** Figma "💊 Pill" — fully round the item. */
  pill?: boolean;
  /** Figma "🖱️ State = Active" — the current page. Reflected as `aria-current="page"`. */
  active?: boolean;
  /** Figma "🖱️ State = Disabled". */
  disabled?: boolean;
  /** Figma "📏 Size" — 36 / 32 / 28. Default: follows the viewport. */
  size?: PaginationItemSize;
  /** Force the hover visual (stories / design parity). */
  state?: PaginationItemState;
  /** Visible content (page number / label). Defaults per `type`. */
  label?: string;
  /** Render as a navigation link instead of a button. */
  as?: 'button' | 'a';
  /** Destination when rendered as an anchor. */
  href?: string;
}

const props = withDefaults(defineProps<PaginationItemProps>(), {
  type: 'label',
  appearance: 'fillWhite',
  pill: false,
  active: false,
  disabled: false,
  size: undefined,
  state: 'default',
  as: 'button',
});
const { ariaLabel } = useAriaLabel();

defineSlots<{
  /** Item content; overrides `label`. */
  default?(): unknown;
}>();

const SIZE_CLASS: Record<PaginationItemSize, string | undefined> = {
  36: styles.size36,
  32: styles.size32,
  28: styles.size28,
};

const FALLBACK: Record<PaginationItemType, string> = {
  label: 'Label',
  number: '1',
  constantLabel: 'Label',
  collapsed: '...',
};

const TYPE_CLASS: Record<PaginationItemType, string> = {
  label: styles.label!,
  number: styles.number!,
  constantLabel: styles.constantLabel!,
  collapsed: styles.collapsed!,
};

const APPEARANCE_CLASS: Record<PaginationItemAppearance, string> = {
  fillWhite: styles.fillWhite!,
  outline: styles.outline!,
  fillBlack: styles.fillBlack!,
};

const isChrome = computed(
  () => props.type === 'label' || props.type === 'number',
);
const fallback = computed(() => FALLBACK[props.type]);

const rootClass = computed(() =>
  clsx(
    styles.root,
    TYPE_CLASS[props.type],
    // Appearance only styles the chrome types; bare types own their colours.
    isChrome.value && APPEARANCE_CLASS[props.appearance],
    props.pill && styles.pill,
    props.active && styles.active,
    props.size !== undefined && SIZE_CLASS[props.size],
    props.state === 'hover' && styles.stateHover,
    props.disabled && styles.disabled,
  ),
);

// <a> has no native `disabled`: swallow activation when disabled.
function handleClick(event: MouseEvent) {
  if (props.disabled && props.as === 'a') {
    event.preventDefault();
    event.stopPropagation();
  }
}
function handleKeyDown(event: KeyboardEvent) {
  if (
    props.disabled &&
    props.as === 'a' &&
    (event.key === 'Enter' || event.key === ' ')
  ) {
    event.preventDefault();
    event.stopPropagation();
  }
}
</script>

<template>
  <component
    :is="as"
    :class="rootClass"
    :type="as === 'button' ? 'button' : undefined"
    :disabled="as === 'button' ? disabled : undefined"
    :href="as === 'a' && !disabled ? href : undefined"
    :aria-label="ariaLabel"
    :aria-current="active ? 'page' : undefined"
    :aria-disabled="as === 'a' && disabled ? 'true' : undefined"
    :tabindex="as === 'a' && disabled ? -1 : undefined"
    @click="handleClick"
    @mousedown="handleClick"
    @mouseup="handleClick"
    @keydown="handleKeyDown"
  >
    <span :class="styles.text"><slot>{{ label ?? fallback }}</slot></span>
  </component>
</template>
