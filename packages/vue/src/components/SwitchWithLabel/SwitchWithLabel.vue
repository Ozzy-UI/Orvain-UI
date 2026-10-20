<script setup lang="ts">
import { computed, useId } from 'vue';
import { clsx } from 'clsx';
import Switch from '../Switch/Switch.vue';
import type { SwitchProps, SwitchSize } from '../Switch/Switch.vue';
import type { SwitchIntent } from '../Switch';
import styles from '@orvain/styles/components/SwitchWithLabel/SwitchWithLabel.module.css';
import { useAriaLabel } from '../../internal/useAriaLabel';

export type SwitchWithLabelBadgeTone = 'brand' | 'neutral';

export interface SwitchWithLabelProps {
  /** Primary label text — Figma "editLabel". */
  label?: string;
  /** Parenthetical sublabel — Figma "editSubLabel". */
  subLabel?: string;
  /** Inline pill text rendered next to the sublabel (Figma "New"). */
  badge?: string;
  /** Pill colours: `brand` (default, Figma) or `neutral` grey. */
  badgeTone?: SwitchWithLabelBadgeTone;
  /** One wrapping row: switch, title and pill flow on a line and wrap as
   *  needed (orvain.dev detail cards). The pill sits outside the label, so it
   *  is not part of the switch's name. No description or link. */
  inline?: boolean;
  /** Description paragraph beneath the title — Figma "editDescription". */
  description?: string;
  /** Link label rendered under the description (Figma "Link Label"). */
  linkLabel?: string;
  /** When set, the link renders as an <a> with this href. */
  linkHref?: string;
  /** Figma "↔️ Right/Left Switch=Yes" — flips Switch to the right side. */
  rightSwitch?: boolean;
  /** Figma "📌 State=Read-Only" — locks the switch (visually matches the
   *  disabled treatment per Figma, but stays focusable and announces its
   *  state) while keeping label colours default and the link visible. */
  readOnly?: boolean;
  /** Controlled checked state (v-model:checked). */
  checked?: boolean;
  /** Uncontrolled initial checked state. */
  defaultChecked?: boolean;
  /** Figma "🎨 Style" — colour treatment when checked. */
  intent?: SwitchIntent;
  /** Size of the inner `<Switch>` (`md` / `sm` / `xs`); unset uses the Switch default. */
  size?: SwitchSize;
  /** Figma "☄️ Icon" — render the ×/✓ glyph inside the thumb. */
  icon?: boolean;
  /** Figma "Rings" variant — halo around the track (same look as focus). */
  rings?: boolean;
  /** Off track in a light brand tint instead of grey (website settings rows). */
  offTint?: boolean;
  disabled?: boolean;
  id?: string;
  ariaLabelledby?: string;
  /** Overrides forwarded to the inner `<Switch>`.
   *  @example <SwitchWithLabel :switch-toggle-props="{ size: 'md', intent: 'grey' }" /> */
  switchToggleProps?: Partial<SwitchProps>;
}

const props = withDefaults(defineProps<SwitchWithLabelProps>(), {
  rightSwitch: false,
  badgeTone: 'brand',
  inline: false,
  readOnly: false,
  /* Opt out of Vue's absent-Boolean → false cast so an unset `checked`
     stays undefined and the switch runs uncontrolled. */
  checked: undefined,
  defaultChecked: false,
  intent: 'grey',
  icon: false,
  disabled: false,
});
const { ariaLabel, restAttrs } = useAriaLabel();
// The name goes on the labelled inner element; the root takes every other attr.
defineOptions({ inheritAttrs: false });

const emit = defineEmits<{
  (e: 'update:checked', value: boolean): void;
  (e: 'checkedChange', value: boolean): void;
  (e: 'linkClick', event: MouseEvent): void;
}>();

const slots = defineSlots<{
  /** Overrides `label`. */
  label?(): unknown;
  /** Overrides `subLabel`. */
  subLabel?(): unknown;
  /** Overrides `badge`. */
  badge?(): unknown;
  /** Overrides `description`; still linked through `aria-describedby`. */
  description?(): unknown;
  /** Overrides `linkLabel`. */
  linkLabel?(): unknown;
}>();

