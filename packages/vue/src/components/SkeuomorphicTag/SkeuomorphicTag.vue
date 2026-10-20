<script setup lang="ts">
import { computed, getCurrentInstance, Text, onBeforeUnmount, type VNode } from 'vue';
import { clsx } from 'clsx';
import { removeClosest } from '../../internal/removeAnimation';
import { useControllableState } from '../../internal/useControllableState';
import styles from '@orvain/styles/components/SkeuomorphicTag/SkeuomorphicTag.module.css';

export type SkeuomorphicTagState =
  | 'default'
  | 'hover'
  | 'focused'
  | 'activeGrey'
  | 'activeBrand'
  | 'disabled';

export interface SkeuomorphicTagProps {
  /** Pinned visual state. Defaults to `default`. */
  state?: SkeuomorphicTagState;
  /** Figma "💊 Pill" axis — full-radius pill when true. */
  pill?: boolean;
  /** Show the leading user-circle glyph (or the `swapIcon` slot override). Default true. */
  showLeftIcon?: boolean;
  /** Show the trailing × glyph (or the `swapCancelIcon` slot override). Default true. */
  showCancelIcon?: boolean;
  /** Tag label. */
  label?: string;
  /**
   * Dismiss handler. When set, the trailing × becomes a `<button>` with
   * keyboard activation; otherwise it renders as a decorative span.
   * Mirrors the React `onDismiss` prop — passed as a function prop, not an
   * emit, so consumers detect it the same way in both frameworks.
   */
  onDismiss?: (event: MouseEvent) => void;
  /**
   * Accessible name for the × button. Defaults to `"Remove <label>"` when
   * the label is plain text, otherwise `"Remove"` — pass it for rich labels.
   */
  dismissAriaLabel?: string;
  /**
   * Controlled selected state (`v-model:selected`). Providing it, or listening
   * to `selectedChange` / `update:selected`, makes
   * the tag body a toggle button: the icon + label render inside a
   * `<button aria-pressed>` that responds to click, Enter and Space. The ×
   * stays a separate sibling button.
   */
  selected?: boolean;
  /** Initial selected state for uncontrolled use. Ignored when `selected` is set. */
  defaultSelected?: boolean;
  /** Visual treatment while selected — Figma's Active - Grey or Active - Brand. Default `'grey'`. */
  selectedTone?: 'grey' | 'brand';
}

const props = withDefaults(defineProps<SkeuomorphicTagProps>(), {
  state: 'default',
  pill: false,
  showLeftIcon: true,
  showCancelIcon: true,
  selectedTone: 'grey',
  // Vue casts an absent Boolean prop to `false`; keep it `undefined` so "controlled" and
  // "interactive" (selected or a selection listener) are detected like in React.
  selected: undefined,
});

const slots = defineSlots<{
  default?(): unknown;
  swapIcon?(): unknown;
  swapCancelIcon?(): unknown;
}>();

const emit = defineEmits<{
  /** Fires with the next selected state on toggle (click, Enter, Space). */
  (e: 'update:selected', selected: boolean): void;
  (e: 'selectedChange', selected: boolean): void;
}>();

// Declared emits leave $attrs, so read the raw vnode props to see whether a
// parent listens for selection (React checks for `onSelectedChange`).
const instance = getCurrentInstance();
const interactive = computed(() => {
  const listeners = instance?.vnode.props ?? {};
  return (
    props.selected !== undefined ||
    listeners.onSelectedChange != null ||
    listeners['onUpdate:selected'] != null
  );
});
const [isSelected, setSelected] = useControllableState<boolean>({
  value: () => props.selected,
  defaultValue: props.defaultSelected ?? false,
  onChange: (next) => {
    emit('update:selected', next);
    emit('selectedChange', next);
  },
  name: 'SkeuomorphicTag selected',
});

const visual = computed<SkeuomorphicTagState>(() =>
  props.state === 'disabled'
    ? 'disabled'
    : interactive.value && isSelected.value
      ? props.selectedTone === 'brand'
        ? 'activeBrand'
        : 'activeGrey'
      : props.state,
);

const classes = computed(() =>
  clsx(
    styles.root,
    props.pill && styles.pill,
    visual.value === 'hover'       && styles['state-hover'],
    visual.value === 'focused'     && styles['state-focused'],
    visual.value === 'activeGrey'  && styles['state-activeGrey'],
    visual.value === 'activeBrand' && styles['state-activeBrand'],
    visual.value === 'disabled'    && styles['state-disabled'],
  ),
);

