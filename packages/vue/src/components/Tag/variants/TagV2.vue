<script setup lang="ts">
import { computed, Comment, Fragment, h, onBeforeUnmount, type FunctionalComponent, type VNode } from 'vue';
import { clsx } from 'clsx';
import { removeClosest } from '../../../internal/removeAnimation';
import IconBase from '../../Icon/IconBase.vue';
import { iconTagStar } from '@orvain/icons';
import type { IconProps } from '../../Icon/Icon.vue';
import styles from '@orvain/styles/components/Tag/variants/TagV2.module.css';
import { useAriaLabel } from '../../../internal/useAriaLabel';

export type TagV2State =
  | 'default'
  | 'hover'
  | 'focused'
  | 'selected'
  | 'readOnly'
  | 'disabled';

export interface TagV2Props {
  state?: TagV2State;
  pill?: boolean;
  onlyIcon?: boolean;
  subLabel?: string;
  dismissible?: boolean;
  /** Accessible name for the × button. Defaults to "Remove {label}" when the label is plain text. */
  dismissAriaLabel?: string;
  /**
   * Makes the tag a toggle (filter chip): rendered as a `<button aria-pressed>`
   * (or, when `dismissible`, a toggle button + × button side by side).
   * Drives the Active/Selected look — `state` still controls hover/disabled.
   * Ignored when `state="readOnly"`. Omit for a static tag. Supports `v-model:selected`.
   */
  selected?: boolean;
  /** Renders the tag as a plain `<button>` for a one-shot action (e.g. "Add
   *  reaction"), handled with `@click`. Ignored on a selectable tag. */
  action?: boolean;
  /** Overrides forwarded to the inner `<Icon>`.
   *  @example <TagV2 :icon-props="{ size: 32, strokeWidth: 2 }" /> */
  iconProps?: Partial<IconProps>;
}

const props = withDefaults(defineProps<TagV2Props>(), {
  state: 'default',
  pill: false,
  onlyIcon: false,
  dismissible: false,
  selected: undefined,
  action: false,
});
const { ariaLabel } = useAriaLabel();

const emit = defineEmits<{
  (e: 'dismiss', event: MouseEvent): void;
  (e: 'update:selected', value: boolean): void;
  (e: 'selectedChange', value: boolean): void;
}>();

const slots = defineSlots<{
  default?(): VNode[];
  leading?(): unknown;
  subLabel?(): unknown;
}>();

const STATE_CLASS: Record<TagV2State, string> = {
  default:  styles.stateDefault!,
  hover:    styles.stateHover!,
  focused:  styles.stateFocused!,
  selected: styles.stateSelected!,
  readOnly: styles.stateReadOnly!,
  disabled: styles.stateDisabled!,
};

/* Figma Tag [2.0] × — 14px box, 5.25px cross, 1px stroke. */
const DismissGlyph: FunctionalComponent = () =>
  h(
    'svg',
    {
      class: styles.dismissIcon,
      viewBox: '0 0 14 14',
      fill: 'none',
      xmlns: 'http://www.w3.org/2000/svg',
      'aria-hidden': 'true',
      focusable: 'false',
    },
    [
      h('path', {
        d: 'M4.375 4.375 L9.625 9.625 M9.625 4.375 L4.375 9.625',
        stroke: 'currentColor',
        'stroke-width': 1,
        'stroke-linecap': 'round',
        'stroke-linejoin': 'round',
      }),
    ],
  );

const isDisabled = computed(() => props.state === 'disabled');
const isInactive = computed(() => isDisabled.value || props.state === 'readOnly');
// Read-only tags are static — never a toggle.
const isSelectable = computed(() => props.selected !== undefined && props.state !== 'readOnly');
const showDismiss = computed(() => props.dismissible && !props.onlyIcon);
const isAction = computed(() => props.action && !isSelectable.value && !showDismiss.value);

// A selectable tag's Selected look follows `selected`; disabled always wins.
const visualState = computed<TagV2State>(() => {
  if (!isSelectable.value || isDisabled.value) return props.state;
  if (props.selected) return 'selected';
  return props.state === 'selected' ? 'default' : props.state;
});

const rootClass = computed(() =>
  clsx(
    styles.root,
    STATE_CLASS[visualState.value],
    props.pill && styles.pill,
    props.onlyIcon && styles.onlyIcon,
    (isSelectable.value || isAction.value) && (showDismiss.value ? styles.hasToggle : styles.selectable),
  ),
);

// Static icon-only needs role="img" for its aria-label to be announced
// (a role-less span can't be named).
const staticRole = computed(() =>
  props.onlyIcon && ariaLabel.value !== undefined ? 'img' : undefined,
);

const hasSubLabel = computed(
  () => !!slots.subLabel || (props.subLabel !== undefined && props.subLabel !== null && props.subLabel !== ''),
);

/** Plain-text label (for the × name and the truncation tooltip). Called from
 *  the template so the slot is only invoked during render. */
function labelText(): string | undefined {
  const nodes = slots.default?.();
  if (!nodes) return undefined;
  return plainText(nodes)?.trim() || undefined;
}

/** Concatenated text of plain-text vnodes; undefined if any node is an element/component.
 *  Fragments are flattened: the `Tag` wrapper forwards its slots as one. */
