<script setup lang="ts">
import { computed, Comment, Fragment, h, onBeforeUnmount, type FunctionalComponent, type VNode } from 'vue';
import { clsx } from 'clsx';
import { removeClosest } from '../../../internal/removeAnimation';
import IconBase from '../../Icon/IconBase.vue';
import { iconTagSmile } from '@orvain/icons';
import type { IconProps } from '../../Icon/Icon.vue';
import styles from '@orvain/styles/components/Tag/variants/TagV1.module.css';

export type TagV1Appearance = 'stroke' | 'gray';
export type TagV1State = 'default' | 'hover' | 'selected' | 'disabled';
export type TagV1LeadingType = 'icon' | 'avatar' | 'country' | 'logo';

export interface TagV1Props {
  appearance?: TagV1Appearance;
  state?: TagV1State;
  pill?: boolean;
  leadingType?: TagV1LeadingType;
  subLabel?: string;
  dismissible?: boolean;
  /** Accessible name for the × button. Defaults to "Remove {label}" when the label is plain text. */
  dismissAriaLabel?: string;
  /**
   * Makes the tag a toggle (filter chip): rendered as a `<button aria-pressed>`
   * (or, when `dismissible`, a toggle button + × button side by side).
   * Drives the Selected look — `state` still controls hover/disabled.
   * Omit for a static tag. Supports `v-model:selected`.
   */
  selected?: boolean;
  /** Overrides forwarded to the inner `<Icon>`.
   *  @example <TagV1 :icon-props="{ size: 32, strokeWidth: 2 }" /> */
  iconProps?: Partial<IconProps>;
}

const props = withDefaults(defineProps<TagV1Props>(), {
  appearance: 'stroke',
  state: 'default',
  pill: false,
  dismissible: false,
  selected: undefined,
});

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

const APPEARANCE_CLASS: Record<TagV1Appearance, string> = {
  stroke: styles.appearanceStroke!,
  gray:   styles.appearanceGray!,
};

const STATE_CLASS: Record<TagV1State, string | undefined> = {
  default:  undefined,
  hover:    styles.stateHover,
  selected: styles.stateSelected,
  disabled: styles.stateDisabled,
};

const LEADING_SLOT_CLASS: Record<TagV1LeadingType, string> = {
  icon:    styles.leadingIcon!,
  avatar:  styles.leadingAvatar!,
  country: styles.leadingCountry!,
  logo:    styles.leadingLogo!,
};

/* Round leadings (avatar, country flag) start 4px from the edge. */
const LEADING_TYPE_CLASS: Record<TagV1LeadingType, string | undefined> = {
  icon:    undefined,
  avatar:  styles.leadingTypeAvatar,
  country: styles.leadingTypeAvatar,
  logo:    undefined,
};

/* Figma Tag [1.0] × — 12px box, 4.5px cross, 0.8 stroke. */
const DismissGlyph: FunctionalComponent = () =>
  h(
    'svg',
    {
      class: styles.dismissIcon,
      viewBox: '0 0 12 12',
      fill: 'none',
      xmlns: 'http://www.w3.org/2000/svg',
      'aria-hidden': 'true',
      focusable: 'false',
    },
    [
      h('path', {
        d: 'M3.75 3.75 L8.25 8.25 M8.25 3.75 L3.75 8.25',
        stroke: 'currentColor',
        'stroke-width': 0.8,
        'stroke-linecap': 'round',
        'stroke-linejoin': 'round',
      }),
    ],
  );

const isDisabled = computed(() => props.state === 'disabled');
const isSelectable = computed(() => props.selected !== undefined);

// A selectable tag's Selected look follows `selected`; disabled always wins.
const visualState = computed<TagV1State>(() => {
  if (!isSelectable.value || isDisabled.value) return props.state;
  if (props.selected) return 'selected';
  return props.state === 'selected' ? 'default' : props.state;
});

const rootClass = computed(() =>
  clsx(
    styles.root,
    APPEARANCE_CLASS[props.appearance],
    STATE_CLASS[visualState.value],
    props.pill && styles.pill,
    props.leadingType && LEADING_TYPE_CLASS[props.leadingType],
    isSelectable.value && (props.dismissible ? styles.hasToggle : styles.selectable),
  ),
);

const leadingSlotClass = computed(() =>
  clsx(styles.leading, props.leadingType && LEADING_SLOT_CLASS[props.leadingType]),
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
  if (isDisabled.value) return;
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
    v-if="isSelectable && !dismissible"
    type="button"
    :class="rootClass"
    :data-appearance="appearance"
    :data-state="visualState"
    :data-pill="pill || undefined"
    :data-leading-type="leadingType ?? undefined"
    :aria-pressed="selected"
    :disabled="isDisabled"
    @click="toggle"
  >
    <!-- Selectable, no ×: the whole tag is the toggle button. -->
    <span v-if="leadingType" :class="leadingSlotClass" aria-hidden="true">
      <slot name="leading">
        <IconBase v-if="leadingType === 'icon'" :icon="iconTagSmile" :size="14" :stroke-width="1" v-bind="iconProps ?? {}" />
      </slot>
    </span>
    <span :class="styles.text">
      <span v-if="$slots.default" :class="styles.label" :title="labelText()"><slot /></span>
      <span v-if="hasSubLabel" :class="styles.subLabel"><slot name="subLabel">{{ subLabel }}</slot></span>
    </span>
  </button>

  <span
    v-else-if="isSelectable"
    :class="rootClass"
    :data-appearance="appearance"
    :data-state="visualState"
    :data-pill="pill || undefined"
    :data-leading-type="leadingType ?? undefined"
    :aria-disabled="isDisabled || undefined"
  >
    <!-- Selectable + ×: two sibling buttons (never a button inside a button). -->
    <button
      type="button"
      :class="styles.toggle"
      :aria-pressed="selected"
      :disabled="isDisabled"
      @click="toggle"
    >
      <span v-if="leadingType" :class="leadingSlotClass" aria-hidden="true">
        <slot name="leading">
          <IconBase v-if="leadingType === 'icon'" :icon="iconTagSmile" :size="14" :stroke-width="1" v-bind="iconProps ?? {}" />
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
      :disabled="isDisabled"
      :aria-label="dismissLabel()"
      @click="handleDismiss"
    >
      <DismissGlyph />
    </button>
  </span>

  <span
    v-else
    :class="rootClass"
    :data-appearance="appearance"
    :data-state="visualState"
    :data-pill="pill || undefined"
    :data-leading-type="leadingType ?? undefined"
    :aria-disabled="isDisabled || undefined"
  >
    <!-- Static tag. -->
    <span v-if="leadingType" :class="leadingSlotClass" aria-hidden="true">
      <slot name="leading">
        <IconBase v-if="leadingType === 'icon'" :icon="iconTagSmile" :size="14" :stroke-width="1" v-bind="iconProps ?? {}" />
      </slot>
    </span>

    <span :class="styles.text">
      <span v-if="$slots.default" :class="styles.label" :title="labelText()"><slot /></span>
      <span v-if="hasSubLabel" :class="styles.subLabel"><slot name="subLabel">{{ subLabel }}</slot></span>
      <button
        v-if="dismissible"
        type="button"
        :class="styles.dismiss"
        :disabled="isDisabled"
        :aria-label="dismissLabel()"
        @click="handleDismiss"
      >
        <DismissGlyph />
      </button>
    </span>
  </span>
</template>