const hasDescriptionContent = computed(() => props.description != null || !!slots.description);
const hasBadge = computed(() => props.badge != null || !!slots.badge);

const generated = useId();
const inputId = computed(() => props.id ?? `${generated}-stl`);
const descriptionId = computed(() =>
  hasDescriptionContent.value ? `${inputId.value}-description` : undefined,
);

const hasDescription = computed(() => hasDescriptionContent.value && !props.inline);
/* Figma omits the link button entirely in the Disabled state. */
const badgeClass = computed(() => clsx(styles.badge, props.badgeTone === 'neutral' && styles.badgeNeutral));
const showLink = computed(
  () => !props.disabled && !props.inline && (props.linkLabel != null || !!slots.linkLabel),
);

// `exactOptionalPropertyTypes` forbids passing `undefined` to optional props,
// so build the bound prop bag conditionally and let v-bind drop absent keys.
const switchBindings = computed(() => {
  const bag: Record<string, unknown> = {
    id: inputId.value,
    defaultChecked: props.defaultChecked,
    intent: props.intent,
    icon: props.icon,
    rings: props.rings,
    offTint: props.offTint,
    disabled: props.disabled,
    readOnly: props.readOnly,
  };
  if (props.checked !== undefined) bag.checked = props.checked;
  if (props.size !== undefined) bag.size = props.size;
  if (ariaLabel.value !== undefined) bag['aria-label'] = ariaLabel.value;
  if (props.ariaLabelledby !== undefined) bag.ariaLabelledby = props.ariaLabelledby;
  if (descriptionId.value !== undefined) bag.ariaDescribedby = descriptionId.value;
  return bag;
});

function onSwitchUpdate(value: boolean) {
  emit('update:checked', value);
}

function onSwitchCheckedChange(value: boolean) {
  emit('checkedChange', value);
}

function onLinkClick(event: MouseEvent) {
  if (props.disabled) {
    event.preventDefault();
    event.stopPropagation();
    return;
  }
  emit('linkClick', event);
}

</script>

<template>
  <div
    :class="clsx(
      styles.root,
      hasDescription && styles.withDescription,
      inline && styles.inline,
      disabled && styles.disabled,
      ($attrs.class as string) || undefined,
    )"
    :data-right-switch="rightSwitch || undefined"
    :data-readonly="readOnly || undefined"
    :aria-disabled="disabled || undefined"
    v-bind="restAttrs()"
  >
    <span :class="styles.switchSlot">
      <Switch
        v-bind="{ ...(switchBindings), ...(switchToggleProps ?? {}) }"
        @update:checked="onSwitchUpdate"
        @checked-change="onSwitchCheckedChange"
      />
    </span>
    <div :class="styles.content">
      <div :class="styles.text">
        <!-- A button is a labelable element, so `for` both names the switch
             and forwards title clicks to it. Read-only is passed as Switch
             `readOnly` (disabled look per Figma, but focusable and
             non-toggling), so the Switch itself ignores those clicks, and a
             disabled button ignores them natively. -->
        <label :for="inputId" :class="styles.title">
          <span :class="styles.label"><slot name="label">{{ label }}</slot></span>
          <span v-if="subLabel != null || $slots.subLabel" :class="styles.subLabel">
            <slot name="subLabel">{{ subLabel }}</slot>
          </span>
          <span v-if="hasBadge && !inline" :class="badgeClass">
            <slot name="badge">{{ badge }}</slot>
          </span>
        </label>
        <p v-if="hasDescription" :id="descriptionId" :class="styles.description">
          <slot name="description">{{ description }}</slot>
        </p>
      </div>
      <template v-if="showLink">
        <a
          v-if="linkHref != null"
          :class="styles.link"
          :href="linkHref"
          @click="onLinkClick"
        >
          <slot name="linkLabel">{{ linkLabel }}</slot>
        </a>
        <button
          v-else
          type="button"
          :class="styles.link"
          @click="onLinkClick"
        >
          <slot name="linkLabel">{{ linkLabel }}</slot>
        </button>
      </template>
    </div>
    <span v-if="hasBadge && inline" :class="badgeClass">
      <slot name="badge">{{ badge }}</slot>
    </span>
  </div>
</template>