function plainText(nodes: VNode[]): string | undefined {
  let text = '';
  for (const node of nodes) {
    if (node.type === Comment) continue;
    if (node.type === Fragment && Array.isArray(node.children)) {
      const inner = plainText(node.children as VNode[]);
      if (inner === undefined) return undefined;
      text += inner;
      continue;
    }
    if (typeof node.children !== 'string') return undefined;
    text += node.children;
  }
  return text;
}

function dismissLabel(): string {
  return props.dismissAriaLabel ?? `Remove ${labelText() ?? 'tag'}`;
}

// The tag shrinks, fades and closes its gap before the dismiss callback runs.
let cancelRemoval: (() => void) | undefined;
onBeforeUnmount(() => cancelRemoval?.());

function handleDismiss(event: MouseEvent) {
  event.stopPropagation();
  if (isInactive.value) return;
  cancelRemoval = removeClosest(event.currentTarget as Element, styles.root, () => {
    emit('dismiss', event);
  });
}

function toggle() {
  if (isDisabled.value) return;
  emit('update:selected', !props.selected);
  emit('selectedChange', !props.selected);
}
</script>

<template>
  <button
    v-if="isSelectable && !showDismiss"
    type="button"
    :class="rootClass"
    :data-state="visualState"
    :data-pill="pill || undefined"
    :data-only-icon="onlyIcon || undefined"
    :aria-pressed="selected"
    :aria-label="ariaLabel"
    :disabled="isDisabled"
    @click="toggle"
  >
    <!-- Selectable, no ×: the whole tag is the toggle button. -->
    <span :class="styles.iconSquare" aria-hidden="true">
      <slot name="leading">
        <IconBase :icon="iconTagStar" :size="16" :stroke-width="1" v-bind="iconProps ?? {}" />
      </slot>
    </span>
    <span v-if="!onlyIcon" :class="styles.text">
      <span v-if="$slots.default" :class="styles.label" :title="labelText()"><slot /></span>
      <span v-if="hasSubLabel" :class="styles.subLabel"><slot name="subLabel">{{ subLabel }}</slot></span>
    </span>
  </button>

  <button
    v-else-if="isAction"
    type="button"
    :class="rootClass"
    :data-state="visualState"
    :data-pill="pill || undefined"
    :data-only-icon="onlyIcon || undefined"
    :aria-label="ariaLabel"
    :disabled="isInactive"
  >
    <!-- Action: the whole tag is a plain button. -->
    <span :class="styles.iconSquare" aria-hidden="true">
      <slot name="leading">
        <IconBase :icon="iconTagStar" :size="16" :stroke-width="1" v-bind="iconProps ?? {}" />
      </slot>
    </span>
    <span v-if="!onlyIcon" :class="styles.text">
      <span v-if="$slots.default" :class="styles.label" :title="labelText()"><slot /></span>
      <span v-if="hasSubLabel" :class="styles.subLabel"><slot name="subLabel">{{ subLabel }}</slot></span>
    </span>
  </button>

  <span
    v-else-if="isSelectable"
    :class="rootClass"
    :data-state="visualState"
    :data-pill="pill || undefined"
    :data-only-icon="onlyIcon || undefined"
    :aria-disabled="isDisabled || undefined"
    :aria-label="ariaLabel"
  >
    <!-- Selectable + ×: two sibling buttons (never a button inside a button). -->
    <button
      type="button"
      :class="styles.toggle"
      :aria-pressed="selected"
      :disabled="isDisabled"
      @click="toggle"
    >
      <span :class="styles.iconSquare" aria-hidden="true">
        <slot name="leading">
          <IconBase :icon="iconTagStar" :size="16" :stroke-width="1" v-bind="iconProps ?? {}" />
        </slot>
      </span>
      <span :class="styles.text">
        <span v-if="$slots.default" :class="styles.label" :title="labelText()"><slot /></span>
        <span v-if="hasSubLabel" :class="styles.subLabel"><slot name="subLabel">{{ subLabel }}</slot></span>
      </span>
    </button>
    <button
      type="button"
      :class="styles.dismiss"
      :disabled="isInactive"
      :aria-label="dismissLabel()"
      @click="handleDismiss"
    >
      <DismissGlyph />
    </button>
  </span>

  <span
    v-else
    :class="rootClass"
    :data-state="visualState"
    :data-pill="pill || undefined"
    :data-only-icon="onlyIcon || undefined"
    :role="staticRole"
    :aria-disabled="isDisabled || undefined"
    :aria-label="ariaLabel"
  >
    <!-- Static tag. Read-only is not disabled, so it gets no aria-disabled. -->
    <span :class="styles.iconSquare" aria-hidden="true">
      <slot name="leading">
        <IconBase :icon="iconTagStar" :size="16" :stroke-width="1" v-bind="iconProps ?? {}" />
      </slot>
    </span>

    <span v-if="!onlyIcon" :class="styles.text">
      <span v-if="$slots.default" :class="styles.label" :title="labelText()"><slot /></span>
      <span v-if="hasSubLabel" :class="styles.subLabel"><slot name="subLabel">{{ subLabel }}</slot></span>
      <button
        v-if="showDismiss"
        type="button"
        :class="styles.dismiss"
        :disabled="isInactive"
        :aria-label="dismissLabel()"
        @click="handleDismiss"
      >
        <DismissGlyph />
      </button>
    </span>
  </span>
</template>