const isDisabled = computed(() => visual.value === 'disabled');

function handleToggle() {
  setSelected(!isSelected.value);
}

/** Plain-text content of the default slot, or null when it holds elements. */
function slotText(): string | null {
  const nodes = slots.default?.() as VNode[] | undefined;
  if (!nodes) return props.label ?? null;
  let text = '';
  for (const node of nodes) {
    if (node.type !== Text || typeof node.children !== 'string') return null;
    text += node.children;
  }
  return text.trim() || null;
}

// Specific name so a list of tags doesn't read as many identical "Remove".
// A plain function (not computed): slot content isn't reactive, so it is
// re-read on every render.
function dismissLabel(): string {
  if (props.dismissAriaLabel) return props.dismissAriaLabel;
  const text = slotText();
  return text ? `Remove ${text}` : 'Remove';
}

// The tag shrinks, fades and closes its gap before the dismiss callback runs.
let cancelRemoval: (() => void) | undefined;
onBeforeUnmount(() => cancelRemoval?.());

function handleDismiss(event: MouseEvent) {
  event.stopPropagation();
  if (isDisabled.value) return;
  cancelRemoval = removeClosest(event.currentTarget as Element, styles.root, () => {
    props.onDismiss?.(event);
  });
}
</script>

<!-- The disabled tag keeps its dimmed colours (an inactive-state contrast
     exception): the root is aria-disabled so the label reads as part of the
     inactive tag, and the × / toggle buttons are disabled themselves. -->
<template>
  <span
    :class="classes"
    :data-state="visual"
    :data-pill="pill || undefined"
    :data-tone="selectedTone === 'brand' ? 'brand' : undefined"
    :aria-disabled="isDisabled ? 'true' : undefined"
  >
    <span :class="styles.highlight" aria-hidden="true" />

    <button
      v-if="interactive"
      type="button"
      :class="styles.toggle"
      :aria-pressed="isSelected"
      :disabled="isDisabled"
      @click="handleToggle"
    >
      <span v-if="showLeftIcon" :class="styles.iconSlot" aria-hidden="true">
        <slot name="swapIcon">
          <!-- Figma Icons/user-circle — 16×16 outline, stroke 1px. -->
          <svg :class="styles.glyph" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">
            <circle cx="8" cy="8" r="6.667" />
            <circle cx="8" cy="7.333" r="2.667" />
            <path d="M4.055 13.333C4.373 11.442 6.018 10 8 10s3.627 1.442 3.945 3.333" stroke-linecap="round" />
          </svg>
        </slot>
      </span>

      <span :class="styles.label">
        <slot>{{ label }}</slot>
      </span>
    </button>
    <template v-else>
      <span v-if="showLeftIcon" :class="styles.iconSlot" aria-hidden="true">
        <slot name="swapIcon">
          <!-- Figma Icons/user-circle — 16×16 outline, stroke 1px. -->
          <svg :class="styles.glyph" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">
            <circle cx="8" cy="8" r="6.667" />
            <circle cx="8" cy="7.333" r="2.667" />
            <path d="M4.055 13.333C4.373 11.442 6.018 10 8 10s3.627 1.442 3.945 3.333" stroke-linecap="round" />
          </svg>
        </slot>
      </span>

      <span :class="styles.label">
        <slot>{{ label }}</slot>
      </span>
    </template>

    <template v-if="showCancelIcon">
      <button
        v-if="onDismiss"
        type="button"
        :class="styles.dismiss"
        :disabled="isDisabled"
        :aria-label="dismissLabel()"
        @click="handleDismiss"
      >
        <slot name="swapCancelIcon">
          <!-- Figma Icons/close in a 14×14 frame — arms 5.25px, stroke 1px. -->
          <svg :class="styles.glyph" viewBox="0 0 14 14" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">
            <path d="M9.625 4.375 4.375 9.625M9.625 9.625 4.375 4.375" stroke="currentColor" stroke-width="1" stroke-linecap="round" />
          </svg>
        </slot>
      </button>
      <span v-else :class="styles.dismiss" aria-hidden="true">
        <slot name="swapCancelIcon">
          <svg :class="styles.glyph" viewBox="0 0 14 14" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">
            <path d="M9.625 4.375 4.375 9.625M9.625 9.625 4.375 4.375" stroke="currentColor" stroke-width="1" stroke-linecap="round" />
          </svg>
        </slot>
      </span>
    </template>
  </span>
</template>
